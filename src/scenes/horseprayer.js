// horseprayer.js: "A saint hid a HORSE inside a PRAYER" (reel/horse-prayer). The 3D is rendered in Blender (blender/horseprayer.py → out/horseprayer_plates/p<frame>.jpg);
// this page lays each plate down and draws the 2D layer: captions, the syllables as the horse lands on them, the count, the meanings, the numbers on the web, and the board
// to save and trace at the end. Facts: STORYBOARD.md.
LOOK.bloom = .05; LOOK.vignette = .34; LOOK.grain = .03;
const CAPY = 1415, GOLD = '#F4C46A', CREAM = '#FFF3DC', ICE = '#A9E2FF', DEVA = '"Tiro Devanagari Sanskrit"', DK = 'rgba(4,8,16,.98)';
const inShot = (t, a, b) => t >= a - 1e-6 && t < b - 1e-6;
// ---------- the board ----------
const ROWS = ['स्थि रा ग सां स दा रा ध्या', 'वि ह ता क त ता म ता', 'स त्पा दु के स रा सा मा', 'रं ग रा ज प द न्न य'].map(r => r.split(' '));
const ROM = ['sthi ra ga sam sa da ra dhya', 'vi ha ta ka ta ta ma ta', 'sa tpa du ke sa ra sa ma', 'ram ga ra ja pa da nna ya'].map(r => r.split(' '));
const STEP = [[1, 30, 9, 20, 3, 24, 11, 26], [16, 19, 2, 29, 10, 27, 4, 23], [31, 8, 17, 14, 21, 6, 25, 12], [18, 15, 32, 7, 28, 13, 22, 5]];
const SQ = []; STEP.forEach((r, i) => r.forEach((n, j) => SQ[n - 1] = [i, j]));
// ---------- captions ----------
CAP.dim = .58;
say(-1, TL.S2, 'A saint hid | a *HORSE...*', { at: Array(5).fill(-1), y: 1262, size: 84 });
say(VO.caps[0].at[5] - .06, TL.S2, 'inside a *PRAYER.*', { at: VO.caps[0].at.slice(5), y: 1428, size: 74 });
VO.caps.filter(k => k.id !== 'hook' && k.id !== 'save').forEach(k => say(k.a, k.b, k.text, { y: CAPY, at: k.at, size: 58 }));
VO.caps.filter(k => k.id === 'save').forEach((k, i) => say(k.a, i ? TL.END + 1 : k.b, k.text, { y: 1326, at: k.at, size: 50 }));
plates(window.PLATE_DIR || 'out/horseprayer_plates', TL.S13); PLATES.last = 1373;
// ---------- small pieces ----------
const say2 = (c, lines, y, t, ats, off, size = 44, col = CREAM) => lines.forEach((l, i) => text(c, l, 520, y + i * size * 1.28, `italic ${size}px Marcellus`, col, { alpha: seg(t, ats[i], ats[i] + .3) * (1 - seg(t, off - .2, off)), glow: [DK, 18], maxW: 830 }));
// the eight syllables of a quarter, each one popping up as the horse lands on it
function slots(c, q, t, y) {
  for (let i = 0; i < 8; i++) {
    const n = q * 8 + i, [r, j] = SQ[n], x = 520 + (i - 3.5) * 103, s = t - TL.LAND[n];
    c.save(); c.fillStyle = 'rgba(169,226,255,.30)'; c.beginPath(); c.roundRect(x - 40, y + 46, 80, 4, 2); c.fill(); c.restore(); if (s < 0) continue;
    const hot = Math.exp(-s * 4.5); if (hot > .02) glow(c, x, y, 90, ICE, .5 * hot);
    text(c, ROWS[r][j], x, y, `68px ${DEVA}`, hot > .45 ? '#FFFFFF' : ICE, { pop: s + .10, glow: [DK, 20] }); text(c, ROM[r][j], x, y + 80, '500 28px Poppins', CREAM, { alpha: .92, glow: [DK, 12] });
  }
}
const count = t => TL.LAND.filter(l => l <= t + 1e-6).length;
function counter(c, t, a, b) { const k = fadeWin(t, a, b, .15), n = count(t); if (k <= 0 || !n) return; const s = t - TL.LAND[n - 1], z = 1 + .22 * Math.exp(-s * 12); c.save(); c.translate(520, 470); c.scale(z, z); text(c, String(n), 0, 0, '700 104px Cinzel', GOLD, { alpha: k, glow: [DK, 28] }); c.restore(); text(c, 'OF 32 SQUARES', 520, 552, '700 32px Cinzel', CREAM, { alpha: k, spacing: 5, glow: [DK, 16] }); }
SHOTS.push({ a: 0, b: TL.S13 + .02, draw(c, u, t) {
  const up = inShot(t, TL.S2B, TL.S3) ? 1.38 : inShot(t, TL.S8, TL.S9) ? 1.14 : 1; if (up > 1) { c.save(); c.filter = `brightness(${up})`; } drawPlate(c); if (up > 1) c.restore();      // the board from above is lit only by its lamps
  const leaps = t >= TL.LAND[1] - .02 && t < TL.S6;
  if (t < TL.S2) band(c, 1080, 1560, .66); else if (inShot(t, TL.S2, TL.S2B)) band(c, 400, 520, .0); else if (inShot(t, TL.S2B, TL.S3)) band(c, 1130, 1540, .74); else if (inShot(t, TL.S7, TL.S7C) || leaps) band(c, 1270, 1590, .70); else if (inShot(t, TL.S7C, TL.S8)) band(c, 1230, 1540, .60); else band(c, 1270, 1575, .58);
  // 1 it lands
  plateFlash(c, t, .42, '190,230,255', .20, 7);
  // 2 the first prayer, read across
  srcTag(c, 'PADUKA SAHASRAM · VERSE 929', t, TL.S2 + .1, TL.S3, 458);
  say2(c, ['Worshipped even by the worst of sinners,', 'you drive away every ill.', 'O holy sandals, take me to Ranganatha’s feet.'], 1262, t, [TL.S2B + .15, TL.Q1[1] + 1.1, TL.Q1[2] + .5], TL.S3, 43);
  // 3 the sandals
  srcTag(c, 'SRIRANGAM · 14TH CENTURY', t, TL.S3 + .15, TL.S4, 458);
  // 5 the first leaps, 7 the gallop: the syllables as they are touched
  if (leaps) slots(c, 0, t, 1380);
  if (inShot(t, TL.S7, TL.S7C)) slots(c, t >= TL.LAND[16] - .02 ? 2 - (t >= TL.LAND[16] - .02 ? 0 : 1) : 1, t, 1380);
  if (inShot(t, TL.S7B, TL.S7C)) band(c, 340, 640, .72);
  if (inShot(t, TL.S7, TL.S7C)) counter(c, t, TL.LAND[8] - .1, TL.S7C + .3);
  // 6 it speaks
  srcTag(c, 'VERSE 930 BEGINS', t, TL.SECOND, TL.S7, 660);
  // 7C the second prayer, whole
  if (inShot(t, TL.S7C, TL.S8)) { srcTag(c, 'PADUKA SAHASRAM · VERSE 930', t, TL.S7C + .1, TL.S8 + .5, 408); say2(c, ['You guard those who walk rightly.', 'You lift the sorrow of those who have sinned.'], 1350, t, [TL.S7C + .25, TL.S7C + 1.3], TL.S8 + .3, 43, ICE); plateFlash(c, t, TL.LAND[31], '190,230,255', .34, 5); }
  // 8 from above: the light runs the path again and leaves the numbers
  if (inShot(t, TL.S8, TL.S9)) {
    const P = TRACK[Math.max(873, Math.min(873 + Object.keys(TRACK).length - 1, plateIndex(t)))];
    P.forEach(([x, y], i) => { const s = t - (TL.LAND[31] + 1.0 + i * .070); if (s < 0) return; const X = x - 41, Y = y - 41; c.save(); c.globalAlpha = seg(s, 0, .1); c.fillStyle = i === 0 || i === 31 ? GOLD : 'rgba(6,14,26,.88)'; c.strokeStyle = i === 0 || i === 31 ? '#FFF3DC' : 'rgba(169,226,255,.8)'; c.lineWidth = 1.5; c.beginPath(); c.arc(X, Y, 17 * popK(s + .05), 0, 6.29); c.fill(); c.stroke(); c.restore(); text(c, String(i + 1), X, Y + 1, '700 19px Poppins', i === 0 || i === 31 ? '#2A1206' : '#FFFFFF', { alpha: seg(s, 0, .1) }); });
    if (t > TL.TOUR - .2) band(c, 330, 620, .74);
    text(c, 'THE KNIGHT’S TOUR', 520, 456, '700 78px Cinzel', GOLD, { pop: t - TL.TOUR + .05, glow: [DK, 28], maxW: 830, spacing: 2 });
    text(c, 'Leonhard Euler, 1759', 520, 542, 'italic 46px Marcellus', CREAM, { alpha: seg(t, TL.EULER - .05, TL.EULER + .25), glow: [DK, 18] });
  }
  // 9 his desk
  srcTag(c, 'VEDANTA DESIKA · 1268–1369', t, TL.S9 + .1, TL.S10, 458);
  // 11 His name
  if (inShot(t, TL.S11, TL.S12)) { const z = TL.NAME - .42; band(c, 340, 690, .62 * seg(t, z, z + .3)); text(c, 'RANGARAJA', 520, 486, '700 112px Cinzel', GOLD, { pop: t - z - .1, glow: [DK, 34], spacing: 6, maxW: 830 }); text(c, 'the Lord of Srirangam', 520, 586, 'italic 48px Marcellus', CREAM, { alpha: seg(t, TL.NAME, TL.NAME + .3), glow: [DK, 18] }); plateFlash(c, t, z, '255,214,140', .22, 5); }
  // 12 the bow: the prayer's own last words
  if (inShot(t, TL.S12, TL.S13)) { const a = TL.S12 + .55, k = seg(t, a, a + .35); text(c, 'रंगराजपदं नय', 520, 1372, `92px ${DEVA}`, '#FFE9BC', { alpha: k, glow: [DK, 26], maxW: 830 }); text(c, 'Take me to His feet.', 520, 1470, 'italic 48px Marcellus', CREAM, { alpha: seg(t, a + .5, a + .85), glow: [DK, 18] }); }
} });
// ---------- 13 the board to save ----------
const G = { x: 72, y: 600, w: 102, h: 114 }, mid = i => { const [r, j] = SQ[i]; return [G.x + (j + .5) * G.w, G.y + (r + .5) * G.h + 6]; };
function solution(c, u, t) {
  drawPlate(c); c.fillStyle = 'rgba(8,6,10,.90)'; c.fillRect(0, 0, W, H); glow(c, 480, 830, 720, '#5A2410', .40, 'screen'); motes(c, { n: 46, seed: 929, box: [-40, 200, W + 40, 1900], r: 3, col: GOLD, a: .5, vx: 5, vy: -22, t });
  text(c, 'TRACE THE HORSE', 480, 474, '700 76px Cinzel', GOLD, { glow: ['rgba(244,196,106,.35)', 24], maxW: 830, spacing: 2 }); text(c, 'Leap from 1 to 32. The second prayer appears.', 480, 550, 'italic 38px Marcellus', CREAM, { maxW: 830 });
  const X1 = G.w * 8, Y1 = G.h * 4; c.save(); c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 40; c.fillStyle = '#0C0B0D'; c.fillRect(G.x - 14, G.y - 14, X1 + 28, Y1 + 28); c.restore(); c.strokeStyle = GOLD; c.lineWidth = 4; c.strokeRect(G.x - 12, G.y - 12, X1 + 24, Y1 + 24); c.lineWidth = 1.5; c.strokeRect(G.x - 4, G.y - 4, X1 + 8, Y1 + 8);
  const q = (u - .55) / .098, n = Math.max(0, Math.min(31, q));      // where the light is on its way through the squares
  for (let r = 0; r < 4; r++) for (let j = 0; j < 8; j++) { const x = G.x + j * G.w, y = G.y + r * G.h, on = q >= STEP[r][j] - 1, s = q - STEP[r][j] + 1; c.fillStyle = (r + j) % 2 ? '#4A130D' : '#17171C'; c.fillRect(x + 1.5, y + 1.5, G.w - 3, G.h - 3); if (on) { c.fillStyle = `rgba(90,190,255,${.10 + .45 * Math.exp(-s * .5)})`; c.fillRect(x + 1.5, y + 1.5, G.w - 3, G.h - 3); } }
  c.save(); c.lineCap = c.lineJoin = 'round'; c.beginPath(); SQ.forEach((_, i) => c[i ? 'lineTo' : 'moveTo'](...mid(i))); c.strokeStyle = 'rgba(169,226,255,.20)'; c.lineWidth = 3; c.stroke();
  if (q > 0) { const f = Math.floor(n), a = mid(f), b = mid(Math.min(31, f + 1)), p = [a[0] + (b[0] - a[0]) * (n - f), a[1] + (b[1] - a[1]) * (n - f)]; c.beginPath(); for (let i = 0; i <= f; i++) c[i ? 'lineTo' : 'moveTo'](...mid(i)); c.lineTo(...p); c.strokeStyle = 'rgba(126,208,255,.62)'; c.lineWidth = 4; c.shadowColor = '#4FB8FF'; c.shadowBlur = 12; c.stroke(); if (q < 31.5) { c.restore(); c.save(); glow(c, ...p, 60, '#BDEBFF', .95); } } c.restore();
  for (let r = 0; r < 4; r++) for (let j = 0; j < 8; j++) { const x = G.x + (j + .5) * G.w, y = G.y + r * G.h, k = STEP[r][j], on = q >= k - 1, e = k === 1 || k === 32; text(c, ROWS[r][j], x + 4, y + G.h * .60, `56px ${DEVA}`, on ? '#EAF8FF' : '#F2C877', { glow: ['rgba(0,0,0,.95)', 10], maxW: G.w - 14 }); c.save(); c.fillStyle = e ? GOLD : 'rgba(0,0,0,.72)'; c.beginPath(); c.arc(x - G.w / 2 + 20, y + 21, 16, 0, 6.29); c.fill(); c.restore(); text(c, String(k), x - G.w / 2 + 20, y + 22, '700 19px Poppins', e ? '#2A1206' : '#FFFFFF'); }
  ['स्थिता समयराजत्पा गतरा मादके गवि ।', 'दुरंहसां सन्नतादा साध्यातापकरासरा ॥'].forEach((l, i) => text(c, l, 480, 1126 + i * 62, `44px ${DEVA}`, ICE, { maxW: 830 })); text(c, 'Vedanta Desika · Paduka Sahasram 929 → 930', 480, 1238, '500 27px Poppins', 'rgba(255,243,220,.80)', { maxW: 830 });
  c.save(); c.fillStyle = '#F15A24'; c.beginPath(); c.roundRect(480 - 300, 1416, 600, 82, 41); c.fill(); c.restore(); picture(c, PICS.logo, 480 - 252, 1457, 62, 62, { r: 31 }); text(c, 'Follow @therishikatha', 480 + 34, 1459, '700 38px Poppins', '#FFFFFF', { maxW: 470 });
}
SHOTS.push({ a: TL.S13, b: TL.END + 1, xf: .25, draw: solution });
