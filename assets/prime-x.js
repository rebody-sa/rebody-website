/* =====================================================================
   REBODY PRIME (Rebody supplements & drinks) + REBODY X (offers & bundles)
   Product images: Rebody's own pack shots (rebodyclinic.com). UK prices are
   converted from the Rebody store (SAR) — owner to confirm before launch.
   No health claims: names, format and ingredients only (UK food-law safe).
   ===================================================================== */
(function () {
const C = window.REBODY, T = window.I18N, R = 0.2005, E = 1.17;
/* prices: Rebody.com store (SAR, Dec 2026) converted at ~0.2005 GBP per riyal, whole pounds */
const gbp = sar => Math.max(5, Math.round(sar * R));
const P = (sar, was) => ({ GBP: gbp(sar), EUR: Math.round(gbp(sar) * E), SAR: sar, wGBP: was ? gbp(was) : 0, wEUR: was ? Math.round(gbp(was) * E) : 0, wSAR: was || 0 });
/* all 23 products of the Rebody.com shop; img = file in assets/products */
const ALL = [
 { id: "marine", cat: "collagen", img: "marine", price: P(349.95) },
 { id: "multi", cat: "collagen", img: "multi", price: P(349.95) },
 { id: "gluta", cat: "beauty", img: "gluta", price: P(129.95) },
 { id: "biotin", cat: "beauty", img: "biotin", price: P(99.95) },
 { id: "multivit", cat: "beauty", img: "multivit", price: P(129.95) },
 { id: "omega3", cat: "beauty", img: "omega3", price: P(99.95) },
 { id: "d3", cat: "beauty", img: "d3", price: P(99.95) },
 { id: "zinc", cat: "beauty", img: "zinc", price: P(69.95) },
 { id: "magnesium", cat: "beauty", img: "magnesium", price: P(69.95) },
 { id: "spirulina", cat: "beauty", img: "spirulina", price: P(99.95) },
 { id: "berberine", cat: "beauty", img: "berberine", price: P(129.95) },
 { id: "ashwagandha", cat: "beauty", img: "ashwagandha", price: P(99.95) },
 { id: "postburn", cat: "drinks", img: "p_boost", price: P(299.95) },
 { id: "greencoffee", cat: "drinks", img: "greencoffee", price: P(299.95) },
 { id: "ananas", cat: "drinks", img: "ananas", price: P(299.95) },
 { id: "control", cat: "drinks", img: "control", price: P(249.95) },
 { id: "burn", cat: "drinks", img: "burn", price: P(249.95) },
 { id: "balance", cat: "tea", img: "balance", price: P(249.95) },
 { id: "detox", cat: "tea", img: "detox", price: P(249.95) },
 { id: "flow", cat: "tea", img: "flow", price: P(249.95) },
 { id: "sleep", cat: "tea", img: "sleep", price: P(249.95) },
 { id: "care", cat: "tea", img: "care", price: P(249.95) },
 { id: "go", cat: "tea", img: "go", price: P(249.95) }
];
/* products marked soon stay hidden until their pack photo is in assets/products */
C.prime = ALL.filter(p => !p.soon || (window.RB_PIMG || []).includes(p.id));
C.primeAll = ALL;
C.xoffers = [
 { id: "light", items: ["ananas", "greencoffee"], tag: "fit", price: P(419, 599.9) },
 { id: "fitness", items: ["ananas", "control", "greencoffee"], tag: "fit", price: P(589, 849.85) },
 { id: "morning", items: ["marine", "greencoffee"], tag: "collagen", price: P(449, 649.9) },
 { id: "comfort", items: ["marine", "flow"], tag: "collagen", price: P(419, 599.9) },
 { id: "double", items: ["multi", "marine"], tag: "collagen", price: P(489, 699.9) },
 { id: "clarity", items: ["marine", "gluta"], tag: "beauty", price: P(339, 479.9) },
 { id: "fresh", items: ["multi", "gluta"], tag: "beauty", price: P(339, 479.9) },
 { id: "radiance", items: ["gluta", "multi", "biotin"], tag: "beauty", price: P(409, 579.85) },
 { id: "beauty", items: ["marine", "gluta", "biotin", "multivit"], tag: "beauty", price: P(499, 709.8) }
];
const L = {
 en: { nav_prime: "Rebody Prime", nav_x: "Rebody X", pg_prime: "Rebody Prime", pgs_prime: "Rebody’s own supplements, coffees and teas — the daily routine that completes your clinic plan.", pg_x: "Rebody X", pgs_x: "Offers and bundles on Rebody products, while stocks last.",
   px_kicker: "Rebody Prime", px_title: "Your daily routine, by Rebody", px_sub: "Collagen, beauty supplements, coffees and teas from Rebody — available at the clinic.", px_all: "All", px_collagen: "Collagen", px_beauty: "For your beauty", px_drinks: "Daily drinks", px_tea: "Rebody Tea",
   px_ask: "Price coming soon", px_buy: "Notify me", px_note: "UK prices converted from the Rebody store and confirmed at launch. Food supplements are not a substitute for a varied, balanced diet.",
   xx_kicker: "Rebody X", xx_title: "Up to 30% off Rebody bundles", xx_sub: "Bundles for lightness, beauty and daily energy — while stocks last.", xx_fit: "Lightness & fitness", xx_collagen: "Collagen", xx_beauty: "Beauty", xx_save: "Save", xx_cta: "Reserve this bundle", xx_help: "Not sure which bundle suits you? Ask our team at your consultation.",
   pr_marine: "Marine Collagen", pd_marine: "Marine collagen peptides, types I & III", pr_multi: "Multi Collagen", pd_multi: "500 ml liquid, orange flavour", pr_gluta: "Glutathione", pd_gluta: "90 plant-based capsules with vitamin C and B3", pr_biotin: "Biotin", pd_biotin: "10,000 mcg · 90 capsules",
   pr_postburn: "Post Burn coffee", pd_postburn: "Green coffee with MCT C8 oil · 30 sachets", pr_greencoffee: "Premium Green Coffee", pd_greencoffee: "30 sachets", pr_control: "Control", pd_control: "Orange flavour · 30 sachets", pr_ananas: "Pineapple", pd_ananas: "Pineapple complex · 30 sachets",
   pr_balance: "Balance Tea", pd_balance: "30 tea bags", pr_detox: "Deep Detox Tea", pd_detox: "30 tea bags", pr_flow: "Flow Tea", pd_flow: "30 tea bags", pr_multivit: "Multivitamin", pd_multivit: "Daily multivitamin",
   xb_light: "Lightness Bundle", xb_fitness: "Fitness Bundle", xb_morning: "Morning Bundle", xb_comfort: "Comfort Bundle", xb_double: "Double Collagen", xb_clarity: "Clarity Bundle", xb_fresh: "Freshness Bundle", xb_radiance: "Radiance Bundle", xb_beauty: "Beauty Bundle" },
 fr: { nav_prime: "Rebody Prime", nav_x: "Rebody X", pg_prime: "Rebody Prime", pgs_prime: "Compléments, cafés et thés Rebody — la routine qui complète votre plan.", pg_x: "Rebody X", pgs_x: "Offres et coffrets Rebody, dans la limite des stocks.",
   px_kicker: "Rebody Prime", px_title: "Votre routine quotidienne, par Rebody", px_sub: "Collagène, compléments beauté, cafés et thés Rebody — disponibles à la clinique.", px_all: "Tout", px_collagen: "Collagène", px_beauty: "Beauté", px_drinks: "Boissons", px_tea: "Thés Rebody",
   px_ask: "Prix à la clinique", px_buy: "Réserver à la clinique", px_note: "Prix convertis depuis la boutique Rebody, confirmés au lancement. Les compléments ne remplacent pas une alimentation variée et équilibrée.",
   xx_kicker: "Rebody X", xx_title: "Jusqu’à −30 % sur les coffrets", xx_sub: "Coffrets légèreté, beauté et énergie — dans la limite des stocks.", xx_fit: "Légèreté & forme", xx_collagen: "Collagène", xx_beauty: "Beauté", xx_save: "Économisez", xx_cta: "Réserver ce coffret", xx_help: "Vous hésitez ? Demandez conseil lors de votre consultation." },
 de: { nav_prime: "Rebody Prime", nav_x: "Rebody X", pg_prime: "Rebody Prime", pgs_prime: "Rebody-Nahrungsergänzung, Kaffee und Tee – die tägliche Routine zu Ihrem Plan.", pg_x: "Rebody X", pgs_x: "Angebote und Bundles für Rebody-Produkte, solange der Vorrat reicht.",
   px_kicker: "Rebody Prime", px_title: "Ihre tägliche Routine von Rebody", px_sub: "Kollagen, Beauty-Supplements, Kaffee und Tee – in der Klinik erhältlich.", px_all: "Alle", px_collagen: "Kollagen", px_beauty: "Beauty", px_drinks: "Getränke", px_tea: "Rebody Tee",
   px_ask: "Preis in der Klinik", px_buy: "In der Klinik reservieren", px_note: "Preise aus dem Rebody-Shop umgerechnet, bei Start bestätigt. Nahrungsergänzungsmittel ersetzen keine abwechslungsreiche, ausgewogene Ernährung.",
   xx_kicker: "Rebody X", xx_title: "Bis zu 30 % auf Rebody-Bundles", xx_sub: "Bundles für Leichtigkeit, Schönheit und Energie – solange der Vorrat reicht.", xx_fit: "Leichtigkeit & Fitness", xx_collagen: "Kollagen", xx_beauty: "Beauty", xx_save: "Sie sparen", xx_cta: "Bundle reservieren", xx_help: "Unsicher? Fragen Sie bei Ihrer Beratung." },
 ar: { nav_prime: "ريبودي برايم", nav_x: "ريبودي X", pg_prime: "ريبودي برايم", pgs_prime: "مكملات وقهوة وشاي ريبودي — الروتين اليومي الذي يكمل خطتك في العيادة.", pg_x: "ريبودي X", pgs_x: "عروض وباقات منتجات ريبودي حتى نفاد الكمية.",
   px_kicker: "ريبودي برايم", px_title: "روتينك اليومي من ريبودي", px_sub: "الكولاجين ومكملات الجمال والقهوة والشاي من ريبودي — متوفرة في العيادة.", px_all: "الكل", px_collagen: "الكولاجين", px_beauty: "لجمالك", px_drinks: "مشروباتك اليومية", px_tea: "شاي ريبودي",
   px_ask: "السعر قريبًا", px_buy: "أبلغني", px_note: "الأسعار محوّلة من متجر ريبودي وتُؤكَّد عند الإطلاق. المكملات الغذائية لا تغني عن نظام غذائي متنوع ومتوازن.",
   xx_kicker: "ريبودي X", xx_title: "خصم حتى ⁦30%⁩ على باقات ريبودي", xx_sub: "باقات للرشاقة والجمال والطاقة اليومية — حتى نفاد الكمية.", xx_fit: "الرشاقة واللياقة", xx_collagen: "الكولاجين", xx_beauty: "الجمال", xx_save: "وفّر", xx_cta: "احجز الباقة", xx_help: "لست متأكدًا من الباقة المناسبة؟ اسأل فريقنا في استشارتك.",
   pr_marine: "الكولاجين البحري", pd_marine: "ببتيدات كولاجين بحري من النوعين الأول والثالث", pr_multi: "مالتي كولاجين", pd_multi: "سائل 500 مل بنكهة البرتقال", pr_gluta: "الجلوتاثيون", pd_gluta: "90 كبسولة نباتية مع فيتامين C وB3", pr_biotin: "البيوتين", pd_biotin: "10,000 ميكروجرام · 90 كبسولة",
   pr_postburn: "قهوة بوست بيرن", pd_postburn: "قهوة خضراء مع زيت MCT C8 · 30 كيسًا", pr_greencoffee: "القهوة الخضراء الفاخرة", pd_greencoffee: "30 كيسًا", pr_control: "كنترول", pd_control: "بنكهة البرتقال · 30 كيسًا", pr_ananas: "الأناناس", pd_ananas: "مركب الأناناس · 30 كيسًا",
   pr_balance: "شاي بالانس", pd_balance: "30 كيس شاي", pr_detox: "شاي ديب ديتوكس", pd_detox: "30 كيس شاي", pr_flow: "شاي فلو", pd_flow: "30 كيس شاي", pr_multivit: "مالتي فيتامين", pd_multivit: "فيتامينات يومية متعددة",
   xb_light: "باقة الرشاقة", xb_fitness: "باقة اللياقة", xb_morning: "باقة الصباح", xb_comfort: "باقة الراحة", xb_double: "الكولاجين المزدوج", xb_clarity: "باقة الصفاء", xb_fresh: "باقة الانتعاش", xb_radiance: "باقة الإشراقة", xb_beauty: "باقة الجمال" }
};
const W = {
 en: { pk_value: "Value if booked separately", pkd_refresh: "A fresher, rested face: anti-wrinkle on three areas plus two Profhilo sessions for hydration and skin quality.", pkd_sculpt: "Our body programme: fat reduction on four areas, skin tightening and lymphatic drainage, with InBody tracking.", pkd_glow: "Glowing, even skin: hydrating facials and microneedling with a medical SPF to keep results.", pkt_refresh: "About 6–8 weeks", pkt_sculpt: "About 8–12 weeks", pkt_glow: "About 6–9 weeks", xx_items: "products", xx_days: "About a 30-day routine", xw_light: "A light start to the day: pineapple complex with premium green coffee.", xw_fitness: "Three daily drinks for your active routine.", xw_morning: "Collagen in your morning coffee — one simple ritual.", xw_comfort: "Marine collagen by day, Flow tea to unwind.", xw_double: "Two collagen formats: liquid and powder.", xw_clarity: "Marine collagen paired with glutathione capsules.", xw_fresh: "Multi collagen paired with glutathione capsules.", xw_radiance: "Three beauty essentials: glutathione, collagen and biotin.", xw_beauty: "Our complete beauty set for skin, hair and nails care." },
 fr: { pk_value: "Valeur à l’unité", pkd_refresh: "Un visage reposé : anti-rides sur trois zones et deux séances de Profhilo.", pkd_sculpt: "Programme corps : réduction de graisse sur quatre zones, raffermissement et drainage, suivi InBody.", pkd_glow: "Une peau éclatante : soins hydratants, microneedling et SPF médical.", pkt_refresh: "Environ 6–8 semaines", pkt_sculpt: "Environ 8–12 semaines", pkt_glow: "Environ 6–9 semaines", xx_items: "produits", xx_days: "Routine d’environ 30 jours", xw_light: "Un début de journée léger : ananas et café vert.", xw_fitness: "Trois boissons pour une routine active.", xw_morning: "Le collagène dans votre café du matin.", xw_comfort: "Collagène le jour, thé Flow pour se détendre.", xw_double: "Deux formats de collagène : liquide et poudre.", xw_clarity: "Collagène marin et glutathion.", xw_fresh: "Multi collagène et glutathion.", xw_radiance: "Glutathion, collagène et biotine.", xw_beauty: "Le coffret beauté complet." },
 de: { pk_value: "Einzelpreis gesamt", pkd_refresh: "Ein frisches Gesicht: Anti-Falten an drei Zonen und zwei Profhilo-Sitzungen.", pkd_sculpt: "Körperprogramm: Fettreduktion an vier Zonen, Straffung und Lymphdrainage mit InBody.", pkd_glow: "Strahlende Haut: Hydrating Facials, Microneedling und medizinischer LSF.", pkt_refresh: "Etwa 6–8 Wochen", pkt_sculpt: "Etwa 8–12 Wochen", pkt_glow: "Etwa 6–9 Wochen", xx_items: "Produkte", xx_days: "Etwa 30 Tage Routine", xw_light: "Ein leichter Start: Ananas mit grünem Kaffee.", xw_fitness: "Drei Getränke für die aktive Routine.", xw_morning: "Kollagen im Morgenkaffee.", xw_comfort: "Kollagen am Tag, Flow-Tee am Abend.", xw_double: "Zwei Kollagen-Formen: flüssig und Pulver.", xw_clarity: "Meereskollagen mit Glutathion.", xw_fresh: "Multi-Kollagen mit Glutathion.", xw_radiance: "Glutathion, Kollagen und Biotin.", xw_beauty: "Das komplette Beauty-Set." },
 ar: { pk_value: "القيمة عند حجز كل علاج منفصلًا", pkd_refresh: "وجه أكثر نضارة وراحة: حقن التجاعيد لثلاث مناطق وجلستان Profhilo للترطيب وجودة البشرة.", pkd_sculpt: "برنامج الجسم: تقليل الدهون في أربع مناطق وشد البشرة والتصريف اللمفاوي مع متابعة InBody.", pkd_glow: "بشرة مشرقة وموحدة: جلسات ترطيب وميكرونيدلنغ مع واقي شمس طبي للحفاظ على النتيجة.", pkt_refresh: "نحو 6–8 أسابيع", pkt_sculpt: "نحو 8–12 أسبوعًا", pkt_glow: "نحو 6–9 أسابيع", xx_items: "منتجات", xx_days: "روتين لمدة 30 يومًا تقريبًا", xw_light: "بداية خفيفة ليومك: مركب الأناناس مع القهوة الخضراء الفاخرة.", xw_fitness: "ثلاثة مشروبات يومية لروتينك النشيط.", xw_morning: "الكولاجين في قهوة الصباح — طقس يومي بسيط.", xw_comfort: "كولاجين بحري في النهار وشاي فلو للاسترخاء.", xw_double: "شكلان من الكولاجين: سائل وبودرة.", xw_clarity: "الكولاجين البحري مع كبسولات الجلوتاثيون.", xw_fresh: "مالتي كولاجين مع كبسولات الجلوتاثيون.", xw_radiance: "ثلاث أساسيات للجمال: الجلوتاثيون والكولاجين والبيوتين.", xw_beauty: "مجموعة الجمال الكاملة للعناية بالبشرة والشعر والأظافر." } };
/* names and pack lines from the Rebody.com shop (Dec 2026) */
const N = {
 en: { px_beauty: "Supplements & vitamins",
   pr_marine: "Marine Collagen", pd_marine: "Pure peptide, types I & III · 300 g", pr_multi: "Multi Collagen", pd_multi: "500 ml liquid, orange flavour",
   pr_gluta: "Glutathione", pd_gluta: "90 vegetarian capsules", pr_biotin: "Biotin 10,000 mcg", pd_biotin: "90 capsules",
   pr_multivit: "Women’s Multivitamin", pd_multivit: "90 capsules", pr_omega3: "Omega-3 Fish Oil", pd_omega3: "EPA & DHA · 90 softgels",
   pr_d3: "Vitamin D3 5000 IU", pd_d3: "90 softgels", pr_zinc: "Zinc Picolinate", pd_zinc: "90 capsules", pr_magnesium: "Magnesium Glycinate", pd_magnesium: "90 capsules",
   pr_spirulina: "Spirulina", pd_spirulina: "120 vegetarian capsules", pr_berberine: "Berberine", pd_berberine: "90 vegetarian capsules", pr_ashwagandha: "Ashwagandha Extract", pd_ashwagandha: "90 capsules",
   pr_postburn: "Boost Burn Coffee", pd_postburn: "Instant coffee · 30 sachets (300 g)", pr_greencoffee: "Premium Green Coffee", pd_greencoffee: "Instant coffee · 30 sachets (300 g)",
   pr_ananas: "Ananas Pineapple Complex", pd_ananas: "30 sachets (90 g)", pr_control: "Control", pd_control: "Orange flavour · 30 sachets (120 g)", pr_burn: "Burn", pd_burn: "Berry flavour · 30 sachets (120 g)",
   pr_balance: "Balance Tea", pd_balance: "30 pyramid tea bags (60 g)", pr_detox: "Detox Tea", pd_detox: "30 pyramid tea bags (60 g)", pr_flow: "Flow Tea", pd_flow: "30 pyramid tea bags (60 g)",
   pr_sleep: "Sleep Tea", pd_sleep: "30 pyramid tea bags (60 g)", pr_care: "Care Tea", pd_care: "30 pyramid tea bags (60 g)", pr_go: "Go Tea", pd_go: "30 pyramid tea bags (60 g)" },
 ar: { px_beauty: "المكملات والفيتامينات",
   pr_marine: "مارين كولاجين", pd_marine: "بيور ببتيد نوع 1 و3 · 300 جم", pr_multi: "مالتي كولاجين", pd_multi: "سائل 500 مل بنكهة البرتقال",
   pr_gluta: "جلوتاثيون", pd_gluta: "90 كبسولة نباتية", pr_biotin: "بيوتين 10,000 ميكروجرام", pd_biotin: "90 كبسولة",
   pr_multivit: "مالتي فيتامين للنساء", pd_multivit: "90 كبسولة", pr_omega3: "أوميغا 3 زيت السمك", pd_omega3: "90 كبسولة هلامية",
   pr_d3: "فيتامين د3 5000 وحدة", pd_d3: "90 كبسولة هلامية", pr_zinc: "زنك بيكولينات", pd_zinc: "90 كبسولة", pr_magnesium: "ماغنيسيوم جلايسينات", pd_magnesium: "90 كبسولة",
   pr_spirulina: "سبيرولينا", pd_spirulina: "120 كبسولة نباتية", pr_berberine: "بربرين", pd_berberine: "90 كبسولة نباتية", pr_ashwagandha: "مستخلص الأشواجندا", pd_ashwagandha: "90 كبسولة",
   pr_postburn: "قهوة بوست بيرن", pd_postburn: "قهوة سريعة التحضير · 30 ظرفًا (300 جم)", pr_greencoffee: "قهوة بريميوم جرين", pd_greencoffee: "قهوة سريعة التحضير · 30 ظرفًا (300 جم)",
   pr_ananas: "أناناس", pd_ananas: "30 ظرفًا (90 جم)", pr_control: "كنترول", pd_control: "بنكهة البرتقال · 30 ظرفًا (120 جم)", pr_burn: "بيرن", pd_burn: "بنكهة التوت · 30 ظرفًا (120 جم)",
   pr_balance: "شاي بالانس", pd_balance: "30 كيس شاي هرمي (60 جم)", pr_detox: "شاي ديتوكس", pd_detox: "30 كيس شاي هرمي (60 جم)", pr_flow: "شاي فلو", pd_flow: "30 كيس شاي هرمي (60 جم)",
   pr_sleep: "شاي سليب", pd_sleep: "30 كيس شاي هرمي (60 جم)", pr_care: "شاي كير", pd_care: "30 كيس شاي هرمي (60 جم)", pr_go: "شاي جو", pd_go: "30 كيس شاي هرمي (60 جم)" }
};
N.fr = Object.assign({}, N.en, { px_beauty: "Compléments & vitamines" }); N.de = Object.assign({}, N.en, { px_beauty: "Supplements & Vitamine" });
/* full product names exactly as on the Rebody.com shop (owner, 10 Dec) */
const FULL = { en: {"marine": "Rebody Marine Collagen Pure Peptide Type 1 & 3, 300 g", "multi": "Rebody Multi Collagen Pure Peptide Liquid, 500 ml, Orange Flavour", "gluta": "Rebody Glutathione, 90 Vegetarian Capsules", "biotin": "Rebody Biotin 10,000 mcg, 90 Capsules", "multivit": "Rebody Women’s Multivitamin, 90 Capsules", "omega3": "Rebody Omega-3 Fish Oil with EPA & DHA, 90 Softgel Capsules", "d3": "Rebody Vitamin D3, 5000 IU, 90 Softgel Capsules", "zinc": "Rebody Zinc Picolinate, 90 Capsules", "magnesium": "Rebody Magnesium Glycinate, 90 Capsules", "spirulina": "Rebody Spirulina, 120 Vegetarian Capsules", "berberine": "Rebody Berberine, 90 Vegetarian Capsules", "ashwagandha": "Rebody Ashwagandha Extract, 90 Capsules", "postburn": "Rebody Boost Burn Coffee, Instant Coffee, 30 Sachets, 300 g", "greencoffee": "Rebody Premium Green Coffee, Instant Coffee, 30 Sachets, 300 g", "ananas": "Rebody Ananas Advanced Pineapple Complex, 30 Sachets, 90 g", "control": "Rebody Control Dietary Supplement, Orange Flavour, 30 Sachets, 120 g", "burn": "Rebody Burn Dietary Supplement, Berry Flavour, 30 Sachets, 120 g", "balance": "Rebody Balance Tea, 30 Pyramid Tea Bags, 60 g", "detox": "Rebody Detox Tea, 30 Pyramid Tea Bags, 60 g", "flow": "Rebody Flow Tea, 30 Pyramid Tea Bags, 60 g", "sleep": "Rebody Sleep Tea, 30 Pyramid Tea Bags, 60 g", "care": "Rebody Care Tea, 30 Pyramid Tea Bags, 60 g", "go": "Rebody Go Tea, 30 Pyramid Tea Bags, 60 g"}, ar: {"marine": "ريبودي مارين كولاجين بيور ببتيد نوع 1 و3، 300 جم", "multi": "ريبودي مالتي كولاجين بيور ببتيد، 500 مل سائل، نكهة البرتقال", "gluta": "ريبودي جلوتاثيون، 90 كبسولة نباتية", "biotin": "ريبودي بيوتين 10,000 ميكروجرام، 90 كبسولة", "multivit": "ريبودي مالتي فيتامين للنساء، 90 كبسولة", "omega3": "ريبودي أوميغا 3 زيت السمك، 90 كبسولة هلامية", "d3": "ريبودي فيتامين د3، 5000 وحدة دولية، 90 كبسولة هلامية", "zinc": "ريبودي زنك بيكولينات، 90 كبسولة", "magnesium": "ريبودي ماغنيسيوم جلايسينات، 90 كبسولة", "spirulina": "ريبودي سبيرولينا، 120 كبسولة نباتية", "berberine": "ريبودي بربرين، 90 كبسولة نباتية", "ashwagandha": "ريبودي مستخلص الأشواجندا، 90 كبسولة", "postburn": "ريبودي قهوة بوست بيرن، قهوة سريعة التحضير، 30 ظرفًا، 300 جم", "greencoffee": "ريبودي قهوة بريميوم جرين، قهوة سريعة التحضير، 30 ظرفًا، 300 جم", "ananas": "ريبودي أناناس بتركيبة البروميلين، 30 ظرفًا، 90 جم", "control": "ريبودي كنترول مكمل غذائي بنكهة البرتقال، 30 ظرفًا، 120 جم", "burn": "ريبودي بيرن مكمل غذائي بنكهة التوت، 30 ظرفًا، 120 جم", "balance": "ريبودي شاي بالانس، 30 ظرف شاي هرمي، 60 جم", "detox": "ريبودي شاي ديتوكس، 30 ظرف شاي هرمي، 60 جم", "flow": "ريبودي شاي فلو، 30 ظرف شاي هرمي، 60 جم", "sleep": "ريبودي شاي سليب، 30 ظرف شاي هرمي، 60 جم", "care": "ريبودي شاي كير، 30 ظرف شاي هرمي، 60 جم", "go": "ريبودي شاي جو، 30 ظرف شاي هرمي، 60 جم"} };
["en", "ar"].forEach(function (l) { Object.keys(FULL[l]).forEach(function (k) { N[l]["pr_" + k] = FULL[l][k]; }); });
N.fr = Object.assign({}, N.en, { px_beauty: "Compléments & vitamines" }); N.de = Object.assign({}, N.en, { px_beauty: "Supplements & Vitamine" });
/* owner 12 Dec: «Rebody X» renamed to Offers / العروض */
Object.assign(N.en, { nav_x: "Offers", pg_x: "Offers", xx_kicker: "Offers" });
Object.assign(N.ar, { nav_x: "العروض", pg_x: "العروض", xx_kicker: "العروض" });
Object.assign(N.fr, { nav_x: "Offres", pg_x: "Offres", xx_kicker: "Offres" });
Object.assign(N.de, { nav_x: "Angebote", pg_x: "Angebote", xx_kicker: "Angebote" });
/* review 12 Dec: no wellness claims on supplements and bundles, no "up to 30%" headline (some cards round to 31%) */
Object.assign(N.en, { xx_title: "Rebody bundles at a lower price", xx_sub: "Bundles of Rebody products at a lower price, while stocks last.", xx_fit: "Daily drinks", xb_light: "Sunrise Bundle", xw_light: "Pineapple complex with premium green coffee.", xw_beauty: "Our complete Rebody beauty set.", xw_radiance: "Glutathione, collagen and biotin together.", pgs_prime: "Rebody's own collagen, supplements, coffees and teas." });
Object.assign(N.ar, { xx_title: "باقات ريبودي بسعر أقل", xx_sub: "باقات من منتجات ريبودي بسعر أقل، حتى نفاد الكمية.", xx_fit: "المشروبات اليومية", xb_light: "باقة الشروق", xw_light: "مركب الأناناس مع القهوة الخضراء الفاخرة.", xw_beauty: "مجموعة ريبودي الكاملة.", xw_radiance: "الجلوتاثيون والكولاجين والبيوتين معًا.", pgs_prime: "كولاجين ومكملات وقهوة وشاي من ريبودي." });
Object.assign(N.fr, { xx_title: "Coffrets Rebody à prix réduit", xx_sub: "Des coffrets de produits Rebody à prix réduit, dans la limite des stocks.", xx_fit: "Boissons du quotidien", xb_light: "Coffret Aurore", xw_light: "Complexe d’ananas et café vert premium.", xw_beauty: "Le coffret Rebody complet.", xw_radiance: "Glutathion, collagène et biotine.", pgs_prime: "Collagène, compléments, cafés et thés Rebody." });
Object.assign(N.de, { xx_title: "Rebody-Bundles zum günstigeren Preis", xx_sub: "Bundles aus Rebody-Produkten zum günstigeren Preis, solange der Vorrat reicht.", xx_fit: "Tägliche Getränke", xb_light: "Sunrise-Bundle", xw_light: "Ananas-Komplex mit grünem Premium-Kaffee.", xw_beauty: "Das komplette Rebody-Set.", xw_radiance: "Glutathion, Kollagen und Biotin.", pgs_prime: "Rebody-Kollagen, Nahrungsergänzung, Kaffee und Tee." });
/* owner 12 Dec: the site is for Saudi Arabia: new visitors start in Arabic, riyals and Saudi Arabia (a saved choice is kept) */
C.defaultLang = "ar"; C.defaultCurrency = "SAR";
try { if (!localStorage.getItem("rb3_cty")) localStorage.setItem("rb3_cty", "SA"); if (!localStorage.getItem("rb_sa1")) { localStorage.setItem("rb_sa1", "1"); localStorage.setItem("rb3_cur", "SAR"); localStorage.setItem("rb3_cty", "SA"); } } catch (e) {}
for (const l in L) { T[l] = T[l] || {}; Object.assign(T[l], L[l], W[l] || {}, N[l] || {}); }
})();
