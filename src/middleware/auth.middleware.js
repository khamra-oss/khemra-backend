// Example of a role check middleware
// This checks if the user is an Admin
// exports.isAdmin = (req, res, next) => {
//     if (req.user && req.user.role === 'admin') {
//         next();
//     } else {
//         res.status(403).json({ message: 'Not authorized as an admin' });
//     }
//};
const jwt = require('jsonwebtoken');
const User = require('../models/user.model');

// 1. Protect Middleware
const protect = (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
        jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
            if (err) {
                res.status(401);
                return next(new Error('Not authorized, token failed'));
            }
            User.findById(decoded.id).select('-password').then(user => {
                req.user = user;
                next();
            }).catch(err => {
                res.status(401);
                next(new Error('Not authorized, user not found'));
            });
        });
    } else {
        res.status(401);
        next(new Error('Not authorized, no token'));
    }
};

// 2. Admin Middleware
const isAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403);
        next(new Error('Not authorized as an admin'));
    }
};

// CRITICAL: Make sure you export BOTH like this:
module.exports = { protect, isAdmin };