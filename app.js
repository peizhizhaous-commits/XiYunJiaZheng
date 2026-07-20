App({
  globalData: {
    userInfo: null,
    city: '北京市',
    version: '1.0.0'
  },
  
  onLaunch() {
    console.log('喜云家政派单平台启动')
    this.checkUpdate()
  },

  checkUpdate() {
    if (wx.canIUse('getUpdateManager')) {
      const updateManager = wx.getUpdateManager()
      updateManager.onCheckForUpdate((res) => {
        if (res.hasUpdate) {
          updateManager.onUpdateReady(() => {
            wx.showModal({
              title: '更新提示',
              content: '新版本已经准备好，是否重启应用？',
              success: (res) => {
                if (res.confirm) {
                  updateManager.applyUpdate()
                }
              }
            })
          })
          updateManager.onUpdateFailed(() => {
            wx.showToast({ title: '更新失败，请删除小程序重新搜索打开', icon: 'none' })
          })
        }
      })
    }
  }
})
