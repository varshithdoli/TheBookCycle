import api from './api';

export const orderApi = {
    // Create a new order (Checkout)
    create: async (orderData) => {
        const { data } = await api.post('/orders', orderData);
        return data;
    },

    // Process payment for an order
    processPayment: async (orderId, paymentData) => {
        const { data } = await api.post(`/orders/${orderId}/process-payment`, paymentData);
        return data;
    },

    // Get orders for the logged-in user
    getMyOrders: async () => {
        const { data } = await api.get('/orders/my-orders');
        return data;
    },

    // Get specific order details
    getById: async (id) => {
        const { data } = await api.get(`/orders/${id}`);
        return data;
    },

    // Update order status
    updateStatus: async (id, status) => {
        const { data } = await api.patch(`/orders/${id}/status`, { status });
        return data;
    }
};
