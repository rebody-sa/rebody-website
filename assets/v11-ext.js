/* =====================================================================
   REBODY LONDON V11 — Cosmetic dentistry + Medical weight management.
   UK rules respected: prescription-only medicines are NOT named or advertised
   (Human Medicines Regulations 2012 / MHRA / ASA). Dental work by GDC-registered
   dentists. Premium PLACEHOLDER prices until the owner confirms them.
   ===================================================================== */
(function () {
const C = window.REBODY, T = window.I18N;
const ci = C.categories.findIndex(c => c.id === "consult");
[{ id: "dental", img: null }, { id: "weight", img: null }].forEach((c, i) => { if (!C.categories.find(x => x.id === c.id)) C.categories.splice(ci + i, 0, c); });
if (!C.resultFilters.includes("dental")) C.resultFilters.push("surgery", "laser", "dental");

const S = [
 ["whitening","dental",650,750,60,"1 + home kit","none",["face"],{
  en:["Professional teeth whitening","course","Dentist-supervised whitening, in clinic and at home.","After a dental check, custom trays and professional gel lift stains gradually and evenly. In the UK, whitening is legally provided only by a dentist."],
  fr:["Blanchiment dentaire professionnel","traitement","Blanchiment supervisé par un dentiste, au cabinet et à domicile.","Après un contrôle, des gouttières sur mesure et un gel professionnel éclaircissent les dents progressivement."],
  de:["Professionelles Bleaching","Behandlung","Zahnaufhellung unter zahnärztlicher Aufsicht, in der Praxis und zu Hause.","Nach einer Kontrolle hellen individuelle Schienen und professionelles Gel die Zähne schrittweise auf."]}],
 ["bonding","dental",350,400,60,"1","none",["face"],{
  en:["Composite bonding","per tooth","Reshapes chipped, uneven or gapped teeth in one visit.","Tooth-coloured composite is sculpted onto the tooth and polished — usually no drilling or anaesthetic."],
  fr:["Bonding composite","par dent","Corrige dents ébréchées, irrégulières ou espacées en une séance.","Une résine teintée est modelée sur la dent puis polie — généralement sans fraisage ni anesthésie."],
  de:["Composite Bonding","pro Zahn","Formt abgebrochene, ungleiche Zähne oder Lücken in einer Sitzung.","Zahnfarbenes Komposit wird aufmodelliert und poliert – meist ohne Bohren oder Betäubung."]}],
 ["veneers","dental",1250,1450,90,"2–3 visits","min",["face"],{
  en:["Porcelain veneers","per tooth","Thin porcelain shells for a lasting, natural smile.","Your dentist designs the smile digitally, prepares the teeth minimally and bonds hand-made porcelain veneers."],
  fr:["Facettes en céramique","par dent","Fines facettes céramiques pour un sourire naturel et durable.","Le dentiste conçoit le sourire numériquement, prépare a minima les dents et colle des facettes artisanales."],
  de:["Keramik-Veneers","pro Zahn","Dünne Keramikschalen für ein dauerhaftes, natürliches Lächeln.","Digitale Smile-Planung, minimale Präparation und Befestigung handgefertigter Veneers."]}],
 ["aligners","dental",4500,5200,30,"6–18 months","none",["face"],{
  en:["Clear aligners","full course","Discreet, removable aligners to straighten teeth.","A 3D scan plans each movement; you change aligners every 1–2 weeks with dentist check-ups throughout."],
  fr:["Aligneurs transparents","traitement complet","Gouttières discrètes et amovibles pour aligner les dents.","Un scan 3D planifie chaque mouvement ; vous changez d’aligneur toutes les 1–2 semaines."],
  de:["Transparente Aligner","komplette Behandlung","Unsichtbare, herausnehmbare Schienen zur Zahnkorrektur.","Ein 3D-Scan plant jede Bewegung; Wechsel alle 1–2 Wochen mit regelmäßigen Kontrollen."]}],
 ["implant","dental",3500,4000,90,"2–3 stages","few",["face"],{
  en:["Dental implant","per tooth","A fixed, natural-looking replacement for a missing tooth.","A titanium implant is placed under local anaesthetic, heals for several weeks, then carries a custom crown."],
  fr:["Implant dentaire","par dent","Remplacement fixe et naturel d’une dent manquante.","Un implant en titane est posé sous anesthésie locale, cicatrise plusieurs semaines puis reçoit une couronne."],
  de:["Zahnimplantat","pro Zahn","Fester, natürlich wirkender Ersatz für einen fehlenden Zahn.","Ein Titanimplantat wird unter örtlicher Betäubung gesetzt, heilt ein und erhält eine individuelle Krone."]}],
 ["hygiene","dental",165,190,45,"every 6 months","none",["face"],{
  en:["Smile hygiene & polish","per visit","Deep clean and stain polish by a hygienist.","Plaque and tartar are removed and surface stains polished away — the ideal start before whitening or bonding."],
  fr:["Hygiène & polissage","par séance","Détartrage et polissage par un hygiéniste.","Plaque et tartre sont retirés et les taches polies — idéal avant blanchiment ou bonding."],
  de:["Professionelle Zahnreinigung","pro Sitzung","Tiefenreinigung und Politur durch Dentalhygiene.","Beläge und Zahnstein werden entfernt, Verfärbungen poliert – ideal vor Bleaching oder Bonding."]}],
 ["weightplan","weight",295,345,40,"monthly","none",["abdomen","flanks","thighs","arms","buttocks"],{
  en:["Medical weight-loss programme","per month","Doctor-led weight management with monthly reviews and InBody tracking.","A doctor assesses your health, history and bloods. Your plan combines nutrition, activity and — only where clinically appropriate after assessment — prescribed treatment, with monthly check-ins."],
  fr:["Programme médical de perte de poids","par mois","Suivi médical du poids avec bilans mensuels et InBody.","Un médecin évalue votre santé et vos analyses. Le plan associe nutrition, activité et — seulement si c’est médicalement indiqué — un traitement prescrit."],
  de:["Medizinisches Abnehmprogramm","pro Monat","Ärztlich geführtes Gewichtsmanagement mit monatlichen Kontrollen und InBody.","Ein Arzt prüft Gesundheit, Vorgeschichte und Blutwerte. Der Plan verbindet Ernährung, Bewegung und – nur wenn medizinisch angezeigt – eine verordnete Behandlung."]}],
 ["weightassess","weight",195,225,45,"1","none",["abdomen","flanks"],{
  en:["Weight-loss medical assessment","assessment","Bloods, InBody and a doctor’s review before any plan.","Blood tests, blood pressure, body composition and medical history, so your doctor can recommend what is safe and suitable for you."],
  fr:["Bilan médical minceur","bilan","Analyses, InBody et avis médical avant tout plan.","Prise de sang, tension, composition corporelle et antécédents pour un plan sûr et adapté."],
  de:["Medizinischer Abnehm-Check","Untersuchung","Blutwerte, InBody und ärztliche Beurteilung vor jedem Plan.","Bluttest, Blutdruck, Körperzusammensetzung und Anamnese für einen sicheren, passenden Plan."]}]
];
S.forEach(([id, cat, g, e, min, ses, dn, areas, tx]) => { if (cat === "dental") areas = ["teeth"];
  if (!C.treatments.find(t => t.id === id)) C.treatments.push({ id, cat, areas, price: { GBP: g, EUR: e }, minutes: min, sessions: ses, downtime: dn, n: 1 });
  for (const l of ["en", "fr", "de"]) { const [t, u, d, h] = tx[l]; Object.assign(T[l], { ["t_" + id]: t, ["u_" + id]: u, ["d_" + id]: d, ["how_" + id]: h }); }
});
const order = C.categories.map(c => c.id);
C.treatments.sort((a, b) => order.indexOf(a.cat) - order.indexOf(b.cat));

const L = {
 en: { c_dental: "Cosmetic Dentistry", a_teeth: "Smile & teeth", c_weight: "Medical Weight Loss", rf_surgery: "Surgery", rf_laser: "Laser", rf_dental: "Smile",
   faq_more: "Still unsure? Speak to a practitioner and get a plan built around you.", plan_quick: "Popular to add",
   ba_slot_t: "Before & after", ba_slot_d: "Real, consented Rebody results for this treatment are added here as patients agree. We never show other clinics’ photos — ask to see cases at your consultation.",
   wt_note: "Prescription medicines are only considered after a face-to-face medical assessment and are never advertised or sold without one.",
   hero_sub: "Doctor-, dentist- and surgeon-led injectables, skin, laser, body sculpting, cosmetic dentistry, medical weight loss and surgery in Al-Ahsa — every plan built on a consultation.",
   a3: "Injectables, advanced skin, laser hair removal, body sculpting, hair restoration, cosmetic dentistry, medical weight loss and surgical sculpting.",
   hx_badge: "specialities under one roof — face, body, smile and surgery" },
 fr: { c_dental: "Dentisterie esthétique", a_teeth: "Sourire & dents", c_weight: "Perte de poids médicale", rf_surgery: "Chirurgie", rf_laser: "Laser", rf_dental: "Sourire",
   faq_more: "Encore un doute ? Parlez à un praticien et recevez un plan sur mesure.", plan_quick: "Les plus demandés",
   ba_slot_t: "Avant / après", ba_slot_d: "Les résultats réels de patients Rebody, avec leur accord, sont ajoutés ici. Nous ne montrons jamais les photos d’autres cliniques — demandez à voir des cas en consultation.",
   wt_note: "Un traitement sur ordonnance n’est envisagé qu’après une évaluation médicale en personne.",
   hero_sub: "Injections, peau, laser, remodelage, dentisterie esthétique, perte de poids médicale et chirurgie à Londres — chaque plan commence par une consultation.",
   a3: "Injections, peau, épilation laser, remodelage, cheveux, dentisterie esthétique, perte de poids médicale et chirurgie.",
   hx_badge: "spécialités sous un même toit — visage, corps, sourire et chirurgie" },
 de: { c_dental: "Ästhetische Zahnmedizin", a_teeth: "Lächeln & Zähne", c_weight: "Medizinisches Abnehmen", rf_surgery: "Chirurgie", rf_laser: "Laser", rf_dental: "Lächeln",
   faq_more: "Noch unsicher? Sprechen Sie mit uns und erhalten Sie einen persönlichen Plan.", plan_quick: "Beliebt zum Hinzufügen",
   ba_slot_t: "Vorher / Nachher", ba_slot_d: "Echte Rebody-Ergebnisse mit Einwilligung der Patienten werden hier ergänzt. Wir zeigen nie Fotos anderer Kliniken – fragen Sie in der Beratung nach Fällen.",
   wt_note: "Verschreibungspflichtige Medikamente kommen nur nach persönlicher ärztlicher Untersuchung infrage.",
   hero_sub: "Injektionen, Haut, Laser, Body Sculpting, ästhetische Zahnmedizin, medizinisches Abnehmen und Chirurgie in London – jeder Plan beginnt mit einer Beratung.",
   a3: "Injektionen, Haut, Laser-Haarentfernung, Body Sculpting, Haare, ästhetische Zahnmedizin, medizinisches Abnehmen und Chirurgie.",
   hx_badge: "Fachbereiche unter einem Dach – Gesicht, Körper, Lächeln und Chirurgie" }
};
for (const l in L) Object.assign(T[l], L[l]);

/* service-page explainer blocks (RB_CAT: ben/ideal/time/faq) */
const CAT = {
 en: {
  dental: { ben: [["Dentist-led","SCFHS-registered dentists plan and deliver every treatment."],["Digital smile design","See the plan before anything changes."],["Minimal intervention","We protect natural tooth wherever possible."],["One clear price","Written plan before you start."]],
    ideal: ["Stained, chipped, uneven or gapped teeth","Missing teeth","Adults with healthy gums (we treat these first if needed)"],
    time: [["Visit 1","Exam, X-rays if needed, scan and smile plan"],["Treatment","From one visit (bonding) to several months (aligners)"],["Aftercare","Review, retainers or hygiene plan"]],
    faq: [["Is whitening safe?","Yes, when supervised by a dentist with regulated products."],["Do veneers damage teeth?","Preparation is minimal and planned to preserve enamel."],["How long does bonding last?","Typically 5–7 years with good care."]] },
  weight: { ben: [["Doctor-led","SCFHS-registered doctors only."],["Measured","InBody and bloods track fat, muscle and health."],["Personal","No one-size plan — built around your history."],["Ongoing support","Monthly reviews and direct messaging."]],
    ideal: ["Adults with a raised BMI or weight-related health concerns","People who want medical supervision","Patients who have tried diet and exercise alone"],
    time: [["Week 1","Assessment, bloods and InBody"],["Month 1–3","Plan, monthly review and adjustments"],["Month 6+","Maintenance and long-term habits"]],
    faq: [["Do you prescribe weight-loss medication?","Only if a doctor decides it is clinically appropriate after a face-to-face assessment."],["Is it suitable in pregnancy?","No — we will advise alternatives."],["Will I lose muscle?","InBody tracking helps protect muscle as you lose fat."]] } },
 fr: {
  dental: { ben: [["Par des dentistes","Dentistes inscrits au GDC."],["Smile design numérique","Visualisez le plan avant de commencer."],["Approche minimale","Nous préservons la dent naturelle."],["Prix clair","Plan écrit avant de commencer."]],
    ideal: ["Dents tachées, ébréchées, irrégulières ou espacées","Dents manquantes","Adultes aux gencives saines"],
    time: [["Visite 1","Examen, scan et plan du sourire"],["Traitement","D’une séance à plusieurs mois"],["Suivi","Contrôle, contention ou hygiène"]],
    faq: [["Le blanchiment est-il sûr ?","Oui, sous contrôle d’un dentiste."],["Les facettes abîment-elles les dents ?","Préparation minimale pour préserver l’émail."],["Combien dure un bonding ?","Environ 5 à 7 ans."]] },
  weight: { ben: [["Médical","Médecins inscrits au GMC."],["Mesuré","InBody et analyses."],["Personnalisé","Plan selon vos antécédents."],["Suivi","Bilans mensuels."]],
    ideal: ["Adultes avec IMC élevé ou risques liés au poids","Personnes souhaitant un suivi médical","Après échec du régime seul"],
    time: [["Semaine 1","Bilan, analyses et InBody"],["Mois 1–3","Plan et ajustements mensuels"],["Mois 6+","Stabilisation"]],
    faq: [["Prescrivez-vous un traitement ?","Seulement si un médecin le juge indiqué après évaluation en personne."],["Pendant la grossesse ?","Non."],["Vais-je perdre du muscle ?","L’InBody aide à le préserver."]] } },
 de: {
  dental: { ben: [["Zahnärztlich","GDC-registrierte Zahnärzte."],["Digitales Smile Design","Plan vorab sehen."],["Minimalinvasiv","Natürliche Zahnsubstanz schonen."],["Klarer Preis","Schriftlicher Plan vorab."]],
    ideal: ["Verfärbte, abgebrochene oder ungleiche Zähne","Fehlende Zähne","Erwachsene mit gesundem Zahnfleisch"],
    time: [["Termin 1","Untersuchung, Scan, Smile-Plan"],["Behandlung","Eine Sitzung bis mehrere Monate"],["Nachsorge","Kontrolle, Retainer, Prophylaxe"]],
    faq: [["Ist Bleaching sicher?","Ja, unter zahnärztlicher Aufsicht."],["Schaden Veneers den Zähnen?","Minimale Präparation schont den Schmelz."],["Wie lange hält Bonding?","Etwa 5–7 Jahre."]] },
  weight: { ben: [["Ärztlich","GMC-registrierte Ärzte."],["Gemessen","InBody und Blutwerte."],["Persönlich","Plan nach Ihrer Vorgeschichte."],["Begleitung","Monatliche Kontrollen."]],
    ideal: ["Erwachsene mit erhöhtem BMI","Wer ärztliche Begleitung möchte","Nach erfolglosen Diäten"],
    time: [["Woche 1","Check, Blutwerte, InBody"],["Monat 1–3","Plan und Anpassungen"],["Monat 6+","Stabilisierung"]],
    faq: [["Verschreiben Sie Medikamente?","Nur wenn ein Arzt es nach persönlicher Untersuchung für angezeigt hält."],["In der Schwangerschaft?","Nein."],["Verliere ich Muskeln?","InBody hilft, Muskeln zu erhalten."]] } }
};
for (const l in CAT) Object.assign(window.RB_CAT[l] || (window.RB_CAT[l] = {}), CAT[l]);

/* Thérapie-style blocks (RB_SVC: steps/suit/pre/cmp/faq) */
const SV = {
 en: {
  dental: { steps: [["Dental check","Teeth, gums and bite assessed by a SCFHS-registered dentist."],["Smile design","Digital scan and photos to plan shape and shade."],["Treatment","Whitening, bonding, veneers, aligners or implants."],["Aftercare","Review, retainer or hygiene plan to protect the result."]],
    suit: [["Healthy teeth and gums",1,"Ready for cosmetic treatment."],["Gum disease or decay",2,"Treated first, then cosmetic work."],["Under 18 (whitening)",0,"Not permitted for cosmetic whitening."],["Heavy grinding",2,"A night guard may be needed."]],
    pre: ["Bring any recent X-rays.","Avoid strongly coloured food and drink before whitening.","Tell us about sensitivity or previous dental work."],
    cmp: { cols: ["Bonding","Veneers","Aligners"], rows: [["Visits","1","2–3","Months"],["Tooth preparation","None/minimal","Minimal","None"],["Changes shape","Yes","Yes","Position"],["Typical lifespan","5–7 yrs","10–15 yrs","With retainer"]] },
    faq: [["Is it painful?","Most cosmetic dental work needs little or no anaesthetic."],["Can I whiten crowns or veneers?","No — whitening works on natural enamel only."]] },
  weight: { steps: [["Medical assessment","History, bloods, blood pressure and InBody."],["Your plan","Nutrition, activity and, only if clinically appropriate, prescribed treatment."],["Monthly reviews","Weight, body composition and side-effects checked."],["Maintenance","Habits and support to keep results."]],
    suit: [["BMI above healthy range",1,"Assessed by a doctor."],["Weight-related conditions",1,"Plans account for your health."],["Pregnancy or breastfeeding",0,"Not suitable."],["History of eating disorder",0,"We refer to specialist support."]],
    pre: ["Bring a list of your medication.","Fast for 8 hours if fasting bloods are requested.","Wear light clothing for the InBody scan."],
    cmp: { cols: ["Medical programme","Diet alone","Surgery"], rows: [["Doctor supervision","Yes","No","Yes"],["Body-composition tracking","Yes","No","Varies"],["Downtime","None","None","Weeks"],["Ongoing support","Monthly","—","Follow-ups"]] },
    faq: [["Which medications do you use?","We do not advertise prescription medicines. Options are discussed privately by your doctor after assessment."],["Can I combine this with body sculpting?","Yes, once you are near your goal."]] } },
 fr: {
  dental: { steps: [["Contrôle dentaire","Dents, gencives et occlusion examinées."],["Smile design","Scan et photos pour la forme et la teinte."],["Traitement","Blanchiment, bonding, facettes, aligneurs ou implants."],["Suivi","Contrôle et contention."]],
    suit: [["Dents et gencives saines",1,"Prêt pour l’esthétique."],["Caries ou gencives",2,"Soignées d’abord."],["Moins de 18 ans (blanchiment)",0,"Non autorisé."],["Bruxisme",2,"Gouttière possible."]],
    pre: ["Apportez vos radios récentes.","Évitez les aliments colorants avant blanchiment.","Signalez toute sensibilité."],
    cmp: { cols: ["Bonding","Facettes","Aligneurs"], rows: [["Séances","1","2–3","Mois"],["Préparation","Aucune/minime","Minime","Aucune"],["Durée","5–7 ans","10–15 ans","Avec contention"]] },
    faq: [["Est-ce douloureux ?","Peu ou pas d’anesthésie."]] },
  weight: { steps: [["Bilan médical","Antécédents, analyses, tension, InBody."],["Votre plan","Nutrition, activité et traitement seulement si indiqué."],["Bilans mensuels","Poids et composition suivis."],["Stabilisation","Habitudes durables."]],
    suit: [["IMC élevé",1,"Évalué par un médecin."],["Grossesse ou allaitement",0,"Non adapté."],["Antécédent de TCA",0,"Orientation spécialisée."]],
    pre: ["Liste de vos médicaments.","À jeun si analyses demandées.","Tenue légère pour l’InBody."],
    cmp: { cols: ["Programme médical","Régime seul","Chirurgie"], rows: [["Suivi médical","Oui","Non","Oui"],["Indisponibilité","Aucune","Aucune","Semaines"]] },
    faq: [["Quels médicaments ?","Nous ne faisons pas de publicité pour des médicaments sur ordonnance ; votre médecin en parle après évaluation."]] } },
 de: {
  dental: { steps: [["Zahnkontrolle","Zähne, Zahnfleisch und Biss."],["Smile Design","Scan und Fotos für Form und Farbe."],["Behandlung","Bleaching, Bonding, Veneers, Aligner oder Implantate."],["Nachsorge","Kontrolle und Retainer."]],
    suit: [["Gesunde Zähne",1,"Bereit für Ästhetik."],["Karies oder Parodontitis",2,"Zuerst behandeln."],["Unter 18 (Bleaching)",0,"Nicht erlaubt."],["Zähneknirschen",2,"Schiene möglich."]],
    pre: ["Aktuelle Röntgenbilder mitbringen.","Vor Bleaching färbende Speisen meiden.","Empfindlichkeit mitteilen."],
    cmp: { cols: ["Bonding","Veneers","Aligner"], rows: [["Sitzungen","1","2–3","Monate"],["Präparation","Keine/minimal","Minimal","Keine"],["Haltbarkeit","5–7 J.","10–15 J.","Mit Retainer"]] },
    faq: [["Tut es weh?","Meist kaum oder keine Betäubung nötig."]] },
  weight: { steps: [["Ärztlicher Check","Anamnese, Blutwerte, Blutdruck, InBody."],["Ihr Plan","Ernährung, Bewegung und nur bei Indikation eine verordnete Behandlung."],["Monatliche Kontrollen","Gewicht und Zusammensetzung."],["Stabilisierung","Dauerhafte Gewohnheiten."]],
    suit: [["Erhöhter BMI",1,"Ärztlich beurteilt."],["Schwangerschaft/Stillzeit",0,"Nicht geeignet."],["Essstörung in der Vorgeschichte",0,"Fachliche Weiterleitung."]],
    pre: ["Medikamentenliste mitbringen.","Nüchtern, falls Blutwerte nötig.","Leichte Kleidung für InBody."],
    cmp: { cols: ["Medizinisches Programm","Diät allein","Operation"], rows: [["Ärztliche Begleitung","Ja","Nein","Ja"],["Ausfallzeit","Keine","Keine","Wochen"]] },
    faq: [["Welche Medikamente?","Wir bewerben keine verschreibungspflichtigen Arzneimittel; Ihr Arzt bespricht Optionen nach der Untersuchung."]] } }
};
if (window.RB_SVC) for (const l in SV) Object.assign(window.RB_SVC[l] || (window.RB_SVC[l] = {}), SV[l]);
})();
/* ===== V11b — a consultation for every speciality (InBody only for body & weight) ===== */
(function () {
const C = window.REBODY, T = window.I18N;
const CS = [
 ["cface","face",150,175,30,{en:["Injectables consultation","Face assessment by a doctor or nurse prescriber: anatomy, expression lines, volume and a written plan."],fr:["Consultation injections","Bilan du visage par un médecin ou infirmier prescripteur : anatomie, rides, volumes et plan écrit."],de:["Injektions-Beratung","Gesichtsanalyse durch Arzt oder verschreibende Pflegekraft: Anatomie, Falten, Volumen und schriftlicher Plan."]}],
 ["cskin","skin",120,140,30,{en:["Skin consultation & analysis","Skin type, concerns and history reviewed under magnified light, with a treatment and home-care plan."],fr:["Consultation & analyse de peau","Type de peau, problématiques et antécédents analysés à la loupe, avec plan de soins."],de:["Hautberatung & Analyse","Hauttyp, Anliegen und Vorgeschichte unter Vergrößerung analysiert, mit Behandlungs- und Pflegeplan."]}],
 ["cbody","body",150,175,45,{en:["Body consultation & InBody","Areas, goals and an InBody body-composition scan, then a programme and price."],fr:["Consultation corps & InBody","Zones, objectifs et analyse InBody, puis programme et prix."],de:["Körperberatung & InBody","Zonen, Ziele und InBody-Analyse, danach Programm und Preis."]}],
 ["claser","laser",75,90,20,{en:["Laser consultation & patch test","Hair and skin type checked, medical history taken and a patch test 48 hours before your first session."],fr:["Consultation laser & test","Type de poil et de peau, antécédents et test 48 h avant la première séance."],de:["Laser-Beratung & Testpatch","Haar- und Hauttyp, Anamnese und Test 48 Stunden vor der ersten Sitzung."]}],
 ["chair","hair",150,175,30,{en:["Hair & scalp consultation","Pattern, density and likely causes assessed, with scalp imaging and a treatment plan."],fr:["Consultation cheveux & cuir chevelu","Type de chute, densité et causes probables, avec imagerie et plan."],de:["Haar- & Kopfhautberatung","Muster, Dichte und Ursachen mit Kopfhaut-Bildgebung und Plan."]}],
 ["csurg","surgery",250,290,60,{en:["Surgical consultation","Meet your SCFHS-registered plastic surgeon: examination, options, risks, recovery and a written quote. A cooling-off period follows."],fr:["Consultation chirurgicale","Rencontre avec votre chirurgien inscrit au GMC : examen, options, risques, récupération et devis écrit."],de:["Chirurgische Beratung","Termin mit Ihrem GMC-registrierten Chirurgen: Untersuchung, Optionen, Risiken, Erholung und schriftliches Angebot."]}],
 ["cdental","dental",95,110,40,{en:["Smile consultation","Dental check by a SCFHS-registered dentist, photos and a digital smile plan with prices."],fr:["Consultation sourire","Contrôle par un dentiste inscrit au GDC, photos et plan numérique du sourire avec prix."],de:["Smile-Beratung","Kontrolle durch GDC-registrierten Zahnarzt, Fotos und digitaler Smile-Plan mit Preisen."]}]
];
CS.forEach(([id, cat, g, e, min, tx]) => {
  if (!C.treatments.find(t => t.id === id)) C.treatments.push({ id, cat: "consult", forCat: cat, areas: [], price: { GBP: g, EUR: e }, minutes: min, sessions: "1", downtime: "none", n: 1 });
  for (const l of ["en", "fr", "de"]) Object.assign(T[l], { ["t_" + id]: tx[l][0], ["u_" + id]: { en: "consultation", fr: "consultation", de: "Beratung" }[l], ["d_" + id]: tx[l][1], ["how_" + id]: tx[l][1] });
});
const M = window.RB_MEDIA || { treat: {} }, ST = window.RB_STOCK || { treat: {} };
const FIRST = { face: "antiwrinkle", skin: "hydra", body: "cristal", laser: "laser", hair: "prp", surgery: "lipo", dental: null };
for (const [cid, cat] of [["cface","face"],["cskin","skin"],["cbody","body"],["claser","laser"],["chair","hair"],["csurg","surgery"]]) { const f = FIRST[cat]; if (!ST.treat[cid] && !M.treat[cid] && f) { if (M.treat[f]) M.treat[cid] = M.treat[f]; else if (ST.treat[f]) ST.treat[cid] = ST.treat[f]; } }
window.RB_CONSULT = { face: "cface", skin: "cskin", body: "cbody", laser: "claser", hair: "chair", surgery: "csurg", dental: "cdental", weight: "weightassess" };
const order = C.categories.map(c => c.id); C.treatments.sort((a, b) => order.indexOf(a.cat) - order.indexOf(b.cat));
const X = {
 en: { t_consult: "Specialist consultation", d_consult: "Not sure where to start? A clinician reviews your goals across face, skin, body, smile and hair, then writes one plan and price.",
   how_consult: "A private appointment with a clinician: your goals, medical history and an examination of the areas you want to treat. You leave with a written plan and one clear price.",
   trust2: "A specialist consultation for every treatment",
   new_kicker: "New to Rebody?", new_title: "Here’s exactly what happens",
   s1t: "Specialist consultation", s1d: "A clinician for your treatment — doctor, dentist, nurse prescriber or surgeon — listens first. No pressure.",
   s2t: "Assessment", s2d: "Face, skin, smile, hair or body assessed with the right tools — photos, skin imaging, dental scan or InBody where relevant.",
   s3t: "Your plan & price", s3d: "Treatments matched to you, with one clear price before you start.",
   s4t: "Treatment & review", s4d: "Your treatment by the right specialist, then a review to check your result.",
   bk_sub: "Choose a treatment or consultation, a day and a time.", bk_title: "Book your visit",
   a2: "It depends on the treatment and your goals. Your clinician recommends a number at your consultation.",
   sc_kick: "Start here", session1: "session", bk_your: "Your selection", sc_book: "Book consultation", sc_redeem: "Consultation for this speciality",
   sc_inc_face: "Doctor or nurse prescriber|Facial anatomy & expression assessment|Written plan and price",
   sc_inc_skin: "Magnified skin analysis|Treatment & home-care plan|Written price",
   sc_inc_body: "Area & goal assessment|InBody body-composition scan|Programme and price",
   sc_inc_laser: "Hair & skin-type check|Patch test|Course plan and price",
   sc_inc_hair: "Scalp imaging|Cause & pattern assessment|Treatment plan and price",
   sc_inc_surgery: "Meet your SCFHS-registered surgeon|Options, risks & recovery|Written quote, cooling-off period",
   sc_inc_dental: "SCFHS-registered dentist|Photos & digital smile plan|Written price",
   sc_inc_weight: "Doctor’s medical review|Bloods, blood pressure & InBody|Personal programme" },
 fr: { t_consult: "Consultation spécialisée", d_consult: "Vous ne savez pas par où commencer ? Un praticien étudie vos objectifs et rédige un plan et un prix.",
   how_consult: "Rendez-vous privé : objectifs, antécédents et examen des zones à traiter. Vous repartez avec un plan écrit et un prix clair.",
   trust2: "Une consultation spécialisée pour chaque soin", new_kicker: "Nouveau chez Rebody ?", new_title: "Voici exactement comment ça se passe",
   s1t: "Consultation spécialisée", s1d: "Le praticien de votre soin — médecin, dentiste, infirmier ou chirurgien — vous écoute d’abord.",
   s2t: "Bilan", s2d: "Visage, peau, sourire, cheveux ou corps évalués avec les bons outils — photos, imagerie, scan dentaire ou InBody si utile.",
   s3t: "Votre plan & prix", s3d: "Des soins adaptés, avec un prix clair avant de commencer.",
   s4t: "Soin & contrôle", s4d: "Votre soin par le bon spécialiste, puis un contrôle du résultat.",
   bk_sub: "Choisissez un soin ou une consultation, un jour et une heure.", a2: "Cela dépend du soin ; votre praticien vous le dira en consultation.",
   sc_kick: "Commencez ici", session1: "séance", bk_your: "Votre sélection", sc_book: "Réserver la consultation", sc_redeem: "Consultation de cette spécialité",
   sc_inc_face: "Médecin ou infirmier prescripteur|Analyse du visage|Plan et prix écrits", sc_inc_skin: "Analyse de peau|Plan de soins|Prix écrit",
   sc_inc_body: "Zones et objectifs|Analyse InBody|Programme et prix", sc_inc_laser: "Type de poil et peau|Test|Plan et prix",
   sc_inc_hair: "Imagerie du cuir chevelu|Causes|Plan et prix", sc_inc_surgery: "Chirurgien inscrit au GMC|Options, risques, récupération|Devis écrit, délai de réflexion",
   sc_inc_dental: "Dentiste inscrit au GDC|Photos & plan numérique|Prix écrit", sc_inc_weight: "Bilan médical|Analyses, tension & InBody|Programme personnel" },
 de: { t_consult: "Fachberatung", d_consult: "Unsicher, wo Sie anfangen sollen? Eine Fachkraft prüft Ihre Ziele und erstellt einen Plan mit Preis.",
   how_consult: "Privater Termin: Ziele, Anamnese und Untersuchung der Zonen. Sie gehen mit schriftlichem Plan und klarem Preis.",
   trust2: "Eine Fachberatung für jede Behandlung", new_kicker: "Neu bei Rebody?", new_title: "So läuft es genau ab",
   s1t: "Fachberatung", s1d: "Die Fachkraft für Ihre Behandlung – Arzt, Zahnarzt, Pflegekraft oder Chirurg – hört zuerst zu.",
   s2t: "Untersuchung", s2d: "Gesicht, Haut, Lächeln, Haare oder Körper mit den richtigen Mitteln – Fotos, Hautbild, Zahnscan oder InBody, wo sinnvoll.",
   s3t: "Ihr Plan & Preis", s3d: "Passende Behandlungen mit klarem Preis vorab.",
   s4t: "Behandlung & Kontrolle", s4d: "Behandlung durch die richtige Fachkraft, danach eine Kontrolle.",
   bk_sub: "Wählen Sie Behandlung oder Beratung, Tag und Uhrzeit.", a2: "Das hängt von der Behandlung ab; Ihre Fachkraft empfiehlt es in der Beratung.",
   sc_kick: "Hier starten", session1: "Sitzung", bk_your: "Ihre Auswahl", sc_book: "Beratung buchen", sc_redeem: "Beratung für diesen Fachbereich",
   sc_inc_face: "Arzt oder verschreibende Pflegekraft|Gesichtsanalyse|Schriftlicher Plan und Preis", sc_inc_skin: "Hautanalyse|Pflegeplan|Schriftlicher Preis",
   sc_inc_body: "Zonen und Ziele|InBody-Analyse|Programm und Preis", sc_inc_laser: "Haar- und Hauttyp|Testpatch|Plan und Preis",
   sc_inc_hair: "Kopfhaut-Bildgebung|Ursachen|Plan und Preis", sc_inc_surgery: "GMC-registrierter Chirurg|Optionen, Risiken, Erholung|Schriftliches Angebot, Bedenkzeit",
   sc_inc_dental: "GDC-registrierter Zahnarzt|Fotos & digitaler Plan|Schriftlicher Preis", sc_inc_weight: "Ärztliche Untersuchung|Blutwerte, Blutdruck & InBody|Persönliches Programm" }
};
for (const l in X) Object.assign(T[l], X[l]);
const G = { en: { ben: [["Specialist-led","The right clinician for each treatment — doctor, dentist, nurse prescriber or surgeon."],["Full assessment","History, goals and an examination of the area."],["Written plan","Clear treatments and one clear price."],["No pressure","Honest advice, even if that means no treatment."]],
    ideal: ["Anyone unsure where to start","Planning a combined programme","Considering surgery or dentistry"], time: [["30–60 minutes","Consultation and assessment"],["Same day","Your written plan and price"],["Your choice","Book when you are ready"]] } };
if (window.RB_CAT && window.RB_CAT.en && window.RB_CAT.en.consult) Object.assign(window.RB_CAT.en.consult, G.en);
const SVx = window.RB_SVC && window.RB_SVC.en && window.RB_SVC.en.consult;
if (SVx) { SVx.steps = [["Welcome","Your goals and history in a private room."],["Assessment","Examination with the right tools for your concern."],["Specialist opinion","Doctor, dentist, nurse prescriber or surgeon."],["Written plan","Treatments, timeline and one clear price."]];
  SVx.suit = [["Not sure where to start",1,"We help you choose — or choose nothing."],["Planning a combined programme",1,"Face, skin, body and smile together."],["Considering surgery",1,"We refer you to a surgeon when appropriate."]];
  SVx.pre = ["Bring a list of your medication and previous treatments.","Arrive with clean skin if your concern is facial.","Note your main goals and questions."]; }
})();
/* ===== V11e — aesthetic-clinic hero copy ===== */
(function () { const T = window.I18N; const H = {
 en: { hx_eyebrow: "Rebody · Aesthetic & cosmetic clinic", hx1: "Aesthetic", hx2: "Clinic", hx_s1: "Your beauty,", hx_s2: "refined", hx_s3: "in the heart of Al-Ahsa.",
   hero_sub: "Injectables, skin rejuvenation, laser hair removal, body contouring, cosmetic dentistry and cosmetic surgery — one aesthetic clinic, with a plan designed around you.",
   hx_f1: "Aesthetic specialists", hx_f2: "Natural-looking results", hx_badge: "aesthetic specialities under one roof — face, skin, body, smile and surgery" },
 fr: { hx_eyebrow: "Rebody Londres · Clinique esthétique", hx1: "Clinique", hx2: "Esthétique", hx_s1: "Votre beauté,", hx_s2: "sublimée", hx_s3: "au cœur de Londres.",
   hero_sub: "Injections, rajeunissement de la peau, épilation laser, remodelage, dentisterie esthétique et chirurgie esthétique — une clinique, un plan pensé pour vous.",
   hx_f1: "Experts en esthétique", hx_f2: "Résultats naturels", hx_badge: "spécialités esthétiques sous un même toit — visage, peau, corps, sourire et chirurgie" },
 de: { hx_eyebrow: "Rebody · Ästhetische Klinik", hx1: "Ästhetik", hx2: "Klinik", hx_s1: "Ihre Schönheit,", hx_s2: "verfeinert", hx_s3: "im Herzen Londons.",
   hero_sub: "Injektionen, Hautverjüngung, Laser-Haarentfernung, Body Contouring, ästhetische Zahnmedizin und Schönheitschirurgie – eine Klinik, ein Plan für Sie.",
   hx_f1: "Ästhetik-Spezialisten", hx_f2: "Natürliche Ergebnisse", hx_badge: "ästhetische Fachbereiche unter einem Dach – Gesicht, Haut, Körper, Lächeln und Chirurgie" } };
 for (const l in H) Object.assign(T[l], H[l]); })();

/* ===== V11g — design pass copy ===== */
(function () { const T = window.I18N; const X = {
 en: { n2: "Treatments, from injectables to surgery", n3: "Aesthetic specialities under one roof", n5: "Face and body areas we treat", n4: "Clear price, agreed before you start",
   pgs_treatments: "Injectables, skin, laser, body contouring, hair, cosmetic dentistry, medical weight loss and surgery — every treatment, price and detail in one place.",
   p2t: "Reviewed results", p2d: "We review your progress at every follow-up and adjust your plan if needed.", pk_i_facecons: "Face consultation & assessment" },
 fr: { n2: "Soins, des injections à la chirurgie", n3: "Spécialités esthétiques sous un même toit", n5: "Zones du visage et du corps traitées", n4: "Prix clair, convenu avant de commencer",
   pgs_treatments: "Injections, peau, laser, remodelage, cheveux, dentisterie esthétique, perte de poids médicale et chirurgie — tout en un seul endroit.",
   p2t: "Résultats suivis", p2d: "Nous suivons vos progrès à chaque contrôle et ajustons votre plan.", pk_i_facecons: "Consultation & bilan du visage" },
 de: { n2: "Behandlungen, von Injektionen bis zur OP", n3: "Ästhetische Fachbereiche unter einem Dach", n5: "Behandelte Zonen an Gesicht und Körper", n4: "Klarer Preis, vorab vereinbart",
   pgs_treatments: "Injektionen, Haut, Laser, Body Contouring, Haare, ästhetische Zahnmedizin, medizinisches Abnehmen und Chirurgie – alles an einem Ort.",
   p2t: "Kontrollierte Ergebnisse", p2d: "Wir prüfen Ihren Fortschritt bei jeder Kontrolle und passen den Plan an.", pk_i_facecons: "Gesichtsberatung & Analyse" } };
 for (const l in X) Object.assign(T[l], X[l]);
 const C = window.REBODY, pk = (C.packages || []).find(p => p.id === "refresh"); if (pk && pk.items) pk.items = pk.items.map(i => i === "pk_i_scan" ? "pk_i_facecons" : i);
})();
/* ===== V11h — Intimate aesthetics (doctor-led; no medical claims; surgical items follow surgery rules) ===== */
(function () {
const C = window.REBODY, T = window.I18N, M = window.RB_MEDIA || { treat: {}, cats: {} };
const si = C.categories.findIndex(c => c.id === "surgery");
if (!C.categories.find(c => c.id === "intimate")) C.categories.splice(si + 1, 0, { id: "intimate", img: null });
const S = [
 ["intrf","intimate",650,750,40,"3","none",{en:["Intimate RF rejuvenation","per session","Non-surgical radiofrequency treatment for intimate-area laxity and comfort.","A doctor uses a gentle radiofrequency probe to warm the tissue and stimulate collagen. No anaesthetic or downtime; usually a course of three sessions."],fr:["Rajeunissement intime par RF","par séance","Radiofréquence non chirurgicale pour le relâchement de la zone intime.","Un médecin utilise une sonde RF douce pour chauffer les tissus et stimuler le collagène, sans anesthésie ni éviction."],de:["Intime RF-Verjüngung","pro Sitzung","Nicht-chirurgische Radiofrequenz bei Erschlaffung im Intimbereich.","Eine Ärztin erwärmt das Gewebe mit einer sanften RF-Sonde und regt Kollagen an – ohne Betäubung oder Ausfallzeit."]}],
 ["intlaser","intimate",850,980,30,"2–3","min",{en:["Intimate laser tightening","per session","Fractional laser treatment for intimate tightening, by a doctor.","A fractional laser delivers controlled energy to encourage tissue renewal. A short course is planned after a medical consultation."],fr:["Resserrement intime au laser","par séance","Laser fractionné pour le resserrement intime, par un médecin.","Un laser fractionné délivre une énergie contrôlée pour favoriser le renouvellement des tissus."],de:["Intime Laser-Straffung","pro Sitzung","Fraktionierter Laser zur intimen Straffung, ärztlich durchgeführt.","Ein fraktionierter Laser gibt kontrollierte Energie ab und fördert die Geweberneuerung."]}],
 ["intlight","intimate",395,455,30,"3–4","min",{en:["Intimate area lightening","per session","Medical peel programme to even skin tone in the bikini, underarm and intimate areas.","A clinician applies a peel suited to delicate skin, with home care between sessions to even out darker areas gradually."],fr:["Éclaircissement des zones intimes","par séance","Peeling médical pour unifier le teint du maillot, des aisselles et des zones intimes.","Un praticien applique un peeling adapté aux peaux délicates, avec des soins à domicile entre les séances."],de:["Aufhellung des Intimbereichs","pro Sitzung","Medizinisches Peeling für einen ebenmäßigen Hautton in Bikini-, Achsel- und Intimzone.","Eine Fachkraft trägt ein für empfindliche Haut geeignetes Peeling auf, mit Heimpflege zwischen den Sitzungen."]}],
 ["intprp","intimate",550,640,45,"2–3","min",{en:["Intimate PRP","per session","Your own platelet-rich plasma for intimate rejuvenation.","A small blood sample is spun to concentrate platelets, which a doctor then injects under local anaesthetic cream."],fr:["PRP intime","par séance","Votre propre plasma riche en plaquettes pour le rajeunissement intime.","Une petite prise de sang est centrifugée puis injectée par un médecin sous crème anesthésiante."],de:["Intim-PRP","pro Sitzung","Eigenes plättchenreiches Plasma zur Intimverjüngung.","Eine kleine Blutprobe wird zentrifugiert und ärztlich unter Betäubungscreme injiziert."]}],
 ["labiaplasty","surgery",3500,4000,90,"1","weeks",{en:["Labiaplasty","procedure","Surgical reshaping of the labia, by a specialist surgeon.","Under local or general anaesthetic, excess tissue is removed and the labia reshaped with fine dissolvable stitches. Recovery takes a few weeks."],fr:["Nymphoplastie","intervention","Remodelage chirurgical des lèvres par un chirurgien spécialisé.","Sous anesthésie, l’excédent de tissu est retiré avec des points résorbables. Récupération de quelques semaines."],de:["Labioplastik","Eingriff","Chirurgische Formkorrektur der Schamlippen durch Fachchirurgen.","Unter Betäubung wird überschüssiges Gewebe entfernt und mit feinen, selbstauflösenden Fäden geformt."]}],
 ["cintimate","consult",150,175,30,"1","none",{en:["Intimate aesthetics consultation","consultation","A private, female-led consultation with a doctor to discuss concerns and options.","A confidential appointment: history, examination if appropriate, options and a written plan."],fr:["Consultation esthétique intime","consultation","Consultation privée avec une femme médecin pour parler de vos options.","Rendez-vous confidentiel : antécédents, examen si nécessaire, options et plan écrit."],de:["Beratung Intimästhetik","Beratung","Vertrauliche Beratung mit einer Ärztin zu Anliegen und Optionen.","Vertraulicher Termin: Anamnese, ggf. Untersuchung, Optionen und schriftlicher Plan."]}]
];
S.forEach(([id, cat, g, e, min, ses, dn, tx]) => {
  if (!C.treatments.find(t => t.id === id)) C.treatments.push({ id, cat, forCat: cat === "consult" ? "intimate" : undefined, areas: ["intimate"], price: { GBP: g, EUR: e }, minutes: min, sessions: ses, downtime: dn, n: 1 });
  for (const l of ["en", "fr", "de"]) { const [t, u, d, h] = tx[l]; Object.assign(T[l], { ["t_" + id]: t, ["u_" + id]: u, ["d_" + id]: d, ["how_" + id]: h }); }
});
const order = C.categories.map(c => c.id); C.treatments.sort((a, b) => order.indexOf(a.cat) - order.indexOf(b.cat));
window.RB_CONSULT = Object.assign(window.RB_CONSULT || {}, { intimate: "cintimate" });
/* neutral consultation photo only — never intimate imagery */
const k = M.cats.consult || "C10"; M.cats.intimate = k; ["intrf","intlaser","intlight","intprp","labiaplasty","cintimate"].forEach(id => { M.treat[id] = k; });
const L = { en: { c_intimate: "Intimate Aesthetics", a_intimate: "Intimate area", sc_inc_intimate: "Female doctor on request|Private, confidential assessment|Written plan and price" },
 fr: { c_intimate: "Esthétique intime", a_intimate: "Zone intime", sc_inc_intimate: "Femme médecin sur demande|Bilan privé et confidentiel|Plan et prix écrits" },
 de: { c_intimate: "Intimästhetik", a_intimate: "Intimbereich", sc_inc_intimate: "Ärztin auf Wunsch|Vertrauliche Untersuchung|Schriftlicher Plan und Preis" } };
for (const l in L) Object.assign(T[l], L[l]);
const CAT = { en: { ben: [["Doctor-led","Performed by experienced doctors, female clinician on request."],["Private","Discreet rooms and confidential records."],["Tailored","A plan for your concerns, never a package push."],["Honest","We will tell you if a treatment is not right for you."]],
  ideal: ["Laxity or reduced comfort after childbirth or with age","Uneven pigmentation in bikini, underarm or intimate areas","Adults wanting a private medical opinion"],
  time: [["Consultation","Private assessment and options"],["Course","Usually 2–4 sessions, a few weeks apart"],["Review","Follow-up to check comfort and results"]],
  faq: [["Is it painful?","Most non-surgical treatments are comfortable; numbing cream is used where needed."],["Can I choose a female doctor?","Yes — just ask when you book."],["Are results guaranteed?","No — results vary from person to person, and we explain what is realistic."]] } };
for (const l of ["en","fr","de"]) { window.RB_CAT[l] = window.RB_CAT[l] || {}; window.RB_CAT[l].intimate = CAT.en; }
if (window.RB_SVC) for (const l of ["en","fr","de"]) { const B = window.RB_SVC[l] || (window.RB_SVC[l] = {}); B.intimate = { steps: [["Private consultation","History, concerns and, if appropriate, an examination by a doctor."],["Your plan","Non-surgical or surgical options explained, with one clear price."],["Treatment","In a private room, with numbing where needed."],["Review","Follow-up to check comfort and your result."]],
  suit: [["Adults in good health",1,"After a medical consultation."],["Pregnancy or recent childbirth (under 6 months)",0,"We wait until you have recovered."],["Active infection",0,"Treated first."],["Certain medical conditions",2,"Your doctor will advise."]],
  pre: ["Avoid treatment during your period.","No intercourse for 48–72 hours after energy-based treatments.","Tell us about pregnancy, infections or medication."],
  cmp: { cols: ["Non-surgical (RF / laser)","Surgery (labiaplasty)","Do nothing"], rows: [["Anaesthetic","None / cream","Local or general","—"],["Downtime","None–minimal","Few weeks","—"],["Sessions","2–4","1","—"]] },
  faq: [["Is it confidential?","Completely — records are private and treatment rooms discreet."]] }; }
})();

/* ===== V11i — licences (owner-confirmed) + premium intimate prices ===== */
(function () { const C = window.REBODY, T = window.I18N;
 const P = { intrf: [750, 875], intlaser: [950, 1100], intlight: [450, 525], intprp: [650, 750], labiaplasty: [4500, 5200], cintimate: [175, 200] };
 C.treatments.forEach(t => { if (P[t.id]) t.price = { GBP: P[t.id][0], EUR: P[t.id][1] }; });
 const X = {
  en: { lic_cqc: "Ministry of Health licensed facility", lic_gmc: "SCFHS-registered practitioners", lic_gdc: "SFDA-registered products", lic_nmc: "Your data is protected under the PDPL", lic_note: "We work under the regulations of the Saudi Ministry of Health.",
    hx_f1: "Ministry of Health licensed facility", surg_note: "Surgical procedures are performed by SCFHS-registered surgeons, including specialists in cosmetic gynaecology, in Ministry of Health licensed facilities. A surgical consultation and a cooling-off period come first." },
  fr: { lic_cqc: "Clinique enregistrée — Care Quality Commission", lic_gmc: "Médecins et chirurgiens inscrits", lic_gdc: "Dentistes inscrits", lic_nmc: "Infirmiers prescripteurs inscrits", lic_note: "Clinique autorisée et réglementée au Royaume-Uni. Les numéros d’inscription vous sont communiqués en consultation.",
    hx_f1: "Clinique enregistrée CQC", surg_note: "Les interventions sont réalisées par des chirurgiens inscrits au GMC, dont des spécialistes en gynécologie esthétique, dans des établissements enregistrés CQC. Consultation et délai de réflexion d’abord." },
  de: { lic_cqc: "Registrierte Klinik — Care Quality Commission", lic_gmc: "Registrierte Ärzte & Chirurgen", lic_gdc: "Registrierte Zahnärzte", lic_nmc: "Registrierte verschreibende Pflegekräfte", lic_note: "In Großbritannien vollständig zugelassen und reguliert. Registrierungsnummern erhalten Sie bei der Beratung.",
    hx_f1: "CQC-registrierte Klinik", surg_note: "Eingriffe führen GMC-registrierte Chirurgen, auch Fachärzte für ästhetische Gynäkologie, in CQC-registrierten Einrichtungen durch. Zuerst Beratung und Bedenkzeit." } };
 for (const l in X) Object.assign(T[l], X[l]); })();

/* ===== V11j — Saudi riyal (SAR) prices, converted from GBP ===== */
(function () { const C = window.REBODY, RATE = 5.0; C.sarRate = RATE;
 C.currencies.SAR = { locale: "en-GB" };
 const conv = o => { if (o && typeof o === "object" && "GBP" in o && !("SAR" in o) && typeof o.GBP === "number") o.SAR = Math.round(o.GBP * RATE / 5) * 5; };
 (C.treatments || []).forEach(t => conv(t.price)); (C.packages || []).forEach(p => conv(p.price)); conv(C.referral);
 Object.values(C).forEach(v => { if (Array.isArray(v)) v.forEach(x => x && conv(x.price)); });
 const T = window.I18N; const N = { en: "", fr: "Prix en riyals approximatifs, convertis à 1 £ ≈ 5 SAR. Paiement en livres sterling.", de: "Riyal-Preise sind ungefähr, umgerechnet zu 1 £ ≈ 5 SAR. Bezahlt wird in Pfund Sterling.", ar: "" };
 for (const l in N) if (T[l]) T[l].sar_note = N[l];
})();

(function(){ const T = window.I18N; const X = { en: { cart_add: "Add to basket", cart_added: "In basket", cart_view: "Your basket" }, fr: { cart_add: "Ajouter au panier", cart_added: "Dans le panier", cart_view: "Votre panier" }, de: { cart_add: "In den Warenkorb", cart_added: "Im Warenkorb", cart_view: "Ihr Warenkorb" }, ar: { cart_add: "أضف للسلة", cart_added: "في السلة", cart_view: "سلتك" } };
 for (const l in X) { T[l] = T[l] || {}; Object.assign(T[l], X[l]); } })();

(function(){ const T = window.I18N; const X = { en: { dns_none: "None", dns_min: "Minimal", dns_few: "1–3 days", dns_weeks: "1–3 weeks" }, fr: { dns_none: "Aucune", dns_min: "Minime", dns_few: "1–3 jours", dns_weeks: "1–3 sem." }, de: { dns_none: "Keine", dns_min: "Minimal", dns_few: "1–3 Tage", dns_weeks: "1–3 Wo." }, ar: { dns_none: "لا يوجد", dns_min: "بسيطة", dns_few: "1–3 أيام", dns_weeks: "1–3 أسابيع" } };
 for (const l in X) { T[l] = T[l] || {}; Object.assign(T[l], X[l]); } })();
