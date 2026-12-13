/* =====================================================================
   ACCT3 — phone account settings, addresses, returns (13 Dec 2026, طارق)
   Extends the Noon-style account hub that mobile-x.js builds (#acct .mx-ah) on phones (≤760px):
   - bottom sheets: Preferences (rb3_prefs), Account security, Country (Saudi Arabia only), Clear saved browsing data
   - full-screen pages: «عناويني» (rb3_addrs, Saudi address data from assets/data/sa-addr.json + sa-d-<id>.json,
     the same files addr-x.js uses) and «المرتجعات» (rb3_returns, empty in the demo)
   Rules: never edits other files; writes only when a value differs; one throttled observer; no network calls
   except the two local address data files; WhatsApp 920031511 only; no invented addresses or returns.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__acctX) return; window.__acctX = 1;
  var D = document, H = D.documentElement;
  var WA = 'https://wa.me/966920031511', PHONE = '920031511', BASE = 'assets/data/';
  var DEL_REQ = false;   /* «طلب حذف الحساب» row: set false to hide it */
  var mq = matchMedia('(max-width:760px)');
  function mob() { return mq.matches; }
  function isAr() { return (H.lang || '').slice(0, 2) === 'ar'; }
  function T(a, e) { return isAr() ? a : e; }
  function hx(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function setTxt(el, v) { if (el && el.textContent !== v) el.textContent = v; }
  function setAt(el, k, v) { if (el && el.getAttribute(k) !== v) el.setAttribute(k, v); }

  /* ---------- icons (same stroke style as the hub) ---------- */
  var SV = function (d, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 20) + '" height="' + (s || 20) + '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var IC = {
    prefs: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    erase: '<path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
    laptop: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    work: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
    pin: '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    share: '<path d="M12 15V3"/><path d="m7 8 5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
    more: '<circle cx="12" cy="5" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="19" r="1.3" fill="currentColor"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    ret: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
    box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
    wa: '<path d="M3 21l1.6-5A9 9 0 1 1 8 19.4z"/><path d="M9 10c.5 2 2 3.5 4 4l1.2-1.2 2 1-.6 1.6c-3.5.2-7.2-3.5-7-7l1.6-.6 1 2z"/>',
    chev: '<path d="M6 9l6 6 6-6"/>',
    check: '<path d="M5 12l5 5 9-10"/>'
  };

  /* ---------- toast (own, above sheets and the sticky bars) ---------- */
  var tT = 0;
  function toast(m) { var t = D.getElementById('axToast'); if (!t) { t = D.createElement('div'); t.id = 'axToast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); D.body.appendChild(t); }
    t.textContent = m; t.classList.remove('show'); void t.offsetWidth; t.classList.add('show'); clearTimeout(tT); tT = setTimeout(function () { t.classList.remove('show'); }, 2600); }
  window.AXToast = toast;

  /* ---------- page lock while a sheet or a page is open (tab bar hidden, page does not move) ---------- */
  function lockSync() { var on = !!(D.querySelector('#axRoot .ax-sh') || D.querySelector('#axView:not([hidden])')); if (H.classList.contains('ax-lock') !== on) H.classList.toggle('ax-lock', on); }

  /* ---------- bottom sheets (stack) ---------- */
  var stack = [];
  function root() { var r = D.getElementById('axRoot'); if (!r) { r = D.createElement('div'); r.id = 'axRoot'; D.body.appendChild(r); } return r; }
  /* o = { id, title, body (html), foot (html), cls, onMount(sheet), onClose() } */
  function sheet(o) {
    var r = root(), bd = D.createElement('div'), sh = D.createElement('section'), hid = 'axT' + Date.now();
    bd.className = 'ax-bd'; sh.className = 'ax-sh' + (o.cls ? ' ' + o.cls : ''); sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.setAttribute('aria-labelledby', hid);
    sh.setAttribute('data-lenis-prevent', ''); sh.tabIndex = -1; if (o.id) sh.dataset.ax = o.id;
    sh.innerHTML = '<div class="ax-hd"><span class="ax-grab" aria-hidden="true"></span><h2 id="' + hid + '">' + hx(o.title) + '</h2><button type="button" class="ax-x" aria-label="' + T('إغلاق', 'Close') + '">' + SV(IC.x) + '</button></div>' +
      '<div class="ax-body" data-lenis-prevent>' + (o.body || '') + '</div>' + (o.foot ? '<div class="ax-ft">' + o.foot + '</div>' : '');
    var ent = { bd: bd, sh: sh, o: o, from: D.activeElement };
    stack.push(ent); r.appendChild(bd); r.appendChild(sh); lockSync();
    requestAnimationFrame(function () { bd.classList.add('in'); sh.classList.add('in'); try { sh.focus({ preventScroll: true }); } catch (e) {} });
    bd.addEventListener('click', function () { closeSheet(ent); });
    sh.querySelector('.ax-x').addEventListener('click', function () { closeSheet(ent); });
    drag(sh, ent);
    if (o.onMount) o.onMount(sh, ent);
    return ent;
  }
  function closeSheet(ent, keepFocus) { ent = ent || stack[stack.length - 1]; if (!ent) return; var i = stack.indexOf(ent); if (i < 0) return; stack.splice(i, 1);
    ent.bd.classList.remove('in'); ent.sh.classList.remove('in'); ent.sh.classList.add('out');
    setTimeout(function () { ent.bd.remove(); ent.sh.remove(); lockSync(); }, 220);
    if (ent.o.onClose) try { ent.o.onClose(); } catch (e) {}
    if (!keepFocus && ent.from && ent.from.focus && D.contains(ent.from)) try { ent.from.focus({ preventScroll: true }); } catch (e) {} }
  function closeAll() { while (stack.length) closeSheet(stack[stack.length - 1], true); }
  /* drag the handle / header down to close */
  function drag(sh, ent) { var hd = sh.querySelector('.ax-hd'), y0 = null, dy = 0;
    hd.addEventListener('pointerdown', function (e) { if (e.target.closest('.ax-x')) return; y0 = e.clientY; dy = 0; sh.style.transition = 'none'; try { hd.setPointerCapture(e.pointerId); } catch (x) {} });
    hd.addEventListener('pointermove', function (e) { if (y0 == null) return; dy = Math.max(0, e.clientY - y0); sh.style.transform = 'translateY(' + dy + 'px)'; });
    var end = function () { if (y0 == null) return; y0 = null; sh.style.transition = ''; sh.style.transform = ''; if (dy > 90) closeSheet(ent); };
    hd.addEventListener('pointerup', end); hd.addEventListener('pointercancel', end); }
  D.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return;
    if (stack.length) { e.preventDefault(); closeSheet(); return; }
    var v = D.getElementById('axView'); if (v && !v.hidden) { e.preventDefault(); history.back(); } });
  /* keep Tab inside the top sheet */
  D.addEventListener('keydown', function (e) { if (e.key !== 'Tab' || !stack.length) return; var sh = stack[stack.length - 1].sh, f = [].filter.call(sh.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'), function (x) { return !x.disabled && x.offsetParent !== null; });
    if (!f.length) return; var a = f[0], z = f[f.length - 1]; if (e.shiftKey && (D.activeElement === a || D.activeElement === sh)) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && D.activeElement === z) { e.preventDefault(); a.focus(); } });

  function sw(id, on, label) { return '<label class="ax-tg"><span>' + hx(label) + '</span><input type="checkbox" role="switch" data-k="' + id + '"' + (on ? ' checked' : '') + '><i aria-hidden="true"></i></label>'; }
  function confirmSheet(title, text, okLabel, onOk, danger) {
    return sheet({ id: 'confirm', title: title, cls: 'ax-sm', body: '<p class="ax-p">' + text + '</p>',
      foot: '<button type="button" class="ax-btn ax-ghost" data-ax-c="0">' + T('إلغاء', 'Cancel') + '</button><button type="button" class="ax-btn ' + (danger ? 'ax-red' : 'ax-main') + '" data-ax-c="1">' + hx(okLabel) + '</button>',
      onMount: function (sh, ent) { sh.querySelector('[data-ax-c="0"]').onclick = function () { closeSheet(ent); }; sh.querySelector('[data-ax-c="1"]').onclick = function () { closeSheet(ent, true); onOk(); }; } });
  }
  function waOpen(text) { var u = WA + '?text=' + encodeURIComponent(text); var w = window.open(u, '_blank', 'noopener'); if (!w) location.href = u; }

  /* ======================= A1) Preferences ======================= */
  var PDEF = { lang: 'ar', n_orders: true, n_appts: true, n_offers: false, c_email: true, c_sms: true, c_wa: true };
  function prefsSheet() { var p = Object.assign({}, PDEF, { lang: isAr() ? 'ar' : 'en' }, jget('rb3_prefs', {}) || {});
    sheet({ id: 'prefs', title: T('التفضيلات', 'Preferences'),
      body: '<h3 class="ax-sub">' + T('لغة التواصل', 'Communication language') + '</h3>' +
        '<div class="ax-seg" role="radiogroup" aria-label="' + T('لغة التواصل', 'Communication language') + '"><button type="button" role="radio" data-l="ar" aria-checked="' + (p.lang === 'ar') + '">العربية</button><button type="button" role="radio" data-l="en" aria-checked="' + (p.lang === 'en') + '">English</button></div>' +
        '<h3 class="ax-sub">' + T('الإشعارات', 'Notifications') + '</h3><div class="ax-list">' + sw('n_orders', p.n_orders, T('الطلبات والتوصيل', 'Orders and delivery')) + sw('n_appts', p.n_appts, T('المواعيد والتذكيرات', 'Appointments and reminders')) + sw('n_offers', p.n_offers, T('العروض والخصومات', 'Offers and discounts')) + '</div>' +
        '<h3 class="ax-sub">' + T('قنوات التواصل', 'Contact channels') + '</h3><div class="ax-list">' + sw('c_email', p.c_email, T('البريد الإلكتروني', 'Email')) + sw('c_sms', p.c_sms, T('الرسائل النصية', 'Text messages')) + sw('c_wa', p.c_wa, T('واتساب', 'WhatsApp')) + '</div>',
      foot: '<button type="button" class="ax-btn ax-ghost" data-ax-cancel>' + T('إلغاء', 'Cancel') + '</button><button type="button" class="ax-btn ax-main" data-ax-save>' + T('حفظ', 'Save') + '</button>',
      onMount: function (sh, ent) { var lang = p.lang;
        sh.querySelectorAll('.ax-seg [data-l]').forEach(function (b) { b.onclick = function () { lang = b.dataset.l; sh.querySelectorAll('.ax-seg [data-l]').forEach(function (x) { setAt(x, 'aria-checked', String(x === b)); }); }; });
        sh.querySelector('[data-ax-cancel]').onclick = function () { closeSheet(ent); };
        sh.querySelector('[data-ax-save]').onclick = function () { var o = { lang: lang }; sh.querySelectorAll('input[data-k]').forEach(function (i) { o[i.dataset.k] = i.checked; });
          jset('rb3_prefs', o); closeSheet(ent); toast(T('تم الحفظ', 'Saved')); }; } }); }

  /* ======================= A2) Account security ======================= */
  function devName() { var u = navigator.userAgent || '', os = /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android' : /Mac OS X/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : /Linux/.test(u) ? 'Linux' : '';
    var br = /Edg\//.test(u) ? 'Edge' : /SamsungBrowser/.test(u) ? 'Samsung Internet' : /CriOS|Chrome\//.test(u) ? 'Chrome' : /FxiOS|Firefox\//.test(u) ? 'Firefox' : /Safari\//.test(u) ? 'Safari' : '';
    return { t: [br, os].filter(Boolean).join(' · ') || T('هذا المتصفح', 'This browser'), m: /iPhone|Android|iPad/.test(u) }; }
  function signOut() { var o = D.querySelector('#acct .plx-out') || D.getElementById('acOut'); if (o) { o.click(); return true; } return false; }
  function securitySheet() { var d = devName();
    sheet({ id: 'sec', title: T('أمان الحساب', 'Account security'),
      body: '<p class="ax-note">' + T('تسجّل دخولك برمز تحقق يصلك في كل مرة، لذلك لا توجد كلمة مرور لحسابك.', 'You sign in with a one-time code each time, so your account has no password.') + '</p>' +
        '<h3 class="ax-sub">' + T('الأجهزة المسجّلة', 'Signed-in devices') + '</h3>' +
        '<div class="ax-list"><div class="ax-dev">' + SV(d.m ? IC.phone : IC.laptop, 22) + '<span class="ax-dvt"><b>' + T('هذا الجهاز', 'This device') + '</b><small dir="auto">' + hx(d.t) + ' · ' + T('نشط الآن', 'Active now') + '</small></span></div>' +
        '<button type="button" class="ax-row ax-redt" data-ax-out>' + SV('<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>') + '<span>' + T('تسجيل الخروج من هذا الجهاز', 'Sign out of this device') + '</span></button></div>' +
        (DEL_REQ ? '<h3 class="ax-sub">' + T('الحساب', 'Account') + '</h3><div class="ax-list"><button type="button" class="ax-row ax-redt" data-ax-del>' + SV(IC.trash) + '<span>' + T('طلب حذف الحساب', 'Request account deletion') + '</span></button></div>' : ''),
      onMount: function (sh, ent) {
        sh.querySelector('[data-ax-out]').onclick = function () { closeAll(); setTimeout(function () { if (!signOut()) toast(T('تعذّر تسجيل الخروج الآن', 'Could not sign out right now')); }, 240); };
        var dl = sh.querySelector('[data-ax-del]'); if (dl) dl.onclick = function () {
          confirmSheet(T('طلب حذف الحساب', 'Request account deletion'),
            T('سنعالج طلب حذف حسابك وبياناته وفق سياسة الخصوصية لدينا. عند المتابعة يفتح واتساب برسالة جاهزة إلى رقمنا الموحد <bdi dir="ltr">920031511</bdi> لتأكيد الطلب.', 'We will process your request to delete your account and its data under our privacy policy. Continue to open WhatsApp with a ready message to <bdi dir="ltr">920031511</bdi> to confirm it.'),
            T('متابعة عبر واتساب', 'Continue on WhatsApp'), function () { waOpen(T('السلام عليكم، أرغب في حذف حسابي في ريبودي وبياناته وفق سياسة الخصوصية.', 'Hello, I would like to delete my Rebody account and its data under your privacy policy.')); }, true); }; } }); }

  /* ======================= A3) Country ======================= */
  function countrySheet() {
    sheet({ id: 'cty', title: T('البلد', 'Country'), cls: 'ax-sm',
      body: '<div class="ax-list" role="radiogroup" aria-label="' + T('البلد', 'Country') + '"><button type="button" class="ax-row ax-cty" role="radio" aria-checked="true"><span class="ax-flag" aria-hidden="true">🇸🇦</span><span>' + T('المملكة العربية السعودية', 'Saudi Arabia') + '</span><i class="ax-radio" aria-hidden="true"></i></button></div>' +
        '<p class="ax-note">' + T('نخدم عملاءنا داخل المملكة العربية السعودية.', 'We serve our clients in Saudi Arabia.') + '</p>',
      onMount: function (sh, ent) { sh.querySelector('.ax-cty').onclick = function () { closeSheet(ent); }; } }); }

  /* ======================= A4) Clear saved browsing data ======================= */
  var KEEP = /^rb3_(lang|theme|cty|cur|auth|user|session|token|login)/;
  function clearSheet() {
    confirmSheet(T('مسح بيانات التصفح المحفوظة', 'Clear saved browsing data'),
      T('نمسح ما حفظه الموقع على هذا الجهاز، مثل المفضلة والعناوين والتفضيلات. لا يتأثر تسجيل دخولك ولا اللغة والمظهر.', 'This clears what the site saved on this device, such as your wishlist, addresses and preferences. Your sign-in, language and theme stay as they are.'),
      T('مسح', 'Clear'), function () { var ks = []; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('rb3_') === 0 && !KEEP.test(k)) ks.push(k); } ks.forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
        toast(T('تم مسح البيانات المحفوظة', 'Saved data cleared')); }, true); }

  /* ======================= full-screen pages (addresses, returns) ======================= */
  var viewK = '';
  function viewEl() { var v = D.getElementById('axView'); if (!v) { v = D.createElement('div'); v.id = 'axView'; v.hidden = true; v.setAttribute('data-lenis-prevent', ''); v.setAttribute('role', 'region'); D.body.appendChild(v); } return v; }
  function openView(k, push) { var v = viewEl(); viewK = k; renderView(); if (v.hidden) v.hidden = false; v.scrollTop = 0; lockSync();
    if (push !== false) try { history.pushState({ ax: k }, '', location.href); } catch (e) {}
    if (!v.hasAttribute('tabindex')) v.tabIndex = -1; setTimeout(function () { try { v.focus({ preventScroll: true }); } catch (e) {} }, 30); }
  function closeView() { var v = D.getElementById('axView'); if (!v || v.hidden) return; closeAll(); v.hidden = true; viewK = ''; lockSync(); if (pickCb) pickCb = null; }
  addEventListener('popstate', function () { var v = D.getElementById('axView'); if (v && !v.hidden) closeView(); });
  addEventListener('hashchange', function () { closeAll(); closeView(); });
  function renderView() { var v = viewEl(); if (viewK === 'addr') addrView(v); else if (viewK === 'ret') retView(v); }
  function head(title) { return '<header class="ax-vh"><button type="button" class="ax-back" aria-label="' + T('رجوع', 'Back') + '"><i aria-hidden="true"></i></button><h1>' + hx(title) + '</h1></header>'; }
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('#axView .ax-back'); if (!b) return; history.back(); setTimeout(function () { var v = D.getElementById('axView'); if (v && !v.hidden) closeView(); }, 350); });

  /* ======================= B) Addresses ======================= */
  var DATA = null, dataP = null, DIST = {}, distP = {};
  function loadData() { if (!dataP) dataP = fetch(BASE + 'sa-addr.json').then(function (r) { return r.json(); }).then(function (d) { DATA = { r: d.r, c: d.c, rById: {}, cById: {} }; d.r.forEach(function (r) { DATA.rById[r[0]] = r; }); d.c.forEach(function (c) { DATA.cById[c[0]] = c; }); return DATA; }); return dataP; }
  function loadDist(cid) { if (!distP[cid]) distP[cid] = (window.__rbDistAll || (window.__rbDistAll = fetch(BASE + 'sa-dist.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }))).then(function (all) { var a = all[String(cid)] || []; DIST[cid] = a; return a; }, function () { DIST[cid] = []; return []; }); return distP[cid]; }
  function nm(row, off) { if (!row) return ''; var v = String(row[off + (isAr() ? 0 : 1)] || ''); return v.replace(/(^|\s)ا ل/g, '$1ال').replace(/^['`ʿʾ’]+/, '').replace(/\s+/g, ' ').trim(); }
  /* popular cities first (same order as addr-x.js) */
  var POP = [3, 18, 13, 6, 14, 1, 15, 31, 12, 5, 62, 11, 113, 67, 227, 483, 10, 17, 3417, 1542, 2237, 2213];
  var LBL = [['المنزل', 'Home', 'home'], ['العمل', 'Work', 'work'], ['آخر', 'Other', 'pin']];
  function addrs() { var a = jget('rb3_addrs', []); return Array.isArray(a) ? a.filter(function (x) { return x && x.id; }) : []; }
  function saveAddrs(a) { if (a.length && !a.some(function (x) { return x.def; })) a[0].def = true; jset('rb3_addrs', a); }
  function defAddr() { var a = addrs(); return a.filter(function (x) { return x.def; })[0] || a[0] || null; }
  function cityOf(a) { return a ? (DATA && DATA.cById[a.c] ? nm(DATA.cById[a.c], 2) : a.cn || '') : ''; }
  function distOf(a) { if (!a) return ''; if (a.dt) return a.dt; var r = (DIST[a.c] || []).filter(function (d) { return d[0] === a.d; })[0]; return r ? nm(r, 1) : (a.dn || ''); }
  function line(a) { var dist = distOf(a); return [a.st, a.bld ? T('مبنى ', 'Bldg ') + a.bld : '', dist ? (isAr() && !/^حي\s/.test(dist) ? 'حي ' + dist : dist) : '', cityOf(a)].filter(Boolean).join(isAr() ? '، ' : ', '); }
  window.AXAddr = { list: addrs, def: defAddr, city: cityOf, line: line, ready: loadData };
  var addrQ = '', pickCb = null;
  function addrView(v) { var list = addrs(), q = addrQ.trim().toLowerCase();
    var need = list.filter(function (a) { return a.d && !DIST[a.c]; });
    if (!DATA || need.length) { loadData().then(function () { return Promise.all(need.map(function (a) { return loadDist(a.c); })); }).then(function () { if (viewK === 'addr') addrView(v); }); }
    var shown = q ? list.filter(function (a) { return (line(a) + ' ' + (a.name || '') + ' ' + (a.sa || '') + ' ' + LBL[a.lb || 0][0] + ' ' + LBL[a.lb || 0][1]).toLowerCase().indexOf(q) >= 0; }) : list;
    var card = function (a) { var lb = LBL[a.lb] || LBL[2];
      return '<article class="ax-ac' + (a.def ? ' def' : '') + '"' + (pickCb ? ' data-ax-pick="' + hx(a.id) + '" tabindex="0" role="button"' : '') + '><header><span class="ax-lb">' + SV(IC[lb[2]], 18) + '<b>' + hx(T(lb[0], lb[1])) + '</b></span>' + (a.def ? '<em class="ax-def">' + T('افتراضي', 'Default') + '</em>' : '') +
        '<button type="button" class="ax-more" data-ax-menu="' + hx(a.id) + '" aria-label="' + T('خيارات العنوان', 'Address options') + '">' + SV(IC.more) + '</button></header>' +
        '<p class="ax-al">' + hx(line(a)) + '</p>' + (a.sa ? '<p class="ax-sa"><small>' + T('العنوان المختصر', 'Short address') + '</small> <bdi dir="ltr">' + hx(a.sa) + '</bdi></p>' : '') +
        '<p class="ax-who"><span>' + hx(a.name || '') + '</span>' + (a.ph ? '<bdi dir="ltr">' + hx(a.ph) + '</bdi>' : '') + '</p></article>'; };
    var html = head(T('عناويني', 'My addresses')) + '<div class="ax-vb">' +
      '<label class="ax-search">' + SV(IC.search, 18) + '<input type="search" data-ax-q placeholder="' + T('ابحث في عناوينك', 'Search your addresses') + '" aria-label="' + T('ابحث في عناوينك', 'Search your addresses') + '" value="' + hx(addrQ) + '"></label>' +
      '<div class="ax-tiles"><button type="button" class="ax-tile" data-ax-add>' + SV(IC.plus) + '<span>' + T('أضف عنوانًا جديدًا', 'Add a new address') + '</span></button><button type="button" class="ax-tile" data-ax-share>' + SV(IC.share) + '<span>' + T('شارك عنوانًا', 'Share an address') + '</span></button></div>' +
      (pickCb && list.length ? '<p class="ax-note">' + T('اختر عنوان التوصيل لهذا الطلب.', 'Choose the delivery address for this order.') + '</p>' : '') +
      (list.length ? (shown.length ? '<div class="ax-acs">' + shown.map(card).join('') + '</div>' : '<p class="ax-empty-s">' + T('لا توجد نتائج', 'No results') + '</p>')
        : '<div class="ax-empty">' + '<span class="ax-eic">' + SV(IC.pin, 34) + '</span><h2>' + T('لا توجد عناوين محفوظة بعد', 'No saved addresses yet') + '</h2><p>' + T('أضف عنوانك ليصلك طلبك بسرعة في كل مرة.', 'Add your address so every order reaches you quickly.') + '</p><button type="button" class="ax-btn ax-main" data-ax-add>' + T('أضف عنوانًا جديدًا', 'Add a new address') + '</button></div>') +
      '</div>';
    var ae = D.activeElement, hadQ = ae && ae.matches && ae.matches('#axView [data-ax-q]'), pos = hadQ ? ae.selectionStart : 0;
    if (v.dataset.html !== html) { v.innerHTML = html; v.dataset.html = html; v.setAttribute('aria-label', T('عناويني', 'My addresses')); if (hadQ) { var qi = v.querySelector('[data-ax-q]'); qi.focus(); try { qi.setSelectionRange(pos, pos); } catch (e) {} } } }
  D.addEventListener('input', function (e) { if (e.target.matches && e.target.matches('#axView [data-ax-q]')) { addrQ = e.target.value; addrView(viewEl()); } });
  D.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('#axView [data-ax-add], #axView [data-ax-share], #axView [data-ax-menu], #axView [data-ax-pick]'); if (!t) return;
    if (t.hasAttribute('data-ax-add')) return addrForm(null);
    if (t.hasAttribute('data-ax-share')) return shareAddr();
    if (t.dataset.axMenu) { e.stopPropagation(); return addrMenu(t.dataset.axMenu); }
    if (t.dataset.axPick && pickCb) { var a = addrs().filter(function (x) { return x.id === t.dataset.axPick; })[0], cb = pickCb; pickCb = null; history.back(); setTimeout(function () { closeView(); cb(a); }, 300); } });
  D.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('#axView [data-ax-pick]')) { e.preventDefault(); e.target.click(); } });
  function shareAddr() { var a = defAddr(); if (!a) { toast(T('أضف عنوانًا أولًا', 'Add an address first')); return; }
    loadData().then(function () { return a.d ? loadDist(a.c) : null; }).then(function () { var txt = line(a) + (a.sa ? '\n' + T('العنوان المختصر: ', 'Short address: ') + a.sa : '');
      if (navigator.share) navigator.share({ title: T('عنواني', 'My address'), text: txt }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { toast(T('تم نسخ العنوان', 'Address copied')); }, function () { toast(txt); });
      else toast(txt); }); }
  function addrMenu(id) { var a = addrs().filter(function (x) { return x.id === id; })[0]; if (!a) return;
    sheet({ id: 'amenu', title: T(LBL[a.lb || 0][0], LBL[a.lb || 0][1]), cls: 'ax-sm',
      body: '<div class="ax-list"><button type="button" class="ax-row" data-m="edit">' + SV(IC.edit) + '<span>' + T('تعديل', 'Edit') + '</span></button>' +
        (a.def ? '' : '<button type="button" class="ax-row" data-m="def">' + SV(IC.star) + '<span>' + T('تعيين كافتراضي', 'Set as default') + '</span></button>') +
        '<button type="button" class="ax-row ax-redt" data-m="del">' + SV(IC.trash) + '<span>' + T('حذف', 'Delete') + '</span></button></div>',
      onMount: function (sh, ent) { sh.querySelectorAll('[data-m]').forEach(function (b) { b.onclick = function () { var m = b.dataset.m; closeSheet(ent, true);
        if (m === 'edit') addrForm(a);
        else if (m === 'def') { var l = addrs(); l.forEach(function (x) { x.def = x.id === id; }); saveAddrs(l); renderView(); toast(T('تم تعيين العنوان الافتراضي', 'Default address set')); }
        else confirmSheet(T('حذف العنوان', 'Delete address'), T('هل تريد حذف هذا العنوان من عناوينك؟', 'Delete this address from your addresses?'), T('حذف', 'Delete'), function () { saveAddrs(addrs().filter(function (x) { return x.id !== id; })); renderView(); toast(T('تم حذف العنوان', 'Address deleted')); }, true); }; }); } }); }

  /* address form: label, region → city → district (list, or typed when not listed), street, building, short address, name, phone */
  function addrForm(a) {
    var S = a ? Object.assign({}, a) : { lb: 0, def: !addrs().length };
    if (!a) { var nmH = (D.querySelector('#acct .pp-id h2') || {}).textContent || '', au = jget('rb_auth', {}) || {}; S.name = (au.name || nmH || '').trim(); var ph = String(au.phone || '').replace(/\D/g, '').replace(/^966/, '0'); if (/^05\d{8}$/.test(ph)) S.ph = ph; }
    var req = '<em class="ax-req" aria-hidden="true">*</em>', opt = ' <em class="ax-opt">' + T('(اختياري)', '(optional)') + '</em>';
    var fld = function (k, lab, inner, isReq, o2) { return '<div class="ax-f" data-f="' + k + '"><label class="ax-l" for="axF-' + k + '">' + lab + (isReq ? req : (o2 ? opt : '')) + '</label>' + inner + '<small class="ax-e" id="axE-' + k + '" hidden></small></div>'; };
    var inp = function (k, v, extra) { return '<input id="axF-' + k + '" data-k="' + k + '" value="' + hx(v || '') + '" aria-describedby="axE-' + k + '" ' + (extra || '') + '>'; };
    sheet({ id: 'aform', title: a ? T('تعديل العنوان', 'Edit address') : T('أضف عنوانًا جديدًا', 'Add a new address'), cls: 'ax-tall',
      body: '<div class="ax-f"><span class="ax-l">' + T('نوع العنوان', 'Address type') + '</span><div class="ax-pills" role="radiogroup" aria-label="' + T('نوع العنوان', 'Address type') + '">' + LBL.map(function (l, i) { return '<button type="button" role="radio" data-lb="' + i + '" aria-checked="' + ((S.lb || 0) === i) + '">' + SV(IC[l[2]], 18) + T(l[0], l[1]) + '</button>'; }).join('') + '</div></div>' +
        '<div class="ax-2">' + fld('r', T('المنطقة', 'Region'), '<div class="ax-selw" data-sel="r"></div>', 1) + fld('c', T('المدينة', 'City'), '<div class="ax-selw" data-sel="c"></div>', 1) + '</div>' +
        fld('d', T('الحي', 'District'), '<div class="ax-selw" data-sel="d"></div>' + inp('dt', S.dt, 'type="text" hidden autocomplete="address-level3" placeholder="' + T('اكتب اسم الحي', 'Type your district') + '"') + '<button type="button" class="ax-lnk" data-ax-dsw hidden></button>', 1) +
        '<div class="ax-2">' + fld('st', T('اسم الشارع', 'Street'), inp('st', S.st, 'type="text" autocomplete="address-line1"'), 1) + fld('bld', T('رقم المبنى', 'Building no.'), inp('bld', S.bld, 'type="text" inputmode="numeric" maxlength="4" dir="ltr"'), 1) + '</div>' +
        fld('sa', T('العنوان المختصر', 'Short address'), inp('sa', S.sa, 'type="text" dir="ltr" maxlength="8" autocapitalize="characters" spellcheck="false" placeholder="RRRD2929"'), 0, 1) +
        '<div class="ax-2">' + fld('name', T('اسم المستلم', 'Recipient name'), inp('name', S.name, 'type="text" autocomplete="name"'), 1) + fld('ph', T('رقم الجوال', 'Mobile number'), inp('ph', S.ph, 'type="tel" inputmode="tel" dir="ltr" maxlength="10" autocomplete="tel-national" placeholder="05XXXXXXXX"'), 1) + '</div>' +
        '<label class="ax-chk"><input type="checkbox" data-k="def"' + (S.def ? ' checked' : '') + '><span>' + T('تعيين كعنوان افتراضي', 'Set as default address') + '</span></label>',
      foot: '<button type="button" class="ax-btn ax-ghost" data-ax-cancel>' + T('إلغاء', 'Cancel') + '</button><button type="button" class="ax-btn ax-main" data-ax-save>' + T('حفظ العنوان', 'Save address') + '</button>',
      onMount: function (sh, ent) { var tried = false;
        var cities = function () { var pop = function (c) { var i = POP.indexOf(c[0]); return i < 0 ? 999 : i; };
          return DATA.c.filter(function (c) { return c[1] === S.r; }).sort(function (x, y) { return (pop(x) - pop(y)) || nm(x, 2).localeCompare(nm(y, 2), isAr() ? 'ar' : 'en'); }); };
        /* native <select>s: app.js turns them into the site's searchable dropdown (same look as the checkout) */
        var mkSel = function (k, opts, cur, ph, dis) { var w = sh.querySelector('[data-sel="' + k + '"]'), sig = k + '|' + cur + '|' + opts.length + '|' + (opts[0] || [''])[0] + '|' + dis + '|' + isAr(); if (w.dataset.sig === sig) return; w.dataset.sig = sig;
          w.innerHTML = '<select id="axF-' + k + '" data-k="' + k + '" aria-describedby="axE-' + k + '"' + (dis ? ' disabled' : '') + '><option value="">' + hx(ph) + '</option>' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(o[0]) === String(cur) ? ' selected' : '') + '>' + hx(o[1]) + '</option>'; }).join('') + (k === 'd' && opts.length ? '<option value="__txt">' + T('غير موجود؟ اكتبه', 'Not listed? Type it') + '</option>' : '') + '</select>'; };
        var paint = function () { if (!DATA) return;
          mkSel('r', DATA.r.map(function (r) { return [r[0], nm(r, 1)]; }), S.r || '', T('اختر المنطقة', 'Choose region'), false);
          mkSel('c', S.r ? cities().map(function (c) { return [c[0], nm(c, 2)]; }) : [], S.c || '', S.r ? T('اختر المدينة', 'Choose city') : T('اختر المنطقة أولًا', 'Choose the region first'), !S.r);
          var hasD = S.c && DATA.cById[S.c] && DATA.cById[S.c][6], list = hasD ? (DIST[S.c] || []) : [], txt = !!S.c && (S.dm === 'txt' || !hasD);
          mkSel('d', list.map(function (d) { return [d[0], nm(d, 1)]; }), S.d || '', !S.c ? T('اختر المدينة أولًا', 'Choose the city first') : hasD && !DIST[S.c] ? T('جارٍ التحميل…', 'Loading…') : T('اختر الحي', 'Choose district'), !S.c);
          var dw = sh.querySelector('[data-sel="d"]'), dt = sh.querySelector('[data-k="dt"]'), ds = sh.querySelector('[data-ax-dsw]');
          if (dw.hidden !== txt) dw.hidden = txt; if (dt.hidden !== !txt) dt.hidden = !txt; var swh = !(txt && hasD); if (ds.hidden !== swh) ds.hidden = swh; setTxt(ds, T('اختر من القائمة', 'Pick from the list'));
          if (tried) check(false); };
        var check = function (mark) { var bad = [], e = function (k, msg) { var f = sh.querySelector('[data-f="' + k + '"]'), er = sh.querySelector('#axE-' + k), ctl = f && (f.querySelector('[data-k="' + k + '"]:not([hidden])') || (k === 'd' ? f.querySelector('[data-k="dt"]:not([hidden]), .ns-btn, select') : null) || f.querySelector('.ns-btn, select'));
            if (f) f.classList.toggle('bad', !!msg); if (er) { setTxt(er, msg || ''); er.hidden = !msg; } if (ctl) { if (msg) ctl.setAttribute('aria-invalid', 'true'); else ctl.removeAttribute('aria-invalid'); } if (msg) bad.push(f); };
          var rq = T('هذا الحقل مطلوب', 'This field is required');
          e('r', S.r ? '' : T('اختر المنطقة', 'Choose your region')); e('c', S.c ? '' : T('اختر المدينة', 'Choose your city'));
          var txt = !sh.querySelector('[data-k="dt"]').hidden; e('d', (txt ? (S.dt || '').trim() : S.d) ? '' : T('اختر الحي أو اكتبه', 'Choose or type your district'));
          e('st', (S.st || '').trim() ? '' : rq); e('bld', !(S.bld || '').trim() ? rq : /^\d{4}$/.test(S.bld) ? '' : T('رقم المبنى 4 أرقام', 'Building number is 4 digits'));
          e('sa', !S.sa || /^[A-Z]{4}\d{4}$/.test(S.sa) ? '' : T('الصيغة 4 أحرف إنجليزية ثم 4 أرقام، مثل RRRD2929', 'Format: 4 English letters then 4 digits, e.g. RRRD2929'));
          e('name', (S.name || '').trim() ? '' : rq); e('ph', !(S.ph || '') ? rq : /^05\d{8}$/.test(S.ph) ? '' : T('رقم الجوال يبدأ بـ 05 ويتكوّن من 10 أرقام', 'Mobile number starts with 05 and has 10 digits'));
          if (mark && bad.length) { bad[0].scrollIntoView({ block: 'center' }); var c0 = bad[0].querySelector('input:not([hidden]), .ns-btn, select'); if (c0) try { c0.focus({ preventScroll: true }); } catch (x) {} }
          return !bad.length; };
        loadData().then(function () { if (S.c && DATA.cById[S.c] && DATA.cById[S.c][6]) return loadDist(S.c); }).then(paint);
        sh.addEventListener('change', function (ev) { var k = ev.target.dataset && ev.target.dataset.k, v = ev.target.value;
          if (k === 'r') { var r = +v || null; if (r !== S.r) { S.r = r; S.c = null; S.d = null; S.dt = ''; S.dm = ''; } paint(); }
          else if (k === 'c') { var c = +v || null; if (c !== S.c) { S.c = c; S.d = null; S.dt = ''; S.dm = ''; } paint(); if (S.c && DATA.cById[S.c][6]) loadDist(S.c).then(paint); }
          else if (k === 'd') { if (v === '__txt') { S.dm = 'txt'; S.d = null; paint(); var dt = sh.querySelector('[data-k="dt"]'); if (dt) dt.focus(); } else { S.d = +v || null; S.dm = ''; S.dt = ''; paint(); } }
          else if (k === 'def') S.def = ev.target.checked; });
        sh.addEventListener('input', function (ev) { var i = ev.target, k = i.dataset && i.dataset.k; if (!k || i.tagName !== 'INPUT' || i.type === 'checkbox') return; var v = i.value;
          if (k === 'bld' || k === 'ph') { var n = v.replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 1632; }).replace(/\D/g, '').slice(0, k === 'bld' ? 4 : 10); if (n !== v) i.value = v = n; }
          if (k === 'sa') { var s = v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8); if (s !== v) i.value = v = s; }
          S[k] = v; if (tried) check(false); });
        sh.querySelector('[data-ax-dsw]').onclick = function () { S.dm = ''; S.dt = ''; var dt = sh.querySelector('[data-k="dt"]'); dt.value = ''; paint(); };
        sh.querySelectorAll('[data-lb]').forEach(function (b) { b.onclick = function () { S.lb = +b.dataset.lb; sh.querySelectorAll('[data-lb]').forEach(function (x) { setAt(x, 'aria-checked', String(x === b)); }); }; });
        sh.querySelector('[data-ax-cancel]').onclick = function () { closeSheet(ent); };
        sh.querySelector('[data-ax-save]').onclick = function () { tried = true; if (!check(true)) return;
          var rec = { id: S.id || ('a' + Date.now().toString(36)), lb: S.lb || 0, r: S.r, c: S.c, cn: nm(DATA.cById[S.c], 2), d: S.dm === 'txt' ? null : S.d, dn: S.d ? distOf({ c: S.c, d: S.d }) : '', dt: S.dm === 'txt' ? (S.dt || '').trim() : '', st: (S.st || '').trim(), bld: S.bld, sa: S.sa || '', name: (S.name || '').trim(), ph: S.ph, def: !!S.def };
          var l = addrs(), i = -1; l.forEach(function (x, n) { if (x.id === rec.id) i = n; }); if (rec.def) l.forEach(function (x) { x.def = false; });
          if (i >= 0) l[i] = rec; else l.push(rec); saveAddrs(l); closeSheet(ent); renderView(); toast(T('تم حفظ العنوان', 'Address saved')); if (window.__axCartSync) window.__axCartSync(); }; } }); }

  /* ======================= C) Returns ======================= */
  var RF = { per: 3, st: '' };
  var RS = { proc: ['قيد المعالجة', 'In progress'], refd: ['تم الاسترداد', 'Refunded'], closed: ['مغلقة', 'Closed'] };
  function perLbl(n, short) { return isAr() ? (n === 12 ? 'آخر 12 شهرًا' : 'آخر ' + n + ' أشهر') : (short ? n + ' months' : 'Last ' + n + ' months'); }
  function rets() { var a = jget('rb3_returns', []); return Array.isArray(a) ? a : []; }
  function retView(v) { var all = rets(), now = Date.now(), lim = RF.per * 30.5 * 864e5;
    var shown = all.filter(function (r) { return (!r.at || now - r.at <= lim) && (!RF.st || r.st === RF.st); });
    var pill = function (k, lab) { return '<button type="button" class="ax-fp" data-rf="' + k + '" aria-pressed="' + (RF.st === k) + '">' + hx(lab) + '</button>'; };
    var card = function (r) { var st = RS[r.st] ? r.st : 'proc'; return '<article class="ax-rc st-' + st + '"><header><b>' + hx(T(RS[st][0], RS[st][1])) + '</b><small>' + T('رقم الطلب', 'Order no.') + ' <bdi dir="ltr">' + hx(r.no || '') + '</bdi></small></header>' +
      '<div class="ax-rp">' + (r.img ? '<img src="' + hx(r.img) + '" alt="" width="56" height="56" loading="lazy" onerror="this.remove()">' : '') + '<p>' + hx(r.name || '') + '</p></div>' +
      '<button type="button" class="ax-btn ax-ghost ax-full" data-ax-track="' + hx(r.no || '') + '">' + T('تتبّع الطلب', 'Track order') + '</button></article>'; };
    var html = head(T('المرتجعات', 'Returns')) + '<div class="ax-vb ax-rvb">' +
      '<div class="ax-fps">' + '<button type="button" class="ax-fp ax-fper" data-rper aria-haspopup="dialog">' + hx(perLbl(RF.per, true)) + SV(IC.chev, 14) + '</button>' + pill('proc', T(RS.proc[0], RS.proc[1])) + pill('refd', T(RS.refd[0], RS.refd[1])) + pill('closed', T(RS.closed[0], RS.closed[1])) + '</div>' +
      (shown.length ? '<div class="ax-rcs">' + shown.map(card).join('') + '</div>'
        : '<div class="ax-empty"><span class="ax-eic">' + SV(IC.box, 34) + '</span><h2>' + (all.length ? T('لا توجد مرتجعات بهذا التصنيف', 'No returns match this filter') : T('لا توجد مرتجعات بعد', 'No returns yet')) + '</h2><p>' + T('يمكنك طلب استرجاع المنتج غير المستخدم في تغليفه الأصلي خلال 14 يومًا من استلامه.', 'You can return an unused product in its original packaging within 14 days of delivery.') + '</p><a class="ax-lnk" href="#returns">' + T('سياسة الإرجاع والاستبدال', 'Returns and exchanges policy') + '</a></div>') +
      '</div><div class="ax-sticky"><button type="button" class="ax-btn ax-red ax-full" data-ax-newret>' + SV(IC.ret, 18) + T('طلب استرجاع جديد', 'New return request') + '</button></div>';
    if (v.dataset.html !== html) { v.innerHTML = html; v.dataset.html = html; v.setAttribute('aria-label', T('المرتجعات', 'Returns')); } }
  D.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('#axView [data-rf], #axView [data-rper], #axView [data-ax-newret], #axView [data-ax-track]'); if (!t) return;
    if (t.dataset.rf) { RF.st = RF.st === t.dataset.rf ? '' : t.dataset.rf; renderView(); return; }
    if (t.hasAttribute('data-rper')) { sheet({ id: 'rper', title: T('الفترة', 'Period'), cls: 'ax-sm', body: '<div class="ax-list" role="radiogroup">' + [3, 6, 12].map(function (n) { return '<button type="button" class="ax-row ax-cty" role="radio" data-n="' + n + '" aria-checked="' + (RF.per === n) + '"><span>' + hx(perLbl(n)) + '</span><i class="ax-radio" aria-hidden="true"></i></button>'; }).join('') + '</div>',
      onMount: function (sh, ent) { sh.querySelectorAll('[data-n]').forEach(function (b) { b.onclick = function () { RF.per = +b.dataset.n; closeSheet(ent); renderView(); }; }); } }); return; }
    if (t.dataset.axTrack) { waOpen(T('السلام عليكم، أرغب في متابعة حالة الاسترجاع للطلب رقم ', 'Hello, I would like to follow up on the return for order no. ') + t.dataset.axTrack); return; }
    newReturn(); });
  function newReturn() {
    sheet({ id: 'newret', title: T('طلب استرجاع جديد', 'New return request'),
      body: '<p class="ax-p">' + T('يمكنك إرجاع المنتج غير المستخدم في تغليفه الأصلي خلال 14 يومًا من استلامه. اكتب رقم طلبك وسيفتح واتساب برسالة جاهزة إلى <bdi dir="ltr">920031511</bdi>.', 'You can return an unused product in its original packaging within 14 days of delivery. Enter your order number and WhatsApp opens with a ready message to <bdi dir="ltr">920031511</bdi>.') + '</p>' +
        '<div class="ax-f" data-f="no"><label class="ax-l" for="axF-no">' + T('رقم الطلب', 'Order number') + '<em class="ax-req" aria-hidden="true">*</em></label><input id="axF-no" data-k="no" type="text" dir="ltr" inputmode="text" autocomplete="off" required aria-describedby="axE-no"><small class="ax-e" id="axE-no" hidden></small></div>',
      foot: '<button type="button" class="ax-btn ax-ghost" data-ax-cancel>' + T('إلغاء', 'Cancel') + '</button><button type="button" class="ax-btn ax-red" data-ax-go>' + SV(IC.wa, 18) + T('متابعة عبر واتساب', 'Continue on WhatsApp') + '</button>',
      onMount: function (sh, ent) { var i = sh.querySelector('#axF-no'), f = sh.querySelector('[data-f="no"]'), er = sh.querySelector('#axE-no');
        setTimeout(function () { try { i.focus(); } catch (e) {} }, 260);
        sh.querySelector('[data-ax-cancel]').onclick = function () { closeSheet(ent); };
        sh.querySelector('[data-ax-go]').onclick = function () { var v = (i.value || '').trim(); if (!v) { f.classList.add('bad'); i.setAttribute('aria-invalid', 'true'); setTxt(er, T('اكتب رقم الطلب', 'Enter the order number')); er.hidden = false; i.focus(); return; }
          closeSheet(ent, true); waOpen(T('السلام عليكم، أرغب في طلب استرجاع للطلب رقم ', 'Hello, I would like to request a return for order no. ') + v + T('، وفق سياسة الإرجاع خلال 14 يومًا.', ', under the 14-day returns policy.')); };
        i.addEventListener('input', function () { if (i.value.trim()) { f.classList.remove('bad'); i.removeAttribute('aria-invalid'); er.hidden = true; } }); } }); }

  /* ======================= hub: new rows + taps on the existing rows ======================= */
  function hubX() { var hub = D.querySelector('#acct .mx-ah'); if (!hub || !mob()) return;
    var out = hub.querySelector('[data-mxout]'), sec = out && out.closest('.mx-ag'); if (!sec) return;
    var lg = isAr() ? 'ar' : 'en', CH = '<span class="mx-ach" aria-hidden="true"></span>';
    var row = function (k, ic, lab, cls) { return '<button type="button" class="mx-ar' + (cls ? ' ' + cls : '') + '" data-axrow="' + k + '">' + SV(IC[ic]) + '<span class="mx-al">' + hx(lab) + '</span>' + CH + '</button>'; };
    if (sec.getAttribute('data-ax') !== lg || !sec.querySelector('[data-axrow]')) { sec.setAttribute('data-ax', lg);
      sec.querySelectorAll('[data-axrow]').forEach(function (x) { x.remove(); });
      var lng = sec.querySelector('.mx-alng');
      var tmp = D.createElement('div'); tmp.innerHTML = row('prefs', 'prefs', T('التفضيلات', 'Preferences')) + row('sec', 'shield', T('أمان الحساب', 'Account security'));
      var anchor = lng || out; while (tmp.firstChild) sec.insertBefore(tmp.firstChild, anchor);
      tmp.innerHTML = row('clear', 'erase', T('مسح بيانات التصفح المحفوظة', 'Clear saved browsing data')); sec.insertBefore(tmp.firstChild, out); }
    /* the existing country row becomes a button that opens the list */
    var fl = sec.querySelector('.mx-aflag'), cr = fl && fl.closest('.mx-ar');
    if (cr && !cr.hasAttribute('data-axrow')) { cr.setAttribute('data-axrow', 'cty'); cr.setAttribute('role', 'button'); cr.tabIndex = 0; if (!cr.querySelector('.mx-ach')) cr.insertAdjacentHTML('beforeend', CH); }
  }
  /* capture phase: our pages win over mobile-x's default for these two rows */
  D.addEventListener('click', function (e) { if (!mob() || !e.target.closest) return;
    var t = e.target.closest('#acct .mx-ah [data-mxto="addr"], #acct .mx-ah [data-mxhref="#returns"], #acct .mx-ah [data-axrow]'); if (!t) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (t.dataset.mxto === 'addr') return openView('addr');
    if (t.dataset.mxhref === '#returns') return openView('ret');
    var k = t.dataset.axrow; if (k === 'prefs') prefsSheet(); else if (k === 'sec') securitySheet(); else if (k === 'cty') countrySheet(); else if (k === 'clear') clearSheet(); }, true);
  D.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('#acct .mx-ah [data-axrow="cty"]')) { e.preventDefault(); e.target.click(); } });

  /* language switch: re-render the open page, close sheets (they are built in the old language) */
  new MutationObserver(function () { closeAll(); if (viewK) renderView(); hubX(); }).observe(H, { attributes: true, attributeFilter: ['lang'] });
  mq.addEventListener ? mq.addEventListener('change', function () { if (!mob()) { closeAll(); closeView(); } }) : 0;

  /* ======================= D) cart + checkout on phones (keeps app.js / shop-x / addr-x logic; this only re-lays it out) ======================= */
  var GIFT = '<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M3 12h18M12 8v13"/><path d="M12 8c-1.5-3-5-4-5.5-2S9 8 12 8zM12 8c1.5-3 5-4 5.5-2S15 8 12 8z"/>';
  var HEARTP = '<path d="M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/>';
  function cwrap() { return D.querySelector('#cartSec .cart-wrap'); }
  function onCart() { return mob() && /^#cart$/.test(location.hash) && !!cwrap(); }
  function sarN(n) { var v = '⃁ ' + new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 }).format(n); return isAr() ? '⁦' + v + '⁩' : v; }
  function numOf(s) { var v = parseFloat(String(s || '').replace(/[^\d.]/g, '')); return isFinite(v) ? v : 0; }
  function ensure(id, before, cls) { var w = cwrap(), e = D.getElementById(id); if (!w) return null; if (!e) { e = D.createElement('div'); e.id = id; if (cls) e.className = cls; }
    if (before) { if (e.parentNode !== w || e.nextElementSibling !== before) w.insertBefore(e, before); } else if (e.parentNode !== w) w.appendChild(e); return e; }
  function put(el, html) { if (el && el.dataset.h !== html) { el.innerHTML = html; el.dataset.h = html; } }
  function selAddr() { var id = ''; try { id = sessionStorage.getItem('rb_axaddr') || ''; } catch (e) {} var l = addrs(); return l.filter(function (x) { return x.id === id; })[0] || defAddr(); }
  function isAhsa(a) { if (a) return a.c === 12 || /الأحساء|الاحساء|الهفوف|المبرز|Ahsa|Hofuf|Hafuf|Mubarraz/i.test(a.cn || cityOf(a)); var cs = D.querySelector('#ck select[data-v="city"]'); return !!cs && cs.value === 'ahsa'; }
  function addWD(n) { var x = new Date(); x.setHours(12, 0, 0, 0); var k = 0; while (k < n) { x.setDate(x.getDate() + 1); if (x.getDay() !== 5) k++; } return x; }   /* Friday is not a working day */
  function fmtD(d) { return new Intl.DateTimeFormat(isAr() ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).formatToParts(d).filter(function (p) { return p.type !== 'literal'; }).map(function (p) { return p.value; }).join(' '); }
  function gift() { var g = jget('rb3_gift', null); return g && g.name ? g : null; }
  function method() { var m = D.querySelector('#ck .ck-chips [data-m][aria-pressed="true"]'); return m ? m.dataset.m : 'delivery'; }
  function totalTxt() { var dd = D.querySelector('#cartSum dl > .cs-t dd'); return dd ? dd.textContent.trim() : ''; }
  function lines() { return [].map.call(D.querySelectorAll('#cartList .crow'), function (r) { var im = r.querySelector('.crow-i img'); return { k: r.dataset.k, kind: r.dataset.kind, n: ((r.querySelector('.crow-t b') || {}).textContent || '').split(/[،,]/)[0].trim(), q: ((r.querySelector('.step-c output') || {}).textContent || '1').trim(), p: ((r.querySelector('.crow-p b') || {}).textContent || '').trim(), img: im ? im.currentSrc || im.src : '' }; }); }
  function sumHTML() { var ct = D.querySelector('#cartSum dl > .cs-t'), dl = ct && ct.parentNode; if (!dl) return ''; var sub = 0; lines().forEach(function (l) { sub += numOf(l.p); });
    var rows = '<div><dt>' + T('المجموع الفرعي', 'Subtotal') + '</dt><dd>' + sarN(sub) + '</dd></div>';
    dl.querySelectorAll(':scope > .cs-d').forEach(function (d) { var dt = d.querySelector('dt'), dd = d.querySelector('dd'); rows += '<div class="dsc"><dt>' + hx(dt ? dt.textContent.trim() : '') + '</dt><dd>' + hx(dd ? dd.textContent.trim() : '') + '</dd></div>'; });
    var sh = dl.querySelector(':scope > .sx-ship'); if (sh) rows += '<div><dt>' + (method() === 'pickup' ? T('الاستلام من الفرع', 'Branch pick-up') : T('رسوم التوصيل', 'Delivery fee')) + '</dt><dd>' + hx((sh.querySelector('dd') || {}).textContent || '') + '</dd></div>';
    rows += '<div class="tot"><dt>' + T('الإجمالي', 'Total') + '</dt><dd>' + hx(totalTxt()) + '</dd></div>';
    return '<h2 class="axc-h">' + T('ملخص الطلب', 'Order summary') + '</h2><dl class="axc-dl">' + rows + '</dl><p class="axc-vat">' + T('الأسعار شاملة ضريبة القيمة المضافة', 'Prices include VAT') + '</p>'; }
  function bnHTML() { var t = numOf(totalTxt()); if (!t) return ''; var q = Math.round(t / 4 * 100) / 100;
    return '<p class="axc-bn"><span>' + T('قسّمها على 4 دفعات بقيمة ', 'Split it into 4 payments of ') + '<b>' + sarN(q) + '</b></span><span class="axc-bnl"><i class="axc-tabby" dir="ltr">tabby</i><i class="axc-tamara"><img src="assets/pay/tamara.png" alt="tamara" height="14"></i></span></p>'; }
  var PAYS = [['applepay', '<img src="assets/pay/applepay.svg" alt="Apple Pay" height="18">'], ['card', '<i class="axc-tx" dir="ltr">mada</i><img src="assets/pay/visa.svg" alt="Visa" height="12"><img src="assets/pay/mastercard.svg" alt="Mastercard" height="16">'], ['tabby', '<i class="axc-tabby" dir="ltr">tabby</i>'], ['tamara', '<i class="axc-tamara"><img src="assets/pay/tamara.png" alt="tamara" height="14"></i>']];
  function payHTML() { var on = (D.querySelector('#ck .ck-p[aria-pressed="true"]') || {}).dataset; on = on ? on.p : '';
    return '<h2 class="axc-h">' + T('طريقة الدفع', 'Payment method') + '</h2><div class="axc-pays" role="radiogroup" aria-label="' + T('طريقة الدفع', 'Payment method') + '">' + PAYS.map(function (p) { var b = D.querySelector('#ck .ck-p[data-p="' + p[0] + '"]'); if (!b) return '';
      var nm2 = ((b.querySelector('b') || {}).textContent || '').trim(), sm = ((b.querySelector('small') || {}).textContent || '').trim();
      return '<button type="button" class="axc-pay" role="radio" data-axp="' + p[0] + '" aria-checked="' + (on === p[0]) + '"><i class="ax-radio" aria-hidden="true"></i><span class="axc-pt"><b>' + hx(nm2) + '</b>' + (sm ? '<small>' + hx(sm) + '</small>' : '') + '</span><span class="axc-lg">' + p[1] + '</span></button>'; }).join('') + '</div>' +
      '<p class="axc-note">' + T('لا نطلب بيانات بطاقتك هنا، ويصلك رابط دفع آمن بعد تأكيد الطلب.', 'We do not ask for card details here; a secure payment link reaches you after you confirm.') + '</p>'; }
  function addrCardHTML() { var a = selAddr(), g = gift(), pick = method() === 'pickup';
    var h = '<div class="axc-kh"><button type="button" class="ax-back axc-back" aria-label="' + T('رجوع إلى السلة', 'Back to basket') + '"><i aria-hidden="true"></i></button><h1>' + T('إتمام الطلب', 'Checkout') + '</h1></div>';
    var body;
    if (pick) body = '<p class="axc-al">' + T('الاستلام من فرع ريبودي في الأحساء', 'Pick-up from the Rebody branch in Al-Ahsa') + '</p>';
    else if (a) body = '<div class="axc-ad"><span class="ax-lb">' + SV(IC[(LBL[a.lb] || LBL[2])[2]], 18) + '<b>' + hx(T((LBL[a.lb] || LBL[2])[0], (LBL[a.lb] || LBL[2])[1])) + '</b></span><button type="button" class="ax-lnk" data-axc="pick">' + T('تغيير', 'Change') + '</button></div><p class="axc-al">' + hx(line(a)) + (a.sa ? ' · <bdi dir="ltr">' + hx(a.sa) + '</bdi>' : '') + '</p>' +
      (g ? '' : '<p class="axc-who">' + hx(a.name || '') + (a.ph ? ' · <bdi dir="ltr">' + hx(a.ph) + '</bdi>' : '') + '</p>') +
      '<button type="button" class="ax-lnk" data-axc="fold">' + (H.classList.contains('axc-fold') ? T('عرض تفاصيل العنوان', 'Show address details') : T('إخفاء تفاصيل العنوان', 'Hide address details')) + '</button>';
    else body = '<p class="axc-al">' + T('اختر عنوانًا من عناوينك، أو أدخل العنوان بالتفصيل أدناه.', 'Choose one of your addresses, or enter the address below.') + '</p><button type="button" class="ax-btn ax-ghost ax-full" data-axc="pick">' + SV(IC.pin, 18) + T('اختر من عناويني', 'Choose from my addresses') + '</button>';
    var rec = g ? '<div class="axc-gr"><span>' + SV(GIFT, 18) + '<b>' + hx(T('هدية لـ ', 'Gift for ') + g.name) + '</b> <bdi dir="ltr">' + hx(g.ph || '') + '</bdi></span><button type="button" class="ax-lnk" data-axc="gift">' + T('تعديل', 'Edit') + '</button></div>' : '';
    return h + '<section class="axc-card"><h2 class="axc-h">' + (pick ? T('الاستلام', 'Pick-up') : T('التوصيل إلى', 'Deliver to')) + '</h2>' + body + rec + '</section>'; }
  function shipHTML() { var ls = lines(), pick = method() === 'pickup', a = selAddr(), r = isAhsa(a) ? [1, 2] : [2, 3], g = gift();
    return '<h2 class="axc-h">' + T('الشحنة', 'Shipment') + '</h2><ul class="axc-items">' + ls.map(function (l) { return '<li>' + (l.img ? '<img src="' + hx(l.img) + '" alt="" width="48" height="48" loading="lazy" onerror="this.style.visibility=\'hidden\'">' : '<span class="axc-ph"></span>') + '<span>' + hx(l.n) + '</span><em>× ' + hx(l.q) + '</em></li>'; }).join('') + '</ul>' +
      '<p class="axc-eta">' + SV(IC.box, 18) + '<span>' + (pick ? T('استلمه من فرع ريبودي في الأحساء بعد تأكيد الطلب', 'Collect it from the Rebody branch in Al-Ahsa after you confirm') : hx(T('يوصلك بين ', 'Arrives between ') + fmtD(addWD(r[0])) + T(' و', ' and ') + fmtD(addWD(r[1])))) + '</span></p>' +
      (g && g.hide !== false ? '<p class="axc-note">' + T('الأسعار مخفية في طلب الهدية.', 'Prices are hidden in the gift order.') + '</p>' : ''); }
  function optHTML() { var o = jget('rb3_ckopt', {}) || {};
    return '<h2 class="axc-h">' + T('تعليمات التوصيل', 'Delivery instructions') + '</h2><label class="ax-chk"><input type="checkbox" data-axo="door"' + (o.door ? ' checked' : '') + '><span>' + T('اتركه عند الباب', 'Leave it at the door') + '</span></label><label class="ax-chk"><input type="checkbox" data-axo="call"' + (o.call ? ' checked' : '') + '><span>' + T('اتصل قبل الوصول', 'Call before arriving') + '</span></label>'; }
  function topHTML() { var a = selAddr(), cty = a ? cityOf(a) : '', v = D.querySelector('#ck .adx #adxV-c'); if (!cty && v && !v.classList.contains('ph')) cty = v.textContent.trim();
    var cnt = 0; D.querySelectorAll('#cartList .crow output').forEach(function (o) { cnt += parseInt(o.textContent, 10) || 1; });
    return '<h1 class="axc-t1">' + T('السلة', 'Basket') + ' <span>(' + cnt + ')</span></h1><button type="button" class="axc-to" data-axc="pick">' + SV(IC.pin, 18) + '<span>' + T('التوصيل إلى: ', 'Deliver to: ') + '<b>' + hx(cty || T('اختر العنوان', 'choose an address')) + '</b></span><span class="mx-ach" aria-hidden="true"></span></button>'; }
  function midHTML() { var g = gift(), pr = D.querySelector('#cartSum .cs-promo.ok b'), err = D.querySelector('#cartSum .cs-perr');
    var gh = g ? '<div class="axc-chip">' + SV(GIFT, 18) + '<span>' + hx(T('هدية لـ ', 'Gift for ') + g.name) + '</span><button type="button" class="ax-lnk" data-axc="gift">' + T('تعديل', 'Edit') + '</button><button type="button" class="axc-x" data-axc="ungift" aria-label="' + T('إزالة الهدية', 'Remove gift') + '">' + SV(IC.x, 16) + '</button></div>'
      : '<section class="axc-card axc-gift"><span class="axc-gi">' + SV(GIFT, 24) + '</span><p>' + T('أرسل الطلب كهدية لشخص تحبه', 'Send the order as a gift to someone you love') + '</p><button type="button" class="ax-btn ax-ghost" data-axc="gift">' + T('أرسل كهدية', 'Send as a gift') + '</button></section>';
    var ch = '<section class="axc-card"><h2 class="axc-h">' + T('لديك كوبون خصم؟', 'Have a coupon?') + '</h2>' + (pr ? '<div class="axc-cpok"><span>' + SV(IC.check, 18) + T('تم تطبيق الكوبون ', 'Coupon applied ') + '<bdi dir="ltr">' + hx(pr.textContent) + '</bdi></span><button type="button" class="ax-lnk" data-axc="unpromo">' + T('إزالة', 'Remove') + '</button></div>'
      : '<div class="axc-cp"><input id="axPr" type="text" dir="ltr" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-label="' + T('رمز الكوبون', 'Coupon code') + '" placeholder="' + T('أدخل الرمز', 'Enter code') + '"' + (err ? ' aria-invalid="true" aria-describedby="axPrE"' : '') + '><button type="button" class="ax-btn ax-ghost" data-axc="promo">' + T('تطبيق', 'Apply') + '</button></div>' + (err ? '<small class="ax-e" id="axPrE">' + T('الرمز غير صالح أو منتهي الصلاحية.', 'This code is not valid or has expired.') + '</small>' : '')) + '</section>';
    return gh + ch + '<section class="axc-card">' + sumHTML() + bnHTML() + '<button type="button" class="ax-btn ax-red ax-full axc-sgo" data-axc="go">' + T('إتمام الطلب', 'Checkout') + '</button></section>'; }
  function barHTML() { var ckS = H.classList.contains('axc-ck');
    return '<span class="axc-bt"><small>' + T('المجموع', 'Total') + '</small><b>' + hx(totalTxt()) + '</b></span><button type="button" class="ax-btn ax-red" data-axc="' + (ckS ? 'confirm' : 'go') + '">' + (ckS ? T('تأكيد الطلب', 'Confirm order') : T('إتمام الطلب', 'Checkout')) + '</button>'; }

  /* decorate the cart lines app.js renders: ♡ move to wishlist, trash icon (runs inside the cartList observer, before paint) */
  function decorate() { if (!mob()) return; D.querySelectorAll('#cartList .crow').forEach(function (r) { var k = r.dataset.k || '', cp = r.querySelector('.crow-p'), x = r.querySelector('.crow-p .x'); if (!cp || !x) return;
    if (/^p:/.test(k) && !cp.querySelector('.axc-w')) { var b = D.createElement('button'); b.type = 'button'; b.className = 'axc-w'; b.dataset.axw = k.slice(2); b.setAttribute('aria-label', T('نقل إلى المفضلة', 'Move to wishlist')); b.innerHTML = SV(HEARTP, 18); cp.insertBefore(b, x); }
    if (!x.dataset.ax) { x.dataset.ax = '1'; x.innerHTML = SV(IC.trash, 18); x.setAttribute('aria-label', T('حذف', 'Remove')); } }); }
  var cBusy = false;
  function cartUI() { var on = onCart() && (!!D.querySelector('#cartList .crow') || !!D.querySelector('#ck.ck-ok')), done = onCart() && !!D.querySelector('#ck.ck-ok');
    if (H.classList.contains('axc') !== on) H.classList.toggle('axc', on); if (H.classList.contains('axc-done') !== done) H.classList.toggle('axc-done', done);
    if ((!on || done) && H.classList.contains('axc-ck')) H.classList.remove('axc-ck');
    var bar = D.getElementById('axCbar'); if (!on || done) { if (bar && !bar.hidden) bar.hidden = true; return; }
    if (cBusy) return; cBusy = true;
    try { decorate();
      var cl = D.getElementById('cartList'), w = cwrap();
      put(ensure('axcTop', cl), topHTML());
      var mid = ensure('axcMid'); put(mid, midHTML());
      put(ensure('axk1', null, 'axk'), addrCardHTML());
      put(ensure('axk2', null, 'axk axc-card'), optHTML());
      put(ensure('axk3', null, 'axk axc-card'), shipHTML());
      put(ensure('axkPay', null, 'axk axc-card'), payHTML());
      put(ensure('axk4', null, 'axk axc-card'), sumHTML());
      if (!bar) { bar = D.createElement('div'); bar.id = 'axCbar'; D.body.appendChild(bar); } if (bar.hidden) bar.hidden = false; put(bar, barHTML());
      /* only the payment methods the site lists here: Apple Pay, mada/Visa/Mastercard, tabby, tamara */
      var cur = D.querySelector('#ck .ck-p[aria-pressed="true"]'); if (cur && /^(cod|clinic)$/.test(cur.dataset.p)) { var cd = D.querySelector('#ck .ck-p[data-p="card"]'); if (cd) cd.click(); }
      var er = D.getElementById('ckErr'); if (er && !er.hidden && H.classList.contains('axc-fold')) H.classList.remove('axc-fold');
      void w;
    } finally { cBusy = false; } }
  var sgoIO = null, sgoEl = null;
  function sgoWatch() { var b = D.querySelector('#axcMid .axc-sgo'), bar = D.getElementById('axCbar'); if (!b || !bar || !('IntersectionObserver' in window)) return; if (b === sgoEl) return; sgoEl = b;
    if (!sgoIO) sgoIO = new IntersectionObserver(function (es) { var on = es[es.length - 1].isIntersecting && !H.classList.contains('axc-ck'), br = D.getElementById('axCbar'); if (br && br.classList.contains('off') !== on) br.classList.toggle('off', on); }, { rootMargin: '0px 0px -140px 0px' });
    sgoIO.disconnect(); sgoIO.observe(b); }
  window.__axCart = function () { cartUI(); sgoWatch(); };
  (function watch(n) { var cl = D.getElementById('cartList'), sm = D.getElementById('cartSum'); if (!cl || !sm) { if (n < 200) setTimeout(function () { watch(n + 1); }, 150); return; }
    new MutationObserver(function () { decorate(); cartUI(); sgoWatch(); }).observe(cl, { childList: true });
    new MutationObserver(function () { cartUI(); }).observe(sm, { childList: true, subtree: true }); })(0);
  addEventListener('hashchange', function () { if (location.hash !== '#cart') { H.classList.remove('axc', 'axc-ck', 'axc-done'); var b = D.getElementById('axCbar'); if (b) b.hidden = true; } else setTimeout(cartUI, 120); });

  function toTop() { if (window.RBScrollTop) try { window.RBScrollTop(true); return; } catch (e) {} scrollTo(0, 0); }
  function goCk(on, push) { if (H.classList.contains('axc-ck') === on) return; H.classList.toggle('axc-ck', on); var cb0 = D.getElementById('axCbar'); if (cb0) cb0.classList.remove('off'); if (on && push !== false) try { history.pushState({ axc: 1 }, '', location.href); } catch (e) {}
    if (on && !applied) { var a = selAddr(); if (a && method() !== 'pickup') applyAddr(a); }
    cartUI(); toTop(); }
  addEventListener('popstate', function () { if (H.classList.contains('axc-ck')) goCk(false, false); });

  /* fill the existing checkout form from a saved address (drives addr-x's own dropdowns, so its checks and app.js stay in charge) */
  var applied = '';
  function wt(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function until(fn, ms) { var t0 = Date.now(); return new Promise(function (res) { (function lp() { var v = null; try { v = fn(); } catch (e) {} if (v) return res(v); if (Date.now() - t0 > (ms || 5000)) return res(null); setTimeout(lp, 120); })(); }); }
  function pickAdx(k, id, name) { var sel = '#ck .adx [data-adx="' + k + '"]';
    return until(function () { var b = D.querySelector(sel + ' .adx-btn'); return b && !b.disabled && !b.hidden ? b : null; }).then(function (b) { if (!b) return false;
      var p = D.querySelector(sel + ' .adx-pop'); if (!p || p.hidden) b.click();
      return until(function () { return D.querySelector(sel + ' .adx-pop:not([hidden]) .adx-q'); }).then(function (q) { if (!q) return false;
        if (name) { q.value = name; q.dispatchEvent(new Event('input', { bubbles: true })); }
        return until(function () { return D.querySelector(sel + ' .adx-o[data-id="' + id + '"]'); }, 6000).then(function (o) { if (!o) return false; o.click(); return true; }); }); }); }
  function setIn(sel, v) { var i = D.querySelector(sel); if (!i || i.value === v) return; i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); }
  var ID2KEY = { 3: 'riyadh', 18: 'jeddah', 6: 'makkah', 14: 'madinah', 13: 'dammam', 31: 'khobar', 12: 'ahsa', 227: 'dhahran', 113: 'jubail', 67: 'qatif', 5: 'taif', 15: 'abha', 62: 'khamis', 1: 'tabuk', 11: 'qassim', 10: 'hail', 17: 'jazan', 3417: 'najran', 483: 'yanbu', 1542: 'baha', 2237: 'jouf', 2213: 'arar' };
  function nrm(x) { return String(x || '').toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/^(حي|al)\s+/, '').replace(/\s+/g, ' ').trim(); }
  function setSel(sel, v) { var e = D.querySelector(sel); if (!e) return false; if (e.value === v) return true; if (![].some.call(e.options, function (o) { return o.value === v; })) return false; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); return true; }
  /* addr-x not mounted (yet): write app.js's own fields, the same way addr-x does */
  function fillApp(a) { var key = ID2KEY[a.c] || 'other', dn = a.dt || distOf(a);
    return Promise.resolve(setSel('#ck select[data-v="city"]', key)).then(function () { return wt(600); }).then(function () {
      if (key === 'other') setIn('#ck [data-sxa="cityTxt"]', cityOf(a));
      var ds = D.querySelector('#ck select[data-v="a_distSel"]');
      if (ds) { var o = [].filter.call(ds.options, function (x) { return x.value && x.value !== '__other' && (nrm(x.textContent) === nrm(dn) || nrm(x.value) === nrm(dn)); })[0];
        setSel('#ck select[data-v="a_distSel"]', o ? o.value : '__other'); return wt(500).then(function () { if (!o) setIn('#ck [data-v="a_dist"]', dn); }); }
      setIn('#ck [data-v="a_dist"]', dn); }); }
  function fillAdx(a) { return wt(200)
      .then(function () { return pickAdx('r', a.r); }).then(function () { return wt(500); })
      .then(function () { return pickAdx('c', a.c, cityOf(a)); }).then(function () { return wt(900); })
      .then(function () { if (a.d) return pickAdx('d', a.d, distOf({ c: a.c, d: a.d }) || a.dn); return pickAdx('d', '__txt').then(function () { return wt(200); }).then(function () { setIn('#ck .adx .adx-dt', a.dt || ''); }); }); }
  function applyAddr(a) { if (!a) return; applied = a.id; try { sessionStorage.setItem('rb_axaddr', a.id); } catch (e) {} toast(T('جارٍ تعبئة العنوان…', 'Filling in the address…'));
    var cty = D.querySelector('#ck select[data-v="country"]'); if (cty && cty.value !== 'SA') { cty.value = 'SA'; cty.dispatchEvent(new Event('change', { bubbles: true })); }
    var dm = D.querySelector('#ck .ck-chips [data-m="delivery"]'); if (dm && dm.getAttribute('aria-pressed') !== 'true') dm.click();
    loadData().then(function () { return a.d ? loadDist(a.c) : null; }).then(function () { return until(function () { return D.querySelector('#ck .adx'); }, 3500); })
      .then(function (adx) { return adx ? fillAdx(a) : fillApp(a); })
      .then(function () { return wt(400); })
      .then(function () { setIn('#ck [data-v="a_st"]', a.st || ''); setIn('#ck [data-v="a_bld"]', a.bld || ''); if (a.sa) { setIn('#ck .adx .adx-sa', a.sa); setIn('#ck [data-v="a_zip"]', a.sa); }
        setIn('#ck [data-v="name"]', a.name || ''); setIn('#ck [data-v="phone"]', String(a.ph || '').replace(/^0/, ''));
        var vc = D.querySelector('#ck .adx #adxV-c'), cs = D.querySelector('#ck select[data-v="city"]'), st = D.querySelector('#ck [data-v="a_st"]');
        var vd = D.querySelector('#ck .adx #adxV-d'), dtx = D.querySelector('#ck .adx .adx-dt:not([hidden])');
        var ok = (vc ? !vc.classList.contains('ph') && ((vd && !vd.classList.contains('ph') && !vd.closest('.adx-btn').hidden) || !!(dtx && dtx.value.trim())) : !!(cs && cs.value)) && !!(st && st.value.trim());
        if (ok) H.classList.add('axc-fold'); else H.classList.remove('axc-fold'); cartUI();
        toast(ok ? T('تم اختيار العنوان', 'Address selected') : T('أكمل بيانات العنوان أدناه', 'Please complete the address below'));
        if (H.classList.contains('axc-ck')) { try { if (D.activeElement && D.activeElement.blur) D.activeElement.blur(); } catch (e) {} if (ok) toTop(); } }); }

  /* gift sheet: recipient name + phone, message (200), hide prices (on by default); saved with the order */
  function giftSheet() { var g = gift() || { hide: true };
    sheet({ id: 'gift', title: T('أرسل الطلب كهدية', 'Send the order as a gift'),
      body: '<div class="ax-f" data-f="gn"><label class="ax-l" for="axF-gn">' + T('اسم المستلم', 'Recipient name') + '<em class="ax-req" aria-hidden="true">*</em></label><input id="axF-gn" data-k="gn" type="text" autocomplete="off" value="' + hx(g.name || '') + '" aria-describedby="axE-gn"><small class="ax-e" id="axE-gn" hidden></small></div>' +
        '<div class="ax-f" data-f="gp"><label class="ax-l" for="axF-gp">' + T('جوال المستلم', 'Recipient mobile') + '<em class="ax-req" aria-hidden="true">*</em></label><input id="axF-gp" data-k="gp" type="tel" inputmode="tel" dir="ltr" maxlength="10" placeholder="05XXXXXXXX" autocomplete="off" value="' + hx(g.ph || '') + '" aria-describedby="axE-gp"><small class="ax-e" id="axE-gp" hidden></small></div>' +
        '<div class="ax-f" data-f="gm"><label class="ax-l" for="axF-gm">' + T('رسالة الهدية', 'Gift message') + ' <em class="ax-opt">' + T('(اختياري)', '(optional)') + '</em></label><textarea id="axF-gm" data-k="gm" maxlength="200" rows="3" aria-describedby="axC-gm">' + hx(g.msg || '') + '</textarea><small class="ax-cnt" id="axC-gm" dir="ltr">' + (g.msg || '').length + '/200</small></div>' +
        '<div class="ax-list">' + sw('hide', g.hide !== false, T('إخفاء الأسعار في الطلب', 'Hide prices in the order')) + '</div>',
      foot: '<button type="button" class="ax-btn ax-ghost" data-ax-cancel>' + T('إلغاء', 'Cancel') + '</button><button type="button" class="ax-btn ax-main" data-ax-save>' + T('حفظ', 'Save') + '</button>',
      onMount: function (sh, ent) { var gm = sh.querySelector('#axF-gm'), cn = sh.querySelector('#axC-gm'), gp = sh.querySelector('#axF-gp');
        gm.addEventListener('input', function () { setTxt(cn, gm.value.length + '/200'); });
        gp.addEventListener('input', function () { var n = gp.value.replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 1632; }).replace(/\D/g, '').slice(0, 10); if (n !== gp.value) gp.value = n; });
        sh.querySelector('[data-ax-cancel]').onclick = function () { closeSheet(ent); };
        sh.querySelector('[data-ax-save]').onclick = function () { var nm3 = sh.querySelector('#axF-gn').value.trim(), ph = gp.value.trim(), bad = [];
          var mark = function (k, msg) { var f = sh.querySelector('[data-f="' + k + '"]'), i = f.querySelector('input'), e = f.querySelector('.ax-e'); f.classList.toggle('bad', !!msg); if (msg) { i.setAttribute('aria-invalid', 'true'); bad.push(i); } else i.removeAttribute('aria-invalid'); setTxt(e, msg || ''); e.hidden = !msg; };
          mark('gn', nm3 ? '' : T('هذا الحقل مطلوب', 'This field is required')); mark('gp', !ph ? T('هذا الحقل مطلوب', 'This field is required') : /^05\d{8}$/.test(ph) ? '' : T('رقم الجوال يبدأ بـ 05 ويتكوّن من 10 أرقام', 'Mobile number starts with 05 and has 10 digits'));
          if (bad.length) { bad[0].focus(); return; }
          jset('rb3_gift', { name: nm3, ph: ph, msg: gm.value.slice(0, 200), hide: sh.querySelector('input[data-k="hide"]').checked }); closeSheet(ent); cartUI(); toast(T('تم الحفظ', 'Saved')); }; } }); }

  D.addEventListener('click', function (e) { if (!e.target.closest) return; var t = e.target.closest('[data-axc], .axc-back, .axc-w, [data-axp]'); if (!t || !H.classList.contains('axc')) return;
    if (t.classList.contains('axc-back')) { history.back(); setTimeout(function () { if (H.classList.contains('axc-ck')) goCk(false, false); }, 350); return; }
    if (t.dataset.axw) { var id = t.dataset.axw, w = jget('rb3_wish', []); if (!Array.isArray(w)) w = []; w = w.filter(function (x) { return typeof x === 'string'; }); if (w.indexOf(id) < 0) w.push(id); jset('rb3_wish', w);
      var x = t.closest('.crow') && t.closest('.crow').querySelector('.x'); if (x) x.click(); toast(T('نُقل إلى المفضلة', 'Moved to your wishlist')); return; }
    if (t.dataset.axp) { var pb = D.querySelector('#ck .ck-p[data-p="' + t.dataset.axp + '"]'); if (pb && pb.getAttribute('aria-pressed') !== 'true') pb.click(); return; }
    var k = t.dataset.axc;
    if (k === 'go') return goCk(true);
    if (k === 'confirm') { var s = D.getElementById('ckSend'); if (s) { var g = gift(); s.click();
        setTimeout(function () { if (D.querySelector('#ck.ck-ok')) { jset('rb3_lastorder', { at: Date.now(), gift: g || null, opt: jget('rb3_ckopt', {}) }); try { localStorage.removeItem('rb3_gift'); } catch (x2) {} toTop(); }
          else { var er = D.getElementById('ckErr'); if (er && !er.hidden) { H.classList.remove('axc-fold'); cartUI(); setTimeout(function () { var bad = D.querySelector('#ck .sxa-bad, #ck [aria-invalid="true"]') || er; bad.scrollIntoView({ block: 'center' }); }, 60); } } }, 250); } return; }
    if (k === 'pick') return window.AXSheet.pickAddr(function (a) { if (a) { applyAddr(a); cartUI(); } });
    if (k === 'fold') { H.classList.toggle('axc-fold'); cartUI(); return; }
    if (k === 'gift') return giftSheet();
    if (k === 'ungift') { try { localStorage.removeItem('rb3_gift'); } catch (x3) {} cartUI(); toast(T('أُزيلت الهدية', 'Gift removed')); return; }
    if (k === 'promo') { var v = (D.getElementById('axPr') || {}).value || '', pi = D.getElementById('prIn'), pg = D.getElementById('prGo'); v = v.trim().toUpperCase(); if (!v || !pi || !pg) return; pi.value = v; pg.click(); return; }
    if (k === 'unpromo') { var px = D.getElementById('prX'); if (px) px.click(); return; } });
  D.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'axPr') { e.preventDefault(); var b = D.querySelector('[data-axc="promo"]'); if (b) b.click(); } });
  D.addEventListener('change', function (e) { var i = e.target; if (!i.dataset || !i.dataset.axo) return; var o = jget('rb3_ckopt', {}) || {}; o[i.dataset.axo] = i.checked; jset('rb3_ckopt', o); });
  window.__axCartSync = function () { cartUI(); };

  /* expose for the cart part (D) */
  window.AXSheet = { open: sheet, close: closeSheet, closeAll: closeAll, confirm: confirmSheet, toast: toast, wa: waOpen, view: openView, pickAddr: function (cb) { pickCb = cb; openView('addr'); }, icons: IC, svg: SV, hx: hx, T: T };

  /* one throttled observer: cheap checks only, and only on the account page */
  var mt = 0;
  function tick() { mt = 0; if (/^#account/.test(location.hash)) hubX(); if (window.__axCart) try { window.__axCart(); } catch (e) {} }
  new MutationObserver(function () { if (mt) return; mt = setTimeout(tick, 350); }).observe(D.body, { childList: true, subtree: true });
  addEventListener('hashchange', function () { setTimeout(tick, 400); });
  if (D.readyState !== 'loading') setTimeout(tick, 100); else D.addEventListener('DOMContentLoaded', function () { setTimeout(tick, 100); });
})();
