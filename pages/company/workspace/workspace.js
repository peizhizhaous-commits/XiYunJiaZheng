var companyStore = require('../../../store/company-store')

Page({
  data: {
    metricsItems: [],
    nannyList: []
  },

  onLoad: function() {
    var self = this
    companyStore.loadStats().then(function(metrics) {
      self.setData({
        metricsItems: [
          { value: metrics.monthOrders, label: '本月派单' },
          { value: metrics.matchRate, label: '匹配成功率' },
          { value: metrics.avgAuditTime, label: '平均验收时长' }
        ]
      })
    })
    self.setData({
      nannyList: [
        { id: 'N001', name: '张阿姨', level: '金牌', orderCount: 128, goodRate: '98%' },
        { id: 'N002', name: '李阿姨', level: '银牌', orderCount: 86, goodRate: '95%' },
        { id: 'N003', name: '王阿姨', level: '金牌', orderCount: 156, goodRate: '97%' }
      ]
    })
  },

  onShow: function() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 1 })
    }
  }
})
