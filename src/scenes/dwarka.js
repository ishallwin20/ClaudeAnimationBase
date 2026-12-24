// dwarka.js: "The sea swallowed KRISHNA's entire city. Except ONE house." (ad 163). The 3D is rendered in Blender (blender/dwarka.py →
// out/dwarka_plates/p<frame>.jpg); this page lays each plate down, and draws the satellite zoom, the real photographs and the 2D layer: captions, sources,
// labels, the ask, the ₹999 card. Facts and credits: STORYBOARD.md.
LOOK.bloom = .06; LOOK.vignette = .38; LOOK.grain = .035;
const CAPY = 1415, SKY_Y = 640, GOLD = '#F4C46A', CREAM = '#FFF3DC', DEVA = '"Tiro Devanagari Sanskrit"', AQUA = '#9FEFF5';
const inShot = (t, a, b) => t >= a - 1e-6 && t < b - 1e-6;
// ---------- captions ----------  the ones over the sky sit high: his figure, the crowd and the house need the lower half
const HIGH = { land: SKY_Y, out: SKY_Y };
CAP.dim = .58;
say(-1, TL.S2, 'The sea swallowed | *KRISHNA\'S* entire city.', { at: Array(6).fill(-1), y: 1280, size: 60 });
say(TL.EXCEPT - .10, TL.S2, 'Except *ONE* house.', { at: [TL.EXCEPT, TL.ONE, TL.ONE + .3], y: 1432, size: 74 });
// the same words, broken where they fit
const BREAK = { 'And the *Vishnu Purana* says | the sea *STILL* can\'t enter it.': 'And the *Vishnu Purana* | says the sea *STILL* | can\'t enter it.', 'But they were all looking | for what the sea *TOOK.*': 'But they were all | looking for what | the sea *TOOK.*',
  'Twice a day, the tide | climbs towards the steps.': 'Twice a day, | the tide climbs | towards the steps.', 'And more than *120* | stone *ANCHORS.*': 'And more than *120* | stone *ANCHORS.*' };
VO.caps.filter(k => k.id !== 'hook' && k.id !== 'ask').forEach(k => say(k.a, k.b, BREAK[k.text] || k.text, { y: HIGH[k.id] ?? CAPY, at: k.at, size: 56 }));
plates(window.PLATE_DIR || 'out/dwarka_plates', TL.CARD);
// ---------- the real pictures ----------
const IMG = {};
const loadImg = (k, src) => { const im = new Image(); (window.LOADS = window.LOADS || []).push(new Promise(r => { im.onload = r; im.onerror = () => { console.warn('no image ' + src); r(); }; })); im.src = src; IMG[k] = im; };
[5, 7, 9, 11, 13, 14].forEach(z => loadImg('z' + z, `assets/dwarka/sat_${z}.jpg`)); ['ghat', 'tower', 'flag', 'blue'].forEach(n => loadImg(n, `assets/dwarka/${n}.jpg`));
// a photograph filling the frame: (fx, fy) = the point of the picture (0..1) at the middle of the screen, z = 1 just covers
function photo(c, k, fx, fy, z) {
  const im = IMG[k]; if (!im || !im.naturalWidth) return; const s = Math.max(W / im.naturalWidth, H / im.naturalHeight) * z, w = im.naturalWidth * s, h = im.naturalHeight * s;
  c.save(); c.imageSmoothingQuality = 'high'; c.drawImage(im, clamp(W / 2 - fx * w, W - w, 0), clamp(H / 2 - fy * h, H - h, 0), w, h); c.restore();
}
const between = (t, a, b, p, q) => { const u = clamp((t - a) / (b - a)), e = u * u * (3 - 2 * u) * .55 + u * .45; return p.map((v, i) => v + (q[i] - v) * e); };
function credit(c, txt, t, a, b, y = 1532) { const k = fadeWin(t, a, b, .2); if (k > 0) text(c, txt, 500, y, '500 25px Poppins', '#FFFFFF', { alpha: k * .82, glow: ['rgba(0,0,0,.95)', 10], maxW: 860 }); }
// the satellite pictures, one inside the next; the temple is at the middle of each, (540, CY) on screen
const CY = 900, satZ = t => { const u = clamp((t - TL.S8) / 2.0), e = 1 - Math.pow(1 - u, 2.6); return 5.5 + (14.72 - 5.5) * e + .28 * clamp((t - TL.S8 - 1.6) / (TL.S9 - TL.S8 - 1.6)); };
function satellite(c, t) {
  const Z = satZ(t), L = [5, 7, 9, 11, 13, 14]; c.fillStyle = '#0B1B33'; c.fillRect(0, 0, W, H); c.save(); c.imageSmoothingQuality = 'high';
  L.forEach((l, i) => { const a = i ? seg(Z, l + .42, l + .80) : 1, nx = L[i + 1]; if (a <= 0 || (nx && Z > nx + .80)) return; const s = 1536 * Math.pow(2, Z - l); c.globalAlpha = a; c.drawImage(IMG['z' + l], 540 - s / 2, CY - s / 2, s, s); });
  c.restore(); c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(150,178,190,.55)'; c.fillRect(0, 0, W, H); c.restore();
  const e = .9 * (1 - seg(t, TL.S8 + 1.1, TL.S8 + 2.1)); if (e > 0) { const g = c.createRadialGradient(540, CY, 240, 540, CY, 900); g.addColorStop(0, 'rgba(9,24,42,0)'); g.addColorStop(1, `rgba(9,24,42,${e})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }      // the mosaic's seams, while it rushes by
}
const at15 = (x, y, t) => { const s = Math.pow(2, satZ(t) - 14); return [540 + x * s, CY + y * s]; };      // px offsets from the temple on sat_14
// ---------- small pieces ----------
function deva(c, txt, y, t, a, b, size, sub) {
  const k = fadeWin(t, a, b, .22); if (k <= 0) return;
  text(c, txt, 520, y, `${size}px ${DEVA}`, '#FFE9BC', { alpha: k, glow: ['rgba(4,10,18,.98)', 24], maxW: 880 });
  if (sub) text(c, sub, 520, y + size * .98, 'italic 40px Marcellus', CREAM, { alpha: k, glow: ['rgba(0,0,0,.98)', 16], maxW: 860 });
}
// the two answers, one row each, both on screen until the end of the shot: the word, who said it, what they saw
function answer(c, word, who, what, y, col, t, at, on, off) {
  const k = fadeWin(t, at, off, .22); if (k <= 0) return;
  text(c, word, 220, y, '700 110px Cinzel', col, { pop: t - on, alpha: k, glow: ['rgba(0,20,26,.95)', 30], spacing: 2, maxW: 250 });
  c.save(); c.globalAlpha = k; c.textAlign = 'left'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,20,26,.98)'; c.shadowBlur = 18;
  c.font = '700 37px Poppins'; c.fillStyle = '#FFFFFF'; c.fillText(who[0], 372, y - 30 - (who[1] ? 24 : 0)); if (who[1]) c.fillText(who[1], 372, y - 8);
  c.globalAlpha = k * seg(t, on + .1, on + .35); c.font = 'italic 43px Marcellus'; c.fillStyle = CREAM; c.fillText(what, 372, y + 26 + (who[1] ? 18 : 0)); c.restore();
}
function pill(c, name, x, y, w, t, at, on, off) {
  const k = seg(t, at, at + .18); if (k <= 0) return; const lit = seg(t, on - .06, on + .08) * (1 - seg(t, off, off + .2)), z = popK(t - at) * (1 + .10 * lit * Math.exp(-Math.max(0, t - on) * 5));
  c.save(); c.translate(x, y); c.scale(z, z); c.globalAlpha = k; c.fillStyle = lit > .5 ? GOLD : 'rgba(6,18,26,.84)'; c.strokeStyle = GOLD; c.lineWidth = 5; c.shadowColor = lit > .5 ? 'rgba(244,196,106,.8)' : 'rgba(0,0,0,.6)'; c.shadowBlur = 30; c.beginPath(); c.roundRect(-w / 2, -62, w, 124, 62); c.fill(); c.stroke(); c.restore();
  text(c, name, x, y + 4, '700 58px Poppins', lit > .5 ? '#2A1206' : '#FFFFFF', { alpha: k, maxW: w - 60 });
}
SHOTS.push({ a: 0, b: TL.CARD + .4, draw(c, u, t) {
  // ---------- the picture ----------
  if (inShot(t, TL.S8, TL.S9)) satellite(c, t);
  else if (inShot(t, TL.S9, TL.S9B)) photo(c, 'ghat', ...between(t, TL.S9, TL.S9B, [.50, .40, 1.0], [.56, .34, 1.22]));
  else if (inShot(t, TL.S9B, TL.S9C)) photo(c, 'tower', ...between(t, TL.S9B, TL.S9C, [.47, .66, 1.12], [.47, .28, 1.12]));
  else if (inShot(t, TL.S9C, TL.S10)) photo(c, 'flag', ...between(t, TL.S9C, TL.S10, [.20, .5, 1.16], [.21, .40, 1.0]));
  else if (inShot(t, TL.S10, TL.TWICE - .08)) photo(c, 'blue', ...between(t, TL.S10, TL.TWICE, [.30, .5, 1.0], [.50, .5, 1.0]));
  else if (inShot(t, TL.TWICE - .08, TL.S10B)) photo(c, 'ghat', ...between(t, TL.TWICE, TL.S10B, [.40, .74, 1.55], [.40, .60, 1.55]));
  else drawPlate(c);
  // ---------- the words ----------
  const hi = inShot(t, TL.S3, TL.S4) || inShot(t, TL.S5, TL.S6);
  if (t < TL.S2) band(c, 1140, 1560, .58);
  else if (hi) band(c, 440, 840, inShot(t, TL.S3, TL.S4) ? .52 : .50);
  else if (t < TL.S11) band(c, 1270, 1575, inShot(t, TL.S9, TL.S10B) ? .72 : .52);
  // 2 the verse
  if (inShot(t, TL.S2, TL.S3)) band(c, 340, 760, .34);
  srcTag(c, 'VISHNU PURANA 5.38.9–10', t, TL.S2 + .15, TL.S3, 458);
  deva(c, 'यदुदेवगृहं त्वेकं नाप्लावयत सागरः', 560, t, TL.S2 + .35, TL.TODAY - .10, 58, 'Krishna\'s house alone, the sea did not flood');
  deva(c, 'अद्यापि', 560, t, TL.TODAY - .05, TL.S3, 104, 'adyāpi: even today');
  // 3, 4, 5
  srcTag(c, 'HARIVAMSA · VISHNU PURANA 5.23', t, TL.S3 + .3, TL.S4, 458);
  srcTag(c, 'BHAGAVATA PURANA 11.31', t, TL.S4 + .4, TL.S5, 458);
  srcTag(c, 'MAHABHARATA · MAUSALA PARVA', t, TL.S5 + .3, TL.S6, 458);
  // 6 the dive
  srcTag(c, 'OFF DWARKA · 3 TO 16 M DEEP', t, TL.S6 + .3, TL.S7, 458); credit(c, '3D reconstruction from the published measurements', t, TL.S6 + .3, TL.S7);
  if (inShot(t, TL.S6B, TL.S7)) { const k = seg(t, TL.S6B + .25, TL.N120 + .55), n = Math.max(1, Math.round(120 * (1 - Math.pow(1 - k, 2)))); band(c, 480, 800, .26); text(c, n + (k >= 1 ? '+' : ''), 520, 600, '700 150px Cinzel', GOLD, { glow: ['rgba(0,20,26,.95)', 34] }); text(c, 'STONE ANCHORS', 520, 706, '700 46px Cinzel', CREAM, { spacing: 6, glow: ['rgba(0,20,26,.95)', 18] }); }
  // 7 two answers
  if (inShot(t, TL.ONEA - .3, TL.S8)) band(c, 350, t < TL.PIVOT ? 690 : lerp(690, 860, seg(t, TL.PIVOT, TL.PIVOT + .3)), .50);
  answer(c, 'YES', ['S. R. Rao, archaeologist'], 'a city of about 1500 BCE', 500, GOLD, t, TL.ONEA, TL.YES - .10, TL.S8);
  answer(c, 'NO', ['Gaur, Sundaresh', '& Tripati, 2004'], 'an old jetty, maybe medieval', 680, AQUA, t, TL.PIVOT + .10, TL.NO - .04, TL.S8);
  // 8 the satellite: where they looked, and where the house is
  if (inShot(t, TL.S8, TL.S9)) {
    const k = seg(t, TL.TOOK - .55, TL.TOOK - .15), [x, y] = at15(-95, 36, t), dim = 1 - .55 * seg(t, TL.COULDNT - .2, TL.COULDNT + .2);
    if (k > 0) { const r = 92 * popK(t - TL.TOOK + .55); c.save(); c.globalAlpha = k * dim; c.strokeStyle = AQUA; c.lineWidth = 5; c.setLineDash([18, 12]); c.lineDashOffset = -t * 30; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 10; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); c.fillStyle = 'rgba(159,239,245,.14)'; c.fill(); c.fillStyle = AQUA; for (let i = 0; i < 16; i++) { const a = hash(i + 3) * 6.28, q = Math.sqrt(hash(i + 40)) * 76; if (t > TL.TOOK - .4 + i * .045) { c.beginPath(); c.arc(x + q * Math.cos(a), y + q * Math.sin(a), 5.5, 0, 6.29); c.fill(); } } c.restore();
      text(c, 'WHAT THE SEA TOOK', x - 20, y + 142, '700 40px Cinzel', AQUA, { alpha: k * dim, glow: ['rgba(0,10,18,.98)', 16] }); text(c, 'where they dived', x - 20, y + 188, 'italic 34px Marcellus', CREAM, { alpha: k * dim, glow: ['rgba(0,10,18,.98)', 14] }); }
    const g = seg(t, TL.COULDNT - .18, TL.COULDNT + .1);
    if (g > 0) { const p = 1 + .08 * Math.sin(t * 7); band(c, CY - 330, CY - 60, .55 * g); glow(c, 540, CY, 250 * p, '#FFC65A', .62 * g); glow(c, 540, CY, 64, '#FFF3D0', .95 * g); c.save(); c.globalAlpha = g * (1 - seg(t, TL.COULDNT, TL.COULDNT + .7)); c.strokeStyle = GOLD; c.lineWidth = 6; c.beginPath(); c.arc(540, CY, 60 + 300 * seg(t, TL.COULDNT - .1, TL.COULDNT + .7), 0, 6.29); c.stroke(); c.restore();
      text(c, 'WHAT IT COULDN\'T', 540, CY - 196, '700 64px Cinzel', GOLD, { pop: t - TL.COULDNT + .18, glow: ['rgba(8,6,4,.98)', 24] }); }
    credit(c, 'Satellite: Sentinel-2 cloudless 2016 by EOX, CC BY 4.0', t, TL.S8 + .1, TL.S9);
  }
  // 9, 10 the real temple, the real water
  if (inShot(t, TL.S9, TL.S9 + .5)) plateFlash(c, t, TL.S9, '255,232,190', .55, 5);
  srcTag(c, 'DWARKADHISH TEMPLE, GUJARAT', t, TL.S9 + .1, TL.S9B, 458); srcTag(c, 'TEMPLE TRADITION', t, TL.S9B + .15, TL.S10, 458);
  credit(c, 'Photo: Njoy deep, CC BY-SA 4.0', t, TL.S9, TL.S9B); credit(c, 'Photo: Sivaprasadsujatha, CC BY-SA 4.0', t, TL.S9B, TL.S9C); credit(c, 'Photo: Madhuranthakan Jagadeesan, CC BY-SA 4.0', t, TL.S9C, TL.S10);
  credit(c, 'Photo: Sivaprasadsujatha, CC BY-SA 4.0', t, TL.S10, TL.TWICE - .08); credit(c, 'Photo: Njoy deep, CC BY-SA 4.0', t, TL.TWICE - .08, TL.S10B);
  srcTag(c, 'TWO HIGH TIDES A DAY', t, TL.TWICE + .1, TL.S10B, 458);
  // 11 the ask
  if (t >= TL.S11) { band(c, 380, 790, .56); band(c, 1130, 1560, .52); const q = VO.caps.filter(k => k.id === 'ask');
    text(c, 'BEEN TO DWARKA?', 520, 540, '700 82px Cinzel', CREAM, { pop: t - q[0].at[0] + .05, maxW: 880, glow: ['rgba(8,14,26,.95)', 30] });
    text(c, 'Tell us in the comments', 520, 640, 'italic 48px Marcellus', GOLD, { alpha: seg(t, q[0].at[0] + .3, q[0].at[0] + .6), glow: ['rgba(8,14,26,.98)', 20] });
    pill(c, 'YES', 520, 1235, 360, t, TL.AYES - .30, TL.AYES - .04, TL.AJAI - .25); pill(c, 'JAI DWARKADHISH', 520, 1400, 720, t, TL.AYES + .9, TL.AJAI - .04, TL.CARD + 1);
    text(c, 'been there', 520, 1318, 'italic 34px Marcellus', CREAM, { alpha: seg(t, TL.AYES, TL.AYES + .3), glow: ['rgba(8,14,26,.98)', 14] }); text(c, 'still waiting', 520, 1483, 'italic 34px Marcellus', CREAM, { alpha: seg(t, TL.AYES + 1.0, TL.AYES + 1.3), glow: ['rgba(8,14,26,.98)', 14] }); }
} });
// ---------- the card: the New Year sale (all 9 books ₹999 till 31 Dec) ----------
function card999(c, u, t) {
  sky(c, [[0, '#04100E'], [900, '#0F2A27'], [1920, '#050E0C']]);
  glow(c, 470, 950, 760, '#2E5F5A', .55, 'screen');
  motes(c, { n: 60, seed: 61, box: [-50, 300, W + 50, 1900], r: 3, col: '#F4C46A', a: .6, vx: 6, vy: -26, t });
  const X = 470, pk = d => u - d;
  picture(c, PICS.logo, X, 470, 110, 110, { pop: pk(.15), r: 55 });
  text(c, 'NEW YEAR SALE', X, 585, '700 64px Cinzel', GOLD, { pop: pk(.3), glow: ['rgba(244,196,106,.5)', 26], spacing: 4 });
  for (let i = 0; i < 9; i++) {
    const cx = X + (i % 3 - 1) * 168, cy = 742 + Math.floor(i / 3) * 168;
    picture(c, PICS['book' + (i + 1)], cx, cy, 148, 148, { rot: (hash(i + 4) - .5) * .08 + Math.sin(t * 1.2 + i) * .006, pop: pk(.45 + i * .05), r: 8, shadow: 18 });
  }
  text(c, '9 BOOKS · ₹999 ONLY', X, 1212, '700 58px Poppins', '#FFFFFF', { pop: pk(1.0), maxW: 860 });
  text(c, 'Sale live till 31 Dec', X, 1272, '500 36px Poppins', '#FF9A6A', { pop: pk(1.15) });
  const k = popK(pk(1.35)) * (1 + .03 * Math.max(0, Math.sin(t * 5)));
  if (k > .01) { c.save(); c.translate(X, 1360); c.scale(k, k); c.fillStyle = '#F15A24'; c.shadowColor = 'rgba(241,90,36,.6)'; c.shadowBlur = 30; c.beginPath(); c.roundRect(-220, -44, 440, 88, 44); c.fill(); c.restore(); }
  text(c, 'rishikatha.com', X, 1363, '700 52px Poppins', '#FFFFFF', { pop: pk(1.35) });
  text(c, 'Link in bio', X, 1440, '500 36px Poppins', '#CFE3DF', { pop: pk(1.55) });
  text(c, 'Follow @therishikatha for more!', X, 1490, '500 36px Poppins', '#CFE3DF', { pop: pk(1.75), maxW: 860 });
}
SHOTS.push({ a: TL.CARD, b: TL.END + 1, xf: .35, draw(c, u, t) { card999(c, u, t); } });
