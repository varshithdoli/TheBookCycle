import api from './api';

export const reviewApi = {
    // Get all reviews for a specific book or seller
    // targetType should be 'book' or 'seller'
    getTargetReviews: async (targetType, targetId) => {
        const { data } = await api.get(`/reviews/${targetType}/${targetId}`);
        return data;
    },

    // Create a new review
    // payload: { targetId, targetType, rating, reviewText }
    createReview: async (reviewPayload) => {
        const { data } = await api.post('/reviews', reviewPayload);
        return data;
    },

    // Delete a review user owns
    deleteReview: async (id) => {
        const { data } = await api.delete(`/reviews/${id}`);
        return data;
    }
};
