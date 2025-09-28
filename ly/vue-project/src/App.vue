<script setup>
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'

const route = useRoute()
const router = useRouter()

const isLoggedIn = ref(false)
const username = ref('')
const userAvatar = ref('')

// 检查登录状态和用户信息
const checkLoginStatus = () => {
  const token = localStorage.getItem('token')
  const storedUsername = localStorage.getItem('username')
  const userInfo = localStorage.getItem('userInfo')
  
  if (token && storedUsername) {
    isLoggedIn.value = true
    username.value = storedUsername
    
    // 加载用户头像
    if (userInfo) {
      try {
        const parsedUserInfo = JSON.parse(userInfo)
        userAvatar.value = parsedUserInfo.avatar || ''
      } catch (error) {
        console.warn('解析用户信息失败:', error)
        userAvatar.value = ''
      }
    } else {
      userAvatar.value = ''
    }
  } else {
    isLoggedIn.value = false
    username.value = ''
    userAvatar.value = ''
  }
}

// 退出登录
const logout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('username')
  localStorage.removeItem('userInfo')
  localStorage.removeItem('rememberMe')
  isLoggedIn.value = false
  username.value = ''
  userAvatar.value = ''
  router.push('/login')
}

// 是否显示导航栏
const showNavigation = computed(() => {
  return route.name !== 'login' && isLoggedIn.value
})

// 监听路由变化，确保登录状态及时更新
watch(() => route.path, () => {
  // 只在路由路径变化时检查登录状态，避免在同一页面的其他变化触发
  checkLoginStatus()
}, { immediate: true })

onMounted(() => {
  checkLoginStatus()
  
  // 监听登录成功事件
  window.addEventListener('login-success', checkLoginStatus)
  
  // 监听用户信息更新事件
  window.addEventListener('user-info-updated', checkLoginStatus)
})

onUnmounted(() => {
  // 清理事件监听器
  window.removeEventListener('login-success', checkLoginStatus)
  window.removeEventListener('user-info-updated', checkLoginStatus)
})
</script>

<template>
  <div class="app-container">
    <!-- 登录页面 -->
    <template v-if="!showNavigation">
      <RouterView @login-success="checkLoginStatus" />
    </template>
    
    <!-- 主应用布局 -->
    <template v-else>
      <!-- 顶部导航栏 -->
      <header class="app-header">
        <div class="header-content">
          <div class="logo-section">
            <div class="app-logo">
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L13.09 8.26L22 9L17 14L18.18 22L12 19L5.82 22L7 14L2 9L10.91 8.26L12 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <h1 class="app-title">南昌旅游指南</h1>
          </div>

          <div class="user-section">
            <div class="user-info">
              <div class="user-avatar">
                <img v-if="userAvatar" :src="userAvatar" alt="用户头像" class="avatar-image" />
                <svg v-else viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 21C20 19.6044 20 18.9067 19.8278 18.3389C19.44 17.0605 18.4395 16.06 17.1611 15.6722C16.5933 15.5 15.8956 15.5 14.5 15.5H9.5C8.10444 15.5 7.40665 15.5 6.83886 15.6722C5.56045 16.06 4.56004 17.0605 4.17224 18.3389C4 18.9067 4 19.6044 4 21M16.5 7.5C16.5 10.5376 14.0376 13 11 13C7.96243 13 5.5 10.5376 5.5 7.5C5.5 4.46243 7.96243 2 11 2C14.0376 2 16.5 4.46243 16.5 7.5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <span class="username">{{ username }}</span>
            </div>
            <button @click="logout" class="logout-btn">
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M17 16L21 12M21 12L17 8M21 12L7 12M13 16V17C13 18.6569 11.6569 20 10 20H6C4.34315 20 3 18.6569 3 17V7C3 5.34315 4.34315 4 6 4H10C11.6569 4 13 5.34315 13 7V8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              退出
            </button>
          </div>
        </div>
      </header>

      <div class="app-layout">
        <!-- 侧边栏 -->
        <aside class="sidebar">
          <nav class="sidebar-nav">
            <router-link to="/" class="nav-item" exact-active-class="active">
              <div class="nav-icon">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M3 12L5 10M5 10L12 3L19 10M5 10V20C5 20.5523 5.44772 21 6 21H9M19 10L21 12M19 10V20C19 20.5523 18.5523 21 18 21H15M9 21C9.55228 21 10 20.5523 10 20V16C10 15.4477 10.4477 15 11 15H13C13.5523 15 14 15.4477 14 16V20C14 20.5523 14.4477 21 15 21M9 21H15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <span class="nav-text">首页</span>
            </router-link>
            
            <router-link to="/attractions" class="nav-item" active-class="active">
              <div class="nav-icon">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2L13.09 8.26L22 9L17 14L18.18 22L12 19L5.82 22L7 14L2 9L10.91 8.26L12 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <span class="nav-text">景点介绍</span>
            </router-link>
            
            <router-link to="/food" class="nav-item" active-class="active">
              <div class="nav-icon">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18 8H22L20 21H4L2 8H6M18 8L16 2H8L6 8M18 8H6M10 14H14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <span class="nav-text">美食文化</span>
            </router-link>
            
            <router-link to="/history" class="nav-item" active-class="active">
              <div class="nav-icon">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 6.253V16.747M7 3H17C18.1046 3 19 3.89543 19 5V19C19 20.1046 18.1046 21 17 21H7C5.89543 21 5 20.1046 5 19V5C5 3.89543 5.89543 3 7 3Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <span class="nav-text">历史文化</span>
            </router-link>
            
            <router-link to="/travel-guide" class="nav-item" active-class="active">
              <div class="nav-icon">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <span class="nav-text">出行攻略</span>
            </router-link>
            
            <router-link to="/profile" class="nav-item" active-class="active">
              <div class="nav-icon">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 21C20 19.6044 20 18.9067 19.8278 18.3389C19.44 17.0605 18.4395 16.06 17.1611 15.6722C16.5933 15.5 15.8956 15.5 14.5 15.5H9.5C8.10444 15.5 7.40665 15.5 6.83886 15.6722C5.56045 16.06 4.56004 17.0605 4.17224 18.3389C4 18.9067 4 19.6044 4 21M16.5 7.5C16.5 10.5376 14.0376 13 11 13C7.96243 13 5.5 10.5376 5.5 7.5C5.5 4.46243 7.96243 2 11 2C14.0376 2 16.5 4.46243 16.5 7.5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <span class="nav-text">个人中心</span>
            </router-link>
          </nav>
        </aside>

        <!-- 主内容区域 -->
        <main class="main-content">
          <RouterView @login-success="checkLoginStatus" />
        </main>
      </div>
    </template>
  </div>
</template>

<style scoped>
.app-container {
  min-height: 100vh;
  background: #f5f7fa;
}

/* 顶部导航栏 */
.app-header {
  background: white;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  border-bottom: 1px solid #e1e5e9;
}

.header-content {
  padding: 0 20px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo-section {
  display: flex;
  align-items: center;
}

.app-logo {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  margin-right: 15px;
}

.app-logo svg {
  width: 20px;
  height: 20px;
}

.app-title {
  font-size: 20px;
  font-weight: 700;
  color: #333;
  margin: 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.user-section {
  display: flex;
  align-items: center;
  gap: 15px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-avatar {
  width: 35px;
  height: 35px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.user-avatar svg {
  width: 18px;
  height: 18px;
}

.user-avatar .avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
}

.username {
  font-weight: 500;
  color: #333;
  font-size: 14px;
}

.logout-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  background: none;
  border: 1px solid #e1e5e9;
  padding: 8px 12px;
  border-radius: 8px;
  color: #666;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.logout-btn:hover {
  background: #f8f9fa;
  border-color: #d1d5db;
  color: #333;
}

.logout-btn svg {
  width: 16px;
  height: 16px;
}

/* 应用布局 */
.app-layout {
  display: flex;
  margin-top: 64px;
  min-height: calc(100vh - 64px);
}

/* 侧边栏 */
.sidebar {
  width: 240px;
  background: white;
  border-right: 1px solid #e1e5e9;
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.05);
}

.sidebar-nav {
  padding: 20px 0;
}

.nav-item {
  display: flex;
  align-items: center;
  padding: 12px 24px;
  color: #666;
  text-decoration: none;
  transition: all 0.3s ease;
  border-left: 3px solid transparent;
}

.nav-item:hover {
  background: #f8f9fa;
  color: #667eea;
}

.nav-item.active {
  background: rgba(102, 126, 234, 0.1);
  color: #667eea;
  border-left-color: #667eea;
}

.nav-icon {
  width: 20px;
  height: 20px;
  margin-right: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav-icon svg {
  width: 18px;
  height: 18px;
}

.nav-text {
  font-size: 14px;
  font-weight: 500;
}

/* 主内容区域 */
.main-content {
  flex: 1;
  background: #f5f7fa;
  overflow-x: hidden;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .header-content {
    padding: 0 15px;
    height: 56px;
  }
  
  .app-title {
    font-size: 18px;
  }
  
  .username {
    display: none;
  }
  
  .logout-btn {
    padding: 6px 8px;
  }
  
  .app-layout {
    margin-top: 56px;
    min-height: calc(100vh - 56px);
  }
  
  .sidebar {
    width: 200px;
  }
  
  .nav-item {
    padding: 10px 16px;
  }
  
  .nav-text {
    font-size: 13px;
  }
}

@media (max-width: 480px) {
  .header-content {
    padding: 0 10px;
  }
  
  .app-logo {
    width: 32px;
    height: 32px;
    margin-right: 10px;
  }
  
  .app-title {
    font-size: 16px;
  }
  
  .sidebar {
    width: 180px;
  }
  
  .nav-item {
    padding: 8px 12px;
  }
  
  .nav-icon {
    margin-right: 8px;
  }
  
  .nav-text {
    font-size: 12px;
  }
}
</style>
