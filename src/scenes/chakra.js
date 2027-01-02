// chakra.js: "Abhimanyu knew how to enter the Chakravyuha. But not how to get out." (ad 169). One unbroken flight, rendered in Blender
// (blender/chakra.py → out/chakra_plates/p<frame>.jpg); this page lays each plate down, smears the rushes and draws the 2D layer: captions,
// the four who could break the wheel, the sources, the six marked from above, the card. Facts: STORYBOARD.md.
LOOK.bloom = .08; LOOK.vignette = .20; LOOK.grain = .03;
const CAPY = 1400, GOLD = '#F4C46A', CREAM = '#FFF3DC', RED = '#FF5A3C';
const inShot = (t, a, b) => t >= a - 1e-6 && t < b - 1e-6;

// frame 0: the whole hook is up and lit, in the haze above the wheel and on the road in his path
say(-1, TL.TOLD - .45, '*ABHIMANYU* knew | how to *ENTER* the | *CHAKRAVYUHA.*', { at: Array(6).fill(-1), y: 440, size: 54 });
say(-1, TL.TOLD - .45, 'But *NOT* how | to get *OUT.*', { at: Array(6).fill(-1), y: 1130, size: 64 });
const BIG = new Set(['*JAYADRATHA.*', 'He was *SIXTEEN.*', '*SIX* great warriors.', '*ONE* boy.', 'Ring after ring.', 'They tell him: *GO.*', 'And he breaks *IN.*', 'And he *TOLD* them.']);
VO.caps.filter(k => k.id !== 'follow' && !(k.id === 'hook' && k.a < TL.TOLD - 1)).forEach(k => say(k.a, k.b, k.text, { at: k.at, y: CAPY, size: BIG.has(k.text) ? 70 : 58 }));
plates(window.PLATE_DIR || 'out/chakra_plates', TL.CARD);

// the plate, a little graded, smeared outwards from the point the camera flies at when it rushes, and sideways when it whips round
const GRADED = document.createElement('canvas'); GRADED.width = 1080; GRADED.height = 1920;
function flightPlate(c, t) {
  const m = trackAt('cam', t), img = PLATES.img; if (!img) return; const k = .8 * clamp((m[0] - 2.2) / 7), w = clamp((m[3] - 1.3) / 3);
  const g = GRADED.getContext('2d'); g.filter = 'saturate(1.10) contrast(1.05)'; g.drawImage(img, 0, 0, 1080, 1920); g.filter = 'none'; c.drawImage(GRADED, 0, 0, W, H);
  if (k > .02) { c.save(); const n = 7; for (let i = 1; i <= n; i++) { const z = 1 + .070 * k * i / n; c.globalAlpha = .60 / (i + .6); c.setTransform(z, 0, 0, z, m[1] * (1 - z), m[2] * (1 - z)); c.drawImage(GRADED, 0, 0, W, H); } c.restore(); }
  if (w > .02) { c.save(); const n = 8; for (let i = 1; i <= n; i++) { c.globalAlpha = .75 / (i + .7); c.drawImage(GRADED, (i % 2 ? 1 : -1) * 95 * w * i / n, 0, W, H); } c.restore(); }
}
// the four who could break it: three names fade (they were not there), one stays lit
function four(c, t) {
  const a = TL.FOUR + .05, b = TL.SIXTEEN - .05, k = fadeWin(t, a, b, .25); if (k <= 0) return; band(c, 360, 900, .62 * k);
  text(c, 'WHO COULD BREAK IT', 500, 462, '700 36px Poppins', CREAM, { alpha: k, spacing: 5, maxW: 820, glow: ['rgba(0,0,0,.95)', 18] });
  ['KRISHNA', 'ARJUNA', 'PRADYUMNA', 'ABHIMANYU'].forEach((s, i) => {
    const y = 548 + i * 82, t0 = TL.FOURW + i * .22, on = popK(t - t0); if (on <= 0) return; const me = i === 3, off = me ? 0 : ease(seg(t, TL.THAT + .15 + i * .22, TL.THAT + .5 + i * .22)), lit = me ? seg(t, TL.ONE, TL.ONE + .3) : 0;
    text(c, s, 500, y, `700 ${me ? 64 : 58}px Cinzel`, me && lit > 0 ? GOLD : CREAM, { alpha: k * (1 - .62 * off), pop: t - t0, spacing: 3, maxW: 820, glow: [lit ? 'rgba(244,170,70,.9)' : 'rgba(0,0,0,.95)', 20 + 20 * lit] });
    if (off > 0) text(c, 'not there', 808, y + 3, 'italic 32px Marcellus', CREAM, { alpha: k * .85 * off, glow: ['rgba(0,0,0,.95)', 14] });
  });
}
// from above: a red ring on each of the six, then a gold one on him
function marks(c, t) {
  const b = TL.ONEBOY + .42, ring = (p, r, col, t0, lw) => { const k = popK(t - t0) * (1 - seg(t, b - .12, b)); if (k <= 0 || p[2] <= 0) return; c.save(); c.globalAlpha = k; c.strokeStyle = col; c.lineWidth = lw; c.shadowColor = col; c.shadowBlur = 18; c.beginPath(); c.arc(p[0], p[1], r * (1.6 - .6 * k), 0, Math.PI * 2); c.stroke(); c.restore(); };
  for (let i = 0; i < 6; i++) ring(trackAt('six' + i, t), 105, RED, TL.SIX + .18 + i * .11, 7); ring(trackAt('him', t), 62, '#FFD27A', TL.ONEBOY, 9);
}

SHOTS.push({ a: 0, b: TL.CARD + .4, draw(c, u, t) {
  flightPlate(c, t);
  if (t < TL.TOLD) { const k = 1 - seg(t, TL.TOLD - .6, TL.TOLD - .3); band(c, 330, 640, .42 * k); band(c, 1010, 1330, .40 * k); }
  const dark = (a, b, v) => { const k = fadeWin(t, a, b, .25); if (k > 0) band(c, 1230, 1560, v * k); };
  dark(TL.TOLD - .4, TL.SIX_E + .3, .46); dark(TL.FALLS - .1, TL.AGAINST - .3, .22); dark(TL.AGAINST - .5, TL.CARD + .4, .46);
  srcTag(c, 'MAHABHARATA · DRONA PARVA', t, TL.DAY + .2, TL.WATCH - .1, 452);
  four(c, t);
  srcTag(c, 'DRONA PARVA, SECTION 33', t, TL.SAYS + .2, TL.THEY - .1, 452);
  plateFlash(c, t, TL.HIT, '255,236,196', .55, 6);
  srcTag(c, 'DRONA PARVA, SECTION 41', t, TL.BOON - .2, TL.SHUT_E, 452);
  srcTag(c, 'DRONA PARVA, SECTION 46', t, TL.DRONA + .1, TL.PROUD_E, 452);
  plateFlash(c, t, TL.BOWW + .22, '255,214,170', .95, 4.2);
  marks(c, t);
  plateFlash(c, t, TL.CUTB, '255,236,196', .45, 8); plateFlash(c, t, TL.CUTS, '255,236,196', .45, 8);
  srcTag(c, 'DRONA PARVA, SECTION 47', t, TL.VOICES, TL.SKY_E, 452);
} });

// ---------- the card: all nine books, no price (the sale ended on 31 December) ----------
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
  text(c, 'for more stories from the Mahabharata', X, 1450, '500 34px Poppins', CREAM, { pop: t - TL.FOLLOW - .5, maxW: 860 });
}
SHOTS.push({ a: TL.CARD, b: TL.END + 1, xf: .35, draw(c, u, t) { cardNine(c, u, t); } });
