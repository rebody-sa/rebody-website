/* =====================================================================
   REBODY LONDON — site settings. Edit this file only.
   Every price, offer, address, phone and team detail below is a
   PLACEHOLDER until the owner confirms it.
   ===================================================================== */
window.REBODY = {
  defaultCurrency: "GBP",          // "GBP" or "EUR"
  defaultLang: "en",               // "en", "fr" or "de"
  currencies: { GBP: { locale: "en-GB" }, EUR: { locale: "de-DE" } },

  clinic: {
    phone: "920031511",
    email: "",
    address: "King Abdullah Road, next to LuLu, Al-Ahsa",
    hours: [["Mon–Fri", "10:00–20:00"], ["Saturday", "10:00–18:00"], ["Sunday", "Closed"]],
    company: "Rebody · Al-Ahsa, Saudi Arabia"
  },

  // Opening offer banner (countdown). Set active:false to hide it.
  offer: { active: true, ends: "2027-01-31T23:59:00", pct: 20 },

  // Refer-a-friend reward, per currency (placeholder)
  referral: { GBP: 100, EUR: 115 },

  // Treatment menu, grouped like the reference clinics (Thérapie, Sisu, Cavendish, Cadogan).
  // PREMIUM (Harley Street level) prices — approved by the owner, 9 Dec 2026.
  categories: [
    { id: "face",    img: "skin"   },
    { id: "skin",    img: "ritual" },
    { id: "body",    img: "hero"   },
    { id: "laser",   img: null     },
    { id: "hair",    img: null     },
    { id: "surgery", img: null     },
    { id: "consult", img: null     }
  ],

  // cat = menu group · areas = concern finder · downtime: none | min | few · n = sessions added to a plan
  treatments: [
    { id: "consult",     cat: "consult", areas: ["face","skin","abdomen","flanks","thighs","arms","buttocks","hair"], price: { GBP: 150,   EUR: 175 },   minutes: 45, sessions: "1",       downtime: "none", n: 1, popular: true },
    { id: "antiwrinkle", cat: "face",    areas: ["face"],                       price: { GBP: 350, EUR: 400 }, minutes: 30, sessions: "1 / 3–4 mo", downtime: "min",  n: 1, popular: true },
    { id: "filler",      cat: "face",    areas: ["face"],                       price: { GBP: 650, EUR: 750 }, minutes: 45, sessions: "1",       downtime: "min",  n: 1 },
    { id: "lips",        cat: "face",    areas: ["lips"],                       price: { GBP: 650, EUR: 750 }, minutes: 45, sessions: "1",       downtime: "few",  n: 1, popular: true },
    { id: "profhilo",    cat: "face",    areas: ["face","skin"],                price: { GBP: 550, EUR: 640 }, minutes: 30, sessions: "2",       downtime: "min",  n: 2 },
    { id: "polynuc",     cat: "face",    areas: ["face","skin"],                price: { GBP: 495, EUR: 575 }, minutes: 30, sessions: "3",       downtime: "min",  n: 3 },
    { id: "hydra",       cat: "skin",    areas: ["skin","face"],                price: { GBP: 295, EUR: 340 }, minutes: 60, sessions: "1–6",     downtime: "none", n: 3, popular: true },
    { id: "peel",        cat: "skin",    areas: ["skin"],                       price: { GBP: 250,  EUR: 290 }, minutes: 30, sessions: "3–6",     downtime: "few",  n: 3 },
    { id: "microneedle", cat: "skin",    areas: ["skin","face"],                price: { GBP: 450, EUR: 520 }, minutes: 60, sessions: "3",       downtime: "few",  n: 3 },
    { id: "morpheus",    cat: "skin",    areas: ["face","skin","abdomen"],      price: { GBP: 1500, EUR: 1750 }, minutes: 75, sessions: "1–3",     downtime: "few",  n: 1, popular: true },
    { id: "ipl",         cat: "skin",    areas: ["skin","face"],                price: { GBP: 450, EUR: 520 }, minutes: 30, sessions: "3–5",     downtime: "min",  n: 3 },
    { id: "hifu",        cat: "skin",    areas: ["face"],                       price: { GBP: 1200, EUR: 1400 }, minutes: 60, sessions: "1",       downtime: "none", n: 1 },
    { id: "laser",       cat: "laser",   areas: ["face","arms","thighs","skin"],price: { GBP: 150,  EUR: 175 },  minutes: 15, sessions: "6–8",     downtime: "none", n: 6, popular: true },
    { id: "cristal",     cat: "body",    areas: ["abdomen","flanks","thighs","arms"], price: { GBP: 750, EUR: 870 }, minutes: 70, sessions: "1–3", downtime: "none", n: 2, popular: true },
    { id: "emsculpt",    cat: "body",    areas: ["abdomen","buttocks","arms","thighs"], price: { GBP: 950, EUR: 1100 }, minutes: 30, sessions: "4", downtime: "none", n: 4, popular: true },
    { id: "venus",       cat: "body",    areas: ["abdomen","thighs","arms","buttocks"], price: { GBP: 400, EUR: 465 }, minutes: 40, sessions: "6–8", downtime: "none", n: 6 },
    { id: "lymph",       cat: "body",    areas: ["thighs","buttocks","abdomen"],  price: { GBP: 195,  EUR: 225 },  minutes: 45, sessions: "4–6",     downtime: "none", n: 6 },
    // SURGICAL — performed by a GMC-registered plastic surgeon in a CQC-registered theatre (partner to be confirmed). Prices are placeholders.
    { id: "lipo",       cat: "surgery", areas: ["abdomen","flanks","thighs","arms","buttocks"], price: { GBP: 6500, EUR: 7500 }, minutes: 120, sessions: "1", downtime: "weeks", n: 1 },
    { id: "vaser",      cat: "surgery", areas: ["abdomen","flanks","thighs","arms"],            price: { GBP: 8500, EUR: 9800 }, minutes: 150, sessions: "1", downtime: "weeks", n: 1 },
    { id: "bodytite",   cat: "surgery", areas: ["abdomen","arms","thighs","face"],              price: { GBP: 9500, EUR: 11000 }, minutes: 120, sessions: "1", downtime: "weeks", n: 1 },
    { id: "chinlipo",   cat: "surgery", areas: ["face"],                                        price: { GBP: 4950, EUR: 5700 }, minutes: 60,  sessions: "1", downtime: "weeks", n: 1 },
    { id: "tummy",      cat: "surgery", areas: ["abdomen"],                                     price: { GBP: 12500, EUR: 14500 }, minutes: 180, sessions: "1", downtime: "weeks", n: 1 },
    { id: "gyno",       cat: "surgery", areas: ["abdomen"],                                     price: { GBP: 7500, EUR: 8650 }, minutes: 120, sessions: "1", downtime: "weeks", n: 1 },
    { id: "armlift",    cat: "surgery", areas: ["arms"],                                        price: { GBP: 8950, EUR: 10300 }, minutes: 150, sessions: "1", downtime: "weeks", n: 1 },
    { id: "fattransfer",cat: "surgery", areas: ["face","buttocks"],                             price: { GBP: 7950, EUR: 9200 }, minutes: 150, sessions: "1", downtime: "weeks", n: 1 },
    { id: "prp",         cat: "hair",    areas: ["hair"],                         price: { GBP: 650, EUR: 750 }, minutes: 60, sessions: "3–4",     downtime: "min",  n: 3 }
  ],

  packages: [
    { id: "refresh", tag: "pk_tag_face", price: { GBP: 1950,  EUR: 2250 }, items: ["pk_i_scan", "pk_i_aw3", "pk_i_profhilo2", "pk_i_review"] },
    { id: "sculpt",  tag: "pk_tag_best", price: { GBP: 3950, EUR: 4550 }, items: ["pk_i_scan", "pk_i_cristal4", "pk_i_venus4", "pk_i_lymph4"] },
    { id: "glow",    tag: "pk_tag_glow", price: { GBP: 1750,  EUR: 2020 }, items: ["pk_i_skinscan", "pk_i_hydra3", "pk_i_micro3", "pk_i_spf"] }
  ],
  packageDiscounts: [ { from: 6, pct: 10 }, { from: 10, pct: 15 } ],

  // Pay-monthly options shown in the cost spreader (provider to be confirmed)
  instalments: [3, 6, 12],

  // Clinicians offered in the booking flow (roles only until profiles are ready)
  clinicians: ["any"],   // team hidden for now; add "r_md", "r_nurse" to bring back the clinician step

  // BEFORE / AFTER — Rebody's own patient photos (same set as rebodyclinic.com), in assets/results/.
  // resultsVerified: set true ONLY when every photo is a real, unretouched Rebody patient with written consent.
  // While false, captions make no "real patient" claim.
  resultsVerified: false,
  resultFilters: ["all", "body", "face", "skin", "men"],
  results: [
    { key: "belly",      group: "body", treatment: "cristal", before: "assets/results/belly_before.webp",      after: "assets/results/belly_after.webp" },
    { key: "body",       group: "body", treatment: "cristal", before: "assets/results/body_before.webp",       after: "assets/results/body_after.webp" },
    { key: "arms",       group: "body", treatment: "cristal", before: "assets/results/arms_before.webp",       after: "assets/results/arms_after.webp" },
    { key: "thighs",     group: "body", treatment: "cristal", before: "assets/results/thighs_before.webp",     after: "assets/results/thighs_after.webp" },
    { key: "chin",       group: "face", treatment: "venus", before: "assets/results/chin_before.webp",       after: "assets/results/chin_after.webp" },
    { key: "cellulite",  group: "skin", treatment: "venus",   before: "assets/results/cellulite_before.webp",  after: "assets/results/cellulite_after.webp" },
    { key: "white",      group: "skin", treatment: "venus",   before: "assets/results/white_before.webp",      after: "assets/results/white_after.webp" },
    { key: "red",        group: "skin", treatment: "venus",   before: "assets/results/red_before.webp",        after: "assets/results/red_after.webp" },
    { key: "men_belly",  group: "men",  treatment: "cristal", before: "assets/results/men2_belly_before.webp", after: "assets/results/men2_belly_after.webp" },
    { key: "men_chin",   group: "men",  treatment: "venus", before: "assets/results/men2_chin_before.webp",  after: "assets/results/men2_chin_after.webp" }
  ],

  // Golden Guarantee banner (body packages). Set false to hide.
  guarantee: true
};
/* Promo codes — add real codes here, e.g. WELCOME10: { pct: 10 } or SAVE50: { amt: { GBP: 50, SAR: 250, AED: 245 } }. Empty until the owner approves codes. */
window.REBODY.promos = window.REBODY.promos || {};
/* Videos per service / product — add Rebody’s own clips here, e.g.
   window.REBODY.videos = { hydra: [{ src: "assets/media/rebody/videos/hydra.mp4", poster: "", en: "Hydrating facial with Dr …", ar: "جلسة ترطيب مع د. …" }], "p:marine": [ … ] }; */
window.REBODY.videos = window.REBODY.videos || {};
