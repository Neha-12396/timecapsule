const express = require('express');
const router = express.Router();
const sendEmail = require('../utils/sendEmail');

router.post('/test-email', async (req, res) => {
  const { to } = req.body;

  if (!to) {
    return res.status(400).json({ success: false, error: 'Recipient email (to) is required' });
  }

  try {
    const subject = 'Time Capsule Test';
    const text = 'This is a test email from Time Capsule';
    const html = '<p>This is a test email from <strong>Time Capsule</strong></p>';

    const result = await sendEmail(to, subject, text, html);

    if (result.success) {
      return res.json({ success: true, message: 'Email sent' });
    } else {
      return res.status(500).json({ success: false, error: result.error || 'Failed to send email' });
    }
  } catch (error) {
    console.error('Test email route error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

module.exports = router;
