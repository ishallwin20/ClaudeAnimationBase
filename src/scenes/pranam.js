// pranam.js: "You've been touching feet WRONG" (ad 156). The picture is rendered in Blender (blender/pranam.py →
// out/pranam_plates/p<frame>.jpg); this page lays each plate down and draws the 2D layer: karaoke captions from the voice,
// the RIGHT/LEFT labels pinned to her feet (pranam_track.js), sources, sparks, the numbers and the ₹999 card.
// Facts (STORYBOARD.md): Manu 2.72 (crossed hands; right with right, left with left; the guru's feet) and Medhatithi on it
// (not with the fingertips, as one touches red-hot iron; no pressing); Baudhayana Dh. 1.2.3.25-26 (long life);
// Manu 2.145 (a father outweighs a hundred teachers, a mother a thousand fathers).
LOOK.bloom = .04; LOOK.vignette = .42; LOOK.grain = .04;
const CAPY = 1410;
const GOLD = '#F4C46A', CREAM = '#FFF3DC', RED = '#FF4B3A', DEVA = '"Tiro Devanagari Sanskrit"';
VO.caps.filter(k => k.id !== 'jeete').forEach((k, i) => say(i ? k.a : -1, k.b, k.text, { at: i ? k.at : k.at.map(() => -1), y: k.y ?? CAPY }));

plates('out/pranam_plates', TL.CARD);

// a pill label pinned over a tracked point: two short lines (WHOSE / WHICH)
function footTag(c, a, b, p, t, t0, t1, col, dy = -40, dx = 0) {
  const k = fadeWin(t, t0, t1, .15); if (k <= 0 || !p) return;
  const x = p[0] + dx, y = p[1] + dy, s = .7 + .3 * popK(t - t0);
  c.save(); c.globalAlpha = k; c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(14,8,5,.80)'; c.strokeStyle = col; c.lineWidth = 5; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 18;
  c.beginPath(); c.roundRect(-122, -58, 244, 116, 26); c.fill(); c.shadowBlur = 0; c.stroke(); c.restore();
  text(c, a, x, y - 24, '500 30px Poppins', CREAM, { alpha: k, spacing: 2 });
  text(c, b, x, y + 21, '700 52px Poppins', col, { alpha: k, spacing: 1 });
}
// a ring that bursts out from a point (a landing hand)
function ringBurst(c, p, t, t0, col) {
  const u = (t - t0) / .7; if (u <= 0 || u >= 1 || !p) return;
  c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = (1 - u) ** 1.5; c.strokeStyle = col; c.shadowColor = col; c.shadowBlur = 30;
  for (let i = 0; i < 2; i++) { c.lineWidth = 12 * (1 - u) + 1; c.beginPath(); c.arc(p[0], p[1], 40 + easeOut(u) * (190 + i * 70), 0, Math.PI * 2); c.stroke(); }
  c.restore();
}
// a cross that slams on
function wrongX(c, x, y, t, t0, t1, r = 78) {
  const k = fadeWin(t, t0, t1, .1); if (k <= 0) return; const s = 1 + 1.2 * Math.exp(-(t - t0) * 16);
  c.save(); c.globalAlpha = k; c.translate(x, y); c.scale(s, s); c.lineCap = 'round';
  for (const [w, col] of [[40, 'rgba(255,245,235,.95)'], [25, '#E8261C']]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(-r, -r); c.lineTo(r, r); c.moveTo(r, -r); c.lineTo(-r, r); c.stroke(); }
  c.restore();
}
// sparks and a curl of smoke from the hot foot when the finger touches
function sparks(c, p, t, t0, n = 26, seed = 1) {
  const u = t - t0; if (u <= 0 || u > .9 || !p) return;
  c.save(); c.globalCompositeOperation = 'screen'; c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * (.12 + .76 * hash(i + seed * 31)), v = 380 + 620 * hash(i * 7 + seed), life = .35 + .5 * hash(i * 3 + seed); if (u > life) continue;
    const X = s => p[0] + Math.cos(a) * v * s, Y = s => p[1] + Math.sin(a) * v * s + 900 * s * s, q = 1 - u / life;
    c.globalAlpha = q; c.strokeStyle = i % 3 ? '#FFB040' : '#FFF0C0'; c.lineWidth = 2 + 4 * q; c.beginPath(); c.moveTo(X(Math.max(0, u - .035)), Y(Math.max(0, u - .035))); c.lineTo(X(u), Y(u)); c.stroke();
  }
  c.restore();
}

SHOTS.push({ a: 0, b: TL.CARD + .4, draw(c, u, t) {
  drawPlate(c);
  const rf = trackAt('rf', t), lf = trackAt('lf', t);
  // 1 the hook: both hands are wrong
  wrongX(c, rf[0], rf[1], t, TL.WRONG - .06, TL.S2, 74); wrongX(c, lf[0], lf[1], t, TL.WRONG + .02, TL.S2, 74);
  plateFlash(c, t, TL.WRONG, '255,70,40', .28, 7);
  // 2 look: his right hand, their left foot
  footTag(c, 'YOUR HAND', 'RIGHT', lf, t, TL.RIGHTH - .08, TL.S3, GOLD, -165, 10);
  footTag(c, 'THEIR FOOT', 'LEFT', lf, t, TL.LEFTF - .08, TL.S3, RED, 215, 10);
  // 3 the crossing: the verse, then each hand lands on its own side
  const g = fadeWin(t, TL.CROSS - .1, TL.R1 - .1);
  if (g > 0) { band(c, 420, 760, .62 * g);
    text(c, 'व्यत्यस्तपाणिना', 540, 560, `92px ${DEVA}`, GOLD, { alpha: g, pop: t - TL.CROSS + .1, glow: ['rgba(20,8,0,.95)', 26] });
    text(c, '“with crossed hands”', 540, 650, 'italic 46px Marcellus', CREAM, { alpha: g, glow: ['rgba(0,0,0,.95)', 14] }); }
  srcTag(c, 'MANUSMRITI 2.72', t, TL.CROSS - .1, TL.S5 - .1, 470);
  ringBurst(c, rf, t, TL.R2 + .05, '#FFD070'); ringBurst(c, lf, t, TL.L2 + .02, '#FFD070');
  footTag(c, 'RIGHT ON', 'RIGHT', rf, t, TL.R2 - .02, TL.S5, GOLD, -165, -10); footTag(c, 'LEFT ON', 'LEFT', lf, t, TL.L2 - .04, TL.S5, GOLD, -165, 10);
  plateFlash(c, t, TL.L2 + .04, '255,214,140', .3, 5);
  // 4 the lazy tap
  // 5 red-hot iron
  srcTag(c, 'MEDHĀTITHI  ·  ON MANU 2.72', t, TL.S6 + .3, TL.S7);
  const sp = trackAt('spark', t); const tip = (dx, dy) => sp && [sp[0] + dx, sp[1] + dy]; sparks(c, tip(-55, 45), t, TL.DONT + .22, 16, 2); sparks(c, tip(-92, 105), t, TL.IRON - .13, 34, 5); plateFlash(c, t, TL.IRON - .13, '255,150,60', .26, 6);
  // 6 whole palms
  ringBurst(c, rf, t, TL.LAY + .95, '#FFD070'); ringBurst(c, lf, t, TL.LAY + .8, '#FFD070');
  // 7 long life
  srcTag(c, 'BAUDHĀYANA DHARMASŪTRA 1.2.3', t, TL.BAUDH - .2, TL.S9);
  // 8 जीते रहो
  const j = fadeWin(t, TL.JEETE - .08, TL.S10, .22);
  if (j > 0) { band(c, 1180, 1560, .7 * j); text(c, 'जीते रहो', 540, 1320, `170px ${DEVA}`, GOLD, { alpha: j, pop: t - TL.JEETE + .08, glow: ['rgba(120,50,0,.95)', 40] }); text(c, 'Live long.', 540, 1455, 'italic 46px Marcellus', CREAM, { alpha: j * seg(t, TL.JEETE + .3, TL.JEETE + .5), glow: ['rgba(0,0,0,.95)', 14] }); }
  plateFlash(c, t, TL.JEETE, '255,220,150', .22, 2.5);
  // 9 the guru, the father, the mother
  srcTag(c, 'THE GURU’S PĀDUKĀS', t, TL.GURU - .2, TL.S11);
  band(c, 1010, 1330, .5 * Math.max(fadeWin(t, TL.HUNDRED - .1, TL.S12), fadeWin(t, TL.THOUSAND - .06, TL.S13)));
  srcTag(c, 'MANUSMRITI 2.145', t, TL.HUNDRED - .25, TL.S13, 1310);
  bigWord(c, '100', t, TL.HUNDRED - .1, TL.S12, 1160, { font: '700 190px Cinzel' });
  bigWord(c, '1000', t, TL.THOUSAND - .06, TL.S13, 1160, { font: '700 190px Cinzel', glow: 'rgba(120,50,0,.95)' });
  plateFlash(c, t, TL.THOUSAND, '255,200,110', .5, 2.6);
  // 10 the ask
  band(c, 380, 640, .7 * fadeWin(t, TL.TOP - .75, TL.CARD + .4));
  bigWord(c, 'WHICH HAND', t, TL.TOP - .75, TL.CARD + .4, 465, { font: '700 76px Cinzel', spacing: 4 }); bigWord(c, 'IS ON TOP?', t, TL.TOP - .12, TL.CARD + .4, 560, { font: '700 92px Cinzel', spacing: 4 });
  for (const [w, x, at, s] of [['LEFT', 330, TL.ASKL, 1], ['RIGHT', 750, TL.ASKR, 2]]) {
    const k = seg(t, at - .1, at + .05); if (k <= 0) continue; const z = popK(t - at + .1) * (1 + .03 * Math.sin(t * 7 + s));
    c.save(); c.translate(x, 1240); c.scale(z, z); c.fillStyle = '#F15A24'; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 24; c.beginPath(); c.roundRect(-165, -58, 330, 116, 58); c.fill(); c.restore();
    text(c, w, x, 1243, '700 58px Poppins', '#FFFFFF', { alpha: k, spacing: 2 });
  }
  band(c, 1290, 1530, .55);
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
