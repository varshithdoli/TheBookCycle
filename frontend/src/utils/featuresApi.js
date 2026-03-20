import api from './api';

export const featuresApi = {
    // Wishlist
    getWishlist: async () => { const { data } = await api.get('/features/wishlist'); return data; },
    addToWishlist: async (bookId) => { const { data } = await api.post(`/features/wishlist/${bookId}`); return data; },
    removeFromWishlist: async (bookId) => { const { data } = await api.delete(`/features/wishlist/${bookId}`); return data; },

    // Eco Impact (public)
    getEcoImpact: async () => { const { data } = await api.get('/features/eco-impact'); return data; },

    // Recommendations & Nearby
    getRecommendations: async () => { const { data } = await api.get('/features/recommendations'); return data; },
    getNearbySellers: async (location = "") => { const { data } = await api.get(`/features/nearby-sellers?location=${location}`); return data; },

    // Exchanges
    getExchanges: async () => { const { data } = await api.get('/exchanges'); return data; },
    createExchange: async (payload) => { const { data } = await api.post('/exchanges', payload); return data; },
    respondToExchange: async (id, action) => { const { data } = await api.patch(`/exchanges/${id}`, { action }); return data; }
};
