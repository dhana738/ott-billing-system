const jwt = require('jsonwebtoken');

// This function runs BEFORE any protected route
// It checks: "Does this request have a valid token?"
const authMiddleware = (req, res, next) => {
    // Get the token from the request header
    const authHeader = req.headers['authorization'];

    // Check if token exists
    if (!authHeader) {
        return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    // Token format is: "Bearer eyJhbGciOi..."
    // We need just the part after "Bearer "
    const token = authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Access denied. Invalid token format.' });
    }

    try {
        // Verify the token using our secret key
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Attach user info to the request (so routes can use it)
        req.user = decoded;
        
        // Token is valid! Let the request continue to the route
        next();
    } catch (error) {
        res.status(401).json({ message: 'Access denied. Token expired or invalid.' });
    }
};

module.exports = authMiddleware;
