Component({
  properties: {
    selected: {
      type: String,
      value: 'index'
    }
  },

  methods: {
    onSwitch: function(e) {
      var tab = e.currentTarget.dataset.tab
      if (tab === this.data.selected) return
      var routes = {
        index: '/pages/company/index/index',
        workspace: '/pages/company/workspace/workspace',
        profile: '/pages/company/profile/profile'
      }
      var url = routes[tab]
      if (url) {
        wx.redirectTo({ url: url })
      }
    }
  }
})
