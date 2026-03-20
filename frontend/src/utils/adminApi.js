import api from './api';

export const adminApi = {
    // Get platform-wide statistics
    getStats: async () => {
        const { data } = await api.get('/admin/stats');
        return data;
    },

    // Get all users
    getUsers: async () => {
        const { data } = await api.get('/admin/users');
        return data;
    },

    // Toggle user ban status
    toggleBan: async (userId) => {
        const { data } = await api.patch(`/admin/users/${userId}/ban`);
        return data;
    },

    // Get all platform orders
    getOrders: async () => {
        const { data } = await api.get('/admin/orders');
        return data;
    },

    // Forcibly remove a book listing
    deleteBook: async (bookId) => {
        const { data } = await api.delete(`/admin/books/${bookId}`);
        return data;
    },

    // Approve a seller
    approveSeller: async (sellerId) => {
        const { data } = await api.patch(`/admin/sellers/${sellerId}/approve`);
        return data;
    },

    // Reject/Suspend a seller
    rejectSeller: async (sellerId) => {
        const { data } = await api.patch(`/admin/sellers/${sellerId}/reject`);
        return data;
    },

    // Get sales reports
    getReports: async () => {
        const { data } = await api.get('/admin/reports');
        return data;
    }
};
