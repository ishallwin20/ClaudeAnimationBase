// vaishno.js: "Why does the VAISHNO DEVI yatra stop at these places?" (ad 166). One unbroken camera flight, Katra to Bhairon temple and back,
// rendered in Blender (blender/vaishno.py, vaishno_fly.py → out/vaishno_plates/p<frame>.jpg); this page lays each plate down, smears the
// rushes, and draws the 2D layer: captions, the stops' names, the nine months, the three pindis, the chant, the card. Facts: STORYBOARD.md.
LOOK.bloom = .10; LOOK.vignette = .22; LOOK.grain = .035;
const CAPY = 1400, HOOKY = 692, GOLD = '#F4C46A', CREAM = '#FFF3DC', DEVA = '"Tiro Devanagari Sanskrit"';
const inShot = (t, a, b) => t >= a - 1e-6 && t < b - 1e-6;
VO.caps.filter(k => k.id !== 'follow').forEach((k, i) => {          // 'follow' is spoken over the card, which shows it itself
  const top = k.id === 'hook' || k.id === 'stay';
  const cut = [TL.JAI, TL.HOOK_E + .3].find(x => x > k.at[k.at.length - 1] && x < k.b); if (cut) k = { ...k, b: cut - 1 / 24 };
  if (i === 0) say(-1, k.b, k.text, { at: k.at.map(() => -1), y: HOOKY, size: 68 });              // frame 0: the whole question is up and lit, on the bare rock between the stops' names
  else say(k.a, k.b, k.text, { y: top || k.id === 'ask' ? HOOKY : CAPY, at: k.at, ...(top ? { size: 68 } : k.id === 'ask' ? { size: 58 } : {}) });
});
plates(window.PLATE_DIR || 'out/vaishno_plates_v2', TL.CARD);

// the plate, graded, and smeared outwards from the point the camera flies at when it rushes (TRACK.cam: speed, x, y)
// how much the plate is lifted, by time: a phone in daylight eats the shadows
const LIFT = [[0, 1.2], [6, 1.24], [8, 1.36], [17, 1.3], [20.6, 1.26], [21.7, 1.14], [25.6, 1.14], [26.5, 1.42], [27.4, 1.34], [30.5, 1.25], [31.3, 1.45], [35.2, 1.6], [36.2, 1.18], [44, 1.18], [49, 1.3], [51, 1.35], [59, 1.25], [60.5, 1.2], [67, 1.2], [78, 1.2]];
const plateLift = t => { let i = 0; while (i < LIFT.length - 2 && t > LIFT[i + 1][0]) i++; const [a, x] = LIFT[i], [b, y] = LIFT[i + 1]; return x + (y - x) * Math.max(0, Math.min(1, (t - a) / (b - a))); };
const GRADED = document.createElement('canvas'); GRADED.width = 1080; GRADED.height = 1920;
function flightPlate(c, t) {
  const m = trackAt('cam', t), k = Math.max(0, Math.min(1, (m[0] - 1.5) / 7)), img = PLATES.img; if (!img) return;
  const g = GRADED.getContext('2d'); g.filter = `brightness(${plateLift(plateT(t)).toFixed(3)}) saturate(1.14) contrast(1.05)`; g.drawImage(img, 0, 0, 1080, 1920); c.drawImage(GRADED, 0, 0, W, H);
  if (k > .02) { c.save(); const n = 7; for (let i = 1; i <= n; i++) { const z = 1 + .085 * k * i / n; c.globalAlpha = .62 / (i + .6); c.setTransform(z, 0, 0, z, m[1] * (1 - z), m[2] * (1 - z)); c.drawImage(GRADED, 0, 0, W, H); } c.restore(); }
  // a turn: the picture smeared the way it slides, for half the frame's time (a fast whip becomes a streak and not a row of different places)
  const p = TRACK.pan[Math.max(0, Math.min(TRACK.pan.length - 1, Math.round(t * 24)))], d = Math.hypot(p[0], p[1]); if (d < 45) return;
  const l = Math.min(560, d * .5), ux = p[0] / d * l, uy = p[1] / d * l, n = Math.min(30, Math.max(6, Math.round(l / 14))), z = 1 + l / 1500; c.save();
  for (let i = 0; i <= n; i++) { const o = i / n - .5; c.globalAlpha = 1 / (i + 1); c.setTransform(z, 0, 0, z, 540 * (1 - z) + ux * o, 960 * (1 - z) + uy * o); c.drawImage(GRADED, 0, 0, W, H); } c.restore();
}
// a stop on the mountain: a numbered pill on a short leader from its column of light
function stopTag(c, n, name, p, t, a, b, dx, dy) {
  const k = fadeWin(t, a, b, .16); if (k <= 0 || !p || p[2] <= 0) return; const x = p[0] + dx, y = p[1] + dy, z = popK(t - a);
  c.save(); c.globalAlpha = k; c.strokeStyle = 'rgba(255,236,190,.95)'; c.lineWidth = 3; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 8; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(x, y); c.stroke(); c.restore();
  c.save(); c.font = '700 34px Poppins'; c.letterSpacing = '1px'; const w = c.measureText(name).width + 92; const l = Math.max(46, Math.min(925 - w, dx < 0 ? x - w : x)); c.translate(x, y); c.scale(z, z); c.translate(-x, -y); c.globalAlpha = k; c.fillStyle = 'rgba(12,8,6,.80)'; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 16; c.beginPath(); c.roundRect(l, y - 30, w, 60, 30); c.fill(); c.shadowBlur = 0; c.fillStyle = GOLD; c.beginPath(); c.arc(l + 31, y, 23, 0, 7); c.fill(); c.restore();
  text(c, String(n), l + 31, y + 1, '700 34px Poppins', '#2A1206', { alpha: k }); text(c, name, l + (w + 46) / 2, y + 1, '700 34px Poppins', CREAM, { alpha: k, spacing: 1, maxW: w - 70 });
}
const STOPS = [['BANGANGA', 'bang', -90, 0], ['CHARAN PADUKA', 'char', -70, 10], ['ARDHKUWARI', 'ardh', -80, -40], ['BHAWAN', 'bhaw', 70, -72], ['BHAIRON TEMPLE', 'bhai', -60, -96]];
// the name of the place we have reached, at the top of the safe band
function place(c, n, name, sub, t, a, b) {
  const k = fadeWin(t, a, b, .22); if (k <= 0) return; band(c, 330, 690, .42 * k);
  if (n) text(c, n, 500, 446, '700 34px Poppins', CREAM, { alpha: k, spacing: 8, glow: ['rgba(0,0,0,.95)', 18] });
  text(c, name, 500, 516, '700 92px Cinzel', GOLD, { alpha: k, pop: t - a, spacing: 3, maxW: 860, glow: ['rgba(20,10,0,.95)', 30] });
  if (sub) text(c, sub, 500, 592, 'italic 40px Marcellus', CREAM, { alpha: k, glow: ['rgba(0,0,0,.95)', 16], maxW: 820 });
}
function pindi(c, name, k, t, a, b) { const p = trackAt(k, t), q = fadeWin(t, a, b, .18) * seg(p[0], 40, 130) * (1 - seg(p[0], 930, 1020)); if (q <= 0) return; const x = Math.max(150, Math.min(905, p[0])), y = Math.max(440, p[1] - 96); text(c, 'MAHA', x, y - 44, '700 34px Poppins', CREAM, { alpha: q, spacing: 6, glow: ['rgba(0,0,0,.98)', 20] }); text(c, name, x, y, '700 46px Cinzel', GOLD, { alpha: q, pop: t - a, spacing: 1, maxW: 290, glow: ['rgba(20,6,0,.98)', 26] }); }

SHOTS.push({ a: 0, b: TL.CARD + .4, draw(c, u, t) {
  flightPlate(c, t);
  // 1 the mountain, its road, its stops
  if (t < TL.KATRA) { band(c, 470, 870, .46 * (1 - seg(t, TL.STAY_E + .1, TL.KATRA))); STOPS.forEach(([n, k, dx, dy], i) => stopTag(c, i + 1, n, trackAt(k, t), plateT(t), .55 + i * .52, TL.HOOK_E - 1.3, dx, dy)); }
  else if (t < TL.ASK - .2) band(c, 1230, 1560, .36);
  place(c, 'WHERE THE YATRA BEGINS', 'KATRA', '', t, TL.KATRA + .5, TL.BHAIRON - .35);
  srcTag(c, 'AS THE SHRINE BOARD TELLS IT', t, TL.BHAIRON - .1, TL.WALKED - .2, 446);
  place(c, 'STOP 1', 'BANGANGA', '', t, TL.BANG + .45, TL.ARROW - .5);
  plateFlash(c, t, TL.WATER - .28, '225,242,255', .34, 6);
  place(c, 'STOP 2', 'CHARAN PADUKA', 'her footprints', t, TL.CHAR + .35, TL.TURNED - .1);
  place(c, 'STOP 3', 'ARDHKUWARI', '', t, TL.ARDH + .40, TL.IN1 - .25);
  // the nine months: a small moon for each
  if (inShot(t, TL.NINE - .1, TL.CRAWL + .2)) { const k = fadeWin(t, TL.NINE - .1, TL.CRAWL + .2, .18), n = Math.max(0, Math.min(9, Math.floor((t - TL.NINE + .15) / 1.32 * 9) + 1)); for (let i = 0; i < 9; i++) { const on = i < n, x = 500 + (i - 4) * 78; c.save(); c.globalAlpha = k * (on ? 1 : .28); c.fillStyle = on ? '#FFF1CC' : '#8FA0C0'; c.shadowColor = '#FFE2A0'; c.shadowBlur = on ? 26 : 0; c.beginPath(); c.arc(x, 520, 23, 0, 7); c.fill(); c.restore(); } text(c, 'MONTH ' + Math.max(1, n), 500, 600, '700 46px Cinzel', GOLD, { alpha: k, spacing: 5, glow: ['rgba(0,0,0,.95)', 20] }); }
  // the crowd answers
  const j = t - TL.JAI; if (j > -.02 && j < 2) { const k = fadeWin(t, TL.JAI - .02, TL.JAI + 1.75, .14), z = 1 + .06 * j; c.save(); c.translate(500, 560); c.scale(z, z); c.translate(-500, -560); text(c, 'जय माता दी!', 500, 560, `150px ${DEVA}`, GOLD, { alpha: k, pop: j, glow: ['rgba(30,8,0,.95)', 44] }); text(c, 'JAI MATA DI!', 500, 690, '700 62px Cinzel', CREAM, { alpha: k, pop: j - .08, spacing: 6, glow: ['rgba(0,0,0,.95)', 24] }); c.restore(); }
  place(c, 'STOP 4', 'BHAWAN', 'the holy cave', t, TL.BHAW + .25, TL.TURN2 - .35);
  { const f = t > TL.STRIKE - .02 ? Math.exp(-(t - TL.STRIKE + .02) * 13) : 0; if (f > .02) glow(c, 560, 1000, 1500, '#FFE2A8', .85 * f, 'screen'); }
  // the three pindis, as a devotee sees them: Kali right, Lakshmi centre, Saraswati left
  pindi(c, 'KALI', 'kali', t, TL.KALI - .55, TL.OUT2 - .1); pindi(c, 'LAKSHMI', 'laks', t, TL.LAKSHMI - .5, TL.OUT2 - .1); pindi(c, 'SARASWATI', 'sara', t, TL.SARAS - .5, TL.OUT2 - .1);
  place(c, 'THE LAST STOP', 'BHAIRON TEMPLE', '', t, TL.LASTW - .1, TL.LAST_E - .1);
  // the ask, over the road we have walked
  if (t > TL.LAST_E) { band(c, 470, 900, .46 * seg(t, TL.ASK - .3, TL.ASK)); STOPS.forEach(([n, k, dx, dy], i) => stopTag(c, i + 1, n, trackAt(k, t), t, TL.ASK + .1 + i * .16, TL.CARD + .6, dx, dy)); text(c, 'TELL ME IN THE COMMENTS', 500, 812, '700 52px Cinzel', GOLD, { pop: t - TL.ASK_E - .30, spacing: 3, glow: ['rgba(8,6,20,.95)', 30], maxW: 820 }); }
} });

// ---------- the card: all nine books, no price (the sale ends on 31 December) ----------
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
  text(c, 'for more stories like this', X, 1446, '500 34px Poppins', CREAM, { pop: t - TL.FOLLOW - .75, maxW: 860 });
  text(c, 'Trail map © OpenStreetMap contributors', X, 1490, '500 22px Poppins', '#9FBDB7', { pop: pk(1.7), maxW: 860 });
}
SHOTS.push({ a: TL.CARD, b: TL.END + 1, xf: .35, draw(c, u, t) { cardNine(c, u, t); } });
