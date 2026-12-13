/* polish-x.js — idempotent mobile polish (طارق, 13 Dec 2026). Runs on load, hashchange and
   a few clicks; never on DOM mutations, no loops/intervals. */
(function () {
  'use strict';
  if (window.__pxPolish) return; window.__pxPolish = true;

  var isAr = function () { return (document.documentElement.lang || '').indexOf('ar') === 0; };

  /* ---- 1. «خدمة» not «علاج» on service pages (#t-*), service names excepted ---- */
  var AR_FIX = [
    ['قبل علاجك', 'قبل خدمتك'],
    ['كيف يتم علاجك', 'كيف تتم خدمتك'],
    ['هل أنا مناسب للعلاج؟', 'هل أنا مناسب لهذه الخدمة؟'],
    ['هل هذا العلاج مناسب لي؟', 'هل هذه الخدمة مناسبة لي؟'],
    ['نخبرك إن لم يكن العلاج مناسبًا', 'نخبرك إن لم تكن الخدمة مناسبة'],
    ['إن لم يكن العلاج مناسبًا لك', 'إن لم تكن الخدمة مناسبة لك'],
    ['(نعالجها أولًا عند الحاجة)', '(نهتم بها أولًا عند الحاجة)'],
    ['جاهز للعلاج التجميلي.', 'جاهز للخدمة التجميلية.'],
    ['تُعالج أولًا ثم التجميل.', 'نهتم بها أولًا ثم التجميل.'],
    ['الطبيب يشرح العلاج', 'الطبيب يشرح الخدمة'],
    ['الخاصة بهذا العلاج', 'الخاصة بهذه الخدمة'],
    ['احجز هذا العلاج', 'احجز هذه الخدمة'],
    ['أسئلة عن هذا العلاج', 'أسئلة عن هذه الخدمة'],
    ['العناية بعد العلاج', 'العناية بعد الخدمة'],
    ['من داخل العلاج', 'من داخل الخدمة'],
    ['مدة العلاج', 'مدة الخدمة'],
    ['مناطق العلاج', 'مناطق الخدمة'],
    ['علاجات أسنان سابقة', 'خدمات أسنان سابقة'],
    ['علاجات الأسنان التجميلية', 'خدمات الأسنان التجميلية'],
    ['علاج العيادة', 'خدمة العيادة'],
    ['يُؤجَّل العلاج', 'تُؤجَّل الخدمة'],
    ['أو علاجات حديثة', 'أو خدمات حديثة'],
    ['من سيعالجني؟', 'من سيقدّم لي الخدمة؟'],
    ['علاجات وعناية منزلية', 'خدمات وعناية منزلية'],
    ['وأول علاج', 'وأول جلسة'],
    ['بعض العلاجات', 'بعض الخدمات'],
    ['كثير من العلاجات', 'كثير من الخدمات'],
    ['الجمع بين العلاجات', 'الجمع بين الخدمات'],
    ['قبل العلاج.', 'قبل الخدمة.'],
    ['حسب العلاج.', 'حسب الخدمة.'],
    ['علاجات الدهون والبشرة والعضلات', 'خدمات الدهون والبشرة والعضلات'],
    ['حتى لو كان القرار عدم العلاج', 'حتى لو كان القرار عدم البدء'],
    ['بعدم العلاج', 'بعدم البدء'],
    ['عدم العلاج', 'عدم البدء'],
    ['وخطة علاج.', 'وخطة مناسبة.'],
    ['خطة علاج وسعر', 'خطة وسعر'],
    ['علاجات واضحة وسعر واحد', 'خدمات واضحة وسعر واحد'],
    ['العلاجات والجدول الزمني', 'الخدمات والجدول الزمني'],
    ['وعلاجاتك السابقة', 'وخدماتك السابقة'],
    ['تُخصم الرسوم من العلاج', 'تُخصم الرسوم من الخدمة'],
    ['حجز العلاج', 'حجز الخدمة'],
    ['العلاج؛', 'الجلسة؛']
  ];
  var EXACT = { 'العلاج': 'الخدمة', 'Treatment': 'Service' };
  var EN_FIX = [
    ['How your treatment works', 'How your service works'],
    ['if a treatment isn\u2019t right', 'if a service isn\u2019t right'],
    ["if a treatment isn't right", "if a service isn't right"],
    ['Before your treatment', 'Before your service'],
    ['Is this treatment right for me?', 'Is this service right for me?'],
    ['videos for this treatment', 'videos for this service'],
    ['skin and muscle treatments', 'skin and muscle services'],
    ['Is it a weight-loss treatment?', 'Is it a weight-loss service?'],
    ['plan and deliver every treatment', 'plan and deliver every service'],
    ['(we treat these first if needed)', '(we look after these first if needed)'],
    ['Ready for cosmetic treatment.', 'Ready for cosmetic care.'],
    ['Treated first, then cosmetic work.', 'Looked after first, then cosmetic work.'],
    ['Most treatments take', 'Most services take'],
    ['Treatment; small marks', 'Session; small marks'],
    ['Treatment is postponed', 'The service is postponed'],
    ['or recent treatments.', 'or recent procedures.'],
    ['Who will treat me?', 'Who will look after me?'],
    ['Treatment areas', 'Service areas'],
    ['non-surgical treatments cannot', 'non-surgical services cannot'],
    ['and first treatment', 'and first session'],
    ['Clinic treatment', 'Clinic service'],
    ['and a treatment plan.', 'and a clear plan.'],
    ['Treatment plan and price', 'Plan and price']
  ];

  function fixWords(root) {
    if (!root) return;
    var ar = isAr(), LIST = ar ? AR_FIX : EN_FIX;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, t, i, v;
    while ((n = w.nextNode())) {
      t = n.nodeValue;
      if (ar ? (t.indexOf('علاج') < 0 && t.indexOf('عالج') < 0) : !/[Tt]reat/.test(t)) continue;
      v = t;
      if (EXACT[v.trim()]) v = v.replace(v.trim(), EXACT[v.trim()]);
      for (i = 0; i < LIST.length; i++) if (v.indexOf(LIST[i][0]) > -1) v = v.split(LIST[i][0]).join(LIST[i][1]);
      if (v !== t) n.nodeValue = v;
    }
  }

  /* ---- 2. Comparison tables → stacked: copy the header label onto each cell ---- */
  function stackTables(root) {
    (root || document).querySelectorAll('.cmp-g, .df-g').forEach(function (g) {
      var head = g.querySelector('.cmp-h, .df-h');
      if (!head) return;
      var labels = Array.prototype.map.call(head.children, function (c) { return (c.textContent || '').trim(); });
      g.querySelectorAll('.cmp-r, .df-r').forEach(function (r) {
        Array.prototype.forEach.call(r.children, function (c, i) {
          if (i === 0 || c.tagName === 'B') return;
          if (labels[i] && c.getAttribute('data-px-l') !== labels[i]) c.setAttribute('data-px-l', labels[i]);
        });
      });
      g.classList.add('px-stack');
    });
  }

  /* ---- 3. Tab grid: lone last VISIBLE button spans the row ---- */
  function tabGrid() {
    document.querySelectorAll('.sv-tabbar').forEach(function (bar) {
      var vis = Array.prototype.filter.call(bar.children, function (b) {
        b.classList.remove('px-span2', 'px-span3');
        return b.offsetParent !== null || getComputedStyle(b).display !== 'none';
      });
      var r = vis.length % 3, last = vis[vis.length - 1];
      if (!last) return;
      if (r === 1) last.classList.add('px-span3');
      else if (r === 2) last.classList.add('px-span2');
    });
  }

  /* ---- 4. Back labels: drop the old arrow glyph prefix (the circle shows the chevron) ---- */
  function cleanBack() {
    document.querySelectorAll('.hj-dg-back').forEach(function (b) {
      var t = b.textContent, v = t.replace(/^\s*[\u2190\u2192\u2039\u203A<>]\s*/, '');
      if (v !== t) b.textContent = v;
    });
  }
  /* ---- 5. «Need help?» inside the account page flow, not floating over rows ---- */
  function placeHelp() {
    var h = document.getElementById('mxHelp'), a = document.getElementById('acct');
    if (!h || !a) return;
    var host = a.querySelector('.wrap.mx-adet') || a.querySelector('.wrap') || a;
    if (h.parentElement !== host) host.appendChild(h);
    if (!h.classList.contains('px-inline')) h.classList.add('px-inline');
  }

  /* ---- 6. Partner pages: honest terms line instead of the demo placeholder ---- */
  var TERMS = { ar: 'يُطبَّق عند الحجز، وتُؤكَّد تفاصيل الخصم عند التواصل معنا.', en: 'Applied when you book; we confirm the discount details when you contact us.' };
  function partnerTerms() {
    if (!/^#pt-/.test(location.hash)) return;
    var want = isAr() ? TERMS.ar : TERMS.en;
    document.querySelectorAll('p.pxp-terms').forEach(function (p) {
      var b = p.querySelector('b'), rest = '';
      Array.prototype.forEach.call(p.childNodes, function (n) { if (n !== b) rest += n.textContent; });
      if (rest.trim() === want) return;
      if (rest.trim() && !/تجريبي|Demo code|قريبًا|announced soon/.test(rest)) return;
      Array.prototype.slice.call(p.childNodes).forEach(function (n) { if (n !== b) p.removeChild(n); });
      p.appendChild(document.createTextNode(' ' + want));
    });
  }

  /* ---- 7. Home hero: drop the leftover London line glued after «Al-Ahsa» ---- */
  function heroLondon() {
    document.querySelectorAll('.hero .hx-sub, .hero .hx-sub *').forEach(function (el) {
      Array.prototype.forEach.call(el.childNodes, function (n) {
        if (n.nodeType !== 3) return;
        var t = n.nodeValue, v = t.replace(/\s*in the heart of London\.?/gi, '').replace(/\s*(?:في|من) قلب لندن[^.،]*[.،]?/g, '');
        if (v !== t) n.nodeValue = v;
      });
    });
  }

  /* ---- 8. Footer ranges: the nowrap wrapper dropped the dash («1 2 days») → restore «1–2» ---- */
  function fixRanges() {
    document.querySelectorAll('a.sx-fta .mx-nw').forEach(function (sp) {
      var prev = sp.previousSibling;
      if (!prev || prev.nodeType !== 3 || !/^\d/.test(sp.textContent)) return;
      var t = prev.nodeValue, v = t.replace(/(\d)\s+$/, '$1\u2013');
      if (v !== t) prev.nodeValue = v;
    });
  }

  /* ---- 9. Latin specs inside Arabic text («-12°C», «CCDS™») read backwards → isolate them LTR ---- */
  var LTR_RX = /(-\s?\d+(?:[.,]\d+)?\s?°\s?C|\d+(?:[.,]\d+)?\s?°\s?C|[A-Z][A-Za-z0-9]+\u2122)/;
  function isolateLatin() {
    if (!isAr() || !/^#(dv-|devices)/.test(location.hash)) return;
    var root = document.querySelector('main'); if (!root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, list = [];
    while ((n = w.nextNode())) { if (LTR_RX.test(n.nodeValue) && !(n.parentElement && n.parentElement.closest('bdi,[dir="ltr"],script,style'))) list.push(n); }
    list.forEach(function (node) {
      var m = node.nodeValue.match(LTR_RX); if (!m) return;
      var after = node.splitText(m.index); var rest = after.splitText(m[0].length);
      var b = document.createElement('bdi'); b.setAttribute('dir', 'ltr'); b.textContent = after.nodeValue;
      after.parentNode.replaceChild(b, after); void rest;
    });
  }

  /* ---- 10. Arabic: Thmanyah drops/mangles «–» between numbers → write «1 إلى 2» (site-wide, AR only) ---- */
  var RANGE_RX = /(\d)\s*\u2013\s*(\d)/g;
  function arRanges() {
    if (!isAr()) return;
    [document.querySelector('main'), document.querySelector('footer'), document.getElementById('mnav')].forEach(function (root) {
      if (!root) return;
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, list = [];
      while ((n = w.nextNode())) if ((n.nodeValue.indexOf('\u2013') > -1 && /\d\s*\u2013\s*\d/.test(n.nodeValue)) || (n.nodeValue.indexOf('\u2066') > -1 && n.nodeValue.indexOf('إلى') > -1)) list.push(n);
      list.forEach(function (node) {
        var pe = node.parentElement;
        if (pe && pe.closest('input,textarea,script,style,code')) return;
        var v0 = node.nodeValue, v = v0.replace(RANGE_RX, '$1 إلى $2').replace(/\u2066([^\u2069]*?\d إلى [^\u2069]*?)\u2069/g, '\u2067$1\u2069');
        if (v !== v0) node.nodeValue = v;
        var iso = pe && pe.closest('bdi[dir="ltr"],[dir="ltr"]');
        if (iso && iso.textContent.length < 24) iso.setAttribute('dir', 'rtl');
      });
    });
  }

  /* ---- 11. متجر ريبودي banners: key per banner (from its packshots), red/green tone, designed scene image when ready ----
     Add a key to SHOPBN_READY (or window.RB_SHOPBN = [...]) once assets/media/shopbn/<key>.webp exists — no blind probing (no 404s). */
  var SHOPBN_READY = ['hero-collagen', 'hero-supps', 'hero-tea', 'hero-vitamins', 'tile-coffee', 'tile-offers'];
  var SHOPBN_KEY = { marine: 'hero-collagen', gluta: 'hero-supps', balance: 'hero-tea', omega3: 'hero-vitamins', p_boost: 'tile-coffee', ananas: 'tile-offers', greencoffee: 'hero-coffee' };
  var SHOPBN_RED = { 'hero-supps': 1, 'hero-vitamins': 1, 'tile-offers': 1 };
  function shopBanners() {
    if (!/^#prime|^#shop/.test(location.hash)) return;
    var ready = SHOPBN_READY.concat(window.RB_SHOPBN || []);
    document.querySelectorAll('#phx a.phx-bn:is(.phx-bn-hero, .phx-bn-mini)').forEach(function (a) {
      var im = a.querySelector('.phx-stage img'); if (!im) return;
      var id = (im.getAttribute('src') || '').split('/').pop().replace(/\.\w+$/, '');
      var key = SHOPBN_KEY[id]; if (!key) return;
      if (a.dataset.pxk !== key) a.dataset.pxk = key;
      a.classList.toggle('px-red', !!SHOPBN_RED[key]);
      var on = ready.indexOf(key) > -1;
      if (on) { var fk = key + (key.indexOf('hero-') === 0 && document.documentElement.dir === 'rtl' ? '-pl' : ''), bg = 'url("' + new URL('assets/media/shopbn/' + fk + '.webp', document.baseURI).href + '")'; if (a.dataset.pxbg !== fk) { a.dataset.pxbg = fk; a.style.setProperty('--px-bg', bg); } if (!a.classList.contains('px-img')) a.classList.add('px-img'); }
      if (!on && a.classList.contains('px-img')) { a.classList.remove('px-img'); a.style.removeProperty('--px-bg'); }
    });
  }

  /* ---- 12. Designer scenes everywhere (owner: «all banners in the system are our scene images»).
     Files present in assets/media/scenes/ (explicit list: no blind probing). PL = has a products-left variant (used in Arabic).
     Each slot: where the scene goes (box), what it hides (packshots), product side → background-position. ---- */
  var SC_DIR = 'assets/media/scenes/';
  var SC_PL = { 'promo-drinks': 1, 'wa-store': 1, 'pm-shop': 1, 'pm-faq': 1, 'pm-original': 1, 'pm-contact': 1, 'x-hero': 1, 'ph-cart': 1, 'ph-prime': 1, 'ph-x': 1, 'xo-prime-band': 1, 'home-prm': 1 };
  var SC_SIDE = { 'fill-all': 'c', 'fill-x': 'c', 'fill-col': 'c', 'pt-whole': 'c', 'sx-shipping': 'c', 'sx-returns': 'c', 'home-off': 'l' };
  var SC_RED = { 'fill-x': 1, 'x-hero': 1, 'ph-x': 1, 'sx-returns': 1 };
  function firstImg(el) { var i = el && el.querySelector('img'); return i ? (i.getAttribute('src') || '').split('/').pop().replace(/\.\w+$/, '') : ''; }
  function scUrl(key) {
    var rtl = document.documentElement.dir === 'rtl', f = key + (rtl && SC_PL[key] ? '-pl' : '');
    var side = SC_SIDE[key] || (rtl && SC_PL[key] ? 'l' : 'r');
    if (key === 'pt-whole') return { f: f, url: 'url("' + new URL(SC_DIR + f + '.webp', document.baseURI).href + '")', pos: '50% 42%', x: '50%' };
    return { f: f, url: 'url("' + new URL(SC_DIR + f + '.webp', document.baseURI).href + '")', pos: side === 'c' ? '50% 72%' : side === 'l' ? '16% 50%' : '84% 50%', x: side === 'c' ? '50%' : side === 'l' ? '10%' : '90%' };
  }
  function scApply(box, key, hideSel) {
    if (!box || !key) return;
    var u = scUrl(key);
    if (box.dataset.pxs !== u.f) { box.dataset.pxs = u.f; box.style.setProperty('--px-bg', u.url); box.style.setProperty('--px-pos', u.pos); box.style.setProperty('--px-x', u.x); }
    box.classList.add('px-scene'); box.classList.toggle('px-red', !!SC_RED[key]);
    if (hideSel) box.querySelectorAll(hideSel).forEach(function (h) { h.classList.add('px-hide'); if (h.tagName === 'VIDEO') { try { h.pause(); } catch (e) {} } });
  }
  function scenes() {
    var pg = document.documentElement.dataset.page || location.hash.slice(1);
    // متجر ريبودي (#prime): promo, fillers, WhatsApp banner
    document.querySelectorAll('#phx a.phx-bn-full').forEach(function (a) { scApply(a, 'promo-drinks', '.phx-stage'); });
    document.querySelectorAll('#phx a.phx-bn-wa').forEach(function (a) { scApply(a, 'wa-store', '.phx-stage'); });
    document.querySelectorAll('#phx a.phx-fill').forEach(function (a) { var k = { multi: 'fill-all', ananas: 'fill-x', greencoffee: 'fill-col' }[firstImg(a)]; scApply(a, k, '.phx-stage'); });
    // #shop / #faq-shop / #original / #contact heroes: scene in the picture box
    document.querySelectorAll('header.pm-hero').forEach(function (h) { var sec = h.closest('section[id]'), id = sec && sec.id;
      var k = { shop: 'pm-shop', 'faq-shop': 'pm-faq', original: 'pm-original', contact: 'pm-contact' }[id]; scApply(h.querySelector('.pm-hv'), k, ':scope > span'); });
    // #x offers hero + prime band
    document.querySelectorAll('.x-hero .x-packs').forEach(function (b) { scApply(b, 'x-hero', 'img'); });
    document.querySelectorAll('.xo-band.xo-bp .xo-pimgs').forEach(function (b) { scApply(b, 'xo-prime-band', 'img'); });
    // page heroes with packshots (#cart, #prime, #x)
    document.querySelectorAll('.plx-phm.prod').forEach(function (b) { var sec = b.closest('section[id]'), id = (sec && sec.id) || pg;
      var k = { cart: 'ph-cart', prime: 'ph-prime', x: 'ph-x' }[id]; scApply(b, k, 'img, video'); });
    // partners «whole» model picture, shipping/returns side pictures
    document.querySelectorAll('.pt-mi.prod').forEach(function (b) { if (firstImg(b) === 'marine') scApply(b, 'pt-whole', 'img'); });
    document.querySelectorAll('.sx-pk').forEach(function (b) { var k = { marine: 'sx-shipping', gluta: 'sx-returns' }[firstImg(b)]; scApply(b, k, '.sx-packs'); });
    // home rows «العروض» / «متجر ريبودي»: the banner video shows the scene as a still (src dropped, poster = scene)
    document.querySelectorAll('a.hr-b video.hr-v').forEach(function (v) {
      var src = (v.getAttribute('poster') || '') + ' ' + (v.getAttribute('src') || '') + ' ' + (v.dataset.pxsrc || '');
      var k = /bn\/off\./.test(src) ? 'home-off' : /bn\/prm\./.test(src) ? 'home-prm' : ''; if (!k) return;
      var u = scUrl(k), href = new URL(SC_DIR + u.f + '.webp', document.baseURI).href;
      if (v.getAttribute('src')) { v.dataset.pxsrc = v.getAttribute('src'); try { v.pause(); } catch (e) {} v.removeAttribute('src'); v.removeAttribute('autoplay'); v.load(); }
      if (v.getAttribute('poster') !== href) v.setAttribute('poster', href);
      v.classList.add('px-scene-v'); v.style.setProperty('--px-pos', u.pos);
    });
  }

  /* ---- 13. Home «نتائجنا» row: real before/after (only pairs already shown on #results, with their «صورة مرجعية» label)
     instead of the doctor video. The video stays as an invisible frame (no src) so the row keeps its size and fade;
     the compare box sits exactly over it. Animation is CSS only (slow sweep + pair crossfade), pauses on touch/hover. ---- */
  function baPairs() {
    var out = [];
    document.querySelectorAll('#results figure.ba:not(.mx-bare)').forEach(function (f) {
      if (out.length >= 3) return;
      var im = f.querySelectorAll('.cmp img'); if (im.length < 2) return;
      var b = f.querySelector('figcaption b');
      out.push({ b: im[0].getAttribute('src'), a: im[1].getAttribute('src'), t: b ? b.textContent.trim() : '', ref: !!f.querySelector('.ba-ref') });
    });
    if (!out.length) {   /* #results not built yet: same data and the same «no bare body» rule (mobile-x BARE) */
      var BARE = /results\/(belly|body|arms|thighs|cellulite|men2_belly|red|white)_/;
      ((window.REBODY || {}).results || []).forEach(function (r) {
        if (out.length >= 3 || !r.before || !r.after || r.combined || BARE.test(r.before) || BARE.test(r.after)) return;
        out.push({ b: r.before, a: r.after, t: '', ref: !!r.ref });
      });
    }
    return out;
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function homeBA() {
    var v = Array.prototype.find.call(document.querySelectorAll('a.hr-b video.hr-v'), function (x) { return /bn\/res\./.test((x.getAttribute('src') || '') + (x.getAttribute('poster') || '') + (x.dataset.pxsrc || '')); });
    if (!v) return;
    var a = v.closest('a.hr-b'), ar = isAr(), box = a.querySelector('.px-ba');
    var pairs = baPairs(); if (!pairs.length) return;
    var sig = (ar ? 'ar' : 'en') + pairs.map(function (p) { return p.a; }).join(',');
    if (!box || box.dataset.sig !== sig) {
      if (!box) { box = document.createElement('div'); box.className = 'px-ba'; box.setAttribute('aria-hidden', 'true'); a.insertBefore(box, v.nextSibling); }
      box.dataset.sig = sig; box.style.setProperty('--n', pairs.length); box.setAttribute('data-n', pairs.length);
      box.innerHTML = pairs.map(function (p, i) {
        return '<div class="px-bap" style="--i:' + i + '"><img src="' + esc(p.b) + '" alt="" loading="lazy" decoding="async"><img class="px-baa" src="' + esc(p.a) + '" alt="" loading="lazy" decoding="async">' +
          '<i class="px-bah"></i><span class="px-bal l">' + (ar ? 'قبل' : 'Before') + '</span><span class="px-bal r">' + (ar ? 'بعد' : 'After') + '</span>' +
          (p.ref ? '<span class="px-baref">' + (ar ? 'صورة مرجعية' : 'Reference image') + '</span>' : '') + '</div>';
      }).join('');
    }
    if (v.getAttribute('src')) { v.dataset.pxsrc = v.getAttribute('src'); try { v.pause(); } catch (e) {} v.removeAttribute('src'); v.removeAttribute('poster'); v.load(); }
    v.classList.add('px-frame'); a.classList.add('px-hasba');
    placeBA(a, v, box);
  }
  function placeBA(a, v, box) {
    var ra = a.getBoundingClientRect(), rv = v.getBoundingClientRect(); if (!rv.width) return;
    var cs = getComputedStyle(v), st = box.style;
    st.top = (rv.top - ra.top) + 'px'; st.left = (rv.left - ra.left) + 'px'; st.width = rv.width + 'px'; st.height = rv.height + 'px';
    var m = cs.webkitMaskImage || cs.maskImage; if (m && m !== 'none') { st.webkitMaskImage = m; st.maskImage = cs.maskImage || m; st.webkitMaskComposite = cs.webkitMaskComposite; st.maskComposite = cs.maskComposite; }
  }
  var rsT; window.addEventListener('resize', function () { clearTimeout(rsT); rsT = setTimeout(function () { document.querySelectorAll('a.px-hasba').forEach(function (a) { var v = a.querySelector('video.px-frame'), b = a.querySelector('.px-ba'); if (v && b) placeBA(a, v, b); }); }, 250); });

  function run() {
    homeBA(); scenes(); shopBanners(); fixRanges(); arRanges(); isolateLatin(); cleanBack(); placeHelp(); partnerTerms(); heroLondon();
    var svc = document.getElementById('svc');
    if (svc && /^#t-/.test(location.hash)) fixWords(svc);
    stackTables(document);
    tabGrid();
  }

  var tm = [];
  function schedule() {
    tm.forEach(clearTimeout); tm = [];
    [120, 700, 1800].forEach(function (d) { tm.push(setTimeout(run, d)); });
  }
  window.addEventListener('hashchange', schedule);
  /* late-built rows (home, rails) appear while scrolling: re-run at most every 1.5 s, passive */
  var lastScroll = 0;
  window.addEventListener('scroll', function () { var n = Date.now(); if (n - lastScroll < 1500) return; lastScroll = n; setTimeout(run, 250); }, { passive: true });
  document.addEventListener('click', function () { schedule(); }, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', schedule); else schedule();
  window.addEventListener('load', schedule);
})();
