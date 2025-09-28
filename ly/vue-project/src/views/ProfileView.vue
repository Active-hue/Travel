<template>
  <div class="profile-container">
    <div class="page-header">
      <h1 class="page-title">个人中心</h1>
      <p class="page-subtitle">管理您的收藏和游记</p>
    </div>

    <!-- 用户信息卡片 -->
    <div class="user-card">
      <div class="user-avatar">
        <img v-if="userInfo.avatar" :src="userInfo.avatar" alt="" class="avatar-image" />
        <svg v-else viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M20 21C20 19.6044 20 18.9067 19.8278 18.3389C19.44 17.0605 18.4395 16.06 17.1611 15.6722C16.5933 15.5 15.8956 15.5 14.5 15.5H9.5C8.10444 15.5 7.40665 15.5 6.83886 15.6722C5.56045 16.06 4.56004 17.0605 4.17224 18.3389C4 18.9067 4 19.6044 4 21M16.5 7.5C16.5 10.5376 14.0376 13 11 13C7.96243 13 5.5 10.5376 5.5 7.5C5.5 4.46243 7.96243 2 11 2C14.0376 2 16.5 4.46243 16.5 7.5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <div class="user-info">
        <div class="user-header">
          <div class="user-name-section">
            <h2 class="user-name">{{ userInfo.username }}</h2>
            <p class="user-status">{{ userInfo.bio || '旅游爱好者' }}</p>
          </div>
          <button class="edit-profile-btn" @click="editForm = { ...userInfo, avatar: userInfo.avatar || '' }; accountForm.username = userInfo.username; showEditProfile = true">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13M18.5 2.50023C18.8978 2.1024 19.4374 1.87891 20 1.87891C20.5626 1.87891 21.1022 2.1024 21.5 2.50023C21.8978 2.89805 22.1213 3.43762 22.1213 4.00023C22.1213 4.56284 21.8978 5.1024 21.5 5.50023L12 15.0002L8 16.0002L9 12.0002L18.5 2.50023Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            编辑资料
          </button>
        </div>
        <div class="user-details">
          <div class="detail-item">
            <span class="detail-label">📧 邮箱：</span>
            <span class="detail-value">{{ userInfo.email || '未设置' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">📱 手机：</span>
            <span class="detail-value">{{ userInfo.phone || '未设置' }}</span>
          </div>
        </div>
        <div class="user-stats">
          <div class="stat">
            <span class="stat-number">{{ favorites.length }}</span>
            <span class="stat-label">收藏景点</span>
          </div>
          <div class="stat">
            <span class="stat-number">{{ travelLogs.length }}</span>
            <span class="stat-label">游记</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 功能选项卡 -->
    <div class="tabs-container">
      <div class="tabs">
        <button 
          class="tab-btn" 
          :class="{ active: activeTab === 'favorites' }"
          @click="activeTab = 'favorites'"
        >
          我的收藏
        </button>
        <button 
          class="tab-btn" 
          :class="{ active: activeTab === 'logs' }"
          @click="activeTab = 'logs'"
        >
          我的游记
        </button>
      </div>

      <!-- 收藏列表 -->
      <div v-if="activeTab === 'favorites'" class="tab-content">
        <!-- 调试按钮 -->
        <div style="margin-bottom: 15px; text-align: center;">
          <button class="btn-secondary" @click="loadFavorites()" style="margin-right: 10px;">🔄 手动刷新收藏</button>
          <button class="btn-secondary" @click="testAPI()">🧪 测试API</button>
        </div>
        
        <div v-if="favorites.length === 0" class="empty-state">
          <div class="empty-icon">📍</div>
          <p>还没有收藏任何景点</p>
          <button class="btn-primary" @click="$router.push('/attractions')">去发现景点</button>
        </div>
        
        <div v-else class="favorites-grid">
          <div v-for="item in favorites" :key="item.id" class="favorite-card">
            <img :src="item.image" :alt="item.name" class="card-image" />
            <div class="card-badge">{{ item.category }}</div>
            <div class="card-content">
              <div class="card-header">
                <h3 class="card-title">{{ item.name }}</h3>
                <button class="favorite-btn active" @click="removeFavorite(item.id)" title="取消收藏">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                  </svg>
                </button>
              </div>
              <p class="card-location">📍 {{ item.location }}</p>
              <div class="card-meta">
                <span class="card-rating">⭐ {{ item.rating }}</span>
                <span class="card-ticket">{{ item.ticket }}</span>
              </div>
              <p class="card-time">收藏时间: {{ item.favoriteTime }}</p>
              <div class="card-actions">
                <button class="btn-view" @click="$router.push('/attractions')">查看详情</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 游记列表 -->
      <div v-if="activeTab === 'logs'" class="tab-content">
        <div class="logs-header">
          <button class="btn-primary" @click="showLogEditor = true">写游记</button>
        </div>

        <div v-if="travelLogs.length === 0" class="empty-state">
          <div class="empty-icon">✍️</div>
          <p>还没有写过游记</p>
          <button class="btn-primary" @click="showLogEditor = true">写第一篇游记</button>
        </div>

        <div v-else class="logs-list">
          <div v-for="log in travelLogs" :key="log.id" class="log-card">
            <h3 class="log-title">{{ log.title }}</h3>
            <div class="log-meta">
              <span class="log-date">{{ log.date }}</span>
              <span class="log-location">{{ log.location }}</span>
            </div>
            <p class="log-excerpt">{{ log.excerpt }}</p>
            <div class="log-actions">
              <button class="btn-secondary" @click="editLog(log)">编辑</button>
              <button class="btn-danger" @click="deleteLog(log.id)">删除</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 游记编辑器 -->
    <div v-if="showLogEditor" class="modal-overlay" @click="closeLogEditor">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>{{ editingLog ? '编辑游记' : '写游记' }}</h3>
          <button class="close-btn" @click="closeLogEditor">×</button>
        </div>
        <div class="modal-body">
          <input v-model="logForm.title" type="text" placeholder="游记标题" class="form-input" />
          <input v-model="logForm.location" type="text" placeholder="旅游地点" class="form-input" />
          <textarea v-model="logForm.content" placeholder="分享您的旅游体验..." class="form-textarea"></textarea>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="closeLogEditor">取消</button>
          <button class="btn-primary" @click="saveLog">保存</button>
        </div>
      </div>
    </div>

    <!-- 编辑用户信息模态框 -->
    <div v-if="showEditProfile" class="modal-overlay" @click="closeEditProfile">
      <div class="modal-content edit-profile-modal" @click.stop>
        <div class="modal-header">
          <h3>
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 21C20 19.6044 20 18.9067 19.8278 18.3389C19.44 17.0605 18.4395 16.06 17.1611 15.6722C16.5933 15.5 15.8956 15.5 14.5 15.5H9.5C8.10444 15.5 7.40665 15.5 6.83886 15.6722C5.56045 16.06 4.56004 17.0605 4.17224 18.3389C4 18.9067 4 19.6044 4 21M16.5 7.5C16.5 10.5376 14.0376 13 11 13C7.96243 13 5.5 10.5376 5.5 7.5C5.5 4.46243 7.96243 2 11 2C14.0376 2 16.5 4.46243 16.5 7.5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            个人设置
          </h3>
          <button class="close-btn" @click="closeEditProfile">×</button>
        </div>
        
        <!-- 设置选项卡 -->
        <div class="settings-tabs">
          <button 
            class="settings-tab-btn" 
            :class="{ active: activeSettingsTab === 'profile' }"
            @click="activeSettingsTab = 'profile'"
          >
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 21C20 19.6044 20 18.9067 19.8278 18.3389C19.44 17.0605 18.4395 16.06 17.1611 15.6722C16.5933 15.5 15.8956 15.5 14.5 15.5H9.5C8.10444 15.5 7.40665 15.5 6.83886 15.6722C5.56045 16.06 4.56004 17.0605 4.17224 18.3389C4 18.9067 4 19.6044 4 21M16.5 7.5C16.5 10.5376 14.0376 13 11 13C7.96243 13 5.5 10.5376 5.5 7.5C5.5 4.46243 7.96243 2 11 2C14.0376 2 16.5 4.46243 16.5 7.5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            个人资料
          </button>
          <button 
            class="settings-tab-btn" 
            :class="{ active: activeSettingsTab === 'account' }"
            @click="activeSettingsTab = 'account'"
          >
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M19.4 15C19.2669 15.3016 19.2272 15.6362 19.286 15.9606C19.3448 16.285 19.4995 16.5842 19.73 16.82L19.79 16.88C19.976 17.0657 20.1235 17.2863 20.2241 17.5291C20.3248 17.7719 20.3766 18.0322 20.3766 18.295C20.3766 18.5578 20.3248 18.8181 20.2241 19.0609C20.1235 19.3037 19.976 19.5243 19.79 19.71C19.6043 19.896 19.3837 20.0435 19.1409 20.1441C18.8981 20.2448 18.6378 20.2966 18.375 20.2966C18.1122 20.2966 17.8519 20.2448 17.6091 20.1441C17.3663 20.0435 17.1457 19.896 16.96 19.71L16.9 19.65C16.6642 19.4195 16.365 19.2648 16.0406 19.206C15.7162 19.1472 15.3816 19.1869 15.08 19.32C14.7842 19.4468 14.532 19.6572 14.3543 19.9255C14.1766 20.1938 14.0813 20.5082 14.08 20.83V21C14.08 21.5304 13.8693 22.0391 13.4942 22.4142C13.1191 22.7893 12.6104 23 12.08 23C11.5496 23 11.0409 22.7893 10.6658 22.4142C10.2907 22.0391 10.08 21.5304 10.08 21V20.91C10.0723 20.579 9.96512 20.2579 9.77251 19.9887C9.5799 19.7194 9.31074 19.5143 9 19.4C8.69838 19.2669 8.36381 19.2272 8.03941 19.286C7.71502 19.3448 7.41583 19.4995 7.18 19.73L7.12 19.79C6.93425 19.976 6.71368 20.1235 6.47088 20.2241C6.22808 20.3248 5.96783 20.3766 5.705 20.3766C5.44217 20.3766 5.18192 20.3248 4.93912 20.2241C4.69632 20.1235 4.47575 19.976 4.29 19.79C4.10405 19.6043 3.95653 19.3837 3.85588 19.1409C3.75523 18.8981 3.70343 18.6378 3.70343 18.375C3.70343 18.1122 3.75523 17.8519 3.85588 17.6091C3.95653 17.3663 4.10405 17.1457 4.29 16.96L4.35 16.9C4.58054 16.6642 4.73519 16.365 4.794 16.0406C4.85282 15.7162 4.81312 15.3816 4.68 15.08C4.55324 14.7842 4.34276 14.532 4.07447 14.3543C3.80618 14.1766 3.49179 14.0813 3.17 14.08H3C2.46957 14.08 1.96086 13.8693 1.58579 13.4942C1.21071 13.1191 1 12.6104 1 12.08C1 11.5496 1.21071 11.0409 1.58579 10.6658C1.96086 10.2907 2.46957 10.08 3 10.08H3.09C3.42099 10.0723 3.742 9.96512 4.01127 9.77251C4.28055 9.5799 4.48571 9.31074 4.6 9C4.73312 8.69838 4.77282 8.36381 4.714 8.03941C4.65519 7.71502 4.50054 7.41583 4.27 7.18L4.21 7.12C4.02405 6.93425 3.87653 6.71368 3.77588 6.47088C3.67523 6.22808 3.62343 5.96783 3.62343 5.705C3.62343 5.44217 3.67523 5.18192 3.77588 4.93912C3.87653 4.69632 4.02405 4.47575 4.21 4.29C4.39575 4.10405 4.61632 3.95653 4.85912 3.85588C5.10192 3.75523 5.36217 3.70343 5.625 3.70343C5.88783 3.70343 6.14808 3.75523 6.39088 3.85588C6.63368 3.95653 6.85425 4.10405 7.04 4.29L7.1 4.35C7.33583 4.58054 7.63502 4.73519 7.95941 4.794C8.28381 4.85282 8.61838 4.81312 8.92 4.68H9C9.29577 4.55324 9.54802 4.34276 9.72569 4.07447C9.90337 3.80618 9.99872 3.49179 10 3.17V3C10 2.46957 10.2107 1.96086 10.5858 1.58579C10.9609 1.21071 11.4696 1 12 1C12.5304 1 13.0391 1.21071 13.4142 1.58579C13.7893 1.96086 14 2.46957 14 3V3.09C14.0013 3.41179 14.0966 3.72618 14.2743 3.99447C14.452 4.26276 14.7042 4.47324 15 4.6C15.3016 4.73312 15.6362 4.77282 15.9606 4.714C16.285 4.65519 16.5842 4.50054 16.82 4.27L16.88 4.21C17.0657 4.02405 17.2863 3.87653 17.5291 3.77588C17.7719 3.67523 18.0322 3.62343 18.295 3.62343C18.5578 3.62343 18.8181 3.67523 19.0609 3.77588C19.3037 3.87653 19.5243 4.02405 19.71 4.21C19.896 4.39575 20.0435 4.61632 20.1441 4.85912C20.2448 5.10192 20.2966 5.36217 20.2966 5.625C20.2966 5.88783 20.2448 6.14808 20.1441 6.39088C20.0435 6.63368 19.896 6.85425 19.71 7.04L19.65 7.1C19.4195 7.33583 19.2648 7.63502 19.206 7.95941C19.1472 8.28381 19.1869 8.61838 19.32 8.92V9C19.4468 9.29577 19.6572 9.54802 19.9255 9.72569C20.1938 9.90337 20.5082 9.99872 20.83 10H21C21.5304 10 22.0391 10.2107 22.4142 10.5858C22.7893 10.9609 23 11.4696 23 12C23 12.5304 22.7893 13.0391 22.4142 13.4142C22.0391 13.7893 21.5304 14 21 14H20.91C20.5882 14.0013 20.2738 14.0966 20.0055 14.2743C19.7372 14.452 19.5268 14.7042 19.4 15Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            账户安全
          </button>
        </div>

        <div class="modal-body">
          <!-- 个人资料标签页 -->
          <div v-if="activeSettingsTab === 'profile'" class="settings-tab-content">
            <!-- 头像上传区域 -->
            <div class="avatar-upload-section">
              <div class="section-title">
                <h4>头像设置</h4>
                <p>上传个人头像，支持JPG、PNG格式，文件大小不超过2MB</p>
              </div>
              <div class="avatar-upload-container">
                <div class="avatar-preview">
                  <img v-if="editForm.avatar" :src="editForm.avatar" alt="" class="preview-image" />
                  <div v-else class="preview-placeholder"> 
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M20 21C20 19.6044 20 18.9067 19.8278 18.3389C19.44 17.0605 18.4395 16.06 17.1611 15.6722C16.5933 15.5 15.8956 15.5 14.5 15.5H9.5C8.10444 15.5 7.40665 15.5 6.83886 15.6722C5.56045 16.06 4.56004 17.0605 4.17224 18.3389C4 18.9067 4 19.6044 4 21M16.5 7.5C16.5 10.5376 14.0376 13 11 13C7.96243 13 5.5 10.5376 5.5 7.5C5.5 4.46243 7.96243 2 11 2C14.0376 2 16.5 4.46243 16.5 7.5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                  </div>
                </div>
                <div class="upload-controls">
                  <button class="upload-btn" @click="$refs.avatarInput.click()">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15M17 8L12 3M12 3L7 8M12 3V15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    上传头像
                  </button>
                  <button v-if="editForm.avatar" class="remove-btn" @click="editForm.avatar = ''">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M3 6H5H21M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6H19Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    移除头像
                  </button>
                  <input ref="avatarInput" type="file" accept="image/*" @change="handleAvatarUpload" style="display: none" />
                </div>
              </div>
            </div>

            <!-- 基本信息表单 -->
            <div class="form-section">
              <div class="section-title">
                <h4>基本信息</h4>
                <p>完善您的个人信息，让其他用户更好地了解您</p>
              </div>
              <div class="form-grid">
                <div class="form-group">
                  <label class="form-label">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M20 21C20 19.6044 20 18.9067 19.8278 18.3389C19.44 17.0605 18.4395 16.06 17.1611 15.6722C16.5933 15.5 15.8956 15.5 14.5 15.5H9.5C8.10444 15.5 7.40665 15.5 6.83886 15.6722C5.56045 16.06 4.56004 17.0605 4.17224 18.3389C4 18.9067 4 19.6044 4 21M16.5 7.5C16.5 10.5376 14.0376 13 11 13C7.96243 13 5.5 10.5376 5.5 7.5C5.5 4.46243 7.96243 2 11 2C14.0376 2 16.5 4.46243 16.5 7.5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    昵称
                  </label>
                  <input v-model="editForm.username" type="text" placeholder="请输入昵称" class="form-input" />
                </div>
                
                <div class="form-group">
                  <label class="form-label">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M8 12H16M8 8H16M6 20H18C19.1046 20 20 19.1046 20 18V6C20 4.89543 19.1046 4 18 4H6C4.89543 4 4 4.89543 4 6V18C4 19.1046 4.89543 20 6 20Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    个人简介
                  </label>
                  <textarea v-model="editForm.bio" placeholder="请输入个人简介" class="form-textarea" rows="3"></textarea>
                </div>
                
                <div class="form-group">
                  <label class="form-label">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                      <path d="M22 6L12 13L2 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    邮箱地址
                  </label>
                  <input v-model="editForm.email" type="email" placeholder="请输入邮箱地址" class="form-input" />
                </div>
                
                <div class="form-group">
                  <label class="form-label">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22 16.92V19.92C22.0011 20.1985 21.9441 20.4742 21.8325 20.7293C21.7209 20.9845 21.5573 21.2136 21.3521 21.4019C21.1468 21.5901 20.9046 21.7335 20.6407 21.8227C20.3769 21.9119 20.0974 21.9451 19.82 21.92C16.7428 21.5856 13.787 20.5341 11.19 18.85C8.77382 17.3147 6.72533 15.2662 5.18999 12.85C3.49997 10.2412 2.44824 7.27099 2.11999 4.18C2.095 3.90347 2.12787 3.62476 2.21649 3.36162C2.30512 3.09849 2.44756 2.85669 2.63476 2.65162C2.82196 2.44655 3.0498 2.28271 3.30379 2.17052C3.55777 2.05833 3.83233 2.00026 4.10999 2H7.10999C7.59531 1.99522 8.06580 2.16708 8.43376 2.48353C8.80172 2.79999 9.04207 3.23945 9.10999 3.72C9.23662 4.68007 9.47144 5.62273 9.80999 6.53C9.94454 6.88792 9.97366 7.27691 9.8939 7.65088C9.81415 8.02485 9.62886 8.36811 9.35999 8.64L8.08999 9.91C9.51355 12.4135 11.5865 14.4864 14.09 15.91L15.36 14.64C15.6319 14.3711 15.9751 14.1858 16.3491 14.1061C16.7231 14.0263 17.1121 14.0555 17.47 14.19C18.3773 14.5286 19.3199 14.7634 20.28 14.89C20.7658 14.9585 21.2094 15.2032 21.5265 15.5775C21.8437 15.9518 22.0122 16.4296 22 16.92Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    手机号码
                  </label>
                  <input v-model="editForm.phone" type="tel" placeholder="请输入手机号码" class="form-input" />
                </div>
              </div>
            </div>
          </div>

          <!-- 账户安全标签页 -->
          <div v-if="activeSettingsTab === 'account'" class="settings-tab-content">
            <div class="form-section">
              <div class="section-title">
                <h4>登录信息</h4>
                <p>管理您的登录凭据和账户安全设置</p>
              </div>
              <div class="form-grid">
                <div class="form-group">
                  <label class="form-label">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M20 21C20 19.6044 20 18.9067 19.8278 18.3389C19.44 17.0605 18.4395 16.06 17.1611 15.6722C16.5933 15.5 15.8956 15.5 14.5 15.5H9.5C8.10444 15.5 7.40665 15.5 6.83886 15.6722C5.56045 16.06 4.56004 17.0605 4.17224 18.3389C4 18.9067 4 19.6044 4 21M16.5 7.5C16.5 10.5376 14.0376 13 11 13C7.96243 13 5.5 10.5376 5.5 7.5C5.5 4.46243 7.96243 2 11 2C14.0376 2 16.5 4.46243 16.5 7.5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    用户名
                  </label>
                  <input v-model="accountForm.username" type="text" placeholder="请输入用户名" class="form-input" />
                  <p class="form-hint">用户名用于登录，建议使用字母、数字组合</p>
                </div>
              </div>
            </div>

            <div class="form-section">
              <div class="section-title">
                <h4>密码修改</h4>
                <p>定期更新密码以确保账户安全</p>
              </div>
              <div class="form-grid">
                <div class="form-group">
                  <label class="form-label">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M16 12C16 14.2091 14.2091 16 12 16C9.79086 16 8 14.2091 8 12C8 9.79086 9.79086 8 12 8C14.2091 8 16 9.79086 16 12Z" stroke="currentColor" stroke-width="2"/>
                      <path d="M21 12C19.2778 16.1111 16 18 12 18C8 18 4.72222 16.1111 3 12C4.72222 7.88889 8 6 12 6C16 6 19.2778 7.88889 21 12Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    当前密码
                  </label>
                  <div class="password-input-group">
                    <input 
                      v-model="accountForm.currentPassword" 
                      :type="showCurrentPassword ? 'text' : 'password'" 
                      placeholder="请输入当前密码" 
                      class="form-input" 
                    />
                    <button 
                      type="button" 
                      class="password-toggle-btn" 
                      @click="showCurrentPassword = !showCurrentPassword"
                    >
                      <svg v-if="showCurrentPassword" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M14.12 14.12C13.8454 14.4148 13.5141 14.6512 13.1462 14.8151C12.7782 14.9791 12.3809 15.0673 11.9781 15.0744C11.5753 15.0815 11.1749 15.0074 10.8016 14.8565C10.4283 14.7056 10.0887 14.4811 9.80385 14.1962C9.51900 13.9113 9.29449 13.5717 9.14359 13.1984C8.99269 12.8251 8.91856 12.4247 8.92565 12.0219C8.93274 11.6191 9.02091 11.2218 9.18488 10.8538C9.34884 10.4859 9.58525 10.1546 9.88 9.88M17.94 17.94C16.2306 19.243 14.1491 19.9649 12 20C8 20 4.72222 18.1111 3 14C3.87845 12.1113 5.30377 10.4895 7.10 9.34M21 14C20.6815 14.5717 20.3089 15.1087 19.8883 15.6043M12 8C13.3874 8 14.7177 8.44866 15.7779 9.27007C16.8381 10.0915 17.5648 11.2319 17.83 12.5M3 3L21 21M12 8V6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                      </svg>
                      <svg v-else viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M1 12S5 4 12 4S23 12 23 12S19 20 12 20S1 12 1 12Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/>
                      </svg>
                    </button>
                  </div>
                </div>
                
                <div class="form-group">
                  <label class="form-label">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M16 21V19C16 17.9391 15.5786 16.9217 14.8284 16.1716C14.0783 15.4214 13.0609 15 12 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89318 18.7122 8.75608 18.1676 9.45769C17.623 10.1593 16.8604 10.6597 16 10.88" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    新密码
                  </label>
                  <div class="password-input-group">
                    <input 
                      v-model="accountForm.newPassword" 
                      :type="showNewPassword ? 'text' : 'password'" 
                      placeholder="请输入新密码" 
                      class="form-input" 
                    />
                    <button 
                      type="button" 
                      class="password-toggle-btn" 
                      @click="showNewPassword = !showNewPassword"
                    >
                      <svg v-if="showNewPassword" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M14.12 14.12C13.8454 14.4148 13.5141 14.6512 13.1462 14.8151C12.7782 14.9791 12.3809 15.0673 11.9781 15.0744C11.5753 15.0815 11.1749 15.0074 10.8016 14.8565C10.4283 14.7056 10.0887 14.4811 9.80385 14.1962C9.51900 13.9113 9.29449 13.5717 9.14359 13.1984C8.99269 12.8251 8.91856 12.4247 8.92565 12.0219C8.93274 11.6191 9.02091 11.2218 9.18488 10.8538C9.34884 10.4859 9.58525 10.1546 9.88 9.88M17.94 17.94C16.2306 19.243 14.1491 19.9649 12 20C8 20 4.72222 18.1111 3 14C3.87845 12.1113 5.30377 10.4895 7.10 9.34M21 14C20.6815 14.5717 20.3089 15.1087 19.8883 15.6043M12 8C13.3874 8 14.7177 8.44866 15.7779 9.27007C16.8381 10.0915 17.5648 11.2319 17.83 12.5M3 3L21 21M12 8V6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                      </svg>
                      <svg v-else viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M1 12S5 4 12 4S23 12 23 12S19 20 12 20S1 12 1 12Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/>
                      </svg>
                    </button>
                  </div>
                  <div class="password-strength">
                    <div class="strength-bar">
                      <div class="strength-fill" :class="passwordStrength.class" :style="`width: ${passwordStrength.percentage}%`"></div>
                    </div>
                    <span class="strength-text">{{ passwordStrength.text }}</span>
                  </div>
                </div>
                
                <div class="form-group">
                  <label class="form-label">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    确认新密码
                  </label>
                  <div class="password-input-group">
                    <input 
                      v-model="accountForm.confirmPassword" 
                      :type="showConfirmPassword ? 'text' : 'password'" 
                      placeholder="请再次输入新密码" 
                      class="form-input" 
                    />
                    <button 
                      type="button" 
                      class="password-toggle-btn" 
                      @click="showConfirmPassword = !showConfirmPassword"
                    >
                      <svg v-if="showConfirmPassword" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M14.12 14.12C13.8454 14.4148 13.5141 14.6512 13.1462 14.8151C12.7782 14.9791 12.3809 15.0673 11.9781 15.0744C11.5753 15.0815 11.1749 15.0074 10.8016 14.8565C10.4283 14.7056 10.0887 14.4811 9.80385 14.1962C9.51900 13.9113 9.29449 13.5717 9.14359 13.1984C8.99269 12.8251 8.91856 12.4247 8.92565 12.0219C8.93274 11.6191 9.02091 11.2218 9.18488 10.8538C9.34884 10.4859 9.58525 10.1546 9.88 9.88M17.94 17.94C16.2306 19.243 14.1491 19.9649 12 20C8 20 4.72222 18.1111 3 14C3.87845 12.1113 5.30377 10.4895 7.10 9.34M21 14C20.6815 14.5717 20.3089 15.1087 19.8883 15.6043M12 8C13.3874 8 14.7177 8.44866 15.7779 9.27007C16.8381 10.0915 17.5648 11.2319 17.83 12.5M3 3L21 21M12 8V6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                      </svg>
                      <svg v-else viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M1 12S5 4 12 4S23 12 23 12S19 20 12 20S1 12 1 12Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/>
                      </svg>
                    </button>
                  </div>
                  <p v-if="accountForm.newPassword && accountForm.confirmPassword && accountForm.newPassword !== accountForm.confirmPassword" class="form-error">
                    两次输入的密码不一致
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn-secondary" @click="closeEditProfile">取消</button>
          <button class="btn-primary" @click="handleSave" :disabled="!canSave">
            {{ activeSettingsTab === 'profile' ? '保存资料' : '保存设置' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, onUnmounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { userApi, favoriteApi } from '../api/index.js'

const router = useRouter()
const route = useRoute()
const username = ref('')
const activeTab = ref('favorites')
const showLogEditor = ref(false)
const editingLog = ref(null)
const showEditProfile = ref(false)
const activeSettingsTab = ref('profile')

// 用户信息状态
const userInfo = ref({
  username: 'admin',
  email: '',
  phone: '',
  bio: '',
  avatar: ''
})

// 编辑表单状态
const editForm = ref({
  username: '',
  email: '',
  phone: '',
  bio: '',
  avatar: ''
})

// 账户设置表单状态
const accountForm = ref({
  username: '',
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 密码可见性状态
const showCurrentPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)

const logForm = ref({
  title: '',
  location: '',
  content: ''
})

const favorites = ref([])

const travelLogs = ref([
  {
    id: 1,
    title: '南昌三日游',
    location: '南昌',
    date: '2024-01-15',
    excerpt: '这次南昌之行给我留下了深刻的印象，特别是滕王阁的壮美景色...',
    content: '详细的游记内容...'
  }
])


// 加载收藏数据
const loadFavorites = async () => {
  try {
    const token = localStorage.getItem('token')
    if (token) {
      // 从API获取收藏数据（只获取景点类型的收藏）
      const response = await favoriteApi.getList({ targetType: 'attraction' })
      console.log('API收藏数据响应:', response)
      
      if (response.success && response.data && response.data.favorites) {
        favorites.value = response.data.favorites.map(fav => ({
          id: fav.target_id,
          name: fav.name,
          image: fav.image_url,
          location: fav.address || fav.location || '未知位置',
          rating: fav.rating || 0,
          category: fav.category || '景点',
          ticket: fav.ticket_price || '门票信息暂无',
          favoriteTime: new Date(fav.created_at).toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
          })
        }))
        
        console.log('处理后的收藏数据:', favorites.value)
        
        // 同步到localStorage（兼容性）
        localStorage.setItem('favoriteAttractions', JSON.stringify(favorites.value))
        return
      } else {
        console.log('API返回空数据或失败，收藏列表为空')
        favorites.value = []
        localStorage.removeItem('favoriteAttractions')
        return
      }
    }
    
    // 如果没有token，清空收藏数据
    favorites.value = []
    localStorage.removeItem('favoriteAttractions')
  } catch (error) {
    console.error('加载收藏数据失败:', error)
    
    // 如果API调用失败，也清空收藏数据（因为数据库已经重置为空）
    favorites.value = []
    localStorage.removeItem('favoriteAttractions')
  }
}

// 保存收藏数据
const saveFavorites = () => {
  localStorage.setItem('favoriteAttractions', JSON.stringify(favorites.value))
}

const removeFavorite = async (id) => {
  try {
    const token = localStorage.getItem('token')
    if (token) {
      console.log('正在取消收藏景点ID:', id)
      
      // 调用API取消收藏
      const response = await favoriteApi.removeByTarget('attraction', id)
      console.log('取消收藏API响应:', response)
      
      if (response.success) {
        // API调用成功，更新本地状态
        favorites.value = favorites.value.filter(item => item.id !== id)
        saveFavorites() // 同步到localStorage
        console.log('收藏已成功取消')
        return
      } else {
        console.error('API取消收藏失败:', response.message)
        alert(response.message || '取消收藏失败')
      }
    } else {
      console.error('用户未登录')
      alert('请先登录')
    }
  } catch (error) {
    console.error('取消收藏失败:', error)
    alert('取消收藏失败: ' + (error.message || '网络错误'))
  }
}

// 页面加载时读取数据
onMounted(() => {
  // 从localStorage读取用户名
  const userData = localStorage.getItem('user')
  if (userData) {
    const user = JSON.parse(userData)
    username.value = user.username || 'admin'
  } else {
    username.value = 'admin'
  }
  
  // 加载收藏数据
  loadFavorites()
})

const editLog = (log) => {
  editingLog.value = log
  logForm.value = { ...log }
  showLogEditor.value = true
}

const deleteLog = (id) => {
  if (confirm('确定要删除这篇游记吗？')) {
    travelLogs.value = travelLogs.value.filter(log => log.id !== id)
  }
}

const saveLog = () => {
  if (!logForm.value.title || !logForm.value.content) {
    alert('请填写完整信息')
    return
  }

  if (editingLog.value) {
    // 编辑现有游记
    const index = travelLogs.value.findIndex(log => log.id === editingLog.value.id)
    if (index !== -1) {
      travelLogs.value[index] = {
        ...travelLogs.value[index],
        ...logForm.value,
        excerpt: logForm.value.content.substring(0, 50) + '...'
      }
    }
  } else {
    // 新增游记
    const newLog = {
      id: Date.now(),
      ...logForm.value,
      date: new Date().toISOString().split('T')[0],
      excerpt: logForm.value.content.substring(0, 50) + '...'
    }
    travelLogs.value.unshift(newLog)
  }

  closeLogEditor()
}

const closeLogEditor = () => {
  showLogEditor.value = false
  editingLog.value = null
  logForm.value = { title: '', location: '', content: '' }
}

// 用户信息编辑相关函数（在模板中通过按钮点击触发）

const closeEditProfile = () => {
  showEditProfile.value = false
  activeSettingsTab.value = 'profile'
  // 重置表单
  editForm.value = {
    username: '',
    email: '',
    phone: '',
    bio: '',
    avatar: ''
  }
  accountForm.value = {
    username: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  }
  // 重置密码可见性
  showCurrentPassword.value = false
  showNewPassword.value = false
  showConfirmPassword.value = false
}

const handleAvatarUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      alert('请选择图片文件（JPG、PNG、GIF等格式）')
      return
    }
    
    // 验证文件大小 (限制为5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('图片文件大小不能超过5MB，请选择更小的图片')
      return
    }
    
    // 压缩并创建预览URL
    compressImage(file, (compressedDataUrl) => {
      editForm.value.avatar = compressedDataUrl
    })
  }
}

// 图片压缩函数
const compressImage = (file, callback) => {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  const img = new Image()
  
  img.onload = () => {
    // 设置压缩后的尺寸 (最大200x200)
    const maxWidth = 200
    const maxHeight = 200
    let { width, height } = img
    
    // 计算缩放比例
    if (width > height) {
      if (width > maxWidth) {
        height = (height * maxWidth) / width
        width = maxWidth
      }
    } else {
      if (height > maxHeight) {
        width = (width * maxHeight) / height
        height = maxHeight
      }
    }
    
    // 设置canvas尺寸
    canvas.width = width
    canvas.height = height
    
    // 绘制压缩后的图片
    ctx.drawImage(img, 0, 0, width, height)
    
    // 转换为base64 (压缩质量0.7)
    const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.7)
    callback(compressedDataUrl)
  }
  
  img.onerror = (error) => {
    console.error('图片加载失败:', error)
    alert('图片处理失败，请重试')
  }
  
  // 读取文件
  const reader = new FileReader()
  reader.onload = (e) => {
    img.src = e.target.result
  }
  reader.onerror = (error) => {
    console.error('读取图片文件失败:', error)
    alert('读取图片文件失败，请重试')
  }
  reader.readAsDataURL(file)
}

const validateForm = () => {
  if (!editForm.value.username.trim()) {
    alert('请输入用户名')
    return false
  }
  
  if (editForm.value.email && !isValidEmail(editForm.value.email)) {
    alert('请输入有效的邮箱地址')
    return false
  }
  
  if (editForm.value.phone && !isValidPhone(editForm.value.phone)) {
    alert('请输入有效的手机号码')
    return false
  }
  
  return true
}

const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

const isValidPhone = (phone) => {
  const phoneRegex = /^1[3-9]\d{9}$/
  return phoneRegex.test(phone)
}

// 处理保存操作
const handleSave = async () => {
  if (activeSettingsTab.value === 'profile') {
    await saveProfile()
  } else {
    await saveAccount()
  }
}

const saveProfile = async () => {
  if (!validateForm()) {
    return
  }
  
  try {
    // 调用后端API更新用户信息
    const response = await userApi.updateProfile({
      username: editForm.value.username,
      email: editForm.value.email || null,
      phone: editForm.value.phone || null,
      bio: editForm.value.bio || null,
      avatar: editForm.value.avatar || null  // 包含头像数据
    })
    
    if (response.success) {
      // 更新本地用户信息，包括头像
      userInfo.value = {
        ...response.data.user,
        avatar: editForm.value.avatar || response.data.user.avatar  // 确保头像更新
      }
      username.value = userInfo.value.username
      
      // 保存到localStorage
      localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
      localStorage.setItem('user', JSON.stringify({ 
        username: userInfo.value.username,
        avatar: userInfo.value.avatar 
      }))
      localStorage.setItem('username', userInfo.value.username)
      
      // 关闭编辑框
      closeEditProfile()
      
      // 显示成功提示
      alert('个人资料更新成功！')
      
      // 发送状态更新事件
      window.dispatchEvent(new CustomEvent('user-info-updated'))
    } else {
      alert(response.message || '更新失败，请重试')
    }
  } catch (error) {
    console.error('保存用户信息失败:', error)
    
    // 检查是否是认证错误
    if (error.message && (error.message.includes('登录已过期') || error.message.includes('未授权') || error.message.includes('401'))) {
      alert('登录已过期，请重新登录')
      // 清除本地存储
      localStorage.removeItem('token')
      localStorage.removeItem('username')
      localStorage.removeItem('userInfo')
      // 跳转到登录页面
      router.push('/login')
      return
    }
    
    alert(error.message || '保存失败，请重试')
  }
}

// 密码强度检测
const passwordStrength = computed(() => {
  const password = accountForm.value.newPassword
  if (!password) {
    return { percentage: 0, class: '', text: '请输入密码' }
  }
  
  let score = 0
  let feedback = []
  
  // 长度检查
  if (password.length >= 8) score += 25
  else feedback.push('至少8位字符')
  
  // 包含数字
  if (/\d/.test(password)) score += 25
  else feedback.push('包含数字')
  
  // 包含小写字母
  if (/[a-z]/.test(password)) score += 25
  else feedback.push('包含小写字母')
  
  // 包含大写字母或特殊字符
  if (/[A-Z]/.test(password) || /[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 25
  else feedback.push('包含大写字母或特殊字符')
  
  if (score <= 25) {
    return { percentage: score, class: 'weak', text: '弱密码' }
  } else if (score <= 50) {
    return { percentage: score, class: 'fair', text: '一般' }
  } else if (score <= 75) {
    return { percentage: score, class: 'good', text: '较强' }
  } else {
    return { percentage: score, class: 'strong', text: '强密码' }
  }
})

// 检查是否可以保存
const canSave = computed(() => {
  if (activeSettingsTab.value === 'profile') {
    return editForm.value.username?.trim()
  } else {
    if (accountForm.value.newPassword || accountForm.value.currentPassword) {
      return accountForm.value.currentPassword && 
             accountForm.value.newPassword && 
             accountForm.value.confirmPassword &&
             accountForm.value.newPassword === accountForm.value.confirmPassword &&
             passwordStrength.value.percentage >= 50
    }
    return accountForm.value.username?.trim()
  }
})

// 保存账户设置
const saveAccount = async () => {
  try {
    // 标记是否修改了密码（在API调用之前记录）
    const hasPasswordChanged = !!accountForm.value.newPassword
    
    // 如果要修改密码，调用修改密码API
    if (hasPasswordChanged) {
      if (!accountForm.value.currentPassword) {
        alert('修改密码时必须输入当前密码')
        return
      }
      
      if (accountForm.value.newPassword !== accountForm.value.confirmPassword) {
        alert('两次输入的密码不一致')
        return
      }
      
      // 移除密码强度限制，只要长度符合要求即可
      if (accountForm.value.newPassword.length < 6) {
        alert('新密码长度至少需要6个字符')
        return
      }
      
      try {
        const response = await userApi.changePassword({
          currentPassword: accountForm.value.currentPassword,
          newPassword: accountForm.value.newPassword,
          confirmPassword: accountForm.value.confirmPassword
        })
        
        if (response.success) {
          alert('密码修改成功！为了安全起见，请使用新密码重新登录。')
          
          // 关闭编辑框
          closeEditProfile()
          
          // 清除登录状态
          localStorage.removeItem('token')
          localStorage.removeItem('username')
          localStorage.removeItem('rememberMe')
          localStorage.removeItem('userInfo')
          
          // 跳转到登录页面
          router.push('/login')
          return
        }
      } catch (error) {
        console.error('修改密码失败:', error)
        alert(error.message || '修改密码失败，请重试')
        return
      }
    }
    
    // 如果只是修改用户信息，调用更新用户信息API
    if (accountForm.value.username.trim() && accountForm.value.username.trim() !== userInfo.value.username) {
      try {
        const response = await userApi.updateProfile({
          username: accountForm.value.username.trim()
        })
        
        if (response.success) {
          // 更新本地用户信息
          userInfo.value = response.data.user
          username.value = userInfo.value.username
          localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
          localStorage.setItem('username', userInfo.value.username)
          
          alert('用户名更新成功！')
          
          // 发送状态更新事件
          window.dispatchEvent(new CustomEvent('user-info-updated'))
        }
      } catch (error) {
        console.error('更新用户信息失败:', error)
        alert(error.message || '更新用户信息失败，请重试')
        return
      }
    }
    
    // 关闭编辑框
    closeEditProfile()
    
    // 如果没有修改任何信息
    if (!hasPasswordChanged && accountForm.value.username.trim() === userInfo.value.username) {
      alert('没有检测到任何修改')
    }
    
  } catch (error) {
    console.error('保存账户设置失败:', error)
    alert('保存失败，请重试')
  }
}

// 加载用户信息
const loadUserInfo = async () => {
  try {
    // 先尝试从API获取最新的用户信息
    const token = localStorage.getItem('token')
    if (token) {
      try {
        const response = await userApi.getProfile()
        if (response.success) {
          userInfo.value = response.data.user
          username.value = userInfo.value.username
          // 更新本地存储
          localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
          return
        }
      } catch (error) {
        console.warn('从API获取用户信息失败，使用本地缓存:', error.message)
        
        // 检查是否是认证错误
        if (error.message && (error.message.includes('登录已过期') || error.message.includes('未授权') || error.message.includes('401'))) {
          // 清除本地存储
          localStorage.removeItem('token')
          localStorage.removeItem('username')
          localStorage.removeItem('userInfo')
          // 跳转到登录页面
          router.push('/login')
          return
        }
      }
    }
    
    // 如果API调用失败，使用本地存储的信息
    const savedUserInfo = localStorage.getItem('userInfo')
    if (savedUserInfo) {
      userInfo.value = JSON.parse(savedUserInfo)
      username.value = userInfo.value.username
    } else {
      // 如果没有保存的用户信息，使用默认值
      const userData = localStorage.getItem('user')
      if (userData) {
        const user = JSON.parse(userData)
        userInfo.value.username = user.username || 'admin'
        username.value = userInfo.value.username
      }
    }
  } catch (error) {
    console.error('加载用户信息失败:', error)
    userInfo.value.username = 'admin'
    username.value = 'admin'
  }
}

// 测试API连接
const testAPI = async () => {
  console.log('=== 开始API测试 ===')
  try {
    const token = localStorage.getItem('token')
    console.log('Token存在:', !!token)
    console.log('Token值:', token ? token.substring(0, 20) + '...' : 'null')
    
    if (!token) {
      alert('没有找到登录token，请先登录')
      return
    }
    
    // 测试收藏API
    console.log('调用favoriteApi.getList...')
    const response = await favoriteApi.getList({ targetType: 'attraction' })
    console.log('API响应完整数据:', response)
    
    if (response.success) {
      console.log('API调用成功')
      console.log('收藏数据:', response.data)
      alert(`API测试成功！找到 ${response.data.favorites?.length || 0} 个收藏`)
    } else {
      console.log('API返回失败:', response)
      alert('API返回失败: ' + (response.message || '未知错误'))
    }
  } catch (error) {
    console.error('API测试失败:', error)
    alert('API测试失败: ' + error.message)
  }
  console.log('=== API测试结束 ===')
}

// 监听收藏状态更新事件
const handleFavoritesUpdate = (event) => {
  console.log('ProfileView收到收藏更新事件:', event.detail)
  console.log('准备重新加载收藏数据...')
  // 重新加载收藏数据
  loadFavorites()
}

onMounted(() => {
  // 检查用户是否已登录
  const token = localStorage.getItem('token')
  if (!token) {
    alert('请先登录')
    router.push('/login')
    return
  }
  
  loadUserInfo()
  loadFavorites()
  
  // 添加收藏更新事件监听器
  console.log('ProfileView: 添加收藏更新事件监听器')
  window.addEventListener('favorites-updated', handleFavoritesUpdate)
  
  // 添加页面可见性变化监听器，当页面重新变为可见时刷新数据
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      console.log('ProfileView: 页面重新可见，刷新收藏数据')
      loadFavorites()
    }
  })
})

// 监听路由变化，当进入个人中心页面时刷新数据
watch(
  () => route.path,
  (newPath) => {
    if (newPath === '/profile') {
      console.log('ProfileView: 路由变化到个人中心，刷新收藏数据')
      setTimeout(() => {
        loadFavorites()
      }, 100) // 小延迟确保组件完全挂载
    }
  }
)

// 组件卸载时移除事件监听器
onUnmounted(() => {
  window.removeEventListener('favorites-updated', handleFavoritesUpdate)
})
</script>

<style scoped>
.profile-container {
  padding: 20px;
  max-width: 1000px;
  margin: 0 auto;
}

.page-header {
  text-align: center;
  margin-bottom: 30px;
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

.user-card {
  background: white;
  border-radius: 15px;
  padding: 30px;
  display: flex;
  align-items: flex-start;
  gap: 20px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.08);
  margin-bottom: 30px;
}

.user-avatar {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  position: relative;
}

/* 隐藏用户头像上的任何文字 */
.user-avatar::before,
.user-avatar::after {
  display: none !important;
  content: none !important;
}

.user-avatar * {
  font-size: 0 !important;
  line-height: 0 !important;
}

.user-avatar .avatar-image {
  font-size: initial !important;
  line-height: initial !important;
}

.user-avatar svg {
  font-size: initial !important;
  line-height: initial !important;
}

.user-avatar svg {
  width: 40px;
  height: 40px;
}

.avatar-image {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.user-info {
  flex: 1;
}

.user-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 15px;
}

.user-name-section {
  flex: 1;
}

.user-name {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin: 0 0 5px 0;
}

.user-status {
  color: #666;
  margin: 0;
  font-size: 14px;
}

.edit-profile-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.edit-profile-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.edit-profile-btn svg {
  width: 14px;
  height: 14px;
}

.user-details {
  margin-bottom: 15px;
}

.detail-item {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
  font-size: 14px;
}

.detail-item:last-child {
  margin-bottom: 0;
}

.detail-label {
  color: #666;
  margin-right: 8px;
  min-width: 80px;
}

.detail-value {
  color: #333;
  font-weight: 500;
}

.user-stats {
  display: flex;
  gap: 30px;
}

.stat {
  text-align: center;
}

.stat-number {
  display: block;
  font-size: 20px;
  font-weight: 700;
  color: #667eea;
}

.stat-label {
  font-size: 12px;
  color: #666;
}

.tabs-container {
  background: white;
  border-radius: 15px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.tabs {
  display: flex;
  border-bottom: 1px solid #e1e5e9;
}

.tab-btn {
  flex: 1;
  padding: 15px;
  border: none;
  background: white;
  color: #666;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.tab-btn.active {
  color: #667eea;
  border-bottom: 3px solid #667eea;
}

.tab-content {
  padding: 30px;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 15px;
}

.favorites-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.favorite-card {
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #e1e5e9;
  transition: all 0.3s ease;
  position: relative;
  background: white;
}

.favorite-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.card-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  z-index: 2;
}

.card-image {
  width: 100%;
  height: 150px;
  object-fit: cover;
}

.card-content {
  padding: 15px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 5px;
}

.card-title {
  font-size: 16px;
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

.card-location {
  font-size: 14px;
  color: #666;
  margin: 0 0 15px 0;
}

.logs-header {
  margin-bottom: 20px;
}

.logs-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.log-card {
  border: 1px solid #e1e5e9;
  border-radius: 12px;
  padding: 20px;
}

.log-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 10px 0;
}

.log-meta {
  display: flex;
  gap: 15px;
  margin-bottom: 10px;
}

.log-date,
.log-location {
  font-size: 14px;
  color: #666;
}

.log-excerpt {
  color: #666;
  line-height: 1.6;
  margin: 0 0 15px 0;
}

.log-actions {
  display: flex;
  gap: 10px;
}

.btn-primary {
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
  background: white;
  color: #667eea;
  border: 2px solid #667eea;
  padding: 8px 16px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-secondary:hover {
  background: #667eea;
  color: white;
}

.btn-danger {
  background: #ff6b6b;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-remove {
  background: #ff6b6b;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 15px;
  width: 90%;
  max-width: 500px;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 20px 0 20px;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #666;
}

.modal-body {
  padding: 20px;
}

.form-input {
  width: 100%;
  padding: 12px;
  border: 1px solid #e1e5e9;
  border-radius: 8px;
  margin-bottom: 15px;
  font-size: 16px;
}

.form-textarea {
  width: 100%;
  height: 150px;
  padding: 12px;
  border: 1px solid #e1e5e9;
  border-radius: 8px;
  resize: vertical;
  font-family: inherit;
  font-size: 16px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 0 20px 20px 20px;
}

/* 编辑个人资料模态框样式 */
.edit-profile-modal {
  max-width: 600px;
  max-height: 90vh;
}

.modal-header h3 {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  color: #333;
  font-size: 20px;
}

.modal-header h3 svg {
  width: 20px;
  height: 20px;
  color: #667eea;
}

/* 设置选项卡样式 */
.settings-tabs {
  display: flex;
  border-bottom: 1px solid #e1e5e9;
}

.settings-tab-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 15px 20px;
  border: none;
  background: transparent;
  color: #666;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  border-bottom: 3px solid transparent;
}

.settings-tab-btn:hover {
  background: rgba(102, 126, 234, 0.05);
  color: #667eea;
}

.settings-tab-btn.active {
  color: #667eea;
  border-bottom-color: #667eea;
  background: rgba(102, 126, 234, 0.05);
}

.settings-tab-btn svg {
  width: 16px;
  height: 16px;
}

.settings-tab-content {
  padding: 0;
}

/* 表单区域样式 */
.form-section {
  margin-bottom: 30px;
  padding: 25px;
  border-bottom: 1px solid #e1e5e9;
}

.form-section:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

.section-title {
  margin-bottom: 20px;
}

.section-title h4 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 5px 0;
}

.section-title p {
  font-size: 14px;
  color: #666;
  margin: 0;
  line-height: 1.5;
}

.avatar-upload-section {
  margin-bottom: 0;
  padding: 25px;
  border-bottom: 1px solid #e1e5e9;
}

.avatar-upload-container {
  display: flex;
  align-items: center;
  gap: 20px;
  justify-content: center;
}

.avatar-preview {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  overflow: hidden;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  position: relative;
}

/* 隐藏任何可能的文字标签或伪元素 */
.avatar-preview::before,
.avatar-preview::after {
  display: none !important;
  content: none !important;
}

.avatar-preview .username-label,
.avatar-preview .user-tag,
.avatar-preview .admin-tag {
  display: none !important;
}

/* 强制隐藏所有可能的文字内容 */
.avatar-preview * {
  font-size: 0 !important;
  line-height: 0 !important;
}

.avatar-preview .preview-image {
  font-size: initial !important;
  line-height: initial !important;
}

.avatar-preview .preview-placeholder {
  font-size: initial !important;
  line-height: initial !important;
}

.avatar-preview .preview-placeholder svg {
  font-size: initial !important;
  line-height: initial !important;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preview-placeholder {
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

.preview-placeholder svg {
  width: 50px;
  height: 50px;
}

.upload-controls {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.upload-btn, .remove-btn {
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 100px;
}

.upload-btn {
  background: white;
  color: #667eea;
  border: 2px solid #667eea;
}

.upload-btn:hover {
  background: #667eea;
  color: white;
  transform: translateY(-2px);
}

.remove-btn {
  background: white;
  color: #ff6b6b;
  border: 2px solid #ff6b6b;
}

.remove-btn:hover {
  background: #ff6b6b;
  color: white;
  transform: translateY(-2px);
}

.upload-btn svg, .remove-btn svg {
  width: 14px;
  height: 14px;
}

.form-grid {
  display: grid;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.form-label svg {
  width: 16px;
  height: 16px;
  color: #667eea;
  flex-shrink: 0;
}

.form-textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #e1e5e9;
  border-radius: 8px;
  resize: vertical;
  font-family: inherit;
  font-size: 14px;
  line-height: 1.5;
  transition: border-color 0.3s ease;
}

.form-textarea:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-hint {
  font-size: 12px;
  color: #999;
  margin-top: 5px;
  line-height: 1.4;
}

.form-error {
  font-size: 12px;
  color: #ff6b6b;
  margin-top: 5px;
  line-height: 1.4;
}

/* 密码输入组样式 */
.password-input-group {
  position: relative;
  display: flex;
  align-items: center;
}

.password-input-group .form-input {
  padding-right: 45px;
}

.password-toggle-btn {
  position: absolute;
  right: 12px;
  background: none;
  border: none;
  color: #999;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.password-toggle-btn:hover {
  color: #667eea;
  background: rgba(102, 126, 234, 0.1);
}

.password-toggle-btn svg {
  width: 16px;
  height: 16px;
}

/* 密码强度指示器 */
.password-strength {
  margin-top: 8px;
}

.strength-bar {
  width: 100%;
  height: 4px;
  background: #e1e5e9;
  border-radius: 2px;
  overflow: hidden;
  margin-bottom: 5px;
}

.strength-fill {
  height: 100%;
  transition: all 0.3s ease;
  border-radius: 2px;
}

.strength-fill.weak {
  background: #ff6b6b;
}

.strength-fill.fair {
  background: #ffa726;
}

.strength-fill.good {
  background: #66bb6a;
}

.strength-fill.strong {
  background: #4caf50;
}

.strength-text {
  font-size: 12px;
  font-weight: 600;
}

.strength-text {
  color: #999;
}

@media (max-width: 768px) {
  .profile-container {
    padding: 15px;
  }
  
  .user-card {
    flex-direction: column;
    text-align: center;
    padding: 20px;
    align-items: center;
  }
  
  .user-header {
    flex-direction: column;
    align-items: center;
    gap: 15px;
    margin-bottom: 20px;
  }
  
  .user-name-section {
    text-align: center;
  }
  
  .user-details {
    text-align: left;
    align-self: stretch;
  }
  
  .edit-profile-modal {
    max-width: 90%;
  }
  
  .avatar-preview {
    width: 80px;
    height: 80px;
  }
  
  .preview-placeholder svg {
    width: 40px;
    height: 40px;
  }
  
  .favorites-grid {
    grid-template-columns: 1fr;
  }
  
  .tabs {
    flex-direction: column;
  }
  
  .log-actions {
    flex-direction: column;
  }
}
</style>
