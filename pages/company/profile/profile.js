var userService = require('../../../services/user-service')

Page({
  data: {
    statsItems: [],
    menuList: [
      { id: 1, title: '订单管理', icon: '📋', badge: 0 },
      { id: 2, title: '成员管理', icon: '👥', badge: 0 },
      { id: 3, title: '通知设置', icon: '🔔', badge: 0 },
      { id: 4, title: '安全中心', icon: '🔒', badge: 0 }
    ]
  },

  onLoad: function() {
    this.setData({
      statsItems: [
        { value: '5,000.00', prefix: '¥', label: '担保金余额' },
        { value: '328', label: '累计发布' }
      ]
    })
  },

  onShow: function() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 2 })
    }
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
