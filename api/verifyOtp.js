import twilio from 'twilio';

export default async function handler(req, res) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method !== 'POST') {
    res.status(405).json({ success: false, message: 'Method not allowed' });
    return;
  }

  try {
    const { phone, code } = req.body;

    // Validate phone number (must be exactly 10 digits)
    if (!phone || !/^[0-9]{10}$/.test(phone)) {
      res.status(400).json({ success: false, message: 'Invalid phone number' });
      return;
    }

    // Validate code (must be 6 digits)
    if (!code || !/^[0-9]{6}$/.test(code)) {
      res.status(400).json({ success: false, message: 'Invalid OTP code' });
      return;
    }

    // In development/testing mode, accept any 6-digit code
    if (process.env.NODE_ENV !== 'production') {
      res.status(200).json({ success: true, message: 'OTP verified successfully' });
      return;
    }

    // Production: Verify OTP via Twilio
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const verifyServiceSid = process.env.VERIFY_SERVICE_SID;

    if (!accountSid || !authToken || !verifyServiceSid) {
      res.status(500).json({ success: false, message: 'Twilio credentials not configured' });
      return;
    }

    const client = twilio(accountSid, authToken);

    const verificationCheck = await client.verify.v2.services(verifyServiceSid)
      .verificationChecks
      .create({ to: `+91${phone}`, code });

    if (verificationCheck.status === 'approved') {
      res.status(200).json({ success: true, message: 'OTP verified successfully' });
    } else {
      res.status(400).json({ success: false, message: 'Invalid OTP' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
}
