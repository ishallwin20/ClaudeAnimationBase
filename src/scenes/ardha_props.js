// ardha_props.js: the 2D layer of "Half of him is Parvati" (ad 112) on top of deepam_props.js: cast figures pinned into
// the 3D world, bokeh, the year counter, the river at Kanchi (the sand linga, the single mango tree, the flood), the
// tapas fires, a rock ledge, the merge's light sweeps.
const PAL_PARVATI = { sari: '#9E1A28', sariSh: '#66101C', sariLt: '#C23A3E', border: '#E3A93B', borderSh: '#A6731F', blouse: '#7A1222' };
const PAL_BARK = { sari: '#6E5034', sariSh: '#47321E', sariLt: '#8E6A46', border: '#5E4428', borderSh: '#3A2814', blouse: '#5A3C22' };
const SILK = '#FF5A3A';
// figure lightings for this reel
const LT = {
  deepam: { tint: ['#1A0A10', .2], edge: { col: '#FFC890', w: 2.6, a: .7 }, rim: { col: '#FFE2A8', dx: 0, dy: -6, a: .9, blur: 1 } },
  gold: { tint: ['#24120A', .12], edge: { col: '#FFE0B0', w: 2.4, a: .5 }, rim: { col: '#FFF0D0', dx: -7, dy: -4, a: .85, blur: 1 } },
  face: { tint: ['#1A0E0A', .12], edge: { col: '#FFD8A8', w: 3, a: .45 }, rim: { col: '#FFE8C0', dx: 9, dy: -4, a: .8, blur: 2 } },
  sorrow: { tint: ['#0E1020', .32], edge: { col: '#B8C8F0', w: 3, a: .4 }, rim: { col: '#D8E4FF', dx: -9, dy: -3, a: .7, blur: 2 } },
  fire: { tint: ['#2A0C04', .3], edge: { col: '#FFB070', w: 2.6, a: .8 }, rim: { col: '#FFD08A', dx: 6, dy: -4, a: 1, blur: 1 } },
  storm: { tint: ['#0A0C16', .78], edge: { col: '#9AB4E8', w: 2.4, a: .7 }, rim: { col: '#D6E4FF', dx: -5, dy: -5, a: .9, blur: 1 } },
};
const camphorFx = (k) => ({ tint: ['#FFFFFF', .14 * k], edge: { col: '#F4F6FF', w: 2.6, a: .55 + .3 * k }, rim: { col: '#FFFFFF', dx: -7, dy: -4, a: .9, blur: 1 } });
const sindoorFx = (k) => ({ tint: ['#D0242A', .16 * k], edge: { col: '#FFB08A', w: 2.6, a: .55 + .3 * k }, rim: { col: '#FFC0A0', dx: 7, dy: -4, a: .9, blur: 1 } });

// a figure standing at world point p, hM metres tall (its 1000 units), drawn by draw(f) in the cast's units
function fig3(c, p, hM, draw, L = {}, o = {}) {
  const P = p.isVector3 ? p : V3(...p), [x, y, z] = toScreen3(P), [, y2] = toScreen3(P.clone().add(V3(0, hM, 0)));
  if (z > 1) return null; const s = (y - y2) / 1000; if (s <= 0) return null;
  figure(c, (f) => { f.translate(x + (o.dx || 0) * s, y); f.scale(s, s); draw(f); }, L);
  return { x, y, s };
}
// soft out-of-focus lights
function bokeh2(c, t, o = {}) {
  const r = lcg(o.seed || 5), n = o.n || 40, cols = o.cols || ['#FFB45A', '#FFD08A', '#FF9A4A'];
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = (o.y0 ?? 0) + r() * ((o.y1 ?? H) - (o.y0 ?? 0)), rr = (o.r || 40) * (.5 + r()), a = (o.a ?? .25) * (.4 + .6 * r()) * (.8 + .2 * Math.sin(t * (1 + r()) + i));
    const g = c.createRadialGradient(x + (o.vx || 0) * t, y, rr * .7, x + (o.vx || 0) * t, y, rr);
    const col = cols[i % cols.length]; g.addColorStop(0, rgba(col, a)); g.addColorStop(.85, rgba(col, a * .8)); g.addColorStop(1, rgba(col, 0));
    c.fillStyle = g; c.fillRect(x + (o.vx || 0) * t - rr, y - rr, 2 * rr, 2 * rr);
  }
  c.restore();
}
// a rolling counter: big digits spinning up from a to b over [t0, t1]
function counter2(c, t, t0, t1, b, y, a = 1) {
  if (a <= 0) return; const k = clamp((t - t0) / (t1 - t0)), v = Math.floor(b * Math.pow(k, 2.2) + 1e5 * (t - t0) * (k < 1 ? 1 : 0)) % (b * 2);
  const s = Math.min(v, b * 2).toLocaleString('en-US');
  text(c, s, 540, y, '700 120px Cinzel', GOLD, { alpha: a, spacing: 4, glow: ['rgba(255,150,60,.35)', 30] });
  text(c, 'YEARS IN THE DARK', 540, y + 92, '700 40px Cinzel', CREAM, { alpha: a * .9, spacing: 8, glow: ['rgba(6,5,10,.95)', 14] });
}
// a linga shaped from river sand, on its pitha (x, y = the pitha's foot, s = scale; ~150 px tall at s 1)
function sandLinga(c, x, y, s, o = {}) {
  const col = o.col || '#C8A878', sh = o.sh || '#8E7450', lt = o.lt || '#E8D0A0';
  c.save(); c.translate(x, y); c.scale(s, s);
  fillPath(c, 'M -78 0 C -84 -16 -74 -30 -60 -34 L 60 -34 C 74 -30 84 -16 78 0 Z', col);              // the pitha
  fillPath(c, 'M 60 -34 C 74 -30 84 -16 78 0 L 40 0 C 46 -14 48 -26 44 -34 Z', sh);
  fillPath(c, 'M 74 -22 L 112 -16 L 112 -8 L 74 -10 Z', col);                                           // its spout
  fillPath(c, 'M -38 -34 C -40 -80 -36 -120 -22 -140 C -10 -154 10 -154 22 -140 C 36 -120 40 -80 38 -34 Z', col);   // the linga
  fillPath(c, 'M 12 -150 C 30 -134 40 -90 38 -34 L 16 -34 C 22 -80 22 -120 12 -150 Z', sh);
  fillPath(c, 'M -26 -128 C -24 -140 -16 -148 -8 -150 C -16 -136 -20 -110 -22 -60 L -30 -60 C -30 -90 -30 -112 -26 -128 Z', rgba(lt, .7));
  const r = lcg(31); for (let i = 0; i < 60; i++) { const px = (r() - .5) * 150, py = -r() * 150; if (Math.abs(px) < 40 + (py > -34 ? 40 : 0)) ellipse(c, px, py, 1.4, 1.4, rgba(r() < .5 ? sh : lt, .7)); }
  c.restore();
}
// the single mango tree of Kanchi (Ekamra), a dark spreading crown
function mangoTree(c, x, y, s, col, t = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  limb(c, [[0, 0], [-6, -120], [4, -240], [-4, -320]], [70, 56, 44, 30], col);
  limb(c, [[-2, -200], [-90, -300], [-170, -340]], [34, 24, 12], col); limb(c, [[2, -230], [110, -320], [190, -350]], [32, 22, 10], col);
  const r = lcg(12);
  ellipse(c, 0, -420, 250, 170, col);
  for (let i = 0; i < 30; i++) { const a = r() * Math.PI, rr = 120 + r() * 120, bx = Math.cos(a) * rr * 1.2, by = -400 - Math.sin(a) * rr * .95 + Math.sin(t * .8 + i) * 2; ellipse(c, bx, by, 100 + r() * 60, 80 + r() * 50, col); }
  c.restore();
}
// water rushing across the frame from the left: level y (screen), k strength, a band of foam on top
function flood2(c, t, y, k, o = {}) {
  if (k <= 0) return; const col = o.col || '#1A2A3A', lt = o.lt || '#9AB8D0';
  c.save();
  for (let L = 0; L < 3; L++) {
    const yy = y + L * 40, sp = 600 + L * 300, amp = (26 - L * 6) * k;
    c.beginPath(); c.moveTo(-20, H + 20);
    for (let x = -20; x <= W + 20; x += 20) c.lineTo(x, yy + Math.sin((x + t * sp) / 90 + L) * amp + Math.sin((x + t * sp * 1.3) / 37 + L * 2) * amp * .4);
    c.lineTo(W + 20, H + 20); c.closePath(); c.fillStyle = rgba(mixCol(col, '#000000', L * .2), .92); c.fill();
    c.strokeStyle = rgba(lt, (.5 - L * .12) * k); c.lineWidth = 5 - L; c.stroke();
  }
  // foam streaks running with the current
  const r = lcg(4);
  for (let i = 0; i < 70; i++) { const fy = y + r() * (H - y), fx = ((r() * W * 2 + t * (900 + r() * 900)) % (W + 400)) - 200, len = 40 + r() * 140; c.strokeStyle = rgba(lt, (.08 + r() * .22) * k); c.lineWidth = 1.5 + r() * 2; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + len, fy + (r() - .5) * 6); c.stroke(); }
  c.restore();
}
// spray thrown up where the water hits something at (x, y)
function spray2(c, t, x, y, k, col = '#CFE0F0') {
  if (k <= 0) return; const r = lcg(Math.floor(t * 20));
  c.save(); for (let i = 0; i < 40; i++) { const a = -Math.PI / 2 + (r() - .3) * 1.6, d = r() * 160 * k, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * .8; ellipse(c, px, py, 2 + r() * 5, 2 + r() * 5, rgba(col, (.2 + r() * .5) * k)); } c.restore();
}
// a rock ledge in the foreground (top edge at y), warm or cool light on its lip
function rock2(c, y, col, lit, la = .6, seed = 3) {
  const r = lcg(seed); c.save(); c.beginPath(); c.moveTo(-40, H + 40); c.lineTo(-40, y + 40);
  for (let x = -40; x <= W + 40; x += 60) c.lineTo(x, y + (r() - .5) * 40 + Math.abs(x - 540) * .06);
  c.lineTo(W + 40, H + 40); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = rgba(lit, la); c.lineWidth = 4; c.stroke(); c.restore();
}
// a blazing sun disc (the fifth fire, overhead)
function sun2(c, x, y, r, a) { if (a <= 0) return; glow(c, x, y, r * 6, '#FFB040', .5 * a); glow(c, x, y, r * 2.2, '#FFE8A0', .8 * a); ellipse(c, x, y, r, r, rgba('#FFF8E0', a)); }
// a moon disc with its glow
function moon2(c, x, y, r, a = 1) { glow(c, x, y, r * 5, '#9AB4E8', .35 * a); glow(c, x, y, r * 1.8, '#E8F0FF', .5 * a); ellipse(c, x, y, r, r, rgba('#F4F2E8', a)); ellipse(c, x - r * .3, y - r * .2, r * .22, r * .18, rgba('#D8D4C8', .6 * a)); ellipse(c, x + r * .25, y + r * .3, r * .16, r * .14, rgba('#D8D4C8', .5 * a)); }
// a flame icon (the third eye's fire)
function flame2(c, x, y, h, t, a = 1) {
  if (a <= 0) return; glow(c, x, y - h * .3, h * 2.4, '#FF6A20', .5 * a);
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const [col, k] of [['#FF4A1A', 1], ['#FF9A2A', .75], ['#FFE6A0', .45]]) { const w = h * .32 * k, hh = h * k * (1 + .08 * Math.sin(t * 13)); c.fillStyle = rgba(col, .85 * a); c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * 1.2, y - hh * .5, x + Math.sin(t * 7) * w * .2, y - hh); c.quadraticCurveTo(x + w * 1.2, y - hh * .5, x + w, y); c.closePath(); c.fill(); }
  c.restore();
}
// a wash of coloured light over one side of the frame (the halves: white camphor on the left, red sindoor on the right)
function sideWash(c, side, col, a) {
  if (a <= 0) return; c.save(); c.globalCompositeOperation = 'screen';
  const g = c.createLinearGradient(540, 0, side < 0 ? 0 : W, 0); g.addColorStop(0, rgba(col, 0)); g.addColorStop(.08, rgba(col, a)); g.addColorStop(1, rgba(col, a * .5));
  c.fillStyle = g; if (side < 0) c.fillRect(0, 0, 540, H); else c.fillRect(540, 0, 540, H); c.restore();
}
// her two hands gripping the sides of the linga (x = its axis, y = the grip's height, s = scale), bangles at the wrists
function holdHands(c, x, y, s, o = {}) {
  const sk = o.skin || '#A86C4A', sh = o.sh || '#7A4A30';
  for (const d of [-1, 1]) {
    c.save(); c.translate(x + d * 34 * s, y); c.scale(s * d, s);
    limb(c, [[30, -6], [58, -18], [90, -40]], [22, 24, 26], sk);                     // the wrist and forearm going back to her
    for (let i = 0; i < 4; i++) ellipse(c, 38 + i * 6, -10 - i * 3, 4, 13, i % 2 ? '#B3162E' : '#E2AE45', -.5);
    fillPath(c, 'M 30 -18 C 18 -22 4 -18 -2 -8 C -6 4 -2 16 8 22 C 18 24 28 18 32 8 Z', sk);   // the back of the hand
    for (let i = 0; i < 4; i++) limb(c, [[2, -10 + i * 9], [-10, -9 + i * 9], [-18, -6 + i * 9]], [8, 7, 6], sk);   // fingers round the linga's front
    strokePath(c, 'M 26 -12 C 16 -14 8 -10 4 -2', rgba(sh, .7), 1.6);
    c.restore();
  }
}
