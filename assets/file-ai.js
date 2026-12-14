/* =====================================================================
   FILE-AI — «اسأل ملفك» (14 Dec 2026, جابر)
   Chat with the client file + AI motion (particle orb, thinking steps, streamed answers,
   glowing sources). Answers are built ONLY from window.RB_FILE (the file data app.js renders);
   nothing is sent to any server or AI provider (PDPL — health data stays here).
   No medical advice: clinical questions are routed to the care team.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__faiX) return; window.__faiX = 1;
  var D = document, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var norm = function (t) { return String(t || '').toLowerCase().replace(/[ً-ٟـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي'); };
  var SV = function (d, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 16) + '" height="' + (s || 16) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var SPARK = '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>';
  var LOCK = '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>';
  var SEND = '<path d="M5 12h14M13 6l6 6-6 6"/>', MIC = '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>';

  /* ---------- particle orb (fibonacci sphere, canvas 2D) ---------- */
  var orbs = [];
  function orb(host, size, n) {
    var c = D.createElement('canvas'), dpr = Math.min(2, window.devicePixelRatio || 1); c.width = c.height = size * dpr; host.appendChild(c);
    var g = c.getContext('2d'), P = [], N = n || 260;
    for (var i = 0; i < N; i++) { var y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963; P.push([Math.cos(th) * r, y, Math.sin(th) * r]); }
    var o = { c: c, g: g, P: P, s: size * dpr, a: Math.random() * 6, speed: 1, host: host };
    orbs.push(o); draw(o); return o;
  }
  function draw(o) {
    var g = o.g, s = o.s, R = s * .36, cx = s / 2, cy = s / 2, ca = Math.cos(o.a), sa = Math.sin(o.a), cb = Math.cos(.42), sb = Math.sin(.42);
    g.clearRect(0, 0, s, s);
    var think = o.host.classList.contains('think'), pulse = think ? 1 + .06 * Math.sin(o.a * 9) : 1;
    for (var i = 0; i < o.P.length; i++) {
      var p = o.P[i], x = p[0] * ca + p[2] * sa, z = -p[0] * sa + p[2] * ca, y = p[1] * cb - z * sb; z = p[1] * sb + z * cb;
      var wob = 1 + .05 * Math.sin(o.a * 3 + p[1] * 6) * (think ? 2.2 : 1), k = (z + 1.6) / 2.6, px = cx + x * R * wob * pulse, py = cy + y * R * wob * pulse;
      var red = (Math.sin(o.a * 1.3 + p[1] * 3 + p[0] * 2) + 1) / 2;
      g.fillStyle = red > .55 ? 'rgba(222,140,140,' + (.25 + .7 * k) + ')' : 'rgba(255,255,255,' + (.12 + .55 * k) + ')';
      g.beginPath(); g.arc(px, py, (.6 + 1.5 * k) * (s / 150), 0, 6.283); g.fill();
    }
  }
  function loop() { for (var i = orbs.length - 1; i >= 0; i--) { var o = orbs[i]; if (!o.c.isConnected) { orbs.splice(i, 1); continue; } o.a += .006 * (o.host.classList.contains('think') ? 3.2 : 1); draw(o); } requestAnimationFrame(loop); }
  if (!RM) requestAnimationFrame(loop);
  function mkOrb(size, cls) { var h = D.createElement('span'); h.className = 'fai-orb ' + (cls || ''); h.style.setProperty('--s', size + 'px'); orb(h, size, size > 80 ? 300 : 120); return h; }

  /* ---------- answer engine (local, rule-based, from the file only) ---------- */
  function F() { return window.RB_FILE || null; }
  function A() { var f = F(); return !f || f.A !== false; }
  function L(ar, en) { return A() ? ar : en; }
  function spark(vals, rtl) {
    var lo = Math.min.apply(0, vals), hi = Math.max.apply(0, vals), pad = (hi - lo) * .3 || 1, W = 300, H = 56;
    var pts = vals.map(function (v, i) { return [rtl ? W - 8 - i * ((W - 16) / (vals.length - 1)) : 8 + i * ((W - 16) / (vals.length - 1)), H - 8 - (v - lo + pad) / (hi - lo + 2 * pad) * (H - 16)]; });
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
    return '<svg class="fai-spark" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" dir="ltr"><defs><linearGradient id="fsg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".3"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="' + d + ' L' + pts[pts.length - 1][0] + ' ' + H + ' L' + pts[0][0] + ' ' + H + ' Z" fill="url(#fsg)"/><path class="l" d="' + d + '" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>' +
      pts.map(function (p, i) { return i === pts.length - 1 ? '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="currentColor"/>' : ''; }).join('') + '</svg>';
  }
  var fmt = function (v) { return v >= 1000 ? Math.round(v).toLocaleString('en-GB') : (Number.isInteger(v) ? String(v) : (+v).toFixed(1)); };
  var lam = function (s) { return /^ال/.test(s) ? 'لل' + s.slice(2) : 'ل' + s; };
  function uv(m, v) { var u = m.unit || ''; return fmt(v) + (!u ? '' : /^[%/]/.test(u) ? u : ' ' + u); }
  function dv(m, v, sign) { var s = (sign ? (sign > 0 ? '+' : '−') : '') + fmt(Math.abs(v)), n = +fmt(Math.abs(v)), u = m.unit || '';
    if (/^[%/]/.test(u) && (A() || u !== '%')) return A() ? '<span dir="ltr">' + s + '</span> ' + (Number.isInteger(n) && n >= 3 && n <= 10 ? 'نقاط' : 'نقطة') : s + ' ' + (n === 1 ? 'point' : 'points');
    return '<span dir="ltr">' + s + (!u ? '' : /^[%/]/.test(u) ? u : ' ' + u) + '</span>'; }
  var INT = [
    ['left', ['متبقي', 'باقي', 'رصيد', 'كم جلسه', 'جلسات', 'left', 'remaining', 'sessions']],
    ['next', ['موعد', 'متي', 'الجلسه الجايه', 'القادم', 'الجايه', 'next', 'appointment', 'when']],
    ['prep', ['قبل الجلسه', 'تحضير', 'استعد', 'وش اسوي', 'ايش اسوي', 'المطلوب', 'prepare', 'before', 'to do']],
    ['trend', ['دهون', 'وزن', 'inbody', 'انبودي', 'نتيجه', 'نتايج', 'تقدم', 'تحسن', 'ترطيب', 'خصر', 'خطوات', 'progress', 'result', 'fat', 'weight']],
    ['plan', ['خطه', 'الخطه', 'برنامج', 'رحله', 'plan', 'journey']],
    ['orders', ['طلب', 'شحن', 'توصيل', 'طلبي', 'order', 'delivery']],
    ['docs', ['مستند', 'تقرير', 'فاتوره', 'ملف pdf', 'موافقه', 'document', 'report', 'invoice', 'consent']],
    ['health', ['حساسيه', 'ادويه', 'امراض', 'فصيله', 'allerg', 'medication', 'blood']],
    ['summary', ['ملخص', 'لخص', 'وضعي', 'حالتي', 'summary', 'summarize', 'overview']],
    ['msg', ['رساله', 'رسايل', 'رسائل', 'فريق الرعايه', 'message', 'care team']],
    ['visits', ['زياراتي', 'زيارات', 'سجلي', 'سجلات', 'visits', 'records']],
    ['medical', ['يوجع', 'وجع', 'احمرار', 'تورم', 'دوخه', 'حامل', 'دواء', 'جرعه', 'pain', 'swelling', 'pregnan', 'dose']]
  ];
  /* «ألم» counts only as a whole word (ألم، الألم، يألم، بألم…), never the «الم» inside المطلوب / الموعد / الملخص. Text is normalised first (أ → ا). */
  var PAIN = /(^|[^\u0621-\u064A])(و|ب|ف)?(ال)?(ا|ي|ت)?الم(ني|نا|ي|ك|ه|ها)?(?=$|[^\u0621-\u064A])|(^|[^\u0621-\u064A])(و|ب|ف)?(ال)?(ي|ت|م)?(وجع|اوجاع|وجوع)/;
  function intent(q) { var t = norm(q), best = null, bi = 0; INT.forEach(function (it) { it[1].forEach(function (k) { if (t.indexOf(norm(k)) > -1 && k.length > bi) { best = it[0]; bi = k.length; } }); }); if (best !== 'medical' && (PAIN.test(t) || /احمرار|تورم|pain|swelling/.test(t))) best = 'medical'; return best; }
  function answer(q) {
    var f = F(); if (!f) return { t: L('ما قدرت أقرأ ملفك الحين. جرّب مرة ثانية.', 'I could not read your file. Try again.'), src: [] };
    var k = intent(q), m = f.metric, first = f.first;
    if (/^(اشرح|explain)/i.test(String(q).trim()) && f.expl) return { steps: [L('قراءة قياساتك', 'Reading your measurements'), L('مقارنتها بالنطاق المستهدف', 'Comparing with your target range'), L('صياغة شرح مبسّط', 'Writing a plain explanation')], src: ['metrics'],
      t: f.expl + ' <small class="fai-disc">' + L('شرح تقريبي — أخصائيك هو المرجع.', 'Approximate explanation — your specialist is the reference.') + '</small>' };
    var bookBtn = '<button class="btn btn-coral sm" data-book="' + esc(f.next.id) + '">' + L('تغيير الموعد', 'Reschedule') + '</button>';
    switch (k) {
      case 'left': return { steps: [L('قراءة رصيد باقتك', 'Reading your package'), L('حساب الجلسات المكتملة', 'Counting completed sessions')], src: ['plan'],
        t: L('باقي لك <b>' + f.left + ' جلسات</b> من أصل ' + f.total + ' في خطة «' + esc(f.prog) + '». أنجزت ' + f.done + ' جلسات، يعني ' + f.pct + '% من الخطة.', 'You have <b>' + f.left + ' sessions</b> left of ' + f.total + ' in your «' + esc(f.prog) + '» plan — ' + f.pct + '% done.'),
        att: '<div class="fai-card"><div class="fai-row"><b>' + esc(f.prog) + '</b><span dir="ltr">' + f.done + '/' + f.total + '</span></div><div class="fai-bar"><i data-w="' + f.pct + '"></i></div>' + f.plan.map(function (p) { return '<div class="fai-row"><span>' + esc(p[0]) + '</span><small dir="ltr">' + p[1] + '/' + p[2] + '</small></div>'; }).join('') + '</div>' };
      case 'next': return { steps: [L('فتح جدول مواعيدك', 'Opening your schedule')], src: ['appt'],
        t: L('جلستك الجاية <b>' + esc(f.next.name) + '</b> يوم ' + esc(f.next.dateAr) + '، الساعة <span dir="ltr">' + esc(f.next.time) + '</span> في ' + esc(f.next.place) + '.', 'Your next session is <b>' + esc(f.next.name) + '</b> on ' + esc(f.next.dateEn) + ' at ' + esc(f.next.time) + ', ' + esc(f.next.place) + '.'),
        att: '<div class="fai-acts">' + bookBtn + '<button class="btn btn-line sm" data-toast="cal">' + L('أضف للتقويم', 'Add to calendar') + '</button></div>' };
      case 'prep': var todo = f.tasks.filter(function (x) { return !x[0]; });
        return { steps: [L('مراجعة تعليمات جلستك القادمة', 'Checking your next-session notes'), L('مطابقة المطلوب منك', 'Matching your to-dos')], src: ['tasks', 'appt'],
          t: L('قبل جلسة «' + esc(f.next.name) + '» عندك ' + todo.length + ' أشياء:', 'Before «' + esc(f.next.name) + '» you have ' + todo.length + ' things to do:'),
          att: '<div class="fai-card">' + todo.map(function (x) { return '<div class="fai-row"><span>• ' + esc(x[1]) + '</span><small>' + esc(x[2]) + '</small></div>'; }).join('') + '</div>' };
      case 'trend': var v = m.vals, d = v[v.length - 1] - v[0], good = m.dir > 0 ? d > 0 : d < 0, rtl = A();
        return { steps: [L('قراءة تقارير ' + f.src, 'Reading ' + f.src + ' reports'), L('مقارنة ' + v.length + ' قياسات', 'Comparing ' + v.length + ' readings'), L('حساب التغيّر', 'Computing the change')], src: ['metrics', 'docs'],
          t: L((good ? 'تقدّمك واضح: ' : '') + 'آخر قراءة ' + esc(lam(m.label)) + ' <b><span dir="ltr">' + esc(uv(m, v[v.length - 1])) + '</span></b>، بتغيّر <b>' + dv(m, d, d > 0 ? 1 : -1) + '</b> من أول قياس (' + esc(m.dates[0]) + ').', esc(m.label) + ' is now <b>' + esc(uv(m, v[v.length - 1])) + '</b>, ' + dv(m, d, d > 0 ? 1 : -1) + ' since ' + esc(m.dates[0]) + '.'),
          att: '<div class="fai-card"><div class="fai-kpi"><b dir="ltr">' + fmt(v[v.length - 1]) + '</b><small>' + esc(m.unit) + '</small><em dir="ltr">' + (d > 0 ? '+' : '−') + fmt(Math.abs(d)) + '</em></div>' + spark(v, rtl) + '<div class="fai-row" dir="' + (rtl ? 'rtl' : 'ltr') + '">' + m.dates.map(function (x) { return '<small>' + esc(x) + '</small>'; }).join('') + '</div></div>' };
      case 'plan': return { steps: [L('فتح خطة خدماتك', 'Opening your plan')], src: ['plan'],
        t: L('خطتك «' + esc(f.prog) + '» فيها ' + f.plan.length + ' مراحل، وأنت الحين في مرحلة <b>' + esc((f.plan.find(function (p) { return p[3] === 'now'; }) || f.plan[0])[0]) + '</b>.', 'Your «' + esc(f.prog) + '» plan has ' + f.plan.length + ' stages; you are now on <b>' + esc((f.plan.find(function (p) { return p[3] === 'now'; }) || f.plan[0])[0]) + '</b>.'),
        att: '<div class="fai-card">' + f.plan.map(function (p) { return '<div class="fai-row"><span>' + (p[3] === 'done' ? '✓ ' : p[3] === 'now' ? '● ' : '○ ') + esc(p[0]) + '</span><small dir="ltr">' + p[1] + '/' + p[2] + '</small></div>'; }).join('') + '</div><div class="fai-acts"><button class="btn btn-line sm" data-dt="journey">' + L('اعرض رحلتي', 'Open my journey') + '</button></div>' };
      case 'orders': var o = f.orders[0];
        return { steps: [L('تتبّع طلباتك', 'Tracking your orders')], src: ['orders'],
          t: L('آخر طلب <b>' + esc(o[2]) + '</b> (رقم <span dir="ltr">#' + esc(o[0]) + '</span>) حالته: <b>' + esc(f.ost[o[4] - 1] || '') + '</b>.', 'Your latest order <b>' + esc(o[2]) + '</b> (#' + esc(o[0]) + ') is <b>' + esc(f.ost[o[4] - 1] || '') + '</b>.'),
          att: '<div class="fai-card"><div class="fai-bar"><i data-w="' + Math.round(o[4] / f.ost.length * 100) + '"></i></div><div class="fai-row">' + f.ost.map(function (s) { return '<small>' + esc(s) + '</small>'; }).join('') + '</div></div><div class="fai-acts"><button class="btn btn-line sm" data-dt="orders">' + L('كل طلباتي', 'All orders') + '</button></div>' };
      case 'docs': return { steps: [L('فهرسة مستنداتك', 'Indexing your documents')], src: ['docs'],
        t: L('عندك ' + f.docs.length + ' مستندات في ملفك، آخرها <b>' + esc(f.docs[f.docs.length - 1][0]) + '</b>.', 'You have ' + f.docs.length + ' documents; the latest is <b>' + esc(f.docs[f.docs.length - 1][0]) + '</b>.'),
        att: '<div class="fai-card">' + f.docs.map(function (x) { return '<div class="fai-row"><span>' + esc(x[0]) + '</span><small dir="ltr">' + esc(x[2]) + '</small></div>'; }).join('') + '</div><div class="fai-acts"><button class="btn btn-line sm" data-dt="docs">' + L('افتح المستندات', 'Open documents') + '</button></div>' };
      case 'health': return { steps: [L('قراءة الملخص الصحي', 'Reading your health summary')], src: ['med'],
        t: L('حسب ملفك: الحساسية <b>' + esc(f.health.allergy) + '</b>، الأمراض المزمنة <b>' + esc(f.health.cond) + '</b>، الأدوية الحالية <b>' + esc(f.health.meds) + '</b>. لو تغيّر شيء، بلّغ أخصائيك عشان يحدّث ملفك.', 'From your file: allergies <b>' + esc(f.health.allergy) + '</b>, conditions <b>' + esc(f.health.cond) + '</b>, medications <b>' + esc(f.health.meds) + '</b>. Tell your clinician if anything changed.') };
      case 'summary': return summary(true);
      case 'msg': var lm = f.lastMsg || {}; return { steps: [L('فتح محادثة فريق الرعاية', 'Opening your care-team chat')], src: ['msg'],
        t: L('آخر رسالة من <b>' + esc(lm.from) + '</b> الساعة <span dir="ltr">' + esc(lm.time) + '</span>: «' + esc(lm.t) + '»', 'Latest from <b>' + esc(lm.from) + '</b> at ' + esc(lm.time) + ': “' + esc(lm.t) + '”'),
        att: '<div class="fai-acts"><button class="btn btn-line sm" data-dt="msg">' + L('افتح المحادثة', 'Open chat') + '</button></div>' };
      case 'visits': var vs = f.visits || []; return { steps: [L('ترتيب زياراتك ومستنداتك', 'Sorting your visits and documents')], src: ['appt', 'docs'],
        t: L('عندك ' + vs.length + ' زيارات و' + f.docs.length + ' مستندات في ملفك. آخر زيارة <b>' + esc((vs[0] || [])[1]) + '</b> بتاريخ ' + esc((vs[0] || [])[0]) + '.', 'You have ' + vs.length + ' visits and ' + f.docs.length + ' documents. Your latest visit was <b>' + esc((vs[0] || [])[1]) + '</b> on ' + esc((vs[0] || [])[0]) + '.'),
        att: '<div class="fai-card">' + vs.map(function (x) { return '<div class="fai-row"><span>' + esc(x[1]) + '</span><small>' + esc(x[0]) + '</small></div>'; }).join('') + '</div>' };
      case 'medical': return { steps: [L('تصنيف سؤالك', 'Classifying your question')], src: [],
        t: L('هذا سؤال طبي، والأفضل يجاوبك أخصائيك مباشرة عشان يكون الرد دقيق لحالتك. أقدر أوصّل سؤالك لفريق الرعاية الحين. ولو الحالة عاجلة اتصل بالطوارئ، أو على <b dir="ltr">920031511</b> وقت الدوام.', 'That is a clinical question — your clinician should answer it. I can pass it to your care team now. If it is urgent, call emergency services, or 920031511 during clinic hours.'),
        att: '<div class="fai-acts"><button class="btn btn-coral sm" data-dt="msg">' + L('راسل فريق الرعاية', 'Message care team') + '</button><a class="btn btn-line sm" href="tel:920031511">' + L('اتصال', 'Call') + '</a></div>' };
    }
    return { steps: [L('البحث في ملفك', 'Searching your file')], src: [],
      t: L('ما لقيت جواب لهذا في ملفك. تقدر تسألني عن جلساتك المتبقية، موعدك القادم، نتائج ' + f.src + '، خطتك، طلباتك أو مستنداتك.', 'I could not find that in your file. Ask me about sessions left, your next visit, ' + f.src + ' results, your plan, orders or documents.') };
  }
  function summary(chat) {
    var f = F(), m = f.metric, v = m.vals, d = v[v.length - 1] - v[0], good = m.dir > 0 ? d > 0 : d < 0;
    return { steps: chat ? [L('قراءة كل ملفك', 'Reading your whole file'), L('تلخيص التقدّم والمطلوب', 'Summarising progress and to-dos')] : null, src: ['plan', 'metrics', 'appt', 'tasks'],
      t: L((good ? 'تقدّمك ممتاز' : 'هذا وضعك') + ' يا ' + esc(f.first) + ': قراءة ' + esc(m.label) + ' ' + (d < 0 ? 'نزلت' : 'ارتفعت') + ' <b>' + dv(m, d) + '</b> من ' + esc(m.dates[0]) + '، وأنجزت <b>' + f.pct + '%</b> من خطتك (باقي ' + f.left + ' جلسات). جلستك الجاية <b>' + esc(f.next.name) + '</b> يوم ' + esc(f.next.dateAr) + '، وقبلها عندك ' + f.tasks.filter(function (x) { return !x[0]; }).length + ' مهام بسيطة.',
        (good ? 'Great progress, ' : 'Here is where you are, ') + esc(f.first) + ': ' + esc(m.label) + ' changed ' + dv(m, d, d < 0 ? -1 : 1).replace(/<[^>]+>/g, '') + ' since ' + esc(m.dates[0]) + ', plan ' + f.pct + '% done (' + f.left + ' sessions left). Next: ' + esc(f.next.name) + ' on ' + esc(f.next.dateEn) + '.') };
  }

  /* ---------- chat UI ---------- */
  var log = [], busy = false, pendQ = '';
  /* ✦ buttons in every file section (file-x.js) open the chat with a ready question */
  window.RB_FAI_ASK = function (q) { pendQ = String(q || ''); var A2 = D.getElementById('acct'); if (A2) A2.classList.add('mx-adet'); var t = D.querySelector('#acct .pp-nav [data-dt="ai"]'); if (t) t.click(); };
  function chips() {
    var f = F(); return [L('كم جلسة باقية لي؟', 'How many sessions left?'), L('متى موعدي الجاي؟', 'When is my next visit?'), L('كيف تقدّمي في ' + (f ? f.src : 'InBody') + '؟', 'How is my ' + (f ? f.src : 'InBody') + ' progress?'), L('وش المطلوب مني قبل الجلسة؟', 'What should I do before my session?'), L('وين وصل طلبي؟', 'Where is my order?'), L('لخّص لي ملفي', 'Summarise my file')];
  }
  function sources() {
    return [['plan', L('خطة خدماتك', 'Service plan')], ['metrics', L('قياسات ' + (F() ? F().src : ''), (F() ? F().src : '') + ' readings')], ['appt', L('المواعيد', 'Appointments')], ['tasks', L('المطلوب منك', 'To-dos')], ['orders', L('الطلبات', 'Orders')], ['docs', L('المستندات', 'Documents')], ['med', L('الملخص الصحي', 'Health summary')], ['msg', L('فريق الرعاية', 'Care team')]];
  }
  function mount(root) {
    var f = F(); if (!root || !f) return;
    root.innerHTML = '<div class="fai-main"><div class="fai-log" aria-live="polite"></div><div class="fai-comp"><div class="fai-box"><form><button type="button" class="fai-ib" data-toast="mic" aria-label="' + L('تحدّث', 'Speak') + '">' + SV(MIC, 20) + '</button><input placeholder="' + L('اسأل عن جلساتك، نتائجك، موعدك…', 'Ask about your sessions, results, visit…') + '" aria-label="' + L('سؤالك', 'Your question') + '"><button class="fai-ib fai-send" aria-label="' + L('إرسال', 'Send') + '">' + SV(SEND, 20) + '</button></form></div><div class="fai-note">' + SV(LOCK, 12) + ' ' + L('الإجابات من ملفك داخل ريبودي فقط، وما تُرسل بياناتك لأي جهة. للأسئلة الطبية أخصائيك هو المرجع.', 'Answers come only from your Rebody file; nothing leaves Rebody. Clinical questions go to your clinician.') + '</div></div></div>' +
      '<aside class="fai-side"><section class="fai-sc"><h4>' + SV(SPARK, 18) + L('مصادر ملفك', 'Your file sources') + '</h4><ul class="fai-srcl">' + sources().map(function (s) { return '<li data-src="' + s[0] + '"><i></i>' + esc(s[1]) + '</li>'; }).join('') + '</ul></section><section class="fai-sc"><h4>' + SV(LOCK, 16) + L('خصوصيتك', 'Your privacy') + '</h4><small style="font-size:13px;line-height:1.7;opacity:.75">' + L('مساعد ريبودي يقرأ ملفك عندنا فقط. ما يشخّص ولا يصف علاج، ويحوّل الأسئلة الطبية لأخصائيك.', 'The assistant only reads your file here. It never diagnoses or prescribes, and routes clinical questions to your clinician.') + '</small></section></aside>';
    var lg = root.querySelector('.fai-log'), form = root.querySelector('form'), inp = root.querySelector('input'), box = root.querySelector('.fai-box');
    if (!log.length) {
      var h = D.createElement('div'); h.className = 'fai-hero'; h.appendChild(mkOrb(150));
      h.insertAdjacentHTML('beforeend', '<h3>' + L('اسأل ملفك', 'Ask your file') + '</h3><p>' + L('مساعد ريبودي الذكي يقرأ خطتك وقياساتك ومواعيدك وطلباتك، ويجاوبك في ثواني.', 'Rebody’s assistant reads your plan, readings, visits and orders — and answers in seconds.') + '</p><div class="fai-chips">' + chips().map(function (c, i) { return '<button type="button" class="fai-chip" style="animation-delay:' + (i * 70 + 200) + 'ms" data-q="' + esc(c) + '">' + SV(SPARK, 14) + esc(c) + '</button>'; }).join('') + '</div><div class="fai-priv">' + SV(LOCK, 12) + L('بيانات تجريبية — ملفك الحقيقي يظهر بعد الربط', 'Sample data — your real file appears once connected') + '</div>');
      lg.appendChild(h);
    } else log.forEach(function (m) { lg.insertAdjacentHTML('beforeend', m); });
    lg.scrollTop = lg.scrollHeight;
    if (pendQ) { var pq = pendQ; pendQ = ''; setTimeout(function () { if (!busy) ask(pq, lg, box, root); }, RM ? 0 : 350); }
    form.onsubmit = function (e) { e.preventDefault(); var q = inp.value.trim(); if (!q || busy) return; inp.value = ''; ask(q, lg, box, root); };
    root.addEventListener('click', function (e) { var c = e.target.closest('[data-q]'); if (c && !busy) ask(c.dataset.q, lg, box, root); });
  }
  function lightSrc(root, list) { root.querySelectorAll('.fai-srcl li').forEach(function (li) { li.classList.toggle('on', list.indexOf(li.dataset.src) > -1); }); }
  function ask(q, lg, box, root) {
    busy = true; box.classList.add('busy');
    var hero = lg.querySelector('.fai-hero'); if (hero) { hero.style.transition = 'opacity .25s'; hero.style.opacity = '0'; setTimeout(function () { hero.remove(); }, 250); }
    var me = '<div class="fai-msg me"><div class="fai-bub"><p>' + esc(q) + '</p></div></div>'; log.push(me); lg.insertAdjacentHTML('beforeend', me);
    var r = answer(q), wrap = D.createElement('div'); wrap.className = 'fai-msg';
    var av = D.createElement('span'); av.className = 'fai-av'; var ob = mkOrb(34, 'think'); av.appendChild(ob); wrap.appendChild(av);
    var bub = D.createElement('div'); bub.className = 'fai-bub'; wrap.appendChild(bub); lg.appendChild(wrap);
    var steps = r.steps || [L('قراءة ملفك', 'Reading your file')];
    bub.innerHTML = '<ul class="fai-steps">' + steps.map(function (s, i) { return '<li style="animation-delay:' + (i * 380) + 'ms"><i></i><span class="fai-shim">' + esc(s) + '…</span></li>'; }).join('') + '</ul>';
    lg.scrollTop = lg.scrollHeight; lightSrc(root, r.src || []);
    var lis = bub.querySelectorAll('.fai-steps li'), T0 = RM ? 0 : 520;
    lis.forEach(function (li, i) { setTimeout(function () { li.classList.add('ok'); var s = li.querySelector('span'); s.classList.remove('fai-shim'); }, T0 * (i + 1)); });
    setTimeout(function () {
      ob.classList.remove('think');
      bub.innerHTML = '<p class="fai-caret"></p>'; var p = bub.firstChild;
      stream(p, r.t, function () {
        p.classList.remove('fai-caret');
        if (r.src && r.src.length) bub.insertAdjacentHTML('beforeend', '<div class="fai-src">' + r.src.map(function (s) { var x = sources().find(function (y) { return y[0] === s; }); return x ? '<span>' + esc(x[1]) + '</span>' : ''; }).join('') + '</div>');
        if (r.att) { bub.insertAdjacentHTML('beforeend', '<div class="fai-att">' + r.att + '</div>'); setTimeout(function () { bub.querySelectorAll('.fai-bar i[data-w]').forEach(function (b) { b.style.width = b.dataset.w + '%'; }); }, 80); }
        lg.scrollTop = lg.scrollHeight; log.push(wrap.outerHTML.replace(/<canvas[^>]*><\/canvas>/g, '')); busy = false; box.classList.remove('busy');
        bindActs(bub); setTimeout(function () { lightSrc(root, []); }, 2600);
      });
    }, T0 * (steps.length + 1));
  }
  function stream(el, html, done) {
    if (RM) { el.innerHTML = html; return done(); }
    var parts = html.split(/(<[^>]+>|\s+)/).filter(Boolean), i = 0, out = '', lg = el.closest('.fai-log');
    (function step() { var n = 0; while (i < parts.length && n < 2) { out += parts[i]; if (!/^</.test(parts[i]) && /\S/.test(parts[i])) n++; i++; } el.innerHTML = out; if (lg) lg.scrollTop = lg.scrollHeight; if (i < parts.length) setTimeout(step, 38 + Math.random() * 40); else done(); })();
  }
  function bindActs(scope) {
    scope.querySelectorAll('[data-dt]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); var t = D.querySelector('#acct .pp-nav [data-dt="' + b.dataset.dt + '"]'); if (t) t.click(); }); });
    scope.querySelectorAll('[data-toast]').forEach(function (b) { b.addEventListener('click', function () { if (window.toast) window.toast(L('نسخة تجريبية — تتفعّل بعد ربط النظام', 'Preview — works once connected')); }); });
  }

  /* ---------- smart summary on the overview + floating «اسأل ملفك» ---------- */
  function sumCard(host) {
    var f = F(); if (!host || !f || host.dataset.faiOk === '1') return; host.dataset.faiOk = '1';
    host.innerHTML = '<div class="fai-sum-in"><div class="fai-sum-o"></div><div class="fai-sum-t"><small>' + SV(SPARK, 14) + L('ملخص ريبودي الذكي', 'Rebody smart summary') + '</small><p class="fai-caret"></p><div class="fai-sum-a"><button class="btn btn-coral sm" data-dt="ai">' + L('اسأل ملفك', 'Ask your file') + ' ↗</button></div></div></div>';
    host.querySelector('.fai-sum-o').appendChild(mkOrb(56, 'think'));
    var p = host.querySelector('p'), r = summary(false), go = function () { host.querySelector('.fai-orb').classList.remove('think'); stream(p, r.t, function () { p.classList.remove('fai-caret'); }); };
    if ('IntersectionObserver' in window && !RM) { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); setTimeout(go, 500); } }); io.observe(host); } else go();
    bindActs(host);
  }
  var fab;
  function ensureFab() {
    if (fab) return; fab = D.createElement('button'); fab.type = 'button'; fab.className = 'fai-fab'; fab.setAttribute('aria-label', L('اسأل ملفك', 'Ask your file'));
    fab.appendChild(mkOrb(38)); fab.insertAdjacentHTML('beforeend', '<span>' + L('اسأل ملفك', 'Ask your file') + '</span>'); D.body.appendChild(fab);
    fab.onclick = function () { var t = D.querySelector('#acct .pp-nav [data-dt="ai"]'); if (t) { var A2 = D.getElementById('acct'); if (A2) A2.classList.add('mx-adet'); t.click(); scrollTo(0, 0); } };
  }
  window.RB_FAI = function (el) {
    if (!el) return; var root = el.querySelector('#faiRoot'); if (root) { log = log; mount(root); }
    sumCard(el.querySelector('#faiSum'));
    ensureFab(); fab.querySelector('span:not(.fai-orb)').textContent = L('اسأل ملفك', 'Ask your file');
    var onPortal = (location.hash || '').indexOf('account') > -1 && D.documentElement.classList.contains('pp-in'), onAi = !!root;
    fab.classList.toggle('show', onPortal && !onAi);
  };
  window.addEventListener('hashchange', function () { if (fab) fab.classList.toggle('show', (location.hash || '').indexOf('account') > -1 && D.documentElement.classList.contains('pp-in') && !D.querySelector('#faiRoot')); });
})();
