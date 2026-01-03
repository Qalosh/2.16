// src/routes/auth.js
const express = require('express');
const router = express.Router();
const userModel = require('../data/users');
const { validateRequest, registerValidation, sanitizeInput, preventNoSQLInjection } = require('../middleware/validationMiddleware');

const generateToken = (userId) => `fake-jwt-token-${userId}-${Date.now()}`;

// Реєстрація (із захистом)
router.post('/register',
    sanitizeInput,
    preventNoSQLInjection,
    validateRequest(registerValidation),
    (req, res) => {
        try {
            const { username, email, password } = req.body;
            if (userModel.findByEmail(email)) {
                return res.status(409).json({ success: false, message: 'Email вже існує' });
            }
            const newUser = userModel.create({ username, email, password });
            const token = generateToken(newUser.id);
            userModel.saveToken(newUser.id, token);
            res.status(201).json({ success: true, token, user: newUser });
        } catch (error) {
            res.status(500).json({ success: false, error: error.message });
        }
    }
);

// Логін
router.post('/login', (req, res) => {
    const { email, password } = req.body;
    const user = userModel.findByEmail(email);
    if (!user || !userModel.checkPassword(user, password)) {
        return res.status(401).json({ success: false, message: 'Невірні дані' });
    }
    const token = generateToken(user.id);
    userModel.saveToken(user.id, token);
    const { password: _, ...userWithoutPassword } = user;
    res.json({ success: true, token, user: userWithoutPassword });
});

module.exports = router;