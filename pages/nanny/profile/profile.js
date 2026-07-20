var nannyStore = require('../../../store/nanny-store')
var userService = require('../../../services/user-service')

Page({
  data: {
    user: null,
    statsItems: [],
    menuList: [
      { id: 1, title: '消息通知', icon: '🔔', badge: 3 },
      { id: 2, title: '隐私政策', icon: '🔒', badge: 0 },
      { id: 3, title: '设置', icon: '⚙️', badge: 0 },
      { id: 4, title: '帮助中心', icon: '❓', badge: 0 }
    ]
  },

  onLoad: function() {
    var self = this
    nannyStore.loadProfile().then(function(user) {
      self.setData({
        user: user,
        statsItems: [
          { value: user.totalIncome, prefix: '¥', label: '累计收入' },
          { value: user.orderHistoryCount, unit: '单', label: '历史订单' }
        ]
      })
    })
  },

  onAvatarTap: function() {
    wx.showActionSheet({
      itemList: ['更换头像'],
      success: function() {
        wx.chooseMedia({
          count: 1,
          mediaType: ['image'],
          success: function() {
            wx.showToast({ title: '头像已更新', icon: 'success' })
          }
        })
      }
    })
  },

  onMenuTap: function(e) {
    var title = e.detail.title
    wx.showToast({ title: title, icon: 'none' })
  },

  onLogout: function() {
    wx.showModal({
      title: '退出登录',
      content: '确定退出当前账号吗？',
      confirmText: '退出',
      confirmColor: '#E74C3C',
      success: function(res) {
        if (res.confirm) {
          userService.logout()
        }
      }
    })
  }
})
