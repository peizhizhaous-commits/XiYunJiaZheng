Component({
  properties: {
    order: { type: Object, value: {} },
    showActions: { type: Boolean, value: false }
  },
  methods: {
    onPass: function() {
      this.triggerEvent('pass', { id: this.properties.order.id })
    },
    onReject: function() {
      this.triggerEvent('reject', { id: this.properties.order.id })
    }
  }
})
