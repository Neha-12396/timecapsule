const express = require('express');
const {
  createCapsule,
  getAllCapsules,
  updateCapsule,
  deleteCapsule,
  getCapsuleById,
  analyzeCapsule // New function for AI analysis
} = require('../controllers/capsuleController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Create a new capsule
router.post('/', createCapsule);

// Get all capsules for the user
router.get('/', getAllCapsules);

// Get a specific capsule by ID
router.get('/:id', getCapsuleById);

// Update a capsule
router.put('/:id', updateCapsule);

// Delete a capsule
router.delete('/:id', deleteCapsule);

module.exports = router;
