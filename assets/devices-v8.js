/* =====================================================================
   REBODY LONDON — Technology / devices page data (EN/FR/DE).
   Device line-up approved by the owner (9 Dec 2026).
   Regulatory wording kept to what the manufacturers publicly state.
   ===================================================================== */
(function () {
const T = window.I18N;
// group, id, name, maker, icon(cat), linked treatments, specs [key, value-by-lang or same]
window.RB_DEV = {
  groups: ["fat", "tight", "laser", "renew", "surg", "scan"],
  list: [
    { g: "fat", id: "cristal", name: "CRISTAL Pro", maker: "Deleo", ico: "body", tx: ["cristal"], big: ["360°", "70", "1–3"],
      tech: "Cryolipolysis", txt: {
        en: "Controlled cooling with a 360° applicator that surrounds the area, so stubborn fat is treated evenly. The body clears the treated fat cells naturally over the following weeks.",
        fr: "Refroidissement contrôlé avec un applicateur à 360° qui enveloppe la zone, pour traiter la graisse rebelle de façon homogène. Le corps élimine ensuite les cellules traitées en quelques semaines.",
        de: "Kontrollierte Kühlung mit einem 360°-Applikator, der die Zone umschließt, damit hartnäckiges Fett gleichmäßig behandelt wird. Der Körper baut die Zellen in den folgenden Wochen ab." },
      areas: { en: "Abdomen, flanks, thighs, arms, back, chin", fr: "Ventre, flancs, cuisses, bras, dos, menton", de: "Bauch, Flanken, Oberschenkel, Arme, Rücken, Kinn" } },
    { g: "fat", id: "coolsculpt", name: "CoolSculpting Elite", maker: "Allergan Aesthetics", ico: "body", tx: ["cristal"], big: ["2", "35–75", "1–3"],
      tech: "Cryolipolysis", txt: {
        en: "Dual applicators treat two areas at the same time. FDA-cleared for visible fat bulges in nine areas, including under the chin, upper arms, flanks, abdomen and thighs.",
        fr: "Deux applicateurs traitent deux zones en même temps. Approuvé par la FDA pour neuf zones, dont le menton, le haut des bras, les flancs, le ventre et les cuisses.",
        de: "Zwei Applikatoren behandeln zwei Zonen gleichzeitig. FDA-zugelassen für neun Zonen, darunter Kinn, Oberarme, Flanken, Bauch und Oberschenkel." },
      areas: { en: "9 FDA-cleared areas", fr: "9 zones approuvées FDA", de: "9 FDA-zugelassene Zonen" } },
    { g: "fat", id: "emsculpt", name: "Emsculpt NEO", maker: "BTL", ico: "body", tx: ["emsculpt"], big: ["2-in-1", "30", "4"],
      tech: "RF + HIFEM", txt: {
        en: "Synchronised radiofrequency heating and high-intensity electromagnetic contractions reduce fat and build muscle in one session. A typical course is four 30-minute sessions, one week apart.",
        fr: "Radiofréquence et contractions électromagnétiques de haute intensité, synchronisées, réduisent la graisse et renforcent le muscle en une séance. Programme type : quatre séances de 30 minutes, à une semaine d’intervalle.",
        de: "Synchronisierte Radiofrequenz und hochintensive elektromagnetische Kontraktionen reduzieren Fett und bauen Muskeln auf. Typisch sind vier 30-Minuten-Sitzungen im Wochenabstand." },
      areas: { en: "Abdomen, buttocks, arms, thighs, calves", fr: "Ventre, fessiers, bras, cuisses, mollets", de: "Bauch, Po, Arme, Oberschenkel, Waden" } },
    { g: "fat", id: "emtone", name: "EMTONE", maker: "BTL", ico: "body", tx: ["emtone"], big: ["2", "20–30", "4"],
      tech: "RF + targeted pressure", txt: {
        en: "Combines radiofrequency with targeted pressure energy to treat the structural causes of cellulite on the thighs and buttocks.",
        fr: "Associe radiofréquence et énergie de pression ciblée pour traiter les causes structurelles de la cellulite sur les cuisses et les fessiers.",
        de: "Kombiniert Radiofrequenz mit gezielter Druckenergie gegen die strukturellen Ursachen von Cellulite an Oberschenkeln und Po." },
      areas: { en: "Thighs, buttocks, abdomen", fr: "Cuisses, fessiers, ventre", de: "Oberschenkel, Po, Bauch" } },
    { g: "tight", id: "venus", name: "Venus Legacy", maker: "Venus Concept", ico: "skin", tx: ["venus", "lymph"], big: ["(MP)²", "40", "6–8"],
      tech: "Multi-polar RF + PEMF", txt: {
        en: "Multi-polar radiofrequency warms the deeper layers while pulsed electromagnetic fields stimulate the skin, for a firmer, smoother look on the body and face, including cellulite and wrinkles.",
        fr: "La radiofréquence multipolaire chauffe les couches profondes et les champs électromagnétiques pulsés stimulent la peau, pour un corps et un visage plus fermes et plus lisses, y compris cellulite et rides.",
        de: "Multipolare Radiofrequenz erwärmt tiefere Schichten, gepulste Magnetfelder stimulieren die Haut – für straffere, glattere Haut an Körper und Gesicht, auch bei Cellulite und Falten." },
      areas: { en: "Body, face, neck, cellulite", fr: "Corps, visage, cou, cellulite", de: "Körper, Gesicht, Hals, Cellulite" } },
    { g: "tight", id: "ulthera", name: "Ultherapy PRIME", maker: "Merz Aesthetics", ico: "skin", tx: ["hifu"], big: ["MFU-V", "60–90", "1"],
      tech: "Micro-focused ultrasound with visualisation", txt: {
        en: "Real-time ultrasound imaging guides focused energy to the deep supporting layers of the skin. FDA-cleared to lift the brow, the neck and under the chin, smooth lines on the décolleté and, more recently, improve skin laxity on the arms and abdomen.",
        fr: "L’imagerie échographique en temps réel guide l’énergie vers les couches profondes de la peau. Approuvé par la FDA pour liffer sourcils, cou et menton, lisser le décolleté et, plus récemment, raffermir bras et ventre.",
        de: "Echtzeit-Ultraschallbildgebung führt fokussierte Energie in die tiefen Stützschichten. FDA-zugelassen für Brauen-, Hals- und Kinnlifting, das Dekolleté und inzwischen auch für Arme und Bauch." },
      areas: { en: "Brow, neck, chin, décolleté, arms, abdomen", fr: "Sourcils, cou, menton, décolleté, bras, ventre", de: "Brauen, Hals, Kinn, Dekolleté, Arme, Bauch" } },
    { g: "tight", id: "morpheus", name: "Morpheus8", maker: "InMode", ico: "skin", tx: ["morpheus", "morph_body", "stretch"], big: ["RF", "60–90", "1–3"],
      tech: "Fractional RF microneedling", txt: {
        en: "Fine needles deliver radiofrequency energy beneath the surface to remodel collagen and tighten skin on the face, neck and body.",
        fr: "De fines aiguilles délivrent la radiofréquence sous la surface pour remodeler le collagène et raffermir visage, cou et corps.",
        de: "Feine Nadeln geben Radiofrequenz unter die Oberfläche ab, bauen Kollagen um und straffen Gesicht, Hals und Körper." },
      areas: { en: "Face, neck, abdomen, arms, thighs", fr: "Visage, cou, ventre, bras, cuisses", de: "Gesicht, Hals, Bauch, Arme, Oberschenkel" } },
    { g: "laser", id: "gentlemax", name: "GentleMax Pro Plus", maker: "Candela", ico: "laser", tx: ["laser", "laser_m", "laser_l", "laser_fb"], big: ["755+1064", "15–120", "6–8"],
      tech: "Alexandrite + Nd:YAG laser", txt: {
        en: "Two wavelengths in one platform: 755 nm Alexandrite for lighter skin and 1064 nm Nd:YAG for darker skin, so every skin type can be treated, with cryogen cooling for comfort.",
        fr: "Deux longueurs d’onde : Alexandrite 755 nm pour les peaux claires et Nd:YAG 1064 nm pour les peaux foncées – tous les phototypes, avec refroidissement cryogénique.",
        de: "Zwei Wellenlängen: 755-nm-Alexandrit für hellere und 1064-nm-Nd:YAG für dunklere Haut – alle Hauttypen, mit Kryokühlung." },
      areas: { en: "Face & full body · all skin types", fr: "Visage & corps · tous phototypes", de: "Gesicht & Körper · alle Hauttypen" } },
    { g: "laser", id: "lumecca", name: "Lumecca IPL", maker: "InMode", ico: "laser", tx: ["ipl"], big: ["IPL", "30", "3–5"],
      tech: "Intense pulsed light", txt: {
        en: "High-output pulsed light for superficial pigmented and vascular lesions: sun spots, freckles and redness fade over 7–10 days.",
        fr: "Lumière pulsée de forte puissance pour les lésions pigmentaires et vasculaires superficielles : taches, rougeurs.",
        de: "Leistungsstarkes gepulstes Licht gegen oberflächliche Pigment- und Gefäßveränderungen: Sonnenflecken und Rötungen." },
      areas: { en: "Face, neck, hands, décolleté", fr: "Visage, cou, mains, décolleté", de: "Gesicht, Hals, Hände, Dekolleté" } },
    { g: "laser", id: "co2", name: "Fractional CO2 laser", maker: "—", ico: "laser", tx: ["co2"], big: ["10600 nm", "90", "1"],
      tech: "Ablative fractional laser", txt: {
        en: "Removes micro-columns of damaged skin to trigger deep renewal for scars, wrinkles and texture. Allow 5–7 days to heal.",
        fr: "Retire des micro-colonnes de peau abîmée pour un renouvellement profond : cicatrices, rides, texture. Prévoir 5 à 7 jours.",
        de: "Trägt Mikrosäulen geschädigter Haut ab für tiefe Erneuerung bei Narben, Falten und Textur. 5–7 Tage Heilung." },
      areas: { en: "Face, neck, scars", fr: "Visage, cou, cicatrices", de: "Gesicht, Hals, Narben" } },
    { g: "renew", id: "hydra", name: "HydraFacial", maker: "BeautyHealth", ico: "skin", tx: ["hydra", "keravive"], big: ["3", "60", "1–6"],
      tech: "Vortex cleansing & infusion", txt: {
        en: "Cleanse, extract and hydrate in one session using patented vortex technology, with boosters chosen for your skin.",
        fr: "Nettoyer, extraire et hydrater en une séance grâce à la technologie vortex, avec des boosters adaptés à votre peau.",
        de: "Reinigen, extrahieren und befeuchten in einer Sitzung mit Vortex-Technologie und passenden Boostern." },
      areas: { en: "Face, neck, scalp (Keravive)", fr: "Visage, cou, cuir chevelu", de: "Gesicht, Hals, Kopfhaut" } },
    { g: "renew", id: "led", name: "Medical LED", maker: "—", ico: "skin", tx: ["led", "acne"], big: ["633/830 nm", "30", "6–8"],
      tech: "Red & near-infrared light", txt: {
        en: "Medical-grade red and near-infrared light calms inflammation, supports healing after treatments and helps acne-prone skin.",
        fr: "La lumière rouge et proche infrarouge apaise l’inflammation, accélère la récupération et aide les peaux acnéiques.",
        de: "Medizinisches Rot- und Nahinfrarotlicht beruhigt Entzündungen, fördert die Heilung und hilft bei Akne." },
      areas: { en: "Face, neck, body", fr: "Visage, cou, corps", de: "Gesicht, Hals, Körper" } },
    { g: "surg", id: "bodytite", name: "BodyTite / FaceTite", maker: "InMode", ico: "surgery", tx: ["bodytite", "facetite"], big: ["RFAL", "90–120", "1"],
      tech: "RF-assisted lipolysis", txt: {
        en: "A radiofrequency probe under the skin melts fat while heating the tissue above it, so the area is contoured and tightened in one minimally invasive procedure.",
        fr: "Une sonde radiofréquence sous la peau fait fondre la graisse et chauffe les tissus : la zone est remodelée et raffermie en une intervention mini-invasive.",
        de: "Eine RF-Sonde unter der Haut schmilzt Fett und erwärmt das Gewebe – Kontur und Straffung in einem minimalinvasiven Eingriff." },
      areas: { en: "Abdomen, arms, thighs, jowls, neck", fr: "Ventre, bras, cuisses, bajoues, cou", de: "Bauch, Arme, Oberschenkel, Wangen, Hals" } },
    { g: "surg", id: "vaser", name: "VASER", maker: "Solta Medical", ico: "surgery", tx: ["vaser", "lipo", "chinlipo"], big: ["UAL", "120–150", "1"],
      tech: "Ultrasound-assisted liposuction", txt: {
        en: "Ultrasound energy loosens fat before it is gently removed, allowing precise sculpting around muscle lines.",
        fr: "Les ultrasons libèrent la graisse avant son retrait, pour un modelage précis autour des lignes musculaires.",
        de: "Ultraschall löst das Fett vor dem sanften Absaugen – für präzises Modellieren entlang der Muskeln." },
      areas: { en: "Abdomen, flanks, chest, arms, thighs", fr: "Ventre, flancs, torse, bras, cuisses", de: "Bauch, Flanken, Brust, Arme, Oberschenkel" } },
    { g: "scan", id: "inbody", name: "InBody", maker: "InBody", ico: "consult", tx: ["consult"], big: ["5", "2", "1"],
      tech: "Bioelectrical impedance analysis", txt: {
        en: "Measures fat, muscle and water segment by segment in about two minutes, so every plan is built on your numbers and re-measured as you progress.",
        fr: "Mesure graisse, muscle et eau segment par segment en deux minutes environ : chaque plan repose sur vos chiffres.",
        de: "Misst Fett, Muskeln und Wasser segmentweise in etwa zwei Minuten – jeder Plan basiert auf Ihren Werten." },
      areas: { en: "Arms, legs, trunk", fr: "Bras, jambes, tronc", de: "Arme, Beine, Rumpf" } }
  ]
};
const UI = {
  en: { pg_devices: "Technology", pgs_devices: "The medical devices behind every treatment, grouped by speciality — what each one does, which areas it treats and what to expect.", nav_devices: "Technology",
    dg_fat: "Fat reduction & sculpting", dg_tight: "Skin tightening & lifting", dg_laser: "Laser & light", dg_renew: "Skin renewal", dg_surg: "Surgical-assisted", dg_scan: "Body analysis",
    dv_tech: "Technology", dv_maker: "Manufacturer", dv_areas: "Areas", dv_used: "Used in", dv_b1: "Signature", dv_b2: "Minutes per session", dv_b3: "Typical sessions",
    dv_note: "Your clinician recommends the right device for you at consultation.", dv_book: "Book a consultation", dv_of: "devices" },
  fr: { pg_devices: "Technologie", pgs_devices: "Les appareils médicaux derrière chaque soin, par spécialité — ce qu’ils font, les zones traitées et ce qui vous attend.", nav_devices: "Technologie",
    dg_fat: "Réduction & sculpture", dg_tight: "Raffermissement & lifting", dg_laser: "Laser & lumière", dg_renew: "Renouvellement de la peau", dg_surg: "Chirurgie assistée", dg_scan: "Analyse corporelle",
    dv_tech: "Technologie", dv_maker: "Fabricant", dv_areas: "Zones", dv_used: "Utilisé pour", dv_b1: "Signature", dv_b2: "Minutes par séance", dv_b3: "Séances types",
    dv_note: "Votre praticien choisit l’appareil adapté en consultation.", dv_book: "Prendre rendez-vous", dv_of: "appareils" },
  de: { pg_devices: "Technologie", pgs_devices: "Die medizinischen Geräte hinter jeder Behandlung, nach Fachbereich — was sie können, welche Zonen sie behandeln und was Sie erwartet.", nav_devices: "Technologie",
    dg_fat: "Fettreduktion & Sculpting", dg_tight: "Straffung & Lifting", dg_laser: "Laser & Licht", dg_renew: "Hauterneuerung", dg_surg: "Chirurgisch unterstützt", dg_scan: "Körperanalyse",
    dv_tech: "Technologie", dv_maker: "Hersteller", dv_areas: "Zonen", dv_used: "Eingesetzt für", dv_b1: "Kennung", dv_b2: "Minuten pro Sitzung", dv_b3: "Übliche Sitzungen",
    dv_note: "Ihre Fachkraft empfiehlt in der Beratung das passende Gerät.", dv_book: "Beratung buchen", dv_of: "Geräte" }
};
for (const l in UI) Object.assign(T[l], UI[l]);
})();
