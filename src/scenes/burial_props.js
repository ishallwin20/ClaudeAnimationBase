// burial_props.js: the 2D layer of ad 155: from ad 153's kit (bands, quote cards, real pictures, stamps, the FOLLOW pill, the
// ₹999 NEW YEAR SALE card), plus the Devanagari verse cards, source chips, the hymn tabs of Book 10 and the word split.
const GOLD = '#F4C46A', CREAM = '#FFF3DC';
const R_ = (t, a, b) => easeIO(seg(t, a, b));
const flashAt = (c, t, t0, a = .7, col = '#FFE2B0', d = 5) => { if (t >= t0) flash(c, a * Math.exp(-(t - t0) * d), col); };
const dim = (c, a) => { if (a > .002) { c.fillStyle = `rgba(0,0,0,${a})`; c.fillRect(0, 0, W, H); } };
function band(c, y0, y1, a = .5) {
  if (a <= 0) return; c.save(); const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, 'rgba(4,3,10,0)'); g.addColorStop(.25, `rgba(4,3,10,${a})`); g.addColorStop(.75, `rgba(4,3,10,${a})`); g.addColorStop(1, 'rgba(4,3,10,0)');
  c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0); c.restore();
}
const capBand = (c, a = .45) => band(c, 1200, 1470, a);
const fade = (t, a, b, d = .25) => Math.min(seg(t, a, a + d), 1 - seg(t, b - d, b));

// the beat's tag: N OF 12 · NAME at the top of the safe band, and a small line under it saying what the picture is// a quotation from a record: the words in italic serif on a dark card, the source in mono under it
function quoteCard(c, t, t0, t1, q, src, y = 760, o = {}) {
  if (t < t0 || t > t1) return; const a = fade(t, t0, t1, .25), k = popK((t - t0) * 1.2), lines = q.split('|');
  const fs = o.size ?? 44, w = o.w ?? 880, h = lines.length * fs * 1.3 + 120;
  c.save(); c.globalAlpha = a; c.translate(540, y); c.scale(.97 + .03 * k, .97 + .03 * k);
  c.fillStyle = 'rgba(14,10,6,.86)'; c.fillRect(-w / 2, -h / 2, w, h); c.fillStyle = GOLD; c.fillRect(-w / 2, -h / 2, 8, h);
  c.strokeStyle = 'rgba(244,196,106,.5)'; c.lineWidth = 2; c.strokeRect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28);
  c.restore();
  lines.forEach((l, i) => text(c, l.trim(), 540, y - h / 2 + 52 + i * fs * 1.3 + fs * .4, `italic ${fs}px Marcellus`, CREAM, { alpha: a, maxW: w - 80 }));
  text(c, src, 540, y + h / 2 - 38, '700 24px "Space Mono"', GOLD, { alpha: a * clamp((t - t0 - .3) * 3), spacing: 2, maxW: w - 60 });
}
// a real picture in a gold frame with its sticker and credit (photoCard from jyoti_kit, in colour unless o.filter)
function realPic(c, t, t0, t1, img, crop, x, y, w, h, label, credit, o = {}) {
  if (t < t0 || t > t1) return; if (t > t0 + .15) PHOTO_T = t;
  photoCard(c, img, crop, x, y, w, h, t, t0, t1, { filter: o.filter ?? 'contrast(1.04) saturate(.95)', credit });
  sticker(c, t, t0 + .2, label, x, y - h / 2 - 56, { size: 42, col: '#F15A24', rot: -.04 });
  if (t > t1 - .25) dim(c, 0);
}
// a small sign: no cameras (a camera with a red bar through it) and the words
function noCamera(c, t, t0, x, y, o = {}) {
  if (t < t0) return; const k = popK(t - t0), a = clamp((t - t0) * 4);
  c.save(); c.translate(x, y); c.scale(k, k); c.globalAlpha = a;
  c.fillStyle = 'rgba(10,8,8,.8)'; c.beginPath(); c.arc(0, 0, 92, 0, TAU); c.fill();
  c.strokeStyle = '#F4F0E8'; c.lineWidth = 7; c.lineJoin = 'round';
  c.beginPath(); c.roundRect(-52, -30, 104, 68, 10); c.stroke(); c.beginPath(); c.moveTo(-22, -30); c.lineTo(-14, -44); c.lineTo(14, -44); c.lineTo(22, -30); c.stroke();
  c.beginPath(); c.arc(0, 4, 20, 0, TAU); c.stroke();
  c.strokeStyle = '#D8281E'; c.lineWidth = 12; c.beginPath(); c.arc(0, 0, 80, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(-57, -57); c.lineTo(57, 57); c.stroke();
  c.restore();
}
// a measuring line between two screen points, with end ticks and a label, drawn on over d seconds
function measure(c, t, t0, p, q, label, o = {}) {
  if (t < t0) return; const k = easeOut(seg(t, t0, t0 + (o.d ?? .5))), a = (o.out != null ? 1 - seg(t, o.out, o.out + .3) : 1); if (a <= 0) return;
  const [x0, y0] = p, [x1, y1] = q, x = lerp(x0, x1, k), y = lerp(y0, y1, k), nx = -(y1 - y0), ny = x1 - x0, nl = Math.hypot(nx, ny) || 1, tx = nx / nl * 16, ty = ny / nl * 16;
  c.save(); c.globalAlpha = a; c.strokeStyle = o.col || '#FFE08A'; c.lineWidth = 4; c.shadowColor = 'rgba(0,0,0,.9)'; c.shadowBlur = 8; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x, y); c.stroke();
  c.beginPath(); c.moveTo(x0 - tx, y0 - ty); c.lineTo(x0 + tx, y0 + ty); c.stroke();
  if (k > .98) { c.beginPath(); c.moveTo(x1 - tx, y1 - ty); c.lineTo(x1 + tx, y1 + ty); c.stroke(); }
  c.restore();
  if (k > .6) text(c, label, (x0 + x1) / 2 + (o.lx ?? 0), (y0 + y1) / 2 + (o.ly ?? -40), o.font || '400 64px Anton', o.col || '#FFE08A', { pop: t - t0 - .3, alpha: a, spacing: 2, glow: ['rgba(0,0,0,.95)', 16] });
}
// a dashed line on screen (the door's line of sight)
function dashed(c, p, q, k, col, w = 5) {
  if (k <= 0) return; c.save(); c.setLineDash([18, 14]); c.lineDashOffset = -T * 40; c.strokeStyle = col; c.lineWidth = w; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 6;
  c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(lerp(p[0], q[0], k), lerp(p[1], q[1], k)); c.stroke(); c.restore();
}
// a rubber stamp word (BROKEN)
function stamp(c, t, t0, txt, x, y, o = {}) {
  if (t < t0) return; const age = t - t0, s = 1 + .5 * Math.exp(-age * 14), a = clamp(age * 8) * (o.out != null ? 1 - seg(t, o.out, o.out + .25) : 1); if (a <= 0) return;
  c.save(); c.translate(x, y); c.rotate(o.rot ?? -.05); c.scale(s, s);
  text(c, txt, 0, 0, o.font || '400 120px Anton', o.col || '#FF4A2A', { alpha: a, spacing: 3, glow: [o.glow || 'rgba(255,60,20,.7)', 26], maxW: 1000 });
  c.restore();
}
// the pill (FOLLOW, the site name)
function pill2(c, txt, x, y, t, t0, o = {}) {
  if (t < t0) return; const k = popK(t - t0) * (1 + (o.pulse ? .03 * Math.max(0, Math.sin(t * 5)) : 0)), size = o.size ?? 44;
  c.save(); c.translate(x, y); c.scale(k, k); c.globalAlpha = clamp(k) * (o.alpha ?? 1);
  c.font = `700 ${size}px Poppins`; const w = c.measureText(txt).width + size * 1.4, h = size * 1.8;
  c.shadowColor = 'rgba(241,90,36,.55)'; c.shadowBlur = 30; c.fillStyle = o.bg || '#F15A24'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h / 2); c.fill();
  c.shadowBlur = 0; c.fillStyle = '#FFFFFF'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, size * .05); c.restore();
}

// ---------- the end card: the Navadurga NEW YEAR SALE (ad 149's card: nine covers, 9 BOOKS · ₹999 ONLY, sale till New Year) ----------
const ND = { teal: '#2E5F5A', orange: '#F15A24', gold: '#FFC531', ink: '#1C2B29', red: '#E0402A' };
const pulse = (t, f = 1) => .5 + .5 * Math.sin(t * f * TAU);
function bigTxt(c, txt, x, y, size, o = {}) {
  const k = popK(o.pop); if (k <= .01) return;
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(k, k); c.globalAlpha *= clamp(k) * (o.alpha ?? 1);
  c.font = `${o.weight || 800} ${size}px ${o.font || 'Poppins'}`; c.letterSpacing = (o.spacing ?? size * .01) + 'px'; c.textAlign = 'center'; c.textBaseline = 'middle';
  if (o.maxW) { const w = c.measureText(txt).width; if (w > o.maxW) c.scale(o.maxW / w, o.maxW / w); }
  c.lineJoin = 'round';
  if (o.stroke !== false) { c.shadowColor = 'rgba(0,0,0,.28)'; c.shadowOffsetY = size * .07; c.lineWidth = size * (o.sw ?? .2); c.strokeStyle = o.stroke || ND.ink; c.strokeText(txt, 0, 0); c.shadowColor = 'transparent'; }
  c.fillStyle = o.col || '#FFFFFF'; c.fillText(txt, 0, 0); c.restore();
}
function pillNd(c, txt, x, y, o = {}) {
  const k = popK(o.pop); if (k <= .01) return; const size = o.size || 36;
  c.save(); c.translate(x, y); c.scale(k, k); c.globalAlpha *= clamp(k);
  c.font = `${o.weight || 700} ${size}px Poppins`; c.letterSpacing = (size * .04) + 'px'; const w = c.measureText(txt).width + size * 1.4, h = size * 1.75;
  c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 16; c.shadowOffsetY = 6; c.fillStyle = o.bg || ND.orange; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h / 2); c.fill(); c.shadowColor = 'transparent';
  if (o.dot) ellipse(c, -w / 2 + size * .75, 0, size * .2, size * .2, rgba('#FFFFFF', .5 + .5 * pulse(T, 1.4)));
  c.fillStyle = '#FFFFFF'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, o.dot ? size * .25 : 0, size * .04); c.restore();
}
function coverNd(c, i, x, y, s, o = {}) {
  const k = popK(o.pop); if (k <= .01) return; const img = PICS['book' + (i + 1)];
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(k, k); c.globalAlpha *= clamp(k);
  c.shadowColor = 'rgba(40,20,10,.35)'; c.shadowBlur = s * .12; c.shadowOffsetY = s * .05; c.fillStyle = '#F4EBDD'; c.beginPath(); c.roundRect(-s / 2, -s / 2, s + s * .035, s, s * .03); c.fill(); c.shadowColor = 'transparent';
  c.beginPath(); c.roundRect(-s / 2, -s / 2, s, s, s * .025); c.save(); c.clip(); c.drawImage(img, -s / 2, -s / 2, s, s);
  const g = c.createLinearGradient(-s / 2, 0, -s / 2 + s * .08, 0); g.addColorStop(0, 'rgba(0,0,0,.25)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(-s / 2, -s / 2, s * .08, s); c.restore();
  c.restore();
}
function saleCard(c, u, t) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#FFF4E4'); g.addColorStop(1, '#FAD0B8'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  glow(c, 540, 880, 900, '#FFE6B8', .9, 'source-over');
  picture(c, PICS.logo, 540, 452, 84, 84, { pop: u + .1 });
  bigTxt(c, 'The Navadurga Series', 540, 540, 50, { font: 'Marcellus', weight: 400, col: ND.teal, stroke: false, pop: u });
  for (let i = 0; i < 9; i++) { const col = i % 3, row = Math.floor(i / 3); coverNd(c, i, 540 + (col - 1) * 188, 676 + row * 186 + Math.sin(t * 1.4 + i) * 3, 170, { pop: u - .15 - i * .06, rot: Math.sin(t * 1.1 + i * 2) * .012 }); }
  const P = u - .95;
  if (P > 0) { bigTxt(c, '9 BOOKS · ₹999 ONLY', 540, 1222, 70, { col: ND.orange, weight: 900, sw: .12, pop: P, maxW: 820 }); pillNd(c, 'SALE LIVE · TILL NEW YEAR', 540, 1300, { size: 30, bg: ND.red, dot: true, pop: P - .2 }); }
  if (u > 1.35) { const k = 1 + .03 * pulse(t, 1.2); c.save(); c.translate(540, 1384); c.scale(k, k); pillNd(c, 'rishikatha.com', 0, 0, { size: 42, bg: ND.teal, pop: u - 1.35 }); c.restore(); }
  if (u > 1.5) bigTxt(c, 'Link in bio', 540, 1448, 36, { weight: 600, col: '#6A4A3A', stroke: false, pop: u - 1.5 });
  if (u > 1.65) bigTxt(c, 'Follow @therishikatha', 540, 1490, 30, { weight: 500, col: '#8A6A5A', stroke: false, pop: u - 1.65 });
}

// ================= ad 155's own 2D =================
const DEVA = '"Tiro Devanagari Sanskrit"';
// a verse card: the Sanskrit in gold Devanagari (one or two lines, '|'), the English under it, the source chip above
function verseCard(c, t, t0, t1, deva, eng, src, y = 640, o = {}) {
  if (t < t0 || t > t1) return; const a = fade(t, t0, t1, .3), k = popK((t - t0) * 1.3);
  const dl = deva.split('|'), el = eng.split('|'), fs = o.size ?? 58, efs = o.esize ?? 34, w = o.w ?? 940;
  const h = dl.length * fs * 1.35 + el.length * efs * 1.35 + 96;
  c.save(); c.globalAlpha = a; c.translate(540, y); c.scale(.96 + .04 * k, .96 + .04 * k);
  const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, 'rgba(10,6,4,.84)'); g.addColorStop(1, 'rgba(18,10,6,.84)');
  c.fillStyle = g; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 18); c.fill();
  c.strokeStyle = 'rgba(244,196,106,.55)'; c.lineWidth = 2; c.beginPath(); c.roundRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 12); c.stroke();
  c.restore();
  let yy = y - h / 2 + 48 + fs * .5;
  dl.forEach((l, i) => { const ki = clamp((t - t0 - .15 - i * .35) * 2.5); text(c, l.trim(), 540, yy, `400 ${fs}px ${DEVA}`, '#FFD27A', { alpha: a * ki, glow: ['rgba(255,150,40,.45)', 18], maxW: w - 70 }); yy += fs * 1.35; });
  yy += 6; el.forEach((l) => { text(c, l.trim(), 540, yy, `italic ${efs}px Marcellus`, CREAM, { alpha: a * clamp((t - t0 - .5) * 3), maxW: w - 80 }); yy += efs * 1.35; });
  if (src) chip(c, t, t0 + .1, t1, src, y - h / 2 - 34, { col: o.col });
}
// a source chip: a small dark pill with a gold dot and the reference in mono
function chip(c, t, t0, t1, txt, y, o = {}) {
  if (t < t0 || t > t1) return; const a = fade(t, t0, t1, .25), k = popK((t - t0) * 1.4);
  c.save(); c.font = '700 26px "Space Mono"'; c.letterSpacing = '2px'; const w = c.measureText(txt).width + 70, h = 50;
  c.globalAlpha = a; c.translate(o.x ?? 540, y); c.scale(k, k);
  c.fillStyle = 'rgba(8,6,4,.82)'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h / 2); c.fill();
  c.strokeStyle = o.col || 'rgba(244,196,106,.7)'; c.lineWidth = 2; c.stroke();
  c.fillStyle = o.col || GOLD; c.beginPath(); c.arc(-w / 2 + 24, 0, 6, 0, TAU); c.fill();
  c.fillStyle = '#FFF3DC'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 12, 2); c.restore();
}
// RIG VEDA · BOOK 10 with three hymn tabs (15 ANCESTORS, 16 FIRE, 18 EARTH), lit one after another
function hymnTabs(c, t, t0, t1, y = 640) {
  if (t < t0 || t > t1) return; const a = fade(t, t0, t1, .3);
  text(c, 'RIG VEDA · BOOK 10', 540, y - 120, '400 66px Anton', '#FFE6B0', { alpha: a, pop: t - t0, spacing: 4, glow: ['rgba(0,0,0,.9)', 16] });
  [['10.15', 'ANCESTORS', '#CFE0FF'], ['10.16', 'FIRE', '#FFB050'], ['10.18', 'EARTH', '#C8A070']].forEach(([n, lab, col], i) => {
    const k = popK((t - t0 - .3 - i * .22) * 1.5); if (k <= .01) return; const x = 540 + (i - 1) * 300;
    c.save(); c.globalAlpha = a; c.translate(x, y + 20); c.scale(k, k);
    c.fillStyle = 'rgba(10,8,6,.85)'; c.beginPath(); c.roundRect(-130, -70, 260, 140, 16); c.fill(); c.strokeStyle = col; c.lineWidth = 4; c.stroke();
    c.restore();
    text(c, 'HYMN ' + n.split('.')[1], x, y - 8, '700 26px "Space Mono"', 'rgba(255,243,220,.75)', { alpha: a * clamp(k), spacing: 2 });
    text(c, lab, x, y + 44, '400 50px Anton', col, { alpha: a * clamp(k), pop: t - t0 - .3 - i * .22, spacing: 2 });
  });
}
// a word above a point in the 3D frame, popping in (FIRE? EARTH?)
function tag3(c, t, t0, t1, txt, p, o = {}) {
  if (t < t0 || t > t1) return; const [x, y] = toScreen3(p), a = fade(t, t0, t1, .2);
  text(c, txt, x, y + (o.dy ?? -60), o.font || '400 88px Anton', o.col || '#FFFFFF', { alpha: a, pop: t - t0, spacing: 3, glow: [o.glowCol || 'rgba(0,0,0,.95)', 22] });
}
// the word split: अन्त्येष्टि = अन्त्य + इष्टि (LAST + YAGNA)
function wordSplit(c, t, t0, t1, y = 700) {
  if (t < t0 || t > t1) return; const a = fade(t, t0, t1, .3), s = R_(t, t0 + .9, t0 + 1.6);
  text(c, 'अन्त्येष्टि', 540, y - 120 * s, `400 ${lerp(150, 110, s)}px ${DEVA}`, '#FFD27A', { alpha: a, pop: t - t0, glow: ['rgba(255,140,40,.6)', 30] });
  text(c, 'ANTYESHTI', 540, y + 70 - 120 * s, '400 54px Anton', '#FFF3DC', { alpha: a * clamp((t - t0 - .3) * 3), spacing: 8, glow: ['rgba(0,0,0,.9)', 14] });
  if (s > 0) {
    const L = [['अन्त्य', 'LAST', 330], ['इष्टि', 'YAGNA', 750]];
    L.forEach(([d, e, x], i) => { const k = clamp((t - t0 - 1.2 - i * .3) * 3); text(c, d, x, y + 150, `400 96px ${DEVA}`, '#FFD27A', { alpha: a * k, glow: ['rgba(255,140,40,.5)', 20] }); text(c, e, x, y + 250, '400 64px Anton', i ? '#FFB050' : '#FFFFFF', { alpha: a * k, pop: t - t0 - 1.2 - i * .3, spacing: 4, glow: ['rgba(0,0,0,.9)', 14] }); });
    text(c, '+', 540, y + 160, '400 90px Anton', GOLD, { alpha: a * clamp((t - t0 - 1.35) * 3) });
  }
}
// a flame crossed out (NO FIRE)
function noFire(c, t, t0, t1, x, y) {
  if (t < t0 || t > t1) return; const k = popK(t - t0), a = fade(t, t0, t1, .2);
  c.save(); c.translate(x, y); c.scale(k, k); c.globalAlpha = a;
  c.fillStyle = 'rgba(10,8,8,.8)'; c.beginPath(); c.arc(0, 0, 100, 0, TAU); c.fill();
  const g = c.createLinearGradient(0, -60, 0, 60); g.addColorStop(0, '#FFD060'); g.addColorStop(1, '#FF6A1A'); c.fillStyle = g;
  c.beginPath(); c.moveTo(0, -62); c.bezierCurveTo(30, -20, 46, 10, 34, 36); c.bezierCurveTo(24, 58, -24, 58, -34, 36); c.bezierCurveTo(-46, 10, -20, -14, -6, -30); c.bezierCurveTo(-4, -10, 8, -4, 0, -62); c.fill();
  c.strokeStyle = '#D8281E'; c.lineWidth = 13; c.beginPath(); c.arc(0, 0, 86, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(-61, -61); c.lineTo(61, 61); c.stroke();
  c.restore();
}
