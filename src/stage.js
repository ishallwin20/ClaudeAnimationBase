// stage.js: a singer's world in the Painted style: an audition stage with a spotlight, a street at night with a billboard,
// a bedroom that becomes a home studio, a cafe gig, a crowd with phone lights, and the props. First used by LESSONS FROM
// LEGEND: Eklavya (ad 170). Load after office.js (boss(), megha()), village.js (vBulbs(), vSwag()), hanuman_series.js.
// Pure functions of their arguments (and T for boil). The floor line is STL (1680); camBegin() frames everything.
//
//   pratham(x, y, u, o)       a singer of about 30 on the boss's rig: a curly mop, stubble, headphones round his neck.
//                             o.look 'office' (a pale blue shirt, a lanyard) | 'sing' (a rust overshirt) | 'star' (a teal
//                             jacket); o.messy 0..1 (loose curls), o.bags, o.phones (false: none), every boss() option
//   curls(u, sw, messy)       the mop alone (a hat hook, head space)
//   micStand(x, y, h, key, o) a mic on a stand: the ground at y, the mic h above it · micHand(u, sw)  a mic in the hand
//   stageSet(key, o)          a dark stage, one spotlight on o.x; o.k its strength, o.col, o.red 0..1 a buzzer's red wash
//   crowdFront(key, o)        heads and raised phones along the bottom (o.y, o.n, o.lit 0..1)
//   backPerson(x, y, s, key, i)  someone in a queue, seen from behind, about 300s tall
//   nightStreet(key, o)       a footpath, blocks with lit windows, a street lamp
//   billboard(x, y, w, h, key, on)   an album hoarding: a star in sunglasses, NEW ALBUM, a record label's mark
//   studioRoom(key, b, o)     the bedroom; b 0..1 builds the studio: a bedsheet backdrop, egg boxes on the wall, fairy lights, a lamp
//   bedLamp(x, y, s, key, on, dir)   a reading lamp turned into a spotlight · phoneTripod(x, y, s, key)
//   videoPhone(x, y, s, key, o)      a phone filling the frame: o.inner(x, y, s) draws the video, o.views, o.likes
//   harmonium(x, y, s, key)   · guitarChest(col) a chest hook: a guitar across the body · cafeSet(key, o)
//   floatNotes(x, y, age, key, n, col)   music notes drifting up
const ST = {
  ink: '#2A2230', cream: '#FFF5E2', gold: '#F5C542', goldDk: '#B8862E', rust: '#C8603A', night: '#1C2146', nightLo: '#4A3E78', block: ['#2C3060', '#353870', '#282A54'], lit: '#FFD98A',
  stage: '#3A1E3A', stageDk: '#1E0F24', boards: '#7A4A3A', boardsDk: '#4E2C26', curtain: '#8E2440', curtainDk: '#5A1428', steel: '#C8CED6', steelDk: '#7E8694', black: '#26242E',
  wall: '#6E6A9E', wallDk: '#4A4674', day: '#F4DDB8', dayDk: '#DCB98A', floor: '#9A6A4A', floorDk: '#6A4430', sheet: '#E8764A', sheetDk: '#B04A28', egg: '#B8AC9A', eggDk: '#857A6C',
};
const STL = 1680;
const PRA_SKIN = { skin: '#BE8256', skinDk: '#985F38', skinLt: '#DEA47A', hair: '#1E171C', hairLt: '#54444E', grey: '#1E171C' };
const PRA_LOOK = { office: { shirt: '#B8D0E6', shirtDk: '#8CAAC8', trouser: '#3E4256', trouserDk: '#282A3A' }, sing: { shirt: '#C8603A', shirtDk: '#964020', trouser: '#3A4A6A', trouserDk: '#26324C', shoe: '#F2EEE6' }, star: { shirt: '#F4EEE2', shirtDk: '#CFC6B4', trouser: '#2E3248', trouserDk: '#1C1F30', shoe: '#F2EEE6' } };
const curls = (u, sw, ms = 0) => {
  const P = pts => U(pts, u); boilSeed('curls');
  const R = [[-3.1, -20.9, .95], [-3.3, -22.2, 1.05], [-2.9, -23.5, 1.15], [-2.0, -24.5, 1.2], [-.8, -25.1, 1.25], [.6, -25.1, 1.25], [1.9, -24.6, 1.2], [2.8, -23.6, 1.15], [3.3, -22.3, 1.05], [3.1, -21.0, .95], [-1.9, -23.1, 1.0], [-.7, -23.5, 1.0], [.6, -23.4, 1.05], [1.8, -23.1, 1.0]];
  for (const [a, b, r] of R) paint(ellPts(a * u, b * u, r * u, r * .95 * u, 14, u * .04), { wash: PRA_SKIN.hair, ink: ST.ink, sw: sw * .6 });
  paint(P([[-3.0, -21.6], [-2.6, -23.6], [-.8, -24.6], [.9, -24.6], [2.6, -23.6], [3.0, -21.6], [1.9, -22.8], [0, -23.1], [-1.9, -22.8]]), { wash: PRA_SKIN.hair, ink: null, curv: .4 });
  for (const [a, b] of [[-2.6, -23.4], [-1.3, -24.5], [.2, -24.8], [1.6, -24.2], [2.6, -22.9], [-.4, -23.4], [1.2, -23.2]]) inkLine(P([[a - .45, b + .25], [a - .1, b - .3], [a + .4, b - .1], [a + .25, b + .3]]), sw * .5, PRA_SKIN.hairLt, 'inkfine', .6);
  for (const [a, b, c, d] of [[-1.5, -22.9, -1.7, -21.6], [.9, -23.0, 1.1, -21.7], [-.2, -23.0, -.5, -21.9]]) if (ms > .1) inkLine(P([[a, b], [(a + c) / 2 - .35, (b + d) / 2], [c, lerp(b, d, ms * .6)], [c + .3, lerp(b, d, ms * .6) - .1]]), sw * .9, PRA_SKIN.hair, 'ink', .6);
};
const headphones = (u, sw) => { const P = pts => U(pts, u); boilSeed('phones'); inkLine(P([[-1.9, -16.3], [-1.5, -17.5], [1.5, -17.5], [1.9, -16.3]]), sw * 2.4, ST.black, 'ink', .4); for (const q of [-1, 1]) { push(); translate(q * 1.85 * u, -15.9 * u); rotate(q * -.25); paint(rrPts(-.62 * u, -.95 * u, 1.24 * u, 1.9 * u, .5 * u), { wash: '#E8553A', fill: '#A8341E', fillOp: 50, ink: ST.ink, sw: sw * .7 }); paint(rrPts(-.34 * u, -.6 * u, .68 * u, 1.2 * u, .3 * u), { wash: ST.black, ink: null }); pop(); } };
function pratham(x, y, u, o = {}) {
  o = softEyes(o);
  const lk = o.look || 'office', bags = clamp(o.bags || 0);
  return boss(x, y, u, { boilKey: 'pra', seed: 52, blazer: false, tie: false, moustache: false, stubble: 1, belly: .15, ...o,
    hat: (uu, sw) => { curls(uu, sw, o.messy || 0); if (o.hat) o.hat(uu, sw); },
    onFace: (uu, sw) => { if (bags) { boilSeed('pra bags'); for (const s of [-1, 1]) inkLine(U([[s * .7, -19.85], [s * 1.2, -19.6], [s * 1.75, -19.85]], uu), sw * 1.1 * bags, '#7A4A5A', 'inkfine', .5); } if (o.onFace) o.onFace(uu, sw); },
    chest: (uu, sw) => {
      if (lk === 'office') { boilSeed('pra lan'); inkLine(U([[-1.2, -16.8], [0, -13.9], [1.2, -16.8]], uu), sw * 1.1, '#2E6AC8', 'ink', 0); paint(rrPts(-.65 * uu, -14.0 * uu, 1.3 * uu, 1.7 * uu, .15 * uu), { wash: '#FFFDF6', ink: ST.ink, sw: sw * .5 }); paint(ellPts(0, -13.4 * uu, .3 * uu, .32 * uu, 8), { wash: PRA_SKIN.skin, ink: null }); }
      if (lk === 'star') { boilSeed('pra jkt'); for (const s of [-1, 1]) paint(U([[s * 3.15, -17.0], [s * 1.0, -17.0], [s * .8, -14.4], [s * 1.2, -11.2], [s * 3.1, -11.0], [s * 3.3, -14.6]], uu), { wash: '#1E7A7E', fill: '#125054', fillOp: 55, tex: .5, ink: ST.ink, sw: sw * .8, curv: .15 }); }
      if (o.phones !== false) headphones(uu, sw); if (o.chest) o.chest(uu, sw); },
    pal: { ...PRA_SKIN, ...PRA_LOOK[lk], ...(o.pal || {}) } });
}
const micHand = (u, sw) => { boilSeed('mic hand'); push(); rotate(.25); paint(U([[-.28, .9], [.28, .9], [.42, -1.5], [-.42, -1.5]], u), { wash: ST.black, ink: ST.ink, sw: sw * .5 }); paint(ellPts(0, -2.1 * u, .75 * u, .82 * u, 14), { wash: ST.steel, fill: ST.steelDk, fillOp: 60, tex: .8, ink: ST.ink, sw: sw * .6 }); pop(); paint(ellPts(0, 0, .72 * u, .64 * u, 12), { wash: PRA_SKIN.skin, ink: ST.ink, sw: sw * .6 }); };
function micStand(x, y, h, key, o = {}) {
  const s = o.s ?? 1; boilSeed(key); paint(ellPts(x, y, 74 * s, 15 * s, 18), { wash: ST.black, ink: ST.ink, sw: 1.2 }); inkLine([[x, y], [x, y - h + 30 * s]], 2.6 * s, ST.steelDk, 'ink', 0); inkLine([[x - 2, y], [x - 2, y - h + 30 * s]], .8 * s, '#F2F4F8', 'inkfine', 0);
  push(); translate(x, y - h); rotate(o.rot ?? -.35); paint([[-10 * s, 54 * s], [10 * s, 54 * s], [17 * s, 8 * s], [-17 * s, 8 * s]], { wash: ST.black, ink: ST.ink, sw: 1 }); paint(ellPts(0, -14 * s, 29 * s, 32 * s, 18), { wash: ST.steel, fill: ST.steelDk, fillOp: 60, tex: .8, ink: ST.ink, sw: 1.3 }); inkLine([[-27 * s, -8 * s], [27 * s, -8 * s]], 1.2 * s, ST.steelDk, 'ink', 0); paint(ellPts(-9 * s, -24 * s, 8 * s, 7 * s, 8), { wash: '#FFFFFF', washOp: 190, ink: null }); pop();
}
function stageSet(key, o = {}) {
  const k = o.k ?? 1, x = o.x ?? 540, r = clamp(o.red || 0), m = c => mixCol(c, '#C8202E', r * .55), gy = STL - 30;
  boilSeed(key + ' bg'); paint(rectPts(-300, -300, W + 600, H + 600), { wash: m(ST.stage), ink: null }); paint(rectPts(-300, -300, W + 600, 1100), { fill: ST.stageDk, fillOp: 150, bleed: .3, tex: .4, ink: null });
  if (o.curtain !== false) { boilSeed(key + ' cur'); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { const cx = 540 + q * (600 - i * 78); paint([[cx - 46, -200], [cx + 46, -200], [cx + 40, gy], [cx - 40, gy]], { wash: m(i % 2 ? ST.curtain : '#A02C4A'), fill: ST.curtainDk, fillOp: 60, tex: .5, ink: ST.ink, sw: 1, curv: .1 }); } }
  boilSeed(key + ' floor'); paint(rectPts(-300, gy, W + 600, 900), { wash: m(ST.boards), fill: ST.boardsDk, fillOp: 70, tex: .6, ink: null }); inkLine([[-300, gy], [W + 300, gy]], 2, ST.ink, 'ink', 0); for (let i = 0; i < 5; i++) inkLine([[-300, gy + 30 + i * i * 22], [W + 300, gy + 30 + i * i * 22]], .9, ST.boardsDk, 'inkfine', 0);
  if (k > 0) { const c = o.col || '#FFE9B0'; boilSeed(key + ' beam'); paint([[x - 40, -260], [x + 40, -260], [x + 330, gy + 60], [x - 330, gy + 60]], { wash: c, washOp: 42 * k, ink: null }); paint([[x - 20, -260], [x + 20, -260], [x + 230, gy + 60], [x - 230, gy + 60]], { wash: c, washOp: 42 * k, ink: null }); paint(ellPts(x, gy + 62, 330, 62, 30), { wash: c, washOp: 120 * k, ink: null }); glow(x, 1240, 560, c, .42 * k); }
}
function crowdFront(key, o = {}) {
  const y = o.y ?? 1800, n = o.n ?? 9, lit = clamp(o.lit ?? 1), col = o.col || '#1A1430';
  boilSeed(key + ' base'); paint(rectPts(-200, y + 250, W + 400, 900), { wash: col, ink: null });
  for (let row = 0; row < 2; row++) for (let i = 0; i < n; i++) {
    const x = -60 + (i + .5 * row) * (W + 120) / (n - 1), yy = y + row * 90 + (hash(i * 3.3 + row) - .5) * 40 - Math.abs(Math.sin(T * 3.2 + i * 1.9 + row)) * 9, c = row ? col : mixCol(col, '#6A4A7A', .35); boilSeed(key + row + i);
    const up = hash(i * 7.1 + row * 3) < (o.up ?? .6), sx = Math.sin(T * 2.1 + i) * 10;
    if (up) { const q = hash(i) < .5 ? -1 : 1, hx = x + q * 62 + sx, hy = yy - 176 - hash(i * 2) * 60; paint(ribbon([[x + q * 52, yy + 60], [x + q * 68, yy - 50], [hx, hy]], 34, 24), { wash: c, ink: null }); if (lit > 0) { paint(rrPts(hx - 17, hy - 54, 34, 58, 6), { wash: '#10101C', ink: null }); glow(hx, hy - 40, 70, '#DCEBFF', .7 * lit); paint(ellPts(hx, hy - 42, 8, 8, 10), { wash: '#FFFFFF', washOp: 255 * lit, ink: null }); } }
    paint(ellPts(x, yy, 46, 52, 18), { wash: c, ink: null }); paint([[x - 92, yy + 200], [x - 84, yy + 80], [x - 40, yy + 46], [x + 40, yy + 46], [x + 84, yy + 80], [x + 92, yy + 200]], { wash: c, ink: null, curv: .25 });
    if (i % 3 === 1) paint(ellPts(x + 30, yy + 14, 22, 46, 12), { wash: c, ink: null });
  }
}
const _QC = [['#E2607A', '#1E171C'], ['#F2C24A', '#3A2A22'], ['#5AA0C8', '#1E171C'], ['#7AB87A', '#2A2024'], ['#B88AC8', '#1E171C'], ['#E8864A', '#4A3A34'], ['#F4EEE2', '#1E171C']];
function backPerson(x, y, s, key, i = 0) {
  const [c, h] = _QC[i % 7], d = mixCol(c, '#000000', .3), b = Math.sin(T * 1.7 + i * 2) * 3 * s; boilSeed(key); const k = { ink: ST.ink, sw: 1.3 * Math.sqrt(s), tex: .5, fillOp: 50 };
  for (const q of [-1, 1]) paint(rectPts(x + q * 22 * s - 18 * s, y - 120 * s, 36 * s, 118 * s), { ...k, wash: i % 2 ? '#3A4A6A' : '#4A3A4A' });
  paint([[x - 58 * s, y - 212 * s + b], [x + 58 * s, y - 212 * s + b], [x + 50 * s, y - 96 * s], [x - 50 * s, y - 96 * s]], { ...k, wash: c, fill: d, curv: .25 }); for (const q of [-1, 1]) paint(ribbon([[x + q * 56 * s, y - 200 * s + b], [x + q * 72 * s, y - 150 * s], [x + q * 58 * s, y - 100 * s]], 28 * s, 22 * s), { ...k, wash: c, fill: d });
  paint(ellPts(x, y - 262 * s + b, 44 * s, 48 * s, 18), { ...k, wash: h }); if (i % 3 === 0) paint(ellPts(x, y - 226 * s + b, 46 * s, 54 * s, 16), { ...k, wash: h }); if (i % 3 === 1) paint(ellPts(x, y - 314 * s + b, 22 * s, 20 * s, 12), { ...k, wash: h });
  if (i % 4 === 2) { paint(ellPts(x + 8 * s, y - 120 * s, 40 * s, 52 * s, 16), { ...k, wash: '#5A3422' }); paint(ellPts(x + 4 * s, y - 186 * s, 30 * s, 36 * s, 14), { ...k, wash: '#5A3422' }); paint([[x - 8 * s, y - 210 * s], [x + 10 * s, y - 210 * s], [x + 22 * s, y - 330 * s], [x - 2 * s, y - 334 * s]], { ...k, wash: '#5A3422' }); }   // a guitar in its case
}
function nightStreet(key, o = {}) {
  boilSeed(key + ' sky'); paint(rectPts(-500, -300, W + 1000, 2100), { wash: ST.night, ink: null }); paint(rectPts(-400, 760, W + 800, 760), { fill: ST.nightLo, fillOp: 190, bleed: .3, tex: .3, ink: null });
  for (let i = 0; i < 14; i++) paint(ellPts(hash(i * 1.3) * W, 380 + hash(i * 7.7) * 300, 2.6, 2.6, 6), { wash: '#FFFFFF', washOp: 120 + 100 * Math.sin(T * 1.8 + i * 2), ink: null });
  boilSeed(key + ' blocks'); for (let i = 0; i < 9; i++) { const bx = -330 + i * 205, bh = 380 + hash(i * 3.1) * 330; paint(rectPts(bx, 1560 - bh, 186, bh), { wash: ST.block[i % 3], ink: '#171A3A', sw: .9 }); for (let r = 0; r < Math.floor(bh / 78); r++) for (let c = 0; c < 3; c++) if (hash(i * 31 + r * 7 + c) > .55) paint(rectPts(bx + 26 + c * 50, 1560 - bh + 28 + r * 74, 26, 34), { wash: ST.lit, washOp: 210, ink: null }); }
  boilSeed(key + ' shops'); paint(rectPts(-500, 1400, W + 1000, 180), { wash: '#3A2E54', ink: ST.ink, sw: 1.2 }); for (let i = 0; i < 6; i++) { paint(rectPts(-300 + i * 290, 1440, 230, 140), { wash: '#4E4468', fill: '#332A4A', fillOp: 60, tex: .4, ink: ST.ink, sw: 1 }); for (let k = 1; k < 6; k++) inkLine([[-300 + i * 290, 1440 + k * 23], [-70 + i * 290, 1440 + k * 23]], .8, '#2A2242', 'inkfine', 0); }
  boilSeed(key + ' path'); paint(rectPts(-500, 1580, W + 1000, 190), { wash: '#6E6488', fill: '#4E4568', fillOp: 55, tex: .5, ink: ST.ink, sw: 1.2 }); for (let i = 0; i < 9; i++) inkLine([[-300 + i * 190, 1584], [-380 + i * 206, 1768]], .9, '#4E4568', 'inkfine', 0);
  paint(rectPts(-500, 1770, W + 1000, 34), { wash: '#A89CB8', ink: ST.ink, sw: 1 }); paint(rectPts(-500, 1804, W + 1000, 800), { wash: '#2C2840', fill: '#1E1A30', fillOp: 50, tex: .5, ink: null });
  if (o.lamp !== false) { const lx = o.lampX ?? 60; boilSeed(key + ' lamp'); inkLine([[lx, 1600], [lx, 1010], [lx + 30, 970], [lx + 90, 960]], 3, '#1E1A30', 'ink', .2); glow(lx + 96, 990, 300, '#FFD890', .6); paint([[lx + 66, 960], [lx + 126, 960], [lx + 142, 986], [lx + 50, 986]], { wash: '#FFE9B0', ink: ST.ink, sw: 1 }); paint(ellPts(lx + 96, 1690, 260, 44, 24), { wash: '#FFE0A0', washOp: 70, ink: null }); }
}
function labelMark(x, y, r, key) { boilSeed(key); paint(ellPts(x, y, r, r, 24), { wash: '#D2283A', ink: ST.ink, sw: 1.2 }); paint(ellPts(x, y, r * .8, r * .8, 22), { wash: null, ink: ST.cream, sw: 1.4 }); paint(ellPts(x - r * .16, y + r * .34, r * .2, r * .15, 10, 0, -.3), { wash: ST.cream, ink: null }); inkLine([[x + r * .02, y + r * .3], [x + r * .02, y - r * .45], [x + r * .38, y - r * .28]], 1.1, ST.cream, 'ink', .1); }
function billboard(x, y, w, h, key, on = 1) {
  boilSeed(key); for (const q of [-.3, .3]) inkLine([[x + q * w, y + h / 2], [x + q * w, 1590]], 4, '#1E1A30', 'ink', 0);
  if (on > 0) glow(x, y, w * .8, '#FF9AC8', .5 * on);
  paint(rectPts(x - w / 2 - 14, y - h / 2 - 14, w + 28, h + 28), { wash: '#1E1A30', ink: ST.ink, sw: 1.6 }); paint(rectPts(x - w / 2, y - h / 2, w, h), { wash: '#E8407A', ink: null }); paint(rectPts(x - w / 2 + 10, y - h / 2 + 10, w * .55, h - 20), { fill: '#F8A04A', fillOp: 200, bleed: .2, tex: .3, ink: null });
  boilSeed(key + ' rays'); const sx = x - w * .24, sy = y + h * .02; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2; paint([[sx, sy], [sx + Math.cos(a) * h * .44, sy + Math.sin(a) * h * .44], [sx + Math.cos(a + .28) * h * .44, sy + Math.sin(a + .28) * h * .44]], { wash: '#FFD25A', washOp: 190, ink: null }); }
  const s = h / 360; boilSeed(key + ' star');   // the star: a quiff, big dark glasses, a raised collar
  paint([[sx - 120 * s, y + h * .5 - 2], [sx - 96 * s, sy + 96 * s], [sx - 34 * s, sy + 66 * s], [sx + 34 * s, sy + 66 * s], [sx + 96 * s, sy + 96 * s], [sx + 120 * s, y + h * .5 - 2]], { wash: '#2A2A5A', ink: ST.ink, sw: 1.2, curv: .2 }); paint(ellPts(sx, sy, 62 * s, 70 * s, 22), { wash: '#F0C8A0', ink: ST.ink, sw: 1.2 });
  paint([[sx - 66 * s, sy - 8 * s], [sx - 76 * s, sy - 66 * s], [sx - 20 * s, sy - 112 * s], [sx + 56 * s, sy - 104 * s], [sx + 78 * s, sy - 56 * s], [sx + 64 * s, sy - 8 * s], [sx + 40 * s, sy - 46 * s], [sx - 40 * s, sy - 42 * s]], { wash: '#5A2A7A', ink: ST.ink, sw: 1.1, curv: .35 });
  for (const q of [-1, 1]) paint(rrPts(sx + q * 29 * s - 25 * s, sy - 24 * s, 50 * s, 34 * s, 12 * s), { wash: '#16141E', ink: ST.ink, sw: 1 }); inkLine([[sx - 6, sy - 12 * s], [sx + 6, sy - 12 * s]], 1, '#16141E', 'ink', 0); inkLine([[sx - 20 * s, sy + 34 * s], [sx + 6 * s, sy + 40 * s], [sx + 26 * s, sy + 28 * s]], 2, ST.ink, 'ink', .5);
  labelMark(x + w * .36, y + h * .3, h * .13, key + ' lab');
  letter('NEW ALBUM', x + w * .24, y - h * .26, h * .15, '#FFFFFF', { ink: false, rot: 0, maxW: w * .44 }); letter('OUT NOW', x + w * .24, y - h * .04, h * .2, '#FFE27A', { ink: false, rot: -.03, maxW: w * .44 }); letter('BIG LABEL', x + w * .13, y + h * .3, h * .085, '#FFFFFF', { ink: false, rot: 0, maxW: w * .26 }); flushLetters();
}
function bedLamp(x, y, s, key, on = 1, dir = -1) {
  boilSeed(key); paint(ellPts(x, y, 46 * s, 10 * s, 14), { wash: '#2E6E7A', ink: ST.ink, sw: 1 }); inkLine([[x, y], [x + 26 * s * -dir, y - 90 * s], [x + 6 * s * dir, y - 176 * s]], 2.6 * s, '#2E6E7A', 'ink', .1);
  const hx = x + 22 * s * dir, hy = y - 186 * s; if (on > 0) { paint([[hx, hy - 20 * s], [hx, hy + 24 * s], [hx + dir * 340 * s, hy + 150 * s], [hx + dir * 340 * s, hy - 120 * s]], { wash: '#FFE9B0', washOp: 62 * on, ink: null }); glow(hx + dir * 60 * s, hy, 170 * s, '#FFE0A0', .8 * on); }
  push(); translate(hx, hy); scale(dir, 1); rotate(.1); paint(U([[-34, -14], [-14, -26], [26, -46], [26, 46], [-14, 26], [-34, 14]], s), { wash: '#3E96A4', fill: '#2A6672', fillOp: 50, ink: ST.ink, sw: 1.2, curv: .15 }); paint(ellPts(26 * s, 0, 11 * s, 45 * s, 16), { wash: on > 0 ? '#FFF6D8' : '#8A9AA0', ink: ST.ink, sw: 1 }); pop();
}
function phoneTripod(x, y, s, key) { boilSeed(key); for (const q of [-60, 0, 60]) inkLine([[x, y - 250 * s], [x + q * s, y]], 2 * s, ST.black, 'ink', 0); paint(rrPts(x - 34 * s, y - 380 * s, 68 * s, 126 * s, 10 * s), { wash: '#1A1A24', ink: ST.ink, sw: 1.3 }); paint(ellPts(x - 16 * s, y - 362 * s, 7 * s, 7 * s, 8), { wash: '#5A6A8A', ink: null }); paint(ellPts(x + 14 * s, y - 362 * s, 5 * s, 5 * s, 8), { wash: '#FF4A3A', washOp: 140 + 110 * Math.sin(T * 6), ink: null }); }
function studioRoom(key, b = 1, o = {}) {
  const day = clamp(o.day || 0), m = (a, c) => mixCol(a, c, day), p = (i, n = 6) => backOut(clamp(b * (n + 1) - i));
  boilSeed(key + ' wall'); paint(rectPts(-400, -300, W + 800, STL + 300), { wash: m(ST.wall, ST.day), ink: null }); paint(rectPts(-300, 1150, W + 600, STL - 1150), { fill: m(ST.wallDk, ST.dayDk), fillOp: 110, bleed: .3, tex: .4, ink: null });
  if (b > 0) { const k = p(0); boilSeed(key + ' sheet'); paint([[190, 760], [860, 760], [872, 760 + 850 * k], [700, 760 + 866 * k], [540, 760 + 850 * k], [360, 760 + 868 * k], [180, 760 + 850 * k]], { wash: ST.sheet, fill: ST.sheetDk, fillOp: 55, tex: .5, ink: ST.ink, sw: 1.3, curv: .08 }); for (let i = 0; i < 6; i++) inkLine([[250 + i * 112, 780], [246 + i * 114, 760 + 820 * k]], 1, ST.sheetDk, 'inkfine', .2); for (let i = 0; i < 12; i++) { const fx = 250 + (i % 4) * 190, fy = 880 + Math.floor(i / 4) * 230; if (fy < 760 + 820 * k) paint(starPts(fx, fy, 30, .55, 8), { wash: '#F8C88A', ink: null }); } }
  const egg = (x, y, q) => { if (q <= 0) return; push(); translate(x, y); scale(q); paint(rectPts(-72, -72, 144, 144), { wash: ST.egg, fill: ST.eggDk, fillOp: 50, tex: .5, ink: ST.ink, sw: 1.1 }); for (let i = 0; i < 9; i++) paint(ellPts(-46 + (i % 3) * 46, -46 + Math.floor(i / 3) * 46, 17, 17, 12), { wash: ST.eggDk, ink: ST.ink, sw: .6 }); pop(); };
  boilSeed(key + ' egg'); [[80, 850], [80, 1002], [80, 1154], [970, 850], [970, 1002], [970, 1154]].forEach(([x, y], i) => egg(x, y, p(1 + i * .4)));   // egg boxes: the poor singer's soundproofing
  if (b > .5) vBulbs(150, 740, 900, 740, 66, key + ' fairy', 1, 15);
  boilSeed(key + ' floor'); paint(rectPts(-400, STL - 20, W + 800, 1000), { wash: m(ST.floorDk, ST.floor), fill: '#4E3020', fillOp: 50, tex: .5, ink: null }); inkLine([[-400, STL - 20], [W + 400, STL - 20]], 1.8, ST.ink, 'ink', 0);
  if (day && o.window !== false) { boilSeed(key + ' win'); glow(930, 900, 300, '#FFE9A8', .6); }
}
function bedEdge(key, y = 1700) { boilSeed(key); paint(rectPts(-400, y, 640, 120), { wash: '#4A7AA8', fill: '#2E5478', fillOp: 55, tex: .5, ink: ST.ink, sw: 1.3 }); paint(rrPts(-120, y - 50, 250, 78, 36), { wash: '#F2EADC', ink: ST.ink, sw: 1.2 }); paint(rectPts(-400, y + 120, 640, 160), { wash: '#7A4E32', ink: ST.ink, sw: 1.2 }); }
function fmtViews(n) { n = Math.round(n); return n >= 1e6 ? (n / 1e6).toFixed(1).replace('.0', '') + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'K' : n.toLocaleString('en-US'); }
function videoPhone(x, y, s, key, o = {}) {
  boilSeed(key); paint(rectPts(x - 300 * s, y - 470 * s, 600 * s, 940 * s), { wash: '#F4EBDC', ink: null }); if (o.inner) o.inner(x, y, s); boilSeed(key + ' body');
  paint(rectPts(x - 300 * s, y + 250 * s, 600 * s, 240 * s), { wash: '#1E1A2C', ink: null });
  for (const [a, b, c, d] of [[-360, -540, 76, 1080], [284, -540, 76, 1080], [-360, -540, 720, 84], [-360, 456, 720, 84]]) paint(rrPts(x + a * s, y + b * s, c * s, d * s, 24 * s), { wash: '#16141E', ink: null }); paint(rrPts(x - 362 * s, y - 542 * s, 724 * s, 1084 * s, 70 * s), { wash: null, ink: ST.ink, sw: 3 }); paint(rrPts(x - 60 * s, y - 516 * s, 120 * s, 22 * s, 11 * s), { wash: '#3A3848', ink: null });
  paint(ellPts(x - 232 * s, y + 318 * s, 36 * s, 36 * s, 18), { wash: '#E8764A', ink: ST.ink, sw: 1 }); labelNote(x - 232 * s, y + 318 * s, 20 * s); paint(rectPts(x - 270 * s, y + 262 * s, 540 * s, 8 * s), { wash: '#5A5468', ink: null }); paint(rectPts(x - 270 * s, y + 262 * s, 540 * s * (o.prog ?? .3), 8 * s), { wash: '#F0404A', ink: null });
  letter('Pratham', x - 176 * s, y + 318 * s, 40 * s, '#FFFFFF', { ink: false, rot: 0, font: `700 ${Math.round(40 * s)}px Poppins`, align: 'left' }); letter(fmtViews(o.views ?? 11) + ' views', x - 176 * s, y + 386 * s, 60 * s, '#F5C542', { ink: false, rot: 0, font: `700 ${Math.round(60 * s)}px Poppins`, align: 'left', maxW: 440 * s }); flushLetters();
}
function labelNote(x, y, r, col = '#FFF5E2') { paint(ellPts(x - r * .3, y + r * .5, r * .36, r * .27, 10, 0, -.3), { wash: col, ink: null }); inkLine([[x + r * .02, y + r * .45], [x + r * .02, y - r * .7], [x + r * .6, y - r * .4]], Math.max(.7, r * .045), col, 'ink', .1); }
function floatNotes(x, y, age, key, n = 5, col = '#FFE27A', s = 1) { if (age < 0) return; boilSeed(key); for (let i = 0; i < n; i++) { const q = frac(age * .42 + i / n); if (age * .42 + i / n < 1 && q < i / n) continue; labelNote(x + Math.sin(q * 5 + i * 2) * 46 * s + (i - n / 2) * 30 * s, y - q * 300 * s, (20 + 8 * hash(i)) * s * Math.min(1, q * 6, (1 - q) * 4), col); } }
function harmonium(x, y, s, key) {
  boilSeed(key); const b = Math.sin(T * 2.4) * .5 + .5; paint([[x - 150 * s, y - 96 * s], [x + 150 * s, y - 96 * s], [x + 150 * s, y - 150 * s - b * 20 * s], [x - 150 * s, y - 126 * s]], { wash: '#C8402E', fill: '#8E2418', fillOp: 60, tex: .5, ink: ST.ink, sw: 1.3 }); for (let i = 1; i < 6; i++) inkLine([[x - 148 * s, y - (96 + i * 6) * s], [x + 148 * s, y - (96 + i * (9 + b * 3)) * s]], .9, '#5E1810', 'inkfine', 0);
  paint(rrPts(x - 170 * s, y - 98 * s, 340 * s, 98 * s, 8 * s), { wash: '#9A5A30', fill: '#6A3818', fillOp: 60, tex: .6, ink: ST.ink, sw: 1.5 }); paint(rectPts(x - 150 * s, y - 104 * s, 300 * s, 30 * s), { wash: '#FFF8EA', ink: ST.ink, sw: 1 }); for (let i = 1; i < 14; i++) inkLine([[x - 150 * s + i * 21.4 * s, y - 104 * s], [x - 150 * s + i * 21.4 * s, y - 75 * s]], .8, ST.ink, 'inkfine', 0); for (let i = 1; i < 14; i++) if (![3, 7, 10].includes(i)) paint(rectPts(x - 156 * s + i * 21.4 * s, y - 106 * s, 12 * s, 18 * s), { wash: ST.ink, ink: null }); for (const q of [-90, 0, 90]) paint(ellPts(x + q * s, y - 38 * s, 13 * s, 13 * s, 12), { wash: ST.gold, ink: ST.ink, sw: .8 });
}
const guitarChest = (col = '#D88A3A') => (u, sw) => { boilSeed('guitar'); push(); translate(.2 * u, -12.2 * u); rotate(-.42); const c = { wash: col, fill: mixCol(col, '#000000', .3), fillOp: 50, tex: .5, ink: ST.ink, sw: sw * .8 }; paint(rectPts(1.0 * u, -.42 * u, 6.6 * u, .84 * u), { ...c, wash: '#6A3A20' }); paint(rrPts(7.4 * u, -.66 * u, 1.5 * u, 1.3 * u, .2 * u), { ...c, wash: '#4A2616' }); paint(ellPts(-1.9 * u, 0, 2.5 * u, 2.5 * u, 20), c); paint(ellPts(.7 * u, 0, 1.8 * u, 1.9 * u, 18), c); paint(ellPts(-.9 * u, 0, 1.9 * u, 1.55 * u, 16), { wash: col, ink: null }); paint(ellPts(-.1 * u, 0, .78 * u, .78 * u, 14), { wash: '#3A1E12', ink: ST.ink, sw: sw * .5 }); paint(rectPts(-2.9 * u, -.7 * u, .4 * u, 1.4 * u), { wash: '#4A2616', ink: null }); for (const k of [-.25, 0, .25]) inkLine(U([[-2.7, k], [7.6, k * .8]], u), sw * .35, '#FFF5E2', 'inkfine', 0); pop(); };
function cafeSet(key, o = {}) {
  boilSeed(key + ' wall'); paint(rectPts(-400, -300, W + 800, H + 600), { wash: '#7A3E3A', ink: null }); paint(rectPts(-300, 900, W + 600, 800), { fill: '#4E2226', fillOp: 120, bleed: .3, tex: .5, ink: null }); for (let r = 0; r < 7; r++) for (let i = 0; i < 9; i++) if (hash(r * 13 + i) > .55) paint(rectPts(-60 + i * 140 + (r % 2) * 70, 700 + r * 96, 104, 40), { wash: '#93504A', washOp: 150, ink: null });
  vBulbs(-60, 690, 540, 690, 70, key + ' b1', 1, 11); vBulbs(540, 690, 1140, 690, 70, key + ' b2', 1, 11);
  if (o.banner) { boilSeed(key + ' ban'); for (let i = 0; i < 9; i++) { const x = 170 + i * 84, y = 925 + Math.sin(i / 8 * Math.PI) * 44; paint([[x - 38, y], [x + 38, y], [x, y + 76]], { wash: ['#F5C542', '#5AC8C8', '#F2788A'][i % 3], ink: ST.ink, sw: 1 }); } }
  boilSeed(key + ' floor'); paint(rectPts(-400, STL - 30, W + 800, 900), { wash: '#5A3A30', fill: '#3A2420', fillOp: 60, tex: .5, ink: null }); paint([[150, STL - 30], [930, STL - 30], [1000, STL + 60], [80, STL + 60]], { wash: '#9A6242', fill: '#6A3E28', fillOp: 50, tex: .5, ink: ST.ink, sw: 1.3 }); glow(540, 1250, 520, '#FFD890', .5);
}
// Sheet: node render.mjs --loop=stage --sheet=0.5 --cols=1 --w=1080
(() => { LOOPS.stage = t => { paint(rectPts(-40, -40, W + 80, H + 80), { wash: '#EFE6D6', ink: null });
  pratham(150, 720, 20, { messy: 1, bags: 1, eyes: 'sad', mouth: 'frown' }); pratham(400, 720, 20, { look: 'sing', eyes: 'closed', mouth: 'open', handR: [1.2, -15.4], armR: micHand }); pratham(650, 720, 20, { look: 'star', eyes: 'happy', mouth: 'grin' }); megha(900, 720, 20, { hair: 'open', chest: guitarChest(), handL: [-2.6, -12.2], handR: [4.9, -14.6], mouth: 'smile', specs: false, lanyard: false });
  micStand(90, 1250, 420, 'ms'); harmonium(320, 1250, .9, 'hm'); bedLamp(640, 1250, 1, 'bl', 1, 1); phoneTripod(980, 1250, 1, 'pt'); for (let i = 0; i < 7; i++) backPerson(90 + i * 150, 1560, .9, 'bp' + i, i); billboard(300, 1740, 500, 300, 'bb', 0); }; LOOPS.stage.len = 4; })();
