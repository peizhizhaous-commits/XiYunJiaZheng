var constants = require('./constants')

function createUser(raw) {
  return {
    id: raw._id || raw.id || '',
    role: raw.role || constants.ROLE.NANNY,
    nickname: raw.nickname || raw.name || '',
    avatarUrl: raw.avatarUrl || '',
    phone: raw.phone || '',
    city: raw.city || (raw.location && raw.location.city) || '北京市',
    lat: raw.lat || (raw.location && raw.location.lat) || 0,
    lng: raw.lng || (raw.location && raw.location.lng) || 0,
    credibility: {
      level: raw.level || (raw.credibility && raw.credibility.level) || constants.CREDIBILITY.NORMAL,
      completeRate: raw.completeRate || (raw.credibility && raw.credibility.completeRate) || 0,
      totalOrders: raw.totalOrders || (raw.credibility && raw.credibility.totalOrders) || 0,
      rejectCount: raw.rejectCount || (raw.credibility && raw.credibility.rejectCount) || 0
    },
    balance: raw.balance || 0,
    rating: raw.rating || 0,
    reviewCount: raw.reviewCount || 0,
    intro: raw.intro || '',
    roleText: raw.roleText || raw.role || '',
    totalIncome: raw.totalIncome || 0,
    orderHistoryCount: raw.orderHistoryCount || 0,
    tags: raw.tags || [],
    serviceYears: raw.serviceYears || 0,
    reputation: raw.reputation || '',
    goodReviewRate: raw.goodReviewRate || '',
    withdrawBalance: raw.withdrawBalance || 0,
    createdAt: raw.createdAt || ''
  }
}

function isGold(user) {
  return user.credibility.level === constants.CREDIBILITY.GOLD
}

function isSilver(user) {
  return user.credibility.level === constants.CREDIBILITY.SILVER
}

module.exports = {
  createUser: createUser,
  isGold: isGold,
  isSilver: isSilver
}
