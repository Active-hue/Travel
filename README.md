# 南昌旅游网站 - 前端项目

🌟 一个基于 Vue 3 + Vite 构建的现代化南昌旅游信息展示平台，为用户提供丰富的南昌旅游景点、美食文化和历史文化内容。

## 🚀 技术栈

### 前端技术栈
- **Vue 3** - 渐进式 JavaScript 框架，使用 Composition API
- **Vite** - 新一代前端构建工具，提供极速的开发体验
- **Vue Router 4** - Vue.js 官方路由管理器
- **Pinia** - Vue 的状态管理库
- **JavaScript ES6+** - 现代 JavaScript 特性

### 开发工具
- **ESLint** - 代码质量检查工具
- **Volar** - Vue 3 专用的 VS Code 扩展
- **Vue DevTools** - Vue 开发调试工具

### 后端技术栈 (配合使用)
- **Node.js** - JavaScript 运行时环境
- **Express.js** - Web 应用框架
- **MySQL** - 关系型数据库
- **JWT** - 用户认证
- **bcryptjs** - 密码加密
- **CORS** - 跨域请求处理

## 📁 项目结构

```
ly/vue-project/
├── public/              # 静态资源
│   └── favicon.ico
├── src/
│   ├── api/            # API 接口配置
│   │   └── index.js
│   ├── assets/         # 静态资源 (CSS, 图片等)
│   │   ├── base.css
│   │   ├── main.css
│   │   └── logo.svg
│   ├── components/     # 可复用组件
│   │   ├── icons/      # 图标组件
│   │   ├── HelloWorld.vue
│   │   ├── MapModal.vue
│   │   ├── TheWelcome.vue
│   │   └── WelcomeItem.vue
│   ├── config/         # 配置文件
│   │   └── api.js      # API 基础配置
│   ├── router/         # 路由配置
│   │   └── index.js
│   ├── stores/         # Pinia 状态管理
│   │   └── counter.js
│   ├── utils/          # 工具函数
│   │   └── request.js  # HTTP 请求封装
│   ├── views/          # 页面组件
│   │   ├── HomeView.vue        # 首页
│   │   ├── LoginView.vue       # 登录页
│   │   ├── AttractionsView.vue # 景点介绍
│   │   ├── FoodView.vue        # 美食文化
│   │   ├── HistoryView.vue     # 历史文化
│   │   ├── TravelGuideView.vue # 旅游攻略
│   │   ├── ProfileView.vue     # 个人中心
│   │   └── AboutView.vue       # 关于页面
│   ├── App.vue         # 根组件
│   └── main.js         # 应用入口
├── index.html          # HTML 模板
├── vite.config.js      # Vite 配置
├── package.json        # 项目依赖
├── jsconfig.json       # JavaScript 配置
└── eslint.config.js    # ESLint 配置
```

## 🎯 主要功能

### 用户功能
- 🔐 **用户认证** - 登录/注册系统，JWT token 认证
- 👤 **个人中心** - 用户信息管理，密码修改
- ❤️ **收藏系统** - 景点和美食收藏功能
- 🔍 **搜索功能** - 全站内容搜索

### 内容展示
- 🏛️ **景点介绍** - 南昌重点旅游景点详细信息
- 🍜 **美食文化** - 南昌特色美食推荐
- 📚 **历史文化** - 南昌历史文化文章
- 🗺️ **旅游攻略** - 实用旅游指南

### 技术特性
- 📱 **响应式设计** - 适配多端设备
- ⚡ **SPA 应用** - 单页面应用，路由切换流畅
- 🛡️ **路由守卫** - 页面访问权限控制
- 🎨 **现代 UI** - 简洁美观的用户界面

## 🛠️ 开发指南

### 环境要求
- **Node.js** >= 20.19.0 || >=22.12.0
- **npm** 或 **yarn**

### 快速开始

```bash
# 克隆项目
git clone <项目地址>

# 进入项目目录
cd ly/vue-project

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 访问应用
http://localhost:5173
```

### 开发命令

```bash
# 开发模式 (热重载)
npm run dev

# 生产构建
npm run build

# 预览生产构建
npm run preview

# 代码检查和修复
npm run lint
```

## 🔧 推荐 IDE 配置

[VSCode](https://code.visualstudio.com/) + [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (禁用 Vetur)

### 推荐 VSCode 扩展
- Vue Language Features (Volar)
- TypeScript Vue Plugin (Volar)
- ESLint
- Prettier

## 📦 主要依赖

### 生产依赖
```json
{
  "vue": "^3.5.18",           // Vue.js 框架
  "vue-router": "^4.5.1",     // 路由管理
  "pinia": "^3.0.3"           // 状态管理
}
```

### 开发依赖
```json
{
  "@vitejs/plugin-vue": "^6.0.1",      // Vue 3 Vite 插件
  "vite": "^7.0.6",                    // 构建工具
  "eslint": "^9.31.0",                 // 代码检查
  "vite-plugin-vue-devtools": "^8.0.0" // Vue 开发工具
}
```

## 🌐 API 集成

项目通过 `src/config/api.js` 配置后端 API 地址，使用 `src/utils/request.js` 封装的 axios 实例进行 HTTP 请求。

### API 端点示例
- `GET /api/attractions` - 获取景点列表
- `GET /api/foods` - 获取美食列表  
- `POST /api/users/login` - 用户登录
- `GET /api/favorites` - 获取用户收藏

## 🎨 自定义配置

参考 [Vite 配置文档](https://vite.dev/config/) 进行自定义配置。

## 📄 许可证

MIT License

## 🤝 贡献指南

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

---

🎉 **感谢使用南昌旅游网站！欢迎来南昌旅游！** 🎉
