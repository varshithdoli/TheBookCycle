const books = require('../models/Book');
const fs = require('fs');
const path = require('path');

/**
 * Get all books (with optional search, filter, and sort)
 * GET /api/books
 */
function getBooks(req, res) {
    try {
        const { q, category, condition, sort, minPrice, maxPrice, sellerId } = req.query;

        let result = books.getAll();

        // 1. Filter active only (unless fetching by specific seller)
        if (!sellerId) {
            result = result.filter(b => b.status === 'active' && b.quantity > 0);
        } else {
            result = result.filter(b => b.sellerId === sellerId);
        }

        // 2. Text Search (title, author, isbn, sellerName)
        if (q) {
            const query = q.toLowerCase();
            result = result.filter(b =>
                (b.title && b.title.toLowerCase().includes(query)) ||
                (b.author && b.author.toLowerCase().includes(query)) ||
                (b.isbn && b.isbn.toLowerCase().includes(query)) ||
                (b.sellerName && b.sellerName.toLowerCase().includes(query))
            );
        }

        // 3. Exact matches
        if (category) {
            result = result.filter(b => b.category.toLowerCase() === category.toLowerCase());
        }
        if (condition) {
            result = result.filter(b => b.condition.toLowerCase() === condition.toLowerCase());
        }

        // 4. Price range
        if (minPrice) {
            result = result.filter(b => b.price >= Number(minPrice));
        }
        if (maxPrice) {
            result = result.filter(b => b.price <= Number(maxPrice));
        }

        // 5. Sorting
        if (sort === 'lowest_price') {
            result.sort((a, b) => a.price - b.price);
        } else if (sort === 'highest_price') {
            result.sort((a, b) => b.price - a.price);
        } else if (sort === 'newest') {
            result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        } else {
            // popular/default — we'll mock popularity with newest for now until we add views/sales
            result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }

        res.json(result);
    } catch (err) {
        console.error('Get books error:', err);
        res.status(500).json({ error: 'Server error while fetching books.' });
    }
}

/**
 * Get a single book by ID
 * GET /api/books/:id
 */
function getBookById(req, res) {
    try {
        const book = books.getById(req.params.id);
        if (!book) {
            return res.status(404).json({ error: 'Book not found.' });
        }
        res.json(book);
    } catch (err) {
        console.error('Get book by ID error:', err);
        res.status(500).json({ error: 'Server error while fetching book.' });
    }
}

/**
 * Create a new book listing (Seller only)
 * POST /api/books
 */
function createBook(req, res) {
    try {
        const {
            title, author, category, condition, description, format,
            price, quantity, isbn
        } = req.body;

        if (!title || !author || !category || !price) {
            return res.status(400).json({ error: 'Title, author, category, and price are required.' });
        }

        // Handle uploaded files
        const imagePath = req.files?.image ? `/uploads/images/${req.files.image[0].filename}` : '';
        const filePath = req.files?.file ? `/uploads/books/${req.files.file[0].filename}` : '';

        const newBook = books.create({
            title,
            author,
            category,
            condition: condition || 'Good',
            description: description || '',
            price: Number(price),
            quantity: quantity ? Number(quantity) : 1,
            format: format || (filePath ? 'digital' : 'physical'),
            isbn: isbn || '',
            image: imagePath,
            file: filePath,
            status: 'active',
            sellerId: req.user.id,
            sellerName: req.user.name // from token
        });

        res.status(201).json({ message: 'Book created successfully.', book: newBook });
    } catch (err) {
        console.error('Create book error:', err);
        res.status(500).json({ error: 'Server error while creating book.' });
    }
}

/**
 * Update an existing book (Seller only)
 * PUT /api/books/:id
 */
function updateBook(req, res) {
    try {
        const book = books.getById(req.params.id);

        if (!book) {
            return res.status(404).json({ error: 'Book not found.' });
        }

        // Only the seller who owns the book or an admin can update it
        if (book.sellerId !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'You do not have permission to edit this book.' });
        }

        const updates = { ...req.body };

        // Prevent overriding secure fields
        delete updates.id;
        delete updates.sellerId;
        delete updates.sellerName;

        if (updates.price) updates.price = Number(updates.price);
        if (updates.quantity) updates.quantity = Number(updates.quantity);

        // Handle new file uploads
        if (req.files?.image) {
            updates.image = `/uploads/images/${req.files.image[0].filename}`;
            // Optional: Delete old image file here
        }
        if (req.files?.file) {
            updates.file = `/uploads/books/${req.files.file[0].filename}`;
        }

        const updatedBook = books.update(req.params.id, updates);
        res.json({ message: 'Book updated successfully.', book: updatedBook });
    } catch (err) {
        console.error('Update book error:', err);
        res.status(500).json({ error: 'Server error while updating book.' });
    }
}

/**
 * Delete a book (Seller only)
 * DELETE /api/books/:id
 */
function deleteBook(req, res) {
    try {
        const book = books.getById(req.params.id);

        if (!book) {
            return res.status(404).json({ error: 'Book not found.' });
        }

        if (book.sellerId !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'You do not have permission to delete this book.' });
        }

        // Optional: Delete associated files from disk
        if (book.image) {
            const imgPath = path.join(__dirname, '..', book.image);
            if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
        }
        if (book.file) {
            const filePath = path.join(__dirname, '..', book.file);
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        }

        books.delete(req.params.id);
        res.json({ message: 'Book deleted successfully.' });
    } catch (err) {
        console.error('Delete book error:', err);
        res.status(500).json({ error: 'Server error while deleting book.' });
    }
}

/**
 * Get distinct categories, authors, etc. for filters
 * GET /api/books/meta/filters
 */
function getFilters(req, res) {
    try {
        const allBooks = books.getAll();

        const categories = [...new Set(allBooks.map(b => b.category).filter(Boolean))];
        const authors = [...new Set(allBooks.map(b => b.author).filter(Boolean))];
        const conditions = [...new Set(allBooks.map(b => b.condition).filter(Boolean))];

        res.json({ categories, authors, conditions });
    } catch (err) {
        console.error('Get filters error:', err);
        res.status(500).json({ error: 'Server error fetching filters.' });
    }
}

module.exports = {
    getBooks,
    getBookById,
    createBook,
    updateBook,
    deleteBook,
    getFilters
};
