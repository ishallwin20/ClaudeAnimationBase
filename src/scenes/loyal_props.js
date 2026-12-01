// loyal_props.js: sets and props for ad 124 ("Loyal… or used?" LESSONS FROM LEGEND: Karna). Load before loyal.js.
// Pure functions of their arguments (and T for boil). The office is seen across Megha's desk: the FLOOR at y 1900,
// the DESK top at 1645 (front panel down to the floor); she sits at megha(540, 2100, 34) (seated: ground 200 below).
const LY = {
  ink: '#2A2230', cream: '#FFF5E2', gold: '#F5C542', goldDk: '#B8862E',
  wall: '#2A3350', wallDk: '#1C2238', wallDay: '#E8E2D4', wallDayDk: '#C8BEA8', ceil: '#1E2438', ceilDay: '#F2EEE4',
  winNight: '#121A34', winDay: '#BFE0F2', city: '#0C1226', cityDay: '#9EB4C8', litWin: '#FFD98A',
  desk: '#8A6A52', deskDk: '#5E4634', deskTop: '#A88466', deskDay: '#D8B88E', deskDayDk: '#A88660',
  part: '#5A6278', partDk: '#3E4458', partDay: '#9AA8B4', floor: '#3A3A48', floorDay: '#C8B89E',
  lampShade: '#2E7A4E', lampShadeDk: '#1E5236', brass: '#D2A04A', brassDk: '#8E6A2A', bulb: '#FFF2C0',
  folder: ['#E8C878', '#D8B060', '#7FA8D2', '#D2706A', '#E8C878', '#9AC08A', '#E0C070'], paper: '#FFFDF4', paperDk: '#E2DCCB',
  plant: '#4E8A4E', plantDk: '#2E5E36', pot: '#C8704A', exit: '#3EBE6A', door: '#3A4460',
  sun: '#FFD27A', sunHot: '#FFF4D0', sunOut: '#FF9A3A',
  sand: '#E2C48E', sandDk: '#B8945E', skyDay: '#9ED2EE', skyDayLo: '#FFF0D2', stand: '#B8865A', standDk: '#7E5636', canopy: '#C8323A',
  river: '#6EA8C8', riverDk: '#3E7896', dawnHi: '#F2A26A', dawnLo: '#FFE2A8', ghat: '#C8A47A', ghatDk: '#8E6E4A',
  dusk: '#5A1E2E', duskMid: '#C8402E', duskLo: '#FFB04A', earth: '#4A2A22', earthDk: '#2A1612', chariot: '#8E5A2A', chariotDk: '#5A3418',
};
const FLOOR = 1900, DESK = 1645;

// ---------------------------------------------------------------- the office
// the back of the office: wall, windows with the city, ceiling tubes (lit 0..1), a row of cubicles behind her
// o: day (0 night .. 1 day), lit (ceiling lights), clock ([h, m] on the wall at clockAt), dark (0..1 extra night)
function officeBack(key, o = {}) {
  const day = clamp(o.day || 0), lit = clamp(o.lit ?? 0);
  boilSeed(key + ' wall');
  paint(rectPts(-400, -400, W + 800, H + 800), { wash: mixCol(LY.wall, LY.wallDay, day), ink: null });
  paint(rectPts(-400, 1250, W + 800, 500), { fill: mixCol(LY.wallDk, LY.wallDayDk, day), fillOp: 120, bleed: .3, tex: .4, ink: null });
  boilSeed(key + ' windows');   // three tall windows with the skyline
  for (let i = 0; i < 4; i++) {
    const x = -120 + i * 340, y = 700, w = 260, h = 560;
    paint(rectPts(x, y, w, h), { wash: mixCol(LY.winNight, LY.winDay, day), ink: LY.ink, sw: 1.1 });
    for (let b = 0; b < 4; b++) {   // buildings
      const bx = x + 10 + b * 64, bh = 160 + hash(i * 7 + b) * 260, by = y + h - bh;
      paint(rectPts(bx, by, 54, bh), { wash: mixCol(LY.city, LY.cityDay, day), ink: null });
      if (day < .5) for (let r = 0; r < bh / 34 - 1; r++) for (let c = 0; c < 3; c++) if (hash(i * 31 + b * 7 + r * 3 + c) > .55) paint(rectPts(bx + 6 + c * 16, by + 12 + r * 34, 9, 14), { wash: LY.litWin, ink: null });
    }
    inkLine([[x + w / 2, y], [x + w / 2, y + h]], 2, LY.ink, 'ink', 0);
    if (day > .5) paint(ellPts(x + w * .7, y + 90, 40, 40, 14), { wash: '#FFF4C8', ink: null });
  }
  boilSeed(key + ' ceil');
  paint(rectPts(-400, -400, W + 800, 1000), { wash: mixCol(LY.ceil, LY.ceilDay, day), ink: null });
  inkLine([[-400, 600], [W + 400, 600]], 2, LY.ink, 'ink', 0);
  for (let i = 0; i < 4; i++) {
    const x = -60 + i * 340, on = lit > (i + .5) / 4 || (o.allLit);
    paint(rrPts(x, 560, 220, 22, 8), { wash: on ? '#FFF8DC' : '#5A6070', ink: LY.ink, sw: .8 });
    if (on) glow(x + 110, 600, 260, '#FFF2C8', .35);
  }
  if (o.clock) wallClock(o.clockAt?.[0] ?? 880, o.clockAt?.[1] ?? 960, 64, o.clock[0], o.clock[1], key + 'clk');
  if (o.plant !== false) pottedPlant(1000, 1600, 1.0, key + 'pl', day);
  if (o.mid) o.mid();   // people walking the aisle, behind the cubicles
  boilSeed(key + ' cubes');   // the cubicle partitions of the row behind her
  paint(rectPts(-400, 1480, W + 800, 200), { wash: mixCol(LY.part, LY.partDay, day), fill: mixCol(LY.partDk, LY.wallDayDk, day), fillOp: 60, tex: .5, ink: LY.ink, sw: 1 });
  for (let i = 0; i < 6; i++) inkLine([[-80 + i * 260, 1480], [-80 + i * 260, 1680]], 1.4, LY.ink, 'ink', 0);
  inkLine([[-400, 1486], [W + 400, 1486]], 3, mixCol('#8A92A8', '#E8EEF2', day), 'ink', 0);
  for (let i = 0; i < 5; i++) {   // the backs of monitors peeking over
    const x = -20 + i * 260 + 60;
    paint(rrPts(x, 1410, 110, 76, 8), { wash: '#2A2E3A', ink: LY.ink, sw: .8 });
  }
}
function wallClock(x, y, r, h, m, key) {
  boilSeed(key);
  paint(ellPts(x, y, r, r, 24), { wash: '#FFFDF4', ink: LY.ink, sw: 1.6 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; inkLine([[x + Math.cos(a) * r * .78, y + Math.sin(a) * r * .78], [x + Math.cos(a) * r * .9, y + Math.sin(a) * r * .9]], 1, LY.ink, 'inkfine', 0); }
  const am = m / 60 * TAU - Math.PI / 2, ah = (h % 12 + m / 60) / 12 * TAU - Math.PI / 2;
  inkLine([[x, y], [x + Math.cos(ah) * r * .5, y + Math.sin(ah) * r * .5]], 3, LY.ink, 'ink', 0);
  inkLine([[x, y], [x + Math.cos(am) * r * .78, y + Math.sin(am) * r * .78]], 2, LY.ink, 'ink', 0);
  paint(ellPts(x, y, 5, 5, 8), { wash: '#C8323A', ink: null });
}
function pottedPlant(x, y, s, key, day = 0) {
  boilSeed(key);
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .35, L = 150 * s * (.7 + .3 * hash(i)); paint(ribbon([[x, y - 60 * s], [x + Math.cos(a) * L * .5, y - 60 * s + Math.sin(a) * L * .6], [x + Math.cos(a) * L, y - 60 * s + Math.sin(a) * L]], 28 * s, 4 * s), { wash: mixCol(LY.plantDk, LY.plant, .4 + day * .6), ink: LY.ink, sw: .6 }); }
  paint([[x - 50 * s, y - 70 * s], [x + 50 * s, y - 70 * s], [x + 40 * s, y], [x - 40 * s, y]], { wash: LY.pot, ink: LY.ink, sw: .9 });
}
// her desk: the top (seen from just above) and the front panel down to the floor, x0..x1
function desk(x0, x1, key, day = 0) {
  boilSeed(key);
  paint([[x0 - 20, DESK - 34], [x1 + 20, DESK - 34], [x1, DESK + 12], [x0, DESK + 12]], { wash: mixCol(LY.deskTop, LY.deskDay, day), ink: LY.ink, sw: 1.2 });
  paint(rectPts(x0, DESK + 12, x1 - x0, FLOOR - DESK + 400), { wash: mixCol(LY.desk, LY.deskDay, day * .8), fill: mixCol(LY.deskDk, LY.deskDayDk, day), fillOp: 90, tex: .5, ink: LY.ink, sw: 1.2 });
  inkLine([[x0 + 30, DESK + 60], [x1 - 30, DESK + 60]], 1, mixCol(LY.deskDk, LY.deskDayDk, day), 'inkfine', 0);
  paint(rrPts((x0 + x1) / 2 - 60, DESK + 90, 120, 18, 8), { wash: LY.brass, ink: LY.ink, sw: .6 });   // the drawer pull
}
// a stack of n folders and papers on the desk at x, w wide; sway leans the top; returns the top [x, y]
function filePile(x, n, w, key, sway = 0, y0 = DESK - 20) {
  boilSeed('pile ' + key);
  let y = y0;
  for (let i = 0; i < n; i++) {
    const h = 20 + hash(i * 3.7 + x) * 16, dx = (hash(i * 1.3 + x) - .5) * w * .14 + sway * i * i * .6, c = LY.folder[(i + Math.floor(x)) % LY.folder.length];
    paint(rectPts(x - w / 2 + dx + 6, y - h + 4, w - 4, h - 6), { wash: LY.paper, ink: null });   // the paper inside, peeking
    paint(rectPts(x - w / 2 + dx, y - h, w, h, 1), { wash: c, fill: mixCol(c, LY.ink, .3), fillOp: 50, tex: .4, ink: LY.ink, sw: .7 });
    inkLine([[x - w / 2 + dx + 8, y - h * .45], [x + w / 2 + dx - 30, y - h * .45]], .6, mixCol(c, LY.ink, .4), 'inkfine', 0);
    y -= h;
  }
  return [x + sway * n * n * .6, y];
}
// the banker's lamp at (x, DESK): a green glass shade on a brass stem; on 0..1; returns the bulb [x, y]
function deskLamp(x, s, key, on = 1, y0 = DESK - 16) {
  boilSeed(key);
  paint(ellPts(x, y0, 70 * s, 16 * s, 16), { wash: LY.brass, fill: LY.brassDk, fillOp: 70, ink: LY.ink, sw: 1 });
  paint(rectPts(x - 6 * s, y0 - 170 * s, 12 * s, 170 * s), { wash: LY.brass, ink: LY.ink, sw: .8 });
  const by = y0 - 190 * s;
  if (on > 0) { glow(x, by + 40 * s, 360 * s, '#FFD27A', .75 * on); glow(x, by + 20 * s, 120 * s, '#FFF2C0', .8 * on); }
  paint([[x - 110 * s, by + 26 * s], [x - 80 * s, by - 34 * s], [x + 80 * s, by - 34 * s], [x + 110 * s, by + 26 * s]], { wash: LY.lampShade, fill: LY.lampShadeDk, fillOp: 70, tex: .4, ink: LY.ink, sw: 1, curv: .2 });
  paint(ellPts(x - 30 * s, by - 18 * s, 34 * s, 8 * s, 10), { wash: '#7ACB9A', washOp: 160, ink: null });
  if (on > 0) paint(ellPts(x, by + 30 * s, 60 * s, 9 * s, 12), { wash: LY.bulb, washOp: 255 * on, ink: null });
  return [x, by + 32 * s];
}
function coffeeMug(x, s, key, y0 = DESK - 18) {
  boilSeed(key);
  paint(ellPts(x + 30 * s, y0 - 30 * s, 16 * s, 18 * s, 12), { ink: LY.ink, sw: 1.4 });
  paint(rrPts(x - 28 * s, y0 - 70 * s, 56 * s, 70 * s, 8 * s), { wash: '#F4EEE2', ink: LY.ink, sw: 1 });
  paint(ellPts(x, y0 - 70 * s, 28 * s, 6 * s, 12), { wash: '#4A2A1E', ink: LY.ink, sw: .6 });
  for (let i = 0; i < 2; i++) { const ph = frac(T * .5 + i * .5); inkLine([[x - 6 + i * 12, y0 - 80 * s - ph * 60 * s], [x - 12 + i * 12 + Math.sin(T * 3 + i) * 8, y0 - 100 * s - ph * 60 * s], [x - 4 + i * 12, y0 - 120 * s - ph * 60 * s]], .8, '#C8C0B8', 'inkfine', .6); }
}
// the back of her monitor (it faces her), with a sticky note or two
function monitorBack(x, s, key, day = 0) {
  boilSeed(key);
  paint(rectPts(x - 16 * s, DESK - 90 * s, 32 * s, 80 * s), { wash: '#3A3E4A', ink: LY.ink, sw: .8 });
  paint(rrPts(x - 150 * s, DESK - 300 * s, 300 * s, 210 * s, 12 * s), { wash: mixCol('#2E323E', '#C8CCD2', day), fill: '#1E222C', fillOp: 40, ink: LY.ink, sw: 1.1 });
  glow(x, DESK - 200 * s, 200 * s, '#8AC8FF', .25 * (1 - day));
  for (const [dx, dy, c] of [[-120, -290, '#FFE27A'], [100, -290, '#FF9AB8']]) paint(rectPts(x + dx * s, DESK + dy * s, 44 * s, 44 * s), { wash: c, ink: LY.ink, sw: .5 });
}
// her office chair's back, behind her (draw before megha)
function chairBack(x, y, s, key) {
  boilSeed(key);
  paint(rrPts(x - 150 * s, y - 330 * s, 300 * s, 380 * s, 60 * s), { wash: '#2A2A36', fill: '#16161E', fillOp: 60, tex: .4, ink: LY.ink, sw: 1 });
}
// a thought bubble at (x, y), size s, pop k, its tail toward `tail`; inner(x, y, s) draws inside it
function thought(x, y, s, k, tail, key, inner) {
  if (k <= 0) return;
  boilSeed(key);
  for (let i = 0; i < 3; i++) { const q = (i + 1) / 4; paint(ellPts(lerp(tail[0], x, q), lerp(tail[1], y + s * .55, q), s * .05 * (i + 1) * k, s * .05 * (i + 1) * k, 10), { wash: LY.cream, ink: LY.ink, sw: .8 }); }
  push(); translate(x, y); scale(backOut(clamp(k)));
  paint(ellPts(0, 0, s * .6, s * .5, 26, s * .02), { wash: LY.cream, ink: LY.ink, sw: 1.2 });
  pop();
  if (k > .5) inner(x, y, s * backOut(clamp(k)));
}
function iconExit(x, y, s, key) {   // a door ajar with a green EXIT sign and an arrow
  boilSeed(key);
  paint(rectPts(x - s * .2, y - s * .2, s * .34, s * .5), { wash: '#FFF8D8', ink: LY.ink, sw: .8 });
  paint([[x - s * .2, y - s * .2], [x + s * .06, y - s * .14], [x + s * .06, y + s * .36], [x - s * .2, y + s * .3]], { wash: LY.door, ink: LY.ink, sw: .8 });
  paint(rrPts(x - s * .26, y - s * .4, s * .46, s * .14, s * .03), { wash: LY.exit, ink: LY.ink, sw: .6 });
  letter('EXIT', x - s * .03, y - s * .33, s * .1, '#FFFFFF', { ink: false, rot: 0 });
  inkLine([[x + s * .2, y + s * .05], [x + s * .38, y + s * .05]], 3, LY.exit, 'ink', 0);
  paint([[x + s * .36, y - s * .03], [x + s * .46, y + s * .05], [x + s * .36, y + s * .13]], { wash: LY.exit, ink: null });
}
function iconChain(x, y, s, key) {   // a heart chained to a desk with a padlock
  boilSeed(key);
  paint(rectPts(x - s * .4, y + s * .18, s * .8, s * .14), { wash: LY.deskTop, ink: LY.ink, sw: .8 });
  for (let i = 0; i < 4; i++) paint(ellPts(x - s * .02 + i * s * .07, y + s * .12 - i * s * .07, s * .05, s * .03, 10, 0, -.8), { ink: '#8A8A98', sw: 1.4 });
  const hx = x + s * .2, hy = y - s * .14, r = s * .12;
  paint([[hx, hy + r * 1.3], [hx - r * 1.3, hy - r * .1], [hx - r * .9, hy - r * .9], [hx, hy - r * .5], [hx + r * .9, hy - r * .9], [hx + r * 1.3, hy - r * .1]], { wash: '#D2304A', ink: LY.ink, sw: .8, curv: .5 });
  paint(rrPts(x - s * .14, y - s * .02, s * .14, s * .12, s * .02), { wash: LY.gold, ink: LY.ink, sw: .6 });
  paint(ellPts(x - s * .07, y - s * .04, s * .05, s * .05, 10), { ink: LY.ink, sw: 1 });
}
// loose sheets flying from (cx, cy), age seconds after the burst
function paperFly(cx, cy, age, key, n = 9, spread = 1) {
  if (age < 0 || age > 2.4) return;
  boilSeed(key);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * (.1 + .8 * hash(i * 2.1)), v = (380 + 300 * hash(i)) * spread, x = cx + Math.cos(a) * v * age + Math.sin(age * 6 + i) * 30, y = cy + Math.sin(a) * v * age + 260 * age * age;
    push(); translate(x, y); rotate(age * (3 + i) * (i % 2 ? 1 : -1));
    paint(rectPts(-26, -34, 52, 68), { wash: LY.paper, fill: LY.paperDk, fillOp: 50, ink: LY.ink, sw: .6 });
    for (let k = 0; k < 4; k++) inkLine([[-18, -22 + k * 12], [16, -22 + k * 12]], .4, '#9A96A8', 'inkfine', 0);
    pop();
  }
}
// the ball of sunlight that comes out of the lamp: (x, y), radius r, strength k
function sunBall(x, y, r, k, key) {
  if (k <= 0) return;
  boilSeed(key);
  glow(x, y, r * 5, LY.sunOut, .7 * k);
  glow(x, y, r * 2.4, LY.sun, .9 * k);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + T * .8, w = .1; paint([[x + Math.cos(a - w) * r * 1.05, y + Math.sin(a - w) * r * 1.05], [x + Math.cos(a) * r * (2 + (i % 2) * .6), y + Math.sin(a) * r * (2 + (i % 2) * .6)], [x + Math.cos(a + w) * r * 1.05, y + Math.sin(a + w) * r * 1.05]], { wash: LY.sun, washOp: 200 * k, ink: null }); }
  paint(ellPts(x, y, r, r, 24), { wash: LY.sunHot, washOp: 255 * k, ink: null });
  glow(x, y, r * 1.2, '#FFFFFF', .8 * k);
}
// a sheet of paper lying flat-ish with a title on it (the resignation letter)
function letterSheet(x, y, s, rot, key, title = 'RESIGNATION') {
  boilSeed(key);
  push(); translate(x, y); rotate(rot);
  paint(rectPts(-s * .38, -s * .5, s * .76, s), { wash: LY.paper, fill: LY.paperDk, fillOp: 40, ink: LY.ink, sw: .9 });
  for (let k = 0; k < 6; k++) inkLine([[-s * .28, -s * .18 + k * s * .1], [s * .28 - (k === 5 ? s * .3 : 0), -s * .18 + k * s * .1]], .6, '#9A96A8', 'inkfine', 0);
  pop();
  letter(title, x, y - s * .34, s * .11, '#2A2230', { ink: false, rot, font: `700 ${Math.round(s * .11)}px Poppins` });
}

// ---------------------------------------------------------------- the flashback
// the brown edge of an old memory (screen space; call after camEnd)
function flashEdge(k = 1, key = 'fe') {
  if (k <= 0) return;
  boilSeed(key);
  for (const [d, op] of [[0, 170], [34, 90]]) for (const [x, y, w, h] of [[-60, -60 + d, W + 120, 100], [-60, H - 40 - d, W + 120, 100], [-60 + d, -60, 100, H + 120], [W - 40 - d, -60, 100, H + 120]]) paint(rectPts(x, y, w, h, 6), { wash: '#3A2418', washOp: op * k, ink: null });
}
const CROWD_SKIN = ['#C68A60', '#E2B08A', '#8C5A3C', '#D49A6E', '#A8704A', '#F0C29E'];
const CROWD_SHIRT = ['#3E7AB8', '#D8B03A', '#7A3E8A', '#4E9A6E', '#C85A3A', '#E8E0D0', '#5A5A6E', '#D2608A'];
// one person in a crowd: (x, y) the base of the shoulders, s the head radius; o: skin, hair, shirt, mood ('cheer' |
// 'flat' | 'frown' | 'side' | 'shock' | 'laugh'), back, turban (a colour), dupatta, look
function crowdPerson(x, y, s, o = {}, key = 'cp') {
  boilSeed('crowd ' + key);
  const sk = o.skin || '#C68A60', hair = o.hair || '#2A2020', INK = LY.ink, sw = clamp(s / 30, .5, 1.3);
  y += o.bob || 0;
  paint(ellPts(x, y + s * .9, s * 1.55, s * 1.2, 18), { wash: o.shirt || '#3E7AB8', ink: INK, sw });
  if (o.dupatta) paint(ribbon([[x - s * 1.2, y + s * .2], [x, y - s * .1], [x + s * 1.1, y + s * .5]], s * .45, s * .4), { wash: o.dupatta, ink: INK, sw: sw * .7 });
  paint(ellPts(x, y - s * .55, s, s * 1.05, 18, s * .03), { wash: sk, ink: INK, sw });
  if (o.back) { paint(ellPts(x, y - s * .7, s * 1.02, s * .95, 18), { wash: hair, ink: INK, sw }); if (o.turban) paint(ellPts(x, y - s * 1.2, s * 1.0, s * .55, 14), { wash: o.turban, ink: INK, sw }); return; }
  if (o.turban) paint([[x - s * 1.02, y - s * .85], [x - s * .9, y - s * 1.55], [x, y - s * 1.85], [x + s * .9, y - s * 1.55], [x + s * 1.02, y - s * .85], [x, y - s * 1.1]], { wash: o.turban, ink: INK, sw: sw * .8, curv: .4 });
  else paint([[x - s * 1.0, y - s * .55], [x - s * .9, y - s * 1.25], [x, y - s * 1.65], [x + s * .9, y - s * 1.25], [x + s * 1.0, y - s * .55], [x + s * .55, y - s * 1.05], [x - s * .5, y - s * 1.1]], { wash: hair, ink: INK, sw: sw * .8, curv: .4 });
  const m = o.mood || 'flat', lx = (o.look || 0) * s * .15;
  for (const e of [-1, 1]) {
    const ex = x + e * s * .38 + lx, ey = y - s * .6;
    if (m === 'cheer' || m === 'laugh') inkLine([[ex - s * .16, ey + s * .05], [ex, ey - s * .1], [ex + s * .16, ey + s * .05]], sw * 1.1, INK, 'ink', .5);
    else if (m === 'side') { paint(ellPts(ex, ey, s * .2, s * .14, 10), { wash: '#FFF8EC', ink: INK, sw: sw * .5 }); paint(ellPts(ex + s * .1 * (o.look || 1), ey, s * .08, s * .1, 8), { wash: INK, ink: null }); inkLine([[ex - s * .22, ey - s * .1], [ex + s * .22, ey - s * .1]], sw * .9, INK, 'ink', 0); }
    else if (m === 'shock') { paint(ellPts(ex, ey, s * .2, s * .22, 10), { wash: '#FFF8EC', ink: INK, sw: sw * .5 }); paint(ellPts(ex, ey, s * .07, s * .08, 8), { wash: INK, ink: null }); }
    else paint(ellPts(ex, ey, s * .08, s * .11, 8), { wash: INK, ink: null });
  }
  const my = y - s * .15;
  if (m === 'cheer' || m === 'laugh') paint(ellPts(x + lx, my, s * .3, s * .22 + s * .1 * Math.abs(Math.sin(T * 9 + x)), 12), { wash: '#5A1E2A', ink: INK, sw: sw * .6 });
  else if (m === 'shock') paint(ellPts(x + lx, my + s * .05, s * .12, s * .16, 10), { wash: '#5A1E2A', ink: INK, sw: sw * .6 });
  else if (m === 'frown') inkLine([[x - s * .25 + lx, my + s * .08], [x + lx, my - s * .05], [x + s * .25 + lx, my + s * .08]], sw, INK, 'ink', .5);
  else inkLine([[x - s * .25 + lx, my], [x + s * .25 + lx, my]], sw, INK, 'ink', 0);
}
// the tournament ground at Hastinapura: a bright sky, raised stands of people under red canopies, the sand arena
function arenaSet(key, mood = 'flat', gy = 1700) {
  boilSeed(key + ' sky');
  paint(rectPts(-400, -400, W + 800, H + 800), { wash: LY.skyDay, ink: null });
  paint(rectPts(-400, 700, W + 800, 700), { fill: LY.skyDayLo, fillOp: 220, bleed: .3, tex: .4, ink: null });
  boilSeed(key + ' stands');
  paint(rectPts(-400, 1000, W + 800, 520), { wash: LY.stand, fill: LY.standDk, fillOp: 60, tex: .5, ink: LY.ink, sw: 1 });
  for (let i = 0; i < 4; i++) inkLine([[-400, 1100 + i * 110], [W + 400, 1100 + i * 110]], 1.2, LY.standDk, 'ink', 0);
  for (let i = 0; i < 5; i++) {   // canopies on poles, with pennants
    const x = -60 + i * 300;
    inkLine([[x, 760], [x, 1100]], 3, LY.standDk, 'ink', 0);
    paint([[x - 150, 820], [x, 740], [x + 150, 820], [x + 150, 860], [x - 150, 860]], { wash: i % 2 ? LY.canopy : '#E8A02E', ink: LY.ink, sw: 1 });
    for (let k = 0; k < 5; k++) paint([[x - 150 + k * 60, 860], [x - 120 + k * 60, 860], [x - 135 + k * 60, 890]], { wash: i % 2 ? '#E8A02E' : LY.canopy, ink: null });
    const wv = Math.sin(T * 4 + i) * 6;
    paint([[x, 740], [x + 70, 752 + wv], [x, 770]], { wash: '#F4EEE2', ink: LY.ink, sw: .6 });
  }
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) {
    const id = r * 9 + i, x = -20 + i * 140 + (r % 2) * 70, y = 1080 + r * 110;
    crowdPerson(x, y, 26, { skin: CROWD_SKIN[id % 6], shirt: CROWD_SHIRT[id % 8], turban: id % 3 === 0 ? ['#E8A02E', '#F4EEE2', '#C8323A'][id % 3 === 0 ? (id / 3) % 3 : 0] : null, dupatta: id % 5 === 2 ? '#D2608A' : null, mood: typeof mood === 'function' ? mood(id) : mood, bob: -Math.abs(Math.sin(T * 3 + id)) * 4 }, key + id);
  }
  boilSeed(key + ' sand');
  paint(rectPts(-400, 1500, W + 800, 1000), { wash: LY.sand, fill: LY.sandDk, fillOp: 60, tex: .6, ink: null });
  inkLine([[-400, 1504], [W + 400, 1504]], 2, LY.sandDk, 'ink', 0);
  for (let i = 0; i < 8; i++) inkLine([[hash(i) * W - 60, 1600 + hash(i * 3) * 400], [hash(i) * W + 60, 1600 + hash(i * 3) * 400]], .8, LY.sandDk, 'inkfine', .3);
}
// a chariot from the side, facing screen right: (x, y) the ground under the wheel, s its size; sink 0..1 sinks the
// wheel into the earth and tips the box; col for the box (gold for Krishna's, dark for Karna's at dusk)
function chariot(x, y, s, key, o = {}) {
  boilSeed(key);
  const sink = clamp(o.sink || 0), tilt = -sink * .14, wy = y + sink * s * .3, col = o.col || LY.chariot, dk = o.dk || LY.chariotDk;
  push(); translate(x, wy); rotate(tilt);
  paint([[-s * .9, -s * .9], [-s * .7, -s * .62], [s * .55, -s * .62], [s * .75, -s * .82], [s * .9, -s * .62], [s * .9, -s * .3], [-s * .9, -s * .3]], { wash: col, fill: dk, fillOp: 70, tex: .5, ink: LY.ink, sw: 1.2, curv: .1 });
  for (let i = 0; i < 4; i++) paint(ellPts(-s * .6 + i * s * .4, -s * .46, s * .07, s * .07, 10), { wash: LY.gold, ink: LY.ink, sw: .5 });
  inkLine([[s * .75, -s * .5], [s * 1.6, -s * .42]], 3, dk, 'ink', 0);   // the pole
  inkLine([[-s * .8, -s * .62], [-s * .82, -s * 1.5]], 3, dk, 'ink', 0);   // the flagstaff
  const fw = Math.sin(T * 4) * s * .05;
  paint([[-s * .82, -s * 1.5], [-s * .4, -s * 1.42 + fw], [-s * .82, -s * 1.28]], { wash: o.flag || '#E8A02E', ink: LY.ink, sw: .6 });
  pop();
  push(); translate(x, wy); rotate(T * (o.spin || 0));
  paint(ellPts(0, -s * .32, s * .34, s * .34, 24), { ink: LY.ink, sw: 2.2 });
  paint(ellPts(0, -s * .32, s * .3, s * .3, 24), { ink: o.wheel || LY.gold, sw: 2.6 });
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; inkLine([[0, -s * .32], [Math.cos(a) * s * .3, -s * .32 + Math.sin(a) * s * .3]], 1.6, o.wheel || LY.gold, 'ink', 0); }
  paint(ellPts(0, -s * .32, s * .06, s * .06, 10), { wash: LY.gold, ink: LY.ink, sw: .6 });
  pop();
  if (sink > 0) { boilSeed(key + ' mud'); paint(ellPts(x, y + 4, s * .5, s * .08, 16), { wash: LY.earthDk, ink: null }); }
}
// the road outside Hastinapura: a morning sky, the city wall far off, trees
function roadSet(key) {
  boilSeed(key);
  paint(rectPts(-400, -400, W + 800, H + 800), { wash: '#A8D4EC', ink: null });
  paint(rectPts(-400, 900, W + 800, 600), { fill: '#FFF0D2', fillOp: 200, bleed: .3, tex: .4, ink: null });
  boilSeed(key + ' wall');
  paint(rectPts(-400, 1180, W + 800, 160), { wash: '#C8A47A', fill: '#A8845A', fillOp: 50, tex: .5, ink: LY.ink, sw: 1 });
  for (let i = 0; i < 16; i++) paint(rectPts(-380 + i * 110, 1150, 60, 34), { wash: '#C8A47A', ink: LY.ink, sw: .8 });
  for (const gx of [260, 820]) { paint([[gx - 70, 1340], [gx - 70, 1080], [gx, 1000], [gx + 70, 1080], [gx + 70, 1340]], { wash: '#D8B48A', ink: LY.ink, sw: 1 }); paint(ellPts(gx, 1000, 30, 30, 12), { wash: LY.gold, ink: LY.ink, sw: .6 }); }
  boilSeed(key + ' ground');
  paint(rectPts(-400, 1330, W + 800, 1000), { wash: '#B8A070', fill: '#8E7A4E', fillOp: 60, tex: .6, ink: null });
  for (const [x, s] of [[-40, 1.2], [1100, 1.1]]) { paint(rectPts(x - 18 * s, 1000, 36 * s, 340), { wash: '#5A3A22', ink: LY.ink, sw: .8 }); for (let j = 0; j < 4; j++) paint(ellPts(x + (hash(j + x) - .5) * 160, 940 + j * 50, 140 * s, 90 * s, 14, 4), { wash: j % 2 ? '#3E7A3E' : '#4E8E46', ink: LY.ink, sw: .6 }); }
}
// the Ganga at dawn: a rose-gold sky, the river, a ghat's steps in front
function gangaDawn(key) {
  boilSeed(key);
  paint(rectPts(-400, -400, W + 800, H + 800), { wash: LY.dawnHi, ink: null });
  paint(rectPts(-400, 800, W + 800, 600), { fill: LY.dawnLo, fillOp: 230, bleed: .3, tex: .4, ink: null });
  glow(540, 1260, 700, '#FFE0A0', .6);
  boilSeed(key + ' river');
  paint(rectPts(-400, 1300, W + 800, 360), { wash: LY.river, fill: LY.riverDk, fillOp: 70, tex: .5, ink: null });
  for (let i = 0; i < 10; i++) { const x = hash(i) * W, y = 1340 + hash(i * 3) * 280, ph = Math.sin(T * 2 + i) * 20; inkLine([[x - 60 + ph, y], [x + 60 + ph, y]], 1.4, '#FFE8B8', 'inkfine', .3); }
  paint(rectPts(-400, 1280, W + 800, 40), { wash: '#8EB48E', ink: null });
  boilSeed(key + ' ghat');
  for (let i = 0; i < 6; i++) paint(rectPts(-400, 1640 + i * 60, W + 800, 64), { wash: i % 2 ? LY.ghat : mixCol(LY.ghat, '#FFFFFF', .15), fill: LY.ghatDk, fillOp: 40, tex: .5, ink: LY.ink, sw: .8 });
}
// Kurukshetra at sunset: a blood-red sky, a huge low sun, smoke, the dark earth
function kuruSunset(key, k = 1, sy = 900) {
  boilSeed(key);
  paint(rectPts(-400, -400, W + 800, H + 800), { wash: LY.dusk, ink: null });
  paint(rectPts(-400, 700, W + 800, 800), { fill: LY.duskMid, fillOp: 220, bleed: .3, tex: .4, ink: null });
  paint(rectPts(-400, 1150, W + 800, 400), { fill: LY.duskLo, fillOp: 200, bleed: .3, tex: .4, ink: null });
  glow(540, sy, 800, '#FF8A3A', .7 * k);
  paint(ellPts(540, sy, 200, 200, 32), { wash: '#FFD27A', ink: null });
  glow(540, sy, 300, '#FFF0C0', .8 * k);
  boilSeed(key + ' smoke');
  for (let i = 0; i < 6; i++) paint(ellPts(hash(i) * W, 1350 + hash(i * 2) * 120, 200, 50, 14, 6), { wash: '#3A1A22', washOp: 120, ink: null });
  boilSeed(key + ' earth');
  paint(rectPts(-400, 1480, W + 800, 1000), { wash: LY.earth, fill: LY.earthDk, fillOp: 70, tex: .6, ink: null });
  for (let i = 0; i < 6; i++) { const x = hash(i * 5) * W; inkLine([[x, 1500 + hash(i) * 200], [x + 30, 1440 + hash(i) * 200]], 2, '#1A0E10', 'ink', 0); }   // broken arrows in the earth
}

// ---------------------------------------------------------------- the series mark
// "LESSONS FROM LEGEND" (owner, 29 Nov 2026) in an orange pill with the episode's legend under it (screen space)
function lflTag(sub, a = 1, x = 300, y = 1418, k = 1) {
  if (a <= 0) return;
  boilSeed('lfl tag');
  push(); translate(x, y); scale(k);
  paint(rrPts(-232, -30, 464, 60, 30), { wash: HSK.orange, washOp: 255 * a, ink: a < 1 ? null : HSK.ink, sw: 1.2 });
  pop();
  letter('LESSONS FROM LEGEND', x, y + 2 * k, 31 * k, HSK.cream, { screen: true, font: `700 ${Math.round(31 * k)}px Poppins`, ink: false, rot: 0, alpha: a, maxW: 430 * k });
  letter(sub, x, y + 62 * k, 50 * k, LY.gold, { screen: true, stroke: LY.ink, sw: .2, ink: false, rot: -.02, alpha: a });
}
