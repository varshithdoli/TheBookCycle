const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const {
    getPlatformStats,
    getAllUsers,
    toggleBanUser,
    getAllOrders,
    forceDeleteBook,
    approveSeller,
    rejectSeller,
    getPlatformReports
} = require('../controllers/adminController');

// All routes require authentication AND the 'admin' role
router.use(authMiddleware);
router.use(roleMiddleware('admin'));

router.get('/stats', getPlatformStats);
router.get('/users', getAllUsers);
router.patch('/users/:id/ban', toggleBanUser);
router.get('/orders', getAllOrders);
router.delete('/books/:id', forceDeleteBook);
router.patch('/sellers/:id/approve', approveSeller);
router.patch('/sellers/:id/reject', rejectSeller);
router.get('/reports', getPlatformReports);

module.exports = router;
