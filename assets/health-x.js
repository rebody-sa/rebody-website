/* Rebody Health (#health) + client file (#account), working DEMO.
   #health (tools for everyone; results and saving after sign-in): food log, meal photo estimate, and the calculator library (الحاسبات).
   CALCULATOR LIBRARY: every calculator is ONE object in the CALC_LIB array (search "var CALC_LIB").
   To add a calculator, append one object there (id, cat, icon, t, d, inputs, calc, out, how, tables, info, faq);
   the library grid, search, category filter, form, validation, result card, tables and FAQ are all built from it.
   Deep link: sessionStorage 'hxt' = 'calc' + 'hxc' = <id>, or window 'rb-hxc' event { detail: <id> }.
   #account: no separate block. Inside the app's client dashboard (#acct .ppx, drawn by app.js) this file adds:
   InBody entry + readings under «نتائجي», nutritionist chat + weekly check-in under «فريق الرعاية», a «نقاط ريبودي» tab,
   medical file / ID (read-only) under «الملف الطبي», and latest calculator results + today's food log under «نظرة عامة»,
   with per-feature PDPL consent. Data stays in localStorage 'rb_health' on this device only.
   No network calls, no third-party code. Styles: assets/health-x.css (.hx2). */
(function () {
  'use strict';
  var D = document, H = D.documentElement, KEY = 'rb_health', PHONE = '920031511';
  if (window.__rbHealthX) return; window.__rbHealthX = 1;

  /* ---------- helpers ---------- */
  function isAr() { return (H.lang || '').slice(0, 2) === 'ar'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(n, d) { n = Number(n); if (!isFinite(n)) return ''; return n.toLocaleString('en-US', { maximumFractionDigits: d == null ? 1 : d }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function pdate(s) { var a = String(s).split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); }
  function today() { return ymd(new Date()); }
  function shift(s, n) { var d = pdate(s); d.setDate(d.getDate() + n); return ymd(d); }
  function fdate(s, o) { try { return pdate(s).toLocaleDateString(isAr() ? 'ar-u-nu-latn-ca-gregory' : 'en-GB', o || { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return s; } }
  function ftime(ts) { try { return new Date(ts).toLocaleTimeString(isAr() ? 'ar-u-nu-latn' : 'en-GB', { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
  function pnum(v) { var s = String(v == null ? '' : v).trim().replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 1632; }).replace(/[٫,]/g, '.'); if (s === '') return NaN; var n = Number(s); return isFinite(n) ? n : NaN; }

  var ICO = {
    chev: '<path d="M9 6l6 6-6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M5 12.5l4.2 4.2L19 7"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.4"/>',
    cam: '<path d="M4 8.5A1.5 1.5 0 015.5 7h2.3l1.4-2h5.6l1.4 2h2.3A1.5 1.5 0 0120 8.5v9a1.5 1.5 0 01-1.5 1.5h-13A1.5 1.5 0 014 17.5z"/><circle cx="12" cy="13" r="3.4"/>',
    clip: '<path d="M20 11.5l-7.8 7.8a5 5 0 01-7-7l8.3-8.3a3.4 3.4 0 014.8 4.8l-8.3 8.3a1.7 1.7 0 01-2.4-2.4l7.6-7.6"/>',
    send: '<path d="M4 12l16-8-6 16-2.5-6.5z"/><path d="M11.5 13.5L20 4"/>',
    glass: '<path d="M6 4h12l-1.5 16h-9z"/><path d="M7 9h10"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z"/>',
    plate: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/>',
    pulse: '<path d="M3 12h4l2.5-6 4 12 2.5-6H21"/>',
    chat: '<path d="M4 6.5A2.5 2.5 0 016.5 4h11A2.5 2.5 0 0120 6.5v8a2.5 2.5 0 01-2.5 2.5H10l-5 4v-4.2A2.5 2.5 0 014 14.5z"/>',
    gift: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11M12 9c-2-4-6-4-6-1.5S10 9 12 9zm0 0c2-4 6-4 6-1.5S14 9 12 9z"/>',
    cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    trash: '<path d="M5 7h14M10 11v6M14 11v6M7 7l1 13h8l1-13M9 7V4h6v3"/>',
    /* calculator library icons */
    scale: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 10a4.5 4.5 0 017 0M12 10l1.4-1.8"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
    body: '<circle cx="12" cy="4.8" r="2"/><path d="M5 9h14M12 9v6M9 21l3-6 3 6"/>',
    bolt: '<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>',
    flame: '<path d="M12 21c3.6 0 6-2.4 6-5.6 0-3.4-2.4-5.2-3.4-8.4-.4 2-1.4 3-2.6 3.6C12 7.6 10.8 5 9 3.5c0 3.5-3 5.6-3 10C6 18.6 8.4 21 12 21z"/>',
    pie: '<path d="M12 3.5a8.5 8.5 0 108.5 8.5H12z"/><path d="M15 3.8A8.5 8.5 0 0120.2 9H15z"/>',
    egg: '<path d="M12 3.5c3.3 0 6 5 6 9.2a6 6 0 01-12 0c0-4.2 2.7-9.2 6-9.2z"/>',
    run: '<circle cx="14.5" cy="4.8" r="1.8"/><path d="M6 20l3.5-5 3 2V21M8 10.5l3-3 3 2.5 2.5 3H20M11 7.5l1.5 6.5"/>',
    steps: '<path d="M8 3.5c1.7 0 2.5 1.8 2.5 4S9.6 11 8 11 5.5 9.7 5.5 7.5 6.3 3.5 8 3.5zM6 13.5h4V15a2 2 0 01-4 0zM16 8.5c1.7 0 2.5 1.8 2.5 4s-.9 3.5-2.5 3.5-2.5-1.3-2.5-3.5.8-4 2.5-4zM14 18.5h4v.5a2 2 0 01-4 0z"/>',
    drop: '<path d="M12 3.5c3 3.8 6 7.2 6 10.5a6 6 0 01-12 0c0-3.3 3-6.7 6-10.5z"/>',
    ruler: '<path d="M4 15.5L15.5 4 20 8.5 8.5 20z"/><path d="M8 12l1.5 1.5M10.5 9.5l1.5 1.5M13 7l1.5 1.5"/>',
    trend: '<path d="M3.5 7l6 6 4-4 7 7"/><path d="M20.5 11v5h-5"/>',
    waist: '<path d="M7 3.5c0 4 3 5.5 3 8.5s-3 4.5-3 8.5M17 3.5c0 4-3 5.5-3 8.5s3 4.5 3 8.5M8.5 12h7"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    spark: '<path d="M3 21l8-8"/><path d="M15 3l1.5 4.5L21 9l-4.5 1.5L15 15l-1.5-4.5L9 9l4.5-1.5z"/>',
    compass: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    hair: '<path d="M5 20v-6a7 7 0 0114 0v6"/><path d="M8 11c1.2-2 2.5-3 4-3s2.8 1 4 3M12 8v4"/>',
    shield: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
    bell: '<path d="M6 16v-5a6 6 0 0112 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 004 0"/>'
  };
  function ico(k, s, cls) { return '<svg class="hx2-i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" width="' + (s || 18) + '" height="' + (s || 18) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + ICO[k] + '</svg>'; }

  /* ---------- copy (MSA Arabic / English) ---------- */
  var TX = {
    ar: {
      page: 'صحتك مع ريبودي', title: 'صحتك مع ريبودي · عيادات ريبودي',
      sub: 'سجل الأكل وتصوير الوجبة والحاسبات في مكان واحد. استخدم الأدوات، وسجّل دخولك لعرض النتيجة وحفظها في ملفك.',
      heroAlt: 'قياس محيط الخصر بشريط القياس',
      cf: 'ملف العميل', cfS: 'نتائج InBody والتواصل مع أخصائي التغذية ونقاط ريبودي في مكان واحد.', cfTabs: 'أقسام ملف العميل',
      safe: 'بياناتك محفوظة بأمان ولا يطّلع عليها إلا فريق ريبودي المتابع لك',
      gT: 'سجّل دخولك لعرض النتيجة', gTs: 'سجّل دخولك لحفظ بياناتك', gP: 'تظهر النتيجة بعد تسجيل الدخول، وتُحفظ في ملفك لتعود إليها في أي وقت.', gPs: 'تُحفظ بياناتك في ملفك بعد تسجيل الدخول، وتعود إليها في أي وقت.', gIn: 'تسجيل الدخول', gUp: 'إنشاء حساب', gEst: 'سجّل دخولك لعرض التقدير',
      lastC: 'آخر نتائج الحاسبات', noC: 'لم تحسب أي نتيجة بعد، وستظهر هنا نتائج الحاسبات التي تستخدمها.', openC: 'افتح الحاسبات', foodT: 'سجل الأكل اليوم', noF: 'لم تسجّل وجبات اليوم بعد.', openF: 'افتح سجل الأكل', cupsT: 'أكواب الماء',
      pf: 'بيانات الملف', pfMed: 'رقم الملف الطبي', pfId: 'رقم الهوية', pfLock: 'تُعدَّل من خلال العيادة', pfN: 'الاسم', pfPh: 'الجوال', pfC: 'المدينة', pfA: 'العنوان', pfNone: 'لم تُضف بعد', ordT: 'طلباتك', ordS: 'تابع حالة طلباتك وشحنها من قسم الطلبات.', ordB: 'عرض الطلبات', adT: 'عنوان التوصيل',
      devOnly: 'تُحفظ البيانات على جهازك فقط',
      cliT: 'ملفك يكتمل بعد زيارتك الأولى', cliS: 'تُضاف قراءات InBody ومحادثة أخصائي التغذية ونقاط ريبودي إلى ملفك بعد زيارة العيادة.',
      cliP: 'المعروض أدناه معاينة ببيانات تجريبية.', book: 'احجز استشارتك الآن',
      preview: 'نسخة تجريبية: البيانات محفوظة على جهازك فقط حتى ربط نظام العيادة',
      tabs: { calc: 'الحاسبات', inbody: 'نتائج InBody', food: 'سجل الأكل', chat: 'أخصائي التغذية', photo: 'تصوير الوجبة', points: 'نقاط ريبودي' },
      tabsL: 'أقسام الأدوات',
      consent: 'أوافق على حفظ بياناتي الصحية لاستخدامها في متابعتي',
      consentNote: 'تُستخدم بياناتك لمتابعتك في ريبودي فقط.',
      needC: 'الموافقة مطلوبة قبل إدخال أي بيانات.', saveErr: 'تعذّر الحفظ على هذا الجهاز.',
      req: 'مطلوب', opt: '(اختياري)', close: 'إغلاق', add: 'إضافة', del: 'حذف', saved: 'تم الحفظ',
      /* InBody */
      ibS: 'قراءات جهاز InBody في كل زيارة، مع رسم يوضّح التغيّر بين الزيارات.', ibS2: 'أضف قراءة InBody بعد كل زيارة لتظهر في سجل زياراتك.',
      demo: 'بيانات تجريبية', demoRow: 'تجريبية', showDemo: 'عرض البيانات التجريبية',
      m: { w: 'الوزن', m: 'الكتلة العضلية', f: 'نسبة الدهون', v: 'الدهون الحشوية' },
      u: { w: 'كغ', m: 'كغ', f: '%', v: '' }, lvl: 'المستوى',
      latest: 'آخر قراءة', diff: 'الفرق عن أول قراءة', visits: 'عدد الزيارات',
      visitsH: 'سجل الزيارات', visitN: 'زيارة', th: ['التاريخ', 'الوزن (كغ)', 'العضلات (كغ)', 'الدهون (%)', 'الحشوية'],
      addR: 'إضافة قراءة', fDate: 'تاريخ القراءة', fW: 'الوزن (كغ)', fM: 'الكتلة العضلية (كغ)', fF: 'نسبة الدهون (%)', fV: 'مستوى الدهون الحشوية', saveR: 'حفظ القراءة',
      ibNote: 'تُضاف قراءاتك تلقائيًا بعد ربط جهاز InBody في العيادة',
      ibLegal: 'هذه الصفحة للمتابعة فقط ولا تقدّم تشخيصًا أو نصيحة طبية، وتُناقَش النتائج مع الأخصائي في العيادة.',
      noRows: 'لا توجد قراءات بعد.', errRange: 'القيمة خارج النطاق المتوقّع', errDate: 'التاريخ غير صالح', errReq: 'هذا الحقل مطلوب',
      addedR: 'أُضيفت القراءة',
      /* food */
      fdS: 'تسجيل الوجبات اليومية بقيم تقريبية، مع عدّاد للماء.',
      today: 'اليوم', yest: 'أمس', prev: 'اليوم السابق', next: 'اليوم التالي',
      meals: { b: 'فطور', l: 'غداء', d: 'عشاء', s: 'وجبة خفيفة' },
      empty: 'لا يوجد شيء مسجّل بعد', kcal: 'سعرة', g: 'غ',
      mac: { p: 'بروتين', c: 'كربوهيدرات', f: 'دهون' },
      tot: 'مجموع اليوم', of: 'من', tgt: 'هدفي اليومي', tgtS: 'يحدّده الشخص بنفسه أو بالتنسيق مع أخصائي التغذية.',
      tK: 'السعرات', tP: 'بروتين (غ)', tC: 'كربوهيدرات (غ)', tF: 'دهون (غ)',
      water: 'الماء', cup: 'كوب', cups: 'أكواب', waterL: 'عدد أكواب الماء',
      approx: 'قيم تقريبية لكل حصة',
      addTo: 'إضافة إلى', search: 'البحث عن طعام', portion: 'الحصة', meal: 'الوجبة',
      custom: 'عنصر غير موجود في القائمة', cName: 'اسم الطعام', cK: 'السعرات', addC: 'إضافة العنصر',
      none: 'لا توجد نتائج، ويمكن إضافة عنصر غير موجود في القائمة.', addedF: 'أُضيف إلى ',
      /* chat */
      chS: 'مراسلة فريق التغذية بخصوص سجل الأكل والمتابعة الأسبوعية.',
      team: 'فريق التغذية في ريبودي', me: 'أنت', reply: 'يرد الأخصائي خلال أوقات العمل',
      welcome: 'أهلًا بك، يسعدنا الرد على أسئلتك.',
      auto: 'وصلت رسالتك. هذه رسالة تلقائية في النسخة التجريبية.',
      ph: 'اكتب رسالتك', send: 'إرسال', attach: 'إرفاق صورة', rmAtt: 'إزالة الصورة', attL: 'صورة مرفقة',
      ck: 'المتابعة الأسبوعية', ckS: 'تُرسل إلى المحادثة ليطّلع عليها الأخصائي.',
      ckW: 'الوزن (كغ)', ckSl: 'ساعات النوم', ckE: 'مستوى الطاقة', ckN: 'ملاحظات', ckSend: 'إرسال المتابعة',
      ckMsg: 'المتابعة الأسبوعية', demoMsg: 'أرسلت صورة غداء اليوم، هل الحصة مناسبة لخطتي؟', ckOf: 'من 5', hrs: 'ساعات', emptyMsg: 'اكتب رسالة أو أرفق صورة',
      /* photo */
      phS: 'صورة الوجبة مع اختيار الطبق وحجم الحصة لتقدير القيم.',
      take: 'التقاط صورة أو رفعها', change: 'تغيير الصورة', local: 'تبقى الصورة على جهازك ولا تُرفع إلى أي خادم.',
      dish: 'اختيار الطبق', dishPick: 'اختر من القائمة', dishQ: 'ابحث عن طبق', noDish: 'لا يوجد طبق بهذا الاسم.', size: 'حجم الحصة', est: 'التقدير',
      estL: 'تقدير تقريبي، يراجعه أخصائي التغذية', ai: 'تفعيل التعرّف التلقائي بالذكاء الاصطناعي قريبًا',
      firstPhoto: 'تظهر الخيارات بعد إضافة صورة الوجبة.', toLog: 'إضافة إلى سجل الأكل',
      needFood: 'تتطلّب الإضافة إلى سجل الأكل الموافقة في قسم سجل الأكل.', goFood: 'فتح سجل الأكل',
      /* points */
      ptS: 'برنامج نقاط ريبودي، تُعلن تفاصيله قريبًا',
      /* account + footer */
      acS: 'استخدم الأدوات، وسجّل دخولك لعرض النتيجة وحفظها في ملفك.', acB: 'فتح الأدوات', ft: 'صحتك مع ريبودي',
      help: 'للاستفسار'
    },
    en: {
      page: 'Rebody Health', title: 'Rebody Health · Rebody Clinics',
      sub: 'Food log, meal photo and calculators in one place. Use the tools, and sign in to see your result and save it to your file.',
      heroAlt: 'Measuring the waist with a tape measure',
      cf: 'Client file', cfS: 'Your InBody results, nutrition specialist chat and Rebody points in one place.', cfTabs: 'Client file sections',
      safe: 'Your data is kept secure and only the Rebody team following up with you can see it.',
      gT: 'Sign in to see your result', gTs: 'Sign in to save your data', gP: 'Your result appears after you sign in and is saved in your file to come back to any time.', gPs: 'Your data is saved in your file after you sign in, to come back to any time.', gIn: 'Sign in', gUp: 'Create an account', gEst: 'Sign in to see the estimate',
      lastC: 'Latest calculator results', noC: 'No results yet. Results from the calculators you use will appear here.', openC: 'Open the calculators', foodT: 'Today\'s food log', noF: 'No meals logged today yet.', openF: 'Open the food log', cupsT: 'Cups of water',
      pf: 'File details', pfMed: 'Medical file number', pfId: 'ID number', pfLock: 'Changed through the clinic', pfN: 'Name', pfPh: 'Mobile', pfC: 'City', pfA: 'Address', pfNone: 'Not added yet', ordT: 'Your orders', ordS: 'Track your orders and delivery in the Orders section.', ordB: 'View orders', adT: 'Delivery address',
      devOnly: 'Data is saved on this device only',
      cliT: 'Your file fills in after your first visit', cliS: 'InBody readings, the nutrition specialist chat and Rebody points are added to your file after you visit the clinic.',
      cliP: 'What you see below is a preview with sample data.', book: 'Book your consultation now',
      preview: 'Preview: data is saved on this device only until the clinic system is connected',
      tabs: { calc: 'Calculators', inbody: 'InBody results', food: 'Food log', chat: 'Nutritionist', photo: 'Meal photo', points: 'Rebody points' },
      tabsL: 'Tool sections',
      consent: 'I agree to my health data being saved for my follow-up',
      consentNote: 'Your data is used only for your follow-up at Rebody.',
      needC: 'Consent is required before entering any data.', saveErr: 'Could not save on this device.',
      req: 'required', opt: '(optional)', close: 'Close', add: 'Add', del: 'Delete', saved: 'Saved',
      ibS: 'Your InBody readings from each visit, with a chart of the change between visits.', ibS2: 'Add an InBody reading after each visit to see it in your visit history.',
      demo: 'Sample data', demoRow: 'sample', showDemo: 'Show sample data',
      m: { w: 'Weight', m: 'Muscle mass', f: 'Body fat', v: 'Visceral fat' },
      u: { w: 'kg', m: 'kg', f: '%', v: '' }, lvl: 'level',
      latest: 'Latest reading', diff: 'Change since first reading', visits: 'Visits',
      visitsH: 'Visit history', visitN: 'Visit', th: ['Date', 'Weight (kg)', 'Muscle (kg)', 'Fat (%)', 'Visceral'],
      addR: 'Add a reading', fDate: 'Reading date', fW: 'Weight (kg)', fM: 'Muscle mass (kg)', fF: 'Body fat (%)', fV: 'Visceral fat level', saveR: 'Save reading',
      ibNote: 'Your readings are added automatically once the clinic InBody device is connected',
      ibLegal: 'This page is for tracking only. It does not give a diagnosis or medical advice; results are discussed with your specialist at the clinic.',
      noRows: 'No readings yet.', errRange: 'Value is outside the expected range', errDate: 'Invalid date', errReq: 'This field is required',
      addedR: 'Reading added',
      fdS: 'Log your daily meals with approximate values, plus a water counter.',
      today: 'Today', yest: 'Yesterday', prev: 'Previous day', next: 'Next day',
      meals: { b: 'Breakfast', l: 'Lunch', d: 'Dinner', s: 'Snack' },
      empty: 'Nothing logged yet', kcal: 'kcal', g: 'g',
      mac: { p: 'Protein', c: 'Carbs', f: 'Fat' },
      tot: 'Day total', of: 'of', tgt: 'My daily target', tgtS: 'Set by you, or together with your nutritionist.',
      tK: 'Calories', tP: 'Protein (g)', tC: 'Carbs (g)', tF: 'Fat (g)',
      water: 'Water', cup: 'cup', cups: 'cups', waterL: 'Cups of water',
      approx: 'Approximate values per portion',
      addTo: 'Add to', search: 'Search foods', portion: 'Portion', meal: 'Meal',
      custom: 'Item not in the list', cName: 'Food name', cK: 'Calories', addC: 'Add item',
      none: 'No results. You can add an item that is not in the list.', addedF: 'Added to ',
      chS: 'Message the nutrition team about your food log and weekly check-in.',
      team: 'Rebody nutrition team', me: 'You', reply: 'The nutritionist replies during working hours',
      welcome: 'Welcome. We are happy to answer your questions.',
      auto: 'Your message has arrived. This is an automatic message in the preview.',
      ph: 'Write your message', send: 'Send', attach: 'Attach a photo', rmAtt: 'Remove photo', attL: 'Attached photo',
      ck: 'Weekly check-in', ckS: 'Sent to the chat for the nutritionist to review.',
      ckW: 'Weight (kg)', ckSl: 'Sleep hours', ckE: 'Energy level', ckN: 'Notes', ckSend: 'Send check-in',
      ckMsg: 'Weekly check-in', demoMsg: 'I sent a photo of today\'s lunch. Is the portion right for my plan?', ckOf: 'of 5', hrs: 'hours', emptyMsg: 'Write a message or attach a photo',
      phS: 'Take a photo of your meal, then choose the dish and portion size for an estimate.',
      take: 'Take or upload a photo', change: 'Change photo', local: 'The photo stays on your device and is not uploaded anywhere.',
      dish: 'Choose the dish', dishPick: 'Choose from the list', dishQ: 'Search for a dish', noDish: 'No dish matches that name.', size: 'Portion size', est: 'Estimate',
      estL: 'Approximate estimate, reviewed by the nutritionist', ai: 'Automatic AI recognition is coming soon',
      firstPhoto: 'Options appear after you add a photo of the meal.', toLog: 'Add to food log',
      needFood: 'Adding to the food log needs consent in the Food log section.', goFood: 'Open food log',
      ptS: 'Rebody points programme: details will be announced soon',
      acS: 'Use the tools, and sign in to see your result and save it to your file.', acB: 'Open the tools', ft: 'Rebody Health',
      help: 'Questions'
    }
  };
  function T() { return isAr() ? TX.ar : TX.en; }

  /* ---------- built-in food list: approximate values per portion (kcal, protein g, carbs g, fat g) ---------- */
  var FOODS = [
    ['kabsa', 'كبسة دجاج', 'Chicken kabsa', 'صحن متوسط', '1 medium plate', 620, 35, 72, 20],
    ['mandi', 'مندي لحم', 'Lamb mandi', 'صحن متوسط', '1 medium plate', 760, 40, 75, 32],
    ['jareesh', 'جريش', 'Jareesh', 'كوب', '1 cup', 280, 9, 45, 7],
    ['margoog', 'مرقوق', 'Margoog', 'صحن صغير', '1 small bowl', 350, 18, 45, 10],
    ['saleeg', 'سليق', 'Saleeg', 'كوب', '1 cup', 330, 15, 42, 11],
    ['harees', 'هريس', 'Harees', 'كوب', '1 cup', 300, 16, 40, 8],
    ['qursan', 'قرصان', 'Qursan', 'صحن صغير', '1 small bowl', 320, 15, 45, 9],
    ['dates', 'تمر (3 حبات)', 'Dates (3 pieces)', '3 حبات', '3 pieces', 70, 0.6, 18, 0.1],
    ['laban', 'لبن', 'Laban', 'كوب', '1 cup', 120, 8, 11, 5],
    ['milktea', 'شاي بالحليب', 'Milk tea', 'كوب', '1 cup', 80, 2, 12, 2.5],
    ['qahwa', 'قهوة عربية', 'Arabic coffee', '3 فناجين', '3 small cups', 5, 0.2, 1, 0],
    ['sambosa', 'سمبوسة', 'Sambosa', 'حبة', '1 piece', 130, 5, 12, 7],
    ['foul', 'فول', 'Foul', 'كوب', '1 cup', 230, 13, 30, 7],
    ['tamees', 'تميس', 'Tamees', 'رغيف', '1 piece', 280, 9, 55, 3],
    ['shawarma', 'شاورما دجاج', 'Chicken shawarma', 'ساندويتش', '1 sandwich', 450, 25, 45, 18],
    ['fattoush', 'فتوش', 'Fattoush', 'صحن', '1 plate', 180, 3, 20, 10],
    ['tabbouleh', 'تبولة', 'Tabbouleh', 'صحن', '1 plate', 140, 3, 15, 8],
    ['hummus', 'حمص', 'Hummus', '4 ملاعق كبيرة', '4 tablespoons', 160, 5, 9, 11],
    ['rice', 'أرز أبيض', 'White rice', 'كوب مطبوخ', '1 cup cooked', 205, 4, 45, 0.4],
    ['brbread', 'خبز بر', 'Whole wheat bread', 'رغيف صغير', '1 small loaf', 170, 6, 35, 1.5],
    ['egg', 'بيض مسلوق', 'Boiled egg', 'بيضة', '1 egg', 78, 6, 0.6, 5],
    ['chicken', 'صدر دجاج مشوي', 'Grilled chicken breast', '150 غ', '150 g', 250, 46, 0, 5],
    ['hamour', 'سمك هامور مشوي', 'Grilled hamour', '150 غ', '150 g', 175, 36, 0, 2.5],
    ['salad', 'سلطة خضار', 'Vegetable salad', 'صحن بدون صلصة', '1 plate, no dressing', 50, 2, 10, 0.3],
    ['apple', 'تفاح', 'Apple', 'حبة متوسطة', '1 medium', 95, 0.5, 25, 0.3],
    ['banana', 'موز', 'Banana', 'حبة متوسطة', '1 medium', 105, 1.3, 27, 0.4],
    ['greek', 'زبادي يوناني', 'Greek yogurt', 'علبة 170 غ', '1 pot, 170 g', 100, 17, 6, 0.7],
    ['lfmilk', 'حليب قليل الدسم', 'Low fat milk', 'كوب', '1 cup', 105, 8, 12, 2.5],
    ['oj', 'عصير برتقال طبيعي', 'Fresh orange juice', 'كوب', '1 cup', 110, 2, 26, 0.5],
    ['water', 'ماء', 'Water', 'كوب', '1 cup', 0, 0, 0, 0]
  ].map(function (a) { return { id: a[0], ar: a[1], en: a[2], par: a[3], pen: a[4], k: a[5], p: a[6], c: a[7], f: a[8] }; });
  function food(id) { for (var i = 0; i < FOODS.length; i++) if (FOODS[i].id === id) return FOODS[i]; return null; }
  function fname(f) { return isAr() ? f.ar : f.en; }
  function fport(f) { return isAr() ? f.par : f.pen; }
  var PORTIONS = [[0.5, '½'], [1, '1'], [1.5, '1½'], [2, '2']];
  function plabel(q) { for (var i = 0; i < PORTIONS.length; i++) if (PORTIONS[i][0] === q) return PORTIONS[i][1]; return fmt(q); }

  /* sample InBody visits (clearly labelled as sample data) */
  var DEMO = [
    { d: '2026-08-30', w: 92.4, m: 33.1, f: 38.2, v: 13 },
    { d: '2026-09-27', w: 91.6, m: 33.3, f: 37.6, v: 13 },
    { d: '2026-10-25', w: 91.9, m: 33.6, f: 37.0, v: 12 },
    { d: '2026-11-22', w: 90.8, m: 33.8, f: 36.4, v: 12 }
  ];
  var MET = ['w', 'm', 'f', 'v'];
  var RANGE = { w: [20, 300], m: [5, 150], f: [1, 80], v: [1, 30] };

  /* ---------- storage (this device only) ---------- */
  function blank() { return { v: 1, consent: {}, inbody: [], showDemo: true, food: {}, water: {}, target: {}, chat: [], calc: {}, cv: {} }; }
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && typeof o === 'object') { var b = blank(); for (var k in b) if (!(k in o) || o[k] == null) o[k] = b[k]; return o; } } catch (e) {} return blank(); }
  var S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { toast(T().saveErr); return false; } }

  /* UI state (not stored) */
  var U = { tab: 'calc', pend: '', metric: 'w', day: today(), dlg: false, meal: 'b', q: '', portion: 1, photo: null, dish: '', pq: 1, pmeal: 'l', att: null, wd: '', ctab: '', calc: 'bmi', cv: {}, cdone: {} };
  try { var st = sessionStorage.getItem('rb_health_tab'); if (st && TX.ar.tabs[st]) U.tab = st; } catch (e) {}

  /* ---------- toast ---------- */
  var toastT;
  function toast(msg) { var el = D.getElementById('hx2Toast'); if (!el) { el = D.createElement('div'); el.id = 'hx2Toast'; el.className = 'hx2-toast'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); D.body.appendChild(el); }
    el.textContent = msg; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove('on'); }, 2400); }

  /* ---------- sections ---------- */
  function sec() {
    var s = D.getElementById('health'); if (s) return s; var m = D.querySelector('main'); if (!m) return null;
    s = D.createElement('section'); s.id = 'health'; s.className = 'sec hx2'; s.setAttribute('data-pages', 'health');
    s.hidden = H.dataset.page !== 'health'; s.innerHTML = '<div class="wrap hx2-wrap"></div>';
    m.appendChild(s); return s;
  }
  function heroHTML(x) {
    return '<header class="hx2-hero"><div class="hx2-ht"><h1 class="hx2-h1">' + esc(x.page) + '</h1><p class="hx2-sub">' + esc(x.sub) + '</p>' +
      '<p class="hx2-prev">' + ico('lock', 18) + '<span>' + esc(x.safe) + '</span></p></div>' +
      '<div class="hx2-hv"><img src="assets/media/v11/px-6461076-800.webp" srcset="assets/media/v11/px-6461076-800.webp 800w, assets/media/v11/px-6461076-1600.webp 1600w" sizes="(max-width: 900px) 100vw, 70vw" width="1600" height="1068" alt="' + esc(x.heroAlt) + '" fetchpriority="high" decoding="async"></div></header>';
  }

  /* ---------- sign-in state (demo: localStorage 'rb_auth', or the site's own sign-in class 'pp-in') ----------
     rb_auth examples: {"type":"medical","file":"RB-000123","idMasked":"1•••••••45","name":"…","phone":"05…","city":"…","address":"…"}
                       {"type":"shop","name":"…","phone":"05…","city":"…","address":"…"} */
  function auth() { var a = null; try { a = JSON.parse(localStorage.getItem('rb_auth') || 'null'); } catch (e) {} if (a && typeof a === 'object') return a; return H.classList.contains('pp-in') ? { type: 'shop' } : null; }
  function authKey() { var a = auth(); return a ? JSON.stringify(a) : ''; }
  /* «سجّل دخولك» dialog: shown when a guest presses Calculate or Save; both buttons lead to #account ('rb_auth_next' = login | signup) */
  function openGate(kind) {
    var x = T(), ret = D.activeElement; if (U.dlg) closeDlg(true); closeGate(); var o = D.createElement('div'); o.className = 'hx2-ov hx2-gate'; o.id = 'hx2Gate';
    o.innerHTML = '<div class="hx2-dlg hx2-gdlg" role="dialog" aria-modal="true" aria-labelledby="hx2GateT" aria-describedby="hx2GateP">' +
      '<button type="button" class="hx2-ar hx2-gx" data-gx aria-label="' + esc(x.close) + '">' + ico('x', 18) + '</button>' +
      '<span class="hx2-gi" aria-hidden="true">' + ico('lock', 26) + '</span><h2 class="hx2-h3" id="hx2GateT">' + esc(kind === 'res' ? x.gT : x.gTs) + '</h2>' +
      '<p class="hx2-ps" id="hx2GateP">' + esc(kind === 'res' ? x.gP : x.gPs) + '</p>' +
      '<div class="hx2-gb"><button type="button" class="hx2-btn hx2-red" data-ga="login">' + esc(x.gIn) + '</button><button type="button" class="hx2-btn hx2-ghost" data-ga="signup">' + esc(x.gUp) + '</button></div>' +
      '<p class="hx2-loc">' + ico('lock', 16) + '<span>' + esc(x.safe) + '</span></p></div>';
    D.body.appendChild(o); H.classList.add('hx2-lock');
    function done() { closeGate(); if (ret && ret.isConnected && ret.focus) ret.focus({ preventScroll: true }); }
    o.addEventListener('click', function (e) { var a = e.target.closest('[data-ga]');
      if (a) { closeGate(); try { sessionStorage.setItem('rb_auth_next', a.dataset.ga); } catch (x2) {} location.hash = '#account'; return; }
      if (e.target === o || e.target.closest('[data-gx]')) done(); });
    o.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); done(); } if (e.key === 'Tab') { var f = o.querySelectorAll('button'), a = f[0], z = f[f.length - 1]; if (e.shiftKey && D.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && D.activeElement === z) { e.preventDefault(); a.focus(); } } });
    o.querySelector('[data-ga]').focus();
  }
  function closeGate() { var o = D.getElementById('hx2Gate'); if (o) { o.remove(); if (!U.dlg) H.classList.remove('hx2-lock'); } }

  /* ---------- tabs: #health = tools for everyone (sign-in to see and save results); client data lives in the account dashboard ---------- */
  var TA = ['calc', 'food', 'photo'], DASHT = { inbody: 'metrics', chat: 'msg', points: 'points' };
  var G = { h: { tabs: TA, k: 'tab', pid: 'hx2Panel', ss: 'rb_health_tab', page: 'health', root: function () { return D.getElementById('health'); } } };
  if (TA.indexOf(U.tab) < 0) U.tab = 'calc';
  function grpOf(k) { return TA.indexOf(k) >= 0 ? 'h' : ''; }
  var curG = 'h';
  function tabsHTML(gk, label) {
    var x = T(), g = G[gk], cur = U[g.k];
    return '<div class="hx2-tabs hx2-t' + g.tabs.length + '" role="tablist" aria-label="' + esc(label) + '">' + g.tabs.map(function (k) {
      return '<button type="button" role="tab" class="hx2-tab" id="' + g.pid + 'T-' + k + '" data-tab="' + k + '" aria-controls="' + g.pid + '" aria-selected="' + (cur === k) + '" tabindex="' + (cur === k ? 0 : -1) + '">' + esc(x.tabs[k]) + '</button>'; }).join('') + '</div>' +
      '<div class="hx2-panel" id="' + g.pid + '" role="tabpanel" aria-labelledby="' + g.pid + 'T-' + cur + '"></div>';
  }
  function bindTabs(w, gk) {
    var g = G[gk], tl = w.querySelector('.hx2-tabs');
    tl.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { setTab(b.dataset.tab); }; });
    tl.onkeydown = function (e) { var L = g.tabs, i = L.indexOf(U[g.k]), rtl = H.dir === 'rtl', n = null;
      if (e.key === 'ArrowRight') n = i + (rtl ? -1 : 1); else if (e.key === 'ArrowLeft') n = i + (rtl ? 1 : -1); else if (e.key === 'Home') n = 0; else if (e.key === 'End') n = L.length - 1;
      if (n === null) return; e.preventDefault(); n = (n + L.length) % L.length; setTab(L[n]); var b = tl.querySelector('[data-tab="' + L[n] + '"]'); if (b) b.focus(); };
  }
  function render() {
    var s = sec(); if (!s) return; var w = s.querySelector('.hx2-wrap'), x = T();
    s.dataset.l = H.lang;
    w.innerHTML = heroHTML(x) + tabsHTML('h', x.tabsL);
    bindTabs(w, 'h'); panel('h');
  }
  function pfRow(lab, val, lock, ltr) { var x = T();
    return '<div class="hx2-pfr' + (lock ? ' is-lock' : '') + '"><small>' + esc(lab) + '</small><b' + (ltr && val ? ' dir="ltr"' : '') + '>' + esc(val || x.pfNone) + '</b>' + '</div>'; }
  function maskId(a) { if (a.idMasked) return a.idMasked; var d = String(a.id || '').replace(/\D/g, ''); return d.length > 4 ? d[0] + new Array(d.length - 2).join('•') + d.slice(-2) : ''; }
  function setTab(k) {
    var gk = grpOf(k); if (!gk) return; var g = G[gk]; U[g.k] = k; U.wd = ''; try { sessionStorage.setItem(g.ss, k); } catch (e) {}
    var r = g.root(), w = r && r.querySelector('.hx2-tabs'); if (!w) return render();
    w.querySelectorAll('[data-tab]').forEach(function (b) { var on = b.dataset.tab === k; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
    var p = D.getElementById(g.pid); if (p) p.setAttribute('aria-labelledby', g.pid + 'T-' + k);
    panel(gk);
  }
  function panel(gk) {
    var g = G[gk], p = D.getElementById(g.pid); if (!p) return; var k = U[g.k];
    /* draw a panel only while its page is open (no hidden duplicates, less work) */
    if (H.dataset.page !== g.page) { if (p.firstChild) p.innerHTML = ''; p.dataset.tab = ''; return; }
    p.dataset.tab = k; curG = gk;
    ({ inbody: pInbody, food: pFood, chat: pChat, photo: pPhoto, points: pPoints, calc: pCalc })[k](p);
  }
  function head(k, sub) { var x = T(); return '<div class="hx2-ph"><h2 class="hx2-h2">' + esc(x.tabs[k]) + '</h2><p>' + esc(sub) + '</p></div>'; }
  function head3(k, sub) { var x = T(); if (curG === 'h') return head(k, sub); return '<div class="hx2-ph hx2-ph3"><h3 class="hx2-h3">' + esc(x.tabs[k]) + '</h3><p>' + esc(sub) + '</p></div>'; }

  /* open tools: nothing leaves the device, no consent wording, just a clear-data control */
  /* reassurance line (no clear-data or withdraw controls, owner's decision) */
  function localLine() { return '<p class="hx2-loc">' + ico('lock', 16) + '<span>' + esc(T().safe) + '</span></p>'; }
  function bindBook(p) { var b = p.querySelector('[data-hx-book]'); if (b) b.onclick = function () { var o = D.querySelector('[data-book="consult"]:not([data-hx-book])'); if (o) o.click(); else location.hash = '#contact'; }; }

  /* consent per feature (Saudi PDPL), clinic-client tools only */
  /* one consent for the whole client file (asked once, the first time something is saved; never repeated per tab) */
  function hasConsent() { for (var k in S.consent) if (S.consent[k]) return true; return false; }
  /* saving needs consent: the box appears once, just above the form that was submitted; ticking it saves right away */
  function needConsent(p, f, form) {
    if (hasConsent()) return false;
    var x = T(), box = p.querySelector('.hx2-cons');
    if (!box) {
      box = D.createElement('label'); box.className = 'hx2-cons';
      box.innerHTML = '<input type="checkbox" data-cons="all"><span><b>' + esc(x.consent) + '</b><small>' + esc(x.consentNote) + '</small></span>';
      if (form && form.parentNode) form.parentNode.insertBefore(box, form); else p.insertBefore(box, p.firstChild);
      var c = box.querySelector('input');
      c.onchange = function () { if (!c.checked) return; S.consent.all = Date.now(); save(); box.remove(); if (form && form.isConnected) { if (form.requestSubmit) form.requestSubmit(); else form.onsubmit({ preventDefault: function () {} }); } };
    }
    toast(x.needC); box.querySelector('input').focus(); return true;
  }
  function field(id, label, inner, req, hint) {
    var x = T();
    return '<div class="hx2-f"><label for="' + id + '">' + esc(label) + (req ? ' <b class="hx2-req" aria-hidden="true">*</b>' : ' <small>' + esc(x.opt) + '</small>') + '</label>' + inner +
      '<small class="hx2-err" id="' + id + 'E" hidden></small>' + (hint ? '<small class="hx2-hint">' + esc(hint) + '</small>' : '') + '</div>';
  }
  function numIn(id, v, step, req, extra) { return '<input id="' + id + '" type="text" inputmode="decimal" dir="ltr" autocomplete="off"' + (req ? ' required aria-required="true"' : '') + ' aria-describedby="' + id + 'E" value="' + esc(v == null ? '' : v) + '"' + (extra || '') + '>'; }
  function setErr(form, id, msg) { var i = form.querySelector('#' + id), e = form.querySelector('#' + id + 'E'); if (!i) return; if (msg) { i.setAttribute('aria-invalid', 'true'); if (e) { e.textContent = msg; e.hidden = false; } } else { i.removeAttribute('aria-invalid'); if (e) { e.textContent = ''; e.hidden = true; } } }

  /* ================= 1. InBody ================= */
  function readings() {
    var r = (S.showDemo ? DEMO.map(function (o) { return { d: o.d, w: o.w, m: o.m, f: o.f, v: o.v, demo: 1 }; }) : []).concat(S.inbody.map(function (o, i) { return { d: o.d, w: o.w, m: o.m, f: o.f, v: o.v, i: i }; }));
    return r.sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; });
  }
  function unit(k) { var x = T(); return k === 'v' ? '' : x.u[k]; }
  function val(k, v) { return fmt(v) + (k === 'f' ? '%' : unit(k) ? ' ' + unit(k) : ''); }
  function chart(rows, k) {
    var x = T(), W = 640, Hh = 236, pl = 46, pr = 22, pt = 30, pb = 40, gx = 30;
    if (!rows.length) return '<div class="hx2-chart is-empty"><p>' + esc(x.noRows) + '</p></div>';
    var vs = rows.map(function (r) { return r[k]; }), mn = Math.min.apply(null, vs), mx = Math.max.apply(null, vs);
    var span = mx - mn; if (span < (k === 'v' ? 2 : 1)) { var c = (mx + mn) / 2, h = k === 'v' ? 1 : 0.5; mn = c - h; mx = c + h; span = mx - mn; }
    mn -= span * 0.25; mx += span * 0.25; if (k === 'v') { mn = Math.max(0, Math.floor(mn)); mx = Math.ceil(mx); }
    var n = rows.length, X = function (i) { return n === 1 ? (pl + W - pr) / 2 : pl + gx + i * (W - pl - pr - 2 * gx) / (n - 1); }, Y = function (v) { return pt + (mx - v) / (mx - mn) * (Hh - pt - pb); };
    var g = '', i;
    for (i = 0; i <= 3; i++) { var gv = mn + (mx - mn) * i / 3, gy = Y(gv); g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + gy.toFixed(1) + '" y2="' + gy.toFixed(1) + '" class="c-grid"/><text x="' + (pl - 10) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" class="c-ax">' + fmt(gv, k === 'v' ? 0 : 1) + '</text>'; }
    var pts = rows.map(function (r, j) { return X(j).toFixed(1) + ',' + Y(r[k]).toFixed(1); });
    var area = n > 1 ? '<path d="M' + pts[0] + ' L' + pts.join(' L') + ' L' + X(n - 1).toFixed(1) + ',' + (Hh - pb) + ' L' + X(0).toFixed(1) + ',' + (Hh - pb) + 'Z" class="c-area"/>' : '';
    var line = n > 1 ? '<polyline points="' + pts.join(' ') + '" class="c-line"/>' : '';
    var dots = rows.map(function (r, j) { var cx = X(j), cy = Y(r[k]);
      return '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="5.5" class="c-dot' + (r.demo ? ' is-demo' : '') + '"/>' +
        '<text x="' + cx.toFixed(1) + '" y="' + (cy - 12).toFixed(1) + '" text-anchor="middle" class="c-val">' + fmt(r[k]) + '</text>' +
        '<text x="' + cx.toFixed(1) + '" y="' + (Hh - pb + 24) + '" text-anchor="middle" class="c-ax">' + esc(fdate(r.d, { day: 'numeric', month: 'short' })) + '</text>'; }).join('');
    var lbl = x.m[k] + ': ' + rows.map(function (r) { return fdate(r.d) + ' ' + val(k, r[k]); }).join('، ');
    return '<div class="hx2-chart"><svg viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="' + esc(lbl) + '" dir="ltr" preserveAspectRatio="xMidYMid meet">' + g + area + line + dots + '</svg></div>';
  }
  function pInbody(p) {
    var dash = !!p.closest('.hx2-dash'), x = T(), rows = dash ? S.inbody.map(function (o, i) { return { d: o.d, w: o.w, m: o.m, f: o.f, v: o.v, i: i }; }).sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; }) : readings(), k = U.metric, on = hasConsent(), last = rows[rows.length - 1], first = rows[0];
    var dif = rows.length > 1 ? last[k] - first[k] : null;
    var hasDemo = S.showDemo;
    p.innerHTML = head3('inbody', dash ? x.ibS2 : x.ibS) +
      '<div class="hx2-grid hx2-ib">' + (dash ? '' :
        '<div class="hx2-card hx2-ibc">' +
          '<div class="hx2-pills hx2-p4" role="group" aria-label="' + esc(x.tabs.inbody) + '">' + MET.map(function (m) { return '<button type="button" class="hx2-pill" data-met="' + m + '" aria-pressed="' + (k === m) + '">' + esc(x.m[m]) + '</button>'; }).join('') + '</div>' +
          '<div class="hx2-sum">' +
            '<div><small>' + esc(x.latest) + '</small><b dir="ltr">' + (last ? esc(fmt(last[k])) + '<i>' + esc(k === 'v' ? '' : x.u[k]) + '</i>' : '·') + '</b></div>' +
            '<div><small>' + esc(x.diff) + '</small><b dir="ltr">' + (dif === null ? '·' : esc((dif > 0 ? '+' : '') + fmt(dif))) + (dif === null || k === 'v' ? '' : '<i>' + esc(x.u[k]) + '</i>') + '</b></div>' +
            '<div><small>' + esc(x.visits) + '</small><b dir="ltr">' + rows.length + '</b></div>' +
          '</div>' +
          chart(rows, k) +
          '<div class="hx2-ibfoot"><label class="hx2-tg"><input type="checkbox" id="hx2Demo"' + (hasDemo ? ' checked' : '') + '><span>' + esc(x.showDemo) + '</span></label>' + (hasDemo ? '<span class="hx2-demo">' + ico('info', 16) + esc(x.demo) + '</span>' : '') + '</div>' +
        '</div>') +
        '<div class="hx2-card hx2-ibt">' +
          '<h3 class="hx2-h3">' + esc(x.visitsH) + '</h3>' +
          '<div class="hx2-tbl" data-lenis-prevent><table><thead><tr>' + x.th.map(function (h) { return '<th scope="col">' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
            (rows.length ? rows.slice().reverse().map(function (r) { return '<tr><td>' + esc(fdate(r.d)) + (r.demo ? ' <small class="hx2-dm">' + esc(x.demoRow) + '</small>' : '') + '</td><td dir="ltr">' + fmt(r.w) + '</td><td dir="ltr">' + fmt(r.m) + '</td><td dir="ltr">' + fmt(r.f) + '</td><td dir="ltr">' + fmt(r.v, 0) + '</td></tr>'; }).join('') : '<tr><td colspan="5">' + esc(x.noRows) + '</td></tr>') +
          '</tbody></table></div>' +
          '<form class="hx2-form" id="hx2IbF" novalidate><fieldset><legend class="hx2-h3">' + esc(x.addR) + '</legend><div class="hx2-fg hx2-f3">' +
            field('hx2iD', x.fDate, '<input id="hx2iD" type="date" dir="ltr" required aria-required="true" aria-describedby="hx2iDE" max="' + today() + '" value="' + today() + '">', 1) +
            field('hx2iW', x.fW, numIn('hx2iW', '', 0.1, 1), 1) +
            field('hx2iM', x.fM, numIn('hx2iM', '', 0.1, 1), 1) +
            field('hx2iF', x.fF, numIn('hx2iF', '', 0.1, 1), 1) +
            field('hx2iV', x.fV, numIn('hx2iV', '', 1, 1, ' inputmode="numeric"'), 1) +
            '<div class="hx2-f hx2-fbtn"><button type="submit" class="hx2-btn hx2-red">' + esc(x.saveR) + '</button></div>' +
          '</div></fieldset></form>' +
          '<p class="hx2-note">' + ico('info', 16) + '<span>' + esc(x.ibNote) + '</span></p>' +
        '</div>' +
      '</div>' +
      '<p class="hx2-legal">' + esc(x.ibLegal) + '</p>';
    p.querySelectorAll('[data-met]').forEach(function (b) { b.onclick = function () { U.metric = b.dataset.met; pInbody(p); var f = p.querySelector('[data-met="' + U.metric + '"]'); if (f) f.focus(); }; });
    var dm = p.querySelector('#hx2Demo'); if (dm) dm.onchange = function () { S.showDemo = this.checked; save(); pInbody(p); var f = p.querySelector('#hx2Demo'); if (f) f.focus(); };
    var f = p.querySelector('#hx2IbF');
    f.onsubmit = function (e) {
      e.preventDefault();
      var ok = true, d = f.querySelector('#hx2iD').value, rec = { d: d };
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d > today()) { setErr(f, 'hx2iD', d ? x.errDate : x.errReq); ok = false; } else setErr(f, 'hx2iD', '');
      [['w', 'hx2iW'], ['m', 'hx2iM'], ['f', 'hx2iF'], ['v', 'hx2iV']].forEach(function (a) { var raw = f.querySelector('#' + a[1]).value, n = pnum(raw);
        if (raw.trim() === '') { setErr(f, a[1], x.errReq); ok = false; } else if (!isFinite(n) || n < RANGE[a[0]][0] || n > RANGE[a[0]][1]) { setErr(f, a[1], x.errRange); ok = false; } else { setErr(f, a[1], ''); rec[a[0]] = a[0] === 'v' ? Math.round(n) : Math.round(n * 10) / 10; } });
      if (!ok) { var bad = f.querySelector('[aria-invalid="true"]'); if (bad) bad.focus(); return; }
      if (!auth()) return openGate('save'); if (needConsent(p, 'inbody', f)) return;
      S.inbody.push(rec); if (save()) { toast(x.addedR); pInbody(p); }
    };
  }

  /* ================= 2. Food log ================= */
  function dayLog(d) { var o = S.food[d]; if (!o) o = { b: [], l: [], d: [], s: [] }; return o; }
  function itemVals(it) { var f = it.id !== 'c' && food(it.id), q = it.q || 1; return f ? { k: f.k * q, p: f.p * q, c: f.c * q, f: f.f * q } : { k: (it.k || 0) * q, p: (it.p || 0) * q, c: (it.c || 0) * q, f: (it.f || 0) * q }; }
  function itemName(it) { var f = it.id !== 'c' && food(it.id); return f ? fname(f) : it.n; }
  function addItem(d, meal, it) { if (!auth()) { openGate('save'); return false; } if (!S.food[d]) S.food[d] = { b: [], l: [], d: [], s: [] }; S.food[d][meal].push(it); return save(); }
  function dayLabel(d) { var x = T(); return d === today() ? x.today : d === shift(today(), -1) ? x.yest : fdate(d, { weekday: 'long' }); }
  /* daily target steppers: default, step, min, max */
  var TGD = { k: [1800, 50, 800, 6000], p: [100, 5, 0, 600], c: [200, 5, 0, 900], f: [60, 5, 0, 400] };
  function pFood(p) {
    var x = T(), on = true, d = U.day, L = dayLog(d), tot = { k: 0, p: 0, c: 0, f: 0 }, tg = S.target || {}, water = S.water[d] || 0;
    var meals = ['b', 'l', 'd', 's'].map(function (m) {
      var sum = 0, items = L[m].map(function (it, i) { var v = itemVals(it); sum += v.k; tot.k += v.k; tot.p += v.p; tot.c += v.c; tot.f += v.f;
        return '<li><span class="hx2-fn">' + esc(itemName(it)) + (it.q && it.q !== 1 ? ' <small dir="ltr">×' + esc(plabel(it.q)) + '</small>' : '') + '</span><b dir="ltr">' + fmt(v.k, 0) + '</b><button type="button" class="hx2-ib-x" data-fdel="' + m + ':' + i + '" aria-label="' + esc(x.del + ' ' + itemName(it)) + '"' + (on ? '' : ' disabled') + '>' + ico('x', 15) + '</button></li>'; }).join('');
      return '<div class="hx2-meal"><div class="hx2-mh"><h3>' + esc(x.meals[m]) + '</h3><span dir="ltr">' + fmt(sum, 0) + ' <i>' + esc(x.kcal) + '</i></span></div>' +
        (items ? '<ul>' + items + '</ul>' : '<p class="hx2-mt">' + esc(x.empty) + '</p>') +
        '<button type="button" class="hx2-add" data-addm="' + m + '"' + (on ? '' : ' disabled') + '>' + ico('plus', 16) + '<span>' + esc(x.add) + '</span></button></div>'; }).join('');
    function bar(key, lab, u) { var t = pnum(tg[key]), v = tot[key], has = isFinite(t) && t > 0, pc = has ? Math.min(100, v / t * 100) : 0;
      return '<div class="hx2-mac"><div><span>' + esc(lab) + '</span><b dir="ltr">' + fmt(v, 0) + (has ? ' / ' + fmt(t, 0) : '') + ' ' + esc(u) + '</b></div>' + (has ? '<i class="hx2-bar"><i style="inline-size:' + pc.toFixed(1) + '%"></i></i>' : '') + '</div>'; }
    var glasses = ''; for (var i = 0; i < Math.min(water, 12); i++) glasses += ico('glass', 18);
    p.innerHTML = head('food', x.fdS) + localLine() +
      '<div class="hx2-grid hx2-fd">' +
        '<div class="hx2-card">' +
          '<div class="hx2-day"><button type="button" class="hx2-ar" data-day="-1" aria-label="' + esc(x.prev) + '">' + ico('chev', 18, 'hx2-back') + '</button>' +
            '<div><b>' + esc(dayLabel(d)) + '</b><small>' + esc(fdate(d)) + '</small></div>' +
            '<button type="button" class="hx2-ar" data-day="1" aria-label="' + esc(x.next) + '"' + (d >= today() ? ' disabled' : '') + '>' + ico('chev', 18, 'hx2-fwd') + '</button></div>' +
          '<div class="hx2-meals">' + meals + '</div>' +
          '<p class="hx2-note">' + ico('info', 16) + '<span>' + esc(x.approx) + '</span></p>' +
        '</div>' +
        '<aside class="hx2-card hx2-fs">' +
          '<h3 class="hx2-h3">' + esc(x.tot) + '</h3>' +
          '<div class="hx2-kc"><b dir="ltr">' + fmt(tot.k, 0) + '</b><span>' + esc(x.kcal) + (isFinite(pnum(tg.k)) && pnum(tg.k) > 0 ? ' ' + esc(x.of) + ' <bdi dir="ltr">' + fmt(pnum(tg.k), 0) + '</bdi>' : '') + '</span></div>' +
          (isFinite(pnum(tg.k)) && pnum(tg.k) > 0 ? '<i class="hx2-bar hx2-bar-l"><i style="inline-size:' + Math.min(100, tot.k / pnum(tg.k) * 100).toFixed(1) + '%"></i></i>' : '') +
          bar('p', x.mac.p, x.g) + bar('c', x.mac.c, x.g) + bar('f', x.mac.f, x.g) +
          '<form class="hx2-form hx2-tg2" id="hx2TgF" novalidate><fieldset class="hxc-form"><legend class="hx2-h4">' + esc(x.tgt) + ' <small>' + esc(x.opt) + '</small></legend>' +
            '<div class="hx2-fg hxc-fg" style="--n:2">' + [['k', x.tK, x.kcal], ['p', x.tP, x.g], ['c', x.tC, x.g], ['f', x.tF, x.g]].map(function (a) { var lab = a[1].replace(/\s*\([^)]*\)\s*$/, ''), sd = TGD[a[0]];
              return '<div class="hx2-f hxc-n"><label for="hx2t' + a[0] + '">' + esc(lab) + '</label><div class="hxc-st"><button type="button" class="hxc-sb" data-tgs="' + a[0] + '" data-d="-1" tabindex="-1" aria-label="' + esc(LX().dec + ' ' + lab) + '">−</button>' +
                '<input id="hx2t' + a[0] + '" data-tg="' + a[0] + '" data-st="' + sd[1] + '" data-df="' + sd[0] + '" data-mn="' + sd[2] + '" data-mx="' + sd[3] + '" type="text" inputmode="numeric" dir="ltr" autocomplete="off" placeholder="–" value="' + esc(tg[a[0]] == null ? '' : tg[a[0]]) + '">' +
                '<button type="button" class="hxc-sb" data-tgs="' + a[0] + '" data-d="1" tabindex="-1" aria-label="' + esc(LX().inc + ' ' + lab) + '">+</button></div><small class="hxc-u" aria-hidden="true">' + esc(a[2]) + '</small></div>'; }).join('') + '</div>' +
            '<small class="hx2-hint">' + esc(x.tgtS) + '</small></fieldset></form>' +
          '<div class="hx2-water hxc-form"><div><h3 class="hx2-h4">' + esc(x.water) + '</h3><span class="hx2-gl" aria-hidden="true">' + glasses + '</span></div>' +
            '<div class="hxc-n hxc-wn"><div class="hxc-st" role="group" aria-label="' + esc(x.waterL) + '"><button type="button" class="hxc-sb" data-wat="-1" aria-label="' + esc(LX().dec + ' ' + x.waterL) + '"' + (on && water > 0 ? '' : ' disabled') + '>−</button><b dir="ltr" aria-live="polite">' + water + '</b><button type="button" class="hxc-sb" data-wat="1" aria-label="' + esc(LX().inc + ' ' + x.waterL) + '"' + (on && water < 30 ? '' : ' disabled') + '>+</button></div><small class="hxc-u" aria-hidden="true">' + esc(isAr() ? x.cup : x.cups) + '</small></div></div>' +
        '</aside>' +
      '</div>';
    p.querySelectorAll('[data-day]').forEach(function (b) { b.onclick = function () { var nd = shift(U.day, +b.dataset.day); if (nd > today()) return; U.day = nd; pFood(p); var f = p.querySelector('[data-day="' + b.dataset.day + '"]'); if (f && !f.disabled) f.focus(); }; });
    p.querySelectorAll('[data-addm]').forEach(function (b) { b.onclick = function () { U.meal = b.dataset.addm; openDlg(b); }; });
    p.querySelectorAll('[data-fdel]').forEach(function (b) { b.onclick = function () { var a = b.dataset.fdel.split(':'); if (S.food[d]) { S.food[d][a[0]].splice(+a[1], 1); save(); } pFood(p); }; });
    p.querySelectorAll('[data-wat]').forEach(function (b) { b.onclick = function () { if (!auth()) return openGate('save'); var n = Math.max(0, Math.min(30, water + +b.dataset.wat)); S.water[d] = n; save(); pFood(p); var f = p.querySelector('[data-wat="' + b.dataset.wat + '"]'); if (f && !f.disabled) f.focus(); }; });
    /* target steppers: − / + step (hold repeats), saved on every step, totals redrawn when the press ends */
    var tf = p.querySelector('#hx2TgF'), th = 0, tn = 0, tdirty = 0;
    function tStep(k, dir) { var i = tf.querySelector('#hx2t' + k), st = +i.dataset.st, cur = pnum(i.value), nv = !isFinite(cur) ? +i.dataset.df : dir > 0 ? Math.floor(cur / st + 1e-9) * st + st : Math.ceil(cur / st - 1e-9) * st - st;
      nv = Math.max(+i.dataset.mn, Math.min(+i.dataset.mx, nv)); if (String(nv) === i.value) return; i.value = String(nv); S.target[k] = nv; tdirty = 1; }
    function tEnd() { clearTimeout(th); th = 0; if (tdirty) { tdirty = 0; save(); var a = D.activeElement && D.activeElement.id; pFood(p); var f = a && p.querySelector('#' + a); if (f) f.focus({ preventScroll: true }); } }
    tf.onpointerdown = function (e) { var b = e.target.closest && e.target.closest('[data-tgs]'); if (!b || e.button > 0) return; e.preventDefault(); if (!auth()) return openGate('save');
      clearTimeout(th); tn = 0; var k = b.dataset.tgs, dd = +b.dataset.d; tStep(k, dd);
      (function rp() { th = setTimeout(function () { tn++; tStep(k, dd); rp(); }, tn ? (tn > 12 ? 40 : 80) : 420); })();
      D.addEventListener('pointerup', tEnd, { once: true }); D.addEventListener('pointercancel', tEnd, { once: true }); };
    tf.onkeydown = function (e) { var i = e.target; if (!i.dataset || !i.dataset.tg || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return; e.preventDefault(); if (!auth()) return openGate('save'); tStep(i.dataset.tg, e.key === 'ArrowUp' ? 1 : -1); save(); tdirty = 0; };
    tf.onclick = function (e) { var b = e.target.closest && e.target.closest('[data-tgs]'); if (b && e.detail === 0) { if (!auth()) return openGate('save'); tStep(b.dataset.tgs, +b.dataset.d); tEnd(); } };
    p.querySelectorAll('[data-tg]').forEach(function (inp) { inp.onchange = function () { if (!auth()) { inp.value = tg[inp.dataset.tg] == null ? '' : tg[inp.dataset.tg]; return openGate('save'); } var n = pnum(inp.value); if (inp.value.trim() === '' || !isFinite(n) || n <= 0) { delete S.target[inp.dataset.tg]; inp.value = ''; } else S.target[inp.dataset.tg] = Math.round(n); save(); var ord = ['k', 'p', 'c', 'f'], nx = ord[ord.indexOf(inp.dataset.tg) + 1]; pFood(p); var f = nx && p.querySelector('#hx2t' + nx); if (f) f.focus(); }; });
  }

  /* add-food dialog */
  var lastFocus = null;
  function openDlg(from) {
    var x = T(); lastFocus = from || null; U.q = ''; U.portion = 1; closeDlg(true);
    var o = D.createElement('div'); o.className = 'hx2-ov'; o.id = 'hx2Dlg';
    o.innerHTML = '<div class="hx2-dlg" role="dialog" aria-modal="true" aria-labelledby="hx2DlgT">' +
      '<div class="hx2-dh"><h2 id="hx2DlgT" class="hx2-h3"></h2><button type="button" class="hx2-ar" data-close aria-label="' + esc(x.close) + '">' + ico('x', 18) + '</button></div>' +
      '<div class="hx2-pills hx2-p4" data-mealp role="group" aria-label="' + esc(x.meal) + '"></div>' +
      '<label class="hx2-srch">' + '<span class="hx2-sr">' + esc(x.search) + '</span><input type="search" id="hx2Q" placeholder="' + esc(x.search) + '" autocomplete="off"></label>' +
      '<div class="hx2-prow"><span>' + esc(x.portion) + '</span><div class="hx2-pills hx2-p4" data-portp role="group" aria-label="' + esc(x.portion) + '"></div></div>' +
      '<ul class="hx2-flist" id="hx2FL" data-lenis-prevent></ul>' +
      '<details class="hx2-cust"><summary>' + ico('plus', 16) + '<span>' + esc(x.custom) + '</span></summary><form id="hx2CF" class="hx2-form" novalidate><div class="hx2-fg hx2-fc">' +
        field('hx2cN', x.cName, '<input id="hx2cN" type="text" maxlength="60" required aria-required="true" aria-describedby="hx2cNE" autocomplete="off">', 1) +
        field('hx2cK', x.cK, numIn('hx2cK', '', 1, 1, ' inputmode="numeric"'), 1) +
        field('hx2cP', x.tP, numIn('hx2cP', '', 1, 0), 0) + field('hx2cC', x.tC, numIn('hx2cC', '', 1, 0), 0) + field('hx2cF', x.tF, numIn('hx2cF', '', 1, 0), 0) +
        '<div class="hx2-f hx2-fbtn"><button type="submit" class="hx2-btn hx2-red">' + esc(x.addC) + '</button></div></div></form></details>' +
      '<p class="hx2-note">' + ico('info', 16) + '<span>' + esc(x.approx) + '</span></p></div>';
    D.body.appendChild(o); U.dlg = true; H.classList.add('hx2-lock');
    o.addEventListener('click', function (e) { if (e.target === o || e.target.closest('[data-close]')) closeDlg(); });
    o.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); closeDlg(); } if (e.key === 'Tab') { var f = o.querySelectorAll('button:not([disabled]),input,summary,select,textarea'), a = f[0], z = f[f.length - 1]; if (e.shiftKey && D.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && D.activeElement === z) { e.preventDefault(); a.focus(); } } });
    var q = o.querySelector('#hx2Q'); q.oninput = function () { U.q = q.value; dlgList(); };
    var cf = o.querySelector('#hx2CF');
    cf.onsubmit = function (e) { e.preventDefault(); var x = T(), ok = true, nm = cf.querySelector('#hx2cN').value.trim(), k = pnum(cf.querySelector('#hx2cK').value);
      if (!nm) { setErr(cf, 'hx2cN', x.errReq); ok = false; } else setErr(cf, 'hx2cN', '');
      if (cf.querySelector('#hx2cK').value.trim() === '') { setErr(cf, 'hx2cK', x.errReq); ok = false; } else if (!isFinite(k) || k < 0 || k > 5000) { setErr(cf, 'hx2cK', x.errRange); ok = false; } else setErr(cf, 'hx2cK', '');
      var mac = {}; [['p', 'hx2cP'], ['c', 'hx2cC'], ['f', 'hx2cF']].forEach(function (a) { var raw = cf.querySelector('#' + a[1]).value, n = pnum(raw); if (raw.trim() === '') { mac[a[0]] = 0; setErr(cf, a[1], ''); } else if (!isFinite(n) || n < 0 || n > 500) { setErr(cf, a[1], x.errRange); ok = false; } else { mac[a[0]] = n; setErr(cf, a[1], ''); } });
      if (!ok) { var bad = cf.querySelector('[aria-invalid="true"]'); if (bad) bad.focus(); return; }
      if (addItem(U.day, U.meal, { id: 'c', n: nm.slice(0, 60), q: U.portion, k: Math.round(k), p: mac.p, c: mac.c, f: mac.f })) { toast(x.addedF + x.meals[U.meal]); cf.reset(); refreshFood(); }
    };
    dlgHead(); q.focus();
  }
  function dlgHead() {
    var o = D.getElementById('hx2Dlg'); if (!o) return; var x = T();
    o.querySelector('#hx2DlgT').textContent = x.addTo + ' ' + x.meals[U.meal] + ' · ' + dayLabel(U.day);
    var mp = o.querySelector('[data-mealp]'); mp.innerHTML = ['b', 'l', 'd', 's'].map(function (m) { return '<button type="button" class="hx2-pill" data-dm="' + m + '" aria-pressed="' + (U.meal === m) + '">' + esc(x.meals[m]) + '</button>'; }).join('');
    mp.querySelectorAll('[data-dm]').forEach(function (b) { b.onclick = function () { U.meal = b.dataset.dm; dlgHead(); var f = o.querySelector('[data-dm="' + U.meal + '"]'); if (f) f.focus(); }; });
    var pp = o.querySelector('[data-portp]'); pp.innerHTML = PORTIONS.map(function (a) { return '<button type="button" class="hx2-pill" data-dq="' + a[0] + '" aria-pressed="' + (U.portion === a[0]) + '" dir="ltr">' + a[1] + '</button>'; }).join('');
    pp.querySelectorAll('[data-dq]').forEach(function (b) { b.onclick = function () { U.portion = +b.dataset.dq; dlgHead(); var f = o.querySelector('[data-dq="' + b.dataset.dq + '"]'); if (f) f.focus(); }; });
    dlgList();
  }
  function norm(s) { return String(s || '').toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ً-ْـ]/g, ''); }
  function dlgList() {
    var o = D.getElementById('hx2Dlg'); if (!o) return; var x = T(), q = norm(U.q.trim()), ul = o.querySelector('#hx2FL');
    var list = FOODS.filter(function (f) { return !q || norm(f.ar + ' ' + f.en).indexOf(q) >= 0; });
    ul.innerHTML = list.length ? list.map(function (f) { var k = f.k * U.portion;
      return '<li><button type="button" data-fid="' + f.id + '"><span class="hx2-fn"><b>' + esc(fname(f)) + '</b><small>' + esc(fport(f)) + (U.portion !== 1 ? ' ×' + plabel(U.portion) : '') + ' · ' + esc(x.mac.p) + ' <bdi dir="ltr">' + fmt(f.p * U.portion) + '</bdi> · ' + esc(x.mac.c) + ' <bdi dir="ltr">' + fmt(f.c * U.portion) + '</bdi> · ' + esc(x.mac.f) + ' <bdi dir="ltr">' + fmt(f.f * U.portion) + '</bdi></small></span><span class="hx2-fk"><b dir="ltr">' + fmt(k, 0) + '</b><small>' + esc(x.kcal) + '</small></span><span class="hx2-plus">' + ico('plus', 16) + '</span></button></li>'; }).join('')
      : '<li class="hx2-none">' + esc(x.none) + '</li>';
    ul.querySelectorAll('[data-fid]').forEach(function (b) { b.onclick = function () {
      if (addItem(U.day, U.meal, { id: b.dataset.fid, q: U.portion })) { toast(x.addedF + x.meals[U.meal]); b.classList.add('is-added'); setTimeout(function () { b.classList.remove('is-added'); }, 900); refreshFood(); } }; });
  }
  function refreshFood() { var p = D.getElementById('hx2Panel'); if (p && U.tab === 'food') pFood(p); }
  function closeDlg(silent) { var o = D.getElementById('hx2Dlg'); if (o) o.remove(); U.dlg = false; H.classList.remove('hx2-lock'); if (!silent && lastFocus) { var id = lastFocus.dataset && lastFocus.dataset.addm, f = id && D.querySelector('#hx2Panel [data-addm="' + id + '"]'); (f || lastFocus).focus && (f || lastFocus).focus(); } }

  /* ================= 3. Nutritionist chat ================= */
  function msgHTML(m) {
    var x = T(), me = m.who === 'me', body = '';
    if (m.kind === 'welcome') body = '<p>' + esc(x.welcome) + '</p>';
    else if (m.kind === 'auto') body = '<p>' + esc(x.auto) + '</p>';
    else if (m.kind === 'checkin') body = '<p><b>' + esc(x.ckMsg) + '</b></p><ul class="hx2-ckl"><li>' + esc(x.ckW) + ': <bdi dir="ltr">' + esc(fmt(m.w)) + '</bdi></li><li>' + esc(x.ckSl) + ': <bdi dir="ltr">' + esc(fmt(m.sl)) + '</bdi></li><li>' + esc(x.ckE) + ': <bdi dir="ltr">' + esc(m.en) + '</bdi> ' + esc(x.ckOf) + '</li>' + (m.n ? '<li>' + esc(x.ckN) + ': ' + esc(m.n) + '</li>' : '') + '</ul>';
    else body = (m.img ? '<img src="' + esc(m.img) + '" alt="' + esc(x.attL) + '" width="220" height="165">' : '') + (m.t ? '<p dir="auto">' + esc(m.t) + '</p>' : '');
    return '<div class="hx2-msg' + (me ? ' is-me' : '') + '"><div class="hx2-bub">' + (me ? '' : '<b class="hx2-who">' + esc(x.team) + '</b>') + body + '<time dir="ltr">' + (m.ts ? esc(ftime(m.ts)) : '') + '</time></div></div>';
  }
  function pChat(p) {
    var x = T(), on = hasConsent();
    var msgs = [{ who: 'team', kind: 'welcome' }].concat(S.chat), demo = !on && !S.chat.length;
    if (demo) msgs = msgs.concat([{ who: 'me', t: x.demoMsg, ts: 0, demo: 1 }, { who: 'team', kind: 'auto', demo: 1 }]);
    p.innerHTML = head3('chat', x.chS) +
      '<div class="hx2-grid hx2-ch">' +
        '<div class="hx2-card hx2-thc">' +
          '<div class="hx2-thh"><span class="hx2-av" aria-hidden="true">R</span><div><b>' + esc(x.team) + '</b><small>' + esc(x.reply) + '</small></div>' + (demo ? '<span class="hx2-demo">' + ico('info', 16) + esc(x.demo) + '</span>' : '') + '</div>' +
          '<div class="hx2-thread" id="hx2Th" role="log" aria-live="polite" tabindex="0" aria-label="' + esc(x.team) + '" data-lenis-prevent>' + msgs.map(msgHTML).join('') + '</div>' +
          (U.att ? '<div class="hx2-attp"><img src="' + esc(U.att) + '" alt="' + esc(x.attL) + '" width="64" height="48"><button type="button" class="hx2-lnk" id="hx2AttX">' + esc(x.rmAtt) + '</button></div>' : '') +
          '<form class="hx2-comp" id="hx2CmF" novalidate><fieldset>' +
            '<label class="hx2-ar hx2-att" title="' + esc(x.attach) + '">' + ico('clip', 18) + '<span class="hx2-sr">' + esc(x.attach) + '</span><input type="file" accept="image/*" id="hx2AttI"></label>' +
            '<label class="hx2-msgin"><span class="hx2-sr">' + esc(x.ph) + '</span><textarea id="hx2Msg" rows="1" maxlength="1000" placeholder="' + esc(x.ph) + '" dir="auto"></textarea></label>' +
            '<button type="submit" class="hx2-btn hx2-red hx2-send">' + ico('send', 18, 'hx2-fwd') + '<span>' + esc(x.send) + '</span></button>' +
          '</fieldset></form>' +
        '</div>' +
        '<aside class="hx2-card">' +
          '<form class="hx2-form" id="hx2CkF" novalidate><fieldset><legend class="hx2-h3">' + esc(x.ck) + '</legend><p class="hx2-ps">' + esc(x.ckS) + '</p>' +
            '<div class="hx2-fg hx2-f2">' + field('hx2kW', x.ckW, numIn('hx2kW', '', 0.1, 1), 1) + field('hx2kS', x.ckSl, numIn('hx2kS', '', 0.5, 1), 1) + '</div>' +
            '<div class="hx2-f"><span class="hx2-lb" id="hx2kEL">' + esc(x.ckE) + ' <b class="hx2-req" aria-hidden="true">*</b></span><div class="hx2-pills hx2-p5" role="radiogroup" aria-labelledby="hx2kEL" aria-describedby="hx2kEE" id="hx2kE">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" class="hx2-pill" role="radio" aria-checked="false" data-en="' + n + '" dir="ltr">' + n + '</button>'; }).join('') + '</div><small class="hx2-err" id="hx2kEE" hidden></small></div>' +
            field('hx2kN', x.ckN, '<textarea id="hx2kN" rows="3" maxlength="500" dir="auto" aria-describedby="hx2kNE"></textarea>', 0) +
            '<button type="submit" class="hx2-btn hx2-red hx2-wide">' + esc(x.ckSend) + '</button>' +
          '</fieldset></form>' +
          '</aside>' +
      '</div>';
    var th = p.querySelector('#hx2Th'); th.scrollTop = th.scrollHeight;
    var ax = p.querySelector('#hx2AttX'); if (ax) ax.onclick = function () { U.att = null; pChat(p); };
    var ai = p.querySelector('#hx2AttI'); ai.onchange = function () { var f = ai.files && ai.files[0]; if (!f) return; shrink(f, 640, function (url) { U.att = url; pChat(p); var m = D.getElementById('hx2Msg'); if (m) m.focus(); }); };
    var ta = p.querySelector('#hx2Msg');
    ta.oninput = function () { ta.style.blockSize = 'auto'; ta.style.blockSize = Math.min(120, ta.scrollHeight) + 'px'; };
    ta.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); p.querySelector('#hx2CmF').requestSubmit ? p.querySelector('#hx2CmF').requestSubmit() : p.querySelector('#hx2CmF').onsubmit(e); } };
    p.querySelector('#hx2CmF').onsubmit = function (e) { e.preventDefault(); var t = ta.value.trim(); if ((t || U.att) && !auth()) return openGate('save'); if ((t || U.att) && needConsent(p, 'chat', p.querySelector('#hx2CmF'))) return;
      if (!t && !U.att) { toast(x.emptyMsg); ta.focus(); return; }
      post({ who: 'me', t: t.slice(0, 1000), img: U.att || '', ts: Date.now() }); U.att = null; pChat(p); var m = D.getElementById('hx2Msg'); if (m) m.focus(); };
    var en = 0, eg = p.querySelector('#hx2kE');
    eg.querySelectorAll('[data-en]').forEach(function (b) { b.onclick = function () { en = +b.dataset.en; eg.querySelectorAll('[data-en]').forEach(function (y) { y.setAttribute('aria-checked', String(y === b)); }); eg.removeAttribute('aria-invalid'); var er = p.querySelector('#hx2kEE'); er.hidden = true; }; });
    var cf = p.querySelector('#hx2CkF');
    cf.onsubmit = function (e) { e.preventDefault(); if (!auth()) return openGate('save'); if (needConsent(p, 'chat', cf)) return; var ok = true, w = pnum(cf.querySelector('#hx2kW').value), sl = pnum(cf.querySelector('#hx2kS').value);
      if (cf.querySelector('#hx2kW').value.trim() === '') { setErr(cf, 'hx2kW', x.errReq); ok = false; } else if (!(w >= 20 && w <= 300)) { setErr(cf, 'hx2kW', x.errRange); ok = false; } else setErr(cf, 'hx2kW', '');
      if (cf.querySelector('#hx2kS').value.trim() === '') { setErr(cf, 'hx2kS', x.errReq); ok = false; } else if (!(sl >= 0 && sl <= 24)) { setErr(cf, 'hx2kS', x.errRange); ok = false; } else setErr(cf, 'hx2kS', '');
      var er = cf.querySelector('#hx2kEE'); if (!en) { eg.setAttribute('aria-invalid', 'true'); er.textContent = x.errReq; er.hidden = false; ok = false; }
      if (!ok) { var bad = cf.querySelector('[aria-invalid="true"]'); if (bad) (bad.querySelector ? (bad.querySelector('button') || bad) : bad).focus(); return; }
      post({ who: 'me', kind: 'checkin', w: Math.round(w * 10) / 10, sl: Math.round(sl * 2) / 2, en: en, n: cf.querySelector('#hx2kN').value.trim().slice(0, 500), ts: Date.now() }); pChat(p); toast(x.saved); };
  }
  function post(m) {
    S.chat.push(m);
    var lastAuto = 0; S.chat.forEach(function (c) { if (c.kind === 'auto') lastAuto = c.ts; });
    if (!lastAuto || ymd(new Date(lastAuto)) !== today()) S.chat.push({ who: 'team', kind: 'auto', ts: Date.now() + 1 });
    if (S.chat.length > 200) S.chat = S.chat.slice(-200);
    if (!save()) { S.chat = S.chat.filter(function (c) { return !c.img; }); save(); }
  }
  /* downscale an image on this device only (canvas), never uploaded */
  function shrink(file, max, cb) {
    var u = URL.createObjectURL(file), im = new Image();
    im.onload = function () { var r = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = D.createElement('canvas'); c.width = Math.round(im.naturalWidth * r); c.height = Math.round(im.naturalHeight * r);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); var out = ''; try { out = c.toDataURL('image/jpeg', 0.72); } catch (e) {} if (out) cb(out); };
    im.onerror = function () { URL.revokeObjectURL(u); };
    im.src = u;
  }

  /* ================= 4. Meal photo ================= */
  function clearPhoto() { if (U.photo) { try { URL.revokeObjectURL(U.photo); } catch (e) {} } U.photo = null; U.dish = ''; }
  function pPhoto(p) {
    var x = T(), on = true, f = U.dish && food(U.dish), q = U.pq;
    var est = f && !auth() ? '<div class="hx2-est hx2-estlk"><p class="hx2-loc">' + ico('lock', 16) + '<span>' + esc(x.gP) + '</span></p><button type="button" class="hx2-btn hx2-red hx2-wide" data-gate="res">' + esc(x.gEst) + '</button></div>' : f ? '<div class="hx2-est"><div class="hx2-esth"><h3 class="hx2-h4">' + esc(x.est) + '</h3><span class="hx2-kc"><b dir="ltr">' + fmt(f.k * q, 0) + '</b><span>' + esc(x.kcal) + '</span></span></div>' +
      '<div class="hx2-macg">' + ['p', 'c', 'f'].map(function (m) { return '<div><small>' + esc(x.mac[m]) + '</small><b dir="ltr">' + fmt(f[m] * q) + ' ' + esc(x.g) + '</b></div>'; }).join('') + '</div>' +
      '<p class="hx2-estl">' + ico('info', 16) + '<span>' + esc(x.estL) + '</span></p></div>' : '';
    p.innerHTML = head('photo', x.phS) + localLine() +
      '<div class="hx2-grid hx2-phg">' +
        '<div class="hx2-card hx2-shot">' +
          '<label class="hx2-drop' + (U.photo ? ' has' : '') + (on ? '' : ' is-off') + '">' +
            (U.photo ? '<img src="' + esc(U.photo) + '" alt="">' : '<span class="hx2-dropi">' + ico('cam', 34) + '<b>' + esc(x.take) + '</b></span>') +
            '<input type="file" accept="image/*" capture="environment" id="hx2Ph"' + (on ? '' : ' disabled') + ' aria-label="' + esc(x.take) + '">' +
            (U.photo ? '<span class="hx2-chg">' + ico('cam', 16) + esc(x.change) + '</span>' : '') +
          '</label>' +
          '<p class="hx2-note">' + ico('lock', 16) + '<span>' + esc(x.local) + '</span></p>' +
          '<p class="hx2-note hx2-ai">' + ico('star', 16) + '<span>' + esc(x.ai) + '</span></p>' +
        '</div>' +
        '<aside class="hx2-card"><fieldset class="hx2-form hxc-form"' + (on && U.photo ? '' : ' disabled') + '>' +
          (U.photo ? '' : '<p class="hx2-ps">' + esc(x.firstPhoto) + '</p>') +
          '<div class="hx2-f"><label for="hx2Dish" id="hx2DishL">' + esc(x.dish) + ' <b class="hx2-req" aria-hidden="true">*</b></label>' +
            '<label class="hxc-srch hxc-dsrch">' + ico('search', 18) + '<input type="search" id="hx2Dish" autocomplete="off" enterkeyhint="search" placeholder="' + esc(x.dishQ) + '" value="' + esc(U.dq || '') + '"></label>' +
            '<div class="hx2-pills hxc-p hxc-dl" style="--c:2;--cm:2" role="radiogroup" aria-labelledby="hx2DishL" data-lenis-prevent>' + FOODS.filter(function (z) { return z.id !== 'water'; }).map(function (z) {
              return '<button type="button" class="hx2-pill" role="radio" data-dish="' + z.id + '" data-s="' + esc(norm(z.ar + ' ' + z.en)) + '" aria-checked="' + (U.dish === z.id) + '"><b>' + esc(fname(z)) + '</b><small>' + esc(fport(z)) + '</small></button>'; }).join('') + '</div>' +
            '<small class="hx2-ps hxc-dnone" hidden>' + esc(x.noDish) + '</small></div>' +
          '<div class="hx2-f"><span class="hx2-lb">' + esc(x.size) + '</span><div class="hx2-pills hxc-p" style="--c:4;--cm:4" role="group" aria-label="' + esc(x.size) + '">' + PORTIONS.map(function (a) { return '<button type="button" class="hx2-pill" data-pq="' + a[0] + '" aria-pressed="' + (q === a[0]) + '" dir="ltr">' + a[1] + '</button>'; }).join('') + '</div></div>' +
          est +
          (f ? '<div class="hx2-f"><span class="hx2-lb">' + esc(x.meal) + '</span><div class="hx2-pills hxc-p" style="--c:4;--cm:2" role="group" aria-label="' + esc(x.meal) + '">' + ['b', 'l', 'd', 's'].map(function (m) { return '<button type="button" class="hx2-pill" data-pm="' + m + '" aria-pressed="' + (U.pmeal === m) + '">' + esc(x.meals[m]) + '</button>'; }).join('') + '</div></div>' +
            '<button type="button" class="hx2-btn hx2-red hx2-wide" id="hx2ToLog">' + ico('plus', 16) + '<span>' + esc(x.toLog) + '</span></button>' +
            '<button type="button" class="hx2-lnk hx2-golog" data-go="food">' + esc(x.goFood) + '</button>' : '') +
        '</fieldset></aside>' +
      '</div>';
    var inp = p.querySelector('#hx2Ph'); inp.onchange = function () { var fl = inp.files && inp.files[0]; if (!fl || !/^image\//.test(fl.type || 'image/')) return; clearPhoto(); U.photo = URL.createObjectURL(fl); pPhoto(p); var s = D.getElementById('hx2Dish'); if (s) s.focus(); };
    /* dish: search box filters the pills (no redraw while typing); picking a pill redraws the estimate */
    var dq = p.querySelector('#hx2Dish'), dl = p.querySelector('.hxc-dl');
    function dfilt() { var q = norm(U.dq || ''), any = false; dl.querySelectorAll('[data-dish]').forEach(function (b) { var on = !q || b.dataset.s.indexOf(q) >= 0; if (b.hidden === on) b.hidden = !on; if (on) any = true; }); var nn = p.querySelector('.hxc-dnone'); if (nn) nn.hidden = any; }
    dq.oninput = function () { U.dq = dq.value; dfilt(); }; dfilt();
    dl.onclick = function (e) { var b = e.target.closest('[data-dish]'); if (!b) return; U.dish = b.dataset.dish; pPhoto(p); var s = p.querySelector('[data-dish="' + U.dish + '"]'); if (s) { s.focus({ preventScroll: true }); } };
    p.querySelectorAll('[data-pq]').forEach(function (b) { b.onclick = function () { U.pq = +b.dataset.pq; pPhoto(p); var s = p.querySelector('[data-pq="' + b.dataset.pq + '"]'); if (s) s.focus(); }; });
    p.querySelectorAll('[data-pm]').forEach(function (b) { b.onclick = function () { U.pmeal = b.dataset.pm; pPhoto(p); var s = p.querySelector('[data-pm="' + b.dataset.pm + '"]'); if (s) s.focus(); }; });
    var go = p.querySelector('[data-go]'); if (go) go.onclick = function () { setTab('food'); };
    var gb = p.querySelector('[data-gate]'); if (gb) gb.onclick = function () { openGate('res'); };
    var tl = p.querySelector('#hx2ToLog'); if (tl) tl.onclick = function () {
      if (addItem(today(), U.pmeal, { id: U.dish, q: U.pq, src: 'photo' })) { U.day = today(); toast(x.addedF + x.meals[U.pmeal]); }
    };
  }

  /* ================= 5. Rebody points: one line until the programme is announced (no balance, no earn or redeem lists) ================= */
  function pPoints(p) {
    p.innerHTML = '<div class="hx2-card hx2-pt1"><p class="hx2-note">' + ico('star', 18) + '<span>' + esc(T().ptS) + '</span></p></div>';
  }

  /* ================= calculator library: الحاسبات (estimates for awareness only) =================
     ONE OBJECT IN CALC_LIB = ONE CALCULATOR. To add a calculator, append an object to CALC_LIB (no other code changes):
       id     unique latin id. It is also the deep-link key: sessionStorage 'hxc' = id (with 'hxt' = 'calc'),
              or window.dispatchEvent(new CustomEvent('rb-hxc', { detail: id })) while #health is open.
       cat    'body' (الوزن والجسم) | 'food' (السعرات والتغذية) | 'move' (النشاط والحرق) | 'health' (صحة عامة)
       icon   a key of ICO (top of this file)
       t, d   [arabic, english] title and one-line card description. Every text pair in this block is [ar, en].
       kw     optional [ar, en] extra search words
       inputs list of field specs, in order:
                { k, type: 'num', l: [ar, en], req: 1|0, min, max, int: 1 (whole numbers), show: function (v) {...} (optional) }
                { k, type: 'ch', l: [ar, en], req: 1|0, cols: n, o: [[value, ar, en, hintAr, hintEn], ...], def: value (optional) }
                { k: 'h', type: 'height', units: 1 }  height in cm, or feet + inches when units: 1
              values are shared between calculators through U.cv[k] (same k = same value: w, h, age, sex, wa, hp ...).
              Reuse the ready specs in IN (IN.w, IN.h, IN.age, IN.sex, IN.act ...) or ext(IN.x, { overrides }).
       calc   function (v) -> result object, or { err: [ar, en] }. v holds numbers for 'num' fields (NaN when empty)
              and the chosen value (string) for 'ch' fields.
       out    function (r) -> result HTML (use the o* helpers below).
       how    [ar, en] "طريقة الحساب" text shown with every result.
       tables optional function (r or null) -> HTML of reference tables (use tbl()); re-drawn after each result.
       info   optional [[headingAr, headingEn, textAr, textEn], ...] explainer cards under the calculator.
       faq    [[questionAr, questionEn, answerAr, answerEn], ...]; the first 4 show, the rest sit behind «عرض المزيد».
       care   optional 1 to show the specialist note (children, pregnancy, athletes).
     Arabic copy rules: simple MSA, no dash characters, ranges with «إلى», no prices, no drug names. */
  var LT = {
    ar: { ttl: 'الحاسبات', sub: function (n) { return n + ' أداة للوزن والسعرات والنشاط والصحة العامة وأقسام العيادة، ونتائجها تقديرية للتوعية فقط.'; },
      q: 'ابحث عن حاسبة', qL: 'البحث في الحاسبات', catsL: 'تصنيفات الحاسبات', none: 'لا توجد حاسبة بهذا الاسم، جرّب كلمة أخرى.',
      cats: { all: 'الكل', body: 'الوزن والجسم', food: 'السعرات والتغذية', move: 'النشاط والحرق', health: 'صحة عامة', clinic: 'أدوات العيادة' },
      back: 'كل الحاسبات', you: 'بياناتك', reqN: 'حقل مطلوب', go: 'احسب الآن', res: 'النتيجة', how: 'طريقة الحساب',
      dec: 'إنقاص', inc: 'زيادة',
      empty: 'أدخل بياناتك ثم اضغط «احسب الآن» لتظهر النتيجة هنا.', note: 'النتيجة تقدير للتوعية فقط، ولا تغني عن استشارة المختص.',
      faq: 'أسئلة شائعة', more: 'عرض المزيد', less: 'عرض أقل', learn: 'معلومات تساعدك', tbls: 'جداول مرجعية',
      care: 'الحاسبات مصممة للبالغين. الأطفال والمراهقون والحوامل والمرضعات والرياضيون أصحاب الكتلة العضلية العالية يحتاجون تقييمًا متخصصًا.',
      errReq: 'هذا الحقل مطلوب', errRange: function (a, b) { return 'أدخل قيمة من ' + a + ' إلى ' + b; }, errDate: 'اختر تاريخًا صحيحًا ضمن المدى المسموح',
      cm: 'سم', ft: 'قدم وبوصة', hu: 'وحدة الطول', hft: 'الطول (قدم)', hin: 'البوصات',
      u: { yr: 'سنة', ft: 'قدم', inch: 'بوصة', kg: 'كغ', cm: 'سم', kcal: 'سعرة', kcalD: 'سعرة في اليوم', g: 'غ', gD: 'غ في اليوم', l: 'لتر', min: 'دقيقة', km: 'كم', wk: 'أسبوع', steps: 'خطوة', ml: 'مل' } },
    en: { ttl: 'Calculators', sub: function (n) { return n + ' tools for weight, calories, activity, general health and our clinic services. Results are estimates for awareness only.'; },
      q: 'Search calculators', qL: 'Search the calculators', catsL: 'Calculator categories', none: 'No calculator matches that. Try another word.',
      cats: { all: 'All', body: 'Weight & body', food: 'Calories & nutrition', move: 'Activity & burn', health: 'General health', clinic: 'Clinic tools' },
      back: 'All calculators', you: 'Your details', reqN: 'required field', go: 'Calculate now', res: 'Result', how: 'How it is calculated',
      dec: 'Decrease', inc: 'Increase',
      empty: 'Enter your details and press Calculate now to see the result here.', note: 'The result is an estimate for awareness only and does not replace advice from a specialist.',
      faq: 'Common questions', more: 'Show more', less: 'Show less', learn: 'Good to know', tbls: 'Reference tables',
      care: 'These calculators are designed for adults. Children, teenagers, pregnant or breastfeeding women and athletes with high muscle mass need a specialist assessment.',
      errReq: 'This field is required', errRange: function (a, b) { return 'Enter a value from ' + a + ' to ' + b; }, errDate: 'Choose a valid date within the allowed range',
      cm: 'cm', ft: 'ft & in', hu: 'Height unit', hft: 'Height (ft)', hin: 'Inches',
      u: { yr: 'years', ft: 'ft', inch: 'in', kg: 'kg', cm: 'cm', kcal: 'kcal', kcalD: 'kcal per day', g: 'g', gD: 'g per day', l: 'litres', min: 'minutes', km: 'km', wk: 'weeks', steps: 'steps', ml: 'ml' } }
  };
  function LX() { return isAr() ? LT.ar : LT.en; }
  function tr(p) { return p ? p[isAr() ? 0 : 1] : ''; }
  function uu(k) { return LX().u[k]; }
  function ext(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }
  /* result helpers */
  function nb(n, d) { return '<bdi dir="ltr">' + (typeof n === 'string' ? esc(n) : fmt(n, d)) + '</bdi>'; }
  /* number range without a dash in Arabic copy: «18.5 إلى 24.9» */
  function rng(a, b) { return '<bdi dir="ltr">' + a + '</bdi>' + (isAr() ? ' إلى ' : ' to ') + '<bdi dir="ltr">' + b + '</bdi>'; }
  function nu(n, d, u) { return nb(n, d) + (u ? ' ' + esc(u) : ''); }
  function oBig(lab, valHTML, unit, chip) { return '<p class="hx2-rl">' + esc(lab) + '</p><div class="hx2-kc hx2-big"><b>' + valHTML + '</b>' + (unit ? '<span>' + esc(unit) + '</span>' : '') + '</div>' + (chip || ''); }
  function oRow(lab, valHTML) { return '<div class="hx2-rrow"><span>' + esc(lab) + '</span><b>' + valHTML + '</b></div>'; }
  function oChip(text, tone) { return '<p class="hxc-chip" data-t="' + tone + '">' + esc(text) + '</p>'; }
  function oNote(text) { return '<p class="hx2-ps">' + esc(text) + '</p>'; }
  function tbl(title, heads, rows, hi, cap) {
    return '<div class="hx2-card hxc-tc"><h3 class="hx2-h3">' + esc(title) + '</h3>' + (cap ? '<p class="hx2-ps">' + esc(cap) + '</p>' : '') +
      '<div class="hx2-tbl hxc-tbl" data-lenis-prevent><table><thead><tr>' + heads.map(function (h) { return '<th scope="col">' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r, i) { return '<tr' + (i === hi ? ' data-on="1"' : '') + '>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></div>';
  }

  /* ---------- shared formulas ---------- */
  var ACTF = [1.2, 1.375, 1.55, 1.725, 1.9], KG_KCAL = 7700;
  function mifflin(v) { return 10 * v.w + 6.25 * v.h - 5 * v.age + (v.sex === 'm' ? 5 : -161); }
  function harris(v) { return v.sex === 'm' ? 88.362 + 13.397 * v.w + 4.799 * v.h - 5.677 * v.age : 447.593 + 9.247 * v.w + 3.098 * v.h - 4.330 * v.age; }
  function kfloor(v) { return v.sex === 'm' ? 1500 : 1200; }
  function bmiCat(b) { return b < 18.5 ? 0 : b < 25 ? 1 : b < 30 ? 2 : b < 35 ? 3 : b < 40 ? 4 : 5; }
  var BMIC = [['أقل من المعدل', 'Below the range', 'mid'], ['ضمن المعدل', 'Within the range', 'ok'], ['زيادة في الوزن', 'Overweight', 'mid'], ['سمنة من الدرجة الأولى', 'Obesity class 1', 'hi'], ['سمنة من الدرجة الثانية', 'Obesity class 2', 'hi'], ['سمنة من الدرجة الثالثة', 'Obesity class 3', 'hi']];
  /* ideal weight: four formulas, inches over 5 ft (152.4 cm) */
  var IWF = [['Devine', 1974, [50, 2.3], [45.5, 2.3]], ['Robinson', 1983, [52, 1.9], [49, 1.7]], ['Miller', 1983, [56.2, 1.41], [53.1, 1.36]], ['Hamwi', 1964, [48, 2.7], [45.5, 2.2]]];
  function iw(h, sex) { var over = h / 2.54 - 60, s = 0, list = IWF.map(function (f) { var c = sex === 'm' ? f[2] : f[3], k = c[0] + c[1] * over; s += k; return k; }); return { list: list, avg: s / 4 }; }
  var FRAME = { s: 0.9, m: 1, l: 1.1 };
  var AGER = [[18, 24, 19, 24], [25, 34, 20, 25], [35, 44, 21, 26], [45, 54, 22, 27], [55, 64, 23, 28], [65, 200, 24, 29]];
  function ageR(a) { for (var i = 0; i < AGER.length; i++) if (a <= AGER[i][1]) return i; return AGER.length - 1; }
  function ageLab(i) { var r = AGER[i]; return i === AGER.length - 1 ? (isAr() ? nb(65) + ' فأكثر' : nb(65) + '+') : rng(r[0], r[1]); }
  var HROWS = [147, 150, 152, 155, 157, 160, 163, 165, 168, 170, 173, 175, 178, 180, 183, 185, 188, 191, 193];
  function nearest(list, x) { var bi = 0; list.forEach(function (h, i) { if (Math.abs(h - x) < Math.abs(list[bi] - x)) bi = i; }); return bi; }
  /* the ratio is read at 2 decimals (as shown): exactly 0.50 is the upper recommended limit, «above» starts after 0.50 */
  function whtrCat(r) { r = Math.round(r * 100) / 100; return r < 0.4 ? 0 : r < 0.5 ? 1 : r === 0.5 ? 2 : r < 0.6 ? 3 : 4; }
  var WHTRC = [['أقل من المعتاد', 'Below the usual range', 'mid'], ['ضمن النطاق الموصى به', 'Within the recommended range', 'ok'], ['عند الحد الأعلى للموصى به', 'At the upper recommended limit', 'mid'], ['أعلى من الموصى به', 'Above the recommended range', 'mid'], ['أعلى بوضوح من الموصى به', 'Clearly above the recommended range', 'hi']];
  function addDays(n) { var d = new Date(); d.setDate(d.getDate() + Math.round(n)); return ymd(d); }

  /* ---------- ready input specs ---------- */
  var ACTO = [['0', 'قليل', 'Little', 'عمل مكتبي ونشاط قليل', 'Desk work, little activity'], ['1', 'خفيف', 'Light', 'رياضة خفيفة من 1 إلى 3 أيام في الأسبوع', 'Light exercise 1 to 3 days a week'], ['2', 'متوسط', 'Moderate', 'رياضة من 3 إلى 5 أيام في الأسبوع', 'Exercise 3 to 5 days a week'], ['3', 'عالٍ', 'High', 'رياضة من 6 إلى 7 أيام في الأسبوع', 'Exercise 6 to 7 days a week'], ['4', 'عالٍ جدًا', 'Very high', 'عمل بدني أو تمرين مرتين يوميًا', 'Physical job or training twice a day']];
  var IN = {
    sex: { k: 'sex', type: 'ch', req: 1, cols: 2, l: ['الجنس', 'Sex'], o: [['m', 'ذكر', 'Male'], ['f', 'أنثى', 'Female']] },
    age: { k: 'age', type: 'num', req: 1, min: 18, max: 100, int: 1, l: ['العمر (سنة)', 'Age (years)'] },
    h: { k: 'h', type: 'height' },
    w: { k: 'w', type: 'num', req: 1, min: 30, max: 300, l: ['الوزن (كغ)', 'Weight (kg)'] },
    act: { k: 'act', type: 'ch', req: 1, cols: 5, l: ['مستوى النشاط', 'Activity level'], o: ACTO },
    wa: { k: 'wa', type: 'num', req: 1, min: 40, max: 200, l: ['محيط الخصر (سم)', 'Waist (cm)'] },
    hp: { k: 'hp', type: 'num', req: 1, min: 50, max: 220, l: ['محيط الورك (سم)', 'Hip (cm)'] },
    rate: { k: 'rate', type: 'ch', req: 1, cols: 4, l: ['المعدل الأسبوعي', 'Weekly rate'], o: [['0.25', '¼ كغ', '¼ kg'], ['0.5', '½ كغ', '½ kg'], ['0.75', '¾ كغ', '¾ kg'], ['1', '1 كغ', '1 kg']] }
  };
  var METS = [['مشي هادئ', 'Easy walk', 3.0], ['مشي سريع', 'Brisk walk', 4.3], ['جري خفيف', 'Light jog', 7.0], ['جري', 'Running', 9.8], ['دراجة هادئة', 'Easy cycling', 4.0], ['دراجة متوسطة', 'Moderate cycling', 6.8],
    ['جهاز الإهليلجي', 'Elliptical', 5.0], ['جهاز الدرج', 'Stair stepper', 9.0], ['سباحة', 'Swimming', 6.0], ['تمارين هوائية', 'Aerobics', 7.3], ['تمارين مقاومة', 'Strength training', 3.5], ['تمارين دائرية', 'Circuit training', 8.0],
    ['يوغا', 'Yoga', 2.5], ['بيلاتس', 'Pilates', 3.0], ['نط الحبل', 'Jump rope', 11.8], ['كرة قدم', 'Football', 7.0], ['بادل', 'Padel', 7.3], ['أعمال منزلية', 'Housework', 3.5]];
  function metKcal(met, w, min) { return met * 3.5 * w / 200 * min; }
  var PACE = { s: [3.2, 2.8], n: [4.8, 3.5], b: [6.4, 5.0] };
  var PROT = { low: [0.8, 1.0], reg: [1.2, 1.6], str: [1.6, 2.2], loss: [1.6, 2.0] };
  var MSPL = { lose: [30, 40, 30], keep: [25, 50, 25], gain: [25, 55, 20] };
  var BFC = { m: [[2, 'دهون أساسية', 'Essential fat'], [6, 'مستوى الرياضيين', 'Athletes'], [14, 'لياقة جيدة', 'Fitness'], [18, 'ضمن المتوسط', 'Average'], [25, 'أعلى من المتوسط', 'Above average']],
              f: [[10, 'دهون أساسية', 'Essential fat'], [14, 'مستوى الرياضيين', 'Athletes'], [21, 'لياقة جيدة', 'Fitness'], [25, 'ضمن المتوسط', 'Average'], [32, 'أعلى من المتوسط', 'Above average']] };
  function bfCat(sex, p) { var L = BFC[sex], i = 0; for (var j = 0; j < L.length; j++) if (p >= L[j][0]) i = j; return i; }

  /* ---------- shared FAQ / info pieces ---------- */
  var Q_EST = ['هل النتيجة دقيقة؟', 'Is the result exact?', 'النتيجة تقدير مبني على معادلات منشورة تناسب أغلب البالغين، وقد تختلف عن قياسك الفعلي. القياس في العيادة ومتابعة المختص يعطيان صورة أدق.', 'It is an estimate from published formulas that suit most adults, and it may differ from your actual measurement. Measuring at the clinic with a specialist gives a clearer picture.'];
  var Q_WHO = ['هل تناسب الحاسبة الجميع؟', 'Does it suit everyone?', 'الحاسبة للبالغين. الأطفال والمراهقون والحوامل والمرضعات والرياضيون أصحاب الكتلة العضلية العالية ومن لديه حالة صحية يحتاجون تقييمًا متخصصًا.', 'It is for adults. Children, teenagers, pregnant or breastfeeding women, athletes with high muscle mass and anyone with a health condition need a specialist assessment.'];
  var Q_DATA = ['هل تُحفظ بياناتي؟', 'Is my data saved?', 'تظهر النتيجة بعد تسجيل الدخول وتُحفظ في ملفك، ولا يطّلع عليها إلا فريق ريبودي المتابع لك.', 'Your result appears after you sign in and is saved in your file. Only the Rebody team following up with you can see it.'];
  var Q_BOOK = ['كيف أحصل على خطة مناسبة لي؟', 'How do I get a plan that suits me?', 'احجز استشارتك في ريبودي، ويضع لك المختص خطة بعد قياس تركيب الجسم ومراجعة نمط حياتك.', 'Book your consultation at Rebody. A specialist sets a plan after measuring your body composition and reviewing your lifestyle.'];
  var Q_KCAL = ['كم سعرة في الكيلوغرام من الدهون؟', 'How many calories are in a kilogram of fat?', 'يُستخدم عادةً تقدير يقارب 7700 سعرة لكل كيلوغرام، أي نحو 550 سعرة يوميًا لخسارة نصف كيلوغرام في الأسبوع. الجسم يتكيّف مع الوقت، لذلك يتباطأ النزول أحيانًا.', 'A common estimate is about 7700 kcal per kilogram, so about 550 kcal a day for half a kilogram a week. The body adapts over time, so progress can slow.'];

  /* ---------- clinic tools data (أدوات العيادة) ---------- */
  var ROM = ['I', 'II', 'III', 'IV', 'V', 'VI'];
  var FZQ = [
    ['لون العينين', 'Eye colour', [['أزرق فاتح أو رمادي أو أخضر', 'Light blue, grey or green'], ['أزرق أو رمادي أو أخضر', 'Blue, grey or green'], ['أزرق', 'Blue'], ['بني داكن', 'Dark brown'], ['بني مائل إلى الأسود', 'Brownish black']]],
    ['لون الشعر الطبيعي', 'Natural hair colour', [['أحمر', 'Red'], ['أشقر', 'Blond'], ['كستنائي أو أشقر داكن', 'Chestnut or dark blond'], ['بني داكن', 'Dark brown'], ['أسود', 'Black']]],
    ['لون البشرة في المناطق غير المعرّضة للشمس', 'Skin colour where the sun does not reach', [['وردي مائل للحمرة', 'Reddish'], ['فاتح جدًا', 'Very pale'], ['فاتح بدرجة بيج', 'Pale beige'], ['بني فاتح', 'Light brown'], ['بني داكن', 'Dark brown']]],
    ['النمش في المناطق غير المعرّضة للشمس', 'Freckles where the sun does not reach', [['كثير', 'Many'], ['متوسط', 'Several'], ['قليل', 'A few'], ['نادر', 'Very few'], ['لا يوجد', 'None']]],
    ['ماذا يحدث بعد الشمس الطويلة دون حماية؟', 'After a long time in the sun without protection', [['احمرار مؤلم وتقشّر', 'Painful burn and peeling'], ['احمرار ثم تقشّر', 'Burn then peeling'], ['احمرار أحيانًا', 'Burns sometimes'], ['احمرار نادر', 'Rarely burns'], ['لا يحدث احمرار', 'Never burns']]],
    ['درجة التسمّر', 'How much you tan', [['لا تسمّر تقريبًا', 'Hardly at all'], ['تسمّر خفيف', 'Light tan'], ['تسمّر متوسط', 'Medium tan'], ['تسمّر واضح', 'Deep tan'], ['تسمّر سريع وعميق', 'Very deep, fast tan']]],
    ['هل تتسمّر خلال ساعات؟', 'Do you tan within hours?', [['أبدًا', 'Never'], ['نادرًا', 'Seldom'], ['أحيانًا', 'Sometimes'], ['غالبًا', 'Often'], ['دائمًا', 'Always']]],
    ['تفاعل الوجه مع الشمس', 'How your face reacts to sun', [['حساس جدًا', 'Very sensitive'], ['حساس', 'Sensitive'], ['عادي', 'Normal'], ['قوي', 'Resistant'], ['لا يتأثر تقريبًا', 'Hardly affected']]],
    ['آخر تعرّض طويل للشمس', 'Last long time in the sun', [['قبل أكثر من 3 أشهر', 'Over 3 months ago'], ['قبل شهرين إلى 3 أشهر', '2 to 3 months ago'], ['قبل شهر إلى شهرين', '1 to 2 months ago'], ['قبل أقل من شهر', 'Under a month ago'], ['قبل أقل من أسبوعين', 'Under 2 weeks ago']]],
    ['تعرّض الوجه للشمس', 'Face in the sun', [['أبدًا', 'Never'], ['نادرًا', 'Hardly ever'], ['أحيانًا', 'Sometimes'], ['غالبًا', 'Often'], ['دائمًا', 'Always']]]
  ];
  var FZT = [['بشرة فاتحة جدًا تحمرّ دائمًا ولا تتسمّر', 'Very fair skin that always burns and never tans'], ['بشرة فاتحة تحمرّ بسهولة وتتسمّر قليلًا', 'Fair skin that burns easily and tans a little'], ['بشرة فاتحة إلى حنطية تحمرّ أحيانًا وتتسمّر تدريجيًا', 'Light to medium skin that sometimes burns and tans gradually'], ['بشرة حنطية نادرًا ما تحمرّ وتتسمّر بسهولة', 'Medium skin that rarely burns and tans easily'], ['بشرة سمراء نادرًا جدًا ما تحمرّ', 'Brown skin that very rarely burns'], ['بشرة داكنة لا تحمرّ تقريبًا', 'Dark skin that hardly ever burns']];
  function fzType(s) { return s <= 6 ? 0 : s <= 13 ? 1 : s <= 20 ? 2 : s <= 27 ? 3 : s <= 34 ? 4 : 5; }
  /* laser areas: [id, ar, en, interval weeks low, high] (approximate, the specialist decides) */
  var LZA = [['face', 'الوجه', 'Face', 4, 6], ['ua', 'الإبط', 'Underarms', 6, 8], ['arms', 'الذراعان', 'Arms', 6, 8], ['legs', 'الساقان', 'Legs', 8, 12], ['back', 'الظهر', 'Back', 6, 8], ['chest', 'الصدر والبطن', 'Chest and abdomen', 6, 8], ['bik', 'منطقة البكيني', 'Bikini area', 6, 8], ['full', 'الجسم كامل', 'Full body', 8, 12]];
  /* Arabic counted nouns: 3 to 10 plural, 11 and up singular accusative */
  function cw(n, w) { if (!isAr()) return w[3]; n = Math.abs(Math.round(n)); return n >= 3 && n <= 10 ? w[1] : n >= 11 ? w[2] : w[0]; }
  var WKS = ['أسبوع', 'أسابيع', 'أسبوعًا', 'weeks'], DYS = ['يوم', 'أيام', 'يومًا', 'days'];
  function addW(d, w) { return shift(d, Math.round(w * 7)); }
  /* hair stages */
  var NWD = [['خط الشعر الأمامي دون تراجع واضح', 'Hairline with no clear recession'], ['تراجع خفيف عند الصدغين', 'Slight recession at the temples'], ['تراجع أوضح عند الصدغين', 'Deeper recession at the temples'], ['تراجع أمامي مع خفة في منطقة التاج', 'Front recession with thinning at the crown'], ['اتساع المنطقتين مع شريط شعر بينهما', 'Both areas wider, with a band of hair between them'], ['اتصال المنطقة الأمامية بالتاج', 'The front and crown areas have joined'], ['بقاء الشعر على الجانبين والخلف', 'Hair remains at the sides and back']];
  var LWD = [['خفة بسيطة حول مفرق الشعر', 'Mild thinning around the parting'], ['خفة واضحة واتساع المفرق', 'Clear thinning and a wider parting'], ['خفة واسعة في أعلى الرأس', 'Wide thinning on top of the head']];
  var NWG = [null, [800, 1500], [1500, 2000], [2000, 2800], [2500, 3500], [3500, 4500], [4500, 6000]];
  /* simple top-of-head drawings (front at the top), no photos of people */
  function hsvg(kind, n) { var id = 'hxh' + kind + n, sc = '#E9D6C2', b = '';
    if (kind === 'n') b = ['', '<path d="M9 18L22 8l-3 12zM51 18L38 8l3 12z"/>', '<path d="M8 22L25 6l-4 20zM52 22L35 6l4 20z"/>', '<ellipse cx="30" cy="10" rx="15" ry="9"/><path d="M8 22L25 6l-4 22zM52 22L35 6l4 22z"/><circle cx="30" cy="44" r="5"/>', '<ellipse cx="30" cy="13" rx="17" ry="12"/><circle cx="30" cy="44" r="8"/>', '<ellipse cx="30" cy="26" rx="16" ry="22"/><circle cx="30" cy="44" r="9"/>', '<ellipse cx="30" cy="30" rx="17" ry="27"/>'][n - 1];
    else b = '<ellipse cx="30" cy="37" rx="' + [5, 10, 14][n - 1] + '" ry="' + [14, 18, 21][n - 1] + '" opacity="' + [0.6, 0.78, 0.92][n - 1] + '"/>';
    return '<svg class="hxc-hs" viewBox="0 0 60 64" width="52" height="56" aria-hidden="true" focusable="false"><defs><clipPath id="' + id + '"><ellipse cx="30" cy="34" rx="21" ry="26"/></clipPath></defs>' +
      '<ellipse cx="30" cy="34" rx="21" ry="26" fill="' + sc + '"/><g clip-path="url(#' + id + ')"><ellipse cx="30" cy="34" rx="21" ry="26" fill="#3B2E28"/><g fill="' + sc + '">' + b + '</g></g>' +
      '<ellipse cx="30" cy="34" rx="21" ry="26" fill="none" stroke="currentColor" stroke-opacity=".4" stroke-width="1.2"/><path d="M26 6l4-4 4 4" fill="none" stroke="currentColor" stroke-opacity=".55" stroke-width="1.4" stroke-linecap="round"/></svg>'; }
  /* reminder: service -> [weeks low, high, treatment id] (approximate; body contouring is set by the specialist) */
  var RMD = { aw: [13, 17, 'antiwrinkle'], fl: [26, 52, 'filler'], lz: [4, 12, 'laser'], sk: [3, 6, 'hydra'], bd: [0, 0, 'cristal'], hr: [4, 6, 'prp'] };
  var RSN = { aw: ['حقن التجاعيد', 'Wrinkle injections'], fl: ['الفيلر', 'Filler'], lz: ['الليزر', 'Laser hair reduction'], sk: ['جلسات البشرة', 'Skin sessions'], bd: ['نحت الجسم', 'Body contouring'], hr: ['البلازما للشعر PRP', 'PRP for hair'] };
  /* services come from window.REBODY.treatments; names from the site copy, with our own label when the copy uses a word we do not show */
  function TRX(id) { var L = (window.REBODY && window.REBODY.treatments) || []; for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; }
  var TNM = { prp: ['البلازما للشعر PRP', 'PRP for hair'] };
  function tname(id) { var I = window.I18N || {}, n = (I[isAr() ? 'ar' : 'en'] || {})['t_' + id]; if (TNM[id] || !n || /علاج|مجاني/.test(n)) return TNM[id] ? tr(TNM[id]) : (n || id); return n; }
  var MGOAL = { tight: ['venus', 'morpheus', 'hifu', 'bodytite', 'armlift', 'tummy'], sculpt: ['cristal', 'emsculpt', 'venus', 'lymph', 'lipo', 'vaser', 'chinlipo'], glow: ['hydra', 'peel', 'microneedle', 'ipl', 'profhilo', 'polynuc', 'morpheus'],
    lines: ['antiwrinkle', 'filler', 'profhilo', 'polynuc', 'hifu', 'lips', 'fattransfer'], hair: ['prp'], unw: ['laser'] };
  var MAREA = { face: ['face', 'lips', 'skin'], abd: ['abdomen', 'flanks'], arms: ['arms'], legs: ['thighs', 'buttocks'], scalp: ['hair'], any: null };
  var DTR = { none: 0, min: 0, few: 1, weeks: 2 };
  function matchSvc(v) { var ar = isAr(), ids = MGOAL[v.mg2] || [], want = MAREA[v.ma], free = v.mg2 === 'hair' || v.mg2 === 'unw', out = [];
    ids.forEach(function (id, i) { var t = TRX(id); if (!t) return; if (v.ms === 'no' && t.cat === 'surgery') return; if ((DTR[t.downtime] || 0) > +v.md) return;
      var hit = !want || free || (t.areas || []).some(function (a) { return want.indexOf(a) >= 0; }); if (!hit) return;
      var why = [ar ? { none: 'دون فترة راحة غالبًا', min: 'راحة قصيرة غالبًا', few: 'أيام قليلة من الراحة غالبًا', weeks: 'فترة تعافٍ يحددها الجرّاح' }[t.downtime] : { none: 'Usually no downtime', min: 'Usually short downtime', few: 'Usually a few days of rest', weeks: 'Recovery set by the surgeon' }[t.downtime]];
      if (t.cat === 'surgery') why.unshift(ar ? 'خيار جراحي' : 'A surgical option');
      out.push({ id: id, sc: ids.length - i + (t.cat === 'surgery' && v.ms === 'ok' && v.md === '2' ? 4 : 0), why: why.join(ar ? '، ' : ', ') }); });
    /* open to surgery with a longer recovery: a surgical option can move up; otherwise the goal order stays */
    return out.sort(function (a, b) { return b.sc - a.sc; }).slice(0, 3); }
  /* .ics calendar file made in the browser (all-day event, reminder one day before); nothing is sent anywhere */
  function dlIcs(o) { if (!o) return; var e = function (s) { return String(s).replace(/\\/g, '\\\\').replace(/[,;]/g, function (c) { return '\\' + c; }).replace(/\n/g, '\\n'); },
      d = o.d.replace(/-/g, ''), d2 = shift(o.d, 1).replace(/-/g, ''), now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    var txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Rebody//Next session//AR', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', 'UID:' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '@rebody.com', 'DTSTAMP:' + now,
      'DTSTART;VALUE=DATE:' + d, 'DTEND;VALUE=DATE:' + d2, 'SUMMARY:' + e(o.t), 'DESCRIPTION:' + e(o.x), 'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:' + e(o.t), 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var u = URL.createObjectURL(new Blob([txt], { type: 'text/calendar;charset=utf-8' })), a = D.createElement('a'); a.href = u; a.download = 'rebody-next-session.ics'; D.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1500); }
  function bookSvc(id) { var o = id && D.querySelector('[data-book="' + id + '"]:not([data-hx-book])'); if (!o) o = D.querySelector('[data-book="consult"]:not([data-hx-book])'); if (o) o.click(); else location.hash = '#contact'; }

  var CALC_LIB = [
    /* 1. BMI */
    { id: 'bmi', cat: 'body', icon: 'scale', t: ['كتلة الجسم BMI', 'Body mass index (BMI)'], d: ['مؤشر كتلة الجسم ونطاق الوزن الصحي لطولك.', 'Your BMI and the healthy weight range for your height.'], kw: ['مؤشر كتلة الجسم', 'bmi index'],
      inputs: [IN.h, IN.w],
      calc: function (v) { var hm = v.h / 100, b = v.w / (hm * hm); return { b: b, c: bmiCat(b), lo: 18.5 * hm * hm, hi: 24.9 * hm * hm, w: v.w }; },
      out: function (r) { var c = BMIC[r.c], pos = Math.max(0, Math.min(100, (r.b - 15) / 25 * 100)), sc = [0, 1, 2, 3, 3, 3][r.c];
        return oBig(isAr() ? 'مؤشر كتلة الجسم' : 'Body mass index', nb(r.b, 1), '', oChip(tr(c), c[2])) +
          '<div class="hx2-scale" aria-hidden="true"><i style="inset-inline-start:' + pos.toFixed(1) + '%"></i></div>' +
          '<div class="hx2-scl" aria-hidden="true">' + [0, 1, 2, 3].map(function (i) { return '<span' + (i === sc ? ' class="on"' : '') + '>' + esc(i === 3 ? (isAr() ? 'سمنة' : 'Obesity') : tr(BMIC[i])) + '</span>'; }).join('') + '</div>' +
          oRow(isAr() ? 'نطاق الوزن الصحي لطولك' : 'Healthy weight range for your height', rng(fmt(r.lo, 1), fmt(r.hi, 1)) + ' ' + esc(uu('kg'))) +
          (r.w > r.hi ? oRow(isAr() ? 'الفرق عن الحد الأعلى للنطاق' : 'Above the top of the range by', nu(r.w - r.hi, 1, uu('kg'))) : r.w < r.lo ? oRow(isAr() ? 'الفرق عن الحد الأدنى للنطاق' : 'Below the bottom of the range by', nu(r.lo - r.w, 1, uu('kg'))) : '') +
          '<a class="hx2-lnk" href="#bmi">' + esc(isAr() ? 'صفحة حاسبة كتلة الجسم' : 'BMI calculator page') + '</a>'; },
      how: ['الوزن بالكيلوغرام مقسومًا على مربع الطول بالمتر، ثم يُقارن الناتج بتصنيف منظمة الصحة العالمية للبالغين. نطاق الوزن الصحي هو الوزن المقابل لمؤشر من 18.5 إلى 24.9.', 'Weight in kilograms divided by height in metres squared, compared with the WHO classification for adults. The healthy weight range is the weight for a BMI of 18.5 to 24.9.'],
      tables: function (r) { var rows = [['< 18.5'], ['18.5 – 24.9'], ['25 – 29.9'], ['30 – 34.9'], ['35 – 39.9'], ['≥ 40']];
        var ar = ['أقل من ' + nb('18.5'), rng('18.5', '24.9'), rng(25, '29.9'), rng(30, '34.9'), rng(35, '39.9'), nb(40) + ' فأكثر'];
        return tbl(isAr() ? 'تصنيف مؤشر كتلة الجسم للبالغين' : 'Adult BMI classification', isAr() ? ['المؤشر', 'التصنيف'] : ['BMI', 'Category'],
          BMIC.map(function (c, i) { return [isAr() ? ar[i] : '<bdi dir="ltr">' + rows[i][0] + '</bdi>', esc(tr(c))]; }), r ? r.c : -1, isAr() ? 'المصدر: منظمة الصحة العالمية.' : 'Source: World Health Organization.'); },
      info: [['ماذا يقيس المؤشر؟', 'What does BMI measure?', 'يربط المؤشر بين الوزن والطول ليعطي رقمًا واحدًا يُقارن بنطاقات معروفة، وهو أداة فرز سريعة وليس قياسًا لنسبة الدهون.', 'It relates weight to height in one number compared with known ranges. It is a quick screening tool, not a measure of body fat.'],
        ['حدود المؤشر', 'Its limits', 'لا يفرّق المؤشر بين العضل والدهون ولا يبيّن مكان تراكم الدهون، لذلك يفيد استخدامه مع محيط الخصر ونسبة الخصر إلى الطول.', 'BMI does not tell muscle from fat or show where fat sits, so it is best used with waist size and the waist to height ratio.']],
      faq: [Q_EST, ['هل يختلف المؤشر بين الرجال والنساء؟', 'Is BMI different for men and women?', 'التصنيف واحد للبالغين من الجنسين، لكن توزيع الدهون يختلف، لذلك تفيد القياسات المكملة مثل محيط الخصر.', 'The adult categories are the same for both sexes, but fat distribution differs, so extra measures such as waist size help.'], Q_WHO, Q_BOOK, Q_DATA], care: 1 },

    /* 2. ideal weight (four formulas, frame, age, tables) */
    { id: 'ideal', cat: 'body', icon: 'target', t: ['الوزن المثالي', 'Ideal weight'], d: ['متوسط أربع معادلات معروفة مع حجم الهيكل والعمر.', 'The average of four known formulas, with frame size and age.'], kw: ['الوزن المناسب Devine Robinson Miller Hamwi', 'ideal body weight ibw'],
      inputs: [{ k: 'h', type: 'height', units: 1 }, IN.sex, IN.age, { k: 'fr', type: 'ch', req: 1, cols: 3, l: ['حجم الهيكل العظمي', 'Body frame'], o: [['s', 'صغير', 'Small'], ['m', 'متوسط', 'Medium'], ['l', 'كبير', 'Large']], def: 'm' }, ext(IN.wa, { req: 0 })],
      calc: function (v) { var x = iw(v.h, v.sex), hm = v.h / 100, ai = ageR(v.age); return { list: x.list, avg: x.avg, adj: x.avg * FRAME[v.fr], fr: v.fr, lo: 18.5 * hm * hm, hi: 24.9 * hm * hm, ai: ai, alo: AGER[ai][2] * hm * hm, ahi: AGER[ai][3] * hm * hm, h: v.h, wa: v.wa }; },
      out: function (r) { var ar = isAr(), frL = { s: ar ? 'هيكل صغير، ناقص 10%' : 'small frame, minus 10%', m: ar ? 'هيكل متوسط' : 'medium frame', l: ar ? 'هيكل كبير، زائد 10%' : 'large frame, plus 10%' };
        var s = oBig((ar ? 'الوزن المثالي التقديري' : 'Estimated ideal weight') + ' · ' + frL[r.fr], nb(r.adj, 1), uu('kg')) +
          '<div class="hxc-f4">' + IWF.map(function (f, i) { return '<div><small><bdi dir="ltr">' + f[0] + ' ' + f[1] + '</bdi></small><b>' + nu(r.list[i], 1, uu('kg')) + '</b></div>'; }).join('') + '</div>' +
          (r.fr !== 'm' ? oRow(ar ? 'متوسط المعادلات قبل تعديل الهيكل' : 'Average before the frame adjustment', nu(r.avg, 1, uu('kg'))) : '') +
          oRow(ar ? 'نطاق الوزن الصحي (المؤشر من 18.5 إلى 24.9)' : 'Healthy weight range (BMI 18.5 to 24.9)', rng(fmt(r.lo, 1), fmt(r.hi, 1)) + ' ' + esc(uu('kg'))) +
          oRow(ar ? 'النطاق حسب عمرك (المؤشر من ' + AGER[r.ai][2] + ' إلى ' + AGER[r.ai][3] + ')' : 'Range for your age (BMI ' + AGER[r.ai][2] + ' to ' + AGER[r.ai][3] + ')', rng(fmt(r.alo, 1), fmt(r.ahi, 1)) + ' ' + esc(uu('kg')));
        if (isFinite(r.wa)) { var q = r.wa / r.h, c = WHTRC[whtrCat(q)]; s += oRow(ar ? 'نسبة الخصر إلى الطول' : 'Waist to height ratio', nb(q, 2) + ' · ' + esc(tr(c))); }
        if (r.h < 152.4) s += oNote(ar ? 'المعادلات مصممة لأطوال تبدأ من 152 سم تقريبًا، فالنتيجة أقل دقة لطولك.' : 'The formulas are designed for heights from about 152 cm, so the result is less accurate for your height.');
        return s; },
      how: ['نحسب الوزن بأربع معادلات تضيف وزنًا ثابتًا لكل بوصة فوق 152.4 سم، ثم نأخذ متوسطها. الهيكل الصغير ينقص المتوسط 10% والكبير يزيده 10%. النطاق الصحي هو الوزن المقابل لمؤشر كتلة الجسم من 18.5 إلى 24.9، والنطاق حسب العمر يبدأ من 19 إلى 24 لعمر 18 إلى 24 سنة ويرتفع نقطة كل عشر سنوات حتى 24 إلى 29 بعد 65 سنة.', 'Four formulas each add a set weight for every inch over 152.4 cm, and we take their average. A small frame takes 10% off the average and a large frame adds 10%. The healthy range is the weight for a BMI of 18.5 to 24.9; the age range starts at BMI 19 to 24 for ages 18 to 24 and rises one point per decade to 24 to 29 after 65.'],
      tables: function (r) { var ar = isAr(), hi = r ? nearest(HROWS, r.h) : -1;
        var t1 = tbl(ar ? 'الوزن المثالي حسب الطول' : 'Ideal weight by height', ar ? ['الطول (سم)', 'النساء (كغ)', 'الرجال (كغ)'] : ['Height (cm)', 'Women (kg)', 'Men (kg)'],
          HROWS.map(function (h) { return [nb(h), nb(iw(h, 'f').avg, 1), nb(iw(h, 'm').avg, 1)]; }), hi, ar ? 'متوسط المعادلات الأربع لهيكل متوسط.' : 'Average of the four formulas for a medium frame.');
        var t2 = tbl(ar ? 'الوزن الصحي حسب الطول' : 'Healthy weight by height', ar ? ['الطول (سم)', 'النطاق الصحي (كغ)'] : ['Height (cm)', 'Healthy range (kg)'],
          HROWS.map(function (h) { var m = h / 100; return [nb(h), rng(fmt(18.5 * m * m, 1), fmt(24.9 * m * m, 1))]; }), hi, ar ? 'مؤشر كتلة الجسم من 18.5 إلى 24.9 للجنسين.' : 'BMI 18.5 to 24.9 for both sexes.');
        /* three columns only (fits a phone): the weight column is for the entered height, or 170 cm before a result */
        var th = r ? r.h : 170, m2 = th / 100 * th / 100, thL = fmt(th, 1);
        var t3 = tbl(ar ? 'النطاق حسب العمر' : 'Range by age', ar ? ['العمر (سنة)', 'المؤشر', (r ? 'لطولك' : 'لطول ' + thL + ' سم') + ' (كغ)'] : ['Age (years)', 'BMI', (r ? 'Your height' : 'At ' + thL + ' cm') + ' (kg)'],
          AGER.map(function (a) { return [rng(a[2], a[3]), rng(fmt(a[2] * m2, 1), fmt(a[3] * m2, 1))]; }).map(function (x, i) { return [ageLab(i)].concat(x); }), r ? r.ai : -1, ar ? 'نطاق مرجعي يرتفع قليلًا مع العمر.' : 'A reference range that rises a little with age.');
        return t1 + t2 + t3; },
      info: [['كيف نحسب الوزن المثالي؟', 'How is ideal weight worked out?', 'كل معادلة تبدأ من وزن أساسي لطول 152.4 سم وتضيف وزنًا ثابتًا لكل بوصة زائدة. نأخذ متوسط المعادلات الأربع لأن لكل منها انحيازًا بسيطًا، ثم نعدّل الناتج حسب حجم الهيكل العظمي.', 'Each formula starts from a base weight at 152.4 cm and adds a set weight for every extra inch. We average all four because each leans a little one way, then adjust for frame size.'],
        ['المعادلات الأربع', 'The four formulas', 'Devine (1974): الرجال 50 كغ والنساء 45.5 كغ مع 2.3 كغ لكل بوصة. Robinson (1983): الرجال 52 كغ مع 1.9 كغ والنساء 49 كغ مع 1.7 كغ. Miller (1983): الرجال 56.2 كغ مع 1.41 كغ والنساء 53.1 كغ مع 1.36 كغ. Hamwi (1964): الرجال 48 كغ مع 2.7 كغ والنساء 45.5 كغ مع 2.2 كغ.', 'Devine (1974): men 50 kg, women 45.5 kg, plus 2.3 kg per inch. Robinson (1983): men 52 kg plus 1.9 kg, women 49 kg plus 1.7 kg. Miller (1983): men 56.2 kg plus 1.41 kg, women 53.1 kg plus 1.36 kg. Hamwi (1964): men 48 kg plus 2.7 kg, women 45.5 kg plus 2.2 kg.'],
        ['كيف تعرف حجم هيكلك العظمي؟', 'How to find your frame size', 'لفّ الإبهام والإصبع الأوسط حول معصم اليد الأخرى. إذا تداخلا فالهيكل صغير، وإذا تلامسا فهو متوسط، وإذا لم يتلامسا فهو كبير.', 'Wrap your thumb and middle finger around the other wrist. If they overlap your frame is small, if they just touch it is medium, and if they do not meet it is large.'],
        ['نسبة الخصر إلى الطول', 'Waist to height ratio', 'مقياس مكمل بسيط: يُفضَّل أن يكون محيط الخصر أقل من نصف الطول، أي نسبة أقل من 0.5. يُقاس الخصر في منتصف المسافة بين أسفل الأضلاع وأعلى الحوض بعد زفير هادئ.', 'A simple extra check: keep your waist under half your height, a ratio below 0.5. Measure midway between the lowest rib and the top of the hip bone after a gentle breath out.']],
      faq: [['هل الوزن المثالي رقم ثابت؟', 'Is ideal weight one fixed number?', 'لا، هو تقدير متوسط. النطاق الصحي أوسع ويناسب أغلب البالغين، والأهم هو تركيب الجسم ونمط الحياة.', 'No, it is an average estimate. The healthy range is wider and suits most adults; body composition and lifestyle matter more.'],
        ['لماذا تختلف نتائج المعادلات الأربع؟', 'Why do the four formulas differ?', 'وُضعت كل معادلة في زمن مختلف ولغرض مختلف، لذلك نعرض كل نتيجة ونعتمد متوسطها.', 'Each formula was made at a different time for a different purpose, so we show each result and use their average.'],
        ['لماذا يرتفع النطاق مع العمر؟', 'Why does the range rise with age?', 'تذكر بعض المراجع أن نطاقًا أعلى قليلًا قد يناسب الأكبر سنًا، لذلك نعرضه مرجعًا إضافيًا بجانب النطاق المعتاد.', 'Some references suggest a slightly higher range may suit older adults, so we show it as an extra reference next to the usual range.'],
        ['كيف أعرف حجم هيكلي العظمي؟', 'How do I know my frame size?', 'جرّب اختبار المعصم الموضح أعلاه، وإذا لم تكن متأكدًا فاختر «متوسط».', 'Try the wrist test above. If you are unsure, choose Medium.'],
        ['هل تناسب الحاسبة الرياضيين؟', 'Does it suit athletes?', 'الكتلة العضلية العالية ترفع الوزن دون زيادة الدهون، لذلك قد تظهر النتيجة أقل من المناسب للرياضيين، والأفضل قياس تركيب الجسم.', 'High muscle mass raises weight without extra fat, so the result may read low for athletes. A body composition test is better.'],
        Q_WHO,
        ['ما علاقة محيط الخصر بالوزن؟', 'How does waist size relate to weight?', 'محيط الخصر يبيّن مكان تراكم الدهون، وهو مكمل جيد للوزن والطول، لذلك أضفنا نسبة الخصر إلى الطول كحقل اختياري.', 'Waist size shows where fat sits and adds to weight and height, so we added the waist to height ratio as an optional field.'],
        Q_BOOK], care: 1 },

    /* 3. body fat (US Navy) */
    { id: 'bodyfat', cat: 'body', icon: 'body', t: ['نسبة الدهون', 'Body fat'], d: ['تقدير نسبة الدهون بالقياسات بطريقة US Navy.', 'Estimate body fat from tape measurements (US Navy method).'], kw: ['دهون الجسم', 'fat percentage navy'],
      inputs: [IN.sex, IN.h, { k: 'nk', type: 'num', req: 1, min: 20, max: 70, l: ['محيط الرقبة (سم)', 'Neck (cm)'] }, IN.wa, ext(IN.hp, { show: function (v) { return v.sex === 'f'; } }), ext(IN.w, { req: 0 })],
      calc: function (v) { var a = v.sex === 'm' ? v.wa - v.nk : v.wa + v.hp - v.nk;
        if (!(a > 0)) return { err: ['تحقق من القياسات: محيط الخصر يجب أن يكون أكبر من محيط الرقبة.', 'Check your measurements: the waist must be larger than the neck.'] };
        var p = v.sex === 'm' ? 495 / (1.0324 - 0.19077 * Math.log10(a) + 0.15456 * Math.log10(v.h)) - 450 : 495 / (1.29579 - 0.35004 * Math.log10(a) + 0.22100 * Math.log10(v.h)) - 450;
        if (!(p >= 2 && p <= 65)) return { err: ['الناتج خارج النطاق المتوقع، تحقق من القياسات بالسنتيمتر.', 'The result is outside the expected range. Check your measurements in centimetres.'] };
        return { p: p, sex: v.sex, c: bfCat(v.sex, p), w: v.w }; },
      out: function (r) { var ar = isAr(), c = BFC[r.sex][r.c];
        return oBig(ar ? 'نسبة الدهون التقديرية' : 'Estimated body fat', nb(r.p, 1) + '%', '', oChip(tr([c[1], c[2]]), r.c >= 4 ? 'hi' : r.c === 0 ? 'mid' : 'ok')) +
          (isFinite(r.w) ? oRow(ar ? 'كتلة الدهون' : 'Fat mass', nu(r.w * r.p / 100, 1, uu('kg'))) + oRow(ar ? 'الكتلة الخالية من الدهون' : 'Lean mass', nu(r.w * (1 - r.p / 100), 1, uu('kg'))) : '') +
          oNote(ar ? 'الفرق بين هذه الطريقة وجهاز تحليل الجسم قد يصل إلى بضع نقاط.' : 'This method can differ from a body composition scan by a few points.'); },
      how: ['معادلة US Navy تستخدم لوغاريتم الفرق بين محيط الخصر ومحيط الرقبة (ويُضاف محيط الورك للنساء) مع لوغاريتم الطول بالسنتيمتر. للرجال: 495 مقسومة على (1.0324 ناقص 0.19077 × لو(الخصر ناقص الرقبة) زائد 0.15456 × لو(الطول)) ثم ناقص 450.', 'The US Navy formula uses the log of waist minus neck (plus hip for women) and the log of height in cm. Men: 495 / (1.0324 − 0.19077 × log10(waist − neck) + 0.15456 × log10(height)) − 450. Women: 495 / (1.29579 − 0.35004 × log10(waist + hip − neck) + 0.22100 × log10(height)) − 450.'],
      tables: function (r) { var ar = isAr(), L = function (s, i) { var a = BFC[s], lo = a[i][0], hi = a[i + 1] ? a[i + 1][0] - 1 : null; return hi ? rng(lo, hi) + '%' : (ar ? nb(lo) + '% فأكثر' : nb(lo) + '%+'); };
        return tbl(ar ? 'تصنيف نسبة الدهون' : 'Body fat categories', ar ? ['التصنيف', 'النساء', 'الرجال'] : ['Category', 'Women', 'Men'],
          BFC.m.map(function (c, i) { return [esc(tr([c[1], c[2]])), L('f', i), L('m', i)]; }), r ? r.c : -1, ar ? 'تصنيف المجلس الأمريكي للتمارين ACE.' : 'American Council on Exercise (ACE) categories.'); },
      info: [['كيف تأخذ القياسات؟', 'How to measure', 'استخدم شريط قياس مرنًا دون شد. الرقبة تحت تفاحة آدم مباشرة، والخصر عند السرة للرجال وعند أضيق نقطة للنساء، والورك عند أعرض نقطة. كرّر القياس مرتين وخذ المتوسط.', 'Use a soft tape without pulling it tight. Neck just below the larynx, waist at the navel for men and at the narrowest point for women, hip at the widest point. Measure twice and use the average.']],
      faq: [Q_EST, ['هل تغني عن جهاز تحليل الجسم؟', 'Does it replace a body composition scan?', 'لا، هي تقدير سريع بالشريط. جهاز InBody في العيادة يقيس الدهون والعضل بتفصيل أكبر.', 'No, it is a quick tape estimate. The InBody device at the clinic measures fat and muscle in more detail.'],
        ['لماذا يُطلب محيط الورك للنساء فقط؟', 'Why is the hip only asked for women?', 'لأن المعادلة الخاصة بالنساء تراعي توزيع الدهون حول الورك، أما معادلة الرجال فتكتفي بالخصر والرقبة.', 'The women\'s formula accounts for fat around the hips; the men\'s formula uses only waist and neck.'], Q_WHO, Q_DATA], care: 1 },

    /* 4. weight loss timeline */
    { id: 'timeline', cat: 'body', icon: 'cal', t: ['الجدول الزمني لخسارة الوزن', 'Weight loss timeline'], d: ['متى تصل إلى وزنك المستهدف بمعدل أسبوعي ثابت.', 'When you could reach your goal weight at a steady weekly rate.'], kw: ['الوزن المستهدف تاريخ', 'goal date'],
      inputs: [ext(IN.w, { l: ['الوزن الحالي (كغ)', 'Current weight (kg)'] }), { k: 'gw', type: 'num', req: 1, min: 35, max: 300, l: ['الوزن المستهدف (كغ)', 'Goal weight (kg)'] }, IN.rate, { k: 'h', type: 'height', req: 0 }],
      calc: function (v) { if (!(v.gw < v.w)) return { err: ['الوزن المستهدف يجب أن يكون أقل من الوزن الحالي.', 'The goal weight must be lower than the current weight.'] };
        var rt = +v.rate, d = v.w - v.gw, wk = d / rt; return { w: v.w, gw: v.gw, rt: rt, d: d, wk: wk, date: addDays(wk * 7), gb: isFinite(v.h) ? v.gw / Math.pow(v.h / 100, 2) : NaN }; },
      out: function (r) { var ar = isAr(), wk = Math.ceil(r.wk - 1e-9);
        return oBig(ar ? 'المدة التقديرية للوصول' : 'Estimated time to your goal', nb(wk, 0), uu('wk')) +
          oRow(ar ? 'التاريخ التقريبي' : 'Approximate date', esc(fdate(r.date))) +
          oRow(ar ? 'المدة بالأشهر' : 'In months', nu(r.wk / 4.345, 1, ar ? 'شهر تقريبًا' : 'months approx.')) +
          oRow(ar ? 'إجمالي الخسارة' : 'Total to lose', nu(r.d, 1, uu('kg'))) +
          oRow(ar ? 'العجز اليومي المقابل' : 'Matching daily deficit', nu(Math.round(r.rt * KG_KCAL / 7), 0, uu('kcalD'))) +
          (isFinite(r.gb) ? oRow(ar ? 'مؤشر كتلة الجسم عند الهدف' : 'BMI at your goal', nb(r.gb, 1) + ' · ' + esc(tr(BMIC[bmiCat(r.gb)]))) : '') +
          (r.rt > 0.75 ? oNote(ar ? 'معدل كيلوغرام في الأسبوع سريع لأغلب الناس، ويُفضَّل تحديده مع أخصائي التغذية.' : 'One kilogram a week is fast for most people; agree it with your nutritionist.') : ''); },
      how: ['عدد الأسابيع يساوي الفرق بين الوزن الحالي والمستهدف مقسومًا على المعدل الأسبوعي، ويُضاف إلى تاريخ اليوم. العجز اليومي يُحسب على أساس 7700 سعرة لكل كيلوغرام تقريبًا.', 'Weeks equal current weight minus goal weight divided by the weekly rate, added to today\'s date. The daily deficit uses about 7700 kcal per kilogram.'],
      tables: function (r) { if (!r || r.err) return ''; var ar = isAr(), wk = Math.ceil(r.wk - 1e-9), step = Math.max(4, Math.ceil(wk / 12 / 4) * 4), rows = [], n;
        for (n = step; n < wk; n += step) rows.push([nb(n), esc(fdate(addDays(n * 7))), nu(r.w - r.rt * n, 1, uu('kg'))]);
        rows.push([nb(wk), esc(fdate(r.date)), nu(r.gw, 1, uu('kg'))]);
        return tbl(ar ? 'محطات الطريق' : 'Milestones', ar ? ['الأسبوع', 'التاريخ', 'الوزن المتوقع'] : ['Week', 'Date', 'Expected weight'], rows, rows.length - 1, ar ? 'تقدير بمعدل ثابت، والنزول الفعلي يتفاوت من أسبوع لآخر.' : 'A steady-rate estimate; real progress varies week to week.'); },
      info: [['لماذا يتفاوت النزول؟', 'Why does progress vary?', 'يتغير وزن الجسم يوميًا بسبب الماء والأملاح والهضم، لذلك قارن المتوسط الأسبوعي بدل القراءة اليومية.', 'Body weight changes daily with water, salt and digestion, so compare weekly averages rather than single readings.']],
      faq: [Q_KCAL, ['ما المعدل المناسب لي؟', 'What rate suits me?', 'كثير من المراجع تذكر نصف كيلوغرام إلى كيلوغرام في الأسبوع كمعدل معتاد للبالغين، والمعدل المناسب لك يحدده المختص.', 'Many references give half a kilogram to one kilogram a week as a usual adult rate; a specialist sets the right one for you.'], Q_EST, Q_BOOK, Q_DATA] },

    /* 5. BMR */
    { id: 'bmr', cat: 'food', icon: 'bolt', t: ['معدل الأيض الأساسي BMR', 'Basal metabolic rate (BMR)'], d: ['السعرات التي يحتاجها جسمك في الراحة التامة.', 'The calories your body uses at complete rest.'], kw: ['الحرق في الراحة Mifflin Harris', 'resting metabolism'],
      inputs: [IN.sex, IN.age, IN.h, IN.w],
      calc: function (v) { return { m: mifflin(v), hb: harris(v) }; },
      out: function (r) { var ar = isAr();
        return oBig(ar ? 'معدل الأيض الأساسي (Mifflin St Jeor)' : 'BMR (Mifflin St Jeor)', nb(Math.round(r.m), 0), uu('kcalD')) +
          oRow('Mifflin St Jeor', nu(Math.round(r.m), 0, uu('kcal'))) + oRow('Harris Benedict', nu(Math.round(r.hb), 0, uu('kcal'))) +
          oRow(ar ? 'في الساعة تقريبًا' : 'Per hour approx.', nu(Math.round(r.m / 24), 0, uu('kcal'))) +
          oNote(ar ? 'هذا ما يحتاجه الجسم دون أي حركة، واحتياجك اليومي الكامل أعلى منه.' : 'This is what your body needs with no movement; your full daily need is higher.') +
          '<button type="button" class="hx2-lnk" data-use="tdee">' + esc(ar ? 'احسب إجمالي الحرق اليومي' : 'Work out your total daily burn') + '</button>'; },
      how: ['Mifflin St Jeor: (10 × الوزن) زائد (6.25 × الطول) ناقص (5 × العمر)، ثم زائد 5 للرجال أو ناقص 161 للنساء. Harris Benedict المعدلة (1984): للرجال 88.362 زائد 13.397 × الوزن زائد 4.799 × الطول ناقص 5.677 × العمر، وللنساء 447.593 زائد 9.247 × الوزن زائد 3.098 × الطول ناقص 4.330 × العمر.', 'Mifflin St Jeor: 10 × weight + 6.25 × height − 5 × age, then + 5 for men or − 161 for women. Revised Harris Benedict (1984): men 88.362 + 13.397 × weight + 4.799 × height − 5.677 × age; women 447.593 + 9.247 × weight + 3.098 × height − 4.330 × age.'],
      info: [['أي معادلة أدق؟', 'Which formula is closer?', 'تُعد معادلة Mifflin St Jeor الأقرب لأغلب البالغين في الدراسات الحديثة، لذلك نعتمدها رقمًا رئيسيًا ونعرض Harris Benedict للمقارنة.', 'Recent studies find Mifflin St Jeor closest for most adults, so it is our main number, with Harris Benedict shown for comparison.']],
      faq: [['ما الفرق بين BMR وTDEE؟', 'What is the difference between BMR and TDEE?', 'BMR هو حرق الجسم في الراحة، وTDEE هو إجمالي ما تحرقه في اليوم مع الحركة والنشاط.', 'BMR is what you burn at rest; TDEE is your total daily burn including movement and activity.'],
        ['هل يتغير BMR مع العمر؟', 'Does BMR change with age?', 'يقل عادةً مع العمر ومع نقص الكتلة العضلية، ولهذا يدخل العمر في المعادلة.', 'It usually falls with age and with less muscle, which is why age is in the formula.'], Q_EST, Q_WHO, Q_DATA], care: 1 },

    /* 6. calorie targets by goal */
    { id: 'kcal', cat: 'food', icon: 'flame', t: ['السعرات اليومية حسب الهدف', 'Daily calories by goal'], d: ['احتياجك اليومي لخسارة الوزن أو ثباته أو زيادته.', 'Your daily need to lose, keep or gain weight.'], kw: ['سعرات حرارية', 'calorie needs'],
      inputs: [IN.sex, IN.age, IN.h, IN.w, IN.act, { k: 'goal', type: 'ch', req: 1, cols: 3, l: ['الهدف', 'Goal'], o: [['lose', 'خسارة الوزن', 'Lose weight'], ['keep', 'ثبات الوزن', 'Keep weight'], ['gain', 'زيادة الوزن', 'Gain weight']] }],
      calc: function (v) { var b = mifflin(v), t = b * ACTF[+v.act], g = v.goal, o = g === 'lose' ? t - 500 : g === 'gain' ? t + 300 : t, fl = kfloor(v), raised = g === 'lose' && o < fl; if (raised) o = Math.min(fl, t); return { b: b, t: t, o: o, g: g, raised: raised }; },
      out: function (r) { var ar = isAr(), gl = { lose: ar ? 'خسارة الوزن' : 'lose weight', keep: ar ? 'ثبات الوزن' : 'keep weight', gain: ar ? 'زيادة الوزن' : 'gain weight' };
        return oBig((ar ? 'سعراتك اليومية لهدف ' : 'Daily calories to ') + gl[r.g], nb(Math.round(r.o), 0), uu('kcalD')) +
          oRow(ar ? 'سعرات ثبات الوزن' : 'Calories to keep your weight', nu(Math.round(r.t), 0, uu('kcal'))) +
          oRow(ar ? 'معدل الأيض الأساسي' : 'Basal metabolic rate', nu(Math.round(r.b), 0, uu('kcal'))) +
          (r.raised ? oNote(ar ? 'رُفعت النتيجة إلى الحد الأدنى المعتاد، ويُحدَّد العجز المناسب مع أخصائي التغذية.' : 'The result was raised to the usual minimum. The right deficit is set with your nutritionist.') : '') +
          '<button type="button" class="hx2-lnk" data-use="macros" data-kc="' + Math.round(r.o) + '" data-mg="' + r.g + '">' + esc(ar ? 'وزّع هذه السعرات على الماكروز' : 'Split these calories into macros') + '</button>'; },
      how: ['يُحسب معدل الأيض الأساسي بمعادلة Mifflin St Jeor، ثم يُضرب في معامل النشاط (من 1.2 إلى 1.9)، وتُطرح 500 سعرة لخسارة الوزن أو تُضاف 300 سعرة لزيادته. لا تنزل النتيجة عن 1500 سعرة للرجال و1200 سعرة للنساء.', 'BMR from Mifflin St Jeor is multiplied by an activity factor (1.2 to 1.9). 500 kcal are taken off to lose weight or 300 kcal added to gain. The result does not go below 1500 kcal for men or 1200 kcal for women.'],
      faq: [Q_KCAL, ['لماذا لا تنزل النتيجة عن حد معين؟', 'Why is there a minimum?', 'السعرات القليلة جدًا يصعب الالتزام بها وقد لا تغطي احتياج الجسم، لذلك يحدد المختص أي عجز أكبر.', 'Very low calories are hard to keep up and may not cover your needs, so a specialist sets any bigger deficit.'], Q_EST, Q_WHO, Q_BOOK], care: 1 },

    /* 7. calories to lose 0.5 or 1 kg a week */
    { id: 'loss', cat: 'food', icon: 'trend', t: ['سعرات خسارة الوزن', 'Calories for weight loss'], d: ['كم سعرة تأكل يوميًا لخسارة نصف كيلو أو كيلو أسبوعيًا.', 'How many calories a day to lose half a kilo or a kilo a week.'], kw: ['عجز السعرات نصف كيلو', 'deficit half kilo'],
      inputs: [IN.sex, IN.age, IN.h, IN.w, IN.act, IN.rate],
      calc: function (v) { var b = mifflin(v), t = b * ACTF[+v.act], fl = kfloor(v), rt = +v.rate, row = function (x) { var o = t - x * KG_KCAL / 7; return { x: x, d: x * KG_KCAL / 7, o: Math.max(o, Math.min(fl, t)), low: o < fl }; };
        return { t: t, fl: fl, rt: rt, me: row(rt), h: row(0.5), k: row(1), max: Math.max(0, (t - fl) * 7 / KG_KCAL) }; },
      out: function (r) { var ar = isAr(), me = r.me;
        return oBig(ar ? 'سعراتك اليومية لخسارة ' + (r.rt === 1 ? 'كيلوغرام' : fmt(r.rt, 2) + ' كغ') + ' أسبوعيًا' : 'Daily calories to lose ' + fmt(r.rt, 2) + ' kg a week', nb(Math.round(me.o), 0), uu('kcalD')) +
          oRow(ar ? 'سعرات ثبات الوزن' : 'Calories to keep your weight', nu(Math.round(r.t), 0, uu('kcal'))) +
          oRow(ar ? 'العجز اليومي المطلوب' : 'Daily deficit needed', nu(Math.round(me.d), 0, uu('kcal'))) +
          oRow(ar ? 'لخسارة نصف كيلوغرام أسبوعيًا' : 'To lose half a kilo a week', nu(Math.round(r.h.o), 0, uu('kcalD'))) +
          oRow(ar ? 'لخسارة كيلوغرام أسبوعيًا' : 'To lose one kilo a week', nu(Math.round(r.k.o), 0, uu('kcalD'))) +
          (me.low ? oNote(ar ? 'هذا المعدل يتطلب سعرات أقل من الحد الأدنى المعتاد (' + r.fl + ' سعرة)، لذلك عرضنا الحد الأدنى. أقصى معدل تقريبي دونه: ' + fmt(r.max, 2) + ' كغ أسبوعيًا، ويُحدَّد الأنسب مع المختص.' : 'This rate needs fewer calories than the usual minimum (' + r.fl + ' kcal), so the minimum is shown. The most you could lose above it is about ' + fmt(r.max, 2) + ' kg a week; agree the right rate with a specialist.') : ''); },
      how: ['نحسب سعرات ثبات الوزن (Mifflin St Jeor مضروبة في معامل النشاط)، ثم نطرح العجز اليومي: المعدل الأسبوعي × 7700 سعرة مقسومًا على 7 أيام، أي نحو 550 سعرة لنصف كيلوغرام و1100 سعرة لكيلوغرام.', 'We work out the calories to keep your weight (Mifflin St Jeor × activity factor) and take off the daily deficit: weekly rate × 7700 kcal ÷ 7 days, about 550 kcal for half a kilo and 1100 kcal for one kilo.'],
      faq: [Q_KCAL, ['هل كيلوغرام في الأسبوع مناسب؟', 'Is one kilo a week right for me?', 'قد يناسب البعض في البداية، لكنه يحتاج عجزًا كبيرًا. يحدد المختص المعدل الأنسب حسب وزنك وصحتك.', 'It may suit some people at first but needs a large deficit. A specialist sets the right rate for your weight and health.'], Q_EST, Q_WHO, Q_BOOK], care: 1 },

    /* 8. macros */
    { id: 'macros', cat: 'food', icon: 'pie', t: ['توزيع الماكروز', 'Macro split'], d: ['البروتين والكربوهيدرات والدهون بالغرام حسب هدفك.', 'Protein, carbs and fat in grams for your goal.'], kw: ['بروتين كارب دهون', 'protein carbs fat'],
      inputs: [{ k: 'kc', type: 'num', req: 1, min: 1000, max: 6000, int: 1, l: ['السعرات اليومية', 'Daily calories'] }, { k: 'mg', type: 'ch', req: 1, cols: 3, l: ['الهدف', 'Goal'], o: [['lose', 'خسارة الوزن', 'Lose weight'], ['keep', 'ثبات الوزن', 'Keep weight'], ['gain', 'زيادة الوزن', 'Gain weight']] },
        { k: 'ml', type: 'ch', req: 0, cols: 3, l: ['عدد الوجبات', 'Meals a day'], o: [['3', '3', '3'], ['4', '4', '4'], ['5', '5', '5']], def: '3' }],
      calc: function (v) { var s = MSPL[v.mg]; return { kc: v.kc, g: v.mg, s: s, p: v.kc * s[0] / 100 / 4, c: v.kc * s[1] / 100 / 4, f: v.kc * s[2] / 100 / 9, ml: +(v.ml || 3) }; },
      out: function (r) { var ar = isAr(), lab = ar ? ['بروتين', 'كربوهيدرات', 'دهون'] : ['Protein', 'Carbs', 'Fat'], g = [r.p, r.c, r.f];
        return '<p class="hx2-rl">' + esc(ar ? 'توزيعك اليومي من ' : 'Your daily split of ') + nb(r.kc, 0) + ' ' + esc(uu('kcal')) + '</p>' +
          '<div class="hxc-mbar" aria-hidden="true">' + r.s.map(function (p, i) { return '<i data-m="' + i + '" style="flex-grow:' + p + '"></i>'; }).join('') + '</div>' +
          '<div class="hxc-f4 hxc-f3">' + lab.map(function (l, i) { return '<div><small><i class="hxc-dot" data-m="' + i + '"></i>' + esc(l) + ' · ' + nb(r.s[i]) + '%</small><b>' + nu(Math.round(g[i]), 0, uu('g')) + '</b></div>'; }).join('') + '</div>' +
          oRow(ar ? 'في كل وجبة (' + r.ml + ' وجبات)' : 'Per meal (' + r.ml + ' meals)', g.map(function (x, i) { return nb(Math.round(x / r.ml)) + ' ' + esc(uu('g')) + ' ' + esc(lab[i]); }).join(isAr() ? '، ' : ', ')); },
      how: ['نوزّع السعرات بنسب شائعة: لخسارة الوزن 30% بروتين و40% كربوهيدرات و30% دهون، ولثبات الوزن 25% و50% و25%، ولزيادة الوزن 25% و55% و20%. كل غرام بروتين أو كربوهيدرات فيه 4 سعرات، وكل غرام دهون فيه 9 سعرات.', 'Calories are split with common ratios: to lose weight 30% protein, 40% carbs, 30% fat; to keep 25/50/25; to gain 25/55/20. Protein and carbs give 4 kcal per gram, fat gives 9 kcal per gram.'],
      tables: function (r) { var ar = isAr(), ks = ['lose', 'keep', 'gain'], gl = ar ? ['خسارة الوزن', 'ثبات الوزن', 'زيادة الوزن'] : ['Lose weight', 'Keep weight', 'Gain weight'];
        return tbl(ar ? 'النسب حسب الهدف' : 'Ratios by goal', ar ? ['الهدف', 'بروتين', 'كربوهيدرات', 'دهون'] : ['Goal', 'Protein', 'Carbs', 'Fat'], ks.map(function (k, i) { var s = MSPL[k]; return [esc(gl[i]), nb(s[0]) + '%', nb(s[1]) + '%', nb(s[2]) + '%']; }), r ? ks.indexOf(r.g) : -1); },
      faq: [['لا أعرف سعراتي اليومية، ماذا أفعل؟', 'I do not know my daily calories. What now?', 'استخدم حاسبة «السعرات اليومية حسب الهدف» أولًا، ومنها زر ينقل الرقم إلى هذه الحاسبة مباشرة.', 'Use the Daily calories by goal calculator first; its link carries the number straight into this one.'],
        ['هل هذه النسب ثابتة للجميع؟', 'Are these ratios the same for everyone?', 'هي نقطة بداية شائعة، ويعدلها أخصائي التغذية حسب نشاطك وتفضيلاتك وحالتك.', 'They are a common starting point; a nutritionist adjusts them to your activity, preferences and health.'], Q_EST, Q_BOOK, Q_DATA] },

    /* 9. protein */
    { id: 'protein', cat: 'food', icon: 'egg', t: ['احتياج البروتين', 'Protein need'], d: ['كم غرامًا من البروتين تحتاج يوميًا حسب وزنك ونشاطك.', 'How many grams of protein a day for your weight and activity.'], kw: ['بروتين يومي', 'protein grams'],
      inputs: [IN.w, { k: 'pl', type: 'ch', req: 1, cols: 4, l: ['نشاطك أو هدفك', 'Activity or goal'], o: [['low', 'نشاط قليل', 'Little activity'], ['reg', 'رياضة منتظمة', 'Regular exercise'], ['str', 'تمارين مقاومة', 'Strength training'], ['loss', 'خسارة الوزن', 'Weight loss']] }],
      calc: function (v) { var p = PROT[v.pl]; return { lo: p[0] * v.w, hi: p[1] * v.w, p: p }; },
      out: function (r) { var ar = isAr();
        return oBig(ar ? 'احتياجك اليومي من البروتين' : 'Your daily protein need', rng(Math.round(r.lo), Math.round(r.hi)), uu('gD')) +
          oRow(ar ? 'لكل كيلوغرام من وزنك' : 'Per kilogram of body weight', rng(fmt(r.p[0], 1), fmt(r.p[1], 1)) + ' ' + esc(uu('g'))) +
          oRow(ar ? 'في كل وجبة (3 وجبات)' : 'Per meal (3 meals)', rng(Math.round(r.lo / 3), Math.round(r.hi / 3)) + ' ' + esc(uu('g'))) +
          oRow(ar ? 'في كل وجبة (4 وجبات)' : 'Per meal (4 meals)', rng(Math.round(r.lo / 4), Math.round(r.hi / 4)) + ' ' + esc(uu('g'))); },
      how: ['الوزن بالكيلوغرام مضروبًا في نطاق شائع لكل مستوى: نشاط قليل من 0.8 إلى 1.0 غ، رياضة منتظمة من 1.2 إلى 1.6 غ، تمارين مقاومة من 1.6 إلى 2.2 غ، خسارة الوزن من 1.6 إلى 2.0 غ لكل كيلوغرام.', 'Body weight in kg times a common range per level: little activity 0.8 to 1.0 g, regular exercise 1.2 to 1.6 g, strength training 1.6 to 2.2 g, weight loss 1.6 to 2.0 g per kg.'],
      info: [['مصادر البروتين', 'Protein sources', 'من المصادر الشائعة: الدجاج والسمك والبيض واللبن والزبادي والبقوليات. توزيع البروتين على الوجبات أسهل من أخذه دفعة واحدة.', 'Common sources: chicken, fish, eggs, milk, yoghurt and pulses. Spreading protein across meals is easier than one large serving.']],
      faq: [['هل الكمية الأعلى أفضل دائمًا؟', 'Is more always better?', 'لا، النطاق المعروض كافٍ لأغلب البالغين، والزيادة الكبيرة لا تعني فائدة أكبر.', 'No. The range shown covers most adults; much more does not mean more benefit.'],
        ['من يحتاج تقييمًا خاصًا؟', 'Who needs a special assessment?', 'من لديه حالة صحية في الكلى أو حالة مزمنة، والحوامل والمرضعات، يحددون احتياجهم مع المختص.', 'People with a kidney or long-term condition, and pregnant or breastfeeding women, should set their need with a specialist.'], Q_EST, Q_BOOK, Q_DATA] },

    /* 10. total daily energy expenditure */
    { id: 'tdee', cat: 'move', icon: 'pulse', t: ['إجمالي الحرق اليومي TDEE', 'Total daily burn (TDEE)'], d: ['مجموع ما يحرقه جسمك في اليوم مع نشاطك.', 'Everything your body burns in a day with your activity.'], kw: ['الحرق اليومي سعرات الثبات', 'maintenance calories'],
      inputs: [IN.sex, IN.age, IN.h, IN.w, IN.act],
      calc: function (v) { var b = mifflin(v); return { b: b, a: +v.act, t: b * ACTF[+v.act] }; },
      out: function (r) { var ar = isAr();
        return oBig(ar ? 'إجمالي الحرق اليومي التقديري' : 'Estimated total daily burn', nb(Math.round(r.t), 0), uu('kcalD')) +
          oRow(ar ? 'معدل الأيض الأساسي' : 'Basal metabolic rate', nu(Math.round(r.b), 0, uu('kcal'))) +
          oRow(ar ? 'معامل النشاط' : 'Activity factor', nb(ACTF[r.a], 3)) +
          oRow(ar ? 'حرق النشاط والحركة' : 'Activity and movement', nu(Math.round(r.t - r.b), 0, uu('kcal'))) +
          '<button type="button" class="hx2-lnk" data-use="kcal">' + esc(ar ? 'احسب سعراتك حسب هدفك' : 'Work out calories for your goal') + '</button>'; },
      how: ['يُحسب معدل الأيض الأساسي بمعادلة Mifflin St Jeor، ثم يُضرب في معامل النشاط: 1.2 للنشاط القليل، 1.375 للخفيف، 1.55 للمتوسط، 1.725 للعالي، 1.9 للعالي جدًا.', 'BMR from Mifflin St Jeor is multiplied by an activity factor: 1.2 little, 1.375 light, 1.55 moderate, 1.725 high, 1.9 very high.'],
      tables: function (r) { var ar = isAr(); return tbl(ar ? 'الحرق حسب مستوى النشاط' : 'Burn by activity level', ar ? ['المستوى', 'المعامل', 'السعرات'] : ['Level', 'Factor', 'Calories'],
        ACTO.map(function (o, i) { return [esc(tr([o[1], o[2]])) + '<small class="hxc-td">' + esc(tr([o[3], o[4]])) + '</small>', nb(ACTF[i], 3), r ? nu(Math.round(r.b * ACTF[i]), 0, uu('kcal')) : '<span aria-hidden="true">·</span>']; }), r ? r.a : -1, r ? '' : (ar ? 'احسب لتظهر سعراتك لكل مستوى.' : 'Calculate to see your calories for each level.')); },
      faq: [['أي مستوى نشاط أختار؟', 'Which activity level do I pick?', 'اختر المستوى الأقرب لأسبوعك المعتاد، وإذا ترددت بين مستويين فاختر الأقل.', 'Choose the level closest to a usual week; if you are between two, choose the lower.'], Q_EST, Q_WHO, Q_BOOK, Q_DATA], care: 1 },

    /* 11. calories burned by activity (MET) */
    { id: 'burn', cat: 'move', icon: 'run', t: ['السعرات المحروقة حسب النشاط', 'Calories burned by activity'], d: ['ما يحرقه النشاط حسب وزنك ومدته.', 'What an activity burns for your weight and its length.'], kw: ['رياضة مشي جري سباحة', 'exercise met walking'],
      inputs: [IN.w, { k: 'met', type: 'ch', req: 1, cols: 6, l: ['النشاط', 'Activity'], o: METS.map(function (m, i) { return [String(i), m[0], m[1]]; }) }, { k: 'min', type: 'num', req: 1, min: 1, max: 600, int: 1, l: ['المدة (دقيقة)', 'Duration (minutes)'] }],
      calc: function (v) { var m = METS[+v.met]; return { m: m, i: +v.met, w: v.w, min: v.min, k: metKcal(m[2], v.w, v.min) }; },
      out: function (r) { var ar = isAr();
        return oBig((ar ? 'السعرات المحروقة · ' : 'Calories burned · ') + tr(r.m), nb(Math.round(r.k), 0), uu('kcal')) +
          oRow(ar ? 'المكافئ الأيضي للنشاط MET' : 'Activity MET value', nb(r.m[2], 1)) +
          oRow(ar ? 'في كل 10 دقائق' : 'Per 10 minutes', nu(Math.round(metKcal(r.m[2], r.w, 10)), 0, uu('kcal'))) +
          oNote(ar ? 'الرقم يشمل حرق الجسم في الراحة خلال المدة نفسها.' : 'The figure includes what your body burns at rest over the same time.'); },
      how: ['السعرات تساوي المكافئ الأيضي للنشاط (MET) × 3.5 × الوزن بالكيلوغرام مقسومًا على 200، ثم مضروبًا في عدد الدقائق. قيم MET من الدليل المرجعي للأنشطة البدنية (Compendium 2011).', 'Calories = activity MET × 3.5 × weight in kg ÷ 200 × minutes. MET values come from the Compendium of Physical Activities (2011).'],
      tables: function (r) { var ar = isAr(), w = r ? r.w : 70, mn = r ? r.min : 30;
        return tbl(ar ? 'مقارنة الأنشطة' : 'Compare activities', ar ? ['النشاط', 'MET', 'السعرات'] : ['Activity', 'MET', 'Calories'], METS.map(function (m) { return [esc(tr(m)), nb(m[2], 1), nu(Math.round(metKcal(m[2], w, mn)), 0, uu('kcal'))]; }), r ? r.i : -1,
          ar ? 'لوزن ' + fmt(w) + ' كغ ومدة ' + fmt(mn, 0) + ' دقيقة.' : 'For ' + fmt(w) + ' kg over ' + fmt(mn, 0) + ' minutes.'); },
      faq: [['لماذا تختلف أرقام الساعات الذكية؟', 'Why do smartwatch numbers differ?', 'الساعات تستخدم نبض القلب وحساسات الحركة، أما هذه الحاسبة فتستخدم متوسطات منشورة لكل نشاط، فالفرق متوقع.', 'Watches use heart rate and motion sensors; this calculator uses published averages per activity, so differences are expected.'], Q_KCAL, Q_EST, Q_DATA] },

    /* 12. calories burned by steps */
    { id: 'steps', cat: 'move', icon: 'steps', t: ['السعرات المحروقة بالخطوات', 'Calories burned by steps'], d: ['المسافة والسعرات من عدد خطواتك اليومية.', 'Distance and calories from your daily steps.'], kw: ['خطوات مشي عداد', 'steps walking pedometer'],
      inputs: [{ k: 'st', type: 'num', req: 1, min: 100, max: 100000, int: 1, l: ['عدد الخطوات', 'Steps'] }, IN.w, { k: 'pc', type: 'ch', req: 1, cols: 3, l: ['سرعة المشي', 'Walking pace'], o: [['s', 'هادئ', 'Easy'], ['n', 'معتاد', 'Normal'], ['b', 'سريع', 'Brisk']], def: 'n' }, { k: 'h', type: 'height', req: 0 }],
      calc: function (v) { var sl = isFinite(v.h) ? v.h * 0.415 / 100 : 0.76, km = v.st * sl / 1000, p = PACE[v.pc], min = km / p[0] * 60; return { km: km, min: min, k: metKcal(p[1], v.w, min), sl: sl, st: v.st, w: v.w, pc: v.pc }; },
      out: function (r) { var ar = isAr();
        return oBig(ar ? 'السعرات المحروقة التقديرية' : 'Estimated calories burned', nb(Math.round(r.k), 0), uu('kcal')) +
          oRow(ar ? 'المسافة' : 'Distance', nu(r.km, 2, uu('km'))) + oRow(ar ? 'الوقت التقريبي' : 'Approximate time', nu(Math.round(r.min), 0, uu('min'))) +
          oRow(ar ? 'طول الخطوة المستخدم' : 'Step length used', nu(r.sl * 100, 0, uu('cm'))); },
      how: ['طول الخطوة 41.5% من الطول (أو 76 سم إذا لم يُدخل الطول)، والمسافة تساوي الخطوات × طول الخطوة. الوقت يُحسب من سرعة المشي (3.2 أو 4.8 أو 6.4 كم في الساعة)، والسعرات بقيمة MET للمشي (2.8 أو 3.5 أو 5.0) × 3.5 × الوزن مقسومًا على 200 × الدقائق.', 'Step length is 41.5% of height (76 cm if no height). Distance = steps × step length. Time comes from the pace (3.2, 4.8 or 6.4 km/h) and calories from the walking MET (2.8, 3.5 or 5.0) × 3.5 × weight ÷ 200 × minutes.'],
      tables: function (r) { var ar = isAr(), w = r ? r.w : 70, pc = r ? r.pc : 'n', sl = r ? r.sl : 0.76, L = [2000, 4000, 6000, 8000, 10000, 12000, 15000];
        return tbl(ar ? 'السعرات حسب عدد الخطوات' : 'Calories by step count', ar ? ['الخطوات', 'المسافة', 'السعرات'] : ['Steps', 'Distance', 'Calories'], L.map(function (s) { var km = s * sl / 1000, min = km / PACE[pc][0] * 60; return [nb(s, 0), nu(km, 1, uu('km')), nu(Math.round(metKcal(PACE[pc][1], w, min)), 0, uu('kcal'))]; }),
          r ? nearest(L, r.st) : -1, ar ? 'لوزن ' + fmt(w) + ' كغ.' : 'For ' + fmt(w) + ' kg.'); },
      faq: [['هل 10000 خطوة رقم ضروري؟', 'Do I need 10,000 steps?', 'هو هدف شائع وسهل التذكر، وأي زيادة تدريجية في خطواتك اليومية خطوة جيدة.', 'It is a popular, easy target; any gradual rise in your daily steps is a good step.'], Q_EST, Q_KCAL, Q_DATA] },

    /* 13. water */
    { id: 'water', cat: 'health', icon: 'drop', t: ['احتياج الماء', 'Water need'], d: ['كمية الماء اليومية التقريبية حسب وزنك ونشاطك.', 'An approximate daily water amount for your weight and activity.'], kw: ['ماء شرب سوائل', 'hydration'],
      inputs: [IN.w, { k: 'ex', type: 'num', req: 0, min: 0, max: 600, int: 1, l: ['دقائق الرياضة اليومية', 'Daily exercise minutes'] }, { k: 'cl', type: 'ch', req: 0, cols: 2, l: ['الجو', 'Weather'], o: [['n', 'معتدل', 'Mild'], ['h', 'حار', 'Hot']], def: 'n' }],
      calc: function (v) { var ex = isFinite(v.ex) ? v.ex : 0, add = ex / 30 * 0.35 + (v.cl === 'h' ? 0.5 : 0); return { l1: v.w * 0.03 + add, l2: v.w * 0.035 + add, ex: ex, hot: v.cl === 'h' }; },
      out: function (r) { var ar = isAr();
        return oBig(ar ? 'احتياج الماء التقديري' : 'Estimated water need', rng(fmt(r.l1, 1), fmt(r.l2, 1)), uu('l')) +
          oRow(ar ? 'أكواب تقريبًا (250 مل)' : 'Cups approx. (250 ml)', rng(Math.round(r.l1 / 0.25), Math.round(r.l2 / 0.25))) +
          (r.ex ? oRow(ar ? 'إضافة الرياضة' : 'Added for exercise', nu(Math.round(r.ex / 30 * 350), 0, uu('ml'))) : '') +
          (r.hot ? oRow(ar ? 'إضافة الجو الحار' : 'Added for hot weather', nu(500, 0, uu('ml'))) : '') +
          oNote(ar ? 'يدخل في الاحتياج ما تشربه من سوائل وما في الطعام من ماء.' : 'Your need includes other drinks and the water in food.'); },
      how: ['من 30 إلى 35 مل لكل كيلوغرام من الوزن، مع نحو 350 مل لكل 30 دقيقة من الرياضة، و500 مل إضافية في الجو الحار.', '30 to 35 ml per kilogram of body weight, plus about 350 ml for every 30 minutes of exercise and 500 ml more in hot weather.'],
      faq: [['هل الشاي والقهوة من الماء؟', 'Do tea and coffee count?', 'تدخل ضمن السوائل، لكن الماء يبقى الخيار الأساسي.', 'They count as fluids, but water stays the main choice.'],
        ['كيف أعرف أني أشرب كفاية؟', 'How do I know I drink enough?', 'من العلامات البسيطة لون البول الفاتح وعدم الشعور بالعطش أغلب اليوم.', 'Simple signs are pale urine and not feeling thirsty most of the day.'], Q_WHO, Q_EST, Q_DATA] },

    /* 14. waist to height ratio */
    { id: 'whtr', cat: 'health', icon: 'ruler', t: ['نسبة الخصر إلى الطول', 'Waist to height ratio'], d: ['هل محيط خصرك أقل من نصف طولك؟', 'Is your waist less than half your height?'], kw: ['محيط الخصر', 'whtr waist'],
      inputs: [IN.wa, IN.h],
      calc: function (v) { var q = v.wa / v.h; return { q: q, c: whtrCat(q), t: v.h / 2, wa: v.wa }; },
      out: function (r) { var ar = isAr(), c = WHTRC[r.c];
        return oBig(ar ? 'نسبة الخصر إلى الطول' : 'Waist to height ratio', nb(r.q, 2), '', oChip(tr(c), c[2])) +
          oRow(ar ? 'محيط الخصر الموصى به لطولك' : 'Recommended waist for your height', (ar ? 'أقل من ' : 'under ') + nu(r.t, 1, uu('cm'))) +
          (r.wa > r.t ? oRow(ar ? 'الفرق عن الحد الموصى به' : 'Above the recommended limit by', nu(r.wa - r.t, 1, uu('cm'))) : ''); },
      how: ['محيط الخصر مقسومًا على الطول بالوحدة نفسها. القاعدة المرجعية: أبقِ محيط خصرك أقل من نصف طولك، أي نسبة أقل من 0.5.', 'Waist divided by height in the same unit. The reference rule: keep your waist under half your height, a ratio below 0.5.'],
      tables: function (r) { var ar = isAr(), lab = ['< 0.40', '0.40 – 0.49', '0.50', '0.51 – 0.59', '≥ 0.60'], la = ['أقل من ' + nb('0.40'), rng('0.40', '0.49'), nb('0.50'), rng('0.51', '0.59'), nb('0.60') + ' فأكثر'];
        return tbl(ar ? 'تفسير النسبة للبالغين' : 'Reading the ratio for adults', ar ? ['النسبة', 'التصنيف'] : ['Ratio', 'Category'], WHTRC.map(function (c, i) { return [ar ? la[i] : '<bdi dir="ltr">' + lab[i] + '</bdi>', esc(tr(c))]; }), r ? r.c : -1); },
      info: [['كيف تقيس الخصر؟', 'How to measure your waist', 'قف مستقيمًا وضع الشريط في منتصف المسافة بين أسفل الأضلاع وأعلى عظمة الحوض، ثم خذ القراءة بعد زفير هادئ دون شد الشريط.', 'Stand straight and place the tape midway between your lowest rib and the top of your hip bone. Read it after a gentle breath out without pulling tight.']],
      faq: [['لماذا نسبة الخصر إلى الطول؟', 'Why waist to height?', 'لأنها تعطي فكرة عن الدهون حول البطن وتراعي الطول، وتكمل مؤشر كتلة الجسم.', 'It gives an idea of fat around the middle, takes height into account and adds to BMI.'], Q_EST, Q_WHO, Q_DATA], care: 1 },

    /* 15. waist to hip ratio */
    { id: 'whr', cat: 'health', icon: 'waist', t: ['نسبة الخصر إلى الورك', 'Waist to hip ratio'], d: ['مقارنة محيط الخصر بمحيط الورك.', 'Compare your waist with your hips.'], kw: ['الورك الخصر', 'whr hip'],
      inputs: [IN.sex, IN.wa, IN.hp],
      calc: function (v) { var q = v.wa / v.hp, cut = v.sex === 'm' ? 0.9 : 0.85; return { q: q, cut: cut, ok: q < cut, sex: v.sex }; },
      out: function (r) { var ar = isAr();
        return oBig(ar ? 'نسبة الخصر إلى الورك' : 'Waist to hip ratio', nb(r.q, 2), '', oChip(r.ok ? (ar ? 'ضمن الموصى به' : 'Within the recommended range') : (ar ? 'أعلى من الموصى به' : 'Above the recommended range'), r.ok ? 'ok' : 'hi')) +
          oRow(ar ? 'الحد المرجعي' : 'Reference cut-off', (ar ? 'أقل من ' : 'under ') + nb(r.cut, 2)); },
      how: ['محيط الخصر مقسومًا على محيط الورك. حسب منظمة الصحة العالمية تكون النسبة ضمن الموصى به إذا كانت أقل من 0.90 للرجال وأقل من 0.85 للنساء.', 'Waist divided by hip. By WHO guidance the ratio is within the recommended range when it is under 0.90 for men and under 0.85 for women.'],
      tables: function (r) { var ar = isAr();
        return tbl(ar ? 'الحدود المرجعية' : 'Reference cut-offs', ar ? ['', 'ضمن الموصى به', 'أعلى من الموصى به'] : ['', 'Within range', 'Above range'],
          [[esc(ar ? 'الرجال' : 'Men'), (ar ? 'أقل من ' : 'under ') + nb('0.90'), nb('0.90') + (ar ? ' فأكثر' : '+')], [esc(ar ? 'النساء' : 'Women'), (ar ? 'أقل من ' : 'under ') + nb('0.85'), nb('0.85') + (ar ? ' فأكثر' : '+')]], r ? (r.sex === 'm' ? 0 : 1) : -1, ar ? 'المصدر: منظمة الصحة العالمية.' : 'Source: World Health Organization.'); },
      info: [['كيف تقيس الورك؟', 'How to measure your hips', 'ضع الشريط حول أعرض جزء من الأرداف وقدماك متلاصقتان، واحرص على أن يكون الشريط أفقيًا.', 'Wrap the tape around the widest part of your buttocks with feet together, keeping it level.']],
      faq: [['ما الفرق بينها وبين نسبة الخصر إلى الطول؟', 'How is it different from waist to height?', 'كلاهما يقيس توزيع الدهون حول البطن، ونسبة الخصر إلى الطول أبسط لأنها لا تحتاج قياس الورك.', 'Both look at fat around the middle; waist to height is simpler because it needs no hip measurement.'], Q_EST, Q_WHO, Q_DATA], care: 1 },

    /* ================= أدوات العيادة (clinic tools, owner approved 12 Dec). Ranges are approximate and always say the specialist decides. ================= */
    /* 16. Fitzpatrick skin type before laser */
    { id: 'skintype', cat: 'clinic', icon: 'sun', svc: 'laser', t: ['نوع البشرة قبل الليزر', 'Skin type before laser'], d: ['اختبار فيتزباتريك من النوع الأول إلى السادس.', 'The Fitzpatrick test, from type I to type VI.'], kw: ['فيتزباتريك الليزر الشمس البشرة', 'fitzpatrick laser sun skin phototype'],
      inputs: FZQ.map(function (q, i) { return { k: 'fq' + i, type: 'ch', req: 1, cols: 5, mc: 2, l: [q[0], (i + 1) + '. ' + q[1]], o: q[2].map(function (o, j) { return [String(j), o[0], o[1]]; }) }; }),
      calc: function (v) { var s = 0; for (var i = 0; i < FZQ.length; i++) s += +v['fq' + i] || 0; return { s: s, t: fzType(s) }; },
      out: function (r) { var ar = isAr(), t = FZT[r.t];
        return oBig(ar ? 'نوع بشرتك حسب مقياس فيتزباتريك' : 'Your Fitzpatrick skin type', nb(ROM[r.t]), '', oChip(tr(t), 'ok')) +
          oRow(ar ? 'مجموع النقاط' : 'Total score', nb(r.s, 0) + ' / ' + nb(40)) +
          oNote(r.t >= 3 ? (ar ? 'البشرة الأغمق تحتاج عادةً أجهزة بطول موجي أطول مثل Nd:YAG، والأخصائي يحدد الجهاز والإعدادات بعد الفحص.' : 'Darker skin usually needs longer wavelength devices such as Nd:YAG. The specialist chooses the device and settings after examining you.')
            : (ar ? 'تُستخدم للبشرة الفاتحة عادةً أجهزة مثل الألكسندرايت أو الدايود، والأخصائي يحدد الجهاز والإعدادات بعد الفحص.' : 'Lighter skin is usually treated with devices such as alexandrite or diode. The specialist chooses the device and settings after examining you.')) +
          '<button type="button" class="hx2-lnk" data-use="lasersess" data-set="fz=' + (r.t + 1) + '">' + esc(ar ? 'خطّط جلسات الليزر بنوع بشرتك' : 'Plan your laser sessions with this skin type') + '</button>'; },
      how: ['مجموع نقاط عشرة أسئلة من استبيان Fitzpatrick (1988)، لكل سؤال من 0 إلى 4 نقاط. من 0 إلى 6 النوع الأول، ومن 7 إلى 13 الثاني، ومن 14 إلى 20 الثالث، ومن 21 إلى 27 الرابع، ومن 28 إلى 34 الخامس، ومن 35 فأكثر السادس.', 'The total of ten questions from the Fitzpatrick questionnaire (1988), 0 to 4 points each. 0 to 6 is type I, 7 to 13 type II, 14 to 20 type III, 21 to 27 type IV, 28 to 34 type V, and 35 or more type VI.'],
      tables: function (r) { var ar = isAr(), B = [[0, 6], [7, 13], [14, 20], [21, 27], [28, 34], [35, 40]];
        return tbl(ar ? 'أنواع البشرة حسب فيتزباتريك' : 'Fitzpatrick skin types', ar ? ['النوع', 'الوصف', 'النقاط'] : ['Type', 'Description', 'Score'],
          FZT.map(function (t, i) { return [nb(ROM[i]), esc(tr(t)), rng(B[i][0], B[i][1])]; }), r ? r.t : -1, ar ? 'المصدر: Fitzpatrick TB, 1988.' : 'Source: Fitzpatrick TB, 1988.'); },
      info: [['لماذا نسأل عن نوع البشرة؟', 'Why ask about skin type?', 'يعتمد الليزر على الصبغة في الشعر والبشرة، لذلك يساعد نوع البشرة الأخصائي على اختيار الجهاز والإعدادات المناسبة لك.', 'Laser works with the pigment in hair and skin, so your skin type helps the specialist choose the right device and settings for you.']],
      faq: [['هل يتغير نوع البشرة مع التسمّر؟', 'Does a tan change my skin type?', 'نوع البشرة ثابت تقريبًا، لكن التسمّر الحديث يؤثر على إعدادات الجلسة، لذلك أخبر الأخصائي بأي تعرّض حديث للشمس.', 'Your skin type stays about the same, but a recent tan affects the session settings, so tell the specialist about any recent sun.'],
        ['هل تغني النتيجة عن الفحص؟', 'Does the result replace an examination?', 'لا، النتيجة للتوعية فقط، والأخصائي يحدد نوع بشرتك بالفحص قبل أول جلسة.', 'No, it is for awareness only. The specialist confirms your skin type before the first session.'], Q_BOOK, Q_DATA] },

    /* 17. laser sessions and interval by area, with a calendar */
    { id: 'lasersess', cat: 'clinic', icon: 'spark', svc: 'laser', t: ['جلسات الليزر والفاصل بينها', 'Laser sessions and interval'], d: ['مدى تقريبي لعدد الجلسات وتقويم بتواريخها حسب المنطقة.', 'An approximate number of sessions and a calendar by area.'], kw: ['الليزر تقويم جلسات المنطقة', 'laser hair sessions calendar'],
      inputs: [{ k: 'la', type: 'ch', req: 1, cols: 4, l: ['المنطقة', 'Area'], o: LZA.map(function (a) { return [a[0], a[1], a[2]]; }) },
        { k: 'hc', type: 'ch', req: 1, cols: 5, mc: 2, l: ['لون الشعر', 'Hair colour'], o: [['bk', 'أسود', 'Black'], ['db', 'بني داكن', 'Dark brown'], ['lb', 'بني فاتح', 'Light brown'], ['bl', 'أشقر أو أحمر', 'Blond or red'], ['gw', 'رمادي أو أبيض', 'Grey or white']] },
        { k: 'fz', type: 'ch', req: 0, cols: 6, mc: 3, l: ['نوع البشرة', 'Skin type'], o: ROM.map(function (x, i) { return [String(i + 1), x, x]; }) },
        { k: 'd1', type: 'date', req: 1, min: -365, max: 365, l: ['تاريخ أول جلسة', 'First session date'] }],
      calc: function (v) { var a = LZA.filter(function (x) { return x[0] === v.la; })[0]; return { a: a, lo: a[3], hi: a[4], n: [6, 8], d1: v.d1, hc: v.hc, fz: +v.fz || 0 }; },
      out: function (r) { var ar = isAr(), wk = cw(r.hi, WKS), last = [addW(r.d1, 5 * r.lo), addW(r.d1, 7 * r.hi)];
        return oBig(ar ? 'عدد الجلسات التقريبي' : 'Approximate number of sessions', rng(r.n[0], r.n[1]), ar ? 'جلسات' : 'sessions', oChip(tr([r.a[1], r.a[2]]), 'ok')) +
          oRow(ar ? 'الفاصل بين الجلسات' : 'Time between sessions', rng(r.lo, r.hi) + ' ' + esc(wk)) +
          oRow(ar ? 'آخر جلسة تقريبًا' : 'Last session around', esc(fdate(last[0])) + (ar ? ' إلى ' : ' to ') + esc(fdate(last[1]))) +
          (r.hc === 'bl' || r.hc === 'gw' ? oNote(ar ? 'الليزر يعتمد على صبغة الشعر، والشعر الفاتح أو الأبيض قد لا يستجيب بالدرجة نفسها، ويوضح لك الأخصائي الخيارات في الاستشارة.' : 'Laser relies on hair pigment, so light or white hair may not respond in the same way. The specialist explains your options at the consultation.') : '') +
          (r.fz >= 5 ? oNote(ar ? 'للبشرة الأغمق يختار الأخصائي جهازًا وإعدادات تناسبها.' : 'For darker skin the specialist chooses a suitable device and settings.') : '') +
          oNote(ar ? 'العدد والفاصل تقريبيان، ويحددهما الأخصائي بعد الفحص.' : 'The number and interval are approximate; the specialist sets them after examining you.') +
          '<button type="button" class="hx2-lnk" data-use="remind" data-set="rs=lz">' + esc(ar ? 'تذكير بالجلسة الجاية' : 'Remind me of the next session') + '</button>'; },
      how: ['الجلسات من 6 إلى 8 تقريبًا لأن الشعر ينمو على مراحل، والليزر يستهدف الشعر في مرحلة النمو. الفاصل التقريبي: الوجه من 4 إلى 6 أسابيع، والجسم من 6 إلى 8، والساقان من 8 إلى 12. التواريخ تُحسب من تاريخ أول جلسة.', 'About 6 to 8 sessions, because hair grows in phases and laser targets hair in the growth phase. Approximate interval: face 4 to 6 weeks, body 6 to 8, legs 8 to 12. Dates are counted from your first session.'],
      tables: function (r) { var ar = isAr(), t = '';
        if (r) { var rows = []; for (var n = 0; n < 8; n++) rows.push([nb(n + 1, 0), n ? esc(fdate(addW(r.d1, n * r.lo))) + (ar ? ' إلى ' : ' to ') + esc(fdate(addW(r.d1, n * r.hi))) : esc(fdate(r.d1))]);
          t = tbl(ar ? 'تقويم الجلسات التقريبي' : 'Approximate session calendar', ar ? ['الجلسة', 'التاريخ التقريبي'] : ['Session', 'Approximate date'], rows, -1, ar ? 'الجلستان السابعة والثامنة حسب تقييم الأخصائي.' : 'Sessions 7 and 8 depend on the specialist\'s review.'); }
        return t + tbl(ar ? 'الفاصل التقريبي حسب المنطقة' : 'Approximate interval by area', ar ? ['المنطقة', 'الفاصل'] : ['Area', 'Interval'], LZA.map(function (a) { return [esc(tr([a[1], a[2]])), rng(a[3], a[4]) + ' ' + esc(cw(a[4], WKS))]; }), r ? LZA.indexOf(r.a) : -1); },
      faq: [['ماذا أتوقع بعد الجلسات؟', 'What should I expect after the sessions?', 'يقل الشعر تدريجيًا مع الجلسات، والنتيجة تختلف من شخص لآخر، ويشرح لك الأخصائي ما تتوقعه في حالتك.', 'Hair becomes less over the sessions. Results vary from person to person, and the specialist explains what to expect in your case.'],
        ['لماذا الفاصل بين الجلسات؟', 'Why the gap between sessions?', 'لأن الشعر ينمو على مراحل، والفاصل يسمح باستهداف الشعر في مرحلة النمو.', 'Hair grows in phases, and the gap lets each session reach hair in its growth phase.'], Q_BOOK, Q_DATA] },

    /* 18. which service suits me (1 to 3 services from window.REBODY.treatments) */
    { id: 'matchme', cat: 'clinic', icon: 'compass', svc: 'consult', t: ['أي خدمة تناسبني؟', 'Which service suits me?'], d: ['اقتراح مبدئي من خدماتنا حسب هدفك والمنطقة ووقت الراحة.', 'An initial suggestion from our services by goal, area and downtime.'], kw: ['خدمة اقتراح هدف', 'service match suggest'],
      inputs: [{ k: 'mg2', type: 'ch', req: 1, cols: 3, l: ['هدفك', 'Your goal'], o: [['tight', 'شد البشرة', 'Firmer skin'], ['sculpt', 'نحت القوام', 'Body contouring'], ['glow', 'نضارة البشرة', 'Skin glow'], ['lines', 'خطوط وملامح الوجه', 'Lines and contours'], ['hair', 'تساقط الشعر', 'Hair thinning'], ['unw', 'الشعر الزائد', 'Unwanted hair']] },
        { k: 'ma', type: 'ch', req: 1, cols: 3, l: ['المنطقة', 'Area'], o: [['face', 'الوجه والرقبة', 'Face and neck'], ['abd', 'البطن والخصر', 'Abdomen and waist'], ['arms', 'الذراعان', 'Arms'], ['legs', 'الفخذان والأرداف', 'Thighs and buttocks'], ['scalp', 'فروة الرأس', 'Scalp'], ['any', 'أكثر من منطقة', 'Several areas']] },
        { k: 'md', type: 'ch', req: 1, cols: 3, l: ['وقت الراحة المناسب لك', 'Downtime that suits you'], o: [['0', 'أعود ليومي مباشرة', 'Back to my day'], ['1', 'أيام قليلة', 'A few days'], ['2', 'فترة تعافٍ أطول', 'A longer recovery']] },
        { k: 'ms', type: 'ch', req: 1, cols: 2, l: ['نوع الخيار', 'Type of option'], o: [['no', 'دون جراحة', 'Non-surgical only'], ['ok', 'منفتح على الجراحة', 'Open to surgery']] }],
      calc: function (v) { return { list: matchSvc(v), ma: v.ma }; },
      out: function (r) { var ar = isAr();
        if (!r.list.length) return '<p class="hx2-rl">' + esc(ar ? 'اقتراحك' : 'Your suggestion') + '</p>' + oNote(ar ? 'لا يوجد اقتراح مباشر لهذه الاختيارات، احجز استشارتك ويقترح لك الأخصائي الخيار المناسب.' : 'There is no direct match for these choices. Book your consultation and the specialist will suggest a suitable option.');
        return '<p class="hx2-rl">' + esc(ar ? 'اقتراحات مبدئية لك' : 'Initial suggestions for you') + '</p><ul class="hxc-sug" role="list">' + r.list.map(function (s) {
          return '<li><div class="hxc-sgt"><b>' + esc(tname(s.id)) + '</b><small>' + esc(s.why) + '</small></div><div class="hxc-sga"><a class="hx2-lnk" href="#t-' + esc(s.id) + '">' + esc(ar ? 'تفاصيل الخدمة' : 'Service details') + '</a>' +
            '<button type="button" class="hx2-btn hx2-red" data-bsvc="' + esc(s.id) + '">' + esc(ar ? 'احجز استشارتها' : 'Book its consultation') + '</button></div></li>'; }).join('') + '</ul>' +
          oNote(ar ? 'اقتراح مبدئي، والقرار النهائي في الاستشارة بعد الفحص.' : 'An initial suggestion; the final decision is made at your consultation.'); },
      how: ['نطابق هدفك والمنطقة ووقت الراحة المناسب لك وتفضيلك للجراحة مع خدمات ريبودي، ونعرض أقرب ثلاث خدمات. هذا اقتراح مبدئي وليس تشخيصًا.', 'We match your goal, area, downtime and surgery preference with Rebody services and show the closest three. It is an initial suggestion, not a diagnosis.'],
      faq: [['هل الاقتراح نهائي؟', 'Is the suggestion final?', 'لا، هو نقطة بداية للنقاش، والأخصائي يحدد الخيار المناسب بعد الفحص.', 'No, it is a starting point. The specialist sets the right option after examining you.'], Q_BOOK, Q_DATA] },

    /* 19. hair loss stage (Norwood / Ludwig) with simple drawings, approximate grafts for men */
    { id: 'hairstage', cat: 'clinic', icon: 'hair', svc: 'prp', t: ['مرحلة تساقط الشعر', 'Hair loss stage'], d: ['مقياس Norwood للرجال وLudwig للنساء برسوم توضيحية.', 'The Norwood scale for men and Ludwig for women, with simple drawings.'], kw: ['تساقط الشعر نوروود لودفيغ بصيلات', 'hair loss norwood ludwig grafts'],
      inputs: [IN.sex,
        { k: 'nw', type: 'ch', req: 1, cols: 4, mc: 4, pic: function (x) { return hsvg('n', +x); }, l: ['اختر الرسم الأقرب لحالتك', 'Choose the drawing closest to you'], o: ROM.concat(['VII']).map(function (x, i) { return [String(i + 1), x, x]; }), show: function (v) { return v.sex === 'm'; } },
        { k: 'lw', type: 'ch', req: 1, cols: 3, mc: 3, pic: function (x) { return hsvg('l', +x); }, l: ['اختر الرسم الأقرب لحالتك', 'Choose the drawing closest to you'], o: [['1', 'I', 'I'], ['2', 'II', 'II'], ['3', 'III', 'III']], show: function (v) { return v.sex === 'f'; } },
        { k: 'hd', type: 'ch', req: 1, cols: 3, l: ['مدة التساقط', 'How long'], o: [['a', 'أقل من 6 أشهر', 'Under 6 months'], ['b', 'من 6 أشهر إلى سنة', '6 to 12 months'], ['c', 'أكثر من سنة', 'Over a year']] },
        { k: 'hf', type: 'ch', req: 0, cols: 3, l: ['تساقط في العائلة', 'Family history'], o: [['y', 'نعم', 'Yes'], ['n', 'لا', 'No'], ['u', 'لا أعرف', 'Not sure']] }],
      calc: function (v) { var m = v.sex === 'm', st = +(m ? v.nw : v.lw); return { m: m, st: st, hd: v.hd, gr: m ? NWG[st - 1] : null }; },
      out: function (r) { var ar = isAr(), d = (r.m ? NWD : LWD)[r.st - 1];
        return oBig(r.m ? (ar ? 'المرحلة الأقرب حسب مقياس Norwood' : 'Closest Norwood stage') : (ar ? 'المرحلة الأقرب حسب مقياس Ludwig' : 'Closest Ludwig stage'), nb(r.m ? (ROM.concat(['VII']))[r.st - 1] : ROM[r.st - 1]), '', oChip(tr(d), r.st === 1 && r.m ? 'ok' : 'mid')) +
          (r.m ? (r.gr ? oRow(ar ? 'عدد البصيلات التقريبي في المراجع' : 'Approximate grafts in published tables', rng(fmt(r.gr[0], 0), fmt(r.gr[1], 0)) + ' ' + esc(ar ? 'بصيلة' : 'grafts')) : '') : oRow(ar ? 'عدد البصيلات' : 'Number of grafts', esc(ar ? 'يحدده الأخصائي في الاستشارة' : 'Set by the specialist at the consultation'))) +
          (TRX('prp') ? oRow(ar ? 'خيار يُناقش في الاستشارة' : 'An option to discuss', esc(tname('prp'))) : '') +
          (r.m && r.gr ? oNote(ar ? 'رقم البصيلات تقريبي من جداول عامة، ويحدده الأخصائي بعد فحص فروة الرأس.' : 'The graft number is an approximate figure from general tables; the specialist sets it after examining your scalp.') : '') +
          (r.hd === 'a' ? oNote(ar ? 'التساقط الحديث قد يرتبط بأسباب مؤقتة، والفحص المبكر يساعد على معرفة السبب.' : 'Recent shedding can have temporary causes; an early check helps find the reason.') : '') +
          oNote(ar ? 'الأخصائي يحدد سبب التساقط بالفحص.' : 'The specialist finds the cause of hair loss by examining you.'); },
      how: ['تختار الرسم الأقرب لحالتك من مقياس Hamilton Norwood (من I إلى VII) للرجال أو Ludwig (من I إلى III) للنساء. عدد البصيلات للرجال مدى تقريبي من جداول عامة منشورة لكل مرحلة.', 'You choose the drawing closest to you on the Hamilton Norwood scale (I to VII) for men or the Ludwig scale (I to III) for women. Grafts for men are an approximate range from general published tables for each stage.'],
      tables: function (r) { var ar = isAr(), R7 = ROM.concat(['VII']);
        return tbl(ar ? 'مراحل Norwood للرجال' : 'Norwood stages for men', ar ? ['المرحلة', 'الوصف', 'البصيلات تقريبًا'] : ['Stage', 'Description', 'Grafts approx.'],
          NWD.map(function (d, i) { return [nb(R7[i]), esc(tr(d)), NWG[i] ? rng(fmt(NWG[i][0], 0), fmt(NWG[i][1], 0)) : '–']; }), r && r.m ? r.st - 1 : -1, ar ? 'أرقام تقريبية، ويحدد الأخصائي العدد بعد الفحص.' : 'Approximate figures; the specialist sets the number after examining you.'); },
      faq: [['هل يمكن معرفة سبب التساقط من الأداة؟', 'Can the tool find the cause?', 'لا، الأداة تبيّن المرحلة التقريبية فقط، والأخصائي يحدد السبب بالفحص.', 'No, it shows an approximate stage only. The specialist finds the cause by examining you.'], Q_BOOK, Q_DATA] },

    /* 20. readiness before contouring or surgery (awareness cards, never accepted / refused) */
    { id: 'surgready', cat: 'clinic', icon: 'shield', svc: 'consult', t: ['الجاهزية قبل النحت أو الجراحة', 'Readiness before contouring or surgery'], d: ['بطاقات توعية حسب مؤشر كتلة الجسم والتدخين وثبات الوزن.', 'Awareness cards by BMI, smoking and weight stability.'], kw: ['جراحة نحت تجهيز تعافي', 'surgery readiness recovery'],
      inputs: [{ k: 'rp', type: 'ch', req: 1, cols: 2, l: ['الإجراء', 'Procedure'], o: [['ns', 'نحت الجسم دون جراحة', 'Non-surgical contouring'], ['sg', 'جراحة تجميلية أو شفط', 'Cosmetic surgery or liposuction']] },
        { k: 'sm', type: 'ch', req: 1, cols: 3, l: ['التدخين', 'Smoking'], o: [['no', 'لا أدخن', 'I do not smoke'], ['qt', 'توقفت عن التدخين', 'I have stopped'], ['ys', 'أدخن حاليًا', 'I smoke now']] },
        { k: 'ws', type: 'ch', req: 1, cols: 3, l: ['الوزن في آخر 6 أشهر', 'Weight in the last 6 months'], o: [['st', 'ثابت', 'Stable'], ['sm', 'تغيّر قليلًا', 'Changed a little'], ['lg', 'تغيّر كثيرًا', 'Changed a lot']] },
        { k: 'cc', type: 'ch', req: 1, cols: 2, l: ['حالة صحية مزمنة مثل السكري أو الضغط', 'A long-term condition such as diabetes or blood pressure'], o: [['n', 'لا', 'No'], ['y', 'نعم', 'Yes']] },
        { k: 'pg', type: 'ch', req: 0, cols: 2, l: ['حمل مخطط له خلال السنة القادمة', 'Pregnancy planned within a year'], o: [['n', 'لا', 'No'], ['y', 'نعم', 'Yes']] },
        IN.h, IN.w],
      calc: function (v) { var hm = v.h / 100, b = v.w / (hm * hm); return { b: b, c: bmiCat(b), rp: v.rp, sm: v.sm, ws: v.ws, cc: v.cc, pg: v.pg }; },
      out: function (r) { var ar = isAr(), c = BMIC[r.c], L = [];
        L.push(r.rp === 'ns' ? (ar ? 'نحت الجسم دون جراحة يستهدف مناطق محددة ولا يُعد وسيلة لإنقاص الوزن، ويقيّم الأخصائي مدى مناسبته لك.' : 'Non-surgical contouring targets specific areas and is not a weight loss method; the specialist checks whether it suits you.')
          : r.b >= 30 ? (ar ? 'يرتبط ارتفاع المؤشر عادةً بمخاطر أعلى في الجراحة، ويناقش معك الأخصائي الخيار والتوقيت المناسبين.' : 'A higher BMI is usually linked to higher surgical risk; the specialist discusses the right option and timing with you.')
          : (ar ? 'يناقش الأخصائي مؤشر كتلة الجسم مع بقية الفحوصات قبل أي إجراء.' : 'The specialist reviews your BMI with your other checks before any procedure.'));
        if (r.sm === 'ys') L.push(ar ? 'يُنصح عادةً بالتوقف عن التدخين قبل الإجراء وبعده لأنه يؤثر على التئام الجروح، ويحدد الأخصائي المدة المناسبة لك.' : 'Stopping smoking before and after a procedure is usually advised because it affects healing; the specialist sets the right period for you.');
        if (r.sm === 'qt') L.push(ar ? 'أخبر الأخصائي بموعد توقفك عن التدخين.' : 'Tell the specialist when you stopped smoking.');
        L.push(r.ws === 'st' ? (ar ? 'ثبات وزنك يساعد الأخصائي على تقييم أوضح.' : 'A stable weight helps the specialist make a clearer assessment.') : (ar ? 'يُفضَّل ثبات الوزن فترة قبل النحت أو الجراحة، ويحدد الأخصائي التوقيت المناسب.' : 'A stable weight for a while before contouring or surgery is preferred; the specialist sets the right timing.'));
        if (r.cc === 'y') L.push(ar ? 'أحضر تقاريرك الطبية وقائمة الأدوية التي تستخدمها إلى الاستشارة.' : 'Bring your medical reports and the list of medicines you take to the consultation.');
        if (r.pg === 'y') L.push(ar ? 'ناقش توقيت الإجراء مع الأخصائي إذا كان الحمل ضمن خطتك القريبة.' : 'Discuss the timing with the specialist if a pregnancy is in your near plans.');
        return oBig(ar ? 'مؤشر كتلة الجسم' : 'Body mass index', nb(r.b, 1), '', oChip(tr(c), c[2])) +
          '<ul class="hxc-cards" role="list">' + L.map(function (t) { return '<li>' + ico('check', 16) + '<span>' + esc(t) + '</span></li>'; }).join('') + '</ul>' +
          oRow(ar ? 'مدة التعافي' : 'Recovery time', esc(ar ? 'يحددها الأخصائي في الاستشارة' : 'Set by the specialist at the consultation')) +
          oNote(ar ? 'بطاقات توعية وليست تقييمًا طبيًا، والقرار بعد الفحص في الاستشارة.' : 'Awareness cards, not a medical assessment. The decision is made after your examination.'); },
      how: ['نحسب مؤشر كتلة الجسم من الطول والوزن، ونعرض بطاقات توعية حسب إجاباتك عن التدخين وثبات الوزن والحالة الصحية. الأداة لا تقيّم أهليتك للإجراء.', 'We work out your BMI from height and weight and show awareness cards based on your answers about smoking, weight stability and health. The tool does not assess whether a procedure is right for you.'],
      faq: [['هل تحدد الأداة إن كنت مناسبًا للجراحة؟', 'Does the tool decide if surgery suits me?', 'لا، الأداة للتوعية فقط، والقرار للأخصائي بعد الفحص.', 'No, it is for awareness only. The specialist decides after examining you.'], Q_BOOK, Q_DATA], care: 1 },

    /* 21. next session reminder (.ics made in the browser, nothing is sent) */
    { id: 'remind', cat: 'clinic', icon: 'bell', svc: function (v) { var x = RMD[v.rs]; return x && TRX(x[2]) ? x[2] : 'consult'; }, t: ['تذكير الجلسة الجاية', 'Next session reminder'], d: ['الموعد المقترح لجلستك القادمة مع ملف تقويم لجهازك.', 'A suggested date for your next session with a calendar file for your device.'], kw: ['تذكير تقويم موعد', 'reminder calendar ics'], ics: 1,
      inputs: [{ k: 'rs', type: 'ch', req: 1, cols: 3, l: ['الخدمة', 'Service'], o: [['aw', 'حقن التجاعيد', 'Wrinkle injections'], ['fl', 'الفيلر', 'Filler'], ['lz', 'الليزر', 'Laser hair reduction'], ['sk', 'جلسات البشرة', 'Skin sessions'], ['bd', 'نحت الجسم', 'Body contouring'], ['hr', 'البلازما للشعر PRP', 'PRP for hair']] },
        { k: 'ld', type: 'date', req: 1, min: -730, max: 0, l: ['تاريخ آخر جلسة', 'Last session date'] },
        { k: 'wk', type: 'num', req: 0, min: 1, max: 78, int: 1, l: ['بعد كم أسبوع حسب الأخصائي', 'Weeks set by your specialist'] }],
      calc: function (v) { var x = RMD[v.rs], wk = isFinite(v.wk) ? v.wk : x[0] ? Math.round((x[0] + x[1]) / 2) : NaN; return { rs: v.rs, lo: x[0], hi: x[1], wk: wk, own: isFinite(v.wk), ld: v.ld, date: isFinite(wk) ? addW(v.ld, wk) : '' }; },
      out: function (r) { var ar = isAr(), nm = RSN[r.rs];
        if (!r.date) return oBig(ar ? 'موعد الجلسة القادمة' : 'Next session', esc(ar ? 'يحدده الأخصائي' : 'Set by your specialist'), '') + oNote(ar ? 'الفاصل في هذه الخدمة يختلف حسب الجهاز والخطة. أدخل عدد الأسابيع الذي ذكره لك الأخصائي لتحصل على التذكير.' : 'The gap for this service depends on the device and plan. Enter the weeks your specialist gave you to get the reminder.');
        var days = Math.round((pdate(r.date) - pdate(today())) / 864e5);
        return oBig(ar ? 'الموعد المقترح للجلسة القادمة' : 'Suggested next session', esc(fdate(r.date)), '', oChip(tr(nm), 'ok')) +
          (r.lo ? oRow(ar ? 'الفاصل المعتاد تقريبًا' : 'Usual gap, approximately', rng(r.lo, r.hi) + ' ' + esc(cw(r.hi, WKS))) : '') +
          oRow(ar ? 'بعد آخر جلسة' : 'After your last session', nu(r.wk, 0, cw(r.wk, WKS)) + (r.own ? '' : ' ' + esc(ar ? '(وسط المدى)' : '(middle of the range)'))) +
          oRow(ar ? 'من اليوم' : 'From today', days >= 0 ? nu(days, 0, cw(days, DYS)) : esc(ar ? 'الموعد المقترح مضى، احجز موعدك' : 'This date has passed, book your session')) +
          '<button type="button" class="hx2-btn hx2-ghost hx2-wide hxc-ics" data-ics>' + ico('cal', 16) + '<span>' + esc(ar ? 'أضف إلى التقويم' : 'Add to calendar') + '</span></button>' +
          oNote(ar ? 'المدى تقريبي، ويحدد الأخصائي موعد جلستك حسب حالتك. يُحفظ ملف التقويم على جهازك ولا نرسل أي رسائل.' : 'The range is approximate; the specialist sets your session date. The calendar file is saved on your device and we send no messages.'); },
      icsOf: function (r) { var ar = isAr(); return r.date ? { d: r.date, t: (ar ? 'موعد جلسة ريبودي: ' : 'Rebody session: ') + tr(RSN[r.rs]), x: ar ? 'تذكير بموعد جلستك القادمة تقريبًا. للحجز اتصل على 920031511 أو زر Rebody.com' : 'A reminder of your next session, approximately. To book call 920031511 or visit Rebody.com' } : null; },
      how: ['نضيف إلى تاريخ آخر جلسة عدد الأسابيع الذي حدده لك الأخصائي، أو وسط المدى المعتاد للخدمة إذا لم تُدخله. المدى المعتاد تقريبي: حقن التجاعيد من 13 إلى 17 أسبوعًا، والفيلر من 26 إلى 52، والليزر من 4 إلى 12، وجلسات البشرة من 3 إلى 6، والبلازما للشعر من 4 إلى 6. نحت الجسم يحدده الأخصائي.', 'We add the weeks your specialist set, or the middle of the usual range if you leave it empty, to your last session date. Usual ranges are approximate: wrinkle injections 13 to 17 weeks, filler 26 to 52, laser 4 to 12, skin sessions 3 to 6, PRP for hair 4 to 6. Body contouring is set by the specialist.'],
      faq: [['هل ترسلون لي تذكيرًا؟', 'Will you send me a reminder?', 'لا، الأداة تنشئ ملف تقويم يُحفظ على جهازك، ويذكّرك تقويمك قبل الموعد بيوم.', 'No, the tool makes a calendar file saved on your device, and your calendar reminds you a day before.'], Q_BOOK, Q_DATA] }

  ];
  function calcById(id) { for (var i = 0; i < CALC_LIB.length; i++) if (CALC_LIB[i].id === id) return CALC_LIB[i]; return null; }
  var CATS = ['body', 'food', 'move', 'health', 'clinic'];

  /* ---------- library state ---------- */
  U.view = 'lib'; U.lq = ''; U.lcat = 'all'; U.cv = {}; U.cdone = {}; U.dash = '';
  try { var sv = sessionStorage.getItem('rb_hx_calc'); if (sv && calcById(sv)) { U.view = 'calc'; U.calc = sv; } } catch (e) {}

  /* ---------- fields ---------- */
  function reqMark(req) { return req ? ' <b class="hx2-req" aria-hidden="true">*</b>' : ' <small>' + esc(T().opt) + '</small>'; }
  /* number fields are steppers (− value +) like the BMI page: default, step, unit and range per key */
  var NUMD = { w: [70, 0.5, 'kg'], gw: [65, 0.5, 'kg'], h: [165, 1, 'cm', 120, 230], age: [30, 1, 'yr'], wa: [85, 1, 'cm'], hp: [100, 1, 'cm'], nk: [36, 1, 'cm'],
    kc: [2000, 50, 'kcal'], min: [30, 5, 'min'], ex: [30, 5, 'min'], st: [8000, 500, 'steps'], wk: [6, 1, 'wk'], hft: [5, 1, 'ft', 3, 7], hin: [5, 1, 'inch', 0, 11] };
  function nd(s) { var d = NUMD[s.k] || [s.min || 0, 1, '']; return { def: d[0], step: d[1], u: d[2] ? uu(d[2]) : '', min: s.min != null ? s.min : d[3], max: s.max != null ? s.max : d[4] }; }
  U.ct = {};
  /* optional fields stay empty until the person sets them, so no default is ever used as their own value */
  function cvOf(s) { return !s.req && !U.ct[s.k] ? '' : U.cv[s.k]; }
  function fNum(s, attr) { var id = 'hxc_' + s.k, d = nd(s);
    if (s.req && (U.cv[s.k] == null || U.cv[s.k] === '')) U.cv[s.k] = String(d.def);
    var lab = tr(s.l).replace(/\s*\([^)]*\)\s*$/, ''), L = LX(), v = cvOf(s);
    return '<div class="hx2-f hxc-n" data-fk="' + s.k + '"' + (s.show ? ' data-show' : '') + (attr || '') + '><label for="' + id + '">' + esc(lab) + reqMark(s.req) + '</label>' +
      '<div class="hxc-st"><button type="button" class="hxc-sb" data-sb="' + s.k + '" data-d="-1" tabindex="-1" aria-label="' + esc(L.dec + ' ' + lab) + '">−</button>' +
      numIn(id, v, d.step, s.req, ' data-k="' + s.k + '" data-st="' + d.step + '" data-df="' + d.def + '"' + (d.min != null ? ' data-mn="' + d.min + '"' : '') + (d.max != null ? ' data-mx="' + d.max + '"' : '') + ' placeholder="–"' + (d.step % 1 === 0 ? ' inputmode="numeric"' : '')) +
      '<button type="button" class="hxc-sb" data-sb="' + s.k + '" data-d="1" tabindex="-1" aria-label="' + esc(L.inc + ' ' + lab) + '">+</button></div>' +
      (d.u ? '<small class="hxc-u" aria-hidden="true">' + esc(d.u) + '</small>' : '') + '<small class="hx2-err" id="' + id + 'E" hidden></small></div>'; }
  /* equal pills: desktop / phone columns, the last pill widens to close its row */
  function pcols(s) { var c = s.cols, n = s.o.length, hint = !!s.o[0][3];
    var dc = hint ? 2 : c <= 4 ? c : 3, mc = hint ? 1 : c <= 3 ? c : 2;
    if (s.dc) dc = s.dc; if (s.mc) mc = s.mc; if (c === 5 && !hint && !s.dc) dc = 5;
    dc = Math.min(dc, n); mc = Math.min(mc, n);
    return { dc: dc, mc: mc, ds: n % dc ? dc - n % dc + 1 : 1, ms: n % mc ? mc - n % mc + 1 : 1, hint: hint }; }
  function fCh(s) { var id = 'hxc_' + s.k, cur = U.cv[s.k] != null ? U.cv[s.k] : s.def, pc = pcols(s), n = s.o.length;
    return '<div class="hx2-f" data-fk="' + s.k + '"' + (s.show ? ' data-show' : '') + '><span class="hx2-lb" id="' + id + 'L">' + esc(tr(s.l)) + reqMark(s.req) + '</span>' +
      '<div class="hx2-pills hxc-p' + (pc.hint ? ' hxc-ph2' : '') + (s.pic ? ' hxc-pics' : '') + '" style="--c:' + pc.dc + ';--cm:' + pc.mc + '" role="radiogroup" aria-labelledby="' + id + 'L" aria-describedby="' + id + 'E" id="' + id + '">' + s.o.map(function (o, i) {
        var last = i === n - 1 && (pc.ds > 1 || pc.ms > 1) ? ' style="--sp:' + pc.ds + ';--spm:' + pc.ms + '"' : '';
        return '<button type="button" class="hx2-pill" role="radio" data-ch="' + s.k + '" data-v="' + esc(o[0]) + '" aria-checked="' + (String(cur) === String(o[0])) + '"' + last + '>' +
          (s.pic ? s.pic(o[0]) + '<span>' + esc(tr([o[1], o[2]])) + '</span>' : pc.hint ? '<b>' + esc(tr([o[1], o[2]])) + '</b><span>' + esc(tr([o[3], o[4]])) + '</span>' : esc(tr([o[1], o[2]]))) + '</button>'; }).join('') + '</div>' +
      '<small class="hx2-err" id="' + id + 'E" hidden></small></div>'; }
  /* date field: − / + move one day, native date picker in the middle; range in days from today */
  function fDate(s) { var id = 'hxc_' + s.k, L = LX(), lab = tr(s.l);
    if (s.req && !U.cv[s.k]) U.cv[s.k] = today();
    return '<div class="hx2-f hxc-n hxc-dt" data-fk="' + s.k + '"' + (s.show ? ' data-show' : '') + '><label for="' + id + '">' + esc(lab) + reqMark(s.req) + '</label>' +
      '<div class="hxc-st"><button type="button" class="hxc-sb" data-sb="' + s.k + '" data-d="-1" tabindex="-1" aria-label="' + esc(L.dec + ' ' + lab) + '">−</button>' +
      '<input id="' + id + '" type="date" dir="ltr" data-k="' + s.k + '" data-st="1" data-date="1" min="' + shift(today(), s.min) + '" max="' + shift(today(), s.max) + '" value="' + esc(U.cv[s.k] || '') + '"' + (s.req ? ' required aria-required="true"' : '') + ' aria-describedby="' + id + 'E">' +
      '<button type="button" class="hxc-sb" data-sb="' + s.k + '" data-d="1" tabindex="-1" aria-label="' + esc(L.inc + ' ' + lab) + '">+</button></div>' +
      '<small class="hx2-err" id="' + id + 'E" hidden></small></div>'; }
  /* height: unit switch sits with the choices; cm or ft + in steppers sit in the number grid */
  function fHu() { var L = LX(), ft = U.cv.hu === 'ft';
    return '<div class="hx2-f"><span class="hx2-lb" id="hxc_huL">' + esc(L.hu) + '</span><div class="hx2-pills hxc-p hxc-hu" style="--c:2;--cm:2" role="radiogroup" aria-labelledby="hxc_huL">' +
      [['cm', L.cm], ['ft', L.ft]].map(function (o) { return '<button type="button" class="hx2-pill" role="radio" data-hu="' + o[0] + '" aria-checked="' + ((ft ? 'ft' : 'cm') === o[0]) + '">' + esc(o[1]) + '</button>'; }).join('') + '</div></div>'; }
  function fHeight(s) { var req = s.req !== 0, ft = s.units && U.cv.hu === 'ft';
    var cm = fNum({ k: 'h', l: ['الطول (سم)', 'Height (cm)'], req: req, min: 120, max: 230 }, s.units ? ' data-hcm' + (ft ? ' hidden' : '') : '');
    if (!s.units) return cm;
    return cm + fNum({ k: 'hft', l: [LT.ar.hft, LT.en.hft], req: 1, min: 3, max: 7, int: 1 }, ' data-hft' + (ft ? '' : ' hidden')) + fNum({ k: 'hin', l: [LT.ar.hin, LT.en.hin], req: 0, min: 0, max: 11 }, ' data-hft' + (ft ? '' : ' hidden')); }
  /* choices first, then every number field in one grid whose rows always close */
  function fieldsHTML(c) {
    var ch = '', nums = '';
    c.inputs.forEach(function (s) {
      if (s.type === 'ch') ch += fCh(s);
      else if (s.type === 'height') { if (s.units) ch += fHu(); nums += fHeight(s); }
      else if (s.type === 'date') nums += fDate(s);
      else nums += fNum(s);
    });
    return ch + (nums ? '<div class="hx2-fg hxc-fg">' + nums + '</div>' : '');
  }
  function lay(root) { root.querySelectorAll('.hxc-fg').forEach(function (g) {
    var it = [].filter.call(g.children, function (e) { return !e.hidden; }), n = it.length, cols = n <= 3 ? n : n === 4 ? 2 : 3, r = n % cols;
    if (g.style.getPropertyValue('--n') !== String(cols)) g.style.setProperty('--n', cols);
    [].forEach.call(g.children, function (e) { var sp = e === it[n - 1] && r ? 'span ' + (cols - r + 1) : ''; if (e.style.gridColumn !== sp) e.style.gridColumn = sp; }); }); }
  /* parsed values for a calculator; height from feet + inches when that unit is on */
  function hcm() { if (U.cv.hu === 'ft') { var f = pnum(U.cv.hft), i = pnum(U.cv.hin); if (!isFinite(f)) return NaN; return (f * 12 + (isFinite(i) ? i : 0)) * 2.54; } return pnum(U.cv.h); }
  function vals(c) { var v = {};
    c.inputs.forEach(function (s) { if (s.type === 'ch') v[s.k] = U.cv[s.k] != null ? U.cv[s.k] : s.def; else if (s.type === 'date') v[s.k] = U.cv[s.k] || ''; else if (s.type === 'height') v.h = s.req === 0 && !U.ct.h ? NaN : s.units ? hcm() : pnum(U.cv.h); else v[s.k] = pnum(cvOf(s)); });
    return v; }
  function shown(s, v) { return !s.show || s.show(v); }
  function check(c, root, quiet) {
    var v = vals(c), ok = true, L = LX();
    function mark(id, msg) { if (quiet || !root) return; var el = root.querySelector('#' + id), er = root.querySelector('#' + id + 'E'); if (!el) return;
      if (msg) { el.setAttribute('aria-invalid', 'true'); if (er) { er.textContent = msg; er.hidden = false; } } else { el.removeAttribute('aria-invalid'); if (er) { er.textContent = ''; er.hidden = true; } } }
    function numChk(k, raw, req, mn, mx, id) { var n = pnum(raw), s = String(raw == null ? '' : raw).trim(), msg = '';
      if (s === '') { if (req) msg = L.errReq; } else if (!isFinite(n) || n < mn || n > mx) msg = L.errRange(mn, mx);
      mark(id || 'hxc_' + k, msg); if (msg) ok = false; }
    c.inputs.forEach(function (s) {
      if (!shown(s, v)) { mark('hxc_' + s.k, ''); return; }
      if (s.type === 'ch') { var cur = U.cv[s.k] != null ? U.cv[s.k] : s.def, m = s.req && (cur == null || cur === '') ? L.errReq : ''; mark('hxc_' + s.k, m); if (m) ok = false; return; }
      if (s.type === 'height') { var req = s.req !== 0;
        if (s.units && U.cv.hu === 'ft') { numChk('hft', U.cv.hft, req, 3, 7); numChk('hin', U.cv.hin, false, 0, 11.9);
          var h = hcm(); if (ok && isFinite(h) && (h < 120 || h > 230)) { mark('hxc_hft', L.errRange(120, 230) + ' ' + L.u.cm); ok = false; } }
        else numChk('h', req ? U.cv.h : cvOf({ k: 'h' }), req, 120, 230);
        return; }
      if (s.type === 'date') { var dv = U.cv[s.k] || '', dm = ''; if (!dv) { if (s.req) dm = L.errReq; } else if (!/^\d{4}-\d{2}-\d{2}$/.test(dv) || dv < shift(today(), s.min) || dv > shift(today(), s.max)) dm = L.errDate; mark('hxc_' + s.k, dm); if (dm) ok = false; return; }
      numChk(s.k, cvOf(s), s.req, s.min, s.max);
    });
    return ok;
  }

  /* ---------- views ---------- */
  function sKey(c) { return norm([c.t[0], c.t[1], c.d[0], c.d[1], c.kw ? c.kw.join(' ') : '', LT.ar.cats[c.cat], LT.en.cats[c.cat], c.id].join(' ')); }
  function libHTML() {
    var L = LX(), q = norm(U.lq), any = false;
    return '<div class="hx2-ph"><h2 class="hx2-h2" id="hxcTop" tabindex="-1">' + esc(L.ttl) + '</h2><p>' + esc(L.sub(CALC_LIB.length)) + '</p></div>' +
      '<div class="hxc-tools"><label class="hxc-srch">' + ico('search', 18) + '<span class="hx2-sr">' + esc(L.qL) + '</span><input type="search" id="hxcQ" autocomplete="off" enterkeyhint="search" placeholder="' + esc(L.q) + '" value="' + esc(U.lq) + '"></label>' +
        '<div class="hx2-pills hxc-cats" role="group" aria-label="' + esc(L.catsL) + '">' + ['all'].concat(CATS).map(function (k) { return '<button type="button" class="hx2-pill" data-cat="' + k + '" aria-pressed="' + (U.lcat === k) + '">' + esc(L.cats[k]) + '</button>'; }).join('') + '</div></div>' +
      '<ul class="hxc-grid" role="list">' + CALC_LIB.map(function (c) {
        var s = sKey(c), on = vis(c.cat, s, q); if (on) any = true;
        return '<li data-c="' + c.cat + '" data-s="' + esc(s) + '"' + (on ? '' : ' hidden') + '><button type="button" class="hxc-card" data-open="' + c.id + '">' +
          '<span class="hxc-ic" aria-hidden="true">' + ico(c.icon, 24) + '</span><span class="hxc-ct"><b>' + esc(tr(c.t)) + '</b><small>' + esc(tr(c.d)) + '</small></span>' + ico('chev', 18, 'hx2-fwd hxc-go') + '</button></li>'; }).join('') + '</ul>' +
      '<p class="hx2-ps hxc-none" role="status"' + (any ? ' hidden' : '') + '>' + esc(L.none) + '</p>';
  }
  function vis(cat, s, q) { return (U.lcat === 'all' || U.lcat === cat) && (!q || s.indexOf(q) >= 0); }
  function filt(root) { var q = norm(U.lq), any = false;
    root.querySelectorAll('.hxc-grid > li').forEach(function (li) { var on = vis(li.dataset.c, li.dataset.s, q); if (li.hidden === on) li.hidden = !on; if (on) any = true; });
    var n = root.querySelector('.hxc-none'); if (n) n.hidden = any; }
  function calcHTML(c) {
    var L = LX(), done = U.cdone[c.id] && auth() && check(c, null, true), r = done ? c.calc(vals(c)) : null;
    var more = '', faq = c.faq || [];
    if (c.tables) more += '<div class="hxc-tbls" data-tbls>' + c.tables(r && !r.err ? r : null) + '</div>';
    if (c.info && c.info.length) more += '<div class="hxc-info">' + c.info.map(function (i) { return '<div class="hx2-card"><h3 class="hx2-h3">' + esc(tr([i[0], i[1]])) + '</h3><p class="hx2-ps">' + esc(tr([i[2], i[3]])) + '</p></div>'; }).join('') + '</div>';
    if (c.care) more += '<p class="hxc-care">' + ico('info', 18) + '<span>' + esc(L.care) + '</span></p>';
    if (faq.length) more += '<div class="hx2-card hxc-faq"><h3 class="hx2-h3">' + esc(L.faq) + '</h3>' + faq.map(function (q, i) {
        return '<details' + (i >= 4 ? ' hidden data-x' : '') + '><summary>' + esc(tr([q[0], q[1]])) + ico('plus', 18) + '</summary><p>' + esc(tr([q[2], q[3]])) + '</p></details>'; }).join('') +
      (faq.length > 4 ? '<button type="button" class="hx2-lnk hxc-mbtn" data-faqx aria-expanded="false">' + esc(L.more) + '</button>' : '') + '</div>';
    return '<div class="hx2-ph hxc-ph"><h2 class="hx2-h2" id="hxcTop" tabindex="-1">' + esc(tr(c.t)) + '</h2><p>' + esc(tr(c.d)) + '</p></div>' +
      '<div class="hxc-bar"><button type="button" class="hxc-back" data-back>' + ico('chev', 14, 'hx2-back') + '<span>' + esc(L.back) + '</span></button></div>' +
      '<div class="hx2-grid hx2-cl hxc-main">' +
        '<form class="hx2-card hx2-form hxc-form" id="hxcF" novalidate><div class="hxc-fh"><h3 class="hx2-h3">' + esc(L.you) + '</h3><small><b class="hx2-req" aria-hidden="true">*</b> ' + esc(L.reqN) + '</small></div>' +
          '<div class="hxc-fb">' + fieldsHTML(c) + '<button type="submit" class="hx2-btn hx2-red hx2-wide hxc-go2">' + esc(L.go) + '</button></div>' +
          '<details class="hx2-how hxc-how"><summary>' + ico('info', 16) + '<b>' + esc(L.how) + '</b>' + ico('plus', 16, 'hxc-hp') + '</summary><p>' + esc(tr(c.how)) + '</p></details></form>' +
        '<aside class="hx2-card hx2-res hxc-res"><div class="hxc-rh"><h3 class="hx2-h3">' + esc(L.res) + '</h3></div>' +
          '<div class="hx2-rout" aria-live="polite" data-out>' + (r ? outHTML(c, r) : emptyHTML()) + '</div>' +
          '<p class="hx2-note">' + ico('info', 16) + '<span>' + esc(L.note) + '</span></p>' +
          '<button type="button" class="hx2-btn hx2-red hx2-wide hxc-book" data-hx-book>' + esc(T().book) + '</button></aside>' +
      '</div>' + (more ? '<div class="hxc-more">' + more + '</div>' : '');
  }
  function emptyHTML() { return '<p class="hx2-ps hx2-rempty">' + ico('pulse', 30) + '<span>' + esc(LX().empty) + '</span></p>'; }
  function outHTML(c, r) { return r.err ? '<p class="hxc-chip" data-t="hi">' + esc(tr(r.err)) + '</p>' : c.out(r); }

  function pCalc(p) {
    var c = U.view === 'calc' && calcById(U.calc);
    p.innerHTML = '<div class="hxc" data-v="' + (c ? 'calc' : 'lib') + '">' + (c ? calcHTML(c) : libHTML()) + '</div>';
    var root = p.firstChild; if (c) bindCalc(root, c); else bindLib(root);
  }
  function bindLib(root) {
    var q = root.querySelector('#hxcQ');
    q.oninput = function () { U.lq = q.value; filt(root); };
    root.onclick = function (e) {
      var b = e.target.closest('[data-cat]');
      if (b) { U.lcat = b.dataset.cat; root.querySelectorAll('[data-cat]').forEach(function (y) { y.setAttribute('aria-pressed', String(y === b)); }); filt(root); return; }
      b = e.target.closest('[data-open]'); if (b) openCalc(b.dataset.open, 'card');
    };
  }
  function bindCalc(root, c) {
    var form = root.querySelector('#hxcF'), out = root.querySelector('[data-out]'), tb = root.querySelector('[data-tbls]'), raf = 0;
    bindBook(root); visSync(); var lastR = null;
    var rbk = root.querySelector('.hxc-res [data-hx-book]'); if (rbk && c.svc) rbk.onclick = function () { bookSvc(typeof c.svc === 'function' ? c.svc(vals(c)) : c.svc); };
    function visSync() { var v = vals(c); c.inputs.forEach(function (s) { if (!s.show) return; var el = root.querySelector('[data-fk="' + s.k + '"]'); if (el && el.hidden !== !s.show(v)) el.hidden = !s.show(v); }); lay(root); }
    function draw() { var r = c.calc(vals(c)); lastR = r; out.innerHTML = outHTML(c, r); if (tb) tb.innerHTML = c.tables(r.err ? null : r); }
    function live() { if (!U.cdone[c.id] || raf || !auth()) return; raf = requestAnimationFrame(function () { raf = 0; if (check(c, null, true)) draw(); }); }
    function onVal(i) { U.cv[i.dataset.k] = i.value; U.ct[i.dataset.k] = 1;
      if (i.dataset.k === 'hft' || i.dataset.k === 'hin') U.ct.h = 1;
      if (i.dataset.k === 'hft' || i.dataset.k === 'hin') { var h = hcm(); if (isFinite(h)) U.cv.h = String(Math.round(h * 10) / 10); }
      if (i.getAttribute('aria-invalid')) { i.removeAttribute('aria-invalid'); var er = root.querySelector('#' + i.id + 'E'); if (er) er.hidden = true; }
      live(); }
    root.oninput = function (e) { var i = e.target; if (i.dataset && i.dataset.k) onVal(i); };
    /* stepper: − / + snap to the step inside min..max; empty starts from the default; arrow keys in the field step too */
    function stepBy(k, dir) { var i = root.querySelector('#hxc_' + k); if (!i) return;
      if (i.dataset.date) { var dn = shift(i.value || today(), dir); if (i.min && dn < i.min) dn = i.min; if (i.max && dn > i.max) dn = i.max; if (dn !== i.value) { i.value = dn; onVal(i); } return; }
      var st = +i.dataset.st || 1, cur = pnum(i.value), e = 1e-9, nv;
      if (!isFinite(cur)) nv = +i.dataset.df; else nv = dir > 0 ? Math.floor(cur / st + e) * st + st : Math.ceil(cur / st - e) * st - st;
      if (i.dataset.mn != null && nv < +i.dataset.mn) nv = +i.dataset.mn; if (i.dataset.mx != null && nv > +i.dataset.mx) nv = +i.dataset.mx;
      nv = String(Math.round(nv * 100) / 100); if (nv === i.value) return; i.value = nv; onVal(i); }
    var hold = 0, holdN = 0;
    function stopHold() { clearTimeout(hold); hold = 0; }
    root.onpointerdown = function (e) { var b = e.target.closest && e.target.closest('[data-sb]'); if (!b || e.button > 0) return; e.preventDefault(); stopHold(); holdN = 0;
      var k = b.dataset.sb, d = +b.dataset.d; stepBy(k, d);
      (function rep() { hold = setTimeout(function () { holdN++; stepBy(k, d); rep(); }, holdN ? (holdN > 12 ? 40 : 80) : 420); })();
      D.addEventListener('pointerup', stopHold, { once: true }); D.addEventListener('pointercancel', stopHold, { once: true }); b.addEventListener('pointerleave', stopHold, { once: true }); };
    root.onkeydown = function (e) { var i = e.target; if (!i.dataset || !i.dataset.st || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return; e.preventDefault(); stepBy(i.dataset.k, e.key === 'ArrowUp' ? 1 : -1); };
    root.onclick = function (e) {
      var b = e.target.closest('button'); if (!b || !root.contains(b)) return;
      if (b.dataset.sb) { if (e.detail === 0) stepBy(b.dataset.sb, +b.dataset.d); return; }
      if (b.dataset.bsvc) { bookSvc(b.dataset.bsvc); return; }
      if (b.hasAttribute('data-ics')) { if (c.icsOf) { if (!lastR) lastR = c.calc(vals(c)); dlIcs(c.icsOf(lastR)); } return; }
      if (b.hasAttribute('data-back')) { var from = c.id; U.view = 'lib'; try { sessionStorage.removeItem('rb_hx_calc'); } catch (x) {} var p = root.parentNode; pCalc(p); var f = p.querySelector('[data-open="' + from + '"]'); if (f) f.focus({ preventScroll: true }); toTop(p); return; }
      if (b.dataset.ch) { var k = b.dataset.ch; U.cv[k] = b.dataset.v; var g = b.parentNode; g.querySelectorAll('[data-ch]').forEach(function (y) { y.setAttribute('aria-checked', String(y === b)); }); g.removeAttribute('aria-invalid');
        var er = root.querySelector('#hxc_' + k + 'E'); if (er) er.hidden = true;
        var hn = root.querySelector('[data-hint="' + k + '"]'); if (hn) { c.inputs.forEach(function (s) { if (s.k === k) s.o.forEach(function (o) { if (String(o[0]) === b.dataset.v) hn.textContent = tr([o[3], o[4]]); }); }); }
        visSync(); live(); return; }
      if (b.dataset.hu) { U.cv.hu = b.dataset.hu; b.parentNode.querySelectorAll('[data-hu]').forEach(function (y) { y.setAttribute('aria-checked', String(y === b)); });
        var ft = U.cv.hu === 'ft';
        if (ft) { var cm = pnum(U.cv.h); if (isFinite(cm)) { var ti = cm / 2.54, fi = Math.floor(ti / 12), ii = Math.round(ti - fi * 12); if (ii === 12) { fi++; ii = 0; } U.cv.hft = String(fi); U.cv.hin = String(ii); U.ct.hin = 1; root.querySelector('#hxc_hft').value = U.cv.hft; root.querySelector('#hxc_hin').value = U.cv.hin; } }
        else { var hh = root.querySelector('#hxc_h'); if (hh) hh.value = U.cv.h || ''; }
        root.querySelectorAll('[data-hcm]').forEach(function (x) { x.hidden = ft; }); root.querySelectorAll('[data-hft]').forEach(function (x) { x.hidden = !ft; }); lay(root); live(); return; }
      if (b.hasAttribute('data-faqx')) { var open = b.getAttribute('aria-expanded') !== 'true'; root.querySelectorAll('.hxc-faq [data-x]').forEach(function (d) { d.hidden = !open; }); b.setAttribute('aria-expanded', String(open)); b.textContent = open ? LX().less : LX().more; return; }
      if (b.dataset.use) { if (b.dataset.kc) { U.cv.kc = b.dataset.kc; U.cv.mg = b.dataset.mg; } if (b.dataset.set) b.dataset.set.split(';').forEach(function (kv) { var a = kv.split('='); if (a[0]) { U.cv[a[0]] = a[1]; U.ct[a[0]] = 1; } }); var to = calcById(b.dataset.use); if (to && check(to, null, true)) U.cdone[to.id] = 1; openCalc(b.dataset.use, 'card'); return; }
    };
    form.onsubmit = function (e) { e.preventDefault();
      if (!check(c, root, false)) { var bad = form.querySelector('[aria-invalid="true"]'); if (bad) { var fb = bad.matches('input') ? bad : bad.querySelector('button'); if (fb) fb.focus(); } return; }
      if (!auth()) { U.pend = c.id; return openGate('res'); }
      U.cdone[c.id] = 1; draw(); keepCalc(c);
      var rs = root.querySelector('.hxc-res'); if (rs && rs.getBoundingClientRect().top > innerHeight - 160) rs.scrollIntoView({ block: 'start', behavior: rm() ? 'auto' : 'smooth' }); };
  }
  /* signed-in clients: keep the latest result inputs per calculator and the shared field values (shown in the dashboard overview) */
  function keepCalc(c) { if (!auth()) return; S.calc = S.calc || {}; S.calc[c.id] = { v: vals(c), ts: Date.now() }; S.cv = {}; for (var k in U.cv) S.cv[k] = U.cv[k]; save(); }
  function loadCv() { var o = S.cv || {}; for (var k in o) if (U.cv[k] == null) { U.cv[k] = o[k]; if (o[k] !== '') U.ct[k] = 1; } }
  function rm() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
  /* scroll so the fixed site header never covers the title or «كل الحاسبات» */
  function hdrH() { var h = D.querySelector('header.hdr'), b = 0; if (h) { var cs = getComputedStyle(h); if (cs.position === 'fixed' || cs.position === 'sticky') b = h.getBoundingClientRect().bottom; } return Math.max(b, 64) + 16; }
  function toTop(p) { var r = p.getBoundingClientRect(), o = hdrH(); if (r.top < o || r.top > innerHeight * 0.6) scrollTo({ top: scrollY + r.top - o, behavior: rm() ? 'auto' : 'smooth' }); }
  /* open one calculator inside the Calculators tab (card click, cross links, deep links) */
  function openCalc(id, from) {
    if (!calcById(id)) return false;
    U.calc = id; U.view = 'calc'; try { sessionStorage.setItem('rb_hx_calc', id); } catch (e) {}
    if (U.tab !== 'calc' || !D.getElementById('hx2Panel')) setTab('calc'); else panel('h');
    var p = D.getElementById('hx2Panel'); if (!p) return true;
    var h = p.querySelector('#hxcTop'); if (h) h.focus({ preventScroll: true });
    if (from === 'deep') setTimeout(function () { var q = D.getElementById('hx2Panel'); if (q) scrollTo({ top: scrollY + q.getBoundingClientRect().top - hdrH() }); }, 60); else toTop(p);
    return true;
  }
  function takeHxc() { var id; try { id = sessionStorage.getItem('hxc'); } catch (e) {} if (!id || H.dataset.page !== 'health') return; try { sessionStorage.removeItem('hxc'); } catch (e) {} if (openCalc(id, 'deep')) try { sessionStorage.removeItem('hxt'); } catch (e) {} }
  /* header / other pages: window 'rb-hxc' event with detail = id, or any <a data-hxc="id" href="#health"> */
  addEventListener('rb-hxc', function (e) { var id = e && e.detail; if (!calcById(id)) return; if (H.dataset.page === 'health') { try { sessionStorage.removeItem('hxc'); sessionStorage.removeItem('hxt'); } catch (x) {} openCalc(id, 'deep'); } else { try { sessionStorage.setItem('hxt', 'calc'); sessionStorage.setItem('hxc', id); } catch (x) {} } });
  D.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[data-hxc]'); if (!a) return; try { sessionStorage.setItem('hxt', 'calc'); sessionStorage.setItem('hxc', a.dataset.hxc); } catch (x) {} if (H.dataset.page === 'health') setTimeout(takeHxc, 50); }, true);

  /* ---------- account page: tools link card after the app's dashboard (#acct) + footer link ---------- */
  function links() {
    var x = T(), acct = D.getElementById('acct');
    if (acct) { var c = D.getElementById('hx2Acct');
      if (!c) { c = D.createElement('div'); c.id = 'hx2Acct'; c.className = 'wrap hx2-acw'; acct.insertAdjacentElement('afterend', c); }
      if (c.dataset.l !== H.lang) { c.dataset.l = H.lang; c.innerHTML = '<a class="hx2-acc" href="#health"><span class="hx2-acci" aria-hidden="true">' + ico('plate', 26) + '</span><span class="hx2-acct"><b>' + esc(x.page) + '</b><small>' + esc(x.acS) + '</small></span><span class="hx2-btn hx2-red">' + esc(x.acB) + ico('chev', 16, 'hx2-fwd') + '</span></a>'; } }
    dashSync();
    var fa = D.querySelector('footer a[href="#account"]:not(#hx2Ft)'), fl = D.getElementById('hx2Ft');
    if (fa && !fl) { fl = D.createElement('a'); fl.id = 'hx2Ft'; fl.href = '#health'; if (fa.className) fl.className = fa.className; fa.insertAdjacentElement('afterend', fl); if (fa.parentNode && fa.parentNode.tagName === 'LI') { var li = D.createElement('li'); fa.parentNode.insertAdjacentElement('afterend', li); li.appendChild(fl); } }
    if (fl && fl.textContent !== x.ft) fl.textContent = x.ft;
  }

  /* ---------- client dashboard (app.js draws #acct .ppx with .pp-nav [data-dt] tabs and .pp-body; we add to it, never replace it) ---------- */
  var PTS_ICO = '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z"/>';
  function dashBlock(key, inner) { return '<div class="hx2 hx2-dash" data-hxd="' + key + '">' + inner + '</div>'; }
  function calcLatest() {
    var x = T(), ids = Object.keys(S.calc || {}).filter(calcById).sort(function (a, b) { return S.calc[b].ts - S.calc[a].ts; }).slice(0, 6);
    if (!ids.length) return '<p class="hx2-ps">' + esc(x.noC) + '</p>';
    var tmp = D.createElement('div');
    return '<ul class="hx2-dcl">' + ids.map(function (id) { var c = calcById(id), r, big = '', lab = '';
      try { var v = {}, sv = S.calc[id].v || {}; for (var q in sv) v[q] = sv[q] === null ? NaN : sv[q]; r = c.calc(v); if (!r || r.err) return ''; tmp.innerHTML = c.out(r); var b = tmp.querySelector('.hx2-big'); big = b ? b.textContent.trim() : ''; } catch (e) { return ''; }
      return '<li><button type="button" class="hx2-dci" data-hxopen="' + id + '"><span class="hxc-ic" aria-hidden="true">' + ico(c.icon, 20) + '</span><span><small>' + esc(tr(c.t)) + '</small><b>' + esc(big) + '</b></span><small class="hx2-dct">' + esc(fdate(ymd(new Date(S.calc[id].ts)))) + '</small></button></li>'; }).join('') + '</ul>';
  }
  function foodToday() {
    var x = T(), d = today(), L = dayLog(d), k = 0, n = 0, w = S.water[d] || 0;
    ['b', 'l', 'd', 's'].forEach(function (m) { L[m].forEach(function (it) { k += itemVals(it).k; n++; }); });
    return n || w ? '<div class="hx2-sum hx2-sum2"><div><small>' + esc(x.tK) + '</small><b dir="ltr">' + fmt(k, 0) + '</b></div><div><small>' + esc(x.cupsT) + '</small><b dir="ltr">' + w + '</b></div></div>' : '<p class="hx2-ps">' + esc(x.noF) + '</p>';
  }
  var SHOP_HIDE = ['journey', 'med', 'metrics', 'appt', 'docs', 'devices', 'msg'];
  function isShop() { var a = auth(); return !!a && a.type !== 'medical'; }
  /* wording inside the app's dashboard: «رحلتي», «أخصائيك» / your specialist, units سم and كغ in Arabic (applied right after each app redraw, before paint) */
  var FIX = { ar: [[/رحلتي العلاجية/g, 'رحلتي'], [/الطبيب المتابع/g, 'الأخصائي المتابع'], [/التحدث مع الطبيب/g, 'التحدث مع الأخصائي'], [/طبيبك/g, 'أخصائيك'], [/طبيبي/g, 'أخصائيي']],
    en: [[/\bclinician\b/g, 'specialist'], [/\bClinician\b/g, 'Specialist']] };
  var UNIT = { kg: 'كغ', cm: 'سم' };
  function fixDash() {
    var ppx = D.querySelector('#acct .ppx'); H.classList.toggle('hx2-shop', !!ppx && isShop()); if (!ppx) return;
    var ar = isAr(), L = FIX[ar ? 'ar' : 'en'], tw = D.createTreeWalker(ppx, NodeFilter.SHOW_TEXT), n, v, ltr;
    while ((n = tw.nextNode())) {
      if (n.parentNode.closest('.hx2')) continue;
      v = n.data; L.forEach(function (r) { v = v.replace(r[0], r[1]); });
      if (ar) v = v.replace(/^(\s*)(kg|cm)(\s*)$/, function (m, a, u, b) { return a + UNIT[u] + b; }).replace(/(\d)\s*(kg|cm)\b/g, function (m, d, u) { return d + ' ' + UNIT[u]; });
      if (v !== n.data) { n.data = v; ltr = ar && /[سك]/.test(v) && n.parentNode.closest('[dir="ltr"]'); if (ltr && ppx.contains(ltr) && /(كغ|سم)/.test(ltr.textContent)) ltr.setAttribute('dir', 'rtl'); }
    }
  }
  /* desktop: the app's pinned tab bar (haji-v1 .hj-fix) starts under the site header: top = header height while the header is shown */
  function navTop() {
    var nv = D.querySelector('#acct .pp-nav.hj-fix'), hd = D.querySelector('.hdr'); if (!nv || !hd || innerWidth <= 760) return;
    var want = ((hd.classList.contains('hide') ? 0 : hd.offsetHeight) + 10) + 'px';
    if (nv.style.getPropertyValue('top') !== want) nv.style.setProperty('top', want, 'important');
  }
  /* our blocks never take kashida (the site's kashida.js stretches Arabic paragraphs and headings) */
  function noKash(t) { if (t.nodeType === 3 && t.data.indexOf('\u0640') >= 0 && t.parentNode && t.parentNode.closest && t.parentNode.closest('.hx2, .hx2-ov')) { t.data = t.data.replace(/\u0640/g, ''); var e = t.parentNode.closest('[data-kj]'); if (e) { e.style.textWrap = ''; e.style.maxWidth = ''; } } }
  function dashTab(nav) { var a = nav && nav.querySelector('[aria-selected="true"]'); return a ? (a.dataset.hxdt || a.dataset.dt) : ''; }
  function dashSync() {
    var ppx = D.querySelector('#acct .ppx'); if (!ppx || H.dataset.page !== 'account') return;
    var nav = ppx.querySelector('.pp-nav'), body = ppx.querySelector('.pp-body'), x = T(); if (!nav || !body) return;
    /* «نقاط ريبودي» tab in the same bar, same button shape as the app's tabs */
    var pb = nav.querySelector('[data-hxdt="points"]');
    if (!pb) { pb = D.createElement('button'); pb.type = 'button'; pb.setAttribute('role', 'tab'); pb.dataset.hxdt = 'points';
      pb.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + PTS_ICO + '</svg><span></span>';
      var before = nav.querySelector('[data-dt="profile"]'); nav.insertBefore(pb, before || null); }
    pb.querySelector('span').textContent = x.tabs.points;
    if (U.dash === 'points') {
      nav.querySelectorAll('[role="tab"]').forEach(function (b) { b.setAttribute('aria-selected', String(b === pb)); });
      var h3 = ppx.querySelector('.pp-head h3'); if (h3) h3.textContent = x.tabs.points;
      if (!body.querySelector('[data-hxd="points"]')) { body.innerHTML = dashBlock('points', '<div class="hx2-panel" data-dp></div>'); curG = 'd'; pPoints(body.querySelector('[data-dp]')); }
      return;
    } else pb.setAttribute('aria-selected', 'false');
    var t = dashTab(nav), a = auth() || {}, key = t + ':' + H.lang;
    if (body.querySelector('[data-hxd]')) { if (body.querySelector('[data-hxd]').dataset.k === key) return; body.querySelectorAll('[data-hxd]').forEach(function (n) { n.remove(); }); }
    var html = '', top = false, fn = null, shop = isShop();
    /* a shop client sees only: overview (orders + tool results), orders, account; the app's medical tabs are hidden by CSS (html.hx2-shop) */
    if (shop && SHOP_HIDE.indexOf(t) >= 0) { var hb = nav.querySelector('[data-dt="home"]'); if (hb) hb.click(); return; }
    if (t === 'med' && a.type === 'medical') { top = true; html = '<div class="hx2-card hx2-pf"><h3 class="hx2-h3">' + esc(x.pf) + '</h3><div class="hx2-pfg">' + pfRow(x.pfMed, a.file, 1, 1) + pfRow(x.pfId, maskId(a), 1, 1) + '</div><p class="hx2-pfl">' + ico('lock', 14) + '<span>' + esc(x.pfLock) + '</span></p>' + localLine() + '</div>'; }
    else if (t === 'home') html = (shop ? '<div class="hx2-card hx2-ord"><div><h3 class="hx2-h3">' + esc(x.ordT) + '</h3><p class="hx2-ps">' + esc(x.ordS) + '</p></div><button type="button" class="hx2-btn hx2-ghost" data-hxdtgo="orders">' + esc(x.ordB) + ico('chev', 16, 'hx2-fwd') + '</button></div>' : '') +
      '<div class="hx2-dg"><div class="hx2-card"><h3 class="hx2-h3">' + esc(x.lastC) + '</h3>' + calcLatest() + '<a class="hx2-lnk" href="#health" data-hxgo="calc">' + esc(x.openC) + '</a></div>' +
      '<div class="hx2-card"><h3 class="hx2-h3">' + esc(x.foodT) + '</h3>' + foodToday() + '<a class="hx2-lnk" href="#health" data-hxgo="food">' + esc(x.openF) + '</a></div></div>' + localLine();
    else if (t === 'profile') html = '<div class="hx2-card hx2-pf"><h3 class="hx2-h3">' + esc(x.adT) + '</h3><div class="hx2-pfg">' + pfRow(x.pfC, a.city) + pfRow(x.pfA, a.address) + '</div></div>';
    else if (t === 'metrics') { html = '<div class="hx2-panel" data-dp></div>'; fn = pInbody; }
    else if (t === 'msg') { html = '<div class="hx2-panel" data-dp></div>'; fn = pChat; }
    if (!html) return;
    var w = D.createElement('div'); w.innerHTML = dashBlock(t, html); w = w.firstChild; w.dataset.k = key;
    if (top) body.insertBefore(w, body.firstChild); else body.appendChild(w);
    if (fn) { curG = 'd'; fn(w.querySelector('[data-dp]')); }
  }
  /* clicks inside the dashboard: our tab, app tabs (leave ours), links back to the tools */
  D.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('#acct [data-hxdt], #acct [data-dt], #acct [data-prog], #acct [data-hxopen], #acct [data-hxgo], #acct [data-hxdtgo]'); if (!t) return;
    if (t.dataset.hxdt) { U.dash = 'points'; dashSync(); var nv = t.parentNode; if (nv && nv.scrollBy) t.scrollIntoView({ block: 'nearest', inline: 'center' }); return; }
    if (t.dataset.hxopen) { try { sessionStorage.setItem('hxt', 'calc'); sessionStorage.setItem('hxc', t.dataset.hxopen); } catch (x) {} location.hash = '#health'; return; }
    if (t.dataset.hxgo) { try { sessionStorage.setItem('hxt', t.dataset.hxgo); } catch (x) {} return; }
    if (t.dataset.hxdtgo) { var ob = D.querySelector('#acct .pp-nav [data-dt="' + t.dataset.hxdtgo + '"]'); U.dash = ''; if (ob) ob.click(); return; }
    U.dash = '';
  }, true);

  /* ---------- deep links: sessionStorage 'hxt' = calc | food | photo opens a #health tab; inbody | chat | points open that part of the account dashboard ---------- */
  function deep() {
    takeHxc();
    var t; try { t = sessionStorage.getItem('hxt'); } catch (e) {} if (!t) return; var pg = H.dataset.page;
    if (DASHT[t]) { if (pg !== 'account') return; var nav = D.querySelector('#acct .pp-nav'); if (!nav) return; try { sessionStorage.removeItem('hxt'); } catch (e) {}
      if (t === 'points') { U.dash = 'points'; dashSync(); } else { U.dash = ''; var b = nav.querySelector('[data-dt="' + DASHT[t] + '"]'); if (b) b.click(); } return; }
    if (grpOf(t) !== 'h' || pg !== 'health') return;
    try { sessionStorage.removeItem('hxt'); } catch (e) {}
    setTab(t);
  }

  /* ---------- page hooks ---------- */
  /* draw the open page's panel, clear the other one; redraw #health when the sign-in state changes */
  var lastAuth = authKey();
  function syncPanels() {
    var ak = authKey(), ch = ak !== lastAuth; lastAuth = ak;
    var g = G.h, p = D.getElementById(g.pid), want = H.dataset.page === g.page ? U.tab : '';
    if (p && ((p.dataset.tab || '') !== want || (ch && want))) panel('h');
    if (ch && auth()) loadCv();
    /* a guest pressed Calculate, then signed in: show that result now */
    if (U.pend && H.dataset.page === 'health' && auth()) { var id = U.pend; U.pend = ''; U.cdone[id] = 1; openCalc(id, 'deep'); }
  }
  function onPage() {
    if (H.dataset.page === 'health') { D.title = T().title; var c = D.getElementById('crumb'); if (c) c.textContent = T().page; }
    links(); syncPanels(); deep();
  }
  addEventListener('storage', function (e) { if (e.key === 'rb_auth') onPage(); });
  var kicked = false, lastL = '';
  function css() { if (D.querySelector('link[href*="health-x.css"]')) return; var l = D.createElement('link'); l.rel = 'stylesheet'; l.href = 'assets/health-x.css'; D.head.appendChild(l); }
  function boot() {
    if (!D.querySelector('main')) return void setTimeout(boot, 120);
    css(); if (auth()) loadCv();
    var hs = sec(); render(); lastL = H.lang; links();
    /* the site turns stacked cards into swipe rows on phones (.mrow); keep these tool blocks stacked */
    var unrow = function (m) { m.forEach(function (r) { var e = r.target; if (e.classList && e.classList.contains('mrow')) e.classList.remove('mrow', 'mrow-bleed'); }); };
    new MutationObserver(unrow).observe(hs, { subtree: true, attributes: true, attributeFilter: ['class'] });
    if (location.hash === '#health' && H.dataset.page !== 'health' && !kicked) { kicked = true; setTimeout(function () { if (H.dataset.page !== 'health') dispatchEvent(new HashChangeEvent('hashchange')); }, 120); }
    new MutationObserver(function () {
      if (H.lang !== lastL) { lastL = H.lang; if (U.dlg) closeDlg(true); render(); }
      onPage();
    }).observe(H, { attributes: true, attributeFilter: ['lang', 'data-page', 'dir'] });
    addEventListener('rb:page', function () { setTimeout(onPage, 30); });
    addEventListener('hashchange', function () { if (U.dlg) closeDlg(true); setTimeout(onPage, 400); });
    /* the app re-draws #acct (sign in / out, tab clicks): re-add our parts to its dashboard; debounced, idempotent */
    var ac = D.getElementById('acctSec'), aq = 0; if (ac) new MutationObserver(function () { if (aq) return; aq = setTimeout(function () { aq = 0; links(); }, 60); }).observe(ac, { childList: true, subtree: true });
    if (ac) { fixDash(); new MutationObserver(function () { fixDash(); }).observe(ac, { childList: true, subtree: true }); new MutationObserver(navTop).observe(ac, { attributes: true, subtree: true, attributeFilter: ['style', 'class'] }); }
    var hd = D.querySelector('.hdr'); if (hd) new MutationObserver(navTop).observe(hd, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(function (m) { m.forEach(function (r) { noKash(r.target); }); }).observe(D.body, { characterData: true, subtree: true });
    var ft = D.querySelector('footer'), fq = 0; if (ft) new MutationObserver(function () { if (fq) return; fq = setTimeout(function () { fq = 0; if (!D.getElementById('hx2Ft')) links(); }, 150); }).observe(ft, { childList: true, subtree: true });
    onPage();
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
})();
