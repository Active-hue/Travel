// API接口统一管理
import request from '../utils/request.js'
import { API_ENDPOINTS } from '../config/api.js'

/**
 * 用户相关API
 */
export const userApi = {
  // 用户登录
  login(credentials) {
    return request.post(API_ENDPOINTS.USERS.LOGIN, credentials)
  },

  // 用户注册
  register(userData) {
    return request.post(API_ENDPOINTS.USERS.REGISTER, userData)
  },

  // 获取用户信息
  getProfile() {
    return request.get(API_ENDPOINTS.USERS.PROFILE)
  },

  // 更新用户信息
  updateProfile(userData) {
    return request.put(API_ENDPOINTS.USERS.UPDATE_PROFILE, userData)
  },

  // 修改密码
  changePassword(passwordData) {
    return request.put(API_ENDPOINTS.USERS.CHANGE_PASSWORD, passwordData)
  },

  // 获取收藏统计
  getFavoritesStats() {
    return request.get(API_ENDPOINTS.USERS.FAVORITES_STATS)
  },

  // 获取旅行记录统计
  getTravelLogsStats() {
    return request.get(API_ENDPOINTS.USERS.TRAVEL_LOGS_STATS)
  }
}

/**
 * 景点相关API
 */
export const attractionApi = {
  // 获取景点列表
  getList(params = {}) {
    return request.get(API_ENDPOINTS.ATTRACTIONS.LIST, params)
  },

  // 获取景点详情
  getDetail(id) {
    return request.get(`${API_ENDPOINTS.ATTRACTIONS.DETAIL}/${id}`)
  },

  // 获取热门景点
  getHotList(limit = 6) {
    return request.get(API_ENDPOINTS.ATTRACTIONS.HOT, { limit })
  },

  // 获取景点分类
  getCategories() {
    return request.get(API_ENDPOINTS.ATTRACTIONS.CATEGORIES)
  },

  // 搜索景点
  search(query, limit = 10) {
    return request.get(API_ENDPOINTS.ATTRACTIONS.SEARCH, { q: query, limit })
  }
}

/**
 * 美食相关API
 */
export const foodApi = {
  // 获取美食列表
  getList(params = {}) {
    return request.get(API_ENDPOINTS.FOODS.LIST, params)
  },

  // 获取美食详情
  getDetail(id) {
    return request.get(`${API_ENDPOINTS.FOODS.DETAIL}/${id}`)
  },

  // 获取热门美食
  getHotList(limit = 6) {
    return request.get(API_ENDPOINTS.FOODS.HOT, { limit })
  },

  // 获取美食分类
  getCategories() {
    return request.get(API_ENDPOINTS.FOODS.CATEGORIES)
  },

  // 搜索美食
  search(query, limit = 10) {
    return request.get(API_ENDPOINTS.FOODS.SEARCH, { q: query, limit })
  }
}

/**
 * 文章相关API
 */
export const articleApi = {
  // 获取文章列表
  getList(params = {}) {
    return request.get(API_ENDPOINTS.ARTICLES.LIST, params)
  },

  // 获取文章详情
  getDetail(id) {
    return request.get(`${API_ENDPOINTS.ARTICLES.DETAIL}/${id}`)
  },

  // 获取热门文章
  getHotList(limit = 6) {
    return request.get(API_ENDPOINTS.ARTICLES.HOT, { limit })
  },

  // 获取文章分类
  getCategories() {
    return request.get(API_ENDPOINTS.ARTICLES.CATEGORIES)
  },

  // 搜索文章
  search(query, limit = 10) {
    return request.get(API_ENDPOINTS.ARTICLES.SEARCH, { q: query, limit })
  },

  // 获取相关文章
  getRelated(id, limit = 5) {
    return request.get(`${API_ENDPOINTS.ARTICLES.RELATED}/${id}/related`, { limit })
  }
}

/**
 * 收藏相关API
 */
export const favoriteApi = {
  // 获取收藏列表
  getList(params = {}) {
    return request.get(API_ENDPOINTS.FAVORITES.LIST, params)
  },

  // 添加收藏
  add(targetType, targetId) {
    return request.post(API_ENDPOINTS.FAVORITES.ADD, { targetType, targetId })
  },

  // 取消收藏（通过收藏ID）
  remove(favoriteId) {
    return request.delete(`${API_ENDPOINTS.FAVORITES.REMOVE}/${favoriteId}`)
  },

  // 取消收藏（通过目标类型和ID）
  removeByTarget(targetType, targetId) {
    return request.delete(`${API_ENDPOINTS.FAVORITES.REMOVE_BY_TARGET}/${targetType}/${targetId}`)
  },

  // 检查收藏状态
  checkStatus(targetType, targetId) {
    return request.get(`${API_ENDPOINTS.FAVORITES.STATUS}/${targetType}/${targetId}`)
  },

  // 批量检查收藏状态
  batchCheckStatus(items) {
    return request.post(API_ENDPOINTS.FAVORITES.BATCH_STATUS, { items })
  }
}

/**
 * 通用搜索API
 */
export const searchApi = {
  // 综合搜索（搜索所有类型）
  async searchAll(query, limit = 10) {
    try {
      const [attractions, foods, articles] = await Promise.all([
        attractionApi.search(query, limit),
        foodApi.search(query, limit),
        articleApi.search(query, limit)
      ])

      return {
        success: true,
        data: {
          attractions: attractions.data?.attractions || [],
          foods: foods.data?.foods || [],
          articles: articles.data?.articles || []
        }
      }
    } catch (error) {
      throw error
    }
  }
}

// 导出默认对象
export default {
  user: userApi,
  attraction: attractionApi,
  food: foodApi,
  article: articleApi,
  favorite: favoriteApi,
  search: searchApi
}
