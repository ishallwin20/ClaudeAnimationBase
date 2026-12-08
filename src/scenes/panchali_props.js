// panchali_props.js: sets, props and cast looks for ad 134 ("She started a fitness page. Her family wasn't ready."
// LESSONS FROM LEGEND: Draupadi). Load before panchali.js. Pure functions of their arguments (and T for boil).
// Floor line of the modern rooms: FL (world y).
const PC = {
  ink: '#2A2230', cream: '#FFF5E2', gold: '#F5C542', goldDk: '#B8862E', goldLt: '#FFE69A',
  // the house
  wall: '#BFE2CC', wallDk: '#94C4A8', tile: '#EFE6D2', tileDk: '#D2C6AE', almirah: '#B8C0C8', almirahDk: '#8A94A0', wood: '#A8784E', woodDk: '#7A5232',
  curtain: '#E8862E', curtainDk: '#B85E18', curtainPat: '#FFE08A', mat: '#7A5AC8', matDk: '#5A3E9A',
  // the bedroom
  bedWall: '#F2D2C2', bedWallDk: '#DCB2A0', sheet: '#F6E6A8', sheetDk: '#D8C07A', sheetPat: '#E2607A',
  // the kitchen
  ktile: '#8EC4E0', ktileDk: '#6AA2C4', kwall: '#F4EAD6', steel: '#D2D6DE', steelDk: '#9AA2AE', clay: '#B8643A', clayDk: '#86401E', clayLt: '#D88A5A',
  // fire
  fire: '#FFB43A', fireIn: '#FFF0B0', fireOut: '#FF5A1E', fireDeep: '#D2281E', ember: '#FFE08A',
  // the balcony
  sky: '#A8D8F0', skyLo: '#F6E8C8', nbWall: '#F2B8C6', nbWallDk: '#D2909E', rail: '#3A4A5A', myWall: '#F2E0B0', myWallDk: '#D8C08A',
  // the gym
  gymWall: '#3A3E4A', gymWallDk: '#262A34', gymFloor: '#1E2026', mirror: '#A8C0D0', rack: '#5A5E6A', plate: '#2A2A30', neon: '#F15A24',
  // the legend
  hall: '#7A2236', hallDk: '#561626', pillar: '#E8C46A', pillarDk: '#B8903A', floor: '#C8945A', floorDk: '#A0703E',
  dusk: '#F29A5A', duskLo: '#FFD49A', field: '#C8A46A', fieldDk: '#A0804A', smoke: '#8A7A7A',
};
const FL = 1660;

// ---------------------------------------------------------------- the cast
// Shanvi: Megha's rig (office.js): wheat skin, sindoor, glass bangles; 'gym' (a coral tee, navy 3/4 track pants, a
// ponytail) or 'saree' (turquoise cotton, a mustard border, a maroon blouse, a low bun, a mangalsutra)
const SHANVI_PAL = { skin: '#D9A074', skinDk: '#B87A50', skinLt: '#F2C49A', saree: '#2E9AA0', sareeDk: '#1E7078', sareeLt: '#6CC8C8', border: '#E8B43A', blouse: '#8E2A3E', blouseDk: '#661A2C' };
const SHANVI_BASE = { seed: 4, specs: false, sindoor: true, bangles: ['#C8283A', '#2E8A4A'], pal: SHANVI_PAL };
function shanvi(x, y, u, o = {}) {
  const look = o.look === 'saree' ? { dress: 'saree', hair: 'low', mangalsutra: true } : { dress: 'gym', capri: true, hair: 'pony' };
  return megha(x, y, u, { boilKey: 'shanvi', ...SHANVI_BASE, ...look, ...o, pal: { ...SHANVI_PAL, ...(o.pal || {}) } });
}
// Ravi: the boss's rig (office.js) as a small-town husband: no blazer, no tie, a light-blue checked shirt, a thin moustache
const RAVI_PAL = { shirt: '#A8D0EE', shirtDk: '#7EA8CC', check: '#6A96C4', trouser: '#4A4650', trouserDk: '#32303A', grey: '#1E1A20', skin: '#C88E62', skinDk: '#A46A40', skinLt: '#E6B088', shoe: '#5A3A28' };
function ravi(x, y, u, o = {}) { return boss(x, y, u, { boilKey: 'ravi', seed: 6, blazer: false, tie: false, belly: .2, ...o, pal: { ...RAVI_PAL, ...(o.pal || {}) } }); }
// the saas: Parvati's rig as an older woman: a maroon saree, its pallu over her head, grey hair, no mukut
const SAAS_PAL = { skin: '#D8A07A', skinDk: '#B47A56', skinLt: '#F0C29C', saree: '#8E2438', sareeDk: '#621628', sareeLt: '#B84A5E', blouse: '#5E1A2A', blouseDk: '#40101C',
  veil: '#8E2438', veilDk: '#621628', hair: '#8E8894', hairLt: '#C8C4CC', gold: '#E2B040', goldDk: '#A87A1C', goldLt: '#F6D88A', bangle: '#E2B040', lip: '#A85A5A', specs: '#5A3A22' };
// her face: broad and heavy-jawed, low stern brows, narrow eyes, thin lips, a big bindi, round specs, the years on her face
const SAAS_FACE = { w: 1.08, chin: 1.06, taper: -.16, brow: 'stern', eyeH: .7, iris: .85, lid: true, nose: 'broad', lips: 'thin', bindi: 1.9, age: 1, specs: 'round', nath: false, tikka: false };
function saas(x, y, u, o = {}) { return parvati(x, y, u, { boilKey: 'saas', seed: 9, crown: false, veil: 1, face: SAAS_FACE, col: SAAS_PAL.skin, dk: SAAS_PAL.skinDk, lt: SAAS_PAL.skinLt, ...o, pal: { ...SAAS_PAL, ...(o.pal || {}) } }); }
// the aunties next door: Parvati's rig in loud sarees
const AUNTY_PALS = [
  { skin: '#E0A882', skinDk: '#BE8460', skinLt: '#F6CCA8', saree: '#D2387A', sareeDk: '#A0245A', sareeLt: '#F27AA8', blouse: '#2E8A6A', blouseDk: '#1E6A4E', bangle: '#E8B43A', lip: '#B0205A' },
  { skin: '#C8906A', skinDk: '#A46C48', skinLt: '#E6B490', saree: '#E2A42E', sareeDk: '#B87A18', sareeLt: '#F6CA6A', blouse: '#6A3A9A', blouseDk: '#4A2A72', bangle: '#C8283A', specs: '#8E2A5E' },
];
// two different gossips: a round, chubby one with a bouffant, gajra, high plucked brows, a big bindi and a mole; a long-faced
// thin one with cat-eye specs, a tilak bindi and a tight bun
const AUNTY_FACES = [
  { w: 1.12, chin: .95, taper: -.22, brow: 'thin', eyeW: .95, eyeH: 1.45, iris: 1.12, lips: 'full', bindi: 2.1, mole: [1.0, -17.95], hair: 'puff', gajra: true, part: .7, tikka: false },
  { w: .92, chin: 1.14, taper: .14, brow: 'stern', eyeH: .85, lid: true, nose: 'long', lips: 'thin', bindi: 'tilak', hair: 'bun', nath: false, specs: 'cat', tikka: false },
];
function aunty(i, x, y, u, o = {}) { const pal = AUNTY_PALS[i % 2]; return parvati(x, y, u, { boilKey: 'aunty' + i, seed: 11 + i, crown: false, face: AUNTY_FACES[i % 2], col: pal.skin, dk: pal.skinDk, lt: pal.skinLt, ...o, pal: { ...pal, ...(o.pal || {}) } }); }
// their son: Aarav's rig in a yellow tee
function kid(x, y, u, o = {}) { return aarav(x, y, u, { boilKey: 'kid', seed: 3, ...o, pal: { tee: '#F2C14A', teeDk: '#C8962A', teeLt: '#FFE08A', cuff: '#2E8AC8', cuffDk: '#1E6A9A', star: '#E2304A', ...(o.pal || {}) } }); }

// Draupadi: Parvati's rig with dusky skin (Krishnaa), a flame-red silk saree with a heavy gold border, a gold blouse,
// a queen's mukut, long open hair behind her; ring: 0..1 a ring of fire behind her
const DRAU_PAL = { skin: '#A8704A', skinDk: '#84522E', skinLt: '#C8906A', saree: '#D2282E', sareeDk: '#9A1820', sareeLt: '#F05A4A', blouse: '#E8A42E', blouseDk: '#B8781A',
  gold: '#F5C542', goldDk: '#B8862E', goldLt: '#FFE69A', hair: '#140E14', hairLt: '#3A2E3A', sindoor: '#D2283A', bangle: '#F5C542', lip: '#8E3438', ink: '#2A1418' };
const DRAU_SKIN = { col: DRAU_PAL.skin, dk: DRAU_PAL.skinDk, lt: DRAU_PAL.skinLt };
const drauCrown = (u, sw, C) => {   // a tall gold mukut with three points and a ruby
  const P = pts => U(pts, u);
  paint(P([[-2.0, -22.4], [2.0, -22.4], [1.7, -23.6], [1.1, -23.4], [.7, -24.6], [.3, -24.2], [0, -25.4], [-.3, -24.2], [-.7, -24.6], [-1.1, -23.4], [-1.7, -23.6]]), { wash: C.gold, fill: C.goldDk, fillOp: 60, tex: .5, ink: C.ink, sw: sw * .6, curv: .1 });
  paint(ellPts(0, -23.3 * u, .32 * u, .38 * u, 10), { wash: '#D2283A', ink: C.ink, sw: sw * .35 });
  for (const s of [-1, 1]) paint(ellPts(s * 1.1 * u, -22.95 * u, .18 * u, .18 * u, 8), { wash: '#2E9C6A', ink: null });
  inkLine(P([[-2.0, -22.55], [2.0, -22.55]]), sw * .9, C.goldDk, 'ink', 0);
};
const drauHair = (u, sw) => {   // long open hair behind her, to the hips, stirring in the fire's air
  const P = pts => U(pts, u), w = Math.sin(T * 1.4) * .25;
  paint(P([[-2.9, -22.0], [-3.9, -19.0], [-4.2 + w, -15.0], [-4.4 + w, -10.6], [-3.4 + w * 1.4, -9.4], [3.4 + w * 1.4, -9.4], [4.4 + w, -10.6], [4.2 + w, -15.0], [3.9, -19.0], [2.9, -22.0], [0, -23.6]]), { wash: DRAU_PAL.hair, ink: DRAU_PAL.ink, sw: sw * .7, curv: .4 });
  for (const s of [-1, 1]) inkLine(P([[s * 3.3, -19], [s * (3.8 + w * .5), -14], [s * (3.7 + w), -10.4]]), sw * .45, DRAU_PAL.hairLt, 'inkfine', .5);
};
// her face: a longer oval, thick arched brows, big almond eyes lined with kajal, a fine long nose, full lips, a big nath
const DRAU_FACE = { chin: 1.1, taper: .12, brow: 'thick', kohl: true, eyeW: 1.12, eyeH: 1.05, lid: true, nose: 'long', nath: 'big', lips: 'full', bindi: 1.3 };
function draupadi(x, y, u, o = {}) {
  if (o.ring) fireRing(x, y - 19 * u, 9.5 * u, 'dRing', o.ring);
  return parvati(x, y, u, { boilKey: 'draupadi', seed: 12, crown: drauCrown, behind: drauHair, face: DRAU_FACE, ...DRAU_SKIN, ...o, pal: { ...DRAU_PAL, ...(o.pal || {}) } });
}

// the Pandavas, on Ram's rig (ram.js) and Bhima on Duryodhana's brawny one (karna.js)
const PANDU = {
  yudhi: { skin: '#E2AE80', skinDk: '#BE8A5C', skinLt: '#F6CCA4', dhoti: '#F4ECD8', dhotiDk: '#D6CAB0', dhotiLt: '#FFFFFF', border: '#D2A02E', shawl: '#C8902E', shawlDk: '#9A6A1E' },
  arjuna: { skin: '#9A6A48', skinDk: '#764A2C', skinLt: '#B88866', dhoti: '#2E8A4A', dhotiDk: '#1E6234', dhotiLt: '#5EB878', border: '#F2C230', shawl: '#E2E8F2', shawlDk: '#B8C0D0' },
  nakula: { skin: '#F2C49A', skinDk: '#D69A6E', skinLt: '#FFE2C4', dhoti: '#3A7AC8', dhotiDk: '#24589A', dhotiLt: '#7AAAE8', border: '#F2C230', shawl: '#E8862E', shawlDk: '#B85E18' },
  sahadeva: { skin: '#F0C098', skinDk: '#D2966C', skinLt: '#FFE0C2', dhoti: '#2E9A8A', dhotiDk: '#1E7064', dhotiLt: '#6ACABA', border: '#F2C230', shawl: '#D2387A', shawlDk: '#A0245A' },
  bhima: { skin: '#8A5A3A', skinDk: '#684028', skinLt: '#AA7A58', dhoti: '#E8862E', dhotiDk: '#B85E18', dhotiLt: '#FFB870', border: '#B02A30', shawl: '#7A2A34', shawlDk: '#561A22', hair: '#120E12' },
};
const yudhishthira = (x, y, u, o = {}) => ram(x, y, u, { boilKey: 'yudhi', seed: 21, kodanda: false, ...o, pal: { ...PANDU.yudhi, ...(o.pal || {}) } });
const arjunaP = (x, y, u, o = {}) => ram(x, y, u, { boilKey: 'arjuna', seed: 22, ...o, pal: { ...PANDU.arjuna, ...(o.pal || {}) } });
const nakula = (x, y, u, o = {}) => ram(x, y, u, { boilKey: 'nakula', seed: 23, crown: 'small', kodanda: false, ...o, pal: { ...PANDU.nakula, ...(o.pal || {}) } });
const sahadeva = (x, y, u, o = {}) => ram(x, y, u, { boilKey: 'sahadeva', seed: 24, crown: 'small', kodanda: false, ...o, pal: { ...PANDU.sahadeva, ...(o.pal || {}) } });
const bhima = (x, y, u, o = {}) => duryodhana(x, y, u, { boilKey: 'bhima', seed: 25, ...o, pal: { ...PANDU.bhima, ...(o.pal || {}) } });
const dushasana = (x, y, u, o = {}) => duryodhana(x, y, u, { boilKey: 'dushasana', seed: 26, ...o, pal: { dhoti: '#5A6A2E', dhotiDk: '#3E4A1E', dhotiLt: '#8A9A5A', shawl: '#3A2A4A', shawlDk: '#261A32', skin: '#D2A074', skinDk: '#AE7C50', skinLt: '#EEC49A', ...(o.pal || {}) } });
const shakuni = (x, y, u, o = {}) => narada(x, y, u, { boilKey: 'shakuni', seed: 27, veena: false, topknot: false, tilak: false, mala: false, beard: '#5A5460', beardLen: .5, ...o,
  pal: { skin: '#DCA87E', skinDk: '#B8845A', skinLt: '#F2C8A0', dhoti: '#3A4A3A', dhotiDk: '#263226', dhotiLt: '#5A6E5A', border: '#C8A040', shawl: '#4A2A4A', shawlDk: '#301A30', hair: '#3A3440', ...(o.pal || {}) },
  hat: (uu, sw) => { paint(U([[-3.3, -22.2], [-3.0, -24.4], [-1.4, -25.6], [1.4, -25.6], [3.0, -24.4], [3.3, -22.2], [0, -22.8]], uu), { wash: '#3A2A4A', fill: '#261A32', fillOp: 60, tex: .5, ink: PC.ink, sw: sw * .7, curv: .3 }); paint(ellPts(0, -23.6 * uu, .35 * uu, .35 * uu, 8), { wash: PC.gold, ink: PC.ink, sw: sw * .3 }); } });

// ---------------------------------------------------------------- fire
// layered flames at (x, y) (the base), s their size; k 0..1+ their strength (surge > 1)
function bigFire(x, y, s, key, k = 1) {
  if (k <= 0) return;
  boilSeed(key + ' glow');
  glow(x, y - 60 * s * k, 520 * s * Math.min(1.6, k), '#FF8A2A', .7 * Math.min(1, k));
  const layers = [[PC.fireDeep, 1.0, 0], [PC.fireOut, .82, 1.3], [PC.fire, .62, 2.1], [PC.fireIn, .36, 3.4]];
  layers.forEach(([c, w, ph], j) => {
    boilSeed(key + ' flame' + j);
    const pts = [[x - 70 * s * w, y]], n = 5;
    for (let i = 0; i < n; i++) {
      const fx = x + (i / (n - 1) - .5) * 120 * s * w, hh = (130 + 90 * Math.sin(i * 2.1 + j)) * s * w * k * (1 + .18 * Math.sin(T * (9 + i) + ph + i));
      pts.push([fx - 14 * s * w, y - hh * .5], [fx + Math.sin(T * 7 + i + ph) * 10 * s, y - hh], [fx + 14 * s * w, y - hh * .5]);
    }
    pts.push([x + 70 * s * w, y], [x, y + 16 * s]);
    paint(pts, { wash: c, ink: j === 0 ? PC.ink : null, sw: .7, curv: .5 });
  });
  boilSeed(key + ' sparks');
  for (let i = 0; i < 7; i++) { const ph = frac(T * .9 + i / 7); paint(ellPts(x + Math.sin(i * 3.3 + T * 2.6) * 60 * s, y - (150 + ph * 260) * s * Math.min(1.4, k), 3.5, 3.5, 6), { wash: PC.ember, washOp: 255 * (1 - ph), ink: null }); }
}
// a ring of flames around (x, y), radius r (Draupadi's halo when she speaks)
function fireRing(x, y, r, key, k = 1) {
  if (k <= 0) return;
  boilSeed(key + ' glow'); glow(x, y, r * 1.6, '#FF9A3A', .45 * k);
  boilSeed(key + ' band');   // a thin burning band, then flame tongues licking outward from it
  const ring = n => Array.from({ length: n }, (_, i) => { const a = i / n * TAU; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
  paint([...ring(40), ring(40)[0], ...ring(40).map(([px, py]) => [x + (px - x) * .94, y + (py - y) * .94]).reverse(), [x + r * .94, y]], { wash: PC.fireOut, washOp: 220 * Math.min(1, k), ink: null });
  boilSeed(key);
  const n = 26;
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + Math.sin(T * .7) * .03, ox = Math.cos(a), oy = Math.sin(a), px = -oy, py = ox;
    const fl = (.75 + .35 * Math.sin(T * 7 + i * 2.3) + .2 * Math.sin(T * 13 + i)) * Math.min(1, k), h = r * (.17 + .07 * (i % 3 === 0)) * fl, w = r * .055;
    const bx = x + ox * r * .98, by = y + oy * r * .98, sway = Math.sin(T * 6 + i * 1.7) * w * .8;
    const pt = (d, side) => [bx + ox * h * d + px * (side * w * (1 - d) + sway * d), by + oy * h * d + py * (side * w * (1 - d) + sway * d)];
    paint([pt(0, -1), pt(.45, -1.2), pt(1, 0), pt(.45, 1.2), pt(0, 1)], { wash: i % 2 ? PC.fire : PC.fireOut, washOp: 235 * Math.min(1, k), ink: null, curv: .6 });
    if (i % 2 === 0) paint([pt(0, -.5), pt(.4, -.6), pt(.65, 0), pt(.4, .6), pt(0, .5)], { wash: PC.fireIn, washOp: 220 * Math.min(1, k), ink: null, curv: .6 });
  }
}

// ---------------------------------------------------------------- the house
// the main room: a mint wall, a wall calendar, a tube light, a wedding photo, a steel almirah, a doorway with a printed
// curtain (o.doorX; o.saas(x, y) draws whoever stands in it), tiled floor, a yoga mat (o.mat)
function home(key, o = {}) {
  boilSeed(key + ' wall');
  paint(rectPts(-300, -300, W + 600, FL + 300), { wash: PC.wall, ink: null });
  paint(rectPts(-300, 1180, W + 600, FL - 1180), { fill: PC.wallDk, fillOp: 90, bleed: .3, tex: .4, ink: null });
  inkLine([[-300, 1180], [W + 300, 1180]], 1, PC.wallDk, 'inkfine', .3);
  // the tube light
  boilSeed(key + ' tube');
  glow(540, 470, 360, '#F4FFF8', .35);
  paint(rrPts(380, 455, 320, 22, 10), { wash: '#FFFFFF', ink: PC.ink, sw: .8 });
  // the wall calendar
  boilSeed(key + ' calendar');
  const cx = o.calX ?? 880;
  paint(rectPts(cx - 70, 640, 140, 190), { wash: '#FFFDF4', ink: PC.ink, sw: .9 });
  paint(rectPts(cx - 70, 640, 140, 80), { wash: '#E2604A', ink: null });
  paint(ellPts(cx, 680, 26, 26, 12), { wash: PC.gold, ink: null });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) paint(rectPts(cx - 58 + j * 24, 736 + i * 22, 14, 12), { wash: i === 2 && j === 3 ? '#E2304A' : '#C8C0B8', ink: null });
  // the wedding photo
  boilSeed(key + ' photo');
  const px = o.photoX ?? 560;
  paint(rectPts(px - 80, 680, 160, 130), { wash: PC.wood, ink: PC.ink, sw: 1 });
  paint(rectPts(px - 68, 692, 136, 106), { wash: '#F6E2C8', ink: null });
  paint(ellPts(px - 22, 728, 12, 12, 8), { wash: '#C88E62', ink: null }); paint(ellPts(px + 22, 730, 12, 12, 8), { wash: '#D9A074', ink: null });
  paint(ellPts(px - 22, 772, 18, 26, 10), { wash: '#F4ECD8', ink: null }); paint(ellPts(px + 22, 774, 18, 26, 10), { wash: '#D2283A', ink: null });
  for (let i = 0; i < 9; i++) paint(ellPts(px - 64 + i * 16, 690 + Math.sin(i / 8 * Math.PI) * 10, 6, 6, 6), { wash: '#F39A2E', ink: null });   // a dried garland
  // the steel almirah
  if (o.almirah !== false) {
    boilSeed(key + ' almirah');
    const ax = o.almX ?? 120;
    paint(rectPts(ax - 130, 860, 260, FL - 860), { wash: PC.almirah, fill: PC.almirahDk, fillOp: 50, tex: .4, ink: PC.ink, sw: 1.1 });
    inkLine([[ax, 870], [ax, FL - 10]], 1.4, PC.almirahDk, 'ink', 0);
    for (const s of [-1, 1]) paint(rrPts(ax + s * 18 - 5, 1200, 10, 60, 4), { wash: PC.steelDk, ink: PC.ink, sw: .5 });
  }
  // the doorway with its curtain
  if (o.doorX != null) {
    boilSeed(key + ' door');
    const dx = o.doorX, dw = 300, dtop = 760;
    paint(rectPts(dx - dw / 2 - 26, dtop - 26, dw + 52, FL - dtop + 26), { wash: PC.wood, ink: PC.ink, sw: 1.1 });
    paint(rectPts(dx - dw / 2, dtop, dw, FL - dtop), { wash: '#5A4A42', fill: '#3A2E2A', fillOp: 80, tex: .4, ink: null });
    if (o.saas) o.saas(dx, FL);
    boilSeed(key + ' curtain');
    const open = o.curtainOpen ?? 1, sway = Math.sin(T * 1.2) * 6;
    for (const s of [-1, 1]) {
      const ex = dx + s * dw / 2, inner = ex - s * (dw / 2) * (1 - open * .75);
      paint([[ex, dtop], [inner, dtop], [inner + s * 30 + sway, FL - 40], [ex, FL - 40]], { wash: PC.curtain, fill: PC.curtainDk, fillOp: 60, tex: .5, ink: PC.ink, sw: .9 });
      for (let i = 0; i < 4; i++) paint(ellPts(lerp(ex, inner, .5) + sway * .5, dtop + 120 + i * 200, 14, 14, 8), { wash: PC.curtainPat, ink: null });
    }
    paint(rectPts(dx - dw / 2 - 40, dtop - 40, dw + 80, 20), { wash: PC.woodDk, ink: PC.ink, sw: .8 });
  }
  // the tiled floor
  boilSeed(key + ' floor');
  paint(rectPts(-300, FL, W + 600, 900), { wash: PC.tile, fill: PC.tileDk, fillOp: 50, tex: .5, ink: null });
  inkLine([[-300, FL], [W + 300, FL]], 2, PC.ink, 'ink', 0);
  for (let i = -3; i < 10; i++) inkLine([[i * 160, FL], [i * 220 - 220, FL + 500]], .8, PC.tileDk, 'inkfine', 0);
  for (const y of [FL + 90, FL + 220]) inkLine([[-300, y], [W + 300, y]], .8, PC.tileDk, 'inkfine', 0);
  if (o.mat) { const my = o.matY ?? FL + 40; boilSeed(key + ' mat'); paint([[o.mat - 220, my], [o.mat + 220, my], [o.mat + 260, my + 110], [o.mat - 260, my + 110]], { wash: PC.mat, fill: PC.matDk, fillOp: 50, tex: .4, ink: PC.ink, sw: .8 }); }
}
// her phone on a tripod with a ring light; (x, y) the tripod's feet, rec: the red dot blinks
function tripod(x, y, s, key, rec = 1) {
  boilSeed(key);
  for (const a of [-.3, 0, .3]) inkLine([[x, y - 420 * s], [x + Math.sin(a) * 160 * s, y]], 2.4, '#2A2A30', 'ink', 0);
  inkLine([[x, y - 640 * s], [x, y - 420 * s]], 3, '#2A2A30', 'ink', 0);
  glow(x, y - 700 * s, 160 * s, '#FFFFFF', .5);
  paint([...ellPts(x, y - 700 * s, 110 * s, 110 * s, 24), ...ellPts(x, y - 700 * s, 84 * s, 84 * s, 24).reverse()], { wash: '#FFFDF8', ink: PC.ink, sw: .8 });
  paint(rrPts(x - 36 * s, y - 770 * s, 72 * s, 140 * s, 12 * s), { wash: '#2A2E3A', ink: PC.ink, sw: .8 });
  if (rec && Math.sin(T * 6) > 0) paint(ellPts(x + 22 * s, y - 750 * s, 6 * s, 6 * s, 8), { wash: '#E2304A', ink: null });
}
// the vlog's REC frame (screen space; call after camEnd): corner brackets, a blinking red dot, a running timer
function recUI(age, a = 1) {
  if (a <= 0) return;
  boilSeed('recUI');
  for (const [cx, cy, sx, sy] of [[90, 330, 1, 1], [990, 330, -1, 1], [90, 1590, 1, -1], [990, 1590, -1, -1]]) inkLine([[cx, cy + sy * 70], [cx, cy], [cx + sx * 70, cy]], 4, '#FFFFFF', 'ink', 0);
  if (Math.sin(age * 6) > -.3) paint(ellPts(150, 400, 16, 16, 10), { wash: '#E2304A', washOp: 255 * a, ink: null });
  letter('REC', 220, 402, 34, '#FFFFFF', { screen: true, font: '700 34px Poppins', ink: false, rot: 0, alpha: a });
  const s = Math.floor(age); letter('00:0' + Math.min(9, s), 900, 402, 32, '#FFFFFF', { screen: true, font: '700 34px Poppins', ink: false, rot: 0, alpha: a });
}
// a hook: a steel tea cup (hand space)
const chai = (u, sw) => { boilSeed('chai'); paint(U([[-.55, -.4], [.55, -.4], [.42, .9], [-.42, .9]], u), { wash: PC.steel, fill: PC.steelDk, fillOp: 50, ink: PC.ink, sw: sw * .5 }); paint(ellPts(0, -.4 * u, .55 * u, .15 * u, 10), { wash: '#B8763A', ink: PC.ink, sw: sw * .3 }); };
// a hook: her phone held in front, screen to the viewer, or a phone at the ear
const phoneFront = (lit = 1, col = '#2A2E3A') => (u, sw) => {
  paint(rrPts(-.75 * u, -2.6 * u, 1.5 * u, 2.9 * u, .25 * u), { wash: col, ink: PC.ink, sw: sw * .6 });
  paint(rrPts(-.62 * u, -2.45 * u, 1.24 * u, 2.55 * u, .15 * u), { wash: lit ? '#8AC8FF' : '#141820', ink: null });
};
// a dumbbell in the hand (hand space), a = its angle
const dumbbell = (a = 0) => (u, sw) => {
  push(); rotate(a);
  paint(rrPts(-1.5 * u, -.16 * u, 3.0 * u, .32 * u, .1 * u), { wash: '#B8BCC8', ink: PC.ink, sw: sw * .4 });
  for (const s of [-1, 1]) paint(rrPts((s * 1.35 - .3) * u, -.7 * u, .6 * u, 1.4 * u, .15 * u), { wash: '#2A2A30', ink: PC.ink, sw: sw * .5 });
  pop();
};
// the gym flyer (x, y its centre), s its scale, rot; k pops it; burnt 0..1 curls and browns one corner
function flyer(x, y, s, rot, key, o = {}) {
  boilSeed('flyer ' + key);
  push(); translate(x, y); rotate(rot); scale(s * (o.k ?? 1));
  paint([[-80, -110], [80, -110], [82, 110], [-78, 112]], { wash: '#FFE24A', fill: '#F2C21E', fillOp: 50, tex: .4, ink: PC.ink, sw: 1 });
  paint(rectPts(-80, -110, 160, 52), { wash: '#2A2230', ink: null });
  push(); translate(0, 4); dumbbell(0)(30, 1); pop();
  paint(rrPts(-56, 58, 112, 30, 15), { wash: '#E2304A', ink: PC.ink, sw: .6 });
  pop();
  const L = (txt, dy, sz, col, f) => { const c = Math.cos(rot), sn = Math.sin(rot), sk = s * (o.k ?? 1); letter(txt, x - sn * dy * sk, y + c * dy * sk, sz * sk, col, { screen: !!o.screen, font: `700 ${Math.round(sz * sk * (o.screen ? 1 : 1))}px ${f || 'Poppins'}`, ink: false, rot }); };
  if (o.text === false) return;
  L('FIT ZONE GYM', -84, 22, '#FFE24A');
  L('LADIES BATCH', 44, 18, '#2A2230');
  L('JOIN NOW', 74, 17, '#FFFFFF');
}
// a hook: the flyer held in the hand (hand space)
const flyerHeld = (rot = .15, s = 1) => (u, sw) => flyer(0, -2.6 * u, u / 40 * s, rot, 'held', { text: false });
// the brown edge of an old memory (screen space; call after camEnd)
function flashEdge(k = 1, key = 'fe') {
  if (k <= 0) return;
  boilSeed(key);
  for (const [d, op] of [[0, 170], [34, 90]]) for (const [x, y, w, h] of [[-60, -60 + d, W + 120, 100], [-60, H - 40 - d, W + 120, 100], [-60 + d, -60, 100, H + 120], [W - 40 - d, -60, 100, H + 120]]) paint(rectPts(x, y, w, h, 6), { wash: '#3A2418', washOp: op * k, ink: null });
}

// ---------------------------------------------------------------- the balcony (the aunties above, Shanvi's window below)
// world: the neighbours' balcony rail at y 1240 (their heads above it), Shanvi's house wall from y 1400 with her
// window at (WX, 1560..1960)
const BAL_RAIL = 1240, BWX = 620;
function balconyBack(key) {
  boilSeed(key + ' sky');
  paint(rectPts(-300, -300, W + 600, 900), { wash: PC.sky, ink: null });
  paint(rectPts(-300, 300, W + 600, 300), { fill: PC.skyLo, fillOp: 180, bleed: .3, tex: .3, ink: null });
  boilSeed(key + ' nb wall');
  paint(rectPts(-300, 520, W + 600, BAL_RAIL - 520 + 200), { wash: PC.nbWall, fill: PC.nbWallDk, fillOp: 60, tex: .5, ink: PC.ink, sw: 1 });
  paint(rectPts(700, 600, 260, 640), { wash: '#6A4A3A', ink: PC.ink, sw: 1 });   // their balcony door
  paint(rectPts(712, 612, 236, 616), { wash: '#4A3228', ink: null });
  // a clothes line
  boilSeed(key + ' line');
  inkLine([[-300, 640], [W + 300, 660]], 1, PC.ink, 'inkfine', .3);
  for (const [lx, c, w] of [[120, '#E2604A', 90], [260, '#F2E2A0', 70], [990, '#7A9AE2', 100]]) paint([[lx - w / 2, 645], [lx + w / 2, 648], [lx + w / 2 - 8, 790], [lx - w / 2 + 8, 788]], { wash: c, ink: PC.ink, sw: .7 });
  // a tulsi pot on the ledge
  boilSeed(key + ' tulsi');
  paint([[1000, BAL_RAIL - 10], [1080, BAL_RAIL - 10], [1066, BAL_RAIL - 90], [1014, BAL_RAIL - 90]], { wash: PC.clay, ink: PC.ink, sw: .8 });
  for (let i = 0; i < 6; i++) paint(ellPts(1040 + (i - 2.5) * 14, BAL_RAIL - 120 - Math.abs(i - 2.5) * -6, 12, 22, 8, 0, (i - 2.5) * .3), { wash: '#4E8A3E', ink: PC.ink, sw: .4 });
}
function balconyFront(key) {
  boilSeed(key + ' rail');
  paint(rectPts(-300, BAL_RAIL, W + 600, 160), { wash: '#E8A0B0', fill: PC.nbWallDk, fillOp: 60, tex: .4, ink: PC.ink, sw: 1.1 });   // the parapet
  for (let i = 0; i < 18; i++) paint(rectPts(-280 + i * 100, BAL_RAIL + 30, 46, 90, 8), { wash: PC.nbWallDk, ink: null });
  paint(rectPts(-300, BAL_RAIL - 14, W + 600, 20), { wash: PC.rail, ink: PC.ink, sw: .8 });
  // Shanvi's house wall below, her window
  boilSeed(key + ' my wall');
  paint(rectPts(-300, BAL_RAIL + 160, W + 600, 1400), { wash: PC.myWall, fill: PC.myWallDk, fillOp: 60, tex: .5, ink: PC.ink, sw: 1 });
}
function myWindow(key, inside) {
  boilSeed(key + ' win');
  const x0 = BWX - 220, y0 = 1560, w = 440, h = 420;
  paint(rectPts(x0 - 24, y0 - 24, w + 48, h + 48), { wash: '#4E8A7A', ink: PC.ink, sw: 1.1 });
  paint(rectPts(x0, y0, w, h), { wash: PC.bedWall, ink: null });
  if (inside) inside(BWX, y0 + h);
  boilSeed(key + ' bars');
  for (let i = 1; i < 6; i++) inkLine([[x0 + i * w / 6, y0], [x0 + i * w / 6, y0 + h]], 2.6, '#3A4A4A', 'ink', 0);
  paint(rectPts(x0 - 40, y0 + h, w + 80, 26), { wash: '#4E8A7A', ink: PC.ink, sw: .9 });
}
// a phone held flat between two aunties, screen up and glowing (screen-space anywhere)
function gossipPhone(x, y, s, key) {
  boilSeed(key);
  glow(x, y - 20, 120 * s, '#9AD0FF', .5);
  paint(rrPts(x - 40 * s, y - 70 * s, 80 * s, 140 * s, 12 * s), { wash: '#2A2E3A', ink: PC.ink, sw: .8 });
  paint(rrPts(x - 32 * s, y - 60 * s, 64 * s, 120 * s, 8 * s), { wash: '#F0705A', ink: null });   // her coral tee on the little screen
  paint(ellPts(x, y - 40 * s, 12 * s, 12 * s, 8), { wash: '#D9A074', ink: null });
}

// ---------------------------------------------------------------- the bedroom
function bedroom(key, o = {}) {
  boilSeed(key + ' wall');
  paint(rectPts(-300, -300, W + 600, H + 600), { wash: PC.bedWall, ink: null });
  paint(rectPts(-300, 1150, W + 600, 700), { fill: PC.bedWallDk, fillOp: 90, bleed: .3, tex: .4, ink: null });
  boilSeed(key + ' window');   // the barred window (the aunties' voices come through it)
  const wx = o.winX ?? 860;
  paint(rectPts(wx - 160, 640, 320, 380), { wash: '#4E8A7A', ink: PC.ink, sw: 1.1 });
  paint(rectPts(wx - 140, 660, 280, 340), { wash: PC.sky, ink: null });
  paint(rectPts(wx - 140, 660, 280, 140), { wash: PC.nbWall, ink: null });
  for (let i = 1; i < 5; i++) inkLine([[wx - 140 + i * 56, 660], [wx - 140 + i * 56, 1000]], 2.4, '#3A4A4A', 'ink', 0);
  boilSeed(key + ' photo');
  paint(rectPts(260, 720, 170, 210), { wash: PC.wood, ink: PC.ink, sw: 1 });
  paint(rectPts(272, 732, 146, 186), { wash: '#F6E2C8', ink: null });
  paint(ellPts(345, 790, 22, 22, 10), { wash: '#C88E62', ink: null }); paint(ellPts(345, 860, 34, 44, 10), { wash: '#F4ECD8', ink: null });
  // the bed's headboard
  boilSeed(key + ' head');
  paint(rrPts(-60, FL - 380, 1200, 420, 30), { wash: PC.wood, fill: PC.woodDk, fillOp: 60, tex: .5, ink: PC.ink, sw: 1.1 });
  paint(rrPts(160, FL - 250, 320, 110, 50), { wash: '#FFFDF4', ink: PC.ink, sw: .9 });
  paint(rrPts(600, FL - 250, 320, 110, 50), { wash: '#FFFDF4', ink: PC.ink, sw: .9 });
}
// the floral bedsheet over her lap and the bed's foot (draw after the sitter)
function bedSheet(key, top = FL - 90) {
  boilSeed(key + ' sheet');
  paint([[-300, top + 20], [300, top - 10], [800, top], [1380, top + 30], [1380, H + 700], [-300, H + 700]], { wash: PC.sheet, fill: PC.sheetDk, fillOp: 60, tex: .5, ink: PC.ink, sw: 1.2, curv: .3 });
  for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const fx = -120 + i * 160 + (j % 2) * 80, fy = top + 70 + j * 110; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; paint(ellPts(fx + Math.cos(a) * 14, fy + Math.sin(a) * 14, 10, 10, 8), { wash: PC.sheetPat, ink: null }); } paint(ellPts(fx, fy, 7, 7, 8), { wash: PC.gold, ink: null }); }
}

// ---------------------------------------------------------------- the kitchen
// blue tiles to y 1240, a steel rack, a small window; the raised clay chulha at (CHX, CHY) (its fire mouth faces us)
const CHX = 600, CHY = 1500;
function kitchen(key, o = {}) {
  boilSeed(key + ' wall');
  paint(rectPts(-300, -300, W + 600, H + 600), { wash: PC.kwall, ink: null });
  paint(rectPts(-300, 900, W + 600, 900), { wash: PC.ktile, ink: null });
  for (let i = 0; i < 22; i++) inkLine([[-300 + i * 90, 900], [-300 + i * 90, 1800]], .7, PC.ktileDk, 'inkfine', 0);
  for (let j = 0; j < 10; j++) inkLine([[-300, 900 + j * 90], [W + 300, 900 + j * 90]], .7, PC.ktileDk, 'inkfine', 0);
  boilSeed(key + ' rack');   // a steel rack with plates and glasses
  paint(rectPts(-40, 620, 360, 14), { wash: PC.steelDk, ink: PC.ink, sw: .7 });
  for (let i = 0; i < 4; i++) paint(ellPts(10 + i * 50, 560, 26, 60, 14), { wash: PC.steel, fill: PC.steelDk, fillOp: 50, ink: PC.ink, sw: .6 });
  for (let i = 0; i < 3; i++) paint([[230 + i * 34, 520], [256 + i * 34, 520], [252 + i * 34, 612], [234 + i * 34, 612]], { wash: PC.steel, ink: PC.ink, sw: .6 });
  boilSeed(key + ' window');
  paint(rectPts(780, 560, 220, 240), { wash: o.night ? '#1E2848' : '#F2B87A', ink: PC.ink, sw: 1 });
  if (o.night) paint(ellPts(850, 620, 18, 18, 8), { wash: '#FFF4D2', ink: null });
  inkLine([[890, 560], [890, 800]], 2, PC.ink, 'ink', 0);
  // the doorway (screen left) where Ravi appears
  if (o.door) { const dx = o.doorX ?? 0; boilSeed(key + ' door'); paint(rectPts(dx - 160, 760, 320, FL - 760), { wash: '#5A4A42', fill: '#3A2E2A', fillOp: 80, tex: .4, ink: PC.ink, sw: 1.1 }); if (o.inDoor) o.inDoor(dx, FL); for (const s of [-1, 1]) paint(rectPts(dx + s * 165 - 15, 740, 30, FL - 740), { wash: PC.wood, ink: PC.ink, sw: .8 }); paint(rectPts(dx - 180, 730, 360, 30), { wash: PC.wood, ink: PC.ink, sw: .8 }); }
  boilSeed(key + ' floor');
  paint(rectPts(-300, FL, W + 600, 900), { wash: '#C8A47A', fill: '#A0805A', fillOp: 50, tex: .5, ink: null });
  inkLine([[-300, FL], [W + 300, FL]], 2, PC.ink, 'ink', 0);
}
// the raised clay chulha (draw the platform behind; the fire with chulhaFire after)
function chulha(key, k = 1, x = CHX, y = CHY) {
  boilSeed(key + ' platform');
  paint(rectPts(x - 300, y, 600, FL - y), { wash: PC.clayLt, fill: PC.clay, fillOp: 60, tex: .6, ink: PC.ink, sw: 1.1 });
  boilSeed(key + ' stove');
  paint([[x - 150, y + 10], [x - 140, y - 120], [x - 60, y - 140], [x + 60, y - 140], [x + 140, y - 120], [x + 150, y + 10]], { wash: PC.clay, fill: PC.clayDk, fillOp: 60, tex: .6, ink: PC.ink, sw: 1.1, curv: .3 });
  paint([[x - 70, y + 6], [x - 70, y - 70], [x, y - 100], [x + 70, y - 70], [x + 70, y + 6]], { wash: '#2A1410', ink: PC.ink, sw: .9, curv: .4 });   // the fire mouth
  glow(x, y - 40, 160, '#FF8A2A', .6 * Math.min(1, k));
  // the fire inside the mouth and the lick of flame over the top
  boilSeed(key + ' fire');
  const f = Math.sin(T * 12) * .1 + Math.sin(T * 7.3) * .08;
  paint([[x - 52, y], [x - 34, y - 46], [x - 10, y - (78 + f * 120) * Math.min(1.3, k)], [x + 8, y - 40], [x + 28, y - (70 - f * 100) * Math.min(1.3, k)], [x + 52, y]], { wash: PC.fire, ink: null, curv: .5 });
  paint([[x - 24, y], [x - 8, y - (40 + f * 60)], [x + 12, y - 26], [x + 24, y]], { wash: PC.fireIn, ink: null, curv: .5 });
  for (let i = 0; i < 3; i++) { const ph = frac(T * 1.1 + i / 3); paint(ellPts(x + Math.sin(i * 2 + T * 3) * 26, y - 150 - ph * 120, 3, 3, 6), { wash: PC.ember, washOp: 255 * (1 - ph), ink: null }); }
  if (k > 0) bigFire(x, y - 130, .55, key + ' top', k * .8);   // flames licking over the top of the stove
}

// ---------------------------------------------------------------- the gym, the colony
function gymRoom(key) {
  boilSeed(key + ' wall');
  paint(rectPts(-300, -300, W + 600, H + 600), { wash: PC.gymWall, ink: null });
  paint(rectPts(-300, 760, W + 600, 620), { wash: PC.mirror, fill: '#86A2B4', fillOp: 60, tex: .3, ink: PC.ink, sw: 1 });   // the mirror wall
  for (let i = 0; i < 4; i++) inkLine([[-200 + i * 400, 780], [-40 + i * 400, 1360]], 3, '#E8F2F8', 'ink', .2);
  boilSeed(key + ' sign');
  paint(rrPts(300, 520, 480, 110, 20), { wash: '#1E2028', ink: PC.neon, sw: 2.2 });
  glow(540, 575, 300, '#FF7A3A', .35);
  letter('FIT ZONE', 540, 578, 60, '#FF8A4A', { font: '700 60px Poppins', ink: false, rot: 0 });
  boilSeed(key + ' rack');
  paint(rectPts(-180, 1340, 400, 30), { wash: PC.rack, ink: PC.ink, sw: .8 });
  for (let i = 0; i < 4; i++) { push(); translate(-120 + i * 100, 1318); dumbbell(0)(22 + i * 3, 1); pop(); }
  boilSeed(key + ' floor');
  paint(rectPts(-300, 1380, W + 600, 900), { wash: PC.gymFloor, fill: '#14161A', fillOp: 60, tex: .5, ink: null });
  for (let i = 0; i < 6; i++) inkLine([[-300, 1440 + i * 90], [W + 300, 1440 + i * 90]], .8, '#3A3E48', 'inkfine', 0);
}
// a colony lane by day: two-storey houses in pastel, a neem tree, bunting
function colony(key) {
  boilSeed(key + ' sky');
  paint(rectPts(-300, -300, W + 600, H + 600), { wash: PC.sky, ink: null });
  paint(rectPts(-300, 700, W + 600, 600), { fill: PC.skyLo, fillOp: 200, bleed: .3, tex: .3, ink: null });
  boilSeed(key + ' houses');
  [[-260, 380, '#F2D27A'], [140, 360, '#9ED2C8'], [520, 420, '#F2B8C6'], [960, 400, '#C8B8F2']].forEach(([hx, hw, c], i) => {
    paint(rectPts(hx, 760 + (i % 2) * 60, hw, FL - 760), { wash: c, fill: mixCol(c, PC.ink, .2), fillOp: 50, tex: .5, ink: PC.ink, sw: 1 });
    for (let r = 0; r < 2; r++) paint(rectPts(hx + 60, 860 + (i % 2) * 60 + r * 300, 110, 140), { wash: '#4E6A8A', ink: PC.ink, sw: .8 });
  });
  boilSeed(key + ' bunting');
  for (let i = 0; i < 16; i++) { const bx = -100 + i * 90, by = 760 + Math.sin(i / 15 * Math.PI) * 70; paint([[bx, by], [bx + 60, by + 6], [bx + 30, by + 70]], { wash: ['#E2304A', '#F5C542', '#3EBE6A', '#3A8AE2'][i % 4], ink: PC.ink, sw: .5 }); }
  inkLine(Array.from({ length: 17 }, (_, i) => [-100 + i * 90, 760 + Math.sin(i / 15 * Math.PI) * 70]), 1, PC.ink, 'inkfine', .3);
  boilSeed(key + ' lane');
  paint(rectPts(-300, FL, W + 600, 900), { wash: '#B8A88E', fill: '#98886E', fillOp: 60, tex: .6, ink: null });
  inkLine([[-300, FL], [W + 300, FL]], 2, PC.ink, 'ink', 0);
}
// a birthday-style cake with "1K" on it and a candle
function cake(x, y, s, key) {
  boilSeed(key);
  paint(rrPts(x - 130 * s, y - 120 * s, 260 * s, 120 * s, 18 * s), { wash: '#F6D2E0', fill: '#E2A8C0', fillOp: 50, tex: .4, ink: PC.ink, sw: 1 });
  for (let i = 0; i < 9; i++) paint(ellPts(x - 115 * s + i * 29 * s, y - 120 * s, 16 * s, 12 * s, 8), { wash: '#FFFFFF', ink: null });
  paint(ellPts(x, y + 4 * s, 170 * s, 20 * s, 16), { wash: '#E8E2D8', ink: PC.ink, sw: .8 });
  letter('1K', x, y - 58 * s, 56 * s, '#D2387A', { font: `700 ${Math.round(56 * s)}px Poppins`, ink: false, rot: 0 });
  inkLine([[x, y - 120 * s], [x, y - 170 * s]], 3, '#3A8AE2', 'ink', 0);
  const fl = 1 + .15 * Math.sin(T * 15);
  glow(x, y - 186 * s, 60 * s, '#FFC870', .8);
  paint([[x - 8 * s, y - 172 * s], [x, y - (200 * fl) * s], [x + 8 * s, y - 172 * s]], { wash: PC.fire, ink: null, curv: .5 });
}
function balloon(x, y, s, col, key) {
  boilSeed('balloon ' + key);
  const b = Math.sin(T * 1.7 + x) * 8;
  inkLine([[x + b, y + 70 * s], [x + b * .5 + Math.sin(T * 2 + x) * 10, y + 220 * s]], .9, PC.ink, 'inkfine', .5);
  paint(ellPts(x + b, y, 52 * s, 64 * s, 18), { wash: col, ink: PC.ink, sw: .8 });
  paint(ellPts(x + b - 18 * s, y - 22 * s, 10 * s, 16 * s, 8, 0, .5), { wash: '#FFFFFF', washOp: 160, ink: null });
}
// the follower milestone on a big phone screen (screen space): k pops it, n the counter
function milestone(x, y, s, n, k = 1) {
  if (k <= 0) return;
  boilSeed('milestone');
  push(); translate(x, y); scale(backOut(clamp(k)) * s); rotate(.05);
  paint(rrPts(-170, -300, 340, 600, 44), { wash: '#1E222C', ink: PC.ink, sw: 1.6 });
  paint(rrPts(-150, -270, 300, 540, 28), { wash: '#FFF8F2', ink: null });
  paint(ellPts(0, -160, 66, 66, 20), { wash: '#F0705A', ink: PC.ink, sw: 1 });
  paint(ellPts(0, -176, 26, 26, 12), { wash: '#D9A074', ink: null });
  pop();
  const kk = backOut(clamp(k)) * s, L = (txt, dy, sz, col) => letter(txt, x - Math.sin(.05) * dy * kk, y + dy * kk, sz * kk, col, { screen: true, ink: false, rot: .05, font: `700 ${Math.round(sz * kk)}px Poppins`, alpha: clamp(k * 2) });
  L('@shanvi.fit', -50, 34, '#2A2230');
  L(n.toLocaleString('en-IN'), 40, 76, '#E2304A');
  L('followers', 100, 30, '#6A5A60');
}

// ---------------------------------------------------------------- the legend's sets
// Drupada's yagna hall: a dark-red hall, the square altar (vedi) at (x, y) with its fire
function yagnaHall(key) {
  boilSeed(key + ' wall');
  paint(rectPts(-300, -300, W + 600, H + 600), { wash: '#3A1420', ink: null });
  paint(ellPts(540, 1150, 760, 700, 26), { fill: '#7A2A2A', fillOp: 160, bleed: .3, tex: .4, ink: null });
  boilSeed(key + ' pillars');
  for (const x of [40, 1040]) {
    paint(rectPts(x - 60, 300, 120, 1400), { wash: PC.pillar, fill: PC.pillarDk, fillOp: 60, tex: .5, ink: PC.ink, sw: 1 });
    for (const y of [420, 1580]) paint(rectPts(x - 85, y - 30, 170, 60), { wash: PC.pillarDk, ink: PC.ink, sw: .9 });
  }
  boilSeed(key + ' floor');
  paint(rectPts(-300, 1700, W + 600, 900), { wash: '#8A5A3A', fill: '#6A4028', fillOp: 60, tex: .5, ink: null });
  inkLine([[-300, 1700], [W + 300, 1700]], 2, PC.ink, 'ink', 0);
}
// the yagna kund: a stepped square altar (front view) at (x, y) its front base, w wide
function vedi(x, y, w, key) {
  boilSeed(key);
  for (let i = 0; i < 3; i++) { const ww = w * (1 - i * .16), h = 40; paint(rectPts(x - ww / 2, y - (i + 1) * h, ww, h), { wash: i % 2 ? '#C8946A' : '#B07A50', fill: '#8A5A3A', fillOp: 50, tex: .5, ink: PC.ink, sw: .9 }); }
  for (let i = 0; i < 7; i++) paint(ellPts(x - w * .38 + i * w * .127, y - 125, 10, 10, 8), { wash: '#F39A2E', ink: null });   // marigolds on the rim
}
// the sabha's dice board: a chaupar cloth (a cross of squares) seen from the front at (x, y), w wide, and the pasa dice
function diceBoard(x, y, w, key) {
  boilSeed(key);
  paint([[x - w / 2, y], [x + w / 2, y], [x + w * .38, y - w * .22], [x - w * .38, y - w * .22]], { wash: '#8E1A28', fill: '#621220', fillOp: 50, tex: .5, ink: PC.ink, sw: 1 });
  const P = (u, v) => [x + (u - .5) * lerp(w, w * .76, v), y - v * w * .22];   // (u, v) on the cloth → screen
  for (const [u0, u1, v0, v1] of [[.4, .6, .05, .95], [.12, .88, .38, .62]]) paint([P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)], { wash: PC.gold, fill: PC.goldDk, fillOp: 40, ink: PC.ink, sw: .6 });
  for (let i = 1; i < 6; i++) { inkLine([P(.4 + i * .2 / 6, .05), P(.4 + i * .2 / 6, .95)], .6, '#8E1A28', 'inkfine', 0); inkLine([P(.12, .38 + i * .24 / 6), P(.88, .38 + i * .24 / 6)], .6, '#8E1A28', 'inkfine', 0); }
}
// one long pasa die (a four-sided ivory bar with dots), at (x, y), len, rot
function pasa(x, y, len, rot, key, face = 0) {
  boilSeed('pasa ' + key);
  push(); translate(x, y); rotate(rot);
  paint(rrPts(-len / 2, -len * .13, len, len * .26, len * .05), { wash: '#F6ECD2', fill: '#D2C4A0', fillOp: 50, ink: PC.ink, sw: .8 });
  const n = [1, 2, 5, 6][face % 4];
  for (let i = 0; i < n; i++) paint(ellPts(-len * .36 + i * len * .72 / Math.max(1, n - 1) * (n > 1 ? 1 : 0) + (n === 1 ? len * .36 : 0), 0, len * .04, len * .04, 8), { wash: '#2A2230', ink: null });
  pop();
}
// the endless saree: a ribbon from (x0, y0) (her waist) out to (x1, y1) (the puller's hands), then heaped in coils
// on the floor at (hx, hy); k grows the heap; glowK lights it with Krishna's grace
function endlessCloth(x0, y0, x1, y1, hx, hy, k, key, glowK = 0) {
  boilSeed(key + ' heap');
  for (let i = 0; i < 2 + Math.floor(k * 9); i++) { const a = hash(i * 3.1) * TAU, r = 20 + i * 14; paint(ellPts(hx + Math.cos(a) * r * .9, hy - i * 9, 120 + i * 6, 30, 16, 0, (hash(i) - .5) * .3), { wash: i % 2 ? DRAU_PAL.saree : DRAU_PAL.sareeLt, fill: DRAU_PAL.sareeDk, fillOp: 60, tex: .5, ink: PC.ink, sw: .7 }); inkLine([[hx - 110 + Math.cos(a) * r * .9, hy - i * 9 + 8], [hx + 110 + Math.cos(a) * r * .9, hy - i * 9 + 8]], 1.4, PC.gold, 'ink', .4); }
  boilSeed(key + ' run');
  const wave = Math.sin(T * 9) * 16, mid = [(x0 + x1) / 2, (y0 + y1) / 2 + 40 + wave];
  paint(ribbon([[x0, y0], mid, [x1, y1]], 60, 46), { wash: DRAU_PAL.saree, fill: DRAU_PAL.sareeDk, fillOp: 60, tex: .5, ink: PC.ink, sw: .9 });
  inkLine([[x0, y0 + 26], [mid[0], mid[1] + 22], [x1, y1 + 18]], 2.2, PC.gold, 'ink', .5);
  if (glowK > 0) { glow(mid[0], mid[1], 200, '#FFE8A0', .6 * glowK); glow(x0, y0, 160, '#FFE8A0', .5 * glowK); }
}
// a war banner on a pole: (x, y) the pole's foot, h tall; col its cloth; a flag waving
function banner(x, y, h, col, key, emblem) {
  boilSeed('banner ' + key);
  inkLine([[x, y], [x, y - h]], 3, '#3A2418', 'ink', 0);
  const wv = Math.sin(T * 4 + x * .01) * 10;
  paint([[x, y - h], [x + h * .42, y - h + wv * .5], [x + h * .38, y - h * .72 + wv], [x, y - h * .74]], { wash: col, fill: mixCol(col, '#000000', .3), fillOp: 50, tex: .4, ink: PC.ink, sw: .8, curv: .3 });
  if (emblem) paint(ellPts(x + h * .19, y - h * .87 + wv * .5, h * .06, h * .06, 10), { wash: emblem, ink: null });
}
// a dark silhouette walking (screen-right to left), h tall, ph the walk phase; kind: 'man' | 'big' (Bhima, a gada on
// his shoulder) | 'bow' (Arjuna) | 'woman' (Draupadi: a long skirt, hair down her back)
function walker(x, y, h, ph, kind, key, col = '#2A1A22') {
  boilSeed('walker ' + key);
  const s = Math.sin(ph * TAU), w = kind === 'big' ? 1.25 : 1, P = pts => pts.map(([a, b]) => [x + a * h, y + b * h]);
  if (kind === 'woman') {
    paint(P([[-.07, -.8], [.07, -.8], [.13, -.02], [-.13, -.02]]), { wash: col, ink: null });
    paint(P([[.03, -.92], [.1, -.85], [.11, -.5], [.05, -.48]]), { wash: col, ink: null });   // her hair down her back
  } else {
    for (const sd of [-1, 1]) paint(P([[-.035, -.45], [.035, -.45], [.04 + sd * s * .09, 0], [-.03 + sd * s * .09, 0]]), { wash: col, ink: null });
    paint(P([[-.1 * w, -.8], [.1 * w, -.8], [.08 * w, -.42], [-.08 * w, -.42]]), { wash: col, ink: null });
  }
  for (const sd of [-1, 1]) inkLine(P([[0, -.76], [-.02 - sd * s * .07, -.6], [-.03 - sd * s * .1, -.47]]), h * .035, col, 'ink', .3);
  paint(ellPts(x, y - h * .9, h * .085, h * .095, 12), { wash: col, ink: null });
  if (kind === 'big') { push(); translate(x + h * .06, y - h * .82); rotate(-.6); paint(rrPts(-h * .02, -h * .32, h * .04, h * .34, h * .02), { wash: col, ink: null }); paint(ellPts(0, -h * .34, h * .07, h * .07, 10), { wash: col, ink: null }); pop(); }
  if (kind === 'bow') inkLine(P([[.08, -.98], [.15, -.7], [.1, -.4]]), h * .025, col, 'ink', .5);
}

// the forest at dusk, a path into it
function forestDusk(key) {
  boilSeed(key + ' sky');
  paint(rectPts(-300, -300, W + 600, H + 600), { wash: PC.dusk, ink: null });
  paint(rectPts(-300, 900, W + 600, 700), { fill: PC.duskLo, fillOp: 200, bleed: .3, tex: .4, ink: null });
  glow(540, 1150, 420, '#FFE2A0', .6);
  paint(ellPts(540, 1180, 90, 90, 20), { wash: '#FFE6A0', ink: null });
  boilSeed(key + ' trees');
  for (const [tx, th, s] of [[-80, 700, 1.3], [1160, 680, 1.4], [200, 1000, .8], [900, 1020, .8]]) {
    paint(rectPts(tx - 26 * s, th, 52 * s, 1700 - th), { wash: '#3A2A2A', ink: null });
    for (let j = 0; j < 5; j++) paint(ellPts(tx + (hash(j + tx) - .5) * 300 * s, th - 40 + j * 50 - 140 * s, 210 * s, 130 * s, 14, 6), { wash: j % 2 ? '#2E3A2A' : '#3E4A34', ink: null });
  }
  boilSeed(key + ' path');
  paint(rectPts(-300, 1560, W + 600, 900), { wash: '#6A5A3A', fill: '#4A3E28', fillOp: 60, tex: .6, ink: null });
  paint([[420, 1560], [660, 1560], [900, 2000], [180, 2000]], { wash: '#C8A46A', fill: '#A0804A', fillOp: 50, tex: .5, ink: null });
}
// Kurukshetra: a dusty plain under a smoky sky, the two armies as rows of banners (left 11, right 7)
function kurukshetra(key, k = 1) {
  boilSeed(key + ' sky');
  paint(rectPts(-300, -300, W + 600, H + 600), { wash: '#C88A5A', ink: null });
  paint(rectPts(-300, 700, W + 600, 700), { fill: '#F2C48A', fillOp: 200, bleed: .3, tex: .4, ink: null });
  boilSeed(key + ' field');
  paint(rectPts(-300, 1380, W + 600, 1000), { wash: PC.field, fill: PC.fieldDk, fillOp: 60, tex: .6, ink: null });
  inkLine([[-300, 1380], [W + 300, 1380]], 1.4, PC.ink, 'ink', .5);
  for (let i = 0; i < 11; i++) banner(40 + (i % 6) * 70 + (i > 5 ? 35 : 0), 1500 + (i > 5 ? 110 : 0), 320 * Math.min(1, k * 2 - i * .08 + .2), '#9A3A8A', 'k' + i, PC.gold);
  for (let i = 0; i < 7; i++) banner(640 + (i % 4) * 90 + (i > 3 ? 45 : 0), 1500 + (i > 3 ? 110 : 0), 320 * Math.min(1, k * 2 - i * .08 + .2), '#E8862E', 'p' + i, '#2E7A3A');
  boilSeed(key + ' armies');
  for (const [x0, x1, n] of [[-40, 520, 22], [600, 1020, 14]]) for (let i = 0; i < n; i++) {
    const ax = lerp(x0, x1, (i + .5) / n), ay = 1640 + (i % 2) * 40, hh = 120 * Math.min(1, k * 1.5);
    if (hh < 4) continue;
    paint(ellPts(ax, ay - hh, 16, 18, 10), { wash: '#3A2A2A', ink: null });
    paint(rrPts(ax - 20, ay - hh + 12, 40, hh, 10), { wash: '#3A2A2A', ink: null });
    inkLine([[ax + 18, ay - hh - 60], [ax + 18, ay]], 2, '#3A2A2A', 'ink', 0);
    paint([[ax + 12, ay - hh - 60], [ax + 18, ay - hh - 82], [ax + 24, ay - hh - 60]], { wash: '#C8C8D0', ink: null });
  }
  for (let i = 0; i < 12; i++) { const dx = hash(i) * W, ph = frac(T * .2 + hash(i * 2)); paint(ellPts(dx, 1700 - ph * 60, 80, 20, 12), { wash: '#E2C89A', washOp: 120 * (1 - ph), ink: null }); }   // dust
}

// Cast sheet: studio.html?loop=panchaliCast, or node render.mjs --loop=panchaliCast --sheet=0.5 --cols=1 --w=1080
(() => {
  LOOPS.panchaliCast = t => {
    paint(rectPts(-40, -40, W + 80, H + 80), { wash: PAL.paper, ink: null });
    shanvi(150, 640, 20, { eyes: 'happy', mouth: 'grin', handR: [4.6, -21], bendR: 1 });
    shanvi(380, 640, 20, { look: 'saree', eyes: 'teary', mouth: 'wobble', handR: [3.2, -14], armR: flyerHeld() });
    ravi(620, 640, 19, { eyes: 'happy', mouth: 'smile', handR: [5, -16], armR: chai });
    saas(860, 640, 21, { eyes: 'angry', mouth: 'open', handR: [6.6, -19.4], bendR: .6 });
    aunty(0, 140, 1240, 19, { eyes: 'happy', mouth: 'laugh' });
    aunty(1, 340, 1240, 19, { eyes: 'look', mouth: 'grin' });
    kid(500, 1240, 18, { eyes: 'wide', mouth: 'O' });
    draupadi(800, 1240, 21, { ring: 1, mouth: 'smile' });
    yudhishthira(110, 1860, 15, { mouth: 'smile' });
    bhima(300, 1860, 15, { gada: 'shoulder', eyes: 'angry', mouth: 'flat' });
    arjunaP(480, 1860, 15, { mouth: 'flat' });
    nakula(640, 1860, 15, {});
    sahadeva(780, 1860, 15, {});
    shakuni(940, 1860, 15, { eyes: 'smug', mouth: 'smug' });
  };
  LOOPS.panchaliCast.len = 4;
  // the women's faces side by side (each her own: node render.mjs --loop=panchaliFaces --sheet=0.5 --cols=1 --w=1080)
  LOOPS.panchaliFaces = t => {
    paint(rectPts(-40, -40, W + 80, H + 80), { wash: PAL.paper, ink: null });
    camBegin(540, 960, 1);
    shanvi(250, 1250, 40, { look: 'saree', mouth: 'smile' });
    saas(800, 1250, 40, {});
    aunty(0, 250, 2250, 40, {});
    aunty(1, 800, 2250, 40, {});
    camEnd();
  };
  LOOPS.panchaliFaces2 = t => {
    paint(rectPts(-40, -40, W + 80, H + 80), { wash: PAL.paper, ink: null });
    shanvi(300, 1500, 46, { mouth: 'smile' });
    draupadi(780, 1500, 46, {});
  };
})();
