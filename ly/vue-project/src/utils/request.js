// HTTP请求工具类
import { API_CONFIG } from '../config/api.js'

/**
 * HTTP请求类
 */
class HttpRequest {
  constructor() {
    this.baseURL = API_CONFIG.BASE_URL
    this.timeout = API_CONFIG.TIMEOUT
  }

  /**
   * 获取请求头
   */
  getHeaders() {
    const headers = { ...API_CONFIG.DEFAULT_HEADERS }
    
    // 添加认证token
    const token = localStorage.getItem('token')
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }
    
    return headers
  }

  /**
   * 处理响应
   */
  async handleResponse(response) {
    if (!response.ok) {
      // 处理HTTP错误状态码
      if (response.status === 401) {
        // 未授权，清除本地存储并跳转登录
        localStorage.removeItem('token')
        localStorage.removeItem('username')
        localStorage.removeItem('userInfo')
        window.location.href = '/login'
        throw new Error('登录已过期，请重新登录')
      }
      
      let errorMessage = '请求失败'
      try {
        const errorData = await response.json()
        errorMessage = errorData.message || errorMessage
      } catch (e) {
        errorMessage = `HTTP ${response.status}: ${response.statusText}`
      }
      
      throw new Error(errorMessage)
    }

    const data = await response.json()
    
    // 检查业务逻辑错误
    if (!data.success) {
      throw new Error(data.message || '操作失败')
    }
    
    return data
  }

  /**
   * 发送请求
   */
  async request(url, options = {}) {
    const fullUrl = url.startsWith('http') ? url : `${this.baseURL}${url}`
    
    const requestOptions = {
      timeout: this.timeout,
      headers: this.getHeaders(),
      ...options
    }

    // 处理请求体
    if (requestOptions.body && typeof requestOptions.body === 'object') {
      requestOptions.body = JSON.stringify(requestOptions.body)
    }

    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), this.timeout)
      
      const response = await fetch(fullUrl, {
        ...requestOptions,
        signal: controller.signal
      })
      
      clearTimeout(timeoutId)
      return await this.handleResponse(response)
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error('请求超时')
      }
      throw error
    }
  }

  /**
   * GET请求
   */
  async get(url, params = {}) {
    let fullUrl = url
    
    // 添加查询参数
    if (Object.keys(params).length > 0) {
      const searchParams = new URLSearchParams()
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          searchParams.append(key, value)
        }
      })
      
      const queryString = searchParams.toString()
      if (queryString) {
        fullUrl += (url.includes('?') ? '&' : '?') + queryString
      }
    }
    
    return this.request(fullUrl, {
      method: 'GET'
    })
  }

  /**
   * POST请求
   */
  async post(url, data = {}) {
    return this.request(url, {
      method: 'POST',
      body: data
    })
  }

  /**
   * PUT请求
   */
  async put(url, data = {}) {
    return this.request(url, {
      method: 'PUT',
      body: data
    })
  }

  /**
   * DELETE请求
   */
  async delete(url) {
    return this.request(url, {
      method: 'DELETE'
    })
  }
}

// 创建请求实例
const request = new HttpRequest()

export default request
