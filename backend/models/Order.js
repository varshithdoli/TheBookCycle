/**
 * Order Model Schema Reference
 * 
 * Stored in: /data/orders.json
 * 
 * Fields:
 *   id              - UUID (auto-generated)
 *   buyerId         - UUID (User.id)
 *   items           - Array of objects: { bookId, sellerId, title, price, quantity, format }
 *   subtotal        - Number
 *   deliveryFee     - Number
 *   totalAmount     - Number
 *   shippingAddress - Object (name, phone, street, city, pinCode)
 *   paymentMethod   - 'upi' | 'card' | 'netbanking' | 'cod'
 *   paymentStatus   - 'pending' | 'completed' | 'failed'
 *   orderStatus     - 'processing' | 'shipped' | 'delivered' | 'cancelled'
 *   transactionId   - String (simulated Razorpay/Stripe ID)
 *   createdAt       - ISO timestamp (auto)
 *   updatedAt       - ISO timestamp (auto)
 */

const jsonStore = require('../utils/jsonStore');

const orders = jsonStore('orders');

module.exports = orders;
