var USE_LOCAL = true
var BASE_URL = USE_LOCAL ? 'http://localhost:3000' : 'https://api.xiyun-jiazheng.com'

function getToken() {
  return wx.getStorageSync('token') || ''
}

function setToken(token) {
  wx.setStorageSync('token', token)
}

function clearToken() {
  wx.removeStorageSync('token')
}

function request(options) {
  return new Promise(function(resolve, reject) {
    wx.request({
      url: BASE_URL + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + getToken()
      },
      success: function(res) {
        if (res.statusCode === 200 && res.data.code === 0) {
          resolve(res.data.data)
        } else if (res.statusCode === 401) {
          clearToken()
          wx.reLaunch({ url: '/pages/common/role-select/role-select' })
          reject(new Error('未登录'))
        } else {
          var msg = res.data.message || '请求失败'
          wx.showToast({ title: msg, icon: 'none' })
          reject(new Error(msg))
        }
      },
      fail: function(err) {
        wx.showToast({ title: '网络异常', icon: 'none' })
        reject(err)
      }
    })
  })
}

module.exports = {
  BASE_URL: BASE_URL,
  request: request,
  getToken: getToken,
  setToken: setToken,
  clearToken: clearToken
}
