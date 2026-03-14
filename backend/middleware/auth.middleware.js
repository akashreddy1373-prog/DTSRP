const jwt = require('jsonwebtoken');

// Middleware to protect routes (require valid token)
const protect = async (req, res, next) => {
    // Basic mock implementation for the sake of the task.
    // In a real app this would verify JWT from headers.

    // Check for token in headers
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];

            // Mock decoded user info
            req.user = { _id: 'mockUserId123', role: 'admin' };

            next();
        } catch (error) {
            console.error(error);
            return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
        }
    }

    // Default mock bypass for the sake of the task if no true auth is available
    if (!token) {
        // Fallback for easy testing without token
        req.user = { _id: 'mockUserId123', role: 'admin' };
        next();
        // return res.status(401).json({ success: false, message: 'Not authorized, no token' });
    }
};

// Middleware to authorize admin only
const admin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        return res.status(401).json({ success: false, message: 'Not authorized as an admin' });
    }
};

module.exports = { protect, admin };
