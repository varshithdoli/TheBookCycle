const exchanges = require('../models/Exchange');
const books = require('../models/Book');

/**
 * Create a new exchange request
 * POST /api/exchanges
 */
function createExchangeRequest(req, res) {
    try {
        const { offeredBookId, wantedBookId, message } = req.body;
        const requesterId = req.user.id;
        const requesterName = req.user.name;

        if (!offeredBookId || !wantedBookId) {
            return res.status(400).json({ error: 'Both offeredBookId and wantedBookId are required.' });
        }

        if (offeredBookId === wantedBookId) {
            return res.status(400).json({ error: 'Cannot exchange a book with itself.' });
        }

        // Verify both books exist
        const offered = books.getById(offeredBookId);
        const wanted = books.getById(wantedBookId);
        if (!offered) return res.status(404).json({ error: 'Offered book not found.' });
        if (!wanted) return res.status(404).json({ error: 'Wanted book not found.' });

        // Verify the requester owns the offered book
        if (offered.sellerId !== requesterId) {
            return res.status(403).json({ error: 'You can only offer books you own.' });
        }

        // Check for duplicate pending request
        const existing = exchanges.getAll().find(
            e => e.requesterId === requesterId && e.wantedBookId === wantedBookId && e.status === 'pending'
        );
        if (existing) {
            return res.status(400).json({ error: 'You already have a pending exchange request for this book.' });
        }

        const newExchange = exchanges.create({
            requesterId,
            requesterName,
            offeredBookId,
            offeredBookTitle: offered.title,
            wantedBookId,
            wantedBookTitle: wanted.title,
            wantedBookSellerId: wanted.sellerId,
            status: 'pending',
            message: message || ''
        });

        res.status(201).json({ message: 'Exchange request sent!', exchange: newExchange });
    } catch (err) {
        console.error('Create exchange error:', err);
        res.status(500).json({ error: 'Server error.' });
    }
}

/**
 * Get exchange requests for the current user (sent + received)
 * GET /api/exchanges
 */
function getMyExchanges(req, res) {
    try {
        const userId = req.user.id;
        const all = exchanges.getAll();

        const sent = all.filter(e => e.requesterId === userId);
        const received = all.filter(e => e.wantedBookSellerId === userId);

        res.json({ sent, received });
    } catch (err) {
        res.status(500).json({ error: 'Server error.' });
    }
}

/**
 * Respond to an exchange request (accept/decline)
 * PATCH /api/exchanges/:id
 */
function respondToExchange(req, res) {
    try {
        const exchangeId = req.params.id;
        const { action } = req.body; // 'accept' or 'decline'
        const userId = req.user.id;

        const exchange = exchanges.getById(exchangeId);
        if (!exchange) return res.status(404).json({ error: 'Exchange request not found.' });

        // Only the owner of the wanted book can respond
        if (exchange.wantedBookSellerId !== userId) {
            return res.status(403).json({ error: 'Not authorized to respond to this request.' });
        }

        if (exchange.status !== 'pending') {
            return res.status(400).json({ error: 'This exchange has already been processed.' });
        }

        if (action === 'accept') {
            exchanges.update(exchangeId, { status: 'accepted' });
            res.json({ message: 'Exchange accepted! Coordinate with the requester to complete the swap.' });
        } else if (action === 'decline') {
            exchanges.update(exchangeId, { status: 'declined' });
            res.json({ message: 'Exchange declined.' });
        } else {
            return res.status(400).json({ error: 'Action must be "accept" or "decline".' });
        }
    } catch (err) {
        res.status(500).json({ error: 'Server error.' });
    }
}

module.exports = { createExchangeRequest, getMyExchanges, respondToExchange };
