/* nav-x.js — mobile bottom tab bar (owner 13 Dec, reference: floating pill tab bar)
   الرئيسية · القائمة · البحث · السلة · حسابي — the active tab grows into a red pill with its label. */
(function () {
  'use strict';
  var D = document, H = D.documentElement;
  if (window.name === 'rb-phone' && false) return;
  var ar = function () { return (H.lang || '').slice(0, 2) === 'ar'; };
  var I = {
    home: '<svg viewBox="0 0 24 24"><path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.5H9v5.5H5.5A1.5 1.5 0 0 1 4 19z"/></svg>',
    menu: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>',
    cart: '<svg viewBox="0 0 24 24"><path d="M6 8h12l-1 11.5a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 19.5z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>',
    acct: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.2-3.6 4-5.3 7.5-5.3s6.3 1.7 7.5 5.3"/></svg>'
  };
  var L = { home: ['الرئيسية', 'Home'], menu: ['القائمة', 'Menu'], search: ['البحث', 'Search'], cart: ['السلة', 'Cart'], acct: ['حسابي', 'Account'] };
  var nav;
  function build() {
    if (D.getElementById('rbTab')) return;
    nav = D.createElement('nav'); nav.id = 'rbTab'; nav.setAttribute('aria-label', 'Rebody');
    ['home', 'menu', 'search', 'cart', 'acct'].forEach(function (k) {
      var b = D.createElement(k === 'home' || k === 'acct' || k === 'cart' ? 'a' : 'button');
      if (b.tagName === 'A') b.href = k === 'home' ? '#home' : k === 'cart' ? '#cart' : '#account'; else b.type = 'button';
      b.className = 'rbt'; b.dataset.k = k;
      b.innerHTML = '<i>' + I[k] + '</i><span></span>' + (k === 'cart' ? '<em class="rbt-n" hidden></em>' : '');
      b.addEventListener('click', function (e) {
        if (k === 'menu') { var bu = D.getElementById('burger'); if (bu) bu.click(); }
        else if (k === 'search') { var s = D.getElementById('hSearch'); if (s) s.click(); }
        else if (k === 'cart') { var c = D.getElementById('hCart'); if (c) { e.preventDefault(); c.click(); } }
        setTimeout(sync, 60);
      });
      nav.appendChild(b);
    });
    D.body.appendChild(nav);
    sync();
  }
  function route() { var h = (location.hash || '#home').replace(/^#/, ''); return h; }
  function sync() {
    themeBtn(); noLenis();
    if (!nav) return;
    var a = ar(), r = route(), open = (D.getElementById('mnav') || {}).classList, srch = D.getElementById('srch');
    var act = open && open.contains('open') ? 'menu' : (srch && srch.classList.contains('open')) ? 'search' : /^(cart|checkout)/.test(r) ? 'cart' : /^account/.test(r) ? 'acct' : /^(home|top)?$/.test(r) ? 'home' : 'menu';
    var ov = !!(open && open.contains('open')); if (nav.classList.contains('over') !== ov) nav.classList.toggle('over', ov);
    [].forEach.call(nav.children, function (b) {
      var k = b.dataset.k, sp = b.querySelector('span'), t = L[k][a ? 0 : 1];
      if (sp.textContent !== t) sp.textContent = t;
      if (b.getAttribute('aria-label') !== t) b.setAttribute('aria-label', t);
      var on = k === act; if (b.classList.contains('on') !== on) b.classList.toggle('on', on);
      if (k === 'cart') { var hc = D.getElementById('hCart'), n = hc ? (hc.textContent || '').replace(/\D/g, '') : ''; var em = b.querySelector('.rbt-n'); var show = n && n !== '0'; if (em.hidden === !!show) em.hidden = !show; if (show && em.textContent !== n) em.textContent = n; }
    });
  }

  /* header on mobile: logo centred, search/cart moved to the tab bar, a dark/light toggle instead */
  var SUN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
  function themeBtn() {
    var hc = D.querySelector('header .hctl'); if (!hc) return;
    var b = D.getElementById('rbTheme');
    if (!b) { b = D.createElement('button'); b.type = 'button'; b.id = 'rbTheme'; b.className = 'rb-theme';
      b.addEventListener('click', function () { var tb = D.getElementById('themeBtn'); if (tb) tb.click(); else { var t = H.dataset.theme === 'light' ? 'dark' : 'light'; H.dataset.theme = t; try { localStorage.setItem('rb3_theme', t); } catch (e) {} } setTimeout(themeBtn, 30); });
      hc.insertBefore(b, hc.firstChild); }
    var light = H.dataset.theme === 'light', html = light ? MOON : SUN, lab = ar() ? (light ? 'الوضع الداكن' : 'الوضع الفاتح') : (light ? 'Dark mode' : 'Light mode');
    if (b.dataset.m !== String(light)) { b.dataset.m = String(light); b.innerHTML = html; }
    if (b.getAttribute('aria-label') !== lab) b.setAttribute('aria-label', lab);
  }

  /* inner scroll areas of sheets must scroll on iPhone: tell the smooth-scroll library (lenis) to leave them alone */
  function noLenis() { ['modal', 'bkStep', 'plxDv', 'mnav', 'srch', 'drawer', 'drawerBody'].forEach(function (id) { var e = D.getElementById(id); if (e && !e.hasAttribute('data-lenis-prevent')) e.setAttribute('data-lenis-prevent', ''); });
    [].forEach.call(D.querySelectorAll('.dd-m, .artv, .artv-p'), function (e) { if (!e.hasAttribute('data-lenis-prevent')) e.setAttribute('data-lenis-prevent', ''); }); }
  function boot() { build(); themeBtn(); noLenis(); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
  window.addEventListener('hashchange', function () { setTimeout(sync, 50); });
  var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(sync, 120); }).observe(H, { attributes: true, attributeFilter: ['lang', 'class', 'data-theme'] });
  ['mnav', 'srch', 'hCart'].forEach(function (id) { var tries = 0; (function w() { var el = D.getElementById(id); if (el) new MutationObserver(function () { clearTimeout(t); t = setTimeout(sync, 120); }).observe(el, { attributes: id !== 'hCart', attributeFilter: id !== 'hCart' ? ['class'] : undefined, childList: id === 'hCart', characterData: id === 'hCart', subtree: id === 'hCart' }); else if (tries++ < 40) setTimeout(w, 250); })(); });
})();
