/* =====================================================================
   FILE-X — client file, app-style (14 Dec 2026, طارق)
   Bento overview, detailed results with «اشرح لي», records filter, booking calendar with an
   appointment-summary sheet, and the AI motion layer (shimmer, counters, line draw, red glow).
   Everything is built from window.RB_FILE (sample data rendered by app.js). Nothing is sent to
   any server or AI provider; the explanation is plain local text from the numbers on screen.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__fxX) return; window.__fxX = 1;
  var D = document, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function F() { return window.RB_FILE || null; }
  function A() { var f = F(); return f ? f.A !== false : D.documentElement.lang === 'ar'; }
  function L(ar, en) { return A() ? ar : en; }
  function toast(m) { if (window.toast) window.toast(m); }
  var SV = function (d, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 18) + '" height="' + (s || 18) + '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var IC = {
    svc: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    doc: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
    check: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4"/>',
    prev: '<path d="M15 6l-6 6 6 6"/>', next: '<path d="M9 6l6 6-6 6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>'
  };

  /* ---------- motion: counters ---------- */
  function fmtN(v, dec) { return v >= 1000 ? Math.round(v).toLocaleString('en-GB') : v.toFixed(dec); }
  function counters(root) {
    root.querySelectorAll('[data-fx-count]:not([data-fx-done])').forEach(function (b) {
      b.setAttribute('data-fx-done', '1'); var to = +b.dataset.fxCount, dec = +b.dataset.fxDec || 0;
      if (RM || !isFinite(to)) return;
      var t0 = performance.now(), dur = 950, from = to >= 1000 ? to * .8 : 0;
      (function step(t) { var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); b.textContent = fmtN(from + (to - from) * e, dec); if (k < 1 && b.isConnected) requestAnimationFrame(step); else b.textContent = fmtN(to, dec); })(t0);
    });
  }

  /* ---------- motion: shimmer while a tab "loads" ---------- */
  var lastTab = '', lastProg = '';
  function shimmer(el) {
    var on = el.querySelector('.pp-nav [aria-selected="true"]'), tab = on ? on.dataset.dt : '', body = el.querySelector('.pp-body');
    var prog = (el.querySelector('[data-prog][aria-pressed="true"]') || {}).dataset; prog = prog ? prog.prog : '';
    var changed = tab !== lastTab || prog !== lastProg; lastTab = tab; lastProg = prog;
    if (!body || RM || !changed || tab === 'ai') return;
    body.classList.add('fx-loading'); setTimeout(function () { body.classList.remove('fx-loading'); }, 620);
  }

  /* ---------- «اشرح لي»: local streamed explanation ---------- */
  function stream(el, html, done) {
    if (RM) { el.innerHTML = html; return done && done(); }
    var parts = html.split(/(<[^>]+>|\s+)/).filter(Boolean), i = 0, out = '';
    el.classList.add('fai-caret');
    (function step() { var n = 0; while (i < parts.length && n < 2) { out += parts[i]; if (!/^</.test(parts[i]) && /\S/.test(parts[i])) n++; i++; } el.innerHTML = out; if (i < parts.length) setTimeout(step, 34 + Math.random() * 36); else { el.classList.remove('fai-caret'); if (done) done(); } })();
  }
  function explain(btn) {
    var w = btn.closest('.fx-exp-w'), box = w && w.querySelector('.fx-exp'); if (!box || btn.disabled) return;
    var p = box.querySelector('p'), html = box.getAttribute('data-fx-text') || '';
    btn.disabled = true; btn.classList.add('busy'); box.hidden = false;
    p.innerHTML = '<span class="fai-shim">' + esc(L('أقرأ قياساتك وأقارنها بالنطاق المستهدف…', 'Reading your measurements against your target…')) + '</span>';
    setTimeout(function () { p.innerHTML = ''; stream(p, html, function () { btn.classList.remove('busy'); btn.classList.add('done'); }); }, RM ? 0 : 900);
  }

  /* ---------- add to calendar (.ics built in the browser) ---------- */
  function ics(dateIso, time, title, place) {
    var d = dateIso.replace(/-/g, ''), hm = time.split(':'), h = +hm[0] - 3, m = +hm[1];
    var pad = function (n) { return (n < 10 ? '0' : '') + n; }, st = d + 'T' + pad(h) + pad(m) + '00Z', en = d + 'T' + pad(h + (m + 45 >= 60 ? 1 : 0)) + pad((m + 45) % 60) + '00Z';
    var txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Rebody//Client file//AR', 'BEGIN:VEVENT', 'UID:' + d + '-' + Date.now() + '@rebody.sa', 'DTSTAMP:' + st, 'DTSTART:' + st, 'DTEND:' + en,
      'SUMMARY:' + (L('ريبودي — ', 'Rebody — ') + title).replace(/[,;]/g, ' '), 'LOCATION:' + String(place).replace(/[,;]/g, ' '), 'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:Rebody', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = D.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/calendar' })); a.download = 'rebody-appointment.ics'; D.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    toast(L('✓ تم تجهيز ملف التقويم', '✓ Calendar file ready'));
  }

  /* ---------- booking calendar ---------- */
  var CS = { mo: 0, svc: '', day: '', time: '', rem: true };
  var hash = function (s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; };
  var iso = function (y, m, d) { return y + '-' + (m < 9 ? '0' : '') + (m + 1) + '-' + (d < 10 ? '0' : '') + d; };
  function MON() { return A() ? ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'] : ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']; }
  function WD() { return A() ? ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'] : ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri']; }
  function dayState(s, c) {
    var dt = new Date(s + 'T12:00:00'); if (s < c.today) return 'past'; if (dt.getDay() === 5) return 'closed'; if (s === c.next) return 'mine';
    return hash(s) % 5 === 0 ? 'full' : 'open';
  }
  function slots(s) { var out = []; for (var h = 10; h <= 22; h++) out.push([(h < 10 ? '0' : '') + h + ':00', hash(s + h) % 3 === 0]); return out; }
  function t12(t) { var h = +t.split(':')[0], m = t.split(':')[1], ap = h < 12 ? L('ص', 'am') : L('م', 'pm'), hh = h % 12 || 12; return hh + ':' + m + ' ' + ap; }
  function longDate(s) { var dt = new Date(s + 'T12:00:00'), wd = WD()[(dt.getDay() + 1) % 7]; return A() ? wd + ' ' + dt.getDate() + ' ' + MON()[dt.getMonth()] : wd + ' ' + dt.getDate() + ' ' + MON()[dt.getMonth()]; }
  function svcName(id) { var c = F().cal, x = c.svc.filter(function (s) { return s[0] === id; })[0]; return x ? x[1] : id; }
  function renderCal(host) {
    var f = F(); if (!host || !f || !f.cal) return; var c = f.cal; if (!CS.svc || !c.svc.some(function (s) { return s[0] === CS.svc; })) CS.svc = c.nextId;
    var base = new Date(c.today + 'T12:00:00'), y = base.getFullYear(), m = base.getMonth() + CS.mo; y += Math.floor(m / 12); m = ((m % 12) + 12) % 12;
    var first = new Date(y, m, 1, 12), lead = (first.getDay() + 1) % 7, nd = new Date(y, m + 1, 0).getDate(), cells = '';
    for (var i = 0; i < lead; i++) cells += '<span class="fx-d e" aria-hidden="true"></span>';
    for (var d = 1; d <= nd; d++) {
      var s = iso(y, m, d), stt = dayState(s, c), sel = s === CS.day, can = stt === 'open';
      var lab = longDate(s) + ' — ' + ({ past: L('مضى', 'past'), closed: L('مغلق', 'closed'), mine: L('موعدك', 'your appointment'), full: L('ممتلئ', 'full'), open: L('متاح', 'available') }[stt]);
      cells += '<button type="button" class="fx-d ' + stt + (sel ? ' sel' : '') + (s === c.today ? ' today' : '') + '" data-fx-day="' + s + '"' + (can ? '' : ' disabled') + ' aria-pressed="' + sel + '" aria-label="' + esc(lab) + '"><b dir="ltr">' + d + '</b><i></i></button>';
    }
    var sl = CS.day ? slots(CS.day) : [];
    host.innerHTML =
      '<div class="fx-svcs" role="radiogroup" aria-label="' + L('الخدمة', 'Service') + '">' + c.svc.map(function (s) { return '<button type="button" role="radio" data-fx-svc="' + s[0] + '" aria-checked="' + (s[0] === CS.svc) + '">' + esc(s[1]) + '</button>'; }).join('') + '</div>' +
      '<div class="fx-cal-in"><div class="fx-month"><div class="fx-mh"><button type="button" class="fx-mn" data-fx-mo="-1" aria-label="' + L('الشهر السابق', 'Previous month') + '"' + (CS.mo <= 0 ? ' disabled' : '') + '>' + SV(A() ? IC.next : IC.prev, 18) + '</button><b>' + MON()[m] + ' <span dir="ltr">' + y + '</span></b><button type="button" class="fx-mn" data-fx-mo="1" aria-label="' + L('الشهر التالي', 'Next month') + '"' + (CS.mo >= 2 ? ' disabled' : '') + '>' + SV(A() ? IC.prev : IC.next, 18) + '</button></div>' +
      '<div class="fx-wd" aria-hidden="true">' + (A() ? ['سبت', 'أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة'] : ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri']).map(function (w) { return '<span>' + w + '</span>'; }).join('') + '</div><div class="fx-days">' + cells + '</div>' +
      '<div class="fx-key"><span><i class="open"></i>' + L('متاح', 'Available') + '</span><span><i class="full"></i>' + L('ممتلئ', 'Full') + '</span><span><i class="closed"></i>' + L('الجمعة مغلق', 'Friday closed') + '</span><span><i class="mine"></i>' + L('موعدك', 'Your visit') + '</span></div></div>' +
      '<div class="fx-slots">' + (CS.day ? '<b class="fx-sl-h">' + esc(longDate(CS.day)) + '</b><div class="fx-sl-g">' + sl.map(function (x) { return '<button type="button" data-fx-time="' + x[0] + '"' + (x[1] ? ' disabled' : '') + ' aria-pressed="' + (CS.time === x[0]) + '"><span dir="ltr">' + esc(t12(x[0])) + '</span></button>'; }).join('') + '</div><small class="pp-mut">' + L('الأوقات المشطوبة محجوزة.', 'Struck-out times are taken.') + '</small>'
        : '<div class="fx-sl-empty">' + SV(IC.cal, 28) + '<p>' + L('اختر يومًا متاحًا لتظهر الأوقات.', 'Pick an available day to see times.') + '</p></div>') + '</div></div>' +
      '<p class="pp-mut fx-cal-n">' + L('مواعيد تجريبية — المواعيد الفعلية تظهر بعد ربط النظام.', 'Sample availability — real slots appear once connected.') + '</p>';
  }

  /* ---------- appointment summary sheet ---------- */
  var sheet, lastFocus;
  function openSheet() {
    var f = F(), c = f.cal; closeSheet(true); lastFocus = D.activeElement;
    sheet = D.createElement('div'); sheet.className = 'fx-sheet-w'; sheet.setAttribute('dir', A() ? 'rtl' : 'ltr');
    var row = function (ic, k, v) { return '<li><span class="fx-si">' + SV(IC[ic], 18) + '</span><div><small>' + esc(k) + '</small><b>' + v + '</b></div></li>'; };
    sheet.innerHTML = '<div class="fx-scrim" data-fx-close></div><div class="fx-sheet" role="dialog" aria-modal="true" aria-labelledby="fxShT"><button type="button" class="fx-x" data-fx-close aria-label="' + L('إغلاق', 'Close') + '">' + SV(IC.x, 18) + '</button>' +
      '<div class="fx-sh-ic">' + SV(IC.check, 30) + '</div><h3 id="fxShT">' + L('ملخص الموعد', 'Appointment summary') + '</h3>' +
      '<ul class="fx-sum">' + row('svc', L('الخدمة', 'Service'), esc(svcName(CS.svc))) + row('cal', L('التاريخ', 'Date'), esc(longDate(CS.day))) + row('clock', L('الوقت', 'Time'), '<span dir="ltr">' + esc(t12(CS.time)) + '</span>') + row('pin', L('المكان', 'Place'), esc(c.place)) + row('doc', L('مع', 'With'), esc(c.doc)) + '</ul>' +
      '<div class="fx-rem"><span class="fx-si">' + SV(IC.bell, 18) + '</span><div><b>' + L('ذكّرني قبل الموعد', 'Remind me before') + '</b><small>' + L('رسالة قبل موعدك بيوم', 'A message one day before') + '</small></div><button type="button" class="pp-tg' + (CS.rem ? ' on' : '') + '" role="switch" aria-checked="' + CS.rem + '" data-fx-rem aria-label="' + L('ذكّرني قبل الموعد', 'Remind me before') + '"><i></i></button></div>' +
      '<div class="fx-sh-a"><button type="button" class="btn btn-coral" data-fx-confirm>' + L('تأكيد الحجز', 'Confirm booking') + '</button><button type="button" class="btn btn-line" data-fx-close>' + L('رجوع', 'Back') + '</button></div>' +
      '<p class="pp-mut fx-sh-n">' + L('نسخة تجريبية — لا يُرسل أي حجز الآن.', 'Preview — no booking is sent yet.') + '</p></div>';
    D.body.appendChild(sheet); D.documentElement.classList.add('fx-lock');
    requestAnimationFrame(function () { sheet.classList.add('in'); var b = sheet.querySelector('[data-fx-confirm]'); if (b) b.focus({ preventScroll: true }); });
  }
  function closeSheet(now) {
    if (!sheet) return; var s = sheet; sheet = null; D.documentElement.classList.remove('fx-lock');
    if (now || RM) s.remove(); else { s.classList.remove('in'); setTimeout(function () { s.remove(); }, 280); }
    if (lastFocus && lastFocus.focus) try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
  }

  /* ---------- one delegated click handler ---------- */
  D.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-fx-ask],[data-fx-explain],[data-fx-flt],[data-fx-cancel],[data-fx-cancel-yes],[data-fx-cancel-no],[data-fx-ics],[data-fx-svc],[data-fx-mo],[data-fx-day],[data-fx-time],[data-fx-close],[data-fx-confirm],[data-fx-rem]');
    if (!t) return; var f = F(), host = D.getElementById('fxCal');
    if (t.hasAttribute('data-fx-ask')) { e.preventDefault(); if (window.RB_FAI_ASK) { window.RB_FAI_ASK(t.dataset.fxAsk); var top = function () { var hd = D.querySelector('#acct .pp-head'); if (hd) hd.scrollIntoView({ block: 'start', behavior: 'auto' }); else scrollTo(0, 0); }; top();
      /* the tab click in app.js starts a smooth scroll that would carry on past the title: settle on the title once it ends */
      setTimeout(function () { var hd = D.querySelector('#acct .pp-head'), y = hd ? hd.getBoundingClientRect().top : 0; if (y < 60 || y > innerHeight * .45) top(); }, 650); } return; }
    if (t.hasAttribute('data-fx-explain')) { explain(t); return; }
    if (t.hasAttribute('data-fx-flt')) { var sec = t.closest('.fx-rec'); sec.querySelectorAll('[data-fx-flt]').forEach(function (b) { b.setAttribute('aria-selected', b === t); }); sec.dataset.all = ''; recShow(sec); return; }
    if (t.hasAttribute('data-fx-more')) { var sc = t.closest('.fx-rec'); sc.dataset.all = '1'; recShow(sc); return; }
    if (t.hasAttribute('data-fx-cancel')) { var cf = t.closest('.fx-up').querySelector('.fx-confirm'); cf.hidden = false; var y = cf.querySelector('[data-fx-cancel-no]'); if (y) y.focus(); return; }
    if (t.hasAttribute('data-fx-cancel-no')) { t.closest('.fx-confirm').hidden = true; return; }
    if (t.hasAttribute('data-fx-cancel-yes')) { t.closest('.fx-confirm').hidden = true; toast(L('نسخة تجريبية — الإلغاء يتفعّل بعد ربط النظام', 'Preview — cancelling works once connected')); return; }
    if (t.hasAttribute('data-fx-ics') && f) { ics(f.cal.next, f.cal.nextTime, f.next.name, f.cal.place); return; }
    if (t.hasAttribute('data-fx-svc')) { CS.svc = t.dataset.fxSvc; renderCal(host); return; }
    if (t.hasAttribute('data-fx-mo')) { CS.mo = Math.max(0, Math.min(2, CS.mo + +t.dataset.fxMo)); CS.day = ''; CS.time = ''; renderCal(host); return; }
    if (t.hasAttribute('data-fx-day')) { CS.day = t.dataset.fxDay; CS.time = ''; renderCal(host); var g = host.querySelector('.fx-slots'); if (g && innerWidth < 761) g.scrollIntoView({ block: 'nearest', behavior: RM ? 'auto' : 'smooth' }); return; }
    if (t.hasAttribute('data-fx-time')) { CS.time = t.dataset.fxTime; renderCal(host); openSheet(); return; }
    if (t.hasAttribute('data-fx-rem')) { CS.rem = !CS.rem; t.classList.toggle('on', CS.rem); t.setAttribute('aria-checked', CS.rem); return; }
    if (t.hasAttribute('data-fx-confirm')) { closeSheet(); toast(L('نسخة تجريبية — الحجز يتفعّل بعد ربط النظام', 'Preview — booking works once connected')); return; }
    if (t.hasAttribute('data-fx-close')) { closeSheet(); return; }
  });
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheet) closeSheet(); });
  addEventListener('hashchange', function () { closeSheet(true); });

  /* ---------- phone hub («حسابي», built by mobile-x.js): app-style tiles on top ---------- */
  function hubTiles() {
    var hub = D.querySelector('#acct .mx-ah'), f = F(); if (!hub || !f || !f.cal || hub.style.display === 'none') return;
    var pf = hub.querySelector('.mx-apf'), old = hub.querySelector('.fx-hubb'), sig = [f.A, f.prog, f.left, f.metric.label].join('|');
    if (old && old.dataset.sig === sig && old.previousElementSibling === pf) return; if (old) old.remove();
    var v = f.metric.vals, lo = Math.min.apply(0, v), hi = Math.max.apply(0, v), pd = (hi - lo) * .25 || 1;
    var pts = v.map(function (x, i) { return (i ? 'L' : 'M') + (f.A ? 156 - i * (152 / (v.length - 1)) : 4 + i * (152 / (v.length - 1))).toFixed(1) + ' ' + (26 - (x - lo + pd) / (hi - lo + 2 * pd) * 22).toFixed(1); }).join(' ');
    var u = f.metric.unit, uA = f.A ? ({ kg: 'كجم', cm: 'سم' }[u] || u) : u, last = v[v.length - 1], lv = last >= 1000 ? Math.round(last).toLocaleString('en-GB') : (Number.isInteger(last) ? last : last.toFixed(1));
    var box = D.createElement('div'); box.className = 'fx-hubb'; box.dataset.sig = sig;
    box.innerHTML = '<button type="button" class="w" data-mxdt="appt"><span class="fx-hd"><i>' + L('السبت', 'Sat') + '</i><em dir="ltr">19</em><i>' + L('ديسمبر', 'Dec') + '</i></span><small>' + L('موعدك القادم · بعد 5 أيام', 'Next appointment · in 5 days') + '</small><b>' + esc(f.next.name) + '</b><small dir="ltr" style="text-align:start">' + esc(f.next.time) + '</small></button>' +
      '<button type="button" data-mxdt="journey"><small>' + L('رصيد الباقة', 'Package balance') + '</small><span class="n" dir="ltr" data-fx-count="' + f.left + '">' + f.left + '</span><small>' + L('جلسات متبقية', 'sessions left') + '</small></button>' +
      '<button type="button" data-mxdt="metrics"><small>' + L('آخر قياس · ', 'Latest · ') + esc(f.metric.label) + '</small><span class="n" dir="ltr">' + lv + '<small> ' + esc(uA) + '</small></span><svg class="fx-spk" viewBox="0 0 160 30" preserveAspectRatio="none" aria-hidden="true"><path d="' + pts + '" pathLength="1" class="fx-draw" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg></button>';
    if (pf) pf.after(box); else hub.prepend(box); counters(box);
  }
  var hbT = 0; new MutationObserver(function () { if (hbT) return; hbT = setTimeout(function () { hbT = 0; try { hubTiles(); } catch (e) {} }, 400); }).observe(D.body, { childList: true, subtree: true });
  addEventListener('hashchange', function () { setTimeout(hubTiles, 700); });

  /* records: filter + first 4 then «عرض المزيد» */
  function recShow(sec) {
    if (!sec) return; var on = sec.querySelector('[data-fx-flt][aria-selected="true"]'), k = on ? on.dataset.fxFlt : 'all', all = sec.dataset.all === '1', n = 0, tot = 0;
    sec.querySelectorAll('.fx-tl li').forEach(function (li) { var m = k === 'all' || li.dataset.k === k; if (m) tot++; var show = m && (all || tot <= 4); li.hidden = !show; if (show && !RM) { li.style.animation = 'none'; void li.offsetWidth; li.style.animation = ''; li.style.setProperty('--i', n++); } });
    var mb = sec.querySelector('[data-fx-more]'); if (mb) mb.hidden = all || tot <= 4;
  }

  /* ---------- run after every client-file render (chained after file-ai) ---------- */
  function run(el) {
    if (!el || !el.querySelector('.ppx')) return;
    shimmer(el); counters(el); renderCal(el.querySelector('#fxCal')); recShow(el.querySelector('.fx-rec')); setTimeout(hubTiles, 650); setTimeout(hubTiles, 1400);
  }
  var prev = window.RB_FAI;
  window.RB_FAI = function (el) { if (prev) try { prev(el); } catch (e) { (window.__fxErr = window.__fxErr || []).push(e.message); } run(el); };
})();
