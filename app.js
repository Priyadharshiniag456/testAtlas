
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');

// Import Routes
const userRoutes = require('./routes/userRoutes');
const foodRoutes = require('./routes/foodRoutes');
const trackRoutes = require('./routes/trackRoutes');

// Create Express App
const app = express();

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Security
app.use(helmet());

// CORS Configuration
app.use(cors({
    origin: [
        'http://localhost:5173',
        'http://localhost:3000',
        'https://nutrify-frontend-krs3.onrender.com'
    ],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));

// Test Route
app.get('/', (req, res) => {
    res.status(200).json({
        message: 'Nutrify Backend is running successfully!'
    });
});

// User Routes
app.use('/api/users', userRoutes);

// Food Routes
app.use('/api/foods', foodRoutes);

// Track Routes
app.use('/api/tracks', trackRoutes);

// Handle Undefined Routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`
    });
});

// Error Handling Middleware
app.use((err, req, res, next) => {
    console.error('Server Error:', err);

    res.status(500).json({
        success: false,
        message: 'Internal Server Error',
        error: process.env.NODE_ENV === 'development'
            ? err.message
            : undefined
    });
});

module.exports = app;
