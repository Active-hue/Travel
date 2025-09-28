import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import LoginView from '../views/LoginView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: LoginView,
    },
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { requiresAuth: true },
    },
    {
      path: '/attractions',
      name: 'attractions',
      component: () => import('../views/AttractionsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/food',
      name: 'food',
      component: () => import('../views/FoodView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/history',
      name: 'history',
      component: () => import('../views/HistoryView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/travel-guide',
      name: 'travel-guide',
      component: () => import('../views/TravelGuideView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('../views/ProfileView.vue'),
      meta: { requiresAuth: true },
    },
  ],
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  
  // 如果要去登录页面
  if (to.name === 'login') {
    // 如果已经登录，重定向到首页
    if (token) {
      next({ name: 'home' })
    } else {
      next()
    }
  } else if (to.meta.requiresAuth) {
    // 需要登录的页面
    if (token) {
      next()
    } else {
      // 没有登录，重定向到登录页
      next({ name: 'login' })
    }
  } else {
    next()
  }
})

export default router
