// Rebody 3D landing — prototype. One WebGL canvas, scroll-scrubbed story.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const { gsap, ScrollTrigger, Lenis, Flip } = window;
gsap.registerPlugin(ScrollTrigger, Flip);

const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EN = document.documentElement.lang === 'en', L = (ar, en) => (EN ? en : ar);   // r21 EN pages (en/*.html): the 3D labels in English
const mqMobile = matchMedia('(max-width: 820px)');
let isMobile = mqMobile.matches;
// the Veo review tag is for the team only: hidden unless ?review=1
if (params.has('clean') || params.get('review') !== '1') document.body.classList.add('clean');

/* ------------------------------------------------------------------ helpers */
// viewport width without the (RTL, left-side) scrollbar
const VW = () => document.documentElement.clientWidth || window.innerWidth;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (t) => t * t * (3 - 2 * t);
const ramp = (u, a, b) => smooth(clamp01((u - a) / (b - a)));
const win = (u, a, b, c, d) => ramp(u, a, b) * (1 - ramp(u, c, d));
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (cur, target, k, dt) => lerp(cur, target, 1 - Math.exp(-k * dt));

/* ------------------------------------------------------------------ story timing (units) */
const UNITS = 22;
const T = {
  heroOut: [0.6, 0.98], light: [0.05, 1.1], cloth: [1.0, 2.3], clothOut: [2.45, 2.65],
  cTitle: [2.65, 2.95, 3.3, 3.6], // V6: after the heap has gone (it lies where the title sits)
  turn: [2.42, 2.56, 2.74, 3.5], wipe: [2.56, 2.74], swap: [3.42, 3.55, 3.55, 3.75], seqC: [3.6, 4.7, 5.4, 5.9], swapC2: [5.8, 5.92, 5.92, 6.05], cLabels: [4.55, 4.9, 5.3, 5.45], cExplodeUI: [3.65, 4.0, 5.3, 5.6], // V7 turn/wipe: glow in → light-line wipe photo→turntable → spin starts at the end of the wipe
  cardC: [6.85, 7.35, 10.0, 10.5],
  heroC: [6.0, 6.9, 10.0, 10.6], specsC: [7.0, 7.4, 9.8, 10.2], specsCStart: 7.3, specsCStep: 0.3,
  zones: [10.4, 10.9, 12.6, 13.0], zoneLabels: [10.9, 11.4, 12.6, 13.0], body: [10.1, 11.0],
  tunnel: [12.9, 13.7, 14.2, 15.0], ring: [14.2, 15.0, 15.6, 16.3], transitUI: [13.3, 13.7, 14.6, 15.0], warm: [13.5, 14.5],
  venus: [15.3, 16.0, 21.6, 22.0], vTitle: [15.8, 16.2, 16.6, 17.0],
  swapV1: [16.5, 16.62, 16.62, 16.75], seqV: [16.62, 17.3, 17.85, 18.15], swapV2: [18.05, 18.17, 18.17, 18.3], vLabels: [17.15, 17.45, 17.75, 17.9], vExplodeUI: [16.75, 17.1, 17.75, 18.05],
  heroV: [18.3, 19.0, 21.5, 22.0], cardV1: [19.25, 19.7, 20.45, 20.7], cardV2: [20.7, 21.1, 21.6, 22.0], specsV: [18.9, 19.3, 21.4, 21.9], specsVStart: 19.1, specsVStep: 0.27,
  envA: [-1, 0, 6.4, 7.0], envB: [15.2, 15.8, 18.2, 18.8],
};

/* camera keyframes: u, position, look target, view shift (fraction of viewport; + moves content left / up).
   Built after the devices load, because the handle close-ups aim at the real handle in the photo. */
let CAM_D = [], CAM_M = [];
/* phone: content goes up/down to leave room for the text, never beside it */
function mShift(u) {
  if (u < 2.4) return -0.13;          // hero text on top → device lower
  if (u < 3.4) return 0.15;           // CRISTAL title at the bottom
  if (u < 6.0) return 0.12;           // exploded: labels at the bottom
  if (u < 10.4) return 0.2;           // handle close-up on top, specs at the bottom (r20x: a bit lower, owner 8 Dec)
  if (u < 13.0) return 0.13;          // zones
  if (u < 15.6) return 0.0;
  if (u < 16.6) return 0.15;
  if (u < 18.3) return 0.12;
  return 0.2;
}
function buildCams() {
  const at = (v, dx = 0, dy = 0, dz = 0) => [v.x + dx, v.y + dy, v.z + dz];
  const keys = (mobile) => {
    const hc = cristal.heroAt(mobile), hv = venus.heroAt(mobile);
    // the photo's head is ~66 px tall: stop at ~3.5x so it stays sharp (needs a clinic photo to go closer)
    const dC = cristal.hero.h / ((mobile ? 0.2 : 0.27) * 0.6306), dV = venus.heroFocusH / ((mobile ? 0.5 : 0.7) * 0.6306);
    return [
      // V6: s 0.16 (was 0.13) keeps the draped sheet's floor hem clear of the hero title
      { u: 0.0, p: [0, 0.7, 11.8], l: [0, 0.3, 0], s: [0.16, 0] },
      { u: 1.0, p: [0, 0.5, 10.4], l: [0, 0.25, 0], s: [0.16, 0] },
      { u: 2.5, p: [0.3, 0.25, 8.6], l: [0, 0.2, 0], s: [0.19, 0] },
      { u: 3.3, p: [0, 0.2, 8.8], l: [0, 0.2, 0], s: [0.19, 0] },
      { u: 3.9, p: [0, 0.2, 9.0], l: [0, 0.2, 0], s: [0.0, 0] },
      { u: 5.9, p: [0, 0.25, 8.4], l: [0, 0.2, 0], s: [0.0, 0] },
      // glide to the real pink-ring head on the rail, then a slow push-in
      { u: 6.9, p: at(hc, 0.1, 0.03, dC), l: at(hc), s: [0.2, 0] },
      { u: 10.0, p: at(hc, -0.06, 0.02, dC * 0.86), l: at(hc), s: [0.2, 0] },
      { u: 10.8, p: [0, 0.2, 9.4], l: [0, 0.1, 0], s: [0.06, 0] },
      { u: 12.8, p: [-0.4, 0.1, 9.0], l: [0, 0.1, 0], s: [0.06, 0] },
      { u: 14.0, p: [0, 0, 5.8], l: [0, 0, 0], s: [0, 0] },
      { u: 15.2, p: [0, 0.1, 9.0], l: [0, 0.1, 0], s: [0.0, 0] },
      { u: 16.3, p: [0, 0.2, 8.8], l: [0, 0.2, 0], s: [0.19, 0] },
      { u: 16.7, p: [0.6, 0.3, 8.7], l: [0, 0.25, 0], s: [0.1, 0] },
      { u: 17.0, p: [0, 0.3, 8.7], l: [0, 0.25, 0], s: [0.0, 0] },
      { u: 18.2, p: [0, 0.3, 8.3], l: [0, 0.25, 0], s: [0.0, 0] },
      // move right towards the real side handpiece (approved), then keep zooming on the same handpiece
      { u: 18.8, p: at(hv, 0.05, 0.12, 2.6), l: at(hv), s: [0.1, 0] },
      { u: 19.4, p: at(hv, 0.06, 0.03, dV), l: at(hv), s: [0.22, 0] },
      { u: 22.0, p: at(hv, -0.08, 0.04, dV * 0.8), l: at(hv), s: [0.22, 0] },
    ];
  };
  CAM_D = keys(false);
  CAM_M = keys(true).filter((k) => k.u !== 2.5).map((k) => ({ ...k, s: [0, mShift(k.u)] }));
  // V6 phone: the sheet flies up and lands as a heap to the RIGHT of the device (≈2.5 device widths in all), so the
  // camera pulls back into a wide shot that holds device + sheet + heap, then returns once the heap has faded.
  CAM_M.push(
    { u: 1.75, p: [2.1, 2.3, 16.2], l: [2.1, 2.0, 0], s: [0, 0] },
    { u: 2.3, p: [2.15, 1.9, 16.4], l: [2.15, 1.6, 0], s: [0, 0] },
    { u: 2.45, p: [2.15, 1.9, 16.4], l: [2.15, 1.6, 0], s: [0, 0] },
    { u: 2.75, p: [0.3, 0.25, 8.6], l: [0, 0.2, 0], s: [0, mShift(2.75)] },
  );
  CAM_M.sort((a, b) => a.u - b.u);
}
function camAt(u, keys) {
  let i = 0;
  while (i < keys.length - 2 && u > keys[i + 1].u) i++;
  const a = keys[i], b = keys[i + 1];
  const t = smooth(clamp01((u - a.u) / (b.u - a.u)));
  const mix3 = (x, y) => x.map((v, j) => lerp(v, y[j], t));
  return { p: mix3(a.p, b.p), l: mix3(a.l, b.l), s: mix3(a.s, b.s) };
}

/* ------------------------------------------------------------------ renderer */
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, powerPreference: 'high-performance' });
const maxPR = isMobile ? 1.25 : 1.5;
renderer.setPixelRatio(Math.min(devicePixelRatio, maxPR));
renderer.setSize(VW(), innerHeight);
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const INK = new THREE.Color('#021411');
scene.background = INK.clone();
const camera = new THREE.PerspectiveCamera(35, VW() / innerHeight, 0.1, 80);
camera.position.set(0, 0.7, 11.8);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(VW(), innerHeight), 0.55, 0.5, 0.95);
bloom.enabled = !isMobile && !reduced;
composer.addPass(bloom);
composer.addPass(new OutputPass());

const MINT = new THREE.Color('#7FE8CF');
const CORAL = new THREE.Color('#F7774F');

/* ------------------------------------------------------------------ loading */
const manager = new THREE.LoadingManager();
const loader = new THREE.TextureLoader(manager);
let loaded = false;
manager.onLoad = () => { loaded = true; document.body.classList.remove('is-loading'); ScrollTrigger.refresh(); };
setTimeout(() => document.body.classList.remove('is-loading'), 6000);
const tex = (url) => { const t = loader.load(url); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

/* ------------------------------------------------------------------ garage (ref 1) */
const garage = new THREE.Group();
scene.add(garage);
const NOISE = /* glsl */`
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y); }
  float fbm(vec2 p){ float v = 0.0, a = 0.5; for(int i=0;i<4;i++){ v += a*noise(p); p *= 2.1; a *= 0.5; } return v; }
`;
const envUniforms = { uLight: { value: 0 }, uTint: { value: MINT.clone() }, uVis: { value: 1 } };
const wallMat = new THREE.ShaderMaterial({
  uniforms: envUniforms, depthWrite: false,
  vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `${NOISE} uniform float uLight, uVis; uniform vec3 uTint; varying vec3 vW;
    void main(){
      float n = fbm(vW.xy*0.9) * 0.7 + fbm(vW.xy*7.0) * 0.3;
      float pool = exp(-dot((vW.xy-vec2(0.0,0.6))*vec2(0.28,0.38), (vW.xy-vec2(0.0,0.6))*vec2(0.28,0.38)) * 2.0);
      vec3 base = vec3(0.0016, 0.0062, 0.0054) * (0.5 + n);
      vec3 col = base + (uTint*0.05 + vec3(0.03)) * pool * uLight * (0.5 + 0.9*n);
      gl_FragColor = vec4(mix(vec3(0.0016,0.0062,0.0054), col, uVis), 1.0);
    }`,
});
const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 26), wallMat);
wall.position.set(0, 3, -5); wall.renderOrder = 0; garage.add(wall);

const floorMat = new THREE.ShaderMaterial({
  uniforms: envUniforms, depthWrite: false, transparent: true,
  vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `${NOISE} uniform float uLight, uVis; uniform vec3 uTint; varying vec3 vW;
    void main(){
      float n = fbm(vW.xz*1.3)*0.6 + fbm(vW.xz*9.0)*0.4;
      float d = length(vW.xz*vec2(0.42, 0.62));
      float pool = exp(-d*d*1.6);
      float streak = smoothstep(0.55, 1.0, fbm(vec2(vW.x*0.6, vW.z*5.0))) * 0.5;
      vec3 col = vec3(0.002,0.007,0.006)*(0.5+n) + (vec3(0.10)+uTint*0.05)*pool*uLight*(0.55+streak);
      float fade = smoothstep(18.0, 6.0, length(vW.xz)) * smoothstep(-5.0, -2.2, vW.z);   // 12-05: melts into the wall, no corner line
      gl_FragColor = vec4(col, uVis*fade);
    }`,
});
const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), floorMat);
floor.rotation.x = -Math.PI / 2; floor.position.y = -1.6; floor.renderOrder = 1; garage.add(floor);

// neon tubes
const tubes = [];
const TUBE_DEF = [
  [[-6.5, 3.6, -3.2], [3.2, 3.6, 1.2]], [[-2.2, 3.65, -4.4], [6.4, 3.65, 0.6]], [[-5.2, 3.7, 0.4], [5.4, 3.7, -2.4]],
  [[-7.2, 0.2, -4.85], [-2.4, 3.6, -4.85]], [[2.2, -1.4, -4.85], [7.4, 2.6, -4.85]], [[4.7, -1.6, -4.8], [4.7, 3.6, -4.8]],
  [[-4.6, -1.6, -4.8], [-4.6, 2.2, -4.8]],
];
/* V7 neon tubes: a camera-facing ribbon per tube. The shader draws a capsule: a hot white core (~8 px on desktop),
   three soft glow layers around it (so phones without bloom still glow), and a small metal cap at each end.
   Each tube also gets a mirrored copy under the floor plane: blurred (wider, no core), dim, fading with depth. */
const NEON_VS = /* glsl */`
  uniform vec3 uA, uB; uniform float uHalf; varying vec2 vP; varying float vLen, vY, vK;
  void main(){
    vec3 D = uB - uA; float L = length(D); D /= L;
    float t = (position.y + 0.5) * (L + 2.0 * uHalf) - uHalf;          // along the tube, the glow wraps past both ends
    vec3 P = uA + D * t;
    vec3 side = normalize(cross(D, P - cameraPosition));
    vK = clamp(length(P - cameraPosition) / 13.0, 0.35, 1.2);          // glow keeps a steady screen size: near tubes do not fog the frame
    float x = position.x * 2.0 * uHalf;
    vec3 W = P + side * x;
    vP = vec2(x, t); vLen = L; vY = W.y;
    gl_Position = projectionMatrix * viewMatrix * vec4(W, 1.0);
  }`;
const NEON_FS = /* glsl */`
  uniform vec3 uCol; uniform float uLvl, uR, uRefl, uHalf; varying vec2 vP; varying float vLen, vY, vK;
  void main(){
    float q = vP.y < 0.0 ? -vP.y : (vP.y > vLen ? vP.y - vLen : 0.0);
    float d = length(vec2(vP.x, q));                                     // distance to the tube axis (capsule)
    float cap = uR * 3.2;
    float inCap = 1.0 - step(cap, vP.y) * step(vP.y, vLen - cap);       // the last few mm at each end: metal cap
    float core = smoothstep(uR, uR * 0.45, d) * (1.0 - inCap) * (1.0 - uRefl);
    float r = uR * (1.0 + uRefl * 1.6) * vK;                                  // the reflection is rougher: wider, softer
    float glow = exp(-pow(d / (r * 2.0), 2.0)) * 0.45 + exp(-pow(d / (r * 4.5), 2.0)) * 0.09 + exp(-pow(d / (r * 9.0), 2.0)) * 0.025;
    glow *= (1.0 - inCap * 0.75) * smoothstep(uHalf, uHalf * 0.55, d);  // reaches zero well inside the ribbon: no visible quad
    float metal = smoothstep(uR * 1.3, uR * 1.05, d) * inCap * (1.0 - uRefl);
    vec3 col = uCol * (core * 1.35 + glow) + vec3(0.32, 0.36, 0.35) * metal * (0.55 + 0.45 * smoothstep(uR, -uR, vP.x));
    float fade = uRefl > 0.5 ? 0.11 * exp(-max(0.0, -1.6 - vY) * 0.8) : 1.0;   // reflection: dim, dies away from the floor
    gl_FragColor = vec4(col * uLvl * fade, 1.0);
  }`;
const tubeGeo = new THREE.PlaneGeometry(1, 1, 1, 1);
const tubeMat = (A, B, refl) => new THREE.ShaderMaterial({
  uniforms: { uA: { value: A }, uB: { value: B }, uHalf: { value: refl ? 0.85 : 0.6 }, uR: { value: 0.04 }, uCol: { value: new THREE.Color(1, 1, 1) }, uLvl: { value: 0 }, uRefl: { value: refl ? 1 : 0 } },
  vertexShader: NEON_VS, fragmentShader: NEON_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
});
TUBE_DEF.forEach(([a, b], i) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const m = new THREE.Mesh(tubeGeo, tubeMat(A, B, false));
  m.frustumCulled = false; m.renderOrder = 3; m.userData = { on: 0.08 + i * 0.12, A, B, dim: 1 };
  const mir = (v) => new THREE.Vector3(v.x, -3.2 - v.y, v.z);           // mirrored in the floor (y = −1.6)
  const r = new THREE.Mesh(tubeGeo, tubeMat(mir(A), mir(B), true));
  r.frustumCulled = false; r.renderOrder = 2; m.userData.refl = r;
  garage.add(m, r); tubes.push(m);
});
// soft neon highlight on the device photo, the turntable and the sheet: a fixed side/top light from where the tubes are
const NEON_HL = /* glsl */`
  uniform vec3 uHL; uniform vec2 uHLc;
  vec3 neonHL(vec2 w, vec3 c){ float lum = dot(c, vec3(0.3, 0.55, 0.15));
    float h = 0.55 * smoothstep(0.55, 1.45, abs(w.x - uHLc.x)) + 0.45 * smoothstep(0.7, 1.7, w.y - uHLc.y);
    return uHL * h * lum; }`;
const hlU = { value: new THREE.Color(0, 0, 0) };

// spotlight cone + soft volumetric
const coneMat = new THREE.ShaderMaterial({
  uniforms: { uLight: envUniforms.uLight, uVis: envUniforms.uVis, uTint: envUniforms.uTint },
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  vertexShader: `varying vec2 vUv; varying float vFres; void main(){ vUv = uv; vec3 n = normalize(normalMatrix*normal);
    vec4 mv = modelViewMatrix*vec4(position,1.0); vFres = abs(dot(n, normalize(-mv.xyz))); gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `uniform float uLight, uVis; uniform vec3 uTint; varying vec2 vUv; varying float vFres;
    void main(){ float a = pow(vUv.y, 1.6) * pow(vFres, 2.2) * 0.16 * uLight * uVis;
      gl_FragColor = vec4((vec3(0.85)+uTint*0.25)*a, a); }`,
});
const cone = new THREE.Mesh(new THREE.ConeGeometry(2.7, 6.6, 64, 1, true), coneMat);
cone.position.set(0, 1.5, 0.2); cone.renderOrder = 4; garage.add(cone);

/* ------------------------------------------------------------------ devices as layered billboards (real photos only)
   Exploded view: exclusive part layers + a 'rest' layer — every layer is either fully shown or hidden,
   so there are never two half-transparent copies of the device on top of each other. */
const PARTS = await fetch('assets/parts2/parts.json').then((r) => r.json());
const texRaw = (url) => { const t = loader.load(url); t.colorSpace = THREE.NoColorSpace; return t; };
const DEV_VS = /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const DEV_FS = /* glsl */`
  uniform sampler2D map; uniform float uOpacity, uDim, uBlur; varying vec2 vUv;
  void main(){ vec4 c = texture2D(map, vUv, uBlur); gl_FragColor = vec4(c.rgb * uDim, c.a * uOpacity); }`;
const devMat = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map }, uOpacity: { value: 1 }, uDim: { value: 1 }, uBlur: { value: 0 } },
  vertexShader: DEV_VS, fragmentShader: DEV_FS, transparent: true, depthWrite: false,
});
// 2.5D relief light for the real handle photo: normals come from a height map derived from the cut-out.
// uFx = 0 gives back the untouched photo, so the swap from the part to the hero is invisible.
const HERO_FS = /* glsl */`
  uniform sampler2D map, hmap; uniform vec2 uTexel, uLight, uParallax; uniform vec3 uRim;
  uniform float uOpacity, uDim, uFx, uSweep, uSpec, uRimAmt; varying vec2 vUv;
  void main(){
    vec2 uv = vUv;
    float h0 = texture2D(hmap, uv).r;
    uv += uParallax * (h0 - 0.5) * uFx;
    vec4 c = texture2D(map, uv);
    float hx = texture2D(hmap, uv + vec2(uTexel.x * 2.0, 0.0)).r - texture2D(hmap, uv - vec2(uTexel.x * 2.0, 0.0)).r;
    float hy = texture2D(hmap, uv + vec2(0.0, uTexel.y * 2.0)).r - texture2D(hmap, uv - vec2(0.0, uTexel.y * 2.0)).r;
    vec3 n = normalize(vec3(-hx * 6.0, -hy * 6.0, 1.0));
    vec3 L = normalize(vec3(uLight, 0.9));
    float dif = 1.0 + 0.32 * (dot(n, L) - L.z);
    float edge = clamp(length(vec2(hx, hy)) * 9.0, 0.0, 1.0);
    float rim = edge * max(dot(normalize(n.xy + 1e-4), -normalize(uLight + 1e-4)), 0.0);
    float band = exp(-pow((uv.x * 0.6 + (1.0 - uv.y) * 0.8 - uSweep) * 6.0, 2.0));
    vec3 lit = c.rgb * dif + uRim * rim * uRimAmt + vec3(1.0) * band * uSpec * smoothstep(0.15, 0.7, h0);
    gl_FragColor = vec4(mix(c.rgb, lit, uFx) * uDim, c.a * uOpacity);
  }`;
const GLOW_FS = /* glsl */`
  uniform vec3 uCol; uniform float uAmt; varying vec2 vUv;
  void main(){ float d = length(vUv - 0.5) * 2.0; float a = smoothstep(1.0, 0.0, d); a = a * a * uAmt; gl_FragColor = vec4(uCol * a, a); }`;

function buildDevice(name, height, explode, heroTint) {
  const meta = PARTS[name];
  const H = height, W = H * meta.w / meta.h, px = H / meta.h; // world units per source pixel
  const g = new THREE.Group();
  const plane = (mat, x, y, w, h, order) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    m.scale.set(w, h, 1); m.position.set(x, y, 0); m.renderOrder = order; g.add(m); return m;
  };
  const full = plane(devMat(tex(`assets/parts2/${name}_full.webp`)), 0, 0, W, H, 5);
  // V5: the cut-out layers are no longer shown (exploded view = film); only their boxes are kept, no images loaded
  const blank = new THREE.Texture();
  const rest = plane(devMat(blank), 0, 0, W, H, 5); rest.visible = false;
  rest.userData = { id: 'rest', base: new THREE.Vector3(), off: new THREE.Vector3(...(explode.rest || [0, 0, 0])) };
  const parts = meta.parts.map((p) => {
    const w = p.w * px, h = p.h * px;
    const x = ((p.x + p.w / 2) / meta.w - 0.5) * W, y = (0.5 - (p.y + p.h / 2) / meta.h) * H;
    const m = plane(devMat(blank), x, y, w, h, 6); m.visible = false;
    m.userData = { id: p.id, base: new THREE.Vector3(x, y, 0), off: new THREE.Vector3(...(explode[p.id] || [0, 0, 0])) };
    return m;
  });
  // hero handle = the same pixels as its part, upscaled, lit in 2.5D
  const hp = parts.find((m) => m.userData.id === meta.hero.part);
  const hmap = texRaw(`assets/parts2/${name}_hero_h.webp`);
  const heroMat = new THREE.ShaderMaterial({
    uniforms: {
      map: { value: tex(`assets/parts2/${name}_hero.webp`) }, hmap: { value: hmap },
      uTexel: { value: new THREE.Vector2(1 / (hp.scale.x / px * meta.hero.scale), 1 / (hp.scale.y / px * meta.hero.scale)) },
      uLight: { value: new THREE.Vector2(-0.6, 0.5) }, uParallax: { value: new THREE.Vector2() }, uRim: { value: heroTint.clone().multiplyScalar(1.4) },
      uOpacity: { value: 1 }, uDim: { value: 1 }, uFx: { value: 0 }, uSweep: { value: -1 }, uSpec: { value: 0.16 }, uRimAmt: { value: 0.55 },
    },
    vertexShader: DEV_VS, fragmentShader: HERO_FS, transparent: true, depthWrite: false,
  });
  const hero = new THREE.Group();
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms: { uCol: { value: heroTint.clone() }, uAmt: { value: 0 } }, vertexShader: DEV_VS, fragmentShader: GLOW_FS,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  const s = Math.max(hp.scale.x, hp.scale.y);
  glow.scale.set(s * 2.6, s * 2.6, 1); glow.position.z = -0.06; glow.renderOrder = 40;
  const shadowMat = devMat(heroMat.uniforms.map.value); shadowMat.uniforms.uDim.value = 0; shadowMat.uniforms.uBlur.value = 4;
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shadowMat);
  shadow.scale.set(hp.scale.x * 1.03, hp.scale.y * 1.03, 1); shadow.position.set(hp.scale.x * 0.05, -hp.scale.y * 0.05, -0.03); shadow.renderOrder = 41;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), heroMat);
  face.scale.copy(hp.scale); face.renderOrder = 42;
  hero.add(glow, shadow, face); hero.visible = false; g.add(hero);
  const dev = { g, full, rest, parts, W, H, px, meta, hero: { group: hero, face, glow, shadow, part: hp, w: hp.scale.x, h: hp.scale.y } };
  // exploded position of the hero part (phones spread the parts half as wide)
  dev.heroAt = (mobile) => {
    const d = hp.userData;
    return new THREE.Vector3(d.base.x, d.base.y, 0).add(dev.heroFocus || new THREE.Vector3()); // the handle in place on the assembled device
  };
  return dev;
}
const cristal = buildDevice('cristal', 3.2, {
  cab: [0, -0.45, -0.7], col: [0, -0.08, -0.25], ring: [0, 0.22, 0.55], screen: [0, 0.38, 1.3], rail: [0, 0.5, 0.95],
  h1: [-0.4, 0.72, 1.15], h2: [-0.13, 0.85, 1.3], h3: [0.13, 0.85, 1.35], h4: [0.4, 0.72, 1.2],
}, MINT);
scene.add(cristal.g);
const venus = buildDevice('venus', 3.25, {
  base: [0, -0.45, -0.4], rack: [-0.35, 0.75, -0.45], front: [0, -0.05, 0.6], left: [-1.0, 0.15, 0.85],
  right: [1.0, 0.2, 0.95], screen: [0.05, 0.35, 1.25],
}, CORAL);
scene.add(venus.g);
// Venus: aim at the handpiece itself (upper-left of its cut-out), the cable hangs to the right
{
  const r = venus.meta.parts.find((p) => p.id === 'right');
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  venus.heroFocus = new THREE.Vector3((1188 - cx) * venus.px, -(680 - cy) * venus.px, 0);
  venus.heroFocusH = 420 * venus.px; // handpiece height in world units
}
cristal.heroFocus = new THREE.Vector3();
buildCams();

/* ------------------------------------------------------------------ official Deleo / Venus images (V3)
   Turntable: the device-only top panel of Deleo's official film, frame by frame on scroll (graded to the brand green).
   Cards: the official applicator photos (clean cut-outs) with the same 2.5D light as the hero handle. Nothing is drawn by code. */
const OFF = await fetch('assets/official/official.json').then((r) => r.json());
const TT_N = 40; // London build: every 2nd turntable frame
const ttImgs = [];
const ttTex = new THREE.Texture(); ttTex.colorSpace = THREE.SRGBColorSpace;
let ttFrame = -1;
function ttLoad(i) { if (ttImgs[i]) return ttImgs[i]; const im = new Image(); im.decoding = 'async'; im.src = `assets/official/turntable/f${String(i + 1).padStart(3, '0')}.webp`; ttImgs[i] = im; return im; }
ttLoad(0);
// V7: the hand-over from the real photo to the official turntable happens inside a moving light line (world-space wipe).
// Both planes share uWipe: the photo keeps d > 0, the turntable shows d < 0 (the studio plate stands in behind the photo).
const WIPE_VS = /* glsl */`varying vec2 vUv; varying vec2 vW;
  void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xy; gl_Position = projectionMatrix * viewMatrix * w; }`;
const WIPE_GLSL = /* glsl */`
  uniform float uWipe, uLine;
  float wipeD(vec2 p){ return p.x + (p.y + 0.2) * 0.35 - uWipe; }               // slight diagonal, sweeps left → right
  vec3 wipeGlow(float d){ return vec3(0.82, 1.0, 0.95) * (exp(-pow(d / 0.02, 2.0)) * 0.5 + exp(-pow(d / 0.2, 2.0)) * 0.08) * uLine; }`;
const wipeU = { value: -9 }, lineU = { value: 0 };
const TT_FS = /* glsl */`
  uniform sampler2D map, plate; uniform float uOpacity, uDim; varying vec2 vUv; varying vec2 vW;
  ${WIPE_GLSL}
  ${NEON_HL}
  // grade: the turntable film is greener and lighter than the real photo; near-neutral pixels (the device) are mapped
  // per channel onto the photo's white and grey (measured on the cabinet and the ring), the green studio is left as it is
  float neutral(vec3 lin){ vec3 s = pow(max(lin, 0.0), vec3(1.0 / 2.2)); return 1.0 - smoothstep(0.12, 0.22, max(s.r, max(s.g, s.b)) - min(s.r, min(s.g, s.b))); }
  vec3 grade(vec3 lin){
    vec3 s = pow(max(lin, 0.0), vec3(1.0 / 2.2));
    vec3 g = clamp(s * vec3(1.141, 1.349, 1.268) + vec3(-0.198, -0.442, -0.349), 0.0, 1.0);
    return pow(mix(s, g, neutral(lin)), vec3(2.2));
  }
  void main(){
    float d = wipeD(vW);
    float tt = 1.0 - smoothstep(-0.004, 0.004, d);
    vec3 raw = mix(texture2D(plate, vUv).rgb, texture2D(map, vUv).rgb, tt);
    vec3 c = grade(raw);
    // the device is now photo-sized, so the studio glow opens a little wider than V6 (it never cuts the device);
    // it is the same glow before, during and after the wipe
    vec2 q = (vW - vec2(0.0, 0.05)) / vec2(2.8, 2.45);
    float a = (1.0 - smoothstep(0.6, 1.0, length(q))) * (1.0 - smoothstep(1.62, 1.88, vW.y));
    a *= smoothstep(-1.6, -1.28, vW.y);                                    // stands on the floor like the photo (bottom fades)
    vec3 col = c * uDim; col += neonHL(vW, col) * neutral(raw);           // same neon light as the photo, on the device only
    gl_FragColor = vec4(col + wipeGlow(d), a * uOpacity);
  }`;
const turntable = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
  uniforms: { map: { value: ttTex }, plate: { value: tex('assets/official/turntable_plate.webp') }, uOpacity: { value: 0 }, uDim: { value: 1 }, uWipe: wipeU, uLine: lineU, uHL: hlU, uHLc: { value: new THREE.Vector2(0, 0) } },
  vertexShader: WIPE_VS, fragmentShader: TT_FS, transparent: true, depthWrite: false,
}));
// frame 1 sits on the photo: the device ring and the cabinet top measured in both (photo px per film px ≈ 3.67)
{ const k = cristal.H / cristal.meta.h * 3.67; turntable.scale.set(760 * k, 668 * k, 1);
  turntable.position.set((645.9 / cristal.meta.w - 0.5) * cristal.W, (0.5 - 1090.1 / cristal.meta.h) * cristal.H, -0.02); }
// the photo plane gets the same wipe (keeps its side of the line, carries the light line on its pixels)
cristal.full.material = new THREE.ShaderMaterial({
  uniforms: { map: { value: cristal.full.material.uniforms.map.value }, uOpacity: { value: 1 }, uDim: { value: 1 }, uBlur: { value: 0 }, uWipe: wipeU, uLine: lineU, uHL: hlU, uHLc: { value: new THREE.Vector2(0, 0) } },
  vertexShader: WIPE_VS, transparent: true, depthWrite: false,
  fragmentShader: /* glsl */`uniform sampler2D map; uniform float uOpacity, uDim, uBlur; varying vec2 vUv; varying vec2 vW;
    ${WIPE_GLSL}
    ${NEON_HL}
    void main(){ vec4 c = texture2D(map, vUv, uBlur); float d = wipeD(vW);
      vec3 col = c.rgb * uDim; col += neonHL(vW, col);
      gl_FragColor = vec4(col + wipeGlow(d) * c.a, c.a * uOpacity * smoothstep(-0.004, 0.004, d)); }`,
});
turntable.renderOrder = 4; turntable.visible = false; scene.add(turntable); // behind the photo during the wipe
function setTurntable(f) {
  const i = Math.max(0, Math.min(TT_N - 1, Math.round(f * (TT_N - 1))));
  for (let k = i; k < Math.min(TT_N, i + 6); k++) ttLoad(k); // preload a few frames ahead
  const im = ttLoad(i);
  if (i !== ttFrame && im.complete && im.naturalWidth) { ttTex.image = im; ttTex.needsUpdate = true; ttFrame = i; }
}

// cards ride with the camera, so they always fill the frame and follow the text-safe view shift
scene.add(camera);
const RING_FS = /* glsl */`
  uniform vec3 uCol; uniform float uAmt, uT; varying vec2 vUv;
  void main(){ float d = length(vUv - 0.5) * 2.0;
    float ring = exp(-pow((d - 0.78) * 7.0, 2.0)) * (0.75 + 0.25 * sin(atan(vUv.y - 0.5, vUv.x - 0.5) * 3.0 + uT));
    float core = smoothstep(1.0, 0.0, d) * 0.35;
    float a = (ring + core) * uAmt; gl_FragColor = vec4(uCol * a, a); }`;
const cardPix = { value: renderer.getPixelRatio() };
function makeCard(name, tint, opts = {}) {
  const meta = OFF[name];
  const g = new THREE.Group();
  const map = tex(`assets/official/${name.startsWith('4d') || name === 'diamondpolar' ? 'venus' : 'cristal'}_${name}.webp`);
  const hmap = texRaw(`assets/official/${name.startsWith('4d') || name === 'diamondpolar' ? 'venus' : 'cristal'}_${name}_h.webp`);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      map: { value: map }, hmap: { value: hmap }, uTexel: { value: new THREE.Vector2(1 / meta.w, 1 / meta.h) },
      uLight: { value: new THREE.Vector2(-0.6, 0.5) }, uParallax: { value: new THREE.Vector2() }, uRim: { value: tint.clone().multiplyScalar(1.5) },
      uOpacity: { value: 0 }, uDim: { value: 1 }, uFx: { value: 1 }, uSweep: { value: -1 }, uSpec: { value: opts.spec ?? 0.2 }, uRimAmt: { value: opts.rim ?? 0.7 },
    }, vertexShader: DEV_VS, fragmentShader: HERO_FS, transparent: true, depthWrite: false, depthTest: false,
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); face.renderOrder = 62;
  const shadowMat = devMat(map); shadowMat.uniforms.uDim.value = 0; shadowMat.uniforms.uBlur.value = 4; shadowMat.depthTest = false;
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shadowMat); shadow.renderOrder = 61;
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms: { uCol: { value: tint.clone() }, uAmt: { value: 0 }, uT: { value: 0 } }, vertexShader: DEV_VS, fragmentShader: RING_FS,
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
  })); ring.renderOrder = 60;
  g.add(ring, shadow, face);
  g.visible = false; camera.add(g);
  const card = { g, face, shadow, ring, meta, aspect: meta.w / meta.h, opts };
  if (opts.frost) { // cold mist rising out of the cup opening (effect only; the photo is untouched)
    const n = isMobile ? 140 : 260, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos[i * 3] = Math.random(); pos[i * 3 + 1] = Math.random(); pos[i * 3 + 2] = Math.random(); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const fm = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 }, uPix: cardPix, uBox: { value: new THREE.Vector4(...opts.frost) } },
      transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
      vertexShader: `uniform float uTime, uPix; uniform vec4 uBox; varying float vA;
        void main(){ vec3 p = position; float h = fract(p.y + uTime * 0.16 * (0.6 + p.z));
          vec3 q = vec3(mix(uBox.x, uBox.z, p.x) + sin(uTime * 0.8 + p.z * 9.0) * 0.03, uBox.y + h * uBox.w, 0.02);
          vA = (1.0 - h) * smoothstep(0.0, 0.15, h);
          vec4 mv = modelViewMatrix * vec4(q, 1.0); gl_PointSize = (6.0 + p.z * 10.0) * uPix; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float uOpacity; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d) * vA * uOpacity * 0.5; gl_FragColor = vec4(vec3(0.85, 1.0, 0.97) * a, a); }`,
    });
    card.frost = new THREE.Points(geo, fm); card.frost.frustumCulled = false; card.frost.renderOrder = 63; g.add(card.frost);
  }
  return card;
}
// view size at distance d in front of the camera (world units)
const viewAt = (d) => { const h = 2 * d * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)); return { w: h * camera.aspect, h }; };
// t: 0..1 entry, o: 0..1 overall, side: entry direction; fit: max share of the view (w, h)
function updateCard(card, vis, t, heroT, fitW, fitH, dir = 1) {
  card.g.visible = vis > 0.003;
  if (!card.g.visible) return;
  const d = 3.2, v = viewAt(d);
  let w = v.w * fitW, h = w / card.aspect;
  if (h > v.h * fitH) { h = v.h * fitH; w = h * card.aspect; }
  const e = smooth(t);
  card.g.position.set((1 - e) * dir * v.w * 0.55, (isMobile ? v.h * 0.1 : 0) + (1 - e) * 0.15, -d - (1 - e) * 1.5);
  card.g.rotation.set((1 - e) * 0.25, Math.sin(heroT * 1.3) * 0.12 + (1 - e) * -0.5 * dir, (1 - e) * 0.08 * dir);
  card.face.scale.set(w, h, 1);
  card.shadow.scale.set(w * 1.03, h * 1.03, 1); card.shadow.position.set(w * 0.04, -h * 0.07, -0.01);
  const rs = Math.max(w, h) * 1.25; card.ring.scale.set(rs, rs, 1); card.ring.position.z = -0.05;
  const mu = card.face.material.uniforms;
  mu.uOpacity.value = vis; mu.uDim.value = card.opts.dim ?? 1;
  const a = heroT * 2.0 + (reduced ? 0 : tIdle * 0.15);
  mu.uLight.value.set(Math.cos(a) * 0.8, 0.35 + Math.sin(a) * 0.45);
  mu.uSweep.value = ((heroT * 0.5 + (reduced ? 0 : tIdle * 0.06)) % 1) * 2.4 - 0.5;
  mu.uParallax.value.set(Math.sin(heroT * 1.3) * 0.012, 0.006);
  card.shadow.material.uniforms.uOpacity.value = 0.5 * vis;
  card.ring.material.uniforms.uAmt.value = (card.opts.ring ?? 0.55) * vis; card.ring.material.uniforms.uT.value = tIdle * 0.6;
  if (card.frost) { card.frost.material.uniforms.uTime.value = tIdle; card.frost.material.uniforms.uOpacity.value = vis * e;
    card.frost.scale.set(w, h, 1); card.frost.position.set(-w / 2, -h / 2, 0); }
}
// emerald: the cup opening sits in the right part of the photo; mist box in card units (x0, y0, x1, height)
const cardC = makeCard('emerald', MINT, { frost: [0.42, 0.55, 0.95, 0.9] });
const cardV1 = makeCard('4d_body', CORAL, { dim: 0.8, spec: 0.06, rim: 0.4, ring: 0.35 }); // white glossy shell: keep it below the bloom threshold
const cardV2 = makeCard('diamondpolar', CORAL, { dim: 0.84, spec: 0.08, rim: 0.45, ring: 0.4 });
const flashEl = document.createElement('div'); flashEl.className = 'flash'; flashEl.setAttribute('aria-hidden', 'true'); document.body.appendChild(flashEl);

/* ------------------------------------------------------------------ exploded view: scroll-scrubbed image sequence
   One 16:9 film (CRISTAL left half, Venus right half, black background, fixed camera), exported as webp frames by
   tools/prep_exploded.sh into assets/exploded/ with a manifest.json. Frame = progress × (N − 1).
   Desktop shows each device's half; phones crop a vertical strip from the middle of that half.
   Until the film exists the scene shows the whole, untouched device photo (placeholder) — never cut-out layers. */
const EXPLODE_ANCHORS = { // label anchors, normalised to the device's half of the frame (placeholder: to the device photo)
  C: [[0.227, 0.03], [0.66, 0.175], [0.08, 0.23], [0.74, 0.44], [0.30, 0.71]],
  V: [[0.637, 0.384], [0.60, 0.197], [0.33, 0.07], [0.15, 0.32], [0.86, 0.25]],
};
const SEQ = { ready: false, m: null, imgs: [], dir: '', frame: -1, loading: false };
const seqTex = new THREE.Texture(); seqTex.colorSpace = THREE.SRGBColorSpace;
const SEQ_FS = /* glsl */`
  uniform sampler2D map; uniform vec4 uCrop; uniform vec2 uFocus; uniform float uOpacity, uDim; varying vec2 vUv;
  void main(){
    vec2 uv = vec2(mix(uCrop.x, uCrop.z, vUv.x), mix(uCrop.y, uCrop.w, vUv.y));
    vec4 c = texture2D(map, uv);
    c.rgb *= mix(0.28, 1.0, smoothstep(0.0, 0.04, uv.x - uFocus.x) * smoothstep(0.0, 0.04, uFocus.y - uv.x)); // the other device stays in the dark
    float e = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x) * smoothstep(0.0, 0.06, vUv.y) * smoothstep(1.0, 0.94, vUv.y);
    float key = smoothstep(0.015, 0.09, max(c.r, max(c.g, c.b))); // the film's pure-black studio becomes the garage itself
    gl_FragColor = vec4(c.rgb * uDim, e * key * uOpacity);
  }`;
function makeSeqMesh() {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms: { map: { value: seqTex }, uCrop: { value: new THREE.Vector4(0, 0, 0.5, 1) }, uFocus: { value: new THREE.Vector2(0, 0.5) }, uOpacity: { value: 1 }, uDim: { value: 1 } },
    vertexShader: DEV_VS, fragmentShader: SEQ_FS, transparent: true, depthWrite: false,
  }));
  m.visible = false; m.renderOrder = 6; return m;
}
const seqMesh = { C: makeSeqMesh(), V: makeSeqMesh() };
cristal.g.parent.add(seqMesh.C); venus.g.add(seqMesh.V);
SEQ.cz = { C: 1, V: 1 };
function seqCrop(which) { // [x0, x1] in frame UV for this device on this screen
  // V8.2: always only this device's half — CRISTAL never shows in the Venus scene and vice versa
  const half = SEQ.m.halves[which];
  return which === 'C' ? [half[0], half[1] - 0.012] : [half[0] + 0.012, half[1]];
}
function layoutSeqMesh(which) {
  const dev = which === 'C' ? cristal : venus, m = seqMesh[which], [x0, x1] = seqCrop(which);
  const h = dev.H * (SEQ.m.scale ?? 1.12), aspect = (x1 - x0) * SEQ.m.w / SEQ.m.h;
  m.scale.set(h * aspect, h, 1);
  const hf = SEQ.m.halves[which], fc = (hf[0] + hf[1]) / 2; // keep the focus device where the device stands
  const zc = isMobile ? 1 : smooth(SEQ.cz[which]); // full frame centred on screen, then pan + push into the focus device
  m.position.set(-((fc - x0) / (x1 - x0) - 0.5) * h * aspect * zc, (SEQ.m.dy ?? 0) * dev.H, 0);
  m.material.uniforms.uCrop.value.set(x0, 0, x1, 1);
  m.material.uniforms.uFocus.value.set(hf[0], hf[1]);
}
function seqVariant() {
  const dpr = Math.min(devicePixelRatio, isMobile ? 2 : 1.5);
  const need = isMobile ? VW() * dpr / 0.34 : VW() * dpr * 0.9;
  const vs = [...SEQ.m.variants].sort((a, b) => a.w - b.w);
  return (vs.find((v) => v.w >= need) || vs[vs.length - 1]).dir;
}
function seqStartLoading() { // progressive preload: coarse frames first (every 8th, 4th, 2nd, then all), 4 at a time
  if (SEQ.loading || !SEQ.ready) return; SEQ.loading = true;
  const n = SEQ.m.n, order = [], seen = new Set();
  for (const step of [8, 4, 2, 1]) for (let i = 0; i < n; i += step) if (!seen.has(i)) { seen.add(i); order.push(i); }
  let k = 0;
  const next = () => { if (k >= order.length) return; const i = order[k++]; const im = new Image(); im.decoding = 'async';
    im.onload = im.onerror = next; im.src = `${SEQ_BASE}/${SEQ.dir}/${SEQ.m.pattern.replace('%03d', String(i + 1).padStart(3, '0'))}`; SEQ.imgs[i] = im; };
  for (let c = 0; c < 4; c++) next();
}
function seqShow(p) { // nearest loaded frame to progress p
  const n = SEQ.m.n, want = Math.round(clamp01(p) * (n - 1));
  for (let d = 0; d < n; d++) for (const i of [want - d, want + d]) {
    const im = SEQ.imgs[i];
    if (im && im.complete && im.naturalWidth) { if (i !== SEQ.frame) { seqTex.image = im; seqTex.needsUpdate = true; SEQ.frame = i; } return true; }
  }
  return false;
}
if ('requestIdleCallback' in window) requestIdleCallback(() => setTimeout(() => SEQ.ready && seqStartLoading(), 4000));
const seqP = (u, [a, b, c, d]) => (u < b ? clamp01((u - a) / (b - a)) : u < c ? 1 : 1 - clamp01((u - c) / (d - c)));
const SEQ_BASE = params.get('seq') || 'assets/exploded'; // ?seq= lets QC point at a test film folder
fetch(`${SEQ_BASE}/manifest.json`).then((r) => (r.ok ? r.json() : null)).then((m) => {
  if (!m || !m.n) return;
  SEQ.m = m; SEQ.dir = seqVariant(); SEQ.ready = true;
  if (m.anchors) Object.assign(EXPLODE_ANCHORS, m.anchors);
  layoutSeqMesh('C'); layoutSeqMesh('V');
}).catch(() => {});

/* ------------------------------------------------------------------ the sheet (V6): Blender cloth-sim frames, scrubbed
   assets/cloth/f_000…f_119.webp (1600² with alpha, orthographic render). Inside that square the device photo fills
   deviceRectPx exactly, so the frames go on a plane in the WebGL scene, in the device's own plane, mapped so that rect
   sits on the device: the camera push-in, the light and the view shift move both together (no second canvas).
   The plane is drawn ON TOP of the photo: where the sheet passes behind the device the render already cut it out. */
const CLOTH = { meta: null, imgs: [], frame: -1, any: false, fail: 0 };
const clothTex = new THREE.Texture(); clothTex.colorSpace = THREE.SRGBColorSpace;
const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
  uniforms: { map: { value: clothTex }, uOpacity: { value: 1 }, uDim: { value: 1 }, uBlur: { value: 0 }, uHL: hlU, uHLc: { value: new THREE.Vector2(0, 0) } },
  vertexShader: WIPE_VS, transparent: true, depthWrite: false,
  fragmentShader: /* glsl */`uniform sampler2D map; uniform float uOpacity, uDim, uBlur; varying vec2 vUv; varying vec2 vW;
    ${NEON_HL}
    void main(){ vec4 c = texture2D(map, vUv, uBlur); vec3 col = c.rgb * uDim; col += neonHL(vW, col); gl_FragColor = vec4(col, c.a * uOpacity); }`,
}));
cloth.renderOrder = 10; cloth.visible = false; scene.add(cloth);
const CLOTH_COVERED = 16; // frames 0–15 cover the whole device: the photo stays hidden until the sheet lifts
function layoutCloth() {
  const r = CLOTH.meta.deviceRectPx, S = CLOTH.meta.width;
  const sx = cristal.W / r.w, sy = cristal.H / r.h; // world units per frame px (the render's slight vertical squash is undone here)
  cloth.scale.set(S * sx, S * sy, 1);
  cloth.position.set(cristal.g.position.x + (S / 2 - (r.x + r.w / 2)) * sx, cristal.g.position.y - (S / 2 - (r.y + r.h / 2)) * sy, 0.01);
  cloth.material.uniforms.uHLc.value.set(cloth.position.x, cristal.g.position.y);
}
manager.itemStart('cloth:f_000'); // the loader waits for the covered first frame
const clothReady0 = () => { if (!CLOTH.r0) { CLOTH.r0 = true; manager.itemEnd('cloth:f_000'); } };
fetch('assets/cloth/cloth.json').then((r) => r.json()).then(async (m) => {
  CLOTH.meta = m; layoutCloth();
  const url = (i) => 'assets/cloth/' + m.pattern.replace('%03d', String(i).padStart(3, '0'));
  const get = async (i) => { const im = new Image(); im.src = url(i); try { await im.decode(); CLOTH.imgs[i] = im; CLOTH.any = true; } catch (e) { CLOTH.fail++; } };
  await get(0); clothReady0();
  // r26 speed: frames 1..119 wait until the loader is gone (the sheet is only scrubbed after the hero), so the first screen gets the bandwidth
  await new Promise((res) => { const ok = () => !document.body.classList.contains('is-loading'); if (ok()) return res(); const mo = new MutationObserver(() => { if (ok()) { mo.disconnect(); res(); } }); mo.observe(document.body, { attributes: true, attributeFilter: ['class'] }); });
  let k = 1; // then in order, first frames first, 3 at a time
  const worker = async () => { while (k < m.frames) await get(k++); };
  await Promise.all([worker(), worker(), worker()]);
}).catch(() => { CLOTH.fail++; clothReady0(); });
function clothShow(cp) { // nearest decoded frame at or below the wanted one (never ahead of the scroll)
  const m = CLOTH.meta; if (!m || !CLOTH.any) return -1;
  const want = Math.min(m.frames - 1, Math.round(cp * (m.frames - 1)));
  for (let i = want; i >= 0; i--) if (CLOTH.imgs[i]) { if (i !== CLOTH.frame) { clothTex.image = CLOTH.imgs[i]; clothTex.needsUpdate = true; CLOTH.frame = i; } return i; }
  return -1;
}

/* ------------------------------------------------------------------ particles: dust · body · tunnel · ring (ref 3) */
const N = isMobile ? 4200 : 9000;
const aDust = new Float32Array(N * 3), aBody = new Float32Array(N * 3), aTun = new Float32Array(N * 3), aRing = new Float32Array(N * 3), aRnd = new Float32Array(N * 4);
const R = Math.random;
const BODY = [ // x, y, z, rx, ry, rz, rotZ  (metres, feet at 0)
  [0, 1.60, 0, .085, .11, .095, 0], [0, 1.47, 0, .045, .05, .045, 0], [0, 1.38, 0, .19, .055, .09, 0], [0, 1.27, 0, .15, .12, .10, 0],
  [0, 1.08, 0, .118, .12, .085, 0], [0, .93, 0, .175, .12, .11, 0],
  [-.09, .68, 0, .085, .21, .085, .04], [.09, .68, 0, .085, .21, .085, -.04], [-.085, .30, 0, .055, .19, .06, 0], [.085, .30, 0, .055, .19, .06, 0],
  [-.085, .04, .03, .04, .03, .08, 0], [.085, .04, .03, .04, .03, .08, 0],
  [-.215, 1.22, 0, .045, .15, .045, -.16], [.215, 1.22, 0, .045, .15, .045, .16], [-.255, .94, 0, .038, .14, .04, -.08], [.255, .94, 0, .038, .14, .04, .08],
  [-.275, .76, 0, .03, .06, .02, 0], [.275, .76, 0, .03, .06, .02, 0],
];
const BS = 1.86, BY = -1.6;
const areas = BODY.map((b) => b[3] * b[4] + b[4] * b[5] + b[3] * b[5]);
const areaSum = areas.reduce((a, b) => a + b, 0);
function sampleBody(out, i) {
  let r = R() * areaSum, k = 0;
  while (r > areas[k]) { r -= areas[k]; k++; }
  const [cx, cy, cz, rx, ry, rz, rot] = BODY[k];
  let x = R() * 2 - 1, y = R() * 2 - 1, z = R() * 2 - 1; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
  x *= rx; y *= ry; z *= rz;
  const c = Math.cos(rot), s = Math.sin(rot);
  out[i] = (cx + x * c - y * s) * BS; out[i + 1] = (cy + x * s + y * c) * BS + BY; out[i + 2] = (cz + z) * BS;
}
for (let i = 0; i < N; i++) {
  const j = i * 3;
  // dust: half inside the light cone
  if (i % 2) { const h = R(); const rr = Math.sqrt(R()) * 2.4 * (1 - h * 0.7); const a = R() * Math.PI * 2;
    aDust[j] = Math.cos(a) * rr; aDust[j + 1] = -1.6 + h * 5.4; aDust[j + 2] = R() < 0.12 ? 0.6 + R() * 1.6 : -0.6 - R() * 2.6; }
  else { aDust[j] = (R() - 0.5) * 12; aDust[j + 1] = -1.6 + R() * 5.6; aDust[j + 2] = -4.5 + R() * 4.2; }
  sampleBody(aBody, j);
  const a = R() * Math.PI * 2, tr = 1.5 + R() * 2.6;
  aTun[j] = Math.cos(a) * tr; aTun[j + 1] = Math.sin(a) * tr; aTun[j + 2] = R() * 30;
  if (R() < 0.72) { const u = R() * Math.PI * 2, v = R() * Math.PI * 2, tube = 0.16 + R() * 0.06;
    aRing[j] = (1.7 + tube * Math.cos(v)) * Math.cos(u); aRing[j + 1] = (1.7 + tube * Math.cos(v)) * Math.sin(u); aRing[j + 2] = tube * Math.sin(v); }
  else { const u = R() * Math.PI * 2, rr = 1.95 + Math.pow(R(), 2) * 0.9;
    aRing[j] = Math.cos(u) * rr; aRing[j + 1] = Math.sin(u) * rr; aRing[j + 2] = (R() - 0.5) * 0.08; }
  aRnd[i * 4] = R(); aRnd[i * 4 + 1] = R(); aRnd[i * 4 + 2] = R(); aRnd[i * 4 + 3] = R();
}
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute('position', new THREE.BufferAttribute(aDust, 3));
pGeo.setAttribute('aBody', new THREE.BufferAttribute(aBody, 3));
pGeo.setAttribute('aTun', new THREE.BufferAttribute(aTun, 3));
pGeo.setAttribute('aRing', new THREE.BufferAttribute(aRing, 3));
pGeo.setAttribute('aRnd', new THREE.BufferAttribute(aRnd, 4));
const pU = {
  uW: { value: new THREE.Vector4(1, 0, 0, 0) }, uTime: { value: 0 }, uSize: { value: 3.2 }, uPix: { value: renderer.getPixelRatio() },
  uOpacity: { value: 0.6 }, uWarm: { value: 0 }, uScan: { value: 0 }, uTSpeed: { value: 6 }, uMint: { value: MINT }, uCoral: { value: CORAL },
};
const pMat = new THREE.ShaderMaterial({
  uniforms: pU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: /* glsl */`
    attribute vec3 aBody, aTun, aRing; attribute vec4 aRnd;
    uniform vec4 uW; uniform float uTime, uSize, uPix, uTSpeed, uScan; varying float vA; varying float vScan;
    void main(){
      vec3 d = position; d.y = -1.6 + mod(position.y + 1.6 + uTime*0.05*(0.4+aRnd.z), 5.6);
      d.x += sin(uTime*0.25 + aRnd.y*6.28)*0.12; d.z += cos(uTime*0.2 + aRnd.x*6.28)*0.12;
      vec3 b = aBody + vec3(sin(uTime*1.3 + aRnd.x*30.0), cos(uTime*1.1 + aRnd.y*30.0), 0.0)*0.006;
      vec3 t = aTun; t.z = mod(aTun.z + uTime*uTSpeed, 30.0) - 22.0;
      float ang = uTime*0.16 + aRnd.w*0.02; float c = cos(ang), s = sin(ang);
      vec3 r = vec3(aRing.x*c - aRing.y*s, aRing.x*s + aRing.y*c, aRing.z);
      vec3 p = d*uW.x + b*uW.y + t*uW.z + r*uW.w;
      float chaos = 1.0 - max(max(uW.x, uW.y), max(uW.z, uW.w));
      p += (aRnd.xyz - 0.5) * chaos * 3.2;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      vScan = uW.y * (1.0 - smoothstep(0.0, 0.07, abs(p.y - uScan)));
      vA = (0.35 + aRnd.w*0.65) * (1.0 - smoothstep(-2.0, -0.3, mv.z) * uW.z);
      gl_PointSize = min(uSize * (0.55 + aRnd.w) * uPix * (6.0 / -mv.z) * (1.0 + vScan*1.5), 26.0);
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */`
    uniform float uOpacity, uWarm; uniform vec3 uMint, uCoral; varying float vA; varying float vScan;
    void main(){
      float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.05, d) * vA * uOpacity;
      vec3 col = mix(uMint, uCoral, uWarm); col = mix(col, vec3(1.0), 0.25 + vScan*0.6);
      gl_FragColor = vec4(col, a);
    }`,
});
const points = new THREE.Points(pGeo, pMat);
points.frustumCulled = false; points.renderOrder = 12; scene.add(points);

/* ------------------------------------------------------------------ labels with thin leader lines (ref 2 / ref 4) */
const svg = document.getElementById('leaders');
const labelsEl = document.getElementById('labels');
const SVGNS = 'http://www.w3.org/2000/svg';
function makeLabel(group, i, title, text, anchorFn, side, warm = false, app = '', pinOff = null) {
  const el = document.createElement('div');
  el.className = 'lbl' + (warm ? ' warm' : '') + (app ? ' app' : '');
  el.innerHTML = (app ? `<img class="app-img" src="assets/official/cristal_${app}.webp" alt="" decoding="async">` : '') + `<b><span class="n">${i + 1}</span><bdi>${title}</bdi></b><span class="t">${text}</span>`;
  labelsEl.appendChild(el);
  const line = document.createElementNS(SVGNS, 'line');
  const dot = document.createElementNS(SVGNS, 'circle'); dot.setAttribute('r', 3);
  const ring = document.createElementNS(SVGNS, 'circle'); ring.setAttribute('r', 9); ring.setAttribute('class', 'ring');
  // phones: numbered pin on the device instead of a long leader line (lines would cross the label column)
  const num = document.createElementNS(SVGNS, 'text'); num.textContent = i + 1; num.setAttribute('class', 'pin-num');
  svg.append(line, ring, dot, num);
  return { group, el, line, dot, ring, num, anchorFn, side, i, w: 0, h: 0, img: el.querySelector('.app-img'), pinOff };
}
const partPos = (dev, id, dx = 0, dy = 0) => () => {
  const m = dev.parts.find((p) => p.userData.id === id);
  return new THREE.Vector3(m.position.x + dx * m.scale.x, m.position.y + dy * Math.abs(m.scale.y), m.position.z).applyMatrix4(dev.g.matrixWorld);
};
const seqAnchor = (which, i) => () => {
  const [nx, ny] = EXPLODE_ANCHORS[which][i];
  if (SEQ.ready && seqMesh[which].visible) {
    const [x0, x1] = seqCrop(which), h = SEQ.m.halves[which];
    const fx = h[0] + nx * (h[1] - h[0]);
    return new THREE.Vector3((fx - x0) / (x1 - x0) - 0.5, 0.5 - ny, 0).applyMatrix4(seqMesh[which].matrixWorld);
  }
  const dev = which === 'C' ? cristal : venus;
  return new THREE.Vector3(nx - 0.5, 0.5 - ny, 0).applyMatrix4(dev.full.matrixWorld);
};
const bodyPos = (x, y, z) => () => new THREE.Vector3(x * BS, y * BS + BY, z * BS).applyMatrix4(points.matrixWorld);
const LABELS = [
  makeLabel('C', 0, ...(EN ? ['<bdi>4</bdi> applicators together', 'working at the same time.. each with its own settings'] : ['<bdi>4</bdi> رؤوس معاً', 'تعمل في الوقت نفسه.. ولكل رأس إعداداته']), seqAnchor('C', 0), 'L'),
  makeLabel('C', 1, ...(EN ? ['Precise control', 'a screen sets cooling and suction for every area'] : ['تحكّم دقيق', 'شاشة تضبط التبريد والسحب لكل منطقة']), seqAnchor('C', 1), 'R'),
  makeLabel('C', 2, ...(EN ? ['<bdi dir="ltr">360°</bdi> cooling', 'patented <bdi dir="ltr">CCDS™</bdi> technology'] : ['تبريد <bdi dir="ltr">360°</bdi>', 'بتقنية <bdi dir="ltr">CCDS™</bdi> حاصلة على براءة اختراع']), seqAnchor('C', 2), 'L'),
  makeLabel('C', 3, ...(EN ? ['Gentle suction', 'holds the area during cooling'] : ['شفط لطيف', 'يثبّت المنطقة أثناء التبريد']), seqAnchor('C', 3), 'R'),
  makeLabel('C', 4, ...(EN ? ['Made in France', 'by <bdi dir="ltr">Deleo</bdi> · European <bdi dir="ltr">CE</bdi> mark'] : ['صناعة فرنسية', 'من <bdi dir="ltr">Deleo</bdi> · علامة المطابقة الأوروبية <bdi dir="ltr">CE</bdi>']), seqAnchor('C', 4), 'L'),
  // the 8 official CRISTAL applicators, each beside its zone (research/devices.md)
  makeLabel('Z', 0, ...(EN ? ['AGATE', 'Chin'] : ['AGATE', 'الذقن']), bodyPos(0, 1.52, 0.08), 'R', false, 'agathe', [30, 6]), // phone pin beside the chin, never on the head
  makeLabel('Z', 1, ...(EN ? ['EMERALD', 'Arms & belly'] : ['EMERALD', 'الذراعان والبطن']), bodyPos(0.215, 1.2, 0.04), 'R', false, 'emerald'),
  makeLabel('Z', 2, ...(EN ? ['RUBY', 'Belly'] : ['RUBY', 'البطن']), bodyPos(0.04, 1.06, 0.09), 'R', false, 'ruby'),
  makeLabel('Z', 3, ...(EN ? ['AMETHYST', 'Flat areas'] : ['AMETHYST', 'المناطق المسطّحة']), bodyPos(0.15, 0.72, 0.06), 'R', false, 'amethys'),
  makeLabel('Z', 4, ...(EN ? ['JADE', 'Arms & bra line'] : ['JADE', 'الذراعان وخط حمّالة الصدر']), bodyPos(-0.225, 1.22, 0.04), 'L', false, 'jade'),
  makeLabel('Z', 5, ...(EN ? ['SAPPHIRE', 'Belly & flanks'] : ['SAPPHIRE', 'البطن والخاصرتان']), bodyPos(-0.15, 0.97, 0.05), 'L', false, 'sapphire'),
  makeLabel('Z', 6, ...(EN ? ['TOPAZ', 'Thighs'] : ['TOPAZ', 'الفخذان']), bodyPos(-0.1, 0.64, 0.08), 'L', false, 'topaz'),
  makeLabel('Z', 7, ...(EN ? ['AMBER', 'Knees & ankles'] : ['AMBER', 'الركبتان والكاحلان']), bodyPos(-0.085, 0.46, 0.06), 'L', false, 'amber'),
  makeLabel('V', 0, ...(EN ? ['<bdi dir="ltr">(MP)<sup>2</sup></bdi>', 'multi-polar radio frequency + magnetic pulses'] : ['<bdi dir="ltr">(MP)<sup>2</sup></bdi>', 'ترددات راديوية متعددة الأقطاب + نبضات مغناطيسية']), seqAnchor('V', 0), 'R', true),
  makeLabel('V', 1, ...(EN ? ['Real-time control', 'sensors track the temperature constantly'] : ['تحكّم لحظي', 'حسّاسات تقيس الحرارة باستمرار']), seqAnchor('V', 1), 'R', true),
  makeLabel('V', 2, ...(EN ? ['<bdi>4</bdi> applicators', 'for face and body'] : ['<bdi>4</bdi> رؤوس', 'للوجه والجسم']), seqAnchor('V', 2), 'L', true),
  makeLabel('V', 3, ...(EN ? ['<bdi dir="ltr">VariPulse™</bdi>', 'pulsed suction carries the warmth deeper'] : ['<bdi dir="ltr">VariPulse™</bdi>', 'شفط نبضي يوصل الدفء إلى العمق']), seqAnchor('V', 3), 'L', true),
  makeLabel('V', 4, ...(EN ? ['Applicator for small areas', 'face, neck and small areas'] : ['رأس للمناطق الدقيقة', 'الوجه والرقبة والمناطق الصغيرة']), seqAnchor('V', 4), 'R', true),
];
// mark labels with Latin-only titles for proper bidi
LABELS.forEach((l) => l.el.querySelectorAll('b').forEach((b) => b.setAttribute('dir', 'auto')));
function measureLabels() { LABELS.forEach((l) => { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }); }

const v3 = new THREE.Vector3();
function toScreen(v) { v3.copy(v).project(camera); return [(v3.x + 1) / 2 * VW(), (1 - v3.y) / 2 * innerHeight, v3.z]; }
let measureTick = 0;
const _c = new THREE.Vector3();
// screen box of everything a label must stay clear of (the visible device layers, or the body hologram)
function screenBox(group) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const add = (v) => { const [x, y] = toScreen(v); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
  if (group === 'Z') {
    [[-0.3, 1.72], [0.3, 1.72], [-0.3, 0], [0.3, 0]].forEach(([x, y]) => add(new THREE.Vector3(x * BS, y * BS + BY, 0).applyMatrix4(points.matrixWorld)));
  } else {
    const dev = group === 'C' ? cristal : venus;
    const m = SEQ.ready && seqMesh[group].visible ? seqMesh[group] : dev.full;
    for (const sx of [-0.42, 0.42]) for (const sy of [-0.5, 0.5]) add(_c.set(sx, sy, 0).applyMatrix4(m.matrixWorld));
  }
  return { x0, y0, x1, y1 };
}
function layoutLabels(group, vis) {
  const ls = LABELS.filter((l) => l.group === group);
  if (measureTick++ % 20 === 0) ls.forEach((l) => { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; });
  const W = VW(), H = innerHeight;
  const pts = ls.map((l) => toScreen(l.anchorFn()));
  const box = screenBox(group);
  if (isMobile) {
    // two columns under the device, never on it
    let top = Math.max(H * 0.56, box.y1 + 14), gap = 14; const colW = (W - 48) / 2;
    const cols = { R: [], L: [] };
    ls.forEach((l, k) => cols[l.side].push(k));
    // 12-05 phone: the columns must end inside the screen — tighten the gaps, then lift the columns if still too tall
    const sums = ['R', 'L'].map((s) => [cols[s].reduce((t, k) => t + (ls[k].h || 0), 0), cols[s].length]);
    const room = H - 92 - top, need = (g) => Math.max(...sums.map(([t, n]) => t + g * Math.max(n - 1, 0)));
    if (need(gap) > room) { const [t, n] = sums.reduce((m, s) => (s[0] > m[0] ? s : m)); gap = Math.max(4, n > 1 ? (room - t) / (n - 1) : 0); }
    if (need(gap) > room) top = Math.max(H * 0.3, H - 92 - need(gap));
    ['R', 'L'].forEach((side) => {
      let y = top;
      cols[side].sort((a, b) => pts[a][1] - pts[b][1]).forEach((k) => {
        const l = ls[k];
        const x = side === 'R' ? W - 16 - Math.min(l.w, colW) : 16;
        // the leader starts at the label's inner edge, so it never crosses the labels above it
        place(l, pts[k], x, y, side === 'R' ? x - 6 : x + Math.min(l.w, colW) + 6, y + 10, vis);
        y += l.h + gap;
      });
    });
  } else {
    // side columns outside the device box
    ['R', 'L'].forEach((side) => {
      const ks = ls.map((l, k) => k).filter((k) => ls[k].side === side).sort((a, b) => pts[a][1] - pts[b][1]);
      let lastBottom = side === 'R' && group === 'Z' ? UI.zones.getBoundingClientRect().bottom + 6 : 92;
      const mw = Math.max(...ks.map((k) => ls[k].w)); // applicator map: one straight column per side
      ks.forEach((k) => {
        const l = ls[k], [ax, ay] = pts[k];
        let y = Math.max(ay - l.h / 2, lastBottom + 16);
        y = Math.min(y, H - l.h - 24);
        lastBottom = y + l.h;
        const x = group === 'Z'
          ? (side === 'R' ? Math.min(box.x1 + 48, W - mw - 28) : Math.max(box.x0 - 48 - mw, 28) + (mw - l.w))
          : side === 'R' ? Math.min(Math.max(box.x1 + 36, ax + 60), W - l.w - 28) : Math.max(Math.min(box.x0 - 36 - l.w, ax - 60 - l.w), 28);
        const ex = side === 'R' ? x - 10 : x + l.w + 10;
        place(l, pts[k], x, y, ex, y + 14, vis);
      });
    });
  }
}
function place(l, [ax, ay], x, y, ex, ey, vis) {
  const o = vis * clamp01(vis * 1.4 - l.i * 0.08);
  if (l.img) l.img.style.transform = `scale(${(0.85 + 0.15 * o).toFixed(3)})`; // V7: grows in place, never drifts into its name
  l.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  l.el.style.opacity = o.toFixed(3);
  // line grows from the anchor towards the label
  const gx = lerp(ax, ex, clamp01(o * 1.3)), gy = lerp(ay, ey, clamp01(o * 1.3));
  l.line.setAttribute('x1', ax); l.line.setAttribute('y1', ay); l.line.setAttribute('x2', gx); l.line.setAttribute('y2', gy);
  l.line.style.opacity = o; l.dot.setAttribute('cx', ax); l.dot.setAttribute('cy', ay); l.dot.style.opacity = o;
  l.ring.setAttribute('cx', ax); l.ring.setAttribute('cy', ay); l.ring.style.opacity = o * 0.6;
  const pin = isMobile;
  l.line.style.display = pin ? 'none' : '';
  l.ring.setAttribute('r', pin ? 10 : 9); l.ring.classList.toggle('solid', pin);
  l.dot.style.display = pin ? 'none' : '';
  l.num.style.display = pin ? '' : 'none';
  if (pin) { const px = ax + (l.pinOff ? l.pinOff[0] : 0), py = ay - 14 + (l.pinOff ? l.pinOff[1] : 0); l.ring.setAttribute('cx', px); l.ring.setAttribute('cy', py); l.num.setAttribute('x', px); l.num.setAttribute('y', py + 4); l.num.style.opacity = o; l.ring.style.opacity = o; } // pin sits just above the part, never on it
}
function hideLabels(group) { LABELS.filter((l) => l.group === group).forEach((l) => { l.el.style.opacity = 0; l.line.style.opacity = 0; l.dot.style.opacity = 0; l.ring.style.opacity = 0; l.num.style.opacity = 0; }); }

/* ------------------------------------------------------------------ V7: no neon tube may cross readable text */
let tubeChk = 0;
const TXT_SEL = '.ui h1, .ui h2, .ui p, .ui .spec-list li, .ui .chips, .lbl';
function segHitsRect(a, b, r) { // Liang–Barsky clip of the screen segment against the rect
  let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
  const P = [-dx, dx, -dy, dy], Q = [a[0] - r.left, r.right - a[0], a[1] - r.top, r.bottom - a[1]];
  for (let k = 0; k < 4; k++) { if (P[k] === 0) { if (Q[k] < 0) return false; } else { const t = Q[k] / P[k]; if (P[k] < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t); if (t0 > t1) return false; } }
  return true;
}
function tubeTextCheck() {
  const now = performance.now(); if (now - tubeChk < 150) return; tubeChk = now;
  const pad = isMobile ? 18 : 36; // the glow reaches past the core
  const boxes = [...document.querySelectorAll(TXT_SEL)].filter((e) => { let n = e; while (n && n !== document.body) { const cs = getComputedStyle(n); if (cs.visibility === 'hidden' || +cs.opacity < 0.05) return false; n = n.parentElement; } return true; })
    .map((e) => e.getBoundingClientRect()).filter((r) => r.width > 2 && r.bottom > 0 && r.top < innerHeight)
    .map((r) => ({ left: r.left - pad, right: r.right + pad, top: r.top - pad, bottom: r.bottom + pad }));
  tubes.forEach((m) => {
    const A = toScreen(m.userData.A), B = toScreen(m.userData.B);
    m.userData.dimT = A[2] < 1 && B[2] < 1 && boxes.some((r) => segHitsRect(A, B, r)) ? 0.05 : 1;
  });
}

/* ------------------------------------------------------------------ kashida justification (legal tatweel only) */
const JOIN = 'بتثجحخسشصضطظعغفقكلمنهيئ';
const NO_BEFORE = 'اأإآءةى';
function kashidaSpots(t) {
  const out = []; let st = 0;
  for (let i = 0; i <= t.length; i++) {
    if (i < t.length && t[i] !== ' ') continue;
    const w = t.slice(st, i);
    const cand = [];
    for (let k = 0; k < w.length - 1; k++) {
      const c = w[k], n = w[k + 1];
      if (!JOIN.includes(c) || !/[ء-ي]/.test(n) || NO_BEFORE.includes(n)) continue;
      if (k <= 1 && (w.startsWith('ال') || w.startsWith('لل')) && c === 'ل') continue;
      cand.push({ idx: st + k + 1, first: k === 0, len: w.length });
    }
    if (cand.length) out.push(cand);
    st = i + 1;
  }
  return out;
}
const mctx = document.createElement('canvas').getContext('2d');
function textW(t, font) { mctx.font = font; mctx.direction = 'rtl'; return mctx.measureText(t).width; }
function justify(t, target, font) {
  const spots = kashidaSpots(t); if (!spots.length) return t;
  const good = spots.map((c) => c.filter((z) => !z.first)).filter((c) => c.length).map((c) => c[c.length - 1]).sort((p, q) => q.len - p.len);
  const order = (good.length ? good.slice(0, 2) : spots.map((c) => c[0])).map((z) => z.idx);
  const add = new Map(); let k = 0, guard = 0;
  const build = () => { let o = ''; for (let i = 0; i < t.length; i++) o += 'ـ'.repeat(add.get(i) || 0) + t[i]; return o; };
  while (textW(build(), font) < target - 1 && guard++ < 60) { const p = order[k++ % order.length]; add.set(p, (add.get(p) || 0) + 1); }
  let out = build();
  if (textW(out, font) > target + 4 && k) { const p = order[(k - 1) % order.length]; add.set(p, add.get(p) - 1); out = build(); }
  return out;
}
function justifyGroup(els, enabled = true) {
  if (!els.length) return;
  els.forEach((e) => { e.dataset.orig ??= e.textContent; e.textContent = e.dataset.orig; });
  if (!enabled) return;
  const font = getComputedStyle(els[0]).font;
  const W = Math.max(...els.map((e) => textW(e.dataset.orig, font)));
  els.forEach((e) => { e.textContent = justify(e.dataset.orig, W, font); });
}
// DOM-based kashida fit: stretches the shorter lines of a group (legal spots only, never inside <bdi>) to the widest one
function lineW(e) { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().width; }
function kashidaFit(els) {
  if (!els.length) return;
  els.forEach((e) => { e.dataset.html ??= e.innerHTML; e.innerHTML = e.dataset.html; e.style.wordSpacing = ''; });
  const W = Math.max(...els.map(lineW));
  els.forEach((e) => {
    if (lineW(e) >= W - 2) return;
    const nodes = []; const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    while (tw.nextNode()) if (!tw.currentNode.parentElement.closest('bdi')) nodes.push(tw.currentNode);
    const use = [];
    nodes.forEach((nd) => kashidaSpots(nd.data).forEach((c) => { const good = c.filter((z) => !z.first), pool = good.length ? good : c; use.push({ nd, idx: pool[pool.length - 1].idx, len: pool[0].len, weak: !good.length || pool[0].len < 4 }); }));
    use.sort((p, q) => (p.weak - q.weak) || (q.len - p.len));
    const strong = use.filter((u) => !u.weak); // stretch long words first; short words (في، مع) only when nothing else
    const pick = (strong.length ? strong : use).slice(0, 2); if (!pick.length) return;
    const orig = new Map(nodes.map((nd) => [nd, nd.data])), add = pick.map(() => 0);
    const apply = () => nodes.forEach((nd) => { let t = orig.get(nd); pick.map((u, k) => [u, add[k]]).filter(([u]) => u.nd === nd).sort((x, y) => y[0].idx - x[0].idx).forEach(([u, c]) => { t = t.slice(0, u.idx) + 'ـ'.repeat(c) + t.slice(u.idx); }); nd.data = t; });
    let k = 0, guard = 0;
    while (lineW(e) < W - 1 && guard++ < 90) { add[k++ % pick.length]++; apply(); }
    if (k) { const over = lineW(e) - W; add[(k - 1) % pick.length]--; apply(); if (Math.abs(lineW(e) - W) > Math.abs(over)) { add[(k - 1) % pick.length]++; apply(); } }
    // the sub-tatweel rest goes into the word gaps, so the group ends at exactly one width
    const gaps = (e.textContent.match(/ /g) || []).length;
    if (gaps) e.style.wordSpacing = ((W - lineW(e)) / gaps).toFixed(2) + 'px';
  });
}
function runJustify() {
  document.querySelectorAll('.pslide').forEach((s) => kashidaFit([...s.querySelectorAll('.p-bens b')]));
  kashidaFit([...document.querySelectorAll('.lbl.app .t')]); // the 8 zone names: one group, one width
  /* r20t: square cards — two centred lines (title + gold sub-line), no stretching */
  kashidaFit([...document.querySelectorAll('.mt-harm-l .mt-ht')]); // 5 Dec harms list: one width
  document.querySelectorAll('.spec-list[data-justify]').forEach((ol) => justifyGroup([...ol.querySelectorAll('b')]));
  // «وش يميّزنا»: every written line (item 02 is two lines) ends at the same width
  const why = [...document.querySelectorAll('.why-list .wl')];
  if (why.length) {
    // any font (Thmanyah, or the web fallback on machines without it): the longest line must fit its box, then all lines
    // are kashida-fitted to that one width (DOM measured, so it follows whatever font is really on screen)
    why.forEach((s) => { s.style.fontSize = ''; if (s.dataset.html) s.innerHTML = s.dataset.html; s.style.wordSpacing = ''; });
    const room = Math.min(...[...document.querySelectorAll('.why-list > li > span')].map((s) => s.clientWidth)) - 6;
    const need = Math.max(...why.map(lineW));
    if (need > room) { const fs = parseFloat(getComputedStyle(why[0]).fontSize) * room / need; why.forEach((s) => { s.style.fontSize = fs.toFixed(2) + 'px'; }); }
    kashidaFit(why);
  }
}

/* ------------------------------------------------------------------ story UI */
const UI = Object.fromEntries([...document.querySelectorAll('.ui')].map((el) => [el.dataset.ui, el]));
const specItems = {
  C: [UI.specsC.querySelector('.stat'), ...UI.specsC.querySelectorAll('.spec-list li')],
  V: [UI.specsV.querySelector('.stat'), ...UI.specsV.querySelectorAll('.spec-list li')],
};
const uiCache = new Map();
const scrim = document.querySelector('.scrim-specs');
function setUI(el, o, dy = 18) {
  const prev = uiCache.get(el);
  if (prev !== undefined && Math.abs(prev - o) < 0.002) return;
  uiCache.set(el, o);
  el.style.opacity = o.toFixed(3);
  el.style.visibility = o > 0.01 ? 'visible' : 'hidden';
  el.style.transform = `translateY(${((1 - o) * dy).toFixed(1)}px)`;
}
function setSpecs(which, u, start, step) {
  const items = specItems[which];
  let active = 0;
  const os = items.map((it, i) => ramp(u, start + i * step, start + i * step + step * 0.8));
  os.forEach((o, i) => { if (o > 0.5) active = i; });
  items.forEach((it, i) => {
    const o = os[i];
    if (i === 0) { it.dataset.o = o; return; } // the stat's opacity/position are set once below
    // the current line is fully clear; the lines before and after it sit at half strength
    it.style.opacity = i === active ? '1' : '0.5';
    it.classList.toggle('is-active', i === active);
    it.style.transform = `translateY(${((1 - o) * 6).toFixed(1)}px)`;
  });
  {
    // the whole column scrolls up inside its box so the active line stays in view (stat leaves first)
    const box = which === 'C' ? UI.specsC : UI.specsV, it = items[active];
    const kids = [...box.children], ol = box.querySelector('.spec-list');
    // layout position of the active line inside the box (independent of the transforms we set)
    const pos = active ? (it.getBoundingClientRect().top - ol.getBoundingClientRect().top) + ol.offsetTop : 0;
    const shift = active ? Math.max(0, pos + it.offsetHeight - box.clientHeight + 8) : 0;
    kids.forEach((k) => { if (k !== items[0]) k.style.transform = `translateY(${-shift}px)`; });
    items[0].style.transform = `translateY(${-shift}px)`;
    // whatever scrolls above the box fades out instead of being cut
    items[0].style.opacity = shift > 0 ? '0' : clamp01(+items[0].dataset.o || 0).toFixed(3); // the big number leaves as soon as the list scrolls (CSS fade)
    kids.forEach((k) => { if (k.tagName === 'P') k.style.opacity = clamp01((k.offsetTop - shift) / 24).toFixed(3); });
    const olTop = ol.getBoundingClientRect().top;
    items.slice(1).forEach((li) => { const top = (li.getBoundingClientRect().top - olTop) + ol.offsetTop - shift; if (top < 24) li.style.opacity = (clamp01(top / 24) * (li.classList.contains('is-active') ? 1 : 0.5)).toFixed(3); });
  }
}

const veo = document.getElementById('veoTag');
const VEO = [
  [3.55, 6.0, 'Veo ▸ مشهد 2: فيلم التفكيك (exploded) — placeholder', true],
  [6.0, 10.6, 'Veo ▸ مشهد 3: لقطة ماكرو لمقبض CRISTAL Pro'],
  [16.6, 18.2, 'Veo ▸ مشهد 4: فيلم تفكيك Venus Legacy — placeholder', true],
  [18.3, 22, 'Veo ▸ مشهد 5: لقطة ماكرو لمقبض Venus Legacy'],
];
let veoText = '';
function setVeo(text) { if (text === veoText) return; veoText = text; veo.textContent = text; veo.classList.toggle('on', !!text); }

/* ------------------------------------------------------------------ scroll */
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.08, smoothWheel: true, wheelMultiplier: 0.9 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const unitVH = () => (isMobile ? 78 : 90);
let uTarget = 0, u = 0, mode = 'story';
// V9.4: after the CRISTAL heads/zones, the scene holds while three glass cards play real device sessions
const HOLD_AT = 13.0, HOLD = 2.2;
const stSess = document.querySelector('#story .story-sessions');
const stSessHead = stSess && stSess.querySelector('.bfx-st-head'), stSessCards = stSess ? [...stSess.querySelectorAll('.bfx-st')] : [], stSessVids = stSessCards.map((c) => c.querySelector('video'));
function setSessions(h) {   // h: 0–1 through the hold
  if (!stSess) return;
  const off = smooth(ramp(h, 0.78, 0.98)), tIn = smooth(ramp(h, 0.02, 0.2));
  stSess.style.visibility = h > 0 && off < 1 ? 'visible' : 'hidden';
  stSess.style.setProperty('--sk', (tIn * (1 - off)).toFixed(3)); // 12-05 phone: dark bed under the cards fades with them
  stSessHead.style.opacity = (tIn * (1 - off)).toFixed(3); stSessHead.style.transform = `translateY(${((1 - tIn) * 24 - off * 24).toFixed(1)}px)`;
  stSessCards.forEach((el, i) => {
    const k = smooth(ramp(h, 0.05 + i * 0.06, 0.26 + i * 0.06)), o = k * (1 - off);
    el.style.opacity = o.toFixed(3);
    el.style.transform = `perspective(1100px) translateY(${((1 - k) * 70 - off * 40).toFixed(1)}px) rotateY(${((1 - k) * (1 - i) * 28).toFixed(2)}deg) rotateX(${((1 - k) * 12).toFixed(2)}deg) scale(${(0.88 + 0.12 * k - off * 0.06).toFixed(4)})`;
  });
  const play = h > 0 && off < 1;
  stSessVids.forEach((v) => {
    if (play) { if (!v.src && v.dataset.src) v.src = v.dataset.src; if (v.paused) { v.muted = true; v.play().catch(() => {}); } }
    else if (!v.paused) v.pause();
  });
}
ScrollTrigger.create({
  trigger: '#story', start: 'top top', end: () => '+=' + Math.round((UNITS + HOLD) * unitVH() / 100 * innerHeight), pin: true,
  onUpdate: (self) => {
    const raw = self.progress * (UNITS + HOLD);
    uTarget = raw < HOLD_AT ? raw : raw < HOLD_AT + HOLD ? HOLD_AT : raw - HOLD;
    setSessions(ramp(raw, HOLD_AT, HOLD_AT + HOLD));
  },
});

// lazy video: load + play only while visible (muted, no autoplay when reduced motion)
const vio = new IntersectionObserver((ents) => ents.forEach((e) => {
  const v = e.target;
  if (e.isIntersecting) {
    if (!v.src && v.dataset.src) v.src = v.dataset.src;
    v.muted = true;
    if (!reduced && !lbOpen) v.play().catch(() => {});
  } else v.pause();
}), { rootMargin: '0px 200px' });
document.querySelectorAll('.holo video').forEach((v) => vio.observe(v));

/* London build: no products / dive sections on this page */
function renderDive() {}
// solid glass header once the page scrolls like a normal page (text must never show through it)
let veoProducts = false;
function setVeoProducts(on) { veoProducts = on; }

{ /* 12-05 owner: the four «وش يميزنا» cards switch on one by one, like a light */
  const items = [...document.querySelectorAll('.why-list li')];
  items.forEach((li) => li.classList.add('why-off'));
  const lit = (s) => items.forEach((li, i) => li.classList.toggle('why-on', s.progress >= (i + 0.3) / items.length));
  ScrollTrigger.create({ trigger: '.why-list', start: 'top 72%', end: 'bottom 50%', onUpdate: lit, onRefresh: lit });
}
gsap.from('.cta-inner > *', { opacity: 0, y: 26, stagger: 0.09, duration: 0.9, ease: 'power2.out', scrollTrigger: { trigger: '#cta', start: 'top 70%' } });

// canvas mode per section — read from the layout every frame, so jumps (links, back button) never leave a stale mode
const MODES = [['#ba', 'off'], ['#bodyfx', 'off'], ['#story', 'story'], ['#dive', 'dive'], ['#products', 'off'], ['#reviews', 'off'],   /* r20h: #ba moved up under the guarantee → listed in page order */ ['#results', 'results'], ['#why', 'dust'], ['#cta', 'ring']].map(([sel, m]) => [document.querySelector(sel), m]).filter(([el]) => el);   // sections may be absent (live build)
const storySpacer = () => document.querySelector('#story').parentElement;
function currentMode() {
  let m = 'off';   // V9.4: the page opens on the body scene (hook), the story comes second
  for (const [el, name] of MODES) {
    const box = el.id === 'story' && storySpacer().classList.contains('pin-spacer') ? storySpacer() : el;
    if (box.getBoundingClientRect().top <= innerHeight * (name === 'story' ? 0.98 : 0.45)) m = name;   // r20h: the devices scene is already there while it scrolls in (no empty screen after the journey)
  }
  if (m === 'off' && !document.getElementById('journey') && window.__bfxTail && window.__bfxTail()) m = 'story';   // 12-05: with the journey section in between, no device tail   // V9.4: device shows behind the fading body
  return m;
}

/* London build: no results cards on this page */
let lbOpen = false; let openCard = null; function openResultCard() {} function closeResultCard(t) { if (t) t(); }

/* ------------------------------------------------------------------ frame */
const timer = new THREE.Timer(); timer.connect(document);
let tIdle = 0;
const W4 = new THREE.Vector4(1, 0, 0, 0);
const camLook = new THREE.Vector3();
const free = { pos: new THREE.Vector3(0, 0.4, 9), look: new THREE.Vector3(0, 0.2, 0), w: new THREE.Vector4(1, 0, 0, 0), op: 0.6, warm: 0, shiftX: 0, shiftY: 0 };

function setView(sx, sy) {
  const w = VW(), h = innerHeight;
  camera.setViewOffset(w, h, sx * w, sy * h, w, h);
}
function fitDistance() { const a = VW() / innerHeight; return a < 1 ? Math.min(1.9, Math.max(1, 0.74 / a)) : 1; }

// The device is always the whole, untouched photo. focus 0..1: hero close-up (the photo goes dark and soft,
// the real handle — same pixels — gets the 2.5D light on top).
function updateDevice(dev, vis, dim, focus, heroT) {
  dev.g.visible = vis > 0.002;
  if (!dev.g.visible) return;
  const fu = dev.full.material.uniforms;
  fu.uOpacity.value = vis;
  fu.uDim.value = dim * (1 - (isMobile ? 0.97 : 0.62) * focus); fu.uBlur.value = 2.5 * focus;
  dev.full.visible = fu.uDim.value > 0.03;
  [dev.rest, ...dev.parts].forEach((m) => { m.visible = false; m.position.copy(m.userData.base); });
  const h = dev.hero, on = focus > 0.0005;
  h.group.visible = on;
  if (!on) return;
  h.group.position.copy(h.part.position).add(new THREE.Vector3(0, 0, 0.02));
  const hu = h.face.material.uniforms;
  hu.uDim.value = dim; hu.uFx.value = focus;
  const a = heroT * 2.2 + (reduced ? 0 : tIdle * 0.15);
  hu.uLight.value.set(Math.cos(a) * 0.8, 0.35 + Math.sin(a) * 0.45);
  hu.uSweep.value = ((heroT * 0.55 + (reduced ? 0 : tIdle * 0.06)) % 1) * 2.4 - 0.5;
  hu.uParallax.value.set((camera.position.x - h.group.position.x) * 0.02, (camera.position.y - h.group.position.y) * 0.02);
  h.group.rotation.y = Math.sin(heroT * 1.6) * 0.1 * focus;
  h.glow.material.uniforms.uAmt.value = 0.38 * focus * dim;
  h.shadow.material.uniforms.uOpacity.value = 0.55 * focus;
}
function frame() {
  timer.update();
  const dt = Math.min(timer.getDelta(), 0.05);
  if (!reduced) tIdle += dt;
  u = damp(u, uTarget, 9, dt);
  if (Math.abs(u - uTarget) < 0.0005) u = uTarget;
  pU.uTime.value = tIdle;

  const prevMode = mode;
  mode = currentMode();
  if (mode !== 'story' && prevMode === 'story') { hideLabels('C'); hideLabels('Z'); hideLabels('V'); Object.values(UI).forEach((el) => setUI(el, 0)); scrim.style.opacity = 0; }
  if (mode === 'dive') { if (prevMode !== 'dive') { hideLabels('C'); hideLabels('Z'); hideLabels('V'); } renderDive(); return; }
  if (mode === 'off') { if (prevMode !== 'off') { hideLabels('C'); hideLabels('Z'); hideLabels('V'); setVeo(veoProducts ? 'Veo ▸ مشهد 6: المنتجات — منتج في كل مشهد' : ''); } return; }
  const k = fitDistance();

  if (mode === 'story') {
    // camera
    const c = camAt(u, isMobile ? CAM_M : CAM_D);
    camLook.set(...c.l);
    camera.position.set(...c.p).sub(camLook).multiplyScalar(k).add(camLook);
    camera.lookAt(camLook);
    setView(c.s[0], c.s[1]);

    // garage + light
    const envVis = Math.min(1, win(u, ...T.envA) + win(u, ...T.envB));
    const light = (0.32 + 0.68 * ramp(u, ...T.light)) * (u > 14 ? 0.85 : 1);
    envUniforms.uLight.value = light; envUniforms.uVis.value = envVis;
    const warm = ramp(u, ...T.warm);
    envUniforms.uTint.value.copy(MINT).lerp(CORAL, warm);
    garage.visible = envVis > 0.002;
    // neon tubes step back while text or labels are on screen, so no light line runs through the words
    const textOn = Math.max(win(u, ...T.cTitle), win(u, ...T.cLabels), win(u, ...T.vTitle), win(u, ...T.vLabels), win(u, ...T.cExplodeUI), win(u, ...T.vExplodeUI), isMobile ? 1 - ramp(u, ...T.heroOut) : 0);
    const textCalm = 1 - 0.95 * textOn;
    // phone wide shot of the sheet (V6): the ceiling tubes (i < 3) would cut across the frame edge-on, so they rest
    const wideM = isMobile ? win(u, 0.6, 0.98, 2.7, 2.95) : 0;
    tubeTextCheck();
    const flickIdx = Math.floor(tIdle / 7.5) % tubes.length, flickPh = tIdle % 7.5; // one tube, a short soft flicker every 7.5 s
    tubes.forEach((m, i) => {
      const on = clamp01((u - m.userData.on) / 0.12);
      const flick = on > 0 && on < 1 && !reduced ? (Math.sin(tIdle * 60 + i) > 0 ? 1 : 0.25) : 1;
      const idle = !reduced && i === flickIdx && flickPh < 0.45 ? (Math.sin(flickPh * 70) > -0.2 ? 1 : 0.55) : 1;
      m.userData.dim = damp(m.userData.dim, m.userData.dimT ?? 1, 8, dt);   // a tube behind any visible text steps back
      const lvl = (u < 3 ? on * flick : 1) * idle * envVis * textCalm * (i < 3 ? 1 - wideM : 1) * m.userData.dim;
      const mu = m.material.uniforms, ru = m.userData.refl.material.uniforms;
      mu.uCol.value.setRGB(0.92, 1, 0.97).lerp(CORAL, warm * 0.45); ru.uCol.value.copy(mu.uCol.value);
      mu.uR.value = isMobile ? 0.05 : 0.04; ru.uR.value = mu.uR.value;
      mu.uLvl.value = lvl; ru.uLvl.value = lvl * light;
      m.visible = m.userData.refl.visible = lvl > 0.003;
    });
    hlU.value.copy(MINT).lerp(CORAL, warm).multiplyScalar(0.16 * light * envVis); // fixed neon side light on device + sheet

    // CRISTAL: official turntable spins (u 2.35–3.5), a light flash cuts to the photo layers, which then explode;
    // the camera goes to the rail, and the official applicator comes in big.
    const ttOn = u < T.swap[2];
    turntable.visible = ttOn && u > T.turn[0];
    turntable.material.uniforms.uOpacity.value = ramp(u, T.turn[0], T.turn[1]);   // the studio glow comes in behind the photo first
    turntable.material.uniforms.uDim.value = 0.16 + 0.8 * light;                  // same exposure as the photo
    // light-line wipe photo → turntable (reset after the turntable: the photo is used again later)
    { const w = ramp(u, ...T.wipe); wipeU.value = u < T.wipe[0] || !ttOn ? -9 : u >= T.wipe[1] ? 9 : lerp(-2.25, 2.3, w);
      lineU.value = win(u, T.wipe[0] - 0.02, T.wipe[0] + 0.03, T.wipe[1] - 0.03, T.wipe[1] + 0.02); }
    if (turntable.visible) setTurntable(clamp01((u - T.turn[2]) / (T.turn[3] - T.turn[2])));
    // exploded film (or the untouched photo as placeholder); light-flash cuts hide every swap of source
    const sr = SEQ.ready;
    if (sr && ((u > T.seqC[0] - 1.2 && u < T.seqC[3]) || (u > T.seqV[0] - 1.2 && u < T.seqV[3]))) seqStartLoading();
    const inSeqC = sr && u >= T.seqC[0] && u < T.seqC[3];
    if (inSeqC) { const p = seqP(u, T.seqC); SEQ.cz.C = ramp(p, 0.12, 0.8); layoutSeqMesh('C'); }
    seqMesh.C.visible = inSeqC && seqShow(seqP(u, T.seqC));
    seqMesh.C.material.uniforms.uDim.value = 0.2 + 0.62 * light; seqMesh.V.material.uniforms.uDim.value = 0.82; // under the bloom threshold
    flashEl.style.opacity = (Math.max(win(u, ...T.swap), sr ? Math.max(win(u, ...T.swapC2), win(u, ...T.swapV1), win(u, ...T.swapV2)) : 0) * 0.85).toFixed(3);
    const fC = ramp(u, T.heroC[0], T.heroC[1]), outC = 1 - ramp(u, T.heroC[2], T.heroC[3]);
    const cardCv = win(u, ...T.cardC);
    // the sheet: frame = cp × (N − 1); the heap stays on the floor and only fades when the turntable takes over
    const cp = clamp01((u - T.cloth[0]) / (T.cloth[1] - T.cloth[0]));
    const clothOp = 1 - ramp(u, ...T.clothOut);
    const cf = clothOp > 0.002 ? clothShow(cp) : -1;
    cloth.visible = cf >= 0;
    cloth.material.uniforms.uOpacity.value = clothOp; cloth.material.uniforms.uDim.value = 0.16 + 0.8 * light;
    // the photo never shows under the covered frames (nor before frame 0 is ready); fallback if the frames fail
    const photoOk = u > T.cloth[1] || cf >= CLOTH_COVERED || (cf < 0 && CLOTH.fail > 0 && cp > 0.15);
    updateDevice(cristal, (u < T.heroC[3] ? 1 : 0) * (photoOk ? 1 : 0) * (ttOn && u >= T.wipe[1] ? 0 : 1) * (seqMesh.C.visible ? 0 : 1), (0.16 + 0.8 * light) * outC * (1 - 0.94 * cardCv), fC, u - T.heroC[0]);
    updateCard(cardC, cardCv, ramp(u, T.cardC[0], T.cardC[1]), u - T.cardC[0], isMobile ? 0.86 : 0.5, isMobile ? 0.3 : 0.55, 1);

    // Venus, then the zoom into its real side handpiece
    const vVis = ramp(u, T.venus[0], T.venus[1]) * (u < T.venus[3] ? 1 : 0);
    const inSeqV = sr && u >= T.seqV[0] && u < T.seqV[3];
    if (inSeqV) { const p = seqP(u, T.seqV); SEQ.cz.V = ramp(p, 0.12, 0.8); layoutSeqMesh('V'); }
    seqMesh.V.visible = inSeqV && seqShow(seqP(u, T.seqV));
    const vIn = ramp(u, T.venus[0], T.venus[1] + 0.3);
    venus.g.scale.setScalar(0.55 + 0.45 * vIn);
    const fV = ramp(u, T.heroV[0], T.heroV[1]), outV = 1 - ramp(u, T.heroV[2], T.heroV[3]);
    const cardV1v = win(u, ...T.cardV1), cardV2v = win(u, ...T.cardV2);
    updateDevice(venus, vVis * (seqMesh.V.visible ? 0 : 1), 0.95 * outV * (1 - 0.94 * Math.max(cardV1v, cardV2v)), fV, u - T.heroV[0]);
    if (seqMesh.V.visible) venus.g.visible = true; // the film lives inside the Venus group
    // after the side-handpiece zoom: the official 4D Body, then DiamondPolar for the face (one at a time, no overlap)
    updateCard(cardV1, cardV1v, ramp(u, T.cardV1[0], T.cardV1[1]), u - T.cardV1[0], isMobile ? 0.5 : 0.3, isMobile ? 0.4 : 0.72, 1);
    updateCard(cardV2, cardV2v, ramp(u, T.cardV2[0], T.cardV2[1]), u - T.cardV2[0], isMobile ? 0.8 : 0.42, isMobile ? 0.36 : 0.6, -1);
    const aC = fC * outC, aV = fV * outV;

    // particles
    const wBody = ramp(u, ...T.body) * (1 - ramp(u, T.tunnel[0], T.tunnel[1]));
    const wTun = win(u, ...T.tunnel), wRing = win(u, ...T.ring);
    const wDust = Math.max(0, 1 - wBody - wTun - wRing);
    W4.set(wDust, wBody, wTun, wRing);
    pU.uW.value.copy(W4);
    pU.uWarm.value = warm * (1 - ramp(u, 18.6, 19.2) * 0.3);
    pU.uOpacity.value = (0.1 + 0.2 * ramp(u, 0.6, 2.5)) * (1 - 0.5 * (aC + aV)) + wBody * 0.55 + wTun * 0.35 + wRing * 0.9;
    pU.uScan.value = BY + ((tIdle * 0.35) % 1) * 3.4;
    pU.uTSpeed.value = reduced ? 0 : 7;
    pU.uSize.value = 3.0 + wBody * 0.6 + wRing * 1.2;
    bloom.strength = 0.5 + wRing * 0.35;

    // UI
    setUI(UI.hero, 1 - ramp(u, ...T.heroOut));
    setUI(UI.cristalTitle, win(u, ...T.cTitle));
    setUI(UI.explodeC, win(u, ...T.cExplodeUI));
    setUI(UI.specsC, win(u, ...T.specsC));
    setUI(UI.zones, win(u, ...T.zones));
    setUI(UI.transit, win(u, ...T.transitUI), 0);
    setUI(UI.venusTitle, win(u, ...T.vTitle));
    setUI(UI.explodeV, win(u, ...T.vExplodeUI));
    setUI(UI.specsV, win(u, ...T.specsV));
    scrim.style.opacity = Math.max(win(u, ...T.specsC), win(u, ...T.specsV)).toFixed(3);
    if (u > 6.8 && u < 10.4) setSpecs('C', u, T.specsCStart, T.specsCStep);
    if (u > 18.6) setSpecs('V', u, T.specsVStart, T.specsVStep);

    scene.updateMatrixWorld();
    const lc = win(u, ...T.cLabels), lz = win(u, ...T.zoneLabels), lv = win(u, ...T.vLabels);
    lc > 0.001 ? layoutLabels('C', lc) : hideLabels('C');
    lz > 0.001 ? layoutLabels('Z', lz) : hideLabels('Z');
    lv > 0.001 ? layoutLabels('V', lv) : hideLabels('V');

    const v = VEO.find(([a, b, , film]) => u >= a && u < b && !(film && SEQ.ready));
    setVeo(v ? v[2] : '');
    // keep "free" camera in sync so other modes start from here
    free.pos.copy(camera.position); free.look.copy(camLook); free.w.copy(W4); free.op = pU.uOpacity.value; free.warm = pU.uWarm.value;
    free.shiftX = c.s[0]; free.shiftY = c.s[1];
  } else {
    // results / why / cta: a calm particle field, ring behind the CTA
    hideLabels('C'); hideLabels('Z'); hideLabels('V');
    setVeo(veoProducts ? 'Veo ▸ مشهد 6: المنتجات — منتج في كل مشهد' : '');
    garage.visible = false; cristal.g.visible = false; venus.g.visible = false; cloth.visible = false; turntable.visible = false; [cardC, cardV1, cardV2].forEach((c) => { c.g.visible = false; }); flashEl.style.opacity = 0;
    const target = mode === 'ring' ? [0, 0, 0, 1] : [1, 0, 0, 0];
    free.w.set(damp(free.w.x, target[0], 3, dt), damp(free.w.y, target[1], 3, dt), damp(free.w.z, target[2], 3, dt), damp(free.w.w, target[3], 3, dt));
    pU.uW.value.copy(free.w);
    free.op = damp(free.op, mode === 'ring' ? 0.55 : 0.45, 3, dt); pU.uOpacity.value = free.op;
    free.warm = damp(free.warm, mode === 'ring' ? 0.35 : 0, 2, dt); pU.uWarm.value = free.warm;
    const tp = mode === 'ring' ? [0, 0, 7.5] : [0, 0.6, 9.5];
    free.pos.set(damp(free.pos.x, tp[0], 2, dt), damp(free.pos.y, tp[1], 2, dt), damp(free.pos.z, tp[2] * k, 2, dt));
    free.look.set(damp(free.look.x, 0, 2, dt), damp(free.look.y, mode === 'ring' ? 0 : 0.6, 2, dt), damp(free.look.z, 0, 2, dt));
    free.shiftX = damp(free.shiftX, 0, 3, dt); free.shiftY = damp(free.shiftY, mode === 'ring' && isMobile ? 0.0 : 0, 3, dt);
    camera.position.copy(free.pos); camera.lookAt(free.look); setView(free.shiftX, free.shiftY);
    pU.uSize.value = 3.0; bloom.strength = 0.5;
  }
  composer.render();
}
renderer.setAnimationLoop(frame);

/* ------------------------------------------------------------------ resize / fonts */
function onResize() {
  isMobile = mqMobile.matches;
  camera.aspect = VW() / innerHeight; camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.25 : 1.5));
  renderer.setSize(VW(), innerHeight); composer.setSize(VW(), innerHeight);
  pU.uPix.value = renderer.getPixelRatio(); cardPix.value = renderer.getPixelRatio();
  if (SEQ.ready) { layoutSeqMesh('C'); layoutSeqMesh('V'); }
  bloom.enabled = !isMobile && !reduced;
  uiCache.clear();
  runJustify(); measureLabels();
}
let rT; addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(onResize, 150); });
// the page scrollbar appears after the pin spacers are added: re-fit when the usable width changes
let lastVW = VW();
new ResizeObserver(() => { if (VW() !== lastVW) { lastVW = VW(); clearTimeout(rT); rT = setTimeout(onResize, 60); } }).observe(document.documentElement);
document.fonts.ready.then(() => { runJustify(); measureLabels(); ScrollTrigger.refresh(); });
runJustify(); measureLabels();

// debug hook for QC screenshots: ?u=7.5 jumps the story
if (params.has('u')) {
  const st = ScrollTrigger.getAll()[0];
  const uq = +params.get('u'), y = st.start + (st.end - st.start) * ((uq <= HOLD_AT ? uq : uq + HOLD) / (UNITS + HOLD));
  setTimeout(() => (lenis ? lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y)), 300);
}
if (params.has('at')) {
  const [id, f] = params.get('at').split(':');
  setTimeout(() => {
    const st = ScrollTrigger.getAll().find((t) => t.trigger && t.trigger.id === id && t.pin);
    const el = document.getElementById(id);
    const y = st ? st.start + (st.end - st.start) * (+f || 0) : el.getBoundingClientRect().top + scrollY + (+f || 0) * el.offsetHeight;
    lenis ? lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y);
  }, 400);
}
window.__rb = { SEQ, get u() { return u; }, ScrollTrigger, lenis, UNITS, scene, cristal, venus, cloth, garage, points, camera, openResultCard, closeResultCard };

/* r21a: «بدون ألم..» — reveal + one width for the four lines */
{ const np = document.getElementById('nopain'); if (np) {
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { np.classList.add('on'); o.disconnect(); } }, { threshold: 0.25 }).observe(np); } }

/* r21f: soft seam journey → story; the fade thins out as the story reaches the top (then the pin starts) */
{ const st = document.getElementById('story'); if (st) { const f = document.createElement('div'); f.className = 'st-topfade'; f.setAttribute('aria-hidden', 'true'); st.prepend(f);
  gsap.fromTo(f, { opacity: 1 }, { opacity: 0, ease: 'none', scrollTrigger: { trigger: st, start: 'top 35%', end: 'top top', scrub: true } }); } }
