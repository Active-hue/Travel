-- 南昌旅游网站数据库（与前端数据一致版本）
-- 创建时间: 2025-09-11
-- 数据库编码: UTF8
-- 
-- 特性说明：
-- 1. 用户密码为明文存储（admin/admin123）
-- 2. 包含完整的9个景点数据
-- 3. 包含完整的19个美食数据
-- 4. 收藏表初始化为空，完全由用户前端操作驱动
-- 5. 支持完整的收藏功能（前后端同步）
-- 6. 支持用户信息修改（昵称、邮箱、手机、密码）

-- 创建数据库
CREATE DATABASE IF NOT EXISTS `nanchang_tourism` 
DEFAULT CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- 使用数据库
USE `nanchang_tourism`;

-- 1. 用户表（只保留一个admin用户）
CREATE TABLE `users` (
  `user_id` int(11) NOT NULL AUTO_INCREMENT COMMENT '用户唯一ID',
  `username` varchar(50) NOT NULL COMMENT '用户名',
  `password` varchar(255) NOT NULL COMMENT '密码（明文存储，不推荐用于生产环境）',
  `email` varchar(100) DEFAULT NULL COMMENT '邮箱',
  `phone` varchar(20) DEFAULT NULL COMMENT '手机号',
  `avatar` varchar(255) DEFAULT NULL COMMENT '头像URL',
  `bio` text COMMENT '个人简介',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';


-- 2. 景点表
CREATE TABLE `attractions` (
  `attraction_id` int(11) NOT NULL AUTO_INCREMENT COMMENT '景点唯一ID',
  `name` varchar(100) NOT NULL COMMENT '景点名称',
  `description` text COMMENT '景点简介',
  `address` varchar(255) DEFAULT NULL COMMENT '地址',
  `ticket_price` varchar(50) DEFAULT NULL COMMENT '门票价格（免费/￥xx）',
  `open_time` varchar(100) DEFAULT NULL COMMENT '开放时间',
  `latitude` decimal(10,6) DEFAULT NULL COMMENT '纬度',
  `longitude` decimal(10,6) DEFAULT NULL COMMENT '经度',
  `image_url` varchar(255) DEFAULT NULL COMMENT '主图片URL',
  `gallery` text COMMENT '图片库（JSON格式存储多张图片）',
  `category` varchar(50) DEFAULT NULL COMMENT '分类（红色景点/自然风景/历史文化/现代景点）',
  `rating` decimal(3,2) DEFAULT '0.00' COMMENT '评分（0-5分）',
  `visit_count` int(11) DEFAULT '0' COMMENT '浏览次数',
  `status` enum('active','inactive') DEFAULT 'active' COMMENT '状态',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`attraction_id`),
  KEY `category` (`category`),
  KEY `status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='景点表';

-- 3. 美食表
CREATE TABLE `foods` (
  `food_id` int(11) NOT NULL AUTO_INCREMENT COMMENT '美食唯一ID',
  `name` varchar(100) NOT NULL COMMENT '美食名称',
  `description` text COMMENT '美食介绍',
  `image_url` varchar(255) DEFAULT NULL COMMENT '图片URL',
  `category` varchar(50) DEFAULT NULL COMMENT '分类（main/soup/snack）',
  `price_range` varchar(50) DEFAULT NULL COMMENT '价格区间',
  `origin_place` varchar(100) DEFAULT NULL COMMENT '发源地/特色店铺',
  `ingredients` text COMMENT '主要食材',
  `tags` text COMMENT '标签（JSON格式存储数组）',
  `rating` decimal(3,2) DEFAULT '0.00' COMMENT '评分（0-5分）',
  `status` enum('active','inactive') DEFAULT 'active' COMMENT '状态',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`food_id`),
  KEY `category` (`category`),
  KEY `status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='美食表';


-- 4. 收藏表
CREATE TABLE `favorites` (
  `favorite_id` int(11) NOT NULL AUTO_INCREMENT COMMENT '收藏唯一ID',
  `user_id` int(11) NOT NULL COMMENT '用户ID',
  `target_type` enum('attraction','food') NOT NULL COMMENT '收藏类型',
  `target_id` int(11) NOT NULL COMMENT '对应的内容ID',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  PRIMARY KEY (`favorite_id`),
  UNIQUE KEY `user_target` (`user_id`,`target_type`,`target_id`),
  KEY `user_id` (`user_id`),
  KEY `target_type` (`target_type`),
  KEY `target_id` (`target_id`),
  CONSTRAINT `favorites_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='收藏表';


-- ============================================================
-- 插入数据（与前端页面完全一致）
-- ============================================================

-- 插入唯一用户（admin）- 密码为明文存储
INSERT INTO `users` (`username`, `password`, `email`, `phone`, `avatar`, `bio`) VALUES
('admin', 'admin123', 'admin@nanchang.com', '13800138001', '/images/avatars/admin.jpg', '南昌旅游网站管理员');

-- 插入景点数据（与前端页面显示一致 - 9个景点）
INSERT INTO `attractions` (`name`, `description`, `address`, `ticket_price`, `open_time`, `latitude`, `longitude`, `image_url`, `category`, `rating`) VALUES
('滕王阁', '江南三大名楼之一，以王勃的《滕王阁序》而闻名天下。登楼远眺，可观赣江风光，体验千古文人墨客的诗情画意。', '东湖区仿古街58号', '门票 ¥50', '8:00-18:00', 28.6961, 115.8921, 'https://img1.baidu.com/it/u=2775039885,3931305201&fm=253&fmt=auto&app=120&f=JPEG?w=1200&h=800', '历史建筑', 4.8),
('八一起义纪念馆', '中国人民解放军诞生地，展示了南昌起义的历史背景和重要意义，是进行爱国主义教育的重要基地。', '西湖区中山路380号', '免费参观', '9:00-17:00', 28.6847, 115.8921, 'https://img2.baidu.com/it/u=899555657,1199719598&fm=253&fmt=auto&app=138&f=JPEG?w=667&h=500', '红色旅游', 4.7),
('梅岭风景区', '南昌市的后花园，山清水秀，四季如春。拥有丰富的植被和清新的空气，是休闲度假的理想之地。', '湾里区梅岭镇', '门票 ¥30', '7:00-18:00', 28.7542, 115.7234, 'https://img2.baidu.com/it/u=221277483,462428010&fm=253&fmt=auto&app=138&f=JPEG?w=753&h=500', '自然风光', 4.6),
('南昌之星摩天轮', '世界第三高摩天轮，南昌的标志性建筑。夜晚灯光璀璨，可俯瞰整个南昌市的美丽夜景。', '红谷滩新区红角洲赣江市民公园', '门票 ¥60', '9:00-22:00', 28.6582, 115.8342, 'https://img2.baidu.com/it/u=3887454260,2197391890&fm=253&fmt=auto&app=138&f=PNG?w=686&h=500', '现代建筑', 4.5),
('江西省博物馆', '江西省最大的综合性博物馆，收藏了丰富的历史文物和艺术珍品，展现了江西深厚的历史文化底蕴。', '红谷滩新区赣江北大道698号', '免费参观', '9:00-17:00 周一闭馆', 28.6889, 115.8156, 'https://img2.baidu.com/it/u=1934458461,926847558&fm=253&fmt=auto&app=138&f=JPEG?w=750&h=500', '文化场馆', 4.4),
('绳金塔', '南昌市的重要古迹，始建于唐朝，历经千年风雨。塔身精美，是南昌古代建筑艺术的代表作品。', '西湖区绳金塔街1号', '门票 ¥20', '8:00-17:30', 28.6753, 115.8654, 'https://img0.baidu.com/it/u=3243889392,3315854644&fm=253&fmt=auto&app=138&f=JPEG?w=686&h=500', '历史建筑', 4.3),
('卢塞恩小镇', '位于南昌市的欧式风情小镇，以瑞士卢塞恩为原型打造，拥有浓郁的欧洲建筑风格，湖光山色，是拍照打卡的绝佳去处。', '新建区象湖新城', '门票 ¥60', '9:00-21:00', 28.5892, 115.7234, 'https://img2.baidu.com/it/u=1521521282,951789636&fm=253&fmt=auto&app=120&f=JPEG?w=760&h=500', '主题小镇', 4.2),
('南昌海昏侯国遗址公园', '西汉海昏侯刘贺墓所在地，是中国目前发现的保存最好、结构最完整的汉代侯国聚落遗址，展现了2000多年前的汉代文明。', '新建区大塘坪乡', '门票 ¥80', '8:30-17:30', 28.7124, 115.6234, 'https://img2.baidu.com/it/u=2353586122,438042152&fm=253&fmt=auto&app=138&f=JPEG?w=793&h=500', '历史遗址', 4.5),
('凤凰沟风景区', '集农业观光、休闲度假、科普教育于一体的生态旅游景区，四季花海、果园采摘、田园风光，是城市人体验乡村生活的理想场所。', '南昌县黄马乡', '门票 ¥45', '8:00-18:00', 28.4567, 115.9876, 'https://img2.baidu.com/it/u=1137828002,196556084&fm=253&fmt=auto&app=120&f=JPEG?w=667&h=500', '生态旅游', 4.3);


-- 插入美食数据（与前端页面显示一致 - 19个美食）
INSERT INTO `foods` (`name`, `description`, `image_url`, `category`, `price_range`, `origin_place`, `ingredients`, `tags`) VALUES
('南昌拌粉', '南昌人最爱的早餐，米粉爽滑Q弹，配菜丰富多样，包括豆芽、韭菜、萝卜丝等，口感层次分明，是南昌街头巷尾最常见的美食。', 'https://img1.baidu.com/it/u=2956210324,1045320874&fm=253&fmt=auto&app=120&f=JPEG?w=500&h=500', 'main', '¥8-12', '南昌本地', '米粉、辣椒酱、花生米、酸豆角、榨菜', '["经典", "早餐", "必尝"]'),
('黄豆烧鸡脚', '南昌传统家常菜，选用优质黄豆与新鲜鸡脚慢火炖煮，鸡脚软糯脱骨，黄豆入味香浓，营养丰富口感佳。', 'https://img2.baidu.com/it/u=3932422116,565208403&fm=253&fmt=auto&app=138&f=JPEG?w=667&h=500', 'main', '¥18-25', '南昌本地', '黄豆、鸡脚', '["家常菜", "营养", "炖煮"]'),
('瓦罐汤', '传统江西名汤，采用特制瓦罐在炭火上慢炖数小时，汤味浓郁醇厚，营养丰富，有排骨汤、鸡汤、鸭汤等多种口味可选。', 'https://img2.baidu.com/it/u=2388681205,2782613055&fm=253&fmt=auto&app=138&f=JPEG?w=749&h=500', 'soup', '¥15-25', '江西各地', '排骨、鸡肉、萝卜、冬瓜等', '["传统", "滋补", "养生"]'),
('银鱼羹', '选用鄱阳湖优质银鱼制作，汤色清澈，鱼肉鲜嫩，口感滑润，营养价值极高，是江西人餐桌上的珍贵汤品。', 'https://img2.baidu.com/it/u=3919522307,581130344&fm=253&fmt=auto&app=138&f=JPEG?w=667&h=500', 'soup', '¥35-45', '鄱阳湖区', '银鱼', '["湖鲜", "清淡", "营养"]'),
('莲藕排骨汤', '江西家常汤品，选用新鲜莲藕与排骨慢炖，汤色清香，藕片粉糯，排骨酥烂，具有清热润燥的功效。', 'https://img2.baidu.com/it/u=2655966752,669646232&fm=253&fmt=auto&app=138&f=JPEG?w=800&h=1058', 'soup', '¥20-30', '江西本地', '莲藕、排骨', '["家常", "清香", "润燥"]'),
('冬瓜老鸭汤', '江西夏季消暑汤品，老鸭肉质鲜美，冬瓜清热解毒，汤品清淡不腥，是炎热夏日的最佳选择。', 'https://img0.baidu.com/it/u=1399439999,3363495690&fm=253&fmt=auto&app=120&f=PNG?w=500&h=500', 'soup', '¥25-35', '江西本地', '老鸭、冬瓜', '["消暑", "清热", "夏季"]'),
('山药炖鸡汤', '滋补养生汤品，选用土鸡配以新鲜山药，文火慢炖，汤色金黄，鸡肉嫩滑，山药粉糯，具有补脾益气的功效。', 'https://img1.baidu.com/it/u=2426047698,2294111475&fm=253&fmt=auto&app=120&f=JPEG?w=500&h=552', 'soup', '¥30-40', '江西本地', '土鸡、山药', '["滋补", "养生", "补气"]'),
('豆腐鱼头汤', '江西经典汤品，选用新鲜鱼头配以嫩豆腐，汤色乳白，味道鲜美，富含蛋白质和钙质，老少皆宜。', 'https://img0.baidu.com/it/u=1306070093,2001089194&fm=253&fmt=auto&app=138&f=JPEG?w=667&h=500', 'soup', '¥18-28', '江西本地', '鱼头、豆腐', '["鲜美", "补钙", "老少皆宜"]'),
('米粉蒸肉', '江西经典菜品，选用优质五花肉和米粉，经过腌制后蒸制而成，肉质鲜嫩，米粉香糯，是江西人餐桌上的家常美味。', 'https://img0.baidu.com/it/u=104160419,1395177556&fm=253&fmt=auto&app=138&f=JPEG?w=889&h=500', 'main', '¥20-30', '江西本地', '五花肉、米粉', '["经典", "家常", "下饭"]'),
('南昌白糖糕', '传统江西小吃，以大米粉为主料，经过发酵蒸制而成，色泽洁白如雪，质地松软香甜，入口即化，老少皆宜的经典甜品。', 'https://img1.baidu.com/it/u=4169387625,2838535887&fm=253&fmt=auto&app=138&f=JPEG?w=783&h=500', 'snack', '¥5-8', '南昌本地', '大米粉、白糖', '["甜品", "传统", "手工"]'),
('藜蒿炒腊肉', '江西特色家常菜，选用鄱阳湖边的野生藜蒿配上香醇的腊肉炒制，藜蒿清香脆嫩，腊肉肥而不腻，是春季时令佳肴。', 'https://img1.baidu.com/it/u=2775409391,2798557872&fm=253&fmt=auto&app=138&f=JPEG?w=750&h=500', 'main', '¥25-35', '鄱阳湖区', '藜蒿、腊肉', '["时令", "特色", "下饭"]'),
('鄱阳湖银鱼', '鄱阳湖特产银鱼，肉质鲜美细嫩，营养价值极高。可清炖、红烧或制作银鱼羹，是江西人餐桌上的珍贵食材。', 'https://img2.baidu.com/it/u=2739301937,3817825805&fm=253&fmt=auto&app=138&f=JPEG?w=750&h=500', 'main', '¥40-60', '鄱阳湖', '银鱼', '["湖鲜", "营养", "珍贵"]'),
('南昌炒河粉', '南昌街头经典小吃，河粉爽滑筋道，配菜丰富，炒制时火候恰到好处，口感香滑，是夜宵时光的最佳选择。', 'https://img0.baidu.com/it/u=2364972418,1497442542&fm=253&fmt=auto&app=138&f=JPEG?w=500&h=587', 'main', '¥12-18', '南昌本地', '河粉、韭菜、豆芽', '["夜宵", "经典", "爽滑"]'),
('豆皮包子', '南昌传统小吃，以豆皮为皮，包入肉馅或素馅，口感独特，营养丰富，是早餐或茶点的绝佳选择。', 'https://img1.baidu.com/it/u=3070798475,2651226611&fm=253&fmt=auto&app=138&f=JPEG?w=500&h=500', 'snack', '¥3-5', '南昌本地', '豆皮、肉馅', '["传统", "早餐", "实惠"]'),
('三杯鸡', '江西名菜，以一杯米酒、一杯生抽、一杯猪油烹制而得名，鸡肉鲜嫩入味，香气扑鼻，是宴客必备的经典菜品。', 'https://img2.baidu.com/it/u=3150893153,706149126&fm=253&fmt=auto&app=138&f=JPEG?w=667&h=500', 'main', '¥35-45', '江西本地', '鸡肉、米酒、生抽', '["名菜", "宴客", "香浓"]'),
('冬笋烧肉', '江西传统家常菜，选用新鲜冬笋与五花肉同烧，笋鲜肉香，汤汁浓郁，是冬季餐桌上的温暖美味。', 'https://img0.baidu.com/it/u=2549216888,1140405287&fm=253&fmt=auto&app=138&f=JPEG?w=750&h=500', 'main', '¥28-38', '江西本地', '冬笋、五花肉', '["时令", "家常", "温暖"]'),
('糖醋排骨', '江西版糖醋排骨，酸甜适中，色泽红亮，排骨酥烂入味，老少皆宜，是家庭聚餐的人气菜品。', 'https://img0.baidu.com/it/u=1806876107,3548941109&fm=253&fmt=auto&app=138&f=JPEG?w=500&h=571', 'main', '¥32-42', '江西本地', '排骨、糖醋汁', '["酸甜", "人气", "家常"]'),
('莲花血鸭', '江西莲花县特色菜品，以新鲜鸭血和嫩鸭肉为主料，口感鲜美，营养丰富，是江西地方菜的代表之一。', 'https://img2.baidu.com/it/u=3416385913,327103791&fm=253&fmt=auto&app=138&f=JPEG?w=667&h=500', 'main', '¥45-55', '莲花县', '鸭血、鸭肉', '["特色", "地方菜", "鲜美"]'),
('南昌汤包', '南昌特色小笼包，皮薄汁多，一口一个汤包，汤汁鲜美，肉馅香嫩，是茶楼里的经典点心。', 'https://img0.baidu.com/it/u=1315233366,2292617408&fm=253&fmt=auto&app=138&f=JPEG?w=666&h=500', 'snack', '¥15-20', '南昌本地', '面粉、肉馅、汤汁', '["汤包", "茶点", "鲜美"]'),
('酒糟鱼', '江西传统名菜，鱼肉经过酒糟腌制，肉质鲜嫩，带有淡淡的酒香，是下酒菜的绝佳选择。', 'https://img2.baidu.com/it/u=4192072193,2263554152&fm=253&fmt=auto&app=138&f=JPEG?w=514&h=500', 'main', '¥38-48', '江西本地', '鱼肉、酒糟', '["传统", "下酒菜", "酒香"]');


-- 收藏表初始化为空
-- 用户需要在前端页面进行收藏操作，后端才会添加收藏记录
-- INSERT INTO `favorites` 语句被移除，收藏功能完全由前端用户操作驱动

-- ============================================================
-- 创建索引优化查询性能
-- ============================================================

-- 用户表索引
CREATE INDEX idx_users_created_at ON users(created_at);

-- 景点表索引
CREATE INDEX idx_attractions_category_rating ON attractions(category, rating);
CREATE INDEX idx_attractions_created_at ON attractions(created_at);

-- 美食表索引
CREATE INDEX idx_foods_category_rating ON foods(category, rating);


-- 收藏表索引
CREATE INDEX idx_favorites_user_created ON favorites(user_id, created_at);
CREATE INDEX idx_favorites_target ON favorites(target_type, target_id);


-- ============================================================
-- 创建视图便于查询
-- ============================================================


-- 创建用户收藏景点视图
CREATE VIEW v_user_favorite_attractions AS
SELECT 
    f.user_id,
    f.favorite_id,
    f.created_at as favorite_time,
    a.attraction_id,
    a.name,
    a.description,
    a.address,
    a.image_url,
    a.category,
    a.rating
FROM favorites f
JOIN attractions a ON f.target_id = a.attraction_id
WHERE f.target_type = 'attraction';

-- 创建用户收藏美食视图
CREATE VIEW v_user_favorite_foods AS
SELECT 
    f.user_id,
    f.favorite_id,
    f.created_at as favorite_time,
    fo.food_id,
    fo.name,
    fo.description,
    fo.image_url,
    fo.category,
    fo.rating
FROM favorites f
JOIN foods fo ON f.target_id = fo.food_id
WHERE f.target_type = 'food';


-- ============================================================
-- 创建旅行记录表（可选，用于未来扩展）
-- ============================================================

CREATE TABLE `travel_logs` (
  `log_id` int(11) NOT NULL AUTO_INCREMENT COMMENT '记录唯一ID',
  `user_id` int(11) NOT NULL COMMENT '用户ID',
  `attraction_id` int(11) NOT NULL COMMENT '景点ID',
  `title` varchar(200) DEFAULT NULL COMMENT '游记标题',
  `content` text COMMENT '游记内容',
  `rating` decimal(3,2) DEFAULT NULL COMMENT '用户评分（0-5分）',
  `visit_date` date DEFAULT NULL COMMENT '游览日期',
  `photos` text COMMENT '照片URLs（JSON格式）',
  `status` enum('draft','published','private') DEFAULT 'published' COMMENT '状态',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`log_id`),
  KEY `user_id` (`user_id`),
  KEY `attraction_id` (`attraction_id`),
  KEY `visit_date` (`visit_date`),
  CONSTRAINT `travel_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `travel_logs_ibfk_2` FOREIGN KEY (`attraction_id`) REFERENCES `attractions` (`attraction_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='旅行记录表';

-- ============================================================
-- 使用说明和测试数据
-- ============================================================

-- 登录信息：
-- 用户名: admin
-- 密码: admin123

-- API端点说明：
-- 用户相关:
--   POST /api/users/login - 用户登录
--   PUT /api/users/profile - 更新用户信息
--   PUT /api/users/password - 修改密码

-- 收藏相关:
--   GET /api/favorites - 获取收藏列表
--   POST /api/favorites - 添加收藏
--   DELETE /api/favorites/target/:type/:id - 取消收藏
--   GET /api/favorites/status/:type/:id - 检查收藏状态

-- 景点相关:
--   GET /api/attractions - 获取景点列表

-- 美食相关:
--   GET /api/foods - 获取美食列表

-- ============================================================
-- 数据库创建完成
-- ============================================================

-- 验证数据完整性
SELECT 
    (SELECT COUNT(*) FROM users) as user_count,
    (SELECT COUNT(*) FROM attractions) as attraction_count,
    (SELECT COUNT(*) FROM foods) as food_count,
    (SELECT COUNT(*) FROM favorites) as favorite_count;

-- 收藏表为空，用户需要在前端页面进行收藏操作
-- SELECT 查询被移除，因为初始状态下没有收藏数据

SELECT 'Database nanchang_tourism created successfully with frontend-matching data!' as message;
SELECT 'Login: admin / admin123' as login_info;
SELECT 'Features: Password plaintext, Empty favorites table, 9 attractions, 19 foods' as features;
