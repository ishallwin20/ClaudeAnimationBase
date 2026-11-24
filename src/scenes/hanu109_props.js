// hanu109_props.js: sets and props for ad 109, "Why does HANUMAN never SIT in front of RAM?" (Painted). Load after
// ramayan_sets.js (P1, court, throne, tree, bush, tears) and hanuman_series.js (HSK, cloudPuff, poof, sparkleBurst).
//   H9                                   the palette
//   h9Hill(t, key)                       a forest hilltop at golden hour (Ram's camp; the text names no place here)
//   h9Slab(x, y, w, key, h)              the pale crystal rock Ram sits on; (x, y) is its top centre, w wide, h tall
//   h9Kailash(t, key)                    Kailash at dusk: a snow peak, a soft lilac sky, a tiger skin on the ground
//   h9Jewel(x, y, s, glowK, key)         Sita's chudamani: a gold crest jewel with a red stone
//   h9Chip(txt, x, y, age, o)            a comment chip (a white pill with a word), pops in at age 0
//   h9Bubble(x, y, rx, ry, tx, ty, k)    a thought bubble with two tail dots toward (tx, ty)
//   h9Lanka(x, y, s, t, key)             a little city on fire (for the bubbles)
//   h9Spot(x, y, r, t, k, key)           a glowing empty spot (the ask)
const H9 = {
  ink: '#2B2233', cream: '#FFF5E2', gold: '#F5C542', goldDk: '#C8922A',
  skyHi: '#F4A87A', skyLo: '#FFE2B0', sun: '#FFF0C0', hillFar: '#C89A8A', hillMid: '#9AA878', hillMidDk: '#7A8A5E',
  grass: '#8EB062', grassDk: '#6E9048', earth: '#D2A26E',
  slab: '#D8C6AE', slabDk: '#A8927A', slabLt: '#F2E6D4', moss: '#8EAE5E', mossDk: '#6A8A40',
  kSky: '#B8B4E2', kSkyLo: '#F6D6E2', snow: '#F4F6FC', snowDk: '#C6CDE6', kGround: '#E2E6F2', kGroundDk: '#BCC4DE',
  chip: '#FFFFFF', chipInk: '#2B2233', fire: '#FF8A2A', fireIn: '#FFE08A', city: '#C89A4A', cityDk: '#6A4A3A',
};

// ---------- sets ----------
function h9Hill(t, key = 'hl') {
  boilSeed(key + 'sky');
  paint(rectPts(-300, -600, W + 600, 2600), { wash: H9.skyHi, ink: null });
  paint(ellPts(540, 1250, 1100, 760, 28), { fill: H9.skyLo, fillOp: 235, bleed: .3, tex: .4, ink: null });
  glow(760, 1180, 360, H9.sun, .55);
  paint(ellPts(760, 1180, 90, 90, 24), { wash: H9.sun, ink: null });
  for (let i = 0; i < 3; i++) cloudPuff(120 + i * 420 + 14 * Math.sin(t * .4 + i), 820 + 80 * hash(i * 3.3), 96, key + 'c' + i, 220, '#FFF0DC', '#F4C2A0');
  boilSeed(key + 'far');
  paint([[-300, 1400], [-20, 1250], [240, 1330], [520, 1200], [820, 1310], [1100, 1230], [1380, 1300], [1380, 1800], [-300, 1800]], { wash: H9.hillFar, ink: null, curv: .5 });
  boilSeed(key + 'mid');
  paint([[-300, 1520], [120, 1440], [480, 1500], [860, 1430], [1380, 1490], [1380, 1800], [-300, 1800]], { wash: H9.hillMid, fill: H9.hillMidDk, fillOp: 40, tex: .4, ink: null, curv: .5 });
  boilSeed(key + 'gr');
  paint(rectPts(-300, 1700, W + 600, 1000), { wash: H9.grass, ink: null });
  paint(ellPts(540, 1900, 900, 240, 22), { fill: H9.grassDk, fillOp: 60, bleed: .3, tex: .5, ink: null });
  inkLine([[-100, 1702], [500, 1694], [1200, 1704]], .9, H9.ink, 'ink', .5);
  tree(-80, 1720, 760, key + 'ta', Math.sin(t * .8) * .2); tree(1150, 1720, 640, key + 'tb', Math.sin(t * .7 + 2) * .2);
  bush(1000, 1712, 54, key + 'ba'); bush(80, 1712, 46, key + 'bb');
  for (let i = 0; i < 9; i++) { const x = 60 + i * 120 + 30 * hash(i * 5.1); inkLine([[x, 1740 + 40 * hash(i)], [x - 6, 1712 + 40 * hash(i)]], 1.4, H9.grassDk, 'inkfine', .4); }
}
// the crystal slab: a low pale rock, its top surface at y
function h9Slab(x, y, w, key = 'sl', h = w * .2) {
  boilSeed(key);
  paint([[x - w * .5, y + h], [x - w * .53, y + h * .55], [x - w * .49, y + h * .18], [x - w * .42, y], [x - w * .1, y - 6], [x + w * .25, y - 2], [x + w * .44, y + 4], [x + w * .51, y + h * .3], [x + w * .5, y + h * .7], [x + w * .47, y + h]], { wash: H9.slab, fill: H9.slabDk, fillOp: 60, tex: .5, ink: H9.ink, sw: 1.2, curv: .35 });
  paint([[x - w * .4, y + 6], [x + w * .4, y + 8], [x + w * .36, y + h * .16], [x - w * .37, y + h * .14]], { wash: H9.slabLt, washOp: 190, ink: null, curv: .4 });   // the flat top, sunlit
  paint([[x + w * .18, y + h * .2], [x + w * .47, y + h * .25], [x + w * .46, y + h * .95], [x + w * .1, y + h * .95]], { fill: H9.slabDk, fillOp: 90, bleed: .25, ink: null, curv: .4 });   // shade on the right
  for (const [a, b, c] of [[-.3, .35, .7], [.02, .3, .55], [.28, .45, .85], [-.12, .6, .92]]) inkLine([[x + w * a, y + h * b], [x + w * (a + .05), y + h * (b + .12)], [x + w * (a + .02), y + h * c]], .9, H9.slabDk, 'inkfine', .4);
  for (let i = 0; i < 7; i++) { const mx = x - w * .48 + i * w * .16; paint(ellPts(mx, y + h - 4, w * .05, h * .05, 10), { wash: i % 2 ? H9.moss : H9.mossDk, ink: null }); }
}

function h9Kailash(t, key = 'ks') {
  boilSeed(key + 'sky');
  paint(rectPts(-300, -600, W + 600, 2600), { wash: H9.kSky, ink: null });
  paint(ellPts(540, 1300, 1100, 700, 28), { fill: H9.kSkyLo, fillOp: 220, bleed: .3, tex: .4, ink: null });
  for (let i = 0; i < 14; i++) { boilSeed(key + 'st' + i); const tw = .5 + .5 * Math.sin(t * 3 + i * 1.7); paint(starPts(hash(i * 2.3) * 1080, 700 + hash(i * 4.1) * 380, 3 + 4 * tw, .4, 4), { wash: '#FFFFFF', washOp: 150 + 90 * tw, ink: null }); }
  boilSeed(key + 'peak');
  paint([[-300, 1640], [120, 1360], [380, 1120], [520, 1010], [620, 1060], [820, 1260], [1060, 1400], [1380, 1520], [1380, 2400], [-300, 2400]], { wash: H9.snow, fill: H9.snowDk, fillOp: 45, tex: .4, ink: H9.ink, sw: 1.1, curv: .1 });
  paint([[520, 1010], [580, 1130], [540, 1250], [620, 1340], [560, 1460], [660, 1540], [820, 1260], [620, 1060]], { fill: H9.snowDk, fillOp: 70, bleed: .2, ink: null, curv: .2 });
  boilSeed(key + 'floor');
  paint([[-300, 1700], [300, 1670], [800, 1690], [1380, 1660], [1380, 2400], [-300, 2400]], { wash: H9.kGround, fill: H9.kGroundDk, fillOp: 50, tex: .3, ink: H9.ink, sw: 1, curv: .3 });
  tree(-40, 1700, 820, key + 'tr', Math.sin(t * .6) * .15, ['#4E8A6A', '#2E6A4E', '#7EB290']);
}

// ---------- props ----------
function h9Jewel(x, y, s, glowK = .6, key = 'jw') {
  boilSeed('jewel ' + key);
  if (glowK > 0) glow(x, y, s * 2.6, '#FFE2A0', glowK);
  const P = [[0, -1], [.62, -.55], [.8, .1], [.42, .78], [0, 1], [-.42, .78], [-.8, .1], [-.62, -.55]].map(([a, b]) => [x + a * s, y + b * s]);
  paint(P, { wash: H9.gold, fill: H9.goldDk, fillOp: 60, tex: .4, ink: H9.ink, sw: Math.max(.6, s / 30), curv: .4 });
  paint(ellPts(x, y + s * .05, s * .38, s * .46, 14), { wash: '#D2283A', fill: '#9A1426', fillOp: 50, ink: H9.ink, sw: Math.max(.5, s / 40) });
  paint(ellPts(x - s * .12, y - s * .12, s * .1, s * .13, 8), { wash: '#FFFFFF', washOp: 220, ink: null });
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; paint(ellPts(x + Math.cos(a) * s * .66, y + Math.sin(a) * s * .7, s * .08, s * .08, 8), { wash: '#FFF6E8', ink: null }); }
  paint(starPts(x + s * .55, y - s * .7, s * (.22 + .08 * Math.sin(T * 9)), .3, 4), { wash: '#FFFFFF', ink: null });
}
// a comment chip, in screen space (call after camEnd()), word in Bangers
function h9Chip(txt, x, y, age, o = {}) {
  if (age < 0) return;
  const k = backOut(clamp(age * 4)), w = o.w ?? 300, h = o.h ?? 86, rot = o.rot ?? 0, a = o.alpha ?? 1;
  if (k < .02 || a <= 0) return;
  boilSeed('chip ' + txt + x);
  push(); translate(x, y); rotate(rot); scale(k);
  paint(rrPts(-w / 2, -h / 2, w, h, h / 2), { wash: o.col ?? H9.chip, washOp: 255 * a, ink: a < 1 ? null : H9.ink, sw: 1.4 });
  pop();
  letter(txt, x, y + 2, o.size ?? 54, o.ink ?? H9.chipInk, { screen: true, ink: false, pop: age * 4, rot, alpha: a, maxW: w - 40 });
}
function h9Bubble(x, y, rx, ry, tx, ty, k = 1, key = 'bb', col = '#FFFDF6') {
  if (k <= 0) return;
  boilSeed(key);
  push(); translate(x, y); scale(backOut(k)); translate(-x, -y);
  for (const [f, r] of [[.94, 12], [.8, 19]]) paint(ellPts(lerp(x, tx, f), lerp(y, ty, f), r, r, 12), { wash: col, ink: H9.ink, sw: 1 });
  paint(ellPts(x, y, rx, ry, 30), { wash: col, ink: H9.ink, sw: 1.5 });
  pop();
}
// a little walled city with flames over its roofs, centred at (x, y), s wide
function h9Lanka(x, y, s, t, key = 'lk') {
  boilSeed(key);
  for (let i = 0; i < 4; i++) {
    const bx = x + (i - 1.5) * s * .23, h = s * (.22 + .18 * hash(i * 4.7));
    paint([[bx - s * .09, y], [bx - s * .09, y - h], [bx, y - h - s * .08], [bx + s * .09, y - h], [bx + s * .09, y]], { wash: H9.city, fill: H9.cityDk, fillOp: 40, tex: .3, ink: H9.ink, sw: .7, curv: .1 });
    const fh = s * (.16 + .05 * Math.sin(t * 13 + i * 2)), fx = bx, fy = y - h - s * .06;
    paint([[fx - s * .07, fy], [fx - s * .04, fy - fh * .5], [fx + Math.sin(t * 9 + i) * s * .02, fy - fh], [fx + s * .04, fy - fh * .5], [fx + s * .07, fy]], { wash: H9.fire, ink: null, curv: .6 });
    paint(ellPts(fx, fy - fh * .3, s * .025, fh * .25, 8), { wash: H9.fireIn, ink: null });
  }
  paint(rectPts(x - s * .48, y - s * .05, s * .96, s * .08), { wash: H9.cityDk, ink: H9.ink, sw: .7 });
}
function h9Spot(x, y, r, t, k = 1, key = 'sp') {
  if (k <= 0) return;
  boilSeed(key);
  const p = 1 + .06 * Math.sin(t * 4);
  glow(x, y, r * 2.2 * p, '#FFE7A0', .7 * k);
  paint(ellPts(x, y, r * p * k, r * .32 * p * k, 24), { wash: '#FFF4C8', washOp: 200, ink: H9.goldDk, sw: 1 });
}
// Ram's palm resting on a head (drawn over the crown, since his arm goes behind it): centre (x, y), s wide, tilt a
function h9Palm(x, y, s, a = 0, key = 'palm', from = null) {
  boilSeed(key);
  const C = RAM;
  if (from) {   // the forearm, from the elbow (from) to the wrist, over whatever is between
    const wx = x - Math.sin(a) * s * .05 - s * .02, wy = y - s * .28, mx = (from[0] + wx) / 2, my = Math.min(from[1], wy) - s * .12;
    paint(ribbon([from, [mx, my], [wx, wy]], s * .36, s * .3), { wash: C.skin, fill: C.skinDk, fillOp: 40, tex: .4, ink: C.ink, sw: Math.max(.7, s / 70) });
    paint(ellPts(wx, wy + s * .02, s * .2, s * .07, 10), { wash: C.gold, ink: C.ink, sw: Math.max(.5, s / 90) });   // a wrist band
  }
  const P = pts => pts.map(([u, v]) => [x + (u * Math.cos(a) - v * Math.sin(a)) * s, y + (u * Math.sin(a) + v * Math.cos(a)) * s]);
  paint(P([[-.5, .15], [-.55, -.12], [-.32, -.32], [.25, -.34], [.52, -.18], [.56, .1], [.3, .26], [-.3, .26]]), { wash: C.skin, fill: C.skinDk, fillOp: 50, tex: .4, ink: C.ink, sw: Math.max(.7, s / 70), curv: .5 });
  for (let i = 0; i < 4; i++) { const fx = -.34 + i * .24; paint(P([[fx - .1, .2], [fx - .1, .44], [fx, .52], [fx + .1, .44], [fx + .1, .2]]), { wash: C.skin, ink: C.ink, sw: Math.max(.6, s / 90), curv: .6 }); }
  paint(ellPts(...P([[0, -.05]])[0], s * .08, s * .08, 8), { wash: C.red, ink: null });   // a lotus-red mark on the palm's back
}
