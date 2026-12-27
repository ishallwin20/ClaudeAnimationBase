// lothal.js: "They moved a GODDESS to dig this mound." (reel/lothal). The 3D is rendered in Blender (blender/lothal.py → out/lothal_plates/p<frame>.jpg);
// this page lays each plate down, and draws the satellite pictures, the photographs and the 2D layer: captions, sources, labels, the ask. Facts and credits: STORYBOARD.md.
LOOK.bloom = .06; LOOK.vignette = .38; LOOK.grain = .035;
const CAPY = 1415, GOLD = '#F4C46A', CREAM = '#FFF3DC', AQUA = '#9FEFF5';
const inShot = (t, a, b) => t >= a - 1e-6 && t < b - 1e-6;
CAP.dim = .58;
// ---------- captions ----------
say(-1, TL.DAYS - .12, 'They moved a *GODDESS* | to dig this mound.', { at: Array(8).fill(-1), y: 1412, size: 64 });
say(TL.DAYS - .10, TL.S2, 'Days later, | a man was *DEAD.*', { at: [TL.DAYS, TL.DAYS + .35, TL.DEAD - .75, TL.DEAD - .45, TL.DEAD - .28, TL.DEAD], y: 1412, size: 72 });
VO.caps.filter(k => k.id !== 'hook' && k.id !== 'ask').forEach(k => say(k.a, k.b, k.text, { y: CAPY, at: k.at, size: 60 }));
plates(window.PLATE_DIR || 'out/lothal_plates', TL.END - .46);
// ---------- the real pictures ----------
const IMG = {};
const loadImg = (k, src) => { const im = new Image(); (window.LOADS = window.LOADS || []).push(new Promise(r => { im.onload = r; im.onerror = () => { console.warn('no image ' + src); r(); }; })); im.src = src; IMG[k] = im; };
loadImg('near', 'assets/lothal/sat_13.jpg'); loadImg('sea', 'assets/lothal/sat_sea.jpg'); ['dock', 'warehouse', 'mound', 'dw_ghat', 'dw_tower'].forEach(n => loadImg(n, `assets/lothal/${n}.jpg`));
// a photograph filling the frame: (fx, fy) = the point of the picture (0..1) at the middle of the screen, z = 1 just covers
function photo(c, k, fx, fy, z) {
  const im = IMG[k]; if (!im || !im.naturalWidth) return; const s = Math.max(W / im.naturalWidth, H / im.naturalHeight) * z, w = im.naturalWidth * s, h = im.naturalHeight * s;
  c.save(); c.imageSmoothingQuality = 'high'; c.drawImage(im, clamp(W / 2 - fx * w, W - w, 0), clamp(H / 2 - fy * h, H - h, 0), w, h); c.restore();
}
const between = (t, a, b, p, q) => { const u = clamp((t - a) / (b - a)), e = u * u * (3 - 2 * u) * .55 + u * .45; return p.map((v, i) => v + (q[i] - v) * e); };
function credit(c, txt, t, a, b, y = 1532) { const k = fadeWin(t, a, b, .2); if (k > 0) text(c, txt, 500, y, '500 25px Poppins', '#FFFFFF', { alpha: k * .82, glow: ['rgba(0,0,0,.95)', 10], maxW: 860 }); }
// ---------- satellite: Lothal sits at (LX, LY) on screen; Z = the zoom level shown ----------
const kmPx = Z => 1000 / (156543.03 * Math.cos(22.5214 * Math.PI / 180) / Math.pow(2, Z));      // px per km on screen
let NEARC = null;      // the close picture, graded like the wide one, with soft edges
function nearSoft() {
  if (NEARC) return NEARC; const n = 1536, k = document.createElement('canvas'); k.width = k.height = n; const x = k.getContext('2d'); x.filter = 'saturate(1.35) contrast(1.3)'; x.drawImage(IMG.near, 0, 0, n, n); x.filter = 'none'; x.globalCompositeOperation = 'destination-in';
  [[0, 0, n, 0], [0, 0, 0, n]].forEach(p => { const g = x.createLinearGradient(...p); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.22, '#000'); g.addColorStop(.78, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n); }); return NEARC = k;
}
function satellite(c, Z, LX, LY) {
  const s = Math.pow(2, Z - 11), q = 1536 * Math.pow(2, Z - 13), a = seg(Z, 11.9, 12.5); c.fillStyle = '#1a1712'; c.fillRect(0, 0, W, H); c.save(); c.imageSmoothingQuality = 'high';
  c.drawImage(IMG.sea, LX - 800 * s, LY - 1300 * s, 1600 * s, 3060 * s); if (a > 0) { c.globalAlpha = a; c.drawImage(nearSoft(), LX - q / 2, LY - q / 2, q, q); }
  c.restore(); c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(150,160,172,.42)'; c.fillRect(0, 0, W, H); c.restore();
}
function lamp(c, x, y, t, k = 1) { glow(c, x, y, 120 * (1 + .08 * Math.sin(t * 7)), '#FF9A3C', .55 * k); glow(c, x, y, 40, '#FFF3D0', .95 * k); c.save(); c.globalAlpha = k; c.fillStyle = '#FFF6DE'; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); c.restore(); }
// a line that draws itself from p to q, dashes running
function dash(c, p, q, k, t, col = AQUA) { if (k <= 0) return; c.save(); c.strokeStyle = col; c.lineWidth = 7; c.setLineDash([22, 14]); c.lineDashOffset = -t * 36; c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 12; c.beginPath(); c.moveTo(...p); c.lineTo(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k); c.stroke(); c.restore(); }
// 4: from her stones up into the sky; the head of the Gulf lies 30 km to the south-east
const FAR = { at: t => { const u = clamp((t - TL.S4) / 1.0), e = 1 - Math.pow(1 - u, 3); return [13.6 + (10.86 - 13.6) * e - .10 * clamp((t - TL.S4 - 1) / 2.7), 420, 690]; }, dir: [Math.sin(2.42), -Math.cos(2.42)] };
function farShot(c, t) {
  const [Z, LX, LY] = FAR.at(t); satellite(c, Z, LX, LY); const r = 31 * kmPx(Z), q = [LX + FAR.dir[0] * r, LY + FAR.dir[1] * r], k = seg(t, TL.THIRTY - .55, TL.THIRTY + .35);
  dash(c, [LX, LY], q, k, t); lamp(c, LX, LY, t); text(c, 'HER STONES', LX, LY - 92, '700 46px Cinzel', GOLD, { pop: t - TL.S4 - .55, glow: ['rgba(8,6,4,.98)', 20] });
  if (k > .5) { const n = Math.round(30 * seg(t, TL.THIRTY - .45, TL.THIRTY + .3)), m = [(LX + q[0]) / 2 + 200, (LY + q[1]) / 2 - 50]; text(c, n + ' KM', m[0], m[1], '700 92px Cinzel', '#FFFFFF', { glow: ['rgba(0,10,18,.98)', 26], maxW: 420 }); }
  text(c, 'THE SEA', Math.min(q[0], 800), q[1] + 78, '700 64px Cinzel', AQUA, { pop: t - TL.THIRTY - .25, glow: ['rgba(0,10,18,.98)', 24] }); text(c, 'Gulf of Khambhat', Math.min(q[0], 800), q[1] + 132, 'italic 40px Marcellus', CREAM, { alpha: seg(t, TL.THIRTY + .35, TL.THIRTY + .6), glow: ['rgba(0,10,18,.98)', 14] });
}
// 9: the old course of the Sabarmati, sketched (the study's finding, not its survey line), and where the river runs now (20 km to the east)
const OLD = [[17, -44], [12.5, -31], [7.4, -20], [3.4, -10], [1.5, -2.5], [3.2, 6], [8.2, 15], [15, 23], [19, 29]];      // km from Lothal, east and south
function riverShot(c, t) {
  const Z = 10.66 + .16 * clamp((t - TL.S9B) / (TL.S10 - TL.S9B)), LX = 470, LY = 930, u = kmPx(Z), P = OLD.map(([x, y]) => [LX + x * u, LY + y * u]); satellite(c, Z, LX, LY);
  const k = seg(t, TL.RIVER - .75, TL.RIGHT + .35); if (k > 0) {
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; const path = () => { c.beginPath(); c.moveTo(...P[0]); for (let i = 1; i < P.length - 1; i++) c.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); c.lineTo(...P[P.length - 1]); }, len = 1500;
    c.setLineDash([len * k, len * 2]); c.shadowColor = 'rgba(60,200,255,.95)'; c.shadowBlur = 34; c.strokeStyle = 'rgba(70,190,235,.55)'; c.lineWidth = 30; path(); c.stroke(); c.strokeStyle = '#BFF6FF'; c.lineWidth = 9; path(); c.stroke(); c.restore();
  }
  lamp(c, LX, LY, t); text(c, 'LOTHAL', LX - 170, LY + 6, '700 64px Cinzel', GOLD, { pop: t - TL.S9B - .15, glow: ['rgba(8,6,4,.98)', 24], maxW: 300 });
  text(c, 'AN OLD COURSE', LX - 190, LY - 330, '700 46px Cinzel', AQUA, { pop: t - TL.RIVER + .2, glow: ['rgba(0,10,18,.98)', 20], maxW: 420 }); text(c, 'of the Sabarmati', LX - 190, LY - 278, 'italic 40px Marcellus', CREAM, { alpha: seg(t, TL.RIVER, TL.RIVER + .3), glow: ['rgba(0,10,18,.98)', 14] });
}
// two ideas about one basin
function sizeBar(c, t) {
  const k = fadeWin(t, TL.DOCK - .15, TL.LOTHAL - .45, .22); if (k <= 0) return; const n = Math.round(218 * seg(t, TL.DOCK - .05, TL.LONGER + .25));
  text(c, n + ' METRES', 520, 545, '700 110px Cinzel', '#FFFFFF', { alpha: k, glow: ['rgba(30,14,4,.95)', 32], maxW: 860 }); text(c, '2 football fields = 210 m', 520, 640, 'italic 46px Marcellus', GOLD, { alpha: k * seg(t, TL.LONGER, TL.LONGER + .3), glow: ['rgba(30,14,4,.98)', 18] });
}
SHOTS.push({ a: 0, b: TL.END + 1, draw(c, u, t) {
  // ---------- the picture ----------
  if (inShot(t, TL.S4, TL.S5)) farShot(c, t);
  else if (inShot(t, TL.S9, TL.S9B)) photo(c, 'dock', ...between(t, TL.S9, TL.S9B, [.60, .5, 1.0], [.44, .5, 1.06]));
  else if (inShot(t, TL.S9B, TL.S10)) riverShot(c, t);
  else if (inShot(t, TL.S10, TL.S10B)) photo(c, 'mound', ...between(t, TL.S10, TL.S10B, [.40, .5, 1.0], [.48, .5, 1.08]));
  else if (inShot(t, TL.S10B, TL.KRISH + .25)) photo(c, 'dw_ghat', ...between(t, TL.S10B, TL.KRISH + .25, [.50, .40, 1.0], [.56, .34, 1.22]));
  else if (inShot(t, TL.KRISH + .25, TL.S10C)) photo(c, 'dw_tower', ...between(t, TL.KRISH + .25, TL.S10C, [.47, .62, 1.12], [.47, .34, 1.12]));
  else drawPlate(c);
  // ---------- the words ----------
  if (t < TL.S2) band(c, 1190, 1560, .60); else if (inShot(t, TL.S10B, TL.S10C)) band(c, 1090, 1580, .84); else if (t < TL.S12) band(c, 1270, 1575, inShot(t, TL.S9, TL.S10C) || inShot(t, TL.S4, TL.S5) ? .72 : .54);
  // 1, 2 the source, from the first frame
  srcTag(c, '1956 · LOTHAL, GUJARAT', t + (t < 1 ? 1 : 0), 0, TL.S2, 458); srcTag(c, 'S. R. RAO, ASI REPORT, PAGE 21', t, TL.S2 + .1, TL.S3, 458);
  if (inShot(t, TL.S2, TL.S3)) band(c, 380, 560, .30);
  srcTag(c, 'VILLAGE TRADITION', t, TL.S3 + .3, TL.S4, 458);
  credit(c, 'Satellite: Sentinel-2 cloudless 2016 by EOX, CC BY 4.0, sea tinted', t, TL.S4 + .1, TL.S5);
  srcTag(c, 'RE-INSTALLED WITH A CEREMONY, 1956', t, TL.S5 + .15, TL.DUG - .1, 458); credit(c, '3D reconstruction', t, TL.S5 + .1, TL.PRESSED - .1);
  // 6 the count
  if (inShot(t, TL.S6, TL.PRESSED - .15)) { band(c, 400, 860, .36); const k = fadeWin(t, TL.S6, TL.PRESSED - .15, .2), n = Math.max(1, Math.round(50 * Math.pow(seg(t, TL.FIFTY - .30, TL.HOURS - .05), 1.7))); text(c, String(n), 520, 560, '700 190px Cinzel', GOLD, { alpha: k, glow: ['rgba(20,8,2,.95)', 36] }); text(c, 'IN A PATCH 3 FEET WIDE', 520, 700, '700 46px Cinzel', CREAM, { alpha: k * seg(t, TL.FIFTY + .3, TL.FIFTY + .6), glow: ['rgba(20,8,2,.98)', 18] }); }
  srcTag(c, 'S. R. RAO, ASI REPORT, PAGE 22', t, TL.FIFTY + .5, TL.PRESSED - .15, 800); srcTag(c, 'PRESSED FROM A REAL LOTHAL SEAL', t, TL.PRESSED - .10, TL.S7, 458); credit(c, 'Seal: Archaeological Survey of India photograph, 1958', t, TL.PRESSED - .1, TL.S7);
  // 7, 8
  srcTag(c, 'THE WAREHOUSE UNDER HER', t, TL.S7 + .2, TL.S7B, 458); if (inShot(t, TL.DOCK - .3, TL.LOTHAL - .4)) band(c, 420, 720, .36 * fadeWin(t, TL.DOCK - .3, TL.LOTHAL - .4, .25)); sizeBar(c, t);
  if (inShot(t, TL.LOTHAL - .2, TL.S9)) { const k = fadeWin(t, TL.LOTHAL - .12, TL.S9, .3); text(c, 'LOTHAL', 520, 560, '700 190px Cinzel', '#FFFFFF', { pop: t - TL.LOTHAL + .06, alpha: k, glow: ['rgba(60,24,6,.85)', 44], spacing: 6, maxW: 900 }); text(c, 'about 2350 BCE', 520, 690, 'italic 62px Marcellus', '#FFFFFF', { alpha: k * seg(t, TL.YEARS - .7, TL.YEARS - .3), glow: ['rgba(60,24,6,.95)', 24] }); }
  credit(c, '3D reconstruction from the plan in Rao\'s report', t, TL.S7 + .1, TL.S9);
  // 9
  srcTag(c, 'THE BASIN TODAY', t, TL.S9 + .1, TL.S9B, 458); credit(c, 'Photo: Rupesh Sarkar, CC BY-SA 4.0', t, TL.S9, TL.S9B);
  srcTag(c, 'IIT GANDHINAGAR STUDY, 2024', t, TL.S9B + .15, TL.S10, 458); credit(c, 'River: a sketch · Satellite: EOX Sentinel-2 cloudless 2016, CC BY 4.0, tinted', t, TL.S9B + .1, TL.S10);
  // 10
  if (inShot(t, TL.S10, TL.S10B)) { band(c, 420, 800, .55); } text(c, 'S. R. RAO', 520, 570, '700 110px Cinzel', '#FFFFFF', { pop: t - TL.S10 - .1, alpha: fadeWin(t, TL.S10, TL.S10B, .15), glow: ['rgba(0,0,0,.95)', 30] }); text(c, 'archaeologist, 1922–2013', 520, 676, 'italic 46px Marcellus', CREAM, { alpha: fadeWin(t, TL.S10 + .15, TL.S10B, .15), glow: ['rgba(0,0,0,.98)', 16] });
  srcTag(c, 'DWARKA · HE DUG HERE, 1979–80', t, TL.S10B + .1, TL.S10C, 458); credit(c, 'Photo: Emmanuel Dyan, CC BY 2.0', t, TL.S10, TL.S10B); credit(c, 'Photo: Njoy deep, CC BY-SA 4.0', t, TL.S10B, TL.KRISH + .25); credit(c, 'Photo: Sivaprasadsujatha, CC BY-SA 4.0', t, TL.KRISH + .25, TL.S10C);
  srcTag(c, 'OFF DWARKA · THE SEARCH BEGINS', t, TL.S10C + .1, TL.S11, 458); credit(c, '3D reconstruction', t, TL.S10C + .1, TL.S11);
  // 11
  if (inShot(t, TL.SHE - .1, TL.S12)) { band(c, 560, 760, .34); } text(c, 'How old is her worship? Nobody knows.', 520, 660, 'italic 46px Marcellus', CREAM, { alpha: fadeWin(t, TL.SHE + .1, TL.S12, .25), glow: ['rgba(0,0,0,.98)', 18], maxW: 860 });
  // 12 the ask
  if (t >= TL.S12) { band(c, 390, 830, .52); band(c, 1230, 1570, .56);
    text(c, 'WHICH GODDESS', 520, 500, '700 82px Cinzel', CREAM, { pop: t - TL.ASK + .05, maxW: 880, glow: ['rgba(20,8,2,.95)', 30] }); text(c, 'GUARDS YOUR', 520, 610, '700 82px Cinzel', GOLD, { pop: t - TL.YOUR + .35, maxW: 880, glow: ['rgba(20,8,2,.95)', 30] }); text(c, 'VILLAGE?', 520, 720, '700 82px Cinzel', GOLD, { pop: t - TL.YOUR + .10, maxW: 880, glow: ['rgba(20,8,2,.95)', 30] });
    const k = popK(t - TL.NAME + .55) * (1 + .03 * Math.max(0, Math.sin((t - TL.NAME) * 5))); if (k > .01) { c.save(); c.translate(520, 1330); c.scale(k, k); c.fillStyle = GOLD; c.shadowColor = 'rgba(244,196,106,.75)'; c.shadowBlur = 30; c.beginPath(); c.roundRect(-330, -62, 660, 124, 62); c.fill(); c.restore(); }
    text(c, 'WRITE HER NAME', 520, 1334, '700 58px Poppins', '#2A1206', { pop: t - TL.NAME + .55, maxW: 580 }); text(c, 'Follow @therishikatha for more', 520, 1458, '500 36px Poppins', '#FFFFFF', { alpha: seg(t, TL.ASK_E + .3, TL.ASK_E + .6), glow: ['rgba(0,0,0,.95)', 14], maxW: 860 }); }
} });
