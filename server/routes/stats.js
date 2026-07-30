/**
 * 统计路由
 * 对齐前端 API：
 *   GET /api/stats/nanny    阿姨端统计
 *   GET /api/stats/company  公司端统计
 */

var express = require('express')
var router = express.Router()
var response = require('../middleware/response')
var mock = require('../mock/data')

/**
 * GET /api/stats/nanny
 * 阿姨端统计数据
 */
router.get('/nanny', function(req, res) {
  // Mock：生成模拟数据
  var data = {
    todayOrders: 12,
    todayIncome: 360,
    todayIncomeChange: '+60',
    monthIncome: 2560,
    lastMonthIncome: 1980,
    monthOrders: 32,
    lastMonthOrders: 28,
    completionRate: '96%'
  }

  response.ok(res, data)
})

/**
 * GET /api/stats/company
 * 公司端统计数据
 */
router.get('/company', function(req, res) {
  // 基于 mock 数据计算统计
  var totalOrders = mock.orders.length
  var pendingCount = mock.orders.filter(function(o) { return o.status === '待匹配' }).length
  var ongoingCount = mock.orders.filter(function(o) { return o.status === '进行中' }).length
  var auditCount = mock.orders.filter(function(o) { return o.status === '审核中' }).length
  var completedCount = mock.orders.filter(function(o) { return o.status === '已完成' }).length

  var data = {
    // 核心指标
    monthOrders: totalOrders,
    matchRate: '96%',
    completionRate: '88%',
    avgAuditTime: '2h',

    // 今日数据
    todayPublished: 8,
    pendingAudit: auditCount,
    activeNannies: mock.users.filter(function(u) { return u.role === 'nanny' }).length,

    // 订单状态分布
    statusData: [
      { label: '进行中', count: ongoingCount, percent: 35, color: '#3B82F6' },
      { label: '待审核', count: auditCount, percent: 24, color: '#F59E0B' },
      { label: '已归档', count: completedCount, percent: 41, color: '#10B981' }
    ],

    // 服务类型占比
    serviceData: [
      { label: '日常保洁', count: 8, percent: 40, color: '#0077CC' },
      { label: '深度保洁', count: 5, percent: 25, color: '#FA8C16' },
      { label: '开荒保洁', count: 3, percent: 15, color: '#722ED1' },
      { label: '玻璃清洗', count: 3, percent: 15, color: '#13C2C2' },
      { label: '家电清洗', count: 1, percent: 5, color: '#FF4D4F' }
    ],

    // 活跃阿姨 TOP5
    topNannies: mock.users
      .filter(function(u) { return u.role === 'nanny' })
      .sort(function(a, b) { return b.totalOrders - a.totalOrders })
      .slice(0, 5)
      .map(function(u, i) {
        return {
          rank: i + 1,
          id: u.id,
          name: u.nickname,
          avatar: u.avatarUrl,
          level: u.credibility_level,
          score: u.rating,
          orderCount: u.totalOrders
        }
      })
  }

  response.ok(res, data)
})

module.exports = router
