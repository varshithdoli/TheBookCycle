const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const { getDashboardMetrics } = require('../controllers/sellerController');

// All seller routes strictly require authentication
router.use(authMiddleware);

router.get('/dashboard', getDashboardMetrics);

module.exports = router;
