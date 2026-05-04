const jwt = require('jsonwebtoken');

// 1. isLogin Check (Verifies the user is authenticated)
const verifyToken = (req, res, next) => {
    const authHeader = req.header('Authorization');
    
    if (!authHeader) {
        return res.json({ msg: "Access Denied. No token provided." });
    }

    const token = authHeader.split(' ')[1]; 
    
    if (!token) {
        return res.json({ msg: "Access Denied. No token provided." });
    }

    try {
        // Verify the token using your environment variable
        const verified = jwt.verify(token, process.env.JWT_SECRET || "12345"); 
        req.user = verified; // Attach the decoded user data (like id and role) to the request
        next(); // Allow them to proceed to the controller
    } catch (err) {
        return res.json({ msg: "Invalid Token" });
    }
};

// 2. Role Check (Verifies the user has specific privileges like 'admin')
const requireRole = (role) => {
    return (req, res, next) => {
        if (!req.user || req.user.role !== role) {
            return res.json({ msg: `Access Denied. Requires ${role} privileges.` });
        }
        next(); // Allow them to proceed to the controller
    };
};

module.exports = { verifyToken, requireRole };