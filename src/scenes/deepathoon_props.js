// deepathoon_props.js: the 2D layer of "It stayed DARK" (ad 113): bands behind captions, big titles, tags pinned to the
// 3D world, flashes and shakes (from ad 110's deepam_props.js), and the news cards: real headline screenshots on paper,
// with a marker sweep over the key words and the outlet + date under them.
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

// ---------- the news cards ----------
// NEWS.<key>: the picture (PICS), the outlet and date (shown under the card), the marker rects in card pixels (900 wide)
const NEWS = {
  hrce:   { pic: 'n1_hrce',    src: 'Siasat · PTI',        date: '15 DEC 2025', hl: [[640, 32, 858, 80], [252, 84, 652, 130]] },
  db:     { pic: 'n2_db',      src: 'The News Minute',     date: '6 JAN 2026',  hl: [[42, 345, 290, 385]] },
  sc:     { pic: 'n3_sc',      src: 'Supreme Court Observer', date: '20 NOV 2026', hl: [[565, 38, 790, 72], [250, 76, 648, 110]] },
  review: { pic: 'n4_review',  src: 'The Week',            date: '22 NOV 2026', hl: [[34, 163, 318, 200]] },
  bb:     { pic: 'n5_bb',      src: 'Bar & Bench',         date: '24 NOV 2026', hl: [[34, 62, 515, 114]] },
  defies: { pic: 'n6_defies',  src: 'ThePrint · photo ANI', date: '24 NOV 2026', hl: [[708, 66, 848, 102], [462, 110, 755, 147]] },
  lit:    { pic: 'n7_lit',     src: 'The Week · photo PTI', date: '24 NOV 2026', hl: [] },
  usual:  { pic: 'n8_usual',   src: 'ThePrint · PTI',      date: '24 NOV 2026', hl: [[250, 64, 648, 103]] },
};
// news2(c, t, key, at, out, o): the card slides up and settles (a small tilt), the marker sweeps at o.mark (time),
//   o.y: the card's top; o.w: its width; o.crop: [y0, y1] in card pixels to show only part (e.g. without the photo)
function news2(c, t, key, at, out, o = {}) {
  const N = NEWS[key], img = PICS[N.pic]; if (!img || !img.width) return;
  const a = seg(t, at, at + .35) * (1 - seg(t, out - .25, out)); if (a <= 0) return;
  const k = easeOut(seg(t, at, at + .5)), w = o.w ?? 900, s = w / img.width;
  const y0 = o.crop ? o.crop[0] : 0, y1 = o.crop ? o.crop[1] : img.height, h = (y1 - y0) * s;
  const cx = 540 + (o.dx ?? 0), top = (o.y ?? 560) + (1 - k) * 120 - (o.drift ?? 14) * seg(t, at, out);
  const rot = (o.rot ?? -.012) * (1 - .3 * k) + (1 - k) * .04;
  c.save(); c.globalAlpha = a; c.translate(cx, top + h / 2); c.rotate(rot);
  c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 40; c.shadowOffsetY = 16; c.fillStyle = '#FFFFFF'; c.fillRect(-w / 2, -h / 2, w, h); c.shadowColor = 'transparent';
  c.drawImage(img, 0, y0, img.width, y1 - y0, -w / 2, -h / 2, w, h);
  // the marker: yellow, multiplied over the words, swept left to right one rect after another
  const m = o.mark != null ? clamp((t - o.mark) / .7) : 0;
  if (m > 0) {
    c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(255,224,40,.85)';
    const rs = N.hl.filter(r => r[3] > y0 && r[1] < y1), n = rs.length;
    rs.forEach((r, i) => { const mk = clamp(m * n - i); if (mk <= 0) return; const x = -w / 2 + r[0] * s, y = -h / 2 + (r[1] - y0) * s, rw = (r[2] - r[0]) * s * mk, rh = (r[3] - r[1]) * s;
      c.beginPath(); c.roundRect(x - 4, y + 2, rw + 8, rh - 2, 6); c.fill(); });
    c.globalCompositeOperation = 'source-over';
  }
  c.restore();
  // the outlet and the date, under the card
  const ly = top + h + 44;
  text(c, `${N.src.toUpperCase()}  ·  ${N.date}`, cx, ly, '700 30px Poppins', 'rgba(255,240,220,.95)', { alpha: a, spacing: 2, glow: ['rgba(6,5,10,.95)', 14] });
  return { top, h };
}
// a date chip (big numbers over a thin line) for the timeline beats
function dateChip(c, t, at, out, big, small, y = 520, col = GOLD) {
  const a = seg(t, at, at + .25) * (1 - seg(t, out, out + .25)); if (a <= 0) return;
  band(c, y - 110, y + 120, .5 * a);
  text(c, big, 540, y - 10, '700 84px Cinzel', col, { pop: t - at, alpha: a, spacing: 5, glow: ['rgba(6,5,10,.95)', 20] });
  if (small) text(c, small, 540, y + 66, '600 36px Poppins', CREAM, { pop: t - at - .12, alpha: a, spacing: 1, glow: ['rgba(6,5,10,.95)', 14], maxW: 960 });
}
// a red/blue wash at the frame's edges (police lights)
function siren2(c, t, k) {
  if (k <= 0) return; const ph = Math.floor(t * 4) % 2;
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const [x, col, on] of [[0, '255,40,40', ph], [W, '40,100,255', 1 - ph]]) {
    const g = c.createRadialGradient(x, 900, 0, x, 900, 900); g.addColorStop(0, `rgba(${col},${(.12 + .22 * on) * k})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  c.restore();
}
