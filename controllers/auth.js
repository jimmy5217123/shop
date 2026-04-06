const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/user');

// 初始化 Google 客戶端
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// 產生 JWT 通行證的共用函數
const generateToken = (user) => {
    return jwt.sign(
        { userId: user._id, role: user.role }, 
        process.env.JWT_SECRET, 
        { expiresIn: '7d' } // Token 有效期設為 7 天
    );
};

// ==========================================
// 1. 一般註冊
// ==========================================
exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // 檢查信箱是否已註冊
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ message: '此信箱已被註冊' });

        // 密碼加密 (雜湊)
        const hashedPassword = await bcrypt.hash(password, 12);

        // 建立新會員
        const newUser = new User({ name, email, password: hashedPassword });
        await newUser.save();

        res.status(201).json({ message: '註冊成功！請登入' });
    } catch (err) {
        res.status(500).json({ message: '伺服器錯誤', error: err.message });
    }
};

// ==========================================
// 2. 一般登入
// ==========================================
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 尋找使用者
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: '帳號或密碼錯誤' });

        // 檢查此帳號是否只有 Google 綁定 (沒有設定密碼)
        if (!user.password) return res.status(400).json({ message: '請使用 Google 登入' });

        // 比對密碼
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: '帳號或密碼錯誤' });

        // 核發 Token
        const token = generateToken(user);
        res.json({ token, user: { name: user.name, email: user.email, role: user.role } });
    } catch (err) {
        res.status(500).json({ message: '伺服器錯誤', error: err.message });
    }
};

// ==========================================
// 3. Google 登入 / 自動註冊
// ==========================================
exports.googleLogin = async (req, res) => {
    try {
        // 前端會傳來 Google 核發的 credential (一長串字串)
        const { token } = req.body;

        // 向 Google 驗證這把 token 是真實的
        const ticket = await googleClient.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });

        // 取得 Google 解析出來的使用者資料
        const { name, email, sub: googleId } = ticket.getPayload();

        // 去我們的資料庫找找看
        let user = await User.findOne({ email });

        if (!user) {
            // 如果沒註冊過，直接幫他產生一個帳號寫入 DB (不設密碼)
            user = new User({
                name: name,
                email: email,
                googleId: googleId
            });
            await user.save();
        } else if (!user.googleId) {
            // 如果他以前是用一般註冊的，現在改用 Google 登入，幫他補上 googleId
            user.googleId = googleId;
            await user.save();
        }

        // 核發我們自己系統的 Token
        const jwtToken = generateToken(user);
        
        res.json({ 
            token: jwtToken, 
            user: { name: user.name, email: user.email, role: user.role } 
        });

    } catch (err) {
        console.error('Google 驗證錯誤:', err);
        res.status(401).json({ message: 'Google 驗證失敗' });
    }
};