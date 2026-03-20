require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Security Headers ────────────────────────────────────
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }, // Allow image loading from frontend
    contentSecurityPolicy: false // Disable for dev; enable in production
}));

// ─── Rate Limiting ───────────────────────────────────────
const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 200,                  // 200 requests per window
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests. Please try again later.' }
});
app.use('/api/', generalLimiter);

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,                   // Strict: 20 login/register attempts per 15 min
    message: { error: 'Too many authentication attempts. Please wait and try again.' }
});

// ─── Middleware ───────────────────────────────────────────
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Input Sanitization (strip HTML tags from string fields) ──
app.use((req, res, next) => {
    const sanitize = (obj) => {
        if (!obj || typeof obj !== 'object') return obj;
        for (const key of Object.keys(obj)) {
            if (typeof obj[key] === 'string') {
                obj[key] = obj[key].replace(/<[^>]*>/g, '').trim();
            } else if (typeof obj[key] === 'object' && !Array.isArray(obj[key])) {
                sanitize(obj[key]);
            }
        }
        return obj;
    };
    if (req.body) sanitize(req.body);
    if (req.query) sanitize(req.query);
    next();
});

// ─── Static file serving for uploads ─────────────────────
const uploadsDir = path.join(__dirname, 'uploads');
const bookUploadsDir = path.join(uploadsDir, 'books');
const imageUploadsDir = path.join(uploadsDir, 'images');

[uploadsDir, bookUploadsDir, imageUploadsDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

app.use('/uploads', express.static(uploadsDir));

// ─── API Routes ──────────────────────────────────────────
const authRoutes = require('./routes/auth');
const bookRoutes = require('./routes/books');

const orderRoutes = require('./routes/orders');
const reviewRoutes = require('./routes/reviews');
const sellerRoutes = require('./routes/seller');
const adminRoutes = require('./routes/admin');
const readingRoutes = require('./routes/reading');
const exchangeRoutes = require('./routes/exchanges');
const featureRoutes = require('./routes/features');

app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/seller', sellerRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reading', readingRoutes);
app.use('/api/exchanges', exchangeRoutes);
app.use('/api/features', featureRoutes);

// ─── Health Check ────────────────────────────────────────
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        message: 'The Book Cycle API is running',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

// ─── 404 Handler ─────────────────────────────────────────
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// ─── Error Handler ───────────────────────────────────────
app.use((err, req, res, next) => {
    console.error('Server Error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
});

// ─── Start Server ────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`\n🔖 The Book Cycle API Server`);
    console.log(`   Running on: http://localhost:${PORT}`);
    console.log(`   Health:     http://localhost:${PORT}/api/health`);
    console.log(`   Mode:       ${process.env.NODE_ENV || 'development'}\n`);
});

module.exports = app;
