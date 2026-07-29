Page({
  data: {
    loaded: false,
    activeTab: 'ongoing',
    showPublishModal: false,
    showBatchModal: false,
    batchText: '',
    batchCount: 0,
    nearbyCount: 12,
    stats: {
      todayPublished: 8,
      pendingAudit: 3,
      activeNannies: 24
    },
    templates: [
      { id: 't1', name: '日常保洁', duration: '2小时', price: 80 },
      { id: 't2', name: '开荒保洁', duration: '4小时', price: 200 },
      { id: 't3', name: '深度清洁', duration: '3小时', price: 150 },
      { id: 't4', name: '玻璃清洗', duration: '2小时', price: 100 }
    ],
    tabs: {
      ongoing: 3,
      audit: 3,
      archived: 28
    },
    orders: [],
    filteredOrders: []
  },

  onLoad: function() {
    this.loadData()
  },

  onShow: function() {
    this.loadData()
  },

  loadData: function() {
    var orders = this.generateMockOrders()
    var tabs = {
      ongoing: orders.filter(function(o) { return o.status === 'ongoing' || o.status === 'awaiting' }).length,
      audit: orders.filter(function(o) { return o.status === 'auditing' }).length,
      archived: orders.filter(function(o) { return o.status === 'completed' }).length
    }
    this.setData({
      loaded: true,
      orders: orders,
      tabs: tabs
    })
    this.updateFilteredOrders()
  },

  generateMockOrders: function() {
    return [
      { id: 'O001', status: 'ongoing', statusText: '已抢单', serviceName: '日常保洁 · 2小时', time: '今日 14:00', address: '朝阳区建国路88号SOHO现代城', price: 80, nannyName: '张阿姨' },
      { id: 'O002', status: 'awaiting', statusText: '服务中', serviceName: '深度清洁 · 3小时', time: '今日 10:00', address: '海淀区中关村大街1号', price: 150, nannyName: '李阿姨' },
      { id: 'O003', status: 'auditing', statusText: '待验收', serviceName: '日常保洁 · 2小时', time: '今日 09:00', address: '西城区金融街7号', price: 80, nannyName: '王阿姨' },
      { id: 'O004', status: 'auditing', statusText: '待验收', serviceName: '开荒保洁 · 4小时', time: '昨日 14:00', address: '东城区王府井大街138号', price: 200, nannyName: '赵阿姨' },
      { id: 'O005', status: 'auditing', statusText: '待验收', serviceName: '玻璃清洗 · 2小时', time: '昨日 10:00', address: '朝阳区三里屯路19号', price: 100, nannyName: '刘阿姨' },
      { id: 'O006', status: 'completed', statusText: '已归档', serviceName: '日常保洁 · 2小时', time: '昨日 14:00', address: '朝阳区望京街10号', price: 80, nannyName: '陈阿姨' },
      { id: 'O007', status: 'completed', statusText: '已归档', serviceName: '深度清洁 · 3小时', time: '2天前', address: '海淀区学院路15号', price: 150, nannyName: '周阿姨' }
    ]
  },

  updateFilteredOrders: function() {
    var orders = this.data.orders
    var tab = this.data.activeTab
    var filtered = []
    if (tab === 'ongoing') {
      filtered = orders.filter(function(o) { return o.status === 'ongoing' || o.status === 'awaiting' })
    } else if (tab === 'audit') {
      filtered = orders.filter(function(o) { return o.status === 'auditing' })
    } else if (tab === 'archived') {
      filtered = orders.filter(function(o) { return o.status === 'completed' })
    }
    this.setData({ filteredOrders: filtered })
  },

  onSwitchTab: function(e) {
    var tab = e.currentTarget.dataset.tab
    this.setData({ activeTab: tab })
    this.updateFilteredOrders()
  },

  onPublish: function() {
    var self = this
    wx.showModal({
      title: '发布新订单',
      content: '请先选择服务地址',
      confirmText: '选择地址',
      success: function(res) {
        if (res.confirm) {
          self.chooseLocation()
        }
      }
    })
  },

  chooseLocation: function() {
    var self = this
    wx.chooseLocation({
      success: function(loc) {
        wx.showModal({
          title: '设置服务时间',
          editable: true,
          placeholderText: '如: 今日 14:00',
          success: function(res) {
            if (res.confirm && res.content) {
              self.confirmPublish(loc.name, res.content)
            }
          }
        })
      },
      fail: function() {
        self.confirmPublish('默认地址', '今日 14:00')
      }
    })
  },

  confirmPublish: function(address, time) {
    var self = this
    wx.showModal({
      title: '确认发布',
      content: '地址: ' + address + '\n时间: ' + time + '\n价格: ¥80',
      confirmText: '确认发布',
      success: function(res) {
        if (res.confirm) {
          self.setData({ showPublishModal: true })
          setTimeout(function() {
            var orders = self.data.orders.slice()
            orders.unshift({
              id: 'O' + Date.now(),
              status: 'pending',
              statusText: '待抢单',
              serviceName: '日常保洁 · 2小时',
              time: time,
              address: address,
              price: 80,
              nannyName: ''
            })
            self.setData({ orders: orders })
            self.updateFilteredOrders()
          }, 2000)
        }
      }
    })
  },

  onClosePublishModal: function() {
    this.setData({ showPublishModal: false })
  },

  onUseTemplate: function(e) {
    var id = e.currentTarget.dataset.id
    var tpl = this.data.templates.find(function(t) { return t.id === id })
    if (tpl) {
      wx.showToast({ title: '已选择模板: ' + tpl.name, icon: 'none' })
      this.onPublish()
    }
  },

  onOpenBatch: function() {
    this.setData({ showBatchModal: true })
  },

  onCloseBatch: function() {
    this.setData({ showBatchModal: false, batchText: '', batchCount: 0 })
  },

  onBatchInput: function(e) {
    var text = e.detail.value
    var lines = text.split('\n').filter(function(l) { return l.trim() })
    this.setData({ batchText: text, batchCount: lines.length })
  },

  onConfirmBatch: function() {
    var self = this
    var text = this.data.batchText
    if (!text.trim()) {
      wx.showToast({ title: '请输入订单数据', icon: 'none' })
      return
    }
    var lines = text.split('\n').filter(function(l) { return l.trim() })
    var orders = self.data.orders.slice()
    var newCount = 0
    for (var i = lines.length - 1; i >= 0; i--) {
      var parts = lines[i].split('|').map(function(s) { return s.trim() })
      if (parts.length >= 4) {
        orders.unshift({
          id: 'O' + Date.now() + '_' + i,
          status: 'pending',
          statusText: '待抢单',
          serviceName: parts[0] || '日常保洁',
          address: parts[1] || '未知地址',
          time: parts[2] || '待定',
          price: parseInt(parts[3]) || 80,
          nannyName: ''
        })
        newCount++
      }
    }
    if (newCount === 0) {
      wx.showToast({ title: '解析失败，请检查格式', icon: 'none' })
      return
    }
    wx.showModal({
      title: '批量发布',
      content: '成功解析 ' + newCount + ' 条订单，确认发布？',
      confirmText: '全部发布',
      success: function(res) {
        if (res.confirm) {
          self.setData({
            orders: orders,
            showBatchModal: false,
            batchText: '',
            batchCount: 0
          })
          self.loadData()
          wx.showToast({ title: '已发布 ' + newCount + ' 条', icon: 'success' })
        }
      }
    })
  },

  onOrderDetail: function(e) {
    var id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/company/order-review/order-review?id=' + id })
  },

  onViewPhotos: function(e) {
    var id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/company/order-review/order-review?id=' + id })
  },

  onAuditPass: function(e) {
    var self = this
    var id = e.currentTarget.dataset.id
    wx.showModal({
      title: '验收通过',
      content: '确认通过该订单的验收？订单将归档，阿姨将获得好评加分。',
      confirmText: '通过验收',
      success: function(res) {
        if (res.confirm) {
          var orders = self.data.orders.map(function(o) {
            if (o.id === id) {
              return { id: o.id, status: 'completed', statusText: '已归档', serviceName: o.serviceName, time: o.time, address: o.address, price: o.price, nannyName: o.nannyName }
            }
            return o
          })
          self.setData({ orders: orders })
          self.updateFilteredOrders()
          self.loadData()
          wx.showToast({ title: '验收通过', icon: 'success' })
        }
      }
    })
  },

  onAuditReject: function(e) {
    var self = this
    var id = e.currentTarget.dataset.id
    wx.showActionSheet({
      itemList: ['门窗未擦干净', '地面有水渍', '未清理垃圾', '整体不符合要求'],
      success: function(res) {
        var reason = res.itemList[res.tapIndex]
        var orders = self.data.orders.filter(function(o) { return o.id !== id })
        self.setData({ orders: orders })
        self.updateFilteredOrders()
        self.loadData()
        wx.showToast({ title: '已驳回: ' + reason, icon: 'none' })
      }
    })
  }
})
