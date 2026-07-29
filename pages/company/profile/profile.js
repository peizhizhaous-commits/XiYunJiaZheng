Page({
  data: {
    company: null,
    noticeCount: 2
  },

  onLoad: function() {
    this.setData({
      company: {
        shortName: '喜云家政',
        fullName: '喜云家政服务有限公司',
        creditLabel: '信誉良好 ⭐⭐⭐⭐',
        totalOrders: 328,
        goodRate: '98%',
        verified: true,
        wechat: 'xiyun-manager'
      }
    })
  },

  onShow: function() {
    // Tabbar 已使用自定义组件，无需 getTabBar
  },

  onInvite: function() {
    wx.showToast({ title: '邀请链接已复制', icon: 'success' })
  },

  onVerify: function() {
    wx.showToast({ title: '企业已完成认证', icon: 'none' })
  },

  onCopyWechat: function() {
    var self = this
    wx.setClipboardData({
      data: self.data.company.wechat,
      success: function() {
        wx.showToast({ title: '微信号已复制', icon: 'success' })
      }
    })
  },

  onReviewManage: function() {
    wx.showToast({ title: '评价管理 开发中', icon: 'none' })
  },

  onInvoice: function() {
    wx.showToast({ title: '发票管理 开发中', icon: 'none' })
  },

  onContract: function() {
    wx.showToast({ title: '合同协议 开发中', icon: 'none' })
  },

  onDataStats: function() {
    wx.showToast({ title: '数据统计 开发中', icon: 'none' })
  },

  onCompanySettings: function() {
    wx.showToast({ title: '公司信息设置', icon: 'none' })
  },

  onNotice: function() {
    wx.showToast({ title: '消息通知', icon: 'none' })
  },

  onHelp: function() {
    wx.showToast({ title: '帮助中心', icon: 'none' })
  },

  onFeedback: function() {
    wx.showToast({ title: '意见反馈', icon: 'none' })
  }
})
