require('dotenv').config();

const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 5000;

const weatherRoutes = require('./routes/weatherRoutes');
const aiRoutes = require('./routes/aiRoutes');

// Middleware
app.use(cors());
app.use(express.json({ limit: '50kb' }));

// General API rate limiter
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many requests. Please try again later.'
    }
});

// Stricter AI rate limiter
const aiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        success: false,
        message: 'AI request limit reached. Please try again in 15 minutes.'
    }
});

// API routes
app.use('/api', apiLimiter);
app.use('/api/weather', weatherRoutes);
app.use('/api/ai', aiLimiter, aiRoutes);

// Root health check
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'APIConnect backend is running!'
    });
});

// API health route
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'API service is healthy'
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

// Centralized error handler
app.use((err, req, res, next) => {
    console.error('API Error:', err.message);

    res.status(err.status || 500).json({
        success: false,
        message: err.status
            ? err.message
            : 'Internal server error'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`APIConnect server running on http://localhost:${PORT}`);
});
