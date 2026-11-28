// som2_props.js: ad 121's 2D props (12 JYOTIRLINGAS Episode 2, Somnath II): the Kerguelen close-up (the Baan Stambh's
// line crossing the island, from Natural Earth's 1:10m coast), the blueprint of the temple drawing itself (Prabhashankar
// Sompura), the three questions, the RIGHT / WRONG ask.

// the Baan Stambh's meridian (the temple's coordinates on Wikipedia: 20°53'16.9" N, 70°24'5.0" E)
const SOM_LON = 70.40139, SOM_LAT = 20.88803;
const kmSouth = (lat) => (SOM_LAT - lat) * 111.19;

// the Kerguelen close-up: a chart panel, the islands at 1:10m, the line drawn down it (k 0..1), the stretch over land in red
function kergInset(c, t, t0, t1, k, o = {}) {
  if (t < t0 || t > t1) return;
  const vis = Math.min(easeOut(seg(t, t0, t0 + .35)), 1 - seg(t, t1 - .3, t1)), s = .9 + .1 * easeOut(seg(t, t0, t0 + .5));
  const cx = o.x ?? 540, cy = o.y ?? 860, w = 860, h = 620, L0 = 68.55, L1 = 70.75, B0 = -48.5, B1 = -49.85;
  const kx = w / ((L1 - L0) * Math.cos(49.2 * Math.PI / 180)), ky = h / (B0 - B1), sc = Math.min(kx, ky);
  const X = lon => cx + (lon - (L0 + L1) / 2) * sc * Math.cos(49.2 * Math.PI / 180), Y = lat => cy - (lat - (B0 + B1) / 2) * sc;
  c.save(); c.globalAlpha = vis; c.translate(cx, cy); c.scale(s, s); c.translate(-cx, -cy);
  c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 50; c.fillStyle = '#0B2232'; c.fillRect(cx - w / 2, cy - h / 2, w, h); c.shadowBlur = 0;
  c.save(); c.beginPath(); c.rect(cx - w / 2, cy - h / 2, w, h); c.clip();
  // graticule
  c.strokeStyle = 'rgba(180,210,240,.12)'; c.lineWidth = 1.5;
  for (let lon = 69; lon <= 70.5; lon += .5) { c.beginPath(); c.moveTo(X(lon), cy - h / 2); c.lineTo(X(lon), cy + h / 2); c.stroke(); }
  for (let lat = -48.5; lat >= -50; lat -= .5) { c.beginPath(); c.moveTo(cx - w / 2, Y(lat)); c.lineTo(cx + w / 2, Y(lat)); c.stroke(); }
  // the islands
  const P = new Path2D(); WORLD.kerg.forEach(r => { P.moveTo(X(r[0] / 1000), Y(r[1] / 1000)); for (let i = 2; i < r.length; i += 2) P.lineTo(X(r[i] / 1000), Y(r[i + 1] / 1000)); P.closePath(); });
  c.strokeStyle = 'rgba(80,160,180,.25)'; c.lineWidth = 14; c.lineJoin = 'round'; c.stroke(P);
  c.fillStyle = '#B9A98A'; c.fill(P, 'evenodd'); c.strokeStyle = 'rgba(255,240,210,.7)'; c.lineWidth = 2; c.stroke(P);
  // the line
  const x = X(SOM_LON), yA = cy - h / 2, yB = cy + h / 2, yk = lerp(yA, yB, clamp(k));
  c.lineCap = 'round'; c.strokeStyle = 'rgba(255,198,90,.3)'; c.lineWidth = 18; c.beginPath(); c.moveTo(x, yA); c.lineTo(x, yk); c.stroke();
  c.strokeStyle = '#FFD27A'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, yA); c.lineTo(x, yk); c.stroke();
  // the crossings over land (Natural Earth 1:10m: 49.056° S to 49.350° S, and 49.408° S to 49.433° S)
  const red = o.red ?? 0; if (red > 0) [[-49.056, -49.350], [-49.408, -49.433]].forEach(([a, b]) => { const ya = Y(a), yb = Math.min(Y(b), yk); if (yb <= ya) return;
    c.strokeStyle = rgba('#FF4A30', red); c.lineWidth = 10; c.shadowColor = '#FF4A30'; c.shadowBlur = 20; c.beginPath(); c.moveTo(x, ya); c.lineTo(x, yb); c.stroke(); c.shadowBlur = 0; });
  if (k < 1) { c.fillStyle = '#FFF4D0'; c.shadowColor = '#FFD27A'; c.shadowBlur = 24; c.beginPath(); c.arc(x, yk, 9, 0, TAU); c.fill(); c.shadowBlur = 0; }
  // a 50 km scale bar
  const km = sc / 111.19 * Math.cos(0); const bx = cx - w / 2 + 40, by = cy + h / 2 - 40, bw = 50 * sc / 111.19;
  c.strokeStyle = '#E8F0FF'; c.lineWidth = 3; c.beginPath(); c.moveTo(bx, by - 8); c.lineTo(bx, by); c.lineTo(bx + bw, by); c.lineTo(bx + bw, by - 8); c.stroke();
  c.font = '700 20px "Space Mono"'; c.fillStyle = '#E8F0FF'; c.textBaseline = 'bottom'; c.fillText('50 KM', bx + bw + 12, by + 4);
  c.restore();
  c.strokeStyle = 'rgba(255,226,160,.8)'; c.lineWidth = 3; c.strokeRect(cx - w / 2, cy - h / 2, w, h);
  c.font = '700 22px "Space Mono"'; c.fillStyle = 'rgba(232,240,255,.85)'; c.textBaseline = 'top'; c.textAlign = 'right'; c.letterSpacing = '2px';
  c.fillText('70.40° E · DUE SOUTH OF SOMNATH', cx + w / 2 - 24, cy - h / 2 + 20);
  c.textAlign = 'left'; c.font = '400 16px "Space Mono"'; c.fillStyle = 'rgba(232,240,255,.55)'; c.textBaseline = 'top'; c.fillText('COAST: NATURAL EARTH 1:10M', cx - w / 2, cy + h / 2 + 12);
  c.restore();
}

// the temple's side elevation as a blueprint, drawing itself (k 0..1): the jagati, the sanctum with its tall curved
// shikhara and urushringas, the amalaka, kalasha and flag, the sabha mandapa's stepped roof, the nritya mandapa
const BP = (() => {
  const P = [], add = (pts) => P.push(pts), rect = (x0, y0, x1, y1) => add([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]]);
  add([[-20, 0], [1020, 0]]);
  rect(30, 0, 970, 30); rect(50, 30, 950, 60);                                                                  // the jagati
  rect(80, 60, 340, 300); [100, 140, 180, 260].forEach(y => add([[80, y], [340, y]]));                              // the sanctum walls, mouldings
  [130, 210, 290].forEach(x => rect(x - 22, 150, x + 22, 250));                                                    // niches
  const spire = (cx, y0, hh, hw, n = 40) => { const L = [], R = []; for (let i = 0; i <= n; i++) { const q = i / n, w = hw * Math.pow(Math.cos(q * Math.PI / 2), .62); L.push([cx - w, y0 + hh * q]); R.push([cx + w, y0 + hh * q]); } add(L); add(R); for (let j = 1; j < 9; j++) { const q = j / 9, w = hw * Math.pow(Math.cos(q * Math.PI / 2), .62); add([[cx - w, y0 + hh * q], [cx + w, y0 + hh * q]]); } };
  spire(210, 300, 480, 128);                                                                                        // the main shikhara
  spire(118, 300, 200, 38, 20); spire(302, 300, 200, 38, 20); spire(150, 340, 290, 44, 24); spire(270, 340, 290, 44, 24); // urushringas
  const ell = (cx, cy, rx, ry) => { const a = []; for (let i = 0; i <= 36; i++) a.push([cx + Math.cos(i / 36 * TAU) * rx, cy + Math.sin(i / 36 * TAU) * ry]); add(a); };
  ell(210, 790, 44, 12); add([[196, 802], [192, 830], [210, 850], [228, 830], [224, 802]]);                         // amalaka, kalasha
  add([[210, 850], [210, 940]]); add([[210, 940], [262, 925], [210, 910]]);                                       // the flag
  rect(340, 60, 680, 230); [100, 200].forEach(y => add([[340, y], [680, y]])); [380, 450, 510, 570, 640].forEach(x => add([[x, 60], [x, 200]])); // sabha mandapa, pillars
  for (let i = 0; i < 7; i++) { const y = 230 + i * 38, w = 170 - i * 22; add([[510 - w, y], [510 + w, y], [510 + w - 10, y + 38], [510 - w + 10, y + 38], [510 - w, y]]); } // stepped roof
  ell(510, 504, 22, 7); add([[510, 511], [510, 548]]);
  rect(680, 60, 900, 190); [720, 790, 860].forEach(x => add([[x, 60], [x, 170]]));                                // nritya mandapa
  for (let i = 0; i < 4; i++) { const y = 190 + i * 34, w = 116 - i * 24; add([[790 - w, y], [790 + w, y], [790 + w - 8, y + 34], [790 - w + 8, y + 34], [790 - w, y]]); }
  add([[790, 326], [790, 360]]);
  return P;
})();
function blueprint(c, t, t0, k, o = {}) {
  const x0 = o.x ?? 90, y0 = o.y ?? 1260, s = o.s ?? .9, a = o.a ?? 1;
  c.save(); c.globalAlpha = a;
  sky(c, [[0, '#06101E'], [960, '#0E2846'], [1920, '#06101E']]);
  c.strokeStyle = 'rgba(160,200,255,.08)'; c.lineWidth = 1; for (let x = 0; x <= W; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y <= H; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  c.strokeStyle = 'rgba(160,200,255,.16)'; for (let x = 0; x <= W; x += 200) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y <= H; y += 200) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#D6EAFF'; c.lineWidth = 2.6; c.shadowColor = 'rgba(150,200,255,.7)'; c.shadowBlur = 8;
  const n = BP.length, done = k * n;
  BP.forEach((pts, i) => { const f = clamp(done - i); if (f <= 0) return; const m = Math.max(1, Math.floor((pts.length - 1) * f));
    c.beginPath(); pts.slice(0, m + 1).forEach(([x, y], j) => { const X = x0 + x * s, Y = y0 - y * s; j ? c.lineTo(X, Y) : c.moveTo(X, Y); });
    if (f < 1 && m < pts.length - 1) { const [xa, ya] = pts[m], [xb, yb] = pts[m + 1], g = (pts.length - 1) * f - m; c.lineTo(x0 + lerp(xa, xb, g) * s, y0 - lerp(ya, yb, g) * s); }
    c.stroke(); });
  c.shadowBlur = 0;
  // a dimension line up the right side
  const dk = clamp(k * 1.4 - .4); if (dk > 0) { const X = x0 + 990 * s, Ya = y0, Yb = y0 - 940 * s * dk; c.strokeStyle = 'rgba(214,234,255,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X, Ya); c.lineTo(X, Yb); c.moveTo(X - 12, Ya); c.lineTo(X + 12, Ya); c.moveTo(X - 12, Yb); c.lineTo(X + 12, Yb); c.stroke(); }
  c.font = '700 22px "Space Mono"'; c.fillStyle = 'rgba(214,234,255,.75)'; c.letterSpacing = '3px'; c.textBaseline = 'top';
  c.restore();
}

// "three questions nobody answers": three numbered rows popping in
function threeQ(c, t, t0, o = {}) {
  const Q = [['1', 'THE ARROW'], ['2', 'THE GATES'], ['3', 'THE BUILDER']];
  Q.forEach(([n, s], i) => { const p = t - t0 - i * .28, k = popK(p); if (k <= .01) return; const y = 700 + i * 180;
    c.save(); c.globalAlpha = clamp(k) * (o.a ?? 1); c.translate(540, y); c.scale(k, k);
    c.fillStyle = 'rgba(8,8,10,.8)'; c.fillRect(-380, -70, 760, 140); c.fillStyle = '#E8B030'; c.fillRect(-380, -70, 10, 140);
    c.restore();
    text(c, n, 230, y + 4, '400 110px Anton', '#FFC65A', { pop: p, alpha: o.a ?? 1 });
    text(c, s, 600, y + 4, '400 72px Anton', '#FFF4E4', { pop: p, alpha: o.a ?? 1, spacing: 4 });
    text(c, '?', 880, y + 4, '400 96px Anton', '#E0281E', { pop: p - .15, alpha: o.a ?? 1 }); });
}

// the ask: two pills, RIGHT and WRONG, each popping on its word
function askPills(c, t, tR, tW) {
  [['RIGHT', tR, 320, '#2E8A5A'], ['WRONG', tW, 760, '#B8341E']].forEach(([s, t0, x, col]) => { const k = popK(t - t0); if (k <= .01) return;
    c.save(); c.translate(x, 1080); c.scale(k, k); c.globalAlpha = clamp(k); c.fillStyle = col; c.shadowColor = rgba(col, .7); c.shadowBlur = 30; c.beginPath(); c.roundRect(-180, -62, 360, 124, 62); c.fill(); c.restore();
    text(c, s, x, 1084, '400 72px Anton', '#FFFFFF', { pop: t - t0, spacing: 4 }); });
  text(c, 'OR', 540, 1084, '700 36px "Space Mono"', '#FFF4E4', { pop: t - tW + .2, alpha: .8 });
}

// ---------- the fight over Somnath (the re-cut, 28 Nov) ----------
// the two men of 1951, face to face: Nehru (left) and Rajendra Prasad (right), each popping on his word; a VS badge;
// o.stamp: CONGRESS stamped on both; o.names: false hides the names (the ask puts pills there)
const VS_NEHRU = [150, 20, 800, 1000], VS_PRASAD = [200, 115, 420, 525];
function vsCard(c, t, tA, tB, o = {}) {
  const y = o.y ?? 800, w = 380, h = 475;
  photoCard(c, PICS.nehru, VS_NEHRU, 290, y, w, h, t, tA, o.t1 ?? 1e9, { rot: -.025, credit: o.credit === 0 ? '' : 'PMO · GODL-INDIA' });
  photoCard(c, PICS.prasad, VS_PRASAD, 790, y, w, h, t, tB, o.t1 ?? 1e9, { rot: .025, credit: o.credit === 0 ? '' : 'SIGNED PORTRAIT · 1962' });
  if (o.names !== false) {
    text(c, 'JAWAHARLAL NEHRU', 290, y + 300, '700 34px Cinzel', '#FFF4E4', { pop: t - tA - .1, maxW: 430, glow: ['rgba(0,0,0,.9)', 14] });
    text(c, 'PRIME MINISTER', 290, y + 346, '700 24px "Space Mono"', '#FBE0B0', { pop: t - tA - .2, spacing: 3, glow: ['rgba(0,0,0,.9)', 12] });
    text(c, 'RAJENDRA PRASAD', 790, y + 300, '700 34px Cinzel', '#FFF4E4', { pop: t - tB - .1, maxW: 430, glow: ['rgba(0,0,0,.9)', 14] });
    text(c, 'PRESIDENT', 790, y + 346, '700 24px "Space Mono"', '#FBE0B0', { pop: t - tB - .2, spacing: 3, glow: ['rgba(0,0,0,.9)', 12] });
  }
  const tv = o.tV ?? tB + .3, k = popK(t - tv);
  if (k > .01) { c.save(); c.translate(540, y); c.scale(k, k); c.fillStyle = '#C8281E'; c.shadowColor = 'rgba(200,40,30,.8)'; c.shadowBlur = 30; c.beginPath(); c.arc(0, 0, 64, 0, TAU); c.fill();
    c.shadowBlur = 0; c.strokeStyle = 'rgba(255,230,200,.9)'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 54, 0, TAU); c.stroke(); c.restore();
    text(c, 'VS', 540, y + 4, '400 64px Anton', '#FFF4E4', { pop: t - tv, spacing: 2 }); }
  if (o.stamp != null) { sticker(c, t, o.stamp, 'CONGRESS', 290, y + 150, { size: 50, rot: -.1, col: '#1F5FA8' }); sticker(c, t, o.stamp + .22, 'CONGRESS', 790, y + 150, { size: 50, rot: .08, col: '#1F5FA8' }); }
}
// the ask: two pills under the photos (one colour, no side taken)
function choicePills(c, t, tA, tB, y = 1150) {
  [['NEHRU', tA, 290], ['PRASAD', tB, 790]].forEach(([s, t0, x]) => { const k = popK(t - t0); if (k <= .01) return;
    c.save(); c.translate(x, y); c.scale(k, k); c.globalAlpha = clamp(k); c.fillStyle = '#F15A24'; c.shadowColor = 'rgba(241,90,36,.7)'; c.shadowBlur = 30; c.beginPath(); c.roundRect(-180, -60, 360, 120, 60); c.fill(); c.restore();
    text(c, s, x, y + 4, '400 70px Anton', '#FFFFFF', { pop: t - t0, spacing: 4 }); });
  text(c, 'OR', 540, y + 4, '700 36px "Space Mono"', '#FFF4E4', { pop: t - tB + .2, alpha: .85 });
}
// a party chip (BJP saffron, Congress blue), as a section tag
const PARTY = { BJP: '#F08A24', CONGRESS: '#2F80C8' };
