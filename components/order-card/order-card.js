Component({
  properties: {
    order: {
      type: Object,
      value: {}
    }
  },
  methods: {
    onCardTap: function() {
      this.triggerEvent('cardtap', { id: this.properties.order.id })
    },
    onShareTap: function() {
      this.triggerEvent('share', { id: this.properties.order.id })
    },
    onGrabTap: function() {
      this.triggerEvent('grab', { id: this.properties.order.id })
    }
  }
})
