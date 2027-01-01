// cern.js: "Why does the world's biggest particle physics lab have a statue of SHIVA?" (ad 167). One unbroken flight, rendered in Blender
// (blender/cern.py → out/cern_plates/p<frame>.jpg); this page lays each plate down, smears the rushes and draws the 2D layer: captions,
// the two real photographs, the machine's numbers, the sources, the card. Facts: STORYBOARD.md.
LOOK.bloom = .10; LOOK.vignette = .20; LOOK.grain = .03;
const CAPY = 1400, GOLD = '#F4C46A', CREAM = '#FFF3DC', ICE = '#BFE4FF', DEVA = '"Tiro Devanagari Sanskrit"';
const inShot = (t, a, b) => t >= a - 1e-6 && t < b - 1e-6;
const photo = src => { const im = new Image(); window.LOADS = (window.LOADS || []).concat([new Promise(r => { im.onload = r; im.onerror = () => { console.warn('no photo ' + src); r(); }; })]); im.src = src; return im; };
const STATUE = photo('assets/cern/statue_kenneth_lu_ccby2.jpg'), SIGN = photo('assets/cern/sign_peacearth_ccbysa4.jpg');

{ const h = VO.caps.filter(k => k.id === 'hook');                     // frame 0: the whole question is up and lit, in the sky over the statue
  say(-1, TL.HOOK_E + .12, "Why does the world's | biggest particle | *PHYSICS LAB* have | a statue of *SHIVA?*", { at: h.flatMap(k => k.at).map(() => -1), y: 622, size: 61 }); }
const BIGCAP = new Set(['*Creation.*', '*Destruction.*', '*Freedom.*', 'Creation.', 'Destruction.', '*No.*']);
VO.caps.filter(k => k.id !== 'hook' && k.id !== 'follow').forEach(k => {   // 'follow' is spoken over the card, which shows it itself
  const big = BIGCAP.has(k.text), txt = k.id === 'seen' && big ? `*${k.text}*` : k.text;
  say(k.a, k.b, txt, { at: k.at, y: CAPY, size: big ? 88 : k.id === 'stay' || k.id === 'meet' ? 64 : 56 });
});
plates(window.PLATE_DIR || 'out/cern_plates', TL.CARD);

// the plate, graded, and smeared outwards from the point the camera flies at when it rushes (TRACK.cam: speed, x, y)
const LIFT = [[0, 1.12], [11, 1.12], [15, 1.12], [16.5, 1.2], [22.5, 1.2], [23.1, 1.0], [26.3, 1.0], [26.6, 1.3], [29.4, 1.3], [29.8, 1.22], [31.5, 1.1], [44, 1.06], [57.4, 1.06], [58.4, 1.22], [65, 1.22], [66.5, 1.08], [69.3, 1.08], [70, 1.14], [84, 1.14]];
const plateLift = t => { let i = 0; while (i < LIFT.length - 2 && t > LIFT[i + 1][0]) i++; const [a, x] = LIFT[i], [b, y] = LIFT[i + 1]; return x + (y - x) * clamp((t - a) / (b - a)); };
const GRADED = document.createElement('canvas'); GRADED.width = 1080; GRADED.height = 1920;
function flightPlate(c, t) {
  const m = trackAt('cam', t), k = clamp((m[0] - 1.5) / 7), img = PLATES.img; if (!img) return;
  const g = GRADED.getContext('2d'); g.filter = `brightness(${plateLift(t).toFixed(3)}) saturate(1.10) contrast(1.04)`; g.drawImage(img, 0, 0, 1080, 1920); c.drawImage(GRADED, 0, 0, W, H);
  if (k > .02) { c.save(); const n = 7; for (let i = 1; i <= n; i++) { const z = 1 + .085 * k * i / n; c.globalAlpha = .62 / (i + .6); c.setTransform(z, 0, 0, z, m[1] * (1 - z), m[2] * (1 - z)); c.drawImage(GRADED, 0, 0, W, H); } c.restore(); }
}
// a reading from the machine: a small line, a big number, a small line under it
function reading(c, top, num, sub, t, a, b, col = CREAM) {
  const k = fadeWin(t, a, b, .2); if (k <= 0) return; band(c, 350, 760, .5 * k);
  text(c, top, 500, 462, '700 32px Poppins', CREAM, { alpha: k, spacing: 6, maxW: 820, glow: ['rgba(0,0,0,.95)', 18] });
  text(c, num, 500, 556, '700 116px Poppins', col, { alpha: k, spacing: 1, maxW: 840, glow: ['rgba(0,0,0,.95)', 34] });
  if (sub) text(c, sub, 500, 648, '500 36px Poppins', CREAM, { alpha: k, maxW: 820, glow: ['rgba(0,0,0,.95)', 18] });
}
// a real photograph, as a print laid over the flight; view = the part of the picture shown [x, y, w] (its height follows the print)
function printed(c, img, view, x, y, w, h, t, a, b, rot, credit, over) {
  const k = fadeWin(t, a, b, .2), z = popK(t - a); if (k <= 0 || z <= .01) return;
  c.save(); c.fillStyle = `rgba(4,6,14,${.62 * k})`; c.fillRect(0, 0, W, H); c.globalAlpha = k; c.translate(x, y); c.rotate(rot); c.scale(z, z);
  c.save(); c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 46; c.shadowOffsetY = 18; c.fillStyle = '#FBF6EA'; c.fillRect(-w / 2 - 14, -h / 2 - 14, w + 28, h + 66); c.restore();
  c.save(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip(); const s = w / view[2]; c.translate(-w / 2, -h / 2); c.scale(s, s); c.translate(-view[0], -view[1]); if (over) over(c); c.drawImage(img, 0, 0); if (over) over(c, 1); c.restore();
  text(c, credit, 0, h / 2 + 26, '500 23px Poppins', '#4A4034', { maxW: w }); c.restore();
}
const mixView = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

SHOTS.push({ a: 0, b: TL.CARD + .4, draw(c, u, t) {
  flightPlate(c, t);
  // 1 the statue: the question, then the photograph that proves it
  if (t < TL.HOOK_E + .3) band(c, 380, 880, .30 * (1 - seg(t, TL.HOOK_E, TL.HOOK_E + .3)));
  printed(c, STATUE, mixView([0, 60, 1100], [70, 110, 960], ease(seg(t, TL.REAL, TL.INDIA))), 480, 850, 620, 850, t, TL.REAL - .08, TL.INDIA - .16, -.022, 'Real photo: Kenneth Lu, CC BY 2.0');
  { const k = fadeWin(t, TL.REAL + .35, TL.INDIA - .16, .15); if (k > 0) { c.save(); c.translate(690, 470); c.rotate(.07); const z = popK(t - TL.REAL - .35); c.scale(z, z); c.globalAlpha = k; c.fillStyle = '#C8301C'; c.fillRect(-132, -36, 264, 72); c.restore(); c.save(); c.translate(690, 470); c.rotate(.07); text(c, 'REAL PHOTO', 0, 2, '700 36px Poppins', '#FFFFFF', { alpha: k, pop: t - TL.REAL - .35, spacing: 1 }); c.restore(); } }
  srcTag(c, 'A VERSE BY ADI SHANKARA, IN SANSKRIT', t, TL.INDIA + .15, TL.WHY - .1, 452);
  if (t > TL.INDIA - .2 && t < TL.DIVE + .5) band(c, 1230, 1560, .42);
  // 2 down
  { const m = Math.round(100 * ease(seg(t, TL.DIVE + .25, TL.TUN - .02))); reading(c, 'DEPTH', `−${m} m`, '', t, TL.DIVE + .15, TL.TUN + .55, ICE); }
  // 3 the machine
  reading(c, 'LARGE HADRON COLLIDER', '27 km', 'a ring under Switzerland and France', t, TL.KM - .1, TL.MAG - .22, GOLD);
  reading(c, 'THE MAGNETS', '−271.3 °C', 'outer space: about −270 °C', t, TL.MAG + .1, TL.TUN_E - .05, ICE);
  if (inShot(t, TL.TUN, TL.HIT)) band(c, 1230, 1560, .40 * (1 - fadeWin(t, TL.PIPE - .5, TL.PIPE + .4, .2)));
  plateFlash(c, t, TL.PIPE - .04, '225,240,255', .5, 7);
  reading(c, 'PROTON SPEED', '99.999999%', 'of the speed of light', t, TL.LIGHT - .15, TL.LAPS - .32, GOLD);
  plateFlash(c, t, TL.MAP - .02, '225,240,255', .45, 7);
  { const n = Math.round(11245 * easeOut(seg(t, TL.LAPS, TL.SECOND + .1))); reading(c, 'LAPS IN ONE SECOND', n.toLocaleString('en-US'), '', t, TL.LAPS - .05, TL.INTO - .1, GOLD); }
  // 4 the crash
  plateFlash(c, t, TL.HIT, '255,246,226', .95, 3.4);
  if (inShot(t, TL.HIT + .8, TL.TURN)) band(c, 1240, 1560, .45);
  // 5 his hands
  if (inShot(t, TL.TURN, TL.CHOLA - .2)) band(c, 1230, 1560, .50);
  srcTag(c, 'UNMAI VILAKKAM, VERSE 36', t, TL.DRUM, TL.FOOT_E + .3, 446);
  pin3d(c, 'IGNORANCE', 'the dwarf under his foot', trackAt('dwarf', t), t, TL.FOOT + .1, TL.FREE - .12, -1, { len: 60, rise: 95, w: 150, font: '700 38px Cinzel' });
  // 6 the real bronze
  if (inShot(t, TL.CHOLA, TL.BUT + .4)) band(c, 1230, 1560, .40);
  { const k = fadeWin(t, TL.CHOLA + .5, TL.CHOLA_E + .25, .25); if (k > 0) { band(c, 380, 640, .5 * k); text(c, '3D SCAN OF A REAL CHOLA BRONZE', 500, 466, '700 36px Poppins', GOLD, { alpha: k, spacing: 2, maxW: 830, glow: ['rgba(0,0,0,.95)', 18] }); text(c, 'Tamil Nadu, 11th century · Cleveland Museum of Art', 500, 520, '500 30px Poppins', CREAM, { alpha: k, maxW: 830, glow: ['rgba(0,0,0,.95)', 16] }); } }
  if (inShot(t, TL.BUT + .4, TL.PLAQ)) band(c, 1230, 1560, .40);
  // 7 the sign beside the statue: the whole sign, then the line, lit as it is read
  const mark = (x0, y0, x1, y1, k) => cc => { if (k <= 0) return; cc.save(); cc.globalCompositeOperation = 'multiply'; cc.fillStyle = '#FFD23C'; const x = lerp(x0, x1, k), y = lerp(y0, y1, k); cc.beginPath(); cc.moveTo(x0, y0 - 14); cc.lineTo(x, y - 14); cc.lineTo(x, y + 15); cc.lineTo(x0, y0 + 15); cc.fill(); cc.restore(); };
  printed(c, SIGN, mixView([0, 30, 900], [84, 560, 672], easeIO(seg(t, TL.QUOTE - 1.05, TL.QUOTE - .05))), 480, 845, 780, 830, t, TL.PLAQ + .05, TL.PLAQ_E + .38, .012, 'The real sign at CERN. Photo: Peacearth, CC BY-SA 4.0',
    (cc, top) => { if (!top) return; mark(300, 911, 730, 927, seg(t, TL.QUOTE - .05, TL.SDANCE + .35))(cc); mark(106, 937, 474, 947, seg(t, TL.SDANCE + .35, TL.PLAQ_E - .15))(cc); });
  // 8 the ask
  if (t > TL.PLAQ_E + .3) band(c, 1230, 1560, .42);
  { const j = t - TL.HAR + .08, k = fadeWin(t, TL.HAR - .08, TL.CARD + .4, .15); if (k > 0) { const z = 1 + .022 * j; c.save(); c.translate(500, 560); c.scale(z, z); c.translate(-500, -560); text(c, 'हर हर महादेव', 500, 560, `146px ${DEVA}`, GOLD, { alpha: k, pop: j, maxW: 850, glow: ['rgba(30,8,0,.95)', 44] }); c.restore(); } }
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
  text(c, 'for more science and Hinduism', X, 1450, '500 34px Poppins', CREAM, { pop: t - TL.FOLLOW - .75, maxW: 860 });
}
SHOTS.push({ a: TL.CARD, b: TL.END + 1, xf: .35, draw(c, u, t) { cardNine(c, u, t); } });
