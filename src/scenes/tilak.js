// tilak.js: "The FINGER you use for TILAK decides what you GET." (ad 165). The picture is rendered in Blender (blender/tilak.py →
// out/tilak_plates/p<frame>.jpg); this page lays each plate down and draws the 2D layer: captions, the source, the Sanskrit word for each
// gift, the names on the fingers, the card. Facts (STORYBOARD.md): Skanda Purana, Vaishnava Khanda, Margashirsha Mahatmya, chapter 3.
LOOK.bloom = .06; LOOK.vignette = .40; LOOK.grain = .04;
const CAPY = 1420, GOLD = '#F4C46A', CREAM = '#FFF3DC', DEVA = '"Tiro Devanagari Sanskrit"';
const inShot = (t, a, b) => t >= a - 1e-6 && t < b - 1e-6;
const BREAKS = { 'The SKANDA PURANA': 'The *SKANDA PURANA* | gives *FOUR* of | these fingers', 'So the next': 'So the next time | someone puts a | *tilak* on you...' };      // the same words, broken where they fit
VO.caps.forEach(k => {
  const plain = k.text.replace(/[*|]/g, '').replace(/\s+/g, ' '), br = Object.keys(BREAKS).find(b => plain.startsWith(b)); if (br) k = { ...k, text: BREAKS[br] };
  const cut = [TL.S3, TL.S4, TL.S5, TL.S6, TL.S7, TL.S8, TL.S9, TL.S10].find(x => x > k.at[k.at.length - 1] && x < k.b); if (cut) k = { ...k, b: cut - 1 / 24 };      // no caption hangs over a cut
  if (k.id === 'hook') say(-1, TL.S2, k.text, { at: k.at.map(() => -1), y: 1335, size: 64 });              // frame 0: the whole hook is up and lit
  else if (k.id === 'idx') say(k.a, k.b, 'And the | finger we | *POINT* at | people with?', { at: k.at, y: 830, size: 62 });   // in the middle of the pointing hands: they point at the words, and at you
  else say(k.a, k.b, k.text, { y: CAPY, at: k.at });
});
plates(window.PLATE_DIR || 'out/tilak_plates', TL.CARD);

// a gift: the verse's own word for it, large, with the finger's name over it
function gift(c, word, finger, t, at, b, x = 540, y = 640, size = 150) {
  const k = fadeWin(t, at, b, .16); if (k <= 0) return; const z = 1 + .05 * seg(t, at, b);
  c.save(); c.translate(x, y); c.scale(z, z); c.translate(-x, -y);
  const g = c.createRadialGradient(x, y - 20, 0, x, y - 20, 250); g.addColorStop(0, `rgba(10,6,2,${.55 * k})`); g.addColorStop(1, 'rgba(10,6,2,0)'); c.fillStyle = g; c.fillRect(x - 260, y - 280, 520, 520);
  text(c, finger, x, y - size * .80, '700 34px Poppins', CREAM, { alpha: k, spacing: 7, glow: ['rgba(0,0,0,.95)', 18] });
  text(c, word, x, y, `${size}px ${DEVA}`, GOLD, { alpha: k, pop: t - at, glow: ['rgba(20,10,0,.92)', 38] }); c.restore();
}
// a name beside a fingertip: a leader and a pill, side -1 left, 1 right
function tag(c, name, p, t, at, b, dx, dy, on = 1) {
  const k = fadeWin(t, at, b, .14); if (k <= 0 || !p) return; const x = p[0] + dx, y = p[1] + dy, z = popK(t - at);
  c.save(); c.globalAlpha = k; c.strokeStyle = GOLD; c.lineWidth = 4; c.lineCap = 'round'; c.setLineDash([2, 11]); c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 8; c.beginPath(); c.moveTo(p[0] + dx * .16, p[1] + dy * .30); c.lineTo(x, y); c.stroke(); c.restore();
  c.save(); c.font = '700 38px Poppins'; c.letterSpacing = '3px'; const w = c.measureText(name).width + 52; c.translate(x, y); c.scale(z, z); c.globalAlpha = k; c.fillStyle = on ? GOLD : 'rgba(10,8,18,.82)'; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 20; c.beginPath(); c.roundRect(-w / 2, -36, w, 72, 36); c.fill(); c.restore();
  text(c, name, x, y + 2, '700 38px Poppins', '#2A1206', { alpha: k, pop: t - at, spacing: 3 });
}
function verse(c, lines, t, a, b, y, size) { const k = fadeWin(t, a, b, .25); if (k > 0) lines.forEach((s, i) => text(c, s, 520, y + i * size * 1.42, `${size}px ${DEVA}`, '#FFE9BC', { alpha: k, glow: ['rgba(8,6,20,.95)', 22], maxW: 800 })); }
const NAMES = [['RING', 'ring', -150, -86], ['MIDDLE', 'middle', 10, -112], ['THUMB', 'thumb', 60, -104], ['INDEX', 'index', 172, -70]];

SHOTS.push({ a: 0, b: TL.CARD + .4, draw(c, u, t) {
  drawPlate(c);
  // 1 the hook
  if (inShot(t, 0, TL.S2)) band(c, 1120, 1580, .52);
  // 2 look at your hand: the purana, its verse, the four fingers
  if (inShot(t, TL.S2, TL.S3)) { band(c, 1290, 1570, .55); band(c, 330, 700, .62 * fadeWin(t, TL.SKANDA - .2, TL.S3 + .3)); }
  srcTag(c, 'SKANDA PURĀṆA · MĀRGAŚĪRṢA, CH. 3', t, TL.SKANDA - .1, TL.S3, 440);
  verse(c, ['अनामिका शांतिदोक्ता मध्यमाऽऽयुष्करी भवेत् ।', 'अंगुष्ठः पुष्टिदः प्रोक्तस्तर्जनी मोक्षदायिनी ॥'], t, TL.SKANDA + .25, TL.S3, 526, 46);
  // 3-7 the gifts
  if (inShot(t, TL.S3, TL.S6)) band(c, 1290, 1570, .48);
  gift(c, 'शांति', 'RING FINGER', t, TL.PEACE - .10, TL.S4, 240, 690, 136);
  gift(c, 'आयुष्', 'MIDDLE FINGER', t, TL.LONG - .06, TL.S5, 240, 560, 136);
  gift(c, 'पुष्टि', 'THUMB', t, TL.NOUR + .22, TL.S6, 236, 575, 136);
  if (inShot(t, TL.S7, TL.S8)) { plateFlash(c, t, TL.MOKSHA - .04, '255,214,140', .20, 5); band(c, 1290, 1570, .62); }
  gift(c, 'मोक्ष', 'INDEX FINGER', t, TL.MOKSHA - .02, TL.S8, 540, 600);
  // 8 the clay of Dwarka
  if (inShot(t, TL.S8, TL.S9)) band(c, 1290, 1570, .60);
  srcTag(c, 'GOPĪCHANDANA · CLAY FROM DVĀRAKĀ', t, TL.GOPI - .1, TL.S9, 450);
  // 9 her finger, and the touch
  if (inShot(t, TL.S9, TL.S10)) { band(c, 1290, 1570, .60); const k = Math.max(0, t - TL.WISH - .14); if (k > 0) { glow(c, 540, 330, 1100, '#FFC46A', .55 * Math.exp(-k * 1.6), 'screen'); motes(c, { n: 44, seed: 33, box: [80, 200, 1000, 1300], r: 3.6, col: '#FFDC92', a: .9 * Math.exp(-k * .8), vx: 4, vy: 40, t }); } }
  // 10 the ask
  if (t >= TL.S10) { band(c, 1180, 1580, .60); NAMES.forEach(([n, k, dx, dy], i) => tag(c, n, trackAt(k + '10', t), t, TL.ASK + .12 + i * .26, TL.CARD + .6, dx, dy));
    text(c, 'COMMENT YOUR ANSWER', 520, 1420, '700 58px Cinzel', GOLD, { pop: t - TL.ASK_E - .34, spacing: 3, glow: ['rgba(8,6,20,.95)', 30], maxW: 820 }); }
} });

// ---------- the card: all nine books, no price (the ₹999 sale ends on 31 December; this posts on 1 January) ----------
function cardNine(c, u, t) {
  sky(c, [[0, '#04100E'], [900, '#0F2A27'], [1920, '#050E0C']]); glow(c, 470, 950, 760, '#2E5F5A', .55, 'screen');
  motes(c, { n: 60, seed: 61, box: [-50, 300, W + 50, 1900], r: 3, col: '#F4C46A', a: .6, vx: 6, vy: -26, t });
  const X = 470, pk = d => u - d;
  picture(c, PICS.logo, X, 476, 116, 116, { pop: pk(.15), r: 58 });
  text(c, 'NAVADURGA BOOKS', X, 592, '700 62px Cinzel', GOLD, { pop: pk(.3), glow: ['rgba(244,196,106,.5)', 26], spacing: 3, maxW: 860 });
  for (let i = 0; i < 9; i++) picture(c, PICS['book' + (i + 1)], X + (i % 3 - 1) * 172, 752 + Math.floor(i / 3) * 172, 152, 152, { rot: (hash(i + 4) - .5) * .08 + Math.sin(t * 1.2 + i) * .006, pop: pk(.45 + i * .05), r: 8, shadow: 18 });
  text(c, 'All 9 books are out now', X, 1218, '700 46px Poppins', '#FFFFFF', { pop: pk(1.0), maxW: 860 });
  const k = popK(pk(1.25)) * (1 + .03 * Math.max(0, Math.sin(t * 5)));
  if (k > .01) { c.save(); c.translate(X, 1304); c.scale(k, k); c.fillStyle = '#F15A24'; c.shadowColor = 'rgba(241,90,36,.6)'; c.shadowBlur = 30; c.beginPath(); c.roundRect(-220, -44, 440, 88, 44); c.fill(); c.restore(); }
  text(c, 'rishikatha.com', X, 1307, '700 52px Poppins', '#FFFFFF', { pop: pk(1.25) });
  text(c, 'Follow @therishikatha', X, 1402, '700 42px Poppins', GOLD, { pop: pk(1.55), maxW: 860 });
  text(c, 'for the story behind every ritual', X, 1454, '500 36px Poppins', '#CFE3DF', { pop: pk(1.7), maxW: 860 });
}
SHOTS.push({ a: TL.CARD, b: TL.END + 1, xf: .35, draw(c, u, t) { cardNine(c, u, t); } });
