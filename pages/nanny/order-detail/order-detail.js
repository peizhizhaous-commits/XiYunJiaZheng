var orderService = require('../../../services/order-service')
var mock = require('../../../utils/mock')

Page({
  data: {
    // 订单列表（用于滑动切换）
    orderList: [],
    // 当前显示的订单
    order: null,
    // 当前订单在列表中的索引
    currentIndex: 0,
    // 公司信息
    company: mock.companyInfo,
    // 滑动相关
    scrollTop: 0,
    scrollIntoView: '',
    // 加载状态
    isLoading: true,
    // 已加载订单数（用于显示"x/N"）
    totalCount: 0,
    // 屏幕高度（用于滑动计算）
    windowHeight: 667,
    // scroll-view 实际可用高度（减去指示器+计数器+底部操作栏）
    scrollAreaHeight: 560,
    // 首屏滚动是否完成（避免 onShow 重置覆盖首次跳转）
    isFirstLoad: true
  },

  onLoad: function(options) {
    var self = this
    var currentId = options.id

    // 获取屏幕高度
    var systemInfo = wx.getSystemInfoSync()
    var windowHeight = systemInfo.windowHeight

    // 计算 scroll-view 可用高度：与 CSS calc(100vh - 174rpx) 保持一致
    // 174rpx 约 87px（按 750rpx 基准计算），使用 JS 侧估算保证滑动对齐
    var scrollAreaHeight = Math.max(windowHeight - 87, 320)

    self.setData({
      windowHeight: windowHeight,
      scrollAreaHeight: scrollAreaHeight
    })

    // 先获取订单列表（orderService.getList 对应 orderApi.getOrderList）
    orderService.getList().then(function(list) {
      if (!list || list.length === 0) {
        list = mock.taskList || []
      }

      // 处理每个订单
      var processedList = list.map(function(order) {
        return self.processOrder(order)
      })

      // 找到当前订单的索引
      var currentIndex = 0
      for (var i = 0; i < processedList.length; i++) {
        if (processedList[i].id === currentId) {
          currentIndex = i
          break
        }
      }

      self.setData({
        orderList: processedList,
        order: processedList[currentIndex],
        currentIndex: currentIndex,
        totalCount: processedList.length,
        isLoading: false
      })

      // 滚动到当前订单：使用 scroll-into-view 精确跳转，不与 scroll-top 混用
      wx.nextTick(function() {
        var targetId = 'order-' + processedList[currentIndex].id
        self.setData({
          scrollIntoView: targetId,
          scrollTop: 0
        })
        // 动画完成后重置 scrollIntoView，避免后续滑动被强制拉回
        setTimeout(function() {
          self.setData({ scrollIntoView: '' })
        }, 400)
      })
    }).catch(function() {
      // 失败时使用 mock 数据
      var list = mock.taskList || []
      var processedList = list.map(function(order) {
        return self.processOrder(order)
      })
      var currentIndex = 0
      for (var i = 0; i < processedList.length; i++) {
        if (processedList[i].id === currentId) {
          currentIndex = i
          break
        }
      }
      self.setData({
        orderList: processedList,
        order: processedList[currentIndex],
        currentIndex: currentIndex,
        totalCount: processedList.length,
        isLoading: false
      })
      wx.nextTick(function() {
        self.setData({
          scrollIntoView: 'order-' + processedList[currentIndex].id,
          scrollTop: 0
        })
        setTimeout(function() {
          self.setData({ scrollIntoView: '' })
        }, 400)
      })
    })
  },

  // onShow：非首次进入时，强制回到当前订单顶部，避免上次浏览位置残留造成大片空白
  onShow: function() {
    if (this.data.isFirstLoad) {
      this.setData({ isFirstLoad: false })
      return
    }
    // 从其他页面返回时，重置滚动到当前订单位置
    var scrollAreaHeight = this.data.scrollAreaHeight
    var currentIndex = this.data.currentIndex
    this.setData({
      scrollTop: currentIndex * scrollAreaHeight,
      scrollIntoView: ''
    })
  },

  // 滑动切换订单
  onScrollViewChange: function(e) {
    var scrollTop = e.detail.scrollTop
    var scrollAreaHeight = this.data.scrollAreaHeight
    var currentIndex = Math.round(scrollTop / scrollAreaHeight)

    if (currentIndex !== this.data.currentIndex
        && currentIndex >= 0
        && currentIndex < this.data.orderList.length) {
      this.setData({
        currentIndex: currentIndex,
        order: this.data.orderList[currentIndex]
      })
    }
  },

  // 点击跳转到上一个订单
  goPrevOrder: function() {
    if (this.data.currentIndex > 0) {
      var newIndex = this.data.currentIndex - 1
      var scrollAreaHeight = this.data.scrollAreaHeight
      this.setData({
        currentIndex: newIndex,
        order: this.data.orderList[newIndex],
        scrollIntoView: '',
        scrollTop: newIndex * scrollAreaHeight
      })
    } else {
      wx.showToast({ title: '已是第一个订单', icon: 'none' })
    }
  },

  // 点击跳转到下一个订单
  goNextOrder: function() {
    if (this.data.currentIndex < this.data.orderList.length - 1) {
      var newIndex = this.data.currentIndex + 1
      var scrollAreaHeight = this.data.scrollAreaHeight
      this.setData({
        currentIndex: newIndex,
        order: this.data.orderList[newIndex],
        scrollIntoView: '',
        scrollTop: newIndex * scrollAreaHeight
      })
    } else {
      wx.showToast({ title: '已是最后一个订单', icon: 'none' })
    }
  },

  // 处理订单数据
  processOrder: function(order) {
    var mockData = require('../../../utils/mock')
    var config = mockData.serviceConfig.find(function(c) { return c.serviceCode === order.serviceCode })
    if (config) {
      order.tagBgColor = config.tagBgColor
      order.tagTextColor = config.tagTextColor
    } else {
      order.tagBgColor = '#E6F7FF'
      order.tagTextColor = '#1677FF'
    }
    
    if (order.requirements) {
      order.requirementTags = order.requirements.split('、').filter(function(t) { return t.trim() })
    } else {
      order.requirementTags = []
    }
    
    var now = new Date().getTime()
    var publishTime = this.parseTime(order.publishedAt)
    var diffMinutes = Math.floor((now - publishTime) / 60000)
    if (diffMinutes < 5) {
      order.isNew = true
      order.publishTimeText = '刚刚发布'
    } else if (diffMinutes < 60) {
      order.isNew = false
      order.publishTimeText = diffMinutes + '分钟前发布'
    } else {
      order.isNew = false
      order.publishTimeText = Math.floor(diffMinutes / 60) + '小时前发布'
    }
    
    if (order.date) {
      var dateParts = order.date.split(' ')
      order.dateText = order.date
      order.timeText = dateParts[0] || '今天'
      
      var startTime = dateParts[1] || '14:00'
      var duration = order.duration || '2'
      var durationParts = duration.split('-')
      var hours = parseInt(durationParts[1] || durationParts[0] || '2')
      
      var timeParts = startTime.split(':')
      var startHour = parseInt(timeParts[0])
      var startMinute = parseInt(timeParts[1] || '0')
      var endHour = startHour + hours
      var endMinute = startMinute
      if (endHour >= 24) {
        endHour = endHour - 24
      }
      order.endTime = String(endHour).padStart(2, '0') + ':' + String(endMinute).padStart(2, '0')
    }
    
    return order
  },

  parseTime: function(timeStr) {
    if (!timeStr) return new Date().getTime()
    var parts = timeStr.split(' ')
    var dateParts = parts[0].split('-')
    var timeParts = parts[1].split(':')
    return new Date(dateParts[0], dateParts[1] - 1, dateParts[2], timeParts[0], timeParts[1]).getTime()
  },

  onBack: function() {
    wx.navigateBack()
  },

  onCall: function() {
    var company = this.data.company
    if (company && company.phone) {
      wx.makePhoneCall({
        phoneNumber: company.phone,
        success: function() {},
        fail: function() {
          wx.showToast({ title: '无法拨打电话', icon: 'none' })
        }
      })
    }
  },

  onShare: function() {
    wx.showShareMenu({ withShareTicket: true, menus: ['shareAppMessage'] })
  },

  onShareAppMessage: function() {
    var order = this.data.order
    return {
      title: '【喜云家政】' + (order ? order.title : '优质家政服务'),
      path: '/pages/nanny/index/index'
    }
  },

  onNavigate: function() {
    var order = this.data.order
    if (order) {
      wx.showModal({
        title: '导航提示',
        content: '即将打开地图导航至：' + order.addressFull,
        confirmText: '打开导航',
        success: function(res) {
          if (res.confirm) {
            wx.showToast({ title: '正在打开地图...', icon: 'loading' })
          }
        }
      })
    }
  },

  onExpand: function() {
    this.setData({ isExpanded: !this.data.isExpanded })
  },

  onCopy: function() {
    var order = this.data.order
    if (order) {
      wx.setClipboardData({
        data: order.id,
        success: function() {
          wx.showToast({ title: '已复制', icon: 'success' })
        }
      })
    }
  },

  onGrab: function() {
    var order = this.data.order
    if (order) {
      var self = this
      wx.showModal({
        title: '确认抢单',
        content: '确定接此单吗？确认后将锁定订单！\n\n' + order.title + '\n' + order.addressFull + '\n¥' + order.price,
        confirmText: '确认抢单',
        confirmColor: '#2563EB',
        success: function(res) {
          if (res.confirm) {
            wx.vibrateShort({ type: 'medium' })
            wx.showToast({ title: '抢单成功！', icon: 'success' })
          }
        }
      })
    }
  }
})
