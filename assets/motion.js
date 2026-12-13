/* REBODY LONDON — motion layer (GSAP + ScrollTrigger + Flip + Lenis), modelled on rebodyclinic.com.
   Everything here is progressive: if the libraries fail or the visitor prefers reduced motion,
   the page stays fully visible and usable. */
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const desk = () => innerWidth > 900;
  const loader = $("#loader");
  const endLoader = () => { if (loader) { loader.classList.add("done"); setTimeout(() => loader.remove(), 900); } };

  if (reduce || !window.gsap || !window.ScrollTrigger) { endLoader(); }
  else {
    const g = window.gsap; g.registerPlugin(ScrollTrigger); if (window.Flip) g.registerPlugin(Flip);
    document.documentElement.classList.add("mo");

    /* ---------- smooth scroll (Lenis) ---------- */
    let lenis = null;
    if (window.Lenis) {
      const innerScroll = n => { for (let e = n; e && e !== document.body && e.nodeType === 1; e = e.parentElement) { const cs = getComputedStyle(e); if (/(auto|scroll)/.test(cs.overflowY) && e.scrollHeight > e.clientHeight + 1) return true; } return false; };
      lenis = new Lenis({ duration: 1.15, smoothWheel: true, easing: t => 1 - Math.pow(1 - t, 4), prevent: innerScroll });
      lenis.on("scroll", ScrollTrigger.update);
      g.ticker.add(t => lenis.raf(t * 1000)); g.ticker.lagSmoothing(0);
      // pause page scroll while drawer / booking modal is open
      const lock = () => { const open = $("#drawer").classList.contains("open") || !$("#modal").hidden; open ? lenis.stop() : lenis.start(); };
      new MutationObserver(lock).observe($("#drawer"), { attributes: true, attributeFilter: ["class"] });
      new MutationObserver(lock).observe($("#modal"), { attributes: true, attributeFilter: ["hidden"] });
      window.RBScrollTo = el => lenis.scrollTo(el, { offset: -90 });
      window.RBScrollTop = now => lenis.scrollTo(0, { immediate: !!now });
    }

    /* ---------- helpers ---------- */
    const splitWords = el => {
      if (!el || el.dataset.split === el.textContent) return [];
      const words = el.textContent.trim().split(/\s+/);
      el.innerHTML = words.map(w => `<span class="w"><span>${w.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]))}</span></span>`).join(" ");
      el.dataset.split = el.textContent; return $$(".w>span", el);
    };
    const stagIn = (els, trigger, extra = {}) => els.length && g.from(els, { y: 46, opacity: 0, duration: .9, ease: "power3.out", stagger: .08, clearProps: "transform,opacity",
      scrollTrigger: { trigger: trigger || els[0], start: "top 86%", once: true }, ...extra });

    /* ---------- intro ---------- */
    const intro = g.timeline({ paused: true });
    const hxWords = $$(".hx-t > span").map(sp => splitWords(sp)).flat();
    intro.from(".hx-bg .waves path", { opacity: 0, x: -80, duration: 1.6, ease: "power3.out", stagger: .04 })
         .from(".eyeb", { y: 16, opacity: 0, duration: .6 }, .1)
         .from(hxWords, { yPercent: 118, duration: 1.15, ease: "expo.out", stagger: .09 }, .15)
         .from(".hx-sub, .hx-copy p, .hx-copy .row > *, .hx-facts > *", { y: 26, opacity: 0, duration: .8, ease: "power3.out", stagger: .07 }, .55)
         .from(".arch", { clipPath: "inset(100% 0 0 0 round 999px 999px 28px 28px)", duration: 1.4, ease: "expo.inOut" }, .2)
         .from(".arch img", { scale: 1.35, duration: 2, ease: "expo.out" }, .3)
         .from(".arch-ring", { scale: .9, opacity: 0, duration: 1.2, ease: "power3.out" }, .8)
         .from(".hx-badge", { x: -30, opacity: 0, duration: .8, ease: "back.out(1.6)" }, 1.1)
         .from(".hdr .wrap > *", { y: -16, opacity: 0, duration: .6, stagger: .05, clearProps: "all" }, 0.1);
    let seen = false; try { seen = sessionStorage.getItem("rb_intro") === "1"; sessionStorage.setItem("rb_intro", "1"); } catch (e) {}
    if (loader && !seen) {
      g.timeline({ onComplete: () => { endLoader(); intro.play(); } })
        .from("#loader .lg", { opacity: 0, y: 18, filter: "blur(8px)", duration: .8, ease: "power3.out" })
        .to("#loader .bar i", { scaleX: 1, duration: .9, ease: "power2.inOut" }, "-=.3")
        .to("#loader", { yPercent: -100, duration: .9, ease: "expo.inOut" }, "+=.1");
    } else { endLoader(); intro.timeScale(1.6).play(); }

    /* ---------- hero parallax ---------- */
    g.to(".arch img", { yPercent: -12, ease: "none", scrollTrigger: { trigger: ".hx", start: "top top", end: "bottom top", scrub: true } });
    g.to(".hx-t .solid", { xPercent: -6, ease: "none", scrollTrigger: { trigger: ".hx", start: "top top", end: "bottom top", scrub: true } });
    g.to(".hx-t .outline", { xPercent: 6, ease: "none", scrollTrigger: { trigger: ".hx", start: "top top", end: "bottom top", scrub: true } });
    g.to(".hx-bg .waves", { yPercent: 18, ease: "none", scrollTrigger: { trigger: ".hx", start: "top top", end: "bottom top", scrub: true } });

    /* ---------- scroll progress + smart header ---------- */
    g.to("#sprog", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: .2 } });
    const hdr = $(".hdr");
    ScrollTrigger.create({ start: 400, end: "max", onUpdate: s => hdr.classList.toggle("hide", s.direction === 1 && !$(".mega:hover")) , onLeaveBack: () => hdr.classList.remove("hide") });

    /* ---------- reveals, armed per page (hidden pages are armed when first shown) ---------- */
    const done = new WeakSet();
    const visible = el => el && !el.closest("[hidden]");
    const fresh = sel => $$(sel).filter(el => visible(el) && !done.has(el) && (done.add(el), true));
    function arm() {
      fresh(".sec-head .h2, .rv > .h2, .gband .h2").forEach(h => {
        const w = splitWords(h); if (w.length) g.from(w, { yPercent: 110, duration: 1, ease: "expo.out", stagger: .05, scrollTrigger: { trigger: h, start: "top 88%", once: true } });
      });
      fresh(".cat").forEach((c, i) => {
        const img = $("img", c);
        const tl = g.timeline({ scrollTrigger: { trigger: c, start: "top 88%", once: true }, delay: (i % 3) * .1 });
        tl.from(c, { clipPath: "inset(100% 0 0 0 round 24px)", duration: 1.1, ease: "expo.out" });
        if (img) { tl.from(img, { scale: 1.4, duration: 1.6, ease: "expo.out" }, 0);
          g.to(img, { yPercent: -8, ease: "none", scrollTrigger: { trigger: c, start: "top bottom", end: "bottom top", scrub: true } }); }
        tl.from($(".in", c), { y: 30, opacity: 0, duration: .7 }, .4);
      });
      [".tgrid", ".arts", ".prom", "#faq", ".pks"].forEach(s => fresh(s).forEach(p => stagIn([...p.children], p)));
      fresh(".bodymap .sil").forEach(sil => { if (!sil.getTotalLength) return; const L = sil.getTotalLength();
        g.fromTo(sil, { strokeDasharray: L, strokeDashoffset: L, fillOpacity: 0 }, { strokeDashoffset: 0, fillOpacity: 1, duration: 2.2, ease: "power2.inOut", scrollTrigger: { trigger: ".bodymap", start: "top 80%", once: true } }); });
      fresh(".gband .seal").forEach(s => g.from(s, { rotate: -120, scale: .4, opacity: 0, duration: 1.4, ease: "back.out(1.6)", scrollTrigger: { trigger: s, start: "top 85%", once: true } }));
      fresh(".steps").forEach(steps => stagIn($$(".step", steps), steps, { stagger: .12, y: 60 }));
      fresh(".htrack").forEach(tr => g.from(tr.children, { x: 120, opacity: 0, rotateY: -12, duration: 1.1, ease: "expo.out", stagger: .08, clearProps: "transform,opacity", scrollTrigger: { trigger: tr, start: "top 85%", once: true } }));
      fresh(".nums b[data-to]").forEach(b => { const to = +b.dataset.to, o = { v: to > 1000 ? to - 30 : 0 };
        b.textContent = Math.round(o.v); g.to(o, { v: to, duration: 1.8, ease: "power3.out", scrollTrigger: { trigger: b, start: "top 88%", once: true }, onUpdate: () => b.textContent = Math.round(o.v) }); });
      fresh(".crow, .arow, .olist li").forEach(r => g.from(r, { y: 40, opacity: 0, duration: .9, ease: "power3.out", scrollTrigger: { trigger: r, start: "top 92%", once: true } }));
      fresh(".orbit").forEach(o => { g.from(o, { scale: .8, opacity: 0, rotate: -20, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: o, start: "top 80%", once: true } });
        const pulse = $(".pulse", o), lines = () => $$(".spokes line", o);
        const run = () => { const L = lines(); if (!L.length) return; const ln = L[Math.floor(Math.random() * L.length)];
          g.fromTo(pulse, { attr: { cx: +ln.getAttribute("x2"), cy: +ln.getAttribute("y2") }, opacity: 1 }, { attr: { cx: 250, cy: 250 }, opacity: .2, duration: 1.4, ease: "power2.in", onComplete: run }); };
        run(); });
      ScrollTrigger.refresh();
    }
    arm();
    addEventListener("rb:dev", () => { g.fromTo("#dvCard > *:not(.bigico)", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: "power3.out", stagger: .04, clearProps: "transform,opacity" });
      g.fromTo("#dvCard .bigico", { rotate: -20, scale: .8, opacity: 0 }, { rotate: 0, scale: 1, opacity: 1, duration: 1, ease: "expo.out" }); });
    addEventListener("rb:svc", () => requestAnimationFrame(() => {
      arm(); const h = $(".sv-t"); if (h && visible(h)) { const w = splitWords(h); g.from(w, { yPercent: 115, duration: 1, ease: "expo.out", stagger: .06, delay: .15 });
        g.from(".sv-hero .sv-d, .sv-hero .row > *, .sv-hero .crumbs, .sv-lab", { y: 20, opacity: 0, duration: .7, stagger: .06, delay: .3, clearProps: "all" });
        g.from(".sv-media", { y: 60, rotateX: -10, opacity: 0, duration: 1.2, ease: "expo.out", delay: .25, clearProps: "transform,opacity" }); }
      fresh("#svc .gcard, #svc .ba").forEach(c => g.from(c, { y: 50, opacity: 0, duration: .9, ease: "power3.out", clearProps: "transform,opacity", scrollTrigger: { trigger: c, start: "top 92%", once: true } }));
      fresh("#svc .tline > div").forEach((d, i) => g.from(d, { x: -30, opacity: 0, duration: .7, delay: i * .12, scrollTrigger: { trigger: d, start: "top 92%", once: true } }));
      ScrollTrigger.refresh();
    }));
    addEventListener("rb:page", () => requestAnimationFrame(() => {
      arm();
      const ph = $(".phero"), h = $("#pgTitle");
      if (visible(ph) && h) { h.dataset.split = ""; const w = splitWords(h);
        g.timeline().from(w, { yPercent: 115, duration: .9, ease: "expo.out", stagger: .06, delay: .2 })
          .from([".phero .crumbs", "#pgSub"], { y: 16, opacity: 0, duration: .6, stagger: .08, clearProps: "all" }, "-=.6"); }
    }));

    /* ---------- marquee ---------- */
    const mq = $("#marq");
    if (mq) { let mqT = null; const run = () => { g.killTweensOf(mq); g.set(mq, { xPercent: 0 }); mqT = g.to(mq, { xPercent: -50, duration: 38, ease: "none", repeat: -1 }); };
      run(); new MutationObserver(run).observe(mq, { childList: true });
      ScrollTrigger.create({ trigger: ".marq", start: "top bottom", end: "bottom top", onUpdate: s => { if (mqT) g.to(mqT, { timeScale: Math.min(4, 1 + Math.abs(s.getVelocity()) / 600), duration: .2, overwrite: true, onComplete: () => g.to(mqT, { timeScale: 1, duration: .6 }) }); } }); }

    /* ---------- re-rendered grids (offers / results / packages) ---------- */
    const watch = (sel, fn) => { const el = $(sel); if (!el) return; fn(el, true); new MutationObserver(() => fn(el, false)).observe(el, { childList: true }); };
    watch("#offers", (el, first) => {
      const cards = [...el.children]; if (!visible(el)) return;
      if (first) stagIn(cards, el, { stagger: .06 });
      else g.from(cards, { y: 26, opacity: 0, scale: .97, duration: .55, ease: "power3.out", stagger: .04, clearProps: "all" });
      ScrollTrigger.refresh();
    });
    watch("#resGrid", (el, first) => {
      const cards = [...el.children]; if (!visible(el)) return;
      if (first) stagIn(cards, el, { stagger: .1 }); else g.from(cards, { y: 30, opacity: 0, duration: .6, ease: "power3.out", stagger: .06, clearProps: "all" });
      // slider "peek": sweep once when each card enters, to show it can be dragged
      cards.forEach(c => { const cmp = $(".cmp", c); if (!cmp) return; const inp = $("input", cmp); const o = { p: 50 };
        const set = () => { cmp.style.setProperty("--p", o.p + "%"); inp.value = o.p; };
        ScrollTrigger.create({ trigger: c, start: "top 70%", once: true, onEnter: () => g.timeline().to(o, { p: 18, duration: .9, ease: "power2.inOut", onUpdate: set }).to(o, { p: 82, duration: 1.1, ease: "power2.inOut", onUpdate: set }).to(o, { p: 50, duration: .8, ease: "power2.out", onUpdate: set }) }); });
      ScrollTrigger.refresh();
    });

    /* ---------- 3D tilt + magnetic buttons (mouse only) ---------- */
    if (fine) {
      document.addEventListener("pointermove", e => {
        const t = e.target.closest(".cat, .pkc, .tcard, .ba");
        if (t && !t.closest(".cmp")) { const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
          t.style.setProperty("--mx", (x + .5) * 100 + "%"); t.style.setProperty("--my", (y + .5) * 100 + "%");
          g.to(t, { rotateY: x * 6, rotateX: -y * 6, transformPerspective: 900, duration: .5, ease: "power2.out", overwrite: "auto" }); t._tilt = 1; }
      });
      document.addEventListener("pointerout", e => { const t = e.target.closest(".gcard, .ba, .orbit, .prom > div"); if (t && t._tilt && !t.contains(e.relatedTarget)) g.to(t, { rotateY: 0, rotateX: 0, duration: .7, ease: "elastic.out(1,.5)" }); });
      $$(".hx .btn, .hdr .btn-coral, .gband .btn, .ob-cta").forEach(b => {
        b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); g.to(b, { x: (e.clientX - r.left - r.width / 2) * .3, y: (e.clientY - r.top - r.height / 2) * .4, duration: .4, ease: "power3.out" }); });
        b.addEventListener("pointerleave", () => g.to(b, { x: 0, y: 0, duration: .7, ease: "elastic.out(1,.4)" }));
      });
      document.addEventListener("pointermove", e => { const r = e.target.closest(".crow, .arow"); if (!r) return; const pk = $(".peek", r); if (!pk) return;
        const b = r.getBoundingClientRect(); g.to(pk, { x: (e.clientX - b.left) - b.width * .62, duration: .6, ease: "power3.out" }); });
      // cursor glow that follows the mouse over dark bands
      const glow = $("#cglow");
      if (glow) { const qx = g.quickTo(glow, "x", { duration: .6, ease: "power3" }), qy = g.quickTo(glow, "y", { duration: .6, ease: "power3" });
        addEventListener("pointermove", e => { qx(e.clientX); qy(e.clientY); glow.classList.toggle("on", !!e.target.closest(".pk, .gband, .hx, .phero, .nums-sec")); }); }
    }

    addEventListener("load", () => ScrollTrigger.refresh());
    document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
}
