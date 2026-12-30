/* Android: orientación del reproductor y botón Atrás del sistema. */
(function () {
  'use strict';
  var N = window.KinoxNative;
  if (N) document.body.classList.add('kinox-native');
  var last = null;
  function sync() {
    var p = document.getElementById('screen-player');
    var on = !!(p && p.classList.contains('is-active') && !p.classList.contains('is-mini'));
    if (on !== last) { last = on; if (N) N.setVideo(on); }
  }
  var p = document.getElementById('screen-player');
  if (p) new MutationObserver(sync).observe(p, { attributes: true, attributeFilter: ['class'] });
  sync();
  /* Devuelve true si la app consumió "Atrás"; false para salir. */
  window.kinoxBack = function () {
    var b = document.getElementById('desktop-back');
    if (b && !b.hidden && !b.disabled) { b.click(); return true; }
    return false;
  };
})();
