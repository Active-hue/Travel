# 南昌旅游网站后端API

## 🚀 快速开始

### 环境要求
- Node.js >= 14.0.0
- MySQL >= 5.7 或 MariaDB >= 10.2
- npm 或 yarn

### 安装依赖
```bash
cd server
npm install
```

### 配置环境变量
1. 复制配置文件：
```bash
cp .env.example .env
```

2. 修改 `.env` 文件中的配置：
```bash
# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=nanchang_tourism

# JWT密钥（请使用随机生成的安全密钥）
JWT_SECRET=your_jwt_secret_key_here_make_it_very_long_and_secure

# 服务器配置
PORT=3001
NODE_ENV=development

# CORS配置
CORS_ORIGIN=http://localhost:5173
```

### 数据库设置
1. 创建MySQL数据库
2. 导入数据库文件：`database.sql`
3. 确保数据库连接配置正确

### 启动服务器

#### 开发模式（自动重启）
```bash
npm run dev
```

#### 生产模式
```bash
npm start
```

服务器将在 `http://localhost:3001` 启动

## 📚 API文档

### 认证相关

#### POST /api/users/register
用户注册
```json
{
  "username": "string",
  "password": "string", 
  "email": "string",
  "phone": "string" // 可选
}
```

#### POST /api/users/login
用户登录
```json
{
  "username": "string",
  "password": "string"
}
```

#### GET /api/users/profile
获取用户信息（需要认证）

#### PUT /api/users/profile
更新用户信息（需要认证）

#### PUT /api/users/password
修改密码（需要认证）

### 景点相关

#### GET /api/attractions
获取景点列表
- `page`: 页码（默认1）
- `limit`: 每页数量（默认10）
- `category`: 分类筛选
- `search`: 搜索关键词
- `sortBy`: 排序字段
- `sortOrder`: 排序方向（ASC/DESC）

#### GET /api/attractions/:id
获取景点详情

#### GET /api/attractions/hot/list
获取热门景点

#### GET /api/attractions/categories/list
获取景点分类

#### GET /api/attractions/search/query
搜索景点

### 美食相关

#### GET /api/foods
获取美食列表（参数同景点）

#### GET /api/foods/:id
获取美食详情

#### GET /api/foods/hot/list
获取热门美食

### 文章相关

#### GET /api/articles
获取文章列表

#### GET /api/articles/:id
获取文章详情

#### GET /api/articles/hot/list
获取热门文章

### 收藏相关

#### GET /api/favorites
获取用户收藏列表（需要认证）

#### POST /api/favorites
添加收藏（需要认证）
```json
{
  "targetType": "attraction|food|article",
  "targetId": "number"
}
```

#### DELETE /api/favorites/:id
取消收藏（需要认证）

#### GET /api/favorites/status/:type/:id
检查收藏状态（需要认证）

## 🔒 认证机制

API使用JWT进行认证。需要认证的接口请在请求头中添加：
```
Authorization: Bearer <your_jwt_token>
```

## 📊 响应格式

### 成功响应
```json
{
  "success": true,
  "message": "操作成功",
  "data": {
    // 具体数据
  }
}
```

### 错误响应
```json
{
  "success": false,
  "message": "错误信息",
  "errors": [
    // 详细错误信息（验证错误时）
  ]
}
```

## 🛠️ 开发说明

### 项目结构
```
server/
├── config.js                 # 配置文件
├── server.js                 # 主服务器文件
├── database/
│   └── connection.js          # 数据库连接
├── middleware/
│   ├── auth.js               # 认证中间件
│   └── validation.js         # 数据验证中间件
├── routes/
│   ├── users.js              # 用户路由
│   ├── attractions.js        # 景点路由
│   ├── foods.js              # 美食路由
│   ├── articles.js           # 文章路由
│   └── favorites.js          # 收藏路由
└── uploads/                  # 文件上传目录
```

### 添加新功能
1. 在对应的路由文件中添加新的端点
2. 在 `middleware/validation.js` 中添加数据验证规则
3. 更新数据库模式（如需要）
4. 更新API文档

### 安全特性
- JWT认证
- 密码加密存储（bcrypt）
- 请求频率限制
- CORS保护
- SQL注入防护
- XSS防护

## 🐛 常见问题

### 数据库连接失败
1. 检查MySQL服务是否启动
2. 验证数据库配置信息
3. 确认数据库用户权限
4. 检查防火墙设置

### CORS错误
确保 `.env` 文件中的 `CORS_ORIGIN` 设置正确，应该是前端应用的地址。

### JWT令牌无效
检查前端是否正确发送Authorization头，格式应为：`Bearer <token>`

## 📞 联系方式

如有问题，请提交Issue或联系开发团队。
