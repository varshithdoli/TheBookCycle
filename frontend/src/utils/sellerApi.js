import api from './api';

export const sellerApi = {
    // Get comprehensive dashboard analytics for the logged-in seller
    getDashboardMetrics: async () => {
        const { data } = await api.get('/seller/dashboard');
        return data;
    }
};
