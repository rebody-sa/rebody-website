/* Rebody London — technology page, one device at a time.
   Every device gets its own full-height scene: the device turns as you scroll (a real 360° turntable for CRISTAL Pro,
   two real angles blended for CoolSculpting Elite, Ultherapy PRIME and Morpheus8, a 3D swing for the others),
   beside its name, maker, numbers, areas, linked treatments and a booking button.
   Built from window.RB_DEV after app.js fires 'rb:dev'; index.html and app.js stay untouched. */
(function () {
  var B = 'assets/devx/', PH = B + 'photos/';
  var V = {
    cristal: { k: 'sprite', sp: B + 'tt.webp', n: 40, cols: 5, w: 570, h: 501, bg: '#06120f', dark: 1 },
    coolsculpt: { k: 'pair', a: ['coolsculpt-1', 627, 1100, '#ffffff'], b: ['coolsculpt-2', 627, 1100, '#ffffff'] },
    emsculpt: { k: 'tilt', a: ['emsculpt', 691, 1100, '#ffffff'] },
    emtone: { k: 'tilt', a: ['emtone', 1288, 838, '#ffffff'] },
    venus: { k: 'tilt', a: ['venus-w', 653, 1100, '#ffffff'] },
    ulthera: { k: 'pair', a: ['ulthera-1-w', 826, 1100, '#ffffff'], b: ['ulthera-2-w', 826, 1100, '#ffffff'] },
    morpheus: { k: 'pair', a: ['morpheus', 634, 1100, '#ffffff'], b: ['morpheus-hp-w', 886, 1100, '#ffffff'] },
    gentlemax: { k: 'tilt', a: ['gentlemax-w', 1032, 609, '#ffffff'] },
    lumecca: { k: 'tilt', a: ['lumecca-w', 448, 777, '#ffffff'] },
    hydra: { k: 'tilt', a: ['hydra-w', 1050, 1100, '#ffffff'] },
    bodytite: { k: 'tilt', a: ['bodytite', 634, 1100, '#ffffff'] },
    inbody: { k: 'tilt', a: ['inbody', 627, 1100, '#ffffff'] }
  };
  var TX = {
    ar: { hint: 'مرّر لتدور الأجهزة', turn: 'دوران 360° حقيقي', two: 'زاويتان حقيقيتان من الشركة المصنّعة', one: 'صورة الشركة المصنّعة', none: 'صورة الجهاز قريبًا', of: 'من', all: 'كل الأجهزة', eyebrow: 'تقنيات ريبودي', title: 'أجهزة طبية عالمية، لكل هدف جهازه', sub: 'تعرّف على الأجهزة التي نستخدمها جهازًا جهازًا: ماذا يفعل كل جهاز، وأي المناطق يعالج، وكم تستغرق الجلسة.', n1: 'جهازًا طبيًا', n2: 'تخصصات', n3: 'شركات مصنّعة', start: 'ابدأ الجولة', pick: 'اختر التخصص', ch: 'التخصص', inside: 'في ريبودي', vids: 'فيديوهات من عيادة ريبودي', ctaT: 'لا تعرف أي جهاز يناسبك؟', ctaD: 'في الاستشارة نفحص المنطقة ونسمع هدفك، ثم يختار المختص الجهاز وعدد الجلسات المناسبة لك، للوجه أو البشرة أو الجسم.', drag: 'اسحب للتدوير', svc: 'الخدمات التي يُستخدم فيها', min: 'دقيقة', ses: 'جلسات', more: 'تفاصيل الخدمة', ba: 'قبل وبعد', open: 'اكتشف الجهاز', back: 'كل الأجهزة', rel: 'أجهزة أخرى قد تهمك', prev: 'الجهاز السابق', next: 'الجهاز التالي', svcS: 'اضغط على أي خدمة لمعرفة تفاصيلها وأسعارها.', baS: 'اسحب الخط لترى الفرق.', vidT: 'الفيديوهات', headsN: 'الرؤوس', pkN: 'الباقات', pkT: 'باقات وتركيبات', pkS: 'وفّر أكثر باختيار باقة جاهزة، أو اجمع الجهاز مع جهاز يكمّله.', pkGo: 'تفاصيل الباقة', comboT: 'تركيبات مقترحة مع أجهزة تكمّله', seeDev: 'شاهد الجهاز', plan: 'أضفها إلى خطتي', comboN: 'يحدد المختص التركيبة المناسبة لك وعدد الجلسات في الاستشارة. وفي «خطتي» تحصل على خصم 10% من 6 جلسات و15% من 10 جلسات.', moreN: 'خدمات أخرى', moreT: 'خدمات أخرى قد تهمك', relN: 'أجهزة مشابهة', from: 'من' },
    en: { hint: 'Scroll to turn each device', turn: 'Real 360° turntable', two: 'Two real angles from the manufacturer', one: 'Manufacturer photo', none: 'Device photo coming soon', of: 'of', all: 'All devices', eyebrow: 'Rebody technology', title: 'World-class medical devices, the right one for every goal', sub: 'Meet the devices we use, one by one: what each does, which areas it treats and how long a session takes.', n1: 'medical devices', n2: 'specialities', n3: 'manufacturers', start: 'Start the tour', pick: 'Choose a speciality', ch: 'Speciality', inside: 'at Rebody', vids: 'Videos from a Rebody clinic', ctaT: 'Not sure which device is right for you?', ctaD: 'At your consultation we assess the area and listen to your goal, then your specialist chooses the right device and number of sessions, for face, skin or body.', drag: 'Drag to turn', svc: 'Services that use it', min: 'min', ses: 'sessions', more: 'View service', ba: 'Before and after', open: 'Explore the device', back: 'All devices', rel: 'Other devices you may like', prev: 'Previous device', next: 'Next device', svcS: 'Tap a service to see its details and prices.', baS: 'Drag the line to see the difference.', vidT: 'Videos', headsN: 'Applicators', pkN: 'Packages', pkT: 'Packages and combinations', pkS: 'Save with a ready-made package, or pair the device with one that complements it.', pkGo: 'Package details', comboT: 'Suggested pairings with complementary devices', seeDev: 'See the device', plan: 'Add to my plan', comboN: 'Your specialist confirms the right combination and number of sessions at consultation. In “My plan” you get 10% off from 6 sessions and 15% off from 10.', moreN: 'More services', moreT: 'Other services you may like', relN: 'Similar devices', from: 'from' },
    fr: { hint: 'Faites défiler pour tourner', turn: 'Rotation réelle à 360°', two: 'Deux angles réels du fabricant', one: 'Photo du fabricant', none: 'Photo bientôt', of: 'sur', all: 'Tous les appareils', eyebrow: 'Technologie Rebody', title: 'Des appareils médicaux de référence, un pour chaque objectif', sub: 'Nos appareils un par un : ce qu’ils font, les zones traitées et la durée d’une séance.', n1: 'appareils', n2: 'spécialités', n3: 'fabricants', start: 'Commencer', pick: 'Choisir une spécialité', ch: 'Spécialité', inside: 'Chez Rebody', vids: 'Vidéos d’une clinique Rebody', ctaT: 'Quel appareil vous convient ?', ctaD: 'En consultation, nous examinons la zone et votre objectif, puis votre praticien choisit l’appareil et le nombre de séances, pour le visage, la peau ou le corps.', drag: 'Glissez pour tourner', svc: 'Soins qui l’utilisent', min: 'min', ses: 'séances', more: 'Voir le soin', ba: 'Avant / après', open: 'Découvrir l’appareil', back: 'Tous les appareils', rel: 'Autres appareils', prev: 'Appareil précédent', next: 'Appareil suivant', svcS: 'Touchez un soin pour voir détails et prix.', baS: 'Faites glisser la ligne.', vidT: 'Vidéos', headsN: 'Applicateurs', pkN: 'Forfaits', pkT: 'Forfaits et combinaisons', pkS: 'Économisez avec un forfait, ou associez l’appareil à un autre.', pkGo: 'Détails du forfait', comboT: 'Associations suggérées', seeDev: 'Voir l’appareil', plan: 'Ajouter à mon plan', comboN: 'Votre praticien confirme la combinaison en consultation. Dans « Mon plan » : -10 % dès 6 séances, -15 % dès 10.', moreN: 'Autres soins', moreT: 'D’autres soins pour vous', relN: 'Appareils similaires', from: 'dès' },
    de: { hint: 'Scrollen zum Drehen', turn: 'Echte 360°-Drehung', two: 'Zwei echte Herstellerwinkel', one: 'Herstellerfoto', none: 'Foto folgt', of: 'von', all: 'Alle Geräte', eyebrow: 'Rebody Technologie', title: 'Medizinische Spitzengeräte, für jedes Ziel das richtige', sub: 'Unsere Geräte einzeln: was sie tun, welche Zonen sie behandeln und wie lange eine Sitzung dauert.', n1: 'Geräte', n2: 'Fachbereiche', n3: 'Hersteller', start: 'Tour starten', pick: 'Fachbereich wählen', ch: 'Fachbereich', inside: 'Bei Rebody', vids: 'Videos aus einer Rebody-Klinik', ctaT: 'Welches Gerät passt zu Ihnen?', ctaD: 'In der Beratung prüfen wir die Zone und Ihr Ziel, dann wählt Ihre Fachkraft Gerät und Sitzungszahl, für Gesicht, Haut oder Körper.', drag: 'Ziehen zum Drehen', svc: 'Behandlungen mit diesem Gerät', min: 'Min.', ses: 'Sitzungen', more: 'Behandlung ansehen', ba: 'Vorher / nachher', open: 'Gerät entdecken', back: 'Alle Geräte', rel: 'Weitere Geräte', prev: 'Vorheriges Gerät', next: 'Nächstes Gerät', svcS: 'Tippen Sie auf eine Behandlung für Details und Preise.', baS: 'Ziehen Sie die Linie.', vidT: 'Videos', headsN: 'Applikatoren', pkN: 'Pakete', pkT: 'Pakete und Kombinationen', pkS: 'Sparen Sie mit einem Paket oder kombinieren Sie das Gerät.', pkGo: 'Paketdetails', comboT: 'Empfohlene Kombinationen', seeDev: 'Gerät ansehen', plan: 'Zu meinem Plan', comboN: 'Ihre Fachkraft bestätigt die Kombination in der Beratung. Im „Mein Plan“: 10 % ab 6, 15 % ab 10 Sitzungen.', moreN: 'Weitere Behandlungen', moreT: 'Weitere Behandlungen für Sie', relN: 'Ähnliche Geräte', from: 'ab' }
  };
  function lang() { var l = document.documentElement.lang || 'en'; return TX[l] ? l : 'en'; }
  function x(k) { return TX[lang()][k]; }
  function tr(k) { var T = window.I18N || {}, l = lang(); return (T[l] && T[l][k]) || (T.en && T.en[k]) || k; }
  function L(o) { return (o && (o[lang()] || o.en)) || ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function iso(s) { return lang() === 'ar' ? '⁦' + s + '⁩' : s; }

  function rng(v) { var m = /^(\d+)\s*[\u2012-\u2015-]\s*(\d+)$/.exec(String(v)); if (!m) return iso(String(v)); return lang() === 'ar' ? m[1] + ' إلى ' + m[2] : m[1] + ' to ' + m[2]; }
  function bigv(b) { var m = /^(\d+)\s*[\u2012-\u2015-]\s*(\d+)$/.exec(String(b)), ar = lang() === 'ar';
    if (m) return ar ? '<b dir="rtl">' + m[1] + ' إلى ' + m[2] + '</b>' : '<b dir="ltr">' + m[1] + ' to ' + m[2] + '</b>';
    return '<b dir="ltr">' + esc(b) + '</b>'; }
  function stage(d, v) {
    var drag = v ? '<span class="dxs-drag">' + esc(x('drag')) + ' ⟷</span>' : '';
    if (!v) return '<div class="dxs-stage dark dxs-none" style="--bg:#0f2a23"><div class="dxs-glyph">' + esc(d.tech) + '</div><span class="dxs-tag">' + esc(x('none')) + '</span></div>';
    var bg = v.k === 'sprite' ? v.bg : v.a[3], inner = '';
    if (v.k === 'sprite') inner = '<canvas class="dxs-cv" width="' + v.w + '" height="' + v.h + '" aria-label="' + esc(d.name) + '"></canvas>';
    else {
      inner = '<img class="dxs-a' + (v.cut ? ' cut' : '') + '" src="' + PH + v.a[0] + '.webp" width="' + v.a[1] + '" height="' + v.a[2] + '" alt="' + esc(d.name + ' — ' + d.maker) + '" loading="lazy" decoding="async">';
      if (v.k === 'pair') inner += '<img class="dxs-b" src="' + PH + v.b[0] + '.webp" width="' + v.b[1] + '" height="' + v.b[2] + '" alt="" loading="lazy" decoding="async">';
    }
    var tag = v.k === 'sprite' ? x('turn') : v.k === 'pair' ? x('two') : x('one');
    return '<div class="dxs-stage' + (v.dark ? ' dark' : '') + '" style="--bg:' + bg + '"><div class="dxs-glow"></div><div class="dxs-rot">' + inner + '</div><div class="dxs-sheen"></div><div class="dxs-floor"></div><span class="dxs-tag"><i></i>' + esc(tag) + '</span></div>';
  }

  function scene(d, i, n) {
    var v = V[d.id], tx = (d.tx || []).filter(function (id) { var T = window.I18N || {}; return T.en && T.en['t_' + id]; });
    return '<section class="dxs-scene" id="dxs-' + d.id + '" data-id="' + d.id + '"><div class="dxs-pin">' + stage(d, v) +
      '<div class="dxs-info"><div class="dxs-meta"><span class="dxs-num">' + iso(String(i + 1).padStart(2, '0') + ' / ' + n) + '</span><span class="dxs-grp">' + esc(tr('dg_' + d.g)) + '</span></div>' +
      '<h3 class="dxs-name" dir="' + (lang() === 'ar' ? 'rtl' : 'ltr') + '">' + esc(d.name) + '</h3><p class="dxs-maker">' + (d.nameEn ? '<b dir="ltr">' + esc(d.nameEn) + '</b> · ' : '') + (d.maker && d.maker !== '—' ? '<b dir="ltr">' + esc(d.maker) + '</b>' : '') + '<span>' + esc(d.tech) + '</span></p>' +
      '<div class="dxs-txt">' + esc(L(d.txt)) + '</div>' +
      '<div class="dxs-big">' + d.big.map(function (b, k) { return '<div>' + bigv(b) + '<span>' + esc(tr('dv_b' + (k + 1))) + '</span></div>'; }).join('') + '</div>' +
      '<div class="dxs-areas"><small>' + esc(tr('dv_areas')) + '</small><div class="dxs-achips">' + String(L(d.areas) || '').split(/\s*[،,]\s*/).filter(Boolean).map(function (a) { return '<span>' + esc(a) + '</span>'; }).join('') + '</div></div>' +
      (function () { var X = (window.RB_DX || {})[d.id], sp = X && X.specs ? X.specs.slice(0, 4) : []; if (!sp.length) return ''; return '<div class="dxs-feat">' + sp.map(function (f) { return '<div><i></i><b>' + esc(L(f[0])) + '</b><small>' + esc(L(f[1])) + '</small></div>'; }).join('') + '</div>'; })() +
      (tx.length ? '<a class="dxs-svc" href="#dv-' + d.id + '">' + esc(lang() === 'ar' ? (tx.length === 1 ? 'خدمة واحدة' : tx.length === 2 ? 'خدمتان' : tx.length + ' خدمات') + ' تعمل بهذا الجهاز' : tx.length + (tx.length === 1 ? ' treatment uses' : ' treatments use') + ' this device') + ' ' + (lang() === 'ar' ? '←' : '→') + '</a>' : '') +
      (false && tx.length ? '<div class="dxs-used"><small>' + esc(tr('dv_used')) + '</small><div>' + tx.map(function (id) { return '<a class="dv-chip" href="#t-' + id + '">' + esc(tr('t_' + id)) + ' ↗</a>'; }).join('') + '</div></div>' : '') +
      '<div class="dxs-acts"><a class="btn btn-coral dxs-more" href="#dv-' + d.id + '">' + esc(x('open')) + ' ' + (lang() === 'ar' ? '←' : '→') + '</a><button type="button" class="btn btn-line dxs-book" data-dxbook="' + (tx[0] || 'consult') + '">' + esc(tr('dv_book')) + ' ↗</button></div>' +
      '</div></div></section>';
  }

  function chapter(g, list) {
    var gs = (window.RB_DEV || {}).groups || [], n = gs.indexOf(g) + 1, f = list.filter(function (d) { return d.g === g; });
    return '<div class="dxs-ch" id="dxs-g-' + g + '"><div class="dxs-ch-in"><span class="dxs-ch-n">' + iso(String(n).padStart(2, '0')) + '</span><div><small>' + esc(x('ch')) + ' · ' + iso(n + ' / ' + gs.length) + '</small><h2>' + esc(tr('dg_' + g)) + '</h2><p dir="ltr">' + f.map(function (d) { return esc(d.name); }).join('  ·  ') + '</p></div></div></div>';
  }
  function timg(id) { var M = window.RB_MEDIA || {}, S = window.RB_STOCK || {}, k = (M.treat || {})[id] || (S.treat || {})[id], m = k && ((M.img || {})[k] || (S.img || {})[k]); return m ? (m.s800 || m.s || '') : ''; }
  var COMBO = {
    cristal: [['venus', { ar: 'تقليل الدهون ثم شد البشرة في المنطقة نفسها', en: 'Reduce fat, then tighten the skin over the same area' }], ['emsculpt', { ar: 'تقليل الدهون مع شدّ العضلة تحتها', en: 'Reduce fat and tone the muscle beneath it' }]],
    coolsculpt: [['venus', { ar: 'تقليل الدهون ثم شد البشرة في المنطقة نفسها', en: 'Reduce fat, then tighten the skin over the same area' }], ['emsculpt', { ar: 'تقليل الدهون مع شدّ العضلة تحتها', en: 'Reduce fat and tone the muscle beneath it' }]],
    emsculpt: [['cristal', { ar: 'بناء العضلة مع تجميد الدهون العنيدة', en: 'Build muscle and freeze stubborn fat' }], ['emtone', { ar: 'قوام مشدود مع تحسين مظهر السيلوليت', en: 'A toned shape and smoother-looking cellulite' }]],
    emtone: [['emsculpt', { ar: 'تحسين السيلوليت مع شدّ العضلات', en: 'Smoother cellulite with toned muscles' }], ['venus', { ar: 'سيلوليت أنعم وبشرة أشد', en: 'Smoother cellulite and firmer skin' }]],
    venus: [['cristal', { ar: 'شد البشرة بعد تقليل الدهون', en: 'Tighten the skin after fat reduction' }], ['hydra', { ar: 'شد الوجه مع نضارة البشرة', en: 'A firmer face with a fresh glow' }]],
    ulthera: [['morpheus', { ar: 'رفع من العمق مع تحسين سطح البشرة', en: 'Deep lifting plus a smoother skin surface' }], ['hydra', { ar: 'رفع البشرة مع ترطيبها ونضارتها', en: 'Lifted, hydrated, glowing skin' }]],
    morpheus: [['ulthera', { ar: 'تجديد الكولاجين مع رفع الطبقات العميقة', en: 'Collagen renewal plus deep-layer lifting' }], ['led', { ar: 'تهدئة البشرة ودعم تعافيها بعد الجلسة', en: 'Calm the skin and support recovery after the session' }]],
    gentlemax: [['hydra', { ar: 'بشرة ناعمة ونضرة معًا', en: 'Smooth and fresh skin together' }], ['lumecca', { ar: 'إزالة الشعر مع توحيد لون البشرة', en: 'Hair removal and a more even tone' }]],
    lumecca: [['hydra', { ar: 'توحيد اللون مع تنظيف عميق وترطيب', en: 'A more even tone with deep cleansing and hydration' }], ['led', { ar: 'تهدئة الاحمرار ودعم البشرة', en: 'Calm redness and support the skin' }]],
    co2: [['led', { ar: 'دعم تعافي البشرة بعد الليزر', en: 'Support recovery after the laser' }], ['hydra', { ar: 'ترطيب وتجديد بعد التعافي', en: 'Hydrate and refresh after recovery' }]],
    hydra: [['lumecca', { ar: 'نضارة مع توحيد لون البشرة', en: 'A glow with a more even tone' }], ['led', { ar: 'نضارة مع تهدئة البشرة', en: 'A glow with calmer skin' }]],
    led: [['morpheus', { ar: 'تجديد الكولاجين مع دعم التعافي', en: 'Collagen renewal with recovery support' }], ['hydra', { ar: 'تهدئة البشرة ثم ترطيبها', en: 'Calm the skin, then hydrate it' }]],
    bodytite: [['vaser', { ar: 'نحت دقيق مع شدّ الجلد', en: 'Precise sculpting with skin tightening' }], ['morpheus', { ar: 'شدّ الجلد من الداخل وتحسين سطحه', en: 'Tighten from within and refine the surface' }]],
    vaser: [['bodytite', { ar: 'نحت دقيق مع شدّ الجلد', en: 'Precise sculpting with skin tightening' }], ['venus', { ar: 'شد البشرة في مرحلة ما بعد التعافي', en: 'Firm the skin once you have healed' }]],
    inbody: [['cristal', { ar: 'قياس دقيق قبل خطة تقليل الدهون وبعدها', en: 'Measure before and after your fat-reduction plan' }], ['emsculpt', { ar: 'متابعة كتلة العضلات مع كل جلسة', en: 'Track muscle mass as you go' }]]
  };
  window.RB_COMBO = COMBO;
  function curr() { var C = window.REBODY || {}; try { return localStorage.getItem('rb3_cur') || C.defaultCurrency || 'GBP'; } catch (e) { return C.defaultCurrency || 'GBP'; } }
  function money(n) { var c = curr(), C = window.REBODY || {}; if (typeof n !== 'number') return ''; var f = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 }).format(n), v = c === 'SAR' ? f + ' ⃁' : c === 'AED' ? f + ' ⃃' : new Intl.NumberFormat((C.currencies[c] || {}).locale || 'en-GB', { style: 'currency', currency: c, maximumFractionDigits: 0 }).format(n); return lang() === 'ar' ? '⁦' + v + '⁩' : v; }
  function tObj(id) { return ((window.REBODY || {}).treatments || []).filter(function (z) { return z.id === id; })[0]; }
  function svcCard(id) { var t = tObj(id) || { id: id }, im = timg(id), pr = t.price && t.price[curr()], ar = lang() === 'ar';
    return '<a class="dxs-sc" href="#t-' + id + '">' + (im ? '<img src="' + im + '" alt="" loading="lazy" decoding="async">' : '<span class="dxs-sc-ph"></span>') + '<span class="dxs-sc-b"><b>' + esc(tr('t_' + id)) + '</b>' + (t.minutes ? '<small>' + iso(String(t.minutes)) + ' ' + x('min') + (t.sessions ? ' · ' + rng(t.sessions) + ' ' + x('ses') : '') + '</small>' : '') + (typeof pr === 'number' ? '<span class="dxs-pr">' + esc(x('from')) + ' <b>' + money(pr) + '</b></span>' : '') + '<em>' + esc(x('more')) + ' ' + (ar ? '←' : '→') + '</em></span></a>'; }
  var PKI = { pk_i_cristal2: 'cristal', pk_i_cristal4: 'cristal', pk_i_venus4: 'venus', pk_i_venus8: 'venus', pk_i_lymph4: 'lymph', pk_i_aw3: 'antiwrinkle', pk_i_profhilo2: 'profhilo', pk_i_hydra3: 'hydra', pk_i_micro3: 'microneedle' };
  function sec(id, title, sub, body, cls) { return '<section class="dxs-sec' + (cls ? ' ' + cls : '') + '" id="dxs-s-' + id + '"><div class="wrap"><div class="dxs-sh"><h2>' + esc(title) + '</h2>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>' + body + '</div></section>'; }
  function sections(d, list) {
    var C = window.REBODY || {}, T = window.I18N || {}, ar = lang() === 'ar', out = [], nav = [];
    var ok = function (t) { return T.en && T.en['t_' + t] && tObj(t); };
    var tx = (d.tx || []).filter(ok), X = (window.RB_DX || {})[d.id], V2 = (C.videos || {})[d.id] || [];
    var add = function (id, label, html) { nav.push([id, label]); out.push(html); };
    if (tx.length) add('svc', x('svc'), sec('svc', x('svc'), x('svcS'), '<div class="dxs-svc">' + tx.map(svcCard).join('') + '</div>'));
    var ba = (C.results || []).filter(function (r) { return r.before && r.after && tx.indexOf(r.treatment) >= 0; }).slice(0, 4);
    if (ba.length) add('ba', x('ba'), sec('ba', x('ba'), x('baS'), '<div class="dxs-ba">' + ba.map(function (r) { return '<figure class="dxs-cmp" style="--x:50%"><img src="' + r.before + '" alt="' + esc(tr('res_before')) + '" loading="lazy"><img class="af" src="' + r.after + '" alt="' + esc(tr('res_after')) + '" loading="lazy"><span class="lb l">' + esc(tr('res_before')) + '</span><span class="lb r">' + esc(tr('res_after')) + '</span><i class="hd"></i><input type="range" min="0" max="100" value="50" aria-label="' + esc(tr('res_before') + ' / ' + tr('res_after')) + '"><figcaption><b>' + esc(tr('ba_' + r.key)) + '</b><small>' + esc(tr('ba_ref')) + '</small></figcaption></figure>'; }).join('') + '</div>'));
    if (V2.length) add('vid', x('vidT'), sec('vid', x('vids'), '', '<div class="dxs-vids">' + V2.map(function (v) { return '<figure><video controls playsinline preload="none" poster="' + v.poster + '"><source src="' + v.src + '" type="video/mp4"></video><figcaption>' + esc(ar ? v.ar : v.en) + '</figcaption></figure>'; }).join('') + '</div>'));
    if (X && X.heads) add('heads', x('headsN'), sec('heads', ar ? X.headsT.ar : X.headsT.en, '', '<div class="dxs-heads">' + X.heads.map(function (k, i) { return '<figure><span>' + (i + 1) + '</span><img src="' + B + 'heads/' + k[0] + '.webp" alt="" loading="lazy"><figcaption><b dir="ltr">' + esc(k[1]) + '</b><small>' + esc(ar ? k[2].ar : k[2].en) + '</small></figcaption></figure>'; }).join('') + '</div>'));
    // bundles: real packages that include this device's treatments
    var pks = (C.packages || []).filter(function (p) { return (p.items || []).some(function (it) { return tx.indexOf(PKI[it]) >= 0; }); });
    var combos = (COMBO[d.id] || []).map(function (c) { return [list.filter(function (z) { return z.id === c[0]; })[0], c[1]]; }).filter(function (c) { return c[0]; });
    var bh = '';
    if (pks.length) bh += '<div class="dxs-pks">' + pks.map(function (p) { var pr = p.price && p.price[curr()]; return '<article class="dxs-pk"><div class="dxs-pk-h"><span>' + esc(tr(p.tag)) + '</span><h3 dir="ltr">' + esc(tr('pk_' + p.id)) + '</h3>' + (typeof pr === 'number' ? '<b class="dxs-pk-p">' + money(pr) + '</b>' : '') + '</div><ul>' + p.items.map(function (it) { var on = tx.indexOf(PKI[it]) >= 0; return '<li class="' + (on ? 'on' : '') + '"><i></i>' + esc(tr(it)) + '</li>'; }).join('') + '</ul><a class="btn btn-coral" href="#packages">' + esc(x('pkGo')) + '</a></article>'; }).join('') + '</div>';
    if (combos.length) bh += '<p class="dxs-sub2">' + esc(x('comboT')) + '</p><div class="dxs-combos">' + combos.map(function (c) { var z = c[0], a = V[d.id], b2 = V[z.id], img = function (w, nm) { return w ? '<img src="' + (w.k === 'sprite' ? B + 'cristal.webp' : PH + w.a[0] + '.webp') + '" alt="" loading="lazy" style="--bg:' + (w.k === 'sprite' ? '#0f2a23' : w.a[3]) + '">' : '<span class="dxs-cb-t">' + esc(nm) + '</span>'; };
      return '<article class="dxs-cb"><div class="dxs-cb-pics"><span class="dxs-cb-i" style="--bg:' + (a ? (a.k === 'sprite' ? '#0f2a23' : a.a[3]) : '#0f2a23') + '">' + img(a, d.tech) + '</span><span class="dxs-cb-plus">+</span><span class="dxs-cb-i" style="--bg:' + (b2 ? (b2.k === 'sprite' ? '#0f2a23' : b2.a[3]) : '#0f2a23') + '">' + img(b2, z.tech) + '</span></div><h3 dir="auto">' + esc(d.name) + ' + ' + esc(z.name) + '</h3><p>' + esc(c[1][ar ? 'ar' : 'en'] || c[1].en) + '</p><div class="dxs-cb-a"><a href="#dv-' + z.id + '">' + esc(x('seeDev')) + ' ' + (ar ? '←' : '→') + '</a><a class="btn btn-line" href="#plan">' + esc(x('plan')) + '</a></div></article>'; }).join('') + '</div><p class="dxs-note2">' + esc(x('comboN')) + '</p>';
    if (bh) add('pk', x('pkN'), sec('pk', x('pkT'), x('pkS'), bh, 'dxs-sec-pk'));
    // other services you may like: same categories, not already listed, plus combo devices' services
    var cats = {}; tx.forEach(function (t) { cats[(tObj(t) || {}).cat] = 1; });
    var more = []; combos.forEach(function (c) { (c[0].tx || []).forEach(function (t) { if (ok(t) && tx.indexOf(t) < 0 && more.indexOf(t) < 0) more.push(t); }); });
    (C.treatments || []).forEach(function (t) { if (cats[t.cat] && tx.indexOf(t.id) < 0 && more.indexOf(t.id) < 0 && ok(t.id)) more.push(t.id); });
    more = more.slice(0, 6);
    if (more.length) add('more', x('moreN'), sec('more', x('moreT'), '', '<div class="dxs-svc">' + more.map(svcCard).join('') + '</div>'));
    return { nav: nav, html: out.join('') };
  }
  function bindCommon() {
    box.querySelectorAll('[data-dxbook]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); var o = document.querySelector('#dvCard [data-book]') || document.querySelector('[data-book]'); if (!o) return; var k = o.dataset.book; o.dataset.book = b.dataset.dxbook; o.click(); o.dataset.book = k; }); });
    box.querySelectorAll('.dxs-cmp input').forEach(function (r) { r.addEventListener('input', function () { r.parentNode.style.setProperty('--x', r.value + '%'); }); });
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('in'); }); }, { threshold: 0, rootMargin: '0px 0px 25% 0px' });
    box.querySelectorAll('.dxs-scene,.dxs-ch,.dxs-extra,.dxs-cta,.dxs-rel,.dxs-sec').forEach(function (el) { io.observe(el); });
  }
  function detail(d, list, dv) {
    var ar = lang() === 'ar', i = list.map(function (z) { return z.id; }).indexOf(d.id), v = V[d.id], tx = (d.tx || []).filter(function (id) { var T = window.I18N || {}; return T.en && T.en['t_' + id]; });
    var rel = list.filter(function (z) { return z.g === d.g && z.id !== d.id; }); if (rel.length < 3) rel = rel.concat(list.filter(function (z) { return z.g !== d.g && z.id !== d.id && V[z.id]; }).slice(0, 3 - rel.length));
    var prev = list[(i - 1 + list.length) % list.length], next = list[(i + 1) % list.length];
    box.innerHTML = '<div class="dxs-crumb wrap"><a href="#devices" data-back="' + d.id + '">' + (ar ? '→ ' : '← ') + esc(x('back')) + '</a><span>/</span><span>' + esc(tr('dg_' + d.g)) + '</span><span>/</span><b dir="auto">' + esc(d.name) + '</b></div>' +
      scene(d, i, list.length).replace('class="dxs-scene"', 'class="dxs-scene dxs-solo"').replace(/<div class="dxs-acts">[\s\S]*?<\/div>/, '<div class="dxs-acts"><button type="button" class="btn btn-coral dxs-book" data-dxbook="' + (tx[0] || 'consult') + '">' + esc(tr('dv_book')) + ' ↗</button></div>') +
      (function () { var S2 = sections(d, list); return (S2.nav.length ? '<nav class="dxs-sub-nav"><div class="dxs-navin">' + S2.nav.concat([['rel', x('relN')]]).map(function (n) { return '<a href="#dxs-s-' + n[0] + '" data-sec="' + n[0] + '">' + esc(n[1]) + '</a>'; }).join('') + '</div></nav>' : '') + S2.html; })() +
      (rel.length ? '<div class="dxs-rel wrap" id="dxs-s-rel"><div class="dxs-sh"><h2>' + esc(x('rel')) + '</h2></div><div class="dxs-relg">' + rel.slice(0, 4).map(function (z) { var w = V[z.id]; return '<a class="dxs-rc" href="#dv-' + z.id + '" style="--bg:' + (w ? (w.k === 'sprite' ? w.bg : w.a[3]) : '#0f2a23') + '">' + (w && w.k !== 'sprite' ? '<img src="' + PH + w.a[0] + '.webp" alt="" loading="lazy">' : (w ? '<img src="' + B + 'cristal.webp" alt="" loading="lazy">' : '<span class="dxs-rc-t">' + esc(z.tech) + '</span>')) + '<span class="dxs-rc-n"><b dir="auto">' + esc(z.name) + '</b><small>' + esc(tr('dg_' + z.g)) + '</small></span></a>'; }).join('') + '</div></div>' : '') +
      '<div class="wrap dxs-pn"><a href="#dv-' + prev.id + '"><small>' + esc(x('prev')) + '</small><b dir="auto">' + esc(prev.name) + '</b></a><a href="#dv-' + next.id + '"><small>' + esc(x('next')) + '</small><b dir="auto">' + esc(next.name) + '</b></a></div>' +
      '<div class="wrap dxs-cta"><div><h2 class="h2">' + esc(x('ctaT')) + '</h2><div class="dxs-ctad">' + esc(x('ctaD')) + '</div></div><button type="button" class="btn btn-coral" data-dxbook="' + (tx[0] || 'consult') + '">' + esc(tr('dv_book')) + ' ↗</button></div>';
    dv.parentNode.insertBefore(box, dv);
    document.documentElement.classList.add('dxs-on');
    var ov = document.getElementById('devOverview'); if (ov) ov.setAttribute('data-dxs-hide', '1');
    scenes = [].slice.call(box.querySelectorAll('.dxs-scene'));
    box.querySelector('[data-back]').addEventListener('click', function () { sessionStorage.setItem('dxs_back', d.id); });
    if (v && v.k === 'sprite') { var im = cache[v.sp] || (cache[v.sp] = new Image()); im.src = v.sp; }
    box.querySelectorAll('[data-sec]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); var t = document.getElementById('dxs-s-' + a.dataset.sec); if (t) scrollTo({ top: t.getBoundingClientRect().top + scrollY - top() - 6, behavior: 'smooth' }); }); });
    bindCommon(); bindDrag();
    scrollTo({ top: 0, behavior: 'instant' });
    if (window.rbKashida) setTimeout(window.rbKashida, 300);
    spin();
  }
  var spinOn = 0;
  function spin() { if (spinOn) return; spinOn = 1; (function f() { if (!box || !box.isConnected || !box.classList.contains('dxs-det')) { spinOn = 0; return; } tick(); requestAnimationFrame(f); })(); }
  function bindDrag() {
    scenes.forEach(function (s) {
      var st = s.querySelector('.dxs-stage'); if (!V[s.dataset.id]) return; s._d = 0; var x0 = null, d0 = 0;
      st.addEventListener('pointerdown', function (e) { x0 = e.clientX; d0 = s._d; st.setPointerCapture(e.pointerId); st.classList.add('dragging'); s._hold = 1; });
      st.addEventListener('pointermove', function (e) { if (x0 === null) return; var dx = (e.clientX - x0) / st.clientWidth; s._d = Math.max(-1, Math.min(1, d0 + (lang() === 'ar' ? -dx : dx) * .9)); req(); });
      ['pointerup', 'pointercancel'].forEach(function (k) { st.addEventListener(k, function () { x0 = null; st.classList.remove('dragging'); setTimeout(function () { s._hold = 0; }, 1500); }); });
    });
  }

  var NM_AR = { cristal: 'كريستال برو', coolsculpt: 'كول سكلبتنج إيليت', emsculpt: 'إم سكلبت نيو', emtone: 'إم تون', venus: 'فينوس ليجسي', ulthera: 'ألثيرابي برايم', morpheus: 'مورفيوس 8', gentlemax: 'جنتل ماكس برو بلس', lumecca: 'لوميكا IPL', co2: 'ليزر ثاني أكسيد الكربون الجزئي', hydra: 'هيدرافيشل', led: 'الضوء الطبي LED', bodytite: 'بودي تايت / فيس تايت', vaser: 'فيزر', inbody: 'إن بودي' };
  var TC_AR = { cristal: 'التبريد لتجميد الدهون', coolsculpt: 'التبريد لتجميد الدهون', emsculpt: 'ترددات راديوية مع طاقة كهرومغناطيسية مركزة', emtone: 'ترددات راديوية مع ضغط موجّه', venus: 'ترددات راديوية متعددة الأقطاب مع نبضات مغناطيسية', ulthera: 'موجات فوق صوتية مركزة مع تصوير مباشر', morpheus: 'إبر دقيقة مع ترددات راديوية', gentlemax: 'ليزر ألكسندرايت وإن دي ياج', lumecca: 'الضوء النبضي المكثف', co2: 'ليزر جزئي تقشيري', hydra: 'تنظيف دوّامي مع تغذية البشرة', led: 'ضوء أحمر وقريب من تحت الأحمر', bodytite: 'شفط دهون بمساعدة الترددات الراديوية', vaser: 'شفط دهون بمساعدة الموجات فوق الصوتية', inbody: 'تحليل مكونات الجسم بالمقاومة الحيوية' };
  function locD(d) { if (lang() !== 'ar') return d; var o = {}; for (var k in d) o[k] = d[k]; o.nameEn = d.name; o.name = NM_AR[d.id] || d.name; o.tech = TC_AR[d.id] || d.tech; return o; }
  var box, cache = {}, raf = 0, scenes = [];
  function build() {
    var D = window.RB_DEV, dv = document.getElementById('devices'); if (!D || !dv) return;
    var mh = /^#dv-([a-z0-9]+)/.exec(location.hash), det = mh && D.list.filter(function (d) { return d.id === mh[1]; })[0], key = lang() + ':' + (det ? det.id : 'list');
    box = document.getElementById('dxs');
    if (box && box.dataset.k === key) return;
    if (box) box.remove();
    box = document.createElement('section'); box.id = 'dxs'; box.className = 'dxs' + (det ? ' dxs-det' : ''); box.setAttribute('data-pages', 'devices'); box.dataset.l = lang(); box.dataset.k = key;
    var list = []; D.groups.forEach(function (g) { D.list.forEach(function (d) { if (d.g === g) list.push(locD(d)); }); }); if (det) det = locD(det);
    if (det) return detail(det, list, dv);
    var makers = {}; list.forEach(function (d) { if (d.maker && d.maker !== '—') makers[d.maker] = 1; });
    var wall = list.filter(function (d) { var v = V[d.id]; return v && v.k !== 'sprite'; }).slice(0, 12);
    box.innerHTML = '<div class="dxs-hero"><div class="dxs-hero-in">' +
      '<div class="dxs-hero-txt"><div class="dxs-kick"><i></i>' + esc(x('eyebrow')) + '</div><h1 class="dxs-h1">' + esc(x('title')) + '</h1><div class="dxs-sub">' + esc(x('sub')) + '</div>' +
      '<div class="dxs-stats">' + [[list.length, x('n1')], [D.groups.length, x('n2')], [Object.keys(makers).length, x('n3')]].map(function (a) { return '<div><b>' + a[0] + '</b><span>' + esc(a[1]) + '</span></div>'; }).join('') + '</div>' +
      '<div class="dxs-groups"><small>' + esc(x('pick')) + '</small><div>' + D.groups.map(function (g) { var f = list.filter(function (d) { return d.g === g; }); return '<a href="#dxs-' + f[0].id + '" data-go="' + f[0].id + '" data-grp="1">' + esc(tr('dg_' + g)) + ' <span>' + f.length + '</span></a>'; }).join('') + '</div></div>' +
      '<a class="btn btn-coral dxs-start" href="#dxs-' + list[0].id + '" data-go="' + list[0].id + '" data-grp="1">' + esc(x('start')) + ' ↓</a></div>' +
      '<div class="dxs-wall" aria-hidden="true"><div class="dxs-wall-in">' + wall.map(function (d, i) { var v = V[d.id]; return '<a class="dxs-tile" href="#dxs-' + d.id + '" data-go="' + d.id + '" data-grp="1" tabindex="-1" style="--bg:' + v.a[3] + ';--i:' + i + '"><img src="' + PH + v.a[0].replace(/-w$/, '') + '-a.webp" alt="" loading="lazy" decoding="async"><span>' + esc(d.name) + '</span></a>'; }).join('') + '</div></div>' +
      '</div></div>' +
      '<nav class="dxs-nav" aria-label="' + esc(x('all')) + '"><div class="dxs-navin">' + list.map(function (d, i) { return '<a href="#dxs-' + d.id + '" data-go="' + d.id + '"><span>' + iso(String(i + 1).padStart(2, '0')) + '</span>' + esc(d.name) + '</a>'; }).join('') + '</div></nav>' +
      
      list.map(function (d, i) { return (i === 0 || list[i - 1].g !== d.g ? chapter(d.g, list) : '') + scene(d, i, list.length); }).join('') +
      '<div class="wrap dxs-cta"><div><h2 class="h2">' + esc(x('ctaT')) + '</h2><div class="dxs-ctad">' + esc(x('ctaD')) + '</div></div><button type="button" class="btn btn-coral" data-dxbook="consult">' + esc(tr('dv_book')) + ' ↗</button></div>' +
      '<p class="wrap surg-note dv-note">' + esc(tr('dv_note')) + '</p>';
    dv.parentNode.insertBefore(box, dv);
    document.documentElement.classList.add('dxs-on');
    var ov = document.getElementById('devOverview'); if (ov) ov.setAttribute('data-dxs-hide', '1');
    scenes = [].slice.call(box.querySelectorAll('.dxs-scene'));
    box.querySelectorAll('[data-go]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); var s = document.getElementById('dxs-' + a.dataset.go); if (!s) return; var y = s.getBoundingClientRect().top + scrollY - top() + 2; if (window.RBScrollTo && window.Lenis) { try { RBScrollTo(s); setTimeout(function () { if (Math.abs(scrollY - y) > 60) scrollTo({ top: y }); }, 1400); return; } catch (er) {} } scrollTo({ top: y, behavior: 'smooth' }); }); });
    scenes.forEach(function (s) { var v = V[s.dataset.id]; if (v && v.k === 'sprite') { var im = cache[v.sp] || (cache[v.sp] = new Image()); im.src = v.sp; im.onload = tick; } });
    var hero = box.querySelector('.dxs-hero'); requestAnimationFrame(function () { hero.classList.add('go'); });
    box.querySelectorAll('.dxs-stats b').forEach(function (b) { var to = +b.textContent, t0 = null; b.textContent = '0'; function f(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 1400); b.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); } setTimeout(function () { requestAnimationFrame(f); }, 500); });
    var wl = box.querySelector('.dxs-wall-in');
    /* orbit: text in the middle, devices placed around it on both sides */
    (function () { var ts = [].slice.call(wl.querySelectorAll('.dxs-tile')), n = ts.length, L = Math.ceil(n / 2), R = n - L;
      function place(list, side) { var k = list.length; list.forEach(function (t, j) { var f = k > 1 ? j / (k - 1) : .5, a = (-62 + f * 124) * Math.PI / 180;
        var x = 50 + side * (25 + 5 * Math.cos(a)), y = 50 + 41 * Math.sin(a); if (j % 2) x += side * 11;
        t.style.setProperty('--x', x.toFixed(2) + '%'); t.style.setProperty('--y', y.toFixed(2) + '%'); t.style.setProperty('--d', (.6 + ((j * 37) % 10) / 10).toFixed(2)); t.style.setProperty('--fl', (j * .7 + (side > 0 ? .3 : 0)).toFixed(2) + 's'); }); }
      place(ts.slice(0, L), 1); place(ts.slice(L), -1); hero.classList.add('dxs-orbit'); })();
    hero.addEventListener('pointerleave', function () { wl.style.setProperty('--mx', 0); wl.style.setProperty('--my', 0); });
    hero.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var r = hero.getBoundingClientRect(), mx = (e.clientX - r.left) / r.width - .5, my = (e.clientY - r.top) / r.height - .5; wl.style.setProperty('--mx', mx.toFixed(3)); wl.style.setProperty('--my', my.toFixed(3)); });
    bindCommon(); bindDrag();
    tick(); if (window.rbKashida) setTimeout(window.rbKashida, 300);
    var bk = sessionStorage.getItem('dxs_back'); if (bk) { sessionStorage.removeItem('dxs_back'); var t = document.getElementById('dxs-' + bk); if (t) setTimeout(function () { scrollTo({ top: t.getBoundingClientRect().top + scrollY - top() + 2, behavior: 'instant' }); }, 80); }
  }
  function top() { var h = document.querySelector('.hdr'); var n = box && box.querySelector('.dxs-nav'); return (h ? h.offsetHeight : 64) + (n ? n.offsetHeight : 0) + 10; }
  function ss(a, b, t) { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); }
  function mix(c1, c2, t) { var p = function (c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }, a = p(c1), b = p(c2); return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }).join(',') + ')'; }

  function tick() {
    raf = 0; if (!box || !box.isConnected || !box.offsetParent) return;
    var vh = innerHeight, wide = innerWidth >= 900, act = null;
    var hd = document.querySelector('.hdr'), hb = hd ? Math.max(0, Math.round(hd.getBoundingClientRect().bottom)) : 0; var nv = box.querySelector('.dxs-nav'), nh = nv ? nv.offsetHeight : 58; if (box._hb !== hb || box._nh !== nh) { box._hb = hb; box._nh = nh; box.style.setProperty('--dxs-top', hb + 'px'); box.style.setProperty('--dxs-nav', nh + 'px'); }
    scenes.forEach(function (s) {
      var r = s.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) return;
      var st = s.querySelector('.dxs-stage'), p;
      if (s.classList.contains('dxs-solo')) { var vv = V[s.dataset.id], tt = performance.now() / 1000; p = vv && vv.k === 'sprite' ? (tt / 9) % 1 : vv && vv.k === 'pair' ? (Math.sin(tt * .5) + 1) / 2 : (Math.sin(tt * .7) + 1) / 2; if (s._hold) p = .5; }
      else { var q = st.getBoundingClientRect(); p = Math.min(1, Math.max(0, (vh - q.top) / (vh + q.height))); }
      if (r.top < vh * .5 && r.bottom > vh * .5) act = s.dataset.id;
      if (s._d) { p = p + s._d; p = V[s.dataset.id] && V[s.dataset.id].k === 'sprite' ? ((p % 1) + 1) % 1 : Math.max(0, Math.min(1, p)); }
      var v = V[s.dataset.id]; if (!v) return;
      st.style.setProperty('--p', p.toFixed(3)); s.style.setProperty('--sp', p.toFixed(3));
      if (v.k === 'sprite') {
        var im = cache[v.sp], cv = st.querySelector('canvas'); if (!im || !im.complete || !im.naturalWidth) return;
        var f = Math.min(v.n - 1, Math.floor(p * v.n)) % v.n, fw = im.naturalWidth / v.cols, fh = im.naturalHeight / Math.ceil(v.n / v.cols);
        if (cv._f !== f) { cv._f = f; var c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(im, (f % v.cols) * fw, Math.floor(f / v.cols) * fh, fw, fh, 0, 0, cv.width, cv.height); }
      } else if (v.k === 'pair') {
        var m = ss(.45, .55, p), a = st.querySelector('.dxs-a'), b = st.querySelector('.dxs-b');
        a.style.transform = 'rotateY(' + (-p * 38).toFixed(1) + 'deg) scale(' + (1 - m * .06).toFixed(3) + ')'; a.style.opacity = (1 - m).toFixed(3);
        b.style.transform = 'rotateY(' + ((1 - p) * 38).toFixed(1) + 'deg) scale(' + (.94 + m * .06).toFixed(3) + ')'; b.style.opacity = m.toFixed(3);
        st.style.setProperty('--bg', mix(v.a[3], v.b[3], m)); st.classList.toggle('dark', m > .5 && v.b[3] === '#000000');
      } else {
        var e = st.querySelector('.dxs-a'); e.style.transform = 'rotateY(' + ((p - .5) * 56).toFixed(1) + 'deg) translateZ(0)';
      }
    });
    if (act && box._act !== act) {
      box._act = act; box.querySelectorAll('.dxs-nav [data-go]').forEach(function (a) { var on = a.dataset.go === act; a.classList.toggle('on', on); if (on) { var n = a.parentNode; n.scrollTo({ left: a.offsetLeft - n.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' }); } });
    }
  }
  var lt; function req() { if (!raf) raf = requestAnimationFrame(tick); clearTimeout(lt); lt = setTimeout(function () { if (!raf) raf = requestAnimationFrame(tick); }, 380); }
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req);
  addEventListener('rb:dev', function () { setTimeout(build, 0); });
  if (document.getElementById('dvCard') && document.getElementById('dvCard').innerHTML) setTimeout(build, 0);
})();
