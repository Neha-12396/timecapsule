const Capsule = require('../models/Capsule');
const aiService = require('../services/aiService');
const { emailService } = require('../services/emailService');

const analyzeCapsule = async (req, res) => {
  try {
    const capsuleId = req.params.id;
    const capsule = await Capsule.findById(capsuleId);

    if (!capsule) {
      return res.status(404).json({
        success: false,
        message: 'Capsule not found'
      });
    }

    // Call AI service for analysis
    const analysisResult = await aiService.analyze(capsule.content);

    // Update capsule with AI analysis
    capsule.aiAnalysis = analysisResult;
    await capsule.save();

    res.json({
      success: true,
      message: 'Capsule analyzed successfully',
      data: capsule
    });
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during analysis'
    });
  }
};

const createCapsule = async (req, res) => {
  try {
    const { title, content, deliveryDate, recipient_email } = req.body;

    // Validation
    if (!title || !content || !deliveryDate || !recipient_email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, content, delivery date, and recipient email'
      });
    }

    const capsule = new Capsule({
      title,
      content,
      deliveryDate,
      recipient_email,
      userId: req.user._id
    });

    // Analyze content with AI
    const aiAnalysis = await aiService.analyzeContent(content);
    capsule.aiAnalysis = aiAnalysis;

    await capsule.save();

    // Check if delivery date is today or in the past - send immediately
    const now = new Date();
    const deliveryDateTime = new Date(deliveryDate);
    
    if (deliveryDateTime <= now) {
      console.log(`Delivery date is today or in the past (${deliveryDateTime.toISOString()}), sending email immediately...`);
      
      try {
        // Prepare capsule data for email service
        const emailCapsule = {
          recipientEmail: recipient_email, // This matches the emailService expectation
          title: title,
          content: content,
          message: content, // Use content as message
          aiAnalysis: aiAnalysis,
          createdAt: capsule.createdAt // Add createdAt for email template
        };

        // Send email immediately
        const emailSent = await emailService.sendEmail(emailCapsule);
        
        if (emailSent) {
          // Update capsule status to delivered
          capsule.status = 'delivered';
          capsule.deliveredAt = new Date();
          await capsule.save();
          console.log(`Email sent successfully and capsule marked as delivered: ${capsule._id}`);
        } else {
          // Update capsule status to failed
          capsule.status = 'failed';
          await capsule.save();
          console.log(`Email failed to send, capsule marked as failed: ${capsule._id}`);
        }
      } catch (emailError) {
        console.error('Email sending error:', emailError);
        if (emailError.response) {
          console.error('SendGrid error response body:', emailError.response.body);
          console.error('SendGrid error response headers:', emailError.response.headers);
        }
        
        // Update capsule status to failed
        capsule.status = 'failed';
        await capsule.save();
        console.log(`Email error, capsule marked as failed: ${capsule._id}`);
      }
    } else {
      console.log(`Capsule scheduled for future delivery: ${deliveryDateTime.toISOString()}`);
    }

    res.status(201).json({
      success: true,
      message: 'Capsule created successfully',
      data: capsule
    });

  } catch (error) {
    console.error('Create capsule error:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error creating capsule'
    });
  }
};

// Get all capsules for the user
const getAllCapsules = async (req, res) => {
  try {
    const capsules = await Capsule.find({ userId: req.user._id });

    res.json({
      success: true,
      data: capsules
    });

  } catch (error) {
    console.error('Get all capsules error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching capsules'
    });
  }
};

// Update a capsule
const updateCapsule = async (req, res) => {
  try {
    const { title, content, deliveryDate } = req.body;
    const capsuleId = req.params.id;

    const capsule = await Capsule.findById(capsuleId);

    if (!capsule || capsule.userId.toString() !== req.user._id.toString()) {
      return res.status(404).json({
        success: false,
        message: 'Capsule not found or not authorized'
      });
    }

    capsule.title = title || capsule.title;
    capsule.content = content || capsule.content;
    capsule.deliveryDate = deliveryDate || capsule.deliveryDate;

    // Re-analyze content if it has changed
    if (content) {
      capsule.aiAnalysis = await aiService.analyzeContent(content);
    }

    await capsule.save();

    res.json({
      success: true,
      message: 'Capsule updated successfully',
      data: capsule
    });

  } catch (error) {
    console.error('Update capsule error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating capsule'
    });
  }
};

// Delete a capsule
const deleteCapsule = async (req, res) => {
  try {
    const capsuleId = req.params.id;

    const capsule = await Capsule.findById(capsuleId);

    if (!capsule || capsule.userId.toString() !== req.user._id.toString()) {
      return res.status(404).json({
        success: false,
        message: 'Capsule not found or not authorized'
      });
    }

    await Capsule.deleteOne({ _id: capsuleId });

    res.json({
      success: true,
      message: 'Capsule deleted successfully'
    });

  } catch (error) {
    console.error('Delete capsule error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting capsule'
    });
  }
};

// Get a single capsule by ID
const getCapsuleById = async (req, res) => {
  try {
    const capsuleId = req.params.id;

    const capsule = await Capsule.findById(capsuleId).populate('userId', 'username');

    if (!capsule || capsule.userId.toString() !== req.user._id.toString()) {
      return res.status(404).json({
        success: false,
        message: 'Capsule not found or not authorized'
      });
    }

    res.json({
      success: true,
      data: capsule
    });

  } catch (error) {
    console.error('Get capsule by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching capsule'
    });
  }
};

module.exports = {
  createCapsule,
  getAllCapsules,
  updateCapsule,
  deleteCapsule,
  getCapsuleById,
  analyzeCapsule
};
