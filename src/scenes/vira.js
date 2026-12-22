// vira.js: "SHIVA tore out ONE lock of his hair. And the GODS ran for their lives." (ad 160, Virabhadra). The picture is rendered in
// Blender (blender/vira.py → out/vira_plates/p<frame>.jpg); this page lays each plate down and draws the 2D layer: captions, the
// name, verse tags, flashes, the cuts to black, the card. Facts (STORYBOARD.md): Bhagavata Purana 4.4–4.7.
LOOK.bloom = .09; LOOK.vignette = .46; LOOK.grain = .045;
const CAPY = 1420, GOLD = '#F4C46A', CREAM = '#FFF3DC', RED = '#FF4B36', DEVA = '"Tiro Devanagari Sanskrit"';
say(-1, VO.caps[0].b, VO.caps[0].text, { at: Array(9).fill(-1), y: CAPY });
VO.caps.forEach((k, i) => { if (i) say(k.a, k.b, k.text, { y: k.y ?? CAPY, at: k.at }); });
plates(window.PLATE_DIR || 'out/vira_plates', TL.CARD + .4);
const cover = (c, col, k) => { if (k > .004) { c.save(); c.globalAlpha = Math.min(1, k); c.fillStyle = col; c.fillRect(0, 0, W, H); c.restore(); } };
const light = (c, col, k) => { if (k > .004) { c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = Math.min(1, k); c.fillStyle = col; c.fillRect(0, 0, W, H); c.restore(); } };
SHOTS.push({ a: 0, b: TL.CARD + .4, draw(c, u, t) {
  drawPlate(c); band(c, 1290, 1570, .5);
  if (t < TL.S2) { glow(c, 540, 470, 620, '#FF7A2A', .10, 'screen'); motes(c, { n: 34, seed: 11, box: [-20, 200, W + 20, 1900], r: 3, col: '#FFA24A', a: .7, vx: 26, vy: -60, t }); }
  // Sati: the light takes her
  if (t > TL.S4 - .5 && t < TL.S4 + .5) light(c, '#FFD9A0', t < TL.S4 ? .85 * seg(t, TL.S4 - .42, TL.S4) ** 2 : .85 * Math.exp(-(t - TL.S4) * 9));
  // the lock tears; the lock lands; it stands
  plateFlash(c, t, TL.TORE + .02, '225,236,255', .55, 9);
  { const hit = TL.THREW + .42; plateFlash(c, t, hit, '255,214,150', .8, 7); cover(c, '#020304', seg(t, hit + .30, TL.S5b - .10) * (t < TL.S5b ? 1 : 0)); plateFlash(c, t, TL.S5b, '255,150,60', .30, 4); }
  // his name, in the dark under his eyes
  if (t > TL.VIRA - .1 && t < TL.S6b) { const k = fadeWin(t, TL.VIRA + .12, TL.S6b + .3, .14); text(c, 'वीरभद्र', 540, 1250, `150px ${DEVA}`, '#FFE2A8', { alpha: k, glow: ['rgba(255,110,30,.75)', 44] }); }
  if (t >= TL.S6b && t < TL.S7) { plateFlash(c, t, TL.THOU, '214,226,255', .42, 6); const k = fadeWin(t, TL.THOU - .02, TL.S7 + .2, .12); text(c, 'सहस्रबाहुः', 540, 1200, `92px ${DEVA}`, '#FFE9BC', { alpha: k, pop: t - TL.THOU + .06, glow: ['rgba(6,4,8,.98)', 30] }); text(c, 'thousand-armed · Bhāgavata 4.5.3', 540, 1292, 'italic 46px Marcellus', CREAM, { alpha: k, glow: ['rgba(0,0,0,.95)', 14] }); }
  if (t >= TL.S7b && t < TL.S8) { glow(c, 545, 700, 260, '#FF9A3C', .35 * seg(t, TL.END1 - .1, TL.END1 + .4), 'screen'); }
  srcTag(c, 'BHĀGAVATA PURĀṆA 4.5', t, TL.S8 + .2, TL.BLACK - .05, 470);
  // the attack
  plateFlash(c, t, TL.BLACK, '190,204,255', .30, 7);
  cover(c, '#050101', t >= TL.S9b - .10 && t < TL.S9b ? 1 : 0); plateFlash(c, t, TL.S9b, '255,60,30', .34, 6);
  cover(c, '#050101', t >= TL.EYES + .20 && t < TL.S11 ? 1 : 0);
  // the head: one line of light, then nothing. The voice finishes over black
  { const a = TL.ANIM + .10, k = seg(t, a, a + .10); if (t >= a && t < a + .16) { c.save(); c.globalCompositeOperation = 'screen'; c.strokeStyle = '#FFF2DC'; c.shadowColor = '#FF5A2A'; c.shadowBlur = 40; c.lineWidth = 12 * (1 - .6 * k); c.beginPath(); c.moveTo(1140, 560); c.lineTo(1140 - 1240 * k, 560 + 620 * k); c.stroke(); c.restore(); } cover(c, '#000000', t >= a + .16 && t < TL.S12b ? 1 : 0); }
  plateFlash(c, t, TL.FIRE - .05, '255,150,60', .55, 5);
  // dawn comes up out of black
  if (t > TL.S13 - .3 && t < TL.S13 + 1) cover(c, '#020101', t < TL.S13 ? seg(t, TL.S13 - .28, TL.S13 - .06) : 1 - seg(t, TL.S13, TL.S13 + .55));
  if (t >= TL.S13 && t < TL.S15) glow(c, 300, 620, 760, '#FFB45A', .20, 'screen');
  srcTag(c, 'BHĀGAVATA PURĀṆA 4.7', t, TL.S14 + .1, TL.S15 - .1, 470);
  if (t >= TL.S15 && t < TL.S15b) light(c, '#FFD48A', .16 * fadeWin(t, TL.LIFE - .5, TL.S15b, .4));
  if (t >= TL.S15c && t < TL.S16) glow(c, 700, 620, 760, '#FFB45A', .18, 'screen');
  if (t >= TL.S16) glow(c, 300, 620, 760, '#FFB45A', .16, 'screen');
} });
// ---------- the card: follow first, then the New Year sale (all 9 books ₹999 till 31 Dec) ----------
function cardFollow(c, u, t) {
  sky(c, [[0, '#04100E'], [900, '#0F2A27'], [1920, '#050E0C']]); glow(c, 470, 800, 760, '#2E5F5A', .55, 'screen');
  motes(c, { n: 60, seed: 61, box: [-50, 300, W + 50, 1900], r: 3, col: '#F4C46A', a: .6, vx: 6, vy: -26, t });
  const X = 470, pk = d => u - d;
  picture(c, PICS.logo, X, 500, 150, 150, { pop: pk(.1), r: 75 });
  text(c, 'FOLLOW FOR MORE', X, 650, '700 76px Cinzel', GOLD, { pop: pk(.2), glow: ['rgba(244,196,106,.5)', 26], spacing: 2, maxW: 860 });
  text(c, '@therishikatha', X, 735, '700 58px Poppins', '#FFFFFF', { pop: pk(.35) });
  for (let i = 0; i < 9; i++) picture(c, PICS['book' + (i + 1)], X + (i % 5 - (i < 5 ? 2 : 1.5)) * 158, 930 + Math.floor(i / 5) * 160, 142, 142, { rot: Math.sin(t * 1.2 + i) * .006, pop: pk(.55 + i * .04), r: 8, shadow: 18 });
  text(c, 'NEW YEAR SALE', X, 1222, '700 46px Cinzel', GOLD, { pop: pk(1.0), spacing: 3 });
  text(c, '9 BOOKS · ₹999 ONLY', X, 1290, '700 58px Poppins', '#FFFFFF', { pop: pk(1.1), maxW: 860 });
  const k = popK(pk(1.3)) * (1 + .03 * Math.max(0, Math.sin(t * 5)));
  if (k > .01) { c.save(); c.translate(X, 1390); c.scale(k, k); c.fillStyle = '#F15A24'; c.shadowColor = 'rgba(241,90,36,.6)'; c.shadowBlur = 30; c.beginPath(); c.roundRect(-220, -44, 440, 88, 44); c.fill(); c.restore(); }
  text(c, 'rishikatha.com', X, 1393, '700 52px Poppins', '#FFFFFF', { pop: pk(1.3) });
  text(c, 'Link in bio · till 31 Dec', X, 1475, '500 36px Poppins', '#CFE3DF', { pop: pk(1.45) });
}
SHOTS.push({ a: TL.CARD, b: TL.END + 1, xf: .35, draw(c, u, t) { cardFollow(c, u, t); } });
