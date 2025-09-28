// 美食相关路由
const express = require('express');
const router = express.Router();
const { query } = require('../database/connection');
const { optionalAuth, authenticateToken } = require('../middleware/auth');
const { validateFood } = require('../middleware/validation');

// 获取所有美食（支持分页、搜索、分类筛选）
router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      search,
      sortBy = 'created_at',
      sortOrder = 'DESC'
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    
    // 构建查询条件
    let whereClause = 'WHERE status = "active"';
    const queryParams = [];

    if (category) {
      whereClause += ' AND category = ?';
      queryParams.push(category);
    }

    if (search) {
      whereClause += ' AND (name LIKE ? OR description LIKE ? OR ingredients LIKE ?)';
      const searchTerm = `%${search}%`;
      queryParams.push(searchTerm, searchTerm, searchTerm);
    }

    // 验证排序字段
    const allowedSortFields = ['name', 'rating', 'created_at'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'created_at';
    const order = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    // 获取总数
    const countResult = await query(
      `SELECT COUNT(*) as total FROM foods ${whereClause}`,
      queryParams
    );
    const total = countResult[0].total;

    // 获取美食列表
    queryParams.push(parseInt(limit), offset);
    const foods = await query(`
      SELECT 
        food_id,
        name,
        description,
        image_url,
        category,
        price_range,
        origin_place,
        ingredients,
        taste,
        rating,
        created_at
      FROM foods 
      ${whereClause}
      ORDER BY ${sortField} ${order}
      LIMIT ? OFFSET ?
    `, queryParams);

    // 如果用户已登录，检查收藏状态
    if (req.user && foods.length > 0) {
      const favoriteQuery = `
        SELECT target_id 
        FROM favorites 
        WHERE user_id = ? AND target_type = 'food' AND target_id IN (${foods.map(() => '?').join(',')})
      `;
      const favoriteParams = [req.user.userId, ...foods.map(f => f.food_id)];
      
      const favorites = await query(favoriteQuery, favoriteParams);
      const favoriteIds = new Set(favorites.map(f => f.target_id));
      
      foods.forEach(food => {
        food.is_favorite = favoriteIds.has(food.food_id);
      });
    }

    res.json({
      success: true,
      data: {
        foods,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total,
          total_pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('获取美食列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取美食列表失败'
    });
  }
});

// 获取单个美食详情
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const foodId = parseInt(req.params.id);

    if (isNaN(foodId)) {
      return res.status(400).json({
        success: false,
        message: '无效的美食ID'
      });
    }

    const foods = await query(`
      SELECT 
        food_id,
        name,
        description,
        image_url,
        category,
        price_range,
        origin_place,
        ingredients,
        taste,
        rating,
        created_at
      FROM foods 
      WHERE food_id = ? AND status = 'active'
    `, [foodId]);

    if (foods.length === 0) {
      return res.status(404).json({
        success: false,
        message: '美食不存在'
      });
    }

    const food = foods[0];

    // 检查收藏状态
    if (req.user) {
      const favorites = await query(
        'SELECT favorite_id FROM favorites WHERE user_id = ? AND target_type = "food" AND target_id = ?',
        [req.user.userId, foodId]
      );
      food.is_favorite = favorites.length > 0;
    }

    res.json({
      success: true,
      data: {
        food
      }
    });
  } catch (error) {
    console.error('获取美食详情错误:', error);
    res.status(500).json({
      success: false,
      message: '获取美食详情失败'
    });
  }
});

// 获取热门美食
router.get('/hot/list', optionalAuth, async (req, res) => {
  try {
    const { limit = 6 } = req.query;

    const foods = await query(`
      SELECT 
        food_id,
        name,
        description,
        image_url,
        category,
        price_range,
        rating
      FROM foods 
      WHERE status = 'active'
      ORDER BY rating DESC
      LIMIT ?
    `, [parseInt(limit)]);

    // 如果用户已登录，检查收藏状态
    if (req.user && foods.length > 0) {
      const favoriteQuery = `
        SELECT target_id 
        FROM favorites 
        WHERE user_id = ? AND target_type = 'food' AND target_id IN (${foods.map(() => '?').join(',')})
      `;
      const favoriteParams = [req.user.userId, ...foods.map(f => f.food_id)];
      
      const favorites = await query(favoriteQuery, favoriteParams);
      const favoriteIds = new Set(favorites.map(f => f.target_id));
      
      foods.forEach(food => {
        food.is_favorite = favoriteIds.has(food.food_id);
      });
    }

    res.json({
      success: true,
      data: {
        foods
      }
    });
  } catch (error) {
    console.error('获取热门美食错误:', error);
    res.status(500).json({
      success: false,
      message: '获取热门美食失败'
    });
  }
});

// 获取美食分类
router.get('/categories/list', async (req, res) => {
  try {
    const categories = await query(`
      SELECT 
        category,
        COUNT(*) as count
      FROM foods 
      WHERE status = 'active' AND category IS NOT NULL
      GROUP BY category
      ORDER BY count DESC
    `);

    res.json({
      success: true,
      data: {
        categories
      }
    });
  } catch (error) {
    console.error('获取美食分类错误:', error);
    res.status(500).json({
      success: false,
      message: '获取美食分类失败'
    });
  }
});

// 搜索美食（支持模糊搜索）
router.get('/search/query', optionalAuth, async (req, res) => {
  try {
    const { q, limit = 10 } = req.query;

    if (!q || q.trim().length === 0) {
      return res.json({
        success: true,
        data: {
          foods: []
        }
      });
    }

    const searchTerm = `%${q.trim()}%`;
    const foods = await query(`
      SELECT 
        food_id,
        name,
        description,
        image_url,
        category,
        price_range,
        rating
      FROM foods 
      WHERE status = 'active' 
        AND (name LIKE ? OR description LIKE ? OR ingredients LIKE ?)
      ORDER BY 
        CASE 
          WHEN name LIKE ? THEN 1
          WHEN description LIKE ? THEN 2
          WHEN ingredients LIKE ? THEN 3
          ELSE 4
        END,
        rating DESC
      LIMIT ?
    `, [searchTerm, searchTerm, searchTerm, searchTerm, searchTerm, searchTerm, parseInt(limit)]);

    res.json({
      success: true,
      data: {
        foods
      }
    });
  } catch (error) {
    console.error('搜索美食错误:', error);
    res.status(500).json({
      success: false,
      message: '搜索美食失败'
    });
  }
});

// 添加美食（需要管理员权限）
router.post('/', authenticateToken, validateFood, async (req, res) => {
  try {
    // 简单的权限检查
    if (req.user.username !== 'admin') {
      return res.status(403).json({
        success: false,
        message: '权限不足'
      });
    }

    const {
      name,
      description,
      image_url,
      category,
      price_range,
      origin_place,
      ingredients,
      taste
    } = req.body;

    const result = await query(`
      INSERT INTO foods (
        name, description, image_url, category, price_range,
        origin_place, ingredients, taste
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      name,
      description || null,
      image_url || null,
      category || null,
      price_range || null,
      origin_place || null,
      ingredients || null,
      taste || null
    ]);

    res.status(201).json({
      success: true,
      message: '美食添加成功',
      data: {
        food_id: result.insertId
      }
    });
  } catch (error) {
    console.error('添加美食错误:', error);
    res.status(500).json({
      success: false,
      message: '添加美食失败'
    });
  }
});

module.exports = router;
