// mk1.js: 12 JYOTIRLINGAS Episode 3, MALLIKARJUNA PART 1: the son who left home. "Shiva and Parvati's son walked out on
// them… in anger. So they came here, to bring him home. And they never left." The race (whoever goes round the whole
// earth first marries first), Kartikeya off at once, Ganesha circling his parents seven times ("a son's holiest place is
// at his parents' feet"), his wedding to Siddhi and Buddhi; Narada tells Kartikeya it was a trick; he leaves for the
// Krauncha mountain; Parvati: "let us go to him"; Shiva sends gods and sages; then the parents come themselves; he goes
// three yojanas further; they stay as light, Mallikarjuna; Shiva visits on every new moon, Parvati on every full moon
// (Shiva Purana: Rudra Samhita, Kumara Khanda 19–20; Kotirudra 15). Srisailam today. Ask: tag the one who'd come after
// you. Part 2 teaser: the king and the sword (mlk.js). The world and the hall are mlk_sets.js; the 2D helpers mlk_props.js.
LOOK.bloom = .03; LOOK.grain = .07; LOOK.vignette = .78;
Object.assign(CAP, { font: 'Oswald', weight: 600, size: 60, maxW: 900, x: 540, gold: '#FFC65A', lit: '#FFF6E6', dim: .3 });
const CAPY = 1330;
VO.caps.forEach((k, i) => say(i ? k.a : -1, k.b, k.text, { at: i ? k.at : k.at.map(() => -1), y: k.y ?? CAPY }));
PICS.ashCover = Object.assign(new Image(), { src: 'assets/rk/ashwatthama_cover.jpg' });

['night2', 'evening', 'dawn', 'lamplit'].forEach(n => env3(new THREE.Scene(), n, { bg: true }));
const SW = srWorld3(), HL = hall3(), TMP = SW.temple, K3 = kailash3(), GL = globe3(), I3 = india3();
const P_SRI = pillar3(I3.scene, I3.at(JL[1].lon, JL[1].lat), { h: 160, r: 3.4, col: '#FFD890' });
const KAIL = { lon: 81.3119, lat: 31.0675 }, SRI = { lon: JL[1].lon, lat: JL[1].lat };
const COL = { shiva: '#E8F2FF', parvati: '#FFB0C4', kart: '#7FF0E0', gan: '#FFC860', narada: '#C8D8FF' };

// ---------- the lens, the cameras ----------
const G_GOLD = { sh: '#24405A', hi: '#FFB070', split: .16, contrast: 1.16 }, G_DAWN = { sh: '#283C5C', hi: '#FFD0A0', split: .12, contrast: 1.13 };
const G_NIGHT = { sh: '#0A1230', hi: '#FFB070', split: .22, contrast: 1.14 }, G_BLUE = { sh: '#10284A', hi: '#FFC080', split: .22, contrast: 1.1 }, G_HALL = { sh: '#141A30', hi: '#FFC080', split: .14, contrast: 1.14 };
const lens = (focus, g = G_GOLD, o = {}) => ({ dof: o.dof === 0 ? undefined : { focus, aperture: o.ap ?? 1.1, max: 12, nearK: .6 }, bloom: { k: o.bloom ?? .06, thresh: 1.6, knee: .6, radius: 1 }, ca: .0012,
  grade: { contrast: g.contrast, sat: o.sat ?? 1.02, temp: 0, tint: 0, lift: 0, gamma: 1, gain: o.gain ?? 1, shadows: g.sh, highlights: g.hi, split: g.split } });
const cam = (o) => { CAM3.near = o.near ?? .5; CAM3.far = o.far ?? 60000; return cam3(o); };
const LP3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const reset = () => { TMP.visible = true; SW.town.im.visible = true; TMP.gild(1e4); SW.pillar.set(0, 0); GOPN0(); HL.sword.visible = false; P_SRI.set(0, 0); I3.border.set(0); CAM3.far = 60000; CAM3.near = .5; };
const GOPN0 = () => TMP.gop.north.collapse(0, 0);
const legend = () => { TMP.visible = false; SW.town.im.visible = false; };
const indiaCam = (k = 0, o = {}) => { CAM3.far = 12000; CAM3.near = 4; const c = I3.at(o.lon ?? 80, o.lat ?? 21); return cam3({ pos: [c[0], lerp(680, 640, k) * (o.zoom || 1), c[2] + lerp(330, 300, k) * (o.zoom || 1) + 95], at: [c[0], 0, c[2] + 95], fov: 44 }); };
const duskIndia = (o = {}) => I3.mood('space', { focus: 1, sun: 1.7, hemi: .3, exposure: .9, sunAt: [-.6, .45, .5], at: I3.at(80, 21), shadow: 320, ...o });
const arc3 = (c, A, B, k, col, w, a = 1, o = {}) => { if (k <= 0) return; const p0 = I3.at(A.lon, A.lat), p1 = I3.at(B.lon, B.lat), L = Math.hypot(p1[0] - p0[0], p1[2] - p0[2]);
  c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.shadowColor = col; c.shadowBlur = 14; c.setLineDash([22, 14]); c.beginPath();
  for (let i = 0; i <= 60; i++) { const v = i / 60 * k, [x, y, z] = toScreen3([lerp(p0[0], p1[0], v), lerp(p0[1], p1[1], v) + Math.sin(Math.PI * v) * L * (o.lift ?? .12), lerp(p0[2], p1[2], v)]); if (z > 1) continue; i ? c.lineTo(x, y) : c.moveTo(x, y); }
  c.stroke(); c.restore(); };
const arcPt = (A, B, v, lift = .12) => { const p0 = I3.at(A.lon, A.lat), p1 = I3.at(B.lon, B.lat), L = Math.hypot(p1[0] - p0[0], p1[2] - p0[2]); return [lerp(p0[0], p1[0], v), lerp(p0[1], p1[1], v) + Math.sin(Math.PI * v) * L * lift + 2, lerp(p0[2], p1[2], v)]; };
const capBand = (c, a = .42) => band(c, 1210, 1460, a);
const TAGK = (c, t, a, b) => cornerTag(c, t, a, b, 'SHIVA PURANA · KUMARA KHANDA 19–20', JCOL.gold);
const TAGJ = (c, t, a, b) => cornerTag(c, t, a, b, 'SHIVA PURANA · KOTIRUDRA 15', JCOL.gold);
// a light at a screen point (orb2 with no trail), and a small name under it
const dot2 = (c, x, y, col, k = 1, r = 22) => orb2(c, [[x, y]], col, k, r);
const name2 = (c, s, x, y, t, at, col = CREAM) => { if (t >= at) text(c, s, x, y, '700 30px Cinzel', col, { pop: t - at, spacing: 3, glow: ['rgba(0,0,0,.9)', 14] }); };

// ---------- Kailash ----------
const SUMMIT = [0, 21.6, 0];
const kai = (c, t, moodName, pose, o = {}) => { const ex = K3.mood(moodName, { at: [0, 12, 0], shadow: 70, ...(o.mood || {}) }); K3.set(t, { clouds: o.clouds ?? .7, plume: o.plume ?? .6 });
  CAM3.near = .5; CAM3.far = 4500; render3(c, K3.scene, cam3({ fov: 40, ...pose }), { exposure: ex * (o.ex ?? 1), fx: lens(o.focus ?? 60, o.g || G_GOLD, { ap: .7 }) }); };
// the family's lights on the summit, in screen space round its point: parents together, sons beside them
const family = (c, t, o = {}) => {
  const [x, y, z] = toScreen3(SUMMIT); if (z > 1) return [x, y]; const s = (o.s ?? 1) * .8, by = y - 50 * s;
  if (o.parents !== false) { dot2(c, x - 28 * s, by + (o.sit ?? 0), COL.shiva, o.pk ?? 1, 24 * s); dot2(c, x + 28 * s, by + (o.sit ?? 0), COL.parvati, (o.pk ?? 1) * (o.pdim ?? 1), 22 * s); }
  if (o.kart) dot2(c, x - 130 * s + (o.kx ?? 0), by + 10 * s + (o.ky ?? 0), COL.kart, o.kart, 20 * s);
  if (o.gan) dot2(c, x + 130 * s, by + 10 * s, COL.gan, o.gan, 22 * s);
  return [x, by];
};

// ================= 1 · the hook: Kailash at alpenglow; the son's light leaves the summit (frame 0 finished) =================
const LEAVE = (v) => [lerp(0, -30, v), lerp(21.8, 13, v) + Math.sin(Math.PI * v) * 4, lerp(0, 34, v)];
SHOTS.push({ a: 0, b: TL.HOME, draw(c, u, t) {
  reset(); const k = clamp(t / TL.HOME);
  kai(c, t, 'alpen', { pos: [lerp(26, 22, k), lerp(12, 13, k), lerp(105, 95, k)], at: [0, 15, 0] }, { focus: 100 });
  const go = R_(t, 1.1, TL.ANGER0 + .3);
  family(c, t, { kart: go > 0 ? 0 : 1, pk: .9 });
  if (go > 0) orbPath(c, LEAVE, go, COL.kart, { trail: .03, r: 24 });
  cornerTag(c, t, -1, TL.RACE, '12 JYOTIRLINGAS · MALLIKARJUNA · PART 1', JCOL.gold);
} });
// ================= 2 · so they came here, to bring him home (the plateau at blue hour, two lights coming down) =================
SHOTS.push({ a: TL.HOME, b: TL.NEVER, xf: .25, draw(c, u, t) {
  reset(); legend(); const ex = SW.mood('blue', { t, rot: 2.6, lights: 0, lamps: 0, bgK: .62, sun: 1.3 });
  render3(c, SW.scene, cam({ pos: LP3([-640, 120, 520], [-600, 128, 480], clamp(u / 2.4)), at: [400, 40, -900], fov: 42 }), { exposure: ex * 1.05, fx: lens(1500, G_BLUE) });
  const down = R_(t, TL.HOME, TL.HOMEW + .3);
  orbPath(c, (v) => [lerp(-200, -10, v), lerp(1400, 30, ease(v)), lerp(-1600, -6, v)], down, COL.shiva, { trail: .02, r: 26 });
  orbPath(c, (v) => [lerp(400, 6, v), lerp(1300, 30, ease(v)), lerp(-1500, 8, v)], down * .98, COL.parvati, { trail: .02, r: 24 });
  cornerTag(c, t, -1, TL.RACE, '12 JYOTIRLINGAS · MALLIKARJUNA · PART 1', JCOL.gold);
} });
// ================= 3 · and they never left (a pillar of light) =================
const pillarShot = (c, t, u, t0, o = {}) => {
  reset(); legend(); const ex = SW.mood('night', { t, lights: 0, lamps: 0, bgK: .7 });
  SW.pillar.set(t, R_(t, t0, t0 + .8)); const k = easeOut(clamp(u / 3));
  render3(c, SW.scene, cam({ pos: [lerp(260, 330, k), lerp(30, 60, k), lerp(380, 470, k)], at: [-10, lerp(120, 260, k), 0], fov: 46 }), { exposure: ex * 1.15, fx: lens(450, G_NIGHT, { bloom: .1 }) });
  flashAt(c, t, t0 + .05, .9, '#FFE8C0', 3.5);
};
SHOTS.push({ a: TL.NEVER, b: TL.RACE, xf: .15, draw(c, u, t) { pillarShot(c, t, u, TL.NEVER - .05); cornerTag(c, t, -1, TL.RACE, '12 JYOTIRLINGAS · MALLIKARJUNA · PART 1', JCOL.gold); } });
// ================= 4 · it began with a race: two sons, one question =================
SHOTS.push({ a: TL.RACE, b: TL.COND, xf: .3, draw(c, u, t) {
  reset(); const k = clamp(u / 5);
  kai(c, t, 'golden', { pos: [lerp(30, 24, k), lerp(14, 15, k), lerp(80, 72, k)], at: [0, 16, 0] }, { focus: 80 });
  const [x, y] = family(c, t, { kart: R_(t, TL.RACE + .9, TL.RACE + 1.3), gan: R_(t, TL.RACE + 1.1, TL.RACE + 1.5) });
  name2(c, 'KARTIKEYA', x - 130, y + 70, t, TL.RACE + 1.2, '#BFF8F0'); name2(c, 'GANESHA', x + 130, y + 70, t, TL.RACE + 1.4, '#FFE2A0');
  if (t > TL.FIRST - .2) sticker(c, t, TL.FIRST - .1, 'WHO MARRIES FIRST?', 540, 1120, { size: 58, col: '#C8281E' });
  TAGK(c, t, TL.RACE, TL.RET);
} });
// ================= 5 · whoever goes round the whole earth first (the globe) =================
const RING = Array.from({ length: 181 }, (_, i) => [80 + i * 2, 22]);
SHOTS.push({ a: TL.COND, b: TL.KART, xf: .3, draw(c, u, t) {
  reset(); render3(c, GL.scene, GL.cam(80 - u * 4, 20, 230, { tilt: 18 }), { exposure: GL.mood({ side: .5 }) });
  GL.path(c, RING, { k: R_(t, TL.EARTH - .4, TL.RETURNS + .5), col: '#FFD27A', w: 5 });
  jTag(c, t, TL.EARTH - .1, TL.KART, 'ROUND THE WHOLE EARTH', 540, 600, { align: 'center', size: 32 });
  TAGK(c, t, TL.RACE, TL.RET);
} });
// ================= 6 · Kartikeya set off at once (his light races round the globe) =================
const ORBIT = (v) => GL.ll(80 + v * 360, 22, 6);
SHOTS.push({ a: TL.KART, b: TL.GAN, xf: .15, draw(c, u, t) {
  reset(); const v = R_(t, TL.KART + .1, TL.GAN + .4) * .55;
  render3(c, GL.scene, GL.cam(80 + v * 360 - 25, 20, 230, { tilt: 18 }), { exposure: GL.mood({ side: .5 }) });
  GL.path(c, RING, { k: 1, col: 'rgba(255,210,122,.45)', w: 3, head: 0, glow: 0 });
  const pts = []; for (let i = 0; i < 16; i++) { const p = ORBIT(Math.max(0, v - i * .006)); if (!GL.visible(p)) break; const [x, y] = toScreen3(p); pts.push([x, y]); }
  orb2(c, pts, COL.kart, 1, 26);
  if (t > TL.KART + .15) name2(c, 'KARTIKEYA', pts[0] ? pts[0][0] : 540, (pts[0] ? pts[0][1] : 900) + 70, t, TL.KART + .2, '#BFF8F0');
  TAGK(c, t, TL.RACE, TL.RET);
} });
// ================= 7 · Ganesha stayed: seated his parents, walked round them seven times =================
SHOTS.push({ a: TL.GAN, b: TL.FEET, xf: .3, draw(c, u, t) {
  reset(); const k = clamp(u / 7);
  kai(c, t, 'golden', { pos: [lerp(24, 20, k), lerp(16, 17, k), lerp(62, 54, k)], at: [0, 17.5, 0] }, { focus: 58 });
  const [x, y] = family(c, t, { parents: true, sit: 0, s: 1.5 });
  const lap = R_(t, TL.WALKED - .1, TL.SEVEN + .5) * 7, a = lap * TAU + Math.PI / 2;
  if (lap > 0 && lap < 7) { const pts = []; for (let i = 0; i < 14; i++) { const aa = a - i * .09; pts.push([x + Math.cos(aa) * 150, y + Math.sin(aa) * 55]); } orb2(c, pts, COL.gan, 1, 26); }
  else dot2(c, x + (lap >= 7 ? 0 : 150), y + (lap >= 7 ? 90 : 0), COL.gan, 1, 26);
  if (lap > 0) text(c, String(Math.min(7, Math.floor(lap) + 1)), 540, 760, '400 150px Anton', '#FFC65A', { glow: ['rgba(255,150,60,.5)', 30], pop: (lap % 1) * 2 + .4 });
  name2(c, 'GANESHA', x + 150, y + 70, t, TL.GAN + .1, '#FFE2A0');
  capBand(c);
  TAGK(c, t, TL.RACE, TL.RET);
} });
// ================= 8 · a son's holiest place is at his parents' feet =================
SHOTS.push({ a: TL.FEET, b: TL.WON, xf: .3, draw(c, u, t) {
  reset(); const k = clamp(u / 5);
  kai(c, t, 'golden', { pos: [lerp(19, 17, k), lerp(17, 17.5, k), lerp(52, 47, k)], at: [0, 18, 0] }, { focus: 50 });
  const [x, y] = family(c, t, { s: 1.8 }); dot2(c, x, y + 110, COL.gan, 1, 28);
  glow(c, x, y + 40, 360, '#FFC860', .22, 'screen');
  capBand(c, .5);
  TAGK(c, t, TL.RACE, TL.RET);
} });
// ================= 9 · he won; he married Siddhi and Buddhi =================
SHOTS.push({ a: TL.WON, b: TL.RET, xf: .3, draw(c, u, t) {
  reset(); kai(c, t, 'golden', { pos: [-16 - u * .3, 17, 56], at: [0, 18, 0] }, { focus: 56 });
  const [x, y] = family(c, t, { s: 1.4 });
  const gx = x, gy = y + 120; dot2(c, gx, gy, COL.gan, 1, 28);
  const j = R_(t, TL.SIDDHI - .3, TL.BUDDHI + .2);
  dot2(c, gx - lerp(260, 70, R_(t, TL.SIDDHI - .3, TL.SIDDHI + .3)), gy, '#FFE6F0', clamp(j * 3), 18);
  dot2(c, gx + lerp(260, 70, R_(t, TL.BUDDHI - .3, TL.BUDDHI + .3)), gy, '#E0D4FF', R_(t, TL.BUDDHI - .3, TL.BUDDHI), 18);
  name2(c, 'SIDDHI', gx - 90, gy + 60, t, TL.SIDDHI, '#FFE6F0'); name2(c, 'BUDDHI', gx + 90, gy + 60, t, TL.BUDDHI, '#E0D4FF');
  if (t > TL.SIDDHI) { const r = lcg(Math.floor(t * 12)); c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) glow(c, gx + (r() - .5) * 600, gy - 300 + r() * 500, 6 + r() * 12, '#FFD890', .7); c.restore(); }
  capBand(c);
  TAGK(c, t, TL.RACE, TL.RET);
} });
// ================= 10 · Kartikeya came home; Narada told him: it was a trick =================
SHOTS.push({ a: TL.RET, b: TL.NARADA - .3, xf: .3, draw(c, u, t) {
  reset(); const v = .55 + R_(t, TL.RET, TL.NARADA - .3) * .45;
  render3(c, GL.scene, GL.cam(80 + v * 360 - 25, 20, 230, { tilt: 18 }), { exposure: GL.mood({ side: .5 }) });
  GL.path(c, RING, { k: 1, col: 'rgba(255,210,122,.45)', w: 3, head: 0, glow: 0 });
  const pts = []; for (let i = 0; i < 16; i++) { const p = ORBIT(Math.max(0, v - i * .006)); if (!GL.visible(p)) break; const [x, y] = toScreen3(p); pts.push([x, y]); }
  orb2(c, pts, COL.kart, 1, 26);
  TAGK(c, t, TL.RACE, TL.RET + 99);
} });
SHOTS.push({ a: TL.NARADA - .3, b: TL.ANG, xf: .2, draw(c, u, t) {
  reset(); kai(c, t, 'golden', { pos: [-22, 17, 58], at: [0, 18, 0] }, { focus: 58, mood: { exposure: .8 } });
  const [x, y] = family(c, t, { s: 1.4, pk: .6 });
  dot2(c, x - 230, y + 80, COL.kart, 1, 26); name2(c, 'KARTIKEYA', x - 230, y + 150, t, TL.NARADA - .3, '#BFF8F0');
  dot2(c, x - 120 + Math.sin(t * 2) * 6, y + 20, COL.narada, R_(t, TL.NARADA - .3, TL.NARADA), 16); name2(c, 'NARADA', x - 120, y - 40, t, TL.NARADA, '#D8E4FF');
  if (t > TL.TRICK - .1) sticker(c, t, TL.TRICK - .05, 'A TRICK?', 540, 1110, { size: 72, col: '#C8281E' });
  capBand(c);
  TAGK(c, t, TL.RACE, TL.ANG + 99);
} });
// ================= 11 · "I won't stay a moment"; he bowed to his father and left for Krauncha =================
SHOTS.push({ a: TL.ANG, b: TL.BOWED + .9, xf: .2, draw(c, u, t) {
  reset(); kai(c, t, 'alpen', { pos: [-20, 17, 60], at: [0, 18, 0] }, { focus: 60 });
  const flare = .5 + .5 * Math.sin(t * 9), bow = R_(t, TL.BOWED - .1, TL.BOWED + .4) * (1 - R_(t, TL.BOWED + .5, TL.BOWED + .8));
  const [x, y] = family(c, t, { s: 1.4, pk: .7 });
  const kx = x - 200 + bow * 120, ky = y + 70 + bow * 30;
  glow(c, kx, ky, 120, '#FF5A3A', .35 * flare * (1 - bow), 'screen'); dot2(c, kx, ky, COL.kart, 1, 26 + 6 * flare);
  capBand(c);
  TAGK(c, t, TL.RACE, TL.GRIEF);
} });
SHOTS.push({ a: TL.BOWED + .9, b: TL.GRIEF, xf: .2, draw(c, u, t) {
  reset(); const ex = duskIndia({ exposure: .85 }); I3.border.set(1, 2.4, .5);
  const k = R_(t, TL.BOWED + .9, TL.KRAUNCHA + .4);
  render3(c, I3.scene, indiaCam(0, { lon: lerp(80.5, 79, k), lat: lerp(33.5, 25.5, k), zoom: lerp(.72, .6, k) }), { exposure: ex * 1.15 });
  arc3(c, KAIL, SRI, k, 'rgba(127,240,224,.75)', 4);
  orbPath(c, (v) => arcPt(KAIL, SRI, v), k, COL.kart, { trail: .025, r: 24 });
  pin3(c, 'KAILASH', I3.at(KAIL.lon, KAIL.lat), t, TL.BOWED + .9, { size: 34, dy: -46, col: '#E8F2FF', spacing: 4 });
  pin3(c, 'KRAUNCHA PARVAT', I3.at(SRI.lon, SRI.lat), t, TL.KRAUNCHA, { size: 40, dy: -64, col: GOLD, spacing: 3 });
  TAGK(c, t, TL.RACE, TL.GRIEF);
} });
// ================= 12 · Parvati was heartbroken: "let us go to him" (Kailash at blue hour) =================
SHOTS.push({ a: TL.GRIEF, b: TL.SENT, xf: .3, draw(c, u, t) {
  reset(); const k = clamp(u / 4);
  kai(c, t, 'blue', { pos: [lerp(20, 17, k), 16, lerp(60, 54, k)], at: [0, 17.5, 0] }, { focus: 56, g: G_BLUE, ex: 1.15, clouds: .5 });
  const [x, y] = family(c, t, { s: 1.6, pdim: .55 + .25 * Math.sin(t * 1.6) });
  glow(c, x + 45, y, 200, '#FF8AA8', .25 + .1 * Math.sin(t * 1.6), 'screen');
  capBand(c);
  TAGK(c, t, TL.GRIEF, TL.SENT);
} });
// ================= 13 · Shiva sent gods and sages to bring him back; he would not listen =================
SHOTS.push({ a: TL.SENT, b: TL.CAME, xf: .3, draw(c, u, t) {
  reset(); const ex = duskIndia({ exposure: .85 }); I3.border.set(1, 2.4, .5); P_SRI.set(t, .5);
  render3(c, I3.scene, indiaCam(0, { lon: 79.8, lat: 29, zoom: .66 }), { exposure: ex * 1.15 });
  for (let i = 0; i < 14; i++) { const t0 = TL.GODS - .3 + i * .08, go = R_(t, t0, t0 + 1.6), back = R_(t, TL.LISTEN - .2 + i * .03, TL.LISTEN + .9);
    if (go <= 0) continue; const v = back > 0 ? 1 - back : go, off = (i - 7) * .006;
    orbPath(c, (w) => { const p = arcPt(KAIL, SRI, w, .12 + off); return [p[0] + (i - 7) * 4, p[1], p[2]]; }, Math.max(.01, v), '#E8EEFF', { trail: .02, r: 10, a: .8 * (1 - back * .6) }); }
  pin3(c, 'KAILASH', I3.at(KAIL.lon, KAIL.lat), t, TL.SENT, { size: 30, dy: -44, col: '#E8F2FF', spacing: 4 });
  jTag(c, t, TL.GODS, TL.CAME, 'GODS AND SAGES', 540, 600, { align: 'center', size: 32 });
  if (t > TL.LISTEN - .1) sticker(c, t, TL.LISTEN, 'NO.', 540, 1100, { size: 80, col: '#C8281E' });
  TAGJ(c, t, TL.SENT, TL.CAME);
} });
// ================= 14 · so his parents came themselves =================
SHOTS.push({ a: TL.CAME, b: TL.MOVED, xf: .3, draw(c, u, t) {
  reset(); const ex = duskIndia({ exposure: .85 }); I3.border.set(1, 2.4, .5);
  const k = R_(t, TL.CAME + .1, TL.MOVED + .1);
  render3(c, I3.scene, indiaCam(0, { lon: lerp(80.5, 79, k), lat: lerp(33, 25.5, k), zoom: lerp(.72, .6, k) }), { exposure: ex * 1.15 });
  orbPath(c, (v) => { const p = arcPt(KAIL, SRI, v, .13); return [p[0] - 5, p[1], p[2]]; }, k, COL.shiva, { trail: .03, r: 26 });
  orbPath(c, (v) => { const p = arcPt(KAIL, SRI, v, .11); return [p[0] + 5, p[1], p[2]]; }, k * .99, COL.parvati, { trail: .03, r: 24 });
  pin3(c, 'SHIVA', arcPt(KAIL, SRI, Math.max(.02, k), .13), t, TL.THEMSELVES - .2, { size: 28, dy: -46, col: '#E8F2FF', spacing: 3, alpha: 1 - k * .7 });
  pin3(c, 'PARVATI', arcPt(KAIL, SRI, Math.max(.02, k * .99), .11), t, TL.THEMSELVES, { size: 28, dy: 50, col: '#FFC8D6', spacing: 3, alpha: 1 - k * .7 });
  TAGK(c, t, TL.CAME, TL.STAYED);
} });
// ================= 15 · he went three yojanas further away (the plateau at dusk) =================
const FAR = [5200, 900, -7400];
SHOTS.push({ a: TL.MOVED, b: TL.STAYED, xf: .3, draw(c, u, t) {
  reset(); legend(); const ex = SW.mood('blue', { t, rot: 2.6, lights: 0, lamps: 0, bgK: .62, sun: 1.3 });
  render3(c, SW.scene, cam({ pos: LP3([-640, 120, 520], [-600, 128, 480], clamp(u / 3)), at: [400, 40, -900], fov: 42 }), { exposure: ex * 1.05, fx: lens(1500, G_BLUE) });
  const down = R_(t, TL.MOVED - .3, TL.YOJ);
  orbPath(c, (v) => [lerp(-200, -10, v), lerp(1400, 30, ease(v)), lerp(-1600, -6, v)], down, COL.shiva, { trail: .02, r: 26 });
  orbPath(c, (v) => [lerp(400, 6, v), lerp(1300, 30, ease(v)), lerp(-1500, 8, v)], down * .98, COL.parvati, { trail: .02, r: 24 });
  const away = R_(t, TL.YOJ - .1, TL.AWAY + .5);
  orbPath(c, (v) => [lerp(260, FAR[0], v), lerp(60, FAR[1], v) + Math.sin(Math.PI * v) * 600, lerp(-260, FAR[2], v)], Math.max(.001, away), COL.kart, { trail: .015, r: 22 });
  jTag(c, t, TL.YOJ - .05, TL.STAYED + .2, '3 YOJANAS  ≈ 36 KM', 540, 640, { align: 'center', size: 34 });
  TAGK(c, t, TL.CAME, TL.STAYED);
} });
// ================= 16 · so they stayed: a pillar of light, Mallikarjuna =================
SHOTS.push({ a: TL.STAYED, b: TL.VISITS, xf: .2, draw(c, u, t) {
  pillarShot(c, t, u, TL.LIGHT - .45);
  const merge = R_(t, TL.STAYED, TL.LIGHT - .4);
  if (merge < 1) { orbPath(c, (v) => [lerp(-40, -10, v), 40 - v * 30, lerp(-30, 0, v)], merge, COL.shiva, { r: 26 }); orbPath(c, (v) => [lerp(30, -10, v), 40 - v * 30, lerp(40, 0, v)], merge, COL.parvati, { r: 24 }); }
  goldName(c, t, TL.MALLI - .05, TL.VISITS + .2, 'MALLIKARJUNA', 'JYOTIRLINGA 2 OF 12', 1060, { size: 84 });
  TAGK(c, t, TL.STAYED, TL.VISITS);
} });
// ================= 17 · every new moon Shiva visits his son, every full moon Parvati =================
SHOTS.push({ a: TL.VISITS, b: TL.TODAY, xf: .3, draw(c, u, t) {
  reset(); legend(); const ex = SW.mood('night', { t, lights: 0, lamps: 0, bgK: .38 }); SW.pillar.set(t, .55);
  render3(c, SW.scene, cam({ pos: [-520 - u * 8, 90, 620], at: [700, 160, -1100], fov: 46 }), { exposure: ex * 1.1, fx: lens(900, G_NIGHT, { bloom: .1 }) });
  const ph = R_(t, TL.PARV - .2, TL.FULL - .1); moon2(c, 770, 610, 62, ph * ph * .98 + .02, { a: 1 });
  const go1 = R_(t, TL.NEW - .2, TL.PARV), go2 = R_(t, TL.FULL - .15, TL.TODAY - .1);
  const toSon = (v) => [lerp(-10, FAR[0], v), lerp(300, FAR[1], v) + Math.sin(Math.PI * v) * 900, lerp(0, FAR[2], v)];
  if (go1 > 0 && go1 < 1) orbPath(c, toSon, go1, COL.shiva, { trail: .02, r: 24 });
  if (go2 > 0 && go2 < 1) orbPath(c, toSon, go2, COL.parvati, { trail: .02, r: 24 });
  jTag(c, t, TL.NEW - .1, TL.PARV + .1, 'AMAVASYA · SHIVA', 540, 840, { align: 'center', size: 34, col: '#9AB8FF' });
  jTag(c, t, TL.FULL - .1, TL.TODAY + .2, 'PURNIMA · PARVATI', 540, 840, { align: 'center', size: 34, col: '#FF9AB0' });
  TAGK(c, t, TL.VISITS, TL.TODAY);
} });
// ================= 18 · that hill is Srisailam: the temple today (dawn) =================
SHOTS.push({ a: TL.TODAY, b: TL.ASK, xf: .15, draw(c, u, t) {
  reset(); const ex = SW.mood('golden', { t, rot: .9, shadow: 180 });
  const k = easeOut(clamp(u / 4.6)), pos = LP3([40, 26, 46], [420, 200, -360], k);
  render3(c, SW.scene, cam({ pos, at: LP3([-10, 14, 0], [0, 4, 0], easeIO(clamp(u / 2))), fov: lerp(40, 38, k) }), { exposure: ex, fx: lens(Math.hypot(...pos), G_GOLD, { ap: .8 }) });
  flashAt(c, t, TL.TODAY, .8, '#FFF0D0', 3.5);
  capBand(c);
  pin2(c, 'SRISAILAM', [0, 40, 0], t, TL.SRI - .05, TL.ASK, { dy: -230, sub: 'Andhra Pradesh', font: '700 64px Cinzel' });
  jTag(c, t, TL.TWELVE - .1, TL.ASK, 'JYOTIRLINGA 2 / 12', 540, 1130, { align: 'center', size: 32 });
} });
// ================= 19 · tag the one who would come after you (blue hour; the two lights over the temple) =================
SHOTS.push({ a: TL.ASK, b: TL.P2, xf: .3, draw(c, u, t) {
  reset(); const ex = SW.mood('blue', { t, rot: .9, lights: .9, lamps: 1 });
  const a = lerp(.3, .1, clamp(u / 4)), R0 = 380;
  render3(c, SW.scene, cam({ pos: [Math.cos(a) * R0, 140, Math.sin(a) * R0], at: [0, 24, 0], fov: 42 }), { exposure: ex, fx: lens(R0, G_BLUE) });
  const [x, y, z] = toScreen3([-10, 70, 0]); if (z < 1) { dot2(c, x - 40 + Math.sin(t) * 6, y, COL.shiva, .9, 24); dot2(c, x + 40 - Math.sin(t) * 6, y, COL.parvati, .9, 22); }
  if (t > TL.TAG - .1) sticker(c, t, TL.TAG, 'TAG THEM', 540, 1120, { size: 70, col: '#F15A24' });
  capBand(c);
} });
// ================= 20 · Part 2: the king who raised a sword to his own neck (the shadow) =================
SHOTS.push({ a: TL.P2, b: TL.CARD, xf: .2, draw(c, u, t) {
  const push = easeIO(clamp(u / 5)), k = lerp(.4, 1, R_(t, TL.KINGW, TL.NECKW));
  const fl = HL.set(t); reset(); drawShadow({ t, fl, x: 640, s: .86, k, tr: R_(t, TL.NECKW - .4, TL.NECKW) });
  render3(c, HL.scene, cam({ pos: [lerp(10.5, 8.4, push), lerp(1.7, 2.2, push), 2.4], at: [0, lerp(3.0, 3.25, push), 2.3], fov: 44, near: .03, far: 100 }), { exposure: 1, fx: lens(10, G_HALL, { sat: .9 }) });
  sticker(c, t, TL.P2 + .1, 'PART 2', 540, 560, { size: 76, col: '#C8281E' });
  flashAt(c, t, TL.NECKW - .05, .3, '#FF7A50', 6);
} });
// ================= 21 · the card =================
SHOTS.push({ a: TL.CARD, b: PROJECT.duration + 1, xf: .3, draw(c, u, t) { seriesCard(c, u, t, { next: 'MALLIKARJUNA · PART 2 · NEXT' }); } });
