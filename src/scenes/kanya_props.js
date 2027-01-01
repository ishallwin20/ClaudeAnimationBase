// kanya_props.js: the cast, props, captions and end card for ad 168 ("Kanyadaan does NOT mean giving your daughter away").
// Painted, voiced, in two languages (the VO file loaded before kanya.js decides which). Load after village.js and kuru.js.
//   papa / bride / beti (the daughter, later) / groom / auntie   the cast, on the village rigs
//   daanTag(x, y, s, key, o)     a gift tag on a string that says DAAN (o.rot, o.burn 0..1)
//   nightMandap(key, o)          the wedding courtyard at night with the canopy (o.k fire, o.kund)
//   pothi(x, y, w, key)          an old palm-leaf commentary open on a stand
//   kar(t)                       the karaoke captions of VO.caps: whole phrase up, each word lights as it is spoken
//   card9(t, C)                  the end card: the nine books, no price
const AB = { ink: '#2A2230', cream: '#FFF5E2', gold: '#F5C542', goldDk: '#B8862E', red: '#D2283A', paper: '#FFFDF4', peach: '#FBE0CF', teal: '#2E5F5A', rkOrange: '#F15A24', brown: '#5A3A2A', grey: '#6A6070' };
const AFL = VFL, GOLDC = '#F5C542';

// ---------------------------------------------------------------- the cast
const PAPA_PAL = { skin: '#B07850', skinDk: '#8A5632', skinLt: '#CE9870', stache: '#8A8288', hair: '#8A848A', hairLt: '#BEB8BE', shirt: '#F6EAD0', shirtDk: '#D2BE94' };
function papa(x, y, u, o = {}) { return vElder(x, y, u, { boilKey: 'papa', seed: 43, pagdi: '#E8672E', age: .7, belly: .5, ...softEyes(o), pal: { ...PAPA_PAL, ...(o.pal || {}) } }); }
// the bride: a crimson saree and chunni with gold, a maang tikka, a nath, mehndi on her hands
const BRIDE_PAL = { skin: '#D8A074', skinDk: '#B47A50', skinLt: '#F2C8A0', saree: '#C8202E', sareeDk: '#8E1220', sareeLt: '#E85A5A', border: '#F2C230', blouse: '#A8182A', blouseDk: '#740E1C', veil: '#D2283A', veilDk: '#961626', lip: '#B8303E' };
const mehndi = (u, sw) => { boilSeed('mehndi'); paint(ellPts(0, -.1 * u, .2 * u, .2 * u, 8), { wash: '#8E3A1E', ink: null }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; paint(ellPts(Math.cos(a) * .42 * u, -.1 * u + Math.sin(a) * .36 * u, .09 * u, .09 * u, 6), { wash: '#8E3A1E', ink: null }); } };
const bridal = (u, sw) => {   // head space: the maang tikka and the nath
  boilSeed('bridal');
  inkLine(U([[0, -23.0], [0, -21.7]], u), sw * .9, '#F2C230', 'ink', 0);
  paint(ellPts(0, -21.35 * u, .42 * u, .42 * u, 12), { wash: '#F2C230', ink: AB.ink, sw: sw * .35 }); paint(ellPts(0, -21.35 * u, .17 * u, .17 * u, 8), { wash: '#D2283A', ink: null });
  paint(ellPts(.62 * u, -18.75 * u, .42 * u, .42 * u, 14), { wash: null, ink: '#E8B43A', sw: sw * .55 });
};
function bride(x, y, u, o = {}) { const q = softEyes(o); return megha(x, y, u, { boilKey: 'bride', seed: 33, dress: 'saree', hair: 'low', veil: 1, specs: false, lanyard: false, watch: false, bangles: ['#D2283A', '#F2C230'], armL: mehndi, armR: mehndi, blush: .35, ...q, onFace: (u_, sw) => { bridal(u_, sw); if (q.onFace) q.onFace(u_, sw); }, pal: { ...BRIDE_PAL, ...(o.pal || {}) } }); }
// the same daughter, years later: a teal kurta, a yellow dupatta, sindoor, open hair, an overnight bag
function beti(x, y, u, o = {}) { return megha(x, y, u, { boilKey: 'beti', seed: 33, hair: 'open', dupatta: '#F2C24A', dupattaDk: '#C8962A', specs: false, lanyard: false, sindoor: true, bangles: ['#D2283A', '#F2C230'], ...softEyes(o), pal: { skin: '#D8A074', skinDk: '#B47A50', skinLt: '#F2C8A0', kurta: '#2E9AA0', kurtaDk: '#1E7078', print: '#FFF5E2', ...(o.pal || {}) } }); }
function groom(x, y, u, o = {}) { return boss(x, y, u, { boilKey: 'groom', seed: 61, kurta: true, tie: false, belly: 0, age: 0, moustache: false, stubble: .45, pagdi: '#E85A7A', pagdiDk: '#B03A58', jacket: '#E2B04A', chest: groomMala, ...softEyes(o), pal: { skin: '#C48A5E', skinDk: '#9E673E', skinLt: '#E0AC82', shirt: '#FFF2D6', shirtDk: '#DCC696', trouser: '#FFF2D6', trouserDk: '#DCC696', ...(o.pal || {}) } }); }
const groomMala = (u, sw) => { boilSeed('gmala'); const C = through(U([[-2.0, -16.6], [-1.7, -14.2], [0, -12.4], [1.7, -14.2], [2.0, -16.6]], u)); C.forEach(([x, y], i) => { if (i % 2 === 0) paint(ellPts(x, y, .46 * u, .44 * u, 9, .05 * u), { wash: i % 4 ? '#FFF5E2' : '#D2283A', ink: AB.ink, sw: sw * .25 }); }); };
function auntie(i, x, y, u, o = {}) { return vWoman(x, y, u, { boilKey: 'aunt' + i, seed: 39 + i * 2, ghunghat: 0, ...softEyes(o), pal: i ? { skin: '#A8724A', skinDk: '#845030', skinLt: '#C8946A', saree: '#7A4A9A', sareeDk: '#54306E', sareeLt: '#A87AC8', blouse: '#E2A42E', blouseDk: '#B07A1C', veil: '#7A4A9A', veilDk: '#54306E' } : { saree: '#2E9A6A', sareeDk: '#1E6E48', sareeLt: '#6EC89A', blouse: '#D2286A', blouseDk: '#961A48', veil: '#2E9A6A', veilDk: '#1E6E48' }, face: i ? { w: .92, chin: 1.1, taper: .5, brow: 'stern', nose: 'long', nath: true, lips: 'thin', age: .5 } : { w: 1.1, taper: -.6, brow: 'thick', nose: 'broad', nath: 'big', lips: 'full', mole: [1.2, -18.7], age: .3 } }); }
function neighbour(x, y, u, o = {}) { return vElder(x, y, u, { boilKey: 'nbr', seed: 47, pagdi: '#F0B42E', jacket: '#4A6A5A', age: .2, stubble: .5, belly: .8, ...softEyes(o), pal: { skin: '#94603C', skinDk: '#704226', skinLt: '#B4825A', stache: '#2A1E1A', ...(o.pal || {}) } }); }

// ---------------------------------------------------------------- props
function daanTag(x, y, s, key, o = {}) {
  const b = clamp(o.burn || 0), rot = o.rot || 0; if (b >= 1) return;
  boilSeed(key); push(); translate(x, y); rotate(rot); scale(s);
  if (o.string !== false) inkLine([[0, -62], [-14, -120], [0, -(o.len ?? 190)]], 3.4, '#D2283A', 'ink', .4);
  const cut = 130 * (1 - b);   // it burns from the bottom up
  const pts = b > 0 ? [[-112, -50], [-70, -88], [70, -88], [112, -50], [112, -50 + cut], ...[.75, .5, .25, 0, -.25, -.5, -.75].map((q, i) => [q * 112, -50 + cut + Math.sin(i * 2.3 + T * 14) * 12]), [-112, -50 + cut]] : [[-112, -50], [-70, -88], [70, -88], [112, -50], [112, 78], [-112, 78]];
  paint(pts, { wash: '#FFE9B8', fill: '#E8B45A', fillOp: 55, tex: .5, ink: AB.ink, sw: 1.6 });
  paint(ellPts(0, -62, 11, 11, 12), { wash: '#8E1626', ink: AB.ink, sw: 1 });
  if (b > 0) { glow(0, -50 + cut, 150, '#FF8A2A', .8 * (1 - b * .5)); for (let i = 0; i < 6; i++) { const q = -95 + i * 38, h = 50 + 34 * Math.sin(T * 13 + i * 2); paint([[q - 18, -44 + cut], [q + Math.sin(T * 9 + i) * 8, -44 + cut - h], [q + 18, -44 + cut]], { wash: i % 2 ? '#FFB43A' : '#F07A22', ink: null, curv: .5 }); } }
  pop();
  if (b < .55) { const c = Math.cos(rot), q = Math.sin(rot), ly = 8 * s; letter('DAAN', x - ly * q, y + ly * c, 92 * s, '#C8202E', { ink: false, rot, maxW: 190 * s, alpha: 1 - b * 1.8 }); }
}
function nightMandap(key, o = {}) {
  boilSeed(key + ' night');
  paint(rectPts(-500, -300, W + 1000, VFL + 300), { wash: '#3A2A58', ink: null }); paint(rectPts(-500, 900, W + 1000, VFL - 900), { fill: '#8A4A5A', fillOp: 120, bleed: .3, tex: .3, ink: null });
  for (let i = 0; i < 26; i++) { const sx = -200 + hash(i * 2.1) * 1480, sy = 200 + hash(i * 5.3) * 760; paint(ellPts(sx, sy, 3 + 2 * hash(i), 3 + 2 * hash(i), 6), { wash: '#FFE9B8', washOp: 130 + 110 * Math.sin(T * 2 + i), ink: null }); }
  vBulbs(-200, 1010, 540, 1010, 90, key + ' b1', 1, 10); vBulbs(540, 1010, 1280, 1010, 90, key + ' b2', 1, 10);
  boilSeed(key + ' floor'); paint(rectPts(-500, VFL, W + 1000, 900), { wash: '#A8524A', fill: '#6E2A34', fillOp: 60, tex: .5, ink: null }); inkLine([[-500, VFL], [W + 500, VFL]], 2, AB.ink, 'ink', 0);
  glow(540, 1300, 620, '#FFB45A', .32);
  vMandap(key + ' m', { kund: o.kund === true, k: o.k, w: o.w ?? 940, top: o.top ?? 800 });
}
function pothi(x, y, w, key) {   // an old manuscript: long folios on a carved stand, a cord, red margins, lines of writing
  boilSeed(key + ' stand');
  for (const s of [-1, 1]) paint([[x - s * w * .34, y + 190], [x - s * w * .24, y + 190], [x + s * w * .3, y + 10], [x + s * w * .2, y + 10]], { wash: '#8A5A34', fill: '#5E3A1E', fillOp: 60, tex: .5, ink: AB.ink, sw: 1.4 });
  for (let k = 3; k >= 0; k--) { boilSeed(key + ' leaf' + k); paint([[x - w / 2 - k * 5, y - 150 + k * 12], [x + w / 2 + k * 5, y - 156 + k * 12], [x + w / 2 + k * 5, y + 40 + k * 12], [x - w / 2 - k * 5, y + 46 + k * 12]], { wash: k ? '#D8B47A' : '#F0D8A2', fill: '#B8843E', fillOp: 45, tex: .7, ink: AB.ink, sw: 1.3 }); }
  for (const s of [-1, 1]) inkLine([[x + s * w * .44, y - 146], [x + s * w * .44, y + 38]], 2.4, '#C8302E', 'ink', 0);
  paint(ellPts(x, y - 54, 11, 11, 10), { wash: '#7A4A22', ink: AB.ink, sw: .8 });
  boilSeed(key + ' ink'); for (let i = 0; i < 5; i++) { const yy = y - 118 + i * 33; for (let j = 0; j < 15; j++) { const xx = x - w * .41 + j * w * .0565; if (Math.abs(xx + w * .02 - x) < 30 && i === 2) continue; inkLine([[xx, yy], [xx + w * .044, yy]], 1.8, '#4A2A1A', 'inkfine', 0); inkLine([[xx + 9, yy], [xx + 7 + hash(i * 17 + j) * 12, yy + 14]], 1.6, '#4A2A1A', 'inkfine', .5); } }
}
function bag(x, y, s, key) { boilSeed(key); push(); translate(x, y); scale(s); inkLine([[-46, -112], [-20, -156], [20, -156], [46, -112]], 5, '#5E1A12', 'ink', .4); paint(rrPts(-88, -118, 176, 120, 26), { wash: '#C8603A', fill: '#8E3A1E', fillOp: 60, tex: .5, ink: AB.ink, sw: 1.4 }); paint(rectPts(-88, -74, 176, 14), { wash: '#F2C230', ink: null }); pop(); }
function heartUp(x, y, r, a, col = '#F0546A') { if (a <= 0 || a >= 1) return; boilSeed('hu' + Math.round(x)); paint(heartPts(x + Math.sin(a * 7) * 14, y - a * 230, r * Math.min(1, a * 5) * (1 - .3 * a)), { wash: col, washOp: 255 * clamp((1 - a) * 3), ink: null }); }

// ---------------------------------------------------------------- captions
const _mctx = document.createElement('canvas').getContext('2d');
const CAPF = (typeof PROJECT !== 'undefined' && PROJECT.letterFont) || 'Bangers';
// a caption: 'plain *gold* | second line', word times at[]; whole phrase up at once, each word lights and pops as it is said
function karLine(k, t, o = {}) {
  const age = t - k.a; if (age < 0 || t > k.b) return;
  let wi = 0, gold = false;
  const lines = k.text.split('|').map(l => l.trim().split(/\s+/).map(w => { if (/^[^\w*]*\*/.test(w)) gold = true; const g = gold; if (/\*[^\w*]*$/.test(w) && w.replace(/^[^\w*]*\*/, '').includes('*')) gold = false; return { w: w.replace(/\*/g, '').toUpperCase(), g, at: k.at[wi++] }; }));
  const full = lines.map(l => l.every(q => q.g)), X = W * .47, sizes = lines.map((l, i) => (o.size ?? 82) * (full[i] ? 1.22 : 1));
  const meas = lines.map((l, i) => { _mctx.font = `${sizes[i]}px ${CAPF}`; const sp = sizes[i] * .26, ws = l.map(q => _mctx.measureText(q.w).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (l.length - 1), f = Math.min(1, 850 / tot); return { ws: ws.map(v => v * f), sp: sp * f, tot: tot * f, size: sizes[i] * f }; });
  let y = o.y ?? 478; const fade = o.noFade ? 0 : seg(t, k.b - .12, k.b);
  lines.forEach((l, i) => {
    const m = meas[i]; let x = X - m.tot / 2;
    l.forEach((q, j) => {
      const said = t >= q.at - .05 || o.lit, a = clamp((t - q.at + .05) * 7), z = said && !o.lit ? 1 + .13 * Math.sin(Math.PI * a) : 1;
      letter(q.w, x + m.ws[j] / 2, y, m.size * z, q.g ? GOLDC : AB.cream, { screen: true, pop: o.lit ? null : Math.max(0, age) * 9 + .35, rot: 0, alpha: (said ? 1 : .5) * (1 - fade), stroke: AB.ink, sw: .24, ink: false });
      x += m.ws[j] + m.sp;
    });
    y += m.size * .62 + (meas[i + 1]?.size ?? 0) * .6;
  });
}

// ---------------------------------------------------------------- the card: all nine books, no price (owner, 1 Jan 2027)
const cardTimes = t0 => ({ logo: t0 + .05, cap: t0 + .15, grid: t0 + .25, line: t0 + .95, pill: t0 + 1.2, bio: t0 + 1.4, follow: t0 + 1.6 });
function card9(t, C) {
  boilSeed('cardbg'); paint(rectPts(-60, -60, W + 120, H + 120), { wash: AB.peach, ink: null });
  boilSeed('cardglow'); glow(470, 980, 520, '#FFE7A8', .3);
  boilSeed('cardpetals');
  for (let i = 0; i < 8; i++) { const x = 60 + hash(i * 3.3) * 960 + 30 * Math.sin(t * .9 + i), y = frac(hash(i * 7.1) + t * (.035 + .02 * hash(i))) * (H + 80) - 40, r = t * .8 + i; paint([[x + Math.cos(r) * 14, y + Math.sin(r) * 14], [x + Math.cos(r + 1.6) * 6, y + Math.sin(r + 1.6) * 6], [x - Math.cos(r) * 14, y - Math.sin(r) * 14], [x + Math.cos(r - 1.6) * 6, y + Math.sin(r - 1.6) * 6]], { wash: i % 2 ? '#F39A2E' : '#F4A6B8', washOp: 190, ink: null, curv: .5 }); }
  const X = 470, pk = t0 => Math.max(0, t - t0) * 5, S = 188, STEP = 202;
  if (t > C.logo) picture(PICS.logo, X, 470, 90, 90, { pop: pk(C.logo) });
  if (t > C.cap) letter('The Navadurga Series', X, 562, 48, AB.teal, { screen: true, font: '50px Marcellus', ink: false, pop: pk(C.cap), maxW: 820 });
  for (let i = 0; i < 9; i++) { const t0 = C.grid + i * .06; if (t < t0) continue; const col = i % 3, row = Math.floor(i / 3); picture(PICS['book' + (i + 1)], X + (col - 1) * STEP, 742 + row * STEP, S, S, { rot: Math.sin(t * 1.3 + i) * .008, pop: pk(t0), r: 8, shadow: 14 }); }
  if (t > C.line) letter('ALL 9 BOOKS are out now!', X, 1300, 50, AB.rkOrange, { screen: true, font: '700 52px Poppins', ink: false, maxW: 840, pop: pk(C.line) });
  if (t > C.pill) { const k = backOut(clamp(pk(C.pill))) * (1 + .03 * pulse(t, 4)); flushLetters(); boilSeed('pill'); push(); translate(X, 1372); scale(k); paint(rrPts(-210, -40, 420, 80, 40), { wash: AB.rkOrange, ink: null }); pop(); letter('rishikatha.com', X, 1374, 46, AB.cream, { screen: true, font: '700 50px Poppins', ink: false, pop: pk(C.pill), maxW: 380 }); }
  if (t > C.bio) letter('Link in bio', X, 1434, 34, AB.brown, { screen: true, font: '500 38px Poppins', ink: false, maxW: 820, pop: pk(C.bio) });
  if (t > C.follow) letter('Follow @therishikatha', X, 1480, 32, AB.grey, { screen: true, font: '700 38px Poppins', ink: false, maxW: 820, pop: pk(C.follow) });
}
