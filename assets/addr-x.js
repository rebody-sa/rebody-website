/* =====================================================================
   Rebody Shop checkout — Saudi address as dropdowns (13 Dec 2026, طارق)
   Region → City → District searchable dropdowns, 7 quick city pills, nearest city from the device location,
   short national address field (AAAA9999) with a lookup hook (no network call yet).
   Data: assets/data/sa-addr.json + assets/data/sa-d-<cityid>.json (districts, loaded on demand), built from
   «yasseralsamman/saudi-national-address» lite JSON — licence CC0 1.0 (public domain). District ids are the
   11-digit SPL ids, kept so a future SPL API key can map 1:1. Data only; none of that project's code is used.
   How it plugs in: shop-x.js builds the address step (.sxa) on top of app.js's fields. This file hides
   shop-x's city/area groups, shows its own dropdowns, and writes the choice into app.js's own fields
   (city select / area select or text) with real change/input events, so app.js and shop-x keep working.
   ===================================================================== */
(function () {
  'use strict';
  var D = document, H = D.documentElement, BASE = 'assets/data/', SK = 'rb_addrx';
  /* app.js city keys ↔ dataset city ids */
  var KEY2ID = { riyadh: 3, jeddah: 18, makkah: 6, madinah: 14, dammam: 13, khobar: 31, ahsa: 12, dhahran: 227, jubail: 113, qatif: 67, taif: 5, abha: 15, khamis: 62,
    tabuk: 1, qassim: 11, hail: 10, jazan: 17, najran: 3417, yanbu: 483, baha: 1542, jouf: 2237, arar: 2213 };
  var QUICK = ['riyadh', 'jeddah', 'dammam', 'makkah', 'madinah', 'tabuk', 'abha'];
  /* popular cities (fixed order): the quick pills, then the other cities the shop already lists */
  var POP = QUICK.concat(['khobar', 'ahsa', 'taif', 'khamis', 'qassim', 'jubail', 'qatif', 'dhahran', 'yanbu', 'hail', 'jazan', 'najran', 'baha', 'jouf', 'arar']).map(function (k) { return KEY2ID[k]; });
  var QN = { ar: { riyadh: 'الرياض', jeddah: 'جدة', dammam: 'الدمام', makkah: 'مكة', madinah: 'المدينة', tabuk: 'تبوك', abha: 'أبها' },
    en: { riyadh: 'Riyadh', jeddah: 'Jeddah', dammam: 'Dammam', makkah: 'Makkah', madinah: 'Madinah', tabuk: 'Tabuk', abha: 'Abha' } };
  var TX = {
    ar: { region: 'المنطقة', city: 'المدينة', dist: 'الحي', pickR: 'اختر المنطقة', pickC: 'اختر المدينة', pickD: 'اختر الحي', search: 'ابحث بالاسم', none: 'لا توجد نتائج',
      firstR: 'اختر المنطقة أولًا', firstC: 'اختر المدينة أولًا', notFound: 'غير موجود؟ اكتبه', distTxtP: 'اكتب اسم الحي', backList: 'اختر من القائمة', loading: 'جارٍ التحميل…',
      short: 'العنوان المختصر', opt: '(اختياري)', shortP: 'RRRD2929', shortBad: 'الصيغة 4 أحرف إنجليزية ثم 4 أرقام، مثل RRRD2929', shortHook: 'سيتم تعبئة العنوان تلقائيًا بعد ربط العنوان الوطني',
      e: { region: 'اختر المنطقة', city: 'اختر المدينة', dist: 'اختر الحي أو اكتبه', req: 'هذا الحقل مطلوب', bld: 'رقم المبنى 4 أرقام' }, err: 'أكمل الحقول المطلوبة في عنوان التوصيل.',
      locing: 'جارٍ تحديد موقعك…', locOk: 'حددنا أقرب مدينة لموقعك: {C}. تأكد من الحي وأكمل الشارع.', locFar: 'لم نجد مدينة قريبة من موقعك، اختر المنطقة والمدينة.', locDen: 'لم تسمح بالوصول إلى موقعك، ولا بأس: اختر المنطقة والمدينة.', locErr: 'تعذّر تحديد موقعك الآن، اختر المنطقة والمدينة.', locNo: 'متصفحك لا يدعم تحديد الموقع، اختر المنطقة والمدينة.' },
    en: { region: 'Region', city: 'City', dist: 'District', pickR: 'Choose region', pickC: 'Choose city', pickD: 'Choose district', search: 'Search by name', none: 'No results',
      firstR: 'Choose the region first', firstC: 'Choose the city first', notFound: 'Not listed? Type it', distTxtP: 'Type your district', backList: 'Pick from the list', loading: 'Loading…',
      short: 'Short address', opt: '(optional)', shortP: 'RRRD2929', shortBad: 'Format: 4 English letters then 4 digits, e.g. RRRD2929', shortHook: 'Your address will fill in automatically once the national address service is connected',
      e: { region: 'Choose your region', city: 'Choose your city', dist: 'Choose or type your district', req: 'This field is required', bld: 'Building number is 4 digits' }, err: 'Please complete the required delivery address fields.',
      locing: 'Finding your location…', locOk: 'We picked the nearest city: {C}. Check the district and add your street.', locFar: 'No city found near you. Please choose your region and city.', locDen: 'Location access was not allowed. No problem: choose your region and city.', locErr: 'We could not find your location right now. Please choose your region and city.', locNo: 'Your browser cannot share a location. Please choose your region and city.' }
  };
  function L() { return (H.lang || 'en').slice(0, 2) === 'ar' ? 'ar' : 'en'; }
  function t() { return TX[L()]; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(s) { return String(s || '').toLowerCase().replace(/[ً-ْـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/^(حي|منطقة)\s+/, '').replace(/\s+/g, ' ').trim(); }
  function bare(s) { return String(s || '').replace(/ـ/g, '').replace(/\s+/g, ' ').trim(); }

  /* ---------- state (sessionStorage) ---------- */
  var S = (function () { try { return JSON.parse(sessionStorage.getItem(SK)) || {}; } catch (e) { return {}; } })();
  function save() { try { sessionStorage.setItem(SK, JSON.stringify(S)); } catch (e) {} }

  /* ---------- data ---------- */
  var DATA = null, dataP = null, DIST = {}, distP = {};
  function loadData() { if (!dataP) dataP = fetch(BASE + 'sa-addr.json').then(function (r) { return r.json(); }).then(function (d) {
    DATA = { r: d.r, c: d.c, rById: {}, cById: {} }; d.r.forEach(function (r) { DATA.rById[r[0]] = r; }); d.c.forEach(function (c) { DATA.cById[c[0]] = c; }); return DATA; }); return dataP; }
  function loadDist(cid) { if (!distP[cid]) distP[cid] = (window.__rbDistAll || (window.__rbDistAll = fetch(BASE + 'sa-dist.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }))).then(function (all) { var a = all[String(cid)] || []; DIST[cid] = a; return a; }, function () { DIST[cid] = []; return []; }); return distP[cid]; }
  /* [.., ar, en, ..]; tidy two source quirks for display: «ا لـ» split article, leading apostrophes in English */
  function nm(row, off) { if (!row) return ''; var v = String(row[off + (L() === 'ar' ? 0 : 1)] || ''); return v.replace(/(^|\s)ا ل/g, '$1ال').replace(/(^|\s)إبن(?=\s)/g, '$1ابن').replace(/^['`ʿʾ’]+/, '').replace(/\s+/g, ' ').trim(); }
  function rName(id) { return nm(DATA && DATA.rById[id], 1); }
  function cName(id) { return nm(DATA && DATA.cById[id], 2); }
  function dRow(cid, did) { return (DIST[cid] || []).filter(function (d) { return d[0] === did; })[0]; }
  function dName(cid, did) { return nm(dRow(cid, did), 1); }
  function keyOf(cid) { for (var k in KEY2ID) if (KEY2ID[k] === cid) return k; return ''; }

  /* ---------- app.js fields ---------- */
  function ck() { var c = D.getElementById('ck'); return c && !c.classList.contains('ck-ok') ? c : null; }
  function f(k) { var c = ck(); return c && c.querySelector('[data-v="' + k + '"]'); }
  function setF(el, v) { if (!el || el.value === v) return false; if (el.tagName === 'SELECT' && !el.querySelector('option[value="' + String(v).replace(/"/g, '') + '"]')) return false;
    el.value = v; el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); return true; }
  /* app.js stores the area name without «حي» / «Dist.» */
  function appDist(s) { return bare(String(s || '').replace(/^حي\s+/, '').replace(/\s*Dist\.?$/i, '')); }

  /* write my choice into app.js's fields, one step per render (city first: app.js re-renders on city change) */
  var busy = 0;
  function syncApp() {
    var c = ck(); if (!c || !DATA || busy > 12) return;
    var cs = f('city'); if (!cs) return;
    var key = S.c ? keyOf(S.c) : '', wantCity = S.c ? (key || 'other') : '';
    if (S.c && cs.value !== wantCity) { busy++; if (setF(cs, wantCity)) return; }
    if (!S.c) { busy = 0; return; }   /* no city chosen yet: leave app.js alone; my check blocks the step */
    if (S.c && !key) { var ct = c.querySelector('[data-sxa="cityTxt"]'), want = cName(S.c);
      if (ct && ct.value !== want) { ct.value = want; ct.dispatchEvent(new Event('input', { bubbles: true })); } }
    var dn = S.dm === 'txt' ? (S.dt || '') : (S.d ? appDist(dName(S.c, S.d)) : ''), sel = f('a_distSel');
    if (sel) {
      var opt = dn ? [].filter.call(sel.options, function (o) { return o.value && o.value !== '__other' && (norm(appDist(o.textContent)) === norm(dn) || norm(o.value) === norm(appDist(S.d ? (dRow(S.c, S.d) || [])[2] : ''))); })[0] : null;
      var wantSel = !dn ? '' : opt ? opt.value : '__other';
      if (sel.value !== wantSel) { busy++; if (setF(sel, wantSel)) return; }
      if (wantSel === '__other') { var di = f('a_dist'); if (di && di.value !== dn) setF(di, dn); }
    } else { var di2 = f('a_dist'); if (di2 && di2.value !== dn) setF(di2, dn); }
    busy = 0;
  }
  /* nothing chosen here yet: read what app.js already has (saved address, earlier visit) */
  function fromApp() {
    var cs = f('city'); if (!cs || S.c || S.u) return; var v = cs.value;
    if (v && v !== 'other' && KEY2ID[v]) S.c = KEY2ID[v];
    else if (v === 'other') { var ct = (ck() || D).querySelector('[data-sxa="cityTxt"]'), q = norm(ct && ct.value); if (q) { var hit = DATA.c.filter(function (c) { return norm(c[2]) === q || norm(c[3]) === q; })[0]; if (hit) S.c = hit[0]; } }
    if (S.c) { S.r = DATA.cById[S.c][1]; var di = f('a_dist'), sel = f('a_distSel'), txt = di && di.value ? di.value : sel && sel.value && sel.value !== '__other' ? sel.options[sel.selectedIndex].textContent : '';
      if (txt) { S.dt = txt; S.dm = 'txt'; S.pend = txt; } save(); }
  }

  /* ---------- UI ---------- */
  function fieldHTML(k, label) {
    return '<div class="adx-f" data-adx="' + k + '"><span class="sxa-l" id="adxL-' + k + '">' + esc(label) + '<em class="sxa-req" aria-hidden="true">*</em></span>' +
      '<button type="button" class="adx-btn" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="adxL-' + k + ' adxV-' + k + '" aria-describedby="adxE-' + k + '"><span id="adxV-' + k + '"></span><i aria-hidden="true"></i></button>' +
      '<div class="adx-pop" hidden data-lenis-prevent><input type="search" class="adx-q" autocomplete="off" aria-label="' + esc(t().search) + '" placeholder="' + esc(t().search) + '"><div class="adx-ul" role="listbox" aria-labelledby="adxL-' + k + '"></div></div>' +
      (k === 'd' ? '<input class="adx-dt" type="text" hidden autocomplete="address-level3" aria-labelledby="adxL-d" aria-describedby="adxE-d"><button type="button" class="adx-sw" hidden></button>' : '') +
      '<small class="sxa-e" id="adxE-' + k + '" hidden></small></div>';
  }
  function mount() {
    var c = ck(), w = c && c.querySelector('.sxa'); if (!w || !DATA) return false;
    var cityG = w.querySelector('.sxa-city'); if (!cityG) return false;
    var box = w.querySelector('.adx');
    if (!box || box.getAttribute('data-l') !== L()) { if (box) box.remove();
      box = D.createElement('div'); box.className = 'adx'; box.setAttribute('data-l', L()); var x = t();
      box.innerHTML = '<div class="adx-geo" role="status" aria-live="polite"></div>' +
        '<div class="sxa-pills adx-quick" role="group" aria-label="' + esc(x.city) + '">' + QUICK.map(function (k) { return '<button type="button" class="chip" data-adx-q="' + k + '" aria-pressed="false">' + esc(QN[L()][k]) + '</button>'; }).join('') + '</div>' +
        '<div class="adx-row">' + fieldHTML('r', x.region) + fieldHTML('c', x.city) + '</div>' + fieldHTML('d', x.dist) +
        '<label class="adx-f adx-short"><span class="sxa-l">' + esc(x.short) + ' <em class="sxa-opt">' + esc(x.opt) + '</em></span>' +
        '<input class="adx-sa" type="text" dir="ltr" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="' + esc(x.shortP) + '" aria-describedby="adxE-sa">' +
        '<small class="sxa-e" id="adxE-sa" hidden></small><small class="adx-hook" hidden></small></label>';
      cityG.parentNode.insertBefore(box, cityG);
      w.classList.add('adx-on');
    }
    /* building number: 4 digits; postal code: 5 */
    var bl = f('a_bld'); if (bl) { bl.maxLength = 4; bl.inputMode = 'numeric'; bl.setAttribute('pattern', '[0-9]*'); }
    var zp = w.querySelector('[data-sxa="zip"]'); if (zp) { zp.maxLength = 5; zp.inputMode = 'numeric'; }
    return true;
  }
  function paint() {
    var c = ck(), box = c && c.querySelector('.adx'); if (!box) return; var x = t();
    var vr = box.querySelector('#adxV-r'), vc = box.querySelector('#adxV-c'), vd = box.querySelector('#adxV-d');
    vr.textContent = S.r ? rName(S.r) : x.pickR; vr.className = S.r ? '' : 'ph';
    vc.textContent = S.c ? cName(S.c) : S.r ? x.pickC : x.firstR; vc.className = S.c ? '' : 'ph';
    box.querySelector('[data-adx="c"] .adx-btn').disabled = !S.r;
    var hasD = S.c && DATA.cById[S.c] && DATA.cById[S.c][6], txtMode = S.c && (S.dm === 'txt' || !hasD);
    var bd = box.querySelector('[data-adx="d"] .adx-btn'), dt = box.querySelector('.adx-dt'), sw = box.querySelector('.adx-sw');
    bd.hidden = !!txtMode; bd.disabled = !S.c; dt.hidden = !txtMode; sw.hidden = !(txtMode && hasD);
    vd.textContent = S.d && DIST[S.c] ? dName(S.c, S.d) : !S.c ? x.firstC : DIST[S.c] || !hasD ? x.pickD : x.loading; vd.className = S.d ? '' : 'ph';
    if (txtMode) { dt.placeholder = x.distTxtP; if (D.activeElement !== dt && dt.value !== (S.dt || '')) dt.value = S.dt || ''; sw.textContent = x.backList; }
    box.querySelectorAll('[data-adx-q]').forEach(function (b) { var on = S.c === KEY2ID[b.getAttribute('data-adx-q')]; if (b.getAttribute('aria-pressed') !== String(on)) b.setAttribute('aria-pressed', String(on)); });
    var sa = box.querySelector('.adx-sa'); if (D.activeElement !== sa && sa.value !== (S.sa || '')) sa.value = S.sa || '';
    var g = box.querySelector('.adx-geo'); g.textContent = S.geoMsg ? (x[S.geoMsg] || '').replace('{C}', S.c ? cName(S.c) : '') : ''; g.hidden = !S.geoMsg;
    shortCheck(false);
    if (S.tried) check(false);
  }
  /* list for one dropdown */
  function items(k) {
    if (k === 'r') return DATA.r.map(function (r) { return [r[0], nm(r, 1)]; });
    if (k === 'c') { var pop = function (c) { var i = POP.indexOf(c[0]); return i < 0 ? 999 : i; };   /* same order in AR and EN: popular cities first, then A–Z / أ–ي */
      return DATA.c.filter(function (c) { return c[1] === S.r; }).sort(function (a, b) { return (pop(a) - pop(b)) || nm(a, 2).localeCompare(nm(b, 2), L()); }).map(function (c) { return [c[0], nm(c, 2)]; }); }
    return (DIST[S.c] || []).map(function (d) { return [d[0], nm(d, 1)]; });
  }
  function fill(k, q) {
    var box = (ck() || D).querySelector('.adx [data-adx="' + k + '"]'); if (!box) return; var ul = box.querySelector('.adx-ul'), x = t(), nq = norm(q), all = items(k), cur = k === 'r' ? S.r : k === 'c' ? S.c : S.d;
    var hits = nq ? all.filter(function (i) { return norm(i[1]).indexOf(nq) >= 0; }) : all, shown = hits.slice(0, 80);
    ul.innerHTML = shown.map(function (i) { return '<div class="adx-o" role="option" tabindex="-1" data-id="' + i[0] + '" aria-selected="' + (i[0] === cur) + '">' + esc(i[1]) + '</div>'; }).join('') +
      (!shown.length ? '<div class="adx-o adx-none" aria-disabled="true">' + esc(x.none) + '</div>' : '') +
      (k === 'd' ? '<div class="adx-o adx-nf" role="option" tabindex="-1" data-id="__txt">' + esc(x.notFound) + '</div>' : '');
  }
  var openK = '';
  function open(k) { close(); var box = (ck() || D).querySelector('.adx [data-adx="' + k + '"]'); if (!box) return; var p = box.querySelector('.adx-pop'), q = p.querySelector('.adx-q');
    openK = k; p.hidden = false; box.querySelector('.adx-btn').setAttribute('aria-expanded', 'true'); q.value = ''; fill(k, ''); setTimeout(function () { try { q.focus({ preventScroll: true }); p.scrollIntoView({ block: 'nearest' }); } catch (e) {} }, 0); }
  function close() { if (!openK) return; var box = (ck() || D).querySelector('.adx [data-adx="' + openK + '"]'); openK = '';
    if (box) { box.querySelector('.adx-pop').hidden = true; box.querySelector('.adx-btn').setAttribute('aria-expanded', 'false'); } }
  function pick(k, id) {
    var x0 = k === 'r' ? S.r : k === 'c' ? S.c : S.d; close();
    if (k === 'r') { if (id !== S.r) { S.r = id; S.c = null; S.d = null; S.dt = ''; S.dm = ''; } }
    else if (k === 'c') { if (id !== S.c) { S.c = id; S.r = DATA.cById[id][1]; S.d = null; S.dt = ''; S.dm = ''; } }
    else if (id === '__txt') { S.dm = 'txt'; S.d = null; }
    else { S.d = id; S.dm = ''; S.dt = ''; }
    S.u = 1; S.geoMsg = k === 'd' ? S.geoMsg : ''; save();
    var then = function () { paint(); syncApp(); var nx = (ck() || D).querySelector(k === 'r' ? '.adx [data-adx="c"] .adx-btn' : k === 'c' ? '.adx [data-adx="d"] .adx-btn:not([hidden]), .adx .adx-dt:not([hidden])' : id === '__txt' ? '.adx .adx-dt' : '[data-v="a_st"]');
      if (nx && x0 !== id) try { nx.focus({ preventScroll: false }); } catch (e) {} };
    if (S.c && DATA.cById[S.c][6]) loadDist(S.c).then(then); else then();
  }

  /* ---------- short national address ---------- */
  function shortCheck(mark) { var box = (ck() || D).querySelector('.adx'); if (!box) return true; var i = box.querySelector('.adx-sa'), e = box.querySelector('#adxE-sa'), h = box.querySelector('.adx-hook'), v = (i.value || '').toUpperCase(), x = t();
    var ok = !v || /^[A-Z]{4}\d{4}$/.test(v), show = !ok && (mark || v.length >= 8 || S.tried);
    i.classList.toggle('sxa-bad', show); if (show) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); e.textContent = show ? x.shortBad : ''; e.hidden = !show;
    if (ok && v.length === 8) lookupShortAddress(v); else { h.hidden = true; h.textContent = ''; } return ok; }
  /* hook: once an SPL (national address) API key exists, look the code up here and fill region/city/district/street/building.
     For now: no network call, only a note. */
  function lookupShortAddress(code) { var h = (ck() || D).querySelector('.adx .adx-hook'); if (!h) return null; h.textContent = t().shortHook; h.hidden = false; return null; }
  window.lookupShortAddress = lookupShortAddress;

  /* ---------- checks: region, city, district, street, building (+ short address format) ---------- */
  function check(mark) {
    var c = ck(), box = c && c.querySelector('.adx'); if (!box) return true; var x = t(), bad = [];
    function set(el, err, msg) { if (!el) return; el.classList.toggle('sxa-bad', !!msg); if (msg) { el.setAttribute('aria-invalid', 'true'); bad.push(el); } else el.removeAttribute('aria-invalid');
      if (err) { if (bare(err.textContent) !== bare(msg || '')) err.textContent = msg || ''; err.hidden = !msg; } }
    set(box.querySelector('[data-adx="r"] .adx-btn'), box.querySelector('#adxE-r'), S.r ? '' : x.e.region);
    set(box.querySelector('[data-adx="c"] .adx-btn'), box.querySelector('#adxE-c'), S.c ? '' : x.e.city);
    var txt = !box.querySelector('.adx-dt').hidden, dOk = txt ? !!(S.dt || '').trim() : !!S.d;
    set(txt ? box.querySelector('.adx-dt') : box.querySelector('[data-adx="d"] .adx-btn'), box.querySelector('#adxE-d'), dOk ? '' : x.e.dist);
    if (txt) box.querySelector('[data-adx="d"] .adx-btn').classList.remove('sxa-bad'); else box.querySelector('.adx-dt').classList.remove('sxa-bad');
    var st = f('a_st'), bl = f('a_bld'), bv = bl ? String(bl.value || '').trim() : '';
    set(st, c.querySelector('#sxaE-st'), st && st.value.trim() ? '' : x.e.req);
    set(bl, c.querySelector('#sxaE-bld'), !bv ? x.e.req : /^\d{4}$/.test(bv) ? '' : x.e.bld);
    if (!shortCheck(mark)) bad.push(box.querySelector('.adx-sa'));
    if (mark && bad.length) { var b0 = bad[0]; (window.RBScrollTo || function (el) { el.scrollIntoView({ block: 'center' }); })(b0.closest('.adx-f, .sxa-fld') || b0); setTimeout(function () { try { b0.focus({ preventScroll: true }); } catch (e) {} }, 350); }
    return !bad.length;
  }

  /* ---------- device location → nearest city (dataset centres), nearest district within 4 km ---------- */
  function km(a, b, c, d) { var r = Math.PI / 180, x = (d - b) * r * Math.cos((a + c) / 2 * r), y = (c - a) * r; return Math.sqrt(x * x + y * y) * 6371; }
  function locate(btn) { var x = t(), sp = btn.querySelector('span');
    if (!navigator.geolocation) { S.geoMsg = 'locNo'; save(); paint(); return; }
    btn.disabled = true; btn.setAttribute('aria-busy', 'true'); if (sp) sp.textContent = x.locing;
    navigator.geolocation.getCurrentPosition(function (p) { var la = p.coords.latitude, lo = p.coords.longitude, best = null, bd = 1e9;
      DATA.c.forEach(function (c) { var k = km(la, lo, c[4], c[5]) - (c[6] ? 6 : 0); if (k < bd) { bd = k; best = c; } });   /* towns with district lists win near ties */
      S.u = 1; if (best && bd < 45) { S.r = best[1]; S.c = best[0]; S.d = null; S.dt = ''; S.dm = ''; S.geoMsg = 'locOk'; save();
        var go = function () { var ds = DIST[S.c] || [], nd = null, nk = 4; ds.forEach(function (d) { var k = km(la, lo, d[3], d[4]); if (k < nk) { nk = k; nd = d; } }); if (nd) { S.d = nd[0]; save(); } done(); };
        if (best[6]) loadDist(best[0]).then(go); else done(); }
      else { S.geoMsg = 'locFar'; save(); done(); } },
      function (er) { S.geoMsg = er && er.code === 1 ? 'locDen' : 'locErr'; save(); done(); }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 120000 });
    function done() { var b = (ck() || D).querySelector('.sxa-loc'); if (b) { b.disabled = false; b.removeAttribute('aria-busy'); } run(); } }

  /* ---------- run / wiring ---------- */
  var q = 0, dtT = 0;
  function run() { q = 0; var c = ck(); if (!c || !c.querySelector('.sxa .sxa-city')) return;
    loadData().then(function () { fromApp(); if (!mount()) return; var go = function () { paint(); syncApp(); };
      if (S.c && DATA.cById[S.c] && DATA.cById[S.c][6]) loadDist(S.c).then(function () { if (S.pend) { var n = norm(appDist(S.pend)), hit = (DIST[S.c] || []).filter(function (d) { return norm(appDist(d[1])) === n || norm(appDist(d[2])) === n; })[0]; if (hit) { S.d = hit[0]; S.dm = ''; S.dt = ''; } S.pend = ''; save(); } go(); });
      else go(); }); }
  function soon(ms) { if (!q) q = setTimeout(run, ms || 30); }

  window.addEventListener('click', function (e) { var tg = e.target; if (!tg.closest || !tg.closest('#ck')) { close(); return; }
    var b;
    if ((b = tg.closest('.adx .adx-btn'))) { e.preventDefault(); var k = b.closest('[data-adx]').getAttribute('data-adx'); if (openK === k) close(); else open(k); return; }
    if ((b = tg.closest('.adx .adx-ul .adx-o[data-id]'))) { e.preventDefault(); var k2 = b.closest('[data-adx]').getAttribute('data-adx'), id = b.getAttribute('data-id'); pick(k2, id === '__txt' ? id : +id); return; }
    if ((b = tg.closest('.adx [data-adx-q]'))) { e.preventDefault(); var cid = KEY2ID[b.getAttribute('data-adx-q')]; if (DATA && DATA.cById[cid]) pick('c', cid); return; }
    if ((b = tg.closest('.adx .adx-sw'))) { e.preventDefault(); S.dm = ''; S.dt = ''; save(); paint(); syncApp(); return; }
    if (openK && !tg.closest('.adx-pop')) close();
    if ((b = tg.closest('.sxa .sxa-loc')) && D.querySelector('#ck .adx')) { e.preventDefault(); e.stopImmediatePropagation(); locate(b); return; }
    if (tg.closest('#ck .sxa [data-sxa-saved]')) { S = {}; save(); soon(120); return; }
    if (tg.closest('#ckSend') && D.querySelector('#ck .adx')) { var ok = check(true);
      if (!ok) { S.tried = 1; save(); e.preventDefault(); e.stopImmediatePropagation(); var er = D.getElementById('ckErr'); if (er) { er.textContent = t().err; er.hidden = false; } }
      else { S.tried = 0; save(); } }
  }, true);
  D.addEventListener('input', function (e) { var tg = e.target; if (!tg.closest) return;
    if (tg.matches('.adx .adx-q')) { fill(tg.closest('[data-adx]').getAttribute('data-adx'), tg.value); return; }
    if (tg.matches('.adx .adx-dt')) { S.dt = tg.value; save(); clearTimeout(dtT); dtT = setTimeout(syncApp, 250); if (S.tried) check(false); return; }
    if (tg.matches('.adx .adx-sa')) { var v = tg.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8); if (v !== tg.value) tg.value = v; S.sa = v; save(); shortCheck(false); return; }
    if (tg.getAttribute && tg.getAttribute('data-v') === 'a_bld') { var n = tg.value.replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 1632; }).replace(/\D/g, '').slice(0, 4); if (n !== tg.value) { tg.value = n; } }
    if (S.tried && tg.closest('#ck')) setTimeout(function () { check(false); }, 0);
  }, true);
  D.addEventListener('keydown', function (e) { if (!openK) return; var pop = (ck() || D).querySelector('.adx [data-adx="' + openK + '"] .adx-pop'); if (!pop) return;
    if (e.key === 'Escape') { e.preventDefault(); var k = openK; close(); var b = (ck() || D).querySelector('.adx [data-adx="' + k + '"] .adx-btn'); if (b) b.focus(); return; }
    var lis = [].slice.call(pop.querySelectorAll('.adx-o[data-id]')), i = lis.indexOf(D.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); (lis[Math.min(i + 1, lis.length - 1)] || lis[0] || {}).focus && (lis[Math.min(i + 1, lis.length - 1)] || lis[0]).focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (i > 0) lis[i - 1].focus(); else pop.querySelector('.adx-q').focus(); }
    else if (e.key === 'Enter') { var li = i >= 0 ? lis[i] : lis[0]; if (li) { e.preventDefault(); li.click(); } } }, true);

  /* app.js re-renders the checkout (city change, language): rebuild. Cheap: only #cartList's direct children. */
  (function watch(n) { var cl = D.getElementById('cartList'); if (!cl) { if (n < 300) setTimeout(function () { watch(n + 1); }, 100); return; }
    new MutationObserver(function () { soon(40); }).observe(cl, { childList: true }); soon(60); })(0);
  new MutationObserver(function () { soon(80); }).observe(H, { attributes: true, attributeFilter: ['lang'] });
  addEventListener('hashchange', function () { if (location.hash === '#cart') soon(200); });
  /* shop-x builds .sxa a tick after app.js renders: one short retry loop, only while the cart is open */
  setInterval(function () { if (D.hidden || location.hash !== '#cart') return; var c = ck(); if (c && c.querySelector('.sxa .sxa-city') && !c.querySelector('.adx')) soon(0); }, 700);
})();
