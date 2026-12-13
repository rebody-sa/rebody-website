/* Rebody Prime: extra shop pages (12 Dec 2026, طارق)
   #shop (all products with filters), #faq-shop (questions hub), #original (authenticity guide), #contact,
   plus on the product page: a row of service promises and a sticky bottom bar (add to basket + WhatsApp order).
   Self contained: creates its own sections inside <main>, never edits other files, no network calls. */
(function () {
  'use strict';
  if (window.__pmMore) return; window.__pmMore = 1;
  var D = document, H = D.documentElement;
  var PAGES = ['shop', 'faq-shop', 'original', 'contact'];
  var CATS = ['collagen', 'beauty', 'drinks', 'tea'];
  var PHONE = '920031511', WA = 'https://wa.me/966920031511', MAIL = 'london@rebody.com';

  var T = {
    ar: {
      home: 'الرئيسية', prime: 'متجر ريبودي',
      pg: { shop: 'كل المنتجات', 'faq-shop': 'الأسئلة الشائعة', original: 'ضمان أصالة المنتج', contact: 'تواصل معنا' },
      shopK: 'متجر ريبودي', shopS: 'كل منتجات ريبودي في مكان واحد. اختر الفئة، وحدد نطاق السعر، ورتّب النتائج كما تريد.',
      all: 'الكل', cats: { collagen: 'الكولاجين', beauty: 'المكملات والفيتامينات', drinks: 'القهوة والمشروبات اليومية', tea: 'شاي ريبودي' },
      price: 'السعر', min: 'من', max: 'إلى', sort: 'الترتيب', sorts: { rec: 'المقترح', low: 'الأقل سعرًا', high: 'الأعلى سعرًا', name: 'الاسم' },
      search: 'ابحث عن منتج', add: 'إضافة', added: 'في السلة', more: 'التفاصيل',
      empty: 'لا توجد منتجات تطابق اختيارك', emptyS: 'جرّب فئة أخرى أو وسّع نطاق السعر أو امسح البحث.', reset: 'مسح الفلاتر', filters: 'تصفية النتائج',
      prom: ['التوصيل إلى جميع مدن المملكة خلال 2 إلى 5 أيام', 'استرجاع المنتجات غير المفتوحة خلال 14 يومًا', 'دفع آمن: بطاقة، Apple Pay، tabby، tamara', 'منتجات ريبودي الأصلية'],
      waOrder: 'اطلب عبر واتساب', waMsg: 'مرحبًا، أرغب في طلب: ',
      faqK: 'مركز المساعدة', faqS: 'إجابات مختصرة عن الطلب والتوصيل والدفع والاسترجاع واستخدام منتجات متجر ريبودي.', faqQ: 'ابحث في الأسئلة', faqNone: 'لم نجد سؤالًا يطابق بحثك', faqNoneS: 'تواصل معنا وسنجيبك مباشرة.',
      stillQ: 'لم تجد إجابتك؟', stillS: 'فريق ريبودي جاهز لمساعدتك عبر الهاتف وواتساب.',
      book: 'احجز استشارتك الآن', call: 'اتصل بنا', wa: 'واتساب', mail: 'البريد الإلكتروني', contactPg: 'صفحة التواصل',
      origK: 'منتجات أصلية', origS: 'كل منتج من متجر ريبودي يصل إليك من ريبودي مباشرة. هذه النقاط تساعدك على التأكد من عبوتك عند الاستلام.',
      origCheckH: 'ما الذي تتحقق منه على العبوة؟',
      orig: [['اسم ريبودي', 'تأكد من وجود اسم ريبودي (Rebody) وشعارها على العبوة.'], ['رقم التشغيلة', 'ابحث عن رقم التشغيلة مطبوعًا على العبوة.'], ['تاريخ الانتهاء', 'تحقق من تاريخ الانتهاء المطبوع، ولا تستخدم المنتج بعده.'], ['الختم سليم', 'تأكد أن ختم العبوة سليم وغير مفتوح عند الاستلام.'], ['الفاتورة الضريبية', 'احتفظ بالفاتورة الضريبية لطلبك، فهي إثبات الشراء من ريبودي.']],
      chanH: 'اشترِ من قنوات ريبودي فقط', chanS: 'لضمان أصالة المنتج، اطلب منتجات متجر ريبودي من قنواتنا الرسمية فقط:',
      chan: ['موقع ريبودي الرسمي Rebody.com', 'الطلب عبر واتساب ريبودي على الرقم 920031511'],
      doubtH: 'هل لاحظت شيئًا غير طبيعي؟', doubtS: 'إذا كان الختم مفتوحًا أو لم تجد رقم التشغيلة أو تاريخ الانتهاء، فلا تستخدم المنتج وتواصل معنا مع صورة العبوة.',
      ctK: 'نحن هنا لمساعدتك', ctS: 'اسألنا عن طلبك أو عن منتجات متجر ريبودي أو عن حجز استشارتك.',
      hours: 'ساعات العمل', formH: 'أرسل لنا رسالة', formS: 'سيُفتح تطبيق البريد لديك برسالة جاهزة، راجعها ثم أرسلها.',
      fName: 'الاسم', fPhone: 'رقم الجوال (اختياري)', fSubj: 'الموضوع', fMsg: 'رسالتك', send: 'جهّز الرسالة',
      subj: ['استفسار عن منتج', 'طلب قائم', 'استرجاع منتج', 'حجز استشارة', 'موضوع آخر'],
      eName: 'اكتب اسمك من فضلك.', ePhone: 'اكتب رقم جوال صحيحًا بالأرقام فقط.', eMsg: 'اكتب رسالتك في 10 أحرف على الأقل.',
      mailSubj: 'رسالة من الموقع: ', mName: 'الاسم: ', mPhone: 'الجوال: ', mSubj: 'الموضوع: ',
      fl: { shop: 'كل المنتجات', original: 'ضمان أصالة المنتج', 'faq-shop': 'الأسئلة الشائعة', contact: 'راسلنا' },
      allP: 'كل المنتجات'
    },
    en: {
      home: 'Home', prime: 'Rebody Prime',
      pg: { shop: 'All products', 'faq-shop': 'FAQ', original: 'Authenticity guarantee', contact: 'Contact us' },
      shopK: 'Rebody Prime shop', shopS: 'Every Rebody product in one place. Pick a category, set a price range and sort the results your way.',
      all: 'All', cats: { collagen: 'Collagen', beauty: 'Supplements & vitamins', drinks: 'Coffee & daily drinks', tea: 'Rebody Tea' },
      price: 'Price', min: 'Min', max: 'Max', sort: 'Sort', sorts: { rec: 'Recommended', low: 'Price: low to high', high: 'Price: high to low', name: 'Name' },
      search: 'Search products', add: 'Add', added: 'In basket', more: 'Details',
      empty: 'No products match your choice', emptyS: 'Try another category, widen the price range or clear the search.', reset: 'Clear filters', filters: 'Filter results',
      prom: ['Delivery to every city in Saudi Arabia within 2 to 5 days', 'Return unopened products within 14 days', 'Secure payment: card, Apple Pay, tabby, tamara', 'Original Rebody products'],
      waOrder: 'Order on WhatsApp', waMsg: 'Hello, I would like to order: ',
      faqK: 'Help centre', faqS: 'Short answers about ordering, delivery, payment, returns and using Rebody Prime products.', faqQ: 'Search the questions', faqNone: 'No question matches your search', faqNoneS: 'Contact us and we will answer you directly.',
      stillQ: 'Did not find your answer?', stillS: 'The Rebody team is ready to help by phone and WhatsApp.',
      book: 'Book your consultation now', call: 'Call us', wa: 'WhatsApp', mail: 'Email', contactPg: 'Contact page',
      origK: 'Original products', origS: 'Every Rebody Prime product reaches you from Rebody directly. These points help you check your pack when it arrives.',
      origCheckH: 'What to check on the pack',
      orig: [['The Rebody name', 'Make sure the Rebody name and logo are on the pack.'], ['Batch number', 'Look for the batch number printed on the pack.'], ['Expiry date', 'Check the printed expiry date and do not use the product after it.'], ['Intact seal', 'Make sure the seal is intact and unopened when you receive it.'], ['Tax invoice', 'Keep the tax invoice for your order; it is your proof of purchase from Rebody.']],
      chanH: 'Buy only from Rebody channels', chanS: 'To be sure your product is original, order Rebody Prime only from our official channels:',
      chan: ['The official Rebody website, Rebody.com', 'Ordering through Rebody WhatsApp on 920031511'],
      doubtH: 'Noticed something unusual?', doubtS: 'If the seal is open, or you cannot find the batch number or expiry date, do not use the product and contact us with a photo of the pack.',
      ctK: 'We are here to help', ctS: 'Ask us about your order, Rebody Prime products or booking your consultation.',
      hours: 'Opening hours', formH: 'Send us a message', formS: 'Your email app opens with a ready message; review it, then send it.',
      fName: 'Name', fPhone: 'Mobile number (optional)', fSubj: 'Subject', fMsg: 'Your message', send: 'Prepare the message',
      subj: ['Product question', 'An existing order', 'Returning a product', 'Booking a consultation', 'Something else'],
      eName: 'Please enter your name.', ePhone: 'Enter a valid mobile number using digits only.', eMsg: 'Please write at least 10 characters.',
      mailSubj: 'Website message: ', mName: 'Name: ', mPhone: 'Mobile: ', mSubj: 'Subject: ',
      fl: { shop: 'All products', original: 'Authenticity guarantee', 'faq-shop': 'Shop FAQ', contact: 'Message us' },
      allP: 'All products'
    }
  };

  /* FAQ: general, safe answers only. {tel} becomes the phone number, {mail} the email. */
  var FAQ = {
    ar: [
      ['order', 'الطلب والتوصيل', [
        ['كيف أطلب منتجات متجر ريبودي؟', 'أضف المنتج إلى السلة من صفحة المنتج أو من صفحة كل المنتجات، ثم أكمل الطلب من السلة. ويمكنك أيضًا الطلب عبر واتساب على {tel}.'],
        ['كم يستغرق التوصيل؟', 'نوصل طلبك إلى جميع مدن المملكة خلال 2 إلى 5 أيام.'],
        ['هل يصل التوصيل إلى مدينتي؟', 'التوصيل متاح إلى جميع مدن المملكة.'],
        ['كيف أتابع طلبي أو أعدّله؟', 'تواصل معنا هاتفيًا أو عبر واتساب على {tel}، واذكر اسمك ورقم الجوال المسجل في الطلب.']]],
      ['pay', 'الدفع والتقسيط', [
        ['ما طرق الدفع المتاحة؟', 'يمكنك الدفع بالبطاقة، أو Apple Pay، أو التقسيط مع tabby وtamara.'],
        ['هل يمكنني تقسيط مشترياتي؟', 'نعم، قسّط مشترياتك على 4 دفعات مع tabby أو tamara بدون فوائد، وتظهر تفاصيل التقسيط عند الدفع.'],
        ['هل الدفع آمن؟', 'نعم، تتم عملية الدفع عبر وسائل دفع آمنة: البطاقة، وApple Pay، وtabby، وtamara.']]],
      ['ret', 'الاسترجاع', [
        ['هل يمكنني استرجاع منتج؟', 'يمكنك استرجاع المنتجات غير المفتوحة خلال 14 يومًا.'],
        ['هل يمكن استرجاع منتج مفتوح؟', 'الاسترجاع متاح للمنتجات غير المفتوحة فقط، لذلك احتفظ بالمنتج مغلقًا إذا كنت تفكر في استرجاعه.'],
        ['كيف أطلب الاسترجاع؟', 'تواصل معنا على {tel} اتصالًا أو عبر واتساب، أو راسلنا على {mail}، وسنرشدك إلى الخطوات.']]],
      ['use', 'استخدام المنتجات', [
        ['كيف أستخدم المنتج؟', 'اتبع طريقة الاستخدام والجرعة الموضحة على العبوة، ولا تتجاوز الجرعة اليومية.'],
        ['هل تغني المكملات عن الطعام؟', 'المكملات الغذائية لا تغني عن نظام غذائي متوازن ونمط حياة صحي.'],
        ['هل يمكن استخدام المنتجات أثناء الحمل أو الرضاعة أو مع الأدوية؟', 'في هذه الحالات استشر الطبيب أو الصيدلي قبل استخدام أي منتج.'],
        ['كيف أحفظ المنتج؟', 'احفظ المنتج حسب التعليمات المدونة على العبوة، وبعيدًا عن متناول الأطفال.'],
        ['كيف أعرف المنتج المناسب لي؟', 'اسأل المختص عن الروتين المناسب لك في استشارتك.']]],
      ['book', 'حجز الاستشارة', [
        ['كيف أحجز استشارة؟', 'اضغط زر «احجز استشارتك الآن» في هذه الصفحة، أو تواصل معنا هاتفيًا أو عبر واتساب على {tel}.'],
        ['هل يمكنني السؤال قبل الحجز؟', 'نعم، راسلنا عبر واتساب على {tel} أو من صفحة تواصل معنا.']]]
    ],
    en: [
      ['order', 'Ordering & delivery', [
        ['How do I order Rebody Prime products?', 'Add the product to your basket from its page or from All products, then complete the order from the basket. You can also order on WhatsApp at {tel}.'],
        ['How long does delivery take?', 'We deliver to every city in Saudi Arabia within 2 to 5 days.'],
        ['Do you deliver to my city?', 'Delivery is available to every city in Saudi Arabia.'],
        ['How do I follow up on or change my order?', 'Contact us by phone or WhatsApp on {tel} with your name and the mobile number on the order.']]],
      ['pay', 'Payment & instalments', [
        ['Which payment methods can I use?', 'Card, Apple Pay, or instalments with tabby and tamara.'],
        ['Can I pay in instalments?', 'Yes. Split your order into 4 interest-free payments with tabby or tamara; the instalments are shown at checkout.'],
        ['Is payment secure?', 'Yes. Payment goes through secure methods: card, Apple Pay, tabby and tamara.']]],
      ['ret', 'Returns', [
        ['Can I return a product?', 'You can return unopened products within 14 days.'],
        ['Can I return an opened product?', 'Returns are for unopened products only, so keep the product sealed if you are thinking of returning it.'],
        ['How do I request a return?', 'Call or WhatsApp us on {tel}, or email {mail}, and we will guide you through the steps.']]],
      ['use', 'Using the products', [
        ['How do I use the product?', 'Follow the directions and dose on the pack, and do not exceed the daily dose.'],
        ['Do supplements replace food?', 'Food supplements are not a substitute for a balanced diet and a healthy lifestyle.'],
        ['Can I use the products while pregnant, breastfeeding or taking medicines?', 'In these cases, ask your doctor or pharmacist before using any product.'],
        ['How do I store the product?', 'Store it as directed on the pack and out of the reach of children.'],
        ['How do I know which product suits me?', 'Ask your specialist which routine suits you during your consultation.']]],
      ['book', 'Booking a consultation', [
        ['How do I book a consultation?', 'Tap “Book your consultation now” on this page, or contact us by phone or WhatsApp on {tel}.'],
        ['Can I ask before booking?', 'Yes. Message us on WhatsApp at {tel} or through the Contact us page.']]]
    ]
  };

  /* line icons (stroke = currentColor) */
  var ICO = {
    truck: '<path d="M3 6h11v9H3zM14 9h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    back: '<path d="M9 7 4 12l5 5"/><path d="M4 12h11a5 5 0 0 1 0 10h-3"/>',
    lock: '<rect x="5" y="10" width="14" height="10" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    seal: '<path d="M12 3l2.4 1.8 3 .1.9 2.9 2.3 1.9-1 2.8 1 2.8-2.3 1.9-.9 2.9-3 .1L12 21l-2.4-1.8-3-.1-.9-2.9-2.3-1.9 1-2.8-1-2.8 2.3-1.9.9-2.9 3-.1z"/><path d="m8.8 12 2.2 2.2 4.2-4.4"/>',
    name: '<rect x="6" y="3" width="12" height="18" rx="3"/><path d="M9 9h6M9 13h6M9 17h3"/>',
    batch: '<path d="M4 6v12M7 6v12M10 6v12M14 6v12M16 6v12M20 6v12"/>',
    date: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    inv: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    phone: '<path d="M6.6 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6 6l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/>',
    wa: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.2c.3 2.2 1.9 3.9 4.1 4.6l1.2-1.2 1.8.8-.4 1.6c-3.6.2-7-3.2-6.8-6.8l1.6-.4.8 1.8z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    box: '<path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>',
    alert: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5.5M12 16.3v.2"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>'
  };
  function ico(k, s) { return '<svg class="pm-i" viewBox="0 0 24 24" width="' + (s || 22) + '" height="' + (s || 22) + '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICO[k] || '') + '</svg>'; }

  function L() { return (H.lang || 'en').slice(0, 2) === 'ar' ? 'ar' : 'en'; }
  function t() { return T[L()]; }
  function tr(k) { var I = window.I18N || {}, l = (H.lang || 'en').slice(0, 2); return (I[l] && I[l][k]) || (I.en && I.en[k]) || ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(x) { return String(x || '').toLowerCase().normalize('NFKD').replace(/[ً-ْـ̀-ͯ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه'); }
  function undash(s) { return String(s || '').replace(/\s*[‒-―-]\s*/g, L() === 'ar' ? ' إلى ' : ' to '); }
  function telH() { return '<a class="pm-tel" href="tel:' + PHONE + '" dir="ltr">' + PHONE + '</a>'; }
  function mailH() { return '<a class="pm-tel" href="mailto:' + MAIL + '" dir="ltr">' + MAIL + '</a>'; }
  function latin(h) { return h.replace(/(Apple Pay|tabby|tamara)/g, '<bdi dir="ltr">$1</bdi>'); }
  function fill(s) { return latin(esc(s)).replace(/\{tel\}/g, telH()).replace(/\{mail\}/g, mailH()); }
  function scrollTop() { if (window.RBScrollTop) window.RBScrollTop(true); else window.scrollTo(0, 0); }
  function countAr(n) { var r = n % 100; if (n === 0) return 'لا توجد منتجات'; if (n === 1) return 'منتج واحد'; if (n === 2) return 'منتجان'; if (r >= 3 && r <= 10) return n + ' منتجات'; if (r === 0 || r === 1 || r === 2) return n + ' منتج'; return n + ' منتجًا'; }
  function countTxt(n) { return L() === 'ar' ? countAr(n) : n + (n === 1 ? ' product' : ' products'); }
  function prime() { return (window.REBODY && window.REBODY.prime) || []; }
  function pName(id) { return tr('pr_' + id) || id; }
  function pImg(p) { return 'assets/products/' + p.img + '.webp'; }

  /* price and basket come from the site's own Prime grid */
  function gridBtn(id) { return D.querySelector('#pxGrid [data-shop="p:' + id + '"]'); }
  function priceTxt(id) { var b = gridBtn(id), c = b && b.closest('.px-card'), el = c && c.querySelector('.px-pr b'); return el ? el.textContent.trim() : ''; }
  function priceNum(s) { var n = parseFloat(String(s || '').replace(/[^\d.]/g, '')); return isFinite(n) ? n : NaN; }
  function inBasket(id) { var b = gridBtn(id); return !!b && b.textContent.trim() === (tr('cart_added') || '').trim(); }
  function ensureGridAll() { var miss = prime().some(function (p) { return !gridBtn(p.id) && !(D.querySelector('#pxGrid .px-lnk[href="#p-' + p.id + '"]')); }); if (miss) { var a = D.querySelector('#pxTabs [data-pf="all"]'); if (a && a.getAttribute('aria-pressed') !== 'true') a.click(); } }
  function addToBasket(id, done) { var o = gridBtn(id); if (!o) { var a = D.querySelector('#pxTabs [data-pf="all"]'); if (a) a.click(); o = gridBtn(id); }
    if (o) { o.click(); setTimeout(done || function () {}, 90); } else location.hash = '#p-' + id; }
  function book() { var b = D.querySelector('[data-book="consult"]:not([data-pm-book])'); if (b) b.click(); else location.hash = '#contact'; }

  /* ---------- sections ---------- */
  function sec(id) { var s = D.getElementById(id); if (s) return s; var m = D.querySelector('main'); if (!m) return null;
    s = D.createElement('section'); s.id = id; s.className = 'sec pm-page pm-' + id; s.setAttribute('data-pages', id); s.hidden = H.dataset.page !== id; s.innerHTML = '<div class="wrap pm-wrap"></div>'; m.appendChild(s); return s; }
  var HERO_IMG = { shop: ['marine', 'gluta', 'postburn', 'balance'], 'faq-shop': ['multi', 'omega3', 'detox'], original: ['marine', 'zinc', 'control'], contact: ['greencoffee', 'biotin', 'care'] };
  function head(id, kick, sub, extra) { var x = t(), P = prime(), imgs = (HERO_IMG[id] || []).map(function (k) { return P.find(function (p) { return p.id === k; }); }).filter(Boolean);
    return '<header class="pm-hero"><div class="pm-ht"><h1 class="pm-h1">' + esc(x.pg[id]) + '</h1><p class="pm-sub">' + esc(sub) + '</p>' + (extra || '') + '</div><div class="pm-hv" aria-hidden="true" data-n="' + imgs.length + '">' + imgs.map(function (p, i) { return '<span style="--k:' + i + '"><img src="' + pImg(p) + '" alt="" width="220" height="220"></span>'; }).join('') + '</div></header>'; }
  function strip(ids) { var P = prime(), ar = (D.documentElement.lang || '').slice(0, 2) === 'ar';
    return '<div class="pm-strip2"><a class="ps-b" href="#prime"><img src="assets/products/marine.webp" alt="" loading="lazy"><span><b>' + (ar ? 'متجر ريبودي' : 'Rebody Prime') + '</b><small>' + (ar ? 'الكولاجين والمكملات والقهوة والشاي من ريبودي.' : 'Rebody collagen, supplements, coffee and tea.') + '</small><i>' + (ar ? 'تسوّق الآن ↗' : 'Shop now ↗') + '</i></span></a><div class="ps-r">' + ids.map(function (k) { var p = P.find(function (q) { return q.id === k; }); return p ? '<a class="ps-c" href="#p-' + p.id + '"><span class="ps-i"><img src="' + pImg(p) + '" alt="" loading="lazy"></span><b>' + esc(shortName(p.id)) + '</b></a>' : ''; }).join('') + '</div></div>'; }
  function shortName(id) { return pName(id).split(/،|, /)[0].trim(); }
  function fitNames(root) { (root || D).querySelectorAll('.pm-fit').forEach(function (el) { el.style.fontSize = ''; var fs = parseFloat(getComputedStyle(el).fontSize) || 15, n = 0; while (el.scrollWidth > el.clientWidth + 1 && fs > 11 && n++ < 30) { fs -= 0.5; el.style.fontSize = fs + 'px'; } }); }
  function helpBox() { var x = t(); return '<aside class="pm-help"><div><h2>' + esc(x.stillQ) + '</h2><p>' + esc(x.stillS) + '</p></div><div class="pm-help-a"><a class="pm-btn pm-ghost" href="tel:' + PHONE + '">' + ico('phone', 18) + '<span>' + esc(x.call) + '</span> <bdi dir="ltr">' + PHONE + '</bdi></a><a class="pm-btn pm-wa" href="' + WA + '" target="_blank" rel="noopener">' + ico('wa', 18) + '<span>' + esc(x.wa) + '</span></a><button type="button" class="pm-btn pm-red" data-pm-book="1">' + esc(x.book) + '</button></div></aside>'; }
  function bindCommon(root) { root.querySelectorAll('[data-pm-book]').forEach(function (b) { b.onclick = book; }); }

  /* ---------- #shop ---------- */
  var S = { cat: 'all', min: '', max: '', sort: 'rec', q: '' };
  function renderShop() {
    var s = sec('shop'); if (!s) return; var w = s.querySelector('.pm-wrap'), x = t(), P = prime();
    ensureGridAll();
    var cnt = { all: P.length }; CATS.forEach(function (c) { cnt[c] = P.filter(function (p) { return p.cat === c; }).length; });
    var nums = P.map(function (p) { return priceNum(priceTxt(p.id)); }).filter(isFinite), lo = nums.length ? Math.floor(Math.min.apply(null, nums)) : '', hi = nums.length ? Math.ceil(Math.max.apply(null, nums)) : '';
    var chips = ['all'].concat(CATS).filter(function (c) { return cnt[c]; }).map(function (c) { return '<button type="button" class="pm-chip" data-pc="' + c + '" aria-pressed="' + (S.cat === c) + '">' + esc(c === 'all' ? x.all : x.cats[c]) + ' <small dir="ltr">' + cnt[c] + '</small></button>'; }).join('');
    w.innerHTML = head('shop', x.shopK, x.shopS, '<b class="pm-count" id="pmCount">' + esc(countTxt(P.length)) + '</b>') +
      '<div class="pm-tools" role="search" aria-label="' + esc(x.filters) + '">' +
        '<div class="pm-chips">' + chips + '</div>' +
        '<div class="pm-bar2">' +
          '<label class="pm-srch">' + ico('search', 18) + '<input type="search" id="pmQ" placeholder="' + esc(x.search) + '" aria-label="' + esc(x.search) + '" value="' + esc(S.q) + '" autocomplete="off"></label>' +
          '<div class="pm-range" role="group" aria-label="' + esc(x.price) + '"><span>' + esc(x.price) + '</span><input type="number" inputmode="numeric" min="0" id="pmMin" dir="ltr" placeholder="' + esc(x.min + (lo !== '' ? ' ' + lo : '')) + '" aria-label="' + esc(x.price + ' ' + x.min) + '" value="' + esc(S.min) + '"><i aria-hidden="true"></i><input type="number" inputmode="numeric" min="0" id="pmMax" dir="ltr" placeholder="' + esc(x.max + (hi !== '' ? ' ' + hi : '')) + '" aria-label="' + esc(x.price + ' ' + x.max) + '" value="' + esc(S.max) + '"></div>' +
          '<label class="pm-sort"><span>' + esc(x.sort) + '</span><select id="pmSort" data-nice="1" aria-label="' + esc(x.sort) + '">' + Object.keys(x.sorts).map(function (k) { return '<option value="' + k + '"' + (S.sort === k ? ' selected' : '') + '>' + esc(x.sorts[k]) + '</option>'; }).join('') + '</select></label>' +
        '</div></div>' +
      '<div class="pm-grid" id="pmGrid"></div>';
    w.querySelectorAll('[data-pc]').forEach(function (b) { b.onclick = function () { S.cat = b.dataset.pc; w.querySelectorAll('[data-pc]').forEach(function (y) { y.setAttribute('aria-pressed', String(y === b)); }); shopGrid(); }; });
    var q = w.querySelector('#pmQ'), mn = w.querySelector('#pmMin'), mx = w.querySelector('#pmMax'), so = w.querySelector('#pmSort');
    q.oninput = function () { S.q = q.value; shopGrid(); };
    mn.oninput = function () { S.min = mn.value; shopGrid(); }; mx.oninput = function () { S.max = mx.value; shopGrid(); };
    so.onchange = function () { S.sort = so.value; shopGrid(); };
    shopGrid();
  }
  function shopGrid() {
    var g = D.getElementById('pmGrid'); if (!g) return; var x = t(), P = prime().slice(), qq = norm(S.q.trim()), mn = parseFloat(S.min), mx = parseFloat(S.max);
    var list = P.map(function (p, i) { var pr = priceTxt(p.id); return { p: p, i: i, pr: pr, n: priceNum(pr), name: pName(p.id), sn: shortName(p.id) }; }).filter(function (o) {
      if (S.cat !== 'all' && o.p.cat !== S.cat) return false;
      if (qq && norm([o.name, tr('pd_' + o.p.id), x.cats[o.p.cat], o.p.id].join(' ')).indexOf(qq) < 0) return false;
      if ((isFinite(mn) || isFinite(mx)) && !isFinite(o.n)) return false;
      if (isFinite(mn) && o.n < mn) return false; if (isFinite(mx) && o.n > mx) return false; return true; });
    var big = 1e12;
    if (S.sort === 'low') list.sort(function (a, b) { return (isFinite(a.n) ? a.n : big) - (isFinite(b.n) ? b.n : big) || a.i - b.i; });
    else if (S.sort === 'high') list.sort(function (a, b) { return (isFinite(b.n) ? b.n : -1) - (isFinite(a.n) ? a.n : -1) || a.i - b.i; });
    else if (S.sort === 'name') list.sort(function (a, b) { return a.name.localeCompare(b.name, L()); });
    var c = D.getElementById('pmCount'); if (c) c.textContent = countTxt(list.length);
    if (!list.length) { g.classList.add('is-empty'); g.innerHTML = '<div class="pm-empty">' + ico('box', 40) + '<h2>' + esc(x.empty) + '</h2><p>' + esc(x.emptyS) + '</p><button type="button" class="pm-btn pm-red" id="pmReset">' + esc(x.reset) + '</button></div>';
      g.querySelector('#pmReset').onclick = function () { S.cat = 'all'; S.min = ''; S.max = ''; S.q = ''; S.sort = 'rec'; renderShop(); }; return; }
    g.classList.remove('is-empty');
    g.innerHTML = list.map(function (o) { var id = o.p.id, on = inBasket(id);
      return '<article class="pm-card"><a class="pm-fig" href="#p-' + id + '" tabindex="-1"><img src="' + pImg(o.p) + '" alt="' + esc(o.name) + '" loading="lazy" width="300" height="300"></a><div class="pm-tx"><small class="pm-cat">' + esc(x.cats[o.p.cat] || '') + '</small><a class="pm-n pm-fit" href="#p-' + id + '" title="' + esc(o.name) + '">' + esc(o.sn) + '</a><small class="pm-pk">' + esc(tr('pd_' + id)) + '</small>' + (o.pr ? '<b class="pm-pr">' + esc(o.pr) + '</b>' : '') + '</div>' +
        (o.pr ? '<button type="button" class="pm-add' + (on ? ' on' : '') + '" data-id="' + id + '">' + esc(on ? x.added : x.add) + '</button>' : '<a class="pm-add pm-add-l" href="#p-' + id + '">' + esc(x.more) + '</a>') + '</article>'; }).join('');
    fitNames(g);
    g.querySelectorAll('.pm-add[data-id]').forEach(function (b) { b.onclick = function () { addToBasket(b.dataset.id, function () { var on = inBasket(b.dataset.id); b.classList.toggle('on', on); b.textContent = on ? t().added : t().add; }); }; });
  }

  /* ---------- #faq-shop ---------- */
  var F = { g: 'all', q: '' };
  function renderFaq() {
    var s = sec('faq-shop'); if (!s) return; var w = s.querySelector('.pm-wrap'), x = t(), G = FAQ[L()];
    w.innerHTML = head('faq-shop', x.faqK, x.faqS) +
      '<div class="pm-tools pm-ftools"><label class="pm-srch pm-srch-l">' + ico('search', 18) + '<input type="search" id="pmFq" placeholder="' + esc(x.faqQ) + '" aria-label="' + esc(x.faqQ) + '" value="' + esc(F.q) + '" autocomplete="off"></label>' +
      '<div class="pm-chips">' + [['all', x.all]].concat(G.map(function (g) { return [g[0], g[1]]; })).map(function (c) { return '<button type="button" class="pm-chip" data-fg="' + c[0] + '" aria-pressed="' + (F.g === c[0]) + '">' + esc(c[1]) + '</button>'; }).join('') + '</div></div>' +
      '<div class="pm-faq" id="pmFaq">' + G.map(function (g, gi) { return (gi === 3 ? strip(['marine', 'gluta', 'postburn', 'balance', 'ananas']) : '') + '<section class="pm-fg" data-g="' + g[0] + '"><h2>' + esc(g[1]) + '</h2>' + g[2].map(function (qa) { return '<details class="pm-qa" data-s="' + esc(norm(qa[0] + ' ' + qa[1])) + '"><summary><span>' + esc(qa[0]) + '</span><i aria-hidden="true"></i></summary><div class="pm-ans">' + fill(qa[1]) + '</div></details>'; }).join('') + '</section>'; }).join('') +
      '<div class="pm-empty" id="pmFqNone" hidden>' + ico('search', 36) + '<h2>' + esc(x.faqNone) + '</h2><p>' + esc(x.faqNoneS) + '</p><a class="pm-btn pm-red" href="#contact">' + esc(x.pg.contact) + '</a></div></div>' + helpBox();
    var apply = function () { var qq = norm(F.q.trim()), any = 0;
      w.querySelectorAll('.pm-fg').forEach(function (sg) { var n = 0; sg.hidden = F.g !== 'all' && sg.dataset.g !== F.g;
        sg.querySelectorAll('.pm-qa').forEach(function (d) { var ok = !qq || d.dataset.s.indexOf(qq) >= 0; d.hidden = !ok; if (ok) n++; if (qq && ok) d.open = true; });
        if (n === 0) sg.hidden = true; if (!sg.hidden) any++; });
      w.querySelector('#pmFqNone').hidden = !!any; };
    w.querySelector('#pmFq').oninput = function (e) { F.q = e.target.value; apply(); };
    w.querySelectorAll('[data-fg]').forEach(function (b) { b.onclick = function () { F.g = b.dataset.fg; w.querySelectorAll('[data-fg]').forEach(function (y) { y.setAttribute('aria-pressed', String(y === b)); }); apply(); }; });
    apply(); bindCommon(w);
  }

  /* ---------- #original ---------- */
  function renderOrig() {
    var s = sec('original'); if (!s) return; var w = s.querySelector('.pm-wrap'), x = t(), icons = ['name', 'batch', 'date', 'seal', 'inv'];
    w.innerHTML = head('original', x.origK, x.origS) +
      '<h2 class="pm-h2">' + esc(x.origCheckH) + '</h2><ol class="pm-checks">' + x.orig.map(function (o, i) { return '<li><span class="pm-ci">' + ico(icons[i], 26) + '</span><b>' + esc(o[0]) + '</b><p>' + esc(o[1]) + '</p></li>'; }).join('') + '</ol>' + strip(['multi', 'magnesium', 'burn', 'sleep', 'spirulina']) +
      '<div class="pm-two"><div class="pm-panel"><h2>' + esc(x.chanH) + '</h2><p>' + esc(x.chanS) + '</p><ul class="pm-ticks">' + x.chan.map(function (c) { return '<li>' + ico('seal', 18) + '<span>' + esc(c).replace(PHONE, '<bdi dir="ltr">' + PHONE + '</bdi>').replace('Rebody.com', '<code class="pm-dom" dir="ltr">Rebody.com</code>') + '</span></li>'; }).join('') + '</ul></div>' +
      '<div class="pm-panel pm-warnp"><span class="pm-ci">' + ico('alert', 26) + '</span><h2>' + esc(x.doubtH) + '</h2><p>' + esc(x.doubtS) + '</p><div class="pm-help-a"><a class="pm-btn pm-wa" href="' + WA + '" target="_blank" rel="noopener">' + ico('wa', 18) + '<span>' + esc(x.wa) + '</span> <bdi dir="ltr">' + PHONE + '</bdi></a><a class="pm-btn pm-ghost" href="#contact">' + esc(x.pg.contact) + '</a></div></div></div>';
    bindCommon(w);
  }

  /* ---------- #contact ---------- */
  function hoursHtml() { var li = D.querySelectorAll('#ftHours li'); if (!li.length) return '';
    return '<div class="pm-panel pm-hours"><h2>' + ico('clock', 22) + '<span>' + esc(t().hours) + '</span></h2><ul>' + [].map.call(li, function (r) { var a = r.querySelector('span'), b = r.querySelector('b'); return '<li><span>' + esc(undash(a ? a.textContent : '')) + '</span><b>' + esc(undash(b ? b.textContent : '')) + '</b></li>'; }).join('') + '</ul></div>'; }
  function renderContact() {
    var s = sec('contact'); if (!s) return; var w = s.querySelector('.pm-wrap'), x = t();
    var fld = function (id, lab, inner, err, req) { return '<div class="pm-f"><label for="' + id + '">' + esc(lab) + (req ? ' <span class="pm-req" aria-hidden="true">*</span>' : '') + '</label>' + inner + (err ? '<small class="pm-err" id="' + id + 'E" hidden>' + esc(err) + '</small>' : '') + '</div>'; };
    w.innerHTML = head('contact', x.ctK, x.ctS) +
      '<div class="pm-two pm-ct2"><form class="pm-panel pm-form" id="pmForm" novalidate><h2>' + esc(x.formH) + '</h2><p>' + esc(x.formS) + '</p>' +
        fld('pmFn', x.fName, '<input id="pmFn" name="name" required aria-required="true" autocomplete="name" aria-describedby="pmFnE">', x.eName, 1) +
        fld('pmFp', x.fPhone, '<input id="pmFp" name="phone" type="tel" inputmode="tel" dir="ltr" autocomplete="tel" aria-describedby="pmFpE">', x.ePhone) +
        fld('pmFs', x.fSubj, '<select id="pmFs" name="subject" data-nice="1">' + x.subj.map(function (o) { return '<option>' + esc(o) + '</option>'; }).join('') + '</select>', '', 1) +
        fld('pmFm', x.fMsg, '<textarea id="pmFm" name="message" rows="5" required aria-required="true" aria-describedby="pmFmE"></textarea>', x.eMsg, 1) +
        '<button type="submit" class="pm-btn pm-red pm-send">' + ico('mail', 18) + '<span>' + esc(x.send) + '</span></button></form>' +
      '<div class="pm-side"><div class="pm-cards">' +
        '<a class="pm-cc" href="tel:' + PHONE + '"><span class="pm-ci">' + ico('phone', 24) + '</span><small>' + esc(x.call) + '</small><b dir="ltr">' + PHONE + '</b></a>' +
        '<a class="pm-cc" href="' + WA + '" target="_blank" rel="noopener"><span class="pm-ci">' + ico('wa', 24) + '</span><small>' + esc(x.wa) + '</small><b dir="ltr">' + PHONE + '</b></a>' +
        '<a class="pm-cc" href="mailto:' + MAIL + '"><span class="pm-ci">' + ico('mail', 24) + '</span><small>' + esc(x.mail) + '</small><b dir="ltr">' + MAIL + '</b></a></div>' +
        hoursHtml() + '<div class="pm-help-a"><a class="pm-btn pm-ghost" href="#faq-shop">' + esc(x.pg['faq-shop']) + '</a><button type="button" class="pm-btn pm-red" data-pm-book="1">' + esc(x.book) + '</button></div></div></div>';
    var f = w.querySelector('#pmForm');
    var bad = function (el, on) { el.setAttribute('aria-invalid', on ? 'true' : 'false'); var e = D.getElementById(el.id + 'E'); if (e) e.hidden = !on; return on; };
    f.onsubmit = function (e) { e.preventDefault(); var n = f.querySelector('#pmFn'), p = f.querySelector('#pmFp'), m = f.querySelector('#pmFm'), sj = f.querySelector('#pmFs');
      var ph = p.value.replace(/[\s()-]/g, '');
      var e1 = bad(n, n.value.trim().length < 2), e2 = bad(p, !!ph && !/^\+?\d{7,15}$/.test(ph)), e3 = bad(m, m.value.trim().length < 10);
      if (e1 || e2 || e3) { (e1 ? n : e2 ? p : m).focus(); return; }
      var body = [x.mName + n.value.trim(), ph ? x.mPhone + ph : '', x.mSubj + sj.value, '', m.value.trim()].filter(function (l, i) { return l || i === 3; }).join('\n');
      location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(x.mailSubj + sj.value) + '&body=' + encodeURIComponent(body); };
    f.querySelectorAll('input,textarea').forEach(function (el) { el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true') bad(el, false); }); });
    bindCommon(w);
  }

  /* ---------- product page: promises row + sticky bar ---------- */
  var bar, barId = '', pdpMO;
  function pdpId() { return (location.hash.match(/^#p-([\w-]+)/) || [])[1] || ''; }
  function promises() {
    var host = D.getElementById('pdp'); if (!host || H.dataset.page !== 'product') return; var grid = host.querySelector('.pdp-grid'); if (!grid) return;
    var k = L(), row = host.querySelector('.pm-prom');
    if (row && row.dataset.k === k && row.previousElementSibling === grid) return;
    if (row) row.remove();
    row = D.createElement('ul'); row.className = 'pm-prom'; row.dataset.k = k;
    row.innerHTML = t().prom.map(function (s, i) { return '<li><span class="pm-ci">' + ico(['truck', 'back', 'lock', 'seal'][i], 22) + '</span><span>' + latin(esc(s)) + '</span></li>'; }).join('');
    grid.parentNode.insertBefore(row, grid.nextSibling);
  }
  function mkBar() { if (bar) return bar; bar = D.createElement('div'); bar.className = 'pm-sbar'; bar.id = 'pmSbar'; bar.setAttribute('role', 'region'); bar.hidden = true; D.body.appendChild(bar); return bar; }
  function fillBar() { var id = pdpId(), p = prime().find(function (q) { return q.id === id; }); mkBar(); if (!p) { barId = ''; bar.hidden = true; return; }
    var x = t(), nm = pName(id), add = D.querySelector('#pdp #pdpAdd'), pr = priceTxt(id) || ((D.querySelector('#pdp .pp-row b') || {}).textContent || '').trim();
    var k = L() + id + pr + (add ? add.textContent : '');
    if (barId !== k) { barId = k;
      bar.setAttribute('aria-label', nm);
      bar.innerHTML = '<img src="' + pImg(p) + '" alt="" width="48" height="48"><div class="pm-sb-t"><b class="pm-fit" title="' + esc(nm) + '">' + esc(shortName(id)) + '</b>' + (pr ? '<small>' + esc(pr) + '</small>' : '') + '</div><div class="pm-sb-a">' +
        (add ? '<button type="button" class="pm-btn pm-red pm-sb-add' + (inBasketPdp() ? ' on' : '') + '">' + esc(inBasketPdp() ? x.added : x.add) + '</button>' : '') +
        '<a class="pm-btn pm-wa" href="' + WA + '?text=' + encodeURIComponent(x.waMsg + nm) + '" target="_blank" rel="noopener" aria-label="' + esc(x.waOrder) + '">' + ico('wa', 18) + '<span>' + esc(x.waOrder) + '</span></a></div>';
      if (!bar.hidden) fitNames(bar);
      var b = bar.querySelector('.pm-sb-add'); if (b) b.onclick = function () { var a = D.querySelector('#pdp #pdpAdd'); if (a) { a.click(); setTimeout(fillBar, 60); } };
    }
    place();
  }
  function inBasketPdp() { var a = D.querySelector('#pdp #pdpAdd'); return !!a && a.textContent.trim() === (tr('cart_added') || '').trim(); }
  function place() { if (!bar) return; var off = 10, vh = window.innerHeight;
    ['.mbar', '.apptab', '.cart-fab'].forEach(function (sel) { D.querySelectorAll(sel).forEach(function (el) { var cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position !== 'fixed') return; var r = el.getBoundingClientRect(); if (r.height < 1 || r.top >= vh || r.bottom < vh - 160) return;
      var br = bar.getBoundingClientRect(); if (!bar.hidden && br.width && (r.right < br.left || r.left > br.right)) return; off = Math.max(off, vh - r.top + 8); }); });
    bar.style.setProperty('--pm-b', Math.round(off) + 'px'); }
  function onScroll() { if (!bar) return; if (H.dataset.page !== 'product' || !pdpId()) { bar.hidden = true; return; }
    var add = D.querySelector('#pdp #pdpBuy') || D.querySelector('#pdp #pdpAdd') || D.querySelector('#pdp .pdp-price'), ft = D.querySelector('footer'), vh = window.innerHeight;
    var past = add ? add.getBoundingClientRect().bottom < 70 : window.scrollY > 500, foot = ft ? ft.getBoundingClientRect().top < vh - 40 : false;
    var show = past && !foot; if (bar.hidden === show) { bar.hidden = !show; if (show) { place(); fitNames(bar); } }
    bar.classList.toggle('in', show); }
  var raf = 0; function sched() { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; onScroll(); }); }
  function pdp() { if (H.dataset.page !== 'product') { if (bar) bar.hidden = true; return; }
    promises(); fillBar(); onScroll();
    var host = D.getElementById('pdp'); if (host && !host.__pmObs) { host.__pmObs = 1; pdpMO = new MutationObserver(function () { if (H.dataset.page === 'product') { promises(); fillBar(); } }); pdpMO.observe(host, { childList: true }); } }

  /* ---------- links: Prime page + footer ---------- */
  function primeLink() { var sh = D.getElementById('primeSec'); if (!sh) return; var x = t();
    var a = sh.querySelector('.pm-allp'), cats = sh.querySelector('#plxShop .sh-cats'), anchor = cats || sh.querySelector('#pxTabs');
    if (!anchor) return;
    if (a && a.parentNode.previousElementSibling === anchor && a.dataset.k === L()) return;
    if (a) a.parentNode.remove();
    var row = D.createElement('div'); row.className = 'pm-allrow';
    row.innerHTML = '<a class="pm-allp" href="#shop" data-k="' + L() + '">' + ico('box', 18) + '<span>' + esc(x.allP) + '</span> <small dir="ltr">' + prime().length + '</small>' + ico('arrow', 16) + '</a>';
    anchor.parentNode.insertBefore(row, anchor.nextSibling); }
  function footLinks() { var ft = D.querySelector('footer'); if (!ft) return; var x = t();
    var vis = function (el) { return el.offsetParent !== null; };
    var primes = [].slice.call(ft.querySelectorAll('a[href="#prime"]')), pa = primes.filter(vis)[0] || primes[0], after = pa && pa.closest('li');
    ['shop', 'original', 'faq-shop', 'contact'].forEach(function (k) {
      var mine = ft.querySelector('li[data-pm-fl="' + k + '"]');
      var other = [].some.call(ft.querySelectorAll('a[href="#' + k + '"]'), function (a) { return !a.closest('[data-pm-fl]'); });
      if (other) { if (mine) mine.remove(); return; }   /* the footer already links to this page: never duplicate */
      var host = k === 'contact' ? (ft.querySelector('#fPhone') || {}).parentNode : after && after.parentNode; if (!host) return;
      if (!mine) { mine = D.createElement('li'); mine.setAttribute('data-pm-fl', k); mine.className = 'pm-fl'; mine.innerHTML = '<a href="#' + k + '"></a>';
        if (k === 'contact') host.appendChild(mine); else host.insertBefore(mine, after.nextSibling); }
      if (k !== 'contact') after = mine;
      if (mine.firstChild.textContent !== x.fl[k]) mine.firstChild.textContent = x.fl[k]; });
  }

  /* ---------- wiring ---------- */
  var RENDER = { shop: renderShop, 'faq-shop': renderFaq, original: renderOrig, contact: renderContact };
  var lastK = {};
  function renderPage(p, force) { var k = L() + '|' + (H.dataset.cur || ''); if (!force && lastK[p] === k && D.getElementById(p) && D.getElementById(p).querySelector('.pm-hero')) return; lastK[p] = k; RENDER[p](); }
  function titles() { var I = window.I18N || {}; ['ar', 'en'].forEach(function (l) { if (!I[l]) return; PAGES.forEach(function (p) { var key = 'pg_' + p; if (!I[l][key]) I[l][key] = T[l].pg[p]; if (!I[l]['pgs_' + p]) I[l]['pgs_' + p] = ''; }); }); }
  function onPage() { var p = H.dataset.page;
    if (PAGES.indexOf(p) >= 0) { renderPage(p); if (p === 'shop') shopGrid();
      /* the router scrolls to the section element itself; start these pages at the very top instead */
      if (location.hash.slice(1) === p) setTimeout(function () { if (H.dataset.page === p) scrollTop(); }, 260); }
    pdp(); primeLink(); footLinks(); }
  var kick = 0;
  function init() {
    titles();
    PAGES.forEach(sec);
    PAGES.forEach(function (p) { renderPage(p, true); });
    footLinks(); primeLink();
    var h = location.hash.slice(1);
    /* the router ran before these sections existed: nudge it (a few tries while the page is still loading, never a loop) */
    if (PAGES.indexOf(h) >= 0 && !kick) { kick = 1; var tries = 0, nudge = function () { if (location.hash.slice(1) !== h || H.dataset.page === h || tries++ >= 8) return; window.dispatchEvent(new HashChangeEvent('hashchange')); setTimeout(nudge, 600); }; setTimeout(nudge, 120); }
    if (H.dataset.page === 'product') pdp();
    window.addEventListener('rb:page', function () { setTimeout(onPage, 30); });
    window.addEventListener('hashchange', function () { setTimeout(onPage, 700); });
    window.addEventListener('scroll', sched, { passive: true });
    var rt = 0; window.addEventListener('resize', function () { place(); sched(); clearTimeout(rt); rt = setTimeout(function () { fitNames(); }, 150); });
    new MutationObserver(function (m) { var lang = m.some(function (r) { return r.attributeName === 'lang' || r.attributeName === 'data-cur'; });
      if (lang) { setTimeout(function () { PAGES.forEach(function (p) { renderPage(p, true); }); if (H.dataset.page === 'shop') shopGrid(); barId = ''; onPage(); }, 80); } })
      .observe(H, { attributes: true, attributeFilter: ['lang', 'data-cur'] });
    var ps = D.getElementById('primeSec'); if (ps) { var q = 0; new MutationObserver(function (ms) { if (ms.every(function (r) { var t = r.target; return t && t.closest && t.closest('#pmGrid'); })) return; if (q) return; q = 1; requestAnimationFrame(function () { q = 0; primeLink(); if (H.dataset.page === 'shop') shopGrid(); }); }).observe(ps, { childList: true, subtree: true }); }
    var ft = D.querySelector('footer'); if (ft) { var fq = 0; new MutationObserver(function () { if (fq) return; fq = 1; requestAnimationFrame(function () { fq = 0; footLinks(); }); }).observe(ft, { childList: true, subtree: true }); }
  }
  (function wait(n) { if (window.REBODY && window.REBODY.prime && window.I18N && D.querySelector('main')) init(); else if (n < 300) setTimeout(function () { wait(n + 1); }, 50); })(0);
})();
