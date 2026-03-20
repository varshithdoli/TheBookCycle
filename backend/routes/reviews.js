const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const {
    createReview,
    getTargetReviews,
    deleteReview
} = require('../controllers/reviewController');

// Public route to view reviews matching a target
router.get('/:targetType/:targetId', getTargetReviews);

// Protected routes to mutate reviews
router.post('/', authMiddleware, createReview);
router.delete('/:id', authMiddleware, deleteReview);

module.exports = router;
