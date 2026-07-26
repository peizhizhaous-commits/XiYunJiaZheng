var nannyStore = require('../../../store/nanny-store')
var userService = require('../../../services/user-service')

Page({
  data: {
    user: null,
    wechatId: 'xiyunjiazheng'
  },

  onLoad: function() {
    var self = this
    nannyStore.loadProfile().then(function(user) {
      self.setData({ user: user })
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

  onInvite: function() {
    wx.showToast({ title: '邀请好友功能开发中', icon: 'none' })
  },

  onServiceSkills: function() {
    wx.showToast({ title: '服务技能', icon: 'none' })
  },

  onServiceArea: function() {
    wx.showToast({ title: '服务区域', icon: 'none' })
  },

  onServiceAlbum: function() {
    wx.showToast({ title: '服务相册', icon: 'none' })
  },

  onTraining: function() {
    wx.showToast({ title: '培训中心', icon: 'none' })
  },

  onWithdraw: function() {
    wx.showToast({ title: '收益提现', icon: 'none' })
  },

  onIncomeDetail: function() {
    wx.showToast({ title: '收入明细', icon: 'none' })
  },

  onPersonalInfo: function() {
    wx.showToast({ title: '个人信息', icon: 'none' })
  },

  onMessage: function() {
    wx.showToast({ title: '消息通知', icon: 'none' })
  },

  onSettings: function() {
    wx.showToast({ title: '设置', icon: 'none' })
  },

  onContactService: function() {
    wx.showToast({ title: '联系客服', icon: 'none' })
  },

  onCopyWechat: function() {
    var self = this
    wx.setClipboardData({
      data: self.data.wechatId,
      success: function() {
        wx.showToast({ title: '微信号已复制', icon: 'success' })
      }
    })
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
