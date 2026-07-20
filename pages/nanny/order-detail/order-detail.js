var orderService = require('../../../services/order-service')

Page({
  data: {
    order: null
  },

  onLoad: function(options) {
    var self = this
    var id = options.id
    orderService.getDetail(id).then(function(order) {
      self.setData({ order: order })
    })
  },

  onShare: function() {
    wx.showShareMenu({ withShareTicket: true, menus: ['shareAppMessage'] })
  },

  onShareAppMessage: function() {
    var order = this.data.order
    return {
      title: '【喜云家政】' + (order ? order.title : '优质家政服务'),
      path: '/pages/nanny/order-detail/order-detail?id=' + (order ? order.id : '')
    }
  },

  onNavigate: function() {
    var order = this.data.order
    if (order) {
      wx.showModal({
        title: '导航提示',
        content: '即将打开地图导航至：' + order.address.text,
        confirmText: '打开导航',
        success: function(res) {
          if (res.confirm) {
            wx.showToast({ title: '正在打开地图...', icon: 'loading' })
          }
        }
      })
    }
  },

  onGrab: function() {
    var order = this.data.order
    if (order) {
      wx.showModal({
        title: '确认抢单',
        content: order.title + '\n' + order.address.text + '\n¥' + order.price,
        confirmText: '立即抢单',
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
