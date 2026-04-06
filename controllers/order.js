const Order = require('../models/order');

exports.createOrder = async (req, res) => {
    try {
        const { items, totalAmount } = req.body;

        // req.user.userId 是剛剛從 is-auth middleware 解密出來的
        const newOrder = new Order({
            user: req.user.userId,
            items: items,
            totalAmount: totalAmount
        });

        const savedOrder = await newOrder.save();
        res.status(201).json({ message: '訂單建立成功！', orderId: savedOrder._id });
    } catch (err) {
        res.status(500).json({ message: '建立訂單失敗', error: err.message });
    }
};

exports.getUserOrders = async (req, res) => {
    try {
        // req.user.userId 是透過 isAuth middleware 解密出來的
        // 尋找該會員的所有訂單，並依時間由新到舊排序 (-1)
        const orders = await Order.find({ user: req.user.userId }).sort({ createdAt: -1 });
        
        res.status(200).json(orders);
    } catch (err) {
        res.status(500).json({ message: '獲取訂單記錄失敗', error: err.message });
    }
};