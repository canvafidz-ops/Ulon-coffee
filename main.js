(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  var burger = $('#burger'), nav = $('#nav');
  function closeNav() { nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); }
  burger.addEventListener('click', function () {
    var o = nav.classList.toggle('is-open'); burger.setAttribute('aria-expanded', o ? 'true' : 'false');
  });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', closeNav); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(); });

  /* tab menu (ARIA) */
  var tabs = $$('.tabs [role=tab]');
  function select(t, focus) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute('aria-selected', on ? 'true' : 'false'); x.tabIndex = on ? 0 : -1;
      $('#' + x.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) t.focus();
    t.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(t); });
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      else if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') n = tabs[0];
      else if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); select(n, true); }
    });
  });

  /* lightbox galeri */
  var lb = $('#lb'), lbi = $('#lbi');
  if (lb && lbi) {
    $$('.g').forEach(function (g) {
      g.addEventListener('click', function () {
        lbi.src = g.getAttribute('data-full'); lbi.alt = g.getAttribute('data-alt') || '';
        if (lb.showModal) lb.showModal(); else lb.setAttribute('open', '');
      });
    });
    $('#lbx').addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  }

  /* status buka/tutup (WIB) */
  var cfg = { hours: {} };
  try { cfg = JSON.parse($('#cfg').textContent); } catch (e) {}
  function wib() {
    try {
      var p = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Jakarta', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
      var d = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[o.weekday];
      return { d: d, m: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
    } catch (e) { return null; }
  }
  function status() {
    var t = wib(), box = $('#open'), txt = $('#openTxt'); if (!t || !box) return;
    $$('.hrs tr').forEach(function (r) {
      r.classList.toggle('is-today', r.getAttribute('data-days').split(',').indexOf(String(t.d)) > -1);
    });
    var h = cfg.hours[String(t.d)]; if (!h) return;
    var fmt = function (x) { x = x % 24; return (x < 10 ? '0' : '') + x + '.00'; };
    if (t.m >= h[0] * 60 && t.m < h[1] * 60) {
      box.className = 'open is-open'; txt.textContent = 'Buka sekarang · tutup ' + fmt(h[1]);
    } else if (t.m < h[0] * 60) {
      box.className = 'open is-closed'; txt.textContent = 'Tutup · buka hari ini ' + fmt(h[0]);
    } else {
      var nd = cfg.hours[String((t.d + 1) % 7)];
      box.className = 'open is-closed'; txt.textContent = 'Tutup · buka besok ' + fmt(nd ? nd[0] : 8);
    }
  }
  status();
})();
