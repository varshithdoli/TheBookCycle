const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const { uploadImage, uploadBook } = require('../middleware/upload');
const {
    getBooks,
    getBookById,
    createBook,
    updateBook,
    deleteBook,
    getFilters
} = require('../controllers/bookController');

// Helper to handle multiple file fields
function handleUploads(req, res, next) {
    const multerFields = [
        { name: 'image', maxCount: 1 },
        { name: 'file', maxCount: 1 }
    ];

    // Create an instance of multer with our storage configs combined
    // Alternatively, we use uploadBook which has the higher limit, and custom filters
    // For simplicity since we split them in Phase 1, we'll use a combined approach here.
    // Actually, let's use a generic multer config for this specific route:
    const multer = require('multer');
    const path = require('path');
    const { v4: uuidv4 } = require('uuid');

    const storage = multer.diskStorage({
        destination: (req, file, cb) => {
            const isImg = ['.jpg', '.jpeg', '.png', '.webp'].includes(path.extname(file.originalname).toLowerCase());
            cb(null, path.join(__dirname, '..', 'uploads', isImg ? 'images' : 'books'));
        },
        filename: (req, file, cb) => {
            cb(null, `${uuidv4()}${path.extname(file.originalname)}`);
        }
    });

    const upload = multer({ storage }).fields(multerFields);
    upload(req, res, (err) => {
        if (err) return res.status(400).json({ error: err.message });
        next();
    });
}

// Public Routes
router.get('/', getBooks);
router.get('/meta/filters', getFilters);
router.get('/:id', getBookById);

// Protected Seller Routes (Requires Auth + Seller/Admin role)
router.post('/', authMiddleware, roleMiddleware('seller', 'admin'), handleUploads, createBook);
router.put('/:id', authMiddleware, roleMiddleware('seller', 'admin'), handleUploads, updateBook);
router.delete('/:id', authMiddleware, roleMiddleware('seller', 'admin'), deleteBook);

module.exports = router;
