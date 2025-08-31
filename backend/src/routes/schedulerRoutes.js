const express = require('express');
const { schedulerService } = require('../services/scheduler');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Force check for deliverable capsules (for testing)
router.post('/force-check', async (req, res) => {
  try {
    await schedulerService.forceCheck();
    res.json({ 
      success: true, 
      message: 'Manual capsule check triggered successfully' 
    });
  } catch (error) {
    console.error('Error triggering force check:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to trigger manual check',
      error: error.message 
    });
  }
});

// Get scheduler statistics
router.get('/stats', async (req, res) => {
  try {
    const stats = await schedulerService.getSchedulerStats();
    res.json({ 
      success: true, 
      data: stats 
    });
  } catch (error) {
    console.error('Error getting scheduler stats:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to get scheduler statistics',
      error: error.message 
    });
  }
});

// Manually deliver a specific capsule by ID
router.post('/deliver/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await schedulerService.deliverCapsuleById(id);
    res.json({ 
      success: true, 
      message: `Capsule ${id} delivered successfully` 
    });
  } catch (error) {
    console.error('Error delivering capsule:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to deliver capsule',
      error: error.message 
    });
  }
});

module.exports = router;
