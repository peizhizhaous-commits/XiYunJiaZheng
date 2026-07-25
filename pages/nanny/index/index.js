var nannyStore = require('../../../store/nanny-store')
var orderService = require('../../../services/order-service')
var constants = require('../../../models/constants')

Page({
  data: {
    city: '昆明市',
    categories: constants.CATEGORIES,
    activeCategory: 0,
    sortType: 'latest',
    filteredList: [],
    leftCol: [],
    rightCol: []
  },

  onLoad: function() {
    var self = this
    nannyStore.loadOrders().then(function(list) {
      list = list.sort(function(a, b) { return self.parseTime(b.publishedAt) - self.parseTime(a.publishedAt) })
      list = self.processOrders(list)
      self.refreshColumns(list)
    })
  },

  onPullDownRefresh: function() {
    var self = this
    nannyStore.loadOrders().then(function(list) {
      list = list.sort(function(a, b) { return self.parseTime(b.publishedAt) - self.parseTime(a.publishedAt) })
      list = self.processOrders(list)
      self.refreshColumns(list)
      wx.stopPullDownRefresh()
      wx.showToast({ title: '刷新成功', icon: 'success' })
    })
  },

  processOrders: function(list) {
    var self = this
    var now = new Date().getTime()
    return list.map(function(item) {
      var config = self.getServiceConfig(item.serviceCode)
      if (config) {
        item.tagBgColor = config.tagBgColor
        item.tagTextColor = config.tagTextColor
      } else {
        item.tagBgColor = '#E6F7FF'
        item.tagTextColor = '#1677FF'
      }
      item.requirementTags = self.extractRequirementTags(item.requirements)
      var publishTime = self.parseTime(item.publishedAt)
      var diffMinutes = Math.floor((now - publishTime) / 60000)
      if (diffMinutes < 5) {
        item.isNew = true
        item.publishTimeText = '刚刚发布'
      } else if (diffMinutes < 60) {
        item.isNew = false
        item.publishTimeText = diffMinutes + '分钟前发布'
      } else {
        item.isNew = false
        item.publishTimeText = Math.floor(diffMinutes / 60) + '小时前发布'
      }
      return item
    })
  },

  getServiceConfig: function(serviceCode) {
    var mock = require('../../../utils/mock')
    return mock.serviceConfig.find(function(c) { return c.serviceCode === serviceCode })
  },

  extractRequirementTags: function(requirements) {
    if (!requirements) return []
    return requirements.split('、').filter(function(t) { return t.trim() })
  },

  parseTime: function(timeStr) {
    if (!timeStr) return new Date().getTime()
    var parts = timeStr.split(' ')
    var dateParts = parts[0].split('-')
    var timeParts = parts[1].split(':')
    return new Date(dateParts[0], dateParts[1] - 1, dateParts[2], timeParts[0], timeParts[1]).getTime()
  },

  refreshColumns: function(list) {
    var cols = orderService.splitColumns(list)
    this.setData({
      filteredList: list,
      leftCol: cols.left,
      rightCol: cols.right
    })
  },

  onCategoryChange: function(e) {
    var index = e.currentTarget.dataset.index
    var cat = this.data.categories[index]
    var all = nannyStore.get('orderList') || []
    var filtered = cat === '全部' ? all : all.filter(function(t) { return t.serviceType === cat || t.serviceName === cat })
    filtered = filtered.sort(function(a, b) { return this.parseTime(b.publishedAt) - this.parseTime(a.publishedAt) }.bind(this))
    filtered = this.processOrders(filtered)
    this.setData({ activeCategory: index })
    this.refreshColumns(filtered)
  },

  onSortChange: function(e) {
    var type = e.currentTarget.dataset.type
    var list = nannyStore.get('orderList') || []
    var sorted = []
    var self = this
    
    if (type === 'distance') {
      sorted = list.sort(function(a, b) { return a.distance - b.distance })
    } else if (type === 'latest') {
      sorted = list.sort(function(a, b) { return self.parseTime(b.publishedAt) - self.parseTime(a.publishedAt) })
    } else {
      sorted = list
    }
    
    sorted = this.processOrders(sorted)
    this.setData({ sortType: type })
    this.refreshColumns(sorted)
  },

  onFilterTap: function() {
    wx.showToast({ title: '筛选功能开发中', icon: 'none' })
  },

  onCardTap: function(e) {
    var id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/nanny/order-detail/order-detail?id=' + id })
  },

  onShare: function(e) {
    wx.showShareMenu({ withShareTicket: true, menus: ['shareAppMessage'] })
  },

  onShareAppMessage: function() {
    return {
      title: '【喜云家政】优质家政服务',
      path: '/pages/nanny/index/index'
    }
  },

  onGrab: function(e) {
    var id = e.currentTarget.dataset.id
    var self = this

    wx.showModal({
      title: '确认抢单',
      content: '确定接此单吗？确认后将锁定订单！',
      confirmText: '确认抢单',
      confirmColor: '#2563EB',
      success: function(res) {
        if (res.confirm) {
          wx.vibrateShort({ type: 'medium' })
          nannyStore.grabOrder(id).then(function() {
            wx.showToast({ title: '抢单成功', icon: 'success' })
            var list = nannyStore.get('filteredList') || []
            list = self.processOrders(list)
            self.refreshColumns(list)
          })
        }
      }
    })
  },

  onScrollToLower: function() {
    wx.showToast({ title: '已加载全部订单', icon: 'none' })
  }
})
