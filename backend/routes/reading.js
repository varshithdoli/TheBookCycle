const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const {
    getReadingProgress,
    updateReadingProgress,
    addBookmark,
    removeBookmark
} = require('../controllers/readingController');

router.use(authMiddleware);

router.get('/:bookId', getReadingProgress);
router.patch('/:bookId', updateReadingProgress);
router.post('/:bookId/bookmark', addBookmark);
router.delete('/:bookId/bookmark/:page', removeBookmark);

module.exports = router;
