var orderService = require('../../../services/order-service')

Page({
  data: {
    order: null,
    isExpanded: false
  },

  onLoad: function(options) {
    var self = this
    var id = options.id
    orderService.getDetail(id).then(function(order) {
      order = self.processOrder(order)
      self.setData({ order: order })
    })
  },

  processOrder: function(order) {
    var mock = require('../../../utils/mock')
    var config = mock.serviceConfig.find(function(c) { return c.serviceCode === order.serviceCode })
    if (config) {
      order.tagBgColor = config.tagBgColor
      order.tagTextColor = config.tagTextColor
    } else {
      order.tagBgColor = '#E6F7FF'
      order.tagTextColor = '#1677FF'
    }
    
    if (order.requirements) {
      order.requirementTags = order.requirements.split('、').filter(function(t) { return t.trim() })
    } else {
      order.requirementTags = []
    }
    
    var now = new Date().getTime()
    var publishTime = this.parseTime(order.publishedAt)
    var diffMinutes = Math.floor((now - publishTime) / 60000)
    if (diffMinutes < 5) {
      order.isNew = true
      order.publishTimeText = '刚刚发布'
    } else if (diffMinutes < 60) {
      order.isNew = false
      order.publishTimeText = diffMinutes + '分钟前发布'
    } else {
      order.isNew = false
      order.publishTimeText = Math.floor(diffMinutes / 60) + '小时前发布'
    }
    
    return order
  },

  parseTime: function(timeStr) {
    if (!timeStr) return new Date().getTime()
    var parts = timeStr.split(' ')
    var dateParts = parts[0].split('-')
    var timeParts = parts[1].split(':')
    return new Date(dateParts[0], dateParts[1] - 1, dateParts[2], timeParts[0], timeParts[1]).getTime()
  },

  onBack: function() {
    wx.navigateBack()
  },

  onShare: function() {
    wx.showShareMenu({ withShareTicket: true, menus: ['shareAppMessage'] })
  },

  onShareAppMessage: function() {
    var order = this.data.order
    return {
      title: '【喜云家政】' + (order ? order.title : '优质家政服务'),
      path: '/pages/nanny/index/index'
    }
  },

  onNavigate: function() {
    var order = this.data.order
    if (order) {
      wx.showModal({
        title: '导航提示',
        content: '即将打开地图导航至：' + order.addressFull,
        confirmText: '打开导航',
        success: function(res) {
          if (res.confirm) {
            wx.showToast({ title: '正在打开地图...', icon: 'loading' })
          }
        }
      })
    }
  },

  onExpand: function() {
    this.setData({ isExpanded: !this.data.isExpanded })
  },

  onCopy: function() {
    var order = this.data.order
    if (order) {
      wx.setClipboardData({
        data: order.id,
        success: function() {
          wx.showToast({ title: '已复制', icon: 'success' })
        }
      })
    }
  },

  onGrab: function() {
    var order = this.data.order
    if (order) {
      wx.showModal({
        title: '确认抢单',
        content: '确定接此单吗？确认后将锁定订单！\n\n' + order.title + '\n' + order.addressFull + '\n¥' + order.price,
        confirmText: '确认抢单',
        confirmColor: '#2563EB',
        success: function(res) {
          if (res.confirm) {
            wx.vibrateShort({ type: 'medium' })
            wx.showToast({ title: '抢单成功！', icon: 'success' })
          }
        }
      })
    }
  }
})
