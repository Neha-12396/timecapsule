const express = require('express');
const connectDB = require('./config/db');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from the root directory FIRST
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
// Load local environment variables (overrides .env)
dotenv.config({ path: path.resolve(__dirname, '../../.env.local') });

// Import routes AFTER environment variables are loaded
const authRoutes = require('./routes/authRoutes');
const capsuleRoutes = require('./routes/capsuleRoutes');
const schedulerRoutes = require('./routes/schedulerRoutes');
const testEmailRoutes = require('./routes/testEmailRoutes');

// Temporarily set environment variables for testing
process.env.MONGODB_URI = 'mongodb://localhost:27017/time_capsule_scheduler';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-for-testing-purposes-only';

console.log('Environment Variables:', process.env); // Log environment variables

const app = express();
connectDB(); // Connect to the database

app.use(cors());
app.use(express.json());

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/capsules', capsuleRoutes);
app.use('/api/scheduler', schedulerRoutes);
app.use('/api', testEmailRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Test email endpoint
app.get('/test-email', async (req, res) => {
  try {
    const { emailService } = require('./services/emailService');
    
    // Check if SendGrid is configured
    if (!emailService.isSendGridConfigured()) {
      return res.status(400).json({
        success: false,
        message: 'SendGrid API key not configured or invalid. Please set SENDGRID_API_KEY environment variable.',
        details: 'API key should start with "SG."'
      });
    }

    // Check if EMAIL_SENDER is set
    if (!process.env.EMAIL_SENDER) {
      return res.status(400).json({
        success: false,
        message: 'EMAIL_SENDER environment variable is not set.',
        details: 'Please set EMAIL_SENDER to a verified SendGrid sender email address.'
      });
    }

    // Check if EMAIL_USER is set for test recipient
    if (!process.env.EMAIL_USER) {
      return res.status(400).json({
        success: false,
        message: 'EMAIL_USER environment variable is not set.',
        details: 'Please set EMAIL_USER to receive test emails.'
      });
    }

    // Create a test capsule object
    const testCapsule = {
      recipientEmail: process.env.EMAIL_USER,
      title: 'Test Email from Time Capsule Scheduler',
      message: 'This is a test email to verify that your SendGrid integration is working correctly.',
      content: 'This is a test email to verify that your SendGrid integration is working correctly.'
    };

    // Send test email
    const emailSent = await emailService.sendEmail(testCapsule);

    if (emailSent) {
      res.json({
        success: true,
        message: 'Test email sent successfully!',
        details: `Check your inbox at ${process.env.EMAIL_USER} for the test email.`,
        recipient: process.env.EMAIL_USER,
        from: process.env.EMAIL_SENDER
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to send test email.',
        details: 'Check your SendGrid configuration and console logs for more information.',
        recipient: process.env.EMAIL_USER,
        from: process.env.EMAIL_SENDER
      });
    }
  } catch (error) {
    console.error('Test email endpoint error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while sending test email.',
      error: error.message
    });
  }
});

const { schedulerService } = require('./services/scheduler');

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);

  // Start the capsule delivery scheduler
  schedulerService.start();
});
