// middleware/is-auth.js
const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    // 從前端的請求標頭 (Headers) 中取得 Authorization 欄位
    const authHeader = req.get('Authorization');
    if (!authHeader) {
        return res.status(401).json({ message: '未提供驗證權杖，請先登入' });
    }

    // 取出 Bearer 後面的 Token 字串
    const token = authHeader.split(' ')[1];
    let decodedToken;
    try {
        // 使用我們在 .env 設定的密鑰來解密
        decodedToken = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
        return res.status(401).json({ message: '登入已過期或無效，請重新登入' });
    }

    if (!decodedToken) {
        return res.status(401).json({ message: '無法驗證身分' });
    }

    // 將解密出來的使用者資訊 (userId, role) 塞進 req 中，讓後面的程式可以使用
    req.user = decodedToken;
    next(); // 驗證通過，放行！
};