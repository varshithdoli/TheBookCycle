const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const {
    createOrder,
    processPayment,
    getMyOrders,
    getOrderById,
    updateOrderStatus
} = require('../controllers/orderController');

// All order routes require authentication
router.use(authMiddleware);

router.post('/', createOrder);
router.post('/:id/process-payment', processPayment);
router.get('/my-orders', getMyOrders);
router.get('/:id', getOrderById);
router.patch('/:id/status', updateOrderStatus);

module.exports = router;
