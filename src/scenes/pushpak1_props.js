// pushpak1_props.js: the 2D layer of "Ravana's Pushpak" (ad 111): bands behind captions, big titles, tags pinned to
// the 3D world, source lines, flashes and shakes (the generic ones carried over from ad 110), and the reel's own:
// the yojana rectangle, the manual page.
const GOLD = '#F4C46A', CREAM = '#FFF3DC', EMBER = '#FF9A4A', BLUEL = '#9AD0FF', TAMIL = '"Noto Serif Tamil"';
const at3 = (k, a, b) => a.map((v, i) => lerp(v, b[i], k));
const R_ = (t, a, b) => easeIO(seg(t, a, b));
const bump01 = (x, a, b) => { const m = (a + b) / 2, h = (b - a) / 2; return Math.max(0, 1 - Math.pow((x - m) / h, 2)); };
// a soft dark band behind text (y0..y1), fading at its edges
function band(c, y0, y1, a = .5) {
  if (a <= 0) return; c.save(); const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, 'rgba(4,3,10,0)'); g.addColorStop(.25, `rgba(4,3,10,${a})`); g.addColorStop(.75, `rgba(4,3,10,${a})`); g.addColorStop(1, 'rgba(4,3,10,0)');
  c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0); c.restore();
}
const flashK = (c, t, at, col = '255,236,200', k = .4, rate = 5) => { const f = t > at ? Math.exp(-(t - at) * rate) : 0; if (f > .01) { c.save(); c.fillStyle = `rgba(${col},${k * f})`; c.fillRect(0, 0, W, H); c.restore(); } };
const fadeK = (c, a, col = '0,0,0') => { if (a > .002) { c.save(); c.fillStyle = `rgba(${col},${clamp(a)})`; c.fillRect(0, 0, W, H); c.restore(); } };
// a camera shake after a hit: [dx, dy, roll] in world-ish units scaled by k
const shakeAt = (t, at, k = 1) => { const f = t > at ? Math.exp(-(t - at) * 5) * k : 0; return [f * Math.sin(t * 61), f * Math.cos(t * 47), f * .012 * Math.sin(t * 37)]; };
// a big title over the top band: big words, a small line under them
function topTitle(c, t, at, out, big, small, o = {}) {
  const a = seg(t, at, at + .3) * (1 - seg(t, out, out + .3)); if (a <= 0) return;
  const y = o.y ?? 520;
  band(c, y - 140, y + (small ? 150 : 110), (o.bandA ?? .5) * a);
  text(c, big, 540, y, o.font || '700 96px Cinzel', o.col || GOLD, { pop: t - at, alpha: a, spacing: o.spacing ?? 6, glow: [o.glowCol || 'rgba(255,150,60,.45)', 30], maxW: 980 });
  if (small) text(c, small, 540, y + (o.dy ?? 86), o.sfont || 'italic 42px Marcellus', o.scol || CREAM, { pop: t - at - .15, alpha: a, glow: ['rgba(6,5,10,.95)', 16], maxW: 960 });
}
// a label pinned to a world point (with a short leader line down to it)
function pin2(c, txt, p, t, at, out, o = {}) {
  const a = seg(t, at, at + .25) * (1 - seg(t, out, out + .3)); if (a <= 0) return;
  const [x, y, z] = toScreen3(p); if (z > 1) return;
  const lx = clamp(x + (o.dx ?? 0), 180, 900), ly = y + (o.dy ?? -90);
  c.save(); c.globalAlpha = a; c.strokeStyle = o.col || GOLD; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x + (o.dx ? Math.sign(o.dx) * -22 : 0), y + (o.dx ? 0 : o.dy < 0 ? -18 : 18)); c.lineTo(lx + (o.dx ? Math.sign(o.dx) * -110 : 0), ly + (o.dx ? 0 : o.dy < 0 ? 26 : -26)); c.stroke(); c.restore();
  text(c, txt, lx, ly, o.font || '700 50px Cinzel', o.col || GOLD, { pop: t - at, alpha: a, spacing: 4, glow: ['rgba(6,5,10,.95)', 18] });
  if (o.sub) text(c, o.sub, lx, ly + (o.dy < 0 ? -48 : 48), 'italic 32px Marcellus', CREAM, { alpha: a, glow: ['rgba(6,5,10,.95)', 14] });
}
// a ring on the ground through world points, drawn on (k 0..1), with a glow
function ring2(c, pts, k, a, col = '255,200,110') {
  if (k <= 0 || a <= 0) return; const n = Math.floor(pts.length * clamp(k)); if (n < 2) return;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [w, al] of [[16, .12], [7, .3], [3, 1]]) {
    c.strokeStyle = `rgba(${col},${al * a})`; c.lineWidth = w; c.beginPath(); let on = false;
    for (let i = 0; i < n; i++) { const [x, y, z] = toScreen3(pts[i]); if (z > 1) { on = false; continue; } if (!on) { c.moveTo(x, y); on = true; } else c.lineTo(x, y); }
    c.stroke();
  }
  c.restore();
}
// lightning between two screen points (a jagged bolt, re-drawn every few frames)
function bolt2(c, a, b, t, k, col = '200,220,255') {
  if (k <= 0) return; const r = lcg(Math.floor(t * 14) + 3), n = 14;
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [w, al] of [[14, .12], [5, .35], [2, 1]]) {
    const rr = lcg(Math.floor(t * 14) + 3); c.strokeStyle = `rgba(${col},${al * k})`; c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); let off = 0;
    for (let i = 1; i < 40; i++) { const u = i / 40; off += (rr() - .5) * 46; off *= .9; c.lineTo(lerp(a[0], b[0], u) + (rr() - .5) * 8, lerp(a[1], b[1], u) + off * Math.sin(u * Math.PI)); }
    c.lineTo(b[0], b[1]); c.stroke();
  }
  c.restore(); r();
}
// a small source line (the reel's citations)
function source2(c, t, at, out, txt, y = 1580) {
  const a = seg(t, at, at + .3) * (1 - seg(t, out, out + .3)); if (a <= 0) return;
  text(c, txt, 540, y, 'italic 34px Marcellus', 'rgba(255,236,205,.92)', { alpha: a, glow: ['rgba(6,5,10,.95)', 14] });
}
// dark edges (a vignette that can be pushed)
function edge2(c, k) { if (k <= 0) return; c.save(); const g = c.createRadialGradient(540, 900, 300, 540, 960, 1200); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${.7 * k})`); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
// speed streaks: thin lines rushing past (dir 1 = the world moves up, the camera falls; -1 = it moves down)
function streaks2(c, t, dir, col) {
  const r = lcg(7); c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = r() * W, sp = 1400 + r() * 2200, len = 80 + r() * 260, y0 = ((r() * H * 2 + dir * t * sp) % (H * 2) + H * 2) % (H * 2) - H * .5;
    const a = .08 + r() * .22; c.strokeStyle = `rgba(${col},${a})`; c.lineWidth = 1 + r() * 2.5; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y0 + len * dir); c.stroke();
  }
  c.restore();
}

// ---------- the reel's own ----------
// a rubber stamp: a rotated box of text that thumps in (pop) at `at`
function stamp2(c, t, at, out, txt, x, y, o = {}) {
  const a = seg(t, at, at + .12) * (1 - seg(t, out, out + .3)); if (a <= 0) return;
  const s = 1 + 1.2 * Math.exp(-Math.max(0, t - at) * 14);
  c.save(); c.translate(x, y); c.rotate(o.rot ?? -.12); c.scale(s, s); c.globalAlpha = a;
  c.font = o.font || '700 64px Cinzel'; const w = c.measureText(txt).width + 60, h = (o.h ?? 96);
  c.strokeStyle = o.col || '#C8282A'; c.lineWidth = 8; c.strokeRect(-w / 2, -h / 2, w, h);
  c.fillStyle = o.col || '#C8282A'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, 4);
  c.restore();
}
// the "ancient aircraft manual": an old printed page on the screen (k 0..1 slides it in), a title, a blueprint of an
// odd craft with labels (generic, drawn here), then stamps
function manual2(c, t, k, o = {}) {
  if (k <= 0) return;
  const x0 = 120, y0 = lerp(1900, 520, easeOut(k)), w = 840, h = 900;
  c.save(); c.translate(540, y0 + h / 2); c.rotate(-.04 * (1 - k) + .015); c.translate(-540, -(y0 + h / 2));
  c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 40; c.shadowOffsetY = 18;
  c.fillStyle = '#E9DDBF'; c.fillRect(x0, y0, w, h); c.shadowColor = 'transparent';
  // foxing and edges
  const r = lcg(5); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(150,110,60,${.03 + r() * .06})`; c.beginPath(); c.arc(x0 + r() * w, y0 + r() * h, 6 + r() * 40, 0, TAU); c.fill(); }
  c.strokeStyle = 'rgba(90,60,30,.5)'; c.lineWidth = 3; c.strokeRect(x0 + 24, y0 + 24, w - 48, h - 48);
  c.fillStyle = '#3A2A1A'; c.textAlign = 'center';
  c.font = '700 54px Cinzel'; c.fillText('VAIMANIKA SHASTRA', 540, y0 + 110);
  c.font = 'italic 30px Marcellus'; c.fillText('"the science of aeronautics"', 540, y0 + 158);
  // the blueprint: an odd box-craft with wings, rotors and labels
  c.strokeStyle = '#2B4A7A'; c.lineWidth = 3; const bx = 540, by = y0 + 470;
  c.strokeRect(bx - 230, by - 70, 460, 140); c.strokeRect(bx - 150, by - 150, 300, 80);
  c.beginPath(); c.moveTo(bx - 230, by); c.lineTo(bx - 340, by + 40); c.lineTo(bx - 230, by + 40); c.moveTo(bx + 230, by); c.lineTo(bx + 340, by + 40); c.lineTo(bx + 230, by + 40); c.stroke();
  for (const dx of [-180, -60, 60, 180]) { c.beginPath(); c.moveTo(bx + dx, by - 150); c.lineTo(bx + dx, by - 200); c.stroke(); c.beginPath(); c.ellipse(bx + dx, by - 205, 50, 8, 0, 0, TAU); c.stroke(); }
  for (const dx of [-150, 0, 150]) { c.beginPath(); c.arc(bx + dx, by + 100, 24, 0, TAU); c.stroke(); }
  c.setLineDash([8, 8]); c.beginPath(); c.moveTo(bx - 380, by - 230); c.lineTo(bx + 380, by - 230); c.stroke(); c.setLineDash([]);
  c.fillStyle = '#2B4A7A'; c.font = 'italic 24px Marcellus';
  [['mast', bx - 300, by - 160], ['wing', bx - 330, by + 70], ['wheel', bx + 200, by + 150], ['engine', bx + 280, by - 90]].forEach(([s, x, y]) => c.fillText(s, x, y));
  c.fillStyle = '#3A2A1A'; c.font = '28px Marcellus';
  for (let i = 0; i < 4; i++) { c.globalAlpha = .55; c.fillRect(x0 + 80, y0 + 720 + i * 34, w - 160 - (i === 3 ? 260 : 0), 10); }
  c.globalAlpha = 1; c.restore();
  // the stamps
  stamp2(c, t, o.y1918 ?? 1e9, o.out ?? 1e9, '1918–1923', 360, y0 + 330, { font: '700 58px Cinzel', rot: -.14 });
  stamp2(c, t, o.y1974 ?? 1e9, o.out ?? 1e9, 'IISc · 1974', 720, y0 + 760, { font: '700 52px Cinzel', rot: .08, col: '#2B4A7A' });
  stamp2(c, t, o.none ?? 1e9, o.out ?? 1e9, 'NONE COULD FLY', 540, y0 + 560, { font: '700 76px Cinzel', rot: -.1, h: 120 });
}
// thought ripples: rings expanding from a screen point
function ripples2(c, x, y, t, k, col = '255,226,170') {
  if (k <= 0) return; c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) { const p = ((t * .9 + i / 4) % 1), r = 40 + p * 520; c.strokeStyle = `rgba(${col},${(1 - p) * .55 * k})`; c.lineWidth = 6 * (1 - p) + 1; c.beginPath(); c.ellipse(x, y, r, r * .45, 0, 0, TAU); c.stroke(); }
  c.restore();
}
// frost and heat at the frame's edges (k: -1 cold … 1 hot)
function temp2(c, k) {
  if (!k) return; c.save(); const g = c.createRadialGradient(540, 960, 420, 540, 960, 1250);
  const col = k > 0 ? '255,150,60' : '180,220,255'; g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${.55 * Math.abs(k)})`);
  c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
}
// cloud wisps rushing across the frame (dir 1 = left to right): soft white streaks at several depths
function wisps2(c, t, dir = 1) {
  const r = lcg(23); c.save();
  for (let i = 0; i < 14; i++) {
    const depth = .3 + r() * .7, sp = 900 + depth * 2600, y = 300 + r() * 1400, len = 300 + r() * 700, th = 30 + depth * 90;
    const x = ((r() * (W + 2 * len) + dir * t * sp) % (W + 2 * len) + (W + 2 * len)) % (W + 2 * len) - len;
    const g = c.createLinearGradient(x - len / 2, 0, x + len / 2, 0); const a = .1 + depth * .22;
    g.addColorStop(0, 'rgba(255,240,225,0)'); g.addColorStop(.5, `rgba(255,240,225,${a})`); g.addColorStop(1, 'rgba(255,240,225,0)');
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y, len / 2, th / 2, 0, 0, TAU); c.fill();
  }
  c.restore();
}
