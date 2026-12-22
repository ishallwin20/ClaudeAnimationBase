// lastdrop_props.js: the flat, thick-outlined cartoon kit of "आख़िरी बूँद": the drop with a face, the man, the plumbing
// diagram (tank, U-bend, tap), the fingers, the wash-basin tap, the commode.
const LINE = '#2B1B45', YEL = '#FFD02E', YELD = '#F2A900', SKIN = '#D9905F', SKIND = '#BF7547';
const FN = '"Baloo 2"';
function shape(c, col, w, draw) { c.beginPath(); draw(c); if (col) { c.fillStyle = col; c.fill(); } if (w) { c.strokeStyle = LINE; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(); } }
const oval = (c, x, y, rx, ry, col, w = 0, rot = 0) => shape(c, col, w, c => c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, TAU));
const box = (c, x, y, w, h, r, col, lw = 0) => shape(c, col, lw, c => c.roundRect(x, y, w, h, r));
const curve = (c, col, w, draw) => { c.beginPath(); draw(c); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
function at(c, x, y, s, rot, draw) { c.save(); c.translate(x, y); c.rotate(rot || 0); if (Array.isArray(s)) c.scale(s[0], s[1]); else c.scale(s, s); draw(); c.restore(); }
function label(c, txt, x, y, size, col = '#fff', o = {}) {
  c.save(); c.font = `800 ${size}px ${FN}`; c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  if (o.stroke !== 0) { c.strokeStyle = o.strokeCol || LINE; c.lineWidth = o.stroke || size * .22; c.strokeText(txt, x, y); }
  c.fillStyle = col; c.fillText(txt, x, y); c.restore();
}
// a pill label that pops in at age u
function tag(c, txt, x, y, u, col = '#fff', ink = LINE, size = 46) {
  const k = popK(u); if (u <= 0) return;
  at(c, x, y, k, 0, () => { c.font = `800 ${size}px ${FN}`; const w = c.measureText(txt).width + size * 1.1; box(c, -w / 2, -size * .85, w, size * 1.7, size * .85, col, 7); label(c, txt, 0, size * .09, size, ink, { stroke: .01 }); });
}
function burst(c, col, col2, t, x = 540, y = 1060) {   // slow-turning comic rays
  c.fillStyle = col; c.fillRect(0, 0, W, H); c.fillStyle = col2;
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * .08; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 1900, y + Math.sin(a) * 1900); c.lineTo(x + Math.cos(a + .22) * 1900, y + Math.sin(a + .22) * 1900); c.fill(); }
}
// the last drop. o: mood smug|happy|scared|bored|shades|sad, talk 0..1, look [-1..1, -1..1], arms up|hips|placard|bag
function drop(c, x, y, s, t, o = {}) {
  const m = o.mood || 'smug', sq = 1 + .035 * Math.sin(t * 7);
  at(c, x, y, [s * (o.sx || 1) * sq, s * (o.sy || 1) / sq], o.rot || 0, () => {
    const arm = (sd, ax, ay) => curve(c, LINE, 13, c => { c.moveTo(sd * 80, 25); c.quadraticCurveTo(sd * (Math.abs(ax) + 85) * .62, (25 + ay) / 2 + 22, sd * ax, ay); });
    const A = o.arms || 'hips';
    if (A === 'hips') { arm(1, 122, 62); arm(-1, 122, 62); }
    if (!o.noLegs) for (const sd of [-1, 1]) curve(c, LINE, 13, c => { c.moveTo(sd * 34, 88); c.lineTo(sd * 36, 132); c.lineTo(sd * 60, 134); });
    shape(c, YEL, 10, c => { c.moveTo(0, -150); c.bezierCurveTo(26, -92, 104, -40, 104, 22); c.bezierCurveTo(104, 78, 58, 108, 0, 108); c.bezierCurveTo(-58, 108, -104, 78, -104, 22); c.bezierCurveTo(-104, -40, -26, -92, 0, -150); });
    c.save(); c.globalAlpha = .55; oval(c, -52, -28, 13, 30, '#fff', 0, .5); c.restore();
    curve(c, YELD, 12, c => c.arc(0, 18, 78, .35, 1.5));
    const [lx, ly] = o.look || [0, 0], big = m === 'scared' ? 1.25 : 1, blink = m !== 'scared' && frac(t * .37 + .1) > .95;
    if (m === 'shades') {
      box(c, -80, -26, 72, 46, 14, '#1b1230', 6); box(c, 8, -26, 72, 46, 14, '#1b1230', 6); curve(c, '#1b1230', 10, c => { c.moveTo(-14, -12); c.lineTo(14, -12); });
      curve(c, 'rgba(255,255,255,.7)', 6, c => { c.moveTo(-64, -12); c.lineTo(-50, 4); c.moveTo(24, -12); c.lineTo(38, 4); });
    } else for (const sd of [-1, 1]) {
      if (blink) { curve(c, LINE, 9, c => { c.moveTo(sd * 36 - 20, -4); c.lineTo(sd * 36 + 20, -4); }); continue; }
      oval(c, sd * 36, -6, 27 * big, 31 * big, '#fff', 7); oval(c, sd * 36 + lx * 10, -4 + ly * 12, m === 'scared' ? 7 : 13, m === 'scared' ? 7 : 14, LINE);
      if (m === 'bored') { inside(c, (() => { const p = new Path2D(); p.ellipse(sd * 36, -6, 27, 31, 0, 0, TAU); return p; })(), () => { c.fillStyle = YELD; c.fillRect(-80, -50, 160, 40); }); curve(c, LINE, 8, c => { c.moveTo(sd * 36 - 26, -10); c.lineTo(sd * 36 + 26, -10); }); }
    }
    const br = { smug: [-46, -58], happy: [-54, -58], scared: [-52, -66], bored: null, shades: [-46, -44], sad: [-46, -60] }[m];
    if (br) for (const sd of [-1, 1]) curve(c, LINE, 9, c => { const inn = m === 'smug' ? 12 : m === 'scared' || m === 'sad' ? -12 : 0; c.moveTo(sd * 16, br[0] + inn); c.lineTo(sd * 60, br[1] + (m === 'smug' ? -4 : 8)); });
    const tk = o.talk || 0;
    if (tk > .08 || m === 'scared') { const h = m === 'scared' ? 20 + 14 * tk : 8 + 24 * tk; oval(c, 0, 58, 27, h, '#7a1430', 7); inside(c, (() => { const p = new Path2D(); p.ellipse(0, 58, 24, h - 2, 0, 0, TAU); return p; })(), () => oval(c, 0, 58 + h, 20, 14, '#FF7B8A')); }
    else if (m === 'bored' || m === 'sad') curve(c, LINE, 9, c => { c.moveTo(-22, 64); c.quadraticCurveTo(0, 48, 22, 64); });
    else curve(c, LINE, 9, c => { c.moveTo(-32, 48); c.quadraticCurveTo(6, 82, 38, 42); });
    if (A === 'up') { arm(1, 132, -70 + 8 * Math.sin(t * 22)); arm(-1, 132, -70 - 8 * Math.sin(t * 22)); }
    if (A === 'bag') { arm(-1, 120, 60); arm(1, 128, 74); box(c, 92, 74, 92, 68, 12, '#B5532A', 8); curve(c, LINE, 8, c => c.arc(138, 72, 18, Math.PI, 0)); }
    if (A === 'watch') { arm(-1, 122, 62); arm(1, 58, 74); }
    if (A === 'placard') {
      box(c, -170, 84, 340, 132, 10, '#fff', 9); label(c, 'आख़िरी बूँद', 0, 130, 54, LINE, { stroke: .01 }); label(c, 'क़ैदी नं. 420', 0, 184, 34, '#C22', { stroke: .01 });
      for (const sd of [-1, 1]) oval(c, sd * 150, 92, 17, 17, YEL, 8);
    }
  });
}
// the man, front view; origin at his feet, ~900 tall. o: face shock|smile|blush|awkward|proud, patch 0..1, arms, coat, talk
function man(c, x, y, s, t, o = {}) {
  const f = o.face || 'smile', shirt = o.coat ? '#F6FAFF' : (o.shirt || '#2FB6A8'), pant = o.pant || '#C9A36A', pantD = '#7D5A2E';
  at(c, x, y, s, 0, () => {
    for (const sd of [-1, 1]) shape(c, '#4A2E22', 9, c => { c.moveTo(sd * 30, -26); c.lineTo(sd * 110, -26); c.quadraticCurveTo(sd * 165, -22, sd * 160, 6); c.lineTo(sd * 30, 6); c.closePath(); });
    shape(c, pant, 10, c => { c.moveTo(-128, -440); c.lineTo(128, -440); c.lineTo(140, -20); c.lineTo(26, -20); c.lineTo(6, -300); c.lineTo(-6, -300); c.lineTo(-26, -20); c.lineTo(-140, -20); c.closePath(); });
    if (o.patch > 0) at(c, 42, -330, o.patch, 0, () => { shape(c, pantD, 0, c => { c.moveTo(-34, -46); c.bezierCurveTo(6, -72, 58, -44, 50, -8); c.bezierCurveTo(74, 14, 50, 54, 22, 44); c.bezierCurveTo(12, 84, -22, 74, -20, 38); c.bezierCurveTo(-56, 30, -58, -22, -34, -46); }); oval(c, 14, 100, 9, 13, pantD); oval(c, 62, 70, 7, 9, pantD); });
    curve(c, LINE, 6, c => { c.moveTo(0, -420); c.lineTo(0, -318); });
    const armL = (sd, P) => { for (const [w, col] of [[74, LINE], [56, shirt]]) curve(c, col, w, c => { c.moveTo(sd * 138, -690); c.lineTo(P[0][0], P[0][1]); }); for (const [w, col] of [[58, LINE], [40, SKIN]]) curve(c, col, w, c => { c.moveTo(P[0][0], P[0][1]); c.lineTo(P[1][0], P[1][1]); }); for (const [w, col] of [[74, LINE], [56, shirt]]) curve(c, col, w, c => { c.moveTo(sd * 138, -690); c.lineTo(lerp(sd * 138, P[0][0], .8), lerp(-690, P[0][1], .8)); }); oval(c, P[1][0], P[1][1], 32, 32, SKIN, 9); };
    const A = { down: [[190, -560], [188, -430]], hips: [[262, -560], [150, -455]], head: [[262, -740], [170, -890]], point: [[262, -590], [330, -760]] };
    const aR = o.armR || o.arms || 'down', aL = o.armL || o.arms || 'down', side = (sd, k) => A[k].map(p => [sd * p[0], p[1]]);
    if (aR !== 'point') armL(1, side(1, aR)); armL(-1, side(-1, aL));
    shape(c, shirt, 10, c => { c.moveTo(-60, -752); c.quadraticCurveTo(-164, -742, -166, -670); c.lineTo(-140, o.coat ? -330 : -424); c.lineTo(140, o.coat ? -330 : -424); c.lineTo(166, -670); c.quadraticCurveTo(164, -742, 60, -752); c.closePath(); });
    curve(c, LINE, 6, c => { c.moveTo(0, -735); c.lineTo(0, o.coat ? -334 : -428); }); for (let i = 0; i < 4; i++) oval(c, 14, -690 + i * 68, 6, 6, LINE);
    if (o.coat) { curve(c, '#4B5A7A', 13, c => { c.moveTo(-58, -746); c.quadraticCurveTo(-60, -560, 40, -600); }); oval(c, 48, -600, 22, 22, '#B9C6DD', 8); box(c, 62, -540, 60, 44, 6, '#fff', 6); shape(c, '#E33', 0, c => { c.rect(86, -534, 12, 32); c.rect(76, -524, 32, 12); }); }
    else if (o.arms !== 'none') { box(c, -112, -446, 224, 32, 6, '#4A2E22', 8); box(c, -22, -450, 44, 40, 6, '#E9C24B', 7); }
    if (aR === 'point') armL(1, side(1, 'point'));
    // the head
    at(c, o.hx || 0, -760, 1, (o.tilt || 0), () => {
      box(c, -34, -36, 68, 60, 20, SKIND, 9);
      for (const sd of [-1, 1]) oval(c, sd * 112, -140, 24, 32, SKIN, 9);
      shape(c, SKIN, 10, c => { c.moveTo(-110, -190); c.bezierCurveTo(-116, -70, -70, -14, 0, -14); c.bezierCurveTo(70, -14, 116, -70, 110, -190); c.bezierCurveTo(100, -270, -100, -270, -110, -190); });
      shape(c, '#2A1A2E', 9, c => { c.moveTo(-122, -168); c.bezierCurveTo(-150, -290, -50, -326, 20, -306); c.bezierCurveTo(110, -312, 142, -240, 122, -168); c.bezierCurveTo(104, -214, 70, -226, 30, -222); c.bezierCurveTo(-30, -216, -90, -226, -122, -168); });
      const sh = f === 'shock';
      if (f === 'blush' || f === 'awkward') { c.save(); c.globalAlpha = .6; oval(c, -66, -98, 28, 18, '#FF5A4A'); oval(c, 66, -98, 28, 18, '#FF5A4A'); c.restore(); }
      for (const sd of [-1, 1]) {
        if (f === 'proud') { curve(c, LINE, 10, c => c.arc(sd * 44, -136, 20, Math.PI * 1.1, Math.PI * 1.9)); }
        else { const lk = o.look || [0, 0]; oval(c, sd * 44, -144, sh ? 29 : 23, sh ? 33 : 26, '#fff', 7); oval(c, sd * 44 + lk[0] * 9, -142 + lk[1] * 14, sh ? 9 : 11, sh ? 9 : 12, LINE); }
        curve(c, '#2A1A2E', 15, c => { const u = sh ? -24 : 0, q = f === 'awkward' || f === 'blush' ? 10 : 0; c.moveTo(sd * 20, -186 + u - q); c.quadraticCurveTo(sd * 46, -204 + u, sd * 72, -186 + u + q); });
      }
      const tk = o.talk || 0;
      if (sh || tk > .08) oval(c, 0, -46, sh ? 24 : 26, sh ? 22 : 7 + 16 * tk, '#6b1428', 7);
      else if (f === 'awkward' || f === 'blush') curve(c, LINE, 9, c => { c.moveTo(-34, -46); c.quadraticCurveTo(-17, -58, 0, -46); c.quadraticCurveTo(17, -34, 34, -46); });
      else curve(c, LINE, 10, c => { c.moveTo(-40, -56); c.quadraticCurveTo(0, -20, 40, -56); });
      shape(c, '#2A1A2E', 6, c => { c.moveTo(0, -92); c.bezierCurveTo(30, -108, 62, -92, 76, -72); c.bezierCurveTo(50, -66, 22, -66, 0, -78); c.bezierCurveTo(-22, -66, -50, -66, -76, -72); c.bezierCurveTo(-62, -92, -30, -108, 0, -92); });
      shape(c, SKIND, 7, c => c.ellipse(0, -112, 17, 21, 0, 0, TAU));
      if (f === 'awkward' || sh) for (const [i, p] of [[-126, -210], [130, -196]].entries()) { const q = frac(t * .8 + i * .5); c.save(); c.globalAlpha = 1 - q; oval(c, p[0], p[1] + q * 70, 10, 15, '#8FE3FF', 5); c.restore(); }
    });
  });
}
// ---------- the plumbing ----------
// the pipe's centre line as a dense polyline; the front section (s > PIVOT) turns by `rot` about the pivot
const PIPE = (() => {
  const B = [[[400, 880], [400, 960], [396, 1010], [396, 1060]], [[396, 1060], [396, 1200], [480, 1236], [566, 1200]], [[566, 1200], [640, 1168], [650, 1070], [738, 1060]], [[738, 1060], [840, 1050], [872, 1120], [880, 1250]]];
  const P = []; B.forEach((b, i) => { for (let k = i ? 1 : 0; k <= 30; k++) { const u = k / 30, v = 1 - u; P.push([0, 1].map(d => v * v * v * b[0][d] + 3 * v * v * u * b[1][d] + 3 * v * u * u * b[2][d] + u * u * u * b[3][d])); } });
  return P;
})();
const BEND = .43, PIVOT = .7;
const PV = PIPE[Math.round(PIVOT * (PIPE.length - 1))];
function pipeAt(s, rot = 0) {
  const n = PIPE.length - 1, q = clamp(s) * n, i = Math.min(n - 1, Math.floor(q)), k = q - i, tw = (p, j) => { const g = ease(seg(j / n, PIVOT - .06, PIVOT + .1)) * rot, x = p[0] - PV[0], y = p[1] - PV[1]; return [PV[0] + x * Math.cos(g) - y * Math.sin(g), PV[1] + x * Math.sin(g) + y * Math.cos(g)]; };
  const a = tw(PIPE[i], i), b = tw(PIPE[i + 1], i + 1); return { x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k), a: Math.atan2(b[1] - a[1], b[0] - a[0]) };
}
const run = (c, s0, s1, rot) => { for (let i = 0; i <= 80; i++) { const p = pipeAt(lerp(s0, s1, i / 80), rot); i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); } };
// o: rot (the front swings), fill 0..1 (the tank), finger (null or its s on the pipe), press 0..1, inPipe() draws in the pipe
function plumbing(c, t, o = {}) {
  const rot = o.rot || 0, body = '#8E7BE0', bodyL = '#A897F0', f = o.finger;
  // the body, side view: back, seat, belly, and the front that carries the pipe
  const torso = c => { c.moveTo(215, 560); c.bezierCurveTo(175, 740, 90, 850, 110, 1040); c.bezierCurveTo(122, 1180, 220, 1262, 330, 1282); c.lineTo(560, 1290); c.bezierCurveTo(640, 1240, 690, 1190, 720, 1120); c.bezierCurveTo(760, 960, 700, 760, 690, 560); };
  curve(c, LINE, 156, c => run(c, .66, .985, rot)); shape(c, body, 10, torso); curve(c, body, 138, c => run(c, .6, .985, rot));
  c.save(); c.globalAlpha = .5; curve(c, bodyL, 14, c => { c.moveTo(232, 640); c.bezierCurveTo(200, 780, 132, 880, 146, 1030); }); c.restore();
  // गोटियाँ: they bob when the fingers pass
  const bob = f != null ? 26 * Math.exp(-(((f - .6) / .09) ** 2)) : 0;
  oval(c, 628, 1296 + bob, 74, 84, '#7763CC', 10, .15); oval(c, 700, 1290 + bob * .7, 70, 80, body, 10, -.15);
  // the pipe
  curve(c, LINE, 104, c => run(c, 0, 1, rot)); curve(c, '#DDF4FF', 86, c => run(c, 0, 1, rot)); curve(c, '#5FA8D8', 62, c => run(c, 0, 1, rot));
  // the tank
  const tk = c => { c.moveTo(352, 890); c.bezierCurveTo(200, 850, 210, 650, 400, 650); c.bezierCurveTo(590, 650, 600, 850, 448, 890); c.closePath(); };
  shape(c, '#DDF4FF', 12, tk);
  if (o.fill > .01) { const p = new Path2D(); tk(p); inside(c, p, () => { const y = lerp(895, 690, o.fill); c.fillStyle = YEL; c.beginPath(); c.moveTo(180, y); for (let x = 180; x <= 620; x += 20) c.lineTo(x, y + 7 * Math.sin(x * .03 + t * 9)); c.lineTo(620, 920); c.lineTo(180, 920); c.fill(); }); shape(c, null, 12, tk); }
  // the tap's mouth
  const e = pipeAt(1, rot); at(c, e.x, e.y, 1, e.a, () => { box(c, -34, -68, 50, 136, 14, '#C7D3E3', 10); });
  if (o.inPipe) o.inPipe(rot);
  // the fingers: from below, pressing the pipe at s = f
  if (f != null) {
    const p = pipeAt(f, 0), pr = o.press ?? 1, ty = Math.max(p.y + 58, f < BEND ? 1262 : 0) + (1 - pr) * 260, tx = p.x - 16;
    for (const [dx, dy] of [[52, 16], [0, 0]]) at(c, tx + dx - 12, ty + dy, 1, .12, () => { box(c, -32, 0, 64, 1300, 32, SKIN, 10); box(c, -17, 12, 34, 42, 15, '#F7CDB0', 6); curve(c, SKIND, 7, c => { c.moveTo(-14, 130); c.lineTo(16, 130); }); });
    if (pr > .9) for (let i = 0; i < 3; i++) { const q = frac(t * 1.6 + i / 3); c.save(); c.globalAlpha = 1 - q; shape(c, null, 0, () => {}); c.strokeStyle = '#7CFFB2'; c.lineWidth = 9; c.beginPath(); c.ellipse(tx, ty + 4, 50 + q * 70, 18 + q * 24, 0, 0, TAU); c.stroke(); c.restore(); }
  }
}
// the drop riding inside the pipe at s
function riding(c, s, rot, t, o = {}) { const p = pipeAt(s, rot); drop(c, p.x + (o.dx || 0), p.y + (o.dy || 0), o.s || .5, t, o); }
function basinTap(c, x, y, s, t, o = {}) {   // the tap that gets the blame
  at(c, x, y, s, o.rot || 0, () => {
    box(c, -60, -40, 120, 230, 26, '#C7D3E3', 11);
    curve(c, LINE, 96, c => { c.moveTo(0, 0); c.bezierCurveTo(0, -150, 210, -150, 210, 30); }); curve(c, '#C7D3E3', 74, c => { c.moveTo(0, 0); c.bezierCurveTo(0, -150, 210, -150, 210, 26); });
    box(c, -72, -150, 144, 44, 22, '#E94F5B', 10); box(c, -14, -112, 28, 60, 8, '#9FB0C6', 8);
    for (const sd of [-1, 1]) { oval(c, sd * 30, 30, 24, 28, '#fff', 7); oval(c, sd * 30 - 6, 32, 9, 9, LINE); curve(c, LINE, 9, c => { c.moveTo(sd * 12, -14); c.lineTo(sd * 50, -4); }); }
    oval(c, 0, 100, 18, 12 + 10 * (o.talk || 0), '#3a4760', 7);
    curve(c, LINE, 13, c => { c.moveTo(-60, 90); c.lineTo(-130, 60); c.lineTo(-150, -10); }); curve(c, LINE, 13, c => { c.moveTo(60, 90); c.lineTo(130, 120); c.lineTo(80, 150); });
  });
}
function commode(c, x, y, s, front) {
  at(c, x, y, s, 0, () => {
    if (!front) { box(c, -190, -420, 380, 330, 30, '#EAF4FF', 11); oval(c, 0, -372, 34, 18, '#B9CDE2', 8); oval(c, 0, 0, 290, 92, '#fff', 11); oval(c, 0, 4, 220, 60, '#4FB6E8', 9); return; }
    const p = new Path2D(); p.rect(-400, 4, 800, 800);
    shape(c, '#fff', 11, c => { c.moveTo(-290, 4); c.bezierCurveTo(-280, 190, -150, 230, -130, 300); c.lineTo(-160, 390); c.lineTo(160, 390); c.lineTo(130, 300); c.bezierCurveTo(150, 230, 280, 190, 290, 4); c.bezierCurveTo(280, 126, -280, 126, -290, 4); });
  });
}
function bubble(c, x, y, w, h, u, tail, draw) { if (u <= 0) return; at(c, x, y, popK(u), 0, () => { shape(c, '#fff', 9, c => { c.moveTo(tail[0], tail[1]); c.lineTo(tail[2], tail[3]); c.lineTo(tail[4], tail[5]); c.closePath(); }); box(c, -w / 2, -h / 2, w, h, 44, '#fff', 9); shape(c, '#fff', 0, c => { c.moveTo(tail[0], tail[1]); c.lineTo(tail[2], tail[3]); c.lineTo(tail[4], tail[5]); c.closePath(); }); draw(); }); }
