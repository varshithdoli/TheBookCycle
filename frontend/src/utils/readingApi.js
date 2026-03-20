import api from './api';

export const readingApi = {
    // Get reading progress and bookmarks for a book
    getProgress: async (bookId) => {
        const { data } = await api.get(`/reading/${bookId}`);
        return data;
    },

    // Update reading progress (current page, total pages)
    updateProgress: async (bookId, payload) => {
        const { data } = await api.patch(`/reading/${bookId}`, payload);
        return data;
    },

    // Add a bookmark
    addBookmark: async (bookId, page, label) => {
        const { data } = await api.post(`/reading/${bookId}/bookmark`, { page, label });
        return data;
    },

    // Remove a bookmark
    removeBookmark: async (bookId, page) => {
        const { data } = await api.delete(`/reading/${bookId}/bookmark/${page}`);
        return data;
    }
};
