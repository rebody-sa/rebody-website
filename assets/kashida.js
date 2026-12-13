/* Rebody — Arabic kashida justify (2026-12-10, owner request)
   Any Arabic heading / paragraph that renders on 2–3 lines gets tatweel (ـ) in legal spots
   so its lines end up the same width. Arabic only; restores the original text on every re-run.
   Rules: never before alef (لا / ـا), never after a non-joining letter, never inside ال / لل. */
(function () {
  var SEL = 'h1,h2,h3,h4,h5,h6,p,blockquote,figcaption,dd,dt';
  var T = 'ـ';
  var NOJOIN = 'اأإآٱدذرزوؤةىءـ';
  var ALEF = 'اأإآٱ';
  var AR = /[ء-ي]/;
  var touched = [];          // {node, orig}
  var styled = [];           // elements we gave inline justify
  var css = document.createElement('style');
  css.textContent = '.kj-measure,.kj-measure *{transform:none!important;translate:none!important;rotate:none!important;scale:none!important}';
  document.head.appendChild(css);

  function isAr() { var h = document.documentElement; return h.lang === 'ar' || h.dir === 'rtl'; }
  function isLetter(c) { return c && c !== T && /[ء-ي]/.test(c); }

  function bestPos(w) {
    var ks = [];
    for (var k = 0; k < w.length - 1; k++) {
      var a = w[k], b = w[k + 1];
      if (!isLetter(a) || !isLetter(b)) continue;
      if (NOJOIN.indexOf(a) >= 0) continue;
      if (ALEF.indexOf(b) >= 0 || b === 'ء') continue;
      if (/^(ال|لل)/.test(w) && k <= 1) continue;
      if (/^[وبفك]ال/.test(w) && k <= 2) continue;
      ks.push(k);
    }
    if (!ks.length) return -1;
    var ideal = (w.length - 1) * 0.62, best = ks[0];
    ks.forEach(function (k) { if (Math.abs(k - ideal) <= Math.abs(best - ideal)) best = k; });
    return best + 1;   // insert index
  }

  function restore() {
    touched.forEach(function (t) { if (t.node.data === t.cur) t.node.data = t.orig; });
    touched = [];
    styled.forEach(function (el) { el.style.textWrap = ''; el.style.maxWidth = ''; el.style.marginLeft = ''; el.style.marginRight = ''; el.removeAttribute('data-kj'); });
    styled = [];
  }

  function collect(el) {
    var words = [], tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n;
    while ((n = tw.nextNode())) {
      if (!n.data.trim()) continue;
      var p = n.parentElement; if (p && /^(SCRIPT|STYLE|SVG)$/i.test(p.tagName)) continue;
      var re = /\S+/g, m;
      while ((m = re.exec(n.data))) words.push({ node: n, s: m.index, e: m.index + m[0].length, ins: -1, cnt: 0 });
    }
    return words;
  }
  function rect(w) {
    var r = document.createRange(); r.setStart(w.node, w.s); r.setEnd(w.node, w.e);
    var rs = r.getClientRects(); return rs.length ? rs[0] : null;
  }
  function lines(words) {
    var L = [];
    words.forEach(function (w) {
      var r = rect(w); if (!r || !r.width) return; w.r = r;
      var cy = (r.top + r.bottom) / 2, line = null;
      for (var i = 0; i < L.length; i++) if (Math.abs(L[i].cy - cy) < r.height * 0.45) { line = L[i]; break; }
      if (!line) { line = { cy: cy, words: [] }; L.push(line); }
      line.words.push(w);
    });
    L.forEach(function (l) { l.w = width(l); });
    return L;
  }
  function width(l) {
    var lo = 1e9, hi = -1e9;
    l.words.forEach(function (w) { var r = rect(w); if (r) { lo = Math.min(lo, r.left); hi = Math.max(hi, r.right); } });
    return hi - lo;
  }
  function insert(w, words, d) {          // d = +1 add one tatweel, -1 remove one
    var n = w.node, at = w.s + w.ins;
    if (d > 0) n.data = n.data.slice(0, at) + T + n.data.slice(at);
    else n.data = n.data.slice(0, at) + n.data.slice(at + 1);
    w.e += d; w.cnt += d;
    words.forEach(function (o) { if (o !== w && o.node === n && o.s > w.s) { o.s += d; o.e += d; } });
  }

  function justify(el) {
    if (!AR.test(el.textContent)) return;
    if (el.closest('.hdr,.mnav,button,.btn,nav,.menu,.mega,.hx-t')) return;
    if (el.querySelector(SEL)) return;                       // only innermost blocks
    var heading = /^H\d$/.test(el.tagName);
    var words = collect(el); if (words.length < 2) return;
    var L = lines(words); if (L.length < 2 || L.length > 3) return;
    // balance the line breaks first so kashida only has a small gap to fill (no word-spacing, ever)
    el.style.textWrap = heading ? 'balance' : 'pretty'; el.setAttribute('data-kj', '1'); styled.push(el);
    words = collect(el); L = lines(words); if (L.length < 2 || L.length > 3) return;
    var cap = heading ? 5 : 4; // Thmanyah tatweel curves only up to 5 in a row — never more (Haji 10 Dec)
    var target = Math.max.apply(null, L.map(function (l) { return l.w; })), tol = 1.5;
    var origs = new Map();
    words.forEach(function (w) { if (!origs.has(w.node)) origs.set(w.node, w.node.data); });
    var nLines = L.length;
    L.forEach(function (l, li) {
      // a short last line stays as it is (stretching it opens gaps); only a near-full last line is evened out
      if (li === L.length - 1 && l.w < target * 0.8) return;
      var cand = l.words.filter(function (w) { var t = w.node.data.slice(w.s, w.e); w.ins = bestPos(t); return w.ins > 0; });
      var cur = l.w, guard = 0;
      while (target - cur > tol && cand.length && guard++ < 200) {
        cand.sort(function (a, b) { return a.cnt / (a.e - a.s) - b.cnt / (b.e - b.s) || (b.e - b.s) - (a.e - a.s); });
        var w = cand[0]; if (w.cnt >= Math.min(cap, (w.e - w.s - w.cnt) * 2)) break;
        insert(w, words, 1);
        var now = width(l);
        if (lines(collect(el)).length !== nLines) { insert(w, words, -1); w.cnt = cap; continue; }
        if (now > target + tol) { if (now - target > target - cur) insert(w, words, -1); else cur = now; break; }
        cur = now;
      }
    });
    origs.forEach(function (orig, node) { if (node.data !== orig) touched.push({ node: node, orig: orig, cur: node.data }); });
  }

  // narrowest width that keeps the same number of lines (manual text-wrap: balance)
  function balance(el, n) {
    var full = el.getBoundingClientRect().width, lo = full * 0.4, hi = full, cnt = function () { return lines(collect(el)).length; };
    for (var i = 0; i < 9; i++) { var mid = (lo + hi) / 2; el.style.maxWidth = mid + 'px'; if (cnt() === n) hi = mid; else lo = mid; }
    el.style.maxWidth = Math.ceil(hi + 1) + 'px';
    if (getComputedStyle(el).textAlign === 'center') { el.style.marginLeft = 'auto'; el.style.marginRight = 'auto'; }
    if (cnt() !== n) el.style.maxWidth = '';
  }

  function run() {
    restore();
    if (!isAr()) return;
    var els = [].slice.call(document.querySelectorAll(SEL)).filter(function (el) { return el.getClientRects().length; });
    els.forEach(function (el) {
      el.classList.add('kj-measure');
      try { justify(el); } catch (e) {}
      el.classList.remove('kj-measure');
    });
  }
  var tm; function later(ms) { clearTimeout(tm); tm = setTimeout(run, ms || 250); }
  window.rbKashida = run;
  new MutationObserver(function () { later(200); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
  addEventListener('hashchange', function () { later(600); });
  addEventListener('resize', function () { later(300); });
  addEventListener('load', function () { later(400); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { later(300); });
  later(800);
})();
