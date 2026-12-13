/* Rebody — app mode (installed on the home screen, or opened with ?app=1) */
(function () {
  const H = document.documentElement;
  const q = /[?&]app=1\b/.test(location.search);
  let on = q || matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  try { if (q) sessionStorage.setItem("rb_app", "1"); if (sessionStorage.getItem("rb_app") === "1") on = true; } catch (e) {}
  if ("serviceWorker" in navigator && location.protocol === "https:") { try { navigator.serviceWorker.register("sw.js").catch(() => {}); } catch (e) {} }

  const L = () => (H.lang || "ar").slice(0, 2) === "ar";
  const ic = {
    home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
    treat: '<path d="M12 3c3 3.5 5 6.4 5 9.2A5 5 0 0 1 7 12.2C7 9.4 9 6.5 12 3Z"/><path d="M12 21v-4"/>',
    book: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16"/><path d="M12 13v4M10 15h4"/>',
    shop: '<path d="M5 8h14l-1.2 11.2a1.5 1.5 0 0 1-1.5 1.3H7.7a1.5 1.5 0 0 1-1.5-1.3L5 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    me: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.4-3.6 4.2-5.4 7.5-5.4s6.1 1.8 7.5 5.4"/>'
  };
  const T = { home: ["Home", "الرئيسية"], treat: ["Treatments", "الخدمات"], book: ["Book", "احجز"], shop: ["Shop", "المتجر"], me: ["Account", "حسابي"] };
  const HREF = { home: "#home", treat: "#treatments", shop: "#prime", me: "#account" };
  const GROUP = { home: "home", treatments: "treat", service: "treat", results: "treat", packages: "treat", plan: "treat", devices: "treat", expert: "treat", clinic: "treat",
    prime: "shop", x: "shop", product: "shop", cart: "shop", account: "me", about: "home", journal: "home", article: "home" };
  const svg = k => `<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic[k]}</svg>`;

  function bar() {
    let n = document.getElementById("appTab");
    if (!n) { n = document.createElement("nav"); n.id = "appTab"; n.className = "apptab"; n.setAttribute("aria-label", "Rebody"); document.body.appendChild(n); }
    const ar = L();
    n.innerHTML = Object.keys(T).map(k => k === "book"
      ? `<button class="at-book" data-at="book" aria-label="${T[k][ar ? 1 : 0]}"><span class="at-fab">${svg(k)}</span><b>${T[k][ar ? 1 : 0]}</b></button>`
      : `<a href="${HREF[k]}" data-at="${k}">${svg(k)}<b>${T[k][ar ? 1 : 0]}</b>${k === "shop" ? '<em class="at-n" hidden></em>' : ""}</a>`).join("");
    n.querySelector('[data-at="book"]').onclick = () => { const b = document.querySelector('.mbar [data-book], [data-book="consult"]'); if (b) b.click(); };
    mark(); count();
  }
  function mark() { const g = GROUP[H.dataset.page] || "home"; document.querySelectorAll("#appTab [data-at]").forEach(a => a.classList.toggle("on", a.dataset.at === g)); }
  function count() { const src = document.querySelector(".hcart b, .hcart .badge, .hcart em, .hcart span"); const e = document.querySelector("#appTab .at-n"); if (!e) return;
    const n = src ? parseInt(src.textContent, 10) : 0; e.hidden = !(n > 0); e.textContent = n > 0 ? n : ""; }

  /* app bar: back · page title · search / basket / settings */
  const TT = { home: ["Rebody", "ريبودي"], treatments: ["Treatments", "الخدمات"], service: ["Service", "الخدمة"], results: ["Before & after", "قبل وبعد"], packages: ["Packages", "الباقات"],
    plan: ["Build your plan", "صمّم خطتك"], devices: ["Technology", "التقنيات"], expert: ["Ask the expert", "اسأل الخبير"], clinic: ["Our clinic", "عيادتنا"], prime: ["Shop", "المتجر"], x: ["Rebody X", "ريبودي X"],
    product: ["Product", "المنتج"], cart: ["Basket", "السلة"], account: ["My account", "حسابي"], about: ["About Rebody", "عن ريبودي"], journal: ["Journal", "المجلة"], article: ["Article", "مقال"] };
  const ROOT = ["home", "treatments", "prime", "account"];
  const gear = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></svg>';
  function appBar() {
    const w = document.querySelector(".hdr .wrap"); if (!w) return;
    let b = document.getElementById("abBack"); if (!b) { b = document.createElement("button"); b.id = "abBack"; b.className = "ab-back"; b.type = "button"; b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7"/></svg>'; b.onclick = () => { if (history.length > 1) history.back(); else location.hash = "#home"; }; w.prepend(b); }
    let t = document.getElementById("abTitle"); if (!t) { t = document.createElement("b"); t.id = "abTitle"; t.className = "ab-title"; w.appendChild(t); }
    let g = document.getElementById("abGear"); if (!g) { g = document.createElement("button"); g.id = "abGear"; g.className = "ab-gear"; g.type = "button"; g.innerHTML = gear; g.onclick = settings; const hc = document.querySelector(".hctl"); (hc || w).appendChild(g); }
    let m = document.getElementById("abMenu"); if (!m) { m = document.createElement("button"); m.id = "abMenu"; m.className = "ab-gear ab-menu"; m.type = "button"; m.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>'; m.onclick = () => { const bg = document.getElementById("burger"); if (bg) bg.click(); }; g.parentNode.insertBefore(m, g); }
    m.setAttribute("aria-label", L() ? "القائمة" : "Menu");
    const p = H.dataset.page || "home", ar = L(); t.textContent = (TT[p] || TT.home)[ar ? 1 : 0]; H.dataset.root = ROOT.includes(p) ? "1" : "";
    b.setAttribute("aria-label", ar ? "رجوع" : "Back"); g.setAttribute("aria-label", ar ? "الإعدادات" : "Settings");
  }
  function settings() {
    const ar = L(); let s = document.getElementById("appSet"); if (!s) { s = document.createElement("div"); s.id = "appSet"; s.className = "app-sheet"; document.body.appendChild(s); }
    const dark = H.dataset.theme !== "light";
    s.innerHTML = `<div class="as-box as-set" role="dialog" aria-modal="true"><button class="as-x" aria-label="close">✕</button><h3>${ar ? "الإعدادات" : "Settings"}</h3>
      <button class="as-row" data-s="lang"><span>🌐</span><b>${ar ? "البلد واللغة والعملة" : "Country, language & currency"}</b><i>${(document.getElementById("ddLangV") || {}).textContent || ""} · ${(document.getElementById("ddCurV") || {}).textContent || ""}</i></button>
      <button class="as-row" data-s="theme"><span>${dark ? "☾" : "☀"}</span><b>${ar ? "المظهر" : "Appearance"}</b><i>${dark ? (ar ? "داكن" : "Dark") : (ar ? "فاتح" : "Light")}</i></button>
      <button class="as-row" data-s="menu"><span>☰</span><b>${ar ? "كل الصفحات" : "All pages"}</b><i>›</i></button>
      <a class="as-row" href="#clinic"><span>📍</span><b>${ar ? "العيادة وساعات العمل" : "Clinic & opening hours"}</b><i>›</i></a></div>`;
    s.classList.add("open");
    s.onclick = e => { const r = e.target.closest("[data-s]");
      if (e.target === s || e.target.closest(".as-x") || e.target.closest("a")) { s.classList.remove("open"); return; }
      if (!r) return; const k = r.dataset.s;
      if (k === "theme") { const tb = document.getElementById("themeBtn"); if (tb) tb.click(); settings(); }
      if (k === "lang") { s.classList.remove("open"); const d = document.getElementById("ddLang"); if (d) d.open = true; }
      if (k === "menu") { s.classList.remove("open"); const bg = document.getElementById("burger"); if (bg) bg.click(); } };
  }
  /* app home: greeting, quick actions, offer */
  function appHome() {
    const hero = document.querySelector("section.hx"); if (!hero) return; const ar = L();
    let a = document.getElementById("appHome"); if (!a) { a = document.createElement("section"); a.id = "appHome"; a.className = "app-home"; a.dataset.pages = "home"; hero.before(a); }
    const h = new Date().getHours(), hi = ar ? (h < 12 ? "صباح الخير" : "مساء الخير") : (h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening");
    const Q = [["book", ar ? "احجز استشارة" : "Book a consultation", "#", "book"], ["treat", ar ? "الخدمات" : "Treatments", "#treatments"], ["pack", ar ? "الباقات" : "Packages", "#packages"],
      ["ba", ar ? "قبل وبعد" : "Before & after", "#results"], ["shop", ar ? "منتجات ريبودي" : "Rebody products", "#prime"], ["me", ar ? "ملفي" : "My file", "#account"]];
    const I = { book: ic.book, treat: ic.treat, pack: '<rect x="4" y="8" width="16" height="12" rx="2.5"/><path d="M4 12h16M12 8v12M12 8c-1.6-3.2-5.5-3.2-5.5-.8 0 1.3 2.2.8 5.5.8Zm0 0c1.6-3.2 5.5-3.2 5.5-.8 0 1.3-2.2.8-5.5.8Z"/>',
      ba: '<rect x="3.5" y="5" width="17" height="14" rx="3"/><path d="M12 5v14"/><path d="m8 10-2 2 2 2M16 10l2 2-2 2"/>', shop: ic.shop, me: ic.me };
    a.innerHTML = `<div class="wrap"><div class="ah-hi"><small>${hi}</small><h1>${ar ? "عيادتك في جيبك" : "Your clinic, in your pocket"}</h1></div>
      <button class="ah-search" type="button"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span>${ar ? "ابحث عن علاج أو منتج" : "Search treatments or products"}</span></button>
      <div class="ah-q">${Q.map(([k, l, href, act]) => `<a href="${href}" class="ah-t${k === "book" ? " hot" : ""}"${act ? ' data-ah="book"' : ""}><span><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg></span><b>${l}</b></a>`).join("")}</div>
      <div class="ah-trust"><span class="ah-sh"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 5 6v5c0 4.4 3 8.3 7 10 4-1.7 7-5.6 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></svg></span><div><b>${ar ? "عيادة مرخّصة في بريطانيا" : "Licensed UK clinic"}</b><small>${ar ? "أطباء وأطباء أسنان وممرضون مسجّلون" : "Registered doctors, dentists & nurses"}</small></div><i>${["CQC", "GMC", "GDC", "NMC"].map(k => `<em>${k}</em>`).join("")}</i></div>
      <a class="ah-offer" href="#x"><div><small>${ar ? "العروض" : "Offers"}</small><b>${ar ? "باقات جاهزة من منتجات ريبودي" : "Ready-made Rebody product bundles"}</b><span>${ar ? "تسوّق الآن ←" : "Shop now →"}</span></div><img src="assets/products/multi.webp" alt=""></a></div>`;
    a.querySelector(".ah-search").onclick = () => { const s = document.getElementById("hSearch"); if (s) s.click(); };
    const bk = a.querySelector('[data-ah="book"]'); if (bk) bk.onclick = e => { e.preventDefault(); const b = document.querySelector('[data-book="consult"]'); if (b) b.click(); };
  }

  /* app intro: once per session, a short branded opening (the R draws in, the wordmark rises, one line, then it lifts away) */
  function intro() {
    try { if (sessionStorage.getItem("rb_app_intro")) return; sessionStorage.setItem("rb_app_intro", "1"); } catch (e) {}
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ar = L(), el = document.createElement("div"); el.className = "app-intro"; el.setAttribute("aria-hidden", "true"); el.style.cssText = "position:fixed;inset:0;z-index:9999;background:#06211c";
    el.innerHTML = `<i class="ai-ring"></i><i class="ai-ring r2"></i><img class="ai-r" src="assets/brand/rebody-r.svg" alt=""><img class="ai-w" src="assets/brand/rebody-logo-en.svg" alt=""><p class="ai-t">${ar ? "عيادتك في جيبك" : "Your clinic, in your pocket"}</p><b class="ai-bar"><i></i></b>`;
    document.body.appendChild(el);
    const ld = document.getElementById("loader"); if (ld) ld.style.display = "none";
    requestAnimationFrame(() => el.classList.add("go"));
    setTimeout(() => el.classList.add("out"), 2300);
    setTimeout(() => el.remove(), 3000);
    el.addEventListener("click", () => { el.classList.add("out"); setTimeout(() => el.remove(), 500); });
  }

  function start() {
    if (!on) { offer(); return; }
    H.dataset.app = "1"; bar(); appBar(); appHome();
    intro();
    addEventListener("hashchange", () => setTimeout(appBar, 40)); addEventListener("rb:page", appBar);
    new MutationObserver(() => { appBar(); appHome(); }).observe(H, { attributes: true, attributeFilter: ["lang"] });
    addEventListener("hashchange", () => setTimeout(mark, 30)); addEventListener("rb:page", mark);
    new MutationObserver(() => { bar(); }).observe(H, { attributes: true, attributeFilter: ["lang"] });
    new MutationObserver(() => { appBar(); }).observe(H, { attributes: true, attributeFilter: ["data-page"] });
    const hc = document.querySelector(".hcart"); if (hc) new MutationObserver(count).observe(hc, { subtree: true, childList: true, characterData: true });
    setInterval(mark, 1500);
  }

  /* website on a phone: offer to add the app to the home screen */
  let deferred = null;
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferred = e; });
  function offer() {
    const host = document.querySelector("footer .fgrid2 > div:first-child"); if (!host || document.getElementById("getApp")) return;
    const b = document.createElement("button"); b.id = "getApp"; b.className = "get-app"; b.type = "button";
    const paint = () => { const ar = L(); b.innerHTML = `<img src="assets/app/icon-192.png" alt=""><span><b>${ar ? "تطبيق ريبودي" : "The Rebody app"}</b><small>${ar ? "أضِفه إلى الشاشة الرئيسية في ثوانٍ" : "Add it to your home screen in seconds"}</small></span><i>↓</i>`; };
    paint(); new MutationObserver(paint).observe(H, { attributes: true, attributeFilter: ["lang"] });
    b.onclick = async () => {
      if (deferred) { deferred.prompt(); try { await deferred.userChoice; } catch (e) {} deferred = null; return; }
      const ar = L(), ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
      let s = document.getElementById("appSheet"); if (!s) { s = document.createElement("div"); s.id = "appSheet"; s.className = "app-sheet"; document.body.appendChild(s); }
      s.innerHTML = `<div class="as-box" role="dialog" aria-modal="true"><button class="as-x" aria-label="close">✕</button><img src="assets/app/icon-192.png" alt=""><h3>${ar ? "ثبّت تطبيق ريبودي" : "Install the Rebody app"}</h3>
        <ol>${ios ? (ar ? "<li>اضغط زر المشاركة <b>⎋</b> أسفل Safari.</li><li>اختر <b>«إضافة إلى الشاشة الرئيسية»</b>.</li><li>اضغط <b>«إضافة»</b> — وسيظهر التطبيق بجانب تطبيقاتك.</li>" : "<li>Tap the Share button <b>⎋</b> in Safari.</li><li>Choose <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b> — the app appears with your other apps.</li>")
          : (ar ? "<li>افتح قائمة المتصفح <b>⋮</b>.</li><li>اختر <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.</li><li>أكِّد — وسيظهر التطبيق بجانب تطبيقاتك.</li>" : "<li>Open the browser menu <b>⋮</b>.</li><li>Choose <b>Install app</b> or <b>Add to Home screen</b>.</li><li>Confirm — the app appears with your other apps.</li>")}</ol>
        <a class="btn btn-coral" href="?app=1#home">${ar ? "جرّب نسخة التطبيق الآن" : "Try the app version now"}</a></div>`;
      s.classList.add("open"); s.onclick = e => { if (e.target === s || e.target.closest(".as-x")) s.classList.remove("open"); };
    };
    host.appendChild(b);
  }

  /* phone status bar colour follows the theme */
  const tint = () => { let m = document.querySelector('meta[name="theme-color"]'); if (!m) { m = document.createElement("meta"); m.name = "theme-color"; document.head.appendChild(m); } m.content = H.dataset.theme === "light" ? "#F3F8F5" : "#0B241F"; };
  tint(); new MutationObserver(tint).observe(H, { attributes: true, attributeFilter: ["data-theme"] });
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", () => setTimeout(start, 50)); else setTimeout(start, 50);
})();
