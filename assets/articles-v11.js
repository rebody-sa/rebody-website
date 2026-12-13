/* «التقنيات» as its own section (owner 10 Dec): a menu item in the header, and the devices overview (orbit + list)
   moves from the treatments page to the technology page, above the device showcase. DOM-only, runs before app.js. */
(function () {
  try {
    var ol = document.getElementById('olist'), sec = ol && ol.closest('section');
    var dv = document.getElementById('devices');
    if (sec && dv) { sec.setAttribute('data-pages', 'devices'); sec.id = 'devOverview'; dv.parentNode.insertBefore(sec, dv); }
    var menu = document.querySelector('.hdr .menu');
    if (menu && !menu.querySelector(':scope > li > a[href="#devices"]')) {
      var li = document.createElement('li'); li.innerHTML = '<a href="#devices" data-i="nav_devices"></a>';
      var after = menu.querySelector(':scope > li > a[href="#results"]'); after = after && after.closest('li');
      if (after) after.insertAdjacentElement('afterend', li); else menu.appendChild(li);
    }
  } catch (e) {}
})();
/* Rebody's own clinic videos & photos (from the Rebody landing page, Al-Ahsa clinic) — added 10 Dec 2026 on the owner's request */
(function () {
  var C = window.REBODY; if (!C) return;
  var V = "assets/media/rebody/clinic/";
  var v = function (f, p, en, ar) { return { src: V + f + ".mp4", poster: V + p + ".webp", en: en, ar: ar }; };
  C.videos = C.videos || {};
  C.videos.cristal = [v("f09", "v3", "A Rebody specialist explains CRISTAL Pro", "أخصائي ريبودي يشرح CRISTAL Pro"), v("s1", "s1", "Inside a CRISTAL Pro session", "من داخل جلسة CRISTAL Pro"), v("s2", "s2", "A session at Rebody", "جلسة في ريبودي")];
  C.videos.venus = [v("f08", "v2", "How Venus Legacy works", "كيف يعمل Venus Legacy"), v("f10", "v4", "A Rebody specialist on cellulite", "أخصائي ريبودي عن السيلوليت"), v("s3", "s3", "A session at Rebody", "جلسة في ريبودي")];
  C.videos.lymph = C.videos.venus.slice(0, 1);
  C.videos.consult = [v("f14", "p14", "Reception and measurements", "الاستقبال والقياسات"), v("f11", "p11", "A session with an aesthetic-nutrition specialist", "جلسة مع أخصائي التغذية التجميلية"), v("f12", "p12", "Follow-up with the specialist", "متابعة مع الأخصائي")];
  C.clinicStories = [v("f06", "c1", "She lost 19 kg", "فقدت 19 كيلو"), v("f05", "c2", "She lost 10 kg", "فقدت 10 كيلو"), v("f07", "c3", "She lost 6 kg", "فقدت 6 كيلو"), v("f15", "p15", "She decided to change her measurements", "قرّرت أن تغيّر مقاساتها"), v("f16", "p16", "A visit to Rebody", "زيارة إلى ريبودي"), v("f13", "p13", "With the nutrition specialist", "مع أخصائي التغذية")];
})();
/* Owner decisions 10 Dec 2026 (applied here, before app.js runs, so app.js / config.js stay untouched while others edit them):
   · results photos stay, all marked «صورة مرجعية / Reference image»
   · CQC: «registration in progress» until the number is issued
   · phone: the Saudi number 920031511 for now */
(function () {
  var C = window.REBODY; if (!C) return;
  try { C.clinic.phone = "920031511"; } catch (e) {}
  try { (C.results || []).forEach(function (r) { if (!r.combined) { r.ref = 1; if (!r.src) r.src = ""; } }); } catch (e) {}
  var add = function (lang, o) { try { var T = window.I18N && window.I18N[lang]; if (T) for (var k in o) T[k] = o[k]; } catch (e) {} };
  add("ar", { ba_ref: "صورة مرجعية", lic_cqc: "منشأة صحية مرخّصة من وزارة الصحة", lic_note: "نعمل وفق أنظمة وزارة الصحة في المملكة العربية السعودية." });
  add("en", { ba_ref: "Reference image", lic_cqc: "Ministry of Health licensed facility", lic_note: "We work under the regulations of the Saudi Ministry of Health." });
  add("fr", { ba_ref: "Image de référence", lic_cqc: "Enregistrement CQC en cours" });
  add("de", { ba_ref: "Referenzbild", lic_cqc: "CQC-Registrierung läuft" });
})();
/* Rebody V11l — article bodies (en + ar; fr/de fall back to en) and per-product details for Rebody Prime */
(function () {
  window.RB_ART = {
    en: {
      1: [
        ["What each one does", "Fat freezing (cryolipolysis) cools a pinchable area so some fat cells are cleared by the body over the following weeks. Liposuction is surgery: a surgeon removes fat through small cannulas under anaesthesia."],
        ["Who each suits", "Non-surgical fat reduction suits people near their goal weight with small, stubborn areas. Liposuction or VASER suits larger volumes or contouring that needs more than a gradual change. Neither is a weight-loss treatment."],
        ["Recovery and results", "After fat freezing most people return to normal activity the same day; change is gradual over 8–12 weeks and some need a second session. After liposuction you wear a compression garment and plan for days to weeks of recovery."],
        ["How we decide together", "Your doctor examines the area, measures body composition and talks through expectations, risks and cost before recommending either route. Results vary from person to person."]
      ],
      2: [
        ["Weight hides what matters", "Two people can weigh the same and look very different. Scales do not separate fat, muscle and water, so a plan built on weight alone can miss the real change."],
        ["What the scan shows", "A body-composition analysis estimates fat mass, muscle mass and body water by segment. It gives your doctor a clearer starting point for body treatments."],
        ["How we use it", "We repeat the scan at review visits so progress is tracked with numbers as well as photos. It is one input for planning, not a diagnosis."],
        ["Before your scan", "Avoid a heavy meal, intense exercise and lots of fluid for a few hours beforehand, and tell us if you have a pacemaker or are pregnant, as the scan may not be suitable."]
      ],
      3: [
        ["First visit", "Your consultation covers skin type, medical history and goals, and photos are taken in consistent light. Your doctor recommends a course and explains realistic outcomes."],
        ["During the course", "Radiofrequency and ultrasound treatments warm the deeper layers of the skin. Sessions are usually spaced a few weeks apart, with mild redness that settles within hours."],
        ["When change shows", "Collagen builds slowly, so firmness tends to improve gradually over two to three months after the course. Results vary and maintenance sessions may be suggested."],
        ["Looking after results", "Daily SPF, a consistent skincare routine and a healthy lifestyle help results last. Your review visit compares photos and plans any next steps."]
      ]
    },
    ar: {
      1: [
        ["كيف يعمل كل منهما", "تجميد الدهون يبرّد منطقة محددة حتى يتخلص الجسم تدريجيًا من جزء من الخلايا الدهنية خلال الأسابيع التالية. أما شفط الدهون فهو إجراء جراحي يزيل فيه الجرّاح الدهون عبر أنابيب رفيعة تحت التخدير."],
        ["لمن يناسب كل منهما", "تقليل الدهون بدون جراحة يناسب القريبين من وزنهم المثالي ولديهم مناطق صغيرة عنيدة. أما الشفط أو VASER فيناسب الكميات الأكبر أو النحت الذي يحتاج تغييرًا أوضح. ولا يُعد أيٌّ منهما علاجًا لإنقاص الوزن."],
        ["التعافي والنتائج", "بعد تجميد الدهون يعود معظم الناس لنشاطهم في نفس اليوم، والتغيير تدريجي خلال 8–12 أسبوعًا وقد تحتاج جلسة ثانية. بعد الشفط ترتدي مشدًّا ضاغطًا وتحتاج من أيام إلى أسابيع للتعافي."],
        ["كيف نقرر معًا", "يفحص الطبيب المنطقة ويقيس تكوين الجسم ويناقش معك التوقعات والمخاطر والتكلفة قبل أن يوصي بأي خيار. النتائج تختلف من شخص لآخر."]
      ],
      2: [
        ["الوزن يخفي ما يهم", "قد يتساوى شخصان في الوزن ويختلف شكلهما تمامًا. الميزان لا يفرّق بين الدهون والعضلات والماء، فالخطة المبنية على الوزن وحده قد تفوّت التغيير الحقيقي."],
        ["ماذا يُظهر التحليل", "تحليل تكوين الجسم يقدّر كتلة الدهون والعضلات وماء الجسم لكل جزء، ويعطي الطبيب نقطة بداية أوضح لعلاجات الجسم."],
        ["كيف نستخدمه", "نعيد التحليل في زيارات المتابعة لنقيس التقدّم بالأرقام إلى جانب الصور. هو أداة للتخطيط وليس تشخيصًا طبيًا."],
        ["قبل التحليل", "تجنّب الوجبة الثقيلة والتمرين الشاق وكثرة السوائل قبلها بساعات، وأخبرنا إن كان لديك جهاز منظم لضربات القلب أو كنتِ حاملًا، فقد لا يناسبك التحليل."]
      ],
      3: [
        ["الزيارة الأولى", "تشمل الاستشارة نوع البشرة والتاريخ الطبي والأهداف، مع تصوير بإضاءة ثابتة. يوصي الطبيب بعدد الجلسات ويشرح النتيجة الواقعية."],
        ["خلال الجلسات", "علاجات الترددات الراديوية والموجات فوق الصوتية تُدفّئ طبقات الجلد العميقة. تُوزَّع الجلسات عادة بفاصل أسابيع، مع احمرار خفيف يزول خلال ساعات."],
        ["متى يظهر التغيير", "الكولاجين يتكوّن ببطء، لذا يتحسّن شدّ البشرة تدريجيًا خلال شهرين إلى ثلاثة بعد انتهاء الجلسات. النتائج تختلف وقد تُقترح جلسات للمحافظة على النتيجة."],
        ["الحفاظ على النتيجة", "واقي الشمس يوميًا وروتين عناية ثابت ونمط حياة صحي تساعد على استمرار النتيجة. وفي زيارة المتابعة نقارن الصور ونخطط للخطوة التالية."]
      ]
    }
  };
  window.RB_ART_UI = { en: { close: "Close", book: "Book a consultation", note: "General information only — not a substitute for a consultation with your doctor." },
    ar: { close: "إغلاق", book: "احجز استشارة", note: "معلومات عامة فقط — لا تغني عن استشارة الطبيب." } };

  /* product details, from the Rebody.com product pages and pack labels (no health claims) */
  window.RB_PD = {
    en: {
      marine: [["Collagen", "10,000 mg hydrolysed marine peptides, types I & III"], ["Form", "Unflavoured powder"], ["Servings", "30 × 10 g"], ["Net weight", "300 g"], ["Use", "Mix one scoop into water, juice or coffee daily"]],
      multi: [["Collagen", "10,000 mg marine collagen per serving"], ["Also", "Hyaluronic acid 75 mg, vitamin C 80 mg, biotin, zinc, Q10"], ["Form", "Liquid, orange flavour"], ["Servings", "20 × 25 ml"], ["Size", "500 ml"]],
      gluta: [["Contains", "Glutathione, vitamin C and vitamin B3"], ["Form", "Plant-based capsules"], ["Count", "90 capsules"], ["Free from", "Gluten, mercury, artificial flavours"], ["Diet", "Vegetarian · non-GMO"]],
      biotin: [["Biotin", "10,000 mcg"], ["Also", "Zinc and selenium"], ["Count", "90 capsules"], ["Category", "Food supplement"]],
      multivit: [["Type", "Women’s multivitamin & minerals"], ["Count", "90 capsules"], ["For", "Adult women"]],
      p_boost: [["Ingredients", "Green coffee extract, MCT C8 oil, instant coffee, milk"], ["Calories", "41 kcal per cup"], ["Sugar", "2 g per serving, no added sugar"], ["Pack", "30 sachets × 10 g (300 g)"]],
      greencoffee: [["Ingredients", "Green coffee extract, milk and creamer"], ["Calories", "49 kcal per serving"], ["Sugar", "0.7 g, no added sugar"], ["Free from", "Gluten and soy"], ["Pack", "30 sachets × 10 g (300 g)"]],
      control: [["Ingredients", "Glucomannan, dietary fibre, ginkgo biloba, rosemary"], ["Fibre", "1.13 g per sachet"], ["Calories", "15 kcal per serving"], ["Flavour", "Orange"], ["Pack", "30 sachets × 4 g (120 g)"]],
      ananas: [["Ingredients", "Pineapple juice powder, bromelain, dietary fibre, gymnema"], ["Form", "Powder, pineapple flavour"], ["Pack", "30 sachets × 3 g (90 g)"]],
      balance: [["Blend", "Fennel, peppermint, lemon peel, chamomile"], ["Caffeine", "Naturally caffeine-free"], ["Pack", "30 pyramid bags (60 g), individually wrapped"], ["Packed in", "Sri Lanka"]],
      detox: [["Blend", "Chicory, turmeric, lemongrass, dandelion root, orange peel"], ["Caffeine", "Naturally caffeine-free"], ["Pack", "30 pyramid bags (60 g), individually wrapped"], ["Packed in", "Sri Lanka"]],
      flow: [["Blend", "Fennel, mint, chamomile, lemon peel"], ["Caffeine", "Naturally caffeine-free"], ["Pack", "30 pyramid bags × 2 g (60 g)"], ["Packed in", "Sri Lanka"]]
    },
    ar: {
      marine: [["الكولاجين", "10,000 مجم ببتيدات كولاجين بحري متحلل من النوعين 1 و3"], ["الشكل", "مسحوق بدون نكهة"], ["الحصص", "30 حصة × 10 جم"], ["الوزن الصافي", "300 جم"], ["الاستخدام", "مغرفة يوميًا في الماء أو العصير أو القهوة"]],
      multi: [["الكولاجين", "10,000 مجم كولاجين بحري لكل حصة"], ["مكونات إضافية", "حمض الهيالورونيك 75 مجم، فيتامين C ‏80 مجم، بيوتين، زنك، Q10"], ["الشكل", "سائل بنكهة البرتقال"], ["الحصص", "20 حصة × 25 مل"], ["الحجم", "500 مل"]],
      gluta: [["المكونات", "جلوتاثيون وفيتامين C وفيتامين B3"], ["الشكل", "كبسولات نباتية"], ["العدد", "90 كبسولة"], ["خالٍ من", "الغلوتين والزئبق والنكهات الصناعية"], ["مناسب", "للنباتيين · غير معدّل وراثيًا"]],
      biotin: [["البيوتين", "10,000 ميكروجرام"], ["مكونات داعمة", "الزنك والسيلينيوم"], ["العدد", "90 كبسولة"], ["التصنيف", "مكمل غذائي"]],
      multivit: [["النوع", "فيتامينات ومعادن متعددة للنساء"], ["العدد", "90 كبسولة"], ["الفئة", "النساء البالغات"]],
      p_boost: [["المكونات", "مستخلص القهوة الخضراء، زيت MCT C8، قهوة سريعة التحضير، حليب"], ["السعرات", "41 سعرة لكل كوب"], ["السكر", "2 جم للحصة، بدون سكر مضاف"], ["العبوة", "30 ظرفًا × 10 جم (300 جم)"]],
      greencoffee: [["المكونات", "مستخلص القهوة الخضراء والحليب والمبيّض"], ["السعرات", "49 سعرة للحصة"], ["السكر", "0.7 جم، بدون سكر مضاف"], ["خالية من", "الغلوتين والصويا"], ["العبوة", "30 ظرفًا × 10 جم (300 جم)"]],
      control: [["المكونات", "الجلوكومانان، ألياف غذائية، جنكة بيلوبا، إكليل الجبل"], ["الألياف", "1.13 جم لكل ظرف"], ["السعرات", "15 سعرة للحصة"], ["النكهة", "البرتقال"], ["العبوة", "30 ظرفًا × 4 جم (120 جم)"]],
      ananas: [["المكونات", "مسحوق عصير الأناناس، البروميلين، ألياف غذائية، الجيمنيما"], ["الشكل", "مسحوق بنكهة الأناناس"], ["العبوة", "30 ظرفًا × 3 جم (90 جم)"]],
      balance: [["الخلطة", "الشمر، النعناع الفلفلي، قشر الليمون، البابونج"], ["الكافيين", "خالٍ منه طبيعيًا"], ["العبوة", "30 كيسًا هرميًا (60 جم) مغلفة فرديًا"], ["بلد التعبئة", "سريلانكا"]],
      detox: [["الخلطة", "الهندباء، الكركم، حشيشة الليمون، جذور الهندباء البرية، قشر البرتقال"], ["الكافيين", "خالٍ منه طبيعيًا"], ["العبوة", "30 كيسًا هرميًا (60 جم) مغلفة فرديًا"], ["بلد التعبئة", "سريلانكا"]],
      flow: [["الخلطة", "الشمر، النعناع، البابونج، قشر الليمون"], ["الكافيين", "خالٍ منه طبيعيًا"], ["العبوة", "30 كيسًا هرميًا × 2 جم (60 جم)"], ["بلد التعبئة", "سريلانكا"]]
    }
  };
  const T = window.I18N || {};
  const cEn = { pg_cart: "Your basket", pgs_cart: "Treatments, Rebody Prime products and offers in one place. Review, adjust and book.", cp_empty: "Your basket is empty", cp_empty_s: "Add a treatment, a product or a bundle to see it here.", cp_treat: "Treatments", cp_prod: "Products & bundles", cp_sum: "Order summary", cp_pkdisc: "Package discount", cp_total: "Total", cp_go: "Confirm with a consultation", cp_more: "Continue browsing", cp_t1: "Nothing is charged online — we confirm with you first", cp_t2: "Doctor-led plan, Ministry of Health licensed clinic", cp_t3: "Products collected at the clinic or delivered" };
  const add = { en: Object.assign({ pd_more: "Product details", pd_src: "Source: Rebody.com product page and pack label" }, cEn),
    fr: Object.assign({}, cEn, { pd_more: "Détails du produit", pd_src: "Source : fiche produit Rebody.com et étiquette", pg_cart: "Votre panier", cp_empty: "Votre panier est vide", cp_treat: "Soins", cp_prod: "Produits & coffrets", cp_sum: "Récapitulatif", cp_total: "Total", cp_go: "Confirmer en consultation", cp_more: "Continuer" }),
    de: Object.assign({}, cEn, { pd_more: "Produktdetails", pd_src: "Quelle: Rebody.com Produktseite und Etikett", pg_cart: "Ihr Warenkorb", cp_empty: "Ihr Warenkorb ist leer", cp_treat: "Behandlungen", cp_prod: "Produkte & Sets", cp_sum: "Übersicht", cp_total: "Gesamt", cp_go: "Per Beratung bestätigen", cp_more: "Weiter stöbern" }),
    ar: { pd_more: "تفاصيل المنتج", pd_src: "المصدر: صفحة المنتج على Rebody.com وملصق العبوة", pg_cart: "سلة المشتريات", pgs_cart: "العلاجات ومنتجات ريبودي برايم والعروض في مكان واحد. راجع وعدّل واحجز.", cp_empty: "سلة المشتريات فارغة", cp_empty_s: "أضف علاجًا أو منتجًا أو باقة لتظهر هنا.", cp_treat: "الخدمات", cp_prod: "المنتجات والباقات", cp_sum: "ملخص الطلب", cp_pkdisc: "خصم الباقة", cp_total: "الإجمالي", cp_go: "أكّد الطلب عبر استشارة", cp_more: "متابعة التصفح", cp_t1: "لا يتم أي دفع إلكتروني — نؤكد معك أولًا", cp_t2: "خطة بإشراف طبيب في عيادة مرخّصة من وزارة الصحة", cp_t3: "استلام المنتجات من العيادة أو توصيلها" } };
  const AB_EN = {"nav_about": "About us", "pg_about": "About Rebody", "pgs_about": "Care that fits your life — one team, one plan, from first consultation to final review.", "ab_k1": "Our story", "ab_h1": "One team, at every step", "ab_p1": "Rebody began with a simple idea: real results come from a plan you can actually keep. We bring medical aesthetics, nutrition and our own daily products together under one roof.", "ab_p2": "The same team follows you from the first consultation to the last review — they know your goals, your plan and your progress. Rebody brings that approach to the UK with SCFHS-registered doctors in a Ministry of Health licensed clinic.", "ab_pr1": "Consultation first — always", "ab_pr2": "Progress reviewed at every visit", "ab_pr3": "Clinic care and daily routine, together", "ab_since": "Clinic · Nutrition · Products", "ab_k2": "What we stand for", "ab_h2": "Our values", "ab_v1t": "Personal plans", "ab_v1d": "Every plan starts from your body and goals, and adapts to your time and routine.", "ab_v2t": "Modern technology", "ab_v2d": "Medical-grade devices for contouring, skin tightening and non-surgical fat reduction.", "ab_v3t": "Real follow-up", "ab_v3d": "We measure progress at every visit and adjust the plan until you reach your result.", "ab_v4t": "Routine products", "ab_v4d": "Licensed Rebody products to continue your routine at home.", "ab_k3": "The Rebody family", "ab_h3": "One brand, four ways to care for you", "ab_f1": "Medical aesthetics in Al-Ahsa: face, skin, body, laser, dental and surgery.", "ab_f2": "Our original body-contouring and nutrition clinic in Al-Ahsa, Saudi Arabia.", "ab_f3": "Collagen, beauty supplements, coffees and teas made by Rebody.", "ab_f4": "Ready-made bundles of Rebody products at a lower price.", "ab_k4": "Leadership", "ab_ln": "Dr. Ibrahim Ahmed", "ab_lr": "Founder & CEO, Rebody", "ab_lq": "“We built Rebody so every client has one team that knows them, and a plan they can live with.”", "ab_cta": "Start with a consultation — we’ll build the plan together."}, AB_AR = {"nav_about": "من نحن", "pg_about": "عن ريبودي", "pgs_about": "رعاية تناسب حياتك — فريق واحد وخطة واحدة من الاستشارة الأولى حتى آخر متابعة.", "ab_k1": "قصتنا", "ab_h1": "فريق واحد في كل خطوة", "ab_p1": "بدأت ريبودي من فكرة بسيطة: النتيجة الحقيقية تأتي من خطة يمكنك الالتزام بها. لذلك جمعنا التجميل الطبي والتغذية ومنتجاتنا اليومية في مكان واحد.", "ab_p2": "الفريق نفسه يتابعك من الاستشارة الأولى حتى آخر متابعة، ويعرف أهدافك وخطتك وتقدّمك. وتنقل ريبودي هذا الأسلوب إلى بريطانيا مع أطباء مسجلين لدى الهيئة السعودية للتخصصات الصحية وعيادة مرخّصة من وزارة الصحة.", "ab_pr1": "الاستشارة أولًا — دائمًا", "ab_pr2": "قياس التقدّم في كل زيارة", "ab_pr3": "العيادة والروتين اليومي معًا", "ab_since": "عيادة · تغذية · منتجات", "ab_k2": "ما نؤمن به", "ab_h2": "قيمنا", "ab_v1t": "خطط شخصية", "ab_v1d": "كل خطة تبدأ من جسمك وأهدافك، وتتعدّل حسب وقتك وروتينك.", "ab_v2t": "أجهزة حديثة", "ab_v2d": "أجهزة طبية لنحت الجسم وشد الجلد وتقليل الدهون بدون جراحة.", "ab_v3t": "متابعة حقيقية", "ab_v3d": "نقيس التقدّم في كل زيارة ونعدّل الخطة حتى تصل إلى نتيجتك.", "ab_v4t": "منتجات الروتين", "ab_v4d": "منتجات ريبودي المرخّصة لتكمل روتينك في المنزل.", "ab_k3": "عائلة ريبودي", "ab_h3": "علامة واحدة، وأربع طرق للعناية بك", "ab_f1": "التجميل الطبي في الأحساء: الوجه والبشرة والجسم والليزر والأسنان والجراحة.", "ab_f2": "عيادتنا الأم لنحت الجسم والتغذية في الأحساء بالمملكة العربية السعودية.", "ab_f3": "كولاجين ومكملات جمال وقهوة وشاي من إنتاج ريبودي.", "ab_f4": "باقات جاهزة من منتجات ريبودي بسعر أقل.", "ab_k4": "القيادة", "ab_ln": "د. إبراهيم أحمد", "ab_lr": "المؤسس والرئيس التنفيذي لريبودي", "ab_lq": "«أسسنا ريبودي ليكون لكل عميل فريق واحد يعرفه، وخطةٌ يستطيع الالتزام بها.»", "ab_cta": "ابدأ باستشارة — ونبني الخطة معًا."};
  const JR_EN = {"nav_journal": "Journal", "pg_journal": "Rebody Journal", "pgs_journal": "Clear answers from our doctors — treatments, recovery and realistic results.", "jr_all": "All", "jr_body": "Body", "jr_skin": "Skin", "jr_toc": "In this article", "jr_cta": "Talk it through with a doctor before you decide.", "jr_more": "More from the journal", "jr_news": "Have a question we haven’t covered?", "jr_news_s": "Book a consultation and ask our doctors directly.", "pp_view": "Details", "pp_vat": "Price includes VAT", "pp_t1": "Genuine Rebody product", "pp_t2": "Collect at the clinic or have it delivered", "pp_t3": "No online payment — we confirm your order first", "pp_fbt": "Bundles with this product", "pp_rel": "You may also like", "pg_product": "Product", "pg_article": "Article"}, JR_AR = {"nav_journal": "المجلة", "pg_journal": "مجلة ريبودي", "pgs_journal": "إجابات واضحة من أطبائنا — العلاجات والتعافي والنتائج الواقعية.", "jr_all": "الكل", "jr_body": "الجسم", "jr_skin": "البشرة", "jr_toc": "في هذا المقال", "jr_cta": "ناقش الأمر مع الطبيب قبل أن تقرر.", "jr_more": "المزيد من المجلة", "jr_news": "هل لديك سؤال لم نُجب عنه؟", "jr_news_s": "احجز استشارة واسأل أطباءنا مباشرة.", "pp_view": "التفاصيل", "pp_vat": "السعر شامل ضريبة القيمة المضافة", "pp_t1": "منتج ريبودي أصلي", "pp_t2": "استلام من العيادة أو توصيل", "pp_t3": "بدون دفع إلكتروني — نؤكد طلبك أولًا", "pp_fbt": "باقات تحتوي هذا المنتج", "pp_rel": "قد يعجبك أيضًا", "pg_product": "المنتج", "pg_article": "مقال"};
  ["en","fr","de"].forEach(l => add[l] = Object.assign({}, AB_EN, JR_EN, add[l] || {})); add.ar = Object.assign({}, AB_AR, JR_AR, add.ar);
  for (const l in add) { T[l] = T[l] || {}; Object.assign(T[l], add[l]); }
})();

/* V11l — country picker (UK / Saudi Arabia / UAE) + AED prices (pegged: 1 SAR ≈ 0.98 AED, rounded to 5) */
(function () {
  const C = window.REBODY, T = window.I18N || {}, K = 0.98;
  C.currencies.AED = { locale: "en-GB" };
  const r5 = v => Math.max(5, Math.round(v * K / 5) * 5);
  const conv = o => { if (!o || typeof o !== "object") return; if (typeof o.SAR === "number" && !("AED" in o)) o.AED = r5(o.SAR); if (typeof o.wSAR === "number" && !("wAED" in o)) o.wAED = o.wSAR ? r5(o.wSAR) : 0; };
  (C.treatments || []).forEach(t => conv(t.price)); (C.packages || []).forEach(p => conv(p.price)); conv(C.referral);
  (C.prime || []).forEach(p => conv(p.price)); (C.xoffers || []).forEach(o => conv(o.price));
  Object.values(C).forEach(v => { if (Array.isArray(v)) v.forEach(x => x && conv(x.price)); });
  const S = {
    en: { cty_GB: "United Kingdom", cty_SA: "Saudi Arabia", cty_AE: "United Arab Emirates", ctyS_GB: "UK", ctyS_SA: "KSA", ctyS_AE: "UAE", cty_n_GB: "Rebody clinic · prices in pounds sterling.", cty_n_SA: "Prices shown in Saudi riyal. In Saudi Arabia, visit Rebody Medical in Al-Ahsa · 920031511.", cty_n_AE: "Prices shown in UAE dirham (approximate). Treatments are at our Al-Ahsa clinic." },
    ar: { ctyS_GB: "بريطانيا", ctyS_SA: "السعودية", ctyS_AE: "الإمارات", cty_GB: "المملكة المتحدة", cty_SA: "السعودية", cty_AE: "الإمارات", cty_n_GB: "عيادة ريبودي · الأسعار بالجنيه الإسترليني.", cty_n_SA: "الأسعار بالريال السعودي. وفي السعودية يمكنك زيارة ريبودي الطبية في الأحساء · 920031511.", cty_n_AE: "الأسعار بالدرهم الإماراتي (تقريبية). العلاجات في عيادتنا بالأحساء." } };
  S.fr = Object.assign({}, S.en, { cty_GB: "Royaume-Uni", cty_SA: "Arabie saoudite", cty_AE: "Émirats arabes unis" });
  S.de = Object.assign({}, S.en, { cty_GB: "Vereinigtes Königreich", cty_SA: "Saudi-Arabien", cty_AE: "Vereinigte Arabische Emirate" });
  for (const l in S) { T[l] = T[l] || {}; Object.assign(T[l], S[l]); }
})();

(function () { const T = window.I18N || {};
  const S = { en: { sr_ph: "Search treatments, products, articles…", sr_t: "Treatments", sr_p: "Rebody Prime", sr_c: "Categories", sr_g: "Pages", sr_pop: "Popular searches", sr_none: "No results — ask us directly in a consultation." },
    ar: { sr_ph: "ابحث عن علاج أو منتج أو مقال…", sr_t: "الخدمات", sr_p: "ريبودي برايم", sr_c: "الأقسام", sr_g: "الصفحات", sr_pop: "عمليات بحث مقترحة", sr_none: "لا توجد نتائج — اسألنا مباشرة في استشارة." } };
  S.fr = Object.assign({}, S.en, { sr_ph: "Rechercher soins, produits, articles…", sr_t: "Soins", sr_none: "Aucun résultat." });
  S.de = Object.assign({}, S.en, { sr_ph: "Behandlungen, Produkte, Artikel suchen…", sr_t: "Behandlungen", sr_none: "Keine Ergebnisse." });
  for (const l in S) { T[l] = T[l] || {}; Object.assign(T[l], S[l]); } })();

(function () { const T = window.I18N || {};
  const en = { ck_title: "Checkout", ck_go: "Proceed to checkout", ck_s1: "Your details", ck_s2: "Delivery & city", ck_s2b: "Your city", ck_s3: "Payment method",
    ck_signin: "Sign in", ck_signin_s: "Use your saved details and follow your orders.", ck_guest: "Continue as guest", ck_guest_s: "No account needed — just your name and phone.",
    ck_signed: "Signed in as", ck_out: "Sign out", ck_name: "Full name", ck_phone: "Mobile number", ck_email: "Email (optional)",
    ck_country: "Country", ck_city: "City", ck_city_p: "Choose your city", ck_other: "Another city", ck_delivery: "Home delivery", ck_pickup: "Collect from clinic", ck_addr: "Delivery address",
    ck_ship_GB: "UK delivery in 2–4 working days. Fee confirmed with your order.", ck_ship_SA: "Delivery across Saudi Arabia: Al-Ahsa in 1–2 working days, other cities in 2–3 working days.", ck_ship_AE: "Delivery across the UAE in 3–6 days. Fee confirmed with your order.",
    ck_pick_GB: "Collect at Rebody.", ck_pick_SA: "Collect at Rebody Medical, Al-Ahsa (King Abdullah Rd).", ck_pick_AE: "No clinic in the UAE yet — please choose delivery.",
    ck_treat_note: "Treatments are performed at our Al-Ahsa clinic — we’ll call you to fix the date.",
    pay_card: "Card", pay_card_s: "Visa · Mastercard · mada", pay_applepay: "Apple Pay", pay_applepay_s: "Fast, on your iPhone", pay_tabby: "Tabby", pay_tabby_s: "Split in 4, no interest", pay_tamara: "Tamara", pay_tamara_s: "Split in 3–4 payments", pay_klarna: "Pay in 3", pay_klarna_s: "Interest-free instalments", pay_cod: "Cash on delivery", pay_cod_s: "Pay when it arrives", pay_clinic: "Pay at the clinic", pay_clinic_s: "On the day of your visit",
    ck_secure: "Nothing is charged here. After we confirm your order, you receive a secure payment link for the method you chose.",
    ck_send: "Send order request", ck_e1: "Please add your name and mobile number, or sign in.", ck_e2: "Please choose your city.",
    ck_done_t: "Request received", ck_done_s: "Thank you — our team will contact you shortly to confirm your order, delivery and payment.", ck_demo: "Preview version — no order or data is sent yet.",
    ac_in: "Sign in", ac_up: "Create account", ac_in_t: "Welcome back", ac_up_t: "Create your Rebody account", ac_sub: "We’ll send a one-time code — no password needed.", ac_id: "Mobile number or email", ac_code: "6-digit code", ac_send: "Send code", ac_verify: "Verify & continue", ac_or: "or", ac_demo: "Preview version — sign-in is simulated and nothing is stored or sent.",
    pg_account: "Your account", pgs_account: "Sign in to follow your orders and bookings — or continue as a guest." };
  const ar = { ck_title: "إتمام الطلب", ck_go: "متابعة لإتمام الطلب", ck_s1: "بياناتك", ck_s2: "التوصيل والمدينة", ck_s2b: "مدينتك", ck_s3: "طريقة الدفع",
    ck_signin: "تسجيل الدخول", ck_signin_s: "استخدم بياناتك المحفوظة وتابع طلباتك.", ck_guest: "المتابعة كزائر", ck_guest_s: "بدون حساب — اسمك ورقم جوالك فقط.",
    ck_signed: "مسجّل باسم", ck_out: "تسجيل الخروج", ck_name: "الاسم الكامل", ck_phone: "رقم الجوال", ck_email: "البريد الإلكتروني (اختياري)",
    ck_country: "الدولة", ck_city: "المدينة", ck_city_p: "اختر مدينتك", ck_other: "مدينة أخرى", ck_delivery: "توصيل للمنزل", ck_pickup: "استلام من العيادة", ck_addr: "عنوان التوصيل",
    ck_ship_GB: "التوصيل داخل بريطانيا خلال 2–4 أيام عمل، وتُؤكَّد الرسوم عند الطلب.", ck_ship_SA: "التوصيل إلى جميع مدن المملكة: الأحساء خلال 1–2 يوم عمل، وباقي المدن خلال 2–3 أيام عمل.", ck_ship_AE: "التوصيل إلى جميع الإمارات خلال 3–6 أيام، وتُؤكَّد الرسوم عند الطلب.",
    ck_pick_GB: "الاستلام من ريبودي.", ck_pick_SA: "الاستلام من ريبودي الطبية بالأحساء (طريق الملك عبدالله).", ck_pick_AE: "لا توجد عيادة في الإمارات حاليًا — اختر التوصيل.",
    ck_treat_note: "العلاجات تتم في عيادتنا بالأحساء — وسنتواصل معك لتحديد الموعد.",
    pay_card: "بطاقة", pay_card_s: "فيزا · ماستركارد · مدى", pay_applepay: "Apple Pay", pay_applepay_s: "دفع سريع من جوالك", pay_tabby: "تابي", pay_tabby_s: "قسّمها على 4 بدون فوائد", pay_tamara: "تمارا", pay_tamara_s: "قسّمها على 3–4 دفعات", pay_klarna: "الدفع على 3", pay_klarna_s: "أقساط بدون فوائد", pay_cod: "الدفع عند الاستلام", pay_cod_s: "ادفع عند استلام الطلب", pay_clinic: "الدفع في العيادة", pay_clinic_s: "يوم زيارتك",
    ck_secure: "لا يتم خصم أي مبلغ هنا. بعد تأكيد طلبك يصلك رابط دفع آمن بالطريقة التي اخترتها.",
    ck_send: "أرسل طلبك", ck_e1: "أضف اسمك ورقم جوالك، أو سجّل الدخول.", ck_e2: "اختر مدينتك.",
    ck_done_t: "تم استلام طلبك", ck_done_s: "شكرًا لك — سيتواصل معك فريقنا قريبًا لتأكيد الطلب والتوصيل والدفع.", ck_demo: "نسخة تجريبية — لا يتم إرسال أي طلب أو بيانات حاليًا.",
    ac_in: "تسجيل الدخول", ac_up: "حساب جديد", ac_in_t: "أهلًا بعودتك", ac_up_t: "أنشئ حسابك في ريبودي", ac_sub: "سنرسل إليك رمز تحقق — بلا كلمة مرور.", ac_id: "رقم الجوال أو البريد الإلكتروني", ac_code: "رمز التحقق (6 أرقام)", ac_send: "أرسل الرمز", ac_verify: "تحقق وتابع", ac_or: "أو", ac_demo: "نسخة تجريبية — تسجيل الدخول تجريبي ولا يتم حفظ أو إرسال أي بيانات.",
    pg_account: "حسابك", pgs_account: "سجّل دخولك لمتابعة طلباتك وحجوزاتك — أو تابع كزائر.",
    city_riyadh: "الرياض", city_jeddah: "جدة", city_makkah: "مكة المكرمة", city_madinah: "المدينة المنورة", city_dammam: "الدمام", city_khobar: "الخبر", city_ahsa: "الأحساء", city_dhahran: "الظهران", city_jubail: "الجبيل", city_qatif: "القطيف", city_taif: "الطائف", city_abha: "أبها", city_khamis: "خميس مشيط", city_tabuk: "تبوك", city_qassim: "القصيم (بريدة)", city_hail: "حائل", city_jazan: "جازان", city_najran: "نجران", city_yanbu: "ينبع", city_baha: "الباحة", city_jouf: "الجوف", city_arar: "عرعر",
    city_dubai: "دبي", city_abudhabi: "أبوظبي", city_sharjah: "الشارقة", city_ajman: "عجمان", city_rak: "رأس الخيمة", city_fujairah: "الفجيرة", city_uaq: "أم القيوين", city_alain: "العين" };
  const cityEn = { city_riyadh: "Riyadh", city_jeddah: "Jeddah", city_makkah: "Makkah", city_madinah: "Madinah", city_dammam: "Dammam", city_khobar: "Al Khobar", city_ahsa: "Al-Ahsa", city_dhahran: "Dhahran", city_jubail: "Jubail", city_qatif: "Qatif", city_taif: "Taif", city_abha: "Abha", city_khamis: "Khamis Mushait", city_tabuk: "Tabuk", city_qassim: "Qassim (Buraidah)", city_hail: "Hail", city_jazan: "Jazan", city_najran: "Najran", city_yanbu: "Yanbu", city_baha: "Al Baha", city_jouf: "Al Jouf", city_arar: "Arar", city_dubai: "Dubai", city_abudhabi: "Abu Dhabi", city_sharjah: "Sharjah", city_ajman: "Ajman", city_rak: "Ras Al Khaimah", city_fujairah: "Fujairah", city_uaq: "Umm Al Quwain", city_alain: "Al Ain" };
  Object.assign(en, cityEn);
  const S = { en, ar, fr: Object.assign({}, en, { ck_title: "Commande", ck_guest: "Continuer en invité", ck_signin: "Se connecter" }), de: Object.assign({}, en, { ck_title: "Kasse", ck_guest: "Als Gast fortfahren", ck_signin: "Anmelden" }) };
  for (const l in S) { T[l] = T[l] || {}; Object.assign(T[l], S[l]); } })();

(function () { const T = window.I18N || {}; const S = { en: { ba_ref: "Reference image — not a Rebody patient" }, ar: { ba_ref: "صورة مرجعية — ليست لمريض ريبودي" } }; S.fr = S.en; S.de = S.en;
  for (const l in S) { T[l] = T[l] || {}; Object.assign(T[l], S[l]); } })();

(function () { const T = window.I18N || {};
  const en = { pp_use: "How to use", pp_ship: "Delivery & returns", pp_faq: "Questions", pp_sfda: "SFDA-licensed", pp_fast: "Fast delivery", pp_ret_s: "Easy returns", pp_ret: "Unopened products can be returned within 14 days.", pp_now: "Buy now", pp_ship_to: "Delivering to", pp_change: "Change", pp_fbt2: "Often bought together", pp_add2: "Add both to basket",
    pp_warn: "Food supplement — not a substitute for a varied diet. Consult your doctor if pregnant, breastfeeding or on medication. Keep out of reach of children.",
    pq1: "Is this product original?", pa1: "Yes — Rebody’s own product, made for Rebody and licensed by the SFDA.", pq2: "Can I combine it with my clinic treatment?", pa2: "Many clients do; ask your clinician at your visit if you are unsure.", pq3: "How long until it arrives?", pa3: "Delivery time depends on your city — see the delivery tab." };
  const ar = { pp_use: "طريقة الاستخدام", pp_ship: "التوصيل والاسترجاع", pp_faq: "أسئلة", pp_sfda: "مسجّل لدى الهيئة العامة للغذاء والدواء (السعودية)", pp_fast: "توصيل سريع", pp_ret_s: "استرجاع سهل", pp_ret: "يمكن استرجاع المنتجات غير المفتوحة خلال 14 يومًا.", pp_now: "اشترِ الآن", pp_ship_to: "التوصيل إلى", pp_change: "تغيير", pp_fbt2: "يُشترى معًا غالبًا", pp_add2: "أضف المنتجين إلى السلة",
    pp_warn: "مكمل غذائي — لا يغني عن نظام غذائي متنوع. استشر طبيبك في حال الحمل أو الرضاعة أو تناول أدوية. يُحفظ بعيدًا عن متناول الأطفال.",
    pq1: "هل المنتج أصلي؟", pa1: "نعم — منتج ريبودي الخاص، ومرخّص من هيئة الغذاء والدواء.", pq2: "هل يمكنني استخدامه مع علاجي في العيادة؟", pa2: "يجمع كثير من عملائنا بينهما، ويمكنك سؤال المختص خلال زيارتك عن أي استفسار.", pq3: "متى يصلني الطلب؟", pa3: "تختلف مدة التوصيل حسب مدينتك — راجع تبويب التوصيل." };
  const S = { en, ar, fr: en, de: en };
  for (const l in S) { T[l] = T[l] || {}; Object.assign(T[l], S[l]); } })();

(function () { const T = window.I18N || {};
  const en = { pkv_book: "Book this package", pkv_inc: "What’s included", pkv_doc: "Doctor-led plan", pkv_how: "How it works", pkv_s1: "Book your first visit — consultation and measurements.", pkv_s2: "Your sessions are scheduled across the programme.", pkv_s3: "Review visit to compare results and plan the next step.", pk_note: "Pay in full, in instalments, or at the clinic. Suitability is confirmed at your consultation." };
  const ar = { pkv_book: "احجز موعد الباقة", pkv_inc: "ماذا تشمل الباقة", pkv_doc: "بإشراف طبيب", pkv_how: "كيف تسير الباقة", pkv_s1: "احجز أول زيارة — استشارة وقياسات.", pkv_s2: "نوزّع جلساتك على مدة البرنامج.", pkv_s3: "زيارة مراجعة لمقارنة النتيجة وتحديد الخطوة التالية.", pk_note: "ادفع كامل المبلغ أو بالتقسيط أو في العيادة. يتأكد المختص من ملاءمتها لك في الاستشارة." };
  const S = { en, ar, fr: en, de: en }; for (const l in S) { T[l] = T[l] || {}; Object.assign(T[l], S[l]); } })();
(function () { const T = window.I18N || {};
  const en = { pp_brand: "Rebody supplements", pp_bnpl4: "Or 4 interest-free payments:", pp_bnpl3: "Or 3 interest-free payments:", pp_pack: "Pack", pp_pk1: "1 pack", pp_pk2: "2 packs", pp_pk3: "3 packs" };
  const ar = { pp_brand: "مكملات ريبودي", pp_bnpl4: "أو 4 دفعات بدون فوائد:", pp_bnpl3: "أو 3 دفعات بدون فوائد:", pp_pack: "العبوة", pp_pk1: "عبوة واحدة", pp_pk2: "عبوتان", pp_pk3: "3 عبوات" };
  const S = { en, ar, fr: en, de: en }; for (const l in S) { T[l] = T[l] || {}; Object.assign(T[l], S[l]); } })();
(function () { const T = window.I18N || {};
  const en = { svt_how: "How it works", svt_why: "Why Rebody", svt_steps: "Your treatment", svt_res: "Results timeline", svt_fit: "Is it for me?", svt_cmp: "Compare", svt_care: "Before & aftercare", svt_faq: "FAQ" };
  const ar = { svt_how: "كيف يعمل", svt_why: "لماذا ريبودي", svt_steps: "خطوات العلاج", svt_res: "النتيجة المتوقعة", svt_fit: "هل يناسبني؟", svt_cmp: "مقارنة", svt_care: "قبل العلاج وبعده", svt_faq: "أسئلة" };
  const S = { en, ar, fr: en, de: en }; for (const l in S) { T[l] = T[l] || {}; Object.assign(T[l], S[l]); } })();
(function () { const T = window.I18N || {};
  const en = { dv3d_k: "3D · scroll to explore", dv3d_t: "The devices journey: CRISTAL Pro and Venus Legacy", dv3d_s: "Watch each device come apart piece by piece, then see which applicator treats each area of the body.", dv3d_cta: "Open the journey", ba_ref: "Reference image", svt_vid: "Videos", pg_plan: "Build your own plan", pgs_plan: "Pick treatments and sessions — 6+ sessions save 10%, 10+ save 15%.", tr_k: "Why Rebody", tr_t: "Licensed, regulated — and built around you", ck_e3: "Please complete the delivery address (area, street, building" + " and postcode in the UK).", ab_k5: "How we work", ab_h5: "Four steps, one team", ab_s1t: "Consult", ab_s1d: "A clinician listens to your goals, checks your history and measures your starting point.", ab_s2t: "Plan", ab_s2d: "One written plan with clear sessions, timings and price — no surprises later.", ab_s3t: "Treat", ab_s3d: "Doctor-led treatments with modern devices, at a pace that fits your life.", ab_s4t: "Review", ab_s4d: "We re-measure at every visit and adjust the plan until you reach your result.", abn_t: "treatments", abn_c: "specialties", abn_p: "Rebody products", abn_m: "countries we deliver to", ac_demo_f: "Preview a sample customer file", ac_id: "Mobile number or email", ac_id_p: "5X XXX XXXX  or  name@email.com", ac_id_h: "Type a number and the country code appears — or type your email.", cc_search: "Search country or code", ac_tel: "Mobile", ac_mail: "Email", ac_first: "First name", ac_last: "Last name", ac_soc_google: "Continue with Google", ac_soc_apple: "Continue with Apple", ac_soc_microsoft: "Continue with Microsoft", ac_soc_demo: "Social sign-in will be connected at launch — preview only." };
  const ar = { dv3d_k: "ثلاثي الأبعاد · مرّر للاستكشاف", dv3d_t: "رحلة الأجهزة: CRISTAL Pro وVenus Legacy", dv3d_s: "شاهد كل جهاز يتفكّك قطعةً قطعة، ثم اعرف أيّ رأس يعالج كل منطقة في الجسم.", dv3d_cta: "افتح الرحلة", ba_ref: "صورة مرجعية", svt_vid: "فيديوهات", pg_plan: "صمّم برنامجك الخاص", pgs_plan: "6 جلسات فأكثر: وفّر ⁦10%⁩ · 10 جلسات فأكثر: وفّر ⁦15%⁩", tr_k: "لماذا ريبودي", tr_t: "عيادة مرخّصة ومنظّمة، مصمَّمة حولك", ck_e3: "أكمل عنوان التوصيل: الحي والشارع ورقم المبنى.", ab_k5: "طريقة عملنا", ab_h5: "أربع خطوات وفريق واحد", ab_s1t: "استشارة", ab_s1d: "يستمع الطبيب إلى أهدافك، يراجع تاريخك الصحي، ويقيس نقطة البداية.", ab_s2t: "خطة", ab_s2d: "خطة مكتوبة بعدد الجلسات ومواعيدها وسعرها — بدون مفاجآت.", ab_s3t: "علاج", ab_s3d: "علاجات بإشراف أطباء وأجهزة حديثة، وبوتيرة تناسب حياتك.", ab_s4t: "متابعة", ab_s4d: "نعيد القياس في كل زيارة ونعدّل الخطة حتى تصل إلى نتيجتك.", abn_t: "علاج", abn_c: "تخصص", abn_p: "منتج من ريبودي", abn_m: "دول نوصل إليها", ac_demo_f: "اعرض ملفًا تجريبيًا لعميل", ac_id: "رقم الجوال أو البريد الإلكتروني", ac_id_p: "5X XXX XXXX  أو  name@email.com", ac_id_h: "اكتب رقمك ويظهر رمز الدولة تلقائيًا — أو اكتب بريدك.", cc_search: "ابحث باسم الدولة أو رمزها", ac_tel: "رقم الجوال", ac_mail: "البريد الإلكتروني", ac_first: "الاسم الأول", ac_last: "اسم العائلة", ac_soc_google: "المتابعة بحساب Google", ac_soc_apple: "المتابعة بحساب Apple", ac_soc_microsoft: "المتابعة بحساب Microsoft", ac_soc_demo: "التسجيل بالحسابات الخارجية يُربط عند الإطلاق — نسخة تجريبية." };
  const S = { en, ar, fr: en, de: en }; for (const l in S) { T[l] = T[l] || {}; Object.assign(T[l], S[l]); } })();
(function () { const T = window.I18N || {};
  const en = { db_member: "Rebody member", db_guest_n: "Rebody client", db_demo: "Preview with sample data — your real file appears here once accounts are connected.", dt_home: "Overview", dt_med: "Medical file", dt_appt: "Appointments", dt_orders: "Orders", dt_profile: "Profile",
    dh_hi: "Welcome back", dh_sub: "Here’s your treatment journey at a glance.", dh_ses: "sessions", dh_plan: "Your current plan",
    dm_profile: "Health profile", dm_blood: "Blood type", dm_allergy: "Allergies", dm_meds: "Current medication", dm_none: "None recorded", dm_consent: "Treatment consent", dm_signed: "Signed", dm_doctor: "Your clinician", dm_doc_n: "Rebody medical team",
    dm_inbody: "Body fat % (InBody)", dm_v: "Visit", dm_w: "Weight", dm_f: "Body fat", dm_m: "Muscle", dm_hist: "Treatment history", dm_care: "Aftercare & documents",
    dm_c1: "Drink plenty of water and keep active for 48 hours after each session.", dm_c2: "Use SPF daily on treated skin.", dm_c3: "Book your review 2 weeks after the last session.", dm_f1: "Consent form", dm_f2: "Treatment plan", dm_f3: "InBody report",
    dv_v1: "Consultation, InBody scan and photos. Plan agreed.", dv_v2: "Cristal Pro — 2 areas.", dv_v3: "Cristal Pro — 2 areas. Measurements reviewed.", dv_v4: "Venus Legacy — session 1.",
    da_next: "Next appointment", da_where: "Rebody clinic", da_new: "Book new", da_move: "Reschedule", da_past: "Past visits", da_done: "Completed",
    do_title: "Your orders", do_sub: "orders & items", ds_cart: "In basket", ds_done: "Delivered", ds_ship: "On the way", dp_sms: "Appointment reminders by SMS / WhatsApp", dp_mail: "Offers by email" };
  const ar = { db_member: "عضو ريبودي", db_guest_n: "عميل ريبودي", db_demo: "عرض تجريبي ببيانات مثال — ملفك الحقيقي يظهر هنا بعد ربط الحسابات.", dt_home: "نظرة عامة", dt_med: "الملف الطبي", dt_appt: "المواعيد", dt_orders: "الطلبات", dt_profile: "الملف الشخصي",
    dh_hi: "أهلًا بعودتك", dh_sub: "هذه رحلتك العلاجية باختصار.", dh_ses: "جلسات", dh_plan: "خطتك الحالية",
    dm_profile: "الملف الصحي", dm_blood: "فصيلة الدم", dm_allergy: "الحساسية", dm_meds: "الأدوية الحالية", dm_none: "لا يوجد", dm_consent: "موافقة العلاج", dm_signed: "موقّعة", dm_doctor: "المختص المتابع", dm_doc_n: "الفريق الطبي في ريبودي",
    dm_inbody: "نسبة الدهون (InBody)", dm_v: "زيارة", dm_w: "الوزن", dm_f: "الدهون", dm_m: "العضلات", dm_hist: "سجل العلاجات", dm_care: "التعليمات والمستندات",
    dm_c1: "اشرب كمية كافية من الماء وحافظ على نشاطك 48 ساعة بعد كل جلسة.", dm_c2: "استخدم واقي الشمس يوميًا على المنطقة المعالجة.", dm_c3: "احجز المراجعة بعد أسبوعين من آخر جلسة.", dm_f1: "نموذج الموافقة", dm_f2: "خطة العلاج", dm_f3: "تقرير InBody",
    dv_v1: "استشارة وتحليل InBody وتصوير. تم الاتفاق على الخطة.", dv_v2: "Cristal Pro — منطقتان.", dv_v3: "Cristal Pro — منطقتان. مراجعة القياسات.", dv_v4: "Venus Legacy — الجلسة الأولى.",
    da_next: "الموعد القادم", da_where: "عيادة ريبودي", da_new: "حجز جديد", da_move: "تغيير الموعد", da_past: "الزيارات السابقة", da_done: "تمت",
    do_title: "طلباتك", do_sub: "طلبات ومنتجات", ds_cart: "في السلة", ds_done: "تم التوصيل", ds_ship: "في الطريق", dp_sms: "تذكير المواعيد برسالة / واتساب", dp_mail: "العروض عبر البريد الإلكتروني" };
  const S = { en, ar, fr: en, de: en }; for (const l in S) { T[l] = T[l] || {}; Object.assign(T[l], S[l]); } })();
(function () { const T = window.I18N || {};
  const en = { f_opt: "(optional)", f_req: "Required", f_fix: "Please complete the highlighted fields.", bk_pref: "your details are filled in.", bk_have: "Have an account?" };
  const ar = { f_opt: "(اختياري)", f_req: "حقل مطلوب", f_fix: "أكمل الحقول المحددة باللون الأحمر.", bk_pref: "بياناتك معبّأة تلقائيًا.", bk_have: "لديك حساب؟" };
  const S = { en, ar, fr: en, de: en }; for (const l in S) { T[l] = T[l] || {}; Object.assign(T[l], S[l]); } })();
(function () { const T = window.I18N || {}; const S = { en: { sv_this: "You are viewing this" }, ar: { sv_this: "الخدمة المعروضة" } }; S.fr = S.en; S.de = S.en; for (const l in S) { T[l] = T[l] || {}; Object.assign(T[l], S[l]); } })();
(function () { const T = window.I18N || {};
  const en = { tg_new: "New", svt_ba: "Before & after", svt_rv: "Reviews", sv_ba_soon: "Before & after photos coming soon", sv_ba_soon_d: "We only show photos of Rebody patients, with their written consent. Ask to see examples at your consultation.", sv_rv_t: "Verified reviews coming soon", sv_rv_d: "Reviews from real Rebody clients will appear here after launch — we never publish invented ratings." };
  const ar = { tg_new: "جديد", svt_ba: "قبل وبعد", svt_rv: "التقييمات", sv_ba_soon: "صور قبل وبعد قريبًا", sv_ba_soon_d: "نعرض فقط صور مرضى ريبودي بموافقتهم المكتوبة. اطلب الاطلاع على أمثلة في استشارتك.", sv_rv_t: "تقييمات موثّقة قريبًا", sv_rv_d: "تظهر هنا آراء عملاء ريبودي الحقيقيين بعد الإطلاق — لا ننشر تقييمات غير حقيقية." };
  const S = { en, ar, fr: en, de: en }; for (const l in S) { T[l] = T[l] || {}; Object.assign(T[l], S[l]); } })();

/* devices3d hooks (kept here so index.html / app.js stay untouched):
   1) loads the device showcase (devices-x.js + devices-x.css) for the technology page
   2) ?book=consult opens the booking modal once */
(function () {
  try {
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'assets/devices-x.css'; document.head.appendChild(l);
    var sc = document.createElement('script'); sc.src = 'assets/devices-x.js'; sc.defer = true; document.head.appendChild(sc);
    var l2 = document.createElement('link'); l2.rel = 'stylesheet'; l2.href = 'assets/devices-scroll.css'; document.head.appendChild(l2);
    var s2 = document.createElement('script'); s2.src = 'assets/devices-scroll.js'; s2.defer = true; document.head.appendChild(s2);
    var l3 = document.createElement('link'); l3.rel = 'stylesheet'; l3.href = 'assets/plan-x.css'; document.head.appendChild(l3);
    ['plan-x.js', 'ar-justify.js'].forEach(function (f) { var e = document.createElement('script'); e.src = 'assets/' + f; e.defer = true; document.head.appendChild(e); });
  } catch (e) {}
  function stories() {
    var C = window.REBODY, g = document.getElementById('resGrid'); if (!C || !C.clinicStories || !g) return;
    var ar = document.documentElement.lang === 'ar', box = document.getElementById('rbStories');
    if (box && box.dataset.l === (ar ? 'ar' : 'en')) return; if (box) box.remove();
    box = document.createElement('div'); box.id = 'rbStories'; box.className = 'rb-stories'; box.dataset.l = ar ? 'ar' : 'en';
    box.innerHTML = '<div class="sec-head"><div><div class="eyebrow">' + (ar ? 'من عيادات ريبودي' : 'From Rebody clinics') + '</div><h2 class="h2">' + (ar ? 'قصص عملائنا' : 'Our clients’ stories') + '</h2></div></div><div class="vd-grid">' +
      C.clinicStories.map(function (x) { return '<figure class="vcard vd-card"><div class="vwrap"><video controls playsinline preload="none" poster="' + x.poster + '"><source src="' + x.src + '" type="video/mp4"></video></div><figcaption><b>' + (ar ? x.ar : x.en) + '</b></figcaption></figure>'; }).join('') +
      '</div><p class="vary">' + (ar ? 'من عيادة ريبودي في الأحساء. النتائج تختلف من شخص لآخر.' : 'Filmed at Rebody’s Al-Ahsa clinic. Results vary from person to person.') + '</p>';
    var note = document.getElementById('resNote'); (note || g).insertAdjacentElement('afterend', box);
  }
  function steps() {
    var P = ['hb_consult', 'hb_inbody', 'hb_measure', 'hb_welcome'];
    document.querySelectorAll('.steps .step').forEach(function (st, i) { if (!P[i] || st.querySelector('.st-ph')) return; var im = document.createElement('img'); im.className = 'st-ph'; im.alt = ''; im.loading = 'lazy'; im.src = 'assets/media/rebody/journey/' + P[i] + '.webp'; st.insertBefore(im, st.firstChild); });
  }
  function hooks() { try { stories(); steps(); } catch (e) {} }
  addEventListener('hashchange', function () { setTimeout(hooks, 300); });
  new MutationObserver(function () { setTimeout(hooks, 100); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'data-page'] });
  function boot() {
    setTimeout(hooks, 600);
    try {
      var q = new URLSearchParams(location.search).get('book');
      if (q) setTimeout(function () { var b = document.querySelector('[data-book="' + q + '"]') || document.querySelector('[data-book="consult"]'); if (b) b.click(); try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {} }, 1600);
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
/* better page-hero lines */
(function () { var T = window.I18N || {}; var S = {
  ar: { pgs_results: 'قارن بنفسك: حرّك الخط على كل صورة، واختر المنطقة التي تهمك.' },
  en: { pgs_results: 'Compare for yourself: drag the line on each photo and pick the area you care about.' },
  fr: { pgs_results: 'Comparez vous-même : faites glisser la ligne sur chaque photo et choisissez votre zone.' },
  de: { pgs_results: 'Vergleichen Sie selbst: Ziehen Sie die Linie auf jedem Foto und wählen Sie Ihre Zone.' } };
  for (var l in S) { T[l] = T[l] || {}; for (var k in S[l]) T[l][k] = S[l][k]; } })();

/* product details for the full Rebody.com catalogue (Dec 2026): names, format and ingredients only, no health claims */
(function () {
  var D = window.RB_PD = window.RB_PD || { en: {}, ar: {} };
  var en = {
    postburn: D.en.p_boost,
    burn: [["Ingredients", "L-carnitine, raspberry ketone, blackberry extract, gum arabic, glucomannan"], ["Per sachet", "15 kcal, 0.12 g sugar"], ["Flavour", "Berry"], ["Pack", "30 sachets × 4 g (120 g)"], ["Use", "One sachet in 200–250 ml cold water, no more than one a day"]],
    omega3: [["Contains", "Purified fish oil concentrate with EPA & DHA"], ["Form", "Softgel capsules"], ["Count", "90 softgels"]],
    spirulina: [["Blend", "Spirulina, chlorella, wheatgrass, barley grass"], ["Form", "Vegetarian capsules"], ["Count", "120 capsules"], ["Free from", "Artificial flavours"]],
    d3: [["Vitamin D3", "5000 IU"], ["Form", "Softgel capsules"], ["Count", "90 softgels"]],
    zinc: [["Contains", "Zinc picolinate"], ["Form", "Capsules"], ["Count", "90 capsules"]],
    magnesium: [["Contains", "Magnesium glycinate"], ["Form", "Capsules"], ["Count", "90 capsules"]],
    multivit: [["Type", "Vitamins and minerals for women"], ["Form", "Capsules"], ["Count", "90 capsules"]],
    berberine: [["Contains", "Plant-based berberine extract"], ["Form", "Vegetarian capsules"], ["Count", "90 capsules"]],
    ashwagandha: [["Contains", "Organic ashwagandha extract"], ["Form", "Capsules"], ["Count", "90 capsules"]],
    sleep: [["Blend", "Chamomile, lavender, apple, cardamom"], ["Pack", "30 pyramid bags (60 g), individually wrapped"]],
    care: [["Blend", "Green tea, cinnamon, fennel, lemon peel, apple"], ["Pack", "30 pyramid bags (60 g), individually wrapped"]],
    go: [["Blend", "Green tea, lemon verbena, jasmine, ginkgo leaves"], ["Pack", "30 pyramid bags (60 g), individually wrapped"]]
  };
  var ar = {
    postburn: D.ar.p_boost,
    burn: [["المكونات", "إل كارنيتين، كيتون التوت، مستخلص العليق، الصمغ العربي، الجلوكومانان"], ["لكل ظرف", "15 سعرة، 0.12 جم سكر"], ["النكهة", "التوت"], ["العبوة", "30 ظرفًا × 4 جم (120 جم)"], ["الاستخدام", "ظرف واحد في 200 إلى 250 مل ماء بارد، ولا يزيد عن ظرف يوميًا"]],
    omega3: [["المحتوى", "مركّز زيت سمك منقّى"], ["الأحماض الدهنية", "EPA · DHA"], ["الشكل", "كبسولات هلامية"], ["العدد", "90 كبسولة"]],
    spirulina: [["الخلطة", "سبيرولينا، كلوريلا، عشبة القمح، عشبة الشعير"], ["الشكل", "كبسولات نباتية"], ["العدد", "120 كبسولة"], ["خالٍ من", "النكهات الصناعية"]],
    d3: [["فيتامين د3", "5000 وحدة دولية"], ["الشكل", "كبسولات هلامية"], ["العدد", "90 كبسولة"]],
    zinc: [["المحتوى", "زنك بيكولينات"], ["الشكل", "كبسولات"], ["العدد", "90 كبسولة"]],
    magnesium: [["المحتوى", "ماغنيسيوم جلايسينات"], ["الشكل", "كبسولات"], ["العدد", "90 كبسولة"]],
    multivit: [["النوع", "فيتامينات ومعادن للنساء"], ["الشكل", "كبسولات"], ["العدد", "90 كبسولة"]],
    berberine: [["المحتوى", "مستخلص بربرين نباتي"], ["الشكل", "كبسولات نباتية"], ["العدد", "90 كبسولة"]],
    ashwagandha: [["المحتوى", "مستخلص أشواجندا عضوي"], ["الشكل", "كبسولات"], ["العدد", "90 كبسولة"]],
    sleep: [["الخلطة", "البابونج، الخزامى، التفاح، الهيل"], ["العبوة", "30 كيسًا هرميًا (60 جم) مغلفة فرديًا"]],
    care: [["الخلطة", "شاي أخضر، قرفة، شمر، قشر الليمون، تفاح"], ["العبوة", "30 كيسًا هرميًا (60 جم) مغلفة فرديًا"]],
    go: [["الخلطة", "شاي أخضر، لويزة، ياسمين، أوراق الجنكة"], ["العبوة", "30 كيسًا هرميًا (60 جم) مغلفة فرديًا"]]
  };
  Object.keys(en).forEach(function (k) { if (en[k]) D.en[k] = en[k]; });
  Object.keys(ar).forEach(function (k) { if (ar[k]) D.ar[k] = ar[k]; });
})();

/* Rebody Journal v2 (12 Dec): new articles. Each: id, cat, min, img, t/d (title, standfirst), k (key points), b (sections) */
(function () {
  var S = 'assets/media/stock/', R = 'assets/media/rebody/images/';
  window.RB_JX = [
    { id: 'a1', cat: 'body', min: 5, img: S + 'u-40.webp', old: 1, k: {
      ar: ['تجميد الدهون إجراء دون جراحة لمناطق صغيرة عنيدة.', 'شفط الدهون جراحة لكميات أكبر وتحتاج فترة تعافٍ.', 'لا يعدّ أيّ منهما وسيلة لإنقاص الوزن.'],
      en: ['Fat freezing is non-surgical and suits small stubborn areas.', 'Liposuction is surgery for larger volumes and needs recovery time.', 'Neither one is a weight-loss treatment.'] } },
    { id: 'a2', cat: 'body', min: 4, img: S + 'u-72.webp', old: 2, k: {
      ar: ['الميزان يعطي رقمًا واحدًا لا يفرّق بين الدهون والعضلات.', 'تحليل InBody يوضح تكوين الجسم ونسبه.', 'نستخدمه لنقيس التقدم بين الجلسات بدقة أكبر.'],
      en: ['Scales give one number that mixes fat and muscle.', 'An InBody scan shows body composition in detail.', 'We use it to track progress between sessions.'] } },
    { id: 'a3', cat: 'skin', min: 6, img: S + 'u-16.webp', old: 3, k: {
      ar: ['جلسات الشد تُوزّع على أسابيع.', 'التحسن يظهر تدريجيًا خلال شهرين إلى ثلاثة.', 'واقي الشمس والروتين اليومي يحافظان على النتيجة.'],
      en: ['Tightening sessions are spread over several weeks.', 'Change shows gradually over two to three months.', 'Daily SPF and a steady routine help results last.'] } },
    { id: 'hydra', cat: 'skin', min: 4, img: R + '08-HydraFacial/hydrofacial-session-800.webp',
      t: { ar: 'الهيدرافيشل: ماذا يحدث في الجلسة؟', en: 'HydraFacial: what happens in a session?' },
      d: { ar: 'خطوات الجلسة من التنظيف حتى الترطيب، ولمن تناسب.', en: 'The steps from cleansing to hydration, and who it suits.' },
      k: { ar: ['الجلسة تستغرق نحو 45 دقيقة.', 'لا تحتاج فترة راحة في الغالب.', 'تناسب معظم أنواع البشرة بعد التقييم.'], en: ['A session takes about 45 minutes.', 'Most people need no downtime.', 'It suits most skin types after an assessment.'] },
      b: { ar: [
        ['ما هو الهيدرافيشل؟', 'علاج للبشرة يجمع بين التنظيف العميق والتقشير اللطيف وسحب الشوائب من المسام، ثم ترطيب البشرة بسيرومات مختارة حسب حالتها.'],
        ['خطوات الجلسة', 'تبدأ الجلسة بتنظيف الوجه، ثم تقشير لطيف، ثم سحب الشوائب بجهاز شفط خفيف، وتنتهي بترطيب وحماية. أغلب الناس يصفون الإحساس بأنه مريح.'],
        ['لمن يناسب؟', 'يناسب البشرة الباهتة والمسام الواسعة والجفاف. في حالات حب الشباب النشط أو التحسس الشديد يقرر المختص بعد الفحص إن كان مناسبًا أو يقترح بديلًا.'],
        ['بعد الجلسة', 'يمكن العودة للعمل مباشرة. يفضّل تجنب المكياج الثقيل لبقية اليوم، واستخدام واقي الشمس يوميًا. يحدد المختص عدد الجلسات وتوقيتها حسب هدفك.']],
        en: [
        ['What is HydraFacial?', 'A skin treatment that combines deep cleansing, gentle exfoliation and extraction, then hydrates the skin with serums chosen for its needs.'],
        ['The steps', 'Cleansing comes first, then gentle exfoliation, then extraction with light suction, and finally hydration and protection. Most people find it relaxing.'],
        ['Who it suits', 'It suits dull skin, enlarged pores and dryness. With active acne or very sensitive skin, your specialist decides after an assessment or suggests an alternative.'],
        ['Afterwards', 'You can go straight back to work. Skip heavy make-up for the rest of the day and use SPF daily. Your specialist plans how many sessions you need.']] } },
    { id: 'micro', cat: 'skin', min: 5, img: R + '06-Microneedling/microneedling-cheek-session-800.webp',
      t: { ar: 'الميكرونيدلنغ: دليلك قبل الجلسة وبعدها', en: 'Microneedling: your before and after guide' },
      d: { ar: 'كيف تستعد للجلسة، وما الذي تتوقعه في الأيام التالية.', en: 'How to prepare, and what to expect in the days that follow.' },
      k: { ar: ['أوقف المقشرات القوية قبل الجلسة بأيام.', 'الاحمرار الخفيف طبيعي ويهدأ خلال يوم أو يومين.', 'واقي الشمس ضروري بعد الجلسة.'], en: ['Stop strong exfoliants a few days before.', 'Mild redness is normal and settles in a day or two.', 'SPF is essential afterwards.'] },
      b: { ar: [
        ['فكرة العلاج', 'يستخدم جهاز بإبر دقيقة جدًا يُحدث قنوات صغيرة في سطح البشرة، فيحفّز تجددها الطبيعي. يُستخدم لتحسين ملمس البشرة وآثار الحبوب والمسام.'],
        ['قبل الجلسة', 'أخبر المختص بأي أدوية أو مستحضرات تستخدمها. توقف عن المقشرات القوية والريتينويد قبل الجلسة بعدة أيام حسب توجيهه، وتجنب التعرض المباشر للشمس.'],
        ['يوم الجلسة', 'يوضع كريم مخدر موضعي قبل البدء، ثم تستغرق المعالجة نحو 30 دقيقة. ستشعر بوخز خفيف أو اهتزاز.'],
        ['الأيام التالية', 'قد تلاحظ احمرارًا يشبه أثر الشمس الخفيف لمدة يوم أو يومين. استخدم منظفًا لطيفًا ومرطبًا وواقي شمس، وتجنب المكياج في اليوم الأول. التحسن يظهر تدريجيًا مع الجلسات.']],
        en: [
        ['How it works', 'A device with very fine needles creates tiny channels in the skin surface to prompt its natural renewal. It is used for texture, acne marks and pores.'],
        ['Before your session', 'Tell your specialist about any medicines or products you use. Stop strong exfoliants and retinoids a few days before, as advised, and avoid direct sun.'],
        ['On the day', 'A numbing cream is applied first, then treatment takes about 30 minutes. You will feel light prickling or vibration.'],
        ['The days after', 'Expect redness like mild sunburn for a day or two. Use a gentle cleanser, moisturiser and SPF, and skip make-up on the first day. Change builds gradually over the course.']] } },
    { id: 'laser', cat: 'body', min: 4, img: R + '09-Laser-Hair-Removal/laser-hair-removal-leg-session-800.webp',
      t: { ar: 'إزالة الشعر بالليزر: لماذا تحتاج عدة جلسات؟', en: 'Laser hair removal: why several sessions?' },
      d: { ar: 'علاقة الجلسات بدورة نمو الشعر، وكيف تستعد لكل جلسة.', en: 'How sessions follow the hair growth cycle, and how to prepare.' },
      k: { ar: ['الليزر يؤثر على الشعر في مرحلة النمو فقط.', 'الفاصل بين الجلسات أسابيع عدة.', 'احلق المنطقة قبل الجلسة ولا تنتفها.'], en: ['Laser works on hair in its growth phase only.', 'Sessions are several weeks apart.', 'Shave before a session; do not wax or pluck.'] },
      b: { ar: [
        ['دورة نمو الشعر', 'لا ينمو الشعر كله في الوقت نفسه. الليزر يؤثر على البصيلات في مرحلة النمو، لذلك نحتاج جلسات متتالية لنصل إلى البصيلات في مراحلها المختلفة.'],
        ['عدد الجلسات', 'يختلف العدد حسب المنطقة ولون الشعر والبشرة. يحدد المختص الخطة بعد الفحص، وتكون الجلسات عادة بفاصل أربعة إلى ثمانية أسابيع.'],
        ['قبل الجلسة', 'احلق المنطقة قبل الجلسة بيوم، وتجنب النتف والشمع لأنهما يزيلان البصيلة التي يستهدفها الليزر. تجنب التسمير والتعرض القوي للشمس.'],
        ['بعد الجلسة', 'قد تلاحظ احمرارًا خفيفًا يهدأ خلال ساعات. استخدم واقي الشمس وتجنب الحمامات الساخنة والرياضة الشاقة في يوم الجلسة.']],
        en: [
        ['The growth cycle', 'Hair does not all grow at once. Laser affects follicles in the growth phase, so a course of sessions reaches follicles at their different stages.'],
        ['How many sessions', 'It depends on the area, hair colour and skin tone. Your specialist plans the course after an assessment, usually four to eight weeks apart.'],
        ['Before a session', 'Shave the day before and avoid waxing or plucking, which remove the follicle the laser targets. Avoid tanning and strong sun.'],
        ['After a session', 'Mild redness settles within hours. Use SPF and skip hot baths and hard exercise on the day.']] } },
    { id: 'lips', cat: 'face', min: 5, img: R + '02-Lip-Filler/lip-filler-closeup-800.webp',
      t: { ar: 'فيلر الشفاه: أسئلة شائعة قبل أول جلسة', en: 'Lip filler: common questions before your first session' },
      d: { ar: 'كيف نختار الكمية والشكل، وما الذي يحدث بعد الحقن.', en: 'How we choose amount and shape, and what happens after.' },
      k: { ar: ['نبدأ بكمية قليلة ونراجع بعد أسبوعين.', 'الانتفاخ الخفيف طبيعي في الأيام الأولى.', 'الهدف شكل متناسق مع ملامحك.'], en: ['We start small and review after two weeks.', 'Mild swelling is normal at first.', 'The aim is balance with your features.'] },
      b: { ar: [
        ['كيف نحدد الشكل المناسب؟', 'في الاستشارة ندرس تناسق الوجه ونسمع ما تريده. الهدف شفاه متناسقة مع ملامحك، لذلك نفضّل البدء بكمية قليلة ثم المراجعة.'],
        ['هل الحقن مؤلم؟', 'نستخدم كريمًا مخدرًا موضعيًا، وتحتوي أغلب أنواع الفيلر على مادة مخدرة. معظم الناس يصفون الإحساس بأنه ضغط خفيف.'],
        ['بعد الجلسة', 'الانتفاخ والكدمات الخفيفة طبيعية في الأيام الأولى وتهدأ تدريجيًا. تجنب الرياضة الشاقة والحرارة العالية في أول يومين.'],
        ['المراجعة', 'نراجعك بعد نحو أسبوعين لنرى الشكل بعد استقرار الانتفاخ، ونقرر معك إن كان يحتاج تعديلًا بسيطًا.']],
        en: [
        ['Choosing the right shape', 'At your consultation we study facial balance and listen to what you want. The aim is lips in proportion with your features, so we prefer to start small and review.'],
        ['Does it hurt?', 'We use a numbing cream, and most fillers contain a local anaesthetic. Most people describe light pressure.'],
        ['Afterwards', 'Swelling and light bruising are normal at first and settle gradually. Avoid hard exercise and heat for the first two days.'],
        ['Your review', 'We see you after about two weeks, once swelling has settled, and decide together whether a small top-up is needed.']] } },
    { id: 'wrinkle', cat: 'face', min: 4, img: S + 'u-00.webp',
      t: { ar: 'حقن التجاعيد: ماذا تتوقع قبل الجلسة وبعدها؟', en: 'Wrinkle injections: what to expect before and after' },
      d: { ar: 'متى تظهر النتيجة، وما الذي تتجنبه في الساعات الأولى.', en: 'When results show, and what to avoid in the first hours.' },
      k: { ar: ['الجلسة قصيرة ولا تحتاج فترة راحة.', 'النتيجة تظهر تدريجيًا خلال أيام.', 'لا تضغط على المنطقة ولا تستلقِ في أول ساعات.'], en: ['A short session with no downtime.', 'Results show gradually over days.', 'Do not rub the area or lie flat for a few hours.'] },
      b: { ar: [
        ['الاستشارة أولًا', 'يقيّم الطبيب حركة عضلات الوجه وتاريخك الصحي، ويشرح ما يمكن توقعه وما لا يمكن، قبل أي حقن.'],
        ['الجلسة', 'تستغرق دقائق قليلة باستخدام إبر دقيقة جدًا. يمكنك العودة إلى يومك مباشرة.'],
        ['الساعات الأولى', 'تجنب لمس المنطقة أو الضغط عليها، ولا تستلقِ أو تمارس رياضة شاقة لبضع ساعات حسب توجيه الطبيب.'],
        ['متى تظهر النتيجة؟', 'تبدأ النتيجة بالظهور خلال أيام وتكتمل عادة خلال أسبوعين، ونراجعك بعدها. مدة استمرارها تختلف حسب المنطقة وطبيعة الجسم.']],
        en: [
        ['Consultation first', 'Your doctor assesses muscle movement and your health history, and explains what to expect and what not to expect, before any injection.'],
        ['The session', 'It takes a few minutes with very fine needles. You can carry on with your day.'],
        ['The first hours', 'Avoid touching or pressing the area, and avoid lying flat or hard exercise for a few hours, as your doctor advises.'],
        ['When results show', 'Change starts within days and usually settles by two weeks, when we review you. How long it lasts depends on the area and the person.']] } },
    { id: 'aftercare', cat: 'skin', min: 3, img: S + 'u-24.webp',
      t: { ar: 'العناية بالبشرة بعد الجلسات: قائمة بسيطة', en: 'Skin aftercare: a simple checklist' },
      d: { ar: 'خمس خطوات تحافظ بها على راحة بشرتك بعد أي جلسة.', en: 'Five steps to keep your skin comfortable after any session.' },
      k: { ar: ['منظف لطيف ومرطب بسيط.', 'واقي شمس كل يوم.', 'تواصل معنا إن لاحظت شيئًا غير معتاد.'], en: ['A gentle cleanser and a simple moisturiser.', 'SPF every day.', 'Contact us if anything feels unusual.'] },
      b: { ar: [
        ['بساطة الروتين', 'بعد الجلسة تكون البشرة أكثر حساسية. استخدم منظفًا لطيفًا ومرطبًا بسيطًا، وأجّل المقشرات والأحماض حتى يسمح المختص.'],
        ['واقي الشمس يوميًا', 'ضع واقي شمس واسع الطيف كل صباح وجدده عند الخروج، حتى في الأيام الغائمة أو داخل السيارة.'],
        ['الحرارة والرياضة', 'تجنب الساونا والحمامات الساخنة والرياضة الشاقة في اليوم الأول أو حسب نوع الجلسة.'],
        ['متى تتواصل معنا؟', 'إن لاحظت احمرارًا يزداد أو ألمًا أو أي شيء غير معتاد، تواصل مع العيادة مباشرة.']],
        en: [
        ['Keep it simple', 'Skin is more sensitive after treatment. Use a gentle cleanser and a plain moisturiser, and pause exfoliants and acids until your specialist says so.'],
        ['SPF every day', 'Apply a broad-spectrum SPF each morning and reapply when outdoors, even on cloudy days or in the car.'],
        ['Heat and exercise', 'Avoid saunas, hot baths and hard exercise on the first day, or as advised for your treatment.'],
        ['When to call us', 'If redness increases, or you notice pain or anything unusual, contact the clinic directly.']] } },
    { id: 'hair', cat: 'hair', min: 4, img: S + 'u-51.webp',
      t: { ar: 'تساقط الشعر: متى تحتاج استشارة؟', en: 'Hair loss: when to book a consultation' },
      d: { ar: 'علامات تستحق الانتباه، وما الذي يحدث في استشارة الشعر.', en: 'Signs worth noticing, and what a hair consultation involves.' },
      k: { ar: ['تساقط عدد من الشعرات يوميًا أمر طبيعي.', 'الخفة الواضحة أو المفاجئة تستحق الفحص.', 'نبدأ بفحص فروة الرأس ومعرفة السبب.'], en: ['Losing some hairs daily is normal.', 'Clear or sudden thinning is worth checking.', 'We start with a scalp check to find the cause.'] },
      b: { ar: [
        ['ما الطبيعي؟', 'يتساقط عدد من الشعرات يوميًا كجزء من دورة الشعر الطبيعية، وتنمو مكانها شعرات جديدة.'],
        ['علامات تستحق الانتباه', 'خفة واضحة في منطقة معينة، أو تراجع خط الشعر، أو تساقط مفاجئ بكميات كبيرة، أو تغير في ملمس فروة الرأس.'],
        ['أسباب مختلفة', 'قد يرتبط التساقط بالوراثة أو الهرمونات أو التوتر أو التغذية أو حالات صحية أخرى، لذلك يختلف العلاج حسب السبب.'],
        ['في استشارة الشعر', 'نفحص فروة الرأس ونسأل عن تاريخك الصحي، وقد نطلب تحاليل من طبيبك. بعدها نشرح الخيارات المناسبة لك وتكلفتها.']],
        en: [
        ['What is normal', 'Losing some hairs each day is part of the natural hair cycle, and new hairs grow in their place.'],
        ['Signs worth noticing', 'Clear thinning in one area, a receding hairline, sudden heavy shedding, or a change in how your scalp feels.'],
        ['Different causes', 'Hair loss can relate to genetics, hormones, stress, diet or other health conditions, so treatment depends on the cause.'],
        ['At your consultation', 'We check your scalp and ask about your health history, and may ask for tests from your GP. Then we explain the options that suit you and their cost.']] } },
    { id: 'lymph', cat: 'body', min: 3, img: S + 'u-36.webp',
      t: { ar: 'التصريف اللمفاوي: ما الذي يحدث في الجلسة؟', en: 'Lymphatic drainage: what happens in a session?' },
      d: { ar: 'جلسة مساج بحركات خفيفة، ولماذا تُضاف إلى برامج الجسم.', en: 'A light-touch massage, and why it sits in body programmes.' },
      k: { ar: ['حركات خفيفة وإيقاع هادئ.', 'تُضاف غالبًا ضمن برامج الجسم.', 'اشرب الماء بعد الجلسة.'], en: ['Light, rhythmic movements.', 'Often part of body programmes.', 'Drink water after your session.'] },
      b: { ar: [
        ['ما هو التصريف اللمفاوي؟', 'نوع من المساج يعتمد على حركات خفيفة ومنتظمة باتجاه محدد، ويختلف عن المساج العميق.'],
        ['لماذا ضمن البرامج؟', 'يُضاف إلى برامج نحت الجسم ليكمل الجلسات الأخرى ويمنحك شعورًا بالخفة والراحة.'],
        ['أثناء الجلسة', 'تستغرق الجلسة نحو 45 دقيقة في جو هادئ. الإحساس مريح ولا يسبب ألمًا.'],
        ['بعد الجلسة', 'اشرب الماء، وتجنب الوجبات الثقيلة مباشرة. يحدد المختص عدد الجلسات ضمن برنامجك.']],
        en: [
        ['What is it?', 'A massage using light, rhythmic movements in a set direction, quite different from deep-tissue massage.'],
        ['Why in programmes', 'It is added to body-contouring programmes to complement the other sessions and leave you feeling light and comfortable.'],
        ['During the session', 'It takes about 45 minutes in a calm room. It feels relaxing, not painful.'],
        ['Afterwards', 'Drink water and avoid a heavy meal straight away. Your specialist sets the number of sessions in your programme.']] } },
    { id: 'visit', cat: 'guide', min: 3, img: S + 'u-70.webp',
      t: { ar: 'استشارتك الأولى في ريبودي: كيف تستعد؟', en: 'Your first Rebody consultation: how to prepare' },
      d: { ar: 'ما الذي تحضره معك، وما الذي يحدث خلال 45 دقيقة.', en: 'What to bring, and what happens in 45 minutes.' },
      k: { ar: ['أحضر قائمة أدويتك وأي تقارير سابقة.', 'اكتب أسئلتك قبل الموعد.', 'تخرج بخطة واضحة وسعر معروف.'], en: ['Bring your medicines list and past reports.', 'Write your questions down first.', 'Leave with a clear plan and price.'] },
      b: { ar: [
        ['قبل الموعد', 'اكتب ما يزعجك وما تتمنى تغييره، وأحضر قائمة بأدويتك وأي تقارير أو علاجات سابقة. يفضّل الحضور دون مكياج إن كانت الاستشارة للوجه أو البشرة.'],
        ['خلال الاستشارة', 'نسمع هدفك، ونفحص المنطقة، وقد نجري تحليل InBody أو فحص البشرة حسب الحاجة.'],
        ['الخطة والسعر', 'نشرح الخيارات المناسبة لك وعدد الجلسات والتكلفة بوضوح، لتقرر براحتك دون أي ضغط.'],
        ['بعد الاستشارة', 'يمكنك الحجز مباشرة أو أخذ وقتك للتفكير. فريقنا متاح للرد على أسئلتك بعد الزيارة.']],
        en: [
        ['Before you come', 'Note what bothers you and what you would like to change, and bring a list of medicines and any past reports. For face or skin visits, come without make-up if you can.'],
        ['During the consultation', 'We listen to your goal, examine the area and may run an InBody or skin scan.'],
        ['Plan and price', 'We explain the options that suit you, the number of sessions and the cost clearly, so you can decide with no pressure.'],
        ['After the visit', 'Book straight away or take your time. Our team is here to answer questions afterwards.']] } },
    { id: 'collagen', cat: 'prime', min: 3, img: 'assets/products/marine.webp',
      t: { ar: 'كيف تقرأ ملصق منتج الكولاجين؟', en: 'How to read a collagen product label' },
      d: { ar: 'نوع الكولاجين والكمية والمكونات الأخرى، بلغة بسيطة.', en: 'Collagen type, amount and other ingredients, in plain words.' },
      k: { ar: ['انظر إلى نوع الكولاجين ومصدره.', 'تحقق من الكمية في الحصة الواحدة.', 'اسأل المختص إن كنت تتناول أدوية.'], en: ['Check the collagen type and source.', 'Check the amount per serving.', 'Ask a specialist if you take medicines.'] },
      b: { ar: [
        ['المصدر والنوع', 'يذكر الملصق مصدر الكولاجين، بحريًا كان أو غيره، ونوعه مثل النوع الأول والثالث.'],
        ['الكمية في الحصة', 'ابحث عن كمية الكولاجين بالجرام في الحصة الواحدة وعدد الحصص في العبوة، لتعرف مدة استخدامها.'],
        ['المكونات الأخرى', 'تحتوي بعض المنتجات على فيتامينات أو نكهات أو محليات. اقرأ قائمة المكونات كاملة إن كان لديك تحسس من أي مادة.'],
        ['قبل البدء', 'المكملات الغذائية لا تغني عن نظام غذائي متوازن. إن كنت حاملًا أو مرضعًا أو تتناول أدوية، استشر طبيبك أو الصيدلي أولًا.']],
        en: [
        ['Source and type', 'The label states where the collagen comes from, marine or otherwise, and its type, such as type I and III.'],
        ['Amount per serving', 'Look for grams of collagen per serving and servings per pack, so you know how long it lasts.'],
        ['Other ingredients', 'Some products add vitamins, flavours or sweeteners. Read the full list if you have any allergies.'],
        ['Before you start', 'Food supplements do not replace a balanced diet. If you are pregnant, breastfeeding or take medicines, ask your doctor or pharmacist first.']] } },
    { id: 'spf', cat: 'skin', min: 3, img: S + 'u-42.webp',
      t: { ar: 'واقي الشمس: كيف تختاره وكم تضع منه؟', en: 'Sunscreen: how to choose it and how much to use' },
      d: { ar: 'الخطوة الأهم في أي روتين، خاصة بعد جلسات البشرة.', en: 'The most important step in any routine, especially after skin treatments.' },
      k: { ar: ['اختر واقيًا واسع الطيف.', 'كمية كافية تغطي الوجه والرقبة.', 'جدّده كل ساعتين عند التعرض للشمس.'], en: ['Choose broad-spectrum protection.', 'Use enough to cover face and neck.', 'Reapply every two hours in the sun.'] },
      b: { ar: [
        ['لماذا هو مهم؟', 'أشعة الشمس من أكثر ما يؤثر على البشرة، وتزداد أهمية الحماية بعد جلسات التقشير والليزر والميكرونيدلنغ.'],
        ['كيف تختاره؟', 'اختر واقيًا واسع الطيف بعامل حماية مناسب، وبقوام يناسب نوع بشرتك، دهنية كانت أو جافة.'],
        ['الكمية الصحيحة', 'يحتاج الوجه والرقبة كمية تعادل نحو ملعقة صغيرة. الكمية القليلة لا تعطي الحماية المكتوبة على العبوة.'],
        ['التجديد', 'جدّد الواقي كل ساعتين عند التعرض للشمس، وبعد التعرق أو السباحة.']],
        en: [
        ['Why it matters', 'Sun exposure is one of the biggest influences on skin, and protection matters even more after peels, laser and microneedling.'],
        ['How to choose', 'Pick a broad-spectrum SPF with a texture that suits your skin, oily or dry.'],
        ['How much', 'Face and neck need about a teaspoon. Using less does not give the protection on the label.'],
        ['Reapplying', 'Reapply every two hours in the sun, and after sweating or swimming.']] } }
  ];
})();
