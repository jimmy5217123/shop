const Product = require('../models/product');
const Order = require('../models/order');

exports.getAddProduct = (req, res) => {
    res.render('admin/add-product', { pageTitle: '新增商品' });
};

exports.postAddProduct = async (req, res) => {
    try {
        const { title, price, description } = req.body;
        const imageUrl = req.file.path; // 來自 Cloudinary
        const newProduct = new Product({ title, price, description, imageUrl });
        await newProduct.save();
        res.redirect('/admin/products');
    } catch (err) {
        res.status(500).send('新增失敗');
    }
};

exports.getProducts = async (req, res) => {
    const products = await Product.find().sort({ createdAt: -1 });
    res.render('admin/products', { prods: products, pageTitle: '商品管理' });
};

exports.postToggleProduct = async (req, res) => {
    const product = await Product.findById(req.body.productId);
    product.isActive = !product.isActive;
    await product.save();
    res.redirect('/admin/products');
};

exports.getOrders = async (req, res) => {
    try {
        // 取得所有訂單，依最新時間排序，並把買家(user)的姓名與信箱關聯進來
        const orders = await Order.find()
            .sort({ createdAt: -1 })
            .populate('user', 'name email'); 
            
        res.render('admin/orders', { 
            orders: orders, 
            pageTitle: '訂單管理' 
        });
    } catch (err) {
        res.status(500).send('獲取訂單失敗');
    }
};

exports.postUpdateOrderStatus = async (req, res) => {
    const { orderId, newStatus } = req.body;
    try {
        await Order.findByIdAndUpdate(orderId, { status: newStatus });
        // ✨ 修改這裡：加上 ?updated=true 參數讓前端知道更新成功了
        res.redirect('/admin/orders?updated=true'); 
    } catch (err) {
        console.error(err);
        res.status(500).send('更新訂單狀態失敗');
    }
};