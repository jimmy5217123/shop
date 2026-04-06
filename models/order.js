const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    // 連結到 User 模型 (誰買的)
    user: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
    },
    // 購買清單 (陣列)
    items: [
        {
            productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
            title: { type: String, required: true },
            price: { type: Number, required: true },
            quantity: { type: Number, required: true }
        }
    ],
    // 訂單總金額
    totalAmount: { type: Number, required: true },
    // 訂單狀態 (可自訂：pending 處理中, paid 已付款, shipped 已出貨)
    status: { type: String, default: 'pending' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', orderSchema);