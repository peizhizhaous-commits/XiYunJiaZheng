var nannyStore = require('../../../store/nanny-store')
var orderService = require('../../../services/order-service')
var constants = require('../../../models/constants')

Page({
  data: {
    city: '昆明市官渡区',
    categories: constants.CATEGORIES,
    activeCategory: 0,
    filteredList: [],
    leftCol: [],
    rightCol: [],
    statusBarHeight: 20,
    capsuleWidth: 80,
    scrollViewHeight: 0,
    scrollTop: 0
  },

  onLoad: function() {
    var self = this
    var sysInfo = wx.getSystemInfoSync()
    var menuButtonInfo = wx.getMenuButtonBoundingClientRect()
    var sBar = sysInfo.statusBarHeight || 20
    // WXML 导航栏有 padding-top:sBar + height:sBar+44 (content-box)，实际渲染高度 = 2*sBar + 44
    var navHeight = sBar + (sBar + 44)
    var categoryHeight = 80
    var scrollHeight = sysInfo.windowHeight - navHeight - categoryHeight
    self.setData({
      statusBarHeight: sBar,
      capsuleWidth: menuButtonInfo.width || 80,
      scrollViewHeight: scrollHeight
    })
    nannyStore.loadOrders().then(function(list) {
      list = list.sort(function(a, b) { return a.distance - b.distance })
      list = self.processOrders(list)
      self.refreshColumns(list)
    })
  },

  onPullDownRefresh: function() {
    var self = this
    nannyStore.loadOrders().then(function(list) {
      list = list.sort(function(a, b) { return a.distance - b.distance })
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
      if (diffMinutes < 60) {
        item.isNew = true
        item.publishTimeText = '刚刚发布'
      } else {
        item.isNew = false
        var hours = Math.floor(diffMinutes / 60)
        item.publishTimeText = hours + 'h前发布'
      }
      item.serviceTimeText = self.formatServiceTime(item.date)
      item.isUrgent = item.isUrgent || false
      item.bonus = item.bonus || 0
      return item
    })
  },

  formatServiceTime: function(dateStr) {
    if (!dateStr) return '待定'
    var parts = dateStr.split(' ')
    var datePart = parts[0] || ''
    var timePart = parts[1] || ''
    if (datePart === '现在') {
      return '现在去'
    } else if (datePart === '今天') {
      if (!timePart) return '今天'
      var hour = parseInt(timePart.split(':')[0]) || 0
      var minute = parseInt(timePart.split(':')[1]) || 0
      if (minute > 0) {
        return '今天' + hour + '点' + minute + '分'
      } else {
        return '今天' + hour + '点'
      }
    } else if (datePart === '明天') {
      if (!timePart) return '明天'
      var hour = parseInt(timePart.split(':')[0]) || 0
      var minute = parseInt(timePart.split(':')[1]) || 0
      if (hour < 12) {
        if (minute > 0) {
          return '明天上午' + hour + '点' + minute + '分'
        } else {
          return '明天上午' + hour + '点'
        }
      } else {
        if (minute > 0) {
          return '明天下午' + (hour - 12) + '点' + minute + '分'
        } else {
          return '明天下午' + (hour - 12) + '点'
        }
      }
    } else if (datePart === '后天') {
      if (!timePart) return '后天'
      var hour = parseInt(timePart.split(':')[0]) || 0
      var minute = parseInt(timePart.split(':')[1]) || 0
      if (minute > 0) {
        return '后天' + hour + '点' + minute + '分'
      } else {
        return '后天' + hour + '点'
      }
    } else if (datePart === '大后天') {
      if (!timePart) return '大后天'
      var hour = parseInt(timePart.split(':')[0]) || 0
      var minute = parseInt(timePart.split(':')[1]) || 0
      if (minute > 0) {
        return '大后天' + hour + '点' + minute + '分'
      } else {
        return '大后天' + hour + '点'
      }
    } else {
      if (!timePart) return datePart
      var hour = parseInt(timePart.split(':')[0]) || 0
      var minute = parseInt(timePart.split(':')[1]) || 0
      var dateParts = datePart.split('-')
      var month = dateParts[1] || ''
      var day = dateParts[2] || ''
      if (minute > 0) {
        return month + '月' + day + '日' + hour + '点' + minute + '分'
      } else {
        return month + '月' + day + '日' + hour + '点'
      }
    }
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
    filtered = filtered.sort(function(a, b) { return a.distance - b.distance })
    filtered = this.processOrders(filtered)
    this.setData({ activeCategory: index })
    this.refreshColumns(filtered)
  },

  onCardTap: function(e) {
    var id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/nanny/order-detail/order-detail?id=' + id })
  },

  onScroll: function(e) {
    // 优化：防抖处理，避免频繁 setData
    var newTop = e.detail.scrollTop
    if (Math.abs(newTop - this.data.scrollTop) > 50) {
      this.setData({ scrollTop: newTop })
    }
  },

  onShow: function() {
    var self = this
    // 修复顶部空白：用 setTimeout 而非 nextTick，确保 scroll-view 完成第一次 setData 渲染后再归零
    // 先设为大值强制触发 scroll-top 更新（避免原值为 0 时 0→0 不触发）
    self.setData({ scrollTop: 10000 })
    setTimeout(function() {
      self.setData({ scrollTop: 0 })
    }, 80)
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
