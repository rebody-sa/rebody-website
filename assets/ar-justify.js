/* Rebody — text tidy (owner requests, 10 Dec 2026), every language:
   1) No dashes anywhere on the site: a dash between words becomes a comma, a number range "1–3"
      becomes "1 إلى 3" / "1 to 3", and a dash shown on its own (an empty value) is removed.
   2) Paragraphs of two lines or more line up on both sides (justified, last line at the start),
      but only where that does not open big gaps between words; a block that would gap stays as it is. */
(function () {
  var st = document.createElement('style');
  st.textContent = '.ar1{white-space:normal;text-align:start}.arb{text-wrap:balance!important;text-align:start}.arj{text-align:justify!important;text-justify:inter-word;text-align-last:start;hyphens:auto;-webkit-hyphens:auto}';
  document.head.appendChild(st);
  var SEL = '#pgSub, .phero-tx p, main p, main dd, main li, main figcaption, main blockquote, .dxs-txt, .dxs-sub, .dxs-ctad, .plx-s, .artv-p p, .pkv p, footer p';
  var SKIP = '.ocard > p, .gcard > p, .facts2, .hdr, nav, button, .btn, .menu, .mega, .mnav, .chips, .dxs-nav, .dxs-sub-nav, .dxs-groups, .plx-steps, .bar, .tags';
  var DASH = /[‒–—―]/;

  function isAr(n) { return document.documentElement.lang === 'ar' || /[؀-ۿ]/.test(n.data); }
  function undash(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentElement; return DASH.test(n.data) && p && !p.closest('script,style,textarea,code,pre,[contenteditable]') ? 1 : 2; } }), list = [];
    while (w.nextNode()) list.push(w.currentNode);
    list.forEach(function (n) {
      var ar = isAr(n), s = n.data;
      if (/^\s*[‒-―]\s*$/.test(s)) { n.data = ''; return; }
      s = s.replace(/[\u2066\u2067\u2068]?(\d+(?:[.,]\d+)?)\s*[\u2012-\u2015]\s*(\d+(?:[.,]\d+)?)\u2069?/g, function (m, a, b) { return ar ? a + ' إلى ' + b : a + ' to ' + b; });
      s = s.replace(/\s*[‒-―]+\s*/g, function (m, off, all) { var before = all.slice(0, off).trim(), after = all.slice(off + m.length).trim(); if (!before || !after) return ' '; return ar ? '، ' : ', '; });
      s = s.replace(/([،,])\s*([،,.؛:])/g, '$2').replace(/ {2,}/g, ' ');
      if (s !== n.data) n.data = s;
    });
  }

  function gappy(el) {
    // free space per word gap on each line before justifying; too much = big holes, so leave it as is
    var cs = getComputedStyle(el), fs = parseFloat(cs.fontSize) || 16, box = el.getBoundingClientRect();
    var inner = box.width - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), r = document.createRange(), lines = {};
    while (w.nextNode()) { var n = w.currentNode, re = /\S+/g, m; while ((m = re.exec(n.data))) { r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); var rc = r.getClientRects(); if (!rc.length) continue; var q = rc[0], k = Math.round(q.top / 4); var L = lines[k] || (lines[k] = { l: 1e9, r: -1e9, n: 0 }); L.l = Math.min(L.l, q.left); L.r = Math.max(L.r, q.right); L.n++; } }
    var ks = Object.keys(lines).map(Number).sort(function (a, b) { return a - b; }); if (ks.length < 2) return true;
    for (var i = 0; i < ks.length - 1; i++) { var L2 = lines[ks[i]], slack = inner - (L2.r - L2.l); if (L2.n < 2 || slack / (L2.n - 1) > fs * 0.42) return true; }
    return false;
  }

  // owner: short texts sit on ONE line. Widen to the column, then shrink the type a little (never below 82% or 13px).
  function one(el, lh) {
    var fs0 = parseFloat(getComputedStyle(el).fontSize) || 16, fs = fs0;
    el.style.maxWidth = 'none'; el.classList.add('ar1');
    var h = function () { return el.getBoundingClientRect().height; };
    while (h() > lh * 1.4 && fs > Math.max(13, fs0 * 0.82)) { fs -= 0.5; el.style.fontSize = fs + 'px'; lh = parseFloat(getComputedStyle(el).lineHeight) || fs * 1.6; }
    if (h() > lh * 1.4) { el.style.fontSize = ''; el.style.maxWidth = ''; el.classList.remove('ar1'); return false; }
    return true;
  }
  // session counts: "1 sessions" → "1 session", "2 to 3 visits sessions" → "2 to 3 visits" (EN and AR)
  function units() {
    document.querySelectorAll('.facts2 span, .dxs-sc small').forEach(function (el) {
      if (el.children.length) return; var t = el.textContent, o = t;
      t = t.replace(/^\s*1\s+sessions\s*$/i, '1 session').replace(/^\s*1\s+جلسات\s*$/, 'جلسة واحدة');
      t = t.replace(/([A-Za-z\u0600-\u06FF])\s+(sessions|جلسات)\s*$/i, '$1');
      if (document.documentElement.lang === 'ar') { var W = { stages: 'مراحل', stage: 'مرحلة', visits: 'زيارات', visit: 'زيارة', months: 'أشهر', mo: 'أشهر', weeks: 'أسابيع', days: 'أيام', every: 'كل' };
        t = t.replace(/\b(stages|stage|visits|visit|months|mo|weeks|days|every)\b/gi, function (m) { return W[m.toLowerCase()]; });
        }
      if (t !== o) el.textContent = t;
    });
  }
  function run() {
    undash(document.body); units();
    document.querySelectorAll('.arj,.arb,.ar1').forEach(function (e) { e.classList.remove('arj', 'arb', 'ar1'); e.style.fontSize = ''; e.style.maxWidth = ''; });
    document.querySelectorAll(SEL).forEach(function (el) {
      if (!el.getClientRects().length || el.closest(SKIP)) return;
      if (el.querySelector('p, ul, ol, div, img, video, button, input')) return;
      var cs = getComputedStyle(el), ta = cs.textAlign;
      if (ta === 'center' || ta === '-webkit-center' || cs.display === 'flex' || cs.display === 'grid' || cs.whiteSpace === 'nowrap') return;
      var lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.6;
      if (el.getBoundingClientRect().height < lh * 1.7) return;
      var nl = Math.round(el.getBoundingClientRect().height / lh);
      if (nl <= 2) { if (!one(el, lh)) el.classList.add('arb'); return; }   // two lines: put it on one line; if it cannot fit, even the two lines out
      if (gappy(el)) return;
      el.classList.add('arj');
    });
  }
  var tm; function later(ms) { clearTimeout(tm); tm = setTimeout(run, ms || 200); }
  window.rbJustify = run;
  new MutationObserver(function () { later(250); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'data-page'] });
  new MutationObserver(function (ms) { if (ms.some(function (m) { return m.addedNodes.length; })) later(300); }).observe(document.body, { childList: true, subtree: true });
  addEventListener('resize', function () { later(300); });
  addEventListener('load', function () { later(300); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { later(200); });
  later(600);
})();
