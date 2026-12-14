{
  const C = window.REBODY, T = window.I18N;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = { get(k, d) { try { return localStorage.getItem("rb3_" + k) || d; } catch (e) { return d; } },
                  set(k, v) { try { localStorage.setItem("rb3_" + k, v); } catch (e) {} } };
  let lang = store.get("lang", C.defaultLang), cur = store.get("cur", C.defaultCurrency);
  if (!T[lang]) lang = "en"; if (!C.currencies[cur]) cur = "GBP";
  let area = "face", resF = "all", offCat = "face", months = C.instalments[1];
  const plan = new Map(); const shop = new Map();
  /* read-only cart view for pdp-x.js cross-sell (no behaviour change) */
  window.RBCart = { has: k => shop.has(k), keys: () => [...shop.keys()], planKeys: () => [...plan.keys()] };
  const trRaw = k => (T[lang] && T[lang][k]) || T.en[k] || k;
  const tr = k => { const v = trRaw(k); return lang === "ar" && typeof v === "string" ? v.replace(/(\d[\d.,]*\s*[–\-]\s*\d[\d.,]*)/g, "\u2066$1\u2069") : v; };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const tById = id => C.treatments.find(t => t.id === id);
  const money = (n, frac) => { let v = money0(n, frac); if (n !== 0) { const sp = String.fromCharCode(160), k = v.lastIndexOf(sp), sg = v.slice(k + 1); if (k > 0 && (sg === String.fromCharCode(0x20C1) || sg === String.fromCharCode(0x20C3))) v = sg + sp + v.slice(0, k); } return document.documentElement.dir === "rtl" && n !== 0 ? "\u2066" + v + "\u2069" : v; };
  const money0 = (n, frac) => n === 0 ? tr("free") : cur === "AED" ? new Intl.NumberFormat("en-GB", { maximumFractionDigits: frac ? 2 : 0, minimumFractionDigits: frac ? 2 : 0 }).format(n) + "\u00a0\u20C3" : cur === "SAR" ? new Intl.NumberFormat("en-GB", { maximumFractionDigits: frac ? 2 : 0, minimumFractionDigits: frac ? 2 : 0 }).format(n) + "\u00a0\u20C1" : new Intl.NumberFormat(C.currencies[cur].locale, { style: "currency", currency: cur, maximumFractionDigits: frac ? 2 : 0, minimumFractionDigits: frac ? 2 : 0 }).format(n);
  const AREAS = ["face", "lips", "skin", "teeth", "hair", "abdomen", "flanks", "thighs", "arms", "buttocks", "intimate"];
  const CATIMG = { face: "skin", skin: "ritual", body: "hero" };
  const imgOf = t => t && CATIMG[t.cat];
  const ICO = {
    face: '<path d="M17 3l4 4M15.5 4.5l4 4-9.5 9.5-4-4zM6 14l-3 3 4 4 3-3M2.5 21.5l2-2M12 8l4 4"/>',
    skin: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M19.5 2.5v4M17.5 4.5h4M9 15a3 3 0 0 0 3 3"/>',
    body: '<circle cx="12" cy="4" r="2"/><path d="M8 8h8l-1.6 6 1.6 8M8 8l1.6 6L8 22M9.6 14h4.8"/>',
    laser: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    hair: '<path d="M6 21c0-6 2-9 2-14M12 21c0-7 1-11 3-15M18 21c0-5-1-8-3-12M4 9c3-4 9-6 16-3"/>',
    surgery: '<path d="M3 21l9.5-9.5M12.5 11.5 20 4l1 1-6 8.5-2.5-2z"/><path d="M7 17l-1-1"/>',
    dental: '<path d="M7 3c-2.5 0-4 2-4 4.5 0 3 1.5 4.5 2 8 .4 3 1 5.5 2.5 5.5S9.5 17 12 17s3 4 4.5 4 2.1-2.5 2.5-5.5c.5-3.5 2-5 2-8C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3z"/>',
    intimate: '<path d="M12 21c-4-2-7-5.5-7-9.5C5 8 8 5 12 3c4 2 7 5 7 8.5 0 4-3 7.5-7 9.5z"/><path d="M12 21V9"/>',
    weight: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8.5 10a3.5 3.5 0 0 1 7 0M12 10l1.5-2"/>',
    consult: '<path d="M6 3v6a5 5 0 0 0 10 0V3M11 14v3a4 4 0 0 0 8 0v-2"/><circle cx="19" cy="13" r="2"/>'
  };
  const ico = (c, cls = "ico") => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${cls === "bigico" ? 0.6 : 1.5}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[c] || ICO.consult}</svg>`;
  const M = window.RB_MEDIA || { img: {}, video: {}, treat: {}, detail: {}, cats: {}, pk: {}, vids: {}, credits: [] };
  // pic(key) → responsive licensed image; pic(null, icon) → honest icon slot (no unrelated photo)
  const S = window.RB_STOCK || { img: {}, treat: {}, cats: {}, pk: {}, dev: {}, art: {}, prom: {} };
  const stockImg = k => { const s = S.img[k]; return s && { s800: s.s, s1600: s.s, w8: s.w, h8: s.h, w16: s.w, pos: "50% 50%", fit: "cover", en: s.en, ar: s.ar }; };
  const tImg = id => M.treat[id] || S.treat[id], cImg = c => M.cats[c] || S.cats[c], pImg = p => M.pk[p] || S.pk[p];
  const pic = (key, iconCat, cls = "gc-img", sizes = "(max-width: 600px) 90vw, 360px") => { const m = key && (M.img[key] || stockImg(key));
    if (!m) return iconCat ? `<div class="${cls} ph" role="img" aria-label="${esc(tr("ph_soon"))}">${ico(iconCat, "phico")}<small>${esc(tr("ph_soon"))}</small></div>` : "";
    return `<div class="${cls}"><img src="${m.s800}" srcset="${m.s800 === m.s1600 ? `${m.s800} ${m.w8}w` : `${m.s800} ${m.w8}w, ${m.s1600} ${m.w16}w`}" sizes="${sizes}" width="${m.w8}" height="${m.h8}" alt="${esc(m.en + " | " + m.ar)}" loading="lazy" decoding="async" style="object-position:${m.pos};object-fit:${m.fit}"><span class="illus">${esc(tr("illus"))}</span></div>`; };
  const vid = (key, cls = "vcard") => { const v = key && M.video[key]; if (!v) return "";
    return `<figure class="${cls}"><div class="vwrap" style="aspect-ratio:${v.w}/${v.h}"><video controls playsinline preload="none" poster="${v.poster}" width="${v.w}" height="${v.h}" aria-label="${esc(v.en + " | " + v.ar)}"><source src="${v.src}" type="video/mp4"></video></div><figcaption><b>${esc(tr(v.cap))}</b><small>${esc(tr("illus_v"))}</small></figcaption></figure>`; };
  const PERSON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>';
  const setSeg = (seg, attr, v) => { $$("button", seg).forEach(b => b.setAttribute("aria-pressed", String(b.dataset[attr] === v)));
    const L = { en: "EN", fr: "FR", de: "DE", ar: "ع" }, Cs = { GBP: "£", EUR: "€", SAR: "\u20C1", AED: "\u20C3" }, F = { GB: "🇬🇧", SA: "🇸🇦", AE: "🇦🇪" };
    if (attr === "cty" && $("#ddCtyV")) { $("#ddCtyV").textContent = F[v] || "🇬🇧"; if ($("#ctyNote")) $("#ctyNote").textContent = tr("cty_n_" + v); }
    if (attr === "lang" && $("#ddLangV")) $("#ddLangV").textContent = L[v] || v;
    if (attr === "cur" && $("#ddCurV")) $("#ddCurV").textContent = Cs[v] || v;
  };
  document.addEventListener("click", e => $$(".dd[open]").forEach(d => { if (!d.contains(e.target) || e.target === d) d.removeAttribute("open"); }));

  /* ---------- static text ---------- */
  function renderStatic() { { const c = store.get("cty", cur === "SAR" ? "SA" : cur === "AED" ? "AE" : "GB"); if ($("#ctyNote")) $("#ctyNote").textContent = tr("cty_n_" + c); }
    document.documentElement.lang = lang; document.documentElement.dataset.cur = cur; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    $$("[data-i]").forEach(el => el.textContent = tr(el.dataset.i)); $$(".illus").forEach(x => x.textContent = tr(x.closest("video, .vcard, .vin") ? "illus_v" : "illus"));
    const c = Object.assign({}, C.clinic); const DK = { "Mon–Fri": "hd_wk", "Saturday": "hd_sat", "Sunday": "hd_sun", "Closed": "hd_closed" }; const tk = v => DK[v] && T[lang] && T[lang][DK[v]] ? T[lang][DK[v]] : v;
    c.hours = (C.clinic.hours || []).map(([d, h]) => [tk(d), tk(h)]); if (T[lang] && T[lang].addr) c.address = T[lang].addr;
    $("#uPhone").textContent = c.phone; $("#uMail").textContent = c.email;
    $("#fPhone").textContent = c.phone; $("#fMail").textContent = c.email; $("#fAddr").textContent = c.address; $("#cAddr").textContent = c.address;
    $("#fCo").textContent = c.company; $("#yr").textContent = new Date().getFullYear();
    $("#hrs").innerHTML = c.hours.map(([d, h]) => `<tr><td>${esc(d)}</td><td>${esc(h)}</td></tr>`).join("");
    const li = C.treatments.map(t => `<li><a href="#prices" data-detail="${t.id}">${esc(tr("t_" + t.id))}</a></li>`).join("");
    $("#megaBody").innerHTML = C.categories.map(c => `<li class="grp">${esc(tr("c_" + c.id))}</li>` + C.treatments.filter(t => t.cat === c.id).map(t => `<li><a href="#t-${t.id}">${esc(tr("t_" + t.id))}</a></li>`).join("")).join("");
    if ($("#mnCats")) $("#mnCats").innerHTML = C.categories.filter(c => c.id !== "consult").map(c => `<a class="mn-cat" href="#prices" data-cat="${c.id}">${pic(cImg(c.id) || tImg((C.treatments.find(t => t.cat === c.id && tImg(t.id)) || {}).id), c.id, "mn-img", "160px")}<span>${esc(tr("c_" + c.id))}<small>${C.treatments.filter(t => t.cat === c.id).length} ${esc(tr("n_treat"))}</small></span></a>`).join("");
    if ($("#ftHours")) $("#ftHours").innerHTML = c.hours.map(([d, h]) => `<li><span>${esc(d)}</span><b>${esc(h)}</b></li>`).join("");
    $("#ftTreat").innerHTML = C.categories.map(c => `<li><a href="#prices" data-cat="${c.id}">${esc(tr("c_" + c.id))}</a></li>`).join("");
    $("#cats").innerHTML = C.categories.map((k, n) => { const l = C.treatments.filter(t => t.cat === k.id);
      return `<a class="gcard ccard" href="#prices" data-cat="${k.id}">${pic(cImg(k.id), k.id)}
      <div class="gc-top"><span class="ico-w">${ico(k.id)}</span></div>
      <h3><span class="gc-no">${String(n + 1).padStart(2, "0")}</span><span class="gc-dash">-</span>${esc(tr("c_" + k.id))}</h3><span class="gc-cnt">${(c => lang === "ar" ? (c === 1 ? "خدمة واحدة" : c === 2 ? "خدمتان" : c <= 10 ? c + " خدمات" : c + " خدمة") : c + " " + esc(tr("n_treat")))(l.length)}</span><span class="rule"></span>
      <ul>${l.slice(0, 6).map(t => `<li>${esc(tr("t_" + t.id))}</li>`).join("")}</ul>
      <span class="btn btn-coral sm gc-cta">${esc(tr("explore"))} ↗</span><span class="bigglass" aria-hidden="true">${ico(k.id, "bigico")}</span></a>`; }).join("");
    $("#catAll").textContent = String(C.categories.length).padStart(2, "0");
    $("#catDots").innerHTML = C.categories.map((c, i) => `<i class="${i ? "" : "on"}"></i>`).join("");
    $("#faq").innerHTML = [1, 2, 3, 7, 4, 5, 6, 8].map(i => `<details${i === 1 ? " open" : ""}><summary>${esc(tr("q" + i))}<i>+</i></summary><p>${esc(tr("a" + i))}</p></details>`).join("");
    const mk = ["c_face", "hx_f2", "c_skin", "c_body", "fx_surg", "c_surgery", "c_laser", "c_hair", "c_dental", "c_weight"].map(k => `<span>${esc(tr(k))}</span><i>✦</i>`).join("");
    $("#marq").innerHTML = mk + mk;
    if ($("#reel1")) { const ks = [...Object.keys(M.img || {}), ...Object.keys(S.img || {})].filter(k => !/^V/.test(k));
      const half = Math.ceil(ks.length / 2), row = a => { const h = a.map(k => `<div class="rt">${pic(k, "face", "gc-img", "240px")}</div>`).join(""); return h + h; };
      $("#reel1").innerHTML = row(ks.slice(0, half)); $("#reel2").innerHTML = row(ks.slice(half)); }
    $$(".prom > div").forEach((el, i) => { if (!el.querySelector(".gc-img")) el.insertAdjacentHTML("afterbegin", pic(S.prom[i], "consult")); });
    if ($("#vids")) $("#vids").innerHTML = ["V02", "V03", "V01"].map(k => vid(k)).join("");
    if ($("#credits")) $("#credits").innerHTML = M.credits.map(([id, who, src]) => `<li><b>${id}</b> ${esc(who)} · ${esc(src)}</li>`).join("") + `<li><b>+${Object.keys(S.img).length}</b> Unsplash · Unsplash License</li>`;
    { const ns = C.categories.filter(c => c.id !== "consult").length; if ($("#nSpec")) $("#nSpec").textContent = ns; if ($("#nSpec2")) { $("#nSpec2").dataset.to = ns; $("#nSpec2").textContent = ns; } } fitHero(); if ($("#nTreat")) { $("#nTreat").dataset.to = C.treatments.length; $("#nTreat").textContent = C.treatments.length; }
    const DV = window.RB_DEV ? window.RB_DEV.groups.map(g => window.RB_DEV.list.find(d => d.g === g)).filter(Boolean) : [];
    const ON = DV.map(d => d.name), dvL = l => (l && (l[lang] || l.en)) || "";
    if ($("#olist")) $("#olist").innerHTML = DV.map((d, i) => `<li data-o="${i}"><a href="#dv-${d.id}">${pic(S.dev[d.id], d.ico, "ol-img", "96px")}<span class="ol-tx"><b>${esc(d.name)}</b><span>${esc(d.tech)} · ${esc(dvL(d.areas))}</span></span><em class="ol-mk">${esc(d.maker)}</em></a></li>`).join("");
    if ($(".orbit .core")) $(".orbit .core").innerHTML = DV.map((d, i) => `<div class="cv" data-o="${i}">${pic(S.dev[d.id], d.ico, "cv-img", "300px")}<span><small>${esc(d.maker)}</small><b>${esc(d.name)}</b></span></div>`).join("");
    if ($("#nodes")) { $("#nodes").innerHTML = ON.map((n, i) => { const ang = -90 + i * 360 / ON.length, x = 50 + 42 * Math.cos(ang * Math.PI / 180), y = 50 + 42 * Math.sin(ang * Math.PI / 180);
      return `<span class="node" data-o="${i}" style="left:${x}%;top:${y}%">${esc(n)}</span>`; }).join("");
      $(".orbit .spokes").innerHTML = ON.map((n, i) => { const ang = (-90 + i * 360 / ON.length) * Math.PI / 180; return `<line x1="250" y1="250" x2="${250 + 210 * Math.cos(ang)}" y2="${250 + 210 * Math.sin(ang)}"/>`; }).join("");
      const setO = i => { $$(".node, #olist li, .orbit .cv").forEach(el => el.classList.toggle("on", el.dataset.o == i)); };
      $$("#olist li, .node").forEach(el => el.onmouseenter = () => { clearInterval(renderStatic.ot); setO(el.dataset.o); });
      let oi = 0; setO(0); clearInterval(renderStatic.ot); renderStatic.ot = setInterval(() => { const ob = $(".orbit"); if (ob && !ob.getClientRects().length) return; setO(oi = (oi + 1) % ON.length); }, 2600); } /* V18e: orbit rotates only while shown */
    if (0) $("#x").innerHTML = [["r_md", "r_md_d"], ["r_nurse", "r_nurse_d"], ["r_coord", "r_coord_d"]].map(([a, b], i) =>
      `<div class="member"><div class="ph">${PERSON}</div><div class="tx"><h3>${esc(tr(a))}</h3><p>${esc(tr(b))}</p><small>${esc(tr("team_soon"))}</small>${i < 2 ? `<small class="reg">${esc(tr("reg_no"))}</small>` : ""}</div></div>`).join("");
    const covers = ["hero", null, "skin"], mins = [5, 4, 6];
    $("#arts").innerHTML = [1, 2, 3].map(i => `<a class="gcard acard" href="#expert" data-art="${i}">${pic(S.art[i], "consult")}
      <div class="gc-top"><span class="lab"><i></i>${String(i).padStart(2, "0")} · ${mins[i - 1]} ${esc(tr("min_read"))}</span></div>
      <h3>${esc(tr("e" + i + "t"))}</h3><span class="rule"></span><p>${esc(tr("e" + i + "d"))}</p><span class="btn btn-line sm gc-cta">${esc(tr("read"))} ↗</span></a>`).join("");
    $$("#arts [data-art]").forEach(a => a.setAttribute("href", "#a-" + a.dataset.art));
    $("#guarantee").hidden = !C.guarantee;
    bindDetails(); bindCats();
  }
  function bindCats() { $$("[data-cat]").forEach(el => el.onclick = e => { e.preventDefault(); offCat = el.dataset.cat; go("prices", "treatments"); renderMoney(); }); }

  function fitHero() { const h = $(".hx-t"); if (!h) return; h.style.fontSize = "";
    requestAnimationFrame(() => { const sp = $$(":scope > span", h); if (!sp.length) return;
      const max = Math.min(h.clientWidth, h.parentNode.clientWidth) - 8, fs = parseFloat(getComputedStyle(h).fontSize);
      const width = el => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().width; };
      const need = Math.max(...sp.map(width)) * 1.04;   // small allowance for outline strokes and serif overhang
      if (need > max) h.style.fontSize = (fs * max / need) + "px"; }); }
  function fitText(root = document) { $$(".sv-t, .h2, .phero h1, .gcard h3", root).forEach(el => { if (!el.offsetWidth) return; el.style.removeProperty("font-size");
      let fs = parseFloat(getComputedStyle(el).fontSize), i = 0; while (el.scrollWidth > el.clientWidth + 1 && i++ < 40) { fs *= .95; el.style.setProperty("font-size", fs + "px", "important"); } }); }
  window.RBFit = fitText;
  /* About page motion: staggered reveal + count-up */
  const abtMotion = () => { const root = $("#aboutSec"); if (!root || root.dataset.mo) return; root.dataset.mo = 1;
    const els = $$(".abt-head, .abt-pr2 li, .abt-nums > div, .abt-steps li, .abt-vals .gcard, .abt-fam > a, .abt-lead, .abt-lic > div, .abt-cta2, .abt-col", root);
    els.forEach(e => { e.classList.add("arv"); const sib = [...e.parentElement.children].indexOf(e); e.style.setProperty("--d", (sib % 6) * 90 + "ms"); });
    const io = new IntersectionObserver(es => es.forEach(x => { if (!x.isIntersecting) return; const e = x.target; e.classList.add("in"); io.unobserve(e);
      const b = e.matches(".abt-nums > div") && $("b", e); if (b) { const to = +b.textContent || 0, t0 = performance.now(); const f = t => { const k = Math.min(1, (t - t0) / 1100); b.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); } }), { threshold: .15, rootMargin: "0px 0px -6% 0px" });
    els.forEach(e => io.observe(e)); };
  addEventListener("hashchange", () => setTimeout(abtMotion, 60)); addEventListener("load", () => setTimeout(abtMotion, 60));
  /* horizontal rows glide left/right as the page scrolls (touch & drag still work) */
  { let ticking = 0, hold = 0; let rc = null, rcT = 0; const rows = () => { if (rc && Date.now() - rcT < 1500) return rc; rcT = Date.now();
      rc = [...document.querySelectorAll("main *")].filter(e => e.clientHeight > 160 && e.scrollWidth > e.clientWidth + 40 && /(auto|scroll)/.test(getComputedStyle(e).overflowX) && e.offsetParent && !e.closest(".pp-nav,.svtabs,.sv-tabs,.modal,.drawer,.ppx,.bodymap,#catsWrap,#pxGrid,#xGrid,.rb-stories") && (k => k.length > 1 && Math.abs(k[0].getBoundingClientRect().top - k[1].getBoundingClientRect().top) < 8)([...e.children].filter(c => c.offsetParent))); return rc; };
    addEventListener("hashchange", () => { rc = null; });
    addEventListener("pointerdown", e => { if (rc && rc.some(r => r.contains(e.target))) hold = Date.now(); }, true);
    addEventListener("touchstart", e => { if (rc && rc.some(r => r.contains(e.target))) hold = Date.now(); }, { passive: true, capture: true });
    const run = () => { ticking = 0; if (Date.now() - hold < 2500) return; const vh = innerHeight, rtl = document.documentElement.dir === "rtl";
      rows().forEach(el => { const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
        const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height) * 1.25 - .12)), max = el.scrollWidth - el.clientWidth;
        el.scrollLeft = (getComputedStyle(el).direction === "rtl" ? -1 : 1) * p * max; }); };
    addEventListener("scroll", () => { if (!ticking) { ticking = 1; requestAnimationFrame(run); } }, { passive: true }); }
  /* phones: every vertical stack of 3+ cards becomes one sideways row that glides with the page scroll */
  { const SKIP = ".ppx,.modal,.drawer,form,.crow,.cart-items,.pdp-tabs,.pdp-info,.pdp-faq,.faq,details,.ck,.cs,.mnav,.mega,footer,.app-home,.sv-panes .sv-pane .faq,#resGrid,#offers,#catsWrap,.hscroll,.chips,.ac-split,.bk,.pp-nav,.dd-m,.ah-q,.sv-facts,.pdp-hi,.pdp-as,.pdp-packs,.fbt2-i,.fbt-items,.hx-facts";
    const cardy = c => { const cs = getComputedStyle(c); const r = parseFloat(cs.borderTopLeftRadius) || 0; const bg = cs.backgroundColor, bd = parseFloat(cs.borderTopWidth) || 0, sh = cs.boxShadow;
      return r >= 12 && ((bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") || bd > 0 || sh !== "none" || cs.backgroundImage !== "none"); };
    const scan = () => { const m = innerWidth <= 760;
      if (!m) { document.querySelectorAll(".mrow").forEach(e => e.classList.remove("mrow", "mrow-bleed")); return; }
      document.querySelectorAll("main *").forEach(el => { if (el.classList.contains("mrow")) return; const k = [...el.children].filter(c => c.offsetParent && !c.hidden);
        if (k.length < 3 || el.closest(SKIP) || el.matches(SKIP)) return; const W = el.clientWidth; if (W < 200) return;
        const tag = k[0].tagName; if (!k.every(c => c.tagName === tag)) return;
        const rs = k.map(c => c.getBoundingClientRect()); if (!rs.every(r => r.height >= 110 && r.width >= W * .85)) return;
        for (let i = 1; i < rs.length; i++) if (rs[i].top < rs[i - 1].bottom - 4) return;
        if (!k.every(cardy)) return;
        el.classList.add("mrow"); if (W >= innerWidth - 48) el.classList.add("mrow-bleed"); }); };
    let t = 0; const later = () => { clearTimeout(t); t = setTimeout(scan, 260); };
    addEventListener("load", later); addEventListener("rb:page", later); addEventListener("hashchange", () => setTimeout(scan, 700)); addEventListener("resize", later);
    document.addEventListener("click", () => setTimeout(scan, 350), true); }
  /* mobile: before/after becomes a gliding card carousel with dots */
  { let tm = 0, hold = 0; const grid = () => $("#resGrid");
    const dots = () => { const g = grid(); if (!g) return; let d = g.nextElementSibling; if (!d || !d.classList.contains("rc-dots")) { d = document.createElement("div"); d.className = "rc-dots"; g.after(d); }
      const cards = [...g.children].filter(c => c.offsetParent); d.innerHTML = cards.map((_, i) => `<i data-i="${i}"></i>`).join(""); mark(); };
    const idx = () => { const g = grid(); const cards = [...g.children].filter(c => c.offsetParent); const R = g.getBoundingClientRect(), mid = R.left + R.width / 2; let b = 0, bd = 1e9; cards.forEach((c, i) => { const r = c.getBoundingClientRect(), dd = Math.abs(r.left + r.width / 2 - mid); if (dd < bd) { bd = dd; b = i; } }); return [b, cards]; };
    const mark = () => { const g = grid(); if (!g || innerWidth > 760) return; const [i] = idx(); $$(".rc-dots i").forEach((x, n) => x.classList.toggle("on", n === i)); };
    const go = (n) => { const g = grid(); const [, cards] = idx(); if (!cards.length) return; const c = cards[(n + cards.length) % cards.length]; g.scrollTo({ left: c.offsetLeft - (g.clientWidth - c.offsetWidth) / 2, behavior: "smooth" }); };
    const tick = () => { const g = grid(); if (!g || innerWidth > 760 || !g.offsetParent || Date.now() - hold < 6000) return; const r = g.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; go(idx()[0] + 1); };
    const init = () => { const g = grid(); if (!g) return; if (!g.dataset.rc) { g.dataset.rc = 1; g.addEventListener("scroll", () => requestAnimationFrame(mark), { passive: true }); ["pointerdown", "touchstart", "input"].forEach(ev => g.addEventListener(ev, () => hold = Date.now(), { passive: true })); document.addEventListener("click", e => { const t = e.target.closest(".rc-dots i"); if (t) { hold = Date.now(); go(+t.dataset.i); } }); }
      if (innerWidth <= 760) dots(); clearInterval(tm); };
    addEventListener("load", () => setTimeout(init, 400)); addEventListener("hashchange", () => setTimeout(init, 500)); addEventListener("resize", () => setTimeout(init, 300));
    document.addEventListener("click", e => { if (e.target.closest("#resTabs")) setTimeout(init, 120); }); }
  /* brand name follows the language: "ريبودي" in Arabic, "Rebody" in English */
  const BR_SKIP = "script,style,svg,input,textarea,code,.logo,.pdp-logo,.px-ph";
  const brOrig = []; const brandFix = root => { if (!root) return; const ar = lang === "ar"; if (!ar) { brOrig.splice(0).forEach(([n, o]) => { if (n.isConnected && /ريبودي/.test(n.nodeValue)) n.nodeValue = o; }); return; }
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => (ar ? /Rebody/.test(n.nodeValue) : /ريبودي/.test(n.nodeValue)) && !(n.parentElement && n.parentElement.closest(BR_SKIP)) ? 1 : 3 });
    const L = []; while (w.nextNode()) L.push(w.currentNode);
    L.forEach(n => { brOrig.push([n, n.nodeValue]); n.nodeValue = ar ? n.nodeValue.replace(/Rebody London/g, "ريبودي").replace(/Rebody Medical/g, "ريبودي ميديكال").replace(/Rebody Prime/g, "متجر ريبودي").replace(/Rebody Foods/g, "ريبودي فودز").replace(/Rebody(?! [A-Z][a-z])(?!\.com)/g, "ريبودي") : n.nodeValue; }); };
  let brQ = 0; new MutationObserver(ms => { if (brQ || (lang !== "ar" && !brOrig.length)) return; brQ = requestAnimationFrame(() => { brQ = 0; brandFix(document.body); }); }).observe(document.documentElement, { subtree: true, childList: true, characterData: true });
  addEventListener("load", () => { brandFix(document.body);
    const seal = $(".seal"), lg = $(".logo svg"); if (seal && lg && !$(".seal-logo", seal)) { seal.insertAdjacentHTML("beforeend", `<span class="seal-logo">${lg.outerHTML}</span>`); } });
  if (document.fonts) document.fonts.ready.then(() => { fitHero(); fitText(); });
  addEventListener("load", () => { fitHero(); fitText(); });
  addEventListener("resize", () => { clearTimeout(fitHero.t); fitHero.t = setTimeout(() => { fitHero(); fitText(); }, 150); });

  /* ---------- money-dependent parts ---------- */
  function renderMoney() {
    $("#offTabs").innerHTML = C.categories.map(c => c.id).map(c => `<button class="chip" data-oc="${c}" aria-pressed="${c === offCat}">${esc(tr(c === "all" ? "cat_all" : "c_" + c))}</button>`).join("");
    $$("#offTabs .chip").forEach(b => b.onclick = () => { offCat = b.dataset.oc; renderMoney(); });
    const home = page === "home";
    $("#surgNote").hidden = home || offCat !== "surgery"; $("#surgNote").textContent = tr("surg_note") + " " + tr("surg_nooffer");
    $("#offers").scrollLeft = 0; $("#offers").innerHTML = C.treatments.filter(t => home ? t.popular && t.id !== "consult" : t.cat === offCat).slice(0, home ? 10 : 99).map(t => { const p = t.price[cur], on = plan.has(t.id);
      return `<article class="gcard ocard${on ? " on" : ""}"><div class="tgs">${tagsFor(t)}</div>${pic(tImg(t.id), t.cat)}<div class="gc-top"><span class="ico-w">${ico(t.cat)}</span><span class="lab"><i></i>${esc(tr("c_" + t.cat))}</span>${t.popular ? `<span class="pop">${esc(tr("popular"))}</span>` : ""}</div>
        <h3><a href="#t-${t.id}">${esc(tr("t_" + t.id))}</a></h3><span class="rule"></span><p>${esc(tr("d_" + t.id))}</p>
        <div class="facts2"><span>${t.minutes} ${esc(tr("dr_min"))}</span><span>${esc(sesTxt(t.sessions))} ${esc(tr("sessions"))}</span><span>${esc(tr("dn_" + t.downtime))}</span></div>
        <div class="op">${p ? `<small>${esc(tr("from"))}</small>` : ""}<b>${esc(money(p))}</b><span>${esc(tr("u_" + t.id))}</span></div>
        <div class="oa"><button class="btn btn-coral sm" data-book="${t.id}">${esc(tr("book_now"))} ↗</button><a class="tl" href="#t-${t.id}">${esc(tr("details"))}</a>${p ? `<button class="tl add cart-add${on ? " on" : ""}" data-add="${t.id}" aria-label="${esc(tr(on ? "cart_added" : "cart_add"))}" title="${esc(tr(on ? "cart_added" : "cart_add"))}">${on ? "✓" : '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6.2"/><circle cx="9.5" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/></svg>'}<span>${esc(tr(on ? "cart_added" : "cart_add"))}</span></button>` : ""}</div>${ico(t.cat, "bigico")}</article>`; }).join("");
    $$("[data-add]").forEach(b => b.onclick = () => { const id = b.dataset.add;
      if (plan.has(id)) plan.delete(id); else { plan.set(id, tById(id).n || 1); toast("✓ " + tr("t_" + id)); }
      renderMoney(); renderPlan(); });
    $("#pks").innerHTML = C.packages.map(p => { const pr = p.price[cur], mo = Math.ceil(pr / C.instalments[C.instalments.length - 1]);
      return `<div class="gcard pcard ${p.id === "sculpt" ? "best" : ""}">${pic(pImg(p.id), p.id === "glow" ? "skin" : p.id === "refresh" ? "face" : "body")}${ico(p.id === "glow" ? "skin" : p.id === "refresh" ? "face" : "body", "bigico")}<span class="tag">${esc(tr(p.tag))}</span><h3>${esc(tr("pk_" + p.id))}</h3>
      <div class="pp">${esc(money(pr))}</div><div class="mo">${esc(tr("or_pay"))} ${esc(money(mo))}${esc(tr("per_month"))}</div>
      <p class="pk-d">${esc(tr("pkd_" + p.id))}</p>
      <ul>${p.items.map(i => `<li>${esc(tr(i))}</li>`).join("")}</ul>
      ${(() => { const { ses, val, save } = pkInfo(p); return `<div class="pk-meta"><span>${ses} ${esc(tr("sessions"))}</span><span>${esc(tr("pkt_" + p.id))}</span>${save > 0 ? `<span class="pk-save">${esc(tr("xx_save"))} ${esc(money(save))}</span>` : ""}</div>${save > 0 ? `<div class="pk-val">${esc(tr("pk_value"))} <s>${esc(money(val))}</s></div>` : ""}`; })()}
      <div class="pk-act"><button class="btn btn-coral sm pk-cart${shop.has("k:" + p.id) ? " on" : ""}" data-shop="k:${p.id}">${esc(tr(shop.has("k:" + p.id) ? "cart_added" : "cart_add"))}</button><button class="btn btn-line sm" data-book="pkg:${p.id}">${esc(tr("pkv_book"))} ↗</button><button class="tl pk-det" data-pkd="${p.id}">${esc(tr("details"))} →</button></div></div>`; }).join("");
    $$("[data-pkd]").forEach(b => b.onclick = () => openPkg(b.dataset.pkd)); $$("#pks .pcard").forEach((c, i) => { const im = $(".gc-img", c); if (im) im.onclick = () => openPkg(C.packages[i].id); }); bindShop();
    $("#refTxt").textContent = tr("ref_sub").replace("{r}", money(C.referral[cur]));
    renderReco(); bindDetails(); bindBook(); bindCats(); requestAnimationFrame(() => $("#offers").dispatchEvent(new Event("scroll")));
  }

  /* ---------- offer countdown ---------- */
  function offer() {
    const o = C.offer, bar = $("#offerbar"); if (!o.active) return;
    const end = new Date(o.ends).getTime();
    /* V18e (flicker loops): no DOM write while the bar is not shown (display:none on most pages) — each 1 s write woke every page observer */
    const tick = () => { const ms = end - Date.now(); if (ms <= 0) { if (!bar.hidden) bar.hidden = true; return; } if (bar.hidden) bar.hidden = false; if (!bar.getClientRects().length) return;
      const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
      $("#cd").textContent = `${d}${tr("d")} ${String(h).padStart(2, "0")}${tr("h")} ${String(m).padStart(2, "0")}${tr("m")} ${String(s).padStart(2, "0")}${tr("s")}`; };
    $("#offerTxt").textContent = tr("offer_txt").replace("{p}", o.pct); tick(); clearInterval(offer.t); offer.t = setInterval(tick, 1000);
  }

  /* ---------- before / after ---------- */
  function renderResults() {
    $("#resNote").textContent = tr(C.resultsVerified ? "res_note" : "res_note_u"); $("#resKick").textContent = tr(C.resultsVerified ? "res_kicker" : "res_kicker_u");
    $("#resTabs").innerHTML = C.resultFilters.filter(f => f === "all" || C.results.some(r => r.group === f)).map(f => `<button class="chip" data-r="${f}" aria-pressed="${f === resF}">${esc(tr("rf_" + f))}</button>`).join("");
    $$("#resTabs .chip").forEach(b => b.onclick = () => { resF = b.dataset.r; renderResults(); });
    const list = C.results.filter(r => resF === "all" || r.group === resF).slice(0, page === "home" ? 3 : 99);
    $("#resTabs").hidden = !C.results.length; $("#resNote").hidden = !C.results.length; $$("#results .more").forEach(m => m.hidden = !C.results.length);
    if (!C.results.length) { $("#resGrid").innerHTML = `<div class="gcard res-soon">${pic("C10", "consult", "gc-img", "(max-width: 900px) 92vw, 520px")}<div class="rs-tx"><div class="gc-top"><span class="lab"><i></i>${esc(tr("res_kicker_u"))}</span></div><h3>${esc(tr("res_empty_t"))}</h3><span class="rule"></span><p>${esc(tr("res_soon_d"))}</p><button class="btn btn-coral" data-book="consult">${esc(tr("book"))} ↗</button></div></div>`; bindBook(); return; }
    $("#resGrid").innerHTML = list.map(r => r.combined ? `<figure class="ba ba-one"><div class="one"><img src="${esc(r.combined)}" alt="${esc(r.label || "")}" loading="lazy"><span class="lab l">${esc(tr("res_before"))} / ${esc(tr("res_after"))}</span></div>
        ${r.ref ? `<span class="ba-ref">${esc(tr("ba_ref"))}</span>` : ""}<figcaption class="meta"><div><b>${esc(r.label || "")}</b>${r.ref ? `<small>${esc(r.src || "")}</small>` : ""}</div>${r.treatment ? `<a href="#prices" data-detail="${esc(r.treatment)}">${esc(tr("t_" + r.treatment))} →</a>` : ""}</figcaption></figure>` : `<figure class="ba"><div class="cmp"><div class="side"><img src="${esc(r.before)}" alt="${esc((r.label || tr("ba_" + r.key)) + " — " + tr("res_before"))}" loading="lazy"></div><div class="side after"><img src="${esc(r.after)}" alt="${esc((r.label || tr("ba_" + r.key)) + " — " + tr("res_after"))}" loading="lazy"></div>
        <span class="lab l">${esc(tr("res_before"))}</span><span class="lab r">${esc(tr("res_after"))}</span><div class="handle"></div><input type="range" min="0" max="100" value="50" aria-label="${esc(tr("res_drag"))}"></div>
        ${r.ref ? `<span class="ba-ref">${esc(tr("ba_ref"))}</span>` : ""}<figcaption class="meta"><div><b>${esc(r.label || tr("ba_" + r.key))}</b>${r.ref ? `<small>${esc(r.src || "")}</small>` : ""}${C.resultsVerified && !r.ref ? `<small>${esc(tr("res_rebody"))}</small>` : ""}</div>${r.treatment ? `<a href="#prices" data-detail="${esc(r.treatment)}">${esc(tr("t_" + r.treatment))} →</a>` : ""}</figcaption></figure>`).join("");
    $$(".cmp img").forEach(i => i.onerror = () => i.parentNode.classList.add("ph"));
    $$(".cmp").forEach(c => { const i = $("input", c); i.oninput = () => c.style.setProperty("--p", i.value + "%"); });
    bindDetails(); bindBook();
  }

  /* ---------- finder ---------- */
  function renderFinder() {
    $("#chips").innerHTML = AREAS.map(a => `<button class="chip" data-a="${a}" aria-pressed="${a === area}">${esc(tr("a_" + a))}</button>`).join("");
    $$("#chips .chip").forEach(b => b.onclick = () => { area = b.dataset.a; renderFinder(); });
    $$(".zone").forEach(z => { z.classList.toggle("on", z.dataset.z === area); z.onclick = () => { area = z.dataset.z; renderFinder(); }; }); renderReco();
  }
  /* zone-by-zone auto tour (idea from rebodyclinic.com bodyfx), stops when the visitor picks an area */
  let tour = null, toured = false;
  const startTour = () => { if (toured || matchMedia("(prefers-reduced-motion: reduce)").matches) return; toured = true; let k = AREAS.indexOf(area);
    tour = setInterval(() => { k = (k + 1) % AREAS.length; area = AREAS[k]; renderFinder(); }, 4500); };
  document.addEventListener("click", e => { if (tour && e.target.closest("#finder")) { clearInterval(tour); tour = null; } }, true);
  if ("IntersectionObserver" in window) addEventListener("load", () => { const f = $("#finder"); if (f) new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) startTour(); else if (tour) { clearInterval(tour); tour = null; toured = false; } }), { threshold: .45 }).observe(f); });
  function renderReco() {
    const L = C.treatments.filter(t => t.areas.includes(area) && t.cat !== "consult").sort((a, b) => (a.cat === "surgery") - (b.cat === "surgery")).slice(0, 6);
    const fp = $("#fpic"); if (fp) { const k = L.map(t => tImg(t.id)).find(Boolean) || cImg((L[0] || {}).cat);
      fp.innerHTML = `<div class="fp-in">${pic(k, (L[0] || {}).cat || "face", "gc-img", "(max-width: 900px) 92vw, 560px")}</div><div class="fp-cap"><small>${esc(tr("fit_kicker"))}</small><b>${esc(tr("a_" + area))}</b><span>${L.length} ${esc(tr("n_treat"))}</span></div>`; }
    const cid = (window.RB_CONSULT || {})[(L.find(t => t.cat !== "surgery") || L[0] || {}).cat];
    $("#reco").innerHTML = L.map((t, i) =>
      `<a class="rc" href="#t-${t.id}" style="animation-delay:${i * 40}ms">${pic(tImg(t.id) || cImg(t.cat), t.cat, "rc-img", "120px")}<span class="rc-tx"><b>${esc(tr("t_" + t.id))}</b><small>${esc(tr("d_" + t.id))}</small></span><span class="price">${t.price[cur] ? esc(tr("from")) + " " : ""}${esc(money(t.price[cur]))} →</span></a>`).join("")
      + (cid ? `<div class="rc-cta"><span>${esc(tr("t_" + cid))} · ${esc(money(tById(cid).price[cur]))}</span><button class="btn btn-coral" data-book="${cid}">${esc(tr("sc_book"))} ↗</button></div>` : "");
    bindBook();
  }

  /* ---------- plan + spread the cost ---------- */
  const raf = {};
  function tween(el, to, frac) { if (!to) { el.textContent = "—"; el.dataset.v = 0; return; }
    const from = +el.dataset.v || 0; el.dataset.v = to; cancelAnimationFrame(raf[el.id]); const t0 = performance.now();
    const f = t => { const k = Math.min(1, (t - t0) / 500), e = 1 - Math.pow(1 - k, 3); el.textContent = money(frac ? Math.round((from + (to - from) * e) * 100) / 100 : Math.round(from + (to - from) * e), frac); if (k < 1) raf[el.id] = requestAnimationFrame(f); };
    raf[el.id] = requestAnimationFrame(f); }
  let lastTotal = 0;
  function renderPlan() {
    const L = $("#plist");
    L.innerHTML = !plan.size ? `<div class="empty">${esc(tr("plan_empty"))}</div>` : [...plan].map(([id, n]) => { const t = tById(id);
      return `<div class="prow" data-id="${id}"><div><b>${esc(tr("t_" + id))}</b><small>${esc(money(t.price[cur]))} · ${esc(tr("u_" + id))}</small></div>
      <div class="step-c"><button data-d="-1" aria-label="less">−</button><output>${n} ${esc(n === 1 ? tr("session1") : tr("sessions"))}</output><button data-d="1" aria-label="more">+</button></div>
      <div class="lnw" style="display:flex;align-items:center;gap:6px;justify-content:flex-end"><span class="ln">${esc(money(t.price[cur] * n))}</span><button class="x" aria-label="remove">✕</button></div></div>`; }).join("");
    const qp = C.treatments.filter(t => t.cat !== "surgery" && t.cat !== "consult" && t.price[cur] && !plan.has(t.id));
    const qcats = C.categories.map(c => c.id).filter(c => qp.some(t => t.cat === c));
    L.insertAdjacentHTML("beforeend", `<div class="qpick"><small>${esc(tr("plan_quick"))}</small>${qcats.map((c, qi) => `<details class="qg" data-qc="${c}"${(renderPlan.qOpen || qcats[0]) === c ? " open" : ""}><summary class="qg-h">${ico(c)} <span>${esc(tr("c_" + c))}</span><em>${qp.filter(t => t.cat === c).length}</em><i aria-hidden="true">+</i></summary><div>${qp.filter(t => t.cat === c).sort((a, b) => (b.popular ? 1 : 0) - (a.popular ? 1 : 0)).slice(0, 6).map(t => `<button data-qp="${t.id}">+ ${esc(tr("t_" + t.id))} <em>${esc(money(t.price[cur]))}</em></button>`).join("")}</div></details>`).join("")}</div>`);
    $$(".qg", L).forEach(d => d.addEventListener("toggle", () => { if (d.open) { renderPlan.qOpen = d.dataset.qc; $$(".qg", L).forEach(o => { if (o !== d) o.open = false; }); } }));
    $$("[data-qp]", L).forEach(b => b.onclick = () => { const t = tById(b.dataset.qp); plan.set(t.id, t.n || 1); toast("✓ " + tr("t_" + t.id)); renderPlan(); renderMoney(); });
    $$(".prow").forEach(r => { const id = r.dataset.id;
      $$(".step-c button", r).forEach(b => b.onclick = () => { plan.set(id, Math.max(1, Math.min(20, plan.get(id) + +b.dataset.d))); renderPlan(); });
      $(".x", r).onclick = () => { plan.delete(id); renderPlan(); renderMoney(); }; });
    let sub = 0, ses = 0, base = 0; plan.forEach((n, id) => { const t = tById(id), v = t.price[cur] * n; sub += v; if (t.cat !== "surgery") { base += v; ses += n; } });
    let pct = 0; C.packageDiscounts.forEach(d => { if (ses >= d.from) pct = d.pct; });
    const disc = Math.round(base * pct / 100); lastTotal = sub - disc;
    tween($("#sSub"), sub); tween($("#sTot"), lastTotal);
    $("#sDisc").textContent = disc ? `− ${money(disc)} (${pct}%)` : "—";
    $("#bar").style.width = Math.min(100, ses * 10) + "%";
    renderSpread(); renderCart();
  }
  /* ---------- shop basket, product details, cart page, articles ---------- */
  const pdL = () => (window.RB_PD || {})[lang === "ar" ? "ar" : "en"] || {};
  function pdBlock(id) { const r = pdL()[id]; if (!r) return ""; return `<details class="px-det"><summary>${esc(tr("pd_more"))}<i aria-hidden="true">+</i></summary><dl>${r.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl><small>${esc(tr("pd_src"))}</small></details>`; }
  function shopItem(k) { const [t, id] = k.split(":");
    if (t === "k") { const pk = C.packages.find(x => x.id === id); if (!pk) return null; const I = pkInfo(pk); return { name: tr("pk_" + id), sub: `${I.ses} ${tr("sessions")} · ${tr("pkt_" + id)}`, html: pic(pImg(id), "body"), price: Object.assign({}, pk.price, { ["w" + cur]: I.val > pk.price[cur] ? I.val : 0 }), pk: 1 }; }
    if (t === "p") { const p = C.prime.find(x => x.id === id); return p && { name: tr("pr_" + id), sub: tr("pd_" + id), img: pxImg(p.img), price: p.price }; }
    const o = C.xoffers.find(x => x.id === id); return o && { name: tr("xb_" + id), sub: o.items.map(i => tr("pr_" + i)).join(" + "), img: pxImg((C.prime.find(p => p.id === o.items[0]) || {}).img || o.items[0]), price: o.price, x: 1 }; }
  function bindShop() { $$("[data-shop]").forEach(b => b.onclick = () => { const k = b.dataset.shop; if (shop.has(k)) shop.delete(k); else { shop.set(k, 1); const it = shopItem(k); toast("✓ " + (it ? it.name : "")); }
    renderPrime(); renderX(); renderCart(); renderPkBtns(); if (page === "cart") renderCartPage(); if (page === "product") renderPDP(); const pv = $("#pkView"); if (pv && !pv.hidden && pv.dataset.id) openPkg(pv.dataset.id); }); }
  function openBundle(id) { const o = C.xoffers.find(x => x.id === id); if (!o) return; const k = "x:" + id, inC = shop.has(k);
    let ov = $("#pkView"); if (!ov) { document.body.insertAdjacentHTML("beforeend", `<div class="artv pkv" id="pkView" role="dialog" aria-modal="true" hidden></div>`); ov = $("#pkView"); } ov.dataset.id = "";
    const save = (o.price["w" + cur] || 0) - (o.price[cur] || 0);
    ov.innerHTML = `<div class="artv-b"></div><article class="artv-p"><button class="artv-x" aria-label="✕">✕</button><div class="xv-fig">${o.items.map((it, n) => `<img src="${pxImg((C.prime.find(p => p.id === it) || {}).img || it)}" alt="" style="--i:${n};--n:${o.items.length}">`).join("")}</div>
      <div class="artv-tx"><span class="lab"><i></i>${esc(tr("xx_" + o.tag))}</span><h2>${esc(tr("xb_" + id))}</h2><p class="artv-lead">${esc(tr("xw_" + id))}</p>
      <div class="pkv-price"><b>${esc(pm(o.price))}</b><s>${esc(pm(o.price, 1))}</s>${save > 0 ? `<span class="x-save">${esc(tr("xx_save"))} ${esc(money(save))}</span>` : ""}<small>📦 ${o.items.length} ${esc(tr("xx_items"))} · 🗓 ${esc(tr("xx_days"))}</small></div>
      <h3>${esc(tr("pkv_inc"))}</h3><ul class="pkv-list">${o.items.map(it => { const pr = C.prime.find(p => p.id === it) || {}; return `<li><img class="xv-th" src="${pxImg(pr.img || it)}" alt="" onerror="this.style.visibility='hidden'"><span><b>${esc(tr("pr_" + it))}</b><small>${esc(tr("pd_" + it))}</small></span>${pr.id ? `<a href="#p-${it}" class="lnk">${esc(tr("details"))}</a>` : ""}</li>`; }).join("")}</ul>
      <div class="pkv-act"><button class="btn btn-coral" data-shop="${k}">${esc(tr(inC ? "cart_added" : "cart_add"))}</button><a class="btn btn-line" href="#cart">${esc(tr("cart_view"))}</a></div>
      <p class="artv-note">${esc(tr("pp_warn"))}</p></div></article>`;
    ov.hidden = false; document.documentElement.classList.add("mn-lock");
    const close = () => { ov.hidden = true; document.documentElement.classList.remove("mn-lock"); };
    $(".artv-x", ov).onclick = close; $(".artv-b", ov).onclick = close; $$("a", ov).forEach(b => b.addEventListener("click", close));
    $$("[data-shop]", ov).forEach(b => b.onclick = () => { if (shop.has(k)) shop.delete(k); else { shop.set(k, 1); toast("✓ " + tr("xb_" + id)); } renderX(); renderCart(); openBundle(id); }); }
  function renderPkBtns() { $$("[data-shop^='k:']").forEach(b => { b.textContent = tr(shop.has(b.dataset.shop) ? "cart_added" : "cart_add"); b.classList.toggle("on", shop.has(b.dataset.shop)); }); }
  function openPkg(id) { const p = C.packages.find(x => x.id === id); if (!p) return; const I = pkInfo(p), pr = p.price[cur], mo = C.instalments[C.instalments.length - 1];
    const M = { pk_i_aw3: "aw3", pk_i_profhilo2: "profhilo", pk_i_cristal4: "cristal", pk_i_venus4: "venus", pk_i_lymph4: "lymph", pk_i_hydra3: "hydra", pk_i_micro3: "microneedle", pk_i_scan: "cbody", pk_i_facecons: "cface", pk_i_skinscan: "cskin" };
    let ov = $("#pkView"); if (!ov) { document.body.insertAdjacentHTML("beforeend", `<div class="artv pkv" id="pkView" role="dialog" aria-modal="true" hidden></div>`); ov = $("#pkView"); }
    ov.dataset.id = id; const k = "k:" + id, inC = shop.has(k);
    ov.innerHTML = `<div class="artv-b"></div><article class="artv-p pk2"><button class="artv-x" aria-label="${esc(tr("cp_more"))}">✕</button>
      <aside class="pk2-side"><div class="pk2-img">${pic(pImg(id), "body")}<div class="pk2-ov"><span class="pk2-tag">${esc(tr(p.tag))}</span><h2>${esc(tr("pk_" + id))}</h2></div></div>
        <div class="pk2-price"><small>${esc(tr("cp_total"))}</small><div><b>${esc(money(pr))}</b>${I.save > 0 ? `<s>${esc(money(I.val))}</s>` : ""}</div>${I.save > 0 ? `<span class="x-save">${esc(tr("xx_save"))} ${esc(money(I.save))}</span>` : ""}<p>${esc(tr("or_pay"))} <b>${esc(money(Math.ceil(pr / mo)))}</b>${esc(tr("per_month"))} · ${mo} ${esc(tr("months"))}</p></div>
        <div class="pk2-act"><button class="btn btn-coral" data-shop="${k}">${esc(tr(inC ? "cart_added" : "cart_add"))}</button><button class="btn btn-line" data-book="pkg:${id}">${esc(tr("pkv_book"))} ↗</button></div></aside>
      <div class="pk2-main"><p class="pk2-lead">${esc(tr("pkd_" + id))}</p>
        <div class="pk2-meta"><div><small>${esc(tr("sessions"))}</small><b>${I.ses}</b></div><div><small>${lang === "ar" ? "المدة" : "Duration"}</small><b>${esc(tr("pkt_" + id))}</b></div><div><small>${lang === "ar" ? "الإشراف" : "Care"}</small><b>${esc(tr("pkv_doc"))}</b></div></div>
        <h3>${esc(tr("pkv_inc"))}</h3><ul class="pk2-list">${p.items.map((i, n) => { const t = M[i] && tById(M[i]); return `<li><i>${String(n + 1).padStart(2, "0")}</i><span><b>${esc(tr(i))}</b>${t ? `<small>${esc(tr("u_" + t.id))}</small>` : ""}</span>${t ? `<a href="#t-${t.id}" class="pk2-go" aria-label="${esc(tr("details"))}">↗</a>` : ""}</li>`; }).join("")}</ul>
        <h3>${esc(tr("pkv_how"))}</h3><ol class="pk2-steps"><li><b>1</b><span>${esc(tr("pkv_s1"))}</span></li><li><b>2</b><span>${esc(tr("pkv_s2"))}</span></li><li><b>3</b><span>${esc(tr("pkv_s3"))}</span></li></ol>
        <p class="artv-note">${esc(tr("pk_note") || "")}</p></div></article>`;
    ov.hidden = false; document.documentElement.classList.add("mn-lock");
    const close = () => { ov.hidden = true; document.documentElement.classList.remove("mn-lock"); };
    $(".artv-x", ov).onclick = close; $(".artv-b", ov).onclick = close; $$("[data-book], a", ov).forEach(b => b.addEventListener("click", close));
    document.addEventListener("keydown", function kk(e) { if (e.key === "Escape") { close(); document.removeEventListener("keydown", kk); } });
    bindBook(); bindShop(); }
  function cartTotals() { let tr0 = 0; plan.forEach((n, id) => tr0 += tById(id).price[cur] * n); let sp = 0, was = 0; shop.forEach((n, k) => { const it = shopItem(k); if (it) { sp += (it.price[cur] || 0) * n; was += (it.price["w" + cur] || it.price[cur] || 0) * n; } }); return { tr0, sp, was }; }
  function renderCartPage() {
    const el = $("#cartList"), sm = $("#cartSum"); if (!el) return;
    const row = (k, img, name, sub, unit, n, kind) => `<div class="crow" data-k="${esc(k)}" data-kind="${kind}"><div class="crow-i">${img}</div><div class="crow-t"><b>${esc(name)}</b><small>${esc(sub)}</small><span class="crow-u">${esc(money(unit))}</span></div>
      <div class="step-c"><button data-d="-1" aria-label="less">−</button><output>${n}</output><button data-d="1" aria-label="more">+</button></div><div class="crow-p"><b>${esc(money(unit * n))}</b><button class="x" aria-label="remove">✕</button></div></div>`;
    const tRows = [...plan].map(([id, n]) => { const t = tById(id); return row(id, pic(tImg(id) || cImg(t.cat), t.cat), tr("t_" + id), tr("u_" + id), t.price[cur], n, "t"); }).join("");
    const sRows = [...shop].map(([k, n]) => { const it = shopItem(k); return it ? row(k, it.html || `<img src="${it.img}" alt="" onerror="this.style.visibility='hidden'">`, it.name, it.sub, it.price[cur] || 0, n, "s") : ""; }).join("");
    const empty = !plan.size && !shop.size;
    el.innerHTML = empty ? `<div class="cart-empty"><span class="ce-ico"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1.2 11.2a1.5 1.5 0 0 1-1.5 1.3H7.7a1.5 1.5 0 0 1-1.5-1.3L5 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg></span><h3>${esc(tr("cp_empty"))}</h3><p>${esc(tr("cp_empty_s"))}</p><div class="ce-btns"><a class="btn btn-coral" href="#treatments">${esc(tr("pg_treatments"))} ↗</a><a class="btn btn-line" href="#prime">${esc(tr("nav_prime"))} ↗</a><a class="btn btn-line" href="#x">${esc(tr("pg_x"))} ↗</a></div></div>`
      : (tRows ? `<div class="cgrp"><h3>${esc(tr("cp_treat"))} <em>${plan.size}</em></h3>${tRows}</div>` : "") + (sRows ? `<div class="cgrp"><h3>${esc(tr("cp_prod"))} <em>${shop.size}</em></h3>${sRows}</div>` : "") + ckHTML();
    bindCk();
    $$(".crow", el).forEach(r => { const k = r.dataset.k, M = r.dataset.kind === "t" ? plan : shop;
      $$(".step-c button", r).forEach(b => b.onclick = () => { M.set(k, Math.max(1, Math.min(20, M.get(k) + +b.dataset.d))); renderPlan(); renderCartPage(); });
      $(".x", r).onclick = () => { M.delete(k); renderPlan(); renderMoney(); renderPrime(); renderX(); renderCartPage(); }; });
    const { tr0, sp, was } = cartTotals(); const disc = Math.max(0, tr0 - lastTotal), sub0 = lastTotal + sp;
    const PR = (C.promos || {})[ck.promo || ""], pdisc = PR ? Math.min(sub0, PR.pct ? Math.round(sub0 * PR.pct / 100) : ((PR.amt || {})[cur] || 0)) : 0;
    const tot = sub0 - pdisc, save = disc + pdisc + Math.max(0, was - sp);
    const mo = C.instalments[C.instalments.length - 1];
    sm.innerHTML = `<h3>${esc(tr("cp_sum"))}</h3><dl>${plan.size ? `<div><dt>${esc(tr("cp_treat"))}</dt><dd>${esc(money(tr0))}</dd></div>` : ""}${disc ? `<div class="cs-d"><dt>${esc(tr("cp_pkdisc"))}</dt><dd>− ${esc(money(disc))}</dd></div>` : ""}${shop.size ? `<div><dt>${esc(tr("cp_prod"))}</dt><dd>${esc(money(sp))}</dd></div>` : ""}
      ${pdisc ? `<div class="cs-d"><dt>${lang === "ar" ? "رمز الخصم" : "Promo code"} <b dir="ltr">${esc(ck.promo)}</b></dt><dd>− ${esc(money(pdisc))}</dd></div>` : ""}
      <div class="cs-t"><dt>${esc(tr("cp_total"))}</dt><dd>${esc(money(tot))}</dd></div></dl>
      ${empty ? "" : `<div class="cs-promo${ck.promoErr ? " bad" : ""}${pdisc ? " ok" : ""}">${pdisc ? `<span>✓ ${lang === "ar" ? "تم تطبيق الرمز" : "Code applied"} <b dir="ltr">${esc(ck.promo)}</b></span><button class="lnk" id="prX">${lang === "ar" ? "إزالة" : "Remove"}</button>` : `<input id="prIn" placeholder="${lang === "ar" ? "هل لديك رمز خصم؟" : "Have a promo code?"}" dir="ltr" autocapitalize="characters" value="${esc(ck.promoTry || "")}"><button class="btn btn-line sm" id="prGo">${lang === "ar" ? "تطبيق" : "Apply"}</button>`}</div>${ck.promoErr ? `<small class="cs-perr">${lang === "ar" ? "الرمز غير صالح أو منتهي الصلاحية." : "This code isn’t valid or has expired."}</small>` : ""}`}${save > 0 ? `<p class="cs-save">${esc(tr("xx_save"))} ${esc(money(save))}</p>` : ""}
      ${tot ? `<p class="cs-mo">${esc(tr("or_pay"))} ${esc(money(Math.ceil(tot / mo)))}${esc(tr("per_month"))} · ${mo} ${esc(tr("months"))}</p>` : ""}
      <button class="btn btn-coral cs-go" id="csGo" ${empty ? "disabled" : ""}>${esc(tr(ck.done ? "ck_done_t" : "ck_go"))} ↗</button><a class="btn btn-line cs-more" href="#treatments">${esc(tr("cp_more"))}</a>
      <ul class="cs-trust"><li>✓ ${esc(tr("cp_t1"))}</li><li>✓ ${esc(tr("cp_t2"))}</li><li>✓ ${esc(tr("cp_t3"))}</li></ul>`;
    const pg0 = $("#prGo"); if (pg0) pg0.onclick = () => { const v = ($("#prIn").value || "").trim().toUpperCase(); ck.promoTry = v; if (!v) return; if ((C.promos || {})[v]) { ck.promo = v; ck.promoErr = 0; toast("✓ " + v); } else ck.promoErr = 1; renderCartPage(); };
    const pi0 = $("#prIn"); if (pi0) pi0.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); $("#prGo").click(); } };
    const px0 = $("#prX"); if (px0) px0.onclick = () => { ck.promo = ""; ck.promoTry = ""; renderCartPage(); };
    const g = $("#csGo"); if (g) g.onclick = () => { const t = $("#ck"); if (t) (window.RBScrollTo || (x => x.scrollIntoView({ behavior: "smooth" })))(t); };
    bindBook(); if (window.RBRefresh) window.RBRefresh();
  }
  /* ---------- checkout (demo: nothing is sent or charged) ---------- */
  const flag = iso => iso.toUpperCase().replace(/./g, c => String.fromCodePoint(127397 + c.charCodeAt(0)));
  const ccDefault = () => ({ SA: "SA", AE: "AE", GB: "GB" })[store.get("cty", cur === "SAR" ? "SA" : cur === "AED" ? "AE" : "GB")] || "GB";
  let ccSel = null; const ccNow = () => (window.RB_DIAL || []).find(d => d[0] === (ccSel || ccDefault())) || ["GB", "44", "United Kingdom", "المملكة المتحدة"];
  function telField(attrs, val) { const d = ccNow(); return `<div class="tel"><button type="button" class="tel-cc" data-cc aria-haspopup="listbox"><span>${flag(d[0])}</span><b dir="ltr">+${d[1]}</b><i>▾</i></button><input ${attrs} value="${esc(val || "")}" inputmode="tel" autocomplete="tel-national" dir="ltr" placeholder="${d[0] === "SA" ? "5X XXX XXXX" : d[0] === "AE" ? "5X XXX XXXX" : d[0] === "GB" ? "7XXX XXXXXX" : ""}"></div>`; }
  function bindTel(root, after) { $$("[data-cc]", root).forEach(btn => btn.onclick = e => { e.preventDefault(); let pop = $("#ccPop"); if (pop) { pop.remove(); return; }
      const L = lang === "ar" ? 3 : 2; btn.closest(".tel").insertAdjacentHTML("afterend", `<div class="cc-pop" id="ccPop" role="listbox"><input id="ccQ" type="search" placeholder="${esc(tr("cc_search"))}" autocomplete="off"><div class="cc-list" id="ccList"></div></div>`); pop = $("#ccPop");
      const draw = q => { q = norm(q || ""); $("#ccList").innerHTML = RB_DIAL.filter(d => !q || norm(d[2] + " " + d[3] + " +" + d[1] + " " + d[0]).includes(q.replace(/^\+/, ""))).map(d => `<button type="button" data-ccv="${d[0]}" aria-selected="${d[0] === ccNow()[0]}"><span>${flag(d[0])}</span><em>${esc(d[L])}</em><b dir="ltr">+${d[1]}</b></button>`).join("") || `<p>${esc(tr("sr_none"))}</p>`;
        $$("[data-ccv]", pop).forEach(o => o.onclick = () => { ccSel = o.dataset.ccv; pop.remove(); after(); }); };
      draw(""); $("#ccQ").oninput = e2 => draw(e2.target.value); setTimeout(() => { $("#ccQ").focus({ preventScroll: true }); pop.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, 20);
      setTimeout(() => document.addEventListener("click", function off(ev) { if (!ev.target.closest("#ccPop,[data-cc]")) { const pp = $("#ccPop"); if (pp) pp.remove(); document.removeEventListener("click", off); } }), 0); }); }
  const CITIES = { GB: ["London", "Manchester", "Birmingham", "Liverpool", "Leeds", "Bristol", "Sheffield", "Newcastle", "Nottingham", "Leicester", "Cardiff", "Edinburgh", "Glasgow", "Belfast", "Oxford", "Cambridge"],
    SA: ["riyadh", "jeddah", "makkah", "madinah", "dammam", "khobar", "ahsa", "dhahran", "jubail", "qatif", "taif", "abha", "khamis", "tabuk", "qassim", "hail", "jazan", "najran", "yanbu", "baha", "jouf", "arar"],
    AE: ["dubai", "abudhabi", "sharjah", "ajman", "rak", "fujairah", "uaq", "alain"] };
  const DIST = {
    riyadh: [["Al Malqa","الملقا"],["Hittin","حطين"],["Al Yasmin","الياسمين"],["Al Narjis","النرجس"],["Al Aqiq","العقيق"],["Al Sahafa","الصحافة"],["Al Nakheel","النخيل"],["Al Olaya","العليا"],["Al Sulimaniyah","السليمانية"],["Al Wurud","الورود"],["Al Muruj","المروج"],["Al Rawdah","الروضة"],["Al Rabwah","الربوة"],["Qurtubah","قرطبة"],["Al Hamra","الحمراء"],["Al Malaz","الملز"],["Al Naseem","النسيم"],["Al Arid","العارض"],["Al Qirawan","القيروان"],["Dhahrat Laban","ظهرة لبن"]],
    jeddah: [["Al Rawdah","الروضة"],["Al Zahra","الزهراء"],["Al Salamah","السلامة"],["Al Shati","الشاطئ"],["Al Hamra","الحمراء"],["Al Naeem","النعيم"],["Al Basateen","البساتين"],["Al Muhammadiyah","المحمدية"],["Obhur","أبحر"],["Al Safa","الصفا"],["Al Marwah","المروة"],["Al Rehab","الرحاب"],["Al Faisaliyah","الفيصلية"],["Al Andalus","الأندلس"]],
    dammam: [["Al Faisaliyah","الفيصلية"],["Al Shati","الشاطئ"],["Al Mazruiyah","المزروعية"],["Al Muraikabat","المريكبات"],["Al Nur","النور"],["Al Jalawiyah","الجلوية"],["Al Badiyah","البادية"],["Al Fursan","الفرسان"],["Al Hamra","الحمراء"],["Uhud","أحد"]],
    khobar: [["Al Ulaya","العليا"],["Al Rakah","الراكة"],["Al Yarmouk","اليرموك"],["Al Aqrabiyah","العقربية"],["Al Thuqbah","الثقبة"],["Al Hizam Al Dhahabi","الحزام الذهبي"],["Al Corniche","الكورنيش"],["Al Jisr","الجسر"],["Al Khobar Al Shamaliyah","الخبر الشمالية"]],
    ahsa: [["Al Mubarraz","المبرز"],["Al Hofuf","الهفوف"],["Al Muhammadiyah","المحمدية"],["Al Khaldiyah","الخالدية"],["Al Rashidiyah","الراشدية"],["Al Nuzha","النزهة"],["Al Salmaniyah","السلمانية"],["Al Iskan","الإسكان"],["Mahasin","محاسن"],["Al Uyun","العيون"]],
    dubai: [["Dubai Marina","دبي مارينا"],["Downtown Dubai","وسط مدينة دبي"],["Business Bay","الخليج التجاري"],["JLT","أبراج بحيرات جميرا"],["Jumeirah","جميرا"],["Al Barsha","البرشاء"],["Palm Jumeirah","نخلة جميرا"],["Arabian Ranches","المرابع العربية"],["Mirdif","مردف"],["Deira","ديرة"],["Al Quoz","القوز"],["JVC","قرية جميرا الدائرية"]],
    abudhabi: [["Al Reem Island","جزيرة الريم"],["Khalifa City","مدينة خليفة"],["Al Raha","الراحة"],["Saadiyat","السعديات"],["Yas Island","جزيرة ياس"],["Al Khalidiyah","الخالدية"],["Al Mushrif","المشرف"],["Mohammed Bin Zayed City","مدينة محمد بن زايد"]],
    Manchester: [["City Centre","وسط المدينة"],["Didsbury","ديدسبري"],["Chorlton","تشورلتون"],["Salford Quays","سالفورد كيز"],["Ancoats","أنكوتس"],["Altrincham","ألترينكهام"],["Sale","سيل"],["Prestwich","بريستويتش"]],
    Birmingham: [["City Centre","وسط المدينة"],["Edgbaston","إدجباستون"],["Harborne","هاربورن"],["Moseley","موزلي"],["Solihull","سوليهل"],["Sutton Coldfield","ساتن كولدفيلد"],["Jewellery Quarter","حي المجوهرات"]],
    makkah: [["Al Aziziyah","العزيزية"],["Al Awali","العوالي"],["Al Shawqiyah","الشوقية"],["Al Naseem","النسيم"],["Al Zahir","الزاهر"],["Al Rusaifah","الرصيفة"],["Batha Quraysh","بطحاء قريش"]],
    madinah: [["Quba","قباء"],["Al Aziziyah","العزيزية"],["Al Khalidiyah","الخالدية"],["Al Iskan","الإسكان"],["Al Rawabi","الروابي"],["Al Aqiq","العقيق"],["Shuran","شوران"]],
    dhahran: [["Al Dawhah","الدوحة"],["Al Qusur","القصور"],["Doha Al Janubiyah","الدوحة الجنوبية"],["Al Jamiah","الجامعة"]],
    sharjah: [["Al Majaz","المجاز"],["Al Nahda","النهدة"],["Al Khan","الخان"],["Muwaileh","مويلح"],["Al Taawun","التعاون"],["Aljada","الجادة"]],
    London: [["Mayfair","مايفير"],["Marylebone","ماريلبون"],["Knightsbridge","نايتسبريدج"],["Chelsea","تشيلسي"],["Kensington","كنسينغتون"],["Belgravia","بلغرافيا"],["Notting Hill","نوتنغ هيل"],["Canary Wharf","كناري وارف"],["Hampstead","هامبستيد"],["St John's Wood","سانت جونز وود"],["Fulham","فولهام"],["Islington","إزلنغتون"],["Richmond","ريتشموند"],["Wimbledon","ويمبلدون"]] };
  const ck = { step: 1, mode: "", country: "", city: "", method: "delivery", pay: "", name: "", phone: "", email: "", addr: "", done: false, user: null };
  const GBAR = { London: "لندن", Manchester: "مانشستر", Birmingham: "برمنغهام", Liverpool: "ليفربول", Leeds: "ليدز", Bristol: "بريستول", Sheffield: "شيفيلد", Newcastle: "نيوكاسل", Nottingham: "نوتنغهام", Leicester: "ليستر", Cardiff: "كارديف", Edinburgh: "إدنبرة", Glasgow: "غلاسكو", Belfast: "بلفاست", Oxford: "أكسفورد", Cambridge: "كامبريدج" };
  const cityName = (c, v) => c === "GB" ? (lang === "ar" ? GBAR[v] || v : v) : tr("city_" + v);
  function ckHTML() {
    if (!ck.country) ck.country = store.get("cty", cur === "SAR" ? "SA" : cur === "AED" ? "AE" : "GB");
    if (ck.done) return `<div class="ck gcard ck-ok" id="ck"><i class="ok">✓</i><h3>${esc(tr("ck_done_t"))}</h3><p>${esc(tr("ck_done_s"))}</p><small>${esc(tr("ck_demo"))}</small><a class="btn btn-line sm" href="#home">${esc(tr("pg_home"))}</a></div>`;
    const who = ck.user ? `<div class="ck-user"><i class="ok">✓</i><span>${esc(tr("ck_signed"))} <b>${esc(ck.user)}</b></span><button class="lnk" data-ck="out">${esc(tr("ck_out"))}</button></div>`
      : ck.mode === "guest" ? `<div class="ck-f"><label><span>${esc(tr("ac_first"))} *</span><input data-v="name" value="${esc(ck.name)}" autocomplete="given-name"></label><label><span>${esc(tr("ac_last"))}</span><input data-v="last" value="${esc(ck.last || "")}" autocomplete="family-name"></label><label><span>${esc(tr("ck_phone"))} *</span>${telField('data-v="phone"', ck.phone)}</label><label class="full"><span>${esc(tr("ck_email"))}</span><input data-v="email" value="${esc(ck.email)}" type="email" autocomplete="email" dir="ltr"></label></div>`
      : `<div class="ck-two"><a class="ck-opt" href="#account"><b>${esc(tr("ck_signin"))}</b><small>${esc(tr("ck_signin_s"))}</small></a><button class="ck-opt" data-ck="guest"><b>${esc(tr("ck_guest"))}</b><small>${esc(tr("ck_guest_s"))}</small></button></div>`;
    const cs = CITIES[ck.country] || [], tre = plan.size > 0, prod = shop.size > 0;
    if (!ck.city && cs.length) ck.city = cs[0];
    const pays = ["card", "applepay"].concat(ck.country === "GB" ? ["klarna"] : ["tabby", "tamara", "cod"]).concat(["clinic"]);
    if (!pays.includes(ck.pay)) ck.pay = "card";
    return `<div class="ck gcard" id="ck"><h3 class="ck-h">${esc(tr("ck_title"))}</h3>
      <div class="ck-s"><div class="ck-n"><b>1</b>${esc(tr("ck_s1"))}</div>${who}</div>
      <div class="ck-s"><div class="ck-n"><b>2</b>${esc(tr(prod ? "ck_s2" : "ck_s2b"))}</div>
        <div class="ck-f"><label><span>${esc(tr("ck_country"))}</span><select data-v="country">${["GB", "SA", "AE"].map(c => `<option value="${c}"${c === ck.country ? " selected" : ""}>${esc(tr("cty_" + c))}</option>`).join("")}</select></label>
        <label><span>${esc(tr("ck_city"))} *</span><select data-v="city"><option value="">${esc(tr("ck_city_p"))}</option>${cs.map(c => `<option value="${c}"${c === ck.city ? " selected" : ""}>${esc(cityName(ck.country, c))}</option>`).join("")}<option value="other"${ck.city === "other" ? " selected" : ""}>${esc(tr("ck_other"))}</option></select></label></div>
        ${prod ? `<div class="ck-chips">${["delivery", "pickup"].map(m => `<button class="chip" data-m="${m}" aria-pressed="${ck.method === m}">${esc(tr("ck_" + m))}</button>`).join("")}</div>
        ${ck.method === "delivery" ? `${ck.user ? `<div class="ck-saved"><small>${lang === "ar" ? "عناوينك المحفوظة" : "Saved addresses"}</small><div>${[["🏠", lang === "ar" ? "المنزل" : "Home"], ["💼", lang === "ar" ? "العمل" : "Work"]].map(([i, n], k) => `<button type="button" class="ck-sv" data-saved="${k}"><b>${i} ${esc(n)}</b><small>${esc(k ? (lang === "ar" ? "العليا · شارع التحلية" : "Olaya · Tahlia St") : (lang === "ar" ? "الملقا · شارع أنس بن مالك" : "Al Malqa · Anas Bin Malik Rd"))}</small></button>`).join("")}</div><small class="ck-demo">${lang === "ar" ? "عناوين تجريبية" : "Sample addresses"}</small></div>` : ""}
          <div class="ck-f ck-addr"><div class="full ck-loc"><span>${esc(tr("ck_addr"))}</span><button type="button" class="lnk" id="ckLoc">⌖ ${lang === "ar" ? "استخدم موقعي الحالي" : "Use my location"}</button></div>
          ${(() => { const ds = DIST[ck.city] || []; const lab = `<span>${lang === "ar" ? "الحي / المنطقة" : "Area / district"} <em class="req">*</em></span>`;
            return ds.length ? `<label>${lab}<select data-v="a_distSel"><option value="">${lang === "ar" ? "اختر الحي" : "Choose area"}</option>${ds.map(d => `<option value="${esc(d[0])}"${ck.a_distSel === d[0] ? " selected" : ""}>${esc(lang === "ar" ? d[1] : d[0])}</option>`).join("")}<option value="__other"${ck.a_distSel === "__other" ? " selected" : ""}>${lang === "ar" ? "حي آخر…" : "Other area…"}</option></select>${ck.a_distSel === "__other" ? `<input data-v="a_dist" value="${esc(ck.a_dist || "")}" placeholder="${lang === "ar" ? "اكتب اسم الحي" : "Type the area"}" style="margin-top:8px">` : ""}</label>`
              : `<label>${lab}<input data-v="a_dist" value="${esc(ck.a_dist || "")}" autocomplete="address-level3"></label>`; })()}
          <label><span>${lang === "ar" ? "اسم الشارع" : "Street"} <em class="req">*</em></span><input data-v="a_st" value="${esc(ck.a_st || "")}" autocomplete="address-line1"></label>
          <label><span>${lang === "ar" ? "رقم المبنى / الفيلا" : "Building / house no."} <em class="req">*</em></span><input data-v="a_bld" value="${esc(ck.a_bld || "")}" inputmode="numeric" dir="ltr"></label>
          <label><span>${lang === "ar" ? "الشقة / الدور" : "Flat / floor"} <em class="optl">${lang === "ar" ? "اختياري" : "optional"}</em></span><input data-v="a_apt" value="${esc(ck.a_apt || "")}" dir="ltr"></label>
          <label><span>${ck.country === "GB" ? (lang === "ar" ? "الرمز البريدي" : "Postcode") : (lang === "ar" ? "الرمز البريدي / العنوان الوطني" : "Postal code / national address")} ${ck.country === "GB" ? '<em class="req">*</em>' : `<em class="optl">${lang === "ar" ? "اختياري" : "optional"}</em>`}</span><input data-v="a_zip" value="${esc(ck.a_zip || "")}" dir="ltr" autocomplete="postal-code" placeholder="${ck.country === "GB" ? "SW1A 1AA" : ck.country === "SA" ? "RRRD2929" : ""}"></label>
          <label><span>${lang === "ar" ? "علامة مميزة" : "Landmark"} <em class="optl">${lang === "ar" ? "اختياري" : "optional"}</em></span><input data-v="a_note" value="${esc(ck.a_note || "")}" placeholder="${lang === "ar" ? "مثال: بجوار مسجد…" : "e.g. next to…"}"></label>
          <div class="full ck-chips"><small>${lang === "ar" ? "نوع المكان" : "Place type"}</small>${(lang === "ar" ? ["منزل", "شقة", "فيلا", "مكتب / عمل"] : ["House", "Flat", "Villa", "Office"]).map((t, i) => `<button type="button" class="chip" data-atype="${i}" aria-pressed="${ck.a_type == i}">${esc(t)}</button>`).join("")}</div></div><small class="ck-note">🚚 ${esc(tr("ck_ship_" + ck.country))}</small>` : `<small class="ck-note">📍 ${esc(tr("ck_pick_" + ck.country))}</small>`}` : ""}
        ${tre ? `<small class="ck-note">💉 ${esc(tr("ck_treat_note"))}</small>` : ""}</div>
      <div class="ck-s"><div class="ck-n"><b>3</b>${esc(tr("ck_s3"))}</div>
        <div class="ck-pay">${pays.map(p => `<button class="ck-p" data-p="${p}" aria-pressed="${ck.pay === p}"><i></i><b>${esc(tr("pay_" + p))}</b><small>${esc(tr("pay_" + p + "_s"))}</small></button>`).join("")}</div>
        <small class="ck-note">🔒 ${esc(tr("ck_secure"))}</small></div>
      <p class="ck-err" id="ckErr" hidden></p>
      <button class="btn btn-coral ck-send" id="ckSend">${esc(tr("ck_send"))} ↗</button><small class="ck-demo">${esc(tr("ck_demo"))}</small></div>`;
  }
  /* searchable dropdown that replaces a native <select> (keeps the select as the source of truth) */
  function niceSelect(sel) { if (!sel || sel.dataset.nice) return; sel.dataset.nice = 1; sel.classList.add("ns-native");
    const box = document.createElement("div"); box.className = "ns"; sel.after(box);
    const opts = () => [...sel.options]; const cur = () => sel.options[sel.selectedIndex];
    const draw = () => { const c = cur(); box.innerHTML = `<button type="button" class="ns-btn${c && c.value ? "" : " ph"}" aria-haspopup="listbox"><span>${esc(c ? c.text : "")}</span><i aria-hidden="true">⌄</i></button>`;
      $(".ns-btn", box).onclick = e => { e.preventDefault(); open(); }; };
    const open = () => { if ($(".ns-pop", box)) { close(); return; } $$(".ns-pop").forEach(p => p.remove());
      box.insertAdjacentHTML("beforeend", `<div class="ns-pop" role="listbox">${opts().length > 6 ? `<input class="ns-q" type="search" placeholder="${esc(lang === "ar" ? "ابحث…" : "Search…")}" autocomplete="off">` : ""}<div class="ns-list"></div></div>`); box.classList.add("open");
      const L = $(".ns-list", box), q = $(".ns-q", box);
      const list = v => { v = norm(v || ""); const os = opts().filter(o => o.value && (!v || norm(o.text).includes(v)));
        L.innerHTML = os.map(o => `<button type="button" role="option" data-nv="${esc(o.value)}" aria-selected="${o.value === sel.value}">${esc(o.text)}${o.value === sel.value ? "<b>✓</b>" : ""}</button>`).join("") || `<p>${esc(tr("sr_none"))}</p>`;
        $$("[data-nv]", L).forEach(b => b.onclick = () => { sel.value = b.dataset.nv; close(); draw(); sel.dispatchEvent(new Event("change", { bubbles: true })); }); };
      list(""); if (q) { q.oninput = () => list(q.value); setTimeout(() => q.focus({ preventScroll: true }), 20); }
      const on = L.querySelector("[aria-selected=true]"); if (on) on.scrollIntoView({ block: "nearest" });
      setTimeout(() => document.addEventListener("click", function off(ev) { if (!box.contains(ev.target)) { close(); document.removeEventListener("click", off); } }), 0); };
    const close = () => { const p = $(".ns-pop", box); if (p) p.remove(); box.classList.remove("open"); };
    draw(); }
  { let nq = 0; new MutationObserver(() => { if (nq) return; nq = requestAnimationFrame(() => { nq = 0; $$("select:not([data-nice])").forEach(niceSelect); }); }).observe(document.documentElement, { subtree: true, childList: true }); }
  document.addEventListener("click", e => { const b = e.target.closest("[data-notify]"); if (!b) return; e.preventDefault(); b.classList.add("on"); b.disabled = true; b.textContent = lang === "ar" ? "✓ تم" : "✓ Done"; toast(lang === "ar" ? "سنُعلمك فور توفّره" : "We’ll let you know when it’s available"); });
  function bindCk() { const r = $("#ck"); if (!r) return; bindTel(r, () => renderCartPage()); $$("select", r).forEach(niceSelect);
    $$("[data-v]", r).forEach(i => i.addEventListener(i.tagName === "SELECT" ? "change" : "input", () => { ck[i.dataset.v] = i.value; if (i.dataset.v === "country") { ck.city = ""; ck.a_distSel = ""; renderCartPage(); }
      else if (i.dataset.v === "city") { ck.a_distSel = ""; ck.a_dist = ""; renderCartPage(); }
      else if (i.dataset.v === "a_distSel") { if (i.value !== "__other") { const d = (DIST[ck.city] || []).find(x => x[0] === i.value); ck.a_dist = d ? (lang === "ar" ? d[1] : d[0]) : ""; } else ck.a_dist = ""; renderCartPage(); } }));
    $$("[data-atype]", r).forEach(b => b.onclick = () => { ck.a_type = +b.dataset.atype; renderCartPage(); });
    $$("[data-saved]", r).forEach(b => b.onclick = () => { const k = +b.dataset.saved; Object.assign(ck, k ? { country: "SA", city: "riyadh", a_distSel: "Al Olaya", a_dist: lang === "ar" ? "العليا" : "Al Olaya", a_st: lang === "ar" ? "شارع التحلية" : "Tahlia St", a_bld: "4521", a_apt: "", a_type: 3 } : { country: "SA", city: "riyadh", a_distSel: "Al Malqa", a_dist: lang === "ar" ? "الملقا" : "Al Malqa", a_st: lang === "ar" ? "شارع أنس بن مالك" : "Anas Bin Malik Rd", a_bld: "7834", a_apt: "", a_type: 2 }); renderCartPage(); toast("✓"); });
    const lb = $("#ckLoc", r); if (lb) lb.onclick = () => toast(lang === "ar" ? "تحديد الموقع يتفعّل عند الإطلاق — اكتب العنوان يدويًا الآن" : "Location lookup goes live at launch — please type the address for now");
    $$("[data-ck]", r).forEach(b => b.onclick = () => { if (b.dataset.ck === "guest") ck.mode = "guest"; if (b.dataset.ck === "out") { ck.user = null; ck.mode = ""; } renderCartPage(); });
    $$("[data-m]", r).forEach(b => b.onclick = () => { ck.method = b.dataset.m; renderCartPage(); });
    $$("[data-p]", r).forEach(b => b.onclick = () => { ck.pay = b.dataset.p; renderCartPage(); });
    const s = $("#ckSend"); if (s) s.onclick = () => { const e = $("#ckErr");
      const miss = !ck.user && !(ck.mode === "guest" && ck.name.trim() && ck.phone.trim().length >= 7) ? "ck_e1" : !ck.city ? "ck_e2" : (ck.method === "delivery" && shop.size && (!(ck.a_dist || "").trim() || !(ck.a_st || "").trim() || !(ck.a_bld || "").trim() || (ck.country === "GB" && !(ck.a_zip || "").trim()))) ? "ck_e3" : "";
      if (miss) { e.textContent = tr(miss); e.hidden = false; return; } ck.done = true; renderCartPage(); }; }
  /* hero: crossfading photo stack + floating mini photos */
  function heroSlides() { const arch = $(".hx-media .arch"); if (!arch || arch.dataset.hs) return; arch.dataset.hs = 1;
    const ids = ["aw3", "hydra", "whitening", "cristal", "filler", "venus", "microneedle", "laserhair", "lips", "veneers"].filter(id => tById(id) && tImg(id)).slice(0, 6);
    if (ids.length < 3) return; const media = arch.closest(".hx-media"); media.classList.add("hx2"); const bd = $(".hx-badge", media); if (bd) arch.appendChild(bd);
    const cap = id => { const t = tById(id), p = t.price && t.price[cur]; return `<small>${esc(tr("c_" + t.cat))}</small><b>${esc(tr("t_" + id))}</b>${p ? `<span>${esc(tr("from"))} ${esc(money(p))}</span>` : ""}`; };
    arch.insertAdjacentHTML("beforeend", `<div class="hs-stack">${ids.map((id, n) => `<div class="hs-s${n ? "" : " on"}">${pic(tImg(id), tById(id).cat, "hs-img", "(max-width: 900px) 80vw, 560px")}</div>`).join("")}</div>
      <div class="hs-bars">${ids.map((_, n) => `<i class="${n ? "" : "on"}"><em></em></i>`).join("")}</div>
      <a class="hs-card" href="#t-${ids[0]}" id="hsCard">${cap(ids[0])}<i class="hs-go">↗</i></a>`);
    media.insertAdjacentHTML("beforeend", `<div class="hs-rail">${ids.map((id, n) => `<button class="hs-th${n ? "" : " on"}" data-hs="${n}" aria-label="${esc(tr("t_" + id))}">${pic(tImg(id), tById(id).cat, "hs-mini", "90px")}</button>`).join("")}</div>`);
    let i = 0; const S2 = $$(".hs-s", arch), B = $$(".hs-bars i", arch), TH = $$(".hs-th", media), card = $("#hsCard");
    const show = n => { S2[i].classList.remove("on"); B.forEach((x, k) => { x.classList.toggle("done", k < n); x.classList.remove("on"); }); TH[i].classList.remove("on"); i = n; S2[i].classList.add("on"); void B[i].offsetWidth; B[i].classList.add("on"); TH[i].classList.add("on"); card.href = "#t-" + ids[i]; card.innerHTML = cap(ids[i]) + '<i class="hs-go">↗</i>'; card.classList.remove("in"); void card.offsetWidth; card.classList.add("in"); };
    TH.forEach(t => t.onclick = () => { show(+t.dataset.hs); clearInterval(heroSlides.t); heroSlides.t = setInterval(tick, 4200); });
    const tick = () => { if (document.hidden || page !== "home") return; show((i + 1) % S2.length); };
    heroSlides.t = setInterval(tick, 4200); }
  let dashTab = "home";
  let dashMetric = "", dashProg = "body", dashDev = { apple: 1 };
  function dashHTML() {
    const A = lang === "ar", D = (en, ar) => A ? ar : en, first = String(ck.user).split(" ")[0], last = String(ck.user).split(" ").slice(1).join(" ");
    const T = id => tr("t_" + id), doc = tr("dm_doc_n");
    const ico = {
      home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
      journey: '<path d="M4 19c4 0 4-6 8-6s4-6 8-6"/><circle cx="4" cy="19" r="2"/><circle cx="20" cy="7" r="2"/>',
      med: '<path d="M9 3h6v4h4v6h-4v4H9v-4H5V7h4z"/>',
      metrics: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
      appt: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
      orders: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
      docs: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>',
      msg: '<path d="M4 5h16v11H9l-5 4z"/>',
      devices: '<rect x="7" y="6" width="10" height="12" rx="3"/><path d="M9 6l1-3h4l1 3M9 18l1 3h4l1-3M12 10v2l1.5 1"/>',
      profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
      ai: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>' };
    const svg = (k, s = 18) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ico[k]}</svg>`;
    const nav = [["home", D("Overview", "نظرة عامة")], ["ai", D("Ask your file", "اسأل ملفك")], ["journey", D("My journey", "رحلتي")], ["med", D("Medical record", "الملف الطبي")], ["metrics", D("My results", "نتائجي")], ["appt", D("Appointments", "المواعيد")], ["orders", D("Orders", "الطلبات")], ["docs", D("Documents", "المستندات")], ["devices", D("Watch & apps", "الساعة والتطبيقات")], ["msg", D("Care team", "فريق الرعاية")], ["profile", D("Settings", "الإعدادات")]];
    if (!nav.some(n => n[0] === dashTab)) dashTab = "home";
    // sample data (clearly labelled as demo)
    const PG = {
      body: { name: D("Body contouring", "نحت الجسم"), src: "InBody", next: "venus", plan: [["consult", 1, 1, "done"], ["cristal", 4, 4, "done"], ["venus", 1, 4, "now"], ["lymph", 0, 4, "next"]],
        rows: [["04 Oct", 78.4, 31.2, 29.1], ["18 Oct", 77.1, 30.0, 29.4], ["08 Nov", 75.9, 28.6, 29.8], ["29 Nov", 74.8, 27.4, 30.1]],
        mt: { weight: [1, D("Weight", "الوزن"), "kg", -1], fat: [2, D("Body fat", "نسبة الدهون"), "%", -1], muscle: [3, D("Muscle mass", "الكتلة العضلية"), "kg", 1] }, def: "fat",
        tasks: [[1, D("Health questionnaire", "استبيان الحالة الصحية"), D("Completed 02 Oct", "اكتمل 02 أكتوبر")], [0, D("Sign consent for Venus Legacy", "توقيع الموافقة لجلسات Venus Legacy"), D("Before 19 Dec", "قبل 19 ديسمبر")], [0, D("Upload a progress photo", "ارفع صورة متابعة"), D("Private — only your clinician sees it", "خاصة — لا يطّلع عليها إلا أخصائيك")], [0, D("Drink 2 L water the day before", "اشرب لترين من الماء قبل الجلسة بيوم"), D("Aftercare tip", "نصيحة رعاية")]] },
      skin: { name: D("Skin renewal", "تجديد البشرة"), src: D("Skin scan", "فحص البشرة"), next: "morpheus", plan: [["consult", 1, 1, "done"], ["hydra", 3, 3, "done"], ["morpheus", 1, 3, "now"], ["peel", 0, 2, "next"]],
        rows: [["06 Oct", 48, 62, 41], ["27 Oct", 55, 66, 38], ["17 Nov", 61, 71, 35], ["01 Dec", 66, 74, 33]],
        mt: { hyd: [1, D("Hydration", "الترطيب"), "/100", 1], tex: [2, D("Texture", "ملمس البشرة"), "/100", 1], pig: [3, D("Pigmentation", "التصبغات"), "/100", -1] }, def: "hyd",
        tasks: [[1, D("Skin questionnaire", "استبيان البشرة"), D("Completed 06 Oct", "اكتمل 06 أكتوبر")], [0, D("SPF 50 every morning", "واقي شمس SPF 50 كل صباح"), D("Daily — 3/7 this week", "يوميًا — 3 من 7 هذا الأسبوع")], [0, D("Stop retinol 5 days before", "أوقف الريتينول قبل 5 أيام"), D("Before 19 Dec", "قبل 19 ديسمبر")], [0, D("Upload a face photo (no make-up)", "ارفع صورة للوجه بدون مكياج"), D("Same light as last time", "بنفس الإضاءة السابقة")]] },
      weight: { name: D("Medical weight programme", "برنامج إنقاص الوزن الطبي"), src: D("Weekly check-in", "المتابعة الأسبوعية"), next: "weightplan", plan: [["weightassess", 1, 1, "done"], ["weightplan", 3, 6, "now"], ["lymph", 0, 4, "next"]],
        rows: [["W1", 96.2, 108, 5200], ["W4", 93.1, 104, 6800], ["W8", 89.6, 100, 7900], ["W12", 86.4, 96, 8600]],
        mt: { weight: [1, D("Weight", "الوزن"), "kg", -1], waist: [2, D("Waist", "محيط الخصر"), "cm", -1], steps: [3, D("Daily steps", "الخطوات اليومية"), "", 1] }, def: "weight",
        tasks: [[1, D("Weekly weigh-in", "الوزن الأسبوعي"), D("Done this morning", "تم صباحًا")], [0, D("8,000 steps today", "8,000 خطوة اليوم"), D("Synced from your watch", "من ساعتك")], [0, D("Log water — 2.5 L", "سجّل الماء — 2.5 لتر"), D("1.4 L so far", "1.4 لتر حتى الآن")], [0, D("Book your month-3 review", "احجز مراجعة الشهر الثالث"), D("With your clinician", "مع أخصائيك")]] } };
    const PGc = PG[dashProg] || PG.body, ib = PGc.rows, MT = PGc.mt; if (!MT[dashMetric]) dashMetric = PGc.def;
    const [mi, mlab, mu, dir] = MT[dashMetric], vals = ib.map(r => r[mi]), lo = Math.min(...vals), hi = Math.max(...vals), pad = (hi - lo) * .35 || 1;
    const px = i => 20 + i * (300 / (ib.length - 1)), py = v => 118 - (v - (lo - pad)) / ((hi + pad) - (lo - pad)) * 96;
    const line = vals.map((v, i) => `${i ? "L" : "M"}${px(i).toFixed(1)} ${py(v).toFixed(1)}`).join(" ");
    const area = line + ` L${px(ib.length - 1)} 130 L${px(0)} 130 Z`;
    const fmtV = v => v >= 1000 ? Math.round(v).toLocaleString("en-GB") : (Number.isInteger(v) ? String(v) : v.toFixed(1)); const delta = (vals[vals.length - 1] - vals[0]), dTxt = (delta > 0 ? "+" : "−") + fmtV(Math.abs(delta)) + " " + mu;
    const good = dir > 0 ? delta > 0 : delta < 0;
    const chart = (big) => `<div class="pp-chart${big ? " big" : ""}"><div class="pp-seg">${Object.entries(MT).map(([k, m]) => `<button data-mt="${k}" aria-pressed="${k === dashMetric}">${esc(m[1])}</button>`).join("")}</div>
      <div class="pp-chart-h"><b dir="ltr">${fmtV(vals[vals.length - 1])}<small>${mu}</small></b><span class="pp-delta ${good ? "up" : "dn"}" dir="ltr">${dTxt}</span><small>${D("since first visit", "منذ أول زيارة")}</small></div>
      <div class="pp-plot" dir="ltr"><svg viewBox="0 0 340 150" class="pp-svg" preserveAspectRatio="none"><defs><linearGradient id="ppg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".28"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
      ${[0, 1, 2, 3].map(g => `<line x1="0" x2="340" y1="${22 + g * 32}" y2="${22 + g * 32}" class="pp-gl" vector-effect="non-scaling-stroke"/>`).join("")}<path d="${area}" fill="url(#ppg)"/><path d="${line}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>
      ${vals.map((v, i) => `<i class="pp-pt${i === vals.length - 1 ? " last" : ""}" style="left:${(px(i) / 340 * 100).toFixed(2)}%;top:${(py(v) / 150 * 100).toFixed(2)}%"><em>${fmtV(v)}</em></i>`).join("")}</div>
      <div class="pp-axis" dir="ltr">${ib.map(r => `<span>${r[0]}</span>`).join("")}</div></div>`;
    const plan = PGc.plan;
    const totS = plan.reduce((a, p) => a + p[2], 0), doneS = plan.reduce((a, p) => a + p[1], 0), pct = Math.round(doneS / totS * 100);
    const ring = (p, s = 132) => `<div class="pp-ring" style="--s:${s}px"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="pp-ring-bg"/><circle cx="60" cy="60" r="52" class="pp-ring-fg" stroke-dasharray="326.7" stroke-dashoffset="${326.7 * (1 - p / 100)}" transform="rotate(-90 60 60)"/></svg><b dir="ltr">${p}%</b><small>${doneS}/${totS} ${esc(tr("sessions"))}</small></div>`;
    const stepper = `<ol class="pp-steps">${plan.map(([id, d, n, s], i) => `<li class="${s}"><i>${s === "done" ? "✓" : i + 1}</i><div><b>${esc(T(id))}</b><small>${d}/${n} ${esc(tr("sessions"))} · ${s === "done" ? D("Completed", "مكتملة") : s === "now" ? D("In progress", "جارية") : D("Up next", "القادمة")}</small><span class="pp-bar"><em style="width:${d / n * 100}%"></em></span></div></li>`).join("")}</ol>`;
    const tasks = PGc.tasks;
    const taskHTML = `<ul class="pp-tasks">${tasks.map(([d, t, s], i) => `<li><button class="pp-chk${d ? " on" : ""}" data-tk="${i}" aria-pressed="${!!d}">✓</button><div><b>${esc(t)}</b><small>${esc(s)}</small></div></li>`).join("")}</ul>`;
    const nextAppt = `<div class="pp-card pp-next"><div class="pp-k">${D("Next appointment", "موعدك القادم")}<span class="pp-pill live">${D("in 5 days", "بعد 5 أيام")}</span></div>
      <div class="pp-next-b"><div class="pp-date" dir="ltr"><small>DEC</small><b>19</b><small>SAT</small></div><div><h3>${esc(T(PGc.next))}</h3><p dir="ltr" class="pp-time">11:30 – 12:15</p><p class="pp-mut">${esc(doc)} · ${D("Rebody, Room 2", "ريبودي، غرفة 2")}</p></div></div>
      <div class="pp-acts"><button class="btn btn-coral sm" data-book="${PGc.next}">${D("Reschedule", "تغيير الموعد")}</button><button class="btn btn-line sm" data-toast="cal">${D("Add to calendar", "أضف للتقويم")}</button><button class="btn btn-line sm" data-toast="dir">${D("Directions", "الاتجاهات")}</button></div></div>`;
    const orders = [["RB-2043", D("29 Nov", "29 نوفمبر"), tr("pr_marine"), money((C.prime.find(p => p.id === "marine") || { price: {} }).price[cur] || 0), 3], ["RB-2041", D("12 Nov", "12 نوفمبر"), tr("xb_light"), money((C.xoffers.find(o => o.id === "light") || { price: {} }).price[cur] || 0), 4]];
    const ost = [D("Placed", "تم الطلب"), D("Packed", "تم التجهيز"), D("Shipped", "تم الشحن"), D("Delivered", "تم التوصيل")];
    const orderCard = ([no, dt, nm, pr, s]) => `<div class="pp-order"><div class="pp-order-h"><div><b>${esc(nm)}</b><small dir="ltr">#${no} · ${esc(dt)}</small></div><span class="pp-price">${esc(pr)}</span></div><ol class="pp-track">${ost.map((l, i) => `<li class="${i < s ? "on" : ""}"><i></i><small>${esc(l)}</small></li>`).join("")}</ol><div class="pp-acts"><a class="btn btn-line sm" href="#prime">${D("Buy again", "اطلب مرة أخرى")}</a><button class="lnk" data-toast="inv">${D("Invoice", "الفاتورة")} ↓</button></div></div>`;
    const MO = A ? ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"] : ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const fmtD = iso => { const [y, m, d] = iso.split("-").map(Number); return d + " " + MO[m - 1]; };
    // per-programme sample records (ISO dates so the record timeline can sort them)
    const DOCS = { body: [["2026-10-04", D("Service plan", "خطة خدماتك"), "PDF · 2 " + D("pages", "صفحة")], ["2026-10-18", D("Consent — Cristal Pro", "الموافقة — Cristal Pro"), D("Signed", "موقّعة")], ["2026-11-29", D("InBody report #4", "تقرير InBody رقم 4"), "PDF"], ["2026-11-29", D("Aftercare guide — Venus", "دليل الرعاية بعد Venus"), "PDF"], ["2026-11-29", D("Invoice RB-2043", "فاتورة RB-2043"), "PDF"]],
      skin: [["2026-10-06", D("Service plan", "خطة خدماتك"), "PDF · 2 " + D("pages", "صفحة")], ["2026-11-30", D("Consent — Morpheus8", "الموافقة — Morpheus8"), D("Signed", "موقّعة")], ["2026-12-01", D("Skin scan report #4", "تقرير فحص البشرة رقم 4"), "PDF"], ["2026-12-01", D("Aftercare guide — Morpheus8", "دليل الرعاية بعد Morpheus8"), "PDF"], ["2026-11-29", D("Invoice RB-2043", "فاتورة RB-2043"), "PDF"]],
      weight: [["2026-09-01", D("Service plan", "خطة خدماتك"), "PDF · 2 " + D("pages", "صفحة")], ["2026-09-01", D("Lab results", "نتائج التحاليل"), "PDF"], ["2026-11-17", D("InBody report — week 12", "تقرير InBody — الأسبوع 12"), "PDF"], ["2026-11-17", D("Meal plan — month 3", "الخطة الغذائية — الشهر 3"), "PDF"], ["2026-11-29", D("Invoice RB-2043", "فاتورة RB-2043"), "PDF"]] }[dashProg] || [];
    const docsL = DOCS.map(([iso, n, m]) => [n, m, fmtD(iso)]);
    const docsHTML = `<ul class="pp-docs">${docsL.map(([n, m, d]) => `<li><span class="pp-fi">${svg("docs", 18)}</span><div><b>${esc(n)}</b><small>${esc(m)} · <span dir="ltr">${d}</span></small></div><button class="pp-ib" data-toast="dl" aria-label="${D("Download", "تحميل")}">↓</button></li>`).join("")}</ul>`;
    const VIS = { body: [["2026-11-29", "venus", D("Session 1 of 4 · abdomen. Mild warmth, no redness.", "الجلسة 1 من 4 · البطن. دفء خفيف بدون احمرار.")], ["2026-11-08", "cristal", D("Session 4 of 4 · flanks. Course complete.", "الجلسة 4 من 4 · الجوانب. اكتملت الدورة.")], ["2026-10-18", "cristal", D("Session 2 of 4 · abdomen.", "الجلسة 2 من 4 · البطن.")], ["2026-10-04", "consult", D("Goals agreed, InBody baseline taken, plan written.", "اتفقنا على الأهداف، أخذنا قياس InBody الأساسي، وكتبنا الخطة.")]],
      skin: [["2026-12-01", "morpheus", D("Session 1 of 3 · full face.", "الجلسة 1 من 3 · الوجه كاملًا.")], ["2026-11-17", "hydra", D("Session 3 of 3. Course complete.", "الجلسة 3 من 3. اكتملت الدورة.")], ["2026-10-27", "hydra", D("Session 2 of 3.", "الجلسة 2 من 3.")], ["2026-10-06", "consult", D("Goals agreed, skin scan baseline taken, plan written.", "اتفقنا على الأهداف، أخذنا فحص البشرة الأساسي، وكتبنا الخطة.")]],
      weight: [["2026-11-17", "weightplan", D("Month-3 review · weight and waist.", "مراجعة الشهر الثالث · الوزن ومحيط الخصر.")], ["2026-10-20", "weightplan", D("Month-2 review.", "مراجعة الشهر الثاني.")], ["2026-09-22", "weightplan", D("Programme start · meal and activity plan.", "بداية البرنامج · خطة الأكل والنشاط.")], ["2026-09-01", "weightassess", D("Labs, InBody and clinician review before starting.", "تحاليل وInBody ومراجعة الطبيب قبل البدء.")]] }[dashProg] || [];
    const visits = VIS.map(([iso, id, n]) => [fmtD(iso), id, n]);
    const notes = `<ol class="pp-tl">${visits.map(([d, id, n]) => `<li><time>${d}</time><div><b>${esc(T(id))}</b><p>${esc(n)}</p><small>${esc(doc)}</small></div></li>`).join("")}</ol>`;
    const msgs = [[0, D("Your InBody report from 29 Nov is ready in Documents. Great progress — fat down 3.8% since October.", "تقرير InBody بتاريخ 29 نوفمبر جاهز في المستندات. تقدّم ممتاز — انخفضت نسبة الدهون ⁦3.8%⁩ منذ أكتوبر."), "29 Nov · 14:10"], [1, D("Thanks! Can I move my next session to the afternoon?", "شكرًا! هل يمكنني نقل الجلسة القادمة إلى ما بعد الظهر؟"), "29 Nov · 15:02"], [0, D("Of course — tap Reschedule on your next appointment and pick any free slot.", "بالتأكيد — اضغط «تغيير الموعد» واختر أي وقت متاح."), "29 Nov · 15:20"]];
    const msgHTML = `<div class="pp-chat">${msgs.map(([me, t, w]) => `<div class="pp-bub${me ? " me" : ""}"><p>${esc(t)}</p><small dir="ltr">${w}</small></div>`).join("")}</div><div class="pp-send"><input placeholder="${D("Write to your care team…", "اكتب لفريق الرعاية…")}"><button class="btn btn-coral sm" data-toast="msg">${D("Send", "إرسال")}</button></div>`;
    const vit = [[D("Height", "الطول"), "168", "cm"], [D("Weight", "الوزن"), "74.8", "kg"], ["BMI", "26.5", ""], [D("Blood type", "فصيلة الدم"), "O+", ""]];
    const kv = (rows) => `<dl class="pp-kv">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
    const DEV = [["apple", "Apple Health", "Apple Watch"], ["hc", "Health Connect", "Android · Wear OS"], ["samsung", "Samsung Health", "Galaxy Watch"], ["garmin", "Garmin Connect", "Garmin"], ["fitbit", "Fitbit", "Fitbit · Pixel Watch"], ["oura", "Oura", "Oura Ring"], ["whoop", "WHOOP", "WHOOP"]];
    const devOn = DEV.filter(d => dashDev[d[0]]), devName = devOn.length ? devOn[0][2] : "";
    const WR = { body: [[8432, 10000, D("Steps", "الخطوات"), ""], [7.2, 8, D("Sleep", "النوم"), "h"], [58, 0, D("Resting HR", "نبض الراحة"), "bpm"], [412, 500, D("Active kcal", "سعرات النشاط"), ""]],
      skin: [[6120, 8000, D("Steps", "الخطوات"), ""], [6.4, 8, D("Sleep", "النوم"), "h"], [62, 0, D("Resting HR", "نبض الراحة"), "bpm"], [3, 0, D("UV index now", "مؤشر UV الآن"), ""]],
      weight: [[8600, 8000, D("Steps", "الخطوات"), ""], [7.5, 8, D("Sleep", "النوم"), "h"], [64, 0, D("Resting HR", "نبض الراحة"), "bpm"], [538, 500, D("Active kcal", "سعرات النشاط"), ""]] }[dashProg] || [];
    const wk = [6200, 7900, 8400, 5600, 9100, 10400, 8432], wd = A ? ["س", "ح", "ن", "ث", "ر", "خ", "ج"] : ["S", "S", "M", "T", "W", "T", "F"];
    const wear = big => devOn.length ? `<section class="pp-card pp-wear"><div class="pp-k">${D("Today from your watch", "اليوم من ساعتك")}<span class="pp-pill live">${esc(devName)} · ${D("synced 4 min ago", "مزامنة قبل 4 دقائق")}</span></div>
      <div class="pp-wr">${WR.map(([v, g, l, u]) => { const pc = g ? Math.min(100, v / g * 100) : 100; return `<div class="pp-wri"><div class="pp-mini" style="--p:${pc}"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" class="bg"/><circle cx="22" cy="22" r="18" class="fg" stroke-dasharray="113.1" stroke-dashoffset="${113.1 * (1 - pc / 100)}" transform="rotate(-90 22 22)"/></svg></div><div><b dir="ltr">${v >= 1000 ? v.toLocaleString("en-GB") : v}<small>${u}</small></b><small>${esc(l)}${g ? ` · <span dir="ltr">${D("goal", "الهدف")} ${g >= 1000 ? g.toLocaleString("en-GB") : g}</span>` : ""}</small></div></div>`; }).join("")}</div>
      ${big ? `<div class="pp-week"><small>${D("Steps this week", "خطوات الأسبوع")}</small><div class="pp-bars" dir="ltr">${wk.map((v, i) => `<div><i style="height:${v / 11000 * 100}%" class="${v >= 8000 ? "hit" : ""}"></i><small>${wd[i]}</small></div>`).join("")}</div></div>` : ""}
      <p class="pp-mut">${D("Your clinician sees these trends at your next review. You choose what to share.", "يطّلع أخصائيك على هذه المؤشرات في المراجعة القادمة — وأنت من يختار ما تشاركه.")}</p></section>`
      : `<section class="pp-card pp-wear pp-wear-off"><div class="pp-k">${D("Connect your watch", "اربط ساعتك")}</div><p class="pp-mut">${D("Link Apple Health, Garmin, Fitbit or Oura so your plan adapts to your steps, sleep and heart rate.", "اربط Apple Health أو Garmin أو Fitbit أو Oura لتتكيّف خطتك مع خطواتك ونومك ونبضك.")}</p><button class="btn btn-coral sm" data-dt="devices">${D("Connect a device", "اربط جهازًا")}</button></section>`;
    const card = (title, inner, cls = "", extra = "") => `<section class="pp-card ${cls}"><div class="pp-k">${title}${extra}</div>${inner}</section>`;
    /* ===== FILE-X (14 Dec 2026, طارق): bento overview, detailed results, records timeline, calendar. Sample data only. ===== */
    const MAP = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Rebody Clinic, King Abdullah Road, Al-Ahsa");
    const askB = (q, l) => `<button type="button" class="fx-ask" data-fx-ask="${esc(q)}" title="${esc(q)}" aria-label="${esc(q)}">${svg("ai", 14)}<span>${esc(l || D("Ask", "اسأل"))}</span></button>`;
    const fxH = (t, extra = "", q = "") => `<div class="fx-h"><h4>${t}</h4>${extra}${q ? askB(q) : ""}</div>`;
    const nVal = v => v >= 1000 ? Math.round(v) : v, dec = v => (v >= 1000 || Number.isInteger(v)) ? 0 : 1;
    const cnt = (v, cls = "") => `<b class="fx-num ${cls}" dir="ltr" data-fx-count="${nVal(v)}" data-fx-dec="${dec(v)}">${fmtV(v)}</b>`;
    const TG = { body: { weight: [70, 74], fat: [24, 28], muscle: [29.5, 32] }, skin: { hyd: [70, 90], tex: [70, 90], pig: [0, 30] }, weight: { weight: [78, 84], waist: [84, 94], steps: [8000, 12000] } };
    const ISO = { body: ["2026-10-04", "2026-10-18", "2026-11-08", "2026-11-29"], skin: ["2026-10-06", "2026-10-27", "2026-11-17", "2026-12-01"], weight: ["2026-09-01", "2026-09-22", "2026-10-20", "2026-11-17"] }[dashProg] || [];
    const [tlo, thi] = (TG[dashProg] || {})[dashMetric] || [lo, hi], lastV = vals[vals.length - 1], first0 = vals[0];
    const rLab = v => fmtV(v);
    const st = lastV < tlo ? "below" : lastV > thi ? "above" : "in";
    const stTxt = { in: D("Within your target range", "داخل النطاق المستهدف"), above: D("Above your target range", "أعلى من النطاق المستهدف"), below: D("Below your target range", "أقل من النطاق المستهدف") }[st];
    // range bar
    const smin0 = Math.min(tlo, lo), smax0 = Math.max(thi, hi), sp = (smax0 - smin0) || 1, smin = Math.max(0, smin0 - sp * .3), smax = smax0 + sp * .3;
    const ps = v => ((v - smin) / (smax - smin) * 100).toFixed(2);
    const rangeBar = `<div class="fx-range" dir="ltr"><span class="fx-rz" style="left:${ps(tlo)}%;width:${(ps(thi) - ps(tlo)).toFixed(2)}%"></span><i class="fx-rm" style="left:${ps(lastV)}%"></i></div>
      <div class="fx-rl" dir="ltr"><span style="left:${ps(tlo)}%">${rLab(tlo)}</span><span style="left:${ps(thi)}%">${rLab(thi)}</span></div>`;
    // history chart with a dashed target band
    const ylo = Math.min(lo, tlo), yhi = Math.max(hi, thi), yp = (yhi - ylo) * .25 || 1, py2 = v => 128 - (v - (ylo - yp)) / ((yhi + yp) - (ylo - yp)) * 108;
    const pxM = i => A ? 340 - px(i) : px(i); // Arabic: time runs right→left like the date axis, so the latest point sits over the latest date
    const line2 = vals.map((v, i) => `${i ? "L" : "M"}${pxM(i).toFixed(1)} ${py2(v).toFixed(1)}`).join(" ");
    const hist = `<div class="pp-chart big fx-hist"><div class="pp-plot" dir="ltr"><svg viewBox="0 0 340 150" class="pp-svg" preserveAspectRatio="none">
      <rect x="0" width="340" y="${py2(thi).toFixed(1)}" height="${(py2(tlo) - py2(thi)).toFixed(1)}" class="fx-band"/>
      <line x1="0" x2="340" y1="${py2(thi).toFixed(1)}" y2="${py2(thi).toFixed(1)}" class="fx-bandl" vector-effect="non-scaling-stroke"/><line x1="0" x2="340" y1="${py2(tlo).toFixed(1)}" y2="${py2(tlo).toFixed(1)}" class="fx-bandl" vector-effect="non-scaling-stroke"/>
      <path d="${line2} L${pxM(ib.length - 1)} 150 L${pxM(0)} 150 Z" fill="url(#ppg)" class="fx-area"/><path d="${line2}" pathLength="1" class="fx-draw" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
      <defs><linearGradient id="ppg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".22"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs></svg>
      ${vals.map((v, i) => `<i class="pp-pt${i === vals.length - 1 ? " last" : ""}" style="left:${(pxM(i) / 340 * 100).toFixed(2)}%;top:${(py2(v) / 150 * 100).toFixed(2)}%"><em dir="ltr">${fmtV(v)}</em></i>`).join("")}</div>
      <div class="pp-axis" dir="${A ? "rtl" : "ltr"}">${ISO.map(d => `<span dir="auto">${fmtD(d)}</span>`).join("")}</div>
      <p class="fx-legend"><i class="fx-lg-band"></i>${D("Target range set with your specialist", "النطاق المستهدف المتفق عليه مع أخصائيك")}</p></div>`;
    // local, plain-language explanation built only from these numbers
    const muA = A ? ({ kg: "كجم", cm: "سم" }[mu] || mu) : mu, u2 = muA ? (/^[%/]/.test(muA) ? muA : " " + muA) : "", L2 = v => `<span dir="ltr">${fmtV(v)}${u2}</span>`, dd = Math.abs(lastV - first0), per = dd / Math.max(1, vals.length - 1);
    const isPts = /^[%/]/.test(mu), lam = s => /^ال/.test(s) ? "لل" + s.slice(2) : "ل" + s;
    const Dl = v => { if (!isPts || (!A && mu === "%")) return L2(v); const s = fmtV(v), n = +s; return A ? `<span dir="ltr">${s}</span> ${Number.isInteger(n) && n >= 3 && n <= 10 ? "نقاط" : "نقطة"}` : `${s} ${n === 1 ? "point" : "points"}`; };
    const towards = st === "in" ? true : st === "above" ? lastV < vals[vals.length - 2] : lastV > vals[vals.length - 2];
    const expl = A
      ? `آخر قراءة ${esc(lam(mlab))} كانت <b>${L2(lastV)}</b> بتاريخ ${fmtD(ISO[ISO.length - 1])}. من أول قياس (${fmtD(ISO[0])}) ${lastV < first0 ? "نزلت" : "ارتفعت"} <b>${Dl(dd)}</b> على ${vals.length} قياسات، يعني تقريبًا ${Dl(per)} بين كل قياس واللي بعده. ${st === "in" ? `القراءة الحين داخل النطاق المستهدف اللي اتفقت عليه مع أخصائيك، بين ${L2(tlo)} و${L2(thi)}.` : `القراءة الحين ${st === "above" ? "أعلى" : "أقل"} من النطاق المستهدف (بين ${L2(tlo)} و${L2(thi)}) بفرق ${Dl(st === "above" ? lastV - thi : tlo - lastV)}.`} ${towards ? "وآخر قياس ماشي باتجاه هدف خطتك." : "وأخصائيك يراجع معك هذا الرقم في جلستك الجاية."}`
      : `Your latest ${esc(mlab.toLowerCase())} reading is <b>${L2(lastV)}</b> (${fmtD(ISO[ISO.length - 1])}). Since your first reading (${fmtD(ISO[0])}) it has ${lastV < first0 ? "gone down" : "gone up"} <b>${Dl(dd)}</b> over ${vals.length} readings — about ${Dl(per)} between readings. ${st === "in" ? `It is now inside the target range you agreed with your specialist (${rLab(tlo)}–${rLab(thi)}).` : `It is now ${st === "above" ? "above" : "below"} the target range (${rLab(tlo)}–${rLab(thi)}) by ${Dl(st === "above" ? lastV - thi : tlo - lastV)}.`} ${towards ? "The latest reading is moving towards your plan target." : "Your specialist will go through this number with you at your next visit."}`;
    // records timeline
    const REC = [...VIS.map(([iso, id, n]) => ["v", iso, D("Visit", "زيارة"), T(id), n]),
      ...ISO.map((iso, i) => ["m", iso, D("Reading", "قياس"), PGc.src, Object.values(MT).map(m => { const uu = A ? ({ kg: "كجم", cm: "سم" }[m[2]] || m[2]) : m[2]; return `${m[1]} ${fmtV(ib[i][m[0]])}${uu && !/^[%/]/.test(uu) ? " " + uu : uu}`; }).join(" · ")]),
      ...DOCS.map(([iso, n, m]) => ["d", iso, D("Document", "مستند"), n, m])].sort((a, b) => a[1] < b[1] ? 1 : a[1] > b[1] ? -1 : "vmd".indexOf(a[0]) - "vmd".indexOf(b[0]));
    const recIco = { v: "appt", m: "metrics", d: "docs" };
    const records = `<section class="pp-card fx-rec">${fxH(D("My records", "سجلّي"), "", D("Summarise my visits and documents", "لخّص لي زياراتي ومستنداتي"))}
      <div class="fx-flt" role="tablist">${[["all", D("All", "الكل")], ["v", D("Visits", "الزيارات")], ["m", D("Readings", "القياسات")], ["d", D("Documents", "المستندات")]].map(([k, l], i) => `<button type="button" role="tab" data-fx-flt="${k}" aria-selected="${!i}">${esc(l)}</button>`).join("")}</div>
      <ol class="fx-tl">${REC.map(([k, iso, ty, t, sub]) => `<li data-k="${k}"><span class="fx-tl-i">${svg(recIco[k], 16)}</span><div><small>${esc(ty)} · <time>${fmtD(iso)}</time></small><b>${esc(t)}</b>${sub ? `<p>${esc(sub)}</p>` : ""}</div></li>`).join("")}</ol><button type="button" class="btn btn-line sm fx-tl-more" data-fx-more>${D("Show more", "عرض المزيد")}</button></section>`;
    const lastMsg = msgs[2];
    const bal = totS - doneS;
    const spk = (() => { const W = 160, H = 44, l = Math.min(...vals), h = Math.max(...vals), pd = (h - l) * .25 || 1; const pts = vals.map((v, i) => [(A ? W - 4 - i * ((W - 8) / (vals.length - 1)) : 4 + i * ((W - 8) / (vals.length - 1))), H - 4 - (v - l + pd) / (h - l + 2 * pd) * (H - 8)]);
      return `<svg class="fx-spk" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" dir="ltr" aria-hidden="true"><path d="${pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ")}" pathLength="1" class="fx-draw" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`; })();
    const upActs = (cancel) => `<div class="pp-acts fx-acts"><button class="btn btn-coral sm" data-book="${PGc.next}">${D("Reschedule", "تغيير الموعد")}</button>${cancel ? `<button type="button" class="btn btn-line sm" data-fx-cancel>${D("Cancel", "إلغاء الموعد")}</button>` : ""}<a class="btn btn-line sm" href="${MAP}" target="_blank" rel="noopener">${D("Directions", "الاتجاهات")}</a><button type="button" class="btn btn-line sm" data-fx-ics>${D("Add to calendar", "أضف للتقويم")}</button></div>`;
    const upCore = `<div class="fx-next-b"><div class="fx-date"><small>${D("Sat", "السبت")}</small><b dir="ltr">19</b><small>${D("Dec", "ديسمبر")}</small></div><div><h3>${esc(T(PGc.next))}</h3><p class="fx-time"><span dir="ltr">11:30 – 12:15</span></p><p class="pp-mut">${esc(doc)} · ${D("Rebody, Room 2", "ريبودي، غرفة 2")}</p></div></div>`;
    let body;
    if (dashTab === "journey") body = `<div class="pp-grid g-2-1">${card(D("Treatment plan", "خطة خدماتك"), stepper, "", `<span class="pp-pill">${esc(PGc.name)}</span>`)}${card(D("Overall progress", "التقدم الكلي"), ring(pct, 168) + `<p class="pp-mut pp-c">${D("Plan written by", "الخطة من إعداد")} ${esc(doc)}</p>`, "pp-center")}</div>
      <div class="pp-grid g-2">${card(D("Before your next session", "قبل جلستك القادمة"), taskHTML)}${card(D("Package balance", "رصيد الباقة"), `<div class="pp-bal"><b dir="ltr">${totS - doneS}</b><span>${D("sessions remaining", "جلسات متبقية")}</span></div><p class="pp-mut">${D("Valid until 04 Apr 2027", "صالحة حتى 04 أبريل 2027")}</p><a class="btn btn-line sm" href="#packages">${D("View packages", "تصفّح الباقات")}</a>`)}</div>`;
    else if (dashTab === "med") body = `<div class="pp-grid g-4">${vit.map(([k, v, u]) => `<div class="pp-card pp-vit"><small>${esc(k)}</small><b dir="ltr">${v}<em>${u}</em></b></div>`).join("")}</div>
      <div class="pp-grid g-2">${card(D("Health summary", "الملخص الصحي"), kv([[D("Allergies", "الحساسية"), `<span class="pp-pill ok">${esc(tr("dm_none"))}</span>`], [D("Conditions", "أمراض مزمنة"), `<span class="pp-pill ok">${esc(tr("dm_none"))}</span>`], [D("Medications", "الأدوية الحالية"), esc(tr("dm_none"))], [D("Pregnancy", "الحمل"), D("No", "لا")], [D("Skin type", "نوع البشرة"), "Fitzpatrick III"], [D("Primary clinician", "الأخصائي المتابع"), esc(doc)]]))}
        ${card(D("Consents", "الموافقات"), `<ul class="pp-cons">${[["consult", 1], ["cristal", 1], ["venus", 0]].map(([id, s]) => `<li><b>${esc(T(id))}</b>${s ? `<span class="pp-pill ok">✓ ${D("Signed", "موقّعة")}</span>` : `<button class="pp-pill warn" data-toast="sign">${D("Sign now", "وقّع الآن")}</button>`}</li>`).join("")}</ul>`)}</div>
      <div class="pp-grid g-2-1">${card(D("Clinical notes", "ملاحظات الزيارات"), notes)}${card(D("Progress photos", "صور المتابعة"), `<div class="pp-ph">${[D("Front", "أمام"), D("Side", "جانب"), D("Back", "خلف")].map(l => `<div class="pp-ph-i"><span>🔒</span><small>${esc(l)}</small></div>`).join("")}</div><p class="pp-mut">${D("Private and encrypted — visible only to you and your clinician.", "خاصة ومشفّرة — لا يراها إلا أنت وأخصائيك.")}</p><button class="btn btn-line sm" data-toast="up">${D("Upload photo", "ارفع صورة")}</button>`)}</div>`;
    else if (dashTab === "metrics") body = `<div class="pp-grid g-2-1 fx-mt"><section class="pp-card fx-res fx-ai">${fxH(esc(PGc.src) + " — " + D("detailed result", "نتيجة مفصّلة"), "", D("Explain my " + mlab.toLowerCase() + " result", "اشرح لي نتيجة " + mlab))}
        <div class="pp-seg fx-seg">${Object.entries(MT).map(([k, m]) => `<button data-mt="${k}" aria-pressed="${k === dashMetric}">${esc(m[1])}</button>`).join("")}</div>
        <div class="fx-res-h"><div>${cnt(lastV, "fx-big")}<span class="fx-u">${esc(muA)}</span></div><div class="fx-res-s"><span class="fx-st ${st}">${esc(stTxt)}</span><small>${esc(mlab)} · ${fmtD(ISO[ISO.length - 1])}</small></div></div>
        ${rangeBar}${hist}
        <div class="fx-exp-w"><button type="button" class="fx-explain" data-fx-explain>${svg("ai", 16)}<span>${D("Explain this to me", "اشرح لي")}</span></button><div class="fx-exp" hidden data-fx-text="${esc(expl)}"><p></p><small>${D("Approximate explanation — your specialist is the reference.", "شرح تقريبي — أخصائيك هو المرجع.")}</small></div></div></section>
        <div class="pp-col fx-col">${card(D("Latest reading", "آخر قياس"), kv(Object.values(MT).map(m => [m[1], `<span dir="ltr">${fmtV(ib[ib.length - 1][m[0]])} ${A ? ({ kg: "كجم", cm: "سم" }[m[2]] || m[2]) : m[2]}</span>`])) + `<p class="pp-mut">${esc(PGc.src)} · ${fmtD(ISO[ISO.length - 1])}</p>` + askB(D("How is my progress?", "كيف تقدّمي في " + PGc.src + "؟"), D("Ask about my progress", "اسأل عن تقدّمي")), "fx-side")}${records}</div></div>
      ${wear(true)}`;
    else if (dashTab === "appt") body = `<div class="pp-grid g-2-1"><section class="pp-card fx-up fx-ai">${fxH(D("Upcoming appointment", "موعدك القادم"), `<span class="pp-pill live">${D("in 5 days", "بعد 5 أيام")}</span>`, D("What should I do before my session?", "وش المطلوب مني قبل الجلسة؟"))}${upCore}<div class="fx-meta"><div><small>${D("Duration", "المدة")}</small><b>${D("45 min", "45 دقيقة")}</b></div><div><small>${D("Room", "الغرفة")}</small><b>${D("Room 2", "غرفة 2")}</b></div><button type="button" data-dt="home"><small>${D("Before your session", "قبل جلستك")}</small><b>${tasks.filter(t => !t[0]).length} ${D("to-dos", "مهام")}</b></button></div>${upActs(true)}
        <div class="fx-confirm" hidden role="alertdialog" aria-label="${D("Cancel appointment", "إلغاء الموعد")}"><p>${D("Cancel " + T(PGc.next) + " on Sat 19 Dec?", "تبغى تلغي موعد " + T(PGc.next) + " يوم السبت 19 ديسمبر؟")}</p><div class="pp-acts"><button type="button" class="btn btn-coral sm" data-fx-cancel-yes>${D("Yes, cancel", "نعم، ألغِ الموعد")}</button><button type="button" class="btn btn-line sm" data-fx-cancel-no>${D("Keep it", "لا، خلّ الموعد")}</button></div></div></section>
        ${card(D("Reminders", "التذكير"), `<ul class="pp-sw">${[[1, D("A day before", "قبل الموعد بيوم")], [1, D("2 hours before", "قبل الموعد بساعتين")], [0, D("WhatsApp too", "عبر واتساب أيضًا")]].map(([on, l], i) => `<li><span>${esc(l)}</span><button class="pp-tg${on ? " on" : ""}" data-tg="r${i}" aria-pressed="${!!on}" aria-label="${esc(l)}"><i></i></button></li>`).join("")}</ul><p class="pp-mut">${D("Clinic hours: Saturday to Thursday, 10:00 am to 11:00 pm. Friday closed.", "ساعات العمل: السبت إلى الخميس، 10:00 صباحًا إلى 11:00 مساءً. الجمعة مغلق.")}</p>`)}</div>
      <section class="pp-card fx-calw">${fxH(D("Book a new appointment", "احجز موعدًا جديدًا"), "", D("When is my next visit?", "متى موعدي الجاي؟"))}<div class="fx-cal" id="fxCal"></div></section>
      ${card(D("Past visits", "الزيارات السابقة"), `<ol class="pp-tl">${visits.map(([d, id]) => `<li><time>${d}</time><div><b>${esc(T(id))}</b><small>${esc(doc)} · ${D("Completed", "مكتملة")}</small></div><a class="lnk" href="#t-${id}">${esc(tr("details"))}</a></li>`).join("")}</ol>`)}`;
    else if (dashTab === "orders") body = `${shop.size ? card(D("In your cart", "في سلة المشتريات"), `<p class="pp-mut">${shop.size} ${D("items waiting", "منتجات بانتظارك")}</p><a class="btn btn-coral sm" href="#cart">${esc(tr("cart_view"))}</a>`) : ""}<div class="pp-grid g-2">${orders.map(orderCard).join("")}</div>`;
    else if (dashTab === "devices") body = `${wear(true)}${card(D("Connected apps & devices", "التطبيقات والأجهزة المربوطة"), `<ul class="pp-devs">${DEV.map(([k, n, d]) => `<li><span class="pp-dv">${esc(n.slice(0, 1))}</span><div><b>${esc(n)}</b><small>${esc(d)}</small></div><button class="pp-tg${dashDev[k] ? " on" : ""}" data-dev="${k}" aria-pressed="${!!dashDev[k]}" aria-label="${esc(n)}"><i></i></button></li>`).join("")}</ul><p class="pp-mut">${D("Read-only: we never write to your health apps. Disconnect any time.", "قراءة فقط: لا نعدّل أي شيء في تطبيقاتك الصحية، ويمكنك إلغاء الربط في أي وقت.")}</p>`)}`;
    else if (dashTab === "docs") body = card(D("Your documents", "مستنداتك"), docsHTML, "", `<span class="pp-pill">${docsL.length}</span>`);
    else if (dashTab === "msg") { const now = new Date(), dw = now.getDay(), hm = now.getHours() + now.getMinutes() / 60;
      const HR = [[D("Saturday to Thursday", "السبت إلى الخميس"), D("10:00 am to 11:00 pm", "10:00 صباحًا إلى 11:00 مساءً"), [6, 0, 1, 2, 3, 4], 10, 23], [D("Friday", "الجمعة"), "", [5], 0, 0]];
      const today = HR.find(h => h[2].includes(dw)), open = today && today[4] && hm >= today[3] && hm < today[4];
      const team = [[doc, D("Lead clinician", "الأخصائي المتابع"), "", open ? "on" : "off"], [D("Nurse Lina", "الممرضة لينا"), D("Body treatments", "علاجات الجسم"), D("Sat – Thu · 10am – 11pm", "السبت – الخميس · 10:00 ص – 11:00 م"), open ? "on" : "off"], [D("Concierge desk", "خدمة العملاء"), D("Bookings & orders", "الحجوزات والطلبات"), D("Every day the clinic is open", "جميع أيام عمل العيادة"), open ? "on" : "away"]];
      const avL = n => n === doc ? "Rb" : esc(String(n).replace(/^(Dr\.?|د\.|الممرضة|Nurse)\s*/, "").replace(/^(الفريق|Rebody)\s*/, "").slice(0, 1).toUpperCase());
      body = `<div class="pp-grid g-2-1"><section class="pp-card pp-chatc"><header class="pp-chh"><span class="pp-av lg">${avL(team[0][0])}<i class="st ${team[0][3]}"></i></span><div><b>${esc(team[0][0])}</b><small>${open ? D("Online now", "متصل الآن") : D("Clinic closed · we reply next working day from 10:00", "العيادة مغلقة · نرد في يوم العمل التالي من الساعة 10:00")}</small></div><button class="pp-ib" data-toast="call" aria-label="${D("Call", "اتصال")}">✆</button></header>
        <div class="pp-chat"><div class="pp-day"><span>${D("Saturday 29 Nov", "السبت 29 نوفمبر")}</span></div>${msgs.map(([me, t, w]) => `<div class="pp-bub${me ? " me" : ""}"><p>${esc(t)}</p><small dir="ltr">${w.split(" · ")[1]}${me ? ' <b class="rd">✓✓</b>' : ""}</small></div>`).join("")}<div class="pp-typing"><i></i><i></i><i></i></div></div>
        <div class="pp-quick">${[D("Reschedule my visit", "أبغى أغيّر موعدي"), D("Aftercare question", "سؤال عن العناية بعد الجلسة"), D("Order status", "حالة طلبي"), D("Talk to my specialist", "أبغى أكلّم الأخصائي")].map(q => `<button data-toast="q">${esc(q)}</button>`).join("")}</div>
        <div class="pp-send"><button class="pp-ib" data-toast="att" aria-label="${D("Attach", "إرفاق")}">＋</button><input placeholder="${D("Write to your care team…", "اكتب لفريق الرعاية…")}"><button class="btn btn-coral sm" data-toast="msg">${D("Send", "إرسال")}</button></div>
        <p class="pp-mut pp-safe">⚠︎ ${D("For an urgent medical problem call the clinic or emergency services — messages are not monitored 24/7.", "لأي حالة طبية عاجلة اتصل بالعيادة أو الطوارئ — الرسائل لا تُتابع على مدار الساعة.")}</p></section>
        <div class="pp-col">${card(D("Clinic hours", "ساعات العمل"), `<div class="pp-open ${open ? "on" : "off"}"><i></i><b>${open ? D("Open now", "مفتوح الآن") : D("Closed now", "مغلق الآن")}</b><small dir="ltr">${open ? D("until ", "حتى ") + today[4] + ":00" : D("opens 10:00", "يفتح الساعة 10:00")}</small></div><ul class="pp-hrs">${HR.map(h => `<li class="${h === today ? "today" : ""}"><span>${esc(h[0])}${h === today ? ` <em>${D("Today", "اليوم")}</em>` : ""}</span><b dir="ltr">${h[1] || D("Closed", "مغلق")}</b></li>`).join("")}</ul><p class="pp-mut">${D("Messages sent after hours are answered the next working day.", "يُرَدّ على الرسائل الواردة بعد ساعات العمل في يوم العمل التالي.")}</p>`)}
        ${card(D("Your care team", "فريق رعايتك"), `<ul class="pp-team">${team.map(([n, r, h, st]) => `<li><span class="pp-av">${avL(n)}<i class="st ${st}"></i></span><div><b>${esc(n)}</b><small>${esc(r)}</small>${h ? `<small class="pp-h">🕘 ${esc(h)}</small>` : ""}</div></li>`).join("")}</ul>`)}</div></div>`; }
    else if (dashTab === "profile") body = `<div class="pp-grid g-2">${card(D("Personal details", "بياناتك الشخصية"), `<div class="ck-f"><label><span>${esc(tr("ac_first"))}</span><input value="${esc(first)}"></label><label><span>${esc(tr("ac_last"))}</span><input value="${esc(last)}"></label><label class="full"><span>${esc(tr("ck_phone"))}</span>${telField("", String(ck.contact || "").replace(/^\+\d+\s*/, ""))}</label><label class="full"><span>${esc(tr("ck_email"))}</span><input type="email" dir="ltr"></label></div><button class="btn btn-coral sm" data-toast="save">${D("Save", "حفظ")}</button>`)}
      ${card(D("Notifications & privacy", "الإشعارات والخصوصية"), `<ul class="pp-sw">${[[1, D("Appointment reminders (SMS)", "تذكير بالمواعيد (SMS)")], [1, D("WhatsApp updates", "تحديثات واتساب")], [0, D("Offers by email", "العروض عبر البريد الإلكتروني")], [1, D("Share progress photos with my clinician", "مشاركة صور المتابعة مع الأخصائي المتابع")]].map(([on, l], i) => `<li><span>${esc(l)}</span><button class="pp-tg${on ? " on" : ""}" data-tg="${i}" aria-pressed="${!!on}"><i></i></button></li>`).join("")}</ul><button class="btn btn-line sm" id="acOut">${esc(tr("ck_out"))}</button>`)}</div>`;
    else body = `<div class="fx-bento">
        <section class="pp-card fx-tile fx-next fx-ai">${fxH(D("Next appointment", "موعدك القادم"), `<span class="pp-pill live">${D("in 5 days", "بعد 5 أيام")}</span>`, D("When is my next visit?", "متى موعدي الجاي؟"))}${upCore}<div class="fx-prep"><div class="fx-h"><h4>${D("Before your session", "قبل جلستك")}</h4><span class="pp-pill warn">${tasks.filter(t => !t[0]).length}</span>${askB(D("What should I do before my session?", "وش المطلوب مني قبل الجلسة؟"))}</div>${taskHTML}</div>${upActs(false)}</section>
        <section class="pp-card fx-tile fx-bal">${fxH(D("Package balance", "رصيد الباقة"), "", D("How many sessions left?", "كم جلسة باقية لي؟"))}<div class="fx-kpi">${cnt(bal, "fx-big")}<span>${D("sessions left", "جلسات متبقية")}</span></div><span class="fx-bar"><i style="--w:${pct}%"></i></span><small class="pp-mut">${doneS}/${totS} · ${esc(PGc.name)}</small><small class="pp-mut">${D("Valid until 04 Apr 2027", "صالحة حتى 04 أبريل 2027")}</small></section>
        <section class="pp-card fx-tile fx-last">${fxH(D("Latest reading", "آخر قياس"), "", D("How is my progress?", "كيف تقدّمي في " + PGc.src + "؟"))}<div class="fx-kpi">${cnt(lastV, "fx-big")}<span>${esc(muA)}</span><em class="pp-delta ${good ? "up" : "dn"}" dir="ltr">${dTxt.replace(" kg", A ? " كجم" : " kg").replace(" cm", A ? " سم" : " cm")}</em></div>${spk}<small class="pp-mut">${esc(mlab)} · ${esc(PGc.src)} · ${fmtD(ISO[ISO.length - 1])}</small><a class="lnk fx-more" data-dt="metrics" href="javascript:void 0">${D("Details", "التفاصيل")}</a></section>
        <section class="pp-card fx-tile fx-msgt">${fxH(D("Messages", "الرسائل"), `<span class="pp-pill live">${D("1 new", "رسالة جديدة")}</span>`, D("What did my care team say?", "وش آخر رسالة من فريق الرعاية؟"))}<div class="fx-msgp"><span class="pp-av">Rb</span><div><b>${esc(doc)}</b><p>${esc(lastMsg[1])}</p><small dir="ltr">${esc(lastMsg[2].split(" · ")[1])}</small></div></div><button type="button" class="btn btn-line sm" data-dt="msg">${D("Open chat", "افتح المحادثة")}</button></section></div>
      <section class="fx-files">${fxH(D("My file", "ملفي"))}<div class="fx-grid">${[["journey", D("My journey", "رحلتي"), pct + "% " + D("of the plan", "من الخطة")], ["med", D("Medical record", "الملف الطبي"), D("Summary and consents", "الملخص والموافقات")], ["metrics", D("My results", "نتائجي"), PGc.src], ["appt", D("Appointments", "المواعيد"), D("Sat 19 Dec", "السبت 19 ديسمبر")], ["docs", D("Documents", "المستندات"), docsL.length + " " + D("files", "ملفات")], ["orders", D("Orders", "الطلبات"), D("1 on the way", "طلب في الطريق")], ["msg", D("Care team", "فريق الرعاية"), D("1 new message", "رسالة جديدة")], ["devices", D("Watch & apps", "الساعة والتطبيقات"), devName || D("Connect your watch", "اربط ساعتك")], ["ai", D("Ask your file", "اسأل ملفك"), D("Smart assistant", "مساعد ذكي")], ["profile", D("Settings", "الإعدادات"), D("Details and alerts", "بياناتك والتنبيهات")]].map(([k, l, sub]) => `<button type="button" class="fx-fi${k === "ai" ? " fx-ai" : ""}" data-dt="${k}"><span class="fx-ic">${svg(k, 24)}</span><b>${esc(l)}</b><small>${esc(sub)}</small></button>`).join("")}</div></section>
      ${wear(false)}`;
    window.RB_FILE = { A, first, prog: PGc.name, src: PGc.src, pct, done: doneS, total: totS, left: totS - doneS,
      plan: plan.map(([id, d, n, s]) => [T(id), d, n, s]), tasks, docs: docsL, orders, ost,
      next: { id: PGc.next, name: T(PGc.next), dateAr: "السبت 19 ديسمبر", dateEn: "Sat 19 Dec", time: "11:30 – 12:15", place: D("Rebody, Room 2", "ريبودي، غرفة 2") },
      metric: { label: mlab, unit: muA, pts: isPts, dir, vals, dates: ISO.length ? ISO.map(fmtD) : ib.map(r => r[0]) },
      health: { allergy: tr("dm_none"), cond: tr("dm_none"), meds: tr("dm_none") },
      lastMsg: { from: doc, t: lastMsg[1], time: lastMsg[2].split(" · ")[1] }, visits: visits.map(([d, id, n]) => [d, T(id), n]), expl, range: [tlo, thi], status: stTxt, map: MAP,
      cal: { today: "2026-12-14", next: "2026-12-19", nextTime: "11:30", svc: [...new Set(["consult", ...plan.map(p => p[0])])].map(id => [id, T(id)]), nextId: PGc.next, place: D("Rebody, Al-Ahsa — King Abdullah Road, next to LuLu", "ريبودي — الأحساء، طريق الملك عبدالله، بجوار لولو"), doc } };
    if (dashTab === "ai") body = '<div id="faiRoot" class="fai"></div>';
    else if (dashTab === "home") body = '<div class="fai-sum" id="faiSum"></div>' + body;
    const title = (nav.find(n => n[0] === dashTab) || nav[0])[1];
    return `<div class="ppx"><header class="pp-top"><div class="pp-id"><span class="pp-avatar">${esc(first.slice(0, 1).toUpperCase())}</span><div><small>${D("Welcome back", "أهلًا بعودتك")}</small><h2>${esc(ck.user)}</h2><p><span class="pp-pill">${D("Member since Oct 2026", "عضو منذ أكتوبر 2026")}</span><span class="pp-pill" dir="ltr">ID RB-10482</span><span class="pp-pill live">${esc(PGc.name)}</span></p></div></div><div class="pp-prog"><small>${D("Preview a programme", "استعرض ملفًا تجريبيًا حسب الخدمة")}</small><div class="pp-seg">${[["body", D("Body", "الجسم")], ["skin", D("Skin", "البشرة")], ["weight", D("Weight", "الوزن")]].map(([k, l]) => `<button data-prog="${k}" aria-pressed="${k === dashProg}">${esc(l)}</button>`).join("")}</div></div><div hidden><div></div></div>
      <div class="pp-stats"><div><small>${D("Next visit", "الموعد القادم")}</small><b dir="ltr">19 Dec</b></div><div><small>${D("Plan", "الخطة")}</small><b dir="ltr">${pct}%</b></div><div><small>${D("Sessions left", "جلسات متبقية")}</small><b dir="ltr">${totS - doneS}</b></div><div><small>${esc(mlab)}</small><b dir="ltr" class="${good ? "pp-good" : ""}">${dTxt}</b></div></div>
      <div class="pp-top-a"><button class="btn btn-coral sm" data-book="consult">${D("Book", "احجز")} ↗</button><button class="btn btn-line sm" data-dt="msg">${D("Message clinic", "راسل العيادة")}</button></div></header>
      <nav class="pp-nav" role="tablist">${nav.map(([k, l]) => `<button data-dt="${k}" role="tab" aria-selected="${dashTab === k}">${svg(k, 17)}<span>${esc(l)}</span>${k === "msg" ? '<em class="pp-dotn"></em>' : ""}</button>`).join("")}</nav>
      <div class="pp-head"><h3>${esc(title)}</h3><span class="pp-demo">${D("Sample data — your real file appears here once connected", "بيانات تجريبية — ملفك الحقيقي يظهر هنا بعد الربط")}</span></div>
      <div class="pp-body">${body}</div></div>`;
  }
  const SOC = { google: '<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2c-2 1.5-4.6 2.4-7.2 2.4-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>',
    apple: '<svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><path d="M16.37 1.43c0 1.14-.5 2.27-1.18 3.08-.74.9-1.99 1.57-2.99 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.57-2.27 1.21-2.98.8-.94 2.14-1.64 3.25-1.68.03.13.05.28.05.43zm4.56 15.71c-.03.07-.46 1.58-1.52 3.12-.94 1.34-1.94 2.71-3.43 2.71-1.52 0-1.9-.88-3.63-.88-1.7 0-2.3.91-3.67.91-1.38 0-2.33-1.26-3.43-2.8-1.29-1.82-2.32-4.63-2.32-7.28 0-4.28 2.8-6.55 5.55-6.55 1.45 0 2.68.95 3.6.95.87 0 2.22-1.01 3.9-1.01.61 0 2.89.06 4.37 2.19-.13.09-2.38 1.37-2.38 4.19 0 3.26 2.85 4.42 2.96 4.45z"/></svg>',
    microsoft: '<svg viewBox="0 0 22 22" width="18" height="18" aria-hidden="true"><rect width="10" height="10" fill="#F25022"/><rect x="12" width="10" height="10" fill="#7FBA00"/><rect y="12" width="10" height="10" fill="#00A4EF"/><rect x="12" y="12" width="10" height="10" fill="#FFB900"/></svg>' };
  const isMail = v => /[@a-z]/i.test(v || "");
  function renderAccount() { const el = $("#acct"); if (!el) return; document.documentElement.classList.toggle("pp-in", !!ck.user); const st = renderAccount.st || { tab: "in", sent: false, id: "" };
    requestAnimationFrame(() => { const nv = document.querySelector(".pp-nav"), a = nv && nv.querySelector("[aria-selected=true]"); if (nv && a) nv.scrollLeft += (a.getBoundingClientRect().left + a.offsetWidth / 2) - (nv.getBoundingClientRect().left + nv.clientWidth / 2); });
    el.innerHTML = ck.user ? dashHTML()
      : `<div class="ac-split"><aside class="ac-art"><img src="assets/media/rebody/journey/hb_welcome.webp" alt="" loading="lazy"><div class="ac-art-in"><span class="ac-art-k">${lang === "ar" ? "حسابك في ريبودي" : "Your Rebody account"}</span><h2>${lang === "ar" ? "رحلتك كلها في مكان واحد" : "Your whole journey, in one place"}</h2>
        <ul>${(lang === "ar" ? ["ملفك الطبي ونتائج قياساتك", "مواعيدك وتذكيرات قبل كل جلسة", "طلباتك وتتبع الشحن", "محادثة مباشرة مع فريق الرعاية"] : ["Your medical file and results", "Appointments and reminders", "Orders and delivery tracking", "Direct chat with your care team"]).map(x => `<li><i>✓</i>${esc(x)}</li>`).join("")}</ul></div></aside>
      <div class="ac-card gcard"><div class="ac-tabs"><button class="chip" data-t="in" aria-pressed="${st.tab === "in"}">${esc(tr("ac_in"))}</button><button class="chip" data-t="up" aria-pressed="${st.tab === "up"}">${esc(tr("ac_up"))}</button></div>
        <h2>${esc(tr(st.tab === "in" ? "ac_in_t" : "ac_up_t"))}</h2><p>${esc(tr("ac_sub"))}</p>
        <div class="ck-f">${st.tab === "up" ? `<label><span>${esc(tr("ac_first"))} <em class="req">*</em></span><input id="acFirst" value="${esc(st.first || "")}" autocomplete="given-name"></label><label><span>${esc(tr("ac_last"))} <em class="req">*</em></span><input id="acLast" value="${esc(st.last || "")}" autocomplete="family-name"></label>` : ""}<label class="full"><span>${esc(tr("ac_id"))} <em class="req">*</em></span><div class="tel ac-id${isMail(st.id) ? " is-mail" : ""}"><button type="button" class="tel-cc" data-cc aria-haspopup="listbox"><span>${flag(ccNow()[0])}</span><b dir="ltr">+${ccNow()[1]}</b><i>▾</i></button><input id="acId" value="${esc(st.id || "")}" dir="ltr" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="${esc(tr("ac_id_p"))}"></div><small class="ac-hint">${esc(tr("ac_id_h"))}</small></label>
        ${st.sent ? `<label class="full"><span>${esc(tr("ac_code"))}</span><input id="acCode" inputmode="numeric" maxlength="6" dir="ltr" autocomplete="one-time-code"></label>` : ""}</div>
        <button class="btn btn-coral ac-go" id="acGo">${esc(tr(st.sent ? "ac_verify" : "ac_send"))} ↗</button>
        <div class="ac-or"><span>${esc(tr("ac_or"))}</span></div>
        <div class="ac-soc">${["google", "apple", "microsoft"].map(k => `<button type="button" class="soc" data-soc="${k}" aria-label="${esc(tr("ac_soc_" + k))}"><span class="soc-i">${SOC[k]}</span>${{ google: "Google", apple: "Apple", microsoft: "Microsoft" }[k]}</button>`).join("")}</div>
        <a class="btn btn-line ac-go" href="#cart" id="acGuest">${esc(tr("ck_guest"))}</a>
        <button type="button" class="lnk ac-demo" id="acDemo">${esc(tr("ac_demo_f"))} ←</button><small class="ck-demo">${esc(tr("ac_demo"))}</small></div></div>`;
    $$("[data-t]", el).forEach(b => b.onclick = () => { renderAccount.st = { tab: b.dataset.t, sent: false, id: "", way: st.way }; renderAccount(); });
    $$("[data-soc]", el).forEach(b => b.onclick = () => toast(tr("ac_soc_demo")));
    const ai = $("#acId"); if (ai) ai.addEventListener("input", () => ai.closest(".ac-id").classList.toggle("is-mail", isMail(ai.value)));
    bindTel(el, () => { renderAccount.st = Object.assign({}, st, { id: ($("#acId") || {}).value || "" }); renderAccount(); });
    const g = $("#acGo"); if (g) g.onclick = () => { const id = ($("#acId").value || "").trim(), mail = isMail(id), okId = mail ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(id) : id.replace(/\D/g, "").length >= 7; if (!okId) { $("#acId").closest(".ac-id").classList.add("bad"); $("#acId").focus(); return; }
      if (!st.sent) { renderAccount.st = Object.assign({}, st, { sent: true, id, way: mail ? "mail" : "tel", first: $("#acFirst") ? $("#acFirst").value.trim() : "", last: $("#acLast") ? $("#acLast").value.trim() : "" }); renderAccount(); return; }
      dashTab = "home"; ck.user = ((st.first || "") + " " + (st.last || "")).trim() || tr("db_guest_n"); ck.contact = isMail(id) ? id : "+" + ccNow()[1] + " " + id; ck.mode = ""; renderAccount.st = null; toast("✓ " + tr("ck_signed") + " " + ck.user); renderAccount(); };
    const dm = $("#acDemo"); if (dm) dm.onclick = () => { dashTab = "med"; ck.user = lang === "ar" ? "سارة أحمد" : "Sarah Ahmed"; ck.contact = "+966 50 000 0000"; renderAccount.st = null; renderAccount(); };
    const gu = $("#acGuest"); if (gu) gu.onclick = () => { ck.mode = "guest"; };
    const o = $("#acOut"); if (o) o.onclick = () => { ck.user = null; renderAccount(); };
    $$("[data-dt]", el).forEach(b => b.onclick = e => { e.preventDefault(); dashTab = b.dataset.dt; renderAccount(); const nv = $(".pp-nav", el); window.scrollTo({ top: (nv || el).getBoundingClientRect().top + scrollY - 90, behavior: "smooth" }); const on = $(".pp-nav [aria-selected=true]", el); if (on) on.scrollIntoView({ block: "nearest", inline: "center" }); });
    $$("[data-prog]", el).forEach(b => b.onclick = () => { dashProg = b.dataset.prog; dashMetric = ""; const y = scrollY; renderAccount(); window.scrollTo(0, y); });
    $$("[data-dev]", el).forEach(b => b.onclick = () => { dashDev[b.dataset.dev] = dashDev[b.dataset.dev] ? 0 : 1; const y = scrollY; renderAccount(); window.scrollTo(0, y); });
    $$("[data-mt]", el).forEach(b => b.onclick = () => { dashMetric = b.dataset.mt; const y = scrollY; renderAccount(); window.scrollTo(0, y); });
    $$(".pp-chk", el).forEach(b => b.onclick = () => { b.classList.toggle("on"); b.setAttribute("aria-pressed", b.classList.contains("on")); });
    $$(".pp-tg:not([data-dev])", el).forEach(b => b.onclick = () => { b.classList.toggle("on"); b.setAttribute("aria-pressed", b.classList.contains("on")); });
    $$("[data-toast]", el).forEach(b => b.onclick = () => toast(lang === "ar" ? "نسخة تجريبية — تتفعّل بعد ربط النظام" : "Preview — this works once the system is connected"));
    if (ck.user) bindBook();
    if (ck.user && window.RB_FAI) window.RB_FAI(el);
  }
  function openArticle(i) {
    const L = lang === "ar" ? "ar" : "en", body = ((window.RB_ART || {})[L] || {})[i] || [], U = (window.RB_ART_UI || {})[L] || {};
    let ov = $("#artView"); if (!ov) { document.body.insertAdjacentHTML("beforeend", `<div class="artv" id="artView" role="dialog" aria-modal="true" hidden></div>`); ov = $("#artView"); }
    ov.innerHTML = `<div class="artv-b"></div><article class="artv-p"><button class="artv-x" aria-label="${esc(U.close || "Close")}">✕</button><div class="artv-img">${pic(window.RB_MEDIA && RB_MEDIA.img ? (RB_MEDIA.img.art || {})[i] : null, "consult")}</div>
      <div class="artv-tx"><span class="lab"><i></i>${String(i).padStart(2, "0")} · ${[5, 4, 6][i - 1]} ${esc(tr("min_read"))}</span><h2>${esc(tr("e" + i + "t"))}</h2><p class="artv-lead">${esc(tr("e" + i + "d"))}</p>
      ${body.map(([h, t]) => `<h3>${esc(h)}</h3><p>${esc(t)}</p>`).join("")}<p class="artv-note">${esc(U.note || "")}</p><button class="btn btn-coral" data-book="consult">${esc(U.book || tr("book"))} ↗</button></div></article>`;
    const img = $(`#arts a[data-art="${i}"] .pic, #arts a[data-art="${i}"] img`); if (img) $(".artv-img", ov).innerHTML = img.outerHTML;
    ov.hidden = false; document.documentElement.classList.add("mn-lock");
    const close = () => { ov.hidden = true; document.documentElement.classList.remove("mn-lock"); };
    $(".artv-x", ov).onclick = close; $(".artv-b", ov).onclick = close; $("[data-book]", ov).addEventListener("click", close);
    document.addEventListener("keydown", function k(e) { if (e.key === "Escape") { close(); document.removeEventListener("keydown", k); } }); bindBook(); $(".artv-x", ov).focus();
  }
  const ART = () => [1, 2, 3].map(i => ({ i, cat: ["body", "body", "skin"][i - 1], min: [5, 4, 6][i - 1], img: S.art[i] }));
  let jF = "all";
  function renderJournal() { const el = $("#jrn"); if (!el) return;
    const cats = ["all", "body", "skin"]; $("#jrnTabs").innerHTML = cats.map(c => `<button class="chip" data-jf="${c}" aria-pressed="${c === jF}">${esc(tr("jr_" + c))}</button>`).join("");
    $$("#jrnTabs .chip").forEach(b => b.onclick = () => { jF = b.dataset.jf; renderJournal(); });
    const L = ART().filter(a => jF === "all" || a.cat === jF), [f, ...rest] = L;
    el.innerHTML = (f ? `<a class="jr-feat gcard" href="#a-${f.i}"><div class="jr-img">${pic(f.img, "consult")}</div><div class="jr-tx"><span class="lab"><i></i>${esc(tr("jr_" + f.cat))} · ${f.min} ${esc(tr("min_read"))}</span><h2>${esc(tr("e" + f.i + "t"))}</h2><p>${esc(tr("e" + f.i + "d"))}</p><span class="btn btn-coral sm">${esc(tr("read"))} ↗</span></div></a>` : "")
      + `<div class="jr-grid">${rest.map(a => `<a class="gcard acard" href="#a-${a.i}">${pic(a.img, "consult")}<div class="gc-top"><span class="lab"><i></i>${esc(tr("jr_" + a.cat))} · ${a.min} ${esc(tr("min_read"))}</span></div><h3>${esc(tr("e" + a.i + "t"))}</h3><span class="rule"></span><p>${esc(tr("e" + a.i + "d"))}</p><span class="btn btn-line sm gc-cta">${esc(tr("read"))} ↗</span></a>`).join("")}</div>`
      + `<div class="jr-news gcard"><div><h3>${esc(tr("jr_news"))}</h3><p>${esc(tr("jr_news_s"))}</p></div><button class="btn btn-coral" data-book="consult">${esc(tr("book"))} ↗</button></div>`;
    bindBook(); }
  function renderArticlePage() { const el = $("#artPage"); if (!el) return; const i = artId, L = lang === "ar" ? "ar" : "en", body = ((window.RB_ART || {})[L] || {})[i] || [], U = (window.RB_ART_UI || {})[L] || {}, a = ART()[i - 1];
    el.innerHTML = `<nav class="bc"><a href="#home">${esc(tr("pg_home"))}</a><span>/</span><a href="#journal">${esc(tr("pg_journal"))}</a><span>/</span><b>${esc(tr("e" + i + "t"))}</b></nav>
      <div class="ap-grid"><article class="ap-main"><span class="lab"><i></i>${esc(tr("jr_" + a.cat))} · ${a.min} ${esc(tr("min_read"))}</span><h1>${esc(tr("e" + i + "t"))}</h1><p class="ap-lead">${esc(tr("e" + i + "d"))}</p><div class="ap-img">${pic(a.img, "consult")}</div>
      ${body.map(([h, t], k) => `<h2 id="ap${k}">${esc(h)}</h2><p>${esc(t)}</p>`).join("")}<p class="artv-note">${esc(U.note || "")}</p></article>
      <aside class="ap-side"><div class="gcard ap-toc"><h4>${esc(tr("jr_toc"))}</h4><ol>${body.map(([h], k) => `<li><a href="#a-${i}" data-ap="${k}">${esc(h)}</a></li>`).join("")}</ol></div><div class="gcard ap-cta"><h4>${esc(U.book || tr("book"))}</h4><p>${esc(tr("jr_cta"))}</p><button class="btn btn-coral" data-book="consult">${esc(tr("book"))} ↗</button></div></aside></div>
      <div class="ap-more"><h3>${esc(tr("jr_more"))}</h3><div class="jr-grid">${ART().filter(x => x.i !== i).map(x => `<a class="gcard acard" href="#a-${x.i}">${pic(x.img, "consult")}<h3>${esc(tr("e" + x.i + "t"))}</h3><p>${esc(tr("e" + x.i + "d"))}</p></a>`).join("")}</div></div>`;
    $$("[data-ap]", el).forEach(b => b.onclick = e => { e.preventDefault(); const t = $("#ap" + b.dataset.ap); if (t) (window.RBScrollTo || (x => x.scrollIntoView({ behavior: "smooth" })))(t); });
    bindBook(); }
  let pdQty = 1;
  function pkInfo(p) { const M = { pk_i_aw3: ["aw3", 1], pk_i_profhilo2: ["profhilo", 2], pk_i_cristal4: ["cristal", 4], pk_i_venus4: ["venus", 4], pk_i_lymph4: ["lymph", 4], pk_i_hydra3: ["hydra", 3], pk_i_micro3: ["microneedle", 3], pk_i_scan: ["cbody", 1], pk_i_facecons: ["cface", 1], pk_i_skinscan: ["cskin", 1] };
    let val = 0, ses = 0; p.items.forEach(i => { const m = M[i]; const t = m && tById(m[0]); if (t) { val += t.price[cur] * m[1]; if (t.cat !== "consult") ses += m[1]; } });
    return { ses, val, save: val - p.price[cur] }; }
  function sesTxt(v) { v = String(v || ""); const U = { ar: { mo: "أشهر", months: "أشهر", weeks: "أسابيع", wk: "أسابيع", yrs: "سنوات", visits: "زيارات", visit: "زيارة", days: "أيام", hours: "ساعة", monthly: "شهريًا" }, fr: { mo: "mois", months: "mois", weeks: "semaines", yrs: "ans" }, de: { mo: "Mon.", months: "Monate", weeks: "Wochen", yrs: "Jahre" } }[lang];
    if (U) v = v.replace(/\b(mo|months|weeks|wk|yrs|visits|visit|days|hours|monthly)\b/g, m => U[m] || m);
    if (lang === "ar") { const m = v.match(/^(\d+)\s*\/\s*(.+)$/); v = m ? m[1] + " · كل " + m[2] : v; v = v.replace(/(\d+\s*[–-]\s*\d+)/g, "\u2066$1\u2069"); }
    return v; }
  const cmpCell = (v0, hl) => { const v = lang === "ar" ? String(v0).replace(/(\d+\s*[–\-]\s*\d+)/g, "\u2066$1\u2069") : v0; const y = /^(yes|oui|ja|نعم)$/i.test(v), n = /^(no|non|nein|لا)$/i.test(v);
    const e = x => esc(x).replace(/\u2066([^\u2069]*)\u2069/g, '<bdi dir="ltr">$1</bdi>');
    return y ? `<i class="ok">✓</i>${e(v)}` : n ? `<i class="no">✕</i>${e(v)}` : (hl ? `<i class="ok">✓</i>` : "") + e(v); };
  const NEWCATS = ["dental", "weight", "intimate"]; const isNew = t => t && (t.isNew || NEWCATS.includes(t.cat) || NEWCATS.includes(t.forCat));
  const tagsFor = t => `${isNew(t) ? `<span class="tg tg-new">${esc(tr("tg_new"))}</span>` : ""}${t && t.disc ? `<span class="tg tg-off">\u2066−${t.disc}%\u2069</span>` : ""}`;
  const RGRP = { face: "face", skin: "face", body: "body", laser: "laser", hair: "face", surgery: "surgery", dental: "dental", weight: "body", intimate: "surgery" };
  const VID_CAT = { laser: ["V01", "V02"], skin: ["V03"], face: ["V03"] };
  function vidGrid(list, soon) { const D = (en, ar) => lang === "ar" ? ar : en;
    const real = list.map(v => typeof v === "string" ? vid(v, "vcard vd-card") : `<figure class="vcard vd-card"><div class="vwrap"><video controls playsinline preload="none" ${v.poster ? `poster="${esc(v.poster)}"` : ""}><source src="${esc(v.src)}" type="video/mp4"></video></div><figcaption><b>${esc(lang === "ar" ? v.ar || v.en : v.en)}</b></figcaption></figure>`).join("");
    const ph = soon.slice(0, Math.max(0, 3 - list.length)).map(([en, ar, ic]) => `<div class="vd-soon"><span class="vd-play">${ic || "▶"}</span><b>${esc(D(en, ar))}</b><small>${D("Video coming soon", "فيديو قريبًا")}</small></div>`).join("");
    return `<div class="vd-grid">${real}${ph}</div>`; }
  function svVideos(t) { const own = (C.videos || {})[t.id] || [], cat = (VID_CAT[t.cat] || []).filter(k => M.video && M.video[k]);
    const list = own.concat(cat).slice(0, 3);
    return `<div class="sec-head"><div><div class="eyebrow">${lang === "ar" ? "فيديوهات" : "Videos"}</div><h2 class="h2">${lang === "ar" ? "شاهد قبل أن تحجز" : "Watch before you book"}</h2></div></div>${vidGrid(list, [["The doctor explains it", "الطبيب يشرح العلاج", "👩‍⚕️"], ["Inside a session", "خطوات الجلسة من الداخل", "🎬"], ["Aftercare in 60 seconds", "العناية بعد الجلسة في دقيقة", "✨"]])}${!own.length && cat.length ? `<p class="vd-note">${lang === "ar" ? "فيديوهات توضيحية — فيديوهات ريبودي الخاصة بهذا العلاج تُضاف قريبًا." : "Illustrative videos — Rebody’s own videos for this treatment are coming soon."}</p>` : ""}`; }
  function svExtraHTML(t) { const g = RGRP[t.cat] || "body", list = (C.results || []).filter(r => r.group === g).slice(0, 4);
    const ba = list.length && list.some(r => r.ref || C.resultsVerified) ? `<div class="sv-ba">${list.map(r => r.combined ? `<figure class="ba ba-one"><div class="one"><img src="${esc(r.combined)}" alt="" loading="lazy"></div>${r.ref ? `<span class="ba-ref">${esc(tr("ba_ref"))}</span>` : ""}</figure>` : `<figure class="ba"><div class="cmp"><div class="side"><img src="${esc(r.before)}" alt="" loading="lazy"></div><div class="side after"><img src="${esc(r.after)}" alt="" loading="lazy"></div><span class="lab l">${esc(tr("res_before"))}</span><span class="lab r">${esc(tr("res_after"))}</span><div class="handle"></div><input type="range" min="0" max="100" value="50"></div>${r.ref ? `<span class="ba-ref">${esc(tr("ba_ref"))}</span>` : ""}</figure>`).join("")}</div>`
      : `<div class="sv-empty gcard"><span>📷</span><div><b>${esc(tr("sv_ba_soon"))}</b><p>${esc(tr("sv_ba_soon_d"))}</p></div><button class="btn btn-coral sm" data-book="${t.id}">${esc(tr("book_now"))} ↗</button></div>`;
    const rv = `<div class="sv-empty gcard"><span>★</span><div><b>${esc(tr("sv_rv_t"))}</b><p>${esc(tr("sv_rv_d"))}</p></div></div>`;
    return { ba, rv, vd: svVideos(t) }; }
  let svTab = 0;
  function svTabs() { const root = $("#svc"); if (!root) return; const kids = [...root.children];
    const pick = [[2, "svt_how"], [3, "svt_why"], [5, "svt_steps"], [4, "svt_res"], [6, "svt_fit"], [8, "svt_cmp"], [9, "svt_care"], [11, "svt_faq"]].filter(([i]) => kids[i]);
    if (pick.length < 3) return;
    const t0 = tById(svcId); if (t0) { const X = svExtraHTML(t0); const mk = (h) => { const sct = document.createElement("section"); sct.className = "sec"; sct.innerHTML = `<div class="wrap">${h}</div>`; return sct; }; const ba = mk(X.ba), rv = mk(X.rv), vd = mk(X.vd); const hasBA = X.ba.indexOf('class="sv-ba"') > -1, hasVD = X.vd.indexOf("vd-soon") < 0; root.appendChild(ba); root.appendChild(rv); root.appendChild(vd); if (!hasBA) ba.hidden = true; if (!hasVD) vd.hidden = true; const ins = []; if (hasBA) ins.push([kids.length, "svt_ba"]); if (hasVD) ins.push([kids.length + 2, "svt_vid"]); pick.splice(1, 0, ...ins); pick.push([kids.length + 1, "svt_rv"]); kids.push(ba, rv, vd); }
    const box = document.createElement("section"); box.className = "sec sv-tabs-sec"; box.innerHTML = `<div class="wrap"><div class="sv-tabbar" role="tablist">${pick.map(([, k], n) => `<button role="tab" data-svt="${n}" aria-pressed="${n === svTab}">${esc(tr(k))}</button>`).join("")}</div><div class="sv-panes"></div></div>`;
    const anchor = kids[7] || null; const panes = $(".sv-panes", box); pick.forEach(([i], n) => { const pane = document.createElement("div"); pane.className = "sv-pane"; pane.hidden = n !== svTab; pane.appendChild(kids[i]); panes.appendChild(pane); });
    root.insertBefore(box, anchor); $$(".sv-ba .cmp", box).forEach(c => { const i = $("input", c); i.oninput = () => c.style.setProperty("--p", i.value + "%"); }); bindBook();
    $$("[data-svt]", box).forEach(b => b.onclick = () => { svTab = +b.dataset.svt; $$("[data-svt]", box).forEach(x => x.setAttribute("aria-pressed", String(x === b))); $$(".sv-pane", box).forEach((pn, n) => pn.hidden = n !== svTab); const tb = $(".sv-tabbar", box); const r = b.getBoundingClientRect(), R = tb.getBoundingClientRect(); tb.scrollBy({ left: (r.left + r.width / 2) - (R.left + R.width / 2), behavior: "smooth" }); if (window.RBRefresh) window.RBRefresh(); }); }
  let pdTab = "det", pdFbt = null;
  const PD_USE = { ar: { collagen: "امزج الحصة اليومية مع الماء أو العصير أو القهوة. اتبع الجرعة الموضحة على العبوة ولا تتجاوزها.", beauty: "تؤخذ مع الماء بعد الوجبة حسب الجرعة الموضحة على العبوة.", drinks: "اخلط ظرفًا واحدًا مع ماء ساخن أو بارد حسب تعليمات العبوة.", tea: "انقع كيس الشاي في ماء ساخن 3–5 دقائق، ويُشرب دافئًا." },
    en: { collagen: "Mix the daily serving into water, juice or coffee. Follow the dose on the pack and do not exceed it.", beauty: "Take with water after a meal, as directed on the pack.", drinks: "Mix one sachet with hot or cold water, as directed on the pack.", tea: "Steep one bag in hot water for 3–5 minutes and enjoy warm." } };
  function renderPDP() { const el = $("#pdp"); if (!el || !pdId) return; const p = C.prime.find(x => x.id === pdId); if (!p) return;
    const L = lang === "ar" ? "ar" : "en", now = pm(p.price), was = pm(p.price, 1), off = p.price.wGBP ? Math.round((1 - p.price.GBP / p.price.wGBP) * 100) : 0, rows = pdL()[p.id] || [];
    const bundles = C.xoffers.filter(o => o.items.includes(p.id) && o.items.every(it => C.prime.some(q => q.id === it))).slice(0, 2), rel = C.prime.filter(x => x.cat === p.cat && x.id !== p.id).concat(C.prime.filter(x => x.cat !== p.cat)).slice(0, 4);
    const k = "p:" + p.id, inC = shop.has(k), cty = ({ SAR: "SA", AED: "AE", GBP: "GB" })[cur] || store.get("cty", "GB");
    const mate = rel.find(x => x.price && x.price[cur]); if (pdFbt === null || pdFbt.id !== p.id) pdFbt = { id: p.id, on: true };
    const pays = cty === "GB" ? ["card", "applepay", "klarna"] : ["card", "applepay", "tabby", "tamara", "cod"];
    const hi = rows.slice(0, 3).map(([a, b]) => `<li><i class="ok">✓</i><span><small>${esc(a)}</small><b>${esc(b)}</b></span></li>`).join("");
    const T = { det: tr("pd_more"), use: tr("pp_use"), vid: lang === "ar" ? "فيديوهات" : "Videos", ship: tr("pp_ship"), faq: tr("pp_faq") };
    const tabBody = pdTab === "det" ? (rows.length ? `<dl class="pdp-dl">${rows.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl><small class="pdp-src">${esc(tr("pd_src"))}</small>` : `<p>${esc(tr("pd_" + p.id))}</p>`)
      : pdTab === "use" ? `<p>${esc(PD_USE[L][p.cat] || "")}</p><p class="pdp-warn">⚠︎ ${esc(tr("pp_warn"))}</p>`
      : pdTab === "vid" ? vidGrid((C.videos || {})["p:" + p.id] || [], [["How to use it", "طريقة الاستخدام", "🥄"], ["What’s inside", "مكوّنات المنتج", "🔍"], ["A customer’s routine", "روتين يومي مع المنتج", "☕"]])
       : pdTab === "ship" ? `<ul class="pdp-ul"><li>🚚 ${esc(tr("ck_ship_" + cty))}</li><li>📍 ${esc(tr("ck_pick_" + cty))}</li><li>↩︎ ${esc(tr("pp_ret"))}</li></ul>`
      : `<div class="pdp-faq">${[1, 2, 3].map(i => `<details><summary>${esc(tr("pq" + i))}</summary><p>${esc(tr("pa" + i))}</p></details>`).join("")}</div>`;
    el.innerHTML = `<nav class="bc"><a href="#home">${esc(tr("pg_home"))}</a><span>/</span><a href="#prime">Rebody Prime</a><span>/</span><a href="#prime">${esc(tr("px_" + p.cat))}</a><span>/</span><b>${esc(tr("pr_" + p.id))}</b></nav>
    <div class="pdp-grid"><div class="pdp-gal"><div class="pdp-main" id="pdpMain">${off ? `<span class="px-off">\u2066−${off}%\u2069</span>` : ""}${cty === "SA" ? `<span class="pdp-badge">✓ ${esc(tr("pp_sfda"))}</span>` : ""}<i class="pdp-circle"></i><i class="px-glow"></i><img src="${pxImg(p.img)}" alt="${esc(tr("pr_" + p.id))}" onerror="this.parentNode.classList.add('noimg')"><span class="px-ph">Rebody</span></div>
        <div class="pdp-quick"><button data-jt="vid"><i>▶</i><span><b>${lang === "ar" ? "فيديوهات المنتج" : "Product videos"}</b><small>${lang === "ar" ? "شاهده قبل أن تطلبه" : "See it before you order"}</small></span></button><button data-jt="use"><i>🥄</i><span><b>${esc(tr("pp_use"))}</b><small>${lang === "ar" ? "الجرعة والطريقة" : "Dose and method"}</small></span></button></div></div>
      <div class="pdp-info"><div class="pdp-brand"><span class="pdp-logo">Rebody</span><span class="pdp-tag">${esc(tr("pp_brand"))} <i class="ok">✓</i></span><span class="pdp-tag">${esc(tr("px_" + p.cat))}</span></div><h1>${esc(tr("pr_" + p.id))}</h1><p class="pdp-sub">${esc(tr("pd_" + p.id))}</p>
      ${hi ? `<ul class="pdp-hi">${hi}</ul>` : ""}
      <div class="pdp-price">${now ? `<div class="pp-row"><b>${esc(now)}</b>${was ? `<s>${esc(was)}</s><span class="x-save">${esc(tr("xx_save"))} ${esc(money(p.price["w" + cur] - p.price[cur]))}</span>` : ""}<small class="pdp-vat">${esc(tr("pp_vat"))}</small></div>
        <div class="pdp-bn3">${cty !== "GB" ? `<span>${esc(tr("pp_bnpl4"))} <em>${esc(money(Math.round(p.price[cur] / 4 * 100) / 100, true))}</em></span><i class="bn tabby">tabby</i><i class="bn tamara">${lang === "ar" ? "تمارا" : "tamara"}</i>` : `<span>${esc(tr("pp_bnpl3"))} <em>${esc(money(Math.round(p.price[cur] / 3 * 100) / 100, true))}</em></span><i class="bn klarna">Klarna.</i>`}</div>` : `<span>${esc(tr("px_ask"))}</span>`}</div>
      ${now ? `      <div class="pdp-packs"><small>${esc(tr("pp_pack"))}</small><div>${[1, 2, 3].map(n => `<button class="pk-opt" data-pq="${n}" aria-pressed="${pdQty === n}"><img src="${pxImg(p.img)}" alt=""><span><b>${esc(tr("pp_pk" + n))}</b><small>${esc(money(p.price[cur] * n))}</small></span></button>`).join("")}</div></div>` : ""}
      ${now ? `<div class="pdp-buy" id="pdpBuy"><div class="step-c"><button data-q="-1" aria-label="less">−</button><output>${pdQty}</output><button data-q="1" aria-label="more">+</button></div><button class="btn btn-coral" id="pdpAdd">${esc(tr(inC ? "cart_added" : "cart_add"))}</button><button class="btn btn-line" id="pdpNow">${esc(tr("pp_now"))}</button></div>` : `<button class="btn btn-line" data-notify="${p.id}">${esc(tr("px_buy"))}</button>`}
      <ul class="pdp-as">
        <li><i>🚚</i><div><b>${esc(tr("pp_ship_to"))} ${esc(tr("cty_" + cty))} <button class="lnk" id="pdpCty">${esc(tr("pp_change"))}</button></b><small>${esc(tr("ck_ship_" + cty))}</small></div></li>
        <li><i>↩︎</i><div><b>${esc(tr("pp_ret_s"))}</b><small>${esc(tr("pp_ret"))}</small></div></li>
        <li><i>🛡</i><div><b>${esc(tr("pp_t1"))}</b><small>${lang === "ar" ? "دفع آمن:" : "Secure checkout:"} ${pays.map(x => esc(tr("pay_" + x))).join(" · ")}</small></div></li>
      </ul>
      </div></div>
    <div class="pdp-tabs"><div class="pdp-tabh">${Object.keys(T).map(t => `<button data-pt="${t}" aria-pressed="${t === pdTab}">${esc(T[t])}</button>`).join("")}</div><div class="pdp-tabb">${tabBody}</div></div>
    ${mate && now ? `<div class="pdp-sec"><h2>${esc(tr("pp_fbt2"))}</h2><div class="gcard fbt2"><div class="fbt2-i"><div><img src="${pxImg(p.img)}" alt=""><small>${esc(tr("pr_" + p.id))}</small></div><em>+</em><label class="${pdFbt.on ? "on" : ""}"><input type="checkbox" id="fbtOn" ${pdFbt.on ? "checked" : ""}><img src="${pxImg(mate.img)}" alt=""><small>${esc(tr("pr_" + mate.id))}</small></label></div>
      <div class="fbt2-p"><small>${esc(tr("cp_total"))}</small><b>${esc(money(p.price[cur] + (pdFbt.on ? mate.price[cur] : 0)))}</b><button class="btn btn-coral sm" id="fbtAdd">${esc(tr(pdFbt.on ? "pp_add2" : "cart_add"))}</button></div></div></div>` : ""}
    ${bundles.length ? `<div class="pdp-sec"><h2>${esc(tr("pp_fbt"))}</h2><div class="pdp-fbt">${bundles.map(o => `<div class="gcard fbt"><div class="fbt-items">${o.items.map((it, n) => `${n ? "<em>+</em>" : ""}<div><img src="${pxImg((C.prime.find(z => z.id === it) || {}).img || it)}" alt="" onerror="this.style.visibility='hidden'"><small>${esc(tr("pr_" + it))}</small></div>`).join("")}</div><div class="fbt-p"><b>${esc(tr("xb_" + o.id))}</b><span><s>${esc(pm(o.price, 1))}</s> <strong>${esc(pm(o.price))}</strong></span><button class="btn btn-coral sm" data-shop="x:${o.id}">${esc(tr(shop.has("x:" + o.id) ? "cart_added" : "cart_add"))}</button></div></div>`).join("")}</div></div>` : ""}
    <div class="pdp-sec"><h2>${esc(tr("pp_rel"))}</h2><div class="pdp-rel">${rel.map(x => `<a class="gcard rel" href="#p-${x.id}"><div class="rel-i"><img src="${pxImg(x.img)}" alt="" onerror="this.style.visibility='hidden'"></div><small>${esc(tr("px_" + x.cat))}</small><b>${esc(tr("pr_" + x.id))}</b><span class="${pm(x.price) ? "" : "soon"}">${esc(pm(x.price) || tr("px_ask"))}</span></a>`).join("")}</div></div>
    ${now ? `<div class="pdp-sticky" id="pdpSticky" hidden><img src="${pxImg(p.img)}" alt=""><div><b>${esc(tr("pr_" + p.id))}</b><small>${esc(now)}</small></div><button class="btn btn-coral sm" id="pdpAdd2">${esc(tr(inC ? "cart_added" : "cart_add"))}</button></div>` : ""}`;
    const add = () => { if (shop.has(k)) shop.delete(k); else { shop.set(k, pdQty); toast("✓ " + tr("pr_" + p.id)); } renderPDP(); renderCart(); };
    $$("[data-q]", el).forEach(b => b.onclick = () => { pdQty = Math.max(1, Math.min(20, pdQty + +b.dataset.q)); if (shop.has(k)) shop.set(k, pdQty); renderPDP(); renderCart(); });
    if ($("#pdpAdd")) $("#pdpAdd").onclick = add; if ($("#pdpAdd2")) $("#pdpAdd2").onclick = add;
    if ($("#pdpNow")) $("#pdpNow").onclick = () => { shop.set(k, pdQty); renderCart(); location.hash = "#cart"; };
    $$("[data-pt]", el).forEach(b => b.onclick = () => { const sl = $(".pdp-tabh", el).scrollLeft; pdTab = b.dataset.pt; renderPDP(); const h = $(".pdp-tabh", el), a = h && h.querySelector("[aria-pressed=true]"); if (h) { h.scrollLeft = sl; a && a.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" }); } });
    $$("[data-jt]", el).forEach(b => b.onclick = () => { pdTab = b.dataset.jt; renderPDP(); const t = $(".pdp-tabs", el); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); });
    $$("[data-pq]", el).forEach(b => b.onclick = () => { pdQty = +b.dataset.pq; if (shop.has(k)) shop.set(k, pdQty); renderPDP(); renderCart(); });
    if ($("#pdpCty")) $("#pdpCty").onclick = () => { const d = $("#ddLang"); if (d) { d.setAttribute("open", ""); scrollTo({ top: 0, behavior: "smooth" }); } };
    if ($("#fbtOn")) $("#fbtOn").onchange = e => { pdFbt.on = e.target.checked; renderPDP(); };
    if ($("#fbtAdd")) $("#fbtAdd").onclick = () => { shop.set(k, shop.get(k) || 1); if (pdFbt.on && mate) shop.set("p:" + mate.id, shop.get("p:" + mate.id) || 1); toast("✓ " + tr("cart_added")); renderPDP(); renderCart(); renderPrime(); };
    const m = $("#pdpMain"); if (m) { m.onmousemove = e => { const r = m.getBoundingClientRect(); m.style.setProperty("--zx", ((e.clientX - r.left) / r.width * 100) + "%"); m.style.setProperty("--zy", ((e.clientY - r.top) / r.height * 100) + "%"); m.classList.add("zoom"); }; m.onmouseleave = () => m.classList.remove("zoom"); }
    const st = $("#pdpSticky"), bb = $("#pdpBuy"); if (st && bb) { if (renderPDP.io) renderPDP.io.disconnect(); renderPDP.io = new IntersectionObserver(([en]) => { st.hidden = en.isIntersecting || page !== "product"; }, { threshold: 0 }); renderPDP.io.observe(bb); const ft = $("footer"); if (ft) { if (renderPDP.fo) renderPDP.fo.disconnect(); renderPDP.fo = new IntersectionObserver(([en]) => { st.classList.toggle("off", en.isIntersecting); }, { threshold: 0 }); renderPDP.fo.observe(ft); } }
    bindShop(); bindBook(); }
  /* ---------- site search ---------- */
  const norm = x => String(x || "").toLowerCase().normalize("NFKD").replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");
  function searchIndex() { const I = [];
    C.treatments.forEach(t => I.push({ k: "t", h: "#t-" + t.id, n: tr("t_" + t.id), s: tr("c_" + (t.forCat || t.cat)) + (t.price && t.price[cur] ? " · " + money(t.price[cur]) : ""), x: [t.id, tr("u_" + t.id), tr("d_" + t.id)].join(" "), img: tImg(t.id) || cImg(t.forCat || t.cat), c: t.forCat || t.cat }));
    (C.prime || []).forEach(p => I.push({ k: "p", h: "#p-" + p.id, n: tr("pr_" + p.id), s: (pm(p.price) || tr("px_ask")) + " · Rebody Prime", x: [p.id, tr("pd_" + p.id), tr("px_" + p.cat)].join(" "), pimg: pxImg(p.img) }));
    (C.xoffers || []).forEach(o => I.push({ k: "x", h: "#x", n: tr("xb_" + o.id), s: pm(o.price) + " · " + tr("pg_x"), x: o.items.map(i => tr("pr_" + i)).join(" ") + " " + tr("xw_" + o.id), pimg: pxImg((C.prime.find(p => p.id === o.items[0]) || {}).img || o.items[0]) }));
    [1, 2, 3].forEach(i => I.push({ k: "a", h: "#a-" + i, n: tr("e" + i + "t"), s: tr("pg_journal"), x: tr("e" + i + "d"), img: S.art[i], c: "consult" }));
    C.categories.forEach(c => I.push({ k: "c", h: "#treatments", n: tr("c_" + c.id), s: tr("pg_treatments"), x: c.id, img: cImg(c.id), c: c.id }));
    ["packages", "results", "clinic", "about", "journal", "cart", "devices", "expert"].forEach(p => I.push({ k: "g", h: "#" + p, n: tr("pg_" + p), s: tr("pgs_" + p), x: p }));
    return I; }
  function openSearch() {
    let ov = $("#srch"); if (!ov) { document.body.insertAdjacentHTML("beforeend", `<div class="srch" id="srch" role="dialog" aria-modal="true" hidden><div class="srch-b"></div><div class="srch-p"><div class="srch-in"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="srchQ" type="search" autocomplete="off"><button class="srch-x" aria-label="Close">✕</button></div><div class="srch-r" id="srchR"></div></div></div>`); ov = $("#srch"); }
    const q = $("#srchQ"), R = $("#srchR"), idx = searchIndex(), K = { t: tr("sr_t"), p: tr("sr_p"), x: tr("pg_x"), a: tr("pg_journal"), c: tr("sr_c"), g: tr("sr_g") };
    q.placeholder = tr("sr_ph");
    const close = () => { ov.hidden = true; document.documentElement.classList.remove("mn-lock"); };
    const draw = () => { const v = norm(q.value.trim());
      if (!v) { R.innerHTML = `<small class="srch-h">${esc(tr("sr_pop"))}</small><div class="srch-tags">${["aw3", "filler", "hydra", "cristal", "whitening", "laserhair"].filter(id => tById(id)).map(id => `<a href="#t-${id}">${esc(tr("t_" + id))}</a>`).join("")}<a href="#prime">Rebody Prime</a><a href="#packages">${esc(tr("pg_packages"))}</a></div>`; return; }
      const hits = idx.map(o => { const n = norm(o.n), x = norm(o.x + " " + o.s); const sc = n.startsWith(v) ? 3 : n.includes(v) ? 2 : v.split(/\s+/).every(w => (n + " " + x).includes(w)) ? 1 : 0; return [sc, o]; }).filter(a => a[0]).sort((a, b) => b[0] - a[0]).slice(0, 14).map(a => a[1]);
      R.innerHTML = hits.length ? Object.keys(K).filter(k => hits.some(h => h.k === k)).map(k => `<small class="srch-h">${esc(K[k])}</small>${hits.filter(h => h.k === k).map(h => `<a class="srch-i" href="${h.h}"><span class="srch-th">${h.pimg ? `<img src="${h.pimg}" alt="" onerror="this.style.visibility='hidden'">` : h.img !== undefined ? pic(h.img, h.c || "consult") : "↗"}</span><span><b>${esc(h.n)}</b><small>${esc(h.s)}</small></span></a>`).join("")}`).join("")
        : `<p class="srch-none">${esc(tr("sr_none"))}</p><button class="btn btn-coral sm" data-book="consult">${esc(tr("book"))} ↗</button>`;
      bindBook(); };
    q.oninput = draw; q.value = ""; draw(); ov.hidden = false; document.documentElement.classList.add("mn-lock"); setTimeout(() => q.focus(), 30);
    $(".srch-x", ov).onclick = close; $(".srch-b", ov).onclick = close; R.onclick = e => { if (e.target.closest("a")) close(); };
    q.onkeydown = e => { if (e.key === "Escape") close(); if (e.key === "Enter") { const a = $("a.srch-i", R); if (a) { location.hash = a.getAttribute("href"); close(); } } };
  }
  document.addEventListener("click", e => { if (e.target.closest("#hSearch")) openSearch(); });
  document.addEventListener("keydown", e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); } });
  /* ---------- Rebody Prime & Rebody X ---------- */
  let pxF = "all", xF = "all";
  function pheroMedia(p) { const el = $("#pgMedia"); if (!el) return; const ph = el.closest(".phero");
    const prods = ["gluta", "marine", "multi", "biotin", "ananas", "control", "greencoffee"];
    const im = k => { const m = k && (M.img[k] || stockImg(k)); return m ? m.s800 : ""; };
    const PH = { treatments: ["c", ["face", "skin", "body"].map(c => cImg(c)).filter(Boolean)], results: ["c", [tImg("hydra"), tImg("cristal"), tImg("filler")].filter(Boolean)], packages: ["c", (C.packages || []).map(k => pImg(k.id)).filter(Boolean)], plan: ["c", [cImg("face"), cImg("body"), cImg("skin")].filter(Boolean)],
      prime: ["p", ["multi", "marine", "gluta"]], x: ["p", ["greencoffee", "ananas", "control"]], cart: ["p", ["biotin", "multi", "ananas"]], about: ["c", [S.prom && S.prom[0], S.prom && S.prom[1], cImg("skin")].filter(Boolean)], journal: ["c", [1, 2, 3].map(i => S.art && S.art[i]).filter(Boolean)], expert: ["c", [tImg("consult"), cImg("face")].filter(Boolean)], clinic: ["c", [cImg("body"), cImg("skin")].filter(Boolean)] }[p];
    const list = PH ? PH[1].slice(0, 3) : []; ph.classList.toggle("has-media", list.length > 0); ph.classList.toggle("pm-prod", !!PH && PH[0] === "p");
    el.innerHTML = !list.length ? "" : PH[0] === "p" ? list.map((k, i) => `<img class="pm-p pm${i}" src="${pxImg(k)}" alt="" loading="lazy" onerror="this.remove()">`).join("")
      : list.map((k, i) => { const src = typeof k === "string" ? im(k) : (k.s800 || ""); return src ? `<div class="pm-c pm${i}"><img src="${src}" alt="" loading="lazy"></div>` : ""; }).join(""); }
  function xPacks() { const x = $("#xPacks"); if (x && !x.childElementCount) x.innerHTML = ["marine", "ananas", "greencoffee"].map((k, i) => `<img class="xp${i}" src="${pxImg(k)}" alt="" loading="lazy" onerror="this.remove()">`).join(""); }
  const pxImg = k => `assets/products/${k}.webp`;
  const pm = (pr, w) => { if (!pr) return ""; const v = w ? pr["w" + cur] : pr[cur]; return v ? money(v) : ""; };
  function renderPrime() {
    if (!$("#pxGrid") || !C.prime) return; const home = page === "home";
    const cats = ["all", "collagen", "beauty", "drinks", "tea"];
    $("#pxTabs").innerHTML = cats.map(c => `<button class="chip" data-pf="${c}" aria-pressed="${c === pxF}">${esc(tr("px_" + c))}</button>`).join(""); $("#pxTabs").hidden = home;
    $$("#pxTabs .chip").forEach(b => b.onclick = () => { pxF = b.dataset.pf; renderPrime(); });
    const L = C.prime.filter(p => pxF === "all" || p.cat === pxF).slice(0, 99);
    $("#pxGrid").innerHTML = L.map(p => { const now = pm(p.price), was = pm(p.price, 1), off = p.price && p.price.wGBP ? Math.round((1 - p.price.GBP / p.price.wGBP) * 100) : 0;
      return `<article class="px-card">${off ? `<span class="px-off">\u2066−${off}%\u2069</span>` : ""}<div class="px-fig"><i class="px-glow"></i><img src="${pxImg(p.img)}" alt="${esc(tr("pr_" + p.id))}" loading="lazy" onerror="this.parentNode.classList.add('noimg')"><span class="px-ph">Rebody</span><i class="px-floor"></i></div>
        <div class="px-tx"><small>${esc(tr("px_" + p.cat))}</small><h3><a class="px-lnk" href="#p-${p.id}">${esc(tr("pr_" + p.id))}</a></h3><p>${esc(tr("pd_" + p.id))}</p>
        <div class="px-pr">${now ? `<b>${esc(now)}</b>${was ? `<s>${esc(was)}</s>` : ""}` : `<span>${esc(tr("px_ask"))}</span>`}</div>
        <div class="px-act"><a class="btn btn-line sm" href="#p-${p.id}">${esc(tr("pp_view"))}</a>${p.price && p.price[cur] ? `<button class="btn btn-coral sm" data-shop="p:${p.id}">${esc(tr(shop.has("p:" + p.id) ? "cart_added" : "cart_add"))}</button>` : `<button class="btn btn-line sm" data-notify="${p.id}">${esc(tr("px_buy"))}</button>`}</div></div></article>`; }).join("");
    bindBook(); bindShop();
  }
  function renderX() {
    if (!$("#xGrid") || !C.xoffers) return; const home = page === "home";
    const cats = ["all", "fit", "collagen", "beauty"];
    $("#xTabs").innerHTML = cats.map(c => `<button class="chip" data-xf="${c}" aria-pressed="${c === xF}">${esc(tr(c === "all" ? "px_all" : "xx_" + c))}</button>`).join(""); $("#xTabs").hidden = home;
    $$("#xTabs .chip").forEach(b => b.onclick = () => { xF = b.dataset.xf; renderX(); });
    const L = C.xoffers.filter(o => o.items.every(it => C.prime.some(p => p.id === it))).filter(o => xF === "all" || o.tag === xF).slice(0, 99);
    $("#xGrid").innerHTML = L.map(o => { const off = Math.round((1 - o.price.GBP / o.price.wGBP) * 100);
      return `<article class="x-card"><span class="x-off">\u2066−${off}%\u2069</span><div class="x-fig"><span class="px-ph">Rebody <b>X</b></span>${o.items.map((it, i) => `<img src="${pxImg((C.prime.find(p => p.id === it) || {}).img || it)}" alt="" loading="lazy" style="--i:${i};--n:${o.items.length}" onerror="this.style.display='none';this.parentNode.classList.add('noimg')">`).join("")}</div>
        <div class="x-tx"><small class="x-tag">${esc(tr("xx_" + o.tag))}</small><h3>${esc(tr("xb_" + o.id))}</h3><p class="x-why">${esc(tr("xw_" + o.id))}</p>
        <ul class="x-items">${o.items.map(it => { const pr = C.prime.find(p => p.id === it) || {}; return `<li><img src="${pxImg(pr.img || it)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><span><b>${esc(tr("pr_" + it))}</b><small>${esc(tr("pd_" + it))}</small></span></li>`; }).join("")}</ul>
        <div class="x-meta"><span>📦 ${o.items.length} ${esc(tr("xx_items"))}</span><span>🗓 ${esc(tr("xx_days"))}</span><span class="x-save">${esc(tr("xx_save"))} ${esc(money((o.price["w" + cur] || 0) - (o.price[cur] || 0)))}</span></div>
        <div class="px-pr"><b>${esc(pm(o.price))}</b><s>${esc(pm(o.price, 1))}</s></div>
        <div class="px-act"><button class="btn btn-coral sm" data-shop="x:${o.id}">${esc(tr(shop.has("x:" + o.id) ? "cart_added" : "cart_add"))}</button><button class="btn btn-line sm" data-xd="${o.id}">${esc(tr("details"))}</button></div></div></article>`; }).join("");
    $$("[data-xd]").forEach(b => b.onclick = () => openBundle(b.dataset.xd));
    bindBook(); bindShop();
  }
  /* smooth horizontal scroller: wheel, drag, arrows */
  function hScroll(el) { if (!el || el.dataset.hs) return; el.dataset.hs = 1;
    const wrap = document.createElement("div"); wrap.className = "hs-wrap"; el.parentNode.insertBefore(wrap, el); wrap.appendChild(el);
    wrap.insertAdjacentHTML("beforeend", `<button type="button" class="hs-btn prev" aria-label="Previous">‹</button><button type="button" class="hs-btn next" aria-label="Next">›</button>`);
    const rtl = () => getComputedStyle(el).direction === "rtl";
    const upd = () => { const max = el.scrollWidth - el.clientWidth, x = Math.abs(el.scrollLeft); wrap.classList.toggle("at-start", x < 4); wrap.classList.toggle("at-end", x > max - 4); wrap.classList.toggle("no-ov", max < 4); };
    el.addEventListener("scroll", upd, { passive: true }); setTimeout(upd, 50); addEventListener("resize", upd);
    $(".prev", wrap).onclick = () => el.scrollBy({ left: (rtl() ? 1 : -1) * el.clientWidth * .7, behavior: "smooth" });
    $(".next", wrap).onclick = () => el.scrollBy({ left: (rtl() ? -1 : 1) * el.clientWidth * .7, behavior: "smooth" });
    el.addEventListener("wheel", e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && el.scrollWidth > el.clientWidth) { e.preventDefault(); el.scrollBy({ left: (rtl() ? -1 : 1) * e.deltaY, behavior: "auto" }); } }, { passive: false });
    let down = false, sx = 0, sl = 0; const host = el.closest("#bkStep") || el;
    el.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; down = true; sx = e.clientX; sl = el.scrollLeft; host.dataset.drag = "0"; });
    addEventListener("pointermove", e => { if (!down) return; const d = e.clientX - sx; if (Math.abs(d) > 5) { host.dataset.drag = "1"; el.classList.add("dragging"); } el.scrollLeft = sl - d; });
    addEventListener("pointerup", () => { if (!down) return; down = false; el.classList.remove("dragging"); setTimeout(() => { host.dataset.drag = "0"; }, 30); });
  }
  function renderCart() { let fb = $("#cartFab"); if (!fb) { document.body.insertAdjacentHTML("beforeend", `<a class="cart-fab" id="cartFab" href="#cart" aria-label="Basket"></a>`); fb = $("#cartFab"); }
    const ct = cartTotals(); fb.hidden = (!plan.size && !shop.size) || page === "cart"; const hn = $("#hCartN"); if (hn) { hn.textContent = plan.size + shop.size; hn.hidden = !(plan.size + shop.size); }
    fb.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6.2"/><circle cx="9.5" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/></svg><b>${plan.size + shop.size}</b><span>${esc(tr("cart_view"))} · ${esc(money(lastTotal + ct.sp))}</span>`; }
  function renderSpread() {
    $("#mths").innerHTML = C.instalments.map(m => `<button data-m="${m}" aria-pressed="${m === months}">${m} ${esc(tr("months"))}</button>`).join("");
    $$("#mths button").forEach(b => b.onclick = () => { months = +b.dataset.m; renderSpread(); });
    const el = $("#spAmt"); if (!lastTotal) { el.textContent = "—"; el.dataset.v = 0; return; }
    tween(el, Math.round(lastTotal / months * 100) / 100, true); el.dataset.suffix = "";
    setTimeout(() => { if (lastTotal) el.textContent = money(Math.round(lastTotal / months * 100) / 100, true) + tr("per_month"); }, 520);
  }

  /* ---------- treatment drawer ---------- */
  let lastFocus = null;
  function openDetail(id) {
    const t = tById(id); if (!t) return; lastFocus = document.activeElement;
    $("#drawerBody").innerHTML = `<div class="dimg">${pic(tImg(id) || cImg(t.cat), t.cat, "gc-img", "(max-width: 600px) 92vw, 520px")}</div><small class="dcat">${esc(tr("c_" + t.cat))}</small>
      <h2>${esc(tr("t_" + id))}</h2><p>${esc(tr("d_" + id))}</p>
      <div class="facts"><div><small>${esc(tr("dr_price"))}</small><b>${t.price[cur] ? esc(tr("from")) + " " : ""}${esc(money(t.price[cur]))}</b> <small>${esc(tr("u_" + id))}</small></div>
      <div><small>${esc(tr("dr_time"))}</small><b>${t.minutes} ${esc(tr("dr_min"))}</b></div>
      <div><small>${esc(tr("dr_sessions"))}</small><b>${esc(sesTxt(t.sessions))}</b></div>
      <div><small>${esc(tr("dr_down"))}</small><b>${esc(tr("dn_" + t.downtime))}</b></div></div>
      <h4>${esc(tr("dr_how"))}</h4><p>${esc(tr("how_" + id))}</p>${t.cat === "surgery" ? `<p class="surg-note">${esc(tr("surg_note") + " " + tr("surg_nooffer"))}</p>` : ""}<h4>${esc(tr("dr_after"))}</h4><p>${esc(tr("ac_" + t.downtime))}</p><p class="vary">${esc(tr("results_vary"))}</p>
      <div class="acts"><button class="btn btn-coral" data-book="${id}">${esc(tr("book_now"))}</button><a class="btn btn-line" href="#t-${id}" data-close-drawer>${esc(tr("sv_full"))} ↗</a>${t.price[cur] ? `<button class="btn btn-line" data-add2="${id}">+ ${esc(tr("add"))}</button>` : ""}</div>`;
    $("#scrim").hidden = false; const d = $("#drawer"); d.classList.add("open"); d.setAttribute("aria-hidden", "false");
    $(".close", d).focus();
    $$("[data-add2]", d).forEach(b => b.onclick = () => { if (!plan.has(id)) plan.set(id, t.n || 1); renderMoney(); renderPlan(); toast("✓ " + tr("t_" + id)); });
    bindBook();
  }
  document.addEventListener("click", e => { if (e.target.closest("[data-close-drawer]")) { $("#drawer").classList.remove("open"); $("#scrim").hidden = true; } });
  function closeAll() { $("#drawer").classList.remove("open"); $("#drawer").setAttribute("aria-hidden", "true"); $("#scrim").hidden = true; $("#modal").hidden = true; document.body.style.overflow = ""; if (lastFocus) lastFocus.focus(); }
  function bindDetails() { $$("[data-detail]").forEach(el => el.onclick = e => { e.preventDefault(); openDetail(el.dataset.detail); }); }
  $("#scrim").onclick = closeAll; $$("[data-close]").forEach(b => b.onclick = closeAll);
  addEventListener("keydown", e => { if (e.key === "Escape") closeAll(); });

  /* ---------- booking flow ---------- */
  const bk = { step: 0, treat: "consult", who: "any", day: null, time: null, name: "", phone: "", email: "", note: "" };
  const STEPS = ["b1", "b2", "b3", "b4", "b5"], skipWho = C.clinicians.length < 2;
  const shown = () => STEPS.map((s, i) => i).filter(i => !(skipWho && i === 1));
  function days() { const out = [], d = new Date(); d.setHours(0, 0, 0, 0); for (let i = 0; out.length < 14; i++) { const x = new Date(d); x.setDate(d.getDate() + i); out.push(x); } return out; }
  function slotsFor(day) { if (!day) return []; const wd = day.getDay(); if (wd === 5) return [];
    const last = 22, s = []; for (let h = 10; h <= last; h++) for (const m of [0, 30]) s.push(`${String(h).padStart(2, "0")}:${m ? "30" : "00"}`);
    const seed = day.getDate() * 7 + day.getMonth(), now = new Date(), today = day.toDateString() === now.toDateString();
    return s.map((t, i) => { const [hh, mm] = t.split(":").map(Number); const past = today && (hh * 60 + mm) <= now.getHours() * 60 + now.getMinutes() + 60;
      return { t, free: !past && ((i * 13 + seed) % 5) !== 0 }; }); }
  const fmtDay = (d, o) => new Intl.DateTimeFormat(lang === "en" ? "en-GB" : lang === "ar" ? "ar-u-nu-latn" : lang, o).format(d);
  function openBook(pre) {
    lastFocus = document.activeElement;
    bk.step = 0; bk.time = null; bk.day = null; bk.cat = null;
    if (pre && pre.startsWith("pkg:")) bk.treat = pre; else if (pre && tById(pre)) bk.treat = pre; else if (pre === "plan" && plan.size) bk.treat = "plan"; else bk.treat = "consult";
    $("#modal").hidden = false; document.body.style.overflow = "hidden"; renderBook(); $("#modal .close").focus();
  }
  function bindBook() { $$("[data-book]").forEach(b => b.onclick = e => { e.preventDefault(); $("#drawer").classList.remove("open"); $("#scrim").hidden = true; openBook(b.dataset.book); }); }
  function treatLabel(v) { if (v === "plan") return tr("plan_title"); if (v.startsWith("pkg:")) return tr("pk_" + v.slice(4)); return tr("t_" + v); }
  function renderBook() {
    $("#prog").innerHTML = shown().map(i => `<li class="${i <= bk.step ? "on" : ""}" title="${esc(tr(STEPS[i]))}"></li>`).join("");
    const S = $("#bkStep"); let h = `<div class="bk-h">${shown().indexOf(bk.step) + 1}. ${esc(tr(STEPS[bk.step]))}</div>`;
    if (bk.step === 0) {
      const cur0 = tById(bk.treat); if (!bk.cat) bk.cat = bk.treat.startsWith("pkg:") || bk.treat === "plan" ? "pk" : (cur0 ? cur0.cat : "consult");
      const tabs = [...C.categories.map(c => [c.id, tr("c_" + c.id)]), ["pk", tr("nav_packages")]];
      let opts = bk.cat === "pk" ? C.packages.map(p => ["pkg:" + p.id, money(p.price[cur])]) : C.treatments.filter(t => t.cat === bk.cat).map(t => [t.id, money(t.price[cur]) + " · " + tr("u_" + t.id)]);
      if (bk.cat === "pk" && plan.size) opts.push(["plan", money(lastTotal)]);
      const imgFor = v => { if (v.startsWith("pkg:")) return pImg(v.slice(4)); const t = tById(v); return t ? (tImg(v) || cImg(t.forCat || t.cat)) : null; };
      const catFor = v => { const t = tById(v); return t ? (t.forCat || t.cat) : "consult"; };
      h += `<div class="bk-tabs">${tabs.map(([v, l]) => `<button class="chip" data-bc="${v}" aria-pressed="${bk.cat === v}">${ICO[v] ? ico(v) : ""}${esc(l)}</button>`).join("")}</div>
        <div class="opts opts2${bk.cat === "pk" ? " opts-pk" : ""}">${opts.map(([v, s]) => { const t = tById(v);
          return `<button class="opt bo" data-v="${v}" aria-pressed="${bk.treat === v}">${pic(imgFor(v), catFor(v), "bo-img", "80px")}<span class="bo-tx"><b>${esc(treatLabel(v))}</b><small>${esc(s)}</small>${v.startsWith("pkg:") ? (() => { const pk = C.packages.find(x => x.id === v.slice(4)), I = pkInfo(pk); return `<small class="bo-d">${esc(tr("pkd_" + pk.id))}</small><span class="bo-inc">${pk.items.map(i => `<em>✓ ${esc(tr(i))}</em>`).join("")}</span><small class="bo-meta">⏱ ${I.ses} ${esc(tr("sessions"))} · ${esc(tr("pkt_" + pk.id))}${I.save > 0 ? ` · <b class="bo-save">${esc(tr("xx_save"))} ${esc(money(I.save))}</b>` : ""}</small>`; })() : ""}${t ? `<small class="bo-meta">⏱ ${t.minutes} ${esc(tr("dr_min"))}${t.downtime && t.downtime !== "none" ? " · " + esc(tr("dn_" + t.downtime)) : ""}</small>` : ""}</span><i class="bo-ck">✓</i></button>`; }).join("")}</div>`;
    } else if (bk.step === 1) {
      h += `<div class="opts">${C.clinicians.map(c => `<button class="opt" data-w="${c}" aria-pressed="${bk.who === c}"><b>${esc(tr(c))}</b></button>`).join("")}</div>`;
    } else if (bk.step === 2) {
      h += `<div class="days">${days().map(d => { const k = d.toDateString(), off = d.getDay() === 5;
        return `<button class="day" data-d="${k}" aria-pressed="${bk.day === k}" ${off ? "disabled" : ""}><small>${esc(fmtDay(d, { weekday: "short" }))}</small><b>${d.getDate()}</b><small>${esc(fmtDay(d, { month: "short" }))}</small></button>`; }).join("")}</div>`;
      if (bk.day) { const sl = slotsFor(new Date(bk.day));
        h += sl.length ? `<div class="slots">${sl.map(s => `<button class="slot" data-t="${s.t}" aria-pressed="${bk.time === s.t}" ${s.free ? "" : "disabled"}>${s.t}</button>`).join("")}</div>` : `<p class="err">${esc(tr("no_slots"))}</p>`; }
      else h += `<p style="color:var(--muted);margin-top:12px">${esc(tr("pick_time"))}</p>`;
    } else if (bk.step === 3) {
      if (ck.user && !bk.name) { const nm = ck.user === tr("db_guest_n") ? "" : ck.user; bk.name = nm.split(" ")[0] || ""; bk.last = nm.split(" ").slice(1).join(" "); }
      if (ck.contact && !bk.phone && /^\+/.test(ck.contact)) bk.phone = ck.contact.replace(/^\+\d+\s*/, "");
      const R = `<em class="req">*</em>`, O = `<em class="optl">${esc(tr("f_opt"))}</em>`;
      h += `${ck.user ? `<p class="bk-signed"><i class="ok">✓</i> ${esc(tr("ck_signed"))} <b>${esc(ck.user)}</b> — ${esc(tr("bk_pref"))}</p>` : `<p class="bk-signed">${esc(tr("bk_have"))} <a href="#account" class="lnk">${esc(tr("ck_signin"))}</a></p>`}
        <div class="bkf bkf2"><label>${esc(tr("ac_first"))} ${R}<input id="bn" value="${esc(bk.name)}" autocomplete="given-name" required></label>
        <label>${esc(tr("ac_last"))} ${R}<input id="bl" value="${esc(bk.last || "")}" autocomplete="family-name" required></label>
        <label class="full">${esc(tr("ck_phone"))} ${R}${telField('id="bp"', bk.phone)}</label>
        <label class="full">${esc(tr("f_email").replace(/\s*\(.*\)/, ""))} ${O}<input id="be" type="email" dir="ltr" value="${esc(bk.email)}" autocomplete="email" placeholder="name@email.com"></label>
        <label class="full">${esc(tr("f_note").replace(/\s*\(.*\)/, ""))} ${O}<textarea id="bt" rows="2">${esc(bk.note)}</textarea></label><p class="bk-legend">${R} ${esc(tr("f_req"))}</p><p class="err" id="berr"></p></div>`;
    } else {
      const d = new Date(bk.day);
      h += `<table class="sumtbl"><tr><td>${esc(tr("b1"))}</td><td>${esc(treatLabel(bk.treat))}</td></tr>${skipWho ? "" : `<tr><td>${esc(tr("b2"))}</td><td>${esc(tr(bk.who))}</td></tr>`}
        <tr><td>${esc(tr("b3"))}</td><td>${esc(fmtDay(d, { weekday: "long", day: "numeric", month: "long" }))} · ${esc(bk.time)}</td></tr><tr><td>${esc(tr("f_name"))}</td><td>${esc((bk.name + " " + (bk.last || "")).trim())}</td></tr><tr><td>${esc(tr("f_phone"))}</td><td dir="ltr">+${esc(bk.cc || "")} ${esc(bk.phone)}</td></tr></table>`;
    }
    S.innerHTML = h; if (bk.step === 3) bindTel(S, () => { ["bn", "bl", "bp", "be", "bt"].forEach(i => { const x = $("#" + i); if (x) bk[{ bn: "name", bl: "last", bp: "phone", be: "email", bt: "note" }[i]] = x.value; }); renderBook(); });
    $$(".opt[data-v]", S).forEach(b => b.onclick = () => { bk.treat = b.dataset.v; renderBook(); });
    $$("[data-bc]", S).forEach(b => b.onclick = e => { if (S.dataset.drag === "1") { e.preventDefault(); return; } const sl = $(".bk-tabs", S).scrollLeft; bk.cat = b.dataset.bc; renderBook(); const nt = $(".bk-tabs", $("#bkStep")); if (nt) { nt.scrollLeft = sl; const a = $("[aria-pressed=true]", nt); a && a.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" }); } });
    hScroll($(".bk-tabs", S)); { const tb = $(".bk-tabs", S), on = tb && $('[aria-pressed="true"]', tb); if (on && !tb.dataset.sc) { tb.dataset.sc = 1; const r = on.getBoundingClientRect(), R = tb.getBoundingClientRect(); tb.scrollLeft += (r.left + r.width / 2) - (R.left + R.width / 2); } }
    $$(".opt[data-w]", S).forEach(b => b.onclick = () => { bk.who = b.dataset.w; renderBook(); });
    $$(".day", S).forEach(b => b.onclick = () => { bk.day = b.dataset.d; bk.time = null; renderBook(); });
    $$(".slot", S).forEach(b => b.onclick = () => { bk.time = b.dataset.t; renderBook(); });
    $("#bkBack").style.visibility = bk.step ? "visible" : "hidden";
    { const t = tById(bk.treat), sb = $("#bkSum"); if (sb) { const pr = bk.treat.startsWith("pkg:") ? money((C.packages.find(p => "pkg:" + p.id === bk.treat) || { price: {} }).price[cur]) : bk.treat === "plan" ? money(lastTotal) : t ? money(t.price[cur]) : "";
      sb.innerHTML = `<span class="bs-ck">✓</span><span class="bs-tx"><small>${esc(tr("bk_your"))}</small><b>${esc(treatLabel(bk.treat))}</b>${bk.date ? `<small>${esc(String(bk.date))}${bk.time ? " · " + esc(bk.time) : ""}</small>` : ""}</span><b class="bs-pr">${esc(pr)}</b>`; } }
    $("#bkNext").textContent = tr(bk.step === 4 ? "confirm" : "next");
    $("#bkNext").disabled = bk.step === 2 && !bk.time;
  }
  $("#bkBack").onclick = () => { if (bk.step) { bk.step--; if (skipWho && bk.step === 1) bk.step = 0; renderBook(); } };
  $("#bkNext").onclick = () => {
    if (bk.step === 3) { bk.name = $("#bn").value.trim(); bk.last = $("#bl").value.trim(); bk.phone = $("#bp").value.trim(); bk.cc = ccNow()[1]; bk.email = $("#be").value.trim(); bk.note = $("#bt").value.trim();
      const miss = [!bk.name && "#bn", !bk.last && "#bl", bk.phone.replace(/\D/g, "").length < 7 && "#bp"].filter(Boolean); $$("#bkStep .bad").forEach(x => x.classList.remove("bad")); miss.forEach(q => $(q).closest("label").classList.add("bad"));
      if (bk.email && !/^\S+@\S+\.\S+$/.test(bk.email)) { $("#be").closest("label").classList.add("bad"); miss.push("#be"); }
      if (miss.length) { $("#berr").textContent = tr("f_fix"); return; } }
    if (bk.step === 4) { closeAll(); toast(tr("booked")); return; }
    bk.step++; if (skipWho && bk.step === 1) bk.step = 2; renderBook();
  };

  /* ---------- one video at a time ---------- */
  document.addEventListener("play", e => { $$("video").forEach(v => { if (v !== e.target) v.pause(); }); }, true);

  /* ---------- misc ---------- */
  let tt; function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 2600); }
  $("#refBtn").onclick = () => toast(tr("demo"));
  $("#news").onsubmit = e => { e.preventDefault(); toast(tr("demo")); };
  const mnClose = () => { $("#mnav").classList.remove("open"); $("#burger").textContent = "☰"; document.documentElement.classList.remove("mn-lock"); };
  if ($("#mnClose")) $("#mnClose").onclick = mnClose;
  addEventListener("keydown", e => { if (e.key === "Escape" && $("#mnav").classList.contains("open")) mnClose(); });
  $("#burger").onclick = () => { const o = $("#mnav").classList.toggle("open"); $("#burger").textContent = o ? "✕" : "☰"; document.documentElement.classList.toggle("mn-lock", o); };
  $("#mnav").addEventListener("click", e => { if (e.target.closest("a,button")) setTimeout(() => { $("#mnav").classList.remove("open"); $("#burger").textContent = "☰"; document.documentElement.classList.remove("mn-lock"); }, 0); });
  if ($("#themeBtn")) $("#themeBtn").onclick = () => { const t = document.documentElement.dataset.theme === "light" ? "dark" : "light"; document.documentElement.dataset.theme = t; store.set("theme", t); };
  $$("#langSeg button").forEach(b => b.onclick = () => { lang = b.dataset.lang; store.set("lang", lang); if (lang === "ar" && !store.get("curPicked", "")) { cur = "SAR"; store.set("cur", cur); setSeg($("#curSeg"), "cur", cur); } setSeg($("#langSeg"), "lang", lang); renderAll(); });
  $$("#ctySeg button").forEach(b => b.onclick = () => { const c = b.dataset.cty; store.set("cty", c); setSeg($("#ctySeg"), "cty", c);
    const nc = { GB: "GBP", SA: "SAR", AE: "AED" }[c]; const cb = $(`#curSeg button[data-cur="${nc}"]`); if (cb) cb.click(); });
  $$("#curSeg button").forEach(b => b.onclick = () => { setTimeout(() => { renderPrime(); renderX(); }, 0); cur = b.dataset.cur; store.set("cur", cur); store.set("curPicked", "1"); document.documentElement.dataset.cur = cur; setSeg($("#curSeg"), "cur", cur); renderMoney(); renderPlan(); if (page === "service") renderService(); toast(cur === "GBP" ? "£ GBP" : cur === "SAR" ? "\u20C1 SAR" : cur === "AED" ? "\u20C3 AED" : "€ EUR"); });

  /* ---------- service detail page ---------- */
  function renderService() {
    const t = tById(svcId); if (!t) return; const id = t.id, K = (window.RB_CAT[lang] || window.RB_CAT.en)[t.cat] || window.RB_CAT.en.consult;
    const XL = (window.RB_SVC || {})[lang] || (window.RB_SVC || {}).en || {}, U = XL._ui || {}, K2 = XL[t.cat] || XL.consult || { steps: [], suit: [], pre: [], cmp: { cols: [], rows: [] }, faq: [] };
    const st = ["no", "yes", "maybe"];
    const opts = C.treatments.filter(x => x.cat === t.cat).sort((p, q) => (p.id === id ? -1 : q.id === id ? 1 : 0));
    const img = { face: "skin", skin: "ritual", body: "hero" }[t.cat], p = t.price[cur];
    const rel = C.treatments.filter(x => x.cat === t.cat && x.id !== id).slice(0, 8);
    const res = C.results.filter(r => r.treatment === id || (tById(r.treatment) || {}).cat === t.cat).slice(0, 3);
    $("#svc").innerHTML = `
    <div class="sv-hero"><div class="wrap sv-grid">
      <div><nav class="crumbs"><a href="#home">${esc(tr("pg_home"))}</a><span>/</span><a href="#treatments">${esc(tr("pg_treatments"))}</a><span>/</span><a href="#prices" data-cat="${t.cat}">${esc(tr("c_" + t.cat))}</a></nav>
        <div class="lab sv-lab"><i></i>${esc(tr("c_" + t.cat))} ${tagsFor(t)}</div>
        <h1 class="sv-t">${esc(tr("t_" + id))}</h1><p class="sv-tag">${esc(U.tag || "")}</p><p class="sv-d">${esc(tr("d_" + id))}</p>
        <div class="sv-facts"><span><small>${esc(tr("sv_price"))}</small><b>${esc(money(p))}</b></span><span><small>${esc(tr("sv_min"))}</small><b dir="ltr">${t.minutes}</b></span><span><small>${esc(tr("sv_ses"))}</small><b>${esc(sesTxt(t.sessions))}</b></span><span><small>${esc(tr("sv_down"))}</small><b>${esc(tr("dns_" + t.downtime))}</b></span></div>
        <div class="row"><button class="btn btn-coral" data-book="${id}">${esc(tr("sv_book"))} ↗</button><button class="btn btn-line" data-svadd="${id}">${plan.has(id) ? "✓ " + esc(tr("added")) : "+ " + esc(tr("add"))}</button></div></div>
      <div class="sv-media gcard">${pic(tImg(id), t.cat, "gc-img", "(max-width: 900px) 92vw, 480px")}${ico(t.cat, "bigico")}
        <div class="gc-top"><span class="ico-w">${ico(t.cat)}</span><span class="lab"><i></i>${esc(tr("sv_glance"))}</span></div>
        <div class="sv-price"><small>${esc(tr("sv_price"))}</small><b>${esc(money(p))}</b><span>${esc(tr("u_" + id))}</span></div></div>
    </div></div>
    <section class="sec sv-nums"><div class="wrap nums">
      <div><b class="sv-n">${esc(money(p))}</b><span>${esc(tr("sv_price"))} · ${esc(tr("u_" + id))}</span></div>
      <div><b data-to="${t.minutes}">${t.minutes}</b><span>${esc(tr("sv_min"))}</span></div>
      <div><b class="sv-n">${esc(sesTxt(t.sessions))}</b><span>${esc(tr("sv_ses"))}</span></div>
      <div><b class="sv-n">${esc(tr("dns_" + t.downtime))}</b><span>${esc(tr("sv_down"))}</span></div></div></section>
    <section class="sec sv-how"><div class="wrap sv-two">
      <div class="sv-how-h"><h2 class="h2">${esc(tr("sv_how"))}</h2>${pic(tImg(id) || cImg(t.cat), t.cat, "gc-img sv-how-img", "(max-width: 900px) 92vw, 480px")}</div>
      <div><p class="sv-lead">${esc(tr("how_" + id))}</p>
        ${t.cat === "surgery" ? `<p class="surg-note">${esc(tr("surg_note") + " " + tr("surg_nooffer"))}</p>` : ""}
        ${(window.RB_DEV ? window.RB_DEV.list.filter(d => d.tx.includes(id)) : []).map(d => `<a class="dv-chip big" href="#dv-${d.id}">${ico(d.ico)} ${esc(d.name)} <small>${esc(d.maker)}</small> ↗</a>`).join("")}
        <div class="gcard sv-after"><div class="gc-top"><span class="ico-w">${ico("consult")}</span><span class="lab"><i></i>${esc(tr("sv_after"))}</span></div><p>${esc(tr("ac_" + t.downtime))}</p></div></div>
    </div></section>
    <section class="sec" style="padding-top:0"><div class="wrap">
      <div class="sec-head"><div><div class="eyebrow">${esc(tr("c_" + t.cat))}</div><h2 class="h2">${esc(tr("sv_ben"))}</h2></div></div>
      <div class="sv-ben">${K.ben.map(([h, d], i) => `<div class="gcard"><span class="sv-num">${String(i + 1).padStart(2, "0")}</span><h3>${esc(h)}</h3><span class="rule"></span><p>${esc(d)}</p>${ico(t.cat, "bigico")}</div>`).join("")}</div>
    </div></section>
    <section class="sec" style="padding-top:0"><div class="wrap sv-split">
      <div class="gcard">${pic(M.detail[id], null, "gc-img", "(max-width: 900px) 92vw, 600px")}<div class="gc-top"><span class="lab"><i></i>${esc(tr("sv_ideal"))}</span></div><ul class="sv-list">${K.ideal.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <div class="gcard">${vid(M.vids[id], "vin")}<div class="gc-top"><span class="lab"><i></i>${esc(tr("sv_time"))}</span></div>
        <div class="tline">${K.time.map(([w, d]) => `<div><i></i><b>${esc(w)}</b><span>${esc(d)}</span></div>`).join("")}</div></div>
    </div></section>
    <section class="sec" style="padding-top:0"><div class="wrap">
      <div class="sec-head"><div><div class="eyebrow">${esc(tr("c_" + t.cat))}</div><h2 class="h2">${esc(U.st)}</h2></div></div>
      <ol class="sv-steps">${K2.steps.map(([h, d], i) => `<li class="gcard"><span class="sv-num">${String(i + 1).padStart(2, "0")}</span><h3>${esc(h)}</h3><span class="rule"></span><p>${esc(d)}</p></li>`).join("")}</ol>
    </div></section>
    <section class="sec" style="padding-top:0"><div class="wrap">
      <div class="sec-head"><div><div class="eyebrow">${esc(tr("sv_ideal"))}</div><h2 class="h2">${esc(U.su)}</h2></div></div>
      <div class="sv-suit">${K2.suit.map(([h, ok, d]) => `<div class="gcard s-${st[ok]}"><span class="s-chip">${ok === 1 ? "✓" : ok === 0 ? "✕" : "?"} ${esc(U[st[ok]])}</span><h3>${esc(h)}</h3><p>${esc(d)}</p></div>`).join("")}</div>
      ${K2.areas ? `<div class="sv-areas"><small>${esc(U.ar)}</small><div>${K2.areas.map(x => `<span class="dv-chip">${esc(x)}</span>`).join("")}</div></div>` : ""}
    </div></section>
    <section class="sec" style="padding-top:0"><div class="wrap">
      <div class="sec-head"><div><div class="eyebrow">${esc(tr("c_" + t.cat))}</div><h2 class="h2">${esc(U.pr)}</h2></div><a class="link" href="#plan">${esc(U.fin_b)}</a></div>
      <div class="sv-prices">${opts.map(x => `<div class="gcard sv-pc${x.id === id ? " cur" : ""}">${pic(tImg(x.id), x.cat)}<h3><a href="#t-${x.id}">${esc(tr("t_" + x.id))}</a></h3><span class="rule"></span><div class="op"><small>${esc(tr("from"))}</small><b>${esc(money(x.price[cur]))}</b><span>${esc(tr("u_" + x.id))}</span></div><div class="sv-pa"><button class="btn btn-coral sm" data-book="${x.id}">${esc(tr("book_now"))} ↗</button><button class="btn btn-line sm${plan.has(x.id) ? " on" : ""}" data-svp="${x.id}">${esc(tr(plan.has(x.id) ? "cart_added" : "cart_add"))}</button>${x.id !== id ? `<a class="sv-det" href="#t-${x.id}">${esc(tr("details"))} →</a>` : `<span class="sv-det cur-l">✓ ${esc(tr("sv_this"))}</span>`}</div></div>`).join("")}</div>
      <div class="hprog"><i class="bar"><b style="width:100%"></b></i></div>
    </div></section>
    <section class="sec" style="padding-top:0"><div class="wrap sv-tables">
      <div class="gcard cmpc"><div class="gc-top"><span class="lab"><i></i>${esc(U.cm)}</span></div>
        <div class="cmp-g" style="--n:${K2.cmp.cols.length}"><div class="cmp-h"><span></span>${K2.cmp.cols.map((c, i) => `<span class="${i ? "" : "hl"}">${esc(c)}</span>`).join("")}</div>
        ${K2.cmp.rows.map(r => `<div class="cmp-r"><b>${esc(r[0])}</b>${r.slice(1).map((v, i) => `<span class="${i ? "" : "hl"}">${cmpCell(v, !i)}</span>`).join("")}</div>`).join("")}</div></div>
      <div class="gcard cmpc dfc"><div class="gc-top"><span class="lab"><i></i>${esc(U.df)}</span></div>
        <div class="df-h"><span></span><span class="hl">Rebody</span><span>${esc(U.ot)}</span></div>
        ${(XL._diff || []).map(r => `<div class="df-r"><b>${esc(r[0])}</b><span class="hl"><i class="ok">✓</i>${esc(r[1])}</span><span>${esc(lang === "ar" ? String(r[2]).replace(/(\d+\s*[–\-]\s*\d+)/g, "\u2066$1\u2069") : r[2])}</span></div>`).join("")}</div>
    </div></section>
    <section class="sec" style="padding-top:0"><div class="wrap sv-split">
      <div class="gcard"><div class="gc-top"><span class="ico-w">${ico(t.cat)}</span><span class="lab"><i></i>${esc(U.pre)}</span></div><ul class="sv-list">${K2.pre.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <div class="gcard sv-fin"><div class="gc-top"><span class="lab"><i></i>${esc(U.fin)}</span></div><h3>${esc(money(Math.ceil(t.price[cur] / 12)))}${esc(tr("per_month"))}</h3><span class="rule"></span><p>${esc(U.fin_d)}</p><a class="btn btn-line sm" href="#plan">${esc(U.fin_b)} ↗</a></div>
    </div></section>
    ${(() => { const cid = (window.RB_CONSULT || {})[t.cat]; const ct = cid && tById(cid); if (!ct || ct.id === id) return "";
      return `<section class="sec" style="padding-top:0"><div class="wrap"><div class="gcard sv-consult">${pic(tImg(id) || cImg(t.cat), t.cat, "gc-img", "(max-width: 900px) 92vw, 420px")}<div class="svc-tx"><div class="gc-top"><span class="lab"><i></i>${esc(tr("sc_kick"))}</span></div><h3>${esc(tr("t_" + cid))}</h3><p>${esc(tr("d_" + cid))}</p><ul class="sc-li">${tr("sc_inc_" + t.cat).split("|").map(x => `<li>${esc(x)}</li>`).join("")}</ul><div class="sc-row"><b>${esc(money(ct.price[cur]))}</b><small>${esc(tr("sc_redeem"))}</small><button class="btn btn-coral" data-book="${cid}">${esc(tr("sc_book"))} ↗</button></div></div></div></div></section>`; })()}
    ${res.length ? `<section class="sec" style="padding-top:0"><div class="wrap"><div class="sec-head"><div><div class="eyebrow">${esc(tr("res_kicker_u"))}</div><h2 class="h2">${esc(tr("sv_res"))}</h2></div><a class="link" href="#results">${esc(tr("res_more"))}</a></div>
      <div class="res-grid">${res.map(r => `<figure class="ba"><div class="cmp"><div class="side"><img src="${esc(r.before)}" alt="" loading="lazy"></div><div class="side after"><img src="${esc(r.after)}" alt="" loading="lazy"></div><span class="lab l">${esc(tr("res_before"))}</span><span class="lab r">${esc(tr("res_after"))}</span><div class="handle"></div><input type="range" min="0" max="100" value="50" aria-label="${esc(tr("res_drag"))}"></div><figcaption class="meta"><div><b>${esc(tr("ba_" + r.key))}</b></div></figcaption></figure>`).join("")}</div></div></section>` : ""}
    <section class="sec" style="padding-top:0"><div class="wrap fq"><div><div class="eyebrow">FAQ</div><h2 class="h2">${esc(tr("sv_faq"))}</h2></div>
      <div>${[...K.faq, ...K2.faq].map(([q, an], i) => `<details${i ? "" : " open"}><summary>${esc(q)}<i>+</i></summary><p>${esc(an)}</p></details>`).join("")}</div></div></section>

    <section class="sec sv-end"><div class="wrap"><div class="sv-end-c">${pic(tImg(id) || cImg(t.cat), t.cat, "sv-end-img", "(max-width: 900px) 92vw, 1200px")}
      <div class="sv-end-tx"><span class="sv-end-k">${esc(tr("t_" + id))}</span><h2>${esc(tr("sv_cta"))}</h2><p>${esc(tr("sv_cta_d"))}</p>
        <div class="sv-end-meta"><span><small>${esc(tr("sv_price"))}</small><b>${esc(money(p))}</b></span><span><small>${esc(tr("sv_min"))}</small><b dir="ltr">${t.minutes}</b></span><span><small>${esc(tr("sv_down"))}</small><b>${esc(tr("dns_" + t.downtime))}</b></span></div>
        <div class="sv-end-act"><button class="btn btn-coral" data-book="${id}">${esc(tr("sv_book"))} ↗</button><button class="btn btn-glass" data-book="consult">${esc(tr("t_consult"))}</button></div></div></div></div></section>`;
    $$("#svc .cmp").forEach(c => { const i = $("input", c); i.oninput = () => c.style.setProperty("--p", i.value + "%"); });
    $$("#svc [data-svadd]").forEach(b => b.onclick = () => { if (!plan.has(id)) { plan.set(id, t.n || 1); toast("✓ " + tr("t_" + id)); } renderService(); renderPlan(); renderMoney(); });
    bindBook(); bindCats(); bindDetails();
    $$("#svc [data-svp]").forEach(btn => btn.onclick = () => { const x = btn.dataset.svp; if (plan.has(x)) plan.delete(x); else { plan.set(x, tById(x).n || 1); toast("✓ " + tr("t_" + x)); } renderPlan(); renderMoney(); btn.textContent = tr(plan.has(x) ? "cart_added" : "cart_add"); btn.classList.toggle("on", plan.has(x)); });
    $$("#svc .sv-pc").forEach(c => { const im = c.querySelector(".gc-img"), a = c.querySelector("h3 a"); if (im && a) { im.style.cursor = "pointer"; im.onclick = () => location.hash = a.getAttribute("href"); } });
    svTabs();
    fitText($("#svc")); dispatchEvent(new Event("rb:svc"));
  }

  /* ---------- technology / devices page ---------- */
  let dvG = "fat", dvSel = null;
  function renderDevices() {
    const D = window.RB_DEV; if (!D) return; const L = l => (l && (l[lang] || l.en)) || "";
    $("#dvTabs").innerHTML = D.groups.map(g => `<button class="chip" data-dg="${g}" aria-pressed="${g === dvG}">${esc(tr("dg_" + g))} <small>${D.list.filter(d => d.g === g).length}</small></button>`).join("");
    const list = D.list.filter(d => d.g === dvG); if (!list.find(d => d.id === dvSel)) dvSel = list[0].id;
    $("#dvList").innerHTML = list.map((d, i) => `<li><button class="dv-item" data-dv="${d.id}" aria-pressed="${d.id === dvSel}">${S.dev[d.id] && S.img[S.dev[d.id]] ? `<span class="dv-thumb"><img src="${S.img[S.dev[d.id]].s}" alt="${esc(d.name)}" loading="lazy" width="56" height="56"></span>` : `<span class="dv-thumb">${ico(d.ico)}</span>`}<span class="cn">${String(i + 1).padStart(2, "0")}</span><b>${esc(d.name)}</b><small>${esc(d.tech)}</small></button></li>`).join("");
    const d = D.list.find(x => x.id === dvSel), tx = d.tx.filter(tById);
    $("#dvCard").innerHTML = `${pic(S.dev[d.id], null, "gc-img dv-img", "(max-width: 900px) 92vw, 700px")}${ico(d.ico, "bigico")}
      <div class="gc-top"><span class="ico-w">${ico(d.ico)}</span><span class="lab"><i></i>${esc(tr("dg_" + d.g))}</span><span class="pop">${esc(d.maker)}</span></div>
      <h3 class="dv-name">${esc(d.name)}</h3><span class="rule"></span>
      <p class="dv-txt">${esc(L(d.txt))}</p>
      <div class="dv-big">${d.big.map((v, i) => `<div><b>${esc(v)}</b><span>${esc(tr("dv_b" + (i + 1)))}</span></div>`).join("")}</div>
      <dl class="dv-spec"><div><dt>${esc(tr("dv_tech"))}</dt><dd>${esc(d.tech)}</dd></div><div><dt>${esc(tr("dv_areas"))}</dt><dd>${esc(L(d.areas))}</dd></div></dl>
      ${tx.length ? `<div class="dv-used"><small>${esc(tr("dv_used"))}</small><div>${tx.map(id => `<a class="dv-chip" href="#t-${id}">${esc(tr("t_" + id))} ↗</a>`).join("")}</div></div>` : ""}
      <div class="row"><button class="btn btn-coral" data-book="${tx[0] || "consult"}">${esc(tr("dv_book"))} ↗</button></div>`;
    $$("[data-dg]").forEach(b => b.onclick = () => { dvG = b.dataset.dg; dvSel = null; renderDevices(); });
    $$("[data-dv]").forEach(b => b.onclick = () => { dvSel = b.dataset.dv; renderDevices(); if (innerWidth < 900) $("#dvCard").scrollIntoView({ behavior: "smooth", block: "start" }); });
    bindBook(); fitText($("#devices")); dispatchEvent(new Event("rb:dev"));
  }

  /* ---------- pages (hash router) ---------- */
  const PAGES = ["home", "treatments", "results", "packages", "plan", "devices", "expert", "clinic", "prime", "x", "cart", "about", "journal", "account"];
  let svcId = null, pdId = null, artId = 1;
  let page = "home";
  const secs = () => $$("main [data-pages]");
  function show(p) {
    page = p; document.documentElement.dataset.page = p;
    secs().forEach(s => { const ps = (s.dataset.pages || "all").split(" "); s.hidden = !(ps.includes("all") || ps.includes(p)) || (s.id === "guarantee" && !C.guarantee); });
    $("#crumb").textContent = tr("pg_" + p); $("#pgTitle").textContent = tr("pg_" + p); $("#pgSub").textContent = tr("pgs_" + p); pheroMedia(p); if (p === "x") xPacks(); if (p === "about") { const n = $("#abtNums"); if (n) n.innerHTML = [[C.treatments.length, "abn_t"], [C.categories.filter(c => c.id !== "consult").length, "abn_c"], [(C.prime || []).length, "abn_p"], [3, "abn_m"]].map(([v, k]) => `<div><b dir="ltr">${v}</b><span>${esc(tr(k))}</span></div>`).join(""); }
    $$(".menu > li > a, .mnav a").forEach(a => a.classList.toggle("cur", a.getAttribute("href") === "#" + p));
    document.title = (p === "home" ? "" : (p === "service" && svcId ? tr("t_" + svcId) : p === "product" && pdId ? tr("pr_" + pdId) : p === "article" ? tr("e" + artId + "t") : tr("pg_" + p)) + " · ") + "Rebody";
    renderMoney(); renderResults(); renderPrime(); renderX(); if (p === "cart") renderCartPage(); if (p === "account") renderAccount(); if (p === "product") renderPDP(); if (p === "journal") renderJournal(); if (p === "article") renderArticlePage(); if (p === "service") { svTab = 0; renderService(); } if (p === "devices") renderDevices();
    requestAnimationFrame(() => fitText());
  }
  function target(hash) {
    const h = (hash || "").replace(/^#/, "");
    if (!h || h === "top") return ["home", null];
    if (PAGES.includes(h)) return [h, null];
    if (h.startsWith("t-") && tById(h.slice(2))) { svcId = h.slice(2); return ["service", null]; }
    if (h.startsWith("p-") && C.prime && C.prime.find(x => x.id === h.slice(2))) { pdId = h.slice(2); return ["product", null]; }
    if (/^a-[1-3]$/.test(h)) { artId = +h.slice(2); return ["article", null]; }
    if (h.startsWith("dv-")) { const d = window.RB_DEV.list.find(x => x.id === h.slice(3)); if (d) { dvSel = d.id; dvG = d.g; return ["devices", null]; } }
    const el = document.getElementById(h); const sec = el && el.closest("[data-pages]");
    if (!sec) return [page, null];
    const ps = sec.dataset.pages.split(" ").filter(x => x !== "all");
    return [ps.includes(page) ? page : ps[0] || page, el];
  }
  let busy = false;
  function route(first) {
    let [p, el] = target(location.hash);
    if (pending) { el = document.getElementById(pending) || el; pending = null; }
    const scroll = () => { if (el) { (window.RBScrollTo || (x => x.scrollIntoView()))(el); } else { if (window.RBScrollTop) window.RBScrollTop(); else scrollTo(0, 0); } };
    if (p === page && !first && p !== "service") { if (p === "devices") renderDevices(); scroll(); return; }
    const anim = !first && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    $("#mnav").classList.remove("open");
    if (!anim) { show(p); scroll(); if (first) setTimeout(scroll, 60); dispatchEvent(new Event("rb:page")); return; }
    if (busy) { route.q = true; return; } busy = true;
    const parts = [$("main"), $("footer")].filter(Boolean); parts.forEach(x => { x.classList.remove("pg-in"); x.classList.add("pg-out"); });
    setTimeout(() => { show(p); if (window.RBScrollTop) window.RBScrollTop(true); else scrollTo(0, 0); dispatchEvent(new Event("rb:page"));
      parts.forEach(x => { x.classList.remove("pg-out"); void x.offsetWidth; x.classList.add("pg-in"); }); if (el) setTimeout(scroll, 90);
      setTimeout(() => { parts.forEach(x => x.classList.remove("pg-in")); busy = false; if (route.q) { route.q = false; route(); } }, 380); }, 160);
  }
  let pending = null;
  function go(id, pref) { if (pref && page !== pref) { pending = id; if (location.hash === "#" + pref) route(); else location.hash = pref; return; } if (location.hash === "#" + id) route(); else location.hash = id; }
  addEventListener("hashchange", () => route());
  document.addEventListener("click", e => { const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute("href") === location.hash) { e.preventDefault(); route(); } });

  /* ---------- horizontal card scrollers: arrows, drag, progress ---------- */
  function scroller(box, bar, onIdx) {
    if (!box || box.dataset.sc) return; box.dataset.sc = 1;
    const upd = () => { const max = box.scrollWidth - box.clientWidth; const p = max > 0 ? box.scrollLeft / max : 0;
      if (bar) bar.style.width = Math.max(6, p * 100) + "%";
      if (onIdx) { const kids = [...box.querySelector(".htrack, .offers") ? box.querySelector(".htrack, .offers").children : box.children]; onIdx(Math.round(p * (kids.length - 1))); } };
    box.addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd); setTimeout(upd, 300);
    let down = false, sx = 0, sl = 0, moved = false;
    let vx = 0, lx = 0, lt = 0, raf = 0;
    box.addEventListener("dragstart", e => e.preventDefault());
    box.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse" || e.button) return; cancelAnimationFrame(raf); down = true; moved = false; sx = lx = e.clientX; lt = performance.now(); vx = 0; sl = box.scrollLeft; });
    addEventListener("pointermove", e => { if (!down) return; const d = e.clientX - sx; if (!moved && Math.abs(d) > 4) { moved = true; box.classList.add("drag"); } if (!moved) return; e.preventDefault();
      const t = performance.now(); vx = (e.clientX - lx) / Math.max(1, t - lt); lx = e.clientX; lt = t; box.scrollLeft = sl - d; });
    addEventListener("pointerup", () => { if (!down) return; down = false; box.classList.remove("drag"); if (!moved) return;
      let v = -vx * 16; const glide = () => { if (Math.abs(v) < .5) return; box.scrollLeft += v; v *= .94; raf = requestAnimationFrame(glide); }; glide(); });
    box.addEventListener("click", e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    return upd;
  }
  /* any Arabic/Persian digits typed in a field are stored as 0-9; phone fields keep digits and spaces only */
  document.addEventListener("input", e => { const el = e.target; if (!el || !/^(INPUT|TEXTAREA)$/.test(el.tagName) || /^(checkbox|radio|range|file)$/.test(el.type)) return;
    const v = el.value, n = v.replace(/[\u0660-\u0669]/g, d => d.charCodeAt(0) - 0x0660).replace(/[\u06F0-\u06F9]/g, d => d.charCodeAt(0) - 0x06F0);
    const t = (el.inputMode === "tel" || el.type === "tel") ? n.replace(/[^\d\s]/g, "") : n;
    if (t !== v) { const p = el.selectionStart; el.value = t; try { el.setSelectionRange(p - (v.length - t.length), p - (v.length - t.length)); } catch (x) {} } }, true);
  /* universal mouse drag for every horizontal scroller (prices, chips, tabs, tables…) */
  (() => { let box = null, sx = 0, sl = 0, moved = false, vx = 0, lx = 0, lt = 0, raf = 0;
    const hz = el => { for (let n = el; n && n !== document.body; n = n.parentElement) { if (n.dataset && (n.dataset.sc || n.dataset.hs)) return null; const cs = getComputedStyle(n); if (/(auto|scroll)/.test(cs.overflowX) && n.scrollWidth > n.clientWidth + 4) return n; } return null; };
    document.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse" || e.button || e.target.closest("input,textarea,select,[contenteditable]")) return; const b = hz(e.target); if (!b) return; cancelAnimationFrame(raf); box = b; moved = false; sx = lx = e.clientX; sl = b.scrollLeft; lt = performance.now(); vx = 0; });
    addEventListener("pointermove", e => { if (!box) return; const d = e.clientX - sx; if (!moved && Math.abs(d) > 5) { moved = true; box.classList.add("dragging-x"); } if (!moved) return; e.preventDefault(); const t = performance.now(); vx = (e.clientX - lx) / Math.max(1, t - lt); lx = e.clientX; lt = t; box.scrollLeft = sl - d; });
    addEventListener("pointerup", () => { if (!box) return; const b = box; box = null; b.classList.remove("dragging-x"); if (!moved) return; b.dataset.justDragged = 1; setTimeout(() => delete b.dataset.justDragged, 60); let v = -vx * 16; const g = () => { if (Math.abs(v) < .5) return; b.scrollLeft += v; v *= .94; raf = requestAnimationFrame(g); }; g(); });
    document.addEventListener("click", e => { const b = e.target.closest("[data-just-dragged]"); if (b) { e.preventDefault(); e.stopPropagation(); } }, true);
    document.addEventListener("dragstart", e => { if (hz(e.target)) e.preventDefault(); }); })();
  const step = (box, dir) => { const c = box.querySelector(".gcard"); box.scrollBy({ left: dir * ((c ? c.offsetWidth : 320) + 18), behavior: "smooth" }); };
  scroller($("#catsWrap"), $("#catBar"), i => { $("#catNow").textContent = String(i + 1).padStart(2, "0"); $$("#catDots i").forEach((d, k) => d.classList.toggle("on", k === i)); });
  scroller($("#offers"), $("#offBar"));
  $("#catPrev").onclick = () => step($("#catsWrap"), -1); $("#catNext").onclick = () => step($("#catsWrap"), 1);
  $("#offPrev").onclick = () => step($("#offers"), -1); $("#offNext").onclick = () => step($("#offers"), 1);
  $("#catDots").onclick = e => { const i = [...$("#catDots").children].indexOf(e.target); if (i < 0) return; const c = $("#cats").children[i]; if (c) $("#catsWrap").scrollTo({ left: c.offsetLeft - $("#cats").children[0].offsetLeft, behavior: "smooth" }); };

  function renderAll() { setTimeout(() => { try { heroSlides(); $$(".hs-s .hs-cap").forEach(c => { const s0 = c.closest(".hs-s"); }); } catch (e) { console.error(e); } }, 0); renderStatic(); try { renderPrime(); renderX(); } catch (e) { console.error(e); } if (document.documentElement.dataset.page) show(page); renderMoney(); renderResults(); renderFinder(); renderPlan(); offer(); bindBook(); }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .1 });
  setSeg($("#langSeg"), "lang", lang); setSeg($("#curSeg"), "cur", cur); setSeg($("#ctySeg"), "cty", store.get("cty", cur === "SAR" ? "SA" : cur === "AED" ? "AE" : "GB")); if ($("#ctyNote")) $("#ctyNote").textContent = tr("cty_n_" + store.get("cty", cur === "SAR" ? "SA" : cur === "AED" ? "AE" : "GB"));
  renderAll(); route(true);
  addEventListener("rb:page", () => $$(".rv:not(.in)").forEach(el => io.observe(el)));
  $$(".rv").forEach(el => io.observe(el));
}
