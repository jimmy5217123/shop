require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const cors = require('cors'); // 引入跨域套件，讓 Vue 可以抓取資料

// 引入路由檔案
const adminRoutes = require('./routes/admin');
const apiRoutes = require('./routes/api');
const authRoutes = require('./routes/auth'); // 會員與 Google 驗證路由
const orderRoutes = require('./routes/order');

const app = express();

// ==========================================
// 1. 中間件 (Middleware) 設定
// ==========================================

// 啟用 CORS，允許所有前端網域 (如 http://localhost:5173) 請求資料
app.use(cors()); 

// 解析前端 (Vue) 傳來的 JSON 格式資料 (req.body)
app.use(express.json()); 

// 解析傳統 HTML 表單 (EJS 後台) 傳來的 POST 資料
app.use(express.urlencoded({ extended: true })); 

// 設定靜態檔案資料夾路徑 (未來若有本地圖片或 CSS 可放於此)
app.use(express.static(path.join(__dirname, 'public'))); 


// ==========================================
// 2. 模板引擎設定 (後台專用)
// ==========================================
app.set('view engine', 'ejs');
app.set('views', 'views');


// ==========================================
// 3. 路由掛載 (Routes)
// ==========================================

// 前端 Vue 專用的 API 路由 (回傳 JSON)
app.use('/api/auth', authRoutes); // 處理註冊、登入、Google 驗證
app.use('/api', apiRoutes);       // 處理取得已上架商品清單

// 後台管理專用的路由 (回傳 EJS HTML 畫面)
app.use('/admin', adminRoutes);   // 處理新增商品、上下架管理
app.use('/api/orders', orderRoutes);

// 首頁預設導向 (當有人直接連到 localhost:3000 時)
app.get('/', (req, res) => {
    res.redirect('/admin/products'); 
});


// ==========================================
// 4. 資料庫連線與伺服器啟動
// ==========================================
mongoose.connect(process.env.MONGODB_URI, { dbName: 'myShopDB' })
    .then(() => {
        const PORT = process.env.PORT || 3000;
        app.listen(PORT, () => {
            console.log(`✅ 成功連線至 MongoDB (myShopDB)`);
            console.log(`🚀 伺服器啟動於: http://localhost:${PORT}`);
        });
    })
    .catch(err => {
        console.error('❌ 資料庫連線失敗:', err.message);
        process.exit(1); // 連線失敗則停止執行
    });