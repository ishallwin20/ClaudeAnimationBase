// lingas_sets.js: the twelve sanctums of ad 153 ("12 JYOTIRLINGAS. Not ONE looks the same."), each modelled from
// LINGAS_RESEARCH.md (gazetteers, public-domain photos, the owner's darshan references). Each sanctum is its own
// THREE.Scene built at load: S.scene, S.set(t, o) (lamps, water, pours), S.at (anchor points for cameras and 2D pins).
// Units metres, y up, north = -z; every pitha's spout points north (-z), the camera mostly looks from the south (+z).
// Matte metals (owner: not too shiny): metalness ≤ .7, roughness ≥ .34.

// ---------- noise ----------
const nh3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function vn3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const L = (a, b, k) => a + (b - a) * k, n = (i, j, k) => nh3(xi + i, yi + j, zi + k);
  return L(L(L(n(0, 0, 0), n(1, 0, 0), u), L(n(0, 1, 0), n(1, 1, 0), u), v), L(L(n(0, 0, 1), n(1, 0, 1), u), L(n(0, 1, 1), n(1, 1, 1), u), v), w) * 2 - 1;
}
const fbm3 = (x, y, z, o = 4) => { let a = 0, s = .5, f = 1; for (let i = 0; i < o; i++) { a += s * vn3(x * f, y * f, z * f); s *= .5; f *= 2.03; } return a; };

// ---------- textures ----------
// grain for stone (a bump map): fine speckle and soft blotches
const grainTex = (seed = 1, k = 1) => tex3('lgrain' + seed + k, 512, 512, (g, w, h) => {
  g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); const r = lcg(seed);
  for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h, rr = 20 + r() * 80, gr = g.createRadialGradient(x, y, 0, x, y, rr), d = r() > .5; gr.addColorStop(0, `rgba(${d ? 0 : 255},${d ? 0 : 255},${d ? 0 : 255},${.12 * k})`); gr.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  for (let i = 0; i < 26000; i++) { const v = r() < .5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${(.1 + r() * .25) * k})`; g.fillRect(r() * w, r() * h, 1 + (r() < .1), 1 + (r() < .1)); }
}, { data: true });
// repoussé metal sheet (a bump map): rows of rosettes inside a lattice, a beaded border
const embossTex = (kind = 'rosette') => tex3('lemb' + kind, 512, 512, (g, w, h) => {
  g.fillStyle = '#7A7A7A'; g.fillRect(0, 0, w, h);
  const cell = kind === 'fine' ? 64 : 128;
  for (let y = 0; y < h; y += cell) for (let x = 0; x < w; x += cell) {
    const cx = x + cell / 2, cy = y + cell / 2;
    g.strokeStyle = '#B8B8B8'; g.lineWidth = 3; g.strokeRect(x + 4, y + 4, cell - 8, cell - 8);
    for (let p = 0; p < 8; p++) { const a = p / 8 * TAU; g.fillStyle = '#C8C8C8'; g.beginPath(); g.ellipse(cx + Math.cos(a) * cell * .2, cy + Math.sin(a) * cell * .2, cell * .14, cell * .06, a, 0, TAU); g.fill(); }
    g.fillStyle = '#E6E6E6'; g.beginPath(); g.arc(cx, cy, cell * .09, 0, TAU); g.fill();
    for (let p = 0; p < 16; p++) { const a = p / 16 * TAU; g.fillStyle = '#A8A8A8'; g.beginPath(); g.arc(cx + Math.cos(a) * cell * .42, cy + Math.sin(a) * cell * .42, 2.5, 0, TAU); g.fill(); }
  }
  g.filter = 'blur(1.2px)'; g.drawImage(g.canvas, 0, 0); g.filter = 'none';
}, { data: true });
// a scroll band (the rims of silver pithas): a running vine
const vineTex = () => tex3('lvine', 1024, 64, (g, w, h) => {
  g.fillStyle = '#707070'; g.fillRect(0, 0, w, h); g.strokeStyle = '#D0D0D0'; g.lineWidth = 5;
  g.beginPath(); for (let x = 0; x <= w; x += 4) g.lineTo(x, h / 2 + Math.sin(x / w * TAU * 16) * h * .22); g.stroke();
  for (let i = 0; i < 32; i++) { const x = (i + .25) / 32 * w, up = i % 2 ? 1 : -1; g.fillStyle = '#C0C0C0'; g.beginPath(); g.arc(x, h / 2 + up * h * .26, h * .14, 0, TAU); g.fill(); }
  g.fillStyle = '#B0B0B0'; for (let x = 0; x < w; x += 12) { g.beginPath(); g.arc(x, 5, 3, 0, TAU); g.arc(x, h - 5, 3, 0, TAU); g.fill(); }
}, { data: true });
// a sunburst for the face of a round silver pitha (Bhimashankar): flutes and rings
const sunburstTex = () => tex3('lsun', 1024, 1024, (g, w, h) => {
  g.fillStyle = '#707070'; g.fillRect(0, 0, w, h); const c = w / 2;
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, b = (i + .5) / 40 * TAU; const gr = g.createLinearGradient(c + Math.cos(a) * 200, c + Math.sin(a) * 200, c + Math.cos(b) * 200, c + Math.sin(b) * 200); gr.addColorStop(0, '#D8D8D8'); gr.addColorStop(1, '#585858'); g.fillStyle = gr; g.beginPath(); g.moveTo(c + Math.cos(a) * 200, c + Math.sin(a) * 200); g.arc(c, c, 420, a, b); g.lineTo(c + Math.cos(b) * 200, c + Math.sin(b) * 200); g.arc(c, c, 200, b, a, true); g.fill(); }
  [[200, 10], [430, 14], [470, 8], [505, 6]].forEach(([r, lw]) => { g.strokeStyle = '#E0E0E0'; g.lineWidth = lw; g.beginPath(); g.arc(c, c, r, 0, TAU); g.stroke(); });
  for (let i = 0; i < 72; i++) { const a = i / 72 * TAU; g.fillStyle = '#C8C8C8'; g.beginPath(); g.arc(c + Math.cos(a) * 452, c + Math.sin(a) * 452, 7, 0, TAU); g.fill(); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.fillStyle = '#D0D0D0'; g.beginPath(); g.ellipse(c + Math.cos(a) * 150, c + Math.sin(a) * 150, 46, 16, a, 0, TAU); g.fill(); }
}, { data: true });
// black and white marble squares (Nageshwar's floor), with a little veining
const chequerTex = () => tex3('lcheq', 1024, 1024, (g, w, h) => {
  const n = 4, s = w / n, r = lcg(8);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { g.fillStyle = (i + j) % 2 ? '#121214' : '#EDEBE6'; g.fillRect(i * s, j * s, s, s); }
  g.globalAlpha = .18; for (let k = 0; k < 120; k++) { g.strokeStyle = r() < .5 ? '#888' : '#FFF'; g.lineWidth = 1 + r() * 2; g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let q = 0; q < 6; q++) { x += (r() - .5) * 90; y += (r() - .5) * 90; g.lineTo(x, y); } g.stroke(); }
  g.globalAlpha = 1; g.strokeStyle = 'rgba(60,60,60,.6)'; g.lineWidth = 3; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
});
// water ripples (a bump map that scrolls)
const rippleTex = () => tex3('lripple', 512, 512, (g, w, h) => {
  g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); const r = lcg(17);
  for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, rr = 8 + r() * 40; g.strokeStyle = `rgba(255,255,255,${.06 + r() * .1})`; g.lineWidth = 2 + r() * 3; g.beginPath(); g.ellipse(x, y, rr, rr * (.5 + r() * .5), r() * 3, 0, TAU); g.stroke(); }
  g.filter = 'blur(3px)'; g.drawImage(g.canvas, 0, 0); g.filter = 'none';
}, { data: true });
// snake scales (bump)
const scaleTex = () => tex3('lscale', 256, 256, (g, w, h) => {
  g.fillStyle = '#606060'; g.fillRect(0, 0, w, h);
  for (let j = 0; j < 17; j++) for (let i = 0; i < 17; i++) { const x = i * 16 + (j % 2) * 8, y = j * 16; const gr = g.createRadialGradient(x, y - 3, 1, x, y, 9); gr.addColorStop(0, '#E8E8E8'); gr.addColorStop(1, '#505050'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 8, 0, Math.PI); g.fill(); }
}, { data: true });

// ---------- materials ----------
const LM = {
  black: (o = {}) => new THREE.MeshStandardMaterial({ color: o.col || '#121112', roughness: o.rough ?? .3, metalness: 0, bumpMap: grainTex(o.seed ?? 3, o.grain ?? .6).rep(o.rep ?? 2), bumpScale: o.bump ?? .6, envMapIntensity: o.env ?? 1.1 }),
  stone: (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: o.rough ?? .78, metalness: 0, bumpMap: grainTex(o.seed ?? 5, 1).rep(o.rep ?? 3), bumpScale: o.bump ?? 1.6, envMapIntensity: o.env ?? .8 }),
  silver: (o = {}) => new THREE.MeshStandardMaterial({ color: o.col || '#D4D6DA', metalness: .7, roughness: o.rough ?? .36, bumpMap: (o.tex || embossTex(o.kind || 'rosette')).rep(...(o.rep || [3, 3])), bumpScale: o.bump ?? 1.2, envMapIntensity: o.env ?? 1.2 }),
  gold: (o = {}) => new THREE.MeshStandardMaterial({ color: o.col || '#D6A445', metalness: .7, roughness: o.rough ?? .38, bumpMap: (o.tex || embossTex(o.kind || 'rosette')).rep(...(o.rep || [3, 3])), bumpScale: o.bump ?? 1.4, envMapIntensity: o.env ?? 1.2 }),
  brass: (o = {}) => new THREE.MeshStandardMaterial({ color: o.col || '#C29444', metalness: .7, roughness: o.rough ?? .34, envMapIntensity: o.env ?? 1.1 }),
  copper: () => new THREE.MeshStandardMaterial({ color: '#B8673C', metalness: .7, roughness: .36, envMapIntensity: 1.1 }),
  snake: (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, metalness: o.metal ?? .7, roughness: o.rough ?? .4, bumpMap: scaleTex().rep(...(o.rep || [10, 1])), bumpScale: 1.2, envMapIntensity: 1.1 }),
  water: (o = {}) => new THREE.MeshStandardMaterial({ color: o.col || '#1C2A2E', roughness: .06, metalness: .2, transparent: true, opacity: o.opacity ?? .78, bumpMap: rippleTex().rep(o.rep ?? 2), bumpScale: .5, envMapIntensity: 1.6, depthWrite: false }),
  matte: (col, rough = .9) => new THREE.MeshStandardMaterial({ color: col, roughness: rough, metalness: 0 }),
  glowM: (col) => new THREE.MeshBasicMaterial({ color: col }),
};

// ---------- shapes ----------
// a keyhole outline (a pitha seen from above): a circle of radius R with a spout of half-width w reaching L from the
// centre along +y (which becomes north, -z, once laid flat). o.tip: the spout's pointed end.
function keyhole(R, w, L, o = {}) {
  const s = new THREE.Shape(), a0 = Math.asin(Math.min(.99, w / R)), sy = Math.sqrt(R * R - w * w);
  s.moveTo(w, sy); s.lineTo(w, L); if (o.tip !== false) s.lineTo(0, L + w * (o.tip ?? .7)); s.lineTo(-w, L); s.lineTo(-w, sy);
  s.absarc(0, 0, R, Math.PI / 2 + a0, Math.PI * 2 + Math.PI / 2 - a0, false);
  return s;
}
const circleShape = (R, x = 0, y = 0) => { const s = new THREE.Path(); s.absarc(x, y, R, 0, TAU, false); return s; };
// a flat shape extruded upward from y0 by h (lying in the ground plane, shape +y = north), bevelled
function slab3(parent, shape, y0, h, mat, o = {}) {
  const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: o.bevel !== 0, bevelThickness: o.bevel ?? Math.min(.02, h * .3), bevelSize: o.bevel ?? Math.min(.02, h * .3), bevelSegments: 3, curveSegments: o.segs ?? 64 });
  geo.rotateX(-Math.PI / 2); geo.translate(0, y0 + (o.bevel ?? Math.min(.02, h * .3)), 0);
  // planar UVs from world x/z, so bump textures lie evenly
  const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * (o.uvK ?? 1), p.getZ(i) * (o.uvK ?? 1)); uv.needsUpdate = true;
  return mesh3(parent, geo, mat, o.pos || [0, 0, 0], { rot: o.rot, cast: o.cast, receive: true });
}
// a linga: a cylinder of radius r standing h above y0 with a domed top (dome 0..1 of r); o.taper narrows it upward
function lingaGeo(r, h, o = {}) {
  const d = r * (o.dome ?? .75), tp = o.taper ?? 0, P = [[0, -(o.below ?? .05)], [r, -(o.below ?? .05)], [r * (1 - tp * .5), (h - d) * .5], [r * (1 - tp), h - d]];
  for (let i = 1; i <= 10; i++) { const a = i / 10 * Math.PI / 2; P.push([r * (1 - tp) * Math.cos(a), h - d + d * Math.sin(a)]); }
  return lathe3(P, 72);
}
// a coiled snake: n turns of radius R rising by pitch a turn, tube radius tr, from y0; its head raised at the end
function coil3(parent, R, n, pitch, tr, y0, mat, o = {}) {
  const pts = [], m = Math.round(n * 40);
  for (let i = 0; i <= m; i++) { const a = i / 40 * TAU + (o.a0 ?? 0), r = R + (o.out ?? 0) * i / m; pts.push(V3(Math.cos(a) * r, y0 + pitch * i / 40, Math.sin(a) * r)); }
  const last = pts[pts.length - 1], a1 = n * TAU + (o.a0 ?? 0);
  if (o.head !== false) { const up = o.headUp ?? tr * 8; pts.push(V3(Math.cos(a1 + .25) * R * .9, last.y + up * .5, Math.sin(a1 + .25) * R * .9), V3(Math.cos(a1 + .4) * R * .75, last.y + up, Math.sin(a1 + .4) * R * .75)); }
  const curve = new THREE.CatmullRomCurve3(pts), g = new THREE.Group(); parent.add(g); if (o.pos) g.position.set(...o.pos);
  mesh3(g, new THREE.TubeGeometry(curve, m + 20, tr, 12, false), mat);
  if (o.head !== false) { const hp = curve.getPoint(1), hd = mesh3(g, new THREE.SphereGeometry(tr * 1.5, 16, 12), mat, [hp.x, hp.y, hp.z], { scale: [1, .7, 1.4] }); hd.lookAt(hp.x * 2, hp.y, hp.z * 2); }
  return g;
}
// a cobra hood of k heads in a fan, rearing over a point: each a broad flat hood (a spoon) with the head at its top
// leaning forward, eyes; their necks meet in one body that rises from behind (o.body false hides it)
function nagaHood3(parent, k, o = {}) {
  const g = new THREE.Group(); parent.add(g); g.position.set(...(o.pos || [0, 0, 0])); g.rotation.y = o.yaw ?? 0;
  const s = o.s ?? 1, mat = o.mat, spread = o.spread ?? 1, H = o.h ?? 1;
  if (o.body !== false) { const body = new THREE.CatmullRomCurve3([V3(0, 0, -.12 * s), V3(0, .45 * H * s, -.16 * s), V3(0, .85 * H * s, -.1 * s)]); mesh3(g, new THREE.TubeGeometry(body, 32, .075 * s, 12, false), mat); }
  const hoodG = new THREE.SphereGeometry(.1 * s, 28, 18); hoodG.scale(1.3, 1.5, .22);
  const headG = new THREE.SphereGeometry(.045 * s, 18, 12); headG.scale(1, .7, 1.45);
  const em = o.eyes ? new THREE.MeshStandardMaterial({ color: o.eyes, roughness: .3, emissive: o.eyes, emissiveIntensity: .3 }) : null;
  for (let i = 0; i < k; i++) {
    const q = k === 1 ? 0 : (i / (k - 1) - .5) * spread * 1.5, mid = 1 - Math.abs(q) * .35;
    const hg = new THREE.Group(); hg.position.set(Math.sin(q) * .19 * s, (.85 * H + .14 * mid) * s, Math.cos(q) * .04 * s - .04 * s); hg.rotation.set(.38, 0, -q * .5); g.add(hg);
    mesh3(g, new THREE.CylinderGeometry(.03 * s, .05 * s, .2 * s, 10), mat, [Math.sin(q) * .1 * s, (.8 * H) * s, -.08 * s], { rot: [0, 0, -q * .5] });
    mesh3(hg, hoodG, mat, [0, 0, 0]);
    mesh3(hg, headG, mat, [0, .15 * s, .03 * s], { rot: [.5, 0, 0] });
    if (em) for (const e of [-1, 1]) mesh3(hg, new THREE.SphereGeometry(.009 * s, 8, 6), em, [e * .022 * s, .15 * s, .095 * s]);
  }
  return g;
}
// a fan of k cobra hoods as one flat shape (a neck widening into k rounded lobes), a small head on top of each lobe
// leaning forward with red eyes; o.s scales it (~.6 m tall at 1), o.lean tips it forward over the linga
function nagaFan3(parent, k, o = {}) {
  const g = new THREE.Group(); parent.add(g); g.position.set(...(o.pos || [0, 0, 0])); g.rotation.y = o.yaw ?? 0;
  const s = o.s ?? 1, w = (o.w ?? .13) * s, top = (o.top ?? .5) * s, mat = o.mat;
  const xs = Array.from({ length: k }, (_, j) => (j - (k - 1) / 2) * w), ys = xs.map(x => top - Math.abs(x) * .35);
  const sh = new THREE.Shape(); sh.moveTo(-.045 * s, 0);
  sh.bezierCurveTo(-.05 * s, top * .35, xs[0] - w / 2, ys[0] * .7, xs[0] - w / 2, ys[0]);
  xs.forEach((x, j) => sh.absarc(x, ys[j], w / 2, Math.PI, 0, true));
  sh.bezierCurveTo(xs[k - 1] + w / 2, ys[k - 1] * .7, .05 * s, top * .35, .045 * s, 0); sh.lineTo(-.045 * s, 0);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: .03 * s, bevelEnabled: true, bevelThickness: .012 * s, bevelSize: .012 * s, bevelSegments: 3, curveSegments: 24 });
  geo.translate(0, 0, -.015 * s); { const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * 4 / s, p.getY(i) * 4 / s); }
  const hood = new THREE.Group(); hood.rotation.x = o.lean ?? .35; g.add(hood);
  mesh3(hood, geo, mat);
  const headG = new THREE.SphereGeometry(.036 * s, 18, 12); headG.scale(1, .62, 1.5);
  const em = new THREE.MeshStandardMaterial({ color: o.eyes || '#C81818', roughness: .3, emissive: o.eyes || '#C81818', emissiveIntensity: .35 });
  xs.forEach((x, j) => { const hy = ys[j] + w * .42; mesh3(hood, headG, mat, [x, hy, .04 * s], { rot: [.35, 0, 0] }); for (const e of [-1, 1]) mesh3(hood, new THREE.SphereGeometry(.0075 * s, 8, 6), em, [x + e * .017 * s, hy + .008 * s, .085 * s]); });
  if (o.neck !== false) mesh3(g, new THREE.CylinderGeometry(.04 * s, .06 * s, (o.neck ?? .3) * s, 12), mat, [0, -(o.neck ?? .3) * s / 2, -.02 * s]);
  return g;
}
// marigolds and roses in a ring (a garland) or a heap: instanced spheres
function flowers3(parent, pts, o = {}) {
  const n = pts.length, geo = new THREE.IcosahedronGeometry(o.r ?? .022, 2);
  { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const v = V3(p.getX(i), p.getY(i), p.getZ(i)); v.multiplyScalar(1 + .18 * nh3(v.x * 400, v.y * 400, v.z * 400)); p.setXYZ(i, v.x, v.y, v.z); } geo.computeVertexNormals(); }
  const mat = new THREE.MeshStandardMaterial({ roughness: .85, metalness: 0 }), im = new THREE.InstancedMesh(geo, mat, n), M = new THREE.Matrix4(), C = new THREE.Color(), r = lcg(o.seed ?? 4);
  const cols = o.cols || ['#F28A12', '#F6A21A', '#FFC21E', '#E8700E'];
  pts.forEach((p, i) => { const s = .8 + r() * .5; M.compose(V3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 3, r() * 3, r() * 3)), V3(s, s * .8, s)); im.setMatrixAt(i, M); im.setColorAt(i, C.set(cols[Math.floor(r() * cols.length)])); });
  im.castShadow = true; im.receiveShadow = true; parent.add(im); return im;
}
const ringPts = (R, y, n, o = {}) => { const r = lcg(o.seed ?? 2), P = []; for (let i = 0; i < n; i++) { const a = i / n * TAU * (o.arc ?? 1) + (o.a0 ?? 0), j = (o.jit ?? .3); P.push([Math.cos(a) * (R + (r() - .5) * j * .1), y + (r() - .5) * j * .04, Math.sin(a) * (R + (r() - .5) * j * .1)]); } return P; };
const heapPts = (cx, cz, R, y, n, o = {}) => { const r = lcg(o.seed ?? 9), P = []; for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R; P.push([cx + Math.cos(a) * d, y + (1 - d / R) * (o.h ?? .03) + r() * .01, cz + Math.sin(a) * d]); } return P; };
// bel leaves: three leaflets, flat green
function bel3(parent, pos, s = 1, yaw = 0) {
  const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = yaw; parent.add(g);
  const geo = new THREE.SphereGeometry(.05 * s, 14, 8); geo.scale(.55, .06, 1); const m = LM.matte('#3E7A2A', .6);
  [[0, 0], [-1.05, .8], [1.05, .8]].forEach(([a, k]) => { const l = mesh3(g, geo, m, [Math.sin(a) * .04 * s, .004 * k, -Math.cos(a) * .04 * s], { rot: [.25, a, 0] }); l.scale.setScalar(k ? .85 : 1); });
  return g;
}
// a standing brass lamp (deepastambha) with five wicks; returns its flames' setter
function standLamp3(parent, pos, o = {}) {
  const h = o.h ?? .95, g = new THREE.Group(); g.position.set(...pos); parent.add(g);
  mesh3(g, lathe3(smooth3([[0, 0], [.13, 0], [.13, .025], [.06, .05], [.03, .1], [.025, h * .5], [.04, h * .52], [.022, h * .56], [.022, h - .06], [.05, h - .04], [.11, h - .01], [.12, h], [.0, h - .005]], 3)), LM.brass());
  const fl = []; for (let i = 0; i < (o.wicks ?? 5); i++) { const a = i / (o.wicks ?? 5) * TAU; fl.push(flame3(g, [Math.cos(a) * .085, h + .005, Math.sin(a) * .085], o.k ?? .9, { light: i === 0, power: o.power ?? 3.5, range: o.range ?? 6, col: '#FF9A3C' })); }
  g.set = (t, on = 1) => fl.forEach(f => f.set(t, on)); return g;
}
// a clay or brass diya with a flame
function diya3(parent, pos, o = {}) {
  const g = new THREE.Group(); g.position.set(...pos); parent.add(g);
  mesh3(g, lathe3([[0, 0], [.035, 0], [.05, .015], [.055, .028], [.045, .03], [0, .02]]), o.mat || LM.brass());
  const f = flame3(g, [0, .028, 0], o.k ?? .55, { power: o.power ?? 1.6, range: o.range ?? 4, col: '#FF9A3C' });
  g.set = (t, on = 1) => f.set(t, on); return g;
}
// a hanging kalash (the dhara patra) on chains with a drip; .set(t, on) runs the drip
function kalash3(parent, pos, mat, o = {}) {
  const g = new THREE.Group(); g.position.set(...pos); parent.add(g); const s = o.s ?? 1;
  mesh3(g, lathe3(smooth3([[0, -.17 * s], [.04 * s, -.16 * s], [.15 * s, -.08 * s], [.17 * s, 0], [.13 * s, .08 * s], [.07 * s, .12 * s], [.09 * s, .15 * s], [0, .15 * s]], 4)), mat);
  const ch = LM.brass({ col: '#9A8050' });
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; const c = mesh3(g, new THREE.CylinderGeometry(.004, .004, o.chain ?? 1.4, 6), ch, [Math.cos(a) * .1 * s, .14 * s + (o.chain ?? 1.4) / 2, Math.sin(a) * .1 * s], { cast: false }); c.rotation.z = Math.cos(a) * .06; c.rotation.x = -Math.sin(a) * .06; }
  const drip = stream3(g, [[0, -.17 * s, 0], [0, -.17 * s - (o.fall ?? .5) * .5, 0], [0, -.17 * s - (o.fall ?? .5), 0]], .0035, { speed: 6, opacity: .7 });
  g.set = (t, on = 1) => drip.set(t, on); return g;
}
// a pouring lota (copper or silver) tipping water down onto a point; .set(t, k) k 0..1 the pour
function lota3(parent, from, to, mat, o = {}) {
  const g = new THREE.Group(); g.position.set(...from); parent.add(g);
  const pot = mesh3(g, lathe3(smooth3([[0, -.08], [.06, -.075], [.1, -.03], [.1, .02], [.06, .07], [.045, .09], [.06, .105], [0, .1]], 4)), mat, [0, 0, 0]);
  pot.rotation.z = o.tilt ?? 1.9;
  const lip = V3(.07, .04, 0).applyEuler(pot.rotation), d = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  const st = stream3(parent, [[from[0] + lip.x, from[1] + lip.y, from[2] + lip.z], [from[0] + lip.x + d[0] * .25 + .02, from[1] + lip.y - .03, from[2] + lip.z + d[2] * .25], [to[0], to[1] + .02, to[2]]], o.r ?? .008, { speed: 5, opacity: .75 });
  g.set = (t, k = 1) => { g.visible = k > .01; st.set(t, k); }; return g;
}
// a room: floor, back wall (north, -z), side walls, an optional ceiling; o.doorZ leaves the south open
function room3(parent, o) {
  const { w, d, h } = o, g = new THREE.Group(); parent.add(g);
  if (o.floor) mesh3(g, new THREE.PlaneGeometry(w, d), o.floor, [0, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  mesh3(g, new THREE.PlaneGeometry(w, h), o.wall, [0, h / 2, -d / 2], { cast: false });
  mesh3(g, new THREE.PlaneGeometry(d, h), o.side || o.wall, [-w / 2, h / 2, 0], { rot: [0, Math.PI / 2, 0], cast: false });
  mesh3(g, new THREE.PlaneGeometry(d, h), o.side || o.wall, [w / 2, h / 2, 0], { rot: [0, -Math.PI / 2, 0], cast: false });
  if (o.ceil) mesh3(g, new THREE.PlaneGeometry(w, d), o.ceil, [0, h, 0], { rot: [Math.PI / 2, 0, 0], cast: false });
  if (o.front) mesh3(g, new THREE.PlaneGeometry(w, h), o.front, [0, h / 2, d / 2], { rot: [0, Math.PI, 0], cast: false });
  return g;
}
// a floor with holes (a keyhole or a square sunk into it): ShapeGeometry of a w × d rectangle minus the holes
function floorWithHoles3(parent, w, d, holes, mat, y = 0) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, -d / 2); s.lineTo(w / 2, -d / 2); s.lineTo(w / 2, d / 2); s.lineTo(-w / 2, d / 2); s.lineTo(-w / 2, -d / 2);
  holes.forEach(hp => s.holes.push(hp));
  const geo = new THREE.ShapeGeometry(s, 64); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getZ(i) / d + .5); uv.needsUpdate = true;
  return mesh3(parent, geo, mat, [0, y, 0], { cast: false });
}
// the key light: a warm spot from above the camera side, with soft shadows; plus a dim fill
function keyLight3(scene, pos, at, o = {}) {
  const s = new THREE.SpotLight(o.col || '#FFD7A8', o.k ?? 30, o.dist ?? 14, o.angle ?? .55, o.pen ?? .8, 1.6);
  s.position.set(...pos); s.target.position.set(...at); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -.0004; s.shadow.normalBias = .01; s.shadow.radius = 6;
  scene.add(s, s.target); return s;
}
function sanctum3(o = {}) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(o.bg || '#060504');
  scene.fog = new THREE.Fog(o.fog || '#060504', o.fogNear ?? 6, o.fogFar ?? 22);
  const hemi = new THREE.HemisphereLight(o.sky || '#8A7A6A', '#1A120C', o.hemi ?? .25); scene.add(hemi);
  return { scene, hemi, lamps: [], at: {} };
}
const setLamps = (S, t, on = 1) => S.lamps.forEach(l => l.set(t, on));

// ================= 1 · SOMNATH: a tall black linga, a ringed base, a broad round jaladhari, a naga hood, gold walls =================
function somnath3() {
  const S = sanctum3({ hemi: .3 }), g = S.scene, gold = LM.gold({ rep: [6, 3] });
  room3(g, { w: 6, d: 6, h: 4.2, floor: LM.stone('#2A2622', { rough: .5, rep: 4 }), wall: gold, ceil: LM.gold({ rep: [6, 6], col: '#B88A38' }) });
  // a carved gold doorframe-like panel behind: pilasters
  for (const x of [-1.6, 1.6]) block3(g, .3, 3.6, .25, LM.gold({ kind: 'fine', rep: [1, 8] }), [x, 0, -2.86]);
  block3(g, 3.5, .35, .25, LM.gold({ kind: 'fine', rep: [8, 1] }), [0, 3.3, -2.86]);
  // the jaladhari: a broad round basin with a thick rim and a spout to the north, black stone
  const blk = LM.black({ rough: .32 }), R = 1.15;
  const ring = keyhole(R, .16, 1.7); ring.holes.push(circleShape(R - .14));
  slab3(g, ring, 0, .34, blk); slab3(g, new THREE.Shape().absarc(0, 0, R - .1, 0, TAU), 0, .2, blk);
  mesh3(g, new THREE.CylinderGeometry(R - .14, R - .14, .01, 64), LM.water({ opacity: .55 }), [0, .25, 0], { cast: false }).name = 'water';
  // the linga: broad and tall, polished, with silver tripundra bands; the snake rings at its foot
  const L = mesh3(g, lingaGeo(.36, .95, { dome: .9, taper: .06 }), LM.black({ rough: .24, env: 1.3 }), [0, .24, 0]);
  const sil = LM.silver({ rep: [6, 1], bump: .5 });
  for (const y of [.58, .66, .74]) mesh3(g, new THREE.TorusGeometry(.355, .008, 8, 64, Math.PI * .7), sil, [0, .24 + y, 0], { rot: [Math.PI / 2, 0, Math.PI * .15] });
  mesh3(g, new THREE.CylinderGeometry(.025, .025, .006, 16), new THREE.MeshStandardMaterial({ color: '#B0141A', roughness: .6 }), [0, .24 + .82, .352], { rot: [Math.PI / 2, 0, 0] });
  for (const y of [.03, .085]) mesh3(g, new THREE.TorusGeometry(.4, .035, 16, 72), LM.snake('#C9CBCF'), [0, .24 + y, 0], { rot: [Math.PI / 2, 0, 0] });
  nagaFan3(g, 7, { pos: [0, 1.02, -.3], s: .95, w: .11, mat: LM.snake('#C4C7CB', { rep: [1, 1] }), lean: .45, neck: .8 });
  flowers3(g, heapPts(0, 0, .14, 1.2, 40, { h: .05 }), { r: .02, cols: ['#FFFFFF', '#F4F0E0', '#F6A21A'] });
  bel3(g, [.08, 1.22, .06], 1.2, .4);
  S.lamps.push(standLamp3(g, [-1.6, 0, .6]), standLamp3(g, [1.6, 0, .6]));
  kalash3(g, [0, 2.75, 0], LM.brass(), { chain: 1.4, fall: 1.4 }).name = 'kal'; S.kal = g.getObjectByName('kal');
  S.key = keyLight3(g, [1.2, 3.6, 3.4], [0, .7, 0], { k: 40 });
  S.at = { linga: [0, .85, 0], top: [0, 1.2, 0] };
  S.set = (t, o = {}) => { setLamps(S, t, 1); S.kal.set(t, o.drip ?? 1); g.getObjectByName('water').material.bumpMap.offset.set(t * .02, t * .013); env3(g, 'lamplit', { k: .55, rot: 1.2 }); };
  return S;
}
// ================= 2 · MALLIKARJUNA: a small, low, wide black dome, a red tilak, a coiled snake ring, a five-headed gold naga, garlands =================
function mallik3() {
  const S = sanctum3({ hemi: .2, bg: '#040303' }), g = S.scene;
  room3(g, { w: 4, d: 4, h: 3, floor: LM.stone('#1E1A16', { rough: .6 }), wall: LM.stone('#24201C', { rep: 3 }) });
  // the round base with a coiled brass snake ring and the low dome inside it
  mesh3(g, lathe3([[0, 0], [.62, 0], [.64, .06], [.6, .1], [.5, .11], [.5, .14], [0, .14]], 72), LM.black({ rough: .45 }), [0, 0, 0]);
  coil3(g, .33, 3.2, .028, .03, .17, LM.snake('#B0743E', { rep: [24, 1] }), { head: false });
  const dome = mesh3(g, lathe3((() => { const P = [[0, -.02], [.3, -.02]]; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI / 2; P.push([.3 * Math.cos(a), .12 * Math.sin(a) + .0]); } return P; })(), 72), LM.black({ rough: .22, env: 1.4 }), [0, .2, 0]);
  mesh3(g, new THREE.SphereGeometry(.026, 16, 8), new THREE.MeshStandardMaterial({ color: '#C0141A', roughness: .5 }), [0, .2 + .095, .2], { scale: [1, 1, .35], rot: [-.9, 0, 0] });
  nagaFan3(g, 5, { pos: [0, .42, -.36], s: 1.0, w: .14, mat: LM.gold({ tex: scaleTex(), rep: [1, 1], bump: 1, col: '#D9A848' }), lean: .5, neck: .3 });
  // garlands: yellow marigold arch round the back, pink at the front
  const arch = []; for (let i = 0; i < 260; i++) { const a = Math.PI * (i / 259), rr = .7 + (i % 3) * .03; arch.push([Math.cos(a) * rr, .1 + Math.sin(a) * .95 + (i % 2) * .02, -.42 - (i % 3) * .02]); }
  flowers3(g, arch, { r: .026, cols: ['#FFD21E', '#F6C31A', '#FFE04A'], seed: 6 });
  flowers3(g, ringPts(.7, .1, 160, { arc: .55, a0: .25 * Math.PI / 1, jit: 1 }).map(([x, y, z]) => [x, y, z]), { r: .032, cols: ['#F07090', '#E85878', '#F49AB0', '#FFFFFF'], seed: 7 });
  flowers3(g, heapPts(0, .5, .35, .02, 90, { h: .04 }), { r: .03, cols: ['#F07090', '#E85878', '#FFD21E'], seed: 8 });
  S.lamps.push(diya3(g, [-.55, .14, .3]), diya3(g, [.55, .14, .3]));
  S.key = keyLight3(g, [.8, 2.4, 2.2], [0, .3, 0], { k: 26 });
  S.at = { linga: [0, .27, 0] };
  S.set = (t) => { setLamps(S, t); env3(g, 'lamplit', { k: .45, rot: .4 }); };
  return S;
}
// ================= 3 · MAHAKAL: steps down to an underground sanctum; a great dark dome on a very wide silver jaladhari; a silver kalash dripping =================
function mahakal3() {
  const S = sanctum3({ hemi: .22, fogFar: 26 }), g = S.scene;
  const marble = pbr3('marble', { rep: [3, 3] }), wall = LM.stone('#3A342E', { rep: 4, rough: .7 });
  room3(g, { w: 5, d: 5, h: 2.6, floor: marble, wall, ceil: LM.stone('#2A2622', { rep: 4 }) });
  // the steps coming down from the south (the camera descends them)
  for (let i = 0; i < 9; i++) block3(g, 1.6, .2 * (i + 1), .32, LM.stone('#4A423A', { rep: 1 }), [0, 0, 2.66 + i * .32]);
  // the silver jaladhari: very wide, a scroll rim, a spout north; the silver naga coiled on it
  const R = 1.25, sil = LM.silver({ rep: [5, 5] });
  const kh = keyhole(R, .18, 1.8); slab3(g, kh, 0, .16, sil, { uvK: 1.2 });
  const inner = new THREE.Shape(); inner.absarc(0, 0, R - .12, 0, TAU); const rim = keyhole(R + .02, .2, 1.82); rim.holes.push(circleShape(R - .1));
  slab3(g, rim, .12, .08, LM.silver({ tex: vineTex(), rep: [12, 1] }));
  mesh3(g, new THREE.CylinderGeometry(R - .12, R - .12, .01, 64), LM.water({ opacity: .5 }), [0, .2, 0], { cast: false }).name = 'water';
  const L = mesh3(g, lingaGeo(.5, .62, { dome: 1 }), LM.black({ rough: .3, col: '#16120F', env: 1.2 }), [0, .2, 0]);
  coil3(g, .56, 1.6, .05, .04, .24, LM.snake('#CACDD2', { rep: [20, 1] }), { headUp: .55 });
  flowers3(g, heapPts(0, 0, .18, .82, 50, { h: .04 }), { r: .024 });
  bel3(g, [.05, .84, .1], 1.2, 1); bel3(g, [-.08, .83, -.05], 1, 2.4);
  kalash3(g, [0, 1.7, 0], LM.silver({ rep: [2, 2] }), { chain: .9, fall: .78, s: 1.2 }).name = 'kal'; S.kal = g.getObjectByName('kal');
  S.lamps.push(standLamp3(g, [-1.7, 0, -.6], { h: .8 }), standLamp3(g, [1.7, 0, -.6], { h: .8 }));
  for (let i = 1; i < 9; i += 2) for (const x of [-.68, .68]) S.lamps.push(diya3(g, [x, .2 * (i + 1), 2.66 + i * .32], { k: .5, power: i < 4 ? 1.2 : 0, range: 3 }));
  S.key = keyLight3(g, [0, 2.5, 2.2], [0, .4, 0], { k: 30, angle: .7 });
  S.at = { linga: [0, .55, 0], top: [0, .82, 0], step: [0, 1.8, 4.6] };
  S.set = (t) => { setLamps(S, t); S.kal.set(t, 1); g.getObjectByName('water').material.bumpMap.offset.set(t * .02, t * .015); env3(g, 'lamplit', { k: .55, rot: 2 }); };
  return S;
}
// ================= 4 · OMKARESHWAR: an uncarved roundish stone in a sunken cell of water, off the door's axis; a silver hood on a stand =================
// The plan: the door on the south (+z) at x = 0; the hall runs north; the cell is set to one side (x = -1.5) so the door's
// line of sight (x = 0) misses it (Nimar Gazetteer 1908, p. 242).
function omkar3() {
  const S = sanctum3({ hemi: .28 }), g = S.scene, wall = LM.stone('#3E3832', { rep: 4 }), CX = -1.5, CZ = -1.2;
  room3(g, { w: 5.5, d: 7, h: 3, floor: LM.stone('#4A443C', { rough: .55, rep: 6 }), wall });
  S.walls = g.children[g.children.length - 1];
  // the door in the south wall
  const fw = new THREE.Group(); g.add(fw); for (const x of [-2.15, 2.15]) block3(fw, 2.1 - .5, 3, .3, wall, [x * 1.0 + Math.sign(x) * -.15, 0, 3.5]);
  block3(fw, 1.3, .7, .3, wall, [0, 2.3, 3.5]); S.front = fw;
  // the cell: a sunken rectangle ringed in silver, full of water
  const cell = new THREE.Group(); cell.position.set(CX, 0, CZ); g.add(cell);
  const sil = LM.silver({ tex: vineTex(), rep: [6, 1], bump: 1 });
  [[0, .55, 1.3, .08], [0, -.55, 1.3, .08]].forEach(([x, z, w, d]) => block3(cell, w, .12, d, sil, [x, 0, z]));
  [[.65, 0, .08, 1.18], [-.65, 0, .08, 1.18]].forEach(([x, z, w, d]) => block3(cell, w, .12, d, sil, [x, 0, z]));
  mesh3(cell, new THREE.PlaneGeometry(1.22, 1.02), LM.water({ col: '#16262A', opacity: .82 }), [0, .06, 0], { rot: [-Math.PI / 2, 0, 0], cast: false }).name = 'water';
  mesh3(cell, new THREE.PlaneGeometry(1.22, 1.02), LM.black({ rough: .5 }), [0, -.15, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  // the stone: an uncarved, roundish lump (a squashed, noise-pushed sphere) rising from the water
  const sg = new THREE.SphereGeometry(.2, 64, 48), p = sg.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = V3(p.getX(i), p.getY(i), p.getZ(i)), n = v.clone().normalize(); v.addScaledVector(n, .035 * fbm3(n.x * 2.2, n.y * 2.2 + 3, n.z * 2.2) + .012 * fbm3(n.x * 9, n.y * 9, n.z * 9)); v.y *= .72; if (v.y < -.05) v.y = -.05 + (v.y + .05) * .3; p.setXYZ(i, v.x * 1.1, v.y, v.z); }
  sg.computeVertexNormals(); mesh3(cell, sg, LM.black({ rough: .28, col: '#141210', env: 1.4 }), [.05, .04, .02]);
  mesh3(cell, new THREE.SphereGeometry(.06, 24, 16), LM.stone('#E8E2D6', { rough: .4 }), [.3, .07, .12], { scale: [1, .7, 1] });   // Parvati's white stone
  flowers3(cell, heapPts(.05, .02, .08, .16, 18, { h: .02 }), { r: .018 }); bel3(cell, [.02, .18, -.02], 1, .3);
  // the silver hood on its stand behind the stone
  const stand = new THREE.Group(); stand.position.set(0, 0, -.5); cell.add(stand);
  mesh3(stand, new THREE.CylinderGeometry(.03, .05, .7, 16), LM.silver({ rep: [1, 4] }), [0, .35, 0]);
  nagaFan3(stand, 5, { pos: [0, .66, .02], s: .62, mat: LM.snake('#D0D2D6', { rep: [1, 1] }), lean: .55, neck: false });
  // Parvati behind in red: a draped shape on a ledge (no face: a dressed murti seen from the hall)
  const pv = new THREE.Group(); pv.position.set(0, .35, -1.05); cell.add(pv);
  block3(pv, .8, .02, .35, LM.stone('#5A5048'), [0, -.35 + .33, 0]);
  mesh3(pv, lathe3(smooth3([[0, 0], [.18, 0], [.16, .2], [.1, .38], [.07, .45], [.06, .5], [0, .53]], 3)), new THREE.MeshStandardMaterial({ color: '#B0141A', roughness: .7, bumpMap: grainTex(9, 1).rep(2), bumpScale: 1 }), [0, 0, 0]);
  mesh3(pv, new THREE.SphereGeometry(.05, 16, 12), LM.gold({ rep: [1, 1] }), [0, .55, 0]);
  S.lamps.push(diya3(cell, [-.55, .13, .5]), diya3(cell, [.55, .13, .5]), standLamp3(g, [CX + 1.3, 0, CZ - .3], { h: .75 }));
  S.key = keyLight3(g, [CX + 1.2, 2.6, CZ + 2.2], [CX, .1, CZ], { k: 26, angle: .5 });
  S.top = keyLight3(g, [0, 9, 0], [0, 0, 0], { k: 0, angle: .75, dist: 20, pen: .5 });
  S.at = { linga: [CX + .05, .1, CZ + .02], cell: [CX, 0, CZ], door: [0, 0, 3.5], CX, CZ };
  S.set = (t, o = {}) => { setLamps(S, t); g.getObjectByName('water').material.bumpMap.offset.set(t * .015, t * .01); env3(g, 'lamplit', { k: .5, rot: .6 }); S.top.intensity = (o.plan ?? 0) * 450;  };
  return S;
}
// ================= 5 · KEDARNATH: a natural three-sided rock, a long sloping ridge, in a square gold-rimmed enclosure =================
function kedar3() {
  const S = sanctum3({ hemi: .3, sky: '#A49480' }), g = S.scene, gold = LM.gold({ rep: [5, 3] });
  room3(g, { w: 6, d: 6, h: 3.4, floor: LM.gold({ rep: [6, 6], col: '#C89A40', bump: .8 }), wall: gold, ceil: LM.stone('#2A2622') });
  for (const x of [-2.2, 2.2]) block3(g, .55, 3.4, .55, LM.stone('#3A3631', { rep: 1 }), [x, 0, -2.2]);
  // the rock: a sphere pushed into a three-faced ridge: high at the west end, sloping east; flat underneath
  const rg = new THREE.SphereGeometry(1, 160, 110), p = rg.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const along = (x + 1) / 2, hgt = .2 + .75 * Math.pow(1 - along, .9) * (1 - .25 * along);     // the ridge falls away eastward
    let Y = Math.max(0, y); const tri = 1 - Math.min(1, Math.abs(z) * (1.05 + .35 * (1 - Y)));    // narrows to an edge on top: three faces
    Y = Y * hgt * (.55 + .45 * tri);
    const n = fbm3(x * 2.1, y * 2.1, z * 2.1) * .09 + fbm3(x * 7, y * 7, z * 7) * .025;
    let X = x * .82, Z = z * .55 * (1 - .35 * Y);
    p.setXYZ(i, X + n * .5, y < 0 ? 0 : Y + n * (Y > .02 ? 1 : 0), Z + n * .6);
  }
  rg.computeVertexNormals();
  const rockM = new THREE.MeshStandardMaterial({ color: '#4A4640', roughness: .72, metalness: 0, bumpMap: grainTex(12, 1).rep(3), bumpScale: 2.2, envMapIntensity: .9 });
  // a sheen of ghee on the high end: vertex colours darker and glossier toward the top
  mesh3(g, rg, rockM, [0, .05, 0]);
  // the enclosure: a square low basin of gold sheet with moulded rims and kalash finials at the corners
  const E = 1.15, rimM = LM.gold({ kind: 'fine', rep: [10, 1], col: '#E0AE48' });
  for (const [x, z, w, d] of [[0, -E, 2 * E + .2, .12], [0, E, 2 * E + .2, .12], [-E, 0, .12, 2 * E], [E, 0, .12, 2 * E]]) { block3(g, w, .16, d, rimM, [x, 0, z]); block3(g, w + .04, .03, d + .04, LM.brass(), [x, .16, z]); }
  for (const [x, z] of [[-E, -E], [E, -E], [-E, E], [E, E]]) mesh3(g, lathe3(smooth3([[0, 0], [.08, 0], [.11, .07], [.1, .14], [.05, .19], [.03, .22], [0, .26]], 3)), LM.gold({ rep: [1, 2], kind: 'fine' }), [x, .19, z]);
  block3(g, 2 * E, .05, 2 * E, LM.gold({ rep: [5, 5], col: '#C8963A' }), [0, 0, 0]);
  flowers3(g, heapPts(.6, .5, .25, .05, 40, { h: .02 }), { r: .022 });
  S.lamps.push(diya3(g, [-.95, .2, .95]), diya3(g, [.95, .2, .95]), standLamp3(g, [-1.8, 0, .6], { h: .8 }));
  S.key = keyLight3(g, [1.6, 3, 3], [0, .3, 0], { k: 34, angle: .6 });
  S.at = { linga: [0, .4, 0], top: [-.35, .8, 0] };
  S.set = (t) => { setLamps(S, t); env3(g, 'lamplit', { k: .6, rot: 1.6 }); };
  return S;
}
// ================= 6 · BHIMASHANKAR: down the steps; a big round silver pitha with a sunburst face and a low dome at its centre; a silver snake in the spout =================
function bhima3() {
  const S = sanctum3({ hemi: .25 }), g = S.scene;
  room3(g, { w: 5, d: 5, h: 2.8, floor: LM.stone('#2E2824', { rough: .4, rep: 5 }), wall: LM.stone('#3A322C', { rep: 4 }) });
  for (let i = 0; i < 6; i++) block3(g, 1.4, .18 * (i + 1), .3, LM.stone('#463E36', { rep: 1 }), [0, 0, 2.65 + i * .3]);
  // the outer silver keyhole basin, a step down inside it
  const R = 1.0, outer = keyhole(R + .25, .32, 1.95, { tip: .3 }); outer.holes.push(keyhole(R + .1, .2, 1.85, { tip: .3 }));
  slab3(g, outer, 0, .14, LM.silver({ tex: vineTex(), rep: [14, 1] }));
  slab3(g, keyhole(R + .12, .22, 1.86, { tip: .3 }), 0, .05, LM.black({ rough: .3 }));
  // the inner round pitha: sunburst face
  const disc = new THREE.CylinderGeometry(R, R + .02, .12, 96); const uv = disc.attributes.uv, dp = disc.attributes.position;
  for (let i = 0; i < dp.count; i++) uv.setXY(i, dp.getX(i) / (2 * R) + .5, dp.getZ(i) / (2 * R) + .5); uv.needsUpdate = true;
  mesh3(g, disc, LM.silver({ tex: sunburstTex(), rep: [1, 1], bump: 2.5 }), [0, .11, 0]);
  slab3(g, (() => { const s = new THREE.Shape(); s.moveTo(-.14, .9); s.lineTo(.14, .9); s.lineTo(.14, 1.85); s.lineTo(-.14, 1.85); return s; })(), .05, .1, LM.silver({ kind: 'fine', rep: [2, 6] }));
  // the snake lying in the spout channel
  const sp = []; for (let i = 0; i <= 60; i++) { const a = i / 60; sp.push(V3(Math.sin(a * 14) * .05, .19, -(.95 + a * .85))); }
  mesh3(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp), 120, .028, 10), LM.snake('#C8CBCF', { rep: [30, 1] }));
  mesh3(g, new THREE.SphereGeometry(.04, 16, 12), LM.snake('#C8CBCF'), [0, .2, -.92], { scale: [1, .6, 1.5] });
  // the low dome at the centre (all that rises of the linga), a marigold and bel on it
  mesh3(g, lathe3((() => { const P = [[0, -.02], [.2, -.02]]; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI / 2; P.push([.2 * Math.cos(a), .09 * Math.sin(a)]); } return P; })(), 64), LM.silver({ rep: [2, 2], bump: .6 }), [0, .17, 0]);
  mesh3(g, new THREE.TorusGeometry(.21, .012, 8, 48), LM.silver({ rep: [4, 1] }), [0, .175, 0], { rot: [Math.PI / 2, 0, 0] });
  flowers3(g, heapPts(0, 0, .05, .26, 8, { h: .02 }), { r: .024 }); bel3(g, [-.03, .26, .04], 1.3, .6); bel3(g, [.05, .255, -.03], 1.1, 2.2);
  // a conch and a brass bell at the rim, coconuts
  mesh3(g, new THREE.SphereGeometry(.08, 16, 12), LM.matte('#EDE6D8', .5), [.9, .2, -.75], { scale: [1.6, .8, .9] });
  mesh3(g, new THREE.SphereGeometry(.08, 14, 10), LM.matte('#6A4A2A'), [.8, .17, .9], { scale: [1, .8, 1] });
  S.lamps.push(diya3(g, [-1.2, .14, .4]), diya3(g, [1.2, .14, .4]), standLamp3(g, [-1.7, 0, -1], { h: .8 }));
  S.key = keyLight3(g, [.6, 3.4, 1.8], [0, .1, 0], { k: 34, angle: .6 });
  S.at = { linga: [0, .22, 0], step: [0, 1.6, 4.2] };
  S.set = (t) => { setLamps(S, t); env3(g, 'lamplit', { k: .6, rot: .9 }); };
  return S;
}
// ================= 7 · KASHI VISHWANATH: a small black blunt cone in a square silver basin sunk in the floor; gold walls =================
function kashi3() {
  const S = sanctum3({ hemi: .35, sky: '#B09060' }), g = S.scene, B = .55, D = .42;
  const goldW = LM.gold({ rep: [4, 3], col: '#D8A63E' });
  room3(g, { w: 4, d: 4, h: 3.2, wall: goldW, ceil: LM.gold({ rep: [4, 4], col: '#B88A38' }) });
  const sq = new THREE.Path(); sq.moveTo(-B, -B); sq.lineTo(B, -B); sq.lineTo(B, B); sq.lineTo(-B, B); sq.lineTo(-B, -B);
  floorWithHoles3(g, 4, 4, [sq], pbr3('marble', { rep: [3, 3] }), 0);
  // the basin: four silver walls going down, a silver rim with a vine border, corner knobs
  const sil = LM.silver({ rep: [3, 2] });
  for (const [x, z, ry] of [[0, -B, 0], [0, B, Math.PI], [-B, 0, Math.PI / 2], [B, 0, -Math.PI / 2]]) mesh3(g, new THREE.PlaneGeometry(2 * B, D), sil, [x, -D / 2, z], { rot: [0, ry, 0], cast: false });
  for (const [x, z, w, d] of [[0, -B - .06, 2 * B + .24, .12], [0, B + .06, 2 * B + .24, .12], [-B - .06, 0, .12, 2 * B], [B + .06, 0, .12, 2 * B]]) block3(g, w, .05, d, LM.silver({ tex: vineTex(), rep: [6, 1] }), [x, 0, z]);
  for (const [x, z] of [[-B - .06, -B - .06], [B + .06, -B - .06], [-B - .06, B + .06], [B + .06, B + .06]]) mesh3(g, lathe3(smooth3([[0, 0], [.05, 0], [.06, .05], [.04, .1], [.02, .13], [0, .15]], 3)), LM.silver({ rep: [1, 1] }), [x, .05, z]);
  mesh3(g, new THREE.PlaneGeometry(2 * B, 2 * B), LM.silver({ rep: [2, 2], col: '#B8BABC' }), [0, -D, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  // the round brass base and the small black cone, set toward the basin's south-west like the photographs
  const LX = -.18, LZ = .16;
  mesh3(g, lathe3([[0, 0], [.2, 0], [.21, .03], [.16, .045], [.13, .05], [0, .05]], 64), LM.brass({ col: '#C8A048' }), [LX, -D, LZ]);
  mesh3(g, lingaGeo(.105, .26, { taper: .32, dome: .55, below: .02 }), LM.black({ rough: .22, env: 1.4 }), [LX, -D + .05, LZ]);
  mesh3(g, new THREE.PlaneGeometry(2 * B - .02, 2 * B - .02), LM.water({ col: '#4A4020', opacity: .55 }), [0, -D + .1, 0], { rot: [-Math.PI / 2, 0, 0], cast: false }).name = 'water';
  // the pour from a silver lota held over the basin
  S.lota = lota3(g, [LX + .3, 1.25, LZ - .1], [LX, -D + .32, LZ], LM.silver({ rep: [1, 1], bump: .4 }), { tilt: 2.2 });
  // the inscription on the wall (drawn when the fonts are ready, at the first frame)
  S.wallText = mesh3(g, new THREE.PlaneGeometry(2.4, .5), new THREE.MeshStandardMaterial({ color: '#E6B44A', metalness: .7, roughness: .38, transparent: true, opacity: 0 }), [0, 2.1, -1.99], { cast: false });
  S.lamps.push(standLamp3(g, [-1.5, 0, -1.2], { h: .8 }), standLamp3(g, [1.5, 0, -1.2], { h: .8 }));
  S.key = keyLight3(g, [.6, 3, 2], [LX, -D, LZ], { k: 34, angle: .55 });
  S.at = { linga: [LX, -D + .2, LZ], basin: [0, -.2, 0] };
  S.set = (t, o = {}) => {
    if (!S.textDone && document.fonts && document.fonts.check('80px "Tiro Devanagari Sanskrit"', 'ॐ')) { S.textDone = 1;
      const tt = tex3('kasText', 1024, 220, (gg, w, h) => { gg.clearRect(0, 0, w, h); gg.font = '150px "Tiro Devanagari Sanskrit"'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillStyle = '#FFF0C0'; gg.fillText('ॐ नमः शिवाय', w / 2, h / 2 + 10); });
      S.wallText.material.alphaMap = null; S.wallText.material.map = tt; S.wallText.material.opacity = .9; S.wallText.material.needsUpdate = true; }
    setLamps(S, t); S.lota.set(t, o.pour ?? 1); g.getObjectByName('water').material.bumpMap.offset.set(t * .05, t * .03); env3(g, 'lamplit', { k: .7, rot: 2.4 });
  };
  return S;
}
// ================= 8 · TRIMBAKESHWAR: no linga stands: a round hollow in a broad black keyhole pitha flush with the marble floor; water in it; three tiny forms under the water =================
function trimbak3() {
  const S = sanctum3({ hemi: .7, sky: '#C8B8A0' }), g = S.scene, HR = .15;
  room3(g, { w: 5, d: 5, h: 3, wall: LM.stone('#2C2622', { rep: 4 }) });
  floorWithHoles3(g, 5, 5, [circleShape(HR)], LM.stone('#D6D0C6', { rough: .45, rep: 6, bump: .5 }), 0);
  // the pitha: broad black stone, wet, a shallow step, a silver-cased rim; the hollow through its middle
  const R = .95, body = keyhole(R, .24, 1.6, { tip: .25 }); body.holes.push(circleShape(HR));
  const wet = LM.black({ rough: .26, col: '#2A2622', env: 1.5, bump: 2.2, grain: 1.2 });
  slab3(g, body, -.06, .085, wet, { uvK: 2 });
  const rim = keyhole(R + .09, .33, 1.7, { tip: .25 }); rim.holes.push(keyhole(R - .02, .22, 1.58, { tip: .25 }));
  slab3(g, rim, -.02, .07, LM.silver({ tex: vineTex(), rep: [18, 1], bump: 1.6 }));
  // the hollow: a dark wet well, water standing in it, three tiny forms just under the surface
  const well = new THREE.CylinderGeometry(HR, HR * .9, .16, 48, 1, true); mesh3(g, well, LM.black({ rough: .1, col: '#0C0B0A', env: 1.6 }), [0, -.06, 0], { cast: false }).material.side = THREE.BackSide;
  mesh3(g, new THREE.CircleGeometry(HR * .9, 48), LM.black({ rough: .2 }), [0, -.14, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  [[-.045, .02], [.045, .02], [0, -.05]].forEach(([x, z]) => mesh3(g, lingaGeo(.016, .035, { dome: 1, below: .01 }), LM.black({ rough: .2, env: 1.6 }), [x, -.14, z]));
  const w = mesh3(g, new THREE.CircleGeometry(HR * .98, 48), LM.water({ col: '#1E2C30', opacity: .72, rep: 1 }), [0, -.03, 0], { rot: [-Math.PI / 2, 0, 0], cast: false }); w.name = 'water';
  S.water = w; S.inner = new THREE.PointLight('#FFC880', 0, .6, 1.5); S.inner.position.set(0, .02, .02); g.add(S.inner);
  // flowers strewn on the stone, marigolds and roses, leaves
  flowers3(g, [...heapPts(-.4, .2, .25, .04, 45, { h: .01, seed: 3 }), ...heapPts(.45, -.15, .25, .04, 45, { h: .01, seed: 5 }), ...heapPts(0, -.95, .18, .04, 30, { h: .01, seed: 7 })], { r: .017 });
  flowers3(g, [...heapPts(.3, .45, .12, .05, 12, { seed: 2 }), ...heapPts(-.5, -.4, .1, .05, 10, { seed: 4 })], { r: .026, cols: ['#C0203A', '#E04A6A', '#D63A5A'] });
  for (let i = 0; i < 10; i++) bel3(g, [Math.cos(i * 2.1) * (.35 + (i % 3) * .15), .035, Math.sin(i * 2.1) * (.35 + (i % 3) * .15) - .1], 1.2, i);
  // a copper lota poured into the hollow by an unseen hand
  S.lota = lota3(g, [.36, .62, .2], [0, -.03, 0], LM.copper(), { tilt: 2.1, r: .009 });
  S.lamps.push(standLamp3(g, [1.4, 0, -.8], { h: .9 }), standLamp3(g, [1.4, 0, .9], { h: .9 }), diya3(g, [-1.2, .0, .8]));
  S.key = keyLight3(g, [.5, 3.2, 1.8], [0, 0, -.2], { k: 95, angle: .75 });
  S.at = { hollow: [0, -.03, 0], linga: [0, -.03, 0] };
  S.set = (t, o = {}) => { setLamps(S, t); S.inner.intensity = (o.inner ?? 0) * .9; S.lota.set(t, o.pour ?? 0); S.water.material.opacity = .72 - (o.inner ?? 0) * .3; S.water.material.bumpMap.offset.set(t * .03, t * .02); S.water.material.bumpScale = .5 + (o.pour ?? 0) * 1.5; env3(g, 'lamplit', { k: .6, rot: .3 }); };
  return S;
}
// ================= 9 · VAIDYANATH (Deoghar): a 6-inch stub, 4 inches high, its top broken unevenly, in a long keyhole basalt pitha on the floor (O'Malley 1910) =================
function vaidya3() {
  const S = sanctum3({ hemi: .45, bg: '#030202', fogFar: 16 }), g = S.scene;
  room3(g, { w: 4, d: 4.5, h: 2.6, floor: LM.stone('#2C2724', { rough: .6, rep: 5 }), wall: LM.stone('#262220', { rep: 3 }) });
  // the pitha: long keyhole, black basalt, laid on the floor, its edge cased in silver
  const R = .42;
  slab3(g, keyhole(R + .07, .2, 1.45, { tip: .15 }), 0, .05, LM.silver({ tex: vineTex(), rep: [16, 1], bump: 1 }));
  slab3(g, keyhole(R, .14, 1.4, { tip: .15 }), 0, .075, LM.black({ rough: .32, col: '#2A2724', bump: 1.8, grain: 1.2 }), { uvK: 2 });
  // the stub: cylinder 0.152 m across, standing 0.10 m, the top broken off unevenly (one side higher)
  const r = .076, cg = new THREE.CylinderGeometry(r, r, .2, 64, 12, false), p = cg.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y > .05) { const top = .1 + .016 * (x / r) + .006 * fbm3(x * 60, 1, z * 60) - .004 * Math.max(0, z / r); p.setY(i, Math.min(y, top) + (y > .09 ? 0 : 0)); if (y >= .1) p.setY(i, top); } }
  cg.computeVertexNormals(); cg.translate(0, -.0, 0);
  S.stub = mesh3(g, cg, LM.black({ rough: .26, col: '#1C1A18', env: 1.4, bump: 1.2 }), [0, .075, 0]);
  flowers3(g, heapPts(.3, -.25, .06, .085, 8), { r: .014 }); bel3(g, [-.2, .085, .15], 1.1, .8);
  S.lamps.push(diya3(g, [-.7, 0, .5], { k: .7, power: 2.2 }), diya3(g, [.7, 0, .5], { k: .7, power: 2.2 }));
  S.key = keyLight3(g, [.5, 2.2, 1.5], [0, .08, 0], { k: 40, angle: .45 });
  S.at = { linga: [0, .13, 0], top: [0, .175, 0], base: [0, .075, 0], r };
  S.set = (t) => { setLamps(S, t); env3(g, 'lamplit', { k: .4, rot: 1 }); };
  return S;
}
// ================= 10 · NAGESHWAR: a brown, rough egg in a two-tier silver cup, a silver snake coiled round it; a tall silver hood on a stand; a chequered floor =================
function nagesh3() {
  const S = sanctum3({ hemi: .4, sky: '#C0B0A0', fogFar: 30 }), g = S.scene;
  const floor = new THREE.MeshStandardMaterial({ map: chequerTex().rep(3, 3), roughness: .22, metalness: 0, envMapIntensity: 1 });
  room3(g, { w: 6, d: 6, h: 3.2, floor, wall: pbr3('plaster', { rep: [3, 2], tint: '#E8D8B8' }) });
  // a low dais of chequered tiles behind (the back wall's ledge) and Parvati's niche: a red-draped murti
  block3(g, 6, .45, .8, LM.stone('#D8D2C8', { rep: 4, rough: .5 }), [0, 0, -2.6]);
  for (const x of [-.6, .6]) { block3(g, .08, 1.6, .08, LM.gold({ kind: 'fine', rep: [1, 6] }), [x, .45, -2.3]); }
  // the big black naga in the corner
  coil3(g, .32, 2.2, .1, .1, .48, LM.snake('#151515', { metal: .2, rough: .45, rep: [16, 1] }), { head: false, pos: [-2.2, 0, -2.4] });
  nagaFan3(g, 5, { pos: [-2.2, 1.1, -2.35], s: 1.2, w: .15, mat: LM.snake('#1A1A1A', { metal: .2, rough: .45, rep: [1, 1] }), yaw: .5, lean: .3, neck: .5 });
  // the silver pitha: keyhole, a spout north, an engraved rim; the two-tier cup at its centre
  slab3(g, keyhole(.62, .16, 1.25, { tip: .2 }), 0, .1, LM.silver({ tex: vineTex(), rep: [12, 1], bump: 1.2 }));
  mesh3(g, lathe3([[0, 0], [.34, 0], [.34, .1], [.3, .12], [.26, .12], [.26, .2], [.22, .22], [0, .22]], 72), LM.silver({ rep: [6, 2] }), [0, .1, 0]);
  // the linga: an egg of rough brown stone
  const eg = new THREE.SphereGeometry(.17, 64, 48), ep = eg.attributes.position;
  for (let i = 0; i < ep.count; i++) { const v = V3(ep.getX(i), ep.getY(i), ep.getZ(i)), n = v.clone().normalize(); v.addScaledVector(n, .006 * fbm3(n.x * 14, n.y * 14, n.z * 14) + .01 * fbm3(n.x * 3, n.y * 3, n.z * 3)); v.y = v.y * 1.35 * (v.y > 0 ? 1 : .8); p_(v); ep.setXYZ(i, v.x, v.y, v.z); }
  function p_(v) { v.x *= 1 - .12 * Math.max(0, v.y / .23); v.z *= 1 - .12 * Math.max(0, v.y / .23); }
  eg.computeVertexNormals();
  mesh3(g, eg, new THREE.MeshStandardMaterial({ color: '#6B4A33', roughness: .9, metalness: 0, bumpMap: grainTex(21, 1.4).rep(3), bumpScale: 3, envMapIntensity: .7 }), [0, .32 + .14, 0]);
  coil3(g, .2, 1.4, .03, .022, .34, LM.snake('#D0D3D7', { rep: [18, 1] }), { headUp: .2 });
  bel3(g, [0, .73, 0], 1.3, 0); bel3(g, [.03, .72, .04], 1.1, 2);
  flowers3(g, heapPts(.0, .0, .05, .74, 6), { r: .018 });
  // the tall silver hood on its own stand behind
  const st = new THREE.Group(); st.position.set(0, 0, -.55); g.add(st);
  mesh3(st, new THREE.CylinderGeometry(.03, .06, 1.0, 16), LM.silver({ rep: [1, 6] }), [0, .5, 0]);
  mesh3(st, new THREE.CylinderGeometry(.14, .16, .05, 32), LM.silver({ rep: [2, 1] }), [0, .02, 0]);
  nagaFan3(st, 5, { pos: [0, 1.0, .06], s: .78, w: .15, mat: LM.silver({ tex: scaleTex(), rep: [1, 1], bump: 1.1 }), lean: .6, neck: false });
  S.lamps.push(standLamp3(g, [-1, .45, -2.5], { h: .6, k: .7, power: 2 }), standLamp3(g, [1, .45, -2.5], { h: .6, k: .7, power: 2 }));
  S.key = keyLight3(g, [1.2, 3.2, 2.6], [0, .4, 0], { k: 32, angle: .65 });
  S.at = { linga: [0, .5, 0] };
  S.set = (t) => { setLamps(S, t); env3(g, 'lamplit', { k: .9, rot: 1.4 }); };
  return S;
}
// ================= 11 · RAMESWARAM: no picture exists (photography barred): two lingas as silhouettes against lamp-light, gold glints only =================
function rames3() {
  const S = sanctum3({ hemi: .05, bg: '#020101', fogNear: 2, fogFar: 9 }), g = S.scene;
  room3(g, { w: 5, d: 5, h: 3, floor: LM.stone('#1A1714', { rough: .4, rep: 4 }), wall: LM.stone('#6A4C32', { rep: 3 }) });
  // the two, dressed in gold kavachams: dark shapes; the smaller (Vishwalingam) a little in front and to the left
  const dark = new THREE.MeshStandardMaterial({ color: '#0A0807', roughness: .5, metalness: .4, envMapIntensity: .6 });
  const kav = LM.gold({ rep: [3, 3], rough: .5, col: '#5A4018', env: .4 });
  const L1 = new THREE.Group(); L1.position.set(.3, 0, -.75); g.add(L1);
  mesh3(L1, lathe3([[0, 0], [.7, 0], [.72, .06], [.6, .2], [.6, .26], [0, .26]], 64), dark, [0, 0, 0]);
  mesh3(L1, lingaGeo(.28, .7, { dome: .85 }), kav, [0, .26, 0]);
  const L2 = new THREE.Group(); L2.position.set(-.42, 0, .05); g.add(L2);
  mesh3(L2, lathe3([[0, 0], [.42, 0], [.44, .05], [.36, .15], [.36, .2], [0, .2]], 64), dark, [0, 0, 0]);
  mesh3(L2, lingaGeo(.17, .45, { dome: .85 }), kav, [0, .2, 0]);
  // lamps behind them: the light comes from the back, so the two read as shapes with bright rims
  S.lamps.push(diya3(g, [.3, .1, -1.7], { k: 1.2, power: 6, range: 6 }), diya3(g, [-.42, .1, -.55], { k: 1, power: 4, range: 5 }));
  S.wash = keyLight3(g, [0, 2.9, -.2], [0, 1.0, -2.5], { k: 90, angle: .9, col: '#FFB060' }); S.wash.castShadow = false;
  S.arati = flame3(g, [0, .9, .6], 1.4, { power: 5, range: 5 });
  S.at = { l1: [.3, .7, -.75], l2: [-.42, .45, .05], linga: [0, .5, -.3] };
  S.set = (t, o = {}) => { setLamps(S, t); const a = o.arati ?? 0; S.arati.group.position.set(Math.sin(t * 1.3) * .9, .8 + Math.cos(t * 2.6) * .15, .55); S.arati.set(t, a); env3(g, 'lamplit', { k: .12, rot: 3 }); };
  return S;
}
// ================= 12 · GRISHNESHWAR: a short black linga on a wide stepped stone pitha laid in the wet floor, a low brass railing round its outline =================
function grish3() {
  const S = sanctum3({ hemi: .28 }), g = S.scene;
  room3(g, { w: 6, d: 6, h: 3, floor: LM.black({ rough: .2, col: '#2A221E', grain: 1, rep: 4, env: 1.3 }), wall: LM.stone('#3A2E28', { rep: 4 }) });
  for (const x of [-1.2, 1.2]) { block3(g, .7, 1, .15, LM.stone('#2E2420'), [x, .6, -2.9]); }
  const steps = [[1.0, .3, 1.75, .05], [.82, .24, 1.62, .05], [.64, .19, 1.5, .05]];
  const wet = LM.black({ rough: .16, col: '#191614', env: 1.5, bump: 1 });
  steps.forEach(([R, w, L, h], i) => slab3(g, keyhole(R, w, L, { tip: 0 }), i * .05, h, wet, { uvK: 2, bevel: .012 }));
  mesh3(g, lingaGeo(.15, .25, { dome: .7 }), LM.black({ rough: .22, env: 1.4 }), [0, .15, 0]);
  // the painted face (dressed): orange and white bands round it
  for (const [y, c] of [[.28, '#C8701A'], [.305, '#E8E2D6'], [.33, '#C8701A']]) mesh3(g, new THREE.TorusGeometry(.151, .004, 8, 48, Math.PI * .9), LM.matte(c, .8), [0, y, 0], { rot: [Math.PI / 2, 0, Math.PI * .05] });
  bel3(g, [0, .42, 0], 1.4, .3); bel3(g, [.04, .415, .03], 1.2, 2);
  flowers3(g, heapPts(.0, .45, .2, .2, 14, { h: .01 }), { r: .016, cols: ['#FFD21E', '#F6C31A'] });
  // the brass railing following the keyhole's outline, ball-topped posts
  const out = keyhole(1.18, .42, 2.0, { tip: 0 }).getSpacedPoints(64), br = LM.brass({ col: '#D2A850', rough: .3 });
  const rp = out.map(v => V3(v.x, .32, -v.y)); mesh3(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rp, true), 200, .012, 8, true), br);
  mesh3(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rp.map(v => V3(v.x, .14, v.z)), true), 200, .008, 8, true), br);
  out.forEach((v, i) => { if (i % 4) return; mesh3(g, new THREE.CylinderGeometry(.012, .012, .32, 8), br, [v.x, .16, -v.y]); mesh3(g, new THREE.SphereGeometry(.028, 12, 8), br, [v.x, .34, -v.y]); });
  S.lamps.push(diya3(g, [-1.4, 0, .6]), diya3(g, [1.4, 0, .6]), standLamp3(g, [-1.9, 0, -1.4], { h: .9 }));
  S.key = keyLight3(g, [1, 3.4, 2.6], [0, .2, 0], { k: 34, angle: .6 });
  S.at = { linga: [0, .3, 0] };
  S.set = (t) => { setLamps(S, t); env3(g, 'lamplit', { k: .6, rot: 2.2 }); };
  return S;
}
