// ========================================
// 订单状态机（核心业务流程编码）
// 0 = 待匹配 (大厅订单，未被任何阿姨抢)
// 1 = 待沟通 (阿姨已抢单，加入 candidate_nannies，等待公司确认指派)
// 2 = 待出发 (公司已指派唯一接单阿姨，阿姨准备动身)
// 3 = 服务中 (阿姨已到达现场开始干活)
// 4 = 待验收 (活干完，照片已上传，等待公司点通过)
// 5 = 已完成 (验收通过，已结算归档)
// ========================================
var ORDER_STATUS = {
  PENDING: 0,           // 待匹配
  WAIT_CONFIRM: 1,      // 待沟通（新增）
  WAIT_DEPART: 2,       // 待出发
  IN_SERVICE: 3,        // 服务中
  WAIT_AUDIT: 4,        // 待验收
  COMPLETED: 5,         // 已完成
  REJECTED: 3,          // 驳回重做（复用服务中编码，靠 rejectReason 字段区分）
  CANCELLED: -1         // 已取消
}

// 中文状态名 → 数字编码（兼容旧字符串数据）
var STATUS_NAME_TO_NUM = {
  '待匹配': 0,
  '待沟通': 1,
  'wait_confirm': 1,
  '待出发': 2,
  '进行中': 2,          // 旧名兼容
  '服务中': 3,
  '待上传': 3,          // 旧名兼容
  '驳回重做': 3,
  '待验收': 4,
  '审核中': 4,          // 旧名兼容
  '已完成': 5
}

// 数字编码 → 中文显示文本
var STATUS_NUM_TO_LABEL = {
  0: '待匹配',
  1: '待沟通',
  2: '待出发',
  3: '服务中',
  4: '待验收',
  5: '已完成',
  '-1': '已取消'
}

// 状态类名映射（WXSS 用）
var STATUS_CLASS_MAP = {}
STATUS_CLASS_MAP[0] = 'pending-match'
STATUS_CLASS_MAP[1] = 'wait-confirm'
STATUS_CLASS_MAP[2] = 'wait-depart'
STATUS_CLASS_MAP[3] = 'in-service'
STATUS_CLASS_MAP[4] = 'wait-audit'
STATUS_CLASS_MAP[5] = 'completed'

// 状态颜色映射
var STATUS_COLOR_MAP = {}
STATUS_COLOR_MAP[0] = { bg: '#F1F5F9', text: '#64748B' }    // 待匹配：灰色
STATUS_COLOR_MAP[1] = { bg: '#F3E8FF', text: '#7C3AED' }    // 待沟通：紫色
STATUS_COLOR_MAP[2] = { bg: '#DBEAFE', text: '#2563EB' }    // 待出发：蓝色
STATUS_COLOR_MAP[3] = { bg: '#D1FAE5', text: '#059669' }    // 服务中：绿色
STATUS_COLOR_MAP[4] = { bg: '#FEF3C7', text: '#D97706' }    // 待验收：琥珀色
STATUS_COLOR_MAP[5] = { bg: '#E2E8F0', text: '#475569' }    // 已完成：灰蓝色

var SERVICE_TYPES = ['日常保洁', '深度保洁', '开荒保洁', '玻璃清洗', '家电清洗']

var CATEGORIES = ['全部', '日常保洁', '深度保洁', '开荒保洁', '玻璃清洗', '家电清洗']

var ROLE = {
  NANNY: 'nanny',
  COMPANY: 'company'
}

var CREDIBILITY = {
  GOLD: '金牌',
  SILVER: '银牌',
  NORMAL: '普通'
}

var PAGE_SIZE = 10

module.exports = {
  ORDER_STATUS: ORDER_STATUS,
  STATUS_NAME_TO_NUM: STATUS_NAME_TO_NUM,
  STATUS_NUM_TO_LABEL: STATUS_NUM_TO_LABEL,
  STATUS_CLASS_MAP: STATUS_CLASS_MAP,
  STATUS_COLOR_MAP: STATUS_COLOR_MAP,
  SERVICE_TYPES: SERVICE_TYPES,
  CATEGORIES: CATEGORIES,
  ROLE: ROLE,
  CREDIBILITY: CREDIBILITY,
  PAGE_SIZE: PAGE_SIZE
}
