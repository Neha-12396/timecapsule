const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
}

// Define Capsule schema (same as in your models)
const capsuleSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  recipient_email: { type: String, required: true },
  deliveryDate: { type: Date, required: true },
  status: { type: String, enum: ['pending', 'delivered', 'failed'], default: 'pending' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  aiAnalysis: { type: String },
  aiReflection: { type: String },
  createdAt: { type: Date, default: Date.now },
  deliveredAt: { type: Date }
});

const Capsule = mongoose.model('Capsule', capsuleSchema);

async function checkDatabase() {
  try {
    console.log('🔍 Checking database for capsules...\n');

    // Get all capsules
    const allCapsules = await Capsule.find({}).sort({ createdAt: -1 });
    console.log(`📊 Total capsules in database: ${allCapsules.length}\n`);

    // Get capsules by status
    const pendingCapsules = await Capsule.find({ status: 'pending' });
    const deliveredCapsules = await Capsule.find({ status: 'delivered' });
    const failedCapsules = await Capsule.find({ status: 'failed' });

    console.log('📈 Capsule Status Summary:');
    console.log(`   Pending: ${pendingCapsules.length}`);
    console.log(`   Delivered: ${deliveredCapsules.length}`);
    console.log(`   Failed: ${failedCapsules.length}\n`);

    // Check for capsules that should be delivered
    const now = new Date();
    const overdueCapsules = await Capsule.find({
      status: 'pending',
      deliveryDate: { $lte: now }
    });

    console.log(`⏰ Overdue capsules (should be delivered): ${overdueCapsules.length}\n`);

    if (overdueCapsules.length > 0) {
      console.log('📋 Overdue Capsules Details:');
      overdueCapsules.forEach((capsule, index) => {
        console.log(`${index + 1}. "${capsule.title}"`);
        console.log(`   - ID: ${capsule._id}`);
        console.log(`   - Recipient: ${capsule.recipient_email}`);
        console.log(`   - Delivery Date: ${capsule.deliveryDate.toISOString()}`);
        console.log(`   - Created: ${capsule.createdAt.toISOString()}`);
        console.log(`   - Days overdue: ${Math.floor((now - capsule.deliveryDate) / (1000 * 60 * 60 * 24))}`);
        console.log('');
      });
    }

    // Show recent capsules
    if (allCapsules.length > 0) {
      console.log('📝 Recent Capsules:');
      allCapsules.slice(0, 5).forEach((capsule, index) => {
        console.log(`${index + 1}. "${capsule.title}" - Status: ${capsule.status} - Delivery: ${capsule.deliveryDate.toISOString()}`);
      });
    }

  } catch (error) {
    console.error('Database check error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n✅ Database connection closed');
  }
}

// Run the check
connectDB().then(checkDatabase);
