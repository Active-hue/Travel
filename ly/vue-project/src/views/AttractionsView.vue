<template>
  <div class="attractions-container">
    <div class="page-header">
      <h1 class="page-title">南昌景点介绍</h1>
      <p class="page-subtitle">探索英雄城的历史文化与自然风光</p>
    </div>

    <div class="attractions-grid">
      <div v-for="attraction in attractions" :key="attraction.id" class="attraction-card">
        <div class="card-image-container">
          <img :src="attraction.image" :alt="attraction.name" class="card-image" />
          <div class="card-badge">{{ attraction.category }}</div>
        </div>
        
        <div class="card-content">
          <div class="card-header">
            <h3 class="card-title">{{ attraction.name }}</h3>
            <button 
              class="favorite-btn" 
              :class="{ 'active': isFavorited(attraction.id) }"
              @click="toggleFavorite(attraction)"
              :title="isFavorited(attraction.id) ? '取消收藏' : '收藏景点'"
            >
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
            </button>
          </div>
          <p class="card-description">{{ attraction.description }}</p>
          
          <div class="card-bottom">
            <div class="card-details">
              <div class="detail-item">
                <svg class="detail-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2L13.09 8.26L22 9L17 14L18.18 22L12 19L5.82 22L7 14L2 9L10.91 8.26L12 2Z" fill="currentColor"/>
                </svg>
                <span>{{ attraction.rating }}</span>
              </div>
              
              <div class="detail-item">
                <svg class="detail-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22S19 14.25 19 9C19 5.13 15.87 2 12 2ZM12 11.5C10.62 11.5 9.5 10.38 9.5 9S10.62 6.5 12 6.5S14.5 7.62 14.5 9S13.38 11.5 12 11.5Z" fill="currentColor"/>
                </svg>
                <span>{{ attraction.location }}</span>
              </div>
              
              <div class="detail-item">
                <svg class="detail-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2C6.48 2 2 6.48 2 12S6.48 22 12 22S22 17.52 22 12S17.52 2 12 2ZM13 17H11V15H13V17ZM13 13H11V7H13V13Z" fill="currentColor"/>
                </svg>
                <span>{{ attraction.ticket }}</span>
              </div>
              
              <div class="detail-item">
                <svg class="detail-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9V7L15 1H9V3H15L21 9ZM3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V11H3V5Z" fill="currentColor"/>
                </svg>
                <span>{{ attraction.hours }}</span>
              </div>
            </div>
            
            <div class="card-actions">
              <button class="btn-primary" @click="viewDetails(attraction)">查看详情</button>
              <button class="btn-secondary" @click="viewMap(attraction)">查看地图</button>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 地图弹窗 -->
    <MapModal 
      :is-visible="showMapModal" 
      :attraction="selectedAttraction" 
      @close="closeMapModal" 
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import MapModal from '../components/MapModal.vue'
import { favoriteApi } from '../api/index.js'

// 地图相关状态
const showMapModal = ref(false)
const selectedAttraction = ref(null)

// 收藏相关状态
const favoriteAttractions = ref([])
const favoriteStatuses = ref({})

const attractions = ref([
  {
    id: 1,
    name: '滕王阁',
    category: '历史建筑',
    description: '江南三大名楼之一，以王勃的《滕王阁序》而闻名天下。登楼远眺，可观赣江风光，体验千古文人墨客的诗情画意。',
    image: 'https://img1.baidu.com/it/u=2775039885,3931305201&fm=253&fmt=auto&app=120&f=JPEG?w=1200&h=800',
    rating: 4.8,
    location: '东湖区仿古街58号',
    ticket: '门票 ¥50',
    hours: '8:00-18:00',
    coordinates: [115.8921, 28.6961],
    baikeUrl: 'https://baike.baidu.com/item/%E6%BB%95%E7%8E%8B%E9%98%81/70500'
  },
  {
    id: 2,
    name: '八一起义纪念馆',
    category: '红色旅游',
    description: '中国人民解放军诞生地，展示了南昌起义的历史背景和重要意义，是进行爱国主义教育的重要基地。',
    image: 'https://img2.baidu.com/it/u=899555657,1199719598&fm=253&fmt=auto&app=138&f=JPEG?w=667&h=500',
    rating: 4.7,
    location: '西湖区中山路380号',
    ticket: '免费参观',
    hours: '9:00-17:00',
    coordinates: [115.8921, 28.6847],
    baikeUrl: 'https://baike.baidu.com/item/%E5%8D%97%E6%98%8C%E5%85%AB%E4%B8%80%E8%B5%B7%E4%B9%89%E7%BA%AA%E5%BF%B5%E9%A6%86/2121335'
  },
  {
    id: 3,
    name: '梅岭风景区',
    category: '自然风光',
    description: '南昌市的后花园，山清水秀，四季如春。拥有丰富的植被和清新的空气，是休闲度假的理想之地。',
    image: 'https://img2.baidu.com/it/u=221277483,462428010&fm=253&fmt=auto&app=138&f=JPEG?w=753&h=500',
    rating: 4.6,
    location: '湾里区梅岭镇',
    ticket: '门票 ¥30',
    hours: '7:00-18:00',
    coordinates: [115.7234, 28.7542],
    baikeUrl: 'https://baike.baidu.com/item/%E6%A2%85%E5%B2%AD%E9%A3%8E%E6%99%AF%E5%8C%BA?fromModule=lemma_search-box'
  },
  {
    id: 4,
    name: '南昌之星摩天轮',
    category: '现代建筑',
    description: '世界第三高摩天轮，南昌的标志性建筑。夜晚灯光璀璨，可俯瞰整个南昌市的美丽夜景。',
    image: 'https://img2.baidu.com/it/u=3887454260,2197391890&fm=253&fmt=auto&app=138&f=PNG?w=686&h=500',
    rating: 4.5,
    location: '红谷滩新区红角洲赣江市民公园',
    ticket: '门票 ¥60',
    hours: '9:00-22:00',
    coordinates: [115.8342, 28.6582],
    baikeUrl: 'https://baike.baidu.com/item/%E5%8D%97%E6%98%8C%E4%B9%8B%E6%98%9F%E6%91%A9%E5%A4%A9%E8%BD%AE?fromModule=lemma_search-box'
  },
  {
    id: 5,
    name: '江西省博物馆',
    category: '文化场馆',
    description: '江西省最大的综合性博物馆，收藏了丰富的历史文物和艺术珍品，展现了江西深厚的历史文化底蕴。',
    image: 'https://img2.baidu.com/it/u=1934458461,926847558&fm=253&fmt=auto&app=138&f=JPEG?w=750&h=500',
    rating: 4.4,
    location: '红谷滩新区赣江北大道698号',
    ticket: '免费参观',
    hours: '9:00-17:00 周一闭馆',
    coordinates: [115.8156, 28.6889],
    baikeUrl: 'https://baike.baidu.com/item/%E6%B1%9F%E8%A5%BF%E7%9C%81%E5%8D%9A%E7%89%A9%E9%A6%86/1629077'
  },
  {
    id: 6,
    name: '绳金塔',
    category: '历史建筑',
    description: '南昌市的重要古迹，始建于唐朝，历经千年风雨。塔身精美，是南昌古代建筑艺术的代表作品。',
    image: 'https://img0.baidu.com/it/u=3243889392,3315854644&fm=253&fmt=auto&app=138&f=JPEG?w=686&h=500',
    rating: 4.3,
    location: '西湖区绳金塔街1号',
    ticket: '门票 ¥20',
    hours: '8:00-17:30',
    coordinates: [115.8654, 28.6753],
    baikeUrl: 'https://baike.baidu.com/item/%E7%BB%B3%E9%87%91%E5%A1%94?fromModule=lemma_search-box'
  },
  {
    id: 7,
    name: '卢塞恩小镇',
    category: '主题小镇',
    description: '位于南昌市的欧式风情小镇，以瑞士卢塞恩为原型打造，拥有浓郁的欧洲建筑风格，湖光山色，是拍照打卡的绝佳去处。',
    image: 'https://img2.baidu.com/it/u=1521521282,951789636&fm=253&fmt=auto&app=120&f=JPEG?w=760&h=500',
    rating: 4.2,
    location: '新建区象湖新城',
    ticket: '门票 ¥60',
    hours: '9:00-21:00',
    coordinates: [115.7234, 28.5892],
    baikeUrl: 'https://baike.baidu.com/item/%E5%8D%97%E6%98%8C%E7%BB%BF%E5%9C%B0%E5%8D%A2%E5%A1%9E%E6%81%A9%E5%B0%8F%E9%95%87/59301465'
  },
  {
    id: 8,
    name: '南昌海昏侯国遗址公园',
    category: '历史遗址',
    description: '西汉海昏侯刘贺墓所在地，是中国目前发现的保存最好、结构最完整的汉代侯国聚落遗址，展现了2000多年前的汉代文明。',
    image: 'https://img2.baidu.com/it/u=2353586122,438042152&fm=253&fmt=auto&app=138&f=JPEG?w=793&h=500',
    rating: 4.5,
    location: '新建区大塘坪乡',
    ticket: '门票 ¥80',
    hours: '8:30-17:30',
    coordinates: [115.6234, 28.7124],
    baikeUrl: 'https://baike.baidu.com/item/%E5%8D%97%E6%98%8C%E6%B1%89%E4%BB%A3%E6%B5%B7%E6%98%8F%E4%BE%AF%E5%9B%BD%E5%9B%BD%E5%AE%B6%E8%80%83%E5%8F%A4%E9%81%97%E5%9D%80%E5%85%AC%E5%9B%AD/65341016?fromModule=search-result_lemma'
  },
  {
    id: 9,
    name: '凤凰沟风景区',
    category: '生态旅游',
    description: '集农业观光、休闲度假、科普教育于一体的生态旅游景区，四季花海、果园采摘、田园风光，是城市人体验乡村生活的理想场所。',
    image: 'https://img2.baidu.com/it/u=1137828002,196556084&fm=253&fmt=auto&app=120&f=JPEG?w=667&h=500',
    rating: 4.3,
    location: '南昌县黄马乡',
    ticket: '门票 ¥45',
    hours: '8:00-18:00',
    coordinates: [115.9876, 28.4567],
    baikeUrl: 'https://baike.baidu.com/item/%E5%87%A4%E5%87%B0%E6%B2%9F%E9%A3%8E%E6%99%AF%E5%8C%BA?fromModule=lemma_search-box'
  }
])

const viewDetails = (attraction) => {
  // 跳转到百度百科页面查看详情
  if (attraction.baikeUrl) {
    window.open(attraction.baikeUrl, '_blank')
  } else {
    console.log('查看详情:', attraction.name)
  }
}

const viewMap = (attraction) => {
  selectedAttraction.value = attraction
  showMapModal.value = true
}

const closeMapModal = () => {
  showMapModal.value = false
  selectedAttraction.value = null
}

// 收藏功能相关方法
const loadFavorites = async () => {
  try {
    // 先从localStorage读取（兼容性）
    const saved = localStorage.getItem('favoriteAttractions')
    if (saved) {
      favoriteAttractions.value = JSON.parse(saved)
    }
    
    // 从API获取收藏状态
    const token = localStorage.getItem('token')
    if (token) {
      const items = attractions.value.map(attraction => ({
        type: 'attraction',
        id: attraction.id
      }))
      
      const response = await favoriteApi.batchCheckStatus(items)
      if (response.success) {
        favoriteStatuses.value = response.data
      }
    }
  } catch (error) {
    console.error('加载收藏状态失败:', error)
  }
}

const saveFavorites = () => {
  localStorage.setItem('favoriteAttractions', JSON.stringify(favoriteAttractions.value))
}

const isFavorited = (attractionId) => {
  // 优先使用API返回的状态
  const statusKey = `attraction_${attractionId}`
  if (favoriteStatuses.value[statusKey]) {
    return favoriteStatuses.value[statusKey].is_favorite
  }
  // 后备使用localStorage
  return favoriteAttractions.value.some(fav => fav.id === attractionId)
}

const toggleFavorite = async (attraction) => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      alert('请先登录后再收藏')
      return
    }

    const isCurrentlyFavorited = isFavorited(attraction.id)
    
    if (isCurrentlyFavorited) {
      // 取消收藏
      const response = await favoriteApi.removeByTarget('attraction', attraction.id)
      if (response.success) {
        // 更新状态
        const statusKey = `attraction_${attraction.id}`
        favoriteStatuses.value[statusKey] = { is_favorite: false, favorite_info: null }
        
        // 更新localStorage（兼容性）
        const index = favoriteAttractions.value.findIndex(fav => fav.id === attraction.id)
        if (index > -1) {
          favoriteAttractions.value.splice(index, 1)
          saveFavorites()
        }
        
        console.log(`已取消收藏: ${attraction.name}`)
        alert('已取消收藏')
        
        // 发送收藏状态更新事件
        console.log('发送取消收藏事件:', { type: 'remove', attraction: attraction.name })
        window.dispatchEvent(new CustomEvent('favorites-updated', { 
          detail: { type: 'remove', attraction } 
        }))
      }
    } else {
      // 添加收藏
      const response = await favoriteApi.add('attraction', attraction.id)
      if (response.success) {
        // 更新状态
        const statusKey = `attraction_${attraction.id}`
        favoriteStatuses.value[statusKey] = { 
          is_favorite: true, 
          favorite_info: { favorite_id: response.data.favorite_id }
        }
        
        // 更新localStorage（兼容性）
        const favoriteItem = {
          id: attraction.id,
          name: attraction.name,
          image: attraction.image,
          location: attraction.location,
          rating: attraction.rating,
          ticket: attraction.ticket,
          category: attraction.category,
          favoriteTime: new Date().toLocaleString('zh-CN')
        }
        favoriteAttractions.value.push(favoriteItem)
        saveFavorites()
        
        console.log(`已收藏: ${attraction.name}`)
        alert('收藏成功')
        
        // 发送收藏状态更新事件
        console.log('发送添加收藏事件:', { type: 'add', attraction: attraction.name })
        window.dispatchEvent(new CustomEvent('favorites-updated', { 
          detail: { type: 'add', attraction } 
        }))
      }
    }
  } catch (error) {
    console.error('收藏操作失败:', error)
    alert(error.message || '操作失败，请重试')
  }
}

// 页面加载时读取收藏数据
onMounted(() => {
  loadFavorites()
})
</script>

<style scoped>
.attractions-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  text-align: center;
  margin-bottom: 40px;
}

.page-title {
  font-size: 36px;
  font-weight: 700;
  color: #333;
  margin: 0 0 10px 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-subtitle {
  font-size: 18px;
  color: #666;
  margin: 0;
}

.attractions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 25px;
}

.attraction-card {
  background: white;
  border-radius: 15px;
  overflow: hidden;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.attraction-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.15);
}

.card-image-container {
  position: relative;
  overflow: hidden;
}

.card-image {
  width: 100%;
  height: 200px;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.attraction-card:hover .card-image {
  transform: scale(1.05);
}

.card-badge {
  position: absolute;
  top: 15px;
  left: 15px;
  background: rgba(102, 126, 234, 0.9);
  color: white;
  padding: 6px 12px;
  border-radius: 15px;
  font-size: 12px;
  font-weight: 600;
}

.card-content {
  padding: 20px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.card-title {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin: 0;
  flex: 1;
}

.favorite-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 107, 107, 0.1);
  color: #ff6b6b;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.favorite-btn:hover {
  background: rgba(255, 107, 107, 0.2);
  transform: scale(1.1);
}

.favorite-btn.active {
  background: #ff6b6b;
  color: white;
}

.favorite-btn svg {
  width: 16px;
  height: 16px;
}

.card-description {
  color: #666;
  font-size: 14px;
  line-height: 1.6;
  margin: 0 0 20px 0;
}

.card-details {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 20px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #555;
}

.detail-icon {
  width: 16px;
  height: 16px;
  color: #667eea;
}

.card-bottom {
  margin-top: auto;
}

.card-actions {
  display: flex;
  gap: 8px;
}

.btn-primary {
  flex: 1;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.btn-secondary {
  flex: 1;
  background: white;
  color: #667eea;
  border: 2px solid #667eea;
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-secondary:hover {
  background: #667eea;
  color: white;
}


@media (max-width: 768px) {
  .attractions-container {
    padding: 15px;
  }
  
  .page-title {
    font-size: 28px;
  }
  
  .page-subtitle {
    font-size: 16px;
  }
  
  .attractions-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .card-details {
    grid-template-columns: 1fr;
    gap: 8px;
  }
  
  .card-actions {
    flex-direction: column;
  }
}

@media (max-width: 480px) {
  .attractions-container {
    padding: 10px;
  }
  
  .page-title {
    font-size: 24px;
  }
  
  .card-content {
    padding: 15px;
  }
}
</style>
