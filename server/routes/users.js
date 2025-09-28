// 用户相关路由
const express = require('express');
const bcrypt = require('bcryptjs');
const router = express.Router();
const { query, transaction } = require('../database/connection');
const { authenticateToken, generateToken } = require('../middleware/auth');
const {
  validateUserRegistration,
  validateUserLogin,
  validateUserUpdate,
  validatePasswordChange
} = require('../middleware/validation');

// 用户注册
router.post('/register', validateUserRegistration, async (req, res) => {
  try {
    const { username, password, email, phone } = req.body;

    // 检查用户名是否已存在
    const existingUsers = await query(
      'SELECT user_id FROM users WHERE username = ? OR email = ?',
      [username, email]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({
        success: false,
        message: '用户名或邮箱已存在'
      });
    }

    // 直接使用明文密码（不推荐！存在安全风险）
    // 插入新用户
    const result = await query(
      'INSERT INTO users (username, password, email, phone) VALUES (?, ?, ?, ?)',
      [username, password, email, phone || null]
    );

    // 生成JWT token
    const token = generateToken(result.insertId);

    res.status(201).json({
      success: true,
      message: '注册成功',
      data: {
        token,
        user: {
          userId: result.insertId,
          username,
          email,
          phone: phone || null
        }
      }
    });
  } catch (error) {
    console.error('用户注册错误:', error);
    res.status(500).json({
      success: false,
      message: '注册失败，请稍后重试'
    });
  }
});

// 用户登录
router.post('/login', validateUserLogin, async (req, res) => {
  try {
    const { username, password } = req.body;

    // 查找用户
    const users = await query(
      'SELECT user_id, username, password, email, phone, avatar, bio FROM users WHERE username = ?',
      [username]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: '用户名或密码错误'
      });
    }

    const user = users[0];

    // 直接比较明文密码（不推荐！存在安全风险）
    if (password !== user.password) {
      return res.status(401).json({
        success: false,
        message: '用户名或密码错误'
      });
    }

    // 生成JWT token
    const token = generateToken(user.user_id);

    res.json({
      success: true,
      message: '登录成功',
      data: {
        token,
        user: {
          userId: user.user_id,
          username: user.username,
          email: user.email,
          phone: user.phone,
          avatar: user.avatar,
          bio: user.bio
        }
      }
    });
  } catch (error) {
    console.error('用户登录错误:', error);
    res.status(500).json({
      success: false,
      message: '登录失败，请稍后重试'
    });
  }
});

// 获取用户信息
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const users = await query(
      'SELECT user_id, username, email, phone, avatar, bio, created_at FROM users WHERE user_id = ?',
      [req.user.userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    res.json({
      success: true,
      data: {
        user: users[0]
      }
    });
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({
      success: false,
      message: '获取用户信息失败'
    });
  }
});

// 更新用户信息
router.put('/profile', authenticateToken, validateUserUpdate, async (req, res) => {
  try {
    console.log('=== 用户资料更新请求 ===');
    console.log('用户ID:', req.user.userId);
    console.log('请求数据:', {
      username: req.body.username,
      email: req.body.email,
      phone: req.body.phone,
      bio: req.body.bio,
      avatar: req.body.avatar ? '(头像数据已省略)' : null
    });
    
    const { username, email, phone, bio, avatar } = req.body;
    const userId = req.user.userId;
    
    // 检查头像数据大小
    if (avatar && typeof avatar === 'string' && avatar.length > 500000) { // 约500KB限制
      console.log('⚠️ 头像数据过大:', avatar.length, '字符');
      return res.status(400).json({
        success: false,
        message: '头像文件过大，请选择更小的图片或降低图片质量'
      });
    }

    // 如果要更新用户名或邮箱，检查是否已存在
    if (username || email) {
      const existingUsers = await query(
        'SELECT user_id FROM users WHERE (username = ? OR email = ?) AND user_id != ?',
        [username || '', email || '', userId]
      );

      if (existingUsers.length > 0) {
        return res.status(400).json({
          success: false,
          message: '用户名或邮箱已被其他用户使用'
        });
      }
    }

    // 构建更新字段
    const updateFields = [];
    const updateValues = [];

    if (username) {
      updateFields.push('username = ?');
      updateValues.push(username);
    }
    if (email) {
      updateFields.push('email = ?');
      updateValues.push(email);
    }
    if (phone !== undefined) {
      updateFields.push('phone = ?');
      updateValues.push(phone);
    }
    if (bio !== undefined) {
      updateFields.push('bio = ?');
      updateValues.push(bio);
    }
    if (avatar !== undefined) {
      updateFields.push('avatar = ?');
      updateValues.push(avatar);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: '没有要更新的字段'
      });
    }

    updateValues.push(userId);

    await query(
      `UPDATE users SET ${updateFields.join(', ')} WHERE user_id = ?`,
      updateValues
    );

    // 返回更新后的用户信息
    const updatedUsers = await query(
      'SELECT user_id, username, email, phone, avatar, bio FROM users WHERE user_id = ?',
      [userId]
    );

    console.log('✅ 用户信息更新成功');
    res.json({
      success: true,
      message: '用户信息更新成功',
      data: {
        user: updatedUsers[0]
      }
    });
  } catch (error) {
    console.error('❌ 更新用户信息错误:', error);
    console.error('错误详情:', error.message);
    console.error('错误堆栈:', error.stack);
    res.status(500).json({
      success: false,
      message: '更新用户信息失败: ' + error.message
    });
  }
});

// 修改密码
router.put('/password', authenticateToken, validatePasswordChange, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.userId;

    // 获取当前密码
    const users = await query(
      'SELECT password FROM users WHERE user_id = ?',
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    // 直接比较当前明文密码（不推荐！存在安全风险）
    if (currentPassword !== users[0].password) {
      return res.status(400).json({
        success: false,
        message: '当前密码不正确'
      });
    }

    // 直接使用明文新密码（不推荐！存在安全风险）
    // 更新密码
    await query(
      'UPDATE users SET password = ? WHERE user_id = ?',
      [newPassword, userId]
    );

    res.json({
      success: true,
      message: '密码修改成功'
    });
  } catch (error) {
    console.error('修改密码错误:', error);
    res.status(500).json({
      success: false,
      message: '修改密码失败'
    });
  }
});

// 获取用户收藏统计
router.get('/favorites/stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    const stats = await query(`
      SELECT 
        target_type,
        COUNT(*) as count
      FROM favorites 
      WHERE user_id = ?
      GROUP BY target_type
    `, [userId]);

    const result = {
      attraction: 0,
      food: 0,
      article: 0,
      total: 0
    };

    stats.forEach(stat => {
      result[stat.target_type] = stat.count;
      result.total += stat.count;
    });

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('获取收藏统计错误:', error);
    res.status(500).json({
      success: false,
      message: '获取收藏统计失败'
    });
  }
});

// 获取用户旅行记录统计
router.get('/travel-logs/stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    const stats = await query(`
      SELECT 
        COUNT(*) as total_visits,
        COUNT(DISTINCT attraction_id) as unique_attractions,
        AVG(rating) as avg_rating
      FROM travel_logs 
      WHERE user_id = ?
    `, [userId]);

    res.json({
      success: true,
      data: stats[0] || { total_visits: 0, unique_attractions: 0, avg_rating: 0 }
    });
  } catch (error) {
    console.error('获取旅行记录统计错误:', error);
    res.status(500).json({
      success: false,
      message: '获取旅行记录统计失败'
    });
  }
});

module.exports = router;
