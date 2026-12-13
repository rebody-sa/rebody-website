/* Haji 10 Dec 2026 — v1: stats count-up + entrance, new stat icons, header menu always fits its pill */
(function () {
  var D = document, ic = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'; };
  var ICONS = [
    '<path d="M11 3.5l1.9 4.9 4.9 1.9-4.9 1.9L11 17.1l-1.9-4.9-4.9-1.9 4.9-1.9z"/><path d="M18.5 14.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
    '<path d="M12 2.8l9 4.9-9 4.9-9-4.9z"/><path d="M3 12l9 4.9 9-4.9"/><path d="M3 16.3l9 4.9 9-4.9"/>',
    '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><circle cx="12" cy="9.3" r="2.3"/><path d="M8 17c.6-2.3 2.1-3.6 4-3.6s3.4 1.3 4 3.6"/>',
    '<path d="M12 2.8l2.3 1.7 2.8-.2.9 2.7 2.3 1.6-.9 2.7.9 2.7-2.3 1.6-.9 2.7-2.8-.2L12 21.2l-2.3-1.7-2.8.2-.9-2.7-2.3-1.6.9-2.7-.9-2.7 2.3-1.6.9-2.7 2.8.2z"/><path d="M8.8 12.2l2.2 2.2 4.3-4.6"/>'
  ];
  var box = D.querySelector('.tr-r.nums');
  if (box) {
    box.querySelectorAll('b').forEach(function (b) { var s = D.createElement('strong'); s.className = 'cnt'; if (b.id) s.id = b.id; if (b.dataset.to) s.dataset.to = b.dataset.to; s.textContent = b.textContent; b.replaceWith(s); });
    box.querySelectorAll('.ni').forEach(function (n, i) { if (ICONS[i]) n.innerHTML = ic(ICONS[i]); });
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var count = function (el, delay) {
      setTimeout(function () {
        var to = +el.dataset.to || +el.textContent || 0, t0 = performance.now(), dur = 1700;
        if (reduce) { el.textContent = to; return; }
        el.textContent = '0';
        (function f(t) { var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e); if (k < 1) requestAnimationFrame(f); else { el.textContent = to; el.classList.add('shine'); } })(t0);
      }, delay);
    };
    var go = function () { box.classList.add('hj-in'); box.classList.remove('hj-pre'); box.querySelectorAll('.cnt').forEach(function (el, i) { count(el, 250 + i * 200); }); };
    if ('IntersectionObserver' in window && !reduce) {
      box.classList.add('hj-pre');
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); go(); } }); }, { threshold: .3 });
      io.observe(box);
    }
  }

  /* header menu: shrink padding, then font, until every item sits inside the pill and clears the logo */
  function fitNav() {
    var m = D.querySelector('.hdr .menu'); if (!m) return;
    var as = [].slice.call(m.querySelectorAll(':scope>li>a'));
    as.forEach(function (a) { a.style.removeProperty('padding-left'); a.style.removeProperty('padding-right'); a.style.removeProperty('font-size'); });
    if (getComputedStyle(m).display === 'none' || !as.length) return;
    var logo = D.querySelector('.hdr .logo');
    var bad = function () {
      var r = m.getBoundingClientRect(), lr = logo && logo.getBoundingClientRect();
      return as.some(function (a) { var q = a.getBoundingClientRect(); if (!q.width) return false;
        return q.left < r.left + 1 || q.right > r.right - 1 || (lr && lr.width && q.left < lr.right && q.right > lr.left); });
    };
    var cs = getComputedStyle(as[0]), pad = parseFloat(cs.paddingLeft) || 12, fs = parseFloat(cs.fontSize) || 14, k = 0;
    while (bad() && k++ < 24) {
      if (pad > 6) pad -= 1.5; else if (fs > 11.5) fs -= .5; else break;
      as.forEach(function (a) { a.style.setProperty('padding-left', pad + 'px', 'important'); a.style.setProperty('padding-right', pad + 'px', 'important'); a.style.setProperty('font-size', fs + 'px', 'important'); });
    }
  }
  var tm; var later = function (ms) { clearTimeout(tm); tm = setTimeout(fitNav, ms || 120); };
  D.addEventListener('DOMContentLoaded', function () { later(50); });
  addEventListener('load', function () { later(50); });
  addEventListener('resize', function () { later(150); });
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { later(30); });
  new MutationObserver(function () { later(200); }).observe(D.documentElement, { attributes: true, attributeFilter: ['lang', 'dir', 'data-theme'] });
  setTimeout(fitNav, 900);
  window.rbFitNav = fitNav;

  /* AR hero: «عيادات ريبودي» / «التجميـــلية» — 4 curved tatweels max, line 1 scaled to the same width, whole title ~14% smaller */
  /* non-Arabic hero title: shrink to fit its column (app.js fitHero only runs on load/resize, not on language switch) */
  function fitLatin(h, sp) {
    h.style.fontSize = ''; if (!sp.length) return;
    requestAnimationFrame(function () {
      var max = Math.min(h.clientWidth, h.parentNode.clientWidth) - 8, fs = parseFloat(getComputedStyle(h).fontSize);
      var wid = function (el) { var r = D.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().width; };
      var need = Math.max.apply(null, sp.map(wid)) * 1.04;
      if (need > max) h.style.fontSize = (fs * max / need) + 'px';
    });
  }
  function heroAr() {
    var h = D.querySelector('.hx-t'); if (!h) return;
    var sp = [].slice.call(h.children).filter(function (e) { return e.tagName === 'SPAN'; });
    sp.forEach(function (e) { e.style.fontSize = ''; e.style.lineHeight = ''; }); h.style.marginBottom = '';
    var sub0 = D.querySelector('.hx-sub'); if (sub0) sub0.style.removeProperty('font-size');
    if (D.documentElement.lang !== 'ar') { fitLatin(h, sp); return; }
    if (sp.length !== 2 || innerWidth <= 760) return; /* phones keep the site's own mobile title sizes */
    var wid = function (el) { var r = D.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().width; };
    var sub = D.querySelector('.hx-sub'), maxW = Math.min(h.clientWidth, h.parentNode.clientWidth) - 8, cap = Math.min(76, innerWidth * .05);
    for (var it = 0; it < 3; it++) {
      var subW = sub ? wid(sub) : 0, target = Math.min(maxW, subW > 0 ? subW * 1.14 : maxW * .8);   /* title a little wider than the lines under it */
      sp.forEach(function (e) { e.style.fontSize = '60px'; });
      sp.forEach(function (e) { var w = wid(e); if (w > 0) { e.style.fontSize = (60 * target / w) + 'px'; e.style.lineHeight = '1.42'; } });
      var big = Math.max(parseFloat(sp[0].style.fontSize), parseFloat(sp[1].style.fontSize));
      if (big <= cap + .5 || !sub) break;
      sub.style.setProperty('font-size', parseFloat(getComputedStyle(sub).fontSize) * cap / big + 'px', 'important');
    }
    h.style.marginBottom = Math.round(parseFloat(sp[1].style.fontSize) * .42) + 'px';
  }
  var ht; var heroLater = function (ms) { clearTimeout(ht); ht = setTimeout(heroAr, ms || 350); };
  addEventListener('load', function () { heroLater(400); setTimeout(heroAr, 1500); });
  addEventListener('resize', function () { heroLater(450); });
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { heroLater(300); });
  new MutationObserver(function () { heroLater(500); }).observe(D.documentElement, { attributes: true, attributeFilter: ['lang'] });
  window.rbHeroAr = heroAr;
  /* Devices page: every device on the same dark-green turntable stage as CRISTAL Pro —
     transparent cut-outs (assets/devx/cut-atlas.webp) over a green spotlight, plus a slow 3D swing on top of the scroll turn */
  var CUT = {"inbody":[0,0,491,1024],"bodytite":[495,0,404,981],"coolsculpt-2":[903,0,547,956],"coolsculpt-1":[1454,0,422,954],"ulthera-1":[1880,0,495,926],"gentlemax":[2379,0,770,771],"emsculpt":[3153,0,354,502],"hydra":[0,1028,785,994],"morpheus-hp":[789,1028,869,967],"morpheus":[1662,1028,492,932],"ulthera-2":[2158,1028,413,837],"lumecca":[2575,1028,383,719],"emtone":[2962,1028,641,674]};
  var cutUrl = {}, atlas = null, atlasQ = [];
  /* V18e (طارق, 13 Dec): cut-atlas.webp and the tt-pack*.webp turntables are not in the site (404). Every device has its own transparent cut-out
     in assets/devx/photos/<id>-a.webp, so use that; the AI «360°» turntable is used only when its pack really loads (no false «دوران 360°» badge) */
  var CUTA = { inbody: 1, bodytite: 1, 'coolsculpt-1': 1, 'coolsculpt-2': 1, 'ulthera-1': 1, 'ulthera-2': 1, gentlemax: 1, emsculpt: 1, emtone: 1, hydra: 1, 'morpheus-hp': 1, morpheus: 1, lumecca: 1, venus: 1 };
  /* packs that are really shipped with the site; add a pack here when its file is uploaded (avoids a 404 request for each missing pack) */
  var TT_HAS = {};
  var ttOK = {}; function ttProbe(src, ok, no) { if (!TT_HAS[src.split('?')[0]]) return no(); if (ttOK[src] === 1) return ok(); if (ttOK[src] === 0) return no(); var i = new Image(); i.onload = function () { ttOK[src] = 1; ok(); }; i.onerror = function () { ttOK[src] = 0; no(); }; i.src = src; }
  function cutSrc(k, cb) { /* one atlas file (the artifact is at its file limit) sliced into blob URLs */
    if (CUTA[k]) return cb('assets/devx/photos/' + k + '-a.webp');
    if (cutUrl[k]) return cb(cutUrl[k]);
    atlasQ.push([k, cb]);
    if (!atlas) { atlas = new Image(); atlas.decoding = 'async'; atlas.onload = drain; atlas.onerror = function () { atlasQ.splice(0).forEach(function (q) { q[1](null); }); }; atlas.src = 'assets/devx/cut-atlas.webp'; }
    else if (atlas.complete && atlas.naturalWidth) drain();
  }
  function drain() {
    atlasQ.splice(0).forEach(function (q) {
      var k = q[0], r = CUT[k]; if (cutUrl[k]) return q[1](cutUrl[k]);
      var c = D.createElement('canvas'); c.width = r[2]; c.height = r[3]; c.getContext('2d').drawImage(atlas, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]);
      c.toBlob(function (b) { cutUrl[k] = b ? URL.createObjectURL(b) : null; q[1](cutUrl[k]); }, 'image/png');
    });
  }
  /* AI turntables (Flow, from the maker's photo) drawn like CRISTAL's 40-frame sprite: frame follows scroll */
  /* each pack holds several 2850x4008 blocks stacked vertically (b = block index): keeps the artifact under its file limit */
  var P1 = 'assets/devx/tt-pack1.webp?v=4', P2 = 'assets/devx/tt-pack2.webp', P3 = 'assets/devx/tt-pack3.webp?v=4';
  var TT = { coolsculpt: { src: 'assets/devx/tt-coolsculpt.webp?v=2', b: 0 },
    emsculpt: { src: P1, b: 0, sw: 1 }, emtone: { src: P1, b: 1 }, venus: { src: P1, b: 2 }, /* emsculpt: real-frame swing, its AI back view had wrong lettering */
    ulthera: { src: P2, b: 0 }, morpheus: { src: P2, b: 1 }, gentlemax: { src: P2, b: 2 }, lumecca: { src: P2, b: 3 },
    hydra: { src: P3, b: 0 }, bodytite: { src: P3, b: 1 }, inbody: { src: P3, b: 2 },
    co2: { src: P1, b: 3 }, led: { src: P3, b: 3, sw: 1 }, vaser: { src: 'assets/devx/tt-coolsculpt.webp?v=2', b: 1 } }, ttList = [], ttImg = {};
  var TTS = { ar: 'عرض \u20663D\u2069', en: '3D view', fr: 'Vue 3D', de: '3D-Ansicht' };
  var TTX = { ar: 'دوران \u2066360°\u2069', en: '360° view', fr: 'Vue à 360°', de: '360°-Ansicht' };
  function ttStage(st, id) {
    if (st.classList.contains('dxs-none')) { /* no maker photo on the stage yet: build the normal stage shell for the AI turntable */
      var gl = st.querySelector('.dxs-glyph'); if (gl) gl.remove();
      st.classList.remove('dxs-none'); st.style.setProperty('--bg', '#0f2a23');
      var tg0 = st.querySelector('.dxs-tag');
      ['dxs-glow', 'dxs-rot', 'dxs-sheen', 'dxs-floor'].forEach(function (c) { var e = D.createElement('div'); e.className = c; st.insertBefore(e, tg0); });
    }
    st.querySelectorAll('.dxs-rot>img').forEach(function (im) { im.style.display = 'none'; });
    var cv = D.createElement('canvas'); cv.className = 'dxs-cv hj-ttcv'; cv.width = 570; cv.height = 501; cv.setAttribute('aria-label', id);
    st.querySelector('.dxs-rot').appendChild(cv);
    var tg = st.querySelector('.dxs-tag'); if (tg) { var l = D.documentElement.lang, X = TT[id].sw ? TTS : TTX; tg.innerHTML = '<i></i>' + (X[l] || X.en); }
    st.classList.add('hj-dk', 'hj-ttai');
    var src = TT[id].src, im = ttImg[src] || (ttImg[src] = new Image());
    im.addEventListener('load', ttTick); ttList.push({ st: st, cv: cv, im: im, src: src, b: TT[id].b, f: -1 }); ttTick();
  }
  var ttRaf = 0;
  function TT_SW(t) { var sc = t.st.closest('.dxs-scene'), id = sc && sc.dataset.id; return !!(id && TT[id] && TT[id].sw); }
  window.hjTT = function () { if (ttList.length) ttTick(); };
  function ttTick() {
    ttRaf = 0; var vh = innerHeight, wide = innerWidth >= 900;
    ttList = ttList.filter(function (t) { return t.st.isConnected; });
    ttList.forEach(function (t) {
      var sc = t.st.closest('.dxs-scene'), r = sc.getBoundingClientRect();
      if (!t.im.src && r.top < vh * 2.5 && r.bottom > -vh * 1.5) { t.im.decoding = 'async'; t.im.src = t.src; } /* load a pack only near its scene */
      if (!t.im.complete || !t.im.naturalWidth) return;
      if (r.bottom < -50 || r.top > vh + 50) return;
      var p; if (wide) p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));
      else { var q = t.st.getBoundingClientRect(); p = Math.min(1, Math.max(0, (vh - q.top) / (vh + q.height))); }
      if (sc.classList.contains('hj-on') && sc.closest('.hj-dg-det')) { var sp = performance.now() / 14000 + (sc._d || 0); p = TT_SW(t) ? (Math.sin(sp * 2 * Math.PI) + 1) / 2 : ((sp % 1) + 1) % 1; }
      var n = 40, f = Math.min(n - 1, Math.floor(p * n)); if (f === t.f) return; t.f = f;
      var fw = t.im.naturalWidth / 5, bh = t.im.naturalWidth / 2850 * 4008, fh = bh / 8, c = t.cv.getContext('2d');
      c.clearRect(0, 0, 570, 501); c.drawImage(t.im, (f % 5) * fw, t.b * bh + Math.floor(f / 5) * fh, fw, fh, 0, 0, 570, 501);
    });
  }
  addEventListener('scroll', function () { if (!ttRaf && ttList.length) ttRaf = requestAnimationFrame(ttTick); }, { passive: true });
  addEventListener('resize', function () { if (ttList.length) ttTick(); });
  function devStages() {
    var box = D.getElementById('dxs'); if (!box || box._hj) return; box._hj = 1;
    box.querySelectorAll('.dxs-stage').forEach(function (st) {
      if (st.querySelector('canvas')) { st.classList.add('hj-tt'); return; }
      var sc = st.closest('.dxs-scene'), id = sc && sc.dataset.id;
      if (id && TT[id]) { ttProbe(TT[id].src, function () { if (st.isConnected && !st.querySelector('canvas')) ttStage(st, id); }, function () { photoStage(st); }); return; }
      photoStage(st);
    });
  }
  function photoStage(st) {
      var imgs = st.querySelectorAll('.dxs-rot>img'); if (!imgs.length) return;
      imgs.forEach(function (im) {
        var m = (im.getAttribute('src') || '').match(/devx\/photos\/([a-z0-9-]+?)(?:-w)?\.webp/);
        if (m && (CUT[m[1]] || CUTA[m[1]])) {
          im.style.visibility = 'hidden';
          cutSrc(m[1], function (u) { if (u) { im.removeAttribute('srcset'); im.src = u; } im.style.visibility = ''; });
        }
        im.classList.add('cut');
      });
      st.classList.add('hj-dk');
  }
  new MutationObserver(function () { if (D.getElementById('dxs') && !D.getElementById('dxs')._hj) devStages(); }).observe(D.documentElement, { childList: true, subtree: true });


  /* «الأنسب لك» cards (#reco .rc): price number in red + pointer light */
  function recoPrice() {
    [].forEach.call(D.querySelectorAll('#reco .rc .price'), function (p) {
      if (p.querySelector('.hj-pr')) return;
      var t = p.textContent, m = t.match(/⁦[^⁩]*⁩|[\d][\d,.  ]*[\d](?:\s*[⃁⃃£€$])?|[⃁⃃£€$]\s*[\d][\d,.]*/);
      if (!m) return;
      var i = m.index, sp = D.createElement('span'); sp.className = 'hj-pr'; sp.textContent = m[0];
      p.textContent = ''; p.appendChild(D.createTextNode(t.slice(0, i))); p.appendChild(sp); p.appendChild(D.createTextNode(t.slice(i + m[0].length)));
    });
  }
  D.addEventListener('DOMContentLoaded', function () { var r = D.getElementById('reco'); if (r) new MutationObserver(function () { recoPrice(); }).observe(r, { childList: true, subtree: true, characterData: true }); recoPrice(); });
  D.addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest('#reco .rc'); if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty('--lx', (e.clientX - r.left) + 'px'); c.style.setProperty('--ly', (e.clientY - r.top) + 'px');
  }, { passive: true });

  /* step 05 «العلاج والمتابعة»: photo from Heba's session */
  function step5Ph() {
    var st = D.querySelectorAll('.steps .step')[4]; if (!st || st.querySelector('.st-ph')) return;
    var im = D.createElement('img'); im.className = 'st-ph'; im.alt = ''; im.loading = 'lazy'; im.src = 'assets/media/rebody/journey/hb_session.webp'; st.insertBefore(im, st.firstChild);
  }
  D.addEventListener('DOMContentLoaded', step5Ph); addEventListener('load', function () { step5Ph(); setTimeout(step5Ph, 1500); }); addEventListener('hashchange', function () { setTimeout(step5Ph, 400); });

  /* video cards: red glass play button in the centre */
  function playBtns() {
    [].forEach.call(D.querySelectorAll('.vwrap video, .vcard video'), function (v) {
      if (v._hjp) return; var w = v.closest('.vwrap') || v.parentElement; if (!w) return; v._hjp = 1;
      var b = D.createElement('button'); b.type = 'button'; b.className = 'hj-play'; b.setAttribute('aria-label', 'Play');
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.8v12.4a1 1 0 0 0 1.5.86l10.2-6.2a1 1 0 0 0 0-1.72L10 4.94a1 1 0 0 0-1.5.86z"/></svg>';
      b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); var p = v.play(); if (p && p.catch) p.catch(function () {}); });
      w.classList.add('hj-pw'); w.appendChild(b);
      v.removeAttribute('controls');
      v.addEventListener('click', function () { if (!v.hasAttribute('controls') && v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } });
      var on = function () { w.classList.add('hj-playing'); v.setAttribute('controls', ''); }, off = function () { w.classList.remove('hj-playing'); setTimeout(function () { if (v.paused) v.removeAttribute('controls'); }, 150); };
      v.addEventListener('play', on); v.addEventListener('playing', on); v.addEventListener('pause', off); v.addEventListener('ended', off);
    });
  }
  var pbT; new MutationObserver(function () { clearTimeout(pbT); pbT = setTimeout(playBtns, 150); }).observe(D.documentElement, { childList: true, subtree: true });
  addEventListener('load', function () { setTimeout(playBtns, 300); });

  /* photo strip (#reel1/#reel2): service name on each photo, bottom-right */
  var RL = {
    C01:['حقن التجاعيد','Anti-wrinkle injections'],C02:['فيلر الشفاه','Lip filler'],C03:['فيلر الشفاه','Lip filler'],C04:['فيلر الخدود','Cheek filler'],
    C05:['جلسة IPL للوجه','IPL photofacial'],C06:['الميكرونيدلنغ','Microneedling'],C07:['هايدرافيشل','HydraFacial'],C08:['إزالة الشعر بالليزر','Laser hair removal'],
    C09:['إزالة الشعر بالليزر','Laser hair removal'],C10:['استشارة تجميلية','Aesthetic consultation'],
    X6529111:['تبييض الأسنان','Teeth whitening'],X5355891:['قشور الأسنان','Veneers'],X5355899:['قشور الأسنان','Veneers'],X3845985:['التقويم الشفاف','Clear aligners'],
    X6502306:['زراعة الأسنان','Dental implants'],X5622041:['تنظيف الأسنان','Dental hygiene'],X3845624:['تجميل الأسنان','Cosmetic dentistry'],X4971503:['تجميل الأسنان','Cosmetic dentistry'],
    X6461076:['نحت الجسم','Body sculpting'],X7578797:['متابعة النتائج','Results follow-up'],X7659869:['استشارة طبية','Medical consultation'],X6629375:['حقن البلازما','PRP injections'],
    U00:['حقن التجاعيد','Anti-wrinkle injections'],U01:['فيلر الذقن','Chin filler'],U02:['خيوط الشد','Thread lift'],U03:['تخطيط العلاج','Treatment planning'],
    U04:['حقن التجاعيد','Anti-wrinkle injections'],U05:['الحقن التجميلية','Aesthetic injections'],U07:['فيلر الشفاه','Lip filler'],U09:['العناية بالحواجب','Brow treatment'],
    U10:['نضارة البشرة','Skin glow'],U11:['تنظيف البشرة العميق','Deep facial cleanse'],U12:['جلسة للوجه','Facial treatment'],U13:['العناية بالبشرة','Skin care'],
    U14:['ماسك الوجه','Facial mask'],U15:['العناية بالبشرة','Skin care'],U16:['جلسة للوجه','Facial treatment'],U18:['ماسك الوجه','Facial mask'],U19:['ماسك الوجه','Facial mask'],
    U21:['جلسة للوجه','Facial treatment'],U24:['العناية بمحيط العين','Eye-area care'],U31:['نحت الجسم','Body sculpting'],U32:['نحت الجسم','Body sculpting'],
    U36:['التصريف اللمفاوي','Lymphatic drainage'],U40:['نحت البطن','Tummy sculpting'],U42:['العناية بالجسم','Body care'],U47:['العناية بالجسم','Body care'],
    U48:['العناية بالقدمين','Foot care'],U49:['إزالة الشعر بالليزر','Laser hair removal'],U51:['علاج الشعر للرجال','Men’s hair care'],U53:['العناية بالشعر','Hair care'],
    U55:['العناية بالشعر','Hair care'],U56:['استشارة الشعر','Hair consultation'],U58:['علاج فروة الرأس','Scalp treatment'],U59:['الجراحة التجميلية','Cosmetic surgery'],
    U60:['فريقنا الطبي','Our medical team'],U61:['الجراحة التجميلية','Cosmetic surgery'],U62:['الجراحة التجميلية','Cosmetic surgery'],U63:['الجراحة التجميلية','Cosmetic surgery'],
    U64:['الجراحة التجميلية','Cosmetic surgery'],U65:['الرعاية بعد العملية','Aftercare'],U68:['الجراحة التجميلية','Cosmetic surgery'],U70:['استشارة تجميلية','Aesthetic consultation'],
    U72:['الاستشارة عن بُعد','Online consultation'],U74:['الفحص الطبي','Medical check-up'],U82:['التعقيم والسلامة','Safety & hygiene']
  };
  function reelLabels() {
    var tiles = D.querySelectorAll('#reel1 .rt, #reel2 .rt'); if (!tiles.length) return;
    var src = [window.RB_MEDIA, window.RB_STOCK], ar = D.documentElement.lang === 'ar', fr = D.documentElement.lang;
    [].forEach.call(tiles, function (t) {
      var img = t.querySelector('img'); if (!img) return;
      var alt = img.getAttribute('alt') || '', key = t.dataset.hjk;
      if (!key) { src.forEach(function (S) { if (!S || !S.img || key) return; Object.keys(S.img).forEach(function (k) { var v = S.img[k]; if (!key && v && v.en && alt.indexOf(v.en) === 0) key = k; }); }); if (key) t.dataset.hjk = key; }
      var L = key && RL[key]; var lb = t.querySelector('.hj-rtl');
      if (!L) { if (lb) lb.remove(); return; }
      if (!lb) { lb = D.createElement('span'); lb.className = 'hj-rtl'; (t.querySelector('.gc-img') || t).appendChild(lb); }
      lb.textContent = ar ? L[0] : L[1];
    });
  }
  var rlT; new MutationObserver(function () { clearTimeout(rlT); rlT = setTimeout(reelLabels, 120); }).observe(D.documentElement, { attributes: true, attributeFilter: ['lang'] });
  D.addEventListener('DOMContentLoaded', function () { ['reel1', 'reel2'].forEach(function (id) { var r = D.getElementById(id); if (r) new MutationObserver(function () { clearTimeout(rlT); rlT = setTimeout(reelLabels, 80); }).observe(r, { childList: true }); }); reelLabels(); });
  addEventListener('load', function () { setTimeout(reelLabels, 200); });

  /* «قصص عملائنا» videos: one sliding row of small cards; the playing one grows */
  function storiesRow() {
    var g = D.querySelector('#rbStories .vd-grid'); if (!g) return;
    g.classList.add('hj-vrow'); dragRow(g);
    [].forEach.call(g.querySelectorAll('video'), function (v) {
      if (v._hj) return; v._hj = 1;
      v.addEventListener('play', function () {
        [].forEach.call(g.querySelectorAll('video'), function (o) { if (o !== v && !o.paused) o.pause(); });
        var c = v.closest('.vd-card'); [].forEach.call(g.querySelectorAll('.vd-card.hj-big'), function (x) { if (x !== c) x.classList.remove('hj-big'); });
        c.classList.add('hj-big');
        setTimeout(function () { var r = c.getBoundingClientRect(), gr = g.getBoundingClientRect(); g.scrollBy({ left: (r.left + r.width / 2) - (gr.left + gr.width / 2), behavior: 'smooth' }); }, 380);
      });
      var shrink = function () { var c = v.closest('.vd-card'); setTimeout(function () { if (v.paused) c.classList.remove('hj-big'); }, 250); };
      v.addEventListener('pause', shrink); v.addEventListener('ended', shrink);
    });
  }
  var srT; new MutationObserver(function () { clearTimeout(srT); srT = setTimeout(storiesRow, 150); }).observe(D.documentElement, { childList: true, subtree: true });
  addEventListener('load', function () { setTimeout(storiesRow, 300); });

  /* owner 10 Dec: no «صورة توضيحية / فيديو توضيحي / صورة مرجعية» labels anywhere (his own photos come later) */
  var ILLUS = /^(صورة توضيحية|فيديو توضيحي|Illustrative (image|video|photo)|Image d’illustration|Vidéo d’illustration|Symbolbild|Symbolvideo)$/;
  function noIllus() {
    [].forEach.call(D.querySelectorAll('small, span, em, i, b, div.eyebrow'), function (e) {
      if (e.children.length === 0 && ILLUS.test((e.textContent || '').replace(/\u0640/g, '').replace(/\s+/g, ' ').trim())) e.classList.add('hj-noillus');
    });
  }
  var ni; new MutationObserver(function () { clearTimeout(ni); ni = setTimeout(noIllus, 120); }).observe(D.documentElement, { childList: true, subtree: true, characterData: true });
  D.addEventListener('DOMContentLoaded', noIllus); addEventListener('load', noIllus);

  /* Supplements + Rebody X rows: drag to scroll with the mouse */
  function dragRow(el) {
    if (!el || el._hjDrag) return; el._hjDrag = 1;
    var down = false, sx = 0, sl = 0, moved = 0;
    el.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button !== 0) return; down = true; moved = 0; sx = e.clientX; sl = el.scrollLeft; el.classList.add('hj-drag'); });
    addEventListener('pointermove', function (e) { if (!down) return; var d = e.clientX - sx; if (Math.abs(d) > 4) moved = 1; el.scrollLeft = sl - d; });
    addEventListener('pointerup', function () { if (!down) return; down = false; el.classList.remove('hj-drag'); });
    el.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
  }
  /* bundle photos: tag how many items so CSS can arrange them */
  function xFigs() { [].forEach.call(D.querySelectorAll('#xGrid .x-fig'), function (f) { f.setAttribute('data-n', Math.min(4, f.querySelectorAll('img').length)); }); }
  /* «لست متأكدًا…» line: to the left + a Call now button */
  function xHelp() {
    var n = D.querySelector('#xSec .px-note'); if (!n) return;
    n.classList.add('hj-help');
    var b = n.querySelector('.hj-call'), ar = D.documentElement.lang === 'ar';
    if (!b) { b = D.createElement('a'); b.className = 'btn btn-coral sm hj-call'; b.href = 'tel:920031511'; n.appendChild(b); }
    b.textContent = (ar ? 'اتصل الآن' : 'Call now') + ' ↗'; b.title = '920031511';
  }
  function rows() { dragRow(D.getElementById('pxGrid')); dragRow(D.getElementById('xGrid')); xFigs(); xHelp(); }
  addEventListener('load', function () { setTimeout(function () { ['pxGrid', 'xGrid'].forEach(function (id) { var g = D.getElementById(id); if (g) g.scrollLeft = 0; }); }, 400); });
  D.addEventListener('DOMContentLoaded', function () {
    rows();
    ['pxGrid', 'xGrid'].forEach(function (id) { var g = D.getElementById(id); if (g) new MutationObserver(function () { setTimeout(rows, 30); }).observe(g, { childList: true }); });
  });
  addEventListener('load', rows);
  new MutationObserver(function () { setTimeout(xHelp, 200); }).observe(D.documentElement, { attributes: true, attributeFilter: ['lang'] });

  /* my layout changes move sections: re-measure scroll animations so reveals fire at the right place */
  function stRefresh() { try { window.ScrollTrigger && ScrollTrigger.refresh(); } catch (e) {} }
  addEventListener('load', function () { setTimeout(stRefresh, 900); setTimeout(stRefresh, 2600); });

  /* Hero buttons stay aligned: block the old magnetic follow-the-mouse effect on them */
  D.addEventListener('pointermove', function (e) {
    var b = e.target && e.target.closest && e.target.closest('.hx .row .btn');
    if (b) { e.stopPropagation(); if (b.style.transform && b.style.transform !== 'translate(0px, 0px)' && window.gsap) gsap.to(b, { x: 0, y: 0, duration: .25, overwrite: true }); }
  }, true);

  /* Services row edge offsets: --hjS = distance from the start edge (title line), --hjE = other edge */
  function catsBleed() {
    var w = D.getElementById('catsWrap'); if (!w) return;
    var host = w.parentElement, r = host.getBoundingClientRect(), cs = getComputedStyle(host), vw = D.documentElement.clientWidth;
    if (!w.offsetParent || r.width < 200) { if (!catsBleed.ro && window.ResizeObserver) { catsBleed.ro = new ResizeObserver(function () { if (host.getBoundingClientRect().width >= 200) catsBleed(); }); catsBleed.ro.observe(host); } return; } /* hidden page: measure later */
    var left = r.left + parseFloat(cs.paddingLeft), right = vw - r.right + parseFloat(cs.paddingRight);
    var rt = D.documentElement.dir === 'rtl', st = rt ? right : left, en = rt ? left : right;
    var root = D.documentElement.style;
    st = Math.min(st, vw * .25); en = Math.min(en, vw * .25);
    root.setProperty('--hjS', Math.max(16, st) + 'px'); root.setProperty('--hjE', Math.max(0, en) + 'px'); root.setProperty('--hjVW', vw + 'px');
    setTimeout(function () { try { paint(); } catch (e) {} }, 50);
  }
  D.addEventListener('DOMContentLoaded', catsBleed); addEventListener('load', function () { catsBleed(); setTimeout(function () { catsBleed(); catsStart(); }, 300); });
  addEventListener('resize', function () { clearTimeout(catsBleed.t); catsBleed.t = setTimeout(catsBleed, 120); });
  new MutationObserver(function () { setTimeout(catsBleed, 300); }).observe(D.documentElement, { attributes: true, attributeFilter: ['dir'] });

  /* Guarantee band: the gold shield from the landing page instead of the small seal */
  var SHIELD = '<svg class="hjs-svg" viewBox="0 0 240 280" aria-hidden="true"><defs>' +
    '<linearGradient id="hjsGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF6C9"/><stop offset=".22" stop-color="#F3CF6B"/><stop offset=".48" stop-color="#B9822A"/><stop offset=".7" stop-color="#F6D77A"/><stop offset="1" stop-color="#8C5B14"/></linearGradient>' +
    '<linearGradient id="hjsRim" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7A4B0C"/><stop offset=".5" stop-color="#FBE6A2"/><stop offset="1" stop-color="#6E430A"/></linearGradient>' +
    '<radialGradient id="hjsCore" cx=".5" cy=".38" r=".7"><stop offset="0" stop-color="#1D7A69"/><stop offset=".6" stop-color="#0B4B41"/><stop offset="1" stop-color="#04201C"/></radialGradient>' +
    '<linearGradient id="hjsMark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF4C4"/><stop offset=".5" stop-color="#EFC662"/><stop offset="1" stop-color="#B07B22"/></linearGradient>' +
    '<clipPath id="hjsClip"><path d="M120 10 L222 46 V128 C222 196 178 244 120 270 C62 244 18 196 18 128 V46 Z"/></clipPath></defs>' +
    '<path class="hjs-body" d="M120 10 L222 46 V128 C222 196 178 244 120 270 C62 244 18 196 18 128 V46 Z"/>' +
    '<path class="hjs-rim" d="M120 10 L222 46 V128 C222 196 178 244 120 270 C62 244 18 196 18 128 V46 Z"/>' +
    '<path class="hjs-core" d="M120 30 L204 59 V128 C204 184 168 226 120 249 C72 226 36 184 36 128 V59 Z"/>' +
    '<path class="hjs-in" d="M120 40 L196 66 V128 C196 180 163 219 120 240 C77 219 44 180 44 128 V66 Z"/>' +
    '<path class="hjs-mark" d="M82 134 L110 162 L162 104"/>' +
    '<g class="hjs-stars"><path d="M120 66l3.4 7 7.6 1.1-5.5 5.3 1.3 7.6-6.8-3.6-6.8 3.6 1.3-7.6-5.5-5.3 7.6-1.1z"/><path d="M92 76l2.4 4.9 5.3.8-3.9 3.8.9 5.3-4.7-2.5-4.7 2.5.9-5.3-3.9-3.8 5.3-.8z" opacity=".8"/><path d="M148 76l2.4 4.9 5.3.8-3.9 3.8.9 5.3-4.7-2.5-4.7 2.5.9-5.3-3.9-3.8 5.3-.8z" opacity=".8"/></g>' +
    '<g clip-path="url(#hjsClip)"><rect class="hjs-shine" x="-120" y="-20" width="70" height="330" transform="skewX(-18)"/></g></svg>';
  function shield() {
    var s = D.querySelector('#guarantee .seal'); if (!s || s.classList.contains('hj-shield')) return;
    s.classList.add('hj-shield'); s.innerHTML = SHIELD;
  }
  D.addEventListener('DOMContentLoaded', shield); addEventListener('load', shield); setTimeout(shield, 1200);

  /* «اكتشف خدماتنا»: start at service 01 (right in Arabic) + a small slider beside the title that fills while browsing */
  function catsSlider() {
    var w = D.getElementById('catsWrap'), sec = w && w.closest('section'), head = sec && sec.querySelector('.sec-head');
    if (!w || !head) return;
    var sl = head.querySelector('.hj-sl');
    if (!sl) {
      sl = D.createElement('div'); sl.className = 'hj-sl';
      sl.innerHTML = '<div class="hj-tr" role="slider" aria-label="Services" tabindex="0"><i class="hj-fill"></i><i class="hj-knob"></i></div><span class="hj-n"><b>01</b> / <span>01</span></span>';
      head.appendChild(sl);
      var tr = sl.querySelector('.hj-tr');
      var seek = function (x) { var r = tr.getBoundingClientRect(), f = Math.max(0, Math.min(1, (x - r.left) / r.width)); if (rtl()) f = 1 - f; setP(f); };
      tr.addEventListener('pointerdown', function (e) { sl.classList.add('drag'); tr.setPointerCapture(e.pointerId); seek(e.clientX); });
      tr.addEventListener('pointermove', function (e) { if (sl.classList.contains('drag')) seek(e.clientX); });
      var up = function () { sl.classList.remove('drag'); }; tr.addEventListener('pointerup', up); tr.addEventListener('pointercancel', up);
      tr.addEventListener('keydown', function (e) { var n = cards().length || 1, d = (e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0) * (rtl() ? 1 : -1); if (d) { e.preventDefault(); setP(Math.max(0, Math.min(1, prog() + d / (n - 1 || 1)))); } });
      w.addEventListener('scroll', paint, { passive: true });
    }
    paint();
  }
  function rtl() { return D.documentElement.dir === 'rtl'; }
  function cards() { var c = D.getElementById('cats'); return c ? c.children : []; }
  function maxS() { var w = D.getElementById('catsWrap'); return w ? Math.max(1, w.scrollWidth - w.clientWidth) : 1; }
  function prog() { var w = D.getElementById('catsWrap'); if (!w) return 0; var p = w.scrollLeft / maxS(); return Math.max(0, Math.min(1, rtl() ? 1 - p : p)); }
  function setP(f) { var w = D.getElementById('catsWrap'); if (!w) return; var sb = w.style.scrollBehavior; w.style.scrollBehavior = 'auto'; w.scrollLeft = (rtl() ? 1 - f : f) * maxS(); w.style.scrollBehavior = sb; paint(); }
  function paint() {
    var sl = D.querySelector('#treatments .hj-sl'); if (!sl) return;
    var n = cards().length, p = prog(), i = Math.round(p * Math.max(0, n - 1)) + 1;
    sl.querySelector('.hj-fill').style.width = (p * 100) + '%';
    sl.querySelector('.hj-knob').style.left = (rtl() ? (1 - p) : p) * 100 + '%';
    sl.querySelector('.hj-n b').textContent = String(i).padStart(2, '0');
    sl.querySelector('.hj-n span').textContent = String(n).padStart(2, '0');
    sl.querySelector('.hj-tr').setAttribute('aria-valuenow', i);
  }
  function catsStart() { var w = D.getElementById('catsWrap'); if (!w) return; setP(0); }
  var cm; D.addEventListener('DOMContentLoaded', function () {
    var c = D.getElementById('cats'); if (!c) return;
    new MutationObserver(function () { clearTimeout(cm); cm = setTimeout(function () { catsSlider(); catsStart(); }, 80); }).observe(c, { childList: true });
    catsSlider(); setTimeout(function () { catsSlider(); catsStart(); }, 300);
  });
  addEventListener('load', function () { setTimeout(function () { catsSlider(); catsStart(); }, 200); });
  addEventListener('resize', function () { setTimeout(paint, 200); });
  new MutationObserver(function () { setTimeout(function () { catsSlider(); catsStart(); }, 400); }).observe(D.documentElement, { attributes: true, attributeFilter: ['dir'] });

  /* glass icon light follows the pointer */
  D.addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest('.ccard'); if (!c) return;
    var g = c.querySelector('.bigglass'); if (!g) return;
    var r = g.getBoundingClientRect();
    g.style.setProperty('--gx', Math.max(-20, Math.min(120, (e.clientX - r.left) / r.width * 100)) + '%');
    g.style.setProperty('--gy', Math.max(-20, Math.min(120, (e.clientY - r.top) / r.height * 100)) + '%');
  }, { passive: true });

  /* «ريبودي X» / "Rebody X": wrap the X so it shows in Savoye LET */
  var RX = /(Rebody|ريبودي)(\s*)X(?![A-Za-z])/;
  function wrapX(root) {
    var w = D.createTreeWalker(root || D.body, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
      var p = n.parentNode; if (!p || !RX.test(n.nodeValue)) return 2;
      if (p.closest && p.closest('script,style,textarea,input,select,option,title,.rbx')) return 2; return 1; } });
    var list = []; while (w.nextNode()) list.push(w.currentNode);
    list.forEach(function (n) {
      var m, frag = D.createDocumentFragment(), t = n.nodeValue, g = new RegExp(RX.source, 'g'), last = 0;
      while ((m = g.exec(t))) { var xi = m.index + m[0].length - 1; frag.appendChild(D.createTextNode(t.slice(last, xi))); var sp = D.createElement('span'); sp.className = 'rbx'; sp.textContent = 'X'; frag.appendChild(sp); last = xi + 1; }
      frag.appendChild(D.createTextNode(t.slice(last))); n.parentNode.replaceChild(frag, n);
    });
    (root || D.body).querySelectorAll('b,span,i,em,strong,small,sup').forEach(function (e) {
      if (e.classList.contains('rbx') || e.children.length || e.textContent.trim() !== 'X') return;
      for (var p = e.parentNode, k = 0; p && k < 4; p = p.parentNode, k++) if (p.textContent && /(Rebody|ريبودي)\s*X/.test(p.textContent.replace(/\s+/g, ' '))) { e.classList.add('rbx'); break; }
    });
  }
  var xt; new MutationObserver(function () { clearTimeout(xt); xt = setTimeout(function () { wrapX(); }, 60); }).observe(D.documentElement, { childList: true, subtree: true, characterData: true });
  D.addEventListener('DOMContentLoaded', function () { wrapX(); });
  window.rbWrapX = wrapX;
})();

/* Page banners as moving video (one packed file: 8 seamless 5 s loops, 5.6 s apart) + leadership card with photo and hand-written quote */
(function () {
  var D = document, SEG = { treatments: 0, results: 1, packages: 2, plan: 3, about: 4, journal: 5, expert: 6, clinic: 7, prime: 8, x: 9, cart: 10 }, LEN = 5, STEP = 5.6;
  var RM = matchMedia('(prefers-reduced-motion: reduce)');
  function page() { return (location.hash.slice(1) || 'home').split(/[-/?&]/)[0]; }
  function banner() {
    var box = D.getElementById('pgMedia'); if (!box || RM.matches) return;
    var p = page(), i = SEG[p], c = box.querySelector('.pm-c.pm0');
    var old = box.querySelector('video.hj-bv'); if (old && old.dataset.p === p) return;
    if (old) { var oh = old.parentElement; old.remove(); if (oh && oh.classList.contains('hj-pv')) oh.remove(); box.classList.remove('hj-pvon'); }
    if (!c && i != null && box.querySelector('.pm-p')) { c = D.createElement('div'); c.className = 'hj-pv'; box.appendChild(c); }
    if (i == null || !c) return;
    var s = i * STEP, v = D.createElement('video');
    v.className = 'hj-bv'; v.dataset.p = p; v.muted = true; v.defaultMuted = true; v.playsInline = true; v.autoplay = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.disablePictureInPicture = true;
    box.classList.add('hj-has'); /* start as video straight away: no still photo first */
    v.src = 'assets/media/banners.mp4#t=' + s;
    function chk() { if (v.currentTime >= s + LEN - 0.02 || v.currentTime < s - 0.2) v.currentTime = s; if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(chk); }
    var blobbed = 0;
    v.addEventListener('loadedmetadata', function () {
      /* a host without byte ranges can't seek: fetch the file once as a blob, then every segment is seekable */
      if (!blobbed && s > 0 && !(v.seekable.length && v.seekable.end(0) > s)) { blobbed = 1; (window.hjBV = window.hjBV || fetch('assets/media/banners.mp4').then(function (r) { return r.blob(); }).then(function (b) { return URL.createObjectURL(b); })).then(function (u) { v.src = u + '#t=' + s; }).catch(function () {}); return; }
      v.currentTime = s; v.play().catch(function () {}); if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(chk); else v.addEventListener('timeupdate', chk); });
    v.addEventListener('playing', function () { c.classList.add('hj-bvon'); if (c.classList.contains('hj-pv')) box.classList.add('hj-pvon'); }, { once: true });
    c.appendChild(v);
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { if (e[0].isIntersecting) v.play().catch(function () {}); else v.pause(); }).observe(c);
  }
  var LQ = { ar: 1 };
  function lead() {
    var b = D.querySelector('.abt-lead'); if (!b) return;
    if (!b.querySelector('.hj-ph')) {
      var info = b.firstElementChild; if (!info || info.classList.contains('abt-q')) return;
      var f = D.createElement('figure'); f.className = 'hj-ph';
      f.innerHTML = '<span class="hj-ph-m" aria-hidden="true">إ</span><img alt="" decoding="async">';
      var img = f.querySelector('img'); img.onload = function () { f.classList.add('has'); }; img.onerror = function () { img.remove(); };
      img.src = 'assets/team/ibrahim.webp';
      var w = D.createElement('div'); w.className = 'hj-who'; info.parentNode.insertBefore(w, info); w.appendChild(f); w.appendChild(info);
      b.classList.add('hj-lead');
    }
    var h3 = b.querySelector('h3'); var ph = b.querySelector('.hj-ph img'); if (ph && h3) ph.alt = h3.textContent;
    /* Nastaliq draws « » and . badly: set the quote marks in the site face */
    var q = b.querySelector('.abt-q'); if (q && !q.querySelector('.hj-gq') && /^[«“"]/.test(q.textContent)) {
      var tx = q.textContent, m = tx.match(/^([«“"])([\s\S]*?)([.!؟]?[»”"])$/);
      if (m) { q.textContent = ''; var a = D.createElement('span'); a.className = 'hj-gq'; a.textContent = m[1]; var z = D.createElement('span'); z.className = 'hj-gq'; z.textContent = m[3];
        q.appendChild(a); q.appendChild(D.createTextNode(m[2])); q.appendChild(z); }
    }
  }
  function run() { try { banner(); lead(); } catch (e) { console.error(e); } }
  var t; new MutationObserver(function () { if (t) return; t = setTimeout(function () { t = 0; try { run(); } catch (e) {} }, 200); }).observe(D.documentElement, { childList: true, subtree: true });
  addEventListener('hashchange', function () { setTimeout(run, 120); });
  D.addEventListener('DOMContentLoaded', run);
  /* hand-writing faces for the founder's quote (Ruqaa for Arabic, Caveat for Latin) */
  var l = D.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Caveat:wght@500;600&display=swap'; D.head.appendChild(l);
  /* Nastaliq is large: ask Google Fonts only for the letters of the quote */
  var NQ = '«أسسنا ريبودي ليكون لكل عميل فريق واحد يعرفه، وخطةٌ يستطيع الالتزام بها.»ـإ';
  var n = D.createElement('link'); n.rel = 'stylesheet'; n.href = 'https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@500&display=swap&text=' + encodeURIComponent(NQ); D.head.appendChild(n);
})();

/* No hard seams («مش عايز الخط الفاصل»): sections painted a different shade from the page fade in and out instead of starting on a line */
(function () {
  var D = document, busy = 0;
  function rgb(c) { var m = c.match(/[\d.]+/g); return m && m.length >= 3 ? m.slice(0, 3).join(',') : null; }
  function fade() {
    if (busy) return; busy = 1;
    try {
      var body = getComputedStyle(D.body).backgroundColor;
      var list = [].slice.call(D.querySelectorAll('main > section, main > div > section, body > footer, main > footer'));
      list.forEach(function (e) { if (e.dataset.hjf) { e.style.removeProperty('background-image'); e.style.removeProperty('background-color'); } });
      var col = list.map(function (e) { var c = getComputedStyle(e).backgroundColor; var a = (c.match(/[\d.]+/g) || [])[3]; return (c === body || a === '0') ? null : c; });
      list.forEach(function (e, i) {
        var c = col[i]; if (!c) { delete e.dataset.hjf; return; }
        if (getComputedStyle(e).backgroundImage !== 'none') return;
        var v = rgb(c), prev = e.previousElementSibling, next = e.nextElementSibling;
        var top = !(prev && list.indexOf(prev) > -1 && col[list.indexOf(prev)] === c), bot = e.tagName !== 'FOOTER' && !(next && list.indexOf(next) > -1 && col[list.indexOf(next)] === c);
        var f = 'min(160px, 18%)';
        e.style.setProperty('background-color', 'transparent', 'important');
        e.style.setProperty('background-image', 'linear-gradient(to bottom,' + (top ? 'rgba(' + v + ',0) 0,' + c + ' ' + f + ',' : c + ' 0,') + (bot ? c + ' calc(100% - ' + f + '),rgba(' + v + ',0) 100%' : c + ' 100%') + ')', 'important');
        e.dataset.hjf = 1;
      });
    } catch (x) { console.error(x); }
    busy = 0;
  }
  var t; function later() { if (t) return; t = setTimeout(function () { t = 0; try { fade(); } catch (e) {} }, 400); }
  new MutationObserver(later).observe(D.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'data-page'] });
  addEventListener('hashchange', later); D.addEventListener('DOMContentLoaded', later); addEventListener('load', later);
  new MutationObserver(function (m) { for (var i = 0; i < m.length; i++) if (m[i].target.tagName === 'MAIN' || m[i].target === D.body) return later(); }).observe(D.documentElement, { childList: true, subtree: true });
})();

/* Owner, 10 Dec: «رجع بنر الهوم زي ما كان» — drop the later "bigger home hero" rules so the hero is its earlier size with both buttons in view */
(function () {
  var RX = /\.hero\.hx|\.hx-grid|\.hx-media\.hx2|\.hx-copy/;
  function strip() {
    [].forEach.call(document.styleSheets, function (sh) {
      if (!/plan-x\.css/.test(sh.href || '')) return; var rs; try { rs = sh.cssRules; } catch (e) { return; }
      for (var i = rs.length - 1; i >= 0; i--) {
        var r = rs[i]; if (!r.cssRules || !/min-width:\s*1101px/.test(r.conditionText || r.media && r.media.mediaText || '')) continue;
        for (var j = r.cssRules.length - 1; j >= 0; j--) if (RX.test(r.cssRules[j].selectorText || '')) r.deleteRule(j);
        if (!r.cssRules.length) sh.deleteRule(i);
      }
    });
  }
  strip(); document.addEventListener('DOMContentLoaded', strip); addEventListener('load', strip);
  new MutationObserver(function (m) { for (var i = 0; i < m.length; i++) for (var k = 0; k < m[i].addedNodes.length; k++) { var n = m[i].addedNodes[k]; if (n.tagName === 'LINK' && /plan-x/.test(n.href)) n.addEventListener('load', strip); } }).observe(document.documentElement, { childList: true, subtree: true });
})();

/* Owner, 10 Dec: home hero pictures/videos run to the edge of the screen; nothing else gets bigger */
(function () {
  var D = document;
  function bleed() {
    var m = D.querySelector('.hero.hx .hx-media'), sec = m && m.closest('.hero.hx'), cp = sec && sec.querySelector('.hx-copy');
    if (!m) return;
    m.style.removeProperty('margin-left'); m.style.removeProperty('margin-right'); m.classList.remove('hj-bl', 'hj-br');
    if (!cp || innerWidth < 1101) return;
    var r = m.getBoundingClientRect(), c = cp.getBoundingClientRect(), s = sec.getBoundingClientRect();
    if (r.right > c.left + 4 && r.left < c.right - 4) return;           /* stacked: leave it */
    if (r.right <= c.left + 4) { var g = Math.round(r.left - s.left); if (g > 0) { m.style.setProperty('margin-left', -g + 'px', 'important'); m.style.setProperty('--hjg', g + 'px'); m.classList.add('hj-bl'); } }
    else { var g2 = Math.round(s.right - r.right); if (g2 > 0) { m.style.setProperty('margin-right', -g2 + 'px', 'important'); m.style.setProperty('--hjg', g2 + 'px'); m.classList.add('hj-br'); } }
  }
  var t; function q() { if (t) return; t = setTimeout(function () { t = 0; try { bleed(); } catch (e) {} }, 60); }
  addEventListener('resize', q); addEventListener('hashchange', q); addEventListener('load', q); D.addEventListener('DOMContentLoaded', q);
  new MutationObserver(function () { if (D.querySelector('.hero.hx .hx-media:not(.hj-bl):not(.hj-br)')) q(); }).observe(D.documentElement, { childList: true, subtree: true });
  q();
})();

/* Owner, 10 Dec: photos beside the «لماذا ريبودي» numbers (existing site photos, no new files) */
(function () {
  var D = document, P = ['assets/media/rebody/images/01-Botox/forehead-cosmetic-injection-800.webp', 'assets/media/rebody/images/08-HydraFacial/hydrofacial-session-800.webp', 'assets/media/v11/px-6461076-800.webp', 'assets/media/v11/px-7659869-800.webp'];
  function put() {
    D.querySelectorAll('.trust2 .tr-r.nums').forEach(function (n) {
      [].forEach.call(n.children, function (c, i) {
        if (c.querySelector('img.hj-sp') || !P[i]) return;
        var im = D.createElement('img'); im.className = 'hj-sp'; im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.src = P[i];
        c.classList.add('hj-sph'); c.insertBefore(im, c.firstChild);
      });
    });
  }
  var t; function q() { if (t) return; t = setTimeout(function () { t = 0; try { put(); } catch (e) {} }, 80); }
  new MutationObserver(function () { if (D.querySelector('.trust2 .tr-r.nums>div:not(.hj-sph)')) q(); }).observe(D.documentElement, { childList: true, subtree: true });
  addEventListener('hashchange', q); addEventListener('load', q); D.addEventListener('DOMContentLoaded', q); q();
  /* safety net: keep the photos even if the section is rebuilt late */
  setInterval(function () { if (D.querySelector('.trust2 .tr-r.nums>div:not(.hj-sph)')) { try { put(); } catch (e) {} } }, 1500);
})();

/* Owner, 10 Dec: add the 8 Rebody packages (9 Dec designs) to the «الباقات» section, as a slider */
(function () {
  var D = document, CARDS = 'assets/media/pk-new-cards.webp', POSTS = 'assets/media/pk-new-posts.webp';
  var G = [{ ar: 'نحت القوام', en: 'Body contouring', fr: 'Remodelage corporel', de: 'Körperformung' }, { ar: 'متابعة غذائية', en: 'Nutrition plan', fr: 'Suivi nutritionnel', de: 'Ernährungsbegleitung' }];
  function pl(n, one, many) { return n == 1 ? one : many; }
  function body(cp, vl, vf, lm, gf, nm, ar) {
    return [
      { ar: ar[0], en: cp + ' Cristal Pro fat-freezing sessions', fr: cp + ' séances Cristal Pro (cryolipolyse)', de: cp + ' Cristal-Pro-Sitzungen (Fettvereisung)' },
      { ar: ar[1], en: vl + ' Venus Legacy skin-tightening sessions', fr: vl + ' séances Venus Legacy (raffermissement)', de: vl + ' Venus-Legacy-Sitzungen (Hautstraffung)' },
      { ar: ar[2], en: vf + pl(vf, ' Venus session', ' Venus sessions') + (lm ? ' + ' + lm + pl(lm, ' lymphatic massage', ' lymphatic massages') : '') + ' free', fr: vf + pl(vf, ' séance Venus', ' séances Venus') + (lm ? ' + ' + lm + pl(lm, ' drainage lymphatique', ' drainages lymphatiques') : '') + pl(vf + lm, ' offerte', ' offerts'), de: vf + pl(vf, ' Venus-Sitzung', ' Venus-Sitzungen') + (lm ? ' + ' + lm + pl(lm, ' Lymphdrainage', ' Lymphdrainagen') : '') + ' gratis' },
      { ar: ar[3], en: gf + pl(gf, ' gift product', ' gift products') + ' + ' + nm + '-month nutrition follow-up', fr: gf + pl(gf, ' produit offert', ' produits offerts') + ' + suivi nutritionnel ' + nm + ' mois', de: gf + pl(gf, ' Geschenkprodukt', ' Geschenkprodukte') + ' + ' + nm + ' ' + pl(nm, 'Monat', 'Monate') + ' Ernährungsbegleitung' }
    ];
  }
  var SCAN = { ar: 'فحص أكيونيك وقياسات الجسم مجانًا', en: 'Free Accuniq scan + body measurements', fr: 'Analyse Accuniq + mensurations offertes', de: 'Gratis Accuniq-Analyse + Körpermaße' };
  var VIT = { ar: 'قياسات الجسم والعلامات الحيوية مجانًا', en: 'Free body measurements + vital signs', fr: 'Mensurations + signes vitaux offerts', de: 'Gratis Körpermaße + Vitalwerte' };
  var ACC = { ar: 'فحص أكيونيك مجانًا', en: 'Free Accuniq scan', fr: 'Analyse Accuniq offerte', de: 'Gratis Accuniq-Analyse' };
  function nut(m, prods, ar0, ar1) {
    return [
      { ar: ar0, en: m + (m == 2 ? ' months' : ' months') + ' with our nutrition experts', fr: m + ' mois avec nos experts en nutrition', de: m + ' Monate mit unseren Ernährungsexperten' },
      { ar: ar1, en: prods + pl(prods, ' Rebody product', ' Rebody products') + ' included', fr: prods + pl(prods, ' produit Rebody inclus', ' produits Rebody inclus'), de: prods + pl(prods, ' Rebody-Produkt inklusive', ' Rebody-Produkte inklusive') }
    ];
  }
  function tot(n, ar, kind) { return kind ? { ar: ar, en: n + '-month follow-up', fr: 'Suivi ' + n + ' mois', de: n + ' Monate Begleitung' } : { ar: ar, en: n + ' sessions', fr: n + ' séances', de: n + ' Sitzungen' }; }
  function nm(ar, en, fr, de) { return { ar: ar, en: en, fr: fr, de: de }; }
  var PK = [
    { g: 0, n: nm('باقة VIP', 'VIP Package', 'Forfait VIP', 'VIP-Paket'), p: '8,999', o: '18,120', off: '50%', t: tot(27, '27 جلسة'), li: body(9, 9, 7, 2, 9, 9, ['9 جلسات كريستال برو لتجميد الدهون', '9 جلسات فينوس ليجاسي لشد الجلد', '7 جلسات فينوس و2 مساج لمفاوي مجانًا', '9 منتجات هدية ومتابعة تغذية 9 شهور']) },
    { g: 0, n: nm('الباقة الماسية', 'Diamond Package', 'Forfait Diamant', 'Diamant-Paket'), p: '6,999', o: '11,900', off: '41%', t: tot(18, '18 جلسة'), li: body(6, 6, 5, 1, 5, 6, ['6 جلسات كريستال برو لتجميد الدهون', '6 جلسات فينوس ليجاسي لشد الجلد', '5 جلسات فينوس ومساج لمفاوي مجانًا', '5 منتجات هدية ومتابعة تغذية 6 شهور']) },
    { g: 0, n: nm('باقة البلاتينيوم', 'Platinum Package', 'Forfait Platine', 'Platin-Paket'), p: '3,999', o: '6,840', off: '42%', t: tot(10, '10 جلسات'), li: body(4, 4, 2, 0, 3, 3, ['4 جلسات كريستال برو لتجميد الدهون', '4 جلسات فينوس ليجاسي لشد الجلد', 'جلستا فينوس مجانًا', '3 منتجات هدية ومتابعة تغذية 3 شهور']) },
    { g: 0, n: nm('باقة البداية', 'Start Package', 'Forfait Découverte', 'Start-Paket'), p: '2,027', o: '3,280', off: '38%', t: tot(5, '5 جلسات'), li: body(2, 2, 1, 0, 1, 2, ['جلستا كريستال برو لتجميد الدهون', 'جلستا فينوس ليجاسي لشد الجلد', 'جلسة فينوس مجانًا', 'منتج هدية ومتابعة تغذية شهرين']) },
    { g: 1, n: nm('تغذية سنة كاملة', '12-Month Nutrition', 'Nutrition 12 mois', 'Ernährung 12 Monate'), p: '3,999', o: '10,200', off: '61%', t: tot(12, 'متابعة 12 شهر', 1), li: nut(12, 12, '12 شهر متابعة مع خبراء التغذية', '12 منتج ريبودي ضمن الباقة').concat([nm('جلسة كريستال برو و3 جلسات فينوس ليجاسي', '1 Cristal Pro + 3 Venus Legacy sessions', '1 séance Cristal Pro + 3 Venus Legacy', '1 Cristal-Pro- + 3 Venus-Legacy-Sitzungen'), SCAN]) },
    { g: 1, n: nm('تغذية 8 شهور', '8-Month Nutrition', 'Nutrition 8 mois', 'Ernährung 8 Monate'), p: '2,499', o: '7,800', off: '68%', t: tot(8, 'متابعة 8 شهور', 1), li: nut(8, 12, '8 شهور متابعة مع خبراء التغذية', '12 منتج ريبودي ضمن الباقة').concat([nm('جلستا فينوس ليجاسي', '2 Venus Legacy sessions', '2 séances Venus Legacy', '2 Venus-Legacy-Sitzungen'), SCAN]) },
    { g: 1, n: nm('تغذية 6 شهور', '6-Month Nutrition', 'Nutrition 6 mois', 'Ernährung 6 Monate'), p: '1,499', o: '4,600', off: '67%', t: tot(6, 'متابعة 6 شهور', 1), li: nut(6, 8, '6 شهور متابعة مع خبراء التغذية', '8 منتجات ريبودي ضمن الباقة').concat([ACC, VIT]) },
    { g: 1, n: nm('تغذية شهرين', '2-Month Nutrition', 'Nutrition 2 mois', 'Ernährung 2 Monate'), p: '499', o: '1,300', off: '62%', t: tot(2, 'متابعة شهرين', 1), li: nut(2, 2, 'شهران متابعة مع خبراء التغذية', 'منتجان من ريبودي ضمن الباقة').concat([ACC, VIT]) }
  ];
  var UI = { book: nm('احجز موعد الباقة', 'Book this package', 'Réserver ce forfait', 'Dieses Paket buchen'), det: nm('التفاصيل', 'Details', 'Détails', 'Details') };
  function off(x, L) { return L === 'ar' ? 'خصم ' + x : L === 'en' ? x + ' off' : '−' + x.replace('%', ' %'); }
  var sheets = {};
  function sheet(u) { return sheets[u] || (sheets[u] = new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = u; })); }
  var cut = {};
  function cell(u, k, cw, ch) {
    var key = u + k; if (cut[key]) return cut[key];
    return cut[key] = sheet(u).then(function (im) {
      var c = D.createElement('canvas'); c.width = cw; c.height = ch;
      c.getContext('2d').drawImage(im, (k % 4) * cw, Math.floor(k / 4) * ch, cw, ch, 0, 0, cw, ch);
      return new Promise(function (ok) { c.toBlob(function (b) { ok(URL.createObjectURL(b)); }, 'image/webp', 0.9); });
    });
  }
  function lg() { var l = (D.documentElement.lang || 'ar').slice(0, 2); return /^(ar|en|fr|de)$/.test(l) ? l : 'en'; }
  function open(k) {
    var o = D.createElement('div'); o.className = 'hj-pkv'; o.innerHTML = '<div class="hj-pkv-in"><button class="hj-pkv-x" type="button" aria-label="close">×</button><img alt=""></div>';
    o.onclick = function (ev) { if (ev.target === o || ev.target.classList.contains('hj-pkv-x')) o.remove(); };
    D.addEventListener('keydown', function esc2(ev) { if (ev.key === 'Escape') { o.remove(); D.removeEventListener('keydown', esc2); } });
    D.body.appendChild(o);
    cell(POSTS, k, 720, 960).then(function (u) { o.querySelector('img').src = u; });
  }
  /* 10 Dec (owner: «ثبت الزراير فى كله»): register the 8 packages in the site's own data (window.REBODY.packages),
     so app.js draws them exactly like the 3 original cards — same buttons, real «أضف للسلة» cart, booking list. */
  var IDS = ['hj_vip', 'hj_diamond', 'hj_platinum', 'hj_start', 'hj_nut12', 'hj_nut8', 'hj_nut6', 'hj_nut2'];
  function num(x) { return +String(x).replace(/,/g, ''); }
  function prices(sar) { var g = Math.round(sar / 5); return { SAR: sar, GBP: g, EUR: Math.round(g * 1.154 / 5) * 5, AED: Math.round(sar * 0.98 / 5) * 5 }; }
  var OLD = {};
  (function register() {
    var C = window.REBODY, T = window.I18N; if (!C || !C.packages || !T) return;
    if (C.packages.some(function (p) { return p.id === 'hj_vip'; })) return;
    var TAG = ['hjpk_tag_body', 'hjpk_tag_nut'];
    ['ar', 'en', 'fr', 'de'].forEach(function (L) {
      var d = T[L] || (T[L] = {});
      d[TAG[0]] = G[0][L]; d[TAG[1]] = G[1][L];
      PK.forEach(function (x, k) {
        var id = IDS[k]; d['pk_' + id] = x.n[L]; d['pkt_' + id] = x.t[L];
        d['pkd_' + id] = x.li[0][L] + ' · ' + x.li[1][L];
        x.li.forEach(function (l, i) { d['hjpk_' + id + '_' + i] = l[L]; });
      });
    });
    PK.forEach(function (x, k) {
      var id = IDS[k]; OLD[id] = prices(num(x.o));
      C.packages.push({ id: id, tag: TAG[x.g], price: prices(num(x.p)), items: x.li.map(function (l, i) { return 'hjpk_' + id + '_' + i; }), hj: k });
    });
  })();
  function kOf(id) { return IDS.indexOf(id); }
  function fixCard(c) {
    var b = c.querySelector('[data-shop^="k:hj_"]'); if (!b) return;
    var id = b.dataset.shop.slice(2), k = kOf(id); if (k < 0) return;
    var sig = lg() + '|' + (c.querySelector('.pp') || {}).textContent; if (c.dataset.hjfx === sig) return; c.dataset.hjfx = sig;
    c.classList.add('hj-pkn'); var x = PK[k];
    var im = c.querySelector('.gc-img');
    if (im) { im.classList.remove('ph'); im.innerHTML = '<img alt="" width="800" height="334" decoding="async">'; cell(CARDS, k, 800, 334).then(function (u) { var i = im.querySelector('img'); if (i) i.src = u; }).catch(function () {}); }
    var meta = c.querySelector('.pk-meta'); if (meta) [].forEach.call(meta.querySelectorAll('span'), function (s) { if (/^0\s/.test(s.textContent.trim())) s.remove(); });
    var pp = c.querySelector('.pp'), mo = c.querySelector('.mo');
    if (pp) {
      var old = c.querySelector('.hj-pko'); if (old) old.remove();
      var L = lg(), off = L === 'ar' ? 'خصم ' + x.off : L === 'en' ? x.off + ' off' : '−' + x.off.replace('%', ' %');
      var cur = curNow(), o = OLD[id][cur] || OLD[id].GBP;
      var txt = pp.textContent, numTxt = (txt.match(/[\d.,\s ]*\d/) || [''])[0].trim();
      var fmt = txt.replace(numTxt, new Intl.NumberFormat(cur === 'EUR' ? 'de-DE' : 'en-GB').format(o));
      var e = D.createElement('div'); e.className = 'mo hj-pko'; e.innerHTML = '<s></s><b></b>'; e.firstChild.textContent = fmt; e.lastChild.textContent = off;
      (mo || pp).insertAdjacentElement('afterend', e);
    }
  }
  function curNow() {
    var dc = D.documentElement.dataset.cur; if (/^(SAR|GBP|EUR|AED)$/.test(dc || '')) return dc;
    var pp = D.querySelector('#pks .pcard .pp'); var t = pp ? pp.textContent : '';
    return /⃁|SAR|ر\.س/.test(t) ? 'SAR' : /€/.test(t) ? 'EUR' : /⃃|AED|د\.إ/.test(t) ? 'AED' : 'GBP'; }
  function fixCart() {
    D.querySelectorAll('.crow[data-k^="k:hj_"]').forEach(function (r) {
      var id = r.dataset.k.slice(2), k = kOf(id); if (k < 0 || r.dataset.hjfx === lg()) return; r.dataset.hjfx = lg();
      var sm = r.querySelector('.crow-t small'); if (sm) sm.textContent = PK[k].t[lg()];
      var ci = r.querySelector('.crow-i'); if (ci) { ci.innerHTML = '<img alt="" style="width:100%;height:100%;object-fit:cover">'; cell(CARDS, k, 800, 334).then(function (u) { var i = ci.querySelector('img'); if (i) i.src = u; }).catch(function () {}); }
    });
  }
  /* «التفاصيل» and the card photo open our full package design instead of the generic window */
  D.addEventListener('click', function (ev) {
    var t = ev.target; if (!t.closest) return;
    var card = t.closest('#pks .pcard'); if (!card) return;
    var b = card.querySelector('[data-shop^="k:hj_"]'); if (!b) return;
    if (!t.closest('[data-pkd],.gc-img')) return;
    ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
    open(kOf(b.dataset.shop.slice(2)));
  }, true);
  function put() {
    var box = D.getElementById('pks');
    if (box) { box.classList.remove('hj-pkslide'); box.classList.add('hj-pkgrid'); box.querySelectorAll('.pcard').forEach(fixCard); var ar = box.closest('.sec') && box.closest('.sec').querySelector('.hj-pkar'); if (ar) ar.remove(); }
    fixCart();
  }
  var t; function q() { if (t) return; t = setTimeout(function () { t = 0; try { put(); } catch (e) {} }, 60); }
  new MutationObserver(function () {
    var b = D.getElementById('pks');
    if ((b && (!b.classList.contains('hj-pkgrid') || b.querySelector('.pcard:not([data-hjfx]) [data-shop^="k:hj_"]'))) || D.querySelector('.crow[data-k^="k:hj_"]:not([data-hjfx])')) q();
  }).observe(D.documentElement, { childList: true, subtree: true });
  addEventListener('hashchange', q); D.addEventListener('DOMContentLoaded', q); q();
})();

/* Owner, 10 Dec: «لماذا ريبودي» note on ONE line (font shrinks just enough to fit) */
(function () {
  var D = document;
  function fit() {
    D.querySelectorAll('.trust2 .tr-l>p').forEach(function (p) {
      p.style.removeProperty('font-size'); p.classList.remove('hj-1l');
      if (p.dataset.hjtx !== p.textContent) p.dataset.hjtx = p.textContent;
      if (innerWidth < 700 || D.documentElement.dir !== 'rtl') return;
      p.classList.add('hj-1l'); var f = parseFloat(getComputedStyle(p).fontSize), W = p.clientWidth;
      for (var i = 0; i < 40 && p.scrollWidth > W + 1 && f > 11; i++) { f -= 0.25; p.style.setProperty('font-size', f + 'px', 'important'); }
    });
    /* number captions: one line each, same size in all four squares */
    var ss = [].slice.call(D.querySelectorAll('.trust2 .tr-r.nums>div>span')); if (!ss.length) return;
    ss.forEach(function (s) { s.style.removeProperty('font-size'); });
    if (innerWidth < 700 || D.documentElement.dir !== 'rtl') return;
    var f2 = parseFloat(getComputedStyle(ss[0]).fontSize);
    for (var j = 0; j < 40 && f2 > 10.5 && ss.some(function (s) { return s.scrollWidth > s.clientWidth + 1; }); j++) { f2 -= 0.25; ss.forEach(function (s) { s.style.setProperty('font-size', f2 + 'px', 'important'); }); }
  }
  var t = 0; function q() { if (t) return; t = setTimeout(function () { t = 0; try { fit(); } catch (e) {} }, 120); }
  addEventListener('resize', q); addEventListener('hashchange', q); addEventListener('load', q); D.addEventListener('DOMContentLoaded', q);
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(q);
  new MutationObserver(q).observe(D.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
  new MutationObserver(function () { var p = D.querySelector('.trust2 .tr-l>p'); if (p && p.dataset.hjtx !== p.textContent) q(); else if (D.querySelector('.trust2 .tr-r.nums>div.hj-sph>span:not([style])')) q(); }).observe(D.documentElement, { childList: true, subtree: true });
  q();
})();

/* owner, 10 Dec: «مناطق» not «منطقة» in the trust caption (n5) */
(function () {
  var D = document;
  function fix() {
    D.querySelectorAll('[data-i="n5"]').forEach(function (e) {
      if (e.textContent.indexOf('منطقة في الوجه') === 0) e.textContent = e.textContent.replace('منطقة في الوجه', 'مناطق في الوجه');
    });
  }
  new MutationObserver(fix).observe(D.documentElement, { childList: true, subtree: true, characterData: true });
  fix();
})();

/* owner, 10 Dec: Rebody X banner title + sub-line each on one line — shrink only if a long language needs it */
(function () {
  var D = document;
  function fit() {
    D.querySelectorAll('.x-hero.plx-x>div:first-child>:is(h2,p)').forEach(function (e) {
      e.style.removeProperty('font-size'); e.dataset.hjtx = e.textContent + '|' + innerWidth;
      if (innerWidth < 901) return;
      var f = parseFloat(getComputedStyle(e).fontSize), min = e.tagName === 'H2' ? 22 : 12;
      for (var i = 0; i < 60 && e.scrollWidth > e.clientWidth + 1 && f > min; i++) { f -= 0.5; e.style.setProperty('font-size', f + 'px', 'important'); }
    });
  }
  var t = 0; function q() { if (t) return; t = setTimeout(function () { t = 0; try { fit(); } catch (e) {} }, 150); }
  addEventListener('resize', q); addEventListener('hashchange', q); addEventListener('load', q);
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(q);
  new MutationObserver(function () { var e = D.querySelector('.x-hero.plx-x>div:first-child>h2'); if (e && e.dataset.hjtx !== e.textContent + '|' + innerWidth) q(); }).observe(D.documentElement, { childList: true, subtree: true, characterData: true });
  q();
})();

/* owner, 10 Dec: nicer «ادعُ صديقة» + «أهدِ الثقة» duo — refer card = coupon ticket with 3 steps; gift card = photo side + text side (nothing on the face) */
(function () {
  var D = document;
  var TX = {
    ar: { reb: 'برنامج الإحالة', st: ['شاركي رابطك', 'تحجز صديقتك أول علاج', 'خصم لكِ ولها'], off: 'خصم', both: 'لكِ ولصديقتك', geb: 'بطاقات الهدايا', soon: 'قريبًا' },
    en: { reb: 'Referral', st: ['Share your link', 'Your friend books a first treatment', 'You both save'], off: 'Save', both: 'for you & your friend', geb: 'Gift cards', soon: 'Soon' },
    fr: { reb: 'Parrainage', st: ['Partagez votre lien', 'Votre amie réserve un premier soin', 'Remise pour vous deux'], off: 'Remise', both: 'pour vous et votre amie', geb: 'Cartes cadeaux', soon: 'Bientôt' },
    de: { reb: 'Empfehlung', st: ['Link teilen', 'Ihre Freundin bucht eine erste Behandlung', 'Rabatt für Sie beide'], off: 'Rabatt', both: 'für Sie & Ihre Freundin', geb: 'Geschenkkarten', soon: 'Bald' }
  };
  var SYM = { SAR: '⃁', GBP: '£', EUR: '€', AED: 'د.إ' };
  var GIFT = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/></svg>';
  var LINK = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>';
  function lg() { var l = (D.documentElement.lang || 'ar').slice(0, 2); return TX[l] ? l : 'en'; }
  function amount() {
    var t = (D.getElementById('refTxt') || {}).textContent || '', m = t.match(/\d[\d.,  ]*\d|\d/g);
    var n = m ? m[m.length - 1].replace(/[  ]/g, '') : '';
    var c = D.documentElement.dataset.cur || (/€/.test(t) ? 'EUR' : /£/.test(t) ? 'GBP' : /⃁/.test(t) ? 'SAR' : 'AED');
    return { n: n, s: SYM[c] || '' };
  }
  function build(duo) {
    var L = lg(), T = TX[L], a = amount(), sig = L + '|' + a.s + a.n;
    if (duo.dataset.hjd === sig) return; duo.dataset.hjd = sig; duo.classList.add('hj-duo'); duo.style.setProperty('--hjpage', getComputedStyle(D.body).backgroundColor);
    var r = duo.querySelector('.refer'), g = duo.querySelector('.gift');
    if (r) {
      var main = r.querySelector('.hj-rm');
      if (!main) {
        main = D.createElement('div'); main.className = 'hj-rm';
        [].slice.call(r.children).forEach(function (c) { main.appendChild(c); });
        r.appendChild(main);
        var stub = D.createElement('div'); stub.className = 'hj-stub'; r.appendChild(stub);
        var eb = D.createElement('span'); eb.className = 'hj-eb'; main.insertBefore(eb, main.firstChild);
        var ol = D.createElement('ol'); ol.className = 'hj-steps'; var btn = main.querySelector('#refBtn,.btn'); main.insertBefore(ol, btn);
      }
      main.querySelector('.hj-eb').innerHTML = LINK + '<b></b>'; main.querySelector('.hj-eb b').textContent = T.reb;
      var ol2 = main.querySelector('.hj-steps'); ol2.innerHTML = T.st.map(function (x, i) { return '<li><i>' + (i + 1) + '</i><span></span></li>'; }).join('');
      [].forEach.call(ol2.querySelectorAll('span'), function (sp, i) { sp.textContent = T.st[i]; });
      var st = r.querySelector('.hj-stub'); st.innerHTML = '<small></small><strong><em></em><b></b></strong><span></span>';
      st.querySelector('small').textContent = T.off; st.querySelector('em').textContent = a.s; st.querySelector('strong b').textContent = a.n; st.querySelector('span').textContent = T.both;
    }
    if (g) {
      var img = g.querySelector(':scope>img');
      if (img) { var ph = D.createElement('div'); ph.className = 'hj-gph'; g.insertBefore(ph, g.firstChild); ph.appendChild(img); }
      var inn = g.querySelector('.in'); if (inn) {
        var e2 = inn.querySelector('.hj-eb'); if (!e2) { e2 = D.createElement('span'); e2.className = 'hj-eb'; inn.insertBefore(e2, inn.firstChild); }
        e2.innerHTML = GIFT + '<b></b>'; e2.querySelector('b').textContent = T.geb;
      }
    }
  }
  function run() { D.querySelectorAll('.duo').forEach(function (d) { try { build(d); } catch (e) {} }); }
  var t = 0; function q() { if (t) return; t = setTimeout(function () { t = 0; run(); }, 120); }
  new MutationObserver(function () {
    var d = D.querySelector('.duo'); if (!d) return;
    var a = amount(); if (d.dataset.hjd !== lg() + '|' + a.s + a.n || !d.querySelector('.hj-stub')) q();
  }).observe(D.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['lang', 'data-cur', 'data-theme'] });
  new MutationObserver(function () { D.querySelectorAll('.duo.hj-duo').forEach(function (d) { d.style.setProperty('--hjpage', getComputedStyle(D.body).backgroundColor); }); }).observe(D.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  addEventListener('hashchange', q); D.addEventListener('DOMContentLoaded', q); q();
})();

/* owner, 10 Dec: «زورونا في لندن» → Al-Ahsa clinic (this section only; footer/contact untouched) */
(function () {
  var D = document;
  var TX = {
    ar: { t: 'زورونا في الأحساء', n: 'ريبودي الأحساء', b: 'المملكة العربية السعودية', a: 'الأحساء، طريق الملك عبدالله، بجوار لولو', h: [['السبت إلى الخميس', '\u206610:00–23:00\u2069'], ['الجمعة', 'مغلق']], ph: 'اتصال وواتساب' },
    en: { t: 'Visit us in Al-Ahsa', n: 'Rebody Al-Ahsa', b: 'Saudi Arabia', a: 'Al-Ahsa, King Abdullah Road, next to LuLu', h: [['Saturday – Thursday', '10:00–23:00'], ['Friday', 'Closed']], ph: 'Call & WhatsApp' },
    fr: { t: 'Rendez-nous visite à Al-Ahsa', n: 'Rebody Al-Ahsa', b: 'Arabie saoudite', a: 'Al-Ahsa, King Abdullah Road, à côté de LuLu', h: [['Samedi – jeudi', '10h00–23h00'], ['Vendredi', 'Fermé']], ph: 'Appel & WhatsApp' },
    de: { t: 'Besuchen Sie uns in Al-Ahsa', n: 'Rebody Al-Ahsa', b: 'Saudi-Arabien', a: 'Al-Ahsa, King Abdullah Road, neben LuLu', h: [['Samstag – Donnerstag', '10:00–23:00'], ['Freitag', 'Geschlossen']], ph: 'Anruf & WhatsApp' }
  };
  var MAP = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Rebody Clinic, King Abdullah Road, Al-Ahsa');
  function lg() { var l = (D.documentElement.lang || 'ar').slice(0, 2); return TX[l] ? l : 'en'; }
  function run() {
    var c = D.querySelector('#clinic .clinic'); if (!c) return;
    var L = lg(), T = TX[L]; if (c.dataset.hja === L && c.querySelector('#cAddr').textContent === T.a) return;
    var h2 = D.querySelector('#clinic [data-i="loc_title"]'); if (h2 && h2.textContent !== T.t) h2.textContent = T.t;
    var b = c.querySelector('.badge'); if (b) { b.textContent = T.b; b.classList.remove('soon'); b.classList.add('hj-cb'); }
    var n = c.querySelector('.cinfo h3'); if (n) n.textContent = T.n;
    var a = c.querySelector('#cAddr'); if (a) a.textContent = T.a;
    var tb = c.querySelector('#hrs tbody') || c.querySelector('#hrs'); if (tb) { tb.innerHTML = T.h.map(function () { return '<tr><td></td><td></td></tr>'; }).join(''); [].forEach.call(tb.querySelectorAll('tr'), function (r, i) { r.cells[0].textContent = T.h[i][0]; r.cells[1].textContent = T.h[i][1]; }); }
    var ph = c.querySelector('.hj-cph'); if (!ph) { ph = D.createElement('p'); ph.className = 'hj-cph'; var h6 = c.querySelector('.cinfo h6'); (h6 || a).parentNode.insertBefore(ph, h6 || a.nextSibling); }
    ph.innerHTML = '<span></span><a href="tel:920031511" dir="ltr">920031511</a>'; ph.firstChild.textContent = T.ph;
    var dir = c.querySelector('[data-i="directions"]');
    if (dir && dir.tagName !== 'A') { var l = D.createElement('a'); l.className = dir.className; l.setAttribute('data-i', 'directions'); l.textContent = dir.textContent; l.href = MAP; l.target = '_blank'; l.rel = 'noopener'; dir.replaceWith(l); }
    c.dataset.hja = L;
  }
  var t = 0; function q() { if (t) return; t = setTimeout(function () { t = 0; try { run(); } catch (e) {} }, 100); }
  new MutationObserver(function () { var c = D.querySelector('#clinic .clinic'); if (c && (c.dataset.hja !== lg() || !c.querySelector('.hj-cph') || /لندن|London|Londres/.test(c.textContent + ((D.querySelector('#clinic [data-i="loc_title"]') || {}).textContent || '')))) q(); }).observe(D.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['lang'] });
  addEventListener('hashchange', q); D.addEventListener('DOMContentLoaded', q); q();
})();

/* owner, 10 Dec: account dashboard tab bar (.pp-nav) stays pinned under the header while scrolling down */
(function () {
  var D = document, raf = 0;
  function upd() {
    raf = 0;
    var nv = D.querySelector('.pp-nav'); if (!nv || !nv.offsetParent && !nv.classList.contains('hj-fix')) return;
    var sp = nv.previousElementSibling && nv.previousElementSibling.classList.contains('hj-ppsp') ? nv.previousElementSibling : null;
    if (!sp) { sp = D.createElement('div'); sp.className = 'hj-ppsp'; sp.style.display = 'none'; nv.parentNode.insertBefore(sp, nv); }
    var fixed = nv.classList.contains('hj-fix');
    var ref = fixed ? sp : nv, r = ref.getBoundingClientRect();
    var hdr = D.querySelector('.hdr'), hb = hdr ? Math.max(0, hdr.getBoundingClientRect().bottom) : 0;
    var top = hb + 10, box = nv.closest('.ppx') || nv.parentNode, bb = box.getBoundingClientRect().bottom;
    var h = fixed ? sp.offsetHeight : nv.offsetHeight;
    if (r.top < top && bb > top + h + 40) {
      if (!fixed) { sp.style.display = 'block'; sp.style.height = h + 'px'; var cs = getComputedStyle(nv); sp.style.marginTop = cs.marginTop; sp.style.marginBottom = cs.marginBottom; sp.style.gridColumn = cs.gridColumn; nv.classList.add('hj-fix'); }
      var rr = sp.getBoundingClientRect();
      nv.style.setProperty('top', top + 'px', 'important'); nv.style.setProperty('left', rr.left + 'px', 'important'); nv.style.setProperty('width', rr.width + 'px', 'important');
    } else if (fixed) {
      nv.classList.remove('hj-fix'); sp.style.display = 'none'; ['top', 'left', 'width'].forEach(function (k) { nv.style.removeProperty(k); });
    }
  }
  function q() { if (!raf) raf = requestAnimationFrame(upd); }
  addEventListener('scroll', q, { passive: true }); addEventListener('resize', q); addEventListener('hashchange', q);
  new MutationObserver(function () { if (D.querySelector('.pp-nav')) q(); }).observe(D.documentElement, { childList: true, subtree: true });
  setInterval(function () { if (D.querySelector('.pp-nav')) upd(); }, 400);
})();

/* owner, 10 Dec: technology hero — devices as HOLOGRAMS in clear glass boxes, two rows moving in opposite directions
   along circular arcs behind the text; a box fades to 10% while it is behind the text and lights up again after. */
(function () {
  var D = document, RM = matchMedia('(prefers-reduced-motion: reduce)');
  var cur = null;
  function rect(e) { return e.getBoundingClientRect(); }
  function build() {
    var hero = D.querySelector('#dxs .dxs-hero'); if (!hero) { if (cur) { cur.stop(); cur = null; } return; }
    var tiles = [].slice.call(hero.querySelectorAll('.dxs-wall .dxs-tile')); if (!tiles.length) return;
    var key = (D.documentElement.lang || '') + '|' + tiles.map(function (t) { var s = t.querySelector('span'); return t.dataset.go + ':' + (s ? s.textContent : ''); }).join(',');
    if (cur && cur.hero === hero && cur.key === key && hero.querySelector('.hj-holo')) return;
    if (cur) cur.stop();
    var old = hero.querySelector('.hj-holo'); if (old) old.remove();
    hero.classList.add('hj-holo-on');
    var data = tiles.map(function (t) { var im = t.querySelector('img'), sp = t.querySelector('span'); return { go: t.dataset.go, src: im ? im.getAttribute('src') : '', name: sp ? sp.textContent.trim() : '' }; });
    var L = D.createElement('div'); L.className = 'hj-holo'; L.setAttribute('aria-hidden', 'true');
    hero.insertBefore(L, hero.firstChild);
    var rows = [[], []];
    function make(d) {
      var a = D.createElement('a'); a.className = 'hj-hc'; a.href = '#dxs-' + d.go; a.tabIndex = -1;
      a.innerHTML = '<i class="hj-hc-beam"></i><i class="hj-hc-floor"></i><span class="hj-hc-im"><img class="o" alt="" decoding="async"><img class="h" alt="" decoding="async"></span><b></b>';
      [].forEach.call(a.querySelectorAll('img'), function (im) { im.src = d.src; }); a.querySelector('b').textContent = d.name;
      a.addEventListener('click', function (e) { e.preventDefault(); var o = hero.querySelector('.dxs-wall [data-go="' + d.go + '"]'); if (o) o.click(); else location.hash = '#dxs-' + d.go; });
      L.appendChild(a); return { el: a, op: 1 };
    }
    var st = { W: 0, H: 0, cw: 0, ch: 0, S: 0, n: 0 }, off = [0, 0], raf = 0, last = 0, alive = true, vis = true, slow = [0, 0];
    function layout() {
      var r = rect(hero); st.W = r.width; st.H = r.height;
      st.cw = Math.round(Math.max(84, Math.min(150, st.W * 0.09))); st.ch = Math.round(st.cw * 1.3);
      var need = Math.max(7, Math.min(13, Math.round(st.W / 150)));
      if (need !== st.n) {
        rows.forEach(function (R) { R.forEach(function (c) { c.el.remove(); }); R.length = 0; });
        for (var k = 0; k < 2; k++) for (var i = 0; i < need; i++) { var c = make(data[(i * 2 + k * Math.ceil(data.length / 2) + k) % data.length]); rows[k].push(c); }
        st.n = need;
      }
      rows.forEach(function (R) { R.forEach(function (c) { c.el.style.width = st.cw + 'px'; c.el.style.height = st.ch + 'px'; }); });
    }
    function txtBoxes() {
      var t = hero.querySelector('.dxs-hero-txt'); if (!t) return [];
      var hr = rect(hero);
      return [].slice.call(t.children).filter(function (e) { return e.offsetHeight; }).map(function (e) { var r = rect(e), p = 14; return { l: r.left - hr.left - p, r: r.right - hr.left + p, t: r.top - hr.top - p, b: r.bottom - hr.top + p }; });
    }
    /* convex-lens track: each card runs t = -1 → 1 across the hero; big at the edges, small in the middle (behind the text),
       big again on the other side; spacing tightens toward the middle and the row bends on a circular arc */
    function frame(ts) {
      if (!alive) return; raf = requestAnimationFrame(frame);
      if (!vis || D.hidden) { last = ts; return; }
      var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0; last = ts;
      var W = st.W, H = st.H, cx = W / 2, half = W / 2 + st.cw * 0.9, sp = RM.matches ? 0 : 0.055, boxes = txtBoxes(), mob = W < 760;
      var yTop = H * (mob ? 0.2 : 0.28), yBot = H * (mob ? 0.8 : 0.72), cy = H / 2;
      for (var k = 0; k < 2; k++) {
        off[k] = (off[k] + (k ? -1 : 1) * sp * dt * (1 - slow[k] * 0.75) + 1) % 1;
        rows[k].forEach(function (c, i) {
          var f = ((i / st.n + off[k]) % 1 + 1) % 1, tt = f * 2 - 1, a = Math.abs(tt);
          var x = cx + Math.sign(tt) * Math.pow(a, 1.28) * half;
          var sc = 0.38 + 0.86 * Math.pow(a, 1.35);
          var bend = (1 - Math.sqrt(Math.max(0, 1 - tt * tt))) , yRow = k ? yBot : yTop;
          var y = yRow + (cy - yRow) * (1 - a) * 0.32 + (k ? 1 : -1) * bend * H * 0.05;
          var ang = (k ? -1 : 1) * tt * 7;
          var w2 = st.cw * sc / 2, h2 = st.ch * sc / 2, behind = boxes.some(function (b) { return x - w2 < b.r && x + w2 > b.l && y - h2 < b.b && y + h2 > b.t; });
          var target = behind ? 0.1 : 1; c.op += (target - c.op) * Math.min(1, dt * 5);
          c.el.style.transform = 'translate3d(' + (x - st.cw / 2).toFixed(1) + 'px,' + (y - st.ch / 2).toFixed(1) + 'px,0) perspective(760px) rotateY(' + (-tt * 42).toFixed(2) + 'deg) rotateX(' + ((k ? -1 : 1) * 6 * (1 - a)).toFixed(2) + 'deg) rotate(' + (ang * 0.5).toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
          c.el.style.opacity = (c.op * Math.min(1, (1 - a) * 9)).toFixed(3);
          c.el.style.zIndex = Math.round(sc * 100);
          c.el.classList.toggle('dim', behind);
        });
      }
    }
    function onHover(e) { var a = e.target.closest && e.target.closest('.hj-hc'); var k = -1; if (a) { k = rows[0].some(function (c) { return c.el === a; }) ? 0 : 1; } slow = [k === 0 ? 1 : 0, k === 1 ? 1 : 0]; }
    L.addEventListener('pointerover', onHover); L.addEventListener('pointerleave', function () { slow = [0, 0]; });
    var io = new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }); io.observe(hero);
    var ro = new ResizeObserver(function () { layout(); }); ro.observe(hero);
    layout(); raf = requestAnimationFrame(frame);
    cur = { hero: hero, key: key, stop: function () { alive = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); } };
  }
  var t = 0; function q() { if (t) return; t = setTimeout(function () { t = 0; try { build(); } catch (e) {} }, 250); }
  new MutationObserver(function () { var h = D.querySelector('#dxs .dxs-hero'); if ((h && (!h.querySelector('.hj-holo') || !cur || cur.hero !== h)) || (!h && cur)) q(); }).observe(D.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['lang'] });
  addEventListener('hashchange', q); q();
})();

/* owner, 10 Dec: technology hero title a bit bigger; the second half («لكل هدف جهازه») in red on its own line;
   both lines kashida-stretched to the SAME width (max 5 ـ in a row, legal positions only) */
(function () {
  var D = document, NJ = 'اأإآدذرزوؤةىءـ', AL = 'اأإآ';
  function isAr(c) { return /[ؠ-ي]/.test(c || ''); }
  function cands(str) {
    // candidate join points, ordered: one per word (nearest the middle) first, then the rest, round-robin across words
    var words = [], i = 0;
    str.split(/(\s+)/).forEach(function (w) { if (/\S/.test(w)) { var c = []; for (var j = 0; j < w.length - 1; j++) { var a = w[j], b = w[j + 1]; if (!isAr(a) || !isAr(b) || NJ.indexOf(a) >= 0 || AL.indexOf(b) >= 0) continue; if (j === 1 && w[0] === 'ا' && a === 'ل') continue; if (j === 0 && a === 'ل' && w[1] === 'ل') continue; c.push(i + j); } var mid = (w.length - 1) / 2; c.sort(function (x, y) { return Math.abs(x - i - mid) - Math.abs(y - i - mid); }); words.push(c); } i += w.length; });
    var out = [], more = true, r = 0; while (more) { more = false; words.forEach(function (c) { if (c[r] != null) { out.push(c[r]); more = true; } }); r++; } return out;
  }
  function build(str, n) {
    var C = cands(str); if (!C.length || n <= 0) return str; var cnt = {};
    for (var k = 0; k < n; k++) { var p = C[k % C.length]; if ((cnt[p] || 0) >= 5) break; cnt[p] = (cnt[p] || 0) + 1; }
    var o = ''; for (var i = 0; i < str.length; i++) { o += str[i]; if (cnt[i]) o += new Array(cnt[i] + 1).join('ـ'); } return o;
  }
  function fit(h, a, b, A, B) {
    var max = (h.parentNode && h.parentNode.clientWidth) || h.clientWidth || innerWidth, w = function (e) { return e.getBoundingClientRect().width; };
    var ar = (D.documentElement.lang || 'ar').slice(0, 2) === 'ar';
    if (!ar) { a.textContent = A; b.textContent = B; return; }
    // line 1: a little extra kashida (one per word), as long as it still fits
    var n1 = Math.min(cands(A).length * 2, Math.max(0, (A.split(/\s+/).length) * 3)); b.textContent = build(B, 5 * cands(B).length); var bMax = w(b); a.textContent = build(A, n1); while (n1 > 0 && w(a) > Math.min(max, Math.max(bMax, 0) + 2)) { n1--; a.textContent = build(A, n1); }
    var target = Math.min(w(a), max), n2 = 0; b.textContent = build(B, 0);
    if (w(b) > target) { // line 2 longer: stretch line 1 up to it instead
      var t2 = Math.min(w(b), max), lim = 5 * cands(A).length; while (n1 < lim && w(a) < t2 - 2) { n1++; a.textContent = build(A, n1); if (w(a) > t2 + 2) { n1--; a.textContent = build(A, n1); break; } } return;
    }
    var lim2 = 5 * cands(B).length; while (n2 < lim2) { var s2 = build(B, n2 + 1); b.textContent = s2; if (w(b) > target + 2) { b.textContent = build(B, n2); break; } n2++; }
  }
  function run() {
    var h = D.querySelector('#dxs .dxs-h1'); if (!h) return;
    var a = h.querySelector('.hj-w'), b = h.querySelector('.hj-red');
    if (!a || !b) {
      var tx = h.textContent.replace(/ـ/g, ''), m = /^(.*?[،,])\s*(.+)$/.exec(tx); if (!m) return;
      h.textContent = ''; a = D.createElement('span'); a.className = 'hj-w'; b = D.createElement('span'); b.className = 'hj-red';
      h.appendChild(a); h.appendChild(b); h.dataset.hja = m[1]; h.dataset.hjb = m[2]; h.dataset.hjw = '';
    }
    if (h.dataset.hjw != innerWidth) {
      h.style.removeProperty('font-size'); var fs = parseFloat(getComputedStyle(h).fontSize) || 0;
      if (fs) h.style.setProperty('font-size', Math.round(fs * (innerWidth > 760 ? 1.34 : 1.18)) + 'px', 'important');
      h.dataset.hjw = innerWidth; fit(h, a, b, h.dataset.hja, h.dataset.hjb);
      var mx = (h.parentNode && h.parentNode.clientWidth) || innerWidth, f2 = parseFloat(h.style.fontSize) || fs, guard = 0;
      while (guard++ < 20 && f2 > 22 && (a.getBoundingClientRect().width > mx + 1 || b.getBoundingClientRect().width > mx + 1)) { f2 = Math.floor(f2 * 0.95); h.style.setProperty('font-size', f2 + 'px', 'important'); fit(h, a, b, h.dataset.hja, h.dataset.hjb); }
      if (D.fonts && D.fonts.ready && !h.dataset.hjfr) { h.dataset.hjfr = 1; D.fonts.ready.then(function () { h.dataset.hjw = ''; q(); }); }
    }
  }
  var t = 0; function q() { if (t) return; t = setTimeout(function () { t = 0; try { run(); } catch (e) {} }, 150); }
  new MutationObserver(function () { var h = D.querySelector('#dxs .dxs-h1'); if (h && (!h.querySelector('.hj-red') || !h.querySelector('.hj-w') || h.dataset.hjw != innerWidth)) q(); }).observe(D.documentElement, { childList: true, subtree: true, characterData: true });
  addEventListener('resize', q); q();
})();

/* owner, 10 Dec: technology page re-layout — each speciality title centred, under it a grid of device squares;
   tapping a square opens that device's details and the other squares move to a column on the LEFT. */
(function () {
  var D = document;
  var TX = { ar: { all: 'كل أجهزة التخصص', open: 'اعرض التفاصيل' }, en: { all: 'All devices in this speciality', open: 'View details' }, fr: { all: 'Tous les appareils', open: 'Voir les détails' }, de: { all: 'Alle Geräte', open: 'Details ansehen' } };
  function lg() { var l = (D.documentElement.lang || 'ar').slice(0, 2); return TX[l] ? l : 'en'; }
  function vt(fn) { if (D.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) { try { D.startViewTransition(fn); return; } catch (e) {} } fn(); }
  var spinOn = 0;
  function spin() {
    var sc = D.querySelector('.hj-dg.hj-open .dxs-scene.hj-on'); if (!sc) { spinOn = 0; return; }
    if (!sc._hjdrag) { if (sc.querySelector('.hj-ttcv')) { if (window.hjTT) window.hjTT(); } else { sc._d = ((performance.now() / 14000) % 1); dispatchEvent(new Event('scroll')); } }
    requestAnimationFrame(spin);
  }
  function startSpin() { if (!spinOn && !matchMedia('(prefers-reduced-motion: reduce)').matches) { spinOn = 1; requestAnimationFrame(spin); } }
  function align() {
    [].forEach.call(D.querySelectorAll('.hj-dg:not(.hj-open) .hj-dg-tiles'), function (tl) { tl.style.marginTop = ''; tl.style.height = ''; });
    [].forEach.call(D.querySelectorAll('.hj-dg.hj-open'), function (g) {
      var tl = g.querySelector('.hj-dg-tiles'), st = g.querySelector('.dxs-scene.hj-on .dxs-stage'), inn = g.querySelector('.hj-dg-in');
      if (!tl || !st || innerWidth < 900) { if (tl) { tl.style.marginTop = ''; tl.style.height = ''; } return; }
      var a = st.getBoundingClientRect(), b = inn.getBoundingClientRect();
      tl.style.marginTop = Math.max(0, Math.round(a.top - b.top)) + 'px'; tl.style.height = Math.round(a.height) + 'px';
    });
  }
  addEventListener('resize', function () { setTimeout(align, 120); });
  D.addEventListener('pointerdown', function (e) { var sc = e.target.closest && e.target.closest('.hj-dg-det .dxs-scene'); if (sc) sc._hjdrag = 1; }, true);
  addEventListener('pointerup', function () { [].forEach.call(D.querySelectorAll('.hj-dg-det .dxs-scene'), function (sc) { sc._hjdrag = 0; }); }, true);
  var THUMB = ['cristal','coolsculpt','emsculpt','emtone','venus','ulthera','morpheus','gentlemax','lumecca','hydra','bodytite','inbody','co2','led','vaser'];
  function tileImg(sc) {
    var a = sc.querySelector('.dxs-stage .dxs-a'); if (a) { var src = a.getAttribute('src') || ''; return { cut: src, orig: src, el: a }; }
    if (sc.querySelector('.dxs-stage canvas')) return { cut: 'assets/devx/cristal.webp', orig: 'assets/devx/cristal.webp' };
    return null;
  }
  function select(g, id, scroll) {
    vt(function () {
      var det = g.querySelector('.hj-dg-det');
      [].forEach.call(det.querySelectorAll('.dxs-scene'), function (sc) { var on = sc.dataset.id === id; sc.classList.toggle('hj-on', on); if (on) sc.classList.add('in'); });
      [].forEach.call(g.querySelectorAll('.hj-dt'), function (t) { t.setAttribute('aria-pressed', t.dataset.id === id); });
      g.classList.toggle('hj-open', !!id);
    });
    if (scroll) {
      var navB = function () { var n = D.querySelector('#dxs .dxs-nav'); return n ? Math.max(0, n.getBoundingClientRect().bottom) : 70; };
      var fix = function (smooth) { var d = g.getBoundingClientRect().top - navB(); if (Math.abs(d) > 3) { D.documentElement.style.scrollBehavior = 'auto'; scrollTo({ top: scrollY + d, behavior: smooth ? 'smooth' : 'instant' }); } };
      setTimeout(function () { fix(true); }, 60); setTimeout(function () { fix(false); }, 750); setTimeout(function () { fix(false); }, 1100);
    }
    setTimeout(function () { dispatchEvent(new Event('scroll')); align(); startSpin(); }, 80); setTimeout(align, 500); setTimeout(align, 1200);
  }
  function build() {
    var box = D.getElementById('dxs'); if (!box || box.classList.contains('dxs-det')) return;
    if (box.dataset.hjg === box.dataset.k && box.querySelector('.hj-dg')) return;
    var chs = [].slice.call(box.querySelectorAll(':scope > .dxs-ch')); if (!chs.length) return;
    var T = TX[lg()];
    chs.forEach(function (ch) {
      var list = [], n = ch.nextElementSibling;
      while (n && n.classList.contains('dxs-scene')) { list.push(n); n = n.nextElementSibling; }
      if (!list.length) return;
      ch.classList.add('hj-ch');
      var g = D.createElement('div'); g.className = 'hj-dg'; g.dataset.g = ch.id;
      g.innerHTML = '<div class="hj-dg-in"><div class="hj-dg-tiles" role="list"></div><div class="hj-dg-det"><button type="button" class="hj-dg-back"></button></div></div>';
      var chT = ch.querySelector('h2'); g.querySelector('.hj-dg-back').textContent = (lg() === 'ar' ? '→ ' : '← ') + T.all + (chT ? ' · ' + chT.textContent.trim() : '');
      var tl = g.querySelector('.hj-dg-tiles'), det = g.querySelector('.hj-dg-det');
      list.forEach(function (sc, i) {
        var nm = sc.querySelector('.dxs-name'), tech = sc.querySelector('.dxs-maker span'), im = tileImg(sc), bg = (sc.querySelector('.dxs-stage') || {}).style ? sc.querySelector('.dxs-stage').style.getPropertyValue('--bg') : '';
        var b = D.createElement('button'); b.type = 'button'; b.className = 'hj-dt'; b.dataset.id = sc.dataset.id; b.setAttribute('role', 'listitem'); b.setAttribute('aria-pressed', 'false');
        b.style.setProperty('view-transition-name', 'hjdt-' + sc.dataset.id);
        b.innerHTML = '<span class="hj-dt-ph"></span><span class="hj-dt-tx"><b></b><small></small></span><i class="hj-dt-go"></i>';
        b.querySelector('b').textContent = nm ? nm.textContent : sc.dataset.id; b.querySelector('small').textContent = tech ? tech.textContent : '';
        b.querySelector('.hj-dt-go').textContent = T.open + (lg() === 'ar' ? ' ←' : ' →');
        var ph = b.querySelector('.hj-dt-ph');
        var ti = THUMB.indexOf(sc.dataset.id);
        if (ti >= 0) { im = null; ph.classList.add('hj-dt-sp'); ph.style.setProperty('background-position-x', (ti % 5) * 25 + '%', 'important'); ph.dataset.r = Math.floor(ti / 5); }
        if (im) { var stg = sc.querySelector('.dxs-stage'); if (stg) { var cs = getComputedStyle(stg); ph.style.backgroundImage = cs.backgroundImage; ph.style.backgroundColor = cs.backgroundColor; b.classList.add('hj-dt-st'); } }
        if (im) { var img = D.createElement('img'); if (im.el) { var ci = getComputedStyle(im.el); img.style.mixBlendMode = ci.mixBlendMode; }  img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'; img.src = im.cut; img.onerror = function () { if (img.src.indexOf(im.orig) < 0) { img.src = im.orig; b.classList.add('hj-dt-w'); } }; ph.appendChild(img); }
        else if (ti < 0) { ph.classList.add('hj-dt-none'); ph.textContent = tech ? tech.textContent : ''; }
        if (bg) b.style.setProperty('--tbg', bg);
        b.style.setProperty('--i', i);
        b.addEventListener('click', function () { var on = g.classList.contains('hj-open') && b.getAttribute('aria-pressed') === 'true'; select(g, on ? '' : sc.dataset.id, true); });
        tl.appendChild(b); det.appendChild(sc);
      });
      g.querySelector('.hj-dg-back').addEventListener('click', function () { select(g, '', true); });
      ch.parentNode.insertBefore(g, ch.nextSibling);
    });
    box.dataset.hjg = box.dataset.k || '1';
  }
  // links that used to scroll to a device scene (top nav, hero chips, «ابدأ الجولة») now open it inside its group
  D.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('#dxs [data-go]'); if (!a) return;
    var sc = D.getElementById('dxs-' + a.dataset.go), g = sc && sc.closest('.hj-dg'); if (!g) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (a.dataset.grp) select(g, g.classList.contains('hj-open') ? '' : '', true); else select(g, a.dataset.go, true);
  }, true);
  var t = 0; function q() { if (t) return; t = setTimeout(function () { t = 0; try { build(); } catch (e) {} }, 200); }
  new MutationObserver(function () { var b = D.getElementById('dxs'); if (b && !b.classList.contains('dxs-det') && (!b.querySelector('.hj-dg') || b.dataset.hjg !== b.dataset.k)) q(); }).observe(D.documentElement, { childList: true, subtree: true });
  addEventListener('hashchange', q); q();
})();

/* owner, 10 Dec: under every heading, the one-line subtitle is made the SAME LENGTH as the heading line above it:
   first its size grows/shrinks a little (max ±25%), then kashida fills the rest (max 5 ـ per spot, legal spots only). */
(function () {
  var D = document, NJ = 'اأإآدذرزوؤةىءـ', AL = 'اأإآ';
  var PAIRS = '.plx-bn h2, #guarantee .gwrap h2, main .sec-head h2, #pgTitle, .x-hero h2, .sv-end h2, .abt-cta2 h2, .ah-offer h2';
  function isAr(c) { return /[ؠ-ي]/.test(c || ''); }
  function cands(str) {
    var words = [];
    str.split(/(\s+)/).forEach(function (w, wi, arr) {
      if (!/\S/.test(w)) return; var off = 0; for (var q = 0; q < wi; q++) off += arr[q].length; var c = [];
      for (var j = 0; j < w.length - 1; j++) { var a = w[j], b = w[j + 1]; if (!isAr(a) || !isAr(b) || NJ.indexOf(a) >= 0 || AL.indexOf(b) >= 0) continue;
        if (j === 1 && w[0] === 'ا' && a === 'ل') continue; if (j <= 1 && w.slice(0, 2) === 'لل') continue; c.push(off + j); }
      var mid = off + w.length / 2; c.sort(function (x, y) { return Math.abs(x - mid) - Math.abs(y - mid); }); if (c.length) words.push(c);
    });
    var out = [], more = true, r = 0; while (more) { more = false; words.forEach(function (c) { if (c[r] != null) { out.push(c[r]); more = true; } }); r++; } return out;
  }
  function build(str, n) {
    var C = cands(str); if (!C.length || n <= 0) return str; var cnt = {};
    for (var k = 0; k < n; k++) { var p = C[k % C.length]; if ((cnt[p] || 0) >= 5) break; cnt[p] = (cnt[p] || 0) + 1; }
    var o = ''; for (var i = 0; i < str.length; i++) { o += str[i]; if (cnt[i]) o += new Array(cnt[i] + 1).join('ـ'); } return o;
  }
  function tw(el) { /* widest rendered LINE: union of the fragments that share a line */
    var r = D.createRange(); r.selectNodeContents(el); var L = {};
    var lh = parseFloat(getComputedStyle(el).lineHeight) || parseFloat(getComputedStyle(el).fontSize) * 1.3;
    if (el.clientHeight < lh * 1.6) return r.getBoundingClientRect().width; /* one line (word-reveal spans may be shifted) */
    [].forEach.call(r.getClientRects(), function (x) { if (!x.width) return; var k = Math.round((x.top + x.bottom) / 2 / 6); var l = L[k] || (L[k] = [1e9, -1e9]); l[0] = Math.min(l[0], x.left); l[1] = Math.max(l[1], x.right); });
    var m = 0; Object.keys(L).forEach(function (k) { m = Math.max(m, L[k][1] - L[k][0]); }); return m;
  }
  function sub(h) { var n = h.nextElementSibling; if (h.id === 'pgTitle') n = D.getElementById('pgSub'); if (!n && h.parentNode && h.parentNode.classList.contains('hx-copy')) n = null; return n && n.tagName === 'P' ? n : null; }
  function one(h) {
    var p = sub(h); if (!p || !h.offsetParent || !p.offsetParent) return;
    if (p.children.length) { /* rich text: match by size only */
      var k0 = innerWidth + '|' + p.textContent.length + '|' + h.textContent.length; if (p.dataset.hjk === k0) return;
      p.classList.remove('hj-eq'); p.style.removeProperty('font-size');
      var T0 = tw(h), f0 = parseFloat(getComputedStyle(p).fontSize) || 16; p.classList.add('hj-eq'); var W0 = tw(p), r0 = T0 / W0;
      if (!T0 || r0 < 0.8 || T0 > p.parentNode.clientWidth + 2) p.classList.remove('hj-eq'); else p.style.setProperty('font-size', (f0 * Math.min(r0, 1.25)).toFixed(1) + 'px', 'important');
      p.dataset.hjk = k0; return;
    }
    var raw = (p.dataset.hjeq || p.textContent).replace(/ـ/g, '').trim(); if (!raw || raw.length > 120) return;
    var key = innerWidth + '|' + raw + '|' + h.textContent.length; if (p.dataset.hjk === key) return;
    p.dataset.hjeq = raw; p.classList.remove('hj-eq'); p.style.removeProperty('font-size'); p.textContent = raw;
    var T = tw(h), box = p.parentNode.clientWidth; if (!T || T > box + 2) { p.dataset.hjk = key; return; }
    var fs = parseFloat(getComputedStyle(p).fontSize) || 16; p.classList.add('hj-eq');
    var W = tw(p), f = fs * T / W;
    if (f < fs * 0.8) { p.classList.remove('hj-eq'); p.dataset.hjk = key; return; } /* would get too small: leave it */
    f = Math.min(f, fs * 1.25, 30); p.style.setProperty('font-size', f.toFixed(1) + 'px', 'important');
    var ar = (D.documentElement.lang || 'ar').slice(0, 2) === 'ar', n = 0, lim = 5 * cands(raw).length;
    if (ar) while (n < lim) { p.textContent = build(raw, n + 1); if (tw(p) > T + 1) { p.textContent = build(raw, n); break; } n++; }
    if (tw(p) > T + 1) { var g = 0; while (g++ < 12 && tw(p) > T + 1) { f *= 0.98; p.style.setProperty('font-size', f.toFixed(1) + 'px', 'important'); } }
    p.dataset.hjk = key;
  }
  window.hjKB = { cands: cands, build: build };
  function run() { [].forEach.call(D.querySelectorAll(PAIRS), function (h) { try { one(h); } catch (e) {} }); }
  var t = 0; function q() { if (t) return; t = setTimeout(function () { t = 0; run(); }, 250); }
  new MutationObserver(q).observe(D.documentElement, { childList: true, subtree: true, characterData: true });
  addEventListener('resize', function () { setTimeout(run, 120); }); addEventListener('hashchange', function () { setTimeout(run, 400); });
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(run); setTimeout(run, 900);
})();

/* owner, 10 Dec: «شاهد التغيير بنفسك» banner (#plx-b2): moving clinic video instead of the device photo
   (segment 1 of banners.mp4 = facial session loop, same seamless-loop method as the page banners) */
(function () {
  var D = document, S = 5.6, LEN = 5, RM = matchMedia('(prefers-reduced-motion: reduce)');
  function put() {
    var bn = D.querySelector('#plx-b2 .plx-bn'); if (!bn || bn.querySelector('video.hj-bnv')) return;
    var v = D.createElement('video'); v.className = 'hj-bnv'; v.muted = true; v.defaultMuted = true; v.playsInline = true; v.loop = false; v.preload = 'metadata';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.disablePictureInPicture = true;
    bn.insertBefore(v, bn.firstChild); bn.classList.add('hj-bnv-on');
    if (RM.matches) { v.src = 'assets/media/banners.mp4#t=' + (S + 1.5); return; }
    function chk() { if (v.currentTime >= S + LEN - 0.02 || v.currentTime < S - 0.2) v.currentTime = S; if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(chk); }
    var blobbed = 0, started = 0;
    v.addEventListener('loadedmetadata', function () {
      if (!blobbed && !(v.seekable.length && v.seekable.end(0) > S)) { blobbed = 1; (window.hjBV = window.hjBV || fetch('assets/media/banners.mp4').then(function (r) { return r.blob(); }).then(function (b) { return URL.createObjectURL(b); })).then(function (u) { v.src = u + '#t=' + S; }).catch(function () {}); return; }
      v.currentTime = S; v.play().catch(function () {}); if (!started) { started = 1; if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(chk); else v.addEventListener('timeupdate', chk); }
    });
    if (window.IntersectionObserver) new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { if (!v.src) { v.preload = 'auto'; v.src = 'assets/media/banners.mp4#t=' + S; } else v.play().catch(function () {}); } else v.pause();
    }, { rootMargin: '200px' }).observe(bn);
    else v.src = 'assets/media/banners.mp4#t=' + S;
  }
  var t = 0; new MutationObserver(function () { if (t) return; t = setTimeout(function () { t = 0; put(); }, 200); }).observe(D.documentElement, { childList: true, subtree: true });
  setTimeout(put, 800);
})();

/* owner, 10 Dec: Rebody X bundle popup — one new photoreal picture of the bundle's products together (Gemini, site colours)
   instead of the separate pack shots. Sheet: assets/media/bundles.webp (3x3, order in BI); falls back to the pack shots if missing. */
(function () {
  var D = document;
  function fix() {
    var ov = D.getElementById('pkView'); if (!ov || ov.hidden) return;
    var fig = ov.querySelector('.xv-fig'); if (!fig || fig.classList.contains('hj-bfig')) return;
    var b = ov.querySelector('[data-shop^="x:"]'); var id = b && b.dataset.shop.slice(2); if (!id) return;
    var BI = ['light','fitness','morning','comfort','double','clarity','fresh','radiance','beauty'], k = BI.indexOf(id);
    fig.classList.add('hj-bfig'); if (k < 0) return;
    var im = new Image(); im.decoding = 'async';
    im.onload = function () {
      var d = D.createElement('div'); d.className = 'hj-bimg'; d.setAttribute('role', 'img');
      d.style.backgroundPosition = (k % 3) * 50 + '% ' + Math.floor(k / 3) * 50 + '%';
      fig.innerHTML = ''; fig.appendChild(d); fig.classList.add('hj-bfig-on');
    };
    im.src = 'assets/media/bundles.webp?v=1'; /* one 3x3 sheet: the artifact is near its file limit */
  }
  var t = 0; new MutationObserver(function () { if (t) return; t = setTimeout(function () { t = 0; fix(); }, 60); }).observe(D.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
})();

/* facts row: if three pills still don't fit one line, step the size down a little (never below 10px) */
(function () {
  var D = document;
  function fit() {
    [].forEach.call(D.querySelectorAll('.facts2'), function (f) {
      if (!f.offsetParent) return; var k = f.clientWidth + '|' + f.textContent.length; if (f.dataset.hjf === k) return;
      [].forEach.call(f.children, function (s) { s.style.removeProperty('font-size'); });
      var fs = 12, g = 0; while (g++ < 8 && f.scrollWidth > f.clientWidth + 1 && fs > 10) { fs -= 0.5; [].forEach.call(f.children, function (s) { s.style.setProperty('font-size', fs + 'px', 'important'); }); }
      f.dataset.hjf = k;
    });
  }
  var t = 0; function q() { if (t) return; t = setTimeout(function () { t = 0; fit(); }, 300); }
  new MutationObserver(q).observe(D.documentElement, { childList: true, subtree: true });
  addEventListener('resize', function () { setTimeout(fit, 150); }); addEventListener('hashchange', function () { setTimeout(fit, 500); });
})();

/* owner, 10 Dec: the «أين تريد أن ترى التغيير؟» area finder (#finder) also on the clinic page, right after «عيادتنا»;
   it moves back to its own place on the treatments page */
(function () {
  var D = document, mark = null;
  function place() {
    var f = D.getElementById('finder'), c = D.getElementById('clinic'); if (!f || !c) return;
    if (!mark) { mark = D.createComment('hj-finder-home'); f.parentNode.insertBefore(mark, f); }
    if (f.dataset.pages !== 'clinic') f.dataset.pages = 'clinic'; /* owner: only on the clinic page now (removed from services) */
    if ((D.documentElement.dataset.page || '') !== 'clinic') f.hidden = true;
    var pg = D.documentElement.dataset.page || '';
    if (pg === 'clinic') { if (c.nextElementSibling !== f) c.parentNode.insertBefore(f, c.nextSibling); f.hidden = false; }
    else if (mark.nextSibling !== f) mark.parentNode.insertBefore(f, mark.nextSibling);
  }
  new MutationObserver(place).observe(D.documentElement, { attributes: true, attributeFilter: ['data-page'] });
  addEventListener('hashchange', function () { setTimeout(place, 50); });
  D.addEventListener('DOMContentLoaded', place); setTimeout(place, 600);
})();

/* owner, 10 Dec: the same Gemini bundle photos on the Rebody X cards too (not only in the popup) */
(function () {
  var D = document, BI = ['light','fitness','morning','comfort','double','clarity','fresh','radiance','beauty'], ok = null;
  function cards() {
    if (ok === false) return;
    [].forEach.call(D.querySelectorAll('.x-card'), function (c) {
      var fig = c.querySelector('.x-fig'); if (!fig || fig.querySelector('.hj-xbi')) return;
      var b = c.querySelector('[data-shop^="x:"]'), id = b && b.dataset.shop.slice(2), k = BI.indexOf(id); if (k < 0) return;
      var d = D.createElement('div'); d.className = 'hj-xbi'; d.setAttribute('role', 'img');
      d.style.backgroundPosition = (k % 3) * 50 + '% ' + Math.floor(k / 3) * 50 + '%';
      fig.appendChild(d); fig.classList.add('hj-xfig');
    });
  }
  var im = new Image(); im.onload = function () { ok = true; cards(); }; im.onerror = function () { ok = false; }; im.src = 'assets/media/bundles.webp?v=1';
  var t = 0; new MutationObserver(function () { if (t || !ok) return; t = setTimeout(function () { t = 0; cards(); }, 120); }).observe(D.documentElement, { childList: true, subtree: true });
})();

/* owner, 10 Dec: product page — price (bigger) beside a small stacked facts box on the LEFT; tabby + tamara side by side */
(function () {
  var D = document;
  function row() {
    var info = D.querySelector('#pdp .pdp-info'); if (!info) return;
    var hi = info.querySelector(':scope > .pdp-hi'), pr = info.querySelector(':scope > .pdp-price');
    if (!hi || !pr || hi.parentNode.classList.contains('hj-pprow')) return;
    var w = D.createElement('div'); w.className = 'hj-pprow'; info.insertBefore(w, hi); w.appendChild(pr); w.appendChild(hi);
    var bn = pr.querySelector('.pdp-bn3'); if (bn && !bn.querySelector('.hj-bnl')) { var g = D.createElement('span'); g.className = 'hj-bnl'; [].slice.call(bn.querySelectorAll('i.bn')).forEach(function (i) { g.appendChild(i); }); bn.appendChild(g); }
  }
  var t = 0; new MutationObserver(function () { if (t) return; t = setTimeout(function () { t = 0; row(); }, 60); }).observe(D.documentElement, { childList: true, subtree: true });
})();

/* owner, 10 Dec: home/services before-after shows ALL the results-page photos (doctor's code cuts it to 3) */
(function () {
  var D = document;
  function T(k) { var I = window.I18N || {}, L = D.documentElement.lang; return (I[L] && I[L][k]) || (I.en && I.en[k]) || ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fill() {
    var g = D.getElementById('resGrid'), C = window.REBODY; if (!g || !g.offsetParent || !C || !C.results || !C.results.length) return;
    var ch = D.querySelector('#resTabs .chip[aria-pressed="true"]'), f = ch ? ch.dataset.r : 'all';
    var list = C.results.filter(function (r) { return f === 'all' || r.group === f; });
    var figs = [].filter.call(g.children, function (c) { return c.tagName === 'FIGURE'; });
    if (!figs.length || figs.length >= list.length) return;
    var html = list.slice(figs.length).map(function (r) {
      var lab = r.label || T('ba_' + r.key), ref = r.ref ? '<span class="ba-ref">' + esc(T('ba_ref')) + '</span>' : '';
      var cap = '<figcaption class="meta"><div><b>' + esc(lab) + '</b>' + (r.ref ? '<small>' + esc(r.src || '') + '</small>' : '') + '</div>' + (r.treatment ? '<a href="#prices" class="hj-rd" data-detail="' + esc(r.treatment) + '">' + esc(T('t_' + r.treatment)) + ' →</a>' : '') + '</figcaption>';
      if (r.combined) return '<figure class="ba ba-one hj-rx"><div class="one"><img src="' + esc(r.combined) + '" alt="' + esc(lab) + '" loading="lazy"><span class="lab l">' + esc(T('res_before')) + ' / ' + esc(T('res_after')) + '</span></div>' + ref + cap + '</figure>';
      return '<figure class="ba hj-rx"><div class="cmp"><div class="side"><img src="' + esc(r.before) + '" alt="' + esc(lab + ' — ' + T('res_before')) + '" loading="lazy"></div><div class="side after"><img src="' + esc(r.after) + '" alt="' + esc(lab + ' — ' + T('res_after')) + '" loading="lazy"></div><span class="lab l">' + esc(T('res_before')) + '</span><span class="lab r">' + esc(T('res_after')) + '</span><div class="handle"></div><input type="range" min="0" max="100" value="50" aria-label="' + esc(T('res_drag')) + '"></div>' + ref + cap + '</figure>';
    }).join('');
    g.insertAdjacentHTML('beforeend', html);
    [].forEach.call(g.querySelectorAll('.hj-rx'), function (fg) {
      var c = fg.querySelector('.cmp'), i = c && c.querySelector('input'); if (i) i.oninput = function () { c.style.setProperty('--p', i.value + '%'); };
      [].forEach.call(fg.querySelectorAll('img'), function (im) { im.onerror = function () { im.parentNode.classList.add('ph'); }; });
    });
    setTimeout(function () { dispatchEvent(new Event('resize')); }, 60);
  }
  /* links on added cards: reuse the doctor's bound detail link */
  D.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.hj-rd'); if (!a) return;
    var o = D.querySelector('#resGrid a[data-detail]:not(.hj-rd)'); if (!o) return;
    e.preventDefault(); e.stopPropagation(); var k = o.dataset.detail; o.dataset.detail = a.dataset.detail; o.click(); o.dataset.detail = k;
  }, true);
  var t = 0; new MutationObserver(function () { if (t) return; t = setTimeout(function () { t = 0; fill(); }, 150); }).observe(D.documentElement, { childList: true, subtree: true });
  addEventListener('hashchange', function () { setTimeout(fill, 500); });
})();

/* owner, 10 Dec: services & prices row — no arrows (CSS), mouse-wheel/swipe only, and in Arabic it always starts at the far right */
(function () {
  var D = document, last = '';
  function home() {
    var o = D.getElementById('offers'); if (!o || !o.offsetParent || D.documentElement.dir !== 'rtl' || getComputedStyle(o).direction !== 'ltr') return;
    var sig = o.children.length + '|' + (o.firstElementChild ? o.firstElementChild.textContent.slice(0, 40) : '') + '|' + location.hash;
    if (sig === last) return; last = sig;
    var go = function () { var b = o.style.scrollBehavior; o.style.scrollBehavior = 'auto'; o.scrollLeft = o.scrollWidth; o.style.scrollBehavior = b; };
    o._hjT = 0; go(); requestAnimationFrame(go);
    if (!o._hjRO) { /* images load and widen the row: stay at the right end until the visitor moves it */
      o._hjRO = new ResizeObserver(function () { if (!o._hjT) go(); });
      ['pointerdown', 'wheel', 'touchstart', 'keydown'].forEach(function (ev) { o.addEventListener(ev, function () { o._hjT = 1; }, { passive: true }); });
    }
    o._hjRO.disconnect(); o._hjRO.observe(o); [].forEach.call(o.children, function (c) { o._hjRO.observe(c); });
    var n = 0, iv = setInterval(function () { if (o._hjT || ++n > 25) return clearInterval(iv); go(); }, 200);
  }
  var t = 0; new MutationObserver(function () { if (t) return; t = setTimeout(function () { t = 0; home(); }, 60); }).observe(D.documentElement, { childList: true, subtree: true });
  addEventListener('hashchange', function () { last = ''; setTimeout(home, 400); });
})();


/* owner, 10 Dec: devices page — chapters 2+3 side by side, 4+5+6 side by side; an opened chapter takes the full row, the rest go below it */
(function () {
  var D = document, ROWS = [[0], [1, 2], [3, 4, 5]];
  function lay() {
    var x = D.getElementById('dxs'); if (!x) return;
    var kids = [].slice.call(x.children), chs = kids.filter(function (c) { return c.classList.contains('dxs-ch'); }), dgs = kids.filter(function (c) { return c.classList.contains('hj-dg'); });
    var on = innerWidth >= 900 && chs.length === 6 && dgs.length === 6 && chs.every(function (c, i) { return c.nextElementSibling === dgs[i]; });
    x.classList.toggle('hj-dgrid', on);
    if (!on) { kids.forEach(function (c) { c.style.gridRow = ''; c.style.gridColumn = ''; }); return; }
    var rows = [], isO = function (i) { return dgs[i].classList.contains('hj-open'); };
    ROWS.forEach(function (r) { var op = r.filter(isO), rest = r.filter(function (i) { return !isO(i); }); op.forEach(function (i) { rows.push([i]); }); if (rest.length) rows.push(rest); });
    var row = 1;
    kids.forEach(function (c) { if (!c.classList.contains('dxs-ch') && !c.classList.contains('hj-dg') && c === kids[0] || c.classList.contains('dxs-nav')) { c.style.gridRow = String(row++); c.style.gridColumn = '1 / -1'; } });
    rows.forEach(function (r) {
      var span = 6 / r.length;
      r.forEach(function (i, k) { var col = (k * span + 2) + ' / span ' + span; if (r.length === 1) col = '2 / 8'; chs[i].style.gridRow = String(row); chs[i].style.gridColumn = col; dgs[i].style.gridRow = String(row + 1); dgs[i].style.gridColumn = col; });
      row += 2;
    });
    kids.forEach(function (c) { if (!c.style.gridRow) { c.style.gridRow = String(row++); c.style.gridColumn = '1 / -1'; } });
  }
  var t = 0; function q() { if (t) return; t = setTimeout(function () { t = 0; lay(); }, 30); }
  new MutationObserver(function (m) { for (var i = 0; i < m.length; i++) { var g = m[i].target; if (m[i].type === 'childList' ? g.id === 'dxs' : (g.classList && g.classList.contains('hj-dg'))) return q(); } })
    .observe(D.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', q); addEventListener('hashchange', function () { setTimeout(lay, 400); });
})();

/* owner, 10 Dec: device tiles equal size — long names shrink to fit one line */
(function () {
  var D = document;
  function fit() {
    [].forEach.call(D.querySelectorAll('.hj-dt-tx b'), function (b) {
      if (!b.offsetParent) return; b.style.fontSize = '';
      var fs = parseFloat(getComputedStyle(b).fontSize), min = fs * 0.62;
      while (b.scrollWidth > b.clientWidth + 1 && fs > min) { fs -= 0.5; b.style.fontSize = fs + 'px'; }
    });
  }
  var t = 0; function q() { clearTimeout(t); t = setTimeout(fit, 120); }
  new MutationObserver(function (m) { for (var i = 0; i < m.length; i++) { var g = m[i].target; if (g.id === 'dxs' || (g.classList && (g.classList.contains('hj-dg') || g.classList.contains('hj-dg-tiles')))) return q(); } })
    .observe(D.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', q); addEventListener('hashchange', function () { setTimeout(fit, 600); }); if (D.fonts) D.fonts.ready.then(q);
})();

/* owner, 10 Dec: prices row glides with the page scroll (doctor's app.js) — but in Arabic it ran backwards.
   Flip only that glide: start at the far right, move left as the page scrolls down. */
(function () {
  var D = document, d = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollLeft');
  function hook() {
    var o = D.getElementById('offers'); if (!o || o._hjFlip || !d) return; o._hjFlip = 1;
    Object.defineProperty(o, 'scrollLeft', { configurable: true, get: function () { return d.get.call(this); },
      set: function (v) {
        if (D.documentElement.dir === 'rtl' && getComputedStyle(this).direction === 'ltr' && /\/app\.js/.test((new Error()).stack || '')) {
          /* own curve: first card while the row comes fully into view, last card as it leaves the top */
          var max = this.scrollWidth - this.clientWidth, r = this.getBoundingClientRect(), vh = innerHeight;
          var a = vh * 0.2, b = Math.min(a - 200, vh * 0.35 - r.height), p = Math.min(1, Math.max(0, (a - r.top) / Math.max(1, a - b)));
          v = max - p * max; this._hjT = 1;
        }
        d.set.call(this, v);
      } });
  }
  hook(); new MutationObserver(hook).observe(D.documentElement, { childList: true, subtree: true });
})();

/* clinic promise cards: number badge follows the photo height */
(function () {
  function go() { [].forEach.call(document.querySelectorAll('.prom>div'), function (c) { var g = c.querySelector(':scope>.gc-img'); if (g && g.offsetHeight) c.style.setProperty('--hjpt', g.offsetHeight + 'px'); }); }
  addEventListener('resize', go); addEventListener('hashchange', function () { setTimeout(go, 500); }); setInterval(function () { if (document.querySelector('.prom') && document.querySelector('.prom').offsetParent) go(); }, 1500);
})();

/* owner, 10 Dec: Rebody X cards — short product names in the list (full name stays as tooltip) */
(function () {
  var D = document, S = {
    ar: { ananas: 'أناناس', greencoffee: 'قهوة خضراء', control: 'كنترول', marine: 'كولاجين بحري', flow: 'شاي فلو', multi: 'مالتي كولاجين', gluta: 'جلوتاثيون', biotin: 'بيوتين', multivit: 'مالتي فيتامين', burn: 'بيرن', postburn: 'بوست بيرن', omega3: 'أوميغا 3', spirulina: 'سبيرولينا' },
    en: { ananas: 'Ananas', greencoffee: 'Green Coffee', control: 'Control', marine: 'Marine Collagen', flow: 'Flow Tea', multi: 'Multi Collagen', gluta: 'Glutathione', biotin: 'Biotin', multivit: 'Multivitamin', burn: 'Burn', postburn: 'Post Burn', omega3: 'Omega 3', spirulina: 'Spirulina' } };
  function run() {
    var L = D.documentElement.lang === 'ar' ? 'ar' : 'en';
    [].forEach.call(D.querySelectorAll('.x-card .x-items li'), function (li) {
      var b = li.querySelector('b'), im = li.querySelector('img'); if (!b || b.dataset.hjs === L) return;
      var full = b.dataset.hjf || b.textContent.trim(), k = im ? (im.getAttribute('src') || '').split('/').pop().replace(/\.\w+$/, '') : '';
      var s = (S[L] && S[L][k]) || full.replace(/^(ريبودي|Rebody)\s+/, '').split(/[،,]/)[0];
      b.dataset.hjf = full; b.dataset.hjs = L; b.textContent = s; li.title = full; li.classList.add('hj-xs');
    });
    [].forEach.call(D.querySelectorAll('.x-card .x-items'), function (u) { if (!u.offsetParent) return; u.classList.remove('hj-xtight'); if (u.scrollWidth > u.clientWidth + 1 || [].some.call(u.querySelectorAll('b'), function (b) { return b.scrollWidth > b.clientWidth + 1; })) u.classList.add('hj-xtight'); });
  }
  var t = 0; new MutationObserver(function () { if (t) return; t = setTimeout(function () { t = 0; run(); }, 80); }).observe(D.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['lang'] });
  run();
})();


/* owner, 10 Dec: device details — description lines all the same width (balanced lines + kashida, max 5 ـ per spot) */
(function () {
  var D = document;
  function wOf(m, t) { m.textContent = t; return m.getBoundingClientRect().width; }
  function one(el) {
    var K = window.hjKB; if (!K || !el.offsetParent) return;
    var raw = (el.dataset.hjraw || el.textContent).replace(/ـ/g, '').replace(/\s+/g, ' ').trim(); if (!raw) return;
    var box = el.getBoundingClientRect().width, key = Math.round(box) + '|' + raw; if (el.dataset.hjk === key) return;
    el.dataset.hjraw = raw; el.textContent = raw;
    var m = D.createElement('span'); m.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;left:0;top:0'; el.appendChild(m);
    var words = raw.split(' '), W = box - 1, tot = wOf(m, raw);
    var k = Math.max(1, Math.ceil(tot / W)), lines;
    for (var tries = 0; tries < 4; tries++) { /* balanced split into k lines */
      var lim = Math.min(W, tot / k * 1.06 + 8); lines = []; var cur = '';
      words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (cur && wOf(m, t) > lim) { lines.push(cur); cur = w; } else cur = t; }); if (cur) lines.push(cur);
      if (lines.length <= k) break; k++;
    }
    if (lines.length < 2 || D.documentElement.lang !== 'ar') { m.remove(); el.dataset.hjk = key; return; }
    var html = lines.map(function (ln) {
      var n = 0, cap = 5 * K.cands(ln).length, t = ln;
      while (n < cap) { var nx = K.build(ln, n + 1); if (wOf(m, nx) > W) break; t = nx; n++; }
      return '<span class="hj-kl">' + t.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span>';
    }).join('');
    m.remove(); el.innerHTML = html; el.classList.add('hj-kj'); el.dataset.hjk = key;
  }
  var RO = window.ResizeObserver ? new ResizeObserver(function () { q(); }) : null;
  function run() { [].forEach.call(D.querySelectorAll('#dxs .hj-dg-det .dxs-scene.hj-on .dxs-txt'), function (e) { if (RO && !e._hjro) { e._hjro = 1; RO.observe(e); } try { one(e); } catch (x) {} }); }
  var t = 0; function q() { clearTimeout(t); t = setTimeout(run, 200); setTimeout(run, 700); setTimeout(run, 1300); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var g = ms[i].target; if (g.classList && (g.classList.contains('dxs-scene') || g.classList.contains('hj-dg'))) return q(); } })
    .observe(D.documentElement, { subtree: true, attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', q); if (D.fonts) D.fonts.ready.then(q);
})();
