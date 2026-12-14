/* mobile-x.js — phone layout helpers (≤760px). Owner 12 Dec.
   1) side menu (#mnav): grouped like the tab row (accordion), logo header, book + language + theme at the bottom
   2) overlays: lock page scroll and sideways movement while a modal / drawer / menu is open
   3) footer accordion starts closed
   4) «Add» feedback toast + cart badge bump
   Idempotent, light: no work on every DOM mutation, only on hashchange / language change / open. */
(function () {
  'use strict';
  var D = document, H = D.documentElement;
  /* V18b (جابر's loop bug): skip text writes that change nothing. app.js brandFix (rAF observer) re-assigns the same nodeValue to «Rebody Refresh/Sculpt/Glow»
     every frame, and haji-v1 reelLabels re-sets the same label text; each no-op write still fires a mutation that re-triggers its own observer (~2,700 / 4 s).
     Only exact no-ops are skipped (same text, or an element whose single child is the same text), so nothing visible changes. */
  (function () { if (window.__mxNoopGuard) return; window.__mxNoopGuard = 1;
    var nv = Object.getOwnPropertyDescriptor(Node.prototype, 'nodeValue'), cd = Object.getOwnPropertyDescriptor(CharacterData.prototype, 'data'), tc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
    if (nv && nv.set) Object.defineProperty(Node.prototype, 'nodeValue', { configurable: true, enumerable: nv.enumerable, get: nv.get, set: function (v) { if (this.nodeType === 3 && v != null && nv.get.call(this) === String(v)) return; nv.set.call(this, v); } });
    if (cd && cd.set) Object.defineProperty(CharacterData.prototype, 'data', { configurable: true, enumerable: cd.enumerable, get: cd.get, set: function (v) { if (v != null && cd.get.call(this) === String(v)) return; cd.set.call(this, v); } });
    if (tc && tc.set) Object.defineProperty(Node.prototype, 'textContent', { configurable: true, enumerable: tc.enumerable, get: tc.get, set: function (v) { var f = this.firstChild; if (this.nodeType === 1 && v != null && String(v) !== '' && f && f === this.lastChild && f.nodeType === 3 && f.nodeValue === String(v)) return; tc.set.call(this, v); } });
    /* V18e (flicker loops, 13 Dec): the same for attributes. Many helpers re-run on every DOM change and re-write the same class / attribute / style;
       each no-op write still fires a mutation that wakes the other helpers' observers (hj-noillus, plx-hid, mx-hascat, mx-bare … ~2,000 / 4 s).
       Only writes that change nothing are skipped. */
    var EP = Element.prototype, sa = EP.setAttribute, TL = DOMTokenList.prototype, ad = TL.add, rm = TL.remove, tg = TL.toggle, SP = CSSStyleDeclaration.prototype, sp = SP.setProperty;
    EP.setAttribute = function (k, v) { if (this.getAttribute(k) === String(v)) return; return sa.call(this, k, v); };
    TL.add = function () { for (var i = 0; i < arguments.length; i++) if (!this.contains(arguments[i])) return ad.apply(this, arguments); };
    TL.remove = function () { for (var i = 0; i < arguments.length; i++) if (this.contains(arguments[i])) return rm.apply(this, arguments); };
    TL.toggle = function (k, f) { if (arguments.length > 1 && this.contains(k) === !!f) return !!f; return tg.apply(this, arguments); };
    var rp = SP.removeProperty; SP.removeProperty = function (k) { if (!this.getPropertyValue(k)) return ''; return rp.apply(this, arguments); };
    SP.setProperty = function (k, v, p) { if (this.getPropertyValue(k) === String(v == null ? '' : v) && this.getPropertyPriority(k) === (p || '')) return; return sp.apply(this, arguments); };
  })();
  var isAr = function () { return (H.lang || 'en').slice(0, 2) === 'ar'; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var mob = function () { return innerWidth <= 760; };

  /* ---------- 1) side menu ---------- */
  var TABS = [['home', '#home', 'Home', 'الرئيسية'], ['treatments', '#treatments', 'Rebody Clinic', 'عيادات ريبودي'], ['prime', '#prime', 'Rebody Shop', 'متجر ريبودي'], ['health', '#health', 'Rebody Health', 'صحتك مع ريبودي'], ['journal', '#journal', 'Discover', 'اكتشف'], ['about', '#about', 'About Rebody', 'عن ريبودي']];
  var FALL = {
    treatments: [['#treatments', 'Our services', 'خدماتنا'], ['#results', 'Our results', 'نتائجنا'], ['#devices', 'Our technology', 'تقنياتنا'], ['#clinic', 'Our clinic', 'عيادتنا'], ['#packages', 'Packages', 'الباقات']],
    prime: [['#prime', 'Rebody Shop', 'متجر ريبودي'], ['#x', 'Offers', 'العروض'], ['#shop', 'All products', 'كل المنتجات']],
    health: [['#health', 'Calculators', 'الحاسبات', 'calc', 'all'], ['#plan', 'Build your plan', 'صمّم خطتك'], ['#expert', 'Ask the expert', 'اسأل الخبير']],
    journal: [['#journal', 'Journal', 'المجلة'], ['#faq-shop', 'FAQs', 'الأسئلة الشائعة']],
    about: [['#about', 'About us', 'من نحن'], ['#partners', 'Our partners', 'شركاؤنا'], ['#contact', 'Contact us', 'تواصل معنا']]
  };
  var MORE = [['#account', 'My account', 'حسابي'], ['#cart', 'Basket', 'السلة'], ['#shipping', 'Shipping', 'الشحن والتوصيل'], ['#returns', 'Returns', 'الإرجاع والاسترداد']];
  var RENAME = { '#prime': ['Rebody Shop', 'متجر ريبودي'] };

  /* read a group's links from the desktop mega menu (built by plan-x), fall back to the list above */
  function readGroup(key, ar) {
    var ul = D.querySelector('.hdr .menu'), out = [], seen = {};
    if (ul) {
      var li = [].filter.call(ul.querySelectorAll(':scope > li.plx-rc:not(.plx-rc-hide)'), function (l) { var a = l.querySelector('.plx-rc-a'); if (!a) return false; var h = a.getAttribute('href'); return (key === 'treatments' && h === '#treatments') || (key === 'prime' && h === '#prime') || (key === 'health' && h === '#health') || (key === 'journal' && h === '#journal') || (key === 'about' && h === '#about'); })[0];
      if (li) li.querySelectorAll('.plx-rc-in a').forEach(function (a) {
        var h = a.getAttribute('href') || ''; if (!/^#/.test(h)) return;
        var t = ((a.querySelector('b') || a).textContent || '').replace(/[←→]/g, '').trim();
        var hxt = a.dataset.hxt || '', hxc = a.dataset.hxc || '';
        if (key === 'health') { if (hxt === 'calc' && hxc !== 'all') return; if (hxc === 'all') t = ar ? 'الحاسبات' : 'Calculators'; }
        if (RENAME[h]) t = RENAME[h][ar ? 1 : 0];
        if (ar !== /[\u0600-\u06FF]/.test(t) && !/^(InBody|BMI|TDEE|BMR)/.test(t)) return; /* label still in the other language: skip, the fallback list fills in */
        var k = h + '|' + hxt + '|' + hxc + '|' + t; if (seen[k] || !t) return; seen[k] = 1;
        out.push([h, t, hxt, hxc]);
      });
    }
    if (out.length < 2 && FALL[key]) out = FALL[key].map(function (r) { return [r[0], ar ? r[2] : r[1], r[3] || '', r[4] || '']; });
    return out;
  }
  var CHEV = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  function buildMenu() {
    var nav = D.getElementById('mnav'); if (!nav) return;
    var ar = isAr();
    var groups0 = TABS.map(function (t) { return t[0] === 'home' ? [] : readGroup(t[0], ar); });
    var sig = (ar ? 'ar' : 'en') + 'v4|' + groups0.map(function (g) { return g.map(function (r) { return r[1]; }).join(','); }).join('|');
    var box = nav.querySelector('.mx-nav');
    if (box && box.dataset.sig === sig) { markCur(); return; }
    /* header: logo instead of the word */
    var top = nav.querySelector('.mn-top'), lg = D.querySelector('.hdr .logo svg');
    if (top && lg && !top.querySelector('.mx-logo')) { var s = D.createElement('a'); s.className = 'mx-logo'; s.href = '#home'; s.setAttribute('aria-label', 'Rebody'); s.appendChild(lg.cloneNode(true)); var old = top.querySelector('.mn-logo'); if (old) old.after(s); else top.prepend(s); }
    var close = nav.querySelector('#mnClose'); if (close) close.setAttribute('aria-label', ar ? 'إغلاق القائمة' : 'Close menu');
    var groups = TABS.map(function (t, i) { return { k: t[0], h: t[1], n: ar ? t[3] : t[2], l: groups0[i] }; });
    groups.push({ k: 'more', h: '', n: ar ? 'المزيد' : 'More', l: MORE.map(function (r) { return [r[0], ar ? r[2] : r[1], '', '']; }) });
    var html = groups.map(function (g) {
      if (!g.l.length) return '<div class="mx-g mx-g1" data-g="' + g.k + '"><a class="mx-gh" href="' + g.h + '"><span>' + esc(g.n) + '</span></a></div>';
      return '<div class="mx-g" data-g="' + g.k + '"><button type="button" class="mx-gh" aria-expanded="false"><span>' + esc(g.n) + '</span>' + CHEV + '</button><div class="mx-gl" hidden>' +
        g.l.map(function (r) { return '<a href="' + r[0] + '"' + (r[2] ? ' data-hxt="' + r[2] + '"' : '') + (r[3] ? ' data-hxc="' + r[3] + '"' : '') + '>' + esc(r[1]) + '</a>'; }).join('') + '</div></div>';
    }).join('');
    var th = H.dataset.theme === 'light';
    var foot = '<div class="mx-foot"><button class="btn btn-coral mx-book" data-book="consult">' + (ar ? 'احجز استشارة' : 'Book a consultation') + '</button>' +
      '<div class="mx-set"><button type="button" class="mx-lang" data-mxl="' + (ar ? 'en' : 'ar') + '" lang="' + (ar ? 'en' : 'ar') + '">' + (ar ? 'English' : 'العربية') + '</button>' +
      '<button type="button" class="mx-theme">' + (th ? (ar ? 'الوضع الداكن' : 'Dark mode') : (ar ? 'الوضع الفاتح' : 'Light mode')) + '</button></div></div>';
    if (!box) { box = D.createElement('div'); box.className = 'mx-nav'; var grid = nav.querySelector('.mn-grid'); if (grid) grid.after(box); else nav.appendChild(box); }
    box.dataset.sig = sig;
    box.innerHTML = '<div class="mx-groups">' + html + '</div>' + foot;
    markCur();
  }
  function markCur() {
    var nav = D.getElementById('mnav'); if (!nav) return; var pg = H.dataset.page || 'home', hs = location.hash || '#home';
    var MT = { service: 'treatments', clinic: 'treatments', packages: 'treatments', results: 'treatments', devices: 'treatments', product: 'prime', shop: 'prime', x: 'prime', original: 'prime', article: 'journal', jart: 'journal', 'faq-shop': 'journal', bmi: 'health', plan: 'health', expert: 'health', partners: 'about', contact: 'about', account: 'more', cart: 'more', shipping: 'more', returns: 'more' };
    var g = MT[pg] || pg;
    nav.querySelectorAll('.mx-g').forEach(function (x) { x.classList.toggle('cur', x.dataset.g === g); });
    nav.querySelectorAll('.mx-gl a').forEach(function (a) { a.classList.toggle('cur', a.getAttribute('href') === hs && !a.dataset.hxt); });
  }
  function openGroup(btn, force) {
    var g = btn.closest('.mx-g'), l = g.querySelector('.mx-gl'), op = force != null ? force : l.hidden;
    l.hidden = !op; btn.setAttribute('aria-expanded', String(op)); g.classList.toggle('open', op);
  }
  D.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return;
    var gh = t.closest('#mnav button.mx-gh');
    if (gh) { e.stopPropagation(); e.preventDefault(); var was = gh.getAttribute('aria-expanded') === 'true'; D.querySelectorAll('#mnav button.mx-gh[aria-expanded="true"]').forEach(function (b) { if (b !== gh) openGroup(b, false); }); openGroup(gh, !was); return; }
    var lb = t.closest('#mnav .mx-lang');
    if (lb) { e.stopPropagation(); var b = D.querySelector('#langSeg button[data-lang="' + lb.dataset.mxl + '"]'); if (b) b.click(); setTimeout(function () { buildMenu(); }, 80); return; }
    var tb = t.closest('#mnav .mx-theme');
    if (tb) { e.stopPropagation(); var x = D.getElementById('themeBtn'); if (x) x.click(); var box = D.querySelector('#mnav .mx-nav'); if (box) box.dataset.sig = ''; buildMenu(); return; }
  }, true);
  /* when the menu opens: build, open the current group */
  function onMenuOpen() {
    buildMenu(); var nav = D.getElementById('mnav'); if (!nav) return;
    var cur = nav.querySelector('.mx-g.cur button.mx-gh'); nav.querySelectorAll('#mnav button.mx-gh').forEach(function (b) { openGroup(b, b === cur); });
    var sc = nav.querySelector('.mx-nav'); if (sc) sc.scrollTop = 0;
  }

  /* ---------- 2) overlays: lock the page while open ---------- */
  function lockCheck() {
    if (!mob()) { H.classList.remove('mx-lock'); return; }
    var open = false;
    D.querySelectorAll('#mnav, .modal, .drawer, [role="dialog"]').forEach(function (o) {
      if (open) return; var cs = getComputedStyle(o); if (cs.display === 'none' || cs.visibility === 'hidden') return;
      if (o.classList.contains('open') || o.classList.contains('show') || o.getAttribute('aria-hidden') === 'false' || (o.id === 'modal' && cs.opacity !== '0' && cs.pointerEvents !== 'none')) { var r = o.getBoundingClientRect(); if (r.width > 0 && r.height > 0 && cs.position === 'fixed') open = true; }
    });
    H.classList.toggle('mx-lock', open);
  }
  var lockT = 0; function lockSoon() { clearTimeout(lockT); lockT = setTimeout(lockCheck, 60); }
  D.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('#burger')) setTimeout(function () { if (D.getElementById('mnav').classList.contains('open')) onMenuOpen(); }, 0);
    lockSoon(); setTimeout(lockCheck, 450);
  });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') lockSoon(); });
  addEventListener('hashchange', function () { lockSoon(); setTimeout(buildMenu, 120); });
  /* watch only the overlay roots' class/attributes (cheap), never the whole page */
  function watchOverlays() {
    var mo = new MutationObserver(lockSoon);
    D.querySelectorAll('#mnav, .modal, .drawer, .scrim').forEach(function (o) { if (o.dataset.mxw) return; o.dataset.mxw = '1'; mo.observe(o, { attributes: true, attributeFilter: ['class', 'hidden', 'aria-hidden', 'style'] }); });
  }

  /* ---------- 3) footer accordion: closed on load ---------- */
  function ftClosed() { if (!mob()) return; D.querySelectorAll('footer .fgrid2.plx-acc > .plx-open').forEach(function (c) { if (c.dataset.mxUser) return; c.classList.remove('plx-open'); var h = c.querySelector('h6'); if (h) h.setAttribute('aria-expanded', 'false'); }); }
  D.addEventListener('click', function (e) { var h = e.target.closest && e.target.closest('footer .fgrid2.plx-acc > div > h6'); if (h) h.parentElement.dataset.mxUser = '1'; }, true);

  /* ---------- 4) «Add» feedback ---------- */
  var toastT = 0;
  function toast(name) {
    var ar = isAr(), t = D.getElementById('mxToast');
    if (!t) { t = D.createElement('div'); t.id = 'mxToast'; t.className = 'mx-toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); D.body.appendChild(t); }
    t.classList.remove('mx-msg'); t.innerHTML = '<div class="mx-tt"><b>' + (ar ? 'أُضيف إلى السلة' : 'Added to basket') + '</b>' + (name ? '<span>' + esc(name) + '</span>' : '') + '</div><a href="#cart">' + (ar ? 'عرض السلة' : 'View basket') + '</a>';
    t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 2600);
    setTimeout(function () { D.querySelectorAll('#hCartN').forEach(function (b) { b.classList.remove('mx-bump'); void b.offsetWidth; b.classList.add('mx-bump'); }); }, 120);
  }
  /* the app's own short messages (booking done, codes…) use the same dark card above the bar on phones, for 3 s */
  function toastMsg(text) {
    var t = D.getElementById('mxToast');
    if (!t) { t = D.createElement('div'); t.id = 'mxToast'; t.className = 'mx-toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); D.body.appendChild(t); }
    t.innerHTML = '<div class="mx-tt"><b>' + esc(text) + '</b></div>'; t.classList.add('mx-msg');
    t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); t.classList.remove('mx-msg'); }, 4000);
  }
  (function () { var ap = D.getElementById('toast'); if (!ap) return; var last = '';
    new MutationObserver(function () { if (!mob() || !ap.classList.contains('show')) return; var tx = ap.textContent.trim(); if (!tx || /^✓/.test(tx) && D.getElementById('mxToast') && D.getElementById('mxToast').classList.contains('show')) return; last = tx; toastMsg(tx.replace(/^✓\s*/, '')); }).observe(ap, { attributes: true, attributeFilter: ['class'], childList: true, characterData: true, subtree: true }); })();

  /* capture phase: the card buttons stop the click from bubbling */
  D.addEventListener('click', function (e) {
    if (!mob()) return;
    var b = e.target.closest && e.target.closest('[data-shop], .ua-add, .pk-cart, #pdpAdd, #pdpAdd2, .sh-add, [data-cart-add]'); if (!b || b.closest('#cartList, #mxToast, #modal')) return;
    if (b.classList.contains('on') || b.getAttribute('aria-pressed') === 'true' || /✓|في السلة|أُضيف|added|in basket/i.test(b.textContent)) return; /* that tap removes the item */
    var card = b.closest('.plx-uc, .sh-card, .gcard, .pcard, .px-card, .pdp-sticky, .pdp-info, .pdp, article'), nm = '';
    if (card) { var n = card.querySelector('.sh-n, h1, h3, h4, b'); if (n) nm = n.textContent.trim().split('،')[0].split(',')[0].slice(0, 60); }
    setTimeout(function () { toast(nm); }, 80);
  }, true);

  /* ---------- 5) basket rows: picture and name open the item's page ---------- */
  D.addEventListener('click', function (e) {
    var t = e.target; if (!mob() || !t.closest || t.closest('button, a, input, select, output')) return;
    var row = t.closest('#cartList .crow'); if (!row || !t.closest('.crow-i, .crow-t')) return;
    var k = row.dataset.k || '', kind = row.dataset.kind, m = /^([a-z]+):(.+)$/.exec(k), h = '';
    if (kind === 't') h = '#t-' + k; else if (m) h = m[1] === 'p' ? '#p-' + m[2] : m[1] === 'k' ? '#packages' : '#x';
    if (h) location.hash = h;
  });

  /* ---------- 6a) current names on every width: «Rebody Prime / ريبودي برايم» is now «Rebody Shop / ريبودي شوب» (owner 13 Dec) ---------- */
  var RN = [[/Shop Prime/g, 'Shop now'], [/Rebody Prime/g, 'Rebody Shop'], [/تسوّ?ق برايم/g, 'تسوّق الآن'], [/(رـ*يـ*بـ*وـ*دـ*ي)\s+بـ*رـ*اـ*يـ*م/g, 'متجر ريبودي'], [/وأربع طرق للعناية بك/g, 'وثلاث طرق للعناية بك'], [/One brand, four ways/g, 'One brand, three ways'], [/كل علاج/g, 'كل خدمة'], [/،?\s*وتفاصيل الخصم تُعلن قريبًا\.?/g, '.'], [/\s*and discount details (?:are|will be) announced soon\.?/gi, '.'], [/interest-as a gift/gi, 'interest-free'], [/\s*\(سيُعلن لاحقًا\)/g, ''], [/\s*\(to be announced\)/gi, ''], [/علاج الشعر(?=\s*(?:$|\d|[·,،(]))/g, 'خدمات الشعر'], [/،?\s*تُعلن تفاصيله قريبًا/g, ''], [/بطاقات الهدايا، قريبًا/g, '']];
  var RN_T = /Prime|بـ*رـ*اـ*يـ*م|أربع طرق للعناية|four ways|كل علاج|قريبًا|announced soon|as a gift|interest-free|payments with no interest|سيُعلن لاحقًا|to be announced|علاج الشعر/;
  function rename(root) {
    var w = D.createTreeWalker(root || D.body, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return RN_T.test(n.nodeValue) && n.parentElement && !n.parentElement.closest('script,style,textarea,[contenteditable]') ? 1 : 2; } }), L = [];
    while (w.nextNode()) L.push(w.currentNode);
    L.forEach(function (n) { var v = n.nodeValue, o = v; RN.forEach(function (r) { v = v.replace(r[0], r[1]); }); if (v !== o) n.nodeValue = v; });
    D.querySelectorAll('[aria-label*="Prime"], [title*="Prime"], [alt*="Prime"]').forEach(function (e) { ['aria-label', 'title', 'alt'].forEach(function (a) { var v = e.getAttribute(a); if (v && /Rebody Prime/.test(v)) e.setAttribute(a, v.replace(/Rebody Prime/g, 'Rebody Shop')); }); });
  }
  /* ---------- 6b) home: no bare-body photos (owner 13 Dec) on the hero slide and the results row; clinic and device pictures instead ---------- */
  var BARE = /stock\/u-(31|32|36|40|42|47|48)\.webp|journey\/hb_measure|v11\/px-6461076|09-Laser-Hair-Removal\/|results\/(belly|body|arms|thighs|cellulite|men2_belly|red|white)_/;
  /* V18e (flicker loops): ONE rule for «photo not allowed» (bare body OR watermark/caption) shared by every photo writer (homeImgs, cardPics, wmSwap here,
     dedupImgs in plan-x). Before, each writer had its own list and picked photos the next one rejects → src ping-pong every frame. */
  var WM0 = /stock\/u-(19|24|72|82)\.webp|09-Laser-Hair-Removal\/laser-hair-removal-leg|journey\/hb_(consult|inbody)\.webp|rebody\/clinic\/(c[123]|p1[1-6]|v[234])\.webp/;
  var badImg = window.__rbBadImg = function (s) { s = String(s || ''); return BARE.test(s) || WM0.test(s); };
  /* a card photo chosen by cardPics (data-mxpic) is final: other writers leave it alone */
  var ownedImg = window.__rbOwnedImg = function (im) { var o = im.getAttribute('data-mxpic'); return !!o && o === im.getAttribute('src'); };
  var POOL_BODY = ['assets/media/v11/px-7659869-800.webp', 'assets/media/stock/u-74.webp', 'assets/media/stock/u-70.webp', 'assets/media/rebody/journey/hb_inbody.webp', 'assets/media/stock/u-72.webp', 'assets/media/stock/u-82.webp', 'assets/media/v11/px-7578797-800.webp', 'assets/media/rebody/journey/hb_welcome.webp'];
  var POOL_LASER = ['assets/media/v11/px-6529111-800.webp', 'assets/media/rebody/images/05-IPL/facial-light-treatment-800.webp', 'assets/media/stock/u-24.webp', 'assets/media/stock/u-21.webp'];
  function homeImgs() {
    /* the results gallery: a body before/after cannot be swapped for another photo, so those cards are hidden */
    D.querySelectorAll('#resTabs > *').forEach(function (b) { if (/^(الجسم|السيلوليت|Body|Cellulite)/i.test(b.textContent.trim())) b.style.setProperty('display', 'none', 'important'); });
    D.querySelectorAll('#resGrid > *').forEach(function (c) { var im = c.querySelector('img'); if (im && BARE.test(im.getAttribute('src') || '')) c.classList.add('mx-bare'); });
    D.querySelectorAll('img').forEach(function (im) {
      var src = im.getAttribute('src') || ''; if (!BARE.test(src) || im.closest('#resGrid')) return;
      var row = im.closest('.hr-in, .sh-row, #offers, #cats, .htrack, .pks, .xo-grid, .hs-stack, .hs-rail, .mrow, .reel2, .rtrack, .px-grid, .mn-cats') || im.parentElement;
      var used = {}; row.querySelectorAll('img').forEach(function (o) { used[o.getAttribute('src')] = 1; });
      var pool = (/Laser/.test(src) ? POOL_LASER.concat(POOL_BODY) : POOL_BODY).filter(function (x) { return !badImg(x); }), to = pool.filter(function (x) { return !used[x]; })[0] || pool[0];
      im.removeAttribute('srcset'); im.removeAttribute('sizes'); im.setAttribute('src', to); if (im.alt) im.alt = ''; if (im.style.objectFit !== 'cover') im.style.objectFit = 'cover';
      var hc = im.closest('.hr-c'); if (hc) hc.classList.add('mx-sw');
      var pic = im.closest('picture'); if (pic) pic.querySelectorAll('source').forEach(function (so) { so.remove(); });
    });
    /* no repeated photo inside one row (packshots excepted) */
    D.querySelectorAll('.xo-grid, .hr-in, .sh-row, #offers, .pks').forEach(function (r) { var seen = {}, all = {};
      r.querySelectorAll('img').forEach(function (o) { all[o.getAttribute('src')] = 1; });
      [].forEach.call(r.children, function (c) { var im = c.querySelector('img'); if (!im) return; var sr = im.getAttribute('src') || ''; if (/products\//.test(sr)) return;
        if (seen[sr] && !ownedImg(im)) { var to = POOL_BODY.filter(function (x) { return !all[x] && !badImg(x); })[0]; if (to) { all[to] = 1; im.removeAttribute('srcset'); im.removeAttribute('sizes'); im.setAttribute('src', to); } } seen[im.getAttribute('src')] = 1; }); });
  }
  /* home hero: the body-device slides show the device itself (owner 13 Dec), never a body */
  var HDEV = [[/Cristal/i, 'assets/devx/cristal.webp'], [/Venus/i, 'assets/devx/venus.webp']];
  function heroDev() {
    var th = [].slice.call(D.querySelectorAll('.hero .hs-th')), sl = [].slice.call(D.querySelectorAll('.hero .hs-s'));
    th.forEach(function (b, i) { var lab = b.getAttribute('aria-label') || '', hit = HDEV.filter(function (h) { return h[0].test(lab); })[0]; if (!hit) return;
      [b.querySelector('img'), sl[i] && sl[i].querySelector('.hs-img img')].forEach(function (im) { if (!im || im.getAttribute('src') === hit[1]) return; im.removeAttribute('srcset'); im.removeAttribute('sizes'); im.setAttribute('src', hit[1]); im.alt = ''; im.classList.add('mx-dev'); }); });
  }
  /* category cards: every category shows a photo of its own service (owner 13 Dec) */
  var CATIMG = { skin: 'assets/media/rebody/images/08-HydraFacial/hydrofacial-session-800.webp', laser: 'assets/devx/photos/gentlemax-a.webp', body: 'assets/devx/photos/emsculpt-a.webp', intimate: 'assets/media/stock/u-70.webp' };
  function catImgs() {
    D.querySelectorAll('#cats .ccard[data-cat]').forEach(function (c) { var to = CATIMG[c.dataset.cat], im = c.querySelector('.gc-img img'); if (!to || !im || im.getAttribute('src') === to) return;
      im.removeAttribute('srcset'); im.removeAttribute('sizes'); im.setAttribute('src', to); im.alt = ''; if (/devx\//.test(to)) im.classList.add('mx-devimg'); });
  }
  /* ---------- 6d) a lone last pill or card in a 2-column grid spans the row (hidden items do not count) ---------- */
  function spanFix() {
    if (!mob()) return;
    D.querySelectorAll('#ck .ck-pay').forEach(function (g) { var v = [].filter.call(g.children, function (c) { c.classList.remove('mx-span'); return c.getClientRects().length > 0; }); if (v.length % 2) v[v.length - 1].classList.add('mx-span'); });
  }
  /* ---------- 6k) card meta «1 / 3 to 4 mo» reads «1 session · every 3–4 months» ---------- */
  function metaFix() {
    D.querySelectorAll('.gc-cnt').forEach(function (e) { var t = e.textContent, v = t.replace(/\btreatments\b/, 'services').replace(/\btreatment\b/, 'service'); if (v !== t) e.textContent = v; });
    D.querySelectorAll('.facts2 > span, .sv-facts b').forEach(function (e) { if (e.children.length) return; var t = e.textContent.trim(), v = t, m;
      if ((m = /^(\d+)\s*\/\s*(\d+)\s*(?:to|–|-)\s*(\d+)\s*mo$/i.exec(t))) v = m[1] + (m[1] === '1' ? ' session' : ' sessions') + ' · every ' + m[2] + '–' + m[3] + ' months';
      else if ((m = /^(\d+)\s*·\s*(كل .+)$/.exec(t))) v = (m[1] === '1' ? 'جلسة واحدة' : m[1] === '2' ? 'جلستان' : m[1] + ' جلسات') + ' · ' + m[2];
      if (v !== t) e.textContent = v; });
  }

  /* ---------- 6l) no dead ends (rule 44): booking links get a real target, «coming soon» placeholders go, the account page gets its h1 ---------- */
  function deadEnds() {
    var ar = isAr();
    D.querySelectorAll('#modal .bk-h, #bkStep .bk-h').forEach(function (e) { if (e.children.length) return; var t = e.textContent, v = t.replace(/^\s*\d+\.\s*/, ''); if (v !== t) e.textContent = v; });
    D.querySelectorAll('.acard .gc-top .lab').forEach(function (e) { if (e.children.length) return; var t = e.textContent, v = t.replace(/^\s*\d+\s*·\s*/, ''); if (v !== t) e.textContent = v; });
    D.querySelectorAll('#pks > .pcard > .tag, .pcard > .tag').forEach(function (e) { if (e.children.length) return; var t = e.textContent.trim(), v = /^(اختيارنا|الأكثر اختيارًا)$/.test(t) ? 'الأكثر اختيارًا' : /^(Our pick|Most chosen|Most popular)$/i.test(t) ? 'Most chosen' : t; if (v !== t) e.textContent = v; });
    D.querySelectorAll('#acct .pp-order-h b').forEach(function (b) { if (b.children.length) return; var t = b.textContent, v = t.split(/[،,]/)[0].trim(); if (v && v !== t) b.textContent = v; });
    /* loyalty points are for later (owner): no tab, no menu link */
    D.querySelectorAll('[data-hxt="points"], [data-hxdt="points"], #acct .pp-nav > button').forEach(function (b) { if (b.matches('[data-hxt="points"], [data-hxdt="points"]') || /نقاط ريبودي|Rebody points/i.test(b.textContent)) b.style.setProperty('display', 'none', 'important'); });
    D.querySelectorAll('#mnav .mx-gl a, footer a').forEach(function (a) { if (/نقاط ريبودي|Rebody points/i.test(a.textContent)) (a.closest('li') || a).style.setProperty('display', 'none', 'important'); });
    D.querySelectorAll('a.plx-bk[href="#"], a[data-xbk][href="#"], a.plx-bk:not([href])').forEach(function (a) { a.setAttribute('href', '#contact'); a.setAttribute('role', 'button'); });
    var ad = D.getElementById('fAddr'); if (ad) { if (/قريب|to be confirmed/i.test(ad.textContent)) ad.style.setProperty('display', 'none', 'important'); else ad.style.removeProperty('display'); }
    D.querySelectorAll('main .btn, main span, main li').forEach(function (e) { if (e.children.length || !/^(بطاقات الهدايا، قريبًا|Gift cards, coming soon|Gift cards — coming soon)$/i.test(e.textContent.trim())) return; e.style.setProperty('display', 'none', 'important'); });
    var ac = D.getElementById('acct') || D.querySelector('#account, section#account');
    var sec = ac && (ac.closest('section') || ac);
    if (sec && !sec.querySelector('h1.mx-h1')) { var h = D.createElement('h1'); h.className = 'mx-h1'; sec.insertBefore(h, sec.firstChild); }
    var hh = sec && sec.querySelector('h1.mx-h1'); if (hh) { var t = ar ? 'حسابي' : 'My account'; if (hh.textContent !== t) hh.textContent = t; }
  }

  /* ---------- 6m) technologies page on phones: a real device photo above the title, title size that fits ---------- */
  function ptHero() { var h = D.querySelector('.pt-hero'); if (!h) return; var f = h.querySelector(':scope > .mx-pth');
    if (!mob()) { if (f) f.remove(); return; } if (!f) { f = D.createElement('div'); f.className = 'mx-pth'; f.innerHTML = '<img src="assets/media/rebody/images/12-Service-Cards/aesthetic-consultation-800.webp" alt="" loading="eager">'; h.insertBefore(f, h.firstChild); } }
  function dxHero() {
    var h = D.querySelector('.dxs-hero'); if (!h) return;
    if (!mob()) { var o = h.querySelector('.mx-dxph'); if (o) o.remove(); return; }
    if (!h.querySelector('.mx-dxph')) { var f = D.createElement('div'); f.className = 'mx-dxph'; f.innerHTML = '<img src="assets/devx/photos/gentlemax-a.webp" alt="" loading="eager">'; var hin = h.querySelector('.dxs-hero-in'); h.insertBefore(f, hin || h.firstChild); }
    var t = h.querySelector('.dxs-h1'); if (t) { t.style.setProperty('font-size', 'clamp(22px, 0.9rem + 2.6vw, 28px)', 'important');
      if (!t.dataset.mxw) { t.dataset.mxw = '1'; new MutationObserver(function () { if (mob() && !/clamp/.test(t.style.fontSize)) t.style.setProperty('font-size', 'clamp(22px, 0.9rem + 2.6vw, 28px)', 'important'); }).observe(t, { attributes: true, attributeFilter: ['style'] }); } }
  }

  /* device tiles: the real device photo where we have one (same files as the device pages) */
  var DXP = [[/CRISTAL/i, 'cristal-w'], [/CoolSculpting/i, 'coolsculpt-1'], [/Emsculpt/i, 'emsculpt'], [/EMTONE/i, 'emtone'], [/Venus/i, 'venus-w'], [/Ulthera/i, 'ulthera-1-w'], [/Morpheus/i, 'morpheus'], [/GentleMax/i, 'gentlemax-w'], [/Lumecca/i, 'lumecca-w'], [/HydraFacial/i, 'hydra-w'], [/BodyTite/i, 'bodytite'], [/InBody/i, 'inbody'], [/CO2/i, '../../media/stock/u-12', 'cover'], [/LED/i, '../../media/stock/u-24', 'cover'], [/VASER/i, '../../media/stock/u-62', 'cover']];
  /* keyed by the tile's data-id so Arabic names match too (V18b: AR tiles were empty, the sprite dev-thumbs.webp is not in the build) */
  var DXID = { cristal: DXP[0], coolsculpt: DXP[1], emsculpt: DXP[2], emtone: DXP[3], venus: DXP[4], ulthera: DXP[5], morpheus: DXP[6], gentlemax: DXP[7], lumecca: DXP[8], hydra: DXP[9], bodytite: DXP[10], inbody: DXP[11], co2: DXP[12], led: DXP[13], vaser: DXP[14] };
  function dxTiles() {
    D.querySelectorAll('.hj-dt').forEach(function (t) { var n = (t.querySelector('.hj-dt-tx b') || {}).textContent || '', ph = t.querySelector('.hj-dt-ph'); if (!ph || (ph.dataset.mxp && /devx\/photos|stock/.test(ph.style.backgroundImage))) return;
      var id = t.dataset.id || '', hit = DXID[id] || DXP.filter(function (d) { return d[0].test(n); })[0]; if (!hit) return; ph.dataset.mxp = '1'; ph.classList.add(hit[2] ? 'mx-dxc' : 'mx-dxp');
      ph.style.setProperty('background-image', 'url(assets/devx/photos/' + hit[1] + '.webp)', 'important'); });
  }

  /* ---------- 6i) one kashida word in every page-banner title (same legal rules as plan-x bnKash: never before alef / hamza, never inside ال / لل, never after a non-joining letter) ---------- */
  var KJ_NJ = 'اأإآٱدذرزوؤةىءـ', KJ_AL = 'اأإآٱ';
  function kjPos(w) { var ks = []; for (var k = 0; k < w.length - 1; k++) { var a = w[k], b = w[k + 1]; if (!/[ء-ي]/.test(a) || !/[ء-ي]/.test(b) || a === 'ـ' || b === 'ـ') continue; if (KJ_NJ.indexOf(a) >= 0 || KJ_AL.indexOf(b) >= 0 || b === 'ء') continue; if (/^(ال|لل)/.test(w) && k <= 1) continue; if (/^[وبفك]ال/.test(w) && k <= 2) continue; ks.push(k); } return ks.length ? ks[Math.floor((ks.length - 1) / 2)] : -1; }
  function bnKash2() {
    var ar = isAr();
    D.querySelectorAll('main .sx-hero h1, main .hx2-hero h1, main .pm-hero h1, main .xo-top h1, main .pt-hero h1, main .ac-art-in > h2').forEach(function (el) {
      if (el.children.length) return; var cur = el.textContent, orig = el.dataset.mxKo;
      if (orig && cur.replace(/ـ/g, '') !== orig.replace(/ـ/g, '')) { orig = ''; delete el.dataset.mxKo; }
      if (!ar) { if (orig && cur !== orig) el.textContent = orig; return; }
      var base = orig || cur; if (!/[ء-ي]/.test(base) || /ـ/.test(base)) return;
      var words = base.split(' '), wi = -1, best = 0; words.forEach(function (w, i) { var L = w.replace(/[^ء-ي]/g, '').length; if (L >= 4 && L >= best && kjPos(w) >= 0) { best = L; wi = i; } });
      if (wi < 0) return; var w = words[wi], k = kjPos(w); words[wi] = w.slice(0, k + 1) + 'ـــ' + w.slice(k + 1);
      var v = words.join(' '); if (el.dataset.mxKo !== base) el.dataset.mxKo = base; if (cur !== v) el.textContent = v; });
  }

  /* ---------- 6f) footer: currency note in the page language with the riyal sign; copyright and links on two tidy lines ---------- */
  function ftNotes() {
    var ar = isAr();
    /* V18b: prices are in riyal, so the «converted at £1 ≈ … / you pay in pounds» note is removed (footer + basket), both languages */
    D.querySelectorAll('.sar-note').forEach(function (n) { if (n.style.getPropertyValue('display') !== 'none') { n.style.setProperty('display', 'none', 'important'); n.setAttribute('aria-hidden', 'true'); } });
    /* V18b: the clinic address is the Saudi one */
    var adr = D.getElementById('fAddr'), adT = ar ? 'الأحساء، طريق الملك عبدالله، بجوار لولو' : 'Al-Ahsa, King Abdullah Road, next to LuLu';
    if (adr) { var adN = [].filter.call(adr.childNodes, function (x) { return x.nodeType === 3 && x.nodeValue.trim(); })[0];
      if (adN) { if (adN.nodeValue.trim() !== adT) adN.nodeValue = adT; } else if (!adr.children.length && adr.textContent !== adT) adr.textContent = adT; }
    D.querySelectorAll('footer .plx-ftc ul, footer .fgrid2 > div ul').forEach(function (ul) { var seen = {}; [].slice.call(ul.querySelectorAll(':scope > li')).forEach(function (li) { var a = li.querySelector('a'); if (!a) return; var k = a.getAttribute('href') + '|' + (a.getAttribute('data-hxt') || '') + '|' + (a.getAttribute('data-hxc') || ''); if (seen[k]) li.style.setProperty('display', 'none', 'important'); else seen[k] = 1; }); });
    /* links that live in «المزيد / More» are not repeated in the other footer groups (same order as the side menu) */
    var more = [].filter.call(D.querySelectorAll('footer .plx-ftc'), function (c) { var h = c.querySelector('h6'); return h && /^(المزيد|More)$/.test(h.textContent.trim()); })[0];
    if (more) { more.classList.add('mx-more'); var g2 = more.parentElement; if (g2 && g2.classList.contains('fgrid2')) { /* V18e: «المزيد» sits right before the phone contact block (ftMob keeps .mx-ftct last) — before, both wanted to be last and swapped places every run */ var fct = g2.querySelector(':scope > .mx-ftct'); if (fct ? more.nextElementSibling !== fct : g2.lastElementChild !== more) g2.insertBefore(more, fct || null); } more.querySelectorAll('li').forEach(function (li) { var a = li.querySelector('a'); if (a && a.getAttribute('href') === '#health') li.style.setProperty('display', 'none', 'important'); }); var mh = {}; more.querySelectorAll('a').forEach(function (a) { mh[a.getAttribute('href')] = 1; });
      D.querySelectorAll('footer .plx-ftc, footer .fgrid2 > div').forEach(function (c) { if (c === more) return; c.querySelectorAll('li').forEach(function (li) { var a = li.querySelector('a'); if (a && mh[a.getAttribute('href')] && !a.closest('.mx-keep')) li.style.setProperty('display', 'none', 'important'); }); }); }
    var FIC = { '🚚': '<path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7"/><circle cx="7" cy="17" r="1.6"/><circle cx="17" cy="17" r="1.6"/>', '↩': '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>', '✓': '<path d="m5 12.5 4.5 4.5L19 7.5"/>' };
    D.querySelectorAll('footer .plx-ftx li > i:not(.mx-ic)').forEach(function (i) { var k = i.textContent.trim(); if (!FIC[k]) return; i.classList.add('mx-ic'); i.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + FIC[k] + '</svg>'; });
    var co = D.getElementById('fCo'); if (co) { if (!co.dataset.mxo) co.dataset.mxo = co.textContent; var ct = ar ? 'ريبودي · الأحساء، المملكة العربية السعودية' : 'Rebody · Al-Ahsa, Saudi Arabia'; if (co.textContent !== ct) co.textContent = ct; }
    var yr = D.getElementById('yr'), sp = yr && yr.parentElement; if (!sp) return;
    var lk = D.querySelector('footer .mx-legal2');
    if (!lk) { lk = D.createElement('span'); lk.className = 'mx-legal2'; sp.after(lk); }
    var ids = ['ft_privacy', 'ft_cookies', 'ft_terms'], found = ids.map(function (k) { return D.querySelector('footer [data-i="' + k + '"]'); });
    if (found.every(Boolean) && found[0].parentElement !== lk) { lk.textContent = ''; found.forEach(function (e, i) { if (i) lk.appendChild(D.createTextNode(' · ')); lk.appendChild(e); });
      [].slice.call(sp.childNodes).forEach(function (c) { if (c.nodeType === 3 && /^\s*·\s*$/.test(c.nodeValue) && !(c.nextSibling && c.nextSibling.getAttribute && c.nextSibling.getAttribute('data-i') === 'rights')) c.remove(); }); }
    [].slice.call(sp.childNodes).forEach(function (c) { if (c.nodeType === 3 && /·\s*$/.test(c.nodeValue) && !c.nextSibling) c.nodeValue = c.nodeValue.replace(/\s*·\s*$/, ''); });
  }

  /* ---------- 6g) home trust items: one line, the type shrinks until it fits (owner 13 Dec) ---------- */
  var FX_EN = { hx_f1: 'CQC in progress', hx_f2: 'Natural results', util_book: 'Same-week slots' };
  function factsFit() {
    var f = D.querySelector('.hero.hx .hx-facts'); if (!f || !f.getClientRects().length) return;
    if (!isAr()) f.querySelectorAll('[data-i]').forEach(function (b) { var t = FX_EN[b.getAttribute('data-i')]; if (t && b.textContent !== t) b.textContent = t; });
    var kids = [].slice.call(f.children), fs = 13; f.style.removeProperty('gap'); kids.forEach(function (k) { k.style.setProperty('font-size', fs + 'px', 'important'); });
    while (f.scrollWidth > f.clientWidth + 1 && fs > 8.5) { fs -= 0.5; if (fs <= 11) f.style.setProperty('gap', '6px', 'important'); kids.forEach(function (k) { k.style.setProperty('font-size', fs + 'px', 'important'); }); }
  }

  /* ---------- 6h) kashida paragraphs (.hj-eq) never under 13px on phones: they wrap instead ---------- */
  var eqMO = new MutationObserver(function (ms) { ms.forEach(function (m) { var e = m.target, f = parseFloat(e.style.fontSize); if (mob() && f && f < 13) e.style.setProperty('font-size', '13px', 'important'); }); });
  function eqFloor() { if (!mob()) return; D.querySelectorAll('.hj-eq').forEach(function (e) { var f = parseFloat(e.style.fontSize); if (f && f < 13) e.style.setProperty('font-size', '13px', 'important');
    if (!e.dataset.mxeq) { e.dataset.mxeq = '1'; eqMO.observe(e, { attributes: true, attributeFilter: ['style'] }); } }); }

  /* ---------- 6j) quick-view sheet: the name before the comma, on one line, the type shrinks to fit (no «…») ---------- */
  function qvName() {
    D.querySelectorAll('#plxDv .pk2-ov h2').forEach(function (h) { if (!h.getClientRects().length) return; var t = h.textContent, v = t.split(/[،,]/)[0].trim(); if (v && v !== t) h.textContent = v;
      var fs = 22; h.style.setProperty('font-size', fs + 'px', 'important'); while (h.scrollWidth > h.clientWidth + 1 && fs > 15) { fs -= 1; h.style.setProperty('font-size', fs + 'px', 'important'); }
      h.style.setProperty('white-space', h.scrollWidth > h.clientWidth + 1 ? 'normal' : 'nowrap', 'important'); });
  }

  D.addEventListener('click', function (e) { if (!mob() || !e.target.closest || !e.target.closest('.ua-det, .pk-det, .xo-det, [data-pkd]')) return; [250, 700, 1400].forEach(function (ms) { setTimeout(function () { try { qvName(); } catch (x) {} }, ms); }); }, true);

  /* product page title: the part before the comma, at the site H1 size, shrunk only if it would not fit one line */
  function pdpTitle() {
    D.querySelectorAll('.pdp-info > h1').forEach(function (h) { if (!h.getClientRects().length) return; var t = h.textContent, v = t.split(/[،,]/)[0].trim(); if (v && v !== t) h.textContent = v;
      var max = mob() ? 30 : 40, fs = max; h.style.setProperty('font-size', fs + 'px', 'important');
      while (h.scrollWidth > h.clientWidth + 1 && fs > 18) { fs -= 1; h.style.setProperty('font-size', fs + 'px', 'important'); }
      if (h.scrollWidth > h.clientWidth + 1) h.style.setProperty('white-space', 'normal', 'important'); else h.style.removeProperty('white-space'); });
  }

  /* ---------- 6e) stacked rails: show 4 + «عرض المزيد» (owner 13 Dec) ---------- */
  var RAILS = 'main .hr-in, main #offers, main .sv-prices, main .sh-row, main #pxGrid, main #xGrid, main .xo-grid, main #pmGrid, main #cats, main .vids, main .mrow, main .pdp-rel, main .plx-goals > div, main .qg > div:not(.qg-h)';
  function railMore() {
    var ar = isAr();
    D.querySelectorAll(RAILS).forEach(function (r) {
      if (!r.getClientRects().length) return;
      var kids = [].filter.call(r.children, function (c) { return !c.hidden && getComputedStyle(c).display !== 'none' || c.classList.contains('mx-hide'); });
      /* show 4 (2×2), each «عرض المزيد» adds 4 more; at the end «عرض أقل» goes back to 4 */
      var step = 10, shown = +(r.dataset.mxShow || step), nb = r.nextElementSibling, btn = nb && nb.classList.contains('mx-morebtn') ? nb : null;
      kids.forEach(function (c, i) { var h = i >= shown; if (c.classList.contains('mx-hide') !== h) c.classList.toggle('mx-hide', h); });
      if (kids.length <= step) { if (btn) btn.remove(); return; }
      if (!btn) { btn = D.createElement('button'); btn.type = 'button'; btn.className = 'mx-morebtn'; r.after(btn);
        btn.addEventListener('click', function () { var st = 10, n = +(r.dataset.mxShow || st), all = [].filter.call(r.children, function (c) { return !c.hidden; }).length;
          if (n >= all) { r.dataset.mxShow = st; railMore(); r.scrollIntoView({ block: 'start' }); } else { r.dataset.mxShow = n + st; railMore(); } }); }
      var end = shown >= kids.length, t = end ? (ar ? 'عرض أقل' : 'Show less') : (ar ? 'عرض المزيد' : 'Show more'); if (btn.textContent !== t) btn.textContent = t;
      btn.setAttribute('aria-expanded', String(end));
    });
  }
  function railOff() { D.querySelectorAll('.mx-hide').forEach(function (c) { c.classList.remove('mx-hide'); }); D.querySelectorAll('.mx-morebtn').forEach(function (b) { b.remove(); }); }

  /* ---------- 6c) partnership models on phones: details fold behind one button ---------- */
  function ptModels() {
    var ar = isAr();
    D.querySelectorAll('.pt-mx .pt-mm').forEach(function (c) { var mt = c.querySelector('.pt-mt'), mc = c.querySelector('.pt-mc'); if (!mt || !mc) return; var b = c.querySelector('.mx-more'), t = c.classList.contains('mx-open') ? (ar ? 'إخفاء التفاصيل' : 'Hide details') : (ar ? 'التفاصيل' : 'Details');
      if (!b) { b = D.createElement('button'); b.type = 'button'; b.className = 'mx-more'; mc.before(b); b.addEventListener('click', function () { c.classList.toggle('mx-open'); b.setAttribute('aria-expanded', String(c.classList.contains('mx-open'))); ptModels(); }); b.setAttribute('aria-expanded', 'false'); }
      if (b.textContent !== t) b.textContent = t; });
  }

  /* ---------- 6o) V18b: device 360° box never empty. haji-v1 hides the photo and draws frames on a canvas from the tt-pack files;
     until the canvas has really painted (or if the pack is missing) the photo stays visible. Slow timer, capped, every width. ---------- */
  function ttPainted(cv) { try { var d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; for (var i = 3; i < d.length; i += 1601 * 4) if (d[i] > 0) return true; } catch (e) {} return false; }
  function ttFallback() {
    D.querySelectorAll('.dxs-rot').forEach(function (r) { var cv = r.querySelector('canvas.hj-ttcv'), im = r.querySelector('img.dxs-a'); if (!cv || !im || r.dataset.mxtt === 'p') return;
      if (ttPainted(cv)) { r.dataset.mxtt = 'p'; im.style.setProperty('display', 'none'); cv.style.removeProperty('display'); return; }
      if (r.dataset.mxtt !== 'w') { r.dataset.mxtt = 'w'; im.loading = 'eager'; }
      if (im.style.getPropertyValue('display') !== 'block') im.style.setProperty('display', 'block', 'important');
      if (cv.style.getPropertyValue('display') !== 'none') cv.style.setProperty('display', 'none', 'important'); });
  }
  var ttN = 0; function ttLoop() { ttN = 0; clearInterval(ttLoop.i); ttLoop.i = setInterval(function () { if (++ttN > 20 || !D.querySelector('.dxs-rot[data-mxtt="w"], .dxs-rot:not([data-mxtt])')) { clearInterval(ttLoop.i); return; } ttFallback(); }, 1500); }
  addEventListener('hashchange', function () { setTimeout(function () { ttFallback(); ttLoop(); }, 300); });
  /* V18e (owner, iPhone): device viewer. Horizontal drag turns the device (devices-scroll pointer handlers; CSS touch-action: pan-y keeps vertical page scroll),
     the smooth-scroll library leaves touches on the viewer alone (data-lenis-prevent-touch), and a TAP pauses / resumes the automatic turn. */
  (function () { var t0 = null;
    function mark() { D.querySelectorAll('#dxs .dxs-stage:not([data-lenis-prevent-touch])').forEach(function (st) { st.setAttribute('data-lenis-prevent-touch', ''); }); }
    D.addEventListener('pointerdown', function (e) { var st = e.target.closest && e.target.closest('#dxs .dxs-stage'); t0 = st ? { st: st, x: e.clientX, y: e.clientY, t: Date.now() } : null; mark(); }, true);
    D.addEventListener('pointerup', function (e) { var g = t0; t0 = null; if (!g || Math.abs(e.clientX - g.x) > 8 || Math.abs(e.clientY - g.y) > 8 || Date.now() - g.t > 350) {
        if (g) { var s0 = g.st.closest('.dxs-scene'); if (s0 && s0._mxPause) setTimeout(function () { s0._hold = 1; }, 1600); } return; }
      var sc = g.st.closest('.dxs-scene'); if (!sc || !sc.classList.contains('dxs-solo')) return;
      sc._mxPause = !sc._mxPause; g.st.classList.toggle('mx-paused', !!sc._mxPause);
      setTimeout(function () { sc._hold = sc._mxPause ? 1 : 0; }, 1600); sc._hold = sc._mxPause ? 1 : 0; });
    addEventListener('hashchange', function () { setTimeout(mark, 600); }); setTimeout(mark, 1200); })();
  setTimeout(function () { ttFallback(); ttLoop(); }, 600);

  /* ---------- 6p) V18b: package cards show the struck old price next to the price (from the card's own data: .pk-val s or haji's .hj-pko s).
     .pp itself is never changed (haji-v1 signs it); it is wrapped in a row with a struck copy. «وفّر / خصم» badges stay. ---------- */
  function pkWas() {
    D.querySelectorAll('#pks > .pcard, main .hr-cards > .pcard').forEach(function (c) { var pp = c.querySelector('.pp'); if (!pp) return;
      var src = c.querySelector('.pk-val s, .hj-pko s'), v = src ? src.textContent.trim() : '', row = pp.parentElement.classList.contains('mx-pprow') ? pp.parentElement : null;
      if (!v && !c.closest('#pks')) { var nm = (c.querySelector('h3') || {}).textContent, twin = [].filter.call(D.querySelectorAll('#pks > .pcard'), function (k) { return (k.querySelector('h3') || {}).textContent === nm; })[0], ts = twin && twin.querySelector('.mx-was, .pk-val s, .hj-pko s'); if (ts) v = ts.textContent.trim(); }
      if (!row) { row = D.createElement('div'); row.className = 'mx-pprow'; pp.before(row); row.appendChild(pp); }
      if (!v) { var w0 = row.querySelector('.mx-was'); if (w0) w0.remove(); return; }
      var w = row.querySelector('.mx-was'); if (!w) { w = D.createElement('s'); w.className = 'mx-was'; row.appendChild(w); }
      if (w.textContent !== v) w.textContent = v;
      var lab = isAr() ? 'السعر السابق ' : 'Was '; if (w.getAttribute('aria-label') !== lab + v) w.setAttribute('aria-label', lab + v);
      /* haji packages: «خصم X%» goes on the picture; «وفّر» = old − price, both from the card's own data (nothing invented) */
      var off = c.querySelector('.hj-pko b'), im = c.querySelector('.gc-img');
      if (off && im) { var bd = im.querySelector('.mx-pkoff'); if (!bd) { bd = D.createElement('em'); bd.className = 'mx-pkoff'; im.appendChild(bd); } if (bd.dataset.mxsrc !== off.textContent) { bd.dataset.mxsrc = off.textContent; bd.textContent = off.textContent; } /* V18d: compare with the source we copied, so a script that re-formats the badge never starts a write loop */
        var cr = c.getBoundingClientRect(), ir = im.getBoundingClientRect(), rtl = getComputedStyle(c).direction === 'rtl', ofs = Math.max(10, Math.round(rtl ? cr.left - ir.left : ir.right - cr.right) + 10) + 'px';
        if (cr.width && !c.closest('.hr-cards') && bd.style.getPropertyValue('inset-inline-end') !== ofs) { bd.style.removeProperty('left'); bd.style.removeProperty('right'); bd.style.setProperty('inset-inline-end', ofs, 'important'); } }
      var meta = c.querySelector('.pk-meta');
      if (meta && !meta.querySelector('.pk-save')) { var num = function (x) { return parseFloat(String(x).replace(/[^\d.]/g, '')) || 0; }, ptx = pp.textContent, pn = (ptx.match(/[\d.,]*\d/) || [''])[0], sv = num(v) - num(pn);
        if (sv > 0 && pn) { var sp = meta.querySelector('.mx-save') || meta.appendChild(D.createElement('span')); sp.className = 'pk-save mx-save'; var st = (isAr() ? 'وفّر ' : 'Save ') + ptx.replace(pn, new Intl.NumberFormat('en-US').format(sv)).trim(); if (sp.textContent !== st) sp.textContent = st; } } });
  }

  /* ---------- 6r) V18b-2: device detail: no stray « · » between the hidden maker names; service chip without a count ---------- */
  /* guarantee band: its loop video shows a bare abdomen (rule 45) → stopped and hidden; the band's clinic photo shows instead */
  function gbFix() { D.querySelectorAll('#guarantee video').forEach(function (v) { if (v.dataset.mxoff) return; v.dataset.mxoff = '1'; try { v.pause(); } catch (e) {} v.removeAttribute('autoplay'); v.removeAttribute('src'); v.removeAttribute('poster'); try { v.load(); } catch (e) {} v.style.setProperty('display', 'none', 'important'); }); }
  /* package monthly line: «شهريًا» said once (the phrase and the suffix both carried it) */
  function moFix() { D.querySelectorAll('#pks .pcard > .mo:not(.hj-pko), .pkv .mo').forEach(function (m) { [].forEach.call(m.childNodes, function (n) { if (n.nodeType === 3 && /ادفع شهريًا بدءًا/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace('ادفع شهريًا بدءًا', 'ادفع بدءًا'); }); }); }
  /* account order card: product name = the part before the comma, on ONE line, scaled to fit (13px floor) */
  function orderFit() { D.querySelectorAll('#acct .pp-order-h b').forEach(function (b) { var t = b.textContent, c = t.split(/[,،]/)[0].trim(); if (c && c !== t) b.textContent = c;
    if (!b.clientWidth) return; b.style.removeProperty('font-size'); var fs = parseFloat(getComputedStyle(b).fontSize), need = b.scrollWidth, have = b.clientWidth;
    if (need > have + 1) b.style.setProperty('font-size', Math.max(13, Math.floor(fs * have / need * 10) / 10) + 'px', 'important'); }); }
  /* QA minors (V18b batch): no dead href="#" on booking links (their handlers preventDefault, so this is only the no-JS fallback);
     AR file-number chip in Arabic; booking step title without a number (rule 43) */
  function qaFix() { var ar = isAr();
    D.querySelectorAll('a[href="#"][data-book], a[href="#"][data-xbk]').forEach(function (a) { a.setAttribute('href', '#contact'); });
    D.querySelectorAll('#acct .pp-pill[dir="ltr"]').forEach(function (p) { var m = p.textContent.match(/^(?:ID|رقم الملف)\s+(RB-\d+)$/); if (!m) return; if (ar) { if (p.dataset.mxid !== 'ar') { p.dataset.mxid = 'ar'; p.innerHTML = 'رقم الملف <bdi dir="ltr"></bdi>'; p.lastChild.textContent = m[1]; p.setAttribute('dir', 'rtl'); } } else if (p.dataset.mxid === 'ar') { p.dataset.mxid = ''; p.textContent = 'ID ' + m[1]; } });
    if (location.hash === '#pt-venus') D.querySelectorAll('.sx-hero .sx-hi img').forEach(function (i) { if (!/venus-w\.webp/.test(i.getAttribute('src') || '')) { i.removeAttribute('srcset'); i.src = 'assets/devx/photos/venus-w.webp'; i.classList.add('mx-dvph'); i.alt = 'Venus Legacy'; } });
    /* #x «see our sessions» phone tiles: a poster so a tile is never a black box before / without the video */
    /* clean photos only: no burned captions, subtitles or logo watermarks (checked at full size) */
    var VP = { 'f11.mp4': ['assets/media/rebody/images/12-Service-Cards/aesthetic-consultation-800.webp', '72% 40%'], 'f12.mp4': ['assets/media/rebody/images/08-HydraFacial/hydrofacial-session-800.webp', '50% 50%'], 'f16.mp4': ['assets/media/rebody/images/05-IPL/facial-light-treatment-800.webp', '56% 40%'] };
    D.querySelectorAll('.xo-ph9 video').forEach(function (v) { var k = (v.getAttribute('src') || '').split('/').pop(), P = VP[k]; if (!P || v.getAttribute('poster') === P[0]) return; v.setAttribute('poster', P[0]); v.style.setProperty('object-position', P[1]); });
    /* placeholders that do not fit their field get the short form (shop search, account sign-in); the full one comes back when it fits */
    var PH = { pmQ: ['ابحث', 'Search'], acId: ['الجوال أو البريد', 'Mobile or email'] };
    Object.keys(PH).forEach(function (id) { var i = D.getElementById(id); if (!i || !i.clientWidth) return; var full = i.dataset.mxph || i.placeholder, sh = PH[id][ar ? 0 : 1];
      if (i.dataset.mxph && i.placeholder !== sh && i.placeholder !== i.dataset.mxph) full = i.placeholder; /* language changed: new full text */
      var cs = getComputedStyle(i), cx = (qaFix.c || (qaFix.c = D.createElement('canvas'))).getContext('2d'); cx.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      var avail = i.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), want = cx.measureText(full).width > avail - 2 ? sh : full;
      i.dataset.mxph = full; if (i.placeholder !== want) i.placeholder = want; });
    D.querySelectorAll('.bk-h').forEach(function (h) { var n = h.firstChild; if (n && n.nodeType === 3 && /^\s*\d+\.\s*/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/^\s*\d+\.\s*/, ''); });
  }
  /* V18b audit: card names on ONE line with no «…» (rule 8): drop a duplicate bracketed name, shrink to the 13px floor, and only then drop the brand prefix */
  var NAME_SEL = '.px-tx > h3, .hr-tx > b, .gcard > h3, .xo-duo span > b, .sh-tx > h3, .plx-uc h3';
  var NAME_DROP = {};
  function nameFit() {
    D.querySelectorAll(NAME_SEL).forEach(function (e) { if (!e.clientWidth) return;
      var key = e.textContent + '|' + e.clientWidth; if (e.dataset.mxnk === key) return; /* already fitted, unchanged */
      var fit = function () { return e.scrollWidth <= e.clientWidth + 1; }, plain = !e.children.length;
      e.style.removeProperty('font-size');
      var tg = plain ? e : (e.children.length === 1 && !e.firstElementChild.children.length && !e.firstElementChild.classList.contains('plx-l') && e.firstElementChild.textContent.trim() === e.textContent.trim() ? e.firstElementChild : null);
      if (!fit() && tg) { var t = tg.textContent.split(/،|, /)[0].replace(/\s*\([^)]*\)\s*$/, '').trim(); if (t && t !== tg.textContent) { if (!tg.title) tg.title = tg.textContent.trim(); tg.textContent = t; } }
      if (!fit()) { var fs = parseFloat(getComputedStyle(e).fontSize), nf = Math.max(13, Math.floor(fs * e.clientWidth / e.scrollWidth * 10) / 10); if (nf < fs) e.style.setProperty('font-size', nf + 'px', 'important'); }
      if (!fit() && plain) { var t0 = e.textContent, t2 = t0.replace(/^(ريبودي|Rebody)\s+/i, ''); if (t2 !== t0) { var dn = (NAME_DROP[t0] = (NAME_DROP[t0] || 0) + 1); if (dn <= 3) e.textContent = t2; /* another script re-renders some names: stop after 3 rewrites so the two never fight in a loop */ } }
      e.dataset.mxnk = e.textContent + '|' + e.clientWidth; });
  }
  /* AR pages: English device descriptions in home rows → the Arabic device names used on the devices page (brand names stay) */
  var DEV_AR = { 'CRISTAL Pro': 'كريستال برو', 'CoolSculpting Elite': 'كول سكلبتنج إيليت', 'Emsculpt NEO': 'إم سكلبت نيو', 'EMTONE': 'إم تون', 'Venus Legacy': 'فينوس ليجسي', 'Ultherapy PRIME': 'ألثيرابي برايم', 'Morpheus8': 'مورفيوس 8', 'GentleMax Pro Plus': 'جنتل ماكس برو بلس', 'Lumecca IPL': 'لوميكا IPL', 'Fractional CO2 laser': 'ليزر ثاني أكسيد الكربون الجزئي', 'HydraFacial': 'هيدرافيشل', 'Medical LED': 'الضوء الطبي LED', 'BodyTite / FaceTite': 'بودي تايت / فيس تايت', 'VASER': 'فيزر', 'InBody': 'إن بودي' };
  function devAr() { if (!isAr()) return; D.querySelectorAll('main .hr-tx > b').forEach(function (b) { var t = b.textContent.trim(), a = DEV_AR[t]; if (a && t !== a) b.textContent = a; }); }
  /* AR account: date block and watch units in Arabic; numeric count pills next to section titles tagged (hidden in calm-x); clinic card wording «الخدمة» */
  var MON3 = { JAN: 'يناير', FEB: 'فبراير', MAR: 'مارس', APR: 'أبريل', MAY: 'مايو', JUN: 'يونيو', JUL: 'يوليو', AUG: 'أغسطس', SEP: 'سبتمبر', OCT: 'أكتوبر', NOV: 'نوفمبر', DEC: 'ديسمبر' };
  var DAY3 = { SAT: 'السبت', SUN: 'الأحد', MON: 'الاثنين', TUE: 'الثلاثاء', WED: 'الأربعاء', THU: 'الخميس', FRI: 'الجمعة' };
  /* clinic page interface wording: «خدمة / service», never «علاج / treatment» (rule 11b). Service names are left as they are. */
  /* patterns allow kashida (ـ) between letters, phones justify these lines */
  var kj = function (w) { return w.split('').join('ـ*'); };
  var SVC_AR = [[new RegExp('(' + kj('أول') + '\\s+)' + kj('علاج') + '(?!' + 'ـ*ات)', 'g'), '$1خدمة'], [new RegExp('(' + kj('لأي') + '\\s+)' + kj('علاج'), 'g'), '$1خدمة'], [/(\d+)\s+عـ*لـ*اجـ*ات/g, '$1 خدمات'], [new RegExp('^' + kj('علاج') + '\\s+' + kj('تجديدي')), 'خدمة تجديدية'], [new RegExp(kj('العلاجات'), 'g'), 'الخدمات'], [new RegExp(kj('علاجات') + '(\\s+' + kj('البشرة') + ')', 'g'), 'خدمات$1']];
  var SVC_EN = [[/first treatment/g, 'first service'], [/redeemable on any treatment/g, 'redeemable on any service'], [/(\d+)\s+treatments\b/g, '$1 services'], [/^Regenerative treatment for/, 'Regenerative service for'], [/before any treatment\./, 'before any service.']];
  function clinicWords() { if (location.hash !== '#clinic') return; var L = isAr() ? SVC_AR : SVC_EN, m = D.querySelector('main'); if (!m) return;
    var w = D.createTreeWalker(m, NodeFilter.SHOW_TEXT), t, n = 0; while ((t = w.nextNode()) && n < 6000) { n++; var v = t.nodeValue, nv = v; if (!/علاج|treatment/.test(v)) continue; L.forEach(function (r) { nv = nv.replace(r[0], r[1]); }); if (nv !== v) t.nodeValue = nv; } }
  /* round 6: gender-neutral referral copy, FAQ wording, clinic hours in the care-team card, Arabic reading-date display */
  var PHR_AR = [['ادعُ صديقة', 'ادعُ صديقك'], ['شاركي رابطك', 'شارك رابطك'], ['تحجز صديقتك', 'يحجز صديقك'], ['خصم لكِ ولها', 'خصم لك وله'], ['لكِ ولصديقتك', 'لك ولصديقك'], ['عندما تُكمل صديقتك', 'عندما يُكمل صديقك'], ['صديقتك', 'صديقك'], ['هل تعالجون الرجال؟', 'هل تقدّمون خدماتكم للرجال؟'], ['أول علاج،', 'أول خدمة،'], ['علاجات الجسم', 'خدمات الجسم'], ['نعم — نعالج الرجال', 'نعم، نقدّم خدماتنا للرجال']].map(function (x) { return [new RegExp(x[0].split('').join('ـ*'), 'g'), x[1]]; });
  var PHR_EN = [[/Do you treat men\?/g, 'Do you offer your services to men?'], [/Body treatments/g, 'Body services'], [/^Yes — many of our/, 'Yes, many of our']];
  var MONF = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function r6() { var ar = isAr(), L = ar ? PHR_AR : PHR_EN, m = D.querySelector('main');
    if (m) { var w = D.createTreeWalker(m, NodeFilter.SHOW_TEXT), t, n = 0; while ((t = w.nextNode()) && n < 8000) { n++; var v = t.nodeValue; if (ar ? !/صديقت|صديقة|شاركي|لكِ|تعالجون|نـ*عـ*الـ*ج|عـ*لـ*اجـ*ات|أول عـ*لـ*اج/.test(v) : !/treat men|Body treatments|^Yes — many/.test(v)) continue; var nv = v; L.forEach(function (r) { nv = nv.replace(r[0], r[1]); }); if (nv !== v) t.nodeValue = nv; } }
    var hrs = ar ? 'السبت إلى الخميس · 10:00 صباحًا إلى 11:00 مساءً' : 'Sat to Thu · 10:00 am to 11:00 pm';
    D.querySelectorAll('#acct small.pp-h').forEach(function (h) { if (h.textContent !== hrs) h.textContent = hrs; });
    D.querySelectorAll('#acct input[type="date"]').forEach(function (i) { var o = i.parentElement.querySelector(':scope > .mx-dshow');
      if (!ar) { if (o) o.remove(); i.classList.remove('mx-dhide'); return; }
      if (!o) { o = D.createElement('span'); o.className = 'mx-dshow'; o.setAttribute('aria-hidden', 'true'); i.after(o); i.addEventListener('input', r6); i.addEventListener('change', r6); if (getComputedStyle(i.parentElement).position === 'static') i.parentElement.style.position = 'relative'; }
      var mt = (i.value || '').match(/^(\d{4})-(\d{2})-(\d{2})$/), tx = mt ? (+mt[3]) + ' ' + MONF[+mt[2] - 1] + ' ' + mt[1] : '';
      if (o.textContent !== tx) o.textContent = tx; i.classList.toggle('mx-dhide', !!tx);
      var ir = i.getBoundingClientRect(), pr = i.parentElement.getBoundingClientRect(); o.style.cssText = 'position:absolute;pointer-events:none;display:flex;align-items:center;top:' + (ir.top - pr.top) + 'px;height:' + ir.height + 'px;left:' + (ir.left - pr.left) + 'px;width:' + Math.max(0, ir.width - 38) + 'px;padding-inline:14px;direction:rtl;font:inherit;font-size:15px;white-space:nowrap'; });
  }
  /* V18c: a riyal amount that ends a sentence: the sign glyph has wide side space, so the period looked detached («500 ⃁ .») → period pulled in */
  function rialDot() { var m = D.querySelector('main'); if (!m) return; var w = D.createTreeWalker(m, NodeFilter.SHOW_TEXT), L = [], t, n = 0;
    while ((t = w.nextNode()) && n < 8000) { n++; if (/\u20C1[^\u2069]*\u2069[.،]$/.test(t.nodeValue) && !(t.parentElement && t.parentElement.closest('input,textarea,script,style'))) L.push(t); }
    L.forEach(function (t) { var v = t.nodeValue, dot = v.slice(-1); t.nodeValue = v.slice(0, -1); var sp = D.createElement('span'); sp.className = 'mx-rdot'; sp.textContent = dot; t.after(sp); }); }
  /* V18c: interface wording on every page (service NAMES such as «علاج الشعر بالبلازما PRP» are left for the owner) + every video muted (rule 42) */
  var kw = function (w) { return w.split('').join('ـ*'); };
  var SW_AR = [['علاج تجديدي', 'خدمة تجديدية'], ['علاج للوجه بجهاز', 'خدمة للوجه بجهاز'], ['العلاجات والتعافي', 'الخدمات والتعافي'], ['لعلاجات الترددات', 'لخدمات الترددات'], ['معظم العلاجات', 'معظم الخدمات'], ['علاجات البشرة المتقدمة', 'خدمات البشرة المتقدمة'], ['خطة علاج وعناية', 'خطة خدمة وعناية'], ['علاج بالضغط لتخفيف', 'جلسات ضغط لتخفيف']].map(function (x) { return [new RegExp(x[0].split(' ').map(kw).join('\\s+'), 'g'), x[1]]; });
  var SW_EN = [[/^Regenerative treatment for/, 'Regenerative service for'], [/^Facial treatment with a skin-care device$/, 'Facial service with a skin-care device'], [/before any treatment\./g, 'before any service.'], [/^Pick treatments and sessions/, 'Pick services and sessions'], [/Rebody treatment packages/g, 'Rebody service packages'], [/^Treatment packages$/, 'Service packages'], [/^Tests before treatment and/, 'Tests before a service and'], [/add treatments and sessions/g, 'add services and sessions'], [/^Add treatments and sessions$/, 'Add services and sessions'], [/^(\d+) treatments$/, '$1 services'], [/^Treatment & home-care plan$/, 'Service & home-care plan'], [/treatments, recovery and realistic results/, 'services, recovery and realistic results'], [/Most non-surgical treatments/, 'Most non-surgical services'], [/advanced skin treatments/, 'advanced skin services'], [/treatment and home-care plan/i, 'service and home-care plan'], [/^Compression treatment to/, 'Compression sessions to']];
  function svcWords() { var ar = isAr(), L = ar ? SW_AR : SW_EN, m = D.querySelector('main'); if (!m) return;
    var w = D.createTreeWalker(m, NodeFilter.SHOW_TEXT), t, n = 0; while ((t = w.nextNode()) && n < 9000) { n++; var v = t.nodeValue; if (ar ? !/عـ*لـ*اج/.test(v) : !/treatment/i.test(v)) continue; var nv = v; L.forEach(function (r) { nv = nv.replace(r[0], r[1]); }); if (nv !== v) t.nodeValue = nv; }
    D.querySelectorAll('video').forEach(function (v) { if (!v.muted) v.muted = true; if (!v.hasAttribute('muted')) v.setAttribute('muted', ''); if (!v.hasAttribute('playsinline')) v.setAttribute('playsinline', ''); }); }
  /* V18c (owner, mobile): card photos that match the card (by name), clean photos only (no watermark/caption, no bare body) */
  var IMG = 'assets/media/rebody/images/', PICS = [
    [/^(إزالة الشعر بالليزر|Laser hair removal)$/, IMG + '09-Laser-Hair-Removal/laser-hair-removal-leg-session-800.webp'],
    [/^(مورفيوس|Morpheus)/, IMG + '06-Microneedling/microneedling-cheek-session-800.webp'],
    [/^(تجميد الدهون Cristal|Cristal Pro fat|كريستال برو$|CRISTAL Pro$)/, 'assets/devx/photos/cristal-w.webp', 1],
    [/^(إمسكلبت|إم سكلبت|Emsculpt)/, 'assets/devx/photos/emsculpt.webp', 1],
    [/^(كول سكلبتنج|CoolSculpting)/, 'assets/devx/photos/coolsculpt-1.webp', 1],
    [/^(إم تون|EMTONE)$/, 'assets/devx/photos/emtone.webp', 1], [/^(فينوس ليجسي|Venus Legacy)$/, 'assets/devx/photos/venus-w.webp', 1],
    [/^(ألثيرابي|Ultherapy)/, 'assets/devx/photos/ulthera-1-w.webp', 1], [/^(جنتل ماكس|GentleMax)/, 'assets/devx/photos/gentlemax-w.webp', 1],
    [/^(لوميكا|Lumecca)/, 'assets/devx/photos/lumecca-w.webp', 1], [/^(هيدرافيشل|HydraFacial)$/, 'assets/devx/photos/hydra-w.webp', 1],
    [/^(بودي تايت|BodyTite)/, 'assets/devx/photos/bodytite.webp', 1], [/^(إن بودي|InBody)$/, 'assets/devx/photos/inbody.webp', 1],
    [/^(شد البشرة Venus|Venus Legacy skin)/, 'assets/devx/photos/venus-w.webp', 1], [/^(فيلر الشفاه|Lip filler)$/, IMG + '02-Lip-Filler/lip-filler-closeup-800.webp'], [/^Rebody Sculpt$/, 'assets/media/v11/px-6461076-800.webp'], [/^(باقة VIP|VIP Package)$/, 'assets/devx/photos/cristal-w.webp', 1]];
  /* one photo per card inside a list (no repeats), from a pool that matches the card; never a watermarked shot, never the teeth photo on a non-dental card */
  var M = 'assets/media/', R9 = IMG, DV = 'assets/devx/photos/';
  var POOL = {
    face: [R9 + '01-Botox/forehead-cosmetic-injection-800.webp', R9 + '02-Lip-Filler/lip-filler-closeup-800.webp', R9 + '03-Cheek-Filler/cheek-cosmetic-injection-800.webp', R9 + '02-Lip-Filler/lip-filler-session-800.webp', M + 'stock/u-00.webp', M + 'stock/u-04.webp', M + 'stock/u-13.webp', M + 'stock/u-01.webp', M + 'stock/u-09.webp', M + 'stock/u-05.webp'],
    skin: [R9 + '08-HydraFacial/hydrofacial-session-800.webp', R9 + '06-Microneedling/microneedling-cheek-session-800.webp', R9 + '05-IPL/facial-light-treatment-800.webp', M + 'stock/u-21.webp', M + 'stock/u-18.webp', M + 'stock/u-16.webp', M + 'stock/u-14.webp', M + 'stock/u-15.webp', M + 'stock/u-24.webp', M + 'stock/u-12.webp'],
    body: ['assets/media/v11/px-6461076-800.webp', DV + 'cristal-w.webp', DV + 'venus-w.webp', DV + 'emsculpt.webp', DV + 'coolsculpt-1.webp', DV + 'bodytite.webp', DV + 'inbody.webp', DV + 'emtone.webp', M + 'stock/u-70.webp', /* V18d: no gloves / stethoscope / laptop stock on nutrition and body cards */ 'assets/media/v11/px-7578797-800.webp', 'assets/media/v11/px-7659869-800.webp', R9 + '12-Service-Cards/aesthetic-consultation-800.webp'],
    laser: [R9 + '09-Laser-Hair-Removal/laser-hair-removal-leg-session-800.webp', R9 + '09-Laser-Hair-Removal/laser-hair-removal-leg-closeup-800.webp', DV + 'gentlemax-w.webp', DV + 'lumecca-w.webp'],
    hair: [M + 'stock/u-51.webp', M + 'stock/u-53.webp', M + 'stock/u-55.webp', M + 'stock/u-56.webp', M + 'stock/u-58.webp'],
    teeth: ['assets/media/v11/px-6529111-800.webp', 'assets/media/v11/px-5355891-800.webp', 'assets/media/v11/px-5355899-800.webp', 'assets/media/v11/px-3845985-800.webp', 'assets/media/v11/px-6502306-800.webp', 'assets/media/v11/px-5622041-800.webp', 'assets/media/v11/px-4971503-800.webp', 'assets/media/v11/px-3845624-800.webp'] };
  var KIND = [[/أسنان|ابتسامة|تبييض|Teeth|Dental|Smile|whiten|veneer/i, 'teeth'], [/ليزر|Laser|إزالة الشعر|hair removal|GentleMax|جنتل|Lumecca|لوميكا/i, 'laser'], [/شعر|فروة|Hair|scalp|PRP/i, 'hair'],
    [/نحت|جسم|Body|دهون|Fat|Sculpt|VIP|ماسية|Diamond|بلاتين|Platinum|البداية|Start|تغذية|Nutrition|نسائي|Gyna|feminine|وزن|Weight|InBody|إن بودي|لمفاوي|Lymph|Cristal|كريستال|Venus|فينوس|Emsculpt|سكلبت|CoolSculpt|BodyTite|Vaser|فيزر|EMTONE|إم تون|جراح|Surg/i, 'body'],
    [/بشرة|Skin|هيدرا|Hydra|ميكرو|Micro|مورفيوس|Morpheus|IPL|تقشير|Peel|ترطيب|Facial|Glow|إشراق|Ultherapy|ألثيرا|LED|CO2|ثاني أكسيد/i, 'skin'], [/حقن|فيلر|Botox|Filler|Inject|شفاه|Lip|Profhilo|بروفايلو|خدود|Cheek|Refresh|وجه|Face|تجاعيد|Wrinkle/i, 'face']];
  var poolOf = function (u) { for (var k in POOL) if (POOL[k].indexOf(u) >= 0) return k; return ''; };
  var BAD = /journey\/hb_(consult|inbody)|clinic\/(c[123]|p1\d)\.webp/;
  function cardPics() {
    var lists = new Map();
    D.querySelectorAll('main img').forEach(function (im) { if (im.closest('.pdp-gal, .px-hero, .phero, .sx-hero, .pm-hero, .dxs-stage, .hs-stack, .mx-dxph, .mx-pth, .x-fig, .pm-fig, .sh-bimg, .xo-duo, .phx-fig, [class*=hero]')) return;
      var card = im.closest('a, article, button, li, .gcard, .pcard, .plx-uc, .sh-card, .hr-c, .jx-row, .pxp-card'); if (!card || !card.parentElement) return;
      var l = card.parentElement; if (!lists.has(l)) lists.set(l, []); lists.get(l).push([card, im]); });
    lists.forEach(function (arr, l) { if (arr.length < 2) return; var used = {};
      arr.forEach(function (ci) { var card = ci[0], im = ci[1], src = (im.getAttribute('src') || '').replace(/^\.?\//, ''); if (/products\//.test(src)) { used[src] = 1; return; }
        var nm = ((card.querySelector('h3, h4, .hr-tx > b, .sh-n, .jx-t, .plx-gt b, b, strong') || card).textContent || '').replace(/ـ/g, '').trim().slice(0, 60), hit = null, want = src;
        PICS.forEach(function (p) { if (!hit && p[0].test(nm)) hit = p; }); if (hit) want = hit[1];
        var kind = (KIND.filter(function (k) { return k[0].test(nm); })[0] || [])[1] || poolOf(want) || 'body';
        if (BAD.test(want) || badImg(want) || (poolOf(want) === 'teeth' && kind !== 'teeth')) want = '';
        if (!want || used[want]) want = (POOL[kind] || POOL.body).filter(function (u) { return !used[u] && !badImg(u); })[0] || '';
        if (!want) { (window.__mxPicShort = window.__mxPicShort || {})[nm] = 1; return; }
        used[want] = 1; if (src !== want) { im.removeAttribute('srcset'); im.setAttribute('src', want); } im.setAttribute('data-mxpic', want);
        im.classList.toggle('mx-dvph', want.indexOf(DV) === 0); }); });
  }
  /* meta lines: no leading «·» when the first item is hidden */
  function metaDots() { D.querySelectorAll('main :is(.pk-meta,.xo-m)').forEach(function (m) { var prev = null; [].forEach.call(m.children, function (k) { var v = getComputedStyle(k).display !== 'none' && k.getClientRects().length;
      var first = v && (!prev || k.getBoundingClientRect().top > prev.getBoundingClientRect().top + 4); if (k.classList.contains('mx-first') !== !!first) k.classList.toggle('mx-first', !!first); if (v) prev = k; }); }); }
  /* offer cards (sh-card xo-c): struck old price from the same package's own data elsewhere on the page; «وفّر» = old − price */
  function xoWas() { D.querySelectorAll('main .sh-card.xo-c').forEach(function (c) { var pr = c.querySelector('.sh-pr'); if (!pr || pr.querySelector('s')) return;
    var nm = ((c.querySelector('.sh-n') || {}).textContent || '').trim(), tw = [].filter.call(D.querySelectorAll('main .pcard'), function (k) { return ((k.querySelector('h3') || {}).textContent || '').trim() === nm && k.querySelector('.mx-was, .hj-pko s, .pk-val s'); })[0]; if (!tw) return;
    var ov = tw.querySelector('.mx-was, .hj-pko s, .pk-val s').textContent.trim(), s2 = D.createElement('s'); s2.className = 'mx-xwas'; s2.textContent = ov; pr.appendChild(D.createTextNode(' ')); pr.appendChild(s2);
    var num = function (x) { return parseFloat(String(x).replace(/[^\d.]/g, '')) || 0; }, ptx = pr.firstChild ? pr.firstChild.textContent : '', pn = (ptx.match(/[\d.,]*\d/) || [''])[0], sv = num(ov) - num(pn), fig = c.querySelector('.sh-fig');
    if (sv > 0 && fig && !fig.querySelector('.xo-off')) { var em = D.createElement('em'); em.className = 'xo-off mx-xsave'; em.textContent = (isAr() ? 'وفّر ' : 'Save ') + ptx.replace(pn, new Intl.NumberFormat('en-US').format(sv)).trim(); fig.appendChild(em); } }); }
  /* card descriptions: ONE clean line, whole words, no «…» */
  var DESC = 'main :is(.hr-cards,.sh-row,#offers,#xGrid,.xo-grid,#pks) > * :is(.plx-uc > p, .ocard > p, .pk-d, .xo-d, .px-tx > p), main .pxp-cs';
  function cardDesc() { D.querySelectorAll(DESC).forEach(function (p) { if (!p.clientWidth || p.children.length) return;
    var cur = p.textContent.replace(/ـ/g, ''), key = p.clientWidth + '|' + cur; if (p.dataset.mxdk === key) return;
    var o = (p.dataset.mxdo && p.dataset.mxdt === cur) ? p.dataset.mxdo : cur; p.dataset.mxdo = o; p.classList.add('mx-1l');
    if (p.textContent !== o) p.textContent = o;
    if (p.scrollWidth > p.clientWidth + 1) { var first = o.split(/[،,:.]/)[0].trim(); p.textContent = first;
      var w = first.split(/\s+/); while (w.length > 2 && p.scrollWidth > p.clientWidth + 1) { w.pop(); p.textContent = w.join(' ').replace(/\s+(و|مع|في|من|على|أو|and|with|in|of|on|or|the|a|to|for)$/i, ''); } }
    p.dataset.mxdt = p.textContent.replace(/ـ/g, ''); p.dataset.mxdk = p.clientWidth + '|' + p.dataset.mxdt; });
  }
  /* V18c-2: article cards: «01 · 5 دقائق قراءة» eyebrow → muted «5 دقائق قراءة» under the title (no number) */
  function artTime() { D.querySelectorAll('main .gcard.acard .gc-top .lab, main #arts .gc-top .lab').forEach(function (lb) { var card = lb.closest('.gcard'), h = card && card.querySelector('h3'); if (!h) return;
      var t = lb.textContent.replace(/^\s*\d+\s*·\s*/, '').trim(), m = card.querySelector(':scope > .mx-rt'); if (!m) { m = D.createElement('small'); m.className = 'mx-rt'; h.after(m); } if (m.textContent !== t) m.textContent = t; card.classList.add('mx-hasrt'); }); }
  /* V18c-2: «قبل وبعد» video row: no cards with ad posters or result promises; stacked; empty → hidden */
  function baVids() { D.querySelectorAll('main .vd-grid').forEach(function (g) { var left = 0;
      [].forEach.call(g.children, function (c) { var v = c.querySelector('video'), ps = v ? (v.getAttribute('poster') || '') : '', bad = /فقدت|كيلو|مقاس|lost|kg|kilo|size/i.test(c.textContent) || /clinic\/(c1|c2|c3|p15)\.webp/.test(ps);
        c.classList.toggle('mx-adhide', bad); if (!bad) left++; });
      g.classList.toggle('mx-empty', !left); var st = g.closest('.rb-stories'); if (st) st.classList.toggle('mx-empty', !left); }); }
  /* home package cards (pcard) take the offer-card design: «وفّر» from the data on the photo, not a second green line */
  function pkUnify() { D.querySelectorAll('main .hr-cards > .pcard').forEach(function (c) { var im = c.querySelector('.gc-img'); if (!im) return;
      var nm = ((c.querySelector('h3') || {}).textContent || '').trim(), tw = [].filter.call(D.querySelectorAll('main .sh-card.xo-c'), function (k) { return ((k.querySelector('.sh-n') || {}).textContent || '').trim() === nm; })[0], tg = tw && tw.querySelector('.xo-tag');
      if (tg) { var mc = c.querySelector(':scope > .mx-cat'); if (!mc) { mc = D.createElement('small'); mc.className = 'mx-cat'; c.insertBefore(mc, c.querySelector('h3')); } if (mc.textContent !== tg.textContent) mc.textContent = tg.textContent; c.classList.add('mx-hascat'); }
      var pp = c.querySelector('.pp'), was = c.querySelector('.mx-was'); if (!pp || !was) return;
      var num = function (x) { return parseFloat(String(x).replace(/[^\d.]/g, '')) || 0; }, ptx = pp.textContent, pn = (ptx.match(/[\d.,]*\d/) || [''])[0], sv = num(was.textContent) - num(pn); if (!(sv > 0)) return;
      var t = (isAr() ? 'وفّر ' : 'Save ') + ptx.replace(pn, new Intl.NumberFormat('en-US').format(sv)).trim(), b = im.querySelector('.mx-pkoff'); if (!b) { b = D.createElement('em'); b.className = 'mx-pkoff'; im.appendChild(b); } if (b.textContent !== t) b.textContent = t; if (b.getAttribute('style')) b.removeAttribute('style'); }); }
  function acctAr() { clinicWords(); r6(); rialDot(); svcWords(); artTime(); baVids(); pkUnify(); cardPics(); xoWas(); metaDots(); cardDesc();
    D.querySelectorAll('#acct .pp-wri > div > small').forEach(function (sm) { var f = sm.firstChild; if (f && f.nodeType === 3 && /\s*·\s*$/.test(f.nodeValue) && sm.querySelector('span')) f.nodeValue = f.nodeValue.replace(/\s*·\s*$/, ''); });
    D.querySelectorAll('#acct .pp-k > .pp-pill').forEach(function (p) { p.classList.toggle('mx-cnt', /^\s*\d+\s*$/.test(p.textContent)); });
    if (isAr()) {
      /* date block top → bottom: day name / day / month */
      D.querySelectorAll('#acct .pp-date').forEach(function (db) { var sm = db.querySelectorAll(':scope > small'); if (sm.length !== 2) return; var a = sm[0].textContent.trim().toUpperCase(), b = sm[1].textContent.trim().toUpperCase();
        if (MON3[a] && DAY3[b]) { sm[0].textContent = DAY3[b]; sm[1].textContent = MON3[a]; db.setAttribute('dir', 'rtl'); } });
      D.querySelectorAll('#acct b > small').forEach(function (sm) { var t = sm.textContent.trim(), a = t === 'h' ? 'س' : t === 'bpm' ? 'نبضة/د' : ''; if (a) { sm.textContent = ' ' + a; sm.parentElement.setAttribute('dir', 'rtl'); } });
      D.querySelectorAll('.prom p').forEach(function (p) { if (/^إن لم (يكن العلاج|تكن الخدمة) مناسب/.test(p.textContent.trim())) { var t = 'إن لم تكن الخدمة مناسبة لك فسنخبرك بصراحة، حتى لو كان القرار ألّا تُجريها.'; if (p.textContent !== t) p.textContent = t; } });
    } else D.querySelectorAll('.prom p').forEach(function (p) { if (/^If a (treatment|service) isn.t right for you/.test(p.textContent.trim())) { var t = 'If a service isn’t right for you, we’ll tell you, even if that means not going ahead.'; if (p.textContent !== t) p.textContent = t; } });
  }
  function dvFix() { gbFix(); moFix(); orderFit(); qaFix(); devAr(); acctAr(); nameFit();
    D.querySelectorAll('.dxs-maker').forEach(function (m) { [].forEach.call(m.childNodes, function (n) { if (n.nodeType === 3 && /^\s*[·.]\s*$/.test(n.nodeValue)) n.nodeValue = ''; }); });
    var t = isAr() ? 'الخدمات التي يُستخدم فيها الجهاز ←' : 'Services using this device →';
    D.querySelectorAll('a.dxs-svc').forEach(function (a) { if (a.textContent !== t) a.textContent = t; });
  }

  /* ---------- 6q) V18b: Arabic account pages show Arabic month names with Latin digits («29 نوفمبر»), like the rest of the site ---------- */
  var MON_AR = { Jan: 'يناير', Feb: 'فبراير', Mar: 'مارس', Apr: 'أبريل', May: 'مايو', Jun: 'يونيو', Jul: 'يوليو', Aug: 'أغسطس', Sep: 'سبتمبر', Oct: 'أكتوبر', Nov: 'نوفمبر', Dec: 'ديسمبر' };
  var MON_RE = /\b(\d{1,2})\s(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?(?=$|[\s,·|،)\d])/g;
  function acctDates() {
    if (!isAr()) return; var root = D.getElementById('acct'); if (!root) return;
    var w = D.createTreeWalker(root, NodeFilter.SHOW_TEXT), n = 0, t;
    while ((t = w.nextNode()) && n < 4000) { n++; var v = t.nodeValue; if (!/\d\s[A-Z][a-z]{2}/.test(v)) continue;
      var nv = v.replace(MON_RE, function (m, d, mo) { return d + ' ' + MON_AR[mo]; }); if (nv !== v) t.nodeValue = nv; }
    /* day first, no leading zero («4 أكتوبر»); Arabic text inside an LTR box would show month first → the box reads RTL */
    var AM = '(يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر)', Z = new RegExp('(^|[^\\d,.])0(\\d)(\\s+' + AM + ')', 'g');
    var w2 = D.createTreeWalker(root, NodeFilter.SHOW_TEXT), t2; n = 0;
    while ((t2 = w2.nextNode()) && n < 4000) { n++; var v2 = t2.nodeValue; if (Z.test(v2)) { Z.lastIndex = 0; t2.nodeValue = v2.replace(Z, '$1$2$3'); } Z.lastIndex = 0;
      var pe = t2.parentElement; if (pe && /[\u0621-\u064A]/.test(v2)) { var bx = pe.closest('#acct [dir="ltr"]'); if (bx && !bx.classList.contains('pp-date')) bx.setAttribute('dir', 'rtl'); } }
  }

  /* V18b: the «Details» window (#plxDv) and the treatment drawer never stay open over the next page */
  addEventListener('hashchange', function () { var ov = D.getElementById('plxDv'); if (ov && !ov.hidden) { ov.hidden = true; H.classList.remove('mn-lock'); }
    var dr = D.getElementById('drawer'), sc = D.getElementById('scrim'); if (dr && dr.classList.contains('open')) { dr.classList.remove('open'); dr.setAttribute('aria-hidden', 'true'); if (sc) sc.hidden = true; } });

  /* ---------- 6) tidy pass (phones only, after a page renders; never on every mutation) ---------- */
  function tidy() {
    [rename, homeImgs, heroDev, catImgs, ftNotes, bnKash2, metaFix, deadEnds, dxHero, dxTiles, ttFallback, pkWas, acctDates, dvFix, ptHero, pdpTitle].forEach(function (f) { try { f(); } catch (e) { (window.__mxErr = window.__mxErr || []).push(f.name + ': ' + e.message); } });
    if (!mob()) { railOff(); return; }
    ptModels(); spanFix(); railMore(); factsFit(); eqFloor();
    /* nothing under 13px: tag the few tiny labels */
    var w = D.createTreeWalker(D.body, NodeFilter.SHOW_TEXT), seen = tidy.ws || (tidy.ws = new WeakSet()), n = 0;
    while (w.nextNode() && n < 6000) { n++; var t = w.currentNode; if (!t.nodeValue.trim()) continue; var e = t.parentElement; if (!e || seen.has(e) || e.classList.contains('mx-13')) continue; if (!e.getClientRects().length) continue; seen.add(e);
      if (e.closest('script,style,svg,#loader,#curtain')) continue; var fs = parseFloat(getComputedStyle(e).fontSize); if (fs && fs < 12.9 && e.getClientRects().length) e.classList.add('mx-13'); }
  }
  var tidyT = 0; function tidySoon(ms) { clearTimeout(tidyT); tidyT = setTimeout(function () { try { tidy(); } catch (e) {} }, ms || 400); }
  addEventListener('hashchange', function () { tidySoon(700); setTimeout(function () { try { tidy(); } catch (e) {} }, 2200); });
  /* re-rendered parts get the names and pictures again: at most every 0.4 s, never per mutation */
  var rnT = 0; new MutationObserver(function () { if (rnT) return; rnT = setTimeout(function () { rnT = 0; [rename, homeImgs, heroDev, catImgs, ftNotes, bnKash2, metaFix, deadEnds, dxHero, dxTiles, ttFallback, pkWas, acctDates, dvFix, ptHero, pdpTitle].forEach(function (f) { try { f(); } catch (e) { (window.__mxErr = window.__mxErr || []).push(f.name + ': ' + e.message); } }); try { spanFix(); if (mob()) { railMore(); factsFit(); qvName(); } } catch (e) {} }, 400); }).observe(D.body, { childList: true, subtree: true });
  addEventListener('scroll', function () { if (!tidy.s) { tidy.s = 1; setTimeout(function () { tidy.s = 0; tidySoon(300); }, 1500); } }, { passive: true });

  /* ---------- 6n) product → product: app.js returns early when the page type is unchanged, so the new product never renders.
     Re-route through the shop page once (history entry replaced, no extra back step). ---------- */
  var lastHash = location.hash;
  addEventListener('hashchange', function () {
    var prev = lastHash, cur = location.hash; lastHash = cur;
    if (!/^#p-/.test(prev) || !/^#p-/.test(cur) || prev === cur || H.dataset.page !== 'product') return;
    try { history.replaceState(history.state, '', '#shop'); dispatchEvent(new HashChangeEvent('hashchange'));
      var n = 0, back = function () { if (location.hash !== '#shop') return; if (H.dataset.page !== 'shop' && n++ < 20) { setTimeout(back, 100); return; } setTimeout(function () { history.replaceState(history.state, '', cur); lastHash = cur; dispatchEvent(new HashChangeEvent('hashchange')); }, 450); };
      setTimeout(back, 50); } catch (e) {}
  });

  /* demo account = a clinic + shop client, so every medical tab shows (health-x reads localStorage rb_auth.type) */
  D.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('#acDemo')) return; try { var a = JSON.parse(localStorage.getItem('rb_auth') || 'null'); if (!a || a.type !== 'medical') localStorage.setItem('rb_auth', JSON.stringify(Object.assign({}, a || {}, { type: 'medical', demo: true }))); } catch (x) {} }, true);

  /* ---------- 7) every route change opens the new page at the top (owner 13 Dec), unless the hash is a real anchor inside a page ---------- */
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
  var userMoved = 0;
  ['touchstart', 'wheel', 'keydown'].forEach(function (ev) { addEventListener(ev, function () { userMoved = Date.now(); }, { passive: true }); });
  function isAnchor() { var id = decodeURIComponent((location.hash || '').slice(1)); if (!id) return false; var el = D.getElementById(id); if (!el) return false;
    var sec = el.closest('main > section, main > div, main > article'); return !!sec && sec !== el && !el.matches('section.sec'); }
  function toTop() { if (isAnchor()) return; var t0 = Date.now();
    [0, 120, 400, 900, 1600, 2600].forEach(function (ms) { setTimeout(function () { if (userMoved > t0 || isAnchor()) return; if (scrollY > 2) { if (window.RBScrollTop) window.RBScrollTop(true); window.scrollTo(0, 0); } }, ms); }); }
  addEventListener('rb:page', toTop);
  addEventListener('resize', function () { clearTimeout(factsFit.t); factsFit.t = setTimeout(function () { if (mob()) factsFit(); }, 200); });

  /* ---------- 8) videos (owner 13 Dec, every width): page-header banners and the matching home hero slide play clinic video ---------- */
  var RMQ = matchMedia('(prefers-reduced-motion: reduce)');
  function mkVid(cls, poster) { var v = D.createElement('video'); v.className = cls; v.muted = true; v.defaultMuted = true; v.playsInline = true; v.preload = 'none';
    ['muted', 'playsinline'].forEach(function (a) { v.setAttribute(a, ''); }); v.setAttribute('aria-hidden', 'true'); v.disablePictureInPicture = true; if (poster) v.poster = poster; return v; }
  /* 8a) page header: the same banners.mp4 segment Hajji uses for #pgMedia, shown in the visible banner picture (.plx-phm) */
  var SEG = { treatments: 0, results: 1, packages: 2, plan: 3, about: 4, journal: 5, expert: 6, clinic: 7, prime: 8, x: 9, cart: 10 }, BLEN = 5, BSTEP = 5.6;
  function bannerVid() {
    var m = D.querySelector('section.phero .plx-phm'); if (!m) return;
    var p = (location.hash.slice(1) || 'home').split(/[-/?&]/)[0], i = SEG[p], old = m.querySelector('video.mx-bv');
    if (old && old.dataset.p === p) return; if (old) old.remove(); m.classList.remove('mx-bvon');
    if (i == null || RMQ.matches) return;
    var im = m.querySelector('img'), v = mkVid('mx-bv', im && im.currentSrc || im && im.src), st = i * BSTEP; v.dataset.p = p; v.preload = 'auto';
    function chk() { if (v.currentTime >= st + BLEN - 0.02 || v.currentTime < st - 0.2) v.currentTime = st; if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(chk); }
    var blobbed = 0, started = 0;
    v.addEventListener('loadedmetadata', function () {
      if (!blobbed && st > 0 && !(v.seekable.length && v.seekable.end(0) > st)) { blobbed = 1; (window.hjBV = window.hjBV || fetch('assets/media/banners.mp4').then(function (r) { return r.blob(); }).then(function (b) { return URL.createObjectURL(b); })).then(function (u) { v.src = u + '#t=' + st; }).catch(function () {}); return; }
      v.currentTime = st; v.play().catch(function () {}); if (!started) { started = 1; if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(chk); else v.addEventListener('timeupdate', chk); } });
    v.addEventListener('playing', function () { m.classList.add('mx-bvon'); });
    v.addEventListener('error', function () { v.remove(); m.classList.remove('mx-bvon'); });
    v.src = 'assets/media/banners.mp4#t=' + st; m.appendChild(v);
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { if (!v.isConnected) return; if (e[0].isIntersecting) v.play().catch(function () {}); else v.pause(); }).observe(m);
  }
  /* 8b) home hero: a slide plays its clinic video only while it is the active slide (photo = poster; nothing loads before) */
  var HV = [[/ترطيب|Hydra|hydrat/i, 'assets/media/rebody/videos/facial-treatment.mp4']];
  function heroVid() {
    if (RMQ.matches) return;
    var th = [].slice.call(D.querySelectorAll('.hero .hs-th')), sl = [].slice.call(D.querySelectorAll('.hero .hs-s'));
    sl.forEach(function (s, i) { var lab = (th[i] && th[i].getAttribute('aria-label')) || ''; var hit = HV.filter(function (h) { return h[0].test(lab); })[0];
      var box = s.querySelector('.hs-img') || s, v = box.querySelector('video.mx-hv');
      if (hit && !v) { var im = box.querySelector('img'); v = mkVid('mx-hv', im && (im.currentSrc || im.src)); v.loop = true; v.dataset.src = hit[1]; box.appendChild(v); }
      if (!hit && v) v.remove();
      if (!v || !hit) return;
      var on = s.classList.contains('on');
      if (on) { if (!v.getAttribute('src')) { v.preload = 'auto'; v.src = v.dataset.src; } v.play().then(function () { box.classList.add('mx-hvon'); }).catch(function () {}); }
      else if (!v.paused) ambPause(v); });
  }
  (function () { var hv = 0; new MutationObserver(function (ms) { if (hv) return; for (var k = 0; k < ms.length; k++) { var t = ms[k].target; if (t.classList && (t.classList.contains('hs-s') || t.classList.contains('hs-th'))) { hv = setTimeout(function () { hv = 0; try { heroVid(); } catch (e) {} }, 50); return; } } }).observe(D.body, { subtree: true, attributes: true, attributeFilter: ['class'] }); })();
  /* 8c) every ambient (decorative, muted) video: attributes set, plays while on screen, pauses off screen;
     if the phone refuses autoplay (iOS Low Power Mode) the poster stays with a small play button */
  var AMB = 'video.mx-bv, video.hj-bnv, video.plx-gv, .xo-band video, .hero .hs-s video.mx-hv';
  var ambIO = window.IntersectionObserver ? new IntersectionObserver(function (es) { es.forEach(function (e) { var v = e.target; if (!v.isConnected) { ambIO.unobserve(v); return; }
    if (e.isIntersecting && e.intersectionRatio > 0.2) ambPlay(v); else if (!v.paused) ambPause(v); }); }, { threshold: [0, 0.2, 0.5] }) : null;
  /* the app pauses every other video when one starts («one video at a time»); that rule is for videos with sound and controls,
     so decorative muted videos only pause when they leave the screen */
  function ambPause(v) { (v._mxPause || HTMLMediaElement.prototype.pause).call(v); }
  function ambPlay(v) {
    if (RMQ.matches) return; var sl = v.closest('.hs-s'); if (sl && !sl.classList.contains('on')) return;
    if (!v.getAttribute('src') && v.dataset.src) { v.preload = 'auto'; v.src = v.dataset.src; }
    var pr = v.play(); if (pr && pr.catch) pr.then(function () { var b = v.parentElement && v.parentElement.querySelector(':scope > .mx-play'); if (b) b.remove(); }).catch(function (err) { if (err && err.name === 'NotAllowedError') ambBtn(v); });
  }
  function ambBtn(v) {
    var host = v.parentElement; if (!host || host.querySelector(':scope > .mx-play')) return;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    var b = D.createElement('button'); b.type = 'button'; b.className = 'mx-play'; b.setAttribute('aria-label', isAr() ? 'تشغيل الفيديو' : 'Play video');
    b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); v.muted = true; v.play().then(function () { b.remove(); }).catch(function () {}); });
    host.appendChild(b);
  }
  /* no bare-body clips (owner rule 45): the offers band shows clinic and consultation clips */
  var VSWAP = { 's1': 'f11', 's2': 'f12', 'f09': 'f16', 's3': 'f13' };
  function ambient() {
    D.querySelectorAll('.xo-band video').forEach(function (v) { var src = v.getAttribute('src') || '', m = /clinic\/(s1|s2|s3|f09)\.mp4/.exec(src); if (!m) return; v.setAttribute('src', src.replace(m[1] + '.mp4', VSWAP[m[1]] + '.mp4')); if (v.poster) v.removeAttribute('poster'); try { v.load(); } catch (e) {} });
    D.querySelectorAll(AMB).forEach(function (v) {
      if (!v.dataset.mxAmb) { v.dataset.mxAmb = '1'; v.muted = true; v.defaultMuted = true; v.playsInline = true; ['muted', 'playsinline', 'webkit-playsinline'].forEach(function (a) { v.setAttribute(a, ''); });
        if (!v.classList.contains('mx-bv') && !v.classList.contains('hj-bnv')) { v.loop = true; v.setAttribute('loop', ''); }
        v.removeAttribute('controls'); v._mxPause = HTMLMediaElement.prototype.pause; v.pause = function () {};
        if (ambIO) ambIO.observe(v); else ambPlay(v); }
      else if (ambIO) { var r = v.getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < innerHeight && v.paused && !RMQ.matches) ambPlay(v); }
    });
  }
  setInterval(function () { try { ambient(); } catch (e) {} }, 1500);
  addEventListener('hashchange', function () { setTimeout(function () { try { bannerVid(); heroVid(); ambient(); } catch (e) {} }, 500); });

  /* ---------- boot ---------- */
  function boot() { try { if (!boot.t) { boot.t = 1; toTop(); } bannerVid(); heroVid(); buildMenu(); watchOverlays(); ftClosed(); lockCheck(); tidySoon(200); } catch (e) {} }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
  addEventListener('load', function () { setTimeout(boot, 600); setTimeout(boot, 2500); });
  var lt = H.lang; setInterval(function () { if (H.lang !== lt) { lt = H.lang; boot(); } }, 700);
})();

/* ===================== V18d (طارق, 13 Dec) — mobile QA2 fixes. Own IIFE; every write is guarded (value differs). ===================== */
(function () {
  var D = document, H = D.documentElement;
  var isAr = function () { return (H.lang || 'en').slice(0, 2) === 'ar'; };
  var mob = function () { return innerWidth <= 760; };

  /* 1) Kashida: one stretched word in banner titles only (bnKash2 / own text). kashida.js would stretch every 2–3-line heading and paragraph;
     it tags the block data-kj="1" before it inserts, so an insertion of ONE tatweel inside such a block is refused by throwing:
     its run() wraps justify() in try/catch, so the block is skipped at once (no long measuring loop). */
  (function () { if (window.__mxKjGuard) return; window.__mxKjGuard = 1;
    var cd = Object.getOwnPropertyDescriptor(CharacterData.prototype, 'data'); if (!cd || !cd.set) return;
    Object.defineProperty(CharacterData.prototype, 'data', { configurable: true, enumerable: cd.enumerable, get: cd.get, set: function (v) {
      if (this.nodeType === 3 && v != null && !window.__mxKjOK) { var o = cd.get.call(this), s = String(v);
        if (s.length === o.length + 1 && s.indexOf('ـ') >= 0) { var i = 0; while (i < o.length && o[i] === s[i]) i++;
          if (s[i] === 'ـ' && s.slice(i + 1) === o.slice(i)) { var p = this.parentElement; if (p && p.closest('[data-kj]')) throw new Error('mx: no body kashida'); } } }
      cd.set.call(this, v); } });
  })();
  /* tatweel that an earlier run left in body text (before this guard) → removed, titles of banners untouched */
  var KJ_KEEP = '.sx-hero h1, .hx2-hero h1, .pm-hero h1, .xo-top h1, .pt-hero h1, .phero h1, .ac-art-in > h2, .hx-t, .hs-cap';
  function kjStrip() { if (!isAr()) return; D.querySelectorAll('[data-kj]').forEach(function (el) { if (el.closest(KJ_KEEP)) return;
    var w = D.createTreeWalker(el, NodeFilter.SHOW_TEXT), t; while ((t = w.nextNode())) { var v = t.nodeValue; if (v.indexOf('ـ') < 0) continue; var nv = v.replace(/ـ+/g, ''); if (nv !== v) t.nodeValue = nv; } }); }

  /* 2) bottom bar: call / WhatsApp go to the official number (920031511), not to #clinic */
  function mbar() { D.querySelectorAll('.mbar a').forEach(function (a) { var wa = a.classList.contains('wa') || a.getAttribute('data-i') === 'wa', to = wa ? 'https://wa.me/966920031511' : (a.querySelector('[data-i="call"]') ? 'tel:920031511' : '');
    if (!to) return; if (a.getAttribute('href') !== to) a.setAttribute('href', to);
    if (wa) { if (a.target !== '_blank') a.target = '_blank'; if (a.rel !== 'noopener') a.rel = 'noopener'; } if (a.dataset.mxbar !== '1') a.dataset.mxbar = '1'; }); }
  D.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('.mbar a[data-mxbar]'); if (a) e.stopImmediatePropagation(); }, true);

  /* 3) no watermarked / captioned photos (doctor-at-desk «Rebody» shot, clinic story frames) anywhere in main, heroes included; clean photo from assets/ */
  var IM = 'assets/media/', CLEAN = { '#hr-jrn': 'assets/img/ritual.webp', 'a.jx-card[href="#j-laser"]': 'assets/devx/photos/gentlemax-w.webp', 'a.jx-card[href="#j-hair"]': IM + 'stock/u-53.webp', 'a.jx-card': IM + 'stock/u-21.webp', '.phero .plx-phm': 'assets/img/ritual.webp', 'a.hr-c[href="#clinic"]': IM + 'v11/px-7578797-800.webp', '#hr-res': IM + 'v11/px-7578797-1600.webp', '#hr-tool': IM + 'stock/u-70.webp', '.hx2-hero': IM + 'v11/px-7659869-1600.webp', '.jx-feat': IM + 'stock/u-70.webp', '.plx-goal': IM + 'rebody/images/12-Service-Cards/aesthetic-consultation-800.webp', '.sx-branch': IM + 'stock/u-70.webp' };
  var WM = /stock\/u-(19|24|72|82)\.webp|09-Laser-Hair-Removal\/laser-hair-removal-leg|journey\/hb_(consult|inbody)\.webp|rebody\/clinic\/(c[123]|p1[1-6]|v[234])\.webp/;
  function wmSwap() { var m = D.querySelector('main'); if (!m) return;
    m.querySelectorAll('img').forEach(function (im) { var s = im.getAttribute('src') || ''; if (!WM.test(s) && !WM.test(im.getAttribute('srcset') || '')) return;
      var to = ''; Object.keys(CLEAN).some(function (k) { if (im.closest(k)) { to = CLEAN[k]; return true; } return false; });
      if (!to) to = /hb_inbody/.test(s) ? 'assets/devx/photos/inbody.webp' : /laser-hair-removal-leg/.test(s) ? 'assets/devx/photos/gentlemax-w.webp' : /u-72/.test(s) ? (/InBody|إن بودي/.test(((im.closest('section, .hr-row, a, article') || {}).textContent || '')) ? IM + 'v11/px-7659869-1600.webp' : IM + 'v11/px-7578797-800.webp') : /u-82/.test(s) ? IM + 'v11/px-7659869-800.webp' : IM + 'rebody/images/12-Service-Cards/aesthetic-consultation-800.webp';
      im.removeAttribute('srcset'); im.removeAttribute('sizes'); var pic = im.closest('picture'); if (pic) pic.querySelectorAll('source').forEach(function (so) { so.removeAttribute('srcset'); });
      if (s !== to) im.setAttribute('src', to); }); }

  /* 4) «من داخل جلساتنا»: session clips whose frame shows bare skin (underarm / legs laser) are hidden (rule 45) */
  function bareClips() { D.querySelectorAll('main figure.vcard video[poster*="posters/laser-"], main figure.vcard video[src*="laser-underarm"], main figure.vcard video[src*="laser-legs"]').forEach(function (v) {
    var f = v.closest('figure.vcard'); if (f && f.style.getPropertyValue('display') !== 'none') { f.style.setProperty('display', 'none', 'important'); try { v.pause(); } catch (e) {} } }); }

  /* 5) product card names: ONE line, no «…»: part before the comma, brand prefix dropped, then whole words that fit (full name stays in title) */
  var cvx = D.createElement('canvas').getContext('2d');
  function pxNames() { if (!mob()) return; D.querySelectorAll('main .px-tx > h3').forEach(function (h) { var a = h.querySelector('a') || h; if (a.children.length || !h.clientWidth) return;
    var full = a.getAttribute('data-full') || a.title || a.textContent, base = full.split(/،|,\s/)[0].trim().replace(/^(ريبودي|Rebody)\s+/i, ''), cs = getComputedStyle(h);
    cvx.font = cs.fontWeight + ' ' + Math.max(13, parseFloat(cs.fontSize)) + 'px ' + cs.fontFamily; var avail = h.clientWidth - 2, words = base.split(/\s+/), out = words[0];
    for (var i = 1; i < words.length; i++) { var nx = out + ' ' + words[i]; if (cvx.measureText(nx).width > avail) break; out = nx; }
    if (/^(و|ب|ل|من|مع|نوع|and|with|of)$/i.test(out.split(' ').pop()) && out.indexOf(' ') > 0) out = out.replace(/\s+\S+$/, '');
    /* V18e: data-mxnm marks the final phone name so plan-x prodNames does not put the long name back (they swapped every run) */
    if (!a.getAttribute('data-full')) a.setAttribute('data-full', full); a.setAttribute('data-mxnm', out); if (a.textContent !== out) a.textContent = out; if (!a.title) a.title = full; }); }
  /* 6) Arabic counting: 11+ takes the singular («12 جلسة», «14 يومًا» stays) */
  function sess() { if (!isAr()) return; var m = D.querySelector('main'); if (!m) return; var w = D.createTreeWalker(m, NodeFilter.SHOW_TEXT), t, n = 0;
    while ((t = w.nextNode()) && n++ < 9000) { var v = t.nodeValue; if (v.indexOf('جلسات') < 0) continue; var nv = v.replace(/(^|[^\d])([1-9]\d+)\s+جلسات/g, function (x, a, d) { return +d >= 11 ? a + d + ' جلسة' : x; }); if (nv !== v) t.nodeValue = nv; } }
  /* 7) wording left by other scripts: plan-x turns every «free» into «as a gift» («ask for a as a gift consultation»); «علاج» interface words → «خدمة»; English inside AR */
  var kq = function (w) { return w.split('').join('ـ*'); }, rx = function (w, f) { return new RegExp(w.split(' ').map(kq).join('\\s+'), f || 'g'); };
  var W_AR = [[rx('اختر علاجًا'), 'اختر خدمة'], [rx('رحلتي العلاجية'), 'رحلتي'], [rx('الخطة العلاجية'), 'خطة الخدمات'], [rx('خطتك العلاجية'), 'خطة خدماتك'], [rx('اكتملت الدورة العلاجية'), 'اكتملت الجلسات'],
    [rx('علاجات الجسم'), 'خدمات الجسم'], [rx('بوصف العلاج'), 'بوصف الخدمة'], [rx('العلاجات تتم'), 'الخدمات تتم'], [/US Navy/g, 'البحرية الأمريكية'], [/Fitzpatrick\s+(I{1,3}|IV|VI?|V)\b/g, 'فيتزباتريك $1'], [/Rebody Shop\s*·/g, 'متجر ريبودي ·'], [/\uFDFC/g, '\u20C1'], [new RegExp('،?\\s*' + rx('والضمان الذهبي').source + '،?', 'g'), ''], [new RegExp(rx('الضمان الذهبي').source + '\\s*(و|،)\\s*', 'g'), '']];
  var W_EN = [[/\ba as a gift (consultation|session|consult)/gi, 'a $1'], [/\bas a gift consultation/gi, 'consultation'], [/\bfree consultation/gi, 'consultation'], [/Pick a treatment/g, 'Pick a service'], [/^Treatment plan$/g, 'Service plan'], [/\b(?:Rebody\s+)?Offers\s+Rebody X\b/g, 'Offers'], [/\bRebody X\b/g, 'Offers'], [/\uFDFC/g, '\u20C1'], [/Fixed-price packages, the Golden Guarantee, and a plan builder/g, 'Fixed-price packages and a plan builder'], [/,? (?:and )?(?:the |our )?(?:Rebody )?gold(?:en)? guarantee,?/gi, ''], [/prescribe treatment/g, 'prescribe a service']];
  function words() { var ar = isAr(), L = ar ? W_AR : W_EN; [D.body].forEach(function (root) { if (!root) return;
    var w = D.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var e = n.parentElement; return e && !e.closest('head,script,style,noscript,template,textarea,link') ? 1 : 2; } }), t, n = 0; while ((t = w.nextNode()) && n++ < 12000) { var v = t.nodeValue; if (ar ? !/عـ*لـ*اـ*ج|ضـ*مـ*اـ*ن|US Navy|Fitzpatrick|X\b|Rebody Shop|\uFDFC/.test(v) : !/gift|free|treatment|Rebody X|guarantee|\uFDFC/i.test(v)) continue; if (t.parentElement && t.parentElement.closest('script,style,textarea,input')) continue;
      var nv = v; L.forEach(function (r) { nv = nv.replace(r[0], r[1]); }); if (nv !== v) t.nodeValue = nv; } }); }
  /* 8) nothing invented (rule 15): the «ضمان ريبودي الذهبي» refund guarantee band and the service «التقييمات / Reviews» tab (no real review source) are hidden */
  var hide = function (e) { if (e && e.style.getPropertyValue('display') !== 'none') e.style.setProperty('display', 'none', 'important'); };
  function noInvent() { hide(D.getElementById('guarantee'));
    D.querySelectorAll('main .sv-tabbar > button').forEach(function (b) { if (!/^(التقييمات|آراء العملاء|Reviews|Ratings)$/i.test(b.textContent.trim())) return; hide(b);
      var id = b.getAttribute('aria-controls') || b.dataset.t || b.dataset.tab; var pn = id && (D.getElementById(id) || D.querySelector('[data-panel="' + id + '"]')); if (pn) hide(pn);
      if (b.classList.contains('on') || b.getAttribute('aria-selected') === 'true') { var f = b.parentElement.querySelector('button:not([style*="none"])'); if (f && f !== b) f.click(); } }); }
  /* 9) equal pill grids: a lone last pill in a grid row spans the whole row (no ragged row) */
  var PILLS = 'main .jx-cats, #modal .bk-tabs, main .bm-act, main .sv-tabbar, main .plx-bn-pills, main .xo-cats, main .xo-row, main .chips, main .pdp-tabs, main .bmi-opts, main [class*="-pills"], main [role="tablist"]';
  function loneSpan() { if (!mob()) return; D.querySelectorAll(PILLS).forEach(function (g) { var cs = getComputedStyle(g); if (cs.display !== 'grid') return;
    var cols = cs.gridTemplateColumns.split(' ').length, k = [].filter.call(g.children, function (c) { return c.getClientRects().length && getComputedStyle(c).display !== 'none'; });
    k.forEach(function (c, i) { var on = cols > 1 && i === k.length - 1 && k.length % cols === 1; if (c.classList.contains('mx-lone') !== on) c.classList.toggle('mx-lone', on); }); }); }
  /* 10) account: the medical file number in the client file = the number already shown in the account header (no second «not added yet») */
  function fileNo() { var pill = [].filter.call(D.querySelectorAll('#acct .pp-pill'), function (p) { return /RB-\d+/.test(p.textContent); })[0]; if (!pill) return; var no = pill.textContent.match(/RB-\d+/)[0];
    D.querySelectorAll('#acct b, #acct dd').forEach(function (b) { if (b.children.length || !/^(لم تُضف بعد|Not added yet)$/.test(b.textContent.trim())) return; var lab = b.parentElement.textContent.replace(b.textContent, '').trim();
      if (!/^(رقم الملف الطبي|Medical file (number|no\.?))$/i.test(lab)) return; b.textContent = no; b.setAttribute('dir', 'ltr'); }); }
  /* 11) page heroes: the blurred lab-coat stock shot (u-19) → a photo that matches the page */
  var HERO = { returns: 'assets/img/skin.webp', about: IM + 'rebody/images/12-Service-Cards/aesthetic-consultation-1600.webp', clinic: IM + 'v11/px-7578797-1600.webp' };
  function heroPics() { var pg = (location.hash.slice(1) || 'home').split(/[-/?&]/)[0], to = HERO[pg]; if (!to) return;
    D.querySelectorAll('main :is(.sx-hero .sx-hi, .phero .plx-phm) img').forEach(function (im) { if (!/stock\/u-19\./.test(im.getAttribute('src') || '')) return; im.removeAttribute('srcset'); im.removeAttribute('sizes'); im.setAttribute('src', to);
      var v = im.parentElement.querySelector('video'); if (v && v.poster && /u-19/.test(v.poster)) v.poster = to; }); }
  /* 12) device tiles, every width: name on ONE full line (font shrinks to fit, 12px floor, never «…»); description whole words on 2 lines */
  function dtFit() { D.querySelectorAll('.hj-dt .hj-dt-tx b').forEach(function (b) { if (!b.clientWidth) return; var k = b.textContent + '|' + b.clientWidth; if (b.dataset.mxfit === k) return;
    b.style.removeProperty('font-size'); var fs = parseFloat(getComputedStyle(b).fontSize), i = 0; while (b.scrollWidth > b.clientWidth + 1 && fs > 12 && i++ < 12) { fs -= 0.5; b.style.setProperty('font-size', fs + 'px', 'important'); }
    b.dataset.mxfit = b.textContent + '|' + b.clientWidth; }); }
  /* 13) service pages: one photo once (hero keeps its photo; repeats in «كيف يعمل», price cards, consult block and end band get other matching photos) */
  var SV_POOL = { face: ['stock/u-09.webp', 'stock/u-04.webp', 'stock/u-01.webp', 'stock/u-05.webp', 'stock/u-00.webp', 'rebody/images/03-Cheek-Filler/cheek-cosmetic-injection-800.webp', 'rebody/images/02-Lip-Filler/lip-filler-session-800.webp'],
    skin: ['rebody/images/08-HydraFacial/hydrofacial-session-800.webp', 'rebody/images/06-Microneedling/microneedling-cheek-session-800.webp', 'rebody/images/05-IPL/facial-light-treatment-800.webp', 'stock/u-21.webp', 'stock/u-18.webp', 'stock/u-16.webp', 'stock/u-14.webp', 'stock/u-15.webp'],
    hair: ['stock/u-51.webp', 'stock/u-53.webp', 'stock/u-55.webp', 'stock/u-56.webp', 'stock/u-58.webp'],
    body: ['v11/px-6461076-800.webp', 'v11/px-7659869-800.webp', 'v11/px-7578797-800.webp', 'stock/u-70.webp', 'rebody/images/12-Service-Cards/aesthetic-consultation-800.webp'] };
  function svKind(t) { return /شعر|فروة|Hair|scalp|PRP/i.test(t) && !/ليزر|Laser/i.test(t) ? 'hair' : /بشرة|Skin|هيدرا|Hydra|ميكرو|Micro|مورفيوس|Morpheus|IPL|تقشير|Peel|Facial|LED|CO2/i.test(t) ? 'skin' : /حقن|فيلر|Botox|Filler|Inject|شفاه|Lip|Profhilo|بروفايلو|تجاعيد|Wrinkle|خدود|Cheek/i.test(t) ? 'face' : /نحت|جسم|Body|دهون|Fat|تغذية|Nutrition|وزن|Weight/i.test(t) ? 'body' : ''; }
  function svDup() { if (!/^#t-/.test(location.hash)) return; var m = D.querySelector('main'), h = m && [].filter.call(m.querySelectorAll('h1'), function (x) { return x.getClientRects().length; })[0]; if (!h) return; var kind = svKind(h.textContent); if (!kind) return;
    var used = {}, imgs = [].filter.call(m.querySelectorAll('img'), function (i) { return i.getClientRects().length && !/products\/|devx\//.test(i.getAttribute('src') || ''); });
    imgs.forEach(function (i) { used[(i.getAttribute('src') || '').replace(/^.*assets\/media\//, '')] = (used[(i.getAttribute('src') || '').replace(/^.*assets\/media\//, '')] || 0) + 1; });
    var seen = {}; imgs.forEach(function (i) { var k = (i.getAttribute('src') || '').replace(/^.*assets\/media\//, ''); if (!seen[k]) { seen[k] = 1; return; }
      var to = SV_POOL[kind].filter(function (u) { return !used[u]; })[0]; if (!to) return; used[to] = 1; i.removeAttribute('srcset'); i.removeAttribute('sizes'); i.setAttribute('src', 'assets/media/' + to); }); }
  /* 14) service price cards: the card of the page itself gets the same «التفاصيل» button as its neighbours (goes to «كيف يعمل» on this page) */
  function svCur() { D.querySelectorAll('main .sv-pc .sv-pa > span.sv-det.cur-l').forEach(function (sp) { var a = D.createElement('a'); a.className = 'sv-det mx-13 mx-svcur'; a.href = location.hash || '#'; a.setAttribute('aria-current', 'page');
      a.textContent = isAr() ? 'التفاصيل →' : 'Details →'; a.addEventListener('click', function (e) { e.preventDefault(); var t = D.querySelector('main .sv-how-h') || D.querySelector('main .sv-tabs-sec'); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); sp.replaceWith(a); });
    D.querySelectorAll('main a.mx-svcur').forEach(function (a) { var t = isAr() ? 'التفاصيل →' : 'Details →'; if (a.textContent !== t) a.textContent = t; }); }
  /* V18e) short category labels on cards and filter pills (one line); clinic picture eyebrow hidden; raw pg_* keys never left in headings */
  function labels() { var ar = isAr();
    var lw = D.createTreeWalker(D.querySelector('main') || D.body, NodeFilter.SHOW_TEXT), ln, LL = []; while ((ln = lw.nextNode())) if (/^\s*(المكملات والفيتامينات|Supplements (&|and) vitamins)\s*$/i.test(ln.nodeValue) && ln.parentElement && !ln.parentElement.children.length) LL.push(ln.parentElement);
    LL.forEach(function (e) { var t = e.textContent.trim(), v = t === 'المكملات والفيتامينات' ? 'المكملات' : /^Supplements (&|and) vitamins$/i.test(t) ? 'Supplements' : t; if (v !== t) e.textContent = v; });
    D.querySelectorAll('#fpic .fp-cap > small').forEach(function (e) { if (/^(اختر منطقتك|Choose your area)$/.test(e.textContent.trim()) && e.style.getPropertyValue('display') !== 'none') e.style.setProperty('display', 'none', 'important'); });
    var h1 = [].filter.call(D.querySelectorAll('main h1'), function (x) { return x.getClientRects().length && !/^pg_/.test(x.textContent.trim()); })[0], nm = h1 ? h1.textContent.replace(/ـ/g, '').trim() : '';
    D.querySelectorAll('#pgTitle, #crumb, [data-i^="pg_"]').forEach(function (e) { if (e.children.length || !/^pg_[a-z_]+$/.test(e.textContent.trim())) return; if (e.textContent !== nm) e.textContent = nm; }); }
  /* V18e) booking sheet: the progress bar fills from the reading start (right in Arabic) */
  function bkProg() { D.querySelectorAll('#modal ol.prog, ol#prog').forEach(function (o) { var d = isAr() ? 'rtl' : 'ltr'; if (o.getAttribute('dir') !== d) o.setAttribute('dir', d); }); }
  /* V18e footer (owner: «الفوتر محتاج تحسين وتنظيم»): phones get logo + one line, «الرئيسية» row, the group accordions as plain lists,
     then ONE contact block (call, WhatsApp, address, hours). Built once per language; hidden on desktop by CSS. */
  function ftMob() { var g = D.querySelector('footer .fgrid2.plx-acc'); if (!g) return; var ar = isAr(), L = ar ? 'ar' : 'en';
    var first = g.firstElementChild, logo = first && first.querySelector('.logo');
    if (logo) { var ln = first.querySelector('.mx-ftline'); if (!ln) { ln = D.createElement('p'); ln.className = 'mx-ftline'; logo.after(ln); } var lt = ar ? 'اكتشف ريبودي' : 'Discover Rebody'; if (ln.textContent !== lt) ln.textContent = lt; }
    var c1 = g.querySelector(':scope > .plx-ftc'), hm = g.querySelector(':scope > .mx-fthome');
    if (c1 && !hm) { hm = D.createElement('a'); hm.className = 'mx-fthome'; hm.href = '#home'; c1.before(hm); } if (hm) { var ht = ar ? 'الرئيسية' : 'Home'; if (hm.textContent !== ht) hm.textContent = ht; }
    [].forEach.call(g.children, function (d) { var h = d.querySelector(':scope > h6[data-i="ft_contact"]'); if (h && !d.classList.contains('mx-ftorig')) d.classList.add('mx-ftorig'); });
    var ct = g.querySelector(':scope > .mx-ftct'); if (ct && ct.dataset.l === L && ct.firstElementChild) { if (g.lastElementChild !== ct) g.appendChild(ct); return; }
    if (!ct) { ct = D.createElement('div'); ct.className = 'mx-ftct'; } ct.dataset.l = L;
    var ic = function (d) { return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
    var PH = '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>', WA = '<path d="M3 21l1.6-5A9 9 0 1 1 8 19.4z"/><path d="M9 10c.5 2 2 3.5 4 4l1.2-1.2 2 1-.6 1.6c-3.5.2-7.2-3.5-7-7l1.6-.6 1 2z"/>', PIN = '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>', CLK = '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>';
    ct.innerHTML = '<h6>' + (ar ? 'تواصل معنا' : 'Contact us') + '</h6>' +
      '<a class="mx-ftr" href="tel:920031511">' + ic(PH) + '<span>' + (ar ? 'اتصال' : 'Call') + '</span><bdi dir="ltr">920031511</bdi></a>' +
      '<a class="mx-ftr" href="https://wa.me/966920031511" target="_blank" rel="noopener">' + ic(WA) + '<span>' + (ar ? 'واتساب' : 'WhatsApp') + '</span><bdi dir="ltr">920031511</bdi></a>' +
      '<div class="mx-ftr">' + ic(PIN) + '<span>' + (ar ? 'الأحساء، طريق الملك عبدالله، بجوار لولو' : 'Al-Ahsa, King Abdullah Road, next to LuLu') + '</span></div>' +
      '<div class="mx-ftr mx-fthr">' + ic(CLK) + '<span>' + (ar ? 'السبت إلى الخميس' : 'Saturday to Thursday') + '<br><small>' + (ar ? '10:00 صباحًا إلى 11:00 مساءً · الجمعة مغلق' : '10:00 am to 11:00 pm · Friday closed') + '</small></span></div>';
    g.appendChild(ct); }
  /* V18e-2: BMI InBody band — the upright clinic photo (the device packshot reads sideways when cropped wide);
     numbers stay with their unit: «3 أيام» never splits (footer), «-3.8 %» → «-3.8%» (account/main) */
  function bmIb() { D.querySelectorAll('main .bm-ib > img').forEach(function (im) { var to = IM + 'v11/px-7659869-1600.webp'; if (/devx\/photos\/inbody|u-72/.test(im.getAttribute('src') || '')) { im.removeAttribute('srcset'); im.setAttribute('src', to); } }); }
  function nbsp() { [D.querySelector('footer'), D.querySelector('main')].forEach(function (root, i) { if (!root) return; var w = D.createTreeWalker(root, NodeFilter.SHOW_TEXT), t, n = 0;
    while ((t = w.nextNode()) && n++ < 12000) { var v = t.nodeValue; if (!/\d\s/.test(v)) continue; var nv = v;
      /* V18e: shop-x owns the text of footer promise links (.sx-fta) and rewrites it when it differs → no nbsp there; keep «3 أيام» together with a no-wrap span (same textContent, so shop-x is satisfied) */
      var pe = t.parentElement; if (pe && pe.closest('.sx-fta')) { if (i === 0 && !pe.classList.contains('mx-nw')) { var mm = /(\d+)[ \t]+(أيام|يوم|يومًا|days?|working days)/.exec(v); if (mm) { var r = t.splitText(mm.index); r.splitText(mm[0].length); var sp = D.createElement('span'); sp.className = 'mx-nw'; r.parentNode.insertBefore(sp, r); sp.appendChild(r); } } continue; }
      if (i === 0) nv = nv.replace(/(\d+)[ \t]+(أيام|يوم|يومًا|days?|working days)/g, '$1 $2');
      nv = nv.replace(/(\d)[  ]+%/g, '$1%'); if (nv !== v) t.nodeValue = nv; } }); }
  /* V18e-2 (owner rule): in ARABIC the shop is «متجر ريبودي» everywhere (never «ريبودي شوب» / «ريبودي برايم»); English stays «Rebody Shop».
     Kashida-tolerant; a prefix letter stays attached («لريبودي شوب» → «لمتجر ريبودي»); banner titles get the one-word kashida «متـــجر ريبودي». */
  var KJ = function (w) { return w.split('').join('ـ*'); };
  var SHOP_RX = new RegExp('(^|[^ء-يـ])([وفبلك]?)' + KJ('ريبودي') + 'ـ*\\s+(?:' + KJ('شوب') + '|' + KJ('برايم') + ')ـ*(?![ء-ي])', 'g');
  var BN_T = '.sx-hero h1, .hx2-hero h1, .pm-hero h1, .xo-top h1, .pt-hero h1, .phero h1, #pgTitle';
  function shopAr() { if (!isAr()) return; var w = D.createTreeWalker(D.body, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var e = n.parentElement; return e && !e.closest('head,script,style,noscript,template,textarea,link') ? 1 : 2; } }), t, n = 0;
    while ((t = w.nextNode()) && n++ < 15000) { var v = t.nodeValue; if (v.indexOf('ي') < 0 || !/ش[ـ]*و|ب[ـ]*ر[ـ]*ا/.test(v)) continue; var p = t.parentElement; if (!p || p.closest('script,style,textarea,input')) continue;
      SHOP_RX.lastIndex = 0; if (!SHOP_RX.test(v)) continue; SHOP_RX.lastIndex = 0;
      var big = p.matches(BN_T) && /^ريبودي\s+(شوب|برايم)$/.test(v.replace(/ـ/g, '').trim());
      var nv = big ? (v.replace(SHOP_RX, '$1$2متـــجر ريبودي')) : v.replace(SHOP_RX, '$1$2متجر ريبودي'); if (nv !== v) t.nodeValue = nv; }
    D.querySelectorAll('[alt*="ريبودي"], [title*="ريبودي"], [aria-label*="ريبودي"], [placeholder*="ريبودي"]').forEach(function (e) { ['alt', 'title', 'aria-label', 'placeholder'].forEach(function (a) { var v = e.getAttribute(a); if (!v) return; SHOP_RX.lastIndex = 0; var nv = v.replace(SHOP_RX, '$1$2متجر ريبودي'); if (nv !== v) e.setAttribute(a, nv); }); });
    SHOP_RX.lastIndex = 0; var dt = D.title, nt = dt.replace(SHOP_RX, '$1$2متجر ريبودي'); if (nt !== dt) D.title = nt; }
  /* V18e-3 (owner: «ريبودي X» = «حاجات غريبة»): the X brand is dropped — AR «العروض», EN «Offers»; «Mifflin-St Jeor» kept on one line */
  var RBX = /^\s*(?:عـ*رـ*وـ*ض\s+)?رـ*يـ*بـ*وـ*دـ*ي\s*X\s*$|^\s*(?:(?:Rebody\s+)?Offers\s+)?Rebody\s*X\s*$|^\s*Rebody\s+offers\s*X\s*$|^\s*Rebody\s*X?\s*offers\s*$/i;
  function noX() { var ar = isAr(), to = ar ? 'العروض' : 'Offers';
    D.querySelectorAll('main span.rbx, header span.rbx, nav span.rbx, #mnav span.rbx, footer span.rbx, #modal span.rbx').forEach(function (x) { var p = x.parentElement; if (!p || p.closest('head,script,style,noscript,template')) return; if (RBX.test(p.textContent)) { p.textContent = to; } else if (x.textContent.trim() === 'X') x.remove(); });
    D.querySelectorAll('main :is(h2,h3,h4,b,strong)').forEach(function (e) { if (e.children.length || e.childNodes.length < 2) return; if (/^\s*Rebody\s+offers\s*$/i.test(e.textContent)) e.textContent = 'Offers'; else if (/^\s*(عروض\s+)?ريبودي\s*$/.test(e.textContent.replace(/ـ/g, '')) && /عروض/.test(e.textContent)) e.textContent = 'العروض'; });
    var w = D.createTreeWalker(D.body, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var e = n.parentElement; return e && !e.closest('head,script,style,noscript,template,textarea,link') ? 1 : 2; } }), t, L = [], n = 0; while ((t = w.nextNode()) && n++ < 15000) { var v = t.nodeValue; if (/^\s*Rebody\s+offers\s*$/i.test(v)) { if (t.nodeValue.trim() !== 'Offers') t.nodeValue = 'Offers'; } else if (/X/.test(v) && /(ريبودي|Rebody)\s*X\b/.test(v.replace(/ـ/g, ''))) L.push(t); else if (v.indexOf('Mifflin') >= 0 && !(t.parentElement && t.parentElement.closest('bdi.mx-nw'))) L.push(t); }
    L.forEach(function (t) { var v = t.nodeValue;
      if (v.indexOf('Mifflin') >= 0 && !/(ريبودي|Rebody)\s*X/.test(v)) { var m = v.match(/Mifflin[\s‐-―-]*St\.?\s*Jeor/); if (!m) return; var i = m.index, a = D.createTextNode(v.slice(0, i)), b = D.createElement('bdi'), c = D.createTextNode(v.slice(i + m[0].length)); b.className = 'mx-nw'; b.dir = 'ltr'; b.textContent = 'Mifflin-St Jeor'; t.parentNode.insertBefore(a, t); t.parentNode.insertBefore(b, t); t.parentNode.insertBefore(c, t); t.remove(); return; }
      var nv = v.replace(/(?:عـ*رـ*وـ*ض\s+)?رـ*يـ*بـ*وـ*دـ*ي\s*X\b/g, 'العروض').replace(/\bRebody\s+offers\s+X\b/gi, 'Offers').replace(/\b(?:(?:Rebody\s+)?Offers\s+)?Rebody\s*X\b/g, 'Offers'); if (nv !== v) t.nodeValue = nv; });
    D.querySelectorAll('[alt*=" X"], [title*=" X"], [aria-label*=" X"]').forEach(function (e) { ['alt', 'title', 'aria-label'].forEach(function (a) { var v = e.getAttribute(a); if (!v) return; var nv = v.replace(/(?:عروض\s+)?ريبودي\s*X\b/g, 'العروض').replace(/\b(?:(?:Rebody\s+)?Offers\s+)?Rebody\s*X\b/g, 'Offers'); if (nv !== v) e.setAttribute(a, nv); }); }); }
  /* ===== ACCT2 (owner, Noon-style account on phones): a hub of grouped rows over the existing tabs; every tab is still reachable ===== */
  var SV = function (d) { return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var AI = { cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', file: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>', chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/>', home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>', watch: '<rect x="7" y="6" width="10" height="12" rx="3"/><path d="M9 6l1-3h4l1 3M9 18l1 3h4l1-3"/>', chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z"/>', pin: '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', ret: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>', out: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>', bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>', heart: '<path d="M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/>', help: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5M12 16.5v.01"/>', ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/>', wa: '<path d="M3 21l1.6-5A9 9 0 1 1 8 19.4z"/><path d="M9 10c.5 2 2 3.5 4 4l1.2-1.2 2 1-.6 1.6c-3.5.2-7.2-3.5-7-7l1.6-.6 1 2z"/>' };
  var CHEV = '<span class="mx-ach" aria-hidden="true"></span>';
  var hx = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function prodImg(id) { var R = window.REBODY || {}, it = (R.prime || []).filter(function (x) { return x.id === id || 'p-' + x.id === id; })[0]; var im = it ? (it.img || it.id) : String(id).replace(/^p-/, ''); return /\//.test(im) ? im : 'assets/products/' + im + '.webp'; }
  function wishList() { var w = []; try { w = JSON.parse(localStorage.getItem('rb3_wish') || '[]') || []; } catch (e) {} if (!Array.isArray(w)) w = Object.keys(w || {});
    return w.map(function (x) { return typeof x === 'string' ? prodImg(x) : (x && (x.img && /\//.test(x.img) ? x.img : prodImg(x.id || x.img || ''))); }).filter(Boolean); }
  function acHub() { var A = D.getElementById('acct'), P = A && A.querySelector('.ppx'); if (!A) return; var hub = A.querySelector(':scope .mx-ah');
    if (!P || !mob()) { if (hub) hub.style.display = 'none'; return; } if (hub) hub.style.removeProperty('display');
    var ar = isAr(), T = function (a, e) { return ar ? a : e; }, auth = {}; try { auth = JSON.parse(localStorage.getItem('rb_auth') || '{}') || {}; } catch (e) {}
    var name = ((P.querySelector('.pp-id h2') || {}).textContent || '').trim(), first = name.split(/\s+/)[0] || '', ini = name.split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join('');
    var pp = P.querySelector('.pp-id p'), sub = auth.email || auth.phone || (pp && pp.firstElementChild ? pp.firstElementChild.textContent : (pp ? pp.textContent : '')).trim();
    var nextA = ''; [].forEach.call(P.querySelectorAll('.pp-stats > div'), function (d) { if (/الموعد القادم|Next appointment/i.test((d.querySelector('small') || {}).textContent || '')) nextA = (d.querySelector('b') || {}).textContent || ''; });
    var med = auth.type === 'medical', wish = wishList(), ord = ['marine', 'ananas', 'greencoffee'].map(prodImg);
    var sig = [ar, name, sub, nextA, med, wish.join(','), H.dataset.theme].join('|'); var place = function () { var bk = A.querySelector('.mx-aback'); if (!bk) { bk = D.createElement('button'); bk.type = 'button'; bk.className = 'mx-aback'; } if (P.previousElementSibling !== bk) P.before(bk); if (bk.previousElementSibling !== hub) bk.before(hub); var bt = T('حسابي', 'My account'); if (bk.textContent !== bt) bk.textContent = bt; };
    if (hub && hub.dataset.sig === sig) { place(); return; }
    if (!hub) { hub = D.createElement('div'); hub.className = 'mx-ah'; } hub.dataset.sig = sig;
    var row = function (ic, lab, attrs, val, cls) { return '<button type="button" class="mx-ar' + (cls ? ' ' + cls : '') + '" ' + attrs + '>' + SV(AI[ic]) + '<span class="mx-al">' + hx(lab) + '</span>' + (val ? '<span class="mx-av">' + hx(val) + '</span>' : '') + (cls === 'mx-aout' ? '' : CHEV) + '</button>'; };
    var thumbs = function (list, empty) { return list.length ? '<span class="mx-ath">' + list.slice(0, 3).map(function (u) { return '<img src="' + hx(u) + '" alt="" loading="lazy" onerror="this.remove()">'; }).join('') + '</span>' : '<span class="mx-aem">' + hx(empty) + '</span>'; };
    var soc = [].map.call(D.querySelectorAll('footer .plx-soc a[href*="instagram"]'), function (a) { return a.href; })[0] || 'https://www.instagram.com/rebodyinc';
    hub.innerHTML =
      '<section class="mx-ag mx-apf"><span class="mx-aav" aria-hidden="true">' + hx(ini || '•') + '</span><span class="mx-apt"><b>' + hx(T('أهلًا ', 'Hello ') + first) + '</b><small dir="auto">' + hx(sub || '') + '</small></span><button type="button" class="mx-aed" data-mxdt="profile" aria-label="' + T('تعديل البيانات', 'Edit details') + '">' + SV(AI.edit) + '</button></section>' +
      '<div class="mx-atl"><button type="button" class="mx-ag mx-at" data-mxdt="orders"><b>' + SV(AI.bag) + T('طلباتي', 'My orders') + '</b>' + thumbs(ord, T('لا توجد طلبات بعد', 'No orders yet')) + '</button>' +
      '<button type="button" class="mx-ag mx-at" data-mxwish="1"><b>' + SV(AI.heart) + T('المفضلة', 'Wishlist') + '</b>' + thumbs(wish, T('لا توجد عناصر بعد', 'No items yet')) + '</button></div>' +
      (med ? '<h3 class="mx-agh">' + T('رحلتي في العيادة', 'My clinic journey') + '</h3><section class="mx-ag">' + row('cal', T('موعدي القادم', 'Next appointment'), 'data-mxdt="appt"', nextA) + row('chat', T('اسأل ملفك (مساعد ذكي)', 'Ask your file (AI)'), 'data-mxdt="ai"') + row('file', T('ملفي الطبي', 'My medical file'), 'data-mxdt="med"') + row('chart', T('نتائج InBody', 'InBody results'), 'data-mxdt="metrics"') + row('route', T('خطتي', 'My plan'), 'data-mxdt="journey"') + row('doc', T('المستندات', 'Documents'), 'data-mxdt="docs"') + row('chat', T('فريق الرعاية', 'Care team'), 'data-mxdt="msg"') + row('watch', T('الساعة والتطبيقات', 'Watch and apps'), 'data-mxdt="devices"') + row('home', T('ملخص حسابي', 'Account overview'), 'data-mxdt="home"') + '</section>' : '') +
      '<h3 class="mx-agh">' + T('الإعدادات', 'Settings') + '</h3><section class="mx-ag">' + row('user', T('بيانات الحساب', 'Account details'), 'data-mxdt="profile"') + row('pin', T('العناوين', 'Addresses'), 'data-mxdt="profile" data-mxto="addr"') + row('ret', T('المرتجعات', 'Returns'), 'data-mxhref="#returns"') +
      '<div class="mx-ar mx-alng">' + SV(AI.globe) + '<span class="mx-al">' + T('اللغة', 'Language') + '</span><span class="mx-aseg" role="group"><button type="button" data-mxl="ar" aria-pressed="' + ar + '">العربية</button><button type="button" data-mxl="en" aria-pressed="' + !ar + '">English</button></span></div>' +
      '<div class="mx-ar">' + '<span class="mx-aflag" aria-hidden="true">🇸🇦</span><span class="mx-al">' + T('البلد', 'Country') + '</span><span class="mx-av">' + T('السعودية', 'Saudi Arabia') + '</span></div>' +
      row('out', T('تسجيل الخروج', 'Sign out'), 'data-mxout="1"', '', 'mx-aout') + '</section>' +
      '<nav class="mx-apol" aria-label="' + T('السياسات', 'Policies') + '"><a href="#shipping">' + T('الشحن والتوصيل', 'Shipping') + '</a><a href="#returns">' + T('الإرجاع والاستبدال', 'Returns') + '</a><a href="#faq-shop">' + T('الأسئلة الشائعة', 'FAQ') + '</a></nav>' +
      '<div class="mx-asoc"><a href="' + hx(soc) + '" target="_blank" rel="noopener" aria-label="Instagram">' + SV(AI.ig) + '</a><a href="https://wa.me/966920031511" target="_blank" rel="noopener" aria-label="' + T('واتساب 920031511', 'WhatsApp 920031511') + '">' + SV(AI.wa) + '</a></div>' +
      '<p class="mx-acp">© ' + new Date().getFullYear() + ' ' + T('ريبودي', 'Rebody') + '</p>';
    place(); }
  function acOpen(dt, to) { var A = D.getElementById('acct'); if (!A) return; A.classList.add('mx-adet'); var b = D.querySelector('#acct .pp-nav [data-dt="' + dt + '"]'); if (b) b.click(); scrollTo(0, 0);
    if (to === 'addr') setTimeout(function () { var h = [].filter.call(D.querySelectorAll('#acct .pp-body h3'), function (x) { return /عنوان التوصيل|Delivery address|Address/i.test(x.textContent); })[0]; if (h) h.scrollIntoView({ block: 'start' }); }, 450); }
  D.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('#acct .mx-ah [data-mxdt], #acct .mx-ah [data-mxhref], #acct .mx-ah [data-mxout], #acct .mx-ah [data-mxl], #acct .mx-ah [data-mxwish], #acct .mx-aback'); if (!t) return;
    if (t.classList.contains('mx-aback')) { D.getElementById('acct').classList.remove('mx-adet'); scrollTo(0, 0); return; }
    if (t.dataset.mxdt) return acOpen(t.dataset.mxdt, t.dataset.mxto);
    if (t.dataset.mxhref) { location.hash = t.dataset.mxhref; return; }
    if (t.dataset.mxout) { var o = D.querySelector('#acct .plx-out'); if (o) o.click(); return; }
    if (t.dataset.mxl) { var lb = D.querySelector('#langSeg button[data-lang="' + t.dataset.mxl + '"]'); if (lb) lb.click(); return; }
    if (t.dataset.mxwish) { var wl = D.querySelector('#rbTab [data-k="wish"], a[href="#wishlist"], [data-wish-open]'); if (wl) wl.click(); else location.hash = '#prime'; } });
  addEventListener('hashchange', function () { var A = D.getElementById('acct'); if (A && location.hash === '#account') A.classList.remove('mx-adet'); });
  /* floating help: WhatsApp 920031511, above the tab bar, account page on phones */
  function acHelp() { var on = mob() && /^#account/.test(location.hash) && !!D.querySelector('#acct .ppx'), b = D.getElementById('mxHelp');
    if (!b && on) { b = D.createElement('a'); b.id = 'mxHelp'; b.href = 'https://wa.me/966920031511'; b.target = '_blank'; b.rel = 'noopener'; D.body.appendChild(b); }
    if (!b) return; var t = isAr() ? 'تحتاج مساعدة؟' : 'Need help?'; if (b.dataset.t !== t) { b.dataset.t = t; b.innerHTML = SV(AI.help) + '<span>' + t + '</span>'; b.setAttribute('aria-label', t + ' WhatsApp 920031511'); }
    if (b.hidden === on) b.hidden = !on; }
  function run() { [mbar, acHub, acHelp, noX, ftMob, bmIb, nbsp, shopAr, dtFit, labels, bkProg, svDup, svCur, heroPics, wmSwap, bareClips, kjStrip, pxNames, sess, words, noInvent, loneSpan, fileNo].forEach(function (f) { try { f(); } catch (e) { (window.__mxErr = window.__mxErr || []).push('v18d ' + f.name + ': ' + e.message); } }); }
  window.__mxV18d = run;
  var t = 0; function soon(ms) { clearTimeout(t); t = setTimeout(run, ms || 300); }
  var mt = 0; new MutationObserver(function () { if (mt) return; mt = setTimeout(function () { mt = 0; run(); }, 500); }).observe(D.body, { childList: true, subtree: true, characterData: true });
  addEventListener('hashchange', function () { soon(400); [1800, 3500, 6000].forEach(function (ms) { setTimeout(run, ms); }); });
  addEventListener('load', function () { [900, 2600, 4500, 8000].forEach(function (ms) { setTimeout(run, ms); }); });
  if (D.readyState !== 'loading') soon(50); else D.addEventListener('DOMContentLoaded', function () { soon(50); });
})();
