/* =====================================================================
   REBODY LONDON — licensed illustrative media (RB-C01..C10, RB-V01..V03).
   Source pack: Rebody-Aesthetics-Website-Assets-Updated / Website-Ready only.
   Licence records stay private in _private/media-licenses (never published).
   Rules: illustrative only — never Rebody clients, staff or results; no brand/device claims
   beyond what each asset shows; missing services keep an icon (see Missing-Assets.md).
   ===================================================================== */
window.RB_MEDIA = (function () {
  const P = "assets/media/rebody/";
  const I = (dir, name, w8, h8, w16, h16, pos, en, ar, fit) => ({ s800: `${P}images/${dir}/${name}-800.webp`, s1600: `${P}images/${dir}/${name}-1600.webp`, w8, h8, w16, h16, pos, en, ar, fit: fit || "cover" });
  const img = {
    C01: I("01-Botox", "forehead-cosmetic-injection", 800, 533, 1600, 1067, "50% 50%", "Cosmetic injection to the forehead — illustrative photo", "حقن تجميلية للجبهة - صورة توضيحية"),
    C02: I("02-Lip-Filler", "lip-filler-session", 533, 800, 1067, 1600, "50% 40%", "Lip filler session — illustrative photo", "جلسة فيلر الشفاه - صورة توضيحية"),
    C03: I("02-Lip-Filler", "lip-filler-closeup", 533, 800, 1067, 1600, "50% 58%", "Lip injection close-up — illustrative photo", "حقن الشفاه عن قرب - صورة توضيحية"),
    C04: I("03-Cheek-Filler", "cheek-cosmetic-injection", 800, 533, 1600, 1067, "50% 50%", "Cosmetic injection to the cheek — illustrative photo", "حقن تجميلية للخد - صورة توضيحية"),
    C05: I("05-IPL", "facial-light-treatment", 800, 533, 1600, 1067, "55% 40%", "Light-based facial treatment — illustrative photo", "جلسة علاج ضوئي للوجه - صورة توضيحية"),
    C06: I("06-Microneedling", "microneedling-cheek-session", 800, 533, 1600, 1067, "58% 50%", "Microneedling session — illustrative photo", "جلسة الوخز بالإبر الدقيقة - صورة توضيحية"),
    C07: I("08-HydraFacial", "hydrofacial-session", 534, 800, 1067, 1600, "50% 55%", "Hydrating skin-care session — illustrative photo", "جلسة عناية مائية بالبشرة - صورة توضيحية"),
    C08: I("09-Laser-Hair-Removal", "laser-hair-removal-leg-closeup", 450, 800, 900, 1600, "50% 58%", "Laser hair removal on the leg — illustrative photo", "جلسة ليزر إزالة الشعر للساق - صورة توضيحية"),
    C09: I("09-Laser-Hair-Removal", "laser-hair-removal-leg-session", 640, 800, 1280, 1600, "50% 54%", "Laser hair removal session — illustrative photo", "جلسة إزالة الشعر بالليزر - صورة توضيحية"),
    C10: I("12-Service-Cards", "aesthetic-consultation", 800, 533, 1600, 1067, "53% 44%", "Aesthetic consultation — illustrative photo", "استشارة تجميلية - صورة توضيحية")
  };
  const V = (name, w, h, en, ar, cap) => ({ src: `${P}videos/${name}.mp4`, poster: `${P}posters/${name}.webp`, w, h, en, ar, cap });
  const video = {
    V01: V("laser-legs", 720, 1280, "Preparing the leg with gel before a laser session — illustrative video", "تحضير الساق بالجل قبل جلسة الليزر - فيديو توضيحي", "cap_v01"),
    V02: V("laser-underarm", 1280, 720, "Underarm laser hair removal session — illustrative video", "جلسة ليزر إزالة شعر الإبط - فيديو توضيحي", "cap_v02"),
    V03: V("facial-treatment", 1280, 720, "Facial treatment with a skin-care device — illustrative video", "جلسة عناية بالبشرة بجهاز - فيديو توضيحي", "cap_v03")
  };
  // exact matches only
  const treat = { antiwrinkle: "C01", aw3: "C01", filler: "C04", cheek: "C04", lips: "C02", microneedle: "C06", hydra: "C07",
                  laser: "C09", laser_m: "C08", laser_l: "C09", laser_fb: "C08", consult: "C10" };
  const detail = { lips: "C03", laser: "C08", laser_m: "C09", laser_l: "C08", laser_fb: "C09" }; // second picture on the service page
  const cats = { face: "C01", skin: "C05", laser: "C09", consult: "C10" };
  const pk = { refresh: "C01", glow: "C07" };
  const vids = { laser: "V02", laser_m: "V02", laser_l: "V02", laser_fb: "V02" };
  const credits = [["RB-C01", "Karolina Grabowska", "Kaboompics"], ["RB-C02", "Karolina Grabowska", "Kaboompics"], ["RB-C03", "Laura Beauty Designer | Brasil", "Pexels"],
    ["RB-C04", "Karolina Grabowska", "Kaboompics"], ["RB-C05", "Anna Shvets", "Pexels"], ["RB-C06", "Patient Perfect", "Unsplash"], ["RB-C07", "Eumorfia Panera", "Pexels"],
    ["RB-C08", "Kerim Eveyik", "Pexels"], ["RB-C09", "Farhad Ibrahimzade", "Unsplash"], ["RB-C10", "Anna Shvets", "Pexels"],
    ["RB-V01", "Kerim Eveyik", "Pexels"], ["RB-V02", "Media Dung", "Pexels"], ["RB-V03", "Alexandr Shorban", "Pexels"]];
  return { img, video, treat, detail, cats, pk, vids, credits };
})();
(function () {
  const T = window.I18N, add = {
    en: { t_hydra: "Hydrating facial", d_hydra: "Cleanse, exfoliate, extract and hydrate in one glowing hour.",
          how_hydra: "Hydrodermabrasion cleanses and gently exfoliates, extracts congestion and infuses hydrating serums — with no downtime.",
          pk_i_hydra3: "3 hydrating facials", ph_soon: "Photo of this treatment coming soon", illus: "Illustrative image", illus_v: "Illustrative video", res_soon_d: "We publish before-and-after photos of real Rebody patients only, with their written consent. Our London gallery opens soon — book a consultation to see what is realistic for you.",
          vid_title: "Inside a treatment", vid_sub: "Short clips. Press play — nothing plays by itself.",
          cap_v01: "Preparing the skin with gel before a laser session", cap_v02: "Underarm laser hair removal session", cap_v03: "Facial treatment with a skin-care device",
          credits: "Photo & video credits", credits_note: "Images and videos are illustrative stock, used under their licences. They do not show Rebody patients, staff or results." },
    fr: { t_hydra: "Soin hydratant du visage", d_hydra: "Nettoyer, exfolier, extraire et hydrater en une heure.",
          how_hydra: "L’hydrodermabrasion nettoie, exfolie en douceur, extrait les impuretés et infuse des sérums hydratants — sans éviction.",
          pk_i_hydra3: "3 soins hydratants du visage", ph_soon: "Photo de ce soin bientôt disponible", illus: "Image d’illustration", illus_v: "Vidéo d’illustration", res_soon_d: "Nous publions uniquement des photos avant/après de vraies patientes Rebody, avec leur accord écrit. Notre galerie de Londres arrive bientôt — réservez une consultation pour savoir ce qui est réaliste pour vous.",
          vid_title: "Au cœur d’un soin", vid_sub: "Courtes vidéos. Appuyez sur lecture — rien ne démarre seul.",
          cap_v01: "Préparation de la peau au gel avant une séance laser", cap_v02: "Séance d’épilation laser des aisselles", cap_v03: "Soin du visage avec un appareil",
          credits: "Crédits photo & vidéo", credits_note: "Images et vidéos d’illustration utilisées sous licence. Elles ne montrent ni patientes, ni équipe, ni résultats Rebody." },
    de: { t_hydra: "Feuchtigkeits-Gesichtsbehandlung", d_hydra: "Reinigen, peelen, extrahieren und befeuchten in einer Stunde.",
          how_hydra: "Hydrodermabrasion reinigt, peelt sanft, entfernt Unreinheiten und schleust Feuchtigkeitsseren ein — ohne Ausfallzeit.",
          pk_i_hydra3: "3 Feuchtigkeits-Gesichtsbehandlungen", ph_soon: "Foto dieser Behandlung folgt", illus: "Symbolbild", illus_v: "Symbolvideo", res_soon_d: "Wir zeigen nur Vorher-nachher-Fotos echter Rebody-Patienten mit schriftlicher Einwilligung. Unsere Londoner Galerie folgt bald — buchen Sie eine Beratung, um zu erfahren, was für Sie realistisch ist.",
          vid_title: "Einblick in eine Behandlung", vid_sub: "Kurze Videos. Zum Abspielen tippen — nichts startet von selbst.",
          cap_v01: "Vorbereitung der Haut mit Gel vor einer Lasersitzung", cap_v02: "Laser-Haarentfernung an der Achsel", cap_v03: "Gesichtsbehandlung mit einem Pflegegerät",
          credits: "Foto- & Video-Credits", credits_note: "Bilder und Videos sind lizenzierte Symbolaufnahmen. Sie zeigen keine Rebody-Patienten, kein Team und keine Ergebnisse." }
  };
  for (const l in add) Object.assign(T[l], add[l]);
})();
