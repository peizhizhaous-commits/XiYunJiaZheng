var http = require('./request')
var mock = require('../utils/mock')
var userModel = require('../models/user')

var USE_MOCK = false

function login(phone, role) {
  if (USE_MOCK) {
    http.setToken('mock_token_123456')
    return Promise.resolve({ token: 'mock_token_123456' })
  }
  return http.request({ url: '/api/user/login', method: 'POST', data: { phone: phone, role: role } }).then(function(data) {
    http.setToken(data.token)
    return data
  })
}

function getProfile() {
  if (USE_MOCK) {
    return Promise.resolve(userModel.createUser(mock.profileData))
  }
  return http.request({ url: '/api/user/profile' }).then(function(data) {
    return userModel.createUser(data)
  })
}

function updateProfile(data) {
  if (USE_MOCK) {
    return Promise.resolve({ success: true })
  }
  return http.request({ url: '/api/user/profile', method: 'POST', data: data })
}

function updateLocation(lat, lng) {
  if (USE_MOCK) {
    return Promise.resolve({ success: true })
  }
  return http.request({ url: '/api/user/location', method: 'POST', data: { lat: lat, lng: lng } })
}

function getStats() {
  if (USE_MOCK) {
    return Promise.resolve(mock.statsData)
  }
  return http.request({ url: '/api/stats/nanny' })
}

function getCompanyStats() {
  if (USE_MOCK) {
    return Promise.resolve({
      monthOrders: 156,
      matchRate: '92%',
      avgAuditTime: '1.5h'
    })
  }
  return http.request({ url: '/api/stats/company' })
}

module.exports = {
  login: login,
  getProfile: getProfile,
  updateProfile: updateProfile,
  updateLocation: updateLocation,
  getStats: getStats,
  getCompanyStats: getCompanyStats
}
