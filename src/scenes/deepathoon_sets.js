// deepathoon_sets.js: the world of "It stayed DARK" (ad 113, the Thiruparankundram Deepathoon), in the 3D style.
//   Thiruparankundram hill, Madurai, from real ground (src/data/tpk_dem.js: SRTM heights at ~11 m round the hill; the
//   summit 314 m, the plain ~140 m), with the terrain, sky, moon, ground-light and gopuram code of ad 110 (deepam_sets.js
//   on ad/110-books123-deepam). On the hill: the Deepa Mandapam by the Uchi Pillaiyar shrine on the north brow above the
//   temple (a white two-storey mandapam, its copper cauldron burning on the terrace, a lit vel beside it, as in the PTI and
//   ANI photos of 24 Nov 2026), and the Deepathoon, a carved stone pillar on the lower west peak (the Division Bench:
//   "on the lower peak of the hill"), ringed by steel barricades and unlit. At the north foot the Subramaniya Swamy
//   temple and its gopuram; the town all round; on Deepam day police lights (red and blue) and torches.
// Positions on the hill are approximate (from the ground model and the reports), not surveyed.
// Units are metres; y up (the plain ~0, the summit ~174); north = -z, east = +x; the origin is the summit.
const AR = { lon: 78.06915, lat: 9.87700, base: 140 };
AR.kx = 111320 * Math.cos(AR.lat * Math.PI / 180); AR.kz = 110600;
AR.xz = (lon, lat) => [(lon - AR.lon) * AR.kx, -(lat - AR.lat) * AR.kz];
const DN = dem3('tpk');
const detail3 = (x, z, y) => { const k = clamp((y - 12) / 60); return (kFbm(x / 30, z / 30, 4) - .5) * (.8 + 5 * k) + (kFbm(x / 7 + 40, z / 7, 3) - .5) * 1.6 * k; };
// the knobs: the Deepathoon's rock (lower west peak), the mandapam's rock (north brow), the temple's ground (north foot)
const xzOf = (lon, lat) => AR.xz(lon, lat);
const DT_XZ = xzOf(78.06795, 9.87686), MD_XZ = xzOf(78.06905, 9.87790), TP_XZ = xzOf(78.06990, 9.87935);
const rawH = (x, z) => DN.at(AR.lon + x / AR.kx, AR.lat - z / AR.kz) - AR.base;
const PADS = [[DT_XZ, rawH(...DT_XZ) + 1.5, 7, 22], [MD_XZ, rawH(...MD_XZ) + 2, 9, 26], [TP_XZ, 9, 110, 70]];
function shape3(x, z, e) {
  let y = e + detail3(x, z, e);
  for (const [[px, pz], py, r0, r1] of PADS) { const d = Math.hypot(x - px, z - pz); if (d < r0 + r1) y = lerp(py, y, ease(clamp((d - r0) / r1))); }
  return y;
}
function arH(x, z) {
  const lon = AR.lon + x / AR.kx, lat = AR.lat - z / AR.kz;
  const inD = lon > DN.lon0 + .0004 && lon < DN.lon1 - .0004 && lat > DN.lat0 + .0004 && lat < DN.lat1 - .0004;
  return inD ? shape3(x, z, DN.at(lon, lat) - AR.base) : 2;
}
const SUMMIT = V3(0, arH(0, 0), 0);
const DT = V3(DT_XZ[0], arH(...DT_XZ), DT_XZ[1]), MD = V3(MD_XZ[0], arH(...MD_XZ), MD_XZ[1]), TP = V3(TP_XZ[0], 9, TP_XZ[1]);
// the hill's middle (for orbits)
const HILLC = V3(-30, 0, -20);

// ---------- the terrain ----------
const AR_GLSL = `
uniform float uHeat, uCrack, uRise, uTime, uWet;
varying vec3 vW; varying vec3 vWN; varying float vHill; varying float vRock;
float ah(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float an(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(ah(i), ah(i + vec3(1,0,0)), f.x), mix(ah(i + vec3(0,1,0)), ah(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(ah(i + vec3(0,0,1)), ah(i + vec3(1,0,1)), f.x), mix(ah(i + vec3(0,1,1)), ah(i + vec3(1,1,1)), f.x), f.y), f.z) * 2. - 1.; }
float af(vec3 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * an(p); p = p * 2.07 + 13.1; a *= .5; } return s; }
float ar(vec3 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * (1. - abs(an(p))); p = p * 2.13 + 7.7; a *= .5; } return s; }
`;
function arTerrainMat3() {
  const m = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: .95, metalness: 0 });
  const U = { uHeat: { value: 0 }, uCrack: { value: 0 }, uRise: { value: 1 }, uTime: { value: 0 }, uWet: { value: 0 } };
  m.userData.U = U;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uRise; varying vec3 vW; varying vec3 vWN; varying float vHill; varying float vRock;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float near0 = 1. - smoothstep(2600., 4200., length(transformed.xz - vec2(0., 0.)));
        vRock = smoothstep(16., 55., transformed.y);
        vHill = smoothstep(16., 55., transformed.y) * near0;
        float yf = min(transformed.y, 30.) - 4.;
        transformed.y = mix(transformed.y, mix(yf, transformed.y, uRise), near0);`)
      .replace('#include <project_vertex>', '#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + AR_GLSL)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      vec3 heatCol = vec3(0.);
      {
        vec3 P = vW; vec3 wn = normalize(vWN); float up = wn.y, hill = vHill, rockK = vRock;
        float n1 = af(P * .0025), n2 = af(P * .012 + 7.), n3 = af(P * .06 + 3.), n4 = af(P * .3 + 11.);
        // the plain: paddy and fields in patches, villages' groves darker, red-brown earth
        vec2 cell = floor(P.xz / vec2(90., 70.) + vec2(n1 * 3.));
        float fld = ah(vec3(cell, 3.));
        vec3 plain = mix(vec3(.16, .2, .09), vec3(.24, .25, .11), fld);
        plain = mix(plain, vec3(.30, .2, .13), smoothstep(.55, .9, ah(vec3(cell, 9.))) * .7);
        plain = mix(plain, vec3(.08, .12, .06), smoothstep(.2, .6, n2) * .55);
        plain *= .85 + .3 * n4;
        // the hill: dark granite and boulders, scrub and grass in the gullies, bare rock on the steep faces and the top
        float steep = 1. - smoothstep(.55, .85, up + n3 * .15);
        vec3 rock = mix(vec3(.17, .14, .12), vec3(.36, .30, .25), clamp(.5 + n3 * .9 + n4 * .4, 0., 1.));
        rock = mix(rock, vec3(.36, .29, .24), smoothstep(.1, .5, n2) * .2);
        vec3 scrub = mix(vec3(.12, .15, .07), vec3(.22, .22, .11), clamp(.5 + n3, 0., 1.));
        float veg = (1. - steep) * smoothstep(-.3, .3, n2 + .25) * (1. - smoothstep(120., 172., P.y + n1 * 30.));
        vec3 hc = mix(rock, scrub, clamp(veg, 0., 1.) * .8);
        float boulder = smoothstep(.62, .8, ar(P * .05 + 5.)) * rockK;
        hc = mix(hc, vec3(.4, .35, .3), boulder * .5);
        diffuseColor.rgb = mix(plain, hc, rockK);
        roughnessFactor = mix(.95, .8, boulder);
        // inner fire: cracks of molten light, and the whole hill red-hot (the pillar cooling into it)
        float cr = ar(P * .011 + vec3(0., uTime * .02, 0.)), cr2 = ar(P * .045 + 19.);
        float crack = smoothstep(.885, .975, cr) * .9 + smoothstep(.91, .985, cr2) * .5;
        float pulse = .8 + .2 * sin(uTime * 3. + n1 * 20.);
        vec3 fire = vec3(1., .32, .05);
        heatCol = fire * uCrack * (crack * 11. * pulse + .015 + .05 * smoothstep(.7, .9, cr)) * hill;
        diffuseColor.rgb *= 1. - .5 * uCrack * hill;
        float hot = uHeat * hill;
        heatCol += mix(vec3(.7, .09, .015), vec3(1.2, .5, .1), crack) * hot * (.35 + 3. * crack) * pulse;
        diffuseColor.rgb *= 1. - .65 * hot;
        vec3 wb = normalize(wn - (.25 * rockK + .05) * vec3(n4 * .5, 0., an(P * .3 + 4.) * .5));
        normal = normalize((viewMatrix * vec4(wb, 0.)).xyz);
      }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += heatCol;');
  };
  return m;
}
// a terrain mesh from a DEM: every `step`th sample; y from the DEM (+ the fine relief); o.drop(x, z) lowers it
function demGeo3(D, step, o = {}) {
  const w = Math.floor((D.w - 1) / step) + 1, h = Math.floor((D.h - 1) / step) + 1, pos = new Float32Array(w * h * 3);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const lon = D.lon0 + (i * step + .5) * D.res, lat = D.lat1 - (j * step + .5) * D.res, [x, z] = AR.xz(lon, lat);
    const e = D.e[Math.min(D.h - 1, j * step) * D.w + Math.min(D.w - 1, i * step)] - AR.base;
    const k = (j * w + i) * 3; pos[k] = x; pos[k + 1] = shape3(x, z, e) - (o.drop ? o.drop(x, z, lon, lat) : 0); pos[k + 2] = z;
  }
  const idx = new Uint32Array((w - 1) * (h - 1) * 6); let n = 0;
  for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i, b = a + 1, c = a + w, d = c + 1; idx[n++] = a; idx[n++] = c; idx[n++] = b; idx[n++] = b; idx[n++] = c; idx[n++] = d; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeVertexNormals(); return g;
}

// ---------- the sky ----------
const SKY_PAL = {
  // zenith, mid, horizon, the sun's glow, stars, nebula
  dusk:  { zen: '#0E1A44', mid: '#2C3A78', hor: '#E8946A', glow: '#FF9A50', stars: .15, neb: 0 },
  blue:  { zen: '#060B26', mid: '#16245A', hor: '#5A4E86', glow: '#D86A48', stars: .55, neb: 0 },
  night: { zen: '#02040E', mid: '#081030', hor: '#1C2448', glow: '#000000', stars: 1, neb: 0 },
  dawn:  { zen: '#1A1E4A', mid: '#7A4A6A', hor: '#FF8A50', glow: '#FFB070', stars: .05, neb: 0 },
  void:  { zen: '#020106', mid: '#05030C', hor: '#0A0610', glow: '#000000', stars: 1, neb: 1 },
};
const SKY_VS = 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position.z = gl_Position.w * .99999; }';
const SKY_FS = AR_GLSL.replace('uniform float uHeat, uCrack, uRise, uTime, uWet;\nvarying vec3 vW; varying vec3 vWN; varying float vHill;', '') + `
uniform vec3 uZen, uMid, uHor, uGlow, uSun, uNebA, uNebB; uniform float uStars, uNeb, uGlowK, uTw, uBright;
varying vec3 vD;
void main() {
  vec3 d = normalize(vD); float h = d.y;
  vec3 c = mix(uHor, uMid, smoothstep(0., .22, h)); c = mix(c, uZen, smoothstep(.18, .9, h));
  if (h < 0.) c = uHor;
  float s = max(dot(d, normalize(uSun)), 0.);
  c += uGlow * uGlowK * (pow(s, 6.) * .9 + pow(s, 40.) * .8) * (1. - smoothstep(-.05, .45, h)) ;
  // stars: cells on the sphere, a few lit, twinkling
  vec3 q = d * 420.; vec3 ci = floor(q); float r = ah(ci);
  float st = 0.;
  if (r > .985) { vec3 f = fract(q) - .5 - (vec3(ah(ci + 1.), ah(ci + 2.), ah(ci + 3.)) - .5) * .6; float b = (r - .985) / .015; st = b * b * smoothstep(.16, 0., length(f)) * (.7 + .3 * sin(uTw * (3. + r * 9.) + r * 80.)); }
  vec3 q2 = d * 900.; vec3 c2 = floor(q2); float r2 = ah(c2 + 7.);
  if (r2 > .993) { vec3 f = fract(q2) - .5; st += .35 * smoothstep(.2, 0., length(f)); }
  c += vec3(.95, .95, 1.) * st * uStars * smoothstep(-.02, .12, h + uNeb);
  // the void's nebula and a faint band of stars
  if (uNeb > 0.) {
    float n = af(d * 2.2 + 3.), n2 = af(d * 5. + 11.);
    float band = exp(-pow(dot(d, normalize(vec3(.3, .2, 1.))) * 3., 2.));
    c += (uNebA * smoothstep(-.1, .6, n) + uNebB * smoothstep(.1, .7, n2) * .7) * uNeb * (.35 + band);
    c += vec3(.8, .8, 1.) * uNeb * band * .04 * (.5 + n2);
  }
  gl_FragColor = vec4(c * uBright, 1.);
}`;
function sky3d(scene) {
  const U = { uZen: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() },
    uSun: { value: V3(-1, .02, .2) }, uStars: { value: 0 }, uNeb: { value: 0 }, uGlowK: { value: 1 }, uTw: { value: 0 }, uBright: { value: 1 },
    uNebA: { value: new THREE.Color('#3A1450') }, uNebB: { value: new THREE.Color('#0E2E5A') } };
  const m = new THREE.ShaderMaterial({ vertexShader: SKY_VS, fragmentShader: SKY_FS, uniforms: U, side: THREE.BackSide, depthWrite: false, fog: false });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1000, 64, 32), m); dome.renderOrder = -2; dome.frustumCulled = false; scene.add(dome);
  // the dome is at infinity: its vertex shader drops the camera's position
  const C = (h) => new THREE.Color(h);
  // set(a, b, k, o): blend palette a → b by k
  dome.set = (a, b = a, k = 0, o = {}) => {
    const A = SKY_PAL[a], B = SKY_PAL[b];
    U.uZen.value.copy(C(A.zen)).lerp(C(B.zen), k); U.uMid.value.copy(C(A.mid)).lerp(C(B.mid), k); U.uHor.value.copy(C(A.hor)).lerp(C(B.hor), k);
    U.uGlow.value.copy(C(A.glow)).lerp(C(B.glow), k); U.uStars.value = lerp(A.stars, B.stars, k) * (o.stars ?? 1); U.uNeb.value = lerp(A.neb, B.neb, k);
    U.uGlowK.value = o.glow ?? 1; U.uBright.value = o.bright ?? 1; if (o.sun) U.uSun.value.set(...o.sun); U.uTw.value = o.t ?? 0;
    return U.uHor.value;
  };
  return dome;
}
// the full moon: a sprite with its seas, far out on a direction; Krittika (the Pleiades) beside it
const moonFullTex3 = () => tex3('moonFull', 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,244,220,.5)'); gr.addColorStop(.42, 'rgba(255,240,210,.12)'); gr.addColorStop(1, 'rgba(255,240,210,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#FFF6E4'; g.beginPath(); g.arc(128, 128, 44, 0, TAU); g.fill();
  g.save(); g.beginPath(); g.arc(128, 128, 44, 0, TAU); g.clip(); g.filter = 'blur(3px)';
  for (const [x, y, r, a] of [[112, 108, 16, .22], [140, 112, 12, .2], [130, 132, 14, .18], [104, 136, 9, .16], [150, 140, 8, .14], [120, 150, 7, .12]]) { g.fillStyle = `rgba(120,118,130,${a})`; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  g.restore();
});
function moon3d(scene) {
  const G = new THREE.Group(); scene.add(G);
  const mo = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonFullTex3(), transparent: true, depthWrite: false, fog: false })); G.add(mo);
  // the Pleiades: six bright and a faint seventh, in their little dipper
  const P = [[0, 0, 1], [.9, .25, .8], [1.5, -.35, .9], [.55, -.7, .75], [1.9, .45, .6], [2.4, -.1, .55], [1.2, .9, .4]];
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(P.flatMap(() => [0, 0, 0]), 3));
  const pl = P.map(([x, y, b]) => { const s = glow3(G, [0, 0, 0], 1, '#CFE0FF', b); s.material.depthTest = true; s.userData = { x, y, b }; return s; });
  // place(az (radians from north, clockwise), alt (radians), o): put both on the sky as seen from the camera
  G.place = (cam, az, alt, o = {}) => {
    const R = 9000, d = V3(Math.sin(az) * Math.cos(alt), Math.sin(alt), -Math.cos(az) * Math.cos(alt));
    G.position.copy(cam.position);
    mo.position.copy(d).multiplyScalar(R); mo.scale.setScalar(R * (o.size ?? .05)); mo.material.opacity = o.moon ?? 1; mo.visible = (o.moon ?? 1) > .01;
    // the cluster: a few degrees up-left of the moon
    const right = V3().crossVectors(d, V3(0, 1, 0)).normalize(), upv = V3().crossVectors(right, d).normalize();
    const c0 = d.clone().multiplyScalar(R).addScaledVector(right, -R * .085).addScaledVector(upv, R * .055), sp = R * (o.spread ?? .012);
    pl.forEach(s => { const u = s.userData; s.position.copy(c0).addScaledVector(right, u.x * sp).addScaledVector(upv, u.y * sp); s.scale.setScalar(R * .006 * (o.starK ?? 1) * (.7 + .5 * u.b)); s.material.opacity = (o.stars ?? 1) * u.b; s.visible = (o.stars ?? 1) > .01; });
    G.visible = true; return { moon: mo.position.clone().add(G.position), krittika: c0.clone().add(G.position) };
  };
  G.visible = false; return G;
}

// ---------- lights on the ground (town, girivalam, villages) ----------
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
  pts3.set = (t, k = 1) => { pts3.visible = k > .001; U.uTime.value = t; U.uK.value = k; U.uScale.value = H / 2 / Math.tan(CAM3.fov / 2 * Math.PI / 180); m.uniforms.uMin.value = (o.min ?? 1.6); };
  pts3.U = U; return pts3;
}
const LAMP = ['#FFB45A', '#FFA040', '#FFC478', '#FF9A3A'], STREET = ['#FFB060', '#FFC890', '#F4E8D0', '#FFD8A0'], FEST = ['#FF5A5A', '#5AC8FF', '#7AFF8A', '#FFE05A', '#FF7AE0'];
// ---------- the temple ----------
const plasterTex3 = (bump) => tex3('plaster' + (bump ? 'B' : 'C'), 256, 256, (g, w, h) => {
  g.fillStyle = bump ? '#808080' : '#D8CCB4'; g.fillRect(0, 0, w, h); const r = lcg(bump ? 4 : 8);
  for (let i = 0; i < 2600; i++) { g.fillStyle = bump ? (r() < .5 ? 'rgba(0,0,0,.25)' : 'rgba(255,255,255,.25)') : (r() < .5 ? `rgba(120,100,80,${r() * .2})` : `rgba(255,250,240,${r() * .2})`); g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); }
  // bands of figures and niches: little vertical bays
  for (let x = 0; x < w; x += 16) { g.fillStyle = bump ? 'rgba(0,0,0,.45)' : 'rgba(70,55,40,.35)'; g.fillRect(x + 3, 60, 10, 120); g.fillStyle = bump ? 'rgba(255,255,255,.4)' : 'rgba(255,245,230,.25)'; g.fillRect(x + 5, 70, 6, 50); }
  g.fillStyle = bump ? 'rgba(255,255,255,.5)' : 'rgba(255,248,236,.3)'; g.fillRect(0, 196, w, 14); g.fillStyle = bump ? 'rgba(0,0,0,.5)' : 'rgba(60,45,30,.4)'; g.fillRect(0, 210, w, 8);
}, bump ? { data: true } : {});
function gopuram3(parent, o) {
  // o: w (along the wall), d (through the gate), h (total), tiers, pos [x, z], rot (y), base (height of the stone base)
  const G = new THREE.Group(); G.position.set(o.pos[0], o.y ?? 0, o.pos[1]); G.rotation.y = o.rot || 0; parent.add(G);
  const stone = new THREE.MeshStandardMaterial({ color: '#B8A890', roughness: .9, map: plasterTex3().rep(2, 1), bumpMap: plasterTex3(true).rep(2, 1), bumpScale: 2 });
  const plaster = new THREE.MeshStandardMaterial({ color: '#E8DCC6', roughness: .85, map: plasterTex3().rep(3, 1), bumpMap: plasterTex3(true).rep(3, 1), bumpScale: 3 });
  const dark = new THREE.MeshStandardMaterial({ color: '#100C0A', roughness: 1 });
  const hb = o.base ?? o.h * .2, w = o.w, d = o.d;
  // the stone base in two storeys, with the gateway through it
  block3(G, w, hb * .5, d, stone, [0, 0, 0]); block3(G, w * .97, hb * .5, d * .97, stone, [0, hb * .5, 0]);
  block3(G, w * 1.03, hb * .05, d * 1.03, stone, [0, hb * .5 - hb * .025, 0]);
  for (const s of [-1, 1]) block3(G, w * .2, hb * .8, .6, dark, [0, 0, s * d / 2], { cast: false });
  // the tiers
  const n = o.tiers, top = o.h * .86, th = (top - hb) / n, edges = [];
  for (let i = 0; i < n; i++) {
    const k = i / n, k1 = (i + 1) / n, tw = w * lerp(.94, .44, k), td = d * lerp(.9, .5, k), y = hb + i * th;
    const tr = mesh3(G, new THREE.BoxGeometry(1, 1, 1), plaster, [0, y + th * .45, 0], { scale: [tw, th * .9, td] });
    tr.geometry.translate(0, 0, 0);
    block3(G, tw * 1.05 + .6, th * .12, td * 1.05 + .6, plaster, [0, y + th * .88, 0]);      // the cornice
    // little pavilions along the front and back edges
    const np = Math.max(3, Math.round(tw / 3.2));
    for (const s of [-1, 1]) for (let p = 0; p < np; p++) {
      const x = (p / (np - 1) - .5) * tw * .92; block3(G, tw / np * .55, th * .45, .9, plaster, [x, y + th * .9, s * (td / 2 + .2)]);
    }
    edges.push({ y: y + th, w: tw * 1.05 + .6, d: td * 1.05 + .6 });
  }
  // the shala roof: a barrel vault along the width, with its gable ends, and the kalashas on the ridge
  const rw = w * lerp(.94, .44, 1) * .95, rd = d * .5 * .5, ry = top;
  const vault = mesh3(G, new THREE.CylinderGeometry(rd, rd, rw, 24, 1, false, 0, Math.PI), plaster, [0, ry, 0], { rot: [0, 0, Math.PI / 2] });
  vault.rotation.set(0, 0, Math.PI / 2); vault.rotateY(-Math.PI / 2);
  for (const s of [-1, 1]) mesh3(G, new THREE.CircleGeometry(rd * 1.25, 24, 0, Math.PI), plaster, [s * rw / 2, ry, 0], { rot: [0, s * Math.PI / 2, 0] });
  const gold = new THREE.MeshStandardMaterial({ color: '#B88A3A', metalness: .5, roughness: .5, emissive: '#3A2208', emissiveIntensity: .6 });
  const kal = lathe3([[0, 0], [.5, .1], [.8, .7], [.5, 1.3], [.25, 1.6], [.35, 1.9], [.08, 2.6], [0, 2.8]], 16), nk = o.kalashas || 11;
  for (let i = 0; i < nk; i++) mesh3(G, kal, gold, [(i / (nk - 1) - .5) * rw * .92, ry + rd * .95, 0], { scale: o.h / 60 });
  G.top = ry + rd; G.edges = edges; G.mats = { plaster, stone };
  // festival lights along every tier's front and back edges (world points)
  G.lightPts = [];
  G.updateMatrixWorld(true);
  for (const e of edges) for (const s of [-1, 1]) for (let x = -e.w / 2; x <= e.w / 2; x += 1.1) G.lightPts.push(G.localToWorld(V3(x, e.y + .1, s * e.d / 2)));
  for (let x = -rw / 2; x <= rw / 2; x += .9) G.lightPts.push(G.localToWorld(V3(x, ry + rd, 0)));
  return G;
}
const fireTex3 = (n) => tex3('dfire' + n, 128, 256, (g, w, h) => {
  const r = lcg(31 + n * 7);
  const tongue = (x, top, wd, bend) => { g.beginPath(); g.moveTo(x - wd, h - 4); g.bezierCurveTo(x - wd * 1.15, h * .55, x + bend - wd * .3, top + 50, x + bend, top); g.bezierCurveTo(x + bend + wd * .3, top + 60, x + wd * 1.1, h * .6, x + wd, h - 4); g.closePath(); };
  g.filter = 'blur(6px)';
  for (let i = 0; i < 5; i++) {
    const x = 64 + (r() - .5) * 50, top = 6 + r() * 100 + (i ? 20 : 0), wd = 14 + r() * 20, bend = (r() - .5) * 36;
    const gr = g.createLinearGradient(0, top, 0, h); gr.addColorStop(0, 'rgba(255,90,20,0)'); gr.addColorStop(.25, 'rgba(255,120,30,.7)'); gr.addColorStop(.65, 'rgba(255,180,80,.95)'); gr.addColorStop(1, 'rgba(255,230,170,1)');
    g.fillStyle = gr; tongue(x, top, wd, bend); g.fill();
  }
  g.filter = 'blur(7px)'; const gc = g.createLinearGradient(0, h * .5, 0, h); gc.addColorStop(0, 'rgba(255,245,220,0)'); gc.addColorStop(1, 'rgba(255,252,240,1)');
  g.fillStyle = gc; tongue(64, h * .5, 28, 0); g.fill();
});
const smokeTex3 = () => tex3('dsmoke', 128, 128, (g) => { const r = lcg(3); g.filter = 'blur(8px)'; for (let i = 0; i < 18; i++) { const x = 30 + r() * 68, y = 30 + r() * 68, rr = 14 + r() * 22, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(255,255,255,.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, 2 * rr, 2 * rr); } });

// ---------- the Deepathoon: a carved granite lamp pillar on its rock, and the steel barricades round it ----------
const graniteTex3 = (bump) => tex3('granite' + (bump ? 'B' : 'C'), 256, 256, (g, w, h) => {
  g.fillStyle = bump ? '#808080' : '#C4BAAE'; g.fillRect(0, 0, w, h); const r = lcg(bump ? 41 : 43);
  for (let i = 0; i < 5000; i++) { const v = r(); g.fillStyle = bump ? (v < .5 ? 'rgba(0,0,0,.3)' : 'rgba(255,255,255,.3)') : (v < .35 ? `rgba(30,26,24,${r() * .5})` : v < .7 ? `rgba(200,190,178,${r() * .35})` : `rgba(120,90,70,${r() * .25})`); g.fillRect(r() * w, r() * h, 1 + r() * 2.5, 1 + r() * 2.5); }
  // weathering streaks down the stone
  for (let i = 0; i < 40; i++) { const x = r() * w; g.fillStyle = bump ? 'rgba(0,0,0,.12)' : 'rgba(20,18,16,.14)'; g.fillRect(x, 0, 1 + r() * 3, h); }
}, bump ? { data: true } : {});
function deepathoon3(scene) {
  const G = new THREE.Group(); G.position.copy(DT); scene.add(G);
  const st = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: .92, map: graniteTex3().rep(1, 2), bumpMap: graniteTex3(true).rep(1, 2), bumpScale: 1.5 });
  // plinth in two steps, the shaft (square below, octagonal above, with carved bands), the capital, the lamp bowl
  block3(G, 1.9, .35, 1.9, st, [0, 0, 0]); block3(G, 1.45, .4, 1.45, st, [0, .35, 0]);
  block3(G, .78, 1.3, .78, st, [0, .75, 0]);
  mesh3(G, new THREE.CylinderGeometry(.36, .4, 2.3, 8), st, [0, 2.05 + 1.15, 0], { rot: [0, Math.PI / 8, 0] });
  for (const y of [2.05, 2.9, 3.8]) mesh3(G, new THREE.CylinderGeometry(.47, .47, .14, 8), st, [0, y, 0], { rot: [0, Math.PI / 8, 0] });
  mesh3(G, lathe3([[0, 0], [.42, 0], [.62, .22], [.66, .34], [.3, .38], [0, .38]], 24), st, [0, 4.35, 0]);
  const bowl = mesh3(G, lathe3([[0, 0], [.3, 0], [.52, .16], [.6, .34], [.56, .36], [.46, .2], [0, .16]], 28), new THREE.MeshStandardMaterial({ color: '#6A5A48', roughness: .7, metalness: .3 }), [0, 4.73, 0]);
  // the rock under it: a few boulders
  const rr = lcg(77), rockM = new THREE.MeshStandardMaterial({ color: '#8E847A', roughness: 1, flatShading: true });
  for (let i = 0; i < 26; i++) { const a = rr() * TAU, r = 2 + Math.pow(rr(), .7) * 12; const x = Math.cos(a) * r, z = Math.sin(a) * r; mesh3(G, new THREE.DodecahedronGeometry(.35 + rr() * .75, 0), rockM, [x, arH(DT.x + x, DT.z + z) - DT.y + .2 - .4 * rr(), z], { rot: [rr() * 3, rr() * 3, rr() * 3], scale: [1, .5 + rr() * .4, 1] }); }
  // barricades: a ring of steel crowd barriers (posts, rails, bars), radius ~6 m
  const steel = new THREE.MeshStandardMaterial({ color: '#9AA0A8', metalness: .7, roughness: .45 });
  const bars = new THREE.Group(); G.add(bars);
  const n = 16, R = 6.2;
  for (let i = 0; i < n; i++) {
    if (i === 12) continue;                  // a gap where a gate would be
    const a0 = i / n * TAU, a1 = (i + 1) / n * TAU, x0 = Math.cos(a0) * R, z0 = Math.sin(a0) * R, x1 = Math.cos(a1) * R, z1 = Math.sin(a1) * R;
    const B = new THREE.Group(); B.position.set((x0 + x1) / 2, arH(DT.x + (x0 + x1) / 2, DT.z + (z0 + z1) / 2) - DT.y, (z0 + z1) / 2); B.rotation.y = -Math.atan2(z1 - z0, x1 - x0); bars.add(B);
    const L = Math.hypot(x1 - x0, z1 - z0) * .96;
    for (const y of [.12, 1.05]) block3(B, L, .05, .05, steel, [0, y, 0]);
    for (const s of [-1, 1]) block3(B, .06, 1.1, .06, steel, [s * L / 2, 0, 0]);
    for (let k = 1; k < 9; k++) block3(B, .025, .9, .025, steel, [(k / 9 - .5) * L, .15, 0]);
    for (const s of [-1, 1]) block3(B, .05, .05, .7, steel, [s * L / 2, 0, 0]);   // the feet
  }
  // the light that is NOT there: a faint ghost flame (k) for the hook only, and a cold rim light from the moon side
  const ghost = glow3(G, [0, 5.3, 0], 3, '#FFB060', 0);
  G.set = (t, o = {}) => { G.visible = o.on !== false; bars.visible = o.bars !== false; ghost.material.opacity = o.ghost ?? 0; ghost.scale.setScalar(3 + 1.5 * (o.ghost ?? 0)); };
  G.top = DT.clone().add(V3(0, 5, 0)); G.bowl = bowl;
  return G;
}

// ---------- the Deepa Mandapam: white, two storeys, the terrace with its railing and the cauldron; a lit vel ----------
const velTex3 = () => tex3('vel', 128, 512, (g, w, h) => {
  const shape = () => { g.beginPath(); g.moveTo(64, 14); g.bezierCurveTo(104, 70, 106, 150, 64, 200); g.bezierCurveTo(22, 150, 24, 70, 64, 14); g.closePath(); g.rect(58, 196, 12, 300); };
  g.shadowColor = '#C8FF60'; g.shadowBlur = 26; g.fillStyle = '#E4FF8A'; shape(); g.fill();
  g.shadowBlur = 0; g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(64, 40); g.bezierCurveTo(88, 80, 88, 140, 64, 176); g.bezierCurveTo(40, 140, 40, 80, 64, 40); g.fill();
  g.fillStyle = '#FF2A2A'; g.beginPath(); g.arc(64, 112, 12, 0, TAU); g.fill();
});
function mandapam3(scene) {
  const G = new THREE.Group(); G.position.copy(MD); scene.add(G);
  const wall = new THREE.MeshStandardMaterial({ color: '#E8E2D6', roughness: .85, map: plasterTex3().rep(2, 1), bumpMap: plasterTex3(true).rep(2, 1), bumpScale: 1 });
  const dark = new THREE.MeshStandardMaterial({ color: '#120E0C', roughness: 1 });
  block3(G, 7, .6, 7, wall, [0, 0, 0]);
  block3(G, 5.6, 3.4, 5.6, wall, [0, .6, 0]); block3(G, 6.2, .3, 6.2, wall, [0, 4, 0]);
  block3(G, 5.2, 2.6, 5.2, wall, [0, 4.3, 0]); block3(G, 5.8, .3, 5.8, wall, [0, 6.9, 0]);
  block3(G, 1.3, 2.3, .2, dark, [0, .6, -2.82], { cast: false }); block3(G, 1, 1.4, .2, dark, [0, 4.6, -2.62], { cast: false });
  // the terrace railing
  const rail = new THREE.MeshStandardMaterial({ color: '#2A2624', metalness: .5, roughness: .6 });
  for (const s of [-1, 1]) { block3(G, 5.8, .06, .06, rail, [0, 8.05, s * 2.85]); block3(G, .06, .06, 5.8, rail, [s * 2.85, 8.05, 0]); }
  for (let i = 0; i <= 10; i++) { const u = (i / 10 - .5) * 5.7; for (const s of [-1, 1]) { block3(G, .05, 1, .05, rail, [u, 7.2, s * 2.85]); block3(G, .05, 1, .05, rail, [s * 2.85, 7.2, u]); } }
  // the sign tower beside it, the vel lit on its face
  block3(G, 3, 9.6, 2.4, wall, [4.6, .6, .4]);
  const vel = new THREE.Sprite(new THREE.SpriteMaterial({ map: velTex3(), transparent: true, depthWrite: false, fog: false })); vel.position.set(4.6, 6.4, -.9); vel.scale.set(1.25, 5, 1); G.add(vel);
  const velL = new THREE.PointLight('#F0FFD0', 0, 12, 2); velL.position.set(4.6, 6, -2.5); G.add(velL);
  // the cauldron on the terrace
  const copper = new THREE.MeshStandardMaterial({ color: '#8A4A28', metalness: .5, roughness: .5, emissive: '#5A2210', emissiveIntensity: .4 });
  mesh3(G, lathe3([[0, 0], [.6, 0], [.7, .2], [.66, 1.5], [.78, 1.7], [.8, 2], [0, 2]], 32), copper, [0, 7.2, 0]);
  const fire = (() => {
    const F = new THREE.Group(); F.position.set(0, 9.2, 0); G.add(F); const fl = [];
    for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireTex3(i % 4), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.center.set(.5, .05); s.userData.ph = i * 1.7; F.add(s); fl.push(s); }
    const halo = glow3(F, [0, 2.5, 0], 14, '#FF8A30', .6), haze = glow3(F, [0, 3, 0], 60, '#FF6A20', .2);
    const L = new THREE.PointLight('#FF8A3A', 0, 45, 1.5); L.position.set(0, 3, 0); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -.002; L.shadow.camera.near = .5; L.shadow.camera.far = 300; F.add(L);
    const SM = []; for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex3(), color: '#2E2828', transparent: true, depthWrite: false })); s.userData.ph = i / 10; F.add(s); SM.push(s); }
    const beacon = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex3(), color: '#FFB060', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false, sizeAttenuation: false })); beacon.position.set(0, 2.5, 0); beacon.renderOrder = 5; F.add(beacon);
    F.set = (t, on, o = {}) => {
      F.visible = on > .001;
      fl.forEach((s, i) => { const ph = s.userData.ph, f = 1 + .18 * vnoise(t * 5 + ph, 3) + .08 * Math.sin(t * 17 + ph * 4); s.scale.set((1.6 + .5 * Math.sin(ph)) * on, (4.2 + 1.6 * vnoise(t * 3 + ph, 1)) * on * f, 1); s.material.rotation = .1 * vnoise(t * 4 + ph, 2) + (i - 3) * .05; s.material.opacity = .9; });
      halo.scale.setScalar(7 * on * (.95 + .05 * Math.sin(t * 13))); halo.material.opacity = .45 * on; haze.scale.setScalar(55 * on); haze.material.opacity = .05 * on * (o.haze ?? 1);
      L.intensity = (o.power ?? 160) * on * (.88 + .12 * vnoise(t * 8, 5));
      beacon.scale.setScalar((o.beacon ?? 0) * on); beacon.material.opacity = .9 * on;
      SM.forEach((s, i) => { const a = (s.userData.ph + t * .1) % 1; s.position.set(-a * 20 + 2 * Math.sin(i), 4 + a * 26, -a * 6); s.scale.setScalar(3 + a * 16); s.material.opacity = .45 * on * Math.sin(a * Math.PI); s.material.rotation = i + t * .1; });
    };
    return F;
  })();
  G.set = (t, o = {}) => { fire.set(t, o.fire ?? 1, o.fireO || {}); velL.intensity = (o.vel ?? 1) * 10; vel.material.opacity = o.vel ?? 1; };
  G.top = MD.clone().add(V3(0, 11, 0)); G.flame = MD.clone().add(V3(0, 10.5, 0));
  return G;
}

// ---------- the temple at the north foot: walls, the gopuram facing the town, mandapa roofs, the flagstaff ----------
function temple3(scene) {
  const T = new THREE.Group(); T.position.copy(TP); scene.add(T);
  const wallM = new THREE.MeshStandardMaterial({ color: '#B0A08A', roughness: .95, map: plasterTex3().rep(14, 1), bumpMap: plasterTex3(true).rep(14, 1), bumpScale: 1 });
  const walls = (W2, D2, h, th = 2) => { block3(T, W2, h, th, wallM, [0, 0, -D2 / 2]); block3(T, W2, h, th, wallM, [0, 0, D2 / 2]); block3(T, th, h, D2, wallM, [-W2 / 2, 0, 0]); block3(T, th, h, D2, wallM, [W2 / 2, 0, 0]); };
  walls(110, 120, 7);
  for (const [x, z, w2, d2, h] of [[0, 0, 50, 60, 6], [-25, 30, 30, 20, 5], [25, -20, 26, 26, 5.5], [0, 40, 70, 16, 4.5]]) block3(T, w2, h, d2, wallM, [x, 0, z]);
  const raja = gopuram3(T, { w: 24, d: 17, h: 46, tiers: 7, pos: [0, -60], rot: 0, kalashas: 7 });
  const inner = gopuram3(T, { w: 13, d: 10, h: 22, tiers: 4, pos: [0, -28], rot: 0, kalashas: 5 });
  const gold = new THREE.MeshStandardMaterial({ color: '#B88A3A', metalness: .5, roughness: .5, emissive: '#2A1806', emissiveIntensity: .5 });
  mesh3(T, new THREE.CylinderGeometry(.3, .45, 14, 12), gold, [0, 7, -16]);
  const flood = new THREE.SpotLight('#FFC890', 0, 160, .55, .6, 1.2); flood.position.set(TP.x, TP.y + 3, TP.z - 110); flood.target.position.set(TP.x, TP.y + 26, TP.z - 60); scene.add(flood, flood.target);
  const pts = []; [raja, inner].forEach(g => g.lightPts.forEach(p => pts.push([p.x, p.y, p.z, 1.1, LAMP[(pts.length * 7) % 4], 1.6])));
  const glights = lights3(scene, pts, { min: 1.3 });
  T.set = (t, o = {}) => { flood.intensity = (o.flood ?? 1) * 220; glights.set(t, o.lights ?? 1); };
  T.raja = raja; return T;
}

// ---------- the whole world ----------
const SET = (() => {
  const S = new THREE.Scene();
  S.fog = new THREE.FogExp2('#3A3050', 1 / 9000);
  const sky = sky3d(S), moon = moon3d(S);
  const hemi = new THREE.HemisphereLight('#FFFFFF', '#000000', 1); S.add(hemi);
  const sun = new THREE.DirectionalLight('#FFFFFF', 1); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -700, right: 700, top: 700, bottom: -700, near: 100, far: 8000 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = 1;
  S.add(sun, sun.target); sun.target.position.copy(HILLC);
  const mat = arTerrainMat3();
  const near = mesh3(S, demGeo3(DN, 1), mat, [0, 0, 0]);
  const plane = mesh3(S, new THREE.PlaneGeometry(200000, 200000), mat, [0, -1, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  const PIL = deepathoon3(S), MAN = mandapam3(S), T3 = temple3(S);
  // boulders over the hill (a granite hill strewn with rock): more near the two peaks, none on the pads
  { const n = 2600, rb = lcg(31), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = [];
    while (pos.length < n) {
      const near = rb() < .45, c0 = rb() < .5 ? DT : MD, a = rb() * TAU, r = near ? 22 + Math.pow(rb(), .8) * 110 : rb() * 520;
      const x = (near ? c0.x : HILLC.x) + Math.cos(a) * r, z = (near ? c0.z : HILLC.z) + Math.sin(a) * r, y = arH(x, z);
      if (y < 20 || Math.hypot(x - DT.x, z - DT.z) < 20 || Math.hypot(x - MD.x, z - MD.z) < 20) { if (rb() < .02) pos.push(null); continue; }
      const sz = .4 + Math.pow(rb(), 2.5) * (near ? 1.8 : 3.2); pos.push([x, y - sz * .12, z, sz]);
    }
    const B = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: '#7E766E', roughness: 1, flatShading: true }), n);
    pos.forEach((p, i) => { if (!p) { m4.makeScale(0, 0, 0); B.setMatrixAt(i, m4); return; } q.setFromEuler(new THREE.Euler(rb() * 3, rb() * 3, rb() * 3)); m4.compose(V3(p[0], p[1], p[2]), q, V3(p[3] * (.8 + rb() * .6), p[3] * (.3 + rb() * .25), p[3] * (.8 + rb() * .6))); B.setMatrixAt(i, m4); });
    B.castShadow = B.receiveShadow = true; S.add(B); }
  const R = lcg(113), town = [], crowd = [], torch = [], red = [], blue = [];
  // the town all round the hill (denser to the north, where the temple and the old town are), Madurai's glow to the north-east
  for (let i = 0; i < 30000; i++) {
    const a = R() * TAU, r = 380 + Math.pow(R(), .9) * 6000, x = HILLC.x + Math.cos(a) * r, z = HILLC.z + Math.sin(a) * r * (Math.sin(a) < 0 ? .75 : 1.1);
    const h = arH(x, z); if (h > 16) continue; if (R() < .45 * clamp((Math.sin(a) + .3))) continue;
    town.push([x, h + 3 + R() * 9, z, 4 + R() * 2.5, R() < .3 ? '#F4ECE0' : R() < .9 ? STREET[(R() * 4) | 0] : FEST[(R() * 5) | 0], .9]);
  }
  for (let i = 0; i < 12000; i++) { const x = 3500 + R() * 9000, z = -4000 - R() * 9000; town.push([x, 4 + R() * 20, z, 7, R() < .4 ? '#F4ECE0' : STREET[(R() * 4) | 0], 1]); }
  // the street in front of the gopuram, packed with devotees' lamps
  for (let i = 0; i < 2600; i++) { const x = TP.x + (R() - .5) * 46, z = TP.z - 70 - Math.pow(R(), 1.3) * 420; crowd.push([x, arH(x, z) + 1.3, z, 1.4, R() < .25 ? '#E8F0FF' : LAMP[(R() * 4) | 0], 1.2]); }
  // the path up: from the temple's side to the mandapam, on to the west peak (police torches on Deepam day)
  const path = [[TP.x - 40, TP.z + 10], [TP.x - 70, TP.z + 50], [MD.x - 10, MD.z - 30], [MD.x, MD.z - 6], [MD.x - 40, MD.z + 30], [DT.x + 40, DT.z - 40], [DT.x + 8, DT.z - 8]];
  for (let k = 0; k < path.length - 1; k++) { const [ax, az] = path[k], [bx, bz] = path[k + 1], L = Math.hypot(bx - ax, bz - az); for (let s = 0; s < L; s += 6) { const x = lerp(ax, bx, s / L) + (R() - .5) * 6, z = lerp(az, bz, s / L) + (R() - .5) * 6; torch.push([x, arH(x, z) + 1.4, z, 1.6, '#EAF2FF', 1.4]); } }
  // police: light bars along the roads at the foot and round the temple; a cordon at the foot of the path
  for (let i = 0; i < 700; i++) {
    const a = R() * TAU, r = 300 + R() * 260, x = HILLC.x + Math.cos(a) * r * 1.1, z = HILLC.z + Math.sin(a) * r;
    if (arH(x, z) > 14) continue; (R() < .5 ? red : blue).push([x, arH(x, z) + 2, z, 7, R() < .5 ? '#FF2A2A' : '#2A6AFF', 2.2]);
  }
  for (let i = 0; i < 300; i++) { const x = TP.x + (R() - .5) * 160, z = TP.z - 70 - R() * 160; (R() < .5 ? red : blue).push([x, arH(x, z) + 2, z, 6, R() < .5 ? '#FF2A2A' : '#2A6AFF', 2.2]); }
  for (let i = 0; i < 40; i++) { const x = DT.x + (R() - .5) * 30, z = DT.z - 10 - R() * 30; (R() < .5 ? red : blue).push([x, arH(x, z) + 1.6, z, 1.2, R() < .5 ? '#FF3A3A' : '#3A7AFF', 1.6]); }
  red.forEach(p => p[4] = '#FF2A2A'); blue.forEach(p => p[4] = '#2A6AFF');
  const LT = lights3(S, town, { min: 1.3 }), LC = lights3(S, crowd, { min: 1.1 }), LTo = lights3(S, torch, { min: 1.2 }), LR = lights3(S, red, { min: 1.6 }), LB = lights3(S, blue, { min: 1.6 });
  const C = (h) => new THREE.Color(h);
  // set(t, o): sky [a, b, k], sunAt, sun, hemi..., fog; town, crowd, torch, police (0..1); fire (0..1), fireO, vel;
  //   pillar {ghost, bars}; templeO; moon [az, alt, o]
  const set = (t, o = {}) => {
    if (window.DBG === "nofire") o = { ...o, fire: 0 }; if (window.DBG === "notown") o = { ...o, town: 0, crowd: 0 };
    const [sa, sb, sk] = o.sky || ['blue', 'blue', 0];
    const hor = sky.set(sa, sb, sk, { sun: o.sunAt, stars: o.stars, glow: o.skyGlow, bright: o.skyBright, t });
    const sd = V3(...(o.sunAt || [.5, .55, -.3])).normalize();
    const fc = o.focus ? V3(...o.focus) : HILLC, shR = o.shR ?? 700; sun.target.position.copy(fc); sun.position.copy(fc).addScaledVector(sd, 4000);
    Object.assign(sun.shadow.camera, { left: -shR, right: shR, top: shR, bottom: -shR }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.normalBias = shR < 100 ? .05 : 1; sun.intensity = o.sun ?? .35; sun.color.set(o.sunCol || '#7E90D0'); sun.castShadow = (o.sun ?? 0) > .2 && !window.NOSH;
    hemi.color.set(o.hemiSky || '#6A78B8'); hemi.groundColor.set(o.hemiGround || '#2A2018'); hemi.intensity = o.hemi ?? .5;
    S.fog.color.copy(o.fogCol ? C(o.fogCol) : hor); S.fog.density = o.fog ?? 1 / 9000;
    const U = mat.userData.U; U.uHeat.value = 0; U.uCrack.value = 0; U.uRise.value = 1; U.uTime.value = t;
    LT.set(t, o.town ?? 1); LC.set(t, o.crowd ?? 1); LTo.set(t, o.torch ?? 0);
    const pk = o.police ?? 0, ph = Math.floor(t * 4) % 2;
    LR.set(t, pk * (ph ? 1 : .15)); LB.set(t, pk * (ph ? .15 : 1));
    T3.set(t, o.templeO || {});
    MAN.set(t, { fire: o.fire ?? 1, fireO: o.fireO, vel: o.vel ?? 1 });
    PIL.set(t, o.pillar || {});
    if (o.moon) moon.place(CAM3, ...o.moon); else moon.visible = false;
    return o.exposure ?? 1;
  };
  return { S, set, sky, moon, T3, MAN, PIL, near, mat, sun };
})();
