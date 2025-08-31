const sgMail = require('@sendgrid/mail');

// Configure SendGrid with API key
if (process.env.SENDGRID_API_KEY && process.env.SENDGRID_API_KEY.startsWith('SG.')) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
  console.log('SendGrid API key configured successfully');
} else {
  console.log('SendGrid API key not configured or invalid. Email sending will be disabled.');
}

/**
 * Send email using SendGrid
 * @param {string} to - Recipient email address
 * @param {string} subject - Email subject
 * @param {string} text - Plain text email content
 * @param {string} html - HTML email content
 * @returns {Promise<Object>} - Result object with success status and message
 */
async function sendEmail(to, subject, text, html) {
  try {
    // Check if SendGrid is properly configured
    if (!process.env.SENDGRID_API_KEY || !process.env.SENDGRID_API_KEY.startsWith('SG.')) {
      throw new Error('SendGrid API key not configured or invalid. API key must start with "SG."');
    }

    // Check if sender email is configured
    const fromEmail = process.env.SENDGRID_FROM || process.env.EMAIL_FROM;
    if (!fromEmail) {
      throw new Error('Sender email not configured. Please set SENDGRID_FROM or EMAIL_FROM environment variable.');
    }

    const msg = {
      from: fromEmail,
      to,
      subject,
      text,
      html
    };

    // Send the email
    const [response] = await sgMail.send(msg);
    
    // Check if SendGrid accepted the email for delivery
    if (response && response.statusCode === 202) {
      return {
        success: true,
        message: 'Email sent successfully',
        response
      };
    } else {
      throw new Error(`SendGrid response indicates issues. Status code: ${response?.statusCode}`);
    }
  } catch (error) {
    console.error('Email sending error:', error.message);
    
    // Log detailed error information if available
    if (error.response) {
      console.error('SendGrid error response body:', error.response.body);
      console.error('SendGrid error response headers:', error.response.headers);
    }
    
    return {
      success: false,
      error: error.message,
      details: error.response ? error.response.body : null
    };
  }
}

module.exports = sendEmail;
