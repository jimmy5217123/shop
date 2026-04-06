const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    title: { type: String, required: true },
    price: { type: Number, required: true },
    description: { type: String },
    imageUrl: { type: String },
    isActive: { type: Boolean, default: true }, // true 為上架，false 為下架
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Product', productSchema);