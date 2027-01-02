// narasimha.js: "You're INSIDE the pillar" (reel/narasimha-pillar). The picture is rendered in Blender (blender/narasimha.py), cut together by
// tools/narasimha_cut.py -> out/nara_plates; this page draws the words, the source tags, the eyelids and the flashes over it. No end card: his eyes close on the
// blessing and open again inside the stone, so the last frame runs into the first. Facts: STORYBOARD.md (Bhagavata 7.3.36, 7.8.12-34, 7.9.1-5).
LOOK.bloom = .07; LOOK.vignette = .34; LOOK.grain = .035;
const GOLD = '#F4C46A', CREAM = '#FFF3DC';
const CAPY = 1400, all = n => Array(n).fill(-1), at0 = (a, n, d = .10) => Array.from({ length: n }, (_, i) => a + i * d), CAPS = [];
const cap = (a, b, n, txt, size = 72, d = .10, y = CAPY) => { CAPS.push([a, b]); say(a, b, txt, { at: at0(a, n, d), y, size }); };
const HIT = TL.strike + 2.3 - 4 / 24;
say(-1, TL.yes - .12, "You're *INSIDE* the pillar. | A king just asked | if *GOD* is in here.", { at: all(13), y: 1395, size: 55 });
cap(TL.yes + .45, TL.strike - .06, 7, 'The boy had said: | *He is everywhere.*', 64, .11);
cap(TL.strike + .30, HIT + .1, 6, 'So the king | *HIT* it.', 80, .12);
cap(TL.wake + .55, TL.grip - .06, 8, 'Nobody could find | where the *ROAR* | came from.', 60, .08);
cap(TL.grip + .70, TL.burst - .10, 6, 'Not a man. | Not a *BEAST.*', 76, .22);
say(TL.burst + 1.45, TL.door - .06, 'He could not die | *indoors* or *outdoors.*', { at: at0(TL.burst + 1.45, 7, .12), y: 510, size: 62 });      // up here: his claws fill the lower half
cap(TL.door + .35, TL.dark, 6, 'So it ended | at the *DOOR.*', 76, .12);
cap(TL.walk + .75, TL.walk + 3.55, 9, 'Even the *gods* | were too afraid | to come near.', 64, .09);
cap(TL.walk + 3.70, TL.bless + .30, 4, 'The little boy | *wasn\'t.*', 76, .14);
cap(TL.bless + 2.55, TL.back - .16, 8, 'The same hand | that broke the *pillar.*', 62, .12);
plates(window.PLATE_DIR || 'out/nara_plates', TL.end - 1 / 24);

// eyelids: k 0 open ... 1 shut
function lids(c, k) {
  if (k <= 0) return; const y = 1000, up = -160 + (y + 170) * k, dn = 2080 - (2080 - y + 10) * k;
  c.save(); c.filter = 'blur(16px)'; c.fillStyle = '#070304';
  c.beginPath(); c.moveTo(-90, -200); c.lineTo(1170, -200); c.lineTo(1170, up - 120); c.quadraticCurveTo(540, up + 160, -90, up - 120); c.fill();
  c.beginPath(); c.moveTo(-90, 2120); c.lineTo(1170, 2120); c.lineTo(1170, dn + 90); c.quadraticCurveTo(540, dn - 110, -90, dn + 90); c.fill(); c.restore();
  if (k > .985) { c.fillStyle = '#050203'; c.fillRect(0, 0, W, H); }
}
const blink = (t, a, b, c_, d) => t < a || t > d ? 0 : t < b ? seg(t, a, b) : t < c_ ? 1 : 1 - seg(t, c_, d);
function flash(c, t, t0, col, a, k) { if (t < t0) return; const q = a * Math.exp(-(t - t0) * k); if (q < .01) return; c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = q; c.fillStyle = col; c.fillRect(0, 0, W, H); c.restore(); }
SHOTS.push({ a: 0, b: TL.end + 1, draw(c, u, t) {
  drawPlate(c); const on = (a, b) => t >= a && t < b;
  if (on(0, TL.yes)) band(c, 1230, 1580, .60);
  for (const [a, b] of CAPS) { const k = fadeWin(t, a - .1, b, .2); if (k > 0) band(c, 1220, 1580, .56 * k); }
  flash(c, t, HIT, '#FFF1CF', .90, 17); flash(c, t, TL.burst, '#FFF0CC', .60, 6);
  { const k = fadeWin(t, TL.burst + 1.35, TL.door, .2); if (k > 0) band(c, 380, 660, .52 * k); }
  if (on(TL.dark - .10, TL.walk)) { c.fillStyle = `rgba(3,2,3,${seg(t, TL.dark - .10, TL.dark)})`; c.fillRect(0, 0, W, H); }
  if (on(TL.walk, TL.walk + .8)) { c.fillStyle = `rgba(3,2,3,${1 - seg(t, TL.walk, TL.walk + .7)})`; c.fillRect(0, 0, W, H); }
  if (on(TL.bless + 2.8, TL.back)) { const k = fadeWin(t, TL.bless + 2.9, TL.back + .3, .9); c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(540, 640, 30, 540, 640, 1000); g.addColorStop(0, `rgba(255,206,120,${.34 * k})`); g.addColorStop(1, 'rgba(255,160,70,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
  lids(c, blink(t, TL.bless - .16, TL.bless - .03, TL.bless + .05, TL.bless + .32)); lids(c, blink(t, TL.back - .30, TL.back - .03, TL.back + .10, TL.back + .46));
  srcTag(c, 'BHAGAVATA PURANA 7.8', t, TL.wake + .5, TL.grip + .8, 458); srcTag(c, 'BHAGAVATA PURANA 7.3.36 · 7.8.29', t, TL.door + .2, TL.dark - .12, 458); srcTag(c, 'BHAGAVATA PURANA 7.9', t, TL.walk + .8, TL.walk + 3.9, 458);
  text(c, '@therishikatha', 540, 1625, '500 30px Poppins', '#FFFFFF', { alpha: .62 * (1 - blink(t, TL.dark - .1, TL.dark, TL.walk, TL.walk + .5)), glow: ['rgba(0,0,0,.8)', 10] });
} });
