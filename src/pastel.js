// pastel.js: the Pastel style, a soft watercolour-gouache picture-book cinemagraph on cine.js (load after cine.js and
// storybook.js, whose shape helpers it borrows with the boil off). The look, copied from an Instagram reel the owner
// shared (Nov 2026: a blue Bal Krishna, chin on his hands, against a sleeping calf):
//   - a near-white page; behind the figures one ragged dry-brush swash of peach with powder-blue patches at its sides
//   - figures in transparent washes: blotchy value inside a shape, a darker wet edge where the paint pooled, fine
//     granulation dots, a faint broken pencil contour in places; no hard cartoon outline
//   - big glossy eyes (white, a dark iris, two glints, an inked upper lid), lavender blush, a tiny nose and smile
//   - small doodles around them: white dry-brush arrows, teal and pink "sound" arcs, inky grass hatching
//   - one serif line of text under the picture; tiny, slow motion (eyes, a head tilt, a swinging foot): a cinemagraph
// Everything static is baked once into canvases (paBake) and moved as a whole, so frames render in a few ms.
const PA = { page: '#FBF8F7', ink: '#2A2433', font: 'EB Garamond', text: '#231F26' };
SB.boil = 0; SB.paper = .55;
LOOK.bloom = 0; LOOK.vignette = 0; LOOK.grain = 0;

// ---------- baking ----------
// paBake(key, [x0, y0, w, h], draw) draws once into a canvas covering that screen box and caches it; paPut(c, s) lays
// it back at its place (under whatever transform c has: rotate a baked limb about its pivot).
const PA_CACHE = new Map();
function paBake(key, box, draw) {
  let s = PA_CACHE.get(key); if (s) return s;
  const [x0, y0, w, h] = box, cv = document.createElement('canvas'); cv.width = Math.ceil(w); cv.height = Math.ceil(h);
  const q = cv.getContext('2d'); q.translate(-x0, -y0); q.lineCap = 'round'; q.lineJoin = 'round'; draw(q);
  s = { cv, x0, y0 }; PA_CACHE.set(key, s); return s;
}
const paPut = (c, s, a = 1) => { if (a < 1) { c.save(); c.globalAlpha *= a; c.drawImage(s.cv, s.x0, s.y0); c.restore(); } else c.drawImage(s.cv, s.x0, s.y0); };
// about(c, x, y, rot, sx, sy, draw): draw under a rotation/scale about (x, y)
function about(c, x, y, rot, sx, sy, draw) { c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(sx ?? 1, sy ?? sx ?? 1); c.translate(-x, -y); draw(); c.restore(); }

// ---------- textures ----------
let PA_GRAIN = null;
function paGrainTile() {
  if (PA_GRAIN) return PA_GRAIN;
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const q = cv.getContext('2d'), r = lcg(41);
  for (let i = 0; i < 1500; i++) { q.fillStyle = `rgba(30,20,40,${.05 + r() * .16})`; q.beginPath(); q.arc(r() * 256, r() * 256, .5 + r() * 1.3, 0, TAU); q.fill(); }
  for (let i = 0; i < 300; i++) { q.fillStyle = `rgba(255,255,255,${.15 + r() * .25})`; q.beginPath(); q.arc(r() * 256, r() * 256, .6 + r() * 1.4, 0, TAU); q.fill(); }
  return (PA_GRAIN = cv);
}
const paKey = pts => Math.abs(pts.length * 7.7 + pts[0][0] * 1.3 + pts[0][1] * 2.9 + pts[pts.length >> 1][0] * .7 + pts[pts.length >> 1][1] * 1.9) + 1;
const paBox = pts => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [x0, y0, x1, y1]; };

// ---------- the wash ----------
// paWash(c, pts, col, o): a transparent watercolour shape. o:
//   dk / lt    the darker and lighter paint (default: col mixed toward indigo / white)
//   edge       width of the darker wet edge inside the outline (10; 0 none), edgeA its strength (.45)
//   blot       how many soft blotches of dk/lt inside (per 10k px², 1.1), blotA (.22)
//   shade      [angle, amount]: the far side a little darker, a soft gradient (e.g. [.9, .25] darker toward the bottom)
//   hi         [x, y, r, a]: a soft light patch (a cheek, a shoulder)
//   gran       granulation dots (.35), line [col, w, a]: a broken pencil contour, alpha, seed
function paWash(c, pts, col, o = {}) {
  const r = lcg(Math.floor(Math.abs(o.seed ?? paKey(pts)) * 1000) % 233280 + 3);
  const dk = o.dk || mixCol(col, '#24204A', .32), lt = o.lt || mixCol(col, '#FFFFFF', .35);
  const [x0, y0, x1, y1] = paBox(pts), bw = x1 - x0, bh = y1 - y0, R = Math.max(bw, bh);
  c.save(); if (o.alpha != null) c.globalAlpha *= o.alpha;
  // the body of paint, with a slightly bled second pass for a soft ragged rim
  c.fillStyle = col; sbPath(c, pts); c.fill();
  c.globalAlpha *= .35; sbPath(c, pts.map(([x, y]) => [x + (r() - .5) * 5, y + (r() - .5) * 5])); c.fill();
  c.restore();
  c.save(); if (o.alpha != null) c.globalAlpha *= o.alpha; sbPath(c, pts); c.clip();
  if (o.shade) {
    const [ang, k] = o.shade, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, dx = Math.cos(ang) * R / 2, dy = Math.sin(ang) * R / 2;
    const g = c.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy); g.addColorStop(0, rgba(lt, k * .6)); g.addColorStop(.45, rgba(col, 0)); g.addColorStop(1, rgba(dk, k));
    c.fillStyle = g; c.fillRect(x0 - 4, y0 - 4, bw + 8, bh + 8);
  }
  // blotches: where the brush laid more or less paint
  const nb = Math.max(3, Math.round(bw * bh / 10000 * (o.blot ?? 1.6))), bA = o.blotA ?? .32;
  for (let i = 0; i < nb; i++) {
    const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), rr = (.12 + r() * .25) * Math.min(R, 260), dark = r() < .55;
    const g = c.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, rgba(dark ? dk : lt, bA * (.5 + r() * .5))); g.addColorStop(1, rgba(dark ? dk : lt, 0));
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rr, rr * (.6 + r() * .5), r() * TAU, 0, TAU); c.fill();
  }
  // wet strokes: a few broad soft brush passes, lighter and darker, blurred into the wash (wet-in-wet)
  const ns = o.strokes ?? Math.max(2, nb >> 1);
  if (ns) { c.filter = `blur(${Math.max(2, Math.min(R, 400) * .035)}px)`; c.lineCap = 'round';
    for (let i = 0; i < ns; i++) { const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), l = (.25 + r() * .4) * R, a = (o.ang ?? -.5) + (r() - .5) * .9, b = (r() - .5) * l * .4, dark = r() < .45;
      c.strokeStyle = rgba(dark ? dk : lt, (dark ? .16 : .26) * (.6 + r() * .4)); c.lineWidth = (.08 + r() * .12) * Math.min(R, 400);
      c.beginPath(); c.moveTo(x - Math.cos(a) * l / 2, y - Math.sin(a) * l / 2); c.quadraticCurveTo(x - Math.sin(a) * b, y + Math.cos(a) * b, x + Math.cos(a) * l / 2, y + Math.sin(a) * l / 2); c.stroke(); }
    c.filter = 'none'; }
  // back-runs: a few cauliflower edges where wet paint crept into a drying patch
  for (let i = 0; i < (o.blooms ?? (R > 600 ? Math.min(4, nb >> 2) : 0)); i++) {
    const x = lerp(x0, x1, .2 + r() * .6), y = lerp(y0, y1, .2 + r() * .6), rr = (.08 + r() * .14) * Math.min(R, 300);
    c.strokeStyle = rgba(dk, .12 + r() * .1); c.lineWidth = 2 + r() * 3; c.beginPath(); sbBlob(x, y, rr, rr * .8, { wob: .18, seed: i + x }).forEach(([px, py], j) => j ? c.lineTo(px, py) : c.moveTo(px, py)); c.closePath(); c.stroke();
  }
  if (o.hi) { const [hx, hy, hr, ha = .5] = o.hi, g = c.createRadialGradient(hx, hy, 0, hx, hy, hr); g.addColorStop(0, rgba(lt, ha)); g.addColorStop(1, rgba(lt, 0)); c.fillStyle = g; c.fillRect(hx - hr, hy - hr, hr * 2, hr * 2); }
  // the wet edge: paint pools and dries darker along the rim
  const ew = o.edge ?? 10;
  if (ew > 0) { c.filter = `blur(${Math.max(1, ew * .35)}px)`; c.strokeStyle = rgba(dk, o.edgeA ?? .45); c.lineWidth = ew; sbPath(c, pts); c.stroke(); c.filter = 'none'; }
  // granulation
  if ((o.gran ?? .16) > 0) { c.globalAlpha *= o.gran ?? .16; c.globalCompositeOperation = 'multiply'; c.fillStyle = c.createPattern(paGrainTile(), 'repeat'); c.fillRect(x0, y0, bw, bh); }
  c.restore();
  if (o.line) paSketch(c, pts, ...o.line);
}
const paEll = (c, x, y, rx, ry, col, o = {}) => paWash(c, sbBlob(x, y, rx, ry, { wob: o.wob ?? .02, rot: o.rot, pear: o.pear, top: o.top, seed: o.seed }), col, o);
const paPoly = (c, P, col, o = {}) => paWash(c, sbPoly(P, { n: o.n || 8, jit: o.jit ?? 1 }), col, o);

// paSketch(c, pts, col, w, a, closed): a broken coloured-pencil contour along the points: short runs of slightly
// varying weight with gaps, drawn twice a hair apart.
function paSketch(c, pts, col = PA.ink, w = 2.5, a = .55, closed = true) {
  const r = lcg(Math.floor(paKey(pts) * 997) % 233280 + 11), n = pts.length, N = closed ? n : n - 1;
  c.save(); c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
  for (let pass = 0; pass < 2; pass++) {
    const ox = (r() - .5) * 1.6, oy = (r() - .5) * 1.6;
    let i = 0;
    while (i < N) {
      const run = 4 + (r() * 10 | 0), gap = r() < .3 ? 1 + (r() * 3 | 0) : 0;
      c.globalAlpha = a * (pass ? .45 : 1) * (.6 + r() * .4); c.lineWidth = w * (.6 + r() * .6);
      c.beginPath(); c.moveTo(pts[i % n][0] + ox, pts[i % n][1] + oy);
      for (let k = 1; k <= run && i + k <= N; k++) c.lineTo(pts[(i + k) % n][0] + ox, pts[(i + k) % n][1] + oy);
      c.stroke(); i += run + gap;
    }
  }
  c.restore();
}
// paStroke(c, P, w, col, a): a single soft brush mark along a curve (hair dabs, folds, a lid)
function paStroke(c, P, w, col, a = 1, o = {}) { sbLine(c, P, w, col, { taper: o.taper ?? .7, alpha: a, trem: o.trem ?? .6 }); }

// ---------- faces ----------
// paEye(c, x, y, rx, ry, o): a big glossy chibi eye. o: look [-1..1, -1..1] (the iris slides that way), blink (0..1:
// the lid comes down; 1 = a closed curve), happy (a closed ∩ arc), iris colour, lash (the outer flick: 1 right, -1 left)
function paEye(c, x, y, rx, ry, o = {}) {
  const bl = clamp(o.blink || 0), ink = o.ink || PA.ink, side = o.lash || 1;
  if (o.happy) { paStroke(c, [[x - rx * 1.05, y + ry * .25], [x, y - ry * .45], [x + rx * 1.05, y + ry * .25]], rx * .26, ink, .95, { taper: .4 }); return; }
  if (bl > .85) { paStroke(c, [[x - rx * 1.05, y], [x, y + ry * .32], [x + rx * 1.05, y]], rx * .24, ink, .95, { taper: .4 }); paStroke(c, [[x + side * rx * .95, y + ry * .02], [x + side * rx * 1.3, y - ry * .2]], rx * .12, ink, .9); return; }
  const [lx, ly] = o.look || [0, 0], top = y - ry + bl * ry * 1.9;
  c.save();
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.clip();
  c.fillStyle = '#FFFDFB'; c.fillRect(x - rx, y - ry, rx * 2, ry * 2);
  const ix = x + lx * rx * .42, iy = y + ly * ry * .3 + ry * .08, irx = rx * .78, iry = ry * .84;
  const g = c.createRadialGradient(ix, iy + iry * .35, 1, ix, iy, iry); g.addColorStop(0, o.iris || '#5A3A2A'); g.addColorStop(.55, '#2B1E22'); g.addColorStop(1, '#17121A');
  c.fillStyle = g; c.beginPath(); c.ellipse(ix, iy, irx, iry, 0, 0, TAU); c.fill();
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(ix - irx * .32, iy - iry * .38, irx * .32, iry * .28, -.4, 0, TAU); c.fill();
  c.globalAlpha = .9; c.beginPath(); c.arc(ix + irx * .34, iy + iry * .36, irx * .13, 0, TAU); c.fill(); c.globalAlpha = 1;
  // a little sky-blue light at the bottom of the white, as in the reference
  c.fillStyle = 'rgba(150,190,235,.25)'; c.fillRect(x - rx, y + ry * .55, rx * 2, ry);
  // the lid
  if (bl > 0) { c.fillStyle = o.skin || '#6E82CC'; c.fillRect(x - rx - 2, y - ry - 2, rx * 2 + 4, top - (y - ry) + 2); }
  c.restore();
  // the inked upper lid and its outer flick
  const ly0 = Math.max(y - ry * .92, top);
  paStroke(c, [[x - rx * 1.02, ly0 + ry * .35], [x - rx * .4, ly0 - ry * .02], [x + rx * .4, ly0 - ry * .02], [x + rx * 1.02, ly0 + ry * .35]].map(([px, py]) => [px, bl ? py : py]), rx * .2, ink, .95, { taper: .55 });
  paStroke(c, [[x + side * rx * .85, ly0 + ry * .2], [x + side * rx * 1.25, ly0 - ry * .08]], rx * .12, ink, .9);
  paStroke(c, [[x - rx * .5, y + ry * .98], [x + rx * .5, y + ry * .98]], rx * .06, ink, .25);
}
// paBlush(c, x, y, r, col, a)
function paBlush(c, x, y, r, col = '#C792D6', a = .55) {
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(.6, rgba(col, a * .45)); g.addColorStop(1, rgba(col, 0));
  c.save(); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, r, r * .75, 0, 0, TAU); c.fill(); c.restore();
}

// ---------- the page ----------
// paSwash(c, o): the backdrop: a peach dry-brush swash across the middle of the page with a ragged top (a few soft
// peaks), powder-blue patches at its sides, rough white at the bottom. o: y0 (top of the peaks), y1 (the bottom), peach,
// blue, seed
function paSwash(c, o = {}) {
  const r = lcg(o.seed || 17), y0 = o.y0 ?? 600, y1 = o.y1 ?? 1310, peach = o.peach || '#F0DCCB', blue = o.blue || '#B7DCE2';
  // the peach: a ragged ridge of peaks across the top, laid in several thin, jittered layers for a soft dry edge
  const ridge = []; for (let i = 0; i <= 40; i++) { const x = -40 + i / 40 * (W + 80); ridge.push([x, y0 + 140 - 150 * Math.exp(-Math.pow((x - (o.peak ?? 560)) / 260, 2)) - 70 * Math.exp(-Math.pow((x - 150) / 160, 2)) + vnoise(i * .9, 3) * 38 + (r() - .5) * 26]); }
  const body = [...ridge, [W + 40, y1], [-40, y1]];
  for (let k = 0; k < 6; k++) {
    const q = body.map(([x, y], i) => [x + (r() - .5) * 18, y + (i < ridge.length ? (r() - .3) * 34 : (r() - .5) * 40)]);
    paWash(c, q, peach, { alpha: k ? .16 : .85, edge: k ? 0 : 6, edgeA: .2, blot: .25, blotA: .14, gran: .25, seed: k + 2 });
  }
  // dry-brush strokes at the top edge, as if the swash was laid with a flat brush
  for (let i = 0; i < 26; i++) { const x = r() * W, y = y0 + 80 + r() * 120; sbDry(c, [[x - 70, y + r() * 30], [x, y - 40 - r() * 60], [x + 40, y - 70 - r() * 40]], 30 + r() * 30, peach, .35, 10, { dry: .35, fade: .8 }); }
  // the blue patches at the sides, washed over the peach
  const blob = (cx, cy, rx, ry, s) => { for (let k = 0; k < 4; k++) paWash(c, sbBlob(cx + (r() - .5) * 20, cy + (r() - .5) * 20, rx * (1 + (r() - .5) * .1), ry, { wob: .22, n: 60, seed: s + k }), blue, { alpha: k ? .22 : .8, edge: k ? 0 : 8, edgeA: .25, blot: .6, blotA: .25, gran: .3, seed: s + k }); };
  for (const b of o.blues || [[60, 980, 170, 150, 5], [1010, 830, 140, 230, 9]]) {
    blob(...b); const [cx, cy, rx, ry] = b;
    for (let i = 0; i < 14; i++) { const a = r() * TAU, ex = cx + Math.cos(a) * rx * .95, ey = cy + Math.sin(a) * ry * .95, ta = a + Math.PI / 2; sbDry(c, [[ex - Math.cos(ta) * 60, ey - Math.sin(ta) * 60], [ex + Math.cos(a) * 14, ey + Math.sin(a) * 14], [ex + Math.cos(ta) * 70, ey + Math.sin(ta) * 70]], 26 + r() * 20, blue, .4, 10, { dry: .3, fade: .7 }); }
  }
  // the white, rough bottom edge: scrubbed white strokes over the base of the swash
  for (let i = 0; i < 40; i++) { const x = -60 + r() * (W + 120), y = y1 - 40 + r() * 60; sbDry(c, [[x - 120, y], [x, y - 10 + r() * 20], [x + 140, y + 6]], 40 + r() * 30, PA.page, .7, 14, { dry: .25, fade: .5 }); }
  c.fillStyle = PA.page; c.fillRect(0, y1 + 20, W, H);
}
// paArrow(c, x, y, s, rot, col): a white dry-brush arrow pointing up
function paArrow(c, x, y, s = 1, rot = 0, col = '#FFFFFF', a = .9) {
  about(c, x, y, rot, s, s, () => {
    sbDry(c, [[x, y + 60], [x + 1, y], [x, y - 40]], 9, col, a, 4, { dry: .15, fade: .2 });
    c.save(); c.globalAlpha *= a; c.fillStyle = col; c.beginPath(); c.moveTo(x, y - 66); c.lineTo(x - 22, y - 32); c.lineTo(x - 6, y - 36); c.lineTo(x + 6, y - 36); c.lineTo(x + 22, y - 32); c.closePath(); c.fill(); c.restore();
  });
}
// paArcs(c, x, y, s, rot, col, n): a little fan of concentric hatched arcs, the reference's ")))"
function paArcs(c, x, y, s = 1, rot = 0, col = '#2E8B7E', n = 3, a = .9) {
  about(c, x, y, rot, s, s, () => {
    for (let i = 0; i < n; i++) { const R = 26 + i * 12, P = []; for (let k = 0; k <= 10; k++) { const ang = -1 + k / 10 * 2; P.push([x + Math.cos(ang) * R, y + Math.sin(ang) * R]); } sbDry(c, P, 7, col, a * (1 - i * .12), 3, { dry: .1, fade: .3 }); }
  });
}
// paGrass(c, x0, x1, y, col): inky grass hatching along the ground line, with a wash of green under it
function paGrass(c, x0, x1, y, col = '#1F6E63', o = {}) {
  const r = lcg(o.seed || 23);
  for (let x = x0; x < x1; x += 20 + r() * 40) { const w = 50 + r() * 90; sbDry(c, [[x, y + (r() - .5) * 10], [x + w / 2, y - 6 + (r() - .5) * 12], [x + w, y + (r() - .5) * 10]], 14 + r() * 10, r() < .3 ? '#3F9A6F' : col, .75, 6, { dry: .25, fade: .4 }); }
  for (let i = 0; i < (o.blades ?? 24); i++) { const x = x0 + r() * (x1 - x0), h = 16 + r() * 26; sbLine(c, [[x, y + 4], [x + (r() - .5) * 10, y - h]], 2.4, PA.ink, { taper: .8, alpha: .7 }); }
}

// ---------- lettering ----------
// paLine(c, text, x, y, size, o): the serif line under the picture. | breaks lines; o.col, o.italic, o.lh, o.weight,
// o.font, o.maxW (a longer line is scaled down to fit)
function paLine(c, txt, x, y, size, o = {}) {
  const lines = txt.split('|').map(s => s.trim()), lh = (o.lh || 1.28) * size;
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = o.col || PA.text; c.globalAlpha *= o.alpha ?? 1;
  c.font = `${o.italic ? 'italic ' : ''}${o.weight || 500} ${size}px "${o.font || PA.font}"`;
  lines.forEach((l, i) => { const w = c.measureText(l).width, k = o.maxW && w > o.maxW ? o.maxW / w : 1; c.save(); c.translate(x, y + (i - (lines.length - 1) / 2) * lh); c.scale(k, k); c.fillText(l, 0, 0); c.restore(); });
  c.restore();
}
