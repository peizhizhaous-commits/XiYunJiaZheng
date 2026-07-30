var orderApi = require('../../../api/order-api')
var constants = require('../../../models/constants')
var mock = require('../../../utils/mock')

// ========== 5 个业务节点 Tab（公司端） ==========
// 0=待沟通 1=待出发 2=服务中 3=待验收 4=已完成（对应 status 1~5）
var TABS = ['待沟通', '待出发', '服务中', '待验收', '已完成']
var TAB_TO_STATUS = { 0: 1, 1: 2, 2: 3, 3: 4, 4: 5 }

// 中文 → 数字编码兼容
var STATUS_TO_NUM = constants.STATUS_NAME_TO_NUM || {}
var STATUS_LABEL = constants.STATUS_NUM_TO_LABEL || {}
var STATUS_COLOR = constants.STATUS_COLOR_MAP || {}
var NANNY_POOL = mock.nannyPool || []

Page({
  data: {
    loaded: false,
    periodText: '本月',
    // 数据看板指标（保留原来的可视化）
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
    topNannies: NANNY_POOL.slice(0, 5).map(function(n, i) {
      return { id: n.id, name: n.name, level: n.level, orderCount: n.orderCount, goodRate: n.goodRate, score: 980 - i * 20 }
    }),

    // ========== 订单 Tab 管理（新增） ==========
    tabs: TABS,
    currentTab: 0,
    tabCounts: [0, 0, 0, 0, 0],
    allOrders: [],          // 全部 source 订单（status 1~5）
    displayOrderList: [],   // 当前 Tab 渲染列表
    showAssignModal: false, // 指派确认弹窗
    assignOrderId: '',
    assignNannyId: '',
    assignNannyName: ''
  },

  onLoad: function() {
    var self = this
    orderApi.getCompanyWorkspaceTasks().then(function(list) {
      if (!list || list.length === 0) {
        list = mock.workspaceTasks || []
      }
      self.initOrders(list)
      self.setData({ loaded: true })
    }).catch(function() {
      self.initOrders(mock.workspaceTasks || [])
      self.setData({ loaded: true })
    })
  },

  onShow: function() {
    // 每次进入重新加载（模拟阿姨端抢单后公司端能看到更新）
    var self = this
    if (!this.data.loaded) return
    orderApi.getCompanyWorkspaceTasks().then(function(list) {
      if (!list || list.length === 0) list = mock.workspaceTasks || []
      self.initOrders(list)
    }).catch(function() {})
  },

  // ============ 订单初始化：标准化 → 角标计算 → 默认 Tab 渲染 ============
  initOrders: function(rawList) {
    var self = this
    var normalized = rawList.map(function(t) { return self.normalizeOrder(t) })
    // 公司端只看 status>=1（排除 0=待匹配 的大厅订单）
    var filtered = normalized.filter(function(t) { return t.status >= 1 && t.status <= 5 })
    var counts = self.computeCounts(filtered)
    self.setData({
      allOrders: filtered,
      tabCounts: counts,
      currentTab: 0
    })
    self.handleTabSwitch(0, filtered)
  },

  // 标准化：状态码归一化 + 默认字段 + 样式key
  normalizeOrder: function(t) {
    var item = Object.assign({}, t)
    if (typeof item.status === 'string') {
      item.status = STATUS_TO_NUM[item.status] !== undefined ? STATUS_TO_NUM[item.status] : 0
    }
    item.status = parseInt(item.status, 10)
    if (isNaN(item.status) || item.status < 0 || item.status > 5) item.status = 0
    if (!Array.isArray(item.candidateNannies)) item.candidateNannies = []
    // candidateNannies 补全字段（Mock 里可能已有完整对象）
    item.candidateNannies = item.candidateNannies.map(function(n) {
      var poolItem = NANNY_POOL.find(function(p) { return p.id === n.id }) || {}
      return Object.assign({
        id: n.id, name: n.name || '阿姨' + n.id,
        phone: n.phone || '', avatar: (n.name || '阿').charAt(0),
        level: n.level || '普通', bidAt: n.bidAt || ''
      }, poolItem, n)
    })
    item.candidateCount = item.candidateNannies.length
    if (!item.employerPhone) item.employerPhone = '400-888-8888'
    if (!item.nannyName && item.nannyId) {
      var p = NANNY_POOL.find(function(n) { return n.id === item.nannyId })
      item.nannyName = p ? p.name : '接单阿姨'
    }
    if (!item.nannyAvatar && item.nannyId) {
      var p2 = NANNY_POOL.find(function(n) { return n.id === item.nannyId })
      item.nannyAvatar = p2 ? p2.avatar : ((item.nannyName || '阿').charAt(0))
    }
    item.statusLabel = STATUS_LABEL[item.status] || ('状态' + item.status)
    var color = STATUS_COLOR[item.status] || { bg: '#F1F5F9', text: '#64748B' }
    item.statusBg = color.bg
    item.statusColor = color.text
    return item
  },

  computeCounts: function(orders) {
    var counts = [0, 0, 0, 0, 0]
    orders.forEach(function(t) {
      var tabIdx = t.status - 1  // 1→0, 2→1, ... 5→4
      if (tabIdx >= 0 && tabIdx <= 4) counts[tabIdx]++
    })
    return counts
  },

  // ============ Tab 切换（唯一入口） ============
  handleTabSwitch: function(tabIndex, sourceOrders) {
    var orders = sourceOrders || this.data.allOrders
    tabIndex = parseInt(tabIndex, 10)
    if (isNaN(tabIndex) || tabIndex < 0 || tabIndex > 4) tabIndex = 0
    var targetStatus = TAB_TO_STATUS[tabIndex]
    var filtered = orders.filter(function(t) { return t.status === targetStatus })
    this.setData({ currentTab: tabIndex, displayOrderList: filtered })
  },

  onTabTap: function(e) {
    var idx = parseInt(e.currentTarget.dataset.index, 10)
    this.handleTabSwitch(idx)
  },

  onSwitchPeriod: function() {
    var self = this
    wx.showActionSheet({
      itemList: ['今日', '本周', '本月', '本季度'],
      success: function(res) {
        var periods = ['今日', '本周', '本月', '本季度']
        self.setData({ periodText: periods[res.tapIndex] })
      }
    })
  },

  // ============ 待沟通 Tab 0：候选阿姨电话联系 ============
  callNanny: function(e) {
    var phone = e.currentTarget.dataset.phone
    if (!phone) { wx.showToast({ title: '暂无该阿姨电话', icon: 'none' }); return }
    wx.makePhoneCall({
      phoneNumber: phone,
      fail: function() { wx.showToast({ title: '拨号已取消', icon: 'none' }) }
    })
  },

  // ============ 待沟通 Tab 0：点击【指派TA】 → 二次确认 → 调用接口 ============
  onAssignTap: function(e) {
    var orderId = e.currentTarget.dataset.orderId
    var nannyId = e.currentTarget.dataset.nannyId
    var nannyName = e.currentTarget.dataset.nannyName
    if (!orderId || !nannyId) return
    this.setData({
      showAssignModal: true,
      assignOrderId: orderId,
      assignNannyId: nannyId,
      assignNannyName: nannyName || '该阿姨'
    })
  },

  closeAssignModal: function() {
    this.setData({ showAssignModal: false, assignOrderId: '', assignNannyId: '', assignNannyName: '' })
  },

  // 确认指派：调用 assignNanny 接口 → 状态 1→2 → 刷新列表
  confirmAssign: function() {
    var self = this
    var orderId = this.data.assignOrderId
    var nannyId = this.data.assignNannyId
    var nannyName = this.data.assignNannyName
    if (!orderId || !nannyId) { this.closeAssignModal(); return }
    wx.showLoading({ title: '指派中...', mask: true })
    orderApi.assignNanny(orderId, nannyId, nannyName).then(function(res) {
      wx.hideLoading()
      self.closeAssignModal()
      if (res && res.success) {
        wx.showToast({ title: '已指派给' + (nannyName || '接单阿姨'), icon: 'success' })
        // 重新拉取（Mock 里 workspaceTasks 已经被 assignNanny 修改了）
        return orderApi.getCompanyWorkspaceTasks()
      }
      return Promise.reject(new Error('指派失败'))
    }).then(function(list) {
      if (!list || list.length === 0) list = mock.workspaceTasks || []
      self.initOrders(list)
    }).catch(function(err) {
      wx.hideLoading()
      self.closeAssignModal()
      var msg = (err && err.message) ? err.message : '指派失败，请重试'
      wx.showToast({ title: msg, icon: 'none' })
    })
  },

  // ============ 待出发 Tab 1：展示已指派阿姨信息（电话联系按钮） ============
  callAssignedNanny: function(e) {
    var phone = e.currentTarget.dataset.phone
    if (!phone) {
      // 从 nannyPool 找
      var id = e.currentTarget.dataset.nannyId
      var p = NANNY_POOL.find(function(n) { return n.id === id })
      phone = p ? p.phone : ''
    }
    if (!phone) { wx.showToast({ title: '暂无电话', icon: 'none' }); return }
    wx.makePhoneCall({
      phoneNumber: phone,
      fail: function() { wx.showToast({ title: '拨号已取消', icon: 'none' }) }
    })
  },

  // ============ 待验收 Tab 3：通过/驳回按钮 ============
  auditPass: function(e) {
    var id = e.currentTarget.dataset.id
    var self = this
    wx.showModal({
      title: '确认通过验收',
      content: '通过后订单将进入"已完成"状态并归档。',
      confirmText: '通过',
      confirmColor: '#059669',
      success: function(res) {
        if (res.confirm) {
          orderApi.auditOrder(id, true, '').then(function() {
            wx.showToast({ title: '已通过验收', icon: 'success' })
            var list = self.data.allOrders.map(function(t) {
              if (t.id === id) { var n = Object.assign({}, t); n.status = 5; return n }
              return t
            })
            self.initOrders(list)
          }).catch(function() { wx.showToast({ title: '操作失败', icon: 'none' }) })
        }
      }
    })
  },

  auditReject: function(e) {
    var id = e.currentTarget.dataset.id
    var self = this
    wx.showModal({
      title: '驳回验收',
      editable: true,
      placeholderText: '请输入驳回原因（将同步给阿姨）',
      confirmText: '驳回',
      confirmColor: '#DC2626',
      success: function(res) {
        if (res.confirm) {
          var reason = res.content || '验收不合格，请返工'
          orderApi.auditOrder(id, false, reason).then(function() {
            wx.showToast({ title: '已驳回，等待返工', icon: 'none' })
            var list = self.data.allOrders.map(function(t) {
              if (t.id === id) {
                var n = Object.assign({}, t)
                n.status = 3   // 4→3：驳回回到服务中（返工）
                n.rejectReason = reason
                return n
              }
              return t
            })
            self.initOrders(list)
          }).catch(function() { wx.showToast({ title: '操作失败', icon: 'none' }) })
        }
      }
    })
  },

  // ============ 辅助：点击订单卡片空白区暂不跳转 ============
  tapOrder: function(e) {
    // 预留：后续可跳转订单详情页
  },

  viewAllOrders: function() {
    wx.showToast({ title: '查看全部订单', icon: 'none' })
  }
})
