const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String }, // 一般註冊才會有密碼，Google 登入此欄位為空
    googleId: { type: String }, // 記錄 Google 專屬 ID
    role: { type: String, default: 'user' }, // 區分 'user' 或 'admin'
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);