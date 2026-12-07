// agar_sets.js: the worlds of ad 132 (Did our ancestors burn AGARBATTIS?). Units metres, y up.
//   tableWorld3(): a dark puja ledge, macro scale, every prop in a row along x (one key light follows the shot):
//     x 0     the agarbatti in its brass stand (+ a chip of agarwood)
//     x .6    a clay bowl of live coals; guggul tears drop onto them (Atharvaveda)
//     x 1.2   three leaf plates: resin tears, agarwood chips, a ball of hand-mixed paste (Mahabharata)
//     x 1.9   a grinding stone: a reed, the herb paste wrapped round it (a barley-shaped wick), pulled out (Charaka)
//     x 2.5   a brass bowl of sand with coreless incense sticks (dhupavarti)
//     x 3.1   a board: a bamboo splint rolled in paste; a cup filling with sticks
//     x -.62 / -.42 / -.22   a dhunuchi, a sambrani bowl, a guggul dish on a dung cake (the old ways, still alive)
//   yardWorld3(): a sunny yard of mats with thousands of sticks laid out to dry (the industry).
//   smokeWisp() / smokeBillow(): incense smoke drawn in 2D over the frame along world-space paths (DOF would blur a
//   transparent 3D smoke by the wall behind it).

const AG = { stick: [0, 0, 0], coals: [.6, 0, 0], plates: [1.2, 0, 0], sil: [1.9, 0, 0], varti: [2.5, 0, 0], board: [3.1, 0, 0],
  dhunuchi: [-.19, 0, -.03], sambrani: [.08, 0, -.1], guggul: [-.1, 0, .06] };
const AXIS_YAW = -1.16;   // the wick and the bamboo splint lie pointing at the camera, so a tall frame holds them
const STICK_TOP = .229;    // the top of the agarbatti's ash, where its smoke starts (y)

// ---------- textures ----------
const speckTex = (key, base, dots, n = 9000, S = 256) => tex3(key, S, S, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, S, S); const r = lcg(key.length * 7 + 3);
  for (let i = 0; i < n; i++) { g.fillStyle = dots[Math.floor(r() * dots.length)]; const s = r() < .85 ? 1 : 2; g.fillRect(r() * S, r() * S, s, s); }
});
const fibreTex = (key, base, line, n = 120, S = 256) => tex3(key, S, S, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, S, S); const r = lcg(key.length * 13 + 1);
  for (let i = 0; i < n; i++) { g.strokeStyle = line + Math.floor(20 + r() * 70).toString(16).padStart(2, '0'); g.lineWidth = .5 + r() * 1.5; const x = r() * S; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + r() * 6 - 3, S * .3, x + r() * 6 - 3, S * .6, x + r() * 4 - 2, S); g.stroke(); }
});
const crackTex = () => tex3('ag_cracks', 256, 256, (g) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); const r = lcg(41);
  for (let i = 0; i < 60; i++) { let x = r() * 256, y = r() * 256; g.strokeStyle = `rgba(255,${120 + r() * 80 | 0},40,${.5 + r() * .5})`; g.lineWidth = .8 + r() * 2.4; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += r() * 30 - 15; y += r() * 30 - 15; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 30; i++) { const x = r() * 256, y = r() * 256, rr = 6 + r() * 20, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(255,150,50,.8)'); gr.addColorStop(1, 'rgba(255,80,20,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
});
const veinTex = () => tex3('ag_leaf', 256, 256, (g) => {
  g.fillStyle = '#6A7034'; g.fillRect(0, 0, 256, 256); const r = lcg(5);
  for (let i = 0; i < 40; i++) { const x = r() * 256, y = r() * 256, rr = 20 + r() * 50, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(${r() < .5 ? '90,70,30' : '120,130,60'},.35)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  g.strokeStyle = 'rgba(210,200,140,.35)'; g.lineWidth = 2; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 140, 128 + Math.sin(a) * 140); g.stroke(); }
  g.strokeStyle = 'rgba(60,50,20,.5)'; g.lineWidth = 1.4; for (let k = 1; k < 5; k++) { g.beginPath(); g.arc(128, 128, k * 28, 0, TAU); g.stroke(); }
});

// ---------- geometry helpers ----------
// a lumpy little rock (coals, resin tears, chips): an icosahedron with its vertices pushed about
function lump3(r, seed, o = {}) {
  let g = new THREE.IcosahedronGeometry(1, o.detail ?? 3); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = THREE.mergeVertices(g);
  const p = g.attributes.position, rnd = lcg(seed), v = V3(), uv = new Float32Array(p.count * 2);
  const sx = o.sx ?? 1, sy = o.sy ?? 1, sz = o.sz ?? 1, j = o.jag ?? .25, f = [2 + rnd() * 3, 2 + rnd() * 3, 2 + rnd() * 3], ph = [rnd() * 9, rnd() * 9, rnd() * 9];
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const n = Math.sin(v.x * f[0] + ph[0]) * Math.sin(v.y * f[1] + ph[1]) * Math.sin(v.z * f[2] + ph[2]) + .35 * Math.sin(v.x * f[1] * 2.3 + ph[2]) * Math.sin(v.z * f[0] * 2.1 + ph[1]);
    const k = r * (1 + j * n);
    uv[i * 2] = Math.atan2(v.z, v.x) / TAU + .5; uv[i * 2 + 1] = Math.acos(clamp(v.y, -1, 1)) / Math.PI;
    p.setXYZ(i, v.x * k * sx, v.y * k * sy, v.z * k * sz);
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}
// a hollow turned shape: outer profile [[r, y], ...] from bottom to top, a bore of radius rin through it
const hollow3 = (outer, rin, segs = 40) => lathe3([[rin, outer[0][1]], ...outer, [rin, outer.at(-1)[1]], [rin, outer[0][1]]], segs);
// the barley-grain wick (Charaka: like a yava, thumb-thick, eight fingers long), along y from 0 to L
const wickProfile = (L, R) => { const P = []; for (let i = 0; i <= 24; i++) { const s = i / 24; P.push([R * Math.pow(Math.sin(Math.PI * (.06 + .88 * s)), .62), s * L]); } return P; };

// ================= the table =================
function tableWorld3() {
  GL3.localClippingEnabled = true;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#050304');
  const E = studioEnv3({ boxes: [[-6, 6, 6, 5, 3, 3], [6, 3, -4, 2, 6, 2.5], [0, 10, 0, 6, 6, 1.2]], room: '#0A0706', floor: .5 });
  scene.environment = E; scene.environmentIntensity = .35;
  // the ledge and the wall behind it
  const wood = pbr3('darkwood', { rep: [6, 2], tint: '#8A6A50', normalK: .8 });
  mesh3(scene, new THREE.PlaneGeometry(6, 1.6), wood, [1.3, 0, -.2], { rot: [-Math.PI / 2, 0, 0], cast: false });
  const wall = pbr3('plaster', { rep: [5, 2], tint: '#5A4030', normalK: 1.2 });
  mesh3(scene, new THREE.PlaneGeometry(9, 3), wall, [1.3, 1.2, -1.0], { cast: false });
  // far lamps on the wall shelf: little hot spheres the lens turns into bokeh
  const lampM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, .62, .2) });
  const bokeh = []; const rb = lcg(77);
  for (let i = 0; i < 60; i++) { const m = mesh3(scene, new THREE.SphereGeometry(.004 + rb() * .005, 8, 6), lampM, [-1.3 + i * .09 + rb() * .06, .12 + rb() * .6, -.9 - rb() * .08], { cast: false, receive: false }); bokeh.push(m); }
  // lights: a warm key (a spot that follows the shot), a cool rim behind, a dim fill
  const key = new THREE.SpotLight('#FFC690', 6, 4, .5, .6, 1.4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.camera.near = .05; key.shadow.camera.far = 4; key.shadow.bias = -.0004; key.shadow.normalBias = .002;
  scene.add(key, key.target);
  const rim = new THREE.SpotLight('#9FB8FF', 3, 4, .6, .8, 1.4); scene.add(rim, rim.target);
  const fill = new THREE.HemisphereLight('#3A2E40', '#140C08', .25); scene.add(fill);
  const emb = new THREE.PointLight('#FF7A2A', 0, .5, 2); scene.add(emb);
  const wallL = new THREE.PointLight('#FF9A50', .6, 1.6, 1.5); scene.add(wallL);       // a warm pool on the wall behind       // the glow of whatever is burning

  const brass = metal3('#C89A48', .3), clay = new THREE.MeshStandardMaterial({ color: '#6A3A24', roughness: .92 });
  const clayDk = new THREE.MeshStandardMaterial({ color: '#5E2E1A', roughness: .95 });
  const emberM = (k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(5 * k, 1.6 * k, .35 * k) });
  const glowsprites = [];
  const halo = (parent, pos, size, col, a) => { const s = glow3(parent, pos, size, col, a); glowsprites.push(s); return s; };

  // ---------- A · the agarbatti ----------
  const A = new THREE.Group(); A.position.set(...AG.stick); scene.add(A);
  mesh3(A, lathe3([[.0, 0], [.03, 0], [.032, .003], [.028, .006], [.012, .009], [.006, .016], [.0045, .022], [.0, .022]], 48), brass, [0, 0, 0]);
  const bambooM = new THREE.MeshStandardMaterial({ map: fibreTex('ag_bamboo', '#C9A266', '#7A5A2A').rep(1, 3), roughness: .6, color: '#FFFFFF' });
  const coatM = new THREE.MeshStandardMaterial({ map: speckTex('ag_coat', '#2E1C14', ['#140A06', '#4A3020', '#6A4A30', '#1E120C']).rep(1, 8), roughness: 1, color: '#FFFFFF' });
  mesh3(A, new THREE.CylinderGeometry(.0012, .0012, .22, 10), bambooM, [0, .116, 0]);                    // the core
  const coat = mesh3(A, new THREE.CylinderGeometry(.0026, .0028, .155, 18), coatM, [0, .1375, 0]);           // the paste on it (x-ray turns it to glass)
  const ash = mesh3(A, new THREE.CylinderGeometry(.0014, .0024, .01, 14), new THREE.MeshStandardMaterial({ color: '#9A948C', roughness: 1 }), [0, .224, 0]);
  const tipM = emberM(1); const tip = mesh3(A, new THREE.CylinderGeometry(.0027, .0028, .004, 16), tipM, [0, .217, 0], { cast: false });
  const tipHalo = halo(A, [0, .218, 0], .014, '#FF8A3A', .6);
  const chip = mesh3(A, lump3(.012, 9, { sx: 1.8, sy: .35, sz: .7, jag: .3 }), new THREE.MeshStandardMaterial({ map: fibreTex('ag_agar', '#3A2214', '#100604').rep(2, 1), roughness: .7 }), [-.055, .004, .035], { rot: [0, .5, 0] });

  // ---------- B · the coal bowl (Atharvaveda) ----------
  const B = new THREE.Group(); B.position.set(...AG.coals); scene.add(B);
  mesh3(B, hollow3([[.03, 0], [.05, .008], [.06, .03], [.058, .045], [.054, .047]], .001), clay);
  mesh3(B, new THREE.CircleGeometry(.05, 32), clayDk, [0, .03, 0], { rot: [-Math.PI / 2, 0, 0] });
  const coalM = new THREE.MeshStandardMaterial({ color: '#1A1412', roughness: .95, emissive: '#FFFFFF', emissiveMap: crackTex().rep(2, 2), emissiveIntensity: 3 });
  const coals = []; const rc = lcg(12);
  for (let i = 0; i < 14; i++) { const a = rc() * TAU, d = rc() * .036, r = .009 + rc() * .007; coals.push(mesh3(B, lump3(r, 30 + i, { sy: .7 }), coalM, [Math.cos(a) * d, .034 + r * .4 + (d < .015 ? .004 : 0), Math.sin(a) * d], { rot: [rc() * 3, rc() * 3, 0] })); }
  const resinM = new THREE.MeshPhysicalMaterial({ color: '#8A5418', roughness: .25, clearcoat: 1, clearcoatRoughness: .08, emissive: '#3A1804', emissiveIntensity: .25 });
  const tears = []; for (let i = 0; i < 5; i++) tears.push(mesh3(B, lump3(.0045 + i * .0004, 60 + i, { sx: .8, sy: 1.2, jag: .18 }), resinM, [0, 0, 0]));
  const coalHalo = halo(B, [0, .045, 0], .09, '#FF6A2A', .3);

  // ---------- C · three leaf plates (Mahabharata) ----------
  const C = new THREE.Group(); C.position.set(...AG.plates); scene.add(C);
  const leafM = new THREE.MeshStandardMaterial({ map: veinTex(), roughness: .75, side: THREE.DoubleSide });
  const plates = [-.1, 0, .1].map((z) => { const p = new THREE.Group(); p.position.set(0, 0, z); C.add(p); mesh3(p, lathe3([[0, .002], [.035, .003], [.045, .008], [.048, .012]], 40), leafM); return p; });
  const rp = lcg(21);
  for (let i = 0; i < 16; i++) { const a = rp() * TAU, d = rp() * .022; mesh3(plates[0], lump3(.006 + rp() * .004, 100 + i, { sx: .9, sy: 1.3, jag: .2 }), resinM, [Math.cos(a) * d, .007 + rp() * .006, Math.sin(a) * d], { rot: [rp() * 3, rp() * 3, rp() * 3] }); }
  const agarM = new THREE.MeshStandardMaterial({ map: fibreTex('ag_agar2', '#4A2C18', '#120804').rep(1, 2), roughness: .65 });
  for (let i = 0; i < 12; i++) { const a = rp() * TAU, d = rp() * .02; mesh3(plates[1], new THREE.BoxGeometry(.018 + rp() * .01, .0018, .003 + rp() * .003), agarM, [Math.cos(a) * d, .008 + i * .0012, Math.sin(a) * d], { rot: [rp() * .3, rp() * 3, rp() * .3] }); }
  mesh3(plates[2], lump3(.019, 140, { sy: .8, jag: .12, detail: 3 }), new THREE.MeshStandardMaterial({ map: speckTex('ag_paste', '#3A2618', ['#1A0E08', '#5A3C24', '#2A3A18', '#6A5030']).rep(2, 2), roughness: .95 }), [0, .02, 0]);
  for (let i = 0; i < 3; i++) mesh3(plates[2], lump3(.006, 150 + i, { sy: .8, jag: .15 }), new THREE.MeshStandardMaterial({ color: ['#8A6A3A', '#4A5A26', '#6A3A20'][i], roughness: .9 }), [.022 * Math.cos(i * 2.1 + 1), .008, .022 * Math.sin(i * 2.1 + 1)]);

  // ---------- D · Charaka's wick on a grinding stone ----------
  const D = new THREE.Group(); D.position.set(...AG.sil); D.rotation.y = AXIS_YAW; scene.add(D);
  block3(D, .3, .03, .16, stone3({ col: '#6E6A62', rows: 1, cols: 1, speck: 1.4, mottle: .8, seed: 4, rep: [1, 1], bumpK: 1.2 }), [0, 0, 0]);
  const reedM = new THREE.MeshStandardMaterial({ map: fibreTex('ag_reed', '#CDB57A', '#8A7440').rep(1, 2), roughness: .55 });
  const L = .16, RW = .011;
  const reed = new THREE.Group(); D.add(reed);
  mesh3(reed, hollow3([[.0035, 0], [.0035, .24]], .0022, 16), reedM, [0, 0, 0], { rot: [0, 0, -Math.PI / 2] });      // lies along +x from its root
  const wetM = new THREE.MeshStandardMaterial({ map: speckTex('ag_wick', '#56602C', ['#2A3412', '#7A7A3A', '#3A2A14', '#8A8A50']).rep(2, 3), roughness: .45, color: '#FFFFFF', side: THREE.DoubleSide, clippingPlanes: [new THREE.Plane(V3(-1, 0, 0), 0)] });
  const wick = mesh3(D, hollow3(wickProfile(L, RW), .0036, 44), wetM, [-.08, .03 + RW, 0], { rot: [0, 0, -Math.PI / 2] });
  const wickTip = mesh3(D, new THREE.SphereGeometry(.0042, 12, 8), emberM(1), [-.08 + L - .002, .03 + RW, 0], { cast: false });
  const wickHalo = halo(D, [-.08 + L, .03 + RW, 0], .05, '#FF8A3A', .5);
  mesh3(D, lump3(.024, 170, { sy: .45, jag: .2, detail: 3 }), new THREE.MeshStandardMaterial({ map: speckTex('ag_herb', '#4A5A22', ['#2A3410', '#6A7A30', '#3A2A12']).rep(2, 2), roughness: .5 }), [.09, .034, .05]);
  const herbs = []; const rh = lcg(33);
  for (let i = 0; i < 7; i++) herbs.push(mesh3(D, new THREE.PlaneGeometry(.03, .012), new THREE.MeshStandardMaterial({ color: ['#4E6A24', '#6A7A2A', '#3E5A1E'][i % 3], roughness: .7, side: THREE.DoubleSide }), [.04 + rh() * .1, .0305 + i * .0004, -.05 + rh() * .03], { rot: [-Math.PI / 2, 0, rh() * 3] }));
  // the smoking pipe (dhumanetra): a tapered brass tube the wick sits in
  const pipe = mesh3(D, hollow3([[.015, 0], [.013, .05], [.005, .16], [.004, .2]], .0025, 32), brass, [0, 0, 0], { rot: [0, 0, Math.PI / 2] });

  // ---------- E · coreless incense sticks (dhupavarti) ----------
  const Eg = new THREE.Group(); Eg.position.set(...AG.varti); scene.add(Eg);
  mesh3(Eg, hollow3([[.03, 0], [.045, .01], [.05, .03], [.047, .036]], .001), clay);
  mesh3(Eg, new THREE.CircleGeometry(.046, 32), new THREE.MeshStandardMaterial({ map: speckTex('ag_sand', '#9A8A72', ['#6A5A48', '#C8B89A', '#5A4A3A']), roughness: 1 }), [0, .03, 0], { rot: [-Math.PI / 2, 0, 0] });
  const vartiM = new THREE.MeshStandardMaterial({ map: speckTex('ag_varti', '#5A3A22', ['#2A1A10', '#7A5A3A', '#3A2A18']).rep(1, 6), roughness: 1 });
  const VARTI_TIPS = []; // each { g, h }: the smoke starts at h + .012
  [[-.018, -.01, -.12, .05], [0, .012, .04, .02], [.02, -.006, .1, -.04], [-.006, -.02, -.02, -.1], [.012, .02, .08, .1]].forEach(([x, z, rx, rz], i) => {
    const h = .11 + i * .008, g = new THREE.Group(); g.position.set(x, .028, z); g.rotation.set(rx * .5, 0, rz * .5); Eg.add(g);
    mesh3(g, new THREE.CylinderGeometry(.0032, .0036, h, 12), vartiM, [0, h / 2, 0]);
    mesh3(g, new THREE.CylinderGeometry(.0033, .0034, .004, 12), emberM(.8), [0, h + .002, 0], { cast: false });
    mesh3(g, new THREE.CylinderGeometry(.0018, .0031, .008, 12), new THREE.MeshStandardMaterial({ color: '#9A948C', roughness: 1 }), [0, h + .008, 0]);
    VARTI_TIPS.push({ g, h });
  });

  // ---------- F · the bamboo stick, rolled in paste; a cup filling with sticks ----------
  const F = new THREE.Group(); F.position.set(...AG.board); F.rotation.y = AXIS_YAW; scene.add(F);
  block3(F, .34, .015, .16, new THREE.MeshStandardMaterial({ map: fibreTex('ag_jute', '#A08868', '#5A4430', 260).rep(3, 3), roughness: .95 }), [0, 0, 0]);
  const splint = mesh3(F, new THREE.CylinderGeometry(.0012, .0012, .24, 10), bambooM, [0, .0175, 0], { rot: [0, 0, -Math.PI / 2] });
  const coatF = new THREE.MeshStandardMaterial({ map: speckTex('ag_coat', '#2E1C14', ['#140A06', '#4A3020']).rep(1, 8), roughness: 1, clippingPlanes: [new THREE.Plane(V3(-1, 0, 0), 0)] });
  const splintCoat = mesh3(F, new THREE.CylinderGeometry(.0028, .0028, .17, 18), coatF, [.025, .0175, 0], { rot: [0, 0, -Math.PI / 2] });
  mesh3(F, lump3(.02, 190, { sy: .5, jag: .15, detail: 3 }), coatM, [-.1, .025, .04]);
  // the cup and the sticks in it (instanced; count grows)
  const CUP = [-.07, .015, -.07]; const cupM = mesh3(F, hollow3([[.024, 0], [.026, .05], [.027, .06]], .022, 32), clay, CUP);
  const NB = 260, bundle = new THREE.InstancedMesh(new THREE.CylinderGeometry(.0026, .0026, .2, 8), coatM, NB);
  const bundleBase = new THREE.InstancedMesh(new THREE.CylinderGeometry(.0012, .0012, .05, 6), bambooM, NB);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), rbn = lcg(91);
  for (let i = 0; i < NB; i++) {
    const a = rbn() * TAU, d = Math.sqrt(rbn()) * .018, tilt = d / .018 * .2 + rbn() * .05;
    e.set(Math.sin(a) * tilt, 0, -Math.cos(a) * tilt); q.setFromEuler(e);
    const base = V3(CUP[0] + Math.cos(a) * d, .03, CUP[2] + Math.sin(a) * d), up = V3(0, 1, 0).applyQuaternion(q);
    m4.compose(base.clone().add(up.clone().multiplyScalar(.15)), q, V3(1, 1, 1)); bundle.setMatrixAt(i, m4);
    m4.compose(base.clone().add(up.clone().multiplyScalar(.035)), q, V3(1, 1, 1)); bundleBase.setMatrixAt(i, m4);
  }
  bundle.castShadow = bundleBase.castShadow = true; F.add(bundle, bundleBase);

  // ---------- G · the old ways ----------
  const G = new THREE.Group(); scene.add(G);
  const smokeTip = {};
  // the dhunuchi: a clay chalice on a stem, coconut husk smouldering in it
  const dh = new THREE.Group(); dh.position.set(...AG.dhunuchi); G.add(dh);
  mesh3(dh, lathe3([[0, 0], [.04, 0], [.042, .006], [.016, .014], [.012, .05], [.02, .062], [.05, .09], [.058, .118], [.056, .121], [.045, .1], [0, .095]], 48), clay);
  const husk = new THREE.MeshStandardMaterial({ map: fibreTex('ag_husk', '#6A4A2A', '#2A1808', 200).rep(2, 2), roughness: 1, emissive: '#FFFFFF', emissiveMap: crackTex(), emissiveIntensity: 1.4 });
  for (let i = 0; i < 7; i++) mesh3(dh, lump3(.014, 200 + i, { sx: 1.4, sy: .6, jag: .35 }), husk, [Math.cos(i * 1.7) * .022, .105 + (i % 3) * .004, Math.sin(i * 1.7) * .022], { rot: [i, i * 2, 0] });
  smokeTip.dhunuchi = [AG.dhunuchi[0], .125, AG.dhunuchi[2]];
  // the sambrani bowl: brass, three feet, a long handle
  const sb = new THREE.Group(); sb.position.set(...AG.sambrani); G.add(sb);
  mesh3(sb, hollow3([[.025, .012], [.04, .02], [.048, .045], [.046, .05]], .001), brass);
  [0, 1, 2].forEach(i => mesh3(sb, new THREE.SphereGeometry(.007, 10, 8), brass, [Math.cos(i * TAU / 3) * .022, .007, Math.sin(i * TAU / 3) * .022]));
  mesh3(sb, new THREE.CylinderGeometry(.004, .005, .11, 10), brass, [.075, .05, -.02], { rot: [0, .3, Math.PI / 2 - .25] });
  for (let i = 0; i < 6; i++) mesh3(sb, lump3(.01, 220 + i, { sy: .7 }), coalM, [Math.cos(i * 1.1) * .02, .043, Math.sin(i * 1.1) * .02]);
  mesh3(sb, lump3(.016, 230, { sy: .4, jag: .3 }), new THREE.MeshStandardMaterial({ color: '#E8E0D0', roughness: 1 }), [.004, .052, 0]);
  smokeTip.sambrani = [AG.sambrani[0], .06, AG.sambrani[2]];
  // the guggul dish: a clay saucer, a dung cake, a coal and a tear of guggul
  const gd = new THREE.Group(); gd.position.set(...AG.guggul); G.add(gd);
  mesh3(gd, hollow3([[.03, 0], [.045, .006], [.05, .016]], .001), clay);
  mesh3(gd, lump3(.03, 240, { sy: .22, jag: .1, detail: 2 }), new THREE.MeshStandardMaterial({ map: fibreTex('ag_cake', '#5A4A38', '#2A2018', 160).rep(2, 2), roughness: 1 }), [0, .014, 0]);
  mesh3(gd, lump3(.009, 241, { sy: .7 }), coalM, [.004, .024, 0]);
  mesh3(gd, lump3(.005, 242, { sy: 1.2 }), resinM, [-.004, .03, .003]);
  smokeTip.guggul = [AG.guggul[0], .036, AG.guggul[2]];

  scene.updateMatrixWorld(true);
  // ---------- the controls ----------
  const W3 = { cupM, scene, key, rim, fill, emb, A, B, C, D, Eg, F, G, coat, tip, tipHalo, chip, coals, tears, coalHalo, plates, reed, wick, wetM, wickTip, wickHalo, pipe, VARTI_TIPS, splint, splintCoat, coatF, bundle, bundleBase, bokeh, smokeTip, coalM, husk, tipM, glowsprites, L, RW };
  // aim the key light (and the rim) at a point; the key from the front left, above
  W3.light = (at, o = {}) => {
    const [x, y, z] = at;
    key.position.set(x - (o.kx ?? .45), y + (o.ky ?? .55), z + (o.kz ?? .5)); key.target.position.set(x, y, z); key.intensity = o.k ?? 6; key.angle = o.angle ?? .35; key.color.set(o.col || '#FFC690');
    rim.position.set(x + .5, y + .45, z - .6); rim.target.position.set(x, y + .05, z); rim.intensity = o.rim ?? 3; wallL.position.set(x - (o.wx ?? .1), o.wy ?? .45, -.72); wallL.intensity = o.wall ?? .6; wallL.distance = o.wallR ?? 1.6;
    fill.intensity = o.fill ?? .25; scene.environmentIntensity = o.env ?? .35;
  };
  // a world point from a prop's own frame (D: the wick's stone, F: the board)
  W3.loc = (grp, p) => grp.localToWorld(V3(...p)).toArray();
  // show a material only up to `len` metres along its group's local x from x0 (paste spreading along the reed or splint)
  const clipAlong = (m, grp, x0, len) => { const dir = V3(1, 0, 0).applyQuaternion(grp.quaternion), st = grp.localToWorld(V3(x0, 0, 0)); m.clippingPlanes[0].normal.copy(dir).negate(); m.clippingPlanes[0].constant = dir.dot(st) + len; };
  // per-frame state: what shows and how everything burns
  W3.set = (t, o = {}) => {
    const fl = (s) => .85 + .15 * Math.sin(t * 13 + s) * Math.sin(t * 7.3 + s * 2) + .05 * Math.sin(t * 31 + s);
    A.visible = o.stick ?? true; B.visible = o.coals ?? false; C.visible = o.plates ?? false; D.visible = o.sil ?? false; Eg.visible = o.varti ?? false; F.visible = o.board ?? false; G.visible = o.old ?? false;
    chip.visible = !!o.chip;
    tipM.color.setRGB(5 * fl(1), 1.6 * fl(1), .35); tipHalo.material.opacity = .55 * fl(2);
    coalM.emissiveIntensity = (o.coalGlow ?? 2) * fl(3); husk.emissiveIntensity = 1.4 * fl(5); coalHalo.material.opacity = .35 * fl(4) * (o.coalGlow ?? 2) / 2;
    // the resin tears falling onto the coals (o.drop: seconds since they were let go; -1 = not yet)
    tears.forEach((m, i) => {
      const d = o.drop ?? -1, s = d - i * .12, a = i * 1.3, r = .012 + i * .003, rest = [Math.cos(a) * r, .05 + i * .001, Math.sin(a) * r];
      m.visible = d >= 0 && s > -.4; if (!m.visible) return;
      const y = s <= 0 ? .2 : Math.max(rest[1], .2 - 4.9 * s * s); m.position.set(rest[0], y, rest[2]); m.rotation.set(s * 3 + i, s * 2, 0);
      m.material.emissiveIntensity = .25 + (y <= rest[1] + .001 ? 1.2 : 0);
    });
    // the wick: grows along the reed (o.wrap 0..1), dries (o.dry 0..1), the reed slides out (o.pull 0..1, as metres .22),
    // the wick sits in its pipe and burns (o.burn 0..1)
    const wrap = o.wrap ?? 1; clipAlong(wetM, D, -.08, L * wrap + (wrap >= 1 ? .01 : 0));
    wetM.color.set(mixCol('#FFFFFF', '#E8C890', o.dry ?? 0)); wetM.roughness = lerp(.4, 1, o.dry ?? 0);
    wetM.map.offset.set(0, 0);
    reed.position.set(-.12 + (o.pull ?? 0) * .26, .03 + RW, 0); reed.visible = o.reed ?? true;
    pipe.visible = !!o.pipe; pipe.position.set(-.065, .03 + RW, 0);
    wickTip.visible = wickHalo.visible = (o.burn ?? 0) > 0; wickTip.material.color.setRGB(5 * fl(6), 1.6 * fl(6), .35); wickHalo.material.opacity = .5 * fl(7) * (o.burn ?? 0);
    // the bamboo stick rolled in paste (o.roll 0..1); the cup of sticks (o.many: how many)
    clipAlong(coatF, F, -.06, .17 * (o.roll ?? 1) + ((o.roll ?? 1) >= 1 ? .01 : 0));
    splintCoat.visible = (o.roll ?? 1) > 0;
    const n = Math.round(o.many ?? 0); bundle.count = bundleBase.count = n; bundle.visible = bundleBase.visible = n > 0; cupM.visible = o.cup ?? n > 0;
    splint.visible = splintCoat.visible = o.splint ?? true;
    // the glow on the table from whatever burns here
    if (o.ember) { emb.position.set(...o.ember); emb.intensity = (o.emberK ?? .06) * fl(8); } else emb.intensity = 0;
    bokeh.forEach((m, i) => m.visible = o.bokeh ?? true); lampM.color.setRGB(1.3 * (o.bokehK ?? 1), .62 * (o.bokehK ?? 1), .2 * (o.bokehK ?? 1));
  };
  return W3;
}

// ================= the yard: sticks drying in the sun =================
function yardWorld3() {
  const scene = new THREE.Scene();
  env3(scene, 'evening', { bg: true, k: .7, bgK: .9, rot: 1.2 });
  scene.fog = new THREE.Fog('#E8B888', 8, 40);
  const sun = new THREE.DirectionalLight('#FFC890', 3.4); sun.position.set(-8, 4.5, 3); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: .5, far: 30 }); sun.shadow.bias = -.0003; scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight('#BCD4FF', '#8A6A48', .5));
  mesh3(scene, new THREE.PlaneGeometry(80, 80), pbr3('dirt', { rep: [30, 30], tint: '#C8A880' }), [0, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  // mats on low frames, rows going away; sticks laid side by side on each (alternating paste and bare ends)
  const matM = new THREE.MeshStandardMaterial({ map: tex3('ag_mat', 128, 128, (g) => { g.fillStyle = '#C0A272'; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(110,80,40,.22)'; g.lineWidth = 1.5; for (let i = 0; i < 128; i += 6) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.stroke(); } }).rep(20, 6), roughness: .9 });
  const legM = new THREE.MeshStandardMaterial({ color: '#5A4028', roughness: .9 });
  const coatM = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 1 }), bamM = new THREE.MeshStandardMaterial({ color: '#D6B070', roughness: .6 });
  const rows = [], perMat = 210, mats = [];
  for (let r = 0; r < 7; r++) for (let k = 0; k < 3; k++) mats.push([(k - 1) * 2.3, -r * 1.5]);
  const N = mats.length * perMat, sticks = new THREE.InstancedMesh(new THREE.CylinderGeometry(.0028, .0028, .2, 6), coatM, N), ends = new THREE.InstancedMesh(new THREE.CylinderGeometry(.0013, .0013, .05, 5), bamM, N);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), rr = lcg(5);
  let i = 0;
  mats.forEach(([x, z], mi) => {
    block3(scene, 2, .02, .6, matM, [x, .5, z]); [[-.95, -.27], [.95, -.27], [-.95, .27], [.95, .27]].forEach(([dx, dz]) => block3(scene, .04, .5, .04, legM, [x + dx, 0, z + dz]));
    for (let j = 0; j < perMat; j++) {
      const sx = x - .97 + j * (1.94 / perMat), side = (Math.floor(j / 30) % 2) ? 1 : -1, jz = (rr() - .5) * .012;
      const qq = q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), (rr() - .5) * .04));
      m4.compose(V3(sx, .524, z + side * .025 + jz), qq, V3(1, 1, 1)); sticks.setMatrixAt(i, m4); sticks.setColorAt(i, new THREE.Color(['#3A2418', '#2A1A12', '#5A2A1E', '#2E3A1E', '#4A2A3A'][(mi + Math.floor(j / 30)) % 5]).multiplyScalar(.8 + rr() * .3));
      m4.compose(V3(sx, .523, z + side * .025 + jz - side * .125), qq, V3(1, 1, 1)); ends.setMatrixAt(i, m4); i++;
    }
  });
  sticks.castShadow = ends.castShadow = true; sticks.receiveShadow = true; scene.add(sticks, ends);
  return { scene, sun };
}

// ================= smoke, in 2D over the frame =================
// a wisp: one to three strands rising from a world point; laminar for the first few cm, then breaking into waves that
// grow and drift. o: h (m, how high it goes), strands, seed, a (alpha), w (px width at the base), drift ([dx, dz] m per m
// of height), reverse (run time backwards), k (0..1 how much smoke).
function smokeWisp(c, base, t, o = {}) {
  const k = o.k ?? 1; if (k <= .01) return;
  const H = o.h ?? .3, N = 70, n = o.strands ?? 3, seed = o.seed ?? 1, dr = o.drift || [.04, -.02], tt = o.reverse ? -t : t;
  const lines = [];
  for (let s = 0; s < n; s++) {
    const P = [];
    for (let i = 0; i <= N; i++) {
      const v = i / N, h = v * H, lam = Math.max(0, h - (o.lam ?? .035)), A = Math.min(.05, lam * (.18 + s * .06)) * (1 + .4 * fbm(tt * .2 + s, seed));
      const ph = h * (40 - s * 6) - tt * (2.2 + s * .4) + s * 2.1 + seed;
      const x = base[0] + A * Math.sin(ph) + lam * dr[0] + .02 * lam * fbm(h * 6 - tt * .5, seed + s) * 6;
      const z = base[2] + A * Math.cos(ph * .8 + 1) + lam * dr[1];
      const p = toScreen3([x, base[1] + h, z]); if (p[2] > 1) { P.length = 0; break; }
      P.push([p[0], p[1], v]);
    }
    if (P.length > 2) lines.push(P);
  }
  const col = o.col || '220,226,240', a0 = (o.a ?? .5) * k, w0 = o.w ?? 3;
  const pass = (g, wk, ak) => {
    g.lineCap = 'round'; g.lineJoin = 'round';
    lines.forEach((P, s) => { for (let i = 1; i < P.length; i++) { const v = P[i][2], fade = Math.min(1, v * 8) * Math.pow(1 - v, 1.4); g.strokeStyle = `rgba(${col},${a0 * ak * fade * (s ? .7 : 1)})`; g.lineWidth = w0 * wk * (1 + v * 9); g.beginPath(); g.moveTo(P[i - 1][0], P[i - 1][1]); g.lineTo(P[i][0], P[i][1]); g.stroke(); } });
  };
  soft(c, 3, (g) => pass(g, 5, .5), { blur: 7, op: 'screen' });
  soft(c, 2, (g) => pass(g, 1.6, .7), { blur: 2, op: 'screen' });
  c.save(); c.globalCompositeOperation = 'screen'; pass(c, .45, .35); c.restore();
}
// billows: thick puffs rising from a world point (coals with resin on them, a dhunuchi). o.n, o.h, o.r (m, puff radius
// at the top), o.a, o.k (0..1), o.rate (puffs/s), o.burst (seconds since a burst; a big puff at 0).
function smokeBillow(c, base, t, o = {}) {
  const k = o.k ?? 1; if (k <= .01) return;
  const H = o.h ?? .35, n = o.n ?? 26, life = o.life ?? 3.2, col = o.col || '230,232,240', R = o.r ?? .05, seed = o.seed ?? 3;
  const puffs = [];
  for (let i = 0; i < n; i++) {
    const age = frac((t + i * life / n + hash(i + seed) * .3) / life) * life, v = age / life;
    const h = H * (1 - Math.pow(1 - v, 1.6)), sway = .03 * Math.sin(v * 5 + i) + .5 * h * (hash(i + 9) - .5) * .5;
    const p = toScreen3([base[0] + sway + h * .08, base[1] + h, base[2] + .02 * Math.cos(v * 4 + i)]), q = toScreen3([base[0] + sway + h * .08 + (.008 + R * v), base[1] + h, base[2]]);
    if (p[2] > 1) continue;
    puffs.push([p[0], p[1], Math.abs(q[0] - p[0]) + 2, Math.sin(Math.PI * Math.min(1, v * 1.3)) * (1 - v)]);
  }
  if (o.burst != null && o.burst >= 0 && o.burst < 2.5) {
    const v = o.burst / 2.5; for (let j = 0; j < 10; j++) { const h = .02 + .18 * Math.sqrt(v) + j * .008, p = toScreen3([base[0] + .03 * Math.sin(j * 2.3) * (1 + v * 2), base[1] + h, base[2] + .02 * Math.cos(j * 1.7)]), q = toScreen3([base[0] + .03 * Math.sin(j * 2.3) * (1 + v * 2) + .02 + .05 * v, base[1] + h, base[2]]); puffs.push([p[0], p[1], Math.abs(q[0] - p[0]) + 2, 1.4 * (1 - v)]); }
  }
  soft(c, 3, (g) => { puffs.forEach(([x, y, r, a]) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col},${.3 * a * k * (o.a ?? 1)})`); gr.addColorStop(.6, `rgba(${col},${.12 * a * k * (o.a ?? 1)})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }); }, { blur: 6, op: 'screen' });
}
