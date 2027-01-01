/* Android: orientación del reproductor y botón Atrás del sistema. */
(function () {
  'use strict';
  var N = window.KinoxNative;
  if (N) document.body.classList.add('kinox-native');
  var last = null;
  function sync() {
    var p = document.getElementById('screen-player');
    var on = !!(p && p.classList.contains('is-active') && !p.classList.contains('is-mini'));
    if (on === last) return;
    last = on;
    if (N) { N.setVideo(on); return; }
    /* Prueba en navegador: pantalla completa y horizontal, si el navegador lo permite. */
    try {
      if (on) document.documentElement.requestFullscreen().then(function () {
        return screen.orientation.lock('landscape');
      }).catch(function () {});
      else if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
    } catch (e) {}
  }
  var p = document.getElementById('screen-player');
  if (p) new MutationObserver(sync).observe(p, { attributes: true, attributeFilter: ['class'] });
  sync();
  /* Navegador: si Atrás solo cierra la pantalla completa, salir también del reproductor. */
  if (!N) document.addEventListener('fullscreenchange', function () {
    if (!document.fullscreenElement && last && window.kinoxBack) window.kinoxBack();
  });

  /* Inicio en filas horizontales: agrupa tarjetas seguidas (menos la portada). */
  function rows() {
    document.querySelectorAll('.home-page:not(.home-page-tv)').forEach(function (page) {
      var hero = page.querySelector(':scope > .bento');
      Array.prototype.slice.call(page.children).forEach(function (el) {
        var type = el.classList.contains('poster') ? 'p' : (el.classList.contains('bento') && el !== hero ? 'b' : '');
        if (!type) return;
        var row = el.previousElementSibling;
        if (!row || row.getAttribute('data-kx') !== type) {
          row = document.createElement('div');
          row.className = 'kx-row';
          row.setAttribute('data-kx', type);
          page.insertBefore(row, el);
        }
        row.appendChild(el);
        var img = el.querySelector('img[data-poster-src]:not([src])');
        if (img) { img.loading = 'lazy'; img.src = img.getAttribute('data-poster-src'); }
      });
    });
  }
  var home = document.getElementById('home-pages'), pending = false;
  if (home) new MutationObserver(function () {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () { pending = false; rows(); });
  }).observe(home, { childList: true, subtree: true });
  rows();
  /* Devuelve true si la app consumió "Atrás"; false para salir. */
  window.kinoxBack = function () {
    var b = document.getElementById('desktop-back');
    if (b && !b.hidden && !b.disabled) { b.click(); return true; }
    return false;
  };
})();
