var companyStore = require('../../../store/company-store')

Page({
  data: {
    statsItems: [],
    pendingMatchList: [],
    pendingAuditList: []
  },

  onLoad: function() {
    this.loadData()
  },

  onShow: function() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 0 })
    }
  },

  loadData: function() {
    var self = this
    companyStore.loadOrders().then(function() {
      self.setData({
        statsItems: [
          { value: companyStore.get('stats').todayPublished, label: '今日已发' },
          { value: companyStore.get('stats').pendingMatch, label: '待匹配' },
          { value: companyStore.get('stats').pendingAudit, label: '待验收' }
        ],
        pendingMatchList: companyStore.get('pendingMatchList'),
        pendingAuditList: companyStore.get('pendingAuditList')
      })
    })
  },

  onPublish: function() {
    wx.showToast({ title: '发布订单功能开发中', icon: 'none' })
  },

  onAuditPass: function(e) {
    var self = this
    var id = e.detail.id
    wx.showModal({
      title: '确认验收',
      content: '确定通过该订单的验收吗？',
      confirmText: '通过',
      success: function(res) {
        if (res.confirm) {
          companyStore.auditPass(id).then(function() {
            wx.showToast({ title: '验收通过', icon: 'success' })
            self.setData({ pendingAuditList: companyStore.get('pendingAuditList') })
          })
        }
      }
    })
  },

  onAuditReject: function(e) {
    var self = this
    var id = e.detail.id
    wx.showModal({
      title: '驳回订单',
      content: '确定驳回该订单吗？',
      confirmText: '驳回',
      confirmColor: '#E74C3C',
      success: function(res) {
        if (res.confirm) {
          companyStore.auditReject(id, '不符合要求').then(function() {
            wx.showToast({ title: '已驳回', icon: 'none' })
            self.setData({ pendingAuditList: companyStore.get('pendingAuditList') })
          })
        }
      }
    })
  }
})
