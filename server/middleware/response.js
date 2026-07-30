/**
 * 统一响应结构
 * { code, message, data, timestamp }
 *
 * code: 0=成功, 400=参数错误, 401=未登录, 403=无权限, 404=资源不存在, 500=服务器错误
 */

var SUCCESS = 0
var BAD_REQUEST = 400
var UNAUTHORIZED = 401
var FORBIDDEN = 403
var NOT_FOUND = 404
var SERVER_ERROR = 500

function send(res, code, message, data) {
  var payload = {
    code: code,
    message: message || '',
    data: data || null,
    timestamp: Date.now()
  }
  var httpStatus = code === 0 ? 200 : code
  res.status(httpStatus).json(payload)
}

function ok(res, data, message) {
  send(res, SUCCESS, message || 'success', data)
}

function fail(res, message, code) {
  send(res, code || SERVER_ERROR, message || 'server error', null)
}

function badRequest(res, message) {
  send(res, BAD_REQUEST, message || 'bad request', null)
}

function unauthorized(res, message) {
  send(res, UNAUTHORIZED, message || 'unauthorized', null)
}

function notFound(res, message) {
  send(res, NOT_FOUND, message || 'not found', null)
}

function forbidden(res, message) {
  send(res, FORBIDDEN, message || 'forbidden', null)
}

module.exports = {
  SUCCESS: SUCCESS,
  BAD_REQUEST: BAD_REQUEST,
  UNAUTHORIZED: UNAUTHORIZED,
  FORBIDDEN: FORBIDDEN,
  NOT_FOUND: NOT_FOUND,
  SERVER_ERROR: SERVER_ERROR,
  send: send,
  ok: ok,
  fail: fail,
  badRequest: badRequest,
  unauthorized: unauthorized,
  notFound: notFound,
  forbidden: forbidden
}
