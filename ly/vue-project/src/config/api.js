// API配置文件
export const API_CONFIG = {
  // 后端API基础URL
  BASE_URL: 'http://localhost:3001/api',
  
  // 请求超时时间（毫秒）
  TIMEOUT: 30000, // 增加到30秒以支持大文件
  
  // 默认请求头
  DEFAULT_HEADERS: {
    'Content-Type': 'application/json',
  }
}

// API端点常量
export const API_ENDPOINTS = {
  // 用户相关
  USERS: {
    LOGIN: '/users/login',
    REGISTER: '/users/register',
    PROFILE: '/users/profile',
    UPDATE_PROFILE: '/users/profile',
    CHANGE_PASSWORD: '/users/password',
    FAVORITES_STATS: '/users/favorites/stats',
    TRAVEL_LOGS_STATS: '/users/travel-logs/stats'
  },
  
  // 景点相关
  ATTRACTIONS: {
    LIST: '/attractions',
    DETAIL: '/attractions',
    HOT: '/attractions/hot/list',
    CATEGORIES: '/attractions/categories/list',
    SEARCH: '/attractions/search/query'
  },
  
  // 美食相关
  FOODS: {
    LIST: '/foods',
    DETAIL: '/foods',
    HOT: '/foods/hot/list',
    CATEGORIES: '/foods/categories/list',
    SEARCH: '/foods/search/query'
  },
  
  // 文章相关
  ARTICLES: {
    LIST: '/articles',
    DETAIL: '/articles',
    HOT: '/articles/hot/list',
    CATEGORIES: '/articles/categories/list',
    SEARCH: '/articles/search/query',
    RELATED: '/articles'
  },
  
  // 收藏相关
  FAVORITES: {
    LIST: '/favorites',
    ADD: '/favorites',
    REMOVE: '/favorites',
    REMOVE_BY_TARGET: '/favorites/target',
    STATUS: '/favorites/status',
    BATCH_STATUS: '/favorites/status/batch'
  }
}

export default API_CONFIG
