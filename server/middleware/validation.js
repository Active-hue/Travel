// 数据验证中间件
const { body, validationResult } = require('express-validator');

// 处理验证错误
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: '数据验证失败',
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg,
        value: error.value
      }))
    });
  }
  next();
};

// 用户注册验证
const validateUserRegistration = [
  body('username')
    .isLength({ min: 3, max: 50 })
    .withMessage('用户名长度必须在3-50个字符之间')
    .matches(/^[a-zA-Z0-9_\u4e00-\u9fa5]+$/)
    .withMessage('用户名只能包含字母、数字、下划线和中文'),
  
  body('password')
    .isLength({ min: 6, max: 100 })
    .withMessage('密码长度必须在6-100个字符之间')
    .matches(/^(?=.*[a-zA-Z])(?=.*\d).*$/)
    .withMessage('密码必须包含至少一个字母和一个数字'),
  
  body('email')
    .isEmail()
    .withMessage('请输入有效的邮箱地址')
    .normalizeEmail(),
  
  body('phone')
    .optional()
    .matches(/^1[3-9]\d{9}$/)
    .withMessage('请输入有效的手机号码'),

  handleValidationErrors
];

// 用户登录验证
const validateUserLogin = [
  body('username')
    .notEmpty()
    .withMessage('用户名不能为空'),
  
  body('password')
    .notEmpty()
    .withMessage('密码不能为空'),

  handleValidationErrors
];

// 用户信息更新验证
const validateUserUpdate = [
  body('username')
    .optional()
    .isLength({ min: 1, max: 50 })
    .withMessage('用户名长度必须在1-50个字符之间')
    .custom((value) => {
      if (value && typeof value !== 'string') {
        throw new Error('用户名必须是字符串');
      }
      return true;
    }),
  
  body('email')
    .optional({ values: 'null' })
    .custom((value) => {
      if (value === null || value === '') {
        return true; // 允许为空
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        throw new Error('请输入有效的邮箱地址');
      }
      return true;
    }),
  
  body('phone')
    .optional({ values: 'null' })
    .custom((value) => {
      if (value === null || value === '') {
        return true; // 允许为空
      }
      if (!/^1[3-9]\d{9}$/.test(value)) {
        throw new Error('请输入有效的手机号码');
      }
      return true;
    }),

  body('bio')
    .optional({ values: 'null' })
    .isLength({ max: 500 })
    .withMessage('个人简介不能超过500个字符'),

  body('avatar')
    .optional({ values: 'null' })
    .custom((value) => {
      if (value === null || value === '' || value === undefined) {
        return true; // 允许为空
      }
      // 验证是否为有效的base64数据URL或普通URL
      if (typeof value === 'string') {
        if (value.startsWith('data:image/') || value.startsWith('http') || value.startsWith('/')) {
          return true;
        }
      }
      throw new Error('头像数据格式无效');
    }),

  handleValidationErrors
];

// 密码修改验证
const validatePasswordChange = [
  body('currentPassword')
    .notEmpty()
    .withMessage('当前密码不能为空'),
  
  body('newPassword')
    .isLength({ min: 6, max: 100 })
    .withMessage('新密码长度必须在6-100个字符之间'),
  
  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('确认密码与新密码不匹配');
      }
      return true;
    }),

  handleValidationErrors
];

// 景点数据验证
const validateAttraction = [
  body('name')
    .isLength({ min: 1, max: 100 })
    .withMessage('景点名称长度必须在1-100个字符之间'),
  
  body('description')
    .optional()
    .isLength({ max: 2000 })
    .withMessage('景点描述不能超过2000个字符'),
  
  body('address')
    .optional()
    .isLength({ max: 255 })
    .withMessage('地址不能超过255个字符'),
  
  body('category')
    .optional()
    .isIn(['红色景点', '自然风景', '历史文化', '现代景点'])
    .withMessage('景点分类无效'),

  handleValidationErrors
];

// 美食数据验证
const validateFood = [
  body('name')
    .isLength({ min: 1, max: 100 })
    .withMessage('美食名称长度必须在1-100个字符之间'),
  
  body('description')
    .optional()
    .isLength({ max: 2000 })
    .withMessage('美食描述不能超过2000个字符'),
  
  body('category')
    .optional()
    .isIn(['主食', '小吃', '汤品', '甜品', '饮品'])
    .withMessage('美食分类无效'),

  handleValidationErrors
];

// 文章数据验证
const validateArticle = [
  body('title')
    .isLength({ min: 1, max: 200 })
    .withMessage('文章标题长度必须在1-200个字符之间'),
  
  body('content')
    .notEmpty()
    .withMessage('文章内容不能为空'),
  
  body('category')
    .optional()
    .isIn(['历史文化', '旅游攻略', '美食攻略', '交通指南'])
    .withMessage('文章分类无效'),

  handleValidationErrors
];

// 收藏操作验证
const validateFavorite = [
  body('targetType')
    .isIn(['attraction', 'food', 'article'])
    .withMessage('收藏类型无效'),
  
  body('targetId')
    .isInt({ min: 1 })
    .withMessage('目标ID必须为正整数'),

  handleValidationErrors
];

module.exports = {
  handleValidationErrors,
  validateUserRegistration,
  validateUserLogin,
  validateUserUpdate,
  validatePasswordChange,
  validateAttraction,
  validateFood,
  validateArticle,
  validateFavorite
};
