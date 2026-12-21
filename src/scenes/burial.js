// burial.js: ad 155, "Hindus did NOT always BURN their dead." An open-loop explainer (every line answers the last
// question and opens the next) in the 3D style: one riverbank at night across from Kashi's ghats, where a pyre burns
// beside a grave. The proof is the Rig Veda's Book 10: 10.15.14 (the Fathers "burnt by fire and not burnt by fire"),
// 10.18.10–13 (the earth hymn: "cover him as a mother covers her child with the hem of her cloth"), 10.16.1–2 (the
// fire hymn: "don't burn him up, Agni… carry him to the Fathers"); Ashvalayana Grihya Sutra 4.5 (the bones gathered in
// an urn after the tenth day and buried with RV 10.18.10); Manu 5.68–69 (a child under two is buried, not burnt);
// a sannyasi's samadhi (Baudhayana Pitrmedha Sutra; Kane, HDhS IV); antyeshti = antya + ishti, the last yagna.
// The sets are burial_sets.js; the 2D and the card burial_props.js; the timeline burial_tl.js (from the voice).
LOOK.bloom = .03; LOOK.grain = .05; LOOK.vignette = .7;
Object.assign(CAP, { font: 'Oswald', weight: 600, size: 62, maxW: 900, x: 540, gold: '#FFC65A', lit: '#FFF6E6', dim: .3 });
const CAPY = 1335;
const capSize = (k) => { const n = Math.max(...k.text.replace(/\*/g, '').split('|').map(l => l.trim().length)); return n > 36 ? 50 : n > 30 ? 56 : undefined; };
VO.caps.forEach((k, i) => say(i ? k.a : -1, k.b, k.text, { at: i ? k.at : k.at.map(() => -1), y: k.y ?? CAPY, size: capSize(k) }));

// the real picture: a Rig Veda manuscript, Devanagari on paper, early 19th c. (Wikimedia Commons, public domain)
PICS.rvms = Object.assign(new Image(), { src: 'assets/burial/rigveda_ms.jpg' });
// show the sky pictures at load (none: the sky is a shader); warm the HV scene's HDRI
const SITE = BK.SITE, GY = BK.GY;

// ---------- the lens ----------
const GRADE = { contrast: 1.1, sat: 1.02, temp: 0, tint: 0, lift: 0, gamma: 1, gain: 1, shadows: '#0E1020', highlights: '#FFE2BC', split: .14 };
const lens = (focus, o = {}) => ({ dof: o.dof === 0 ? undefined : { focus, aperture: o.ap ?? 1.2, max: 12, nearK: .7 }, bloom: { k: o.bloom ?? .08, thresh: 1.5, knee: .6, radius: 1 }, ca: .001, grade: { ...GRADE, ...(o.grade || {}) } });
const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// render the bank: set it, place the camera (the subject sits above the captions), the reflection pass, the lens
function bank(c, t, o, pos, at, l = {}) {
  const ex = BK.set(t, o); CAM3.near = l.near ?? .05; CAM3.far = 1400;
  cam3({ pos, at, fov: l.fov ?? 40 }); CAM3.setViewOffset(W, H, 0, l.oy ?? 120, W, H);
  BK.refl(); render3(c, BK.S, CAM3, { exposure: ex * (l.ex ?? 1), fx: lens(l.focus ?? dist3(pos, at), l) });
}
const KF = (u, keys) => kf(u, keys, easeIO);
const P3 = (a, dy = 0) => [a[0], a[1] + dy, a[2]];
const pyreTop = BK.at.pyreTop, grave = SITE.grave;
// the Fathers' lights as [age, k] from a start time
const since = (t, t0, k = 1) => [Math.max(0, t - t0), t > t0 ? k : 0];

// ================= A · the hook and the proof: the grave beside the pyre; the Rig Veda manuscript =================
SHOTS.push({ a: 0, b: TL.V15, draw(c, u, t) {
  const rv = R_(t, TL.PROOF - .2, TL.VEDA + .2);
  const pos = KF(t, [[0, [.75, 1.15, 2.0]], [TL.PROOF, [.6, 1.2, 2.3]], [TL.VEDA + .3, [.3, 1.5, 7.6]], [TL.V15, [.1, 1.55, 8.0]]]);
  const at = KF(t, [[0, [2.25, .5, -1.45]], [TL.PROOF, [2.05, .5, -1.5]], [TL.VEDA + .3, [0, .75, -1.6]], [TL.V15, [0, .75, -1.6]]]);
  bank(c, t, { pyre: { fire: 1, body: 1 }, grave: { fall: 1, earth: 1 } }, pos, at, { fov: 50, ap: lerp(1.4, .9, rv), oy: 140, focus: lerp(3.6, 9, rv) });
  dim(c, .55 * R_(t, TL.VEDA - .15, TL.VEDA + .25));
  realPic(c, t, TL.VEDA - .1, TL.V15 + .15, PICS.rvms, [0, 0, 1100, 1056], 540, 800, 820, 787, 'THE RIG VEDA', 'MANUSCRIPT · EARLY 19TH C. · PUBLIC DOMAIN · WIKIMEDIA COMMONS', { filter: 'contrast(1.05) sepia(.15)' });
  capBand(c, .5);
} });

// ================= B · Book 10: "those burnt by fire… and those not burnt"; the Fathers' lights rise to the stars ====
SHOTS.push({ a: TL.V15, b: TL.WAIT, draw(c, u, t) {
  const up = R_(t, TL.BURNT - .6, TL.WAIT - .3);
  const pos = [lerp(.1, 0, up), lerp(1.55, 1.1, up), lerp(8.0, 9.0, up)], at = [0, lerp(.8, 9, up), lerp(-1.6, -14, up)];
  bank(c, t, { pyre: { fire: 1, body: 1 }, grave: { fall: 1, earth: 1 }, rise: { p: since(t, TL.BURNT - .2), e: since(t, TL.NOT - .2) } }, pos, at, { fov: 54, dof: 0, oy: 60 });
  flashAt(c, t, TL.V15, .5, '#FFE6B0', 6);
  verseCard(c, t, TL.V15 + .1, TL.WAIT + .05, 'ये अग्निदग्धा ये अनग्निदग्धा | मध्ये दिवः स्वधया मादयन्ते', '“those burnt by fire, those not burnt by fire… | rejoice in the midst of heaven”', 'RIG VEDA 10.15.14', 650);
  if (t > TL.BURNT - .1) tag3(c, t, TL.BURNT - .1, TL.WAIT, 'BURNT', P3(pyreTop, 1.2), { font: '400 64px Anton', col: '#FFB050' });
  if (t > TL.NOT - .1) tag3(c, t, TL.NOT - .1, TL.WAIT, 'NOT BURNT', P3(grave, .9), { font: '400 64px Anton', col: '#CFE0FF' });
  capBand(c, .5);
} });

// ================= C · Wait… NOT burnt? =================
SHOTS.push({ a: TL.WAIT, b: TL.EARTH, draw(c, u, t) {
  const pos = KF(t - TL.WAIT, [[0, [3.2, .8, 1.3]], [2.6, [2.9, .72, .9]]]);
  bank(c, t, { pyre: { fire: 1, body: 1 }, grave: { fall: 1, earth: 1 } }, pos, [1.45, .45, -1.45], { fov: 50, ap: 1.6, oy: 100 });
  flashAt(c, t, TL.WAIT, .8, '#FFFFFF', 7);
  stamp(c, t, TL.NOTB - .05, 'NOT BURNT?', 540, 820, { col: '#FF4A2A', font: '400 130px Anton', rot: -.06 });
  if (t > TL.WHAT - .1) text(c, 'Then where did they GO?', 540, 960, '400 58px Anton', '#FFFFFF', { pop: t - TL.WHAT + .1, spacing: 2, glow: ['rgba(0,0,0,.95)', 18] });
  capBand(c, .5);
} });

// ================= D · the earth hymn: the pit, the shrouded body, the mother's cloth that becomes earth =================
SHOTS.push({ a: TL.EARTH, b: TL.FIRE, draw(c, u, t) {
  const fall = R_(t, TL.COVER - .35, TL.CLOTH - .1), earth = R_(t, TL.CLOTH + .1, TL.FIRE - .55);
  const pos = KF(t - TL.EARTH, [[0, [2.2, 3.4, 1.3]], [4.5, [2.1, 3.0, 1.0]], [9, [2.7, 2.0, 1.8]]]), at = [1.6, lerp(-.1, .2, R_(t, TL.CLOTH, TL.FIRE)), -1.45];
  bank(c, t, { pyre: { fire: 1, body: 1 }, grave: { fall, earth, body: 1, lit: 1 - R_(t, TL.CLOTH, TL.FIRE - .4), post: R_(t, TL.FIRE - .9, TL.FIRE - .2), lamp: R_(t, TL.FIRE - .6, TL.FIRE - .2), flowers: earth } }, pos, at, { fov: 52, ap: 1.2, oy: 120 });
  flashAt(c, t, TL.EARTH, .6, '#FFE6B0', 6);
  chip(c, t, TL.EARTHW - .1, TL.MOTHER - .3, 'RIG VEDA 10.18 · TO THE EARTH', 560);
  verseCard(c, t, TL.MOTHER - .3, TL.FIRE, 'माता पुत्रं यथा सिचा | अभ्येनं भूम ऊर्णुहि', '“as a mother, her child, with the hem of her cloth… | cover him, O Earth”', 'RIG VEDA 10.18.11', 640);
  capBand(c, .5);
} });

// ================= E · the fire hymn: the pyre catches; "carry him to the Fathers" =================
SHOTS.push({ a: TL.FIRE, b: TL.BOTH, draw(c, u, t) {
  const fire = R_(t, TL.SIXTEEN - .25, TL.SIXTEEN + 1.6), up = R_(t, TL.FATHERS - .5, TL.BOTH);
  const pos = KF(t - TL.FIRE, [[0, [-.4, 1.0, 3.0]], [3, [-.8, 1.0, 3.4]], [7.5, [-1.0, 1.0, 4.0]]]);
  const at = [-1.45, lerp(.85, 6.5, up), lerp(-1.6, -7, up)];
  bank(c, t, { pyre: { fire, body: 1, char: fire * .6 }, grave: { fall: 1, earth: 1 }, rise: { p: since(t, TL.FATHERS - .4) } }, pos, at, { fov: lerp(52, 56, up), ap: 1.0, oy: lerp(140, 60, up), focus: 5 });
  flashAt(c, t, TL.FIRE, .5, '#FFE6B0', 6);
  if (fire > 0) flashAt(c, t, TL.SIXTEEN - .2, .55, '#FFB060', 4);
  chip(c, t, TL.SAME - .1, TL.AGNI - .3, 'RIG VEDA 10.16 · TO AGNI', 560);
  verseCard(c, t, TL.AGNI - .3, TL.BOTH, 'मैनमग्ने वि दहो… | …प्र हिणुतात् पितृभ्यः', '“do not burn him up, Agni… | send him on to the Fathers”', 'RIG VEDA 10.16.1', 640);
  capBand(c, .5);
} });

// ================= F · fire and earth, in the same book; which did they choose? =================
SHOTS.push({ a: TL.BOTH, b: TL.FOLLOW, draw(c, u, t) {
  const pos = KF(t - TL.BOTH, [[0, [0, 1.3, 8.4]], [4.4, [0, 1.5, 9.4]]]);
  bank(c, t, { pyre: { fire: 1, body: 1, char: .6 }, grave: { fall: 1, earth: 1 } }, pos, [.05, .9, -1.5], { fov: 52, ap: .7, oy: 140 });
  flashAt(c, t, TL.BOTH, .6, '#FFE6B0', 6);
  hymnTabs(c, t, TL.BOTH + .1, TL.CHOOSE - .1, 650);
  if (t > TL.SAMEB) stamp(c, t, TL.SAMEB, 'SAME BOOK', 540, 860, { col: '#FFD060', glow: 'rgba(255,160,40,.6)', font: '400 96px Anton', out: TL.CHOOSE - .3 });
  tag3(c, t, TL.CHOOSE, TL.FOLLOW, 'FIRE?', P3(pyreTop, .9), { col: '#FFB050', font: '400 96px Anton' });
  tag3(c, t, TL.CHOOSE + .25, TL.FOLLOW, 'EARTH?', P3(grave, .8), { col: '#E8C89A', font: '400 96px Anton' });
  capBand(c, .5);
} });

// ================= G · follow: the camera cranes up over the river to the Milky Way =================
SHOTS.push({ a: TL.FOLLOW, b: TL.BONES, draw(c, u, t) {
  const k = R_(t, TL.FOLLOW, TL.BONES + .3);
  bank(c, t, { pyre: { fire: 1, body: 1, char: .6 }, grave: { fall: 1, earth: 1 } }, [0, lerp(1.6, 7, k), lerp(9.4, 13, k)], [0, lerp(.9, 16, k), lerp(-1.5, -60, k)], { fov: 54, dof: 0, oy: 0 });
  if (t > TL.FOLLOW + .2) { pill2(c, '+  FOLLOW', 540, 860, t, TL.FOLLOW + .2, { size: 54, pulse: true }); text(c, 'for what the Vedas REALLY say', 540, 960, '600 44px Oswald', '#FFF3DC', { alpha: clamp((t - TL.FOLLOW - .5) * 3), glow: ['rgba(0,0,0,.9)', 14] }); }
  if (t > TL.FOLLOW + 1.6) { const tap = t - TL.FOLLOW - 1.6; c.save(); c.globalAlpha = clamp(1 - tap * 1.5); c.strokeStyle = '#FFFFFF'; c.lineWidth = 5; c.beginPath(); c.arc(600, 880, 20 + tap * 80, 0, TAU); c.stroke(); c.restore(); }
  capBand(c, .5);
} });

// ================= H · BOTH: the bones gathered in a clay pot and buried ("go to Mother Earth") =================
SHOTS.push({ a: TL.BONES, b: TL.TODAY, draw(c, u, t) {
  const mood = ['night', 'predawn', R_(t, TL.BONES, TL.GATHER)];
  const urn = { show: t > TL.GATHER - .3, bones: lerp(0, 9, R_(t, TL.GATHER + .1, TL.BURIED - .2)), down: R_(t, TL.BURIED, TL.BURIED + 1.0), lid: R_(t, TL.BURIED + 1.0, TL.BURIED + 1.35), dirt: R_(t, TL.BURIED + 1.35, TL.BURIED + 1.6) * (1 - R_(t, TL.TODAY - .5, TL.TODAY - .2)), fill: R_(t, TL.BURIED + 1.4, TL.TODAY - .25) };
  const o = { mood, pyre: { ash: 1, embers: lerp(1, .5, R_(t, TL.BONES, TL.TODAY)) }, grave: { fall: 1, earth: 1 }, urn };
  if (t < TL.GATHER) {
    bank(c, t, o, KF(t - TL.BONES, [[0, [.2, 1.5, 2.2]], [1.6, [-.1, 1.3, 1.7]]]), [-1.45, .35, -1.6], { fov: 50, ap: 1.4, oy: 120 });
  } else {
    const k = R_(t, TL.BURIED - .2, TL.BURIED + 1.0);
    const at = [lerp(SITE.urnSide[0], SITE.urn[0], k), GY + lerp(.15, -.15, k), lerp(SITE.urnSide[2], SITE.urn[2], k)];
    bank(c, t, o, [lerp(.2, .7, k), lerp(1.05, 1.45, k), lerp(2.45, 2.5, k)], at, { fov: 46, ap: 1.6, oy: lerp(100, 330, R_(t, TL.MOTHERE - .9, TL.MOTHERE - .3)), near: .02 });
  }
  flashAt(c, t, TL.BONES, .7, '#FFFFFF', 6); flashAt(c, t, TL.GATHER, .35, '#FFE6B0', 6);
  chip(c, t, TL.GATHER, TL.MOTHERE - .4, 'ASHVALAYANA GRIHYA SUTRA 4.5', 560);
  if (t > TL.GATHER + .2 && t < TL.BURIED) text(c, 'AFTER THE 10TH DAY', 540, 640, '400 60px Anton', '#FFE6B0', { pop: t - TL.GATHER - .2, spacing: 3, alpha: fade(t, TL.GATHER + .2, TL.BURIED), glow: ['rgba(0,0,0,.95)', 16] });
  verseCard(c, t, TL.MOTHERE - .4, TL.TODAY, 'उप सर्प मातरं भूमिम्', '“go to Mother Earth”', 'RIG VEDA 10.18.10', 1050, { size: 64 });
  capBand(c, .5);
} });

// ================= I · today: the asthi given to Ganga =================
SHOTS.push({ a: TL.TODAY, b: TL.NEVER, draw(c, u, t) {
  const pa = t - TL.TODAY, pos = KF(pa, [[0, [.75, .3, -5.5]], [3.4, [.55, .15, -5.8]]]);
  bank(c, t, { mood: ['predawn'], dawn: true, pyre: { ash: 1, embers: .4 }, grave: { fall: 1, earth: 1 }, pour: 1, pourAge: pa, diyas: 1, calm: .5 }, pos, [-.15, WL + .35, -10.5], { fov: 50, ap: 1.0, oy: 120, near: .02, focus: 1.6 });
  flashAt(c, t, TL.TODAY, .6, '#FFFFFF', 6);
  if (t > TL.GANGA - .1) text(c, 'गङ्गा', 540, 700, `400 120px ${DEVA}`, '#FFE6B0', { pop: t - TL.GANGA + .1, glow: ['rgba(120,180,255,.5)', 30] });
  capBand(c, .5);
} });

// ================= J · NEVER burnt, even today: the empty, unlit pyre =================
SHOTS.push({ a: TL.NEVER, b: TL.CHILDB, draw(c, u, t) {
  const pos = KF(t - TL.NEVER, [[0, [.4, 1.7, 2.6]], [2.4, [.1, 1.55, 2.1]]]);
  bank(c, t, { mood: ['predawn'], dawn: true, amb: 3.6, pyre: { fire: 0, body: 0 }, grave: { fall: 1, earth: 1 } }, pos, [-1.45, .45, -1.6], { fov: 50, ap: 1.4, oy: 120 });
  flashAt(c, t, TL.NEVER, .7, '#FFFFFF', 7);
  stamp(c, t, TL.NEVERW - .05, 'NEVER BURNT', 540, 820, { col: '#FF4A2A', font: '400 120px Anton' });
  capBand(c, .5);
} });

// ================= K · a child under two: buried in clean earth, no fire (Manu 5.68–69) =================
SHOTS.push({ a: TL.CHILDB, b: TL.SANN, draw(c, u, t) {
  const p = SITE.child, pos = KF(t - TL.CHILDB, [[0, [p[0] + 1.3, 1.25, p[2] + 2.0]], [4.3, [p[0] + .9, 1.05, p[2] + 1.6]]]);
  bank(c, t, { mood: ['predawn'], dawn: true, pyre: { fire: 0, body: 0 }, grave: { fall: 1, earth: 1 } }, pos, [p[0], p[1] + .05, p[2]], { fov: 48, ap: 1.8, oy: 120 });
  flashAt(c, t, TL.CHILDB, .6, '#FFFFFF', 6);
  chip(c, t, TL.CHILDB + .1, TL.SANN, 'MANUSMRITI 5.68–69', 560);
  noFire(c, t, TL.NOFIRE - .1, TL.SANN, 540, 800);
  capBand(c, .5);
} });

// ================= L · a sannyasi: laid in the earth, in samadhi =================
SHOTS.push({ a: TL.SANN, b: TL.WHY, draw(c, u, t) {
  const p = SITE.samadhi, a = lerp(.75, .25, R_(t, TL.SANN, TL.WHY)), r = lerp(3.1, 2.6, R_(t, TL.SANN, TL.WHY));
  bank(c, t, { mood: ['predawn'], dawn: true, pyre: { fire: 0, body: 0 }, grave: { fall: 1, earth: 1 } }, [p[0] + Math.sin(a) * r, 1.15, p[2] + Math.cos(a) * r], [p[0], p[1] + .45, p[2]], { fov: 48, ap: 1.5, oy: 120 });
  flashAt(c, t, TL.SANN, .6, '#FFE6B0', 6);
  chip(c, t, TL.SANN + .1, TL.WHY, 'BAUDHAYANA PITRMEDHA SUTRA', 560);
  if (t > TL.SAMADHI - .1) text(c, 'समाधि', 540, 700, `400 110px ${DEVA}`, '#FFD27A', { pop: t - TL.SAMADHI + .1, glow: ['rgba(255,140,40,.5)', 26] });
  capBand(c, .5);
} });

// ================= M · so why fire? the pyre, big, from low =================
SHOTS.push({ a: TL.WHY, b: TL.ANTY, draw(c, u, t) {
  const pos = KF(t - TL.WHY, [[0, [.3, .6, 2.6]], [1.8, [.0, .62, 2.2]]]);
  bank(c, t, { pyre: { fire: 1, body: 1, char: .7 }, grave: { fall: 1, earth: 1 } }, pos, [-1.45, 1.25, -1.6], { fov: 54, ap: 1.0, oy: 80 });
  flashAt(c, t, TL.WHY, .7, '#FFB060', 6);
  capBand(c, .5);
} });

// ================= N · ANTYESHTI: the last yagna =================
SHOTS.push({ a: TL.ANTY, b: TL.OFFER, draw(c, u, t) {
  const ex = HV.set(t, { fire: 1, ladle: R_(t, TL.LAST - .2, TL.LAST + .3), pour: R_(t, TL.LAST, TL.LAST + .6), flare: Math.exp(-Math.max(0, t - TL.LAST - .5) * 2) * (t > TL.LAST + .5 ? 1 : 0), gold: R_(t, TL.LAST + .4, TL.OFFER) });
  CAM3.near = .05; CAM3.far = 100; cam3({ pos: KF(t - TL.ANTY, [[0, [1.5, .95, 1.6]], [3.8, [1.15, .8, 1.25]]]), at: [0, .45, 0], fov: 40 }); CAM3.setViewOffset(W, H, 0, 60, W, H);
  render3(c, HV.S, CAM3, { exposure: ex, fx: lens(2, { ap: 1.2 }) });
  flashAt(c, t, TL.ANTY, .7, '#FFE6B0', 6);
  dim(c, .35 * fade(t, TL.ANTYW - .3, TL.OFFER, .3));
  wordSplit(c, t, TL.ANTYW - .2, TL.OFFER + .05, 640);
  capBand(c, .5);
} });

// ================= O · the final offering: Agni carries it home (gold lights rise to the stars) =================
SHOTS.push({ a: TL.OFFER, b: TL.ASK, draw(c, u, t) {
  const up = R_(t, TL.OFFER + .6, TL.ASK - .2);
  const pos = [lerp(-.5, -.6, up), lerp(1.0, .8, up), lerp(3.2, 4.8, up)], at = [lerp(-1.45, -1.2, up), lerp(1.2, 13, up), lerp(-1.6, -12, up)];
  bank(c, t, { pyre: { fire: 1, body: 1, char: .7, gold: R_(t, TL.OFFER, TL.OFFERW + .3) }, grave: { fall: 1, earth: 1 }, rise: { g: since(t, TL.OFFERW - .2) } }, pos, at, { fov: lerp(52, 56, up), ap: lerp(1.0, .01, up), oy: lerp(120, 0, up), focus: 5 });
  flashAt(c, t, TL.OFFER, .5, '#FFE6B0', 6);
  if (t > TL.HOME - .2) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 540, 560, 520, '#FFE0A0', .25 * fade(t, TL.HOME - .2, TL.ASK, .4)); c.restore(); }
  capBand(c, .5);
} });

// ================= P · the ask: which river? floating diyas, the ghats across the water =================
const RIVERS = ['GANGA', 'YAMUNA', 'NARMADA', 'GODAVARI', 'KAVERI', 'KRISHNA', 'SARAYU', 'GOMTI'];
SHOTS.push({ a: TL.ASK, b: TL.CARD, draw(c, u, t) {
  const k = R_(t, TL.ASK, TL.CARD + .4);
  bank(c, t, { pyre: { fire: 1, body: 1, char: .7 }, grave: { fall: 1, earth: 1 }, diyas: 1, calm: .6, pour: 0 }, [lerp(.4, .2, k), lerp(.75, .95, k), lerp(-5.4, -6.4, k)], [0, lerp(.3, 2.5, k), -60], { fov: 50, ap: .6, oy: 60, focus: 6, near: .02 });
  flashAt(c, t, TL.ASK, .6, '#FFE6B0', 6);
  RIVERS.forEach((r, i) => { const t0 = TL.ASK + .3 + i * .22; if (t < t0) return; const x = 540 + ((i % 2) ? 1 : -1) * (150 + (i * 97) % 180), y = 560 + i * 62; pill2(c, r, x, y, t, t0, { size: 34, bg: 'rgba(20,30,60,.82)', alpha: .95 }); });
  if (t > TL.RIVER - .15) text(c, 'COMMENT THE RIVER ↓', 540, 1120, '400 64px Anton', '#FFD060', { pop: t - TL.RIVER + .15, spacing: 3, glow: ['rgba(0,0,0,.95)', 18] });
  capBand(c, .5);
} });

// ================= the card =================
SHOTS.push({ a: TL.CARD, b: TL.END + 1, xf: .25, draw(c, u, t) { saleCard(c, u, t); } });
