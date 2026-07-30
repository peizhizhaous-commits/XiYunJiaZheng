/**
 * 喜云家政派单平台 - 后端 API 服务入口
 * Express 4.x + Mock 数据
 *
 * 启动方式: node server/app.js
 * 默认端口: 3000
 * 前端访问: http://localhost:3000/api/*
 */

var express = require('express')
var cors = require('cors')
var response = require('./middleware/response')

var userRoutes = require('./routes/user')
var orderRoutes = require('./routes/order')
var statsRoutes = require('./routes/stats')

var app = express()
var PORT = process.env.PORT || 3000

// 中间件
app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

// 请求日志
app.use(function(req, res, next) {
  var start = Date.now()
  res.on('finish', function() {
    var duration = Date.now() - start
    console.log('[' + new Date().toISOString() + '] ' + req.method + ' ' + req.originalUrl + ' → ' + res.statusCode + ' (' + duration + 'ms)')
  })
  next()
})

// 健康检查
app.get('/health', function(req, res) {
  response.ok(res, {
    service: 'xiyun-jiazheng-api',
    version: '0.0.3',
    status: 'ok',
    uptime: process.uptime()
  })
})

// API 路由
app.use('/api/user', userRoutes)
app.use('/api/order', orderRoutes)
app.use('/api/stats', statsRoutes)

// 404 兜底
app.use(function(req, res) {
  response.notFound(res, '接口不存在: ' + req.method + ' ' + req.originalUrl)
})

// 全局错误处理
app.use(function(err, req, res, next) {
  console.error('[ERROR]', err)
  response.fail(res, err.message || '服务器内部错误', 500)
})

// 启动
app.listen(PORT, function() {
  console.log('')
  console.log('╔══════════════════════════════════════════╗')
  console.log('║   喜云家政派单平台 - API 服务已启动       ║')
  console.log('║   版本: V0.0.3                           ║')
  console.log('║   端口: ' + PORT + '                               ║')
  console.log('║   环境: Mock 数据模式                     ║')
  console.log('╚══════════════════════════════════════════╝')
  console.log('')
  console.log('  API 端点:')
  console.log('    POST /api/user/login          登录')
  console.log('    GET  /api/user/profile        用户信息')
  console.log('    POST /api/user/profile        更新资料')
  console.log('    POST /api/user/location       更新位置')
  console.log('    GET  /api/order/list          订单列表')
  console.log('    GET  /api/order/detail        订单详情')
  console.log('    POST /api/order/publish       发布订单')
  console.log('    POST /api/order/grab          抢单')
  console.log('    POST /api/order/upload-photo  上传照片')
  console.log('    POST /api/order/audit         审核订单')
  console.log('    GET  /api/stats/nanny         阿姨统计')
  console.log('    GET  /api/stats/company       公司统计')
  console.log('')
  console.log('  健康检查: http://localhost:' + PORT + '/health')
  console.log('')
})
