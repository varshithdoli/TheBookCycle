const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const {
    createExchangeRequest,
    getMyExchanges,
    respondToExchange
} = require('../controllers/exchangeController');

router.use(authMiddleware);

router.post('/', createExchangeRequest);
router.get('/', getMyExchanges);
router.patch('/:id', respondToExchange);

module.exports = router;
