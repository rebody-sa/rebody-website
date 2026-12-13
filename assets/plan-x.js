/* Rebody London — "Design your own programme" page (#plan), redesigned on top of app.js's plan builder.
   Adds its own hero (steps + goal cards), turns the quick picks into picture cards, a savings meter with the
   6 / 10-session milestones and "goes well with your plan" suggestions. app.js keeps the plan state and prices;
   this file only re-styles and clicks app.js's own buttons, so nothing in app.js / index.html changes. */
(function () {

  /* Arabic number agreement: 3 to 10 take the plural, 1, 2 and 11+ the singular */
  function arCnt(n, one, two, pl, sg) { return n === 1 ? one : n === 2 ? two : (n % 100 >= 3 && n % 100 <= 10) ? n + ' ' + pl : n + ' ' + sg; }
  function isAr() { return (document.documentElement.lang || '').slice(0, 2) === 'ar'; }
  var TX = {
    ar: { k: 'برنامجك الخاص', t: 'صمّم برنامجك بنفسك', s: 'اختر هدفك، ثم أضف الخدمات وعدد الجلسات، وشاهد السعر والتوفير مباشرة. يراجع المختص الخطة معك في الاستشارة.', s1: 'اختر هدفك', s2: 'أضف الخدمات والجلسات', s3: 'راجع واحجز', goal: 'ما هدفك؟', n: 'خدمة', add6: 'أضف {n} جلسات أخرى لتوفّر 10%', add10: 'أضف {n} جلسات أخرى لتوفّر 15%', max: 'حصلت على أعلى توفير: 15%', ses: 'جلسة في خطتك', pair: 'يُكمّل خطتك', pairS: 'خدمات تُجمع عادة مع ما اخترته', addB: 'أضف', yours: 'خطتك', pick: 'اختر الخدمات', m0: 'بدون خصم', m6: '6 جلسات · 10%', m10: '10 جلسات · 15%' },
    en: { k: 'Your own programme', t: 'Design your programme', s: 'Choose your goal, add treatments and sessions, and see the price and savings instantly. Your specialist reviews the plan with you at consultation.', s1: 'Choose your goal', s2: 'Add treatments and sessions', s3: 'Review and book', goal: 'What is your goal?', n: 'treatments', add6: 'Add {n} more sessions to save 10%', add10: 'Add {n} more sessions to save 15%', max: 'You have the top saving: 15%', ses: 'sessions in your plan', pair: 'Goes well with your plan', pairS: 'Treatments often paired with what you chose', addB: 'Add', yours: 'Your plan', pick: 'Choose treatments', m0: 'No discount', m6: '6 sessions · 10%', m10: '10 sessions · 15%' }
  };
  function L() { return document.documentElement.lang === 'ar' ? TX.ar : TX.en; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function tr(k) { var T = window.I18N || {}, l = document.documentElement.lang || 'en'; return (T[l] && T[l][k]) || (T.en && T.en[k]) || k; }
  function media(kind, id) { var M = window.RB_MEDIA || {}, S = window.RB_STOCK || {}, k = (M[kind] || {})[id] || (S[kind] || {})[id], m = k && ((M.img || {})[k] || (S.img || {})[k]); return m ? (m.s800 || m.s || '') : ''; }
  var ICON = { face: '◐', skin: '✦', body: '◍', laser: '✺', hair: '❋' };

  function hero() {
    var sec = document.getElementById('plan'); if (!sec) return;
    var l = L(), key = document.documentElement.lang, h = document.getElementById('plxHero');
    if (h && h.dataset.l === key) return; if (h) h.remove();
    var C = window.REBODY || {}, cats = (C.categories || []).filter(function (c) { return c.id !== 'consult' && c.id !== 'surgery'; });
    h = document.createElement('div'); h.id = 'plxHero'; h.className = 'plx-hero'; h.dataset.l = key;
    h.innerHTML = '<div class="wrap plx-hin"><div class="plx-ht"><div class="plx-k"><i></i>' + esc(l.k) + '</div><h1>' + esc(l.t) + '</h1><div class="plx-s">' + esc(l.s) + '</div>' +
      '<ol class="plx-steps"><li class="on"><b>1</b><span>' + esc(l.s1) + '</span></li><li><b>2</b><span>' + esc(l.s2) + '</span></li><li><b>3</b><span>' + esc(l.s3) + '</span></li></ol></div>' +
      '<div class="plx-goals"><p>' + esc(l.goal) + '</p><div>' + cats.map(function (c, i) { var im = media('cats', c.id), n = (C.treatments || []).filter(function (t) { return t.cat === c.id; }).length;
        return '<button type="button" class="plx-goal" data-goal="' + c.id + '" style="--i:' + i + '">' + (im ? '<img src="' + im + '" alt="" loading="lazy">' : '') + '<span class="plx-gi">' + (ICON[c.id] || '•') + '</span><span class="plx-gt"><b>' + esc(tr('c_' + c.id)) + '</b><small>' + (isAr() ? arCnt(n, 'خدمة واحدة', 'خدمتان', 'خدمات', 'خدمة') : n + ' ' + esc(l.n)) + '</small></span></button>'; }).join('') + '</div></div></div>';
    sec.parentNode.insertBefore(h, sec);
    requestAnimationFrame(function () { h.classList.add('go'); });
    h.querySelectorAll('[data-goal]').forEach(function (b) { b.addEventListener('click', function () {
      var d = document.querySelector('#plist .qg[data-qc="' + b.dataset.goal + '"]'); if (d) { d.open = true; d.dispatchEvent(new Event('toggle')); }
      h.querySelectorAll('.plx-goal').forEach(function (o) { o.classList.toggle('on', o === b); });
      var t = document.querySelector('#plist .qpick') || document.getElementById('plist'); if (t) scrollTo({ top: t.getBoundingClientRect().top + scrollY - 110, behavior: 'smooth' });
    }); });
    var hd = sec.querySelector('.sec-head'); if (hd) hd.classList.add('plx-hide');
  }

  function sessions() { var s = 0; document.querySelectorAll('#plist .prow').forEach(function (r) { var o = r.querySelector('output'); var n = o ? parseInt(o.textContent, 10) || 0 : 0; var t = ((window.REBODY || {}).treatments || []).filter(function (z) { return z.id === r.dataset.id; })[0]; if (!t || t.cat !== 'surgery') s += n; }); return s; }

  function decorate() {
    var P = document.getElementById('plist'); if (!P) return;
    var l = L();
    // picture on each quick-pick button
    P.querySelectorAll('[data-qp]').forEach(function (b) { if (b.querySelector('.plx-qi')) return; var im = media('treat', b.dataset.qp); b.insertAdjacentHTML('afterbegin', '<span class="plx-qi">' + (im ? '<img src="' + im + '" alt="" loading="lazy">' : '') + '</span>'); b.classList.add('plx-qp'); });
    // step state
    var n = sessions(), has = P.querySelectorAll('.prow').length;
    document.querySelectorAll('.plx-steps li').forEach(function (li, i) { li.classList.toggle('on', i === 0 || (i === 1 && has) || (i === 2 && n >= 1)); });
    // "goes well with your plan"
    var ids = [].map.call(P.querySelectorAll('.prow'), function (r) { return r.dataset.id; }), old = P.querySelector('.plx-pair');
    var want = [], D = (window.RB_DEV || {}).list || [], CB = window.RB_COMBO || {};
    ids.forEach(function (id) { D.forEach(function (d) { if ((d.tx || []).indexOf(id) >= 0) (CB[d.id] || []).forEach(function (c) { var z = D.filter(function (q) { return q.id === c[0]; })[0]; (z && z.tx || []).forEach(function (t) { if (ids.indexOf(t) < 0 && want.indexOf(t) < 0 && P.querySelector('[data-qp="' + t + '"]')) want.push(t); }); }); }); });
    want = want.slice(0, 4);
    var sig = want.join(',') + '|' + document.documentElement.lang;
    if (old && old.dataset.sig === sig) { } else {
      if (old) old.remove();
      if (want.length) {
        var qp = P.querySelector('.qpick'), box = document.createElement('div'); box.className = 'plx-pair'; box.dataset.sig = sig;
        box.innerHTML = '<div class="plx-ph"><b>' + esc(l.pair) + '</b><small>' + esc(l.pairS) + '</small></div><div class="plx-pg">' + want.map(function (t) { var im = media('treat', t), src = P.querySelector('[data-qp="' + t + '"] em'); return '<button type="button" class="plx-pc" data-pair="' + t + '">' + (im ? '<img src="' + im + '" alt="" loading="lazy">' : '<span class="plx-ph0"></span>') + '<span><b>' + esc(tr('t_' + t)) + '</b>' + (src ? '<small>' + esc(src.textContent) + '</small>' : '') + '</span><i>+ ' + esc(l.addB) + '</i></button>'; }).join('') + '</div>';
        if (qp) P.insertBefore(box, qp); else P.appendChild(box);
        box.querySelectorAll('[data-pair]').forEach(function (b) { b.addEventListener('click', function () { var o = P.querySelector('[data-qp="' + b.dataset.pair + '"]'); if (o) o.click(); }); });
      }
    }
    // savings meter
    var sum = document.querySelector('#plan .sum'); if (!sum) return;
    var m = sum.querySelector('.plx-meter');
    if (!m) { m = document.createElement('div'); m.className = 'plx-meter'; var bar = sum.querySelector('.bar'); if (bar) bar.after(m); else sum.prepend(m); }
    var pct = Math.min(100, n * 10), msg = n >= 10 ? l.max : (function (k, pct) { if (isAr()) return 'أضف ' + arCnt(k, 'جلسة واحدة', 'جلستين', 'جلسات أخرى', 'جلسة أخرى') + ' لتوفّر ' + pct; return 'Add ' + k + ' more session' + (k === 1 ? '' : 's') + ' to save ' + pct; })(n >= 6 ? 10 - n : 6 - n, n >= 6 ? '15%' : '10%');
    var html = '<div class="plx-mh"><b>' + n + '</b><span>' + esc(isAr() ? ((n % 100 >= 3 && n % 100 <= 10) ? 'جلسات في خطتك' : 'جلسة في خطتك') : l.ses) + '</span></div><div class="plx-track"><i style="width:' + pct + '%"></i><span class="plx-dot' + (n >= 6 ? ' on' : '') + '" style="--at:60%">10%</span><span class="plx-dot' + (n >= 10 ? ' on' : '') + '" style="--at:100%">15%</span></div><p class="plx-msg' + (n >= 10 ? ' top' : '') + '">' + esc(msg) + '</p>';
    if (m.dataset.h !== html) { m.dataset.h = html; m.innerHTML = html; }
  }

  // Rebody X banner: fanned product stack, saving badge and a shop button (owner, 10 Dec 2026)
  function xHero() {
    document.querySelectorAll('.x-hero').forEach(function (h) {
      var ar = document.documentElement.lang === 'ar', key = ar ? 'ar' : 'en';
      if (h.dataset.plx === key) return; h.dataset.plx = key; h.classList.add('plx-x');
      var P = h.querySelector('.x-packs'); if (!P) return;
      P.removeAttribute('id'); P.innerHTML = ['control', 'ananas', 'greencoffee', 'detox', 'balance'].map(function (k, i) { return '<img class="plx-xp" style="--i:' + i + '" src="assets/products/' + k + '.webp" alt="" loading="lazy">'; }).join('') +
        '<span class="plx-xbadge"><small>' + (ar ? 'وفّر حتى' : 'Save up to') + '</small><b>30%</b></span>';
      var txt = h.firstElementChild, old = h.querySelector('.plx-xcta'); if (old) old.remove();
      if (txt) txt.insertAdjacentHTML('beforeend', '<div class="plx-xcta"><a class="btn btn-coral" href="#x">' + (ar ? 'تسوّق العروض' : 'Shop the offers') + ' ↗</a><a class="btn btn-line" href="#prime">' + (ar ? 'كل المنتجات' : 'All products') + '</a></div>');
    });
  }
  // category cards: show 4 treatments, then a "more" button (owner, 10 Dec 2026)
  function cMore() {
    var ar = document.documentElement.lang === 'ar';
    document.querySelectorAll('.ccard ul').forEach(function (u) {
      var card = u.closest('.ccard'), li = [].slice.call(u.children).filter(function (e) { return e.tagName === 'LI'; });
      var m = /(\d+)\s*(treatments|خدم|علاج|traitement|Behandl)/i.exec(card.textContent), total = m ? +m[1] : li.length, extra = total - Math.min(4, li.length);
      var sig = total + ':' + li.length + (ar ? 'a' : 'e'); if (u.dataset.plxm === sig) return; u.dataset.plxm = sig;
      u.classList.toggle('plx-cl', li.length > 4);
      var b = u.nextElementSibling && u.nextElementSibling.classList.contains('plx-more') ? u.nextElementSibling : null;
      if (extra <= 0) { if (b) b.remove(); return; }
      if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'plx-more'; u.after(b);
        b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); var go = card.querySelector('.btn, a[href]'); if (go) go.click(); }); }
      b.textContent = ar ? '+ خدمات أخرى' : '+ More services';
    });
  }
  var mo, tm;
  function run() { xHero(); cMore(); if (document.documentElement.dataset.page !== 'plan') return; hero(); decorate();
    var P = document.getElementById('plist'); if (P && !P._plx) { P._plx = 1; mo = new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(decorate, 30); }); mo.observe(P, { childList: true, subtree: true, characterData: true }); } }
  addEventListener('rb:page', function () { setTimeout(run, 0); });


  /* services and offers rows: mouse wheel moves the cards sideways, smoothly, then hands back to the page at the ends */
  function wheelRow(id) {
    var w = document.getElementById(id); if (!w || w._plxw) return; w._plxw = 1;
    var tgt = null, raf = 0;
    var vis = function () { return document.documentElement.dir === 'rtl'; }, rb = function () { return getComputedStyle(w).direction === 'rtl'; };
    var tick = function () { var d = tgt - w.scrollLeft; if (Math.abs(d) < .6) { w.scrollLeft = tgt; tgt = null; return; } w.scrollLeft += d * .18; raf = requestAnimationFrame(tick); };
    w.addEventListener('wheel', function (e) {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      var max = w.scrollWidth - w.clientWidth; if (max < 4) return;
      var dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY, dir = vis() ? -1 : 1;
      var lo = rb() ? -max : 0, hi = rb() ? 0 : max, cur = tgt == null ? w.scrollLeft : tgt, nxt = Math.max(lo, Math.min(hi, cur + dir * dy * 1.1));
      if (Math.abs(nxt - cur) < 1) return; /* at the end: let the page scroll */
      e.preventDefault(); e.stopPropagation(); tgt = nxt; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    }, { passive: false });
    w.addEventListener('pointerdown', function () { tgt = null; cancelAnimationFrame(raf); });
  }
  function noDash() { document.querySelectorAll('.gc-dash').forEach(function (d) { if (d.firstChild) d.textContent = ''; if (d.style.display !== 'none') d.style.display = 'none'; });
    var ar = document.documentElement.lang === 'ar', tw = document.createTreeWalker(document.querySelector('main') || document.body, NodeFilter.SHOW_TEXT, { acceptNode: function (t) { return /\s\u2014\s/.test(t.nodeValue) && !(t.parentNode.closest && t.parentNode.closest('script,style,textarea')) ? 1 : 2; } }), L = [];
    while (tw.nextNode()) L.push(tw.currentNode);
    L.forEach(function (t) { t.nodeValue = t.nodeValue.replace(/\s+\u2014\s+/g, ar ? '، ' : ', '); }); }

  /* one slider control for every card row: round right/left arrows, progress line, counter */
  var NAVS = ['#catsWrap', '#offers', '.rtrack', '.mtrack', '.plx-ba2'];
  function navAll() { NAVS.forEach(function (q) { document.querySelectorAll(q).forEach(navCtl); }); document.querySelectorAll('.plx-nav').forEach(function (n) { n._upd && n._upd(); }); }
  function navCtl(box) {
    if (!box || box._plxn || !box.offsetParent) return;
    var kids = function () { var t = box.querySelector('.htrack,.offers') || box, a = [].filter.call(t.children, function (k) { return k.offsetWidth > 40; }); return a; };
    if (kids().length < 2) return; box._plxn = 1;
    var arr = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var n = document.createElement('div'); n.className = 'plx-nav'; n.setAttribute('dir', 'ltr');
    n.innerHTML = '<button type="button" class="pn-b pn-l" aria-label="Left">' + arr + '</button><span class="pn-tr"><i class="pn-f"></i></span><span class="pn-c"><b>01</b><span> / 01</span></span><button type="button" class="pn-b pn-r" aria-label="Right">' + arr + '</button>';
    var sec = box.closest('section'), head = (box.id === 'catsWrap' || box.id === 'offers') && sec && sec.querySelector('.sec-head');
    if (head) { head.appendChild(n); head.classList.add('plx-hasnav'); } else { n.classList.add('pn-under'); box.parentNode.insertBefore(n, box.nextSibling); }
    var rtlBox = function () { return getComputedStyle(box).direction === 'rtl'; };
    var rtlPage = function () { return document.documentElement.dir === 'rtl'; };
    var vis = function () { var max = box.scrollWidth - box.clientWidth; if (max < 2) return 0; var x = rtlBox() ? box.scrollLeft + max : box.scrollLeft; return Math.max(0, Math.min(1, x / max)); };
    var upd = function () {
      var v = vis(), max = box.scrollWidth - box.clientWidth, k = kids().length, f = rtlPage() ? 1 - v : v;
      n.classList.toggle('pn-off', max < 4);
      n.querySelector('.pn-f').style.width = Math.max(8, f * 100) + '%';
      n.querySelector('.pn-f').style.cssText += rtlPage() ? ';right:0;left:auto' : ';left:0;right:auto';
      var R = box.getBoundingClientRect(), ks = kids(), idx = 0, rp = rtlPage();
      ks.forEach(function (c, i) { var r = c.getBoundingClientRect(); if (rp ? r.right <= R.right + 6 && (!idx && !ks._x || r.right > ks._x) : r.left >= R.left - 6 && (!idx && !ks._x || r.left < ks._x)) { ks._x = rp ? r.right : r.left; idx = i; } });
      if (v > .995 && !rp || v < .005 && rp) idx = k - 1;
      n.querySelector('.pn-c b').textContent = String(idx + 1).padStart(2, '0');
      n.querySelector('.pn-c span').textContent = ' / ' + String(k).padStart(2, '0');
      n.querySelector('.pn-l').disabled = v < .005; n.querySelector('.pn-r').disabled = v > .995;
    };
    n._upd = upd;
    var go = function (d) { var c = kids()[0], w = c ? c.getBoundingClientRect().width + 18 : 320; box.scrollBy({ left: d * w, behavior: 'smooth' }); };
    n.querySelector('.pn-l').onclick = function () { go(-1); }; n.querySelector('.pn-r').onclick = function () { go(1); };
    var tr = n.querySelector('.pn-tr'), seek = function (x) { var r = tr.getBoundingClientRect(), f = Math.max(0, Math.min(1, (x - r.left) / r.width)), max = box.scrollWidth - box.clientWidth; if (rtlPage()) f = 1 - f; var v = rtlPage() ? 1 - f : f; box.scrollLeft = rtlBox() ? v * max - max : v * max; };
    tr.addEventListener('pointerdown', function (e) { tr.setPointerCapture(e.pointerId); n.classList.add('drag'); seek(e.clientX); });
    tr.addEventListener('pointermove', function (e) { if (n.classList.contains('drag')) seek(e.clientX); });
    tr.addEventListener('pointerup', function () { n.classList.remove('drag'); });
    box.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); setTimeout(upd, 100); setTimeout(upd, 900);
  }

  /* before / after grids: two rows at most, moved sideways with arrows, drag or wheel */
  function baLimit() { var _pg = document.documentElement.dataset.page; if (baLimit._pg === _pg && Date.now() - (baLimit._t || 0) < 2000) return; baLimit._pg = _pg; baLimit._t = Date.now();
    document.querySelectorAll('#resGrid, .res-grid, .sv-ba').forEach(function (g) {
      if (!g.offsetParent) return;
      var items = [].filter.call(g.children, function (c) { return c.tagName === 'FIGURE' || c.classList.contains('ba'); });
      var desk = innerWidth > 760;
      var sg = items.length + '|' + (items[0] ? items[0].innerHTML.length : 0); if (g._bas2 !== sg) { g._bas2 = sg; g._bst = Date.now(); }
      g.classList.toggle('plx-ba2', desk && items.length > 1);
      if (Date.now() - (g._bst || 0) < 1500) { var sb = g.style.scrollBehavior; g.style.scrollBehavior = 'auto'; g.scrollLeft = 0; g.style.scrollBehavior = sb; }
      if (!g.id) g.id = 'plxba' + Math.random().toString(36).slice(2, 7);
      if (desk && items.length > 1) { wheelRow(g.id); navCtl(g); }
      var n = g.parentNode.querySelector('.plx-nav.pn-under'); if (n && n._upd) n._upd();
    });
  }
  addEventListener('resize', function () { clearTimeout(baLimit.t); baLimit.t = setTimeout(baLimit, 150); });

  /* Arabic pages: keep English brand names in their own order (e.g. «Venus Legacy») */
  function latinIso() {
    if (document.documentElement.lang !== 'ar') return;
    document.querySelectorAll('main :is(h1,h2,h3,h4,.sv-t,.dxs-name,b,strong)').forEach(function (el) {
      if (el.closest('.sh-card, .pcard, .plx-uc')) return;
      if (el.querySelector('bdi.plx-l') || !/[A-Za-z][A-Za-z0-9®™+.\-]*\s+[A-Za-z0-9]/.test(el.textContent)) return;
      /* another script rewrites some titles (home package names): wrap the same text at most twice, then leave it, so the two never fight in a loop */
      var _tx = el.textContent; if (el.__plxLiT === _tx) { if ((el.__plxLiN = (el.__plxLiN || 0) + 1) > 2) return; } else { el.__plxLiT = _tx; el.__plxLiN = 0; }
      var tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), L = []; while (tw.nextNode()) L.push(tw.currentNode);
      L.forEach(function (t) { var re = /[A-Za-z][A-Za-z0-9®™+.'\-]*(?:\s+[A-Za-z0-9][A-Za-z0-9®™+.'\-]*)+/g; if (!re.test(t.nodeValue)) return; re.lastIndex = 0;
        var f = document.createDocumentFragment(), v = t.nodeValue, last = 0, m;
        while ((m = re.exec(v))) { f.appendChild(document.createTextNode(v.slice(last, m.index))); var b = document.createElement('bdi'); b.className = 'plx-l'; b.dir = 'ltr'; b.textContent = m[0]; f.appendChild(b); last = m.index + m[0].length; }
        f.appendChild(document.createTextNode(v.slice(last))); t.parentNode.replaceChild(f, t); });
    });
  }

  /* currency menu: new UAE dirham sign instead of «د.إ» */
  function aedSign() { document.querySelectorAll('#curSeg > button[data-cur="AED"]').forEach(function (b) { if (b.dataset.plxd || b.children.length > 1) return; if (/^\s*د\.إ\s*AED\s*$/.test(b.textContent)) { b.dataset.plxd = 1; b.innerHTML = '<span class="plx-dh">\u20C3</span> AED'; } }); }

  /* photo banners: golden guarantee + extra call-to-action banners in the same style */
  var BN = {
    en: { gk: 'Body-sculpting packages', gp: [['Applies to', 'Body packages'], ['Measured', 'Before and after'], ['If no change', 'Package refunded']], gb2: 'View packages',
      b1: { k: 'Not sure where to start?', h: 'One consultation, one clear plan', p: 'A clinician reviews your goals and writes one plan with one price before you start.', p1: [['Consultation', '45 min'], ['Plan', 'Written'], ['Price', 'Agreed first']], b: 'Book a consultation', l: 'Explore treatments', href: '#treatments' },
      b3: { k: 'Your plan starts here', h: 'Talk to a specialist first', p: 'Bring your questions. We check what suits you, explain the options and agree the price before any treatment.', p1: [['Consultation', '45 min'], ['Price', 'Agreed first']], b: 'Book a consultation', l: 'Build your programme', href: '#plan' },
      b2: { k: 'Your results', h: 'See the change for yourself', p: 'Compare before and after by area, then book the treatment that fits your goal.', p1: [['Areas', 'Face and body'], ['Review', 'Every visit']], b: 'Book a consultation', l: 'Before and after', href: '#results' } },
    ar: { gk: 'باقات نحت الجسم', gp: [['ينطبق على', 'باقات الجسم'], ['القياس', 'قبل وبعد'], ['إن لم تتغير', 'نعيد قيمة الباقة']], gb2: 'عرض الباقات',
      b1: { k: 'لا تعرف من أين تبدأ؟', h: 'استشارة واحدة، خطة واضحة', p: 'يراجع المختص أهدافك ويكتب لك خطة واحدة بسعر واحد قبل البدء.', p1: [['الاستشارة', '45 دقيقة'], ['الخطة', 'مكتوبة'], ['السعر', 'متفق عليه مسبقًا']], b: 'احجز استشارة', l: 'استكشف الخدمات', href: '#treatments' },
      b3: { k: 'خطتك تبدأ هنا', h: 'تحدّث مع مختص أولًا', p: 'أحضر أسئلتك. نتحقق مما يناسبك ونشرح لك الخيارات ونتفق على السعر قبل أي علاج.', p1: [['الاستشارة', '45 دقيقة'], ['السعر', 'متفق عليه مسبقًا']], b: 'احجز استشارة', l: 'صمّم برنامجك الخاص', href: '#plan' },
      b2: { k: 'نتائجك', h: 'شاهد التغيير بنفسك', p: 'قارن قبل وبعد حسب المنطقة، ثم احجز العلاج المناسب لهدفك.', p1: [['المناطق', 'الوجه والجسم'], ['المتابعة', 'في كل زيارة']], b: 'احجز استشارة', l: 'قبل وبعد', href: '#results' } } };
  function bnL() { return BN[document.documentElement.lang === 'ar' ? 'ar' : 'en']; }
  function pills(a) { return '<div class="plx-bn-pills">' + a.map(function (x) { return '<span><small>' + x[0] + '</small><b>' + x[1] + '</b></span>'; }).join('') + '</div>'; }
  function bookBtn(el) { el.addEventListener('click', function (e) { e.preventDefault(); var b = document.querySelector('.hdr [data-book], [data-book="consult"]'); if (b) b.click(); }); }
  function gPics() {
    var L = bnL(), g = document.getElementById('guarantee'); if (!g) return;
    g.classList.add('plx-gban');
    var w = g.querySelector('.gwrap'); if (!w) return;
    var fan = w.querySelector('.plx-gpics'); if (fan) fan.remove();
    if (w.dataset.l !== document.documentElement.lang) {
      w.dataset.l = document.documentElement.lang;
      w.querySelectorAll('.plx-bn-k,.plx-bn-pills,.plx-g2').forEach(function (x) { x.remove(); });
      var tx = w.querySelector(':scope > div:not(.seal)'); if (!tx) return;
      tx.insertAdjacentHTML('afterbegin', '<small class="plx-bn-k">' + L.gk + '</small>');
      var fine = tx.querySelector('small[data-i="g_fine"]'); (fine || tx.lastChild).insertAdjacentHTML('beforebegin', pills(L.gp));
      var btn = w.querySelector(':scope > .btn'); if (btn) btn.insertAdjacentHTML('afterend', '<a class="btn btn-line plx-g2" href="#packages">' + L.gb2 + '</a>');
    }
    banners();
  }
  function banners() {
    var L = bnL(), main = document.querySelector('main'); if (!main) return;
    [['b1', 'home', '#treatments', 'media/rebody/images/12-Service-Cards/aesthetic-consultation-1600.webp'], ['b2', 'home', '#finder', 'media/rebody/images/08-HydraFacial/hydrofacial-session-1600.webp'], ['b3', 'treatments results packages prime x devices expert clinic journal article about plan product service', 'END', 'media/rebody/images/06-Microneedling/microneedling-cheek-session-1600.webp']].forEach(function (c) {
      var anchor = c[2] === 'END' ? null : document.querySelector(c[2]); anchor = anchor && anchor.closest('section'); if (!anchor && c[2] !== 'END') return;
      var id = 'plx-' + c[0], sec = document.getElementById(id), d = L[c[0]];
      if (sec && sec.dataset.l === document.documentElement.lang) return;
      if (!sec) { sec = document.createElement('section'); sec.id = id; sec.className = 'sec plx-bn-sec'; sec.setAttribute('data-pages', c[1]); if (anchor) anchor.parentNode.insertBefore(sec, anchor.nextSibling); else var b3 = document.getElementById('plx-b3'); if (b3 && b3.parentNode === main) main.insertBefore(sec, b3); else main.appendChild(sec); }
    else { var b3b = document.getElementById('plx-b3'); if (b3b && b3b.parentNode === sec.parentNode && sec.compareDocumentPosition(b3b) & Node.DOCUMENT_POSITION_PRECEDING) sec.parentNode.insertBefore(sec, b3b); }
      sec.dataset.l = document.documentElement.lang;
      sec.innerHTML = '<div class="wrap"><div class="plx-bn" style="--img:url(\'' + c[3] + '\')"><div class="plx-bn-tx"><small class="plx-bn-k">' + d.k + '</small><h2>' + d.h + '</h2><p>' + d.p + '</p>' + pills(d.p1) + '<div class="plx-bn-act"><a class="btn btn-coral plx-bk" href="#">' + d.b + ' ↗</a><a class="btn btn-line" href="' + d.href + '">' + d.l + '</a></div></div></div></div>';
      bookBtn(sec.querySelector('.plx-bk'));
      var pg = document.documentElement.dataset.page || 'home'; sec.hidden = c[1].split(' ').indexOf(pg) < 0;
    });
  }
  addEventListener('hashchange', function () { setTimeout(function () { var pg = document.documentElement.dataset.page || 'home'; document.querySelectorAll('.plx-bn-sec').forEach(function (s) { s.hidden = s.getAttribute('data-pages').split(' ').indexOf(pg) < 0; }); }, 120); });

  /* bundle quick view: plain text facts instead of emoji */
  function pkvFix() { var EM = /[\u{1F300}-\u{1FAFF}\u2600-\u27BF]\uFE0F?\s*/gu; document.querySelectorAll('#xGrid *:not(script)').forEach(function (e) { if (e.children.length === 0 && EM.test(e.textContent)) { EM.lastIndex = 0; e.textContent = e.textContent.replace(EM, ''); } EM.lastIndex = 0; }); document.querySelectorAll('.pkv-price small:not([data-plx])').forEach(function (sm) { sm.dataset.plx = 1; var parts = sm.textContent.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]\uFE0F?/gu, '').split('·').map(function (x) { return x.trim(); }).filter(Boolean); sm.innerHTML = parts.map(function (x) { return '<span>' + x + '</span>'; }).join(''); }); }

  /* guarantee banner: real body-sculpting session video instead of the still photo */
  function gVid() { var w = document.querySelector('#guarantee.plx-gban .gwrap'); if (!w || w.querySelector('video.plx-gv')) return; var v = document.createElement('video'); v.className = 'plx-gv'; v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.preload = 'metadata'; v.poster = 'assets/media/guarantee-loop.jpg'; ['muted', 'playsinline', 'loop'].forEach(function (a) { v.setAttribute(a, ''); }); v.setAttribute('aria-hidden', 'true'); v.disablePictureInPicture = true; v.src = 'assets/media/guarantee-loop.mp4'; v.addEventListener('playing', function () { w.classList.add('plx-gv-on'); }, { once: true }); w.insertBefore(v, w.firstChild); if (window.IntersectionObserver) new IntersectionObserver(function (e) { if (e[0].isIntersecting) v.play().catch(function () {}); else v.pause(); }).observe(w); }

  /* inner page heroes: same photo-banner card as the other banners (media moved inside the card) */
  function pheroCard() { document.querySelectorAll('section.phero').forEach(function (sec) { var inn = sec.querySelector('.phero-in'), m = sec.querySelector('#pgMedia, .phero-media'); if (!inn) return; sec.classList.add('plx-pc'); if (m && m.parentElement !== inn) inn.appendChild(m); }); }

  /* inner page heroes: small pill above the title (same as the home hero) */
  function pheroPill() { var ar = document.documentElement.lang === 'ar' || document.documentElement.dir === 'rtl'; var t = ar ? 'ريبودي · عيادة تجميل' : 'Rebody · Aesthetic clinic'; document.querySelectorAll('section.phero .phero-tx').forEach(function (tx) { var e = tx.querySelector('.plx-pk'); if (!e) { e = document.createElement('div'); e.className = 'eyeb plx-pk'; e.innerHTML = '<i></i><span></span>'; tx.insertBefore(e, tx.firstChild); } var sp = e.querySelector('span'); if (sp.textContent !== t) sp.textContent = t; }); }

  /* home hero copy: no tatweel stretching in the subtitle and paragraph (owner: formatting looked off); kashida.js skips a block that holds another block */
  function heroNoK() { var add = 0; document.querySelectorAll('.hx-copy > p, .hx-copy > .hx-sub').forEach(function (el) { if (el.querySelector(':scope > dd.plx-nk')) return; var d = document.createElement('dd'); d.className = 'plx-nk'; d.hidden = true; el.appendChild(d); add = 1; }); document.querySelectorAll('.hx-copy > p').forEach(function (el) { el.childNodes.forEach(function (n) { if (n.nodeType === 3 && n.data.indexOf('\u0640') >= 0) n.data = n.data.replace(/\u0640/g, ''); }); }); if (add && window.rbKashida) setTimeout(window.rbKashida, 50); }

  /* home hero sentences (owner: tidy the wording); CQC line matches the trust section (registration in progress) */
  function heroCopy() { var T = window.I18N; if (!T) return;
    var F = {
      ar: { cart_add: 'إضافة', pkv_book: 'احجز الآن', xx_cta: 'احجز الآن', hx_s3: 'في قلب الأحساء', hero_sub: 'حقن تجميلية، عناية بالبشرة، ليزر لإزالة الشعر، نحت الجسم، تجميل الأسنان والجراحة التجميلية. عيادة واحدة وخطة مصممة لك.', hx_f1: 'منشأة صحية مرخّصة من وزارة الصحة', hx_f2: 'نتائج طبيعية', util_book: 'مواعيد في الأسبوع نفسه',
        cp_t2: 'خطة بإشراف طبيب', ab_p2: 'الفريق نفسه يتابعك من الاستشارة الأولى حتى آخر متابعة، ويعرف أهدافك وخطتك وتقدّمك.',
        tr_t: 'رعاية طبية منظَّمة، مصمَّمة لاحتياجاتك', lic_cqc: 'منشأة صحية مرخّصة من وزارة الصحة', lic_note: 'نعمل وفق أنظمة وزارة الصحة في المملكة العربية السعودية.',
        surg_note: 'تُجرى العمليات على يد جرّاحين مسجلين لدى الهيئة السعودية للتخصصات الصحية، منهم متخصصون في التجميل النسائي، في مستشفى شريك يُعلن قريبًا. تسبقها استشارة جراحية وفترة تفكير.', hd_wk: 'الاثنين إلى الجمعة', pa2: 'يمكنك سؤال المختص خلال زيارتك عن أي استفسار.', pk_tag_best: 'الأكثر طلبًا' },
      en: { cart_add: 'Add', pkv_book: 'Book now', xx_cta: 'Book now', hx_f1: 'Ministry of Health licensed facility', cp_t2: 'Doctor-led plan', ab_p2: 'The same team follows you from the first consultation to the last review. They know your goals, your plan and your progress.',
        tr_t: 'Regulated care, built around you', lic_cqc: 'Ministry of Health licensed facility', lic_note: 'We work under the regulations of the Saudi Ministry of Health.',
        surg_note: 'Surgical procedures are performed by SCFHS-registered surgeons, including specialists in cosmetic gynaecology, at a partner hospital to be announced. A surgical consultation and a cooling-off period come first.', pa2: 'Ask your clinician at your visit if you are unsure.' },
      fr: { ab_p2: 'The same team follows you from the first consultation to the last review. They know your goals, your plan and your progress.', hx_f1: 'Enregistrement CQC en cours', cp_t2: 'Plan suivi par un médecin · enregistrement CQC en cours', tr_t: 'Des soins encadrés, pensés pour vous', lic_cqc: 'Enregistrement CQC en cours', lic_note: 'L’enregistrement de la clinique auprès des autorités britanniques est en cours ; les numéros seront affichés dès leur délivrance.',
        surg_note: 'Les interventions sont réalisées par des chirurgiens inscrits au GMC, dont des spécialistes en gynécologie esthétique, dans un hôpital partenaire annoncé prochainement. Consultation chirurgicale et délai de réflexion d’abord.' },
      de: { ab_p2: 'The same team follows you from the first consultation to the last review. They know your goals, your plan and your progress.', hx_f1: 'CQC-Registrierung läuft', cp_t2: 'Ärztlich geleiteter Plan · CQC-Registrierung läuft', tr_t: 'Geregelte Behandlung, ganz auf Sie abgestimmt', lic_cqc: 'CQC-Registrierung läuft', lic_note: 'Die Registrierung der Klinik bei den britischen Aufsichtsbehörden läuft; die Nummern werden nach Erteilung angezeigt.',
        surg_note: 'Eingriffe führen GMC-registrierte Chirurgen, auch Fachärzte für ästhetische Gynäkologie, in einer Partnerklinik durch, die bald bekanntgegeben wird. Zuerst chirurgische Beratung und Bedenkzeit.' }
    };
    if (!heroCopy.done) { heroCopy.done = 1; Object.keys(F).forEach(function (l) { if (T[l]) Object.assign(T[l], F[l]); }); }
    var lang = F[(document.documentElement.lang || 'en').slice(0, 2)]; if (!lang) return;
    document.querySelectorAll('[data-i]').forEach(function (e) { var k = e.getAttribute('data-i'); if (lang[k] != null && !e.children.length && e.textContent !== lang[k]) e.textContent = lang[k]; });
    textFix(); }
  /* small text fixes the review found, applied to whatever is on screen (menus, popups and toasts too) */
  function textFix() { var ar = isAr(); document.querySelectorAll('[data-book]').forEach(function (b) { if (b.children.length) return; var t = b.textContent; if (/Book this package|احجز موعد الباقة|احجز الباقة/.test(t)) b.textContent = (ar ? 'احجز الآن' : 'Book now') + ' ↗'; });
    var R = [[/ممرضون واصفون/g, 'ممرضون مخوّلون بوصف العلاج'], [/ممرضة واصفة/g, 'ممرضة مخوّلة بوصف العلاج'], [/ممرض واصف/g, 'ممرض مخوّل بوصف العلاج'], [/ريبودي\.com/g, 'Rebody.com'], [/الإثنين/g, 'الاثنين'], [/(\d+) ظرف([،,\s])/g, '$1 ظرفًا$2'], [/بيور بيبتيد/g, 'بيور ببتيد'], [/Rebody Women Multivitamin/g, 'Rebody Women’s Multivitamin'],
      [/^أضف للسلة$/, 'إضافة'], [/^Add to basket$/, 'Add'], [/\s+—\s+/g, ar ? '، ' : ', '], [/\s—$/g, ''], [/^—\s+/g, ''], [/(\S)—(\S)/g, ar ? '$1، $2' : '$1, $2']];
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { if (n.parentNode && n.parentNode.closest && n.parentNode.closest('script,style,textarea,input')) return 2; var v = n.nodeValue; return /أضف للسلة|Add to basket|ممرض|ريبودي\.com|الإثنين|ظرف|بيبتيد|Women Multivitamin|—/.test(v) ? 1 : 2; } });
    var L = []; while (w.nextNode()) L.push(w.currentNode);
    L.forEach(function (n) { var v = n.nodeValue, o = v; if (v.trim() === '—') return; R.forEach(function (r) { v = v.replace(r[0], r[1]); }); if (v !== o) n.nodeValue = v; }); }

  /* mobile: YouTube-style section chips under the header (scrolls past the screen edge) + "More" list */
  var MT = {
    main: [['home', '#home', 'Home', 'الرئيسية'], ['treatments', '#treatments', 'Rebody Clinic', 'عيادات ريبودي'], ['prime', '#prime', 'Rebody Shop', 'متجر ريبودي'], ['health', '#health', 'Rebody Health', 'صحتك مع ريبودي'], ['journal', '#journal', 'Discover', 'اكتشف'], ['about', '#about', 'About Rebody', 'عن ريبودي']],
    more: [['results', '#results', 'Our results', 'نتائجنا', '<path d="M4 4h7v16H4zM13 4h7v16h-7z"/>'], ['devices', '#devices', 'Our technology', 'تقنياتنا', '<path d="M4 7h16M4 12h10M4 17h7"/>'], ['plan', '#plan', 'Build your plan', 'صمّم خطتك', '<path d="M5 19V9M12 19V5M19 19v-7"/>'], ['expert', '#expert', 'Ask the expert', 'اسأل الخبير', '<path d="M5 18l1.2-3.6A7 7 0 1 1 9 17.2L5 18Z"/>'], ['clinic', '#clinic', 'Our clinic', 'عيادتنا', '<path d="M4 20V9l8-5 8 5v11"/><path d="M10 20v-5h4v5"/>'], ['journal', '#journal', 'Journal', 'المجلة', '<path d="M6 4h10l3 3v13H6z"/><path d="M9 10h7M9 14h7"/>'], ['about', '#about', 'About us', 'من نحن', '<circle cx="12" cy="12" r="8"/><path d="M12 11v5M12 8h.01"/>'], ['partners', '#partners', 'Our partners', 'شركاؤنا', '<path d="M8 12l3 3 5-6"/><path d="M3 12l4-4 3 1 3-2 4 1 4 4-7 7z"/>'], ['bmi', '#bmi', 'BMI calculator', 'حاسبة كتلة الجسم', '<path d="M5 3h14v18H5z"/><path d="M8 7h8M8 12h2M12 12h2M16 12h0M8 16h2M12 16h2"/>'], ['account', '#account', 'My account', 'حسابي', '<circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c1.3-3.4 4-5 7-5s5.7 1.6 7 5"/>']]
  };
  var MT_GROUP = { service: 'treatments', clinic: 'treatments', packages: 'treatments', results: 'treatments', devices: 'treatments', product: 'prime', cart: 'prime', shop: 'prime', x: 'prime', original: 'prime', shipping: 'prime', returns: 'prime', article: 'journal', jart: 'journal', 'faq-shop': 'journal', bmi: 'health', plan: 'health', expert: 'health', account: 'health', partners: 'about', contact: 'about' };
  function mTabs() {
    var H = document.documentElement, ar = (H.lang || 'en').slice(0, 2) === 'ar', hdr = document.querySelector('.hdr'); if (!hdr) return;
    var n = document.getElementById('plxMT');
    var sig = (ar ? 'ar' : 'en') + '2';
    if (!n || n.dataset.l !== sig) {
      if (!n) { n = document.createElement('nav'); n.id = 'plxMT'; n.className = 'plx-mt'; n.setAttribute('aria-label', ar ? 'أقسام الموقع' : 'Sections'); hdr.insertAdjacentElement('afterend', n); }
      n.dataset.l = sig;
      var t = function (r) { return ar ? r[3] : r[2]; };
      n.innerHTML = '<div class="plx-mt-row">' + MT.main.map(function (r) { return '<a href="' + r[1] + '" data-mt="' + r[0] + '">' + t(r) + '</a>'; }).join('') +
        '<button type="button" class="plx-mt-more" aria-expanded="false">' + (ar ? 'المزيد' : 'More') + '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg></button></div>' +
        '<div class="plx-mt-panel" hidden>' + MT.more.map(function (r) { return '<a href="' + r[1] + '" data-mt="' + r[0] + '"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + r[4] + '</svg><span>' + t(r) + '</span></a>'; }).join('') + '</div>';
      var btn = n.querySelector('.plx-mt-more'), pan = n.querySelector('.plx-mt-panel');
      btn.onclick = function () { var open = pan.hidden; pan.hidden = !open; btn.setAttribute('aria-expanded', open ? 'true' : 'false'); n.classList.toggle('open', open); };
      n.addEventListener('click', function (e) { if (e.target.closest('a')) { pan.hidden = true; btn.setAttribute('aria-expanded', 'false'); n.classList.remove('open'); } });
    }
    var pg = H.dataset.page || 'home', g = MT_GROUP[pg] || pg, inMore = MT.more.some(function (r) { return r[0] === g; });
    n.querySelectorAll('[data-mt]').forEach(function (a) { a.classList.toggle('on', a.dataset.mt === g); });
    n.querySelector('.plx-mt-more').classList.toggle('on', inMore);
    if (n.dataset.pg !== g) { n.dataset.pg = g; setTimeout(function () { try { mtCenter(); } catch (e) {} }, 30); }
    n.style.setProperty('--hh', Math.round(hdr.getBoundingClientRect().height) + 'px');
  }
  (function () { var tk = 0; function pos() { tk = 0; var n = document.getElementById('plxMT'), h = document.querySelector('.hdr'); if (!n || !h) return; var b = h.getBoundingClientRect().bottom; n.style.top = Math.max(0, Math.round(b)) + 'px'; } window.addEventListener('scroll', function () { if (!tk) tk = requestAnimationFrame(pos); }, { passive: true }); setInterval(pos, 400); })();
  function mtCenter() { var a = document.querySelector('#plxMT .plx-mt-row a.on'), row = document.querySelector('#plxMT .plx-mt-row'); if (!a || !row) return; var r = a.getBoundingClientRect(), rr = row.getBoundingClientRect(); row.scrollLeft += (r.left + r.width / 2) - (rr.left + rr.width / 2); }
  setTimeout(mtCenter, 900);
  window.addEventListener('hashchange', function () { setTimeout(function () { try { mTabs(); mtCenter(); } catch (e) {} }, 60); });

  /* owner 12 Dec: «Rebody X» is now Offers / العروض everywhere in the navigation */
  function offersName() { var l = (document.documentElement.lang || 'en').slice(0, 2), t = { en: 'Offers', ar: 'العروض', fr: 'Offres', de: 'Angebote' }[l] || 'Offers'; document.querySelectorAll('[data-i="nav_x"], [data-i="pg_x"], [data-i="xx_kicker"], a.nav-x').forEach(function (e) { if (e.textContent !== t) e.textContent = t; }); }

  /* owner 12 Dec: no «Rebody London / ريبودي لندن» labels anywhere: pills removed, the name reads just Rebody / ريبودي */
  function noLondon() {
    document.querySelectorAll('.plx-pk').forEach(function (e) { e.remove(); });
    document.querySelectorAll('.eyeb, .eyebrow, .hx-badge').forEach(function (e) { if (/Rebody London|ريبودي لندن/i.test(e.textContent)) e.style.display = 'none'; });
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return /Rebody London|ريبودي لندن/.test(n.nodeValue) && !(n.parentNode && n.parentNode.closest && n.parentNode.closest('script,style,textarea')) ? 1 : 2; } });
    var L = []; while (w.nextNode()) L.push(w.currentNode);
    L.forEach(function (n) { n.nodeValue = n.nodeValue.replace(/Rebody London/g, 'Rebody').replace(/ريبودي لندن/g, 'ريبودي'); });
  }

  /* a picture that fails to load gets a clinic photo instead of a broken icon */
  document.addEventListener('error', function (e) { var im = e.target; if (!im || im.tagName !== 'IMG' || im.dataset.plxfb || im.getAttribute('onerror')) return; if (!im.closest('main')) return; if (/products\/|bundles|ba-|devx\//.test(im.getAttribute('src') || '')) return; im.dataset.plxfb = 1; im.removeAttribute('srcset'); im.src = 'assets/media/rebody/images/12-Service-Cards/aesthetic-consultation-800.webp'; }, true);

  /* Partnerships page (#partners): partners we contract with, and organisations that contract with us (owner 12 Dec) */
  var PT = {
    ar: { nav: 'شركاؤنا', k: 'شركاؤنا', t: 'نكبر مع شركائنا', s: 'نتعاقد مع شركاء موثوقين في السوق، ونرحّب بالجهات التي تريد أن تتعاقد معنا. كل شراكة لها بنود واضحة ومكتوبة، ومتابعة دورية.',
      cta: 'اطلب شراكة', cta2: 'نماذج الشراكة',
      aT: 'شركاء نتعاقد معهم', aS: 'جهات نختارها بعناية لتقديم خدمة بمستوى ريبودي.', a: [['مصنّعو الأجهزة والموردون', 'أجهزة ومستلزمات من مصنّعين معتمدين مع صيانة وتدريب.'], ['المختبرات والتحاليل', 'فحوص قبل العلاج وأثناء المتابعة عند الحاجة.'], ['المستشفيات الشريكة', 'للعمليات الجراحية مع جرّاحين مسجّلين.'], ['مصانع منتجات ريبودي', 'تصنيع المكملات والقهوة والشاي وفق المواصفات.']],
      bT: 'جهات تتعاقد معنا', bS: 'برامج مصمّمة لمنشآتكم وعملائكم وموظفيكم.', b: [['الشركات وبرامج الموظفين', 'أسعار خاصة واستشارات لموظفيكم.'], ['الأندية والمراكز الرياضية', 'برامج مشتركة لأعضائكم.'], ['الفنادق والمنتجعات', 'تجارب وباقات لضيوفكم.'], ['صنّاع المحتوى والمسوّقون', 'برنامج إحالة بعمولة واضحة.'], ['شركات التأمين وبرامج الخصومات', 'مزايا لحاملي بطاقاتكم.']],
      mT: 'نماذج الشراكة', m: [['برنامج الشركات', 'عقد سنوي بأسعار خاصة وأيام استشارة في مقر العمل.'], ['الإحالة بالعمولة', 'رابط وكود خاص بك، وعمولة على كل حجز مكتمل.'], ['التوريد والتوزيع', 'منتجات ريبودي في منافذكم بأسعار الجملة.'], ['التسويق المشترك', 'حملات وفعاليات مشتركة تخدم جمهور الطرفين.']],
      sT: 'كيف تبدأ الشراكة', st: ['تواصل معنا', 'اجتماع تعارف', 'عرض وبنود مكتوبة', 'توقيع العقد والإطلاق', 'مراجعة دورية للنتائج'],
      lT: 'شركاؤنا', lS: 'علامات عالمية نعتمد على أجهزتها في عياداتنا، وشركاء الدفع بالتقسيط.', lg: [['التقنيات والأجهزة', ['InBody', 'Venus Concept', 'Deleo', 'BTL', 'InMode', 'Candela', 'Solta Medical', 'BeautyHealth', 'Allergan Aesthetics', 'Merz Aesthetics']], ['الدفع بالتقسيط', ['tabby', 'tamara']]],
      fT: 'اطلب شراكة', fS: 'اكتب بياناتك ونوع الشراكة، ونرد عليك خلال يومي عمل.', f: ['الاسم', 'الجهة أو الشركة', 'نوع الشراكة', 'البريد الإلكتروني', 'رقم الجوال', 'نبذة عن الشراكة المقترحة'], send: 'إرسال الطلب', ok: 'فتحنا لك رسالة بريد جاهزة بالبيانات، أرسلها وسنتواصل معك.', subj: 'طلب شراكة' },
    en: { nav: 'Our partners', k: 'Our partners', t: 'Growing with our partners', s: 'We contract with trusted partners in the market, and we welcome organisations that want to contract with us. Every partnership has clear written terms and regular reviews.',
      cta: 'Request a partnership', cta2: 'Partnership models',
      aT: 'Partners we contract with', aS: 'Carefully chosen partners who help us deliver care to the Rebody standard.', a: [['Device makers and suppliers', 'Equipment and consumables from approved manufacturers, with servicing and training.'], ['Laboratories', 'Tests before treatment and during follow-up when needed.'], ['Partner hospitals', 'For surgical procedures with registered surgeons.'], ['Rebody product makers', 'Supplements, coffees and teas made to our specification.']],
      bT: 'Organisations that contract with us', bS: 'Programmes built for your business, your clients and your team.', b: [['Companies and staff programmes', 'Special rates and consultations for your employees.'], ['Gyms and fitness centres', 'Joint programmes for your members.'], ['Hotels and resorts', 'Experiences and packages for your guests.'], ['Creators and affiliates', 'A referral programme with a clear commission.'], ['Insurers and benefit schemes', 'Perks for your card holders.']],
      mT: 'Partnership models', m: [['Corporate programme', 'An annual agreement with special rates and on-site consultation days.'], ['Referral commission', 'Your own link and code, with a commission on every completed booking.'], ['Supply and distribution', 'Rebody products in your outlets at wholesale prices.'], ['Co-marketing', 'Joint campaigns and events that serve both audiences.']],
      sT: 'How a partnership starts', st: ['Get in touch', 'Introductory meeting', 'Proposal and written terms', 'Contract and launch', 'Regular results review'],
      lT: 'Our partners', lS: 'Global brands whose devices we use in our clinics, and our instalment payment partners.', lg: [['Technology and devices', ['InBody', 'Venus Concept', 'Deleo', 'BTL', 'InMode', 'Candela', 'Solta Medical', 'BeautyHealth', 'Allergan Aesthetics', 'Merz Aesthetics']], ['Instalment payments', ['tabby', 'tamara']]],
      fT: 'Request a partnership', fS: 'Tell us who you are and the kind of partnership, and we reply within two working days.', f: ['Name', 'Organisation or company', 'Partnership type', 'Email', 'Phone', 'About the proposed partnership'], send: 'Send request', ok: 'We opened a ready email with your details. Send it and we will be in touch.', subj: 'Partnership request' }
  };
  var PT_ICON = ['<path d="M4 7h16v10H4z"/><path d="M8 7V5h8v2"/>', '<path d="M9 3v6l-4 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-4-8V3"/><path d="M8 3h8"/>', '<path d="M4 20V8l8-4 8 4v12"/><path d="M10 20v-4h4v4M12 8v4M10 10h4"/>', '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>', '<path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z"/>'];
  var PT_LOGO = { 'InBody': 'inbody', 'Venus Concept': 'venus', 'BTL': 'btl', 'InMode': 'inmode', 'Candela': 'candela', 'Solta Medical': 'solta', 'Merz Aesthetics': 'merz', 'tamara': 'tamara' };
  function ptIco(i) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + PT_ICON[i % PT_ICON.length] + '</svg>'; }

  /* partnership types in detail: banner + how it works for the partner and for the customer (owner 12 Dec) */
  var PTM_IMG = { code: 'assets/media/stock/u-70.webp', whole: 'assets/products/marine.webp', corp: 'assets/media/rebody/images/12-Service-Cards/aesthetic-consultation-1600.webp', venue: 'assets/media/rebody/clinic/c1.webp', co: 'assets/media/stock/u-14.webp' };
  var PTM = {
    ar: { sub: 'اختر نوع الشراكة المناسب لك، واعرف بالضبط كيف تعمل لك ولعملائك.', you: 'لك كشريك', cus: 'لعميلك', ask: 'اطلب هذه الشراكة', ex: 'مثال على كود شريك', exS: 'يكتبه العميل في خانة «هل لديك رمز خصم؟» في السلة أو يذكره عند الحجز.',
      list: [
        { id: 'code', k: 'كود الشريك والإحالة', t: 'كود خاص بك، وعمولة على كل حجز أو طلب', d: 'مناسب للمؤثرين وصنّاع المحتوى والمدربين والأطباء المحيلين.', you: ['تحصل على كود باسمك ورابط خاص بك.', 'تشارك الكود مع جمهورك أو عملائك.', 'نحسب كل حجز أو طلب مكتمل استُخدم فيه كودك.', 'تصلك العمولة شهريًا مع تقرير بعدد الاستخدامات.'], cus: ['يضيف الخدمة أو المنتج إلى السلة، أو يحجز استشارة.', 'يكتب الكود في خانة «هل لديك رمز خصم؟» في السلة، أو يذكره لفريق الحجز.', 'يُطبّق الخصم المتفق عليه على الفاتورة مباشرة.'], code: 'PARTNER10' },
        { id: 'whole', k: 'الجملة والتوزيع', t: 'منتجات ريبودي في منافذك بأسعار الجملة', d: 'للصيدليات ومحلات التغذية والأندية والمتاجر الإلكترونية.', you: ['ترسل طلب شراكة جملة من النموذج.', 'نرسل لك قائمة أسعار الجملة والحد الأدنى للطلب.', 'تؤكد طلبك وتصلك فاتورة ضريبية.', 'نشحن الطلب لك، ونزودك بصور المنتجات ومواد العرض.'], cus: ['يجد منتجات ريبودي الأصلية في منفذك.', 'يحصل على نفس جودة المنتج ونفس المعلومات المكتوبة على العبوة.'] },
        { id: 'corp', k: 'برنامج الشركات', t: 'أسعار خاصة لموظفيكم وأيام استشارة في مقر العمل', d: 'للشركات والجهات التي تريد ميزة صحية وتجميلية لفريقها.', you: ['نتفق على عقد سنوي ونسبة الخصم.', 'نحدد أيام استشارة وتحليل InBody في مقر العمل.', 'نرسل لكم تقريرًا دوريًا بعدد المستفيدين دون أي بيانات صحية شخصية.'], cus: ['يحجز الموظف ويذكر اسم جهته أو كود الشركة.', 'يحصل على السعر الخاص بعد التحقق من جهة العمل.'] },
        { id: 'venue', k: 'الأندية والفنادق والمنتجعات', t: 'برامج مشتركة لأعضائكم وضيوفكم', d: 'للأندية الرياضية والفنادق والمنتجعات والمراكز.', you: ['نصمم معكم باقة أو تجربة خاصة باسم منشأتكم.', 'نوفر لكم مواد تسويقية وكودًا خاصًا بالمنشأة.', 'نراجع النتائج معكم كل ربع سنة.'], cus: ['يحصل العضو أو الضيف على الباقة الخاصة بالكود أو بطاقة العضوية.', 'يحجز موعده مباشرة مع فريق ريبودي.'] },
        { id: 'co', k: 'التسويق المشترك', t: 'حملات وفعاليات تخدم جمهور الطرفين', d: 'للعلامات التجارية التي تشاركنا نفس الجمهور.', you: ['نتفق على فكرة الحملة والقنوات والمدة.', 'نقسم المحتوى والتكلفة حسب الاتفاق المكتوب.', 'نشارك النتائج بعد انتهاء الحملة.'], cus: ['يرى الحملة على قنوات الطرفين.', 'يستفيد من العرض المشترك خلال مدة الحملة.'] } ] },
    en: { sub: 'Choose the partnership that suits you, and see exactly how it works for you and your customers.', you: 'For you as a partner', cus: 'For your customer', ask: 'Request this partnership', ex: 'Example partner code', exS: 'The customer types it in “Have a promo code?” in the basket, or mentions it when booking.',
      list: [
        { id: 'code', k: 'Partner code and referrals', t: 'Your own code, and a commission on every booking or order', d: 'For influencers, creators, trainers and referring doctors.', you: ['You get a code in your name and your own link.', 'You share the code with your audience or clients.', 'We count every completed booking or order that used your code.', 'Your commission is paid monthly with a usage report.'], cus: ['They add a treatment or product to the basket, or book a consultation.', 'They type the code in “Have a promo code?” in the basket, or tell the booking team.', 'The agreed discount is applied to the invoice straight away.'], code: 'PARTNER10' },
        { id: 'whole', k: 'Wholesale and distribution', t: 'Rebody products in your outlets at wholesale prices', d: 'For pharmacies, nutrition stores, gyms and online shops.', you: ['Send a wholesale request through the form.', 'We send our wholesale price list and minimum order.', 'You confirm your order and receive a VAT invoice.', 'We ship the order and give you product photos and display material.'], cus: ['They find genuine Rebody products in your outlet.', 'They get the same product and the same pack information.'] },
        { id: 'corp', k: 'Corporate programme', t: 'Special rates for your staff and on-site consultation days', d: 'For companies that want a health and aesthetics benefit for their team.', you: ['We agree an annual contract and the discount.', 'We set on-site consultation and InBody days.', 'We send a regular report on uptake, with no personal health data.'], cus: ['Staff book and mention your company or company code.', 'They get the special rate once their employer is confirmed.'] },
        { id: 'venue', k: 'Gyms, hotels and resorts', t: 'Joint programmes for your members and guests', d: 'For gyms, hotels, resorts and wellness centres.', you: ['We design a package or experience in your venue’s name.', 'We provide marketing material and a venue code.', 'We review results with you every quarter.'], cus: ['Members or guests get the package with the code or membership card.', 'They book directly with the Rebody team.'] },
        { id: 'co', k: 'Co-marketing', t: 'Campaigns and events that serve both audiences', d: 'For brands that share our audience.', you: ['We agree the idea, channels and timing.', 'Content and cost are split as set in writing.', 'We share results when the campaign ends.'], cus: ['They see the campaign on both brands’ channels.', 'They use the joint offer during the campaign.'] } ] } };
  function ptModel(m, i) { var L = isAr() ? 'ar' : 'en', U = PTM[L];
    var steps = function (a) { return '<ol>' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>'; };
    return '<article class="pt-mm' + (i % 2 ? ' rev' : '') + '" id="ptm-' + m.id + '"><div class="pt-mi' + (m.id === 'whole' ? ' prod' : '') + '">' + (m.id === 'whole' ? ['marine', 'multi', 'greencoffee', 'ananas'].map(function (x) { return '<img src="assets/products/' + x + '.webp" alt="" loading="lazy">'; }).join('') : '<img src="' + PTM_IMG[m.id] + '" alt="" loading="lazy">')
      + (m.code ? '<div class="pt-code"><small>' + esc(U.ex) + '</small><b dir="ltr">' + m.code + '</b><span>' + esc(U.exS) + '</span></div>' : '') + '<em>0' + (i + 1) + '</em></div>'
      + '<div class="pt-mt"><span class="pt-mk">' + esc(m.k) + '</span><h3>' + esc(m.t) + '</h3><p>' + esc(m.d) + '</p><div class="pt-mc"><div><h4>' + esc(U.you) + '</h4>' + steps(m.you) + '</div><div><h4>' + esc(U.cus) + '</h4>' + steps(m.cus) + '</div></div>'
      + '<a class="btn btn-coral sm" href="#ptForm" data-ptm="' + esc(m.k) + '">' + esc(U.ask) + ' ↗</a></div></article>'; }

  function ptFormFix(sec) { var f = sec.querySelector('#ptForm'); if (!f || f.dataset.fx) return; f.dataset.fx = 1; var ar = isAr();
    var req = { n: 1, c: 1, t: 1, p: 1, e: 1 };
    f.querySelectorAll('label').forEach(function (l) { var i = l.querySelector('input,select,textarea'); if (!i) return; var sp = l.querySelector('span'); if (!sp) return;
      if (req[i.name]) { i.setAttribute('data-req', '1'); i.required = true; sp.insertAdjacentHTML('beforeend', ' <em class="pt-req" aria-hidden="true">*</em>'); }
      else { i.required = false; sp.insertAdjacentHTML('beforeend', ' <small class="pt-opt">' + (ar ? '(اختياري)' : '(optional)') + '</small>'); }
      i.addEventListener('input', function () { l.classList.remove('bad'); }); });
    var p = f.querySelector('input[name=p]'); if (p) p.placeholder = '05XXXXXXXX';
    var e = f.querySelector('input[name=e]'); if (e) e.placeholder = 'name@company.com';
    var ft = f.querySelector('.pt-ft'); if (ft) ft.insertAdjacentHTML('beforeend', '<p class="pt-note"><em class="pt-req">*</em> ' + (ar ? 'حقول مطلوبة' : 'Required fields') + '</p><div class="pt-ch"><a href="tel:920031511"><b>' + (ar ? 'اتصل بنا' : 'Call us') + '</b><span dir="ltr">920031511</span></a><a href="https://wa.me/966920031511" target="_blank" rel="noopener"><b>' + (ar ? 'واتساب' : 'WhatsApp') + '</b><span dir="ltr">920031511</span></a><a href="mailto:london@rebody.com"><b>' + (ar ? 'البريد' : 'Email') + '</b><span dir="ltr">london@rebody.com</span></a></div>'); }
  function partners() {
    var main = document.querySelector('main'); if (!main) return;
    var L = (document.documentElement.lang || 'en').slice(0, 2) === 'ar' ? 'ar' : 'en', t = PT[L], T = window.I18N;
    if (T) Object.keys(T).forEach(function (l) { var x = PT[l === 'ar' ? 'ar' : 'en']; T[l].pg_partners = x.nav; T[l].pgs_partners = x.s; });
    var sec = document.getElementById('partners');
    if (!sec) { sec = document.createElement('section'); sec.id = 'partners'; sec.className = 'sec plx-pt'; sec.setAttribute('data-pages', 'partners'); sec.hidden = (document.documentElement.dataset.page !== 'partners'); main.appendChild(sec); }
    if (location.hash === '#partners' && document.documentElement.dataset.page !== 'partners' && !partners.kick) { partners.kick = 1; setTimeout(function () { partners.kick = 0; dispatchEvent(new HashChangeEvent('hashchange')); }, 120); }
    if (sec.dataset.l !== L) {
      sec.dataset.l = L;
      var li = function (r, i) { return '<li><span class="pt-ic">' + ptIco(i) + '</span><div><b>' + esc(r[0]) + '</b><p>' + esc(r[1]) + '</p></div></li>'; };
      sec.innerHTML = '<div class="wrap">' +
        '<header class="pt-hero"><div class="eyeb"><i></i><span>' + esc(t.k) + '</span></div><h1>' + esc(t.t) + '</h1><p>' + esc(t.s) + '</p><div class="pt-act"><a class="btn btn-coral" href="#ptForm">' + esc(t.cta) + ' ↗</a><a class="btn btn-line" href="#ptModels">' + esc(t.cta2) + '</a></div></header>' +
        '<div class="pt-two"><article class="pt-col"><h2>' + esc(t.aT) + '</h2><p class="pt-sub">' + esc(t.aS) + '</p><ul>' + t.a.map(li).join('') + '</ul></article>' +
        '<article class="pt-col pt-col2"><h2>' + esc(t.bT) + '</h2><p class="pt-sub">' + esc(t.bS) + '</p><ul>' + t.b.map(li).join('') + '</ul></article></div>' +
        '<h2 class="pt-h" id="ptModels">' + esc(t.mT) + '</h2><p class="pt-sub">' + esc(PTM[L].sub) + '</p><div class="pt-mx">' + PTM[L].list.map(ptModel).join('') + '</div>' +
        '<h2 class="pt-h">' + esc(t.sT) + '</h2><ol class="pt-steps">' + t.st.map(function (x, i) { return '<li><i>' + (i + 1) + '</i><span>' + esc(x) + '</span></li>'; }).join('') + '</ol>' +
        '<div class="pt-logos"><h2 class="pt-h">' + esc(t.lT) + '</h2><p class="pt-sub">' + esc(t.lS) + '</p>' + (t.lg || []).map(function (g) { return '<div class="pt-lgg"><h3>' + esc(g[0]) + '</h3><div class="pt-lg pt-lg2">' + g[1].map(function (n) { return '<span class="pt-wm' + (PT_LOGO[n] ? ' lg' : '') + '" dir="ltr" title="' + esc(n) + '">' + (PT_LOGO[n] ? '<img src="assets/partners/' + PT_LOGO[n] + '.png" alt="' + esc(n) + '" loading="lazy">' : esc(n)) + '</span>'; }).join('') + '</div></div>'; }).join('') + '</div>' +
        '<form class="pt-form" id="ptForm" novalidate><div class="pt-ft"><h2>' + esc(t.fT) + '</h2><p>' + esc(t.fS) + '</p></div><div class="pt-fg">' +
        '<label><span>' + esc(t.f[0]) + '</span><input name="n" required autocomplete="name"></label>' +
        '<label><span>' + esc(t.f[1]) + '</span><input name="c" required autocomplete="organization"></label>' +
        '<label><span>' + esc(t.f[2]) + '</span><select name="t">' + t.m.concat(t.b).map(function (r) { return '<option>' + esc(r[0]) + '</option>'; }).join('') + '</select></label>' +
        '<label><span>' + esc(t.f[3]) + '</span><input name="e" type="email" required autocomplete="email" dir="ltr"></label>' +
        '<label><span>' + esc(t.f[4]) + '</span><input name="p" type="tel" autocomplete="tel" dir="ltr"></label>' +
        '<label class="pt-w"><span>' + esc(t.f[5]) + '</span><textarea name="m" rows="4"></textarea></label>' +
        '<div class="pt-w pt-send"><button class="btn btn-coral" type="submit">' + esc(t.send) + '</button><small class="pt-ok" hidden>' + esc(t.ok) + '</small></div></div></form></div>';
      sec.querySelector('.pt-form').onsubmit = function (e) { e.preventDefault(); var f = e.target; if (!f.n.value.trim() || !f.c.value.trim() || f.p.value.replace(/\D/g, '').length < 9 || !/\S+@\S+\.\S+/.test(f.e.value)) { f.querySelectorAll('[data-req]').forEach(function (x) { var bad = x.name === 'p' ? x.value.replace(/\D/g, '').length < 9 : x.name === 'e' ? !/\S+@\S+\.\S+/.test(x.value) : !x.value.trim(); x.closest('label').classList.toggle('bad', bad); }); var fb = f.querySelector('label.bad input, label.bad select'); if (fb) fb.focus(); return; }
        var body = [t.f[0] + ': ' + f.n.value, t.f[1] + ': ' + f.c.value, t.f[2] + ': ' + f.t.value, t.f[3] + ': ' + f.e.value, t.f[4] + ': ' + f.p.value, '', f.m.value].join('\n');
        location.href = 'mailto:london@rebody.com?subject=' + encodeURIComponent(t.subj + ' · ' + f.c.value) + '&body=' + encodeURIComponent(body); f.querySelector('.pt-ok').hidden = false; };
      sec.querySelectorAll('a[href^="#pt"]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); if (a.dataset.ptm) { var sl = sec.querySelector('#ptForm select[name=t]'); if (sl) sl.value = a.dataset.ptm; } var el = document.getElementById(a.getAttribute('href').slice(1)); if (el) (window.RBScrollTo || function (x) { x.scrollIntoView({ behavior: 'smooth' }); })(el); }; });
    }
    /* links to the page: footer, full-screen menu and the mobile "More" list */
    document.querySelectorAll('footer').forEach(function (f) { if (f.querySelector('a.plx-ptl')) { f.querySelector('a.plx-ptl').textContent = t.nav; return; } var a0 = f.querySelector('a[href="#about"]') || f.querySelector('a[href="#journal"]') || f.querySelector('a[href="#clinic"]'); if (!a0) return; var a = document.createElement('a'); a.href = '#partners'; a.className = 'plx-ptl ' + a0.className; a.textContent = t.nav; if (a0.parentElement.tagName === 'LI') { var l2 = document.createElement('li'); l2.appendChild(a); a0.parentElement.after(l2); } else a0.after(a); });
    var mn = document.querySelector('#mnav a[href="#about"]'); if (mn && !document.querySelector('#mnav a[href="#partners"]')) { var c = mn.cloneNode(true); c.setAttribute('href', '#partners'); var tl = c.querySelector('b, span:not([class]), strong'); (function walk(n) { for (var ch = n.firstChild; ch; ch = ch.nextSibling) { if (ch.nodeType === 3 && ch.nodeValue.trim()) { ch.nodeValue = t.nav; return true; } if (ch.nodeType === 1 && walk(ch)) return true; } return false; })(c); (mn.closest('li') || mn).after(mn.closest('li') ? (function () { var l = document.createElement('li'); l.appendChild(c); return l; })() : c); }
  }

  setInterval(function () { if (location.hash === '#partners' && document.getElementById('partners') && document.documentElement.dataset.page !== 'partners') dispatchEvent(new HashChangeEvent('hashchange')); }, 600);

  /* owner 12 Dec: Treatments, Results, Technology (and the clinic page) live under one "Rebody Clinic" menu item with sections */
  var RC = { ar: { t: 'عيادات ريبودي', s: [['#treatments', 'خدماتنا', 'كل الخدمات حسب التخصص'], ['#results', 'نتائجنا', 'صور قبل وبعد'], ['#devices', 'تقنياتنا', 'الأجهزة التي نستخدمها'], ['#clinic', 'عيادتنا', 'المكان والفريق والمواعيد'], ['#packages', 'الباقات', 'باقات الجلسات بسعر الباقة']] },
    en: { t: 'Rebody Clinic', s: [['#treatments', 'Our services', 'Every service by speciality'], ['#results', 'Our results', 'Before and after'], ['#devices', 'Our technology', 'The devices we use'], ['#clinic', 'Our clinic', 'Place, team and hours'], ['#packages', 'Packages', 'Session packages at package prices']] } };
  var RC_PAGES = ['treatments', 'service', 'results', 'devices', 'clinic', 'packages'];
  function clinicMenu() {
    var ul = document.querySelector('.hdr .menu'); if (!ul) return;
    var L = (document.documentElement.lang || 'en').slice(0, 2) === 'ar' ? 'ar' : 'en', t = RC[L];
    ['#treatments', '#results', '#devices', '#clinic', '#packages', '#prime', '#x', '#journal', '#about', '#partners'].forEach(function (h) { var a = ul.querySelector(':scope > li:not(.plx-rc) > a[href="' + h + '"]'); if (a) a.parentElement.classList.add('plx-rc-hide'); });
    var li = ul.querySelector(':scope > li.plx-rc:not(.plx-g)');
    if (!li) { li = document.createElement('li'); li.className = 'plx-rc'; var home = ul.querySelector(':scope > li > a[href="#home"]'); if (home) home.parentElement.after(li); else ul.prepend(li); }
    if (li.dataset.l !== L) { li.dataset.l = L;
      li.innerHTML = '<a href="#treatments" class="plx-rc-a" aria-haspopup="true">' + esc(t.t) + '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg></a><div class="plx-rc-m"><div class="plx-rc-in">' + t.s.map(function (r) { return '<a href="' + r[0] + '"><b>' + esc(r[1]) + '</b><small>' + esc(r[2]) + '</small></a>'; }).join('') + '</div></div>'; }
    var pg = document.documentElement.dataset.page; li.querySelector('.plx-rc-a').classList.toggle('cur', RC_PAGES.indexOf(pg) >= 0);
    li.querySelectorAll('.plx-rc-in a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + (pg === 'service' ? 'treatments' : pg)); });
  }

  /* Rebody Prime as a proper shop (owner 12 Dec, Dr. Nutrition style): ticker, banner grid, category circles, product rails */
  var SH = {
    ar: { tick: ['منتجات ريبودي الأصلية', 'قسّطها مع tabby وtamara', 'باقات ريبودي بسعر أقل في العروض', 'اسأل المختص عن الروتين المناسب لك في استشارتك'], b1k: 'الكولاجين', b1t: 'كولاجين ريبودي', b1s: 'مارين كولاجين بيور ببتيد ومالتي كولاجين السائل.', b2k: 'القهوة', b2t: 'قهوة ريبودي', b2s: 'بوست بيرن وبريميوم جرين.', b3k: 'العروض', b3t: 'باقات بسعر أقل', b3s: 'منتجات ريبودي معًا بسعر الباقة.', shop: 'تسوّق الآن', cats: 'تسوّق حسب الفئة', all: 'كل المنتجات', offers: 'العروض', add: 'إضافة', added: 'في السلة ✓', more: 'عرض الكل', pay: 'قسّط مشترياتك على 4 دفعات مع tabby وtamara', payS: 'بدون فوائد، والتقسيط يظهر عند الدفع.', rails: { collagen: 'الكولاجين', beauty: 'المكملات والفيتامينات', drinks: 'القهوة والمشروبات اليومية', tea: 'شاي ريبودي' } },
    en: { tick: ['Original Rebody products', 'Pay in instalments with tabby and tamara', 'Rebody bundles at a lower price in Offers', 'Ask your specialist which routine suits you'], b1k: 'Collagen', b1t: 'Rebody collagen', b1s: 'Marine Collagen Pure Peptide and liquid Multi Collagen.', b2k: 'Coffee', b2t: 'Rebody coffee', b2s: 'Boost Burn and Premium Green.', b3k: 'Offers', b3t: 'Bundles for less', b3s: 'Rebody products together at a bundle price.', shop: 'Shop now', cats: 'Shop by category', all: 'All products', offers: 'Offers', add: 'Add', added: 'In basket ✓', more: 'View all', pay: 'Split your order into 4 payments with tabby and tamara', payS: 'Interest-free; instalments are shown at checkout.', rails: { collagen: 'Collagen', beauty: 'Supplements & vitamins', drinks: 'Coffee & daily drinks', tea: 'Rebody Tea' } }
  };
  var SH_ICO = { collagen: '<path d="M8 3h8v3H8zM7 6h10l-1 15H8z"/><path d="M9.5 11h5M9.5 14h5"/>', beauty: '<rect x="7" y="4" width="10" height="16" rx="3"/><path d="M7 9h10"/>', drinks: '<path d="M5 8h12v7a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M9 3v3M12 3v3"/>', tea: '<path d="M6 4h12l-2 16H8z"/><path d="M9 8h6"/>', offers: '<path d="M4 12V4h8l8 8-8 8z"/><circle cx="8.5" cy="8.5" r="1.3"/>', all: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>' };
  function shIco(k) { return '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + (SH_ICO[k] || '') + '</svg>'; }
  function shTr(k) { var T = window.I18N || {}, l = (document.documentElement.lang || 'en').slice(0, 2); return (T[l] && T[l][k]) || (T.en && T.en[k]) || ''; }
  function shPrice(p) { var b = document.querySelector('#pxGrid [data-shop="p:' + p.id + '"]'), card = b && b.closest('.px-card'), el = card && card.querySelector('.px-pr b'); if (el) return el.textContent;
    var cur = document.documentElement.dataset.cur || 'GBP', v = p.price && p.price[cur]; if (!v) return ''; var sym = { GBP: '£', EUR: '€', SAR: '⃁ ', AED: '⃃ ' }[cur] || ''; return sym + Math.round(v).toLocaleString('en'); }
  function primeShop() {
    var H = document.documentElement; if (H.dataset.page !== 'prime') return; var sec = document.getElementById('primeSec'), C = window.REBODY; if (!sec || !C || !C.prime) return;
    var L = (H.lang || 'en').slice(0, 2) === 'ar' ? 'ar' : 'en', t = SH[L], sig = L + '|' + (H.dataset.cur || '') + '|' + C.prime.length;
    var box = document.getElementById('plxShop');
    if (!box) { box = document.createElement('div'); box.id = 'plxShop'; box.className = 'plx-shop'; var w = sec.querySelector('.wrap') || sec; w.insertBefore(box, w.firstChild); }
    if (box.dataset.sig === sig) { box.querySelectorAll('.sh-add').forEach(function (b) { var o = document.querySelector('#pxGrid [data-shop="p:' + b.dataset.id + '"]'); var inC = o && o.textContent.trim() === shTr('cart_added').trim(); b.classList.toggle('on', !!inC); b.textContent = inC ? t.added : t.add; }); return; }
    box.dataset.sig = sig;
    var img = function (id) { var p = C.prime.find(function (x) { return x.id === id; }); return p ? 'assets/products/' + p.img + '.webp' : ''; };
    var card = function (p) { var pr = shPrice(p); return '<article class="sh-card"><a class="sh-fig" href="#p-' + p.id + '"><img src="' + img(p.id) + '" alt="" loading="lazy"></a><div class="sh-tx"><a class="sh-n" href="#p-' + p.id + '">' + esc(shTr('pr_' + p.id)) + '</a><small>' + esc(shTr('pd_' + p.id)) + '</small><b class="sh-pr">' + esc(pr) + '</b></div>' + (pr ? '<button type="button" class="sh-add" data-id="' + p.id + '">' + esc(t.add) + '</button>' : '<a class="sh-add" href="#p-' + p.id + '">' + esc(shTr('px_buy') || t.more) + '</a>') + '</article>'; };
    var cats = ['collagen', 'beauty', 'drinks', 'tea'];
    var tick = t.tick.concat(t.tick).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('<i>•</i>');
    box.innerHTML = '<div class="sh-tick"><div class="sh-tick-in">' + tick + '<i>•</i>' + tick + '</div></div>' +
      '<div class="sh-bento"><a class="sh-b sh-b1" href="#shr-collagen"><div class="sh-bt"><small>' + esc(t.b1k) + '</small><h2>' + esc(t.b1t) + '</h2><p>' + esc(t.b1s) + '</p><span class="btn btn-coral sm">' + esc(t.shop) + ' ↗</span></div><div class="sh-bimg"><img src="' + img('marine') + '" alt=""><img src="' + img('multi') + '" alt=""></div></a>' +
      '<a class="sh-b sh-b2" href="#shr-drinks"><div class="sh-bt"><small>' + esc(t.b2k) + '</small><h3>' + esc(t.b2t) + '</h3><p>' + esc(t.b2s) + '</p></div><div class="sh-bimg"><img src="' + img('postburn') + '" alt=""><img src="' + img('greencoffee') + '" alt=""></div></a>' +
      '<a class="sh-b sh-b3" href="#x"><div class="sh-bt"><small>' + esc(t.b3k) + '</small><h3>' + esc(t.b3t) + '</h3><p>' + esc(t.b3s) + '</p></div><div class="sh-bimg"><img src="' + img('ananas') + '" alt=""><img src="' + img('control') + '" alt=""></div></a></div>' +
      '<div class="sh-cats">' + cats.map(function (c) { return '<a href="#shr-' + c + '"><span>' + shIco(c) + '</span><b>' + esc(t.rails[c]) + '</b></a>'; }).join('') + '<a href="#x"><span>' + shIco('offers') + '</span><b>' + esc(t.offers) + '</b></a><a href="#pxGrid"><span>' + shIco('all') + '</span><b>' + esc(t.all) + '</b></a></div>' +
      cats.map(function (c, i) { var list = C.prime.filter(function (p) { return p.cat === c; }); if (!list.length) return ''; return (i === 2 ? '<a class="sh-pay" href="#cart"><b>' + esc(t.pay) + '</b><small>' + esc(t.payS) + '</small><span class="sh-pl"><i class="t">tabby</i><i class="m">tamara</i></span></a>' : '') + '<section class="sh-rail" id="shr-' + c + '"><div class="sh-rh"><h2>' + esc(t.rails[c]) + '</h2><span class="sh-cnt">' + list.length + '</span></div><div class="sh-row">' + list.map(card).join('') + '</div></section>'; }).join('');
    box.querySelectorAll('.sh-add[data-id]').forEach(function (b) { b.onclick = function () { var id = b.dataset.id, o = document.querySelector('#pxGrid [data-shop="p:' + id + '"]');
      if (!o) { var all = document.querySelector('#pxTabs [data-pf="all"]'); if (all) all.click(); o = document.querySelector('#pxGrid [data-shop="p:' + id + '"]'); }
      if (o) { o.click(); setTimeout(function () { box.dataset.sig = ''; primeShop(); }, 60); } else location.hash = '#p-' + id; }; });
    box.querySelectorAll('a[href^="#shr-"], a[href="#pxGrid"]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); var el = document.getElementById(a.getAttribute('href').slice(1)); if (el) (window.RBScrollTo || function (x) { x.scrollIntoView({ behavior: 'smooth' }); })(el); }; });
    box.querySelectorAll('.sh-row').forEach(function (r) { r.addEventListener('wheel', function (e) { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && r.scrollWidth > r.clientWidth) { var rtl = getComputedStyle(r).direction === 'rtl'; r.scrollBy({ left: (rtl ? -1 : 1) * e.deltaY, behavior: 'smooth' }); e.preventDefault(); e.stopPropagation(); } }, { passive: false }); });
  }

  /* tab title without "Al-Ahsa" */
  setInterval(function () { if (/Rebody London/.test(document.title)) document.title = document.title.replace(/Rebody London/g, (document.documentElement.lang || '').slice(0, 2) === 'ar' ? 'عيادات ريبودي' : 'Rebody Clinics'); }, 700);

  /* owner 12 Dec: Offers page = clinic offers (all packages) + product offers together; partners link in the top menu */
  function xOffers() {
    var sec = document.getElementById('xSec'), pks = document.getElementById('pks'), xg = document.getElementById('xGrid');
    if (!sec || !pks || !pks.children.length || !xg || !xg.children.length) return;
    var ar = isAr(), wrap = sec.querySelector('.wrap');
    var L = ar ? { all: 'كل العروض', cl: 'عروض العيادات', pr: 'عروض المنتجات', cs: 'باقات جلسات ريبودي بسعر الباقة.', ps: 'باقات منتجات ريبودي بسعر أقل.', cat: 'كل الأقسام', sort: 'الترتيب', s0: 'المقترح', s1: 'الأقل سعرًا', s2: 'الأعلى سعرًا', book: 'احجز الآن', add: 'إضافة', added: 'في السلة ✓', none: 'لا توجد عروض في هذا القسم.', ses: 'جلسات', body: 'نحت القوام',
                 tick: ['عروض العيادات والمنتجات في مكان واحد', 'قسّطها مع tabby وtamara', 'احجز استشارتك ونختار معك الباقة المناسبة', 'منتجات ريبودي الأصلية'],
                 b1k: 'المنتجات', b1t: 'باقات ريبودي بسعر أقل', b1s: 'باقات من منتجات ريبودي بسعر أقل، حتى نفاد الكمية.', b2k: 'العيادات', b2t: 'باقات الجلسات', b2s: 'برامج الوجه والبشرة والجسم بسعر الباقة.', b3k: 'الاستشارة', b3t: 'احجز استشارتك', b3s: 'نسمع هدفك ونقترح الأنسب لك.', shop: 'تسوّق العروض', bk: 'احجز الآن', det: 'التفاصيل', ttl: 'العروض', tts: 'عروض العيادات والمنتجات في مكان واحد، بأسعار الباقات.', vk: 'من داخل ريبودي', vt: 'شاهد جلساتنا قبل أن تحجز', vs: 'جلسات نحت الجسم وشد البشرة بأجهزة حديثة وفريق متخصص. احجز استشارتك ونختار معك الباقة المناسبة.', vb: 'احجز استشارتك', pk: 'متجر ريبودي', pt: 'روتينك اليومي بسعر الباقة', ps: 'باقات من الكولاجين والقهوة والمكملات بسعر أقل، وقسّطها مع tabby وtamara.', pb: 'تسوّق المنتجات' }
             : { all: 'All offers', cl: 'Clinic offers', pr: 'Product offers', cs: 'Rebody treatment packages at package prices.', ps: 'Rebody product bundles at a lower price.', cat: 'All categories', sort: 'Sort', s0: 'Suggested', s1: 'Price: low to high', s2: 'Price: high to low', book: 'Book now', add: 'Add', added: 'In basket ✓', none: 'No offers in this category.', ses: 'sessions', body: 'Body contouring',
                 tick: ['Clinic and product offers in one place', 'Pay in instalments with tabby and tamara', 'Book a consultation and we choose the right package with you', 'Original Rebody products'],
                 b1k: 'Products', b1t: 'Rebody bundles for less', b1s: 'Rebody product bundles at a lower price, while stocks last.', b2k: 'Clinic', b2t: 'Treatment packages', b2s: 'Face, skin and body programmes at package prices.', b3k: 'Consultation', b3t: 'Book a consultation', b3s: 'We listen to your goal and suggest what suits you.', shop: 'Shop offers', bk: 'Book now', det: 'Details', ttl: 'Offers', tts: 'Clinic and product offers in one place, at package prices.', vk: 'Inside Rebody', vt: 'See our sessions before you book', vs: 'Body contouring and skin tightening with modern devices and a specialist team. Book a consultation and we choose the right package with you.', vb: 'Book a consultation', pk: 'Rebody Prime', pt: 'Your daily routine at a package price', ps: 'Collagen, coffee and supplement bundles for less, with tabby and tamara instalments.', pb: 'Shop products' };
    var num = function (t) { var m = String(t || '').replace(/[,\s ]/g, '').match(/\d+(\.\d+)?/); return m ? +m[0] : 0; };
    var txt = function (e) { return e ? e.textContent.trim() : ''; };
    /* clinic packages from the rendered package cards */
    var CL = [], prevCat = '';
    [].slice.call(pks.children).reverse().forEach(function (c) { var t = txt(c.querySelector('.tag')); if (c.classList.contains('best') || /اختيار|الأكثر|best|choice|popular/i.test(t)) { var bd = [].map.call(pks.children, function (z) { return (z.querySelector('.tag') || {}).textContent || ''; }).filter(function (z) { return /نحت|body|contour|silhouette|körper/i.test(z); })[0]; t = /sculpt|body/i.test((c.querySelector('[data-book]') || { dataset: {} }).dataset.book || '') ? (bd || L.body) : (prevCat || L.body); } prevCat = t; c._cat = t; });
    [].forEach.call(pks.children, function (c, i) { var bk = c.querySelector('[data-book]'), im = c.querySelector('.gc-img img'), meta = c.querySelector('.pk-meta span');
      var det = c.querySelector('[data-pkd]'); CL.push({ k: 'c', i: i, det: det ? det.dataset.pkd : '', inc: [].map.call(c.querySelectorAll('ul li'), function (x) { return x.textContent.trim(); }), metas: [].map.call(c.querySelectorAll('.pk-meta span:not(.pk-save)'), function (x) { return x.textContent.trim(); }), cat: c._cat, n: txt(c.querySelector('h3')), d: txt(c.querySelector('.pk-d')), img: im ? im.getAttribute('src') : '', pr: txt(c.querySelector('.pp')), old: txt(c.querySelector('.pk-val s')), save: txt(c.querySelector('.pk-save')), meta: txt(meta), book: bk ? bk.dataset.book : 'consult', best: c.classList.contains('best') }); });
    var PR = [];
    [].forEach.call(xg.children, function (c, i) { var sh = c.querySelector('[data-shop]'), ims = [].map.call(c.querySelectorAll('.x-fig img'), function (x) { return x.getAttribute('src'); });
      var xd = c.querySelector('[data-xd]'); PR.push({ k: 'p', i: i, det: xd ? xd.dataset.xd : '', inc: [].map.call(c.querySelectorAll('.x-items li b'), function (x) { return x.textContent.trim(); }), metas: [].map.call(c.querySelectorAll('.x-meta span:not(.x-save)'), function (x) { return x.textContent.trim(); }), cat: txt(c.querySelector('.x-tag')), n: txt(c.querySelector('h3')), d: txt(c.querySelector('.x-why')), imgs: ims, pr: txt(c.querySelector('.px-pr b')), old: txt(c.querySelector('.px-pr s')), off: txt(c.querySelector('.x-off')), meta: txt(c.querySelector('.x-meta span')), shop: sh ? sh.dataset.shop : '', inb: sh && sh.textContent.trim() === shTr('cart_added') }); });
    var st = xOffers.st || (xOffers.st = { t: 'all', c: 'all', s: '0' });
    var box = document.getElementById('plxXo');
    var sig = (document.documentElement.lang || '') + '|' + st.t + st.c + st.s + '|' + CL.map(function (x) { return x.n + x.pr; }).join() + PR.map(function (x) { return x.n + x.pr + x.inb; }).join();
    if (box && box.dataset.sig === sig) return;
    if (!box) { box = document.createElement('div'); box.id = 'plxXo'; box.className = 'plx-shop plx-xo'; wrap.insertBefore(box, wrap.firstChild); }
    box.dataset.sig = sig;
    var srt = function (a) { a = a.slice(); if (st.s === '1') a.sort(function (x, y) { return num(x.pr) - num(y.pr); }); if (st.s === '2') a.sort(function (x, y) { return num(y.pr) - num(x.pr); }); return a; };
    var showC = st.t !== 'pr', showP = st.t !== 'cl';
    var cats = [];
    (showC ? CL : []).concat(showP ? PR : []).forEach(function (x) { if (x.cat && cats.indexOf(x.cat) < 0) cats.push(x.cat); });
    if (st.c !== 'all' && cats.indexOf(st.c) < 0) st.c = 'all';
    var fc = function (a) { return srt(a.filter(function (x) { return st.c === 'all' || x.cat === st.c; })); };
    var ccard = function (x) { return '<article class="sh-card xo-c"><span class="sh-fig xo-ph"><img src="' + esc(x.img) + '" alt="" loading="lazy">' + (x.save ? '<em class="xo-off">' + esc(x.save) + '</em>' : '') + '</span><div class="sh-tx"><small class="xo-tag">' + esc(x.cat) + '</small><span class="sh-n">' + esc(x.n) + '</span>' + xoBody(x) + '<b class="sh-pr">' + esc(x.pr) + (x.old ? ' <s>' + esc(x.old) + '</s>' : '') + '</b></div><div class="xo-act"><button type="button" class="sh-add" data-xb="' + esc(x.book) + '">' + L.book + '</button>' + (x.det ? '<button type="button" class="xo-det" data-pkd2="' + esc(x.det) + '">' + L.det + '</button>' : '') + '</div></article>'; };
    var pcard = function (x) { return '<article class="sh-card xo-p"><span class="sh-fig xo-duo" data-n="' + x.imgs.length + '">' + x.imgs.slice(0, 3).map(function (u, k) { return '<img src="' + esc(u) + '" alt="" loading="lazy" style="--k:' + k + '">'; }).join('') + (x.off ? '<em class="xo-off">' + esc(x.off) + '</em>' : '') + '</span><div class="sh-tx"><small class="xo-tag">' + esc(x.cat) + '</small><span class="sh-n">' + esc(x.n) + '</span>' + xoBody(x) + '<b class="sh-pr">' + esc(x.pr) + (x.old ? ' <s>' + esc(x.old) + '</s>' : '') + '</b></div><div class="xo-act"><button type="button" class="sh-add' + (x.inb ? ' on' : '') + '" data-xs="' + esc(x.shop) + '">' + (x.inb ? L.added : L.add) + '</button>' + (x.det ? '<button type="button" class="xo-det" data-xd2="' + esc(x.det) + '">' + L.det + '</button>' : '') + '</div></article>'; };
    var xoBody = function (x) { return '<small class="xo-d">' + esc(x.d) + '</small>' + (x.inc.length ? '<ul class="xo-inc">' + x.inc.slice(0, 4).map(function (y) { return '<li>' + esc(y) + '</li>'; }).join('') + '</ul>' : '') + (x.metas.length ? '<span class="xo-m">' + x.metas.map(function (y) { return '<i>' + esc(y) + '</i>'; }).join('') + '</span>' : ''); };
    var C1 = fc(CL), P1 = fc(PR);
    var xoBand = function (k) { if (k === 'v') return '<div class="xo-band xo-bv"><div class="xo-bt"><small>' + L.vk + '</small><h2>' + L.vt + '</h2><p>' + L.vs + '</p><button type="button" class="btn btn-coral" data-xbk="1">' + L.vb + ' ↗</button></div><div class="xo-vids">' + ['s1', 's2', 'f09'].map(function (v) { return '<span class="xo-ph9"><video src="assets/media/rebody/clinic/' + v + '.mp4" muted loop playsinline autoplay preload="metadata"></video></span>'; }).join('') + '</div></div>';
      var im = function (id) { var q = ((window.REBODY || {}).prime || []).find(function (x) { return x.id === id; }); return q ? 'assets/products/' + q.img + '.webp' : ''; };
      return '<a class="xo-band xo-bp" href="#prime"><div class="xo-bt"><small>' + L.pk + '</small><h2>' + L.pt + '</h2><p>' + L.ps + '</p><span class="btn btn-coral">' + L.pb + ' ↗</span><span class="xo-pl"><i class="t">tabby</i><i class="m">tamara</i></span></div><div class="xo-pimgs">' + ['multi', 'marine', 'greencoffee', 'ananas', 'biotin'].map(function (x, j) { return '<img src="' + im(x) + '" alt="" style="--j:' + j + '">'; }).join('') + '</div></a>'; };
    var tick = L.tick.concat(L.tick).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('<i>•</i>');
    var pimg = function (id) { var q = ((window.REBODY || {}).prime || []).find(function (x) { return x.id === id; }); return q ? 'assets/products/' + q.img + '.webp' : ''; };
    box.innerHTML = '<div class="sh-tick"><div class="sh-tick-in">' + tick + '<i>•</i>' + tick + '</div></div>'
      + '<div class="xo-fl"><div class="xo-top"><h1>' + L.ttl + '</h1><p>' + L.tts + '</p></div><div class="xo-row" role="tablist">' + [['all', L.all], ['cl', L.cl], ['pr', L.pr]].map(function (o) { return '<button class="xo-t' + (st.t === o[0] ? ' on' : '') + '" data-xt="' + o[0] + '">' + o[1] + '<sup>' + (o[0] === 'all' ? CL.length + PR.length : o[0] === 'cl' ? CL.length : PR.length) + '</sup></button>'; }).join('')
      + '<label class="xo-sort"><span>' + L.sort + '</span><select>' + [['0', L.s0], ['1', L.s1], ['2', L.s2]].map(function (o) { return '<option value="' + o[0] + '"' + (st.s === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label></div>'
      + '<div class="xo-cats">' + ['all'].concat(cats).map(function (c) { return '<button class="xo-c2' + (st.c === c ? ' on' : '') + '" data-xc="' + esc(c) + '">' + esc(c === 'all' ? L.cat : c) + '</button>'; }).join('') + '</div></div>'
      + (st.t === 'all' && st.c === 'all' ? xoBand('v') : '')
      + (showC ? '<section class="sh-rail xo-sec" id="xoCl"><div class="sh-rh"><h2>' + L.cl + '</h2><span class="sh-cnt">' + C1.length + '</span></div><p class="xo-s">' + L.cs + '</p>' + (C1.length ? '<div class="xo-grid">' + C1.map(ccard).join('') + '</div>' : '<p class="xo-none">' + L.none + '</p>') + '</section>' : '')
      + (st.t === 'all' && st.c === 'all' ? xoBand('p') : '')
      + (showP ? '<section class="sh-rail xo-sec" id="xoPr"><div class="sh-rh"><h2>' + L.pr + '</h2><span class="sh-cnt">' + P1.length + '</span></div><p class="xo-s">' + L.ps + '</p>' + (P1.length ? '<div class="xo-grid">' + P1.map(pcard).join('') + '</div>' : '<p class="xo-none">' + L.none + '</p>') + '</section>' : '')
      + '<div class="sh-bento xo-bento"><a class="sh-b sh-b1" href="#xoPr"><div class="sh-bt"><small>' + L.b1k + '</small><h2>' + L.b1t + '</h2><p>' + L.b1s + '</p><span class="btn btn-coral sm">' + L.shop + ' ↗</span></div><div class="sh-bimg"><img src="' + pimg('ananas') + '" alt=""><img src="' + pimg('control') + '" alt=""></div></a>'
      + '<a class="sh-b sh-b2 xo-bph" href="#xoCl" style="--bg:url(' + (CL[1] ? CL[1].img : '') + ')"><div class="sh-bt"><small>' + L.b2k + '</small><h3>' + L.b2t + '</h3><p>' + L.b2s + '</p></div></a>'
      + '<a class="sh-b sh-b3 xo-bph" href="#" data-xbk="1" style="--bg:url(' + (CL[0] ? CL[0].img : '') + ')"><div class="sh-bt"><small>' + L.b3k + '</small><h3>' + L.b3t + '</h3><p>' + L.b3s + '</p></div></a></div>';
    var re = function () { box.dataset.sig = ''; xOffers(); };
    box.querySelectorAll('[data-xt]').forEach(function (b) { b.onclick = function () { st.t = b.dataset.xt; re(); }; });
    box.querySelectorAll('[data-xc]').forEach(function (b) { b.onclick = function () { st.c = b.dataset.xc; re(); }; });
    var se = box.querySelector('.xo-sort select'); se.onchange = function () { st.s = se.value; re(); };
    var bookIt = function (id) { var o = pks.querySelector('[data-book="' + id + '"]') || document.querySelector('[data-book="consult"]'); if (o) o.click(); };
    box.querySelectorAll('[data-xb]').forEach(function (b) { b.onclick = function () { bookIt(b.dataset.xb); }; });
    box.querySelectorAll('[data-pkd2]').forEach(function (b) { b.onclick = function () { var o = pks.querySelector('[data-pkd="' + b.dataset.pkd2 + '"]'); if (o) o.click(); }; });
    box.querySelectorAll('[data-xd2]').forEach(function (b) { b.onclick = function () { var o = xg.querySelector('[data-xd="' + b.dataset.xd2 + '"]'); if (o) o.click(); }; });
    box.querySelectorAll('[data-xbk]').forEach(function (b) { b.onclick = function (e) { e.preventDefault(); bookIt('consult'); }; });
    box.querySelectorAll('[data-xs]').forEach(function (b) { b.onclick = function () { var o = xg.querySelector('[data-shop="' + b.dataset.xs + '"]'); if (o) { o.click(); setTimeout(re, 80); } }; });
    box.querySelectorAll('a[href="#xoPr"], a[href="#xoCl"]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); var id = a.getAttribute('href').slice(1); if (!document.getElementById(id)) { st.t = 'all'; st.c = 'all'; re(); } var el = document.getElementById(id); if (el) (window.RBScrollTo || function (x) { x.scrollIntoView({ behavior: 'smooth' }); })(el); }; });
  }
  function pdpTitle() { var h = document.querySelector('#pdp .pdp-info h1'); if (!h) return; var full = h.textContent.replace(/\u0640/g, ''), short = full.split(/،|, /)[0].trim(); if (h.textContent !== short) { h.textContent = short; h.title = full; h.dataset.kj = '1'; h.dataset.fs = ''; } if (h.dataset.fs !== String(h.clientWidth)) { h.style.removeProperty('font-size'); var fz = parseFloat(getComputedStyle(h).fontSize); while (h.scrollWidth > h.clientWidth + 1 && fz > 18) { fz -= 1; h.style.setProperty('font-size', fz + 'px', 'important'); } h.dataset.fs = String(h.clientWidth); } }
  function navPartners() {
    var a = document.querySelector('header a[href="#about"]'); if (!a) return;
    var ul = a.closest('ul'), li = ul && ul.querySelector('li.plx-np');
    var t = isAr() ? 'شركاؤنا' : 'Our partners';
    if (!li) { li = document.createElement('li'); li.className = 'plx-np'; li.innerHTML = '<a href="#partners"></a>'; a.closest('li').insertAdjacentElement('afterend', li); }
    var l = li.firstChild; if (l.textContent !== t) l.textContent = t;
    l.classList.toggle('cur', document.body.dataset.page === 'partners' || document.documentElement.dataset.page === 'partners');
  }

  /* ===== Rebody Journal v2 (owner 12 Dec: «صفحه المجله محتاجه تحديث وتطوير كبير») ===== */
  var JX_CAT = { ar: { all: 'الكل', face: 'الوجه', skin: 'البشرة', body: 'الجسم', hair: 'الشعر', guide: 'دليل الزيارة', prime: 'متجر ريبودي' },
                 en: { all: 'All', face: 'Face', skin: 'Skin', body: 'Body', hair: 'Hair', guide: 'Visit guide', prime: 'Rebody Prime' } };
  var JX_UI = { ar: { min: 'دقائق قراءة', min1: 'دقائق', read: 'اقرأ المقال', search: 'ابحث في المجلة', latest: 'أحدث المقالات', pick: 'مختارات المحرر', start: 'ابدأ من هنا', startS: 'كل ما تحتاج معرفته قبل زيارتك الأولى وبعد جلستك.', none: 'لا توجد مقالات مطابقة.', res: 'نتيجة', key: 'باختصار', toc: 'محتوى المقال', more: 'مقالات قد تهمك', back: 'كل المقالات', next: 'المقال التالي', prev: 'المقال السابق', q: 'لديك سؤال لم نجب عنه؟', qs: 'احجز استشارتك واسأل المختص مباشرة.', book: 'احجز استشارتك', note: 'معلومات عامة للتوعية، ولا تغني عن استشارة المختص.', ttl: 'مجلة ريبودي', topics: 'تصفّح حسب الموضوع', n: 'مقالات' },
                en: { min: 'min read', min1: 'min', read: 'Read article', search: 'Search the journal', latest: 'Latest articles', pick: 'Editor’s picks', start: 'Start here', startS: 'What to know before your first visit and after your session.', none: 'No matching articles.', res: 'results', key: 'In short', toc: 'In this article', more: 'You may also like', back: 'All articles', next: 'Next article', prev: 'Previous article', q: 'Have a question we haven’t answered?', qs: 'Book a consultation and ask a specialist directly.', book: 'Book a consultation', note: 'General information only; it does not replace a consultation.', ttl: 'Rebody Journal', topics: 'Browse by topic', n: 'articles' } };
  var jxQ = '', jxC = 'all';
  function jxL() { return isAr() ? 'ar' : 'en'; }
  function jxE(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function jxT(a, f) { var L = jxL(), lg = (document.documentElement.lang || 'en').slice(0, 2);
    if (a.old) { var T = window.I18N || {}, k = 'e' + a.old + (f === 't' ? 't' : 'd'); return (T[lg] && T[lg][k]) || (T[L] && T[L][k]) || (T.en && T.en[k]) || ''; }
    return (a[f] || {})[L] || (a[f] || {}).en || ''; }
  function jxB(a) { var L = jxL(); if (a.old) return ((window.RB_ART || {})[L] || {})[a.old] || []; return (a.b || {})[L] || []; }
  function jxList() { return window.RB_JX || []; }
  function jxCard(a, cls) { var L = jxL(), U = JX_UI[L];
    return '<a class="jx-card ' + (cls || '') + '" href="#j-' + a.id + '"><span class="jx-im"><img src="' + a.img + '" alt="" loading="lazy" decoding="async"><em>' + jxE(JX_CAT[L][a.cat]) + '</em></span><span class="jx-tx"><small>' + a.min + ' ' + U.min + '</small><b>' + jxE(jxT(a, 't')) + '</b><span class="jx-d">' + jxE(jxT(a, 'd')) + '</span><i class="jx-go">' + U.read + ' <span>' + (isAr() ? '←' : '→') + '</span></i></span></a>'; }
  function journalX() {
    var el = document.getElementById('jrn'); if (!el || document.documentElement.dataset.page !== 'journal' || !window.RB_JX) return;
    var L = jxL(), U = JX_UI[L], sig = L + '|' + jxC + '|' + jxQ;
    var tabs = document.getElementById('jrnTabs'); if (tabs) tabs.hidden = true;
    if (el.dataset.jx === sig && el.querySelector('.jx')) return;
    el.dataset.jx = sig;
    var A = jxList(), q = jxQ.trim().toLowerCase();
    var F = A.filter(function (a) { return (jxC === 'all' || a.cat === jxC) && (!q || (jxT(a, 't') + ' ' + jxT(a, 'd') + ' ' + JX_CAT[L][a.cat]).toLowerCase().indexOf(q) > -1); });
    var cats = ['all', 'face', 'skin', 'body', 'hair', 'guide', 'prime'];
    var h = '<div class="jx"><div class="jx-bar"><label class="jx-s"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" placeholder="' + U.search + '" value="' + jxE(jxQ) + '"></label><div class="jx-cats">'
      + cats.map(function (c) { var n = c === 'all' ? A.length : A.filter(function (a) { return a.cat === c; }).length; return '<button class="jx-cat' + (c === jxC ? ' on' : '') + '" data-jc="' + c + '">' + JX_CAT[L][c] + '<sup>' + n + '</sup></button>'; }).join('') + '</div></div>';
    if (jxC === 'all' && !q) {
      var f = A[0], side = A.slice(1, 5);
      h += '<div class="jx-lead"><a class="jx-feat" href="#j-' + f.id + '"><img src="' + f.img + '" alt="" decoding="async"><span class="jx-ft"><em>' + JX_CAT[L][f.cat] + ' · ' + f.min + ' ' + U.min + '</em><b>' + jxE(jxT(f, 't')) + '</b><span>' + jxE(jxT(f, 'd')) + '</span><i class="btn btn-coral sm">' + U.read + ' ↗</i></span></a>'
        + '<div class="jx-side"><h3>' + U.pick + '</h3>' + side.map(function (a, k) { return '<a class="jx-row" href="#j-' + a.id + '"><span class="jx-n">' + (k + 1) + '</span><span><em>' + JX_CAT[L][a.cat] + '</em><b>' + jxE(jxT(a, 't')) + '</b><small>' + a.min + ' ' + U.min + '</small></span><img src="' + a.img + '" alt="" loading="lazy"></a>'; }).join('') + '</div></div>';
      h += '<div class="jx-head"><h2>' + U.latest + '</h2></div><div class="jx-grid">' + A.slice(5).map(function (a) { return jxCard(a); }).join('') + '</div>';
      var g = A.filter(function (a) { return a.id === 'visit' || a.id === 'aftercare' || a.id === 'spf'; });
      h += '<div class="jx-start"><div class="jx-st"><h2>' + U.start + '</h2><p>' + U.startS + '</p></div><div class="jx-sl">' + g.map(function (a) { return jxCard(a, 'sm'); }).join('') + '</div></div>';
    } else {
      h += '<div class="jx-head"><h2>' + (q ? F.length + ' ' + U.res : JX_CAT[L][jxC]) + '</h2></div>' + (F.length ? '<div class="jx-grid">' + F.map(function (a) { return jxCard(a); }).join('') + '</div>' : '<p class="jx-none">' + U.none + '</p>');
    }
    h += '</div>';
    el.innerHTML = h;
    el.querySelectorAll('[data-jc]').forEach(function (b) { b.onclick = function () { jxC = b.dataset.jc; journalX(); }; });
    var inp = el.querySelector('.jx-s input');
    if (inp) { inp.oninput = function () { jxQ = inp.value; var pos = inp.selectionStart; journalX(); var n = el.querySelector('.jx-s input'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} } }; }
    var bk = el.querySelector('.jx-cta [data-book]'); if (bk) bk.onclick = function (e) { e.preventDefault(); var o = document.querySelector('header [data-book], .util [data-book], [data-book="consult"]:not(.jx-cta [data-book])'); if (o) o.click(); };
  }
  function jxBook(btn) { btn.onclick = function (e) { e.preventDefault(); var o = [].filter.call(document.querySelectorAll('[data-book]'), function (x) { return !x.closest('.jx-cta, .jxa'); })[0]; if (o) o.click(); }; }
  function jxArticle() {
    var main = document.querySelector('main'); if (!main || !window.RB_JX) return;
    var A = jxList(), sec = document.getElementById('jart');
    if (!sec) { sec = document.createElement('section'); sec.id = 'jart'; sec.className = 'sec jxa-sec'; sec.setAttribute('data-pages', 'jart'); sec.hidden = document.documentElement.dataset.page !== 'jart';
      sec.innerHTML = '<div class="jxa-anc">' + A.map(function (a) { return '<i id="j-' + a.id + '"></i>'; }).join('') + '</div><div class="wrap jxa-w"></div>';
      var jr = document.getElementById('jrnSec'); (jr ? jr : main.lastElementChild).insertAdjacentElement('afterend', sec); }
    var m = /^#a-([1-3])$/.exec(location.hash); if (m) { history.replaceState(null, '', '#j-a' + m[1]); dispatchEvent(new HashChangeEvent('hashchange')); return; }
    var hm = /^#j-([\w-]+)$/.exec(location.hash);
    if (hm && document.documentElement.dataset.page !== 'jart' && !jxArticle.k) { jxArticle.k = 1; setTimeout(function () { jxArticle.k = 0; dispatchEvent(new HashChangeEvent('hashchange')); }, 120); }
    if (document.documentElement.dataset.page !== 'jart' || !hm) return;
    var i = -1; A.forEach(function (a, k) { if (a.id === hm[1]) i = k; }); if (i < 0) return;
    var a = A[i], L = jxL(), U = JX_UI[L], w = sec.querySelector('.jxa-w'), sig = L + a.id;
    document.title = jxT(a, 't') + ' · ' + (isAr() ? 'مجلة ريبودي' : 'Rebody Journal');
    if (w.dataset.sig === sig) return; w.dataset.sig = sig;
    var B = jxB(a), K = (a.k || {})[L] || [], nx = A[(i + 1) % A.length], pv = A[(i - 1 + A.length) % A.length];
    var rel = A.filter(function (x) { return x.id !== a.id && x.cat === a.cat; }).concat(A.filter(function (x) { return x.id !== a.id && x.cat !== a.cat; })).slice(0, 3);
    w.innerHTML = '<div class="jxa"><div class="jxa-prog"><i></i></div><a class="jxa-back" href="#journal">' + (isAr() ? '→ ' : '← ') + U.back + '</a>'
      + '<header class="jxa-h"><em>' + JX_CAT[L][a.cat] + '</em><h1>' + jxE(jxT(a, 't')) + '</h1><p>' + jxE(jxT(a, 'd')) + '</p><small>' + U.ttl + ' · ' + a.min + ' ' + U.min + '</small></header>'
      + '<div class="jxa-img"><img src="' + a.img + '" alt="" decoding="async"></div>'
      + '<div class="jxa-g"><article class="jxa-body">' + (K.length ? '<div class="jxa-key"><h4>' + U.key + '</h4><ul>' + K.map(function (k) { return '<li>' + jxE(k) + '</li>'; }).join('') + '</ul></div>' : '')
      + B.map(function (s, k) { return '<h2 id="jxs' + k + '">' + jxE(s[0]) + '</h2><p>' + jxE(s[1]) + '</p>'; }).join('') + '<p class="jxa-note">' + U.note + '</p>'
      + '<nav class="jxa-pn"><a href="#j-' + pv.id + '"><small>' + U.prev + '</small><b>' + jxE(jxT(pv, 't')) + '</b></a><a href="#j-' + nx.id + '"><small>' + U.next + '</small><b>' + jxE(jxT(nx, 't')) + '</b></a></nav></article>'
      + '<aside class="jxa-side"><div class="jxa-toc"><h4>' + U.toc + '</h4><ol>' + B.map(function (s, k) { return '<li><a href="#j-' + a.id + '" data-jt="' + k + '">' + jxE(s[0]) + '</a></li>'; }).join('') + '</ol></div>'
      + '<div class="jxa-cta"><h4>' + U.q + '</h4><p>' + U.qs + '</p><button class="btn btn-coral">' + U.book + ' ↗</button></div></aside></div>'
      + '<div class="jxa-more"><h2>' + U.more + '</h2><div class="jx-grid">' + rel.map(function (x) { return jxCard(x); }).join('') + '</div></div></div>';
    w.querySelectorAll('[data-jt]').forEach(function (b) { b.onclick = function (e) { e.preventDefault(); var t = document.getElementById('jxs' + b.dataset.jt); if (t) (window.RBScrollTo || function (x) { x.scrollIntoView({ behavior: 'smooth' }); })(t); }; });
    var h1 = w.querySelector('.jxa-h h1'); if (h1) h1.style.setProperty('font-size', 'clamp(32px, 1rem + 3vw, 56px)', 'important'); w.querySelectorAll('.jxa-body h2').forEach(function (x) { x.style.setProperty('font-size', 'clamp(22px, 1rem + .9vw, 29px)', 'important'); });
    jxBook(w.querySelector('.jxa-cta button'));
    if (window.RBScrollTop) window.RBScrollTop(true); else scrollTo(0, 0);
  }
  window.addEventListener('scroll', function () { var p = document.querySelector('#jart:not([hidden]) .jxa-prog i'); if (!p) return; var b = document.querySelector('#jart .jxa-body'); if (!b) return; var r = b.getBoundingClientRect(), t = Math.min(1, Math.max(0, (innerHeight * .35 - r.top) / Math.max(1, r.height - innerHeight * .4))); p.style.transform = 'scaleX(' + t + ')'; }, { passive: true });

  /* ===== BMI calculator page (#bmi), owner 12 Dec, after drnutrition.com/ar-sa/bmi-calculator ===== */
  var BM = {
    ar: { nav: 'حاسبة كتلة الجسم', k: 'صحتك مع ريبودي', t: 'حاسبة مؤشر كتلة الجسم', s: 'احسب مؤشر كتلة الجسم والوزن المناسب لطولك والسعرات التي يحتاجها جسمك يوميًا.', g: 'الجنس', m: 'ذكر', f: 'أنثى', act: 'مستوى النشاط', acts: ['لا أمارس الرياضة تقريبًا', 'أمشي كثيرًا', 'رياضة مرة إلى مرتين أسبوعيًا', 'رياضة 3 إلى 5 مرات أسبوعيًا', 'رياضة 5 إلى 7 مرات أسبوعيًا'], w: 'الوزن', h: 'الطول', a: 'العمر', kg: 'كجم', cm: 'سم', yr: 'سنة', go: 'احسب الآن',
      r: 'نتيجتك', bmi: 'مؤشر كتلة الجسم', cats: ['أقل من الطبيعي', 'وزن طبيعي', 'زيادة في الوزن', 'سمنة'], ideal: 'الوزن المناسب لطولك', bmr: 'معدل الأيض الأساسي', cal: 'السعرات اليومية للحفاظ على وزنك', kcal: 'سعرة', perday: 'يوميًا',
      note: 'النتيجة تقديرية وللتوعية فقط، ولا تفرّق بين الدهون والعضلات. لقياس تكوين جسمك بدقة نستخدم تحليل InBody في الاستشارة.', cta: 'احجز استشارة وتحليل InBody', how: 'كيف نحسبها؟', hw: [['مؤشر كتلة الجسم', 'الوزن بالكيلوجرام مقسومًا على مربع الطول بالمتر.'], ['الوزن المناسب', 'المدى الذي يقابل مؤشر كتلة جسم بين 18.5 و24.9 لطولك.'], ['السعرات اليومية', 'معدل الأيض الأساسي بمعادلة Mifflin-St Jeor مضروبًا في معامل نشاطك.']], err: 'أدخل الوزن والطول والعمر بأرقام صحيحة.', chips: ['مؤشر كتلة الجسم', 'الوزن المناسب', 'السعرات اليومية'], ibT: 'قياس أدق مع تحليل InBody', ibS: 'المؤشر لا يفرّق بين الدهون والعضلات. في الاستشارة نقيس نسبة الدهون والعضلات والماء في جسمك، ونضع خطتك على أساسها.' },
    en: { nav: 'BMI calculator', k: 'Rebody Health', t: 'BMI calculator', s: 'Work out your body mass index, the healthy weight range for your height and the calories your body needs each day.', g: 'Sex', m: 'Male', f: 'Female', act: 'Activity level', acts: ['Little or no exercise', 'I walk a lot', 'Exercise 1 to 2 times a week', 'Exercise 3 to 5 times a week', 'Exercise 5 to 7 times a week'], w: 'Weight', h: 'Height', a: 'Age', kg: 'kg', cm: 'cm', yr: 'years', go: 'Calculate now',
      r: 'Your result', bmi: 'Body mass index', cats: ['Underweight', 'Healthy weight', 'Overweight', 'Obesity'], ideal: 'Healthy weight for your height', bmr: 'Basal metabolic rate', cal: 'Daily calories to maintain your weight', kcal: 'kcal', perday: 'a day',
      note: 'This is an estimate for general information and does not tell fat from muscle. To measure your body composition accurately we use an InBody scan at your consultation.', cta: 'Book a consultation and InBody scan', how: 'How we calculate it', hw: [['Body mass index', 'Weight in kilograms divided by height in metres squared.'], ['Healthy weight', 'The range that gives a BMI of 18.5 to 24.9 at your height.'], ['Daily calories', 'Your basal metabolic rate (Mifflin-St Jeor) multiplied by your activity factor.']], err: 'Enter your weight, height and age as valid numbers.', chips: ['Body mass index', 'Healthy weight', 'Daily calories'], ibT: 'A more accurate picture with InBody', ibS: 'BMI cannot tell fat from muscle. At your consultation we measure your fat, muscle and water, and build your plan on that.' } };
  var bmSt = { g: 'f', act: 0, w: 70, h: 165, a: 30, done: false };
  function bmi() {
    var main = document.querySelector('main'); if (!main) return;
    var L = isAr() ? 'ar' : 'en', t = BM[L], sec = document.getElementById('bmi');
    if (!sec) { sec = document.createElement('section'); sec.id = 'bmi'; sec.className = 'sec plx-bmi'; sec.setAttribute('data-pages', 'bmi'); sec.hidden = document.documentElement.dataset.page !== 'bmi'; var pt = document.getElementById('partners'); (pt || main.lastElementChild).insertAdjacentElement('afterend', sec); }
    if (location.hash === '#bmi' && document.documentElement.dataset.page !== 'bmi' && !bmi.kick) { bmi.kick = 1; setTimeout(function () { bmi.kick = 0; dispatchEvent(new HashChangeEvent('hashchange')); }, 120); }
    if (document.documentElement.dataset.page === 'bmi') document.title = t.t + ' · ' + (L === 'ar' ? 'عيادات ريبودي' : 'Rebody Clinics');
    /* links: footer, full-screen menu */
    document.querySelectorAll('footer').forEach(function (f) { var x = f.querySelector('a.plx-bml'); if (x) { if (x.textContent !== t.nav) x.textContent = t.nav; return; } var a0 = f.querySelector('a.plx-ptl') || f.querySelector('a[href="#journal"]'); if (!a0) return; var a = document.createElement('a'); a.href = '#bmi'; a.className = 'plx-bml ' + a0.className.replace('plx-ptl', ''); a.textContent = t.nav; if (a0.parentElement.tagName === 'LI') { var l2 = document.createElement('li'); l2.appendChild(a); a0.parentElement.after(l2); } else a0.after(a); });
    var mn = document.querySelector('#mnav a[href="#partners"]'); if (mn && !document.querySelector('#mnav a[href="#bmi"]')) { var c = mn.cloneNode(true); c.setAttribute('href', '#bmi'); c.classList.add('plx-bmm'); (function walk(n) { for (var ch = n.firstChild; ch; ch = ch.nextSibling) { if (ch.nodeType === 3 && ch.nodeValue.trim()) { ch.nodeValue = t.nav; return true; } if (ch.nodeType === 1 && walk(ch)) return true; } return false; })(c); (mn.closest('li') || mn).after(mn.closest('li') ? (function () { var l = document.createElement('li'); l.appendChild(c); return l; })() : c); }
    var sig = L + JSON.stringify(bmSt); if (sec.dataset.sig === sig) return; sec.dataset.sig = sig;
    var r = null, w = +bmSt.w, h = +bmSt.h, a = +bmSt.a;
    if (bmSt.done && w > 20 && w < 350 && h > 100 && h < 250 && a >= 15 && a < 110) {
      var m = h / 100, v = w / (m * m), ci = v < 18.5 ? 0 : v < 25 ? 1 : v < 30 ? 2 : 3;
      var bmr = 10 * w + 6.25 * h - 5 * a + (bmSt.g === 'm' ? 5 : -161), fac = [1.2, 1.375, 1.46, 1.55, 1.725][bmSt.act];
      r = { v: v, ci: ci, lo: 18.5 * m * m, hi: 24.9 * m * m, bmr: bmr, cal: bmr * fac, pos: Math.max(0, Math.min(100, (v - 15) / (40 - 15) * 100)) };
    }
    var n0 = function (x) { return Math.round(x).toLocaleString('en-US'); };
    sec.innerHTML = '<div class="wrap"><div class="bm-hero"><img src="assets/media/rebody/images/12-Service-Cards/aesthetic-consultation-1600.webp" alt=""><div class="bm-ht"><span class="eyeb">' + t.k + '</span><h1>' + t.t + '</h1><p>' + t.s + '</p><span class="bm-chips">' + t.chips.map(function (c) { return '<i>' + c + '</i>'; }).join('') + '</span></div></div>'
      + '<div class="bm-g"><form class="bm-form" novalidate>'
      + '<div class="bm-f"><label>' + t.g + '</label><div class="bm-sx"><button type="button" data-g="f" class="' + (bmSt.g === 'f' ? 'on' : '') + '">' + t.f + '</button><button type="button" data-g="m" class="' + (bmSt.g === 'm' ? 'on' : '') + '">' + t.m + '</button></div></div>'
      + '<div class="bm-f"><label>' + t.act + '</label><div class="bm-act">' + t.acts.map(function (x, i) { return '<button type="button" data-act="' + i + '" class="' + (bmSt.act === i ? 'on' : '') + '"><i>' + (i + 1) + '</i>' + x + '</button>'; }).join('') + '</div></div>'
      + '<div class="bm-row">' + [['w', t.w, t.kg], ['h', t.h, t.cm], ['a', t.a, t.yr]].map(function (o) { return '<div class="bm-f bm-n"><label for="bm_' + o[0] + '">' + o[1] + '</label><div class="bm-in"><button type="button" data-st="' + o[0] + ':-1">−</button><input id="bm_' + o[0] + '" inputmode="decimal" value="' + bmSt[o[0]] + '"><button type="button" data-st="' + o[0] + ':1">+</button></div><small>' + o[2] + '</small></div>'; }).join('') + '</div>'
      + '<button type="submit" class="btn btn-coral bm-go">' + t.go + '</button>' + (bmSt.done && !r ? '<p class="bm-err">' + t.err + '</p>' : '') + '</form>'
      + '<div class="bm-res' + (r ? ' on' : '') + '">' + (r ? '<h2>' + t.r + '</h2><div class="bm-big"><b dir="ltr">' + r.v.toFixed(1) + '</b><span class="bm-c c' + r.ci + '">' + t.cats[r.ci] + '</span></div><small class="bm-l">' + t.bmi + '</small>'
        + '<div class="bm-bar"><span class="c0"></span><span class="c1"></span><span class="c2"></span><span class="c3"></span><i style="--p:' + r.pos + '%"></i></div><div class="bm-sc" dir="ltr"><span>15</span><span>18.5</span><span>25</span><span>30</span><span>40</span></div>'
        + '<div class="bm-k"><div><small>' + t.ideal + '</small><b><bdi dir="ltr">' + n0(r.lo) + '–' + n0(r.hi) + '</bdi> ' + t.kg + '</b></div><div><small>' + t.bmr + '</small><b><bdi dir="ltr">' + n0(r.bmr) + '</bdi> ' + t.kcal + '</b></div><div><small>' + t.cal + '</small><b><bdi dir="ltr">' + n0(r.cal) + '</bdi> ' + t.kcal + ' ' + t.perday + '</b></div></div>'
        + '<p class="bm-note">' + t.note + '</p><button type="button" class="btn btn-coral bm-bk">' + t.cta + ' ↗</button>'
        : '<div class="bm-ph"><div class="bm-ring"><b>BMI</b></div><p>' + t.s + '</p></div>') + '</div></div>'
      + '<div class="bm-ib"><img src="assets/media/stock/u-72.webp" alt="" loading="lazy"><div><small>InBody</small><h2>' + t.ibT + '</h2><p>' + t.ibS + '</p><button type="button" class="btn btn-coral bm-bk2">' + t.cta + ' ↗</button></div></div>'
      + '<div class="bm-how"><h2>' + t.how + '</h2><div class="bm-hw">' + t.hw.map(function (x, i) { return '<div><i>' + (i + 1) + '</i><b>' + x[0] + '</b><p>' + x[1] + '</p></div>'; }).join('') + '</div></div></div>';
    var rd = function () { ['w', 'h', 'a'].forEach(function (k) { var e = sec.querySelector('#bm_' + k); if (e) bmSt[k] = String(e.value).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(',', '.'); }); };
    var re = function () { sec.dataset.sig = ''; bmi(); };
    sec.querySelectorAll('[data-g]').forEach(function (b) { b.onclick = function () { rd(); bmSt.g = b.dataset.g; re(); }; });
    sec.querySelectorAll('[data-act]').forEach(function (b) { b.onclick = function () { rd(); bmSt.act = +b.dataset.act; re(); }; });
    sec.querySelectorAll('[data-st]').forEach(function (b) { b.onclick = function () { rd(); var q = b.dataset.st.split(':'); bmSt[q[0]] = Math.max(1, Math.round((+bmSt[q[0]] || 0) + +q[1])); re(); }; });
    sec.querySelector('.bm-form').onsubmit = function (e) { e.preventDefault(); rd(); bmSt.done = true; re(); if (innerWidth < 900) { var x = sec.querySelector('.bm-res'); if (x) (window.RBScrollTo || function (y) { y.scrollIntoView({ behavior: 'smooth' }); })(x); } };
    sec.querySelectorAll('.bm-bk2').forEach(function (x) { x.onclick = function () { var o = document.querySelector('[data-book="consult"]'); if (o) o.click(); }; });
    var bk = sec.querySelector('.bm-bk'); if (bk) bk.onclick = function () { var o = document.querySelector('[data-book="consult"]'); if (o) o.click(); };
  }

  /* ===== FAQ on every service and product page (owner 12 Dec) ===== */
  var FQX = {
    ar: { h: 'الأسئلة الشائعة', hp: 'أسئلة شائعة عن المنتج',
      dt: { none: 'لا تحتاج في الغالب إلى فترة راحة، ويمكنك العودة إلى يومك مباشرة.', min: 'قد تلاحظ احمرارًا أو انتفاخًا خفيفًا يهدأ خلال ساعات إلى يوم، ويمكنك العودة إلى يومك في الغالب.', few: 'قد تحتاج إلى بضعة أيام حتى يهدأ الاحمرار أو الانتفاخ، ويشرح لك المختص ما تتوقعه وكيف تعتني بالمنطقة.', weeks: 'تحتاج إلى فترة تعافٍ تمتد أسابيع، مع تعليمات مكتوبة ومراجعات متابعة يحددها الجراح.' },
      tq: [function (n, sg) { return sg ? 'كم تستغرق العملية؟' : 'كم تستغرق الجلسة؟'; }, function (n, sg) { return sg ? 'هل أحتاج إلى أكثر من عملية؟' : 'كم جلسة أحتاج؟'; }, function (n, sg) { return sg ? 'كم تستغرق فترة التعافي؟' : 'هل أحتاج إلى فترة راحة بعد الجلسة؟'; }, function () { return 'هل هذا العلاج مناسب لي؟'; }, function () { return 'هل يمكنني تقسيط التكلفة؟'; }],
      ta: [function (t) { return (t.cat === 'surgery' ? 'تستغرق العملية نحو ' : 'تستغرق الجلسة نحو ') + t.minutes + ' دقيقة، ويضاف إليها وقت قصير للتحضير والمراجعة.'; }, function (t) { return t.sessions === '1' ? 'تكفي في الغالب جلسة واحدة، ويحدد المختص بعد الاستشارة إن كنت تحتاج إلى متابعة.' : 'يختلف العدد حسب حالتك وهدفك، وفي الغالب ' + t.sessions.replace(' / 3–4 mo', ' كل 3 إلى 4 أشهر').replace('–', ' إلى ') + ' جلسات. يحدد المختص العدد المناسب لك بعد الاستشارة.'; }, null, function () { return 'نقرر ذلك معك في الاستشارة بعد فحص المنطقة ومعرفة تاريخك الصحي والأدوية التي تستخدمها. إن لم يكن مناسبًا لك نقترح بديلًا أنسب.'; }, function () { return 'نعم، يمكنك تقسيط التكلفة مع tabby أو tamara حسب الشروط المتاحة وقت الحجز.'; }],
      sur: ['هل تُجرى العملية تحت التخدير؟', 'يحدد الجراح نوع التخدير المناسب لك بعد الفحص، ويشرح لك الخطوات والمخاطر قبل أن توقّع على الموافقة.'],
      pq: [function () { return 'ما محتوى العبوة؟'; }, function () { return 'كيف أستخدم المنتج؟'; }, function () { return 'هل يناسبني إن كنت حاملًا أو مرضعًا أو أتناول أدوية؟'; }, function () { return 'هل يمكنني استخدامه مع منتجات ريبودي الأخرى؟'; }, function () { return 'هل المنتج أصلي؟'; }, function () { return 'هل يمكنني الدفع بالتقسيط؟'; }],
      use: { collagen: 'اتبع طريقة الاستخدام والكمية المكتوبة على العبوة. يمكن خلط الكولاجين بالماء أو بمشروبك المفضل.', beauty: 'اتبع الجرعة المكتوبة على العبوة، ولا تتجاوزها.', drinks: 'اخلط الظرف بالماء كما هو مكتوب على العبوة، ويفضّل ظرف واحد في اليوم إلا إن وجّهك المختص بغير ذلك.', tea: 'ضع الكيس في كوب ماء ساخن واتركه بضع دقائق حسب ما هو مكتوب على العبوة.' },
      pa: [null, null, 'المكملات الغذائية لا تغني عن نظام غذائي متوازن. إن كنت حاملًا أو مرضعًا أو تتناول أدوية أو لديك حالة صحية، استشر طبيبك أو الصيدلي قبل الاستخدام.', 'نعم في الغالب، واسأل المختص في استشارتك عن الروتين الأنسب لك حتى لا تتكرر المكونات.', 'نعم، جميع المنتجات في متجر ريبودي من منتجات ريبودي الأصلية.', 'نعم، يمكنك الدفع على دفعات مع tabby أو tamara عند إتمام الطلب.'] },
    en: { h: 'Frequently asked questions', hp: 'Product FAQs',
      dt: { none: 'Usually no downtime; you can carry on with your day.', min: 'You may see mild redness or swelling that settles within hours to a day; most people carry on as normal.', few: 'Allow a few days for redness or swelling to settle. Your specialist explains what to expect and how to care for the area.', weeks: 'Recovery takes a few weeks, with written instructions and follow-up reviews set by your surgeon.' },
      tq: [function (n, sg) { return sg ? 'How long does the procedure take?' : 'How long does a session take?'; }, function (n, sg) { return sg ? 'Will I need more than one procedure?' : 'How many sessions will I need?'; }, function (n, sg) { return sg ? 'How long is recovery?' : 'Is there any downtime?'; }, function () { return 'Is this treatment right for me?'; }, function () { return 'Can I pay in instalments?'; }],
      ta: [function (t) { return 'About ' + t.minutes + ' minutes, plus a little time to prepare and review.'; }, function (t) { return t.sessions === '1' ? 'Usually one session; your specialist tells you after the consultation if you need a follow-up.' : 'It depends on your goal and starting point, usually ' + t.sessions.replace('–', ' to ') + ' sessions. Your specialist confirms the number after your consultation.'; }, null, function () { return 'We decide together at your consultation after examining the area and reviewing your health history and medicines. If it is not right for you, we suggest a better option.'; }, function () { return 'Yes, you can spread the cost with tabby or tamara, subject to the terms available when you book.'; }],
      sur: ['Is the procedure done under anaesthetic?', 'Your surgeon chooses the right anaesthetic after examining you, and explains the steps and risks before you sign your consent.'],
      pq: [function () { return 'What is in the pack?'; }, function () { return 'How do I use it?'; }, function () { return 'Is it suitable if I am pregnant, breastfeeding or take medicines?'; }, function () { return 'Can I use it with other Rebody products?'; }, function () { return 'Is the product genuine?'; }, function () { return 'Can I pay in instalments?'; }],
      use: { collagen: 'Follow the directions and amount on the pack. You can mix collagen with water or your favourite drink.', beauty: 'Take the amount shown on the pack and do not exceed it.', drinks: 'Mix one sachet with water as shown on the pack, usually one a day unless your specialist advises otherwise.', tea: 'Steep one bag in hot water for a few minutes, as shown on the pack.' },
      pa: [null, null, 'Food supplements do not replace a balanced diet. If you are pregnant, breastfeeding, take medicines or have a health condition, ask your doctor or pharmacist before use.', 'Usually yes. Ask your specialist at your consultation which routine suits you, so ingredients are not doubled up.', 'Yes. Everything in Rebody Prime is a genuine Rebody product.', 'Yes, you can pay in instalments with tabby or tamara at checkout.'] } };
  var FQ_ONE = {
    ar: { consult: ['ماذا يحدث في الاستشارة؟', 'نسمع هدفك ونفحص المنطقة، وقد نجري تحليل InBody أو فحص البشرة، ثم نشرح الخيارات والتكلفة بوضوح.'], laser: ['ماذا أفعل قبل جلسة الليزر؟', 'احلق المنطقة قبل الجلسة بيوم، وتجنب النتف والشمع والتسمير قبلها.'], hydra: ['هل يمكنني وضع المكياج بعد الجلسة؟', 'يفضّل تجنب المكياج الثقيل لبقية اليوم، واستخدام واقي الشمس يوميًا.'], microneedle: ['هل الجلسة مؤلمة؟', 'نضع كريمًا مخدرًا موضعيًا قبل البدء، وأغلب الناس يشعرون بوخز خفيف فقط.'], lips: ['متى أرى الشكل النهائي؟', 'بعد نحو أسبوعين حين يهدأ الانتفاخ، ونراجعك عندها لنقرر إن كان يحتاج تعديلًا بسيطًا.'], filler: ['كم تدوم النتيجة؟', 'تختلف المدة حسب المنطقة ونوع المادة وطبيعة الجسم، ويشرح لك الطبيب ما تتوقعه في حالتك.'], antiwrinkle: ['متى تظهر النتيجة؟', 'تبدأ بالظهور خلال أيام وتكتمل عادة خلال أسبوعين، ونراجعك بعدها.'], cristal: ['متى ألاحظ التغيير؟', 'يظهر التغيير تدريجيًا خلال أسابيع بعد الجلسات، ونقيس التقدم بتحليل InBody.'], venus: ['ما الإحساس أثناء الجلسة؟', 'دفء مريح على سطح البشرة، ولا يحتاج في الغالب إلى فترة راحة.'], lymph: ['هل المساج اللمفاوي مؤلم؟', 'لا، يعتمد على حركات خفيفة ومنتظمة والإحساس مريح.'], prp: ['من أين تؤخذ البلازما؟', 'نسحب كمية صغيرة من دمك، ونحضّر منها البلازما في العيادة ثم نحقنها في فروة الرأس.'], peel: ['هل تتقشر البشرة بعد الجلسة؟', 'قد تلاحظ تقشرًا خفيفًا حسب نوع التقشير، فلا تنزعه بيدك واستخدم مرطبًا وواقي شمس.'] },
    en: { consult: ['What happens at the consultation?', 'We listen to your goal and examine the area, may run an InBody or skin scan, then explain the options and cost clearly.'], laser: ['How should I prepare for laser?', 'Shave the day before, and avoid waxing, plucking and tanning beforehand.'], hydra: ['Can I wear make-up afterwards?', 'Skip heavy make-up for the rest of the day and use SPF daily.'], microneedle: ['Does it hurt?', 'We apply a numbing cream first; most people feel only light prickling.'], lips: ['When will I see the final shape?', 'After about two weeks, once swelling settles. We review you then and decide if a small top-up is needed.'], filler: ['How long does it last?', 'It depends on the area, the product and the person. Your doctor explains what to expect for you.'], antiwrinkle: ['When will I see results?', 'Change starts within days and usually settles by two weeks, when we review you.'], cristal: ['When will I notice a change?', 'Change builds gradually over the weeks after your sessions, and we track it with InBody.'], venus: ['What does it feel like?', 'A comfortable warmth on the skin, usually with no downtime.'], lymph: ['Is lymphatic drainage painful?', 'No. It uses light, rhythmic movements and feels relaxing.'], prp: ['Where does the plasma come from?', 'We take a small amount of your blood, prepare the plasma in the clinic, then inject it into the scalp.'], peel: ['Will my skin peel?', 'You may see light flaking depending on the peel. Do not pick it; use moisturiser and SPF.'] } };
  function fqHtml(list, open) { return list.map(function (q, i) { return '<details' + (open && !i ? ' open' : '') + ' class="plx-fq-i"><summary>' + esc(q[0]) + '<i>+</i></summary><p>' + esc(q[1]) + '</p></details>'; }).join(''); }
  function faqX() {
    var pg = document.documentElement.dataset.page, L = isAr() ? 'ar' : 'en', F = FQX[L], R = window.REBODY || {};
    if (pg === 'service') {
      var id = (location.hash.match(/^#t-([\w-]+)/) || [])[1], t = id && (R.treatments || []).find(function (x) { return x.id === id; }); if (!t) return;
      var box = [].filter.call(document.querySelectorAll('.fq'), function (x) { var sp = x.closest('[data-pages]'); return sp && /(^| )service( |$)/.test(sp.dataset.pages) && !x.closest('#plxPfq') && x.querySelector('details'); })[0]; if (!box) return; var list = box.lastElementChild; if (!list) return;
      if (list.dataset.plxfq === L + id) return;
      list.querySelectorAll('.plx-fq-i').forEach(function (x) { x.remove(); });
      var n = shTr('t_' + id) || id, Q = [];
      if (FQ_ONE[L][id]) Q.push(FQ_ONE[L][id]);
      F.tq.forEach(function (fq, k) { var a = k === 2 ? F.dt[t.downtime] : (k === 1 && t.cat === 'surgery') ? (L === 'ar' ? 'تكفي عملية واحدة في الغالب، ويحدد الجراح بعد الفحص إن كنت تحتاج إلى إجراء إضافي.' : 'One procedure is usually enough; your surgeon tells you after examining you if anything more is needed.') : F.ta[k] && F.ta[k](t); if (a) Q.push([fq(n, t.cat === 'surgery'), a]); });
      if (t.cat === 'surgery') Q.splice(3, 0, F.sur);
      list.querySelectorAll('details[open]').forEach(function (d) { d.removeAttribute('open'); });
      list.insertAdjacentHTML('afterbegin', fqHtml(Q, true)); list.dataset.plxfq = L + id;
    }
    if (pg === 'product') {
      var pid = (location.hash.match(/^#p-([\w-]+)/) || [])[1], p = pid && (R.prime || []).find(function (x) { return x.id === pid; }), host = document.getElementById('pdp'); if (!p || !host) return;
      var sec = document.getElementById('plxPfq');
      if (sec && sec.dataset.k === L + pid && host.contains(sec)) return;
      if (sec) sec.remove();
      var nm = shTr('pr_' + pid) || pid, pd = shTr('pd_' + pid), QQ = [];
      F.pq.forEach(function (fq, k) { var a = k === 0 ? pd : k === 1 ? F.use[p.cat] : F.pa[k]; if (a) QQ.push([fq(nm), a]); });
      sec = document.createElement('section'); sec.id = 'plxPfq'; sec.className = 'plx-pfq'; sec.dataset.k = L + pid;
      sec.innerHTML = '<div class="fq"><div><div class="eyebrow">FAQ</div><h2 class="h2">' + F.hp + '</h2></div><div>' + fqHtml(QQ, true) + '</div></div>';
      host.appendChild(sec);
    }
  }

  /* one banner per page: never two banners next to each other (owner 12 Dec) */
  function oneBanner() { var _pg = document.documentElement.dataset.page; if (oneBanner._pg === _pg && Date.now() - (oneBanner._t || 0) < 2000) return; oneBanner._pg = _pg; oneBanner._t = Date.now(); var main = document.querySelector('main'); if (!main) return; var B = /(^| )(phero|plx-b\d|plx-hero|gband)( |$)|^plx-b\d$|^plxHero$/;
    var vis = [].filter.call(main.children, function (e) { return !e.hidden && e.offsetHeight > 40 && getComputedStyle(e).display !== 'none' && !e.classList.contains('plx-nb'); });
    var isB = function (e) { return B.test(e.className || '') || B.test(e.id || '') || (e.id || '').indexOf('plx-b') === 0; };
    for (var i = 1; i < vis.length; i++) { if (isB(vis[i]) && isB(vis[i - 1])) vis[i].classList.add('plx-nb'); }
    main.querySelectorAll('.plx-nb').forEach(function (e) { if (!e._pg) e._pg = document.documentElement.dataset.page; if (e._pg !== document.documentElement.dataset.page) { e.classList.remove('plx-nb'); e._pg = null; } }); }

  /* footer: links grouped by section (owner 12 Dec) */

  /* owner: all Rebody tools listed in the header, footer and as ads on home (never labelled free) */
  var TOOLS = { ar: [['#bmi', 'حاسبة كتلة الجسم', 'المؤشر والوزن المناسب والسعرات', '', 'assets/media/v11/px-6461076-800.webp'],
      ['#health', 'سجل الأكل', 'سجّل وجباتك اليومية وسعراتها', 'food', 'assets/media/v11/px-7659869-800.webp'],
      ['#health', 'تصوير الوجبة', 'صوّر وجبتك واعرف مكوناتها', 'photo', 'assets/media/rebody/clinic/p15.webp'],
      ['#health', 'الحاسبات', 'الوزن المناسب والسعرات والماء', 'calc', 'assets/media/rebody/journey/hb_measure.webp'],
      ['#account', 'نتائج InBody', 'قياساتك في العيادة بوضوح', 'inbody', 'assets/media/rebody/journey/hb_inbody.webp'],
      ['#account', 'أخصائي التغذية', 'تواصل مع فريق التغذية', 'chat', 'assets/media/rebody/journey/hb_consult.webp'],
      ['#account', 'نقاط ريبودي', 'نقاطك مع كل زيارة وطلب', 'points', 'assets/media/rebody/journey/hb_welcome.webp'],
      ['#plan', 'صمّم خطتك', 'اختر هدفك واعرف التكلفة', '', 'assets/media/v11/px-7578797-800.webp'],
      ['#expert', 'اسأل الخبير', 'أرسل سؤالك للمختص', '', 'assets/media/v11/px-6629375-800.webp']],
    en: [['#bmi', 'BMI calculator', 'BMI, healthy weight and calories', '', 'assets/media/v11/px-6461076-800.webp'],
      ['#health', 'Food log', 'Log your daily meals and calories', 'food', 'assets/media/v11/px-7659869-800.webp'],
      ['#health', 'Meal photo', 'Snap your meal and see what is in it', 'photo', 'assets/media/rebody/clinic/p15.webp'],
      ['#health', 'Calculators', 'Healthy weight, calories and water', 'calc', 'assets/media/rebody/journey/hb_measure.webp'],
      ['#account', 'InBody results', 'Your clinic measurements, clearly', 'inbody', 'assets/media/rebody/journey/hb_inbody.webp'],
      ['#account', 'Nutrition specialist', 'Talk to our nutrition team', 'chat', 'assets/media/rebody/journey/hb_consult.webp'],
      ['#account', 'Rebody points', 'Your points with every visit and order', 'points', 'assets/media/rebody/journey/hb_welcome.webp'],
      ['#plan', 'Build your plan', 'Choose your goal and see the cost', '', 'assets/media/v11/px-7578797-800.webp'],
      ['#expert', 'Ask the expert', 'Send your question to a specialist', '', 'assets/media/v11/px-6629375-800.webp']] };
  /* links to one tool inside #health open that tab */
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[data-hxt]'); if (!a) return; try { sessionStorage.setItem('hxt', a.dataset.hxt); } catch (x) {} if (location.hash === a.getAttribute('href')) setTimeout(hxTab, 50); }, true);
  function hxTab() { var t; try { t = sessionStorage.getItem('hxt'); } catch (x) {} var pgx = document.documentElement.dataset.page; if (!t || (pgx !== 'health' && pgx !== 'account')) return; var b = document.querySelector('main [data-tab="' + t + '"]'); if (!b) return; try { sessionStorage.removeItem('hxt'); } catch (x) {} b.click(); }

  /* calculators listed in the header (owner 12 Dec 20:06): each opens its calculator in «أدوات ريبودي» */
  var CALCS = { ar: [['bmi', 'حاسبة كتلة الجسم', 'المؤشر والوزن المناسب'], ['ideal', 'الوزن المثالي', 'حسب الطول والجنس والهيكل'], ['kcal', 'السعرات اليومية', 'حسب هدفك ونشاطك'], ['burn', 'السعرات المحروقة', 'حسب النشاط والمدة'], ['bodyfat', 'نسبة الدهون', 'بمقاسات الجسم'], ['tdee', 'الحرق اليومي TDEE', 'الأيض ومستوى النشاط'], ['macros', 'توزيع الماكروز', 'بروتين وكارب ودهون'], ['water', 'احتياج الماء', 'حسب الوزن والرياضة'], ['all', 'كل الحاسبات', 'مكتبة حاسبات ريبودي كاملة']],
    en: [['bmi', 'BMI calculator', 'BMI and healthy weight'], ['ideal', 'Ideal weight', 'By height, sex and frame'], ['kcal', 'Daily calories', 'By goal and activity'], ['burn', 'Calories burned', 'By activity and time'], ['bodyfat', 'Body fat', 'From body measurements'], ['tdee', 'TDEE', 'Metabolism and activity'], ['macros', 'Macros', 'Protein, carbs and fat'], ['water', 'Water need', 'By weight and exercise'], ['all', 'All calculators', 'The full Rebody calculator library']] };
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[data-hxc]'); if (!a) return; var id = a.dataset.hxc; try { sessionStorage.setItem('hxt', 'calc'); if (id !== 'all') sessionStorage.setItem('hxc', id); else sessionStorage.removeItem('hxc'); } catch (x) {} if (location.hash === '#health') { setTimeout(hxTab, 30); if (id !== 'all') setTimeout(function () { dispatchEvent(new CustomEvent('rb-hxc', { detail: id })); }, 120); } }, true);
  /* footer groups follow the tab row and the side menu (owner 12 Dec): Clinic, Shop, Health, Discover, About, then Contact */
  var FT = {
    ar: [['عيادات ريبودي', [['#treatments', 'خدماتنا'], ['#results', 'نتائجنا'], ['#devices', 'تقنياتنا'], ['#clinic', 'عيادتنا'], ['#packages', 'الباقات']]],
      ['متجر ريبودي', [['#prime', 'متجر ريبودي'], ['#x', 'العروض'], ['#shop', 'كل المنتجات', 1], ['#original', 'ضمان الأصالة', 1]]],
      'H',
      ['اكتشف', [['#journal', 'المجلة'], ['#faq-shop', 'الأسئلة الشائعة', 1]]],
      ['عن ريبودي', [['#about', 'من نحن'], ['#partners', 'شركاؤنا', 0, 'plx-ptl'], ['#contact', 'تواصل معنا', 1]]],
      ['المزيد', [['#account', 'حسابي'], ['#cart', 'السلة'], ['#shipping', 'الشحن والتوصيل', 1], ['#returns', 'الإرجاع والاسترداد', 1]]]],
    en: [['Rebody Clinic', [['#treatments', 'Our services'], ['#results', 'Our results'], ['#devices', 'Our technology'], ['#clinic', 'Our clinic'], ['#packages', 'Packages']]],
      ['Rebody Shop', [['#prime', 'Rebody Shop'], ['#x', 'Offers'], ['#shop', 'All products', 1], ['#original', 'Authenticity', 1]]],
      'H',
      ['Discover', [['#journal', 'Journal'], ['#faq-shop', 'FAQs', 1]]],
      ['About Rebody', [['#about', 'About us'], ['#partners', 'Our partners', 0, 'plx-ptl'], ['#contact', 'Contact us', 1]]],
      ['More', [['#account', 'My account'], ['#cart', 'Basket'], ['#shipping', 'Shipping', 1], ['#returns', 'Returns', 1]]]] };
  function footerX() {
    var g = document.querySelector('footer .fgrid2'); if (!g) return; var L = isAr() ? 'ar' : 'en';
    var cols = [].filter.call(g.children, function (c) { return !c.classList.contains('plx-ftc'); });
    var clinic = cols.filter(function (c) { return c.querySelector('h6[data-i="ft_clinic"]'); })[0];
    var sig = L + '|t6|' + ['shop', 'original', 'faq-shop', 'contact', 'health', 'shipping', 'returns'].map(function (x) { return document.getElementById(x) ? 1 : 0; }).join('');
    if (g.dataset.ftx === sig && document.querySelector('footer .plx-ftx')) return; g.dataset.ftx = sig;
    g.querySelectorAll('.plx-ftc').forEach(function (x) { x.remove(); });
    if (clinic) clinic.style.display = 'none';
    var tr6 = g.querySelector('h6[data-i="ft_treat"]'); if (tr6) tr6.parentElement.style.display = 'none'; /* services are inside «Rebody Clinic» now */
    var anchor = clinic || cols[1];
    var FTH = [L === 'ar' ? 'صحتك مع ريبودي' : 'Rebody Health', TOOLS[L].filter(function (t) { return t[0] !== '#account'; }).map(function (t) { return [t[0], t[1], t[0] === '#health' ? 1 : 0, '', t[3]]; })];
    var FTL = FT[L].map(function (x) { return x === 'H' ? FTH : x; });
    FTL.slice().reverse().forEach(function (grp) {
      var d = document.createElement('div'); d.className = 'plx-ftc';
      d.innerHTML = '<h6>' + grp[0] + '</h6><ul>' + grp[1].filter(function (l) { return !l[2] || document.getElementById(l[0].slice(1)); }).map(function (l) { return '<li><a href="' + l[0] + '"' + (l[3] ? ' class="' + l[3] + '"' : '') + (l[4] ? ' data-hxt="' + l[4] + '"' : '') + (l[5] ? ' data-hxc="' + l[5] + '"' : '') + '>' + l[1] + '</a></li>'; }).join('') + '</ul>';
      anchor.insertAdjacentElement('afterend', d); });
    g.classList.add('plx-ftg');
    var ex = document.querySelector('footer .plx-ftx'); if (ex) ex.remove();
    var X = L === 'ar' ? { st: 'قصتنا', sx: 'ريبودي عيادة تجميل ونحت جسم تجمع الطب والتغذية والتقنيات الحديثة تحت سقف واحد. نبدأ معك باستشارة، ونكتب لك خطة واحدة بسعر واضح، ونتابعك بعد كل جلسة.', sm: 'اعرف أكثر عنا', pay: 'طرق الدفع', pr: [['🚚', 'التوصيل إلى جميع مدن المملكة خلال 2 إلى 5 أيام'], ['↩', 'استرجاع المنتجات غير المفتوحة خلال 14 يومًا'], ['✓', 'منتجات ريبودي الأصلية']] }
      : { st: 'Our story', sx: 'Rebody is an aesthetics and body-contouring clinic that brings medicine, nutrition and modern technology under one roof. We start with a consultation, write one plan with a clear price, and follow up after every session.', sm: 'More about us', pay: 'Ways to pay', pr: [['🚚', 'Delivery to every city in Saudi Arabia in 2 to 5 days'], ['↩', 'Returns on unopened products within 14 days'], ['✓', 'Genuine Rebody products']] };
    var pays = ['Visa', 'Mastercard', 'mada', 'Apple Pay', 'tabby', 'tamara'];
    g.insertAdjacentHTML('afterend', '<div class="plx-ftx"><div class="fx-st"><h6>' + X.st + '</h6><p>' + X.sx + '</p><a href="#about">' + X.sm + ' ' + (L === 'ar' ? '←' : '→') + '</a></div><div class="fx-pay"><h6>' + X.pay + '</h6><div class="fx-pl">' + pays.map(function (n) { var lg = { 'Visa': 'visa.svg', 'Mastercard': 'mastercard.svg', 'Apple Pay': 'applepay.svg', 'tamara': 'tamara.png' }[n]; return '<span class="' + (lg ? 'lg' : 'tx') + '" dir="ltr" title="' + n + '">' + (lg ? '<img src="assets/pay/' + lg + '" alt="' + n + '">' : n) + '</span>'; }).join('') + '</div><ul>' + X.pr.map(function (r) { return '<li><i>' + r[0] + '</i>' + r[1] + '</li>'; }).join('') + '</ul></div></div>');
  }

  /* basket: summary shows every detail (owner 12 Dec): items, customer, delivery, payment, discounts, VAT */
  function cartX() {
    if (document.documentElement.dataset.page !== 'cart') return;
    var ar = isAr(), sm = document.getElementById('cartSum'), list = document.getElementById('cartList');
    if (list) list.querySelectorAll('.ce-btns a').forEach(function (a) { var h = a.getAttribute('href'), t = h === '#x' ? (ar ? 'العروض' : 'Offers') : h === '#treatments' ? (ar ? 'خدماتنا' : 'Our services') : null; if (t && a.textContent.replace(/\s|↗/g, '') !== t.replace(/\s/g, '')) a.textContent = t + ' ↗'; });
    if (!sm || !list || !list.querySelector('.crow')) return;
    var ck = document.getElementById('ck'), v = function (k) { var e = ck && ck.querySelector('[data-v="' + k + '"]'); if (!e) return ''; if (e.tagName === 'SELECT') { var o = e.options[e.selectedIndex]; return o && o.value ? o.textContent.trim() : ''; } return e.value.trim(); };
    var on = function (sel) { var e = ck && ck.querySelector(sel); if (!e) return ''; var b = e.querySelector('b, strong'); return (b || e).textContent.trim(); };
    var rows = [].map.call(list.querySelectorAll('.crow'), function (r) { return { n: (r.querySelector('.crow-t b') || {}).textContent || '', q: (r.querySelector('.step-c output') || {}).textContent || '1', p: (r.querySelector('.crow-p b') || {}).textContent || '', k: r.dataset.kind }; });
    var hasP = rows.some(function (r) { return r.k === 's'; }), hasT = rows.some(function (r) { return r.k === 't'; });
    var nm = (v('name') + ' ' + v('last')).trim() || ((ck && ck.querySelector('.ck-user b')) || {}).textContent || '';
    var method = on('.ck-chips [aria-pressed="true"]'), pay = on('[data-pay][aria-pressed="true"], [data-pay].on, .ck-pay [aria-pressed="true"]');
    var city = v('city'), dist = v('a_distSel') || v('a_dist');
    var dash = ar ? 'يُضاف في خطوة الدفع' : 'Added at checkout';
    var L = ar ? { it: 'المنتجات والخدمات', cu: 'بيانات الطلب', nm: 'الاسم', ph: 'الجوال', ct: 'المدينة', ds: 'الحي', mt: 'الاستلام', py: 'طريقة الدفع', sh: 'الشحن', shv: 'خلال 2 إلى 5 أيام', ss: 'المواعيد', ssv: 'يحددها فريقنا معك', vat: 'الأسعار شاملة ضريبة القيمة المضافة' }
                 : { it: 'Items', cu: 'Order details', nm: 'Name', ph: 'Phone', ct: 'City', ds: 'Area', mt: 'Delivery method', py: 'Payment', sh: 'Shipping', shv: 'In 2 to 5 days', ss: 'Appointments', ssv: 'Set with our team', vat: 'Prices include VAT' };
    var dl = function (a, b, cls) { return '<div' + (cls ? ' class="' + cls + '"' : '') + '><dt>' + esc(a) + '</dt><dd>' + esc(b) + '</dd></div>'; };
    var html = '<div class="plx-csd"><h4>' + L.it + '</h4><ul>' + rows.map(function (r) { return '<li><span>' + esc(r.n) + ' <em>× ' + esc(r.q) + '</em></span><b>' + esc(r.p) + '</b></li>'; }).join('') + '</ul>'
      + '<h4>' + L.cu + '</h4><dl>' + dl(L.nm, nm || dash, nm ? '' : 'mu') + dl(L.ph, v('phone') || dash, v('phone') ? '' : 'mu') + (city ? dl(L.ct, city) : '') + (dist ? dl(L.ds, dist) : '') + (hasP && method ? dl(L.mt, method) : '') + dl(L.py, pay || dash, pay ? '' : 'mu')
      + (hasP ? dl(L.sh, L.shv) : '') + (hasT ? dl(L.ss, L.ssv) : '') + '</dl></div>';
    var box = sm.querySelector('.plx-csd'), sig = html;
    if (box && box.dataset.s === String(sig.length) + nm + pay + city + method + v('phone')) return;
    if (box) box.remove();
    var h3 = sm.querySelector('h3'); if (!h3) return; h3.insertAdjacentHTML('afterend', html); box = sm.querySelector('.plx-csd'); box.dataset.s = String(sig.length) + nm + pay + city + method + v('phone');
    var t = sm.querySelector('.cs-t'); if (t && !sm.querySelector('.plx-vat')) t.insertAdjacentHTML('afterend', '<p class="plx-vat">' + L.vat + '</p>');
    if (!cartX.b) { cartX.b = 1; document.addEventListener('input', function (e) { if (e.target.closest && e.target.closest('#ck')) setTimeout(cartX, 30); }); document.addEventListener('change', function (e) { if (e.target.closest && e.target.closest('#ck')) setTimeout(cartX, 30); }); document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#ck')) setTimeout(cartX, 80); }); }
  }

  /* header: group the rest of the menu like «عيادات ريبودي» (owner 12 Dec) */
  var GM = {
    ar: [['shop', 'متجر ريبودي', ['prime', 'product', 'x', 'shop', 'cart', 'original'], [['#prime', 'متجر ريبودي', 'الكولاجين والمكملات والقهوة والشاي'], ['#x', 'العروض', 'عروض العيادات والمنتجات'], ['#shop', 'كل المنتجات', 'بحث وفلاتر وترتيب', 1], ['#original', 'ضمان الأصالة', 'كيف تتأكد أن المنتج أصلي', 1]]],
      ['tools', 'صحتك مع ريبودي', ['bmi', 'health', 'plan', 'expert'], 'T'],
      ['disc', 'اكتشف', ['journal', 'jart', 'article', 'faq-shop'], [['#journal', 'المجلة', 'مقالات وأدلة قبل الجلسة وبعدها'], ['#faq-shop', 'الأسئلة الشائعة', 'الطلب والدفع والاسترجاع', 1]]],
      ['about', 'عن ريبودي', ['about', 'partners', 'contact'], [['#about', 'من نحن', 'قصتنا وطريقة عملنا'], ['#partners', 'شركاؤنا', 'الشراكات وطلب شراكة'], ['#contact', 'تواصل معنا', 'الهاتف والواتساب والبريد', 1]]]],
    en: [['shop', 'Rebody Shop', ['prime', 'product', 'x', 'shop', 'cart', 'original'], [['#prime', 'Rebody Prime', 'Collagen, supplements, coffee and tea'], ['#x', 'Offers', 'Clinic and product offers'], ['#shop', 'All products', 'Search, filters and sorting', 1], ['#original', 'Authenticity', 'How to check a genuine product', 1]]],
      ['tools', 'Rebody Health', ['bmi', 'health', 'plan', 'expert'], 'T'],
      ['disc', 'Discover', ['journal', 'jart', 'article', 'faq-shop'], [['#journal', 'Journal', 'Guides for before and after sessions'], ['#faq-shop', 'FAQs', 'Orders, payment and returns', 1]]],
      ['about', 'About Rebody', ['about', 'partners', 'contact'], [['#about', 'About us', 'Our story and how we work'], ['#partners', 'Our partners', 'Partnerships and requests'], ['#contact', 'Contact us', 'Phone, WhatsApp and email', 1]]]] };
  function groupMenus() {
    var ul = document.querySelector('.hdr .menu'); if (!ul) return; var L = isAr() ? 'ar' : 'en', pg = document.documentElement.dataset.page;
    var np = ul.querySelector(':scope > li.plx-np'); if (np) np.classList.add('plx-rc-hide');
    var prev = ul.querySelector(':scope > li.plx-rc:not(.plx-g)'); if (!prev) return;
    GM[L].forEach(function (g) {
      var li = ul.querySelector(':scope > li.plx-g[data-g="' + g[0] + '"]');
      if (!li) { li = document.createElement('li'); li.className = 'plx-rc plx-g'; li.dataset.g = g[0]; }
      if (li.previousElementSibling !== prev) prev.after(li);
      var items = (g[3] === 'C' ? CALCS[L].map(function (c) { return ['#health', c[1], c[2], 1, '', c[0]]; }) : g[3] === 'T' ? TOOLS[L].map(function (t) { return [t[0], t[1], t[2], t[0] === '#health' ? 1 : 0, t[3]]; }) : g[3]).filter(function (r) { return !r[3] || document.getElementById(r[0].slice(1)); });
      var sig = L + items.length;
      if (g[3] === 'T') sig += 'mega3';
      if (g[3] === 'T' && li.dataset.l !== sig) { li.dataset.l = sig; var ar2 = L === 'ar', T2 = TOOLS[L], hs = !!document.getElementById('health');
        var lk = function (h, t, d, hxt, hxc) { return '<a href="' + h + '"' + (hxt ? ' data-hxt="' + hxt + '"' : '') + (hxc ? ' data-hxc="' + hxc + '"' : '') + '><b>' + esc(t) + '</b><small>' + esc(d) + '</small></a>'; };
        var CG = [['body', 'الوزن والجسم', 'Weight & body', [['bmi', 'كتلة الجسم BMI', 'BMI'], ['ideal', 'الوزن المثالي', 'Ideal weight'], ['bodyfat', 'نسبة الدهون', 'Body fat'], ['timeline', 'مدة الوصول لوزنك', 'Weight loss timeline']]],
          ['food', 'التغذية والسعرات', 'Nutrition & calories', [['bmr', 'الأيض الأساسي BMR', 'BMR'], ['kcal', 'السعرات اليومية', 'Daily calories'], ['loss', 'سعرات خسارة الوزن', 'Weight loss calories'], ['macros', 'توزيع الماكروز', 'Macros'], ['protein', 'احتياج البروتين', 'Protein need']]],
          ['move', 'الحركة والحرق', 'Activity & burn', [['tdee', 'الحرق اليومي TDEE', 'TDEE'], ['burn', 'السعرات المحروقة', 'Calories burned'], ['steps', 'الحرق بالخطوات', 'Steps calories']]],
          ['health', 'مؤشرات الصحة', 'Health markers', [['water', 'احتياج الماء', 'Water need'], ['whtr', 'الخصر إلى الطول', 'Waist to height'], ['whr', 'الخصر إلى الورك', 'Waist to hip']]],
          ['clinic', 'أدوات العيادة', 'Clinic tools', [['matchme', 'أي خدمة تناسبني؟', 'Which service suits me?'], ['skintype', 'نوع البشرة قبل الليزر', 'Skin type before laser'], ['lasersess', 'جلسات الليزر', 'Laser sessions'], ['hairstage', 'مرحلة تساقط الشعر', 'Hair loss stage'], ['surgready', 'الجاهزية قبل النحت', 'Ready for sculpting'], ['remind', 'تذكير الجلسة', 'Session reminder']]]];
        var sl = function (h, t, hxt, hxc) { return '<a class="plx-ml" href="' + h + '"' + (hxt ? ' data-hxt="' + hxt + '"' : '') + (hxc ? ' data-hxc="' + hxc + '"' : '') + '>' + esc(t) + '</a>'; };
        var cols = CG.map(function (g2) { return [ar2 ? g2[1] : g2[2], g2[3].map(function (c) { return sl('#health', ar2 ? c[1] : c[2], 'calc', c[0]); })]; });
        cols[3][1].push(sl('#health', ar2 ? 'كل الحاسبات ←' : 'All calculators →', 'calc', 'all'));
        cols = cols.concat([[ar2 ? 'متابعة الأكل' : 'Food tracking', T2.filter(function (t) { return t[3] === 'food' || t[3] === 'photo'; }).map(function (t) { return sl(t[0], t[1], t[3]); })],
          [ar2 ? 'لعملائنا' : 'For our clients', T2.filter(function (t) { return t[0] === '#account'; }).map(function (t) { return sl(t[0], t[1], t[3]); })],
          [ar2 ? 'خطتك' : 'Your plan', T2.filter(function (t) { return t[0] === '#plan' || t[0] === '#expert'; }).map(function (t) { return sl(t[0], t[1]); })]]);
        li.innerHTML = '<a href="#health" class="plx-rc-a" aria-haspopup="true">' + esc(g[1]) + '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg></a><div class="plx-rc-m plx-mega"><div class="plx-rc-in plx-mg">' + cols.filter(function (c) { return c[1].length; }).map(function (c) { return '<div class="plx-mcol"><h6>' + esc(c[0]) + '</h6>' + c[1].join('') + '</div>'; }).join('') + '</div></div>'; }
      if (g[3] !== 'T' && li.dataset.l !== sig) { li.dataset.l = sig;
        li.innerHTML = '<a href="' + items[0][0] + '" class="plx-rc-a" aria-haspopup="true">' + esc(g[1]) + '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg></a><div class="plx-rc-m"><div class="plx-rc-in">' + items.map(function (r) { return '<a href="' + r[0] + '"' + (r[4] ? ' data-hxt="' + r[4] + '"' : '') + (r[5] ? ' data-hxc="' + r[5] + '"' : '') + '><b>' + esc(r[1]) + '</b><small>' + esc(r[2]) + '</small></a>'; }).join('') + '</div></div>'; }
      li.querySelector('.plx-rc-a').classList.toggle('cur', g[2].indexOf(pg) >= 0);
      li.querySelectorAll('.plx-rc-in a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + (pg === 'product' ? 'prime' : pg === 'jart' ? 'journal' : pg)); });
      prev = li; });
  }

  /* menu items with an icon, title and one line (like geteatai.app) */
  var MI = { treatments: '<path d="M12 3v18M3 12h18"/><circle cx="12" cy="12" r="9"/>', results: '<path d="M4 4h7v16H4zM13 4h7v16h-7z"/>', devices: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6M9 11h6"/>', clinic: '<path d="M4 20V9l8-5 8 5v11"/><path d="M10 20v-5h4v5"/>', packages: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M3 11h18M12 7v13M8 7c-2 0-3-4 0-4 2 0 4 4 4 4s2-4 4-4c3 0 2 4 0 4"/>',
    prime: '<path d="M8 3h8l-1 4H9z"/><rect x="6" y="7" width="12" height="14" rx="3"/>', x: '<path d="M20 12 12 20 4 12V4h8z"/><circle cx="8.5" cy="8.5" r="1.5"/>', shop: '<path d="M5 8h14l-1.2 11.2a1.5 1.5 0 0 1-1.5 1.3H7.7a1.5 1.5 0 0 1-1.5-1.3z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>', original: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    journal: '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M8 7h6"/>', bmi: '<path d="M12 3v18M5 7h14M7 7l-3 7h6zM17 7l-3 7h6z"/>', 'faq-shop': '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 1-1 1.7M12 17h.01"/>', about: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>', partners: '<path d="M8 12l3 3 5-6"/><path d="M3 12l4-4 3 1 3-2 4 1 4 4-7 7z"/>', contact: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>' };
  function menuIcons() { document.querySelectorAll('.hdr .plx-rc-in > a:not(.plx-mi)').forEach(function (a) { var k = (a.getAttribute('href') || '').slice(1); a.classList.add('plx-mi'); a.insertAdjacentHTML('afterbegin', '<span class="mi-ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (MI[k] || '<circle cx="12" cy="12" r="3"/>') + '</svg></span>'); }); }

  /* home page: Rebody Prime block uses the same shop cards as Prime and Offers (owner 12 Dec) */
  function primeHome() {
    var H = document.documentElement, sec = document.getElementById('primeSec'), C = window.REBODY; if (!sec || !C || !C.prime) return;
    var box = document.getElementById('plxHomeShop'); if (H.dataset.page !== 'home') { if (box) box.hidden = true; return; }
    var grid = document.getElementById('pxGrid'); if (!grid || !grid.children.length) return;
    var ar = isAr(), sig = (H.lang || '') + grid.textContent.length + [].map.call(grid.querySelectorAll('[data-shop]'), function (b) { return b.textContent; }).join('');
    if (!box) { box = document.createElement('div'); box.id = 'plxHomeShop'; box.className = 'plx-shop plx-hs'; var w = sec.querySelector('.wrap'); var tabs = document.getElementById('pxTabs'); (tabs || w.firstChild).insertAdjacentElement('beforebegin', box); }
    box.hidden = false; if (box.dataset.sig === sig) return; box.dataset.sig = sig;
    var img = function (id) { var p = C.prime.find(function (x) { return x.id === id; }); return p ? 'assets/products/' + p.img + '.webp' : ''; };
    var cats = ['collagen', 'beauty', 'drinks', 'tea'], pick = [];
    cats.forEach(function (c) { C.prime.filter(function (p) { return p.cat === c; }).slice(0, 3).forEach(function (p) { pick.push(p); }); });
    box.innerHTML = '<div class="sh-row">' + pick.map(function (p) { var pr = shPrice(p), b = document.querySelector('#pxGrid [data-shop="p:' + p.id + '"]'), inb = b && b.textContent.trim() === shTr('cart_added');
      return '<article class="sh-card"><a class="sh-fig" href="#p-' + p.id + '"><img src="' + img(p.id) + '" alt="" loading="lazy"></a><div class="sh-tx"><a class="sh-n" href="#p-' + p.id + '">' + esc(shTr('pr_' + p.id).split(/،|, /)[0]) + '</a><small>' + esc(shTr('pd_' + p.id)) + '</small><b class="sh-pr">' + esc(pr) + '</b></div><button type="button" class="sh-add' + (inb ? ' on' : '') + '" data-id="' + p.id + '">' + (inb ? (ar ? 'في السلة ✓' : 'In basket ✓') : (ar ? 'إضافة' : 'Add')) + '</button></article>'; }).join('') + '</div>'
      + '<a class="btn btn-line plx-hs-all" href="#prime">' + (ar ? 'كل منتجات متجر ريبودي' : 'All Rebody Prime products') + ' ↗</a>';
    box.querySelectorAll('.sh-add[data-id]').forEach(function (b) { b.onclick = function () { var o = document.querySelector('#pxGrid [data-shop="p:' + b.dataset.id + '"]'); if (!o) { var all = document.querySelector('#pxTabs [data-pf="all"]'); if (all) all.click(); o = document.querySelector('#pxGrid [data-shop="p:' + b.dataset.id + '"]'); } if (o) { o.click(); setTimeout(function () { box.dataset.sig = ''; primeHome(); }, 80); } }; });
    var r = box.querySelector('.sh-row'); r.addEventListener('wheel', function (e) { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && r.scrollWidth > r.clientWidth) { var rtl = getComputedStyle(r).direction === 'rtl'; r.scrollBy({ left: (rtl ? -1 : 1) * e.deltaY, behavior: 'smooth' }); e.preventDefault(); e.stopPropagation(); } }, { passive: false });
  }

  /* home = a showcase of everything Rebody offers; every tile opens its page (owner 12 Dec) */
  var HX = {
    ar: { t: 'كل ما تقدمه ريبودي', s: 'اختر ما يهمك، وكل بطاقة تأخذك إلى صفحتها مباشرة.', go: 'اكتشف',
      it: [['#treatments', 'خدماتنا', 'الحقن والبشرة والليزر ونحت الجسم والأسنان', 'assets/media/rebody/clinic/c1.webp', 'w'], ['#packages', 'الباقات', 'برامج الجلسات بسعر الباقة', 'assets/media/stock/u-14.webp'], ['#x', 'العروض', 'عروض العيادات والمنتجات', 'assets/products/ananas.webp', 'p'], ['#prime', 'متجر ريبودي', 'الكولاجين والمكملات والقهوة والشاي', 'assets/products/marine.webp', 'p'],
        ['#results', 'نتائجنا', 'صور قبل وبعد حسب المنطقة', 'assets/media/rebody/images/06-Microneedling/microneedling-cheek-session-800.webp'], ['#devices', 'تقنياتنا', 'الأجهزة التي نستخدمها في جلساتنا', 'assets/media/rebody/images/08-HydraFacial/hydrofacial-session-800.webp'], ['#bmi', 'حاسبة كتلة الجسم', 'احسب المؤشر والوزن المناسب والسعرات', 'assets/media/stock/u-72.webp'], ['#plan', 'صمّم خطتك', 'اختر هدفك واعرف التكلفة قبل الزيارة', 'assets/media/rebody/images/09-Laser-Hair-Removal/laser-hair-removal-leg-session-800.webp'],
        ['#expert', 'اسأل الخبير', 'أرسل سؤالك ويرد عليك المختص', 'assets/media/stock/u-70.webp'], ['#journal', 'المجلة', 'أدلة قبل الجلسة وبعدها', 'assets/media/stock/u-24.webp'], ['#clinic', 'عيادتنا', 'المكان والفريق والمواعيد', 'assets/media/rebody/clinic/c2.webp'], ['#partners', 'شركاؤنا', 'الشراكات وكود الشريك والجملة', 'assets/media/stock/u-16.webp'], ['#account', 'حسابي', 'مواعيدك وملفك ونتائجك وطلباتك', 'assets/media/stock/u-82.webp']] },
    en: { t: 'Everything Rebody offers', s: 'Pick what matters to you; every card opens its page.', go: 'Explore',
      it: [['#treatments', 'Our services', 'Injectables, skin, laser, body contouring and dental', 'assets/media/rebody/clinic/c1.webp', 'w'], ['#packages', 'Packages', 'Session programmes at package prices', 'assets/media/stock/u-14.webp'], ['#x', 'Offers', 'Clinic and product offers', 'assets/products/ananas.webp', 'p'], ['#prime', 'Rebody Prime', 'Collagen, supplements, coffee and tea', 'assets/products/marine.webp', 'p'],
        ['#results', 'Our results', 'Before and after by area', 'assets/media/rebody/images/06-Microneedling/microneedling-cheek-session-800.webp'], ['#devices', 'Our technology', 'The devices we use', 'assets/media/rebody/images/08-HydraFacial/hydrofacial-session-800.webp'], ['#bmi', 'BMI calculator', 'BMI, healthy weight and calories', 'assets/media/stock/u-72.webp'], ['#plan', 'Build your plan', 'Choose your goal and see the cost first', 'assets/media/rebody/images/09-Laser-Hair-Removal/laser-hair-removal-leg-session-800.webp'],
        ['#expert', 'Ask the expert', 'Send your question to a specialist', 'assets/media/stock/u-70.webp'], ['#journal', 'Journal', 'Guides for before and after sessions', 'assets/media/stock/u-24.webp'], ['#clinic', 'Our clinic', 'Place, team and hours', 'assets/media/rebody/clinic/c2.webp'], ['#partners', 'Our partners', 'Partnerships, partner codes and wholesale', 'assets/media/stock/u-16.webp'], ['#account', 'My account', 'Appointments, file, results and orders', 'assets/media/stock/u-82.webp']] } };
  function homeShowcase() {
    var main = document.querySelector('main'); if (!main) return; var L = isAr() ? 'ar' : 'en', t = HX[L];
    var sec = document.getElementById('plxHx');
    if (!sec) { sec = document.createElement('section'); sec.id = 'plxHx'; sec.className = 'sec plx-hx'; sec.setAttribute('data-pages', 'home'); sec.hidden = document.documentElement.dataset.page !== 'home';
      var after = document.getElementById('hero') || main.firstElementChild; var mq = document.querySelector('main > .marq'); (mq || after).insertAdjacentElement('afterend', sec); }
    if (sec.dataset.l === L) return; sec.dataset.l = L;
    sec.innerHTML = '<div class="wrap"><div class="hx-h"><h2>' + t.t + '</h2><p>' + t.s + '</p></div><div class="hx-g">' + t.it.map(function (r) { return '<a class="hx-c' + (r[4] === 'w' ? ' w' : '') + (r[4] === 'p' ? ' p' : '') + '" href="' + r[0] + '"><span class="hx-im"><img src="' + r[3] + '" alt="" loading="lazy"></span><span class="hx-tx"><b>' + r[1] + '</b><small>' + r[2] + '</small><i>' + t.go + ' ' + (L === 'ar' ? '←' : '→') + '</i></span></a>'; }).join('') + '</div></div>';
  }

  (function () { if (document.getElementById('pmLoad')) return; var l = document.createElement('link'); l.id = 'pmLoad'; l.rel = 'stylesheet'; l.href = 'assets/prime-more.css'; document.head.appendChild(l); var sc = document.createElement('script'); sc.src = 'assets/prime-more.js'; sc.defer = true; document.head.appendChild(sc); var h2 = document.createElement('script'); h2.src = 'assets/health-x.js'; h2.defer = true; document.head.appendChild(h2); })();
  /* home: every service = a side banner + a scroll rail of its items (owner 12 Dec). Content later from the dashboard. */
  function hImg(key) { var M = window.RB_MEDIA || {}, S = window.RB_STOCK || {}, v = (M.img || {})[key] || (S.img || {})[key]; if (!v) return ''; if (typeof v === 'string') return v; return v.s800 || v.s || v.s1600 || ''; }

  /* owner: any list over 4 points shows 4 and a «عرض المزيد» toggle (no count) */
  function moreList() { var ar = isAr();
    document.querySelectorAll('main :is(.sh-card,.gcard,.pcard,.px-card,.pk2,.pk2-side,.xo-card,article,aside,.hr-c,.pt-mm,.pm-card) ul').forEach(function (u) {
      if (u.closest('nav,.toc,.jx-toc,.menu,footer')) return;
      var li = [].filter.call(u.children, function (x) { return x.tagName === 'LI'; });
      var btn = u.nextElementSibling && u.nextElementSibling.classList.contains('plx-more') ? u.nextElementSibling : null;
      if (li.length <= 4) { if (btn) btn.remove(); li.forEach(function (x) { x.classList.remove('plx-hid'); }); return; }
      if (!btn) { btn = document.createElement('button'); btn.type = 'button'; btn.className = 'plx-more'; u.after(btn);
        btn.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); u.classList.toggle('plx-open'); moreList(); }); }
      var open = u.classList.contains('plx-open');
      li.forEach(function (x, i) { x.classList.toggle('plx-hid', !open && i >= 4); });
      var t = open ? (ar ? 'عرض أقل' : 'Show less') : (ar ? 'عرض المزيد' : 'Show more');
      if (btn.textContent !== t) btn.textContent = t;
    });
  }

  /* owner: hero media stays inside the page container (same start and end as all sections), no bleed to the screen edge */
  function bentoBg() { var rtl = document.documentElement.dir === 'rtl'; document.querySelectorAll('.sh-b.xo-bph').forEach(function (b) { var u = (b.getAttribute('style') || '').match(/--bg:\s*url\(([^)]+)\)/); if (!u) return; var v = 'linear-gradient(' + (rtl ? 270 : 90) + 'deg,rgba(12,34,28,.92) 0,rgba(12,34,28,.55) 45%,rgba(12,34,28,.05) 100%),url(' + u[1] + ') center/cover no-repeat'; if (b.dataset.bgv !== v) { b.dataset.bgv = v; b.style.setProperty('background', v, 'important'); } }); }
  function heroFit() { document.querySelectorAll('.hero.hx .hx-media').forEach(function (m) {
      if (m.style.marginLeft || m.style.marginRight) { m.style.removeProperty('margin-left'); m.style.removeProperty('margin-right'); }
      if (m.style.getPropertyValue('--hjg') !== '0px') m.style.setProperty('--hjg', '0px'); }); }

  /* owner: ONE card system on the whole web. Every card = [إضافة | احجز الآن / اشترِ الآن] + [التفاصيل],
     and التفاصيل opens the same detail window as the packages (image, price, what's included, how it works). */
  var HR_ORIG = new WeakMap();
  function uniCards() { var ar = isAr();
    var L = ar ? { add: 'إضافة', book: 'احجز الآن', buy: 'اشترِ الآن', det: 'التفاصيل' } : { add: 'Add', book: 'Book now', buy: 'Buy now', det: 'Details' };
    var spec = [
      ['.px-card', function (c) { var a = c.querySelector('[data-shop^="p:"]'), d = c.querySelector('a[href^="#p-"]'); return a && { add: a, buy: a, det: ['p', a.dataset.shop.slice(2)], act: c.querySelector('.px-act') }; }],
      ['.sh-card:not(.xo-p):not(.xo-c)', function (c) { var a = c.querySelector('.sh-add[data-id]'); return a && { add: a, buy: a, det: ['p', a.dataset.id], act: a }; }],
      ['.pm-card', function (c) { var a = c.querySelector('.pm-add[data-id]'); return a && { add: a, buy: a, det: ['p', a.dataset.id], act: a }; }],
      ['.sh-card.xo-p', function (c) { var a = c.querySelector('[data-xs]'), d = c.querySelector('[data-xd2]'); return a && d && { add: a, buy: a, det: ['x', d.dataset.xd2], act: c.querySelector('.xo-act') }; }],
      ['.sh-card.xo-c', function (c) { var b = c.querySelector('[data-xb]'), d = c.querySelector('[data-pkd2]'); if (!b || !d) return null; var id = d.dataset.pkd2, a = document.querySelector('#pks [data-shop="k:' + id + '"]'); return { add: a, book: b, det: ['k', id], act: c.querySelector('.xo-act') }; }],
      ['.gcard.ocard', function (c) { var oa = c.querySelector('.oa'); if (!oa) return null; var a = oa.querySelector('[data-add]'), b = oa.querySelector('[data-book]'), d = oa.querySelector('a[href^="#t-"]'); return d && { add: a, book: b, det: ['t', d.getAttribute('href').slice(3)], act: oa }; }]
    ];
    spec.push(['.gcard.rel', function (c) { var h = c.getAttribute('href') || '', id = h.indexOf('#p-') === 0 ? h.slice(3) : ''; if (!id) return null; var a = document.querySelector('[data-shop="p:' + id + '"]:not(.plx-uh .x)'); var ph = c.querySelector(':scope > .plx-relph'); if (!ph) { ph = document.createElement('span'); ph.className = 'plx-relph'; c.appendChild(ph); } return { add: a, buy: a, det: ['p', id], act: ph }; }]);
    spec.push(['.gcard.pcard.hr-clone', function (c) { var o = HR_ORIG.get(c) || c, a = o.querySelector('[data-shop^="k:"]'), b = o.querySelector('[data-book^="pkg:"]'), d = o.querySelector('[data-pkd]'); return d && { add: a, book: b, det: ['k', d.dataset.pkd], act: c.querySelector('.pk-act:not(.plx-ua)') }; }]);
    spec.forEach(function (sp) { document.querySelectorAll('main ' + sp[0]).forEach(function (c) {
      var o = HR_ORIG.get(c); if (c.classList.contains('hr-clone') && !o) return; var m = sp[1](o || c); if (!m) return; if (o) { var sel = m.act === o ? null : m.act && m.act.className ? '.' + m.act.className.trim().split(/\s+/).filter(function (x) { return x !== 'plx-uh'; }).join('.') : null; m.act = sel ? c.querySelector(sel) || c.lastElementChild : c.lastElementChild; } if (!m.act) return;
      var row = c.querySelector(':scope > .plx-ua, .plx-ua');
      if (!row) { row = document.createElement('div'); row.className = 'plx-ua pk-act';
        row.innerHTML = '<button type="button" class="btn btn-coral sm ua-add"></button><button type="button" class="btn btn-line sm ua-go"></button><button type="button" class="tl pk-det ua-det"></button>';
        var host = m.act.closest('.px-tx,.sh-tx,.pm-tx') ? m.act.closest('.px-tx,.sh-tx,.pm-tx') : c; if (m.act.parentElement === c || host === c) c.appendChild(row); else host.appendChild(row);
        m.act.classList.add('plx-uh'); c.classList.add('plx-uc'); }
      var bA = row.querySelector('.ua-add'), bG = row.querySelector('.ua-go'), bD = row.querySelector('.ua-det');
      var addTxt = m.add ? (/✓|السلة|added|In basket/i.test(m.add.textContent) && !/^(إضافة|Add)$/.test(m.add.textContent.trim()) ? m.add.textContent.trim() : L.add) : L.add;
      if (bA.textContent !== addTxt) bA.textContent = addTxt; bA.hidden = !m.add; bA.classList.toggle('on', addTxt !== L.add);
      var g = (m.book ? L.book : L.buy) + ' ↗'; if (bG.textContent !== g) bG.textContent = g;
      if (bD.textContent !== L.det + ' ' + (ar ? '←' : '→')) bD.textContent = L.det + ' ' + (ar ? '←' : '→');
      bA.onclick = function (e) { e.preventDefault(); e.stopPropagation(); if (m.add) m.add.click(); setTimeout(uniCards, 60); };
      bG.onclick = function (e) { e.preventDefault(); e.stopPropagation(); if (m.book) { m.book.click(); return; } var inC = addTxt !== L.add; if (!inC && m.buy) m.buy.click(); setTimeout(function () { location.hash = '#cart'; }, 120); };
      bD.onclick = function (e) { e.preventDefault(); e.stopPropagation(); if (m.det[0] === 'k' && /^hj_/.test(m.det[1])) { plxDV('pk', m.det[1], document.querySelector('#pks [data-pkd="' + m.det[1] + '"]') ? document.querySelector('#pks [data-pkd="' + m.det[1] + '"]').closest('.pcard') : (o || c), c); return; } if (m.det[0] === 'k') { var k = document.querySelector('#pks [data-pkd="' + m.det[1] + '"]') || [].filter.call(document.querySelectorAll('[data-pkd="' + m.det[1] + '"]'), function (x) { return !x.closest('.hr-clone'); })[0]; if (k) k.click(); return; } plxDV(m.det[0], m.det[1], o || c); };
    }); });
  }
  function plxDV(kind, id, card, rowCard) { var R = window.REBODY || {}, ar = isAr(), T = function (k) { return shTr(k); };
    var L = ar ? { add: 'إضافة', book: 'احجز الآن', buy: 'اشترِ الآن', tot: 'السعر', save: 'وفّر', inc: 'ماذا يشمل', how: 'كيف تسير', full: 'الصفحة الكاملة', cat: 'الفئة', del: 'التوصيل', delv: 'الأحساء 1–2 يوم · باقي المدن 2–3 أيام', org: 'المنتج', orgv: 'منتجات ريبودي الأصلية', ses: 'الجلسات', dur: 'مدة الجلسة', rec: 'التعافي', n: 'عدد المنتجات', rt: 'الروتين', from: 'يبدأ من',
      ps: ['أضف المنتج إلى السلة.', 'أكمل بياناتك وطريقة الدفع.', 'يصلك الطلب خلال 2 إلى 5 أيام.'], ts: ['احجز استشارتك.', 'نحدد معك الخطة والجلسات المناسبة.', 'جلساتك ومتابعتك مع فريقنا.'] }
      : { add: 'Add', book: 'Book now', buy: 'Buy now', tot: 'Price', save: 'Save', inc: 'What’s included', how: 'How it works', full: 'Full page', cat: 'Category', del: 'Delivery', delv: 'Al-Ahsa 1–2 days · other cities 2–3 days', org: 'Product', orgv: 'Original Rebody products', ses: 'Sessions', dur: 'Session time', rec: 'Downtime', n: 'Products', rt: 'Routine', from: 'From',
      ps: ['Add the product to your basket.', 'Enter your details and payment method.', 'Your order arrives within 2 to 5 days.'], ts: ['Book your consultation.', 'We agree the plan and sessions with you.', 'Your sessions and follow-up with our team.'] };
    var q = function (s) { var e = card && card.querySelector(s); return e ? e.textContent.trim() : ''; };
    var img = '', title = '', tag = '', lead = '', price = '', old = '', meta = [], inc = [], steps = L.ps, full = '', isSvc = kind === 't';
    if (kind === 'p') { var p = (R.prime || []).concat(R.primeAll || []).filter(function (x) { return x.id === id; })[0] || {}; img = 'assets/products/' + (p.img || id) + '.webp';
      title = T('pr_' + id).split(/،|, /)[0]; lead = T('pd_' + id); tag = q('small') || q('.pm-cat'); price = shPrice(p) || q('.px-pr b') || q('.sh-pr'); full = '#p-' + id;
      meta = [[L.cat, tag], [L.del, L.delv], [L.org, L.orgv]]; }
    else if (kind === 'x') { var o = (R.xoffers || []).filter(function (x) { return x.id === id; })[0] || {}; title = q('.sh-n'); lead = q('.xo-d'); tag = q('.xo-tag');
      var pr = card.querySelector('.sh-pr'); old = pr && pr.querySelector('s') ? pr.querySelector('s').textContent : ''; price = pr ? pr.firstChild.textContent.trim() : '';
      inc = (o.items || []).map(function (it) { var pp = (R.prime || []).filter(function (x) { return x.id === it; })[0] || {}; return { t: T('pr_' + it).split(/،|, /)[0], s: T('pd_' + it), img: 'assets/products/' + (pp.img || it) + '.webp', go: '#p-' + it }; });
      img = inc[0] ? inc[0].img : ''; var mm = [].map.call(card.querySelectorAll('.xo-m i'), function (i) { return i.textContent; }); meta = [[L.cat, tag], [L.n, String(inc.length)], [L.rt, mm[1] || '']]; }
    else if (kind === 't') { var t = (R.treatments || []).filter(function (x) { return x.id === id; })[0] || {}; title = T('t_' + id); lead = q('p'); tag = q('.lab'); var ci = card.querySelector('img'); img = ci ? (ci.currentSrc || ci.getAttribute('src')) : '';
      price = L.from + ' ' + q('.op b'); var f = [].map.call(card.querySelectorAll('.facts2 span'), function (x) { return x.textContent.trim().replace(/^1\s+جلسات$/, 'جلسة واحدة').replace(/^1 sessions$/i, '1 session'); }); meta = [[L.dur, f[0] || ''], [L.ses, f[1] || ''], [L.rec, f[2] || '']]; steps = L.ts; full = '#t-' + id; }
    if (kind === 'pk') { var I8 = (window.I18N || {})[ar ? 'ar' : 'en'] || {}; title = q('h3'); tag = q('.tag'); lead = q('.pk-d'); var ppe = card.querySelector('.pp'); price = ppe ? ppe.textContent.trim() : ''; var se = card.querySelector('s'); old = se ? se.textContent.trim() : '';
      var ci2 = card.querySelector('.gc-img img') || (rowCard && rowCard.querySelector('img')); img = (ci2 ? (ci2.getAttribute('src') || ci2.dataset.src || ci2.currentSrc) : '') || ('assets/media/stock/' + (/غذائ|تغذية|utrition/.test(card.textContent) ? 'u-70' : 'u-40') + '.webp'); inc = [].map.call(card.querySelectorAll('ul li'), function (li) { return { t: li.textContent.trim(), s: '', img: '', go: '' }; });
      meta = [].map.call(card.querySelectorAll('.pk-meta span'), function (x, n) { return [n ? (ar ? 'المدة' : 'Duration') : (ar ? 'الجلسات' : 'Sessions'), x.textContent.trim()]; }); steps = [I8.pkv_s1, I8.pkv_s2, I8.pkv_s3].filter(Boolean); if (!steps.length) steps = L.ts; full = '#packages'; }
    var ov = document.getElementById('plxDv'); if (!ov) { ov = document.createElement('div'); ov.id = 'plxDv'; ov.className = 'artv pkv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); document.body.appendChild(ov); }
    var row = (rowCard || card).querySelector('.plx-ua'), addB = row && row.querySelector('.ua-add'), goB = row && row.querySelector('.ua-go');
    ov.innerHTML = '<div class="artv-b"></div><article class="artv-p pk2 plx-dv"><button class="artv-x" aria-label="✕">✕</button>'
      + '<aside class="pk2-side"><div class="pk2-img' + (kind === 'p' || kind === 'x' ? ' dv-pr' : '') + '">' + (kind === 'x' ? '<span class="dv-duo">' + inc.map(function (i, n) { return '<img src="' + esc(i.img) + '" alt="" style="--i:' + n + '">'; }).join('') + '</span>' : (img ? '<img src="' + esc(img) + '" alt="">' : '')) + '<div class="pk2-ov">' + (tag ? '<span class="pk2-tag">' + esc(tag) + '</span>' : '') + '<h2>' + esc(title) + '</h2></div></div>'
      + '<div class="pk2-price"><small>' + L.tot + '</small><div><b>' + esc(price) + '</b>' + (old ? '<s>' + esc(old) + '</s>' : '') + '</div></div>'
      + '<div class="pk2-act">' + (addB && !addB.hidden ? '<button class="btn btn-coral dv-add">' + esc(addB.textContent) + '</button>' : '') + '<button class="btn btn-line dv-go">' + esc(goB ? goB.textContent : L.book) + '</button></div></aside>'
      + '<div class="pk2-main">' + (lead ? '<p class="pk2-lead">' + esc(lead) + '</p>' : '')
      + '<div class="pk2-meta">' + meta.filter(function (x) { return x[1]; }).map(function (x) { return '<div><small>' + esc(x[0]) + '</small><b>' + esc(x[1]) + '</b></div>'; }).join('') + '</div>'
      + (inc.length ? '<h3>' + L.inc + '</h3><ul class="pk2-list">' + inc.map(function (i, n) { return '<li><i>✓</i><span><b>' + esc(i.t) + '</b>' + (i.s ? '<small>' + esc(i.s) + '</small>' : '') + '</span>' + (i.go ? '<a href="' + i.go + '" class="pk2-go">↗</a>' : '') + '</li>'; }).join('') + '</ul>' : '')
      
      + (full ? '<a class="tl dv-full" href="' + full + '">' + L.full + ' ' + (ar ? '←' : '→') + '</a>' : '') + '</div></article>';
    ov.hidden = false; document.documentElement.classList.add('mn-lock');
    var close = function () { ov.hidden = true; document.documentElement.classList.remove('mn-lock'); };
    ov.querySelector('.artv-x').onclick = close; ov.querySelector('.artv-b').onclick = close; ov.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', close); });
    var da = ov.querySelector('.dv-add'); if (da) da.onclick = function () { addB.click(); setTimeout(function () { plxDV(kind, id, card, rowCard); }, 120); };
    ov.querySelector('.dv-go').onclick = function () { close(); goB && goB.click(); };
    document.addEventListener('keydown', function kk(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', kk); } });
  }

  /* owner: one word everywhere, «خدمة / service», never «علاج / treatment» in the interface (service names stay as they are) */
  var SVW = { c_skin: 'خدمات البشرة المتقدمة', sv_book: 'احجز هذه الخدمة', sv_faq: 'أسئلة عن هذه الخدمة', sv_after: 'العناية بعد الخدمة', dr_after: 'العناية بعد الخدمة', dr_time: 'مدة الخدمة', svt_steps: 'خطوات الخدمة', svt_care: 'قبل الخدمة وبعدها',
    q1: 'هل الخدمة مؤلمة؟', q5: 'لمن تناسب هذه الخدمة؟', trust2: 'استشارة متخصصة لكل خدمة', s4t: 'الخدمة والمتابعة', s3d: 'خدمات تناسبك، بسعر واحد واضح قبل البدء.', s4d: 'خدمتك على يد المختص المناسب، ثم متابعة للتأكد من النتيجة.',
    plan_empty: 'اختر خدمة من الأسفل للبدء.', bk_sub: 'اختر خدمة أو استشارة، ثم اليوم والوقت.', b1: 'الخدمة', n_treat: 'خدمات', n2: 'خدمة، من الحقن حتى الجراحة', ph_soon: 'صورة هذه الخدمة قريبًا', vid_title: 'من داخل جلساتنا', st: 'كيف تتم الخدمة',
    a2: 'يعتمد ذلك على الخدمة وأهدافك، ويحدد المختص العدد في الاستشارة.', gift_sub: 'بطاقات هدايا Rebody، صالحة لأي خدمة أو باقة.', news_sub: 'كن أول من يعرف بالخدمات الجديدة وعروض الافتتاح.',
    pgs_cart: 'الخدمات ومنتجات متجر ريبودي والعروض في مكان واحد. راجع وعدّل واحجز.', cp_empty_s: 'أضف خدمة أو منتجًا أو باقة لتظهر هنا.', sr_ph: 'ابحث عن خدمة أو منتج أو مقال…',
    ab_s3t: 'خدمة', abn_t: 'خدمة', ab_s3d: 'خدمات بإشراف أطباء وأجهزة حديثة، وبوتيرة تناسب حياتك.', dm_hist: 'سجل الخدمات', pk_value: 'القيمة عند حجز كل خدمة منفصلة', pq2: 'هل يمكنني استخدامه مع خدمتي في العيادة؟',
    dh_sub: 'هذه رحلتك معنا باختصار.', plan_t: '', x: '' };
  function svcWords() { var I = window.I18N; if (!I || !I.ar) return; var H = document.documentElement;
    if (!svcWords.map) { svcWords.map = {};
      ['pg_treatments', 'nav_body'].forEach(function (k) { if (I.ar[k] && I.ar[k] !== 'خدماتنا') { svcWords.map[I.ar[k]] = 'خدماتنا'; I.ar[k] = 'خدماتنا'; } if (I.en && I.en[k] && I.en[k] !== 'Our services') { svcWords.map[I.en[k]] = 'Our services'; I.en[k] = 'Our services'; } });
      if (I.en) Object.keys(I.en).forEach(function (k) { if (/^(t_|d_|how_|c_|u_|q_|a_|sc_inc|cap_|alt)/.test(k) || SVW[k] !== undefined) return; var e = I.en[k]; if (typeof e !== 'string' || !/treatment/i.test(e)) return; var n = e.replace(/\btreatments\b/g, 'services').replace(/\bTreatments\b/g, 'Services').replace(/\btreatment\b/g, 'service').replace(/\bTreatment\b/g, 'Service'); if (n !== e) { svcWords.map[e] = n; I.en[k] = n; } }); if (I.en) { if (I.en.pg_treatments !== 'Our services') { svcWords.map[I.en.pg_treatments] = 'Our services'; I.en.pg_treatments = 'Our services'; } if (I.en.nav_body !== 'Our services') { svcWords.map[I.en.nav_body] = 'Our services'; I.en.nav_body = 'Our services'; } }
      Object.keys(SVW).forEach(function (k) { if (!SVW[k]) return; var o = I.ar[k]; if (o && o !== SVW[k]) { svcWords.map[o] = SVW[k]; I.ar[k] = SVW[k]; }
        if (I.en && typeof I.en[k] === 'string') { var e = I.en[k], n = e.replace(/\btreatments\b/g, 'services').replace(/\bTreatments\b/g, 'Services').replace(/\btreatment\b/g, 'service').replace(/\bTreatment\b/g, 'Service'); if (n !== e) { svcWords.map[e] = n; I.en[k] = n; } } }); }
    var sig = H.lang + H.dataset.page; if (svcWords.sig === sig && !svcWords.dirty) return; svcWords.sig = sig;
    var M = svcWords.map, w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) { var t = n.nodeValue.trim(); if (t && M[t]) n.nodeValue = n.nodeValue.replace(t, M[t]); else if (t && M[t.replace(/\s*[↗→←]$/, '')]) { var b = t.replace(/\s*[↗→←]$/, ''); n.nodeValue = n.nodeValue.replace(b, M[b]); } }
    document.querySelectorAll('input[placeholder]').forEach(function (i) { if (M[i.placeholder]) i.placeholder = M[i.placeholder]; });
  }

  /* owner: every service carries its own consultation. On a service page the header «احجز استشارة» books that service's consultation,
     and the consultation block says which service it is for. */
  var SV_CONS = { labiaplasty: 'cintimate', chinlipo: 'csurg', facetite: 'csurg' };
  function svConsult() { var H = document.documentElement; if (H.dataset.page !== 'service') return; var ar = isAr();
    var id = (location.hash.match(/^#t-([\w-]+)/) || [])[1]; var box = document.querySelector('[data-pages~="service"] .sv-consult, .sv-consult'); if (!id || !box) return;
    var R = window.REBODY || {}, tt = (R.treatments || []).filter(function (x) { return x.id === id; })[0]; if (!tt) return;
    var cid = SV_CONS[id], btn = box.querySelector('[data-book]');
    if (cid && btn && btn.dataset.book !== cid) { var ct = R.treatments.filter(function (x) { return x.id === cid; })[0]; btn.dataset.book = cid; var h = box.querySelector('h3'); if (h) h.textContent = shTr('t_' + cid); var pp = box.querySelector('.svc-tx > p'); if (pp) pp.textContent = shTr('d_' + cid); var pr = box.querySelector('.sc-row b'); if (pr && ct) pr.textContent = shPrice(ct) || pr.textContent; }
    var f = box.querySelector('.sc-for'), txt = (ar ? 'مرتبطة بخدمة: ' : 'For: ') + shTr('t_' + id);
    if (!f) { f = document.createElement('small'); f.className = 'sc-for'; var h3 = box.querySelector('h3'); if (h3) h3.after(f); }
    if (f.textContent !== txt) f.textContent = txt;
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.hdr [data-book="consult"], #mnav [data-book="consult"]'); if (!b || document.documentElement.dataset.page !== 'service') return;
    var c = document.querySelector('.sv-consult [data-book]'); if (!c) return; e.preventDefault(); e.stopImmediatePropagation(); c.click(); }, true);

  /* owner: titles on ONE line, shrink to fit; two lines only when even the minimum size does not fit */
  function fitOne(el, max, min) { if (!el || !el.offsetParent) return; var w = el.parentElement.clientWidth; if (!w) return; var k = w + '|' + el.textContent.length; if (el.dataset.fit === k) return; el.dataset.fit = k;
    el.style.setProperty('white-space', 'nowrap', 'important'); var f = max; el.style.setProperty('font-size', f + 'px', 'important');
    while (el.scrollWidth > w && f > min) { f -= 2; el.style.setProperty('font-size', f + 'px', 'important'); }
    if (el.scrollWidth > w) el.style.setProperty('white-space', 'normal', 'important'); }
  function titlesOne() { var pg = document.documentElement.dataset.page; if (pg === 'jart') fitOne(document.querySelector('#jart .jxa-h h1'), 56, 26); }

  /* home hero picture reaches the green band under the hero */
  function heroFill() { var h = document.querySelector('.hero.hx'), m = h && h.querySelector('.hx-media'), a = m && m.querySelector('.arch'); if (!a || !h.offsetParent || innerWidth < 900) { if (a) a.style.removeProperty('height'); return; }
    var hb = h.getBoundingClientRect().bottom, at = a.getBoundingClientRect().top, v = Math.round(hb - at) + 'px'; if (a.style.height !== v) a.style.setProperty('height', v, 'important'); }
  addEventListener('resize', function () { setTimeout(heroFill, 150); });

  /* full-screen menu: correct labels for the added items, add Rebody tools, one running number, «خدمات» not «علاجات» */
  function mnavFix() { var nav = document.getElementById('mnav'); if (!nav) return; var ar = isAr();
    var LB = { '#partners': ar ? 'شركاؤنا' : 'Our partners', '#bmi': ar ? 'حاسبة كتلة الجسم' : 'BMI calculator', '#health': ar ? 'صحتك مع ريبودي' : 'Rebody Health' };
    var about = nav.querySelector('a[href="#about"]');
    if (about && document.getElementById('health') && !nav.querySelector('a[href="#health"]')) { var c = about.cloneNode(true); c.setAttribute('href', '#health'); c.classList.remove('cur'); var host = nav.querySelector('a.plx-bmm') || nav.querySelector('a[href="#partners"]') || about; (host.closest('li') && host.closest('li') !== host ? host.closest('li') : host).after(host.closest('li') ? (function () { var l = document.createElement('li'); l.appendChild(c); return l; })() : c); }
    Object.keys(LB).forEach(function (h) { var a = nav.querySelector('a[href="' + h + '"]'); if (!a) return; var sp = a.querySelector('span'); if (sp) { sp.removeAttribute('data-i'); if (sp.textContent !== LB[h]) sp.textContent = LB[h]; } });
    var n = 0; nav.querySelectorAll('a[href^="#"]').forEach(function (a) { var i = a.querySelector(':scope > i'); if (!i || !a.querySelector(':scope > span')) return; n++; var v = String(n).padStart(2, '0'); if (i.textContent !== v) i.textContent = v; });
    nav.querySelectorAll('small').forEach(function (m) { var t = m.textContent, v = ar ? t.replace(/(\d+)\s*علاج(ات|ًا|ا)?/, '$1 خدمات') : t.replace(/\btreatments?\b/i, 'services'); if (v !== t) m.textContent = v; });
  }

  /* no repeated photo between cards in one list: give duplicates their own picture by category */
  var DUP_POOL = { body: ['u-40', 'u-36', 'u-32', 'u-31', 'u-42'], nut: ['u-70', 'u-72', 'u-74', 'u-82'], any: ['u-19', 'u-13', 'u-15', 'u-18', 'u-21'] };
  function dedupImgs() { document.querySelectorAll('#plxXo, #plxHx .hr-in, #pks').forEach(function (box) { var seen = {}, n = { body: 0, nut: 0, any: 0 };
    box.querySelectorAll(':scope > * img, :scope .sh-card img').forEach(function (im) { if (im.closest('.xo-duo,.hr-pimgs') || /products\//.test(im.getAttribute('src') || '')) return; var c = im.closest('.sh-card,.gcard,.hr-c'); if (!c) return;
      /* V18e (flicker loops): compare the photo shown NOW (not the first one, dd0), leave photos chosen by mobile-x cardPics alone, and never pick a
         photo the site rejects (bare body / watermark, window.__rbBadImg) — before, this and mobile-x swapped the same <img> back and forth every run */
      var bad = window.__rbBadImg || function () { return false; }, src = im.getAttribute('src'); if (!src) return; if (!seen[src] || (window.__rbOwnedImg && window.__rbOwnedImg(im))) { seen[src] = 1; return; }
      var t = c.textContent, g = /غذائ|تغذية|nutrition|diet/i.test(t) ? 'nut' : /القوام|الجسم|body|sculpt/i.test(t) ? 'body' : 'any', pool = DUP_POOL[g].concat(DUP_POOL.any).map(function (k) { return 'assets/media/stock/' + k + '.webp'; }).filter(function (x) { return !bad(x) && !seen[x]; }), u = pool[0];
      if (!u) return; seen[u] = 1;
      if (im.getAttribute('src') !== u) { if (!im.dataset.dd0) im.dataset.dd0 = src; im.removeAttribute('srcset'); im.setAttribute('src', u); var ps = im.parentElement && im.parentElement.tagName === 'PICTURE' ? im.parentElement.querySelectorAll('source') : []; ps.forEach(function (x) { x.remove(); }); } }); }); }

  /* page top banners: correct sentence for each page, and a real picture (70% picture / 30% text) instead of the empty pattern */
  var PH_IMG = { treatments: 'assets/media/rebody/images/12-Service-Cards/aesthetic-consultation-1600.webp', packages: 'assets/media/stock/u-14.webp', journal: 'assets/media/stock/u-24.webp', results: 'assets/media/rebody/images/06-Microneedling/microneedling-cheek-session-800.webp',
    about: 'assets/media/stock/u-19.webp', clinic: 'assets/media/stock/u-19.webp', expert: 'assets/media/v11/px-6629375-800.webp', plan: 'assets/media/v11/px-7578797-800.webp', devices: 'assets/media/rebody/images/08-HydraFacial/hydrofacial-session-1600.webp', partners: 'assets/media/stock/u-16.webp' };
  var PH_PROD = { cart: ['biotin', 'multi', 'ananas', 'marine'], prime: ['multi', 'marine', 'gluta', 'biotin'], x: ['greencoffee', 'ananas', 'control', 'gluta'] };
  function pheroFix() { var H = document.documentElement, pg = H.dataset.page, I = window.I18N, L = isAr() ? 'ar' : 'en';
    var sub = document.getElementById('pgSub'); if (sub && I && I[L] && I[L]['pgs_' + pg]) { var v = I[L]['pgs_' + pg]; if (sub.textContent.replace(/ـ/g, '').replace(/\s+/g, ' ').trim() !== v.replace(/\s+/g, ' ').trim()) { sub.removeAttribute('data-hjeq'); sub.removeAttribute('data-hjk'); sub.textContent = v; } }
    var t = document.getElementById('pgTitle'), ph = t && t.closest('.phero'); if (!ph || !ph.offsetParent) return;
    var k = pg + L; if (ph.dataset.pfx === k) return; ph.dataset.pfx = k; ph.classList.add('plx-ph');
    var old = ph.querySelector('.plx-phm'); if (old) old.remove();
    var m = document.createElement('div'); m.className = 'plx-phm' + (PH_PROD[pg] ? ' prod' : '');
    if (PH_PROD[pg]) m.innerHTML = PH_PROD[pg].map(function (x, n) { return '<img src="assets/products/' + x + '.webp" alt="" style="--k:' + n + '">'; }).join('');
    else m.innerHTML = '<img src="' + (PH_IMG[pg] || 'assets/media/stock/u-13.webp') + '" alt="">';
    ph.insertBefore(m, ph.firstChild); }

  /* review fixes (هالة, 12 Dec): FAQ without repeats and 4 + «عرض المزيد»; «هدية» not «مجانًا»; «خدمة» in remaining phrases; no «النتائج تختلف…» line */
  var WFIX = [[/قبل أي علاج/g, 'قبل أي خدمة'], [/هل هذا العلاج مناسب لي؟/g, 'هل هذه الخدمة مناسبة لي؟'], [/هل هو علاج لإنقاص الوزن؟/g, 'هل هي خدمة لإنقاص الوزن؟'], [/فحوص قبل العلاج/g, 'فحوص قبل الخدمة'], [/العلاجات والتعافي/g, 'الخدمات والتعافي'], [/(\S)\s+مجانًا/g, '$1 هدية'], [/\bfree of charge\b|\bfor free\b|\bfree\b(?=[\s.,)]|$)/gi, 'as a gift']];
  function reviewFix() { var ar = isAr();
    document.querySelectorAll('main details.plx-fq-i').forEach(function (d) { var box = d.parentElement; if (box.dataset.fqd) return; box.dataset.fqd = 1; var seen = {};
      [].slice.call(box.querySelectorAll(':scope > details')).forEach(function (x) { var q = (x.querySelector('summary') || x).textContent.trim().replace(/\s+/g, ' ').slice(0, 60); if (seen[q]) x.remove(); else seen[q] = 1; }); });
    document.querySelectorAll('main div[data-fqd]').forEach(function (box) { var it = [].slice.call(box.querySelectorAll(':scope > details')); var btn = box.nextElementSibling && box.nextElementSibling.classList.contains('plx-more') ? box.nextElementSibling : null;
      if (it.length <= 4) { if (btn) btn.remove(); return; }
      if (!btn) { btn = document.createElement('button'); btn.type = 'button'; btn.className = 'plx-more'; box.after(btn); btn.onclick = function () { box.classList.toggle('plx-open'); reviewFix(); }; }
      var open = box.classList.contains('plx-open'); it.forEach(function (x, i) { x.style.display = !open && i >= 4 ? 'none' : ''; }); var t = open ? (ar ? 'عرض أقل' : 'Show less') : (ar ? 'عرض المزيد' : 'Show more'); if (btn.textContent !== t) btn.textContent = t; });
    var now = Date.now(), sig = document.documentElement.lang + document.documentElement.dataset.page; if (reviewFix.sig === sig && now - (reviewFix.t || 0) < 2500) return; reviewFix.sig = sig; reviewFix.t = now;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) { var v = n.nodeValue, o = v; if (!/علاج|مجان|free/i.test(v)) continue; WFIX.forEach(function (r) { v = v.replace(r[0], r[1]); }); if (v !== o) n.nodeValue = v; }
    document.querySelectorAll('footer .ft-vary').forEach(function (e) { e.style.display = 'none'; });
  }

  /* performance: GSAP tweens running on hidden grids (old home results) made the browser re-measure many times a second and froze the site */
  function gsapIdle() { var g = window.gsap; if (!g) return; ['resGrid', 'offers', 'pks'].forEach(function (id) { var el = document.getElementById(id); if (!el || el.offsetParent) return; var t = [el].concat([].slice.call(el.querySelectorAll('*'))); if (t.some(function (x) { return g.isTweening(x); })) g.killTweensOf(t); }); }
  setInterval(gsapIdle, 700);
  /* V18e (flicker loops): the italic ticker (#marq) slid with a GSAP tween that wrote an inline transform every frame (≈15 mutations/s, also while the
     home page is hidden). Same look with a CSS animation (no DOM writes); motion.js re-creates its tween when the ticker content changes, so check every 700 ms */
  function marqCss() { var g = window.gsap, mq = document.getElementById('marq'); if (!mq) return; if (!mq.classList.contains('plx-mqcss')) mq.classList.add('plx-mqcss');
    if (g && g.getTweensOf(mq).length) { g.killTweensOf(mq); g.set(mq, { clearProps: 'transform' }); } }
  marqCss(); setInterval(marqCss, 700);
  /* hang fix: motion.js re-animates #resGrid/#offers/#pks on every child change unless they sit in [hidden]. While their page is not shown, GSAP measures the hidden cards by moving them, which is a child change, so it looped forever. Mark them hidden while their section is not on screen. */
  function gHide() { ['resGrid', 'offers', 'pks'].forEach(function (id) { var el = document.getElementById(id); if (!el) return; var p = el.parentElement, off = !p || !p.getClientRects().length; if (off !== el.hasAttribute('hidden')) { if (off) { el.setAttribute('hidden', ''); el.dataset.plxHid = '1'; } else if (el.dataset.plxHid) { el.removeAttribute('hidden'); delete el.dataset.plxHid; } } }); }
  gHide(); setInterval(gHide, 250); addEventListener('hashchange', function () { gHide(); requestAnimationFrame(gHide); setTimeout(gHide, 60); }); document.addEventListener('click', function () { setTimeout(gHide, 30); }, true);

  /* product cards everywhere: name = the part before the first comma, on one line (full name stays in the title tooltip) */
  function prodNames() { document.querySelectorAll('main .gcard.rel > b, main .px-card h3 a, main .px-card h3, main .sh-card:not(.xo-p):not(.xo-c) .sh-n, main .pm-card .pm-n').forEach(function (a) { if (a.children.length && a.tagName === 'H3') return; if (a.dataset.mxnm && a.textContent === a.dataset.mxnm) return; /* V18e: mobile-x pxNames owns the phone name */ var full = a.dataset.full || a.textContent.trim(); var sh = full.split(/،|, /)[0].trim(); if (a.textContent.trim() !== sh) { if (a.dataset.full !== full) a.dataset.full = full; if (a.title !== full) a.title = full; a.textContent = sh; } }); }

  /* footer «تابعنا»: our social accounts. Only real accounts are listed; add the others to SOCIAL when the owner sends them */
  var SOCIAL = [['instagram', 'https://www.instagram.com/rebodyinc', 'Instagram', '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>'],
    ['whatsapp', 'https://wa.me/966920031511', 'WhatsApp', '<path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4.1A8 8 0 1 1 20 11.5Z"/><path d="M9 9c.5 2 2 3.6 4 4.3l1.2-1.1 1.6.7-.4 1.6c-3 .2-6.4-3-6.6-6l1.6-.5.7 1.6Z"/>']];
  function socialRow() { var f = document.querySelector('footer .plx-ftx') || document.querySelector('footer .fgrid2'); if (!f) return; var ar = isAr(), r = document.querySelector('footer .plx-soc'), k = (ar ? 'ar' : 'en') + SOCIAL.length;
    if (r && r.dataset.k === k) return; if (r) r.remove(); r = document.createElement('div'); r.className = 'plx-soc'; r.dataset.k = k;
    r.innerHTML = '<span>' + (ar ? 'تابعنا' : 'Follow us') + '</span>' + SOCIAL.map(function (x) { return '<a href="' + x[1] + '" target="_blank" rel="noopener" aria-label="' + x[2] + '"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + x[3] + '</svg></a>'; }).join('');
    f.after(r); }

  /* footer hours: times read in the right order inside Arabic lines */
  function hoursFix() { var ar = isAr(), H = ar ? [['السبت إلى الخميس', '⁦10:00⁩ صباحًا إلى ⁦11:00⁩ مساءً'], ['الجمعة', 'مغلق']] : [['Saturday to Thursday', '10:00 am to 11:00 pm'], ['Friday', 'Closed']];
    var esc2 = function (x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var li = H.map(function (h) { return '<li data-plxh="1"><span>' + esc2(h[0]) + '</span><b>' + esc2(h[1]) + '</b></li>'; }).join(''), tr = H.map(function (h) { return '<tr data-plxh="1"><td>' + esc2(h[0]) + '</td><td>' + esc2(h[1]) + '</td></tr>'; }).join('');
    document.querySelectorAll('#ftHours, .ft-hours').forEach(function (u) { if (u.dataset.plxH !== li || !u.querySelector('li[data-plxh]')) { u.innerHTML = li; u.dataset.plxH = li; } });
    var t = document.getElementById('hrs'); if (t && (t.dataset.plxH !== tr || !t.querySelector('tr[data-plxh]'))) { t.innerHTML = tr; t.dataset.plxH = tr; } }

  /* packages without their own photo (VIP, Diamond, Platinum, Start, nutrition): a real clinic photo by type, never the same one twice in the row */
  function pkPics() { var M = window.RB_MEDIA || {}, S = window.RB_STOCK || {}, key = function (id) { return (M.treat || {})[id] || (S.treat || {})[id]; };
    var BODY = ['vaser', 'emsculpt', 'cbody', 'bodytite', 'morph_body', 'lipo', 'lymph', 'emtone', 'tummy'], FOOD = ['weightplan', 'weightassess', 'consult', 'cbody', 'lymph', 'emtone'], used = {};
    document.querySelectorAll('#pks > .pcard .gc-img img').forEach(function (i) { var s = i.getAttribute('src'); if (s) used[s] = 1; });
    var nb = 0, nf = 0;
    document.querySelectorAll('#pks > .pcard').forEach(function (c) { var f = c.querySelector('.gc-img'), i = f && f.querySelector('img'); if (!i || i.getAttribute('src')) return;
      var food = /تغذية|Nutrition|شهر|Month/i.test(c.textContent.slice(0, 200)), pool = food ? FOOD : BODY, src = '';
      for (var n = 0; n < pool.length * 2 && !src; n++) { var id = pool[((food ? nf++ : nb++)) % pool.length], u = hImg(key(id)); if (u && !used[u]) src = u; }
      if (!src) { var id2 = pool[(food ? nf : nb) % pool.length]; src = hImg(key(id2)); }
      if (!src) return; used[src] = 1; i.setAttribute('src', src); i.setAttribute('loading', 'lazy'); f.removeAttribute('aria-label'); f.classList.remove('ph'); });
    document.querySelectorAll('#plxHx .pcard.hr-clone').forEach(function (c) { var o = HR_ORIG.get(c), i = c.querySelector('.gc-img img'), oi = o && o.querySelector('.gc-img img'); if (i && oi && oi.getAttribute('src') && i.getAttribute('src') !== oi.getAttribute('src')) i.setAttribute('src', oi.getAttribute('src')); }); }

  /* never two banners back to back: when the page already ends with its own banner (service «ready when you are», about, journal, PDP…), the shared consult banner after it is not shown */
  function bnSpread() { var b3 = document.getElementById('plx-b3'); if (!b3) return;
    var prev = b3.previousElementSibling; while (prev && !prev.getClientRects().length) prev = prev.previousElementSibling;
    var adj = false;
    if (prev) { var pr = prev.getBoundingClientRect(), cand = [].slice.call(prev.querySelectorAll('section, div, aside, a')).reverse();
      for (var n = 0; n < cand.length && n < 400; n++) { var el = cand[n], r = el.getBoundingClientRect(); if (!r.height || pr.bottom - r.bottom > 140) continue; if (r.height < 240 || r.height > 900) continue;
        if (el.querySelector('h2, h3') && el.querySelector('.btn') && (el.querySelector('img, video') || /url\(/.test(getComputedStyle(el).backgroundImage))) { adj = true; break; } } }
    if (adj !== (b3.dataset.plxAdj === '1')) { b3.dataset.plxAdj = adj ? '1' : ''; b3.classList.toggle('plx-adj-off', adj); } }

  /* banner titles: one stretched word with tatweel, like «التجميــلية» in the hero (Arabic only, legal spots only) */
  setInterval(function () { try { bnSpread(); } catch (e) {} }, 1200);
  function bnKash() { var ar = isAr(), NJ = 'اأإآٱدذرزوؤةىءـ', AL = 'اأإآٱ';
    var pos = function (w) { var ks = []; for (var k = 0; k < w.length - 1; k++) { var a = w[k], b = w[k + 1]; if (!/[ء-ي]/.test(a) || !/[ء-ي]/.test(b) || a === 'ـ' || b === 'ـ') continue; if (NJ.indexOf(a) >= 0 || AL.indexOf(b) >= 0 || b === 'ء') continue; if (/^(ال|لل)/.test(w) && k <= 1) continue; if (/^[وبفك]ال/.test(w) && k <= 2) continue; ks.push(k); } if (!ks.length) return -1; return ks[Math.floor((ks.length - 1) / 2)]; };
    document.querySelectorAll('#plxHx .hr-bt > b, main .phero h1, main .plx-bn-tx > h2, main .sv-end-tx > h2').forEach(function (el) {
      if (el.children.length) return; var cur = el.textContent, orig = el.dataset.plxKo;
      if (orig && cur.replace(/ـ/g, '') !== orig.replace(/ـ/g, '')) { orig = ''; delete el.dataset.plxKo; }
      if (!ar) { if (orig && cur !== orig) el.textContent = orig; return; }
      var base = orig || cur; if (!/[ء-ي]/.test(base)) return;
      var words = base.split(' '), wi = -1, best = 0; words.forEach(function (w, i) { var L = w.replace(/[^ء-ي]/g, '').length; if (L >= 4 && L >= best && pos(w) >= 0) { best = L; wi = i; } });
      if (wi < 0) return; var w = words[wi], k = pos(w); words[wi] = w.slice(0, k + 1) + 'ـــ' + w.slice(k + 1);
      var v = words.join(' '); if (el.dataset.plxKo !== base) el.dataset.plxKo = base; if (cur !== v) el.textContent = v; }); }

  /* product names in «you may also like»: one line, the font shrinks until the name fits */
  function relFit() { document.querySelectorAll('main .pdp-rel .gcard.rel > b').forEach(function (b) { if (!b.clientWidth) return; var k = b.textContent + '|' + b.clientWidth; if (b.dataset.plxFit === k) return; b.style.fontSize = ''; var f = parseFloat(getComputedStyle(b).fontSize); while (b.scrollWidth > b.clientWidth + 1 && f > 13) { f -= 0.5; b.style.fontSize = f + 'px'; } b.dataset.plxFit = k; }); }

  /* client file: sign-out button in the banner, and a profile photo (kept on this device, resized small) */
  function acctX() { var top = document.querySelector('#acctSec .pp-top'); if (!top) return; var ar = isAr();
    var av = top.querySelector('.pp-avatar'), img = ''; try { img = localStorage.getItem('rb_avatar') || ''; } catch (e) {}
    if (av) { if (!av.dataset.plxAv) { av.dataset.plxAv = '1'; av.setAttribute('role', 'button'); av.tabIndex = 0;
        var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.hidden = true; inp.className = 'plx-avin'; top.appendChild(inp);
        av.addEventListener('click', function () { inp.click(); });
        inp.addEventListener('change', function () { var f = inp.files && inp.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () { var c = document.createElement('canvas'), z = 192, k = Math.min(im.width, im.height); c.width = c.height = z; c.getContext('2d').drawImage(im, (im.width - k) / 2, (im.height - k) / 2, k, k, 0, 0, z, z); var d = c.toDataURL('image/jpeg', 0.82); try { localStorage.setItem('rb_avatar', d); } catch (e) {} acctX(); }; im.src = r.result; }; r.readAsDataURL(f); inp.value = ''; }); }
      av.title = ar ? 'غيّر صورتك' : 'Change your photo'; av.classList.toggle('plx-hasimg', !!img); var bg = img ? 'url("' + img + '")' : ''; if (av.style.backgroundImage !== bg) av.style.backgroundImage = bg; }
    var hb = top.querySelector('.btn'); if (!top.querySelector('.plx-out')) { var o = document.createElement('button'); o.type = 'button'; o.className = 'btn btn-line sm plx-out';
      o.addEventListener('click', function () { try { localStorage.removeItem('rb_auth'); } catch (e) {} document.documentElement.classList.remove('pp-in', 'hx2-shop'); var direct = document.getElementById('acOut'); if (direct) { direct.click(); return; }
        var tabs = [].slice.call(document.querySelectorAll('#acctSec .pp-nav button')), st = tabs[tabs.length - 1]; if (st) { st.click(); setTimeout(function () { var x = document.getElementById('acOut'); if (x) x.click(); }, 80); } });
      if (hb && hb.parentNode) hb.parentNode.insertBefore(o, hb.nextSibling); else top.appendChild(o); }
    var ob = top.querySelector('.plx-out'), t = ar ? 'تسجيل الخروج' : 'Sign out'; if (ob && ob.textContent !== t) ob.textContent = t; }

  /* booking options: package photo from its card, and no «0 sessions ·» */
  function bkOpts() { var st = document.getElementById('bkStep'); if (!st || !st.offsetParent) return;
    st.querySelectorAll('.opt .bo-meta').forEach(function (m) { var t = m.textContent, v = t.replace(/(^|[\s·⏱])0\s+(sessions?|جلسات?|جلسة)\s*·\s*/g, '$1').replace(/\s+/g, ' ').trim(); if (v !== t.trim()) m.textContent = v; });
    st.querySelectorAll('.opt[data-v^="pkg:"] .bo-img.ph').forEach(function (f) { var id = f.closest('.opt').dataset.v.slice(4), c = document.querySelector('#pks [data-pkd="' + id + '"]'), card = c && c.closest('.pcard'), im = card && card.querySelector('.gc-img img'); var src = im && im.getAttribute('src'); if (!src) return; f.classList.remove('ph'); f.innerHTML = '<img src="' + src + '" alt="" style="width:100%;height:100%;object-fit:cover">'; }); }

  /* phone footer: link groups fold into one-line rows (tap the title to open), so the footer stays short */
  function ftAcc() { var g = document.querySelector('footer .fgrid2'); if (!g) return; var mob = innerWidth <= 760; g.classList.toggle('plx-acc', mob);
    [].forEach.call(g.children, function (c, i) { if (i === 0) return; var h = c.querySelector('h6'); if (!h || h.dataset.plxAcc) return; h.dataset.plxAcc = '1'; h.setAttribute('role', 'button'); h.tabIndex = 0;
      var tg = function () { if (!g.classList.contains('plx-acc')) return; c.classList.toggle('plx-open'); h.setAttribute('aria-expanded', String(c.classList.contains('plx-open'))); };
      h.addEventListener('click', tg); h.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tg(); } }); }); }
  addEventListener('resize', function () { clearTimeout(ftAcc._t); ftAcc._t = setTimeout(ftAcc, 200); });

  /* phones: tapping the hero picture moves to the next slide */
  document.addEventListener('click', function (e) { if (innerWidth > 760) return; var a = e.target.closest && e.target.closest('.hero .arch'); if (!a || e.target.closest('#hsCard, a, button')) return; var th = [].slice.call(document.querySelectorAll('.hero .hs-th')); if (th.length < 2) return; var i = th.findIndex(function (b) { return b.classList.contains('on'); }); th[(i + 1) % th.length].click(); }, true);
  function homeRows() {
    var main = document.querySelector('main'), R = window.REBODY; if (!main || !R) return;
    var H = document.documentElement, ar = isAr(), L = ar ? 'ar' : 'en';
    var host = document.getElementById('plxHx'); if (!host) return;
    var grid = document.getElementById('pxGrid'), xg = document.getElementById('xGrid'), pks = document.getElementById('pks'), res = document.getElementById('resGrid');
    var sig = L + (grid ? grid.children.length : 0) + (xg ? xg.children.length : 0) + (pks ? pks.children.length : 0) + (res ? res.children.length : 0) + (document.getElementById('health') ? 1 : 0);
    if (host.dataset.rows === sig) return; host.dataset.rows = sig;
    var T = function (k) { return shTr(k); }, A = ar ? '←' : '→';
    var card = function (href, img, title, sub, extra, cls) { return '<a class="hr-c' + (cls ? ' ' + cls : '') + '" href="' + href + '"><span class="hr-im">' + img + '</span><span class="hr-tx"><b>' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + (extra || '') + '</span></a>'; };
    var im = function (src, contain) { return src ? '<img src="' + esc(src) + '" alt="" loading="lazy"' + (contain ? ' class="ct"' : '') + '>' : ''; };
    var rows = [];
    /* 1 services */
    var tr = (R.treatments || []).filter(function (t) { return t.cat !== 'consult'; }).sort(function (a, b) { return (b.popular ? 1 : 0) - (a.popular ? 1 : 0); }).slice(0, 12);
    rows.push({ k: 'svc', h: '#treatments', img: 'assets/media/rebody/images/12-Service-Cards/aesthetic-consultation-1600.webp', t: ar ? 'خدماتنا' : 'Our services', s: ar ? 'الحقن والبشرة والليزر ونحت الجسم والأسنان، كل خدمة بصفحتها وأسعارها.' : 'Injectables, skin, laser, body contouring and dental, each with its own page and price.', cta: ar ? 'كل الخدمات' : 'All services',
      items: tr.map(function (t) { var k = (window.RB_MEDIA || {}).treat ? RB_MEDIA.treat[t.id] || ((window.RB_STOCK || {}).treat || {})[t.id] : ''; return card('#t-' + t.id, im(hImg(k)), T('t_' + t.id), T('c_' + t.cat), '<i>' + (ar ? 'التفاصيل' : 'Details') + ' ' + A + '</i>'); }) });
    /* 2 packages */
    if (pks) rows.push({ k: 'pkg', h: '#packages', img: 'assets/media/stock/u-14.webp', t: ar ? 'الباقات' : 'Packages', s: ar ? 'برامج جلسات كاملة بسعر الباقة، مع متابعة وتقييم.' : 'Complete session programmes at package prices, with follow-up.', cta: ar ? 'كل الباقات' : 'All packages',
      items: [].map.call(pks.children, function (c, n) { var i = c.querySelector('.gc-img img'), pp = c.querySelector('.pp'), src = i && (i.getAttribute('src') || i.currentSrc || i.dataset.src) || ''; if (!src || /clinic\/c\d/.test(src)) { var nut = /غذائ|nutrition|diet/i.test((c.querySelector('.tag') || {}).textContent || ''); src = 'assets/media/stock/' + (nut ? ['u-70', 'u-72', 'u-74'] : ['u-40', 'u-36', 'u-32'])[n % 3] + '.webp'; } return card('#packages', im(src), (c.querySelector('h3') || {}).textContent || '', (c.querySelector('.tag') || {}).textContent || '', pp ? '<em>' + esc(pp.textContent) + '</em>' : ''); }) });
    /* 3 offers */
    if (xg) rows.push({ k: 'off', h: '#x', img: 'assets/products/ananas.webp', ct: 1, pimgs: ['ananas', 'control', 'greencoffee', 'gluta'].map(function (x) { return 'assets/products/' + x + '.webp'; }), t: ar ? 'العروض' : 'Offers', s: ar ? 'عروض العيادات والمنتجات في مكان واحد.' : 'Clinic and product offers in one place.', cta: ar ? 'كل العروض' : 'All offers',
      items: [].map.call(xg.children, function (c) { var i = c.querySelector('.x-fig img'), pr = c.querySelector('.px-pr b'), off = c.querySelector('.x-off'); return card('#x', im(i && i.getAttribute('src'), 1) + (off ? '<em class="hr-off">' + esc(off.textContent) + '</em>' : ''), (c.querySelector('h3') || {}).textContent || '', (c.querySelector('.x-why') || {}).textContent || '', pr ? '<em>' + esc(pr.textContent) + '</em>' : '', 'pr'); }) });
    /* 4 prime */
    if (R.prime) rows.push({ k: 'prm', h: '#prime', img: 'assets/products/marine.webp', ct: 1, pimgs: R.prime.slice(0, 5).map(function (x) { return 'assets/products/' + x.img + '.webp'; }), t: ar ? 'متجر ريبودي' : 'Rebody Prime', s: ar ? 'الكولاجين والمكملات والقهوة والشاي من ريبودي.' : 'Rebody collagen, supplements, coffee and tea.', cta: ar ? 'تسوّق برايم' : 'Shop Prime',
      items: R.prime.map(function (p) { var pr = shPrice(p); return card('#p-' + p.id, im('assets/products/' + p.img + '.webp', 1), T('pr_' + p.id).split(/،|, /)[0], T('pd_' + p.id), pr ? '<em>' + esc(pr) + '</em>' : '', 'pr'); }) });
    /* 5 results */
    if (res) rows.push({ k: 'res', h: '#results', img: 'assets/results/belly_after.webp', t: ar ? 'نتائجنا' : 'Our results', s: ar ? 'صور مرجعية قبل وبعد حسب المنطقة.' : 'Reference before and after photos by area.', cta: ar ? 'كل النتائج' : 'All results',
      items: [].map.call(res.children, function (f) { var is = f.querySelectorAll('img'); if (is.length < 2) return ''; return '<a class="hr-c hr-ba" href="#results"><span class="hr-im"><img src="' + is[0].getAttribute('src') + '" alt="" loading="lazy"><img src="' + is[1].getAttribute('src') + '" alt="" loading="lazy"><i class="b">' + (ar ? 'قبل' : 'Before') + '</i><i class="a">' + (ar ? 'بعد' : 'After') + '</i></span><span class="hr-tx"><b>' + esc(((f.querySelector('figcaption b') || {}).textContent || '').replace(/ـ/g, '')) + '</b></span></a>'; }) });
    /* 6 technology */
    if (window.RB_DEV) rows.push({ k: 'dev', h: '#devices', img: 'assets/media/rebody/images/08-HydraFacial/hydrofacial-session-1600.webp', t: ar ? 'تقنياتنا' : 'Our technology', s: ar ? 'الأجهزة التي نستخدمها في جلساتنا.' : 'The devices we use in our sessions.', cta: ar ? 'كل التقنيات' : 'All technology',
      items: RB_DEV.list.map(function (d) { var k = ((window.RB_STOCK || {}).dev || {})[d.id], DP = { cristal: 'cristal-w', coolsculpt: 'coolsculpt-1-a', emsculpt: 'emsculpt-a', emtone: 'emtone-a', venus: 'venus-a', ulthera: 'ulthera-1-a', morpheus: 'morpheus-a', gentlemax: 'gentlemax-a', lumecca: 'lumecca-a', hydra: 'hydra-a', bodytite: 'bodytite-a', inbody: 'inbody-a' }; return card('#dv-' + d.id, DP[d.id] ? im('assets/devx/photos/' + DP[d.id] + '.webp', true) : im(hImg(k)), d.name, d.maker || '', '<i>' + (ar ? 'التفاصيل' : 'Details') + ' ' + A + '</i>'); }) });
    /* 7 free tools */
    var tools = TOOLS[L].filter(function (t) { return t[0] !== '#account' && (t[0] !== '#health' || document.getElementById('health')); });
    rows.push({ k: 'tool', h: '#health', img: 'assets/media/rebody/journey/hb_measure.webp', t: ar ? 'صحتك مع ريبودي' : 'Rebody Health', s: ar ? 'حاسبة الكتلة وسجل الأكل وتصوير الوجبة والحاسبات، ومتابعة InBody وفريق التغذية لعملائنا.' : 'BMI, food log, meal photo and calculators, plus InBody and nutrition follow-up for our clients.', cta: ar ? 'كل الأدوات' : 'All tools', ad: 1,
      items: tools.map(function (r) { return '<a class="hr-c hr-ad" href="' + r[0] + '"' + (r[3] ? ' data-hxt="' + r[3] + '"' : '') + '><span class="hr-im"><img src="' + r[4] + '" alt="" loading="lazy"></span><span class="hr-tx"><b>' + esc(r[1]) + '</b><small>' + esc(r[2]) + '</small><i class="btn btn-coral sm">' + (ar ? 'ابدأ الآن' : 'Start now') + ' ' + A + '</i></span></a>'; }) });
    /* 8 journal */
    if (window.RB_JX) rows.push({ k: 'jrn', h: '#journal', img: 'assets/media/stock/u-24.webp', t: ar ? 'المجلة' : 'Journal', s: ar ? 'أدلة واضحة قبل الجلسة وبعدها.' : 'Clear guides for before and after your session.', cta: ar ? 'كل المقالات' : 'All articles',
      items: RB_JX.map(function (a) { return card('#j-' + a.id, im(a.img, /products\//.test(a.img)), jxT(a, 't'), a.min + ' ' + (ar ? 'دقائق قراءة' : 'min read'), '', /products\//.test(a.img) ? 'pr' : ''); }) });
    /* 9 about */
    rows.push({ k: 'abt', h: '#about', img: 'assets/media/stock/u-13.webp', t: ar ? 'عن ريبودي' : 'About Rebody', s: ar ? 'عيادتنا وفريقنا وشركاؤنا.' : 'Our clinic, our team and our partners.', cta: ar ? 'من نحن' : 'About us',
      items: [card('#clinic', im('assets/media/stock/u-19.webp'), ar ? 'عيادتنا' : 'Our clinic', ar ? 'المكان والفريق والمواعيد' : 'Place, team and hours'), card('#partners', im('assets/media/stock/u-16.webp'), ar ? 'شركاؤنا' : 'Our partners', ar ? 'الشراكات وكود الشريك والجملة' : 'Partnerships, codes and wholesale'), card('#about', im('assets/media/rebody/images/08-HydraFacial/hydrofacial-session-800.webp'), ar ? 'من نحن' : 'About us', ar ? 'قصتنا وطريقة عملنا' : 'Our story and how we work'), card('#account', im('assets/media/stock/u-82.webp'), ar ? 'حسابي' : 'My account', ar ? 'مواعيدك ونتائجك وطلباتك' : 'Appointments, results and orders')] });
    var CL = { svc: function () { return tr.map(function (t) { var a = document.querySelector('main .gcard.ocard:not(.hr-clone) a[href="#t-' + t.id + '"]'); return a && a.closest('.gcard'); }); },
      pkg: function () { return [].slice.call(document.querySelectorAll('#pks > .pcard')); },
      off: function () { return [].slice.call(document.querySelectorAll('#plxXo .sh-card.xo-p, #plxXo .sh-card.xo-c')).filter(function (c) { return !c.closest('.plx-hx'); }).slice(0, 12); },
      prm: function () { return [].slice.call(document.querySelectorAll('main .px-card:not(.hr-clone)')).filter(function (c) { return !c.closest('.plx-hx'); }); } };
    host.innerHTML = '<div class="wrap">' + rows.map(function (r, i) { return '<div class="hr-row ' + 'mid' + '" id="hr-' + r.k + '"><a class="hr-b hr-bv" href="' + r.h + '">' + '<video class="hr-v" src="assets/media/bn/' + r.k + '.mp4" poster="assets/media/bn/' + r.k + '.jpg" muted playsinline loop preload="metadata" aria-hidden="true"></video>' + '<span class="hr-bt"><b>' + r.t + '</b><small>' + r.s + '</small><i class="btn btn-coral sm">' + r.cta + ' ↗</i></span></a><div class="hr-rail"><div class="hr-in">' + r.items.join('') + '</div></div></div>'; }).join('') + '</div>';
    Object.keys(CL).forEach(function (k) { var rail = host.querySelector('#hr-' + k + ' .hr-in'); if (!rail) return; var src = CL[k]().filter(Boolean); if (!src.length) return; rail.innerHTML = ''; rail.classList.add('hr-cards');
      if (k === 'off') rail.parentElement.classList.add('plx-shop', 'plx-xo', 'hr-xo');
      src.forEach(function (o) { var c = o.cloneNode(true); c.classList.add('hr-clone'); c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(function (x) { x.removeAttribute('id'); }); HR_ORIG.set(c, o); rail.appendChild(c);
        var off = c.querySelector('.hj-pko b, .xo-off, .x-off, .hr-off'), best = /الأكثر طلب|Most (chosen|popular|requested)/i.test((c.querySelector('.tag,.xo-tag,.pop') || {}).textContent || '');
        var fig = c.querySelector('.gc-img, .sh-fig, .px-fig'); if (fig && !fig.querySelector('.plx-bdg')) { var bd = ''; if (off) bd += '<em class="plx-bdg off">' + esc(off.textContent.trim().replace(/^[−-]/, '-')) + '</em>'; if (best) bd += '<em class="plx-bdg best">' + (isAr() ? 'الأكثر طلبًا' : 'Most popular') + '</em>'; if (bd) fig.insertAdjacentHTML('beforeend', '<span class="plx-bdgs">' + bd + '</span>'); } }); });
    host.querySelectorAll('video.hr-v').forEach(function (v) { v.muted = true; v.defaultMuted = true; v.setAttribute('muted', ''); v.playsInline = true;
      if (!window.__hrVplay) { window.__hrVplay = 1; window.addEventListener('play', function (e) { var t = e.target; if (t && t.tagName === 'VIDEO' && t.muted && (t.classList.contains('hr-v') || t.loop)) e.stopPropagation(); }, true); }
      if (!window.__hrVio) window.__hrVio = new IntersectionObserver(function (es) { es.forEach(function (e) { var vv = e.target; if (e.isIntersecting && e.intersectionRatio > 0.35) { var pr = vv.play(); if (pr && pr.catch) pr.catch(function () {}); } else vv.pause(); }); }, { threshold: [0, 0.35, 0.6] });
      window.__hrVio.observe(v); });
    host.querySelectorAll('.hr-in').forEach(function (rr) { rr.addEventListener('wheel', function (e) { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && rr.scrollWidth > rr.clientWidth) { var rtl = getComputedStyle(rr).direction === 'rtl'; rr.scrollBy({ left: (rtl ? -1 : 1) * e.deltaY, behavior: 'smooth' }); e.preventDefault(); e.stopPropagation(); } }, { passive: false }); });
  }
  function cmpX() {
    var cards = document.querySelectorAll('.cmpc:not(.plx-c)'); if (!cards.length) return;
    var io = window.IntersectionObserver ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .2 }) : null;
    cards.forEach(function (c) {
      c.classList.add('plx-c');
      if (c.querySelector('.df-h') && !c.querySelector('.df-g')) { var g = document.createElement('div'); g.className = 'df-g'; c.querySelectorAll('.df-h,.df-r').forEach(function (x) { g.appendChild(x); }); c.appendChild(g); }
      var ar = document.documentElement.lang === 'ar';
      c.querySelectorAll('.cmp-r .hl').forEach(function (h) { var n = h.querySelector('i.no'); if (n) { n.className = 'ok'; n.textContent = '\u2713'; } if (ar && h.textContent.replace(/[\u2713\u2715\s]/g, '') === 'لا') { h.lastChild.textContent = 'لا يوجد'; } });
      c.querySelectorAll('.cmp-r,.df-r').forEach(function (r, i) {
        r.style.setProperty('--i', i);
        r.querySelectorAll('span').forEach(function (s) { if (!s.textContent.trim() && !s.querySelector('i')) { s.classList.add('na'); s.innerHTML = '<i class="nai"></i>'; } });
      });
      if (io) io.observe(c); else c.classList.add('in');
    });
  }
  addEventListener('hashchange', function () { setTimeout(run, 400); });
  new MutationObserver(function () { setTimeout(run, 60); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'data-page'] });
  var NOISE = '#reel1, #reel2, .hj-rtl, .cd, .pn-c, #marq, .marq, #cglow, a.rc .price, .hj-n, .vwrap, .px-note, .facts2, .hs-card';
  var plxMO = new MutationObserver(function (ms) { window.__plxM = (window.__plxM || 0) + 1; if (window.__plxDbg) ms.forEach(function (m) { var t = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (t && !t.closest(NOISE)) window.__plxDbg.push((t.tagName + '.' + String(t.className).split(' ')[0] + '<' + (t.parentElement ? t.parentElement.tagName + '.' + String(t.parentElement.className).split(' ')[0] + '#' + t.parentElement.id : '')) + ' +' + [].map.call(m.addedNodes, function (n) { return n.nodeName + '.' + (n.className || ''); }).join(',').slice(0, 60) + ' -' + m.removedNodes.length); }); if (ms.every(function (m) { var t = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (t && /^(P|H[1-6]|DD|DT|FIGCAPTION|BLOCKQUOTE|LI|SMALL|SPAN|B)$/.test(t.tagName) && [].concat([].slice.call(m.addedNodes), [].slice.call(m.removedNodes)).every(function (n) { return n.nodeType === 3; })) return true; if (t === document.body) return [].concat([].slice.call(m.addedNodes), [].slice.call(m.removedNodes)).every(function (n) { return n.nodeType !== 1 || !n.className; }); return t && t.closest && t.closest(NOISE); })) return; if (ms.every(function (m) { var ns = [].slice.call(m.addedNodes).concat([].slice.call(m.removedNodes)); return ns.length && ns.every(function (n) { return n.nodeType === 1 && n.classList && n.classList.contains('ba'); }); })) return; if (run._x) return; var _wait = Math.max(120, 600 - (Date.now() - (run._last || 0))); run._x = setTimeout(function () { run._x = 0; run._last = Date.now(); window.__plxRuns = (window.__plxRuns || 0) + 1; xHero(); cMore(); cmpX(); wheelRow('catsWrap'); wheelRow('offers'); wheelRow('offTabs'); wheelRow('chips'); wheelRow('resTabs'); noDash(); navAll(); baLimit(); latinIso(); aedSign(); gPics(); pkvFix(); gVid(); heroNoK(); heroCopy(); mTabs(); offersName(); noLondon(); partners(); clinicMenu(); primeShop(); xOffers(); navPartners(); pdpTitle(); jxArticle(); journalX(); bmi(); faqX(); oneBanner(); footerX(); cartX(); groupMenus(); menuIcons(); primeHome(); homeShowcase(); homeRows(); moreList(); heroFill(); bentoBg(); uniCards(); hxTab(); svcWords(); svConsult(); titlesOne(); mnavFix(); dedupImgs(); pheroFix(); reviewFix(); prodNames(); socialRow(); hoursFix(); pkPics(); bnSpread(); bnKash(); relFit(); acctX(); bkOpts(); ftAcc(); var _pts = document.getElementById('partners'); if (_pts) ptFormFix(_pts);  plxMO.takeRecords(); }, _wait); }); plxMO.observe(document.body, { childList: true, subtree: true });
  setTimeout(run, 600);
})();
