Page({
  data: {
    loaded: false,
    periodText: '本月',
    metrics: {
      monthOrders: 128,
      matchRate: '96%',
      completionRate: '88%',
      avgAuditTime: '2h'
    },
    statusData: [
      { label: '进行中', count: 12, percent: 35, color: '#3B82F6' },
      { label: '待审核', count: 8, percent: 24, color: '#F59E0B' },
      { label: '已归档', count: 15, percent: 41, color: '#10B981' }
    ],
    serviceTypes: [
      { name: '日常保洁', count: 62, percent: 48, color: '#3B82F6' },
      { name: '深度清洁', count: 28, percent: 22, color: '#8B5CF6' },
      { name: '开荒保洁', count: 20, percent: 16, color: '#F59E0B' },
      { name: '玻璃清洗', count: 10, percent: 8, color: '#10B981' },
      { name: '其他', count: 8, percent: 6, color: '#6B7280' }
    ],
    topNannies: [
      { id: 'N001', name: '张阿姨', level: '金牌', orderCount: 128, goodRate: '98%', score: 980 },
      { id: 'N002', name: '王阿姨', level: '金牌', orderCount: 156, goodRate: '97%', score: 965 },
      { id: 'N003', name: '李阿姨', level: '银牌', orderCount: 86, goodRate: '95%', score: 920 },
      { id: 'N004', name: '赵阿姨', level: '银牌', orderCount: 72, goodRate: '94%', score: 890 },
      { id: 'N005', name: '刘阿姨', level: '铜牌', orderCount: 55, goodRate: '92%', score: 860 }
    ]
  },

  onLoad: function() {
    this.setData({ loaded: true })
  },

  onShow: function() {},

  onSwitchPeriod: function() {
    var self = this
    wx.showActionSheet({
      itemList: ['今日', '本周', '本月', '本季度'],
      success: function(res) {
        var periods = ['今日', '本周', '本月', '本季度']
        self.setData({ periodText: periods[res.tapIndex] })
        wx.showToast({ title: '切换到' + periods[res.tapIndex], icon: 'none' })
      }
    })
  }
})
