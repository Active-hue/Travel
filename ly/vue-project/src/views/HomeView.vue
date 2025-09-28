<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const searchQuery = ref('')
const currentSlide = ref(0)
const currentTime = ref('')
const showSearchSuggestions = ref(false)
const searchHistory = ref([])
const searchResults = ref([])
const showSearchResults = ref(false)

// 景点数据源
const allAttractions = ref([
  {
    id: 1,
    name: '滕王阁',
    category: '历史建筑',
    description: '江南三大名楼之一，以王勃的《滕王阁序》而闻名天下。登楼远眺，可观赣江风光，体验千古文人墨客的诗情画意。',
    image: 'https://img1.baidu.com/it/u=2775039885,3931305201&fm=253&fmt=auto&app=120&f=JPEG?w=1200&h=800',
    rating: 4.8,
    location: '东湖区仿古街58号',
    ticket: '门票 ¥50',
    tags: ['历史文化', '江南名楼', '诗词文化']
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
    tags: ['红色旅游', '爱国教育', '历史文化']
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
    tags: ['自然风光', '避暑胜地', '生态旅游']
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
    tags: ['现代建筑', '城市地标', '夜景观光']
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
    tags: ['文化场馆', '历史文物', '教育科普']
  }
])

// 热门搜索词
const hotSearchKeywords = ['滕王阁', '八一起义', '梅岭', '摩天轮', '博物馆', '历史文化', '自然风光', '红色旅游']

// 更新时间
const updateTime = () => {
  const now = new Date()
  const options = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit'
  }
  currentTime.value = now.toLocaleDateString('zh-CN', options)
}

// 实时搜索建议
const searchSuggestions = computed(() => {
  if (!searchQuery.value.trim()) {
    return hotSearchKeywords.slice(0, 6)
  }
  
  const query = searchQuery.value.toLowerCase()
  const suggestions = []
  
  // 搜索景点名称、分类、标签
  allAttractions.value.forEach(attraction => {
    if (attraction.name.toLowerCase().includes(query)) {
      suggestions.push(attraction.name)
    }
    if (attraction.category.toLowerCase().includes(query)) {
      suggestions.push(attraction.category)
    }
    attraction.tags.forEach(tag => {
      if (tag.toLowerCase().includes(query) && !suggestions.includes(tag)) {
        suggestions.push(tag)
      }
    })
  })
  
  return [...new Set(suggestions)].slice(0, 6)
})

// 搜索功能
const performSearch = (query) => {
  const searchTerm = query.toLowerCase().trim()
  if (!searchTerm) return []
  
  return allAttractions.value.filter(attraction => {
    return attraction.name.toLowerCase().includes(searchTerm) ||
           attraction.category.toLowerCase().includes(searchTerm) ||
           attraction.description.toLowerCase().includes(searchTerm) ||
           attraction.location.toLowerCase().includes(searchTerm) ||
           attraction.tags.some(tag => tag.toLowerCase().includes(searchTerm))
  })
}

const handleSearch = (query = searchQuery.value) => {
  const searchTerm = query.trim()
  if (!searchTerm) return
  
  // 执行搜索
  searchResults.value = performSearch(searchTerm)
  showSearchResults.value = true
  showSearchSuggestions.value = false
  
  // 保存搜索历史
  addToSearchHistory(searchTerm)
  
  // 如果有结果，跳转到景点页面
  if (searchResults.value.length > 0) {
    router.push('/attractions')
  } else {
    // 显示无结果提示
    console.log('未找到相关景点')
  }
}

// 搜索历史管理
const addToSearchHistory = (query) => {
  const history = searchHistory.value.filter(item => item !== query)
  history.unshift(query)
  searchHistory.value = history.slice(0, 5) // 保留最近5条
  localStorage.setItem('searchHistory', JSON.stringify(searchHistory.value))
}

const loadSearchHistory = () => {
  const saved = localStorage.getItem('searchHistory')
  if (saved) {
    searchHistory.value = JSON.parse(saved)
  }
}

const clearSearchHistory = () => {
  searchHistory.value = []
  localStorage.removeItem('searchHistory')
}

// 搜索建议点击
const selectSuggestion = (suggestion) => {
  searchQuery.value = suggestion
  handleSearch(suggestion)
}

// 清空搜索
const clearSearch = () => {
  searchQuery.value = ''
  searchResults.value = []
  showSearchResults.value = false
  showSearchSuggestions.value = false
}

// 轮播图数据
const carouselItems = [
  {
    id: 1,
    title: '滕王阁',
    subtitle: '江南三大名楼之一',
    image: 'https://img1.baidu.com/it/u=2775039885,3931305201&fm=253&fmt=auto&app=120&f=JPEG?w=1200&h=800',
    description: '落霞与孤鹜齐飞，秋水共长天一色'
  },
  {
    id: 2,
    title: '八一起义纪念馆',
    subtitle: '红色革命圣地',
    image: 'https://img2.baidu.com/it/u=899555657,1199719598&fm=253&fmt=auto&app=138&f=JPEG?w=667&h=500',
    description: '铭记历史，传承红色精神'
  },
  {
    id: 3,
    title: '梅岭风景区',
    subtitle: '自然生态美景',
    image: 'https://img2.baidu.com/it/u=221277483,462428010&fm=253&fmt=auto&app=138&f=JPEG?w=753&h=500',
    description: '山清水秀，四季如春'
  }
]

// 热门景点推荐
const hotAttractions = [
  {
    id: 1,
    name: '滕王阁',
    rating: 4.8,
    visitors: '12万+',
    image: 'https://img1.baidu.com/it/u=2775039885,3931305201&fm=253&fmt=auto&app=120&f=JPEG?w=1200&h=800',
    tags: ['历史文化', '江南名楼']
  },
  {
    id: 2,
    name: '八一起义纪念馆',
    rating: 4.7,
    visitors: '8万+',
    image: 'https://img2.baidu.com/it/u=899555657,1199719598&fm=253&fmt=auto&app=138&f=JPEG?w=667&h=500',
    tags: ['红色旅游', '爱国教育']
  },
  {
    id: 3,
    name: '梅岭风景区',
    rating: 4.6,
    visitors: '15万+',
    image: 'https://img2.baidu.com/it/u=221277483,462428010&fm=253&fmt=auto&app=138&f=JPEG?w=753&h=500',
    tags: ['自然风光', '避暑胜地']
  },
  {
    id: 4,
    name: '南昌之星摩天轮',
    rating: 4.5,
    visitors: '10万+',
    image: 'https://img2.baidu.com/it/u=3887454260,2197391890&fm=253&fmt=auto&app=138&f=PNG?w=686&h=500',
    tags: ['现代建筑', '城市地标']
  }
]

// 轮播图自动切换
const startCarousel = () => {
  setInterval(() => {
    currentSlide.value = (currentSlide.value + 1) % carouselItems.length
  }, 5000)
}

// 轮播图手动切换
const nextSlide = () => {
  currentSlide.value = (currentSlide.value + 1) % carouselItems.length
}

const prevSlide = () => {
  currentSlide.value = currentSlide.value === 0 ? carouselItems.length - 1 : currentSlide.value - 1
}

// 导航到景点详情
const goToAttractions = () => {
  router.push('/attractions')
}

// 监听搜索输入
watch(searchQuery, (newValue) => {
  if (newValue.trim()) {
    showSearchSuggestions.value = true
    showSearchResults.value = false
  } else {
    showSearchSuggestions.value = false
    showSearchResults.value = false
  }
})

onMounted(() => {
  updateTime()
  startCarousel()
  loadSearchHistory()
  // 每分钟更新时间
  setInterval(updateTime, 60000)
})
</script>

<template>
  <div class="home-container">
    <!-- 搜索栏 -->
    <div class="search-section">
      <div class="search-bar">
        <div class="search-container">
          <div class="search-input-group">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="搜索景点、美食、文化..."
              class="search-input"
              @keyup.enter="handleSearch"
              @focus="showSearchSuggestions = true"
              @blur="setTimeout(() => showSearchSuggestions = false, 200)"
            />
            <button v-if="searchQuery" @click="clearSearch" class="clear-btn">
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
            <button @click="handleSearch" class="search-btn">
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M21 21L16.514 16.506M19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>
          
          <!-- 搜索建议下拉框 -->
          <div v-if="showSearchSuggestions" class="search-suggestions">
            <div class="suggestions-section">
              <div v-if="!searchQuery.trim()" class="suggestion-category">
                <h4 class="category-title">🔥 热门搜索</h4>
                <div class="hot-keywords">
                  <span 
                    v-for="keyword in hotSearchKeywords" 
                    :key="keyword"
                    class="hot-keyword"
                    @click="selectSuggestion(keyword)"
                  >
                    {{ keyword }}
                  </span>
                </div>
              </div>
              
              <div v-if="searchHistory.length > 0 && !searchQuery.trim()" class="suggestion-category">
                <div class="category-header">
                  <h4 class="category-title">🕐 搜索历史</h4>
                  <button @click="clearSearchHistory" class="clear-history-btn">清空</button>
                </div>
                <div class="history-list">
                  <div 
                    v-for="item in searchHistory" 
                    :key="item"
                    class="history-item"
                    @click="selectSuggestion(item)"
                  >
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 8V12L16 16M22 12C22 17.523 17.523 22 12 22S2 17.523 2 12S6.477 2 12 2S22 6.477 22 12Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    <span>{{ item }}</span>
                  </div>
                </div>
              </div>
              
              <div v-if="searchQuery.trim() && searchSuggestions.length > 0" class="suggestion-category">
                <h4 class="category-title">💡 搜索建议</h4>
                <div class="suggestions-list">
                  <div 
                    v-for="suggestion in searchSuggestions" 
                    :key="suggestion"
                    class="suggestion-item"
                    @click="selectSuggestion(suggestion)"
                  >
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M21 21L16.514 16.506M19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    <span>{{ suggestion }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <p class="search-tip">探索南昌的美景、美食和文化</p>
      </div>
    </div>

    <!-- 城市简介横幅 -->
    <div class="city-banner">
      <div class="banner-content">
        <div class="banner-text">
          <h1 class="city-title">南昌 · 英雄城</h1>
          <p class="city-subtitle">{{ currentTime }}</p>
          <p class="city-description">
            南昌，江西省省会，有着2200多年的建城史，是一座英雄的城市。
            这里有着深厚的历史文化底蕴，既有滕王阁的诗情画意，
            又有八一起义的红色记忆，更有现代都市的繁华风貌。
          </p>
        </div>
        <div class="banner-decoration">
          <div class="floating-shapes">
            <div class="shape shape-1"></div>
            <div class="shape shape-2"></div>
            <div class="shape shape-3"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- 轮播图区域 -->
    <div class="carousel-section">
      <h2 class="section-title">城市风光</h2>
      <div class="carousel-container">
        <div class="carousel-wrapper">
          <div 
            v-for="(item, index) in carouselItems" 
            :key="item.id"
            class="carousel-slide"
            :class="{ active: index === currentSlide }"
          >
            <img :src="item.image" :alt="item.title" class="slide-image" />
            <div class="slide-overlay">
              <h3 class="slide-title">{{ item.title }}</h3>
              <p class="slide-subtitle">{{ item.subtitle }}</p>
              <p class="slide-description">{{ item.description }}</p>
            </div>
          </div>
          
          <!-- 轮播图箭头 -->
          <button class="carousel-arrow carousel-arrow-left" @click="prevSlide">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M15 18L9 12L15 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <button class="carousel-arrow carousel-arrow-right" @click="nextSlide">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 18L15 12L9 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
        <div class="carousel-indicators">
          <button
            v-for="(item, index) in carouselItems"
            :key="index"
            class="indicator"
            :class="{ active: index === currentSlide }"
            @click="currentSlide = index"
          ></button>
        </div>
      </div>
    </div>

    <!-- 热门景点推荐 -->
    <div class="attractions-section">
      <div class="section-header">
        <h2 class="section-title">热门景点推荐</h2>
        <button @click="goToAttractions" class="more-btn">
          查看更多
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M9 18L15 12L9 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>
      
      <div class="attractions-grid">
        <div 
          v-for="attraction in hotAttractions" 
          :key="attraction.id"
          class="attraction-card"
        >
          <img :src="attraction.image" :alt="attraction.name" class="card-image" />
          <div class="card-content">
            <h3 class="card-title">{{ attraction.name }}</h3>
            <div class="card-meta">
              <div class="rating">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2L13.09 8.26L22 9L17 14L18.18 22L12 19L5.82 22L7 14L2 9L10.91 8.26L12 2Z" fill="currentColor"/>
                </svg>
                <span>{{ attraction.rating }}</span>
              </div>
              <span class="visitors">{{ attraction.visitors }}游客</span>
            </div>
            <div class="card-tags">
              <span v-for="tag in attraction.tags" :key="tag" class="tag">{{ tag }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home-container {
  padding: 20px;
  animation: fadeInUp 0.6s ease-out;
}

/* 搜索栏 */
.search-section {
  margin-bottom: 30px;
}

.search-bar {
  max-width: 600px;
  margin: 0 auto;
  text-align: center;
}

.search-container {
  position: relative;
}

.search-input-group {
  display: flex;
  background: white;
  border-radius: 25px;
  padding: 4px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  margin-bottom: 10px;
  align-items: center;
}

.search-input {
  flex: 1;
  border: none;
  outline: none;
  padding: 12px 20px;
  font-size: 16px;
  background: transparent;
  border-radius: 25px;
}

.search-input::placeholder {
  color: #999;
}

.clear-btn {
  background: none;
  border: none;
  padding: 8px;
  color: #999;
  cursor: pointer;
  border-radius: 50%;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.clear-btn:hover {
  background: rgba(0, 0, 0, 0.1);
  color: #666;
}

.clear-btn svg {
  width: 16px;
  height: 16px;
}

.search-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 20px;
  padding: 12px 20px;
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.search-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.search-btn svg {
  width: 20px;
  height: 20px;
}

.search-tip {
  color: #666;
  font-size: 14px;
  margin: 0;
}

/* 搜索建议下拉框 */
.search-suggestions {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border-radius: 15px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  margin-top: 5px;
  max-height: 400px;
  overflow-y: auto;
}

.suggestions-section {
  padding: 20px;
}

.suggestion-category {
  margin-bottom: 20px;
}

.suggestion-category:last-child {
  margin-bottom: 0;
}

.category-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.category-title {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin: 0 0 12px 0;
}

.clear-history-btn {
  background: none;
  border: none;
  color: #999;
  font-size: 12px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.clear-history-btn:hover {
  background: rgba(0, 0, 0, 0.1);
  color: #666;
}

/* 热门搜索关键词 */
.hot-keywords {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.hot-keyword {
  background: rgba(102, 126, 234, 0.1);
  color: #667eea;
  padding: 6px 12px;
  border-radius: 15px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.hot-keyword:hover {
  background: #667eea;
  color: white;
  transform: translateY(-1px);
}

/* 搜索历史 */
.history-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.history-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  color: #666;
  font-size: 14px;
}

.history-item:hover {
  background: rgba(102, 126, 234, 0.1);
  color: #667eea;
}

.history-item svg {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

/* 搜索建议 */
.suggestions-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.suggestion-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  color: #666;
  font-size: 14px;
}

.suggestion-item:hover {
  background: rgba(102, 126, 234, 0.1);
  color: #667eea;
}

.suggestion-item svg {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

/* 城市横幅 */
.city-banner {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  padding: 40px;
  margin-bottom: 40px;
  color: white;
  position: relative;
  overflow: hidden;
}

.banner-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
  z-index: 2;
}

.banner-text {
  flex: 1;
  max-width: 60%;
}

.city-title {
  font-size: 42px;
  font-weight: 700;
  margin: 0 0 10px 0;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
}

.city-subtitle {
  font-size: 16px;
  opacity: 0.9;
  margin: 0 0 20px 0;
}

.city-description {
  font-size: 16px;
  line-height: 1.6;
  opacity: 0.95;
  margin: 0;
}

.banner-decoration {
  position: relative;
  width: 200px;
  height: 150px;
}

.floating-shapes {
  position: relative;
  width: 100%;
  height: 100%;
}

.shape {
  position: absolute;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  animation: float 6s ease-in-out infinite;
}

.shape-1 {
  width: 60px;
  height: 60px;
  top: 20px;
  right: 30px;
  animation-delay: 0s;
}

.shape-2 {
  width: 40px;
  height: 40px;
  top: 80px;
  right: 80px;
  animation-delay: 2s;
}

.shape-3 {
  width: 30px;
  height: 30px;
  top: 40px;
  right: 120px;
  animation-delay: 4s;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-15px);
  }
}

/* 轮播图 */
.carousel-section {
  margin-bottom: 40px;
}

.section-title {
  font-size: 28px;
  font-weight: 700;
  color: #333;
  margin: 0 0 25px 0;
  text-align: center;
}

.carousel-container {
  position: relative;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.carousel-wrapper {
  position: relative;
  height: 400px;
  overflow: hidden;
}

.carousel-slide {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  transition: opacity 1s ease-in-out;
}

.carousel-slide.active {
  opacity: 1;
}

.slide-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.slide-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.7));
  color: white;
  padding: 40px;
}

.slide-title {
  font-size: 32px;
  font-weight: 700;
  margin: 0 0 8px 0;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.5);
}

.slide-subtitle {
  font-size: 18px;
  opacity: 0.9;
  margin: 0 0 12px 0;
}

.slide-description {
  font-size: 16px;
  opacity: 0.8;
  margin: 0;
  line-height: 1.5;
}

.carousel-indicators {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 10px;
}

.indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  transition: all 0.3s ease;
}

.indicator.active {
  background: white;
  transform: scale(1.2);
}

/* 轮播图箭头 */
.carousel-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 50px;
  height: 50px;
  background: rgba(0, 0, 0, 0.5);
  border: none;
  border-radius: 50%;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  z-index: 3;
}

.carousel-arrow:hover {
  background: rgba(0, 0, 0, 0.7);
  transform: translateY(-50%) scale(1.1);
}

.carousel-arrow svg {
  width: 24px;
  height: 24px;
}

.carousel-arrow-left {
  left: 20px;
}

.carousel-arrow-right {
  right: 20px;
}

/* 景点推荐 */
.attractions-section {
  margin-bottom: 40px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
}

.more-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  background: none;
  border: 2px solid #667eea;
  color: #667eea;
  padding: 10px 20px;
  border-radius: 25px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.more-btn:hover {
  background: #667eea;
  color: white;
  transform: translateY(-2px);
}

.more-btn svg {
  width: 16px;
  height: 16px;
}

.attractions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
}

.attraction-card {
  background: white;
  border-radius: 15px;
  overflow: hidden;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  cursor: pointer;
}

.attraction-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
}

.card-image {
  width: 100%;
  height: 200px;
  object-fit: cover;
}

.card-content {
  padding: 20px;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 10px 0;
}

.card-meta {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 15px;
}

.rating {
  display: flex;
  align-items: center;
  gap: 5px;
  color: #ffc107;
  font-size: 14px;
  font-weight: 600;
}

.rating svg {
  width: 16px;
  height: 16px;
}

.visitors {
  color: #666;
  font-size: 14px;
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  background: rgba(102, 126, 234, 0.1);
  color: #667eea;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .city-banner {
    padding: 30px 20px;
  }
  
  .banner-content {
    flex-direction: column;
    text-align: center;
  }
  
  .banner-text {
    max-width: 100%;
    margin-bottom: 20px;
  }
  
  .city-title {
    font-size: 32px;
  }
  
  .carousel-wrapper {
    height: 300px;
  }
  
  .slide-overlay {
    padding: 20px;
  }
  
  .slide-title {
    font-size: 24px;
  }
  
  .carousel-arrow {
    width: 40px;
    height: 40px;
  }
  
  .carousel-arrow svg {
    width: 20px;
    height: 20px;
  }
  
  .carousel-arrow-left {
    left: 15px;
  }
  
  .carousel-arrow-right {
    right: 15px;
  }
  
  .attractions-grid {
    grid-template-columns: 1fr;
  }
  
  .section-header {
    flex-direction: column;
    gap: 15px;
    text-align: center;
  }
}

@media (max-width: 480px) {
  .home-container {
    padding: 15px;
  }
  
  .search-bar {
    max-width: 100%;
  }
  
  .search-suggestions {
    margin-top: 3px;
    border-radius: 12px;
  }
  
  .suggestions-section {
    padding: 15px;
  }
  
  .hot-keywords {
    gap: 6px;
  }
  
  .hot-keyword {
    font-size: 11px;
    padding: 5px 10px;
  }
  
  .city-title {
    font-size: 28px;
  }
  
  .city-description {
    font-size: 14px;
  }
  
  .carousel-wrapper {
    height: 250px;
  }
  
  .slide-title {
    font-size: 20px;
  }
  
  .slide-subtitle {
    font-size: 16px;
  }
  
  .carousel-arrow {
    width: 35px;
    height: 35px;
  }
  
  .carousel-arrow svg {
    width: 18px;
    height: 18px;
  }
  
  .carousel-arrow-left {
    left: 10px;
  }
  
  .carousel-arrow-right {
    right: 10px;
  }
}

</style>

