/* Android adapter for the original Kinox UI. The Node service is in this APK. */
(function () {
  'use strict';
  var ROOT = 'http://127.0.0.1:8765';
  function request(path, options) {
    return fetch(ROOT + path, options || {}).then(function (r) {
      return r.text().then(function (t) {
        var data; try { data = JSON.parse(t); } catch (_) { data = {}; }
        if (!r.ok) return { returnValue: false, errorText: data.errorText || ('HTTP ' + r.status) };
        return data;
      });
    }).catch(function () { return { returnValue: false, errorText: 'El servicio local de Kinox no está disponible.' }; });
  }
  window.KINOX_ANDROID = true;
  window.KINOX_DESKTOP = true;
  window.desktop = {
    service: function (method, parameters) {
      return request('/api/service', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ method: method, parameters: parameters || {} }) });
    },
    fullscreen: function () { return Promise.resolve({ returnValue: true }); },
    cuenta: function () { return Promise.resolve({ email: '', nombre: '', proveedor: '' }); },
    cuentaNombre: function () { return Promise.resolve({ ok: false }); },
    cuentaSalir: function () { return Promise.resolve({ returnValue: true }); },
    info: function () { return Promise.resolve({ version: 'Android 0.5.0', platform: 'android', arch: '', independent: true, upstream: 'Kinox original' }); },
    onAction: function () { return function () {}; },
    has: function () { return false; }
  };
})();
