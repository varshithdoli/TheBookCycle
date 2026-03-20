const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { authMiddleware } = require('../middleware/auth');
const rateLimit = require('express-rate-limit');
const {
    register,
    login,
    getProfile,
    updateProfile,
    changePassword,
    toggleWishlist
} = require('../controllers/authController');

// Strict rate limiter for auth endpoints
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: { error: 'Too many authentication attempts. Please wait and try again.' }
});

// Public routes (rate-limited)
router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);

// Token refresh (requires valid token)
router.post('/refresh-token', authMiddleware, (req, res) => {
    try {
        const newToken = jwt.sign(
            { id: req.user.id, email: req.user.email, role: req.user.role, name: req.user.name },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );
        res.json({ token: newToken });
    } catch (err) {
        res.status(500).json({ error: 'Failed to refresh token.' });
    }
});

// Protected routes (require JWT)
router.get('/me', authMiddleware, getProfile);
router.put('/profile', authMiddleware, updateProfile);
router.put('/change-password', authMiddleware, changePassword);
router.post('/wishlist/:bookId', authMiddleware, toggleWishlist);

module.exports = router;
