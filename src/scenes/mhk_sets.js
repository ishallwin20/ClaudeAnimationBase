// mhk_sets.js: the 3D world of ad 126 (12 JYOTIRLINGAS Episode 5, Mahakal: the story of Avantika, Shiva Purana,
// Kotirudra Samhita 16).
//   avWorld3(): ancient Avantika on the Malwa plain: a walled city by the Shipra (houses as instances, three stone
//     temples from mandir3), the Ratnamala hills to the north (Dushana's; the Purana's footnote: "not identified"), far
//     hills round the plain, villages; the sacred fires of the land and of the city as lights that can go dark in a wave
//     (fires.set), the brothers' courtyard (a paved court, a vedi with the clay linga, four lamps, the havan kund for the
//     morning rites), the chasm that opens beside the linga (chasm.set), and Dushana's army as a sea of torches marching
//     down from the hills and round the city (army.set). Moods: dawn, golden, dusk, night, storm, burst (white-gold light
//     out of the chasm), morning (after the night: flowers).
//   todayWorld3(): Mahakal today: a stone temple in a paved court, the Koti Tirtha tank beside it, the town round it,
//     lamps; and below the ground the sanctum: the black linga in its silver jaladhari, brass lamps, garlands.
// Units: metres, y up; north = -z, east = +x; the city's centre at the origin.

// ---------- noise ----------
const avHash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const avNoise = (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  const a = avHash(xi, zi), b = avHash(xi + 1, zi), c = avHash(xi, zi + 1), d = avHash(xi + 1, zi + 1); return lerp(lerp(a, b, u), lerp(c, d, u), v); };
const avFbm = (x, z, n = 5) => { let s = 0, a = .5, f = 1; for (let i = 0; i < n; i++) { s += a * avNoise(x * f + i * 17.3, z * f - i * 9.1); f *= 2.02; a *= .5; } return s; };

const AV = { B: [-70, 0, 70], R: 400 };   // the brothers' courtyard; the city wall's radius
const avRiverX = (z) => 470 + 140 * Math.sin(z / 760 + .6) + 60 * Math.sin(z / 260);
const avRidgeZ = (x) => -3000 + 320 * Math.sin(x / 1500 + 1) + 120 * Math.sin(x / 520);
function avH(x, z) {
  let h = 1.6 * (avFbm(x / 420, z / 420, 3) - .5);
  // the Ratnamala hills: a broken ridge to the north
  const dz = z - avRidgeZ(x), side = clamp(1 - Math.abs(x) / 7000);
  h += (300 * Math.exp(-(dz * dz) / (2 * 620 * 620)) * (.55 + .7 * avFbm(x / 900, z / 900, 4)) + 90 * avFbm(x / 260 + 4, z / 260, 4) * Math.exp(-(dz * dz) / (2 * 900 * 900))) * side;
  // far hills round the plain
  const r = Math.hypot(x, z * .9); h += 190 * clamp((r - 5200) / 2600) * (.4 + avFbm(x / 1400 + 9, z / 1400, 4));
  // the Shipra's channel
  const dx = x - avRiverX(z); h -= 8 * Math.exp(-(dx * dx) / (2 * 42 * 42));
  // the city stands on level ground
  const c = clamp((Math.hypot(x, z) - 470) / 200); return h * c - (1 - c) * .6;   // under the city: below its ground (no fighting)
}

// the terrain: vertex colours (fields, scrub, rock, the sandy bank), lit by the sun
function avGround3(scene) {
  const N = 300, S = 16000, g = new THREE.PlaneGeometry(S, S, N, N); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, col = new Float32Array(p.count * 3), C = new THREE.Color(), D = new THREE.Color();
  const fields = ['#6E7136', '#8C7A44', '#5F6A33', '#9A8450', '#77663C'];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = avH(x, z); p.setY(i, y);
    const f = avHash(Math.floor(x / 140), Math.floor(z / 110)); C.set(fields[Math.floor(f * fields.length)]);
    const hill = clamp((y - 25) / 140); D.set('#4C4530').lerp(new THREE.Color('#6A5E3E'), avFbm(x / 200, z / 200, 3)); C.lerp(D, hill);
    const bank = Math.exp(-Math.pow((x - avRiverX(z)) / 70, 2)); C.lerp(new THREE.Color('#A99470'), bank * .7);
    const k = .85 + .3 * avFbm(x / 60, z / 60, 3); col.set([C.r * k, C.g * k, C.b * k], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = mesh3(scene, g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: .35 }), [0, 0, 0], { cast: false }); m.receiveShadow = false; return m;
}

// lights that keep a few pixels at any distance (additive points); aD per point: a light is out once uCut passes it
function avLights3(parent, pts) {
  const n = pts.length, P = new Float32Array(n * 3), S = new Float32Array(n), C = new Float32Array(n * 3), Dd = new Float32Array(n);
  pts.forEach((q, i) => { P.set([q[0], q[1], q[2]], i * 3); S[i] = q[3]; const c = new THREE.Color(q[4]); C.set([c.r * q[5], c.g * q[5], c.b * q[5]], i * 3); Dd[i] = q[6] ?? 0; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aSize', new THREE.BufferAttribute(S, 1));
  g.setAttribute('aCol', new THREE.BufferAttribute(C, 3)); g.setAttribute('aD', new THREE.BufferAttribute(Dd, 1));
  const U = { uScale: { value: 1000 }, uK: { value: 1 }, uCut: { value: -1e9 }, uT: { value: 0 }, uGrey: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
    vertexShader: 'attribute float aSize; attribute vec3 aCol; attribute float aD; uniform float uScale, uCut, uT; varying vec3 vC; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; float fl = .82 + .18 * sin(uT * 9. + aD * .37 + position.x); float px = min(aSize * uScale / -mv.z, 22.); float on = smoothstep(uCut - 60., uCut + 60., aD); vA = clamp(px / 1.5, 0., 1.) * on * fl; gl_PointSize = max(px, 1.5) * (.6 + .4 * on); vC = aCol; }',
    fragmentShader: 'uniform float uK, uGrey; varying vec3 vC; varying float vA; void main(){ float r = length(gl_PointCoord - .5); float a = smoothstep(.5, 0., r); vec3 c = mix(vC, vec3(.32, .3, .3) * length(vC) * .5, uGrey); gl_FragColor = vec4(c * a * a * (.4 + .6 * vA) * vA * uK, 1.); }' });
  const pt = new THREE.Points(g, m); pt.frustumCulled = false; parent.add(pt);
  pt.set = (t, k, o = {}) => { pt.visible = k > .01; U.uK.value = k; U.uT.value = t; U.uCut.value = o.cut ?? -1e9; U.uGrey.value = o.grey ?? 0; U.uScale.value = H / 2 / Math.tan(CAM3.fov / 2 * Math.PI / 180); };
  pt.geo = g; return pt;
}

// ---------- the chasm beside the clay linga ----------
function avChasm3(parent, pos) {
  const G = new THREE.Group(); G.position.set(...pos); parent.add(G);
  // the cracks: a glowing decal on the floor
  const crackT = tex3('av_cracks', 1024, 1024, (g, w, h) => {
    const r = lcg(41); g.lineCap = 'round'; g.lineJoin = 'round';
    const branch = (x, y, a, len, wd, d) => { if (d > 5 || len < 8) return; let px = x, py = y; g.beginPath(); g.moveTo(px, py);
      for (let s = 0; s < 6; s++) { a += (r() - .5) * .7; px += Math.cos(a) * len / 6; py += Math.sin(a) * len / 6; g.lineTo(px, py); }
      g.lineWidth = wd; g.stroke(); if (r() < .8) branch(px, py, a + (r() - .5) * 1.4, len * .6, wd * .62, d + 1); if (r() < .5) branch(px, py, a - (r() - .5) * 1.4, len * .5, wd * .55, d + 1); };
    for (const [col, wd, bl] of [['rgba(255,140,40,.55)', 3.2, 18], ['rgba(255,236,190,1)', 1, 4]]) { g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = bl;
      const r2 = lcg(41); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + r2() * .3; branch(w / 2 + Math.cos(a) * 30, h / 2 + Math.sin(a) * 30, a, 220 + r2() * 200, 14 * wd, 0); } }
  });
  const crack = mesh3(G, new THREE.PlaneGeometry(11, 11), new THREE.MeshBasicMaterial({ map: crackT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4 }), [0, .2, 0], { rot: [-Math.PI / 2, 0, 0], cast: false, receive: false });
  // the hole: a jagged black mouth, its rim of broken slabs, light deep inside
  const sh = new THREE.Shape(), R = lcg(9); for (let i = 0; i <= 30; i++) { const a = i / 30 * TAU, rr = 1 + .28 * (R() - .5) + .12 * Math.sin(a * 5); i ? sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  const hole = mesh3(G, new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: '#0A0402', polygonOffset: true, polygonOffsetFactor: -6, depthWrite: true }), [0, .21, 0], { rot: [-Math.PI / 2, 0, 0], cast: false, receive: false });
  const inner = mesh3(G, new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: '#FFD9A0', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -8 }), [0, .22, 0], { rot: [-Math.PI / 2, 0, 0], cast: false, receive: false });
  const glowA = glow3(G, [0, .6, 0], 8, '#FFB060', 0), glowB = glow3(G, [0, 1.5, 0], 4, '#FFFFFF', 0);
  const beam = pillar3(G, [0, 0, 0], { h: 120, r: 1.5, col: '#FFE2B0' });
  const light = new THREE.PointLight('#FFC880', 0, 80, 1.6); light.position.set(0, 1.2, 0); light.castShadow = true; light.shadow.mapSize.set(1024, 1024); G.add(light);
  // slabs of the floor that tip and fly out, rocks that fly up
  const slabM = new THREE.MeshStandardMaterial({ color: '#8E7A62', roughness: .9 }), rockM = new THREE.MeshStandardMaterial({ color: '#4A3A2C', roughness: 1 });
  const bits = []; const RB = lcg(17);
  for (let i = 0; i < 46; i++) { const slab = i < 14, a = RB() * TAU, d = slab ? 1.2 + RB() * .6 : RB() * .8;
    const m = mesh3(G, slab ? new THREE.BoxGeometry(.6 + RB() * .5, .14, .5 + RB() * .4) : new THREE.DodecahedronGeometry(.12 + RB() * .22, 0), slab ? slabM : rockM, [Math.cos(a) * d, .2, Math.sin(a) * d], { cast: true });
    bits.push({ m, a, d, vy: slab ? 2 + RB() * 4 : 8 + RB() * 14, vr: 1 + RB() * 6, spin: [RB() * 6, RB() * 6, RB() * 6], slab }); }
  G.set = (t, o = {}) => {
    const ck = o.crack ?? 0, op = o.open ?? 0, ag = o.age ?? -1, bm = o.beam ?? 0, gl = o.glow ?? op;
    G.visible = ck > 0 || op > 0 || bm > 0;
    crack.material.opacity = ck * (.85 + .15 * Math.sin(t * 23)); crack.scale.setScalar(.4 + .6 * ck);
    const r = 2.3 * easeOut(op); hole.visible = inner.visible = op > 0; hole.scale.setScalar(Math.max(r, .001)); inner.scale.setScalar(Math.max(r * .55, .001));
    inner.material.opacity = gl;
    glowA.material.opacity = gl * .9; glowA.scale.setScalar(6 + 10 * gl); glowB.material.opacity = gl; glowB.scale.setScalar(3 + 5 * gl);
    beam.set(t, bm); light.intensity = gl * 900 + bm * 1600;
    bits.forEach(b => { const s = ag < 0 ? -1 : ag; if (s < 0 || op <= 0) { b.m.visible = false; return; } b.m.visible = true;
      const tt = Math.min(s, 3), vh = b.vr * (b.slab ? .6 : 1); let y = .2 + b.vy * tt - 4.9 * tt * tt; if (y < .2) y = .2 + Math.abs(Math.sin(tt * 6)) * .02;
      b.m.position.set(Math.cos(b.a) * (b.d + vh * tt), y, Math.sin(b.a) * (b.d + vh * tt)); b.m.rotation.set(b.spin[0] * tt, b.spin[1] * tt, b.spin[2] * tt); });
  };
  G.set(0, {}); return G;
}

// ---------- the army: a sea of torches ----------
function avArmy3(scene, n = 2600) {
  const R = lcg(23), S = [], E = [], dl = [];
  for (let i = 0; i < n; i++) {
    const x = (R() - .5) * 5200, z = avRidgeZ(x) + 300 + R() * 900; S.push([x, avH(x, z) + 2.4, z]);
    const a = R() * TAU, d = 470 + Math.pow(R(), .7) * 520; E.push([Math.cos(a) * d, 0, Math.sin(a) * d]); dl.push(R() * .35);
  }
  const pts = S.map((p, i) => [p[0], p[1], p[2], 8, i % 7 ? '#FF9A3A' : '#FFD080', 3]);
  const L = avLights3(scene, pts), P = L.geo.attributes.position;
  L.march = (t, k, o = {}) => {
    const fl = o.flee ?? 0;
    for (let i = 0; i < n; i++) { const v = easeIO(clamp((k - dl[i]) / .65)), f = easeIO(clamp((fl - dl[i] * .5) / .7));
      let x = lerp(S[i][0], E[i][0], v), z = lerp(S[i][2], E[i][2], v); x = lerp(x, S[i][0] * 1.3, f); z = lerp(z, S[i][2], f);
      P.setXYZ(i, x, avH(x, z) + 2.4 + Math.sin(t * 6 + i) * .15, z); }
    P.needsUpdate = true;
  };
  return L;
}

// ---------- the world ----------
function avWorld3() {
  const scene = new THREE.Scene();
  const hemi = new THREE.HemisphereLight('#B8C8E8', '#5A4636', .35); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#FFC890', 3); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  sun.shadow.bias = -.0004; sun.shadow.normalBias = .08; scene.add(sun, sun.target);
  const fill = new THREE.PointLight('#FF8A3A', 0, 200, 1.4); scene.add(fill);
  scene.fog = new THREE.FogExp2('#C9B090', .00012);
  const ground = avGround3(scene);
  // the Shipra
  const nrm = tex3('av_waternrm', 256, 256, (g, w, h) => {
    const img = g.createImageData(w, h), r = lcg(5), hs = []; for (let i = 0; i < 40; i++) hs.push([r() * w, r() * h, 6 + r() * 30, r() * TAU]);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let dx = 0, dy = 0; for (const [cx, cy, s, a] of hs) { const k = TAU / s, ph = (x * Math.cos(a) + y * Math.sin(a)) * k; dx += Math.cos(a) * Math.cos(ph) * .3; dy += Math.sin(a) * Math.cos(ph) * .3; }
      const i = (y * w + x) * 4; img.data[i] = 128 + dx * 60; img.data[i + 1] = 128 + dy * 60; img.data[i + 2] = 255; img.data[i + 3] = 255; }
    g.putImageData(img, 0, 0);
  }, { data: true });
  nrm.repeat.set(500, 500);
  // the water only along the river's channel (a big plane z-fought the plain from far away)
  const wg = new THREE.PlaneGeometry(170, 16000, 1, 600); wg.rotateX(-Math.PI / 2); { const p = wg.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + avRiverX(p.getZ(i))); }
  const water = mesh3(scene, wg, new THREE.MeshStandardMaterial({ color: '#2C3A3A', roughness: .1, metalness: .05, normalMap: nrm, normalScale: new THREE.Vector2(.25, .25), envMapIntensity: 1 }), [0, -3.4, 0], { cast: false });
  // the city's ground, its wall and gates
  const cityG = mesh3(scene, new THREE.CircleGeometry(AV.R + 30, 96), pbr3('dirt', { rep: [60, 60], tint: '#A89070', env: .3, mat: { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 } }), [0, .2, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  const wallM = stone3({ col: '#BCA27A', rows: 8, cols: 6, seed: 3, rep: [6, 1] });
  const NW = 72; for (let i = 0; i < NW; i++) { const a0 = i / NW * TAU, a1 = (i + 1) / NW * TAU, am = (a0 + a1) / 2;
    if ([0, Math.PI / 2, Math.PI, Math.PI * 1.5].some(g => Math.abs(Math.atan2(Math.sin(am - g), Math.cos(am - g))) < .035)) continue;
    const len = 2 * AV.R * Math.sin(Math.PI / NW) + .4, m = block3(scene, len, 9, 4.5, wallM, [Math.cos(am) * AV.R, 0, Math.sin(am) * AV.R]); m.rotation.y = -am + Math.PI / 2;
    if (i % 3 === 0) { const tw = block3(scene, 7, 12, 7, wallM, [Math.cos(am) * AV.R, 0, Math.sin(am) * AV.R]); tw.rotation.y = -am; } }
  for (const g of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) for (const s of [-1, 1]) { const a = g + s * .045; block3(scene, 9, 15, 9, wallM, [Math.cos(a) * AV.R, 0, Math.sin(a) * AV.R]); }
  // houses (instances), leaving the streets, the temples' courts and the brothers' compound clear
  const TPL = [[150, -120, .7, 11], [-170, -70, .6, 23], [60, 200, .55, 31]];
  const homes = (() => {
    const R = lcg(101), list = [];
    for (let x = -AV.R + 14; x < AV.R - 14; x += 11.5) for (let z = -AV.R + 14; z < AV.R - 14; z += 11.5) {
      const jx = x + (R() - .5) * 3, jz = z + (R() - .5) * 3;
      if (Math.hypot(jx, jz) > AV.R - 16 || Math.abs(jx) < 10 || Math.abs(jz) < 10) continue;
      if (Math.abs(Math.hypot(jx, jz) - 220) < 7) continue;
      if (Math.hypot(jx - AV.B[0], jz - AV.B[2]) < 26) continue;
      if (TPL.some(([tx, tz, s]) => Math.hypot(jx - tx, jz - tz) < 60 * s + 8)) continue;
      if (R() < .08) continue;
      list.push([jx, jz, 7 + R() * 3.5, 7 + R() * 3.5, R() < .2 ? 8.5 + R() * 3 : 4.2 + R() * 2.8, R()]);
    }
    // the compound's own walls: houses round a court, its door to the north
    const [bx, , bz] = AV.B; for (const [x, z, w, d] of [[bx - 15, bz, 4, 34], [bx + 15, bz, 4, 34], [bx, bz + 15, 26, 4], [bx - 9, bz - 15, 8, 4], [bx + 9, bz - 15, 8, 4]]) list.push([x, z, w, d, 4.2, -1]);
    return list;
  })();
  const PAL = ['#D8C4A0', '#C9A97C', '#B98E62', '#A87650', '#D9CDB4', '#BFA07A', '#9E7656'];
  const hm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), pbr3('plaster', { rep: [1, 1], env: .3 }), homes.length);
  hm.castShadow = hm.receiveShadow = true;
  const dm = new THREE.Object3D(), cc = new THREE.Color();
  homes.forEach(([x, z, w, d, h, r], i) => { dm.position.set(x, .2, z); dm.scale.set(w, h, d); dm.rotation.y = r < 0 ? 0 : (r - .5) * .06; dm.updateMatrix(); hm.setMatrixAt(i, dm.matrix); cc.set(r < 0 ? '#D9C3A0' : PAL[Math.floor(r * 97) % PAL.length]); hm.setColorAt(i, cc); });
  scene.add(hm);
  const roofs = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: .95 }), homes.length); roofs.castShadow = true;
  homes.forEach(([x, z, w, d, h, r], i) => { dm.position.set(x, .2 + h, z); dm.scale.set(w + .5, .45, d + .5); dm.rotation.y = r < 0 ? 0 : (r - .5) * .06; dm.updateMatrix(); roofs.setMatrixAt(i, dm.matrix); cc.set(r < 0 ? '#7A5A40' : ['#8A5A3A', '#7A6A58', '#9A6A48', '#6E5A48'][Math.floor(r * 53) % 4]); roofs.setColorAt(i, cc); });
  scene.add(roofs);
  const temples = TPL.map(([x, z, s, seed]) => { const M = mandir3(scene, { seed }); M.position.set(x, .2, z); M.scale.setScalar(s); return M; });
  // the courtyard: paving, the vedi, the clay linga, bilva leaves, marigolds, four lamps; the havan kund for the morning
  const [bx, , bz] = AV.B;
  const court = mesh3(scene, new THREE.PlaneGeometry(26, 26), pbr3('paving', { rep: [6, 6], tint: '#D6C6A8', env: .4 }), [bx, .24, bz], { rot: [-Math.PI / 2, 0, 0], cast: false });
  const vedM = stone3({ col: '#B49C7C', rows: 2, cols: 3, seed: 8 });
  const vedi = block3(scene, 2.6, .34, 2.6, vedM, [bx, .24, bz]);
  const clay = new THREE.MeshStandardMaterial({ color: '#5A4C44', roughness: .97, bumpMap: stoneTex({ seed: 4, rows: 1, cols: 1, mottle: 2.5, speck: 1 }).bump, bumpScale: .6 });
  const Y0 = .58;
  const pitha = mesh3(scene, lathe3([[0, 0], [.42, 0], [.44, .05], [.38, .12], [.36, .16], [0, .16]]), clay, [bx, Y0, bz]);
  const spout = mesh3(scene, new THREE.BoxGeometry(.32, .07, .14), clay, [bx + .5, Y0 + .12, bz]);
  const linga = mesh3(scene, lathe3([[0, 0], [.17, 0], [.17, .3], [.15, .38], [.1, .44], [0, .46]]), clay, [bx, Y0 + .16, bz]);
  const leafM = new THREE.MeshStandardMaterial({ color: '#3E6A2A', roughness: .7, side: THREE.DoubleSide });
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .4, lf = mesh3(scene, new THREE.CircleGeometry(.07, 10), leafM, [bx + Math.cos(a) * .07, Y0 + .6, bz + Math.sin(a) * .07]); lf.scale.set(1, 2, 1); lf.rotation.set(-Math.PI / 2 + .5, a, 0); }
  const mariM = new THREE.MeshStandardMaterial({ color: '#E8761A', roughness: .85 }), mariY = new THREE.MeshStandardMaterial({ color: '#F0B020', roughness: .85 });
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; mesh3(scene, new THREE.IcosahedronGeometry(.026, 1), i % 3 ? mariM : mariY, [bx + Math.cos(a) * .47, Y0 + .03, bz + Math.sin(a) * .47]); }
  const lampM = new THREE.MeshStandardMaterial({ color: '#9A5E3A', roughness: .9 });
  const lamps = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz]) => { const p = [bx + sx * 1.05, Y0, bz + sz * 1.05]; mesh3(scene, lathe3([[0, 0], [.07, 0], [.1, .04], [.08, .05], [0, .03]]), lampM, p); return flame3(scene, [p[0], p[1] + .07, p[2]], .45, { power: 3.2, range: 6, shadow: false }); });
  const wood = pbr3('darkwood', { rep: [4, 1], tint: '#8A6A4A', env: .3 });
  for (const [x, z, w, d] of [[bx - 12.9, bz, .9, 26], [bx + 12.9, bz, .9, 26], [bx, bz + 12.9, 26, .9], [bx - 9, bz - 12.9, 8.6, .9], [bx + 9, bz - 12.9, 8.6, .9]]) {
    block3(scene, w, .22, d, wood, [x, 4.0, z]); block3(scene, w + .1, .5, d + .1, stone3({ col: '#9C8668', rows: 1, cols: 8, seed: 31, rep: [4, 1] }), [x, .24, z]); }
  for (const [x, z, ry] of [[bx - 12.95, bz - 6, Math.PI / 2], [bx + 12.95, bz + 7, -Math.PI / 2], [bx - 6, bz + 12.95, Math.PI], [bx + 5, bz + 12.95, Math.PI]]) mesh3(scene, new THREE.PlaneGeometry(1.5, 2.5), wood, [x, 1.5, z], { rot: [0, ry, 0], cast: false });
  const trunkM = new THREE.MeshStandardMaterial({ color: '#4A3A2C', roughness: 1 }), leafT = new THREE.MeshStandardMaterial({ color: '#3E5A26', roughness: 1, envMapIntensity: .3 });
  const TR0 = [bx - 9.5, .24, bz + 9.5]; mesh3(scene, new THREE.CylinderGeometry(.28, .45, 5.5, 10), trunkM, [TR0[0], 2.9, TR0[2]]);
  const RL = lcg(61); for (let i = 0; i < 14; i++) { const a = RL() * TAU, d = RL() * 2.6; mesh3(scene, new THREE.IcosahedronGeometry(1.2 + RL() * .9, 1), leafT, [TR0[0] + Math.cos(a) * d, 6 + RL() * 2.2, TR0[2] + Math.sin(a) * d]); }
  const tul = [bx + 9.5, .24, bz + 9.5]; block3(scene, 1.1, .9, 1.1, stone3({ col: '#D8C8A8', rows: 2, cols: 2, seed: 33 }), tul); mesh3(scene, new THREE.IcosahedronGeometry(.45, 1), leafT, [tul[0], 1.45, tul[2]]);
  const havan = havan3(scene, { at: [bx + 7, .24, bz + 4] });
  const chasm = avChasm3(scene, [bx + 2.6, .24, bz + .4]);
  // the sacred fires: the city's (on roofs and in courts) and the land's (villages scattered over the plain)
  const fires = (() => {
    const R = lcg(55), pts = [];
    homes.forEach(([x, z, w, d, h, r], i) => { if (r >= 0 && R() < .32) pts.push([x + (R() - .5) * 3, h + .8, z + (R() - .5) * 3, 3, R() < .2 ? '#FFD890' : '#FF9A40', 2.6, 1e6]); });
    const city = pts.length;
    for (let v = 0; v < 150; v++) { const a = R() * TAU, d = 700 + Math.pow(R(), .8) * 6500, vx = Math.cos(a) * d, vz = Math.sin(a) * d * .9; if (avH(vx, vz) > 90) continue;
      const nn = 4 + Math.floor(R() * 14); for (let i = 0; i < nn; i++) { const x = vx + (R() - .5) * 120, z = vz + (R() - .5) * 120; pts.push([x, avH(x, z) + 3, z, 16, R() < .3 ? '#FFD890' : '#FF9A40', 4, z]); } }
    const L = avLights3(scene, pts); L.city = city; return L;
  })();
  const army = avArmy3(scene);
  // trees over the plain and along the river (lumpy crowns, one geometry)
  const trees = (() => {
    const R = lcg(77), pts = [];
    for (let i = 0; i < 60000 && pts.length < 9000; i++) { const a = R() * TAU, d = 460 + Math.pow(R(), .9) * 3800, x = Math.cos(a) * d, z = Math.sin(a) * d; const y = avH(x, z);
      if (y < -1 || y > 160) continue; const river = Math.exp(-Math.pow((x - avRiverX(z)) / 120, 2)); if (Math.abs(x - avRiverX(z)) < 40) continue;
      if (R() > .18 + river * .8 && avFbm(x / 300, z / 300, 2) < .52) continue; pts.push([x, y, z, 4 + R() * 4, R()]); }
    const g = new THREE.IcosahedronGeometry(1, 1), m = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 1, envMapIntensity: .3 });
    const im = new THREE.InstancedMesh(g, m, pts.length), dm = new THREE.Object3D(), col = new THREE.Color(); im.castShadow = false;
    pts.forEach(([x, y, z, s, r], i) => { dm.position.set(x, y + s * .9, z); dm.scale.set(s, s * .8, s); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); col.set(['#3E5428', '#4A5E2C', '#56602E', '#3A4A24'][Math.floor(r * 4)]); im.setColorAt(i, col); });
    scene.add(im); return im;
  })();
  // the sun's direction per mood
  const SUN = { dawn: [.9, .16, .3], golden: [-.8, .3, .35], dusk: [-.9, .1, .2], night: [-.3, .6, -.5], morning: [.85, .35, .25] };
  const mood = (name, m = {}) => {
    const c = m.at || [0, 0, 0], S = m.shadow ?? 500;
    Object.assign(sun.shadow.camera, { left: -S, right: S, top: S, bottom: -S, near: 1, far: S * 6 }); sun.shadow.camera.updateProjectionMatrix();
    nrm.offset.set((m.t || 0) * .004, (m.t || 0) * .003);
    lamps.forEach(l => l.set(m.t || 0, m.lamps ?? (name === 'night' || name === 'storm' || name === 'burst' ? 1 : .8)));
    havan.set(m.t || 0, { fire: m.havan ?? 0, smoke: (m.havan ?? 0) * .6, ember: m.havan ?? 0, lamps: m.havan ?? 0 });
    const night = ['night', 'storm', 'burst'].includes(name);
    if (night) {
      env3(scene, 'night2', { bg: true, k: m.envK ?? .3, rot: m.rot ?? 0, bgK: m.bgK ?? .45 });
      sun.color.set(name === 'storm' ? '#9A88B8' : '#8AA0D0'); sun.intensity = m.sun ?? .45; hemi.intensity = m.hemi ?? .12; hemi.color.set('#40507A'); hemi.groundColor.set('#200C06');
      fill.intensity = m.fire ?? 0; fill.position.set(...(m.fireAt || [c[0] + 4, c[1] + 6, c[2] + 4])); fill.color.set(m.fireCol || '#FF7A2A'); fill.distance = m.fireR ?? 60;
      scene.fog.color.set(m.fogCol || (name === 'storm' ? '#1C0C10' : '#140E14')); scene.fog.density = m.fog ?? .00022;
    } else {
      const hdri = name === 'golden' || name === 'dusk' ? 'evening' : 'dawn';
      env3(scene, hdri, { bg: true, k: m.envK ?? .8, rot: m.rot ?? 0, bgK: m.bgK ?? 1 });
      sun.color.set(name === 'dawn' ? '#FFB880' : name === 'dusk' ? '#FF9A60' : '#FFD0A0'); sun.intensity = m.sun ?? (name === 'dusk' ? 1.6 : 3);
      hemi.intensity = m.hemi ?? .35; hemi.color.set('#B8C8E8'); hemi.groundColor.set('#5A4636');
      fill.intensity = m.fire ?? 0; scene.fog.color.set(m.fogCol || (name === 'dawn' || name === 'morning' ? '#E0C0A0' : '#C9A890')); scene.fog.density = m.fog ?? .00012;
    }
    const d = V3(...(m.sunAt || SUN[name] || SUN.night)).normalize();
    sun.position.set(c[0] + d.x * S * 2, c[1] + d.y * S * 2, c[2] + d.z * S * 2); sun.target.position.set(...c);
    return m.exposure ?? (night ? 1.1 : 1);
  };
  return { scene, sun, hemi, fill, ground, water, homes: hm, temples, lamps, havan, chasm, fires, army, mood,
    at: { linga: [bx, Y0 + .4, bz], vedi: [bx, .58, bz], door: [bx, 0, bz - 15], chasm: [bx + 2.6, .3, bz + .4] } };
}

// ---------- Mahakal today ----------
function todayWorld3() {
  const scene = new THREE.Scene();
  const hemi = new THREE.HemisphereLight('#B8C8E8', '#5A4636', .35); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#FFC890', 3); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -110, right: 110, top: 110, bottom: -110, near: 1, far: 700 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .06; scene.add(sun, sun.target);
  scene.fog = new THREE.FogExp2('#D8C0A0', .0011);
  mesh3(scene, new THREE.PlaneGeometry(3000, 3000), pbr3('paving', { rep: [300, 300], tint: '#D2C2A4', env: .35 }), [0, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  const T = mandir3(scene, { seed: 7, stone: '#D9B98A' });
  // the Koti Tirtha: a stepped tank to the west
  const tankM = stone3({ col: '#BBA27E', rows: 3, cols: 8, seed: 12, rep: [4, 1] });
  const TX = -78, TZ = 10;
  for (let s = 0; s < 5; s++) { const w = 44 - s * 4, y = -s * 1.1; for (const [x, z, a, b] of [[0, -w / 2, w, 2], [0, w / 2, w, 2], [-w / 2, 0, 2, w], [w / 2, 0, 2, w]]) block3(scene, a, 1.1, b, tankM, [TX + x, y - 1.14, TZ + z]); }
  const tw = mesh3(scene, new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: '#2A4A4E', roughness: .06, metalness: .1, envMapIntensity: 1.1 }), [TX, -4.6, TZ], { rot: [-Math.PI / 2, 0, 0], cast: false });
  // the town round the court
  const R = lcg(7), bl = [];
  for (let x = -400; x < 400; x += 17) for (let z = -400; z < 400; z += 17) { const jx = x + (R() - .5) * 5, jz = z + (R() - .5) * 5; if (Math.abs(jx) < 95 && Math.abs(jz) < 80) continue; if (Math.hypot(jx - TX, jz - TZ) < 40) continue; bl.push([jx, jz, 10 + R() * 5, 10 + R() * 5, 6 + R() * 14 + (R() < .1 ? 12 : 0), R()]); }
  const PAL = ['#E6DCCB', '#D8C7A6', '#C9B49A', '#E0CFB4', '#B9A68E', '#EDE5D6'];
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), pbr3('plaster', { rep: [1, 1], env: .3 }), bl.length); im.castShadow = im.receiveShadow = true;
  const dm = new THREE.Object3D(), cc = new THREE.Color(); bl.forEach(([x, z, w, d, h, r], i) => { dm.position.set(x, 0, z); dm.scale.set(w, h, d); dm.rotation.y = 0; dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); cc.set(PAL[Math.floor(r * 91) % PAL.length]); im.setColorAt(i, cc); }); scene.add(im);
  const lights = avLights3(scene, bl.flatMap(([x, z, w, d, h, r], i) => { const out = []; const n = 1 + Math.floor(r * 4); for (let k = 0; k < n; k++) out.push([x + (r - .5) * w * .8, 2 + k * 3 % h, z + d / 2 + .3, .9, r < .3 ? '#FFE0A0' : '#FFC070', 1.2]); return out; }));
  const lamps = []; for (let i = -5; i <= 5; i++) for (const z of [-34, 34]) lamps.push(glow3(scene, [i * 9, 3.2, z], 2.2, '#FFC870', 0));
  // the sanctum below the ground (its own room, lit by brass lamps)
  const S = new THREE.Group(); S.position.set(0, -40, 0); scene.add(S);
  const wallS = stone3({ col: '#6E6258', rows: 6, cols: 6, seed: 21, rep: [2, 1] }), floorS = pbr3('marble', { rep: [3, 3], tint: '#E8E0D4', env: .6 });
  mesh3(S, new THREE.PlaneGeometry(9, 9), floorS, [0, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  for (const [x, z, ry] of [[0, -4.5, 0], [-4.5, 0, Math.PI / 2], [4.5, 0, -Math.PI / 2], [0, 4.5, Math.PI]]) mesh3(S, new THREE.PlaneGeometry(9, 5), wallS, [x, 2.5, z], { rot: [0, ry, 0], cast: false });
  mesh3(S, new THREE.PlaneGeometry(9, 9), new THREE.MeshStandardMaterial({ color: '#2A2420', roughness: 1 }), [0, 5, 0], { rot: [Math.PI / 2, 0, 0], cast: false });
  const silver = new THREE.MeshStandardMaterial({ color: '#D8DCE0', metalness: .95, roughness: .22 });
  const panel = mesh3(S, new THREE.PlaneGeometry(5, 3.4), silver, [0, 2.3, -4.45], { cast: false });
  const yoni = mesh3(S, lathe3([[0, 0], [1.05, 0], [1.1, .08], [.98, .22], [1.02, .3], [.95, .36], [0, .36]], 64), silver, [0, 0, 0]);
  const spout = mesh3(S, new THREE.BoxGeometry(.9, .14, .34), silver, [1.35, .26, 0]);
  const bhasma = tex3('mhk_tripundra', 256, 256, (g, w, h) => { g.fillStyle = '#141212'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(232,228,218,.85)'; for (let i = 0; i < 3; i++) g.fillRect(w * .1, 104 + i * 16, w * .3, 6); g.fillStyle = '#C8281E'; g.beginPath(); g.ellipse(w * .25, 128, 9, 12, 0, 0, TAU); g.fill(); });
  const lingaS = mesh3(S, lathe3([[0, 0], [.4, 0], [.4, .7], [.37, .86], [.28, .98], [.14, 1.04], [0, 1.06]], 64), new THREE.MeshStandardMaterial({ map: bhasma, roughness: .35, metalness: .1 }), [0, .36, 0]);
  const garM = new THREE.MeshStandardMaterial({ color: '#F08A14', roughness: .8 });
  mesh3(S, new THREE.TorusGeometry(.42, .06, 8, 40), garM, [0, .9, 0], { rot: [Math.PI / 2, 0, 0] });
  mesh3(S, new THREE.TorusGeometry(.98, .08, 8, 60), garM, [0, .4, 0], { rot: [Math.PI / 2, 0, 0] });
  const brass = new THREE.MeshStandardMaterial({ color: '#C8962E', metalness: .9, roughness: .3 });
  const sLamps = [[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.2], [2.6, 2.2]].map(([x, z]) => { mesh3(S, lathe3([[0, 0], [.22, 0], [.06, .1], [.05, 1.1], [.3, 1.18], [.32, 1.24], [0, 1.2]]), brass, [x, 0, z]); return flame3(S, [x, 1.3, z], .6, { power: 14, range: 12, shadow: true }); });
  const mood = (name, m = {}) => {
    lamps.forEach(l => l.material.opacity = name === 'blue' ? .9 : 0); lights.set(m.t || 0, name === 'blue' ? 1 : name === 'dawn' ? .35 : 0);
    sLamps.forEach(l => l.set(m.t || 0, 1));
    if (name === 'sanctum') { env3(scene, 'lamplit', { bg: false, k: m.envK ?? .5 }); scene.background = new THREE.Color('#000'); sun.intensity = 0; hemi.intensity = .03; scene.fog.density = 0; return m.exposure ?? 1.1; }
    env3(scene, name === 'blue' ? 'evening' : 'dawn', { bg: true, k: m.envK ?? (name === 'blue' ? .45 : .8), rot: m.rot ?? 0, bgK: m.bgK ?? (name === 'blue' ? .5 : 1) });
    sun.color.set(name === 'blue' ? '#FFB07A' : '#FFC090'); sun.intensity = m.sun ?? (name === 'blue' ? 1.2 : 3); hemi.intensity = .35;
    scene.fog.color.set(name === 'blue' ? '#5A5A78' : '#E0C4A4'); scene.fog.density = m.fog ?? .0009;
    const d = V3(...(m.sunAt || (name === 'blue' ? [-.8, .18, .4] : [.85, .3, .35]))).normalize(); sun.position.set(d.x * 300, d.y * 300, d.z * 300); sun.target.position.set(0, 0, 0);
    return m.exposure ?? 1;
  };
  return { scene, sun, temple: T, sanctum: S, tank: [TX, 0, TZ], mood };
}
