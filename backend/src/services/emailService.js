const sgMail = require('@sendgrid/mail');

class EmailService {
  constructor() {
    // Set SendGrid API key only if it's properly configured and starts with "SG."
    if (this.isSendGridConfigured()) {
      sgMail.setApiKey(process.env.SENDGRID_API_KEY);
      console.log('SendGrid API key configured successfully');
    } else {
      console.log('SendGrid API key not configured or invalid. Email sending will be logged instead.');
    }
  }

  isSendGridConfigured() {
    return process.env.SENDGRID_API_KEY && process.env.SENDGRID_API_KEY.startsWith('SG.');
  }

  async sendEmail(capsule) {
    try {
      // If SendGrid is not properly configured, use fallback logging
      if (!this.isSendGridConfigured()) {
        const reflection = await this.generateReflection(capsule.content);
        this.logCapsuleDelivery(capsule, reflection);
        return false; // Return false since email wasn't actually sent
      }

      // IMPORTANT: The "from" email address must be verified in your SendGrid dashboard
      // Go to https://app.sendgrid.com/settings/sender_auth to verify your email/domain
      const fromEmail = process.env.EMAIL_SENDER || process.env.EMAIL_FROM;
      if (!fromEmail) {
        console.error('EMAIL_SENDER environment variable is not set. Please set it to a verified SendGrid sender.');
        return false;
      }

      const reflection = await this.generateReflection(capsule.content);
      
      const msg = {
        from: fromEmail,
        to: capsule.recipient_email, // Use recipient_email (matches database field)
        subject: capsule.title,
        text: `Your time capsule message:\n\n${capsule.message || capsule.content}\n\nAI Reflection:\n${reflection}`,
        html: this.generateDeliveryEmail(capsule, reflection)
      };

      // Send the email and wait for confirmation
      const [response] = await sgMail.send(msg);
      
      // Check if SendGrid confirmed delivery (status code 202 means accepted for delivery)
      if (response && response.statusCode === 202) {
        console.log('Email sent successfully and accepted by SendGrid');
        return true;
      } else {
        console.warn('Email sent but SendGrid response indicates potential issues:', response);
        return false;
      }
    } catch (error) {
      console.error('Email sending error:', error);
      
      // Log full error details for debugging
      if (error.response) {
        console.error('SendGrid error response body:', error.response.body);
        console.error('SendGrid error response headers:', error.response.headers);
      }
      
      return false;
    }
  }

  async generateReflection(content) {
    // Simple reflection generation - in a real app, this would use AI service
    return `Looking back at your message from the past, it's wonderful to see how you were thoughtful and reflective about various aspects of life. Time has a way of bringing new perspectives and it's beautiful to reflect on how your journey has unfolded since then. Your words capture a moment in time and now they serve as a reminder of where you've been and how far you've come.`;
  }

  async sendCapsuleDelivery(email, capsule, reflection) {
    try {
      // If SendGrid is not configured, use fallback logging
      if (!this.isSendGridConfigured()) {
        this.logCapsuleDelivery(capsule, reflection);
        return true;
      }

      const msg = {
        from: process.env.EMAIL_SENDER || process.env.EMAIL_FROM || process.env.EMAIL_USER,
        to: email,
        subject: `📦 Your Time Capsule Has Arrived: "${capsule.title}"`,
        html: this.generateDeliveryEmail(capsule, reflection)
      };

      await sgMail.send(msg);
      console.log('Capsule delivery email sent');
      return true;
    } catch (error) {
      console.error('Email sending error:', error);
      return false;
    }
  }

  generateDeliveryEmail(capsule, reflection) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            text-align: center;
            border-radius: 10px 10px 0 0;
          }
          .content {
            background: #f9f9f9;
            padding: 30px;
            border-radius: 0 0 10px 10px;
          }
          .capsule-card {
            background: white;
            border-left: 4px solid #667eea;
            padding: 20px;
            margin: 20px 0;
            border-radius: 5px;
            box-shadow: 0 2px 5px rgba(0,0,0,0.1);
          }
          .reflection {
            background: #e8f4f8;
            border-left: 4px solid #4fc3f7;
            padding: 20px;
            margin: 20px 0;
            border-radius: 5px;
          }
          .footer {
            text-align: center;
            margin-top: 30px;
            color: #666;
            font-size: 14px;
          }
          .btn {
            display: inline-block;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 12px 24px;
            text-decoration: none;
            border-radius: 25px;
            margin: 10px 0;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>⏰ Time Capsule Delivered</h1>
          <p>Your message from the past has arrived!</p>
        </div>
        
        <div class="content">
          <h2>Hello there!</h2>
          <p>A time capsule you created on <strong>${new Date(capsule.createdAt).toLocaleDateString()}</strong> 
          has reached its delivery date. Here's what you wrote:</p>
          
          <div class="capsule-card">
            <h3>${capsule.title}</h3>
            <p>${capsule.content}</p>
            <p><small>Written on: ${new Date(capsule.createdAt).toLocaleDateString()}</small></p>
          </div>
          
          <div class="reflection">
            <h4>✨ AI Reflection</h4>
            <p>${reflection}</p>
          </div>
          
          <p>We hope this message brings you joy and reflection. Time capsules are beautiful reminders of where we've been and how far we've come.</p>
          
          <div style="text-align: center;">
            <a href="#" class="btn">View in Your Dashboard</a>
          </div>
        </div>
        
        <div class="footer">
          <p>Sent with ❤️ from Time Capsule Scheduler</p>
          <p>If you have any questions, please contact our support team.</p>
        </div>
      </body>
      </html>
    `;
  }

  async sendWelcomeEmail(email, username) {
    try {
      // If SendGrid is not configured, use fallback logging
      if (!this.isSendGridConfigured()) {
        console.log('Welcome email would be sent to:', email);
        console.log('Subject: 🎉 Welcome to Time Capsule Scheduler!');
        console.log('Username:', username);
        return true;
      }

      const msg = {
        from: process.env.EMAIL_SENDER || process.env.EMAIL_FROM || process.env.EMAIL_USER,
        to: email,
        subject: '🎉 Welcome to Time Capsule Scheduler!',
        html: this.generateWelcomeEmail(username)
      };

      await sgMail.send(msg);
      console.log('Welcome email sent to:', email);
      return true;
    } catch (error) {
      console.error('Welcome email error:', error);
      return false;
    }
  }

  generateWelcomeEmail(username) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; }
          .content { padding: 20px; }
          .footer { text-align: center; margin-top: 30px; color: #666; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Welcome to Time Capsule Scheduler!</h1>
        </div>
        <div class="content">
          <h2>Hello ${username}!</h2>
          <p>Thank you for joining our community of time travelers! 🚀</p>
          <p>With Time Capsule Scheduler, you can:</p>
          <ul>
            <li>📝 Write messages to your future self</li>
            <li>🤖 Get AI-powered insights about your thoughts</li>
            <li>⏰ Schedule delivery for any future date</li>
            <li>📧 Receive your capsules via email</li>
          </ul>
          <p>We're excited to help you preserve your memories and reflections!</p>
        </div>
        <div class="footer">
          <p>Happy time traveling! ⏳</p>
        </div>
      </body>
      </html>
    `;
  }

  // Fallback method if email credentials aren't configured
  logCapsuleDelivery(capsule, reflection) {
    console.log('📦 Capsule Delivery (Email not configured)');
    console.log('To:', 'User email would be here');
    console.log('Subject:', `Time Capsule: "${capsule.title}"`);
    console.log('Original Content:', capsule.content);
    console.log('AI Reflection:', reflection);
    console.log('---');
  }
}

// Create a singleton instance
const emailService = new EmailService();

// Export both the class and instance
module.exports = { EmailService, emailService };
