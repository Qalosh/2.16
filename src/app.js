// src/app.js
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

// Імпорти наших модулів
const { securityHeaders } = require('./middleware/securityMiddleware');
const { sanitizeInput, preventNoSQLInjection } = require('./middleware/validationMiddleware');
const { validateContentType, xssFilterOutput } = require('./middleware/xssFilter');
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');

const app = express();

// 1. Безпека
app.use(helmet());
app.use(securityHeaders);
app.use(cors());
app.use(validateContentType);

// 2. Логування та парсинг
app.use(morgan('dev'));
app.use(express.json({ limit: '10kb' })); // Ліміт розміру запиту

// 3. Санація вхідних даних (глобально)
app.use(sanitizeInput);
app.use(preventNoSQLInjection);

// 4. Захист вихідних даних
app.use(xssFilterOutput);

// 5. Маршрути
app.get('/', (req, res) => res.json({ message: 'Secure API v2.0', status: 'Running' }));
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);

// 6. Обробка помилок
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ success: false, message: 'Server Error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`✅ Сервер запущено на порту ${PORT}`);
});