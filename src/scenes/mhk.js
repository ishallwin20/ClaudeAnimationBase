// mhk.js: 12 JYOTIRLINGAS Episode 5, MAHAKAL: the story of Avantika (Shiva Purana, Kotirudra Samhita 16, Shastri's
// translation). "A demon who CONQUERED THE GODS… marched on FOUR BROTHERS armed with nothing but CLAY. And the earth…
// CRACKED OPEN." Avantika, dear to Shiva; the Brahmin Vedapriya and his four sons (Devapriya, Priyamedhas, Sukrita,
// Dharmavahin) worshipping Shiva every day (vv. 5–12); Dushana of the Ratnamala hills, Brahma's boons, the gods beaten,
// the rites stopped across the land (14–17); his army on Avantika, four daityas on its four sides (19–25); "no army, no
// weapons, Shiva alone is our refuge"; the clay linga; "kill them, bind them", unheard (31–35); the ground beside the clay
// linga caves in, Shiva rises from the chasm in a terrible form, "I am Mahakala", HUM, the army to ash, the rest flee
// (36–41); drums and flowers, the gods come (42); the boon: stay here, protect all who see you; he stays (43–50). Today:
// the sanctum below the ground; the only Jyotirlinga facing south (Wikipedia). Ask: JAI MAHAKAL. Next: Omkareshwar.
// The world is mhk_sets.js; the cast and 2D helpers mhk_props.js.
LOOK.bloom = .03; LOOK.grain = .07; LOOK.vignette = .8;
Object.assign(CAP, { font: 'Oswald', weight: 600, size: 60, maxW: 900, x: 540, gold: '#FFC65A', lit: '#FFF6E6', dim: .3 });
const CAPY = 1330;
VO.caps.forEach((k, i) => say(i ? k.a : -1, k.b, k.text, { at: i ? k.at : k.at.map(() => -1), y: k.y ?? CAPY, size: k.size }));

PICS.ashCover = Object.assign(new Image(), { src: 'assets/rk/ashwatthama_cover.jpg' });   // the CHIRANJEEVI comic on the card
['night2', 'evening', 'dawn', 'lamplit'].forEach(n => env3(new THREE.Scene(), n, { bg: true }));
const AW = avWorld3(), TW = todayWorld3(), I3 = india3();
const PIL = JL.map(s => pillar3(I3.scene, I3.at(s.lon, s.lat), { h: 80, r: 2.4, col: '#FFC860' }));
const P_MHK = pillar3(I3.scene, I3.at(JL[2].lon, JL[2].lat), { h: 160, r: 3.4, col: '#FFD890' });
const P_OMK = pillar3(I3.scene, I3.at(JL[3].lon, JL[3].lat), { h: 140, r: 3, col: '#FFD890' });
const [BX, , BZ] = AV.B, LG = AW.at.linga, CH = AW.at.chasm;

// ---------- the lens, the cameras ----------
const G_GOLD = { sh: '#24405A', hi: '#FFB070', split: .16, contrast: 1.16 }, G_DAWN = { sh: '#2A3A5A', hi: '#FFD0A0', split: .12, contrast: 1.12 };
const G_NIGHT = { sh: '#0A1230', hi: '#FFB070', split: .22, contrast: 1.14 }, G_STORM = { sh: '#180A1A', hi: '#FF9A60', split: .25, contrast: 1.2 };
const G_FIRE = { sh: '#140A16', hi: '#FFB060', split: .2, contrast: 1.16 }, G_BLUE = { sh: '#10284A', hi: '#FFC080', split: .22, contrast: 1.1 };
const lens = (focus, g = G_GOLD, o = {}) => ({ dof: o.dof === 0 ? undefined : { focus, aperture: o.ap ?? 1.1, max: 12, nearK: .6 }, bloom: { k: o.bloom ?? .06, thresh: 1.6, knee: .6, radius: 1 }, ca: .0012,
  grade: { contrast: g.contrast, sat: o.sat ?? 1.02, temp: 0, tint: 0, lift: 0, gamma: 1, gain: o.gain ?? 1, shadows: g.sh, highlights: g.hi, split: g.split } });
// the near clip grows with the camera's height (depth precision: a far plain must not fight the river or the city's ground)
const cam = (o) => { const y = o.pos[1]; CAM3.near = o.near ?? (y > 150 ? 10 : y > 40 ? 2 : y > 10 ? .5 : .1); CAM3.far = o.far ?? 30000; return cam3(o); };
const LP3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const B3 = (dx, dy, dz) => [BX + dx, dy, BZ + dz];
// a world point on screen: [x, y, pixels per metre there, z]
const ppm = (p) => { const a = toScreen3(p), b = toScreen3([p[0], p[1] + 1, p[2]]); return [a[0], a[1], a[1] - b[1], a[2]]; };
const STORY = (c, t, a, b) => cornerTag(c, t, a, b, 'SHIVA PURANA · KOTIRUDRA 16', JCOL.gold);
const reset = () => {
  AW.chasm.set(0, {}); AW.army.set(0, 0); AW.fires.set(0, 0); AW.temples.forEach(M => M.set(0, { brk: 0 }));
  PIL.forEach(p => p.set(0, 0)); P_MHK.set(0, 0); P_OMK.set(0, 0); I3.border.set(0); TW.temple.set(0, { brk: 0, flag: .6 });
};
const indiaCam = (o = {}) => { CAM3.far = 12000; CAM3.near = 4; const c = I3.at(o.lon ?? 80, o.lat ?? 21); return cam3({ pos: [c[0], 680 * (o.zoom || 1), c[2] + 330 * (o.zoom || 1) + 95], at: [c[0], 0, c[2] + 95], fov: 44 }); };
const duskIndia = (o = {}) => I3.mood('space', { focus: 1, sun: 1.7, hemi: .3, exposure: .9, sunAt: [-.6, .45, .5], at: I3.at(80, 21), shadow: 320, ...o });
// the courtyard at night (lamps, the moon, a little firelight)
const nightCourt = (t, o = {}) => AW.mood(o.mood || 'night', { t, at: [BX, 0, BZ], shadow: o.shadow ?? 24, fire: o.fire ?? 6, fireAt: o.fireAt || B3(0, 2.2, 1.5), fireR: o.fireR ?? 30, fireCol: o.fireCol || '#FF9A4A', bgK: o.bgK ?? .22, envK: o.envK ?? .16, sun: o.sun ?? .25, exposure: .85, ...o.m });
// torches beyond the wall: bokeh along the skyline (2D)
function torchBokeh(c, t, y, a = 1, o = {}) {
  if (a <= 0) return; const r = lcg(o.seed ?? 11); c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < (o.n ?? 70); i++) { const x = r() * W, yy = y + (r() - .5) * (o.spread ?? 70), s = (o.size ?? 22) * (.5 + r()), f = .7 + .3 * Math.sin(t * 7 + i * 2.1);
    const g = c.createRadialGradient(x, yy, 0, x, yy, s); g.addColorStop(0, `rgba(255,190,110,${.55 * a * f})`); g.addColorStop(.5, `rgba(255,120,40,${.25 * a * f})`); g.addColorStop(1, 'rgba(255,80,20,0)'); c.fillStyle = g; c.fillRect(x - s, yy - s, s * 2, s * 2); }
  const g = c.createLinearGradient(0, y - 260, 0, y + 80); g.addColorStop(0, 'rgba(255,90,30,0)'); g.addColorStop(.7, `rgba(255,110,40,${.22 * a})`); g.addColorStop(1, 'rgba(255,90,30,0)'); c.fillStyle = g; c.fillRect(0, y - 260, W, 340);
  c.restore();
}
// the four sons seated round the vedi (screen points of world spots), drawn far first
const SEATS = [[0, 0, 1.75], [-1.75, 0, 0], [1.75, 0, 0], [0, 0, -1.75]];
function seatedBrothers(c, t, o = {}) {
  const pts = SEATS.map(([dx, , dz], i) => ({ i, p: ppm(B3(dx, .24, dz)), dz })).filter(q => q.p[3] < 1).sort((a, b) => a.p[2] - b.p[2]);
  pts.forEach(({ i, p }) => brother(c, p[0], p[1], p[2] * 1.0 / 498, { t: t + i, pose: 'sit', lt: o.lt, flip: i % 2 }));
}

// ================= 1 · the hook: the clay linga at night, torches beyond the wall (frame 0 finished) =================
SHOTS.push({ a: 0, b: TL.CRACK, draw(c, u, t) {
  reset(); const k = easeOut(clamp(t / TL.CRACK));
  const ex = nightCourt(t, { fire: 10, fireAt: B3(.3, 1.2, 1.2), fireR: 4 });
  render3(c, AW.scene, cam({ pos: LP3(B3(0, 1.05, 4.4), B3(0, 1.0, 3.8), k), at: B3(0, .5, -4), fov: 38 }), { exposure: ex, fx: lens(3, G_FIRE, { ap: 1.6 }) });
  torchBokeh(c, t, 560, .4 + .6 * seg(t, TL.GODS0, TL.FOUR0 + .6));
  const [lx, ly] = toScreen3(LG); glow(c, lx, ly - 20, 160, '#FFB060', .18 + .08 * seg(t, TL.CLAY0 - .2, TL.CLAY0 + .3));
  capBand(c, .5);
  cornerTag(c, t, -1, TL.IDENT, '12 JYOTIRLINGAS · MAHAKAL', JCOL.gold);
} });
// ================= 2 · and the earth… cracked open =================
SHOTS.push({ a: TL.CRACK, b: TL.IDENT, draw(c, u, t) {
  reset(); const ck = R_(t, TL.EARTH0, TL.CRACKW + .1), op = R_(t, TL.CRACKW, TL.OPENW + .3);
  const ex = nightCourt(t, { fire: 40 + 300 * op, fireAt: B3(2.6, 1.5, .4), fireCol: '#FFC070' });
  AW.chasm.set(t, { crack: ck, open: op * .7, glow: op, beam: R_(t, TL.OPENW - .1, TL.OPENW + .4) * .8, age: -1 });
  const [sx, sy] = shakeAt(t, TL.CRACKW, 1.2), k = clamp(u / 2);
  render3(c, AW.scene, cam({ pos: LP3(B3(-1.2, 1.3, 3.4), B3(-1.6, 1.6, 4.2), k).map((v, i) => v + (i === 0 ? sx * .004 : i === 1 ? sy * .004 : 0)), at: B3(1.2, .6, 0), fov: 44 }), { exposure: ex * 1.1, fx: lens(4, G_FIRE, { ap: 1.2, bloom: .12 }) });
  torchBokeh(c, t, 520, .7);
  flashAt(c, t, TL.CRACKW, .55, '#FFE2B0', 4); flashAt(c, t, TL.IDENT - .12, .9, '#FFF4E0', 9);
  cornerTag(c, t, -1, TL.IDENT, '12 JYOTIRLINGAS · MAHAKAL', JCOL.gold);
} });
// ================= 3 · this is how Mahakal came to Ujjain (the pillar on the map) =================
SHOTS.push({ a: TL.IDENT, b: TL.AVANTI, xf: .15, draw(c, u, t) {
  reset(); const ex = duskIndia(); I3.border.set(1, 2.4, .5);
  PIL.forEach((p, i) => p.set(t, i < 2 ? .35 : .15)); P_MHK.set(t, R_(t, TL.IDENT + .2, TL.MAHAKALW + .3));
  const k = R_(t, TL.IDENT, TL.AVANTI); render3(c, I3.scene, indiaCam({ lon: lerp(79.5, 76.5, k), lat: lerp(21.5, 22.4, k), zoom: lerp(.82, .62, k) }), { exposure: ex * 1.15 });
  flashAt(c, t, TL.IDENT + .35, .5, '#FFE6B8', 5);
  pin3(c, 'UJJAIN', [...I3.at(JL[2].lon, JL[2].lat)].map((v, i) => i === 1 ? v + 4 : v), t, TL.UJJ - .1, { size: 46, dy: -70, col: GOLD, spacing: 4 });
  goldName(c, t, TL.MAHAKALW - .1, TL.AVANTI + .2, 'MAHAKAL', 'JYOTIRLINGA 4 OF 12', 940, { size: 92 });
  cornerTag(c, t, -1, TL.AVANTI, '12 JYOTIRLINGAS · EPISODE 5', JCOL.gold);
} });
// ================= 4 · long ago, Ujjain was called Avantika (dawn over the city by the Shipra) =================
SHOTS.push({ a: TL.AVANTI, b: TL.FATHER, xf: .4, draw(c, u, t) {
  reset(); const ex = AW.mood('dawn', { t, at: [0, 0, 0], shadow: 520, sunAt: [.95, .14, .25], rot: 1.2, fog: .00042 });
  AW.fires.set(t, .45); const k = easeIO(clamp(u / 5));
  render3(c, AW.scene, cam({ pos: LP3([215, 26, -60], [330, 120, 120], k), at: LP3([150, 24, -120], [-40, 0, -260], k), fov: 42 }), { exposure: ex * 1.02, fx: lens(lerp(90, 420, k), G_DAWN, { ap: .5 }) });
  pin2(c, 'AVANTIKA', [0, 20, 0], t, TL.AVANTIKA - .05, TL.FATHER, { dy: -260, sub: 'today, Ujjain', font: '700 66px Cinzel' });
  STORY(c, t, TL.AVANTI, 1e9);
} });
// ================= 5 · a Brahmin, Vedapriya, and his four sons (the morning fire; the sun rising behind them) =================
const HV = AW.havan.at || B3(7, .24, 4);
const dawnCourt = (t, o = {}) => AW.mood('dawn', { t, at: [BX, 0, BZ], shadow: 26, sunAt: [.95, .32, .1], havan: 1, rot: 1.2, ...o });
const sunUp = (c, x, y, a = 1, t = 0) => { glow(c, x, y, 700, '#FFB870', .45 * a); glow(c, x, y, 180, '#FFF0D0', .8 * a); rays(c, x, y, { n: 14, len: 1300, w: 180, dir: Math.PI / 2, spread: Math.PI * 1.4, col: '#FFD8A0', a: .22 * a, t }); };
SHOTS.push({ a: TL.FATHER, b: TL.SONS, xf: .35, draw(c, u, t) {
  reset(); const ex = dawnCourt(t); const k = easeIO(clamp(u / 4));
  render3(c, AW.scene, cam({ pos: LP3(B3(3.2, .75, 5.4), B3(3.7, .72, 5.1), k), at: B3(8.6, 1.9, 4), fov: 42 }), { exposure: ex * .95, fx: lens(9, G_DAWN, { ap: .9 }) });
  sunUp(c, 600, 560, 1, t);
  const F = ppm(B3(8.6, .24, 4)); father(c, F[0], F[1], F[2] * 1.05 / 498, { t, lt: LT.dawn });
  [[6.4, 2.6], [6.4, 5.4], [7.8, 2.2], [7.8, 5.8]].sort((A, B) => A[0] - B[0]).reverse().forEach(([x, z], i) => { const p = ppm(B3(x, .24, z)); brother(c, p[0], p[1], p[2] * 1.0 / 498, { t: t + i, lt: LT.dawn, flip: z > 4 }); });
  name2(c, 'VEDAPRIYA', F[0], F[1] - F[2] * 1.35, t, TL.VEDA - .05);
  capBand(c); STORY(c, t, TL.AVANTI, 1e9);
} });
// ================= 6 · the four sons, their names on screen only (not spoken), in a row against the sunrise =================
const ROW = [1.2, 2.0, 2.8, 3.6];
SHOTS.push({ a: TL.SONS, b: TL.DAILY, xf: .3, draw(c, u, t) {
  reset(); const ex = dawnCourt(t, { havan: .5 });
  render3(c, AW.scene, cam({ pos: B3(-4.2 - u * .08, .75, 2.4), at: B3(5, 1.45, 2.4), fov: 40 }), { exposure: ex * .9, fx: lens(8.5, G_DAWN, { ap: 1.2 }) });
  sunUp(c, 560, 640, .9, t);
  const N = ['DEVAPRIYA', 'PRIYAMEDHAS', 'SUKRITA', 'DHARMAVAHIN'], AT = [TL.S1, TL.S2, TL.S3, TL.S4];
  ROW.forEach((z, i) => { const p = ppm(B3(4.5, .24, z)), on = R_(t, AT[i] - .25, AT[i] + .1);
    brother(c, p[0], p[1], p[2] * 1.0 / 498, { t: t + i, lt: { ...LT.dawn, rim: { ...LT.dawn.rim, a: .4 + .6 * on } } });
    if (t > AT[i] - .1) name2(c, N[i], p[0], p[1] - p[2] * (i % 2 ? 1.55 : 1.25), t, AT[i] - .1, { font: '700 34px Cinzel' }); });
  capBand(c); STORY(c, t, TL.AVANTI, 1e9);
} });
// ================= 7 · every single day, they worshipped Shiva (the clay linga; the sun wheels over it) =================
SHOTS.push({ a: TL.DAILY, b: TL.DUSH, xf: .3, draw(c, u, t) {
  reset(); const v = u / (TL.DUSH - TL.DAILY), sa = lerp(.15, 3.0, v);
  const ex = AW.mood('dawn', { t, at: [BX, 0, BZ], shadow: 8, sunAt: [Math.cos(sa), .25 + .5 * Math.sin(sa), .35], lamps: 1, rot: 1.2 + v * 2 });
  render3(c, AW.scene, cam({ pos: B3(3.2 - v * .5, 2.1, 3.9), at: [LG[0], LG[1] - .25, LG[2]], fov: 36 }), { exposure: ex * .95, fx: lens(2.9, G_DAWN, { ap: 1.4 }) });
  seatedBrothers(c, t, { lt: LT.dawn });
  STORY(c, t, TL.AVANTI, 1e9);
} });
// ================= 8 · on the Ratnamala hills lived a demon: Dushana (storm night) =================
const RIDGE = [0, avH(0, avRidgeZ(0)), avRidgeZ(0)];
SHOTS.push({ a: TL.DUSH, b: TL.BOON, xf: .3, draw(c, u, t) {
  reset(); const ex = AW.mood('storm', { t, at: [0, 0, -2000], shadow: 1500, sun: .6, bgK: .3, envK: .3, fog: .00016 });
  const k = easeIO(clamp(u / 3.5));
  render3(c, AW.scene, cam({ pos: [lerp(-300, -200, k), lerp(90, 120, k), lerp(-600, -900, k)], at: [0, 320, -3000], fov: 42 }), { exposure: ex * 1.2, fx: lens(2400, G_STORM, { ap: .4 }) });
  const [rx, ry] = toScreen3(RIDGE), rise = easeOut(R_(t, TL.DUSH, TL.DUSHW + .4));
  if (t > TL.DUSH + 1 && Math.sin(t * 5.3) > .96) bolt(c, 200 + 600 * ((t * 7) % 1), 420, rx + 120, ry - 300, Math.floor(t * 9), .9);
  dushana(c, rx, ry + 520 * (1 - rise) + 140, .78, { t, arms: 'roar', expr: rise > .9 ? 'laugh' : 'smirk', lt: LT.storm, eyes: rise });
  name2(c, 'DUSHANA', 540, 1180, t, TL.DUSHW - .05, { font: '900 78px Cinzel', col: '#FF6A3A' });
  capBand(c, .3); STORY(c, t, TL.AVANTI, 1e9);
} });
// ================= 9 · Brahma's boons; he defeated the gods =================
SHOTS.push({ a: TL.BOON, b: TL.ORDER, xf: .25, draw(c, u, t) {
  reset(); const ex = AW.mood('storm', { t, at: [0, 0, -2000], shadow: 1500, sun: .6, bgK: .3, envK: .3, fog: .00016 });
  render3(c, AW.scene, cam({ pos: [-160, 140 + u * 6, -1300], at: [0, 380, -3000], fov: 46 }), { exposure: ex * 1.1, fx: lens(2400, G_STORM, { ap: .4 }) });
  const g = R_(t, TL.BRAHMA - .3, TL.BRAHMA + 1.2), hit = TL.BRAHMA + 1.1;
  dushana(c, 540, 1500, 1.05, { t, arms: t > TL.DEFEAT ? 'roar' : 'up', expr: t > TL.DEFEAT - .2 ? 'laugh' : 'calm', eyes: .5 + .5 * seg(t, hit, hit + .3), lt: { ...LT.storm, rim: { col: '#FFE6A0', dx: 0, dy: -6, a: .5 + .5 * seg(t, hit - .3, hit + .5), blur: 2 } } });
  if (g > 0 && g < 1) { const y = lerp(-80, 560, g); c.save(); c.globalCompositeOperation = 'lighter'; const gr = c.createLinearGradient(0, y - 600, 0, y); gr.addColorStop(0, 'rgba(255,214,120,0)'); gr.addColorStop(1, 'rgba(255,224,150,.8)'); c.fillStyle = gr; c.fillRect(500, y - 600, 80, 600); c.restore(); glow(c, 540, y, 120, '#FFE6A0', .9); }
  flashAt(c, t, hit, .5, '#FFE6A0', 4);
  if (t > TL.BRAHMA - .2) jTag(c, t, TL.BRAHMA - .1, TL.DEFEAT - .1, "BRAHMA'S BOONS", 540, 620, { align: 'center', size: 34, col: JCOL.gold });
  if (t > TL.DEFEAT - .3) { meteors(c, t, TL.DEFEAT - .3, 14, 5); stamp(c, t, TL.DEFEAT, 'THE GODS: DEFEATED', 540, 640, { font: '400 84px Anton', out: TL.ORDER + .5 }); }
  capBand(c, .35); STORY(c, t, TL.AVANTI, 1e9);
} });
// ================= 10 · no more prayers, no more fires, no more Vedas (his face) =================
SHOTS.push({ a: TL.ORDER, b: TL.DARK, xf: .2, draw(c, u, t) {
  sky(c, [[0, '#1A0608'], [1150, '#3A0C0A'], [1920, '#0C0406']]);
  glow(c, 540, 1100, 900, '#FF4A1A', .25 + .05 * Math.sin(t * 9));
  const s = 1.35 + u * .04; const sp = [TL.NO1, TL.NO2, TL.NO3].some(a => t > a && t < a + .5) ? 'scream' : 'speak';
  const [sx, sy] = [TL.NO1, TL.NO2, TL.NO3].reduce((acc, a) => { const v = shakeAt(t, a, .6); return [acc[0] + v[0], acc[1] + v[1]]; }, [0, 0]);
  figure(c, (f) => { f.translate(540 + sx, 1060 + sy); f.scale(s * .85, s * .85); f.translate(0, 815); asuraHead(f, { t, expr: sp, eyes: 1, pal: DUSH_PAL, look: [0, .1] }); }, LT.demon);
  stamp(c, t, TL.NO1, 'NO MORE PRAYERS', 540, 560, { font: '400 92px Anton' }); stamp(c, t, TL.NO2, 'NO MORE FIRES', 540, 670, { rot: .03, font: '400 92px Anton' }); stamp(c, t, TL.NO3, 'NO MORE VEDAS', 540, 780, { font: '400 92px Anton' });
  capBand(c, .45); STORY(c, t, TL.AVANTI, 1e9);
} });
// ================= 11 · across the land, every sacred fire went dark (dusk over the plain; a wave from the hills) =================
SHOTS.push({ a: TL.DARK, b: TL.MARCH, xf: .3, draw(c, u, t) {
  reset(); const ex = AW.mood('dusk', { t, at: [0, 0, -800], shadow: 3000, sunAt: [-.9, .06, .35], rot: 2.4, sun: 1.1, bgK: .55, envK: .5, fog: .00018 });
  const cut = lerp(-4200, 4200, seg(t, TL.DARK + .4, TL.DARKW + .5));
  AW.fires.set(t, 1.4, { cut });
  render3(c, AW.scene, cam({ pos: [-260, lerp(520, 470, clamp(u / 3)), 2900], at: [0, 0, -1600], fov: 50 }), { exposure: ex * .85, fx: lens(3000, G_GOLD, { dof: 0, bloom: .12 }) });
  pin2(c, 'AVANTIKA', [0, 30, 0], t, TL.DARKW, TL.MARCH + 1, { dy: -150, font: '700 44px Cinzel', sub: 'still burning' });
  STORY(c, t, TL.AVANTI, 1e9);
} });
// ================= 12 · he marched on Avantika with a vast army (torches pour off the hills) =================
SHOTS.push({ a: TL.MARCH, b: TL.FOUR, xf: .3, draw(c, u, t) {
  reset(); const ex = AW.mood('night', { t, at: [0, 0, -1000], shadow: 3000, bgK: .55, envK: .5, sun: 1.4, hemi: .3, fog: .00012 });
  AW.fires.set(t, 1.2, { cut: 7800 }); AW.army.set(t, 1); AW.army.march(t, R_(t, TL.MARCH - .5, TL.FOUR + 2.6) * .6);
  const k = easeIO(clamp(u / 3));
  render3(c, AW.scene, cam({ pos: [lerp(60, 0, k), lerp(330, 380, k), lerp(380, 300, k)], at: [0, 100, -2600], fov: 46 }), { exposure: ex * 1.5, fx: lens(2500, G_NIGHT, { ap: .3, bloom: .12 }) });
  STORY(c, t, TL.AVANTI, 1e9);
} });
// ================= 13 · four giant demons round the city, one on every side =================
const GIANTS = [[0, -720], [720, 0], [0, 720], [-720, 0]];
SHOTS.push({ a: TL.FOUR, b: TL.RAN, xf: .3, draw(c, u, t) {
  reset(); const ex = AW.mood('night', { t, at: [0, 0, 0], shadow: 1500, bgK: .55, envK: .5, sun: 1.4, hemi: .3, fog: .00014 });
  AW.fires.set(t, 1.2, { cut: 7800 }); AW.army.set(t, 1); AW.army.march(t, .6 + R_(t, TL.FOUR - 2, TL.RAN) * .4);
  const a = lerp(.08, -.04, clamp(u / 4)), R0 = 1900;
  render3(c, AW.scene, cam({ pos: [Math.sin(a) * R0, 820, Math.cos(a) * R0], at: [0, 40, -300], fov: 62 }), { exposure: ex * 1.6, fx: lens(R0, G_NIGHT, { dof: 0, bloom: .1 }) });
  const on = (i) => R_(t, TL.GIANT - .4 + i * .32, TL.GIANT + .5 + i * .32);
  GIANTS.map(([x, z], i) => ({ i, p: ppm([x, 0, z]) })).sort((A, B) => A.p[2] - B.p[2]).forEach(({ i, p }) => { const k = on(i); if (k <= 0 || p[3] > 1) return;
    giant(c, p[0], p[1] + (1 - k) * p[2] * 160, p[2] * 480 / 1210, { t: t + i, a: k, flip: p[0] > 540, arms: i % 2 ? 'roar' : 'raise' }); });
  STORY(c, t, TL.AVANTI, 1e9);
} });
// ================= 14 · terrified people ran to the brothers =================
SHOTS.push({ a: TL.RAN, b: TL.ANSWER, xf: .25, draw(c, u, t) {
  reset(); const ex = nightCourt(t, { fire: 8 });
  render3(c, AW.scene, cam({ pos: B3(.6, 1.6, 8.5), at: B3(0, 2.4, -15), fov: 46 }), { exposure: ex * 1.15, fx: lens(12, G_FIRE, { ap: .8 }) });
  torchBokeh(c, t, 600, 1, { n: 90 });
  // people running in through the door toward us
  const r = lcg(4); for (let i = 0; i < 9; i++) { const st = TL.RAN + r() * 1.6, v = clamp((t - st) / 2.4); if (v <= 0) continue; const dx = (r() - .5) * 8, z = lerp(-15, 4, v);
    const p = ppm(B3(dx * (.4 + v * .6), .24, z)); if (p[3] > 1) continue; const bob = Math.abs(Math.sin((t - st) * 9)) * p[2] * .06;
    figure(c, (f) => { f.translate(p[0], p[1] - bob); const s = p[2] * 1.7 / 900; f.scale(s * (dx > 0 ? -1 : 1), s); rishi(f, { t, pose: 'stand', young: i % 3 > 0, staff: i % 3 === 0, col: '#0E080A' }); }, LT.sil); }
  // the brothers stand by the vedi
  [-1.5, -.5, .5, 1.5].forEach((dx, i) => { const p = ppm(B3(dx, .24, 1.2)); brother(c, p[0], p[1], p[2] * 1.65 / 1000, { t: t + i, pose: 'stand', lt: LT.fire }); });
  capBand(c); STORY(c, t, TL.AVANTI, 1e9);
} });
// ================= 15 · "we have no army, no weapons; Shiva alone is our refuge" =================
SHOTS.push({ a: TL.ANSWER, b: TL.PRAY, xf: .25, draw(c, u, t) {
  reset(); const ex = nightCourt(t, { fire: 8, fireAt: B3(0, 1.2, 2) });
  const k = easeIO(clamp(u / 6));
  render3(c, AW.scene, cam({ pos: LP3(B3(0, 1.05, 4.6), B3(0, 1.0, 3.8), k), at: B3(0, 1.35, -3), fov: 40 }), { exposure: ex * 1.1, fx: lens(4, G_FIRE, { ap: 1.2 }) });
  torchBokeh(c, t, 470, .8);
  [-2.1, -.7, .7, 2.1].forEach((dx, i) => { const p = ppm(B3(dx, .24, -1.9)); brother(c, p[0], p[1], p[2] * 1.65 / 1000, { t: t + i, pose: 'stand', lt: LT.fire }); });
  const [lx, ly] = toScreen3(LG), al = R_(t, TL.ALONE - .2, TL.ALONE + .6);
  glow(c, lx, ly, 200 + 120 * al, '#FFD08A', .05 + .25 * al); glow(c, lx, ly, 50, '#FFF4DC', .2 * al);
  stamp(c, t, TL.NOARMY, 'NO ARMY', 300, 600, { font: '400 76px Anton', col: CREAM, glow: 'rgba(0,0,0,.9)', rot: -.03, out: TL.ALONE });
  stamp(c, t, TL.NOWEAP, 'NO WEAPONS', 760, 700, { font: '400 76px Anton', col: CREAM, glow: 'rgba(0,0,0,.9)', rot: .03, out: TL.ALONE });
  capBand(c); STORY(c, t, TL.AVANTI, 1e9);
} });
// ================= 16 · and they sat down… to pray =================
SHOTS.push({ a: TL.PRAY, b: TL.KILL, xf: .35, draw(c, u, t) {
  reset(); const ex = nightCourt(t, { fire: 4 });
  const a = .6 + u * .05;
  render3(c, AW.scene, cam({ pos: [BX + Math.sin(a) * 4.4, 2.6, BZ + Math.cos(a) * 4.4], at: [BX, .7, BZ], fov: 40 }), { exposure: ex * 1.1, fx: lens(5.5, G_FIRE, { ap: 1 }) });
  seatedBrothers(c, t, { lt: LT.fire });
  capBand(c); STORY(c, t, TL.AVANTI, 1e9);
} });
// ================= 17 · "KILL THEM! BIND THEM!" (Dushana fills the doorway) =================
SHOTS.push({ a: TL.KILL, b: TL.HEAR, draw(c, u, t) {
  reset(); const ex = nightCourt(t, { fire: 60, fireAt: B3(0, 4, -13), fireCol: '#FF7A3A', fireR: 40 });
  const [sx, sy] = [TL.KILL + .35, TL.BIND].reduce((acc, a) => { const v = shakeAt(t, a, .8); return [acc[0] + v[0], acc[1] + v[1]]; }, [0, 0]);
  render3(c, AW.scene, cam({ pos: B3(-.3 + sx * .002, .95 + sy * .002, 5), at: B3(0, 5.5, -15), fov: 50 }), { exposure: ex * 1.1, fx: lens(4, G_FIRE, { ap: 1 }) });
  torchBokeh(c, t, 300, 1, { n: 90, size: 30 });
  const D = ppm(B3(0, .24, -16)); dushana(c, D[0], D[1] + 30, D[2] * 11 / 1150, { t, arms: 'point', expr: 'scream', lt: LT.demon });
  // the brothers from behind, still
  [-1.7, 1.7, 0].forEach((dx, i) => { const p = ppm(B3(dx, .24, i === 2 ? -1.75 : 0)); brother(c, p[0], p[1], p[2] * 1.0 / 498, { t: t + i, lt: LT.sil }); });
  dim(c, .1); capBand(c); STORY(c, t, TL.AVANTI, 1e9);
} });
// ================= 18 · they didn't even hear him (a lamp's flame, steady) =================
SHOTS.push({ a: TL.HEAR, b: TL.SPLIT, xf: .2, draw(c, u, t) {
  reset(); const ex = nightCourt(t, { fire: 20 });
  render3(c, AW.scene, cam({ pos: B3(-.7, 1.25, 4.5), at: B3(.1, .75, 0), fov: 30 }), { exposure: ex, fx: lens(4.4, G_FIRE, { ap: 1.6 }) });
  const p = ppm(B3(-.35, .24, 2.05)); brother(c, p[0], p[1], p[2] * 1.0 / 498, { t, lt: LT.sil });
  capBand(c); STORY(c, t, TL.AVANTI, 1e9);
} });
// ================= 19 · the ground beside the clay linga split open with a roar =================
SHOTS.push({ a: TL.SPLIT, b: TL.ROSE, draw(c, u, t) {
  reset(); const ck = R_(t, TL.SPLIT + .4, TL.SPLITW), op = R_(t, TL.SPLITW, TL.ROAR + .2), burst = TL.SPLITW;
  const ex = nightCourt(t, { fire: 40 + 900 * op, fireAt: B3(2.6, 2, .4), fireCol: '#FFC070', fireR: 40 });
  AW.chasm.set(t, { crack: ck, open: op, glow: op, beam: R_(t, TL.ROAR - .3, TL.ROAR + .3), age: t > burst ? t - burst : -1 });
  const [sx, sy] = shakeAt(t, burst, 1.4), [sx2, sy2] = shakeAt(t, TL.ROAR, 1);
  render3(c, AW.scene, cam({ pos: B3(-5.6 + (sx + sx2) * .004, 2.3 + (sy + sy2) * .004, 7.2), at: B3(1.6, .9, .2), fov: 44 }), { exposure: ex * 1.05, fx: lens(8, G_FIRE, { ap: .8, bloom: .14 }) });
  seatedBrothers(c, t, { lt: { ...LT.fire, rim: { col: '#FFE6B0', dx: 7, dy: -2, a: .5 + op * .5, blur: 1 } } });
  flashAt(c, t, burst, .7, '#FFE2B0', 4); flashAt(c, t, TL.ROAR, .5, '#FFF2D0', 4);
  capBand(c, .35); STORY(c, t, TL.AVANTI, 1e9);
} });
// ================= 20 · and from the chasm rose Shiva, in a terrifying form =================
SHOTS.push({ a: TL.ROSE, b: TL.IAM, draw(c, u, t) {
  reset(); const ex = nightCourt(t, { mood: 'burst', fire: 1300, fireAt: B3(2.6, 3, .4), fireCol: '#FFC070', fireR: 60, envK: .15 });
  AW.chasm.set(t, { crack: 1, open: 1, glow: 1, beam: 1 - R_(t, TL.ROSEW, TL.TERR) * .6, age: 3 });
  const k = easeIO(clamp(u / 3.2));
  render3(c, AW.scene, cam({ pos: B3(-7.8, .8, 11), at: B3(2.2, lerp(3, 5.5, k), 0), fov: 58 }), { exposure: ex, fx: lens(11, G_FIRE, { ap: .6, bloom: .16 }) });
  const P = ppm(CH), rise = easeOut(R_(t, TL.ROSE, TL.TERR + .3));
  c.save(); c.beginPath(); c.rect(0, 0, W, P[1] + 4); c.clip();
  mahakala(c, P[0], P[1] + P[2] * 11 * (1 - rise), P[2] * 9.5 / 1000, { t, fire: .6 + .4 * seg(t, TL.TERR - .3, TL.TERR + .3), third: seg(t, TL.TERR - .2, TL.TERR + .4) });
  c.restore();
  glow(c, P[0], P[1], 260, '#FFE2B0', .7); glow(c, P[0], P[1] + 40, 900, '#FF9A40', .35);
  seatedBrothers(c, t, { lt: LT.sil });
  flashAt(c, t, TL.ROSEW, .5, '#FFF2D0', 4);
  capBand(c, .35); STORY(c, t, TL.AVANTI, 1e9);
} });
// ================= 21 · "I am MAHAKALA." =================
SHOTS.push({ a: TL.IAM, b: TL.SOUND, xf: .15, draw(c, u, t) {
  sky(c, [[0, '#200604'], [960, '#5A1606'], [1920, '#140404']]);
  rays(c, 540, 760, { n: 18, len: 1500, w: 220, dir: -Math.PI / 2, spread: Math.PI * 2, col: '#FFB060', a: .35, t });
  glow(c, 540, 760, 1000, '#FF7A2A', .35);
  mahakalaHead(c, 540, 880 + u * 6, 4.6 + u * .1, { t, third: 1, look: [0, .15] });
  flashAt(c, t, TL.MAHAKALA, .35, '#FFE0B0', 4);
  capBand(c, .45); STORY(c, t, TL.AVANTI, 1e9);
} });
// ================= 22 · with a single sound… HUM (the shockwave over the city; the torches turn grey) =================
SHOTS.push({ a: TL.SOUND, b: TL.ASH, draw(c, u, t) {
  reset(); const hum = TL.HUM, h = R_(t, hum, hum + 1.2);
  const ex = AW.mood('night', { t, at: [0, 0, 0], shadow: 1500, bgK: .55, envK: .5, sun: 1.4, hemi: .3, fog: .00008 });
  AW.fires.set(t, 1.2, { cut: 7800 }); AW.army.set(t, 1 - h * .5, { grey: h }); AW.army.march(t, 1);
  AW.chasm.set(t, { crack: 1, open: 1, glow: 1, beam: .5, age: 3 });
  const [sx, sy] = shakeAt(t, hum, 1.5);
  render3(c, AW.scene, cam({ pos: [BX - 40 + sx * .1, 240 + sy * .1, BZ + 1500], at: [BX, 160, BZ - 400], fov: 56 }), { exposure: ex * 1.5, fx: lens(1000, G_FIRE, { dof: 0, bloom: .12 }) });
  const P = ppm(CH); mahakala(c, P[0], P[1], P[2] * 620 / 1000, { t, fire: 1, third: 1 });
  humBurst(c, t, hum, 540, 900);
  flashAt(c, t, hum, .75, '#FFF2D8', 3.5);
  capBand(c, .35); STORY(c, t, TL.AVANTI, 1e9);
} });
// ================= 23 · he burned Dushana and his army to ash (the rest fled) =================
SHOTS.push({ a: TL.ASH, b: TL.FLOW, xf: .2, draw(c, u, t) {
  reset(); const ex = AW.mood('night', { t, at: [0, 0, -1000], shadow: 3000, bgK: .55, envK: .5, sun: 1.4, hemi: .3, fog: .00012 });
  AW.fires.set(t, 1.2, { cut: 7800 }); AW.army.set(t, .5, { grey: 1 }); AW.army.march(t, 1, { flee: R_(t, TL.ASH + .4, TL.FLOW + 1.5) });
  render3(c, AW.scene, cam({ pos: [-300, 70, -500], at: [0, 160, -2600], fov: 46 }), { exposure: ex * 1.2, fx: lens(2500, G_NIGHT, { ap: .3 }) });
  const burn = R_(t, TL.ASH + .1, TL.ASHW + .3);
  if (burn < 1) dushana(c, 540, 1560, 1.1, { t, arms: 'up', expr: 'scream', lt: { ...LT.demon, tint: ['#FF8A3A', .3 + .5 * burn], alpha: 1 - burn } });
  ashes(c, t, TL.ASH + .1, 300, 780, 500, 1560, 1, 7);
  capBand(c, .35); STORY(c, t, TL.AVANTI, 1e9);
} });
// ================= 24 · the gods rained flowers; "ask for a boon" (morning) =================
SHOTS.push({ a: TL.FLOW, b: TL.ASKED, xf: .4, draw(c, u, t) {
  reset(); const ex = AW.mood('morning', { t, at: [BX, 0, BZ], shadow: 30, sunAt: [.85, .3, .3], rot: 1.2, lamps: .6 });
  AW.chasm.set(t, { crack: .5, open: .4, glow: .3, beam: 0, age: -1 });
  const k = easeIO(clamp(u / 3.5));
  render3(c, AW.scene, cam({ pos: LP3(B3(-5.5, 1.4, 14), B3(-4.8, 1.35, 13), k), at: B3(2.2, 3.4, 0), fov: 46 }), { exposure: ex, fx: lens(10, G_DAWN, { ap: .7 }) });
  const P = ppm(CH); mahakala(c, P[0], P[1], P[2] * 6.5 / 1000, { t, eyes: .85, third: .25, arm: t > TL.SAID ? 'abhaya' : 'down', wind: .4, lt: LT.morning, fire: 0, eyeGlow: 0 });
  orbPath(c, (v) => [lerp(BX - 200, BX - 2, v), lerp(220, 9, v), lerp(BZ - 300, BZ - 2, v)], R_(t, TL.FLOWW - .4, TL.SAID), '#9AC4FF', { r: 26 });
  orbPath(c, (v) => [lerp(BX + 260, BX + 6, v), lerp(240, 9, v), lerp(BZ - 260, BZ - 2, v)], R_(t, TL.FLOWW - .2, TL.SAID + .2), '#FFD890', { r: 26 });
  petals(c, t, TL.FLOWW - .5, 1, { n: 140 });
  seatedBrothers(c, t, { lt: LT.morning });
  capBand(c, .4); STORY(c, t, TL.AVANTI, 1e9);
} });
// ================= 25 · "stay here; protect everyone who comes to see you" (the brothers bow) =================
SHOTS.push({ a: TL.ASKED, b: TL.STAYED, xf: .3, draw(c, u, t) {
  reset(); const ex = AW.mood('morning', { t, at: [BX, 0, BZ], shadow: 30, sunAt: [.85, .3, .3], rot: 1.2, lamps: .6 });
  AW.chasm.set(t, { crack: .5, open: .4, glow: .3, beam: 0, age: -1 });
  render3(c, AW.scene, cam({ pos: B3(-3.6, .7, 8.5), at: B3(2.4, 3.6, -.5), fov: 50 }), { exposure: ex * .95, fx: lens(6, G_DAWN, { ap: .8 }) });
  const P = ppm(CH); mahakala(c, P[0], P[1], P[2] * 6.5 / 1000, { t, eyes: .7, third: .15, arm: 'abhaya', wind: .3, lt: LT.morning, fire: 0, eyeGlow: 0, look: [-.3, .5] });
  petals(c, t, TL.FLOW, .6, { n: 60, seed: 8 });
  [-1.6, -.5, .6].forEach((dx, i) => { const p = ppm(B3(dx, .24, 1.6 - i * .3)); brother(c, p[0], p[1], p[2] * 1.0 / 498, { t: t + i, lt: LT.morning }); });
  capBand(c, .45); STORY(c, t, TL.AVANTI, 1e9);
} });
// ================= 26 · and he stayed, right there, in the earth (the form becomes light, sinks into the chasm) =================
SHOTS.push({ a: TL.STAYED, b: TL.TODAY, xf: .3, draw(c, u, t) {
  reset(); const ex = AW.mood('morning', { t, at: [BX, 0, BZ], shadow: 30, sunAt: [.85, .3, .3], rot: 1.2, lamps: .6 });
  const sink = R_(t, TL.STAYEDW, TL.EARTHW + .3), dive = R_(t, TL.EARTHW - .4, TL.TODAY);
  AW.chasm.set(t, { crack: .5 * (1 - sink), open: .4, glow: .3 + sink * .7, beam: (1 - sink) * .9, age: -1 });
  render3(c, AW.scene, cam({ pos: LP3(B3(-4.5, 4, 11), [CH[0] + .01, 2.2, CH[2] + .05], dive), at: [CH[0], 0, CH[2]], fov: lerp(46, 40, dive) }), { exposure: ex, fx: lens(lerp(8, 2, dive), G_DAWN, { ap: .7 }) });
  const P = ppm(CH); if (sink < 1) mahakala(c, P[0], P[1] + P[2] * 7 * sink, P[2] * 6.5 / 1000, { t, eyes: .6, third: .1, arm: 'abhaya', wind: .2, lt: { ...LT.god, alpha: 1 - sink }, fire: 0, eyeGlow: 0 });
  glow(c, P[0], P[1], 300 + 600 * dive, '#FFF0D0', .4 + .6 * dive);
  flash(c, seg(t, TL.TODAY - .45, TL.TODAY), '#FFF6E8');
  capBand(c, .4); STORY(c, t, TL.AVANTI, TL.TODAY);
} });
// ================= 27 · to this day, Mahakal's sanctum lies below the ground =================
SHOTS.push({ a: TL.TODAY, b: TL.SORROW, draw(c, u, t) {
  reset(); const ex = TW.mood('sanctum', { t }); const k = easeOut(clamp(u / 3.2));
  render3(c, TW.scene, cam({ pos: LP3([3.2, -40 + 3.0, 3.9], [2.5, -40 + 2.0, 3.2], k), at: [0, -40 + .8, 0], fov: 56 }), { exposure: ex * 1.05, fx: lens(lerp(4.8, 3.2, k), G_FIRE, { ap: 1.2 }) });
  flash(c, 1 - seg(t, TL.TODAY, TL.TODAY + .5), '#FFF6E8');
  jTag(c, t, TL.BELOW - .1, TL.SORROW + .2, 'THE SANCTUM · BELOW THE GROUND', 540, 620, { align: 'center', size: 32, col: JCOL.teal });
  capBand(c); cornerTag(c, t, TL.TODAY + .2, 1e9, 'UJJAIN · TODAY', JCOL.teal);
} });
// ================= 28 · whoever sees him never knows sorrow, not even in a dream (the temple at dawn) =================
SHOTS.push({ a: TL.SORROW, b: TL.ASK, xf: .3, draw(c, u, t) {
  reset(); const ex = TW.mood('dawn', { t }); const k = easeIO(clamp(u / 4.8));
  render3(c, TW.scene, cam({ pos: LP3([20, 6, 95], [70, 60, 120], k), at: LP3([0, 22, 0], [0, 28, 0], k), fov: 44 }), { exposure: ex, fx: lens(110, G_DAWN, { ap: .6 }) });
  jTag(c, t, TL.SORROW + .3, TL.ASK + .1, 'THE ONLY ONE OF THE 12 THAT FACES SOUTH', 540, 610, { align: 'center', size: 28, col: JCOL.teal });
  if (t > TL.DREAM - .3) pin2(c, 'MAHAKALESHWAR', [0, 50, 0], t, TL.DREAM - .2, TL.ASK + .2, { dy: -150, sub: 'Ujjain, Madhya Pradesh', font: '700 56px Cinzel' });
  capBand(c); cornerTag(c, t, -1, 1e9, 'UJJAIN · TODAY', JCOL.teal);
} });
// ================= 29 · have you stood before Mahakal? write JAI MAHAKAL (blue hour) =================
SHOTS.push({ a: TL.ASK, b: TL.NEXT, xf: .3, draw(c, u, t) {
  reset(); const ex = TW.mood('blue', { t }); const a = lerp(.5, .3, clamp(u / 4)), R0 = 120;
  render3(c, TW.scene, cam({ pos: [Math.cos(a) * R0, 30, Math.sin(a) * R0], at: [0, 24, 0], fov: 44 }), { exposure: ex, fx: lens(R0, G_BLUE, { ap: .5 }) });
  if (t > TL.JAI - .1) sticker(c, t, TL.JAI, 'JAI MAHAKAL', 540, 1110, { size: 76, col: '#F15A24' });
  capBand(c);
} });
// ================= 30 · next: Omkareshwar =================
SHOTS.push({ a: TL.NEXT, b: TL.CARD, xf: .25, draw(c, u, t) {
  reset(); const ex = duskIndia({ exposure: .9 }); I3.border.set(1, 2.4, .5);
  PIL.forEach((p, i) => p.set(t, i < 3 ? .4 : .12)); P_OMK.set(t, R_(t, TL.OMK - .2, TL.OMK + .3));
  render3(c, I3.scene, indiaCam({ lon: 76.2, lat: 22.4, zoom: .5 }), { exposure: ex * 1.15 });
  pin3(c, 'OMKARESHWAR', I3.at(JL[3].lon, JL[3].lat), t, TL.OMK - .05, { size: 46, dy: -90, col: GOLD, spacing: 4 });
  sticker(c, t, TL.NEXT + .1, 'NEXT', 540, 1110, { size: 70, col: '#C8281E' });
} });
// ================= 31 · the card =================
SHOTS.push({ a: TL.CARD, b: PROJECT.duration + 1, xf: .3, draw(c, u, t) { seriesCard(c, u, t, { next: 'EPISODE 6 · OMKARESHWAR · NEXT' }); } });
