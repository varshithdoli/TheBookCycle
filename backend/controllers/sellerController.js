const books = require('../models/Book');
const orders = require('../models/Order');
const reviews = require('../models/Review');

/**
 * Get comprehensive dashboard analytics for the logged-in seller
 * GET /api/seller/dashboard
 */
function getDashboardMetrics(req, res) {
    try {
        // 1. Validate role
        if (req.user.role !== 'seller') {
            return res.status(403).json({ error: 'Access denied. Seller role required.' });
        }

        const sellerId = req.user.id;

        // 2. Fetch Seller's active listings
        const myBooks = books.getAll().filter(b => b.sellerId === sellerId);
        const totalListings = myBooks.length;
        const activeListings = myBooks.filter(b => b.status === 'active').length;

        // 3. Fetch Orders containing the Seller's books
        const allOrders = orders.getAll();
        let totalSales = 0;
        let totalRevenue = 0;
        const recentOrders = [];

        // Parse through orders, finding items bought from this seller
        for (let order of allOrders) {
            if (order.paymentStatus === 'completed' || order.paymentMethod === 'cod') {
                const sellerItems = order.items.filter(item => item.sellerId === sellerId);

                if (sellerItems.length > 0) {
                    // Accumulate analytics
                    for (let item of sellerItems) {
                        totalSales += item.quantity;
                        totalRevenue += item.price * item.quantity;
                    }

                    // Push to recent orders list
                    recentOrders.push({
                        orderId: order.id,
                        buyerId: order.buyerId,
                        items: sellerItems,
                        shippingAddress: order.shippingAddress,
                        paymentMethod: order.paymentMethod,
                        paymentStatus: order.paymentStatus,
                        date: order.createdAt
                    });
                }
            }
        }

        // Sort recent orders descending
        recentOrders.sort((a, b) => new Date(b.date) - new Date(a.date));

        // 4. Fetch Reviews against this seller
        const myReviews = reviews.getAll().filter(r => r.targetType === 'seller' && r.targetId === sellerId);
        let avgRating = 0;
        if (myReviews.length > 0) {
            const sum = myReviews.reduce((acc, r) => acc + r.rating, 0);
            avgRating = (sum / myReviews.length).toFixed(1);
        }

        res.json({
            metrics: {
                totalRevenue,
                totalSales,
                totalListings,
                activeListings,
                averageRating: Number(avgRating),
                totalReviews: myReviews.length
            },
            recentOrders: recentOrders.slice(0, 10), // Return last 10 for dashboard preview
            myBooks
        });

    } catch (err) {
        console.error('Seller Dashboard API Error:', err);
        res.status(500).json({ error: 'Server error retrieving seller dashboard.' });
    }
}

module.exports = {
    getDashboardMetrics
};
