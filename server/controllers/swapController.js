const Event = require('../models/Event');
const SwapRequest = require('../models/SwapRequest');
const mongoose = require('mongoose');

// @desc    Get all swappable slots (not owned by current user)
// @route   GET /api/swappable-slots
exports.getSwappableSlots = async (req, res) => {
    try {
        const slots = await Event.find({
            status: 'SWAPPABLE',
            owner: { $ne: req.user.id } // [cite: 37]
        }).populate('owner', 'name email'); // Populate owner info

        res.json(slots); // [cite: 36]
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a new swap request
// @route   POST /api/swap-request
exports.createSwapRequest = async (req, res) => {
    const { mySlotId, theirSlotId } = req.body; // [cite: 41]
    const requesterId = req.user.id;

    // Use a transaction for this operation
    const session = await mongoose.startSession();
    session.startTransaction();
    
    try {
        const mySlot = await Event.findById(mySlotId).session(session);
        const theirSlot = await Event.findById(theirSlotId).session(session);

        // 1. Verify slots exist and are swappable [cite: 42]
        if (!mySlot || !theirSlot) {
            throw new Error('One or both slots not found.');
        }
        if (mySlot.owner.toString() !== requesterId) {
            throw new Error('You do not own the slot you are offering.');
        }
        if (mySlot.status !== 'SWAPPABLE' || theirSlot.status !== 'SWAPPABLE') {
            throw new Error('One or both slots are not currently swappable.');
        }
        if (theirSlot.owner.toString() === requesterId) {
            throw new Error('You cannot swap with yourself.');
        }

        // 2. Create SwapRequest record [cite: 43]
        const swapRequest = new SwapRequest({
            requester: requesterId,
            responder: theirSlot.owner,
            offeredSlot: mySlotId,
            requestedSlot: theirSlotId,
            status: 'PENDING',
        });
        await swapRequest.save({ session });

        // 3. Update status of both slots to SWAP_PENDING [cite: 44]
        mySlot.status = 'SWAP_PENDING';
        theirSlot.status = 'SWAP_PENDING';
        await mySlot.save({ session });
        await theirSlot.save({ session });
        
        // If all good, commit the transaction
        await session.commitTransaction();
        res.status(201).json(swapRequest);

    } catch (error) {
        // If anything fails, abort the transaction
        await session.abortTransaction();
        res.status(400).json({ message: error.message });
    } finally {
        session.endSession();
    }
};

// @desc    Respond to an incoming swap request
// @route   POST /api/swap-response/:requestId
exports.respondToSwapRequest = async (req, res) => {
    const { requestId } = req.params;
    const { accept } = req.body; // [cite: 47] (true/false)
    const responderId = req.user.id;

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const swapRequest = await SwapRequest.findById(requestId).session(session);

        if (!swapRequest) {
            throw new Error('Swap request not found.');
        }
        if (swapRequest.responder.toString() !== responderId) {
            throw new Error('You are not authorized to respond to this request.');
        }
        if (swapRequest.status !== 'PENDING') {
            throw new Error('This request has already been responded to.');
        }

        const offeredSlot = await Event.findById(swapRequest.offeredSlot).session(session);
        const requestedSlot = await Event.findById(swapRequest.requestedSlot).session(session);
        
        if (!offeredSlot || !requestedSlot) {
            throw new Error('One or both events involved in this swap no longer exist.');
        }

        if (accept === false) {
            // --- IF REJECTED --- [cite: 48]
            swapRequest.status = 'REJECTED';
            // Set slots back to SWAPPABLE (only if they are still PENDING)
            if (offeredSlot.status === 'SWAP_PENDING') offeredSlot.status = 'SWAPPABLE';
            if (requestedSlot.status === 'SWAP_PENDING') requestedSlot.status = 'SWAPPABLE';
            
            await swapRequest.save({ session });
            await offeredSlot.save({ session });
            await requestedSlot.save({ session });

            await session.commitTransaction();
            res.status(200).json({ message: 'Swap rejected successfully.' });

        } else {
            // --- IF ACCEPTED --- [cite: 49]
            // This is the key transaction! [cite: 50]
            
            // 1. Swap the owners
            const originalOfferer = offeredSlot.owner;
            const originalRequester = requestedSlot.owner;
            
            offeredSlot.owner = originalRequester;
            requestedSlot.owner = originalOfferer;
            
            // 2. Set status back to BUSY
            offeredSlot.status = 'BUSY';
            requestedSlot.status = 'BUSY';
            
            // 3. Mark request as ACCEPTED
            swapRequest.status = 'ACCEPTED';

            await offeredSlot.save({ session });
            await requestedSlot.save({ session });
            await swapRequest.save({ session });
            
            // ** CRITICAL BONUS STEP **
            // You must also find and reject all *other* PENDING swap requests
            // that involve *either* of these two slots.
            
            await SwapRequest.updateMany(
                {
                    _id: { $ne: swapRequest._id }, // Not this request
                    status: 'PENDING',
                    $or: [
                        { offeredSlot: offeredSlot._id }, { requestedSlot: offeredSlot._id },
                        { offeredSlot: requestedSlot._id }, { requestedSlot: requestedSlot._id }
                    ]
                },
                { status: 'REJECTED' },
                { session }
            );

            await session.commitTransaction();
            res.status(200).json({ message: 'Swap accepted! Calendars updated.' });
        }
    } catch (error) {
        await session.abortTransaction();
        res.status(400).json({ message: error.message });
    } finally {
        session.endSession();
    }
};