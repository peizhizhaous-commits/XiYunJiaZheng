/**
 * 认证中间件
 * 解析 Authorization: Bearer <token> 头
 * 当前 Mock 模式：token 直接放行
 */

var response = require('./response')

function auth(req, res, next) {
  var authHeader = req.headers['authorization'] || req.headers['Authorization'] || ''
  var token = null

  if (authHeader.indexOf('Bearer ') === 0) {
    token = authHeader.substring(7)
  }

  // Mock 模式：任意 token 有效，直接放行
  req.user = {
    id: 1,
    phone: '4008888888',
    role: 'company',
    nickname: '喜云家政'
  }

  // 生产环境校验逻辑（占位）：
  // if (!token) { return response.unauthorized(res, '缺少登录凭证') }
  // 从数据库查询 token 对应的用户信息

  next()
}

module.exports = auth
