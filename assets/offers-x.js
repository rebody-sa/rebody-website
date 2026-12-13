/* offers-x.js — Offers page (#x) redesign + compact mobile card lists, owner 13 Dec
   Rules: idempotent (write only when the value differs), never loops, moves nodes (never clones),
   drives the existing controls of plan-x.js (xOffers) instead of re-implementing them. */
(function () {
  'use strict';
  var D = document, H = D.documentElement;
  var ar = function () { return (H.lang || '').slice(0, 2) === 'ar'; };
  var mob = function () { return innerWidth <= 760; };
  var T = {
    ar: { sub: 'عروض العيادات والمنتجات بأسعار الباقات.', cat: 'القسم', all: 'كل العروض', none: 'لا توجد عروض بهذا الاختيار.' },
    en: { sub: 'Clinic and product offers at package prices.', cat: 'Category', all: 'All offers', none: 'No offers match this choice.' }
  };
  var IMG = 'assets/media/rebody/images/05-IPL/facial-light-treatment-800.webp';
  var IMG2 = 'assets/media/rebody/images/05-IPL/facial-light-treatment-1600.webp';
  /* clinic clips that show bare bellies/legs (rule 45) — never shown on the Offers page */
  var BODY_CLIPS = /\/(s1|s2)\.mp4/;

  function setText(el, t) { if (el && el.textContent !== t) el.textContent = t; }
  /* our own small elements: write once per value (other scripts may trim/restyle them; never fight back) */
  function setOnce(el, t) { if (el && el.dataset.ofxT !== t) { el.dataset.ofxT = t; el.textContent = t; } }
  function setAttr(el, k, v) { if (el && el.getAttribute(k) !== v) el.setAttribute(k, v); }
  function tog(el, c, on) { if (el && el.classList.contains(c) !== !!on) el.classList.toggle(c, !!on); }

  /* ---------------- Offers page ---------------- */
  function offers() {
    var box = D.getElementById('plxXo'); if (!box || !box.getClientRects().length) return;
    var L = ar() ? T.ar : T.en;
    var fl = box.querySelector(':scope > .xo-fl'); if (!fl) return;
    tog(box, 'ofx', true);

    /* 1) one banner: photo on top (fades), kashida title, one-line subtitle */
    var top = fl.querySelector(':scope > .xo-top');
    if (top) {
      var md = top.querySelector(':scope > .ofx-media');
      if (!md) { md = D.createElement('div'); md.className = 'ofx-media'; md.setAttribute('aria-hidden', 'true');
        md.innerHTML = '<img src="' + IMG + '" srcset="' + IMG + ' 800w, ' + IMG2 + ' 1600w" sizes="(max-width: 760px) 100vw, 60vw" alt="" width="800" height="533" fetchpriority="high" decoding="async">';
        top.insertBefore(md, top.firstChild); }
      var p = top.querySelector(':scope > p'); setText(p, L.sub);
    }

    /* 2) one compact filter bar: segmented type control + [القسم | الترتيب] dropdowns */
    var row = fl.querySelector(':scope > .xo-row'), cats = fl.querySelector(':scope > .xo-cats');
    var dd = fl.querySelector(':scope > .ofx-dd');
    if (!dd) { dd = D.createElement('div'); dd.className = 'ofx-dd'; fl.appendChild(dd); }
    if (cats && cats.nextElementSibling !== dd) cats.after(dd);
    var sort = fl.querySelector('.xo-sort');
    var cl = dd.querySelector(':scope > .ofx-cat');
    if (!cl) { cl = D.createElement('label'); cl.className = 'ofx-cat'; cl.innerHTML = '<span></span><select></select>'; dd.insertBefore(cl, dd.firstChild);
      cl.querySelector('select').addEventListener('change', function (e) {
        var v = e.target.value, b = [].filter.call(D.querySelectorAll('#plxXo .xo-cats [data-xc]'), function (x) { return x.dataset.xc === v; })[0];
        if (b && !b.classList.contains('on')) b.click(); }); }
    setText(cl.querySelector('span'), L.cat);
    if (sort && sort.parentElement !== dd) dd.appendChild(sort);
    if (cats) {
      var sel = cl.querySelector('select'), bs = [].slice.call(cats.querySelectorAll('[data-xc]'));
      var sig = bs.map(function (b) { return b.dataset.xc + '=' + b.textContent.trim(); }).join('|');
      if (sel.dataset.sig !== sig) { sel.dataset.sig = sig; sel.innerHTML = '';
        bs.forEach(function (b) { var o = D.createElement('option'); o.value = b.dataset.xc; o.textContent = b.textContent.trim(); sel.appendChild(o); }); }
      var on = cats.querySelector('[data-xc].on'); if (on && sel.value !== on.dataset.xc) sel.value = on.dataset.xc;
      setAttr(sel, 'aria-label', L.cat);
      /* desktop: pills stay only if they fit on one row */
      tog(box, 'ofx-pills', !mob() && bs.length > 0 && fl.clientWidth / bs.length >= 112);
    }
    setAttr(row, 'role', 'tablist');

    /* 3) the video band goes below the cards; no body clips */
    var bv = box.querySelector(':scope > .xo-bv');
    if (bv) {
      var secs = box.querySelectorAll(':scope > .xo-sec'), last = secs[secs.length - 1];
      var after = last && last.nextElementSibling && last.nextElementSibling.classList.contains('mx-morebtn') ? last.nextElementSibling : last;
      if (after && after.nextElementSibling !== bv) after.after(bv);
      bv.querySelectorAll('video').forEach(function (v) { var bad = BODY_CLIPS.test(v.getAttribute('src') || ''); var sp = v.closest('.xo-ph9') || v;
        if (bad) { tog(sp, 'ofx-off', true); if (!v.paused) v.pause(); if (v.preload !== 'none') v.preload = 'none'; } });
    }

    /* 5) empty results: hide an empty section when the other one has offers; else message + reset */
    var vis = [].slice.call(box.querySelectorAll(':scope > .xo-sec'));
    var full = vis.filter(function (s) { return s.querySelector('.xo-grid'); });
    vis.forEach(function (s) {
      var empty = !s.querySelector('.xo-grid');
      tog(s, 'ofx-empty', empty && full.length > 0);
      var none = s.querySelector('.xo-none');
      if (none && empty && !full.length) {
        setText(none.querySelector('span') || (function () { var sp = D.createElement('span'); none.textContent = ''; none.appendChild(sp); return sp; })(), L.none);
        var rb = none.querySelector('.ofx-reset');
        if (!rb) { rb = D.createElement('button'); rb.type = 'button'; rb.className = 'btn btn-line sm ofx-reset'; none.appendChild(rb);
          rb.addEventListener('click', function () { var c = D.querySelector('#plxXo .xo-cats [data-xc="all"]'); if (c && !c.classList.contains('on')) c.click();
            var t = D.querySelector('#plxXo [data-xt="all"]'); if (t && !t.classList.contains('on')) t.click(); }); }
        setText(rb, L.all);
      }
    });
  }

  /* ---------------- compact horizontal cards on mobile (site-wide) ---------------- */
  var LISTS = 'main :is(.xo-grid, #pks, #offers)';
  var NAMES = ':scope > h3, :scope > :is(.sh-tx,.px-tx,.pm-tx) > :is(h3,.sh-n,.pm-n)';
  function fitNames() {
    if (!mob()) return;
    D.querySelectorAll(LISTS).forEach(function (l) {
      if (!l.getClientRects().length) return;
      [].forEach.call(l.children, function (c) {
        if (!c.getClientRects().length) return;
        if (c.classList.contains('ofx-pc')) return;
        var n = c.querySelector(NAMES); if (!n) return;
        var w = String(n.clientWidth); if (!+w) return;
        if (n.dataset.ofxw === w + '|' + n.textContent.length) return;
        n.style.removeProperty('font-size');
        var fs = parseFloat(getComputedStyle(n).fontSize), i = 0;
        while (n.scrollWidth > n.clientWidth + 1 && fs > 12 && i++ < 16) { fs -= 0.5; n.style.setProperty('font-size', fs + 'px', 'important'); }
        n.dataset.ofxw = w + '|' + n.textContent.length;
      });
    });
  }



  /* ---------------- product lists: Noon-style 2-column grid on mobile ---------------- */
  /* ONE product card everywhere (owner 13 Dec «عمم اللي بنعدله علي الكل»): every product card markup on the site
     (shop grid .pm-card, prime/home .px-card, shop rails .sh-card/.phx-card, offers bundles .xo-p, PDP related .gcard.rel,
     pdp-x .pdpx-pc) gets the same parts: photo surface, heart, «+», category, full name (2 lines), red price + old + «خصم»
     (data only), delivery line, «إضافة» button. Grids = 2 columns; everything else = swipe rail (44%). */
  var PSEL = '.pm-card, .px-card, .sh-card:not(.xo-c), .phx-card, .pdpx-pc, #pdp .pdp-rel > .gcard.rel';
  var PGRID = /^(pmGrid|pxGrid)$/;
  function num(t) { var m = String(t || '').replace(/[,\s ٬]/g, '').match(/\d+(\.\d+)?/); return m ? +m[0] : 0; }
  function inAhsa() { try { return /ahsa|الأحساء|احساء|hofuf|الهفوف|mubarraz|المبرز/i.test(sessionStorage.getItem('rb_addr_draft') || ''); } catch (e) { return false; } }
  function pcId(c) { if (c.dataset.id) return c.dataset.id; var a = c.matches('a[href^="#p-"]') ? c : c.querySelector('a[href^="#p-"]'), h = a && a.getAttribute('href'); if (h) return h.slice(3); var s = c.querySelector('[data-shop^="p:"]'); return s ? s.dataset.shop.slice(2) : ''; }
  function pcGlobal(id) { return id ? [].filter.call(D.querySelectorAll('[data-shop="p:' + id + '"]'), function (b) { return !b.closest('.plx-uh .x'); })[0] : null; }
  function pcIn(c, id) {
    if (id && window.RBCart && typeof window.RBCart.has === 'function') { try { return !!window.RBCart.has('p:' + id); } catch (e) {} }
    var u = c.querySelector('.plx-ua .ua-add.on, .phx-add.on, .pdpx-pc-add.on'); if (u) return true;
    var g = pcGlobal(id); return !!(g && /✓|السلة|basket/i.test(g.textContent) && !/^(إضافة|Add)$/.test(g.textContent.trim()));
  }
  function pcAdd(c, id) {
    if (pcIn(c, id)) { location.hash = '#cart'; return; }
    var b = c.querySelector('.plx-ua .ua-add, .phx-add, .pdpx-pc-add') || pcGlobal(id);
    if (b) b.click(); setTimeout(run, 150);
  }
  function productGrid() {
    var a = ar(), on = mob();
    var L = a ? { add: 'إضافة', inb: 'في السلة ✓', qa: 'إضافة إلى السلة', offer: 'عرض', off: 'خصم ', dl: 'الأحساء 1–2 يوم · باقي المدن 2–3 أيام' }
              : { add: 'Add', inb: 'In basket ✓', qa: 'Add to basket', offer: 'Offer', off: '', dl: 'Al-Ahsa 1–2 days · other cities 2–3 days' };
    var P = (window.REBODY || {}).prime || [], T = (window.I18N || {})[a ? 'ar' : 'en'] || {};
    D.querySelectorAll(PSEL).forEach(function (c) {
      if (c.closest('.ofx-pkq, .pdpx-sheet')) return;
      var g = c.parentElement; if (!g) return;
      var grid = PGRID.test(g.id) || (g.classList.contains('xo-grid') && g.parentElement && g.parentElement.id === 'xoPr');
      var pure = [].every.call(g.children, function (k) { return k.matches(PSEL) || !/^(ARTICLE|A|DIV)$/.test(k.tagName) || k.classList.contains('mx-morebtn') || /fill/.test(k.className); });
      if (!pure) { tog(g, 'ofx-pg', false); tog(g, 'ofx-prail', false); tog(c, 'ofx-pc', false); return; }
      tog(g, 'ofx-pg', grid); tog(g, 'ofx-prail', !grid); tog(c, 'ofx-pc', true);
      /* desktop: a rail whose items fit one row (≤5) becomes a row grid; sideways scroll only when there are more */
      if (!grid) { var nk = [].filter.call(g.children, function (k) { return k.matches(PSEL); }).length; tog(g, 'ofx-pfit', innerWidth >= 1024 && nk > 0 && nk <= 5); }
      if (!grid && on && !g.dataset.ofxRail) { g.dataset.ofxRail = '1'; var mark = function () { g.dataset.ofxUser = '1'; };
        ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(function (ev) { g.addEventListener(ev, mark, { passive: true, once: true }); }); }
      if (!grid && on && !g.dataset.ofxUser && g.scrollLeft !== 0) g.scrollLeft = 0;
      var id = pcId(c), p = id && P.filter(function (x) { return x.id === id; })[0];
      var fig = c.querySelector(':scope > :is(.pm-fig, .px-fig, .sh-fig, .phx-fig, .pdpx-pc-f, .rel-i)');
      var tx = c.querySelector(':scope > :is(.pm-tx, .px-tx, .sh-tx, .phx-tx)') || c;
      /* category (from data when the markup has none) */
      if (!c.querySelector(':scope :is(.pm-cat, .phx-cat, .xo-tag), :scope > .px-tx > small:not(.ofx-dl), :scope > small') && p) {
        var ct = tx.querySelector(':scope > .ofx-cat'); if (!ct) { ct = D.createElement('small'); ct.className = 'ofx-cat'; if (tx === c && fig) fig.after(ct); else tx.insertBefore(ct, tx.firstChild); }
        setOnce(ct, T['px_' + p.cat] || ''); }
      /* price (from data when the markup has none) */
      var prEl = c.querySelector(':scope :is(.pm-pr, .px-pr, .sh-pr, .phx-pr, .pdpx-pc-p, .ofx-pr)') || (c.classList.contains('rel') ? c.querySelector(':scope > span:not(.ofx-strip)') : null);
      if ((!prEl || !prEl.textContent.trim()) && p && p.price && p.price.SAR) { if (!prEl) { prEl = D.createElement('b'); prEl.className = 'ofx-pr'; tx.appendChild(prEl); }
        if (!prEl.textContent.trim()) setText(prEl, '⁦⃁ ' + Math.round(p.price.SAR) + '⁩'); }
      /* «+» quick add + «إضافة» button (both drive the card's own add) */
      var inb = pcIn(c, id), qa = c.querySelector(':scope > .ofx-qa'), ad = c.querySelector(':scope > .ofx-add');
      if (!qa && fig) { qa = D.createElement('button'); qa.type = 'button'; qa.className = 'ofx-qa'; qa.innerHTML = '<span aria-hidden="true"></span>'; c.appendChild(qa);
        qa.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); pcAdd(c, pcId(c)); }); }
      if (!ad) { ad = D.createElement('button'); ad.type = 'button'; ad.className = 'ofx-add'; c.appendChild(ad);
        ad.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); pcAdd(c, pcId(c)); }); }
      if (qa) { tog(qa, 'on', inb); setAttr(qa, 'aria-label', inb ? L.inb : L.qa); setOnce(qa.firstChild, inb ? '✓' : '+'); }
      tog(ad, 'on', inb); setOnce(ad, inb ? L.inb : L.add);
      /* real offer only: struck old price in the data */
      var olds = prEl && prEl.querySelector('s');
      var nowV = prEl ? num(prEl.textContent.replace(olds ? olds.textContent : '', '')) : 0, oldV = olds ? num(olds.textContent) : 0;
      var offer = oldV > nowV && nowV > 0;
      var st = c.querySelector(':scope > .ofx-strip');
      if (offer && !st && fig) { st = D.createElement('span'); st.className = 'ofx-strip'; fig.after(st); }
      if (st) { st.hidden = !offer; setOnce(st, L.offer); }
      var dc = c.querySelector('.ofx-disc');
      if (offer && !dc && prEl) { dc = D.createElement('span'); dc.className = 'ofx-disc'; prEl.after(dc); }
      if (dc) { if (dc.hidden !== !offer) dc.hidden = !offer; if (offer && dc.dataset.ofxL !== H.lang) { dc.dataset.ofxL = H.lang; setOnce(dc, L.off + Math.round((oldV - nowV) / oldV * 100) + '%' + (a ? '' : ' off')); } }
      /* delivery line, right under the price */
      var dv = c.querySelector('.ofx-dl');
      if (!dv && prEl) { dv = D.createElement('small'); dv.className = 'ofx-dl'; (dc || prEl).after(dv); }
      if (dv) { if (dc && dv.previousElementSibling !== dc && dc.parentElement === dv.parentElement) dc.after(dv); if (dv.firstChild) dv.textContent = ''; setAttr(dv, 'data-ofxdl', L.dl); setAttr(dv, 'aria-label', L.dl); }
      /* full name (2 lines): px-card shows data-ofxfull, the link stays on top */
      var h3 = c.querySelector(':scope > .px-tx > h3'), ln = h3 && h3.querySelector('a[title]');
      var full = id && T['pr_' + id] ? T['pr_' + id] : '';
      if (ln) setAttr(h3, 'data-ofxfull', full || h3.dataset.ofxfull || ln.getAttribute('title'));
      var pn = c.querySelector('.phx-n, .pdpx-pc-n'); if (pn && (full || pn.getAttribute('title'))) setAttr(pn, 'data-ofxfull', full || pn.dataset.ofxfull || pn.getAttribute('title'));
    });
  }

  /* ---------------- back to top (mobile) ---------------- */
  var topBtn = null, topRaf = 0;
  function topPill() {
    if (!topBtn) { topBtn = D.createElement('button'); topBtn.type = 'button'; topBtn.id = 'ofxTop'; topBtn.className = 'ofx-top'; D.body.appendChild(topBtn);
      topBtn.addEventListener('click', function () { var rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (window.lenis && lenis.scrollTo) lenis.scrollTo(0, { immediate: rm }); else scrollTo({ top: 0, behavior: rm ? 'auto' : 'smooth' }); });
      addEventListener('scroll', function () { if (topRaf) return; topRaf = requestAnimationFrame(function () { topRaf = 0; topShow(); fpShow(); }); }, { passive: true }); }
    setText(topBtn, ar() ? 'العودة للأعلى ↑' : 'Back to top ↑'); topShow();
  }
  function topShow() { if (topBtn) tog(topBtn, 'on', mob() && scrollY > innerHeight * 2); }


  /* ---------------- floating «⇅ الترتيب | ☰ التصنيف» pill on list pages (mobile) ---------------- */
  var FP = {
    x: { bar: '#plxXo .xo-fl', sort: '#plxXo .xo-sort', cat: '#plxXo .ofx-cat select', grid: '#plxXo .xo-grid' },
    shop: { bar: '.pm-tools', sort: '.pm-tools select', cat: '.pm-tools .pm-chips', grid: '#pmGrid' },
    treatments: { bar: '#offTabs', sort: '', cat: '#offTabs', grid: '#offers' }
  };
  var fpEl = null;
  function fpCfg() { return FP[H.dataset.page || ''] || null; }
  function fpOpen(kind) {
    var c = fpCfg(); if (!c) return; var bar = D.querySelector(c.bar); if (!bar) return;
    var y = bar.getBoundingClientRect().top + scrollY - 90, rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (window.lenis && lenis.scrollTo) lenis.scrollTo(y, { immediate: rm }); else scrollTo({ top: y, behavior: rm ? 'auto' : 'smooth' });
    setTimeout(function () {
      var t = D.querySelector(kind === 'sort' ? c.sort : c.cat); if (!t) return;
      var nb = t.tagName === 'SELECT' ? (t.nextElementSibling && t.nextElementSibling.querySelector('.ns-btn')) : t.querySelector && t.querySelector('.ns-btn');
      if (nb) { nb.click(); return; }
      if (t.tagName === 'SELECT') { try { if (t.showPicker) { t.showPicker(); return; } } catch (e) {} t.focus(); return; }
      var f = t.querySelector('button, select'); if (f) f.focus({ preventScroll: true });
    }, rm ? 60 : 520);
  }
  function fpShow() {
    if (!fpEl) return; var c = fpCfg(), bar = c && D.querySelector(c.bar), want = false;
    if (c && bar && mob() && bar.getClientRects().length) { var r = bar.getBoundingClientRect();
      /* only while the list itself fills the screen (never over the next section) */
      var inView = [].some.call(D.querySelectorAll(c.grid || c.bar), function (g) { var q = g.getBoundingClientRect(); return q.height && q.top < innerHeight * 0.5 && q.bottom > innerHeight - 40; });
      want = r.bottom < 0 && inView; }
    tog(fpEl, 'on', want); if (topBtn) tog(topBtn, 'ofx-up', want);
  }
  function fpPill() {
    var c = fpCfg(), a = ar();
    if (!fpEl) { fpEl = D.createElement('div'); fpEl.className = 'ofx-fp'; fpEl.innerHTML = '<button type="button" class="ofx-fp-s"></button><button type="button" class="ofx-fp-c"></button>'; D.body.appendChild(fpEl);
      fpEl.querySelector('.ofx-fp-s').addEventListener('click', function () { fpOpen('sort'); });
      fpEl.querySelector('.ofx-fp-c').addEventListener('click', function () { fpOpen('cat'); }); }
    var bs = fpEl.querySelector('.ofx-fp-s'), bc = fpEl.querySelector('.ofx-fp-c');
    setText(bs, (a ? 'الترتيب' : 'Sort')); setText(bc, (a ? 'التصنيف' : 'Filter'));
    var hasSort = !!(c && c.sort && D.querySelector(c.sort)); if (bs.hidden === hasSort) bs.hidden = !hasSort;
    fpShow();
  }

  /* ---------------- home rails: swipe carousel + dots on mobile ---------------- */
  function kidsOf(r) { return [].filter.call(r.children, function (c) { return !c.hidden && getComputedStyle(c).display !== 'none'; }); }
  function dotsFor(r) { var n = r.nextElementSibling; if (n && n.classList.contains('mx-morebtn')) n = n.nextElementSibling; return n && n.classList.contains('ofx-dots') ? n : null; }
  function carActive(r) {
    var d = dotsFor(r); if (!d) return; var ks = kidsOf(r); if (!ks.length) return;
    var step = ks.length > 1 ? Math.abs(ks[1].offsetLeft - ks[0].offsetLeft) : r.clientWidth; if (!step) return;
    var i = Math.round(Math.abs(r.scrollLeft) / step);
    if (r.scrollWidth - r.clientWidth - Math.abs(r.scrollLeft) < 4) i = ks.length - 1;
    i = Math.max(0, Math.min(ks.length - 1, i));
    [].forEach.call(d.children, function (dot, k) { tog(dot, 'on', k === i); });
  }
  function carousels() {
    var on = mob();
    D.querySelectorAll('#plxHx .hr-in').forEach(function (r) {
      var ks = on && r.getClientRects().length && !r.classList.contains('ofx-pg') && !r.classList.contains('ofx-prail') ? kidsOf(r) : [];
      var want = on && ks.length > 1;
      tog(r, 'ofx-car', want);
      var d = dotsFor(r);
      if (!want) { if (d && !d.hidden) d.hidden = true; return; }
      ks = kidsOf(r);
      if (!d) { d = D.createElement('div'); d.className = 'ofx-dots'; d.setAttribute('aria-hidden', 'true');
        var n = r.nextElementSibling; (n && n.classList.contains('mx-morebtn') ? n : r).after(d); }
      if (d.hidden) d.hidden = false;
      if (d.children.length !== ks.length) { d.innerHTML = new Array(ks.length + 1).join('<i></i>'); }
      if (!r.dataset.ofxCar) { var mk = function () { r.dataset.ofxUser = '1'; }; ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(function (ev) { r.addEventListener(ev, mk, { passive: true, once: true }); }); }
      if (!r.dataset.ofxUser && r.scrollLeft !== 0) r.scrollLeft = 0;
      if (!r.dataset.ofxCar) { r.dataset.ofxCar = '1'; var raf = 0;
        r.addEventListener('scroll', function () { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; carActive(r); }); }, { passive: true }); }
      carActive(r);
    });
  }


  /* ================= SAUDI ONLY (owner 13 Dec) — texts are fixed at the source (i18n / config / plan-x tables);
     here only: the region sheet (Saudi Arabia · العربية | English · riyal) and hiding UK contact rows that HTML strings still hold. */
  function ksaSweep() {
    D.querySelectorAll('a[href^="mailto:london@"], a[href^="tel:+44"]').forEach(function (a) { var r = a.closest('li, .pm-cc, .ft-c, .mx-fc, p') || a; tog(r, 'ofx-uk-hide', true); });
  }
  var ksaRegionDone = false;
  function ksaRegion() {
    var a = ar();
    D.querySelectorAll('#ctySeg [data-cty]:not([data-cty="SA"]), #curSeg [data-cur]:not([data-cur="SAR"]), #langSeg [data-lang="fr"], #langSeg [data-lang="de"]').forEach(function (b) { if (!b.hidden) b.hidden = true; });
    var le = D.querySelector('#langSeg [data-lang="en"]'), la = D.querySelector('#langSeg [data-lang="ar"]'); setText(le, 'English'); setText(la, 'العربية');
    if (ksaRegionDone) return; ksaRegionDone = true;
    var st = function (k) { try { return localStorage.getItem('rb3_' + k) || ''; } catch (e) { return ''; } };
    var lang = st('lang'); if (lang && !/^(ar|en)$/.test(lang)) { var lb = D.querySelector('#langSeg [data-lang="ar"]'); if (lb) lb.click(); }
    if (st('cty') && st('cty') !== 'SA') { var cb = D.querySelector('#ctySeg [data-cty="SA"]'); if (cb) cb.click(); }
    else if (H.dataset.cur && H.dataset.cur !== 'SAR') { var sb = D.querySelector('#curSeg [data-cur="SAR"]'); if (sb) sb.click(); }
  }
  function ksa() { ksaRegion(); ksaSweep(); }


  /* ================= #packages: hj_* packages — valid photo + «التفاصيل» opens a filled quick view ================= */
  var HJ_IMG = { hj_vip: 'assets/devx/photos/venus-w.webp', hj_diamond: 'assets/media/v11/px-7578797-800.webp', hj_platinum: 'assets/media/rebody/images/12-Service-Cards/aesthetic-consultation-800.webp',
    hj_start: 'assets/media/rebody/journey/hb_welcome.webp', hj_nut12: 'assets/media/v11/px-7659869-800.webp', hj_nut8: 'assets/devx/photos/emsculpt.webp', hj_nut6: 'assets/media/stock/u-70.webp', hj_nut2: 'assets/media/v11/px-7659869-800.webp' };
  function hjId(card) { var b = card && card.querySelector('[data-shop^="k:hj_"]'); return b ? b.dataset.shop.slice(2) : ''; }
  function vipImg(img, id) {
    if (!img || !HJ_IMG[id]) return;
    if (!img.dataset.ofxErr) { img.dataset.ofxErr = '1'; img.addEventListener('error', function () { if (img.getAttribute('src') !== HJ_IMG[id]) img.setAttribute('src', HJ_IMG[id]); }); }
    var src = img.getAttribute('src') || '';
    if (!src || (img.complete && img.naturalWidth === 0 && src !== HJ_IMG[id])) img.setAttribute('src', HJ_IMG[id]);
  }
  function vipFix() {
    D.querySelectorAll('.pcard').forEach(function (c) { var id = hjId(c); if (!id) { var d = c.querySelector('[data-pkd^="hj_"]'); id = d ? d.dataset.pkd : ''; } if (!id) return;
      c.querySelectorAll('.gc-img img').forEach(function (i) { vipImg(i, id); }); });
    D.querySelectorAll('.crow[data-k^="k:hj_"] .crow-i img').forEach(function (i) { vipImg(i, i.closest('.crow').dataset.k.slice(2)); });
  }
  function hjQuick(id, card) {
    /* same flow the home package cards use (plan-x quick view): drive the hidden clone's «التفاصيل» */
    var d = D.querySelector('#plxHx .hr-clone [data-pkd="' + id + '"]'), clone = d && d.closest('.pcard'), b = clone && clone.querySelector('.plx-ua .ua-det');
    if (b) { b.click(); return true; }
    return false;
  }
  function hjFill(o, card) { /* fallback: fill haji's empty window with the package data */
    var a = ar(), q = function (s) { var e = card.querySelector(s); return e ? e.textContent.trim() : ''; };
    var inn = o.querySelector('.hj-pkv-in'); if (!inn || inn.querySelector('.ofx-pkq')) return;
    var img = inn.querySelector('img'); if (img) img.remove();
    var box = D.createElement('div'); box.className = 'ofx-pkq';
    var ph = card.querySelector('.gc-img img'); var lis = [].slice.call(card.querySelectorAll('ul li')).map(function (l) { return l.textContent.trim(); }).filter(Boolean);
    box.innerHTML = '<div class="ofx-pkq-ph"><img alt="" src=""></div><div class="ofx-pkq-tx"><small></small><h3></h3><p class="ofx-pkq-pr"><b></b> <s></s></p><ul></ul><p class="ofx-pkq-m"></p><div class="ofx-pkq-act"><button type="button" class="btn btn-coral ofx-pkq-add"></button><button type="button" class="btn btn-line ofx-pkq-book"></button></div></div>';
    box.querySelector('.ofx-pkq-ph img').src = ph ? ph.currentSrc || ph.src : (HJ_IMG[hjId(card)] || '');
    box.querySelector('small').textContent = q('.tag') || q('.mx-cat'); box.querySelector('h3').textContent = q('h3');
    box.querySelector('.ofx-pkq-pr b').textContent = q('.pp'); box.querySelector('.ofx-pkq-pr s').textContent = (card.querySelector('.hj-pko s') || card.querySelector('.mx-was') || { textContent: '' }).textContent;
    lis.forEach(function (t) { var li = D.createElement('li'); li.textContent = t; box.querySelector('ul').appendChild(li); });
    box.querySelector('.ofx-pkq-m').textContent = [].map.call(card.querySelectorAll('.pk-meta span:not(.pk-save)'), function (x) { return x.textContent.trim(); }).filter(Boolean).join(' · ');
    var add = card.querySelector('.pk-act:not(.plx-ua) [data-shop]') || card.querySelector('[data-shop^="k:"]'), bk = card.querySelector('[data-book]');
    var ba = box.querySelector('.ofx-pkq-add'), bb = box.querySelector('.ofx-pkq-book');
    ba.textContent = a ? 'إضافة' : 'Add'; bb.textContent = (a ? 'احجز الآن' : 'Book now') + ' ↗';
    ba.hidden = !add; bb.hidden = !bk;
    ba.onclick = function () { if (add) add.click(); o.remove(); }; bb.onclick = function () { o.remove(); if (bk) bk.click(); };
    inn.appendChild(box); tog(o, 'ofx-pkv', true);
  }
  addEventListener('click', function (ev) { /* window capture runs before haji-v1's document capture */
    var t = ev.target; if (!t.closest) return;
    var card = t.closest('#pks .pcard'); if (!card) return; var id = hjId(card); if (!id) return;
    if (!t.closest('[data-pkd],.gc-img')) return;
    if (hjQuick(id, card)) { ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation(); return; }
    setTimeout(function () { var o = D.querySelector('.hj-pkv:last-of-type') || D.querySelector('.hj-pkv'); if (o) hjFill(o, card); }, 30);
  }, true);


  /* ================= ONE SERVICE / PACKAGE CARD everywhere (owner 13 Dec) =================
     heart (rb3_wish via pdp-x's click handler, keys «k:<package>» / «t:<service>») + share on the photo,
     price + old + «خصم X%» (data only, no photo badge), actions [إضافة | التفاصيل]; «احجز الآن» lives in the quick view. */
  var SSEL = '.gcard.pcard, .gcard.ocard, .sh-card.xo-c';
  var SV_HEART = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.5 8 3.4 4.5 6.9 4.5c2.1 0 3.6 1.2 5.1 3 1.5-1.8 3-3 5.1-3 3.5 0 5.4 3.5 4.2 6.8-1.8 4.6-9.3 9.2-9.3 9.2z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>';
  var SV_SHARE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4"/><path d="M8 8l4-4 4 4"/><path d="M5 12v7h14v-7"/></svg>';
  function wishList() { try { var a = JSON.parse(localStorage.getItem('rb3_wish') || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function svInfo(c) {
    var d = c.querySelector('[data-pkd]'), sh = c.querySelector('[data-shop^="k:"]'), d2 = c.querySelector('[data-pkd2]'), t = c.querySelector('a[href^="#t-"]');
    var id = d ? d.dataset.pkd : sh ? sh.dataset.shop.slice(2) : d2 ? d2.dataset.pkd2 : '';
    if (id) return { key: 'k:' + id, url: '#packages' };
    if (t) return { key: 't:' + t.getAttribute('href').slice(3), url: t.getAttribute('href') };
    return null;
  }
  function svName(c) { var n = c.querySelector('h3, .sh-n'); return n ? (n.getAttribute('title') || n.textContent).trim() : ''; }
  function svCards() {
    var a = ar(), wl = wishList();
    D.querySelectorAll(SSEL).forEach(function (c) {
      if (c.closest('.ofx-pkq') || c.classList.contains('ccard')) return;
      var inf = svInfo(c); if (!inf) return;
      tog(c, 'ofx-sc', true);
      var fig = c.querySelector(':scope > :is(.gc-img, .sh-fig)');
      if (fig) {
        /* on the card (not inside the photo box: other scripts redraw the photo box) */
        var h = c.querySelector(':scope > .ofx-sheart');
        if (!h) { h = D.createElement('button'); h.type = 'button'; h.className = 'pdpx-heart ofx-sheart'; h.innerHTML = SV_HEART; c.appendChild(h); }
        if (h.dataset.wish !== inf.key) h.dataset.wish = inf.key;
        var on = wl.indexOf(inf.key) >= 0; setAttr(h, 'aria-pressed', on ? 'true' : 'false'); setAttr(h, 'aria-label', a ? (on ? 'إزالة من المفضلة' : 'حفظ في المفضلة') : (on ? 'Remove from wishlist' : 'Save to wishlist'));
        var sb = c.querySelector(':scope > .ofx-sshare');
        if (!sb) { sb = D.createElement('button'); sb.type = 'button'; sb.className = 'ofx-sshare'; sb.innerHTML = SV_SHARE; c.appendChild(sb);
}
        setAttr(sb, 'aria-label', a ? 'مشاركة' : 'Share');
      }
      /* price + old + «خصم X%» */
      var pr = c.querySelector('.mx-pprow, .sh-pr, .op') || (c.querySelector('.pp') || {}).parentElement;
      if (pr && pr !== c) {
        var oldEl = pr.querySelector('s') || c.querySelector('.hj-pko s');
        var nowEl = pr.querySelector('.pp, b') || pr;
        var nowV = num((nowEl === pr ? pr.textContent.replace(oldEl ? oldEl.textContent : '', '') : nowEl.textContent)), oldV = oldEl ? num(oldEl.textContent) : 0;
        if (oldEl && !pr.contains(oldEl) && oldV > nowV) { var cp = pr.querySelector(':scope > .ofx-was'); if (!cp) { cp = D.createElement('s'); cp.className = 'ofx-was'; pr.appendChild(cp); } setOnce(cp, oldEl.textContent); }
        var off = oldV > nowV && nowV > 0, dc = c.querySelector('.ofx-sdisc');
        if (off && !dc) { dc = D.createElement('span'); dc.className = 'ofx-sdisc'; pr.after(dc); }
        if (dc) { if (dc.hidden !== !off) dc.hidden = !off; if (off && dc.dataset.ofxL !== H.lang) { dc.dataset.ofxL = H.lang; setOnce(dc, (a ? 'خصم ' : '') + Math.round((oldV - nowV) / oldV * 100) + '%' + (a ? '' : ' off')); } }
      }
    });
  }
  /* share: one delegated capture handler (runs before card/quick-view handlers; works for cards rebuilt later) */
  addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.ofx-sshare'); if (!b || b.closest('.ofx-dvt')) return;
    var c = b.closest(SSEL); if (!c) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    var i2 = svInfo(c), im = c.querySelector('.gc-img img, .sh-fig img'); shareOpen(svName(c), i2 ? i2.url : location.hash, im ? im.currentSrc || im.src : '');
  }, true);
  /* share sheet (own; pdp-x's sheet reads the product page) */
  var shs = null;
  function shareOpen(name, hash, img) {
    var a = ar(), url = location.origin + location.pathname + (hash && hash.charAt(0) === '#' ? hash : '');
    if (!shs) { shs = D.createElement('div'); shs.className = 'ofx-shs'; shs.hidden = true;
      shs.innerHTML = '<div class="ofx-shs-bg"></div><div class="ofx-shs-p" role="dialog" aria-modal="true"><div class="ofx-shs-hd"><b></b><button type="button" class="ofx-shs-x">✕</button></div><p class="ofx-shs-n"></p><div class="ofx-shs-acts"></div><p class="ofx-shs-ok" hidden></p></div>';
      D.body.appendChild(shs);
      shs.addEventListener('click', function (e) { if (e.target.closest('.ofx-shs-bg, .ofx-shs-x')) { shs.hidden = true; return; }
        var b = e.target.closest('[data-sa]'); if (!b) return; var u = shs.dataset.url, n = shs.dataset.name;
        if (b.dataset.sa === 'copy') { e.preventDefault(); var ok = shs.querySelector('.ofx-shs-ok'); var done = function () { ok.hidden = false; setTimeout(function () { ok.hidden = true; }, 1800); };
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(done, done); else done(); }
        if (b.dataset.sa === 'more') { e.preventDefault(); try { var pr = navigator.share({ title: n, text: n, url: u }); if (pr && pr.catch) pr.catch(function () {}); } catch (x) {} } });
      D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && shs && !shs.hidden) shs.hidden = true; }); }
    shs.dataset.url = url; shs.dataset.name = name; setAttr(shs, 'dir', a ? 'rtl' : 'ltr');
    setText(shs.querySelector('.ofx-shs-hd b'), a ? 'شارك' : 'Share'); setAttr(shs.querySelector('.ofx-shs-x'), 'aria-label', a ? 'إغلاق' : 'Close');
    setText(shs.querySelector('.ofx-shs-n'), name); setText(shs.querySelector('.ofx-shs-ok'), a ? 'تم نسخ الرابط' : 'Link copied');
    var msg = encodeURIComponent(name + '\n' + url);
    shs.querySelector('.ofx-shs-acts').innerHTML = '<a data-sa="wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + msg + '">' + (a ? 'واتساب' : 'WhatsApp') + '</a><button type="button" data-sa="copy">' + (a ? 'انسخ الرابط' : 'Copy link') + '</button>' + (navigator.share ? '<button type="button" data-sa="more">' + (a ? 'المزيد' : 'More') + '</button>' : '');
    shs.hidden = false;
  }
  /* quick view (#plxDv / .plx-dv): share + heart for the card that opened it */
  var dvFrom = null;
  addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('.ua-det, [data-pkd], [data-pkd2], .pk-det'); if (!t) return; var c = t.closest(SSEL); if (c) { dvFrom = { name: svName(c), inf: svInfo(c) }; setTimeout(dvTools, 400); setTimeout(dvTools, 1200); } }, true);
  function dvTools() {
    var dv = [].filter.call(D.querySelectorAll('.plx-dv'), function (x) { return x.getClientRects().length; })[0]; if (!dv || !dvFrom || !dvFrom.inf) return;
    var bar = dv.querySelector(':scope .ofx-dvt'); var a = ar();
    if (!bar) { bar = D.createElement('div'); bar.className = 'ofx-dvt'; bar.innerHTML = '<button type="button" class="pdpx-heart ofx-sheart">' + SV_HEART + '</button><button type="button" class="ofx-sshare">' + SV_SHARE + '</button>'; dv.insertBefore(bar, dv.firstChild);
      bar.querySelector('.ofx-sshare').addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); if (dvFrom) shareOpen(dvFrom.name, dvFrom.inf.url, ''); }); }
    var h = bar.querySelector('.ofx-sheart'); if (h.dataset.wish !== dvFrom.inf.key) h.dataset.wish = dvFrom.inf.key;
    var on = wishList().indexOf(dvFrom.inf.key) >= 0; setAttr(h, 'aria-pressed', on ? 'true' : 'false'); setAttr(h, 'aria-label', a ? 'حفظ في المفضلة' : 'Save to wishlist'); setAttr(bar.querySelector('.ofx-sshare'), 'aria-label', a ? 'مشاركة' : 'Share');
  }


  /* ================= PARTNER BRANDS (demo list the owner picked; real product names; no prices, photos or logos) ================= */
  /* id, Latin name, Arabic name, soft tint, accent, products [name + size (Latin), AR type, EN type] */
  var BR = [
    ['cerave', 'CeraVe', 'سيرافي', '#E6EEF5', '#2F6DB5', [['Moisturising Cream 454 g', 'كريم مرطب', 'Moisturising cream'], ['Hydrating Facial Cleanser 236 ml', 'غسول مرطب للوجه', 'Hydrating cleanser'], ['Foaming Facial Cleanser 236 ml', 'غسول رغوي للوجه', 'Foaming cleanser'], ['Moisturising Lotion 236 ml', 'لوشن مرطب', 'Moisturising lotion'], ['SA Smoothing Cream 340 g', 'كريم منعّم بحمض الساليسيليك', 'Smoothing cream'], ['PM Facial Moisturising Lotion 52 ml', 'لوشن ليلي للوجه', 'Night facial lotion']]],
    ['laroche', 'La Roche-Posay', 'لاروش بوزيه', '#E8EEF4', '#3A6EA5', [['Effaclar Duo+ 40 ml', 'كريم للبشرة المعرّضة للحبوب', 'Blemish-prone skin care'], ['Cicaplast Baume B5 40 ml', 'بلسم مرمّم', 'Repairing balm'], ['Effaclar Purifying Foaming Gel 200 ml', 'جل منظف', 'Cleansing gel'], ['Anthelios UVMune 400 Invisible Fluid SPF50+ 50 ml', 'واقي شمس', 'Sunscreen fluid'], ['Toleriane Double Repair Moisturiser 75 ml', 'مرطب للوجه', 'Face moisturiser'], ['Lipikar Baume AP+M 400 ml', 'بلسم مرطب للجسم', 'Body balm']]],
    ['bioderma', 'Bioderma', 'بيوديرما', '#F2EAF0', '#A2467E', [['Sensibio H2O 500 ml', 'ماء ميسيلار', 'Micellar water'], ['Sébium H2O 500 ml', 'ماء ميسيلار للبشرة الدهنية', 'Micellar water, oily skin'], ['Hydrabio H2O 500 ml', 'ماء ميسيلار مرطب', 'Hydrating micellar water'], ['Atoderm Crème 500 ml', 'كريم مرطب للجسم', 'Body moisturiser'], ['Atoderm Intensive Baume 500 ml', 'بلسم مرطب مكثّف', 'Intensive balm'], ['Photoderm Max Aquafluide SPF50+ 40 ml', 'واقي شمس', 'Sunscreen fluid']]],
    ['vichy', 'Vichy', 'فيشي', '#EAEFF2', '#3D5A6C', [['Minéral 89 Hyaluronic Acid Booster 50 ml', 'سيروم مرطب', 'Hydrating serum'], ['Normaderm Phytosolution Purifying Gel 200 ml', 'جل منظف', 'Cleansing gel'], ['Liftactiv Supreme H.A. Epidermic Filler 30 ml', 'سيروم بحمض الهيالورونيك', 'Hyaluronic serum'], ['Capital Soleil UV-Age Daily SPF50+ 40 ml', 'واقي شمس يومي', 'Daily sunscreen'], ['Aqualia Thermal Rehydrating Light Cream 50 ml', 'كريم مرطب خفيف', 'Light moisturiser'], ['Dercos Energising Shampoo 400 ml', 'شامبو منشّط للشعر', 'Energising shampoo']]],
    ['eucerin', 'Eucerin', 'يوسيرين', '#EDEFF3', '#1E3F78', [['Hyaluron-Filler Day Cream SPF 15 50 ml', 'كريم نهاري', 'Day cream'], ['Aquaphor Soothing Skin Balm 45 ml', 'بلسم مهدّئ', 'Soothing balm'], ['DermoPure Oil Control Cleansing Gel 200 ml', 'جل منظف للبشرة الدهنية', 'Oil-control cleanser'], ['Sun Oil Control Gel-Cream SPF 50+ 50 ml', 'واقي شمس جل كريم', 'Sun gel-cream'], ['UreaRepair Plus 10% Urea Lotion 250 ml', 'لوشن باليوريا', 'Urea lotion'], ['Anti-Pigment Serum Duo 30 ml', 'سيروم للتصبغات', 'Pigment serum']]],
    ['avene', 'Avène', 'أفين', '#EAF1F3', '#2E7D8C', [['Thermal Spring Water 300 ml', 'ماء حراري', 'Thermal water spray'], ['Cicalfate+ Restorative Protective Cream 40 ml', 'كريم مرمّم', 'Restorative cream'], ['Cleanance Cleansing Gel 200 ml', 'جل منظف', 'Cleansing gel'], ['Cleanance Comedomed 30 ml', 'مركّز للبشرة المعرّضة للحبوب', 'Blemish concentrate'], ['Hydrance Aqua-Gel 50 ml', 'جل مرطب', 'Hydrating gel'], ['Very High Protection Cream SPF 50+ 50 ml', 'كريم واقٍ من الشمس', 'Sun cream']]],
    ['ordinary', 'The Ordinary', 'ذا أوردينري', '#F1EFEA', '#3A3A38', [['Niacinamide 10% + Zinc 1% 30 ml', 'سيروم النياسيناميد', 'Niacinamide serum'], ['Hyaluronic Acid 2% + B5 30 ml', 'سيروم حمض الهيالورونيك', 'Hyaluronic acid serum'], ['Glycolic Acid 7% Toning Solution 240 ml', 'تونر مقشّر', 'Exfoliating toner'], ['Natural Moisturizing Factors + HA 30 ml', 'كريم مرطب', 'Moisturiser'], ['Caffeine Solution 5% + EGCG 30 ml', 'سيروم لمحيط العين', 'Eye-area serum'], ['Squalane Cleanser 50 ml', 'منظف بالسكوالان', 'Squalane cleanser']]],
    ['neutrogena', 'Neutrogena', 'نيوتروجينا', '#ECEFF6', '#2B4C9B', [['Hydro Boost Water Gel 50 ml', 'جل مرطب', 'Hydrating gel'], ['Hydro Boost Gel Cream 50 ml', 'كريم جل مرطب', 'Gel cream'], ['Norwegian Formula Hand Cream 50 ml', 'كريم لليدين', 'Hand cream'], ['Ultra Sheer Dry-Touch Sunscreen SPF 50 88 ml', 'واقي شمس', 'Sunscreen'], ['Oil-Free Acne Wash 177 ml', 'غسول للبشرة المعرّضة للحبوب', 'Acne wash'], ['Visibly Clear Spot Proofing Daily Wash 200 ml', 'غسول يومي', 'Daily wash']]],
    ['cetaphil', 'Cetaphil', 'سيتافيل', '#EBEFF3', '#2D5D8A', [['Gentle Skin Cleanser 236 ml', 'غسول لطيف', 'Gentle cleanser'], ['Moisturising Cream 453 g', 'كريم مرطب', 'Moisturising cream'], ['Moisturising Lotion 473 ml', 'لوشن مرطب', 'Moisturising lotion'], ['Oily Skin Cleanser 236 ml', 'غسول للبشرة الدهنية', 'Oily-skin cleanser'], ['Daily Facial Cleanser 237 ml', 'غسول يومي للوجه', 'Daily facial cleanser'], ['Gentle Foaming Cleanser 236 ml', 'غسول رغوي لطيف', 'Gentle foaming cleanser']]],
    ['svr', 'SVR', 'إس في آر', '#EEF0EC', '#4E7D3A', [['Sebiaclear Active Gel 40 ml', 'جل للبشرة المعرّضة للحبوب', 'Blemish-prone skin gel'], ['Sebiaclear Gel Moussant 200 ml', 'جل منظف رغوي', 'Foaming cleanser'], ['Cicavit+ Crème 40 ml', 'كريم مرمّم', 'Repairing cream'], ['Sun Secure Blur SPF50+ 50 ml', 'واقي شمس', 'Sunscreen'], ['Topialyse Crème 200 ml', 'كريم مرطب للبشرة الجافة', 'Dry-skin cream'], ['Densitium Crème 50 ml', 'كريم للبشرة الناضجة', 'Mature-skin cream']]],
    ['uriage', 'Uriage', 'يورياج', '#EAF0F4', '#2A6F9E', [['Eau Thermale Water Cream 40 ml', 'كريم مائي مرطب', 'Water cream'], ['Bariéderm Cica-Cream 40 ml', 'كريم مرمّم', 'Repairing cream'], ['Thermal Water Spray 150 ml', 'ماء حراري', 'Thermal water spray'], ['Hyséac 3-Regul Global Care 40 ml', 'عناية للبشرة الدهنية', 'Oily-skin care'], ['Xémose Lipid-Replenishing Anti-Irritation Cream 200 ml', 'كريم مهدّئ للبشرة الجافة', 'Soothing dry-skin cream'], ['Bariésun Cream SPF50+ 50 ml', 'كريم واقٍ من الشمس', 'Sun cream']]],
    ['nuxe', 'Nuxe', 'نوكس', '#F4ECE4', '#9C6B3E', [['Huile Prodigieuse 100 ml', 'زيت جاف متعدد الاستخدامات', 'Multi-purpose dry oil'], ['Huile Prodigieuse Or 100 ml', 'زيت جاف لامع', 'Shimmering dry oil'], ['Rêve de Miel Lip Balm 15 g', 'بلسم للشفاه', 'Lip balm'], ['Crème Fraîche de Beauté 48HR Moisturising Cream 30 ml', 'كريم مرطب', 'Moisturising cream'], ['Very Rose 3-in-1 Soothing Micellar Water 200 ml', 'ماء ميسيلار مهدّئ', 'Soothing micellar water'], ['Nuxuriance Ultra Replenishing Cream 50 ml', 'كريم مغذٍّ', 'Replenishing cream']]]
  ];
  /* LOGO SLOT — the owner is being asked for the official logo files. Until they arrive the brand name is typed (no imitation).
     official logo files: add the brand id here once assets/brands/<id>.svg|png is in the folder (no 404 probing) */
  var BR_LOGOS = {};
  function brBy(n) { n = String(n || '').trim().toLowerCase(); return BR.filter(function (b) { return b[0] === n || b[1].toLowerCase() === n || b[2] === n; })[0]; }
  function brT() { return ar() ? { off: 'خصم ', dl: 'الأحساء 1–2 يوم · باقي المدن 2–3 أيام', ask: 'اطلب عبر واتساب', stock: 'متوفر', n: ' منتجات', price: 'السعر عند الطلب', line: 'منتجات أصلية عبر موزعين معتمدين', wa: 'اطلب عبر واتساب', close: 'إغلاق', brands: 'البراندات', msg: 'السلام عليكم، أرغب في طلب: ', msgB: 'السلام عليكم، أرغب في السؤال عن منتجات ' }
    : { off: '', dl: 'Al-Ahsa 1–2 days · other cities 2–3 days', ask: 'Order on WhatsApp', stock: 'In stock', n: ' products', price: 'Price on request', line: 'Original products through authorised distributors', wa: 'Order on WhatsApp', close: 'Close', brands: 'Brands', msg: 'Hello, I would like to order: ', msgB: 'Hello, I would like to ask about ' }; }
  function waUrl(t) { return 'https://wa.me/966920031511?text=' + encodeURIComponent(t); }
  function esc2(x) { return String(x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* DEMO PRICES (owner approved for the demo look, 13 Dec): PLACEHOLDERS ONLY — replace with real Rebody prices before launch.
     [price SAR, old price SAR or 0] in the same order as each brand's products. Set BR_DEMO_PRICES = false to go back to «السعر عند الطلب». */
  var BR_DEMO_PRICES = true;
  var BR_PRICE = {
    cerave: [[89, 109], [65, 0], [65, 0], [69, 0], [99, 125], [79, 0]],
    laroche: [[119, 0], [69, 85], [89, 0], [129, 0], [109, 135], [149, 0]],
    bioderma: [[95, 0], [95, 119], [95, 0], [99, 0], [129, 159], [99, 0]],
    vichy: [[139, 169], [85, 0], [189, 0], [119, 0], [125, 149], [99, 0]],
    eucerin: [[169, 0], [59, 0], [79, 99], [109, 0], [99, 0], [229, 279]],
    avene: [[59, 0], [79, 0], [85, 105], [99, 0], [129, 0], [119, 145]],
    ordinary: [[49, 0], [55, 69], [69, 0], [45, 0], [55, 0], [55, 69]],
    neutrogena: [[79, 99], [79, 0], [35, 0], [69, 0], [45, 59], [39, 0]],
    cetaphil: [[59, 0], [89, 109], [99, 0], [59, 0], [59, 0], [65, 79]],
    svr: [[99, 0], [79, 99], [79, 0], [109, 0], [89, 0], [169, 209]],
    uriage: [[109, 135], [79, 0], [49, 0], [99, 0], [119, 0], [99, 125]],
    nuxe: [[159, 0], [179, 215], [69, 0], [149, 0], [99, 125], [229, 0]]
  };
  function brPrice(b, k) { var p = BR_DEMO_PRICES && BR_PRICE[b[0]] && BR_PRICE[b[0]][k]; return p && p[0] ? p : null; }
  function riyal(v) { return '⁦⃁ ' + v.toLocaleString('en') + '⁩'; }
  function brPriceHtml(b, k, t) {
    var p = brPrice(b, k); if (!p) return '<span class="ofx-bc-p">' + esc2(t.price) + '</span>';
    var off = p[1] > p[0] ? Math.round((p[1] - p[0]) / p[1] * 100) : 0;
    return '<span class="ofx-bc-p ofx-bc-pr"><b>' + riyal(p[0]) + '</b>' + (off ? ' <s>' + riyal(p[1]) + '</s>' : '') + '</span>' + (off ? '<span class="ofx-bc-off">' + esc2(t.off) + off + '%' + (ar() ? '' : ' off') + '</span>' : '') +
      '<small class="ofx-bc-dl">' + esc2(t.dl) + '</small>';
  }
  function brMark(b) { var f = BR_LOGOS[b[0]]; return f ? '<img class="ofx-brlogo" src="assets/brands/' + f + '" alt="' + esc2(b[1]) + '">' : '<b dir="ltr">' + esc2(b[1]) + '</b>'; }
  function brCard(b, p, k) {
    var t = brT(), a = ar(), full = b[1] + ' ' + p[0], id = 'b:' + b[0] + '-' + k;
    return '<article class="ofx-bc" style="--bc:' + b[3] + ';--ba:' + b[4] + '"><span class="ofx-bc-f">' + brMark(b) + '<small>' + esc2(a ? p[1] : p[2]) + '</small><em class="ofx-bc-s">' + esc2(t.stock) + '</em>' +
      '</span><small class="ofx-bc-c">' + esc2(a ? p[1] : p[2]) + '</small><span class="ofx-bc-n" dir="ltr">' + esc2(full) + '</span>' + brPriceHtml(b, k, t) +
      '<span class="ofx-bc-a"><a class="ofx-bc-ask" href="' + waUrl(t.msg + full) + '" target="_blank" rel="noopener">' + esc2(t.ask) + '</a>' +
      '<button type="button" class="pdpx-heart ofx-bc-h" data-wish="' + id + '" aria-pressed="false" aria-label="' + (a ? 'حفظ في المفضلة' : 'Save to wishlist') + '">' + SV_HEART + '</button></span></article>';
  }
  var brPanel = null, brFrom = null;
  function brOpen(b, from) {
    var t = brT(), a = ar(); brFrom = from || null;
    if (!brPanel) { brPanel = D.createElement('div'); brPanel.className = 'ofx-brp'; brPanel.hidden = true; brPanel.setAttribute('data-lenis-prevent', ''); D.body.appendChild(brPanel);
      brPanel.addEventListener('click', function (e) { if (e.target.closest('[data-brclose]')) brClose(); });
      D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && brPanel && !brPanel.hidden) brClose(); }); }
    setAttr(brPanel, 'dir', a ? 'rtl' : 'ltr'); setAttr(brPanel, 'lang', a ? 'ar' : 'en');
    brPanel.innerHTML = '<div class="ofx-brp-bg" data-brclose></div><div class="ofx-brp-p" role="dialog" aria-modal="true" aria-labelledby="ofxBrT" tabindex="-1">' +
      '<div class="ofx-brp-hd" style="--bc:' + b[3] + ';--ba:' + b[4] + '"><button type="button" class="ofx-brp-x" data-brclose aria-label="' + esc2(t.close) + '">✕</button><h2 id="ofxBrT" dir="ltr">' + (BR_LOGOS[b[0]] ? brMark(b) : esc2(b[1])) + '</h2><small class="ofx-brp-ar">' + esc2((a ? b[2] + ' · ' : '') + b[5].length + t.n) + '</small><p>' + esc2(t.line) + '</p>' +
      '<a class="ofx-brp-wa" href="' + waUrl(t.msgB + b[1]) + '" target="_blank" rel="noopener">' + '<bdi>' + esc2(t.wa) + '</bdi> · <bdi dir="ltr">920031511</bdi></a></div>' +
      '<div class="ofx-brp-g">' + b[5].map(function (p, k) { return brCard(b, p, k); }).join('') + '</div></div>';
    var wl = wishList(); brPanel.querySelectorAll('.ofx-bc-h').forEach(function (h) { setAttr(h, 'aria-pressed', wl.indexOf(h.dataset.wish) >= 0 ? 'true' : 'false'); });
    brPanel.hidden = false; H.classList.add('ofx-lock'); var pn = brPanel.querySelector('.ofx-brp-p'); if (pn) pn.focus({ preventScroll: true });
  }
  function brClose() { if (!brPanel || brPanel.hidden) return; brPanel.hidden = true; H.classList.remove('ofx-lock'); if (brFrom && brFrom.focus) brFrom.focus(); }
  addEventListener('hashchange', brClose);
  /* brand tiles anywhere (shop landing .phx-bb, our #shop rail) open the brand list instead of the names-only sheet */
  addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.phx-bb[data-brand], .ofx-brt[data-br]'); if (!b) return;
    var br = brBy(b.getAttribute('data-br') || b.getAttribute('data-brand')); if (!br) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); brOpen(br, b); }, true);
  function brTiles() {
    var a = ar();
    /* shop landing: the existing brand buttons become typographic tiles */
    var t0 = brT();
    D.querySelectorAll('.phx-bb[data-brand]').forEach(function (b) { var br = brBy(b.getAttribute('data-brand')); if (!br) return;
      if (b.style.getPropertyValue('--bc') !== br[3]) b.style.setProperty('--bc', br[3]); if (b.style.getPropertyValue('--ba') !== br[4]) b.style.setProperty('--ba', br[4]);
      setAttr(b, 'data-ofxl', br[1]); setAttr(b, 'data-ofxs', (a ? br[2] + ' · ' : '') + br[5].length + t0.n); setAttr(b, 'aria-label', br[1]); tog(b, 'ofx-bbt', true); });
    /* #shop: a «البراندات» rail under the filters */
    var tools = D.querySelector('#shop .pm-tools, .pm-wrap .pm-tools'); if (!tools) return;
    var rail = tools.parentElement.querySelector(':scope > .ofx-brr');
    if (!rail) { rail = D.createElement('div'); rail.className = 'ofx-brr'; rail.innerHTML = '<h3></h3><div class="ofx-brr-in"></div>'; }
    if (rail.previousElementSibling !== tools) tools.after(rail);
    var t = brT(); setText(rail.querySelector('h3'), t.brands);
    var inn = rail.querySelector('.ofx-brr-in'), sig = (a ? 'ar' : 'en');
    if (inn.dataset.sig !== sig) { inn.dataset.sig = sig; inn.innerHTML = BR.map(function (b) { return '<button type="button" class="ofx-brt" data-br="' + b[0] + '" style="--bc:' + b[3] + ';--ba:' + b[4] + '">' + brMark(b) + '<small>' + esc2((a ? b[2] + ' · ' : '') + b[5].length + t.n) + '</small></button>'; }).join(''); }
  }

  /* ---------------- scheduler ---------------- */
  var tm = 0, busy = false;
  function run() { if (busy) return; busy = true; try { offers(); fitNames(); productGrid(); carousels(); topPill(); fpPill(); ksa(); vipFix(); svCards(); dvTools(); brTiles(); } catch (e) { if (window.console) console.warn('offers-x', e); } busy = false; mo.takeRecords(); }
  function soon(ms) { if (tm) return; tm = setTimeout(function () { tm = 0; run(); }, ms || 160); }
  var mo = new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.nodeType !== 1) t = t.parentElement; if (t && t.closest && t.closest('main')) { soon(200); return; } }
  });
  function start() {
    var m = D.querySelector('main') || D.body; mo.observe(m, { childList: true, subtree: true });
    soon(50); setTimeout(run, 1200); setTimeout(run, 3500);
  }
  addEventListener('hashchange', function () { soon(120); setTimeout(run, 900); });
  /* overlays outside <main> (search results, menus): re-check texts after typing or opening */
  D.addEventListener('input', function () { soon(350); }, true);
  D.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#burger, #hSearch, .hsearch, summary')) setTimeout(function () { soon(50); }, 400); }, true);
  var rw = 0; addEventListener('resize', function () { clearTimeout(rw); rw = setTimeout(run, 250); });
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();
