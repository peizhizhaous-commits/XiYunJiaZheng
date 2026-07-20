Component({
  data: {
    selected: 0,
    list: [
      {
        pagePath: "/pages/company/index/index",
        text: "首页",
        iconPath: "/images/tab_home.png",
        selectedIconPath: "/images/tab_home_active.png"
      },
      {
        pagePath: "/pages/company/workspace/workspace",
        text: "数据",
        iconPath: "/images/tab_work.png",
        selectedIconPath: "/images/tab_work_active.png"
      },
      {
        pagePath: "/pages/company/profile/profile",
        text: "我的",
        iconPath: "/images/tab_profile.png",
        selectedIconPath: "/images/tab_profile_active.png"
      }
    ]
  },

  methods: {
    switchTab: function(e) {
      var url = e.currentTarget.dataset.url
      
      wx.switchTab({
        url: url,
        fail: function() {
          wx.navigateTo({
            url: url
          })
        }
      })
    }
  }
})
