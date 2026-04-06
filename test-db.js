require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/product'); // 確保路徑正確

async function testInsert() {
    try {
        console.log('⏳ 正在嘗試連線至 MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ 連線成功！');

        // 建立測試資料
        const testProduct = new Product({
            title: "測試商品 - " + new Date().toLocaleTimeString(),
            price: 999,
            description: "這是一筆手動測試資料",
            imageUrl: "https://via.placeholder.com/150",
            isActive: true
        });

        console.log('⏳ 正在寫入測試資料...');
        const result = await testProduct.save();
        
        console.log('--- 測試結果 ---');
        console.log('✅ 成功寫入 ID:', result._id);
        console.log('📦 商品名稱:', result.title);
        console.log('----------------');

    } catch (err) {
        console.error('❌ 測試失敗：', err.message);
    } finally {
        // 測試完畢關閉連線，否則程式不會結束
        await mongoose.connection.close();
        console.log('🔌 已中斷資料庫連線');
    }
}

testInsert();