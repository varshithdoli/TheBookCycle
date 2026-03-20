const users = require('../models/User');
const books = require('../models/Book');
const orders = require('../models/Order');

/**
 * Get platform-wide statistics
 * GET /api/admin/stats
 */
function getPlatformStats(req, res) {
    try {
        const allUsers = users.getAll();
        const allBooks = books.getAll();
        const allOrders = orders.getAll();

        const totalBuyers = allUsers.filter(u => u.role === 'buyer').length;
        const totalSellers = allUsers.filter(u => u.role === 'seller').length;
        const totalAdmins = allUsers.filter(u => u.role === 'admin').length;

        let totalRevenue = 0;
        allOrders.forEach(o => {
            if (o.paymentStatus === 'completed' || o.paymentMethod === 'cod') {
                totalRevenue += o.totalAmount;
            }
        });

        res.json({
            totalUsers: allUsers.length,
            totalBuyers,
            totalSellers,
            totalAdmins,
            totalBooks: allBooks.length,
            totalOrders: allOrders.length,
            platformRevenue: totalRevenue
        });
    } catch (err) {
        console.error('Admin Stats Error:', err);
        res.status(500).json({ error: 'Server error retrieving stats.' });
    }
}

/**
 * Get all users
 * GET /api/admin/users
 */
function getAllUsers(req, res) {
    try {
        const allUsers = users.getAll().map(u => {
            const { password, ...safeUser } = u;
            return safeUser;
        });
        res.json(allUsers);
    } catch (err) {
        res.status(500).json({ error: 'Server error retrieving users.' });
    }
}

/**
 * Ban or Unban a user
 * PATCH /api/admin/users/:id/ban
 */
function toggleBanUser(req, res) {
    try {
        const userId = req.params.id;
        if (userId === req.user.id) {
            return res.status(400).json({ error: 'Admins cannot ban themselves.' });
        }

        const user = users.getById(userId);
        if (!user) return res.status(404).json({ error: 'User not found.' });

        // Toggle banned status
        const isBanned = user.status === 'banned';
        users.update(userId, { status: isBanned ? 'active' : 'banned' });

        res.json({ message: `User ${isBanned ? 'unbanned' : 'banned'} successfully.` });
    } catch (err) {
        res.status(500).json({ error: 'Server error updating user.' });
    }
}

/**
 * Get all worldwide orders
 * GET /api/admin/orders
 */
function getAllOrders(req, res) {
    try {
        const allOrders = orders.getAll().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        res.json(allOrders);
    } catch (err) {
        res.status(500).json({ error: 'Server error retrieving orders.' });
    }
}

/**
 * Forcibly delete a book listing
 * DELETE /api/admin/books/:id
 */
function forceDeleteBook(req, res) {
    try {
        const bookId = req.params.id;
        const book = books.getById(bookId);
        if (!book) return res.status(404).json({ error: 'Book not found' });

        books.delete(bookId);
        res.json({ message: 'Book deleted by administrator.' });
    } catch (err) {
        res.status(500).json({ error: 'Server error deleting book.' });
    }
}

/**
 * Approve a pending seller
 * PATCH /api/admin/sellers/:id/approve
 */
function approveSeller(req, res) {
    try {
        const sellerId = req.params.id;
        const user = users.getById(sellerId);
        if (!user || user.role !== 'seller') return res.status(404).json({ error: 'Seller account not found.' });

        users.update(sellerId, { isApproved: true });
        res.json({ message: 'Seller approved successfully.' });
    } catch (err) {
        res.status(500).json({ error: 'Server error approving seller.' });
    }
}

/**
 * Reject/Suspend seller
 * PATCH /api/admin/sellers/:id/reject
 */
function rejectSeller(req, res) {
    try {
        const sellerId = req.params.id;
        const user = users.getById(sellerId);
        if (!user || user.role !== 'seller') return res.status(404).json({ error: 'Seller account not found.' });

        users.update(sellerId, { isApproved: false });
        res.json({ message: 'Seller suspended/rejected successfully.' });
    } catch (err) {
        res.status(500).json({ error: 'Server error rejecting seller.' });
    }
}

/**
 * Generate platform reports (Sales trends)
 * GET /api/admin/reports
 */
function getPlatformReports(req, res) {
    try {
        const allOrders = orders.getAll();
        const salesByDay = {};

        allOrders.forEach(o => {
            const date = o.createdAt.split('T')[0];
            if (!salesByDay[date]) salesByDay[date] = 0;
            salesByDay[date] += o.totalAmount;
        });

        const reportData = Object.keys(salesByDay).map(date => ({
            date,
            revenue: salesByDay[date]
        })).sort((a, b) => new Date(a.date) - new Date(b.date));

        res.json(reportData);
    } catch (err) {
        res.status(500).json({ error: 'Server error generating reports.' });
    }
}

module.exports = {
    getPlatformStats,
    getAllUsers,
    toggleBanUser,
    getAllOrders,
    forceDeleteBook,
    approveSeller,
    rejectSeller,
    getPlatformReports
};
