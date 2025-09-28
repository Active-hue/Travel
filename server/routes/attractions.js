// 景点相关路由
const express = require('express');
const router = express.Router();
const { query } = require('../database/connection');
const { optionalAuth, authenticateToken } = require('../middleware/auth');
const { validateAttraction } = require('../middleware/validation');

// 获取所有景点（支持分页、搜索、分类筛选）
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
      whereClause += ' AND (name LIKE ? OR description LIKE ? OR address LIKE ?)';
      const searchTerm = `%${search}%`;
      queryParams.push(searchTerm, searchTerm, searchTerm);
    }

    // 验证排序字段
    const allowedSortFields = ['name', 'rating', 'visit_count', 'created_at'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'created_at';
    const order = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    // 获取总数
    const countResult = await query(
      `SELECT COUNT(*) as total FROM attractions ${whereClause}`,
      queryParams
    );
    const total = countResult[0].total;

    // 获取景点列表
    queryParams.push(parseInt(limit), offset);
    const attractions = await query(`
      SELECT 
        attraction_id,
        name,
        description,
        address,
        ticket_price,
        open_time,
        latitude,
        longitude,
        image_url,
        category,
        rating,
        visit_count,
        created_at
      FROM attractions 
      ${whereClause}
      ORDER BY ${sortField} ${order}
      LIMIT ? OFFSET ?
    `, queryParams);

    // 如果用户已登录，检查收藏状态
    if (req.user) {
      const favoriteQuery = `
        SELECT target_id 
        FROM favorites 
        WHERE user_id = ? AND target_type = 'attraction' AND target_id IN (${attractions.map(() => '?').join(',')})
      `;
      const favoriteParams = [req.user.userId, ...attractions.map(a => a.attraction_id)];
      
      if (attractions.length > 0) {
        const favorites = await query(favoriteQuery, favoriteParams);
        const favoriteIds = new Set(favorites.map(f => f.target_id));
        
        attractions.forEach(attraction => {
          attraction.is_favorite = favoriteIds.has(attraction.attraction_id);
        });
      }
    }

    res.json({
      success: true,
      data: {
        attractions,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total,
          total_pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('获取景点列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取景点列表失败'
    });
  }
});

// 获取单个景点详情
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const attractionId = parseInt(req.params.id);

    if (isNaN(attractionId)) {
      return res.status(400).json({
        success: false,
        message: '无效的景点ID'
      });
    }

    const attractions = await query(`
      SELECT 
        attraction_id,
        name,
        description,
        address,
        ticket_price,
        open_time,
        latitude,
        longitude,
        image_url,
        gallery,
        category,
        rating,
        visit_count,
        created_at
      FROM attractions 
      WHERE attraction_id = ? AND status = 'active'
    `, [attractionId]);

    if (attractions.length === 0) {
      return res.status(404).json({
        success: false,
        message: '景点不存在'
      });
    }

    const attraction = attractions[0];

    // 解析图片库
    try {
      attraction.gallery = attraction.gallery ? JSON.parse(attraction.gallery) : [];
    } catch (e) {
      attraction.gallery = [];
    }

    // 检查收藏状态
    if (req.user) {
      const favorites = await query(
        'SELECT favorite_id FROM favorites WHERE user_id = ? AND target_type = "attraction" AND target_id = ?',
        [req.user.userId, attractionId]
      );
      attraction.is_favorite = favorites.length > 0;
    }

    // 增加浏览次数
    await query(
      'UPDATE attractions SET visit_count = visit_count + 1 WHERE attraction_id = ?',
      [attractionId]
    );

    res.json({
      success: true,
      data: {
        attraction
      }
    });
  } catch (error) {
    console.error('获取景点详情错误:', error);
    res.status(500).json({
      success: false,
      message: '获取景点详情失败'
    });
  }
});

// 获取热门景点
router.get('/hot/list', optionalAuth, async (req, res) => {
  try {
    const { limit = 6 } = req.query;

    const attractions = await query(`
      SELECT 
        attraction_id,
        name,
        description,
        address,
        image_url,
        category,
        rating,
        visit_count
      FROM attractions 
      WHERE status = 'active'
      ORDER BY (rating * 0.7 + visit_count * 0.3) DESC
      LIMIT ?
    `, [parseInt(limit)]);

    // 如果用户已登录，检查收藏状态
    if (req.user && attractions.length > 0) {
      const favoriteQuery = `
        SELECT target_id 
        FROM favorites 
        WHERE user_id = ? AND target_type = 'attraction' AND target_id IN (${attractions.map(() => '?').join(',')})
      `;
      const favoriteParams = [req.user.userId, ...attractions.map(a => a.attraction_id)];
      
      const favorites = await query(favoriteQuery, favoriteParams);
      const favoriteIds = new Set(favorites.map(f => f.target_id));
      
      attractions.forEach(attraction => {
        attraction.is_favorite = favoriteIds.has(attraction.attraction_id);
      });
    }

    res.json({
      success: true,
      data: {
        attractions
      }
    });
  } catch (error) {
    console.error('获取热门景点错误:', error);
    res.status(500).json({
      success: false,
      message: '获取热门景点失败'
    });
  }
});

// 获取景点分类
router.get('/categories/list', async (req, res) => {
  try {
    const categories = await query(`
      SELECT 
        category,
        COUNT(*) as count
      FROM attractions 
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
    console.error('获取景点分类错误:', error);
    res.status(500).json({
      success: false,
      message: '获取景点分类失败'
    });
  }
});

// 搜索景点（支持模糊搜索）
router.get('/search/query', optionalAuth, async (req, res) => {
  try {
    const { q, limit = 10 } = req.query;

    if (!q || q.trim().length === 0) {
      return res.json({
        success: true,
        data: {
          attractions: []
        }
      });
    }

    const searchTerm = `%${q.trim()}%`;
    const attractions = await query(`
      SELECT 
        attraction_id,
        name,
        description,
        address,
        image_url,
        category,
        rating
      FROM attractions 
      WHERE status = 'active' 
        AND (name LIKE ? OR description LIKE ? OR address LIKE ?)
      ORDER BY 
        CASE 
          WHEN name LIKE ? THEN 1
          WHEN description LIKE ? THEN 2
          WHEN address LIKE ? THEN 3
          ELSE 4
        END,
        rating DESC
      LIMIT ?
    `, [searchTerm, searchTerm, searchTerm, searchTerm, searchTerm, searchTerm, parseInt(limit)]);

    res.json({
      success: true,
      data: {
        attractions
      }
    });
  } catch (error) {
    console.error('搜索景点错误:', error);
    res.status(500).json({
      success: false,
      message: '搜索景点失败'
    });
  }
});

// 添加景点（需要管理员权限）
router.post('/', authenticateToken, validateAttraction, async (req, res) => {
  try {
    // 简单的权限检查，实际项目中应该有更完善的权限系统
    if (req.user.username !== 'admin') {
      return res.status(403).json({
        success: false,
        message: '权限不足'
      });
    }

    const {
      name,
      description,
      address,
      ticket_price,
      open_time,
      latitude,
      longitude,
      image_url,
      gallery,
      category
    } = req.body;

    const result = await query(`
      INSERT INTO attractions (
        name, description, address, ticket_price, open_time,
        latitude, longitude, image_url, gallery, category
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      name,
      description || null,
      address || null,
      ticket_price || null,
      open_time || null,
      latitude || null,
      longitude || null,
      image_url || null,
      gallery ? JSON.stringify(gallery) : null,
      category || null
    ]);

    res.status(201).json({
      success: true,
      message: '景点添加成功',
      data: {
        attraction_id: result.insertId
      }
    });
  } catch (error) {
    console.error('添加景点错误:', error);
    res.status(500).json({
      success: false,
      message: '添加景点失败'
    });
  }
});

module.exports = router;
