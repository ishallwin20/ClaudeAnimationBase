// ulte3.js: "उल्टे पैर · भाग 2" (Backward Feet, part 2), a claymation horror reel in Hindi for @crimes.lenore (reel/ulte-pair-2). The picture
// is rendered in Blender (blender/ulte3.py → out/ulte3_plates, 12 fps); this page lays each plate down and draws the 2D layer: the
// captions a chunk at a time (white, the key word yellow; Maa's lines pale blue, Dadi's warm, Munna's cream), the jolts, the last
// question. The story is fiction; the belief it stands on (a woman who dies in childbirth returns as a churel with her feet turned
// backwards) is in Crooke, Popular Religion and Folk-lore of Northern India (1896). See STORYBOARD.md.
LOOK.bloom = .06; LOOK.vignette = .42; LOOK.grain = .06;
const CAPY = 1405, YEL = '#FFD23F', WHITE = '#FFFFFF', END = 84.5;
const SPEAKER = { maa1: '#CFF2F8', first: '#CFF2F8', alone: '#FFD9A6', one1: '#FFD9A6', alive: '#FFF0C2', why10: '#FFF0C2' };
const LINES = VO.lines;
const JOLTS = [[1.2, 9], [58.42, 7], [58.92, 10], [76.15, 8], [81.25, 8], [82.9, 5]];      // the claw's lunge, the cracks of her ankles, the door shutting, her eyes, her neck

plates('out/ulte3_plates', END - 1 / 12, 12);
VO.caps[0].a = -1;   // frame 0 is a finished picture: the hook caption is already up

// a caption chunk: one or two lines, centred, popping in; *word* in yellow; dialogue tinted by speaker
function chunk(c, k, t) {
  const vis = Math.min(seg(t, k.a, k.a + .1), 1 - seg(t, k.b - .12, k.b)); if (vis <= 0) return;
  const base = SPEAKER[k.id] || WHITE, size = k.text.length > 34 ? 74 : 88;
  const lines = k.text.split(' | ').map(l => l.split(/\s+/).filter(Boolean).map(w => ({ txt: w.replace(/\*/g, ''), hi: /\*/.test(w) })));
  let hi = false; for (const ln of k.text.split(' | ').map(l => l.split(/\s+/).filter(Boolean)).entries()) ln[1].forEach((w, i) => { const s = w.startsWith('*') || /[“”]\*/.test(w), e = /\*[^\*]*$/.test(w) && !(s && w.lastIndexOf('*') === w.indexOf('*')); if (s) hi = true; lines[ln[0]][i].hi = hi; if (e) hi = false; });
  const pop = popK(t - k.a + .02), lh = size * 1.3;
  c.save(); c.translate(540, CAPY); c.scale(pop, pop); c.globalAlpha = vis;
  c.font = `800 ${size}px Poppins`; c.textBaseline = 'middle';
  const sp = c.measureText(' ').width;
  lines.forEach((ln, li) => {
    ln.forEach(w => w.w = c.measureText(w.txt).width);
    const tw = ln.reduce((s, w) => s + w.w, 0) + sp * (ln.length - 1); let x = -tw / 2;
    const y = (li - (lines.length - 1) / 2) * lh;
    for (const w of ln) {
      c.lineJoin = 'round'; c.lineWidth = size * .16; c.strokeStyle = 'rgba(8,4,4,.85)'; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = size * .35;
      c.strokeText(w.txt, x, y); c.shadowBlur = 0;
      c.fillStyle = w.hi ? YEL : base; c.fillText(w.txt, x, y);
      x += w.w + sp;
    }
  });
  c.restore();
}

SHOTS.push({ a: 0, b: END + 1, draw(c, u, t) {
  let dx = 0, dy = 0, zoom = 1;
  for (const [k, a0] of JOLTS) { const e = t - k; if (e > 0 && e < .35) { const a = Math.exp(-e * 13); dx += Math.sin(e * 85) * a0 * a; dy += Math.cos(e * 70) * a0 * .7 * a; } }
  c.save(); c.translate(540 + dx, 960 + dy); c.scale(zoom * 1.012, zoom * 1.012); c.translate(-540, -960); drawPlate(c); c.restore();
  // the part, small, over the first shot
  const pa = 1 - seg(t, 2.25, 2.5);
  if (pa > 0) { c.save(); c.globalAlpha = pa; c.font = '700 40px Poppins'; const s = 'उल्टे पैर · भाग 2', w = c.measureText(s).width + 64; c.fillStyle = 'rgba(10,6,8,.72)'; c.beginPath(); c.roundRect(540 - w / 2, 428, w, 74, 37); c.fill(); c.lineWidth = 2.5; c.strokeStyle = YEL; c.stroke(); c.restore(); text(c, s, 540, 466, '700 40px Poppins', YEL, { alpha: pa }); }
  for (const k of VO.caps) if (t >= k.a && t <= k.b && k.id !== 'follow') chunk(c, k, t);
  // the question for the comments, while the door shuts itself
  const qa = 75.0;
  if (t > qa && t < 77.5) text(c, 'अंदर… या बाहर?', 540, 1405, '800 104px Poppins', YEL, { pop: t - qa, glow: ['rgba(0,0,0,.95)', 26] });
  // a year later: part 3
  const fa = LINES.follow.a - .05;
  if (t > fa) {
    text(c, 'भाग 3 के लिए', 540, 1150, '700 76px Poppins', WHITE, { pop: t - fa, glow: ['rgba(0,0,0,.95)', 22] });
    text(c, 'FOLLOW करो', 540, 1282, '800 132px Poppins', YEL, { pop: t - fa - .55, glow: ['rgba(0,0,0,.95)', 28] });
    text(c, '@crimes.lenore', 540, 1400, '700 54px Poppins', WHITE, { pop: t - fa - .9, glow: ['rgba(0,0,0,.95)', 20] });
  }
} });
