/* Puente Android de Kinox. El catálogo incluido se muestra sin servidor; las operaciones
   de detalle/resolución usan un backend autorizado cuando se configura. */
(function () {
  'use strict';
  var native = window.KinoxAndroid;
  function base() { try { return native ? String(native.getServerUrl() || '').replace(/\/+$/, '') : ''; } catch (_) { return ''; } }
  function request(path, options) {
    var root = base();
    if (!root) return Promise.resolve({ returnValue:false, errorText:'Catálogo local disponible. Para fichas completas y reproducción, configura el servidor Kinox.' });
    return fetch(root + path, options || {}).then(function (r) {
      return r.text().then(function (t) { var data; try { data=JSON.parse(t); } catch (_) { data={}; }
        if (!r.ok) return { returnValue:false, errorText:data.errorText || data.error || ('Error HTTP '+r.status) };
        return data;
      });
    }).catch(function (e) { return { returnValue:false, errorText:'No se pudo conectar con el servidor Kinox: '+(e && e.message || 'error de red') }; });
  }
  window.KINOX_ANDROID = true;
  window.KINOX_DESKTOP = true;
  window.desktop = {
    service:function(method, parameters) { return request('/api/service',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({method:method,parameters:parameters||{}})}); },
    fullscreen:function(){return Promise.resolve({returnValue:true});},
    cuenta:function(){return request('/__acceso/cuenta');},
    cuentaNombre:function(nombre){return request('/__acceso/nombre',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nombre:nombre})});},
    cuentaSalir:function(){return request('/__acceso/salir',{method:'POST'}).then(function(){location.reload();return true;});},
    openYoutube:function(url){if(url)window.open(String(url),'_blank');return Promise.resolve({returnValue:true});},
    info:function(){return Promise.resolve({version:'Android 0.4.0',platform:'android',arch:'',independent:true,upstream:''});},
    onAction:function(){return function(){};}, has:function(){return false;},
    configureServer:function(){if(native)native.configureServer();}
  };
  window.PalmServiceBridge=function(){this.cancelled=false;};
  window.PalmServiceBridge.prototype.call=function(uri,body){
    var self=this, method=String(uri||'').replace(/\/+$/,'').split('/').pop(), payload={};
    try{payload=JSON.parse(body||'{}');}catch(_){}
    window.desktop.service(method,payload).then(function(result){if(!self.cancelled&&self.onservicecallback)self.onservicecallback(JSON.stringify(result));});
  };
  window.PalmServiceBridge.prototype.cancel=function(){this.cancelled=true;};
  window.addEventListener('kinox-server-changed',function(){location.reload();});
  document.addEventListener('DOMContentLoaded',function(){
    document.body.classList.add('desktop','kinox-android');
    var b=document.createElement('button'); b.textContent='Servidor'; b.setAttribute('aria-label','Configurar servidor Kinox');
    b.style.cssText='position:fixed;right:22px;bottom:18px;z-index:2147483646;background:#17191f;color:#fff;border:1px solid #555;border-radius:20px;padding:12px 18px;font:600 16px sans-serif;opacity:.9';
    b.onclick=function(){window.desktop.configureServer();}; document.body.appendChild(b);
  });
})();
