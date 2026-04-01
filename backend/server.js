require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const seedDatabase = require('./config/seed');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const logger = require('./utils/logger');

// Initialize App
const app = express();

// Middleware
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || '*', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
const path = require('path');
app.use('/videos', express.static(path.join(__dirname, 'public/videos')));

// Routes
// Assuming auth.routes is existing or just let it pass if not fully implemented in this task
try {
    app.use('/api/auth', require('./routes/auth.routes'));
} catch (e) {
    logger.warn('Auth routes not found, skipping...');
}

app.use('/api/models', require('./routes/model.routes'));
app.use('/api/objects', require('./routes/object.routes'));

app.get('/api/health', (req, res) => {
    const isConnected = mongoose.connection.readyState === 1;
    res.json({
        status: isConnected ? "OK" : "ERROR",
        database: isConnected ? "connected" : "disconnected"
    });
});

app.get('/api/test', (req, res) => res.json({ message: 'API working and server connected' }));
app.get('/', (req, res) => res.send('Neuro3D Learn API is running'));

// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Connect Database then Start Server
connectDB().then(async () => {
    // Run seed script to populate DB if empty
    try {
        await seedDatabase();
    } catch (err) {
        logger.error(`Seed setup error: ${err.message}`);
    }
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}).catch(err => {
    logger.error(`Unhandled database connection error: ${err.message}`);
});

// touch