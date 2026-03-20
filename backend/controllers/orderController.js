const orders = require('../models/Order');
const books = require('../models/Book');
const { v4: uuidv4 } = require('uuid');

/**
 * Create a new order (Checkout)
 * POST /api/orders
 */
function createOrder(req, res) {
    try {
        const { items, shippingAddress, paymentMethod } = req.body;
        const buyerId = req.user.id; // from auth middleware

        if (!items || items.length === 0) {
            return res.status(400).json({ error: 'Order must contain at least one item.' });
        }
        if (!shippingAddress || !shippingAddress.street || !shippingAddress.pinCode) {
            return res.status(400).json({ error: 'Valid shipping address is required.' });
        }
        if (!['upi', 'card', 'netbanking', 'cod'].includes(paymentMethod)) {
            return res.status(400).json({ error: 'Invalid payment method.' });
        }

        let subtotal = 0;
        const detailedItems = [];

        // 1. Verify stock and calculate totals securely on the backend
        for (let item of items) {
            const book = books.getById(item.bookId);
            if (!book) {
                return res.status(404).json({ error: `Book ${item.title} no longer exists.` });
            }

            if (book.quantity < item.quantity) {
                return res.status(400).json({ error: `Insufficient stock for ${book.title}. Only ${book.quantity} left.` });
            }

            subtotal += book.price * item.quantity;
            detailedItems.push({
                bookId: book.id,
                sellerId: book.sellerId,
                title: book.title,
                price: book.price,
                quantity: item.quantity,
                format: book.format
            });
        }

        const deliveryFee = subtotal > 500 ? 0 : 40; // Free delivery over ₹500
        const totalAmount = subtotal + deliveryFee;

        // 2. Create the Order in 'pending' state
        const newOrder = orders.create({
            buyerId,
            items: detailedItems,
            subtotal,
            deliveryFee,
            totalAmount,
            shippingAddress,
            paymentMethod,
            paymentStatus: 'pending',    // Will be updated after simulated payment
            orderStatus: 'processing',
            transactionId: null
        });

        res.status(201).json({
            message: 'Order created successfully. Proceed to payment.',
            orderId: newOrder.id,
            totalAmount: newOrder.totalAmount
        });

    } catch (err) {
        console.error('Create order error:', err);
        res.status(500).json({ error: 'Server error while creating order.' });
    }
}

/**
 * Simulate Payment Gateway Processing
 * POST /api/orders/:id/process-payment
 */
function processPayment(req, res) {
    try {
        const orderId = req.params.id;
        const { paymentMethod, paymentData } = req.body;

        let order = orders.getById(orderId);
        if (!order) {
            return res.status(404).json({ error: 'Order not found.' });
        }

        if (order.buyerId !== req.user.id) {
            return res.status(403).json({ error: 'Unauthorized to process this order.' });
        }

        if (order.paymentStatus === 'completed') {
            return res.status(400).json({ error: 'Order is already paid.' });
        }

        // SIMULATED GATEWAY LOGIC
        // We simulate a 1.5s delay to make the UI look like it's processing a real payment
        setTimeout(() => {
            // 1. Simulate payment failure (e.g. if CVV is '000' we fail it for testing)
            if (paymentMethod === 'card' && paymentData?.cvv === '000') {
                orders.update(orderId, { paymentStatus: 'failed' });
                return res.status(400).json({ error: 'Payment declined by your bank.' });
            }

            // 2. Mark as completed & generate mock transaction ID
            const transactionId = paymentMethod === 'cod' ? null : `txn_${uuidv4().replace(/-/g, '').substring(0, 16)}`;

            order = orders.update(orderId, {
                paymentStatus: paymentMethod === 'cod' ? 'pending' : 'completed',
                transactionId
            });

            // 3. Deduct stock from Books database since payment is secured (or COD confirmed)
            for (let item of order.items) {
                const book = books.getById(item.bookId);
                if (book) {
                    const newQty = book.quantity - item.quantity;
                    books.update(book.id, {
                        quantity: newQty,
                        status: newQty > 0 ? 'active' : 'sold_out'
                    });
                }
            }

            res.json({
                message: paymentMethod === 'cod' ? 'Order confirmed (Cash on Delivery).' : 'Payment successful.',
                order,
                transactionId
            });

        }, 1500); // 1.5 second artificial delay

    } catch (err) {
        console.error('Process payment error:', err);
        res.status(500).json({ error: 'Server error during payment processing.' });
    }
}

/**
 * Get orders for the logged-in buyer
 * GET /api/orders/my-orders
 */
function getMyOrders(req, res) {
    try {
        const allOrders = orders.getAll();
        const myOrders = allOrders
            .filter(o => o.buyerId === req.user.id)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        res.json(myOrders);
    } catch (err) {
        console.error('Get my orders error:', err);
        res.status(500).json({ error: 'Server error fetching orders.' });
    }
}

/**
 * Get a specific order by ID
 * GET /api/orders/:id
 */
function getOrderById(req, res) {
    try {
        const order = orders.getById(req.params.id);
        if (!order) {
            return res.status(404).json({ error: 'Order not found.' });
        }

        // Only buyer or admin can see full order details
        if (order.buyerId !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Unauthorized.' });
        }

        res.json(order);
    } catch (err) {
        console.error('Get order by ID error:', err);
        res.status(500).json({ error: 'Server error fetching order.' });
    }
}

/**
 * Update order status (Admin/Seller)
 * PATCH /api/orders/:id/status
 */
function updateOrderStatus(req, res) {
    try {
        const orderId = req.params.id;
        const { status } = req.body;

        const order = orders.getById(orderId);
        if (!order) {
            return res.status(404).json({ error: 'Order not found.' });
        }

        // Only admin or seller can update status. For simplicity, we allow admin or anyone if it's their order, but ideally it's sellers.
        // Let's just check if it's admin or if the user is a seller.
        if (req.user.role !== 'admin' && req.user.role !== 'seller') {
            return res.status(403).json({ error: 'Unauthorized to update order status.' });
        }

        const validStatuses = ['processing', 'shipped', 'delivered', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ error: 'Invalid sort status.' });
        }

        const updatedOrder = orders.update(orderId, { orderStatus: status });
        res.json({ message: 'Order status updated.', order: updatedOrder });

    } catch (err) {
        console.error('Update order status error:', err);
        res.status(500).json({ error: 'Server error updating order status.' });
    }
}

module.exports = {
    createOrder,
    processPayment,
    getMyOrders,
    getOrderById,
    updateOrderStatus
};
