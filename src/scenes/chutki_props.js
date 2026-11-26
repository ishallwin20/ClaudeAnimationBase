// chutki_props.js: sets and props for ad 117, "Everyone got a job serving RAM. HANUMAN got… NOTHING." (Painted, the
// chutki-seva legend). Load after ramayan_sets.js (P1, court, chamber, throne, tears) and hanuman_series.js (HSK, poof,
// sparkleBurst, diya). Pure functions of their arguments (and T for boil).
//   CK                                   the palette (and the four siblings' dot colours)
//   ckList(x, y, w, o)                   the seva list: a paper scroll hanging from a rod at (x, y), rows of icons, each
//                                        with its taker's coloured dot; o.n rows shown, o.pop[i] each row's pop age,
//                                        o.len unrolled length, o.off scroll offset (rows), o.mine 0..1 Hanuman's row,
//                                        o.gap 0..1 the empty dashed row, o.curl the paper curl at the bottom
//   ckIcon(kind, x, y, s, key)           kalash · thali · mala · chamar · paduka · chhatra · aarti · bed · snap
//   ckSnap(x, y, s, age, key)            the snap: a spark burst that pops and fades in ~.4 s
//   ckSnapHand(u, sw, k)                 an arm hook: the hand pinched to snap (thumb and finger), k 0..1 the click
//   ckChamar(u, sw, a)                   an arm hook: a white yak-tail fan on a gold handle
//   ckCorridor(t, key, dawn)             the palace corridor outside Ram's chamber at night (dawn 0..1 warms it)
//   ckDoor(x, y, w, h, o)                the carved chamber door; o.open 0..1, o.crack (light at the seam), o.key
//   ckBed(x, y, w, part, key)            Ram's bed: 'back' (the headboard, pillows) / 'front' (the blanket over his lap)
//   ckChip(txt, x, y, age, o)            a comment chip (a white pill with a word), pops in at age 0
//   ckButterfly(x, y, s, flap, key)      a little butterfly
const CK = {
  ink: '#2B2233', cream: '#FFF5E2', gold: '#F5C542', goldDk: '#C8922A',
  paper: '#FBF0D6', paperDk: '#E2CFA6', rod: '#B8862E', rodDk: '#7A5418',
  sita: '#E0457E', lakshman: '#F08A2A', bharat: '#7E5AC8', shatru: '#3E9E6A', hanu: '#F5C542',
  night: '#24204A', nightDk: '#16132E', nightLt: '#3E3A78', moon: '#FFF4D2', stone: '#5A5488', stoneDk: '#3E3A66',
  wood: '#8A4E26', woodDk: '#5A2E12', woodLt: '#B8743A', lampLt: '#FFC870',
  dawnHi: '#F6B48A', dawnLo: '#FFE2BA', dawnStone: '#D8A688', dawnStoneDk: '#B07E66',
  white: '#FFFDF6', silk: '#F6E8D2', blanket: '#C8324A', blanketDk: '#962338', pillow: '#F2E2C2',
};
// who took each seva (row order): bath, food, garland, fan, sandals, umbrella, aarti, bed
const CK_ROWS = [['kalash', 'bharat'], ['thali', 'sita'], ['mala', 'shatru'], ['chamar', 'lakshman'], ['paduka', 'bharat'], ['chhatra', 'lakshman'], ['aarti', 'sita'], ['bed', 'shatru']];

// ---------- icons ----------
function ckIcon(kind, x, y, s, key = 'ic') {
  boilSeed(key);
  const I = CK.ink, sw = Math.max(.5, s / 70);
  if (kind === 'kalash') {   // a brass water pot with mango leaves
    paint(ellPts(x, y + s * .12, s * .38, s * .32, 18), { wash: '#E2A43A', fill: '#B8782A', fillOp: 60, tex: .4, ink: I, sw });
    paint(rectPts(x - s * .16, y - s * .32, s * .32, s * .16), { wash: '#E2A43A', ink: I, sw });
    for (const a of [-.9, -.3, .3, .9]) paint([[x, y - s * .3], [x + Math.sin(a) * s * .32, y - s * .3 - Math.cos(a) * s * .3], [x + Math.sin(a) * s * .12, y - s * .32]], { wash: '#5E9A5A', ink: I, sw: sw * .7, curv: .5 });
  } else if (kind === 'thali') {   // a plate with three bowls and a heap of rice
    paint(ellPts(x, y + s * .08, s * .46, s * .24, 22), { wash: '#E8C46A', fill: '#B8903A', fillOp: 50, ink: I, sw });
    for (const [dx, c] of [[-.22, '#F2A23A'], [0, '#D9542A'], [.22, '#8EB062']]) paint(ellPts(x + dx * s, y + s * .02, s * .1, s * .07, 10), { wash: c, ink: I, sw: sw * .7 });
    paint(ellPts(x, y + s * .16, s * .16, s * .07, 12), { wash: '#FFF8EC', ink: I, sw: sw * .6 });
  } else if (kind === 'mala') {   // a marigold garland
    for (let i = 0; i < 9; i++) { const a = Math.PI * (.1 + .8 * i / 8); paint(ellPts(x - Math.cos(a) * s * .34, y - s * .22 + Math.sin(a) * s * .5, s * .085, s * .085, 8), { wash: i % 2 ? '#F2A23A' : '#F5C542', ink: I, sw: sw * .5 }); }
  } else if (kind === 'chamar') {   // a white yak-tail fan
    paint(ribbon([[x - s * .3, y + s * .35], [x - s * .05, y + s * .05]], s * .08, s * .08), { wash: '#E2A43A', ink: I, sw: sw * .7 });
    paint([[x - s * .08, y + s * .08], [x - s * .05, y - s * .22], [x + s * .12, y - s * .4], [x + s * .3, y - s * .3], [x + s * .2, y - s * .05], [x, y + s * .1]], { wash: CK.white, ink: I, sw, curv: .6 });
  } else if (kind === 'paduka') {   // a pair of wooden sandals with toe knobs
    for (const dx of [-.15, .15]) { paint(ellPts(x + dx * s, y + s * .02, s * .12, s * .34, 14), { wash: '#B8743A', fill: '#8A4E26', fillOp: 50, ink: I, sw }); paint(ellPts(x + dx * s, y - s * .16, s * .05, s * .05, 8), { wash: '#F2C230', ink: I, sw: sw * .5 }); }
  } else if (kind === 'chhatra') {   // a royal umbrella
    paint([[x - s * .42, y - s * .02], [x - s * .3, y - s * .28], [x, y - s * .4], [x + s * .3, y - s * .28], [x + s * .42, y - s * .02]], { wash: '#C8323A', fill: '#962338', fillOp: 40, ink: I, sw, curv: .5 });
    inkLine([[x - s * .42, y], [x + s * .42, y]], sw, '#F2C230', 'ink', 0);
    paint(ribbon([[x, y - s * .02], [x, y + s * .4]], s * .05, s * .05), { wash: '#E2A43A', ink: I, sw: sw * .6 });
  } else if (kind === 'aarti') {   // a lamp on a plate
    paint(ellPts(x, y + s * .2, s * .4, s * .13, 16), { wash: '#E8C46A', ink: I, sw });
    paint([[x - s * .2, y + s * .1], [x + s * .2, y + s * .1], [x + s * .08, y + s * .2], [x - s * .08, y + s * .2]], { wash: '#C8782A', ink: I, sw: sw * .7 });
    paint([[x, y - s * .34], [x + s * .09, y - s * .1], [x, y + s * .06], [x - s * .09, y - s * .1]], { wash: '#FFB43A', ink: I, sw: sw * .6, curv: .6 });
  } else if (kind === 'bed') {   // a pillow on a little cot
    paint(rrPts(x - s * .44, y - s * .02, s * .88, s * .2, s * .05), { wash: '#C8324A', ink: I, sw });
    paint(rrPts(x - s * .4, y - s * .2, s * .34, s * .18, s * .08), { wash: CK.pillow, ink: I, sw });
    for (const dx of [-.38, .38]) paint(rectPts(x + dx * s - s * .03, y + s * .18, s * .06, s * .18), { wash: '#8A4E26', ink: I, sw: sw * .6 });
  } else if (kind === 'snap') {   // a hand snapping, with a spark
    paint(ellPts(x - s * .05, y + s * .08, s * .24, s * .22, 14), { wash: '#E8A84A', fill: '#B8782A', fillOp: 40, ink: I, sw });
    paint(ribbon([[x - s * .12, y - s * .06], [x - s * .02, y - s * .3], [x + s * .08, y - s * .34]], s * .09, s * .07), { wash: '#E8A84A', ink: I, sw: sw * .8 });
    paint(ribbon([[x + s * .14, y + s * .02], [x + s * .2, y - s * .16], [x + s * .1, y - s * .3]], s * .09, s * .07), { wash: '#E8A84A', ink: I, sw: sw * .8 });
    for (let i = 0; i < 5; i++) { const a = -1.9 + i * .45; inkLine([[x + s * .2 + Math.cos(a) * s * .2, y - s * .42 + Math.sin(a) * s * .2], [x + s * .2 + Math.cos(a) * s * .36, y - s * .42 + Math.sin(a) * s * .36]], sw * 1.4, CK.goldDk, 'ink', 0); }
  }
}

// ---------- the list ----------
function ckList(x, y, w, o = {}) {
  const key = o.key || 'list', n = o.n ?? 8, rh = w * .34, len = o.len ?? (rh * (n + (o.gap || o.mine ? 1 : 0)) + w * .35), off = (o.off || 0) * rh;
  const curl = o.curl ?? 1, x0 = x - w / 2, top = y + w * .06;
  boilSeed(key + 'paper');
  paint([[x0, top], [x0 + w, top], [x0 + w + w * .02, top + len], [x0 - w * .02, top + len]], { wash: CK.paper, fill: CK.paperDk, fillOp: 50, tex: .5, bleed: .05, ink: CK.ink, sw: 1.1 });
  if (curl) paint(ellPts(x, top + len + w * .05, w * .53, w * .09, 20), { wash: CK.paperDk, fill: '#C8B080', fillOp: 60, ink: CK.ink, sw: 1 });
  if (o.spill) {   // the rest of the list spills over the floor toward us and ends in a roll
    const by = top + len, sp = w * .75 * o.spill;
    paint([[x0, by], [x0 + w, by], [x0 + w + w * .5, by + sp], [x0 - w * .3, by + sp]], { wash: CK.paper, fill: CK.paperDk, fillOp: 60, tex: .5, ink: CK.ink, sw: 1.1 });
    for (let i = 0; i < 3; i++) inkLine([[lerp(x0 + w * .15, x0 - w * .1, (i + 1) / 4), by + sp * (i + 1) / 4], [lerp(x0 + w * .85, x0 + w * 1.3, (i + 1) / 4), by + sp * (i + 1) / 4]], 1, '#C8B080', 'inkfine', 0);
    paint(ellPts(x + w * .1, by + sp + w * .06, w * .82, w * .13, 22), { wash: CK.paperDk, fill: '#C8B080', fillOp: 60, ink: CK.ink, sw: 1.1 });
    paint(ellPts(x0 + w * 1.5 - w * .05, by + sp + w * .06, w * .08, w * .11, 12), { wash: '#C8B080', ink: CK.ink, sw: .9 });
  }
  // rows, clipped to the paper by skipping ones outside it
  const rows = CK_ROWS.slice(0, n).map(([ic, who]) => [ic, CK[who]]);
  if (o.mine) rows.push(['snap', CK.hanu, 'mine']); else if (o.gap) rows.push([null, null, 'gap']);
  rows.forEach(([ic, col, tag], i) => {
    const ry = top + w * .22 + i * rh - off;
    if (ry < top + rh * .2 || ry > top + len - rh * .25) return;
    const age = o.pop ? o.pop[i] ?? 9 : 9; if (age < 0) return;
    const k = backOut(clamp(age * 4)), ix = x0 + w * .2;
    if (tag === 'gap') {   // the empty dashed row
      boilSeed(key + 'gap');
      const a = clamp(o.gap);
      for (let d = 0; d < 7; d++) inkLine([[x0 + w * (.08 + d * .12), ry], [x0 + w * (.13 + d * .12), ry]], 1.6, mixCol(CK.paper, CK.ink, .55 * a), 'ink', 0);
      return;
    }
    push(); translate(ix, ry); scale(k); translate(-ix, -ry);
    if (tag === 'mine') { const m = clamp(o.mine); glow(x, ry, w * .7, '#FFE08A', .45 * m); boilSeed(key + 'mine'); paint(rrPts(x0 + w * .04, ry - rh * .42, w * .92, rh * .84, rh * .2), { wash: '#FFE9A8', washOp: 255 * m, ink: null }); }
    ckIcon(ic, ix, ry, rh * .78, key + 'ic' + i);
    boilSeed(key + 'scr' + i);   // a scribble of handwriting (no letters)
    const sx = x0 + w * .38, ex = x0 + w * .72;
    inkLine(Array.from({ length: 9 }, (_, j) => [lerp(sx, ex, j / 8), ry + Math.sin(j * 2.3 + i) * rh * .07]), 1.3, '#6A5A70', 'inkfine', .6);
    paint(ellPts(x0 + w * .86, ry, rh * .2, rh * .2, 14), { wash: col, ink: CK.ink, sw: 1 });
    pop();
  });
  boilSeed(key + 'rod');
  paint(rrPts(x0 - w * .1, y - w * .03, w * 1.2, w * .09, w * .045), { wash: CK.rod, fill: CK.rodDk, fillOp: 50, tex: .4, ink: CK.ink, sw: 1.1 });
  for (const s of [-1, 1]) paint(ellPts(x + s * w * .62, y + w * .015, w * .06, w * .06, 10), { wash: CK.rodDk, ink: CK.ink, sw: 1 });
}

// ---------- the snap ----------
function ckSnap(x, y, s, age, key = 'snap') {
  if (age < 0 || age > .5) return;
  const k = easeOut(clamp(age / .25)), a = 1 - clamp((age - .18) / .32);
  boilSeed(key);
  glow(x, y, s * 1.4, '#FFE7A0', .5 * a);
  for (let i = 0; i < 8; i++) {
    const ang = i / 8 * TAU + .3, r0 = s * (.25 + .35 * k), r1 = s * (.45 + .6 * k);
    inkLine([[x + Math.cos(ang) * r0, y + Math.sin(ang) * r0], [x + Math.cos(ang) * r1, y + Math.sin(ang) * r1]], 2.4 * a + .3, i % 2 ? CK.gold : CK.white, 'ink', 0);
  }
  paint(starPts(x, y, s * .32 * (1 + .4 * (1 - k)) * a + 1, .4, 4, .4), { wash: CK.white, washOp: 255 * a, ink: null });
}
// in an arm hook: the hand pinched to snap (a thumb up, a finger curled over it); k 0..1 flicks the finger down
function ckSnapHand(u, sw, k = 0, col = HNM.fur, dk = HNM.furDk, INK = HNM.ink) {
  paint(ribbon([[-.25 * u, -.35 * u], [-.1 * u, -.95 * u], [.15 * u, -1.15 * u]], .42 * u, .3 * u), { wash: col, fill: dk, fillOp: 30, ink: INK, sw: sw * .6 });
  const f = lerp(-1.0, .2, k);
  paint(ribbon([[.35 * u, -.3 * u], [.65 * u, -.85 * u + f * .2 * u], [.35 * u, (-1.05 + f * .9) * u]], .4 * u, .28 * u), { wash: col, fill: dk, fillOp: 30, ink: INK, sw: sw * .6 });
}
function ckChamar(u, sw, a = 0) {
  push(); rotate(a);
  paint(ribbon([[0, .4 * u], [0, -2.2 * u]], .32 * u, .3 * u), { wash: CK.gold, fill: CK.goldDk, fillOp: 50, ink: CK.ink, sw: sw * .6 });
  paint([[-.3 * u, -2.1 * u], [-.9 * u, -3.6 * u], [-.6 * u, -5.2 * u], [0, -5.9 * u], [.6 * u, -5.2 * u], [.9 * u, -3.6 * u], [.3 * u, -2.1 * u]], { wash: CK.white, fill: '#E6DCCA', fillOp: 60, tex: .4, ink: CK.ink, sw: sw * .7, curv: .6 });
  for (const dx of [-.35, 0, .35]) inkLine([[dx * u, -2.6 * u], [dx * 1.4 * u, -5 * u]], sw * .4, '#CFC2AE', 'inkfine', .4);
  pop();
}

// ---------- sets ----------
// the corridor outside Ram's chamber: a night-blue wall, an arched window with the moon, stone floor; dawn 0..1 warms it
function ckCorridor(t, key = 'cor', dawn = 0) {
  const D = (a, b) => mixCol(a, b, dawn);
  boilSeed(key + 'wall');
  paint(rectPts(-300, -300, W + 600, H + 600), { wash: D(CK.night, CK.dawnStone), ink: null });
  paint(ellPts(540, 1000, 800, 900, 26), { fill: D(CK.nightLt, '#F2C4A0'), fillOp: 140, bleed: .3, tex: .4, ink: null });
  boilSeed(key + 'win');   // the arched window, screen right
  const wx = 860, wy = 1020;
  paint([[wx - 130, wy + 260], [wx - 130, wy - 60], [wx - 90, wy - 190], [wx, wy - 250], [wx + 90, wy - 190], [wx + 130, wy - 60], [wx + 130, wy + 260]], { wash: D(CK.nightDk, CK.dawnHi), ink: CK.ink, sw: 1.2, curv: .3 });
  if (dawn < 1) { glow(wx + 10, wy - 40, 220, '#FFF0C0', .35 * (1 - dawn)); paint(ellPts(wx + 10, wy - 40, 58, 58, 20), { wash: CK.moon, washOp: 255 * (1 - dawn), ink: null }); }
  if (dawn > 0) { glow(wx, wy + 160, 300, '#FFD890', .5 * dawn); paint(ellPts(wx, wy + 200, 70, 50, 18), { wash: '#FFE6A0', washOp: 255 * dawn, ink: null }); }
  for (let i = 0; i < 6; i++) { if (dawn > .6) break; const sx = wx - 90 + hash(i * 3 + 1) * 180, sy = wy - 150 + hash(i * 7 + 2) * 330; paint(starPts(sx, sy, 6 + 3 * Math.sin(t * 3 + i), .4, 4), { wash: CK.moon, ink: null }); }
  inkLine([[wx, wy - 250], [wx, wy + 260]], 3, CK.ink, 'ink', 0);
  boilSeed(key + 'floor');
  paint(rectPts(-300, 1560, W + 600, 900), { wash: D(CK.stone, CK.dawnStone), fill: D(CK.stoneDk, CK.dawnStoneDk), fillOp: 60, tex: .5, ink: CK.ink, sw: 1 });
  for (let i = 0; i < 7; i++) inkLine([[540 + (i - 3) * 160, 1560], [540 + (i - 3) * 420, 2000]], .8, D(CK.stoneDk, CK.dawnStoneDk), 'inkfine', 0);
  inkLine([[-300, 1560], [1380, 1560]], 1.2, CK.ink, 'ink', 0);
}
// the chamber door: (x, y) the bottom centre, w × h; o.open 0..1 swings the right leaf in, o.crack 0..1 light at the seam
function ckDoor(x, y, w, h, o = {}) {
  const key = o.key || 'door', op = clamp(o.open || 0), dawn = o.dawn || 0;
  boilSeed(key + 'frame');
  paint([[x - w * .62, y], [x - w * .62, y - h * .82], [x - w * .4, y - h], [x + w * .4, y - h], [x + w * .62, y - h * .82], [x + w * .62, y]], { wash: '#C8922A', fill: '#8A5A1A', fillOp: 60, tex: .5, ink: CK.ink, sw: 1.4, curv: .2 });
  const ix0 = x - w * .5, ix1 = x + w * .5, iy = y - h * .9;
  paint([[ix0, y], [ix0, iy + h * .1], [x, iy], [ix1, iy + h * .1], [ix1, y]], { wash: '#FFE2A0', ink: null, curv: .2 });   // the lit room behind
  if (op > 0) glow(x + w * .25, y - h * .4, w * 1.2, '#FFC870', .5 * op);
  boilSeed(key + 'leaves');
  const leaf = (a, b, top, k) => {
    paint([[a, y], [a, top], [b, top + (b > a ? 1 : -1) * 0], [b, y]], { wash: CK.wood, fill: CK.woodDk, fillOp: 60, tex: .6, ink: CK.ink, sw: 1.2 });
    for (const f of [.28, .62]) paint(rrPts(Math.min(a, b) + Math.abs(b - a) * .15, lerp(top, y, f) - h * .12, Math.abs(b - a) * .7, h * .24, 6), { wash: CK.woodLt, fill: CK.wood, fillOp: 50, ink: CK.ink, sw: .8 });
    for (const f of [.2, .5, .8]) paint(ellPts(lerp(a, b, .5), lerp(top, y, f), 7, 7, 8), { wash: '#F2C230', ink: CK.ink, sw: .6 });
  };
  leaf(ix0, x - 2, iy + h * .06);
  leaf(x + 2, lerp(ix1, x + w * .12, op), iy + h * .06);
  paint(ellPts(x - 18, y - h * .45, 9, 9, 8), { wash: '#F2C230', ink: CK.ink, sw: .7 });
  if (o.crack && op < .05) { boilSeed(key + 'crack'); glow(x, y - h * .45, h * .5, '#FFD27A', .35 * o.crack); inkLine([[x, y - 4], [x, iy + h * .07]], 3 * o.crack, '#FFE6A0', 'ink', 0); }
}
// Ram's bed in the chamber: 'back' (headboard, pillows; under him), 'front' (the blanket over his lap)
function ckBed(x, y, w, part, key = 'bed') {
  boilSeed(key + part);
  if (part === 'back') {
    paint([[x - w * .5, y - w * .05], [x - w * .5, y - w * .55], [x - w * .3, y - w * .72], [x, y - w * .78], [x + w * .3, y - w * .72], [x + w * .5, y - w * .55], [x + w * .5, y - w * .05]], { wash: '#C8922A', fill: '#8A5A1A', fillOp: 60, tex: .5, ink: CK.ink, sw: 1.2, curv: .3 });
    paint(rrPts(x - w * .36, y - w * .5, w * .72, w * .3, w * .1), { wash: CK.pillow, fill: '#D8C29A', fillOp: 50, ink: CK.ink, sw: 1 });
    paint(rrPts(x - w * .56, y - w * .08, w * 1.12, w * .2, w * .04), { wash: CK.silk, ink: CK.ink, sw: 1 });
  } else {
    paint([[x - w * .58, y - w * .14], [x - w * .3, y - w * .2], [x, y - w * .16], [x + w * .3, y - w * .21], [x + w * .58, y - w * .14], [x + w * .6, y + w * .2], [x - w * .6, y + w * .2]], { wash: CK.blanket, fill: CK.blanketDk, fillOp: 50, tex: .5, ink: CK.ink, sw: 1.2, curv: .4 });
    inkLine([[x - w * .56, y - w * .06], [x + w * .56, y - w * .06]], 2.2, '#F2C230', 'ink', .3);
    paint(rectPts(x - w * .62, y + w * .2, w * 1.24, w * .16), { wash: '#C8922A', fill: '#8A5A1A', fillOp: 60, ink: CK.ink, sw: 1 });
    for (const s of [-1, 1]) paint(rectPts(x + s * w * .56 - w * .04, y + w * .36, w * .08, w * .14), { wash: '#8A5A1A', ink: CK.ink, sw: .8 });
  }
}
function ckChip(txt, x, y, age, o = {}) {
  if (age < 0) return;
  const k = backOut(clamp(age * 4)), w = o.w ?? 300, h = o.h ?? 86, rot = o.rot ?? 0, a = o.alpha ?? 1;
  if (k < .02 || a <= 0) return;
  boilSeed('chip ' + txt + x);
  push(); translate(x, y); rotate(rot); scale(k);
  paint(rrPts(-w / 2, -h / 2, w, h, h / 2), { wash: o.col ?? '#FFFFFF', washOp: 255 * a, ink: a < 1 ? null : CK.ink, sw: 1.4 });
  pop();
  letter(txt, x, y + 2, o.size ?? 54, o.ink ?? CK.ink, { screen: true, ink: false, pop: age * 4, rot, alpha: a, maxW: w - 40 });
}
function ckButterfly(x, y, s, flap, key = 'bf') {
  boilSeed(key);
  const f = .35 + .65 * Math.abs(Math.sin(flap));
  for (const sd of [-1, 1]) {
    paint(ellPts(x + sd * s * .5 * f, y - s * .2, s * .5 * f, s * .45, 12), { wash: '#F28AB0', fill: '#D9467C', fillOp: 50, ink: CK.ink, sw: .7 });
    paint(ellPts(x + sd * s * .35 * f, y + s * .3, s * .32 * f, s * .3, 10), { wash: '#F5C542', ink: CK.ink, sw: .6 });
  }
  paint(ellPts(x, y, s * .1, s * .45, 8), { wash: CK.ink, ink: null });
}
