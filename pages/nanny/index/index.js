var nannyStore = require('../../../store/nanny-store')
var orderService = require('../../../services/order-service')
var constants = require('../../../models/constants')

Page({
  data: {
    categories: constants.CATEGORIES,
    activeCategory: 0,
    filteredList: [],
    leftCol: [],
    rightCol: []
  },

  onLoad: function() {
    var self = this
    nannyStore.loadOrders().then(function(list) {
      self.refreshColumns(list)
    })
  },

  onPullDownRefresh: function() {
    var self = this
    nannyStore.loadOrders().then(function(list) {
      self.refreshColumns(list)
      wx.stopPullDownRefresh()
      wx.showToast({ title: '刷新成功', icon: 'success' })
    })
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
    var index = e.detail.index
    var filtered = nannyStore.filterByCategory(index, this.data.categories)
    this.setData({ activeCategory: index })
    this.refreshColumns(filtered)
  },

  onCardTap: function(e) {
    var id = e.detail.id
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
    var id = e.detail.id
    var self = this

    wx.showModal({
      title: '确认抢单',
      content: '确定要抢下这个订单吗？',
      confirmText: '抢单',
      confirmColor: '#0077CC',
      success: function(res) {
        if (res.confirm) {
          wx.vibrateShort({ type: 'medium' })
          nannyStore.grabOrder(id).then(function() {
            wx.showToast({ title: '抢单成功', icon: 'success' })
            var list = nannyStore.get('filteredList')
            self.refreshColumns(list)
          })
        }
      }
    })
  }
})
