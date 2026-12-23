// squirrel.js: "POV: you're the SMALLEST builder of RAM SETU" (reel/squirrel-setu). The picture is rendered in Blender (blender/squirrel.py), cut together by
// tools/squirrel_cut.py → out/squirrel_plates; this page draws the words, the source tags, the eyelids and the light over it. No end card: the last frame runs
// into the first (you blink, and you are back in the burrow). Facts: STORYBOARD.md (Thirumalai 27; Ranganatha Ramayanam; not in Valmiki).
LOOK.bloom = .07; LOOK.vignette = .40; LOOK.grain = .035;
const CAPY = 1400, GOLD = '#F4C46A', CREAM = '#FFF3DC', all = n => Array(n).fill(-1);
const at0 = (a, n, d = .09) => Array.from({ length: n }, (_, i) => a + i * d);
say(-1, TL.beach - .06, "POV: you're the | *SMALLEST* builder | of *RAM SETU*", { at: all(8), y: 1330, size: 76 });
const S1 = TL.beach + .35, S2 = TL.roll + 1.55, S3 = TL.shake + .5, S4 = TL.shake + 2.95, S5 = TL.ram + .95, S6 = TL.ram + 2.75, S7 = TL.high + 1.55, S8 = TL.pool + 2.2;
say(S1, S1 + 2.7, 'They carry | *MOUNTAINS.*', { at: at0(S1, 3, .16), y: CAPY, size: 76 });
say(S2, S2 + 2.7, 'You carry | *SAND.*', { at: at0(S2, 3, .16), y: CAPY, size: 76 });
say(S3, S3 + 2.2, 'Shake it into | *ONE* crack.', { at: at0(S3, 5, .11), y: CAPY, size: 76 });
say(S4, TL.again1 - .04, 'Only a few | *MILLION* to go.', { at: at0(S4, 6, .10), y: CAPY, size: 76 });
say(S5, S5 + 1.7, 'Nobody noticed you.', { at: at0(S5, 3, .16), y: CAPY, size: 70 });
say(S6, TL.high + .55, '*RAM* did.', { at: at0(S6, 2, .22), y: CAPY, size: 92 });
say(S7, S7 + 2.3, 'Three fingers.', { at: at0(S7, 2, .2), y: CAPY, size: 76 });
say(S8, TL.back - .12, 'Three | *STRIPES.*', { at: at0(S8, 2, .45), y: 1430, size: 84 });
plates(window.PLATE_DIR || 'out/squirrel_plates', TL.end - 11 / 24);

// eyelids: k 0 open … 1 shut; two soft dark lids that meet a little below the middle, with a fringe of fur
function lids(c, k) {
  if (k <= 0) return; const y = 1040, up = -160 + (y + 170) * k, dn = 2080 - (2080 - y + 10) * k;
  c.save(); c.filter = 'blur(16px)'; c.fillStyle = '#070403';
  c.beginPath(); c.moveTo(-90, -200); c.lineTo(1170, -200); c.lineTo(1170, up - 120); c.quadraticCurveTo(540, up + 160, -90, up - 120); c.fill();
  c.beginPath(); c.moveTo(-90, 2120); c.lineTo(1170, 2120); c.lineTo(1170, dn + 90); c.quadraticCurveTo(540, dn - 110, -90, dn + 90); c.fill(); c.restore();
  if (k > .985) { c.fillStyle = '#050302'; c.fillRect(0, 0, W, H); }
}
const blink = (t, a, b, c_, d) => t < a || t > d ? 0 : t < b ? seg(t, a, b) : t < c_ ? 1 : 1 - seg(t, c_, d);
function flash(c, t, t0, col, a, k) { if (t < t0) return; const q = a * Math.exp(-(t - t0) * k); if (q < .01) return; c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = q; c.fillStyle = col; c.fillRect(0, 0, W, H); c.restore(); }
const pop3 = (c, txt, t, a, b, sz) => { if (t < a || t >= b) return; const z = 1 + .35 * Math.exp(-(t - a) * 16); c.save(); c.translate(540, 1010); c.scale(z, z); text(c, txt, 0, 0, `700 ${sz}px Cinzel`, '#FFFFFF', { glow: ['rgba(6,5,10,.95)', 40], maxW: 960 }); c.restore(); };
const SLAM = TL.sole + 1.42;
SHOTS.push({ a: 0, b: TL.end + 1, draw(c, u, t) {
  drawPlate(c); const on = (a, b) => t >= a && t < b;
  if (on(0, TL.beach)) band(c, 1120, 1560, .40);
  for (const [a, b] of [[S1, S1 + 2.7], [S2, S2 + 2.7], [S3, S3 + 2.2], [S4, TL.again1], [S5, S5 + 1.7], [S6, TL.high + .55], [S7, S7 + 2.3]]) { const k = fadeWin(t, a - .1, b, .2); if (k > 0) band(c, 1230, 1570, .48 * k); }
  { const k = fadeWin(t, S8 - .1, TL.back, .2); if (k > 0) band(c, 1330, 1570, .42 * k); }
  // water on the eyes: a green blink as we go under, a bright one as we come out
  flash(c, t, TL.under, '#BFF6EE', .75, 6); flash(c, t, TL.roll, '#FFFFFF', .65, 6);
  pop3(c, 'AGAIN.', t, TL.again1, TL.again2, 150); pop3(c, 'AGAIN.', t, TL.again2, TL.again3, 168); pop3(c, 'AGAIN.', t, TL.again3, TL.sole, 188);
  // the slam, then paws over the eyes, then dark; light comes back slowly
  if (on(SLAM, TL.ram)) { const k = seg(t, SLAM + .38, TL.dark + .10); c.fillStyle = `rgba(4,3,3,${k})`; c.fillRect(0, 0, W, H); }
  if (on(TL.ram, TL.ram + .7)) { c.fillStyle = `rgba(4,3,3,${1 - seg(t, TL.ram, TL.ram + .55)})`; c.fillRect(0, 0, W, H); }
  // a warm light: as he lifts us into the sun, when the fingers touch, when the stripes come
  if (on(TL.ram + 3.7, TL.high + 1.2)) { const k = t < TL.high ? seg(t, TL.ram + 3.75, TL.high) : 1 - seg(t, TL.high, TL.high + .8); c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(620, 560, 40, 620, 560, 1500); g.addColorStop(0, `rgba(255,226,160,${.95 * k})`); g.addColorStop(.45, `rgba(255,190,100,${.55 * k})`); g.addColorStop(1, `rgba(255,150,60,${.12 * k})`); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
  if (on(TL.high + 1.3, TL.pool)) { const k = fadeWin(t, TL.high + 1.4, TL.pool - .1, .7); c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(0, 0, 0, 1100); g.addColorStop(0, `rgba(255,196,96,${.62 * k})`); g.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = g; c.fillRect(0, 0, W, 1100); c.restore(); }
  for (let i = 0; i < 3; i++) flash(c, t, TL.pool + 2.25 + i * .28, '#FFD88A', .16, 6);
  // eyelids: a sleepy half-close under the fingers, a dreamy one into the pool, the blink that closes the loop
  lids(c, .40 * fadeWin(t, TL.high + 2.0, TL.high + 3.9, .55)); lids(c, blink(t, TL.pool - .16, TL.pool - .02, TL.pool + .05, TL.pool + .30)); lids(c, blink(t, TL.back - .17, TL.back - .03, TL.back + .06, TL.back + .34));
  srcTag(c, 'THIRUMALAI 27 · Tamil', t, S2 + .1, S2 + 3.3, 458); srcTag(c, 'RANGANATHA RAMAYANAM · Telugu', t, S8 - .9, TL.back - .1, 458);
  text(c, '@therishikatha', 540, 1625, '500 30px Poppins', '#FFFFFF', { alpha: .62 * (1 - blink(t, SLAM, SLAM + .2, TL.ram, TL.ram + .5)), glow: ['rgba(0,0,0,.8)', 10] });
} });
