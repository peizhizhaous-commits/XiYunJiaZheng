var Store = require('./store')
var orderApi = require('../api/order-api')
var userApi = require('../api/user-api')

var nannyStore = new Store({
  currentUser: null,
  orderList: [],
  filteredList: [],
  workspaceTasks: [],
  activeCategory: 0,
  stats: { todayOrders: 0, monthOrders: 0, completionRate: '0%' }
})

nannyStore.loadProfile = function() {
  var self = this
  return userApi.getProfile().then(function(user) {
    self.set('currentUser', user)
    return user
  })
}

nannyStore.loadOrders = function() {
  var self = this
  return orderApi.getOrderList().then(function(list) {
    self.set('orderList', list)
    self.set('filteredList', list)
    return list
  })
}

nannyStore.loadWorkspaceTasks = function() {
  var self = this
  return orderApi.getWorkspaceTasks().then(function(list) {
    self.set('workspaceTasks', list)
    return list
  })
}

nannyStore.loadStats = function() {
  var self = this
  return userApi.getStats().then(function(stats) {
    self.set('stats', stats)
    return stats
  })
}

nannyStore.filterByCategory = function(index, categories) {
  var cat = categories[index]
  var all = this.get('orderList')
  var filtered = cat === '全部' ? all : all.filter(function(t) { return t.serviceType === cat })
  this.set('activeCategory', index)
  this.set('filteredList', filtered)
  return filtered
}

nannyStore.grabOrder = function(orderId) {
  var self = this
  return orderApi.grabOrder(orderId, 'current_nanny_id').then(function() {
    var all = self.get('orderList').filter(function(t) { return t.id !== orderId })
    var filtered = self.get('filteredList').filter(function(t) { return t.id !== orderId })
    self.set('orderList', all)
    self.set('filteredList', filtered)
    return true
  })
}

nannyStore.uploadPhoto = function(orderId) {
  var self = this
  return orderApi.uploadPhotos(orderId, ['photo_url']).then(function() {
    var tasks = self.get('workspaceTasks').map(function(t) {
      if (t.id === orderId) {
        t.status = '审核中'
        t.pictureUpload = false
      }
      return t
    })
    self.set('workspaceTasks', tasks)
    return true
  })
}

module.exports = nannyStore
