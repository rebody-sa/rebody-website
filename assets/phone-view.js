/* phone-view.js — desktop-only «Mobile view» preview: the same live site inside a 390x844 phone frame (owner request 13 Dec). */
(function () {
  'use strict';
  var D = document;
  if (window.name === 'rb-phone') { D.documentElement.classList.add('rb-in-phone'); return; }
  var ar = function () { return (D.documentElement.lang || '').slice(0, 2) === 'ar'; };
  var css = D.createElement('style');
  css.textContent =
    '#rbPvBtn{position:fixed;z-index:2147483000;inset-block-end:20px;inset-inline-start:20px;display:none;align-items:center;gap:8px;height:44px;padding:0 18px;border-radius:999px;border:1px solid rgba(127,127,127,.35);background:var(--bg,#fff);color:var(--ink,#111);font:inherit;font-size:15px;font-weight:600;cursor:pointer;box-shadow:0 6px 24px rgba(0,0,0,.18)}' +
    '#rbPvBtn svg{width:18px;height:18px}' +
    '@media (min-width:900px) and (hover:hover){#rbPvBtn{display:inline-flex}}' +
    '#rbPv{position:fixed;inset:0;z-index:2147483001;background:rgba(10,14,12,.78);display:flex;align-items:center;justify-content:center;gap:28px}' +
    '#rbPv .rbPvPh{width:414px;height:min(892px,calc(100vh - 40px));border-radius:46px;background:#0b0b0b;padding:12px;box-shadow:0 30px 80px rgba(0,0,0,.5);position:relative}' +
    '#rbPv iframe{width:390px;height:100%;border:0;border-radius:36px;background:#fff;display:block}' +
    '#rbPv .rbPvX{position:absolute;inset-block-start:20px;inset-inline-end:20px;height:44px;padding:0 18px;border-radius:999px;border:0;background:#fff;color:#111;font:inherit;font-size:15px;font-weight:600;cursor:pointer}';
  D.head.appendChild(css);
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg>';
  var btn = D.createElement('button');
  btn.type = 'button'; btn.id = 'rbPvBtn';
  function label() { var t = ar() ? 'عرض الموبايل' : 'Mobile view'; if (btn.dataset.t !== t) { btn.dataset.t = t; btn.innerHTML = ICON + '<span>' + t + '</span>'; } }
  label();
  btn.addEventListener('click', function () {
    if (D.getElementById('rbPv')) return;
    var ov = D.createElement('div'); ov.id = 'rbPv';
    var ph = D.createElement('div'); ph.className = 'rbPvPh';
    var fr = D.createElement('iframe'); fr.name = 'rb-phone'; fr.title = ar() ? 'عرض الموبايل' : 'Mobile view';
    fr.src = location.href;
    ph.appendChild(fr); ov.appendChild(ph);
    var x = D.createElement('button'); x.type = 'button'; x.className = 'rbPvX'; x.textContent = ar() ? 'إغلاق' : 'Close';
    x.addEventListener('click', function () { ov.remove(); D.documentElement.style.overflow = ''; });
    ov.appendChild(x);
    D.body.appendChild(ov); D.documentElement.style.overflow = 'hidden';
  });
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var o = D.getElementById('rbPv'); if (o) { o.remove(); D.documentElement.style.overflow = ''; } } });
  function mount() { if (D.body && !D.getElementById('rbPvBtn')) D.body.appendChild(btn); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', mount); else mount();
  new MutationObserver(label).observe(D.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
