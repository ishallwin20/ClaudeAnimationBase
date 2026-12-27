// kuru.js: Kurukshetra in the Painted style: Arjuna with the Gandiva, Bhishma, Drona, Shakuni, a war chariot with white
// horses and the monkey banner, the plain at dawn and at dusk, an army in silhouette, the bed of arrows. First used by
// LESSONS FROM LEGEND: Arjun (ad 164). Load after ram.js, krishna.js, karna.js (kripa(), duryodhana()), parshurama.js
// (psrQuiver()), chandraghanta.js (dhanush()), dashavatar.js (kalkiHorse()). Pure functions of their arguments (and T).
//
//   arjun(x, y, u, o)     Arjuna on Ram's rig, as in ads 134 and 143: dusky, a tall kirita, a green dhoti, a white uttariya, a
//                         quiver. gandiva 0..1 the bow in his left hand (gandA: its tilt), and every narada() option (sit: 1)
//   bhishma(x, y, u, o)   the grandsire: white and silver, a long silver beard, a low crown (Parshurama Part 8's look)
//   drona(…), shakuni(…)  the teacher (white beard, cream and ochre); the uncle (a dark cap, a short grey beard)
//   gandiva(u, sw, a, k)  the bow alone (hand space), k its glow
//   kuruField(key, o)     the plain: o.dusk 0..1 (0 dawn, 1 a blood-red dusk), o.gy the horizon, o.banners
//   kuruArmy(key, x0, x1, y, h, n, col)   a row of soldiers in silhouette with spears and banners
//   kuruRath(x, y, s, key, o)  Arjuna's chariot from the side, facing right (o.flip): the box's floor is s * .62 above the ground,
//                         its front wall hides a rider's shins; o.spin, o.skirt (a drape under the box), the Kapidhvaja (Gita 1.20: the monkey banner)
//   arrowBed(x, y, w, key, k)  arrows standing in the ground, their points level at y; k grows them
const KU = {
  ink: '#2A2230', gold: '#F2C230', goldDk: '#B8862E', wood: '#7A4A2A', woodDk: '#4E2C14', shaft: '#8A5A32', steel: '#D8DEE8', feather: '#F6F2EA',
  dawn: '#F8D8A8', dawnLo: '#F2A66A', dusk: '#8E2A3E', duskLo: '#E2603A', earth: '#C09464', earthDk: '#8A6238', duskE: '#7A4A3A', duskEDk: '#4E2A26',
};
const KU_ARJ = { skin: '#9A6A48', skinDk: '#764A2C', skinLt: '#B88866', dhoti: '#2E8A4A', dhotiDk: '#1E6234', dhotiLt: '#5EB878', border: '#F2C230', shawl: '#E2E8F2', shawlDk: '#B8C0D0', quiver: '#6A2E22', quiverDk: '#42180F', feather: '#F2E2C0', wood: '#8A5230', woodDk: '#5E3418' };
// 'sad' and 'teary' on their own eyes (worried brows, tears welling), not Clawd's
const softEyes = o => o.eyes === 'sad' ? { ...o, eyes: 'normal', worry: 1 } : o.eyes === 'teary' ? { ...o, eyes: 'normal', worry: 1, wet: o.wet ?? .9 } : o.eyes === 'cry' ? { ...o, eyes: 'closed', worry: 1, wet: 1 } : o;
const gandiva = (u, sw, a = 0, k = 0) => { if (k > 0) glow(0, 0, 9 * u, '#FFE08A', .6 * k); push(); scale(1.3); dhanush(u, sw / 1.3, a, KU.ink); pop(); };
function arjun(x, y, u, o = {}) {
  o = softEyes(o);
  const g = clamp(o.gandiva || 0), q = { boilKey: 'arjun', seed: 22, kodanda: false, ...o, pal: { ...KU_ARJ, ...(o.pal || {}) } };
  if (o.quiver !== false && !o.sit) q.behind = (uu, sw) => { psrQuiver(uu, sw, { ...KRN, ...KU_ARJ }); if (o.behind) o.behind(uu, sw); };
  if (g > 0) { q.handL = o.handL || [-4.4, -13.0]; q.bendL = o.bendL ?? .9; q.armL = (uu, sw) => { push(); scale(g); gandiva(uu, sw, o.gandA || 0, o.gandK || 0); pop(); if (o.armL) o.armL(uu, sw); }; }
  delete q.gandiva; delete q.gandA; delete q.gandK; delete q.quiver;
  return ram(x, y, u, q);
}
const KU_BHI = { skin: '#F0C49C', skinDk: '#D09A70', skinLt: '#FFE2C4', dhoti: '#F4F0E6', dhotiDk: '#CFC6B4', dhotiLt: '#FFFFFF', border: '#C8A040', shawl: '#E6E2EE', shawlDk: '#B4AEC6', hair: '#E2E0EA', hairLt: '#FFFFFF', ink: '#2B2233' };
function bhishma(x, y, u, o = {}) { return ram(x, y, u, { crown: 'small', kodanda: false, beard: '#ECEAF2', beardLen: .95, boilKey: 'bhi', seed: 81, ...softEyes(o), pal: { ...KU_BHI, ...(o.pal || {}) } }); }
function drona(x, y, u, o = {}) { return kripa(x, y, u, { boilKey: 'drona', seed: 83, ...o, pal: { dhoti: '#D8A24A', dhotiDk: '#A8762A', dhotiLt: '#F2C87A', border: '#8A3A2A', shawl: '#F2E6CC', shawlDk: '#CCBA94', ...(o.pal || {}) } }); }
function shakuni(x, y, u, o = {}) {
  return narada(x, y, u, { boilKey: 'shakuni', seed: 27, veena: false, topknot: false, tilak: false, mala: false, beard: '#5A5460', beardLen: .5, ...o,
    pal: { skin: '#DCA87E', skinDk: '#B8845A', skinLt: '#F2C8A0', dhoti: '#3A4A3A', dhotiDk: '#263226', dhotiLt: '#5A6E5A', border: '#C8A040', shawl: '#4A2A4A', shawlDk: '#301A30', hair: '#3A3440', ...(o.pal || {}) },
    hat: (uu, sw) => { boilSeed('shakuni cap'); paint(U([[-3.3, -22.2], [-3.0, -24.4], [-1.4, -25.6], [1.4, -25.6], [3.0, -24.4], [3.3, -22.2], [0, -22.8]], uu), { wash: '#3A2A4A', fill: '#261A32', fillOp: 60, tex: .5, ink: KU.ink, sw: sw * .7, curv: .3 }); paint(ellPts(0, -23.6 * uu, .35 * uu, .35 * uu, 8), { wash: KU.gold, ink: KU.ink, sw: sw * .3 }); } });
}
function kuruField(key, o = {}) {
  const d = clamp(o.dusk ?? 0), gy = o.gy ?? 1480, m = (a, b) => mixCol(a, b, d);
  boilSeed(key + ' sky');
  paint(rectPts(-600, -400, W + 1200, gy + 420), { wash: m(KU.dawn, KU.dusk), ink: null });
  paint(rectPts(-600, gy - 700, W + 1200, 720), { fill: m(KU.dawnLo, KU.duskLo), fillOp: 200, bleed: .3, tex: .35, ink: null });
  boilSeed(key + ' sun'); const sx = o.sunX ?? 540, sy = o.sunY ?? gy - 190; glow(sx, sy, 380, '#FFC24A', .7); paint(ellPts(sx, sy, 104, 104, 28), { wash: m('#FFF0C0', '#FFD27A'), ink: null });
  boilSeed(key + ' earth');
  paint(rectPts(-600, gy, W + 1200, 1300), { wash: m(KU.earth, KU.duskE), fill: m(KU.earthDk, KU.duskEDk), fillOp: 60, tex: .6, ink: null });
  inkLine([[-600, gy], [W + 600, gy]], 1.6, KU.ink, 'ink', .15);
  boilSeed(key + ' dust'); for (let i = 0; i < 6; i++) paint(ellPts(frac(hash(i) + T * .03) * 1500 - 200, gy + 10 + hash(i * 3) * 90, 170, 32, 14, 5), { wash: m('#F2D8AE', '#C88A6A'), washOp: 105, ink: null });
}
function kuruBanner(x, y, h, col, key) { boilSeed(key); inkLine([[x, y], [x, y - h]], 4, '#3A2418', 'ink', 0); const w = Math.sin(T * 2 + x) * 8; paint([[x, y - h], [x + 86 + w, y - h + 12], [x + 74 + w, y - h + 44], [x + 90 + w, y - h + 78], [x, y - h + 70]], { wash: col, ink: KU.ink, sw: .8, curv: .2 }); }
function kuruArmy(key, x0, x1, y, h, n, col = '#4A3040') {
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, (i + .5) / n) + (hash(i * 3.3) - .5) * 24, hh = h * (.9 + hash(i * 1.7) * .2), b = Math.abs(Math.sin(T * 2 + i)) * 3, s = hh / 300;
    boilSeed(key + i);
    if (i % 3 === 0) kuruBanner(x + 20, y - hh * .5, hh * 1.05, i % 2 ? '#8E2A3E' : '#C87A2A', key + 'b' + i);
    boilSeed(key + 'm' + i);
    inkLine([[x + 58 * s, y], [x + 64 * s, y - hh * 1.35]], 3.4 * s + 1, '#2E1E24', 'ink', 0);
    paint([[x + 54 * s, y - hh * 1.33], [x + 64 * s, y - hh * 1.5], [x + 75 * s, y - hh * 1.33]], { wash: '#C8CED8', ink: null });
    push(); translate(x, y - b); scale(s);
    paint([[-58, 0], [-52, -150], [-74, -176], [-66, -224], [-28, -238], [28, -238], [66, -224], [74, -176], [52, -150], [58, 0]], { wash: col, ink: null, curv: .2 });
    paint(ellPts(0, -266, 36, 38, 14), { wash: col, ink: null }); paint([[-38, -280], [-28, -316], [0, -342], [28, -316], [38, -280]], { wash: mixCol(col, '#F2C230', .35), ink: null, curv: .2 });
    pop();
  }
}
function kuruRath(x, y, s, key, o = {}) {
  const f = o.flip ? -1 : 1, fl = y - s * .62;
  if (o.part !== 'front') {
    boilSeed(key + ' staff'); inkLine([[x - f * s * .78, fl], [x - f * s * .82, fl - s * 2.0]], 4, KU.woodDk, 'ink', 0);
    const w = Math.sin(T * 3) * s * .04, bx = x - f * s * .82, by = fl - s * 2.0;   // the Kapidhvaja: a leaping monkey on saffron
    paint([[bx, by], [bx - f * s * .66, by + s * .07 + w], [bx - f * s * .56, by + s * .24], [bx - f * s * .68, by + s * .42 + w], [bx, by + s * .42]], { wash: '#F08A2A', fill: '#C85E14', fillOp: 45, ink: KU.ink, sw: 1, curv: .15 });
    const mx = bx - f * s * .3, my = by + s * .22 + w * .5, r = s * .06;
    paint(ellPts(mx, my, r, r * 1.15, 12), { wash: '#7A2E14', ink: null }); paint(ellPts(mx + r * .9, my - r * 1.4, r * .72, r * .7, 10), { wash: '#7A2E14', ink: null });
    inkLine([[mx - r * .8, my + r * .6], [mx - r * 2.0, my - r * .4], [mx - r * 1.7, my - r * 2.0]], 2.4, '#7A2E14', 'ink', .6); for (const [a, b] of [[1.6, .5], [1.5, 1.7], [-.6, 2.0]]) inkLine([[mx, my + r * .3], [mx + r * a, my + r * b]], 2.6, '#7A2E14', 'ink', .3);
    boilSeed(key + ' back'); paint([[x - f * s * .92, fl], [x - f * s * .98, fl - s * .5], [x - f * s * .84, fl - s * .52], [x - f * s * .76, fl]], { wash: KU.gold, fill: KU.goldDk, fillOp: 50, ink: KU.ink, sw: 1, curv: .2 });
    if (o.part === 'back') return;
  }
  boilSeed(key + ' box');
  paint([[x - f * s * .95, fl - s * .3], [x - f * s * .5, fl - s * .2], [x + f * s * .4, fl - s * .24], [x + f * s * .82, fl - s * .5], [x + f * s * .98, fl - s * .44], [x + f * s * .92, fl + s * .16], [x - f * s * .9, fl + s * .16]], { wash: KU.gold, fill: KU.goldDk, fillOp: 60, tex: .5, ink: KU.ink, sw: 1.4, curv: .2 });
  for (let i = 0; i < 5; i++) { const px = x + f * s * (-.66 + i * .32); paint(ellPts(px, fl + s * .0, s * .062, s * .062, 12), { wash: i % 2 ? '#D2283A' : '#2E9A6A', ink: KU.ink, sw: .6 }); }
  inkLine([[x - f * s * .92, fl + s * .1], [x + f * s * .92, fl + s * .1]], 2, KU.goldDk, 'ink', 0);
  inkLine([[x + f * s * .9, fl + s * .06], [x + f * s * 1.9, fl + s * .02]], 5, KU.wood, 'ink', .1);
  if (o.skirt) {   // a crimson drape with a gold fringe under the box: hides a rider who sinks down behind the wall
    boilSeed(key + ' skirt'); const a = x - s * .84, w = s * 1.7, t0 = fl + s * .13, n = 7, pts = [[a, t0]];
    for (let i = 0; i < n; i++) pts.push([a + (i + .5) / n * w, t0 + s * .42], [a + (i + 1) / n * w, t0 + s * .34]);
    pts.push([a + w, t0]); paint(pts, { wash: '#A8263A', fill: '#741426', fillOp: 55, tex: .5, ink: KU.ink, sw: 1.2, curv: .2 });
    inkLine([[a, t0 + s * .06], [a + w, t0 + s * .06]], 3, KU.gold, 'ink', 0);
  }
  push(); translate(x - f * s * .1, y - s * .36); rotate((o.spin || 0) * f);
  boilSeed(key + ' wheel');
  paint(ellPts(0, 0, s * .4, s * .4, 28), { wash: null, ink: KU.ink, sw: 4.6 }); paint(ellPts(0, 0, s * .36, s * .36, 28), { wash: null, ink: KU.gold, sw: 4 });
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; inkLine([[0, 0], [Math.cos(a) * s * .35, Math.sin(a) * s * .35]], 2.6, KU.goldDk, 'ink', 0); }
  paint(ellPts(0, 0, s * .08, s * .08, 14), { wash: KU.gold, ink: KU.ink, sw: 1 });
  pop();
}
function arrowBed(x, y, w, key, k = 1, o = {}) {
  const n = o.n ?? 17, gy = o.gy ?? y + 180;
  for (let i = 0; i < n; i++) {
    const ax = x - w / 2 + (i + .5) / n * w + (hash(i * 2.7) - .5) * 14, tilt = (hash(i * 4.1) - .5) * 26, top = lerp(gy, y + (hash(i) - .5) * 10, clamp(k * 1.3 - hash(i * 5) * .3));
    boilSeed(key + i);
    inkLine([[ax + tilt, gy], [ax, top]], 3.2, KU.shaft, 'ink', 0);
    if (i % 2) paint([[ax + tilt - 9, gy - 8], [ax + tilt * .9, gy - 42], [ax + tilt + 9, gy - 8]], { wash: KU.feather, ink: KU.ink, sw: .5 });
  }
}
// Sheet: node render.mjs --loop=kuru --sheet=0.5 --cols=1 --w=1080
(() => {
  LOOPS.kuru = t => {
    kuruField('k', { dusk: 0 });
    kuruArmy('ka', 560, 1080, 1490, 190, 8);
    kalkiHorse(860, 1700, 20, { boilKey: 'h1', gallop: 0 });
    kuruRath(330, 1720, 260, 'kr', { part: 'back' }); arjun(270, 1600, 17, { gandiva: 1 }); krishna(470, 1590, 15, { mouth: 'smile', hx: .4 }); kuruRath(330, 1720, 260, 'kr', { part: 'front' });
    bhishma(180, 760, 19, {}); drona(430, 760, 19, {}); shakuni(680, 760, 19, { eyes: 'smug', mouth: 'smug' }); arjun(920, 760, 19, { sit: 1, handL: [-2.4, -11], handR: [2.4, -11] });
  };
  LOOPS.kuru.len = 4;
})();
