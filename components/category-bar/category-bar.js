Component({
  properties: {
    items: {
      type: Array,
      value: []
    },
    active: {
      type: Number,
      value: 0
    }
  },
  methods: {
    onTap: function(e) {
      var index = e.currentTarget.dataset.index
      this.triggerEvent('change', { index: index })
    }
  }
})
