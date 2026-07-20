Page({
  data: {},

  onLoad: function() {},

  onSelectRole: function(e) {
    var role = e.currentTarget.dataset.role
    
    wx.showLoading({ title: '加载中...' })
    
    setTimeout(function() {
      wx.hideLoading()
      
      if (role === 'nanny') {
        wx.switchTab({ url: '/pages/nanny/index/index' })
      } else {
        wx.navigateTo({ url: '/pages/company/index/index' })
      }
    }, 500)
  }
})
