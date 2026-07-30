var constants = require('./constants')

function normalizeStatus(rawStatus) {
  if (typeof rawStatus === 'number' && !isNaN(rawStatus)) {
    if (rawStatus >= 0 && rawStatus <= 5) return rawStatus
    return 0
  }
  if (typeof rawStatus === 'string') {
    var num = constants.STATUS_NAME_TO_NUM[rawStatus]
    if (num !== undefined) return num
    // 兼容纯数字字符串
    var parsed = parseInt(rawStatus, 10)
    if (!isNaN(parsed) && parsed >= 0 && parsed <= 5) return parsed
  }
  return 0 // 兜底：待匹配
}

function createOrder(raw) {
  var status = normalizeStatus(raw.status)
  return {
    id: raw._id || raw.id || '',
    companyId: raw.companyId || '',
    nannyId: raw.nannyId || '',
    serviceType: raw.serviceType || raw.category || '',
    serviceCode: raw.serviceCode || '',
    serviceName: raw.serviceName || '',
    title: raw.title || '',
    duration: raw.duration || '',
    price: raw.price || 0,
    startTime: raw.startTime || raw.time || '',
    dateText: raw.date || raw.dateText || '',
    address: {
      text: raw.address || (raw.address && raw.address.text) || '',
      lat: raw.lat || (raw.address && raw.address.lat) || 0,
      lng: raw.lng || (raw.address && raw.address.lng) || 0
    },
    addressShort: raw.addressShort || '',
    addressFull: raw.addressFull || '',
    addressExtra: raw.addressExtra || '',
    distance: raw.distance || 0,
    // 核心：状态统一为数字编码
    status: status,
    // 预计算的中文标签（给 WXML 直接渲染，免得到处再算）
    statusLabel: constants.STATUS_NUM_TO_LABEL[status] || '待匹配',
    // ========= 新增：抢单候选阿姨数组（多人抢单）=========
    // 结构：{ id, name, phone, avatar, level, rating, bidAt, orderCount }
    candidateNannies: Array.isArray(raw.candidateNannies) ? raw.candidateNannies : [],
    // 兼容旧字段名
    candidate_nannies: Array.isArray(raw.candidate_nannies) ? raw.candidate_nannies : (Array.isArray(raw.candidateNannies) ? raw.candidateNannies : []),
    photos: raw.photos || [],
    rejectReason: raw.rejectReason || '',
    remark: raw.remark || '',
    area: raw.area || '',
    iconType: raw.iconType || 'cleaning',
    pictureUpload: raw.pictureUpload || false,
    nannyName: raw.nannyName || '',
    employerPhone: raw.employerPhone || '',
    wechat: raw.wechat || '',
    offlineSettled: raw.offlineSettled || false,
    rated: raw.rated || false,
    waitTime: raw.waitTime || '',
    publishedAt: raw.publishedAt || '',
    requirements: raw.requirements || '',
    createdAt: raw.createdAt || '',
    updatedAt: raw.updatedAt || ''
  }
}

function getStatusClass(status) {
  var num = normalizeStatus(status)
  return constants.STATUS_CLASS_MAP[num] || ''
}

function getStatusColor(status) {
  var num = normalizeStatus(status)
  return constants.STATUS_COLOR_MAP[num] || { bg: '#F5F8FA', text: '#8FA8BC' }
}

// 抢单/接单/服务中可操作（状态 1=待沟通, 2=待出发, 3=服务中）
function isActionable(status) {
  var num = normalizeStatus(status)
  return num === 1 || num === 2 || num === 3
}

// 是否为阿姨端工作台显示的订单（即已经进入了阿姨的待办列表）
// 条件：status >= 1 且（ nannyId=自己 OR status === 1 且 candidateNannies 包含自己）
function isVisibleToNanny(order, nannyId) {
  if (!order) return false
  if (order.nannyId && order.nannyId === nannyId) return true
  if (order.status === 1 && Array.isArray(order.candidateNannies)) {
    return order.candidateNannies.some(function(n) { return n.id === nannyId })
  }
  return false
}

module.exports = {
  createOrder: createOrder,
  getStatusClass: getStatusClass,
  getStatusColor: getStatusColor,
  isActionable: isActionable,
  isVisibleToNanny: isVisibleToNanny,
  normalizeStatus: normalizeStatus
}
