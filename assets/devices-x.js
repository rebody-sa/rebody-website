/* Rebody London — device showcase on the technology page (#devices).
   Each featured device on its own: a dark stage that turns 360° (CRISTAL Pro) and opens up "inside" (both devices),
   driven by scroll, by dragging the stage, or by the slider; then its numbers, its specs and its applicators.
   Hooks on the 'rb:dev' event that app.js fires after it renders the device card, so app.js / index.html stay untouched. */
(function () {
  var AR = function () { return document.documentElement.lang === 'ar'; };
  var t = function (o) { return o ? (AR() ? o.ar : o.en) : ''; };
  var B = 'assets/devx/';
  var DX = {
    cristal: {
      tone: 'cool', name: 'CRISTAL', em: 'Pro', ghost: '−12°C',
      eyebrow: { ar: 'تقنية التبريد الفرنسية · Deleo', en: 'French cooling technology · Deleo' },
      sub: { ar: 'تبريد دقيق يستهدف طبقة الدهون في المنطقة المعالَجة، برأسٍ يحيط بها من كل الجهات.', en: 'Precise cooling that targets the fat layer in the treated area, with an applicator that surrounds it on every side.' },
      modes: [{ k: 'turn', sp: 'tt.webp', n: 40, cols: 5, w: 570, h: 501, l: { ar: '360°', en: '360°' } }, { k: 'in', sp: 'c.webp', n: 60, cols: 6, w: 480, h: 540, l: { ar: 'من الداخل', en: 'Inside' } }],
      stat: { v: '20–25', u: '%', l: { ar: 'متوسط تقليل سماكة طبقة الدهون في المنطقة بحسب الشركة المصنّعة، وتظهر النتيجة خلال 8–12 أسبوعًا. تختلف النتائج من شخص لآخر.', en: 'Average reduction in the thickness of the fat layer in the area, according to the manufacturer, with results showing within 8–12 weeks. Results vary from person to person.' } },
      specs: [
        [{ ar: 'تبريد قوي', en: 'Powerful cooling' }, { ar: 'يصل إلى −12°C', en: 'Down to −12°C' }],
        [{ ar: 'تبريد متجانس', en: 'Even cooling' }, { ar: 'تبريد 360° بتقنية CCDS™', en: '360° cooling with CCDS™' }],
        [{ ar: 'أكثر من منطقة', en: 'Several areas' }, { ar: '4 مناطق في جلسة واحدة', en: '4 areas in one session' }],
        [{ ar: 'رأس لكل منطقة', en: 'An applicator for each area' }, { ar: '8 رؤوس، من الذقن إلى الفخذ', en: '8 applicators, from chin to thigh' }],
        [{ ar: 'ثبات وراحة', en: 'Stable and comfortable' }, { ar: 'شفط لطيف يثبّت المنطقة أثناء التبريد', en: 'Gentle suction holds the area while it cools' }],
        [{ ar: 'صناعة فرنسية', en: 'Made in France' }, { ar: 'من Deleo · علامة المطابقة الأوروبية CE', en: 'By Deleo · European CE mark' }]
      ],
      headsT: { ar: '8 رؤوس أصلية · 4 تعمل معًا', en: '8 original applicators · 4 work together' },
      heads: [
        ['agathe', 'AGATE', { ar: 'الذقن', en: 'Chin' }], ['emerald', 'EMERALD', { ar: 'الذراعان والبطن', en: 'Arms and belly' }],
        ['ruby', 'RUBY', { ar: 'البطن', en: 'Belly' }], ['amethys', 'AMETHYST', { ar: 'المناطق المسطّحة', en: 'Flat areas' }],
        ['jade', 'JADE', { ar: 'الذراعان وخط حمّالة الصدر', en: 'Arms and bra line' }], ['sapphire', 'SAPPHIRE', { ar: 'البطن والخاصرتان', en: 'Belly and flanks' }],
        ['topaz', 'TOPAZ', { ar: 'الفخذان', en: 'Thighs' }], ['amber', 'AMBER', { ar: 'الركبتان والكاحلان', en: 'Knees and ankles' }]
      ]
    },
    venus: {
      tone: 'warm', name: 'VENUS', em: 'Legacy', ghost: '(MP)²',
      eyebrow: { ar: 'شدّ البشرة وتنسيق القوام بالحرارة · Venus Concept', en: 'Skin tightening and contouring with heat · Venus Concept' },
      sub: { ar: 'ترددات راديوية متعددة الأقطاب ونبضات مغناطيسية، في جلسة مريحة تعود بعدها إلى يومك مباشرة.', en: 'Multi-polar radio frequency and magnetic pulses, in a comfortable session you go straight back to your day after.' },
      modes: [{ k: 'still', img: 'venus.webp', l: { ar: 'الجهاز', en: 'Device' } }, { k: 'in', sp: 'v.webp', n: 60, cols: 6, w: 480, h: 540, l: { ar: 'من الداخل', en: 'Inside' } }],
      stat: { v: '39–45', u: '°C', l: { ar: 'دفء مريح بين 39 و45 درجة مئوية على سطح البشرة.', en: 'Comfortable warmth between 39 and 45°C on the surface of the skin.' } },
      specs: [
        [{ ar: 'تقنية مزدوجة', en: 'Dual technology' }, { ar: '(MP)²: ترددات راديوية متعددة الأقطاب ونبضات مغناطيسية', en: '(MP)²: multi-polar radio frequency and magnetic pulses' }],
        [{ ar: 'شفط نبضي', en: 'Pulsed suction' }, { ar: 'VariPulse™ يوصل الدفء إلى العمق', en: 'VariPulse™ carries the warmth deeper' }],
        [{ ar: 'حرارة محسوبة', en: 'Controlled heat' }, { ar: 'حسّاسات تقيس الحرارة باستمرار', en: 'Sensors track the temperature all the time' }],
        [{ ar: 'مُجاز من FDA', en: 'FDA-cleared' }, { ar: 'لتحسين مظهر السيلوليت وتجاعيد الوجه', en: 'To improve the look of cellulite and facial wrinkles' }],
        [{ ar: 'جلسة مريحة', en: 'A comfortable session' }, { ar: '15–30 دقيقة', en: '15–30 minutes' }],
        [{ ar: 'برنامج واضح', en: 'A clear programme' }, { ar: '6–8 جلسات أسبوعية', en: '6–8 weekly sessions' }]
      ],
      headsT: { ar: 'مقابض للوجه والجسم', en: 'Handpieces for face and body' },
      heads: [['4d_body', '4D BODY', { ar: 'الجسم: البطن والفخذان والأرداف', en: 'Body: belly, thighs, buttocks' }], ['diamondpolar', 'DIAMONDPOLAR', { ar: 'الوجه والرقبة', en: 'Face and neck' }]]
    }
  };

  window.RB_DX = DX;
  function vids(id) {
    var L = ((window.REBODY || {}).videos || {})[id] || []; if (!L.length) return '';
    return '<p class="dx-ht">' + (AR() ? 'فيديوهات من عيادة ريبودي' : 'Videos from a Rebody clinic') + '</p><div class="dx-vids">' + L.map(function (v) { return '<figure><video controls playsinline preload="none" poster="' + v.poster + '"><source src="' + v.src + '" type="video/mp4"></video><figcaption>' + (AR() ? v.ar : v.en) + '</figcaption></figure>'; }).join('') + '</div>';
  }
  var cache = {};
  function img(src) { if (cache[src]) return cache[src]; var i = new Image(); i.decoding = 'async'; i.src = src; cache[src] = i; return i; }

  function build(card, id) {
    var d = DX[id]; if (!d) return;
    var old = card.querySelector('.dx'); if (old && old.dataset.id === id && old.dataset.lang === (AR() ? 'ar' : 'en')) return;
    if (old) old.remove();
    card.classList.add('dx-on');
    var w = document.createElement('div'); w.className = 'dx dx-' + d.tone; w.dataset.id = id; w.dataset.lang = AR() ? 'ar' : 'en';
    w.innerHTML =
      '<div class="dx-stage" tabindex="0" aria-label="' + (AR() ? 'اسحب لتدوير الجهاز' : 'Drag to turn the device') + '">' +
        '<p class="dx-ghost" dir="ltr">' + d.ghost + '</p><canvas class="dx-cv" width="760" height="760"></canvas><i class="dx-glow"></i>' +
        '<div class="dx-head"><p class="dx-eb">' + t(d.eyebrow) + '</p><h3 class="dx-name" dir="ltr">' + d.name + ' <em>' + d.em + '</em></h3></div>' +
        '<div class="dx-ctl"><div class="dx-modes" role="tablist">' + d.modes.map(function (m, i) { return '<button type="button" role="tab" data-m="' + i + '" aria-selected="' + (i === 0) + '">' + t(m.l) + '</button>'; }).join('') + '</div>' +
        '<input class="dx-range" type="range" min="0" max="1000" value="0" aria-label="' + (AR() ? 'تحكّم في الحركة' : 'Control the motion') + '"></div>' +
        '<span class="dx-hint">' + (AR() ? 'اسحب أو مرّر' : 'Drag or scroll') + '</span>' +
      '</div>' +
      '<p class="dx-sub">' + t(d.sub) + '</p>' +
      '<div class="dx-stat"><b dir="ltr">' + d.stat.v + '<small>' + d.stat.u + '</small></b><span>' + t(d.stat.l) + '</span></div>' +
      '<ol class="dx-specs">' + d.specs.map(function (s, i) { return '<li><i>' + String(i + 1).padStart(2, '0') + '</i><b>' + t(s[0]) + '</b><span>' + t(s[1]) + '</span></li>'; }).join('') + '</ol>' +
      vids(id) + '<div class="dx-heads"><p class="dx-ht">' + t(d.headsT) + '</p><div class="dx-row">' + d.heads.map(function (h, i) { return '<figure class="dx-hd"><span class="dx-n">' + (i + 1) + '</span><img src="' + B + 'heads/' + h[0] + '.webp" alt="" loading="lazy"><figcaption><b dir="ltr">' + h[1] + '</b><span>' + t(h[2]) + '</span></figcaption></figure>'; }).join('') + '</div></div>';
    // replace the photo at the top of the card with the stage, keep the rest of the card (name, text, book button)
    var pic = card.querySelector('.dv-img, picture, .gc-img'); var top = pic && (pic.closest('picture') || pic);
    if (top && top.parentNode === card) card.replaceChild(w, top); else card.insertBefore(w, card.firstChild);
    card.querySelectorAll('.bigico').forEach(function (e) { e.style.display = 'none'; });
    d.modes.forEach(function (m) { img(B + (m.sp || m.img)); });
    run(w, d);
  }

  function run(w, d) {
    var cv = w.querySelector('.dx-cv'), cx = cv.getContext('2d'), range = w.querySelector('.dx-range'), stage = w.querySelector('.dx-stage');
    var mode = 0, p = 0, user = false, last = -1, lastMode = -1;
    function draw() {
      var m = d.modes[mode], im = img(B + (m.k === 'still' ? m.img : m.sp));
      if (!im.complete || !im.naturalWidth) { im.onload = function () { last = -1; draw(); }; return; }
      var k = m.k === 'still' ? 0 : Math.max(0, Math.min(m.n - 1, Math.round(p * (m.n - 1))));
      var key = mode + ':' + k; if (key === last) return; last = key;
      var sx = 0, sy = 0, sw = im.naturalWidth, sh = im.naturalHeight;
      if (m.k !== 'still') { sx = (k % m.cols) * m.w; sy = Math.floor(k / m.cols) * m.h; sw = m.w; sh = m.h; }
      cx.clearRect(0, 0, cv.width, cv.height);
      var s = Math.min(cv.width / sw, cv.height / sh) * (m.k === 'still' ? 0.86 : 1.06), dw = sw * s, dh = sh * s;
      cx.drawImage(im, sx, sy, sw, sh, (cv.width - dw) / 2, (cv.height - dh) / 2 + (m.k === 'still' ? 20 : 0), dw, dh);
    }
    function set(v) { p = Math.max(0, Math.min(1, v)); range.value = Math.round(p * 1000); draw(); }
    w.querySelectorAll('[data-m]').forEach(function (b) {
      b.onclick = function () { mode = +b.dataset.m; w.querySelectorAll('[data-m]').forEach(function (x) { x.setAttribute('aria-selected', x === b); }); stage.classList.toggle('is-still', d.modes[mode].k === 'still'); user = false; last = -1; tick(); };
    });
    range.oninput = function () { user = true; set(range.value / 1000); };
    var drag = null;
    stage.addEventListener('pointerdown', function (e) { if (e.target.closest('button,input')) return; drag = { x: e.clientX, p: p }; user = true; stage.setPointerCapture(e.pointerId); stage.classList.add('is-drag'); });
    stage.addEventListener('pointermove', function (e) { if (!drag) return; var dx = (e.clientX - drag.x) / stage.clientWidth * (AR() ? -1 : 1); set(drag.p + dx * 1.3); });
    var end = function () { drag = null; stage.classList.remove('is-drag'); }; stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
    stage.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { user = true; set(p + ((e.key === 'ArrowRight') !== AR() ? 0.05 : -0.05)); e.preventDefault(); } });
    // scroll-linked: while the stage crosses the screen, the device turns / opens (until the visitor takes over)
    function tick() {
      if (!w.isConnected) { removeEventListener('scroll', tick); return; }
      if (user || d.modes[mode].k === 'still') { draw(); return; }
      var r = stage.getBoundingClientRect(), vh = innerHeight;
      set((vh - r.top) / (vh + r.height) * 1.25 - 0.1);
    }
    addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick);
    stage.classList.toggle('is-still', d.modes[0].k === 'still');
    tick();
  }

  function enhance() {
    if ((document.documentElement.dataset.page || '') !== 'devices' && location.hash.indexOf('devices') < 0) return;
    var card = document.getElementById('dvCard'); if (!card) return;
    var sel = document.querySelector('[data-dv][aria-pressed="true"]'); var id = sel && sel.dataset.dv;
    if (DX[id]) build(card, id); else card.classList.remove('dx-on');
  }
  addEventListener('rb:dev', function () { setTimeout(enhance, 0); });
  addEventListener('hashchange', function () { setTimeout(enhance, 400); });
  new MutationObserver(function () { setTimeout(enhance, 50); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  if (document.readyState !== 'loading') setTimeout(enhance, 500); else addEventListener('DOMContentLoaded', function () { setTimeout(enhance, 500); });
})();
