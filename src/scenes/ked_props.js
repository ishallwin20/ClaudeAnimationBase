// ked_props.js: the 2D layer of ad 141 (Kedarnath I): the cast drawn over the 3D frames and the helpers (from Episode
// 6's omk_props.js). Shiva as a black buffalo with a light inside him (cine_yama.js's buffaloSide, running, pitching
// head-first into the earth, clipped at the ground line); the five Pandavas as backlit silhouettes (cine_mbh.js's manSil:
// Bhima's mace, Arjuna's bow, Yudhishthira's spear); a bull (Nandi's rig) for the myth bust; Nara and Narayana at tapas
// (the rishi rig); Shiva in the light; Adi Shankara in gold; snow, rain and lightning; a letter written in blood.
const GOLD = '#F4C46A', CREAM = '#FFF3DC';
const R_ = (t, a, b) => easeIO(seg(t, a, b));
const flashAt = (c, t, t0, a = .7, col = '#FFE2B0', d = 5) => { if (t >= t0) flash(c, a * Math.exp(-(t - t0) * d), col); };
const dim = (c, a) => { if (a > .002) { c.fillStyle = `rgba(0,0,0,${a})`; c.fillRect(0, 0, W, H); } };
function band(c, y0, y1, a = .5) {
  if (a <= 0) return; c.save(); const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, 'rgba(4,3,10,0)'); g.addColorStop(.25, `rgba(4,3,10,${a})`); g.addColorStop(.75, `rgba(4,3,10,${a})`); g.addColorStop(1, 'rgba(4,3,10,0)');
  c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0); c.restore();
}
const shakeAt = (t, at, k = 1) => { const f = t > at ? Math.exp(-(t - at) * 5) * k : 0; return [f * Math.sin(t * 61) * 14, f * Math.cos(t * 47) * 14]; };
function pin2(c, txt, p, t, at, out, o = {}) {
  const a = seg(t, at, at + .25) * (1 - seg(t, out, out + .3)); if (a <= 0) return;
  const [x, y, z] = toScreen3(p); if (z > 1) return;
  const lx = clamp(x + (o.dx ?? 0), o.minX ?? 280, o.maxX ?? 800), ly = y + (o.dy ?? -110);
  c.save(); c.globalAlpha = a; c.strokeStyle = o.col || GOLD; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, y - Math.sign(o.dy ?? -1) * -10); c.lineTo(lx, ly + 30 * Math.sign(-(o.dy ?? -110))); c.stroke();
  c.fillStyle = o.col || GOLD; c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); c.restore();
  text(c, txt, lx, ly, o.font || '700 46px Cinzel', o.col || GOLD, { pop: t - at, alpha: a, spacing: 3, glow: ['rgba(6,5,10,.95)', 18], maxW: 900 });
  if (o.sub) text(c, o.sub, lx, ly + (o.subDy ?? 46), 'italic 32px Marcellus', CREAM, { alpha: a, glow: ['rgba(6,5,10,.95)', 14] });
}
function orb2(c, pts, col, k = 1, r = 26) {
  if (k <= 0 || !pts.length) return; c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  for (let i = pts.length - 1; i > 0; i--) { const a = (1 - i / pts.length) * .55 * k; c.strokeStyle = col; c.globalAlpha = a; c.lineWidth = r * .55 * (1 - i / pts.length) + 2; c.beginPath(); c.moveTo(pts[i][0], pts[i][1]); c.lineTo(pts[i - 1][0], pts[i - 1][1]); c.stroke(); }
  c.globalAlpha = k; const [x, y] = pts[0];
  let g = c.createRadialGradient(x, y, 0, x, y, r * 4); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = .55 * k; c.fillStyle = g; c.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
  g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, '#FFFFFF'); g.addColorStop(.4, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = k; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  c.restore();
}
function orbPath(c, f, k, col, o = {}) { if (k <= 0) return; const pts = []; for (let i = 0; i < 22; i++) { const v = k - i * (o.trail ?? .012); if (v < 0) break; const [x, y, z] = toScreen3(f(v)); if (z > 1) break; pts.push([x, y]); } orb2(c, pts, col, o.a ?? 1, o.r ?? 24); }
function orbFly(c, k, x0, y0, x1, y1, col, o = {}) { if (k <= 0) return; const pts = []; for (let i = 0; i < 22; i++) { const v = k - i * .014; if (v < 0) break; const e = easeIO(clamp(v)); pts.push([lerp(x0, x1, e), lerp(y0, y1, e) - Math.sin(e * Math.PI) * (o.arc ?? 120)]); } orb2(c, pts, col, o.a ?? 1, o.r ?? 22); }
const capBand = (c, a = .42) => band(c, 1210, 1460, a);
const name2 = (c, s, x, y, t, at, o = {}) => { if (t >= at) text(c, s, x, y, o.font || '700 40px Cinzel', o.col || GOLD, { pop: t - at, spacing: 3, alpha: o.a ?? 1, glow: ['rgba(0,0,0,.95)', 16] }); };
function stamp(c, t, t0, txt, x, y, o = {}) {
  if (t < t0) return; const age = t - t0, s = 1 + .5 * Math.exp(-age * 14), a = clamp(age * 8) * (o.out != null ? 1 - seg(t, o.out, o.out + .25) : 1); if (a <= 0) return;
  c.save(); c.translate(x, y); c.rotate(o.rot ?? -.04); c.scale(s, s);
  text(c, txt, 0, 0, o.font || '400 104px Anton', o.col || '#FF4A2A', { alpha: a, spacing: 2, glow: [o.glow || 'rgba(255,60,20,.7)', 26], maxW: 1000 });
  c.restore();
}
const sky2 = (c, top, mid, bot) => sky(c, [[0, top], [1000, mid], [1920, bot]]);

// ---------- lights for the cast ----------
const LT = {
  gold: { tint: ['#3A2010', .12], grade: [[500, 'rgba(0,0,0,0)'], [1900, 'rgba(30,12,4,.4)']], edge: { col: '#FFD9A0', w: 2.4, a: .75 }, rim: { col: '#FFF0C8', dx: -6, dy: -3, a: .9, blur: 1 } },
  sil: { tint: ['#0C0608', .9], edge: { col: '#FFC890', w: 2, a: .75 }, rim: { col: '#FFE0B0', dx: 5, dy: -4, a: .9, blur: 1 } },
  silL: { tint: ['#0C0608', .9], edge: { col: '#FFB070', w: 2.4, a: .85 }, rim: { col: '#FFE0B0', dx: -6, dy: -4, a: 1, blur: 1 } },
  snow: { tint: ['#0A0C14', .88], edge: { col: '#C8D8FF', w: 2, a: .7 }, rim: { col: '#E8F0FF', dx: 5, dy: -4, a: .9, blur: 1 } },
  night: { tint: ['#0A0F1C', .82], edge: { col: '#B8C8F0', w: 2, a: .6 }, rim: { col: '#DCE6FF', dx: 4, dy: -3, a: .8, blur: 1 } },
  god: { tint: ['#2A1606', .08], grade: [[300, 'rgba(0,0,0,0)'], [1900, 'rgba(40,14,0,.3)']], edge: { col: '#FFE6B0', w: 3, a: .9 }, rim: { col: '#FFFFFF', dx: 0, dy: -6, a: 1, blur: 2 } },
  dawn: { tint: ['#2A1A10', .3], edge: { col: '#FFD9A0', w: 2.2, a: .7 }, rim: { col: '#FFF0C8', dx: 6, dy: -3, a: .9, blur: 1 } },
  shiv: { tint: ['#0A0808', .3], edge: { col: '#FFD27A', w: 3.2, a: 1 }, rim: { col: '#FFF0C8', dx: 0, dy: -6, a: 1, blur: 2 } },
};

// ---------- Shiva as the buffalo ----------
// run: the gallop's phase (time × speed); pitch: the body tipping forward (0..1.2 rad) into the ground at groundY (the
// part below it hidden); a gold light inside him (o.inner) shows through
function buffalo(c, x, y, s, o = {}) {
  const pitch = o.pitch ?? 0, gy = o.groundY;
  c.save();
  if (gy != null) { c.beginPath(); c.rect(-200, -400, W + 400, gy + 400); c.clip(); }
  const gx = x + 60 * s * (o.flip ? -1 : 1), gyy = y - 300 * s;
  if (o.inner) { const k = o.inner; c.save(); c.globalCompositeOperation = 'lighter'; glow(c, gx, gyy, 800 * s, '#FFB050', .4 * k); c.restore(); }
  figure(c, (f) => { f.translate(x, y); f.scale(s * (o.flip ? -1 : 1), s); f.translate(420, -150); f.rotate(pitch); f.translate(-420, 150);
    buffaloSide(f, { t: o.t || 0, walk: o.run ?? 0, col: o.col, bell: false, eye: o.eye, hornK: o.hornK ?? 1.15 });
    if (o.inner) { f.globalCompositeOperation = 'source-atop'; const g = f.createRadialGradient(60, -300, 0, 60, -300, 520); g.addColorStop(0, `rgba(255,200,110,${.55 * Math.min(1, o.inner)})`); g.addColorStop(1, 'rgba(255,160,60,0)'); f.fillStyle = g; f.fillRect(-500, -800, 1100, 900); f.globalCompositeOperation = 'source-over'; } }, o.lt || LT.shiv);
  c.restore();
}
// a burst of earth and snow where he goes in
function burst(c, x, y, k, s = 1, o = {}) {
  if (k <= 0 || k >= 1) return; const r = lcg(o.seed ?? 7), cols = o.cols || ['#F4F6FF', '#D8DEEC', '#8A8478', '#4A4440'];
  c.save();
  for (let i = 0; i < 90; i++) { const a = -Math.PI * (.1 + .8 * r()), v = (300 + 900 * r()) * s, g = 1400 * s, tt = k * (.6 + .6 * r());
    const px = x + Math.cos(a) * v * tt * (r() < .5 ? -1 : 1) * .7, py = y + Math.sin(a) * v * tt + .5 * g * tt * tt; c.globalAlpha = (1 - k) * .9; ellipse(c, px, py, (6 + 14 * r()) * s, (5 + 10 * r()) * s, cols[i % cols.length]); }
  c.globalAlpha = (1 - k) * .6; glow(c, x, y - 60 * s, 520 * s * (.4 + k), '#E8EEFF', .5 * (1 - k));
  c.restore();
}

// ---------- the Pandavas: five backlit silhouettes ----------
const PANDU = [   // who, head, prop, scale (Bhima the biggest)
  { who: 'bhima', prop: 'mace', s: 1.12 }, { who: 'arjuna', prop: 'bow', quiver: true, s: 1 }, { who: 'yudhi', prop: 'spear', s: 1.02 },
  { who: 'nakula', prop: 'sword', s: .95 }, { who: 'sahadeva', prop: 'sword', s: .93 },
];
// a run cycle on manSil's joints (facing screen-left, like its profile; flip for right)
function runJ(ph, k = 1) {
  const a = Math.sin(ph), b = Math.cos(ph);
  return { hip: [0, -470 + Math.abs(b) * 14 * k], neck: [-60 * k, -716], fa: [[-30 + 50 * a * k, -600], [-10 + 120 * a * k, -560 + 40 * Math.abs(a)]], ba: [[20 - 50 * a * k, -600], [10 - 120 * a * k, -560]],
    fl: [[-60 - 80 * a * k, -260 + 30 * Math.max(0, a)], [-90 - 150 * a * k, -30 - 60 * Math.max(0, a) * k]], bl: [[40 + 80 * a * k, -250], [70 + 150 * a * k, -30 - 60 * Math.max(0, -a) * k]], tilt: .25 * k };
}
function pandava(c, x, y, s, o = {}) {
  const P = PANDU[o.i ?? 0];
  figure(c, (f) => { f.translate(x, y); f.scale(s * P.s * (o.flip ? -1 : 1), s * P.s); manSil(f, { pose: o.pose || 'stand', joints: o.joints, head: 'kirita', prop: o.prop === false ? undefined : P.prop, quiver: P.quiver, col: '#0C0A10', propLen: 300 }); }, o.lt || LT.sil);
}
// ---------- a bull (Nandi's rig, standing), for the myth bust ----------
function bullSil(c, x, y, s, o = {}) { figure(c, (f) => { f.translate(x, y); f.scale(s * (o.flip ? -1 : 1), s); nandiStanding(f, { t: o.t || 0, col: o.col }); }, o.lt || LT.silL); }

// ---------- Nara and Narayana at tapas; Shiva in the light ----------
function sage(c, x, y, s, o = {}) { figure(c, (f) => { f.translate(x, y); f.scale(s * (o.flip ? -1 : 1), s); rishi(f, { t: o.t || 0, pose: o.pose || 'sit', col: '#120C10', young: o.young }); }, o.lt || LT.sil); }
function shivaLight(c, x, y, s, o = {}) {
  glow(c, x, y - 600 * s, 900 * s, '#FFD890', .35 * (o.a ?? 1)); glow(c, x, y - 600 * s, 380 * s, '#FFF4DC', .4 * (o.a ?? 1));
  figure(c, (f) => { f.translate(x, y); f.scale(s, s); shiva(f, { t: o.t || 0, eyes: o.eyes ?? 1, third: 0, wind: .5, light: 1, arm: o.arm || 'abhaya', trishul: true, look: o.look || [0, .2] }); }, { ...(o.lt || LT.god), alpha: o.a ?? 1 });
}
// ---------- a clay linga (2D), on a rock ----------
function clayLinga(c, x, y, s, o = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (o.glow) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 0, -50, 260, '#FFD27A', .55 * o.glow); c.restore(); }
  fillPath(c, 'M -90 0 C -96 -14 -80 -26 -60 -28 L 60 -28 C 80 -26 96 -14 90 0 Z', o.col || '#5A4434');
  fillPath(c, 'M -70 -26 L 70 -26 L 64 -40 L -64 -40 Z', o.col2 || '#6A5040');
  fillPath(c, 'M -30 -40 L -30 -110 C -30 -136 30 -136 30 -110 L 30 -40 Z', o.col2 || '#6A5040');
  fillPath(c, 'M 64 -34 L 120 -30 L 120 -22 L 64 -26 Z', o.col || '#5A4434');
  c.restore();
}
// ---------- Adi Shankara, in gold: a young sannyasi with his danda, standing ----------
function shankaraGold(c, x, y, s, t, a = 1) {
  if (a <= 0) return; c.save(); c.globalAlpha = a;
  c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y - 560 * s, 760 * s, '#FFC860', .45); glow(c, x, y - 760 * s, 200 * s, '#FFF4D8', .5); c.restore();
  figure(c, (f) => { f.translate(x, y); f.scale(-s, s); rishi(f, { t, pose: 'stand', young: true, col: '#C88A2A' }); }, { tint: ['#FFB040', .35], grade: [[y - 900 * s, 'rgba(255,240,200,.35)'], [y, 'rgba(120,60,10,.35)']], edge: { col: '#FFF0C0', w: 3, a: 1 }, rim: { col: '#FFFFFF', dx: 0, dy: -5, a: 1, blur: 2 } });
  c.restore();
}
// ---------- weather ----------
function snowfall(c, t, k, o = {}) {
  if (k <= 0) return; const r = lcg(o.seed ?? 11), n = o.n ?? 260; c.save();
  for (let i = 0; i < n; i++) { const z = .3 + r() * .7, sp = (60 + 140 * z) * (o.speed ?? 1), x = ((r() * 1300 + Math.sin(t * .8 + i) * 30 * z + t * (o.wind ?? 40) * z) % 1300) - 110, y = ((r() * 2100 + t * sp) % 2100) - 90;
    c.globalAlpha = k * (.35 + .55 * z); ellipse(c, x, y, 2.4 * z * (o.size ?? 1) + .6, 2.4 * z * (o.size ?? 1) + .6, '#F4F8FF'); }
  c.restore();
}
function rain(c, t, k) {
  if (k <= 0) return; const r = lcg(5); c.save(); c.strokeStyle = 'rgba(190,205,230,.5)'; c.lineCap = 'round';
  for (let i = 0; i < 340; i++) { const z = .3 + r() * .7, x = (r() * 1400 + t * 300 * z) % 1400 - 160, y = (r() * 2200 + t * 2600 * z) % 2200 - 140; c.globalAlpha = k * z * .8; c.lineWidth = 1 + 1.6 * z; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 14 * z, y + 70 * z); c.stroke(); }
  c.restore();
}
// lightning: a jagged bolt from the top to (x, y), white for a frame or two
function bolt(c, t, t0, x, y, o = {}) {
  const age = t - t0; if (age < 0 || age > .35) return; const k = Math.exp(-age * 9), r = lcg(o.seed ?? 3);
  flash(c, .55 * k, '#DCE6FF');
  c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = '#F4F8FF'; c.lineWidth = 6; c.shadowColor = '#AFC4FF'; c.shadowBlur = 30; c.globalAlpha = k;
  c.beginPath(); let px = x + (r() - .5) * 300, py = -20; c.moveTo(px, py); while (py < y) { py += 60 + r() * 80; px += (r() - .5) * 120 + (x - px) * .2; c.lineTo(px, Math.min(py, y)); } c.stroke(); c.restore();
}
// ---------- a letter written in blood (red handwriting on paper) ----------
function bloodLetter(c, x, y, s, t, k) {
  if (k <= 0) return; c.save(); c.translate(x, y); c.rotate(-.05); c.scale(s, s); c.globalAlpha = clamp(k * 3);
  c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 40; c.shadowOffsetY = 14; c.fillStyle = '#EFE6D4'; c.fillRect(-260, -340, 520, 680); c.shadowBlur = 0; c.shadowOffsetY = 0;
  const r = lcg(9); c.strokeStyle = '#8A0E0A'; c.lineCap = 'round'; c.lineJoin = 'round';
  const rows = 13, shown = k * rows;
  for (let row = 0; row < rows; row++) { const py = -290 + row * 46, fr = clamp(shown - row); if (fr <= 0) break; let px = -220; const end = lerp(-220, 220 - (row === rows - 1 ? 200 : r() * 40), fr);
    c.lineWidth = 3 + r() * 1.5; c.beginPath(); c.moveTo(px, py); while (px < end) { const k2 = 10 + r() * 16; c.quadraticCurveTo(px + k2 * .5, py - 12 - r() * 10, px + k2, py + (r() - .5) * 6); if (r() < .3) { c.moveTo(px + k2 + 8, py); } px += k2 + (r() < .2 ? 14 : 2); } c.stroke(); }
  // drips
  for (let i = 0; i < 4; i++) { const dx = -180 + i * 110, dy = -270 + i * 140; c.fillStyle = '#7A0A08'; c.beginPath(); c.ellipse(dx, dy + 14 * k, 4, 10 * k + 2, 0, 0, TAU); c.fill(); }
  c.restore();
}
