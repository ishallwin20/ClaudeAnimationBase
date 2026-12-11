// ked.js: 12 JYOTIRLINGAS Episode 7, KEDARNATH I: "SHIVA ran away… from the PANDAVAS. They grabbed his TAIL… and his
// HEAD came out in NEPAL."
// Shiva Purana, Kotirudra Samhita 19 (J. L. Shastri): seeing the Pandavas, Shiva took the form of a buffalo by his maya
// and ran (19.13); caught, he stood with his face bent down; they held his tail and implored him again and again (19.14);
// his head went to Nayapala (Nepal) (19.15); he asked them to worship him in that form (19.16). Before that: Nara and
// Narayana worshipped an earthen linga at Badarikashrama; Shiva came to it every day; offered a boon, they asked "stay here
// in your own form and accept the devotion of your devotees"; he stayed at Kedara as Kedareshwara (19.1–9). Later
// tellings (tagged): the Pandavas came for forgiveness after Kurukshetra; the bull; the Panch Kedar (Wikipedia: Kedarnath
// Temple, Panch Kedar). Today: 3,583 m, the trek from Gaurikund, six months under snow, the deity carried to Ukhimath;
// Adi Shankara (tradition). The Devasthanam Act, 2019–2021 (Wikipedia, from Pennington 2025). Tease: 2013 and the rock.
// Ask: BULL or BUFFALO. The worlds are ked_sets.js; the cast and 2D ked_props.js.
LOOK.bloom = .03; LOOK.grain = .07; LOOK.vignette = .8;
Object.assign(CAP, { font: 'Oswald', weight: 600, size: 60, maxW: 900, x: 540, gold: '#FFC65A', lit: '#FFF6E6', dim: .3 });
const CAPY = 1330;
const capSize = (k) => { if (k.size) return k.size; const m = Math.max(...k.text.replace(/\*/g, '').split('|').map(l => l.trim().length)); return m > 40 ? 47 : m > 34 ? 52 : undefined; };
VO.caps.forEach((k, i) => say(i ? k.a : -1, k.b, k.text, { at: i ? k.at : k.at.map(() => -1), y: k.y ?? CAPY, size: capSize(k) }));

PICS.ashCover = Object.assign(new Image(), { src: 'assets/rk/ashwatthama_cover.jpg' });
// the real temple (Wikimedia Commons): 1882, Geological Survey of India, public domain; today, Photos Worldwide, CC0
PICS.k1882 = Object.assign(new Image(), { src: 'assets/ked/1882.jpg' }); PICS.kNow = Object.assign(new Image(), { src: 'assets/ked/majestic.jpg' });
['night2', 'evening', 'dawn', 'day'].forEach(n => env3(new THREE.Scene(), n, { bg: true }));
const KW = kdWorld3(), RW = khWorld3(), I3 = india3();
const NEP = [85.3486, 27.7105];   // Pashupatinath, Kathmandu
const P_KED = pillar3(I3.scene, I3.at(JL[4].lon, JL[4].lat), { h: 150, r: 3.2, col: '#FFD890' });
const P_NEP = pillar3(I3.scene, I3.at(...NEP), { h: 150, r: 3.2, col: '#FFD890' });
const PIL = JL.map(s => pillar3(I3.scene, I3.at(s.lon, s.lat), { h: 70, r: 2.2, col: '#FFC860' }));
// the line under the Himalaya, Kedarnath → Kathmandu (along the range: a gentle arc north of the straight line)
const ROUTE = (() => { const a = [JL[4].lon, JL[4].lat], b = NEP, pts = []; for (let i = 0; i <= 80; i++) { const u = i / 80, lon = lerp(a[0], b[0], u), lat = lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * .45; pts.push(I3.at(lon, lat, .6)); } return line3(I3.scene, pts, { col: '#FFD27A', add: true, core: .8 }); })();
// Uttarakhand's temples under one board (illustrative dots; the four Char Dham named)
const UK = (() => { const R = lcg(19), d = []; for (let i = 0; i < 49; i++) d.push([78.1 + R() * 2.3, 29.6 + R() * 1.4]); return d; })();
const CHAR = [['KEDARNATH', 79.0669, 30.7352], ['BADRINATH', 79.4938, 30.7433], ['GANGOTRI', 78.9415, 30.9947], ['YAMUNOTRI', 78.451, 31.014]];
const DEHRA = [78.03, 30.32];

// ---------- the lens, the cameras ----------
const G_GOLD = { sh: '#24405A', hi: '#FFB070', split: .16, contrast: 1.16 }, G_DAWN = { sh: '#2A3A5A', hi: '#FFD0A0', split: .12, contrast: 1.12 };
const G_NIGHT = { sh: '#0A1230', hi: '#FFB070', split: .22, contrast: 1.14 }, G_DUSK = { sh: '#1A1030', hi: '#FF9A60', split: .22, contrast: 1.18 };
const G_SNOW = { sh: '#1A2A4A', hi: '#FFE0C0', split: .14, contrast: 1.1 }, G_BLUE = { sh: '#10284A', hi: '#FFC080', split: .22, contrast: 1.1 };
const lens = (focus, g = G_GOLD, o = {}) => ({ dof: o.dof === 0 ? undefined : { focus, aperture: o.ap ?? 1.1, max: 12, nearK: .6 }, bloom: { k: o.bloom ?? .06, thresh: 1.6, knee: .6, radius: 1 }, ca: .0012,
  grade: { contrast: g.contrast, sat: o.sat ?? 1.02, temp: 0, tint: 0, lift: 0, gamma: 1, gain: o.gain ?? 1, shadows: g.sh, highlights: g.hi, split: g.split } });
const cam = (o) => { CAM3.near = o.near ?? .3; CAM3.far = o.far ?? 90000; return cam3(o); };
const LP3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const above = ([x, y, z], clear = 3) => [x, Math.max(y, KT.h(x, z) + clear), z];
const aboveR = ([x, y, z], clear = 20) => { const lon = KD.lon + x / KR.kx, lat = KD.lat - z / KR.kz; return [x, Math.max(y, KR.y(KHD.at(lon, lat)) + clear), z]; };
const STORY = (c, t, a, b) => cornerTag(c, t, a, b, 'SHIVA PURANA · KOTIRUDRA 19', JCOL.gold);
const LATER = (c, t, a, b) => cornerTag(c, t, a, b, 'LATER TELLING', JCOL.red);
const HIST = (c, t, a, b) => cornerTag(c, t, a, b, 'HISTORY · 2019–2021', JCOL.teal);
const reset = () => {
  PIL.forEach(p => p.set(0, 0)); P_KED.set(0, 0); P_NEP.set(0, 0); ROUTE.set(0); I3.border.set(0);
  for (const k in RW.pil) RW.pil[k].set(0, 0); KW.humpPillar.set(0, 0);
};
const indiaCam = (o = {}) => { CAM3.far = 12000; CAM3.near = 2; const c = I3.at(o.lon ?? 80, o.lat ?? 21); const off = o.off ?? 0; return cam3({ pos: [c[0], 680 * (o.zoom || 1), c[2] + (o.back ?? 330) * (o.zoom || 1) + off], at: [c[0], 0, c[2] + off], fov: 44 }); };
const duskIndia = (o = {}) => I3.mood('dusk', { focus: 0, sun: 1.8, hemi: .35, exposure: .95, sunAt: [-.6, .35, .5], at: I3.at(82, 29), shadow: 200, ...o });
const nightIndia = (o = {}) => I3.mood('night', { focus: 0, exposure: 1.1, at: I3.at(80, 29), ...o });
// screen point of a Kedar range place (khWorld3)
const rp = (k, lift = 0) => { const p = RW.P[k]; return [p[0], p[1] + lift, p[2]]; };
const photoBg = (c) => { sky2(c, '#0C0A08', '#1E160C', '#08060A'); glow(c, 540, 880, 760, '#FFB050', .2); };
// the hook's valley: snow at dusk, the sun behind the west wall
const HOOKMOOD = (t, o = {}) => KW.mood('night', { t, ancient: true, hump: false, snow: .75, sunDir: [-.5, .5, .4], sun: 1.1, envK: .55, hemi: .25, bgK: .7, rot: 1.2, fog: .00009, exposure: 1.15, ...o });

// ================= 1 · the hook: the buffalo runs, five shadows behind (frame 0: mid-gallop, caption up) =================
SHOTS.push({ a: 0, b: TL.GRAB, draw(c, u, t) {
  reset(); const ex = HOOKMOOD(t);
  const k = clamp(t / TL.GRAB);
  render3(c, KW.scene, cam({ pos: above([lerp(160, 120, k), 6, lerp(160, 40, k)], 4), at: [-900, lerp(260, 240, k), lerp(-80, -200, k)], fov: 48 }), { exposure: ex, fx: lens(400, G_NIGHT, { dof: 0, bloom: .14 }) });
  const gy = 1215, bx = lerp(430, 700, k);
  // the five, behind: running after him
  for (let i = 0; i < 5; i++) { const x = bx - 470 - i * 95 + Math.sin(i * 2.1) * 20, s = .3 - i * .018; pandava(c, x, gy + 6 - i * 10, s, { i, flip: true, joints: runJ(t * 11 + i * 1.3), prop: i === 0 ? undefined : false, lt: LT.snow }); if (i % 2) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x - 40 * s * 10 * .1, gy - 700 * s, 70, '#FFB050', .7); c.restore(); } }
  buffalo(c, bx, gy + 4, .78, { t, run: t * 2.3, inner: .9 });
  snowfall(c, t, .45, { wind: 160, size: 1.2 });
  // kicked snow at his hooves
  c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const a = (t * 3 + i / 14) % 1; glow(c, bx - 120 - a * 300, gy - 10 - a * 60 * Math.sin(i), 30 + a * 50, '#DDE6FF', .25 * (1 - a)); } c.restore();
  capBand(c, .5);
  cornerTag(c, t, -1, TL.GRAB, '12 JYOTIRLINGAS · KEDARNATH', JCOL.gold);
} });
// ================= 2 · they grabbed his tail… he goes head-first into the earth =================
SHOTS.push({ a: TL.GRAB, b: TL.HEADW - .15, draw(c, u, t) {
  reset(); const ex = HOOKMOOD(t, { humpGlow: 0 });
  render3(c, KW.scene, cam({ pos: above([60, 3, 40], 2.2), at: [-900, 190, -60], fov: 40 }), { exposure: ex, fx: lens(300, G_NIGHT, { dof: 0, bloom: .14 }) });
  const gy = 1260, dive = easeIO(R_(t, TL.TAILW - .1, TL.HEADW - .1)), [sx, sy] = shakeAt(t, TL.TAILW + .25, 1);
  c.save(); c.translate(sx, sy);
  // Bhima lunges in from the left; his hand closes on the tail
  const lx = lerp(-60, 170, easeOut(R_(t, TL.GRAB, TL.TAILW + .1)));
  buffalo(c, 600 + dive * 60, gy + dive * 330, 1.05, { t, run: TL.GRAB * 2.3 + (t - TL.GRAB) * 2.3 * (1 - dive), pitch: dive * 1.05, groundY: gy + 6, inner: .9 + dive });
  pandava(c, lx + 60, gy + 30, .62, { i: 0, flip: true, joints: { ...SIL_POSE.smash, fa: [[-220, -560], [-360, -520]], ba: [[-160, -560], [-300, -500]], neck: [-120, -680] }, prop: false, lt: LT.silL });
  burst(c, 800 + dive * 40, gy, R_(t, TL.TAILW + .15, TL.HEADW + .4), 1.1);
  c.restore();
  snowfall(c, t, .4, { wind: 160, size: 1.3 });
  if (t > TL.TAILW + .2) flashAt(c, t, TL.TAILW + .25, .35, '#E8EEFF', 8);
  capBand(c, .5);
} });
// ================= 3 · …and his head came out in Nepal (the line under the Himalaya; the pillar in Kathmandu) =================
SHOTS.push({ a: TL.HEADW - .15, b: TL.IDENT, xf: .12, draw(c, u, t) {
  reset(); const ex = duskIndia();
  const run = easeIO(R_(t, TL.HEADW - .1, TL.NEPW + .05));
  P_KED.set(t, 1); ROUTE.set(run, 1.6, 1); P_NEP.set(t, R_(t, TL.NEPW - .15, TL.NEPW + .35));
  const k = R_(t, TL.HEADW - .15, TL.IDENT + .3);
  render3(c, I3.scene, indiaCam({ lon: lerp(81.4, 82.4, k), lat: lerp(28.9, 28.6, k), zoom: lerp(.34, .38, k), back: 260 }), { exposure: ex * 1.1 });
  // the head's light racing along under the range
  if (run > 0 && run < 1) { const lon = lerp(JL[4].lon, NEP[0], run), lat = lerp(JL[4].lat, NEP[1], run) + Math.sin(run * Math.PI) * .45, [x, y] = toScreen3(I3.at(lon, lat, 1)); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y, 120, '#FFD27A', .8); glow(c, x, y, 30, '#FFFFFF', .9); c.restore(); }
  flashAt(c, t, TL.NEPW, .5, '#FFE6B8', 6);
  pin3(c, 'KEDARNATH', I3.at(JL[4].lon, JL[4].lat), t, TL.HEADW - .1, { size: 40, dy: -80, col: GOLD, spacing: 3 });
  pin3(c, 'NEPAL', I3.at(...NEP), t, TL.NEPW - .05, { size: 64, dy: -95, col: GOLD, spacing: 5 });
  capBand(c, .5);
} });
// ================= 4 · what stayed behind… is Kedarnath (in to the pillar; 5 OF 12) =================
SHOTS.push({ a: TL.IDENT, b: TL.SAW, xf: .1, draw(c, u, t) {
  reset(); const ex = duskIndia(); I3.border.set(1, 1.4, .45);
  PIL.forEach((p, i) => p.set(t, i === 4 ? 0 : .22)); P_KED.set(t, 1); P_NEP.set(t, .55); ROUTE.set(1, 1.2, .45);
  const k = easeIO(R_(t, TL.IDENT, TL.SAW + .3));
  render3(c, I3.scene, indiaCam({ lon: lerp(82.4, 79.3, k), lat: lerp(28.6, 29.9, k), zoom: lerp(.38, .2, k), back: 260 }), { exposure: ex * 1.1 });
  flashAt(c, t, TL.KEDW - .05, .45, '#FFE6B8', 5);
  goldName(c, t, TL.KEDW - .1, TL.SAW + .2, 'KEDARNATH', 'JYOTIRLINGA 5 OF 12', 940, { size: 96 });
  cornerTag(c, t, -1, TL.SAW, '12 JYOTIRLINGAS · EPISODE 7', JCOL.gold);
} });
// ================= 5 · when Shiva saw the Pandavas coming, he took the form of a buffalo… and ran =================
SHOTS.push({ a: TL.SAW, b: TL.CAUGHT, xf: .3, draw(c, u, t) {
  reset(); const ex = KW.mood('dusk', { t, ancient: true, hump: false, snow: .75, sunDir: [-.95, .1, .3], sun: 1.8, envK: .35, fog: .00012, exposure: .7 });
  const k = easeIO(clamp(u / 4.5));
  render3(c, KW.scene, cam({ pos: above([lerp(40, 20, k), 14, lerp(380, 340, k)], 10), at: [-30, 120, -600], fov: 50 }), { exposure: ex, fx: lens(800, G_DUSK, { dof: 0, bloom: .1 }) });
  // the five walking up the valley (left, small); the buffalo on the rise ahead, looking back, then away
  const ran = R_(t, TL.RANW - .2, TL.RANW + .9), gy = 1180;
  for (let i = 0; i < 5; i++) pandava(c, 150 + i * 70 - (i % 2) * 20, gy + 40 + (i % 2) * 14, .2, { i, flip: true, joints: runJ(t * 4 + i, .35), lt: LT.silL });
  const bx = lerp(740, 1300, ran), by = lerp(1060, 1010, ran);
  buffalo(c, bx, by, .36, { t, run: ran > 0 ? t * 2.4 : 0, flip: ran <= .02, inner: .6 + .6 * R_(t, TL.BUFW - .3, TL.BUFW + .2), lt: LT.silL });
  if (t < TL.BUFW + .4) flashAt(c, t, TL.BUFW - .05, .25, '#FFE6B8', 6);
  if (t > TL.BUFW) jTag(c, t, TL.BUFW, TL.CAUGHT + .1, '“THE FORM OF A BUFFALO” · 19.13', 540, 620, { align: 'center', size: 30, col: JCOL.gold });
  snowfall(c, t, .3, { wind: 60 });
  capBand(c); STORY(c, t, TL.SAW, 1e9);
} });
// ================= 6 · they caught him; head bent down; they held his tail and begged, again and again =================
SHOTS.push({ a: TL.CAUGHT, b: TL.NEPAL, xf: .25, draw(c, u, t) {
  reset(); const ex = KW.mood('blue', { t, ancient: true, hump: false, snow: .75, sunDir: [-.9, .1, .4], envK: .3, bgK: .5, fog: .00012, exposure: .7 });
  const k = easeIO(clamp(u / 5));
  render3(c, KW.scene, cam({ pos: above([lerp(18, 14, k), 2.4, lerp(22, 18, k)], 1.6), at: [-40, 8, -120], fov: 46 }), { exposure: ex * 1.05, fx: lens(40, G_BLUE, { dof: 0, bloom: .14 }) });
  const gy = 1250, down = easeIO(R_(t, TL.CAUGHTW, TL.DOWNW + .3));
  buffalo(c, 470, gy + down * 120, .78, { t, run: 0, pitch: down * .45, groundY: gy + 8, inner: 1.2 });
  // Bhima holding the tail (left); the others kneeling, hands joined, begging
  pandava(c, 105, gy + 20, .48, { i: 0, flip: true, joints: { ...SIL_POSE.stand, fa: [[-70, -580], [-120, -500]], ba: [[-50, -580], [-110, -520]], tilt: .2 }, prop: false, lt: LT.snow });
  const beg = R_(t, TL.HELD, TL.HELD + .6);
  [[905, .3, 1], [985, .28, 2], [1055, .26, 3], [30, .3, 4]].forEach(([x, s, i]) => pandava(c, x, gy + 28, s, { i, flip: x < 540, pose: 'kneel', joints: beg > 0 ? { ...SIL_POSE.kneel, fa: [[-90, -470], [-60 + 10 * Math.sin(t * 3 + i), -560 - 20 * beg]], ba: [[-40, -470], [-50 + 10 * Math.sin(t * 3 + i), -560 - 20 * beg]], tilt: .3 } : undefined, prop: false, lt: LT.snow }));
  if (t > TL.DOWNW) jTag(c, t, TL.DOWNW, TL.HELD + .1, 'FACE BENT DOWN · 19.14', 540, 620, { align: 'center', size: 30, col: JCOL.gold });
  if (t > TL.HELD) jTag(c, t, TL.HELD, TL.NEPAL + .1, 'THEY HELD HIS TAIL · 19.14', 540, 620, { align: 'center', size: 30, col: JCOL.gold });
  snowfall(c, t, .35, { wind: 30 });
  capBand(c); STORY(c, t, TL.SAW, 1e9);
} });
// ================= 7 · his head went far away, to Nepal (the map); what stayed here, he asked them to worship (the rock) =================
SHOTS.push({ a: TL.NEPAL, b: TL.STAYH, xf: .25, draw(c, u, t) {
  reset(); const ex = nightIndia(); P_KED.set(t, 1); P_NEP.set(t, R_(t, TL.NEPW2 - .4, TL.NEPW2 + .2)); ROUTE.set(easeIO(R_(t, TL.NEPAL, TL.NEPW2)), 1.5, 1);
  render3(c, I3.scene, indiaCam({ lon: 82.2, lat: 28.6, zoom: .36 + u * .006, back: 240 }), { exposure: ex });
  flashAt(c, t, TL.NEPW2, .4, '#FFE6B8', 6);
  pin3(c, 'KEDARNATH', I3.at(JL[4].lon, JL[4].lat), t, TL.NEPAL, { size: 40, dy: -80, col: GOLD, spacing: 3 });
  pin3(c, 'NEPAL', I3.at(...NEP), t, TL.NEPW2 - .05, { size: 64, dy: -95, col: GOLD, spacing: 5 });
  if (t > TL.NEPW2 + .2) jTag(c, t, TL.NEPW2 + .2, TL.STAYH + .1, '“NAYAPALA” · 19.15', 540, 620, { align: 'center', size: 30, col: JCOL.gold });
  capBand(c); STORY(c, t, TL.SAW, 1e9);
} });
SHOTS.push({ a: TL.STAYH, b: TL.BULL, xf: .3, draw(c, u, t) {
  reset(); const g = R_(t, TL.STAYH, TL.WORSHIPW + .2);
  const ex = KW.mood('night', { t, ancient: true, hump: true, humpGlow: .35 + .65 * g, snow: .75, sun: .8, envK: .4, hemi: .2, bgK: .6, center: [0, 0, -8], shadow: 30 });
  KW.humpPillar.set(t, R_(t, TL.WORSHIPW - .3, TL.WORSHIPW + .6) * .7);
  const k = easeIO(clamp(u / 2.8));
  render3(c, KW.scene, cam({ pos: [lerp(9, 7, k), lerp(3, 2.4, k), lerp(4, 2, k) - 8 + 8], at: [0, 1.2, -8], fov: 42 }), { exposure: ex * 1.2, fx: lens(9, G_NIGHT, { ap: .8, bloom: .2 }) });
  const bow = R_(t, TL.WORSHIPW - .4, TL.WORSHIPW + .3);
  [[140, .34, 0, true], [270, .3, 1, true], [810, .32, 2, false], [940, .3, 3, false], [60, .28, 4, true]].forEach(([x, s, i, fl]) => pandava(c, x, 1290, s, { i, flip: fl, pose: bow > .5 ? 'sitBow' : 'kneel', prop: false, lt: { ...LT.sil, edge: { col: '#FFD27A', w: 2.4, a: .9 } } }));
  if (t > TL.WORSHIPW) jTag(c, t, TL.WORSHIPW, TL.BULL + .1, 'WORSHIP ME IN THIS FORM · 19.16', 540, 620, { align: 'center', size: 30, col: JCOL.gold });
  snowfall(c, t, .25, { wind: 20 });
  capBand(c); STORY(c, t, TL.SAW, 1e9);
} });
// ================= 8 · myth bust: most of us were told it was a bull… the Shiva Purana says a buffalo =================
SHOTS.push({ a: TL.BULL, b: TL.BUFF, xf: .15, draw(c, u, t) {
  sky2(c, '#0C0608', '#1A0C0A', '#060404'); glow(c, 540, 980, 700, '#C8602A', .18);
  bullSil(c, 560, 1180, .62, { t });
  if (t > TL.BULLW + .1) { const a = R_(t, TL.BULLW + .1, TL.BULLW + .35); c.save(); c.strokeStyle = `rgba(220,40,30,${a})`; c.lineWidth = 34; c.lineCap = 'round'; c.shadowColor = 'rgba(255,40,20,.6)'; c.shadowBlur = 30;
    c.beginPath(); c.moveTo(260, 720); c.lineTo(lerp(260, 840, a), lerp(720, 1180, a)); c.moveTo(840, 720); c.lineTo(lerp(840, 260, a), lerp(720, 1180, a)); c.stroke(); c.restore(); }
  stamp(c, t, TL.BULLW - .05, 'BULL?', 540, 640, { font: '400 120px Anton', col: '#F4EEE4', glow: 'rgba(0,0,0,.8)' });
  capBand(c, .4); cornerTag(c, t, TL.BULL, 1e9, 'MYTH BUST', JCOL.red);
} });
SHOTS.push({ a: TL.BUFF, b: TL.WHY, xf: .2, draw(c, u, t) {
  sky2(c, '#140C04', '#3A2208', '#0C0804'); glow(c, 540, 960, 820, '#FFB040', .3 * R_(t, TL.BUFF, TL.BUFFW));
  const z = 1 + u * .03; c.save(); c.translate(540, 1000); c.scale(z, z); c.translate(-540, -1000);
  buffalo(c, 470, 1190, .95, { t, run: 0, inner: 1.4, lt: { tint: ['#1A0C02', .85], edge: { col: '#FFD27A', w: 3.4, a: 1 }, rim: { col: '#FFF0C8', dx: 0, dy: -6, a: 1, blur: 2 } } });
  c.restore();
  stamp(c, t, TL.BUFFW - .05, 'BUFFALO', 540, 640, { font: '400 140px Anton', col: '#FFC65A', glow: 'rgba(255,160,40,.7)' });
  if (t > TL.BUFFW + .3) jTag(c, t, TL.BUFFW + .3, TL.WHY + .1, 'SHIVA PURANA · KOTIRUDRA 19.13', 540, 760, { align: 'center', size: 30, col: JCOL.gold });
  capBand(c, .4); cornerTag(c, t, TL.BULL, 1e9, 'MYTH BUST', JCOL.red);
} });
// ================= 9 · later tellings: they came for forgiveness, after Kurukshetra (the field at dusk; the five walk away) =================
SHOTS.push({ a: TL.WHY, b: TL.PANCH, xf: .25, draw(c, u, t) {
  sky2(c, '#1A0A10', '#8A3A1E', '#2A100A'); glow(c, 760, 1020, 700, '#FF7A30', .35);
  c.save(); c.globalAlpha = .9; for (let i = 0; i < 9; i++) { const r = lcg(30 + i); fillPath(c, `M ${-50 + i * 140} 1200 C ${i * 140} ${1000 - r() * 200} ${60 + i * 140} ${900 - r() * 300} ${120 + i * 140 + Math.sin(t * .3 + i) * 30} ${700 - r() * 300} L ${200 + i * 140} 1200 Z`, 'rgba(40,20,18,.35)'); } c.restore();
  fillPath(c, 'M 0 1180 C 300 1160 700 1170 1080 1150 L 1080 1920 L 0 1920 Z', '#120806');
  [[200, 1180, 90, .6], [420, 1200, 70, 1.9], [860, 1175, 110, 3.3], [660, 1210, 60, .4]].forEach(([x, y, r, a]) => { c.save(); c.translate(x, y); c.rotate(a); wheel(c, 0, 0, r, { col: '#1A0E0A', iron: '#0C0808' }); c.restore(); });
  for (let i = 0; i < 6; i++) { const x = 140 + i * 160, s = .4 + .2 * Math.sin(i); c.save(); c.translate(x, 1180); c.rotate(-.5 + i * .2); fillPath(c, 'M -4 0 L 4 0 L 2 -260 L -2 -260 Z', '#0C0606'); c.restore(); }   // broken spears
  const wk = clamp(u / 3.4);
  for (let i = 0; i < 5; i++) pandava(c, lerp(560, 640, wk) + i * 62, 1190 - i * 6, .2 - i * .01, { i, flip: true, joints: runJ(t * 4 + i * 1.2, .3), lt: { ...LT.sil, edge: { col: '#FF9A50', w: 2, a: .8 } } });
  c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 30; i++) { const r = lcg(i + 5), x = r() * 1080, y = 1200 - ((t * 40 * (.5 + r())) + r() * 700) % 700; glow(c, x, y, 8, '#FF9A40', .5); } c.restore();
  if (t > TL.KURUW - .1) jTag(c, t, TL.KURUW - .1, TL.PANCH + .1, 'KURUKSHETRA · AFTER THE WAR', 540, 620, { align: 'center', size: 30, col: '#FF9A60' });
  capBand(c, .42); LATER(c, t, TL.WHY, 1e9);
} });
// ================= 10 · the rest of him rose on four more mountains: the Panch Kedar (the real range from above) =================
const PK = [['kedarnath', 'KEDARNATH', 'his back'], ['madhya', 'MADHYAMAHESHWAR', 'navel'], ['tungnath', 'TUNGNATH', 'arms'], ['rudranath', 'RUDRANATH', 'face'], ['kalpeshwar', 'KALPESHWAR', 'hair']];
SHOTS.push({ a: TL.PANCH, b: TL.NARA, xf: .3, draw(c, u, t) {
  reset(); const ex = RW.mood('dusk', { t, snow: .15, sunDir: [-.9, .22, .25], center: rp('madhya'), envK: .6, bgK: .8, fog: .00009 });
  const D = [.89, .46], Pp = [-.46, .89], C = [1700 + 880 * Pp[0], 0, 880 + 880 * Pp[1]], k = easeIO(clamp(u / 4.4)), back = lerp(5200, 4800, k);
  render3(c, RW.scene, cam({ pos: [C[0] + D[0] * back, lerp(5200, 4800, k), C[2] + D[1] * back], at: [C[0] - D[0] * 300, 0, C[2] - D[1] * 300], fov: 46, near: 50 }), { exposure: ex * .85, fx: lens(4000, G_DUSK, { dof: 0, bloom: .12 }) });
  PK.forEach(([key, name, part], i) => {
    const at = i === 0 ? TL.PANCH : TL.FOURW - .3 + i * .42; RW.pil[key].set(t, R_(t, at, at + .5));
    if (t > at + .2) { const [x, y] = toScreen3(rp(key, 20)); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y, 80, '#FFD27A', .6 * R_(t, at, at + .4)); c.restore();
      const left = x > 620, dy = [-110, 70, 90, -110, -90][i];
      textA(c, name, x + (left ? -20 : 20), y + dy, '700 34px Cinzel', GOLD, left ? 'right' : 'left', t - at - .2);
      textA(c, part, x + (left ? -20 : 20), y + dy + 38, 'italic 30px Marcellus', CREAM, left ? 'right' : 'left', 1, R_(t, at + .3, at + .6)); }
  });
  if (t > TL.PKW - .1) { const a = R_(t, TL.PKW - .1, TL.PKW + .3); text(c, 'PANCH KEDAR', 540, 640, '900 84px Cinzel', GOLD, { pop: t - TL.PKW + .1, spacing: 8, alpha: a, glow: ['rgba(10,6,2,.95)', 24] }); }
  capBand(c); LATER(c, t, TL.WHY, 1e9);
} });
// ================= 11 · but Shiva was here long before: Nara and Narayana at Badarikashrama, a Shivling of clay, Shiva came every day =================
SHOTS.push({ a: TL.NARA, b: TL.BOON, xf: .35, draw(c, u, t) {
  reset(); const day = R_(t, TL.CLAY + .3, TL.BOON - .2), ph = day * 4 * TAU;
  const az = -1.2 + ph, sd = [Math.cos(az) * .9, .22 + .3 * Math.max(0, Math.sin(ph * .5 + .4)), Math.sin(az) * .5 - .2];
  const ex = RW.mood('dawn', { t, snow: .3, sunDir: day > 0 && day < 1 ? sd : [.9, .12, .2], center: rp('badrinath'), envK: .7, fog: .00005 });
  const B = RW.P.badrinath, k = easeIO(clamp(u / 7));
  render3(c, RW.scene, cam({ pos: aboveR([B[0] - 20, B[1] + lerp(14, 22, k), B[2] + 320], 8), at: [B[0] + 10, B[1] + 160, B[2] - 600], fov: 50, near: 2 }), { exposure: ex * (1 - .25 * Math.max(0, -Math.sin(ph))), fx: lens(3000, G_DAWN, { dof: 0, bloom: .1 }) });
  dim(c, day > 0 && day < 1 ? .25 * Math.max(0, -Math.sin(ph)) : 0);
  // the clay linga between the two sages; each day a light comes down to it
  const lk = R_(t, TL.CLAYW - .5, TL.CLAYW + .3), dk = day > 0 && day < 1 ? Math.max(0, Math.sin(ph * 1)) : 0;
  if (lk > 0) clayLinga(c, 540, 1240, 1.1 * lk, { glow: .4 + dk });
  if (t > TL.EVERYW - .6 && day < 1) { const f = (day * 4) % 1; orbFly(c, f, 540, 300, 540, 1110, '#FFE2A0', { arc: 0, r: 26 }); }
  sage(c, 330, 1250, .5, { t, flip: true }); sage(c, 750, 1250, .5, { t });
  name2(c, 'NARA', 330, 1310 - 360, t, TL.NARAW - .05); name2(c, 'NARAYANA', 750, 1310 - 360, t, TL.NARAW + .45);
  if (t > TL.NARA + .3) jTag(c, t, TL.NARA + .3, TL.CLAY + .2, 'BADARIKASHRAMA · 19.1', 540, 620, { align: 'center', size: 30, col: JCOL.gold });
  if (t > TL.EVERYW - .2) jTag(c, t, TL.EVERYW - .2, TL.BOON + .1, 'HE CAME EVERY DAY · 19.2', 540, 620, { align: 'center', size: 30, col: JCOL.gold });
  capBand(c); STORY(c, t, TL.NARA, 1e9);
} });
// ================= 12 · offered a boon, they asked nothing for themselves: "stay here, in your own form, for your devotees" =================
SHOTS.push({ a: TL.BOON, b: TL.STAYED, xf: .25, draw(c, u, t) {
  reset(); const ex = RW.mood('night', { t, snow: .3, center: rp('badrinath'), sun: .9, envK: .5, bgK: .7 });
  const B = RW.P.badrinath;
  render3(c, RW.scene, cam({ pos: aboveR([B[0] - 20, B[1] + 20, B[2] + 320], 8), at: [B[0] + 10, B[1] + 170, B[2] - 600], fov: 50, near: 2 }), { exposure: ex * 1.3, fx: lens(3000, G_NIGHT, { dof: 0, bloom: .14 }) });
  const sk = R_(t, TL.BOON, TL.BOON + .8);
  shivaLight(c, 540, 1180, .5, { t, a: sk });
  clayLinga(c, 540, 1240, 1.1, { glow: 1 });
  const bow = R_(t, TL.STAYQ - .3, TL.STAYQ + .3);
  sage(c, 300, 1250, .5, { t, flip: true, pose: bow > .5 ? 'sit' : 'sit' }); sage(c, 780, 1250, .5, { t });
  if (t > TL.THEMW) jTag(c, t, TL.THEMW, TL.STAYQ + .1, 'FOR THE WELFARE OF THE WORLD · 19.5', 540, 620, { align: 'center', size: 28, col: JCOL.gold });
  if (t > TL.STAYQ) jTag(c, t, TL.STAYQ, TL.STAYED + .1, '“STAY HERE IN YOUR OWN FORM” · 19.6', 540, 620, { align: 'center', size: 30, col: JCOL.gold });
  capBand(c, .45); STORY(c, t, TL.NARA, 1e9);
} });
// ================= 13 · and he stayed… as Kedareshwara (the light crosses the range from Badri to Kedara) =================
SHOTS.push({ a: TL.STAYED, b: TL.TODAY, xf: .3, draw(c, u, t) {
  reset(); const ex = RW.mood('night', { t, snow: .3, center: rp('kedarnath'), sun: .9, envK: .45, bgK: .6 });
  const A = RW.P.badrinath, Bk = RW.P.kedarnath, M = LP3(A, Bk, .5), k = easeIO(clamp(u / 3.6)); M[0] -= 700;
  render3(c, RW.scene, cam({ pos: [M[0] + lerp(150, -150, k), lerp(6800, 6400, k), M[2] + lerp(2900, 2600, k)], at: [M[0], 0, M[2] - 200], fov: 60, near: 20 }), { exposure: ex * 1.2, fx: lens(4000, G_NIGHT, { dof: 0, bloom: .16 }) });
  const fl = R_(t, TL.STAYED, TL.KEDSW - .2);
  orbPath(c, (v) => [lerp(A[0], Bk[0], v), lerp(A[1] + 100, Bk[1] + 60, v) + Math.sin(v * Math.PI) * 300, lerp(A[2], Bk[2], v)], fl, '#FFE2A0', { r: 30 });
  RW.pil.kedarnath.set(t, R_(t, TL.KEDSW - .3, TL.KEDSW + .4));
  flashAt(c, t, TL.KEDSW - .1, .4, '#FFF4E0', 4);
  if (t > TL.KEDSW - .2) { const [x, y] = toScreen3(rp('kedarnath', 30)); text(c, 'KEDARESHWARA', clamp(x, 400, 680), y - 140, '900 54px Cinzel', GOLD, { pop: t - TL.KEDSW + .2, spacing: 4, glow: ['rgba(6,5,10,.95)', 20] }); }
  if (t < TL.KEDSW) { const [x, y] = toScreen3(rp('badrinath', 30)); text(c, 'BADRI', x, y - 70, '700 34px Cinzel', CREAM, { alpha: .8 * (1 - fl), glow: ['rgba(6,5,10,.95)', 14] }); }
  capBand(c); STORY(c, t, TL.NARA, 1e9);
} });
// ================= 14 · today: almost 12,000 feet up, 17 km from the nearest road (the flight up the valley to the temple) =================
SHOTS.push({ a: TL.TODAY, b: TL.SNOW, xf: .4, draw(c, u, t) {
  reset(); const ex = KW.mood('golden', { t, sunDir: [-.75, .26, .45], snow: 0, center: [0, 0, 40], shadow: 220, fog: .00006, envK: .45, sun: 3.6 });
  const k = easeIO(clamp(u / (TL.SNOW - TL.TODAY)));
  const pos = LP3([60, 150, 1300], [24, 15, 66], k), at = LP3([0, 60, -400], [0, 13, -6], k);
  render3(c, KW.scene, cam({ pos: above(pos, 8), at, fov: lerp(50, 44, k) }), { exposure: ex * .95, fx: lens(lerp(1300, 130, k), { ...G_GOLD, contrast: 1.26 }, { ap: .5, bloom: .08, sat: 1.12 }) });
  if (t > TL.FEETW - .2) jTag(c, t, TL.FEETW - .2, TL.SNOW + .1, '3,583 M · 11,755 FT', 540, 620, { align: 'center', size: 36, col: JCOL.gold });
  if (t > TL.KMW - .1) jTag(c, t, TL.KMW - .1, TL.SNOW + .1, '17 KM ON FOOT · FROM GAURIKUND', 540, 690, { align: 'center', size: 28, col: JCOL.teal });
  capBand(c); cornerTag(c, t, TL.TODAY + .2, 1e9, 'KEDARNATH · TODAY', JCOL.teal);
} });
// ================= 15 · six months under snow; the doors close (the temple whitening) =================
SHOTS.push({ a: TL.SNOW, b: TL.CARRIED, xf: .3, draw(c, u, t) {
  reset(); const s = easeIO(R_(t, TL.SNOW, TL.CLOSEW - .2));
  const ex = KW.mood(s < .6 ? 'golden' : 'blue', { t, snow: .15 + .85 * s, sunDir: [-.7, .25, .5], center: [0, 0, 20], door: 1 - R_(t, TL.CLOSEW - .2, TL.CLOSEW + .4), lights: 0, lamps: 0, envK: lerp(.85, .5, s), bgK: lerp(1, .6, s), fog: lerp(.00016, .0006, s) });
  const a = .4 + u * .03, R0 = 70;
  render3(c, KW.scene, cam({ pos: above([Math.sin(a) * R0, 18, 10 + Math.cos(a) * R0], 3), at: [0, 9, 0], fov: 46 }), { exposure: ex, fx: lens(R0, G_SNOW, { ap: .5 }) });
  snowfall(c, t, .2 + .7 * s, { wind: 90, n: 380 });
  if (t > TL.SNOW + .4) { const m = Math.max(1, Math.min(6, Math.ceil(R_(t, TL.SNOW + .2, TL.CLOSEW) * 6))); jTag(c, t, TL.SNOW + .4, TL.CARRIED + .1, `MONTH ${m} OF 6 · DOORS CLOSED`, 540, 620, { align: 'center', size: 32, col: '#BFD8FF' }); }
  capBand(c); cornerTag(c, t, -1, 1e9, 'KEDARNATH · TODAY', JCOL.teal);
} });
// ================= 16 · and Shiva is carried down to Ukhimath (the doli's torches down the valley at night) =================
SHOTS.push({ a: TL.CARRIED, b: TL.REAL, xf: .3, draw(c, u, t) {
  reset(); const ex = RW.mood('night', { t, snow: .6, center: rp('ukhimath'), sun: 1, envK: .55, bgK: .7 });
  const A = RW.P.kedarnath, Bu = RW.P.ukhimath, M = LP3(A, Bu, .5), k = easeIO(clamp(u / 2.5));
  render3(c, RW.scene, cam({ pos: [M[0] + 1800, lerp(1500, 1350, k), M[2] + 1400], at: [M[0] - 100, 0, M[2] - 100], fov: 46, near: 10 }), { exposure: ex * 1.35, fx: lens(3000, G_NIGHT, { dof: 0, bloom: .16 }) });
  const p = R_(t, TL.CARRIED - .2, TL.UKHW + .2), road = RW.road, at = (v) => { const f = clamp(v) * (road.length - 1), i = Math.floor(f), j = Math.min(road.length - 1, i + 1); return LP3(road[i], road[j], f - i); };
  // the trail of the procession behind the doli, a string of torches
  c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i++) { const v = p - i * .006; if (v < 0) break; const [x, y, z] = toScreen3(at(v)); if (z > 1) continue; glow(c, x, y, i ? 14 : 46, i ? '#FFB050' : '#FFE2A0', i ? .55 : .95); } c.restore();
  const [ux, uy] = toScreen3(rp('ukhimath', 10)); if (t > TL.UKHW - .2) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, ux, uy, 90, '#FFD27A', .7 * R_(t, TL.UKHW - .2, TL.UKHW + .3)); c.restore(); text(c, 'UKHIMATH', ux, uy - 80, '700 50px Cinzel', GOLD, { pop: t - TL.UKHW + .2, spacing: 4, glow: ['rgba(6,5,10,.95)', 18] }); }
  { const [x, y] = toScreen3(rp('kedarnath', 10)); text(c, 'KEDARNATH', x, y - 70, '700 34px Cinzel', CREAM, { alpha: .85, glow: ['rgba(6,5,10,.95)', 14] }); }
  if (t > TL.CARRIED + .3) jTag(c, t, TL.CARRIED + .3, TL.REAL + .1, 'THE WINTER SEAT · SIX MONTHS', 540, 620, { align: 'center', size: 30, col: JCOL.gold });
  capBand(c); cornerTag(c, t, -1, 1e9, 'KEDARNATH · TODAY', JCOL.teal);
} });
// ================= 17 · the real temple, in 1882… and today (photographs) =================
SHOTS.push({ a: TL.REAL, b: TL.SHANK, xf: .3, draw(c, u, t) {
  photoBg(c);
  const sw = TL.TODAYP - .2;
  photoCard(c, PICS.k1882, [60, 140, 520, 330], 540, 880, 940, 597, t, TL.REAL + .05, sw + .25, { filter: 'sepia(.35) contrast(1.08)', credit: 'PHOTO: GEOLOGICAL SURVEY OF INDIA, 1882 · PUBLIC DOMAIN · WIKIMEDIA COMMONS' });
  if (t > TL.Y1882 - .1) jTag(c, t, TL.Y1882 - .1, sw + .2, '1882', 540, 1220, { align: 'center', size: 40, col: JCOL.gold });
  photoCard(c, PICS.kNow, [140, 20, 760, 500], 540, 880, 940, 618, t, sw, 1e9, { filter: 'saturate(1.05) contrast(1.04)', credit: 'PHOTO: PHOTOS WORLDWIDE · CC0 · WIKIMEDIA COMMONS' });
  sticker(c, t, TL.REAL + .25, 'REAL PHOTO', 540, 470, { size: 46, col: '#F15A24' });
} });
// ================= 18 · tradition: Adi Shankaracharya revived this temple, and took samadhi right behind it =================
SHOTS.push({ a: TL.SHANK, b: TL.GOV, xf: .3, draw(c, u, t) {
  reset(); const ex = KW.mood('dawn', { t, sunDir: [.8, .2, .4], snow: .1, center: [-3, 0, -40], shadow: 90, samGlow: .7 * R_(t, TL.SAMW - .3, TL.SAMW + .3) });
  const k = easeIO(clamp(u / 5.6));
  const P0 = [55, 22, 70], P1 = [-30, 9, -95];
  render3(c, KW.scene, cam({ pos: above(LP3(P0, P1, R_(t, TL.SAMW - .8, TL.SAMW + .6)), 3), at: LP3([0, 14, -8], [-4, 6, -40], R_(t, TL.SAMW - .8, TL.SAMW + .6)), fov: 46 }), { exposure: ex, fx: lens(60, G_DAWN, { ap: .5 }) });
  shankaraGold(c, 860, 1240, .36, t, R_(t, TL.ADIW - .3, TL.ADIW + .3));
  goldName(c, t, TL.ADIW - .1, TL.SAMW - .3, 'ADI SHANKARACHARYA', '8TH CENTURY · REVIVED THE TEMPLE', 760, { size: 62 });
  jTag(c, t, TL.ADIW + .2, TL.GOV + .1, 'TRADITION', 540, 620, { align: 'center', size: 30, col: JCOL.red });
  if (t > TL.SAMW) jTag(c, t, TL.SAMW, TL.GOV + .1, 'HIS SAMADHI · BEHIND THE TEMPLE', 540, 860, { align: 'center', size: 28, col: JCOL.gold });
  capBand(c); cornerTag(c, t, -1, 1e9, 'KEDARNATH · TODAY', JCOL.teal);
} });
// ================= 19 · 2019: one board for dozens of temples, chaired by the Chief Minister (the map of Uttarakhand) =================
const boardMap = (c, t, conn, brk) => {
  const [hx, hy] = toScreen3(I3.at(...DEHRA, .5));
  const pts = [...UK.map(p => [...p, 0]), ...CHAR.map(p => [p[1], p[2], 1])];
  pts.forEach(([lon, lat, big], i) => {
    const [x, y, z] = toScreen3(I3.at(lon, lat, .5)); if (z > 1) return; const a = clamp(conn * 2 - i / pts.length);
    if (a > 0) { const off = brk * (60 + (i % 7) * 20), ox = (x - hx) * brk * .25, oy = (y - hy) * brk * .25;
      c.save(); c.strokeStyle = `rgba(255,${brk > 0 ? 120 : 210},${brk > 0 ? 90 : 120},${.55 * a * (1 - brk)})`; c.lineWidth = big ? 3 : 1.6; c.beginPath(); c.moveTo(hx, hy); c.lineTo(lerp(hx, x, a) + ox * 0, lerp(hy, y, a)); c.stroke(); c.restore(); }
    c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y, big ? 40 : 16, '#FFD27A', big ? .9 : .6); c.restore();
  });
  CHAR.forEach(([n, lon, lat], i) => { const [x, y] = toScreen3(I3.at(lon, lat, .5)); text(c, n, x + [0, 40, -10, -40][i], y - [40, -40, 44, -40][i], '700 26px Cinzel', CREAM, { glow: ['rgba(6,5,10,.95)', 14], spacing: 2 }); });
  c.save(); c.globalCompositeOperation = 'lighter'; glow(c, hx, hy, 110, brk > 0 ? '#FF6040' : '#FFE2A0', .8 * (1 - brk * .6)); c.restore();
};
SHOTS.push({ a: TL.GOV, b: TL.GOV2, xf: .3, draw(c, u, t) {
  reset(); const ex = nightIndia({ exposure: 1.2 });
  render3(c, I3.scene, indiaCam({ lon: 79.1, lat: 30.5, zoom: .1 + u * .002, back: 200 }), { exposure: ex });
  const conn = R_(t, TL.ONEW - .4, TL.ONEW + .8); boardMap(c, t, conn, 0);
  if (t > TL.ONEW) { const [hx, hy] = toScreen3(I3.at(...DEHRA, .5)); text(c, 'ONE BOARD', hx, hy + 80, '700 46px Cinzel', GOLD, { pop: t - TL.ONEW, spacing: 3, glow: ['rgba(6,5,10,.95)', 18] });
    if (t > TL.CMW - .1) text(c, 'CHAIR: THE CHIEF MINISTER', hx, hy + 130, '700 26px "Space Mono"', CREAM, { pop: t - TL.CMW + .1, spacing: 2, glow: ['rgba(6,5,10,.95)', 14] }); }
  jTag(c, t, TL.Y2019 - .1, TL.GOV2 + .1, 'CHAR DHAM DEVASTHANAM MANAGEMENT ACT · 2019', 540, 1150, { align: 'center', size: 24, col: JCOL.teal });
  capBand(c); HIST(c, t, TL.GOV, 1e9);
} });
// ================= 20 · the High Court upheld it; the priests protested; one wrote a letter in his own blood =================
SHOTS.push({ a: TL.GOV2, b: TL.GOV3, xf: .25, draw(c, u, t) {
  reset(); const ex = KW.mood('night', { t, sun: .7, envK: .45, bgK: .55, center: [0, 0, 30], lights: 1, lamps: 1 });
  render3(c, KW.scene, cam({ pos: above([8, 7, 95 - u * 2], 3), at: [0, 10, 0], fov: 44 }), { exposure: ex * 1.25, fx: lens(90, G_NIGHT, { ap: .6, bloom: .14 }) });
  // the priests' protest: a line of silhouettes with raised hands and torches, before the temple
  const pr = R_(t, TL.PROTW - .5, TL.PROTW + .2);
  if (pr > 0) for (let i = 0; i < 7; i++) { const x = 90 + i * 150, s = .34 + (i % 2) * .03; c.save(); c.globalAlpha = pr; figure(c, (f) => { f.translate(x, 1330 + (i % 2) * 20); f.scale((i % 2 ? -1 : 1) * s, s); manSil(f, { pose: i % 3 === 0 ? 'raise' : 'stand', head: 'knot', col: '#0C0A10' }); }, LT.night); if (i % 3 === 0) { c.globalCompositeOperation = 'lighter'; glow(c, x + (i % 2 ? 6 : -6) * s * 10, 1330 - 990 * s, 50, '#FFB050', .8); } c.restore(); }
  stamp(c, t, TL.UPHELDW - .05, 'UPHELD', 540, 700, { font: '400 120px Anton', col: '#F4EEE4', glow: 'rgba(0,0,0,.8)', out: TL.LETTER - .2 });
  if (t > TL.UPHELDW + .1 && t < TL.LETTER) jTag(c, t, TL.UPHELDW + .1, TL.LETTER, 'HIGH COURT · JULY 2020', 540, 800, { align: 'center', size: 28, col: JCOL.teal });
  const lk = R_(t, TL.LETTER - .1, TL.BLOODW + .4); if (lk > 0) { dim(c, .5 * lk); bloodLetter(c, 540, 860, .95, t, lk); }
  if (t > TL.BLOODW) stamp(c, t, TL.BLOODW, 'IN HIS OWN BLOOD', 540, 1160, { font: '400 76px Anton', col: '#E8302A' });
  capBand(c); HIST(c, t, TL.GOV, 1e9);
} });
// ================= 21 · in 2021, the state withdrew it (the board's lines break) =================
SHOTS.push({ a: TL.GOV3, b: TL.TEASE, xf: .2, draw(c, u, t) {
  reset(); const ex = nightIndia({ exposure: 1.2 });
  render3(c, I3.scene, indiaCam({ lon: 79.1, lat: 30.5, zoom: .1, back: 200 }), { exposure: ex });
  boardMap(c, t, 1, R_(t, TL.WITHW - .2, TL.WITHW + .5));
  stamp(c, t, TL.WITHW - .05, 'WITHDRAWN', 540, 700, { font: '400 130px Anton', col: '#3FD09A', glow: 'rgba(40,200,140,.6)' });
  jTag(c, t, TL.Y2021, TL.TEASE + .1, 'NOVEMBER 2021', 540, 820, { align: 'center', size: 30, col: JCOL.teal });
  capBand(c); HIST(c, t, TL.GOV, 1e9);
} });
// ================= 22 · tease: 2013, the flood… one rock stopped behind the temple (storm, lightning) =================
SHOTS.push({ a: TL.TEASE, b: TL.ASK, xf: .3, draw(c, u, t) {
  reset(); const rv = R_(t, TL.ROCKW - .2, TL.ROCKW + .4), bolts = [TL.FLOODW - .1, TL.ROCKW - .05, TL.BEHINDW + .2];
  const lit = bolts.reduce((m, b) => Math.max(m, t >= b ? Math.exp(-(t - b) * 7) : 0), 0);
  const ex = KW.mood('storm', { t, sun: 1.3 + 5 * lit, sunDir: [-.5, .6, .4], envK: .45 + .8 * lit, hemi: .35, center: [0, 0, -10], shadow: 60, lights: .3, lamps: .2, snow: .05 });
  const k = easeIO(clamp(u / 6));
  const pos = LP3([70, 30, 80], [-34, 7, -58], rv), at = LP3([0, 10, 0], [2, 5, -18], rv);
  KW.shila.material.emissive.set('#5A6A8A'); KW.shila.material.emissiveIntensity = .22 * rv + .8 * lit;
  render3(c, KW.scene, cam({ pos: above(pos, 3), at, fov: 46 }), { exposure: ex * 1.5, fx: lens(70, G_NIGHT, { ap: .5, bloom: .16 }) });
  KW.shila.material.emissiveIntensity = 0;
  dim(c, .12 * (1 - lit));
  rain(c, t, .9);
  bolts.forEach((b, i) => bolt(c, t, b, [300, 760, 420][i], 700, { seed: i + 2 }));
  if (rv > .3) { const [x, y] = toScreen3(KW.at.shila); pin2(c, 'THE ROCK', KW.at.shila, t, TL.ROCKW + .2, 1e9, { dy: -260, font: '900 54px Cinzel', minX: 360, maxX: 720 }); }
  if (t > TL.Y2013 - .1) jTag(c, t, TL.Y2013 - .1, TL.ROCK + .1, '16–17 JUNE 2013', 540, 620, { align: 'center', size: 32, col: '#BFD8FF' });
  if (t > TL.BEHINDW) sticker(c, t, TL.BEHINDW, 'PART 2', 540, 1110, { size: 76, col: '#C8281E' });
  capBand(c, .5);
} });
// ================= 23 · BULL or BUFFALO: which did you grow up hearing? (blue hour round the temple) =================
SHOTS.push({ a: TL.ASK, b: TL.NEXT, xf: .3, draw(c, u, t) {
  reset(); const ex = KW.mood('blue', { t, sunDir: [-.9, .15, .3], snow: .1 }); const a = lerp(.55, .3, clamp(u / 3)), R0 = 90;
  render3(c, KW.scene, cam({ pos: above([Math.sin(a) * R0, 16, 10 + Math.cos(a) * R0], 3), at: [0, 12, 0], fov: 46 }), { exposure: ex * 1.1, fx: lens(R0, G_BLUE, { ap: .5 }) });
  if (t > TL.BULLA - .1) sticker(c, t, TL.BULLA, 'BULL', 320, 1040, { size: 84, col: '#5A6A7A' });
  if (t > TL.BUFFA - .1) sticker(c, t, TL.BUFFA, 'BUFFALO', 720, 1040, { size: 84, col: '#F15A24' });
  if (t > TL.BUFFA - .2) text(c, 'or', 520, 1050, 'italic 52px Marcellus', CREAM, { pop: t - TL.BUFFA + .2, glow: ['rgba(0,0,0,.9)', 16] });
  capBand(c);
} });
// ================= 24 · next: Kedarnath, Part 2 =================
SHOTS.push({ a: TL.NEXT, b: TL.CARD, xf: .25, draw(c, u, t) {
  reset(); const ex = duskIndia({ exposure: .95 }); I3.border.set(1, 1.4, .45);
  PIL.forEach((p, i) => p.set(t, i === 4 ? 0 : .2)); P_KED.set(t, 1);
  render3(c, I3.scene, indiaCam({ lon: 79.3, lat: 29.6, zoom: .34 - u * .01, back: 300 }), { exposure: ex * 1.1 });
  pin3(c, 'KEDARNATH', I3.at(JL[4].lon, JL[4].lat), t, TL.KEDN - .05, { size: 50, dy: -100, col: GOLD, spacing: 4 });
  sticker(c, t, TL.NEXT + .1, 'NEXT · PART 2', 540, 1110, { size: 66, col: '#C8281E' });
} });
// ================= 25 · the card =================
SHOTS.push({ a: TL.CARD, b: PROJECT.duration + 1, xf: .3, draw(c, u, t) { seriesCard(c, u, t, { next: 'EPISODE 8 · KEDARNATH II · NEXT' }); } });
