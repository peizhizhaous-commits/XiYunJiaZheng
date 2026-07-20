Component({
  properties: {
    task: { type: Object, value: {} }
  },
  computed: {},
  data: {
    statusClass: 'progress'
  },
  observers: {
    'task.status': function(status) {
      var map = {
        '进行中': 'progress',
        '待上传': 'upload',
        '审核中': 'review',
        '已完成': 'done'
      }
      this.setData({ statusClass: map[status] || 'progress' })
    }
  },
  methods: {
    onNavigate: function() {
      this.triggerEvent('navigate', { address: this.properties.task.address })
    },
    onUpload: function() {
      this.triggerEvent('upload', { id: this.properties.task.id })
    }
  }
})
