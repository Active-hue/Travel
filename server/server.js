// 南昌旅游网站后端服务器
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

const config = require('./config');
const { testConnection, closePool } = require('./database/connection');

// 导入路由
const usersRouter = require('./routes/users');
const attractionsRouter = require('./routes/attractions');
const foodsRouter = require('./routes/foods');
const articlesRouter = require('./routes/articles');
const favoritesRouter = require('./routes/favorites');

const app = express();

// 安全中间件
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS配置
app.use(cors({
  origin: config.cors.origin,
  credentials: config.cors.credentials,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// 请求限制
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 1000, // 限制每个IP最多请求1000次
  message: {
    success: false,
    message: '请求过于频繁，请稍后再试'
  },
  standardHeaders: true,
  legacyHeaders: false
});
app.use(limiter);

// 解析JSON和URL编码的请求体
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 静态文件服务
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 请求日志中间件
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.url} - ${req.ip}`);
  next();
});

// 健康检查接口
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: '服务器运行正常',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// API路由
app.use('/api/users', usersRouter);
app.use('/api/attractions', attractionsRouter);
app.use('/api/foods', foodsRouter);
app.use('/api/articles', articlesRouter);
app.use('/api/favorites', favoritesRouter);

// 404处理
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: '接口不存在',
    path: req.url
  });
});

// 全局错误处理中间件
app.use((error, req, res, next) => {
  console.error('服务器错误:', error);
  
  // 数据库错误
  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(400).json({
      success: false,
      message: '数据已存在'
    });
  }
  
  // JWT错误
  if (error.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: '无效的访问令牌'
    });
  }
  
  // 验证错误
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: '请求数据格式错误'
    });
  }
  
  // 默认错误
  res.status(500).json({
    success: false,
    message: config.server.env === 'production' ? '服务器内部错误' : error.message
  });
});

// 优雅关闭处理
const gracefulShutdown = async (signal) => {
  console.log(`\n收到 ${signal} 信号，开始优雅关闭服务器...`);
  
  // 关闭HTTP服务器
  server.close(async () => {
    console.log('HTTP服务器已关闭');
    
    // 关闭数据库连接池
    await closePool();
    
    console.log('服务器已完全关闭');
    process.exit(0);
  });
  
  // 强制关闭超时
  setTimeout(() => {
    console.error('强制关闭服务器');
    process.exit(1);
  }, 10000);
};

// 监听进程信号
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// 启动服务器
const startServer = async () => {
  try {
    // 测试数据库连接
    const dbConnected = await testConnection();
    if (!dbConnected) {
      console.error('❌ 数据库连接失败，服务器启动中止');
      process.exit(1);
    }
    
    // 启动HTTP服务器
    const server = app.listen(config.server.port, () => {
      console.log(`
🚀 南昌旅游网站后端服务器启动成功！

📍 服务器地址: http://localhost:${config.server.port}
🌍 运行环境: ${config.server.env}
🗄️  数据库: ${config.database.host}:${config.database.port}/${config.database.database}
📝 API文档: http://localhost:${config.server.port}/health

⭐ 可用的API端点:
   - GET  /api/users/profile          获取用户信息
   - POST /api/users/login            用户登录
   - POST /api/users/register         用户注册
   - GET  /api/attractions            获取景点列表
   - GET  /api/attractions/:id        获取景点详情
   - GET  /api/foods                  获取美食列表
   - GET  /api/articles               获取文章列表
   - GET  /api/favorites              获取收藏列表
   - POST /api/favorites              添加收藏
   
🔒 需要认证的接口请在Header中添加: Authorization: Bearer <token>
      `);
    });

    // 保存server实例以便优雅关闭
    global.server = server;
    
    return server;
  } catch (error) {
    console.error('❌ 服务器启动失败:', error);
    process.exit(1);
  }
};

// 启动服务器
startServer().catch(error => {
  console.error('❌ 启动过程中发生错误:', error);
  process.exit(1);
});

module.exports = app;
