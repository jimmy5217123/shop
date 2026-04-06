const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin');
const upload = require('../config/cloudinary');

router.get('/add-product', adminController.getAddProduct);
router.post('/add-product', upload.single('image'), adminController.postAddProduct);
router.get('/products', adminController.getProducts);
router.post('/toggle-product', adminController.postToggleProduct);
router.get('/orders', adminController.getOrders);
router.post('/update-order-status', adminController.postUpdateOrderStatus);

module.exports = router;