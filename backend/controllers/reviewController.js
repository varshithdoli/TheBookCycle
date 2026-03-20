const reviews = require('../models/Review');
const users = require('../models/User');
const books = require('../models/Book');

/**
 * Add a new rating and review
 * POST /api/reviews
 */
function createReview(req, res) {
    try {
        const { targetId, targetType, rating, reviewText } = req.body;
        const buyerId = req.user.id;
        const buyerName = req.user.name;

        if (!targetId || !targetType || !rating) {
            return res.status(400).json({ error: 'targetId, targetType, and rating (1-5) are required.' });
        }

        if (!['book', 'seller'].includes(targetType)) {
            return res.status(400).json({ error: 'targetType must be either "book" or "seller".' });
        }

        if (rating < 1 || rating > 5) {
            return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
        }

        // Verify Target Exists
        if (targetType === 'book') {
            const book = books.getById(targetId);
            if (!book) return res.status(404).json({ error: 'Book not found.' });
        } else {
            const seller = users.getById(targetId);
            if (!seller || seller.role !== 'seller') return res.status(404).json({ error: 'Seller not found.' });
        }

        // Check if user already reviewed this target
        const existingReview = reviews.getAll().find(r => r.buyerId === buyerId && r.targetId === targetId);
        if (existingReview) {
            return res.status(400).json({ error: 'You have already reviewed this item.' });
        }

        const newReview = reviews.create({
            buyerId,
            buyerName,
            targetId,
            targetType,
            rating: Number(rating),
            reviewText: reviewText || ''
        });

        res.status(201).json({ message: 'Review added successfully', review: newReview });
    } catch (err) {
        console.error('Create review error:', err);
        res.status(500).json({ error: 'Server error while creating review.' });
    }
}

/**
 * Get all reviews for a specific target (Book or Seller)
 * GET /api/reviews/:targetType/:targetId
 */
function getTargetReviews(req, res) {
    try {
        const { targetType, targetId } = req.params;

        // Validate target type
        if (!['book', 'seller'].includes(targetType)) {
            return res.status(400).json({ error: 'Invalid target type. Use "book" or "seller".' });
        }

        const allReviews = reviews.getAll();
        const targetReviews = allReviews.filter(r => r.targetType === targetType && r.targetId === targetId);

        // Calculate Aggregates
        let averageRating = 0;
        const count = targetReviews.length;

        if (count > 0) {
            const sum = targetReviews.reduce((acc, r) => acc + r.rating, 0);
            averageRating = (sum / count).toFixed(1);
        }

        res.json({
            averageRating: Number(averageRating),
            totalReviews: count,
            reviews: targetReviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        });

    } catch (err) {
        console.error('Get reviews error:', err);
        res.status(500).json({ error: 'Server error while fetching reviews.' });
    }
}

/**
 * Delete a review (Only the author or an admin)
 * DELETE /api/reviews/:id
 */
function deleteReview(req, res) {
    try {
        const reviewId = req.params.id;
        const review = reviews.getById(reviewId);

        if (!review) {
            return res.status(404).json({ error: 'Review not found.' });
        }

        // Check auth
        if (review.buyerId !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Unauthorized to delete this review.' });
        }

        reviews.delete(reviewId);
        res.json({ message: 'Review deleted successfully.' });

    } catch (err) {
        console.error('Delete review error:', err);
        res.status(500).json({ error: 'Server error while deleting review.' });
    }
}

module.exports = {
    createReview,
    getTargetReviews,
    deleteReview
};
