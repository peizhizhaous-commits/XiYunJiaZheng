var http = require('./request')
var mock = require('../utils/mock')
var orderModel = require('../models/order')

var USE_MOCK = true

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

function grabOrder(orderId, nannyId) {
  if (USE_MOCK) {
    return Promise.resolve({ success: true })
  }
  return http.request({ url: '/api/order/grab', method: 'POST', data: { orderId: orderId, nannyId: nannyId } })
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

module.exports = {
  getOrderList: getOrderList,
  getWorkspaceTasks: getWorkspaceTasks,
  getOrderDetail: getOrderDetail,
  publishOrder: publishOrder,
  grabOrder: grabOrder,
  uploadPhotos: uploadPhotos,
  auditOrder: auditOrder
}
