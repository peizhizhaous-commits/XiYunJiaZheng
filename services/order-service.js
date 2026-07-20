var orderApi = require('../api/order-api')
var orderModel = require('../models/order')

var orderService = {
  getList: function(params) {
    return orderApi.getOrderList(params)
  },

  getWorkspaceTasks: function() {
    return orderApi.getWorkspaceTasks()
  },

  getDetail: function(id) {
    return orderApi.getOrderDetail(id)
  },

  publish: function(data) {
    return orderApi.publishOrder(data)
  },

  grab: function(orderId, nannyId) {
    return orderApi.grabOrder(orderId, nannyId)
  },

  uploadPhoto: function(orderId, photos) {
    return orderApi.uploadPhotos(orderId, photos)
  },

  audit: function(orderId, isPass, reason) {
    return orderApi.auditOrder(orderId, isPass, reason)
  },

  splitColumns: function(list) {
    var left = []
    var right = []
    for (var i = 0; i < list.length; i++) {
      if (i % 2 === 0) {
        left.push(list[i])
      } else {
        right.push(list[i])
      }
    }
    return { left: left, right: right }
  }
}

module.exports = orderService
