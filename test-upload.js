require('dotenv').config();
const cloudinary = require('cloudinary').v2;
const mongoose = require('mongoose');
const Product = require('./models/product');

// Cloudinary 配置 (確保 .env 已填寫)
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_KEY,
    api_secret: process.env.CLOUDINARY_SECRET
});

async function runUploadTest() {
    try {
        console.log('⏳ 1. 正在連線 MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);

        console.log('⏳ 2. 正在上傳圖片到 Cloudinary...');
        // 直接上傳本地端的 test-image.jpg
        const uploadResponse = await cloudinary.uploader.upload('./test-image.jpg', {
            folder: 'test_folder'
        });
        
        console.log('✅ 圖片上傳成功！網址為:', uploadResponse.secure_url);

        console.log('⏳ 3. 正在將資料寫入 MongoDB...');
        const newProduct = new Product({
            title: "圖片測試商品",
            price: 500,
            imageUrl: uploadResponse.secure_url, // 使用 Cloudinary 回傳的網址
            isActive: true
        });

        await newProduct.save();
        console.log('✅ 資料庫紀錄成功！');

    } catch (err) {
        console.error('❌ 測試過程發生錯誤:', err.message);
    } finally {
        await mongoose.connection.close();
        console.log('🔌 測試結束，連線已關閉。');
    }
}

runUploadTest();