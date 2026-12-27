/* Adaptador Android: conserva la API desktop que consume la interfaz Kinox. */
(function () {
  'use strict';
  var native = window.KinoxAndroid;
  function base() { try { return native ? String(native.getServerUrl() || '').replace(/\/$/, '') : ''; } catch (_) { return ''; } }
  function request(path, options) {
    var root = base();
    if (!root) return Promise.resolve({ ok: false, error: 'Configura el servidor Kinox para usar el catálogo.' });
    return fetch(root + path, options || {}).then(function (r) {
      return r.text().then(function (t) { try { return JSON.parse(t); } catch (_) { return { ok: r.ok, error: t || 'Respuesta no válida' }; } });
    });
  }
  window.KINOX_ANDROID = true;
  window.desktop = {
    service: function (method, parameters) {
      return request('/api/service', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ method: method, parameters: parameters || {} }) })
        .then(function (r) { return r.returnValue === undefined ? { returnValue: false, errorText: r.error || 'Servidor Kinox no configurado' } : r; });
    },
    fullscreen: function () { return Promise.resolve({ returnValue: true }); },
    cuenta: function () { return request('/__acceso/cuenta'); },
    cuentaNombre: function (nombre) { return request('/__acceso/nombre', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nombre: nombre }) }); },
    cuentaSalir: function () { return request('/__acceso/salir', { method: 'POST' }).then(function () { location.reload(); return true; }); },
    openYoutube: function (url) { if (url) window.open(String(url), '_blank'); return Promise.resolve({ returnValue: true }); },
    info: function () { return Promise.resolve({ version: 'Android 0.3.0', platform: 'android', arch: '', independent: true, upstream: '' }); },
    onAction: function () { return function () {}; },
    has: function () { return false; },
    configureServer: function () { if (native) native.configureServer(); }
  };
  window.addEventListener('kinox-server-changed', function () { location.reload(); });
  window.addEventListener('DOMContentLoaded', function () {
    var script = document.createElement('script');
    script.src = 'desktop/bridge.js';
    document.body.appendChild(script);
    var b = document.createElement('button');
    b.textContent = 'Servidor'; b.setAttribute('aria-label', 'Configurar servidor Kinox');
    b.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:2147483646;background:#20172b;color:#fff;border:1px solid #76618d;border-radius:20px;padding:9px 14px;font:600 12px sans-serif;opacity:.85';
    b.onclick = function () { if (window.desktop.configureServer) window.desktop.configureServer(); };
    document.body.appendChild(b);
  });
})();
