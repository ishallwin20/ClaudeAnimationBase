// ulte2.js: the 2nd cut (48.5 s) of "उल्टे पैर" (Backward Feet), a claymation horror reel in Hindi (reel/chudail-ulte-pair). The picture is
// rendered in Blender (blender/ulte2.py → out/ulte2_plates, 12 fps, on twos like stop-motion); this page lays each plate
// down and draws the 2D layer: the Hindi captions one chunk at a time (white, the key word in yellow; Maa's lines pale
// blue, Dadi's warm), a shake on each knock, a jolt at the reveal, and "भाग 2 के लिए FOLLOW करो" at the end.
// The story is fiction; the folklore it uses (a woman who dies in childbirth returns as a chudail, her feet turned
// backwards) is in Crooke, Popular Religion and Folk-lore of Northern India (1896). See STORYBOARD.md.
LOOK.bloom = .05; LOOK.vignette = .45; LOOK.grain = .07;
const CAPY = 1405, YEL = '#FFD23F', WHITE = '#FFFFFF';
const SPEAKER = { maa1: '#CFF2F8', maa2: '#CFF2F8', maa3: '#CFF2F8', dadi1: '#FFD9A6', dadi2: '#FFD9A6', dadi3: '#FFD9A6' };
const KNOCKS = [7.05, 7.25, 7.45], LINES = VO.lines;

plates('out/ulte2_plates', 48.5 - 10 / 12, 12);
VO.caps[0].a = -1;   // frame 0 is a finished picture: the hook caption is already up

// a caption chunk: one or two lines, centred, popping in; *word* in yellow; dialogue tinted by speaker
function chunk(c, k, t) {
  const vis = Math.min(seg(t, k.a, k.a + .1), 1 - seg(t, k.b - .12, k.b)); if (vis <= 0) return;
  const base = SPEAKER[k.id] || WHITE, size = k.text.length > 34 ? 74 : 88;
  const lines = k.text.split(' | ').map(l => l.split(/\s+/).filter(Boolean).map(w => ({ txt: w.replace(/\*/g, ''), hi: /\*/.test(w) })));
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

SHOTS.push({ a: 0, b: 49, draw(c, u, t) {
  // the knocks shake the frame; the reveal jolts it
  let dx = 0, dy = 0, zoom = 1;
  for (const k of KNOCKS) { const e = t - k; if (e > 0 && e < .25) { const a = Math.exp(-e * 18); dx += Math.sin(e * 90) * 14 * a; dy += Math.cos(e * 70) * 9 * a; } }
  const rv = t - 27.72; if (rv > 0 && rv < .6) { zoom += .05 * Math.exp(-rv * 6); dx += Math.sin(rv * 80) * 8 * Math.exp(-rv * 10); }
  const lt = t - 39.42; if (lt > 0 && lt < 1.6) { dx += Math.sin(lt * 60) * 3 * Math.exp(-lt * 3); }
  c.save(); c.translate(540 + dx, 960 + dy); c.scale(zoom * 1.012, zoom * 1.012); c.translate(-540, -960); drawPlate(c); c.restore();
  // a white flick on the reveal
  plateFlash(c, t, 27.72, '235,240,255', .35, 5);
  // captions (the FOLLOW line is drawn big at the top instead)
  for (const k of VO.caps) if (t >= k.a && t <= k.b && k.id !== 'follow') chunk(c, k, t);
  // भाग 2 के लिए FOLLOW करो: up from its line to the end
  const fa = LINES.follow.a - .1, f = seg(t, fa, fa + .2);
  if (f > 0) {
    text(c, 'भाग 2 के लिए', 540, 520, '700 64px Poppins', WHITE, { pop: t - fa, glow: ['rgba(0,0,0,.95)', 22] });
    text(c, 'FOLLOW करो', 540, 625, '800 120px Poppins', YEL, { pop: t - fa - .25, glow: ['rgba(0,0,0,.95)', 26] });
    text(c, '@therishikatha', 540, 712, '500 34px Poppins', '#E8E8E8', { alpha: seg(t, fa + .6, fa + 1), glow: ['rgba(0,0,0,.95)', 14] });
  }
} });
