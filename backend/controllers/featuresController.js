const wishlists = require('../models/Wishlist');
const books = require('../models/Book');
const orders = require('../models/Order');

/**
 * Add a book to wishlist
 * POST /api/wishlist/:bookId
 */
function addToWishlist(req, res) {
    try {
        const userId = req.user.id;
        const { bookId } = req.params;

        const book = books.getById(bookId);
        if (!book) return res.status(404).json({ error: 'Book not found.' });

        // Check if already wishlisted
        const existing = wishlists.getAll().find(w => w.userId === userId && w.bookId === bookId);
        if (existing) return res.status(400).json({ error: 'Book already in wishlist.' });

        wishlists.create({ userId, bookId });
        res.status(201).json({ message: 'Added to wishlist.' });
    } catch (err) {
        res.status(500).json({ error: 'Server error.' });
    }
}

/**
 * Remove a book from wishlist
 * DELETE /api/wishlist/:bookId
 */
function removeFromWishlist(req, res) {
    try {
        const userId = req.user.id;
        const { bookId } = req.params;

        const item = wishlists.getAll().find(w => w.userId === userId && w.bookId === bookId);
        if (!item) return res.status(404).json({ error: 'Not in wishlist.' });

        wishlists.delete(item.id);
        res.json({ message: 'Removed from wishlist.' });
    } catch (err) {
        res.status(500).json({ error: 'Server error.' });
    }
}

/**
 * Get user's wishlist with full book details
 * GET /api/wishlist
 */
function getMyWishlist(req, res) {
    try {
        const userId = req.user.id;
        const items = wishlists.getAll().filter(w => w.userId === userId);

        const enriched = items.map(w => {
            const book = books.getById(w.bookId);
            return { ...w, book: book || null };
        }).filter(w => w.book !== null);

        res.json(enriched);
    } catch (err) {
        res.status(500).json({ error: 'Server error.' });
    }
}

/**
 * Eco Impact Tracker — Platform-wide stats
 * GET /api/eco-impact
 */
function getEcoImpact(req, res) {
    try {
        const allOrders = orders.getAll();
        let totalBooksReused = 0;

        allOrders.forEach(o => {
            if (o.paymentStatus === 'completed' || o.paymentMethod === 'cod') {
                o.items.forEach(item => { totalBooksReused += item.quantity; });
            }
        });

        // Fun eco calculations
        const treeSavedPerBook = 0.005; // ~1 tree per 200 books
        const co2SavedPerBook = 2.5;   // ~2.5 kg CO2 saved per reused book
        const waterSavedPerBook = 7.5; // ~7.5 liters water saved

        res.json({
            totalBooksReused,
            treesSaved: (totalBooksReused * treeSavedPerBook).toFixed(2),
            co2Saved: (totalBooksReused * co2SavedPerBook).toFixed(1),
            waterSaved: (totalBooksReused * waterSavedPerBook).toFixed(0)
        });
    } catch (err) {
        res.status(500).json({ error: 'Server error.' });
    }
}

/**
 * AI-based Book Recommendations (simple content-based)
 * GET /api/recommendations
 */
function getRecommendations(req, res) {
    try {
        const userId = req.user.id;
        const allBooks = books.getAll();
        const allOrders = orders.getAll();

        // Build user interest profile from past orders
        const userOrders = allOrders.filter(o => o.buyerId === userId);
        const purchasedBookIds = new Set();
        const categoryScores = {};

        userOrders.forEach(o => {
            o.items.forEach(item => {
                purchasedBookIds.add(item.bookId);
                const book = books.getById(item.bookId);
                if (book) {
                    categoryScores[book.category] = (categoryScores[book.category] || 0) + 2;
                }
            });
        });

        // Also consider wishlist
        const wishlistItems = wishlists.getAll().filter(w => w.userId === userId);
        wishlistItems.forEach(w => {
            const book = books.getById(w.bookId);
            if (book) {
                categoryScores[book.category] = (categoryScores[book.category] || 0) + 1;
            }
        });

        // Score books
        const scored = allBooks
            .filter(b => !purchasedBookIds.has(b.id) && b.quantity > 0)
            .map(book => {
                let score = 0;
                score += categoryScores[book.category] || 0;
                // Boost newer books slightly
                const daysSinceCreated = (Date.now() - new Date(book.createdAt).getTime()) / (1000 * 60 * 60 * 24);
                if (daysSinceCreated < 7) score += 1;
                return { ...book, score };
            })
            .sort((a, b) => b.score - a.score)
            .slice(0, 8);

        res.json(scored);
    } catch (err) {
        res.status(500).json({ error: 'Server error.' });
    }
}

/**
 * Nearby sellers discovery (groups sellers by their address/city)
 * GET /api/features/nearby-sellers
 */
function getNearbySellers(req, res) {
    try {
        const { location } = req.query;
        const users = require('../models/User');
        const allUsers = users.getAll();
        const allBooks = books.getAll();

        // Filter sellers
        let sellers = allUsers.filter(u => u.role === 'seller' && u.address);

        // Very basic location matching if provided
        if (location) {
            sellers = sellers.filter(s => s.address.toLowerCase().includes(location.toLowerCase()));
        }

        // Attach their current active books
        const enrichedSellers = sellers.map(seller => {
            const sellerBooks = allBooks.filter(b => b.sellerId === seller.id && b.quantity > 0);
            return {
                id: seller.id,
                name: seller.name,
                address: seller.address,
                phone: seller.phone,
                avatar: seller.avatar,
                booksCount: sellerBooks.length,
                sampleBooks: sellerBooks.slice(0, 3) // preview up to 3 books
            };
        }).filter(s => s.booksCount > 0); // Only return sellers with active inventory

        res.json(enrichedSellers);
    } catch (err) {
        console.error('Nearby sellers error:', err);
        res.status(500).json({ error: 'Server error.' });
    }
}

module.exports = {
    addToWishlist,
    removeFromWishlist,
    getMyWishlist,
    getEcoImpact,
    getRecommendations,
    getNearbySellers
};
