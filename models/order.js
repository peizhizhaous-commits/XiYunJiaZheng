var constants = require('./constants')

function createOrder(raw) {
  return {
    id: raw._id || raw.id || '',
    companyId: raw.companyId || '',
    nannyId: raw.nannyId || '',
    serviceType: raw.serviceType || raw.category || '',
    title: raw.title || '',
    duration: raw.duration || '',
    price: raw.price || 0,
    startTime: raw.startTime || raw.time || '',
    dateText: raw.date || raw.dateText || '',
    address: {
      text: raw.address || (raw.address && raw.address.text) || '',
      lat: raw.lat || (raw.address && raw.address.lat) || 0,
      lng: raw.lng || (raw.address && raw.address.lng) || 0
    },
    distance: raw.distance || 0,
    status: raw.status || constants.ORDER_STATUS.PENDING,
    photos: raw.photos || [],
    rejectReason: raw.rejectReason || '',
    remark: raw.remark || '',
    area: raw.area || '',
    iconType: raw.iconType || 'cleaning',
    pictureUpload: raw.pictureUpload || false,
    nannyName: raw.nannyName || '',
    waitTime: raw.waitTime || '',
    createdAt: raw.createdAt || '',
    updatedAt: raw.updatedAt || ''
  }
}

function getStatusClass(status) {
  return constants.STATUS_CLASS_MAP[status] || ''
}

function getStatusColor(status) {
  return constants.STATUS_COLOR_MAP[status] || { bg: '#F5F8FA', text: '#8FA8BC' }
}

function isActionable(status) {
  return status === constants.ORDER_STATUS.IN_PROGRESS || 
         status === constants.ORDER_STATUS.WAIT_UPLOAD
}

module.exports = {
  createOrder: createOrder,
  getStatusClass: getStatusClass,
  getStatusColor: getStatusColor,
  isActionable: isActionable
}
