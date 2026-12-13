/* V12 (body scene rebuilt 5 Dec) / V9 — two scroll scenes, own small WebGL (no three.js):
   1) #bodyfx: a photoreal 3D body. Fat cells light up, then the camera zooms chin → arms → belly → thighs and the fat
      melts zone by zone (CRISTAL Pro), the loose skin left behind is tightened (Venus Legacy).
      The four renders (fat, fat+cells, loose, slim) are pixel-aligned; body_zones.png holds one soft mask per zone (RGBA).
   2) #ba: before/after pairs, a divider wipes across with the scroll, the next pair slides in. */
(() => {
  const ready = (fn) => (window.gsap && window.ScrollTrigger && window.__rb ? fn() : setTimeout(() => ready(fn), 120));
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const ramp = (x, a, b) => clamp01((x - a) / (b - a));
  const ease = (t) => t * t * (3 - 2 * t);
  const isMobile = () => innerWidth < 820;

  /* ------------------------------------------------------------------ 1) body scene (R20, 7 Dec — 3D character)
     A 3D-rendered woman in two aligned states (FAT / SLIM, front + back). The scroll zooms chin → arms → belly+flanks → thighs,
     and in each zone her outline really SHRINKS: one silhouette interpolated between the two signed-distance fields (no ghost
     outline), the fat texture is carried inward along a smooth flow, and the slim render is revealed under a cold light sweep
     (CRISTAL Pro cooling). She turns (slim side view) → upper back + buttocks → turns back → Venus Legacy warmth → full slim body.
     Data: assets/img/r20/lo/{f,b}_{fat,slim}.webp, _morph.webp (lossless; R/G = SDF fat/slim), _flow.webp (R/G = flow slim→fat), _zones.png. */
  const sec = document.getElementById('bodyfx');
  const IMG_W = 768, IMG_H = 1376, CX = 384;
  const V = 'assets/img/r20/', VER = '?v=17';
  const cam = { full: [384, 700, 1], chin: [384, 292, 3.0], arms: [384, 530, 1.75], belly: [384, 590, 2.1], thighs: [384, 880, 1.75],
    uback: [384, 470, 2.0], butt: [384, 790, 1.8], lbelly: [384, 600, 2.5], lthigh: [384, 900, 2.2], ven: [384, 690, 1.5] };
  const CAM_KEYS = [[0, 'full'], [0.125, 'full'], [0.14, 'chin'], [0.215, 'chin'], [0.245, 'arms'], [0.32, 'arms'], [0.35, 'belly'], [0.425, 'belly'], [0.455, 'thighs'], [0.535, 'thighs'],
    [0.56, 'full'], [0.62, 'full'], [0.64, 'uback'], [0.69, 'uback'], [0.71, 'butt'], [0.765, 'butt'], [0.785, 'full'], [0.84, 'full'],
    [0.855, 'lbelly'], [0.872, 'lbelly'], [0.888, 'lthigh'], [0.905, 'lthigh'], [0.92, 'ven'], [0.942, 'ven'], [0.962, 'full'], [1, 'full']];
  const T = { chin: [0.15, 0.21], arms: [0.255, 0.315], belly: [0.36, 0.42], thighs: [0.428, 0.528],
    bup: [0.645, 0.688], bbut: [0.692, 0.76], ball: [0.758, 0.78], ven: [0.915, 0.955] };
  const TURNS = [{ a: 0.565, b: 0.618, view: 'back' }, { a: 0.787, b: 0.836, view: 'front' }];
  const STEPS = [[0.045, 0.095], [0.095, 0.135], [0.135, 0.235], [0.24, 0.34], [0.345, 0.445], [0.45, 0.555], [0.56, 0.632], [0.632, 0.703], [0.703, 0.785], [0.79, 0.91], [0.91, 0.948], [0.948, 0.97]];
  // where each zone's light sweep starts / ends (image y) — front: chin, arms, belly, thighs · back: upper back, buttocks, arms, –
  const GT = { f: [0.62, 0.93], b: [0.83, 0.7] };   // where in its step each garment flips WHOLE (bra, shorts): just after the light has passed its lower edge, so the skin it uncovers is already slim
  const ZY = { f: [[248, 340], [330, 790], [515, 640], [860, 1180]], b: [[300, 600], [560, 1040], [330, 790], [0, 1]] };
  // labels: image anchor, side of the body for the label, label row (image y), when it shows
  const TAGS = [
    { ax: 384, ay: 300, side: 'r', ly: 262, scan: 0 }, { ax: 196, ay: 500, side: 'l', ly: 470, scan: 1 },
    { ax: 540, ay: 600, side: 'r', ly: 600, scan: 2 }, { ax: 232, ay: 930, side: 'l', ly: 915, scan: 3 },
    { ax: 330, ay: 500, side: 'l', ly: 500, win: [0.62, 0.635, 0.69, 0.705] }, { ax: 470, ay: 780, side: 'r', ly: 780, win: [0.62, 0.635, 0.76, 0.78] },
    { ax: 405, ay: 610, side: 'r', ly: 600, win: [0.85, 0.86, 0.878, 0.888] }, { ax: 300, ay: 930, side: 'l', ly: 930, win: [0.884, 0.894, 0.908, 0.918] }];
  const COL = { l: 112, r: 656 };                                      // label columns (image x) just outside the body
  const SCAN_Y = [262, 480, 590, 900];                                  // image y where the scan line finds each zone

  function camAt(p) {
    let i = 0; while (i < CAM_KEYS.length - 2 && p > CAM_KEYS[i + 1][0]) i++;
    const [p0, a] = CAM_KEYS[i], [p1, b] = CAM_KEYS[i + 1], t = ease(ramp(p, p0, p1)), A = cam[a], B = cam[b];
    return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, Math.exp(Math.log(A[2]) + (Math.log(B[2]) - Math.log(A[2])) * t)];
  }

  const VS = 'attribute vec2 a; uniform vec2 uRes; varying vec2 vP; void main(){ vP=(a*0.5+0.5)*uRes; vP.y=uRes.y-vP.y; gl_Position=vec4(a,0.,1.); }';
  const FS = `#extension GL_OES_standard_derivatives : enable
  precision highp float;
  uniform sampler2D tFat, tSlim, tMorph, tFlow, tZones, tT0, tT1, tGarm, tFlow2;
  uniform vec2 uRes; uniform vec3 uCam; uniform float uGlowK, uAll, uVen, uTime, uScan, uScanY, uTurn, uTMix, uSx, uShade, uFocus, uFloor;
  uniform vec4 uMelt, uScanZ, uZy0, uZy1, uGarm; varying vec2 vP;
  float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1.,0.)),f.x), mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x), f.y); }
  float fbm(vec2 p){ return n2(p)*.55 + n2(p*2.1)*.3 + n2(p*4.3)*.15; }
  void main(){
    vec2 ip = uCam.xy + (vP - uRes*0.5) / uCam.z;
    vec2 u0 = ip / vec2(${IMG_W}., ${IMG_H}.);
    float inImg = step(0., u0.x) * step(u0.x, 1.) * step(0., u0.y) * step(u0.y, 1.);
    vec2 uv = clamp(u0, 0., 1.);
    vec4 col;
    vec4 fatS = texture2D(tFat, uv);
    if (uTurn > .5) {
      // she turns: frames cross over while the figure narrows (as if seen side-on), lit a little darker mid-turn
      vec2 tu = vec2(${CX / IMG_W} + (uv.x - ${CX / IMG_W}) / uSx, uv.y);
      float inT = step(0., tu.x) * step(tu.x, 1.) * inImg;
      vec4 A = texture2D(tT0, clamp(tu, 0., 1.)), B = texture2D(tT1, clamp(tu, 0., 1.));
      col = mix(vec4(A.rgb * A.a, A.a), vec4(B.rgb * B.a, B.a), uTMix) * inT;
      col.rgb *= uShade;
    } else {
      vec4 Z = texture2D(tZones, uv);
      // the whole head belongs to the first zone (chin / upper back) and CROSS-FADES while it warps: a light line
      // running down a face would cut it in two (fat forehead over a slim mouth)
      float hm = 1. - smoothstep(292., 330., ip.y);
      Z = mix(Z, vec4(1., 0., 0., 0.), hm);
      float zs = clamp(Z.x + Z.y + Z.z + Z.w, 0., 1.);
      float e = clamp(max(dot(Z, uMelt) + (1. - zs) * uAll, uAll), 0., 1.);
      // the light sweep runs down each zone: threshold per pixel from its zone's own top/bottom
      vec4 zt = clamp((vec4(ip.y) - uZy0) / (uZy1 - uZy0), 0., 1.);
      float wob = (fbm(ip * vec2(.03, .012)) - .5) * .05, tg = clamp((ip.y - 280.) / 820., 0., 1.);
      vec4 thz = .3 + .6 * zt + wob;                                       // each zone has its OWN sweep line
      float thg = .3 + .6 * tg + wob;                                      // (blending one line across mixed zones drew closed rings)
      // two flows: the skin one follows each limb; the garment one is very smooth so a hem / waistband stays ONE
      // clean line. Skin right next to a garment (morph.b) rides the garment flow too (its crease moves with the hem)
      vec3 mo = texture2D(tMorph, uv).rgb;
      vec2 fl2 = (texture2D(tFlow2, uv).rg * 255. - 128.) / 127. * 48. / vec2(${IMG_W}., ${IMG_H}.);
      vec2 fl = mix((texture2D(tFlow, uv).rg * 255. - 128.) / 127. * 48. / vec2(${IMG_W}., ${IMG_H}.), fl2, mo.b);
      vec4 cf = texture2D(tFat, clamp(uv + fl * e, 0., 1.));
      vec4 cs = texture2D(tSlim, clamp(uv - fl * (1. - e), 0., 1.));
      vec4 cf2 = texture2D(tFat, clamp(uv + fl2 * e, 0., 1.));
      vec4 cs2 = texture2D(tSlim, clamp(uv - fl2 * (1. - e), 0., 1.));
      vec2 sd = (mo.rg * 255. - 128.) * .5;                               // px @768 (+ inside)
      float st = mix(sd.x, sd.y, e);
      float aw = clamp(fwidth(st) * .75, .35, 2.);
      float aS = smoothstep(-aw, aw, st);
      float sa = texture2D(tSlim, uv).a;
      float a = e < .5 ? mix(fatS.a, aS, smoothstep(0., .1, e)) : mix(aS, sa, smoothstep(.9, 1., e));
      // the switch is a soft wave, wider on the white set (fat / slim hems never meet in a hard notch)
      float wf = smoothstep(.55, .72, min(min(cf.r, cf.g), min(cs.r, cs.g))) * (1. - smoothstep(.1, .2, max(cf.r - cf.b, cs.r - cs.b)));
      float kw = mix(.07, .16, wf);
      float kA = smoothstep(thg - kw, thg + kw, uAll);
      float k = dot(Z, smoothstep(thz - kw, thz + kw, uMelt)) + (1. - zs) * kA;
      k = max(k, kA);
      k = mix(k, smoothstep(.12, .88, e), hm);
      vec3 c = mix(cf.rgb, cs.rgb, k);
      // a garment never shows half fat / half slim: the whole bra / the whole shorts flip at one moment of their step
      vec4 gF = texture2D(tGarm, clamp(uv + fl2 * e, 0., 1.)), gS = texture2D(tGarm, clamp(uv - fl2 * (1. - e), 0., 1.));
      vec2 gm = vec2(max(gF.r, gS.g), max(gF.b, gS.a));                   // fabric in EITHER warped render
      float ga = max(gm.r, gm.g);
      // outside the garments the skin path may never show fabric (a leftover hem / band): take the garment-flow skin
      float fab = smoothstep(.30, .36, min(c.r, min(c.g, c.b))) * (1. - smoothstep(.06, .10, c.r - c.b)) * (1. - smoothstep(.11, .15, max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b))));
      c = mix(c, mix(cf2.rgb, cs2.rgb, k), fab * (1. - ga));
      float kg = (gm.r * uGarm.x + gm.g * uGarm.y) / max(gm.r + gm.g, 1e-4);   // whole-garment state (bra, shorts), eased in TIME by the JS: a held scroll never freezes half-way
      c = mix(c, mix(cf2.rgb, cs2.rgb, max(kg, kA)), ga);
      // the cold light that passes over the zone: it follows each zone's own progress (never a still outline at a soft zone edge)
      vec4 gz = exp(-pow((uMelt - thz) / .045, vec4(2.))) * step(vec4(.002), uMelt) * step(uMelt, vec4(.998));
      float gA = exp(-pow((uAll - thg) / .045, 2.)) * step(.002, uAll) * step(uAll, .998);
      float g = clamp(dot(Z, gz) + (1. - zs) * gA, 0., 1.) * (1. - step(.999, uAll)) * (1. - .85 * hm);
      float sk0 = smoothstep(.04, .12, c.r - c.b) * smoothstep(.25, .45, c.r);
      c = 1. - (1. - c) * (1. - vec3(.62, .95, .86) * 0. * uGlowK * g * sk0 * (1. - max(gm.r, gm.g)));   // faint, skin only, never on the fabric; uGlowK = scroll speed, so a held frame shows no light band
      // Venus Legacy: a soft warm wave over the slim body
      float vb = uVen * (1. - uVen) * 4.;
      float wave = exp(-pow((ip.y - mix(380., 1150., uVen)) / 70., 2.));
      float skin = smoothstep(.04, .12, c.r - c.b) * smoothstep(.25, .45, c.r);   // only on skin, never on the white set
      c = 1. - (1. - c) * (1. - vec3(1., .5, .34) * vb * wave * .3 * skin);
      float fd = length((vP - uRes * .5) / uRes.y);
      c *= 1. - uFocus * .45 * smoothstep(.16, .46, fd);
      col = vec4(c * a, a) * inImg;
    }
    // HOOK — body scanner (X-ray): the line sweeps down, each fat zone lights up as a soft heat map as it is found
    if (uScan > 0.001) {
      float sil = fatS.a * inImg;
      vec3 fat = fatS.rgb;
      float lum = dot(fat, vec3(.299, .587, .114));
      float done = smoothstep(uScanY + 4., uScanY - 24., ip.y);
      vec3 xray = mix(vec3(.03, .09, .12), vec3(.78, .95, 1.), pow(1. - lum, 1.6) * .3 + pow(lum, 1.25) * .62);
      float grid = (step(.94, fract(ip.y / 9.)) * .05 + step(.97, fract(ip.x / 9.)) * .025) * done;
      vec3 sc = mix(fat * vec3(.3, .34, .36), xray + grid, done);
      float pulse = .75 + .25 * sin(uTime * 3.2);
      vec4 Zs = texture2D(tZones, uv) * uScanZ;
      float zz = max(max(Zs.x, Zs.y), max(Zs.z, Zs.w)) * (.65 + .35 * fbm(ip * .05 + uTime * .3));
      sc = mix(sc, vec3(1., .5, .2) * (.65 + .55 * lum), zz * .75 * pulse);
      vec4 S = vec4(sc * sil, sil);
      float edge = clamp(length(vec2(dFdx(sil), dFdy(sil))) * 3., 0., 1.) * done * .7;
      S += vec4(vec3(.55, .95, 1.) * edge, edge);
      float line = exp(-abs(ip.y - uScanY) / 3.) * step(uScanY, ${IMG_H}. + 40.) * step(-30., uScanY) * (.3 + .7 * sil);
      line *= smoothstep(0., .18, u0.x) * smoothstep(1., .82, u0.x);
      S = S + vec4(vec3(.6, .95, 1.) * line, line) * (1. - S.a * .5);
      col = mix(col, clamp(S, 0., 1.), uScan);
    }
    // a soft pool of light on the floor under her feet (sits behind the body)
    float fl0 = exp(-pow((ip.x - ${CX}.) / 175., 2.) - pow((ip.y - 1322.) / 22., 2.)) * .2 * uFloor;
    col += vec4(vec3(.62, .9, .82) * fl0, fl0) * (1. - col.a);
    gl_FragColor = col;
  }`;

  function initBody() {
    if (!sec) return;
    const cv = sec.querySelector('.bfx-canvas'), steps = [...sec.querySelectorAll('.bfx-step')];
    const GLO = { antialias: true, premultipliedAlpha: true, alpha: true };
    const gl = cv.getContext('webgl2', GLO) || cv.getContext('webgl', GLO);
    const GL2 = !!(window.WebGL2RenderingContext && gl instanceof WebGL2RenderingContext);
    if (!gl) { sec.classList.add('bfx-static'); return; }
    gl.getExtension('OES_standard_derivatives');
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
    // WebGL2 (needed for mipmapped 2K renders) runs the same shaders as GLSL ES 3.00
    const es3 = (src, frag) => '#version 300 es\n' + src.replace(/#extension[^\n]*\n/, '').replace(/\battribute\b/g, 'in').replace(/\bvarying\b/g, frag ? 'in' : 'out')
      .replace(/\btexture2D\b/g, 'texture').replace(/gl_FragColor/g, 'fragOut').replace(/(precision highp float;)/, frag ? '$1\n  out vec4 fragOut;' : '$1');
    const vsrc = GL2 ? es3('precision highp float;\n' + VS, false) : VS, fsrc = GL2 ? es3(FS, true) : FS;
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vsrc)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fsrc)); gl.linkProgram(pr); gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n) => gl.getUniformLocation(pr, n);
    gl.clearColor(0, 0, 0, 0);
    const UNITS = ['tFat', 'tSlim', 'tMorph', 'tFlow', 'tZones', 'tT0', 'tT1', 'tGarm', 'tFlow2'];
    const NU = gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS);               // 9 needed; an 8-unit GPU reuses the skin flow for the garments
    UNITS.forEach((n, i) => gl.uniform1i(U(n), i < NU ? i : 3));
    // colour renders have a 2K version; the morph data (SDF / flow / zones) is smooth and stays 768
    const FILES = { ffat: 'f_fat.webp', fslim: 'f_slim.webp', fmorph: 'f_morph.webp', fflow: 'f_flow.webp', fzones: 'f_zones.webp', fgarm: 'f_garm.webp', bgarm: 'b_garm.webp', fflow2: 'f_flow2.webp', bflow2: 'b_flow2.webp',
      bfat: 'b_fat.webp', bslim: 'b_slim.webp', bmorph: 'b_morph.webp', bflow: 'b_flow.webp', bzones: 'b_zones.webp', side: 'side.webp' };
    const HI = ['ffat', 'fslim', 'bfat', 'bslim', 'side'];
    const TEX = {};
    const loQ = [];
    Object.entries(FILES).forEach(([k, f]) => {
      const tex = gl.createTexture(); TEX[k] = tex; gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((w) => gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      const im = new Image(); im.decoding = 'async';
      im.onload = () => { if (tex.hi) return; gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); TEX[k].ok = 1; bound = ''; draw(); };
      loQ.push(() => { im.src = V + 'lo/' + f + VER; });
    });
    // r26 speed: the 768 set starts on the visitor's first scroll (the section is ~20 screens down) or when it is 4 screens away;
    // the first screen keeps the whole connection and CPU, and the body is long ready before it is reached
    let loGo = false;
    const startLo = () => { if (loGo) return; loGo = true; EV.forEach((t) => removeEventListener(t, onFirst, true)); loQ.forEach((f) => f()); };
    const EV = ['scroll', 'wheel', 'touchstart', 'keydown', 'pointerdown'];
    const onFirst = () => { if (!document.body.classList.contains('is-loading')) startLo(); };
    EV.forEach((t) => addEventListener(t, onFirst, { capture: true, passive: true }));
    new IntersectionObserver((e) => { if (e[0].isIntersecting) startLo(); }, { rootMargin: '400% 0px' }).observe(sec);
    if (scrollY > innerHeight) startLo();
    // sharp 2K renders (1536x2752, same geometry) swap in lazily when the section is near; mipmapped (WebGL2) so the
    // zoomed-out figure never shimmers. WebGL1 devices keep the 768 set.
    let hiAsked = false;
    const loadHi = () => {
      if (hiAsked || !GL2 || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 4096 || /[?&]bfxlo\b/.test(location.search)) return; hiAsked = true;
      const an = gl.getExtension('EXT_texture_filter_anisotropic');
      HI.forEach((k) => {
        const im = new Image(); im.decoding = 'async';
        im.onload = () => {
          const tex = TEX[k]; gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
          tex.ok = 1; tex.hi = 1; bound = ''; draw();
        };
        im.src = V + 'hi/' + FILES[k] + VER;
      });
    };
    new IntersectionObserver((e) => { if (e[0].isIntersecting) loadHi(); }, { rootMargin: '150% 0px' }).observe(sec);
    let bound = '';
    const bind = (set) => {                                              // which textures sit in units 0–6
      set = set.slice(0, NU); const key = set.join(); if (key === bound) return; bound = key;
      set.forEach((k, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, TEX[k]); });
    };
    const FRONT = ['ffat', 'fslim', 'fmorph', 'fflow', 'fzones'], BACK = ['bfat', 'bslim', 'bmorph', 'bflow', 'bzones'];
    let P = 0, W = 0, H = 0, CW = 0, CH = 0, s0 = 1, visible = false, hk = 0;
    const TL = 0.15, PEND = 0.97, stories = sec.querySelector('.bfx-stories');
    const stHead = stories && stories.querySelector('.bfx-st-head'), stCards = stories ? [...stories.querySelectorAll('.bfx-st')] : [], stVids = stCards.map((c) => c.querySelector('video'));
    let outK = 0;
    const HK = 0.2, P0 = 0.045, hookEl = sec.querySelector('.bfx-hook'), scanBg = sec.querySelector('.bfx-scanbg');
    const tagBox = sec.querySelector('.bfx-tags'), tags = [...sec.querySelectorAll('.bfx-tag')];
    // leader lines live in one SVG over the body
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'bfx-lines'); svg.setAttribute('aria-hidden', 'true');
    tagBox.prepend(svg);
    const LN = tags.map(() => { const g = document.createElementNS(NS, 'g'), p = document.createElementNS(NS, 'path'), c = document.createElementNS(NS, 'circle'), c2 = document.createElementNS(NS, 'circle');
      c.setAttribute('r', '3.2'); c2.setAttribute('r', '9'); c2.setAttribute('class', 'halo'); g.append(p, c2, c); svg.appendChild(g); return { g, p, c, c2 }; });
    let TW = tags.map(() => 0);

    function size() {
      const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      CW = r.width; CH = r.height;
      W = Math.round(CW * dpr); H = Math.round(CH * dpr); cv.width = W; cv.height = H; gl.viewport(0, 0, W, H);
      s0 = Math.min(H * 0.9 / IMG_H, W * 0.92 / IMG_W);
      svg.setAttribute('viewBox', `0 0 ${CW} ${CH}`); svg.setAttribute('width', CW); svg.setAttribute('height', CH);
      TW = tags.map((t) => t.offsetWidth);
      draw();
    }
    const toScreen = (x, y, c) => [((x - c[0]) * s0 * c[2]) / (W / CW) + CW / 2, ((y - c[1]) * s0 * c[2]) / (H / CH) + CH / 2];
    function placeTags(c, scanO, zf, p, view) {
      tags.forEach((el, i) => {
        const d = TAGS[i]; if (!d) return;
        let o;
        if (d.scan !== undefined) o = zf[d.scan] * scanO;
        else { const [a, b, e, f] = d.win; o = Math.min(ramp(p, a, b), 1 - ramp(p, e, f)) * (view === (i >= 4 && i < 6 ? 'back' : 'front') ? 1 : 0); }
        o = clamp01(o);
        const L = LN[i];
        if (o < 0.01) { el.style.opacity = '0'; L.g.style.opacity = '0'; return; }
        const [sx, sy] = toScreen(d.ax, d.ay, c);
        const [colx, ly] = toScreen(COL[d.side], d.ly, c);
        const w = TW[i] || 90, pad = 8;
        let lx = d.side === 'r' ? colx : colx - w;
        lx = Math.max(pad, Math.min(CW - w - pad, lx));
        const ty = Math.max(18, Math.min(CH - 18, ly));
        const ex = d.side === 'r' ? lx : lx + w;                             // line meets the label's inner edge
        el.style.opacity = o.toFixed(3);
        el.style.transform = `translate(${lx.toFixed(1)}px, ${ty.toFixed(1)}px) translate(0, -50%) scale(${(0.92 + 0.08 * o).toFixed(3)})`;
        const mx = sx + (ex - sx) * 0.55;
        L.p.setAttribute('d', `M${sx.toFixed(1)} ${sy.toFixed(1)} L${mx.toFixed(1)} ${ty.toFixed(1)} L${ex.toFixed(1)} ${ty.toFixed(1)}`);
        L.c.setAttribute('cx', sx.toFixed(1)); L.c.setAttribute('cy', sy.toFixed(1)); L.c2.setAttribute('cx', sx.toFixed(1)); L.c2.setAttribute('cy', sy.toFixed(1));
        L.g.style.opacity = o.toFixed(3);
      });
    }
    function turnAt(p) {
      for (const t of TURNS) if (p > t.a && p < t.b) return { t: ramp(p, t.a, t.b), to: t.view };
      return null;
    }
    const viewAt = (p) => (p >= TURNS[0].a + (TURNS[0].b - TURNS[0].a) / 2 && p < TURNS[1].a + (TURNS[1].b - TURNS[1].a) / 2 ? 'back' : 'front');
    // each garment flips WHOLE once the scroll passes its point in its step; the flip itself is a 0.26 s fade in time, so a
    // held scroll is always on one garment, never on a half-faded double hem (both views are tracked every frame)
    const GS = { f: [0, 0], b: [0, 0], t: -1, lp: -1, gk: 0 };
    function garmStep(p, t) {
      const dt = GS.t < 0 ? 1e3 : Math.min(0.1, Math.max(0, (t - GS.t) / 1000)); GS.t = t;
      const o = {};
      const tg = { f: [ramp(p, ...T.arms) >= GT.f[0], ramp(p, ...T.belly) >= GT.f[1]], b: [ramp(p, ...T.bup) >= GT.b[0], ramp(p, ...T.bbut) >= GT.b[1]] };
      if (p > TURNS[1].a) tg.f = [true, true];
      const sp = GS.lp < 0 || dt <= 0 ? 0 : Math.abs(p - GS.lp) / dt; GS.lp = p;   // the sweep light only shows while the page moves
      GS.gk += (Math.min(1, sp / 0.03) - GS.gk) * Math.min(1, dt * (sp > 0 ? 8 : 5)); o.glow = GS.gk;
      for (const v of ['f', 'b']) o[v] = GS[v].map((g, i) => { g = tg[v][i] ? 1 : 0; GS[v][i] = g; return g; /* r21: the garment flips in ONE frame — the old 0.26 s fade was caught mid-way while scrolling (see-through fat hem under the slim shorts) */ });
      return o;
    }
    function draw(t = performance.now()) {
      if (!W) return;
      const p = P, c = camAt(p);
      const sk = ramp(hk, 0.04, 0.62), y = -40 + sk * (IMG_H + 120);
      const off = ease(ramp(hk, 0.82, 1)), scan = 1 - off;
      gl.uniform1f(U('uScan'), scan); gl.uniform1f(U('uScanY'), y);
      const zf = SCAN_Y.map((zy) => clamp01((y - zy) / 90));
      gl.uniform4f(U('uScanZ'), zf[0], zf[1], zf[2], zf[3]);
      if (scanBg) scanBg.style.opacity = scan.toFixed(3);
      if (hookEl) { hookEl.classList.toggle('scanned', sk >= 0.98); hookEl.classList.toggle('scanning', sk > 0.02); }
      const tn = turnAt(p), view = viewAt(p);
      if (tn) {
        const sideOk = TEX.side.ok;                                          // slim front → slim side → fat back / slim back → slim side → slim front
        const F = tn.to === 'back' ? (sideOk ? ['fslim', 'side', 'bfat'] : ['fslim', 'bfat']) : (sideOk ? ['bslim', 'side', 'fslim'] : ['bslim', 'fslim']);
        const seg = tn.t * (F.length - 1), i = Math.min(F.length - 2, Math.floor(seg)), lt = seg - i;
        bind(FRONT.concat([F[i], F[i + 1]], ['fgarm', 'fflow2']));
        const amp = F.length > 2 ? 0.16 : 0.42;
        gl.uniform1f(U('uTurn'), 1); gl.uniform1f(U('uTMix'), ease(ramp(lt, 0.3, 0.7)));
        gl.uniform1f(U('uSx'), 1 - amp * Math.sin(Math.PI * tn.t)); gl.uniform1f(U('uShade'), 1 - 0.22 * Math.sin(Math.PI * tn.t));
      } else {
        bind(view === 'back' ? BACK.concat(['bfat', 'bfat', 'bgarm', 'bflow2']) : FRONT.concat(['fslim', 'fslim', 'fgarm', 'fflow2']));
        gl.uniform1f(U('uTurn'), 0);
      }
      gl.uniform2f(U('uRes'), W, H); gl.uniform3f(U('uCam'), c[0], c[1], s0 * c[2]);
      const gk = garmStep(p, t); gl.uniform1f(U('uGlowK'), gk.glow);
      if (view === 'back') {
        gl.uniform4f(U('uMelt'), ramp(p, ...T.bup), ramp(p, ...T.bbut), ramp(p, ...T.bup), 0);   // back: upper back (+ arms with it), buttocks+hips
        gl.uniform4f(U('uGarm'), gk.b[0], gk.b[1], 0, 0);   // bra with the upper back, shorts with the buttocks
        gl.uniform4f(U('uZy0'), ZY.b[0][0], ZY.b[1][0], ZY.b[2][0], ZY.b[3][0]); gl.uniform4f(U('uZy1'), ZY.b[0][1], ZY.b[1][1], ZY.b[2][1], ZY.b[3][1]);
        gl.uniform1f(U('uAll'), ease(ramp(p, ...T.ball))); gl.uniform1f(U('uVen'), 0);
      } else {
        const after = p > TURNS[1].a;                                        // back from the turn: every zone already melted
        gl.uniform4f(U('uMelt'), ramp(p, ...T.chin), ramp(p, ...T.arms), ramp(p, ...T.belly), ramp(p, ...T.thighs));
        gl.uniform4f(U('uGarm'), gk.f[0], gk.f[1], 0, 0);   // bra with the arms, shorts with belly+flanks
        gl.uniform4f(U('uZy0'), ZY.f[0][0], ZY.f[1][0], ZY.f[2][0], ZY.f[3][0]); gl.uniform4f(U('uZy1'), ZY.f[0][1], ZY.f[1][1], ZY.f[2][1], ZY.f[3][1]);
        gl.uniform1f(U('uAll'), after ? 1 : ease(ramp(p, 0.522, 0.552))); gl.uniform1f(U('uVen'), ramp(p, ...T.ven));   // once the thighs are done the whole figure is one render (no seam left anywhere)
      }
      gl.uniform1f(U('uFocus'), Math.min(ramp(p, 0.845, 0.86), 1 - ramp(p, 0.905, 0.92)));
      gl.uniform1f(U('uFloor'), 1 - scan);
      gl.uniform1f(U('uTime'), t / 1000);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      placeTags(c, scan, zf, p, view);
    }
    function setAll(q) {
      hk = clamp01(q / HK);
      if (hookEl) {
        const o = 1 - ease(ramp(hk, 0.84, 0.98));
        hookEl.style.opacity = o.toFixed(3); hookEl.style.visibility = o > 0.01 ? 'visible' : 'hidden';
        hookEl.style.transform = `translateY(${(-(1 - o) * 30).toFixed(1)}px)`;
      }
      // TAIL: three glass cards play real sessions, then the body fades and the next scene shows behind it
      const tl = ramp(q, 1 - TL, 1);
      outK = ease(ramp(tl, 0.8, 1));
      const dimK = ease(ramp(tl, 0, 0.18));
      if (stories) {
        const off = 0 /* r20e: the session cards stay and scroll away with the section */, tIn = ease(ramp(tl, 0, 0.16));
        stories.style.visibility = tl > 0 && off < 1 ? 'visible' : 'hidden';
        stHead.style.opacity = (tIn * (1 - off)).toFixed(3); stHead.style.transform = `translateY(${((1 - tIn) * 24 - off * 24).toFixed(1)}px)`;
        stCards.forEach((el, i) => {
          const k = ease(ramp(tl, 0.03 + i * 0.05, 0.2 + i * 0.05)), o = k * (1 - off);
          el.style.opacity = o.toFixed(3);
          el.style.transform = `perspective(1100px) translateY(${((1 - k) * 70 - off * 40).toFixed(1)}px) rotateY(${((1 - k) * (1 - i) * 28).toFixed(2)}deg) rotateX(${((1 - k) * 12).toFixed(2)}deg) scale(${(0.88 + 0.12 * k - off * 0.06).toFixed(4)})`;
        });
        const play = tl > 0 && off < 1;
        stVids.forEach((v) => {
          if (play) { if (!v.src && v.dataset.src) v.src = v.dataset.src; if (v.paused) { v.muted = true; v.play().catch(() => {}); } }
          else if (!v.paused) v.pause();
        });
      }
      cv.style.opacity = ((1 - 0.9 * dimK * (1 - outK)) * (1 - outK)).toFixed(3);
      tagBox.style.opacity = (1 - dimK).toFixed(3);
      setP(q <= HK ? P0 : P0 + Math.min(1, (q - HK) / (1 - HK - TL)) * (PEND - P0));
    }
    function setP(p) {
      P = p;
      steps.forEach((el, i) => {
        const [a, b] = STEPS[i] || [2, 3], fade = 0.012;
        const o = Math.min(ramp(p, a, a + fade), 1 - ramp(p, b - fade, b));
        el.style.opacity = o.toFixed(3); el.style.visibility = o > 0.01 ? 'visible' : 'hidden';
        el.style.transform = `translateY(${((1 - o) * (p < a + fade ? 18 : -18)).toFixed(1)}px)`;
      });
      const bar = sec.querySelector('.bfx-progress i'); if (bar) bar.style.transform = `scaleX(${p.toFixed(4)})`;
      const dk = sec.querySelector('.bfx-dark'), sky = sec.querySelector('.bfx-sky');
      if (dk) dk.style.opacity = '0';
      if (sky) sky.style.opacity = '0';
      sec.style.setProperty('--out', outK.toFixed(3));
      cv.style.transform = outK > 0 ? `scale(${(1 - outK * 0.12).toFixed(4)})` : '';
      draw();
    }
    const loop = (t) => { if (visible) { draw(t); requestAnimationFrame(loop); } };
    new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) requestAnimationFrame(loop); }).observe(sec);
    addEventListener('resize', () => setTimeout(size, 120)); size();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { TW = tags.map((t) => t.offsetWidth); draw(); });
    ScrollTrigger.create({ trigger: sec, start: 'top top', end: () => '+=' + Math.round(innerHeight * (isMobile() ? 13 : 15)), pin: true, scrub: true, onUpdate: (s) => setAll(s.progress), invalidateOnRefresh: true });
    setAll(0);
    const spacer = () => (sec.parentElement.classList.contains('pin-spacer') ? sec.parentElement : sec);
    window.__bfxTail = () => outK > 0.01 && spacer().getBoundingClientRect().bottom > 0;
    window.__bfx = { setP, setAll, get p() { return P; } };
  }

  /* ------------------------------------------------------------------ 2) before / after */
  function initBA() {
    const ba = document.getElementById('ba'); if (!ba) return;
    const cards = [...ba.querySelectorAll('.ba-card')], n = cards.length;
    function setB(p) {
      cards.forEach((c, i) => {
        const a = i / n, b = (i + 1) / n, local = ramp(p, a, b);
        const wipe = ease(ramp(local, 0.12, 0.78));
        const inT = i === 0 ? 1 : ease(ramp(local, 0, 0.12)), outT = i === n - 1 ? 0 : ease(ramp(local, 0.88, 1));
        const on = p >= a - 0.001 && (p < b || i === n - 1);
        c.style.visibility = on || outT > 0 ? 'visible' : 'hidden';
        c.style.opacity = (on ? 1 : 0).toString();
        c.style.transform = `translateY(${((1 - inT) * 60 - outT * 40).toFixed(1)}px) scale(${(0.94 + 0.06 * inT - 0.04 * outT).toFixed(3)})`;
        c.style.setProperty('--w', (wipe * 100).toFixed(2) + '%');
        c.style.setProperty('--ao', clamp01(wipe / 0.18).toFixed(3)); c.style.setProperty('--bo', (1 - ramp(wipe, 0.82, 1)).toFixed(3));
      });
      const dots = [...ba.querySelectorAll('.ba-dots i')]; const cur = Math.min(n - 1, Math.floor(p * n)); dots.forEach((d, i) => d.classList.toggle('on', i === cur));
    }
    /* 12-05 owner: when the results (videos) follow, the scene shrinks, the cream fades away and the two video rows slide in from left + right */
    const res = document.getElementById('results'), nx = ba.nextElementSibling;
    const toRes = !!(res && nx && (nx === res || nx.contains(res))), N = n * 0.9, OUT = toRes ? 1 : 0;
    ScrollTrigger.create({ refreshPriority: 10 /* r20h: #ba now sits ABOVE #bodyfx in the page → measure it first */, trigger: ba, start: 'top top', end: () => '+=' + Math.round(innerHeight * (N + OUT)), pin: true, scrub: true, onUpdate: (s) => setB(Math.min(1, s.progress * (N + OUT) / N)), invalidateOnRefresh: true });
    ScrollTrigger.sort();
    setB(0);
    if (toRes) initBA2Res(ba, res);
  }
  function initBA2Res(ba, res) {
    document.documentElement.classList.add('ba2res');
    const box = () => (res.parentElement && res.parentElement.classList.contains('pin-spacer') ? res.parentElement : res);
    const inner = ba.querySelector('.ba-inner'), rin = res.querySelector('.results-inner'), rows = [...res.querySelectorAll('.marquee')];
    const setM = () => document.documentElement.style.setProperty('--ovl', innerHeight + 'px');   // ui12.css pulls the results up by one screen (beats GSAP's inline spacer margin)   // results overlap the last screen of the pinned scene
    setM(); ScrollTrigger.addEventListener('refreshInit', setM);
    const apply = (k) => {
      const e = ease(k), mid = k > 0 && k < 1;
      inner.style.scale = (1 - 0.42 * e).toFixed(4);
      inner.style.opacity = (1 - ramp(k, 0.3, 0.92)).toFixed(3);
      ba.style.setProperty('--fade', e.toFixed(3));
      ba.style.opacity = (1 - ramp(k, 0.82, 1)).toFixed(3);
      rows.forEach((r, i) => { r.style.translate = k >= 1 ? '' : ((i % 2 ? -1 : 1) * (1 - e) * 115).toFixed(2) + 'vw 0'; });
      const t = box().getBoundingClientRect().top;
      rin.style.translate = mid && t > 0 ? '0 ' + (-t).toFixed(1) + 'px' : '';   // the videos ride at the screen top while the section rises under the scene
    };
    ScrollTrigger.create({ trigger: box(), start: 'top bottom', end: 'top top', scrub: true, onUpdate: (s) => apply(s.progress), onRefresh: (s) => apply(s.progress), invalidateOnRefresh: true });
    apply(0);
    requestAnimationFrame(() => ScrollTrigger.refresh());   // the results pin is measured again with the overlap
  }

  // these pins sit between the story/dive/products pins that main.js created first: sort by page position, then measure again
  // refresh order = page order (GSAP refreshes higher refreshPriority first and re-sorts on every refresh)
  const domSort = () => {
    const all = ScrollTrigger.getAll(), secs = [...document.querySelectorAll('main > section')];
    all.forEach((t) => {
      const el = t.trigger || t.pin; const i = secs.findIndex((s) => s === el || (el && s.contains(el)));
      const base = 1000 - (i < 0 ? 999 : i) * 10;
      t.vars.refreshPriority = base + (t.pin ? 1 : 0);                                     // a section's pin before its inner triggers
    });
    ScrollTrigger.sort();
  };
  // header colours follow the page: light sections (products, before/after) → dark logo; the reviews and below are dark again
  const headerTone = () => ScrollTrigger.create({ trigger: '#results', start: 'top 70px', onEnter: () => document.body.classList.remove('on-light'), onLeaveBack: () => document.body.classList.add('on-light') });

  /* ------------------------------------------------------------------ 3) 3D camera moves at every section boundary
     While the next section scrolls in, it swings up from a tilted plane (camera dolly) and the one above tips away.
     Pinned sections move through their pin-spacer, and only while they are not pinned (transform cleared at the ends). */
  function init3D() {
    const secs = [...document.querySelectorAll('main section')].filter((x) => !x.parentElement.closest('section'));
    const box = (el) => (el.parentElement && el.parentElement.classList.contains('pin-spacer') ? el.parentElement : el);
    // V12: same dark green on both sides of the body scene → no tilt / dim line at its edges
    const CFG = { 'how>bodyfx': { rot: 0, push: 0.03, dim: 0 }, 'bodyfx>story': { rot: 0, push: 0.03, dim: 0 }, 'bodyfx>journey': { rot: 0, push: 0, dim: 0 }, 'journey>story': { rot: 0, push: 0, dim: 0 }, 'story>dive': { rot: 0, push: 0.05, dim: 0.3, water: true }, 'dive>products': { rot: 0, push: 0.07, dim: 0.45 } };
    const set = (el, tf, origin, f) => { el.style.transform = tf; el.style.transformOrigin = origin; el.style.filter = f || ''; };
    for (let i = 1; i < secs.length; i++) {
      const a = secs[i - 1], b = secs[i], c = CFG[a.id + '>' + b.id] || { rot: 18, push: 0.09, dim: 0.45 };
      const wv = c.water ? waterEdge(() => box(b)) : null;
      const apply = (k) => {
        if (wv) wv(k);
        const A = box(a), B = box(b), inA = 1 - k, e = inA * inA * (3 - 2 * inA);
        // incoming: a tilted plane hinged on its top edge swings up to face the camera (top edge stays full width, no gaps)
        if (c.seam) { const q = Math.min(1, Math.max(0, (k - 0.8) / 0.2)); b.style.setProperty('--seam', (1 - q * q * (3 - 2 * q)).toFixed(3)); a.style.setProperty('--seam', Math.min(1, k / 0.15).toFixed(3)); }
        if (c.rot && e > 0.002 && e < 0.998) set(B, `translateY(-3px) perspective(1300px) rotateX(${(e * c.rot).toFixed(2)}deg)`, '50% 0%');   // 3px overlap: no hairline of page colour between the two
        else set(B, '', '');
        // outgoing: the camera pushes through it, so it grows and dims (grows from its bottom edge, so it never uncovers the page)
        if (k > 0.002 && k < 0.998) set(A, `scale(${(1 + k * c.push).toFixed(4)})`, '50% 100%', c.dim ? `brightness(${(1 - k * c.dim).toFixed(3)})` : '');
        else set(A, '', '');
      };
      ScrollTrigger.create({ trigger: b, start: 'top bottom', end: 'top top', onUpdate: (s) => apply(s.progress), onLeave: () => apply(1), onLeaveBack: () => apply(0) });
    }
  }

  /* the sea's top edge while it scrolls in: a live wavy water surface (foam line + sunlit band) instead of a straight cut */
  function waterEdge(getBox) {
    const H = 240, MID = 120, INK = [2, 20, 17];
    const cv = document.createElement('canvas'); cv.className = 'water-edge'; cv.setAttribute('aria-hidden', 'true');
    const g = cv.getContext('2d'); let on = false, W = 0, dpr = 1, raf = 0;
    const fit = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; };
    const waveY = (x, t) => MID + 26 + 15 * Math.sin(x * 0.0058 + t * 1.25) + 8 * Math.sin(x * 0.0163 - t * 2.05 + 1.3) + 3.6 * Math.sin(x * 0.043 + t * 3.4 + 0.4) + 1.6 * Math.sin(x * 0.097 - t * 4.6);
    function draw(now) {
      if (!on) return;
      const t = now / 1000; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      const pts = []; for (let x = -10; x <= W + 10; x += 6) pts.push([x, waveY(x, t)]);
      // above the surface: the dark of the story (covers the straight edge of the section)
      const top = g.createLinearGradient(0, 0, 0, MID + 60); top.addColorStop(0, `rgba(${INK},0)`); top.addColorStop(0.35, `rgb(${INK})`); top.addColorStop(1, `rgb(${INK})`);
      g.beginPath(); g.moveTo(-10, 0); pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(W + 10, 0); g.closePath(); g.fillStyle = top; g.fill();
      // just under the surface: a sunlit band of water
      g.save(); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineTo(W + 10, H); g.lineTo(-10, H); g.closePath(); g.clip();
      const band = g.createLinearGradient(0, MID + 10, 0, MID + 90); band.addColorStop(0, 'rgba(190,240,240,.38)'); band.addColorStop(1, 'rgba(190,240,240,0)');
      g.fillStyle = band; g.fillRect(0, MID - 10, W, 110); g.restore();
      // the surface line: foam + glints
      g.lineJoin = 'round';
      g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.strokeStyle = 'rgba(225,250,248,.35)'; g.lineWidth = 7; g.filter = 'blur(3px)'; g.stroke(); g.filter = 'none';
      g.strokeStyle = 'rgba(245,255,255,.85)'; g.lineWidth = 1.6; g.stroke();
      for (let x = 0; x < W; x += 23) { const y = waveY(x, t), s = Math.sin(x * 0.31 + t * 2.7); if (s > 0.82) { g.fillStyle = `rgba(255,255,255,${((s - 0.82) * 4).toFixed(2)})`; g.beginPath(); g.ellipse(x, y + 1, 5, 1.4, 0, 0, Math.PI * 2); g.fill(); } }
      raf = requestAnimationFrame(draw);
    }
    addEventListener('resize', () => { if (on) fit(); });
    return (k) => {
      const want = k > 0.002 && k < 0.995;
      const bx = getBox();
      if (want && cv.parentElement !== bx) { if (getComputedStyle(bx).position === 'static') bx.style.position = 'relative'; bx.appendChild(cv); }
      if (want && !on) { on = true; fit(); raf = requestAnimationFrame(draw); }
      if (!want && on) { on = false; cancelAnimationFrame(raf); g.clearRect(0, 0, cv.width, cv.height); }
      cv.style.visibility = want ? 'visible' : 'hidden';
    };
  }

  /* London build: the "someone just booked" notes are removed (no invented bookings or names). */
  function initReviews() {
    const cards = document.querySelectorAll('#reviews .rv-card'); if (!cards.length) return;
    gsap.from(cards, { opacity: 0, y: 40, scale: 0.97, stagger: 0.09, duration: 0.8, ease: 'power2.out', scrollTrigger: { trigger: '#reviews .rv-grid', start: 'top 82%' } });
    gsap.from('#reviews .rv-head > *', { opacity: 0, y: 24, stagger: 0.08, duration: 0.7, ease: 'power2.out', scrollTrigger: { trigger: '#reviews', start: 'top 75%' } });
  }
  ready(() => { try { ScrollTrigger.clearScrollMemory('manual'); } catch (e) {} if (!location.hash) { window.scrollTo(0, 0); window.__rb && __rb.lenis && __rb.lenis.scrollTo(0, { immediate: true, force: true }); }
    initBody(); initBA(); initReviews(); init3D(); headerTone(); /* r20: bookings toasts + visitor counter moved to live20.js */ domSort(); ScrollTrigger.refresh(); setTimeout(() => { domSort(); ScrollTrigger.refresh(); }, 1200); });
})();
