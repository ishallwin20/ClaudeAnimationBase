// namaste.js: "You've been greeting GOD like a FRIEND." (ad 161). The picture is rendered in Blender (blender/namaste.py →
// out/namaste_plates/p<frame>.jpg); this page lays each plate down and draws the 2D layer: captions, sources, the red ring, the gold
// line at the height of the hands, the verse, the ask, the ₹999 card. Facts (STORYBOARD.md): Natya Shastra 9.128–129, Valmiki
// Sundara 33, Gita 11.12–14, 11.35, 11.41–44.
LOOK.bloom = .06; LOOK.vignette = .40; LOOK.grain = .04;
const CAPY = 1420, TOPY = 478, GOLD = '#F4C46A', CREAM = '#FFF3DC', RED = '#FF4B36', DEVA = '"Tiro Devanagari Sanskrit"';
say(-1, TL.S2B, "You've been greeting | *GOD* like a *FRIEND.*", { at: Array(7).fill(-1), y: TOPY });
VO.caps.forEach(k => { if (k.id !== 'hook') say(k.a, k.b, k.text, { y: k.y ?? CAPY, at: k.at }); });
plates(window.PLATE_DIR || 'out/namaste_plates', TL.CARD);
const inShot = (t, a, b) => t >= a - 1e-6 && t < b - 1e-6;

// a red ring that draws itself round the hands
function ring(c, p, t, at, b, rx, ry, pulse) {
  const k = seg(t, at, at + .38), a = fadeWin(t, at - .01, b, .1); if (k <= 0 || a <= 0) return; const z = 1 + .10 * Math.exp(-Math.max(0, t - pulse) * 6) * (t > pulse);
  c.save(); c.globalAlpha = a; c.translate(p[0], p[1]); c.rotate(-.06); c.scale(z, z); c.strokeStyle = RED; c.lineCap = 'round'; c.lineWidth = 13; c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 18;
  c.beginPath(); c.ellipse(0, 0, rx, ry, 0, -2.2, -2.2 + Math.PI * 2.06 * (1 - Math.pow(1 - k, 2.4))); c.stroke(); c.restore();
}
// a gold line at the height of the hands, with the name of the place
function level(c, y, name, t, at, b, up = 78, x0 = 70, x1 = 930) {
  const k = seg(t, at, at + .35), a = fadeWin(t, at - .01, b, .1); if (k <= 0 || a <= 0) return; const e = 1 - Math.pow(1 - k, 3);
  c.save(); c.globalAlpha = a; c.strokeStyle = GOLD; c.lineWidth = 5; c.lineCap = 'round'; c.setLineDash([2, 15]); c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 10; c.beginPath(); c.moveTo(540 - (540 - x0) * e, y); c.lineTo(540 + (x1 - 540) * e, y); c.stroke(); c.restore();
  text(c, name, 540, y - up, '700 92px Cinzel', GOLD, { pop: t - at, alpha: a, spacing: 4, glow: ['rgba(8,6,14,.98)', 34] });
}
// one of the three answers: a pill at the height it names, joined to his hands
function pill(c, name, x, y, t, at, on, off) {
  const k = seg(t, at, at + .18); if (k <= 0) return; const lit = seg(t, on - .06, on + .08) * (1 - .55 * seg(t, off, off + .2)), z = popK(t - at) * (1 + .10 * lit * Math.exp(-Math.max(0, t - on) * 5));
  c.save(); c.globalAlpha = k * (.45 + .55 * lit); c.strokeStyle = GOLD; c.lineWidth = 4; c.setLineDash([2, 12]); c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 128, y); c.lineTo(x - 128 - 90 * k, y); c.stroke(); c.restore();
  c.save(); c.translate(x, y); c.scale(z, z); c.fillStyle = lit > .5 ? GOLD : 'rgba(10,8,18,.82)'; c.strokeStyle = GOLD; c.lineWidth = 4; c.shadowColor = lit > .5 ? 'rgba(244,196,106,.7)' : 'rgba(0,0,0,.6)'; c.shadowBlur = 26; c.beginPath(); c.roundRect(-124, -46, 248, 92, 46); c.fill(); c.stroke(); c.restore();
  text(c, name, x, y + 3, '700 52px Poppins', lit > .5 ? '#2A1206' : '#FFFFFF', { alpha: k });
}
function verse(c, txt, y, t, a, b, size, sub) {
  const k = fadeWin(t, a, b, .25); if (k <= 0) return;
  text(c, txt, 540, y, `${size}px ${DEVA}`, '#FFE9BC', { alpha: k, glow: ['rgba(8,6,20,.95)', 24], maxW: 900 });
  if (sub) text(c, sub, 540, y + size * .95, 'italic 40px Marcellus', CREAM, { alpha: k, glow: ['rgba(0,0,0,.95)', 16], maxW: 860 });
}

SHOTS.push({ a: 0, b: TL.CARD + .4, draw(c, u, t) {
  drawPlate(c);
  // 1 the hook, the match cut
  if (inShot(t, TL.S2, TL.S2B)) band(c, 330, 640, .62);
  // 2 look at your hands
  if (inShot(t, TL.S2B, TL.S3)) ring(c, trackAt('hands', t), t, TL.HANDS + .16, TL.S3, 200, 318, TL.CHEST);
  // 3 the sage's three places
  srcTag(c, 'NĀṬYA ŚĀSTRA 9.128–129', t, TL.BOOK - .2, TL.S4, 470);
  // 4, 5 friend, guru
  if (inShot(t, TL.S4, TL.S5)) level(c, trackAt('h4', t)[1], 'CHEST', t, TL.C - .06, TL.S5, 226);
  if (inShot(t, TL.S5, TL.S6)) level(c, trackAt('h5', t)[1], 'FACE', t, TL.FACE + .02, TL.S6);
  // 6 God
  if (inShot(t, TL.S6, TL.S6B)) glow(c, 540, 900, 900, '#FFB45A', .20 * seg(t, TL.QGOD, TL.S6B), 'screen');
  if (inShot(t, TL.S6B, TL.S7)) { plateFlash(c, t, TL.S6B, '255,214,140', .22, 4); band(c, 1290, 1570, .45); }
  // 7 Hanuman and Sita
  if (inShot(t, TL.S7, TL.S7C)) band(c, 360, 690, .62 * fadeWin(t, TL.S7 + .25, TL.S7C + .3));
  srcTag(c, 'VĀLMĪKI RĀMĀYAṆA, SUNDARA 33', t, TL.S7 + .25, TL.S7C, 436);
  verse(c, 'शिरस्यञ्जलिमाधाय', 528, t, TL.S7 + .55, TL.S7C, 70, 'his joined palms upon his head');
  if (inShot(t, TL.S7C, TL.S8)) { const p = trackAt('sita', t), k = seg(t, TL.DEVI - .3, TL.DEVI + .3); glow(c, p[0], p[1], 520, '#FFB04A', .12 * k, 'screen'); motes(c, { n: 46, seed: 33, box: [p[0] - 420, p[1] - 560, p[0] + 420, p[1] + 620], r: 3.4, col: '#FFDC92', a: .9 * k, vx: 4, vy: -30, t }); }
  // 8 two friends
  srcTag(c, 'BHAGAVAD GĪTĀ 11.41', t, TL.YEARS, TL.S9, 436);
  verse(c, 'हे सखे', 535, t, TL.SAKHA - .10, TL.S9, 108, '“hey, friend”');
  // 9 the form
  if (inShot(t, TL.S9, TL.S10)) { plateFlash(c, t, TL.WAS, '255,220,160', .13, 4); plateFlash(c, t, TL.S9B, '255,230,190', .30, 5); }
  srcTag(c, 'GĪTĀ 11.12–13', t, TL.S9 + .7, TL.S10, 1300);
  // 10 sorry
  srcTag(c, 'GĪTĀ 11.35', t, TL.S10 + .3, TL.S10B, 1300); srcTag(c, 'GĪTĀ 11.42–44', t, TL.S10B + .1, TL.S11, 1300);
  // 11 the ask
  if (t >= TL.S11) { band(c, 1180, 1580, .72); const x = 790; [['HEAD', 'head', TL.AH, 99], ['FACE', 'face', TL.AF, TL.AH - .12], ['CHEST', 'chest', TL.AC, TL.AF - .12]].forEach(([n, k, on, off], i) => pill(c, n, x, trackAt(k, t)[1], t, TL.S11 + .30 + (2 - i) * .16, on, off));
    text(c, 'COMMENT YOURS', 540, 1420, '700 76px Cinzel', GOLD, { pop: t - VO.caps[VO.caps.length - 1].b - .02, spacing: 4, glow: ['rgba(8,6,20,.95)', 30] }); }
  else if (inShot(t, TL.S10, TL.S10B)) band(c, 1200, 1650, .34);
  else if (t >= TL.S3) band(c, 1290, 1570, .42);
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
