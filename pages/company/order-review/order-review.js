Page({
  data: {
    order: null,
    photos: [],
    showRejectModal: false,
    rejectReasons: [
      { id: 'r1', label: '门窗未擦干净', checked: false },
      { id: 'r2', label: '地面有水渍', checked: false },
      { id: 'r3', label: '未清理垃圾', checked: false },
      { id: 'r4', label: '物品摆放不整齐', checked: false },
      { id: 'r5', label: '整体不符合要求', checked: false }
    ],
    otherReason: ''
  },

  onLoad: function(options) {
    var id = options.id || 'O003'
    this.setData({
      order: {
        id: id,
        serviceName: '日常保洁 · 2小时',
        time: '今日 09:00 - 11:00',
        address: '西城区金融街7号英蓝国际金融中心',
        price: 80,
        nannyName: '王阿姨',
        submitTime: '2026-07-29 11:05'
      },
      photos: [
        { id: 'p1', url: '', time: '2026-07-29 11:05', location: '西城区金融街7号' },
        { id: 'p2', url: '', time: '2026-07-29 11:06', location: '客厅' },
        { id: 'p3', url: '', time: '2026-07-29 11:06', location: '厨房' }
      ]
    })
  },

  onPreviewPhoto: function() {
    wx.showToast({ title: '查看大图', icon: 'none' })
  },

  onReject: function() {
    this.setData({ showRejectModal: true })
  },

  onCancelReject: function() {
    this.setData({ showRejectModal: false })
  },

  onToggleReason: function(e) {
    var id = e.currentTarget.dataset.id
    var list = this.data.rejectReasons.map(function(r) {
      if (r.id === id) {
        return { id: r.id, label: r.label, checked: !r.checked }
      }
      return r
    })
    this.setData({ rejectReasons: list })
  },

  onOtherReason: function(e) {
    this.setData({ otherReason: e.detail.value })
  },

  onConfirmReject: function() {
    var self = this
    var selected = this.data.rejectReasons.filter(function(r) { return r.checked })
    if (selected.length === 0 && !this.data.otherReason) {
      wx.showToast({ title: '请选择驳回原因', icon: 'none' })
      return
    }
    wx.showModal({
      title: '确认驳回',
      content: '驳回后订单将退回给阿姨，请谨慎操作。',
      confirmText: '确认驳回',
      confirmColor: '#DC2626',
      success: function(res) {
        if (res.confirm) {
          self.setData({ showRejectModal: false })
          wx.showToast({ title: '已驳回', icon: 'success' })
          setTimeout(function() {
            wx.navigateBack({ delta: 1 })
          }, 800)
        }
      }
    })
  },

  onPass: function() {
    var self = this
    wx.showModal({
      title: '验收通过',
      content: '确认通过该订单的验收？订单将归档，阿姨将获得好评加分。',
      confirmText: '通过验收',
      success: function(res) {
        if (res.confirm) {
          wx.showToast({ title: '验收通过', icon: 'success' })
          setTimeout(function() {
            wx.navigateBack({ delta: 1 })
          }, 800)
        }
      }
    })
  }
})
