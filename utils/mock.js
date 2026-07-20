const categories = ['全部', '日常保洁', '深度保洁', '开荒保洁', '玻璃清洗']

const taskList = [
  {
    id: 'T001',
    category: '日常保洁',
    title: '日常保洁 2-3小时',
    address: '朝阳区建国路88号SOHO现代城A座1208',
    time: '2026-07-19 14:00',
    date: '今天 14:00',
    price: 168,
    distance: 3.2,
    iconType: 'cleaning',
    status: '',
    pictureUpload: false,
    duration: '2-3',
    remark: '需要自带清洁工具，客户有宠物请注意',
    lat: 39.908823,
    lng: 116.471589
  },
  {
    id: 'T002',
    category: '深度保洁',
    title: '深度保洁 4-5小时',
    address: '海淀区中关村大街1号理想国际大厦B座601',
    time: '2026-07-19 09:00',
    date: '今天 09:00',
    price: 388,
    distance: 5.1,
    iconType: 'deep',
    status: '',
    pictureUpload: false,
    duration: '4-5',
    remark: '重点清洁厨房和卫生间，需携带专业设备',
    lat: 39.9836,
    lng: 116.3186
  },
  {
    id: 'T003',
    category: '开荒保洁',
    title: '新房开荒保洁 120㎡',
    address: '西城区金融街甲15号丰融国际中心',
    time: '2026-07-20 10:00',
    date: '明天 10:00',
    price: 680,
    distance: 8.7,
    iconType: 'newhouse',
    status: '',
    pictureUpload: false,
    duration: '6-8',
    area: '120',
    remark: '新装修房屋，需要清理建筑垃圾和灰尘',
    lat: 39.9123,
    lng: 116.3567
  },
  {
    id: 'T004',
    category: '玻璃清洗',
    title: '外墙玻璃清洗 3小时',
    address: '东城区东长安街1号东方广场W3座',
    time: '2026-07-19 15:30',
    date: '今天 15:30',
    price: 258,
    distance: 4.5,
    iconType: 'glass',
    status: '',
    pictureUpload: false,
    duration: '3',
    remark: '高层作业，需要有高空作业经验',
    lat: 39.9123,
    lng: 116.4074
  },
  {
    id: 'T005',
    category: '日常保洁',
    title: '日常保洁 3小时',
    address: '朝阳区望京SOHO T1栋2205',
    time: '2026-07-20 14:00',
    date: '明天 14:00',
    price: 198,
    distance: 6.3,
    iconType: 'cleaning',
    status: '',
    pictureUpload: false,
    duration: '3',
    remark: '',
    lat: 39.9872,
    lng: 116.4789
  },
  {
    id: 'T006',
    category: '深度保洁',
    title: '厨房深度清洁 2小时',
    address: '丰台区丽泽路300号居然之家旁',
    time: '2026-07-21 09:00',
    date: '后天 09:00',
    price: 288,
    distance: 12.0,
    iconType: 'deep',
    status: '',
    pictureUpload: false,
    duration: '2',
    remark: '油烟机需要重点清洁，客户要求较高',
    lat: 39.8672,
    lng: 116.3214
  }
]

const workspaceTasks = [
  {
    id: 'W001',
    category: '日常保洁',
    title: '日常保洁 2-3小时',
    address: '朝阳区建国路88号SOHO现代城A座1208',
    time: '2026-07-19 14:00',
    date: '今天 14:00',
    price: 168,
    distance: 3.2,
    iconType: 'cleaning',
    status: '进行中',
    pictureUpload: false,
    duration: '2-3',
    remark: '需要自带清洁工具，客户有宠物请注意',
    lat: 39.908823,
    lng: 116.471589
  },
  {
    id: 'W002',
    category: '深度保洁',
    title: '深度保洁 4-5小时',
    address: '海淀区中关村大街1号理想国际大厦B座601',
    time: '2026-07-19 09:00',
    date: '今天 09:00',
    price: 388,
    distance: 5.1,
    iconType: 'deep',
    status: '待上传',
    pictureUpload: true,
    duration: '4-5',
    remark: '重点清洁厨房和卫生间，需携带专业设备',
    lat: 39.9836,
    lng: 116.3186
  },
  {
    id: 'W003',
    category: '开荒保洁',
    title: '新房开荒保洁 120㎡',
    address: '西城区金融街甲15号丰融国际中心',
    time: '2026-07-18 10:00',
    date: '昨天 10:00',
    price: 680,
    distance: 8.7,
    iconType: 'newhouse',
    status: '审核中',
    pictureUpload: false,
    duration: '6-8',
    area: '120',
    remark: '新装修房屋，需要清理建筑垃圾和灰尘',
    lat: 39.9123,
    lng: 116.3567
  },
  {
    id: 'W004',
    category: '玻璃清洗',
    title: '外墙玻璃清洗 3小时',
    address: '东城区东长安街1号东方广场W3座',
    time: '2026-07-17 15:30',
    date: '前天 15:30',
    price: 258,
    distance: 4.5,
    iconType: 'glass',
    status: '已完成',
    pictureUpload: false,
    duration: '3',
    remark: '高层作业，需要有高空作业经验',
    lat: 39.9123,
    lng: 116.4074
  }
]

const statsData = {
  todayOrders: 12,
  monthOrders: 28,
  completionRate: '96%'
}

const profileData = {
  name: '张阿姨',
  role: '认证保姆',
  rating: 4.9,
  reviewCount: 102,
  intro: '服务认真、经验丰富、好评率高',
  totalIncome: 12800.00,
  orderHistoryCount: 128
}

const statusTabs = ['全部任务', '进行中', '待上传', '审核中', '已完成']

module.exports = {
  categories,
  taskList,
  workspaceTasks,
  statsData,
  profileData,
  statusTabs
}
