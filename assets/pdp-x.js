/* pdp-x.js — product page (PDP) layout helpers, owner 13 Dec.
   Builds a few small nodes of its own (.pdpx-*) from text that already exists in the page
   (no new facts), and marks tabs that have nothing to show. Never rewrites nodes owned by
   other scripts except the VAT note; every write happens only when the value differs.
   Runs on hashchange + a debounced MutationObserver scoped to #pdp. */
(function () {
  'use strict';
  var D = document, KJ = /ـ/g;
  function isAr() { return (D.documentElement.lang || '').indexOf('ar') === 0; }
  function txt(el) { return el ? el.textContent.replace(KJ, '').replace(/\s+/g, ' ').trim() : ''; }
  function setText(el, s) { if (el && el.textContent.replace(KJ, '') !== s) el.textContent = s; }
  function setAttr(el, k, v) { if (el && el.getAttribute(k) !== v) el.setAttribute(k, v); }
  function cls(el, c, on) { if (el && el.classList.contains(c) !== !!on) el.classList.toggle(c, !!on); }
  function mk(tag, c) { var e = D.createElement(tag); e.className = c; return e; }
  /* keep numbers with their unit, and «1 و3» together */
  function glue(s) {
    return s.replace(/(\d)\s+(?=[^\s\d·،,])/g, '$1 ').replace(/\s+(و\d)/g, ' $1').replace(/\s×\s/g, ' × ');
  }
  /* product name: part before the comma, without the brand word */
  function shortName(full) {
    var s = (full || '').replace(KJ, '').split(/،|, /)[0].trim();
    return s.replace(/^(ريبودي|Rebody)\s+/i, '').trim() || s;
  }
  /* shrink a one-line element until it fits (no ellipsis); writes only when the key changes */
  function fit(el, max, min) {
    if (!el || !el.clientWidth) return;
    var k = el.textContent + '|' + el.clientWidth + '|' + max;
    if (el.dataset.pdpxFit === k) return;
    var f = max; el.style.fontSize = f + 'px';
    while (el.scrollWidth > el.clientWidth + 1 && f > min) { f -= 1; el.style.fontSize = f + 'px'; }
    el.dataset.pdpxFit = k;
  }
  /* a wording pass elsewhere turned «Free from» into «as a gift from»: show a neutral label */
  function fixLabel(l) { return /^(as a gift from|free from)$/i.test(l) ? 'Contains no' : /^(هدية من|كهدية من)$/.test(l) ? 'لا يحتوي على' : l; }
  function wide() { return window.matchMedia('(min-width: 1024px)').matches; }

  var SVG = {
    shield: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.4-7 10-4-1.6-7-5.5-7-10V6z"/><path d="m9 12 2.2 2.2L15.5 10"/></svg>',
    truck: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h11v9H3zM14 9h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>',
    seal: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.4 1.8 3 .1.9 2.9 2.3 1.9-1 2.8 1 2.8-2.3 1.9-.9 2.9-3 .1L12 21l-2.4-1.8-3-.1-.9-2.9-2.3-1.9 1-2.8-1-2.8 2.3-1.9.9-2.9 3-.1z"/><path d="m8.8 12 2.2 2.2 4.2-4.4"/></svg>',
    ret: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 7 4 12l5 5"/><path d="M4 12h11a5 5 0 0 1 0 10h-3"/></svg>'
  };

  /* rows of the details list (dl when the tab is open, else the 3 highlights) */
  function specRows(root, info) {
    var dl = root.querySelector('.pdp-tabb .pdp-dl'), rows = [];
    if (dl) dl.querySelectorAll(':scope > div').forEach(function (r) { rows.push([txt(r.querySelector('dt')), txt(r.querySelector('dd'))]); });
    else info.querySelectorAll('.pdp-hi li').forEach(function (li) { rows.push([txt(li.querySelector('small')), txt(li.querySelector('b'))]); });
    return rows;
  }
  function num(s) { var m = String(s || '').replace(/[⁦-⁩ ]/g, ' ').match(/(\d[\d,]*(?:\.\d+)?)/); return m ? parseFloat(m[1].replace(/,/g, '')) : 0; }
  /* «30 حصة» / «90 كبسولة» / «30 ظرفًا» / «90 capsules» → [count, per-unit label]; only from the product's own data */
  function unitOf(rows, ar) {
    for (var i = 0; i < rows.length; i++) {
      var l = rows[i][0], v = (rows[i][1] || '').split('×')[0].trim();
      if (!/^(الحصص|العدد|العبوة|Servings|Count|Pack)$/i.test(l)) continue;
      var m = v.match(/^(\d+)\s+([^\s(]+)/); if (!m || +m[1] < 2) continue;
      var w = m[2].replace(/[ً-ْ]/g, '').replace(/ا$/, '');
      if (ar) {
        var sing = { 'حصة': 'حصة', 'كبسولة': 'كبسولة', 'كبسولات': 'كبسولة', 'ظرف': 'ظرف', 'أظرف': 'ظرف', 'قرص': 'قرص', 'أقراص': 'قرص', 'كيس': 'كيس', 'أكياس': 'كيس' }[w];
        if (sing) return [+m[1], m[1] + ' ' + m[2], 'لل' + sing];
      } else {
        var e = w.toLowerCase().replace(/s$/, '');
        if (/^(serving|capsule|sachet|tablet|softgel|bag|stick)$/.test(e)) return [+m[1], m[1] + ' ' + m[2], 'per ' + e];
      }
    }
    return null;
  }
  function head(root, info) {
    var h1 = info.querySelector(':scope > h1'); if (!h1) return;
    var ar = isAr(), full = (L('pr_' + pid()) || h1.getAttribute('title') || txt(h1)).replace(KJ, '');
    var name = full.replace(/^(ريبودي|Rebody)\s+/i, '').trim() || full;
    var tags = info.querySelectorAll('.pdp-brand .pdp-tag'), cat = [].map.call(tags, function (t) { return txt(t); }).filter(Boolean).join(' · ');
    var rows = specRows(root, info), unit = unitOf(rows, ar);
    /* subtitle: existing short description minus what the name or the per-unit line already says */
    var nz = function (x) { return String(x || '').toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[()،,.\s]+/g, ''); };
    var fl = nz(full), sub = txt(info.querySelector('.pdp-sub'));
    var parts = sub ? sub.split(/\s*·\s*/).filter(function (p) { return p && fl.indexOf(nz(p)) < 0 && !(unit && nz(p) === nz(unit[1])); }) : [];
    var hd = info.querySelector(':scope > .pdpx-head');
    if (!hd) {
      hd = mk('div', 'pdpx-head');
      hd.innerHTML = '<div class="pdpx-brow"><a class="pdpx-shop" href="#shop"></a><span class="pdpx-cat"></span><span class="pdpx-sfda"></span></div><p class="pdpx-name" role="heading" aria-level="1"></p><p class="pdpx-sub"></p>';
      info.insertBefore(hd, info.firstChild);
    }
    setText(hd.querySelector('.pdpx-shop'), ar ? 'متجر ريبودي ›' : 'Rebody Shop ›');
    setText(hd.querySelector('.pdpx-cat'), cat);
    var badge = root.querySelector('.pdp-badge'), sf = hd.querySelector('.pdpx-sfda');
    setText(sf, badge ? 'SFDA ✓' : ''); cls(sf, 'pdpx-none', !badge);
    if (badge) setAttr(sf, 'title', txt(badge).replace(/^✓\s*/, ''));
    var nm = hd.querySelector('.pdpx-name'); setText(nm, glue(name)); setAttr(nm, 'title', full);
    var sb = hd.querySelector('.pdpx-sub'), st = glue(parts.join(' · '));
    setText(sb, st); cls(sb, 'pdpx-none', !st);
    fit2(nm, wide() ? 30 : 22, 16);
    /* price extras: discount from the struck price (only if the data has one) + per-unit line */
    var row = info.querySelector('.pp-row'), pb = row && row.querySelector(':scope > b'), ps = row && row.querySelector(':scope > s');
    if (row) {
      var off = row.querySelector(':scope > .pdpx-off'), now = num(pb && pb.textContent), was = num(ps && ps.textContent);
      var pc = now && was > now ? Math.round((1 - now / was) * 100) : 0;
      if (pc > 0) { if (!off) { off = mk('span', 'pdpx-off'); (ps.nextSibling ? row.insertBefore(off, ps.nextSibling) : row.appendChild(off)); } setText(off, ar ? 'خصم ' + pc + '%' : pc + '% off'); }
      else if (off) off.remove();
    }
    var ul = info.querySelector(':scope > .pdpx-unit'), pr = num(pb && pb.textContent);
    if (unit && pr) {
      if (!ul) { ul = mk('p', 'pdpx-unit'); info.appendChild(ul); }
      var per = (Math.round(pr / unit[0] * 100) / 100).toFixed(2).replace(/\.00$/, '');
      var priceTxt = pb.textContent.replace(/\d[\d,]*(?:\.\d+)?/, per);
      setText(ul, unit[1] + ' · ' + priceTxt + ' ' + unit[2]);
    } else if (ul) ul.remove();
  }
  /* name: up to 2 lines, shrink to fit (no «…») */
  function fit2(el, max, min) {
    if (!el || !el.clientWidth) return;
    var k = el.textContent + '|' + el.clientWidth + '|' + max;
    if (el.dataset.pdpxFit === k) return;
    var f = max; el.style.fontSize = f + 'px';
    var lines = function () { return Math.round(el.scrollHeight / (parseFloat(getComputedStyle(el).lineHeight) || f * 1.35)); };
    while (lines() > 2 && f > min) { f -= 1; el.style.fontSize = f + 'px'; }
    el.dataset.pdpxFit = k;
  }

  function vat(info) {
    var v = info.querySelector('.pdp-vat'); if (!v) return;
    setText(v, isAr() ? 'شامل ضريبة القيمة المضافة' : 'VAT included');
  }

  /* instalments: the original .pdp-bn3 line is kept (amount + logos), only restyled in CSS */
  function inst(info) { var box = info.querySelector(':scope > .pdpx-inst'); if (box) box.remove(); cls(info, 'pdpx-has-inst', false); }

  /* delivery window from today: unknown city → 2–3 working days (Al-Ahsa 1–2); Friday is not a working day */
  function deliveryDate(ar) {
    var add = function (n) { var d = new Date(); d.setHours(12, 0, 0, 0); var c = 0; while (c < n) { d.setDate(d.getDate() + 1); if (d.getDay() !== 5) c++; } return d; };
    var a = add(1), b = add(2), loc = ar ? 'ar-u-ca-gregory-nu-latn' : 'en-GB';
    var mon = function (d) { try { return new Intl.DateTimeFormat(loc, { month: 'long' }).format(d); } catch (e) { return ''; } };
    var same = a.getMonth() === b.getMonth();
    if (ar) return 'احصل عليه بين ' + a.getDate() + (same ? '' : ' ' + mon(a)) + ' و' + b.getDate() + ' ' + mon(b);
    return 'Get it between ' + a.getDate() + (same ? '' : ' ' + mon(a)) + ' and ' + b.getDate() + ' ' + mon(b);
  }
  function trust(root, info) {
    var ar = isAr(), items = [];
    var rule = ar ? 'الأحساء 1–2 يوم عمل · باقي المدن 2–3 أيام عمل' : 'Al-Ahsa 1–2 working days · other cities 2–3 working days';
    items.push(['truck', rule, deliveryDate(ar) + (ar ? ' (الأحساء)' : ' (Al-Ahsa)')]);
    var badge = root.querySelector('.pdp-badge');
    if (badge) items.push(['shield', txt(badge).replace(/^✓\s*/, '')]);
    var key = items.map(function (x) { return x[1] + (x[2] || ''); }).join('|');
    var ul = info.querySelector(':scope > .pdpx-trust');
    if (!ul) { ul = mk('ul', 'pdpx-trust'); info.appendChild(ul); }
    if (ul.hidden) ul.hidden = false;
    if (ul.dataset.k === key) return;
    ul.innerHTML = items.map(function (x) { return '<li' + (x[2] ? ' class="pdpx-del"' : '') + '>' + SVG[x[0]] + '<span>' + (x[2] ? '<b></b><small></small>' : '') + '</span></li>'; }).join('');
    ul.querySelectorAll('li > span').forEach(function (s2, i) { var x = items[i]; if (x[2]) { s2.querySelector('b').textContent = x[2]; s2.querySelector('small').textContent = x[1]; } else s2.textContent = glue(x[1]); });
    ul.dataset.k = key;
  }

  function tabs(root) {
    var id = (location.hash.match(/^#p-([\w-]+)/) || [])[1] || '';
    var R = window.REBODY || {}, vids = ((R.videos || {})['p:' + id] || []).length;
    var h = root.querySelector('.pdp-tabh'); if (!h) return;
    h.querySelectorAll('button[data-pt]').forEach(function (b) {
      var t = b.dataset.pt, off = t === 'vid' && !vids;
      cls(b, 'pdpx-off', off);
    });
    var act = h.querySelector('button[aria-pressed="true"]');
    if (act && act.classList.contains('pdpx-off') && !root.dataset.pdpxFix) {
      root.dataset.pdpxFix = '1'; var d = h.querySelector('button[data-pt="det"]'); if (d) d.click(); return;
    }
    root.querySelectorAll('.pdp-quick [data-jt="vid"]').forEach(function (q) { cls(q, 'pdpx-off', !vids); });
    var n = h.querySelectorAll('button[data-pt]:not(.pdpx-off)').length;
    setAttr(h, 'data-pdpx-n', String(n));
    /* details → own divider list with ticks (numbers kept with their unit) */
    var b = root.querySelector('.pdp-tabb'), dl = b && b.querySelector('.pdp-dl');
    if (dl) {
      var rows = [].map.call(dl.querySelectorAll(':scope > div'), function (r) { return [txt(r.querySelector('dt')), txt(r.querySelector('dd'))]; });
      var key = rows.map(function (r) { return r.join(':'); }).join('|'), ul = b.querySelector('.pdpx-spec');
      if (!ul) { ul = mk('ul', 'pdpx-spec'); dl.parentNode.insertBefore(ul, dl.nextSibling); }
      if (ul.dataset.k !== key) {
        ul.innerHTML = rows.map(function () { return '<li><i class="pdpx-tk" aria-hidden="true">✓</i><span><small></small><b></b></span></li>'; }).join('');
        ul.querySelectorAll('li').forEach(function (li, i) { li.querySelector('small').textContent = fixLabel(rows[i][0]); li.querySelector('b').textContent = glue(rows[i][1]); });
        ul.dataset.k = key;
      }
      cls(b, 'pdpx-has-spec', true);
    } else if (b) cls(b, 'pdpx-has-spec', false);
  }

  function related(root) {
    root.querySelectorAll('.pdp-rel .pdpx-rn').forEach(function (n) { n.remove(); }); /* related cards belong to the shared product card */
    var rel = root.querySelector('.pdp-rel');
    if (rel) {
      var sec = rel.parentNode, more = sec.querySelector(':scope > .pdpx-more');
      if (!more) { more = mk('a', 'pdpx-more'); more.href = '#prime'; sec.appendChild(more); }
      setText(more, isAr() ? 'عرض المزيد' : 'View more');
    }
    root.querySelectorAll('.pdp-fbt .fbt-items img').forEach(function (im) { setAttr(im, 'loading', 'lazy'); });
  }


  /* ---------- wishlist (rb3_wish) + share ---------- */
  var HEART = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.5 8 3.4 4.5 6.9 4.5c2.1 0 3.6 1.2 5.1 3 1.5-1.8 3-3 5.1-3 3.5 0 5.4 3.5 4.2 6.8-1.8 4.6-9.3 9.2-9.3 9.2z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>';
  var SHARE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3"/><path d="m7 8 5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
  function wishGet() { try { var a = JSON.parse(localStorage.getItem('rb3_wish') || '[]'); return Array.isArray(a) ? a.filter(function (x) { return typeof x === 'string'; }) : []; } catch (e) { return []; } }
  function wishSet(a) { try { localStorage.setItem('rb3_wish', JSON.stringify(a)); } catch (e) {} }
  function toast(m) {
    var t = D.getElementById('toast');
    if (!t) { t = mk('div', 'pdpx-toast'); t.id = 'pdpxToast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); D.body.appendChild(t); }
    t.textContent = m; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }
  function heartLabel(on) { return isAr() ? (on ? 'إزالة من المفضلة' : 'حفظ في المفضلة') : (on ? 'Remove from wishlist' : 'Save to wishlist'); }
  function syncHeart(b, list) {
    var on = (list || wishGet()).indexOf(b.dataset.wish) >= 0;
    setAttr(b, 'aria-pressed', on ? 'true' : 'false'); setAttr(b, 'aria-label', heartLabel(on));
  }
  function mkHeart(id, c) { var b = mk('button', 'pdpx-heart' + (c ? ' ' + c : '')); b.type = 'button'; b.dataset.wish = id; b.innerHTML = HEART; return b; }
  var BACK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  var SRCH = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  /* product id from the rendered page (the hash can lag behind during mobile-x's re-route) */
  function pid() {
    var im = D.querySelector('#pdp #pdpMain > img'), src = im && im.getAttribute('src') || '', m = src.match(/products\/([\w-]+)\.webp/);
    if (m) { var P = (window.REBODY || {}).prime || [], hit = P.filter(function (x) { return (x.img || x.id) === m[1]; })[0]; if (hit) return hit.id; }
    return (location.hash.match(/^#p-([\w-]+)/) || [])[1] || '';
  }
  function topBar(root) {
    var id = pid(), m = root.querySelector('.pdp-main'); if (!id || !m) return;
    var bar = m.querySelector(':scope > .pdpx-top');
    if (!bar || bar.dataset.id !== id) {
      if (bar) bar.remove();
      bar = mk('div', 'pdpx-top'); bar.dataset.id = id;
      bar.innerHTML = '<button type="button" class="pdpx-ib pdpx-back">' + BACK + '</button><span class="pdpx-tend"><button type="button" class="pdpx-ib pdpx-srch">' + SRCH + '</button></span>';
      var end = bar.querySelector('.pdpx-tend'); end.appendChild(mkHeart(id, 'pdpx-ib'));
      var sh = mk('button', 'pdpx-ib pdpx-share'); sh.type = 'button'; sh.innerHTML = SHARE; end.appendChild(sh);
      m.appendChild(bar);
    }
    var ar = isAr();
    setAttr(bar.querySelector('.pdpx-back'), 'aria-label', ar ? 'رجوع' : 'Back');
    setAttr(bar.querySelector('.pdpx-srch'), 'aria-label', ar ? 'بحث' : 'Search');
    setAttr(bar.querySelector('.pdpx-share'), 'aria-label', ar ? 'مشاركة المنتج' : 'Share this product');
    syncHeart(bar.querySelector('.pdpx-heart'));
    gallery(root, id);
  }
  /* gallery: 4 slides from existing assets only — packshot, label close-up (same packshot zoomed),
     a matching lifestyle photo, the matching range line-up. Data images (p.imgs) win if a product ever has them. */
  /* real photos only: the packshot, Rebody scene photos that contain this product, then the range line-up */
  var SC = 'assets/media/scenes/', SB = 'assets/media/shopbn/';
  var SCENES = {
    marine: [SB + 'hero-collagen.webp', SC + 'ph-prime.webp'], multi: [SB + 'hero-collagen.webp', SC + 'ph-prime.webp'],
    gluta: [SB + 'hero-supps.webp', SC + 'home-prm.webp'], biotin: [SB + 'hero-supps.webp', SC + 'ph-prime.webp'], multivit: [SB + 'hero-supps.webp', SC + 'home-prm.webp'],
    omega3: [SB + 'hero-vitamins.webp'], d3: [SB + 'hero-vitamins.webp'], zinc: [SB + 'hero-vitamins.webp'], magnesium: [SB + 'hero-vitamins.webp'],
    greencoffee: [SB + 'tile-coffee.webp', SC + 'hero-coffee.webp'], postburn: [SB + 'tile-coffee.webp', SC + 'hero-coffee.webp'],
    ananas: [SB + 'tile-offers.webp', SC + 'fill-x.webp'], control: [SB + 'tile-offers.webp', SC + 'fill-x.webp'],
    balance: [SB + 'hero-tea.webp'], detox: [SB + 'hero-tea.webp'], flow: [SB + 'hero-tea.webp', SC + 'fill-col.webp'], sleep: [SB + 'hero-tea.webp'], care: [SB + 'hero-tea.webp'], go: [SB + 'hero-tea.webp']
  };
  var RANGE = { collagen: 'assets/media/bn/prm.jpg', beauty: 'assets/media/bn/prm.jpg', drinks: 'assets/media/bn/off.jpg', tea: 'assets/media/bn/off.jpg' };
  function gallery(root, id) {
    var p = ((window.REBODY || {}).prime || []).filter(function (x) { return x.id === id; })[0]; if (!p) return;
    var m = root.querySelector('.pdp-main'), main = m && m.querySelector(':scope > img'); if (!main) return;
    var g = m.querySelector(':scope > .pdpx-gal'), ar = isAr();
    if (g && g.dataset.id === id && g.dataset.l === String(ar) && g.dataset.v === '2') return;
    if (g) g.remove();
    var shot = main.getAttribute('src'), list = p.imgs || p.images || p.gallery, S = [];
    if (Array.isArray(list) && list.length > 1) list.forEach(function (x) { S.push(['pack', /[./]/.test(x) ? x : 'assets/products/' + x + '.webp']); });
    else {
      S.push(['pack', shot]);
      (SCENES[id] || []).forEach(function (x) { S.push(['scene', x]); });
      if (RANGE[p.cat]) S.push(['range', RANGE[p.cat]]);
    }
    var name = (main.getAttribute('alt') || '').split(/،|, /)[0];
    var alt = { pack: name, scene: (ar ? 'منتجات ريبودي ومنها ' : 'Rebody products including ') + name, range: ar ? 'من مجموعة منتجات ريبودي' : 'From the Rebody range' };
    g = mk('div', 'pdpx-gal'); g.dataset.id = id; g.dataset.l = String(ar); g.dataset.v = '2';
    g.innerHTML = '<div class="pdpx-gs" tabindex="0">' + S.map(function (x, i) { return '<figure class="pdpx-sl pdpx-' + x[0] + '"' + (x[0] === 'scene' ? ' style="--pdpx-bg:url(&quot;' + new URL(x[1], location.href).href + '&quot;)"' : '') + '><img src="' + x[1] + '" alt="" ' + (i ? 'loading="lazy" ' : 'fetchpriority="high" ') + 'decoding="async"></figure>'; }).join('') + '</div>' +
      '<div class="pdpx-thumbs">' + S.map(function (x, i) { return '<button type="button" class="pdpx-th pdpx-' + x[0] + '" data-i="' + i + '"' + (i ? '' : ' aria-current="true"') + '><img src="' + x[1] + '" alt="" loading="lazy"></button>'; }).join('') + '</div>' +
      '<div class="pdpx-dots" aria-hidden="true">' + S.map(function (x, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') + '</div>';
    g.querySelectorAll('.pdpx-sl img').forEach(function (im, i) { im.alt = alt[S[i][0]] || ''; });
    g.querySelectorAll('.pdpx-th').forEach(function (b, i) { b.setAttribute('aria-label', (ar ? 'صورة ' : 'Image ') + (i + 1)); });
    setAttr(g.querySelector('.pdpx-gs'), 'aria-label', ar ? 'صور المنتج' : 'Product images');
    m.appendChild(g); cls(m, 'pdpx-has-gal', true);
    var sc = g.querySelector('.pdpx-gs'), dots = g.querySelectorAll('.pdpx-dots i'), th = g.querySelectorAll('.pdpx-th');
    var cur = function () { return Math.round(Math.abs(sc.scrollLeft) / (sc.clientWidth || 1)); };
    sc.addEventListener('scroll', function () { var i = cur(); dots.forEach(function (d, j) { cls(d, 'on', i === j); }); th.forEach(function (b, j) { if ((b.getAttribute('aria-current') === 'true') !== (i === j)) { if (i === j) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); } }); }, { passive: true });
    th.forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); var i = +b.dataset.i, dir = getComputedStyle(sc).direction === 'rtl' ? -1 : 1; sc.scrollTo({ left: dir * i * sc.clientWidth, behavior: 'smooth' }); }); });
  }

  /* ---------- sticky buy bar (mobile) ---------- */
  var bar, io, ioEl;
  function buyBar(root) {
    var buy = root.querySelector('#pdpBuy');
    if (!bar) {
      bar = mk('div', 'pdpx-bar'); bar.id = 'pdpxBar'; bar.hidden = true; bar.setAttribute('role', 'region');
      bar.innerHTML = '<div class="pdpx-step"><button type="button" data-d="-1">−</button><output>1</output><button type="button" data-d="1">+</button></div><button type="button" class="pdpx-now"></button><button type="button" class="pdpx-add"></button>';
      D.body.appendChild(bar);
      bar.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return; var r = D.getElementById('pdp'); if (!r) return;
        if (b.dataset.d) { var q = r.querySelector('.pdp-buy [data-q="' + b.dataset.d + '"]'); if (q) q.click(); }
        else if (b.classList.contains('pdpx-now')) { var n = r.querySelector('#pdpNow'); if (n) n.click(); }
        else { var a = r.querySelector('#pdpAdd'); if (a) a.click(); }
        sched(30);
      });
    }
    var ar = isAr();
    setAttr(bar, 'aria-label', ar ? 'شراء سريع' : 'Quick buy');
    var add = root.querySelector('#pdpAdd'), now = root.querySelector('#pdpNow'), out = root.querySelector('.pdp-buy output');
    setText(bar.querySelector('.pdpx-add'), add ? txt(add) : (ar ? 'إضافة' : 'Add'));
    setText(bar.querySelector('.pdpx-now'), now ? txt(now) : (ar ? 'اشترِ الآن' : 'Buy now'));
    setText(bar.querySelector('output'), out ? out.textContent : '1');
    setAttr(bar.querySelector('[data-d="-1"]'), 'aria-label', ar ? 'إنقاص الكمية' : 'Less');
    setAttr(bar.querySelector('[data-d="1"]'), 'aria-label', ar ? 'زيادة الكمية' : 'More');
    if (!buy) { showBar(false); return; }
    if (ioEl !== buy) {
      if (io) io.disconnect();
      io = new IntersectionObserver(function (en) { var e = en[0]; showBar(!e.isIntersecting && e.boundingClientRect.top < 0); }, { threshold: 0 });
      io.observe(buy); ioEl = buy;
    }
  }
  function showBar(on) {
    on = !!on && /^#p-/.test(location.hash) && !wide() && !D.querySelector('.pdpx-sheet:not([hidden])');
    if (bar && bar.hidden === on) bar.hidden = !on;
    cls(D.documentElement, 'pdpx-bar-on', on);
  }

  /* ---------- share sheet ---------- */
  var sheet;
  function openShare() {
    var ar = isAr(), r = D.getElementById('pdp'), nm = r && r.querySelector('.pdpx-name'), name = nm ? nm.getAttribute('title') || nm.textContent : D.title, url = location.href;
    var img = r && r.querySelector('.pdp-main > img'), pb = r && r.querySelector('.pp-row > b'), ps = r && r.querySelector('.pp-row > s');
    if (!sheet) {
      sheet = mk('div', 'pdpx-sheet'); sheet.hidden = true;
      sheet.innerHTML = '<div class="pdpx-sh-bg"></div><div class="pdpx-sh-p" role="dialog" aria-modal="true" aria-labelledby="pdpxShT"><div class="pdpx-sh-hd"><b id="pdpxShT"></b><button type="button" class="pdpx-sh-x">✕</button></div><div class="pdpx-sh-card"><img alt=""><div><p class="pdpx-sh-n"></p><p class="pdpx-sh-pr"><b></b> <s></s></p></div></div><div class="pdpx-sh-acts"></div></div>';
      D.body.appendChild(sheet);
      sheet.addEventListener('click', function (e) {
        if (e.target.closest('.pdpx-sh-bg, .pdpx-sh-x')) { closeShare(); return; }
        var a = e.target.closest('[data-act]'); if (!a) return;
        var act = a.dataset.act, u = sheet.dataset.url, n = sheet.dataset.name, ar2 = isAr();
        if (act === 'copy') { e.preventDefault(); copyLink(u, ar2); }
        else if (act === 'more') { e.preventDefault(); if (navigator.share) navigator.share({ title: n, text: n, url: u }).catch(function () {}); }
      });
      D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheet && !sheet.hidden) closeShare(); });
    }
    sheet.dataset.url = url; sheet.dataset.name = name;
    setAttr(sheet, 'dir', ar ? 'rtl' : 'ltr');
    sheet.querySelector('#pdpxShT').textContent = ar ? 'شارك هذا المنتج' : 'Share this product';
    setAttr(sheet.querySelector('.pdpx-sh-x'), 'aria-label', ar ? 'إغلاق' : 'Close');
    var ci = sheet.querySelector('.pdpx-sh-card img'); ci.src = img ? img.getAttribute('src') : ''; ci.hidden = !img;
    sheet.querySelector('.pdpx-sh-n').textContent = name;
    sheet.querySelector('.pdpx-sh-pr b').textContent = pb ? pb.textContent : '';
    sheet.querySelector('.pdpx-sh-pr s').textContent = ps ? ps.textContent : '';
    var msg = encodeURIComponent(name + '\n' + url);
    var A = [['copy', ar ? 'انسخ الرابط' : 'Copy link', '<path d="M9 9h10v10H9z"/><path d="M5 15V5h10"/>', ''],
      ['wa', ar ? 'واتساب' : 'WhatsApp', '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-2-2l.8-1-1-2z"/>', 'https://wa.me/?text=' + msg],
      ['sms', ar ? 'رسالة' : 'Message', '<path d="M4 5h16v11H9l-5 4z"/>', 'sms:?&body=' + msg]];
    if (navigator.share) A.push(['more', ar ? 'المزيد' : 'More', '<circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/>', '']);
    sheet.querySelector('.pdpx-sh-acts').innerHTML = A.map(function (x) {
      var ic = '<span class="pdpx-sh-i"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + x[2] + '</svg></span><small>' + x[1] + '</small>';
      return x[3] ? '<a data-act="' + x[0] + '" href="' + x[3] + '"' + (x[0] === 'wa' ? ' target="_blank" rel="noopener"' : '') + '>' + ic + '</a>' : '<button type="button" data-act="' + x[0] + '">' + ic + '</button>';
    }).join('');
    sheet.hidden = false; cls(D.documentElement, 'pdpx-lock', true); showBar(false);
    var f = sheet.querySelector('[data-act]'); if (f) setTimeout(function () { f.focus(); }, 30);
  }
  function closeShare() { if (!sheet) return; sheet.hidden = true; cls(D.documentElement, 'pdpx-lock', false); var s2 = D.querySelector('#pdp .pdpx-share'); if (s2) s2.focus(); sched(30); }
  function copyLink(url, ar) {
    var done = function () { toast(ar ? 'تم نسخ الرابط' : 'Link copied'); };
    var legacy = function () { try { var ta = D.createElement('textarea'); ta.value = url; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; D.body.appendChild(ta); ta.select(); D.execCommand('copy'); ta.remove(); done(); } catch (x) {} };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, legacy); else legacy();
  }

  var CARD = '.sh-card, .px-card, .phx-card, .pm-card, #pdp .pdp-rel > .gcard.rel, .pdpx-pc';
  var FIG = '.sh-fig, .px-fig, .phx-fig, .pm-fig, .rel-i, .pdpx-pc-f';
  function cardId(c) {
    if (c.dataset.id && (window.REBODY && (window.REBODY.prime || []).some(function (p) { return p.id === c.dataset.id; }))) return c.dataset.id;
    var a = c.matches('a[href^="#p-"]') ? c : c.querySelector('a[href^="#p-"]'), h = a && a.getAttribute('href');
    if (h) return h.slice(3);
    var s = c.querySelector('[data-shop^="p:"]'); return s ? s.dataset.shop.slice(2) : '';
  }
  function cardHearts() {
    var list = wishGet();
    D.querySelectorAll(CARD).forEach(function (c) {
      var id = cardId(c), f = c.querySelector(FIG); if (!id || !f) return;
      var b = f.querySelector(':scope > .pdpx-heart');
      if (b && b.dataset.wish !== id) { b.remove(); b = null; }
      if (!b) { b = mkHeart(id, 'pdpx-card-heart'); f.appendChild(b); cls(f, 'pdpx-fig', true); }
      syncHeart(b, list);
    });
  }
  /* card names on shop/home lists are handled by the ofx layer (another developer): full name, 2 lines */
  function onClick(e) {
    var t = e.target && e.target.closest ? e.target.closest('.pdpx-heart, .pdpx-share, .pdpx-back, .pdpx-srch') : null; if (!t) return;
    e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    var ar = isAr();
    if (t.classList.contains('pdpx-back')) { if (history.length > 1) history.back(); else location.hash = '#shop'; return; }
    if (t.classList.contains('pdpx-srch')) { var hs = D.getElementById('hSearch') || D.querySelector('.hsearch'); if (hs) hs.click(); return; }
    if (t.classList.contains('pdpx-heart')) {
      var id = t.dataset.wish, list = wishGet(), i = list.indexOf(id), on = i < 0;
      if (on) list.push(id); else list.splice(i, 1);
      wishSet(list);
      D.querySelectorAll('.pdpx-heart').forEach(function (b) { if (b.dataset.wish === id) syncHeart(b, list); });
      toast(on ? (ar ? 'أُضيفت إلى المفضلة' : 'Saved to wishlist') : (ar ? 'أُزيلت من المفضلة' : 'Removed from wishlist'));
      return;
    }
    openShare();
  }
  window.addEventListener('click', onClick, true);


  /* ---------- search panel (#srch): names, meta, group titles ---------- */
  function L(k) { var I = window.I18N || {}, l = isAr() ? 'ar' : 'en'; return (I[l] && I[l][k]) || (I.en && I.en[k]) || ''; }
  function searchPass() {
    var R = D.getElementById('srchR'); if (!R) return;
    var ar = isAr(), P = (window.REBODY || {}).prime || [];
    R.querySelectorAll('small.srch-h').forEach(function (h) {
      var n = h.nextElementSibling, href = n && n.getAttribute && n.getAttribute('href') || '';
      if (/^#p-/.test(href)) setText(h, ar ? 'متجر ريبودي' : 'Rebody Shop');
      else if (href === '#x' || /Rebody X|ريبودي X/i.test(h.textContent)) setText(h, ar ? 'العروض' : 'Offers');
    });
    R.querySelectorAll('.srch-tags a[href="#prime"], .srch-tags a[href="#shop"]').forEach(function (a) { setText(a, ar ? 'متجر ريبودي' : 'Rebody Shop'); });
    R.querySelectorAll('a.srch-i').forEach(function (a) {
      var tx = a.querySelector(':scope > span:not(.srch-th)'); if (!tx) return;
      var ob = tx.querySelector(':scope > b:not(.pdpx-sn)'), os = tx.querySelector(':scope > small:not(.pdpx-sm)'); if (!ob) return;
      var href = a.getAttribute('href') || '', full = txt(ob), meta = os ? txt(os) : '';
      var price = (meta.split(' · ').filter(function (x) { return /\d/.test(x); })[0]) || '';
      var parts = full.split(/،|, /), name = parts[0].trim(), extra = parts.slice(1).map(function (x) { return x.trim(); }), m = [];
      if (/^#p-/.test(href)) {
        name = shortName(full);
        var p = P.filter(function (x) { return '#p-' + x.id === href; })[0];
        var cat = p ? L('px_' + p.cat) : ''; if (cat) m.push(cat);
        var size = extra.filter(function (x) { return /\d/.test(x); }).pop(); if (size) m.push(size);
        if (price) m.push(price);
      } else if (href === '#x') {
        m.push(ar ? 'العروض' : 'Offers'); if (price) m.push(price);
      } else {
        if (extra.length) m.push(extra.join('، ')); else m = meta.split(' · ').filter(function (x) { return x && !/Rebody (Shop|Prime|X)|ريبودي (شوب|برايم|X)/.test(x) && x !== price; });
        if (price) m.push(price);
      }
      var sn = tx.querySelector(':scope > .pdpx-sn'), sm = tx.querySelector(':scope > .pdpx-sm');
      if (!sn) { sn = mk('b', 'pdpx-sn'); tx.appendChild(sn); }
      if (!sm) { sm = mk('small', 'pdpx-sm'); tx.appendChild(sm); }
      setText(sn, glue(name)); setAttr(sn, 'title', full); setText(sm, glue(m.join(' · ')));
      cls(a, 'pdpx-s', true); cls(a, 'pdpx-sp', /^#p-|^#x$/.test(href));
      fit(sn, 16, 12);
    });
  }
  var st = 0;
  function schedSearch() { if (st) return; st = setTimeout(function () { st = 0; try { searchPass(); } catch (e) {} }, 40); }


  /* cross-sell: cart state read from app.js window.RBCart (read-only) */
  var XS_ON = true;
  /* ---------- cross-sell (real data only: REBODY.prime, xoffers, treatments, packageDiscounts) ---------- */
  function R0() { return window.REBODY || {}; }
  function prod(id) { return (R0().prime || []).filter(function (x) { return x.id === id; })[0]; }
  function pxCard(id) { var a = D.querySelector('.px-card a[href="#p-' + id + '"]'); return a && a.closest('.px-card'); }
  function priceTxt(id) {
    var c = pxCard(id), b = c && c.querySelector('.px-pr b'); if (b && /\d/.test(b.textContent)) return b.textContent;
    var p = prod(id), v = p && p.price && p.price.SAR; return v ? '⁦⃁ ' + Math.round(v).toLocaleString('en') + '⁩' : '';
  }
  function inCart(id) { var C = window.RBCart; return !!(C && C.has && C.has('p:' + id)); }
  /* add = click the site's own add control (so app.js does the work); only when not already in the cart;
     try every bound control for this product until the cart really has it */
  function addToCart(id) {
    var C = window.RBCart; if (!C || inCart(id)) return false;
    var r = D.getElementById('pdp'), list = [];
    if (pid() === id && r) { var a = r.querySelector('#pdpAdd'); if (a) list.push(a); }
    D.querySelectorAll('[data-shop="p:' + id + '"]').forEach(function (b) { if (!b.closest('.pdpx-xs')) list.push(b); });
    for (var i = 0; i < list.length && !inCart(id); i++) { try { list[i].click(); } catch (e) {} }
    if (!inCart(id)) { location.hash = '#p-' + id; return false; }
    return true;
  }
  function pName(id) { return (L('pr_' + id) || id).replace(KJ, '').replace(/^(ريبودي|Rebody)\s+/i, ''); }
  function pImg(id) { var p = prod(id); return 'assets/products/' + ((p && p.img) || id) + '.webp'; }
  /* partners: products Rebody itself bundles with this one, then the same category */
  function partners(id, n, skip) {
    var out = [], push = function (x) { if (x && x !== id && out.indexOf(x) < 0 && (!skip || skip.indexOf(x) < 0) && prod(x)) out.push(x); };
    (R0().xoffers || []).forEach(function (o) { if (o.items.indexOf(id) >= 0) o.items.forEach(push); });
    var p = prod(id); if (p) (R0().prime || []).forEach(function (x) { if (x.cat === p.cat) push(x.id); });
    return out.slice(0, n);
  }
  function card(id) {
    var ar = isAr(), on = inCart(id);
    return '<article class="pdpx-pc" data-id="' + id + '"><a class="pdpx-pc-f" href="#p-' + id + '" tabindex="-1" aria-hidden="true"><img src="' + pImg(id) + '" alt="" loading="lazy" width="300" height="300"></a>' +
      '<button type="button" class="pdpx-pc-add' + (on ? ' on' : '') + '" data-add="' + id + '" aria-label="' + (on ? (ar ? 'في السلة' : 'In basket') : (ar ? 'إضافة ' : 'Add ') + pName(id).replace(/"/g, '') ) + '">' + (on ? '✓' : '+') + '</button>' +
      '<a class="pdpx-pc-n" href="#p-' + id + '"></a><b class="pdpx-pc-p"></b></article>';
  }
  function fillCards(box, ids) { box.querySelectorAll('.pdpx-pc').forEach(function (c, i) { c.querySelector('.pdpx-pc-n').textContent = pName(ids[i]); c.querySelector('.pdpx-pc-p').textContent = priceTxt(ids[i]); }); }
  function section(cls2, title, more, moreHref) {
    var s2 = mk('section', 'pdpx-xs ' + cls2);
    s2.innerHTML = '<div class="pdpx-xh"><h2></h2>' + (moreHref ? '<a href="' + moreHref + '"></a>' : '') + '</div><div class="pdpx-xb"></div>';
    s2.querySelector('h2').textContent = title; if (moreHref) s2.querySelector('.pdpx-xh a').textContent = more;
    return s2;
  }
  function rail(host, before, cls2, title, ids, key, extra) {
    var s2 = host.querySelector(':scope > .' + cls2);
    if (!ids.length) { if (s2) s2.remove(); return null; }
    if (s2 && s2.dataset.k === key) return s2;
    var ar = isAr(), n = section(cls2, title, ar ? 'عرض الكل ›' : 'View all ›', '#shop');
    n.dataset.k = key; n.querySelector('.pdpx-xb').innerHTML = ids.map(card).join('') + (extra || '');
    n.querySelector('.pdpx-xb').classList.add('pdpx-grid4');
    fillCards(n, ids);
    if (s2) s2.replaceWith(n); else host.insertBefore(n, before || null);
    return n;
  }
  function cartSig() { return (R0().prime || []).map(function (p) { return inCart(p.id) ? p.id : ''; }).join(''); }

  /* service for a product category (existing services only) */
  var SVC_FOR = { collagen: 'hydra', beauty: 'hydra', drinks: 'weightassess', tea: 'weightassess' };
  var SVC_IMG = { hydra: 'assets/media/rebody/images/08-HydraFacial/hydrofacial-session-800.webp', keravive: 'assets/media/rebody/images/12-Service-Cards/aesthetic-consultation-800.webp', weightassess: 'assets/media/rebody/images/12-Service-Cards/aesthetic-consultation-800.webp' };
  /* products for a service category */
  var PROD_FOR = { skin: ['marine', 'gluta', 'multi', 'multivit'], face: ['marine', 'multi', 'gluta', 'omega3'], hair: ['biotin', 'multi', 'marine', 'zinc'], body: ['greencoffee', 'control', 'detox', 'balance'], weight: ['greencoffee', 'control', 'ananas', 'detox'], surgery: ['marine', 'multi', 'detox', 'balance'] };

  function xsellPdp(root, id) {
    var ar = isAr(), p = prod(id); if (!p) return;
    try { var sn0 = JSON.parse(localStorage.getItem('rb3_seen') || '[]'); if (!Array.isArray(sn0)) sn0 = []; if (sn0[0] !== id) localStorage.setItem('rb3_seen', JSON.stringify([id].concat(sn0.filter(function (x) { return x !== id; })).slice(0, 10))); } catch (e) {}
    if (!XS_ON) { root.querySelectorAll(':scope > .pdpx-pair, :scope > .pdpx-clinic, .pdp-info > .pdpx-bund').forEach(function (n) { n.remove(); }); return; }
    /* recently viewed */
    try { var seen = JSON.parse(localStorage.getItem('rb3_seen') || '[]'); if (!Array.isArray(seen)) seen = []; if (seen[0] !== id) { seen = [id].concat(seen.filter(function (x) { return x !== id; })).slice(0, 10); localStorage.setItem('rb3_seen', JSON.stringify(seen)); } } catch (e) {}
    var grid = root.querySelector(':scope > .pdp-grid'); if (!grid) return;
    /* 1) pairs well with + buy together */
    var ids = partners(id, 4).filter(function (x) { return x !== id; }).slice(0, 2), sig = cartSig(), key = [ar, id, ids.join(','), sig].join('|');
    var pr = root.querySelector(':scope > .pdpx-pair');
    if (ids.length && (!pr || pr.dataset.k !== key)) {
      var n = section('pdpx-pair', ar ? 'يُستخدم مع' : 'Pairs well with', '', '');
      n.dataset.k = key;
      var all = [id].concat(ids), sum = all.reduce(function (a, x) { return a + num(priceTxt(x)); }, 0), fmt = priceTxt(id).replace(/\d[\d,]*(?:\.\d+)?/, Math.round(sum).toLocaleString('en'));
      var allIn = all.every(inCart);
      n.querySelector('.pdpx-xb').innerHTML = '<div class="pdpx-grid4 pdpx-pgrid">' + ids.map(card).join('') + '</div>' +
        '<div class="pdpx-together"><span><small></small><b></b></span><button type="button" class="pdpx-all"' + (allIn ? ' disabled' : '') + '></button></div>';
      fillCards(n.querySelector('.pdpx-pgrid'), ids);
      n.querySelector('.pdpx-together small').textContent = ar ? 'اشترِهم معًا (' + all.length + ' منتجات)' : 'Buy them together (' + all.length + ' products)';
      n.querySelector('.pdpx-together b').textContent = fmt;
      n.querySelector('.pdpx-all').textContent = allIn ? (ar ? 'كلها في السلة' : 'All in basket') : (ar ? 'أضفها كلها' : 'Add all');
      n.querySelector('.pdpx-all').dataset.all = all.join(',');
      if (pr) pr.replaceWith(n); else grid.parentNode.insertBefore(n, grid.nextSibling);
    } else if (!ids.length && pr) pr.remove();
    /* 2) save with the bundle: the first real bundle with this product */
    var info = root.querySelector('.pdp-info'), fb = root.querySelector('.pdp-fbt .gcard.fbt'), bl = info && info.querySelector(':scope > .pdpx-bund');
    if (info && fb) {
      var bn = txt(fb.querySelector('.fbt-p b')), now = txt(fb.querySelector('.fbt-p strong')), was = txt(fb.querySelector('.fbt-p s'));
      var bk = [ar, bn, now, was].join('|');
      if (!bl) { bl = mk('a', 'pdpx-bund'); bl.href = '#x'; info.appendChild(bl); }
      if (bl.dataset.k !== bk) {
        bl.innerHTML = '<span class="pdpx-bund-t"></span><span class="pdpx-bund-p"><b></b> <s></s></span><span class="pdpx-bund-go">›</span>';
        bl.querySelector('.pdpx-bund-t').textContent = (ar ? 'وفّر مع ' : 'Save with the ') + bn;
        bl.querySelector('b').textContent = now; bl.querySelector('s').textContent = was;
        bl.dataset.k = bk;
      }
    } else if (bl) bl.remove();
    /* 3) complete your result at the clinic: one related service */
    var sid = id === 'biotin' ? 'keravive' : SVC_FOR[p.cat], t = sid && (R0().treatments || []).filter(function (x) { return x.id === sid; })[0];
    var cc = root.querySelector(':scope > .pdpx-clinic'), ck = [ar, sid].join('|');
    if (t && (!cc || cc.dataset.k !== ck)) {
      var c2 = section('pdpx-clinic', ar ? 'كمّل نتيجتك في العيادة' : 'Complete your result at the clinic', ar ? 'كل الخدمات ›' : 'All services ›', '#treatments');
      c2.dataset.k = ck;
      c2.querySelector('.pdpx-xb').innerHTML = '<a class="pdpx-svc" href="#t-' + sid + '"><span class="pdpx-svc-f"><img src="' + SVC_IMG[sid] + '" alt="" loading="lazy" width="800" height="533"></span><span class="pdpx-svc-t"><b></b><small></small><span class="pdpx-svc-b"></span></span></a>';
      c2.querySelector('.pdpx-svc-t b').textContent = L('t_' + sid);
      c2.querySelector('.pdpx-svc-t small').textContent = L('u_' + sid);
      c2.querySelector('.pdpx-svc-b').textContent = ar ? 'احجز استشارة' : 'Book a consultation';
      var relSec = root.querySelector(':scope > .pdp-sec:has(.pdp-rel)');
      if (cc) cc.replaceWith(c2); else root.insertBefore(c2, relSec ? relSec.nextSibling : null);
    }
  }

  function mainHost() { return D.querySelector('main#top') || D.querySelector('main'); }
  function xsellPages() {
    if (!XS_ON) { D.querySelectorAll('main > .pdpx-xs, main > .pdpx-sess').forEach(function (n) { n.remove(); }); return; }
    var page = D.documentElement.dataset.page || '', host = mainHost(); if (!host) return;
    var ar = isAr(), seen = [];
    try { seen = JSON.parse(localStorage.getItem('rb3_seen') || '[]').filter(function (x) { return typeof x === 'string' && prod(x); }); } catch (e) {}
    var foot = null; /* our sections go at the end of <main>; CSS shows each only on its page */
    /* 4) cart: complete your routine + session saving */
    if (page === 'cart') {
      var inIds = (R0().prime || []).filter(function (p) { return inCart(p.id); }).map(function (p) { return p.id; });
      if (!inIds.length) { var cr = host.querySelector(':scope > .pdpx-cartx'); if (cr) cr.remove(); }
      var ids = []; inIds.forEach(function (x) { partners(x, 6, inIds).forEach(function (y) { if (ids.indexOf(y) < 0) ids.push(y); }); });
      ids = ids.slice(0, 4);
      var hasSvc = !!(window.RBCart && window.RBCart.planKeys && window.RBCart.planKeys().length) || !!D.querySelector('#cartList .crow[data-kind="t"]'), pd = R0().packageDiscounts || [];
      var extra = '';
      var r = rail(host, foot, 'pdpx-cartx', ar ? 'أكمل روتينك' : 'Complete your routine', ids, [ar, ids.join(','), cartSig()].join('|'));
      var sv = host.querySelector(':scope > .pdpx-sess'), sk = [ar, hasSvc, JSON.stringify(pd)].join('|');
      if (hasSvc && pd.length) {
        if (!sv || sv.dataset.k !== sk) {
          var a = mk('a', 'pdpx-sess pdpx-xs'); a.href = '#plan'; a.dataset.k = sk;
          var parts = pd.map(function (d) { return ar ? d.pct + '% من ' + d.from + ' جلسات' : d.pct + '% from ' + d.from + ' sessions'; });
          a.innerHTML = '<b></b><small></small><span class="pdpx-bund-go">›</span>';
          a.querySelector('b').textContent = ar ? 'أضف جلسات ووفّر' : 'Add sessions and save';
          a.querySelector('small').textContent = (ar ? 'خصم ' : 'Save ') + parts.join(ar ? '، و' : ', ') + (ar ? ' — كوّن خطتك' : ' — build your plan');
          if (sv) sv.replaceWith(a); else host.insertBefore(a, r ? r : foot);
        }
      } else if (sv) sv.remove();
      void extra;
    }
    /* 5) service page: products that complement the session */
    var m = location.hash.match(/^#t-([\w-]+)/);
    if (page === 'service' && m) {
      var t = (R0().treatments || []).filter(function (x) { return x.id === m[1]; })[0], cat = t && (t.forCat || t.cat);
      var ids2 = (PROD_FOR[cat] || []).filter(prod);
      rail(host, foot, 'pdpx-svcx', ar ? 'منتجات تكمّل جلستك' : 'Products that complement your session', ids2, [ar, m[1], ids2.join(','), cartSig()].join('|'));
    } else { var o = host.querySelector(':scope > .pdpx-svcx'); if (o && page !== 'service') o.remove(); }
    /* 6) recently viewed: home + cart */
    if (page === 'home' || page === 'cart') {
      var sn = seen.slice(0, 4);
      rail(host, foot, 'pdpx-seen', ar ? 'شاهدته مؤخرًا' : 'Recently viewed', sn, [ar, sn.join(','), cartSig(), page].join('|'));
    }
  }
  function xsClick(e) {
    var b = e.target && e.target.closest ? e.target.closest('.pdpx-pc-add, .pdpx-all') : null; if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var ar = isAr();
    if (b.classList.contains('pdpx-all')) {
      var n = 0; b.dataset.all.split(',').forEach(function (x) { if (addToCart(x)) n++; });
      toast(n ? (ar ? 'أُضيف إلى السلة' : 'Added to basket') : (ar ? 'كلها في السلة' : 'All in basket'));
    } else {
      var id = b.dataset.add; if (inCart(id)) { toast(ar ? 'موجود في السلة' : 'Already in your basket'); return; }
      addToCart(id);
    }
    setTimeout(function () { schedX(); sched(30); }, 250);
  }
  window.addEventListener('click', xsClick, true);
  var xt = 0;
  function schedX() { if (xt) return; xt = setTimeout(function () { xt = 0; try { xsellPages(); } catch (e) {} }, 800); }


  /* ---------- share a health-tool result (only what is on screen; nothing is sent to any server) ---------- */
  function resData(card) {
    var out = card.querySelector('[data-out]') || card, ar = isAr();
    var big = out.querySelector('.hx2-big'); if (!big) return null;
    var hx = card.closest('.hx2') || D, tt = hx.querySelector('#hxcTop') || hx.querySelector('.hx2-ph h2, .hx2-ph h1, h1, h2');
    var rows = [].slice.call(out.querySelectorAll('.hx2-rrow')).slice(0, 2).map(function (r) { return [txt(r.querySelector('span')), txt(r.querySelector('b'))]; }).filter(function (r) { return r[0] && r[1]; });
    return { ar: ar, tool: txt(tt), lab: txt(out.querySelector('.hx2-rl')), big: txt(big), chip: txt(out.querySelector('.hxc-chip')), rows: rows, url: location.href,
      foot: ar ? 'احسبها بنفسك على Rebody.com' : 'Work it out yourself on Rebody.com' };
  }
  function resText(d) {
    return [d.tool, (d.lab ? d.lab + ': ' : '') + d.big + (d.chip ? ' · ' + d.chip : '')].concat(d.rows.map(function (r) { return r[0] + ': ' + r[1]; })).concat([d.foot, d.url]).filter(Boolean).join('\n');
  }
  var logoURL = null;
  function logo(cb) {
    if (logoURL) return cb(logoURL);
    fetch('assets/brand/rebody-logo-en.svg').then(function (r) { return r.text(); }).then(function (t) { logoURL = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(t.replace(/currentColor/g, '#EDEBE4')); cb(logoURL); }).catch(function () { cb(''); });
  }
  function resPNG(d, cb) {
    var W = 1080, H = 1350, c = D.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'); if (!x) return cb(null);
    var F = function (w, px) { return w + ' ' + px + 'px TS, Riyal, system-ui, sans-serif'; };
    var go = function (src) {
      var g = x.createRadialGradient(W / 2, 260, 40, W / 2, 260, 900); g.addColorStop(0, '#1B5A4D'); g.addColorStop(1, '#0B241F');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.direction = d.ar ? 'rtl' : 'ltr'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
      var fin = function () {
        x.fillStyle = 'rgba(237,235,228,.72)'; x.font = F(500, 40); x.fillText(d.tool, W / 2, 340, W - 160);
        x.fillStyle = 'rgba(237,235,228,.85)'; x.font = F(500, 44); if (d.lab) x.fillText(d.lab, W / 2, 470, W - 160);
        x.fillStyle = '#EDEBE4'; x.font = F(700, 190); x.fillText(d.big, W / 2, 690, W - 120);
        if (d.chip) { x.font = F(600, 46); var cw = Math.min(W - 200, x.measureText(d.chip).width + 80); x.fillStyle = 'rgba(114,196,161,.16)'; var cx = (W - cw) / 2; x.beginPath(); if (x.roundRect) x.roundRect(cx, 740, cw, 84, 42); else x.rect(cx, 740, cw, 84); x.fill(); x.fillStyle = '#9ED9BF'; x.fillText(d.chip, W / 2, 797, W - 220); }
        var y = 930; d.rows.forEach(function (r) { x.fillStyle = 'rgba(237,235,228,.14)'; x.fillRect(140, y - 62, W - 280, 2); x.fillStyle = 'rgba(237,235,228,.7)'; x.font = F(400, 32); x.fillText(r[0], W / 2, y - 14, W - 200); x.fillStyle = '#EDEBE4'; x.font = F(600, 40); x.fillText(r[1], W / 2, y + 38, W - 200); y += 130; });
        x.fillStyle = '#D3343B'; var bw = 640, bx = (W - bw) / 2; x.beginPath(); if (x.roundRect) x.roundRect(bx, 1180, bw, 92, 46); else x.rect(bx, 1180, bw, 92); x.fill();
        x.fillStyle = '#FFFFFF'; x.font = F(600, 38); x.fillText(d.foot, W / 2, 1240, bw - 40);
        c.toBlob(function (b) { cb(b); }, 'image/png');
      };
      if (!src) return fin();
      var im = new Image(); im.onload = function () { var lw = 380, lh = lw * 300 / 1285; x.drawImage(im, (W - lw) / 2, 120, lw, lh); fin(); }; im.onerror = fin; im.src = src;
    };
    var ready = D.fonts && D.fonts.load ? Promise.all([D.fonts.load(F(700, 190)), D.fonts.load(F(500, 40))]) : Promise.resolve();
    ready.then(function () { logo(go); }, function () { logo(go); });
  }
  var rsheet;
  function openRes(card) {
    var d = resData(card); if (!d) return; var ar = d.ar;
    if (!rsheet) {
      rsheet = mk('div', 'pdpx-sheet pdpx-rsheet'); rsheet.hidden = true;
      rsheet.innerHTML = '<div class="pdpx-sh-bg"></div><div class="pdpx-sh-p" role="dialog" aria-modal="true" aria-labelledby="pdpxRsT"><div class="pdpx-sh-hd"><b id="pdpxRsT"></b><button type="button" class="pdpx-sh-x">✕</button></div><div class="pdpx-rcard"></div><p class="pdpx-rnote"></p><div class="pdpx-sh-acts"></div></div>';
      D.body.appendChild(rsheet);
      rsheet.addEventListener('click', function (e) {
        if (e.target.closest('.pdpx-sh-bg, .pdpx-sh-x')) { closeRes(); return; }
        var a = e.target.closest('[data-ract]'); if (!a) return; var dd = rsheet._d; if (!dd) return;
        var act = a.dataset.ract;
        if (act === 'copy') { e.preventDefault(); copyLink(dd.url, isAr()); }
        else if (act === 'img') { e.preventDefault(); resPNG(dd, function (b) { if (!b) return; var u = URL.createObjectURL(b), l = D.createElement('a'); l.href = u; l.download = 'rebody-result.png'; D.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); toast(isAr() ? 'تم حفظ الصورة' : 'Image saved'); }); }
        else if (act === 'more') { e.preventDefault(); resPNG(dd, function (b) { var t = resText(dd), f = b && typeof File === 'function' ? new File([b], 'rebody-result.png', { type: 'image/png' }) : null; var pl = { title: dd.tool, text: t }; if (f && navigator.canShare && navigator.canShare({ files: [f] })) pl.files = [f]; else pl.url = dd.url; navigator.share(pl).catch(function () {}); }); }
      });
      D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && rsheet && !rsheet.hidden) closeRes(); });
    }
    rsheet._d = d; setAttr(rsheet, 'dir', ar ? 'rtl' : 'ltr');
    rsheet.querySelector('#pdpxRsT').textContent = ar ? 'شارك نتيجتك' : 'Share your result';
    setAttr(rsheet.querySelector('.pdpx-sh-x'), 'aria-label', ar ? 'إغلاق' : 'Close');
    var rc = rsheet.querySelector('.pdpx-rcard');
    rc.innerHTML = '<img class="pdpx-rlogo" alt="Rebody"><small class="pdpx-rtool"></small><p class="pdpx-rlab"></p><b class="pdpx-rbig"></b><span class="pdpx-rchip"></span><ul class="pdpx-rrows"></ul><p class="pdpx-rfoot"></p>';
    logo(function (u) { var im = rc.querySelector('.pdpx-rlogo'); if (u) im.src = u; else im.hidden = true; });
    rc.querySelector('.pdpx-rtool').textContent = d.tool; rc.querySelector('.pdpx-rlab').textContent = d.lab; rc.querySelector('.pdpx-rbig').textContent = d.big;
    var ch = rc.querySelector('.pdpx-rchip'); ch.textContent = d.chip; ch.hidden = !d.chip;
    rc.querySelector('.pdpx-rrows').innerHTML = d.rows.map(function () { return '<li><span></span><b></b></li>'; }).join('');
    rc.querySelectorAll('.pdpx-rrows li').forEach(function (li, i) { li.firstChild.textContent = d.rows[i][0]; li.lastChild.textContent = d.rows[i][1]; });
    var ft = rc.querySelector('.pdpx-rfoot'), fp = d.foot.split('Rebody.com'); ft.textContent = fp[0]; var bd = D.createElement('bdi'); bd.dir = 'ltr'; bd.className = 'pdpx-rdc'; bd.setAttribute('role', 'img'); bd.setAttribute('aria-label', 'Rebody.com'); ft.appendChild(bd); /* drawn by CSS so the site-wide Arabic rename pass can't turn it into «ريبودي.com» */ if (fp[1]) ft.appendChild(D.createTextNode(fp[1]));
    rsheet.querySelector('.pdpx-rnote').textContent = ar ? 'تُشارك فقط ما تراه هنا، بدون اسمك أو بياناتك، ولا يُرسل شيء إلى أي خادم.' : 'Only what you see here is shared, without your name or details, and nothing is sent to any server.';
    var A = [['img', ar ? 'حفظ كصورة' : 'Save image', '<path d="M4 5h16v14H4z"/><path d="m4 16 5-5 4 4 3-3 4 4"/><circle cx="15.5" cy="9" r="1.5"/>', ''],
      ['wa', ar ? 'واتساب' : 'WhatsApp', '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-2-2l.8-1-1-2z"/>', 'https://wa.me/?text=' + encodeURIComponent(resText(d))],
      ['copy', ar ? 'انسخ الرابط' : 'Copy link', '<path d="M9 9h10v10H9z"/><path d="M5 15V5h10"/>', '']];
    if (navigator.share) A.push(['more', ar ? 'المزيد' : 'More', '<circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/>', '']);
    rsheet.querySelector('.pdpx-sh-acts').innerHTML = A.map(function (x) {
      var ic = '<span class="pdpx-sh-i"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + x[2] + '</svg></span><small>' + x[1] + '</small>';
      return x[3] ? '<a data-ract="' + x[0] + '" href="' + x[3] + '" target="_blank" rel="noopener">' + ic + '</a>' : '<button type="button" data-ract="' + x[0] + '">' + ic + '</button>';
    }).join('');
    rsheet.hidden = false; cls(D.documentElement, 'pdpx-lock', true); rsheet._from = card;
    var f = rsheet.querySelector('[data-ract]'); if (f) setTimeout(function () { f.focus(); }, 30);
  }
  function closeRes() { if (!rsheet) return; rsheet.hidden = true; cls(D.documentElement, 'pdpx-lock', false); var b = rsheet._from && rsheet._from.querySelector('.pdpx-rshare'); if (b) b.focus(); }
  function resCards() {
    var ar = isAr();
    D.querySelectorAll('.hx2 [data-out]').forEach(function (out) {
      var card = out.closest('.hx2-res') || out.closest('.hx2-card') || out.parentNode, has = !!out.querySelector('.hx2-big');
      var b = card.querySelector(':scope > .pdpx-rshare'), l = out.parentNode.querySelector(':scope > .pdpx-rlink');
      if (!has) { if (b) b.remove(); if (l) l.remove(); return; }
      if (!b) { b = mk('button', 'pdpx-rshare'); b.type = 'button'; b.innerHTML = SHARE; card.appendChild(b); cls(card, 'pdpx-rcardh', true); }
      if (!l) { l = mk('button', 'pdpx-rlink'); l.type = 'button'; out.parentNode.insertBefore(l, out.nextSibling); }
      setAttr(b, 'aria-label', ar ? 'شارك نتيجتك' : 'Share your result');
      setText(l, ar ? 'شارك نتيجتك' : 'Share your result');
    });
  }
  window.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('.pdpx-rshare, .pdpx-rlink') : null; if (!t) return;
    e.preventDefault(); e.stopPropagation();
    var card = t.closest('.pdpx-rcardh') || t.closest('.hx2-res') || t.closest('.hx2-card'); if (card) openRes(card);
  }, true);
  var rt = 0;
  function schedRes() { if (rt) return; rt = setTimeout(function () { rt = 0; try { resCards(); } catch (e) {} }, 300); }


  /* ---------- service-style tab strip: extra panes built from existing data ---------- */
  var myTab = '', myId = '', rowsCache = {};
  var ING = /^(المكونات|مكونات|المحتوى|الخلطة|الكولاجين|Ingredients|Contains|Blend|Collagen|Additional ingredients|Extra ingredients)/i;
  var TL = { det: ['التفاصيل', 'Details'], ing: ['المكونات', 'Ingredients'], use: ['طريقة الاستخدام', 'How to use'], warn: ['تحذيرات', 'Warnings'], ship: ['التوصيل والاسترجاع', 'Delivery & returns'], faq: ['أسئلة', 'FAQ'], vid: ['فيديوهات', 'Videos'] };
  function tabStrip(root) {
    var h = root.querySelector('.pdp-tabh'), b = root.querySelector('.pdp-tabb'); if (!h || !b) return;
    var id = pid(), ar = isAr(), lk = id + '|' + ar;
    if (myId !== id) { myId = id; myTab = ''; }
    var dl = b.querySelector('.pdp-dl');
    if (dl) rowsCache[lk] = [].map.call(dl.querySelectorAll(':scope > div'), function (r) { return [txt(r.querySelector('dt')), txt(r.querySelector('dd'))]; });
    var rows = rowsCache[lk], ing = rows ? rows.filter(function (r) { return ING.test(r[0]); }) : null;
    var warn = L('pp_warn');
    var want = { ing: ing === null || ing.length > 0, warn: !!warn };
    ['ing', 'warn'].forEach(function (k) {
      var x = h.querySelector(':scope > [data-pdpx-t="' + k + '"]');
      if (!want[k]) { if (x) x.remove(); if (myTab === k) myTab = ''; return; }
      if (!x) { x = mk('button', 'pdpx-tb'); x.type = 'button'; x.dataset.pdpxT = k; h.appendChild(x); }
    });
    h.querySelectorAll(':scope > button').forEach(function (x) {
      var k = x.dataset.pt || x.dataset.pdpxT; if (TL[k]) setText(x, TL[k][ar ? 0 : 1]);
      x.style.order = String(['det', 'ing', 'use', 'warn', 'ship', 'faq', 'vid'].indexOf(k) + 1);
      if (myTab) setAttr(x, 'aria-pressed', String(x.dataset.pdpxT === myTab));
      else if (x.dataset.pdpxT) setAttr(x, 'aria-pressed', 'false');
    });
    cls(b, 'pdpx-mine', !!myTab);
    var pane = b.querySelector(':scope > .pdpx-pane');
    if (!myTab) { if (pane) pane.remove(); return; }
    var key = [myTab, lk, rows ? rows.length : 0].join('|');
    if (pane && pane.dataset.k === key) return;
    if (!pane) { pane = mk('div', 'pdpx-pane'); b.appendChild(pane); }
    pane.dataset.k = key;
    if (myTab === 'ing') {
      pane.innerHTML = '<ul class="pdpx-spec">' + (ing || []).map(function () { return '<li><i class="pdpx-tk" aria-hidden="true">✓</i><span><small></small><b></b></span></li>'; }).join('') + '</ul>';
      pane.querySelectorAll('li').forEach(function (li, i) { li.querySelector('small').textContent = fixLabel(ing[i][0]); li.querySelector('b').textContent = glue(ing[i][1]); });
      var src = L('pd_src'); if (src) { var sm = mk('small', 'pdp-src'); sm.textContent = src; pane.appendChild(sm); }
    } else {
      pane.innerHTML = '<p class="pdpx-warn"></p>';
      pane.firstChild.textContent = warn;
      var fq = [].filter.call(D.querySelectorAll('#plxPfq details'), function (d) { return /حامل|مرضع|pregnan|breastfeed/i.test(txt(d.querySelector('summary'))); })[0];
      if (fq) { var q = mk('div', 'pdpx-wq'); q.innerHTML = '<b></b><p></p>'; q.firstChild.textContent = txt(fq.querySelector('summary')).replace(/\+$/, ''); q.lastChild.textContent = txt(fq.querySelector('p')); pane.appendChild(q); }
    }
  }
  window.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('#pdp .pdp-tabh > button') : null; if (!t) return;
    if (t.dataset.pt) { myTab = ''; return; } /* original tab: app.js re-renders */
    e.preventDefault(); myTab = t.dataset.pdpxT;
    var r = D.getElementById('pdp'), lk = pid() + '|' + isAr();
    if (myTab === 'ing' && !rowsCache[lk]) { var d = r.querySelector('.pdp-tabh [data-pt="det"]'); if (d) d.click(); }
    else r.querySelectorAll('.pdp-tabh [data-pt]').forEach(function (x) { setAttr(x, 'aria-pressed', 'false'); });
    sched(20);
  }, true);


  /* ---------- one calm info card: delivery (+change), returns, genuine/SFDA, payment logos ---------- */
  var ICO = {
    truck: SVG.truck, ret: SVG.ret,
    ok: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.4 2.4 4.6-4.8"/></svg>'
  };
  function shortDate(ar) {
    var add = function (n) { var d = new Date(); d.setHours(12, 0, 0, 0); var c = 0; while (c < n) { d.setDate(d.getDate() + 1); if (d.getDay() !== 5) c++; } return d; };
    var a = add(1), b = add(2), mon = function (d) { try { return new Intl.DateTimeFormat(ar ? 'ar-u-ca-gregory-nu-latn' : 'en-GB', { month: ar ? 'long' : 'short' }).format(d); } catch (e) { return ''; } };
    var r = a.getMonth() === b.getMonth() ? a.getDate() + '–' + b.getDate() + ' ' + mon(b) : a.getDate() + ' ' + mon(a) + ' – ' + b.getDate() + ' ' + mon(b);
    return ar ? 'يوصلك ' + r + ' · الأحساء' : 'Arrives ' + r + ' · Al-Ahsa';
  }
  function infoCard(root, info) {
    var ar = isAr(), as = info.querySelector(':scope > .pdp-as'); if (!as) return;
    var pay = txt(as.querySelector('li:nth-child(3) small')), badge = root.querySelector('.pdp-badge');
    var logos = [];
    if (/بطاقة|Card/i.test(pay)) logos.push('<span class="pdpx-pl pdpx-tx" dir="ltr">mada</span>', '<img class="pdpx-pl" src="assets/pay/visa.svg" alt="Visa" height="12">', '<img class="pdpx-pl" src="assets/pay/mastercard.svg" alt="Mastercard" height="16">');
    if (/Apple Pay/i.test(pay)) logos.push('<img class="pdpx-pl" src="assets/pay/applepay.svg" alt="Apple Pay" height="18">');
    if (/tabby|تابي/i.test(pay)) logos.push('<span class="pdpx-pl pdpx-tabby" dir="ltr">tabby</span>');
    if (/tamara|تمارا/i.test(pay)) logos.push('<span class="pdpx-pl pdpx-tamara"><img src="assets/pay/tamara.png" alt="tamara" height="14"></span>');
    var rows = [
      ['truck', shortDate(ar), ar ? 'باقي المدن 2 إلى 3 أيام عمل' : 'Other cities 2 to 3 working days', true],
      ['ret', ar ? 'استرجاع خلال 14 يومًا للمنتج غير المفتوح' : 'Returns within 14 days for unopened products', ''],
      ['ok', ar ? (badge ? 'منتج أصلي · مسجّل لدى هيئة الغذاء والدواء' : 'منتج ريبودي أصلي') : (badge ? 'Genuine product · SFDA registered' : 'Genuine Rebody product'), '']
    ];
    var key = [ar, rows.map(function (r) { return r[1] + r[2]; }).join('|'), logos.length].join('#');
    var c = info.querySelector(':scope > .pdpx-icard');
    if (!c) { c = mk('div', 'pdpx-icard'); info.appendChild(c); }
    if (c.dataset.k === key) return;
    c.dataset.k = key;
    c.innerHTML = rows.map(function (r) { return '<div class="pdpx-ir">' + ICO[r[0]] + '<span class="pdpx-it"><b></b>' + (r[2] ? '<small></small>' : '') + '</span>' + (r[3] ? '<button type="button" class="pdpx-chg"></button>' : '') + '</div>'; }).join('') +
      (logos.length ? '<div class="pdpx-pays" aria-label="' + (ar ? 'طرق الدفع' : 'Payment methods') + '">' + logos.join('') + '</div>' : '');
    c.querySelectorAll('.pdpx-ir').forEach(function (el, i) { el.querySelector('b').textContent = rows[i][1]; var sm = el.querySelector('small'); if (sm) sm.textContent = rows[i][2]; });
    var ch = c.querySelector('.pdpx-chg'); if (ch) { ch.textContent = ar ? 'تغيير' : 'Change'; ch.setAttribute('aria-label', ar ? 'تغيير بلد التوصيل' : 'Change delivery country'); }
  }
  window.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('.pdpx-chg') : null; if (!t) return;
    e.preventDefault(); var o = D.getElementById('pdpCty'); if (o) o.click();
  }, true);


  /* ---------- lightbox: image contained, never larger than its natural size ---------- */
  var lb;
  function openLB(src, alt) {
    var ar = isAr();
    if (!lb) {
      lb = mk('div', 'pdpx-lb'); lb.hidden = true; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
      lb.innerHTML = '<button type="button" class="pdpx-lb-x">✕</button><img alt="">';
      D.body.appendChild(lb);
      lb.addEventListener('click', function (e) { if (!e.target.closest('img') || e.target.closest('.pdpx-lb-x')) closeLB(); });
      D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && lb && !lb.hidden) closeLB(); });
    }
    setAttr(lb.querySelector('.pdpx-lb-x'), 'aria-label', ar ? 'إغلاق' : 'Close');
    setAttr(lb, 'aria-label', alt || (ar ? 'صورة المنتج' : 'Product image'));
    var im = lb.querySelector('img'); im.src = src; im.alt = alt || '';
    lb.hidden = false; cls(D.documentElement, 'pdpx-lock', true); lb.querySelector('.pdpx-lb-x').focus();
  }
  function closeLB() { if (!lb || lb.hidden) return; lb.hidden = true; lb.querySelector('img').removeAttribute('src'); cls(D.documentElement, 'pdpx-lock', false); }
  window.addEventListener('click', function (e) {
    var f = e.target && e.target.closest ? e.target.closest('#pdp .pdpx-sl') : null; if (!f) return;
    var im = f.querySelector('img'); if (!im) return; e.preventDefault(); openLB(im.getAttribute('src'), im.alt);
  }, true);

  var running = false;
  function run() {
    if (running) return;
    var root = D.getElementById('pdp');
    if (!root || !/^#p-/.test(location.hash) || !root.querySelector('.pdp-info')) return;
    running = true;
    try {
      var info = root.querySelector('.pdp-info');
      cls(root, 'pdpx', true);
      head(root, info); vat(info); inst(info); trust(root, info); infoCard(root, info); tabs(root); tabStrip(root); related(root); topBar(root); buyBar(root); xsellPdp(root, pid());
    } catch (e) { if (window.console) console.warn('pdp-x', e); }
    running = false;
  }

  /* scheduling: throttle (a pending run is never pushed back, so constant mutations elsewhere can't starve it);
     at most ~10 runs per 2 s, then one settle run 1.5 s later — never a loop */
  var t = 0, hits = 0, win = 0;
  function sched(ms) {
    if (t) return;
    var now = Date.now(); if (now - win > 2000) { win = now; hits = 0; }
    t = setTimeout(function () { t = 0; run(); }, ++hits > 10 ? 1500 : (ms || 120));
  }
  function ours(n) { return n && n.nodeType === 1 ? !!n.closest('.pdpx-head,.pdpx-inst,.pdpx-trust,.pdpx-spec,.pdpx-rn,.pdpx-more,.pdpx-top,.pdpx-heart,.pdpx-unit,.pdpx-off,.pdpx-gal,.pdpx-bar,.pdpx-sheet,.pdpx-sn,.pdpx-sm,.pdpx-cn,.pdpx-xs,.pdpx-bund,.pdpx-pc,.pdpx-rshare,.pdpx-rlink,.pdpx-sheet,.pdpx-pane,#toast,#pdpxToast') : !!(n && n.parentNode && ours(n.parentNode)); }
  var ct = 0, cw = 0;
  function schedCards() { if (ct) return; var now = Date.now(), wait = Math.max(400, 1000 - (now - cw)); ct = setTimeout(function () { ct = 0; cw = Date.now(); try { cardHearts(); } catch (e) {} }, wait); }
  var mo = new MutationObserver(function (list) {
    var root = D.getElementById('pdp'), pdp = /^#p-/.test(location.hash) && root, card = false;
    for (var i = 0; i < list.length; i++) {
      var tg = list[i].target; if (!tg || tg.nodeType !== 1 || ours(tg)) continue;
      card = true;
      if (tg.closest('#srch')) { schedSearch(); continue; }
      if (tg.closest('.hx2')) schedRes();
      if (pdp && (tg === root || root.contains(tg) || tg.contains(root))) { sched(120); pdp = null; }
      if (!pdp) break;
    }
    if (card) { schedCards(); schedX(); }
  });
  /* observe <body>: #pdp can be replaced by other scripts; the callback filters to the PDP subtree */
  function bind() { if (!bind.on && D.body) { bind.on = 1; mo.observe(D.body, { childList: true, subtree: true }); } }
  window.addEventListener('hashchange', function () { if (!/^#p-/.test(location.hash)) { showBar(false); closeShare(); } closeRes(); closeLB(); bind(); schedX(); schedRes(); sched(60); schedCards(); setTimeout(function () { sched(60); }, 700); });
  var rz = 0; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { sched(60); }, 250); });
  function boot() { bind(); sched(60); schedCards(); schedRes(); setTimeout(function () { bind(); sched(60); }, 1500); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
  /* language / theme switches re-render #pdp → the observer catches it */
})();
