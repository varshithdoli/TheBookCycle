const reading = require('../models/Reading');

/**
 * Get or create a reading session for user + book
 * GET /api/reading/:bookId
 */
function getReadingProgress(req, res) {
    try {
        const { bookId } = req.params;
        const userId = req.user.id;

        const all = reading.getAll();
        let session = all.find(r => r.userId === userId && r.bookId === bookId);

        if (!session) {
            session = reading.create({
                userId,
                bookId,
                currentPage: 1,
                totalPages: 0,
                bookmarks: [],
                lastReadAt: new Date().toISOString()
            });
        }

        res.json(session);
    } catch (err) {
        console.error('Get reading progress error:', err);
        res.status(500).json({ error: 'Server error.' });
    }
}

/**
 * Update reading progress (current page, total pages)
 * PATCH /api/reading/:bookId
 */
function updateReadingProgress(req, res) {
    try {
        const { bookId } = req.params;
        const userId = req.user.id;
        const { currentPage, totalPages } = req.body;

        const all = reading.getAll();
        let session = all.find(r => r.userId === userId && r.bookId === bookId);

        if (!session) {
            session = reading.create({
                userId, bookId,
                currentPage: currentPage || 1,
                totalPages: totalPages || 0,
                bookmarks: [],
                lastReadAt: new Date().toISOString()
            });
        } else {
            const updates = { lastReadAt: new Date().toISOString() };
            if (currentPage !== undefined) updates.currentPage = currentPage;
            if (totalPages !== undefined) updates.totalPages = totalPages;
            session = reading.update(session.id, updates);
        }

        res.json(session);
    } catch (err) {
        console.error('Update reading progress error:', err);
        res.status(500).json({ error: 'Server error.' });
    }
}

/**
 * Add a bookmark
 * POST /api/reading/:bookId/bookmark
 */
function addBookmark(req, res) {
    try {
        const { bookId } = req.params;
        const userId = req.user.id;
        const { page, label } = req.body;

        if (!page) return res.status(400).json({ error: 'Page number is required.' });

        const all = reading.getAll();
        let session = all.find(r => r.userId === userId && r.bookId === bookId);

        if (!session) {
            session = reading.create({
                userId, bookId, currentPage: page, totalPages: 0,
                bookmarks: [{ page, label: label || `Page ${page}`, createdAt: new Date().toISOString() }],
                lastReadAt: new Date().toISOString()
            });
        } else {
            const bookmarks = session.bookmarks || [];
            // Prevent duplicate bookmark on same page
            if (bookmarks.find(b => b.page === page)) {
                return res.status(400).json({ error: 'Bookmark already exists for this page.' });
            }
            bookmarks.push({ page, label: label || `Page ${page}`, createdAt: new Date().toISOString() });
            session = reading.update(session.id, { bookmarks });
        }

        res.json(session);
    } catch (err) {
        console.error('Add bookmark error:', err);
        res.status(500).json({ error: 'Server error.' });
    }
}

/**
 * Remove a bookmark
 * DELETE /api/reading/:bookId/bookmark/:page
 */
function removeBookmark(req, res) {
    try {
        const { bookId, page } = req.params;
        const userId = req.user.id;
        const pageNum = parseInt(page, 10);

        const all = reading.getAll();
        const session = all.find(r => r.userId === userId && r.bookId === bookId);

        if (!session) return res.status(404).json({ error: 'No reading session found.' });

        const bookmarks = (session.bookmarks || []).filter(b => b.page !== pageNum);
        reading.update(session.id, { bookmarks });

        res.json({ message: 'Bookmark removed.', bookmarks });
    } catch (err) {
        console.error('Remove bookmark error:', err);
        res.status(500).json({ error: 'Server error.' });
    }
}

module.exports = { getReadingProgress, updateReadingProgress, addBookmark, removeBookmark };
