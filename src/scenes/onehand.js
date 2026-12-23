// onehand.js: "This ONE salute wipes out every GOOD thing you've ever done." (ad 162). The picture is rendered in Blender (blender/onehand.py →
// out/onehand_plates/p<frame>.jpg); this page lays each plate down and draws the 2D layer: captions, sources, the verse, the years, the ask, the ₹999
// card. Facts (STORYBOARD.md): Vishnu Smriti as quoted in Haribhakti Vilasa 8.389, 8.388; Bhagavata 8.2.27–29, 8.3.31–33.
LOOK.bloom = .06; LOOK.vignette = .42; LOOK.grain = .04;
const CAPY = 1415, HOOK_Y = 1330, GOLD = '#F4C46A', CREAM = '#FFF3DC', DEVA = '"Tiro Devanagari Sanskrit"';
say(-1, TL.S2, "This *ONE* salute wipes out | every *GOOD* thing | you've ever done.", { at: Array(11).fill(-1), y: HOOK_Y, size: 68 });
// the same words, broken where they fit; "gone." joins the line it answers, so BIRTH has time to be read
const BREAK = { 'And raised the only thing | he had. His *TRUNK.*': 'And raised | the only thing he had. | His *TRUNK.*' };
const CAPS = VO.caps.filter(k => k.id !== 'hook').map(k => ({ ...k, text: BREAK[k.text] || k.text })), GI = CAPS.findIndex(k => k.text === '*gone.*');
CAPS.splice(GI - 1, 2, { ...CAPS[GI - 1], text: 'All the good | you\'ve done | since *BIRTH...* *gone.*', at: [...CAPS[GI - 1].at, ...CAPS[GI].at], b: CAPS[GI].b });
CAPS.forEach(k => say(k.a, k.b, k.text, { y: k.y ?? CAPY, at: k.at }));
plates(window.PLATE_DIR || 'out/onehand_plates', TL.CARD);
const inShot = (t, a, b) => t >= a - 1e-6 && t < b - 1e-6;
function verse(c, txt, y, t, a, b, size, sub) {
  const k = fadeWin(t, a, b, .25); if (k <= 0) return;
  text(c, txt, 540, y, `${size}px ${DEVA}`, '#FFE9BC', { alpha: k, glow: ['rgba(8,6,20,.95)', 24], maxW: 900 });
  if (sub) text(c, sub, 540, y + size * .95, 'italic 40px Marcellus', CREAM, { alpha: k, glow: ['rgba(0,0,0,.95)', 16], maxW: 860 });
}
// the two answers: big pills, lit as they are said
function pill(c, name, x, y, t, at, on, off) {
  const k = seg(t, at, at + .18); if (k <= 0) return; const lit = seg(t, on - .06, on + .08) * (1 - seg(t, off, off + .2)), z = popK(t - at) * (1 + .12 * lit * Math.exp(-Math.max(0, t - on) * 5));
  c.save(); c.translate(x, y); c.scale(z, z); c.globalAlpha = k; c.fillStyle = lit > .5 ? GOLD : 'rgba(10,8,18,.82)'; c.strokeStyle = GOLD; c.lineWidth = 5; c.shadowColor = lit > .5 ? 'rgba(244,196,106,.8)' : 'rgba(0,0,0,.6)'; c.shadowBlur = 30; c.beginPath(); c.roundRect(-170, -66, 340, 132, 66); c.fill(); c.stroke(); c.restore();
  text(c, name, x, y + 4, '700 80px Poppins', lit > .5 ? '#2A1206' : '#FFFFFF', { alpha: k });
}
SHOTS.push({ a: 0, b: TL.CARD + .4, draw(c, u, t) {
  drawPlate(c);
  if (t < TL.S2) band(c, HOOK_Y - 190, HOOK_Y + 200, .55);
  else if (t < TL.S11) band(c, 1280, 1560, inShot(t, TL.S3, TL.S4) ? .30 : .46);
  // 3 the verse
  if (inShot(t, TL.S3, TL.S4)) band(c, 340, 780, .16);
  srcTag(c, 'VISHNU SMRITI · quoted in Haribhakti Vilasa 8.389', t, TL.VERSE + .1, TL.S4, 458);
  verse(c, 'जन्मप्रभृति यत् किञ्चित् … सर्वं तन् निष्फलं याति', 556, t, TL.ALL - .1, TL.S3B, 52, 'whatever he did since birth, all of it bears no fruit');
  verse(c, 'एकहस्ताभिवादनात्', 548, t, TL.S3B + .1, TL.S4, 80, 'by saluting with one hand');
  // 4 the verse before it
  srcTag(c, 'HARIBHAKTI VILASA 8.388 · from the Padma Purana', t, TL.S4B + .45, TL.S5, 458);
  // 5, 6 Gajendra
  srcTag(c, 'BHAGAVATA PURANA 8.2–8.3', t, TL.S5B + .1, TL.S6, 458);
  if (inShot(t, TL.S6B, TL.S6C)) { const k = seg(t, TL.S6B + .1, TL.S6C - .35), n = Math.max(1, Math.round(1000 * k * k)); band(c, 400, 720, .34); text(c, n.toLocaleString('en-IN'), 540, 540, '700 150px Cinzel', GOLD, { glow: ['rgba(8,6,20,.95)', 34] }); text(c, n === 1 ? 'YEAR' : 'YEARS', 540, 648, '700 56px Cinzel', CREAM, { spacing: 10, glow: ['rgba(8,6,20,.95)', 20] }); }
  // 7 the trunk goes up
  srcTag(c, 'BHAGAVATA 8.3.32', t, TL.S7 + .15, TL.S7B, 458);
  // 8 Vishnu
  if (inShot(t, TL.S8, TL.S8B)) plateFlash(c, t, TL.VISHNU, '255,224,160', .40, 3.4);
  if (inShot(t, TL.S8B, TL.S8C)) plateFlash(c, t, TL.DOWN, '255,224,160', .16, 5);
  if (inShot(t, TL.S8C, TL.S9)) plateFlash(c, t, TL.OUT, '255,224,160', .22, 4);
  srcTag(c, 'BHAGAVATA 8.3.31–33', t, TL.VISHNU + .5, TL.S8B, 1285);
  // 9 one word for a hand and a trunk
  if (inShot(t, TL.S9, TL.S9B)) band(c, 330, 760, .24);
  verse(c, 'कर', 500, t, TL.S9 + .35, TL.S9B, 132, 'kara: Sanskrit for a hand, and for a trunk');
  // 10 the lamps come back
  if (inShot(t, TL.S10C, TL.S11)) plateFlash(c, t, TL.BOTH, '255,206,130', .22, 3);
  // 11 the ask
  if (t >= TL.S11) { band(c, 1080, 1580, .66); pill(c, 'ONE', 330, 1210, t, TL.S11 + .30, TL.AONE, TL.ATWO - .10); pill(c, 'TWO', 740, 1210, t, TL.S11 + .44, TL.ATWO, TL.ASK_E + .35);
    text(c, 'COMMENT  1  OR  2', 540, 1420, '700 76px Cinzel', GOLD, { pop: t - VO.caps[VO.caps.length - 1].b - .02, spacing: 3, maxW: 900, glow: ['rgba(8,6,20,.95)', 30] }); }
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
