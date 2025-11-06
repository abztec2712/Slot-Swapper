const express = require('express');
const router = express.Router();
const {
    getMyEvents,
    createEvent,
    updateEventStatus,
    deleteEvent
} = require('../controllers/eventController');
const { protect } = require('../middleware/authMiddleware');

// All these routes are protected [cite: 20]
router.route('/')
    .get(protect, getMyEvents)
    .post(protect, createEvent);

router.route('/:id/status')
    .put(protect, updateEventStatus); // For "Make Swappable" 

router.route('/:id')
    .delete(protect, deleteEvent); // Optional, but good to have

module.exports = router;