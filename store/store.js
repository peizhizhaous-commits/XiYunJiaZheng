function Store(initialData) {
  this._data = initialData || {}
  this._listeners = {}
}

Store.prototype.get = function(key) {
  return this._data[key]
}

Store.prototype.set = function(key, value) {
  this._data[key] = value
  this._emit(key, value)
}

Store.prototype.getAll = function() {
  return this._data
}

Store.prototype._emit = function(key, value) {
  var fns = this._listeners[key] || []
  for (var i = 0; i < fns.length; i++) {
    fns[i](value)
  }
}

Store.prototype.on = function(key, fn) {
  if (!this._listeners[key]) this._listeners[key] = []
  this._listeners[key].push(fn)
}

Store.prototype.off = function(key, fn) {
  var fns = this._listeners[key] || []
  this._listeners[key] = fns.filter(function(f) { return f !== fn })
}

Store.prototype.update = function(key, updater) {
  var current = this._data[key]
  var next = updater(current)
  this.set(key, next)
}

module.exports = Store
