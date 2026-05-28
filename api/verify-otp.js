import crypto from 'crypto';

const SECRET = process.env.OTP_SECRET || 'chalkpad-pro-otp-secret-key';

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { otp, token } = req.body;

  if (!otp || !token) {
    return res.json({ success: false, error: 'OTP and token are required.' });
  }

  try {
    const decoded = JSON.parse(Buffer.from(token, 'base64').toString('utf-8'));
    const { signature, expiry } = decoded;

    if (Date.now() > expiry) {
      return res.json({ success: false, error: 'OTP has expired. Please request a new one.' });
    }

    // Verify signature
    const data = `${otp}:${expiry}`;
    const expectedSig = crypto.createHmac('sha256', SECRET).update(data).digest('hex');

    if (signature === expectedSig) {
      console.log('OTP verified successfully');
      return res.json({ success: true });
    }

    return res.json({ success: false, error: 'Invalid OTP. Please try again.' });
  } catch (err) {
    console.error('OTP verification error:', err.message);
    return res.json({ success: false, error: 'Invalid token. Please request a new OTP.' });
  }
}
