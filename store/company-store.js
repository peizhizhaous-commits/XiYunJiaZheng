var Store = require('./store')
var orderApi = require('../api/order-api')
var userApi = require('../api/user-api')

var companyStore = new Store({
  currentCompany: null,
  pendingMatchList: [],
  pendingAuditList: [],
  recentCompleted: [],
  nannyList: [],
  stats: {
    todayPublished: 0,
    pendingMatch: 0,
    pendingAudit: 0
  },
  metrics: {
    monthOrders: 0,
    matchRate: '0%',
    avgAuditTime: '0h'
  }
})

companyStore.loadStats = function() {
  var self = this
  return userApi.getCompanyStats().then(function(metrics) {
    self.set('metrics', metrics)
    return metrics
  })
}

companyStore.loadOrders = function() {
  var self = this
  return orderApi.getOrderList({ role: 'company' }).then(function(list) {
    var pending = list.filter(function(t) { return t.status === '待匹配' })
    var auditing = list.filter(function(t) { return t.status === '审核中' })
    var completed = list.filter(function(t) { return t.status === '已完成' })
    self.set('pendingMatchList', pending)
    self.set('pendingAuditList', auditing)
    self.set('recentCompleted', completed.slice(0, 3))
    self.set('stats', {
      todayPublished: list.length,
      pendingMatch: pending.length,
      pendingAudit: auditing.length
    })
    return list
  })
}

companyStore.publishOrder = function(data) {
  var self = this
  return orderApi.publishOrder(data).then(function() {
    return self.loadOrders()
  })
}

companyStore.auditPass = function(orderId) {
  var self = this
  return orderApi.auditOrder(orderId, true, '').then(function() {
    var list = self.get('pendingAuditList').filter(function(t) { return t.id !== orderId })
    self.set('pendingAuditList', list)
    return true
  })
}

companyStore.auditReject = function(orderId, reason) {
  var self = this
  return orderApi.auditOrder(orderId, false, reason).then(function() {
    var list = self.get('pendingAuditList').filter(function(t) { return t.id !== orderId })
    self.set('pendingAuditList', list)
    return true
  })
}

module.exports = companyStore
