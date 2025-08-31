const axios = require('axios');

async function checkEmailDelivery() {
  console.log('Checking email delivery status...');
  
  // Test with different recipient emails to isolate the issue
  const testEmails = [
    'nnehacg@gmail.com', // Original recipient
    'nehacg33@gmail.com', // Send to yourself (sender)
    'test@example.com'    // Invalid email for testing
  ];

  for (const testEmail of testEmails) {
    console.log(`\nTesting email: ${testEmail}`);
    
    try {
      const response = await axios.post('http://localhost:5000/test-email-custom', {
        recipient: testEmail,
        subject: `Test email to ${testEmail}`,
        message: `This is a test email sent to ${testEmail} at ${new Date().toLocaleString()}`
      });

      console.log(`✅ Email sent to ${testEmail}:`, response.data);
    } catch (error) {
      if (error.response) {
        console.log(`❌ Failed to send to ${testEmail}:`, error.response.data);
      } else {
        console.log(`❌ Failed to send to ${testEmail}:`, error.message);
      }
    }
  }

  console.log('\n🔍 Recommendations:');
  console.log('1. Check spam/junk folder in nnehacg@gmail.com');
  console.log('2. Verify nehacg33@gmail.com is properly verified in SendGrid dashboard');
  console.log('3. Check SendGrid activity logs for delivery status');
  console.log('4. Try sending to a different email address to isolate the issue');
  console.log('5. Wait a few minutes - email delivery can sometimes be delayed');
}

// Create a custom test endpoint first
const express = require('express');
const app = express();
app.use(express.json());

app.post('/test-email-custom', async (req, res) => {
  const { recipient, subject, message } = req.body;
  
  try {
    const sendEmail = require('./backend/src/utils/sendEmail');
    const result = await sendEmail(recipient, subject, message, `<p>${message}</p>`);
    
    if (result.success) {
      res.json({ success: true, message: `Email sent to ${recipient}`, details: result });
    } else {
      res.status(500).json({ success: false, error: result.error, details: result.details });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Start a temporary server for testing
const PORT = 5001;
app.listen(PORT, () => {
  console.log(`Test server running on port ${PORT}`);
  checkEmailDelivery();
});
