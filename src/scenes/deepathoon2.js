// deepathoon2.js: "worse than Ayodhya" (ad 122), the Thiruparankundram Deepathoon after the Supreme Court's contempt
// hearing of 27 Nov 2026, in the 3D style with the outlets' headlines and J Sai Deepak's photos on screen. A news update,
// not a retelling: every line is from the reports listed in STORYBOARD.md (LiveLaw, Tribune, The Bar Bulletin, TNM,
// LawChakra, The News Mill/ANI, India TV). His words in quotes are verbatim; the rest of his case is paraphrased and said
// to be his. It gives the state's side, takes no side on title (the court has not decided it) and says nothing about who
// else is on the hill. The lit pillar in shots A1, H and I is what the order says should happen today, labelled so.
// Builds on ad 113's world and cards (deepathoon_sets.js, deepathoon_props.js); adds deepathoon2_sets.js (the pillar lit,
// the flame carried across, devotees' lamps, the CRPF).
LOOK.bloom = .1;
const CAPY = 1370;

VO.caps.forEach((k, i) => say(i ? k.a : -1, k.b, k.text, { at: i ? k.at : k.at.map(() => -1), y: k.y ?? CAPY }));
const capBand = (c, a = .5) => band(c, 1190, 1570, Math.max(a, .55));
const lens = (focus, ap = 1.5, o = {}) => ({ dof: { focus, aperture: ap, max: o.max ?? 6, nearK: .5 },
  bloom: { k: o.bloom ?? .12, thresh: 1.6, knee: .6, radius: 1 },
  grade: { contrast: o.contrast ?? 1.08, sat: o.sat ?? 1.04, temp: o.temp ?? .01, tint: 0, lift: o.lift ?? 0, gamma: 1, gain: o.gain ?? 1 } });
const dist = (p) => CAM3.position.distanceTo(p.isVector3 ? p : V3(...p));
function cam(o) { CAM3.near = o.near ?? .3; CAM3.far = o.far ?? 60000; return cam3(o); }
const R3 = (c, ex, fx) => render3(c, SET.S, CAM3, { exposure: ex, fx });
const add = (p, d) => [p.x + d[0], p.y + d[1], p.z + d[2]];
const MOON = [1.5, .2, { size: .045, stars: .8 }];
const NIGHT = (sunAt, o = {}) => ({ sky: ['blue', 'night', .45], sunAt, sun: 1.15, sunCol: '#A8B8E8', hemi: 1, hemiSky: '#7080C0', hemiGround: '#30281E', exposure: 1.3, moon: MOON, ...o });
const dark2 = (c, a) => fadeK(c, a, '4,3,10');
const AT = (p, r = 40) => ({ focus: p.toArray(), shR: r });
const PLIT = SET2.fireAt;

// ---------- this reel's cards ----------
Object.assign(NEWS, {
  ani:   { pic: 'c_ani',   src: 'The News Mill · photo ANI', date: '27 NOV 2026', hl: [[788, 18, 878, 52], [10, 58, 390, 96]] },
  tears: { pic: 'c_tears', src: 'LiveLaw',               date: '27 NOV 2026', hl: [[330, 735, 845, 768]] },
  neg:   { pic: 'c_neg',   src: 'The Bar Bulletin',      date: '27 NOV 2026', hl: [[230, 15, 890, 60], [10, 68, 195, 110]] },
  trib:  { pic: 'c_trib',  src: 'The Tribune',           date: '27 NOV 2026', hl: [[630, 75, 835, 118], [22, 118, 290, 165]] },
  order: { pic: 'c_order', src: 'LiveLaw',               date: '27 NOV 2026', hl: [[540, 62, 785, 98], [15, 108, 375, 145]] },
  crpf:  { pic: 'c_crpf',  src: 'India TV · photo ANI',  date: '28 NOV 2026', hl: [[195, 42, 262, 72]] },
});
// a photo in a white frame with a name plate under it (slides up, settles with a small tilt)
function photo2(c, t, key, at, out, o = {}) {
  const img = PICS[key]; if (!img || !img.width) return;
  const a = seg(t, at, at + .35) * (1 - seg(t, out - .25, out)); if (a <= 0) return;
  const k = easeOut(seg(t, at, at + .5)), w = o.w ?? 460, h = w * img.height / img.width, cx = o.x ?? 540, top = (o.y ?? 440) + (1 - k) * 100;
  c.save(); c.globalAlpha = a; c.translate(cx, top + h / 2); c.rotate((o.rot ?? .015) * (1 - .3 * k) - (1 - k) * .04);
  c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 40; c.shadowOffsetY = 16; c.fillStyle = '#F6F1E8'; c.fillRect(-w / 2 - 12, -h / 2 - 12, w + 24, h + 24); c.shadowColor = 'transparent';
  c.drawImage(img, -w / 2, -h / 2, w, h); c.restore();
  if (o.name) text(c, o.name, cx, top + h + 70, o.nfont || '700 52px Cinzel', GOLD, { pop: t - at - .1, alpha: a, spacing: 3, glow: ['rgba(6,5,10,.95)', 18], maxW: 1000 });
  if (o.sub) text(c, o.sub, cx, top + h + 122, '600 34px Poppins', CREAM, { alpha: a, spacing: 1, glow: ['rgba(6,5,10,.95)', 14], maxW: 1000 });
  if (o.credit) text(c, o.credit, cx, top + h + (o.sub ? 166 : 116), 'italic 24px Marcellus', 'rgba(255,236,205,.8)', { alpha: a, glow: ['rgba(6,5,10,.95)', 10], maxW: 1000 });
}
const JSD = { name: 'J SAI DEEPAK', sub: 'Senior Advocate · @jsd.adv', credit: 'photo: Ishanjyotibora, Wikimedia Commons, CC BY 4.0' };
// a name tag on a gold chip (for the photo on the ANI card)
function chip2(c, t, at, out, big, small, x, y) {
  const a = seg(t, at, at + .25) * (1 - seg(t, out - .25, out)); if (a <= 0) return;
  c.save(); c.globalAlpha = a; c.font = '700 44px Cinzel'; const w = Math.max(c.measureText(big).width, 300) + 60;
  c.fillStyle = 'rgba(12,8,4,.86)'; c.beginPath(); c.roundRect(x - w / 2, y - 50, w, 118, 14); c.fill(); c.fillStyle = GOLD; c.fillRect(x - w / 2, y - 50, 8, 118); c.restore();
  text(c, big, x, y, '700 44px Cinzel', GOLD, { pop: t - at, alpha: a, spacing: 3 });
  text(c, small, x, y + 44, '600 30px Poppins', CREAM, { alpha: a, spacing: 1 });
}
// the 13 contempt notices, by post (LiveLaw's list), stacked one after another
const NOTICES = ['CHIEF SECRETARY', 'DGP', 'HR&CE SECRETARY', 'HR&CE COMMISSIONER', 'MADURAI COLLECTOR', 'MADURAI SP', 'HR&CE JOINT COMMISSIONER', 'TEMPLE EXECUTIVE OFFICER', 'BOARD CHAIRMAN', '4 TRUSTEES'];
function notices2(c, t, at, out) {
  const a = seg(t, at, at + .25) * (1 - seg(t, out - .25, out)); if (a <= 0) return;
  band(c, 400, 1180, .6 * a);
  text(c, '13', 250, 600, '700 200px Cinzel', '#FF8A7A', { pop: t - at, alpha: a, glow: ['rgba(255,80,60,.4)', 30] });
  text(c, 'CONTEMPT', 250, 720, '700 44px Cinzel', CREAM, { alpha: a, spacing: 4 });
  text(c, 'NOTICES', 250, 772, '700 44px Cinzel', CREAM, { alpha: a, spacing: 4 });
  NOTICES.forEach((s, i) => { const at2 = at + .15 + i * .28, b = seg(t, at2, at2 + .2) * a; if (b <= 0) return;
    text(c, s, 740, 470 + i * 68, '600 34px Poppins', i ? CREAM : GOLD, { alpha: b, pop: t - at2, spacing: 1, maxW: 560 }); });
  text(c, 'to appear in person · 15 DEC', 540, 1150, 'italic 34px Marcellus', 'rgba(255,236,205,.92)', { alpha: a * seg(t, at + 2.8, at + 3.1), glow: ['rgba(6,5,10,.95)', 14] });
}
const AS_ORDERED = (c, t, at, out) => topTitle(c, t, at, out, 'AS ORDERED', 'what the Supreme Court says happens today', { font: '700 64px Cinzel', y: 470, dy: 64, sfont: 'italic 34px Marcellus', bandA: .35 });

// ================= A0 · the hook: his face on the ANI card, "worse than Ayodhya" =================
SHOTS.push({ a: 0, b: TL.A1 + .15, draw(c, u, t) {
  const k = seg(t, 0, TL.A1);
  cam({ pos: add(DT, [lerp(-11, -9.5, k), lerp(1.6, 1.9, k), lerp(8.2, 7.2, k)]), at: add(DT, [1.5, 3.3, -1.2]), fov: 44 });
  const ex = SET2.set(t, NIGHT([-.62, .42, .62], { fireO: { beacon: .006 }, ...AT(DT) }));
  R3(c, ex, lens(dist(DT), 2.2, { max: 8 }));
  dark2(c, .5);
  news2(c, t, 'ani', -1, TL.A1 + .15, { y: 400, w: 780, rot: -.01, drift: 10, mark: TL.WORSE + .05 });
  chip2(c, t, TL.JSD - .1, TL.A1 + .1, 'J SAI DEEPAK', '@jsd.adv', 540, 1090);
  capBand(c, .45);
} });

// ================= A1 · TODAY: the pillar, and its lamp lighting up (the promise) =================
SHOTS.push({ a: TL.A1, b: TL.B0 + .2, xf: .15, draw(c, u, t) {
  const k = easeIO(seg(t, TL.A1, TL.B0 + .2)), on = easeOut(seg(t, TL.LIT - .1, TL.LIT + .5));
  cam({ pos: add(DT, [lerp(-7.5, -6, k), lerp(2.2, 2.6, k), lerp(9, 7.2, k)]), at: add(DT, [.6, 4, -.6]), fov: 42 });
  const ex = SET2.set(t, NIGHT([-.62, .42, .62], { fireO: { beacon: .006 }, plit: on, devo: on * .8, pillar: { bars: false }, ...AT(DT) }));
  R3(c, ex, lens(dist(DT), 2.2, { max: 8, bloom: .12 + .1 * on }));
  flashK(c, t, TL.LIT - .05, '255,200,140', .45, 4);
  dateChip(c, t, TL.TODAY - .1, TL.B0, 'TODAY · 28 NOV', 'by order of the Supreme Court', 520);
  capBand(c, .45);
} });

// ================= B · four days ago: dark, behind barricades; the trustees' "no" =================
SHOTS.push({ a: TL.B0, b: TL.C0 + .25, xf: .2, draw(c, u, t) {
  const k = R_(t, TL.B0, TL.C0 + .25), a = lerp(2.3, 2.8, k);
  cam({ pos: add(DT, [Math.sin(a) * 16, lerp(3, 4.5, k), Math.cos(a) * 16]), at: add(DT, [0, 3, 0]), fov: 40 });
  const ex = SET2.set(t, NIGHT([.3, .45, .8], { police: .5, torch: .6, ...AT(DT) }));
  R3(c, ex, lens(dist(DT), 1.6));
  siren2(c, t, .35 * (1 - seg(t, TL.TRUSTEES - .5, TL.TRUSTEES)));
  dark2(c, .2);
  dateChip(c, t, TL.B0 + .05, TL.TRUSTEES - .4, '24 NOV', 'Karthigai Deepam · allowed, not lit', 520);
  topTitle(c, t, TL.TRUSTEES - .2, TL.C0 + .1, 'THE TRUSTEES', '“no permission”, the state said', { font: '700 92px Cinzel', y: 540 });
  capBand(c, .45);
} });

// ================= C · Sai Deepak: the trustees were appointed on 13 Nov; "waiting… is itself a violation" =================
SHOTS.push({ a: TL.C0, b: TL.D0 + .25, xf: .25, draw(c, u, t) {
  const k = R_(t, TL.C0, TL.D0 + .25), G = SET.T3.raja.localToWorld(V3(0, 0, 0));
  cam({ pos: [G.x + lerp(-30, -18, k), G.y + lerp(1.8, 4, k), G.z - lerp(150, 110, k)], at: [G.x, G.y + lerp(26, 30, k), G.z], fov: 46 });
  const ex = SET2.set(t, NIGHT([-.2, .45, -.9], { crowd: 1.2 }));
  R3(c, ex, lens(dist(G), 1.2));
  dark2(c, .5);
  photo2(c, t, 'p_jsd', TL.C0 + .05, TL.D0 + .2, { x: 290, y: 430, w: 350, rot: -.02, ...JSD, nfont: '700 44px Cinzel', sub: '@jsd.adv', credit: 'photo: Ishanjyotibora · CC BY 4.0' });
  // the right column: two dates, a week apart, then his words
  const q = TL.WAITING - .2;
  dateChip2(c, t, TL.APPOINTED - .1, q, 'TRUSTEES', 'appointed', '13 NOV', 780, 520);
  dateChip2(c, t, TL.NOV13 + .4, q, 'SC ORDER', 'one week later', '20 NOV', 780, 820);
  const a = seg(t, q, q + .3) * (1 - seg(t, TL.D0, TL.D0 + .25));
  if (a > 0) { text(c, '“ITSELF', 780, 640, '700 76px Cinzel', GOLD, { pop: t - q, alpha: a, glow: ['rgba(255,150,60,.45)', 26] }); text(c, 'A VIOLATION”', 780, 730, '700 62px Cinzel', GOLD, { pop: t - q - .1, alpha: a, glow: ['rgba(255,150,60,.45)', 26] });
    text(c, 'to the Supreme Court, 27 Nov', 780, 810, 'italic 32px Marcellus', CREAM, { alpha: a, glow: ['rgba(6,5,10,.95)', 14] }); }
  source2(c, t, TL.C0 + .5, TL.D0, 'LiveLaw · The News Minute · 27 NOV 2026', 1140);
  capBand(c, .45);
} });
function dateChip2(c, t, at, out, top, sub, big, x, y) {
  const a = seg(t, at, at + .25) * (1 - seg(t, out, out + .25)); if (a <= 0) return;
  text(c, top, x, y, '700 40px Cinzel', CREAM, { pop: t - at, alpha: a, spacing: 4, glow: ['rgba(6,5,10,.95)', 16] });
  text(c, big, x, y + 104, '700 96px Cinzel', GOLD, { pop: t - at - .08, alpha: a, spacing: 3, glow: ['rgba(255,150,60,.4)', 24] });
  text(c, sub, x, y + 160, 'italic 34px Marcellus', CREAM, { alpha: a, glow: ['rgba(6,5,10,.95)', 14] });
}

// ================= D · "a direction, not a mere permission"; a premeditated plan, he said =================
SHOTS.push({ a: TL.D0, b: TL.E0 + .25, xf: .25, draw(c, u, t) {
  const k = R_(t, TL.D0, TL.E0 + .25), a = lerp(-.2, .5, k);
  cam({ pos: add(DT, [Math.sin(a) * lerp(24, 18, k) - 4, lerp(1.2, 2.2, k), Math.cos(a) * lerp(24, 18, k)]), at: add(DT, [0, 4, 0]), fov: 38 });
  const ex = SET2.set(t, NIGHT([-.5, .4, .75], AT(DT)));
  R3(c, ex, lens(dist(DT), 2));
  dark2(c, .3);
  topTitle(c, t, TL.DIRECTION - .2, TL.REPORT - .3, 'A DIRECTION', 'not a mere permission · Sai Deepak', { font: '700 104px Cinzel', y: 540 });
  topTitle(c, t, TL.PREMED - .25, TL.E0 + .1, 'PREMEDITATED', "the Collector's own report shows it, he said", { font: '700 96px Cinzel', y: 540, col: '#FF8A7A' });
  flashK(c, t, TL.PREMED - .1, '255,255,255', .12, 6);
  capBand(c, .45);
} });

// ================= E · the state's side: "permit"; "may have misunderstood" (the mandapam's lamp, the usual place) =================
SHOTS.push({ a: TL.E0, b: TL.F0 + .25, xf: .25, draw(c, u, t) {
  const k = R_(t, TL.E0, TL.F0 + .25), a = lerp(.8, 1.1, k), r = lerp(70, 90, k);
  cam({ pos: add(MD, [Math.sin(a) * r, lerp(20, 26, k), -Math.cos(a) * r]), at: add(MD, [-10, 6, 10]), fov: 40 });
  const ex = SET2.set(t, NIGHT([.75, .4, -.4], { fireO: { beacon: .004, haze: .3 }, ...AT(MD, 120) }));
  R3(c, ex, lens(dist(MD), .6, { bloom: .05 }));
  dark2(c, .3);
  topTitle(c, t, TL.E0 + .1, TL.MISUND - .3, 'THE STATE', 'the order said “permit”; the trustees never authorised it', { font: '700 100px Cinzel', y: 540, col: BLUEL, glowCol: 'rgba(80,150,255,.4)' });
  topTitle(c, t, TL.MISUND - .2, TL.F0 + .1, 'MISUNDERSTOOD', 'Dr A.M. Singhvi, for HR&CE: “no conspiracy”', { font: '700 88px Cinzel', y: 540, col: BLUEL, glowCol: 'rgba(80,150,255,.4)' });
  source2(c, t, TL.E0 + .5, TL.F0, 'LiveLaw · LawChakra · The Bar Bulletin', 1140);
  capBand(c, .45);
} });

// ================= F · the bench: crocodile tears; "not an invitation to negotiate" =================
SHOTS.push({ a: TL.F0, b: TL.G0 + .25, xf: .25, draw(c, u, t) {
  const k = R_(t, TL.F0, TL.G0 + .25), a = lerp(2.9, 3.4, k);
  cam({ pos: add(DT, [Math.sin(a) * 18, lerp(4, 6, k), Math.cos(a) * 18]), at: add(DT, [0, 3, 0]), fov: 40 });
  const ex = SET2.set(t, NIGHT([.3, .45, .8], AT(DT)));
  R3(c, ex, lens(dist(DT), 1.6));
  dark2(c, .45);
  news2(c, t, 'tears', TL.F0 + .1, TL.NEG0 - .1, { y: 400, w: 820, mark: TL.REAL - .1 });
  news2(c, t, 'neg', TL.NEG0 - .15, TL.G0 + .2, { y: 640, w: 940, mark: TL.NOT - .3 });
  flashK(c, t, TL.NEG0 - .15, '255,255,255', .15, 6);
  capBand(c, .45);
} });

// ================= G0 · the order: the board suspended; two former judges run the temple =================
SHOTS.push({ a: TL.G0, b: TL.G1 + .2, xf: .2, draw(c, u, t) {
  const k = R_(t, TL.G0, TL.G1 + .2), G = SET.T3.raja.localToWorld(V3(0, 0, 0));
  cam({ pos: [G.x + lerp(40, 20, k), G.y + lerp(60, 40, k), G.z - lerp(260, 200, k)], at: [G.x, G.y + 20, G.z + 60], fov: 44 });
  const ex = SET2.set(t, NIGHT([-.2, .45, -.9], { crowd: 1 }));
  R3(c, ex, lens(dist(G), .8));
  dark2(c, .45);
  news2(c, t, 'trib', TL.G0 + .1, TL.JUDGES - .2, { y: 560, w: 940, mark: TL.SUSPENDED - .3 });
  news2(c, t, 'order', TL.JUDGES - .25, TL.G1 + .2, { y: 400, w: 720, crop: [0, 760] });
  text(c, 'RECEIVERS: Justice S Vaidyanathan · Justice V Parthiban', 540, 1140, '600 30px Poppins', CREAM, { alpha: seg(t, TL.JUDGES, TL.JUDGES + .3) * (1 - seg(t, TL.G1, TL.G1 + .2)), glow: ['rgba(6,5,10,.95)', 14], maxW: 1000 });
  capBand(c, .45);
} });

// ================= G1 · the CRPF on the hill; 13 contempt notices =================
SHOTS.push({ a: TL.G1, b: TL.H0 + .25, xf: .2, draw(c, u, t) {
  const k = R_(t, TL.G1, TL.H0 + .25), a = lerp(-.35, -.1, k), r = lerp(1150, 900, k);
  cam({ pos: [HILLC.x + r * Math.sin(a), lerp(300, 220, k), HILLC.z - r * Math.cos(a)], at: [HILLC.x - 20, 50, HILLC.z], fov: 40 });
  const ex = SET2.set(t, NIGHT([.2, .5, -.9], { sky: ['blue', 'night', .3], crpf: 1, fireO: { beacon: .01 } }));
  R3(c, ex, lens(dist(HILLC), 0));
  topTitle(c, t, TL.CRPF - .15, TL.THIRTEEN - .3, 'CRPF', 'security of the temple and the hill', { font: '700 130px Cinzel', y: 540, col: BLUEL, glowCol: 'rgba(80,150,255,.45)' });
  notices2(c, t, TL.THIRTEEN - .2, TL.H0 + .2);
  capBand(c, .45);
} });

// ================= H · TODAY: the flame from the mandapam carried across the hill to the Deepathoon; every devotee =================
SHOTS.push({ a: TL.H0, b: TL.I0 + .25, xf: .2, draw(c, u, t) {
  const c0 = TL.FLAME - .2, c1 = TL.EVERY - .5, kc = lerp(.07, 1, easeIO(seg(t, c0, c1))), on = easeOut(seg(t, c1 - .1, c1 + .6));
  // one high shot from behind the mandapam, looking along the path to the pillar (the frame is tall: the way runs into
  // depth); it follows the flame a little, then pushes in on the pillar as it lights
  const ax = DT.clone().sub(MD), axn = ax.clone().setY(0).normalize(), side = V3(-axn.z, 0, axn.x);
  const k = easeIO(seg(t, TL.H0, c1)), kp = easeIO(seg(t, c1 - .4, TL.I0 + .25));
  const P0 = MD.clone().addScaledVector(axn, lerp(-55, 10, k)).addScaledVector(side, 18).add(V3(0, lerp(48, 40, k), 0));
  const P1 = DT.clone().addScaledVector(axn, -22).addScaledVector(side, 8).add(V3(0, 9, 0));
  const L0 = MD.clone().lerp(DT, lerp(.55, .8, k)).add(V3(0, 2, 0)), L1 = DT.clone().add(V3(0, 4, 0));
  const pos = P0.clone().lerp(P1, kp).toArray(), at = L0.clone().lerp(L1, kp).toArray(), mid = MD.clone().lerp(DT, .6);
  cam({ pos, at, fov: lerp(42, 40, kp) });
  const foc = kp < .5 ? mid : DT;
  const ex = SET2.set(t, NIGHT(t < c0 ? [.55, .45, -.7] : [.65, .4, -.65], { fireO: { beacon: .004, haze: 0 }, carry: t >= c0 - .4 && t < c1 + .05 ? kc : null, carryO: { beacon: .02 }, plit: on, devo: .4 + .6 * seg(t, TL.EVERY - .2, TL.EVERY + .6), pillar: { bars: false }, crpf: .5, ...AT(foc, kp < .5 ? 160 : 60) }));
  R3(c, ex, lens(dist(foc), kp < .5 ? .3 : 1.4, { max: 7, bloom: .08 + .08 * on }));
  flashK(c, t, c1, '255,200,140', .35, 4);
  news2(c, t, 'crpf', TL.H0 + .05, TL.FLAME + .2, { y: 400, w: 760, crop: [0, 742], mark: TL.TODAY2 - .1 });
  AS_ORDERED(c, t, TL.FLAME + .3, TL.I0 + .1);
  pin2(c, 'DEEPA MANDAPAM', SET.MAN.top, t, TL.FLAME + .3, TL.DEEPATHOON - .3, { dy: -110, sub: 'the flame of 24 Nov' });
  pin2(c, 'DEEPATHOON', SET.PIL.top, t, TL.DEEPATHOON - .2, TL.I0, { dy: -110 });
  capBand(c, .45);
} });

// ================= I · his line, over the pillar burning =================
SHOTS.push({ a: TL.I0, b: TL.J0 + .25, xf: .25, draw(c, u, t) {
  const k = R_(t, TL.I0, TL.J0 + .25), a = lerp(-.4, .2, k);
  cam({ pos: add(DT, [Math.sin(a) * lerp(13, 11, k) - 3, lerp(1.6, 2.4, k), Math.cos(a) * lerp(13, 11, k)]), at: add(DT, [0, 4.6, 0]), fov: 40 });
  const ex = SET2.set(t, NIGHT([-.62, .42, .62], { plit: 1, devo: 1, pillar: { bars: false }, ...AT(DT) }));
  R3(c, ex, lens(dist(DT), 2, { bloom: .16 }));
  photo2(c, t, 'p_jsd', TL.I0 + .05, TL.J0 + .2, { x: 250, y: 420, w: 260, rot: .02, nfont: '700 38px Cinzel', name: 'J SAI DEEPAK', sub: '@jsd.adv', credit: 'the lamp: as ordered for today' });
  capBand(c, .45);
} });

// ================= J · 15 December; the ask: will anyone be punished? =================
SHOTS.push({ a: TL.J0, b: TL.CARD, xf: .3, draw(c, u, t) {
  const k = R_(t, TL.J0, TL.CARD), C = V3(...add(DT, [lerp(-24, -32, k), lerp(8, 11, k), lerp(12, 16, k)]));
  const dA = DT.clone().add(V3(0, 4, 0)).sub(C).normalize(), dB = SET.MAN.flame.clone().sub(C).normalize(), look = C.clone().addScaledVector(dA.add(dB).normalize(), 60);
  cam({ pos: C.toArray(), at: [look.x, look.y + 1.5, look.z], fov: 44 });
  const ex = SET2.set(t, NIGHT([-.62, .42, .62], { fireO: { beacon: .006 }, plit: 1, plitO: { beacon: .008 }, devo: 1, crpf: .4, pillar: { bars: false }, ...AT(DT, 120) }));
  R3(c, ex, lens(dist(DT), 0, { bloom: .08 }));
  dateChip(c, t, TL.DEC15 - .2, TL.PUNISHED - .3, '15 DEC', 'the officials, in court, in person', 520);
  topTitle(c, t, TL.PUNISHED - .2, TL.CARD, 'PUNISHED?', null, { font: '700 110px Cinzel', y: 500, col: '#FF8A7A' });
  const ay = seg(t, TL.YES - .15, TL.YES + .2);
  if (ay > 0) { text(c, 'YES', 380, 680, '700 120px Cinzel', '#7AE08A', { pop: t - TL.YES, alpha: ay, glow: ['rgba(6,5,10,.95)', 22] }); text(c, 'or', 540, 670, 'italic 50px Marcellus', CREAM, { alpha: ay }); text(c, 'NO', 700, 680, '700 120px Cinzel', '#FF8A7A', { pop: t - TL.YES - .15, alpha: ay, glow: ['rgba(6,5,10,.95)', 22] }); }
  fadeK(c, seg(t, TL.CARD - .35, TL.CARD) * .6);
  capBand(c, .45);
} });

// ================= the card =================
SHOTS.push({ a: TL.CARD, b: TL.END + 1, draw(c, u, t) {
  rkCardCine(c, u, t, { title: 'MEET OUR GODS', line: 'Picture books of our gods, for kids', price: 'The Navadurga Set is out now', note: 'Link in bio' });
} });
