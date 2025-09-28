<template>
  <div class="history-container">
    <div class="page-header">
      <h1 class="page-title">南昌历史文化</h1>
      <p class="page-subtitle">穿越时空，感受英雄城的历史变迁</p>
    </div>

    <!-- 时间轴 -->
    <div class="timeline-container">
      <div class="timeline-line"></div>
      
      <div v-for="(event, index) in timelineEvents" :key="event.id" class="timeline-item">
        <div class="timeline-marker"></div>
        <div class="timeline-content" :class="{ 'timeline-left': index % 2 === 0, 'timeline-right': index % 2 === 1 }">
          <div class="event-card">
            <div class="event-year">{{ event.year }}</div>
            <h3 class="event-title">{{ event.title }}</h3>
            <p class="event-description">{{ event.description }}</p>
            <div v-if="event.image" class="event-image">
              <img :src="event.image" :alt="event.title" />
            </div>
            <div class="event-tags">
              <span v-for="tag in event.tags" :key="tag" class="tag">{{ tag }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const timelineEvents = ref([
  {
    id: 1,
    year: '前202年',
    title: '豫章郡设立',
    description: '汉高祖刘邦设立豫章郡，南昌成为郡治所在地，开始了2000多年的政治文化中心地位。',
    tags: ['古代', '政治'],
    image: 'data:image/jpeg;base64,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'
  },
  {
    id: 2,
    year: '653年',
    title: '滕王阁建成',
    description: '唐朝滕王李元婴任洪州都督时建造，后因王勃的《滕王阁序》而名扬天下，成为江南三大名楼之一。',
    tags: ['文化', '建筑'],
    image: 'data:image/jpeg;base64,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'
  },
  {
    id: 3,
    title: '明朝府治',
    year: '1368年',
    description: '明朝建立后，南昌成为江西承宣布政使司驻地，政治地位进一步巩固，商业文化繁荣发展。',
    tags: ['政治', '经济'],
    image: 'https://img0.baidu.com/it/u=231976733,893165318&fm=253&fmt=auto&app=120&f=JPEG?w=522&h=500'
  },
  {
    id: 4,
    year: '1927年',
    title: '八一起义',
    description: '8月1日，中国共产党在南昌发动武装起义，标志着中国共产党独立领导武装斗争的开始，南昌因此被誉为"英雄城"。',
    tags: ['革命', '红色'],
    image: 'https://img0.baidu.com/it/u=1501591283,3211012065&fm=253&fmt=auto&app=138&f=JPEG?w=713&h=500'
  },
  {
    id: 5,
    year: '1949年',
    title: '新中国成立',
    description: '中华人民共和国成立，南昌成为江西省省会，开始了新的历史发展阶段。',
    tags: ['现代', '政治'],
    image: 'https://img1.baidu.com/it/u=2513659059,455889133&fm=253&fmt=auto&app=138&f=JPEG?w=627&h=415'
  },
  {
    id: 6,
    year: '1999年',
    title: '南昌之星建成',
    description: '世界第三高摩天轮建成，成为南昌新的地标建筑，象征着城市的现代化发展。',
    tags: ['现代', '建筑'],
    image: 'https://img2.baidu.com/it/u=2703240121,1631797377&fm=253&fmt=auto&app=138&f=JPEG?w=500&h=500'
  }
])
</script>

<style scoped>
.history-container {
  padding: 20px;
  max-width: 1000px;
  margin: 0 auto;
}

.page-header {
  text-align: center;
  margin-bottom: 50px;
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

.timeline-container {
  position: relative;
  padding: 20px 0;
}

.timeline-line {
  position: absolute;
  left: 50%;
  top: 0;
  bottom: 0;
  width: 4px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  transform: translateX(-50%);
}

.timeline-item {
  position: relative;
  margin-bottom: 60px;
}

.timeline-marker {
  position: absolute;
  left: 50%;
  top: 30px;
  width: 20px;
  height: 20px;
  background: white;
  border: 4px solid #667eea;
  border-radius: 50%;
  transform: translateX(-50%);
  z-index: 2;
}

.timeline-content {
  width: 45%;
}

.timeline-left {
  margin-right: 55%;
  text-align: right;
}

.timeline-right {
  margin-left: 55%;
  text-align: left;
}

.event-card {
  background: white;
  border-radius: 15px;
  padding: 25px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.08);
  position: relative;
  transition: all 0.3s ease;
}

.event-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.15);
}

.timeline-left .event-card::after {
  content: '';
  position: absolute;
  right: -10px;
  top: 20px;
  border: 10px solid transparent;
  border-left-color: white;
}

.timeline-right .event-card::after {
  content: '';
  position: absolute;
  left: -10px;
  top: 20px;
  border: 10px solid transparent;
  border-right-color: white;
}

.event-year {
  font-size: 24px;
  font-weight: 700;
  color: #667eea;
  margin-bottom: 10px;
}

.event-title {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin: 0 0 15px 0;
}

.event-description {
  color: #666;
  line-height: 1.6;
  margin: 0 0 15px 0;
}

.event-image {
  margin: 15px 0;
  border-radius: 10px;
  overflow: hidden;
}

.event-image img {
  width: 100%;
  height: 150px;
  object-fit: cover;
}

.event-tags {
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

@media (max-width: 768px) {
  .history-container {
    padding: 15px;
  }
  
  .page-title {
    font-size: 28px;
  }
  
  .timeline-line {
    left: 30px;
  }
  
  .timeline-marker {
    left: 30px;
  }
  
  .timeline-content {
    width: auto;
    margin-left: 60px !important;
    margin-right: 0 !important;
    text-align: left !important;
  }
  
  .timeline-left .event-card::after,
  .timeline-right .event-card::after {
    left: -10px;
    border: 10px solid transparent;
    border-right-color: white;
    border-left: none;
  }
}

@media (max-width: 480px) {
  .timeline-content {
    margin-left: 50px !important;
  }
  
  .event-card {
    padding: 20px;
  }
  
  .event-year {
    font-size: 20px;
  }
  
  .event-title {
    font-size: 18px;
  }
}
</style>
