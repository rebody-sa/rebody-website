/* =====================================================================
   REBODY LONDON V8 — extended treatment menu + per-speciality explainer content.
   Premium PLACEHOLDER prices (GBP / EUR) until the owner confirms them.
   ===================================================================== */
(function () {
const S = [
  // id, cat, GBP, EUR, minutes, sessions, downtime, areas, {en:[title,unit,desc,how], fr:[...], de:[...]}
  ["aw3","face",550,640,30,"1 / 3–4 mo","min",["face"],{
    en:["Anti-wrinkle, 3 areas","forehead, frown, eyes","Our most-booked injectable: forehead, frown lines and crow’s feet in one visit.","Three areas are treated in one appointment for a balanced, natural result. Results build over 3–14 days and last around 3–4 months."],
    fr:["Antirides, 3 zones","front, lion, yeux","Notre injection la plus demandée : front, rides du lion et pattes d’oie en une séance.","Trois zones traitées en un rendez-vous pour un résultat équilibré et naturel. Effet en 3 à 14 jours, pendant 3 à 4 mois environ."],
    de:["Faltenbehandlung, 3 Zonen","Stirn, Zornesfalte, Augen","Unsere meistgebuchte Injektion: Stirn, Zornesfalte und Krähenfüße in einem Termin.","Drei Zonen in einem Termin für ein ausgewogenes, natürliches Ergebnis. Wirkung nach 3–14 Tagen, hält etwa 3–4 Monate."]}],
  ["masseter","face",495,575,30,"1 / 4–6 mo","min",["face"],{
    en:["Jaw slimming","masseter","Softens a square jaw and eases clenching and grinding.","Small doses relax the masseter muscle, slimming the lower face over 4–8 weeks and often easing jaw tension."],
    fr:["Affinement de la mâchoire","masséter","Adoucit une mâchoire carrée et soulage le serrement des dents.","De petites doses détendent le masséter : le bas du visage s’affine en 4 à 8 semaines."],
    de:["Kieferverschlankung","Masseter","Mildert einen kantigen Kiefer und lindert Zähneknirschen.","Kleine Dosen entspannen den Kaumuskel – das Untergesicht wirkt nach 4–8 Wochen schmaler."]}],
  ["sweat","face",595,690,45,"1 / 6 mo","min",["arms"],{
    en:["Excessive sweating treatment","underarms","Reduces underarm sweating for around six months.","Tiny injections block the signals to sweat glands in the treated area. Most people notice a difference within a week."],
    fr:["Traitement de la transpiration","aisselles","Réduit la transpiration des aisselles pendant environ six mois.","De fines injections bloquent les signaux vers les glandes sudoripares. Effet visible en une semaine environ."],
    de:["Behandlung von übermäßigem Schwitzen","Achseln","Reduziert Achselschweiß für etwa sechs Monate.","Feine Injektionen blockieren die Signale an die Schweißdrüsen. Wirkung meist innerhalb einer Woche."]}],
  ["cheek","face",750,870,45,"1","min",["face"],{
    en:["Cheek filler","per 1 ml","Lifts and restores volume to the mid-face.","Hyaluronic-acid filler placed on the cheekbones restores lift and soft contour, with an immediate result."],
    fr:["Injection des pommettes","par 1 ml","Redonne volume et lift au milieu du visage.","Un acide hyaluronique placé sur les pommettes restaure le galbe, avec un résultat immédiat."],
    de:["Wangen-Filler","pro 1 ml","Hebt das Mittelgesicht und gibt Volumen zurück.","Hyaluronsäure an den Wangenknochen stellt Kontur und Lift wieder her – sofort sichtbar."]}],
  ["jaw","face",850,985,60,"1","min",["face"],{
    en:["Jawline & chin filler","from 2 ml","Defines the jawline and balances the profile.","Filler along the jaw and chin creates a sharper, more balanced profile without surgery."],
    fr:["Mâchoire & menton","dès 2 ml","Dessine l’ovale et équilibre le profil.","Le produit le long de la mâchoire et du menton dessine un profil plus net, sans chirurgie."],
    de:["Kieferlinie & Kinn","ab 2 ml","Definiert die Kieferlinie und harmonisiert das Profil.","Filler entlang Kiefer und Kinn sorgt ohne OP für ein klareres, ausgewogenes Profil."]}],
  ["tear","face",650,750,45,"1","few",["face"],{
    en:["Tear-trough filler","under-eyes","Softens hollows and shadows under the eyes.","A soft filler is placed carefully with a cannula to smooth hollows and reduce a tired look."],
    fr:["Cernes creux","sous les yeux","Atténue creux et ombres sous les yeux.","Un produit souple, posé à la canule, comble les creux et efface l’air fatigué."],
    de:["Tränenrinnen-Filler","Augenpartie","Mildert Schatten und Mulden unter den Augen.","Ein weicher Filler wird per Kanüle eingebracht und lässt das Gesicht frischer wirken."]}],
  ["nose","face",650,750,45,"1","min",["face"],{
    en:["Non-surgical nose reshaping","liquid rhinoplasty","Smooths bumps and refines the nose in one visit.","Precise filler placement straightens the profile and lifts the tip, with an immediate result."],
    fr:["Rhinoplastie médicale","sans chirurgie","Corrige les bosses et affine le nez en une séance.","Un placement précis du produit redresse le profil et relève la pointe, avec un effet immédiat."],
    de:["Nasenkorrektur ohne OP","Liquid Rhinoplasty","Glättet Höcker und verfeinert die Nase in einem Termin.","Präzise platzierter Filler begradigt das Profil – mit sofortigem Ergebnis."]}],
  ["sculptra","face",750,870,45,"2–3","min",["face","buttocks"],{
    en:["Sculptra collagen stimulator","per vial","Rebuilds your own collagen for gradual, long-lasting volume.","Poly-L-lactic acid stimulates collagen over several months, restoring structure for up to two years."],
    fr:["Sculptra","par flacon","Relance votre propre collagène pour un volume progressif et durable.","L’acide poly-L-lactique stimule le collagène pendant plusieurs mois, jusqu’à deux ans d’effet."],
    de:["Sculptra Kollagen-Stimulator","pro Ampulle","Baut körpereigenes Kollagen auf – für langsames, langes Volumen.","Poly-L-Milchsäure regt über Monate Kollagen an; Wirkung bis zu zwei Jahre."]}],
  ["fatdissolve","face",350,405,30,"2–4","few",["face","abdomen","arms"],{
    en:["Fat-dissolving injections","per area","Targets small pockets of fat under the chin or on the body.","An injectable solution breaks down fat cells in a small area; results develop over several weeks."],
    fr:["Injections lipolytiques","par zone","Cible les petits amas graisseux sous le menton ou sur le corps.","Une solution injectable détruit les cellules graisseuses d’une petite zone ; résultat en quelques semaines."],
    de:["Fett-weg-Spritze","pro Zone","Für kleine Fettpolster am Kinn oder Körper.","Eine Injektionslösung baut Fettzellen in einer kleinen Zone ab; Ergebnis nach einigen Wochen."]}],
  ["led","skin",95,110,30,"6–8","none",["skin","face"],{
    en:["LED light therapy","per session","Calms, heals and boosts skin after treatments.","Medical-grade red and near-infrared light supports repair, reduces redness and helps acne."],
    fr:["Luminothérapie LED","par séance","Apaise, répare et booste la peau.","La lumière rouge et proche infrarouge favorise la réparation et réduit les rougeurs."],
    de:["LED-Lichttherapie","pro Sitzung","Beruhigt, heilt und stärkt die Haut.","Medizinisches Rot- und Nahinfrarotlicht fördert die Regeneration und mindert Rötungen."]}],
  ["dermaplane","skin",150,175,45,"1–4","none",["skin","face"],{
    en:["Dermaplaning facial","per session","Instant glow: removes dead skin and fine facial hair.","A sterile blade gently exfoliates the surface, leaving skin smooth and make-up flawless."],
    fr:["Dermaplaning","par séance","Éclat immédiat : élimine peaux mortes et duvet.","Une lame stérile exfolie en douceur la surface pour une peau lisse et un maquillage parfait."],
    de:["Dermaplaning","pro Sitzung","Sofortiger Glow: entfernt abgestorbene Haut und Flaum.","Eine sterile Klinge peelt sanft die Oberfläche – glatte Haut, perfektes Make-up."]}],
  ["co2","skin",1250,1450,90,"1","few",["skin","face"],{
    en:["CO2 laser resurfacing","full face","Resurfaces scars, wrinkles and texture in one treatment.","Fractional CO2 laser removes micro-columns of damaged skin, triggering deep renewal. Allow 5–7 days to heal."],
    fr:["Laser CO2 fractionné","visage complet","Corrige cicatrices, rides et texture en une séance.","Le laser CO2 fractionné retire des micro-colonnes de peau abîmée et relance un renouvellement profond."],
    de:["CO2-Laser-Resurfacing","ganzes Gesicht","Glättet Narben, Falten und Textur in einer Behandlung.","Fraktionierter CO2-Laser trägt Mikrosäulen geschädigter Haut ab und startet tiefe Erneuerung."]}],
  ["acne","skin",295,340,45,"4–6","none",["skin","face"],{
    en:["Medical acne programme","per session","A doctor-led plan combining peels, light and skincare.","Your clinician combines clinical peels, LED and prescription-grade skincare to clear active acne."],
    fr:["Programme anti-acné","par séance","Un plan médical associant peelings, lumière et soins.","Peelings, LED et soins de qualité médicale sont combinés pour traiter l’acné active."],
    de:["Medizinisches Akne-Programm","pro Sitzung","Ärztlicher Plan aus Peelings, Licht und Pflege.","Klinische Peelings, LED und medizinische Pflege gegen aktive Akne."]}],
  ["melasma","skin",950,1100,60,"1 + home care","few",["skin","face"],{
    en:["Pigmentation peel","melasma programme","A depigmenting peel programme for melasma and stubborn patches.","An in-clinic depigmenting mask is followed by a guided home routine over several weeks."],
    fr:["Peeling dépigmentant","programme mélasma","Programme dépigmentant pour le mélasma et les taches tenaces.","Un masque dépigmentant en clinique, puis une routine guidée à domicile pendant plusieurs semaines."],
    de:["Pigment-Peeling","Melasma-Programm","Depigmentierendes Programm für Melasma und hartnäckige Flecken.","Eine Maske in der Klinik, gefolgt von einer begleiteten Heimroutine über mehrere Wochen."]}],
  ["prpskin","skin",550,640,60,"3","min",["skin","face"],{
    en:["PRP skin rejuvenation","per session","Your own platelets to renew tone, texture and fine lines.","Platelet-rich plasma from a small blood sample is micro-injected or microneedled into the skin."],
    fr:["PRP visage","par séance","Vos propres plaquettes pour renouveler teint et texture.","Le plasma riche en plaquettes est micro-injecté ou associé au microneedling."],
    de:["PRP-Hautverjüngung","pro Sitzung","Eigene Blutplättchen für Teint, Textur und feine Linien.","Plättchenreiches Plasma wird mikroinjiziert oder per Microneedling eingebracht."]}],
  ["exosome","skin",650,750,60,"3","min",["skin","face"],{
    en:["Exosome skin renewal","per session","Next-generation regenerative boost after microneedling.","Exosomes applied after microneedling support repair, glow and recovery."],
    fr:["Exosomes visage","par séance","Boost régénérant de nouvelle génération.","Les exosomes appliqués après microneedling soutiennent réparation et éclat."],
    de:["Exosomen-Hauterneuerung","pro Sitzung","Regenerativer Boost der neuen Generation.","Exosomen nach dem Microneedling fördern Regeneration und Glow."]}],
  ["laser_m","laser",250,290,30,"6–8","none",["arms","skin"],{
    en:["Laser hair removal — medium area","e.g. underarms & bikini","Two small areas or one medium area per session.","Medical laser energy targets the follicle; a course of 6–8 sessions gives long-term reduction."],
    fr:["Épilation laser — zone moyenne","ex. aisselles & maillot","Deux petites zones ou une zone moyenne par séance.","Le laser cible le follicule ; 6 à 8 séances pour une réduction durable."],
    de:["Laser-Haarentfernung — mittlere Zone","z. B. Achseln & Bikini","Zwei kleine oder eine mittlere Zone pro Sitzung.","Laserenergie zielt auf den Follikel; 6–8 Sitzungen für dauerhafte Reduktion."]}],
  ["laser_l","laser",395,460,45,"6–8","none",["thighs","arms"],{
    en:["Laser hair removal — large area","e.g. full legs or back","Full legs, back or chest per session.","Fast medical laser coverage for large areas, suitable for most skin types after a patch test."],
    fr:["Épilation laser — grande zone","ex. jambes ou dos","Jambes entières, dos ou torse par séance.","Couverture rapide des grandes zones, adaptée à la plupart des phototypes après test."],
    de:["Laser-Haarentfernung — große Zone","z. B. Beine oder Rücken","Ganze Beine, Rücken oder Brust pro Sitzung.","Schnelle Behandlung großer Zonen, nach Testpunkt für die meisten Hauttypen."]}],
  ["laser_fb","laser",950,1100,120,"6–8","none",["thighs","arms","skin"],{
    en:["Laser hair removal — full body","per session","Head-to-toe smoothness in one visit.","Every area treated in one appointment for women and men, after a patch test."],
    fr:["Épilation laser — corps entier","par séance","Une peau lisse de la tête aux pieds en une visite.","Toutes les zones en un rendez-vous, femmes et hommes, après test."],
    de:["Laser-Haarentfernung — ganzer Körper","pro Sitzung","Glatt von Kopf bis Fuß in einem Termin.","Alle Zonen in einem Termin, für Frauen und Männer, nach Testpunkt."]}],
  ["emtone","body",450,520,30,"4","none",["thighs","buttocks"],{
    en:["Cellulite reduction","per session","Smooths cellulite on thighs and buttocks.","Radiofrequency and targeted pressure energy treat the structural causes of cellulite."],
    fr:["Réduction de la cellulite","par séance","Lisse la cellulite des cuisses et des fessiers.","Radiofréquence et énergie de pression ciblée traitent les causes de la cellulite."],
    de:["Cellulite-Reduktion","pro Sitzung","Glättet Cellulite an Oberschenkeln und Po.","Radiofrequenz und gezielte Druckenergie behandeln die Ursachen der Cellulite."]}],
  ["morph_body","body",1950,2250,90,"1–3","few",["abdomen","thighs","arms"],{
    en:["Morpheus8 Body","per area","Tightens loose skin on the tummy, arms and thighs.","Deep radiofrequency microneedling remodels collagen and fat beneath the skin of the body."],
    fr:["Morpheus8 Corps","par zone","Raffermit le ventre, les bras et les cuisses.","Le microneedling radiofréquence profond remodèle collagène et graisse sous la peau."],
    de:["Morpheus8 Body","pro Zone","Strafft Haut an Bauch, Armen und Oberschenkeln.","Tiefes RF-Microneedling modelliert Kollagen und Fett unter der Haut."]}],
  ["stretch","body",650,750,60,"3–5","few",["abdomen","thighs","buttocks"],{
    en:["Stretch-mark repair","per area","Improves the colour and texture of red and white stretch marks.","Microneedling and radiofrequency are combined to remodel stretch marks over a course."],
    fr:["Réparation des vergetures","par zone","Améliore la couleur et la texture des vergetures.","Microneedling et radiofréquence remodèlent les vergetures au fil des séances."],
    de:["Dehnungsstreifen-Behandlung","pro Zone","Verbessert Farbe und Textur roter und weißer Streifen.","Microneedling und Radiofrequenz bauen Dehnungsstreifen über mehrere Sitzungen um."]}],
  ["minitummy","surgery",8500,9800,150,"1","weeks",["abdomen"],{
    en:["Mini tummy tuck","lower abdomen","Removes loose skin below the belly button.","A shorter incision treats the lower abdomen only, with a quicker recovery than a full tummy tuck."],
    fr:["Mini-abdominoplastie","bas du ventre","Retire la peau relâchée sous le nombril.","Une incision plus courte traite uniquement le bas du ventre, avec une récupération plus rapide."],
    de:["Mini-Bauchdeckenstraffung","Unterbauch","Entfernt lose Haut unterhalb des Nabels.","Ein kürzerer Schnitt behandelt nur den Unterbauch – schnellere Erholung."]}],
  ["thighlift","surgery",9500,11000,180,"1","weeks",["thighs"],{
    en:["Thigh lift","inner thighs","Removes loose skin from the inner thighs after weight loss.","Excess skin and fat are removed for a firmer, smoother thigh contour."],
    fr:["Lifting des cuisses","face interne","Retire la peau relâchée après une perte de poids.","L’excédent de peau et de graisse est retiré pour une cuisse plus ferme."],
    de:["Oberschenkelstraffung","Innenseite","Entfernt lose Haut nach Gewichtsverlust.","Überschüssige Haut und Fett werden für eine straffere Kontur entfernt."]}],
  ["facetite","surgery",6500,7500,90,"1","weeks",["face"],{
    en:["FaceTite","lower face & neck","Minimally invasive contouring and tightening of the jowls and neck.","A radiofrequency probe under the skin melts fat and tightens tissue — an alternative to a facelift for selected patients."],
    fr:["FaceTite","bas du visage & cou","Remodelage mini-invasif des bajoues et du cou.","Une sonde radiofréquence sous la peau fait fondre la graisse et raffermit les tissus."],
    de:["FaceTite","Untergesicht & Hals","Minimalinvasive Straffung von Hängebäckchen und Hals.","Eine RF-Sonde unter der Haut schmilzt Fett und strafft Gewebe."]}],
  ["exohair","hair",750,870,60,"3","min",["hair"],{
    en:["Exosome hair treatment","per session","Regenerative support for thinning hair.","Exosomes are delivered to the scalp to support follicle health and density."],
    fr:["Exosomes cheveux","par séance","Soutien régénérant pour les cheveux fins.","Les exosomes sont appliqués sur le cuir chevelu pour soutenir les follicules."],
    de:["Exosomen-Haarbehandlung","pro Sitzung","Regenerative Unterstützung bei dünner werdendem Haar.","Exosomen werden auf die Kopfhaut gebracht und stärken die Follikel."]}],
  ["keravive","hair",295,340,45,"3","none",["hair"],{
    en:["HydraFacial Keravive scalp","per session","Cleanses and nourishes the scalp for fuller-looking hair.","A scalp treatment that removes build-up and infuses growth-factor peptides."],
    fr:["HydraFacial Keravive","par séance","Nettoie et nourrit le cuir chevelu.","Un soin qui élimine les résidus et infuse des peptides."],
    de:["HydraFacial Keravive","pro Sitzung","Reinigt und nährt die Kopfhaut.","Entfernt Ablagerungen und schleust Wachstumspeptide ein."]}],
  ["hairmeso","hair",295,340,30,"4–6","min",["hair"],{
    en:["Hair mesotherapy","per session","Vitamin micro-injections for a healthier scalp.","Micro-injections of vitamins and amino acids nourish follicles over a course."],
    fr:["Mésothérapie capillaire","par séance","Micro-injections de vitamines pour le cuir chevelu.","Vitamines et acides aminés nourrissent les follicules au fil des séances."],
    de:["Haar-Mesotherapie","pro Sitzung","Vitamin-Mikroinjektionen für die Kopfhaut.","Vitamine und Aminosäuren nähren die Follikel über mehrere Sitzungen."]}]
];
const C = window.REBODY, T = window.I18N;
S.forEach(([id, cat, g, e, min, ses, dn, areas, tx]) => {
  if (!C.treatments.find(t => t.id === id)) C.treatments.push({ id, cat, areas, price: { GBP: g, EUR: e }, minutes: min, sessions: ses, downtime: dn, n: 1 });
  for (const l of ["en", "fr", "de"]) { const [t, u, d, h] = tx[l]; Object.assign(T[l], { ["t_" + id]: t, ["u_" + id]: u, ["d_" + id]: d, ["how_" + id]: h }); }
});
// keep menu order grouped by speciality
const order = C.categories.map(c => c.id);
C.treatments.sort((a, b) => order.indexOf(a.cat) - order.indexOf(b.cat));

/* ---------- per-speciality explainer content (service pages) ---------- */
window.RB_CAT = {
en: {
  face: { ben: [["Natural results","Small, measured doses so you still look like you."],["Quick visits","Most treatments take under an hour."],["Little downtime","Back to your day the same afternoon."],["Reviewed","We see you again to check your result."]],
    ideal: ["Expression lines, volume loss or asymmetry","Adults in good health, not pregnant or breastfeeding","Anyone wanting subtle, doctor-led refinement"],
    time: [["Day 1","Treatment; small marks fade within hours"],["Week 2","Review appointment and fine-tuning"],["Month 3+","Result settles; plan your maintenance"]],
    faq: [["Will I look different?","You will look fresher, not changed. We always start conservatively."],["Does it hurt?","Very fine needles and numbing cream keep it comfortable."],["How long does it last?","From 3–4 months for anti-wrinkle to 12–24 months for some fillers."]] },
  skin: { ben: [["Visible glow","Smoother, brighter skin from the first session."],["Medical-grade","Devices and peels used by dermatology clinics."],["Tailored","Every plan is built for your skin type."],["Long-term","Programmes that keep improving over months."]],
    ideal: ["Dullness, pigmentation, scarring or open pores","Fine lines and loss of firmness","Acne-prone or sensitive skin (after assessment)"],
    time: [["Session 1","Skin analysis and first treatment"],["Weeks 2–6","Course continues; texture and tone improve"],["Month 3","Collagen renewal peaks; maintenance plan"]],
    faq: [["Is it suitable for darker skin?","Many treatments are; we choose settings and products for your skin type."],["When will I see results?","Glow is immediate; collagen results build over 6–12 weeks."],["Can I wear make-up afterwards?","Usually after 24 hours, depending on the treatment."]] },
  body: { ben: [["Non-surgical","No anaesthetic, no incisions."],["Measured","InBody analysis before and during your plan."],["Comfortable","Read, rest or work during sessions."],["Combinable","Programmes mix fat, skin and muscle treatments."]],
    ideal: ["Stubborn areas that resist diet and exercise","Adults close to their goal weight","Loose skin, cellulite or lack of tone"],
    time: [["Week 1","Consultation, InBody scan and first session"],["Weeks 4–8","Visible change as the body clears treated fat"],["Week 12","Final result and re-measurement"]],
    faq: [["Is it a weight-loss treatment?","No — it reshapes specific areas. We are honest about what to expect."],["How many sessions?","Your clinician recommends a number after your InBody scan."],["Is the fat gone for good?","Treated fat cells are cleared; a stable lifestyle keeps the result."]] },
  laser: { ben: [["Long-term reduction","Fewer, finer hairs after a full course."],["Fast","Small areas in 15 minutes."],["For women & men","Face, body and full-body options."],["Safe settings","Patch test and settings for your skin type."]],
    ideal: ["Unwanted hair on face or body","Ingrown hairs and shaving irritation","Most skin and hair types (after a patch test)"],
    time: [["Patch test","48 hours before your first session"],["Sessions 1–3","Hair sheds and regrowth slows"],["Sessions 6–8","Long-term reduction achieved"]],
    faq: [["Does it hurt?","A quick snapping sensation, cooled by the device."],["How far apart are sessions?","Every 4–6 weeks for the face, 6–8 weeks for the body."],["Can I tan?","Avoid tanning two weeks before and after each session."]] },
  surgery: { ben: [["Surgeon-led","GMC-registered plastic surgeons only."],["Safe setting","CQC-registered hospital theatres."],["Full aftercare","Garments, follow-ups and a direct line."],["Honest advice","A cooling-off period before any surgery."]],
    ideal: ["Fat or skin that non-surgical treatments cannot address","Adults at a stable weight, in good health","Patients ready for a recovery period"],
    time: [["Consultation","Assessment with your surgeon; cooling-off period"],["Week 1","Procedure and first review"],["Months 3–6","Swelling settles and the final contour appears"]],
    faq: [["How long is recovery?","Most people return to desk work in 1–2 weeks; exercise after 4–6 weeks."],["Will there be scars?","Incisions are small and placed discreetly; your surgeon will show you where."],["Can I combine procedures?","Sometimes — your surgeon will advise what is safe for you."]] },
  hair: { ben: [["Regenerative","Supports your own follicles."],["No downtime","Back to normal the same day."],["Doctor-led","Assessment of the cause first."],["Programme-based","Courses designed for density over time."]],
    ideal: ["Early thinning in women and men","Hair shedding after stress or illness","A weak or irritated scalp"],
    time: [["Session 1","Scalp assessment and first treatment"],["Months 2–3","Shedding slows"],["Months 4–6","Improved density and strength"]],
    faq: [["Who is it for?","Early to moderate thinning responds best."],["Is it painful?","Numbing makes it comfortable."],["How long until I see change?","Usually 3–6 months."]] },
  consult: { ben: [["Full assessment","Medical history, goals and examination."],["InBody analysis","Fat, muscle and water, segment by segment."],["Written plan","Clear treatments and one clear price."],["No pressure","Honest advice, even if that means no treatment."]],
    ideal: ["Anyone unsure where to start","Planning a combined programme","Considering surgery"],
    time: [["45 minutes","Consultation and analysis"],["Same day","Your written plan and price"],["Your choice","Book when you are ready"]],
    faq: [["Is the consultation fee redeemable?","Your clinician will confirm current terms when you book."],["Who will I see?","A doctor, nurse prescriber or surgeon, depending on your goals."],["Can I bring someone?","Of course."]] }
},
fr: {
  face: { ben: [["Résultat naturel","Des doses mesurées : vous restez vous-même."],["Rapide","La plupart des soins durent moins d’une heure."],["Peu d’éviction","Reprise le jour même."],["Suivi","Un contrôle pour vérifier le résultat."]],
    ideal: ["Rides d’expression, perte de volume ou asymétrie","Adultes en bonne santé, hors grossesse et allaitement","Envie d’un affinement subtil et médical"],
    time: [["Jour 1","Soin ; les petites marques disparaissent en quelques heures"],["Semaine 2","Contrôle et ajustement"],["Mois 3+","Résultat stabilisé ; plan d’entretien"]],
    faq: [["Vais-je avoir l’air différente ?","Plus reposée, pas changée. Nous commençons toujours avec prudence."],["Est-ce douloureux ?","Aiguilles très fines et crème anesthésiante."],["Combien de temps cela dure-t-il ?","De 3–4 mois (antirides) à 12–24 mois pour certains produits."]] },
  skin: { ben: [["Éclat visible","Peau plus lisse et lumineuse dès la première séance."],["Qualité médicale","Appareils et peelings de dermatologie."],["Sur mesure","Chaque plan selon votre peau."],["Durable","Des programmes qui progressent sur des mois."]],
    ideal: ["Teint terne, taches, cicatrices ou pores dilatés","Ridules et perte de fermeté","Peaux à tendance acnéique ou sensibles (après bilan)"],
    time: [["Séance 1","Analyse de peau et premier soin"],["Semaines 2–6","Le programme continue ; texture et teint s’améliorent"],["Mois 3","Pic du renouvellement ; plan d’entretien"]],
    faq: [["Adapté aux peaux foncées ?","Souvent oui ; réglages et produits adaptés à votre phototype."],["Quand voit-on le résultat ?","Éclat immédiat ; collagène en 6 à 12 semaines."],["Maquillage après ?","Généralement après 24 heures."]] },
  body: { ben: [["Sans chirurgie","Ni anesthésie ni incision."],["Mesuré","Analyse InBody avant et pendant."],["Confortable","Lisez ou travaillez pendant la séance."],["Combinable","Graisse, peau et muscle dans un même programme."]],
    ideal: ["Zones rebelles malgré sport et alimentation","Adultes proches de leur poids idéal","Peau relâchée, cellulite ou manque de tonicité"],
    time: [["Semaine 1","Consultation, InBody et première séance"],["Semaines 4–8","Changement visible"],["Semaine 12","Résultat final et nouvelle mesure"]],
    faq: [["Est-ce pour perdre du poids ?","Non — cela remodèle des zones précises."],["Combien de séances ?","Selon votre analyse InBody."],["La graisse part-elle définitivement ?","Les cellules traitées sont éliminées ; un mode de vie stable préserve le résultat."]] },
  laser: { ben: [["Réduction durable","Moins de poils, plus fins."],["Rapide","Petites zones en 15 minutes."],["Femmes & hommes","Visage, corps et corps entier."],["Réglages sûrs","Test et réglages selon votre peau."]],
    ideal: ["Poils indésirables visage ou corps","Poils incarnés et irritations","La plupart des phototypes (après test)"],
    time: [["Test","48 h avant la première séance"],["Séances 1–3","Les poils tombent et repoussent moins"],["Séances 6–8","Réduction durable"]],
    faq: [["Est-ce douloureux ?","Une sensation d’élastique, refroidie par l’appareil."],["Intervalle ?","4–6 semaines visage, 6–8 semaines corps."],["Puis-je bronzer ?","Évitez le soleil deux semaines avant et après."]] },
  surgery: { ben: [["Par des chirurgiens","Chirurgiens plasticiens inscrits au GMC."],["Cadre sûr","Blocs d’hôpitaux enregistrés CQC."],["Suivi complet","Vêtements, contrôles et ligne directe."],["Conseil honnête","Délai de réflexion avant toute chirurgie."]],
    ideal: ["Graisse ou peau hors de portée des soins non chirurgicaux","Adultes au poids stable et en bonne santé","Patients prêts pour une convalescence"],
    time: [["Consultation","Bilan avec le chirurgien ; délai de réflexion"],["Semaine 1","Intervention et premier contrôle"],["Mois 3–6","L’œdème se résorbe, le contour final apparaît"]],
    faq: [["Durée de convalescence ?","Travail de bureau après 1–2 semaines ; sport après 4–6 semaines."],["Y aura-t-il des cicatrices ?","Petites et discrètes ; le chirurgien vous les montre."],["Combiner des interventions ?","Parfois — selon l’avis du chirurgien."]] },
  hair: { ben: [["Régénérant","Soutient vos propres follicules."],["Sans éviction","Retour à la normale le jour même."],["Médical","On identifie d’abord la cause."],["En programme","Des cures pour la densité."]],
    ideal: ["Chute débutante chez femmes et hommes","Chute après stress ou maladie","Cuir chevelu fragile ou irrité"],
    time: [["Séance 1","Bilan et premier soin"],["Mois 2–3","La chute ralentit"],["Mois 4–6","Densité et force améliorées"]],
    faq: [["Pour qui ?","Chute débutante à modérée."],["Douloureux ?","Une anesthésie locale rend le soin confortable."],["Résultats ?","Généralement en 3 à 6 mois."]] },
  consult: { ben: [["Bilan complet","Antécédents, objectifs et examen."],["Analyse InBody","Graisse, muscle et eau par segment."],["Plan écrit","Soins clairs et un prix clair."],["Sans pression","Un conseil honnête."]],
    ideal: ["Vous ne savez pas par où commencer","Vous préparez un programme combiné","Vous envisagez une chirurgie"],
    time: [["45 minutes","Consultation et analyse"],["Le jour même","Votre plan écrit et son prix"],["À votre rythme","Réservez quand vous êtes prête"]],
    faq: [["Le prix est-il déductible ?","Les conditions vous sont confirmées à la réservation."],["Qui vais-je voir ?","Médecin, infirmière prescriptrice ou chirurgien."],["Puis-je venir accompagnée ?","Bien sûr."]] }
},
de: {
  face: { ben: [["Natürlich","Kleine, gemessene Dosen – Sie bleiben Sie selbst."],["Schnell","Meist unter einer Stunde."],["Kaum Ausfallzeit","Am selben Tag wieder alltagsfähig."],["Kontrolle","Wir prüfen Ihr Ergebnis nach."]],
    ideal: ["Mimikfalten, Volumenverlust oder Asymmetrie","Gesunde Erwachsene, nicht schwanger oder stillend","Wer dezente, ärztliche Verfeinerung möchte"],
    time: [["Tag 1","Behandlung; kleine Spuren verschwinden in Stunden"],["Woche 2","Kontrolle und Feinkorrektur"],["Ab Monat 3","Ergebnis gefestigt; Auffrischung planen"]],
    faq: [["Sehe ich anders aus?","Frischer, nicht verändert. Wir beginnen immer zurückhaltend."],["Tut es weh?","Feinste Nadeln und Betäubungscreme."],["Wie lange hält es?","3–4 Monate (Falten) bis 12–24 Monate bei manchen Fillern."]] },
  skin: { ben: [["Sichtbarer Glow","Glattere, hellere Haut ab der ersten Sitzung."],["Medizinisch","Geräte und Peelings aus der Dermatologie."],["Individuell","Jeder Plan passend zu Ihrer Haut."],["Langfristig","Programme, die über Monate wirken."]],
    ideal: ["Fahle Haut, Pigmente, Narben oder Poren","Feine Linien und nachlassende Festigkeit","Akneneigung oder sensible Haut (nach Analyse)"],
    time: [["Sitzung 1","Hautanalyse und erste Behandlung"],["Wochen 2–6","Textur und Teint verbessern sich"],["Monat 3","Kollagenerneuerung auf dem Höhepunkt"]],
    faq: [["Für dunklere Haut geeignet?","Oft ja; Einstellungen und Produkte passend zum Hauttyp."],["Wann sehe ich Ergebnisse?","Glow sofort; Kollagen nach 6–12 Wochen."],["Make-up danach?","Meist nach 24 Stunden."]] },
  body: { ben: [["Ohne OP","Keine Narkose, keine Schnitte."],["Gemessen","InBody-Analyse vor und während des Plans."],["Bequem","Lesen oder arbeiten während der Sitzung."],["Kombinierbar","Fett, Haut und Muskeln in einem Programm."]],
    ideal: ["Hartnäckige Zonen trotz Sport und Ernährung","Erwachsene nahe dem Wunschgewicht","Schlaffe Haut, Cellulite oder fehlender Tonus"],
    time: [["Woche 1","Beratung, InBody und erste Sitzung"],["Wochen 4–8","Sichtbare Veränderung"],["Woche 12","Endergebnis und neue Messung"]],
    faq: [["Ist das eine Abnehmbehandlung?","Nein – es formt gezielte Zonen."],["Wie viele Sitzungen?","Nach Ihrer InBody-Analyse."],["Ist das Fett dauerhaft weg?","Behandelte Zellen werden abgebaut; ein stabiler Lebensstil hält das Ergebnis."]] },
  laser: { ben: [["Dauerhafte Reduktion","Weniger, feinere Haare."],["Schnell","Kleine Zonen in 15 Minuten."],["Frauen & Männer","Gesicht, Körper, ganzer Körper."],["Sichere Einstellungen","Testpunkt und Einstellungen nach Hauttyp."]],
    ideal: ["Unerwünschte Haare an Gesicht oder Körper","Eingewachsene Haare und Rasurreizungen","Die meisten Haut- und Haartypen (nach Test)"],
    time: [["Testpunkt","48 Stunden vor der ersten Sitzung"],["Sitzungen 1–3","Haare fallen aus, wachsen langsamer"],["Sitzungen 6–8","Dauerhafte Reduktion"]],
    faq: [["Tut es weh?","Ein kurzes Schnipsen, gekühlt vom Gerät."],["Abstand?","4–6 Wochen Gesicht, 6–8 Wochen Körper."],["Darf ich bräunen?","Zwei Wochen vor und nach jeder Sitzung keine Sonne."]] },
  surgery: { ben: [["Chirurgisch geleitet","Nur beim GMC registrierte plastische Chirurgen."],["Sicherer Rahmen","CQC-registrierte Klinik-OPs."],["Volle Nachsorge","Kompression, Kontrollen und direkte Leitung."],["Ehrliche Beratung","Bedenkzeit vor jeder OP."]],
    ideal: ["Fett oder Haut, das nicht-chirurgisch nicht lösbar ist","Gesunde Erwachsene mit stabilem Gewicht","Patienten, die eine Erholungszeit einplanen"],
    time: [["Beratung","Untersuchung beim Chirurgen; Bedenkzeit"],["Woche 1","Eingriff und erste Kontrolle"],["Monate 3–6","Schwellung geht zurück, Endkontur zeigt sich"]],
    faq: [["Wie lange dauert die Erholung?","Büroarbeit nach 1–2 Wochen; Sport nach 4–6 Wochen."],["Gibt es Narben?","Klein und unauffällig platziert."],["Eingriffe kombinieren?","Manchmal – nach Rat des Chirurgen."]] },
  hair: { ben: [["Regenerativ","Stärkt Ihre eigenen Follikel."],["Keine Ausfallzeit","Am selben Tag normal weiter."],["Ärztlich","Zuerst die Ursache klären."],["Als Programm","Kuren für mehr Dichte."]],
    ideal: ["Beginnender Haarausfall bei Frauen und Männern","Ausfall nach Stress oder Krankheit","Schwache oder gereizte Kopfhaut"],
    time: [["Sitzung 1","Kopfhautanalyse und erste Behandlung"],["Monate 2–3","Ausfall lässt nach"],["Monate 4–6","Mehr Dichte und Kraft"]],
    faq: [["Für wen?","Beginnender bis mäßiger Haarausfall."],["Schmerzhaft?","Betäubung macht es angenehm."],["Wann sehe ich etwas?","Meist nach 3–6 Monaten."]] },
  consult: { ben: [["Volle Analyse","Vorgeschichte, Ziele und Untersuchung."],["InBody-Analyse","Fett, Muskeln und Wasser pro Segment."],["Schriftlicher Plan","Klare Behandlungen, ein klarer Preis."],["Kein Druck","Ehrliche Beratung."]],
    ideal: ["Sie wissen nicht, wo Sie anfangen sollen","Sie planen ein kombiniertes Programm","Sie denken über eine OP nach"],
    time: [["45 Minuten","Beratung und Analyse"],["Am selben Tag","Ihr schriftlicher Plan mit Preis"],["Ihr Tempo","Buchen, wenn Sie bereit sind"]],
    faq: [["Wird die Gebühr angerechnet?","Die aktuellen Bedingungen bestätigen wir bei der Buchung."],["Wen sehe ich?","Arzt, verschreibende Pflegekraft oder Chirurg."],["Darf ich jemanden mitbringen?","Natürlich."]] }
}};

const UI = {
  en: { sv_book: "Book this treatment", sv_how: "How it works", sv_ben: "Why patients choose it", sv_ideal: "Ideal for", sv_time: "What to expect", sv_faq: "Questions about this treatment", sv_rel: "Related treatments", sv_res: "Results", sv_full: "Full details", sv_glance: "At a glance", sv_price: "Price from", sv_min: "Minutes", sv_ses: "Sessions", sv_down: "Downtime", sv_back: "All treatments", sv_after: "Aftercare", sv_cta: "Ready when you are", sv_cta_d: "Book a consultation and we will build your plan, with one clear price before you start.",
        n2: "Treatments, injectables to surgery", n5: "Areas of the face and body we treat", n6: "Steps from consultation to result", n7: "Languages: English, French, German", n8: "Currencies: pounds and euros" },
  fr: { sv_book: "Réserver ce soin", sv_how: "Comment ça marche", sv_ben: "Pourquoi nos patientes le choisissent", sv_ideal: "Idéal pour", sv_time: "À quoi s’attendre", sv_faq: "Questions sur ce soin", sv_rel: "Soins associés", sv_res: "Résultats", sv_full: "Voir le détail", sv_glance: "En bref", sv_price: "Prix dès", sv_min: "Minutes", sv_ses: "Séances", sv_down: "Éviction", sv_back: "Tous les soins", sv_after: "Après le soin", sv_cta: "Quand vous voulez", sv_cta_d: "Réservez une consultation : nous établissons votre plan avec un prix clair avant de commencer.",
        n2: "Soins, des injections à la chirurgie", n5: "Zones du visage et du corps traitées", n6: "Étapes de la consultation au résultat", n7: "Langues : anglais, français, allemand", n8: "Devises : livre et euro" },
  de: { sv_book: "Diese Behandlung buchen", sv_how: "So funktioniert es", sv_ben: "Warum Patienten sie wählen", sv_ideal: "Ideal für", sv_time: "Was Sie erwartet", sv_faq: "Fragen zu dieser Behandlung", sv_rel: "Ähnliche Behandlungen", sv_res: "Ergebnisse", sv_full: "Alle Details", sv_glance: "Auf einen Blick", sv_price: "Preis ab", sv_min: "Minuten", sv_ses: "Sitzungen", sv_down: "Ausfallzeit", sv_back: "Alle Behandlungen", sv_after: "Nachsorge", sv_cta: "Wann immer Sie bereit sind", sv_cta_d: "Buchen Sie eine Beratung – wir erstellen Ihren Plan mit einem klaren Preis.",
        n2: "Behandlungen, von Injektionen bis OP", n5: "Behandelte Zonen an Gesicht und Körper", n6: "Schritte von der Beratung zum Ergebnis", n7: "Sprachen: Englisch, Französisch, Deutsch", n8: "Währungen: Pfund und Euro" }
};
for (const l in UI) Object.assign(T[l], UI[l]);
})();
