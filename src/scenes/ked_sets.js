// ked_sets.js: the 3D worlds of ad 141 (12 JYOTIRLINGAS Episode 7, Kedarnath I: Shiva Purana, Kotirudra 19).
//   kdWorld3(): the Kedarnath valley from real ground (src/data/kedt_dem.js, SRTM at ~12 m, inside a ring of the wider
//     range from kedar_dem.js), 1 unit = 1 m, the temple at the origin facing south down the Mandakini valley: the
//     Kedarnath temple built to its photographs (a platform; the sanctum's tower of big grey slabs with a straight taper
//     and vertical offsets; the crowning pavilion with its sloped roof, a gold kalasha and a flag; the long mandapa with
//     a pitched roof and a gabled front; Nandi before the door), the town down the valley, the boulder behind the temple
//     (the Bhim Shila of 2013), and for the legend (ancient: true) the bare valley with the rock where the buffalo went
//     into the ground. Snow: o.snow lowers the snowline (0 summer, 1 the whole valley buried). Moods: golden, dusk,
//     dawn, day, blue, night, storm.
//   khWorld3(): the Kedar range for ~65 × 50 km (src/data/kedar_dem.js, ~100 m), 1 unit = 10 m, relief 1.25×: Kedarnath,
//     Badrinath between the Nara and Narayana ranges, the Panch Kedar, Ukhimath, Gaurikund. Pillars of light on each.
// Units: y up; north = -z, east = +x.
const KD = { lon: 79.0669, lat: 30.7352 };
// the HDRI's sun: the direction of its brightest texel (as in omk_sets.js)
function kdSunDir3(name) {
  const t = hdriTex3(name), { width: w, height: h, data } = t.image; let best = -1, bi = 0;
  for (let i = 0; i < w * h; i++) { const v = data[i * 4] + data[i * 4 + 1] + data[i * 4 + 2]; if (v > best) { best = v; bi = i; } }
  const x = bi % w, r = Math.floor(bi / w), u = (x + .5) / w, v = (r + .5) / h, lat = (v - .5) * Math.PI, lon = (u - .5) * TAU;
  return V3(-Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon)).normalize();
}
const KHD = dem3('kedar'), KTD = dem3('kedt');
[KHD, KTD].forEach(D => { if (D.despiked) return; const { w, h, e } = D, o = e.slice();
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const k = j * w + i, n = [o[k - 1], o[k + 1], o[k - w], o[k + w], o[k - w - 1], o[k - w + 1], o[k + w - 1], o[k + w + 1]].sort((a, b) => a - b);
    if (o[k] > n[7] + 120 || o[k] < n[0] - 120) e[k] = (n[3] + n[4]) / 2; }
  D.despiked = true; });
const kdH = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const kdN = (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  return lerp(lerp(kdH(xi, zi), kdH(xi + 1, zi), u), lerp(kdH(xi, zi + 1), kdH(xi + 1, zi + 1), u), v); };
const kdFbm = (x, z, n = 5) => { let s = 0, a = .5, f = 1; for (let i = 0; i < n; i++) { s += a * kdN(x * f + i * 17.3, z * f - i * 9.1); f *= 2.02; a *= .5; } return s; };

// the Himalayan look: alpine meadow (tawny, green in the hollows) on the valley floor, grey moraine and scree, dark
// banded rock on the steep, snow above the snowline on anything not too steep; uSnow (m) the snowline, uWinter 0..1
// buries everything not a cliff
const KD_GLSL = `
uniform float uK, uE0, uSnow, uWinter, uScale;
varying vec3 vW; varying vec3 vWN;
float kh(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float kn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(kh(i), kh(i + vec3(1,0,0)), f.x), mix(kh(i + vec3(0,1,0)), kh(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(kh(i + vec3(0,0,1)), kh(i + vec3(1,0,1)), f.x), mix(kh(i + vec3(0,1,1)), kh(i + vec3(1,1,1)), f.x), f.y), f.z) * 2. - 1.; }
float kf(vec3 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * kn(p); p = p * 2.07 + 13.1; a *= .5; } return s; }
`;
function kdTerrainMat3(o = {}) {
  const m = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: .95, metalness: 0 });
  const U = { uK: { value: o.k ?? 1 }, uE0: { value: o.e0 ?? 0 }, uSnow: { value: 4700 }, uWinter: { value: 0 }, uScale: { value: o.scale ?? 1 } }; m.userData.U = U;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vWN;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + KD_GLSL)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {
        vec3 P = vW / uScale; vec3 wn = normalize(vWN); float up = wn.y; float alt = vW.y * uK + uE0;
        float n1 = kf(P * .0016), n2 = kf(P * .008 + 7.), n3 = kf(P * .04 + 3.), n4 = kf(P * .22 + 11.);
        // the meadow: tawny grass, greener in the hollows, rust patches of dwarf shrub
        vec3 meadow = mix(vec3(.3, .25, .13), vec3(.16, .2, .09), smoothstep(-.3, .5, n2));
        meadow = mix(meadow, vec3(.36, .22, .12), smoothstep(.35, .7, n3) * .45);
        // moraine and scree: grey, pale
        vec3 scree = mix(vec3(.4, .39, .37), vec3(.3, .29, .28), smoothstep(-.4, .4, n3));
        float screeK = smoothstep(3900., 4300., alt + n1 * 300.) * .8 + smoothstep(.85, .7, up) * .5;
        vec3 land = mix(meadow, scree, clamp(screeK, 0., 1.));
        land *= .7 + .45 * (n4 * .5 + .5); land = mix(land, vec3(.36, .34, .32), smoothstep(.55, .75, kn(P * .9 + 2.)) * .5 * (1. - smoothstep(4200., 4600., alt)));
        // rock on the steep: dark grey gneiss in bands
        float steep = 1. - smoothstep(.5, .8, up + n3 * .08);
        float band = .5 + .5 * sin(alt * .03 + n2 * 3. + n3 * 1.5);
        vec3 rock = mix(vec3(.15, .145, .15), vec3(.3, .28, .27), band) * (.8 + .3 * n4);
        vec3 c = mix(land, rock, steep);
        // snow: above the snowline on what isn't sheer; in winter, everywhere but the cliffs
        float sl = uSnow + n1 * 380. + n2 * 120.;
        float snow = smoothstep(sl - 60., sl + 160., alt) * smoothstep(.32, .62, up + n3 * .1);
        snow = max(snow, uWinter * smoothstep(.22, .5, up + n3 * .12));
        vec3 sn = mix(vec3(.56, .62, .74), vec3(.8, .82, .86), smoothstep(.5, .95, up)) * (.9 + .1 * n4);
        c = mix(c, sn, clamp(snow, 0., 1.));
        diffuseColor.rgb = c;
        roughnessFactor = mix(.95, .62, snow);
        vec3 wb = normalize(wn - (.3 * steep + .09) * (1. - snow * .7) * vec3(n4 * .6, 0., kn(P * .3 + 4.) * .6));
        normal = normalize((viewMatrix * vec4(wb, 0.)).xyz);
      }`);
  };
  return m;
}
function kdGrid3(D, step, f, o = {}) {
  const i0 = o.i0 ?? 0, i1 = o.i1 ?? D.w - 1, j0 = o.j0 ?? 0, j1 = o.j1 ?? D.h - 1;
  const w = Math.floor((i1 - i0) / step) + 1, h = Math.floor((j1 - j0) / step) + 1, pos = new Float32Array(w * h * 3);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const lon = D.lon0 + (i0 + i * step + .5) * D.res, lat = D.lat1 - (j0 + j * step + .5) * D.res, p = f(lon, lat), k = (j * w + i) * 3;
    pos[k] = p[0]; pos[k + 1] = p[1]; pos[k + 2] = p[2];
  }
  const idx = new Uint32Array((w - 1) * (h - 1) * 6); let n = 0;
  for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i, b = a + 1, c = a + w, d = c + 1; idx[n++] = a; idx[n++] = c; idx[n++] = b; idx[n++] = b; idx[n++] = c; idx[n++] = d; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeVertexNormals(); g.computeBoundingSphere(); return g;
}
// lights that keep a few pixels at any distance (additive points): [x, y, z, size, col, k]
function kdLights3(parent, pts) {
  const n = pts.length, P = new Float32Array(n * 3), S = new Float32Array(n), C = new Float32Array(n * 3);
  pts.forEach((q, i) => { P.set([q[0], q[1], q[2]], i * 3); S[i] = q[3]; const c = new THREE.Color(q[4]); C.set([c.r * q[5], c.g * q[5], c.b * q[5]], i * 3); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aSize', new THREE.BufferAttribute(S, 1)); g.setAttribute('aCol', new THREE.BufferAttribute(C, 3));
  const U = { uScale: { value: 1000 }, uK: { value: 1 }, uT: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
    vertexShader: 'attribute float aSize; attribute vec3 aCol; uniform float uScale, uT; varying vec3 vC; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; float fl = .85 + .15 * sin(uT * 7. + position.x * .37 + position.z); float px = min(aSize * uScale / -mv.z, 18.); vA = clamp(px / 1.5, 0., 1.) * fl; gl_PointSize = max(px, 1.6); vC = aCol; }',
    fragmentShader: 'uniform float uK; varying vec3 vC; varying float vA; void main(){ float r = length(gl_PointCoord - .5); float a = smoothstep(.5, 0., r); gl_FragColor = vec4(vC * a * a * (.4 + .6 * vA) * vA * uK, 1.); }' });
  const pt = new THREE.Points(g, m); pt.frustumCulled = false; parent.add(pt);
  pt.set = (t, k) => { pt.visible = k > .01; U.uK.value = k; U.uT.value = t; U.uScale.value = H / 2 / Math.tan(CAM3.fov / 2 * Math.PI / 180); };
  pt.set(0, 0); return pt;
}
// moods shared by both worlds: the HDRI, the sun, the hemisphere, the fog
const KD_HDS = {};
function kdMood(W, name, o) {
  const { scene, sun, hemi } = W; let sd;
  if (name === 'night' || name === 'storm') {
    env3(scene, 'night2', { bg: true, k: o.envK ?? .3, rot: o.rot ?? 0, bgK: o.bgK ?? (name === 'storm' ? .12 : .5) });
    sun.color.set('#9AB0E0'); sun.intensity = o.sun ?? .55; hemi.intensity = o.hemi ?? .14; hemi.color.set('#40507A'); hemi.groundColor.set('#140C08');
    scene.fog.color.set(name === 'storm' ? '#0A0C12' : '#0E1426'); scene.fog.density = o.fog ?? W.fog0 * (name === 'storm' ? 4 : 1); sd = V3(...(o.sunDir || [-.3, .62, .5])).normalize();
  } else {
    const hd = name === 'dawn' ? 'dawn' : name === 'day' ? 'day' : 'evening';
    const ref = KD_HDS[hd] || (KD_HDS[hd] = kdSunDir3(hd)), want = o.sunDir ? V3(...o.sunDir).normalize() : null;
    const rot = want ? Math.atan2(want.x, want.z) - Math.atan2(ref.x, ref.z) : (o.rot ?? 0);
    env3(scene, hd, { bg: true, k: o.envK ?? (name === 'blue' ? .4 : name === 'dusk' ? .65 : .85), rot, bgK: o.bgK ?? (name === 'blue' ? .45 : name === 'dusk' ? .8 : 1) });
    sun.color.set(name === 'blue' ? '#FF9A70' : name === 'dawn' ? '#FFD2A0' : name === 'dusk' ? '#FF9A60' : name === 'day' ? '#FFF2E0' : '#FFC080');
    sun.intensity = o.sun ?? (name === 'blue' ? 1 : name === 'dusk' ? 2.2 : 3.1);
    hemi.intensity = o.hemi ?? .32; hemi.color.set('#B8C8E8'); hemi.groundColor.set('#4A4036');
    scene.fog.color.set(o.fogCol || (name === 'blue' ? '#4A4E6C' : name === 'dawn' ? '#C8B8B8' : name === 'dusk' ? '#9A7A80' : name === 'day' ? '#B8C8DC' : '#C4A890')); scene.fog.density = o.fog ?? W.fog0;
    sd = want || ref.clone().applyAxisAngle(V3(0, 1, 0), rot); if (sd.y < .08) { sd.y = .08; sd.normalize(); }
  }
  const c = o.center || [0, 0, 0], R0 = W.sunR, sc = o.shadow ?? W.shadow0;
  sun.position.set(c[0] + sd.x * R0, c[1] + sd.y * R0, c[2] + sd.z * R0); sun.target.position.set(...c);
  Object.assign(sun.shadow.camera, { left: -sc, right: sc, top: sc, bottom: -sc, near: 1, far: R0 * 3 }); sun.shadow.camera.updateProjectionMatrix();
  W.tm.forEach(m => { m.userData.U.uSnow.value = o.snowline ?? lerp(4700, 2500, o.snow ?? 0); m.userData.U.uWinter.value = o.winter ?? clamp(((o.snow ?? 0) - .4) / .6); });
  return o.exposure ?? (name === 'night' || name === 'storm' ? 1.1 : 1);
}

// ================= the Kedarnath valley (1 unit = 1 m) =================
const KT = { vex: 1, e0: 0 };
KT.kx = 111320 * Math.cos(KD.lat * Math.PI / 180); KT.kz = 110700;
KT.xz = (lon, lat) => [(lon - KD.lon) * KT.kx, -(lat - KD.lat) * KT.kz];
KT.ll = (x, z) => [KD.lon + x / KT.kx, KD.lat - z / KT.kz];
KT.e0 = KTD.at(KD.lon, KD.lat);
KT.raw = (x, z) => { const [lon, lat] = KT.ll(x, z); const inT = lon > KTD.lon0 && lon < KTD.lon1 && lat > KTD.lat0 && lat < KTD.lat1; return ((inT ? KTD : KHD).at(lon, lat) - KT.e0) * KT.vex; };
// the temple's court levelled, and the town's terraces softened
KT.flat = [[0, 10, 0, 55, 110]];
KT.h = (x, z) => { let y = KT.raw(x, z); for (const [fx, fz, fy, r0, r1] of KT.flat) { const d = Math.hypot((x - fx) * .8, z - fz); if (d < r1) y = lerp(fy, y, ease(clamp((d - r0) / (r1 - r0)))); } return y; };

// the Kedarnath temple: grey stone, facing south (+z); ~25 m to the kalasha. Returns a group; .flag(t), .snow(k)
function kedTemple3(parent) {
  const G = new THREE.Group(); parent.add(G);
  const S = (seed, rep, col = '#9C9A94') => stone3({ col, rows: 3, cols: 3, seed, rep, mottle: 1.6, speck: 1.2, bumpK: 2.6 });
  const slab = S(11, [3, 2]), slabS = S(12, [1.5, 1]), dark = S(13, [2, 1], '#6E6C68');
  const roofM = new THREE.MeshStandardMaterial({ color: '#B8A04A', roughness: .45, metalness: .55, envMapIntensity: .6 });
  const woodM = new THREE.MeshStandardMaterial({ color: '#4A3A2A', roughness: .85 });
  const gold = new THREE.MeshStandardMaterial({ color: '#D8A840', metalness: .85, roughness: .3, envMapIntensity: .8 });
  const box = (w, h, d, m, p, r) => { const b = block3(G, w, h, d, m, p); if (r) b.rotation.y = r; b.castShadow = b.receiveShadow = true; return b; };
  // the platform and its steps
  box(26, 1.2, 40, dark, [0, -1.2, 1]);
  for (let i = 0; i < 4; i++) box(10, .3, 1.2, dark, [0, -1.2 + i * .3 - .9, 21.6 + (3 - i) * 1.1]);
  // the sanctum's tower: square, ~10 m wide, a straight taper to ~7.6 m at 19 m; offsets (rathas) on each face; courses
  const T0 = -8;   // the tower's centre (north of the mandapa)
  const courses = 14;
  for (let i = 0; i < courses; i++) {
    const y = i * 1.36, k = i / courses, w = lerp(10.2, 7.8, k);
    box(w, 1.36, w, slab, [0, y, T0]);
    box(w * .5, 1.36, w + .5, slabS, [0, y, T0]); box(w + .5, 1.36, w * .5, slabS, [0, y, T0]);   // the central offsets
    if (i % 4 === 3) box(w + .9, .22, w + .9, dark, [0, y + 1.2, T0]);   // a band
  }
  const tT = courses * 1.36;
  // the cornice, the crowning pavilion with its sloped roof, the amalaka-ish ring, the kalasha and the flag
  box(9, .6, 9, dark, [0, tT, T0]); box(8.4, .5, 8.4, slab, [0, tT + .6, T0]);
  const pav = box(5.6, 2.6, 5.6, woodM, [0, tT + 1.1, T0]);
  for (const [dx, dz] of [[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6], [2.6, 2.6], [0, 2.8], [0, -2.8], [2.8, 0], [-2.8, 0]]) box(.35, 2.6, .35, slab, [dx, tT + 1.1, T0 + dz]);
  const roof = mesh3(G, new THREE.ConeGeometry(5.3, 3.2, 4, 1), roofM, [0, tT + 3.7 + 1.6, T0], { rot: [0, Math.PI / 4, 0] }); roof.castShadow = true;
  mesh3(G, lathe3([[0, 0], [.7, 0], [.9, .3], [.7, .6], [.35, .7], [.5, 1.1], [.3, 1.6], [.08, 2.1], [0, 2.3]]), gold, [0, tT + 6.8, T0]);
  const pole = mesh3(G, new THREE.CylinderGeometry(.05, .05, 4, 6), woodM, [1.6, tT + 7, T0 + 1]);
  const flagGeo = new THREE.PlaneGeometry(2.2, 1.1, 10, 4).translate(1.1, 0, 0), flagBase = flagGeo.attributes.position.array.slice();
  const flag = mesh3(G, flagGeo, new THREE.MeshStandardMaterial({ color: '#E8601A', roughness: .8, side: THREE.DoubleSide }), [1.6, tT + 8.4, T0 + 1]);
  // the mandapa: a long hall, a pitched roof, the gabled front with its doorway
  const M0 = 4.5, ML = 15, MW = 12.5, MH = 7;
  box(MW, MH, ML, slab, [0, 0, M0]);
  for (let i = 0; i < 2; i++) box(MW + .5, .35, ML + .5, dark, [0, i ? MH - .35 : 1.2, M0]);
  const rg = new THREE.BufferGeometry(), hw = MW / 2 + .8, rh = 3.4, z0 = M0 - ML / 2 - .6, z1 = M0 + ML / 2 + .9;
  rg.setAttribute('position', new THREE.Float32BufferAttribute([-hw, 0, z0, 0, rh, z0, 0, rh, z1, -hw, 0, z0, 0, rh, z1, -hw, 0, z1, hw, 0, z0, hw, 0, z1, 0, rh, z1, hw, 0, z0, 0, rh, z1, 0, rh, z0], 3));
  rg.computeVertexNormals();
  const mroof = mesh3(G, rg, new THREE.MeshStandardMaterial({ color: '#B49A48', roughness: .5, metalness: .5, side: THREE.DoubleSide, envMapIntensity: .6 }), [0, MH, 0]); mroof.castShadow = true;
  // the gable front: a triangle of stone over the door, a pediment edge
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute([-MW / 2, 0, 0, MW / 2, 0, 0, 0, rh + .3, 0], 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, .5, 1], 2)); gg.computeVertexNormals();
  mesh3(G, gg, slab, [0, MH, M0 + ML / 2 + .05]);
  box(MW + .2, .6, 1.2, dark, [0, MH - .3, M0 + ML / 2 + .2]);
  // the porch: a doorway frame, pilasters, a dark door
  box(5.4, 6, 1.6, slab, [0, 0, M0 + ML / 2 + .6]);
  const door = box(2.4, 3.8, .3, new THREE.MeshStandardMaterial({ color: '#1A120C', roughness: .9 }), [0, 0, M0 + ML / 2 + 1.35]);
  const doorGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.6), new THREE.MeshBasicMaterial({ color: '#FFB868', transparent: true, opacity: 0, toneMapped: false })); doorGlow.position.set(0, 1.8, M0 + ML / 2 + 1.52); G.add(doorGlow);
  for (const s of [-1, 1]) box(.8, 6.4, .8, dark, [s * 3, 0, M0 + ML / 2 + 1.2]);
  box(6.6, .9, 2, dark, [0, 6, M0 + ML / 2 + .7]);
  // Nandi before the door: a seated bull in dark stone, facing the shrine
  const N = new THREE.Group(); N.position.set(0, 0, M0 + ML / 2 + 9); N.rotation.y = Math.PI; G.add(N);
  const nm = new THREE.MeshStandardMaterial({ color: '#3A3632', roughness: .6 });
  block3(N, 1.6, .5, 2.4, dark, [0, 0, 0]);
  const nb = mesh3(N, new THREE.SphereGeometry(1, 16, 12), nm, [0, 1.05, 0]); nb.scale.set(.75, .6, 1.1);
  const nh = mesh3(N, new THREE.SphereGeometry(.45, 12, 10), nm, [0, 1.6, .95]); nh.scale.set(.8, .9, 1.1);
  mesh3(N, new THREE.SphereGeometry(.38, 10, 8), nm, [0, 1.55, .4]);
  // snow caps on the roofs (winter): scaled in by .snow(k)
  const snowM = new THREE.MeshStandardMaterial({ color: '#EEF2FA', roughness: .7 });
  const caps = [mesh3(G, rg.clone(), snowM, [0, MH + .25, 0]), mesh3(G, new THREE.ConeGeometry(5.45, 3.2, 4, 1), snowM, [0, tT + 5.45, T0], { rot: [0, Math.PI / 4, 0] }), block3(G, 9.3, .5, 9.3, snowM, [0, tT + .6, T0])];
  for (let i = 3; i < courses; i += 4) caps.push(block3(G, lerp(10.2, 7.8, i / courses) + 1.2, .25, lerp(10.2, 7.8, i / courses) + 1.2, snowM, [0, i * 1.36 + 1.42, T0]));
  G.set = (t, o = {}) => {
    const w = o.flag ?? .6, p = flagGeo.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const x = flagBase[i]; p[i + 2] = flagBase[i + 2] + Math.sin(x * 2.4 - t * 7) * .22 * w * (x / 2.2); p[i + 1] = flagBase[i + 1] + Math.sin(x * 1.7 - t * 5) * .06 * w * (x / 2.2); }
    flagGeo.attributes.position.needsUpdate = true; flag.visible = pole.visible = o.flagOn ?? true;
    const sk = o.snow ?? 0; caps.forEach(m => { m.visible = sk > .02; m.scale.y = Math.max(.01, sk); });
    doorGlow.material.opacity = o.door ?? 0; door.visible = (o.door ?? 0) < .9;
  };
  G.at = { tower: [0, tT + 4, T0], door: [0, 2, M0 + ML / 2 + 1.5], top: [0, tT + 9, T0], nandi: [0, 1.4, M0 + ML / 2 + 9] };
  return G;
}

function kdWorld3() {
  const scene = new THREE.Scene(), W = { scene, fog0: .00016, sunR: 2500, shadow0: 140, tm: [] };
  W.hemi = new THREE.HemisphereLight('#B8C8E8', '#4A4036', .35); scene.add(W.hemi);
  W.sun = new THREE.DirectionalLight('#FFC890', 3); W.sun.castShadow = true; W.sun.shadow.mapSize.set(4096, 4096);
  W.sun.shadow.bias = -.0004; W.sun.shadow.normalBias = .08; scene.add(W.sun, W.sun.target);
  scene.fog = new THREE.FogExp2('#C9B090', W.fog0);
  const tm = kdTerrainMat3({ k: 1, e0: KT.e0, scale: 1 }); W.tm.push(tm);
  const ground = mesh3(scene, kdGrid3(KTD, 1, (lon, lat) => { const [x, z] = KT.xz(lon, lat); return [x, KT.h(x, z), z]; }), tm, [0, 0, 0], { cast: true }); ground.receiveShadow = true;
  // the wider range round the tile (its centre dropped under the fine tile)
  const far = mesh3(scene, kdGrid3(KHD, 2, (lon, lat) => { const [x, z] = KT.xz(lon, lat), inT = lon > KTD.lon0 + .002 && lon < KTD.lon1 - .002 && lat > KTD.lat0 + .002 && lat < KTD.lat1 - .002; return [x, (KHD.at(lon, lat) - KT.e0) * KT.vex - (inT ? 60 : 0) - 2, z]; }), tm, [0, 0, 0], { cast: false }); far.receiveShadow = true;
  // the town: houses down the valley either side of the path (a plaza before the temple), tin roofs
  const town = (() => {
    const R = lcg(41), pts = [];
    for (let i = 0; i < 4000 && pts.length < 420; i++) { const z = 110 + R() * 650, side = R() < .5 ? -1 : 1, x = side * (12 + R() * (z < 300 ? 70 : 110)) + Math.sin(z / 90) * 14, y = KT.h(x, z);
      const sl = Math.abs(KT.h(x + 6, z) - KT.h(x - 6, z)) + Math.abs(KT.h(x, z + 6) - KT.h(x, z - 6)); if (sl > 6) continue;
      if (pts.some(p => Math.abs(p[0] - x) < 9 && Math.abs(p[2] - z) < 9)) continue;
      pts.push([x, y, z, 7 + R() * 6, 4 + Math.floor(R() * 3) * 3, 7 + R() * 5, R()]); }
    const wall = ['#8E887E', '#7E786E', '#9A9286', '#76726C', '#8C7E6A', '#827A70'], roofC = ['#3A5068', '#6A3A34', '#4A5A4A', '#5A5A5A', '#6A5A44', '#40506A'];
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: .9 }), pts.length);
    const rf = new THREE.InstancedMesh(new THREE.ConeGeometry(.75, .35, 4, 1).rotateY(Math.PI / 4).translate(0, .175, 0), new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: .55, metalness: .3 }), pts.length);
    const dm = new THREE.Object3D(), col = new THREE.Color();
    pts.forEach(([x, y, z, w, h, d, q], i) => { dm.position.set(x, y - 1.5, z); dm.scale.set(w, h + 1.5, d); dm.rotation.set(0, (q - .5) * .2, 0); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); im.setColorAt(i, col.set(wall[Math.floor(q * 6)]));
      dm.position.set(x, y + h, z); dm.scale.set(w * 1.05, 3 + q * 2, d * 1.05); dm.updateMatrix(); rf.setMatrixAt(i, dm.matrix); rf.setColorAt(i, col.set(roofC[Math.floor(q * 97) % 6])); });
    [im, rf].forEach(m => { m.castShadow = m.receiveShadow = true; scene.add(m); });
    const lights = kdLights3(scene, pts.filter((p, i) => i % 2 === 0).map(([x, y, z, w, h], i) => [x + (i % 3 - 1) * 2, y + h * .5, z + 3, 1.3, ['#FFB060', '#FFC890', '#F4E8D0'][i % 3], 1.5]));
    return { im, rf, pts, lights };
  })();
  // the temple, its plaza paving, lamps round it
  const pave = mesh3(scene, new THREE.PlaneGeometry(64, 150), stone3({ col: '#8A8680', rows: 8, cols: 8, seed: 21, rep: [8, 18], bumpK: 1.2 }), [0, .05, 40], { rot: [-Math.PI / 2, 0, 0], cast: false }); pave.receiveShadow = true;
  pave.material.polygonOffset = true; pave.material.polygonOffsetFactor = -2; pave.material.polygonOffsetUnits = -2;
  const T = kedTemple3(scene); const paveCol = pave.material.color.clone();
  const lamps = kdLights3(scene, [...Array(24)].map((_, i) => { const s = i < 12 ? -1 : 1, k = i % 12; return [s * 14, 1.4, 22 + k * 8, 1.2, '#FFC870', 2.4]; }));
  // the boulder behind the temple (the Bhim Shila: it came down in June 2013)
  const bm = stone3({ col: '#8A847A', rows: 1, cols: 1, seed: 61, mottle: 3, speck: 2, bumpK: 6, rough: .95 });
  const bg = new THREE.IcosahedronGeometry(1, 4), bp = bg.attributes.position; for (let i = 0; i < bp.count; i++) { const v = V3(bp.getX(i), bp.getY(i), bp.getZ(i)); let k = 1 + .5 * (kdFbm(v.x * 1.6 + 3, v.z * 1.6 + v.y * 1.7, 4) - .5) + .12 * (kdFbm(v.x * 6, v.y * 6 + v.z * 3, 3) - .5); k *= 1 - .25 * Math.max(0, v.y) ** 3; bp.setXYZ(i, v.x * k, v.y * k, v.z * k); } bg.computeVertexNormals();
  const shila = mesh3(scene, bg, bm, [1.5, 2.2, -27], { scale: [6.5, 3.6, 4.2], rot: [0, .3, .05] }); shila.castShadow = shila.receiveShadow = true;
  // the samadhi behind the temple: a small platform and shrine (as it stands after 2021)
  const sam = new THREE.Group(); sam.position.set(-6, KT.h(-6, -62), -62); scene.add(sam);
  block3(sam, 10, 1, 10, stone3({ col: '#9A968E', rows: 2, cols: 4, seed: 71, rep: [2, 1] }), [0, -.2, 0]);
  const samGlow = glow3(sam, [0, 2.4, 0], 9, '#FFD890', 0);
  // the legend's rock: where the buffalo went into the ground: a hump of dark rock, half in the earth (three-sided)
  const hump = new THREE.Group(); scene.add(hump); hump.position.set(0, 0, -8);
  const hg = new THREE.IcosahedronGeometry(1, 5), hpp = hg.attributes.position;
  for (let i = 0; i < hpp.count; i++) { let x = hpp.getX(i), y = hpp.getY(i), z = hpp.getZ(i); const a = Math.atan2(z, x), tri = 1 - .12 * Math.cos(3 * a); const k = (1 + .08 * (kdFbm(x * 3 + 5, z * 3 + y * 2, 3) - .5)) * tri; hpp.setXYZ(i, x * k, Math.max(y, -.2) * k, z * k); } hg.computeVertexNormals();
  const humpM = new THREE.MeshStandardMaterial({ color: '#3A3632', roughness: .55, metalness: .05, bumpMap: stoneTex({ seed: 81, rows: 1, cols: 1, mottle: 2.5, speck: 1.5 }).bump, bumpScale: 1.2 });
  const humpMesh = mesh3(hump, hg, humpM, [0, .1, 0], { scale: [2.4, 1.5, 1.7] }); humpMesh.castShadow = humpMesh.receiveShadow = true;
  const humpGlow = glow3(hump, [0, 1.2, 0], 16, '#FFD27A', 0), humpCore = glow3(hump, [0, 1, 0], 5, '#FFFFFF', 0);
  const humpLight = new THREE.PointLight('#FFC878', 0, 40, 1.6); humpLight.position.set(2.5, 3.2, 3); hump.add(humpLight);
  const humpPillar = pillar3(scene, [0, 0, -8], { h: 3000, r: 3, col: '#FFD27A' }); humpPillar.set(0, 0);
  const modern = [T, town.im, town.rf, town.lights, pave, lamps, sam, shila];
  W.mood = (name, o = {}) => {
    const t = o.t ?? 0, anc = !!o.ancient;
    modern.forEach(m => m.visible = !anc); if (o.shila === false) shila.visible = false;
    hump.visible = o.hump ?? anc; humpLight.intensity = 60 * (o.humpGlow ?? 0); humpGlow.material.opacity = .8 * (o.humpGlow ?? 0); humpCore.material.opacity = .9 * (o.humpGlow ?? 0);
    if (!anc) { const nl = name === 'night' || name === 'blue' || name === 'storm'; town.lights.set(t, o.lights ?? (nl ? 1 : name === 'dusk' ? .5 : 0)); lamps.set(t, o.lamps ?? (nl ? 1 : name === 'dusk' ? .7 : 0)); T.set(t, { flag: o.wind ?? .6, snow: clamp(((o.snow ?? 0) - .3) / .5), door: o.door, flagOn: (o.snow ?? 0) < .5 }); }
    samGlow.material.opacity = o.samGlow ?? 0; pave.material.color.copy(paveCol).lerp(new THREE.Color('#F4F6FF'), clamp(((o.snow ?? 0) - .25) / .5) * .9); pave.material.bumpScale = 1.2 * (1 - clamp(((o.snow ?? 0) - .25) / .5));
    return kdMood(W, name, o);
  };
  Object.assign(W, { ground, far, town, temple: T, shila, hump, humpPillar, sam, at: { T: [0, 0, 0], tower: T.at.tower, door: T.at.door, nandi: T.at.nandi, shila: [1.5, 3, -27], sam: [-6, sam.position.y, -62], hump: [0, 1, -8] } });
  return W;
}

// ================= the Kedar range (1 unit = 10 m) =================
const KR = { k: 10, vex: 1.25 };
KR.kx = 111320 * Math.cos(KD.lat * Math.PI / 180) / KR.k; KR.kz = 110700 / KR.k;
KR.xz = (lon, lat) => [(lon - KD.lon) * KR.kx, -(lat - KD.lat) * KR.kz];
KR.e0 = 3000;
KR.y = (e) => (e - KR.e0) / KR.k * KR.vex;
KR.at = (lon, lat, lift = 0) => { const [x, z] = KR.xz(lon, lat); return [x, KR.y(KHD.at(lon, lat)) + lift, z]; };
// the places (Wikipedia: Panch Kedar's coordinates; Badrinath, Ukhimath, Gaurikund)
const KPL = {
  kedarnath: [79.0669, 30.7352], tungnath: [79.2153, 30.4894], rudranath: [79.3183, 30.5194], madhya: [79.2161, 30.6369], kalpeshwar: [79.4229, 30.5770],
  badrinath: [79.4938, 30.7433], guptkashi: [79.0786, 30.5232], ukhimath: [79.2210, 30.5170], gaurikund: [78.9998, 30.6526],
};
function khWorld3() {
  const scene = new THREE.Scene(), W = { scene, fog0: .000045, sunR: 9000, shadow0: 4000, tm: [] };
  W.hemi = new THREE.HemisphereLight('#B8C8E8', '#4A4036', .35); scene.add(W.hemi);
  W.sun = new THREE.DirectionalLight('#FFC890', 3); W.sun.castShadow = true; W.sun.shadow.mapSize.set(4096, 4096);
  W.sun.shadow.bias = -.0006; W.sun.shadow.normalBias = 2; scene.add(W.sun, W.sun.target);
  scene.fog = new THREE.FogExp2('#C9B090', W.fog0);
  const tm = kdTerrainMat3({ k: KR.k / KR.vex, e0: KR.e0, scale: .1 }); W.tm.push(tm);
  const ground = mesh3(scene, kdGrid3(KHD, 1, (lon, lat) => { const [x, z] = KR.xz(lon, lat); return [x, KR.y(KHD.at(lon, lat)), z]; }), tm, [0, 0, 0], { cast: true }); ground.receiveShadow = true;
  const P = {}; for (const k in KPL) P[k] = KR.at(...KPL[k]);
  const pil = {}; for (const k of ['kedarnath', 'tungnath', 'rudranath', 'madhya', 'kalpeshwar', 'badrinath']) { pil[k] = pillar3(scene, P[k], { h: 2400, r: 26, col: '#FFD27A' }); pil[k].set(0, 0); }
  // the doli's road: torch lights going down from Kedarnath to Ukhimath (the valley floor, roughly: along the line,
  // each point dropped to the lowest ground across it)
  const road = (() => { const a = P.kedarnath, b = P.ukhimath, pts = []; for (let i = 0; i <= 120; i++) { const u = i / 120; let best = null; for (let d = -60; d <= 60; d += 6) { const x = lerp(a[0], b[0], u) + d * .8, z = lerp(a[2], b[2], u) + d * .6, lon = KD.lon + x / KR.kx, lat = KD.lat - z / KR.kz, y = KR.y(KHD.at(lon, lat)); if (!best || y < best[1]) best = [x, y + 3, z]; } pts.push(best); } return pts; })();
  W.mood = (name, o = {}) => kdMood(W, name, o);
  Object.assign(W, { ground, P, pil, road });
  return W;
}
