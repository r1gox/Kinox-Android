/* Controles táctiles sobre el video (ficha y pantalla completa).
   Cada botón usa una función que la app ya tiene. */
(function () {
  'use strict';
  function $(s) { return document.querySelector(s); }
  function svg(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>'; }
  var I = { play: 'M8 5l11 7-11 7z', pause: 'M8 5v14M16 5v14', back: 'M4 4v5h5M5 9a8 8 0 1 1-1 5', fwd: 'M20 4v5h-5M19 9a8 8 0 1 0 1 5',
    full: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5', gear: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 5v4M6 15v4', list: 'M8 6h12M8 12h12M8 18h12M4 6h0M4 12h0M4 18h0',
    home: 'M3 11l9-8 9 8M5 10v10h14V10', video: 'M4 5h16v14H4zM10 9l5 3-5 3z', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5', menu: 'M4 6h16M4 12h16M4 18h16' };
  function make(tag, cls, html) { var e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; return e; }
  function btn(cls, icon, label, fn) {
    var b = make('button', cls, svg(I[icon])); b.type = 'button'; b.setAttribute('aria-label', label);
    b.addEventListener('click', function (ev) { ev.stopPropagation(); ev.preventDefault(); fn(); });
    return b;
  }
  function video() { return document.getElementById('player-video'); }
  function tap(s) { var e = $(s); if (e) e.click(); }
  var player = document.getElementById('screen-player'), app = document.getElementById('app');
  if (!player || !app) return;

  var bar = make('div', 'kx-ctl');
  ['click', 'pointerdown', 'pointerup', 'touchstart', 'touchend'].forEach(function (t) { bar.addEventListener(t, function (e) { e.stopPropagation(); wake(e); }); });
  /* Pantalla completa: tocar muestra u oculta los controles. */
  var hide;
  function wake(e) {
    if (e.type !== 'click' || player.classList.contains('is-mini')) return;
    var on = e.target === bar ? !bar.classList.contains('kx-show') : true;
    bar.classList.toggle('kx-show', on);
    clearTimeout(hide);
    if (on) hide = setTimeout(function () { var v = video(); if (v && !v.paused) bar.classList.remove('kx-show'); }, 4000);
  }
  var play = btn('kx-play', 'play', 'Reproducir o pausar', function () { var v = video(); if (!v) return; if (v.paused) v.play(); else v.pause(); });
  var time = make('span', 'kx-time'), seek = make('input', 'kx-seek');
  seek.type = 'range'; seek.min = 0; seek.max = 1000; seek.value = 0;
  seek.addEventListener('input', function () { var v = video(); if (v && isFinite(v.duration)) v.currentTime = v.duration * seek.value / 1000; });
  function jump(s) { var v = video(); if (v) v.currentTime = Math.max(0, v.currentTime + s); }
  bar.appendChild(btn('kx-gear', 'gear', 'Idioma y subtítulos', function () { tap('.detail-btn[data-kind="language"]'); }));
  bar.appendChild(btn('kx-rw', 'back', 'Retroceder 10 segundos', function () { jump(-10); }));
  bar.appendChild(play);
  bar.appendChild(btn('kx-ff', 'fwd', 'Avanzar 10 segundos', function () { jump(10); }));
  bar.appendChild(time); bar.appendChild(seek);
  bar.appendChild(btn('kx-full', 'full', 'Pantalla completa', function () { tap('.detail-btn[data-kind="fullscreen"]'); }));
  player.appendChild(bar);

  function fmt(t) { t = isFinite(t) ? Math.floor(t) : 0; var m = Math.floor(t / 60), s = t % 60; return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; }
  var was = null;
  setInterval(function () {
    var v = video(); if (!v || !player.classList.contains('is-active')) return;
    bar.classList.toggle('kx-live', !isFinite(v.duration));
    time.textContent = fmt(v.currentTime) + ' / ' + fmt(v.duration);
    if (isFinite(v.duration) && v.duration) seek.value = Math.round(v.currentTime / v.duration * 1000);
    if (v.paused !== was) { was = v.paused; play.innerHTML = svg(v.paused ? I.play : I.pause); }
  }, 500);

})();

/* TV en vivo: tocar la vista previa hace lo mismo que el marco original, que está oculto en teléfono. */
document.addEventListener('click', function (e) {
  if (!e.target.closest || !e.target.closest('.home-page-tv .live-main')) return;
  var f = document.querySelector('.home-page-tv .live-focus');
  if (f) f.click();
});
