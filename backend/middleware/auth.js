const jwt = require('jsonwebtoken');
const users = require('../models/User');

/**
 * Middleware to verify JWT token from Authorization header.
 * Attaches decoded user data to req.user on success.
 * Also checks if user is banned.
 */
function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Check if user still exists and isn't banned
        const user = users.getById(decoded.id);
        if (!user) return res.status(401).json({ error: 'User account not found.' });
        if (user.status === 'banned') return res.status(403).json({ error: 'Your account has been suspended.' });

        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ error: 'Invalid or expired token.' });
    }
}

/**
 * Middleware to check if user has a specific role.
 * Must be used after authMiddleware.
 */
function roleMiddleware(...roles) {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ error: 'Access denied. Insufficient permissions.' });
        }
        next();
    };
}

module.exports = { authMiddleware, roleMiddleware };
