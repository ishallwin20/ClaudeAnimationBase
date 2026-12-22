// cine_plates.js: the Blender style's overlay layer (see BLENDER_GUIDE.md). A Blender script renders the picture as
// plates (out/<name>_plates/p<frame>.jpg, frame = round(t * 24)); this file makes cine.js wait for each frame's plate
// and gives the 2D layer that sits over it: labels pinned to 3D points (from the script's --track export), source
// tags, big words, a caption band and flashes. Load it after cine.js, before the scene:
//   plates('out/garbha_plates', TL.CARD);                                  // once, at the top of the scene
//   SHOTS.push({ a: 0, b: TL.CARD + .4, draw(c, u, t) { drawPlate(c); pin3d(c, 'SHIKHARA', 'the peak', trackAt('tower', t), t, 24, 28); } });
const PLATES = { dir: '', fps: 24, last: 0, i: -1, img: null };

// wait for each frame's plate before drawing it; last = the last reel time that has a plate (later frames hold it)
function plates(dir, lastT, fps = 24) {
  Object.assign(PLATES, { dir, fps, last: Math.round(lastT * fps) + 10 });
  const rA = window.renderAt;
  window.PRELOAD = async t => { const i = plateIndex(t); if (PLATES.i !== i) await loadPlate(i); };   // renderSheet waits on it too
  window.renderAt = async (t, ...r) => { await window.PRELOAD(t); return rA(t, ...r); };
  window.LOADS = (window.LOADS || []).concat([loadPlate(0)]);
}
const plateIndex = t => Math.max(0, Math.min(PLATES.last, Math.round(t * PLATES.fps)));
const plateSrc = i => `${PLATES.dir}/p${String(i).padStart(5, '0')}.jpg`;
function loadPlate(i) {
  return new Promise(r => { const im = new Image(); im.onload = () => { PLATES.i = i; PLATES.img = im; r(); }; im.onerror = () => { console.warn('no plate ' + i); r(); }; im.src = plateSrc(i); });
}
function drawPlate(c) { if (PLATES.img) c.drawImage(PLATES.img, 0, 0, W, H); }
// one plate as an image, for a cover: const IMG = plateImage(43.5); ... c.drawImage(IMG, 0, 0, W, H)
function plateImage(t) {
  const im = new Image(); window.LOADS = (window.LOADS || []).concat([new Promise(r => { im.onload = r; im.onerror = r; })]);
  im.src = plateSrc(plateIndex(t)); return im;
}
// where a tracked 3D point is on screen at t: [x, y, depth] (depth <= 0 = behind the camera); TRACK from <name>_track.js
const trackAt = (k, t) => TRACK[k][Math.max(0, Math.min(TRACK[k].length - 1, plateIndex(t)))];

// ---------- the 2D layer ----------
// a dark band that fades out at its edges (behind captions and words; y0..y1)
function band(c, y0, y1, a = .5) {
  const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.3, `rgba(0,0,0,${a})`); g.addColorStop(.7, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0);
}
// 0 -> 1 over d after a, 1 -> 0 over d before b
const fadeWin = (t, a, b, d = .3) => seg(t, a, a + d) * (1 - seg(t, b - d, b));
// a source tag: a dark pill with a gold rim at the top of the safe band ("MAYAMATA, CH. 12")
function srcTag(c, txt, t, a, b, y = 470) {
  const k = fadeWin(t, a, b); if (k <= 0) return;
  c.save(); c.globalAlpha = k; c.font = '500 30px Poppins'; c.letterSpacing = '3px';
  const w = c.measureText(txt).width + 56; c.fillStyle = 'rgba(8,6,4,.62)'; c.beginPath(); c.roundRect(540 - w / 2, y - 27, w, 54, 27); c.fill();
  c.strokeStyle = 'rgba(244,196,106,.65)'; c.lineWidth = 2; c.stroke(); c.restore();
  text(c, txt, 540, y + 1, '500 30px Poppins', '#F8E2B0', { alpha: k, spacing: 3 });
}
// a label pinned to a screen point p = trackAt(k, t): a ring on the point, a leader, a gold title and an italic line.
// side -1 = the label goes left, 1 right; o.len, o.rise shape the leader; o.w = half the title's width
function pin3d(c, title, sub, p, t, a, b, side = 1, o = {}) {
  const k = fadeWin(t, a, b, .25); if (k <= 0 || !p || p[2] <= 0) return;
  const [x, y] = p, lx = x + side * (o.len ?? 150), ly = y - (o.rise ?? 60);
  c.save(); c.globalAlpha = k; c.strokeStyle = 'rgba(255,236,190,.9)'; c.lineWidth = 3; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 8;
  c.beginPath(); c.arc(x, y, 9, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.moveTo(x + side * 9, y - 4); c.lineTo(lx, ly); c.lineTo(lx + side * 40, ly); c.stroke(); c.restore();
  const tx = lx + side * (40 + (o.w ?? 150));
  text(c, title, tx, ly - 18, o.font || '700 46px Cinzel', o.col || '#F4C46A', { alpha: k, pop: t - a, glow: ['rgba(0,0,0,.95)', 18], spacing: 2 });
  if (sub) text(c, sub, tx, ly + 26, 'italic 32px Marcellus', '#FFF3DC', { alpha: k, glow: ['rgba(0,0,0,.95)', 14] });
}
// a big word that pops in, in the upper band (MERU, KAILASA, 25)
function bigWord(c, txt, t, a, b, y = 600, o = {}) {
  const k = fadeWin(t, a, b, .2); if (k <= 0) return;
  text(c, txt, 540, y, o.font || '700 120px Cinzel', o.col || '#F4C46A', { alpha: k, pop: t - a, glow: [o.glow || 'rgba(20,10,0,.9)', 34], spacing: o.spacing ?? 8 });
}
// a flash of light at `at` that decays (rate per second); col 'r,g,b'
function plateFlash(c, t, at, col = '255,226,170', k = .5, rate = 4) {
  const f = t > at ? Math.exp(-(t - at) * rate) : 0;
  if (f > .01) { c.save(); c.fillStyle = `rgba(${col},${k * f})`; c.fillRect(0, 0, W, H); c.restore(); }
}
