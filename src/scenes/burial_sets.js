// burial_sets.js: the sets of ad 155, "Hindus did NOT always BURN their dead" (the 3D style).
//   BK: one riverbank at night (Kashi's sandy east bank, looking west across the Ganga to the lamp-lit ghats). The sky
//       and the water are ad 114's shaders (a sky function shared by the dome and the water, planar reflections),
//       here moonless, with a Milky Way: the Fathers "in the midst of heaven" (RV 10.15.14). On the sand:
//         the pyre (criss-crossed logs, a body in a white shroud with a marigold garland, a big particle fire, sparks,
//           smoke; an ash state for the bone-gathering),
//         the grave (a pit in the sand with the shrouded body in it; a cloth with a red hem that falls over him and
//           turns into the earth of a low mound; the wooden post and a lamp at its head),
//         the urn (a clay pot that takes the bones and is lowered into a small round pit and covered),
//         the river's edge (a copper lota pouring ash and petals into the water, floating diyas),
//         a child's small grave with flowers, a sannyasi's samadhi (a stone platform, a linga, saffron cloth, danda,
//           kamandalu, a lamp),
//         the Fathers' lights (sparks that rise from the fire, pale lights from the earth, all becoming stars).
//   HV: a yagna (src/cine3d_havan.js) alone in the dark: antyeshti, "the last yagna".
// Units: metres; y up; the camera mostly looks to -z (west, across the river). The sand is at y ≈ .3, the water at 0.
const C3 = (h) => new THREE.Color(h);
const SKY_GLSL = `
  uniform vec3 uZen, uMid, uHor, uSunCol, uSunDir, uDisc, uCloud; uniform float uSunR, uStars, uTime, uHaloK, uMilky;
  float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * vn(p); p = p * 2.03 + 17.; a *= .5; } return s; }
  vec3 skyCol(vec3 d, float disc) {
    float e = d.y;
    vec3 c = mix(uHor, uMid, smoothstep(0., .17, e)); c = mix(c, uZen, smoothstep(.1, .62, e));
    c = mix(c, uHor * .5, smoothstep(0., -.1, e));
    float m = max(dot(d, uSunDir), 0.);
    float azk = pow(max(dot(normalize(d.xz + 1e-5), normalize(uSunDir.xz)), 0.), 6.);
    c += uSunCol * exp(-abs(e - max(uSunDir.y, 0.) * .6) * 9.) * azk * .35 * uHaloK;
    float az = atan(d.x, -d.z);
    float cl = smoothstep(.55, .85, fbm(vec2(az * 3.4 + uTime * .004, e * 30.))) * smoothstep(.02, .07, e) * (1. - smoothstep(.16, .34, e));
    c = mix(c, uCloud, cl * .55);
    // the Milky Way: a band across the sky, mottled, with dark lanes and denser stars
    vec3 ax = normalize(vec3(.42, .5, .76)); float b = dot(d, ax), band = exp(-b * b * 22.), core = exp(-b * b * 90.);
    vec2 mp = vec2(atan(dot(d, normalize(cross(ax, vec3(0., 1., 0.)))), dot(d, normalize(cross(ax, cross(ax, vec3(0., 1., 0.)))))) * 4., b * 9.);
    float mw = (.35 + .65 * fbm(mp * 2.2)) * band + core * .6 * fbm(mp * 4. + 3.);
    mw *= 1. - .75 * smoothstep(.48, .66, fbm(mp * 3.1 + 7.)) * core;
    c += vec3(.52, .56, .78) * mw * uMilky * .3 * smoothstep(.02, .2, e) * (1. - cl);
    if (uStars > 0.) {
      vec2 g = vec2(az * 110., e * 150.); float hh = h21(floor(g));
      float thr = .984 - .02 * band * uMilky;
      c += vec3(.85, .92, 1.) * step(thr, hh) * smoothstep(.3, .05, length(fract(g) - .5)) * smoothstep(.03, .25, e) * uStars * (.55 + .45 * sin(uTime * 2.4 + hh * 60.)) * (1. - cl);
      vec2 g2 = vec2(az * 260., e * 360.); float h2 = h21(floor(g2) + 3.1);
      c += vec3(.8, .86, 1.) * step(.992 - .05 * band * uMilky, h2) * smoothstep(.35, .1, length(fract(g2) - .5)) * smoothstep(.03, .25, e) * uStars * .5 * (1. - cl);
    }
    float ang = acos(clamp(dot(d, uSunDir), -1., 1.));
    float dk = (1. - smoothstep(uSunR * .93, uSunR, ang)) * disc;
    c = mix(c, uDisc + c * .2, dk * (1. - cl * .5));
    return c;
  }`;
// points of light that stay a pixel or more wide at any distance (lamps far away), from ad 110/114
const PTS_VS = `attribute float aSize; attribute vec3 aCol; attribute float aPh; uniform float uScale, uTime, uK, uMin; varying vec3 vC; varying float vA; varying float vK;
void main() { vK = uK; vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv;
  float px = min(aSize * uScale / -mv.z, 26.); vA = clamp(px / uMin, 0., 1.); gl_PointSize = max(px, uMin);
  float tw = .75 + .25 * sin(uTime * (2. + fract(aPh * 7.) * 5.) + aPh * 30.);
  vC = aCol * mix(1., tw, step(.5, fract(aPh * 3.1))); }`;
const PTS_FS = `varying vec3 vC; varying float vA; varying float vK; void main() { vec2 p = gl_PointCoord - .5; float r = length(p); float a = smoothstep(.5, 0., r); a = a * a; gl_FragColor = vec4(vC * a * (.4 + .6 * vA) * vK, 1.); }`;
function lights3(scene, pts, o = {}) {
  const n = pts.length, P = new Float32Array(n * 3), S = new Float32Array(n), C = new Float32Array(n * 3), Ph = new Float32Array(n);
  pts.forEach((p, i) => { P[i * 3] = p[0]; P[i * 3 + 1] = p[1]; P[i * 3 + 2] = p[2]; S[i] = p[3]; const c = new THREE.Color(p[4]); C[i * 3] = c.r * (p[5] ?? 1); C[i * 3 + 1] = c.g * (p[5] ?? 1); C[i * 3 + 2] = c.b * (p[5] ?? 1); Ph[i] = (i * .61803) % 1; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aSize', new THREE.BufferAttribute(S, 1)); g.setAttribute('aCol', new THREE.BufferAttribute(C, 3)); g.setAttribute('aPh', new THREE.BufferAttribute(Ph, 1));
  const U = { uScale: { value: H / 2 / Math.tan(20 * Math.PI / 180) }, uTime: { value: 0 }, uK: { value: 1 }, uMin: { value: o.min ?? 1.6 } };
  const m = new THREE.ShaderMaterial({ vertexShader: PTS_VS, fragmentShader: PTS_FS, uniforms: U, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const pts3 = new THREE.Points(g, m); pts3.frustumCulled = false; scene.add(pts3);
  pts3.set = (t, k = 1) => { pts3.visible = k > .001; U.uTime.value = t; U.uK.value = k; U.uScale.value = H / 2 / Math.tan(CAM3.fov / 2 * Math.PI / 180); };
  return pts3;
}
const LAMP = ['#FFB45A', '#FFA040', '#FFC478', '#FF9A3A'];
const std3m = (col, rough = .85, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: rough, metalness: 0, envMapIntensity: .3, ...o });
const softTex3 = () => tex3('softPuff', 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.5, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const sprite3 = (parent, map, col, o = {}) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: col, transparent: true, opacity: 0, depthWrite: false, fog: false, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending })); if (o.center) s.center.set(...o.center); parent.add(s); return s; };

// ---------- small builders ----------
// a body in a white shroud, lying along x (head at +x), its underside at y 0: a capsule with cloth folds, three jute ties
// and a marigold garland over the chest
const SHROUD_TEX = () => tex3('shroud', 512, 256, (g, w, h) => {
  g.fillStyle = '#EEE8DC'; g.fillRect(0, 0, w, h); const r = lcg(7);
  for (let i = 0; i < 140; i++) { const x = r() * w; g.strokeStyle = `rgba(${r() < .5 ? '150,140,128' : '255,255,250'},${.08 + r() * .14})`; g.lineWidth = 2 + r() * 6; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - .5) * 60, h * .3, x + (r() - .5) * 60, h * .7, x + (r() - .5) * 40, h); g.stroke(); }
  for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(120,110,95,${r() * .05})`; g.fillRect(r() * w, r() * h, 1, 1); }
});
function shroud3(parent, o = {}) {
  const G = new THREE.Group(); parent.add(G);
  const geo = new THREE.CapsuleGeometry(.2, 1.32, 10, 24); geo.rotateZ(Math.PI / 2);
  const P = geo.attributes.position, v = V3();
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i); const x = v.x;
    // narrower at the feet (-x) and the neck; the head a little round; flatter underneath
    const neck = 1 - .28 * Math.exp(-(((x - .5) / .07) ** 2)), feet = 1 - .3 * clamp((-x - .2) / .7), wid = neck * feet * (x > .55 ? .82 : 1);
    v.y *= wid * (v.y < 0 ? .55 : .78); v.z *= wid * .95;
    const fold = .006 * Math.sin(x * 46 + v.z * 9) + .004 * Math.sin(x * 23 - v.y * 30);
    v.y += fold; v.y += .2 * .55; P.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const cloth = new THREE.MeshStandardMaterial({ map: SHROUD_TEX(), color: o.col || '#FFFFFF', roughness: .95, envMapIntensity: .2 });
  mesh3(G, geo, cloth, [0, 0, 0]);
  const jute = std3m('#B08A50', .9);
  for (const x of [-.55, -.1, .42]) { const t = mesh3(G, new THREE.TorusGeometry(.165, .007, 6, 32), jute, [x, .11, 0], { rot: [0, Math.PI / 2, 0] }); t.scale.set(1, x > .3 ? .62 : .7, 1); }
  // the garland: marigolds strung in a U over the chest
  const mari = [std3m('#FF9A10', .7), std3m('#FFC020', .7), std3m('#F06A10', .7)], fg = new THREE.IcosahedronGeometry(.026, 1);
  for (let i = 0; i < 34; i++) { const k = i / 33, a = (k - .5) * Math.PI * 1.15, x = .18 - .32 * Math.cos(a * .9) + .32, z = Math.sin(a) * .15; mesh3(G, fg, mari[i % 3], [x - .12, .245 - .03 * Math.abs(Math.sin(a)), z], { scale: [1, .8, 1], cast: false }); }
  G.scale.setScalar(o.s ?? 1); return G;
}
// a clay lamp with its flame
function diya3(parent, pos, o = {}) {
  const G = new THREE.Group(); G.position.set(...pos); parent.add(G);
  mesh3(G, lathe3([[.0, 0], [.035, .002], [.05, .015], [.056, .03], [.05, .032], [.04, .018], [0, .016]], 20), std3m('#9A4A24', .85), [0, 0, 0], { cast: false });
  const f = flame3(G, [.035, .03, 0], o.k ?? .55, { power: o.power ?? 1.2, range: o.range ?? 3, seed: pos[0] * 7 + pos[2] }); G.flame = f; return G;
}
// a clay pot (the urn), with a lid
const POT = [[0, 0], [.06, .002], [.1, .03], [.13, .1], [.135, .16], [.12, .22], [.085, .26], [.075, .275], [.085, .29], [.078, .3], [.07, .29], [.065, .27], [.06, .2]];
function urn3(parent) {
  const G = new THREE.Group(); parent.add(G);
  const clay = std3m('#B0603A', .82), dark = std3m('#3A1E14', .95);
  mesh3(G, lathe3(POT, 32), new THREE.MeshStandardMaterial({ color: '#B0603A', roughness: .82, side: THREE.DoubleSide }), [0, 0, 0]);
  for (const y of [.13, .17]) mesh3(G, new THREE.TorusGeometry(.134, .004, 6, 40), std3m('#E8D8C0', .9), [0, y, 0], { rot: [Math.PI / 2, 0, 0], cast: false });
  mesh3(G, new THREE.CircleGeometry(.064, 20), dark, [0, .23, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  const lid = new THREE.Group(); G.add(lid);
  mesh3(lid, lathe3([[0, .03], [.05, .028], [.09, .012], [.095, 0], [.088, -.004], [.04, .016], [0, .018]], 28), clay, [0, 0, 0]);
  lid.position.set(0, .3, 0); G.lid = lid;
  // the bones: pale, small, uneven pieces
  const BN = [], bm = std3m('#E8E0CE', .7), rb = lcg(31);
  for (let i = 0; i < 9; i++) { const m = mesh3(G, new THREE.CapsuleGeometry(.008 + rb() * .006, .03 + rb() * .04, 3, 6), bm, [0, 0, 0], { rot: [rb() * 3, rb() * 3, rb() * 3], cast: false }); m.visible = false; m.ph = rb(); BN.push(m); }
  G.bones = BN; return G;
}

// ---------- the pyre's fire (havan3's fire made pyre-sized): flame particles over the logs, standing tongues, halo,
// sparks flying high into the night, smoke; .set(t, { fire 0..1, gold 0..1 }) ----------
function pyreFire3(parent, o = {}) {
  const G = new THREE.Group(); parent.add(G); const L = o.L ?? 1.9, D = o.D ?? .85, TOP = o.top ?? .95;
  const FP = [], fr = lcg(11);
  for (let i = 0; i < 240; i++) { const s = sprite3(G, flameTex3(), '#FFFFFF', { add: true, center: [.5, .3] }); FP.push({ s, x: (fr() - .5) * L, z: (fr() - .5) * D, per: .7 + fr() * .7, ph: fr(), sz: .7 + fr() * .7, seed: fr() * 100 }); }
  const TG = []; for (let i = 0; i < 22; i++) { const s = sprite3(G, havanFlameTex3(i % 3), '#FF9A30', { add: true, center: [.5, .03] }); TG.push({ s, x: (fr() - .5) * L * .9, z: (fr() - .5) * D * .8, seed: fr() * 100 }); }
  const halo = glow3(G, [0, TOP + .6, 0], 6, '#FF7A20', 0), core = glow3(G, [0, TOP + .2, 0], 2.4, '#FFD890', 0);
  const light = new THREE.PointLight('#FF9A40', 0, 26, 1.5); light.position.set(0, TOP + 1, .3); light.castShadow = true; light.shadow.mapSize.set(1024, 1024); light.shadow.bias = -.004; light.shadow.radius = 5; G.add(light);
  const C_HOT = C3('#FFE6B0'), C_MID = C3('#FF8A1E'), C_END = C3('#B8260A'), C_GOLD = C3('#FFE9A8'), tmp = new THREE.Color();
  const NE = 420, eg = new THREE.BufferGeometry(), ePos = new Float32Array(NE * 3), eCol = new Float32Array(NE * 3);
  eg.setAttribute('position', new THREE.BufferAttribute(ePos, 3)); eg.setAttribute('color', new THREE.BufferAttribute(eCol, 3));
  const embers = new THREE.Points(eg, new THREE.PointsMaterial({ map: dotTex3(), size: .07, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); embers.frustumCulled = false; G.add(embers);
  const SM = []; for (let i = 0; i < 26; i++) SM.push(sprite3(G, smokeTex3(), '#8A8078'));
  G.set = (t, s = {}) => {
    const fire = clamp(s.fire ?? 1), gold = clamp(s.gold ?? 0); G.visible = fire > .002;
    FP.forEach((f, i) => {
      const k = frac(t / f.per + f.ph), sw = vnoise(t * 1.6 + f.seed, 1) * .12 * k;
      const Hh = (1.5 + .6 * vnoise(t * 1.1 + i * .07, 2)) * fire, w = .34 * f.sz * (1 - .7 * k) * (.5 + .5 * fire);
      f.s.position.set(f.x * (1 - .45 * k) + sw + k * .12, TOP - .3 + k * Hh, f.z * (1 - .5 * k) + sw * .4);
      f.s.scale.set(w, w * (1.7 + .9 * k), 1); f.s.material.rotation = vnoise(t * 2.4 + f.seed, 3) * .3;
      tmp.copy(k < .35 ? C_HOT : C_MID).lerp(k < .35 ? C_MID : C_END, k < .35 ? k / .35 : (k - .35) / .65); if (gold) tmp.lerp(C_GOLD, gold * (1 - k) * .8);
      f.s.material.color.copy(tmp); f.s.material.opacity = fire * Math.pow(Math.sin(Math.min(1, k * 1.15) * Math.PI), .6) * .16;
    });
    TG.forEach((g) => { const n = vnoise(t * 3 + g.seed, 4); g.s.position.set(g.x, TOP - .35, g.z); g.s.scale.set(.45 * (.5 + .5 * fire), Math.max(.001, 1.05 * fire * (.8 + .3 * n)), 1); g.s.material.rotation = n * .14; g.s.material.color.set(gold ? '#FFC860' : '#FF9A30'); g.s.material.opacity = .22 * fire; });
    const fl = .85 + .15 * vnoise(t * 8, 4);
    halo.material.opacity = .1 * fire * fl; core.material.opacity = .14 * fire * fl; halo.material.color.set(gold ? '#FFB050' : '#FF7A20');
    light.intensity = 28 * fire * fl * (s.light ?? 1);
    for (let i = 0; i < NE; i++) {
      const per = 2.4 + hash(i) * 3, age = frac(t / per + hash(i + 7)) * per, x0 = (hash(i + 3) - .5) * L, z0 = (hash(i + 5) - .5) * D, v = .9 + hash(i + 9) * 1.6;
      ePos[i * 3] = x0 + Math.sin(age * 1.7 + i) * .25 * age + age * .25; ePos[i * 3 + 1] = TOP + age * v + age * age * .15; ePos[i * 3 + 2] = z0 + Math.cos(age * 1.5 + i) * .2 * age;
      const a = fire * (s.ember ?? 1) * clamp(age * 4) * clamp(1 - age / per) * (hash(i + 11) < .5 ? 1 : .55);
      eCol[i * 3] = a; eCol[i * 3 + 1] = a * (.45 + .3 * hash(i + 13)); eCol[i * 3 + 2] = a * .14;
    }
    eg.attributes.position.needsUpdate = true; eg.attributes.color.needsUpdate = true;
    SM.forEach((m, i) => { const per = 5 + hash(i + 20) * 3, age = frac(t / per + hash(i + 21)) * per, k = age / per;
      m.position.set((hash(i + 22) - .5) * L * .6 + k * 1.6, TOP + 1.2 + k * 7, (hash(i + 23) - .5) * .6 - k * .8); m.scale.setScalar(.8 + k * 4.5);
      m.material.opacity = fire * (s.smoke ?? .5) * .2 * Math.sin(k * Math.PI); m.material.color.set('#5A524C'); m.material.rotation = i + t * .15; });
  };
  return G;
}

// ---------- the Fathers' lights: sparks that rise from a place and spiral up to become stars ----------
// rise3(parent, from, col, n): .set(t, age, k): age seconds since they left (each light leaves a little after the last)
function rise3(parent, from, col, n = 46, o = {}) {
  const R = []; for (let i = 0; i < n; i++) { const head = glow3(parent, from, .5, col, 0), tr = []; for (let k = 1; k <= 4; k++) tr.push(glow3(parent, from, .3, col, 0)); R.push({ head, tr }); }
  const at = (i, a) => { const sp = (o.sp ?? 2.4) + hash(i + 40) * 1.6, h = .4 + a * sp + a * a * 1.4, r = (.2 + a * .9) * (o.wide ?? 1), ang = a * 1.4 + i * 2.39;
    return [from[0] + Math.cos(ang) * r + a * (o.drift ?? 0), from[1] + h, from[2] + Math.sin(ang) * r - a * .6]; };
  const set = (t, age, k = 1) => R.forEach((r, i) => {
    const a0 = age - i * (o.gap ?? .06), on = k > 0 && a0 > 0, p = on ? at(i, a0) : from, h = p[1] - from[1];
    const f = on ? clamp(a0 * 3) * (1 - .55 * clamp((h - 14) / 30)) : 0;
    r.head.position.set(...p); r.head.scale.setScalar((.28 + .14 * hash(i + 41)) * (1 + h * .02)); r.head.material.opacity = k * f * (.75 + .25 * Math.sin(t * 9 + i));
    r.tr.forEach((g, j) => { const q = on ? at(i, Math.max(0, a0 - (j + 1) * .05)) : from; g.position.set(...q); g.scale.setScalar((.24 - j * .04) * (1 + h * .02)); g.material.opacity = k * f * (.4 - j * .08); });
  });
  return { set };
}

// ======================================================================================================
// BK: the riverbank
// ======================================================================================================
const WL = -.9;   // the river's surface: below the bank (and below the deepest pit, which the reflection pass would clip)
const BK = (() => {
  const S = new THREE.Scene();
  S.fog = new THREE.Fog('#121A3A', 80, 900);
  const PAL = {
    // a moonless night: deep blue-black, the horizon warmed by the ghats, the Milky Way overhead
    night: { zen: '#030722', mid: '#121A46', hor: '#4A3050', sun: '#B8B0D8', disc: [1.7, 1.64, 1.5], deep: '#04050E', cloud: '#1A1A38', hemiS: '#7080C0', hemiG: '#2A2018', hemiK: .8, key: '#A8B4EC', keyK: .7, fillK: .85, stars: .8, milky: .7, halo: .7, fog: '#1C1830', exp: 1.3 },
    // the blue before dawn: the bone-gathering, the river, the samadhi
    predawn: { zen: '#0A1430', mid: '#2A3A70', hor: '#B07A70', sun: '#FFB080', disc: [1.2, 1.18, 1.1], deep: '#0A1020', cloud: '#2A2C50', hemiS: '#7A8CC8', hemiG: '#3A2E2A', hemiK: .8, key: '#A8B4E8', keyK: .4, fillK: .5, stars: .35, milky: .25, halo: .9, fog: '#4A4664', exp: 1.08 },
  };
  const NUMK = ['hemiK', 'keyK', 'fillK', 'stars', 'milky', 'halo', 'exp'], COLK = ['zen', 'mid', 'hor', 'sun', 'deep', 'cloud', 'hemiS', 'hemiG', 'key', 'fog'];
  for (const p of Object.values(PAL)) for (const k of COLK) p[k] = C3(p[k]);
  const CUR = { disc: [0, 0, 0] }; for (const k of COLK) CUR[k] = new THREE.Color();
  const blend = (a, b, k) => { const A = PAL[a], B = PAL[b || a]; k = b ? clamp(k) : 0; for (const c of COLK) CUR[c].copy(A[c]).lerp(B[c], k); for (const n of NUMK) CUR[n] = lerp(A[n], B[n], k); CUR.disc = A.disc.map((v, i) => lerp(v, B.disc[i], k)); return CUR; };

  // ---------- light ----------
  const hemi = new THREE.HemisphereLight('#5A6CA8', '#1A1620', .5); S.add(hemi);
  const key = new THREE.DirectionalLight('#9AB0E8', .5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 140 }); key.shadow.bias = -.0005; key.shadow.radius = 3; S.add(key, key.target);
  const fill = new THREE.DirectionalLight('#8C9CD8', .2); fill.position.set(10, 14, 30); S.add(fill, fill.target); fill.target.position.set(0, 0, 0);

  // ---------- the sky and the water (ad 114's) ----------
  const U = { uZen: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSunCol: { value: new THREE.Color() }, uSunDir: { value: V3(0, .2, -1).normalize() }, uDisc: { value: V3() }, uCloud: { value: new THREE.Color() },
    uSunR: { value: .03 }, uStars: { value: 0 }, uTime: { value: 0 }, uHaloK: { value: 1 }, uMilky: { value: 1 } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
    vertexShader: 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position * 1000., 1.); gl_Position.z = gl_Position.w * .99999; }',
    fragmentShader: `${SKY_GLSL} varying vec3 vD; void main() { gl_FragColor = vec4(skyCol(normalize(vD), 1.), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
  dome.renderOrder = -10; dome.frustumCulled = false; S.add(dome);
  const RT = new THREE.WebGLRenderTarget(W / 2, H / 2, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const UW = { ...U, tRefl: { value: RT.texture }, uRes: { value: new THREE.Vector2(W, H) }, uDeep: { value: new THREE.Color() }, uFog: { value: new THREE.Color() }, uCalm: { value: 1 }, uReflK: { value: .85 }, uFogD: { value: V3(160, 900, .85) } };
  const water = new THREE.Mesh(new THREE.PlaneGeometry(4000, 2997), new THREE.ShaderMaterial({ uniforms: UW,
    vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `${SKY_GLSL} varying vec3 vW; uniform sampler2D tRefl; uniform vec2 uRes; uniform vec3 uDeep, uFog, uFogD; uniform float uCalm, uReflK;
      void main() {
        vec3 V = normalize(vW - cameraPosition); float d = length(vW - cameraPosition);
        vec2 p = vW.xz; float t = uTime;
        vec2 q1 = p * vec2(.9, 2.2) + vec2(t * .22, t * .35), q2 = p * vec2(2.7, 6.) + vec2(-t * .45, t * .6);
        float hx = fbm(q1 + vec2(.12, 0.)) - fbm(q1 - vec2(.12, 0.)) + .5 * (fbm(q2 + vec2(.12, 0.)) - fbm(q2 - vec2(.12, 0.)));
        float hz = fbm(q1 + vec2(0., .12)) - fbm(q1 - vec2(0., .12)) + .5 * (fbm(q2 + vec2(0., .12)) - fbm(q2 - vec2(0., .12)));
        float amp = uCalm * 1.2 / (1. + d * .012);
        vec3 n = normalize(vec3(hx * amp, 1., hz * amp));
        vec3 R = reflect(V, n); R.y = abs(R.y) + .002; R = normalize(R);
        vec3 sky = skyCol(R, 1.);
        float F = clamp(.03 + .97 * pow(1. - max(dot(-V, n), 0.), 4.), 0., 1.);
        vec2 suv = gl_FragCoord.xy / uRes;
        vec2 ruv = vec2(suv.x, 1. - suv.y) + vec2(hx * .6, hz * 5.) * .05 * uCalm / (1. + d * .0015);
        vec4 ro = texture2D(tRefl, ruv);
        vec3 refl = sky * (1. - clamp(ro.a, 0., 1.) * uReflK) + ro.rgb * uReflK;
        vec3 col = mix(uDeep, refl, F * .9 + .1);
        col = mix(col, uFog, smoothstep(uFogD.x, uFogD.y, d) * uFogD.z);
        gl_FragColor = vec4(col, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
  water.rotation.x = -Math.PI / 2; water.position.set(0, WL, -1503.5); S.add(water);   // the river only (z < -5): the land and its pits stay dry

  // ================= the far bank: Kashi's ghats, lamp-lit, ~110 m away; pyres burning low on one ghat =================
  const KASHI = new THREE.Group(); KASHI.position.set(0, WL, -250); S.add(KASHI);
  const GZ = -46, NS = 22, SH = .42, SD = 1.15;
  const ghatM = stone3({ col: '#B89068', rows: 2, cols: 14, seed: 6, rep: [60, 1], bumpK: 1.2, rough: .9 });
  for (let i = 0; i < NS; i++) block3(KASHI, 520, (i + 1) * SH + 2, SD + (i === NS - 1 ? 60 : 0), ghatM, [0, -2, GZ - i * SD - (SD + (i === NS - 1 ? 60 : 0)) / 2], { cast: false });
  const stepY = (i) => (i + 1) * SH, stepZ = (i) => GZ - i * SD, TOPY = stepY(NS - 1), TOPZ = stepZ(NS - 1) - 2;
  const winTex = tex3('bkWin', 128, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const r = lcg(3); for (let y = 40; y < h - 20; y += 70) for (let x = 14; x < w - 14; x += 38) { if (r() < .6) continue; g.fillStyle = `rgba(255,${160 + r() * 50 | 0},${70 + r() * 40 | 0},${.35 + r() * .45})`; g.beginPath(); g.moveTo(x, y + 26); g.lineTo(x, y + 8); g.arc(x + 6, y + 8, 6, Math.PI, 0); g.lineTo(x + 12, y + 26); g.fill(); } });
  const PAL_COLS = ['#B88A62', '#C8A07A', '#A8766A', '#CDB08A', '#A87450', '#BC9282'];
  const rpk = lcg(29), LAMPK = [];
  for (let x = -260; x < 260;) {
    const w = 12 + rpk() * 20, h = 7 + rpk() * 13, d = 16, col = PAL_COLS[(rpk() * PAL_COLS.length) | 0];
    const m = new THREE.MeshStandardMaterial({ color: col, roughness: .9, emissive: '#FFFFFF', emissiveMap: winTex.rep(w / 9, h / 12), emissiveIntensity: .35 });
    const bz = TOPZ - d / 2 - rpk() * 6;
    block3(KASHI, w - 1, h, d, m, [x + w / 2, TOPY, bz], { cast: false });
    block3(KASHI, w - .2, .6, d + .8, m, [x + w / 2, TOPY + h, bz], { cast: false });
    if (rpk() < .5) { const w2 = w * (.4 + rpk() * .3); block3(KASHI, w2, 3 + rpk() * 4, d * .6, m, [x + w / 2 + (rpk() - .5) * (w - w2), TOPY + h + .6, bz - d * .15], { cast: false }); }
    if (rpk() < .7) for (let k = 0; k < w; k += .7) LAMPK.push([x + k, TOPY + h + .1, TOPZ - 1 - rpk() * .4, .22, LAMP[(rpk() * 4) | 0], 1.1]);
    if (rpk() < .45) { const cx = x + 2, cz = TOPZ - 2, cy = TOPY + h; for (const [dx, dz] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) mesh3(KASHI, new THREE.CylinderGeometry(.12, .12, 2.4, 6), m, [cx + dx, cy + 1.2, cz + dz], { cast: false }); mesh3(KASHI, new THREE.SphereGeometry(1.9, 14, 8, 0, TAU, 0, Math.PI / 2), m, [cx, cy + 2.4, cz], { cast: false }); }
    if (rpk() < .55) { const sh = lathe3([[3.6, 0], [3.4, 3], [2.8, 7], [1.8, 10.5], [.8, 12.5], [.9, 13], [.2, 13.6], [.12, 15], [0, 15.2]], 12); mesh3(KASHI, sh, m, [x + w / 2, TOPY + h, TOPZ - d - 4], { cast: false }); LAMPK.push([x + w / 2, TOPY + h + 15.4, TOPZ - d - 4, .5, '#FFD080', 1.5]); }
    x += w;
  }
  const rd = lcg(97);
  for (let i = 0; i < NS; i++) { if (i % 3 !== 0) continue; for (let x = -255; x <= 255; x += .6 + rd() * .2) { if (rd() < .35) continue; LAMPK.push([x, stepY(i) + .06, stepZ(i) - .12, .16, LAMP[(rd() * 4) | 0], 1.1]); } }
  const LK = lights3(KASHI, LAMPK, { min: 1.15 });
  const KPOOL = []; for (let x = -150; x <= 150; x += 50) { const l = new THREE.PointLight('#FF9A48', 0, 45, 1.3); l.position.set(x, 5, GZ - 6); KASHI.add(l); KPOOL.push(l); }
  // the burning ghat (down river, left): a few pyres, their glow and smoke
  const FAR = []; for (const [x, i] of [[-34, 2], [-29, 3], [-38, 4], [-25, 2]]) { const y = stepY(i), z = stepZ(i) - .5; FAR.push({ g: glow3(KASHI, [x, y + 1.2, z], 9, '#FF7A28', .5), f: glow3(KASHI, [x, y + .5, z], 3.5, '#FFC070', .7), ph: x }); }
  const FSM = []; for (let i = 0; i < 10; i++) FSM.push(sprite3(KASHI, smokeTex3(), '#6A5A58'));
  const FPL = new THREE.PointLight('#FF8A38', 0, 40, 1.2); FPL.position.set(-32, 4, GZ - 4); KASHI.add(FPL);

  // ================= the near bank: sand, a hole cut for each pit =================
  const GY = .3;   // the sand's height round the sets
  const SITE = { pyre: [-1.45, GY, -1.6], grave: [1.6, GY, -1.4], urn: [.15, GY, 1.0], urnSide: [-.45, GY, 1.15], edge: [0, WL, -7.6], child: [-4.6, GY, 2.6], samadhi: [4.8, GY, 2.4] };
  const shoreZ = (x) => -6.2 + .9 * Math.sin(x * .11 + 1) + .5 * Math.sin(x * .37);
  const gH = (x, z) => {
    const s = shoreZ(x), land = ease(clamp((z - s + 1.6) / 2.4));
    let y = lerp(WL - .5, GY + .04 * vnoise(x * .7, 3) * vnoise(z * .7 + 9, 4) + .05 * Math.sin(x * .3 + z * .2), land);
    // flat round the sets
    for (const k of ['pyre', 'grave', 'urn', 'child', 'samadhi']) { const p = SITE[k], r = Math.hypot(x - p[0], z - p[2]); y = lerp(GY, y, ease(clamp((r - 1.6) / 1.4))); }
    return y;
  };
  const gGeo = new THREE.PlaneGeometry(160, 70, 320, 140); gGeo.rotateX(-Math.PI / 2); gGeo.translate(0, 0, 25);
  { const P = gGeo.attributes.position, col = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), y = gH(x, z); P.setY(i, y); const wet = 1 - ease(clamp((y - WL - .05) / .5)), k = lerp(1, .45, wet); col[i * 3] = k; col[i * 3 + 1] = k * .97; col[i * 3 + 2] = k * .94; }
    gGeo.setAttribute('color', new THREE.BufferAttribute(col, 3)); gGeo.computeVertexNormals(); }
  // the pits are real holes in the ground (the triangles over them removed), their ragged edges hidden under flat
  // collars of sand cut exactly to the pit; a sand disc closes the urn's pit when it isn't in the shot
  { const I = gGeo.index.array, P = gGeo.attributes.position, keep = [], [gx, , gz] = SITE.grave, [ux, , uz] = SITE.urn;
    // the ground's cells are .5 m: drop every triangle with a corner near a pit, so none reaches over it (the collars
    // below are cut big enough to cover the ragged ring this leaves)
    const near = (j) => { const x = P.getX(j), z = P.getZ(j); return (Math.abs(x - gx) < 1.52 && Math.abs(z - gz) < .9) || Math.hypot(x - ux, z - uz) < .65; };
    for (let i = 0; i < I.length; i += 3) { if (near(I[i]) || near(I[i + 1]) || near(I[i + 2])) continue; keep.push(I[i], I[i + 1], I[i + 2]); }
    gGeo.setIndex(keep); }
  const sandM = pbr3('sand', { rep: [200, 88], tint: '#C8B8A2', normalK: .7 }); sandM.vertexColors = true; sandM.envMapIntensity = .3;
  const collarM = sandM.clone(); collarM.polygonOffset = true; collarM.polygonOffsetFactor = -1; collarM.polygonOffsetUnits = -2;
  const rectPath = (hx, hz) => { const p = new THREE.Path(); p.moveTo(-hx, -hz); p.lineTo(hx, -hz); p.lineTo(hx, hz); p.lineTo(-hx, hz); p.lineTo(-hx, -hz); return p; };
  // a collar is part of the ground: the ground's material, its uv (the 160 x 70 plane) and dry vertex colour, so no seam shows
  const groundUV = (g, pos) => { const P = g.attributes.position, uv = new Float32Array(P.count * 2), col = new Float32Array(P.count * 3).fill(1);
    for (let i = 0; i < P.count; i++) { const x = P.getX(i) + pos[0], z = P.getZ(i) + pos[2]; uv[i * 2] = (x + 80) / 160; uv[i * 2 + 1] = (60 - z) / 70; }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g; };
  const collar = (outer, hole, pos) => { const sh = new THREE.Shape(outer.getPoints()); sh.holes.push(hole); const g = new THREE.ShapeGeometry(sh, 24); g.rotateX(-Math.PI / 2); if (g.attributes.normal.getY(0) < 0) g.index && g.setIndex(Array.from(g.index.array).reverse()); g.computeVertexNormals(); return mesh3(S, groundUV(g, pos), collarM, pos, { cast: false }); };
  const ground = mesh3(S, gGeo, sandM, [0, 0, 0], { cast: false });
  { const c1 = new THREE.Path(); c1.absarc(0, 0, 1.45, 0, TAU); const h1 = new THREE.Path(); h1.absarc(0, 0, .27, 0, TAU, true);
    collar(rectPath(2.1, 1.5), rectPath(1.02, .4), [SITE.grave[0], GY + .002, SITE.grave[2]]);
    collar(c1, h1, [SITE.urn[0], GY + .002, SITE.urn[2]]); }
  const ULID = mesh3(S, groundUV(new THREE.CircleGeometry(.28, 28).rotateX(-Math.PI / 2), SITE.urn), collarM, [SITE.urn[0], GY + .001, SITE.urn[2]], { cast: false });
  // driftwood, pebbles, a few tufts of kans grass along the bank
  const BANKG = new THREE.Group(); S.add(BANKG);
  { const r = lcg(71), wood = pbr3('bark', { rep: [1, 3], tint: '#7A6A5A' }), peb = std3m('#8A8070', .9), grass = std3m('#6A6A3A', .95, { side: THREE.DoubleSide });
    for (let i = 0; i < 7; i++) { const x = (r() - .5) * 22, z = 4 + r() * 12; if (Math.abs(x) < 6 && z < 5) continue; mesh3(BANKG, new THREE.CylinderGeometry(.04, .06, 1 + r() * 1.5, 7), wood, [x, gH(x, z) + .04, z], { rot: [Math.PI / 2, r() * 3, Math.PI / 2] }); }
    for (let i = 0; i < 140; i++) { const x = (r() - .5) * 26, z = -5 + r() * 18, y = gH(x, z); if (y < GY - .3 || Object.values(SITE).some(p => Math.hypot(x - p[0], z - p[2]) < 2.2)) continue; mesh3(BANKG, new THREE.IcosahedronGeometry(.03 + r() * .05, 0), peb, [x, y + .01, z], { scale: [1, .5, 1], cast: false }); }
    const bl = new THREE.PlaneGeometry(.04, .7); bl.translate(0, .35, 0);
    for (let i = 0; i < 60; i++) { const x = (r() - .5) * 34, z = 3 + r() * 20; if (Math.abs(x) < 7.5 && z < 6) continue; const y = gH(x, z); for (let k = 0; k < 9; k++) mesh3(BANKG, bl, grass, [x + (r() - .5) * .2, y, z + (r() - .5) * .2], { rot: [(r() - .5) * .7, r() * 3, (r() - .5) * .7], scale: [1, .6 + r() * .9, 1], cast: false }); }
  }

  // ================= the pyre =================
  const PY = new THREE.Group(); PY.position.set(...SITE.pyre); S.add(PY);
  const logM = pbr3('bark', { rep: [1, 2], tint: '#F2DCC4', ao: 0 }), charM = std3m('#1A1210', 1, { emissive: '#FF4A10', emissiveIntensity: 0 });
  const LOGS = [], rl = lcg(19), LH = .15;
  for (let layer = 0; layer < 6; layer++) {
    const along = layer % 2 === 0, n = along ? 5 : 8;
    for (let i = 0; i < n; i++) {
      const r = .065 + rl() * .02, len = along ? 2.05 + rl() * .15 : 1.0 + rl() * .1, y = .07 + layer * LH;
      const pos = along ? [(rl() - .5) * .06, y, -.4 + i * .2] : [-.92 + i * .263, y, (rl() - .5) * .06];
      const m = mesh3(PY, new THREE.CylinderGeometry(r, r * 1.05, len, 9), logM, pos, { rot: along ? [0, 0, Math.PI / 2 + (rl() - .5) * .04] : [Math.PI / 2 + (rl() - .5) * .04, 0, 0] });
      LOGS.push(m);
    }
  }
  const PTOP = .07 + 5 * LH + .08;
  const PBODY = shroud3(PY); PBODY.position.set(0, PTOP, 0);
  // two thin logs laid over the body, and kusha grass and flowers scattered on the top
  for (const z of [-.24, .24]) LOGS.push(mesh3(PY, new THREE.CylinderGeometry(.045, .05, 1.9, 8), logM, [0, PTOP + .07, z], { rot: [0, 0, Math.PI / 2] }));
  const ASH = new THREE.Group(); PY.add(ASH);
  { const ashGeo = new THREE.SphereGeometry(1, 40, 16, 0, TAU, 0, Math.PI / 2); const P = ashGeo.attributes.position, v = V3();
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); v.y *= 1 + .25 * vnoise(v.x * 6 + v.z * 3, 2); P.setXYZ(i, v.x, v.y, v.z); } ashGeo.computeVertexNormals();
    const ashTex = tex3('ashT', 512, 512, (g, w, h) => { g.fillStyle = '#A8A29C'; g.fillRect(0, 0, w, h); const r = lcg(4); for (let i = 0; i < 9000; i++) { const c = 60 + r() * 120 | 0; g.fillStyle = `rgba(${c},${c - 6},${c - 10},.5)`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); } for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(20,14,12,${.3 + r() * .5})`; g.fillRect(r() * w, r() * h, 3 + r() * 20, 2 + r() * 5); } });
    const ashM = new THREE.MeshStandardMaterial({ map: ashTex, color: '#D8D2CC', roughness: 1, emissive: '#FF3A08', emissiveMap: tex3('ashE', 256, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const r = lcg(9); for (let i = 0; i < 120; i++) { const x = r() * w, y = r() * h, rr = 2 + r() * 9, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(255,200,120,1)'); gr.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); } }), emissiveIntensity: 1.2 });
    mesh3(ASH, ashGeo, ashM, [0, 0, 0], { scale: [1.15, .28, .58] }); ASH.mat = ashM;
    // charred log ends poking out of the ash
    for (let i = 0; i < 7; i++) mesh3(ASH, new THREE.CylinderGeometry(.05, .06, .5 + rl() * .4, 7), charM, [(rl() - .5) * 1.6, .08, (rl() - .5) * .6], { rot: [Math.PI / 2 + (rl() - .5) * .5, rl() * 3, (rl() - .5) * .3] });
  }
  const PFIRE = pyreFire3(PY, { top: PTOP + .1 });
  const PRISE = rise3(S, [SITE.pyre[0], SITE.pyre[1] + 1.4, SITE.pyre[2]], '#FFB850', 50, { drift: .6 });
  const GRISE = rise3(S, [SITE.pyre[0], SITE.pyre[1] + 1.2, SITE.pyre[2]], '#FFE2A0', 60, { sp: 2.8, drift: .3, gap: .045 });
  // embers glowing in the ash
  const AGLOW = glow3(PY, [0, .3, 0], 2.8, '#FF5A18', 0);

  // ================= the grave =================
  const GV = new THREE.Group(); GV.position.set(...SITE.grave); S.add(GV);
  const dirtM = pbr3('dirt', { rep: [2, 1], tint: '#A08870', ao: .3 }), wallM = pbr3('sand', { rep: [3, 1.2], tint: '#B89C80', ao: 0, normalK: 1.2 }), pitFillM = pbr3('sand', { rep: [1, 1], tint: '#A08468', ao: 0 });
  { const [hx, hz] = [1.02, .4], dp = .55;
    mesh3(GV, new THREE.PlaneGeometry(hx * 2, dp), wallM, [0, -dp / 2, -hz], { cast: false });
    mesh3(GV, new THREE.PlaneGeometry(hx * 2, dp), wallM, [0, -dp / 2, hz], { rot: [0, Math.PI, 0], cast: false });
    mesh3(GV, new THREE.PlaneGeometry(hz * 2, dp), wallM, [-hx, -dp / 2, 0], { rot: [0, Math.PI / 2, 0], cast: false });
    mesh3(GV, new THREE.PlaneGeometry(hz * 2, dp), wallM, [hx, -dp / 2, 0], { rot: [0, -Math.PI / 2, 0], cast: false });
    mesh3(GV, new THREE.PlaneGeometry(hx * 2, hz * 2), wallM, [0, -dp, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
    // the dug earth heaped beside the pit (behind it, from the camera)
    const heap = new THREE.SphereGeometry(1, 32, 12, 0, TAU, 0, Math.PI / 2); const P = heap.attributes.position, v = V3();
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); v.y *= 1 + .3 * vnoise(v.x * 5 + v.z * 4, 7); P.setXYZ(i, v.x, v.y, v.z); } heap.computeVertexNormals();
    GV.heap = mesh3(GV, heap, dirtM, [0, -.02, -.95], { scale: [1.2, .34, .42] });
  }
  const GBODY = shroud3(GV); GBODY.position.set(0, -.53, 0);
  const GLIT = new THREE.PointLight('#B8C4F0', 0, 5, 1.2); GLIT.position.set(.3, 1.4, .9); GV.add(GLIT);
  // the cloth that becomes earth: a sheet over the pit (2.6 × 1.3 m, 52 × 26 quads); its shape is computed each frame
  const CW = 2.6, CD = 1.3, CNX = 52, CNZ = 26;
  const clothGeo = new THREE.PlaneGeometry(CW, CD, CNX, CNZ); clothGeo.rotateX(-Math.PI / 2);
  const C0 = Float32Array.from(clothGeo.attributes.position.array);
  const clothTex = tex3('mothercloth', 1024, 512, (g, w, h) => {
    // cream cotton with a red hem along both long edges, a thin gold line inside it, small woven buttis
    g.fillStyle = '#E8DCC0'; g.fillRect(0, 0, w, h); const r = lcg(12);
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < .5 ? '170,150,120' : '255,250,235'},${r() * .12})`; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1); }
    for (const y0 of [0, h - 70]) { g.fillStyle = '#A8201A'; g.fillRect(0, y0, w, 70); g.fillStyle = '#D8A838'; g.fillRect(0, y0 === 0 ? 62 : h - 70, w, 6); for (let x = 10; x < w; x += 34) { g.fillStyle = '#E8B848'; g.beginPath(); g.moveTo(x, y0 + 35 - 14); g.lineTo(x + 9, y0 + 35); g.lineTo(x, y0 + 35 + 14); g.lineTo(x - 9, y0 + 35); g.fill(); } }
    for (let y = 120; y < h - 120; y += 64) for (let x = 30 + (y / 64 % 2) * 32; x < w; x += 64) { g.fillStyle = 'rgba(168,40,30,.55)'; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); }
  });
  const clothM = new THREE.MeshStandardMaterial({ map: clothTex, roughness: .9, side: THREE.DoubleSide, envMapIntensity: .2 });
  const moundM = pbr3('dirt', { rep: [3, 1.5], tint: '#E8CCB0', ao: 0 }); moundM.transparent = true; moundM.polygonOffset = true; moundM.polygonOffsetFactor = -2; moundM.polygonOffsetUnits = -2; moundM.side = THREE.DoubleSide;
  const CLOTH = mesh3(GV, clothGeo, clothM, [0, 0, 0]), MOUND = mesh3(GV, clothGeo, moundM, [0, 0, 0]);
  // the post at the mound's head (RV 10.18.13: "let the Fathers keep this pillar firm for thee"), a lamp at its foot,
  // marigolds and kusha on the earth
  const POST = new THREE.Group(); GV.add(POST);
  mesh3(POST, new THREE.CylinderGeometry(.055, .065, 1.0, 9), pbr3('bark', { rep: [1, 2], tint: '#7A6658' }), [1.42, .5, 0]);
  mesh3(POST, new THREE.CylinderGeometry(.075, .075, .05, 9), std3m('#B8801A', .7), [1.42, .82, 0]);
  const GLAMP = diya3(POST, [1.42, 0, .3], { k: .7, power: 6, range: 5 });
  const FLW = new THREE.Group(); GV.add(FLW); { const r = lcg(55), mari = [std3m('#FF9A10', .7), std3m('#FFC020', .7), std3m('#D8301A', .7)], fg = new THREE.IcosahedronGeometry(.03, 1);
    for (let i = 0; i < 60; i++) { const x = (r() - .5) * 2.1, z = (r() - .5) * .7; FLW.add(Object.assign(mesh3(FLW, fg, mari[i % 3], [x, 0, z], { scale: [1, .7, 1], cast: false }), { x0: x, z0: z })); } }
  const clothShape = (fall, earth, t) => {
    // fall 0..1: from held high and billowing to lying over the body in the pit; earth 0..1: the pit filled and a low mound
    const P = clothGeo.attributes.position; const ef = easeIO(fall), ee = easeIO(earth);
    for (let i = 0; i < P.count; i++) {
      const x = C0[i * 3], z = C0[i * 3 + 2];
      const inPit = Math.abs(x) < 1.0 && Math.abs(z) < .38;
      // lying: on the body inside the pit (its top ~ -.92 + .2 · profile), on the sand outside
      const prof = Math.exp(-((z / .19) ** 2)) * ease(clamp((1.0 - Math.abs(x + .02)) / .25)) * (x > .62 ? .75 : 1);
      const edgeK = ease(clamp(Math.min(1.02 - Math.abs(x), .4 - Math.abs(z)) / .12));
      const lie = inPit ? lerp(.005, -.51 + .26 * prof + .02, edgeK) : .01;
      const mound = .02 + .4 * Math.exp(-((z / .4) ** 2)) * (1 - Math.pow(Math.min(1, Math.abs(x) / 1.28), 4)) * ease(clamp((CD / 2 - Math.abs(z)) / .2));
      const hold = .55 + .08 * Math.sin(x * 2.2 + t * 2.4) * Math.cos(z * 3 + t * 1.7) + .12 * Math.cos(x * 1.2);
      const flutter = (1 - ef) * .05 * Math.sin(x * 5 + t * 6) + Math.sin(ef * Math.PI) * .08 * Math.sin(x * 4 - t * 5 + z * 3);
      let y = lerp(hold, lie, ef) + flutter;
      y = lerp(y, mound, ee);
      P.setY(i, y); P.setX(i, x * lerp(.94, 1, ef)); P.setZ(i, z * lerp(.9, 1, ef));
    }
    P.needsUpdate = true; clothGeo.computeVertexNormals();
  };

  // ================= the urn and its small pit =================
  const UR = urn3(S); const UPIT = new THREE.Group(); UPIT.position.set(...SITE.urn); S.add(UPIT);
  mesh3(UPIT, new THREE.CylinderGeometry(.27, .25, .45, 28, 1, true), pbr3('sand', { rep: [2, .6], tint: '#B89C80', ao: 0, normalK: 1.2, mat: { side: THREE.BackSide } }), [0, -.225, 0], { cast: false });
  mesh3(UPIT, new THREE.CircleGeometry(.25, 28), wallM, [0, -.45, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  const UFILL = mesh3(UPIT, new THREE.CircleGeometry(.26, 28), pitFillM, [0, -.45, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  const ULIT = new THREE.PointLight('#FFC890', 0, 1.6, 1.5); ULIT.position.set(.1, .5, .35); UPIT.add(ULIT);
  const UHEAP = mesh3(UPIT, new THREE.SphereGeometry(.3, 24, 10, 0, TAU, 0, Math.PI / 2), pitFillM, [0, -.01, 0], { scale: [1, .25, 1] });
  const DIRT = []; for (let i = 0; i < 60; i++) { const m = mesh3(S, new THREE.IcosahedronGeometry(.012 + hash(i) * .014, 0), pitFillM, [0, -5, 0], { cast: false }); DIRT.push(m); }

  // ================= the river's edge: the lota pouring ash and petals, floating diyas =================
  const EDGE = new THREE.Group(); EDGE.position.set(...SITE.edge); S.add(EDGE);
  const LOTA = new THREE.Group(); EDGE.add(LOTA);
  mesh3(LOTA, lathe3([[0, 0], [.05, .002], [.085, .03], [.1, .08], [.095, .12], [.07, .155], [.045, .17], [.05, .2], [.07, .215], [.072, .222], [.06, .218], [.04, .2]], 32), new THREE.MeshStandardMaterial({ color: '#C8743A', metalness: .55, roughness: .45, envMapIntensity: .5, side: THREE.DoubleSide }), [0, 0, 0]);
  const POUR = []; for (let i = 0; i < 120; i++) POUR.push(sprite3(EDGE, softTex3(), i % 9 ? '#9A948C' : '#E8E0D0'));
  const PETALS = [], pm = [std3m('#FF9A10', .7, { side: THREE.DoubleSide }), std3m('#FFC020', .7, { side: THREE.DoubleSide }), std3m('#C81E3A', .7, { side: THREE.DoubleSide })];
  for (let i = 0; i < 70; i++) PETALS.push(mesh3(EDGE, new THREE.CircleGeometry(.018 + hash(i + 3) * .012, 7), pm[i % 3], [0, -1, 0], { cast: false }));
  const ASHW = []; for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: softTex3(), color: '#B8B2A8', transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; EDGE.add(m); ASHW.push(m); }
  const FDIYA = []; { const r = lcg(81); for (let i = 0; i < 26; i++) { const g = new THREE.Group(); g.position.set((r() - .5) * 14, .0, -1 - r() * 26); EDGE.add(g); mesh3(g, new THREE.CylinderGeometry(.09, .06, .025, 12), std3m('#4A6A2C', .8), [0, .012, 0], { cast: false }); for (let k = 0; k < 5; k++) mesh3(g, new THREE.IcosahedronGeometry(.018, 1), pm[k % 2], [Math.cos(k * 1.3) * .055, .03, Math.sin(k * 1.3) * .055], { cast: false }); FDIYA.push({ g, f: flame3(g, [0, .03, 0], .5, { seed: i * 1.7, power: .7, range: 2.2 }), x0: g.position.x, z0: g.position.z, ph: r() * 6 }); } }

  // ================= a child's grave =================
  const CH = new THREE.Group(); CH.position.set(...SITE.child); S.add(CH);
  { const m = new THREE.SphereGeometry(1, 32, 12, 0, TAU, 0, Math.PI / 2); mesh3(CH, m, pbr3('sand', { rep: [1, 1], tint: '#B09478', ao: 0, normalK: 1.3 }), [0, -.01, 0], { scale: [.55, .13, .3] }); CH.lamp = diya3(CH, [.62, 0, .3], { k: .6, power: 5, range: 4 });
    const r = lcg(66), peb = std3m('#D8D0C0', .8), fl = [std3m('#FFFFFF', .7), std3m('#FFC020', .7), std3m('#FF9A10', .7), std3m('#E85A8A', .7)];
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; mesh3(CH, new THREE.IcosahedronGeometry(.035, 0), peb, [Math.cos(a) * .64, .01, Math.sin(a) * .38], { scale: [1, .55, 1], cast: false }); }
    for (let i = 0; i < 40; i++) { const x = (r() - .5) * .8, z = (r() - .5) * .4, y = .13 * Math.sqrt(Math.max(0, 1 - (x / .55) ** 2 - (z / .3) ** 2)); mesh3(CH, new THREE.IcosahedronGeometry(.028, 1), fl[i % 4], [x, y + .01, z], { scale: [1, .7, 1], cast: false }); }
    // tulsi leaves and a little garland of white jasmine across it
    for (let i = 0; i < 18; i++) { const k = i / 17, x = -.4 + k * .8; mesh3(CH, new THREE.IcosahedronGeometry(.02, 1), fl[0], [x, .12 * Math.sqrt(Math.max(0, 1 - (x / .55) ** 2)) + .02, Math.sin(k * Math.PI) * .06], { cast: false }); }
  }
  // ================= a sannyasi's samadhi: a two-step stone platform, a linga on its pitha, saffron cloth, danda,
  // kamandalu, rudraksha, marigolds, a lamp =================
  const SM2 = new THREE.Group(); SM2.position.set(...SITE.samadhi); SM2.rotation.y = -.5; S.add(SM2);
  { const st = stone3({ col: '#A89A88', rows: 3, cols: 4, seed: 12, rep: [1, 1], bumpK: 1.4, rough: .9 }), st2 = stone3({ col: '#B8AA96', rows: 2, cols: 3, seed: 14, rep: [1, 1], bumpK: 1.2, rough: .85 });
    block3(SM2, 1.5, .22, 1.5, st, [0, 0, 0]); block3(SM2, 1.1, .22, 1.1, st2, [0, .22, 0]);
    const blk = std3m('#2A2826', .45, { envMapIntensity: .5 });
    mesh3(SM2, lathe3([[0, 0], [.2, 0], [.21, .03], [.17, .05], [.17, .1], [.22, .12], [.22, .15], [0, .15]], 32), blk, [0, .44, 0]);
    mesh3(SM2, new THREE.BoxGeometry(.18, .04, .07), blk, [.24, .5, 0]);
    mesh3(SM2, lathe3([[0, 0], [.085, 0], [.085, .16], [.07, .22], [.04, .25], [0, .26]], 32), blk, [0, .59, 0]);
    // tripundra on the linga, a flower on top
    for (const y of [.69, .715, .74]) mesh3(SM2, new THREE.TorusGeometry(.0865, .0045, 4, 24, 1.6), std3m('#F4F0E6', .8), [0, y, 0], { rot: [Math.PI / 2, 0, .8], cast: false });
    mesh3(SM2, new THREE.IcosahedronGeometry(.03, 1), std3m('#FF9A10', .7), [0, .855, 0], { cast: false });
    // the saffron cloth over the upper step's edge, folded
    const saf = new THREE.MeshStandardMaterial({ color: '#E0661A', roughness: .9, side: THREE.DoubleSide });
    const cl = new THREE.PlaneGeometry(1.14, .5, 20, 8); { const P = cl.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i); P.setZ(i, .012 * Math.sin(x * 30) + (y < -.05 ? (-.05 - y) * .02 : 0)); } cl.computeVertexNormals(); }
    const c1 = mesh3(SM2, cl, saf, [0, .44, .552], { cast: false }); c1.rotation.x = 0; c1.scale.set(1, .4, 1); c1.position.y = .34;
    // marigold garland round the pitha
    const mari = [std3m('#FF9A10', .7), std3m('#FFC020', .7)]; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU; mesh3(SM2, new THREE.IcosahedronGeometry(.026, 1), mari[i % 2], [Math.cos(a) * .27, .455, Math.sin(a) * .27], { cast: false }); }
    // the danda (a staff with a saffron flag tied at its top) leaning on the platform; the kamandalu; rudraksha
    const danda = new THREE.Group(); SM2.add(danda); danda.position.set(-.62, 0, -.45); danda.rotation.z = -.16;
    mesh3(danda, new THREE.CylinderGeometry(.018, .022, 1.75, 8), pbr3('bark', { rep: [1, 4], tint: '#B09070' }), [0, .875, 0]);
    const fl = mesh3(danda, new THREE.PlaneGeometry(.22, .3, 6, 4), saf, [.1, 1.6, 0], { cast: false }); SM2.flag = fl;
    mesh3(SM2, lathe3([[0, 0], [.06, .005], [.09, .05], [.088, .1], [.06, .13], [.03, .14], [.025, .16], [.035, .17], [0, .17]], 24), std3m('#3A2A20', .55, { envMapIntensity: .5 }), [.5, .44, -.3]);
    mesh3(SM2, new THREE.TorusGeometry(.07, .006, 6, 24), std3m('#A8601A', .7), [.06, .03 + .44, .45], { rot: [Math.PI / 2, 0, 0], cast: false });
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; mesh3(SM2, new THREE.IcosahedronGeometry(.012, 1), std3m('#6A2A18', .8), [.3 + Math.cos(a) * .09, .45, .3 + Math.sin(a) * .06], { cast: false }); }
    SM2.lamp = diya3(SM2, [.42, .44, .3], { k: .6, power: 2.2, range: 4 });
  }

  // ================= the Fathers' lights from the earth (pale) =================
  const ERISE = rise3(S, [SITE.grave[0], SITE.grave[1] + .4, SITE.grave[2]], '#CFE0FF', 50, { sp: 2.2, drift: -.4 });

  // ---------- the reflection pass ----------
  const rcam = new THREE.PerspectiveCamera(), clip = [new THREE.Plane(V3(0, 1, 0), -WL - .005)], noRefl = [water, dome];
  function refl() {
    rcam.fov = CAM3.fov; rcam.aspect = CAM3.aspect; rcam.near = CAM3.near; rcam.far = CAM3.far;
    if (CAM3.view && CAM3.view.enabled) rcam.setViewOffset(CAM3.view.fullWidth, CAM3.view.fullHeight, CAM3.view.offsetX, CAM3.view.offsetY, CAM3.view.width, CAM3.view.height); else rcam.clearViewOffset();
    rcam.updateProjectionMatrix();
    const p = CAM3.position, f = V3(0, 0, -1).applyQuaternion(CAM3.quaternion), up = V3(0, 1, 0).applyQuaternion(CAM3.quaternion);
    rcam.position.set(p.x, 2 * WL - p.y, p.z); rcam.up.set(up.x, -up.y, up.z); rcam.lookAt(p.x + f.x, 2 * WL - p.y - f.y, p.z + f.z);
    const vis = noRefl.map(m => m.visible); noRefl.forEach(m => m.visible = false);
    const ca = GL3.getClearAlpha(), fogWas = S.fog; S.fog = null;
    GL3.clippingPlanes = clip; GL3.setRenderTarget(RT); GL3.setClearAlpha(0); GL3.clear(); GL3.render(S, rcam);
    GL3.clippingPlanes = []; GL3.setRenderTarget(null); GL3.setClearAlpha(ca); S.fog = fogWas;
    noRefl.forEach((m, i) => m.visible = vis[i]);
  }

  // ---------- one frame ----------
  // o: mood [a, b, k]; pyre { fire, body, logs, ash, gold, smoke, light }; grave { fall, earth, body, post, lamp, flowers };
  //    urn { show, bones 0..9 (how many have dropped in, fractional), down 0..1 (lowered), lid 0..1, fill 0..1 };
  //    pour 0..1 (the lota at the edge pours; its age = o.pourAge); diyas 0..1; rise { p: [age, k], e: [age, k], g: [age, k] };
  //    lamps (the far ghats), calm
  function set(t, o = {}) {
    const [a, b, k] = o.mood || ['night'], P = blend(a, b, k);
    // the moon over the river (west, a little to the right), low; it sets toward dawn
    const el = (o.moonEl ?? (o.dawn ? 9 : 24)) * Math.PI / 180, az = (o.moonAz ?? 14) * Math.PI / 180;
    const md = V3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
    U.uZen.value.copy(P.zen); U.uMid.value.copy(P.mid); U.uHor.value.copy(P.hor); U.uSunCol.value.copy(P.sun); U.uCloud.value.copy(P.cloud);
    U.uSunDir.value.copy(md); U.uDisc.value.set(...P.disc); U.uSunR.value = (o.moonR ?? 2.2) * Math.PI / 180; U.uStars.value = P.stars; U.uTime.value = t; U.uHaloK.value = P.halo; U.uMilky.value = P.milky;
    UW.uDeep.value.copy(P.deep); UW.uFog.value.copy(P.fog); UW.uCalm.value = o.calm ?? .8;
    S.fog.color.copy(P.fog); S.fog.near = o.fogNear ?? 90; S.fog.far = o.fogFar ?? 900;
    // with the pyre out, the moon has to light the bank on its own: lift the sky light and the moon
    const amb = o.amb ?? (1 + 1.5 * (1 - clamp((o.pyre || {}).fire ?? 0)));
    hemi.color.copy(P.hemiS); hemi.groundColor.copy(P.hemiG); hemi.intensity = P.hemiK * (o.hemi ?? 1) * amb;
    key.color.copy(P.key); key.intensity = P.keyK * (.6 + .4 * amb); key.position.copy(md).multiplyScalar(60); key.target.position.set(0, 0, 0);
    fill.intensity = P.fillK * amb;
    // the far ghats
    const lm = o.lamps ?? 1; LK.set(t, lm); KPOOL.forEach((l, i) => l.intensity = 95 * lm * (.9 + .1 * Math.sin(t * 5 + i)));
    FAR.forEach((f) => { const fl = .8 + .2 * vnoise(t * 4 + f.ph, 2); f.g.material.opacity = .5 * fl * lm; f.f.material.opacity = .7 * fl * lm; }); FPL.intensity = 260 * lm;
    FSM.forEach((m, i) => { const per = 7 + hash(i) * 3, age = frac(t / per + hash(i + 3)) * per, kk = age / per; m.position.set(-32 + (hash(i + 5) - .5) * 10 + kk * 8, 4 + kk * 22, GZ - 2); m.scale.setScalar(4 + kk * 14); m.material.opacity = .16 * lm * Math.sin(kk * Math.PI); });
    // the pyre
    const py = o.pyre || {}; const ash = clamp(py.ash ?? 0);
    PY.visible = py.show !== false;
    LOGS.forEach(m => m.visible = ash < .5); PBODY.visible = (py.body ?? 1) > .5 && ash < .5;
    logM.color.set(mixCol('#F2DCC4', '#3A2A20', clamp((py.char ?? 0))));
    ASH.visible = ash >= .5; ASH.mat.emissiveIntensity = .3 * (py.embers ?? 1) * (.8 + .2 * vnoise(t * 2, 5)); AGLOW.material.opacity = ASH.visible ? .18 * (py.embers ?? 1) : 0;
    PFIRE.set(t, { fire: py.fire ?? 0, gold: py.gold ?? 0, smoke: py.smoke ?? .5, light: py.light ?? 1, ember: py.ember ?? 1 });
    // the grave
    const gv = o.grave || {}, fall = clamp(gv.fall ?? 1), earth = clamp(gv.earth ?? 1);
    GV.visible = gv.show !== false;
    const pitOpen = earth < .999; GV.heap.visible = pitOpen;
    GBODY.visible = pitOpen && (gv.body ?? 1) > .5; GLIT.intensity = 9 * (gv.lit ?? 0);
    clothShape(fall, earth, t); CLOTH.visible = fall > .001 && earth < .99; MOUND.visible = earth > .001;
    moundM.opacity = ease(clamp(earth * 1.6)); clothM.opacity = 1;
    POST.visible = (gv.post ?? 1) > .01; POST.scale.set(1, Math.max(.001, gv.post ?? 1), 1); GLAMP.flame.set(t, gv.lamp ?? 1);
    FLW.visible = (gv.flowers ?? 1) > .01; FLW.children.forEach((m, i) => { const yy = .03 + .4 * Math.exp(-((m.z0 / .4) ** 2)) * (1 - Math.pow(Math.min(1, Math.abs(m.x0) / 1.28), 4)); m.position.set(m.x0, yy, m.z0); m.visible = hash(i + 4) < (gv.flowers ?? 1); });
    // the urn
    const u = o.urn || {}; UR.visible = !!u.show; UPIT.visible = UR.visible; ULID.visible = !UR.visible;
    if (UR.visible) {
      const dn = easeIO(clamp(u.down ?? 0)), [sx, , sz] = SITE.urnSide, [hx, , hz] = SITE.urn;
      UR.position.set(lerp(sx, hx, dn), GY + (dn < .5 ? Math.sin(dn * 2 * Math.PI / 2) * .25 : lerp(.25, -.43, (dn - .5) * 2)), lerp(sz, hz, dn));
      UR.rotation.set(0, .3, 0);
      const nb = u.bones ?? 0; UR.bones.forEach((m, i) => { const a = clamp(nb - i); m.visible = a > 0; const fallY = .9 * (1 - a) ** 2; m.position.set(Math.cos(i * 2.4) * .04 * a, .22 + fallY + (1 - a) * .05, Math.sin(i * 2.4) * .04 * a); m.rotation.set(i + a * 3, i * 2, a * 2); if (a >= 1) m.position.y = .2 + (i % 3) * .012; });
      const ld = easeOut(clamp(u.lid ?? 0)); UR.lid.position.set(lerp(.3, 0, ld), lerp(.45, .3, ld), 0); UR.lid.rotation.z = lerp(.6, 0, ld); UR.lid.visible = (u.lid ?? 0) > .01;
      const fill = clamp(u.fill ?? 0); UFILL.position.y = lerp(-.45, -.02, fill); ULIT.intensity = 1.6; UFILL.visible = fill > .01; UHEAP.visible = fill > .97; UHEAP.scale.set(1, .25 * clamp((fill - .97) * 30), 1);
      DIRT.forEach((m, i) => { const per = .5, age = frac(t / per + hash(i + 70)), on = (u.dirt ?? 0) > hash(i + 71); m.visible = on && age < .9; m.position.set(hx + (hash(i + 72) - .5) * .3, GY + .9 - age * age * 1.4, hz + (hash(i + 73) - .5) * .25 + .05); m.rotation.set(t * 3 + i, i, 0); if (m.position.y < GY - .42 + fill * .42) m.visible = false; });
    } else DIRT.forEach(m => m.visible = false);
    // the river's edge: the lota (above, tipping), ash and petals falling and spreading on the water; floating diyas
    const pr = o.pour ?? 0, pa = o.pourAge ?? 0; EDGE.visible = o.edge !== false;
    LOTA.visible = pr > 0; LOTA.position.set(.1, 2.1 + .02 * Math.sin(t), .5); LOTA.rotation.set(0, 0, lerp(.2, 2.1, easeIO(clamp(pr * 1.6))));
    const lip = [LOTA.position.x - .17 * clamp(pr * 2), LOTA.position.y - .02, LOTA.position.z];
    POUR.forEach((s, i) => { const per = .55, age = frac(t / per + hash(i + 90)), on = pr > .25 && hash(i + 91) < clamp((pr - .25) * 3) && pa > .35; s.visible = on; if (!on) return;
      s.position.set(lip[0] - .05 * age + (hash(i + 92) - .5) * .04 * age, lip[1] - age * age * (lip[1] + .05), lip[2] + (hash(i + 93) - .5) * .05 * age); s.scale.setScalar(.03 + age * .05); s.material.opacity = .6 * (1 - age * .7); });
    PETALS.forEach((m, i) => { const t0 = .5 + hash(i + 3) * 2.2, a = pa - t0; if (pr <= 0 || a < 0) { m.position.y = -1; return; }
      const fallT = .5, x0 = lip[0], z0 = lip[2];
      if (a < fallT) m.position.set(x0 + (hash(i + 4) - .5) * .2 * a, lip[1] - (a / fallT) ** 2 * lip[1], z0 + (hash(i + 5) - .5) * .2 * a);
      else { const d = a - fallT; m.position.set(x0 + (hash(i + 4) - .5) * .4 + Math.cos(i) * d * .14 - d * .05, .004, z0 + (hash(i + 5) - .5) * .4 + Math.sin(i * 1.3) * d * .12 - d * .1); }
      m.rotation.set(-Math.PI / 2 + (a < fallT ? a * 6 : 0), 0, i); });
    ASHW.forEach((m, i) => { const t0 = .45 + i * .05, a = pa - t0; if (pr <= 0 || a < 0) { m.material.opacity = 0; return; } const s = .15 + Math.sqrt(a) * (.35 + hash(i) * .3); m.scale.setScalar(s); m.position.set(lip[0] + (hash(i + 30) - .5) * .25 + Math.cos(i * 2.3) * a * .06 - a * .04, .003 + i * .0002, lip[2] + (hash(i + 31) - .5) * .25 - a * .08); m.material.opacity = 0; });
    FDIYA.forEach((d) => { d.g.visible = (o.diyas ?? 0) > 0; d.g.position.set(d.x0 - t * .05, .003 * Math.sin(t * 1.5 + d.ph), d.z0 + t * .02); d.g.rotation.y = t * .1 + d.ph; d.f.set(t, o.diyas ?? 0); });
    // the child's grave, the samadhi
    CH.visible = o.child !== false; CH.lamp.flame.set(t, o.childLamp ?? 1); SM2.visible = o.samadhi !== false; SM2.lamp.flame.set(t, o.samLamp ?? 1);
    { const P2 = SM2.flag.geometry.attributes.position; if (!SM2.flag.P0) SM2.flag.P0 = Float32Array.from(P2.array); for (let i = 0; i < P2.count; i++) { const x = SM2.flag.P0[i * 3], y = SM2.flag.P0[i * 3 + 1]; P2.setZ(i, (x + .11) * .25 * Math.sin(t * 3 + x * 14 + y * 4)); } P2.needsUpdate = true; }
    // the Fathers' lights
    const rs = o.rise || {}; PRISE.set(t, ...(rs.p || [0, 0])); ERISE.set(t, ...(rs.e || [0, 0])); GRISE.set(t, ...(rs.g || [0, 0]));
    return (o.exposure ?? 1) * P.exp;
  }
  return { S, set, refl, SITE, GY, PTOP, gH, KASHI, at: { pyreTop: [SITE.pyre[0], GY + PTOP + .2, SITE.pyre[2]], grave: SITE.grave, post: [SITE.grave[0] + 1.42, GY + .9, SITE.grave[2]] } };
})();

// ======================================================================================================
// HV: the yagna, alone in the dark (antyeshti: the last yagna)
// ======================================================================================================
const HV = (() => {
  const S = new THREE.Scene(); S.background = new THREE.Color('#050304');
  env3(S, 'fire', { k: .25 });
  const hemi = new THREE.HemisphereLight('#6A4A3A', '#0A0605', .25); S.add(hemi);
  mesh3(S, new THREE.CircleGeometry(6, 48), new THREE.MeshStandardMaterial({ color: '#2A2420', roughness: .95 }), [0, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  const HVN = havan3(S, { at: [0, 0, 0] });
  const set = (t, o = {}) => { HVN.set(t, { fire: o.fire ?? 1, flare: o.flare ?? 0, gold: o.gold ?? 0, ladle: o.ladle ?? 0, pour: o.pour ?? 0, lamps: 1, rise: o.rise, smoke: .3 }); return o.exposure ?? 1.1; };
  return { S, set, H: HVN };
})();
