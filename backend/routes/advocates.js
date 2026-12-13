import express from 'express';
import User from '../models/User.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// @route   GET /api/advocates
// @desc    Get all advocates for public suggestion page
// @access  Public
router.get('/', async (req, res) => {
    try {
        // Find all users where role is "advocate"
        const advocates = await User.find({ role: 'advocate' }).select('-password -email -balance');
        res.json(advocates);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// @route   GET /api/advocates/profile
// @desc    Get the logged in advocate's profile
// @access  Private (Advocate)
router.get('/profile', protect, (req, res) => {
    if (req.user?.role !== 'advocate') {
        return res.status(403).json({ message: 'Not authorized as an advocate' });
    }
    res.json(req.user);
});

// @route   PUT /api/advocates/profile
// @desc    Update the logged in advocate's profile
// @access  Private (Advocate)
router.put('/profile', protect, async (req, res) => {
    try {
        if (req.user?.role !== 'advocate') {
            return res.status(403).json({ message: 'Not authorized as an advocate' });
        }

        for (const field of ['name', 'phone', 'location', 'workplace', 'serviceFee', 'expertise', 'details']) {
            if (req.body[field] !== undefined) req.user[field] = req.body[field];
        }
        // The form sends an empty string when no experience is set
        if (req.body.experience) req.user.experience = req.body.experience;

        res.json(await req.user.save());
    } catch (error) {
        console.error(error);
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: error.message });
        }
        res.status(500).json({ message: 'Server Error' });
    }
});

export default router;
