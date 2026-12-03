// mhk_props.js: the 2D layer of ad 126 (Mahakal): the cast drawn over the 3D frames (the four brothers and their father
// as rim-lit silhouettes, Dushana on the asura rig, the four giant demons, Mahakala on Shiva's rig), the HUM, petals,
// labels, flashes. Helpers as in Episode 3 (mlk_props.js).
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
const capBand = (c, a = .42) => band(c, 1210, 1460, a);
// a name under a figure, in gold
const name2 = (c, s, x, y, t, at, o = {}) => { if (t >= at) text(c, s, x, y, o.font || '700 40px Cinzel', o.col || GOLD, { pop: t - at, spacing: 3, alpha: o.a ?? 1, glow: ['rgba(0,0,0,.95)', 16] }); };
// a big stamped word (NO MORE PRAYERS…)
function stamp(c, t, t0, txt, x, y, o = {}) {
  if (t < t0) return; const age = t - t0, s = 1 + .5 * Math.exp(-age * 14), a = clamp(age * 8) * (o.out != null ? 1 - seg(t, o.out, o.out + .25) : 1); if (a <= 0) return;
  c.save(); c.translate(x, y); c.rotate(o.rot ?? -.04); c.scale(s, s);
  text(c, txt, 0, 0, o.font || '400 104px Anton', o.col || '#FF4A2A', { alpha: a, spacing: 2, glow: [o.glow || 'rgba(255,60,20,.7)', 26], maxW: 1000 });
  c.restore();
}

// ---------- lights for the cast ----------
const LT = {
  dawn: { tint: ['#2A1A10', .35], grade: [[500, 'rgba(0,0,0,0)'], [1900, 'rgba(20,8,4,.45)']], edge: { col: '#FFD9A0', w: 2.2, a: .7 }, rim: { col: '#FFF0C8', dx: 6, dy: -3, a: .9, blur: 1 } },
  fire: { tint: ['#1A0806', .78], edge: { col: '#FFB070', w: 2.4, a: .8 }, rim: { col: '#FFD08A', dx: 6, dy: -3, a: .95, blur: 1 } },
  sil: { tint: ['#0C0608', .9], edge: { col: '#FFC890', w: 2, a: .75 }, rim: { col: '#FFE0B0', dx: 5, dy: -4, a: .9, blur: 1 } },
  storm: LIGHTS.storm,
  demon: { tint: ['#12060A', .35], grade: [[400, 'rgba(0,0,0,0)'], [1900, 'rgba(10,2,4,.6)']], edge: { col: '#FF7A4A', w: 2.6, a: .7 }, rim: { col: '#FFB08A', dx: -6, dy: -4, a: .9, blur: 1 } },
  god: { tint: ['#2A1606', .12], grade: [[300, 'rgba(0,0,0,0)'], [1900, 'rgba(40,14,0,.35)']], edge: { col: '#FFE6B0', w: 3, a: .9 }, rim: { col: '#FFFFFF', dx: 0, dy: -6, a: 1, blur: 2 } },
  morning: { tint: ['#3A2410', .15], edge: { col: '#FFE8C0', w: 2.4, a: .8 }, rim: { col: '#FFF6E0', dx: 6, dy: -3, a: .9, blur: 1 } },
};

// ---------- the brothers and their father (silhouettes from cine_cast.js) ----------
// a seated or standing brother at (x, y) (the feet / the seat), scale s: the rishi rig made young (no beard, a shikha)
// (seated he is 498 tall, standing 1000: brother(c, x, y, ppm * 1.0 / 498) for a man seated ~1 m high)
function brother(c, x, y, s, o = {}) {
  figure(c, (f) => { f.translate(x, y); f.scale(s * (o.flip ? -1 : 1), s); rishi(f, { t: o.t || 0, pose: o.pose || 'sit', young: true, staff: false, col: o.col || '#120C10' }); }, o.lt || LT.sil);
}
function father(c, x, y, s, o = {}) {
  figure(c, (f) => { f.translate(x, y); f.scale(s * (o.flip ? -1 : 1), s); rishi(f, { t: o.t || 0, pose: o.pose || 'sit', col: o.col || '#120C10' }); }, o.lt || LT.sil);
}

// ---------- Dushana and the four giants (the asura rig, recoloured) ----------
const DUSH_PAL = { skin: '#3C3552', skinSh: '#272238', skinDk: '#15121F', lip: '#1E1626', eye: '#FF5A2A', eyeHot: '#FFD090', dhoti: '#4A0E12', dhotiSh: '#2A0608' };
function dushana(c, x, y, s, o = {}) {
  figure(c, (f) => { f.translate(x, y); f.scale(s, s); arunasura(f, { t: o.t || 0, pose: 'stand', arms: o.arms || 'roar', expr: o.expr || 'scream', eyes: o.eyes ?? 1, look: o.look, lean: o.lean, pal: DUSH_PAL }); }, o.lt || LT.demon);
}
function giant(c, x, y, s, o = {}) {
  const a = o.a ?? 1; if (a <= 0) return;
  figure(c, (f) => { f.translate(x, y); f.scale(s * (o.flip ? -1 : 1), s); arunasura(f, { t: o.t || 0, pose: 'stand', arms: o.arms || 'roar', expr: 'scream', eyes: 1, pal: { ...DUSH_PAL, skin: '#140C14', skinSh: '#0C060C', skinDk: '#060306', dhoti: '#0C0608', gold: '#3A2A20', goldLt: '#5A4030', goldSh: '#1A1008' } }); },
    { tint: ['#0A0408', .82], edge: { col: '#FF7A40', w: 2.6, a: .7 * a }, rim: { col: '#FF9A60', dx: 0, dy: -6, a: .8 * a, blur: 2 }, alpha: a });
  // the burning eyes
}

// ---------- Mahakala (Shiva's rig, the terrible form: dark, the third eye open and burning, the trishul, fire behind) ----------
const MK_PAL = { skin: '#34477A', skinSh: '#223260', skinDk: '#16204A', throat: '#1A2858', palm: '#4A5E90', lip: '#1E2A52', lipLo: '#2E3E70', third: '#FF5A1A', ash: '#E8E0D2' };
function mahakala(c, x, y, s, o = {}) {
  const t = o.t || 0;
  // the fire behind him
  if (o.fire) { c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 + (i / 25 - .5) * 2.6, L = (520 + 220 * Math.sin(t * 7 + i * 1.7)) * s * o.fire; const gx = x + Math.cos(a) * 160 * s, gy = y - 640 * s + Math.sin(a) * 120 * s;
      const g = c.createLinearGradient(gx, gy, gx + Math.cos(a) * L, gy + Math.sin(a) * L); g.addColorStop(0, `rgba(255,170,60,${.5 * o.fire})`); g.addColorStop(1, 'rgba(255,60,10,0)');
      c.strokeStyle = g; c.lineWidth = 46 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + Math.cos(a) * L, gy + Math.sin(a) * L); c.stroke(); }
    glow(c, x, y - 640 * s, 900 * s, '#FF8A3A', .45 * o.fire); c.restore(); }
  figure(c, (f) => { f.translate(x, y); f.scale(s, s); shiva(f, { t, eyes: o.eyes ?? 1, third: o.third ?? 1, wind: o.wind ?? .9, light: 1, arm: o.arm || 'down', trishul: true, look: o.look || [0, .25], pal: o.pal || MK_PAL }); }, o.lt || LT.god);
  // the third eye's fire
  if ((o.third ?? 1) > .3 && o.eyeGlow !== 0) { const ey = y - 842 * s; glow(c, x, ey, 60 * s * (1 + .2 * Math.sin(t * 13)), '#FF7A2A', .9 * (o.third ?? 1)); glow(c, x, ey, 22 * s, '#FFF0C0', 1); }
}
function mahakalaHead(c, x, y, s, o = {}) {
  figure(c, (f) => { f.translate(x, y); f.scale(s, s); f.translate(0, 815); shivaHead(f, { t: o.t || 0, eyes: o.eyes ?? 1, third: o.third ?? 1, wind: o.wind ?? .8, look: o.look || [0, .1], pal: MK_PAL }); }, o.lt || LT.god);
  const ey = y + (815 - 842) * s; glow(c, x, ey, 70 * s * (1 + .25 * Math.sin((o.t || 0) * 13)), '#FF6A1A', .8 * (o.third ?? 1)); glow(c, x, ey, 26 * s, '#FFF4D0', (o.third ?? 1));
}

// ---------- the HUM: the syllable, a shock ring, light ----------
function humBurst(c, t, t0, x, y) {
  if (t < t0) return; const age = t - t0;
  for (let i = 0; i < 3; i++) { const a = age - i * .14; if (a < 0) continue; const r = 60 + a * 1500, al = Math.max(0, .9 - a * .9);
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,214,150,${al})`; c.lineWidth = 26 * Math.max(.2, 1 - a); c.shadowColor = '#FFB060'; c.shadowBlur = 40; c.beginPath(); c.ellipse(x, y, r, r * .42, 0, 0, TAU); c.stroke(); c.restore(); }
  const s = 1 + .35 * Math.exp(-age * 6), a = clamp(age * 6) * (1 - seg(age, 1.2, 1.7));
  c.save(); c.translate(x, y - 380); c.scale(s, s); text(c, 'हुं', 0, 0, '400 300px "Tiro Devanagari Sanskrit"', '#FFF2D0', { alpha: a, glow: ['rgba(255,140,40,.95)', 50] }); text(c, 'HUM', 0, 190, '400 96px Anton', '#FFE2B0', { alpha: a, spacing: 14, glow: ['rgba(255,120,30,.9)', 30] }); c.restore();
}

// ---------- petals falling (marigold, rose, white jasmine) ----------
function petals(c, t, t0, k = 1, o = {}) {
  if (t < t0 || k <= 0) return; const r = lcg(o.seed ?? 3), n = o.n ?? 120;
  c.save();
  for (let i = 0; i < n; i++) { const st = t0 + r() * 2.2, sx = r() * W * 1.2 - W * .1, sp = 260 + r() * 260, sz = 10 + r() * 14, col = ['#F59A1C', '#F7B82E', '#D8263A', '#FFF4E4', '#E8661E'][Math.floor(r() * 5)], ph = r() * TAU;
    const age = t - st; if (age < 0) continue; const y = -40 + age * sp, x = sx + Math.sin(age * 1.6 + ph) * 60; if (y > H + 40) continue;
    c.save(); c.translate(x, y); c.rotate(age * 2 + ph); c.scale(1, .45 + .55 * Math.abs(Math.sin(age * 3 + ph))); c.globalAlpha = k;
    c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, sz, sz * .6, 0, 0, TAU); c.fill(); c.restore(); }
  c.restore();
}
// ash drifting up from where something burned
function ashes(c, t, t0, x0, x1, y0, y1, k = 1, seed = 5) {
  if (t < t0) return; const r = lcg(seed); c.save();
  for (let i = 0; i < 260; i++) { const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), sp = 40 + r() * 120, age = t - t0 - r() * .5; if (age < 0) continue;
    const a = clamp(1 - age / 3) * k; if (a <= 0) continue; const hot = clamp(1 - age * 2);
    c.fillStyle = hot > .1 ? `rgba(255,${150 + 80 * hot},${60 + 100 * hot},${a})` : `rgba(140,132,128,${a * .8})`;
    c.fillRect(x + Math.sin(age * 2 + i) * 30 * age, y - age * sp, 3 + r() * 4, 3 + r() * 4); }
  c.restore();
}
