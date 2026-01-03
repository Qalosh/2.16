// src/routes/products.js
const express = require('express');
const router = express.Router();
const productModel = require('../data/products');
const userModel = require('../data/users');

// Middleware перевірки токена (локальний для цього файлу)
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Токен відсутній' });
    
    const user = userModel.verifyToken(token);
    if (!user) return res.status(403).json({ message: 'Невірний токен' });
    
    req.user = user;
    next();
};

// Публічні маршрути
router.get('/', (req, res) => {
    const result = productModel.getAll(req.query);
    res.json({ success: true, ...result });
});

router.get('/:id', (req, res) => {
    const product = productModel.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Не знайдено' });
    res.json({ success: true, data: product });
});

// Захищені маршрути
router.post('/', authenticateToken, (req, res) => {
    const { name, description, price, category } = req.body;
    if (!name || !price) return res.status(400).json({ message: 'Заповніть поля' });
    
    const newProduct = productModel.create({
        name, description, price: parseFloat(price), category, createdBy: req.user.id
    });
    res.status(201).json({ success: true, data: newProduct });
});

module.exports = router;