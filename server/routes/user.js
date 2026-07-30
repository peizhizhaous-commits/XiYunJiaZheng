/**
 * 用户路由
 * 对齐前端 api/user-api.js 调用路径：
 *   POST /api/user/login
 *   GET  /api/user/profile
 *   POST /api/user/profile
 *   POST /api/user/location
 */

var express = require('express')
var router = express.Router()
var response = require('../middleware/response')
var mock = require('../mock/data')

// 辅助函数：构建前端期望的 user 对象
function buildUser(raw) {
  if (!raw) return null
  return {
    id: raw.id,
    role: raw.role,
    nickname: raw.nickname,
    name: raw.nickname,
    avatarUrl: raw.avatarUrl || '',
    phone: raw.phone,
    city: raw.city,
    lat: raw.lat,
    lng: raw.lng,
    credibility: {
      level: raw.credibility_level || raw.credibility_level || '普通',
      totalOrders: raw.totalOrders || 0,
      rejectCount: raw.rejectCount || 0
    },
    rating: raw.rating || 0,
    reviewCount: raw.reviewCount || 0,
    intro: raw.intro || '',
    tags: raw.tags || [],
    serviceYears: raw.serviceYears || 0,
    totalIncome: raw.totalIncome || 0,
    orderHistoryCount: raw.totalOrders || 0,
    withdrawBalance: raw.withdrawBalance || 0,
    balance: raw.balance || 0,
    goodReviewRate: raw.goodReviewRate ? raw.goodReviewRate + '%' : '0%',
    reputation: raw.credibility_level || '普通',
    roleText: raw.role === 'company' ? '企业用户' : '认证家政阿姨'
  }
}

/**
 * POST /api/user/login
 * 微信登录授权（占位 Mock）
 */
router.post('/login', function(req, res) {
  var phone = (req.body && req.body.phone) || ''
  var role = (req.body && req.body.role) || 'nanny'

  if (!phone) {
    return response.badRequest(res, '手机号不能为空')
  }

  // 查找用户
  var user = mock.users.find(function(u) {
    return u.phone === phone && u.role === role
  })

  if (!user) {
    // 自动创建新用户（Mock 模式）
    user = {
      id: mock.users.length + 1,
      phone: phone,
      role: role,
      nickname: role === 'company' ? '新公司' : '新阿姨',
      avatarUrl: '',
      city: '昆明市',
      lat: 25.0389,
      lng: 102.7183,
      credibility_level: '普通',
      totalOrders: 0,
      rejectCount: 0,
      rating: 0,
      reviewCount: 0,
      goodReviewRate: 0,
      serviceYears: 0,
      intro: '',
      tags: [],
      balance: 0,
      totalIncome: 0,
      withdrawBalance: 0,
      token: 'mock_token_' + Date.now(),
      status: 1
    }
    mock.users.push(user)
  }

  var token = 'mock_token_' + user.id + '_' + Date.now()
  user.token = token

  response.ok(res, {
    token: token,
    user: buildUser(user)
  })
})

/**
 * GET /api/user/profile
 * 获取当前用户信息
 */
router.get('/profile', function(req, res) {
  var userId = (req.user && req.user.id) || 2
  var user = mock.users.find(function(u) { return u.id === userId })

  if (!user) {
    return response.notFound(res, '用户不存在')
  }

  response.ok(res, buildUser(user))
})

/**
 * POST /api/user/profile
 * 更新用户信息
 */
router.post('/profile', function(req, res) {
  var userId = (req.user && req.user.id) || 2
  var user = mock.users.find(function(u) { return u.id === userId })

  if (!user) {
    return response.notFound(res, '用户不存在')
  }

  var data = req.body || {}
  if (data.nickname) user.nickname = data.nickname
  if (data.avatarUrl) user.avatarUrl = data.avatarUrl
  if (data.intro) user.intro = data.intro

  response.ok(res, { success: true })
})

/**
 * POST /api/user/location
 * 更新用户位置
 */
router.post('/location', function(req, res) {
  var userId = (req.user && req.user.id) || 2
  var user = mock.users.find(function(u) { return u.id === userId })

  if (!user) {
    return response.notFound(res, '用户不存在')
  }

  var data = req.body || {}
  if (data.lat) user.lat = data.lat
  if (data.lng) user.lng = data.lng

  response.ok(res, { success: true })
})

module.exports = router
