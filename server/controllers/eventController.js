const Event = require('../models/Event');

// @desc    Get all events for the logged-in user
// @route   GET /api/events
exports.getMyEvents = async (req, res) => {
    try {
        const events = await Event.find({ owner: req.user.id }).sort({ startTime: 1 });
        res.json(events);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a new event
// @route   POST /api/events
exports.createEvent = async (req, res) => {
    const { title, startTime, endTime } = req.body;
    
    if (!title || !startTime || !endTime) {
        return res.status(400).json({ message: 'Please provide all required fields' });
    }

    try {
        const event = new Event({
            title,
            startTime,
            endTime,
            status: 'BUSY', // Default status
            owner: req.user.id,
        });

        const createdEvent = await event.save();
        res.status(201).json(createdEvent);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Update an event's status (e.g., BUSY -> SWAPPABLE)
// @route   PUT /api/events/:id/status
exports.updateEventStatus = async (req, res) => {
    const { status } = req.body;
    
    // Simple validation for status
    if (!['BUSY', 'SWAPPABLE'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status update.' });
    }

    try {
        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        // Check if user owns this event
        if (event.owner.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        
        // Cannot change status if a swap is pending
        if (event.status === 'SWAP_PENDING') {
            return res.status(400).json({ message: 'Cannot change status while swap is pending.' });
        }

        event.status = status; // 
        const updatedEvent = await event.save();
        res.json(updatedEvent);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete an event
// @route   DELETE /api/events/:id
exports.deleteEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }
        if (event.owner.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        if (event.status === 'SWAP_PENDING') {
            return res.status(400).json({ message: 'Cannot delete event while swap is pending.' });
        }

        await event.remove();
        res.json({ message: 'Event removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};