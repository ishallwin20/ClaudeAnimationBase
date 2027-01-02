// eklavya.js: Eklavya, the Nishada prince who taught himself archery, and his forest, in the Painted style. First used by
// LESSONS FROM LEGEND: Eklavya (ad 170). His look follows the Mahabharata (Adi Parva 134: dark, dressed in black, matted
// locks) and Krishna's words in Drona Parva 181 ("fingers cased in leathern gloves"). Load after narada.js, parshurama.js
// (psrQuiver()), kuru.js (drona(), KU), teen.js, ramayan_sets.js (tree(), bush(), arrowAt()). Pure functions of their arguments (and T).
//
// NOTE the sides: a character who faces us has his RIGHT hand on SCREEN LEFT. Eklavya's right thumb matters, so here
// handL (screen left) is his right hand, the one that pulls the string and loses the thumb; the bow is in handR.
//
//   eklavya(x, y, u, o)     on Narad's rig, about 29u tall: dark skin, matted locks in a knot with sal leaves and a red flower, a red band of cowries,
//                           a black hide over one shoulder, a leather kilt. o.glove 0|1 the leather glove on his right hand
//                           (after the thumb), o.wrap 1 the hand bandaged in red cloth, o.bow 0..1 the bow standing in his
//                           left hand (o.bowA its tilt), o.king 1 a low gold crown of three leaves, every narada() option
//   ekDraw(x, y, u, o, k)   the drawn bow between his two hands (call right after eklavya(), same arguments; aim with
//                           handR (the bow) and handL (the string)); k 0..1 how far the string is pulled, o.loose no arrow
//   clayDrona(x, y, s, key, k)  the clay guru: Drona in mud, seated, with a marigold garland; k 0..1 rises from a lump
//   clayDoll(x, y, s, key)  the same figure as a hand-sized doll
//   ekForest(key, o)        a forest clearing; o.time 'day' | 'rain' | 'night' | 'gold'; o.target: a tree with a ring target
//   ekTarget(x, y, s, key, n)   the painted rings with n arrows stuck in the middle
//   dog(x, y, s, key, o)    a tan hunting dog from the side, facing left (o.flip: right): o.bark 0..1 the jaw, o.arrows 0..7
//                           arrows holding its mouth shut, o.sit, o.wag, o.sad; (x, y) the ground under it, about 230s wide
//   bigHand(x, y, s, key, o)    his right palm filling the frame, the thumb on screen right; o.thumb 0..1, o.glow
//   nishad(i, x, y, u, o)   three people of his tribe · princeKid(i, x, y, u, o)  the Kuru princes as students (0 Arjuna)
const EK = {
  ink: '#241A22', hide: '#2E2A30', hideDk: '#17141A', hideLt: '#5A525E', leather: '#9A5E34', leatherDk: '#6A3A1C', leatherLt: '#C88A56', bone: '#F2E6CC', red: '#C8402E', feather: '#F4EFE2', featherTip: '#2E6E8A',
  clay: '#B8754A', clayDk: '#8A4E2C', clayLt: '#DCA077', leaf: '#4E8A4A', leafDk: '#2E5E36', bark: '#6E4A32', barkDk: '#48301F', gold: '#F2C230',
};
const EK_PAL = { skin: '#7E4E34', skinDk: '#5A3422', skinLt: '#A87050', ink: EK.ink, dhoti: '#7A4A2A', dhotiDk: '#4E2C18', dhotiLt: '#A87044', border: '#2A2226', shawl: EK.hide, shawlDk: EK.hideDk, hair: '#1A1418', hairLt: '#4E4048', bead: EK.bone, tulsi: EK.red, white: '#FFF8EC', iris: '#1E1216' };
const _ekGlove = (u, sw) => { boilSeed('ek glove'); paint(ellPts(0, 0, .86 * u, .78 * u, 14), { wash: EK.leather, fill: EK.leatherDk, fillOp: 55, tex: .5, ink: EK.ink, sw: sw * .75 }); for (const k of [-.36, 0, .36]) inkLine(U([[k, -.62], [k * .8, .05]], u), sw * .5, EK.leatherDk, 'inkfine', .2); inkLine(U([[-.7, .42], [0, .6], [.7, .42]], u), sw * 1.1, EK.leatherLt, 'ink', .4); };
const _ekWrap = (u, sw) => { boilSeed('ek wrap'); paint(ellPts(0, 0, .86 * u, .76 * u, 14), { wash: '#C8402E', fill: '#8E2418', fillOp: 50, tex: .6, ink: EK.ink, sw: sw * .7 }); for (const k of [-.3, .05, .4]) inkLine(U([[-.75, k - .15], [0, k + .1], [.75, k - .12]], u), sw * .5, '#8E2418', 'inkfine', .4); };
function _ekHat(u, sw, king) {
  const P = pts => U(pts, u), w = Math.sin(T * 1.8) * .12;
  boilSeed('ek leaves');   // sal leaves and a red palash flower tucked behind the knot
  if (!king) for (const [a, b, l, c] of [[1.1, .35, 2.5, '#4E8A3E'], [1.5, .95, 2.4, '#6EA84E'], [1.4, 1.5, 2.0, '#3E7038']]) { push(); translate(a * u, -24.4 * u); rotate(b + w * .12); paint(P([[0, .3], [.62, -l * .35], [.5, -l * .75], [0, -l], [-.5, -l * .75], [-.62, -l * .35]]), { wash: c, ink: EK.ink, sw: sw * .5, curv: .5 }); inkLine(P([[0, .2], [0, -l * .85]]), sw * .3, '#2E5E2E', 'inkfine', 0); pop(); }
  boilSeed('ek locks');   // matted ropes of hair, knotted on top, two falling by the ears
  for (const s of [-1, 1]) for (const [a, b, c] of [[2.7, 3.5, -16.9], [2.2, 3.0, -17.9]]) paint(ribbon(P([[s * a, -22.6], [s * (b + .1), -20.4], [s * (b + w * .6), c]]), .78 * u, .5 * u), { wash: EK_PAL.hair, ink: EK.ink, sw: sw * .55 });
  for (const s of [-1, 1]) for (const y of [-20.2, -18.9]) inkLine(P([[s * 2.95, y], [s * 3.6, y - .1]]), sw * .6, EK_PAL.hairLt, 'inkfine', 0);
  { paint(P([[-1.9, -23.6], [-2.2, -24.9], [-1.5, -26.1], [-.2, -26.5], [1.1, -26.1], [1.7, -24.9], [1.4, -23.6]]), { wash: EK_PAL.hair, ink: EK.ink, sw: sw * .8, curv: .45 }); for (const k of [-.9, -.1, .7]) inkLine(P([[k - .5, -24.0], [k, -25.2], [k + .5, -26.0]]), sw * .5, EK_PAL.hairLt, 'inkfine', .5); inkLine(P([[-1.8, -24.0], [-.2, -24.3], [1.45, -24.0]]), sw * 1.1, king ? EK.gold : '#C8402E', 'ink', .3); if (!king) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; paint(ellPts((1.45 + Math.cos(a) * .36) * u, (-24.3 + Math.sin(a) * .36) * u, .34 * u, .28 * u, 8, 0, a), { wash: '#E8502E', ink: EK.ink, sw: sw * .25 }); } paint(ellPts(1.45 * u, -24.3 * u, .2 * u, .2 * u, 8), { wash: EK.gold, ink: null }); } }
  boilSeed('ek band');   // the bead band across the brow
  paint(ribbon(P([[-3.25, -21.9], [-1.7, -22.75], [0, -22.95], [1.7, -22.75], [3.25, -21.9]]), .7 * u, .7 * u), { wash: king ? EK.gold : '#A83226', fill: king ? '#B8862E' : '#741E18', fillOp: 50, tex: .5, ink: EK.ink, sw: sw * .6 });
  for (let i = 0; i < 7; i++) { const k = i / 6, x = lerp(-2.7, 2.7, k); paint(ellPts(x * u, (-22.95 + Math.pow(Math.abs(x) / 3.25, 2) * 1.0) * u, .2 * u, .26 * u, 8), { wash: king ? (i % 2 ? EK.red : '#2E9A6A') : EK.bone, ink: null }); }   // cowries
  if (king) { boilSeed('ek crown'); for (const [x, h] of [[-1.7, 1.5], [0, 2.3], [1.7, 1.5]]) { const y = -23.1 + Math.pow(Math.abs(x) / 3.25, 2); paint(P([[x - .62, y], [x - .75, y - h * .5], [x, y - h], [x + .75, y - h * .5], [x + .62, y]]), { wash: EK.gold, fill: '#B8862E', fillOp: 45, tex: .4, ink: EK.ink, sw: sw * .6, curv: .3 }); paint(ellPts(x * u, (y - h * .42) * u, .24 * u, .28 * u, 8), { wash: EK.red, ink: null }); } }
}
const _ekChest = (u, sw) => {   // the strap of his quiver, a row of bone beads and a tooth
  const P = pts => U(pts, u); boilSeed('ek chest');
  const B = through(P([[-1.7, -17.0], [-.9, -16.0], [0, -15.7], [.9, -16.0], [1.7, -17.0]])); B.forEach((p, i) => { if (i % 3 === 0) paint(ellPts(p[0], p[1], .24 * u, .24 * u, 8), { wash: i % 2 ? EK.red : EK.bone, ink: EK.ink, sw: sw * .3 }); });
  paint(P([[-.2, -15.5], [.2, -15.5], [.05, -14.6]]), { wash: EK.bone, ink: EK.ink, sw: sw * .4 });
};
// the bow standing in his left hand, seen side on; A the tilt
const ekBowIdle = (u, sw, a = 0) => { push(); rotate(a); boilSeed('ek bow'); inkLine(U([[-.7, -6.6], [-.7, 6.6]], u), sw * .5, '#F2E6CC', 'inkfine', 0); paint(ribbon(U([[-.7, -6.7], [.35, -4.2], [.75, -1.2], [.75, 1.2], [.35, 4.2], [-.7, 6.7]], u), .34 * u, .34 * u), { wash: '#8A5230', fill: '#5E3418', fillOp: 50, ink: EK.ink, sw: sw * .6 }); paint(U([[.4, -.8], [1.1, -.8], [1.1, .8], [.4, .8]], u), { wash: EK.leather, ink: EK.ink, sw: sw * .4 }); pop(); };
function eklavya(x, y, u, o = {}) {
  o = softEyes(o);
  const b = clamp(o.bow || 0), q = { boilKey: 'ekl', seed: 41, veena: false, topknot: false, tilak: false, mala: false, brawn: .55, ...o, pal: { ...EK_PAL, ...(o.pal || {}) }, col: EK_PAL.skin, dk: EK_PAL.skinDk, lt: EK_PAL.skinLt };
  delete q.bow; if (o.bend0) q.bow = o.bend0;   // narada's own 'bow' (bending down) is bend0 here
  if (o.quiver !== false && !o.sit) q.behind = (uu, sw) => { psrQuiver(uu, sw, { ...KRN, wood: '#8A5A32', feather: EK.feather, quiver: EK.leatherDk, quiverDk: '#3A1E10', gold: EK.bone, ink: EK.ink }); if (o.behind) o.behind(uu, sw); };
  q.chest = (uu, sw) => { _ekChest(uu, sw); if (o.chest) o.chest(uu, sw); };
  q.hat = (uu, sw) => _ekHat(uu, sw, o.king);
  q.armL = (uu, sw) => { if (o.glove) _ekGlove(uu, sw); else if (o.wrap) _ekWrap(uu, sw); if (o.armL) o.armL(uu, sw); };
  q.armR = (uu, sw) => { if (b > 0) { push(); scale(b); ekBowIdle(uu, sw, o.bowA || 0); pop(); paint(ellPts(0, 0, .78 * uu, .7 * uu, 14), { wash: EK_PAL.skin, ink: EK.ink, sw: sw * .7 }); } if (o.armR) o.armR(uu, sw); };
  return narada(x, y, u, q);
}
function ekDraw(x, y, u, o, k = 1) {
  const B = naradaHand(x, y, u, o, 1), S0 = naradaHand(x, y, u, o, -1), dx = B[0] - S0[0], dy = B[1] - S0[1], d = Math.hypot(dx, dy) || 1, ax = dx / d, ay = dy / d, nx = -ay, ny = ax, at = (a, n) => [B[0] + ax * a * u + nx * n * u, B[1] + ay * a * u + ny * n * u];
  const sw = clamp(u / 20, .4, 2), bend = .9 + k * 1.3, nock = [lerp(at(-1.2, 0)[0], S0[0], k), lerp(at(-1.2, 0)[1], S0[1], k)];
  boilSeed('ek drawn'); inkLine([at(-bend, -5.9), nock, at(-bend, 5.9)], sw * .8, '#F2E6CC', 'inkfine', 0);
  paint(ribbon([at(-bend, -6.0), at(-bend * .25, -4.1), at(.45, -1.3), at(.45, 1.3), at(-bend * .25, 4.1), at(-bend, 6.0)], .36 * u, .36 * u), { wash: '#8A5230', fill: '#5E3418', fillOp: 50, ink: EK.ink, sw: sw * .7 });
  if (!o.loose) arrowAt(B[0] + ax * 2.6 * u, B[1] + ay * 2.6 * u, Math.atan2(ay, ax), Math.hypot(B[0] + ax * 2.6 * u - nock[0], B[1] + ay * 2.6 * u - nock[1]), 'ek arr');
  boilSeed('ek fist'); paint(ellPts(B[0], B[1], .8 * u, .74 * u, 14), { wash: EK_PAL.skin, ink: EK.ink, sw: sw * .7 });
  push(); translate(S0[0], S0[1]); if (o.glove) _ekGlove(u, sw); else if (o.wrap) _ekWrap(u, sw); else paint(ellPts(0, 0, .76 * u, .7 * u, 14), { wash: EK_PAL.skin, ink: EK.ink, sw: sw * .7 }); pop();
}

// ---------------------------------------------------------------- the clay guru
function clayDrona(x, y, s, key, k = 1, o = {}) {
  const g = eio3(k), P = pts => pts.map(([a, b]) => [x + a * s * lerp(1.25, 1, g), y + b * s * lerp(.34, 1, g)]), c = { wash: EK.clay, fill: EK.clayDk, fillOp: 75, tex: .8, bleed: .08, ink: EK.ink, sw: 1.5 * Math.sqrt(s) };
  boilSeed(key); paint(ellPts(x, y + 6 * s, 190 * s, 26 * s, 20), { wash: '#4E3A26', washOp: 120, ink: null });
  if (o.stone !== false) paint(P([[-170, 6], [-180, -34], [-120, -52], [120, -52], [180, -34], [170, 6]]), { wash: '#8E8A86', fill: '#5E5A5A', fillOp: 60, tex: .6, ink: EK.ink, sw: 1.4 * Math.sqrt(s), curv: .2 });
  paint(P([[-140, -50], [-150, -96], [-80, -126], [80, -126], [150, -96], [140, -50]]), { ...c, curv: .4 });   // the crossed legs
  paint(P([[-74, -110], [-92, -210], [-84, -262], [-30, -282], [30, -282], [84, -262], [92, -210], [74, -110]]), { ...c, curv: .25 });   // the body
  if (g < .5) return;
  boilSeed(key + ' arms'); for (const q of [-1, 1]) paint(ribbon(P([[q * 84, -250], [q * 124, -180], [q * 92, -112]]), 40 * s, 32 * s), c);
  boilSeed(key + ' head'); paint(ellPts(x, y - 334 * s, 56 * s, 60 * s, 22), c); for (const q of [-1, 1]) paint(ellPts(x + q * 57 * s, y - 332 * s, 11 * s, 18 * s, 10), c);
  paint(P([[-46, -318], [-40, -262], [-16, -222], [0, -212], [16, -222], [40, -262], [46, -318], [16, -300], [-16, -300]]), { ...c, wash: EK.clayLt, curv: .35 });   // the beard
  for (const a of [-22, -4, 14]) inkLine(P([[a + 4, -292], [a, -238]]), 1.1 * s, EK.clayDk, 'inkfine', .3);
  paint(ellPts(x, y - 404 * s, 30 * s, 28 * s, 16), c);   // the topknot
  for (const q of [-1, 1]) { inkLine(P([[q * 10, -346], [q * 24, -340], [q * 38, -346]]), 1 * s, EK.clayDk, 'ink', .5); inkLine(P([[q * 8, -364], [q * 24, -370], [q * 42, -362]]), 1.1 * s, EK.clayDk, 'ink', .4); }
  inkLine(P([[0, -344], [-5, -322], [5, -320]]), 1.6 * s, EK.clayDk, 'inkfine', .3); inkLine(P([[-14, -302], [0, -298], [14, -302]]), 1.6 * s, EK.clayDk, 'inkfine', .4);
  for (let i = 0; i < 7; i++) paint(ellPts(x + (hash(i * 3) - .5) * 130 * s, y - (120 + hash(i * 7) * 130) * s, 9 * s, 4 * s, 8, 0, hash(i) * 3), { wash: EK.clayLt, washOp: 150, ink: null });   // thumb marks in the mud
  if (o.garland !== false) { boilSeed(key + ' mala'); const N = 17; for (let i = 0; i <= N; i++) { const q = i / N, a = (q - .5) * 2; paint(ellPts(x + a * 62 * s, y - (270 - (1 - a * a) * 118) * s, 10 * s, 10 * s, 8), { wash: i % 2 ? '#F5A623' : '#F15A24', ink: null }); } }
}
const eio3 = k => { k = clamp(k); return k * k * (3 - 2 * k); };
function clayDoll(x, y, s, key) { clayDrona(x, y, s, key, 1, { stone: false, garland: false }); }

// ---------------------------------------------------------------- the forest
const EK_TIME = {
  day: { sky: '#DCEFC8', lo: '#F8F0C0', far: '#A8C88A', mid: '#6EA05E', gr: '#B89A62', grDk: '#8A6E3E', leaf: ['#5E9A4E', '#3E7038', '#8CC06A'] },
  gold: { sky: '#FBDCA0', lo: '#F6B070', far: '#C8A860', mid: '#8E8A42', gr: '#C09458', grDk: '#8A6032', leaf: ['#A8963E', '#6E6A2E', '#DCC060'] },
  rain: { sky: '#8AA0A8', lo: '#A8B8B4', far: '#6E8A84', mid: '#4A6E5E', gr: '#7A6A4E', grDk: '#554630', leaf: ['#3E6E52', '#28503C', '#5E8E6C'] },
  night: { sky: '#1E2A4E', lo: '#34406E', far: '#26365A', mid: '#1C2C46', gr: '#3A3A4E', grDk: '#242638', leaf: ['#24445A', '#182E42', '#3A6078'] },
};
function ekForest(key, o = {}) {
  const C = EK_TIME[o.time || 'day'], gy = o.gy ?? 1500;
  boilSeed(key + ' sky'); paint(rectPts(-500, -300, W + 1000, gy + 320), { wash: C.sky, ink: null }); paint(rectPts(-300, gy - 620, W + 600, 620), { fill: C.lo, fillOp: 190, bleed: .3, tex: .3, ink: null });
  if (o.time === 'night') { glow(840, 820, 190, '#DCE6FF', .45); paint(ellPts(840, 820, 52, 52, 22), { wash: '#F6F2DE', ink: null }); for (let i = 0; i < 16; i++) paint(ellPts(hash(i * 1.7) * W, 640 + hash(i * 5.3) * 420, 2.6, 2.6, 6), { wash: '#FFFFFF', washOp: 120 + 100 * Math.sin(T * 2 + i), ink: null }); }
  if (o.time === 'day' || o.time === 'gold') { boilSeed(key + ' rays'); glow(o.sunX ?? 300, 820, 420, '#FFF2B8', .55); }
  boilSeed(key + ' far'); for (let i = 0; i < 9; i++) { const x = -140 + i * 170, h = 520 + hash(i * 2.3) * 200; paint(rectPts(x - 16, gy - h, 32, h), { wash: C.far, ink: null }); paint(ellPts(x, gy - h, 150, 130, 16, 5), { wash: C.far, ink: null }); }
  for (const [x, h, i] of [[-60, 780, 0], [o.treeX ?? 1120, 860, 1]]) if (!(o.target && i)) tree(x, gy + 40, h, key + 't' + i, Math.sin(T * .8 + i) * .25, C.leaf);
  for (let i = 0; i < 6; i++) bush(-40 + i * 235, gy + 14, 92 + hash(i * 4) * 40, key + 'b' + i, C.mid, C.leaf[1]);
  boilSeed(key + ' ground'); paint(rectPts(-500, gy, W + 1000, 1300), { wash: C.gr, fill: C.grDk, fillOp: 60, tex: .6, ink: null }); inkLine([[-300, gy + 2], [300, gy - 4], [800, gy + 6], [1380, gy]], 1.2, EK.ink, 'ink', .4);
  for (let i = 0; i < 12; i++) { const x = hash(i * 3.1) * 1200 - 60, y = gy + 40 + hash(i * 5.7) * 380; for (const q of [-1, 0, 1]) inkLine([[x + q * 6, y], [x + q * 13, y - 26]], 1.4, C.leaf[0], 'inkfine', .3); }
  if (o.target) { const tx = o.targetX ?? 900; boilSeed(key + ' trunk'); paint([[tx - 92, gy + 60], [tx - 74, gy - 300], [tx - 84, gy - 1450], [tx + 96, gy - 1450], [tx + 80, gy - 300], [tx + 110, gy + 60]], { wash: mixCol(EK.bark, C.leaf[1], o.time === 'night' ? .5 : .1), fill: EK.barkDk, fillOp: 70, tex: .8, ink: EK.ink, sw: 1.5, curv: .15 }); for (let i = 0; i < 6; i++) inkLine([[tx - 60 + i * 25, gy - 820 + hash(i) * 200], [tx - 54 + i * 24, gy - 300 + hash(i * 3) * 160]], 1, EK.barkDk, 'inkfine', .3); }
}
function ekRain(k = 1) { if (k <= 0) return; boilSeed('ek rain' + Math.floor(T * 12)); for (let i = 0; i < 46; i++) { const x = hash(i * 1.9 + Math.floor(T * 12)) * (W + 200) - 60, y = hash(i * 3.7 + Math.floor(T * 12) * 1.3) * H; inkLine([[x, y], [x - 16, y + 74]], 1.5, '#DCEAF2', 'inkfine', 0); } }
function ekTarget(x, y, s, key, n = 0) {
  boilSeed(key); for (const [r, c] of [[96, '#F2E6CC'], [68, '#C8402E'], [40, '#F2E6CC'], [17, '#C8402E']]) paint(ellPts(x, y, r * s * .8, r * s, 24, 2), { wash: c, ink: r === 96 ? EK.ink : null, sw: 1.2 });
  for (let i = 0; i < n; i++) { const a = -.06 + (hash(i * 3.3) - .5) * .2; arrowAt(x + (hash(i * 5) - .5) * 22 * s + 8, y + (hash(i * 7) - .5) * 34 * s, a, 150 * s, key + 'a' + i); }
}

// ---------------------------------------------------------------- the dog
function dog(x, y, s, key, o = {}) {
  const C = '#D8A062', D = '#A8703A', L = '#F4DDB4', INK = EK.ink, b = clamp(o.bark || 0), n = o.arrows || 0, sit = !!o.sit, wag = (o.wag || 0) * Math.sin(T * 16) * .35;
  const P = pts => pts.map(([a, c]) => [a * s, c * s]), c = { wash: C, fill: D, fillOp: 55, tex: .5, ink: INK, sw: 1.5 * Math.sqrt(s) };
  boilSeed(key); paint(ellPts(x, y + 2, 130 * s, 16 * s, 18), { wash: '#3A2A20', washOp: 90, ink: null });
  push(); translate(x, y + (o.dy || 0)); scale(o.flip ? -1 : 1, 1); if (o.rot) rotate(o.rot);
  push(); translate((sit ? 78 : 92) * s, (sit ? -40 : -128) * s); rotate(wag); paint(ribbon(P([[0, 0], [34, -24], [36, -58], [10, -66]]), 24 * s, 12 * s), c); pop();
  if (sit) { paint(P([[70, 0], [98, -30], [84, -90], [34, -150], [-22, -176], [-50, -130], [-44, -60], [-40, 0]]), { ...c, curv: .35 }); paint(ellPts(56 * s, -34 * s, 42 * s, 36 * s, 16), c); paint(ellPts(40 * s, -5 * s, 34 * s, 11 * s, 12), c); paint(ribbon(P([[-30, -90], [-34, -40], [-38, -6]]), 26 * s, 20 * s), c); paint(ellPts(-46 * s, -6 * s, 20 * s, 10 * s, 12), { ...c, wash: L }); }
  else {
    for (const [lx, q] of [[-52, 1], [70, 1]]) paint(ribbon(P([[lx, -80], [lx + 4, -40], [lx - 2, -6]]), 24 * s, 17 * s), { ...c, wash: D });
    paint(P([[-76, -150], [-30, -158], [60, -146], [98, -128], [100, -92], [60, -70], [0, -66], [-60, -72], [-86, -110]]), { ...c, curv: .35 });
    paint(ellPts(0, -80 * s, 60 * s, 14 * s, 14), { wash: L, ink: null });
    for (const lx of [-70, 86]) { paint(ribbon(P([[lx, -96], [lx + (lx > 0 ? 10 : 0), -44], [lx, -8]]), 30 * s, 20 * s), c); paint(ellPts((lx - 8) * s, -7 * s, 20 * s, 10 * s, 12), { ...c, wash: L }); }
  }
  // the head, looking left
  push(); translate((sit ? -46 : -86) * s, (sit ? -186 : -170) * s); rotate(-.1 - b * .22 + (o.sad ? .16 : 0));
  paint(ribbon(P([[26, 40], [10, 10]]), 62 * s, 54 * s), c);
  paint(P([[34, -44], [58, -4], [50, 34], [30, 22]]), { ...c, wash: D, curv: .3 });   // the far ear, folded
  const jaw = b * .5 + (n ? .2 : 0);
  push(); translate(-12 * s, 12 * s); rotate(-jaw); paint(P([[14, -4], [-58, 0], [-66, 10], [-52, 18], [0, 24], [18, 14]]), { ...c, wash: L, curv: .3 }); pop();   // the lower jaw
  if (jaw > .15) paint(P([[-4, 8], [-58, 4], [-50, 20 + jaw * 20], [-6, 18]]), { wash: '#8E2A34', ink: null });
  paint(P([[36, -36], [6, -48], [-18, -34], [-62, -20], [-80, -8], [-76, 6], [-50, 10], [-10, 16], [30, 26], [44, 0]]), { ...c, curv: .35 });   // skull and muzzle
  paint(P([[-22, -14], [-64, -10], [-76, 2], [-50, 8], [-14, 10]]), { wash: L, washOp: 210, ink: null, curv: .35 });
  paint(ellPts(-78 * s, -10 * s, 11 * s, 9 * s, 12), { wash: '#2A1A1E', ink: null });
  paint(P([[4, -44], [22, -96], [38, -36]]), { ...c, curv: .15 }); paint(P([[12, -48], [22, -80], [31, -42]]), { wash: '#E8A08A', ink: null });   // the near ear, up
  const wide = o.sad || n; paint(ellPts(-14 * s, -20 * s, (wide ? 11 : 9) * s, (wide ? 12 : 9) * s, 12), { wash: '#FFF8EC', ink: INK, sw: 1 }); paint(ellPts((-16 + (o.look || 0) * 4) * s, -19 * s, 5.5 * s, 6.5 * s, 10), { wash: '#2A1A1E', ink: null }); paint(ellPts(-18 * s, -22 * s, 2 * s, 2 * s, 6), { wash: '#FFFFFF', ink: null });
  inkLine(P(o.sad || n ? [[-28, -38], [-12, -42], [0, -36]] : [[-28, -32], [-14, -40], [0, -40]]), 1.1 * Math.sqrt(s), INK, 'ink', .4);
  if (n) { boilSeed(key + ' arrows'); for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) / Math.max(1, n - 1) * 1.25, x0 = -50, y0 = 8 + a * 12, x1 = x0 - Math.cos(a) * 128, y1 = y0 + Math.sin(a) * 128; inkLine(P([[x0, y0], [x1, y1]]), 1.0 * Math.sqrt(s), '#8A5A32', 'ink', 0); const fx = Math.cos(a), fy = -Math.sin(a); for (const q of [-1, 1]) paint(P([[x1 + fx * 26, y1 + fy * 26], [x1 + fx * 20 - fy * q * 9, y1 + fy * 20 + fx * q * 9], [x1 - fx * 4 - fy * q * 9, y1 - fy * 4 + fx * q * 9], [x1, y1]]), { wash: EK.feather, ink: INK, sw: .6 }); } }
  pop();
  boilSeed(key + ' collar'); inkLine(P(sit ? [[-62, -140], [-36, -128], [-10, -142]] : [[-94, -128], [-72, -122], [-50, -140]]), 2.2 * Math.sqrt(s), '#C8402E', 'ink', .4); paint(ellPts((sit ? -40 : -76) * s, (sit ? -124 : -118) * s, 7 * s, 7 * s, 10), { wash: EK.gold, ink: INK, sw: .7 });
  pop();
}

// ---------------------------------------------------------------- his right palm
function bigHand(x, y, s, key, o = {}) {
  const P = pts => pts.map(([a, b]) => [x + a * s, y + b * s]), c = { wash: '#B07A58', fill: '#7E4E34', fillOp: 45, tex: .5, ink: EK.ink, sw: 2.2 }, th = o.thumb ?? 1;
  if (o.glow) { boilSeed(key + ' g'); glow(x + 190 * s, y - 130 * s, 230 * s, '#FFD27A', o.glow); }
  boilSeed(key + ' arm'); paint(ribbon(P([[20, 640], [10, 380], [0, 120]]), 250 * s, 190 * s), c);
  boilSeed(key + ' palm'); paint(P([[-130, 110], [-150, -40], [-132, -170], [-40, -200], [70, -196], [136, -150], [146, 0], [110, 130], [0, 170]]), { ...c, curv: .3 });
  for (const [a, b, c2, d, w] of [[-112, -150, -146, -350, 62], [-46, -180, -60, -430, 68], [28, -182, 30, -440, 68], [98, -160, 118, -380, 66]]) { boilSeed(key + ' f' + a); paint(ribbon(P([[a, b + 30], [(a + c2) / 2, (b + d) / 2], [c2, d]]), w * s, w * .78 * s), c); paint(ellPts(x + c2 * s, y + d * s, w * .4 * s, w * .42 * s, 14), { wash: c.wash, ink: null }); for (const k of [.36, .68]) inkLine(P([[lerp(a, c2, k) - w * .3, lerp(b, d, k)], [lerp(a, c2, k) + w * .3, lerp(b, d, k) - 4]]), 1.4, EK_PAL.skinDk, 'inkfine', .3); }
  paint(P([[-118, 90], [-132, -40], [-116, -150], [60, -178], [120, -130], [126, 0], [90, 110]]), { wash: c.wash, ink: null, curv: .3 });   // covers the finger roots
  if (th > 0) { boilSeed(key + ' thumb'); paint(ribbon(P([[70, 90], [170, 10], [lerp(180, 236, th), lerp(0, -140, th)]]), 110 * s, 70 * s), c); paint(ellPts(x + lerp(180, 236, th) * s, y + lerp(0, -140, th) * s, 34 * s, 38 * s, 14), { wash: c.wash, ink: null }); paint(P([[40, 110], [70, 20], [130, 20], [110, 110]]), { wash: c.wash, ink: null, curv: .3 }); }
  boilSeed(key + ' lines'); for (const L of [[[-110, -60], [-20, -90], [80, -130]], [[-116, 0], [-20, -20], [90, -60]], [[20, 150], [0, 60], [60, -40]]]) inkLine(P(L), 2.2, EK_PAL.skinDk, 'ink', .5);
  for (const [a, b] of [[-50, -200], [30, -202]]) paint(ellPts(x + a * s, y + (b - 90) * s, 17 * s, 11 * s, 10), { wash: '#D2A080', washOp: 220, ink: null });   // calluses from the string
  for (const k of [300, 340, 380]) inkLine(P([[-104, k], [10, k + 14], [118, k]]), 3.2, k === 340 ? EK.bone : EK.leather, 'ink', .4);
}

// ---------------------------------------------------------------- the others
const EK_NIS = [{ skin: '#6E4430', skinDk: '#4E2C1C', skinLt: '#94624A', dhoti: '#A8602E', shawl: '#5E3A22', hair: '#2A2024' }, { skin: '#8E5C40', skinDk: '#683E28', skinLt: '#B0785A', dhoti: '#5E6E3A', shawl: '#8A4A2A', hair: '#1E1A1E' }, { skin: '#7A4A34', skinDk: '#563020', skinLt: '#A06A4E', dhoti: '#8E3A2E', shawl: '#3E3A42', hair: '#B8B2B2' }];
const ekSpear = (u, sw) => { boilSeed('spear'); inkLine(U([[0, 9.5], [0, -12]], u), sw * 1.5, '#8A5A32', 'ink', 0); paint(U([[-.55, -12], [0, -14.4], [.55, -12], [0, -11.5]], u), { wash: '#C8CCD8', ink: EK.ink, sw: sw * .5 }); paint(ellPts(0, 0, .74 * u, .68 * u, 12), { wash: '#7A4A34', ink: EK.ink, sw: sw * .6 }); };
function nishad(i, x, y, u, o = {}) { return narada(x, y, u, { boilKey: 'nis' + i, seed: 61 + i * 3, veena: false, tilak: false, mala: false, moustache: i === 1 ? '#1E1A1E' : null, beard: i === 2 ? '#B8B2B2' : null, beardLen: .5, chest: _ekChest, ...o, pal: { ...EK_PAL, ...EK_NIS[i], flower: EK.red, ...(o.pal || {}) }, col: EK_NIS[i].skin, dk: EK_NIS[i].skinDk, lt: EK_NIS[i].skinLt }); }
const EK_PRINCE = [
  { hair: 'locks', face: 'long', eyeShape: 'almond', tilak: true, pal: { skin: '#9A6A48', skinDk: '#764A2C', skinLt: '#B88866', dhoti: '#2E8A4A', dhotiDk: '#1E6234', dhotiLt: '#5EB878', uttariya: '#E2E8F2', uttariyaDk: '#B8C0D0' } },   // Arjuna
  { hair: 'curly', pal: { skin: '#C88E62', skinDk: '#A06A40', skinLt: '#E6B288', dhoti: '#E2A42E', dhotiDk: '#B07A1C', dhotiLt: '#F6CC6A', uttariya: '#7A2A5A', uttariyaDk: '#541A3E' } },   // Duryodhana
  { hair: 'messy', pal: { skin: '#E2AE84', skinDk: '#BA845A', skinLt: '#F8D0AC', dhoti: '#3A5A9A', dhotiDk: '#24406E', dhotiLt: '#6A8AC8', uttariya: '#F2E6CC', uttariyaDk: '#CCBA94' } },   // Yudhishthira
  { hair: 'neat', pal: { skin: '#B87A50', skinDk: '#905632', skinLt: '#D89C74', dhoti: '#B8222E', dhotiDk: '#861620', dhotiLt: '#E2524E', uttariya: '#E8862E', uttariyaDk: '#B85E18' } },   // Bhima
];
function princeKid(i, x, y, u, o = {}) { const p = EK_PRINCE[i]; return teen(x, y, u, { boilKey: 'prk' + i, seed: 71 + i * 3, dress: 'prince', ...p, ...o, pal: { ...p.pal, ...(o.pal || {}) } }); }

// Sheet: node render.mjs --loop=eklavya --sheet=0.5 --cols=1 --w=1080
(() => {
  LOOPS.eklavya = t => {
    paint(rectPts(-40, -40, W + 80, H + 80), { wash: '#EFE6D6', ink: null });
    eklavya(160, 720, 20, { bow: 1, handR: [3.9, -12.4] }); eklavya(430, 720, 20, { glove: 1, bow: 1, handR: [3.9, -12.4], eyes: 'smug', mouth: 'smirk' }); eklavya(690, 720, 20, { king: 1, glove: 1, bow: 1, handR: [3.9, -12.4] });
    const o = { glove: 1, handR: [6.4, -16.6], handL: [-2.2, -17.0], bendR: .2, bendL: 1.6, hx: .5, lookX: .9 }; eklavya(920, 720, 18, o); ekDraw(920, 720, 18, o, 1);
    clayDrona(190, 1240, .8, 'cd', 1); clayDrona(470, 1240, .6, 'cd2', .2); clayDoll(620, 1240, .3, 'cd3'); dog(780, 1230, .9, 'dg', { bark: 1 }); dog(980, 1230, .8, 'dg2', { arrows: 7, sit: 1 });
    for (let i = 0; i < 4; i++) princeKid(i, 110 + i * 150, 1860, 16); for (let i = 0; i < 3; i++) nishad(i, 700 + i * 140, 1860, 15, { armR: ekSpear, handR: [3.6, -13] }); bigHand(880, 1500, .3, 'bh', { glow: .8 });
  };
  LOOPS.eklavya.len = 4;
})();
