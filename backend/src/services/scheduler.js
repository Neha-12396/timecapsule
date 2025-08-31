const cron = require('node-cron');
const mongoose = require('mongoose');
const Capsule = require('../models/Capsule');
const User = require('../models/User');
const aiService = require('./aiService');
const { emailService } = require('./emailService');

class SchedulerService {
  constructor() {
    this.job = null;
    this.isRunning = false;
  }

  start() {
    if (this.isRunning) {
      console.log('Scheduler is already running');
      return;
    }

    // Run every minute to check for deliverable capsules
    this.job = cron.schedule('* * * * *', async () => {
      try {
        await this.checkAndDeliverCapsules();
      } catch (error) {
        console.error('Scheduler error:', error);
      }
    });

    this.isRunning = true;
    console.log('Capsule delivery scheduler started');
  }

  stop() {
    if (this.job) {
      this.job.stop();
      this.isRunning = false;
      console.log('Capsule delivery scheduler stopped');
    }
  }

  async ensureDatabaseConnection() {
    if (mongoose.connection.readyState !== 1) {
      console.log('Database not connected, establishing connection...');
      try {
        await mongoose.connect(process.env.MONGODB_URI, {
          useNewUrlParser: true,
          useUnifiedTopology: true,
        });
        console.log('Database connection established for scheduler');
      } catch (error) {
        console.error('Failed to establish database connection for scheduler:', error);
        throw error;
      }
    }
  }

  async checkAndDeliverCapsules() {
    const now = new Date();
    console.log(`Checking for deliverable capsules at ${now.toISOString()}`);

    try {
      // Ensure database connection
      await this.ensureDatabaseConnection();

      // Find capsules that are pending and past their delivery date
      const deliverableCapsules = await Capsule.find({
        status: 'pending',
        deliveryDate: { $lte: now.toISOString() } // Ensure deliveryDate is compared in UTC
      }).populate('userId', 'email username');

      console.log(`Found ${deliverableCapsules.length} capsules to deliver`);

      for (const capsule of deliverableCapsules) {
        try {
          console.log(`Capsule "${capsule.title}" is due for delivery at ${capsule.deliveryDate.toISOString()}`);
          await this.deliverCapsule(capsule);
        } catch (deliveryError) {
          console.error(`Failed to deliver capsule ${capsule._id}:`, deliveryError);
          await this.markCapsuleAsFailed(capsule, deliveryError.message);
        }
      }
    } catch (error) {
      console.error('Error checking for deliverable capsules:', error);
    }
  }

  async deliverCapsule(capsule) {
    console.log(`Delivering capsule: ${capsule.title} (${capsule._id})`);
    console.log(`Sending capsule: ${capsule.title} to ${capsule.recipient_email}`);

    try {
      const emailSent = await emailService.sendEmail(capsule); // Send email and check if it was successful

      if (emailSent) {
        // Only mark as delivered if email was successfully sent
        const reflection = await aiService.generateReflection(
          capsule.content,
          capsule.aiAnalysis
        );

        // Update capsule with reflection and mark as delivered
        capsule.aiReflection = reflection;
        capsule.status = 'delivered';
        capsule.deliveredAt = new Date();
        await capsule.save();

        console.log(`Capsule ${capsule.title} marked as delivered`);
        console.log(`Successfully delivered capsule: ${capsule.title}`);
      } else {
        // If email fails, keep status as pending so it retries later
        console.warn(`Email failed for capsule ${capsule._id}, keeping status as pending for retry`);
        emailService.logCapsuleDelivery(capsule, 'Email sending failed - will retry');
      }
      
    } catch (error) {
      console.error(`Error delivering capsule ${capsule._id}:`, error);
      // Keep status as pending on error so it retries
      console.warn(`Capsule ${capsule._id} delivery failed, keeping status as pending for retry`);
    }
  }

  async markCapsuleAsFailed(capsule, errorMessage) {
    try {
      capsule.status = 'failed';
      capsule.aiReflection = `Delivery failed: ${errorMessage}`;
      await capsule.save();
      console.log(`Marked capsule ${capsule._id} as failed`);
    } catch (saveError) {
      console.error(`Failed to mark capsule ${capsule._id} as failed:`, saveError);
    }
  }

  async getSchedulerStats() {
    const stats = {
      totalCapsules: await Capsule.countDocuments(),
      pendingCapsules: await Capsule.countDocuments({ status: 'pending' }),
      deliveredCapsules: await Capsule.countDocuments({ status: 'delivered' }),
      failedCapsules: await Capsule.countDocuments({ status: 'failed' }),
      nextDeliveryCheck: this.isRunning ? 'Running every minute' : 'Not running',
      isRunning: this.isRunning
    };

    // Get next delivery time for pending capsules
    const nextCapsule = await Capsule.findOne({ status: 'pending' })
      .sort({ deliveryDate: 1 })
      .select('deliveryDate title');

    if (nextCapsule) {
      stats.nextScheduledDelivery = {
        date: nextCapsule.deliveryDate,
        title: nextCapsule.title,
        daysUntil: Math.ceil((nextCapsule.deliveryDate - new Date()) / (1000 * 60 * 60 * 24))
      };
    }

    return stats;
  }

  // Manual delivery for testing
  async deliverCapsuleById(capsuleId) {
    const capsule = await Capsule.findById(capsuleId).populate('userId', 'email username');
    
    if (!capsule) {
      throw new Error('Capsule not found');
    }

    if (capsule.status !== 'pending') {
      throw new Error(`Capsule is already ${capsule.status}`);
    }

    return await this.deliverCapsule(capsule);
  }

  // Force check for testing
  async forceCheck() {
    console.log('Manual capsule check triggered');
    await this.checkAndDeliverCapsules();
  }
}

// Create singleton instance
const schedulerService = new SchedulerService();

module.exports = { SchedulerService, schedulerService };
