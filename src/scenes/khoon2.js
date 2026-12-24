// khoon2.js: "ख़ून की गवाह · भाग 2" (Witness in Blood, part 2), a Hindi horror-comedy thriller told by a mosquito, for @crimes.lenore
// (reel/khoon-2). The picture is rendered in Blender (blender/khoon2.py → out/khoon2_plates, 24 fps); this page lays each plate down and
// draws the 2D layer: the captions a chunk at a time (white, the key word yellow), the suspect counter, the stamps, the family photo, the breath
// count, the follow card. The story is fiction. See STORYBOARD.md for the planted clues.
LOOK.bloom = .06; LOOK.vignette = .38; LOOK.grain = .05;
const CAPY = 1405, YEL = '#FFD23F', RED = '#FF4A3D', GRN = '#59E08B', WHITE = '#FFFFFF', END = 63, HIT = 6.62, DEAD = 7.2, FLASH = 14.25, OFF = 42.35, SIX = 55.56;
const LINES = VO.lines;
const JOLTS = [[HIT, 16], [30.76, 20], [33.93, 8], [38.97, 5], [OFF, 7], [SIX, 14], [57.1, 5]];
// the suspects: counter in, counter out, the stamp
const SUS = [[20.75, 23.05, 22.62], [23.05, 26.3, 25.82], [26.3, 29.85, 29.36], [29.85, 34.12, 33.42], [34.12, 41.5, 40.95]];
// where each breath rises on the fan's-eye shot (g1), in the order she counts them
const NUM = [[330, 520], [250, 1090], [510, 1560], [860, 1130], [880, 640]], NUM6 = [540, 330];

plates(new URLSearchParams(location.search).get('plates') || 'out/khoon2_plates', END - 1 / 24, 24);
VO.caps[0].a = -1;   // frame 0 is a finished picture: the hook caption is already up

// a caption chunk: one or two lines, centred, popping in; *word* in yellow
function chunk(c, k, t) {
  const vis = Math.min(seg(t, k.a, k.a + .1), 1 - seg(t, k.b - .12, k.b)); if (vis <= 0) return;
  const fam = k.a > 12 && k.a < 14, size = fam ? 72 : k.text.length > 34 ? 74 : 88; let hi = false;   // the family portrait: smaller and lower, off her face
  // a chunk with no break of its own is cut in two where the halves come out most even, if it would leave the safe band
  let src = k.text; c.save(); c.font = `800 ${size}px Poppins`; const wd = s => c.measureText(s.replace(/\*/g, '')).width;
  if (!src.includes(' | ') && wd(src) > 800) { const w = src.split(/\s+/); let best = 1, bw = 1e9; for (let i = 1; i < w.length; i++) { const m = Math.max(wd(w.slice(0, i).join(' ')), wd(w.slice(i).join(' '))); if (m < bw) { bw = m; best = i; } } src = w.slice(0, best).join(' ') + ' | ' + w.slice(best).join(' '); } c.restore();
  const lines = src.split(' | ').map(() => []);
  src.split(' | ').forEach((l, li) => l.split(/\s+/).filter(Boolean).forEach(w => { const n = (w.match(/\*/g) || []).length, was = hi; if (n % 2) hi = !hi; lines[li].push({ txt: w.replace(/\*/g, ''), hi: was || n > 0 }); }));
  const pop = popK(t - k.a + .02), lh = size * 1.3;
  c.save(); c.translate(540, fam ? 1448 : CAPY); c.scale(pop, pop); c.globalAlpha = vis;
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
function pill(c, s, y, a, font = '700 40px Poppins') {
  if (a <= 0) return; c.save(); c.globalAlpha = a; c.font = font; const w = c.measureText(s).width + 64; c.fillStyle = 'rgba(10,6,8,.72)'; c.beginPath(); c.roundRect(540 - w / 2, y - 38, w, 76, 38); c.fill(); c.lineWidth = 2.5; c.strokeStyle = YEL; c.stroke(); c.restore(); text(c, s, 540, y + 1, font, YEL, { alpha: a });
}
// a rubber stamp: it lands big, and stays a little crooked
function stamp(c, s, x, y, e, col) {
  if (e < 0) return; const k = 1 + 1.3 * Math.pow(1 - Math.min(1, e / .11), 2); c.save(); c.translate(x, y); c.rotate(-.13); c.scale(k, k); c.globalAlpha = Math.min(1, e / .06); c.font = '800 78px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(s).width + 70;
  c.fillStyle = 'rgba(6,18,12,.62)'; c.beginPath(); c.roundRect(-w / 2, -66, w, 132, 16); c.fill(); c.lineWidth = 7; c.strokeStyle = col; c.stroke(); c.fillStyle = col; c.fillText(s, 0, 6); c.restore();
}

SHOTS.push({ a: 0, b: END + 1, draw(c, u, t) {
  let dx = 0, dy = 0;
  for (const [k, a0] of JOLTS) { const e = t - k; if (e > 0 && e < .4) { const a = Math.exp(-e * 12); dx += Math.sin(e * 85) * a0 * a; dy += Math.cos(e * 70) * a0 * .7 * a; } }
  c.save(); c.translate(540 + dx, 960 + dy); c.scale(1.03, 1.03); c.translate(-540, -960); drawPlate(c); c.restore();
  // the title, small, over the first shot; then which suspect this is
  pill(c, 'ख़ून की गवाह · भाग 2', 466, 1 - seg(t, 2.2, 2.35));
  SUS.forEach(([a, b, s], i) => { if (t >= a && t < b) { pill(c, `संदिग्ध ${i + 1}/5`, 466, seg(t, a, a + .1), '700 44px Poppins'); stamp(c, 'बेगुनाह', 540, 610, t - s, GRN); } });
  // the family photograph: a flash, a white border
  const ph = t - FLASH; if (ph > 0 && t < 15) { c.save(); c.strokeStyle = '#F6F1E6'; c.lineWidth = 64; c.strokeRect(20, 20, W - 40, H - 40); c.restore(); c.fillStyle = `rgba(255,250,240,${Math.exp(-ph * 7)})`; c.fillRect(0, 0, W, H); }
  for (const k of VO.caps) if (t >= k.a && t <= k.b && !(k.id === 'racket' && t > DEAD - .04) && !/^n\d/.test(k.id) && !(k.id === 'follow' && t > 61.05)) chunk(c, { ...k, b: k.id === 'follow' ? Math.min(k.b, 61.05) : k.id === 'racket' ? Math.min(k.b, DEAD - .04) : k.b }, t);
  // one, two, three, four, five ... a number on each breath
  if (t > 50.5 && t < 57.1) {
    for (let i = 0; i < 5; i++) { const e = t - LINES['n' + (i + 1)].a; if (e > -.02) text(c, String(i + 1), NUM[i][0], NUM[i][1], '800 150px Poppins', WHITE, { pop: e + .02, alpha: 1 - seg(t, 54.9, 55.3), glow: ['rgba(0,0,0,.95)', 26] }); }
    const e = t - LINES.n6.a; if (e > -.02) text(c, '6', 540, NUM6[1] + 130, '800 300px Poppins', RED, { pop: e + .02, glow: ['rgba(0,0,0,.95)', 40] });
  }
  // sounds you can read
  if (t > DEAD && t < 7.62) text(c, 'फुस्स…', 540 + 4 * Math.sin(t * 50), CAPY, '800 120px Poppins', WHITE, { pop: t - DEAD, glow: ['rgba(0,0,0,.95)', 26] });
  for (const [h, x, y] of [[22.52, 810, 850], [22.84, 235, 900]]) { const e = t - h; if (e > 0 && e < .42) text(c, 'हिच्च!', x, y - e * 60, '800 92px Poppins', '#FFC24A', { pop: e, alpha: 1 - seg(e, .3, .42), glow: ['rgba(0,0,0,.95)', 22] }); }
  if (t > 32.9 && t < 33.9) for (let i = 0; i < 3; i++) { const e = t - 32.95 - i * .26; if (e > 0) text(c, 'Z', 690 + i * 62 + 10 * Math.sin(e * 5), 830 - i * 80 - e * 40, `800 ${64 + i * 22}px Poppins`, '#A9B8FF', { pop: e, glow: ['rgba(0,0,0,.9)', 18] }); }
  // the racket strikes; the bitter taste
  for (const [z0, col, k0] of [[HIT, '225,235,255', 9], [30.75, '255,60,40', 7]]) { const z = t - z0; if (z > -.04 && z < .5) { c.fillStyle = `rgba(${col},${(z < .04 ? 1 : Math.exp(-(z - .04) * k0)) * (z0 === HIT ? 1 : .55)})`; c.fillRect(0, 0, W, H); } }
  const fa = 61.1;
  if (t > fa) {
    const g = c.createLinearGradient(0, 1080, 0, 1660); g.addColorStop(0, 'rgba(4,6,16,0)'); g.addColorStop(.42, 'rgba(4,6,16,.62)'); g.addColorStop(.62, 'rgba(4,6,16,.58)'); g.addColorStop(1, 'rgba(4,6,16,0)'); c.save(); c.globalAlpha = seg(t, fa, fa + .2); c.fillStyle = g; c.fillRect(0, 1080, W, 580); c.restore();
    text(c, 'भाग 3 के लिए', 540, 1236, '700 76px Poppins', WHITE, { pop: t - fa, glow: ['rgba(0,0,0,.95)', 22] });
    text(c, 'FOLLOW करो', 540, 1350, '800 132px Poppins', YEL, { pop: t - fa - .15, glow: ['rgba(0,0,0,.95)', 28] });
    text(c, '@crimes.lenore', 540, 1448, '700 54px Poppins', WHITE, { pop: t - fa - .3, glow: ['rgba(0,0,0,.95)', 20] });
  }
} });
