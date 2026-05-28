import nodemailer from 'nodemailer';
import crypto from 'crypto';

// Secret key for signing OTP tokens
const SECRET = process.env.OTP_SECRET || 'chalkpad-pro-otp-secret-key';

function generateOtp() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

function maskEmail(email) {
  const [local, domain] = email.split('@');
  const visible = local.substring(0, 3);
  return `${visible}${'*'.repeat(Math.max(local.length - 3, 4))}@${domain}`;
}

function signOtp(otp, expiry) {
  const data = `${otp}:${expiry}`;
  const signature = crypto.createHmac('sha256', SECRET).update(data).digest('hex');
  return Buffer.from(JSON.stringify({ signature, expiry })).toString('base64');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const otp = generateOtp();
    const expiry = Date.now() + 5 * 60 * 1000; // 5 min
    const token = signOtp(otp, expiry);

    const toEmail = process.env.SMTP_TO_EMAIL;
    const maskedEmail = maskEmail(toEmail);

    await transporter.sendMail({
      from: `"Chalkpad Pro" <${process.env.SMTP_USER}>`,
      to: toEmail,
      subject: 'Your OTP for Chalkpad Pro Login',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 400px; margin: 0 auto; padding: 30px; border: 1px solid #e0e0e0; border-radius: 8px;">
          <h2 style="color: #2c3e50; text-align: center;">Two-Factor Authentication</h2>
          <p style="text-align: center; color: #555;">Your one-time password (OTP) is:</p>
          <div style="text-align: center; margin: 20px 0;">
            <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #4A90D9; background: #f0f7ff; padding: 12px 24px; border-radius: 8px;">${otp}</span>
          </div>
          <p style="text-align: center; color: #999; font-size: 13px;">This OTP is valid for 5 minutes. Do not share it with anyone.</p>
        </div>
      `,
    });

    console.log(`OTP sent to ${toEmail}`);
    res.json({ success: true, maskedEmail, token });
  } catch (err) {
    console.error('Failed to send OTP:', err.message);
    res.status(500).json({ success: false, error: 'Failed to send OTP. Check SMTP credentials.' });
  }
}
