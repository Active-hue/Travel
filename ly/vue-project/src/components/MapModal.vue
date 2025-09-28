<template>
  <div v-if="isVisible" class="map-modal-overlay" @click="closeModal">
    <div class="map-modal" @click.stop>
      <div class="modal-header">
        <h3 class="modal-title">{{ attraction?.name }} - 位置地图</h3>
        <button class="close-btn" @click="closeModal">
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </button>
      </div>
      
      <div class="modal-body">
        <div class="attraction-info">
          <div class="info-item">
            <svg class="info-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22S19 14.25 19 9C19 5.13 15.87 2 12 2ZM12 11.5C10.62 11.5 9.5 10.38 9.5 9S10.62 6.5 12 6.5S14.5 7.62 14.5 9S13.38 11.5 12 11.5Z" fill="currentColor"/>
            </svg>
            <span>{{ attraction?.location }}</span>
          </div>
          <div class="info-item">
            <svg class="info-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2C6.48 2 2 6.48 2 12S6.48 22 12 22S22 17.52 22 12S17.52 2 12 2ZM13 17H11V15H13V17ZM13 13H11V7H13V13Z" fill="currentColor"/>
            </svg>
            <span>{{ attraction?.ticket }}</span>
          </div>
          <div class="info-item">
            <svg class="info-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9V7L15 1H9V3H15L21 9ZM3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V11H3V5Z" fill="currentColor"/>
            </svg>
            <span>{{ attraction?.hours }}</span>
          </div>
        </div>
        
        <div class="map-container">
          <iframe 
            v-if="osmUrl"
            :src="osmUrl" 
            class="map-iframe"
            frameborder="0"
            scrolling="no"
            marginheight="0"
            marginwidth="0"
            title="景点位置地图"
          ></iframe>
          <div v-else class="map-placeholder">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22S19 14.25 19 9C19 5.13 15.87 2 12 2ZM12 11.5C10.62 11.5 9.5 10.38 9.5 9S10.62 6.5 12 6.5S14.5 7.62 14.5 9S13.38 11.5 12 11.5Z" fill="#667eea"/>
            </svg>
            <p>地图加载中...</p>
          </div>
        </div>
        
        <div class="map-actions">
          <button class="btn-primary" @click="openInMaps">在Google地图中打开</button>
          <button class="btn-secondary" @click="getDirections">获取路线</button>
          <button class="btn-tertiary" @click="openBaiduMaps">百度地图</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  isVisible: Boolean,
  attraction: Object
})

const emit = defineEmits(['close'])

const closeModal = () => {
  emit('close')
}

// 计算Google Maps嵌入URL
const mapUrl = computed(() => {
  if (!props.attraction?.coordinates) return ''
  const [lng, lat] = props.attraction.coordinates
  return `https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dUWTgEiPi-RpzN&q=${lat},${lng}&zoom=15&maptype=roadmap`
})

// 备用方案：使用OpenStreetMap
const osmUrl = computed(() => {
  if (!props.attraction?.coordinates) return ''
  const [lng, lat] = props.attraction.coordinates
  return `https://www.openstreetmap.org/export/embed.html?bbox=${lng-0.01},${lat-0.01},${lng+0.01},${lat+0.01}&layer=mapnik&marker=${lat},${lng}`
})

const openInMaps = () => {
  if (!props.attraction?.coordinates) return
  const [lng, lat] = props.attraction.coordinates
  const url = `https://www.google.com/maps?q=${lat},${lng}`
  window.open(url, '_blank')
}

const getDirections = () => {
  if (!props.attraction?.coordinates) return
  const [lng, lat] = props.attraction.coordinates
  const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
  window.open(url, '_blank')
}

const openBaiduMaps = () => {
  if (!props.attraction?.coordinates) return
  const [lng, lat] = props.attraction.coordinates
  const url = `https://map.baidu.com/?qt=s&wd=${props.attraction.name}&c=nanchang`
  window.open(url, '_blank')
}
</script>

<style scoped>
.map-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.map-modal {
  background: white;
  border-radius: 15px;
  width: 100%;
  max-width: 800px;
  max-height: 90vh;
  overflow: hidden;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.25);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 25px;
  border-bottom: 1px solid #eee;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.modal-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  padding: 5px;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.close-btn svg {
  width: 16px;
  height: 16px;
}

.modal-body {
  padding: 25px;
}

.attraction-info {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
  margin-bottom: 20px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 10px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #555;
}

.info-icon {
  width: 16px;
  height: 16px;
  color: #667eea;
  flex-shrink: 0;
}

.map-container {
  width: 100%;
  height: 400px;
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 20px;
  border: 2px solid #eee;
  position: relative;
  background: #f5f5f5;
}

.map-iframe {
  width: 100%;
  height: 100%;
  border: none;
}

.map-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #666;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.map-placeholder svg {
  width: 60px;
  height: 60px;
  margin-bottom: 10px;
  opacity: 0.7;
}

.map-placeholder p {
  margin: 0;
  font-size: 16px;
}

.map-actions {
  display: flex;
  gap: 10px;
}

.btn-primary, .btn-secondary, .btn-tertiary {
  flex: 1;
  padding: 12px 16px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

.btn-secondary {
  background: transparent;
  color: #667eea;
  border: 2px solid #667eea;
}

.btn-secondary:hover {
  background: #667eea;
  color: white;
}

.btn-tertiary {
  background: transparent;
  color: #f39c12;
  border: 2px solid #f39c12;
}

.btn-tertiary:hover {
  background: #f39c12;
  color: white;
}

@media (max-width: 768px) {
  .map-modal {
    margin: 10px;
    max-height: 95vh;
  }
  
  .modal-header {
    padding: 15px 20px;
  }
  
  .modal-body {
    padding: 20px;
  }
  
  .attraction-info {
    grid-template-columns: 1fr;
    gap: 10px;
  }
  
  .map-container {
    height: 300px;
  }
  
  .map-actions {
    flex-direction: column;
    gap: 8px;
  }
}

</style>
