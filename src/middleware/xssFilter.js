// src/middleware/xssFilter.js
const createDOMPurify = require('dompurify');
const { JSDOM } = require('jsdom');
const window = new JSDOM('').window;
const DOMPurify = createDOMPurify(window);

const xssFilterOutput = (req, res, next) => {
    const originalJson = res.json;
    res.json = function(data) {
        // Тут спрощена реалізація для прикладу
        originalJson.call(this, data);
    };
    next();
};

const validateContentType = (req, res, next) => {
    if ((req.method === 'POST' || req.method === 'PUT') && !req.is('application/json')) {
        return res.status(415).json({ success: false, message: 'Непідтримуваний тип контенту' });
    }
    next();
};

module.exports = { xssFilterOutput, validateContentType };