// khoon1.js: "ख़ून की गवाह · भाग 1" (Witness in Blood, part 1), a Hindi horror-comedy thriller told by a mosquito, for @crimes.lenore
// (reel/khoon-1). The picture is rendered in Blender (blender/khoon1.py → out/khoon1_plates, 24 fps); this page lays each plate down and
// draws the 2D layer: the captions a chunk at a time (white, the key word yellow), what the humans hear, the jolts, the follow card.
// The story is fiction. See STORYBOARD.md for the planted clues.
LOOK.bloom = .06; LOOK.vignette = .38; LOOK.grain = .05;
const CAPY = 1405, YEL = '#FFD23F', RED = '#FF4A3D', WHITE = '#FFFFFF', END = 56.4, CLAP = 38.2, ZAP = 52.36;
const LINES = VO.lines;
const JOLTS = [[12.42, 7], [25.24, 9], [CLAP, 26], [44.7, 6], [45.2, 6], [45.7, 6], [50.22, 5], [ZAP, 24]];

plates(new URLSearchParams(location.search).get('plates') || 'out/khoon1_plates', END - 1 / 24, 24);
VO.caps[0].a = -1;   // frame 0 is a finished picture: the hook caption is already up

// a caption chunk: one or two lines, centred, popping in; *word* in yellow
function chunk(c, k, t) {
  const vis = Math.min(seg(t, k.a, k.a + .1), 1 - seg(t, k.b - .12, k.b)); if (vis <= 0) return;
  const size = k.text.length > 34 ? 74 : 88, lines = k.text.split(' | ').map(() => []); let hi = false;
  k.text.split(' | ').forEach((l, li) => l.split(/\s+/).filter(Boolean).forEach(w => { const n = (w.match(/\*/g) || []).length, was = hi; if (n % 2) hi = !hi; lines[li].push({ txt: w.replace(/\*/g, ''), hi: was || n > 0 }); }));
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
      c.strokeText(w.txt, x, y); c.shadowBlur = 0; c.fillStyle = w.hi ? YEL : WHITE; c.fillText(w.txt, x, y); x += w.w + sp;
    }
  });
  c.restore();
}

SHOTS.push({ a: 0, b: END + 1, draw(c, u, t) {
  let dx = 0, dy = 0;
  for (const [k, a0] of JOLTS) { const e = t - k; if (e > 0 && e < .4) { const a = Math.exp(-e * 12); dx += Math.sin(e * 85) * a0 * a; dy += Math.cos(e * 70) * a0 * .7 * a; } }
  c.save(); c.translate(540 + dx, 960 + dy); c.scale(1.03, 1.03); c.translate(-540, -960); drawPlate(c); c.restore();
  // the title, small, over the first shot
  const pa = 1 - seg(t, 2.3, 2.5);
  if (pa > 0) { c.save(); c.globalAlpha = pa; c.font = '700 40px Poppins'; const s = 'ख़ून की गवाह · भाग 1', w = c.measureText(s).width + 64; c.fillStyle = 'rgba(10,6,8,.72)'; c.beginPath(); c.roundRect(540 - w / 2, 428, w, 74, 37); c.fill(); c.lineWidth = 2.5; c.strokeStyle = YEL; c.stroke(); c.restore(); text(c, s, 540, 466, '700 40px Poppins', YEL, { alpha: pa }); }
  for (const k of VO.caps) if (t >= k.a && t <= Math.min(k.b, 54.72)) chunk(c, { ...k, b: Math.min(k.b, 54.72) }, t);
  // what the humans hear when she screams "murder"
  if (t > 37.42 && t < CLAP) text(c, 'भिन्न्न्न…', 540 + 5 * Math.sin(t * 60), CAPY + 4 * Math.sin(t * 77), '800 104px Poppins', WHITE, { pop: t - 37.42, glow: ['rgba(0,0,0,.95)', 26] });
  if (t >= CLAP && t < 38.95) text(c, 'चट!', 540, CAPY, '800 170px Poppins', RED, { pop: t - CLAP + .06, glow: ['rgba(0,0,0,.95)', 30] });
  // the spark
  const z = t - ZAP; if (z > -.045 && z < .5) { c.fillStyle = `rgba(225,235,255,${z < .04 ? 1 : Math.exp(-(z - .04) * 9)})`; c.fillRect(0, 0, W, H); }
  const fa = 54.6;
  if (t > fa) {
    const g = c.createLinearGradient(0, 960, 0, 1480); g.addColorStop(0, 'rgba(4,6,16,0)'); g.addColorStop(.35, 'rgba(4,6,16,.62)'); g.addColorStop(.75, 'rgba(4,6,16,.5)'); g.addColorStop(1, 'rgba(4,6,16,0)'); c.save(); c.globalAlpha = seg(t, fa, fa + .2); c.fillStyle = g; c.fillRect(0, 960, W, 520); c.restore();
    text(c, 'भाग 2 के लिए', 540, 1082, '700 76px Poppins', WHITE, { pop: t - fa, glow: ['rgba(0,0,0,.95)', 22] });
    text(c, 'FOLLOW करो', 540, 1200, '800 132px Poppins', YEL, { pop: t - fa - .2, glow: ['rgba(0,0,0,.95)', 28] });
    text(c, '@crimes.lenore', 540, 1302, '700 54px Poppins', WHITE, { pop: t - fa - .4, glow: ['rgba(0,0,0,.95)', 20] });
  }
} });
