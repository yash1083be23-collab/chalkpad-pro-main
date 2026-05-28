import express from 'express';
import nodemailer from 'nodemailer';
import cors from 'cors';
import http from 'http';
import { config } from 'dotenv';

config();

const app = express();
app.use(cors());
app.use(express.json());

// In-memory OTP store (simple for dev use)
let currentOtp = null;
let otpExpiry = null;

// Create Gmail SMTP transporter
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Generate a random 4-digit OTP
function generateOtp() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

// Mask email for display (e.g., yas****@chitkara.edu.in)
function maskEmail(email) {
  const [local, domain] = email.split('@');
  const visible = local.substring(0, 3);
  return `${visible}${'*'.repeat(Math.max(local.length - 3, 4))}@${domain}`;
}

// POST /api/send-otp — Generate OTP and send via email
app.post('/api/send-otp', async (req, res) => {
  try {
    const otp = generateOtp();
    currentOtp = otp;
    otpExpiry = Date.now() + 5 * 60 * 1000; // 5 min expiry

    const toEmail = process.env.SMTP_TO_EMAIL;
    const maskedEmail = maskEmail(toEmail);

    await transporter.sendMail({
      from: `"Chalkpad Pro Clone" <${process.env.SMTP_USER}>`,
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

    console.log(`OTP ${otp} sent to ${toEmail}`);
    res.json({ success: true, maskedEmail });
  } catch (err) {
    console.error('Failed to send OTP:', err.message);
    res.status(500).json({ success: false, error: 'Failed to send OTP. Check SMTP credentials.' });
  }
});

// POST /api/verify-otp — Verify the submitted OTP
app.post('/api/verify-otp', (req, res) => {
  const { otp } = req.body;

  if (!currentOtp || !otpExpiry) {
    return res.json({ success: false, error: 'No OTP was generated. Please request a new one.' });
  }

  if (Date.now() > otpExpiry) {
    currentOtp = null;
    otpExpiry = null;
    return res.json({ success: false, error: 'OTP has expired. Please request a new one.' });
  }

  if (otp === currentOtp) {
    currentOtp = null;
    otpExpiry = null;
    console.log('OTP verified successfully');
    return res.json({ success: true });
  }

  return res.json({ success: false, error: 'Invalid OTP. Please try again.' });
});

const PORT = process.env.API_PORT || 3005;
const server = http.createServer(app);
server.listen(PORT, () => {
  console.log(`OTP API server running on http://localhost:${PORT}`);
});
