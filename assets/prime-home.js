/* =====================================================================
   Rebody Shop (#prime) home page — Dr. Nutrition-style layout (13 Dec 2026, طارق)
   Order: hero slider + 2 side banners · category circles · rails (best seller, new, one per category)
   with a full-width banner and two half banners spread between them · shop by discount (only when the
   data has real old prices) · shop by brand · WhatsApp banner.
   - Data: window.REBODY.prime / .xoffers (prime-x.js) + window.I18N names. Nothing invented.
   - Cart: every button clicks the existing #pxGrid card button (app.js owns the basket), «التفاصيل»
     clicks that card's unified details button (plan-x detail window).
   - Renders on route / language / currency change only; idempotent (signature check).
   - Own class names (phx-*) so other scripts do not restyle or re-wire these cards.
   ===================================================================== */
(function () {
  'use strict';
  var D = document, H = D.documentElement;
  var BADGE = { marine: 'best', ananas: 'best', control: 'best', multi: 'new', gluta: 'new', greencoffee: 'new' };
  var BEST = ['marine', 'ananas', 'control'], NEW = ['multi', 'gluta', 'greencoffee'];
  var CATS = ['collagen', 'beauty', 'drinks', 'tea'];
  var CAT_IMG = { collagen: 'marine', beauty: 'gluta', drinks: 'ananas', tea: 'balance' };

  var TX = {
    ar: {
      shop: 'تسوق الآن', add: 'إضافة', added: 'في السلة', buy: 'اشترِ الآن', det: 'التفاصيل', more: 'عرض المزيد', less: 'عرض أقل',
      best: 'الأكثر مبيعًا', nw: 'جديد', cats: 'تسوق حسب الفئة', x: 'العروض', all: 'كل المنتجات',
      disc: 'تسوق حسب الخصم', upto: 'حتى', explore: 'استكشف', brands: 'تسوق بالعلامة التجارية', beauty: 'براندات التجميل',
      prev: 'السابق', next: 'التالي', slide: 'الشريحة', allT: 'كل منتجات متجر ريبودي', allS: 'الكولاجين والمكملات والقهوة والشاي في مكان واحد.',
      sheetD: 'علامة للعناية بالبشرة.', sheetAsk: 'اسأل عن توفّره عبر واتساب', sheetMsg: 'مرحبًا، أسأل عن توفّر منتجات {b} في متجر ريبودي.', close: 'إغلاق',
      chips: { all: 'الكل', collagen: 'الكولاجين', beauty: 'المكملات', drinks: 'المشروبات', tea: 'الشاي' },
      wa: 'تواصـل معنا على واتساب', waS: 'اسأل فريق متجر ريبودي عن أي منتج أو طلب. الرقم الموحد للاتصال وواتساب', waB: 'تواصل على واتساب',
      cat: { collagen: 'الكولاجين', beauty: 'المكملات والفيتامينات', drinks: 'مشروبات ريبودي اليومية', tea: 'شاي ريبودي' },
      catS: { collagen: 'الكولاجين', beauty: 'المكملات', drinks: 'المشروبات', tea: 'شاي ريبودي' },
      fills: { all: ['كل منتجات متجر ريبودي', 'الكولاجين والمكملات والقهوة والشاي في مكان واحد.'], x: ['العروض', 'منتجات ريبودي معًا بسعر الباقة.'], col: ['باقات الكولاجين', 'الكولاجين مع قهوة أو شاي أو جلوتاثيون بسعر الباقة.'] },
      lines: { collagen: 'كولاجين ريبودي', beauty: 'مكملات ريبودي', drinks: 'مشروبات ريبودي اليومية', tea: 'شاي ريبودي', x: 'العروض' },
      slides: [
        { k: 'collagen', t: 'كولاجـين ريبودي', s: 'مارين كولاجين بيور ببتيد، ومالتي كولاجين السائل بنكهة البرتقال.', m: 'مارين كولاجين ومالتي كولاجين السائل.', img: ['marine', 'multi'] },
        { k: 'beauty', t: 'مكمـلات ريبودي', s: 'جلوتاثيون وبيوتين وفيتامينات متعددة في عبوات ريبودي.', m: 'جلوتاثيون وبيوتين وفيتامينات متعددة.', img: ['gluta', 'biotin', 'multivit'] },
        { k: 'tea', t: 'شاي ريبـودي', s: 'بالانس وديتوكس وفلو وسليب، 30 كيسًا في كل عبوة.', m: 'بالانس وديتوكس وفلو وسليب.', img: ['balance', 'detox', 'flow', 'sleep'] },
        { k: 'beauty', t: 'فيتامـينات ومعادن', s: 'أوميغا 3 وفيتامين د3 والمغنيسيوم والزنك من ريبودي.', m: 'أوميغا 3 وفيتامين د3 والمغنيسيوم والزنك.', img: ['omega3', 'd3', 'magnesium', 'zinc'] }
      ],
      side: [
        { k: 'drinks', t: 'قهـوة ريبودي', s: 'بوست بيرن وبريميوم جرين.', img: ['p_boost', 'greencoffee'] },
        { h: '#x', t: 'العـــروض', s: 'منتجات ريبودي معًا بسعر الباقة.', img: ['ananas', 'control'] }
      ],
      promo: { k: 'drinks', t: 'مشـروبات ريبودي اليومية', s: 'قهوة خضراء وأناناس وكنترول وبيرن، أظرف سريعة التحضير لروتينك اليومي.', img: ['greencoffee', 'p_boost', 'ananas', 'control', 'burn'] }
    },
    en: {
      shop: 'Shop now', add: 'Add', added: 'In basket', buy: 'Buy now', det: 'Details', more: 'Show more', less: 'Show less',
      best: 'Best sellers', nw: 'New', bBest: 'Best seller', cats: 'Shop by category', x: 'Offers', all: 'All products',
      disc: 'Shop by discount', upto: 'Up to', explore: 'Explore', brands: 'Shop by brand', beauty: 'Beauty brands',
      prev: 'Previous', next: 'Next', slide: 'Slide', allT: 'All our products', allS: 'Collagen, supplements, coffee and tea in one place.',
      sheetD: 'A skincare brand.', sheetAsk: 'Ask about availability on WhatsApp', sheetMsg: 'Hello, I would like to ask if {b} products are available at Rebody Shop.', close: 'Close',
      chips: { all: 'All', collagen: 'Collagen', beauty: 'Supplements', drinks: 'Drinks', tea: 'Tea' },
      wa: 'Chat with us on WhatsApp', waS: 'Ask the Rebody Shop team about any product or order. One number for calls and WhatsApp', waB: 'Chat on WhatsApp',
      cat: { collagen: 'Collagen', beauty: 'Supplements & vitamins', drinks: 'Rebody daily drinks', tea: 'Rebody Tea' },
      catS: { collagen: 'Collagen', beauty: 'Supplements', drinks: 'Drinks', tea: 'Rebody Tea' },
      fills: { all: ['All Rebody Shop products', 'Collagen, supplements, coffee and tea in one place.'], x: ['Offers', 'Rebody products together at a bundle price.'], col: ['Collagen bundles', 'Collagen with coffee, tea or glutathione at a bundle price.'] },
      lines: { collagen: 'Rebody Collagen', beauty: 'Rebody Supplements', drinks: 'Rebody daily drinks', tea: 'Rebody Tea', x: 'Offers' },
      slides: [
        { k: 'collagen', t: 'Rebody Collagen', s: 'Marine Collagen Pure Peptide and orange-flavoured liquid Multi Collagen.', m: 'Marine Collagen and liquid Multi Collagen.', img: ['marine', 'multi'] },
        { k: 'beauty', t: 'Rebody Supplements', s: 'Glutathione, biotin and multivitamins in Rebody packs.', m: 'Glutathione, biotin and multivitamins.', img: ['gluta', 'biotin', 'multivit'] },
        { k: 'tea', t: 'Rebody Tea', s: 'Balance, Detox, Flow and Sleep — 30 tea bags per pack.', m: 'Balance, Detox, Flow and Sleep teas.', img: ['balance', 'detox', 'flow', 'sleep'] },
        { k: 'beauty', t: 'Vitamins & minerals', s: 'Omega-3, vitamin D3, magnesium and zinc from Rebody.', m: 'Omega-3, vitamin D3, magnesium and zinc.', img: ['omega3', 'd3', 'magnesium', 'zinc'] }
      ],
      side: [
        { k: 'drinks', t: 'Rebody Coffee', s: 'Boost Burn and Premium Green.', img: ['p_boost', 'greencoffee'] },
        { h: '#x', t: 'Offers', s: 'Rebody products together at a bundle price.', img: ['ananas', 'control'] }
      ],
      promo: { k: 'drinks', t: 'Rebody daily drinks', s: 'Green coffee, Pineapple, Control and Burn — quick-mix sachets for your daily routine.', img: ['greencoffee', 'p_boost', 'ananas', 'control', 'burn'] }
    }
  };

  /* DEMO — the owner must confirm which beauty brands Rebody Shop really sells (and get prices, photos,
     logo permission) before this block goes live. Names only: no logos, products, prices or claims.
     List: the 12 brands the owner picked on 13 Dec 2026 (all demo), all shown, in this order. */
  var BEAUTY_BRANDS = [
    ['سيرافي', 'CeraVe'], ['لاروش بوزيه', 'La Roche-Posay'], ['بيوديرما', 'Bioderma'], ['فيشي', 'Vichy'], ['يوسيرين', 'Eucerin'], ['أفين', 'Avène'],
    ['ذا أوردينري', 'The Ordinary'], ['نيوتروجينا', 'Neutrogena'], ['سيتافيل', 'Cetaphil'], ['إس في آر', 'SVR'], ['يورياج', 'Uriage'], ['نوكس', 'Nuxe']
  ];

  /* display names: the part before the comma, shortened where it still does not fit a card */
  var SHORT = {
    ar: { marine: 'ريبودي مارين كولاجين', multi: 'ريبودي مالتي كولاجين', biotin: 'ريبودي بيوتين', multivit: 'ريبودي مالتي فيتامين', omega3: 'ريبودي أوميغا 3', zinc: 'ريبودي زنك', magnesium: 'ريبودي ماغنيسيوم', ashwagandha: 'ريبودي أشواجندا', postburn: 'ريبودي بوست بيرن', greencoffee: 'ريبودي بريميوم جرين', ananas: 'ريبودي أناناس', control: 'ريبودي كنترول', burn: 'ريبودي بيرن' },
    en: { marine: 'Rebody Marine Collagen', multi: 'Rebody Multi Collagen', biotin: 'Rebody Biotin', multivit: 'Rebody Multivitamin', omega3: 'Rebody Omega-3', zinc: 'Rebody Zinc', magnesium: 'Rebody Magnesium', ashwagandha: 'Rebody Ashwagandha', postburn: 'Rebody Boost Burn', greencoffee: 'Rebody Premium Green', ananas: 'Rebody Ananas', control: 'Rebody Control', burn: 'Rebody Burn' }
  };
  /* generic skincare icon (a pump bottle), the same for every brand: no brand logos */
  var SKIN_ICO = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3h4M12 3v3M9 6h6v3H9z"/><rect x="7" y="9" width="10" height="12" rx="3"/><path d="M10 14h4"/></svg>';
  function isAr() { return (H.lang || '').slice(0, 2) === 'ar'; }
  function L() { return isAr() ? 'ar' : 'en'; }
  function x() { return TX[L()]; }
  function tr(k) { var T = window.I18N || {}, l = (H.lang || 'en').slice(0, 2); return (T[l] && T[l][k]) || (T.en && T.en[k]) || ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function prime() { return (window.REBODY && window.REBODY.prime) || []; }
  function prod(id) { return prime().filter(function (p) { return p.id === id; })[0]; }
  function img(id) { var p = prod(id) || ((window.REBODY && window.REBODY.primeAll) || []).filter(function (q) { return q.id === id; })[0]; return 'assets/products/' + ((p && p.img) || id) + '.webp'; }
  function short(id) { return SHORT[L()][id] || tr('pr_' + id).split(/،|, /)[0]; }
  function catName(c) { return x().cat[c] || tr('px_' + c); }
  function gridBtn(id) { return D.querySelector('#pxGrid [data-shop="p:' + id + '"]'); }
  function inCart(id) { var b = gridBtn(id); return !!(b && b.textContent.trim() === tr('cart_added').trim()); }
  function money(v) { var cur = H.dataset.cur || 'SAR', sym = { GBP: '£', EUR: '€', SAR: '⃁ ', AED: '⃃ ' }[cur] || ''; return '⁦' + sym + Math.round(v).toLocaleString('en') + '⁩'; }
  function price(p) { var b = gridBtn(p.id), c = b && b.closest('.px-card'), el = c && c.querySelector('.px-pr b'); if (el && el.textContent.trim()) return el.textContent.trim();
    var cur = H.dataset.cur || 'SAR', v = p.price && p.price[cur]; return v ? money(v) : ''; }
  function offPct(pr) { return pr && pr.wSAR > pr.SAR ? Math.round((pr.wSAR - pr.SAR) / pr.wSAR * 100) : 0; }

  /* ---------- pieces ---------- */
  function stage(ids, cls) { return '<span class="phx-stage' + (cls ? ' ' + cls : '') + '" data-n="' + ids.length + '">' + ids.map(function (id, i) { return '<img src="' + img(id) + '" alt="" style="--i:' + i + '" loading="' + (cls === 'eager' ? 'eager' : 'lazy') + '"' + (cls === 'eager' && i === 0 ? ' fetchpriority="high"' : '') + ' width="400" height="400">'; }).join('') + '</span>'; }
  function go(b) { return b.h ? 'href="' + b.h + '"' : 'href="#prime" data-go="' + b.k + '"'; }
  function k3(t) { return isAr() ? String(t).replace(/ـ+/g, 'ـــ') : t; }
  function banner(b, cls, tag, eager) {
    return '<a class="phx-bn ' + cls + '" ' + go(b) + '>' + stage(b.img, eager ? 'eager' : '') +
      '<span class="phx-bt"><' + tag + ' class="phx-fit">' + esc(k3(b.t)) + '</' + tag + '><span class="phx-bs' + (b.m ? ' phx-bs-d' : '') + '">' + esc(b.s) + '</span>' + (b.m ? '<span class="phx-bs phx-bs-m">' + esc(b.m) + '</span>' : '') + '<span class="phx-cta">' + esc(x().shop) + '</span></span></a>';
  }
  function head(t) { return '<div class="phx-h"><h2 class="phx-fit">' + esc(t) + '</h2></div>'; }

  function card(p) {
    var k = BADGE[p.id], off = offPct(p.price), ar = isAr(), c = inCart(p.id), t = x();
    var bd = (off ? '<em class="phx-bdg off">⁦−' + off + '%⁩</em>' : '') + (k ? '<em class="phx-bdg ' + k + '">' + esc(k === 'best' ? (t.bBest || t.best) : t.nw) + '</em>' : '');
    var old = off && p.price['w' + (H.dataset.cur || 'SAR')] ? '<s>' + esc(money(p.price['w' + (H.dataset.cur || 'SAR')])) + '</s>' : '';
    return '<article class="phx-card" data-id="' + p.id + '"><a class="phx-fig" href="#p-' + p.id + '" tabindex="-1" aria-hidden="true"><img src="' + img(p.id) + '" alt="" loading="lazy" width="300" height="300">' + (bd ? '<span class="phx-bdgs">' + bd + '</span>' : '') + '</a>' +
      '<div class="phx-tx"><small class="phx-cat">' + esc(catName(p.cat)) + '</small><a class="phx-n phx-fit" href="#p-' + p.id + '" title="' + esc(tr('pr_' + p.id)) + '">' + esc(short(p.id)) + '</a><span class="phx-i phx-fit" data-min="11">' + esc(tr('pd_' + p.id)) + '</span><b class="phx-pr">' + esc(price(p)) + old + '</b></div>' +
      '<div class="phx-act"><button type="button" class="phx-add' + (c ? ' on' : '') + '" data-a="add">' + esc(c ? t.added + ' ✓' : t.add) + '</button><button type="button" class="phx-go" data-a="go">' + esc(t.buy) + '<i class="phx-arw"> ' + (ar ? '↖' : '↗') + '</i></button><button type="button" class="phx-det" data-a="det">' + esc(t.det) + ' ' + (ar ? '←' : '→') + '</button></div></article>';
  }
  /* fills a short rail up to a full row with one wide tile (photos of products NOT in the row) */
  /* fills a short rail up to a full row with one wide tile; each filler is used once, with its own photos (none from its row) */
  var FILLS = { best: ['all', '#shop', ['multi', 'biotin', 'balance']], nw: ['x', '#x', ['ananas', 'control', 'detox']], collagen: ['col', '#x', ['greencoffee', 'flow', 'gluta']] };
  function fillTile(key, n) {
    var t = x(), f = FILLS[key]; if (!f) return '';
    return '<a class="phx-fill" href="' + f[1] + '" style="--span:' + n + '">' + stage(f[2].filter(function (id) { return prod(id); })) + '<span class="phx-bt"><b class="phx-fit">' + esc(k3(kash(t.fills[f[0]][0]))) + '</b><span class="phx-bs">' + esc(t.fills[f[0]][1]) + '</span><span class="phx-cta">' + esc(t.shop) + '</span></span></a>';
  }
  function rail(id, title, list) {
    var t = x(), ids = list.map(function (p) { return p.id; }), extra = list.length > 4;
    var miss = list.length < 4 ? 4 - list.length : 0;
    return '<section class="phx-sec phx-rail" id="phx-r-' + id + '">' + head(title) + '<div class="phx-grid" data-open="0">' +
      list.map(card).join('') + (miss ? fillTile(id, miss) : '') + '</div>' +
      (extra ? '<button type="button" class="phx-more" data-a="more" aria-expanded="false">' + esc(t.more) + '</button>' : '') + '</section>';
  }

  function hero() {
    var t = x(), ar = isAr();
    var sl = t.slides.map(function (s, i) { return '<div class="phx-sl' + (i ? '' : ' on') + '" role="group" aria-roledescription="slide" aria-label="' + esc(t.slide + ' ' + (i + 1)) + '"' + (i ? ' aria-hidden="true"' : '') + '>' + banner(s, 'phx-bn-hero', i ? 'h2' : 'h1', !i) + '</div>'; }).join('');
    var dots = t.slides.map(function (s, i) { return '<button type="button" data-a="dot" data-i="' + i + '" aria-label="' + esc(t.slide + ' ' + (i + 1)) + '"' + (i ? '' : ' aria-current="true"') + '></button>'; }).join('');
    return '<section class="phx-hero"><div class="phx-slider" aria-roledescription="carousel" aria-label="' + esc(tr('nav_prime') || 'Rebody Shop') + '"><div class="phx-track">' + sl + '</div>' +
      '<div class="phx-nav"><button type="button" class="phx-arr" data-a="prev" aria-label="' + esc(t.prev) + '">' + (ar ? '›' : '‹') + '</button><span class="phx-dots">' + dots + '</span><button type="button" class="phx-arr" data-a="next" aria-label="' + esc(t.next) + '">' + (ar ? '‹' : '›') + '</button></div></div>' +
      '<div class="phx-side">' + t.side.map(function (b) { return banner(b, 'phx-bn-mini', 'h3'); }).join('') + '</div></section>';
  }
  function circles() {
    var t = x(), items = CATS.filter(function (c) { return prime().some(function (p) { return p.cat === c; }); }).map(function (c) { return ['data-go="' + c + '" href="#prime"', CAT_IMG[c], t.catS[c]]; });
    items.push(['href="#x"', 'control', t.x]); items.push(['href="#shop"', 'multi', t.all]);
    return '<section class="phx-sec phx-cats" aria-label="' + esc(t.cats) + '"><div class="phx-cr">' + items.map(function (it) { return '<a class="phx-c" ' + it[0] + '><span class="phx-ci"><img src="' + img(it[1]) + '" alt="" loading="lazy" width="120" height="120"></span><b>' + esc(it[2]) + '</b></a>'; }).join('') + '</div></section>';
  }
  function bundleBanner(id) {
    var R = window.REBODY || {}, o = (R.xoffers || []).filter(function (q) { return q.id === id && q.items.every(function (i) { return prod(i); }); })[0]; if (!o) return '';
    return '<section class="phx-sec phx-bsec">' + banner({ h: '#x', t: kash(tr('xb_' + o.id)), s: o.items.map(short).join(' + '), img: o.items.slice(0, 4) }, 'phx-bn-half', 'h3') + '</section>';
  }
  /* only from real old prices in the data (Rebody X bundles today); nothing shown when there are none */
  function discounts() {
    var R = window.REBODY || {}, t = x(), g = {}, order = [];
    (R.xoffers || []).forEach(function (o) { if (!o.items.every(function (i) { return prod(i); })) return; var p = offPct(o.price); if (!p) return;
      if (!g[o.tag]) { g[o.tag] = { max: 0, imgs: [] }; order.push(o.tag); } g[o.tag].max = Math.max(g[o.tag].max, p);
      o.items.forEach(function (i) { if (g[o.tag].imgs.indexOf(i) < 0 && g[o.tag].imgs.length < 3) g[o.tag].imgs.push(i); }); });
    if (!order.length) return '';
    return '<section class="phx-sec phx-disc">' + head(t.disc) + '<div class="phx-dg" style="--n:' + order.length + '">' + order.map(function (k) {
      return '<a class="phx-dt" href="#x"><span class="phx-dfig">' + stage(g[k].imgs) + '<em class="phx-bdg off">' + esc(t.upto) + ' ⁦' + g[k].max + '%⁩</em></span><span class="phx-dtx"><b>' + esc(({ fit: t.cat.drinks, collagen: t.cat.collagen })[k] || tr('xx_' + k)) + '</b><span class="phx-cta">' + esc(t.explore) + '</span></span></a>'; }).join('') + '</div></section>';
  }
  function brands() {
    var t = x(), ar = isAr();
    var own = CATS.filter(function (c) { return prime().some(function (p) { return p.cat === c; }); }).map(function (c) { return ['data-go="' + c + '" href="#prime"', prime().filter(function (p) { return p.cat === c; }).slice(0, 2).map(function (p) { return p.id; }), t.lines[c]]; });
    own.push(['href="#x"', ['ananas', 'greencoffee'], t.lines.x]);
    var bb = BEAUTY_BRANDS.map(function (b, i) { var n = ar ? b[0] : b[1]; return '<button type="button" class="phx-bb" data-brand="' + esc(n) + '"><span class="phx-bbi" aria-hidden="true">' + SKIN_ICO + '</span><span class="phx-bbn">' + esc(n) + '</span></button>'; }).join('');
    return '<section class="phx-sec phx-brands">' + head(t.brands) +
      '<div class="phx-own">' + own.map(function (o) { return '<a class="phx-ob" ' + o[0] + '>' + stage(o[1]) + '<span class="phx-obt"><b>' + esc(o[2]) + '</b></span></a>'; }).join('') + '</div>' +
      /* DEMO block — owner to confirm the brand list (see BEAUTY_BRANDS) */
      '<div class="phx-bbw" data-demo="owner-confirm"><h3 class="phx-h3">' + esc(t.beauty) + '</h3><div class="phx-bbg">' + bb + '</div></div></section>';
  }
  function whatsapp() {
    var t = x();
    return '<section class="phx-sec"><a class="phx-bn phx-bn-wa" href="https://wa.me/966920031511" target="_blank" rel="noopener">' + stage(['marine', 'balance', 'ananas', 'gluta']) +
      '<span class="phx-bt"><h3 class="phx-fit">' + esc(k3(t.wa)) + '</h3><span class="phx-bs">' + esc(t.waS) + ' <bdi dir="ltr">920031511</bdi></span><span class="phx-cta">' + esc(t.waB) + '</span></span></a></section>';
  }
  /* one tatweel in the longest Arabic word, legal spot only (same rules as kashida.js) */
  function kash(s) {
    if (!isAr() || /ـ/.test(s)) return s; var NJ = 'اأإآٱدذرزوؤةىءـ', AL = 'اأإآٱ', ws = s.split(' '), bi = -1, bl = 0;
    ws.forEach(function (w, i) { if (/[ء-ي]/.test(w) && w.length > bl) { bl = w.length; bi = i; } }); if (bi < 0) return s;
    var w = ws[bi], ks = [];
    for (var k = 0; k < w.length - 1; k++) { var a = w[k], b = w[k + 1]; if (!/[ء-ي]/.test(a) || !/[ء-ي]/.test(b) || NJ.indexOf(a) >= 0 || AL.indexOf(b) >= 0 || b === 'ء') continue; if (/^(ال|لل)/.test(w) && k <= 1) continue; ks.push(k); }
    if (!ks.length) return s; var id = (w.length - 1) * 0.6, best = ks[0]; ks.forEach(function (k) { if (Math.abs(k - id) <= Math.abs(best - id)) best = k; });
    ws[bi] = w.slice(0, best + 1) + 'ـ' + w.slice(best + 1); return ws.join(' ');
  }

  /* order keeps a card rail between any two banner-like blocks (filler tiles count as banners) */
  function build() {
    var t = x(), P = prime(), by = function (ids) { return ids.map(prod).filter(Boolean); }, cat = function (c) { return P.filter(function (p) { return p.cat === c; }); };
    var R = function (c) { return rail(c, catName(c), cat(c)); };
    return hero() + circles() +
      rail('best', t.best, by(BEST)) + rail('nw', t.nw, by(NEW)) +
      R('beauty') +
      '<section class="phx-sec phx-fsec">' + banner(t.promo, 'phx-bn-full', 'h2') + '</section>' +
      R('drinks') +
      bundleBanner('double') +
      R('collagen') + R('tea') +
      bundleBanner('beauty') +
      discounts() + brands() + whatsapp();
  }

  /* ---------- render ---------- */
  var sig = '';
  function host() { var s = D.getElementById('primeSec'); return s && s.querySelector(':scope > .wrap'); }
  function ensureAll() { if (!prime().length) return; var miss = prime().some(function (p) { return !gridBtn(p.id); }); if (miss) { var a = D.querySelector('#pxTabs [data-pf="all"]'); if (a) a.click(); } }
  function render() {
    if (H.dataset.page !== 'prime') return; var w = host(); if (!w || !prime().length || !window.I18N) return;
    ensureAll();
    var root = D.getElementById('phx'), s = L() + '|' + (H.dataset.cur || '') + '|' + prime().length;
    if (root && root.parentNode === w && sig === s) { sync(); return; }
    if (!root) { root = D.createElement('div'); root.id = 'phx'; root.addEventListener('click', onClick); bindSwipe(root); }
    if (root.parentNode !== w || w.firstElementChild !== root) w.insertBefore(root, w.firstElementChild);
    root.setAttribute('dir', isAr() ? 'rtl' : 'ltr');
    root.innerHTML = build(); sig = s; cur = 0;
    requestAnimationFrame(function () { fit(); if (window.rbKashida) setTimeout(window.rbKashida, 50); }); setTimeout(fit, 1200);
    play();
  }
  function sync() { var t = x(), ar = isAr();
    D.querySelectorAll('#phx .phx-card').forEach(function (c) { var id = c.dataset.id, on = inCart(id), b = c.querySelector('.phx-add'), txt = on ? t.added + ' ✓' : t.add; if (b.textContent !== txt) b.textContent = txt; b.classList.toggle('on', on);
      var p = prod(id), pr = c.querySelector('.phx-pr'), v = p ? price(p) : ''; if (pr && v && pr.firstChild && pr.firstChild.nodeType === 3 && pr.firstChild.data !== v) pr.firstChild.data = v; }); }
  function fit() { D.querySelectorAll('#phx .phx-fit').forEach(function (el) { el.style.removeProperty('font-size'); if (el.dataset.full) el.textContent = el.dataset.full; if (!el.clientWidth) return;
    var min = +el.dataset.min || 12, fs = parseFloat(getComputedStyle(el).fontSize) || 20, n = 0;
    while (el.scrollWidth > el.clientWidth + 1 && fs > min && n++ < 40) { fs -= 1; el.style.setProperty('font-size', fs + 'px', 'important'); }
    if (el.scrollWidth > el.clientWidth + 1 && el.classList.contains('phx-i')) { var parts = el.textContent.split(' · '); el.dataset.full = el.textContent;
      while (parts.length > 1 && el.scrollWidth > el.clientWidth + 1) { parts.shift(); el.textContent = parts.join(' · '); } } }); }

  /* ---------- actions ---------- */
  function scrollTo(k) { var r = D.getElementById('phx-r-' + k); if (!r) return; var rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (window.RBScrollTo && !rm) { try { window.RBScrollTo(r); return; } catch (e) {} }   /* motion.js (Lenis) owns smooth scroll */
    window.scrollTo({ top: r.getBoundingClientRect().top + scrollY - 90, behavior: 'auto' }); }
  function pxCard(id) { var b = gridBtn(id); if (!b) { ensureAll(); b = gridBtn(id); } return b; }
  function onClick(e) {
    var a = e.target.closest('[data-a],[data-go],[data-q],[data-brand]'); if (!a || !a.closest('#phx')) return;
    if (a.hasAttribute('data-brand')) { e.preventDefault(); brandSheet(a.getAttribute('data-brand'), a); return; }
    if (a.hasAttribute('data-go')) { e.preventDefault(); e.stopPropagation(); scrollTo(a.getAttribute('data-go')); return; }
    if (a.hasAttribute('data-q')) { searchShop(a.getAttribute('data-q')); return; }   /* link to #shop goes on normally */
    var act = a.getAttribute('data-a'), c = a.closest('.phx-card'), id = c && c.dataset.id; e.preventDefault(); e.stopPropagation();
    if (act === 'add' && id) { var b = pxCard(id); if (b) b.click(); setTimeout(sync, 120); return; }
    if (act === 'go' && id) { var b2 = pxCard(id); if (b2 && !inCart(id)) b2.click(); setTimeout(function () { location.hash = '#cart'; }, 150); return; }
    if (act === 'det' && id) { var b3 = pxCard(id), pc = b3 && b3.closest('.px-card'), d = pc && pc.querySelector('.ua-det'); if (d) d.click(); else location.hash = '#p-' + id; return; }
    if (act === 'more') { var g = a.previousElementSibling, open = g.getAttribute('data-open') !== '1'; g.setAttribute('data-open', open ? '1' : '0'); a.setAttribute('aria-expanded', open ? 'true' : 'false'); a.textContent = open ? x().less : x().more; return; }
    if (act === 'dot') { show(+a.getAttribute('data-i')); restart(); return; }
    if (act === 'prev' || act === 'next') { show(cur + (act === 'next' ? 1 : -1)); restart(); }
  }
  /* brand sheet: brand name, one neutral line, WhatsApp ask with the brand prefilled. No products or prices invented. */
  var sheetFrom = null;
  function brandSheet(name, from) {
    var t = x(), sh = D.getElementById('phxSheet'); sheetFrom = from || null;
    if (!sh) { sh = D.createElement('div'); sh.id = 'phxSheet'; sh.hidden = true; sh.setAttribute('data-lenis-prevent', ''); D.body.appendChild(sh);
      sh.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeSheet(); });
      D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sh.hidden) closeSheet(); }); }
    var msg = t.sheetMsg.replace('{b}', name);
    sh.setAttribute('dir', isAr() ? 'rtl' : 'ltr'); sh.setAttribute('lang', L());
    sh.innerHTML = '<div class="phx-sh-b" data-close></div><div class="phx-sh-p" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="phxShT">' +
      '<button type="button" class="phx-sh-x" data-close aria-label="' + esc(t.close) + '">✕</button>' +
      '<h3 id="phxShT"><bdi>' + esc(name) + '</bdi></h3><p>' + esc(t.sheetD) + '</p>' +
      '<a class="phx-sh-wa" href="https://wa.me/966920031511?text=' + encodeURIComponent(msg) + '" target="_blank" rel="noopener">' + esc(t.sheetAsk) + '</a></div>';
    sh.hidden = false; H.classList.add('mn-lock', 'phx-lock'); var pn = sh.querySelector('.phx-sh-p'); if (pn) pn.focus({ preventScroll: true });
  }
  function closeSheet() { var sh = D.getElementById('phxSheet'); if (!sh || sh.hidden) return; sh.hidden = true; H.classList.remove('phx-lock');
    if (!D.getElementById('plxDv') || D.getElementById('plxDv').hidden) H.classList.remove('mn-lock'); if (sheetFrom && sheetFrom.focus) sheetFrom.focus(); }

  /* #shop (all products, built by prime-more.js): short one-line chip labels and card names. Text only, idempotent. */
  function shopTidy() {
    if (H.dataset.page !== 'shop') return; var t = x();
    D.querySelectorAll('#shop .pm-chip[data-pc]').forEach(function (c) { var lab = t.chips[c.getAttribute('data-pc')], n = c.firstChild; if (!lab || !n) return;
      if (n.nodeType === 3) { if (n.data.trim() !== lab) n.data = lab + ' '; } else c.insertBefore(D.createTextNode(lab + ' '), n); });
    D.querySelectorAll('#shop .pm-card').forEach(function (c) { var b = c.querySelector('.pm-add[data-id]'), nm = c.querySelector('.pm-n'); if (!b || !nm) return;
      var s2 = short(b.getAttribute('data-id')); if (nm.textContent !== s2) nm.textContent = s2;
      nm.style.removeProperty('font-size'); var fs = parseFloat(getComputedStyle(nm).fontSize) || 15, k = 0;
      while (nm.scrollWidth > nm.clientWidth + 1 && fs > 12 && k++ < 20) { fs -= 1; nm.style.setProperty('font-size', fs + 'px', 'important'); }
      var pk = c.querySelector('.pm-pk'); if (pk && pk.clientWidth && !(pk.dataset.w == pk.clientWidth && pk.dataset.cut === pk.textContent)) {
        if (pk.dataset.full) pk.textContent = pk.dataset.full; else pk.dataset.full = pk.textContent;
        var parts = pk.textContent.split(' · '); while (parts.length > 1 && pk.scrollWidth > pk.clientWidth + 1) { parts.shift(); pk.textContent = parts.join(' · '); }
        if (pk.scrollWidth > pk.clientWidth + 1) { var cp = pk.textContent.split(/،|, /); if (cp.length > 1) pk.textContent = cp[0]; }
        pk.dataset.w = pk.clientWidth; pk.dataset.cut = pk.textContent; } });
  }
  var stq = 0; function shopSoon(ms) { if (stq) return; stq = setTimeout(function () { stq = 0; shopTidy(); }, ms || 150); }
  (function shopWatch(n) { var s = D.getElementById('shop'); if (!s) { if (n < 200) setTimeout(function () { shopWatch(n + 1); }, 100); return; }
    new MutationObserver(function () { if (H.dataset.page === 'shop') shopSoon(150); }).observe(s, { childList: true, subtree: true }); shopSoon(100); })(0);
  addEventListener('hashchange', function () { shopSoon(250); });

  function searchShop(q) { var n = 0; (function wait() { var i = D.getElementById('pmQ'); if (i && i.getClientRects().length) { i.value = q; i.dispatchEvent(new Event('input', { bubbles: true })); return; } if (n++ < 40) setTimeout(wait, 100); })(); }

  /* ---------- slider: opacity only; runs only while #prime is on screen ---------- */
  var cur = 0, timer = 0, hold = false;
  function slides() { return D.querySelectorAll('#phx .phx-sl'); }
  function show(i) { var S = slides(), n = S.length; if (!n) return; cur = (i + n) % n;
    S.forEach(function (s, k) { var on = k === cur; s.classList.toggle('on', on); if (on) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true'); s.querySelectorAll('a').forEach(function (l) { if (on) l.removeAttribute('tabindex'); else l.setAttribute('tabindex', '-1'); }); });
    D.querySelectorAll('#phx .phx-dots button').forEach(function (d, k) { if (k === cur) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); }); }
  function tick() { if (hold || D.hidden || H.dataset.page !== 'prime' || !D.getElementById('phx')) return; show(cur + 1); }
  function play() { clearInterval(timer); timer = 0; if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; timer = setInterval(tick, 6000); show(cur); }
  function restart() { play(); }
  function bindSwipe(root) {
    var sx = null, swiped = 0;
    root.addEventListener('pointerdown', function (e) { if (e.target.closest('.phx-slider')) sx = e.clientX; });
    root.addEventListener('pointerup', function (e) { if (sx == null) return; var dx = e.clientX - sx; sx = null; if (Math.abs(dx) < 40) return; swiped = Date.now(); var fwd = isAr() ? dx > 0 : dx < 0; show(cur + (fwd ? 1 : -1)); restart(); });
    root.addEventListener('click', function (e) { if (Date.now() - swiped < 400 && e.target.closest('.phx-slider')) { e.preventDefault(); e.stopPropagation(); } }, true);
    root.addEventListener('dragstart', function (e) { if (e.target.closest('.phx-slider')) e.preventDefault(); });
    root.addEventListener('mouseover', function (e) { hold = !!e.target.closest('.phx-slider'); });
    root.addEventListener('focusin', function (e) { if (e.target.closest('.phx-slider')) hold = true; });
    root.addEventListener('focusout', function () { hold = false; });
    root.addEventListener('mouseleave', function () { hold = false; });
  }

  /* ---------- triggers: route, language, currency (theme is pure CSS) ---------- */
  var q = 0; function later(ms) { if (q) return; q = setTimeout(function () { q = 0; render(); shopSoon(200); }, ms || 60); }
  new MutationObserver(function () { later(120); }).observe(H, { attributes: true, attributeFilter: ['lang', 'data-page', 'data-cur'] });
  addEventListener('hashchange', function () { later(120); });
  var rz = 0; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (H.dataset.page === 'prime') fit(); }, 200); });
  /* app.js may rebuild #primeSec (language switch): put the page back. Cheap checks only, no work while hidden. */
  var watched = null;
  function watch() { var s = D.getElementById('primeSec'); if (!s || s === watched) return; watched = s;
    new MutationObserver(function () { if (H.dataset.page !== 'prime') return; var r = D.getElementById('phx'), w = host(); if (!r || (w && w.firstElementChild !== r)) later(80); else syncSoon(); }).observe(s, { childList: true, subtree: true }); }
  setInterval(function () { if (D.hidden || H.dataset.page !== 'prime') return; watch(); var r = D.getElementById('phx'), w = host(); if (w && (!r || w.firstElementChild !== r)) later(10); }, 1500);
  var sq = 0; function syncSoon() { if (sq) return; sq = setTimeout(function () { sq = 0; if (D.getElementById('phx')) sync(); }, 150); }
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { if (D.getElementById('phx')) fit(); });
  (function wait(n) { if (window.REBODY && window.REBODY.prime && window.I18N && host()) { watch(); render(); } else if (n < 300) setTimeout(function () { wait(n + 1); }, 50); })(0);
  window.rbPrimeHome = render;
})();
