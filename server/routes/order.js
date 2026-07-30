/**
 * 订单路由
 * 对齐前端 api/order-api.js 调用路径：
 *   GET  /api/order/list         订单列表
 *   GET  /api/order/detail       订单详情
 *   POST /api/order/publish      发布订单
 *   POST /api/order/grab         抢单
 *   POST /api/order/upload-photo 上传验收照片
 *   POST /api/order/audit        审核订单
 */

var express = require('express')
var router = express.Router()
var response = require('../middleware/response')
var mock = require('../mock/data')

var ORDER_STATUS = ['待匹配', '进行中', '待上传', '审核中', '已完成', '驳回重做', '已取消']

// 辅助：生成订单列表项（与 models/order.js createOrder 对齐）
function orderToList(raw) {
  return {
    id: raw.id,
    companyId: raw.companyId,
    nannyId: raw.nannyId,
    serviceCode: raw.serviceCode,
    serviceName: raw.serviceName,
    serviceType: raw.serviceType || raw.serviceName,
    title: raw.title,
    duration: raw.duration,
    price: raw.price,
    time: raw.startTime,
    date: raw.date || '',
    publishedAt: raw.publishedAt,
    status: raw.status,
    addressShort: raw.addressShort,
    addressFull: raw.addressFull,
    addressExtra: raw.addressExtra,
    lat: raw.lat,
    lng: raw.lng,
    distance: raw.distance,
    requirements: raw.requirements || '',
    remark: raw.remark || '',
    isUrgent: raw.isUrgent || false,
    bonus: raw.bonus || 0,
    iconType: raw.iconType || 'cleaning',
    pictureUpload: raw.pictureUpload || false,
    photos: raw.photos || [],
    rejectReason: raw.rejectReason || '',
    nannyName: raw.nannyName || ''
  }
  if (!item.photos) item.photos = []
  return item
}

// 辅助：生成订单详情
function orderToDetail(raw) {
  var item = orderToList(raw)
  // 详情页额外字段
  item.address = {
    text: raw.addressFull || raw.addressShort || '',
    lat: raw.lat || 0,
    lng: raw.lng || 0
  }
  item.waitTime = ''
  item.createdAt = raw.publishedAt
  item.updatedAt = raw.publishedAt
  return item
}

/**
 * GET /api/order/list
 * 查询订单列表
 * Query: status(可选), nannyId(可选), companyId(可选), serviceCode(可选)
 */
router.get('/list', function(req, res) {
  var params = req.query || {}
  var list = mock.orders.slice()

  // 按状态筛选（支持英文别名映射到中文）
  var statusAliases = {
    'active': '进行中',
    'pending': '待匹配',
    'upload': '待上传',
    'auditing': '审核中',
    'completed': '已完成',
    'rejected': '驳回重做',
    'cancelled': '已取消'
  }
  if (params.status) {
    var targetStatus = statusAliases[params.status] || params.status
    list = list.filter(function(o) { return o.status === targetStatus })
  }

  // 按阿姨筛选（用于工作台）
  if (params.nannyId) {
    var nid = String(params.nannyId)
    list = list.filter(function(o) { return String(o.nannyId) === nid })
  }

  // 按公司筛选
  if (params.companyId) {
    var cid = String(params.companyId)
    list = list.filter(function(o) { return String(o.companyId) === cid })
  }

  // 按服务类型筛选
  if (params.serviceCode) {
    list = list.filter(function(o) { return o.serviceCode === params.serviceCode })
  }

  // 按发布时间倒序
  list.sort(function(a, b) {
    return new Date(b.publishedAt) - new Date(a.publishedAt)
  })

  // 分页（默认 10 条）
  var page = parseInt(params.page) || 1
  var pageSize = parseInt(params.pageSize) || 10
  var start = (page - 1) * pageSize
  var paged = list.slice(start, start + pageSize)

  response.ok(res, paged.map(orderToList))
})

/**
 * GET /api/order/detail
 * 查询订单详情
 * Query: id
 */
router.get('/detail', function(req, res) {
  var id = req.query.id || ''
  if (!id) {
    return response.badRequest(res, '订单ID不能为空')
  }

  var order = mock.orders.find(function(o) { return o.id === id })
  if (!order) {
    return response.notFound(res, '订单不存在')
  }

  response.ok(res, orderToDetail(order))
})

/**
 * POST /api/order/publish
 * 发布新订单（公司端）
 */
router.post('/publish', function(req, res) {
  var data = req.body || {}
  var newId = 'T' + Date.now()

  var order = {
    id: newId,
    companyId: (req.user && req.user.id) || 1,
    nannyId: null,
    serviceCode: data.serviceCode || 'daily',
    serviceName: data.serviceName || '日常保洁',
    serviceType: data.serviceName || '日常保洁',
    title: data.title || (data.serviceName || '日常保洁') + ' 服务',
    duration: data.duration || 2,
    price: data.price || 80,
    addressShort: data.addressShort || data.address || '',
    addressFull: data.addressFull || data.address || '',
    addressExtra: data.addressExtra || '',
    lat: data.lat || 0,
    lng: data.lng || 0,
    distance: data.distance || 0,
    startTime: data.startTime || '',
    date: data.date || '',
    publishedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
    status: '待匹配',
    requirements: data.requirements || '',
    remark: data.remark || '',
    isUrgent: data.isUrgent || false,
    bonus: data.bonus || 0,
    iconType: data.iconType || 'cleaning',
    pictureUpload: false,
    photos: []
  }

  mock.orders.unshift(order)
  response.ok(res, { id: newId, success: true })
})

/**
 * POST /api/order/grab
 * 阿姨抢单
 * Body: orderId, nannyId
 */
router.post('/grab', function(req, res) {
  var data = req.body || {}
  var orderId = data.orderId || data.id
  var nannyId = data.nannyId || ((req.user && req.user.id) || 2)

  if (!orderId) {
    return response.badRequest(res, '订单ID不能为空')
  }

  var order = mock.orders.find(function(o) { return o.id === orderId })
  if (!order) {
    return response.notFound(res, '订单不存在')
  }

  if (order.status !== '待匹配') {
    return response.fail(res, '订单已被接单或已取消', 400)
  }

  // 标记为已抢（状态流转：待匹配 → 进行中）
  order.nannyId = nannyId
  order.status = '进行中'
  order.publishedAt = order.publishedAt

  response.ok(res, { success: true, orderId: orderId })
})

/**
 * POST /api/order/upload-photo
 * 上传验收照片
 * Body: orderId, photos
 */
router.post('/upload-photo', function(req, res) {
  var data = req.body || {}
  var orderId = data.orderId || data.id
  var photos = data.photos || []

  if (!orderId) {
    return response.badRequest(res, '订单ID不能为空')
  }

  var order = mock.orders.find(function(o) { return o.id === orderId })
  if (!order) {
    return response.notFound(res, '订单不存在')
  }

  order.photos = photos
  order.pictureUpload = true
  // 状态流转：进行中 → 审核中
  order.status = '审核中'

  response.ok(res, { success: true })
})

/**
 * POST /api/order/audit
 * 公司端审核订单
 * Body: orderId, isPass, rejectReason
 */
router.post('/audit', function(req, res) {
  var data = req.body || {}
  var orderId = data.orderId || data.id
  var isPass = data.isPass !== false && data.isPass !== 'false'
  var rejectReason = data.rejectReason || ''

  if (!orderId) {
    return response.badRequest(res, '订单ID不能为空')
  }

  var order = mock.orders.find(function(o) { return o.id === orderId })
  if (!order) {
    return response.notFound(res, '订单不存在')
  }

  if (isPass) {
    order.status = '已完成'
    order.rejectReason = ''
  } else {
    order.status = '驳回重做'
    order.rejectReason = rejectReason
  }

  response.ok(res, { success: true })
})

module.exports = router
