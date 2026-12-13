/* calc-x.js — animated, premium result cards for the health calculators (owner 13 Dec, 20:15)
   Scope: every calculator result card in #health (.hxc-res [data-out]) and the #bmi page result (.bm-res).
   - reveal: rows fade/slide in with a stagger, the category chip pops in
   - the big number counts up (requestAnimationFrame, ~900 ms ease-out); ranges count both ends
   - numeric results get a gauge (equal-width coloured bands, marker slides to the value) with labels under it
   - Fitzpatrick / hair stage get a type scale with the active type highlighted
   - «19 / 40» style rows get a small ring that fills; calorie rows get comparison bars; water gets cups
   Nothing is sent anywhere; everything is read from the card already on screen.
   No MutationObserver: runs after the user's own events (submit, click, input, keys) and on page/lang change,
   and only writes when a NEW result node appears. Existing text, note, CTA and the pdp-x share button stay untouched. */
(function () {
  'use strict';
  var D = document, H = D.documentElement, W = window;
  var G1 = '#1E7A5B', G2 = '#7FE0B8', AM = '#E0A83A', RD = '#C8403F';
  var TONE = { ok: 'ok', mid: 'mid', hi: 'hi' };
  function isAr() { return (H.lang || '').slice(0, 2) === 'ar'; }
  function rm() { return W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function calcId() { try { return sessionStorage.getItem('rb_hx_calc') || ''; } catch (e) { return ''; } }
  function el(tag, cls, html) { var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(s) { var m = String(s || '').replace(/,/g, '').match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : NaN; }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }

  /* ---------- count-up: only text inside <bdi> that is a pure number (dates, «III», words are left alone) ---------- */
  var NUM_RE = /^\d{1,3}(,\d{3})*(\.\d+)?$|^\d+(\.\d+)?$/;
  function numNodes(root) {
    var out = [];
    root.querySelectorAll('bdi, b[dir="ltr"]').forEach(function (b) {
      if (b.children.length) return; var t = b.firstChild; if (!t || t.nodeType !== 3) return;
      var s = t.data.trim(); if (!NUM_RE.test(s)) return;
      var dp = s.indexOf('.') >= 0 ? s.split('.')[1].length : 0;
      out.push({ n: t, b: b, s: s, v: parseFloat(s.replace(/,/g, '')), d: dp, c: s.indexOf(',') >= 0 || parseFloat(s.replace(/,/g, '')) >= 1000 });
    });
    return out;
  }
  function fmtN(v, d, comma) { return comma ? v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) : v.toFixed(d); }
  /* writes ~20 times over the run (not every frame), each a single text-node change */
  function countUp(list, from, dur, done) {
    if (!list.length) { if (done) done(); return; }
    list.forEach(function (x, i) {
      x.f = from && isFinite(from[i]) ? from[i] : 0;
      if (!x.b.style.minWidth) { var w = x.b.getBoundingClientRect().width; if (w) { x.b.classList.add('cx-num'); x.b.style.minWidth = Math.ceil(w) + 'px'; } }
      x.n.data = fmtN(x.f, x.d, x.c);
    });
    var t0 = 0, last = 0;
    function step(ts) {
      if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / dur);
      if (p < 1 && ts - last < 45) { requestAnimationFrame(step); return; }
      last = ts; var k = ease(p);
      list.forEach(function (x) { var s = p >= 1 ? x.s : fmtN(x.f + (x.v - x.f) * k, x.d, x.c); if (x.n.data !== s) x.n.data = s; });
      if (p < 1) requestAnimationFrame(step); else if (done) done();
    }
    requestAnimationFrame(step);
  }

  /* ---------- gauge: equal-width bands, piecewise position, marker on transform ---------- */
  function bandPos(b, v) {
    var n = b.length - 1; if (v <= b[0]) return 0; if (v >= b[n]) return 100;
    for (var i = 0; i < n; i++) if (v <= b[i + 1]) return (i + (v - b[i]) / (b[i + 1] - b[i])) / n * 100;
    return 100;
  }
  function fmtB(x) { return String(Math.round(x * 100) / 100); }
  /* spec: { b: [bounds], t: [tones], l: [labels], v: value, on: active band index } */
  function gaugeHTML(g) {
    var n = g.t.length, on = g.on != null ? g.on : Math.min(n - 1, Math.max(0, (function () { for (var i = 0; i < n; i++) if (g.v < g.b[i + 1]) return i; return n - 1; })()));
    g.on = on;
    var seg = g.t.map(function (t, i) { return '<i class="cx-seg" data-t="' + t + '"' + (i === on ? ' data-on="1"' : '') + ' style="--i:' + i + '"></i>'; }).join('');
    var ticks = g.b.slice(1, -1).map(function (x, i) { return '<span style="inset-inline-start:' + ((i + 1) / n * 100).toFixed(3) + '%"><bdi dir="ltr">' + fmtB(x) + '</bdi></span>'; }).join('');
    var labs = g.l.map(function (l, i) { return '<span' + (i === on ? ' data-on="1"' : '') + '>' + esc(l) + '</span>'; }).join('');
    return '<div class="cx-gt">' + seg + '<div class="cx-gm" style="--p:0"><b data-t="' + g.t[on] + '"></b></div></div>' +
      '<div class="cx-gk">' + ticks + '</div><div class="cx-gl" style="grid-template-columns:repeat(' + n + ',minmax(0,1fr))">' + labs + '</div>';
  }
  function setMarker(g, p) { var m = g.querySelector('.cx-gm'); if (m) m.style.setProperty('--p', (p / 100).toFixed(4)); }

  /* ---------- type scale (Fitzpatrick I to VI, Norwood / Ludwig) ---------- */
  var ROMS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  function scaleHTML(n, on, cap) {
    return '<div class="cx-sc" style="--n:' + n + '">' + ROMS.slice(0, n).map(function (r, i) {
      return '<span style="--i:' + i + '"' + (i === on ? ' data-on="1"' : '') + '><bdi dir="ltr">' + r + '</bdi></span>'; }).join('') + '</div>' +
      (cap ? '<div class="cx-scc"><span>' + esc(cap[0]) + '</span><span>' + esc(cap[1]) + '</span></div>' : '');
  }

  /* ---------- per-calculator visuals (bounds follow the tables already in health-x.js) ---------- */
  function lbl(ar, en) { return isAr() ? ar : en; }
  function chipTone(out) { var c = out.querySelector('.hxc-chip'); return c ? c.getAttribute('data-t') : ''; }
  function formSex(out) {
    var root = out.closest('.hxc') || D, b = root.querySelector('[data-ch="sex"][aria-checked="true"]');
    return b ? b.getAttribute('data-v') : '';
  }
  function bmiG(v) {
    return { b: [15, 18.5, 25, 30, 40], t: ['mid', 'ok', 'mid', 'hi'], v: v,
      l: [lbl('أقل من المعدل', 'Below'), lbl('ضمن المعدل', 'Healthy'), lbl('زيادة', 'Over'), lbl('سمنة', 'Obesity')] };
  }
  var GAUGE = {
    bmi: function (out, v) { return bmiG(v); },
    surgready: function (out, v) { return bmiG(v); },
    bodyfat: function (out, v) {
      var f = formSex(out) === 'f';
      return { b: f ? [10, 14, 21, 25, 32, 45] : [2, 6, 14, 18, 25, 40], t: ['mid', 'ok', 'ok', 'ok', 'hi'], v: v,
        l: [lbl('أساسية', 'Essential'), lbl('رياضيون', 'Athletes'), lbl('لياقة', 'Fitness'), lbl('متوسط', 'Average'), lbl('أعلى', 'Above')] };
    },
    whtr: function (out, v) {
      return { b: [0.3, 0.4, 0.5, 0.6, 0.8], t: ['mid', 'ok', 'mid', 'hi'], v: v, on: v < 0.4 ? 0 : v < 0.5 ? 1 : Math.round(v * 100) === 50 ? 2 : v < 0.6 ? 2 : 3,
        l: [lbl('أقل', 'Below'), lbl('موصى به', 'Within'), lbl('أعلى', 'Above'), lbl('أعلى بوضوح', 'Well above')] };
    },
    whr: function (out, v) {
      var cut = NaN; out.querySelectorAll('.hx2-rrow b').forEach(function (b) { if (!isFinite(cut)) cut = num(b.textContent); });
      if (!isFinite(cut)) cut = formSex(out) === 'f' ? 0.85 : 0.9;
      var ok = chipTone(out) === 'ok';
      return { b: [cut - 0.25, cut, cut + 0.25], t: ['ok', 'hi'], v: v, on: ok ? 0 : 1, l: [lbl('ضمن الموصى به', 'Within'), lbl('أعلى من الموصى به', 'Above')] };
    }
  };

  /* ---------- reveal state ---------- */
  var last = {}, force = 0, io = null, waiting = [];
  function sigOf(out) {
    var big = out.querySelector('.hx2-big, .bm-big'), ch = out.querySelector('.hxc-chip, .bm-c');
    return (big ? big.textContent.replace(/[^\d.,IVX]/g, '') : out.textContent.replace(/\D/g, '').slice(0, 60)) + '|' + (ch ? ch.className + (ch.getAttribute('data-t') || '') : '');
  }

  function build(out, key) {
    var id = key.split(':')[1] || '', big = out.querySelector('.hx2-big');
    out.classList.add('cx-on');
    /* stagger index on every top-level row of the result */
    var kids = [].slice.call(out.children).filter(function (k) { return !k.classList.contains('pdpx-rlink'); });
    kids.forEach(function (k, i) { k.classList.add('cx-it'); k.style.setProperty('--i', String(i)); });
    var chip = out.querySelector('.hxc-chip'); if (chip) chip.classList.add('cx-chip');
    var bigV = big ? num((big.querySelector('b') || big).textContent) : NaN, g = null, gEl = null;
    /* gauge for numeric results */
    if (big && GAUGE[id] && isFinite(bigV)) {
      g = GAUGE[id](out, bigV);
      gEl = el('div', 'cx-g cx-it', gaugeHTML(g)); gEl.setAttribute('aria-hidden', 'true');
      var old = out.querySelector('.hx2-scale'), oldL = out.querySelector('.hx2-scl');
      var at = chip || big; if (old) { old.classList.add('cx-hide'); at = oldL || old; }
      if (oldL) oldL.classList.add('cx-hide');
      at.insertAdjacentElement('afterend', gEl);
      gEl.style.setProperty('--i', String(kids.indexOf(at) + 1 || 2));
    }
    /* Fitzpatrick / hair stage: type scale */
    if (big && (id === 'skintype' || id === 'hairstage')) {
      var rt = (big.textContent || '').replace(/[^IVX]/g, ''), ix = ROMS.indexOf(rt);
      if (ix >= 0) {
        var n = id === 'skintype' ? 6 : (/Norwood/i.test(out.textContent) ? 7 : 3);
        var cap = id === 'skintype' ? [lbl('فاتحة جدًا', 'Very fair'), lbl('داكنة جدًا', 'Very dark')] : [lbl('أخف', 'Mildest'), lbl('أوسع', 'Widest')];
        var sc = el('div', 'cx-scw cx-it', scaleHTML(n, ix, cap)); sc.setAttribute('aria-hidden', 'true');
        (chip || big).insertAdjacentElement('afterend', sc); sc.style.setProperty('--i', '2');
      }
    }
    /* «19 / 40» rows: ring */
    out.querySelectorAll('.hx2-rrow').forEach(function (r) {
      var b = r.querySelector('b'); if (!b) return; var m = b.textContent.replace(/\s/g, '').match(/^(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/); if (!m) return;
      var p = Math.max(0, Math.min(1, +m[1] / +m[2]));
      var ring = el('i', 'cx-ring', '<svg viewBox="0 0 36 36" width="30" height="30" aria-hidden="true" focusable="false"><circle cx="18" cy="18" r="15" pathLength="100"/><circle class="cx-rf" cx="18" cy="18" r="15" pathLength="100" style="--v:' + (p * 100).toFixed(1) + '"/></svg>');
      b.classList.add('cx-rb'); b.insertBefore(ring, b.firstChild); r.classList.add('cx-ringrow');
    });
    /* calorie rows: comparison bars against the biggest calorie figure in the card */
    var KC = /kcal|سعرة/;
    if (big && KC.test(big.textContent)) {
      var rows = [].slice.call(out.querySelectorAll(':scope > .hx2-rrow')).filter(function (r) { var b = r.querySelector('b'); return b && KC.test(b.textContent) && !/\/|إلى| to /.test(b.textContent) && isFinite(num(b.textContent)); });
      var mx = Math.max.apply(null, [bigV].concat(rows.map(function (r) { return num(r.querySelector('b').textContent); })));
      if (rows.length && mx > 0) rows.forEach(function (r) {
        var v = num(r.querySelector('b').textContent), bar = el('i', 'cx-bar'); bar.setAttribute('aria-hidden', 'true');
        bar.innerHTML = '<i style="--v:' + Math.max(0.02, v / mx).toFixed(3) + '"></i>'; r.classList.add('cx-barrow'); r.appendChild(bar);
      });
    }
    /* water: cups */
    if (id === 'water') {
      out.querySelectorAll('.hx2-rrow').forEach(function (r, k) {
        if (k) return; var b = r.querySelector('b'); if (!b) return; var ns = (b.textContent.match(/\d+/g) || []).map(Number); if (!ns.length) return;
        var lo = ns[0], hi = Math.min(16, ns[1] || ns[0]), cups = '';
        for (var i = 0; i < hi; i++) cups += '<i style="--i:' + i + '"' + (i < lo ? ' data-on="1"' : ' data-on="2"') + '><svg viewBox="0 0 20 24" width="16" height="19" aria-hidden="true" focusable="false"><path d="M3 3h14l-1.6 17.2A2 2 0 0 1 13.4 22H6.6a2 2 0 0 1-2-1.8z"/><path class="cx-w" d="M4.6 11h10.8l-.9 9.1a1 1 0 0 1-1 .9H6.5a1 1 0 0 1-1-.9z"/></svg></i>';
        var cw = el('div', 'cx-cups cx-it', cups); cw.setAttribute('aria-hidden', 'true'); r.insertAdjacentElement('afterend', cw); cw.style.setProperty('--i', String(kids.indexOf(r) + 1));
      });
    }
    /* macro bar grows */
    var mb = out.querySelector('.hxc-mbar'); if (mb) mb.classList.add('cx-mb');
    return { g: g, gEl: gEl };
  }

  function play(out, key, mode, prev) {
    /* mode: 'full' (reveal + count from 0), 'tween' (from previous values, no reveal), 'still' (final state) */
    var parts = out._cx, nums = numNodes(out.querySelector('.hx2-big, .bm-big') || out), small = [];
    out.querySelectorAll('.hxc-f4 b, .bm-k b').forEach(function (b) { small = small.concat(numNodes(b)); });
    var p = parts.g ? bandPos(parts.g.b, parts.g.v) : null;
    var rec = { sig: sigOf(out), nums: nums.map(function (x) { return x.v; }), small: small.map(function (x) { return x.v; }), p: p };
    if (mode === 'still' || rm()) {
      out.classList.add('cx-done');
      if (parts.gEl) setMarker(parts.gEl, p);
      last[key] = rec; return;
    }
    out.removeAttribute('aria-busy'); out.setAttribute('aria-busy', 'true');
    if (mode === 'full') {
      out.classList.add('cx-play');
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        out.classList.add('cx-go');
        if (parts.gEl) setTimeout(function () { setMarker(parts.gEl, p); }, 260);
      }); });
      countUp(nums, null, 900, function () { out.removeAttribute('aria-busy'); out.classList.add('cx-done'); });
      setTimeout(function () { countUp(small, null, 700); }, 220);
    } else {
      out.classList.add('cx-done', 'cx-tw');
      if (parts.gEl) { setMarker(parts.gEl, prev && prev.p != null ? prev.p : p); requestAnimationFrame(function () { requestAnimationFrame(function () { setMarker(parts.gEl, p); }); }); }
      countUp(nums, prev ? prev.nums : null, 450, function () { out.removeAttribute('aria-busy'); });
      countUp(small, prev ? prev.small : null, 450);
    }
    last[key] = rec;
  }

  function handle(out, key) {
    if (out._cxDone) return;
    out._cxDone = 1;
    var prev = last[key], sig = sigOf(out), forced = force && Date.now() - force < 2500;
    out._cx = build(out, key);
    var mode = forced || !prev ? 'full' : prev.sig === sig ? 'still' : 'tween';
    if (forced) force = 0;
    if (mode !== 'full' || rm()) return play(out, key, mode, prev);
    /* full reveal waits until the card is on screen (the page scrolls to it on phones) */
    out.classList.add('cx-play');
    var r = out.getBoundingClientRect();
    if (r.top < innerHeight * 0.85 && r.bottom > 0) return play(out, key, mode, prev);
    if (!('IntersectionObserver' in W)) return play(out, key, mode, prev);
    if (!io) io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); var o = e.target; if (o._cxWait) { o._cxWait = 0; play(o, o._cxKey, 'full', null); } });
    }, { threshold: 0.25 });
    out._cxWait = 1; out._cxKey = key; io.observe(out);
    setTimeout(function () { if (out._cxWait) { out._cxWait = 0; io.unobserve(out); play(out, key, 'full', null); } }, 1800);
  }

  /* ---------- #bmi page: same treatment on its own markup ---------- */
  function bmiPage() {
    var res = D.querySelector('#bmi .bm-res.on'); if (!res) return;
    var big = res.querySelector('.bm-big'); if (!big || big._cxDone) return; big._cxDone = 1;
    var key = 'bmipage', prev = last[key], sig = sigOf(res), forced = force && Date.now() - force < 2500;
    var mode = forced || !prev ? 'full' : prev.sig === sig ? 'still' : 'tween'; if (forced) force = 0;
    res.classList.add('cx-on', 'cx-bmp');
    [].slice.call(res.children).forEach(function (k, i) { k.classList.add('cx-it'); k.style.setProperty('--i', String(i)); });
    var c = res.querySelector('.bm-c'); if (c) c.classList.add('cx-chip');
    var bar = res.querySelector('.bm-bar'), v = num((big.querySelector('b') || big).textContent), gEl = null, g = null;
    if (bar && isFinite(v)) {
      /* the page bar is a 15..40 scale drawn left to right; keep that scale and slide a new marker on transform */
      bar.classList.add('cx-bmb');
      gEl = el('div', 'cx-gm', '<b data-t="' + (v < 18.5 ? 'mid' : v < 25 ? 'ok' : v < 30 ? 'mid' : 'hi') + '"></b>'); gEl.style.setProperty('--p', '0');
      bar.appendChild(gEl);
      g = { b: [15, 40], v: v };
    }
    var p = g ? Math.max(0, Math.min(100, (v - 15) / 25 * 100)) : null;
    var nums = numNodes(big), small = []; res.querySelectorAll('.bm-k b').forEach(function (b) { small = small.concat(numNodes(b)); });
    function mark(x) { if (gEl) gEl.style.setProperty('--p', (x / 100).toFixed(4)); }
    var rec = { sig: sig, nums: nums.map(function (x) { return x.v; }), small: small.map(function (x) { return x.v; }), p: p };
    last[key] = rec;
    if (mode === 'still' || rm()) { res.classList.add('cx-done'); mark(p); return; }
    if (mode === 'tween') { res.classList.add('cx-done', 'cx-tw'); mark(prev.p != null ? prev.p : p); requestAnimationFrame(function () { requestAnimationFrame(function () { mark(p); }); }); countUp(nums, prev.nums, 450); countUp(small, prev.small, 450); return; }
    res.classList.add('cx-play');
    var go = function () { requestAnimationFrame(function () { requestAnimationFrame(function () { res.classList.add('cx-go'); setTimeout(function () { mark(p); }, 260); }); }); countUp(nums, null, 900, function () { res.classList.add('cx-done'); }); setTimeout(function () { countUp(small, null, 700); }, 220); };
    var r = res.getBoundingClientRect();
    if (r.top < innerHeight * 0.85 || !('IntersectionObserver' in W)) return go();
    var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { o.disconnect(); if (go) { var f = go; go = null; f(); } } }, { threshold: 0.2 });
    o.observe(res); setTimeout(function () { o.disconnect(); if (go) { var f = go; go = null; f(); } }, 1800);
  }

  function scan() {
    D.querySelectorAll('.hxc-res [data-out]').forEach(function (out) {
      var first = out.firstElementChild;
      if (!first || out.querySelector('.hx2-rempty')) return;
      /* a new render replaces the children: the flag lives on the first child */
      if (first._cxSeen) return; first._cxSeen = 1; out._cxDone = 0;
      out.classList.remove('cx-on', 'cx-play', 'cx-go', 'cx-done', 'cx-tw');
      handle(out, 'calc:' + calcId());
    });
    bmiPage();
  }
  var tq = 0, tq2 = 0;
  function soon() {
    if (!tq) tq = setTimeout(function () { tq = 0; scan(); }, 40);
    clearTimeout(tq2); tq2 = setTimeout(scan, 420);
  }
  D.addEventListener('submit', function (e) { var f = e.target; if (f && (f.id === 'hxcF' || (f.classList && f.classList.contains('bm-form')))) force = Date.now(); soon(); }, true);
  ['click', 'input', 'change', 'pointerup', 'keyup'].forEach(function (t) { D.addEventListener(t, soon, { capture: true, passive: true }); });
  W.addEventListener('hashchange', soon); W.addEventListener('rb:page', soon); W.addEventListener('pageshow', soon);
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { setTimeout(scan, 300); }); else setTimeout(scan, 300);
  setTimeout(scan, 1200); setTimeout(scan, 2600);
})();
