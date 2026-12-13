/* Rebody Shop: shipping & returns pages, basket shipping fee, best-seller / new badges (12 Dec 2026, طارق)
   - #shipping and #returns: inner pages (one photo banner 70/30, no eyebrow, no breadcrumb), linked in the footer
     under «ريبودي شوب» and in the basket.
   - Basket: shipping fee line (⃁ 25 under ⃁ 400, ⃁ 0 from ⃁ 400 or branch pick-up), a small «add ⃁ X» bar, branch pick-up wording.
   - Badges on product pictures (Prime, shop, home cards).
   Data: owner-approved Rebody.com terms. Self contained: never edits other files, no network calls.
   Observers are throttled, skip their own writes (takeRecords) and only write when a value really changes. */
(function () {
  'use strict';
  if (window.__shopX) return; window.__shopX = 1;
  var D = document, H = D.documentElement;
  var PAGES = ['shipping', 'returns'];
  var FEE = 25, LIMIT = 400, PHONE = '920031511', WA = 'https://wa.me/966920031511';
  var SAR = '⃁', NB = ' ';
  var BADGE = { marine: 'best', ananas: 'best', control: 'best', multi: 'new', gluta: 'new', greencoffee: 'new' };
  var IMG = { ship: 'assets/media/stock/u-72.webp', ret: 'assets/media/stock/u-19.webp', branch: 'assets/media/rebody/clinic/p14.webp', help: 'assets/media/stock/u-70.webp' };

  function L() { return (H.lang || 'en').slice(0, 2) === 'ar' ? 'ar' : 'en'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* same money look as app.js: «⃁ 400», isolated left-to-right inside Arabic */
  function sar(n) { var v = SAR + NB + new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 }).format(n); return H.dir === 'rtl' ? '⁦' + v + '⁩' : v; }
  function num(s) { var v = parseFloat(String(s || '').replace(/[^\d.]/g, '')); return isFinite(v) ? v : 0; }

  var T = {
    ar: {
      fl: { shipping: 'الشحن والتوصيل', returns: 'الإرجاع والاستبدال' },
      shipS: 'نوصل طلبك إلى جميع مناطق المملكة، والطلبات التي تصلنا قبل الساعة 2 ظهرًا نجهزها في اليوم نفسه.',
      retS: 'يمكنك إرجاع المنتج أو استبداله خلال 14 يومًا من استلامه، بشروط واضحة واسترداد إلى طريقة الدفع نفسها.',
      shop: 'تسوّق منتجاتنا', toRet: 'الإرجاع والاستبدال', toShip: 'الشحن والتوصيل', cart: 'اذهب إلى السلة',
      timeH: 'مدة التوصيل', timeS: 'التوصيل متاح لجميع مناطق المملكة. المدة بعد تجهيز الطلب:',
      z1: 'الأحساء', z1t: 'خلال يوم إلى يومَي عمل', z2: 'باقي مدن المملكة', z2t: 'خلال 2 إلى 3 أيام عمل',
      feeH: 'رسوم الشحن', fee1: 'للطلبات الأقل من ' + '{L}', fee2: 'بدون رسوم شحن للطلبات من {L}',
      stepsH: 'من الطلب إلى بابك',
      st1: 'تجهيز في اليوم نفسه', st1s: 'الطلبات التي تصلنا قبل الساعة 2 ظهرًا نجهزها في يومها.',
      st2: 'رقم التتبع على بريدك', st2s: 'بعد شحن طلبك يصلك بريد إلكتروني برقم التتبع.',
      st3: 'تغليف محكم', st3s: 'نشحن المكملات في تغليف محكم يحفظها حتى تصلك.',
      pkH: 'الاستلام من الفرع', pkS: 'اختر «الاستلام من الفرع» في السلة بدل التوصيل، واستلم طلبك من فرع ريبودي في الأحساء بدون رسوم شحن.',
      condH: 'شروط الإرجاع', condS: 'نقبل إرجاع المنتج خلال 14 يومًا من استلامه إذا كان:',
      c1: 'غير مستخدم', c1s: 'المنتج بحالته كما وصلك.', c2: 'في تغليفه الأصلي', c2s: 'مع العبوة والملحقات كاملة.', c3: 'مع رقم الطلب', c3s: 'اذكر رقم طلبك عند التواصل معنا.',
      noH: 'منتجات لا يمكن إرجاعها',
      n1: 'المكملات ومنتجات العناية بعد فتحها', n2: 'المنتجات المخصصة', n3: 'بطاقات الهدايا', n4: 'مشتريات التصفية النهائية', n4s: 'إلا إذا كان فيها عيب',
      refH: 'الاسترداد', refS: 'نعيد المبلغ إلى طريقة الدفع نفسها خلال 5 إلى 7 أيام عمل بعد استلام المنتج وفحصه.',
      exH: 'الاستبدال', exS: 'استبدل المنتج بمنتج بالقيمة نفسها أو أعلى مع دفع الفرق، ونشحن البديل خلال 2 إلى 3 أيام عمل.',
      exD: 'عيب التصنيع يُستبدل بدون رسوم.',
      helpH: 'تحتاج مساعدة في طلبك؟', helpS: 'تواصل معنا واذكر رقم الطلب، ويساعدك فريقنا في الشحن أو الإرجاع أو الاستبدال.',
      call: 'اتصال', wa: 'واتساب',
      /* basket */
      shipRow: 'رسوم الشحن', pickRow: 'الاستلام من الفرع',
      more: 'أضف {X} للوصول إلى {L} بدون رسوم شحن', got: 'طلبك بلغ {L}: بدون رسوم شحن',
      i18n: { ck_pickup: 'الاستلام من الفرع', ck_pick_SA: 'الاستلام من فرع ريبودي في الأحساء، بدون رسوم شحن.',
        ck_ship_SA: 'التوصيل إلى جميع مدن المملكة: الأحساء خلال 1–2 يوم عمل، وباقي المدن خلال 2–3 أيام عمل.',
        pp_ret: 'يمكن إرجاع المنتج غير المستخدم في تغليفه الأصلي خلال 14 يومًا من استلامه.', cp_t3: 'توصيل المنتجات أو استلامها من الفرع' },
      shipDt: ['الشحن', 'التوصيل'], allKsa: 'إلى جميع مناطق المملكة', branch: 'فرع ريبودي في الأحساء',
      ft: ['التوصيل للأحساء خلال يوم إلى يومين، ولباقي المدن خلال يومين إلى 3 أيام', 'الإرجاع خلال 14 يومًا من الاستلام'],
      b: { best: 'الأكثر مبيعًا', new: 'جديد' }
    },
    en: {
      fl: { shipping: 'Shipping & delivery', returns: 'Returns & exchanges' },
      shipS: 'We deliver to every region of Saudi Arabia, and orders that reach us before 2 pm are prepared the same day.',
      retS: 'Return or exchange a product within 14 days of receiving it, with clear terms and a refund to the same payment method.',
      shop: 'Shop our products', toRet: 'Returns & exchanges', toShip: 'Shipping & delivery', cart: 'Go to basket',
      timeH: 'Delivery times', timeS: 'Delivery covers every region of Saudi Arabia. Times after your order is prepared:',
      z1: 'Al-Ahsa', z1t: '1 to 2 working days', z2: 'All other cities in Saudi Arabia', z2t: '2 to 3 working days',
      feeH: 'Shipping fee', fee1: 'on orders under {L}', fee2: 'No shipping fee on orders from {L}',
      stepsH: 'From your order to your door',
      st1: 'Prepared the same day', st1s: 'Orders that reach us before 2 pm are prepared that day.',
      st2: 'Tracking number by email', st2s: 'Once your order ships, you receive an email with the tracking number.',
      st3: 'Sealed packaging', st3s: 'Supplements ship in sealed packaging that keeps them safe until they reach you.',
      pkH: 'Collect from the branch', pkS: 'Choose «Collect from branch» in the basket instead of delivery, and collect your order from the Rebody branch in Al-Ahsa with no shipping fee.',
      condH: 'Return conditions', condS: 'We accept a return within 14 days of delivery when the product is:',
      c1: 'Unused', c1s: 'In the condition it reached you.', c2: 'In its original packaging', c2s: 'With the full pack and any extras.', c3: 'With the order number', c3s: 'Give your order number when you contact us.',
      noH: 'Non-returnable products',
      n1: 'Supplements and care products once opened', n2: 'Personalised products', n3: 'Gift cards', n4: 'Final clearance purchases', n4s: 'Unless they are faulty',
      refH: 'Refunds', refS: 'We refund to the same payment method within 5 to 7 working days after we receive and check the product.',
      exH: 'Exchanges', exS: 'Exchange for a product of the same or higher value and pay the difference; the replacement ships within 2 to 3 working days.',
      exD: 'Manufacturing faults are exchanged with no fee.',
      helpH: 'Need help with your order?', helpS: 'Contact us with your order number and our team will help with shipping, returns or exchanges.',
      call: 'Call', wa: 'WhatsApp',
      shipRow: 'Shipping fee', pickRow: 'Collect from branch',
      more: 'Add {X} to reach {L} with no shipping fee', got: 'Your order reached {L}: no shipping fee',
      i18n: { ck_pickup: 'Collect from branch', ck_pick_SA: 'Collect from the Rebody branch in Al-Ahsa, with no shipping fee.',
        ck_ship_SA: 'Delivery across Saudi Arabia: Al-Ahsa in 1–2 working days, other cities in 2–3 working days.',
        pp_ret: 'Unused products in their original packaging can be returned within 14 days of delivery.', cp_t3: 'Products delivered or collected from the branch' },
      shipDt: ['Shipping', 'Delivery'], allKsa: 'To every region of Saudi Arabia', branch: 'Rebody branch in Al-Ahsa',
      ft: ['Delivery: Al-Ahsa in 1 to 2 days, other cities in 2 to 3 days', 'Returns within 14 days of delivery'],
      b: { best: 'Best seller', new: 'New' }
    }
  };
  function t() { return T[L()]; }

  var ICO = {
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    truck: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>',
    box: '<path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5z"/><path d="M4 8.5 12 13l8-4.5M12 13v7"/>',
    tag: '<path d="M3.5 12.5V4.5h8l9 9-8 8z"/><circle cx="8" cy="9" r="1.5"/>',
    hash: '<path d="M9 4 7 20M17 4l-2 16M4.5 9h16M3.5 15h16"/>',
    seal: '<path d="M12 3.5 14 5l2.5-.3.8 2.4 2.2 1.3-.6 2.5 1.1 2.3-2 1.6-.3 2.5-2.5.4L13.8 20 12 18.6 10.2 20 8.8 17.8l-2.5-.4L6 14.9l-2-1.6 1.1-2.3-.6-2.5 2.2-1.3.8-2.4L10 5z"/><path d="m9 12 2 2 4-4"/>',
    x: '<circle cx="12" cy="12" r="8.5"/><path d="m9 9 6 6M15 9l-6 6"/>',
    back: '<path d="M9 7 4.5 11.5 9 16"/><path d="M5 11.5h9.5a5 5 0 0 1 0 10H12"/>',
    swap: '<path d="M7 4 3.5 7.5 7 11M3.5 7.5h13M17 13l3.5 3.5L17 20M20.5 16.5h-13"/>',
    phone: '<path d="M6.5 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6.2 6.2l1.3-2 4 1.5v3a2 2 0 0 1-2 2A16.5 16.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"/>',
    wa: '<path d="M4.5 19.5 5.6 16A7.8 7.8 0 1 1 8.4 18.6z"/><path d="M9.3 8.6c.2 2.6 2.6 5 5.2 5.2l.9-1.3-1.6-.9-.8.7a4 4 0 0 1-2.2-2.2l.7-.8-.9-1.6z"/>',
    pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    plus: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/>'
  };
  function ico(k) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICO[k] + '</svg>'; }
  function fill(s) { return esc(s).replace('{L}', sar(LIMIT)); }

  /* ---------- pages ---------- */
  function sec(id) { var s = D.getElementById(id); if (s) return s; var m = D.querySelector('main'); if (!m) return null;
    s = D.createElement('section'); s.id = id; s.className = 'sec sx-page sx-' + id; s.setAttribute('data-pages', id); s.hidden = H.dataset.page !== id; s.innerHTML = '<div class="wrap sx-wrap"></div>'; m.appendChild(s); return s; }
  function hero(id, sub, img, ctas) {
    var now = location.hash.slice(1) === id;   /* first-screen photo only when this page is the one being opened */
    return '<header class="sx-hero"><div class="sx-hi"><img src="' + img + '" alt="" width="900" height="675"' + (now ? ' fetchpriority="high"' : ' loading="lazy"') + '></div>' +
      '<div class="sx-ht"><h1 class="pm-h1 sx-h1">' + esc(t().fl[id]) + '</h1><p class="sx-sub">' + esc(sub) + '</p><div class="sx-acts">' + ctas + '</div></div></header>'; }
  function packs(ids) { return '<div class="sx-packs" aria-hidden="true">' + ids.map(function (k, i) { return '<img src="assets/products/' + k + '.webp" alt="" loading="lazy" width="300" height="300" style="--k:' + i + '">'; }).join('') + '</div>'; }
  function help() { var x = t();
    return '<section class="sx-split sx-help"><div class="sx-st"><h2>' + esc(x.helpH) + '</h2><p>' + esc(x.helpS) + '</p>' +
      '<div class="sx-acts"><a class="btn btn-coral" href="tel:' + PHONE + '">' + ico('phone') + '<span>' + esc(x.call) + '</span> <bdi dir="ltr">' + PHONE + '</bdi></a><a class="btn btn-line" href="' + WA + '" target="_blank" rel="noopener">' + ico('wa') + '<span>' + esc(x.wa) + '</span> <bdi dir="ltr">' + PHONE + '</bdi></a></div></div><div class="sx-si sx-e"><img src="' + IMG.help + '" alt="" loading="lazy" width="900" height="675"></div></section>'; }
  function card(ic, h, p) { return '<div class="sx-card"><span class="sx-ic">' + ico(ic) + '</span><h3>' + esc(h) + '</h3>' + (p ? '<p>' + esc(p) + '</p>' : '') + '</div>'; }

  function renderShipping() { var s = sec('shipping'); if (!s) return; var x = t();
    s.querySelector('.sx-wrap').innerHTML =
      hero('shipping', x.shipS, IMG.ship, '<a class="btn btn-coral" href="#shop">' + esc(x.shop) + ' ↗</a><a class="btn btn-line" href="#returns">' + esc(x.toRet) + '</a>') +
      '<section class="sx-split sx-times"><div class="sx-st"><h2>' + esc(x.timeH) + '</h2><p>' + esc(x.timeS) + '</p>' +
        '<ul class="sx-zones"><li><span class="sx-ic">' + ico('pin') + '</span><b>' + esc(x.z1) + '</b><em>' + esc(x.z1t) + '</em></li><li><span class="sx-ic">' + ico('pin') + '</span><b>' + esc(x.z2) + '</b><em>' + esc(x.z2t) + '</em></li></ul>' +
        '<h2 class="sx-h2b">' + esc(x.feeH) + '</h2><ul class="sx-fees"><li><b>' + sar(FEE) + '</b><span>' + fill(x.fee1) + '</span></li><li><b>' + sar(0) + '</b><span>' + fill(x.fee2) + '</span></li></ul></div>' +
        '<div class="sx-si sx-e sx-pk">' + packs(['marine', 'ananas', 'greencoffee']) + '</div></section>' +
      '<section class="sx-split sx-branch"><div class="sx-si sx-s"><img src="' + IMG.branch + '" alt="" loading="lazy" width="540" height="960"></div><div class="sx-st"><h2>' + esc(x.pkH) + '</h2><p>' + esc(x.pkS) + '</p><div class="sx-acts"><a class="btn btn-coral" href="#cart">' + esc(x.cart) + ' ↗</a></div></div></section>' +
      '<section class="sx-blk"><h2>' + esc(x.stepsH) + '</h2><div class="sx-grid3">' + card('clock', x.st1, x.st1s) + card('mail', x.st2, x.st2s) + card('box', x.st3, x.st3s) + '</div></section>' +
      help();
  }
  function renderReturns() { var s = sec('returns'); if (!s) return; var x = t();
    s.querySelector('.sx-wrap').innerHTML =
      hero('returns', x.retS, IMG.ret, '<a class="btn btn-coral" href="tel:' + PHONE + '">' + esc(x.call) + ' <bdi dir="ltr">' + PHONE + '</bdi></a><a class="btn btn-line" href="#shipping">' + esc(x.toShip) + '</a>') +
      '<section class="sx-blk"><h2>' + esc(x.condH) + '</h2><p class="sx-lead">' + esc(x.condS) + '</p><div class="sx-grid3">' + card('seal', x.c1, x.c1s) + card('box', x.c2, x.c2s) + card('hash', x.c3, x.c3s) + '</div></section>' +
      '<section class="sx-split sx-no"><div class="sx-st"><h2>' + esc(x.noH) + '</h2><ul class="sx-list">' +
        [[x.n1], [x.n2], [x.n3], [x.n4, x.n4s]].map(function (n) { return '<li><span class="sx-ic">' + ico('x') + '</span><span><b>' + esc(n[0]) + '</b>' + (n[1] ? '<small>' + esc(n[1]) + '</small>' : '') + '</span></li>'; }).join('') + '</ul></div>' +
        '<div class="sx-si sx-e sx-pk">' + packs(['gluta', 'control', 'multi']) + '</div></section>' +
      '<section class="sx-blk"><div class="sx-grid2">' + card('back', x.refH, x.refS) + '<div class="sx-card"><span class="sx-ic">' + ico('swap') + '</span><h3>' + esc(x.exH) + '</h3><p>' + esc(x.exS) + '</p><p class="sx-ok">' + esc(x.exD) + '</p></div></div></section>' +
      help();
  }
  var RENDER = { shipping: renderShipping, returns: renderReturns }, lastK = {};
  function renderPage(p, force) { var k = L() + '|' + (H.dir || ''); if (!force && lastK[p] === k) return; lastK[p] = k; RENDER[p](); }
  function titles() { var I = window.I18N || {}; ['ar', 'en', 'fr', 'de'].forEach(function (l) { if (!I[l]) return; var x = T[l] || T.en; PAGES.forEach(function (p) { if (I[l]['pg_' + p] !== x.fl[p]) I[l]['pg_' + p] = x.fl[p]; if (!I[l]['pgs_' + p]) I[l]['pgs_' + p] = ''; });
    for (var k in x.i18n) I[l][k] = x.i18n[k]; }); }

  /* ---------- footer + stale delivery lines ---------- */
  function footLinks() { var ft = D.querySelector('footer'); if (!ft) return 0; var x = t(), n = 0;
    [].forEach.call(ft.querySelectorAll('ul'), function (ul) {
      var anchor = ul.querySelector(':scope > li > a[href="#cart"]') || ul.querySelector(':scope > li > a[href="#shop"]'); if (!anchor) return;
      var after = anchor.closest('li');
      PAGES.forEach(function (k) { var li = ul.querySelector(':scope > li[data-sx-fl="' + k + '"]');
        if (!li) { li = D.createElement('li'); li.setAttribute('data-sx-fl', k); li.innerHTML = '<a href="#' + k + '"></a>'; ul.insertBefore(li, after.nextSibling); n++; }
        else if (li.previousElementSibling !== after) { ul.insertBefore(li, after.nextSibling); n++; }
        if (li.firstChild.textContent !== x.fl[k]) { li.firstChild.textContent = x.fl[k]; n++; }
        after = li; }); });
    /* plan-x footer promises still say «2 to 5 days»: put the approved wording, link them */
    var pr = ft.querySelectorAll('.plx-ftx .fx-pay ul > li');
    for (var i = 0; i < 2 && i < pr.length; i++) { var li = pr[i], want = x.ft[i], a = li.querySelector('a.sx-fta');
      if (!a) { var tn = li.lastChild; if (!tn || tn.nodeType !== 3) continue; a = D.createElement('a'); a.className = 'sx-fta'; a.href = '#' + PAGES[i]; li.replaceChild(a, tn); n++; }
      if (a.textContent !== want) { a.textContent = want; n++; } }
    return n; }
  function promLines() { var x = t(); D.querySelectorAll('.pm-prom').forEach(function (ul) { var s = ul.querySelectorAll(':scope > li > span:last-child');
    for (var i = 0; i < 2 && i < s.length; i++) if (s[i].textContent !== x.ft[i]) s[i].textContent = x.ft[i]; }); }

  /* ---------- basket ---------- */
  function shipDd(sm, list) { var x = t(), m = list.querySelector('.ck-chips .chip[data-m][aria-pressed="true"]'), pick = m && m.dataset.m === 'pickup', cty = list.querySelector('select[data-v="country"]'); if (cty && cty.value !== 'SA') return;
    /* plan-x's order box still says «2 to 5 days»: show the approved time for the chosen city */
    var cv = (list.querySelector('select[data-v="city"]') || {}).value || '', when = pick ? x.branch : /^(riyadh|jeddah|dammam)$/.test(cv) ? x.z1t : /^(makkah|madinah|tabuk|abha)$/.test(cv) ? x.z2t : x.allKsa;
    sm.querySelectorAll('dl > div > dt').forEach(function (dt) { if (x.shipDt.indexOf(dt.textContent.trim()) < 0) return; var dd = dt.nextElementSibling; if (dd && /2\s*(إلى|to)\s*5/.test(dd.textContent) || (dd && dd.hasAttribute('data-sx'))) { if (dd.textContent !== when) dd.textContent = when; dd.setAttribute('data-sx', '1'); } });
  }
  function cartFix() { var sm = D.getElementById('cartSum'), list = D.getElementById('cartList'); if (!sm || !list) return;
    shipDd(sm, list);
    if (sm.querySelector('[data-sx-done]')) return;               /* this render already handled */
    var x = t(), dl = sm.querySelector('dl'), tot = sm.querySelector('dl > .cs-t'); if (!dl) return;
    var mark = D.createElement('i'); mark.hidden = true; mark.setAttribute('data-sx-done', '1'); sm.appendChild(mark);
    /* links to the two pages, every render */
    var lk = D.createElement('div'); lk.className = 'sx-clinks'; lk.innerHTML = '<a href="#shipping">' + esc(x.fl.shipping) + '</a><a href="#returns">' + esc(x.fl.returns) + '</a>'; sm.appendChild(lk);
    var rows = list.querySelectorAll('.crow[data-kind="s"]'); if (!rows.length || !tot) return;
    var cty = list.querySelector('select[data-v="country"]'); if ((cty && cty.value !== 'SA') || H.dataset.cur !== 'SAR') return;   /* the approved terms are for Saudi Arabia in riyals */
    var sp = 0; rows.forEach(function (r) { sp += num((r.querySelector('.crow-p b') || {}).textContent); });
    var m = list.querySelector('.ck-chips .chip[data-m][aria-pressed="true"]'), pick = m && m.dataset.m === 'pickup';
    var fee = pick || sp >= LIMIT ? 0 : FEE;
    var row = D.createElement('div'); row.className = 'sx-ship'; row.innerHTML = '<dt>' + esc(pick ? x.pickRow : x.shipRow) + '</dt><dd>' + sar(fee) + '</dd>'; dl.insertBefore(row, tot);
    if (fee) { var dd = tot.querySelector('dd'), old = num(dd.textContent), nw = old + fee; dd.textContent = sar(nw);
      var mo = (window.REBODY && window.REBODY.instalments || []).slice(-1)[0], p = sm.querySelector('.cs-mo');
      if (mo && p) { var a = sar(Math.ceil(old / mo)), b = sar(Math.ceil(nw / mo)); if (p.textContent.indexOf(a) >= 0) p.textContent = p.textContent.replace(a, b); } }
    if (!pick) { var bar = D.createElement('div'); bar.className = 'sx-goal' + (sp >= LIMIT ? ' ok' : '');
      bar.innerHTML = '<p class="sx-gtx">' + (sp >= LIMIT ? esc(x.got).replace('{L}', sar(LIMIT)) : esc(x.more).replace('{X}', sar(Math.ceil(LIMIT - sp))).replace('{L}', sar(LIMIT))) + '</p><span class="sx-bar" aria-hidden="true"><i style="transform:scaleX(' + Math.min(1, sp / LIMIT).toFixed(3) + ')"></i></span>';
      dl.parentNode.insertBefore(bar, dl.nextSibling); } }

  /* ---------- badges on product pictures ---------- */
  var FIG = '.px-fig, .pm-fig, .sh-fig, .gc-img';
  function pid(c) { var e = c.querySelector('[data-shop^="p:"]'); if (e) return e.getAttribute('data-shop').slice(2);
    e = c.querySelector('.pm-add[data-id]'); if (e) return e.getAttribute('data-id');
    e = c.querySelector('a[href^="#p-"]'); return e ? e.getAttribute('href').slice(3) : ''; }
  function badges() { var lg = L(), x = t(), n = 0;
    D.querySelectorAll('main :is(' + FIG + '):not([data-sxb="' + lg + '"])').forEach(function (f) { f.setAttribute('data-sxb', lg);
      var c = f.closest('article, .px-card, .pm-card, .sh-card, .gcard'), id = c && pid(c), k = id && BADGE[id];
      var mine = f.querySelector('.plx-bdg[data-sx]');
      if (!k) { if (mine) { mine.remove(); n++; } return; }
      /* a home-rail clone made from a card that already had our badge: keep plan-x's discount badge too */
      if (c.classList.contains('hr-clone') && !f.querySelector('.plx-bdg.off')) { var off = c.querySelector('.hj-pko b, .xo-off, .x-off, .hr-off');
        if (off) { var w0 = f.querySelector('.plx-bdgs') || f.appendChild(D.createElement('span')); w0.className = w0.className || 'plx-bdgs'; w0.insertAdjacentHTML('afterbegin', '<em class="plx-bdg off">' + esc(off.textContent.trim().replace(/^[−-]/, '-')) + '</em>'); n++; } }
      var txt = x.b[k];
      if (mine && mine.textContent === txt && mine.classList.contains(k)) return;
      if (!mine) { var w = f.querySelector('.plx-bdgs'); if (!w) { w = D.createElement('span'); w.className = 'plx-bdgs'; f.appendChild(w); }
        mine = D.createElement('em'); mine.setAttribute('data-sx', '1'); w.appendChild(mine); }
      mine.className = 'plx-bdg ' + k; mine.textContent = txt; n++; });
    /* two badge rows on one picture (plan-x added its own after ours): merge into one */
    D.querySelectorAll('main .plx-bdgs + .plx-bdgs, main .plx-bdgs ~ .plx-bdgs').forEach(function (w2) { var w1 = w2.parentNode.querySelector('.plx-bdgs'); if (w1 === w2) return; while (w2.firstChild) w1.appendChild(w2.firstChild); w2.remove(); n++; });
    return n; }

  /* page titles stay on one line: shrink only when they do not fit */
  function fitH1() { D.querySelectorAll('.sx-page:not([hidden]) :is(.sx-h1, .sx-no h2)').forEach(function (el) { el.style.fontSize = ''; var fs = parseFloat(getComputedStyle(el).fontSize) || 40, n = 0;
    while (el.scrollWidth > el.clientWidth + 1 && fs > 24 && n++ < 40) { fs -= 1; el.style.setProperty('font-size', fs + 'px', 'important'); } }); }

  /* ---------- basket step 2: full Saudi address (owner 12 Dec) ----------
     Saudi Arabia + products + home delivery only. app.js stays the owner of the form: its own inputs are moved into
     this layout (they keep their listeners) and set with real input/change events, so its checks and summary keep working.
     Extra state (chosen city, post code, extra number, location) lives in sessionStorage «rb_addr_draft»;
     saved addresses in localStorage «rb_addr», only when signed in. No network, no keys: the city guess uses rough boxes. */
  var AK = 'rb_addr', DK = 'rb_addr_draft', CITY_P = ['riyadh', 'jeddah', 'dammam', 'makkah', 'madinah', 'tabuk', 'abha'];
  var AT = {
    ar: { head: 'عنوان التوصيل', loc: 'استخدم موقعي الحالي', locing: 'جارٍ تحديد موقعك…', locOk: 'تم تحديد موقعك: {C}', locMap: 'تم تحديد موقعك على الخريطة', map: 'افتحه في خرائط جوجل',
      locCity: 'أكمل الحي والشارع.', locNoCity: 'اختر مدينتك وأكمل الحي والشارع.',
      locDen: 'لم تسمح بالوصول إلى موقعك، ولا بأس: أكمل العنوان يدويًا.', locErr: 'تعذّر تحديد موقعك الآن، أكمل العنوان يدويًا.', locNo: 'متصفحك لا يدعم تحديد الموقع، أكمل العنوان يدويًا.',
      city: 'المدينة', cityMore: 'مدينة أخرى', cityTxt: 'اسم المدينة', cityTxtP: 'اكتب اسم مدينتك', cityAll: 'اختر من كل المدن أو اكتب اسم مدينتك',
      dist: 'الحي', distMore: 'حي آخر', distP: 'اكتب اسم الحي', st: 'الشارع', stP: 'مثال: شارع الأمير سلطان', bld: 'رقم المبنى', bldP: 'مثال: 2456',
      zip: 'الرمز البريدي', zipP: '5 أرقام', add: 'الرقم الإضافي', addP: '4 أرقام', apt: 'الشقة / الدور', desc: 'وصف إضافي', descP: 'مثال: بجوار المسجد، البوابة الشمالية',
      nat: 'تجدها في عنوانك الوطني: رقم المبنى 4 أرقام، والرمز البريدي 5 أرقام، والرقم الإضافي 4 أرقام.', opt: '(اختياري)', req: 'مطلوب',
      saved: 'عنوان محفوظ', newA: 'عنوان جديد', newS: 'أدخل عنوانًا آخر', savedH: 'عناوينك المحفوظة',
      e: { req: 'هذا الحقل مطلوب', city: 'اختر مدينتك', cityTxt: 'اكتب اسم مدينتك', dist: 'اختر الحي أو اكتبه', zip: 'الرمز البريدي 5 أرقام', add: 'الرقم الإضافي 4 أرقام' },
      err: 'أكمل الحقول المطلوبة في عنوان التوصيل.', sum: 'العنوان', ctL: 'المدينة', dsL: 'الحي' },
    en: { head: 'Delivery address', loc: 'Use my current location', locing: 'Finding your location…', locOk: 'Your location: {C}', locMap: 'Your location is set on the map', map: 'Open in Google Maps',
      locCity: 'Add your area and street.', locNoCity: 'Choose your city, then add your area and street.',
      locDen: 'Location access was not allowed. No problem: type your address below.', locErr: 'We could not find your location right now. Please type your address.', locNo: 'Your browser cannot share a location. Please type your address.',
      city: 'City', cityMore: 'Another city', cityTxt: 'City name', cityTxtP: 'Type your city', cityAll: 'Pick from all cities or type your city',
      dist: 'Area', distMore: 'Another area', distP: 'Type your area', st: 'Street', stP: 'e.g. Prince Sultan St', bld: 'Building number', bldP: 'e.g. 2456',
      zip: 'Postal code', zipP: '5 digits', add: 'Additional number', addP: '4 digits', apt: 'Flat / floor', desc: 'More directions', descP: 'e.g. next to the mosque, north gate',
      nat: 'Find these in your national address: building number 4 digits, postal code 5 digits, additional number 4 digits.', opt: '(optional)', req: 'required',
      saved: 'Saved address', newA: 'New address', newS: 'Enter another address', savedH: 'Your saved addresses',
      e: { req: 'This field is required', city: 'Choose your city', cityTxt: 'Type your city', dist: 'Choose or type your area', zip: 'Postal code is 5 digits', add: 'Additional number is 4 digits' },
      err: 'Please complete the required delivery address fields.', sum: 'Address', ctL: 'City', dsL: 'Area' }
  };
  function at() { return AT[L()]; }
  /* areas for the shipping-page cities app.js has no list for */
  var DIST2 = {
    tabuk: [['Al Muruj', 'المروج'], ['Al Faisaliyah', 'الفيصلية'], ['Al Sulimaniyah', 'السليمانية'], ['Al Rayyan', 'الريان'], ['Al Masif', 'المصيف'], ['Al Wurud', 'الورود'], ['Al Nakheel', 'النخيل'], ['Al Aziziyah', 'العزيزية']],
    abha: [['Al Mansak', 'المنسك'], ['Al Khalidiyah', 'الخالدية'], ['Al Muwazafin', 'الموظفين'], ['Al Naseem', 'النسيم'], ['Al Mahalah', 'المحالة'], ['Shamsan', 'شمسان'], ['Al Dabab', 'الضباب'], ['Al Sad', 'السد']]
  };
  /* common area names in Saudi cities: suggestions when a city has no list */
  var DIST_ANY = [['Al Naseem', 'النسيم'], ['Al Rawdah', 'الروضة'], ['Al Aziziyah', 'العزيزية'], ['Al Faisaliyah', 'الفيصلية'], ['Al Khalidiyah', 'الخالدية'], ['Al Nuzha', 'النزهة'], ['Al Rabwah', 'الربوة'], ['Al Safa', 'الصفا'], ['Al Muruj', 'المروج'], ['Al Wurud', 'الورود'], ['Al Nakheel', 'النخيل'], ['Al Shati', 'الشاطئ'], ['Al Hamra', 'الحمراء'], ['Al Iskan', 'الإسكان'], ['Al Yarmouk', 'اليرموك'], ['Al Andalus', 'الأندلس']];
  /* rough city boxes [key, south, north, west, east]; first match wins (small cities before the big ones near them) */
  var BOX = [['qatif', 26.52, 26.66, 49.93, 50.08], ['dhahran', 26.24, 26.33, 50.05, 50.15], ['khobar', 26.17, 26.33, 50.15, 50.25], ['dammam', 26.33, 26.52, 49.95, 50.17],
    ['jubail', 26.88, 27.16, 49.50, 49.76], ['ahsa', 25.20, 25.58, 49.42, 49.78], ['riyadh', 24.40, 25.15, 46.35, 47.10], ['makkah', 21.28, 21.56, 39.68, 40.02],
    ['jeddah', 21.20, 21.98, 39.05, 39.36], ['taif', 21.12, 21.42, 40.28, 40.58], ['madinah', 24.30, 24.66, 39.40, 39.82], ['yanbu', 23.95, 24.22, 37.95, 38.32],
    ['khamis', 18.24, 18.36, 42.66, 42.82], ['abha', 18.12, 18.31, 42.42, 42.62], ['tabuk', 28.28, 28.52, 36.42, 36.72], ['qassim', 26.00, 26.46, 43.82, 44.12],
    ['hail', 27.42, 27.62, 41.58, 41.82], ['jazan', 16.80, 16.99, 42.48, 42.66], ['najran', 17.44, 17.64, 44.02, 44.36], ['baha', 19.94, 20.12, 41.38, 41.56],
    ['jouf', 29.88, 30.06, 40.08, 40.32], ['arar', 30.88, 31.06, 40.92, 41.12]];
  function guessCity(la, lo) { for (var i = 0; i < BOX.length; i++) { var b = BOX[i]; if (la >= b[1] && la <= b[2] && lo >= b[3] && lo <= b[4]) return b[0]; } return ''; }
  function jget(s, k, d) { try { var v = JSON.parse(window[s].getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function jset(s, k, v) { try { window[s].setItem(k, JSON.stringify(v)); } catch (e) {} }
  var AD = jget('sessionStorage', DK, {}); if (!AD || typeof AD !== 'object') AD = {};
  function saveAD() { jset('sessionStorage', DK, AD); }
  function bare(s) { return String(s == null ? '' : s).replace(/ـ/g, '').replace(/\s+/g, ' ').trim(); }   /* kashida.js may add «ـ»: compare without it */
  function digits(s) { return String(s || '').replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 1632; }).replace(/[۰-۹]/g, function (d) { return d.charCodeAt(0) - 1776; }); }
  function fire(el, type) { el.dispatchEvent(new Event(type, { bubbles: true })); }
  function ckEl() { var c = D.getElementById('ck'); return c && !c.classList.contains('ck-ok') ? c : null; }
  function q(k) { var c = ckEl(); return c && c.querySelector('[data-v="' + k + '"]'); }
  function setV(k, v) { var el = q(k); if (!el) return false; v = v == null ? '' : String(v); if (el.value === v) return false; if (el.tagName === 'SELECT' && !el.querySelector('option[value="' + v.replace(/"/g, '') + '"]')) return false; el.value = v; fire(el, el.tagName === 'SELECT' ? 'change' : 'input'); return true; }
  /* is the Saudi home-delivery form on screen? */
  function addrMode() { var c = ckEl(); if (!c) return ''; var cty = c.querySelector('select[data-v="country"]'), m = c.querySelector('.ck-chips .chip[data-m][aria-pressed="true"]');
    if (!cty || cty.value !== 'SA' || !m) return ''; return m.dataset.m === 'pickup' ? 'pick' : 'home'; }
  function signed() { var c = ckEl(); return !!(c && c.querySelector('.ck-user')); }
  function optTxt(sel, v) { var o = sel && sel.querySelector('option[value="' + String(v).replace(/"/g, '') + '"]'); return o ? bare(o.textContent) : ''; }
  function req() { return '<em class="sxa-req" aria-hidden="true">*</em>'; }
  function opt() { return ' <em class="sxa-opt">' + esc(at().opt) + '</em>'; }

  /* what the district control looks like for the chosen city */
  function distInfo() { var c = ckEl(), sel = c && c.querySelector('select[data-v="a_distSel"]'), inp = c && c.querySelector('input[data-v="a_dist"]'), city = (q('city') || {}).value || '', ar = L() === 'ar';
    if (sel) { var P = [].slice.call(sel.options).filter(function (o) { return o.value && o.value !== '__other'; }).slice(0, 8).map(function (o) { return [o.value, bare(o.textContent)]; });
      return { mode: 'sel', sel: sel, inp: inp, pills: P }; }
    var lst = DIST2[city]; return { mode: lst ? 'list' : 'free', inp: inp, pills: (lst || []).map(function (d) { var n = ar ? d[1] : d[0]; return [n, n]; }), sug: lst || DIST_ANY }; }
  function distVal() { var d = distInfo(); if (d.mode === 'sel') { var v = d.sel.value; if (v && v !== '__other') return optTxt(d.sel, v); }
    return d.inp ? d.inp.value.trim() : ''; }
  function cityVal() { var s = q('city'); if (!s || !AD.cityOk) return ''; return s.value === 'other' ? (AD.cityTxt || '').trim() : optTxt(s, s.value); }
  function shortParts() { return addrParts(distVal(), ((q('a_st') || {}).value || '').trim(), digits(((q('a_bld') || {}).value || '').trim()), cityVal()); }

  function fld(name, label, isReq, node, hint) { var id = 'sxaE-' + name;
    var w = D.createElement('label'); w.className = 'sxa-fld'; w.setAttribute('data-sxa-f', name);
    w.innerHTML = '<span class="sxa-l">' + esc(label) + (isReq ? req() : opt()) + '</span><small class="sxa-e" id="' + id + '" hidden></small>';
    w.insertBefore(node, w.lastChild); node.setAttribute('aria-describedby', id + (hint ? ' sxaNat' : ''));
    if (isReq) { node.required = true; node.setAttribute('aria-required', 'true'); }
    return w; }
  function myInput(name, ph, max) { var i = D.createElement('input'); i.setAttribute('data-sxa', name); i.inputMode = 'numeric'; i.dir = 'ltr'; i.maxLength = max; i.placeholder = ph; i.value = AD[name] || ''; i.autocomplete = name === 'zip' ? 'postal-code' : 'off'; return i; }

  /* build once per app.js render */
  function addrBuild() { var c = ckEl(), mode = addrMode(); if (!c || !mode) return;
    var s2 = c.querySelectorAll('.ck-s')[1]; if (!s2) return; s2.classList.add('sxa-on');
    var x = at(), csel = q('city'), cLab = csel && csel.closest('label'), coLab = (q('country') || { closest: function () { return null; } }).closest('label');
    if (coLab) coLab.classList.add('sxa-full');
    if (cLab && !cLab.closest('.sxa')) cLab.classList.add('sxa-hid');
    if (mode === 'pick' || s2.querySelector('.sxa')) return;
    var box = s2.querySelector('.ck-addr'); if (!box || !csel) return;
    var w = D.createElement('div'); w.className = 'sxa';
    w.innerHTML = '<div class="sxa-head"><h4 class="sxa-h">' + esc(x.head) + '</h4><button type="button" class="sxa-loc">' + ico('pin') + '<span>' + esc(x.loc) + '</span></button></div>' +
      '<div class="sxa-geo" role="status" aria-live="polite"></div>' +
      '<div class="sxa-saved" role="group" aria-label="' + esc(x.savedH) + '" hidden></div>' +
      '<div class="sxa-g sxa-city" role="group" aria-labelledby="sxaCityL" data-sxa-f="city"><span class="sxa-l" id="sxaCityL">' + esc(x.city) + req() + '</span>' +
        '<div class="sxa-pills">' + CITY_P.map(function (k) { return '<button type="button" class="chip" data-sxa-city="' + k + '" aria-pressed="false">' + esc(optTxt(csel, k) || k) + '</button>'; }).join('') +
        '<button type="button" class="chip" data-sxa-city="more" aria-pressed="false">' + esc(x.cityMore) + '</button></div>' +
        '<div class="sxa-more ck-f" hidden><small class="sxa-hint">' + esc(x.cityAll) + '</small></div><small class="sxa-e" id="sxaE-city" hidden></small></div>' +
      '<div class="sxa-g sxa-dist" role="group" aria-labelledby="sxaDistL" data-sxa-f="dist"><span class="sxa-l" id="sxaDistL">' + esc(x.dist) + req() + '</span>' +
        '<div class="sxa-pills"></div><div class="sxa-more ck-f" hidden></div><small class="sxa-e" id="sxaE-dist" hidden></small></div>' +
      '<div class="ck-f sxa-grid"></div><small class="sxa-nat" id="sxaNat">' + esc(x.nat) + '</small>';
    box.parentNode.insertBefore(w, box); box.classList.add('sxa-hid');
    /* city: the full list (app's searchable select) + a name field for «another city» */
    var more = w.querySelector('.sxa-city .sxa-more'); more.appendChild(cLab); cLab.classList.remove('sxa-hid');
    var ct = D.createElement('input'); ct.setAttribute('data-sxa', 'cityTxt'); ct.placeholder = x.cityTxtP; ct.value = AD.cityTxt || ''; ct.autocomplete = 'address-level2'; ct.setAttribute('aria-label', x.cityTxt);
    ct.setAttribute('aria-describedby', 'sxaE-city'); more.appendChild(ct);
    /* district */
    var d = distInfo(), dg = w.querySelector('.sxa-dist'), dp = dg.querySelector('.sxa-pills'), dm = dg.querySelector('.sxa-more');
    dp.innerHTML = d.pills.map(function (p) { return '<button type="button" class="chip" data-sxa-dist="' + esc(p[0]) + '" aria-pressed="false">' + esc(p[1]) + '</button>'; }).join('') +
      (d.pills.length ? '<button type="button" class="chip" data-sxa-dist="more" aria-pressed="false">' + esc(x.distMore) + '</button>' : '');
    if (!d.pills.length) dp.hidden = true;
    var dl = (d.sel || d.inp) && (d.sel || d.inp).closest('label'); if (dl) dm.appendChild(dl);
    if (d.inp) { d.inp.placeholder = x.distP; d.inp.removeAttribute('style'); d.inp.setAttribute('aria-describedby', 'sxaE-dist'); d.inp.setAttribute('aria-labelledby', 'sxaDistL');
      if (d.sug) { var dlist = D.createElement('datalist'); dlist.id = 'sxaDL'; dlist.innerHTML = d.sug.map(function (s) { return '<option value="' + esc(L() === 'ar' ? s[1] : s[0]) + '"></option>'; }).join(''); dm.appendChild(dlist); d.inp.setAttribute('list', 'sxaDL'); } }
    /* street, building, national address, flat, directions */
    var g = w.querySelector('.sxa-grid'), st = q('a_st'), bl = q('a_bld'), ap = q('a_apt'), nt = q('a_note');
    if (st) { st.placeholder = x.stP; g.appendChild(fld('st', x.st, 1, st)); }
    if (bl) { bl.placeholder = x.bldP; bl.maxLength = 6; g.appendChild(fld('bld', x.bld, 1, bl, 1)); }
    g.appendChild(fld('zip', x.zip, 0, myInput('zip', x.zipP, 5), 1));
    g.appendChild(fld('add', x.add, 0, myInput('add', x.addP, 4), 1));
    if (ap) g.appendChild(fld('apt', x.apt, 0, ap));
    if (nt) { nt.placeholder = x.descP; g.appendChild(fld('desc', x.desc, 0, nt)); }
    var pt = box.querySelector('.ck-chips'); if (pt) { pt.classList.add('sxa-type'); w.appendChild(pt); }
  }

  /* reflect state: pressed pills, shown parts, saved list, location note, red frames after a try */
  function addrPaint() { var c = ckEl(); if (!c || addrMode() !== 'home') return; var w = c.querySelector('.sxa'); if (!w) return;
    var x = at(), csel = q('city'), cv = csel ? csel.value : '', inP = CITY_P.indexOf(cv) >= 0, more = !!(AD.cityOk && (AD.cityMore || !inP));
    w.querySelectorAll('[data-sxa-city]').forEach(function (b) { var k = b.getAttribute('data-sxa-city'), on = AD.cityOk ? (k === 'more' ? more : !more && k === cv) : false; if (b.getAttribute('aria-pressed') !== String(on)) b.setAttribute('aria-pressed', String(on)); });
    var cm = w.querySelector('.sxa-city .sxa-more'); cm.hidden = !more; var ct = cm.querySelector('[data-sxa="cityTxt"]'); if (ct) ct.hidden = cv !== 'other';
    var d = distInfo(), dm = w.querySelector('.sxa-dist .sxa-more'), P = d.pills.map(function (p) { return p[0]; }), dv, on2;
    if (d.mode === 'sel') { dv = d.sel.value; on2 = !AD.distMore && P.indexOf(dv) >= 0 ? dv : (AD.distMore || (dv && P.indexOf(dv) < 0)) ? 'more' : ''; dm.hidden = on2 !== 'more'; }
    else if (d.mode === 'list') { dv = d.inp ? d.inp.value.trim() : ''; on2 = !AD.distMore && P.indexOf(dv) >= 0 ? dv : (AD.distMore || dv) ? 'more' : ''; dm.hidden = on2 !== 'more'; }
    else { on2 = ''; dm.hidden = false; }
    w.querySelectorAll('[data-sxa-dist]').forEach(function (b) { var on = b.getAttribute('data-sxa-dist') === on2; if (b.getAttribute('aria-pressed') !== String(on)) b.setAttribute('aria-pressed', String(on)); });
    /* saved addresses */
    var sv = w.querySelector('.sxa-saved'), list = signed() ? savedList() : [], key = L() + '|' + list.map(function (a) { return a.ts; }).join(',') + '|' + AD.saved;
    if (sv.getAttribute('data-k') !== key) { sv.setAttribute('data-k', key); sv.hidden = !list.length;
      sv.innerHTML = list.length ? '<span class="sxa-l">' + esc(x.savedH) + '</span><div class="sxa-svs">' + list.map(function (a, i) { return '<button type="button" class="sxa-sv" data-sxa-saved="' + i + '" aria-pressed="' + (AD.saved === i) + '">' + ico('pin') + '<span><b>' + esc(x.saved) + '</b><small>' + bdiJoin(savedParts(a)) + '</small></span></button>'; }).join('') +
        '<button type="button" class="sxa-sv" data-sxa-saved="new" aria-pressed="' + (AD.saved === 'new') + '">' + ico('plus') + '<span><b>' + esc(x.newA) + '</b><small>' + esc(x.newS) + '</small></span></button></div>' : ''; }
    /* location note */
    var gm = w.querySelector('.sxa-geo'), gk = L() + '|' + (AD.geo || '') + '|' + AD.lat + '|' + AD.lng + '|' + (AD.geoCity || '');
    if (gm.getAttribute('data-k') !== gk) { gm.setAttribute('data-k', gk); var h = '';
      if (AD.geo === 'ok' && AD.lat != null) { var ll = AD.lat + ',' + AD.lng, cn = AD.geoCity ? optTxt(csel, AD.geoCity) : '';
        h = '<span class="sxa-ic2">' + ico('pin') + '</span><span class="sxa-gt"><b>' + (cn ? esc(x.locOk).replace('{C}', '<bdi>' + esc(cn) + '</bdi>') : esc(x.locMap)) + '</b>' + (cn || AD.geoCity === '' ? '<small>' + esc(cn ? x.locCity : x.locNoCity) + '</small>' : '') + '</span>' +
          '<a class="sxa-map" href="https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent(ll) + '" target="_blank" rel="noopener">' + esc(x.map) + '</a>'; }
      else if (AD.geo === 'den' || AD.geo === 'err' || AD.geo === 'no') h = '<span class="sxa-ic2">' + ico('pin') + '</span><span class="sxa-gt"><small>' + esc(AD.geo === 'den' ? x.locDen : AD.geo === 'no' ? x.locNo : x.locErr) + '</small></span>';
      gm.innerHTML = h; gm.className = 'sxa-geo' + (AD.geo === 'ok' ? ' ok' : AD.geo ? ' soft' : ''); }
    if (AD.tried) check(false);
  }
  function savedList() { var l = jget('localStorage', AK, []); return Array.isArray(l) ? l.filter(function (a) { return a && typeof a === 'object' && a.city; }).slice(0, 3) : []; }
  function savedParts(a) { var ct = a.city === 'other' ? a.cityTxt : optTxt(q('city'), a.city) || a.cityTxt || ''; return addrParts(a.distTxt || '', a.st, a.bld, ct); }
  function bdiJoin(P) { var b = function (t) { return '<bdi dir="auto">' + esc(t) + '</bdi>'; }; return P.map(function (p) { return Array.isArray(p) ? p.map(b).join(' ') : b(p); }).join(L() === 'ar' ? '، ' : ', '); }
  function flatJoin(P) { return P.map(function (p) { return Array.isArray(p) ? p.join(' ') : p; }).join(L() === 'ar' ? '، ' : ', '); }
  function addrParts(ds, st, b, ct) { var ar = L() === 'ar';
    return (ar ? [ds ? (/^حي\s/.test(ds) ? ds : 'حي ' + ds) : '', st, b ? 'مبنى ' + b : '', ct] : [b && st ? [b, st] : st || (b ? 'Building ' + b : ''), ds, ct]).filter(Boolean); }

  /* checks: mark=true on «send»; after a failed try, red frames follow every change */
  function check(mark) { if (addrMode() !== 'home') return null; var c = ckEl(), w = c && c.querySelector('.sxa'); if (!w) return null;
    var x = at(), bad = [], csel = q('city');
    function set(name, el, msg) { var e = w.querySelector('#sxaE-' + name); if (el) { if (msg) { el.classList.add('sxa-bad'); el.setAttribute('aria-invalid', 'true'); } else { el.classList.remove('sxa-bad'); el.removeAttribute('aria-invalid'); } }
      if (e) { var t = msg || ''; if (bare(e.textContent) !== bare(t)) e.textContent = t; e.hidden = !msg; } if (msg && el) bad.push(el); }
    var cg = w.querySelector('.sxa-city'), ct = w.querySelector('[data-sxa="cityTxt"]');
    set('city', cg, !AD.cityOk ? x.e.city : '');
    if (ct) { var ctBad = AD.cityOk && csel && csel.value === 'other' && !ct.value.trim(); ct.classList.toggle('sxa-bad', ctBad); if (ctBad) { ct.setAttribute('aria-invalid', 'true'); set('city', null, x.e.cityTxt); bad.push(ct); } else ct.removeAttribute('aria-invalid'); }
    var dg = w.querySelector('.sxa-dist'), dmr = dg.querySelector('.sxa-more'), di = !dmr.hidden && dmr.querySelector('input[data-v="a_dist"]');
    if (di) dg.classList.remove('sxa-bad'); else if (q('a_dist')) q('a_dist').classList.remove('sxa-bad');
    set('dist', di || dg, distVal() ? '' : x.e.dist);
    var st = q('a_st'), bl = q('a_bld'), zp = w.querySelector('[data-sxa="zip"]'), ad = w.querySelector('[data-sxa="add"]');
    set('st', st, st && st.value.trim() ? '' : x.e.req);
    set('bld', bl, bl && bl.value.trim() ? '' : x.e.req);
    set('zip', zp, zp && zp.value && !/^\d{5}$/.test(zp.value) ? x.e.zip : '');
    set('add', ad, ad && ad.value && !/^\d{4}$/.test(ad.value) ? x.e.add : '');
    if (mark && bad.length) { var f = bad[0], tgt = f.matches('input') ? f : f.querySelector('button, input');
      (window.RBScrollTo || function (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); })(f.closest('.sxa-g, .sxa-fld') || f);
      if (tgt) setTimeout(function () { try { tgt.focus({ preventScroll: true }); } catch (e) {} }, 350); }
    return !bad.length; }
  function saveAddr() { var d = distInfo(), csel = q('city'), a = { city: csel ? csel.value : '', cityTxt: (AD.cityTxt || '').trim(), dist: d.mode === 'sel' && d.sel.value !== '__other' ? d.sel.value : '', distTxt: distVal(),
      st: ((q('a_st') || {}).value || '').trim(), bld: digits(((q('a_bld') || {}).value || '').trim()), apt: ((q('a_apt') || {}).value || '').trim(), desc: ((q('a_note') || {}).value || '').trim(),
      zip: AD.zip || '', add: AD.add || '', lat: AD.lat != null ? AD.lat : null, lng: AD.lng != null ? AD.lng : null, ts: Date.now() };
    var k = function (o) { return [o.city, o.cityTxt, o.distTxt, o.st, o.bld].join('|'); };
    var l = savedList().filter(function (o) { return k(o) !== k(a); }); l.unshift(a); jset('localStorage', AK, l.slice(0, 3)); AD.saved = 0; saveAD(); }
  var applying = 0;
  function applySaved(i) { var a = savedList()[i]; if (!a) return; applying = 1; try { fillSaved(a, i); } finally { applying = 0; } addrRun(); }
  function fillSaved(a, i) {
    AD.cityOk = 1; AD.cityMore = CITY_P.indexOf(a.city) < 0; AD.cityTxt = a.cityTxt || ''; AD.distMore = 0; AD.zip = a.zip || ''; AD.add = a.add || ''; AD.saved = i; AD.tried = 0;
    if (a.lat != null) { AD.lat = a.lat; AD.lng = a.lng; AD.geo = 'ok'; AD.geoCity = ''; } saveAD();
    setV('city', a.city);                                     /* app.js re-renders here when the city changes */
    var d = distInfo();
    if (d.mode === 'sel') { if (a.dist && d.sel.querySelector('option[value="' + a.dist.replace(/"/g, '') + '"]')) setV('a_distSel', a.dist); else { AD.distMore = 1; saveAD(); setV('a_distSel', '__other'); setV('a_dist', a.distTxt); } }
    else { if (d.mode === 'list' && d.pills.every(function (p) { return p[0] !== a.distTxt; })) { AD.distMore = 1; saveAD(); } setV('a_dist', a.distTxt); }
    setV('a_st', a.st); setV('a_bld', a.bld); setV('a_apt', a.apt); setV('a_note', a.desc); setV('a_zip', [a.zip, a.add].filter(Boolean).join('-'));
    var c = ckEl(); if (c) c.querySelectorAll('[data-sxa="zip"], [data-sxa="add"], [data-sxa="cityTxt"]').forEach(function (n) { n.value = AD[n.getAttribute('data-sxa')] || ''; }); }
  function newAddr() { AD = { saved: 'new', geo: '', cityOk: 0 }; saveAD(); applying = 1; try { clearAddr(); } finally { applying = 0; } addrRun(); }
  function clearAddr() {
    var d = distInfo(); if (d.mode === 'sel') setV('a_distSel', ''); else setV('a_dist', '');
    ['a_st', 'a_bld', 'a_apt', 'a_note', 'a_zip'].forEach(function (k) { setV(k, ''); });
    var c = ckEl(); if (c) c.querySelectorAll('[data-sxa="zip"], [data-sxa="add"], [data-sxa="cityTxt"]').forEach(function (i) { i.value = ''; }); }
  function locate(btn) { var x = at();
    if (!navigator.geolocation) { AD.geo = 'no'; saveAD(); addrRun(); return; }
    var sp = btn.querySelector('span'); btn.disabled = true; btn.setAttribute('aria-busy', 'true'); if (sp) sp.textContent = x.locing;
    navigator.geolocation.getCurrentPosition(function (p) {
      AD.lat = +p.coords.latitude.toFixed(6); AD.lng = +p.coords.longitude.toFixed(6); AD.geo = 'ok';
      var g = guessCity(AD.lat, AD.lng), csel = q('city');
      if (g && csel && csel.querySelector('option[value="' + g + '"]')) { AD.geoCity = g; AD.cityOk = 1; AD.cityMore = CITY_P.indexOf(g) < 0; if (csel.value !== g) AD.distMore = 0; saveAD(); applying = 1; try { setV('city', g); } finally { applying = 0; } } else { AD.geoCity = ''; saveAD(); }
      done(); }, function (er) { AD.geo = er && er.code === 1 ? 'den' : 'err'; saveAD(); done(); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 120000 });
    function done() { var b = (ckEl() || D).querySelector('.sxa-loc'); if (b) { b.disabled = false; b.removeAttribute('aria-busy'); var s = b.querySelector('span'); if (s) s.textContent = at().loc; } addrRun(); } }

  /* summary: one short address line instead of separate city / area rows */
  function sumAddr() { var sm = D.getElementById('cartSum'), dl = sm && sm.querySelector('.plx-csd dl'); if (!dl) return;
    var x = at(), md = addrMode(), home = md === 'home', P = home ? shortParts() : [], s = flatJoin(P), row = dl.querySelector('[data-sxa-sum]');
    dl.querySelectorAll(':scope > div > dt').forEach(function (dt) { var t = bare(dt.textContent), hide = ((home && !!s) || md === 'pick') && (t === x.ctL || t === x.dsL), p = dt.parentNode;
      if (hide !== p.hasAttribute('data-sxa-hide')) { if (hide) p.setAttribute('data-sxa-hide', ''); else p.removeAttribute('data-sxa-hide'); } });
    if (!s) { if (row) row.remove(); return; }
    if (!row) { row = D.createElement('div'); row.setAttribute('data-sxa-sum', ''); row.innerHTML = '<dt></dt><dd></dd>'; var ref = [].filter.call(dl.children, function (r) { return r.hasAttribute('data-sxa-hide'); }).pop(); dl.insertBefore(row, ref ? ref.nextSibling : dl.children[2] || null); }
    if (bare(row.firstChild.textContent) !== bare(x.sum)) row.firstChild.textContent = x.sum;
    if (bare(row.lastChild.textContent) !== bare(s)) row.lastChild.innerHTML = bdiJoin(P); }
  /* no emoji in the checkout notes; cash on delivery is not approved: not in the product page payment line either */
  function tidy() { var c = ckEl(); if (c) c.querySelectorAll('.ck-note').forEach(function (n) { var t = n.textContent, u = t.replace(/^[\s\u2600-\u27BF\uFE0F]*(?:[\uD83C-\uD83E][\uDC00-\uDFFF]\uFE0F?\s*)*/, ''); if (u !== t) n.textContent = u; });
    tidyPdp(); }
  function tidyPdp() { var I = window.I18N || {}, cod = [(I.ar || {}).pay_cod, (I.en || {}).pay_cod].filter(Boolean);
    D.querySelectorAll('#pdp small').forEach(function (s) { var t = s.textContent; if (!/·/.test(t)) return; var u = t; cod.forEach(function (w) { u = u.split(' · ' + w).join(''); }); if (u !== t) s.textContent = u; }); }
  var arun = 0;
  function addrRun() { arun = 0; addrBuild(); addrPaint(); sumAddr(); tidy(); }
  function addrQueue() { if (!arun) arun = setTimeout(addrRun, 0); }
  function addrWire() {
    /* before app.js's own listeners (capture): keep my state in step with what the customer does */
    D.addEventListener('change', function (e) { var t = e.target; if (!t.closest || !t.closest('#ck')) return; var v = t.getAttribute('data-v');
      if (v === 'city') { AD.cityOk = 1; AD.distMore = 0; AD.cityMore = CITY_P.indexOf(t.value) < 0 ? 1 : 0; if (!applying) { AD.geoCity = null; if (typeof AD.saved === 'number') AD.saved = 'new'; } saveAD(); }
      if (v === 'a_distSel') { var P = distInfo().pills.map(function (p) { return p[0]; }); AD.distMore = t.value === '__other' || (t.value && P.indexOf(t.value) < 0) ? 1 : AD.distMore && !t.value ? 1 : 0; saveAD(); }
      if (v === 'country') addrQueue(); }, true);
    D.addEventListener('input', function (e) { var t = e.target; if (!t.closest || !t.closest('#ck .sxa')) return; var k = t.getAttribute('data-sxa');
      if (k === 'zip' || k === 'add') { var n = digits(t.value).replace(/\D/g, '').slice(0, k === 'zip' ? 5 : 4); if (n !== t.value) t.value = n; AD[k] = n; setV('a_zip', [AD.zip, AD.add].filter(Boolean).join('-')); }
      if (k === 'cityTxt') AD.cityTxt = t.value;
      if (t.getAttribute('data-v') === 'a_bld') { var b = digits(t.value); if (b !== t.value) { t.value = b; fire(t, 'input'); return; } }
      if (!applying && typeof AD.saved === 'number') AD.saved = 'new';
      saveAD(); clearTimeout(addrWire.t); addrWire.t = setTimeout(function () { addrPaint(); sumAddr(); }, 120); }, true);
    D.addEventListener('click', function (e) { var t = e.target; if (!t.closest) return;
      var b = t.closest('#ck .sxa [data-sxa-city]');
      if (b) { var k = b.getAttribute('data-sxa-city'); AD.cityOk = 1; AD.cityMore = k === 'more' ? 1 : 0; if (typeof AD.saved === 'number') AD.saved = 'new'; saveAD();
        if (k === 'more') { if (CITY_P.indexOf((q('city') || {}).value) >= 0) { AD.distMore = 0; saveAD(); setV('city', 'other'); } addrRun(); var m = (ckEl() || D).querySelector('.sxa-city .sxa-more .ns-btn'); if (m) m.focus(); }
        else if (!setV('city', k)) addrRun(); else addrQueue();
        return; }
      b = t.closest('#ck .sxa [data-sxa-dist]');
      if (b) { var dk = b.getAttribute('data-sxa-dist'), d = distInfo(); if (typeof AD.saved === 'number') AD.saved = 'new';
        if (dk === 'more') { AD.distMore = 1; saveAD();
          if (d.mode === 'sel') { if (d.pills.some(function (p) { return p[0] === d.sel.value; })) setV('a_distSel', ''); }
          else if (d.inp && d.pills.some(function (p) { return p[0] === d.inp.value.trim(); })) setV('a_dist', '');
          addrRun(); var f = (ckEl() || D).querySelector('.sxa-dist .sxa-more .ns-btn, .sxa-dist .sxa-more input'); if (f) f.focus(); }
        else { AD.distMore = 0; saveAD(); if (d.mode === 'sel') setV('a_distSel', dk); else setV('a_dist', dk); addrRun(); }
        return; }
      b = t.closest('#ck .sxa [data-sxa-saved]');
      if (b) { var sk = b.getAttribute('data-sxa-saved'); if (sk === 'new') newAddr(); else applySaved(+sk); return; }
      b = t.closest('#ck .sxa .sxa-loc'); if (b) { locate(b); return; }
      /* «send order»: my checks first; app.js runs only when the address is complete */
      if (t.closest('#ckSend')) { var r = check(true);
        if (r === false) { AD.tried = 1; saveAD(); e.preventDefault(); e.stopImmediatePropagation(); var er = D.getElementById('ckErr'); if (er) { if (bare(er.textContent) !== bare(at().err)) er.textContent = at().err; er.hidden = false; } }
        else if (r === true) { AD.tried = 0; saveAD(); if (signed()) saveAddr(); } } }, true);
    var cl = D.getElementById('cartList');
    if (cl) { var amo = new MutationObserver(function () { amo.takeRecords(); addrQueue(); }); amo.observe(cl, { childList: true }); }
    addrQueue(); }

  /* ---------- wiring ---------- */
  function onPage() { var p = H.dataset.page;
    if (PAGES.indexOf(p) >= 0) { renderPage(p); requestAnimationFrame(fitH1); if (location.hash.slice(1) === p) setTimeout(function () { if (H.dataset.page === p) { if (window.RBScrollTop) window.RBScrollTop(true); else scrollTo(0, 0); } }, 260); }
    if (p === 'cart') cartFix();
    footLinks(); promLines(); queueBadges(); }
  var bq = 0, mainMO = null;
  function queueBadges() { if (bq) return; bq = setTimeout(function () { bq = 0; badges(); tidyPdp(); if (mainMO) mainMO.takeRecords(); }, 350); }
  function init() {
    titles(); PAGES.forEach(sec); PAGES.forEach(function (p) { renderPage(p, true); });
    footLinks(); badges();
    var h = location.hash.slice(1), tries = 0;
    if (PAGES.indexOf(h) >= 0) (function nudge() { if (location.hash.slice(1) !== h || H.dataset.page === h || tries++ >= 8) { if (H.dataset.page === h) onPage(); return; } window.dispatchEvent(new HashChangeEvent('hashchange')); setTimeout(nudge, 600); })();
    window.addEventListener('rb:page', function () { setTimeout(onPage, 40); });
    var rt = 0; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(fitH1, 150); });
    /* language / currency switch: re-render my pages once, refresh texts */
    new MutationObserver(function () { setTimeout(function () { titles(); PAGES.forEach(function (p) { renderPage(p); }); onPage(); }, 90); })
      .observe(H, { attributes: true, attributeFilter: ['lang', 'data-cur'] });
    /* basket: app.js rewrites #cartSum on every change; patch once per render */
    var sm = D.getElementById('cartSum');
    if (sm) { var cmo = new MutationObserver(function () { cartFix(); sumAddr(); cmo.takeRecords(); }); cmo.observe(sm, { childList: true, subtree: true }); cartFix(); cmo.takeRecords(); }
    addrWire();
    /* cards appear later (Prime, shop, home rails): one cheap pass at most every 350 ms */
    var m = D.querySelector('main'); if (m) { mainMO = new MutationObserver(queueBadges); mainMO.observe(m, { childList: true, subtree: true }); }
    var ft = D.querySelector('footer'); if (ft) { var fq = 0, fmo = new MutationObserver(function () { if (fq) return; fq = setTimeout(function () { fq = 0; footLinks(); fmo.takeRecords(); }, 200); }); fmo.observe(ft, { childList: true, subtree: true }); }
  }
  (function wait(n) { if (window.REBODY && window.REBODY.prime && window.I18N && window.I18N.ar && D.querySelector('main') && D.getElementById('cartSum')) init(); else if (n < 1200) setTimeout(function () { wait(n + 1); }, n < 200 ? 50 : 250); })(0);
})();
