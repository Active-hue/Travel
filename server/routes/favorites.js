// 收藏相关路由
const express = require('express');
const router = express.Router();
const { query, transaction } = require('../database/connection');
const { authenticateToken } = require('../middleware/auth');
const { validateFavorite } = require('../middleware/validation');

// 获取用户收藏列表
router.get('/', authenticateToken, async (req, res) => {
  console.log('=== 收藏列表API被调用 ===');
  console.log('用户ID:', req.user?.userId);
  console.log('查询参数:', req.query);
  
  try {
    const {
      page = 1,
      limit = 10,
      targetType,
      sortBy = 'created_at',
      sortOrder = 'DESC'
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const userId = req.user.userId;
    
    // 构建查询条件
    let whereClause = 'WHERE f.user_id = ?';
    const queryParams = [userId];

    if (targetType && ['attraction', 'food', 'article'].includes(targetType)) {
      whereClause += ' AND f.target_type = ?';
      queryParams.push(targetType);
    }

    // 验证排序字段
    const allowedSortFields = ['created_at'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'created_at';
    const order = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    // 获取总数
    const countResult = await query(
      `SELECT COUNT(*) as total FROM favorites f ${whereClause}`,
      queryParams
    );
    const total = countResult[0].total;

    // 获取收藏列表（分类型查询以获取详细信息）
    const favorites = [];

    if (!targetType || targetType === 'attraction') {
      console.log('查询景点收藏...');
      const attractionParams = [userId];
      
      const attractionFavorites = await query(`
        SELECT 
          f.favorite_id,
          f.target_type,
          f.target_id,
          f.created_at,
          a.name,
          a.description,
          a.address,
          a.ticket_price,
          a.image_url,
          a.category,
          a.rating
        FROM favorites f
        JOIN attractions a ON f.target_id = a.attraction_id
        WHERE f.user_id = ? AND f.target_type = 'attraction'
        ORDER BY f.${sortField} ${order}
        LIMIT ? OFFSET ?
      `, [...attractionParams, parseInt(limit), offset]);
      
      console.log('景点收藏查询结果:', attractionFavorites);
      favorites.push(...attractionFavorites);
    }

    if (!targetType || targetType === 'food') {
      const foodParams = [...queryParams.slice(0, -2), 'food'];
      if (!targetType) {
        foodParams.push(parseInt(limit), offset);
      }
      
      const foodFavorites = await query(`
        SELECT 
          f.favorite_id,
          f.target_type,
          f.target_id,
          f.created_at,
          fo.name,
          fo.description,
          fo.image_url,
          fo.category,
          fo.price_range,
          fo.rating
        FROM favorites f
        JOIN foods fo ON f.target_id = fo.food_id
        ${whereClause.replace('f.user_id = ?', 'f.user_id = ? AND f.target_type = "food"')}
        ORDER BY f.${sortField} ${order}
        ${!targetType ? `LIMIT ? OFFSET ?` : ''}
      `, foodParams);
      
      favorites.push(...foodFavorites);
    }

    if (!targetType || targetType === 'article') {
      const articleParams = [...queryParams.slice(0, -2), 'article'];
      if (!targetType) {
        articleParams.push(parseInt(limit), offset);
      }
      
      const articleFavorites = await query(`
        SELECT 
          f.favorite_id,
          f.target_type,
          f.target_id,
          f.created_at,
          ar.title as name,
          ar.summary as description,
          ar.cover_image as image_url,
          ar.category,
          ar.view_count
        FROM favorites f
        JOIN articles ar ON f.target_id = ar.article_id
        ${whereClause.replace('f.user_id = ?', 'f.user_id = ? AND f.target_type = "article"')}
        ORDER BY f.${sortField} ${order}
        ${!targetType ? `LIMIT ? OFFSET ?` : ''}
      `, articleParams);
      
      favorites.push(...articleFavorites);
    }

    // 如果是混合查询，需要重新排序
    if (!targetType) {
      favorites.sort((a, b) => {
        const dateA = new Date(a.created_at);
        const dateB = new Date(b.created_at);
        return order === 'DESC' ? dateB - dateA : dateA - dateB;
      });
      // 重新分页
      const startIndex = offset;
      const endIndex = offset + parseInt(limit);
      favorites.splice(endIndex);
      favorites.splice(0, startIndex);
    }

    console.log('查询结果 - 总数:', total, '返回数量:', favorites.length);
    console.log('收藏数据预览:', favorites.slice(0, 2));
    
    res.json({
      success: true,
      data: {
        favorites,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total,
          total_pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('获取收藏列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取收藏列表失败'
    });
  }
});

// 添加收藏
router.post('/', authenticateToken, validateFavorite, async (req, res) => {
  try {
    const { targetType, targetId } = req.body;
    const userId = req.user.userId;

    // 检查目标是否存在
    let tableName;
    let idField;
    
    switch (targetType) {
      case 'attraction':
        tableName = 'attractions';
        idField = 'attraction_id';
        break;
      case 'food':
        tableName = 'foods';
        idField = 'food_id';
        break;
      case 'article':
        tableName = 'articles';
        idField = 'article_id';
        break;
      default:
        return res.status(400).json({
          success: false,
          message: '无效的收藏类型'
        });
    }

    const targetExists = await query(
      `SELECT ${idField} FROM ${tableName} WHERE ${idField} = ?`,
      [targetId]
    );

    if (targetExists.length === 0) {
      return res.status(404).json({
        success: false,
        message: '目标内容不存在'
      });
    }

    // 检查是否已经收藏
    const existingFavorite = await query(
      'SELECT favorite_id FROM favorites WHERE user_id = ? AND target_type = ? AND target_id = ?',
      [userId, targetType, targetId]
    );

    if (existingFavorite.length > 0) {
      return res.status(400).json({
        success: false,
        message: '已经收藏过了'
      });
    }

    // 添加收藏
    const result = await query(
      'INSERT INTO favorites (user_id, target_type, target_id) VALUES (?, ?, ?)',
      [userId, targetType, targetId]
    );

    res.status(201).json({
      success: true,
      message: '收藏成功',
      data: {
        favorite_id: result.insertId
      }
    });
  } catch (error) {
    console.error('添加收藏错误:', error);
    res.status(500).json({
      success: false,
      message: '添加收藏失败'
    });
  }
});

// 取消收藏
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const favoriteId = parseInt(req.params.id);
    const userId = req.user.userId;

    if (isNaN(favoriteId)) {
      return res.status(400).json({
        success: false,
        message: '无效的收藏ID'
      });
    }

    // 检查收藏是否存在且属于当前用户
    const favorites = await query(
      'SELECT favorite_id FROM favorites WHERE favorite_id = ? AND user_id = ?',
      [favoriteId, userId]
    );

    if (favorites.length === 0) {
      return res.status(404).json({
        success: false,
        message: '收藏不存在或权限不足'
      });
    }

    // 删除收藏
    await query(
      'DELETE FROM favorites WHERE favorite_id = ?',
      [favoriteId]
    );

    res.json({
      success: true,
      message: '取消收藏成功'
    });
  } catch (error) {
    console.error('取消收藏错误:', error);
    res.status(500).json({
      success: false,
      message: '取消收藏失败'
    });
  }
});

// 根据类型和目标ID取消收藏（备用接口）
router.delete('/target/:type/:id', authenticateToken, async (req, res) => {
  try {
    const { type, id } = req.params;
    const userId = req.user.userId;
    const targetId = parseInt(id);

    if (!['attraction', 'food', 'article'].includes(type)) {
      return res.status(400).json({
        success: false,
        message: '无效的收藏类型'
      });
    }

    if (isNaN(targetId)) {
      return res.status(400).json({
        success: false,
        message: '无效的目标ID'
      });
    }

    // 删除收藏
    const result = await query(
      'DELETE FROM favorites WHERE user_id = ? AND target_type = ? AND target_id = ?',
      [userId, type, targetId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '收藏不存在'
      });
    }

    res.json({
      success: true,
      message: '取消收藏成功'
    });
  } catch (error) {
    console.error('取消收藏错误:', error);
    res.status(500).json({
      success: false,
      message: '取消收藏失败'
    });
  }
});

// 检查收藏状态
router.get('/status/:type/:id', authenticateToken, async (req, res) => {
  try {
    const { type, id } = req.params;
    const userId = req.user.userId;
    const targetId = parseInt(id);

    if (!['attraction', 'food', 'article'].includes(type)) {
      return res.status(400).json({
        success: false,
        message: '无效的收藏类型'
      });
    }

    if (isNaN(targetId)) {
      return res.status(400).json({
        success: false,
        message: '无效的目标ID'
      });
    }

    const favorites = await query(
      'SELECT favorite_id, created_at FROM favorites WHERE user_id = ? AND target_type = ? AND target_id = ?',
      [userId, type, targetId]
    );

    const isFavorite = favorites.length > 0;

    res.json({
      success: true,
      data: {
        is_favorite: isFavorite,
        favorite_info: isFavorite ? favorites[0] : null
      }
    });
  } catch (error) {
    console.error('检查收藏状态错误:', error);
    res.status(500).json({
      success: false,
      message: '检查收藏状态失败'
    });
  }
});

// 批量获取收藏状态
router.post('/status/batch', authenticateToken, async (req, res) => {
  try {
    const { items } = req.body; // [{ type: 'attraction', id: 1 }, ...]
    const userId = req.user.userId;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: '请提供要检查的项目列表'
      });
    }

    // 验证数据格式
    for (const item of items) {
      if (!item.type || !item.id || !['attraction', 'food', 'article'].includes(item.type)) {
        return res.status(400).json({
          success: false,
          message: '数据格式无效'
        });
      }
    }

    // 构建查询
    const conditions = items.map(() => '(target_type = ? AND target_id = ?)').join(' OR ');
    const params = [userId];
    items.forEach(item => {
      params.push(item.type, item.id);
    });

    const favorites = await query(
      `SELECT target_type, target_id, favorite_id, created_at 
       FROM favorites 
       WHERE user_id = ? AND (${conditions})`,
      params
    );

    // 构建结果
    const result = {};
    items.forEach(item => {
      const key = `${item.type}_${item.id}`;
      const favorite = favorites.find(f => f.target_type === item.type && f.target_id == item.id);
      result[key] = {
        is_favorite: !!favorite,
        favorite_info: favorite || null
      };
    });

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('批量检查收藏状态错误:', error);
    res.status(500).json({
      success: false,
      message: '批量检查收藏状态失败'
    });
  }
});

module.exports = router;
