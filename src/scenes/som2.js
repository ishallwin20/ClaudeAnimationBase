// som2.js: ad 121, 12 JYOTIRLINGAS Episode 2: Somnath II (re-cut 28 Nov, second pass: owner, "the whole video has become
// political"). The 8-second hook as before: "Raiders broke this temple FIVE TIMES. But its biggest fight… was in DELHI.
// India's PRIME MINISTER did not want the PRESIDENT at its opening." Then a promise ("That fight, and its twist… at the
// END. First… this ARROW."): the Baan Stambh, its line, the line drawn due south on a globe (7,800 km of ocean, Kerguelen,
// Antarctica: 10,330 km, one island). Then back to Delhi, short: Munshi, Nehru's no, the letters, "And he went"; the
// twist: both Congress; 1990, Advani's rath yatra from Somnath for Ayodhya; the Sompuras: Somnath, then the Ram Mandir.
// No 2017 or 2026 politics. The ask (NEHRU or PRASAD?); next (Mallikarjuna); the series card. Facts used: STORYBOARD.md.
LOOK.bloom = .03; LOOK.grain = .07; LOOK.vignette = .78;
Object.assign(CAP, { font: 'Oswald', weight: 600, size: 60, maxW: 900, x: 540, gold: '#FFC65A', lit: '#FFF6E6', dim: .3 });
const CAPY = 1330;
VO.caps.forEach((k, i) => say(i ? k.a : -1, k.b, k.text, { at: i ? k.at : k.at.map(() => -1), y: k.y ?? CAPY }));
const img = (src) => Object.assign(new Image(), { src });
PICS.ashCover = img('assets/rk/ashwatthama_cover.jpg');
// public pictures (Wikimedia Commons): the Ram Mandir, Ayodhya, 22 Jan 2024 (Prime Minister's Office, GODL-India); Rajendra Prasad, a signed portrait of 1962
PICS.ram = img('assets/som2/rammandir.jpg'); PICS.prasad = img('assets/som2/prasad.jpg');
PICS.nehru = img('assets/som2/nehru.jpg'); // Jawaharlal Nehru, c. 1950s (Prime Minister's Office, GODL-India)

['night2', 'evening'].forEach(n => env3(new THREE.Scene(), n, { bg: true }));
const SW = somWorld3(), TM = mandir3(SW.scene);
const SMK = smoke3(SW.scene, 40, { at: [16, 0, 0], box: [60, 30], rise: 70, a: .7 });
const TPIL = pillar3(SW.scene, TM.at.top, { h: 900, r: 2.6, col: '#FFD27A' });
const I3 = india3();
const G = globe3();
const PIL = JL.map(s => pillar3(I3.scene, I3.at(s.lon, s.lat), { h: 80, r: 2.4, col: '#FFC860' }));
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

const arc3 = (c, A, B, k, col, w, a = 1) => { if (k <= 0) return; const p0 = I3.at(A.lon, A.lat), p1 = I3.at(B.lon, B.lat), L = Math.hypot(p1[0] - p0[0], p1[2] - p0[2]);
  c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.shadowColor = col; c.shadowBlur = 14; c.setLineDash([22, 14]); c.beginPath();
  for (let i = 0; i <= 60; i++) { const v = i / 60 * k, [x, y, z] = toScreen3([lerp(p0[0], p1[0], v), lerp(p0[1], p1[1], v) + Math.sin(Math.PI * v) * L * .18, lerp(p0[2], p1[2], v)]); if (z > 1) continue; i ? c.lineTo(x, y) : c.moveTo(x, y); }
  c.stroke(); c.restore(); };
const SOMP = { lon: JL[0].lon, lat: JL[0].lat }, DELHI = { lon: 77.21, lat: 28.61 }, AYODHYA = { lon: 82.19, lat: 26.80 };
const nightBreak = (c, t, br, cam) => { TM.set(t, { brk: br, mode: 'break', dustCol: '#5A3A28', flag: 0 }); SMK.set(t, { on: 1, col: '#2A1810' });
  const ex = SW.mood('night', { t, fireAt: [40, 8, 30], fire: 800, fog: .007 }); render3(c, SW.scene, cam, { exposure: ex * .85, fx: lens(84, NIGHTG) }); };
const goldOrbit = (c, t, u, o = {}) => { const ex = SW.mood('golden', { t, exposure: o.ex ?? 1 }); const a = lerp(o.a0 ?? .55, o.a1 ?? .3, clamp(u / (o.d ?? 8))), R0 = o.R ?? 100;
  render3(c, SW.scene, tCam({ pos: [14 + Math.cos(a) * R0, o.h ?? 10, Math.sin(a) * R0], at: [6, 22, 0], fov: 46 }), { exposure: ex, fx: lens(R0) }); };
const Y1951 = (c, t) => cornerTag(c, t, TL.GV1 + .1, TL.BOTH + .2, 'HISTORY · 1951', JCOL.teal);
const NOW = (c, t) => cornerTag(c, t, TL.YT + .1, TL.ASK, 'AYODHYA · 1990–2024', JCOL.red);
const SRC = 'Selected Works of J. Nehru, 2nd series, vol. 16 pt 1';
const YEARS = ['1026', '1299', '1395', '1451', '1706'];

// ================= 1 · the hook: raiders broke this temple FIVE TIMES (night; the caption up at frame 0) =================
SHOTS.push({ a: 0, b: TL.DELHI, draw(c, u, t) {
  // frame 0: the temple whole at sunset (Episode 1's framing); at 0.3 s a red flash, night, and it breaks
  reset(); const br = .72 * easeOut(seg(t, .32, TL.FIVE + .4)), k = easeOut(clamp(u / 2.4));
  const cam = tCam({ pos: [lerp(104, 96, k), lerp(6, 7, k), lerp(52, 47, k)], at: [6, 24, 0], fov: 46 });
  if (t < .3) { TM.set(t, { flag: 1 }); render3(c, SW.scene, cam, { exposure: SW.mood('golden', { t }), fx: lens(100) }); }
  else nightBreak(c, t, br, cam);
  YEARS.forEach((y, i) => { const t0 = .35 + i * .36; if (t >= t0) jTag(c, t, t0, 99, y, 150 + i * 195, 600, { align: 'center', size: 40, col: JCOL.red }); });
  flashAt(c, t, .3, .6, '#FF5A30', 6); flashAt(c, t, TL.FIVE - .05, .35, '#FF9A50', 5);
} });
// ================= 2 · but its biggest fight was in DELHI: the map, Somnath to New Delhi =================
SHOTS.push({ a: TL.DELHI, b: TL.PM, xf: .12, draw(c, u, t) {
  reset(); const ex = duskIndia(); I3.border.set(1, 2.4, .5); PIL[0].set(t, .6);
  render3(c, I3.scene, indiaCam(clamp(u / 2.4), { lon: 74.5, lat: 25, zoom: .7 }), { exposure: ex });
  flashAt(c, t, TL.DELHI + .02, .5, '#FFE2B0', 4);
  pin3(c, 'SOMNATH', I3.at(SOMP.lon, SOMP.lat), t, TL.DELHI + .05, { size: 36, dy: 48, col: '#FFE2A0', spacing: 4 });
  arc3(c, SOMP, DELHI, easeIO(seg(t, TL.DELHI + .2, TL.DELW)), '#FF5A3C', 5);
  pin3(c, 'NEW DELHI', I3.at(DELHI.lon, DELHI.lat), t, TL.DELW - .05, { size: 44, dy: -44, col: '#FFB09A', spacing: 4 });
  jTag(c, t, TL.DELW - .05, TL.PM + .2, 'THE FIGHT · 1951', 540, 1180, { align: 'center', size: 34, col: JCOL.red });
} });
// ================= 3 · the Prime Minister vs the President; the promise =================
SHOTS.push({ a: TL.PM, b: TL.FIRST, xf: .2, draw(c, u, t) {
  reset(); blueBg(c, t, u, .62);
  vsCard(c, t, TL.PMW - .1, TL.PRES - .1, { y: 790, tV: TL.PRES + .35 });
  // the promise: the twist… at the END (keeps them to the end)
  if (t < TL.ENDW - .05) sticker(c, t, TL.TWIST - .05, 'THE TWIST?', 540, 478, { size: 64, rot: -.05, col: JCOL.red });
  else sticker(c, t, TL.ENDW - .05, 'AT THE END', 540, 478, { size: 72, rot: .04 });
} });
const ARR = (c, t) => cornerTag(c, t, TL.A1 + .1, TL.BACK, 'THE ARROW');
const pinG = (c, txt, lon, lat, t, at, o = {}) => { const p = G.ll(lon, lat, .1); if (!G.visible(p) || t < at) return; const [x, y, z] = toScreen3(p); if (z > 1) return;
  c.save(); c.globalAlpha = clamp(popK(t - at)) * (o.a ?? 1); c.fillStyle = o.col || '#FFE2A0'; c.shadowColor = o.col || '#FFE2A0'; c.shadowBlur = 16; c.beginPath(); c.arc(x, y, o.r ?? 8, 0, TAU); c.fill(); c.restore();
  text(c, txt, x + (o.dx ?? 0), y + (o.dy ?? -36), o.font || `700 ${o.size ?? 34}px Cinzel`, o.col || '#FFE2A0', { pop: t - at, alpha: o.a ?? 1, spacing: o.spacing ?? 3, glow: ['rgba(2,4,12,.9)', 16] }); };
// ================= 4 · first… this ARROW: the arrow on the sea wall at sunset =================
SHOTS.push({ a: TL.FIRST - .1, b: TL.A1, xf: .2, draw(c, u, t) {
  reset(); TM.set(t, { flag: 1 }); const ex = SW.mood('golden', { t, exposure: .9 }); const k = easeIO(clamp(u / 1.6));
  render3(c, SW.scene, arrowCam(k), { exposure: ex, fx: lens(lerp(9.5, 7.8, k), GOLDG, { ap: 1.1 }) });
  arrowLine(c, t, easeOut(seg(t, TL.ARROWW - .2, TL.A1 + .2)));
  flashAt(c, t, TL.ARROWW - .05, .3, '#FFE2B0', 5);
} });
// ================= 5 · the Baan Stambh and its line =================
SHOTS.push({ a: TL.A1, b: TL.A3, xf: .3, draw(c, u, t) {
  reset(); TM.set(t, { flag: 1 }); const ex = SW.mood('golden', { t });
  const a = lerp(-2.2, -1.75, easeIO(clamp(u / 8))), R0 = 11, pos = [STB[0] + Math.cos(a) * R0, 3.2, STB[2] + Math.sin(a) * R0];
  render3(c, SW.scene, tCam({ pos, at: [STB[0], 5.4, STB[2]], fov: 46 }), { exposure: ex, fx: lens(R0, GOLDG, { ap: .9 }) });
  if (t > TL.LINE - .2) { const p = t - TL.LINE + .1; c.save(); c.fillStyle = 'rgba(8,6,4,.55)'; c.fillRect(0, 560, W, 290 * clamp(p * 4)); c.restore();
    text(c, 'आसमुद्रान्त दक्षिण ध्रुव पर्यन्त', 540, 632, '58px "Tiro Devanagari Sanskrit"', '#FFC65A', { pop: p, glow: ['rgba(255,160,60,.45)', 20] });
    text(c, 'अबाधित ज्योतिर्मार्ग', 540, 712, '58px "Tiro Devanagari Sanskrit"', '#FFC65A', { pop: p - .15, glow: ['rgba(255,160,60,.45)', 20] });
    text(c, 'FROM THIS SEA TO THE SOUTH POLE · AN UNBROKEN PATH', 540, 800, '700 26px "Space Mono"', '#FFF3DC', { pop: p - .5, spacing: 2, maxW: 960 }); }
  else jTag(c, t, TL.A1 + .4, TL.LINE - .2, 'BAAN STAMBH · THE ARROW PILLAR', 540, 560, { align: 'center', size: 30 });
  ARR(c, t);
} });
// ================= 6 · the line due south on the globe: Kerguelen, then Antarctica =================
const MER = []; for (let lat = SOM_LAT; lat >= -90; lat -= .25) MER.push([SOM_LON, lat]); MER.push([SOM_LON, -90]);
const ANT_LAT = -72.01, K_LAT = -49.056;
const merK = (lat) => (SOM_LAT - lat) / (SOM_LAT + 90);
const HEAD = [[TL.SOUTH, SOM_LAT], [TL.A4 + .5, -42], [TL.KERG - .1, -48.6], [TL.A5 + .2, -50.2], [TL.ANT, ANT_LAT], [TL.KM10 + 1.2, -90]];
const headLat = (t) => { if (t <= HEAD[0][0]) return SOM_LAT; for (let i = 1; i < HEAD.length; i++) if (t <= HEAD[i][0]) { const [ta, la] = HEAD[i - 1], [tb, lb] = HEAD[i]; return lerp(la, lb, i === 1 ? easeIn(seg(t, ta, tb)) : easeIO(seg(t, ta, tb))); } return -90; };
SHOTS.push({ a: TL.A3, b: TL.BACK, xf: .3, draw(c, u, t) {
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
  jTag(c, t, TL.KM10 + .2, TL.BACK, '10,330 KM · ONE ISLAND', 540, 560, { align: 'center', size: 36, col: JCOL.red });
  // the close-up: Kerguelen at 1:10m
  kergInset(c, t, TL.KERG - .05, TL.A5 + .35, easeIO(seg(t, TL.KERG + .2, TL.ACROSS + .4)), { red: seg(t, TL.ACROSS - .2, TL.ACROSS + .3), y: 905 });
  if (t > TL.ACROSS) jTag(c, t, TL.ACROSS, TL.A5 + .35, 'KERGUELEN · FRANCE · ~35 KM OF LAND', 540, 560, { align: 'center', size: 26, col: JCOL.red });
  ARR(c, t);
} });

// ================= 7 · now, back to the fight in Delhi: the map again =================
SHOTS.push({ a: TL.BACK, b: TL.GV1, xf: .25, draw(c, u, t) {
  reset(); const ex = duskIndia(); I3.border.set(1, 2.4, .5); PIL[0].set(t, .6);
  render3(c, I3.scene, indiaCam(clamp(u / 2.4), { lon: 74.5, lat: 25, zoom: .7 }), { exposure: ex });
  pin3(c, 'SOMNATH', I3.at(SOMP.lon, SOMP.lat), t, TL.BACK + .05, { size: 36, dy: 48, col: '#FFE2A0', spacing: 4 });
  arc3(c, SOMP, DELHI, easeIO(seg(t, TL.BACK + .2, TL.BFIGHT + .3)), '#FF5A3C', 5);
  pin3(c, 'NEW DELHI', I3.at(DELHI.lon, DELHI.lat), t, TL.BFIGHT + .2, { size: 44, dy: -44, col: '#FFB09A', spacing: 4 });
  jTag(c, t, TL.BFIGHT + .2, TL.GV1 + .2, 'THE FIGHT · 1951', 540, 1180, { align: 'center', size: 34, col: JCOL.red });
  flashAt(c, t, TL.BFIGHT - .05, .3, '#FFE2B0', 5);
} });

// ================= 4–6 · 1951: the letters =================
SHOTS.push({ a: TL.GV1, b: TL.GV2, xf: .3, draw(c, u, t) {
  reset(); blueBg(c, t, u + 3, .5);
  jTag(c, t, TL.MUNSHI - .1, TL.NEHRU0, 'K. M. MUNSHI · MINISTER · HEAD OF THE SOMNATH TRUST', 540, 900, { align: 'center', size: 24 });
  letterCard(c, t, TL.NEHRU0 - .1, TL.GV2 + .25, { date: 'NEHRU, IN PARLIAMENT', head: ['ON THE SOMNATH TEMPLE'], body: ['"Government has nothing', 'to do with it."'], src: SRC, typeDur: 1.2 }, { y: 860 });
  Y1951(c, t);
} });
SHOTS.push({ a: TL.GV2, b: TL.GV3, draw(c, u, t) {
  reset(); blueBg(c, t, u + 9, .5);
  letterCard(c, t, TL.GV2, TL.GV3 + .25, { date: '2 MARCH 1951', head: ['FROM: THE PRIME MINISTER', 'TO:   THE PRESIDENT'], body: ['"I confess that I do not like', 'the idea of your associating', 'yourself with a spectacular', 'opening of the Somnath Temple."'], src: SRC + ', p. 270', typeDur: 2.2 }, { y: 860 });
  Y1951(c, t);
} });
SHOTS.push({ a: TL.GV3, b: TL.WENT, draw(c, u, t) {
  reset(); blueBg(c, t, u + 18, .5);
  letterCard(c, t, TL.GV3, TL.LETGO + .1, { date: '10 MARCH 1951', head: ['FROM: THE PRESIDENT', 'TO:   THE PRIME MINISTER'], body: ['"...built entirely with', 'private subscriptions..."'], src: SRC + ' (as quoted)', typeDur: 1.4 }, { y: 860, rot: .02 });
  letterCard(c, t, TL.LETGO - .05, TL.WENT + .25, { date: '13 MARCH 1951', head: ['FROM: THE PRIME MINISTER', 'TO:   THE PRESIDENT'], body: ['"I would not like to press', 'my point any further."'], src: SRC, typeDur: .9 }, { y: 880, rot: -.03 });
  Y1951(c, t);
} });
// ================= 8 · and he went: Rajendra Prasad at Somnath, 11 May 1951; the temple rises =================
SHOTS.push({ a: TL.WENT, b: TL.BOTH, xf: .3, draw(c, u, t) {
  reset(); TM.set(t, { brk: .7 * (1 - easeIO(seg(t, TL.WENT + .2, TL.BOTH - .3))), mode: 'build', flag: 1 }); TPIL.set(t, .55 * easeOut(seg(t, TL.BOTH - 1, TL.BOTH - .2)));
  goldOrbit(c, t, u, { a0: .5, a1: .3, d: 2.4, R: 108, h: 8 });
  dim(c, .3 * (1 - seg(t, TL.BOTH - .9, TL.BOTH - .4)));
  photoCard(c, PICS.prasad, [180, 120, 450, 470], 540, 800, 400, 518, t, TL.WENT + .05, TL.BOTH - .5, { credit: 'SIGNED PORTRAIT · 1962' });
  goldName(c, t, TL.WENT + .25, TL.BOTH - .5, 'RAJENDRA PRASAD', 'AT SOMNATH · 11 MAY 1951', 1160, { size: 64 });
  Y1951(c, t);
} });
// ================= 9 · the twist: both Congress =================
SHOTS.push({ a: TL.BOTH, b: TL.YT, xf: .25, draw(c, u, t) {
  reset(); blueBg(c, t, u + 4, .62);
  vsCard(c, t, TL.BOTH - 1, TL.BOTH - 1, { y: 790, tV: TL.BOTH - 1, stamp: TL.CONG - .1, names: false });
  sticker(c, t, TL.CONG + .4, 'SAME PARTY', 540, 1130, { size: 64, rot: -.04, col: '#1F5FA8' });
  Y1951(c, t);
} });
// ================= 10 · 1990: Advani's rath yatra sets out from Somnath for Ayodhya =================
SHOTS.push({ a: TL.YT, b: TL.SP, xf: .25, draw(c, u, t) {
  reset(); const ex = duskIndia(); I3.border.set(1, 2.4, .45); PIL[0].set(t, .3 + .7 * easeOut(seg(t, TL.HERE - .1, TL.HERE + .3)));
  render3(c, I3.scene, indiaCam(clamp(u / 6.5), { lon: 77.6, lat: 24.6, zoom: .8 }), { exposure: ex });
  pin3(c, 'SOMNATH', I3.at(SOMP.lon, SOMP.lat), t, TL.YT + .1, { size: 38, dy: 50, col: '#FFE2A0', spacing: 4 });
  arc3(c, SOMP, AYODHYA, easeIO(seg(t, TL.ADV, TL.AYO)), PARTY.BJP, 5);
  pin3(c, 'AYODHYA', I3.at(AYODHYA.lon, AYODHYA.lat), t, TL.AYO - .05, { size: 40, dy: 52, col: '#FFD0A0', spacing: 4 });
  jTag(c, t, TL.ADV - .1, TL.SP + .2, 'BJP · L. K. ADVANI · RAM RATH YATRA', 540, 1130, { align: 'center', size: 28, col: PARTY.BJP });
  jTag(c, t, TL.HERE - .05, TL.SP + .2, 'SET OUT FROM SOMNATH · 25 SEPT 1990', 540, 1205, { align: 'center', size: 26 });
  flashAt(c, t, TL.HERE, .25, '#FFE2B0', 5);
  NOW(c, t);
} });
// ================= 11 · the Sompuras: today's Somnath, then the Ram Mandir =================
SHOTS.push({ a: TL.SP, b: TL.ASK, xf: .3, draw(c, u, t) {
  reset(); const bpA = easeIO(seg(t, TL.PRABHA - .5, TL.PRABHA + .1));
  if (bpA < 1) { TM.set(t, { brk: .7 * (1 - easeIO(seg(t, TL.SP, TL.PRABHA - .2))), mode: 'build', flag: 1 }); goldOrbit(c, t, u, { d: 3 }); }
  if (bpA > 0) blueprint(c, t, TL.PRABHA, easeIO(seg(t, TL.PRABHA - .3, TL.GRAND + .3)), { x: 220, y: 1250, s: .64, a: bpA * (t > TL.GRAND ? .5 : 1) });
  goldName(c, t, TL.PRABHA - .05, TL.GRAND, 'PRABHASHANKAR SOMPURA', "ARCHITECT OF TODAY'S SOMNATH · PADMA SHRI", 556, { size: 62 });
  photoCard(c, PICS.ram, [0, 0, 922, 549], 540, 770, 900, 536, t, TL.GRAND - .05, 1e9, { credit: 'RAM MANDIR, AYODHYA · 22 JAN 2024 · PMO, GODL-INDIA', filter: 'contrast(1.04) saturate(.9)' });
  goldName(c, t, TL.RAM - .2, TL.ASK + .2, 'CHANDRAKANT SOMPURA', 'HIS GRANDSON · PADMA SHRI 2025', 1130, { size: 62 });
  NOW(c, t);
} });
// ================= 13 · the ask: NEHRU or PRASAD? =================
SHOTS.push({ a: TL.ASK, b: TL.NX0 + .3, xf: .3, draw(c, u, t) {
  reset(); blueBg(c, t, u + 6, .55);
  vsCard(c, t, TL.ASK - 1, TL.ASK - 1, { y: 760, tV: TL.ASK - 1, names: false, credit: 0 });
  choicePills(c, t, TL.NEH - .05, TL.PRA - .05, 1110);
} });
// ================= 14 · next: Jyotirlinga 2, Mallikarjuna =================
SHOTS.push({ a: TL.NX0, b: TL.CARD, xf: .3, draw(c, u, t) {
  reset(); const ex = duskIndia(); I3.border.set(1, 2.4, .5);
  PIL.forEach((p, i) => p.set(t, i === 1 ? easeOut(seg(t, TL.NX0 + .3, TL.NX0 + .7)) : i === 0 ? .4 : .15));
  render3(c, I3.scene, indiaCam(clamp(u / 3.5), { lon: 77.5, lat: 17.5, zoom: .75 }), { exposure: ex });
  flashAt(c, t, TL.NX0 + .35, .4, '#FFE2B0', 4);
  siteLabel(c, JL[1], siteTop(JL[1]), t, TL.NX0 + .5, { big: 1.4, dx: 40, dy: 40 });
  jTag(c, t, TL.NX0 + .1, TL.CARD, 'NEXT · JYOTIRLINGA 2 / 12', 540, 560, { align: 'center', size: 32 });
} });
// ================= 15 · the card =================
SHOTS.push({ a: TL.CARD, b: PROJECT.duration + 1, xf: .3, draw(c, u, t) { seriesCard(c, u, t, { next: 'EPISODE 3 · MALLIKARJUNA · NEXT' }); } });
