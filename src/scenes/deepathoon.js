// deepathoon.js: "It stayed DARK" (ad 113), the Thiruparankundram Deepathoon on Karthigai Deepam, 24 Nov 2026, in the
// 3D style with the outlets' own headlines on screen. A news explainer, not a retelling: every line is from the reports
// listed in STORYBOARD.md (ThePrint, Bar & Bench, LawBeat, Supreme Court Observer, The Week, TNM, PTI). It takes no side
// on title to the pillar (the Supreme Court left it open) and gives the government's stated reason; it ends on a question.
// The timeline (from the voice) is deepathoon_tl.js, the world deepathoon_sets.js, the cards deepathoon_props.js.
LOOK.bloom = .1;
const CAPY = 1370;

VO.caps.forEach((k, i) => say(i ? k.a : -1, k.b, k.text, { at: i ? k.at : k.at.map(() => -1), y: k.y ?? (i < 2 ? 1180 : CAPY) }));
const capBand = (c, a = .5) => band(c, 1190, 1570, Math.max(a, .55));
const lens = (focus, ap = 1.5, o = {}) => ({ dof: { focus, aperture: ap, max: o.max ?? 6, nearK: .5 },
  bloom: { k: o.bloom ?? .12, thresh: 1.6, knee: .6, radius: 1 },
  grade: { contrast: o.contrast ?? 1.08, sat: o.sat ?? 1.04, temp: o.temp ?? .01, tint: 0, lift: o.lift ?? 0, gamma: 1, gain: o.gain ?? 1 } });
const dist = (p) => CAM3.position.distanceTo(p.isVector3 ? p : V3(...p));
function cam(o) { CAM3.near = o.near ?? .3; CAM3.far = o.far ?? 60000; return cam3(o); }
const R3 = (c, ex, fx) => render3(c, SET.S, CAM3, { exposure: ex, fx });
const add = (p, d) => [p.x + d[0], p.y + d[1], p.z + d[2]];
// night at Deepam: the full moon low in the east, the light from the camera's side so the hill reads (ad 110's lesson)
const MOON = [1.5, .2, { size: .045, stars: .8 }];
const NIGHT = (sunAt, o = {}) => ({ sky: ['blue', 'night', .45], sunAt, sun: 1.15, sunCol: '#A8B8E8', hemi: 1, hemiSky: '#7080C0', hemiGround: '#30281E', exposure: 1.3, moon: MOON, ...o });
const dark2 = (c, a) => fadeK(c, a, '4,3,10');
// tight shadows round a close subject (a wide shadow map gives the pillar acne and turns it black)
const AT = (p, r = 40) => ({ focus: p.toArray(), shR: r });

// ================= A · the hook: the stone pillar, dark, behind barricades; the mandapam's flame beyond =================
SHOTS.push({ a: 0, b: TL.B0 + .25, draw(c, u, t) {
  const k = seg(t, 0, TL.B0 + .25);
  cam({ pos: add(DT, [lerp(-11, -8.6, k), lerp(1.6, 2.1, k), lerp(8.2, 6.4, k)]), at: add(DT, [1.5, 3.3, -1.2]), fov: 44 });
  const ex = SET.set(t, NIGHT([-.62, .42, .62], { fireO: { beacon: .006 }, ...AT(DT) }));
  R3(c, ex, lens(dist(DT), 2.2, { max: 8 }));
  band(c, 990, 1390, .5);
} });

// ================= B · Thiruparankundram: the hill over the town, the gopuram, the lamp on the brow =================
SHOTS.push({ a: TL.B0, b: TL.C0 + .2, xf: .2, draw(c, u, t) {
  const k = easeIO(seg(t, TL.B0, TL.C0 + .2)), a = lerp(-.55, -.25, k), r = lerp(1250, 980, k);
  cam({ pos: [HILLC.x + r * Math.sin(a), lerp(330, 230, k), HILLC.z - r * Math.cos(a)], at: [HILLC.x - 20, 60, HILLC.z], fov: 40 });
  const ex = SET.set(t, NIGHT([.2, .5, -.9], { sky: ['blue', 'night', .3], fireO: { beacon: .01 } }));
  R3(c, ex, lens(dist(HILLC), 0));
  topTitle(c, t, TL.THIRU - .25, TL.FIRST - .3, 'திருப்பரங்குன்றம்', 'THIRUPARANKUNDRAM · MADURAI', { font: `800 76px ${TAMIL}`, sfont: '700 40px Cinzel', scol: GOLD, y: 520, dy: 96, bandA: .4 });
  topTitle(c, t, TL.FIRST - .15, TL.C0 + .1, '1 OF 6', "Murugan's first abode · Arupadai Veedu", { font: '700 100px Cinzel', y: 520, bandA: .4 });
  pin2(c, 'TEMPLE', SET.T3.raja.localToWorld(V3(0, 48, 0)), t, TL.THIRU + .3, TL.C0, { dy: -80, col: CREAM, font: '700 36px Cinzel' });
  capBand(c, .45);
} });

// ================= C · the Deepa Mandapam, its lamp; then across to the other peak: the Deepathoon =================
SHOTS.push({ a: TL.C0, b: TL.D0 + .25, xf: .2, draw(c, u, t) {
  const sw = easeIO(seg(t, TL.C1, TL.C1 + 1.6));
  const p0 = add(MD, [lerp(30, 24, seg(t, TL.C0, TL.C1)), 14, -34]), l0 = add(MD, [0, 8, 0]);
  const p1 = add(DT, [14, 4.5, -15]), l1 = add(DT, [0, 3.2, 0]);
  const mid = at3(.5, p0, p1); mid[1] += 26;
  const pos = sw < .5 ? at3(sw * 2, p0, mid) : at3(sw * 2 - 1, mid, p1);
  cam({ pos: [pos[0], pos[1] + 2 * seg(t, TL.C1 + 1.6, TL.D0), pos[2]], at: at3(sw, l0, l1), fov: lerp(42, 40, sw) });
  const ex = SET.set(t, NIGHT(sw < .5 ? [.55, .45, -.7] : [.65, .4, -.65], { fireO: { beacon: .004, haze: 0 }, ...AT(sw < .5 ? MD : DT, sw < .5 ? 60 : 40) }));
  R3(c, ex, lens(sw < .5 ? dist(MD) : dist(DT), sw < .5 ? .8 : 2, { max: 7, bloom: sw < .5 ? .05 : .12 }));
  pin2(c, 'DEEPA MANDAPAM', SET.MAN.top, t, TL.MANDAPAM - .2, TL.C1 + .3, { dy: -150, sub: 'the lamp, every year' });
  pin2(c, 'DEEPATHOON', SET.PIL.top, t, TL.DEEPATHOON - .2, TL.D0, { dy: -170, col: BLUEL, sub: 'தீபத்தூண் · the stone pillar' });
  capBand(c, .45);
} });

// ================= D · the High Court, Dec 2025 → the Division Bench, Jan 2026 =================
SHOTS.push({ a: TL.D0, b: TL.E0 + .25, xf: .25, draw(c, u, t) {
  const k = R_(t, TL.D0, TL.E0 + .25), a = lerp(2.3, 2.9, k);
  cam({ pos: add(DT, [Math.sin(a) * 16, lerp(3, 5, k), Math.cos(a) * 16]), at: add(DT, [0, 3, 0]), fov: 40 });
  const ex = SET.set(t, NIGHT([.3, .45, .8], AT(DT)));
  R3(c, ex, lens(dist(DT), 1.6));
  dark2(c, .25 * seg(t, TL.JANUARY - .6, TL.JANUARY));
  dateChip(c, t, TL.DEC - .2, TL.JANUARY - .5, '1 DEC 2025', 'Madras High Court: light it on the Deepathoon', 640);
  news2(c, t, 'db', TL.JANUARY - .25, TL.E0 + .2, { y: 520, mark: TL.AGREED - .3 });
  capBand(c, .45);
} });

// ================= E · "the temple's OWN administration": the gopuram over the street; HR&CE =================
SHOTS.push({ a: TL.E0, b: TL.F0 + .25, xf: .25, draw(c, u, t) {
  const k = R_(t, TL.E0, TL.F0 + .25), G = SET.T3.raja.localToWorld(V3(0, 0, 0));
  cam({ pos: [G.x + lerp(-30, -18, k), G.y + lerp(1.8, 4, k), G.z - lerp(150, 110, k)], at: [G.x, G.y + lerp(26, 30, k), G.z], fov: 46 });
  const ex = SET.set(t, NIGHT([-.2, .45, -.9], { crowd: 1.2 }));
  R3(c, ex, lens(dist(G), 1.2));
  dark2(c, .3 * seg(t, TL.NOT - 1.4, TL.NOT - 1));
  topTitle(c, t, TL.HRCE - .2, TL.NOT - 1.2, 'HR&CE', "Tamil Nadu's Hindu Religious & Charitable Endowments Dept.", { font: '700 110px Cinzel', y: 560, sfont: 'italic 36px Marcellus' });
  news2(c, t, 'hrce', TL.NOT - 1.1, TL.F0 + .2, { y: 640, mark: TL.NOT - .2 });
  capBand(c, .45);
} });

// ================= F–H · the Supreme Court, the review, the High Court's warning: three cards over the dark pillar =================
SHOTS.push({ a: TL.F0, b: TL.I0 + .25, xf: .25, draw(c, u, t) {
  const k = R_(t, TL.F0, TL.I0 + .25), a = lerp(-.2, .5, k);
  cam({ pos: add(DT, [Math.sin(a) * lerp(24, 18, k) - 4, lerp(1.2, 2.2, k), Math.cos(a) * lerp(24, 18, k)]), at: add(DT, [0, 4, 0]), fov: 38 });
  const hope = bump01(t, TL.ALLOWED - .3, TL.G0 + .3);
  const ex = SET.set(t, NIGHT([-.5, .4, .75], { sunCol: hope > .1 ? '#C8B8A0' : '#A8B8E8', ...AT(DT) }));
  R3(c, ex, lens(dist(DT), 2));
  dark2(c, .35);
  dateChip(c, t, TL.NOV20 - .2, TL.ALLOWED - .35, '20 NOV 2026', 'The Supreme Court', 640);
  news2(c, t, 'sc', TL.ALLOWED - .3, TL.G0 + .1, { y: 540, mark: TL.ONE - .2 });
  news2(c, t, 'review', TL.G0 + .05, TL.H0 + .1, { y: 600, mark: TL.REVIEW - .5 });
  news2(c, t, 'bb', TL.H0 + .05, TL.I0 + .2, { y: 560, mark: TL.CRITICISE - .3 });
  flashK(c, t, TL.G0 + .05, '255,255,255', .15, 6); flashK(c, t, TL.H0 + .05, '255,255,255', .15, 6);
  capBand(c, .45);
} });

// ================= I · Deepam day: police lights at the foot, torches on the path, the barricades =================
SHOTS.push({ a: TL.I0, b: TL.J0 + .25, xf: .15, draw(c, u, t) {
  const close = easeIO(seg(t, TL.HUNDREDS - .4, TL.HUNDREDS + .9)), [sx, sy, sr] = shakeAt(t, TL.POLICE - .1, 3);
  const k = seg(t, TL.I0, TL.HUNDREDS);
  const pw = [HILLC.x - 520 + 120 * k, 160 - 40 * k, HILLC.z - 640 + 120 * k], lw = [HILLC.x - 10, 40, HILLC.z - 60];
  const pc = add(DT, [-7 + 2 * seg(t, TL.HUNDREDS, TL.J0), 2.2, 9]), lc = add(DT, [1, 2.6, -1]);
  const pos = at3(close, pw, pc);
  cam({ pos: [pos[0] + sx, pos[1] + sy, pos[2]], at: at3(close, lw, lc), fov: lerp(44, 46, close), roll: sr });
  const ex = SET.set(t, NIGHT([-.3, .45, -.85], { police: 1, torch: 1, crowd: .7, ...(close > .5 ? AT(DT) : {}) }));
  R3(c, ex, lens(close > .5 ? dist(DT) : 700, close > .5 ? 2 : 0));
  siren2(c, t, .8);
  topTitle(c, t, TL.POLICE - .2, TL.ORDERS - .3, '5,600', 'police on the hill and round it', { font: '700 130px Cinzel', y: 540 });
  topTitle(c, t, TL.ORDERS - .25, TL.HUNDREDS - .3, 'SECTION 163', 'prohibitory orders', { font: '700 100px Cinzel', y: 540 });
  topTitle(c, t, TL.HUNDREDS - .2, TL.J0, 'HUNDREDS', 'detained', { font: '700 120px Cinzel', y: 540, col: '#FF8A7A' });
  capBand(c, .45);
} });

// ================= J · the lamp lit at the mandapam (the photo); the Deepathoon dark =================
SHOTS.push({ a: TL.J0, b: TL.K0 + .25, xf: .2, draw(c, u, t) {
  const sw = t > TL.J1, k = seg(t, sw ? TL.J1 : TL.J0, sw ? TL.K0 + .25 : TL.J1);
  if (!sw) cam({ pos: add(MD, [lerp(16, 12, k), lerp(3, 5, k), lerp(-22, -18, k)]), at: add(MD, [0, 9.5, 0]), fov: 46 });
  else cam({ pos: add(DT, [lerp(-6.5, -5.2, k), lerp(1.4, 1.6, k), lerp(5.5, 4.4, k)]), at: add(DT, [.4, 3.6, -.4]), fov: 44 });
  const ex = SET.set(t, NIGHT(sw ? [-.62, .42, .62] : [.55, .45, -.7], { fireO: { haze: 0 }, ...AT(sw ? DT : MD, sw ? 40 : 60) }));
  R3(c, ex * (sw ? .95 : 1), lens(sw ? dist(DT) : dist(MD), sw ? 2.4 : .8, { max: 8, bloom: sw ? .12 : .05 }));
  news2(c, t, 'defies', TL.J0 + .15, TL.J1 + .15, { y: 420, w: 860, mark: TL.MANDAPAM2 });
  if (sw) { edge2(c, .5 * seg(t, TL.J1, TL.DARK2)); flashK(c, t, TL.J1, '0,0,0', .5, 3); }
  capBand(c, .45);
} });

// ================= K · the government's side: "the usual place" — the flame on the brow =================
SHOTS.push({ a: TL.K0, b: TL.L0 + .25, xf: .25, draw(c, u, t) {
  const k = R_(t, TL.K0, TL.L0 + .25), a = lerp(.8, 1.1, k), r = lerp(70, 90, k);
  cam({ pos: add(MD, [Math.sin(a) * r, lerp(20, 26, k), -Math.cos(a) * r]), at: add(MD, [-10, 6, 10]), fov: 40 });
  const ex = SET.set(t, NIGHT([.75, .4, -.4], { fireO: { beacon: .004, haze: .3 }, ...AT(MD, 120) }));
  R3(c, ex, lens(dist(MD), .6, { bloom: .05 }));
  dark2(c, .3 * (1 - seg(t, TL.YEARS - .4, TL.YEARS)));
  news2(c, t, 'usual', TL.K0 + .15, TL.YEARS - .3, { y: 620, mark: TL.K0 + 1 });
  topTitle(c, t, TL.YEARS - .15, TL.L0 + .1, '150+ YEARS', 'at the Deepa Mandapam, the state says', { font: '700 110px Cinzel', y: 540 });
  capBand(c, .45);
} });

// ================= L · next: the Collector's report to the Supreme Court =================
SHOTS.push({ a: TL.L0, b: TL.M0 + .25, xf: .25, draw(c, u, t) {
  const k = easeIO(seg(t, TL.L0, TL.M0 + .25));
  cam({ pos: add(DT, [lerp(-12, -70, k), lerp(6, 44, k), lerp(12, 80, k)]), at: add(DT, [lerp(0, 40, k), lerp(4, 0, k), lerp(0, -40, k)]), fov: 42 });
  const ex = SET.set(t, NIGHT([-.62, .42, .62], AT(DT, 120)));
  R3(c, ex, lens(dist(DT), 1));
  dateChip(c, t, TL.REPORT - .3, TL.M0 + .1, '3 DAYS', "the Collector's compliance report is due", 560);
  capBand(c, .45);
} });

// ================= M · the question: the pillar, dark, over the lit town =================
SHOTS.push({ a: TL.M0, b: TL.CARD, xf: .3, draw(c, u, t) {
  const k = R_(t, TL.M0, TL.CARD), midp = DT.clone().lerp(MD, .5);
  const C = V3(...add(DT, [lerp(-24, -30, k), lerp(7, 9, k), lerp(12, 15, k)]));
  const dA = DT.clone().add(V3(0, 2.6, 0)).sub(C).normalize(), dB = SET.MAN.flame.clone().sub(C).normalize(), look = C.clone().addScaledVector(dA.add(dB).normalize(), 60);
  cam({ pos: C.toArray(), at: [look.x, look.y + 1.5, look.z], fov: 44 });
  const ex = SET.set(t, NIGHT([-.62, .42, .62], { fireO: { beacon: .006 }, police: .4, ...AT(DT, 120) }));
  R3(c, ex, lens(dist(DT), 0, { bloom: .06 }));
  pin2(c, 'DARK', SET.PIL.top, t, TL.DECIDE, TL.CARD, { dy: -130, col: BLUEL, sub: 'Deepathoon' });
  topTitle(c, t, TL.GOVT - .15, TL.DEVOTEES - .2, 'THE GOVERNMENT…', null, { font: '700 86px Cinzel', y: 500 });
  topTitle(c, t, TL.DEVOTEES - .15, TL.CARD, '…OR THE DEVOTEES?', null, { font: '700 80px Cinzel', y: 500 });
  fadeK(c, seg(t, TL.CARD - .35, TL.CARD) * .6);
  capBand(c, .45);
} });

// ================= the card =================
SHOTS.push({ a: TL.CARD, b: TL.END + 1, draw(c, u, t) {
  rkCardCine(c, u, t, { title: 'MEET OUR GODS', line: 'Picture books of our gods, for kids', price: 'The Navadurga Set is out now', note: 'Link in bio' });
} });
