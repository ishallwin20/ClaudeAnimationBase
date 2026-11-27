// som2.js: ad 121, 12 JYOTIRLINGAS Episode 2: Somnath II, the FAQs (JYOTIRLINGA_SERIES.md). "This arrow says: NO LAND
// from here to the SOUTH POLE. So we CHECKED." The ident; a recap (broken five times, rebuilt every time); three
// questions: (1) the Baan Stambh: what its line says, its age unrecorded, the line drawn due south on a globe: 7,800 km of
// ocean, then Kerguelen, then Antarctica; (2) the "gates of Somnath" of 1842: deodar, not sandalwood, not Gujarati, not
// Somnath's, still in Agra Fort; (3) Prabhashankar Sompura, the architect (the blueprint drawing itself), the old stones
// in the new walls, his grandson's Ram Mandir; then the 1951 letters (Munshi, Nehru, Rajendra Prasad); the ask (RIGHT or
// WRONG); next (Mallikarjuna); the series card. Facts used: STORYBOARD.md.
LOOK.bloom = .03; LOOK.grain = .07; LOOK.vignette = .78;
Object.assign(CAP, { font: 'Oswald', weight: 600, size: 60, maxW: 900, x: 540, gold: '#FFC65A', lit: '#FFF6E6', dim: .3 });
const CAPY = 1330;
VO.caps.forEach((k, i) => say(i ? k.a : -1, k.b, k.text, { at: i ? k.at : k.at.map(() => -1), y: k.y ?? CAPY }));
const img = (src) => Object.assign(new Image(), { src });
PICS.ashCover = img('assets/rk/ashwatthama_cover.jpg');
// public pictures (Wikimedia Commons): the "gates" in Agra Fort's arsenal (Illustrated London News, 1872; public domain);
// the Ram Mandir, Ayodhya, 22 Jan 2024 (Prime Minister's Office, GODL-India); Rajendra Prasad, a signed portrait of 1962
PICS.gates = img('assets/som2/gates_iln.jpg'); PICS.ram = img('assets/som2/rammandir.jpg'); PICS.prasad = img('assets/som2/prasad.jpg');

['night2', 'evening'].forEach(n => env3(new THREE.Scene(), n, { bg: true }));
const SW = somWorld3(), TM = mandir3(SW.scene);
const SMK = smoke3(SW.scene, 40, { at: [16, 0, 0], box: [60, 30], rise: 70, a: .7 });
const TPIL = pillar3(SW.scene, TM.at.top, { h: 900, r: 2.6, col: '#FFD27A' });
const I3 = india3();
const PIL = JL.map(s => pillar3(I3.scene, I3.at(s.lon, s.lat), { h: 80, r: 2.4, col: '#FFC860' }));
const G = globe3();
const siteTop = (s) => { const p = I3.at(s.lon, s.lat); p[1] += 1; return p; };

// ---------- the lens and the grade (as Episode 1) ----------
const GOLDG = { sh: '#24405A', hi: '#FFB070', split: .16, contrast: 1.1 };
const NIGHTG = { sh: '#140608', hi: '#FF7A30', split: .26, contrast: 1.16 };
const BLUEG = { sh: '#10284A', hi: '#FFC080', split: .22, contrast: 1.1 };
const SPACEG = { sh: '#08142A', hi: '#FFD8A0', split: .14, contrast: 1.06 };
const lens = (focus, g = GOLDG, o = {}) => ({ dof: o.dof === 0 ? undefined : { focus, aperture: o.ap ?? 1.1, max: 10, nearK: .6 }, bloom: { k: o.bloom ?? .06, thresh: 1.6, knee: .6, radius: 1 }, ca: .0012,
  grade: { contrast: g.contrast, sat: o.sat ?? 1.02, temp: 0, tint: 0, lift: 0, gamma: 1, gain: o.gain ?? 1, shadows: g.sh, highlights: g.hi, split: g.split } });
const reset = () => { TM.set(0, {}); SMK.set(0, { on: 0 }); TPIL.set(0, 0); PIL.forEach(p => p.set(0, 0)); I3.border.set(0); CAM3.far = 3000; CAM3.near = .3; };
const tCam = (o) => { CAM3.far = 3000; CAM3.near = .5; return cam3(o); };
const flashAt = (c, t, t0, a = .7, col = '#FFE2B0', d = 5) => { if (t >= t0) flash(c, a * Math.exp(-(t - t0) * d), col); };
const indiaCam = (k = 0, o = {}) => { CAM3.far = 12000; CAM3.near = 4; const c = I3.at(o.lon ?? 80, o.lat ?? 21); return cam3({ pos: [c[0], lerp(680, 640, k) * (o.zoom || 1), c[2] + lerp(330, 300, k) * (o.zoom || 1) + 95], at: [c[0], 0, c[2] + 95], fov: 44 }); };
const duskIndia = (o = {}) => I3.mood('space', { focus: 1, sun: 1.7, hemi: .3, exposure: .9, sunAt: [-.6, .45, .5], at: I3.at(80, 21), shadow: 320, ...o });
const TIP = SW.stambh.tip, STB = [-10, 1.2, SW.SEAZ + .6];
// the arrow's dashed line out over the sea (d 0..1 drawn)
const arrowLine = (c, t, d) => { if (d <= 0) return; const [x0, y0] = toScreen3([TIP[0], TIP[1], TIP[2] + .4]), [x1, y1] = toScreen3([TIP[0], TIP[1] - 3, TIP[2] + 3000]);
  c.save(); c.strokeStyle = 'rgba(255,214,130,.9)'; c.lineWidth = 4; c.setLineDash([18, 14]); c.lineDashOffset = -t * 60; c.shadowColor = 'rgba(255,190,90,.8)'; c.shadowBlur = 12;
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(lerp(x0, x1, d), lerp(y0, y1, d)); c.stroke(); c.restore(); };
const arrowCam = (k, x = 0) => tCam({ pos: [TIP[0] + lerp(1.5, 1.2, k) + x, TIP[1] + lerp(2.4, 1.9, k), TIP[2] - lerp(10, 8.2, k)], at: [TIP[0] - .35, TIP[1] - 1.6, TIP[2] + 5], fov: 44 });
const dim = (c, a) => { c.fillStyle = `rgba(0,0,0,${a})`; c.fillRect(0, 0, W, H); };
const blueBg = (c, t, u, d = .35, ex0 = .85) => { TM.set(t, { flag: .8 }); const ex = SW.mood('blue', { t, exposure: ex0 });
  const a = lerp(.25, -.1, u / 7), R0 = 120; render3(c, SW.scene, tCam({ pos: [14 + Math.cos(a) * R0, 5, Math.sin(a) * R0 + 10], at: [14, 22, 0], fov: 44 }), { exposure: ex, fx: lens(R0, BLUEG) }); dim(c, d); };

// ================= 1 · the hook: the arrow on the sea wall at sunset (the caption up at frame 0) =================
SHOTS.push({ a: 0, b: TL.CHK, draw(c, u, t) {
  reset(); TM.set(t, { flag: 1 }); const ex = SW.mood('golden', { t, exposure: .9 }); const k = easeIO(clamp(u / 4));
  render3(c, SW.scene, arrowCam(k), { exposure: ex, fx: lens(lerp(9.5, 7.8, k), GOLDG, { ap: 1.1 }) });
  arrowLine(c, t, .25 + .75 * easeOut(clamp(u / 3)));
} });
// ================= 2 · so we checked: the globe, Somnath on the Arabian Sea =================
const QA = (c, t) => cornerTag(c, t, TL.A1 + .1, TL.G1, 'QUESTION 1 · THE ARROW');
const pinG = (c, txt, lon, lat, t, at, o = {}) => { const p = G.ll(lon, lat, .1); if (!G.visible(p) || t < at) return; const [x, y, z] = toScreen3(p); if (z > 1) return;
  c.save(); c.globalAlpha = clamp(popK(t - at)) * (o.a ?? 1); c.fillStyle = o.col || '#FFE2A0'; c.shadowColor = o.col || '#FFE2A0'; c.shadowBlur = 16; c.beginPath(); c.arc(x, y, o.r ?? 8, 0, TAU); c.fill(); c.restore();
  text(c, txt, x + (o.dx ?? 0), y + (o.dy ?? -36), o.font || `700 ${o.size ?? 34}px Cinzel`, o.col || '#FFE2A0', { pop: t - at, alpha: o.a ?? 1, spacing: o.spacing ?? 3, glow: ['rgba(2,4,12,.9)', 16] }); };
SHOTS.push({ a: TL.CHK, b: TL.ID0, draw(c, u, t) {
  reset(); const k = easeOut(clamp(u / 1.1));
  render3(c, G.scene, G.cam(SOM_LON + 3, SOM_LAT - 6, lerp(420, 250, k), { tilt: 0, fov: 40 }), { exposure: G.mood({ side: .7 }), fx: lens(250, SPACEG, { dof: 0 }) });
  pinG(c, 'SOMNATH', SOM_LON, SOM_LAT, t, TL.CHK + .1, { size: 36 });
} });
// ================= 3 · the ident: a pillar of light on Gujarat's coast, PART II =================
SHOTS.push({ a: TL.ID0, b: TL.RC0 + .2, xf: .12, draw(c, u, t) {
  reset(); const ex = duskIndia(); I3.border.set(1, 2.4, .55);
  PIL.forEach((p, i) => p.set(t, i ? .18 : easeOut(seg(t, TL.ID0, TL.ID0 + .3))));
  render3(c, I3.scene, indiaCam(clamp(u / 1.4), { lon: 76, lat: 21, zoom: .8 }), { exposure: ex });
  flashAt(c, t, TL.ID0 + .04, .55, '#FFE2B0', 4);
  text(c, 'JYOTIRLINGA', 540, 1110, '700 44px "Space Mono"', '#FFF3DC', { pop: t - TL.ID0 - .05, spacing: 10, glow: ['rgba(6,6,14,.9)', 18] });
  text(c, '1 / 12', 540, 1205, '700 96px Cinzel', '#FFC65A', { pop: t - TL.ID0 - .12, spacing: 6, glow: ['rgba(255,160,60,.5)', 30] });
  siteLabel(c, JL[0], siteTop(JL[0]), t, TL.ID0 + .15, { big: 1.5, dx: 40, dy: 40 });
  sticker(c, t, TL.ID0 + .3, 'PART II', 760, 640, { size: 64, rot: .06 });
} });
// ================= 4 · the recap: broken at night, rebuilt at dawn =================
SHOTS.push({ a: TL.RC0, b: TL.Q3, xf: .2, draw(c, u, t) {
  reset(); const night = t < TL.REBUILT - .1;
  const br = night ? easeOut(seg(t, TL.RC0 + .3, TL.BROKEN + .5)) * .72 : .72 * (1 - easeIO(seg(t, TL.REBUILT - .1, TL.Q3 - .1)));
  TM.set(t, { brk: br, mode: night ? 'break' : 'build', dustCol: '#5A3A28', flag: night ? 0 : 1 });
  SMK.set(t, { on: night ? 1 : 0, col: '#2A1810' });
  const ex = night ? SW.mood('night', { t, fireAt: [40, 8, 30], fire: 1400, fog: .007 }) : SW.mood('golden', { t });
  const a = lerp(.7, .35, u / (TL.Q3 - TL.RC0)), R0 = 110;
  render3(c, SW.scene, tCam({ pos: [14 + Math.cos(a) * R0, 8, Math.sin(a) * R0], at: [8, 20, 0], fov: 46 }), { exposure: ex, fx: lens(R0, night ? NIGHTG : GOLDG) });
  flashAt(c, t, TL.BROKEN, .35, '#FF9A50', 5); flashAt(c, t, TL.REBUILT - .1, .6, '#FFE6B8', 4);
  jTag(c, t, TL.BROKEN - .05, TL.REBUILT - .1, 'BROKEN · 1026–1706', 540, 560, { align: 'center', size: 34, col: JCOL.red });
  jTag(c, t, TL.REBUILT - .05, TL.Q3, 'REBUILT · EVERY TIME', 540, 560, { align: 'center', size: 34, col: JCOL.gold });
} });
// ================= 5 · three questions nobody answers =================
SHOTS.push({ a: TL.Q3, b: TL.A1, xf: .2, draw(c, u, t) { reset(); blueBg(c, t, u, .5); threeQ(c, t, TL.THREE - .25); } });

// ================= 6 · QUESTION 1: the Baan Stambh and its line =================
SHOTS.push({ a: TL.A1, b: TL.A2, xf: .3, draw(c, u, t) {
  reset(); TM.set(t, { flag: 1 }); const ex = SW.mood('golden', { t });
  const a = lerp(-2.2, -1.75, easeIO(clamp(u / 8))), R0 = 11, pos = [STB[0] + Math.cos(a) * R0, 3.2, STB[2] + Math.sin(a) * R0];
  render3(c, SW.scene, tCam({ pos, at: [STB[0], 5.4, STB[2]], fov: 46 }), { exposure: ex, fx: lens(R0, GOLDG, { ap: .9 }) });
  if (t > TL.LINE - .2) { const p = t - TL.LINE + .1; c.save(); c.fillStyle = 'rgba(8,6,4,.55)'; c.fillRect(0, 560, W, 290 * clamp(p * 4)); c.restore();
    text(c, 'आसमुद्रान्त दक्षिण ध्रुव पर्यन्त', 540, 632, '58px "Tiro Devanagari Sanskrit"', '#FFC65A', { pop: p, glow: ['rgba(255,160,60,.45)', 20] });
    text(c, 'अबाधित ज्योतिर्मार्ग', 540, 712, '58px "Tiro Devanagari Sanskrit"', '#FFC65A', { pop: p - .15, glow: ['rgba(255,160,60,.45)', 20] });
    text(c, 'FROM THIS SEA TO THE SOUTH POLE · AN UNBROKEN PATH', 540, 800, '700 26px "Space Mono"', '#FFF3DC', { pop: p - .5, spacing: 2, maxW: 960 }); }
  else jTag(c, t, TL.A1 + .4, TL.LINE - .2, 'BAAN STAMBH · THE ARROW PILLAR', 540, 560, { align: 'center', size: 30 });
  QA(c, t);
} });
// ================= 7 · how old? no record tells us =================
SHOTS.push({ a: TL.A2, b: TL.A3, xf: .25, draw(c, u, t) {
  reset(); TM.set(t, { flag: 1 }); const ex = SW.mood('golden', { t, exposure: .9 }); const k = easeIO(clamp(u / 2.6));
  render3(c, SW.scene, tCam({ pos: [STB[0] - 3.4, lerp(1.6, 1.9, k), STB[2] - lerp(4.2, 3.8, k)], at: [STB[0] + .4, 6.6, STB[2] + 3], fov: 50 }), { exposure: ex, fx: lens(6, GOLDG, { ap: .8 }) });
  sticker(c, t, TL.NOREC - .05, 'AGE: UNRECORDED', 540, 640, { size: 66, rot: -.06 });
  QA(c, t);
} });
// ================= 8 · the line due south on the globe: Kerguelen, then Antarctica =================
const MER = []; for (let lat = SOM_LAT; lat >= -90; lat -= .25) MER.push([SOM_LON, lat]); MER.push([SOM_LON, -90]);
const ANT_LAT = -72.01, K_LAT = -49.056;
const merK = (lat) => (SOM_LAT - lat) / (SOM_LAT + 90);
const HEAD = [[TL.SOUTH, SOM_LAT], [TL.A4 + .5, -42], [TL.KERG - .1, -48.6], [TL.A5 + .2, -50.2], [TL.ANT, ANT_LAT], [TL.KM10 + 1.2, -90]];
const headLat = (t) => { if (t <= HEAD[0][0]) return SOM_LAT; for (let i = 1; i < HEAD.length; i++) if (t <= HEAD[i][0]) { const [ta, la] = HEAD[i - 1], [tb, lb] = HEAD[i]; return lerp(la, lb, i === 1 ? easeIn(seg(t, ta, tb)) : easeIO(seg(t, ta, tb))); } return -90; };
SHOTS.push({ a: TL.A3, b: TL.G1, xf: .3, draw(c, u, t) {
  reset(); const hl = headLat(t), out = easeIO(seg(t, TL.KM10 - .3, TL.KM10 + 2.2)), start = easeIO(seg(t, TL.A3, TL.SOUTH + .2));
  // follow the head: north of it, looking south; then pull out over the whole line
  const fl = Math.max(hl, -80), tgt = lerp(SOM_LAT - 2, fl, clamp((t - TL.SOUTH) / .6) * 1);
  const alt = lerp(lerp(150, 70, start), 760, out), tl = lerp(tgt, -34, out), tilt = lerp(16, 0, out);
  G.cam(SOM_LON, tl, alt, { tilt, south: 1, fov: 42 }); if (out > 0) { CAM3.rotateZ(Math.PI * out); CAM3.rotateX(-.03 * out); }
  render3(c, G.scene, CAM3, { exposure: G.mood({ side: .5 }), fx: lens(alt, SPACEG, { dof: 0 }) });
  // the line: gold over the sea, white over the ice to the pole; the stretch over Kerguelen red
  const kk = merK(hl), kAnt = merK(ANT_LAT);
  G.path(c, MER, { k: Math.min(kk, kAnt), w: 5 });
  if (kk > kAnt) G.path(c, MER.filter(p => p[1] <= ANT_LAT), { k: (kk - kAnt) / (1 - kAnt), w: 4, col: '#E8F2FF', glow: 0 });
  if (hl < K_LAT) G.path(c, MER.filter(p => p[1] <= K_LAT && p[1] >= -49.43), { k: 1, w: 8, col: '#FF4A30', glow: 0, head: 0 });
  pinG(c, 'SOMNATH', SOM_LON, SOM_LAT, t, TL.A3 + .1, { size: 32, dy: 40, dx: 110 * out });
  if (t > TL.KERG - .2) pinG(c, 'KERGUELEN', 69.6, -49.25, t, TL.KERG - .2, { size: 30, dx: -40, dy: -40, col: '#FF8A70', r: 0 });
  if (t > TL.ANT - .2) pinG(c, 'ANTARCTICA', SOM_LON, -75, t, TL.ANT - .2, { size: 34, dy: lerp(50, -10, out), dx: 170 * out, col: '#E8F2FF', r: 0 });
  if (t > TL.KM10 + .9) pinG(c, 'SOUTH POLE', SOM_LON, -90, t, TL.KM10 + .9, { size: 26, dy: 34, dx: -110, col: '#E8F2FF', font: '700 26px "Space Mono"' });
  // the distance run so far
  if (t > TL.SOUTH && !(t > TL.ACROSS && t < TL.A5 + .35)) { const km = Math.round(kmSouth(Math.max(hl, ANT_LAT)) / 10) * 10; jTag(c, t, TL.SOUTH, TL.KM10 + .2, `${km.toLocaleString('en-IN')} KM DUE SOUTH`, 540, 560, { align: 'center', size: 34 }); }
  jTag(c, t, TL.KM10 + .2, TL.G1, '10,330 KM · ONE ISLAND', 540, 560, { align: 'center', size: 36, col: JCOL.red });
  // the close-up: Kerguelen at 1:10m
  kergInset(c, t, TL.KERG - .05, TL.A5 + .35, easeIO(seg(t, TL.KERG + .2, TL.ACROSS + .4)), { red: seg(t, TL.ACROSS - .2, TL.ACROSS + .3), y: 905 });
  if (t > TL.ACROSS) jTag(c, t, TL.ACROSS, TL.A5 + .35, 'KERGUELEN · FRANCE · ~35 KM OF LAND', 540, 560, { align: 'center', size: 26, col: JCOL.red });
  QA(c, t);
} });

// ================= 9 · QUESTION 2: the gates of 1842, Ghazni to Agra =================
const QG = (c, t) => cornerTag(c, t, TL.G1 + .1, TL.SP0, 'QUESTION 2 · THE GATES');
const GHZ = { lon: 68.42, lat: 33.55 }, AGRA = { lon: 78.02, lat: 27.18 };
const arc3 = (c, A, B, k, col, w, a = 1) => { if (k <= 0) return; const p0 = I3.at(A.lon, A.lat), p1 = I3.at(B.lon, B.lat), L = Math.hypot(p1[0] - p0[0], p1[2] - p0[2]);
  c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.shadowColor = col; c.shadowBlur = 14; c.setLineDash([22, 14]); c.beginPath();
  for (let i = 0; i <= 60; i++) { const v = i / 60 * k, [x, y, z] = toScreen3([lerp(p0[0], p1[0], v), lerp(p0[1], p1[1], v) + Math.sin(Math.PI * v) * L * .18, lerp(p0[2], p1[2], v)]); if (z > 1) continue; i ? c.lineTo(x, y) : c.moveTo(x, y); }
  c.stroke(); c.restore(); };
const GATESCROP = [40, 60, 820, 900];
SHOTS.push({ a: TL.G1, b: TL.G2, xf: .3, draw(c, u, t) {
  reset(); const ex = duskIndia(); I3.border.set(1, 2.4, .45);
  render3(c, I3.scene, indiaCam(clamp(u / 8), { lon: 73.5, lat: 35.5, zoom: .7 }), { exposure: ex });
  pin3(c, 'GHAZNI', I3.at(GHZ.lon, GHZ.lat + .3), t, TL.G1 + .3, { size: 38, dy: -40, col: '#FFE2A0', spacing: 4 });
  pin3(c, 'AGRA', I3.at(AGRA.lon, AGRA.lat), t, TL.Y1842 + 1.2, { size: 38, dy: 46, col: '#FFE2A0', spacing: 4 });
  arc3(c, GHZ, AGRA, easeIO(seg(t, TL.Y1842 - .1, TL.Y1842 + 1.6)), '#F4C46A', 4);
  if (t > TL.Y1842 - .1) jTag(c, t, TL.Y1842 - .1, TL.GATES + .2, '1842 · THE BRITISH ARMY RETURNS FROM AFGHANISTAN', 540, 560, { align: 'center', size: 24 });
  const pk = seg(t, TL.GATES - .2, TL.GATES + .3); if (pk > 0) dim(c, .55 * pk);
  photoCard(c, PICS.gates, GATESCROP, 540, 860, 560, 604, t, TL.GATES - .1, 1e9, { credit: 'AGRA FORT · ILLUSTRATED LONDON NEWS, 1872' });
  if (t > TL.GATES + .3) jTag(c, t, TL.GATES + .3, TL.G2 + .3, '"THE GATES OF SOMNATH"', 540, 560, { align: 'center', size: 34 });
  QG(c, t);
} });
// ================= 10–11 · checked in India: not Somnath's; still in Agra Fort =================
const gatesBg = (c, t, u) => { reset(); const ex = duskIndia(); I3.border.set(1, 2.4, .35);
  render3(c, I3.scene, indiaCam(1, { lon: 73.5 + u * .05, lat: 35.5, zoom: .7 }), { exposure: ex }); dim(c, .6); };
SHOTS.push({ a: TL.G2, b: TL.G3, draw(c, u, t) {
  gatesBg(c, t, u);
  photoCard(c, PICS.gates, GATESCROP, 540, 860, 560, 604, t, TL.G1, 1e9, { credit: 'AGRA FORT · ILLUSTRATED LONDON NEWS, 1872' });
  sticker(c, t, TL.DEODAR - .05, 'DEODAR, NOT SANDALWOOD', 540, 980, { size: 50, rot: -.05, col: '#3A2A1C' });
  sticker(c, t, TL.NOTGUJ - .05, 'NOT GUJARATI WORK', 540, 1090, { size: 50, rot: .04, col: '#3A2A1C' });
  sticker(c, t, TL.NOTSOM - .05, "NOT SOMNATH'S", 540, 760, { size: 92, rot: -.12 });
  QG(c, t);
} });
SHOTS.push({ a: TL.G3, b: TL.SP0, xf: .2, draw(c, u, t) {
  gatesBg(c, t, u + 7);
  photoCard(c, PICS.gates, GATESCROP, 540, 860, 560, 604, t, TL.G1, 1e9, { credit: 'AGRA FORT · ILLUSTRATED LONDON NEWS, 1872' });
  jTag(c, t, TL.G3 + .1, TL.STILL - .1, 'NO OLD SOURCE MENTIONS ANY GATES', 540, 560, { align: 'center', size: 30, col: JCOL.red });
  jTag(c, t, TL.STILL - .05, TL.SP0 + .3, 'STILL IN AGRA FORT · THE ARSENAL STOREROOM', 540, 560, { align: 'center', size: 26 });
  QG(c, t);
} });

// ================= 12 · QUESTION 3: who built today's temple? The stones rise; Prabhashankar Sompura's blueprint =================
const QB = (c, t) => cornerTag(c, t, TL.SP0 + .1, TL.GV1, 'QUESTION 3 · THE BUILDER');
SHOTS.push({ a: TL.SP0, b: TL.SP2, xf: .3, draw(c, u, t) {
  reset(); const bpA = easeIO(seg(t, TL.PRABHA - .5, TL.PRABHA + .1));
  if (bpA < 1) { TM.set(t, { brk: .7 * (1 - easeIO(seg(t, TL.SP0, TL.PRABHA - .2))), mode: 'build', flag: 1 }); const ex = SW.mood('golden', { t });
    const a = lerp(.55, .3, u / 3), R0 = 100; render3(c, SW.scene, tCam({ pos: [14 + Math.cos(a) * R0, 10, Math.sin(a) * R0], at: [6, 22, 0], fov: 46 }), { exposure: ex, fx: lens(R0) }); }
  if (bpA > 0) blueprint(c, t, TL.PRABHA, easeIO(seg(t, TL.PRABHA - .3, TL.SP2 + .2)), { x: 220, y: 1250, s: .64, a: bpA });
  goldName(c, t, TL.PRABHA - .05, TL.ROOTS - .05, 'PRABHASHANKAR SOMPURA', "ARCHITECT OF TODAY'S SOMNATH · PADMA SHRI", 556, { size: 62 });
  if (t > TL.ROOTS - .05) { jTag(c, t, TL.ROOTS - .05, TL.SP2 + .3, 'THE SOMPURA MASONS', 540, 560, { align: 'center', size: 32 }); jTag(c, t, TL.ROOTS + .25, TL.SP2 + .3, 'ROOTS: PRABHAS PATAN · SOMNATH', 540, 630, { align: 'center', size: 26, col: JCOL.teal }); }
  QB(c, t);
} });
const OLDPTS = [[360, 1010], [610, 940], [470, 830]];
// ================= 13 · the old carved stones in the new walls =================
SHOTS.push({ a: TL.SP2, b: TL.SP3, xf: .3, draw(c, u, t) {
  reset(); TM.set(t, { flag: 1 }); const ex = SW.mood('golden', { t }); const k = easeIO(clamp(u / 3.4));
  render3(c, SW.scene, tCam({ pos: [lerp(-34, -32, k), 4, lerp(82, 79, k)], at: [-2, 7, 0], fov: 38 }), { exposure: ex, fx: lens(86, GOLDG, { ap: .7 }) });
  OLDPTS.forEach(([x, y], i) => { const t0 = TL.OLD + .2 + i * .35; if (t < t0) return; const g = easeOut(seg(t, t0, t0 + .3));
    c.save(); c.globalAlpha = g; c.lineWidth = 9; c.strokeStyle = 'rgba(20,10,0,.6)'; c.strokeRect(x - 64, y - 40, 128, 80); c.lineWidth = 4; c.strokeStyle = '#FFF0C0'; c.shadowColor = '#FFB040'; c.shadowBlur = 20; c.strokeRect(x - 64, y - 40, 128, 80); c.restore();
    jTag(c, t, t0 + .15, TL.SP3 + .3, 'OLD', x, y - 66, { align: 'center', size: 20, col: JCOL.gold }); });
  jTag(c, t, TL.OLD + .2, TL.SP3 + .3, 'OLD STONES, SET IN THE NEW WALLS', 540, 560, { align: 'center', size: 30 });
  QB(c, t);
} });
// ================= 14 · his grandson: the Ram Mandir =================
SHOTS.push({ a: TL.SP3, b: TL.GV1, xf: .3, draw(c, u, t) {
  reset(); blueprint(c, t, TL.SP3, 1, { x: 220, y: 1250, s: .64, a: .5 });
  photoCard(c, PICS.ram, [0, 0, 922, 549], 540, 770, 900, 536, t, TL.RAM - .25, 1e9, { credit: 'RAM MANDIR, AYODHYA · 22 JAN 2024 · PMO, GODL-INDIA', filter: 'contrast(1.04) saturate(.9)' });
  goldName(c, t, TL.SP3 + .1, TL.GV1 + .2, 'CHANDRAKANT SOMPURA', 'HIS GRANDSON · PADMA SHRI 2025', 1130, { size: 62 });
  QB(c, t);
} });

// ================= 15–18 · the fight in Delhi, 1951: the letters =================
const HIST = (c, t) => cornerTag(c, t, TL.GV1 + .1, TL.ASK, 'HISTORY · 1951', JCOL.teal);
const SRC = 'Selected Works of J. Nehru, 2nd series, vol. 16 pt 1';
SHOTS.push({ a: TL.GV1, b: TL.GV2, xf: .3, draw(c, u, t) {
  reset(); blueBg(c, t, u, .45);
  jTag(c, t, TL.MUNSHI - .1, TL.NEHRU0, 'K. M. MUNSHI · MINISTER · HEAD OF THE SOMNATH TRUST', 540, 900, { align: 'center', size: 24 });
  letterCard(c, t, TL.NEHRU0 - .1, TL.GV2 + .25, { date: 'NEHRU, IN PARLIAMENT', head: ['ON THE SOMNATH TEMPLE'], body: ['"Government has nothing', 'to do with it."'], src: SRC, typeDur: 1.2 }, { y: 880 });
  HIST(c, t);
} });
SHOTS.push({ a: TL.GV2, b: TL.GV3, draw(c, u, t) {
  reset(); blueBg(c, t, u + 6, .45);
  letterCard(c, t, TL.GV2, TL.GV3 + .25, { date: '2 MARCH 1951', head: ['FROM: THE PRIME MINISTER', 'TO:   THE PRESIDENT'], body: ['"I confess that I do not like', 'the idea of your associating', 'yourself with a spectacular', 'opening of the Somnath Temple."'], src: SRC + ', p. 270', typeDur: 2.2 }, { y: 880 });
  HIST(c, t);
} });
SHOTS.push({ a: TL.GV3, b: TL.GV4, draw(c, u, t) {
  reset(); blueBg(c, t, u + 10, .45);
  letterCard(c, t, TL.GV3, TL.LETGO + .1, { date: '10 MARCH 1951', head: ['FROM: THE PRESIDENT', 'TO:   THE PRIME MINISTER'], body: ['"...built entirely with', 'private subscriptions..."'], src: SRC + ' (as quoted)', typeDur: 1.4 }, { y: 880, rot: .02 });
  letterCard(c, t, TL.LETGO - .05, TL.GV4 + .25, { date: '13 MARCH 1951', head: ['FROM: THE PRIME MINISTER', 'TO:   THE PRESIDENT'], body: ['"I would not like to press', 'my point any further."'], src: SRC, typeDur: .9 }, { y: 900, rot: -.03 });
  HIST(c, t);
} });
// ================= 19 · 11 May 1951, at Somnath: Rajendra Prasad =================
SHOTS.push({ a: TL.GV4, b: TL.ASK, xf: .3, draw(c, u, t) {
  reset(); TM.set(t, { flag: 1 }); const ex = SW.mood('blue', { t, exposure: .8 }); TPIL.set(t, .5 + .5 * easeOut(seg(t, TL.FAITH, TL.FAITH + 1)));
  const a = lerp(.1, -.08, u / 7), R0 = 130; render3(c, SW.scene, tCam({ pos: [14 + Math.cos(a) * R0, 4, Math.sin(a) * R0], at: [10, 30, 0], fov: 46 }), { exposure: ex, fx: lens(R0, BLUEG) });
  dim(c, .3);
  photoCard(c, PICS.prasad, [180, 120, 450, 470], 540, 800, 400, 518, t, TL.GV4 + .05, 1e9, { credit: 'SIGNED PORTRAIT · 1962' });
  goldName(c, t, TL.GV4 + .3, TL.ASK + .2, 'RAJENDRA PRASAD', 'AT SOMNATH · 11 MAY 1951', 1160, { size: 64 });
  HIST(c, t);
} });

// ================= 20 · the ask: RIGHT or WRONG, the arrow at blue hour =================
SHOTS.push({ a: TL.ASK, b: TL.NX0 + .3, xf: .3, draw(c, u, t) {
  reset(); TM.set(t, { flag: 1 }); const ex = SW.mood('blue', { t, exposure: 1.05 }); const k = easeIO(clamp(u / 4));
  render3(c, SW.scene, tCam({ pos: [TIP[0] + lerp(2.5, 1.6, k), TIP[1] + lerp(2.6, 2, k), TIP[2] - lerp(11, 9, k)], at: [TIP[0] - .35, TIP[1] - 1.6, TIP[2] + 5], fov: 46 }), { exposure: ex, fx: lens(lerp(10.5, 8.8, k), BLUEG, { ap: 1.1 }) });
  arrowLine(c, t, 1);
  askPills(c, t, TL.RIGHT - .05, TL.WRONG - .05);
} });
// ================= 21 · next: Jyotirlinga 2, Mallikarjuna =================
SHOTS.push({ a: TL.NX0, b: TL.CARD, xf: .3, draw(c, u, t) {
  reset(); const ex = duskIndia(); I3.border.set(1, 2.4, .5);
  PIL.forEach((p, i) => p.set(t, i === 1 ? easeOut(seg(t, TL.NX0 + .3, TL.NX0 + .7)) : i === 0 ? .4 : .15));
  render3(c, I3.scene, indiaCam(clamp(u / 3.5), { lon: 77.5, lat: 17.5, zoom: .75 }), { exposure: ex });
  flashAt(c, t, TL.NX0 + .35, .4, '#FFE2B0', 4);
  siteLabel(c, JL[1], siteTop(JL[1]), t, TL.NX0 + .5, { big: 1.4, dx: 40, dy: 40 });
  jTag(c, t, TL.NX0 + .1, TL.CARD, 'NEXT · JYOTIRLINGA 2 / 12', 540, 560, { align: 'center', size: 32 });
} });
// ================= 22 · the card =================
SHOTS.push({ a: TL.CARD, b: PROJECT.duration + 1, xf: .3, draw(c, u, t) { seriesCard(c, u, t, { next: 'EPISODE 3 · MALLIKARJUNA · NEXT' }); } });
