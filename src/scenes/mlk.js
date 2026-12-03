// mlk.js: ad 125, 12 JYOTIRLINGAS Episode 3: Mallikarjuna (Srisailam). "CHHATRAPATI SHIVAJI tried to cut off his OWN
// HEAD… in THIS temple." March 1677 (Jadunath Sarkar, Shivaji and His Times, from Sabhasad): ten days of prayer, "no
// purer spot to die in", the sword at his own neck, his ministers stop him. Why this hill: Kartikeya leaves Kailash for
// Krauncha; Shiva and Parvati follow and stay as light, Mallikarjuna; Shiva visits on the new moon, Parvati on the full
// (Shiva Purana, Kotirudra 15). A Jyotirlinga and a Shakti Peetha (Bhramaramba); the walls, 183 m, carved. The light:
// Krishnadevaraya (mandapas, gilded brass, Telugu, grants, water) and Shivaji (a ghat, a monastery, a rest-house; the
// Shivaji Gopuram, its partial collapse in October 2012 and rebuilding). Ask: KRISHNADEVARAYA or SHIVAJI? Next: the
// Jyotirlinga that faces south (Mahakal). Facts used: STORYBOARD.md.
LOOK.bloom = .03; LOOK.grain = .07; LOOK.vignette = .78;
Object.assign(CAP, { font: 'Oswald', weight: 600, size: 60, maxW: 900, x: 540, gold: '#FFC65A', lit: '#FFF6E6', dim: .3 });
const CAPY = 1330;
VO.caps.forEach((k, i) => say(i ? k.a : -1, k.b, k.text, { at: i ? k.at : k.at.map(() => -1), y: k.y ?? CAPY }));
const img = (src) => Object.assign(new Image(), { src });
PICS.ashCover = img('assets/rk/ashwatthama_cover.jpg');
// public-domain pictures (Wikimedia Commons): Shivaji, c. 1680s (British Museum); Krishnadevaraya's bronze at Tirumala,
// installed 1518 (photo: Tirupati Devasthanam Epigraphical Report, 1930)
PICS.shivaji = img('assets/mlk/shivaji.jpg'); PICS.kdr = img('assets/mlk/kdr.jpg');

['night2', 'evening', 'dawn', 'lamplit'].forEach(n => env3(new THREE.Scene(), n, { bg: true }));
const SW = srWorld3(), HL = hall3(), TMP = SW.temple, GOPN = TMP.gop.north;
const I3 = india3();
const PIL = JL.map(s => pillar3(I3.scene, I3.at(s.lon, s.lat), { h: 80, r: 2.4, col: '#FFC860' }));
const P_SRI = pillar3(I3.scene, I3.at(JL[1].lon, JL[1].lat), { h: 160, r: 3.4, col: '#FFD890' });
const KAIL = { lon: 81.3119, lat: 31.0675 }, SRI = { lon: JL[1].lon, lat: JL[1].lat }, RAIGAD = { lon: 73.44, lat: 18.234 }, HYD = { lon: 78.4867, lat: 17.385 }, KURNOOL = { lon: 78.04, lat: 15.83 };
const KDR_SITES = [['TIRUMALA', 79.347, 13.683, 'TIRU'], ['CHIDAMBARAM', 79.693, 11.399, 'CHID'], ['HAMPI', 76.46, 15.335, 'TELUGU']];

// torches climbing to the temple through the forest (Shivaji, "lightly attended")
const TORCH = [0, 1, 2, 3, 4, 5, 6].map(i => { const g = glow3(SW.scene, [0, 0, 0], 2.2, '#FFB050', 0); const L = new THREE.PointLight('#FF9A40', 0, 40, 2); SW.scene.add(L); return { g, L, i }; });

// ---------- the lens and the grade ----------
const G_GOLD = { sh: '#24405A', hi: '#FFB070', split: .16, contrast: 1.16 };
const G_DAWN = { sh: '#283C5C', hi: '#FFD0A0', split: .12, contrast: 1.13 };
const G_NIGHT = { sh: '#0A1230', hi: '#FFB070', split: .22, contrast: 1.14 };
const G_BLUE = { sh: '#10284A', hi: '#FFC080', split: .22, contrast: 1.1 };
const G_HALL = { sh: '#141A30', hi: '#FFC080', split: .14, contrast: 1.14 };
const lens = (focus, g = G_GOLD, o = {}) => ({ dof: o.dof === 0 ? undefined : { focus, aperture: o.ap ?? 1.1, max: 12, nearK: .6 }, bloom: { k: o.bloom ?? .06, thresh: 1.6, knee: .6, radius: 1 }, ca: .0012,
  grade: { contrast: g.contrast, sat: o.sat ?? 1.02, temp: 0, tint: 0, lift: 0, gamma: 1, gain: o.gain ?? 1, shadows: g.sh, highlights: g.hi, split: g.split } });
const cam = (o) => { CAM3.near = o.near ?? .5; CAM3.far = o.far ?? 60000; return cam3(o); };
const LP3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
// a crane between two far-apart points: the distance eases on a log scale (fast near, slow far)
const crane = (A, B, k) => { const d0 = Math.hypot(...A.map((v, i) => v - B[i])); const kk = 1 - Math.log(1 + (1 - k) * 30) / Math.log(31); return LP3(A, B, kk); };
const reset = () => {
  TMP.visible = true; SW.town.im.visible = true; TMP.gild(1e4); SW.pillar.set(0, 0); SW.orbs.forEach(o => { o.material.opacity = 0; o.visible = false; });
  GOPN.collapse(0, 0); TORCH.forEach(T => { T.g.material.opacity = 0; T.L.intensity = 0; }); HL.sword.visible = false;
  PIL.forEach(p => p.set(0, 0)); P_SRI.set(0, 0); I3.border.set(0); CAM3.far = 60000; CAM3.near = .5;
};
const past = (on = true) => { SW.town.im.visible = !on; };   // 1677 and the legend: no modern town
const legend = () => { TMP.visible = false; SW.town.im.visible = false; };
const indiaCam = (k = 0, o = {}) => { CAM3.far = 12000; CAM3.near = 4; const c = I3.at(o.lon ?? 80, o.lat ?? 21); return cam3({ pos: [c[0], lerp(680, 640, k) * (o.zoom || 1), c[2] + lerp(330, 300, k) * (o.zoom || 1) + 95], at: [c[0], 0, c[2] + 95], fov: 44 }); };
const duskIndia = (o = {}) => I3.mood('space', { focus: 1, sun: 1.7, hemi: .3, exposure: .9, sunAt: [-.6, .45, .5], at: I3.at(80, 21), shadow: 320, ...o });
const arc3 = (c, A, B, k, col, w, a = 1, o = {}) => { if (k <= 0) return; const p0 = I3.at(A.lon, A.lat), p1 = I3.at(B.lon, B.lat), L = Math.hypot(p1[0] - p0[0], p1[2] - p0[2]);
  c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.shadowColor = col; c.shadowBlur = 14; if (o.dash !== false) c.setLineDash([22, 14]); c.beginPath();
  for (let i = 0; i <= 60; i++) { const v = i / 60 * k, [x, y, z] = toScreen3([lerp(p0[0], p1[0], v), lerp(p0[1], p1[1], v) + Math.sin(Math.PI * v) * L * (o.lift ?? .18), lerp(p0[2], p1[2], v)]); if (z > 1) continue; i ? c.lineTo(x, y) : c.moveTo(x, y); }
  c.stroke(); c.restore(); };
const arcPt = (A, B, v, lift = .18) => { const p0 = I3.at(A.lon, A.lat), p1 = I3.at(B.lon, B.lat), L = Math.hypot(p1[0] - p0[0], p1[2] - p0[2]); return [lerp(p0[0], p1[0], v), lerp(p0[1], p1[1], v) + Math.sin(Math.PI * v) * L * lift + 2, lerp(p0[2], p1[2], v)]; };
const capBand = (c, a = .42) => band(c, 1210, 1460, a);
const HIST = (c, t, a, b, txt = 'HISTORY · 1677') => cornerTag(c, t, a, b, txt, JCOL.teal);
const SRC1677 = 'Jadunath Sarkar, Shivaji and His Times (from Sabhasad’s chronicle)';
// the hall, with the shadow drawn for this frame
const hall = (c, t, st, pose, o = {}) => { reset(); const fl = HL.set(t, o); drawShadow({ t, fl, x: 640, s: .86, ...st }); render3(c, HL.scene, cam({ near: .03, far: 100, fov: 44, ...pose }), { exposure: o.ex ?? 1, fx: lens(o.focus ?? 10, G_HALL, { sat: .9, ap: o.ap ?? 1 }) }); };
const HALLP = (k) => ({ pos: [lerp(10.5, 8.0, k), lerp(1.7, 2.2, k), lerp(2.4, 2.3, k)], at: [0, lerp(3.0, 3.25, k), lerp(2.4, 2.2, k)] });

// ================= 1 · the hook: the king's shadow, the sword rising to his throat (frame 0 finished) =================
SHOTS.push({ a: 0, b: TL.THIS, draw(c, u, t) {
  const k = lerp(.74, .97, easeOut(clamp(t / TL.HEAD)));
  hall(c, t, { k, tr: .5 + .5 * clamp(t / TL.HEAD) }, HALLP(.35 + .35 * clamp(t / TL.THIS)));
} });
// ================= 2 · …in THIS temple: smash cut, the gilded vimana, the crane out over the gorge =================
const REV_A = [14, 15, 20], REV_B = [640, 330, -720];
SHOTS.push({ a: TL.THIS, b: TL.ROUTE + 1.15, draw(c, u, t) {
  reset(); const k = easeOut(clamp(u / 2.3)), ex = SW.mood('golden', { t, rot: .9, shadow: 180 });
  const pos = crane(REV_A, REV_B, k), at = LP3([-10, 13, 0], [0, 4, 0], easeIO(clamp(u / 1.6)));
  render3(c, SW.scene, cam({ pos, at, fov: lerp(40, 36, k) }), { exposure: ex, fx: lens(Math.hypot(...pos.map((v, i) => v - at[i])), G_GOLD, { ap: .8 }) });
  flashAt(c, t, TL.THIS, .85, '#FFE8C0', 4.5);
  capBand(c);
  pin2(c, 'SRISAILAM', [0, 40, 0], t, TL.THISW + .35, TL.ROUTE + 1.1, { dy: -230, sub: 'Andhra Pradesh', font: '700 64px Cinzel' });
} });
// ================= 3 · March 1677: the route from Raigad (map) =================
SHOTS.push({ a: TL.ROUTE + 1.15, b: TL.FEW - .1, xf: .25, draw(c, u, t) {
  reset(); const ex = duskIndia(); I3.border.set(1, 2.4, .5); P_SRI.set(t, .7);
  render3(c, I3.scene, indiaCam(clamp(u / 5), { lon: 76.4, lat: 24.4, zoom: .5 }), { exposure: ex });
  const a0 = TL.ROUTE + 1.2;
  arc3(c, RAIGAD, HYD, R_(t, a0, a0 + 1.4), '#FFB070', 5); arc3(c, HYD, KURNOOL, R_(t, a0 + 1.3, a0 + 2.2), '#FFB070', 5, 1, { lift: .1 }); arc3(c, KURNOOL, SRI, R_(t, a0 + 2.1, a0 + 3), '#FFB070', 5, 1, { lift: .1 });
  pin3(c, 'RAIGAD', I3.at(RAIGAD.lon, RAIGAD.lat), t, a0, { size: 32, dy: 46, col: '#FFE2A0', spacing: 3 });
  pin3(c, 'HYDERABAD', I3.at(HYD.lon, HYD.lat), t, a0 + 1.3, { size: 30, dy: -40, col: '#FFE2A0', spacing: 3 });
  pin3(c, 'SRISAILAM', I3.at(SRI.lon, SRI.lat), t, a0 + 2.9, { size: 40, dy: 56, col: GOLD, spacing: 4 });
  jTag(c, t, a0 - .9, TL.FEW, 'MARCH 1677', 540, 560, { align: 'center', size: 44, col: JCOL.teal });
  jTag(c, t, TL.CROWN, TL.FEW, 'CROWNED CHHATRAPATI · JUNE 1674', 540, 660, { align: 'center', size: 26 });
} });
// ================= 4 · with only a few men: torches through the forest at night; ten days =================
const TORCH_P = (i, v) => { const r = lerp(560, 140, v) + i * 9, a = .62 + .18 * Math.sin(r / 90) + i * .004; const x = Math.cos(a) * r, z = Math.sin(a) * r; return [x, SW.h(x, z) + 1.7, z]; };
SHOTS.push({ a: TL.FEW - .1, b: TL.PURER, xf: .3, draw(c, u, t) {
  reset(); past(); const ex = SW.mood('blue', { t, rot: 2.2, lights: 0, lamps: 1, shadow: 160, bgK: .38, sun: .7, hemi: .22 });
  TORCH.forEach(T => { const v = clamp((u + 1) / 9) - T.i * .02, p = TORCH_P(T.i, v); T.g.position.set(...p); T.g.material.opacity = .95; T.g.scale.setScalar(5 + .6 * Math.sin(t * 13 + T.i)); T.L.position.set(p[0], p[1] + .5, p[2]); T.L.intensity = 900 * (.85 + .15 * Math.sin(t * 17 + T.i * 2)); });
  const tp = TORCH_P(3, clamp((u + 1) / 9));
  render3(c, SW.scene, cam({ pos: [tp[0] + 150, tp[1] + 95, tp[2] + 110], at: [lerp(tp[0], 0, .45), 0, lerp(tp[2], 0, .45)], fov: 40 }), { exposure: ex * .9, fx: lens(200, G_NIGHT, { bloom: .12 }) });
  dayCount(c, t, TL.TEN - .1, TL.PRAY + .3, 540, 760);
  HIST(c, t, TL.FEW, TL.PURER);
} });
// ================= 5 · no purer place on earth to die: down the hall to the goddess's door =================
SHOTS.push({ a: TL.PURER, b: TL.SWORD, xf: .35, draw(c, u, t) {
  const k = easeIO(clamp(u / 3.8));
  hall(c, t, { k: 0 }, { pos: [lerp(17, 11.5, k), lerp(1.6, 1.8, k), lerp(-.6, -1.8, k)], at: [0, 2.3, lerp(-1.2, -2.6, k)], fov: 40 }, { focus: lerp(17, 11.5, k), door: 1.15 });
  HIST(c, t, TL.PURER, TL.SWORD);
} });
// ================= 6 · before the goddess, he raised his sword to his own neck =================
SHOTS.push({ a: TL.SWORD, b: TL.STOP, xf: .25, draw(c, u, t) {
  const k = easeIO(seg(t, TL.RAISED - .25, TL.NECK + .1)), push = easeIO(clamp(u / (TL.STOP - TL.SWORD)));
  hall(c, t, { k, tr: .2 + .8 * seg(t, TL.NECK - .4, TL.STOP) }, { pos: [lerp(12.5, 7.8, push), lerp(1.9, 2.6, push), lerp(.6, 2.2, push)], at: [0, lerp(3.1, 3.55, push), lerp(.8, 2.1, push)] }, { focus: lerp(12.5, 7.8, push) });
  source2(c, t, TL.SWORD + .3, TL.STOP, SRC1677, 1560);
} });
// ================= 7 · his ministers stopped him: the hands, the sword falls, his head bowed =================
SHOTS.push({ a: TL.STOP, b: TL.SWF, draw(c, u, t) {
  const g = easeOut(seg(t, TL.STOP, TL.STOP + .28)), p = seg(t, TL.STOP + .3, TL.SWF);
  hall(c, t, { k: 1, tr: 1 - g, grab: g, pull: p * .6 }, { pos: [9.6 + u * .3, 2.3, 2.6], at: [0, 3.5, 2.6] }, { focus: 9.8 });
  flashAt(c, t, TL.STOP, .25, '#FFE0B0', 8);
} });
const SWD = (t) => { const v = t - TL.SWF, fall = clamp(v / .38), land = v - .38;
  const y = land < 0 ? lerp(.62, .05, fall * fall) : .05 + Math.abs(Math.sin(land * 9)) * Math.exp(-land * 7) * .1;
  return { pos: [4.55 + clamp(v / .9) * .12, y, 2.95 + clamp(v / .9) * .05], rot: [land < 0 ? lerp(-.5, 0, fall) : 0, -.58 + clamp(v / 1.2) * .08, land < 0 ? lerp(.55, 0, fall) : Math.sin(land * 14) * Math.exp(-land * 7) * .08] }; };
SHOTS.push({ a: TL.SWF, b: TL.BOW, draw(c, u, t) {
  reset(); const fl = HL.set(t, { fill: .5 }); drawShadow({ t, fl, x: 640, s: .86, k: 1, grab: 1, pull: 1, gone: true });
  HL.sword.visible = true; const s = SWD(t); HL.sword.position.set(...s.pos); HL.sword.rotation.set(...s.rot);
  HL.lamp.position.set(3.0, 0, 1.4); HL.lampL.position.set(3.0, 1.75, 1.4); HL.scene.environmentIntensity = 1.1;   // the lamp brought near for this close (its flames a blur behind the blade), then put back
  render3(c, HL.scene, cam({ pos: [4.3, .62, 3.72], at: [4.62, .1, 2.97], fov: 40, near: .02, far: 100 }), { exposure: .95, fx: lens(.95, G_HALL, { ap: 4, sat: .9 }) });
  HL.lamp.position.set(...HL.LP); HL.lampL.position.set(HL.LP[0], 1.75, HL.LP[2]); HL.scene.environmentIntensity = .12;
} });
SHOTS.push({ a: TL.BOW, b: TL.WHY, xf: .2, draw(c, u, t) {
  const k = easeOut(clamp(u / 2.4));
  hall(c, t, { k: 0, grab: 1, pull: 1, gone: true, bow: easeIO(clamp(u / 1.2)) }, { pos: [lerp(9.2, 11.5, k), 1.9, 2.4], at: [0, 3.3, 2.4] }, { focus: 10 });
} });
// ================= 8 · what makes this hill so holy? (blue hour, an orbit) =================
SHOTS.push({ a: TL.WHY, b: TL.ANS, xf: .3, draw(c, u, t) {
  reset(); const ex = SW.mood('blue', { t, rot: .9, lights: .9, lamps: 1, shadow: 160 });
  const a = lerp(-.25, -.62, clamp(u / 3.6)), R0 = 330;
  render3(c, SW.scene, cam({ pos: [Math.cos(a) * R0, 150, Math.sin(a) * R0], at: [0, 10, 0], fov: 40 }), { exposure: ex * 1.05, fx: lens(R0, G_BLUE) });
} });
// ================= 9 · the answer is a goddess: Bhramaramba (dawn; a push to her raised shrine) =================
const BHP = () => TMP.at.bh;
const roseGlow = (c, p, k, r = 260) => { if (k <= 0) return; const [x, y, z] = toScreen3(p); if (z > 1) return; glow(c, x, y, r, '#FF8AA8', .5 * k, 'screen'); glow(c, x, y, r * .4, '#FFE0E8', .35 * k, 'screen'); };
SHOTS.push({ a: TL.ANS, b: TL.BOTH, xf: .3, draw(c, u, t) {
  reset(); const ex = SW.mood('dawn', { t, rot: 0, shadow: 120, center: [-40, 0, 0] });
  const k = easeIO(clamp(u / 3.6)), b = BHP();
  render3(c, SW.scene, cam({ pos: [lerp(-10, -38, k), lerp(80, 36, k), lerp(120, 52, k)], at: [b[0], b[1] - 6, b[2]], fov: 40 }), { exposure: ex, fx: lens(lerp(140, 60, k), G_DAWN) });
  roseGlow(c, b, R_(t, TL.BHRAM - .3, TL.BHRAM + .4) * (.7 + .3 * Math.sin(t * 3)));
  capBand(c);
  pin2(c, 'BHRAMARAMBA', b, t, TL.BHRAM - .05, TL.BOTH + .2, { dy: -200, font: '700 62px Cinzel', col: '#FFB0C4', sub: 'the goddess of Srisailam' });
} });
// ================= 10 · a Jyotirlinga AND a Shakti Peetha, inside the same walls =================
const WALLPTS = (() => { const { X0, X1, Z0, Z1 } = TMP.at, P = []; const add = (x, z) => P.push([x, 10, z]);
  for (let i = 0; i <= 40; i++) add(lerp(X0, X1, i / 40), Z0); for (let i = 0; i <= 34; i++) add(X1, lerp(Z0, Z1, i / 34)); for (let i = 0; i <= 40; i++) add(lerp(X1, X0, i / 40), Z1); for (let i = 0; i <= 34; i++) add(X0, lerp(Z1, Z0, i / 34)); return P; })();
const ring2 = (c, pts, k, a, col = '255,200,110') => { if (k <= 0 || a <= 0) return; const n = Math.floor(pts.length * clamp(k)); if (n < 2) return; c.save(); c.lineCap = c.lineJoin = 'round';
  for (const [w, al] of [[18, .12], [8, .3], [3.5, 1]]) { c.strokeStyle = `rgba(${col},${al * a})`; c.lineWidth = w; c.beginPath(); let on = false; for (let i = 0; i < n; i++) { const [x, y, z] = toScreen3(pts[i]); if (z > 1) { on = false; continue; } if (!on) { c.moveTo(x, y); on = true; } else c.lineTo(x, y); } c.stroke(); } c.restore(); };
SHOTS.push({ a: TL.BOTH, b: TL.SATI, xf: .3, draw(c, u, t) {
  reset(); const ex = SW.mood('dawn', { t, rot: 0, shadow: 160 });
  const k = easeIO(clamp(u / 4.5));
  render3(c, SW.scene, cam({ pos: [lerp(120, 70, k), lerp(110, 250, k), lerp(170, 230, k)], at: [-20, 0, lerp(10, 0, k)], fov: 44 }), { exposure: ex, fx: lens(300, G_DAWN) });
  roseGlow(c, BHP(), R_(t, TL.SHAKTI - .2, TL.SHAKTI + .4), 200);
  ring2(c, WALLPTS, R_(t, TL.SAMEW - .4, TL.SAMEW + .9), 1 - seg(t, TL.SATI - .3, TL.SATI));
  capBand(c);
  pin2(c, 'MALLIKARJUNA', TMP.at.vim, t, TL.JYOTI - .1, TL.SATI, { dy: -260, dx: 150, sub: 'JYOTIRLINGA', subDy: 50 });
  pin2(c, 'BHRAMARAMBA', BHP(), t, TL.SHAKTI - .1, TL.SATI, { dy: 210, dx: -60, sub: 'SHAKTI PEETHA', subDy: 50, col: '#FFB0C4' });
  jTag(c, t, TL.SAMEW - .2, TL.SATI, 'INSIDE THE SAME WALLS', 540, 1180, { align: 'center', size: 32, col: '#E8B030' });
} });
// ================= 11 · when Shiva carried Sati's body across the earth, her neck fell here =================
SHOTS.push({ a: TL.SATI, b: TL.ECHO, xf: .3, draw(c, u, t) {
  reset(); const ex = SW.mood('night', { t, lights: .5, lamps: 1, bgK: .5 });
  render3(c, SW.scene, cam({ pos: [-380 - u * 6, 90, 330], at: [-40, 70, -60], fov: 46 }), { exposure: ex * 1.15, fx: lens(420, G_NIGHT) });
  // the sky burns red behind the dance of grief
  const sk = R_(t, TL.SATI, TL.SATI + .8);
  c.save(); c.globalCompositeOperation = 'screen'; glow(c, 560, 560, 900, '#A0200C', .55 * sk); glow(c, 560, 620, 420, '#FF6A2A', .3 * sk); c.restore();
  // Shiva carrying Sati, huge in the sky, stamping
  const fig = R_(t, TL.SATI + .1, TL.SATI + .9) * (1 - seg(t, TL.NECKF + .4, TL.ECHO + .2) * .6);
  if (fig > 0) { c.save(); c.globalAlpha = fig; c.translate(560, 880); c.scale(.72, .72); rudra(c, { t: t - TL.SATI, col: '#0C0608', beat: 1.3 }); c.restore(); }
  // a gold light falls from her to the hill, onto the goddess's shrine
  const [bx, by, bz] = toScreen3(BHP()), fk = R_(t, TL.NECKF - .75, TL.NECKF - .05);
  if (fk > 0 && fk < 1 && bz < 1) { const x = lerp(600, bx, fk), y = lerp(430, by, fk * fk); orb2(c, [[x, y], [lerp(600, bx, fk - .05), lerp(430, by, (fk - .05) ** 2)], [lerp(600, bx, fk - .1), lerp(430, by, Math.max(0, fk - .1) ** 2)]], '#FFD27A', 1, 26); }
  if (t > TL.NECKF - .05) { roseGlow(c, BHP(), 1 - seg(t, TL.NECKF + 1.5, TL.ECHO), 300); flashAt(c, t, TL.NECKF - .05, .6, '#FFD8A0', 4); }
  capBand(c, .5);
  pin2(c, "SATI'S NECK", BHP(), t, TL.NECKF, TL.ECHO + .3, { dy: -150, dx: 250, font: '700 54px Cinzel', col: '#FFD27A', sub: 'fell here, the tradition says' });
  cornerTag(c, t, TL.SATI, TL.ECHO, 'SHAKTI PEETHA TRADITION', JCOL.gold);
} });
// ================= 12 · the same hill where a king would put a sword to his own neck (the shadow again) =================
SHOTS.push({ a: TL.ECHO, b: TL.WALLS, xf: .2, draw(c, u, t) {
  const push = easeIO(clamp(u / 4));
  hall(c, t, { k: 1, tr: .3 }, { pos: [lerp(10, 8.2, push), lerp(1.8, 2.3, push), 2.4], at: [0, lerp(3.1, 3.3, push), 2.3] }, { focus: lerp(10, 8.2, push) });
  c.save(); c.globalCompositeOperation = 'color'; c.fillStyle = `rgba(120,20,10,${.35 * R_(t, TL.ECHO, TL.ECHO + .6)})`; c.fillRect(0, 0, W, H); c.restore();
  flashAt(c, t, TL.ECHONECK - .05, .3, '#FF7A50', 6);
} });
// ================= 13 · its walls run 183 metres, carved with elephants, hunters and yogis =================
SHOTS.push({ a: TL.WALLS, b: TL.CARVED - .1, xf: .25, draw(c, u, t) {
  reset(); const ex = SW.mood('dawn', { t, rot: 0, shadow: 160 });
  const k = easeIO(clamp(u / 2.4));
  render3(c, SW.scene, cam({ pos: [lerp(60, 30, k), lerp(60, 300, k), lerp(170, 300, k)], at: [0, 0, lerp(40, 10, k)], fov: 44 }), { exposure: ex, fx: lens(320, G_DAWN) });
  capBand(c);
  measure2(c, [TMP.at.X0, 10, TMP.at.Z0 - 4], [TMP.at.X1, 10, TMP.at.Z0 - 4], '183 m', t, TL.M183 - .25, TL.CARVED, { dy: -60 });
  measure2(c, [TMP.at.X1 + 4, 10, TMP.at.Z0], [TMP.at.X1 + 4, 10, TMP.at.Z1], '152 m', t, TL.M183 + .4, TL.CARVED, { dx: 100, dy: 0 });
} });
SHOTS.push({ a: TL.CARVED - .1, b: TL.KDR, xf: .25, draw(c, u, t) {
  reset(); const ex = SW.mood('dawn', { t, rot: 0, shadow: 40, center: [40, 0, TMP.at.Z1] });
  const x = lerp(60, 26, clamp(u / 4));
  render3(c, SW.scene, cam({ pos: [x, 2.4, TMP.at.Z1 + 8.5], at: [x - 7, 4.2, TMP.at.Z1], fov: 40 }), { exposure: ex, fx: lens(10, G_DAWN, { ap: 1.4 }) });
  capBand(c);
  jTag(c, t, TL.ELEPH - .1, TL.KDR, 'ELEPHANTS · HUNTERS · YOGIS', 540, 600, { align: 'center', size: 30 });
  jTag(c, t, TL.CARVED, TL.KDR, '8.5 M HIGH', 540, 690, { align: 'center', size: 26, col: JCOL.teal });
} });
// ---------- the rebuilders' glory: rays and gold dust over a dimmed frame ----------
function glory(c, t, u, o = {}) {
  dim(c, o.dim ?? .5); const hx = o.x ?? 540, hy = o.y ?? 760;
  glow(c, hx, hy, 820, '#8A5212', .5, 'screen'); glow(c, hx, hy, 340, '#F4B048', .18, 'screen');
  c.save(); c.globalCompositeOperation = 'screen'; c.translate(hx, hy); c.rotate(u * .04);
  for (let i = 0; i < 20; i++) { c.rotate(TAU / 20); const g = c.createLinearGradient(0, 0, 0, -1100); g.addColorStop(0, 'rgba(255,190,90,.13)'); g.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-14, 0); c.lineTo(-70, -1100); c.lineTo(70, -1100); c.lineTo(14, 0); c.fill(); }
  c.restore();
  motes(c, { n: 70, seed: o.seed ?? 5, box: [-50, 300, W + 50, 1700], r: 3, col: '#F4C46A', a: .6, vx: 5, vy: -24, t });
}
// a gold stamp: a word slammed in with a ring (A CONQUEROR, A POET)
function stamp2(c, t, t0, t1, txt, y, o = {}) {
  if (t < t0 || t > t1) return; const k = popK(t - t0), a = 1 - seg(t, t1 - .2, t1);
  c.save(); c.globalAlpha = a; c.translate(540, y); const s = 1.4 - .4 * easeOut(clamp((t - t0) / .25)); c.scale(s, s);
  text(c, txt, 0, 0, `400 ${o.size ?? 110}px Anton`, o.col || '#FFC65A', { spacing: 6, glow: ['rgba(255,150,60,.55)', 34] }); c.restore();
  void k;
}
// ================= 14 · and then came KRISHNADEVARAYA, emperor of the mightiest empire in India =================
SHOTS.push({ a: TL.KDR, b: TL.KDR2, xf: .3, draw(c, u, t) {
  reset(); const ex = SW.mood('golden', { t, rot: .9, shadow: 160 });
  render3(c, SW.scene, cam({ pos: [300 - u * 8, 120, 240], at: [0, 10, 0], fov: 40 }), { exposure: ex, fx: lens(380, G_GOLD) });
  glory(c, t, u, { y: 720 });
  photoCard(c, PICS.kdr, [330, 60, 260, 330], 540, 690, 410 * (1 + .03 * u / 6), 520 * (1 + .03 * u / 6), t, TL.KDRN - .25, 1e9, { credit: 'HIS BRONZE AT TIRUMALA · 1518', filter: 'grayscale(1) sepia(.55) contrast(1.1) brightness(1.05)' });
  goldName(c, t, TL.KDRN - .05, TL.KDR2 + .2, 'KRISHNADEVARAYA', 'EMPEROR OF VIJAYANAGARA · 1509–1529', 1040, { size: 80 });
  flashAt(c, t, TL.KDRN - .25, .5, '#FFE8B0', 4);
  HIST(c, t, TL.KDR, TL.SHV, 'HISTORY · VIJAYANAGARA');
} });
// ================= 15 · a conqueror, and a poet himself; eight great poets at his court =================
SHOTS.push({ a: TL.KDR2, b: TL.KDR3, xf: .25, draw(c, u, t) {
  reset(); const ex = SW.mood('golden', { t, rot: .9, shadow: 160 });
  render3(c, SW.scene, cam({ pos: [250 - u * 6, 140, 280], at: [0, 10, 0], fov: 40 }), { exposure: ex, fx: lens(380, G_GOLD) });
  glory(c, t, u + 6, { y: 600, dim: .6 });
  photoCard(c, PICS.kdr, [330, 60, 260, 330], 540, 640, 300, 381, t, TL.KDR2 - 1, 1e9, { filter: 'grayscale(1) sepia(.55) contrast(1.1) brightness(1.05)' });
  stamp2(c, t, TL.CONQ - .05, TL.POET - .1, 'A CONQUEROR', 1000);
  stamp2(c, t, TL.POET - .1, TL.EIGHT - .1, 'A POET', 1000);
  jTag(c, t, TL.POET, TL.EIGHT - .1, 'AMUKTAMALYADA · HIS TELUGU POEM', 540, 1110, { align: 'center', size: 26 });
  // the eight poets of his court: eight lamps lighting in an arc
  if (t > TL.EIGHT - .15) { for (let i = 0; i < 8; i++) { const t0 = TL.EIGHT - .1 + i * .12, k = clamp((t - t0) * 4); if (k <= 0) continue; const a = Math.PI * (1.08 + i / 7 * .84), x = 540 + Math.cos(a) * 330, y = 1000 - Math.sin(a) * -130 + 40;
      glow(c, x, y, 70, '#FFC860', .7 * k, 'screen'); c.save(); c.globalAlpha = k; c.fillStyle = '#FFF2D0'; c.beginPath(); c.ellipse(x, y - 6, 7, 14, 0, 0, TAU); c.fill(); c.restore(); }
    jTag(c, t, TL.EIGHT + .3, TL.KDR3, 'THE ASHTADIGGAJAS · 8 POETS', 540, 1110, { align: 'center', size: 28 }); }
  HIST(c, t, TL.KDR, TL.SHV, 'HISTORY · VIJAYANAGARA');
} });
// ================= 16 · here, he came as a devotee: rows of mandapas, the shrine in gilded brass =================
SHOTS.push({ a: TL.KDR3, b: TL.GILDED - .55, xf: .3, draw(c, u, t) {
  reset(); TMP.gild(-10); const ex = SW.mood('golden', { t, rot: .9, shadow: 170 });
  const a = lerp(.75, .45, clamp(u / 6)), R0 = 230;
  render3(c, SW.scene, cam({ pos: [Math.cos(a) * R0, 95, Math.sin(a) * R0], at: [0, 6, 0], fov: 42 }), { exposure: ex, fx: lens(R0, G_GOLD) });
  capBand(c);
  if (t > TL.MANDAPAS - .2) [[62, 6, -58], [62, 6, 58], [-12, 6, 60]].forEach((p, i) => { const [x, y, z] = toScreen3(p); if (z > 1) return; const k = clamp((t - TL.MANDAPAS + .2 - i * .15) * 4); glow(c, x, y, 90, '#FFC860', .6 * k, 'screen'); });
  jTag(c, t, TL.MANDAPAS - .1, TL.GILDED, 'ROWS OF MANDAPAS', 540, 600, { align: 'center', size: 32 });
  HIST(c, t, TL.KDR, TL.SHV, 'HISTORY · VIJAYANAGARA');
} });
SHOTS.push({ a: TL.GILDED - .55, b: TL.KDR4, xf: .2, draw(c, u, t) {
  reset(); const g = R_(t, TL.GILDED - .4, TL.GILDED + 1.1); TMP.gild(g >= 1 ? 1e4 : lerp(-1, 22.5, g));
  const ex = SW.mood('golden', { t, rot: .55 + u * .08, shadow: 30, center: [-10, 10, 0] });
  const a = lerp(.95, .6, clamp(u / 2.5));
  render3(c, SW.scene, cam({ pos: [-10 + Math.cos(a) * 34, 8, Math.sin(a) * 34], at: [-10, 14, 0], fov: 42 }), { exposure: ex * 1.05, fx: lens(34, G_GOLD, { bloom: .1 }) });
  // sparks where the gold climbs
  if (g > 0 && g < 1) { const [x, y] = toScreen3([-10, lerp(-1, 22.5, g), 0]); const r = lcg(Math.floor(t * 30)); c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 24; i++) { const sx = x + (r() - .5) * 420, sy = y + (r() - .5) * 30; glow(c, sx, sy, 10 + r() * 16, '#FFD890', .8); } c.restore(); }
  capBand(c);
  jTag(c, t, TL.GILDED, TL.KDR4, 'GILDED BRASS · WALLS AND ROOF', 540, 600, { align: 'center', size: 30 });
  source2(c, t, TL.GILDED + .3, TL.KDR4, 'Kurnool District Manual, via J. Sarkar · Wikipedia: Krishnadevaraya', 1560);
  HIST(c, t, TL.KDR, TL.SHV, 'HISTORY · VIJAYANAGARA');
} });
// ================= 17 · from Tirumala to Chidambaram, his gifts reached the temples of the South =================
SHOTS.push({ a: TL.KDR4, b: TL.SHV, xf: .3, draw(c, u, t) {
  reset(); const ex = duskIndia({ exposure: .9 }); I3.border.set(1, 2.4, .5); P_SRI.set(t, .6);
  render3(c, I3.scene, indiaCam(clamp(u / 5), { lon: 78.2, lat: 21.6, zoom: .44 }), { exposure: ex * 1.2 });
  const SITES = [['TIRUMALA', 79.347, 13.683, TL.TIRU], ['CHIDAMBARAM', 79.693, 11.399, TL.CHID], ['HAMPI', 76.46, 15.335, TL.CHID + .4], ['TIRUVANNAMALAI', 79.067, 12.231, TL.CHID + .6], ['AHOBILAM', 78.73, 15.13, TL.CHID + .8]];
  SITES.forEach(([n, lon, lat, t0], i) => { const p = I3.at(lon, lat); if (t < t0 - .1) return; const [x, y, z] = toScreen3(p); if (z > 1) return; const k = clamp((t - t0 + .1) * 4);
    glow(c, x, y, 60, '#FFC860', .7 * k, 'screen'); c.fillStyle = GOLD; c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fill();
    pin3(c, n, p, t, t0 - .1, { size: i < 2 ? 34 : 24, dy: [-40, 44, -36, 40, 36][i], col: i < 2 ? GOLD : CREAM, spacing: 2 }); });
  pin3(c, 'SRISAILAM', I3.at(SRI.lon, SRI.lat), t, TL.KDR4, { size: 30, dy: -40, col: CREAM, spacing: 2 });
  HIST(c, t, TL.KDR, TL.SHV, 'HISTORY · VIJAYANAGARA');
} });
// ================= 18 · and Shivaji? the king who built Hindavi Swarajya =================
SHOTS.push({ a: TL.SHV, b: TL.SHV2, xf: .3, draw(c, u, t) {
  reset(); past(); const ex = SW.mood('night', { t, lights: 0, lamps: 1, shadow: 160 });
  render3(c, SW.scene, cam({ pos: [320 - u * 6, 110, -220], at: [0, 12, 0], fov: 40 }), { exposure: ex * 1.1, fx: lens(380, G_NIGHT) });
  glory(c, t, u, { y: 720, seed: 9 });
  photoCard(c, PICS.shivaji, [250, 150, 470, 600], 540, 690, 410 * (1 + .03 * u / 6), 522 * (1 + .03 * u / 6), t, TL.SHVW - .2, 1e9, { credit: 'PORTRAIT · c. 1680s · BRITISH MUSEUM', filter: 'contrast(1.05) saturate(.92) brightness(1.02)' });
  flashAt(c, t, TL.SHVW - .2, .5, '#FFE8B0', 4);
  goldName(c, t, TL.SHVW, TL.SHV2 + .2, 'CHHATRAPATI SHIVAJI', 'FOUNDER OF HINDAVI SWARAJYA', 1040, { size: 74 });
  HIST(c, t, TL.SHV, TL.GOPL);
} });
// ================= 19 · a ghat, a monastery, a rest-house =================
SHOTS.push({ a: TL.SHV2, b: TL.LAKH, xf: .2, draw(c, u, t) {
  reset(); past(); const ex = SW.mood('dawn', { t, rot: 0, shadow: 160 });
  const k = clamp(u / 6);
  render3(c, SW.scene, cam({ pos: [lerp(1500, 1300, k), lerp(330, 300, k), lerp(-900, -760, k)], at: [0, -30, 0], fov: 40 }), { exposure: ex, fx: lens(1500, G_DAWN, { ap: .6 }) });
  glory(c, t, u + 3, { y: 600, dim: .45, seed: 4 });
  photoCard(c, PICS.shivaji, [250, 150, 470, 600], 540, 640, 300, 382, t, TL.SHV2 - 1, 1e9, { filter: 'contrast(1.05) saturate(.92) brightness(1.02)' });
  stamp2(c, t, TL.GHAT - .05, TL.MONAST - .1, 'A GHAT', 1000);
  stamp2(c, t, TL.MONAST - .1, TL.REST - .1, 'A MONASTERY', 1000);
  stamp2(c, t, TL.REST - .1, TL.LAKH, 'A REST-HOUSE', 1000);
  jTag(c, t, TL.GHAT, TL.MONAST - .1, 'ON THE KRISHNA, BELOW THE TEMPLE', 540, 1110, { align: 'center', size: 26 });
  jTag(c, t, TL.REST, TL.LAKH, 'FOR THE PILGRIMS WHO CAME AFTER HIM', 540, 1110, { align: 'center', size: 26 });
  source2(c, t, TL.GHAT, TL.GOPL, SRC1677, 1560);
  HIST(c, t, TL.SHV, TL.GOPL);
} });
// ================= 20 · and he fed one lakh Brahmins (a counter) =================
SHOTS.push({ a: TL.LAKH, b: TL.GOPL, xf: .2, draw(c, u, t) {
  reset(); past(); const ex = SW.mood('blue', { t, rot: .9, lights: 0, lamps: 1, shadow: 160 });
  const a = lerp(.2, .05, clamp(u / 3)), R0 = 300;
  render3(c, SW.scene, cam({ pos: [Math.cos(a) * R0, 120, Math.sin(a) * R0], at: [0, 14, 0], fov: 42 }), { exposure: ex, fx: lens(R0, G_BLUE) });
  glory(c, t, u, { y: 800, dim: .55, seed: 12 });
  const n = Math.round(100000 * easeOut(R_(t, TL.LAKHW - .5, TL.LAKHW + .5))), s = n.toLocaleString('en-IN');
  text(c, s, 540, 790, '400 190px Anton', '#FFC65A', { spacing: 4, glow: ['rgba(255,150,60,.6)', 40] });
  if (t > TL.LAKHW + .45) flashAt(c, t, TL.LAKHW + .5, .4, '#FFE8B0', 4);
  text(c, 'BRAHMINS FED', 540, 940, '700 44px "Space Mono"', '#FFF3DC', { alpha: R_(t, TL.LAKHW, TL.LAKHW + .4), spacing: 8, glow: ['rgba(0,0,0,.9)', 16] });
  source2(c, t, TL.LAKH, TL.GOPL, SRC1677, 1560);
  HIST(c, t, TL.SHV, TL.GOPL);
} });
// ================= 21 · the Shivaji Gopuram: October 2012, it partly collapsed; it rose again =================
SHOTS.push({ a: TL.GOPL, b: TL.ASK, xf: .3, draw(c, u, t) {
  reset(); const ex = SW.mood('dawn', { t, rot: 0, shadow: 70, center: [0, 0, TMP.at.Z0] });
  const fall = R_(t, TL.COLL - .35, TL.COLL + .9), rise = R_(t, TL.ROSE - .15, TL.ROSE + .9);
  if (rise > 0) GOPN.collapse(t, 1 - rise, { from: 3, mode: 'rise', dust: .5 }); else GOPN.collapse(t, fall, { from: 3, dust: 1 });
  const k = easeIO(clamp(u / 3)), [sx, sy] = shakeAt(t, TL.COLL - .1, 1.6);
  render3(c, SW.scene, cam({ pos: [lerp(46, 30, k) + sx, lerp(11, 9, k) + sy, TMP.at.Z0 - lerp(100, 80, k)], at: [0, lerp(27, 25, k), TMP.at.Z0], fov: 44 }), { exposure: ex * (1 - .12 * fall * (1 - rise)), fx: lens(lerp(105, 85, k), G_DAWN) });
  capBand(c);
  pin2(c, 'SHIVAJI GOPURAM', TMP.at.north, t, TL.GOP - .3, TL.Y2012, { dy: -150 });
  jTag(c, t, TL.Y2012 - .05, TL.ROSE - .2, 'OCTOBER 2012 · PARTLY COLLAPSED', 540, 600, { align: 'center', size: 30, col: JCOL.red });
  if (t > TL.ROSE) { sticker(c, t, TL.ROSE + .15, 'REBUILT', 540, 560, { col: '#B07A1E', size: 72 }); flashAt(c, t, TL.ROSE + .1, .5, '#FFE8B0', 3); }
  source2(c, t, TL.Y2012, TL.ASK, 'Deccan Chronicle, 4 Oct 2012', 1560);
} });
// ================= 22 · the ask: did you know these two kings served Srisailam? =================
function yesNo(c, t, t0, y = 1150) {
  [['YES', t0, 330], ['NO', t0 + .2, 750]].forEach(([s, a, x]) => { const k = popK(t - a); if (k <= .01) return;
    c.save(); c.translate(x, y); c.scale(k, k); c.globalAlpha = clamp(k); c.fillStyle = '#F15A24'; c.shadowColor = 'rgba(241,90,36,.7)'; c.shadowBlur = 30; c.beginPath(); c.roundRect(-150, -56, 300, 112, 56); c.fill(); c.restore();
    text(c, s, x, y + 4, '400 66px Anton', '#FFFFFF', { pop: t - a, spacing: 4 }); });
}
SHOTS.push({ a: TL.ASK, b: TL.NX0 + .3, xf: .3, draw(c, u, t) {
  reset(); const ex = SW.mood('blue', { t, rot: .9, lights: .9, lamps: 1 });
  const a = lerp(.3, .1, clamp(u / 5)), R0 = 380;
  render3(c, SW.scene, cam({ pos: [Math.cos(a) * R0, 140, Math.sin(a) * R0], at: [0, 14, 0], fov: 42 }), { exposure: ex, fx: lens(R0, G_BLUE) }); dim(c, .5);
  kingsCard(c, t, TL.ASK - .05, { y: 790 });
  sticker(c, t, TL.TWO - .1, 'DID YOU KNOW?', 540, 500, { size: 64, col: '#C8281E' });
  yesNo(c, t, TL.COMMENTS - .2, 1150);
} });
// ================= 23 · next: the Jyotirlinga that faces south (Mahakal) =================
SHOTS.push({ a: TL.NX0, b: TL.CARD, xf: .3, draw(c, u, t) {
  reset(); const ex = duskIndia(); I3.border.set(1, 2.4, .5);
  PIL.forEach((p, i) => p.set(t, i === 2 ? easeOut(seg(t, TL.NX0 + .3, TL.NX0 + .7)) : i === 1 ? .45 : i === 0 ? .3 : .12));
  render3(c, I3.scene, indiaCam(clamp(u / 3.5), { lon: 77, lat: 28.5, zoom: .66 }), { exposure: ex });
  flashAt(c, t, TL.NX0 + .35, .4, '#FFE2B0', 4);
  siteLabel(c, JL[2], (() => { const p = I3.at(JL[2].lon, JL[2].lat); p[1] += 1; return p; })(), t, TL.NX0 + .5, { big: 1.4, dx: 40, dy: 40 });
  jTag(c, t, TL.NX0 + .1, TL.CARD, 'NEXT · JYOTIRLINGA 3 / 12', 540, 560, { align: 'center', size: 32 });
  if (t > TL.SOUTH - .1) { const [x, y] = toScreen3(I3.at(JL[2].lon, JL[2].lat)), k = R_(t, TL.SOUTH - .1, TL.SOUTH + .4); c.save(); c.strokeStyle = '#FFD27A'; c.fillStyle = '#FFD27A'; c.lineWidth = 7; c.shadowColor = '#FFB040'; c.shadowBlur = 18;
    c.beginPath(); c.moveTo(x, y + 20); c.lineTo(x, y + 20 + 150 * k); c.stroke(); c.beginPath(); c.moveTo(x - 20, y + 10 + 150 * k); c.lineTo(x, y + 44 + 150 * k); c.lineTo(x + 20, y + 10 + 150 * k); c.fill(); c.restore();
    text(c, 'S', x + 46, y + 150 * k, '700 44px "Space Mono"', '#FFE2A0', { alpha: k, glow: ['rgba(0,0,0,.9)', 14] }); }
} });
// ================= 24 · the card =================
SHOTS.push({ a: TL.CARD, b: PROJECT.duration + 1, xf: .3, draw(c, u, t) { seriesCard(c, u, t, { next: 'EPISODE 4 · MAHAKAL · NEXT' }); } });
