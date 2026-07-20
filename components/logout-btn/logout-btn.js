Component({
  properties: {
    text: { type: String, value: '退出登录' }
  },
  methods: {
    onLogout: function() {
      this.triggerEvent('logout')
    }
  }
})
