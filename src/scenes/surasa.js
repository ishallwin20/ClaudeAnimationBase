// surasa.js: "HANUMAN flew INTO her mouth. On purpose." (ad 159). The picture is rendered in Blender (blender/surasa.py →
// out/surasa_plates/p<frame>.jpg); this page lays each plate down and draws the 2D layer: captions, the count of sizes, the
// verse, a spark, the light, the card. Facts (STORYBOARD.md): Valmiki, Sundara Kanda 1.145-171.
LOOK.bloom = .09; LOOK.vignette = .42; LOOK.grain = .045;
const CAPY = 1420, GOLD = '#F4C46A', CREAM = '#FFF3DC', RED = '#FF4B36', DEVA = '"Tiro Devanagari Sanskrit"';
say(-1, 1.66, '*HANUMAN* flew | INTO her mouth.', { at: Array(5).fill(-1), y: CAPY });
VO.caps.forEach((k, i) => { if (i) say(k.a, k.b, k.text, { y: k.y ?? CAPY, at: k.at }); });
plates(window.PLATE_DIR || 'out/surasa_plates', TL.CARD + .4);

// a size that slams in: whose it is, the number, yojanas
function size(c, who, n, x, y, t, a, b, col) {
  const k = fadeWin(t, a - .06, b, .08); if (k <= 0) return; const z = 1 + .55 * Math.exp(-(t - a + .06) * 13);
  text(c, who, x, y - 92, '700 34px Poppins', CREAM, { alpha: k, spacing: 4, glow: ['rgba(0,0,0,.95)', 16] });
  c.save(); c.translate(x, y); c.scale(z, z); text(c, String(n), 0, 0, '700 150px Cinzel', col, { alpha: k, glow: ['rgba(4,8,14,.98)', 34] }); c.restore();
  text(c, 'yojanas', x, y + 88, 'italic 40px Marcellus', CREAM, { alpha: k, glow: ['rgba(0,0,0,.95)', 14] });
}
SHOTS.push({ a: 0, b: TL.CARD + .4, draw(c, u, t) {
  drawPlate(c);
  band(c, 1290, 1570, .5);
  if (t < TL.S2) { const k = seg(t, TL.S2 - .22, TL.S2); c.fillStyle = `rgba(40,2,0,${k * .9})`; c.fillRect(0, 0, W, H); }   // the hook ends inside her
  srcTag(c, 'VĀLMĪKI · SUNDARA KĀṆḌA 1', t, TL.BOON - .3, TL.S3, 470);
  plateFlash(c, t, TL.NO + .02, '255,40,20', .22, 5);
  // the count
  if (t >= TL.S5 && t < TL.S5b) {
    const H_ = [[TL.N10, 10], [TL.N30, 30], [TL.N50, 50], [TL.N70, 70]], M_ = [[TL.N20, 20], [TL.N40, 40], [TL.N60, 60], [TL.N80, 80]];
    H_.forEach(([a, n], i) => size(c, 'HANUMAN', n, 280, 560, t, a, (H_[i + 1] || [TL.S5b])[0] - .02, GOLD));
    M_.forEach(([a, n], i) => size(c, 'HER MOUTH', n, 770, 560, t, a, (M_[i + 1] || [TL.S5b])[0] - .02, '#FF6A4A'));
  }
  if (t >= TL.S5b && t < TL.S5c) { plateFlash(c, t, TL.N90, '210,228,255', .30, 5); size(c, 'HANUMAN', 90, 540, 560, t, TL.N90, TL.S5c, GOLD); }
  // the shrink: a ring of light closes on him, and a spark stays
  if (t >= TL.S6 && t < TL.S6b) { const p = trackAt('han', t), q = seg(t, TL.BECAME + .1, TL.BECAME + .62), k = seg(t, TL.BECAME + .05, TL.BECAME + .2);
    glow(c, p[0], p[1], 60 + 420 * (1 - q), '#FFC76A', .55 * k * (1 - .4 * q), 'screen'); glow(c, p[0], p[1], 16 + 40 * Math.exp(-Math.max(0, t - TL.BECAME - .6) * 5), '#FFF6E0', q, 'screen'); }
  if (t >= TL.S6b - .3 && t < TL.S7) { const k = fadeWin(t, TL.THUMB - .06, TL.S7 + .1, .1); text(c, 'अङ्गुष्ठमात्रकः', 540, 520, `92px ${DEVA}`, '#FFE9BC', { alpha: k, pop: t - TL.THUMB + .1, glow: ['rgba(6,4,8,.98)', 30] }); text(c, 'the size of a thumb · 1.167', 540, 612, 'italic 40px Marcellus', CREAM, { alpha: k, glow: ['rgba(0,0,0,.95)', 14] }); }
  // inside: he is a spark
  if (t >= TL.S7 && t < TL.S8) { const p = trackAt('han', t), d = Math.max(3, p[2]); if (p[2] > 0 && t < TL.OUT + .30) glow(c, p[0], p[1], Math.min(520, 1100 / d), '#FFB24A', .42, 'screen'); plateFlash(c, t, TL.OUT + .30, '255,60,30', .16, 6); }
  if (t >= TL.S8 && t < TL.S9) { const p = trackAt('han', t); glow(c, p[0], p[1], 210, '#FFB24A', .22, 'screen'); }
  // she is gone: light
  { const k = t < TL.S9 ? Math.pow(seg(t, TL.S9 - .55, TL.S9), 2) : Math.exp(-(t - TL.S9) * 3.2); if (k > .01 && t > TL.S9 - .6 && t < TL.S9 + 2) { c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = `rgba(255,224,170,${Math.min(1, k)})`; c.fillRect(0, 0, W, H); c.restore(); } }
  if (t >= TL.S9 && t < TL.S10) { glow(c, 540, t < TL.S9b ? 930 : 980, 760, '#FFB45A', .30, 'screen'); motes(c, { n: 60, seed: 19, box: [40, 420, 1040, 1700], r: 3.2, col: '#FFD98A', a: .8, vx: 8, vy: -22, t }); }
  if (t >= TL.S10 && t < TL.S11) glow(c, 420, 1160, 520, '#FFB45A', .25, 'screen');
  if (t >= TL.S11) { glow(c, 700, 760, 620, '#FFB45A', .22, 'screen'); motes(c, { n: 40, seed: 7, box: [40, 420, 1040, 1700], r: 3, col: '#FFD98A', a: .7, vx: 10, vy: -16, t }); }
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
