Component({
  properties: {
    name: { type: String, value: '' },
    src: { type: String, value: '' },
    size: { type: String, value: 'md' }
  },
  methods: {
    onTap: function() {
      this.triggerEvent('tap')
    }
  }
})
