// lumen.js: the Lumen style (see LUMEN_GUIDE.md), on cine.js. Everything is drawn as lines of light on a deep night:
// a thin hot core, a gold or coloured halo, faint fills, star dust. It is built for the INFINITE ZOOM: a chain of
// worlds, each one drawn inside the one before at the centre of the frame, so the camera can dive forever and the
// last world holds the first (a seamless loop). Load after cine.js; the cast is in src/lu_cast.js.
//
//   const CHAIN = luChain([{ s: 1/10, draw(c, o) {…}, size: 1e7 }, …], { P: 30, dwell: [...] });
//   SHOTS.push({ a: 0, b: P, draw(c, u, t) { luFrame(c, t, CHAIN.d(t), CHAIN); } });
//
// A world is drawn in its own units: the frame is 1080 × 1920 with (0, 0) at its centre, and the next world sits at
// (0, 0), `s` times as big (a world 1080 wide inside it covers 1080·s units). Inside draw(c, o), o.z is the world's
// scale on screen (1 when it fills the frame, .1 when it is the small one, 10 when it is flying past), o.a its alpha,
// o.t the time, o.k its index. Use the lu* helpers: their widths are SCREEN pixels, so a line stays a fine line at
// every zoom (it thickens a little as it comes close).

const LU = {
  core: '#FFF6E0', gold: '#F3BC63', amber: '#E8893A', rose: '#F07A8C', sky: '#7CC4FF', teal: '#5FE0D0',
  violet: '#9C86FF', blue: '#4E7BFF', white: '#FFFFFF', ink: '#04050C',
  bg: [[0, '#03040B'], [900, '#070A1C'], [1920, '#0B0A1A']],
  glow: { wide: .95, near: .85 },
};
let LZ = 1, LA = 1;   // the world being drawn: its scale on screen and its alpha
const luW = px => px * Math.pow(Math.max(LZ, 1e-4), .22) / LZ;           // a screen-px width in world units
const luR = px => px * Math.pow(Math.max(LZ, 1e-4), .45) / LZ;           // a dot radius in world units
const P2C = new Map();
const p2 = d => { if (typeof d !== 'string') return d; let p = P2C.get(d); if (!p) { p = new Path2D(d); P2C.set(d, p); } return p; };

// a line of light: d (SVG path or Path2D), col, w (screen px), a
function luS(c, d, col = LU.gold, w = 2, a = 1) {
  if (a * LA <= .004) return;
  c.globalAlpha = clamp(a * LA); c.strokeStyle = col; c.lineWidth = luW(w); c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(p2(d)); c.globalAlpha = 1;
}
// a faint fill (body, water, a petal's blush)
function luF(c, d, col = LU.gold, a = .08) { if (a * LA <= .003) return; c.globalAlpha = clamp(a * LA); c.fillStyle = col; c.fill(p2(d)); c.globalAlpha = 1; }
// a solid shape of light: erase what is behind it (so a front arm hides the body's lines), a faint fill, its outline
function luSolid(c, d, fillCol, fillA, col = LU.core, w = 2, a = 1) {
  if (LA <= .003) return;
  c.save(); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = clamp(LA); c.fillStyle = '#000'; c.fill(p2(d)); c.restore();
  if (fillCol) luF(c, d, fillCol, fillA); luS(c, d, col, w, a);
}
// a polyline / smooth curve through points
function luPath(P, closed = false, smooth = true) {
  if (!smooth || P.length < 3) return 'M' + P.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + (closed ? 'Z' : '');
  let d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`; const n = P.length, g = i => P[closed ? (i + n) % n : clamp(i, 0, n - 1)];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = g(i - 1), p1 = g(i), p2_ = g(i + 1), p3 = g(i + 2);
    d += ` C${(p1[0] + (p2_[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2_[1] - p0[1]) / 6).toFixed(1)} ${(p2_[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2_[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2_[0].toFixed(1)} ${p2_[1].toFixed(1)}`;
  }
  return d + (closed ? 'Z' : '');
}
const luCirc = (x, y, r) => `M${x + r} ${y}A${r} ${r} 0 1 0 ${x - r} ${y}A${r} ${r} 0 1 0 ${x + r} ${y}Z`;
const luEll = (x, y, rx, ry) => `M${x + rx} ${y}A${rx} ${ry} 0 1 0 ${x - rx} ${y}A${rx} ${ry} 0 1 0 ${x + rx} ${y}Z`;
// a soft dot of light (a star, a lamp): r in screen px
function luDot(c, x, y, r, col = LU.core, a = 1) {
  if (a * LA <= .004) return;
  const spr = sprite('ludot' + col, 64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, rgba('#FFFFFF', 1)); gr.addColorStop(.12, rgba(col, .95)); gr.addColorStop(.4, rgba(col, .28)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  const R = luR(r) * 3; c.globalAlpha = clamp(a * LA); c.drawImage(spr, x - R, y - R, 2 * R, 2 * R); c.globalAlpha = 1;
}
// a wash of coloured light (nebulae, auras): r in world units
function luGlow(c, x, y, r, col, a = .3) { glow(c, x, y, r, col, a * LA); }
// star dust in a box (world units), twinkling; n stars, seeded; r screen px
function luStars(c, o) {
  const [x0, y0, x1, y1] = o.box, rnd = lcg(o.seed || 7), t = o.t || 0;
  for (let i = 0; i < o.n; i++) {
    const x = lerp(x0, x1, rnd()), y = lerp(y0, y1, rnd()), m = rnd(), tw = .55 + .45 * Math.sin(t * (1 + rnd() * 2.5) + i);
    const cols = o.cols || [LU.core, LU.sky, LU.gold];
    luDot(c, x, y, (o.r || 1.6) * (.4 + m * m * 1.6), cols[i % cols.length], (o.a ?? .9) * tw * (.35 + .65 * m));
  }
}
// dashes along a path for ornament: small strokes perpendicular to a circle (rays, petals' veins)
function luRays(c, x, y, r0, r1, n, col, w = 1.4, a = .7, ph = 0) {
  let d = ''; for (let i = 0; i < n; i++) { const q = ph + i / n * TAU; d += `M${x + Math.cos(q) * r0} ${y + Math.sin(q) * r0}L${x + Math.cos(q) * r1} ${y + Math.sin(q) * r1}`; }
  luS(c, d, col, w, a);
}

// ---------- the chain ----------
// worlds: [{ s, draw(c, o), rot? (radians: the next world's turn inside this one), fadeIn?, fadeOut? }]
// o.P: loop length (s); o.dwell: [[world k, where 0..1 in its zoom, slow 0..1, width 0..1]] slow-downs for reading.
function luChain(worlds, o = {}) {
  const N = worlds.length, L = worlds.map(w => Math.log(1 / w.s)), Z0 = [0];
  for (let k = 0; k < N; k++) Z0.push(Z0[k] + L[k]);
  const ZT = Z0[N], P = o.P || 30, dw = (o.dwell || []).map(([k, h, slow, wd]) => [Z0[k] + L[k] * h, slow, (wd ?? .25) * L[k]]);
  // the speed in log-zoom per second, periodic in Z; integrate dt = dZ / v, then scale to P
  const v = Z => { let s = 1; for (const [z, slow, w] of dw) for (const sh of [-ZT, 0, ZT]) s *= 1 - slow * Math.exp(-(((Z - z - sh) / w) ** 2)); return Math.max(s, .02); };
  const M = 6000, tab = new Float64Array(M + 1); for (let i = 1; i <= M; i++) { const Z = (i - .5) / M * ZT; tab[i] = tab[i - 1] + (ZT / M) / v(Z); }
  const k = P / tab[M]; for (let i = 0; i <= M; i++) tab[i] *= k;
  // t → Z (binary search), Z → t
  const zAt = t => { t = ((t % P) + P) % P; let lo = 0, hi = M; while (hi - lo > 1) { const m = (lo + hi) >> 1; tab[m] <= t ? lo = m : hi = m; } return (lo + (t - tab[lo]) / (tab[hi] - tab[lo] || 1)) / M * ZT; };
  const tAt = Z => { const x = ((Z % ZT) + ZT) % ZT / ZT * M, i = Math.floor(x); return lerp(tab[i], tab[Math.min(i + 1, M)], x - i); };
  // the time world k fills the frame (+ h of the way into its zoom)
  const tOf = (k, h = 0) => tAt(Z0[k] + L[k] * h);
  return { worlds, N, L, Z0, ZT, P, zAt, tAt, tOf, v };
}
// draw the chain at log-zoom Z into c: every world big enough to see, from the outermost in
function luDrawChain(c, ch, Z, t, o = {}) {
  const { N, L, Z0, ZT, worlds } = ch;
  Z = ((Z % ZT) + ZT) % ZT;
  let k = 0; while (k < N - 1 && Z >= Z0[k + 1]) k++;
  const f = (Z - Z0[k]) / L[k];
  // worlds from 1 before k (flying past) to as deep as still bigger than a few pixels
  const list = [];
  let z = Math.exp(Z - Z0[k]), rot = -(worlds[k].rot || 0) * f;   // world k's scale and turn on screen
  // parent
  { const pk = (k - 1 + N) % N, pz = z / worlds[pk].s, pr = rot - (worlds[pk].rot || 0); list.push({ k: pk, z: pz, r: pr, x: 1 + f }); }
  list.push({ k, z, r: rot, x: f });
  let zz = z, rr = rot;
  for (let j = 1; j <= 3; j++) { const pk = (k + j - 1) % N; zz *= worlds[pk].s; rr += worlds[pk].rot || 0; if (zz * 1080 < 3) break; list.push({ k: (k + j) % N, z: zz, r: rr, x: f - j }); }
  for (const it of list) {
    const w = worlds[it.k], fi = w.fadeIn || [-1.05, -.6], fo = w.fadeOut || [.45, .9];
    const a = ease(seg(it.x, fi[0], fi[1])) * (1 - ease(seg(it.x, fo[0], fo[1])));
    if (a <= .002) continue;
    c.save(); c.translate(W / 2, H / 2 + (o.cy || 0)); c.rotate(it.r); c.scale(it.z, it.z);
    LZ = it.z; LA = a; w.draw(c, { z: it.z, a, t, k: it.k, x: it.x }); c.restore();
  }
  LZ = 1; LA = 1;
  return { k, f };
}
// the frame: night sky, the chain's light (with its glow), then the frame's own lettering
function luFrame(c, t, ch, o = {}) {
  sky(c, LU.bg);
  const L = scratch('lumen'); const st = luDrawChain(L, ch, ch.zAt(t), t, o);
  // glow: a wide soft halo and a near one, both additive, then the lines themselves
  soft(c, 6, (s) => { s.setTransform(1 / 6, 0, 0, 1 / 6, 0, 0); s.drawImage(L.canvas, 0, 0); }, { blur: 5, alpha: LU.glow.wide, op: 'lighter' });
  soft(c, 2, (s) => { s.setTransform(1 / 2, 0, 0, 1 / 2, 0, 0); s.drawImage(L.canvas, 0, 0); }, { blur: 2.5, alpha: LU.glow.near, op: 'lighter' });
  blit(c, L.canvas, 1, 'lighter');
  return st;
}

// ---------- lettering ----------
// a fixed headline (the hook) near the top of the safe band
function luHeadline(c, txt, o = {}) {
  c.save(); c.font = `700 ${o.size || 50}px Cinzel`; c.letterSpacing = (o.spacing ?? 4) + 'px'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.globalAlpha = o.a ?? 1; c.shadowColor = 'rgba(3,3,10,.95)'; c.shadowBlur = 26; c.fillStyle = o.col || LU.core;
  const parts = txt.split('*'); let x = W / 2 - c.measureText(txt.replace(/\*/g, '')).width / 2; c.textAlign = 'left';
  parts.forEach((p, i) => { c.fillStyle = i % 2 ? LU.gold : (o.col || LU.core); c.fillText(p, x, o.y || 450); if (i % 2) { c.save(); c.shadowColor = LU.gold; c.shadowBlur = 22; c.globalAlpha *= .5; c.fillText(p, x, o.y || 450); c.restore(); } x += c.measureText(p).width; });
  c.restore();
}
// small spaced lettering (source tags, the scale readout)
function luSmall(c, txt, x, y, o = {}) {
  c.save(); c.font = `${o.weight || 500} ${o.size || 26}px ${o.font || 'Poppins'}`; c.letterSpacing = (o.spacing ?? 3) + 'px'; c.textAlign = o.align || 'center'; c.textBaseline = 'middle';
  c.globalAlpha = o.a ?? .8; c.shadowColor = 'rgba(3,3,10,.95)'; c.shadowBlur = 14; c.fillStyle = o.col || LU.gold; c.fillText(txt, x, y); c.restore();
}
// 10^n with superscript digits
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const luPow = n => '10' + String(n).split('').map(ch => SUP[ch]).join('');

// one world on its own, filling the frame (sheets, stills, wallpapers): draw(c, o) as in a chain
function luFrameWorld(c, draw, t, o = {}) {
  sky(c, LU.bg);
  const L = scratch('lumen'); L.save(); L.translate(W / 2, H / 2 + (o.cy || 0)); L.scale(o.z || 1, o.z || 1); LZ = o.z || 1; LA = 1; draw(L, { z: LZ, a: 1, t, k: 0, x: 0 }); L.restore(); LZ = 1;
  soft(c, 6, (s) => { s.setTransform(1 / 6, 0, 0, 1 / 6, 0, 0); s.drawImage(L.canvas, 0, 0); }, { blur: 5, alpha: LU.glow.wide, op: 'lighter' });
  soft(c, 2, (s) => { s.setTransform(1 / 2, 0, 0, 1 / 2, 0, 0); s.drawImage(L.canvas, 0, 0); }, { blur: 2.5, alpha: LU.glow.near, op: 'lighter' });
  blit(c, L.canvas, 1, 'lighter');
}
