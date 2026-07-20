var userApi = require('../api/user-api')

var userService = {
  login: function(phone, role) {
    return userApi.login(phone, role)
  },

  getProfile: function() {
    return userApi.getProfile()
  },

  updateProfile: function(data) {
    return userApi.updateProfile(data)
  },

  updateLocation: function(lat, lng) {
    return userApi.updateLocation(lat, lng)
  },

  getStats: function() {
    return userApi.getStats()
  },

  getCompanyStats: function() {
    return userApi.getCompanyStats()
  },

  logout: function() {
    wx.clearStorageSync()
    wx.reLaunch({ url: '/pages/common/role-select/role-select' })
  },

  getCity: function() {
    return wx.getStorageSync('city') || '北京市'
  },

  setCity: function(city) {
    wx.setStorageSync('city', city)
  }
}

module.exports = userService
