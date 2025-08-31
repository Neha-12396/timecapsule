const mongoose = require('mongoose');

const capsuleSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  content: {
    type: String,
    required: true,
    maxlength: 5000
  },
  deliveryDate: {
    type: Date,
    required: true,
    validate: {
      validator: function(value) {
        // Only validate if this is a new document (creation)
        // Allow past dates for existing capsules during delivery
        return this.isNew ? value > new Date() : true;
      },
      message: 'Delivery date must be in the future when creating a new capsule'
    }
  },
  recipient_email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    validate: {
      validator: function(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
      },
      message: 'Please provide a valid email address'
    }
  },
  status: {
    type: String,
    enum: ['pending', 'delivered', 'failed'],
    default: 'pending'
  },
  aiAnalysis: {
    sentiment: {
      type: String,
      enum: ['positive', 'negative', 'neutral'],
      default: 'neutral'
    },
    keywords: [{
      type: String,
      trim: true
    }],
    themes: [{
      type: String,
      trim: true
    }],
    confidence: {
      type: Number,
      min: 0,
      max: 1,
      default: 0
    }
  },
  aiReflection: {
    type: String,
    maxlength: 2000
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  deliveredAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Index for better query performance
capsuleSchema.index({ userId: 1, deliveryDate: 1 });
capsuleSchema.index({ status: 1, deliveryDate: 1 });

// Virtual for days until delivery
capsuleSchema.virtual('daysUntilDelivery').get(function() {
  const now = new Date();
  const diffTime = this.deliveryDate - now;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Method to check if capsule is deliverable
capsuleSchema.methods.isDeliverable = function() {
  return this.status === 'pending' && this.deliveryDate <= new Date();
};

module.exports = mongoose.model('Capsule', capsuleSchema);
