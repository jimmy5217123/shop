const express = require('express');
const router = express.Router();
const Product = require('../models/product');

// 取得所有已上架商品
router.get('/products', async (req, res) => {
    try {
        const products = await Product.find({ isActive: true }).sort({ createdAt: -1 });
        res.json(products); // 改用 res.json() 取代 res.render()
    } catch (err) {
        res.status(500).json({ message: '伺服器錯誤', error: err.message });
    }
});

module.exports = router;