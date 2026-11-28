// som2.js: ad 121, 12 JYOTIRLINGAS Episode 2: Somnath II, the fight over Somnath (re-cut 28 Nov after Episode 1's
// 8-second average watch: pay the hook off at once). "Raiders broke this temple FIVE TIMES. But its biggest fight… was in
// DELHI." Nehru vs Rajendra Prasad (1951: Munshi, "Government has nothing to do with it", the letters of 2, 10 and 13
// March, "And he went", Prasad's words at Somnath); the twist: both Congress; 1990, Advani's rath yatra from Somnath;
// the Sompuras: Somnath, then the Ram Mandir; 2017, Rahul Gandhi and the non-Hindu register; January 2026, Modi at
// Somnath, Congress's reply; the ask (NEHRU or PRASAD?); next (Mallikarjuna); the series card. Facts used: STORYBOARD.md.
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
const NOW = (c, t) => cornerTag(c, t, TL.YT + .1, TL.ASK, 'POLITICS · 1990–2026', JCOL.red);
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
// ================= 3 · the Prime Minister vs the President =================
SHOTS.push({ a: TL.PM, b: TL.GV1, xf: .2, draw(c, u, t) {
  reset(); blueBg(c, t, u, .62);
  vsCard(c, t, TL.PMW - .1, TL.PRES - .1, { y: 790, tV: TL.PRES + .35 });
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
  letterCard(c, t, TL.GV2, TL.GV3 + .25, { date: '2 MARCH 1951', head: ['FROM: THE PRIME MINISTER', 'TO:   THE PRESIDENT'], body: ['"I confess that I do not like', 'the idea of your associating', 'yourself with a spectacular', 'opening of the Somnath Temple."'], src: SRC + ', p. 270', typeDur: 2.6 }, { y: 860 });
  Y1951(c, t);
} });
SHOTS.push({ a: TL.GV3, b: TL.WENT, draw(c, u, t) {
  reset(); blueBg(c, t, u + 18, .5);
  letterCard(c, t, TL.GV3, TL.LETGO + .1, { date: '10 MARCH 1951', head: ['FROM: THE PRESIDENT', 'TO:   THE PRIME MINISTER'], body: ['"...built entirely with', 'private subscriptions..."'], src: SRC + ' (as quoted)', typeDur: 1.4 }, { y: 860, rot: .02 });
  letterCard(c, t, TL.LETGO - .05, TL.WENT + .25, { date: '13 MARCH 1951', head: ['FROM: THE PRIME MINISTER', 'TO:   THE PRESIDENT'], body: ['"I would not like to press', 'my point any further."'], src: SRC, typeDur: .9 }, { y: 880, rot: -.03 });
  Y1951(c, t);
} });
// ================= 7 · and he went: Rajendra Prasad at Somnath, 11 May 1951; the temple rises =================
SHOTS.push({ a: TL.WENT, b: TL.BOTH, xf: .3, draw(c, u, t) {
  reset(); TM.set(t, { brk: .7 * (1 - easeIO(seg(t, TL.WENT + .2, TL.EMP + .4))), mode: 'build', flag: 1 }); TPIL.set(t, .55 * easeOut(seg(t, TL.EMP, TL.EMP + .8)));
  goldOrbit(c, t, u, { a0: .5, a1: .2, d: 8.5, R: 108, h: 8 });
  const pa = 1 - seg(t, TL.FAITH - .3, TL.FAITH + .2); if (pa > 0) dim(c, .3 * pa);
  photoCard(c, PICS.prasad, [180, 120, 450, 470], 540, 800, 400, 518, t, TL.WENT + .05, TL.FAITH + .2, { credit: 'SIGNED PORTRAIT · 1962' });
  goldName(c, t, TL.WENT + .25, TL.FAITH + .2, 'RAJENDRA PRASAD', 'AT SOMNATH · 11 MAY 1951', 1160, { size: 64 });
  jTag(c, t, TL.FAITH + .1, TL.BOTH + .2, '11 MAY 1951 · THE PRESIDENT AT SOMNATH', 540, 600, { align: 'center', size: 26 });
  Y1951(c, t);
} });
// ================= 8 · the twist: both Congress =================
SHOTS.push({ a: TL.BOTH, b: TL.YT, xf: .25, draw(c, u, t) {
  reset(); blueBg(c, t, u + 4, .62);
  vsCard(c, t, TL.BOTH - 1, TL.BOTH - 1, { y: 790, tV: TL.BOTH - 1, stamp: TL.CONG - .1, names: false });
  sticker(c, t, TL.CONG + .4, 'SAME PARTY', 540, 1130, { size: 64, rot: -.04, col: '#1F5FA8' });
  Y1951(c, t);
} });
// ================= 9 · 1990: Advani's rath yatra sets out from Somnath for Ayodhya =================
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
// ================= 10 · the Sompuras: today's Somnath, then the Ram Mandir =================
SHOTS.push({ a: TL.SP, b: TL.RH, xf: .3, draw(c, u, t) {
  reset(); const bpA = easeIO(seg(t, TL.PRABHA - .5, TL.PRABHA + .1));
  if (bpA < 1) { TM.set(t, { brk: .7 * (1 - easeIO(seg(t, TL.SP, TL.PRABHA - .2))), mode: 'build', flag: 1 }); goldOrbit(c, t, u, { d: 3 }); }
  if (bpA > 0) blueprint(c, t, TL.PRABHA, easeIO(seg(t, TL.PRABHA - .3, TL.GRAND + .3)), { x: 220, y: 1250, s: .64, a: bpA * (t > TL.GRAND ? .5 : 1) });
  goldName(c, t, TL.PRABHA - .05, TL.GRAND, 'PRABHASHANKAR SOMPURA', "ARCHITECT OF TODAY'S SOMNATH · PADMA SHRI", 556, { size: 62 });
  photoCard(c, PICS.ram, [0, 0, 922, 549], 540, 770, 900, 536, t, TL.GRAND - .05, 1e9, { credit: 'RAM MANDIR, AYODHYA · 22 JAN 2024 · PMO, GODL-INDIA', filter: 'contrast(1.04) saturate(.9)' });
  goldName(c, t, TL.RAM - .2, TL.RH + .2, 'CHANDRAKANT SOMPURA', 'HIS GRANDSON · PADMA SHRI 2025', 1130, { size: 62 });
  NOW(c, t);
} });
// ================= 11 · 2017: Rahul Gandhi's name in the non-Hindu register =================
SHOTS.push({ a: TL.RH, b: TL.MD, xf: .3, draw(c, u, t) {
  reset(); blueBg(c, t, u + 2, .55);
  letterCard(c, t, TL.RH + .05, TL.MD + .25, { date: '29 NOVEMBER 2017 · SOMNATH', head: ['THE GUJARAT ELECTION CAMPAIGN'], body: ["Rahul Gandhi's name turns up", "in the temple's register", 'for non-Hindu visitors.'], src: 'As reported: ThePrint; Business Standard (IANS), 29 Nov 2017', typeDur: 2.2 }, { y: 800, rot: -.02 });
  jTag(c, t, TL.BJPQ - .05, TL.MD + .2, 'BJP · QUESTIONED HIS FAITH', 540, 1150, { align: 'center', size: 28, col: PARTY.BJP });
  jTag(c, t, TL.JANEU - .3, TL.MD + .2, 'CONGRESS · "A JANEU-DHARI HINDU"', 540, 1225, { align: 'center', size: 28, col: PARTY.CONGRESS });
  NOW(c, t);
} });
// ================= 12 · January 2026: a thousand years after the first raid; Modi at Somnath; Congress hits back =================
SHOTS.push({ a: TL.MD, b: TL.ASK, xf: .3, draw(c, u, t) {
  reset(); TM.set(t, { flag: 1 }); goldOrbit(c, t, u, { a0: .1, a1: -.2, d: 16, R: 120, h: 6, ex: .95 });
  dim(c, .2 + .3 * seg(t, TL.FORCES - .6, TL.FORCES));
  sticker(c, t, TL.THOUS - .05, '1026 – 2026', 540, 680, { size: 86, rot: -.05 });
  jTag(c, t, TL.THOUS + .3, TL.FORCES - .4, '1,000 YEARS SINCE THE FIRST RAID', 540, 820, { align: 'center', size: 30 });
  jTag(c, t, TL.MODI - .05, TL.FORCES - .4, 'PM NARENDRA MODI · CHAIRMAN, SHREE SOMNATH TRUST', 540, 900, { align: 'center', size: 22, col: PARTY.BJP });
  letterCard(c, t, TL.FORCES - .5, TL.CG + .3, { date: 'JANUARY 2026 · SOMNATH', head: ['PM NARENDRA MODI (BJP)', 'SOMNATH SWABHIMAN PARV'], body: ['"Those forces which had opposed', 'the reconstruction of the Somnath', 'temple are still present."'], src: 'As reported: The Federal, 12 Jan 2026', typeDur: 3 }, { y: 830, rot: -.025 });
  letterCard(c, t, TL.CG, TL.ASK + .25, { date: 'JANUARY 2026 · IN REPLY', head: ['CONGRESS (A SPOKESPERSON)'], body: ['Nehru supported the rebuilding,', 'but opposed government', 'funding for it.'], src: 'As reported: The Federal (India Today), 12 Jan 2026', typeDur: 1.6 }, { y: 850, rot: .03 });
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
