const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order');
const isAuth = require('../middleware/is-auth'); // 引入保護機制

// POST /api/orders (必須經過 isAuth 驗證)
router.post('/', isAuth, orderController.createOrder);
router.get('/', isAuth, orderController.getUserOrders);

module.exports = router;