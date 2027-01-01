// newyears.js: "HAPPY NEW YEAR! But India has ELEVEN MORE coming in 2027." Real photographs (Wikimedia Commons, credited on screen), a tear-off
// calendar that counts the twelve days, a moon and a sun drawn in code. Facts, dates and credits: STORYBOARD.md.
LOOK.bloom = .08; LOOK.vignette = .34; LOOK.grain = .03;
const GOLD = '#F4C46A', CREAM = '#FFF3DC', CAPY = 1400, PAPER = '#FBF4E4', RED = '#C8321E';
const inShot = (t, a, b) => t >= a - 1e-6 && t < b - 1e-6;
// ---------- the photographs ----------  key: [credit, focus from (x, y, zoom), focus to]
const SRC = window.NY_PHOTOS, IMG = {};
Object.keys(SRC).forEach(k => { const im = new Image(); (window.LOADS = window.LOADS || []).push(new Promise(r => { im.onload = r; im.onerror = () => { console.warn('no photo ' + k); r(); }; })); im.src = `assets/newyears/${k}.jpg`; IMG[k] = im; });
// a photograph filling a box: (fx, fy) = the point of the picture at the middle of the box, z = 1 just covers
function photo(c, k, fx, fy, z, x = 0, y = 0, w = W, h = H) {
  const im = IMG[k]; if (!im || !im.naturalWidth) return;
  const s = Math.max(w / im.naturalWidth, h / im.naturalHeight) * z, iw = im.naturalWidth * s, ih = im.naturalHeight * s;
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.imageSmoothingQuality = 'high'; c.drawImage(im, x + clamp(w / 2 - fx * iw, w - iw, 0), y + clamp(h / 2 - fy * ih, h - ih, 0), iw, ih); c.restore();
}
// [from, photo, focus a, focus b]; each runs until the next one starts
const CUTS = [
  [-9, 'fire', [.42, .40, 1.0], [.47, .42, 1.34]], [TL.KING, 'mask', [.5, .42, 1.0], [.5, .40, 1.16]],
  [TL.FEB, 'rumtek', [.52, .45, 1.04], [.60, .42, 1.14]], [TL.TAWANG, 'tawang', [.45, .5, 1.12], [.58, .5, 1.02]],
  [TL.MAR, 'haft', [.42, .5, 1.0], [.60, .5, 1.08]], [TL.GOV, null], [TL.APR, 'april', [.40, .5, 1.02], [.62, .45, 1.14]],
  [TL.MOON, 'moon'], [TL.UGADI, 'ugadi', [.55, .5, 1.0], [.60, .5, 1.10]], [TL.GUDI, 'gudi', [.5, .5, 1.0], [.5, .45, 1.10]], [TL.NAVREH, 'kashmir', [.5, .5, 1.0], [.55, .5, 1.08]], [TL.CHEI, 'manipur', [.55, .5, 1.0], [.57, .5, 1.10]],
  [TL.SUN, 'sunrise', [.56, .5, 1.0], [.56, .48, 1.16]], [TL.BAI, 'baisakhi', [.40, .5, 1.0], [.48, .5, 1.05]], [TL.PUTH, 'puthandu', [.42, .5, 1.0], [.48, .5, 1.08]], [TL.PANA, 'pana', [.5, .5, 1.0], [.5, .45, 1.10]],
  [TL.NEXT, 'golden', [.50, .5, 1.0], [.50, .5, 1.10]], [TL.VISHU, 'vishu', [.55, .5, 1.0], [.58, .5, 1.10]], [TL.BENGAL, 'bengal', [.5, .40, 1.14], [.5, .36, 1.22]], [TL.BIHU, 'bihu2', [.40, .5, 1.0], [.47, .5, 1.08]],
  [TL.JUL, 'camels', [.5, .5, 1.0], [.5, .56, 1.10]], [TL.AUG, 'flag', [.515, .0, 1.90], [.520, .0, 2.04]], [TL.PARSI, 'parsi', [.56, .5, 1.0], [.56, .48, 1.10]],
  [TL.KER, 'onam', [.45, .5, 1.0], [.62, .5, 1.08]], [TL.OCT, 'jamnagar', [.40, .5, 1.0], [.60, .5, 1.05]],
  [TL.LAD, 'thiksey', [.45, .5, 1.0], [.58, .5, 1.06]], [TL.WAR, 'palace', [.40, .5, 1.0], [.55, .5, 1.10]], [TL.ORACLE, 'mask', [.5, .40, 1.05], [.5, .36, 1.30]], [TL.SOHE, 'losardough', [.35, .5, 1.02], [.62, .48, 1.10]], [TL.STILL, 'perak', [.5, .5, 1.0], [.52, .45, 1.12]],
  [TL.RES, 'grid'],
];
const cutAt = t => { let i = 0; while (i < CUTS.length - 1 && t >= CUTS[i + 1][0] - 1e-6) i++; return i; };

// ---------- captions ----------  the festivals' names land big; the rest at the reading size
const BREAK = { 'the *Government of India\'s* | own calendar | starts its year.': 'the *Government of* | *India\'s* own calendar | starts its year.', 'That same week, *KERALA* | starts its second New Year.': 'That same week, *KERALA* | starts its *2nd* New Year.' };
const BIG = new Set(['UGADI.', 'GUDI PADWA.', 'BAISAKHI.', 'PUTHANDU.', 'PANA SANKRANTI.', 'VISHU.', 'POILA BOISHAKH.', 'BIHU.', 'SAAL MUBARAK.', 'TWO MONTHS EARLY.']);
const gild = s => s.replace(/\*([^*]+)\*/g, (_, q) => q.split(' ').map(w => `*${w}*`).join(' '));
// frame 0 is the finished poster: the whole question is up and lit
say(-1, TL.GIVES - .02, 'Broke your New Year | *RESOLUTION* | already?', { at: [-1, -1, -1, -1, -1, -1], y: 1320, size: 64 });
VO.caps.filter(k => k.id === 'hook').slice(1).forEach((k, i) => say(k.a, k.b, gild(i ? 'Because India has | *ELEVEN MORE* | New Years in 2027.' : k.text), { at: k.at, y: 1330, size: i ? 64 : 74 }));
VO.caps.filter(k => k.id !== 'hook' && k.id !== 'follow').forEach(k => { const big = BIG.has(k.text.replace(/\*/g, '')); say(k.a, k.b, gild(BREAK[k.text] || k.text), { at: k.at, y: k.id === 'res' || k.id === 'ask' ? 1412 : CAPY, size: k.text.includes('MONTHS') ? 62 : big ? 74 : 56 }); });

// ---------- the tear-off calendar ----------  [from, month, day, which of the twelve]
const DAYS = [[TL.FEB, 'FEBRUARY', '7', 2], [TL.MAR, 'MARCH', '21', 3], [TL.APR, 'APRIL', '', 0], [TL.MOON, 'APRIL', '7', 5], [TL.SUN, 'APRIL', '14', 6], [TL.VISHU, 'APRIL', '15', 7], [TL.JUL, 'JULY', '5', 8], [TL.AUG, 'AUGUST', '15', 9], [TL.KER, 'AUGUST', '17–18', 10], [TL.OCT, 'OCTOBER', '30', 11], [TL.LAD, 'DECEMBER', '28–29', 12]];
function leaf(c, x, y, w, h, month, day, o = {}) {       // one page: a red head, two rings, the number
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(1, o.sy ?? 1); c.globalAlpha *= o.alpha ?? 1; const hd = h * .25;
  c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 26; c.shadowOffsetY = 10; c.fillStyle = PAPER; c.beginPath(); c.roundRect(-w / 2, 0, w, h, w * .06); c.fill(); c.restore();
  c.save(); c.beginPath(); c.roundRect(-w / 2, 0, w, h, w * .06); c.clip(); c.fillStyle = RED; c.fillRect(-w / 2, 0, w, hd); c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(-w / 2, hd - 3, w, 3); c.restore();
  text(c, month, 0, hd * .55, `700 ${Math.round(hd * .48)}px Poppins`, '#FFFFFF', { maxW: w * .84, spacing: 1 });
  text(c, day, 0, hd + (h - hd) * (o.sub ? .42 : .52), `700 ${Math.round(h * (o.sub ? .42 : .50))}px Cinzel`, '#2A1810', { maxW: w * .84 });
  if (o.sub) text(c, o.sub, 0, h * .84, `700 ${Math.round(h * .085)}px Poppins`, RED, { maxW: w * .88 });
  c.fillStyle = '#3A2A20'; for (const s of [-1, 1]) { c.beginPath(); c.roundRect(s * w * .27 - w * .025, -h * .05, w * .05, h * .11, w * .025); c.fill(); }
  c.restore();
}
function tear(c, x, y, w, h, month, day, q) {           // the old page comes off and falls
  if (q <= 0 || q >= 1) return; c.save(); c.translate(x + 150 * q, y + 420 * q * q); c.rotate(.9 * q); leaf(c, 0, 0, w, h, month, day, { alpha: 1 - q * q }); c.restore();
}
function counter(c, t) {
  if (t < TL.FEB || t >= TL.RES || inShot(t, TL.GOV, TL.APR)) return;
  let i = 0; while (i < DAYS.length - 1 && t >= DAYS[i + 1][0]) i++; const [a, m, d, n] = DAYS[i], x = 196, y = 440, w = 212, h = 226, u = t - a;
  c.fillStyle = 'rgba(6,3,4,.34)'; c.fillRect(0, 0, W, 420); fall(c, 420, 860, .34);
  if (!n) return;
  leaf(c, x, y, w, h, m, d); if (i && DAYS[i - 1][3]) tear(c, x, y, w, h, DAYS[i - 1][1], DAYS[i - 1][2], u / .42);
  c.save(); c.textAlign = 'left'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.95)'; c.shadowBlur = 20;
  c.font = '700 34px Poppins'; c.letterSpacing = '5px'; c.fillStyle = CREAM; c.fillText('NEW YEAR', 334, 484);
  const z = 1 + .22 * Math.exp(-u * 7); c.letterSpacing = '0px'; c.translate(334, 560); c.scale(z, z); c.font = '700 92px Cinzel'; c.fillStyle = GOLD; c.fillText(String(n), 0, 0); const nw = c.measureText(String(n)).width; c.font = '700 44px Cinzel'; c.fillStyle = CREAM; c.fillText('of 12', nw + 18, 12); c.restore();
  for (let j = 1; j <= 12; j++) { const on = j <= n, now = j === n; c.save(); c.shadowColor = now ? GOLD : 'rgba(0,0,0,.8)'; c.shadowBlur = now ? 18 : 6; c.fillStyle = on ? GOLD : 'rgba(255,243,220,.35)'; c.beginPath(); c.arc(344 + (j - 1) * 44, 640, now ? 13 * (1 + .5 * Math.exp(-u * 6)) : 8, 0, 7); c.fill(); c.restore(); }
}
// where it is kept: a pill over the caption
function place(c, txt, t, a, b) {
  const k = fadeWin(t, a, b, .12); if (k <= 0) return; c.save(); c.globalAlpha = k; c.font = '700 32px Poppins'; c.letterSpacing = '2px'; const w = Math.min(840, c.measureText(txt).width + 60);
  c.fillStyle = 'rgba(10,6,4,.66)'; c.strokeStyle = 'rgba(244,196,106,.7)'; c.lineWidth = 2; c.beginPath(); c.roundRect(520 - w / 2, 1258, w, 58, 29); c.fill(); c.stroke(); c.restore();
  text(c, txt, 520, 1288, '700 32px Poppins', CREAM, { alpha: k, spacing: 2, maxW: 790 });
}
const PLACES = [[TL.FEB, TL.MAR, 'TIBETAN NEW YEAR'], [TL.MAR + .1, TL.GOV, 'THE SPRING EQUINOX'], [TL.UGADI, TL.GUDI, 'ANDHRA · TELANGANA · KARNATAKA'], [TL.GUDI, TL.NAVREH, 'MAHARASHTRA · GOA'], [TL.NAVREH, TL.CHEI, 'KASHMIRI PANDITS'], [TL.CHEI, TL.SUN, 'THE MEITEIS OF MANIPUR'],
  [TL.BAI, TL.PUTH, 'PUNJAB'], [TL.PUTH, TL.PANA, 'TAMIL NADU'], [TL.PANA, TL.NEXT, 'ODISHA'], [TL.VISHU, TL.BENGAL, 'KERALA'], [TL.BENGAL, TL.BIHU, 'BENGAL'], [TL.BIHU, TL.JUL, 'ASSAM'],
  [TL.JUL, TL.AUG, 'ASHADHI BIJ'], [TL.PARSI, TL.KER, 'PARSI NEW YEAR'], [TL.KER, TL.OCT, '1 CHINGAM · MALAYALAM CALENDAR'], [TL.OCT, TL.LAD, 'BESTU VARAS'], [TL.LAD, TL.WAR, 'LOSAR'], [TL.WAR, TL.RES, 'LADAKHI TRADITION']];

// the dark the words stand on: falls from the top edge and rises from the bottom one
function fall(c, y0, y1, a) { const g = c.createLinearGradient(0, y0, 0, y1); for (let i = 0; i <= 8; i++) { const q = i / 8; g.addColorStop(q, `rgba(6,3,4,${(a * (1 - q * q * (3 - 2 * q))).toFixed(3)})`); } c.fillStyle = g; c.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0)); }
// ---------- the moon and the sun ----------
function moonSky(c, u) {
  sky(c, [[0, '#050A1E'], [1000, '#122048'], [1920, '#2B3A66']]); const r = lcg(7);
  for (let i = 0; i < 170; i++) { const x = r() * W, y = r() * 1700, s = .8 + r() * 2.2; c.globalAlpha = .35 + .6 * Math.abs(Math.sin(u * 2 + i)); c.fillStyle = '#EAF0FF'; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); } c.globalAlpha = 1;
  const z = 1 + .10 * u, R = 190 * z, cx = 540, cy = 960; glow(c, cx, cy, 620, '#AFC4FF', .42); 
  const m = scratch('moon'); m.save(); m.fillStyle = '#F6F2E2'; m.beginPath(); m.arc(cx, cy, R, 0, 7); m.fill(); m.globalCompositeOperation = 'destination-out'; m.beginPath(); m.arc(cx - R * .36, cy - R * .20, R * .97, 0, 7); m.fill(); m.restore(); blit(c, m.canvas, 1);
  c.save(); c.globalAlpha = .10; c.fillStyle = '#DDE6FF'; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill(); c.restore();
}
function rain(c, t, k) {
  if (k <= 0) return; c.save(); c.fillStyle = `rgba(20,34,52,${.38 * k})`; c.fillRect(0, 0, W, H); c.lineCap = 'round'; const r = lcg(23);
  for (let i = 0; i < 260; i++) { const d = .5 + r() * .9, x0 = r() * (W + 300), y = ((r() * H + t * 2300 * d) % (H + 200)) - 100, len = 46 * d; c.globalAlpha = .34 * d * k; c.strokeStyle = '#DCEBFF'; c.lineWidth = 2.4 * d; c.beginPath(); c.moveTo(x0 - y * .10, y); c.lineTo(x0 - (y + len) * .10, y + len); c.stroke(); } c.restore();
}
// ---------- the government's calendar ----------  21 March comes off; under it, 22 March = 1 Chaitra
function govt(c, u) {
  photo(c, 'flag', .5, .4, 1.5); c.fillStyle = 'rgba(8,20,24,.80)'; c.fillRect(0, 0, W, H); glow(c, 500, 860, 640, '#E8A94A', .30);
  const z = popK(u + .12) * (1 + .012 * u); c.save(); c.translate(500, 540); c.scale(z, z); leaf(c, 0, 0, 470, 530, 'MARCH 2027', '22', { sub: '1 CHAITRA, SAKA 1949' }); c.restore();
  tear(c, 500, 540, 470, 530, 'MARCH 2027', '21', (u - .25) / .6);
  text(c, 'INDIAN NATIONAL CALENDAR', 500, 1136, '700 36px Poppins', CREAM, { alpha: seg(u, .5, .8), spacing: 2, glow: ['rgba(0,0,0,.9)', 16] });
  text(c, 'NEW YEAR', 405, 478, '700 34px Poppins', CREAM, { spacing: 5, glow: ['rgba(0,0,0,.9)', 16] }); text(c, '4 of 12', 640, 476, '700 52px Cinzel', GOLD, { glow: ['rgba(0,0,0,.9)', 16] });
}
// ---------- all twelve ----------
const TILES = [['fire', '1 JAN', ["New Year's Day"], .45, .45], ['tawang', '7 FEB', ['Losar', 'Sikkim, Tawang'], .5, .5], ['haft', '21 MAR', ['Navroz'], .5, .5], ['flag', '22 MAR', ['National calendar'], .5, .5], ['gudi', '7 APR', ['Ugadi, Gudi Padwa,', 'Navreh, Cheiraoba'], .5, .30], ['baisakhi', '14 APR', ['Baisakhi, Puthandu,', 'Pana Sankranti'], .5, .4],
  ['bihu2', '15 APR', ['Vishu, Bihu,', 'Poila Boishakh'], .5, .4], ['camels', '5 JUL', ['Kutchi New Year'], .5, .6], ['parsi', '15 AUG', ['Parsi New Year'], .5, .5], ['onam', '17–18 AUG', ['Malayalam New Year'], .5, .5], ['jamnagar', '30 OCT', ['Gujarati New Year'], .5, .4], ['perak', '28–29 DEC', ['Ladakhi Losar'], .5, .4]];
function grid(c, t) {
  sky(c, [[0, '#1A0D12'], [960, '#3A1620'], [1920, '#12080C']]); glow(c, 500, 860, 800, '#E08A3A', .28); motes(c, { n: 50, seed: 9, box: [0, 200, W, 1900], r: 3, col: GOLD, a: .5, vx: 5, vy: -24, t });
  text(c, 'INDIA\'S NEW YEARS, 2027', 500, 452, '700 46px Cinzel', GOLD, { maxW: 850, glow: ['rgba(0,0,0,.9)', 18] });
  const w = 276, h = 196, off = seg(t, TL.BREAK, TL.BREAK + .25), lit = seg(t, TL.MORE - .15, TL.MORE + .1);
  TILES.forEach(([k, d, L, fx, fy], i) => {
    const x = 500 + (i % 3 - 1) * (w + 10), y = 598 + Math.floor(i / 3) * (h + 10), z = popK(t - TL.RES + .12 - i * .05); if (z <= .01) return;
    const pulse = i && lit ? 1 + .05 * Math.max(0, Math.sin((t - TL.MORE) * 7 - i * .55)) * Math.exp(-(t - TL.MORE) * .5) : 1;
    c.save(); c.translate(x, y); c.scale(z * pulse, z * pulse); if (!i) c.rotate(-.05 * off); c.save(); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 12); c.clip(); if (!i && off) c.filter = `grayscale(${off}) brightness(${1 - .35 * off})`; photo(c, k, fx, fy, 1.0, -w / 2, -h / 2, w, h); c.filter = 'none';
    const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, 'rgba(0,0,0,.10)'); g.addColorStop(.35, 'rgba(0,0,0,.30)'); g.addColorStop(1, 'rgba(0,0,0,.80)'); c.fillStyle = g; c.fillRect(-w / 2, -h / 2, w, h); c.restore();
    c.strokeStyle = i && lit ? GOLD : 'rgba(244,196,106,.45)'; c.lineWidth = i && lit ? 4 : 2; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 12); c.stroke();
    text(c, d, 0, L.length > 1 ? 10 : 30, '700 38px Poppins', GOLD, { maxW: w - 24, glow: ['rgba(0,0,0,.95)', 12] }); L.forEach((s, j) => text(c, s, 0, (L.length > 1 ? 46 : 68) + j * 29, '700 24px Poppins', '#FFFFFF', { maxW: w - 20, glow: ['rgba(0,0,0,.95)', 10] }));
    if (!i && off) { c.strokeStyle = '#E8432A'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(-90, -62); c.lineTo(-90 + 180 * off, -62 + 124 * off); c.stroke(); } c.restore();
  });
}

// a firework in light, over the opening photograph, on its own bang (newyears_sfx.mjs: 1.55 and 2.7 s)
function burst(c, x, y, R, u, col, seed) {
  if (u < 0 || u > 1.7) return; const r = lcg(seed), k = 1 - Math.exp(-u * 3.2), fade = Math.pow(1 - u / 1.7, 1.3);
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; glow(c, x, y, R * 1.3, col, .55 * Math.exp(-u * 5));
  for (let i = 0; i < 110; i++) {
    const a = r() * 6.283, d = R * (.35 + .65 * Math.sqrt(r())), tw = .55 + .45 * Math.sin(u * 30 + i * 2.1), g = 150 * u * u, k0 = Math.max(0, 1 - Math.exp(-Math.max(0, u - .09) * 3.2));
    const px = q => x + Math.cos(a) * d * q, py = q => y + Math.sin(a) * d * q + g;
    c.globalAlpha = fade * tw; c.strokeStyle = i % 4 ? col : '#FFF6E0'; c.lineWidth = 2 + 2.5 * r(); c.beginPath(); c.moveTo(px(k0), py(k0) - 8 * u); c.lineTo(px(k), py(k)); c.stroke();
  } c.restore();
}
CAP.dim = .56;
// the hook: the 1 January page with its resolution, already torn in two; the halves drop, and the eleven other New Years spring up
const RIP = [[10, 0], [72, .10], [30, .22], [118, .34], [78, .47], [126, .60], [62, .73], [104, .87], [50, 1.02]];
function hook(c, t) {
  const gone = seg(t, TL.GIVES - .35, TL.GIVES + .45), back = seg(t, TL.ELEVEN - .2, TL.ELEVEN + .3), w = 520, h = 600, X = 500, Y = 440;
  c.fillStyle = `rgba(6,3,6,${lerp(.52, .30, back)})`; c.fillRect(0, 0, W, H);
  burst(c, 250, 330, 330, t - TL.ELEVEN, '#FFC24A', 5); burst(c, 800, 400, 340, t - TL.ELEVEN2, '#FF7A4A', 11);
  if (gone < 1) for (const s of [-1, 1]) {
    const open = 15 + 22 * ease(seg(t, 0, TL.GIVES - .3)), g = gone * gone; c.save(); c.globalAlpha = 1 - g; c.translate(X + s * (open + 190 * g), Y + 30 + (s > 0 ? 24 : 0) + 900 * g); c.rotate(s * (.045 + .03 * seg(t, 0, TL.GIVES) + .8 * g));
    c.save(); c.beginPath(); c.moveTo(s * 420, -90); RIP.forEach(([x, y], i) => c.lineTo(x, i ? y * h : -90)); c.lineTo(s * 420, h + 90); c.closePath(); c.clip(); leaf(c, 0, 0, w, h, 'JANUARY', '1', { sub: 'GYM. EVERY DAY.' }); c.restore();
    c.save(); c.beginPath(); c.rect(-w / 2, 0, w, h); c.clip(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 9; c.lineJoin = 'round'; c.beginPath(); RIP.forEach(([x, y], i) => i ? c.lineTo(x + s * 4, y * h) : c.moveTo(x + s * 4, 0)); c.stroke(); c.restore(); c.restore();
  }
  const P = [...DAYS.slice(0, 2), [0, 'MARCH', '22', 4], ...DAYS.slice(3)];   // the eleven, in order: 4, 4, 3
  P.forEach(([, m, d], i) => { const z = popK(t - TL.ELEVEN + .1 - i * .055); if (z <= .01) return; const r = Math.floor(i / 4), n = r < 2 ? 4 : 3, q = 1 + .07 * Math.max(0, Math.sin((t - TL.ELEVEN2) * 8 - i * .5)) * Math.exp(-Math.max(0, t - TL.ELEVEN2)) * (t > TL.ELEVEN2 ? 1 : 0);
    c.save(); c.translate(500 + (i % 4 - (n - 1) / 2) * 208, 462 + r * 222); c.rotate(((i * 37) % 7 - 3) * .014); c.scale(z * q, z * q); leaf(c, 0, 0, 184, 196, m, d); c.restore(); });
}
// what "two months early" means: the Tibetan New Year's page (26 Feb 2028), and Ladakh's (28-29 Dec 2027) sliding back out of it
function early(c, t) {
  const a = TL.SOHE + .15, b = TL.STILL + 1.45, k = fadeWin(t, a, b, .25); if (k <= 0) return;
  const q = ease(seg(t, TL.EARLY - .1, TL.EARLY + .55)), z = popK(t - a), X = 750, x = lerp(X, 250, q), G = { maxW: 400, spacing: 1, glow: ['rgba(0,0,0,.95)', 16] };
  c.save(); c.globalAlpha = .62 * k; c.fillStyle = '#060304'; c.fillRect(0, 0, W, H); c.restore();
  c.save(); c.globalAlpha = k;
  c.save(); c.translate(X, 840); c.scale(z, z); leaf(c, 0, 0, 310, 330, 'FEB 2028', '26'); c.restore();
  if (q > 0) { c.save(); c.translate(x, 840); c.rotate(-.05 * Math.sin(q * 3.14)); leaf(c, 0, 0, 310, 330, 'DEC 2027', '28–29'); c.restore(); }
  text(c, 'TIBETAN', X, 742, '700 38px Poppins', CREAM, { ...G, alpha: k }); text(c, 'NEW YEAR', X, 788, '700 38px Poppins', CREAM, { ...G, alpha: k });
  const l = k * seg(q, .7, 1); text(c, 'LADAKH\'S', 250, 742, '700 38px Poppins', GOLD, { ...G, alpha: l }); text(c, 'NEW YEAR', 250, 788, '700 38px Poppins', GOLD, { ...G, alpha: l });
  c.globalAlpha = l; c.strokeStyle = c.fillStyle = GOLD; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(572, 1010); c.lineTo(440, 1010); c.stroke(); c.beginPath(); c.moveTo(424, 1010); c.lineTo(456, 988); c.lineTo(456, 1032); c.closePath(); c.fill(); c.restore();
}
SHOTS.push({ a: 0, b: TL.CARD + .4, draw(c, u, t) {
  const i = cutAt(t), [a, k, p, q] = CUTS[i], b = i < CUTS.length - 1 ? CUTS[i + 1][0] : TL.CARD, n = t - Math.max(a, 0);
  if (k === 'grid') { grid(c, t); return; }
  if (k === 'moon') moonSky(c, n);
  else if (!k) govt(c, n);
  else {
    const e = seg(t, Math.max(a, 0), b), punch = a > 0 ? .07 * Math.exp(-n * 9) : 0, v = p.map((x, j) => lerp(x, q[j], e * .6 + ease(e) * .4)); photo(c, k, v[0], v[1], v[2] + punch);
    if (k === 'fire') hook(c, t);
    if (k === 'sunrise') { glow(c, 560, 900, 560, '#FFB84A', .30 + .25 * e); }
    if (k === 'camels') rain(c, t, seg(t, TL.JUL + .1, TL.RAIN - .5));
  }
  if (a > 0) flash(c, .34 * Math.exp(-n * 12), '#FFF0D0');
  { const y = t < TL.KING ? 1500 : 1560, a = t < TL.KING ? .66 : .60; c.fillStyle = `rgba(6,3,4,${a})`; c.fillRect(0, y, W, H - y); fall(c, y, t < TL.KING ? 840 : 1060, a); }
  if (SRC[k]) text(c, 'Photo: ' + SRC[k], 500, 1528, '500 23px Poppins', '#FFFFFF', { alpha: .8, maxW: 860, glow: ['rgba(0,0,0,.95)', 10] });
  if (k === 'april') [[.0, '7'], [.28, '14'], [.56, '15']].forEach(([d, s], j) => { const z = popK(t - TL.THREE - d); if (z > .01) { c.save(); c.translate(500 + (j - 1) * 272, 760); c.rotate((j - 1) * .05); c.scale(z, z); leaf(c, 0, 0, 244, 270, 'APRIL', s); c.restore(); } });
  counter(c, t); early(c, t);
  if (inShot(t, TL.KING, TL.FEB)) { c.fillStyle = 'rgba(6,3,4,.5)'; c.fillRect(0, 0, W, 300); fall(c, 300, 820, .5); text(c, 'NUMBER 12', 500, 510, '700 84px Cinzel', GOLD, { pop: t - TL.KING, glow: ['rgba(0,0,0,.95)', 30] }); }
  PLACES.forEach(([x, y, s]) => inShot(t, x, y) && place(c, s, t, x - .1, y + .1));
} });

// ---------- the card: all nine books, no price ----------
function cardNine(c, u, t) {
  sky(c, [[0, '#04100E'], [900, '#0F2A27'], [1920, '#050E0C']]); glow(c, 470, 950, 760, '#2E5F5A', .55, 'screen');
  motes(c, { n: 60, seed: 61, box: [-50, 300, W + 50, 1900], r: 3, col: '#F4C46A', a: .6, vx: 6, vy: -26, t });
  const X = 470, pk = d => u - d;
  picture(c, PICS.logo, X, 476, 116, 116, { pop: pk(.15), r: 58 });
  text(c, 'NAVADURGA BOOKS', X, 592, '700 62px Cinzel', GOLD, { pop: pk(.3), glow: ['rgba(244,196,106,.5)', 26], spacing: 3, maxW: 860 });
  for (let i = 0; i < 9; i++) picture(c, PICS['book' + (i + 1)], X + (i % 3 - 1) * 172, 752 + Math.floor(i / 3) * 172, 152, 152, { rot: (hash(i + 4) - .5) * .08 + Math.sin(t * 1.2 + i) * .006, pop: pk(.45 + i * .05), r: 8, shadow: 18 });
  text(c, 'Nine forms of Maa, nine picture books', X, 1218, '700 42px Poppins', '#FFFFFF', { pop: pk(1.0), maxW: 860 });
  const k = popK(pk(1.25)) * (1 + .03 * Math.max(0, Math.sin(t * 5)));
  if (k > .01) { c.save(); c.translate(X, 1304); c.scale(k, k); c.fillStyle = '#F15A24'; c.shadowColor = 'rgba(241,90,36,.6)'; c.shadowBlur = 30; c.beginPath(); c.roundRect(-220, -44, 440, 88, 44); c.fill(); c.restore(); }
  text(c, 'rishikatha.com', X, 1307, '700 52px Poppins', '#FFFFFF', { pop: pk(1.25) });
  text(c, 'Follow @therishikatha', X, 1396, '700 50px Poppins', GOLD, { pop: t - TL.FOLLOW, maxW: 860 });
  text(c, 'for more stories like this', X, 1450, '500 34px Poppins', CREAM, { pop: t - TL.FOLLOW - .75, maxW: 860 });
}
SHOTS.push({ a: TL.CARD, b: TL.END + 1, xf: .35, draw(c, u, t) { cardNine(c, u, t); } });
