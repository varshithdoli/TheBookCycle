import api from './api';

export const bookApi = {
    // Public
    getAll: async (params = {}) => {
        const { data } = await api.get('/books', { params });
        return data;
    },

    getById: async (id) => {
        const { data } = await api.get(`/books/${id}`);
        return data;
    },

    getFilters: async () => {
        const { data } = await api.get('/books/meta/filters');
        return data;
    },

    // Protected (Seller)
    create: async (formData) => {
        // formData should be instance of FormData to handle file uploads
        const { data } = await api.post('/books', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return data;
    },

    update: async (id, formData) => {
        const { data } = await api.put(`/books/${id}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return data;
    },

    delete: async (id) => {
        const { data } = await api.delete(`/books/${id}`);
        return data;
    }
};
