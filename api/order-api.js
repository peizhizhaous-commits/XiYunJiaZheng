var http = require('./request')
var mock = require('../utils/mock')
var orderModel = require('../models/order')

var USE_MOCK = false

function getOrderList(params) {
  if (USE_MOCK) {
    var list = mock.taskList.map(function(item) {
      return orderModel.createOrder(item)
    })
    return Promise.resolve(list)
  }
  return http.request({ url: '/api/order/list', data: params }).then(function(data) {
    return data.map(function(item) {
      return orderModel.createOrder(item)
    })
  })
}

function getWorkspaceTasks() {
  if (USE_MOCK) {
    var list = mock.workspaceTasks.map(function(item) {
      return orderModel.createOrder(item)
    })
    return Promise.resolve(list)
  }
  return http.request({ url: '/api/order/list', data: { status: 'active' } }).then(function(data) {
    return data.map(function(item) {
      return orderModel.createOrder(item)
    })
  })
}

function getOrderDetail(id) {
  if (USE_MOCK) {
    var found = mock.taskList.find(function(t) { return t.id === id })
    if (!found) found = mock.workspaceTasks.find(function(t) { return t.id === id })
    if (!found) found = mock.taskList[0]
    return Promise.resolve(orderModel.createOrder(found))
  }
  return http.request({ url: '/api/order/detail', data: { id: id } }).then(function(data) {
    return orderModel.createOrder(data)
  })
}

function publishOrder(data) {
  if (USE_MOCK) {
    return Promise.resolve({ id: 'NEW' + Date.now() })
  }
  return http.request({ url: '/api/order/publish', method: 'POST', data: data })
}

function grabOrder(orderId, nannyId, nannyName, nannyPhone) {
  if (USE_MOCK) {
    // ========== 核心改动：抢单不再直接锁定 ==========
    // 1. 将订单状态变更为 待沟通(1)
    // 2. 将当前阿姨加入 candidateNannies 候选数组（支持多人抢单）
    // 3. 返回提示"已提交抢单意向，等待公司确认"
    var found = mock.taskList.find(function(t) { return t.id === orderId })
    // 兼容工作台上已被人抢过的订单
    if (!found) found = mock.workspaceTasks.find(function(t) { return t.id === orderId })
    if (!found) {
      return Promise.reject({ message: '订单不存在或已失效' })
    }

    // 初始化 candidateNannies
    if (!Array.isArray(found.candidateNannies)) {
      found.candidateNannies = []
    }
    // 同一个阿姨不能重复抢
    var already = found.candidateNannies.find(function(n) { return n.id === nannyId })
    if (already) {
      return Promise.resolve({
        success: true,
        existed: true,
        message: '您已提交过抢单意向，继续等待公司确认即可'
      })
    }

    // 状态流转：0(待匹配) → 1(待沟通)
    if (found.status === 0 || found.status === '' || found.status === '待匹配') {
      found.status = 1
    }
    // 加入候选数组
    var bidTime = new Date()
    var bidAt = bidTime.getFullYear() + '-' +
      String(bidTime.getMonth() + 1).padStart(2, '0') + '-' +
      String(bidTime.getDate()).padStart(2, '0') + ' ' +
      String(bidTime.getHours()).padStart(2, '0') + ':' +
      String(bidTime.getMinutes()).padStart(2, '0')
    found.candidateNannies.push({
      id: nannyId,
      name: nannyName || '阿姨' + nannyId,
      phone: nannyPhone || '400-888-8888',
      avatar: (nannyName || '阿').charAt(0),
      bidAt: bidAt
    })
    // 同步到 workspaceTasks（如果在那里的话）
    var inWorkspace = mock.workspaceTasks.findIndex(function(t) { return t.id === orderId })
    if (inWorkspace >= 0) {
      mock.workspaceTasks[inWorkspace] = Object.assign({}, mock.workspaceTasks[inWorkspace], found)
    } else {
      // 首次被抢的订单，同步到工作台上（在公司端可见）
      mock.workspaceTasks.push(Object.assign({}, found))
    }

    return Promise.resolve({
      success: true,
      status: 1,  // 待沟通
      candidateCount: found.candidateNannies.length,
      message: '已提交抢单意向，等待公司确认'
    })
  }
  return http.request({ url: '/api/order/grab', method: 'POST', data: { orderId: orderId, nannyId: nannyId, nannyName: nannyName, nannyPhone: nannyPhone } })
}

function uploadPhotos(orderId, photos) {
  if (USE_MOCK) {
    return Promise.resolve({ success: true })
  }
  return http.request({ url: '/api/order/upload-photo', method: 'POST', data: { orderId: orderId, photos: photos } })
}

function auditOrder(orderId, isPass, rejectReason) {
  if (USE_MOCK) {
    return Promise.resolve({ success: true })
  }
  return http.request({ url: '/api/order/audit', method: 'POST', data: { orderId: orderId, isPass: isPass, rejectReason: rejectReason } })
}

// ============ 新增：公司端指派唯一接单阿姨 ============
// 触发状态流转：待沟通(1) → 待出发(2)
// 指派后，其他候选阿姨在下一次进入阿姨端工作台时会看到此单消失 + Toast
function assignNanny(orderId, nannyId, nannyName) {
  if (USE_MOCK) {
    // 先在 taskList 中找，再在 workspaceTasks 中找
    var found = mock.taskList.find(function(t) { return t.id === orderId })
    var wIdx = mock.workspaceTasks.findIndex(function(t) { return t.id === orderId })
    if (wIdx >= 0) found = mock.workspaceTasks[wIdx]
    if (!found) {
      return Promise.reject({ message: '订单不存在' })
    }
    // 状态流转：1(待沟通) → 2(待出发)
    found.status = 2
    // 记录唯一接单阿姨
    found.nannyId = nannyId
    found.nannyName = nannyName || (mock.nannyPool.find(function(n) { return n.id === nannyId }) || {}).name || '接单阿姨'
    // 保留候选阿姨列表（作为指派记录，清空不显示）
    // found.candidateNannies = []  // 可选：是否清空
    // 同步 workspaceTasks
    if (wIdx < 0) {
      mock.workspaceTasks.push(found)
    } else {
      mock.workspaceTasks[wIdx] = Object.assign({}, mock.workspaceTasks[wIdx], found)
    }
    return Promise.resolve({
      success: true,
      status: 2,  // 待出发
      nannyId: nannyId,
      nannyName: found.nannyName,
      // 给公司端返回：其他阿姨要看到"指派给别人"的提示，需要这个被拒绝的列表
      rejectedNannies: (found.candidateNannies || []).filter(function(n) { return n.id !== nannyId }).map(function(n) { return n.id })
    })
  }
  return http.request({ url: '/api/order/assign-nanny', method: 'POST', data: { orderId: orderId, nannyId: nannyId, nannyName: nannyName } })
}

// ============ 新增：公司端工作台订单列表 ============
// 返回所有 status>=1（即不是大厅0=待匹配）的订单，包含 candidateNannies
function getCompanyWorkspaceTasks(params) {
  if (USE_MOCK) {
    var list = mock.workspaceTasks.map(function(item) {
      return orderModel.createOrder(item)
    })
    return Promise.resolve(list)
  }
  return http.request({ url: '/api/order/list', data: Object.assign({ role: 'company' }, params || {}) }).then(function(data) {
    return data.map(function(item) {
      return orderModel.createOrder(item)
    })
  })
}

module.exports = {
  getOrderList: getOrderList,
  getWorkspaceTasks: getWorkspaceTasks,
  getOrderDetail: getOrderDetail,
  publishOrder: publishOrder,
  grabOrder: grabOrder,
  uploadPhotos: uploadPhotos,
  auditOrder: auditOrder,
  assignNanny: assignNanny,                 // 新增
  getCompanyWorkspaceTasks: getCompanyWorkspaceTasks  // 新增
}
