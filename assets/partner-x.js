/* Rebody partner pages (12 Dec 2026, طارق)
   One page per partner on «شركاؤنا» (#partners): #pt-<id>. Each page: one photo banner (70/30), the devices and services we run
   with that partner's equipment (only links that exist in window.RB_DEV / window.REBODY), a discount-code block, a consultation button.
   The partner logos on #partners open these pages.
   Self contained: never edits other files, no network calls. Observer is throttled, idempotent and skips its own writes. */

/* Discount codes: the owner will send them. Fill like
   PARTNER_CODES.inbody = { code: 'XXXX', terms: { ar: '…', en: '…' } };
   Nothing is shown as a code until an entry exists here. */
var PARTNER_CODES = {};
/* Demo placeholders (owner, 12 Dec 2026): no amount or percentage until the real codes arrive. Replace each entry when the owner sends them. */
['inbody', 'venus', 'deleo', 'btl', 'inmode', 'candela', 'solta', 'beautyhealth', 'allergan', 'merz', 'tabby', 'tamara'].forEach(function (id) {
  if (!PARTNER_CODES[id]) PARTNER_CODES[id] = { code: 'REBODY-' + id.toUpperCase(), demo: 1, terms: { ar: 'كود تجريبي للعرض، وتفاصيل الخصم تُعلن قريبًا.', en: 'Demo code for display; discount details will be announced soon.' } };
});

(function () {
  'use strict';
  if (window.__partnerX) return; window.__partnerX = 1;
  var D = document, H = D.documentElement;
  var ME = 'assets/media/', ST = ME + 'stock/';
  /* id, display name (as on #partners), kind, maker name in RB_DEV, logo file, banner photo */
  var P = [
    { id: 'inbody', n: 'InBody', k: 'dev', mk: 'InBody', logo: 'inbody', img: ME + 'v11/px-6461076-1600.webp' },
    { id: 'venus', n: 'Venus Concept', k: 'dev', mk: 'Venus Concept', logo: 'venus', dk: 1, img: ST + 'u-15.webp' },
    { id: 'deleo', n: 'Deleo', k: 'dev', mk: 'Deleo', img: ME + 'rebody/images/12-Service-Cards/aesthetic-consultation-1600.webp' },
    { id: 'btl', n: 'BTL', k: 'dev', mk: 'BTL', logo: 'btl', dk: 1, img: ST + 'u-14.webp' },
    { id: 'inmode', n: 'InMode', k: 'dev', mk: 'InMode', logo: 'inmode', img: ST + 'u-21.webp' },
    { id: 'candela', n: 'Candela', k: 'dev', mk: 'Candela', logo: 'candela', dk: 1, img: ME + 'rebody/images/05-IPL/facial-light-treatment-1600.webp' },
    { id: 'solta', n: 'Solta Medical', k: 'dev', mk: 'Solta Medical', logo: 'solta', dk: 1, img: ST + 'u-62.webp' },
    { id: 'beautyhealth', n: 'BeautyHealth', k: 'dev', mk: 'BeautyHealth', img: ME + 'rebody/images/08-HydraFacial/hydrofacial-session-1600.webp' },
    { id: 'allergan', n: 'Allergan Aesthetics', k: 'dev', mk: 'Allergan Aesthetics', img: ST + 'u-13.webp' },
    { id: 'merz', n: 'Merz Aesthetics', k: 'dev', mk: 'Merz Aesthetics', logo: 'merz', dk: 1, img: ST + 'u-16.webp' },
    { id: 'tabby', n: 'tabby', k: 'pay', img: ST + 'u-72.webp' },
    { id: 'tamara', n: 'tamara', k: 'pay', logo: 'tamara', img: ST + 'u-72.webp' }
  ];
  /* clinic photos used only when a card's own picture is already shown in the same row */
  var POOL = [ST + 'u-14.webp', ST + 'u-13.webp', ST + 'u-15.webp', ST + 'u-18.webp', ST + 'u-21.webp', ST + 'u-61.webp', ST + 'u-63.webp', ST + 'u-70.webp', ME + 'rebody/images/12-Service-Cards/aesthetic-consultation-800.webp'];
  /* device cut-outs from the technology page (assets/devx/photos) */
  var DX = 'assets/devx/photos/', DEVPH = { bodytite: 'bodytite-a', coolsculpt: 'coolsculpt-1-a', cristal: 'cristal-w', emsculpt: 'emsculpt-a', emtone: 'emtone-a', gentlemax: 'gentlemax-a', hydra: 'hydra-a', inbody: 'inbody-a', lumecca: 'lumecca-a', morpheus: 'morpheus-a', ulthera: 'ulthera-1-a', venus: 'venus-a' };
  /* owner rule: no photos of uncovered bodies on partner pages (belly, sports bra, bare legs, laser on legs) */
  var BLOCK = /u-(31|32|36|40|42|47|48)\.webp|09-Laser-Hair-Removal/;
  var BYN = {}; P.forEach(function (p) { BYN[p.n.toLowerCase()] = p; });

  function L() { return (H.lang || 'en').slice(0, 2) === 'ar' ? 'ar' : 'en'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function tr(k) { var I = window.I18N || {}, l = H.lang || 'en'; return (I[l] && I[l][k]) || (I.en && I.en[k]) || ''; }
  function noK(s) { return String(s || '').replace(/ـ/g, ''); }   /* compare text without kashida */
  function media(kind, id) { var M = window.RB_MEDIA || {}, S = window.RB_STOCK || {}, k = (M[kind] || {})[id] || (S[kind] || {})[id], m = k && ((M.img || {})[k] || (S.img || {})[k]); return m ? (m.s800 || m.s || '') : ''; }
  function money(n) { var c = H.dataset.cur || 'SAR', v;
    if (c === 'SAR' || c === 'AED') v = (c === 'SAR' ? '⃁' : '⃃') + ' ' + new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 }).format(n);
    else { try { v = new Intl.NumberFormat(c === 'EUR' ? 'de-DE' : 'en-GB', { style: 'currency', currency: c, maximumFractionDigits: 0 }).format(n); } catch (e) { v = String(n); } }
    return H.dir === 'rtl' ? '⁦' + v + '⁩' : v; }

  var T = {
    ar: { devD: 'علامة عالمية نعتمد على أجهزتها في عياداتنا.', payD: 'التقسيط مع {n} حتى 12 شهرًا، ويُختار عند إتمام الطلب في السلة.',
      withH: '{n} في ريبودي', payH: 'ادفع مع {n}', dev: 'جهاز', svc: 'خدمة', det: 'التفاصيل', from: 'يبدأ من',
      shop: 'منتجات متجر ريبودي', shopS: 'المكملات والقهوة والشاي من ريبودي.', svcs: 'خدماتنا', svcsS: 'خدمات العيادة والباقات.', go: 'تصفّح',
      codeH: 'كود الخصم', soon: 'كود الخصم يُضاف قريبًا.', copy: 'نسخ الكود', copied: 'تم النسخ', terms: 'الشروط',
      book: 'احجز استشارة', bookS: 'تحدث مع فريقنا، ونرشح لك الخدمة المناسبة لهدفك.', none: 'لا توجد خدمات مرتبطة بهذا الشريك حاليًا.' },
    en: { devD: 'A global brand whose devices we use in our clinics.', payD: 'Pay in instalments with {n} for up to 12 months. Choose it at checkout in your basket.',
      withH: '{n} at Rebody', payH: 'Pay with {n}', dev: 'Device', svc: 'Service', det: 'Details', from: 'From',
      shop: 'Rebody Shop products', shopS: 'Rebody supplements, coffees and teas.', svcs: 'Our services', svcsS: 'Clinic services and packages.', go: 'Browse',
      codeH: 'Discount code', soon: 'The discount code will be added soon.', copy: 'Copy code', copied: 'Copied', terms: 'Terms',
      book: 'Book a consultation', bookS: 'Talk to our team and we will suggest the right service for your goal.', none: 'No services are linked to this partner yet.' }
  };
  function t() { return T[L()]; }

  /* ---------- data links (only what RB_DEV / REBODY already say) ---------- */
  function devsOf(p) { var R = window.RB_DEV; return p.k === 'dev' && R && R.list ? R.list.filter(function (d) { return d.maker === p.mk; }) : []; }
  function txOf(devs) { var C = window.REBODY || {}, seen = {}, out = [];
    devs.forEach(function (d) { (d.tx || []).forEach(function (id) { if (seen[id]) return; var x = (C.treatments || []).find(function (q) { return q.id === id; }); if (x) { seen[id] = 1; out.push(x); } }); }); return out; }

  /* ---------- pages ---------- */
  function sec(p) { var id = 'pt-' + p.id, s = D.getElementById(id); if (s) return s; var m = D.querySelector('main'); if (!m) return null;
    s = D.createElement('section'); s.id = id; s.className = 'sec sx-page pxp-page'; s.setAttribute('data-pages', id); s.hidden = H.dataset.page !== id; s.innerHTML = '<div class="wrap sx-wrap"></div>'; m.appendChild(s); return s; }
  function logo(p, cls) { return p.logo ? '<span class="pxp-lw' + (p.dk ? ' dk' : '') + '"><img class="' + cls + '" src="assets/partners/' + p.logo + '.png" alt="' + esc(p.n) + '" loading="lazy" onerror="var b=document.createElement(\'b\');b.className=\'pxp-wm\';b.dir=\'ltr\';b.textContent=this.alt;this.parentNode.replaceWith(b)"></span>' : '<b class="' + cls + ' pxp-wm" dir="ltr">' + esc(p.n) + '</b>'; }
  function card(img, lab, name, info, price, href, pk) {
    return '<a class="pxp-card" href="' + href + '"><span class="pxp-ci' + (pk ? ' pxp-pk' : '') + '">' + (img ? '<img src="' + img + '" alt="" loading="lazy" width="800" height="600">' : '') + '</span>' +
      '<span class="pxp-ct"><small>' + esc(lab) + '</small><b class="pxp-cn">' + esc(name) + '</b><span class="pxp-cs">' + esc(info) + '</span>' + (price ? '<span class="pxp-cp">' + price + '</span>' : '') +
      '<span class="btn btn-line sm pxp-cb">' + esc(t().det) + '</span></span></a>'; }
  function render(p) { var s = sec(p); if (!s) return; var x = t(), now = location.hash.slice(1) === 'pt-' + p.id;
    var desc = p.k === 'pay' ? x.payD.replace('{n}', p.n) : x.devD;
    var hero = '<header class="sx-hero"><div class="sx-hi"><img src="' + p.img + '" alt="" width="900" height="675"' + (now ? ' fetchpriority="high"' : ' loading="lazy"') + '></div>' +
      '<div class="sx-ht"><h1 class="pm-h1 sx-h1 pxp-h1" dir="ltr">' + esc(p.n) + '</h1><p class="sx-sub">' + esc(desc) + '</p><div class="sx-acts"><button type="button" class="btn btn-coral" data-px-book="1">' + esc(x.book) + ' ↗</button></div></div></header>';
    var cards = '';
    if (p.k === 'dev') { var dv = devsOf(p), tx = txOf(dv), C = window.REBODY || {}, cur = H.dataset.cur || 'SAR';
      var used = {}; used[p.img] = 1;
      /* no repeated photo inside one row: take the first picture not used yet */
      var pick = function (list) { list = list.filter(function (u) { return u && !BLOCK.test(u); }); for (var i = 0; i < list.length; i++) if (list[i] && !used[list[i]]) { used[list[i]] = 1; return list[i]; } for (var j = 0; j < POOL.length; j++) if (!used[POOL[j]]) { used[POOL[j]] = 1; return POOL[j]; } return list[0] || POOL[0]; };
      /* a service that is the device itself (same id or named in the device name) shows once: device photo, service price and page */
      var merged = {}; dv.forEach(function (d) { var names = [d.id].concat(d.name.toLowerCase().split(/\s*\/\s*/).map(function (w) { return w.replace(/[^a-z0-9]/g, ''); }));
        tx.forEach(function (q) { if (!merged[q.id] && names.indexOf(q.id) >= 0) merged[q.id] = d.id; }); });
      var priceOf = function (q) { var pr = q && q.cat !== 'consult' && q.price && q.price[cur]; return pr ? esc(x.from) + ' ' + money(pr) : ''; };
      cards = dv.map(function (d) { var own = tx.filter(function (q) { return merged[q.id] === d.id; }), q = own.length === 1 ? own[0] : null;
          var ph = DEVPH[d.id] ? DX + DEVPH[d.id] + '.webp' : pick([media('dev', d.id)]); used[ph] = 1;
          return card(ph, x.dev, d.name, tr('tech_' + d.id) || d.tech || '', priceOf(q), q ? '#t-' + q.id : '#dv-' + d.id, !!DEVPH[d.id]); }).join('') +
        tx.filter(function (q) { return !merged[q.id]; }).map(function (q) { return card(pick([media('treat', q.id), media('detail', q.id), media('cats', q.cat)]), tr('c_' + q.cat) || x.svc, tr('t_' + q.id), String(tr('d_' + q.id) || '').split(/[.؟!]/)[0], priceOf(q), '#t-' + q.id); }).join('');
      if (!cards) cards = '<p class="pxp-none">' + esc(x.none) + '</p>'; }
    else cards = card('assets/products/marine.webp', 'Rebody', x.shop, x.shopS, '', '#shop', 1) +
      card(media('cats', 'skin'), 'Rebody', x.svcs, x.svcsS, '', '#treatments');
    var c = PARTNER_CODES[p.id], code = c && c.code ? '<div class="pxp-code"><code dir="ltr">' + esc(c.code) + '</code><button type="button" class="btn btn-coral sm" data-px-copy="' + esc(c.code) + '">' + esc(x.copy) + '</button></div>' + (c.terms && (c.terms[L()] || c.terms.en) ? '<p class="pxp-terms"><b>' + esc(x.terms) + ':</b> ' + esc(c.terms[L()] || c.terms.en) + '</p>' : '') : '<p class="pxp-soon">' + esc(x.soon) + '</p>';
    s.querySelector('.sx-wrap').innerHTML = hero +
      '<section class="sx-blk"><h2>' + esc(x.withH.replace('{n}', p.n)) + '</h2><div class="pxp-grid">' + cards + '</div></section>' +
      '<section class="sx-split pxp-codeb"><div class="sx-st"><h2>' + esc(x.codeH) + '</h2>' + code + '</div><div class="sx-si sx-e pxp-lg">' + logo(p, 'pxp-logo') + '</div></section>' +
      '<section class="pxp-bookb"><div><h2>' + esc(x.book) + '</h2><p>' + esc(x.bookS) + '</p></div><button type="button" class="btn btn-coral" data-px-book="1">' + esc(x.book) + ' ↗</button></section>';
  }
  var lastK = {};
  function renderIf(p, force) { var k = L() + '|' + (H.dataset.cur || ''); if (!force && lastK[p.id] === k && D.getElementById('pt-' + p.id).querySelector('.sx-hero')) return; lastK[p.id] = k; render(p); }
  function titles() { var I = window.I18N || {}; Object.keys(I).forEach(function (l) { P.forEach(function (p) { if (I[l]['pg_pt-' + p.id] !== p.n) I[l]['pg_pt-' + p.id] = p.n; if (I[l]['pgs_pt-' + p.id] == null) I[l]['pgs_pt-' + p.id] = ''; }); }); }
  function fit() { D.querySelectorAll('.pxp-page:not([hidden]) :is(.pxp-h1, .sx-blk > h2, .pxp-codeb h2, .pxp-bookb h2)').forEach(function (el) { el.style.fontSize = ''; var fs = parseFloat(getComputedStyle(el).fontSize) || 40, n = 0;
    while (el.scrollWidth > el.clientWidth + 1 && fs > 24 && n++ < 40) { fs -= 1; el.style.setProperty('font-size', fs + 'px', 'important'); } }); }

  /* ---------- logos on #partners open the pages ---------- */
  function linkLogos() { var n = 0, ar = L() === 'ar';
    D.querySelectorAll('#partners .pt-wm').forEach(function (el) { var p = BYN[noK(el.getAttribute('title') || el.textContent).trim().toLowerCase()]; if (!p) return;
      if (el.getAttribute('data-px') === p.id) return;                  /* already linked: no writes */
      el.setAttribute('data-px', p.id); el.setAttribute('role', 'link'); el.setAttribute('tabindex', '0'); el.setAttribute('aria-label', p.n); n++; });
    return n; }
  function go(el) { var id = el.getAttribute('data-px'); if (id) location.hash = '#pt-' + id; }
  function book() { var b = D.querySelector('[data-book="consult"]:not([data-px-book])'); if (b) b.click(); else location.hash = '#clinic'; }

  /* ---------- wiring ---------- */
  function cur() { var h = H.dataset.page || ''; return h.indexOf('pt-') === 0 ? P.find(function (p) { return 'pt-' + p.id === h; }) : null; }
  function onPage() { var p = cur(); if (p) { renderIf(p); requestAnimationFrame(fit); if (location.hash.slice(1) === 'pt-' + p.id) setTimeout(function () { if (H.dataset.page === 'pt-' + p.id) { if (window.RBScrollTop) window.RBScrollTop(true); else scrollTo(0, 0); } }, 260); }
    if (H.dataset.page === 'partners') linkLogos(); }
  function init() {
    titles(); P.forEach(sec);
    var p0 = P.find(function (p) { return location.hash.slice(1) === 'pt-' + p.id; }); if (p0) renderIf(p0, true);
    linkLogos();
    if (p0) { var h = 'pt-' + p0.id, tries = 0; (function nudge() { if (location.hash.slice(1) !== h || H.dataset.page === h || tries++ >= 8) { if (H.dataset.page === h) onPage(); return; } window.dispatchEvent(new HashChangeEvent('hashchange')); setTimeout(nudge, 600); })(); }
    window.addEventListener('rb:page', function () { setTimeout(onPage, 40); });
    var rt = 0; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(fit, 150); });
    new MutationObserver(function () { setTimeout(function () { titles(); var p = cur(); if (p) renderIf(p); onPage(); }, 90); }).observe(H, { attributes: true, attributeFilter: ['lang', 'data-cur'] });
    /* plan-x may redraw the logo wall: one cheap pass at most every 300 ms, ignoring our own attribute writes */
    var pt = D.getElementById('partners');
    if (pt) { var q = 0, mo = new MutationObserver(function () { if (q) return; q = setTimeout(function () { q = 0; linkLogos(); mo.takeRecords(); }, 300); }); mo.observe(pt, { childList: true, subtree: true }); }
    D.addEventListener('click', function (e) { var el = e.target.closest && e.target.closest('#partners .pt-wm[data-px]'); if (el) { e.preventDefault(); go(el); return; }
      var b = e.target.closest && e.target.closest('[data-px-book]'); if (b) { e.preventDefault(); book(); return; }
      var c = e.target.closest && e.target.closest('[data-px-copy]'); if (c) { var v = c.getAttribute('data-px-copy'), done = function () { c.textContent = t().copied; setTimeout(function () { c.textContent = t().copy; }, 1600); };
        if (navigator.clipboard) navigator.clipboard.writeText(v).then(done, done); else done(); } });
    D.addEventListener('keydown', function (e) { if (e.key !== 'Enter' && e.key !== ' ') return; var el = e.target.closest && e.target.closest('#partners .pt-wm[data-px]'); if (el) { e.preventDefault(); go(el); } });
  }
  (function wait(n) { if (window.REBODY && window.RB_DEV && window.I18N && window.I18N.ar && D.querySelector('main')) init(); else if (n < 1200) setTimeout(function () { wait(n + 1); }, n < 200 ? 50 : 250); })(0);
})();
