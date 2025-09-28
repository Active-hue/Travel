<template>
  <div class="food-container">
    <div class="page-header">
      <h1 class="page-title">南昌美食文化</h1>
      <p class="page-subtitle">品味地道南昌风味，感受赣菜文化</p>
    </div>

    <!-- 分类筛选 -->
    <div class="filter-section">
      <button 
        v-for="category in categories" 
        :key="category.id"
        class="filter-btn"
        :class="{ active: activeCategory === category.id }"
        @click="setActiveCategory(category.id)"
      >
        {{ category.name }}
      </button>
    </div>

    <!-- 美食网格 -->
    <div class="food-grid">
      <div v-for="food in filteredFoods" :key="food.id" class="food-card">
        <img :src="food.image" :alt="food.name" class="food-image" />
        <div class="food-content">
          <h3 class="food-name">{{ food.name }}</h3>
          <p class="food-description">{{ food.description }}</p>
          <div class="food-meta">
            <span class="food-price">{{ food.price }}</span>
            <div class="food-tags">
              <span v-for="tag in food.tags" :key="tag" class="tag">{{ tag }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const activeCategory = ref('all')

const categories = ref([
  { id: 'all', name: '全部' },
  { id: 'main', name: '主食' },
  { id: 'soup', name: '汤品' },
  { id: 'snack', name: '小吃' }
])

const foods = ref([
  {
    id: 1,
    name: '南昌拌粉',
    category: 'main',
    description: '南昌人最爱的早餐，米粉爽滑Q弹，配菜丰富多样，包括豆芽、韭菜、萝卜丝等，口感层次分明，是南昌街头巷尾最常见的美食。',
    image: 'https://img1.baidu.com/it/u=2956210324,1045320874&fm=253&fmt=auto&app=120&f=JPEG?w=500&h=500',
    price: '¥8-12',
    tags: ['经典', '早餐', '必尝']
  },
  {
    id: 2,
    name: '黄豆烧鸡脚',
    category: 'main',
    description: '南昌传统家常菜，选用优质黄豆与新鲜鸡脚慢火炖煮，鸡脚软糯脱骨，黄豆入味香浓，营养丰富口感佳。',
    image: 'https://img2.baidu.com/it/u=3932422116,565208403&fm=253&fmt=auto&app=138&f=JPEG?w=667&h=500',
    price: '¥18-25',
    tags: ['家常菜', '营养', '炖煮']
  },
  {
    id: 3,
    name: '瓦罐汤',
    category: 'soup',
    description: '传统江西名汤，采用特制瓦罐在炭火上慢炖数小时，汤味浓郁醇厚，营养丰富，有排骨汤、鸡汤、鸭汤等多种口味可选。',
    image: 'https://img2.baidu.com/it/u=2388681205,2782613055&fm=253&fmt=auto&app=138&f=JPEG?w=749&h=500',
    price: '¥15-25',
    tags: ['传统', '滋补', '养生']
  },
  {
    id: 4,
    name: '银鱼羹',
    category: 'soup',
    description: '选用鄱阳湖优质银鱼制作，汤色清澈，鱼肉鲜嫩，口感滑润，营养价值极高，是江西人餐桌上的珍贵汤品。',
    image: 'https://img2.baidu.com/it/u=3919522307,581130344&fm=253&fmt=auto&app=138&f=JPEG?w=667&h=500',
    price: '¥35-45',
    tags: ['湖鲜', '清淡', '营养']
  },
  {
    id: 5,
    name: '莲藕排骨汤',
    category: 'soup',
    description: '江西家常汤品，选用新鲜莲藕与排骨慢炖，汤色清香，藕片粉糯，排骨酥烂，具有清热润燥的功效。',
    image: 'https://img2.baidu.com/it/u=2655966752,669646232&fm=253&fmt=auto&app=138&f=JPEG?w=800&h=1058',
    price: '¥20-30',
    tags: ['家常', '清香', '润燥']
  },
  {
    id: 6,
    name: '冬瓜老鸭汤',
    category: 'soup',
    description: '江西夏季消暑汤品，老鸭肉质鲜美，冬瓜清热解毒，汤品清淡不腥，是炎热夏日的最佳选择。',
    image: 'https://img0.baidu.com/it/u=1399439999,3363495690&fm=253&fmt=auto&app=120&f=PNG?w=500&h=500',
    price: '¥25-35',
    tags: ['消暑', '清热', '夏季']
  },
  {
    id: 7,
    name: '山药炖鸡汤',
    category: 'soup',
    description: '滋补养生汤品，选用土鸡配以新鲜山药，文火慢炖，汤色金黄，鸡肉嫩滑，山药粉糯，具有补脾益气的功效。',
    image: 'https://img1.baidu.com/it/u=2426047698,2294111475&fm=253&fmt=auto&app=120&f=JPEG?w=500&h=552',
    price: '¥30-40',
    tags: ['滋补', '养生', '补气']
  },
  {
    id: 8,
    name: '豆腐鱼头汤',
    category: 'soup',
    description: '江西经典汤品，选用新鲜鱼头配以嫩豆腐，汤色乳白，味道鲜美，富含蛋白质和钙质，老少皆宜。',
    image: 'https://img0.baidu.com/it/u=1306070093,2001089194&fm=253&fmt=auto&app=138&f=JPEG?w=667&h=500',
    price: '¥18-28',
    tags: ['鲜美', '补钙', '老少皆宜']
  },
  {
    id: 9,
    name: '米粉蒸肉',
    category: 'main',
    description: '江西经典菜品，选用优质五花肉和米粉，经过腌制后蒸制而成，肉质鲜嫩，米粉香糯，是江西人餐桌上的家常美味。',
    image: 'https://img0.baidu.com/it/u=104160419,1395177556&fm=253&fmt=auto&app=138&f=JPEG?w=889&h=500',
    price: '¥20-30',
    tags: ['经典', '家常', '下饭']
  },
  {
    id: 10,
    name: '南昌白糖糕',
    category: 'snack',
    description: '传统江西小吃，以大米粉为主料，经过发酵蒸制而成，色泽洁白如雪，质地松软香甜，入口即化，老少皆宜的经典甜品。',
    image: 'https://img1.baidu.com/it/u=4169387625,2838535887&fm=253&fmt=auto&app=138&f=JPEG?w=783&h=500',
    price: '¥5-8',
    tags: ['甜品', '传统', '手工']
  },
  {
    id: 11,
    name: '藜蓿炒腊肉',
    category: 'main',
    description: '江西特色家常菜，选用鄱阳湖边的野生藜蒿配上香醇的腊肉炒制，藜蒿清香脆嫩，腊肉肥而不腻，是春季时令佳肴。',
    image: 'https://img1.baidu.com/it/u=2775409391,2798557872&fm=253&fmt=auto&app=138&f=JPEG?w=750&h=500',
    price: '¥25-35',
    tags: ['时令', '特色', '下饭']
  },
  {
    id: 12,
    name: '鄱阳湖银鱼',
    category: 'main',
    description: '鄱阳湖特产银鱼，肉质鲜美细嫩，营养价值极高。可清炖、红烧或制作银鱼羹，是江西人餐桌上的珍贵食材。',
    image: 'https://img2.baidu.com/it/u=2739301937,3817825805&fm=253&fmt=auto&app=138&f=JPEG?w=750&h=500',
    price: '¥40-60',
    tags: ['湖鲜', '营养', '珍贵']
  },
  {
    id: 7,
    name: '南昌炒河粉',
    category: 'main',
    description: '南昌街头经典小吃，河粉爽滑筋道，配菜丰富，炒制时火候恰到好处，口感香滑，是夜宵时光的最佳选择。',
    image: 'https://img0.baidu.com/it/u=2364972418,1497442542&fm=253&fmt=auto&app=138&f=JPEG?w=500&h=587',
    price: '¥12-18',
    tags: ['夜宵', '经典', '爽滑']
  },
  {
    id: 13,
    name: '豆皮包子',
    category: 'snack',
    description: '南昌传统小吃，以豆皮为皮，包入肉馅或素馅，口感独特，营养丰富，是早餐或茶点的绝佳选择。',
    image: 'https://img1.baidu.com/it/u=3070798475,2651226611&fm=253&fmt=auto&app=138&f=JPEG?w=500&h=500',
    price: '¥3-5',
    tags: ['传统', '早餐', '实惠']
  },
  {
    id: 14,
    name: '三杯鸡',
    category: 'main',
    description: '江西名菜，以一杯米酒、一杯生抽、一杯猪油烹制而得名，鸡肉鲜嫩入味，香气扑鼻，是宴客必备的经典菜品。',
    image: 'https://img2.baidu.com/it/u=3150893153,706149126&fm=253&fmt=auto&app=138&f=JPEG?w=667&h=500',
    price: '¥35-45',
    tags: ['名菜', '宴客', '香浓']
  },
  {
    id: 15,
    name: '冬笋烧肉',
    category: 'main',
    description: '江西传统家常菜，选用新鲜冬笋与五花肉同烧，笋鲜肉香，汤汁浓郁，是冬季餐桌上的温暖美味。',
    image: 'https://img0.baidu.com/it/u=2549216888,1140405287&fm=253&fmt=auto&app=138&f=JPEG?w=750&h=500',
    price: '¥28-38',
    tags: ['时令', '家常', '温暖']
  },
  {
    id: 16,
    name: '糖醋排骨',
    category: 'main',
    description: '江西版糖醋排骨，酸甜适中，色泽红亮，排骨酥烂入味，老少皆宜，是家庭聚餐的人气菜品。',
    image: 'https://img0.baidu.com/it/u=1806876107,3548941109&fm=253&fmt=auto&app=138&f=JPEG?w=500&h=571',
    price: '¥32-42',
    tags: ['酸甜', '人气', '家常']
  },
  {
    id: 17,
    name: '莲花血鸭',
    category: 'main',
    description: '江西莲花县特色菜品，以新鲜鸭血和嫩鸭肉为主料，口感鲜美，营养丰富，是江西地方菜的代表之一。',
    image: 'https://img2.baidu.com/it/u=3416385913,327103791&fm=253&fmt=auto&app=138&f=JPEG?w=667&h=500',
    price: '¥45-55',
    tags: ['特色', '地方菜', '鲜美']
  },
  {
    id: 18,
    name: '南昌汤包',
    category: 'snack',
    description: '南昌特色小笼包，皮薄汁多，一口一个汤包，汤汁鲜美，肉馅香嫩，是茶楼里的经典点心。',
    image: 'https://img0.baidu.com/it/u=1315233366,2292617408&fm=253&fmt=auto&app=138&f=JPEG?w=666&h=500',
    price: '¥15-20',
    tags: ['汤包', '茶点', '鲜美']
  },
  {
    id: 19,
    name: '酒糟鱼',
    category: 'main',
    description: '江西传统名菜，鱼肉经过酒糟腌制，肉质鲜嫩，带有淡淡的酒香，是下酒菜的绝佳选择。',
    image: 'https://img2.baidu.com/it/u=4192072193,2263554152&fm=253&fmt=auto&app=138&f=JPEG?w=514&h=500',
    price: '¥38-48',
    tags: ['传统', '下酒菜', '酒香']
  }
])

const filteredFoods = computed(() => {
  if (activeCategory.value === 'all') {
    return foods.value
  }
  return foods.value.filter(food => food.category === activeCategory.value)
})

const setActiveCategory = (categoryId) => {
  activeCategory.value = categoryId
}
</script>

<style scoped>
.food-container {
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

.filter-section {
  display: flex;
  justify-content: center;
  gap: 15px;
  margin-bottom: 30px;
  flex-wrap: wrap;
}

.filter-btn {
  padding: 10px 20px;
  border: 2px solid #e1e5e9;
  background: white;
  color: #666;
  border-radius: 25px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.filter-btn:hover,
.filter-btn.active {
  background: #667eea;
  border-color: #667eea;
  color: white;
}

.food-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 25px;
}

.food-card {
  background: white;
  border-radius: 15px;
  overflow: hidden;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
}

.food-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.15);
}

.food-image {
  width: 100%;
  height: 200px;
  object-fit: cover;
}

.food-content {
  padding: 20px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.food-name {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin: 0 0 10px 0;
}

.food-description {
  color: #666;
  font-size: 14px;
  line-height: 1.6;
  margin: 0 0 15px 0;
  flex: 1;
}

.food-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
}

.food-price {
  font-size: 18px;
  font-weight: 600;
  color: #ff6b6b;
}

.food-tags {
  display: flex;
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

@media (max-width: 768px) {
  .food-container {
    padding: 15px;
  }
  
  .page-title {
    font-size: 28px;
  }
  
  .food-grid {
    grid-template-columns: 1fr;
  }
  
  .food-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
}
</style>
