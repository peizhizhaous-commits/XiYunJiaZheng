Component({
  properties: {
    menus: {
      type: Array,
      value: []
    }
  },
  methods: {
    onMenuTap: function(e) {
      var title = e.currentTarget.dataset.title
      var index = e.currentTarget.dataset.index
      this.triggerEvent('menutap', { title: title, index: index })
    }
  }
})
