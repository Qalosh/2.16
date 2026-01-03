// src/middleware/validationMiddleware.js
const { body, validationResult } = require('express-validator');
const validator = require('validator');

const validateRequest = (validations) => {
    return async (req, res, next) => {
        await Promise.all(validations.map(validation => validation.run(req)));
        const errors = validationResult(req);
        if (errors.isEmpty()) return next();
        return res.status(400).json({ success: false, message: 'Помилка валідації', errors: errors.array() });
    };
};

const registerValidation = [
    body('username').trim().escape().notEmpty().isLength({ min: 3, max: 30 }).matches(/^[a-zA-Z0-9_]+$/),
    body('email').trim().normalizeEmail().isEmail(),
    body('password').isLength({ min: 8 }).matches(/[0-9]/).matches(/[!@#$%^&*(),.?":{}|<>]/)
];

const sanitizeInput = (req, res, next) => {
    const sanitizeObject = (obj) => {
        if (!obj || typeof obj !== 'object') return obj;
        for (const key in obj) {
            if (typeof obj[key] === 'string') {
                obj[key] = validator.escape(obj[key]);
            } else if (typeof obj[key] === 'object') sanitizeObject(obj[key]);
        }
        return obj;
    };
    if (req.body) sanitizeObject(req.body);
    next();
};

const preventNoSQLInjection = (req, res, next) => {
    const checkForInjection = (obj) => {
        if (!obj || typeof obj !== 'object') return;
        for (const key in obj) {
            const value = obj[key];
            if (typeof value === 'string') {
                if (['$ne', '$gt', '$where'].some(op => value.includes(op))) {
                     return res.status(400).json({ success: false, message: 'Потенційно небезпечний запит' });
                }
            } else if (typeof value === 'object') checkForInjection(value);
        }
    };
    checkForInjection(req.body);
    next();
};

module.exports = { validateRequest, registerValidation, sanitizeInput, preventNoSQLInjection };