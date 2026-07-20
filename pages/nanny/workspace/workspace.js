var nannyStore = require('../../../store/nanny-store')
var constants = require('../../../models/constants')

Page({
  data: {
    statsItems: [],
    statusTabs: ['全部任务', '进行中', '待上传', '审核中', '已完成'],
    activeTab: 0,
    filteredList: []
  },

  onLoad: function() {
    var self = this
    nannyStore.loadStats().then(function(stats) {
      self.setData({
        statsItems: [
          { value: stats.todayOrders, label: '今日抢单' },
          { value: stats.monthOrders, label: '本月抢单' },
          { value: stats.completionRate, label: '完成率', highlight: true }
        ]
      })
    })
    nannyStore.loadWorkspaceTasks().then(function(list) {
      self.setData({ filteredList: list })
    })
  },

  onTabTap: function(e) {
    var idx = e.currentTarget.dataset.index
    var tab = this.data.statusTabs[idx]
    var all = nannyStore.get('workspaceTasks') || []
    var filtered = tab === '全部任务' ? all : all.filter(function(t) { return t.status === tab })
    this.setData({ activeTab: idx, filteredList: filtered })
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
  },

  onUpload: function(e) {
    var id = e.detail.id
    wx.chooseMedia({
      count: 3,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: function() {
        wx.showToast({ title: '照片已上传', icon: 'success' })
      }
    })
  }
})
