var nannyStore = require('../../../store/nanny-store')
var userService = require('../../../services/user-service')

Page({
  data: {
    user: null,
    wechatId: 'xiyunjiazheng',
    profileProgress: 80,
    evaluationCount: 128,
    level: 3,
    messageCount: 3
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

  onCompleteProfile: function() {
    wx.showToast({ title: '完善个人资料', icon: 'none' })
  },

  onInvite: function() {
    wx.showToast({ title: '邀请好友功能开发中', icon: 'none' })
  },

  onVerify: function() {
    wx.showToast({ title: '已完成实名认证', icon: 'none' })
  },

  onMyEvaluation: function() {
    wx.showToast({ title: '我的评价', icon: 'none' })
  },

  onMyScore: function() {
    wx.showToast({ title: '我的等级', icon: 'none' })
  },

  onServiceSkills: function() {
    wx.showToast({ title: '服务技能', icon: 'none' })
  },

  onServiceArea: function() {
    wx.showToast({ title: '服务区域', icon: 'none' })
  },

  onServiceAlbum: function() {
    wx.showToast({ title: '我的相册', icon: 'none' })
  },

  onTraining: function() {
    wx.showToast({ title: '培训中心', icon: 'none' })
  },

  onTools: function() {
    wx.showToast({ title: '服务工具', icon: 'none' })
  },

  onStandard: function() {
    wx.showToast({ title: '服务规范', icon: 'none' })
  },

  onHelp: function() {
    wx.showToast({ title: '帮助中心', icon: 'none' })
  },

  onFeedback: function() {
    wx.showToast({ title: '意见反馈', icon: 'none' })
  },

  onOrderNotice: function() {
    wx.showToast({ title: '订单通知', icon: 'none' })
  },

  onMessageCenter: function() {
    wx.showToast({ title: '消息中心', icon: 'none' })
  },

  onContactService: function() {
    wx.showToast({ title: '联系客服', icon: 'none' })
  },

  onSettings: function() {
    wx.showToast({ title: '设置', icon: 'none' })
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
