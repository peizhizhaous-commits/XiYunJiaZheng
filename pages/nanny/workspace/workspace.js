var nannyStore = require('../../../store/nanny-store')

Page({
  data: {
    todayIncome: 0,
    todayIncomeChange: '',
    monthIncome: 0,
    lastMonthIncome: 0,
    monthOrders: 0,
    lastMonthOrders: 0,
    currentUser: null,
    orderList: [],
    activeTab: 0,
    tabCounts: {
      all: 0,
      pending: 0,
      serving: 0,
      pendingReview: 0
    },
    filteredOrders: []
  },

  onLoad: function() {
    var self = this
    nannyStore.loadStats().then(function(stats) {
      self.setData({
        todayIncome: stats.todayIncome || 0,
        todayIncomeChange: stats.todayIncomeChange || '',
        monthIncome: stats.monthIncome || 0,
        lastMonthIncome: stats.lastMonthIncome || 0,
        monthOrders: stats.monthOrders || 0,
        lastMonthOrders: stats.lastMonthOrders || 0
      })
    })
    nannyStore.loadProfile().then(function(user) {
      self.setData({ currentUser: user })
    })
    nannyStore.loadWorkspaceTasks().then(function(list) {
      self.processOrders(list)
    })
  },

  processOrders: function(list) {
    var pending = list.filter(function(t) { return t.status === '进行中' })
    var serving = list.filter(function(t) { return t.status === '待上传' })
    var pendingReview = list.filter(function(t) { return t.status === '审核中' })
    var completed = list.filter(function(t) { return t.status === '已完成' })
    
    var all = pending.concat(serving).concat(pendingReview)
    
    this.setData({
      orderList: list,
      filteredOrders: all,
      tabCounts: {
        all: all.length,
        pending: pending.length,
        serving: serving.length,
        pendingReview: pendingReview.length
      }
    })
  },

  onTabTap: function(e) {
    var idx = e.currentTarget.dataset.index
    var list = this.data.orderList
    var filtered = []
    
    if (idx === 0) {
      filtered = list.filter(function(t) {
        return ['进行中', '待上传', '审核中'].indexOf(t.status) !== -1
      })
    } else if (idx === 1) {
      filtered = list.filter(function(t) { return t.status === '进行中' })
    } else if (idx === 2) {
      filtered = list.filter(function(t) { return t.status === '待上传' })
    } else if (idx === 3) {
      filtered = list.filter(function(t) { return t.status === '审核中' })
    }
    
    this.setData({ activeTab: idx, filteredOrders: filtered })
  },

  goToHome: function() {
    wx.switchTab({ url: '/pages/nanny/index/index' })
  },

  goToService: function(e) {
    var id = e.currentTarget.dataset.id
    wx.showToast({ title: '前往服务 ' + id, icon: 'none' })
  },

  goToUpload: function(e) {
    var id = e.currentTarget.dataset.id
    wx.chooseMedia({
      count: 3,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: function() {
        wx.showToast({ title: '照片已上传', icon: 'success' })
      }
    })
  },

  viewAllOrders: function() {
    wx.showToast({ title: '查看全部订单', icon: 'none' })
  },

  onNavigate: function(e) {
    var address = e.detail.address
    wx.showModal({
      title: '导航提示',
      content: '即将导航至：' + address,
      confirmText: '开始导航',
      success: function(res) {
        if (res.confirm) {
          wx.showToast({ title: '正在打开地图...', icon: 'loading' })
        }
      }
    })
  }
})
