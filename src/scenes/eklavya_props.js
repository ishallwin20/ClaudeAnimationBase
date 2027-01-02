// eklavya_props.js: the reel's own sets, labels and end card for ad 170 ("He's 30. Tonight, he quits singing." LESSONS
// FROM LEGEND: Eklavya). The singer's world is shared (src/stage.js), and so are Eklavya and his forest (src/eklavya.js).
const AB = { ink: '#2A2230', cream: '#FFF5E2', gold: '#F5C542', goldDk: '#B8862E', red: '#D2283A', paper: '#FFFDF4', paperDk: '#E8E0CC', peach: '#FBE0CF', teal: '#2E5F5A', rkOrange: '#F15A24', brown: '#5A3A2A', grey: '#6A6070' };
const GOLDC = '#F5C542';
// the audition hall: a wall, a door with a shutter (sh 0..1 closed), the show's sign
function idolHall(key, sh = 0) {
  boilSeed(key + ' wall'); paint(rectPts(-400, -300, W + 800, 1900), { wash: '#F0C88A', ink: null }); paint(rectPts(-300, 900, W + 600, 620), { fill: '#D88E5A', fillOp: 110, bleed: .3, tex: .4, ink: null });
  boilSeed(key + ' sign'); paint(rrPts(330, 680, 620, 160, 26), { wash: '#3A2A7A', fill: '#241A52', fillOp: 50, tex: .3, ink: AB.ink, sw: 2 }); for (let i = 0; i < 16; i++) { const k = i / 16, q = k * 2 * (620 + 160), [x, y] = q < 620 ? [330 + q, 680] : q < 780 ? [950, 680 + q - 620] : q < 1400 ? [950 - (q - 780), 840] : [330, 840 - (q - 1400)], on = Math.sin(T * 8 + i * 2) > 0 && sh < .5; if (on) glow(x, y, 34, '#FFD25A', .6); paint(ellPts(x, y, 9, 9, 10), { wash: on ? '#FFF0B0' : '#C89A4A', ink: AB.ink, sw: .6 }); }
  letter('SINGING IDOL', 640, 742, 92, '#FFD25A', { ink: false, rot: 0, maxW: 560 }); letter('AUDITIONS TODAY', 640, 808, 38, '#FFFFFF', { ink: false, rot: 0 }); flushLetters();
  boilSeed(key + ' door'); paint(rectPts(560, 940, 300, 500), { wash: '#8A4A2E', ink: AB.ink, sw: 1.6 }); paint(rectPts(586, 966, 248, 474), { wash: '#FFE9B0', ink: null }); glow(710, 1200, 240, '#FFE9B0', .6 * (1 - sh));
  if (sh > 0) { const h = 474 * sh; paint(rectPts(586, 966, 248, h), { wash: '#8E96A4', fill: '#5E6674', fillOp: 50, tex: .4, ink: AB.ink, sw: 1.2 }); for (let i = 1; i < h / 34; i++) inkLine([[588, 966 + i * 34], [832, 966 + i * 34]], .9, '#4E5664', 'inkfine', 0); if (sh > .95) { paint(rrPts(606, 1120, 208, 92, 10), { wash: AB.red, ink: AB.ink, sw: 1.4 }); letter('CLOSED', 710, 1168, 66, '#FFFFFF', { ink: false, rot: -.05 }); flushLetters(); } }
  boilSeed(key + ' floor'); paint(rectPts(-400, 1440, W + 800, 1100), { wash: '#C8A07A', fill: '#9A7250', fillOp: 55, tex: .5, ink: null }); inkLine([[-400, 1440], [W + 400, 1440]], 1.6, AB.ink, 'ink', 0);
}
// his mail: five songs sent; rej 0..1 stamps NO REPLY on them (world space, zoom 1)
const LABELS = ['Big Label', 'Star Tunes', 'Hit Factory', 'Super Records', 'Desi Beats'];
function mailScreen(key, n, rej) {
  boilSeed(key + ' desk'); paint(rectPts(-100, -100, W + 200, H + 200), { wash: '#3E3A62', ink: null }); glow(520, 980, 620, '#8AB8FF', .35); paint(rectPts(-100, 1560, W + 200, 600), { wash: '#6A4A3A', fill: '#4A3024', fillOp: 60, tex: .5, ink: AB.ink, sw: 1.5 });
  paint([[90, 1400], [970, 1400], [1060, 1640], [0, 1640]], { wash: '#A8AEBC', fill: '#7E8694', fillOp: 40, ink: AB.ink, sw: 1.8 }); for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) paint(rrPts(138 - r * 16 + c * (67 + r * 2.6), 1424 + r * 40, 52, 28, 6), { wash: '#3A3E4C', ink: null });
  paint(rrPts(80, 668, 900, 740, 26), { wash: '#23242E', ink: AB.ink, sw: 2 }); paint(rectPts(112, 700, 836, 670), { wash: '#FBFAF6', ink: null }); paint(rectPts(112, 700, 836, 86), { wash: '#E8764A', ink: null });
  const F = (w, s) => `${w} ${s}px Poppins`; letter('SENT', 150, 744, 44, '#FFFFFF', { ink: false, rot: 0, font: F(700, 44), align: 'left' }); letter('my_song.mp3', 910, 744, 34, '#FFFFFF', { ink: false, rot: 0, font: F(500, 34), align: 'right' });
  for (let i = 0; i < 5; i++) { if (i >= n) break; const y = 850 + i * 112; boilSeed(key + i); paint(rectPts(130, y - 46, 800, 94), { wash: i % 2 ? '#F2EEE6' : '#FFFFFF', ink: null }); paint(ellPts(182, y, 30, 30, 18), { wash: ['#E2607A', '#5AA0C8', '#F2B03A', '#7AB87A', '#9A7AC8'][i], ink: AB.ink, sw: .8 }); labelNote(182, y, 18); letter('To: ' + LABELS[i], 236, y + 2, 42, AB.ink, { ink: false, rot: 0, font: F(700, 42), align: 'left', maxW: 380 }); }
  flushLetters(); for (let i = 0; i < 5; i++) { const q = clamp(rej * 5 - i); if (q <= 0) continue; const y = 850 + i * 112; boilSeed(key + 's' + i); push(); translate(778, y); rotate(-.06 + i * .02); scale(lerp(1.7, 1, easeOut(q))); paint(rrPts(-132, -33, 264, 66, 8), { wash: '#FFF0EC', ink: AB.red, sw: 2 }); pop(); letter('NO REPLY', 778, y + 2, 50, AB.red, { ink: false, rot: -.06 + i * .02, pop: q * 3, maxW: 230 }); }
}
// a hopping cricket
function cricket(x, y, s, key) { boilSeed(key); const c = { wash: '#5E8A3A', fill: '#3E5E24', fillOp: 50, ink: AB.ink, sw: 1.2 }; inkLine([[x + 30 * s, y - 12 * s], [x + 54 * s, y - 60 * s], [x + 74 * s, y]], 1.8 * s, '#3E5E24', 'ink', .1); paint(ellPts(x + 10 * s, y - 24 * s, 52 * s, 17 * s, 16, 0, -.12), c); paint(ellPts(x - 44 * s, y - 32 * s, 19 * s, 18 * s, 14), c); paint(ellPts(x - 50 * s, y - 36 * s, 5 * s, 5 * s, 8), { wash: AB.ink, ink: null }); for (const q of [0, 1]) inkLine([[x - 52 * s, y - 48 * s], [x - (70 + q * 20) * s, y - 86 * s], [x - (104 + q * 14) * s, y - (92 + Math.sin(T * 9 + q) * 9) * s]], .8 * s, '#3E5E24', 'inkfine', .5); for (const q of [-22, 4]) inkLine([[x + q * s, y - 12 * s], [x + (q - 8) * s, y]], 1.2 * s, '#3E5E24', 'ink', 0); }
// the office: o.joy 0..1 warms it up
function dullOffice(key, o = {}) {
  const j = clamp(o.joy || 0), m = (a, b) => mixCol(a, b, j); boilSeed(key + ' wall'); paint(rectPts(-300, -300, W + 600, H + 900), { wash: m('#8E98A8', '#F2DDB8'), ink: null }); paint(rectPts(-300, 1000, W + 600, 700), { fill: m('#6A7486', '#E2B88A'), fillOp: 110, bleed: .3, tex: .4, ink: null });
  boilSeed(key + ' win'); paint(rectPts(70, 1120, 300, 250), { wash: m('#B8C4D0', '#BFE6F6'), ink: AB.ink, sw: 1.4 }); if (j > .5) glow(220, 1200, 200, '#FFF2B8', .7); for (let i = 1; i < 6; i++) if (j < .5 || i < 2) inkLine([[72, 1120 + i * 40], [368, 1120 + i * 40]], 1.6, '#D8DEE6', 'ink', 0);
  const cx = 850, cy = 1225, h = o.h ?? 5, mi = o.m ?? 0; boilSeed(key + ' clock'); paint(ellPts(cx, cy, 72, 72, 24), { wash: AB.paper, ink: AB.ink, sw: 1.8 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; inkLine([[cx + Math.cos(a) * 54, cy + Math.sin(a) * 54], [cx + Math.cos(a) * 64, cy + Math.sin(a) * 64]], 1, AB.ink, 'inkfine', 0); } for (const [a, r, w] of [[(h + mi / 60) / 12 * TAU, 36, 1.6], [mi / 60 * TAU, 54, 1.1]]) inkLine([[cx, cy], [cx + Math.sin(a) * r, cy - Math.cos(a) * r]], w, AB.ink, 'ink', 0);
  boilSeed(key + ' cube'); paint(rectPts(-300, 1370, W + 600, 400), { wash: m('#5E6A80', '#9AB0A4'), fill: m('#434D62', '#6E8A7C'), fillOp: 60, tex: .6, ink: AB.ink, sw: 1.5 }); for (const [x, y, c] of [[150, 1410, '#FFE27A'], [230, 1430, '#FF9AB8'], [930, 1420, '#9AE0C0']]) paint(rectPts(x, y, 58, 58), { wash: c, ink: AB.ink, sw: .7 });
}
function officeDesk(key, o = {}) {
  const y = 1660; boilSeed(key + ' pile'); let py = y; if (o.files) for (let i = 0; i < o.files; i++) { const h = 30 + hash(i * 3) * 12, dx = (hash(i * 5) - .5) * 26; py -= h; paint(rectPts(770 + dx, py, 220, h), { wash: ['#E8C878', '#7FA8D2', '#D2706A', '#9AC08A'][i % 4], ink: AB.ink, sw: 1 }); paint(rectPts(786 + dx, py + h * .55, 196, 6), { wash: AB.paper, ink: null }); }
  boilSeed(key + ' mon'); paint(rectPts(220, y - 60, 40, 60), { wash: '#3A3E4A', ink: AB.ink, sw: 1 }); paint(rrPts(70, y - 290, 330, 236, 14), { wash: '#2E323E', fill: '#1E222C', fillOp: 40, ink: AB.ink, sw: 1.5 }); paint(ellPts(235, y - 172, 20, 20, 14), { wash: '#5A6070', ink: null });
  boilSeed(key + ' top'); paint(rectPts(-300, y - 6, W + 600, 54), { wash: '#C89A6A', fill: '#9A6E42', fillOp: 50, tex: .5, ink: AB.ink, sw: 1.6 }); paint(rectPts(-300, y + 48, W + 600, 600), { wash: '#8E6442', fill: '#5E402A', fillOp: 60, tex: .5, ink: AB.ink, sw: 1.4 });
}
// the royal training ground; o.dusk 0..1
function gurukul(key, o = {}) {
  const d = clamp(o.dusk || 0), m = (a, b) => mixCol(a, b, d); boilSeed(key + ' sky'); paint(rectPts(-400, -300, W + 800, 1900), { wash: m('#FBE6B8', '#E8906A'), ink: null }); glow(o.sunX ?? 220, 900, 420, '#FFE9A8', .6);
  boilSeed(key + ' palace'); paint(rectPts(-400, 1120, W + 800, 420), { wash: m('#E8B87A', '#A85E4A'), fill: m('#C88A4E', '#7A3E3A'), fillOp: 55, tex: .5, ink: AB.ink, sw: 1.4 }); for (let i = 0; i < 9; i++) paint([[-260 + i * 180, 1540], [-260 + i * 180, 1300], [-210 + i * 180, 1236], [-160 + i * 180, 1300], [-160 + i * 180, 1540]], { wash: m('#9A5A32', '#5A2A2E'), ink: AB.ink, sw: 1, curv: .25 }); for (let i = 0; i < 20; i++) paint(rectPts(-380 + i * 100, 1090, 56, 40), { wash: m('#E8B87A', '#A85E4A'), ink: AB.ink, sw: .9 });
  for (const [x, c] of [[90, '#C8302E'], [960, '#C8302E'], [520, '#E2A42E']]) kuruBanner(x, 1110, 250, c, key + 'f' + x);
  boilSeed(key + ' sand'); paint(rectPts(-400, 1540, W + 800, 1000), { wash: m('#E2C08A', '#A8705A'), fill: m('#B8905A', '#7A4A40'), fillOp: 55, tex: .6, ink: null }); inkLine([[-400, 1540], [W + 400, 1540]], 1.5, AB.ink, 'ink', .1);
}
// a leaf plate with a small cloth bundle: his guru dakshina, never shown
function dakshina(x, y, s, key) { boilSeed(key); paint(ellPts(x, y + 6 * s, 104 * s, 22 * s, 18), { wash: '#3A2A20', washOp: 90, ink: null }); paint([[x - 112 * s, y - 10 * s], [x - 40 * s, y - 34 * s], [x + 60 * s, y - 34 * s], [x + 124 * s, y - 12 * s], [x + 50 * s, y + 12 * s], [x - 50 * s, y + 12 * s]], { wash: '#5E9A4E', fill: '#3E7038', fillOp: 50, tex: .5, ink: AB.ink, sw: 1.5, curv: .4 }); paint([[x - 46 * s, y - 14 * s], [x - 34 * s, y - 50 * s], [x, y - 62 * s], [x + 34 * s, y - 50 * s], [x + 46 * s, y - 14 * s]], { wash: '#C8302E', fill: '#8E1E22', fillOp: 55, tex: .5, ink: AB.ink, sw: 1.4, curv: .4 }); for (const q of [-76, 74]) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; paint(ellPts(x + q * s + Math.cos(a) * 11 * s, y - 20 * s + Math.sin(a) * 8 * s, 9 * s, 7 * s, 8), { wash: '#F5A623', ink: null }); } }
function clayAura(x, y, k = 1) { if (k > 0) { boilSeed('ek aura'); glow(x, y, 430, '#FFC86A', .5 * k); } }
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
