// ked.js: 12 JYOTIRLINGAS Episode 7, KEDARNATH I: "SHIVA ran away… from the PANDAVAS. They grabbed his TAIL… and his
// HEAD came out in NEPAL." Part 1 is the Pandavas' story only (owner, 11 Dec); Nara–Narayana, the revival and the flood
// are Part 2.
// Shiva Purana, Kotirudra Samhita 19 (J. L. Shastri): seeing the Pandavas, Shiva took the form of a buffalo by his magic
// and ran (19.13); caught, he stood with his face bent down; they held his tail and implored him again and again (19.14);
// he stayed in that form as Bhaktavatsala; his head went to Nayapala (Nepal) (19.15); he asked them to worship him in that
// form (19.16); the Pandavas worshipped him and went away with joy, rid of all their miseries (19.17).
// Later tellings (tagged; Wikipedia: Panch Kedar, Kedarnath Temple): after the war they sought atonement for killing
// their kin; Shiva eluded them in Kashi and hid at Guptakashi ("hidden Kashi"); Bhima stood astride two mountains to
// search; the bull; the Panch Kedar. Tradition: the Pandavas built the first temple; the rock inside worshipped as the hump.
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
const GUPT = [79.0786, 30.5232];   // Guptkashi
const BUILD_PLANE = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);   // keeps what lies below its height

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
const TRAD = (c, t, a, b) => cornerTag(c, t, a, b, 'TRADITION', JCOL.red);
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
SHOTS.push({ a: TL.IDENT, b: TL.WAR, xf: .1, draw(c, u, t) {
  reset(); const ex = duskIndia(); I3.border.set(1, 1.4, .45);
  PIL.forEach((p, i) => p.set(t, i === 4 ? 0 : .22)); P_KED.set(t, 1); P_NEP.set(t, .55); ROUTE.set(1, 1.2, .45);
  const k = easeIO(R_(t, TL.IDENT, TL.WAR + .3));
  render3(c, I3.scene, indiaCam({ lon: lerp(82.4, 79.3, k), lat: lerp(28.6, 29.9, k), zoom: lerp(.38, .2, k), back: 260 }), { exposure: ex * 1.1 });
  flashAt(c, t, TL.KEDW - .05, .45, '#FFE6B8', 5);
  goldName(c, t, TL.KEDW - .1, TL.WAR + .2, 'KEDARNATH', 'JYOTIRLINGA 5 OF 12', 940, { size: 96 });
  cornerTag(c, t, -1, TL.WAR, '12 JYOTIRLINGAS · EPISODE 7', JCOL.gold);
} });
// ================= 5 · later tellings: the war was over; they had killed their own family; they went looking for Shiva (Kurukshetra at dusk) =================
SHOTS.push({ a: TL.WAR, b: TL.KASHI, xf: .25, draw(c, u, t) {
  sky2(c, '#1A0A10', '#8A3A1E', '#2A100A'); glow(c, 760, 1020, 700, '#FF7A30', .35);
  c.save(); c.globalAlpha = .9; for (let i = 0; i < 9; i++) { const r = lcg(30 + i); fillPath(c, `M ${-50 + i * 140} 1200 C ${i * 140} ${1000 - r() * 200} ${60 + i * 140} ${900 - r() * 300} ${120 + i * 140 + Math.sin(t * .3 + i) * 30} ${700 - r() * 300} L ${200 + i * 140} 1200 Z`, 'rgba(40,20,18,.35)'); } c.restore();
  fillPath(c, 'M 0 1180 C 300 1160 700 1170 1080 1150 L 1080 1920 L 0 1920 Z', '#120806');
  [[200, 1180, 90, .6], [420, 1200, 70, 1.9], [860, 1175, 110, 3.3], [660, 1210, 60, .4]].forEach(([x, y, r, a]) => { c.save(); c.translate(x, y); c.rotate(a); wheel(c, 0, 0, r, { col: '#1A0E0A', iron: '#0C0808' }); c.restore(); });
  for (let i = 0; i < 6; i++) { const x = 140 + i * 160, s = .4 + .2 * Math.sin(i); c.save(); c.translate(x, 1180); c.rotate(-.5 + i * .2); fillPath(c, 'M -4 0 L 4 0 L 2 -260 L -2 -260 Z', '#0C0606'); c.restore(); }   // broken spears
  // the five stand among the dead, heads bowed; then they turn north and walk
  const wk = R_(t, TL.LOOK - .2, TL.KASHI + .3), walking = t > TL.LOOK - .2;
  for (let i = 0; i < 5; i++) pandava(c, 330 + lerp(0, 160, wk) + i * 92, 1190 - i * 6, .26 - i * .012, { i, flip: true, joints: walking ? runJ(t * 4 + i * 1.2, .3) : { ...SIL_POSE.stand, tilt: .5 + .1 * R_(t, TL.FAMW - .2, TL.FAMW + .4) }, lt: { ...LT.sil, edge: { col: '#FF9A50', w: 2, a: .8 } } });
  if (t > TL.FAMW - .1 && t < TL.LOOK + .4) dim(c, .25 * Math.sin(Math.PI * R_(t, TL.FAMW - .1, TL.LOOK + .4)));
  c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 30; i++) { const r = lcg(i + 5), x = r() * 1080, y = 1200 - ((t * 40 * (.5 + r())) + r() * 700) % 700; glow(c, x, y, 8, '#FF9A40', .5); } c.restore();
  if (t > TL.WAR + .4) jTag(c, t, TL.WAR + .4, TL.KASHI + .1, 'KURUKSHETRA · AFTER THE WAR', 540, 620, { align: 'center', size: 30, col: '#FF9A60' });
  capBand(c, .42); LATER(c, t, TL.WAR, 1e9);
} });
// ================= 6 · they looked for him in Kashi; he did not want to be found (the map: the light slips away north) =================
SHOTS.push({ a: TL.KASHI, b: TL.HID, xf: .3, draw(c, u, t) {
  reset(); const ex = duskIndia(); I3.border.set(1, 1.4, .45);
  PIL[6].set(t, 1 - .7 * R_(t, TL.FOUNDW, TL.HID));
  const k = easeIO(R_(t, TL.KASHI, TL.HID + .3));
  render3(c, I3.scene, indiaCam({ lon: lerp(82.4, 81.2, k), lat: lerp(26.6, 27.8, k), zoom: lerp(.5, .46, k), back: 260 }), { exposure: ex * 1.1 });
  pin3(c, 'KASHI', I3.at(JL[6].lon, JL[6].lat), t, TL.KASHIW - .05, { size: 56, dy: -90, col: GOLD, spacing: 4 });
  // the light slips out of Kashi and away into the mountains
  const fl = easeIO(R_(t, TL.FOUNDW - .1, TL.HID + .3));
  if (fl > 0) { const pts = []; for (let i = 0; i < 18; i++) { const v = fl - i * .012; if (v < 0) break; const lon = lerp(JL[6].lon, GUPT[0], v), lat = lerp(JL[6].lat, GUPT[1], v) + Math.sin(v * Math.PI) * .5, [x, y] = toScreen3(I3.at(lon, lat, 1)); pts.push([x, y]); } orb2(c, pts, '#FFE2A0', 1, 26); }
  if (t > TL.FOUNDW) jTag(c, t, TL.FOUNDW, TL.HID + .1, 'HE DID NOT WANT TO BE FOUND', 540, 620, { align: 'center', size: 30, col: JCOL.gold });
  capBand(c); LATER(c, t, TL.WAR, 1e9);
} });
// ================= 7 · he hid in the Himalaya, at Guptkashi: the hidden Kashi (the light sinks into the valley at dusk) =================
SHOTS.push({ a: TL.HID, b: TL.BHIMA, xf: .3, draw(c, u, t) {
  reset(); const ex = RW.mood('dusk', { t, snow: .2, sunDir: [-.9, .16, .3], center: rp('guptkashi'), envK: .6, bgK: .8, fog: .00009 });
  const G = rp('guptkashi'), k = easeIO(clamp(u / 4.6));
  render3(c, RW.scene, cam({ pos: aboveR([G[0] + lerp(500, 250, k), G[1] + lerp(1500, 1150, k), G[2] + lerp(2300, 1800, k)], 150), at: [G[0], G[1] + 40, G[2] - 400], fov: 46, near: 10 }), { exposure: ex * .9, fx: lens(3000, G_DUSK, { dof: 0, bloom: .14 }) });
  const [x, y] = toScreen3(rp('guptkashi', 10)), sink = easeOut(R_(t, TL.HID, TL.GUPTW + .1)), fade = 1 - .75 * R_(t, TL.HIDDENW - .2, TL.HIDDENW + .8);
  c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, lerp(y - 560, y, sink), 150, '#FFD27A', .7 * fade); glow(c, x, lerp(y - 560, y, sink), 34, '#FFFFFF', .9 * fade); c.restore();
  if (t > TL.GUPTW - .1) text(c, 'GUPTKASHI', x, y - 120, '900 64px Cinzel', GOLD, { pop: t - TL.GUPTW + .1, spacing: 5, glow: ['rgba(6,5,10,.95)', 20] });
  if (t > TL.HIDDENW) jTag(c, t, TL.HIDDENW, TL.BHIMA + .1, '“THE HIDDEN KASHI”', 540, 620, { align: 'center', size: 32, col: JCOL.gold });
  capBand(c); LATER(c, t, TL.WAR, 1e9);
} });
// ================= 8 · Bhima stood with one foot on each of two mountains and searched the valley =================
SHOTS.push({ a: TL.BHIMA, b: TL.SAW, xf: .3, draw(c, u, t) {
  reset(); const ex = KW.mood('dusk', { t, ancient: true, hump: false, snow: .6, sunDir: [-.95, .1, .3], sun: 1.8, envK: .35, fog: .00016, exposure: .7 });
  const k = easeIO(clamp(u / 4.8));
  render3(c, KW.scene, cam({ pos: above([lerp(20, 0, k), lerp(170, 150, k), lerp(620, 560, k)], 40), at: [-20, 40, -700], fov: 50 }), { exposure: ex, fx: lens(800, G_DUSK, { dof: 0, bloom: .1 }) });
  // the two mountains he stands on: dark crags in front, the valley between them far below
  c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 540, 1300, 600, '#C8D8FF', .18); c.restore();
  fillPath(c, 'M -40 1920 L -40 1330 L 90 1262 L 200 1206 L 270 1190 L 330 1216 L 400 1330 L 460 1520 L 480 1920 Z', '#0A0810');
  fillPath(c, 'M 1120 1920 L 1120 1320 L 990 1262 L 880 1206 L 810 1190 L 750 1222 L 680 1340 L 620 1540 L 600 1920 Z', '#0A0810');
  strokePath(c, 'M 90 1262 L 200 1206 L 270 1190 L 330 1216 L 400 1330', 'rgba(255,170,110,.6)', 3); strokePath(c, 'M 990 1262 L 880 1206 L 810 1190 L 750 1222 L 680 1340', 'rgba(255,170,110,.6)', 3);
  // Bhima, huge, astride the gap: one foot on each crag; at "searched" he turns his head the other way
  const look = R_(t, TL.SEARCHW - .1, TL.SEARCHW + .5), sw = Math.sin(t * .8) * 4, s = .84;
  pandava(c, 540, 1196, s, { i: 0, flip: look < .5, prop: false, joints: { hip: [0, -440], neck: [-16 + sw, -700], fa: [[-130, -640], [-96 + sw * 2, -770]], ba: [[50, -570], [70, -450]], fl: [[-150, -240], [-280, -24]], bl: [[150, -240], [280, -24]], tilt: .25 }, lt: { ...LT.sil, edge: { col: '#FFB070', w: 3, a: .95 }, rim: { col: '#FFE0B0', dx: -5, dy: -3, a: .9, blur: 1 } } });
  name2(c, 'BHIMA', 830, 760, t, TL.BHIMAW, { font: '900 60px Cinzel' });
  snowfall(c, t, .25, { wind: 80 });
  capBand(c); LATER(c, t, TL.WAR, 1e9);
} });
// ================= 9 · when Shiva saw the Pandavas coming, he took the form of a buffalo… and ran =================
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
function caughtShot(c, u, t, close) {
  reset(); const ex = KW.mood('blue', { t, ancient: true, hump: false, snow: .75, sunDir: [-.9, .1, .4], envK: .3, bgK: .5, fog: .00012, exposure: .7 });
  const k = easeIO(clamp(u / 5));
  render3(c, KW.scene, cam({ pos: above([lerp(18, 14, k), 2.4, lerp(22, 18, k)], 1.6), at: [-40, 8, -120], fov: 46 }), { exposure: ex * 1.05, fx: lens(40, G_BLUE, { dof: 0, bloom: .14 }) });
  const z = close ? lerp(1.18, 1.32, easeIO(clamp(u / 5))) : 1, lit = close ? R_(t, TL.BHAKTA, TL.BVW + .3) : 0;
  c.save(); c.translate(470, 1100); c.scale(z, z); c.translate(-470, -1100);
  if (lit > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 520, 1060, 900, '#FFB050', .35 * lit); glow(c, 520, 1060, 300, '#FFF0C8', .25 * lit); rays(c, 520, 1040, { n: 18, len: 900, w: 90, dir: -Math.PI / 2, spread: 2.6, col: '#FFD8A0', a: .1 * lit, t }); c.restore(); }
  const gy = 1250, down = easeIO(R_(t, TL.CAUGHTW, TL.DOWNW + .3));
  buffalo(c, 470, gy + down * 120, .78, { t, run: 0, pitch: down * .45, groundY: gy + 8, inner: 1.2 + 1.2 * lit });
  // Bhima holding the tail (left); the others kneeling, hands joined, begging
  pandava(c, 105, gy + 20, .48, { i: 0, flip: true, joints: { ...SIL_POSE.stand, fa: [[-70, -580], [-120, -500]], ba: [[-50, -580], [-110, -520]], tilt: .2 }, prop: false, lt: LT.snow });
  const beg = R_(t, TL.HELD, TL.HELD + .6);
  [[905, .3, 1], [985, .28, 2], [1055, .26, 3], [30, .3, 4]].forEach(([x, s, i]) => pandava(c, x, gy + 28, s, { i, flip: x < 540, pose: 'kneel', joints: beg > 0 ? { ...SIL_POSE.kneel, fa: [[-90, -470], [-60 + 10 * Math.sin(t * 3 + i), -560 - 20 * beg]], ba: [[-40, -470], [-50 + 10 * Math.sin(t * 3 + i), -560 - 20 * beg]], tilt: .3 } : undefined, prop: false, lt: LT.snow }));
  c.restore();
  if (!close && t > TL.DOWNW) jTag(c, t, TL.DOWNW, TL.HELD + .1, 'FACE BENT DOWN · 19.14', 540, 620, { align: 'center', size: 30, col: JCOL.gold });
  if (!close && t > TL.HELD) jTag(c, t, TL.HELD, TL.BHAKTA + .1, 'THEY HELD HIS TAIL · 19.14', 540, 620, { align: 'center', size: 30, col: JCOL.gold });
  snowfall(c, t, .35, { wind: 30 });
  if (close) { goldName(c, t, TL.BVW - .1, TL.NEPAL + .2, 'BHAKTAVATSALA', 'WHO LOVES HIS DEVOTEES', 760, { size: 78 }); if (t > TL.BVW + .3) jTag(c, t, TL.BVW + .3, TL.NEPAL + .1, '“IN THAT FORM” · 19.15', 540, 620, { align: 'center', size: 30, col: JCOL.gold }); }
  capBand(c); STORY(c, t, TL.SAW, 1e9);
}
SHOTS.push({ a: TL.CAUGHT, b: TL.BHAKTA, xf: .25, draw(c, u, t) { caughtShot(c, u, t, false); } });
// ================= 9 · he stayed in that form, as Bhaktavatsala: the one who loves his devotees (closer; the light rises in him) =================
SHOTS.push({ a: TL.BHAKTA, b: TL.NEPAL, xf: .3, draw(c, u, t) { caughtShot(c, u, t, true); } });
// ================= 7 · his head went far away, to Nepal (the map); what stayed here, he asked them to worship (the rock) =================
SHOTS.push({ a: TL.NEPAL, b: TL.STAYH, xf: .25, draw(c, u, t) {
  reset(); const ex = nightIndia(); P_KED.set(t, 1); P_NEP.set(t, R_(t, TL.NEPW2 - .4, TL.NEPW2 + .2)); ROUTE.set(easeIO(R_(t, TL.NEPAL, TL.NEPW2)), 1.5, 1);
  render3(c, I3.scene, indiaCam({ lon: 81.7, lat: 29.9, zoom: .42 + u * .006, back: 240 }), { exposure: ex });
  flashAt(c, t, TL.NEPW2, .4, '#FFE6B8', 6);
  pin3(c, 'KEDARNATH', I3.at(JL[4].lon, JL[4].lat), t, TL.NEPAL, { size: 40, dy: -80, col: GOLD, spacing: 3 });
  pin3(c, 'NEPAL', I3.at(...NEP), t, TL.NEPW2 - .05, { size: 64, dy: -95, col: GOLD, spacing: 5 });
  if (t > TL.NEPW2 + .2) jTag(c, t, TL.NEPW2 + .2, TL.STAYH + .1, '“NAYAPALA” · 19.15', 540, 620, { align: 'center', size: 30, col: JCOL.gold });
  capBand(c); STORY(c, t, TL.SAW, 1e9);
} });
SHOTS.push({ a: TL.STAYH, b: TL.JOY, xf: .3, draw(c, u, t) {
  reset(); const g = R_(t, TL.STAYH, TL.WORSHIPW + .2);
  const ex = KW.mood('night', { t, ancient: true, hump: true, humpGlow: .35 + .65 * g, snow: .75, sun: .8, envK: .4, hemi: .2, bgK: .6, center: [0, 0, -8], shadow: 30 });
  KW.humpPillar.set(t, R_(t, TL.WORSHIPW - .3, TL.WORSHIPW + .6) * .7);
  const k = easeIO(clamp(u / 2.8));
  render3(c, KW.scene, cam({ pos: [lerp(9, 7, k), lerp(3, 2.4, k), lerp(4, 2, k) - 8 + 8], at: [0, 1.2, -8], fov: 42 }), { exposure: ex * 1.2, fx: lens(9, G_NIGHT, { ap: .8, bloom: .2 }) });
  const bow = R_(t, TL.WORSHIPW - .4, TL.WORSHIPW + .3);
  [[140, .34, 0, true], [270, .3, 1, true], [810, .32, 2, false], [940, .3, 3, false], [60, .28, 4, true]].forEach(([x, s, i, fl]) => pandava(c, x, 1290, s, { i, flip: fl, pose: bow > .5 ? 'sitBow' : 'kneel', prop: false, lt: { ...LT.sil, edge: { col: '#FFD27A', w: 2.4, a: .9 } } }));
  if (t > TL.WORSHIPW) jTag(c, t, TL.WORSHIPW, TL.JOY + .1, 'WORSHIP ME IN THIS FORM · 19.16', 540, 620, { align: 'center', size: 30, col: JCOL.gold });
  snowfall(c, t, .25, { wind: 20 });
  capBand(c); STORY(c, t, TL.SAW, 1e9);
} });
// ================= 11 · they worshipped him and went away with joy, free of all their sorrows (dawn at the rock) =================
SHOTS.push({ a: TL.JOY, b: TL.BULL, xf: .3, draw(c, u, t) {
  reset(); const ex = KW.mood('golden', { t, ancient: true, hump: true, humpGlow: .45, snow: .15, sunDir: [.85, .12, .35], sun: 2.4, envK: .35, bgK: .6, fog: .0001, center: [0, 0, -8], shadow: 30 });
  const k = easeIO(clamp(u / 4.6));
  render3(c, KW.scene, cam({ pos: [lerp(13, 16, k), lerp(4, 5, k), lerp(2, 5, k)], at: [0, 1.6, -8], fov: 44 }), { exposure: ex * .8, fx: lens(16, G_DAWN, { ap: .7, bloom: .12 }) });
  c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 900, 700, 800, '#FFC890', .3 * R_(t, TL.JOY, TL.JOYW)); c.restore();
  // the five rise from their bow and walk away into the morning, lighter
  const go = R_(t, TL.JOYW - .4, TL.BULL + .2), up = R_(t, TL.JOY + .2, TL.JOY + .9);
  [[200, .3, 0, -1], [320, .27, 1, -1], [770, .29, 2, 1], [890, .27, 3, 1], [90, .25, 4, -1]].forEach(([x, s, i, dir]) => pandava(c, x + dir * 320 * go, 1190 - 20 * go, s * (1 - .25 * go), { i, flip: dir > 0, pose: up < .5 ? 'sitBow' : undefined, joints: up < .5 ? undefined : go > 0 ? runJ(t * 4 + i, .3) : { ...SIL_POSE.stand, tilt: -.1 }, prop: false, lt: { ...LT.sil, edge: { col: '#FFD8A0', w: 2.4, a: .9 } } }));
  if (t > TL.JOYW - .1) jTag(c, t, TL.JOYW - .1, TL.BULL + .1, 'THEY WENT AWAY WITH JOY · 19.17', 540, 620, { align: 'center', size: 30, col: JCOL.gold });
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
SHOTS.push({ a: TL.BUFF, b: TL.PANCH, xf: .2, draw(c, u, t) {
  sky2(c, '#140C04', '#3A2208', '#0C0804'); glow(c, 540, 960, 820, '#FFB040', .3 * R_(t, TL.BUFF, TL.BUFFW));
  const z = 1 + u * .03; c.save(); c.translate(540, 1000); c.scale(z, z); c.translate(-540, -1000);
  buffalo(c, 470, 1190, .95, { t, run: 0, inner: 1.4, lt: { tint: ['#1A0C02', .85], edge: { col: '#FFD27A', w: 3.4, a: 1 }, rim: { col: '#FFF0C8', dx: 0, dy: -6, a: 1, blur: 2 } } });
  c.restore();
  stamp(c, t, TL.BUFFW - .05, 'BUFFALO', 540, 640, { font: '400 140px Anton', col: '#FFC65A', glow: 'rgba(255,160,40,.7)' });
  if (t > TL.BUFFW + .3) jTag(c, t, TL.BUFFW + .3, TL.PANCH + .1, 'SHIVA PURANA · KOTIRUDRA 19.13', 540, 760, { align: 'center', size: 30, col: JCOL.gold });
  capBand(c, .4); cornerTag(c, t, TL.BULL, 1e9, 'MYTH BUST', JCOL.red);
} });
// ================= 10 · the rest of him rose on four more mountains: the Panch Kedar (the real range from above) =================
const PK = [['kedarnath', 'KEDARNATH', 'his back'], ['madhya', 'MADHYAMAHESHWAR', 'navel'], ['tungnath', 'TUNGNATH', 'arms'], ['rudranath', 'RUDRANATH', 'face'], ['kalpeshwar', 'KALPESHWAR', 'hair']];
SHOTS.push({ a: TL.PANCH, b: TL.BUILT, xf: .3, draw(c, u, t) {
  reset(); const ex = RW.mood('dusk', { t, snow: .15, sunDir: [-.9, .22, .25], center: rp('madhya'), envK: .6, bgK: .8, fog: .00009 });
  const C = [0, 1, 2].map(j => PK.reduce((m, [key]) => m + RW.P[key][j], 0) / 5), k = easeIO(clamp(u / 4.4)), back = lerp(3600, 3300, k);
  render3(c, RW.scene, cam({ pos: [C[0] + .3 * back, lerp(9400, 8900, k), C[2] + 1.7 * back], at: [C[0], 0, C[2] - 30], fov: 42, near: 50 }), { exposure: ex * .85, fx: lens(4000, G_DUSK, { dof: 0, bloom: .12 }) });
  PK.forEach(([key, name, part], i) => {
    const at = i === 0 ? TL.PANCH : TL.FOURW - .3 + i * .42; RW.pil[key].set(t, R_(t, at, at + .5));
    if (t > at + .2) { const [x, y] = toScreen3(rp(key, 20)); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y, 80, '#FFD27A', .6 * R_(t, at, at + .4)); c.restore();
      const left = x > 620, dy = [70, 70, -100, -110, -90][i];
      textA(c, name, x + (left ? -20 : 20), y + dy, '700 34px Cinzel', GOLD, left ? 'right' : 'left', t - at - .2);
      textA(c, part, x + (left ? -20 : 20), y + dy + 38, 'italic 30px Marcellus', CREAM, left ? 'right' : 'left', 1, R_(t, at + .3, at + .6)); }
  });
  { const g = c.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, 'rgba(14,10,20,1)'); g.addColorStop(.55, 'rgba(14,10,20,.7)'); g.addColorStop(1, 'rgba(14,10,20,0)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 520); }
  capBand(c); LATER(c, t, TL.PANCH, 1e9);
} });
// ================= 14 · tradition: the Pandavas built the first temple here (it rises course by course over the rock) =================
SHOTS.push({ a: TL.BUILT, b: TL.REAL, xf: .3, draw(c, u, t) {
  reset(); const ex = KW.mood('golden', { t, ancient: true, hump: true, humpGlow: .4, sunDir: [-.75, .26, .45], snow: .1, center: [0, 0, 0], shadow: 120, fog: .00008, envK: .5, sun: 3.4 });
  const b = easeOut(R_(t, TL.BUILT + .3, TL.FIRSTW + .8)), T = KW.temple; T.visible = true;
  // the temple built up course by course: a level plane rising through it clips what is not yet laid (no squashing,
  // so its light and shadows hold still)
  const top = new THREE.Box3().setFromObject(T).max.y + .5, lay = lerp(-.3, top, b); BUILD_PLANE.constant = lay; GL3.localClippingEnabled = true;
  T.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { m.clippingPlanes = [BUILD_PLANE]; m.clipShadows = true; }); });
  const a = lerp(.5, .3, clamp(u / 3.6)), R0 = 82;
  render3(c, KW.scene, cam({ pos: above([Math.sin(a) * R0, 18, Math.cos(a) * R0], 3), at: [0, 10, -4], fov: 46 }), { exposure: ex * .95, fx: lens(R0, G_GOLD, { ap: .5, bloom: .08 }) });
  T.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { m.clippingPlanes = null; }); }); GL3.localClippingEnabled = false;
  // dust where the stones settle
  { const da = Math.sin(Math.PI * b); if (da > .01) { const [x, y] = toScreen3([0, Math.min(lay, top - 3), -4]); c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 10; i++) { const r = lcg(i + 3); glow(c, x + (r() - .5) * 360, y + (r() - .5) * 40, 60 + r() * 50, '#FFD8A0', .12 * da); } c.restore(); } }
  for (let i = 0; i < 5; i++) pandava(c, 110 + i * 64, 1180 - (i % 2) * 12, .2, { i, flip: true, prop: false, lt: { ...LT.sil, edge: { col: '#FFB070', w: 2, a: .8 } } });
  if (t > TL.FIRSTW - .1) jTag(c, t, TL.FIRSTW - .1, TL.REAL + .1, 'THE FIRST TEMPLE', 540, 530, { align: 'center', size: 32, col: JCOL.gold });
  capBand(c); TRAD(c, t, TL.BUILT, 1e9);
} });
// ================= the real temple, in 1882… and today (photographs) =================
SHOTS.push({ a: TL.REAL, b: TL.HUMP, xf: .3, draw(c, u, t) {
  photoBg(c);
  const sw = TL.TODAYP - .2;
  photoCard(c, PICS.k1882, [60, 140, 520, 330], 540, 880, 940, 597, t, TL.REAL + .05, sw + .25, { filter: 'sepia(.35) contrast(1.08)', credit: 'PHOTO: GEOLOGICAL SURVEY OF INDIA, 1882 · PUBLIC DOMAIN · WIKIMEDIA COMMONS' });
  if (t > TL.Y1882 - .1) jTag(c, t, TL.Y1882 - .1, sw + .2, '1882', 540, 1220, { align: 'center', size: 40, col: JCOL.gold });
  photoCard(c, PICS.kNow, [140, 20, 760, 500], 540, 880, 940, 618, t, sw, 1e9, { filter: 'saturate(1.05) contrast(1.04)', credit: 'PHOTO: PHOTOS WORLDWIDE · CC0 · WIKIMEDIA COMMONS' });
  sticker(c, t, TL.REAL + .25, 'REAL PHOTO', 540, 470, { size: 46, col: '#F15A24' });
} });
// ================= 16 · inside: no tall linga, just a rock, worshipped as the hump he left behind (the door; the dark sanctum) =================
SHOTS.push({ a: TL.HUMP, b: TL.ASK, xf: .3, draw(c, u, t) {
  reset(); const inside = t > TL.ROCKW - .35;
  if (!inside) {
    const ex = KW.mood('blue', { t, snow: .1, door: 1, lights: 1, lamps: 1, sunDir: [-.9, .15, .3], envK: .6, bgK: .7, center: [0, 0, 10] });
    const k = easeIO(R_(t, TL.HUMP, TL.ROCKW - .3)), D = KW.at.door;
    render3(c, KW.scene, cam({ pos: above(LP3([10, 4, 56], [D[0], D[1] + 1.6, D[2] + 7], k), 1.5), at: LP3([0, 10, 0], [D[0], D[1] + 2.4, D[2]], k), fov: 46 }), { exposure: ex * 1.3, fx: lens(30, G_NIGHT, { ap: .6, bloom: .16 }) });
    flashAt(c, t, TL.ROCKW - .35, .3, '#FFE6B8', 5);
  } else {
    // the sanctum (2D): a low, dark rock shaped like a hump, the diyas' light on it, a marigold garland
    const k = easeIO(R_(t, TL.ROCKW - .35, TL.ASK)), z = lerp(1.3, 1.4, k);
    sky2(c, '#0A0604', '#1C1008', '#060302'); glow(c, 540, 1040, 700, '#8A4A1A', .35);
    for (let i = 0; i < 7; i++) strokePath(c, `M 0 ${640 + i * 90} L 1080 ${640 + i * 90}`, 'rgba(255,190,120,.05)', 2);   // the wall's courses
    c.save(); c.translate(540, 1170); c.scale(z, z);
    const R = 'M -330 40 C -320 -10 -280 -60 -220 -110 C -160 -170 -90 -250 -20 -270 C 30 -280 70 -240 120 -190 C 190 -120 260 -60 310 -10 C 330 10 336 30 330 40 Z';
    fillPath(c, R, '#16120E');
    c.save(); c.clip(new Path2D(R));
    const g1 = c.createRadialGradient(-230, 20, 10, -230, 20, 330); g1.addColorStop(0, 'rgba(255,140,50,.38)'); g1.addColorStop(1, 'rgba(255,150,60,0)'); c.fillStyle = g1; c.fillRect(-340, -300, 680, 360);
    const g2 = c.createRadialGradient(230, 20, 10, 230, 20, 330); g2.addColorStop(0, 'rgba(255,140,50,.34)'); g2.addColorStop(1, 'rgba(255,150,60,0)'); c.fillStyle = g2; c.fillRect(-340, -300, 680, 360);
    const g3 = c.createLinearGradient(0, -280, 0, 40); g3.addColorStop(0, 'rgba(255,230,190,.12)'); g3.addColorStop(.4, 'rgba(0,0,0,0)'); c.fillStyle = g3; c.fillRect(-340, -300, 680, 360);
    for (let i = 0; i < 40; i++) { const r = lcg(i + 70); ellipse(c, -300 + r() * 600, -240 + r() * 270, 6 + r() * 22, 3 + r() * 9, `rgba(${r() < .6 ? '0,0,0' : '255,210,160'},${.12 + r() * .14})`); }   // the stone's grain
    strokePath(c, 'M -20 -268 C -50 -200 -60 -120 -40 -40', 'rgba(255,220,170,.18)', 4); strokePath(c, 'M 120 -190 C 100 -130 110 -70 140 0', 'rgba(0,0,0,.25)', 5);
    c.restore();
    strokePath(c, R.replace(' Z', ''), 'rgba(255,190,110,.5)', 3);
    // a marigold garland across it, the ghee's shine
    for (let i = 0; i <= 22; i++) { const v = i / 22, x = lerp(-250, 240, v), y = lerp(-120, -100, v) + Math.sin(v * Math.PI) * 120; ellipse(c, x, y, 15, 14, i % 2 ? '#F08A10' : '#FFB21A'); ellipse(c, x - 4, y - 4, 5, 4, 'rgba(255,240,200,.6)'); }
    c.restore();
    fillPath(c, 'M 0 1190 L 1080 1190 L 1080 1920 L 0 1920 Z', '#0C0806');
    c.save(); c.globalCompositeOperation = 'lighter'; [[200, 1200], [350, 1240], [730, 1240], [880, 1200]].forEach(([x, y], i) => { const f = 1 + .12 * Math.sin(t * 13 + i * 2); glow(c, x, y - 20, 160 * f, '#FF9A40', .5); glow(c, x, y - 26, 28 * f, '#FFF0C0', .95); }); c.restore();
    [[200, 1200], [350, 1240], [730, 1240], [880, 1200]].forEach(([x, y]) => fillPath(c, `M ${x - 34} ${y - 6} C ${x - 30} ${y + 16} ${x + 30} ${y + 16} ${x + 34} ${y - 6} Z`, '#5A3A18'));
    const v = c.createRadialGradient(540, 1000, 300, 540, 1000, 900); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.85)'); c.fillStyle = v; c.fillRect(0, 0, 1080, 1920);
    if (t > TL.HUMPW - .1) jTag(c, t, TL.HUMPW - .1, TL.ASK + .1, 'HIS HUMP · THE BACK OF THE BUFFALO', 540, 620, { align: 'center', size: 30, col: JCOL.gold });
  }
  capBand(c); TRAD(c, t, TL.BUILT, 1e9);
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
// ================= 24 · next: who was here before the Pandavas… and the night of the flood =================
SHOTS.push({ a: TL.NEXT, b: TL.CARD, xf: .25, draw(c, u, t) {
  reset(); const ex = duskIndia({ exposure: .95 }); I3.border.set(1, 1.4, .45);
  PIL.forEach((p, i) => p.set(t, i === 4 ? 0 : .2)); P_KED.set(t, 1);
  render3(c, I3.scene, indiaCam({ lon: 79.3, lat: 29.6, zoom: .34 - u * .01, back: 300 }), { exposure: ex * 1.1 });
  pin3(c, 'KEDARNATH', I3.at(JL[4].lon, JL[4].lat), t, TL.NEXT + .2, { size: 50, dy: -100, col: GOLD, spacing: 4 });
  sticker(c, t, TL.NEXT + .1, 'NEXT · PART 2', 540, 1110, { size: 66, col: '#C8281E' });
} });
// ================= 25 · the card =================
SHOTS.push({ a: TL.CARD, b: PROJECT.duration + 1, xf: .3, draw(c, u, t) { seriesCard(c, u, t, { next: 'EPISODE 8 · KEDARNATH II · NEXT' }); } });
