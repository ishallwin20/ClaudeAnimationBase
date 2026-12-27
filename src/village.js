// village.js: a north Indian village in the Painted style: its people (on the shared rigs), its houses and the things in
// them, a police jeep and its officers. First used by LESSONS FROM LEGEND: Arjun (ad 164). Load after office.js (megha(),
// boss()), teen.js, parvati.js (ghunghat) and narada.js. Pure functions of their arguments (and T for boil).
//
//   VL                                       the palette
// People
//   vElder(x, y, u, o)                       a village man on the boss's rig: a white kurta and dhoti, a pagdi, a handlebar
//                                            moustache. o.pagdi, o.jacket, o.age, o.sit: 1 (cross-legged), o.pal: see boss()
//   vWoman(x, y, u, o)                       a village woman on Parvati's rig in an odhni: o.ghunghat 0..1 draws it over her
//                                            face, o.face gives her her own face, o.pal her colours
//   vOfficer(x, y, u, o), vLadyOfficer(…)    the police: khaki, a peaked cap, stars, a brown belt
//   policeCap(u, sw)                         the cap alone (a hat hook, head space)
//   vCuffs(a, b, s)                          handcuffs between two world points (bossHand() of each side)
// Sets (the floor line is VFL; all in world px, camBegin() frames them)
//   vLane(key, o)                            the lane outside the house: mustard fields, a limewashed house with a geru band and
//                                            mandana motifs, a blue door; o.wed: marigolds, bulbs, a SHUBH VIVAH cloth; o.sign
//   vCourtyard(key, o)                       inside: a mud-plastered wall, a niche with a lamp, a tulsi pot, a brick floor; o.wed
//                                            swags and bulbs; o.kitchen: a shelf of steel plates and hanging pots (shelfX, shelfY)
//   vChaupal(key, o)                         where the men sit: a neem tree, the evening sky, dust
//   vRoof(key, o)                            a rooftop at night: stars, the moon, far roofs, a parapet; o.bulbs, o.city (a skyline)
// Things
//   vKhatiya(x, y, w, key)                   a rope cot, y its sitting edge (a sitter's y is about y - 14)
//   vHookah(x, y, s, key, smoke)             · vFire(x, y, s, key, k, o)  a small fire of sticks, k its strength
//   vChulha(key, x0, x1, y, o)               the mud platform with a stove, a tawa and rotis (hides the cook's legs); o.fireX
//   vToran(x0, y0, x1, y1, key)              mango leaves and marigolds · vSwag(...)  a marigold string · vBulbs(...)  coloured bulbs
//   vMandap(key, o)                          the wedding canopy with its fire · vJeep(x, y, s, key, o)  a police jeep (o.blink 0..1)
//   vSiren(k)                                red and blue light over the whole frame (screen space; call after camEnd)
//   vBlanket(x0, x1, y, key, col)            a blanket over people sitting on the ground (hides what's under the waist)
//   vGarland(u, sw)                          a chest hook: a wedding garland · vBrawl(x, y, s, key, k)  a cartoon scuffle in a dust cloud
const VL = {
  ink: '#2A2230', cream: '#FFF5E2', gold: '#F5C542', goldDk: '#B8862E', marigold: '#F5A623', marigoldDk: '#F15A24', leaf: '#4E8A3E', leafDk: '#2E5E2E',
  sky: '#CFE4EE', skyLo: '#F8E4C0', mustard: '#E8C23A', mustardDk: '#8AA04A', lime: '#F4E8D2', limeDk: '#D8C4A0', geru: '#B4502E', geruDk: '#8A3820',
  door: '#2E7A9A', doorDk: '#1E5670', dust: '#DCC096', dustDk: '#B8976A', mud: '#E2C69A', mudDk: '#BE9A68', brick: '#C07A58', brickDk: '#8E5238',
  wood: '#8A5A34', woodDk: '#5E3A1E', rope: '#EAD9B4', ropeDk: '#B89A68', brass: '#D8A43A', brassDk: '#9A7020', steel: '#C8CED6', steelDk: '#8A929E',
  night: '#20264E', nightLo: '#3E3A6E', roofN: '#5A4660', roofNDk: '#3C2E48', khaki: '#B89A62', khakiDk: '#8E7240', khakiLt: '#D2B884',
  fire: ['#C8321E', '#F07A22', '#FFB43A', '#FFF0A8'],
};
const VFL = 1680;

// ---------------------------------------------------------------- people
const V_KURTA = { shirt: '#F8F2E4', shirtDk: '#D6CBB2', trouser: '#F0E8D4', trouserDk: '#CABD9E', shoe: '#8A4A26', skin: '#B87E54', skinDk: '#925C36', skinLt: '#D89E74', belt: '#D6CBB2' };
function vElder(x, y, u, o = {}) { return boss(x, y, u, { boilKey: 'vel', seed: 6, kurta: true, tie: false, belly: .5, stache: 'handlebar', pagdi: '#E8672E', age: .8, ...o, pal: { ...V_KURTA, ...(o.pal || {}) } }); }
const V_ODHNI = { skin: '#CE9468', skinDk: '#A87048', skinLt: '#EAB88E', saree: '#C8402E', sareeDk: '#962A1E', sareeLt: '#E8705E', blouse: '#2E7A5A', blouseDk: '#1E5A40', veil: '#F0A02E', veilDk: '#C87A18', bangle: '#C8283A', lip: '#A8505A' };
function vWoman(x, y, u, o = {}) {
  const pal = { ...V_ODHNI, ...(o.pal || {}) };
  return parvati(x, y, u, { boilKey: 'vwo', seed: 9, crown: false, veil: 1, col: pal.skin, dk: pal.skinDk, lt: pal.skinLt, ...o, pal, face: { tikka: false, ...(o.face || {}) } });
}
// a khaki peaked cap (head space of boss() and megha(): brow about -21.6, top -24.5)
const policeCap = (u, sw) => {
  const P = pts => U(pts, u);
  boilSeed('police cap');
  paint(P([[-3.3, -22.0], [-4.0, -23.7], [-2.6, -25.0], [0, -25.5], [2.6, -25.0], [4.0, -23.7], [3.3, -22.0], [0, -22.5]]), { wash: VL.khaki, fill: VL.khakiDk, fillOp: 60, tex: .5, ink: VL.ink, sw: sw * .8, curv: .3 });
  paint(P([[-3.35, -21.9], [-3.35, -22.8], [0, -23.35], [3.35, -22.8], [3.35, -21.9], [0, -22.4]]), { wash: '#5A2A1E', ink: VL.ink, sw: sw * .6, curv: .2 });
  paint(P([[-3.0, -21.9], [0, -22.4], [3.0, -21.9], [2.3, -21.1], [0, -20.95], [-2.3, -21.1]]), { wash: '#2A2230', ink: VL.ink, sw: sw * .6, curv: .3 });
  paint(starPts(0, -23.9 * u, .62 * u, .5, 5), { wash: VL.gold, ink: VL.ink, sw: sw * .35 });
};
const V_KHAKI = { shirt: VL.khaki, shirtDk: VL.khakiDk, trouser: '#A88A54', trouserDk: '#7E6434', belt: '#5A2A1E', shoe: '#5A2E1A', skin: '#C08A5E', skinDk: '#9A683E', skinLt: '#DCA87C' };
const vStars = (u, sw) => { boilSeed('stars'); for (const s of [-1, 1]) for (const k of [0, 1]) paint(starPts(s * (2.2 + k * .55) * u, -16.75 * u, .24 * u, .5, 5), { wash: VL.gold, ink: null }); paint(rectPts(.7 * u, -15.3 * u, 1.5 * u, .5 * u), { wash: '#2A2230', ink: null }); };
function vOfficer(x, y, u, o = {}) { return boss(x, y, u, { boilKey: 'vof', seed: 17, blazer: false, tie: false, belly: .35, hat: policeCap, chest: vStars, ...o, pal: { ...V_KHAKI, ...(o.pal || {}) } }); }
function vLadyOfficer(x, y, u, o = {}) {
  return megha(x, y, u, { boilKey: 'vlo', seed: 19, dress: 'gym', hair: 'low', specs: false, lanyard: false, watch: true, hat: policeCap, chest: vStars, ...o,
    pal: { tee: VL.khaki, teeDk: VL.khakiDk, teeLt: VL.khakiLt, track: '#A88A54', trackDk: '#7E6434', stripe: '#A88A54', sneaker: '#5A2E1A', sneakerDk: '#3E1E10', sole: '#2A1A12', skin: '#D09A6E', skinDk: '#AC764C', skinLt: '#ECC098', ...(o.pal || {}) } });
}
function vCuffs(a, b, s = 1, key = 'cuffs') {
  boilSeed(key);
  inkLine([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 12 * s], b], 3 * s, VL.steelDk, 'ink', .4);
  for (const p of [a, b]) { paint(ellPts(p[0], p[1] - 12 * s, 17 * s, 10 * s, 14), { wash: null, ink: VL.ink, sw: 2.6 * s }); paint(ellPts(p[0], p[1] - 12 * s, 17 * s, 10 * s, 14), { wash: null, ink: '#E8EEF4', sw: 1.5 * s }); }
}
const vGarland = (u, sw) => {   // a wedding garland: marigolds and roses down to the waist (body space of megha() / teen())
  boilSeed('garland');
  const pts = [[-2.3, -16.9], [-2.2, -14.6], [-1.4, -12.4], [0, -11.4], [1.4, -12.4], [2.2, -14.6], [2.3, -16.9]], C = through(U(pts, u));
  C.forEach(([x, y], i) => { if (i % 2 === 0) paint(ellPts(x, y, .52 * u, .5 * u, 10, .05 * u), { wash: [VL.marigold, VL.marigoldDk, '#D2283A'][(i / 2) % 3], ink: VL.ink, sw: sw * .3 }); });
  paint(ellPts(0, -10.9 * u, .8 * u, .75 * u, 12, .08 * u), { wash: '#D2283A', ink: VL.ink, sw: sw * .4 });
};

// ---------------------------------------------------------------- strings, lights, fire
const _vArc = (x0, y0, x1, y1, sag, n) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n; return [lerp(x0, x1, k), lerp(y0, y1, k) + Math.sin(k * Math.PI) * sag]; });
function vSwag(x0, y0, x1, y1, sag, key, r = 13) {
  boilSeed(key); const n = Math.max(4, Math.round(Math.hypot(x1 - x0, y1 - y0) / (r * 1.75)));
  _vArc(x0, y0, x1, y1, sag, n).forEach(([x, y], i) => paint(ellPts(x, y, r, r, 8), { wash: i % 2 ? VL.marigold : VL.marigoldDk, ink: null }));
}
function vToran(x0, x1, y, key) {
  boilSeed(key); inkLine([[x0, y], [x1, y]], 2.4, VL.leafDk, 'ink', 0);
  const n = Math.round((x1 - x0) / 34);
  for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), sw = Math.sin(T * 1.6 + i) * 3; if (i % 2) paint([[x - 10, y], [x + 10, y], [x + 13 + sw, y + 26], [x + sw, y + 58], [x - 13 + sw, y + 26]], { wash: VL.leaf, ink: VL.leafDk, sw: .5, curv: .4 }); else for (let k = 0; k < 2; k++) paint(ellPts(x, y + 8 + k * 20, 11, 11, 8), { wash: k ? VL.marigoldDk : VL.marigold, ink: null }); }
}
function vBulbs(x0, y0, x1, y1, sag, key, on = 1, n = 9) {
  boilSeed(key); const A = _vArc(x0, y0, x1, y1, sag, n); inkLine(A, 1.4, '#3A2E3A', 'inkfine', .3);
  A.forEach(([x, y], i) => { const c = ['#FF5A4A', '#FFD25A', '#5AC8FF', '#7AE28A'][i % 4], tw = .55 + .45 * Math.sin(T * 4 + i * 1.7); if (on > 0) glow(x, y + 12, 34, c, .5 * on * tw); paint(ellPts(x, y + 11, 7, 10, 8), { wash: c, ink: null }); });
}
// a small fire of sticks at (x, y) its base; k its strength (a leap: 1.6+); o.sparks, o.glow (radius ×)
function vFire(x, y, s, key, k = 1, o = {}) {
  boilSeed(key + ' logs');
  for (const [a, b, r] of [[-60, 0, .22], [60, 0, -.22], [0, 8, .02]]) { push(); translate(x + a * .3 * s, y + b * s); rotate(r); paint(rrPts(-86 * s, -13 * s, 172 * s, 26 * s, 12 * s), { wash: VL.woodDk, fill: '#2A1812', fillOp: 60, tex: .5, ink: VL.ink, sw: .9 }); paint(ellPts(-84 * s, 0, 7 * s, 12 * s, 10), { wash: '#C89A6A', ink: VL.ink, sw: .5 }); pop(); }
  if (k <= 0) return;
  boilSeed(key + ' glow'); glow(x, y - 60 * s * k, 430 * s * (o.glow ?? 1) * Math.min(1.7, k), '#FF9A3A', .62);
  const wk = 1 + Math.max(0, k - 1) * .5;   // a leaping fire is wider too
  [[1, 0], [.76, 1.3], [.52, 2.1], [.28, 3.4]].forEach(([w, ph], j) => {
    boilSeed(key + ' fl' + j);
    const pts = [[x - 62 * s * w, y - 6 * s]], n = k > 1.6 ? 6 : 4;
    for (let i = 0; i < n; i++) { const e = i / (n - 1) - .5, fx = x + e * 100 * s * w * wk, hh = (104 + 66 * Math.sin(i * 2.1 + j + 1)) * s * w * k * (1 + .2 * Math.sin(T * (9 + i) + ph + i)) * (n > 4 ? 1.05 - e * e * 2.2 : 1), hw = 13 * s * w * wk; pts.push([fx - hw, y - hh * .5], [fx + Math.sin(T * 7 + i + ph) * 9 * s * wk, y - hh], [fx + hw, y - hh * .5]); }
    pts.push([x + 62 * s * w, y - 6 * s], [x, y + 8 * s]);
    paint(pts, { wash: VL.fire[j], ink: j ? null : VL.ink, sw: .6, curv: .5 });
  });
  boilSeed(key + ' sparks');
  for (let i = 0; i < 6; i++) { const ph = frac(T * .8 + i / 6); paint(ellPts(x + Math.sin(i * 3.3 + T * 2.6) * 46 * s, y - (110 + ph * 240) * s * Math.min(1.5, k), 3.4, 3.4, 6), { wash: '#FFD27A', washOp: 255 * (1 - ph), ink: null }); }
}

// ---------------------------------------------------------------- sets
// white mandana motifs on a geru band
function _vMandana(x0, x1, y, h, key) {
  boilSeed(key);
  for (let x = x0 + h * .5, i = 0; x < x1; x += h * 1.1, i++) {
    if (i % 2) { paint(starPts(x, y + h / 2, h * .32, .5, 8), { wash: null, ink: '#FFF5E6', sw: 1.3 }); paint(ellPts(x, y + h / 2, h * .09, h * .09, 8), { wash: '#FFF5E6', ink: null }); }
    else { inkLine([[x - h * .3, y + h * .8], [x, y + h * .2], [x + h * .3, y + h * .8], [x - h * .3, y + h * .8]], 1.6, '#FFF5E6', 'ink', 0); paint(ellPts(x, y + h * .6, h * .06, h * .06, 6), { wash: '#FFF5E6', ink: null }); }
  }
}
function vLane(key, o = {}) {
  boilSeed(key + ' sky');
  paint(rectPts(-700, -300, W + 1500, 1700), { wash: o.sky || VL.sky, ink: null });
  paint(rectPts(-700, 760, W + 1500, 560), { fill: o.skyLo || VL.skyLo, fillOp: 190, bleed: .3, tex: .3, ink: null });
  boilSeed(key + ' trees'); for (let i = 0; i < 5; i++) paint(ellPts(-420 + i * 230, 1220, 130, 90 + hash(i) * 50, 14, 4), { wash: '#8EA86A', ink: null });
  boilSeed(key + ' field');
  paint(rectPts(-700, 1250, 1500, 460), { wash: VL.mustardDk, ink: null });
  for (let r = 0; r < 4; r++) paint(rectPts(-700, 1254 + r * 88, 1500, 48 + r * 5), { wash: VL.mustard, washOp: 235, ink: null });
  for (let i = 0; i < 26; i++) paint(ellPts(-560 + hash(i) * 1040, 1262 + hash(i * 3) * 360, 9, 7, 7), { wash: '#FFE27A', ink: null });
  // the house
  const hx = o.houseX ?? 470;
  boilSeed(key + ' house');
  paint(rectPts(hx, 830, 1100, VFL - 830), { wash: VL.lime, fill: VL.limeDk, fillOp: 45, tex: .6, ink: VL.ink, sw: 1.4 });
  paint(rectPts(hx - 22, 800, 1144, 44), { wash: VL.limeDk, ink: VL.ink, sw: 1.1 });
  for (let i = 0; i < 12; i++) paint(rectPts(hx + 10 + i * 92, 754, 46, 48), { wash: VL.lime, ink: VL.ink, sw: .9 });
  paint(rectPts(hx, 1470, 1100, VFL - 1470), { wash: VL.geru, fill: VL.geruDk, fillOp: 55, tex: .6, ink: VL.ink, sw: 1 });
  _vMandana(hx + 10, hx + 220, 1500, 120, key + ' m1'); _vMandana(hx + 560, hx + 1080, 1500, 120, key + ' m2');
  const dx = hx + 390;   // the door
  boilSeed(key + ' door');
  paint(rectPts(dx - 158, 1108, 316, VFL - 1108), { wash: VL.wood, ink: VL.ink, sw: 1.3 });
  if (o.open) paint(rectPts(dx - 130, 1136, 260, VFL - 1136), { wash: '#4A2E22', ink: null });
  else { paint(rectPts(dx - 130, 1136, 260, VFL - 1136), { wash: VL.door, fill: VL.doorDk, fillOp: 55, tex: .5, ink: VL.ink, sw: 1 }); inkLine([[dx, 1136], [dx, VFL]], 2.4, VL.ink, 'ink', 0); for (const s of [-1, 1]) { for (const yy of [1180, 1420]) paint(rectPts(dx + s * 65 - 44, yy, 88, 190), { wash: null, ink: VL.doorDk, sw: 1.4 }); paint(ellPts(dx + s * 18, 1410, 9, 9, 10), { wash: VL.brass, ink: VL.ink, sw: .6 }); } }
  boilSeed(key + ' win'); paint(rectPts(hx + 690, 1130, 170, 210), { wash: VL.wood, ink: VL.ink, sw: 1.1 }); paint(rectPts(hx + 708, 1148, 134, 174), { wash: '#5A3A2A', ink: null }); for (let i = 1; i < 4; i++) inkLine([[hx + 708 + i * 33, 1148], [hx + 708 + i * 33, 1322]], 3, VL.door, 'ink', 0);
  if (o.wed) {
    for (let i = 0; i < 4; i++) vSwag(hx + 6 + i * 270, 850, hx + 276 + i * 270, 850, 78, key + ' sw' + i, 12);
    vBulbs(hx, 838, hx + 560, 838, 34, key + ' b1', 1, 10); vBulbs(hx + 560, 838, hx + 1100, 838, 34, key + ' b2', 1, 10);
    vToran(dx - 158, dx + 158, 1106, key + ' tr');
    for (const s of [-1, 1]) { boilSeed(key + ' pot' + s); paint(ellPts(dx + s * 205, VFL - 34, 44, 40, 16), { wash: VL.brass, fill: VL.brassDk, fillOp: 50, ink: VL.ink, sw: .9 }); for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * .45; paint([[dx + s * 205 - 9, VFL - 70], [dx + s * 205 + Math.cos(a) * 54, VFL - 74 + Math.sin(a) * 46], [dx + s * 205 + 9, VFL - 70]], { wash: VL.leaf, ink: VL.leafDk, sw: .5, curv: .4 }); } paint(ellPts(dx + s * 205, VFL - 92, 24, 27, 14), { wash: '#8A5A34', ink: VL.ink, sw: .7 }); }
  }
  if (o.sign) { boilSeed(key + ' sign'); const w = Math.sin(T * 1.3) * 4; paint([[dx - 300, 960], [dx + 300, 960], [dx + 296, 1074 + w], [dx, 1086 - w], [dx - 296, 1074 + w]], { wash: '#D2286A', fill: '#A01A4E', fillOp: 40, tex: .4, ink: VL.ink, sw: 1.2, curv: .1 }); inkLine([[dx - 290, 972], [dx + 290, 972]], 3, VL.gold, 'ink', 0); inkLine([[dx - 284, 1062 + w], [dx, 1072 - w], [dx + 284, 1062 + w]], 3, VL.gold, 'ink', .2); letter(o.sign, dx, 1020, 70, '#FFE69A', { ink: false, rot: 0, maxW: 540 }); }
  flushLetters();
  boilSeed(key + ' ground');
  paint(rectPts(-700, VFL, W + 1500, 900), { wash: VL.dust, fill: VL.dustDk, fillOp: 45, tex: .6, ink: null });
  inkLine([[-700, VFL], [W + 800, VFL]], 1.8, VL.ink, 'ink', .1);
  for (let i = 0; i < 6; i++) paint(ellPts(-300 + hash(i * 5) * 1700, VFL + 70 + hash(i) * 260, 46, 9, 9, 3), { wash: VL.dustDk, washOp: 130, ink: null });
}
function vCourtyard(key, o = {}) {
  boilSeed(key + ' wall');
  paint(rectPts(-500, -300, W + 1000, VFL + 300), { wash: o.wall || VL.mud, ink: null });
  paint(rectPts(-500, 1330, W + 1000, VFL - 1330), { fill: o.wallDk || VL.mudDk, fillOp: 100, bleed: .25, tex: .5, ink: null });
  if (o.sky !== false) { paint(rectPts(-500, -300, W + 1000, 940), { wash: VL.sky, ink: null }); paint(rectPts(-500, 620, W + 1000, 40), { wash: VL.mudDk, ink: VL.ink, sw: 1.2 }); }
  if (o.niche !== false) { const nx = o.nicheX ?? 880; boilSeed(key + ' niche'); paint([[nx - 60, 1010], [nx - 60, 880], [nx, 810], [nx + 60, 880], [nx + 60, 1010]], { wash: '#A87A4A', ink: VL.ink, sw: 1, curv: .1 }); glow(nx, 960, 110, '#FFC24A', .55); paint([[nx - 24, 984], [nx + 24, 984], [nx + 14, 1002], [nx - 14, 1002]], { wash: '#C8642E', ink: VL.ink, sw: .6 }); paint([[nx - 6, 984], [nx, 948 - Math.sin(T * 9) * 4], [nx + 6, 984]], { wash: '#FFD25A', ink: null, curv: .5 }); }
  if (o.kitchen) {
    boilSeed(key + ' shelf'); const sx = o.shelfX ?? 330, sy = o.shelfY ?? 980;
    paint(rectPts(sx - 230, sy, 460, 24), { wash: VL.wood, ink: VL.ink, sw: 1 });
    for (let i = 0; i < 5; i++) { paint(ellPts(sx - 184 + i * 92, sy - 46, 40, 42, 18), { wash: VL.steel, fill: VL.steelDk, fillOp: 40, ink: VL.ink, sw: .9 }); paint(ellPts(sx - 184 + i * 92, sy - 46, 26, 28, 16), { wash: null, ink: VL.steelDk, sw: .7 }); }
    for (let i = 0; i < 3; i++) { const px = sx - 150 + i * 150; inkLine([[px, sy + 24], [px, sy + 60]], 1.6, VL.ink, 'inkfine', 0); paint(ellPts(px, sy + 96, 40, 36, 16), { wash: i % 2 ? VL.steel : VL.brass, fill: i % 2 ? VL.steelDk : VL.brassDk, fillOp: 50, ink: VL.ink, sw: .8 }); }
  }
  if (o.tulsi) { const tx = o.tulsi; boilSeed(key + ' tulsi'); paint(rectPts(tx - 62, VFL - 170, 124, 170), { wash: VL.geru, fill: VL.geruDk, fillOp: 50, ink: VL.ink, sw: 1.1 }); _vMandana(tx - 60, tx + 40, VFL - 136, 92, key + ' tm'); boilSeed(key + ' tleaf'); inkLine([[tx, VFL - 170], [tx, VFL - 260]], 5, VL.woodDk, 'ink', 0); for (let i = 0; i < 9; i++) paint(ellPts(tx + (hash(i) - .5) * 110, VFL - 230 - hash(i * 3) * 90, 26, 18, 9, 3, i), { wash: i % 2 ? VL.leaf : '#6EA85A', ink: VL.leafDk, sw: .5 }); }
  if (o.wed) { for (let i = 0; i < 4; i++) vSwag(-160 + i * 350, 690, 190 + i * 350, 690, 120, key + ' ws' + i, 14); vBulbs(-160, 672, 540, 672, 50, key + ' wb1', 1, 9); vBulbs(540, 672, 1240, 672, 50, key + ' wb2', 1, 9); }
  boilSeed(key + ' floor');
  paint(rectPts(-500, VFL, W + 1000, 900), { wash: VL.brick, fill: VL.brickDk, fillOp: 50, tex: .5, ink: null });
  inkLine([[-500, VFL], [W + 500, VFL]], 2, VL.ink, 'ink', 0);
  for (let r = 1; r < 4; r++) inkLine([[-500, VFL + r * r * 26 + 30], [W + 500, VFL + r * r * 26 + 30]], .8, VL.brickDk, 'inkfine', 0);
}
function vChaupal(key, o = {}) {
  boilSeed(key + ' sky');
  paint(rectPts(-500, -300, W + 1000, 1800), { wash: '#F6C88A', ink: null });
  paint(rectPts(-500, -300, W + 1000, 900), { fill: '#C87A6A', fillOp: 150, bleed: .35, tex: .3, ink: null });
  glow(260, 1180, 420, '#FFE0A0', .6); paint(ellPts(260, 1200, 74, 74, 22), { wash: '#FFEFC0', ink: null });
  boilSeed(key + ' far'); paint(rectPts(-500, 1270, W + 1000, 300), { wash: '#B88A4A', ink: null }); for (let i = 0; i < 5; i++) { const hx = -200 + i * 300; paint([[hx, 1300], [hx, 1200 - hash(i) * 40], [hx + 150, 1200 - hash(i) * 40], [hx + 150, 1300]], { wash: '#A8744A', ink: null }); }
  boilSeed(key + ' neem'); const nx = o.treeX ?? 980;
  paint([[nx - 60, VFL + 10], [nx - 38, 1200], [nx - 90, 740], [nx + 80, 740], [nx + 46, 1200], [nx + 74, VFL + 10]], { wash: '#6A4630', fill: '#45291A', fillOp: 60, tex: .6, ink: VL.ink, sw: 1.4, curv: .3 });
  for (let i = 0; i < 9; i++) paint(ellPts(nx - 420 + hash(i * 2.3) * 760, 560 + hash(i * 1.7) * 280, 210, 120, 16, 8), { wash: i % 2 ? '#5E8A44' : '#4A7438', ink: null });
  boilSeed(key + ' ground');
  paint(rectPts(-500, 1520, W + 1000, 1100), { wash: '#D8AE78', fill: '#A87E4E', fillOp: 50, tex: .6, ink: null });
  inkLine([[-500, 1520], [W + 500, 1520]], 1.4, '#8A5E3A', 'ink', .2);
}
function vRoof(key, o = {}) {
  boilSeed(key + ' sky');
  paint(rectPts(-600, -400, W + 1200, 2200), { wash: VL.night, ink: null });
  paint(rectPts(-600, 900, W + 1200, 640), { fill: VL.nightLo, fillOp: 190, bleed: .3, tex: .3, ink: null });
  for (let i = 0; i < 34; i++) paint(ellPts(-300 + hash(i * 1.3) * 1700, 380 + hash(i * 7.7) * 860, 2.4 + hash(i) * 2, 2.4 + hash(i) * 2, 6), { wash: '#FFFFFF', washOp: 120 + 110 * Math.sin(T * 1.8 + i * 2), ink: null });
  if (o.moon !== false) { const [mx, my] = o.moon || [880, 760]; glow(mx, my, 190, '#DCE6FF', .4); paint(ellPts(mx, my, 48, 48, 24), { wash: '#F6F2DE', ink: null }); paint(ellPts(mx + 20, my - 8, 42, 44, 24), { wash: VL.night, washOp: 235, ink: null }); }
  if (o.city) {   // tall blocks with lit windows
    boilSeed(key + ' city');
    for (let i = 0; i < 9; i++) { const bx = -260 + i * 185, bh = 260 + hash(i * 3.1) * 330; paint(rectPts(bx, 1500 - bh, 160, bh), { wash: i % 2 ? '#2E3260' : '#383A6E', ink: '#1A1E3E', sw: .8 }); for (let r = 0; r < Math.floor(bh / 62); r++) for (let c = 0; c < 3; c++) if (hash(i * 31 + r * 7 + c) > .42) paint(rectPts(bx + 22 + c * 44, 1500 - bh + 26 + r * 60, 24, 28), { wash: hash(i + r * c) > .5 ? '#FFD98A' : '#FFEFC0', washOp: 230, ink: null }); }
  } else {   // far village roofs, a temple's flag, a few warm windows
    boilSeed(key + ' far');
    for (let i = 0; i < 8; i++) { const bx = -260 + i * 205, bh = 90 + hash(i * 3.7) * 110; paint(rectPts(bx, 1500 - bh, 190, bh + 20), { wash: i % 2 ? '#34305E' : '#2C2A54', ink: null }); if (i % 3 !== 1) paint(rectPts(bx + 60 + hash(i) * 50, 1500 - bh * .62, 24, 30), { wash: '#FFC86A', washOp: 220, ink: null }); }
    paint([[70, 1420], [96, 1270], [120, 1190], [144, 1270], [170, 1420]], { wash: '#28264E', ink: null, curv: .2 }); inkLine([[120, 1190], [120, 1140]], 2, '#28264E', 'ink', 0); paint([[120, 1140], [156, 1150], [120, 1164]], { wash: '#C85A2E', ink: null });
  }
  boilSeed(key + ' parapet');
  paint(rectPts(-600, 1470, W + 1200, 150), { wash: VL.roofN, fill: VL.roofNDk, fillOp: 60, tex: .6, ink: VL.ink, sw: 1.3 });
  paint(rectPts(-600, 1452, W + 1200, 34), { wash: mixCol(VL.roofN, '#FFFFFF', .12), ink: VL.ink, sw: 1 });
  for (let i = 0; i < 12; i++) paint(rectPts(-560 + i * 150, 1520, 60, 62), { wash: '#2E2440', ink: null });
  if (o.bulbs) { vBulbs(-200, 1440, 380, 1440, 44, key + ' rb1', 1, 9); vBulbs(380, 1440, 960, 1440, 44, key + ' rb2', 1, 9); vBulbs(960, 1440, 1400, 1440, 36, key + ' rb3', 1, 7); }
  boilSeed(key + ' floor');
  paint(rectPts(-600, 1610, W + 1200, 1000), { wash: '#6A4A52', fill: '#46303E', fillOp: 60, tex: .6, ink: null });
  inkLine([[-600, 1612], [W + 600, 1612]], 1.6, VL.ink, 'ink', 0);
  for (let i = 0; i < 5; i++) inkLine([[-600, 1690 + i * i * 22], [W + 600, 1690 + i * i * 22]], .8, '#46303E', 'inkfine', 0);
}

// ---------------------------------------------------------------- things
function vKhatiya(x, y, w, key) {
  boilSeed(key);
  for (const s of [-1, 1]) paint(rectPts(x + s * (w / 2 - 34) - 13, y - 34, 26, 90), { wash: VL.woodDk, ink: VL.ink, sw: .8 });
  paint([[x - w / 2 + 34, y - 62], [x + w / 2 - 34, y - 62], [x + w / 2, y], [x - w / 2, y]], { wash: VL.rope, fill: VL.ropeDk, fillOp: 50, tex: .5, ink: VL.ink, sw: 1.1 });
  for (let i = 1; i < 14; i++) { const k = i / 14; inkLine([[x - w / 2 + 34 + k * (w - 68), y - 60], [x - w / 2 + Math.min(1, k + .06) * w, y - 2]], .8, VL.ropeDk, 'inkfine', 0); inkLine([[x - w / 2 + 34 + k * (w - 68), y - 60], [x - w / 2 + Math.max(0, k - .06) * w, y - 2]], .8, VL.ropeDk, 'inkfine', 0); }
  paint(rrPts(x - w / 2 - 14, y - 10, w + 28, 30, 13), { wash: VL.wood, fill: VL.woodDk, fillOp: 50, tex: .5, ink: VL.ink, sw: 1.1 });
  for (const s of [-1, 1]) { const lx = x + s * (w / 2 - 6); paint([[lx - 17, y - 26], [lx + 17, y - 26], [lx + 13, y + 40], [lx + 17, y + 66], [lx + 9, y + 118], [lx - 9, y + 118], [lx - 17, y + 66], [lx - 13, y + 40]], { wash: VL.wood, fill: VL.woodDk, fillOp: 50, ink: VL.ink, sw: 1, curv: .2 }); }
}
function vHookah(x, y, s, key, smoke = 1) {
  boilSeed(key);
  paint([[x - 44 * s, y + 6 * s], [x - 26 * s, y - 14 * s], [x + 26 * s, y - 14 * s], [x + 44 * s, y + 6 * s]], { wash: VL.brassDk, ink: VL.ink, sw: .9 });
  paint(ellPts(x, y - 46 * s, 50 * s, 46 * s, 18), { wash: VL.brass, fill: VL.brassDk, fillOp: 55, tex: .4, ink: VL.ink, sw: 1 });
  paint(rectPts(x - 11 * s, y - 250 * s, 22 * s, 170 * s), { wash: VL.wood, ink: VL.ink, sw: .8 });
  for (const k of [110, 160, 210]) paint(ellPts(x, y - k * s, 17 * s, 9 * s, 12), { wash: VL.brass, ink: VL.ink, sw: .6 });
  paint([[x - 34 * s, y - 292 * s], [x + 34 * s, y - 292 * s], [x + 18 * s, y - 250 * s], [x - 18 * s, y - 250 * s]], { wash: VL.geru, ink: VL.ink, sw: .8 });
  paint(ellPts(x, y - 294 * s, 30 * s, 8 * s, 12), { wash: '#FF7A2A', ink: null });
  if (smoke > 0) { boilSeed(key + ' smoke'); for (let i = 0; i < 4; i++) { const a = frac(T * .3 + i / 4); paint(ellPts(x + Math.sin(a * 5 + i) * 22 * s, y - (310 + a * 170) * s, (9 + a * 28) * s, (7 + a * 22) * s, 11), { wash: '#F2E6DC', washOp: 120 * (1 - a) * smoke, ink: null }); } }
}
function vChulha(key, x0, x1, y, o = {}) {
  boilSeed(key);
  paint(rectPts(x0, y, x1 - x0, 460), { wash: '#C89A66', fill: '#9A6E40', fillOp: 55, tex: .6, ink: VL.ink, sw: 1.3 });
  paint(rectPts(x0 - 10, y - 8, x1 - x0 + 20, 34), { wash: '#D8AE7C', ink: VL.ink, sw: 1 });
  _vMandana(x0 + 20, x1 - 30, y + 60, 110, key + ' md');
  const fx = o.fireX;
  if (fx != null) {
    boilSeed(key + ' stove');
    paint([[fx - 118, y], [fx - 104, y - 96], [fx + 104, y - 96], [fx + 118, y]], { wash: '#B07A48', fill: '#7A4E2A', fillOp: 50, ink: VL.ink, sw: 1.2, curv: .15 });
    paint([[fx - 58, y], [fx - 50, y - 56], [fx + 50, y - 56], [fx + 58, y]], { wash: '#3A1E14', ink: VL.ink, sw: .8, curv: .3 });
    glow(fx, y - 40, 170, '#FF9A3A', .6);
    for (let j = 0; j < 3; j++) { const pts = [[fx - 44 + j * 11, y - 2]]; for (let i = 0; i < 3; i++) { const px = fx + (i - 1) * (30 - j * 8), hh = (46 - j * 12) * (1 + .25 * Math.sin(T * 10 + i * 2 + j)); pts.push([px, y - hh]); if (i < 2) pts.push([px + 14, y - hh * .5]); } pts.push([fx + 44 - j * 11, y - 2]); paint(pts, { wash: VL.fire[j + 1], ink: null, curv: .5 }); }
    paint(ellPts(fx, y - 102, 108, 17, 20), { wash: '#2E2A30', ink: VL.ink, sw: 1 });
    const pf = o.puff || 0; paint(ellPts(fx, y - 114 - pf * 14, 66, 12 + pf * 18, 18), { wash: '#F0D8A8', fill: '#C89A5A', fillOp: 55, tex: .6, ink: VL.ink, sw: .8 });
    for (let i = 0; i < 3; i++) paint(ellPts(fx - 30 + i * 28, y - 118 - pf * 24, 8, 4, 7), { wash: '#A8703A', washOp: 200, ink: null });
  }
  if (o.rotis != null) { boilSeed(key + ' rotis'); paint(ellPts(o.rotis, y - 6, 78, 14, 18), { wash: VL.steel, ink: VL.ink, sw: .9 }); for (let i = 0; i < 5; i++) paint(ellPts(o.rotis + (i % 2) * 4, y - 14 - i * 11, 62, 11, 16), { wash: '#F0D8A8', fill: '#C89A5A', fillOp: 45, tex: .5, ink: VL.ink, sw: .6 }); }
}
function vBlanket(x0, x1, y, key, col = '#8A3A4A', h = 150) {
  boilSeed(key);
  const w = x1 - x0, dk = mixCol(col, '#000000', .3), lt = mixCol(col, '#FFFFFF', .3);
  paint([[x0, y + h], [x0 - 16, y + h * .5], [x0 + w * .06, y + h * .1], [x0 + w * .2, y - 6], [x0 + w * .36, y + 14], [x0 + w * .5, y + 26], [x0 + w * .64, y + 12], [x0 + w * .8, y - 6], [x0 + w * .94, y + h * .1], [x1 + 16, y + h * .5], [x1, y + h]], { wash: col, fill: dk, fillOp: 55, tex: .6, ink: VL.ink, sw: 1.2, curv: .45 });
  for (const k of [.36, .72]) inkLine([[x0 - 6 + 12 * (1 - k), y + h * k], [x0 + w * .25, y + h * (k - .1)], [x0 + w * .5, y + h * k], [x0 + w * .75, y + h * (k - .1)], [x1 + 6, y + h * k]], 5, lt, 'ink', .4);
  for (let i = 0; i < 9; i++) paint(starPts(x0 + w * (.08 + i * .105), y + h * .56, 11, .4, 4), { wash: VL.gold, ink: null });
}
// the wedding canopy: four poles in marigolds, a red-and-gold cloth, the havan kund at (o.x ?? 540, floor)
function vMandap(key, o = {}) {
  const cx = o.x ?? 540, w = o.w ?? 860, ty = o.top ?? 800, by = VFL + 30;
  boilSeed(key + ' cloth');
  paint([[cx - w / 2 - 40, ty + 60], [cx - w / 2, ty - 40], [cx, ty - 110], [cx + w / 2, ty - 40], [cx + w / 2 + 40, ty + 60]], { wash: '#C8283A', fill: '#8E1626', fillOp: 55, tex: .4, ink: VL.ink, sw: 1.3, curv: .15 });
  for (let i = 0; i < 9; i++) { const x = cx - w / 2 - 36 + i * (w + 72) / 9; paint([[x, ty + 58], [x + (w + 72) / 9, ty + 58], [x + (w + 72) / 18, ty + 112]], { wash: i % 2 ? VL.gold : '#E8672E', ink: VL.ink, sw: .8 }); }
  for (const s of [-1, 1]) { const px = cx + s * w / 2; boilSeed(key + ' pole' + s); paint(rectPts(px - 13, ty + 40, 26, by - ty - 40), { wash: VL.wood, ink: VL.ink, sw: 1 }); for (let i = 0; i < Math.floor((by - ty - 90) / 46); i++) paint(ellPts(px + Math.sin(i * 1.3) * 12, ty + 90 + i * 46, 19, 19, 9), { wash: i % 2 ? VL.marigold : VL.marigoldDk, ink: null }); }
  if (o.kund !== false) { boilSeed(key + ' kund'); vFire(cx, by + 6, .7, key + ' kf', o.k ?? 1); boilSeed(key + ' kund2'); paint([[cx - 96, by - 6], [cx + 96, by - 6], [cx + 74, by + 62], [cx - 74, by + 62]], { wash: VL.brick, fill: VL.brickDk, fillOp: 55, tex: .5, ink: VL.ink, sw: 1.2 }); inkLine([[cx - 88, by + 18], [cx + 88, by + 18]], 1.4, VL.brickDk, 'ink', 0); }
}
// a police jeep from the side, (x, y) the ground under its middle, s its scale (1: 620 px long); o.blink 0..1, o.flip
function vJeep(x, y, s, key, o = {}) {
  const bl = o.blink ?? 1, on = Math.sin(T * 16) > 0;
  if (bl > 0) { boilSeed(key + ' glow'); glow(x + (on ? -60 : 60) * s, y - 400 * s, 260 * s, on ? '#FF3A3A' : '#3A7AFF', .7 * bl); }
  push(); translate(x, y); scale(s * (o.flip ? -1 : 1), s);
  boilSeed(key + ' body');
  paint([[-300, -90], [-304, -210], [-286, -232], [-250, -350], [-232, -362], [70, -362], [92, -352], [148, -236], [270, -214], [304, -186], [308, -90]], { wash: '#F4F4F6', fill: '#C8CCD6', fillOp: 45, tex: .4, ink: VL.ink, sw: 1.5, curv: .1 });
  paint([[-302, -178], [306, -172], [308, -142], [-302, -142]], { wash: '#2E4AA8', ink: null }); paint([[-302, -142], [308, -142], [308, -126], [-301, -126]], { wash: '#D2283A', ink: null });
  boilSeed(key + ' glass'); for (const g of [[[-226, -246], [-204, -336], [-110, -336], [-110, -246]], [[-92, -246], [-92, -336], [12, -336], [12, -246]], [[30, -246], [30, -336], [62, -336], [112, -246]]]) paint(g, { wash: '#9EC2D8', fill: '#5E8AA8', fillOp: 40, ink: VL.ink, sw: 1 });
  inkLine([[-101, -340], [-101, -96]], 1.2, '#8A909E', 'inkfine', 0); inkLine([[21, -340], [21, -96]], 1.2, '#8A909E', 'inkfine', 0);
  for (const wx of [-190, 196]) { paint(ellPts(wx, -66, 74, 72, 26), { wash: '#24222A', ink: VL.ink, sw: 1.3 }); paint(ellPts(wx, -66, 36, 35, 18), { wash: '#C8CED6', ink: VL.ink, sw: .9 }); }
  paint(rrPts(270, -204, 34, 30, 8), { wash: '#FFE69A', ink: VL.ink, sw: .8 });
  paint(rrPts(-120, -392, 130, 30, 10), { wash: '#3A3A44', ink: VL.ink, sw: .9 });
  paint(rrPts(-114, -396, 58, 32, 10), { wash: on && bl ? '#FF4A4A' : '#8E2A2A', ink: null }); paint(rrPts(-54, -396, 58, 32, 10), { wash: !on && bl ? '#4A8AFF' : '#2A3E8E', ink: null });
  pop();
  letter('POLICE', x + (o.flip ? 46 : -46) * s, y - 200 * s, 52 * s, '#2E4AA8', { ink: false, rot: 0, font: `700 ${Math.round(52 * s)}px Poppins` });
}
function vSiren(k) {
  if (k <= .02) return;
  const f = .5 + .5 * Math.sin(T * 11); boilSeed('siren wash');
  glow(-40, 960, 1050, '#FF3A3A', .75 * k * f); glow(W + 40, 960, 1050, '#3A6AFF', .75 * k * (1 - f));
}
// a cartoon scuffle: a rolling dust cloud with fists, a shoe, a pagdi and stars flying out of it; k 0..1 its size
function vBrawl(x, y, s, key, k = 1) {
  if (k <= 0) return;
  const skins = ['#B87E54', '#C8946A', '#A87048', '#94603C'], sl = ['#F8F2E4', '#F2E6CA', '#E8DCC0', '#F8F2E4'];
  for (let i = 0; i < 4; i++) {   // arms and fists flying out from behind the cloud
    const a = i * 1.57 + Math.floor(T * 7) * 1.1, r = (330 + 40 * Math.sin(T * 13 + i * 2)) * s * k, hx = x + Math.cos(a) * r * 1.12, hy = y + Math.sin(a) * r * .86;
    boilSeed(key + ' fist' + i); paint(ribbon([[x, y], [(x + hx) / 2, (y + hy) / 2 - 20 * s], [hx, hy]], 70 * s, 54 * s), { wash: sl[i], ink: VL.ink, sw: 1.2 });
    paint(ellPts(hx, hy, 40 * s, 36 * s, 14), { wash: skins[i], ink: VL.ink, sw: 1.2 }); for (const q of [-1, 0, 1]) inkLine([[hx + Math.cos(a) * 14 * s - Math.sin(a) * q * 13 * s, hy + Math.sin(a) * 14 * s + Math.cos(a) * q * 13 * s], [hx + Math.cos(a) * 34 * s - Math.sin(a) * q * 13 * s, hy + Math.sin(a) * 34 * s + Math.cos(a) * q * 13 * s]], 1, VL.ink, 'inkfine', 0);
  }
  boilSeed(key);
  const N = 11;
  for (let i = 0; i < N; i++) { const a = i / N * TAU + T * 1.6, r = (170 + 34 * Math.sin(T * 9 + i * 2)) * s * k; paint(ellPts(x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r * .82, 104 * s * k, 90 * s * k, 14, 8), { wash: i % 2 ? '#EAD8BA' : '#F6E8CE', ink: VL.ink, sw: 1.1 }); }
  paint(ellPts(x, y, 250 * s * k, 180 * s * k, 22, 10), { wash: '#F2E2C6', ink: null });
  for (let i = 0; i < 4; i++) { const a = i * 1.57 - T * 7, r = (70 + i * 34) * s * k; inkLine([0, .5, 1, 1.5].map(q => [x + Math.cos(a + q) * r * 1.25, y + Math.sin(a + q) * r * .8]), 2.4, '#A88A62', 'ink', .5); }
  for (let i = 0; i < 5; i++) { const a = i * 1.26 + Math.floor(T * 8) * .7, r = 210 * s * k; paint(starPts(x + Math.cos(a) * r, y + Math.sin(a) * r * .8, 30 * s, .45, 5), { wash: VL.gold, ink: VL.ink, sw: .9 }); }
}

// Sheets: node render.mjs --loop=village --sheet=0.5 --cols=1 --w=1080 (people); --loop=villageSets --sheet=0.5,1.5,2.5,3.5
(() => {
  LOOPS.village = t => {
    paint(rectPts(-40, -40, W + 80, H + 80), { wash: PAL.paper, ink: null });
    vElder(190, 720, 21, { seed: 1, eyes: 'angry', mouth: 'frown' }); vElder(470, 720, 21, { boilKey: 've2', seed: 2, pagdi: '#F4F0E4', jacket: '#5A4A3A', mouth: 'smile', sit: 1, handL: [-3.6, -9.8], handR: [3.6, -9.8] });
    vOfficer(730, 720, 21, { mouth: 'flat' }); vLadyOfficer(950, 720, 22, { mouth: 'flat' });
    vWoman(180, 1300, 21, { mouth: 'open', ghunghat: .3 }); vWoman(420, 1300, 21, { boilKey: 'w2', ghunghat: .62, mouth: 'frown' }); vWoman(660, 1300, 21, { boilKey: 'w3', ghunghat: .95 });
    megha(900, 1300, 22, { boilKey: 'girl', hair: 'braids', dupatta: '#F6F4EE', dupattaDk: '#C8C4B8', specs: false, lanyard: false, tears: .6, veil: 1, chest: vGarland, pal: { kurta: '#7AB0DC', kurtaDk: '#4E86B4', pant: '#F6F4EE', veil: '#C8283A', veilDk: '#8E1626' } });
    vKhatiya(260, 1700, 380, 'vk'); vHookah(560, 1800, .8, 'vh'); vFire(760, 1800, 1, 'vf'); vJeep(860, 1560, .5, 'vj');
  };
  LOOPS.village.len = 4;
  LOOPS.villageSets = t => {
    const i = Math.floor(t);
    if (i === 0) vLane('s', { wed: 1, sign: 'SHUBH VIVAH' }); else if (i === 1) vCourtyard('s', { wed: 1, tulsi: 160, kitchen: 1, shelfX: 560 }); else if (i === 2) { vChaupal('s'); } else if (i === 3) vRoof('s', { bulbs: 1 }); else if (i === 4) vRoof('s', { city: 1 }); else { vCourtyard('s', {}); vMandap('m'); }
  };
  LOOPS.villageSets.len = 6;
})();
