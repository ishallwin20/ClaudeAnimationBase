// slip_props.js: sets and props for ad 123 ("FIRST TIME?" Kumbhakarna and the tongue slip). Load before slip.js.
// Pure functions of their arguments (and T for boil).
const SL = {
  ink: '#2B2233', cream: '#FFF5E2', gold: '#F5C542', goldDk: '#B8862E',
  duskHi: '#4E3E7E', duskMid: '#C8607A', duskLo: '#F4A85A', blueHi: '#22284E', blueLo: '#5A5A8E',
  ground: '#B88A5E', groundDk: '#8E6640', stage: '#7A4A2E', stageDk: '#55301C', back: '#2E3E72', backDk: '#1E2A54',
  saffron: '#F29A38', white: '#FFF8EC', green: '#3E9E5A', marigold: '#F2A21E', marigoldDk: '#C87810',
  chair: '#C8323A', chairDk: '#8E1E28', tomato: '#E0402E', tomatoDk: '#A8281C', leaf: '#4E8A3E',
  forestHi: '#3A2E4E', forestLo: '#C8703A', tree: '#2A2030', fire: '#F28A2A', fireIn: '#FFD460', fireOut: '#FF9A3A',
  swHi: '#8EB8E8', swLo: '#FFF0D2', cloud: '#FFFBF2', cloudDk: '#E2D8EE', bedGold: '#E8B43C', bedDk: '#A8741C', silk: '#C8325A', silkDk: '#8E1E40', pillow: '#F4E2F0',
};

// ---------------------------------------------------------------- the rally
function rallySky(key = 'rs', blue = 0) {
  boilSeed(key);
  const hi = mixCol(SL.duskHi, SL.blueHi, blue), mid = mixCol(SL.duskMid, '#4A4A80', blue), lo = mixCol(SL.duskLo, SL.blueLo, blue);
  paint(rectPts(-300, -300, W + 600, H + 600), { wash: hi, ink: null });
  paint(rectPts(-300, 500, W + 600, 900), { fill: mid, fillOp: 200, bleed: .25, tex: .4, ink: null });
  paint(rectPts(-300, 950, W + 600, 700), { fill: lo, fillOp: 230, bleed: .25, tex: .4, ink: null });
  if (blue < .5) glow(540, 1250, 700, '#FFB070', .4 * (1 - blue));
  else for (let i = 0; i < 14; i++) { const x = hash(i * 3.1) * W, y = 120 + hash(i * 7.7) * 700, tw = .6 + .4 * Math.sin(T * 3 + i); paint(starPts(x, y, 6 * tw, .4, 4), { wash: '#FFF4D0', ink: null }); }
}
function bunting(x0, y0, x1, y1, sag, n, key, wob = 0) {
  boilSeed('bunt ' + key);
  const pt = k => [lerp(x0, x1, k), lerp(y0, y1, k) + Math.sin(k * Math.PI) * sag + Math.sin(T * 2 + k * 6) * wob];
  const line = []; for (let i = 0; i <= 12; i++) line.push(pt(i / 12));
  inkLine(line, 1, SL.ink, 'inkfine', .5);
  const cols = [SL.saffron, SL.white, SL.green];
  for (let i = 0; i < n; i++) {
    const k = (i + .5) / n, [px, py] = pt(k), w = Math.abs(x1 - x0) / n * .42, sw2 = Math.sin(T * 3 + i) * 4;
    paint([[px - w, py], [px + w, py], [px + sw2, py + w * 1.7]], { wash: cols[i % 3], ink: SL.ink, sw: .6 });
  }
}
function marigoldGarland(x0, y0, x1, y1, sag, key, r = 13) {
  boilSeed('mg ' + key);
  const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / (r * 1.5));
  for (let i = 0; i <= n; i++) { const k = i / n, px = lerp(x0, x1, k), py = lerp(y0, y1, k) + Math.sin(k * Math.PI) * sag; paint(ellPts(px, py, r, r * .9, 10, 1), { wash: i % 2 ? SL.marigold : SL.marigoldDk, ink: null }); }
}
function stageSet(t, key = 'st', blue = 0) {
  rallySky(key + 'sky', blue);
  boilSeed(key + 'back');   // the stage backdrop: a deep blue cloth with a gold fringe
  paint(rectPts(40, 640, 1000, 980), { wash: mixCol(SL.back, '#1A2040', blue), fill: SL.backDk, fillOp: 80, tex: .5, ink: SL.ink, sw: 1.2 });
  inkLine([[40, 660], [1040, 660]], 6, SL.gold, 'ink', 0);
  for (let i = 0; i < 26; i++) inkLine([[60 + i * 38, 664], [60 + i * 38 + 2, 690]], 2, SL.goldDk, 'inkfine', 0);
  marigoldGarland(40, 700, 540, 700, 90, key + 'g1'); marigoldGarland(540, 700, 1040, 700, 90, key + 'g2');
  bunting(-40, 470, 1120, 520, 70, 16, key + 'b1', 3); bunting(-40, 560, 1120, 600, 50, 14, key + 'b2', 3);
  for (const s of [-1, 1]) {   // loudspeakers on poles
    boilSeed(key + 'spk' + s);
    const px = 540 + s * 470;
    paint(rectPts(px - 7, 760, 14, 900), { wash: '#6A6A78', ink: SL.ink, sw: .8 });
    paint([[px, 800], [px + s * 120, 740], [px + s * 120, 900], [px, 830]], { wash: '#D8D8E0', fill: '#9A9AA8', fillOp: 70, ink: SL.ink, sw: 1 });
    paint(ellPts(px + s * 120, 820, 18, 80, 14), { wash: '#4A4A58', ink: SL.ink, sw: 1 });
  }
  boilSeed(key + 'floor');   // the stage floor
  paint(rectPts(-300, 1620, W + 600, 900), { wash: SL.stage, fill: SL.stageDk, fillOp: 60, tex: .5, ink: null });
  for (let i = 0; i < 6; i++) inkLine([[-300, 1660 + i * 50], [W + 300, 1660 + i * 50]], .8, SL.stageDk, 'inkfine', 0);
}
// the podium: its top centred at (x, y), s wide; the mic on a gooseneck; returns the mic head [x, y]
function podium(x, y, s, key = 'pod', micTilt = 0) {
  boilSeed(key);
  paint([[x - s * .5, y], [x + s * .5, y], [x + s * .44, y + s * 1.1], [x - s * .44, y + s * 1.1]], { wash: SL.white, fill: '#D8CFBE', fillOp: 70, tex: .4, ink: SL.ink, sw: 1.2 });
  paint(rrPts(x - s * .58, y - s * .06, s * 1.16, s * .12, s * .04), { wash: SL.stage, fill: SL.stageDk, fillOp: 60, ink: SL.ink, sw: 1.1 });
  marigoldGarland(x - s * .46, y + s * .14, x + s * .46, y + s * .14, s * .22, key + 'g', s * .045);
  for (const s2 of [-1, 1]) marigoldGarland(x + s2 * s * .46, y + s * .14, x + s2 * s * .44, y + s * .8, 0, key + 'gs' + s2, s * .045);
  const base = [x + s * .2, y - s * .06], head = [x + s * .17 + Math.sin(micTilt) * s * .2, y - s * .5];
  inkLine([base, [x + s * .26, y - s * .3], head], 2.2, '#3A3A44', 'ink', .6);
  push(); translate(...head); rotate(-.35 + micTilt);
  paint(rrPts(-s * .045, -s * .1, s * .09, s * .16, s * .04), { wash: '#4A4A54', fill: '#2A2A32', fillOp: 60, ink: SL.ink, sw: .9 });
  paint(ellPts(0, -s * .1, s * .06, s * .06, 12), { wash: '#9A9AA8', ink: SL.ink, sw: .8 });
  pop();
  return [head[0], head[1] - s * .1];
}
// one person in the crowd: (x, y) the base of the shoulders, s the head radius; o: skin, hair, shirt, mood ('cheer' |
// 'flat' | 'frown' | 'boo' | 'side' | 'shock'), back (from behind), flag (raised 0..1), cap, dupatta, bald, look
const CROWD_SKIN = ['#C68A60', '#E2B08A', '#8C5A3C', '#D49A6E', '#A8704A', '#F0C29E'];
const CROWD_SHIRT = ['#3E7AB8', '#D8B03A', '#7A3E8A', '#4E9A6E', '#C85A3A', '#E8E0D0', '#5A5A6E', '#D2608A'];
function crowdPerson(x, y, s, o = {}, key = 'cp') {
  boilSeed('crowd ' + key);
  const sk = o.skin || '#C68A60', hair = o.hair || '#2A2020', INK = SL.ink, sw = clamp(s / 30, .5, 1.3), bob = o.bob || 0;
  y += bob;
  if (o.flag != null && o.flag > 0) {   // a little tricolour flag on a stick
    const fx = x + s * 1.3, fy = y - s * (1.2 + 2.2 * o.flag), wv = Math.sin(T * 6 + x) * s * .08;
    inkLine([[x + s * 1.1, y - s * .2], [fx, fy]], sw * 1.3, '#8A6A3A', 'ink', 0);
    for (const [i, c] of [[0, SL.saffron], [1, SL.white], [2, SL.green]]) paint([[fx, fy + i * s * .3], [fx + s * 1.2, fy + i * s * .3 + wv], [fx + s * 1.2, fy + (i + 1) * s * .3 + wv], [fx, fy + (i + 1) * s * .3]], { wash: c, ink: null });
    inkLine([[fx, fy], [fx + s * 1.2, fy + wv], [fx + s * 1.2, fy + s * .9 + wv], [fx, fy + s * .9]], sw * .6, INK, 'inkfine', 0);
  }
  paint(ellPts(x, y + s * .9, s * 1.55, s * 1.2, 18), { wash: o.shirt || '#3E7AB8', ink: INK, sw });   // shoulders
  if (o.dupatta) paint(ribbon([[x - s * 1.2, y + s * .2], [x, y - s * .1], [x + s * 1.1, y + s * .5]], s * .45, s * .4), { wash: o.dupatta, ink: INK, sw: sw * .7 });
  paint(ellPts(x, y - s * .55, s, s * 1.05, 18, s * .03), { wash: sk, ink: INK, sw });   // head
  if (o.back) { paint(ellPts(x, y - s * .7, s * 1.02, s * .95, 18), { wash: hair, ink: INK, sw }); if (o.cap) paint(ellPts(x, y - s * 1.3, s * .9, s * .45, 14), { wash: o.cap, ink: INK, sw }); return; }
  if (!o.bald) paint([[x - s * 1.0, y - s * .55], [x - s * .9, y - s * 1.25], [x, y - s * 1.65], [x + s * .9, y - s * 1.25], [x + s * 1.0, y - s * .55], [x + s * .55, y - s * 1.05], [x - s * .5, y - s * 1.1]], { wash: hair, ink: INK, sw: sw * .8, curv: .4 });
  if (o.cap) paint([[x - s * .95, y - s * 1.05], [x - s * .7, y - s * 1.6], [x + s * .7, y - s * 1.6], [x + s * .95, y - s * 1.05]], { wash: o.cap, ink: INK, sw: sw * .8, curv: .3 });
  const m = o.mood || 'cheer', lx = (o.look || 0) * s * .15;
  for (const e of [-1, 1]) {
    const ex = x + e * s * .38 + lx, ey = y - s * .6;
    if (m === 'cheer') inkLine([[ex - s * .16, ey + s * .05], [ex, ey - s * .1], [ex + s * .16, ey + s * .05]], sw * 1.1, INK, 'ink', .5);
    else if (m === 'side') { paint(ellPts(ex, ey, s * .2, s * .14, 10), { wash: '#FFF8EC', ink: INK, sw: sw * .5 }); paint(ellPts(ex + s * .1 * (o.look || 1), ey, s * .08, s * .1, 8), { wash: INK, ink: null }); inkLine([[ex - s * .22, ey - s * .1], [ex + s * .22, ey - s * .1]], sw * .9, INK, 'ink', 0); }
    else if (m === 'shock') { paint(ellPts(ex, ey, s * .2, s * .22, 10), { wash: '#FFF8EC', ink: INK, sw: sw * .5 }); paint(ellPts(ex, ey, s * .07, s * .08, 8), { wash: INK, ink: null }); }
    else { paint(ellPts(ex, ey, s * .08, s * .11, 8), { wash: INK, ink: null }); if (m === 'frown' || m === 'boo') inkLine([[ex - e * s * .2, ey - s * .28], [ex + e * s * .12, ey - s * .18]], sw * 1.1, INK, 'ink', 0); }
  }
  const my = y - s * .15;
  if (m === 'cheer') paint(ellPts(x + lx, my, s * .3, s * .22 + s * .1 * Math.abs(Math.sin(T * 9 + x)), 12), { wash: '#5A1E2A', ink: INK, sw: sw * .6 });
  else if (m === 'boo') paint(ellPts(x + lx, my + s * .05, s * .18, s * .2, 10), { wash: '#5A1E2A', ink: INK, sw: sw * .6 });
  else if (m === 'shock') paint(ellPts(x + lx, my + s * .05, s * .12, s * .16, 10), { wash: '#5A1E2A', ink: INK, sw: sw * .6 });
  else if (m === 'frown') inkLine([[x - s * .25 + lx, my + s * .08], [x + lx, my - s * .05], [x + s * .25 + lx, my + s * .08]], sw, INK, 'ink', .5);
  else inkLine([[x - s * .25 + lx, my], [x + s * .25 + lx, my]], sw, INK, 'ink', 0);
}
// a red plastic chair (side-ish view), (x, y) the floor under its front legs; rot tips it over
function chair(x, y, s, key, rot = 0) {
  boilSeed('chair ' + key);
  push(); translate(x, y); rotate(rot);
  const INK = SL.ink, sw = clamp(s / 60, .5, 1.2);
  for (const lx of [-.45, .45]) paint(rectPts(lx * s - s * .05, -s * .55, s * .1, s * .55), { wash: SL.chairDk, ink: INK, sw });
  paint(rrPts(-s * .6, -s * .68, s * 1.2, s * .16, s * .06), { wash: SL.chair, ink: INK, sw });
  paint(rrPts(-s * .5, -s * 1.4, s * 1.0, s * .66, s * .14), { wash: SL.chair, fill: SL.chairDk, fillOp: 50, ink: INK, sw });
  for (const k of [-.2, 0, .2]) inkLine([[k * s, -s * 1.3], [k * s, -s * .85]], sw * .7, SL.chairDk, 'inkfine', 0);
  pop();
}
function tomato(x, y, r, key, splat = 0) {
  boilSeed('tom ' + key);
  if (splat > 0) {   // burst on top of something: a squashed cap, pulp flung up and out (never down over a face)
    for (let i = 0; i < 7; i++) { const a = Math.PI * (1.05 + .9 * i / 6) + (hash(i) - .5) * .2, d = r * (1 + 1.2 * splat * (.6 + hash(i * 3) * .6)); paint(ellPts(x + Math.cos(a) * d, y + Math.sin(a) * d * .8, r * .26, r * .22, 8), { wash: SL.tomato, ink: null }); }
    paint(ellPts(x, y, r * (1.25 + .35 * splat), r * (.75 - .1 * splat), 16, r * .08), { wash: SL.tomato, fill: SL.tomatoDk, fillOp: 60, ink: SL.ink, sw: .8 });
    for (let i = 0; i < 4; i++) paint(ellPts(x + (i - 1.5) * r * .4, y - r * .1 + (i % 2) * r * .2, r * .09, r * .06, 6), { wash: '#FFE6A0', ink: null });   // seeds
    paint(starPts(x + r * .5, y - r * .5, r * .35, .35, 5), { wash: SL.leaf, ink: SL.ink, sw: .5 });
    return;
  }
  paint(ellPts(x, y, r, r * .88, 16), { wash: SL.tomato, fill: SL.tomatoDk, fillOp: 50, ink: SL.ink, sw: .9 });
  paint(ellPts(x - r * .35, y - r * .3, r * .25, r * .15, 8), { wash: '#FF9A84', ink: null });
  paint(starPts(x, y - r * .8, r * .4, .35, 5), { wash: SL.leaf, ink: SL.ink, sw: .5 });
}

// ---------------------------------------------------------------- the flashback
function flame(x, y, h, w, seed, col = SL.fire, colIn = SL.fireIn) {
  const fl = Math.sin(T * 13 + seed * 7) * .12, lean = Math.sin(T * 7 + seed * 3) * w * .3;
  paint([[x - w, y], [x - w * .7, y - h * .45], [x + lean, y - h * (1 + fl)], [x + w * .7, y - h * .5], [x + w, y], [x, y + w * .3]], { wash: col, ink: null, curv: .6 });
  paint([[x - w * .5, y], [x - w * .3, y - h * .35], [x + lean * .6, y - h * .65 * (1 + fl)], [x + w * .35, y - h * .35], [x + w * .5, y]], { wash: colIn, ink: null, curv: .6 });
}
// a ring of fire on the ground round (cx, cy): half 'back' (the far flames, drawn before the giant) or 'front'
function fireRing(cx, cy, rx, ry, h, key, half = 'back', k = 1) {
  boilSeed('fire ' + key + half);
  if (half === 'back') glow(cx, cy - h, rx * 1.4, SL.fireOut, .45 * k);
  const n = 11;
  for (let i = 0; i < n; i++) {
    const a = Math.PI + i / (n - 1) * Math.PI * (half === 'back' ? 1 : -1), px = cx + Math.cos(a) * rx, py = cy + Math.sin(a) * ry;
    flame(px, py, h * k * (half === 'back' ? 1 : .6) * (.75 + .35 * hash(i * 2.3)), h * .4 * k, i + (half === 'back' ? 0 : 20));
  }
}
function forestDusk(key = 'fd', gy = 1600) {
  boilSeed(key);
  paint(rectPts(-300, -300, W + 600, H + 600), { wash: SL.forestHi, ink: null });
  paint(rectPts(-300, 800, W + 600, 900), { fill: SL.forestLo, fillOp: 210, bleed: .3, tex: .4, ink: null });
  glow(540, 1150, 600, '#FFB060', .35);
  boilSeed(key + 'trees');
  for (let i = 0; i < 9; i++) {
    const x = -60 + i * 150 + hash(i) * 60, h = 700 + hash(i * 3) * 500, y = gy;
    paint([[x - 18, y], [x - 10, y - h], [x + 10, y - h], [x + 18, y]], { wash: SL.tree, ink: null });
    for (let j = 0; j < 4; j++) paint(ellPts(x + (hash(i * 7 + j) - .5) * 120, y - h + j * 90, 110 - j * 10, 80, 14, 4), { wash: mixCol(SL.tree, SL.forestHi, .3), ink: null });
  }
  boilSeed(key + 'ground');
  paint(rectPts(-300, gy, W + 600, 900), { wash: '#3A2A26', fill: '#22181A', fillOp: 70, tex: .5, ink: null });
}
function swarga(key = 'sw') {
  boilSeed(key);
  paint(rectPts(-300, -300, W + 600, H + 600), { wash: SL.swHi, ink: null });
  paint(rectPts(-300, 900, W + 600, 1200), { fill: SL.swLo, fillOp: 220, bleed: .3, tex: .4, ink: null });
  glow(540, 1000, 700, '#FFE8B0', .5);
  for (const [x, y, s, i] of [[120, 700, 160, 1], [940, 620, 190, 2], [200, 1520, 260, 3], [880, 1600, 280, 4], [540, 1700, 320, 5]]) cloudPuff(x + Math.sin(T * .4 + i) * 12, y, s, key + i, 255, SL.cloud, SL.cloudDk);
}
// a gold thought bubble with a little throne in it, at (x, y), size s, pop k
function thoughtThrone(x, y, s, k, tail, key = 'tt') {
  if (k <= 0) return;
  boilSeed(key);
  for (let i = 0; i < 3; i++) { const q = (i + 1) / 4; paint(ellPts(lerp(tail[0], x, q), lerp(tail[1], y + s * .6, q), s * .06 * (i + 1) * k, s * .06 * (i + 1) * k, 10), { wash: SL.cream, ink: SL.ink, sw: .8 }); }
  push(); translate(x, y); scale(backOut(clamp(k)));
  paint(ellPts(0, 0, s * .62, s * .5, 26, s * .02), { wash: SL.cream, ink: SL.ink, sw: 1.2 });
  pop();
  if (k > .5) { glow(x, y + s * .05, s * .5, '#FFE080', .5); throne(x, y + s * .22, s * .44, key + 'th'); }
}
function goldBed(x, y, s, key = 'bed', k = 1) {   // a gold cot with a silk mattress and a pillow: (x, y) the floor centre, s long
  boilSeed(key);
  push(); translate(x, y); scale(1, k);
  for (const lx of [-.46, .46]) paint(rectPts(lx * s - s * .03, -s * .2, s * .06, s * .2), { wash: SL.bedGold, fill: SL.bedDk, fillOp: 60, ink: SL.ink, sw: 1 });
  paint(rrPts(-s * .52, -s * .26, s * 1.04, s * .1, s * .03), { wash: SL.bedGold, fill: SL.bedDk, fillOp: 60, ink: SL.ink, sw: 1.1 });
  paint(rrPts(-s * .5, -s * .36, s * 1.0, s * .12, s * .05), { wash: SL.silk, fill: SL.silkDk, fillOp: 50, ink: SL.ink, sw: 1 });
  paint(ellPts(-s * .38, -s * .4, s * .14, s * .07, 16), { wash: SL.pillow, ink: SL.ink, sw: .9 });
  paint([[-s * .56, -s * .2], [-s * .56, -s * .55], [-s * .5, -s * .62], [-s * .44, -s * .55], [-s * .44, -s * .26]], { wash: SL.bedGold, fill: SL.bedDk, fillOp: 60, ink: SL.ink, sw: 1, curv: .3 });   // the headboard post
  pop();
}
// the brown edge of an old memory (screen space; call after camEnd)
function flashEdge(k = 1, key = 'fe') {
  if (k <= 0) return;
  boilSeed(key);
  for (const [d, op] of [[0, 170], [34, 90]]) for (const [x, y, w, h] of [[-60, -60 + d, W + 120, 100], [-60, H - 40 - d, W + 120, 100], [-60 + d, -60, 100, H + 120], [W - 40 - d, -60, 100, H + 120]]) paint(rectPts(x, y, w, h, 6), { wash: '#3A2418', washOp: op * k, ink: null });
}
// the mist that swirls up where the ghost appears
function mistSwirl(x, y, s, age, key = 'ms') {
  if (age < 0 || age > 2.4) return;
  boilSeed(key);
  const k = clamp(age / 2.4), a = Math.sin(Math.PI * k);
  for (let i = 0; i < 10; i++) {
    const ang = i / 10 * TAU + age * 2.5, r = s * (.3 + .7 * k) * (.6 + .4 * hash(i)), px = x + Math.cos(ang) * r, py = y + Math.sin(ang) * r * .45 - k * s * .6;
    paint(ellPts(px, py, s * .2, s * .1, 12), { wash: i % 2 ? '#DDEEF6' : '#B8D8E8', washOp: 110 * a, ink: null });
  }
  glow(x, y - s * .3, s * 1.4, '#9CD0FF', .5 * a);
}
// Saraswati's gold note: a glowing quaver (x, y), size s
function goldNote(x, y, s, key = 'gn', rot = 0) {
  boilSeed(key);
  glow(x, y, s * 2.4, '#FFE27A', .7);
  push(); translate(x, y); rotate(rot);
  paint(ellPts(0, 0, s * .55, s * .42, 14, 0, -.4), { wash: SL.gold, ink: SL.ink, sw: 1 });
  paint([[s * .45, 0], [s * .45, -s * 1.7], [s * 1.2, -s * 1.25], [s * 1.1, -s * 1.05], [s * .62, -s * 1.3], [s * .62, 0]], { wash: SL.gold, ink: SL.ink, sw: 1 });
  pop();
}
// A WORD whose letters can hop: draws txt centred at (x, y) (screen), each letter at its own measured place; perm[i] =
// the index of the slot letter i ends in, k 0..1 the hop (letters on arcs, up for one, down for the other)
const _measure = (() => { let c; return (txt, size) => { c = c || document.createElement('canvas').getContext('2d'); c.font = `${size}px ${LETTER_FONT}`; return c.measureText(txt).width; }; })();
function hopWord(txt, x, y, size, col, k, perm, o = {}) {
  const chs = [...txt], ws = chs.map(ch => _measure(ch, size) * 1.04), tot = ws.reduce((a, b) => a + b, 0);
  const place = order => { const c = []; let cx = x - tot / 2; for (const i of order) { c[i] = cx + ws[i] / 2; cx += ws[i]; } return c; };
  const ident = chs.map((_, i) => i), p = perm || ident, fin = ident.slice().sort((a, b) => p[a] - p[b]);
  const c0 = place(ident), c1 = place(fin), sz = o.scale ?? 1;
  chs.forEach((ch, i) => {
    const e = ease(clamp(k)), mv = p[i] !== i, hop = mv ? Math.sin(Math.PI * clamp(k)) * size * .9 * (p[i] > i ? -1 : 1) : 0;
    const sh = mv && o.shake ? Math.sin(T * 50 + i * 2) * size * .06 : 0;
    const px = lerp(c0[i], c1[i], e) + sh, py = y + hop - (mv && o.shake ? Math.abs(sh) : 0);
    letter(ch, x + (px - x) * sz, py, size * sz, (o.colOf && o.colOf(i, k)) || col, { screen: true, stroke: SL.ink, sw: .2, ink: false, rot: o.rot ?? -.02, pop: o.pop, alpha: o.alpha });
  });
}

// ---------------------------------------------------------------- the series mark
// "LESSONS FROM LEGEND" (owner, 29 Nov 2026: the series' name) in an orange pill with the episode's legend under it
// (screen space; call after camEnd). x, y: the pill's centre; a: alpha (fade it out after the opening).
function lflTag(sub, a = 1, x = 300, y = 1418, k = 1) {
  if (a <= 0) return;
  boilSeed('lfl tag');
  push(); translate(x, y); scale(k);
  paint(rrPts(-232, -30, 464, 60, 30), { wash: HSK.orange, washOp: 255 * a, ink: a < 1 ? null : HSK.ink, sw: 1.2 });
  pop();
  letter('LESSONS FROM LEGEND', x, y + 2 * k, 31 * k, HSK.cream, { screen: true, font: `700 ${Math.round(31 * k)}px Poppins`, ink: false, rot: 0, alpha: a, maxW: 430 * k });
  letter(sub, x, y + 62 * k, 50 * k, SL.gold, { screen: true, stroke: SL.ink, sw: .2, ink: false, rot: -.02, alpha: a });
}
