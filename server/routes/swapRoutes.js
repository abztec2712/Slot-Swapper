const express = require('express');
const router = express.Router();
const {
    getSwappableSlots,
    createSwapRequest,
    respondToSwapRequest,
    getMySwapRequests // We need this for the "Requests" page
} = require('../controllers/swapController');
const { protect } = require('../middleware/authMiddleware');

// [cite: 34]
router.get('/swappable-slots', protect, getSwappableSlots);

// [cite: 38]
router.post('/request', protect, createSwapRequest);

// [cite: 45]
router.post('/response/:requestId', protect, respondToSwapRequest);

//  (This is a new function we need)
router.get('/my-requests', protect, getMySwapRequests);


module.exports = router;