const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const {
    addToWishlist,
    removeFromWishlist,
    getMyWishlist,
    getEcoImpact,
    getRecommendations,
    getNearbySellers
} = require('../controllers/featuresController');

// Public eco-impact
router.get('/eco-impact', getEcoImpact);

// Protected routes
router.get('/wishlist', authMiddleware, getMyWishlist);
router.post('/wishlist/:bookId', authMiddleware, addToWishlist);
router.delete('/wishlist/:bookId', authMiddleware, removeFromWishlist);
router.get('/recommendations', authMiddleware, getRecommendations);
router.get('/nearby-sellers', authMiddleware, getNearbySellers);

module.exports = router;
