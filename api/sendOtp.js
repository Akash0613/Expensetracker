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
    const { phone } = req.body;

    // Validate phone number (must be exactly 10 digits)
    if (!phone || !/^[0-9]{10}$/.test(phone)) {
      res.status(400).json({ success: false, message: 'Invalid phone number' });
      return;
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // In development/testing mode, return the OTP
    if (process.env.NODE_ENV !== 'production') {
      res.status(200).json({ success: true, otp });
      return;
    }

    // Production: Send OTP via Twilio
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const verifyServiceSid = process.env.VERIFY_SERVICE_SID;

    if (!accountSid || !authToken || !verifyServiceSid) {
      res.status(500).json({ success: false, message: 'Twilio credentials not configured' });
      return;
    }

    const client = twilio(accountSid, authToken);

    const verification = await client.verify.v2.services(verifyServiceSid)
      .verifications
      .create({ to: `+91${phone}`, channel: 'sms' });

    if (verification.status === 'pending') {
      res.status(200).json({ success: true, message: 'OTP sent successfully' });
    } else {
      res.status(500).json({ success: false, message: 'Failed to send OTP' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
}
