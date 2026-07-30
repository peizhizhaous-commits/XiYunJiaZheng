var nannyStore = require('../../../store/nanny-store')
var constants = require('../../../models/constants')

// ========== 5 个业务节点 Tab（公司/阿姨端共用同一个顺序）==========
// 业务状态编码（与 models/constants.js / utils/mock.js / api 对齐）：
// 0 = 待匹配（大厅，不进入工作台）
// 1 = 待沟通（阿姨已抢单，在 candidateNannies 中，等待公司指派）
// 2 = 待出发（公司已指派唯一接单阿姨）
// 3 = 服务中（阿姨到达现场开始干活）
// 4 = 待验收（活干完照片已上传，等待公司点通过）
// 5 = 已完成（验收通过，归档结算）
var TABS = ['待沟通', '待出发', '服务中', '待验收', '已完成']

// Tab 索引 0~4 → 实际 status 字段值 1~5（注意偏移 +1）
var TAB_TO_STATUS = {
  0: 1,  // 待沟通
  1: 2,  // 待出发
  2: 3,  // 服务中
  3: 4,  // 待验收
  4: 5   // 已完成
}

// 后端中文状态 → 数字编码（兼容旧数据）
var STATUS_TO_NUM = constants.STATUS_NAME_TO_NUM || {}

// 数字 → 中文 Label / WXSS 样式 key
var STATUS_LABEL = constants.STATUS_NUM_TO_LABEL || {}
var STATUS_STYLE_KEY = {
  0: 'pending-match',
  1: 'communicate',
  2: 'pending',
  3: 'serving',
  4: 'review',
  5: 'completed'
}

// 当前登录阿姨的 ID（Mock 场景下固定用 N001=张阿姨，方便测试案例A/B）
var DEFAULT_CURRENT_NANNY_ID = 'N001'

// ========== Mock 测试数据（按新状态编码重排，覆盖全部 5 个 Tab） ==========
var MOCK_ORDERS = [
  // ====== 待沟通 status=1（2条，案例A和案例B） ======
  // 案例A：单人抢单（W-案例A）— 张阿姨(N001)在候选列表里 → 她的工作台可见
  {
    id: 'W-案例A',
    status: 1,
    candidateNannies: [
      { id: 'N001', name: '张阿姨', phone: '13812345001', avatar: '张', level: '金牌', bidAt: '刚刚' }
    ],
    // 还没指派 → nannyId 为空
    nannyId: '',
    serviceName: '日常保洁',
    duration: 3,
    date: '今天 14:00',
    area: 95,
    price: 258,
    addressShort: '五华区·翠湖俊园',
    addressFull: '五华区翠湖北路50号翠湖俊园3栋1502',
    employerPhone: '13800000001',
    wechat: 'xiyun_employer_a',
    rejectReason: '',
    offlineSettled: false,
    rated: false
  },
  // 案例B：3人抢单（W-案例B）— 张阿姨在候选里 → 可见
  {
    id: 'W-案例B',
    status: 1,
    candidateNannies: [
      { id: 'N001', name: '张阿姨', phone: '13812345001', avatar: '张', level: '金牌', bidAt: '07:58' },
      { id: 'N002', name: '王阿姨', phone: '13812345002', avatar: '王', level: '金牌', bidAt: '08:01' },
      { id: 'N003', name: '李阿姨', phone: '13812345003', avatar: '李', level: '银牌', bidAt: '08:03' }
    ],
    nannyId: '',
    serviceName: '深度保洁',
    duration: 5,
    date: '今天 09:00',
    area: 120,
    price: 488,
    addressShort: '盘龙区·北辰财富中心',
    addressFull: '盘龙区北京路1010号北辰财富中心C座2203',
    employerPhone: '13800000002',
    wechat: '',
    rejectReason: '',
    offlineSettled: false,
    rated: false
  },

  // ====== 待出发 status=2（1条，公司已指派张阿姨） ======
  {
    id: 'W003',
    status: 2,
    candidateNannies: [],
    nannyId: 'N001',
    nannyName: '张阿姨',
    serviceName: '开荒保洁',
    duration: 5,
    date: '今天 10:00',
    area: 90,
    price: 680,
    addressShort: '西山区·南亚风情第壹城',
    addressFull: '西山区滇池路569号南亚风情第壹城C座802',
    employerPhone: '13811113333',
    wechat: 'xiyun_zhang_001',
    rejectReason: '',
    offlineSettled: false,
    rated: false
  },

  // ====== 服务中 status=3（2条，一条正常，一条被驳回） ======
  {
    id: 'W004',
    status: 3,
    candidateNannies: [],
    nannyId: 'N001',
    serviceName: '日常保洁',
    duration: 3,
    date: '今天 08:00',
    area: 95,
    price: 168,
    addressShort: '五华区·正义坊购物中心',
    addressFull: '五华区正义路100号正义坊购物中心A座1502',
    employerPhone: '13812345678',
    wechat: '',
    rejectReason: '',
    offlineSettled: false,
    rated: false
  },
  {
    id: 'W005',
    status: 3,
    candidateNannies: [],
    nannyId: 'N001',
    serviceName: '家电清洗',
    duration: 2,
    date: '昨天 14:00',
    area: 75,
    price: 198,
    addressShort: '官渡区·世纪城',
    addressFull: '官渡区金源大道1号世纪城华春苑20栋1801',
    employerPhone: '13655556666',
    wechat: '',
    rejectReason: '厨房油烟机清洗不彻底，油污残留明显，请重新处理后再提交验收。',
    offlineSettled: false,
    rated: false
  },

  // ====== 待验收 status=4（1条） ======
  {
    id: 'W006',
    status: 4,
    candidateNannies: [],
    nannyId: 'N001',
    serviceName: '玻璃清洗',
    duration: 3,
    date: '昨天 09:00',
    area: 150,
    price: 328,
    addressShort: '五华区·金鼎科技园',
    addressFull: '五华区学府路68号金鼎科技园18号综合楼502',
    employerPhone: '13777778888',
    wechat: '',
    rejectReason: '',
    offlineSettled: false,
    rated: false,
    pictureUpload: true
  },

  // ====== 已完成 status=5（2条） ======
  {
    id: 'W007',
    status: 5,
    candidateNannies: [],
    nannyId: 'N001',
    serviceName: '日常保洁',
    duration: 3,
    date: '前天 14:00',
    area: 90,
    price: 258,
    addressShort: '杨浦区·五角场',
    addressFull: '杨浦区淞沪路303号1502室',
    employerPhone: '13799990000',
    wechat: '',
    rejectReason: '',
    offlineSettled: false,
    rated: false
  },
  {
    id: 'W008',
    status: 5,
    candidateNannies: [],
    nannyId: 'N001',
    serviceName: '深度保洁',
    duration: 4,
    date: '大前天 09:00',
    area: 110,
    price: 488,
    addressShort: '普陀区·长寿路',
    addressFull: '普陀区长寿路818号2203室',
    employerPhone: '13800001111',
    wechat: '',
    rejectReason: '',
    offlineSettled: true,
    rated: true,
    rateTags: ['态度友好', '结算及时']
  }
]

Page({
  data: {
    todayIncome: 0,
    todayIncomeChange: '',
    monthIncome: 0,
    lastMonthIncome: 0,
    monthOrders: 0,
    lastMonthOrders: 0,
    currentUser: null,
    currentNannyId: DEFAULT_CURRENT_NANNY_ID, // 当前登录阿姨ID（用于可见性过滤）
    tabs: TABS,                    // Tab 标签数组
    currentTab: 0,                 // 当前选中 Tab（0~4）
    tabCounts: [0, 0, 0, 0, 0],    // 各 Tab 角标数字
    allOrders: [],                 // 全部源数据
    visibleOrders: [],             // 当前阿姨可见的订单（已过滤）
    displayOrderList: [],          // 当前 Tab 渲染列表
    // 评价雇主弹窗
    showRateModal: false,
    rateOrderId: '',
    rateTags: ['态度友好', '结算及时', '要求明确', '环境整洁', '推荐合作', '沟通顺畅'],
    selectedTags: []
  },

  onLoad: function() {
    var self = this
    nannyStore.loadStats().then(function(stats) {
      self.setData({
        todayIncome: stats.todayIncome || 0,
        todayIncomeChange: stats.todayIncomeChange || '',
        monthIncome: stats.monthIncome || 0,
        lastMonthIncome: stats.lastMonthIncome || 0,
        monthOrders: stats.monthOrders || 0,
        lastMonthOrders: stats.lastMonthOrders || 0
      })
    }).catch(function() {})
    nannyStore.loadProfile().then(function(user) {
      var nannyId = (user && user.id) ? user.id : self.data.currentNannyId
      self.setData({ currentUser: user, currentNannyId: nannyId })
    }).catch(function() {})
    nannyStore.loadWorkspaceTasks().then(function(list) {
      if (!list || list.length === 0) {
        list = MOCK_ORDERS
      }
      self.initOrders(list)
    }).catch(function() {
      self.initOrders(MOCK_ORDERS)
    })
  },

  /**
   * 每次页面显示时，重新检查可见性：
   *  - 公司在公司端给别的阿姨指派后，我这边下一次进入工作台时订单消失 + Toast
   */
  onShow: function() {
    var self = this
    if (this.data.allOrders.length === 0) return
    // 重新执行可见性过滤，检测被踢掉的订单
    var nannyId = this.data.currentNannyId
    var beforeIds = {}
    this.data.visibleOrders.forEach(function(o) { beforeIds[o.id] = true })
    var result = this.filterVisible(this.data.allOrders, nannyId, true)  // true=触发Toast
    this.setData({ visibleOrders: result.orders })
    // 重新计算角标和Tab过滤
    var counts = this.computeCounts(result.orders)
    this.setData({ tabCounts: counts })
    this.handleTabSwitch(this.data.currentTab, result.orders)
  },

  /**
   * 可见性过滤：阿姨端只看自己相关的订单
   *  1) status === 1（待沟通）：我在 candidateNannies 里才显示
   *  2) status >= 2（待出发及以后）：nannyId === 我才显示
   *  3) 如果之前我在待沟通看到某单，但现在该单已经指派给别人（status>=2 且 nannyId!=我）→ 踢掉 + Toast
   */
  filterVisible: function(orders, nannyId, withToast) {
    if (!nannyId) nannyId = this.data.currentNannyId
    var self = this
    var kickedOut = []  // 被指派给别人的订单（候选阿姨里的我被淘汰）
    var filtered = []

    orders.forEach(function(t) {
      var show = false
      if (t.status === 1) {
        // 待沟通：我在候选阿姨列表里 → 显示
        if (Array.isArray(t.candidateNannies)) {
          var inList = t.candidateNannies.some(function(n) { return n.id === nannyId })
          if (inList) show = true
        }
      } else if (t.status >= 2 && t.status <= 5) {
        // 待出发及以后：必须我是接单阿姨
        if (t.nannyId === nannyId) {
          show = true
        } else if (t.nannyId && t.nannyId !== nannyId) {
          // status>=2 已指派别人 → 检查我之前是否在候选列表里（说明我被刷掉了）
          // 这里做宽松判断：只要该单现在不是给我的、并且在之前的allOrders里就存在，就可能是被指派给别人了
          if (Array.isArray(t.candidateNannies) && t.candidateNannies.some(function(n) { return n.id === nannyId })) {
            kickedOut.push(t.id)
          }
        }
      }
      if (show) filtered.push(t)
    })

    if (withToast && kickedOut.length > 0) {
      wx.showToast({
        title: kickedOut.length + ' 单已指派给其他阿姨',
        icon: 'none',
        duration: 2500
      })
    }
    return { orders: filtered, kickedOut: kickedOut }
  },

  /**
   * 标准化订单：状态码统一为数字 0~5，补充默认字段
   */
  normalizeOrder: function(t) {
    var item = Object.assign({}, t)
    // 兼容旧的中文字符串状态
    if (typeof item.status === 'string') {
      item.status = STATUS_TO_NUM[item.status] !== undefined ? STATUS_TO_NUM[item.status] : 0
    }
    item.status = parseInt(item.status, 10)
    if (isNaN(item.status) || item.status < 0 || item.status > 5) item.status = 0
    // 候选数组
    if (!Array.isArray(item.candidateNannies)) item.candidateNannies = []
    if (!item.employerPhone) item.employerPhone = '4008888888'
    if (!item.wechat) item.wechat = ''
    // 驳回识别：服务中(3) + 有驳回原因 → 显示红色卡片
    item.isRejected = (item.status === 3 && !!item.rejectReason)
    if (!item.offlineSettled) item.offlineSettled = false
    if (!item.rated) item.rated = false
    // 候选人数（待沟通 Tab 卡片角标用）
    item.candidateCount = item.candidateNannies ? item.candidateNannies.length : 0
    // 预计算：statusLabel 中文标签 + statusKey WXSS 样式
    item.statusLabel = STATUS_LABEL[item.status] || ('状态' + item.status)
    item.statusKey = STATUS_STYLE_KEY[item.status] || ('status-' + item.status)
    return item
  },

  /**
   * 计算角标数量（按 Tab 索引对应 status+1 映射）
   */
  computeCounts: function(visibleOnly) {
    var counts = [0, 0, 0, 0, 0]
    visibleOnly.forEach(function(t) {
      var s = t.status  // 已经是 1~5
      // s=1 → Tab0, s=2 → Tab1, s=3 → Tab2, s=4 → Tab3, s=5 → Tab4
      var tabIdx = s - 1
      if (tabIdx >= 0 && tabIdx <= 4) counts[tabIdx]++
    })
    return counts
  },

  /**
   * 初始化订单数据：标准化 → 可见性过滤 → 角标 → 默认 Tab 显示
   */
  initOrders: function(rawList) {
    var self = this
    var normalized = rawList.map(function(t) { return self.normalizeOrder(t) })
    var nannyId = self.data.currentNannyId
    var result = self.filterVisible(normalized, nannyId, false)
    var visible = result.orders
    var counts = self.computeCounts(visible)
    self.setData({
      allOrders: normalized,
      visibleOrders: visible,
      tabCounts: counts,
      currentTab: 0
    })
    self.handleTabSwitch(0, visible)
  },

  /**
   * 核心：Tab 切换过滤（唯一入口）
   * @param {number} tabIndex 0~4
   */
  handleTabSwitch: function(tabIndex, sourceOrders) {
    var orders = sourceOrders || this.data.visibleOrders
    tabIndex = parseInt(tabIndex, 10)
    if (isNaN(tabIndex) || tabIndex < 0 || tabIndex > 4) tabIndex = 0
    // Tab 索引 → status 字段（+1 偏移）
    var targetStatus = TAB_TO_STATUS[tabIndex]
    var filtered = orders.filter(function(t) {
      return t.status === targetStatus
    })
    this.setData({
      currentTab: tabIndex,
      displayOrderList: filtered
    })
  },

  /**
   * Tab 点击事件
   */
  onTabTap: function(e) {
    var tabIndex = parseInt(e.currentTarget.dataset.index, 10)
    if (isNaN(tabIndex)) tabIndex = 0
    this.handleTabSwitch(tabIndex)
  },

  /**
   * 统一刷新：action 函数里修改订单后调用
   */
  refreshOrders: function(newAllOrders) {
    var self = this
    var normalized = newAllOrders.map(function(t) { return self.normalizeOrder(t) })
    var nannyId = self.data.currentNannyId
    var result = self.filterVisible(normalized, nannyId, true)
    var visible = result.orders
    var counts = self.computeCounts(visible)
    self.setData({
      allOrders: normalized,
      visibleOrders: visible,
      tabCounts: counts
    })
    self.handleTabSwitch(self.data.currentTab, visible)
  },

  goToHome: function() {
    wx.switchTab({ url: '/pages/nanny/index/index' })
  },

  // ============ 待沟通 status=1 (Tab 0) ============
  // 该状态下：公司端尚未指派，阿姨只能「联系雇主/复制微信」，等待公司指派后自动进入待出发 Tab
  // 所以没有 confirmCommunicated（由公司端指派触发流转）

  // 联系雇主
  callEmployer: function(e) {
    var phone = e.currentTarget.dataset.phone
    if (!phone) {
      wx.showToast({ title: '暂无雇主电话', icon: 'none' })
      return
    }
    wx.makePhoneCall({
      phoneNumber: phone,
      fail: function() {
        wx.showToast({ title: '拨号已取消', icon: 'none' })
      }
    })
  },

  // 复制微信号
  copyWechat: function(e) {
    var wechat = e.currentTarget.dataset.wechat
    if (!wechat) {
      wx.showToast({ title: '暂无微信号', icon: 'none' })
      return
    }
    wx.setClipboardData({
      data: wechat,
      success: function() {
        wx.showToast({ title: '微信号已复制', icon: 'success' })
      }
    })
  },

  // ============ 待出发 status=2 (Tab 1) ============
  startService: function(e) {
    var id = e.currentTarget.dataset.id
    var self = this
    wx.showModal({
      title: '确认开始服务',
      content: '开始服务后，订单将进入"服务中"状态，请准时到达服务地点。',
      confirmText: '开始服务',
      confirmColor: '#2563EB',
      success: function(res) {
        if (res.confirm) {
          var list = self.data.allOrders.map(function(t) {
            if (t.id === id) {
              var newItem = Object.assign({}, t)
              newItem.status = 3   // 2 → 3 (待出发 → 服务中)
              return newItem
            }
            return t
          })
          self.refreshOrders(list)
          wx.showToast({ title: '已开始服务', icon: 'success' })
        }
      }
    })
  },

  // ============ 服务中 status=3 (Tab 2) ============
  goToUpload: function(e) {
    var id = e.currentTarget.dataset.id
    var self = this
    wx.showActionSheet({
      itemList: ['📷 拍照上传', '🖼 从相册选择'],
      success: function(res) {
        var sourceType = res.tapIndex === 0 ? ['camera'] : ['album']
        wx.chooseMedia({
          count: 3,
          mediaType: ['image'],
          sourceType: sourceType,
          camera: 'back',
          success: function(mediaRes) {
            var list = self.data.allOrders.map(function(t) {
              if (t.id === id) {
                var newItem = Object.assign({}, t)
                newItem.status = 4    // 3 → 4 (服务中 → 待验收)
                newItem.pictureUpload = true
                newItem.isRejected = false
                newItem.rejectReason = ''
                return newItem
              }
              return t
            })
            self.refreshOrders(list)
            wx.showToast({ title: '照片已上传，等待审核', icon: 'success' })
          },
          fail: function() {
            wx.showToast({ title: '已取消上传', icon: 'none' })
          }
        })
      },
      fail: function() {}
    })
  },

  // ============ 待验收 status=4 (Tab 3) ============
  // 该状态只有等待公司端审核通过 → 自动流转为已完成。阿姨端不做动作，仅显示等待文字。

  // ============ 已完成 status=5 (Tab 4) ============

  confirmSettle: function(e) {
    var id = e.currentTarget.dataset.id
    var self = this
    var order = this.data.allOrders.find(function(t) { return t.id === id })
    if (order && order.offlineSettled) {
      wx.showToast({ title: '该订单已确认结算', icon: 'none' })
      return
    }
    wx.showModal({
      title: '确认线下结算',
      content: '请确认您已收到雇主线下支付的报酬 ¥' + (order ? order.price : '') + '。',
      confirmText: '已收到',
      confirmColor: '#2563EB',
      success: function(res) {
        if (res.confirm) {
          var needRate = false
          var list = self.data.allOrders.map(function(t) {
            if (t.id === id) {
              var newItem = Object.assign({}, t)
              newItem.offlineSettled = true
              if (!newItem.rated) needRate = true
              return newItem
            }
            return t
          })
          self.refreshOrders(list)
          wx.showToast({ title: '结算已确认', icon: 'success' })
          if (needRate) {
            setTimeout(function() {
              self.setData({
                showRateModal: true,
                rateOrderId: id,
                selectedTags: []
              })
            }, 800)
          }
        }
      }
    })
  },

  showRatePicker: function(e) {
    var id = e.currentTarget.dataset.id
    var order = this.data.allOrders.find(function(t) { return t.id === id })
    if (order && order.rated) {
      wx.showToast({ title: '该订单已评价', icon: 'none' })
      return
    }
    this.setData({
      showRateModal: true,
      rateOrderId: id,
      selectedTags: []
    })
  },

  toggleTag: function(e) {
    var tag = e.currentTarget.dataset.tag
    var selected = this.data.selectedTags.slice()
    var idx = selected.indexOf(tag)
    if (idx === -1) {
      selected.push(tag)
    } else {
      selected.splice(idx, 1)
    }
    this.setData({ selectedTags: selected })
  },

  submitRate: function() {
    var id = this.data.rateOrderId
    var tags = this.data.selectedTags
    if (tags.length === 0) {
      wx.showToast({ title: '请至少选择一个标签', icon: 'none' })
      return
    }
    var self = this
    var list = this.data.allOrders.map(function(t) {
      if (t.id === id) {
        var newItem = Object.assign({}, t)
        newItem.rated = true
        newItem.rateTags = tags
        return newItem
      }
      return t
    })
    self.refreshOrders(list)
    this.setData({ showRateModal: false, rateOrderId: '', selectedTags: [] })
    wx.showToast({ title: '评价已提交，感谢反馈', icon: 'success' })
  },

  closeRateModal: function() {
    this.setData({ showRateModal: false, rateOrderId: '', selectedTags: [] })
  },

  viewAllOrders: function() {
    wx.showToast({ title: '查看全部订单', icon: 'none' })
  },

  onNavigate: function(e) {
    var address = e.detail.address
    wx.showModal({
      title: '导航提示',
      content: '即将导航至：' + address,
      confirmText: '开始导航',
      success: function(res) {
        if (res.confirm) {
          wx.showToast({ title: '正在打开地图...', icon: 'loading' })
        }
      }
    })
  }
})
