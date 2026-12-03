// mlk_props.js: the 2D layer of ad 125 (Mallikarjuna): the king's shadow on the wall (drawn into SHADOW_CV, which the
// hall multiplies onto its stone), the map's routes and lights, the moon's phases, labels, the ask's pills, flashes.
const GOLD = '#F4C46A', CREAM = '#FFF3DC', TEAL = '#7FF0E0';
const R_ = (t, a, b) => easeIO(seg(t, a, b));
const flashAt = (c, t, t0, a = .7, col = '#FFE2B0', d = 5) => { if (t >= t0) flash(c, a * Math.exp(-(t - t0) * d), col); };
const dim = (c, a) => { if (a > .002) { c.fillStyle = `rgba(0,0,0,${a})`; c.fillRect(0, 0, W, H); } };
function band(c, y0, y1, a = .5) {
  if (a <= 0) return; c.save(); const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, 'rgba(4,3,10,0)'); g.addColorStop(.25, `rgba(4,3,10,${a})`); g.addColorStop(.75, `rgba(4,3,10,${a})`); g.addColorStop(1, 'rgba(4,3,10,0)');
  c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0); c.restore();
}
const shakeAt = (t, at, k = 1) => { const f = t > at ? Math.exp(-(t - at) * 5) * k : 0; return [f * Math.sin(t * 61), f * Math.cos(t * 47)]; };
// a small italic source line
function source2(c, t, at, out, txt, y = 1560) { const a = seg(t, at, at + .3) * (1 - seg(t, out, out + .3)); if (a > 0) text(c, txt, 540, y, 'italic 30px Marcellus', 'rgba(255,236,205,.92)', { alpha: a, glow: ['rgba(6,5,10,.95)', 14], maxW: 960 }); }
// a label pinned to a world point, a leader line down to it
function pin2(c, txt, p, t, at, out, o = {}) {
  const a = seg(t, at, at + .25) * (1 - seg(t, out, out + .3)); if (a <= 0) return;
  const [x, y, z] = toScreen3(p); if (z > 1) return;
  const lx = clamp(x + (o.dx ?? 0), o.minX ?? 280, o.maxX ?? 800), ly = y + (o.dy ?? -110);
  c.save(); c.globalAlpha = a; c.strokeStyle = o.col || GOLD; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, y - Math.sign(o.dy ?? -1) * -10); c.lineTo(lx, ly + 30 * Math.sign(-(o.dy ?? -110))); c.stroke();
  c.fillStyle = o.col || GOLD; c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); c.restore();
  text(c, txt, lx, ly, o.font || '700 46px Cinzel', o.col || GOLD, { pop: t - at, alpha: a, spacing: 3, glow: ['rgba(6,5,10,.95)', 18], maxW: 900 });
  if (o.sub) text(c, o.sub, lx, ly + (o.subDy ?? 46), 'italic 32px Marcellus', CREAM, { alpha: a, glow: ['rgba(6,5,10,.95)', 14] });
}
// a glowing light with a trail, at screen points (pts newest first)
function orb2(c, pts, col, k = 1, r = 26) {
  if (k <= 0 || !pts.length) return; c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  for (let i = pts.length - 1; i > 0; i--) { const a = (1 - i / pts.length) * .55 * k; c.strokeStyle = col; c.globalAlpha = a; c.lineWidth = r * .55 * (1 - i / pts.length) + 2; c.beginPath(); c.moveTo(pts[i][0], pts[i][1]); c.lineTo(pts[i - 1][0], pts[i - 1][1]); c.stroke(); }
  c.globalAlpha = k; const [x, y] = pts[0];
  let g = c.createRadialGradient(x, y, 0, x, y, r * 4); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = .55 * k; c.fillStyle = g; c.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
  g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, '#FFFFFF'); g.addColorStop(.4, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = k; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  c.restore();
}
// a light travelling a 3D path f(v) (v 0..1) at progress k, with its trail (screen points)
function orbPath(c, f, k, col, o = {}) { if (k <= 0) return; const pts = []; for (let i = 0; i < 22; i++) { const v = k - i * (o.trail ?? .012); if (v < 0) break; const [x, y, z] = toScreen3(f(v)); if (z > 1) break; pts.push([x, y]); } orb2(c, pts, col, o.a ?? 1, o.r ?? 24); }
// the moon at (x, y), radius r, phase p (0 new … 1 full), lit from the right; o.a its alpha
function moon2(c, x, y, r, p, o = {}) {
  const a = o.a ?? 1; if (a <= 0) return; c.save(); c.globalAlpha = a;
  const g = c.createRadialGradient(x, y, r, x, y, r * 4); g.addColorStop(0, `rgba(200,215,255,${.18 * (.2 + p)})`); g.addColorStop(1, 'rgba(200,215,255,0)'); c.fillStyle = g; c.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
  c.fillStyle = 'rgba(70,78,100,.55)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();   // earthshine
  // the lit part: a half disc on the right, plus (or minus) a terminator ellipse
  c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.fillStyle = '#F4F0E4';
  const tw = r * Math.abs(1 - 2 * p);
  c.beginPath(); c.arc(x, y, r, -Math.PI / 2, Math.PI / 2); if (p < .5) c.ellipse(x, y, tw, r, 0, Math.PI / 2, -Math.PI / 2, true); else c.ellipse(x, y, tw, r, 0, Math.PI / 2, Math.PI * 1.5, false); c.fill();
  c.globalAlpha = .18; c.fillStyle = '#8A8A96'; for (const [dx, dy, rr] of [[-.3, -.2, .22], [.2, -.3, .16], [.1, .15, .2], [-.25, .3, .12], [.35, .25, .1]]) { c.beginPath(); c.arc(x + dx * r, y + dy * r, rr * r, 0, TAU); c.fill(); }
  c.restore(); c.restore();
}
// a measured line between two world points with its length in the middle
function measure2(c, A, B, txt, t, at, out, o = {}) {
  const a = seg(t, at, at + .3) * (1 - seg(t, out, out + .3)), k = R_(t, at, at + .8); if (a <= 0) return;
  const [x0, y0, z0] = toScreen3(A), [x1, y1, z1] = toScreen3(B); if (z0 > 1 || z1 > 1) return;
  const xm = lerp(x0, x1, .5), ym = lerp(y0, y1, .5), xa = lerp(xm, x0, k), ya = lerp(ym, y0, k), xb = lerp(xm, x1, k), yb = lerp(ym, y1, k);
  c.save(); c.globalAlpha = a; c.strokeStyle = o.col || GOLD; c.lineWidth = 4; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 10;
  c.beginPath(); c.moveTo(xa, ya); c.lineTo(xb, yb); c.stroke();
  const nx = -(y1 - y0), ny = x1 - x0, nl = Math.hypot(nx, ny) || 1;
  for (const [x, y] of [[xa, ya], [xb, yb]]) { c.beginPath(); c.moveTo(x + nx / nl * 16, y + ny / nl * 16); c.lineTo(x - nx / nl * 16, y - ny / nl * 16); c.stroke(); }
  c.restore();
  text(c, txt, xm + (o.dx ?? 0), ym + (o.dy ?? -40), '700 44px "Space Mono"', '#FFFFFF', { pop: t - at - .3, alpha: a, glow: ['rgba(0,0,0,.95)', 16], spacing: 2 });
}
// the two kings, side by side (the ask)
function kingsCard(c, t, t0, o = {}) {
  photoCard(c, PICS.kdr, [330, 60, 260, 330], 285, o.y ?? 800, 400, 508, t, t0, 1e9, { filter: 'grayscale(1) sepia(.5) contrast(1.1) brightness(1.05)', rot: -.02 });
  photoCard(c, PICS.shivaji, [310, 180, 380, 482], 795, o.y ?? 800, 400, 508, t, t0 + .15, 1e9, { filter: 'contrast(1.05) saturate(.95)', rot: .02 });
  text(c, 'VS', 540, o.y ?? 800, '400 90px Anton', '#FFF4E4', { pop: t - t0 - .3, glow: ['rgba(0,0,0,.9)', 24] });
}
function choicePills(c, t, tA, tB, y = 1150) {
  [['KRISHNADEVARAYA', tA, 290, 470], ['SHIVAJI', tB, 795, 320]].forEach(([s, t0, x, w]) => { const k = popK(t - t0); if (k <= .01) return;
    c.save(); c.translate(x, y); c.scale(k, k); c.globalAlpha = clamp(k); c.fillStyle = '#F15A24'; c.shadowColor = 'rgba(241,90,36,.7)'; c.shadowBlur = 30; c.beginPath(); c.roundRect(-w / 2, -56, w, 112, 56); c.fill(); c.restore();
    text(c, s, x, y + 4, '400 60px Anton', '#FFFFFF', { pop: t - t0, spacing: 3, maxW: w - 30 }); });
  text(c, 'OR', 568, y + 4, '700 32px "Space Mono"', '#FFF4E4', { pop: t - tB + .2, alpha: .85 });
}
// a day counter (DAY 1 … DAY 10)
function dayCount(c, t, t0, t1, x, y) {
  if (t < t0) return; const n = Math.min(10, 1 + Math.floor(seg(t, t0, t1) * 9.999)), a = 1 - seg(t, t1 + .6, t1 + .9); if (a <= 0) return;
  text(c, 'DAY', x, y - 70, '700 34px "Space Mono"', CREAM, { alpha: a, spacing: 6, glow: ['rgba(0,0,0,.9)', 14] });
  text(c, String(n), x, y + 10, '400 140px Anton', GOLD, { alpha: a, glow: ['rgba(255,150,60,.5)', 30], pop: (t - t0) % (Math.max(.08, (t1 - t0) / 9)) * 3 + .4 });
}

// ---------- the king's shadow ----------
// drawn facing right (towards the goddess's door), kneeling, as in his portrait: the turban with its plume (turra) and
// pearl tassel, the beard. st: k (the sword: 0 lowered before the knees, 1 at his own throat), tr (trembling), grab
// (0..1: the ministers' hands reaching in from the left), pull (0..1: the sword taken from his hand and falling),
// bow (0..1: his head bowed), fl (the lamp's flicker), x, y, s (place and size on the 1024 canvas).
function drawShadow(st = {}) {
  const g = SHADOW_CV.getContext('2d'), fl = st.fl ?? 1;
  g.save(); g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 1024, 1024);
  // the lamp's warm pool on the wall (lighter near the lamp's axis) is the wall's own light; the canvas only darkens
  const sx = st.x ?? 520, sy = st.y ?? 880, S = (st.s ?? 1) * (1 + .012 * (fl - 1) * 8);
  g.translate(sx + (fl - 1) * 30, sy); g.scale(S, S);
  const ink = `rgba(${st.ink || '46,30,20'},1)`;
  g.filter = `blur(${(st.blur ?? 3) * (1 + (fl - 1) * 2)}px)`;
  g.fillStyle = ink; g.strokeStyle = ink; g.lineCap = 'round'; g.lineJoin = 'round';
  const bow = st.bow ?? 0, k = st.k ?? 0, tr = st.tr ?? 0, T = st.t ?? 0;
  // the body, kneeling (sitting on his heels), leaning forward a little as he bows
  g.save(); g.rotate(bow * .22);
  const body = new Path2D();
  body.moveTo(-150, 0); body.bezierCurveTo(-160, -40, -140, -95, -90, -110);     // heels, the seat
  body.bezierCurveTo(-70, -200, -80, -300, -40, -350);                           // the back up to the shoulders
  body.lineTo(30, -360); body.bezierCurveTo(70, -330, 80, -250, 70, -170);       // the chest
  body.bezierCurveTo(70, -140, 110, -110, 180, -100);                            // the thighs forward to the knee
  body.bezierCurveTo(205, -90, 205, -20, 190, 0); body.closePath();              // the knee down to the floor
  g.fill(body);
  // a sash at the waist, the jama's flare over the thighs (a slightly wider outline)
  g.beginPath(); g.ellipse(10, -150, 95, 34, -.08, 0, TAU); g.fill();
  // the head: bowed with the body plus a little more
  g.save(); g.translate(0, -360); g.rotate(bow * .35 - .02 * tr * Math.sin(T * 40));
  g.beginPath(); g.moveTo(-28, 0); g.lineTo(26, 4); g.lineTo(26, -40); g.lineTo(-24, -44); g.closePath(); g.fill();   // the neck
  const head = new Path2D();
  head.moveTo(-40, -50); head.bezierCurveTo(-52, -90, -40, -130, 0, -134);       // the back of the head
  head.lineTo(46, -126); head.lineTo(52, -104); head.lineTo(70, -90); head.lineTo(54, -84);   // the brow, the nose
  head.lineTo(56, -74); head.quadraticCurveTo(62, -62, 52, -56);                  // the moustache
  head.bezierCurveTo(60, -40, 48, -20, 30, -14);                                  // the beard
  head.bezierCurveTo(10, -8, -10, -20, -30, -30); head.closePath(); g.fill(head);
  // the turban: a wound dome over the head, the plume rising from its front and curling back, the pearl tassel at its side
  g.beginPath(); g.moveTo(-52, -110); g.bezierCurveTo(-64, -170, -20, -206, 22, -198); g.bezierCurveTo(60, -190, 72, -160, 62, -120); g.bezierCurveTo(30, -126, -10, -118, -52, -110); g.fill();
  g.beginPath(); g.moveTo(-16, -196); g.bezierCurveTo(-40, -260, -100, -270, -128, -236 + 4 * Math.sin(T * 3)); g.bezierCurveTo(-100, -250, -50, -240, -6, -190); g.fill();   // the turra plume
  for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-40 - i * 5, -150 + i * 16, 7, 0, TAU); g.fill(); }   // the tassel
  g.restore();
  // the far arm stays at his side, the hand on the thigh (until he bows, then both hands rest there)
  g.lineWidth = 38; g.beginPath(); g.moveTo(-20, -330); g.quadraticCurveTo(-30, -230, 40, -165); g.stroke();
  g.restore();
  // the sword arm: a shoulder, an elbow solved by two-bone IK, the hand on the hilt
  const sh = [10 + bow * 30, -330 + bow * 40];
  const handL = [150, -150], handR = [205, -392];                                  // lowered (before the knees) / raised (behind the neck)
  const kk = easeIO(clamp(k)), jitter = tr * 3 * Math.sin(T * 47);
  let hd = [lerp(handL[0], handR[0], kk) + jitter, lerp(handL[1], handR[1], kk) + jitter * .6];
  const grab = clamp(st.grab ?? 0), pull = clamp(st.pull ?? 0);
  hd = [hd[0] + grab * 40 + pull * 60, hd[1] + grab * 20 + pull * 150];           // the ministers draw the hand down and away
  const L1 = 150, L2 = 140, dx = hd[0] - sh[0], dy = hd[1] - sh[1], D = Math.min(L1 + L2 - 1, Math.hypot(dx, dy));
  const a0 = Math.atan2(dy, dx), cA = (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), el = [sh[0] + L1 * Math.cos(a0 + Math.acos(clamp(cA, -1, 1))), sh[1] + L1 * Math.sin(a0 + Math.acos(clamp(cA, -1, 1)))];
  if (bow < .9 || pull < 1) { g.lineWidth = 40; g.beginPath(); g.moveTo(sh[0], sh[1]); g.lineTo(el[0], el[1]); g.lineTo(hd[0], hd[1]); g.stroke(); g.beginPath(); g.arc(hd[0], hd[1], 26, 0, TAU); g.fill(); }
  // the sword: the blade from the hand; lowered it points down in front of the knees; raised it lies across his throat,
  // its edge at the neck; pulled away it swings down and drops out of his hand
  const bladeA = lerp(Math.PI * .5, Math.PI - .03, kk) - pull * 1.9 + jitter * .004, BL = 340, drop = pull * pull * 260;
  if (!(st.gone)) {
    g.save(); g.translate(hd[0] + pull * 40, hd[1] + drop); g.rotate(bladeA);
    g.lineWidth = 12; g.beginPath(); g.moveTo(0, 0); g.lineTo(BL, 0); g.stroke();                 // the blade
    g.beginPath(); g.moveTo(BL, -6); g.lineTo(BL + 26, 0); g.lineTo(BL, 6); g.fill();             // the point
    g.beginPath(); g.arc(-12, 0, 26, Math.PI * .5, Math.PI * 1.5); g.fill(); g.fillRect(-12, -26, 18, 52);   // the basket hilt
    g.lineWidth = 8; g.beginPath(); g.moveTo(-40, 0); g.lineTo(-64, 0); g.stroke();              // the spike
    g.restore();
  }
  // the ministers: two arms reaching in from the left: one hand closes on his wrist, one grips his shoulder
  const hand = (x, y, ang, k = 1) => { g.save(); g.translate(x, y); g.rotate(ang); g.beginPath(); g.ellipse(0, 0, 30 * k, 22 * k, 0, 0, TAU); g.fill();
    for (let i = 0; i < 4; i++) { g.lineWidth = 11 * k; g.beginPath(); g.moveTo(16 * k, (-14 + i * 9.5) * k); g.quadraticCurveTo(46 * k, (-20 + i * 10) * k, 50 * k, (-4 + i * 9) * k); g.stroke(); }
    g.lineWidth = 12 * k; g.beginPath(); g.moveTo(4 * k, -18 * k); g.quadraticCurveTo(30 * k, -34 * k, 40 * k, -22 * k); g.stroke(); g.restore(); };
  // the ministers: two standing men stepping in from the left (nearer the lamp, so their shadows are bigger), each
  // in a turban; the first takes his wrist, the second his shoulder
  const man = (x0, y0, sc, reach, e) => {
    g.save(); g.translate(x0, y0); g.scale(-sc, sc);
    const m = new Path2D();
    m.moveTo(-120, 200); m.bezierCurveTo(-130, 0, -110, -260, -80, -380);       // the back
    m.lineTo(-40, -430); m.lineTo(50, -430); m.bezierCurveTo(90, -380, 100, -260, 90, -120); m.lineTo(110, 200); m.closePath();   // shoulders, chest, the angarkha's flare
    g.fill(m);
    g.beginPath(); g.moveTo(-20, -430); g.lineTo(20, -430); g.lineTo(18, -470); g.lineTo(-18, -470); g.fill();       // the neck
    g.beginPath(); g.ellipse(6, -520, 44, 54, 0, 0, TAU); g.fill();                                                  // the head
    g.beginPath(); g.moveTo(40, -530); g.lineTo(62, -510); g.lineTo(44, -500); g.fill();                             // the nose
    g.beginPath(); g.ellipse(0, -572, 58, 34, -.1, 0, TAU); g.fill(); g.beginPath(); g.ellipse(-30, -590, 30, 22, -.4, 0, TAU); g.fill();   // the turban
    g.restore();
    // the reaching arm, shoulder to the target, and the hand closing on it
    const sx = x0 - 60 * sc, sy = y0 - 400 * sc, tx = lerp(sx + 120, reach[0], e), ty = lerp(sy + 60, reach[1], e);
    g.lineWidth = 40 * sc; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo((sx + tx) / 2, Math.min(sy, ty) - 30, tx, ty); g.stroke();
    g.save(); g.translate(tx, ty); g.scale(-1, 1); hand(0, 0, -Math.atan2(ty - sy, sx - tx) * .5, 1.5 * sc); g.restore();
  };
  if (grab > 0) {
    const e = easeOut(grab), e2 = easeOut(clamp(grab * 1.4 - .4));
    if (e2 > 0) man(lerp(1100, 640, e2), 30, 1.05, [sh[0] + 20, sh[1] - 22], e2);
    man(lerp(980, 520, e), 20, 1.12, [hd[0] + 26, hd[1] + 6], e);
  }
  g.restore(); g.filter = 'none';
  // a soft penumbra: the whole shadow again, wider and fainter (drawn by blurring a copy)
}
