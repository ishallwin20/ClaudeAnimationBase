// sj_props.js: sets and props for sj.js ("JATAYU HAD A BIG BROTHER", ad 106, Painted). The brothers are vulture() in
// src/vulture.js (on main); the monkeys are hanuman() / sugriva() / jambavan(); the sage is rishi(); the card hsCard().
//   SJ                                  the palette
//   sjSky(t, k, key)                    a sky in bands: k picks the light ('dawn' | 'day' | 'noon' | 'white' | 'night' |
//                                       'dusk' | 'smoke'), or [a, b, m] mixes two of them
//   sjSun(x, y, R, o)                   the blazing Sun (no face): heat 0..1 whitens it and swells its glow; gentle (sunset)
//   sjCloud(x, y, s, key, o)            a soft cloud; sjCloudsPast(t, speed, key, o) streams clouds down past the camera
//   sjKailash(t, o)                     the snowy peak at dawn and the two tiny sages on a ledge
//   sjEarth(t, o)                       the earth seen from far above: the green lawn of forest, rivers like threads,
//                                       cities like chariot wheels, the mountains like elephants in a pond (Kishkindha 61)
//   sjForest(t, o) · sjRocks(t, o)      what they fall onto: green treetops / the brown Vindhya rocks
//   sjVindhya(t, o)                     the Vindhya ledge and Sampati's cave, the southern sea far below (60.7)
//   sjShore(t, o)                       the shore at sunset: the sea, waves, wet sand
//   sjLanka(x, y, s, key)               golden Lanka on her island, a hundred yojanas away (58.20–21)
//   sjAshoka(x, y, s, key)              a flowering ashoka tree (Sita sits under it)
//   sjFlame(x, y, s, age, key)          a flickering flame · sjFeather(x, y, s, rot, col, key) a loose feather
//   sjHeat(t, k)                        heat shimmer over the frame · sjSpeed(t, k, key) speed streaks
//   sjPill(a) · sjSource(txt, age, life)   the "VALMIKI RAMAYAN" pill and the source line (opening only)
//   sjBubble(x, y, r, k, fromX, fromY, fill, key)   a thought bubble with trailing puffs
const SJ = {
  ink: '#2B2233', cream: '#FFF5E2', gold: '#F5C542', goldLt: '#FFE69A', goldDk: '#C8922A',
  // skies
  dawnHi: '#8C86C8', dawnMid: '#F3A98E', dawnLo: '#FFD9A2',
  dayHi: '#5FA8E0', dayMid: '#8ECBEE', dayLo: '#D2EEFA',
  noonHi: '#F2C46A', noonMid: '#FFE29A', noonLo: '#FFF4D6',
  whiteHi: '#FFE6A8', whiteMid: '#FFF4D8', whiteLo: '#FFFBEE',
  nightHi: '#141A40', nightMid: '#26306A', nightLo: '#46407E',
  duskHi: '#5A3A78', duskMid: '#E0705A', duskLo: '#FFC47A',
  smokeHi: '#7A6A6A', smokeMid: '#B8A08A', smokeLo: '#E8C89A',
  sun: '#FFB83A', sunDk: '#F2862A', sunLt: '#FFE08A', ray: '#FFCF4A', rayDk: '#F79A2E',
  cloud: '#FFFFFF', cloudDk: '#DCE6F2',
  snow: '#F6F4FA', snowDk: '#C8C6E0', snowSh: '#A8A2CE', rock: '#8E7E86', rockDk: '#64565E',
  leaf: '#5E9A5A', leafDk: '#3E7442', leafLt: '#8CC27A', lawn: '#8DB86A', lawnDk: '#6E9A50', river: '#9AD0EA', city: '#E8C48A', cityDk: '#B8905A',
  stone: '#9A867A', stoneDk: '#6E5C52', stoneLt: '#C2AE9E', cave: '#2E2430', moss: '#7E9A5E',
  sea: '#4E8EB8', seaDk: '#346E98', seaLt: '#8AC2E0', sand: '#E8C898', sandDk: '#C8A06E', foam: '#FFF8EE',
  lanka: '#F2C04A', lankaDk: '#C08A26', isle: '#6E9A5A',
  flame: '#FFD25A', flameIn: '#FFF4C8', flameOut: '#FF7A2A', smoke: '#8A8090',
  orange: '#F15A24', peach: '#FBE0CF', teal: '#2E5F5A', brown: '#3A2418',
  ashoka: '#E8503A', ashokaLt: '#FF9A5A', bark: '#7A5232', barkDk: '#55361E',
};
const SJ_SKIES = {
  dawn: [SJ.dawnHi, SJ.dawnMid, SJ.dawnLo], day: [SJ.dayHi, SJ.dayMid, SJ.dayLo], noon: [SJ.noonHi, SJ.noonMid, SJ.noonLo],
  white: [SJ.whiteHi, SJ.whiteMid, SJ.whiteLo], night: [SJ.nightHi, SJ.nightMid, SJ.nightLo], dusk: [SJ.duskHi, SJ.duskMid, SJ.duskLo],
  smoke: [SJ.smokeHi, SJ.smokeMid, SJ.smokeLo],
};

// ---------- skies ----------
function sjSky(t, k = 'day', key = 'sky', y0 = -400, y1 = 2400) {
  const cols = Array.isArray(k) ? SJ_SKIES[k[0]].map((c, i) => mixCol(c, SJ_SKIES[k[1]][i], clamp(k[2]))) : SJ_SKIES[k];
  boilSeed(key);
  const n = cols.length;
  paint(rectPts(-400, y0, W + 800, y1 - y0), { wash: cols[n - 1], ink: null });
  for (let i = n - 2; i >= 0; i--) { const yb = lerp(y0, y1, (i + 1) / n); paint([[-400, y0], [W + 400, y0], [W + 400, yb + 60], [W * .5, yb + 110], [-400, yb + 60]], { fill: cols[i], fillOp: 230, bleed: .12, tex: .3, border: .2, ink: null }); }
}
// the Sun: rays turning, a glow; heat 0..1 whitens and swells it; o.gentle softens the rays (the sunset at the end)
function sjSun(x, y, R, o = {}) {
  const key = o.key || 'sun', heat = clamp(o.heat || 0), sw = clamp(R / 90, .6, 2.4), INK = SJ.ink, gl = o.glowK ?? 1;
  boilSeed(key + 'glow');
  glow(x, y, R * (2.6 + heat * 2.4), '#FFC766', (.8 + heat * .2) * gl);
  glow(x, y, R * (1.6 + heat * 1.2), '#FFF0C0', (.6 + heat * .4) * gl);
  push(); translate(x, y);
  boilSeed(key + 'rays');
  const rot = o.rot ?? T * .12, nR = 12, sf = clamp(o.gentle || 0), pul = 1 + heat * .06 * Math.sin(T * 9);
  for (let i = 0; i < nR * 2; i++) {
    const a = rot + i / (nR * 2) * TAU, long = i % 2 === 0, L = R * (long ? 1.55 + heat * .35 - sf * .25 : 1.3 + heat * .2) * pul, w = (long ? .15 : .1) * (1 + sf * .5);
    paint([[Math.cos(a - w) * R * .92, Math.sin(a - w) * R * .92], [Math.cos(a) * L, Math.sin(a) * L], [Math.cos(a + w) * R * .92, Math.sin(a + w) * R * .92]],
      { wash: mixCol(long ? SJ.ray : SJ.rayDk, '#FFF6DA', heat * .6), ink: heat > .7 ? null : INK, sw: sw * .6, curv: sf * .5 });
  }
  boilSeed(key + 'disc');
  paint(ellPts(0, 0, R, R, 30), { wash: mixCol(SJ.sun, '#FFF4D0', heat * .7), fill: mixCol(SJ.sunDk, SJ.sun, heat), fillOp: 60, bleed: .1, tex: .5, border: .5, ink: heat > .7 ? null : INK, sw });
  paint(ellPts(-R * .3, -R * .35, R * .45, R * .3, 18, 0, -.5), { wash: SJ.sunLt, washOp: 160, ink: null });
  pop();
}
function sjCloud(x, y, s, key, o = {}) {
  boilSeed('cl' + key);
  const c = o.col || SJ.cloud, d = o.dk || SJ.cloudDk, a = o.a ?? 255;
  paint(ellPts(x, y + s * .18, s * 1.15, s * .34, 18), { wash: d, washOp: a, ink: null });
  for (const [dx, dy, r] of [[-.62, 0, .42], [-.16, -.24, .56], [.4, -.1, .46], [.86, .06, .3]]) paint(ellPts(x + dx * s, y + dy * s, r * s, r * s * .85, 16), { wash: c, washOp: a, ink: o.ink ? SJ.ink : null, sw: .8 });
}
// clouds streaming DOWN past the camera (they climb): speed in px/s
function sjCloudsPast(t, speed, key = 'cp', o = {}) {
  for (let i = 0; i < (o.n || 6); i++) {
    const span = 2600, y = ((hash(i * 3.3) * span + t * speed) % span) - 500, x = 80 + hash(i * 7.1) * 920, s = 90 + hash(i * 2.2) * 120;
    sjCloud(x, y, s, key + i, { col: o.col, dk: o.dk, a: o.a ?? 235 });
  }
}

// ---------- Kailash at dawn ----------
// the snow peak with its summit at (cx, top); o.sages: two tiny rishis on a lower ledge, watching
function sjKailash(t, o = {}) {
  const cx = o.cx ?? 540, top = o.top ?? 1330, fw = o.flat ?? 0;
  boilSeed('kfar');
  paint([[-300, 1700], [80, 1420], [260, 1500], [470, 1380], [700, 1470], [920, 1400], [1380, 1640], [1380, 2400], [-300, 2400]], { fill: '#B4AAD6', fillOp: 220, bleed: .1, tex: .4, ink: null, curv: .4 });
  boilSeed('kpeak');
  const peak = fw ? [[cx - 760 - fw, 2400], [cx - 420 - fw, top + 420], [cx - fw - 90, top + 110], [cx - fw, top + 14], [cx - fw * .4, top - 6], [cx + fw * .4, top - 4], [cx + fw, top + 16], [cx + fw + 110, top + 130], [cx + 470 + fw, top + 450], [cx + 780 + fw, 2400]]
    : [[cx - 760, 2400], [cx - 420, 1800], [cx - 210, 1520], [cx - 70, top + 40], [cx, top], [cx + 90, top + 50], [cx + 250, 1560], [cx + 470, 1860], [cx + 780, 2400]];
  paint(peak, { wash: SJ.snow, fill: SJ.snowDk, fillOp: 50, tex: .5, ink: SJ.ink, sw: 1.4, curv: .2 });
  paint([[cx + fw * .4, top + 30], [cx + fw, top + 46], [cx + fw + 110, top + 160], [cx + 470 + fw, top + 480], [cx + 780 + fw, 2400], [cx + 120, 2400], [cx + 60, top + 400], [cx + 10, top + 120]], { fill: SJ.snowSh, fillOp: 150, bleed: .15, tex: .4, ink: null });
  for (const [a, b] of [[[cx - 160, 1600], [cx - 60, 1700]], [[cx + 160, 1640], [cx + 220, 1760]], [[cx - 300, 1800], [cx - 200, 1880]]]) inkLine([a, b], 1, SJ.snowSh, 'inkfine', .3);
  // the dawn light on the snow's left faces
  glow(cx - 200, top + 300, 380, '#FFD0A0', .25);
  if (o.sages) {
    boilSeed('ksages');
    const lx = o.sx ?? 210, ly = o.sy ?? 1700;
    paint([[lx - 130, ly + 10], [lx + 140, ly], [lx + 160, ly + 60], [lx - 150, ly + 70]], { wash: SJ.snowDk, ink: SJ.ink, sw: 1, curv: .3 });
    for (const [k, dx] of [[0, -50], [2, 50]]) rishi(lx + dx, ly + 6, 4.2, k, { boilKey: 'ksg' + k, pray: k ? .9 : 0, eyes: 'happy', mouth: 'smile', hx: .4, seed: k * 3, noShadow: true });
  }
}

// ---------- the earth from far above (Kishkindha 61.5–9) ----------
// a curved band of land at the bottom: forest like a green lawn, rivers like threads, cities like chariot wheels,
// mountains like little elephants standing in a pond. o.y: the horizon's top; o.k: how far away (0 near .. 1 tiny)
function sjEarth(t, o = {}) {
  const y = o.y ?? 1350, k = clamp(o.k ?? .5), sc = lerp(1.15, .65, k);
  boilSeed('ehaze');
  paint([[-300, y + 40], [540, y - 60], [1380, y + 40], [1380, y + 140], [-300, y + 140]], { fill: '#CFE6F4', fillOp: 200, bleed: .2, tex: .3, ink: null, curv: .6 });
  boilSeed('eland');
  paint([[-300, y + 90], [540, y], [1380, y + 90], [1380, 2600], [-300, 2600]], { wash: SJ.lawn, fill: SJ.lawnDk, fillOp: 55, tex: .6, ink: null, curv: .6 });
  // forest patches
  for (let i = 0; i < 14; i++) { boilSeed('ef' + i); const px = hash(i * 2.7) * 1180 - 50, py = y + 120 + hash(i * 5.3) * 700; paint(ellPts(px, py, 70 * sc + hash(i) * 50, 26 * sc + hash(i * 3) * 16, 12, 3), { fill: SJ.leafDk, fillOp: 140, bleed: .2, tex: .5, ink: null }); }
  // rivers: threads
  boilSeed('erivers');
  for (const [x0, w] of [[180, 1], [760, .8]]) inkLine(Array.from({ length: 9 }, (_, j) => [x0 + Math.sin(j * 1.3 + x0) * 70 * sc + j * 18, y + 40 + j * 110]), 3.2 * w * sc, SJ.river, 'ink', .7);
  // cities: chariot wheels (a rim, a hub, spokes)
  for (const [i, px, py] of [[0, 330, y + 190], [1, 650, y + 330], [2, 930, y + 210], [3, 120, y + 420], [4, 520, y + 560]]) {
    boilSeed('ecity' + i);
    const r = (22 + hash(i) * 10) * sc, rot = i * .7;
    paint(ellPts(px, py, r, r * .55, 16), { wash: SJ.city, ink: SJ.ink, sw: .8 });
    paint(ellPts(px, py, r * .25, r * .14, 8), { wash: SJ.cityDk, ink: null });
    for (let j = 0; j < 6; j++) { const a = rot + j / 6 * Math.PI; inkLine([[px - Math.cos(a) * r * .9, py - Math.sin(a) * r * .5], [px + Math.cos(a) * r * .9, py + Math.sin(a) * r * .5]], .6, SJ.cityDk, 'inkfine', 0); }
  }
  // mountains: grey elephants in a pond (a round body, a trunk)
  for (const [i, px, py] of [[0, 820, y + 470], [1, 260, y + 640]]) {
    boilSeed('emt' + i);
    const s = 40 * sc;
    paint(ellPts(px, py + s * .5, s * 1.6, s * .4, 14), { wash: SJ.river, ink: null });
    paint([[px - s, py + s * .5], [px - s * .9, py - s * .2], [px - s * .2, py - s * .6], [px + s * .6, py - s * .4], [px + s * 1.0, py], [px + s * 1.2, py + s * .5]], { wash: '#9C94A8', ink: SJ.ink, sw: .8, curv: .5 });
    paint(ribbon([[px + s * .95, py - s * .1], [px + s * 1.35, py + s * .15], [px + s * 1.3, py + s * .5]], s * .25, s * .15), { wash: '#9C94A8', ink: SJ.ink, sw: .6 });
    paint(ellPts(px + s * .7, py - s * .2, s * .07, s * .07, 6), { wash: SJ.ink, ink: null });
  }
}
// what they fall onto: treetops (Jatayu) and brown rock (Sampati); y: the top line
function sjForest(t, o = {}) {
  const y = o.y ?? 1600;
  for (let i = 0; i < 9; i++) { boilSeed('fo' + i); const px = (o.x0 ?? -80) + i * 110, py = y + (i % 3) * 30 + hash(i) * 30, r = 90 + hash(i * 3) * 40;
    paint(ellPts(px, py, r, r * .8, 18, 4), { wash: i % 2 ? SJ.leaf : mixCol(SJ.leaf, SJ.leafDk, .4), fill: SJ.leafDk, fillOp: 50, tex: .5, ink: SJ.ink, sw: 1 });
    paint(ellPts(px - r * .3, py - r * .3, r * .3, r * .18, 10), { wash: SJ.leafLt, washOp: 200, ink: null }); }
}
function sjRocks(t, o = {}) {
  const y = o.y ?? 1650, x0 = o.x0 ?? 500;
  boilSeed('rk');
  paint([[x0 - 200, 2400], [x0 - 120, y + 90], [x0 + 40, y], [x0 + 210, y + 50], [x0 + 380, y - 30], [x0 + 560, y + 60], [x0 + 700, 2400]], { wash: SJ.stone, fill: SJ.stoneDk, fillOp: 60, tex: .6, ink: SJ.ink, sw: 1.3, curv: .2 });
  for (const [a, b] of [[[x0 + 60, y + 60], [x0 + 140, y + 180]], [[x0 + 330, y + 40], [x0 + 300, y + 160]]]) inkLine([a, b], 1, SJ.stoneDk, 'inkfine', .3);
}

// ---------- the Vindhya: Sampati's ledge and cave, the southern sea far below ----------
// o.k: 0 night .. 1 day (or 'dusk' with o.dusk 0..1), o.ledge: [x, y] the ledge top's middle (default 640, 1460);
// o.plateau: the lower plateau line where the monkeys sit (y), o.cave: draw the cave mouth
function sjVindhya(t, o = {}) {
  const k = clamp(o.k ?? 1), dk = clamp(o.dusk || 0), [lx, ly] = o.ledge || [640, 1460];
  sjSky(t, dk > 0 ? ['day', 'dusk', dk] : ['night', 'day', k], 'vsky');
  if (o.sun) o.sun();
  // the sea far below and away
  boilSeed('vsea');
  const sea = mixCol(mixCol(SJ.seaDk, SJ.sea, k), '#C86A5A', dk * .4);
  paint([[-300, 1080], [1380, 1060], [1380, 2400], [-300, 2400]], { wash: sea, fill: SJ.seaDk, fillOp: 40, tex: .4, ink: null });
  for (let i = 0; i < 6; i++) { const wx = hash(i * 4.4) * 1100, wy = 1110 + hash(i * 2.2) * 120; inkLine([[wx - 30, wy], [wx, wy - 5], [wx + 30, wy]], 1.2, mixCol(SJ.seaLt, '#FFD0A0', dk), 'inkfine', .5); }
  // far hills of the range
  boilSeed('vfar');
  paint([[-300, 1240], [60, 1100], [260, 1180], [420, 1090], [600, 1200], [1380, 1180], [1380, 2400], [-300, 2400]], { fill: mixCol(mixCol('#4A4870', '#8E86A6', k), '#B07A7A', dk * .5), fillOp: 220, bleed: .1, tex: .4, ink: null, curv: .4 });
  // the crag: a tall rock with the ledge, the cave mouth in its face
  boilSeed('vcrag');
  const crag = [[lx - 330, 2600], [lx - 300, ly + 140], [lx - 250, ly], [lx + 40, ly - 14], [lx + 220, ly - 4], [lx + 260, ly - 300], [lx + 330, ly - 520], [lx + 470, ly - 600], [lx + 700, ly - 560], [lx + 900, ly - 400], [lx + 900, 2600]];
  paint(crag, { wash: mixCol(SJ.stoneDk, SJ.stone, k), fill: SJ.stoneDk, fillOp: 60, tex: .6, ink: SJ.ink, sw: 1.4, curv: .15 });
  paint([[lx - 250, ly], [lx + 40, ly - 14], [lx + 220, ly - 4], [lx + 200, ly + 26], [lx - 240, ly + 30]], { wash: mixCol(SJ.stone, SJ.stoneLt, k), ink: null, curv: .3 });
  for (const [a, b] of [[[lx - 200, ly + 120], [lx - 100, ly + 260]], [[lx + 120, ly + 90], [lx + 160, ly + 240]], [[lx + 420, ly - 420], [lx + 500, ly - 300]]]) inkLine([a, b], 1.1, SJ.stoneDk, 'inkfine', .3);
  for (let i = 0; i < 4; i++) inkLine([[lx - 280 + i * 30, ly + 200 + i * 130], [lx + 120, ly + 230 + i * 120], [lx + 880, ly + 180 + i * 140]], 1.2, mixCol(SJ.stoneDk, SJ.ink, .2), 'inkfine', .5);   // strata
  paint([[lx + 260, ly - 300], [lx + 330, ly - 520], [lx + 470, ly - 600], [lx + 520, ly - 560], [lx + 380, ly - 470], [lx + 300, ly - 280]], { wash: mixCol(SJ.stone, SJ.stoneLt, k), washOp: 200, ink: null, curv: .3 });   // a lit face
  boilSeed('vshrub');
  if (o.cave !== false) for (const [dx, dy, r] of [[-280, -10, 46], [-240, -30, 38], [-300, -36, 30]]) paint(ellPts(lx + dx, ly + dy, r, r * .8, 12, 3), { wash: mixCol('#3E5A30', SJ.leaf, k), fill: SJ.leafDk, fillOp: 50, tex: .4, ink: SJ.ink, sw: .9 });
  if (o.cave !== false) {
    boilSeed('vcave');
    const cx = lx + 380, cy = ly;
    paint([[cx - 140, cy], [cx - 130, cy - 170], [cx - 60, cy - 260], [cx + 40, cy - 280], [cx + 120, cy - 220], [cx + 150, cy - 80], [cx + 150, cy]], { wash: mixCol(SJ.stoneDk, SJ.stone, .3), ink: SJ.ink, sw: 1.3, curv: .5 });
    paint([[cx - 110, cy], [cx - 100, cy - 150], [cx - 45, cy - 230], [cx + 35, cy - 245], [cx + 100, cy - 195], [cx + 125, cy - 70], [cx + 125, cy]], { wash: SJ.cave, ink: null, curv: .5 });
  }
  // the plateau (where the monkeys sit)
  if (o.plateau) {
    boilSeed('vplat');
    const py = o.plateau;
    paint([[-300, py], [300, py - 20], [700, py + 10], [1380, py - 10], [1380, 2600], [-300, 2600]], { wash: mixCol(SJ.stoneDk, SJ.stone, k), fill: SJ.stoneDk, fillOp: 50, tex: .5, ink: SJ.ink, sw: 1.2, curv: .3 });
    for (let i = 0; i < 7; i++) { const gx = hash(i * 3.3) * 1080, gy = py + 40 + hash(i * 5.5) * 300; for (const d of [-8, 0, 8]) inkLine([[gx + d, gy], [gx + d * 1.6, gy - 20 - Math.abs(d)]], 1, mixCol('#4E6A3E', SJ.moss, k), 'inkfine', .5); }
  }
  // moss tufts on the ledge
  boilSeed('vmoss');
  for (let i = 0; i < 4; i++) { const gx = lx - 200 + i * 120, sw2 = Math.sin(t * 1.6 + i) * 3; for (const d of [-7, 0, 7]) inkLine([[gx + d, ly - 4], [gx + d * 1.5 + sw2, ly - 26 - Math.abs(d)]], 1.1, mixCol('#3E5A30', SJ.moss, k), 'inkfine', .5); }
}

// ---------- the shore at sunset ----------
function sjShore(t, o = {}) {
  const hz = o.hz ?? 1100, dk = o.dusk ?? 1;
  sjSky(t, ['day', 'dusk', dk], 'shsky');
  if (o.sun) o.sun();
  boilSeed('shsea');
  paint([[-300, hz], [1380, hz], [1380, 2400], [-300, 2400]], { wash: mixCol(SJ.sea, '#8E5A7A', dk * .45), fill: SJ.seaDk, fillOp: 40, tex: .4, ink: null });
  // the sun's path on the water
  boilSeed('shpath');
  for (let i = 0; i < 9; i++) { const yy = hz + 30 + i * 46, w = 40 + i * 26, wob = Math.sin(t * 2 + i) * 12; paint(ellPts(540 + wob, yy, w, 6 + i, 10), { wash: '#FFD49A', washOp: 200 - i * 14, ink: null }); }
  // waves rolling in
  boilSeed('shwaves');
  for (let i = 0; i < 4; i++) { const ph = frac(t * .25 + i / 4), yy = lerp(hz + 120, (o.sandY ?? 1560) - 10, ph); inkLine([[-100, yy], [300, yy - 8], [700, yy + 4], [1180, yy - 6]], 2.2 * (1 - ph * .5), SJ.foam, 'ink', .6); }
  boilSeed('shsand');
  const sy = o.sandY ?? 1560, lap = Math.sin(t * 1.3) * 16;
  paint([[-300, sy + lap], [300, sy - 20 + lap], [800, sy + 10 + lap], [1380, sy - 14 + lap], [1380, 2600], [-300, 2600]], { wash: SJ.sand, fill: SJ.sandDk, fillOp: 50, tex: .5, ink: null, curv: .5 });
  inkLine([[-100, sy + lap], [300, sy - 20 + lap], [800, sy + 10 + lap], [1180, sy - 14 + lap]], 2.4, SJ.foam, 'ink', .6);
}

// ---------- Lanka and the ashoka grove ----------
function sjLanka(x, y, s, key = 'lk') {
  boilSeed(key + 'isle');
  paint(ellPts(x, y + s * .15, s * 1.9, s * .3, 20), { wash: SJ.isle, fill: mixCol(SJ.isle, SJ.ink, .3), fillOp: 50, tex: .4, ink: SJ.ink, sw: 1 });
  glow(x, y - s * .3, s * 1.6, '#FFD06A', .35);
  boilSeed(key + 'city');
  paint([[x - s * 1.2, y], [x - s * 1.2, y - s * .3], [x + s * 1.2, y - s * .3], [x + s * 1.2, y]], { wash: SJ.lanka, fill: SJ.lankaDk, fillOp: 50, ink: SJ.ink, sw: .9 });   // the golden wall
  for (let i = 0; i < 9; i++) inkLine([[x - s * 1.2 + i * s * .3, y - s * .3], [x - s * 1.2 + i * s * .3, y - s * .36]], 2, SJ.lankaDk, 'ink', 0);
  for (const [dx, h, w] of [[-.75, .55, .22], [-.35, .8, .2], [0, 1.1, .26], [.4, .75, .2], [.8, .6, .22]]) {
    const bx = x + dx * s;
    paint([[bx - w * s, y - s * .3], [bx - w * s, y - s * (.3 + h * .6)], [bx, y - s * (.3 + h)], [bx + w * s, y - s * (.3 + h * .6)], [bx + w * s, y - s * .3]], { wash: SJ.lanka, fill: SJ.lankaDk, fillOp: 45, ink: SJ.ink, sw: .8, curv: .2 });
    paint(ellPts(bx, y - s * (.3 + h) - s * .05, s * .03, s * .03, 6), { wash: SJ.cream, ink: null });
  }
}
function sjAshoka(x, y, s, key = 'as') {
  boilSeed(key + 'trunk');
  paint([[x - s * .12, y], [x - s * .08, y - s * .7], [x - s * .3, y - s * 1.1], [x - s * .15, y - s * 1.15], [x + s * .02, y - s * .85], [x + s * .2, y - s * 1.15], [x + s * .32, y - s * 1.08], [x + s * .1, y - s * .7], [x + s * .14, y]], { wash: SJ.bark, fill: SJ.barkDk, fillOp: 60, ink: SJ.ink, sw: 1, curv: .3 });
  boilSeed(key + 'crown');
  for (const [dx, dy, r] of [[-.45, -1.25, .42], [.1, -1.45, .5], [.55, -1.2, .4], [0, -1.05, .45]]) paint(ellPts(x + dx * s, y + dy * s, r * s, r * s * .8, 16, 3), { wash: SJ.leaf, fill: SJ.leafDk, fillOp: 50, tex: .5, ink: SJ.ink, sw: .9 });
  for (let i = 0; i < 10; i++) paint(ellPts(x + (hash(i * 2.1) - .5) * s * 1.3, y - s * (1.0 + hash(i * 3.7) * .7), s * .06, s * .06, 6), { wash: i % 2 ? SJ.ashoka : SJ.ashokaLt, ink: null });
}

// ---------- small things ----------
function sjFlame(x, y, s, age, key = 'fl') {
  boilSeed(key);
  const h = s * (1.3 + .3 * Math.sin(age * 17 + x)), w = s * .5;
  glow(x, y - h * .4, s * 2.2, SJ.flameOut, .45);
  paint([[x - w, y], [x - w * .7, y - h * .5], [x + Math.sin(age * 11 + x) * w * .35, y - h], [x + w * .7, y - h * .5], [x + w, y], [x, y + w * .4]], { wash: SJ.flame, ink: null, curv: .6 });
  paint(ellPts(x, y - h * .25, w * .45, h * .28, 8), { wash: SJ.flameIn, ink: null });
}
function sjFeather(x, y, s, rot, col, key = 'fe') {
  boilSeed(key);
  push(); translate(x, y); rotate(rot);
  paint([[0, -s], [s * .32, -s * .4], [s * .26, s * .5], [0, s * .8], [-s * .26, s * .5], [-s * .32, -s * .4]], { wash: col, ink: SJ.ink, sw: .7, curv: .6 });
  inkLine([[0, -s * .9], [0, s * .95]], .7, SJ.ink, 'inkfine', .3);
  pop();
}
function sjHeat(t, k) {
  if (k <= 0) return;
  boilSeed('heat');
  for (let i = 0; i < 6; i++) { const yy = ((hash(i * 3.1) * 1900 - t * 160) % 1900 + 1900) % 1900; paint(ribbon(Array.from({ length: 7 }, (_, j) => [hash(i) * 800 + j * 45, yy + Math.sin(j * 1.4 + t * 6 + i) * 10]), 6, 2), { wash: '#FFFFFF', washOp: 120 * k, ink: null }); }
}
function sjSpeed(t, k, key = 'sp', dir = 1) {
  if (k <= 0) return;
  boilSeed(key);
  for (let i = 0; i < 10; i++) { const x = hash(i * 5.5) * 1080, y = ((hash(i * 2.3) * 2200 + t * 2400 * dir) % 2200) - 140, L = 160 + hash(i) * 200; paint(ribbon([[x, y], [x, y - L * dir]], 7 * k, 1), { wash: '#FFFFFF', washOp: 170, ink: null }); }
}
function sjBubble(x, y, r, k, fromX, fromY, fill, key = 'bub') {
  if (k <= .01) return;
  boilSeed(key);
  const s = backOut(clamp(k));
  for (let i = 0; i < 3; i++) { const f = (i + 1) / 4, px = lerp(fromX, x, f * .8), py = lerp(fromY, y, f * .8), rr = r * (.08 + i * .05) * s; paint(ellPts(px, py, rr, rr, 10), { wash: '#FFFFFF', ink: SJ.ink, sw: .9 }); }
  const P = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, rr = r * s * (i % 2 ? 1.0 : 1.08); P.push([x + Math.cos(a) * rr * 1.1, y + Math.sin(a) * rr * .85]); }
  paint(P, { wash: '#FFFFFF', ink: SJ.ink, sw: 1.2, curv: .7 });
  if (s > .6) fill(x, y, r * s);
}
// the series marks (opening only): the pill and the source line, bottom of the safe band (screen space)
function sjPill(a = 1) {
  boilSeed('sjpill');
  paint(rrPts(64, 1440, 300, 52, 26), { wash: SJ.orange, washOp: 255 * a, ink: a < 1 ? null : SJ.ink, sw: 1 });
  letter('VALMIKI RAMAYAN', 214, 1468, 32, SJ.cream, { screen: true, ink: false, rot: 0, alpha: a, maxW: 270 });
}
function sjSource(txt, age, life = 99) {
  if (age < 0 || age > life) return;
  const a = clamp(age * 4) * (1 - seg(age, life - .25, life));
  letter(txt, 650, 1468, 30, SJ.cream, { screen: true, ink: false, rot: 0, alpha: a, stroke: SJ.ink, sw: .2, maxW: 540 });
}
