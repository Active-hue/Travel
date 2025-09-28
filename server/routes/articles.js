// 文章相关路由
const express = require('express');
const router = express.Router();
const { query } = require('../database/connection');
const { optionalAuth, authenticateToken } = require('../middleware/auth');
const { validateArticle } = require('../middleware/validation');

// 获取所有文章（支持分页、搜索、分类筛选）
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
    let whereClause = 'WHERE status = "published"';
    const queryParams = [];

    if (category) {
      whereClause += ' AND category = ?';
      queryParams.push(category);
    }

    if (search) {
      whereClause += ' AND (title LIKE ? OR content LIKE ? OR tags LIKE ?)';
      const searchTerm = `%${search}%`;
      queryParams.push(searchTerm, searchTerm, searchTerm);
    }

    // 验证排序字段
    const allowedSortFields = ['title', 'view_count', 'created_at'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'created_at';
    const order = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    // 获取总数
    const countResult = await query(
      `SELECT COUNT(*) as total FROM articles ${whereClause}`,
      queryParams
    );
    const total = countResult[0].total;

    // 获取文章列表
    queryParams.push(parseInt(limit), offset);
    const articles = await query(`
      SELECT 
        article_id,
        title,
        summary,
        category,
        author,
        cover_image,
        tags,
        view_count,
        created_at
      FROM articles 
      ${whereClause}
      ORDER BY ${sortField} ${order}
      LIMIT ? OFFSET ?
    `, queryParams);

    // 如果用户已登录，检查收藏状态
    if (req.user && articles.length > 0) {
      const favoriteQuery = `
        SELECT target_id 
        FROM favorites 
        WHERE user_id = ? AND target_type = 'article' AND target_id IN (${articles.map(() => '?').join(',')})
      `;
      const favoriteParams = [req.user.userId, ...articles.map(a => a.article_id)];
      
      const favorites = await query(favoriteQuery, favoriteParams);
      const favoriteIds = new Set(favorites.map(f => f.target_id));
      
      articles.forEach(article => {
        article.is_favorite = favoriteIds.has(article.article_id);
        // 处理标签字符串
        article.tags = article.tags ? article.tags.split(',') : [];
      });
    } else {
      articles.forEach(article => {
        article.tags = article.tags ? article.tags.split(',') : [];
      });
    }

    res.json({
      success: true,
      data: {
        articles,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total,
          total_pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('获取文章列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取文章列表失败'
    });
  }
});

// 获取单个文章详情
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const articleId = parseInt(req.params.id);

    if (isNaN(articleId)) {
      return res.status(400).json({
        success: false,
        message: '无效的文章ID'
      });
    }

    const articles = await query(`
      SELECT 
        article_id,
        title,
        content,
        summary,
        category,
        author,
        cover_image,
        tags,
        view_count,
        created_at,
        updated_at
      FROM articles 
      WHERE article_id = ? AND status = 'published'
    `, [articleId]);

    if (articles.length === 0) {
      return res.status(404).json({
        success: false,
        message: '文章不存在'
      });
    }

    const article = articles[0];
    
    // 处理标签
    article.tags = article.tags ? article.tags.split(',') : [];

    // 检查收藏状态
    if (req.user) {
      const favorites = await query(
        'SELECT favorite_id FROM favorites WHERE user_id = ? AND target_type = "article" AND target_id = ?',
        [req.user.userId, articleId]
      );
      article.is_favorite = favorites.length > 0;
    }

    // 增加阅读次数
    await query(
      'UPDATE articles SET view_count = view_count + 1 WHERE article_id = ?',
      [articleId]
    );

    res.json({
      success: true,
      data: {
        article
      }
    });
  } catch (error) {
    console.error('获取文章详情错误:', error);
    res.status(500).json({
      success: false,
      message: '获取文章详情失败'
    });
  }
});

// 获取热门文章
router.get('/hot/list', optionalAuth, async (req, res) => {
  try {
    const { limit = 6 } = req.query;

    const articles = await query(`
      SELECT 
        article_id,
        title,
        summary,
        category,
        cover_image,
        view_count,
        created_at
      FROM articles 
      WHERE status = 'published'
      ORDER BY view_count DESC
      LIMIT ?
    `, [parseInt(limit)]);

    // 如果用户已登录，检查收藏状态
    if (req.user && articles.length > 0) {
      const favoriteQuery = `
        SELECT target_id 
        FROM favorites 
        WHERE user_id = ? AND target_type = 'article' AND target_id IN (${articles.map(() => '?').join(',')})
      `;
      const favoriteParams = [req.user.userId, ...articles.map(a => a.article_id)];
      
      const favorites = await query(favoriteQuery, favoriteParams);
      const favoriteIds = new Set(favorites.map(f => f.target_id));
      
      articles.forEach(article => {
        article.is_favorite = favoriteIds.has(article.article_id);
      });
    }

    res.json({
      success: true,
      data: {
        articles
      }
    });
  } catch (error) {
    console.error('获取热门文章错误:', error);
    res.status(500).json({
      success: false,
      message: '获取热门文章失败'
    });
  }
});

// 获取文章分类
router.get('/categories/list', async (req, res) => {
  try {
    const categories = await query(`
      SELECT 
        category,
        COUNT(*) as count
      FROM articles 
      WHERE status = 'published' AND category IS NOT NULL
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
    console.error('获取文章分类错误:', error);
    res.status(500).json({
      success: false,
      message: '获取文章分类失败'
    });
  }
});

// 搜索文章（支持模糊搜索）
router.get('/search/query', optionalAuth, async (req, res) => {
  try {
    const { q, limit = 10 } = req.query;

    if (!q || q.trim().length === 0) {
      return res.json({
        success: true,
        data: {
          articles: []
        }
      });
    }

    const searchTerm = `%${q.trim()}%`;
    const articles = await query(`
      SELECT 
        article_id,
        title,
        summary,
        category,
        cover_image,
        view_count
      FROM articles 
      WHERE status = 'published' 
        AND (title LIKE ? OR content LIKE ? OR tags LIKE ?)
      ORDER BY 
        CASE 
          WHEN title LIKE ? THEN 1
          WHEN content LIKE ? THEN 2
          WHEN tags LIKE ? THEN 3
          ELSE 4
        END,
        view_count DESC
      LIMIT ?
    `, [searchTerm, searchTerm, searchTerm, searchTerm, searchTerm, searchTerm, parseInt(limit)]);

    res.json({
      success: true,
      data: {
        articles
      }
    });
  } catch (error) {
    console.error('搜索文章错误:', error);
    res.status(500).json({
      success: false,
      message: '搜索文章失败'
    });
  }
});

// 获取相关文章
router.get('/:id/related', async (req, res) => {
  try {
    const articleId = parseInt(req.params.id);
    const { limit = 5 } = req.query;

    if (isNaN(articleId)) {
      return res.status(400).json({
        success: false,
        message: '无效的文章ID'
      });
    }

    // 获取当前文章的分类
    const currentArticle = await query(
      'SELECT category FROM articles WHERE article_id = ?',
      [articleId]
    );

    if (currentArticle.length === 0) {
      return res.status(404).json({
        success: false,
        message: '文章不存在'
      });
    }

    // 获取相同分类的其他文章
    const relatedArticles = await query(`
      SELECT 
        article_id,
        title,
        summary,
        cover_image,
        view_count
      FROM articles 
      WHERE status = 'published' 
        AND category = ? 
        AND article_id != ?
      ORDER BY view_count DESC
      LIMIT ?
    `, [currentArticle[0].category, articleId, parseInt(limit)]);

    res.json({
      success: true,
      data: {
        articles: relatedArticles
      }
    });
  } catch (error) {
    console.error('获取相关文章错误:', error);
    res.status(500).json({
      success: false,
      message: '获取相关文章失败'
    });
  }
});

// 添加文章（需要管理员权限）
router.post('/', authenticateToken, validateArticle, async (req, res) => {
  try {
    // 简单的权限检查
    if (req.user.username !== 'admin') {
      return res.status(403).json({
        success: false,
        message: '权限不足'
      });
    }

    const {
      title,
      content,
      summary,
      category,
      cover_image,
      tags,
      status = 'published'
    } = req.body;

    // 处理标签
    const tagsString = Array.isArray(tags) ? tags.join(',') : tags;

    const result = await query(`
      INSERT INTO articles (
        title, content, summary, category, author,
        cover_image, tags, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      title,
      content,
      summary || null,
      category || null,
      req.user.username,
      cover_image || null,
      tagsString || null,
      status
    ]);

    res.status(201).json({
      success: true,
      message: '文章添加成功',
      data: {
        article_id: result.insertId
      }
    });
  } catch (error) {
    console.error('添加文章错误:', error);
    res.status(500).json({
      success: false,
      message: '添加文章失败'
    });
  }
});

module.exports = router;
