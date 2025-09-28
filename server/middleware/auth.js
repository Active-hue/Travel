// 用户认证中间件
const jwt = require('jsonwebtoken');
const config = require('../config');
const { query } = require('../database/connection');

// 验证JWT token
const authenticateToken = async (req, res, next) => {
  console.log('=== 认证中间件被调用 ===');
  console.log('请求路径:', req.path);
  console.log('请求方法:', req.method);
  console.log('Authorization头:', req.headers.authorization ? '存在' : '不存在');
  
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      console.log('❌ Token不存在');
      return res.status(401).json({
        success: false,
        message: '访问令牌不存在，请先登录'
      });
    }

    // 验证token
    const decoded = jwt.verify(token, config.jwt.secret);
    
    // 检查用户是否存在
    const users = await query(
      'SELECT user_id, username, email FROM users WHERE user_id = ?',
      [decoded.userId]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: '用户不存在'
      });
    }

    // 将用户信息添加到请求对象
    req.user = {
      userId: decoded.userId,
      username: users[0].username,
      email: users[0].email
    };

    console.log('✅ 认证成功, 用户ID:', decoded.userId);
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: '访问令牌已过期，请重新登录'
      });
    } else if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: '无效的访问令牌'
      });
    } else {
      console.error('身份认证错误:', error);
      return res.status(500).json({
        success: false,
        message: '服务器内部错误'
      });
    }
  }
};

// 可选的身份认证（允许游客访问，但如果有token则验证）
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      req.user = null;
      return next();
    }

    const decoded = jwt.verify(token, config.jwt.secret);
    
    const users = await query(
      'SELECT user_id, username, email FROM users WHERE user_id = ?',
      [decoded.userId]
    );

    if (users.length > 0) {
      req.user = {
        userId: decoded.userId,
        username: users[0].username,
        email: users[0].email
      };
    } else {
      req.user = null;
    }

    next();
  } catch (error) {
    // 如果token无效，设置为游客模式
    req.user = null;
    next();
  }
};

// 生成JWT token
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
};

// 验证用户权限（例如：只有管理员可以操作）
const requireAdmin = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: '请先登录'
      });
    }

    // 检查是否为管理员（这里简单地检查用户名是否为admin）
    if (req.user.username !== 'admin') {
      return res.status(403).json({
        success: false,
        message: '权限不足，需要管理员权限'
      });
    }

    next();
  } catch (error) {
    console.error('权限验证错误:', error);
    return res.status(500).json({
      success: false,
      message: '服务器内部错误'
    });
  }
};

module.exports = {
  authenticateToken,
  optionalAuth,
  generateToken,
  requireAdmin
};
