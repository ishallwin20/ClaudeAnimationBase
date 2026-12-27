// arjun_props.js: the cast's looks, props and sets for ad 164 ("She's 16. Tomorrow, they marry her off." LESSONS FROM
// LEGEND: Arjun). The village itself is shared (src/village.js), and so is Kurukshetra (src/kuru.js). Load before arjun.js.
// Pure functions of their arguments (and T for boil).
const AB = { ink: '#2A2230', cream: '#FFF5E2', gold: '#F5C542', goldDk: '#B8862E', red: '#D2283A', green: '#2E9A4A', paper: '#FFFDF4', paperDk: '#E8E0CC',
  peach: '#FBE0CF', teal: '#2E5F5A', rkOrange: '#F15A24', brown: '#5A3A2A', grey: '#6A6070', wood: '#B07A4E', woodDk: '#7E5230' };
const AFL = VFL;   // the floor line, as in the village's sets
const GOLDC = '#F5C542';

// ---------------------------------------------------------------- the cast
// Dev, 22, a factory technician: the teen rig, older: a thin moustache, stubble, a blue work shirt with a badge
const DEV_PAL = { skin: '#B87E54', skinDk: '#925C36', skinLt: '#D89E74', shirt: '#4E86B8', shirtDk: '#34648E', crest: '#F2C230', trouser: '#3A3A46', trouserDk: '#26262E', shoe: '#5A3420' };
function dev(x, y, u, o = {}) { o = softEyes({ wet: o.eyes === 'teary' ? .4 : undefined, ...o }); return teen(x, y, u, { boilKey: 'dev', seed: 31, hair: 'messy', dress: 'school', tie: false, stache: .95, stubble: .5, eyeShape: 'almond', ...o, pal: { ...DEV_PAL, ...(o.pal || {}) } }); }
// Sona, 16: Megha's rig: two plaits with red ribbons, a sky-blue school kurta, a white dupatta
const SONA_PAL = { skin: '#D09468', skinDk: '#AC7048', skinLt: '#ECB88E', kurta: '#7AB4E0', kurtaDk: '#4E88B8', print: '#7AB4E0', pant: '#F6F4EE', pantDk: '#D0CCC0', shoe: '#2A2230', veil: '#C8283A', veilDk: '#8E1626', border: '#F2C230', ribbon: '#D2283A', lip: '#B8605E' };
function sona(x, y, u, o = {}) { o = softEyes({ ...o, wet: o.eyes === 'teary' ? .5 + .5 * (o.tears ?? .5) : o.wet, tears: 0 }); return megha(x, y, u, { boilKey: 'sona', seed: 33, hair: 'braids', dupatta: '#FAF8F2', dupattaDk: '#CFCABC', specs: false, lanyard: false, watch: false, bindi: false, ...o, pal: { ...SONA_PAL, ...(o.pal || {}) } }); }
// two years on: open hair, a yellow kurta, a red dupatta, a cloth bag
function sonaCollege(x, y, u, o = {}) { return sona(x, y, u, { boilKey: 'sonaC', hair: 'open', dupatta: '#E2607A', dupattaDk: '#B03E58', watch: true, ...o, pal: { kurta: '#F2C24A', kurtaDk: '#C8962A', print: '#FFF5E2', shoe: '#8A3A2A', ...(o.pal || {}) } }); }
// Ma: her odhni drawn to the brow; a tired, gentle face. Dadi: white hair, round specs, lines. Two aunties, ghunghats to the nose
const MA_PAL = { skin: '#C88C60', skinDk: '#A2683E', skinLt: '#E4AE84', saree: '#8E3A6A', sareeDk: '#64244A', sareeLt: '#B8648E', blouse: '#E2A42E', blouseDk: '#B07A1C', veil: '#D8588A', veilDk: '#A83A64', bangle: '#E2A42E' };
function ma(x, y, u, o = {}) { return vWoman(x, y, u, { boilKey: 'ma', seed: 35, ghunghat: .02, ...o, pal: { ...MA_PAL, ...(o.pal || {}) }, face: { w: .97, brow: 'soft', lid: 1, nose: 'long', nath: true, lips: 'thin', bindi: 1.3, age: .55, ...(o.face || {}) } }); }
const DADI_PAL = { skin: '#BE8660', skinDk: '#98623C', skinLt: '#DCA680', saree: '#F0E8DA', sareeDk: '#C8BCA4', sareeLt: '#FFFFFF', blouse: '#8E8A9A', blouseDk: '#66627A', veil: '#F6F0E4', veilDk: '#C8BEAA', hair: '#E6E2E6', hairLt: '#FFFFFF', bangle: '#C8C4CC', specs: '#4A3A34' };
function dadi(x, y, u, o = {}) { return vWoman(x, y, u, { boilKey: 'dadi', seed: 37, ...o, pal: { ...DADI_PAL, ...(o.pal || {}) }, face: { w: 1.08, taper: -.5, brow: 'thin', eyeH: .85, nose: 'broad', nath: false, lips: 'thin', bindi: 0, age: 1, specs: 'round', ...(o.face || {}) } }); }
function chachi(x, y, u, o = {}) { return vWoman(x, y, u, { boilKey: 'chachi', seed: 39, ghunghat: .5, ...o, pal: { saree: '#2E9A6A', sareeDk: '#1E6E48', sareeLt: '#6EC89A', blouse: '#D2286A', blouseDk: '#961A48', veil: '#F2B02E', veilDk: '#C88418', ...(o.pal || {}) }, face: { w: 1.1, taper: -.6, brow: 'thick', nose: 'broad', nath: 'big', lips: 'full', mole: [1.2, -18.7], ...(o.face || {}) } }); }
function tai(x, y, u, o = {}) { return vWoman(x, y, u, { boilKey: 'tai', seed: 41, ghunghat: .5, ...o, pal: { skin: '#A8724A', skinDk: '#845030', skinLt: '#C8946A', saree: '#E2602E', sareeDk: '#AE4018', sareeLt: '#F2966A', blouse: '#4A3A8A', blouseDk: '#30245E', veil: '#C8283A', veilDk: '#8E1626', bangle: '#4A8AC8', ...(o.pal || {}) }, face: { w: .92, chin: 1.12, taper: .5, brow: 'stern', nose: 'long', nath: true, lips: 'thin', ...(o.face || {}) } }); }
// Papa (a red pagdi, black handlebars), Tau (his elder brother: a white pagdi, a grey moustache), Chacha (younger, a yellow pagdi, a bandi, stubble)
function papa(x, y, u, o = {}) { return vElder(x, y, u, { boilKey: 'papa', seed: 43, pagdi: '#C8302E', age: .6, belly: .6, ...o, pal: { skin: '#A86E46', skinDk: '#824C2A', skinLt: '#C88E64', stache: '#1E1A1E', ...(o.pal || {}) } }); }
function tau(x, y, u, o = {}) { return vElder(x, y, u, { boilKey: 'tau', seed: 45, pagdi: '#F6F0E2', pagdiDk: '#C8BCA2', age: 1, belly: .8, ...o, pal: { skin: '#C08A60', skinDk: '#9A663E', skinLt: '#DCAC84', stache: '#D2CED2', hair: '#B8B4BA', hairLt: '#EDEAEE', shirt: '#F2E6CA', shirtDk: '#CDBE9A', ...(o.pal || {}) } }); }
function chacha(x, y, u, o = {}) { return vElder(x, y, u, { boilKey: 'chacha', seed: 47, pagdi: '#F0B42E', jacket: '#4A5A4A', age: .1, stubble: .7, belly: .2, ...o, pal: { skin: '#94603C', skinDk: '#704226', skinLt: '#B4825A', stache: '#2A1E1A', ...(o.pal || {}) } }); }
// Arjun by the fire: solid, like a friend, with a soft gold light behind him
function arjunAura(x, y, k = 1) { if (k <= 0) return; boilSeed('arjun aura'); glow(x, y, 400, '#FFD27A', .5 * k); }
// a small scrape and a plaster (onFace hooks: Dev after the scuffle)
const devScrape = (u, sw) => { boilSeed('scrape'); for (let i = 0; i < 3; i++) inkLine(U([[1.45 + i * .22, -19.0 + i * .05], [1.7 + i * .22, -18.5 + i * .05]], u), sw * .55, '#B8423A', 'inkfine', 0); };
const devPlaster = (u, sw) => { boilSeed('plaster'); push(); translate(1.75 * u, -18.7 * u); rotate(-.5); paint(rrPts(-.75 * u, -.28 * u, 1.5 * u, .56 * u, .25 * u), { wash: '#F2D2A8', ink: AB.ink, sw: sw * .35 }); paint(rectPts(-.22 * u, -.26 * u, .44 * u, .52 * u), { wash: '#FFF0D8', ink: null }); pop(); };
// Arjun as a small boy (Bhishma's lap): the teen rig as a prince, no crown
function littleArjun(x, y, u, o = {}) { return teen(x, y, u, { boilKey: 'larj', seed: 49, dress: 'prince', crown: false, kavacha: false, hair: 'locks', ...o, pal: { skin: '#9A6A48', skinDk: '#764A2C', skinLt: '#B88866', dhoti: '#2E8A4A', dhotiDk: '#1E6234', dhotiLt: '#5EB878', uttariya: '#E2E8F2', uttariyaDk: '#B8C0D0', ...(o.pal || {}) } }); }
// the village's other girls, off to college
const GIRLS = [{ kurta: '#E2607A', kurtaDk: '#B03E58', print: '#FFF5E2', skin: '#A8724A', skinDk: '#845030', skinLt: '#C8946A' }, { kurta: '#6AB08A', kurtaDk: '#3E8462', print: '#FFF5E2', skin: '#D8A074', skinDk: '#B47A50', skinLt: '#F0C49C' }, { kurta: '#9A7AC8', kurtaDk: '#6E509C', print: '#FFF5E2', skin: '#BE8458', skinDk: '#986036', skinLt: '#DCA67C' }];
function girl(i, x, y, u, o = {}) { return megha(x, y, u, { boilKey: 'girl' + i, seed: 51 + i * 4, hair: ['pony', 'open', 'braids'][i], specs: i === 0, lanyard: false, watch: false, dupatta: ['#F2E2A0', '#F6A24A', '#FAF8F2'][i], dupattaDk: ['#C8B468', '#C87A24', '#CFCABC'][i], ...o, pal: { ...SONA_PAL, ...GIRLS[i], ...(o.pal || {}) } }); }
// a cloth shoulder bag (behind-the-arm look: a chest hook): the strap across, the bag at her hip
const jhola = (col = '#3E6A8A') => (u, sw) => { boilSeed('jhola'); inkLine(U([[2.0, -16.7], [.2, -13.6], [-2.5, -10.4]], u), sw * 2.2, mixCol(col, '#000000', .25), 'ink', .1); paint(rrPts(-4.3 * u, -10.8 * u, 2.9 * u, 3.3 * u, .5 * u), { wash: col, fill: mixCol(col, '#000000', .3), fillOp: 50, tex: .5, ink: AB.ink, sw: sw * .7 }); paint(starPts(-2.85 * u, -9.1 * u, .7 * u, .45, 6), { wash: '#F2C230', ink: null }); };

// ---------------------------------------------------------------- props
// a diya on the desk (x, y) its base
function diya(x, y, s, key, on = 1) {
  boilSeed(key);
  if (on > 0) glow(x, y - 40 * s, 120 * s, '#FFB43A', .6 * on);
  paint([[x - 40 * s, y - 20 * s], [x + 40 * s, y - 20 * s], [x + 24 * s, y], [x - 24 * s, y]], { wash: '#C8642E', ink: AB.ink, sw: .8 });
  if (on > 0) paint([[x - 8 * s, y - 20 * s], [x, y - 58 * s - Math.sin(T * 9) * 5 * s], [x + 8 * s, y - 20 * s]], { wash: '#FFD25A', ink: null, curv: .5 });
}
function openBook(x, y, w, key, o = {}) {
  boilSeed(key);
  const h = w * .62;
  paint([[x - w / 2, y - h * .08], [x, y], [x + w / 2, y - h * .08], [x + w / 2, y - h], [x, y - h * .9], [x - w / 2, y - h]], { wash: '#2E5F8A', ink: AB.ink, sw: 1 });   // the cover under
  for (const s of [-1, 1]) paint([[x, y - 6], [x + s * (w / 2 - 10), y - h * .08 - 6], [x + s * (w / 2 - 10), y - h + 8], [x, y - h * .9 + 4]], { wash: AB.paper, fill: AB.paperDk, fillOp: 40, tex: .4, ink: AB.ink, sw: .8 });
  boilSeed(key + ' lines');
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const yy = y - h * .72 + i * h * .11; inkLine([[x + s * w * .07, yy + (s > 0 ? 0 : 0)], [x + s * w * .43, yy - h * .02]], .6, '#9AA6B8', 'inkfine', 0); }
  if (o.ch) letter(o.ch, x - w * .24, y - h * .82, w * .1, AB.red, { font: `700 ${Math.round(w * .1)}px Kalam`, ink: false, rot: -.04 });
  const fl = o.flutter || 0;
  if (fl > 0) { boilSeed(key + ' flutter'); for (let i = 0; i < 5; i++) { const a = frac(T * 3.2 + i * .2), lift = Math.sin(a * Math.PI) * fl; paint([[x, y - 6], [x + (w / 2 - 10) * Math.cos(a * Math.PI), y - h * .08 - 6 - lift * h * .9], [x + (w / 2 - 10) * Math.cos(a * Math.PI), y - h + 8 - lift * h * 1.1], [x, y - h * .9 + 4]], { wash: AB.paper, washOp: 230, ink: AB.ink, sw: .6 }); } }
}
function bagProp(x, y, s, key, rot = 0) { boilSeed(key); push(); translate(x, y); rotate(rot); scale(s); paint(rrPts(-80, -120, 160, 140, 30), { wash: AB.red, fill: '#8E2A1E', fillOp: 60, tex: .4, ink: AB.ink, sw: 1 }); paint(rrPts(-50, -60, 100, 60, 14), { wash: '#B8301E', ink: AB.ink, sw: .7 }); inkLine([[-50, -112], [-20, -150], [20, -150], [50, -112]], 3, '#5E1A12', 'ink', .4); pop(); }
const phoneEar = (u, sw) => { boilSeed('phone ear'); push(); rotate(-.3); paint(rrPts(-.45 * u, -2.0 * u, .9 * u, 1.9 * u, .2 * u), { wash: '#2A2E3A', ink: AB.ink, sw: sw * .5 }); pop(); };
// a woman's hand with red and gold bangles reaching in along the line from (x0, y0) to (x1, y1), w its forearm's width
function bangleHand(x0, y0, x1, y1, w, key, col = '#C88C60', sleeve = '#8E3A6A') {
  boilSeed(key);
  const d = Math.hypot(x1 - x0, y1 - y0) || 1, dx = (x1 - x0) / d, dy = (y1 - y0) / d, at = (k, o = 0) => [x0 + (x1 - x0) * k - dy * o, y0 + (y1 - y0) * k + dx * o];
  paint(ribbon([at(0), at(.5), at(1)], w * 1.15, w * .85), { wash: col, fill: mixCol(col, '#000000', .2), fillOp: 40, ink: AB.ink, sw: 1.5 });
  paint(ribbon([at(-.1), at(.42)], w * 1.7, w * 1.4), { wash: sleeve, fill: mixCol(sleeve, '#000000', .3), fillOp: 50, tex: .5, ink: AB.ink, sw: 1.5 });
  for (let i = 0; i < 5; i++) inkLine([at(.66 + i * .05, -w * .55), at(.66 + i * .05, w * .55)], 5, i % 2 ? '#F2C230' : '#D2283A', 'ink', 0);
  paint(ellPts(x1 + dx * w * .3, y1 + dy * w * .3, w * .72, w * .62, 14, 0, Math.atan2(dy, dx)), { wash: col, ink: AB.ink, sw: 1.5 });
  for (let i = -1; i <= 1; i++) paint(ribbon([at(1, i * w * .34), [x1 + dx * w * 1.15 - dy * i * w * .32, y1 + dy * w * 1.15 + dx * i * w * .32]], w * .32, w * .26), { wash: col, ink: AB.ink, sw: 1 });
}
// a closed school book, its cover showing: SCIENCE, CLASS 10
function schoolBook(x, y, w, key, rot = 0) {
  boilSeed(key); push(); translate(x, y); rotate(rot); const h = w * 1.26;
  paint(rrPts(-w / 2 + 6, -h / 2 + 6, w, h, 8), { wash: AB.paper, ink: AB.ink, sw: 1 });
  paint(rrPts(-w / 2, -h / 2, w, h, 8), { wash: '#2E8A6A', fill: '#1E6450', fillOp: 50, tex: .4, ink: AB.ink, sw: 1.4 });
  paint(rectPts(-w / 2, -h / 2, w * .1, h), { wash: '#1E6450', ink: null });
  paint(rrPts(-w * .32, -h * .32, w * .74, h * .34, 6), { wash: AB.paper, ink: AB.ink, sw: .8 });
  paint(ellPts(w * .05, h * .24, w * .2, w * .08, 16), { wash: null, ink: '#FFF5E2', sw: 1.4 }); paint(ellPts(w * .05, h * .24, w * .2, w * .08, 16, 0, 1.05), { wash: null, ink: '#FFF5E2', sw: 1.4 }); paint(ellPts(w * .05, h * .24, w * .2, w * .08, 16, 0, -1.05), { wash: null, ink: '#FFF5E2', sw: 1.4 }); paint(ellPts(w * .05, h * .24, w * .035, w * .035, 8), { wash: '#F5C542', ink: null });
  pop();
  const c = Math.cos(rot), s = Math.sin(rot), lx = w * .05, ly = -h * .15;
  letter('SCIENCE', x + lx * c - ly * s, y + lx * s + ly * c, w * .16, '#1E3A5A', { ink: false, rot, maxW: w * .66 });
}
// the groom, seen only as a photo with a garland: a man of forty in a sherwani and a pagdi. (x, y) its centre, s: 1 is 300 × 380
function groomPhoto(x, y, s, key, rot = 0) {
  boilSeed(key); push(); translate(x, y); rotate(rot); scale(s);
  paint(rectPts(-160, -200, 320, 400), { wash: AB.gold, fill: AB.goldDk, fillOp: 60, tex: .4, ink: AB.ink, sw: 1.5 });
  paint(rectPts(-132, -172, 264, 344), { wash: '#A8C2C8', fill: '#7E9CA6', fillOp: 50, bleed: .2, tex: .3, ink: AB.ink, sw: .8 });
  paint([[-124, 172], [-116, 92], [-60, 58], [60, 58], [116, 92], [124, 172]], { wash: '#7A2230', fill: '#54141E', fillOp: 55, tex: .5, ink: AB.ink, sw: 1.3, curv: .25 });
  paint([[-20, 60], [0, 172], [20, 60]], { wash: '#F2C230', ink: null });
  paint(rectPts(-24, 34, 48, 40), { wash: '#94603C', ink: AB.ink, sw: .8 });
  paint(ellPts(0, -26, 74, 76, 26), { wash: '#A8724A', ink: AB.ink, sw: 1.4 });
  for (const q of [-1, 1]) { paint(ellPts(q * 74, -20, 13, 18, 12), { wash: '#A8724A', ink: AB.ink, sw: .9 }); paint([[q * 74, -56], [q * 62, -10], [q * 74, 0]], { wash: '#B8B2B6', ink: null }); }   // grey at the temples
  for (const q of [-1, 1]) { paint(ellPts(q * 28, -26, 14, 10, 14), { wash: '#FFF8EC', ink: AB.ink, sw: .8 }); paint(ellPts(q * 28, -24, 6, 7, 10), { wash: '#241A1E', ink: null }); inkLine([[q * 12, -46], [q * 30, -52], [q * 46, -44]], 3, '#5A5258', 'ink', .4); inkLine([[q * 18, -10], [q * 28, -6], [q * 40, -11]], 1, '#845030', 'inkfine', .4); inkLine([[q * 26, 4], [q * 42, 22]], 1.2, '#845030', 'inkfine', .3); }
  for (const yy of [-66, -58]) inkLine([[-24, yy], [0, yy - 3], [24, yy]], 1, '#845030', 'inkfine', .3);
  inkLine([[0, -20], [6, -2], [-4, 0]], 1.4, '#845030', 'inkfine', .3);
  paint([[0, 8], [22, 4], [48, 14], [58, 4], [50, 24], [20, 22], [0, 18], [-20, 22], [-50, 24], [-58, 4], [-48, 14], [-22, 4]], { wash: '#4A4246', ink: AB.ink, sw: .8, curv: .4 });
  inkLine([[-16, 36], [0, 33], [16, 36]], 1.6, '#5A2A24', 'ink', .4);
  paint([[-78, -58], [-88, -96], [-60, -140], [0, -158], [60, -140], [88, -96], [78, -58], [0, -82]], { wash: '#E8672E', fill: '#B8481A', fillOp: 55, tex: .5, ink: AB.ink, sw: 1.3, curv: .35 });
  for (const [a, b] of [[[-80, -80], [50, -146]], [[82, -82], [-46, -146]]]) inkLine([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 10], b], 1.4, '#B8481A', 'inkfine', .4);
  pop();
  const N = 27, c = Math.cos(rot), sn = Math.sin(rot); boilSeed(key + ' mala');
  for (let i = 0; i <= N; i++) { const k = i / N, px = (-158 + k * 316) * s, py = (-196 + (1 - Math.pow(Math.abs(2 * k - 1), 3.4)) * 306) * s; paint(ellPts(x + px * c - py * sn, y + px * sn + py * c, 13 * s, 13 * s, 8), { wash: i % 2 ? '#F5A623' : '#F15A24', ink: null }); }
}
// the phone filling the frame: a call to the police station. k 0..1 the call button pressed
function phoneCall(x, y, s, key, k) {
  boilSeed(key); push(); translate(x, y); scale(s);
  paint(rrPts(-210, -400, 420, 800, 50), { wash: '#24262E', ink: AB.ink, sw: 2 });
  paint(rrPts(-188, -372, 376, 744, 34), { wash: '#1E3A4E', fill: '#122632', fillOp: 60, bleed: .2, tex: .2, ink: null });
  paint(ellPts(0, -170, 92, 92, 26), { wash: '#B89A62', ink: AB.ink, sw: 1.4 }); paint(starPts(0, -170, 60, .5, 5), { wash: AB.gold, ink: AB.ink, sw: 1 });
  const p = 1 + .06 * Math.sin(T * 9) * k; paint(ellPts(0, 236, 74 * p, 74 * p, 26), { wash: k > .5 ? '#2ECC71' : '#2E9A5A', ink: AB.ink, sw: 1.4 });
  paint([[-34, 214], [-18, 206], [-8, 224], [-14, 236], [14, 258], [24, 250], [40, 262], [30, 276], [4, 274], [-34, 236]], { wash: '#FFFFFF', ink: null, curv: .4 });
  if (k > .5) for (let i = 0; i < 2; i++) { const a = frac(T * .9 + i / 2); paint(ellPts(0, 236, (80 + a * 90), (80 + a * 90), 28), { wash: null, ink: '#8EF0B4', sw: 2 * (1 - a) }); }
  pop();
  letter('POLICE STATION', x, y - 26 * s, 50 * s, '#FFFFFF', { ink: false, rot: 0, font: `700 ${Math.round(46 * s)}px Poppins`, maxW: 350 * s });
  letter(k > .5 ? 'CALLING…' : 'CALL?', x, y + 52 * s, 38 * s, '#9EE0C0', { ink: false, rot: 0, font: `500 ${Math.round(38 * s)}px Poppins`, maxW: 340 * s });
}
// the helpline, on screen while he calls (screen space, inside the safe band)
function helpPill(k) {
  if (k <= 0) return; const a = backOut(clamp(k));
  flushLetters(); boilSeed('help pill'); push(); translate(500, 1392); scale(a);
  paint(rrPts(-400, -76, 800, 152, 40), { wash: '#FFF5E2', ink: AB.ink, sw: 2 }); paint(rrPts(-400, -76, 214, 152, 40), { wash: AB.red, ink: AB.ink, sw: 1.6 });
  pop();
  letter('1098', 207, 1396, 74, '#FFFFFF', { screen: true, font: '700 74px Poppins', ink: false, rot: 0, pop: k, maxW: 184 });
  letter('CHILD MARRIAGE IS A CRIME.', 614, 1366, 38, AB.red, { screen: true, font: '700 38px Poppins', ink: false, rot: 0, pop: k, maxW: 540 });
  letter('CHILDLINE: FREE, 24 HOURS', 614, 1420, 34, AB.ink, { screen: true, font: '700 34px Poppins', ink: false, rot: 0, pop: k, maxW: 540 });
}
// a name in a small dark pill over someone's head (world space)
function nameTag(txt, x, y, s, k = 1) {
  if (k <= 0) return; const w = txt.length * 23 * s + 44 * s, a = backOut(clamp(k));
  boilSeed('nt' + txt); push(); translate(x, y); scale(a); paint(rrPts(-w / 2, -29 * s, w, 58 * s, 28 * s), { wash: '#3A2418', ink: AB.ink, sw: 1 }); pop();
  letter(txt, x, y + 2 * s, 42 * s, '#FFE69A', { ink: false, rot: 0, pop: k * 2, maxW: w - 24 * s });
}
// a rakhi on a wrist (hand space hook): a red thread and a gold flower
const rakhi = (u, sw) => { boilSeed('rakhi'); inkLine(U([[-.75, -.9], [.75, -.7]], u), sw * 2, '#D2283A', 'ink', 0); paint(starPts(0, -.8 * u, .75 * u, .55, 8), { wash: '#F2C230', ink: AB.ink, sw: sw * .4 }); paint(ellPts(0, -.8 * u, .28 * u, .28 * u, 8), { wash: '#D2283A', ink: null }); };
// a small crown lying across two hands (Abhimanyu's)
function crownProp(x, y, s, key, rot = 0) {
  boilSeed(key); push(); translate(x, y); rotate(rot); scale(s);
  paint([[-62, 18], [-66, -16], [-40, -34], [-26, -66], [0, -92], [26, -66], [40, -34], [66, -16], [62, 18]], { wash: '#F2C230', fill: '#B8862E', fillOp: 55, tex: .4, ink: AB.ink, sw: 1.4, curv: .3 });
  paint(rectPts(-66, 4, 132, 20), { wash: '#E2A42E', ink: AB.ink, sw: 1 }); paint(ellPts(0, -26, 12, 15, 12), { wash: '#D2283A', ink: AB.ink, sw: .8 }); for (const q of [-1, 1]) paint(ellPts(q * 34, -10, 7, 8, 10), { wash: '#2E9A6A', ink: AB.ink, sw: .6 });
  pop();
}
// the Gandiva with nobody holding it (world space): falling or lying; rot its tilt
function bowProp(x, y, u, rot, key, k = 0) { boilSeed(key); push(); translate(x, y); rotate(rot); gandiva(u, u / 22, 0, k); pop(); }
// a pair of dice (Shakuni's)
const dicePair = (u, sw) => { boilSeed('dice'); for (const [a, b, r] of [[-.2, -.9, .2], [.9, -1.3, -.3]]) { push(); translate(a * u, b * u); rotate(r + T * .0); paint(rrPts(-.55 * u, -.55 * u, 1.1 * u, 1.1 * u, .15 * u), { wash: '#FFF5E2', ink: AB.ink, sw: sw * .5 }); for (const [p, q] of [[-.25, -.25], [.25, .25], [0, 0]]) paint(ellPts(p * u, q * u, .1 * u, .1 * u, 6), { wash: '#2A2230', ink: null }); pop(); } };

// ---------------------------------------------------------------- the city by day: blocks, a metro line, the college gate
function cityCollege(key) {
  boilSeed(key + ' sky');
  paint(rectPts(-500, -300, W + 1000, 1500), { wash: '#BFE0F0', ink: null }); paint(rectPts(-500, 700, W + 1000, 520), { fill: '#FCE8C8', fillOp: 170, bleed: .3, tex: .3, ink: null });
  boilSeed(key + ' blocks'); for (let i = 0; i < 9; i++) { const bx = -340 + i * 200, bh = 360 + hash(i * 2.9) * 330; paint(rectPts(bx, 1270 - bh, 170, bh), { wash: ['#D8C8D8', '#C2D2DE', '#E8D4BC'][i % 3], ink: '#8E8AA0', sw: .8 }); for (let r = 0; r < Math.floor(bh / 74); r++) for (let c = 0; c < 3; c++) paint(rectPts(bx + 24 + c * 46, 1270 - bh + 28 + r * 70, 26, 34), { wash: '#F6FAFC', washOp: 200, ink: null }); }
  boilSeed(key + ' metro'); paint(rectPts(-500, 1050, W + 1000, 26), { wash: '#A8A4B0', ink: AB.ink, sw: .9 }); for (let i = 0; i < 5; i++) paint(rectPts(-260 + i * 330, 1076, 36, 220), { wash: '#B8B4C0', ink: AB.ink, sw: .8 });
  const mx = -420 + frac(T * .09) * 1900; paint(rrPts(mx, 984, 420, 66, 14), { wash: '#F4F4F8', ink: AB.ink, sw: 1 }); paint(rectPts(mx, 1030, 420, 12), { wash: '#2E6AC8', ink: null }); for (let i = 0; i < 6; i++) paint(rectPts(mx + 24 + i * 66, 996, 42, 26), { wash: '#7EA8C8', ink: null });
  boilSeed(key + ' wall'); paint(rectPts(-500, 1270, W + 1000, AFL - 1270), { wash: '#E8B48A', fill: '#C88A60', fillOp: 45, tex: .5, ink: AB.ink, sw: 1.1 });
  const gx = 800;
  boilSeed(key + ' gate'); paint(rectPts(gx - 190, 1130, 380, AFL - 1130), { wash: '#FFF5E2', ink: null }); paint(rectPts(gx - 150, 1230, 300, AFL - 1230), { wash: '#8EC8A0', ink: null }); paint(ellPts(gx, 1330, 130, 90, 16), { wash: '#5E9A5A', ink: null });
  for (const q of [-1, 1]) { paint(rectPts(gx + q * 190 - 38, 1110, 76, AFL - 1110), { wash: '#C8603A', fill: '#9A4424', fillOp: 50, tex: .5, ink: AB.ink, sw: 1.3 }); paint(rectPts(gx + q * 190 - 50, 1090, 100, 30), { wash: '#F2D8A8', ink: AB.ink, sw: 1 }); }
  paint(rrPts(gx - 216, 1000, 432, 92, 14), { wash: '#2E4A8A', ink: AB.ink, sw: 1.4 }); letter('COLLEGE', gx, 1050, 66, '#FFE69A', { ink: false, rot: 0 }); flushLetters();
  boilSeed(key + ' road'); paint(rectPts(-500, AFL, W + 1000, 900), { wash: '#A8A2A8', fill: '#8A848E', fillOp: 45, tex: .5, ink: null }); inkLine([[-500, AFL], [W + 500, AFL]], 2, AB.ink, 'ink', 0);
}

// ---------------------------------------------------------------- the legend's edge and label
// the brown edge of a memory (screen space; call after camEnd)
function flashEdge(k = 1, key = 'fe') {
  if (k <= 0) return;
  boilSeed(key);
  for (const [d, op] of [[0, 170], [34, 90]]) for (const [x, y, w, h] of [[-60, -60 + d, W + 120, 100], [-60, H - 40 - d, W + 120, 100], [-60 + d, -60, 100, H + 120], [W - 40 - d, -60, 100, H + 120]]) paint(rectPts(x, y, w, h, 6), { wash: '#3A2418', washOp: op * k, ink: null });
}
// the source label under the legend (screen space): THE POPULAR LEGEND / MAHABHARATA, DRONA PARVA
function legendTag(txt, a, key = 'ltag') {
  if (a <= 0) return;
  boilSeed(key);
  paint(rrPts(84, 1420, 470, 52, 26), { wash: '#3A2418', washOp: 220 * a, ink: null });
  letter(txt, 319, 1447, 26, '#FFE69A', { screen: true, font: '700 26px Poppins', ink: false, rot: 0, alpha: a, maxW: 440 });
}
// ---------------------------------------------------------------- the card: all nine books with the New Year sale (₹999 till 31 Dec; ad 149's offer)
const cardTimes = t0 => ({ logo: t0 + .1, cap: t0 + .25, grid: t0 + .4, line: t0 + 1.2, sale: t0 + 1.45, pill: t0 + 1.7, bio: t0 + 1.95, follow: t0 + 2.2 });
function card9(t, C) {
  boilSeed('cardbg');
  paint(rectPts(-60, -60, W + 120, H + 120), { wash: AB.peach, ink: null });
  boilSeed('cardglow'); glow(470, 960, 520, '#FFE7A8', .3);
  boilSeed('cardpetals');
  for (let i = 0; i < 8; i++) {
    const x = 60 + hash(i * 3.3) * 960 + 30 * Math.sin(t * .9 + i), y = frac(hash(i * 7.1) + t * (.035 + .02 * hash(i))) * (H + 80) - 40, r = t * .8 + i;
    paint([[x + Math.cos(r) * 14, y + Math.sin(r) * 14], [x + Math.cos(r + 1.6) * 6, y + Math.sin(r + 1.6) * 6], [x - Math.cos(r) * 14, y - Math.sin(r) * 14], [x + Math.cos(r - 1.6) * 6, y + Math.sin(r - 1.6) * 6]], { wash: i % 2 ? '#F39A2E' : '#F4A6B8', washOp: 190, ink: null, curv: .5 });
  }
  const X = 470, pk = t0 => Math.max(0, t - t0) * 5, S = 184, STEP = 196;
  if (t > C.logo) picture(PICS.logo, X, 446, 86, 86, { pop: pk(C.logo) });
  if (t > C.cap) letter('The Navadurga Series', X, 532, 46, AB.teal, { screen: true, font: '50px Marcellus', ink: false, pop: pk(C.cap), maxW: 820 });
  for (let i = 0; i < 9; i++) {
    const t0 = C.grid + i * .08; if (t < t0) continue;
    const col = i % 3, row = Math.floor(i / 3), x = X + (col - 1) * STEP, y = 700 + row * STEP, br = Math.sin(t * 1.3 + i) * .008;
    picture(PICS['book' + (i + 1)], x, y, S, S, { rot: br, pop: pk(t0), r: 8, shadow: 14 });
  }
  if (t > C.line) letter('9 BOOKS · ₹999 ONLY', X, 1250, 60, AB.rkOrange, { screen: true, font: '700 62px Poppins', ink: false, maxW: 860, pop: pk(C.line) });
  if (t > C.sale) {
    const k = backOut(clamp(pk(C.sale)));
    flushLetters(); boilSeed('salepill');
    push(); translate(X, 1316); scale(k); paint(rrPts(-230, -24, 460, 48, 24), { wash: AB.red, ink: null }); pop();
    letter('SALE LIVE · TILL NEW YEAR', X, 1318, 28, '#FFFFFF', { screen: true, font: '700 30px Poppins', ink: false, pop: pk(C.sale), maxW: 430 });
  }
  if (t > C.pill) {
    const k = backOut(clamp(pk(C.pill))) * (1 + .03 * pulse(t, 4));
    flushLetters(); boilSeed('pill');
    push(); translate(X, 1388); scale(k); paint(rrPts(-210, -38, 420, 76, 38), { wash: AB.teal, ink: null }); pop();
    letter('rishikatha.com', X, 1390, 44, AB.cream, { screen: true, font: '700 50px Poppins', ink: false, pop: pk(C.pill), maxW: 380 });
  }
  if (t > C.bio) letter('Link in bio', X, 1448, 32, AB.brown, { screen: true, font: '500 38px Poppins', ink: false, maxW: 820, pop: pk(C.bio) });
  if (t > C.follow) letter('Follow @therishikatha', X, 1490, 30, AB.grey, { screen: true, font: '500 38px Poppins', ink: false, maxW: 820, pop: pk(C.follow) });
}

// the cast side by side: node render.mjs --loop=arjunCast --sheet=0.5 --cols=1 --w=1080
LOOPS.arjunCast = t => {
  paint(rectPts(-40, -40, W + 80, H + 80), { wash: '#EFE6D6', ink: null });
  dev(140, 640, 20, { mouth: 'smile', bag: true }); sona(340, 640, 20, { eyes: 'teary', tears: .6, mouth: 'wobble' }); sonaCollege(540, 640, 20, { eyes: 'happy', mouth: 'smile', chest: jhola() }); ma(750, 640, 20, { mouth: 'open' }); dadi(950, 640, 20, { mouth: 'frown' });
  chachi(140, 1240, 20, { mouth: 'open' }); tai(340, 1240, 20, { mouth: 'frown' }); papa(560, 1240, 19, { eyes: 'angry', mouth: 'open' }); tau(760, 1240, 19, { mouth: 'frown' }); chacha(950, 1240, 19, { eyes: 'smug', mouth: 'grin' });
  for (let i = 0; i < 3; i++) girl(i, 110 + i * 170, 1800, 17, { eyes: 'happy', mouth: 'smile' });
  littleArjun(610, 1800, 15); groomPhoto(790, 1620, .7, 'gp'); schoolBook(980, 1620, 130, 'sb', .1);
};
LOOPS.arjunCast.len = 1;
