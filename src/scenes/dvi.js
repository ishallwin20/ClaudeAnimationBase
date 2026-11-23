// dvi.js: "The Ganesha you can never stand behind" (ad 108), in the 3D style.
// Dvimukha Ganapati, the two-faced Ganesha: the 27th of the 32 forms the Mudgala Purana lists, his meditation verse
// (via the Sritattvanidhi): "holding his own tusk, a noose, a goad and a pot of gems in his hands, his body blue-green,
// in a red robe, a crown of gems… may the two-faced Ganesha always bring me well-being". In Mandsaur (Madhya Pradesh)
// a seven-foot Dwimukhi Chintahar Ganapati, installed in 1929, has a face on each side.
// STORYBOARD.md has the plan and the sources; the timeline (from the voice) is dvi_tl.js, the sets dvi_sets.js and
// dvi_murti.js.
LOOK.bloom = .1;   // matte (owner, 30 Oct): cine.js's own bloom low, no fx bloom
const CAPY = 1400;
const capBand = (c, a = .55) => band(c, 1270, 1530, a);
VO.caps.forEach((k, i) => say(i ? k.a : -1, k.b, k.text, { at: i ? k.at : k.at.map(() => -1), y: k.y ?? CAPY }));

const GOLD = '#F4C46A', CREAM = '#FFF3DC', TEAL = '#7FE0D6', DEVA = '"Tiro Devanagari Sanskrit"';
const at3 = (k, a, b) => a.map((v, i) => lerp(v, b[i], k));
const R_ = (t, a, b) => easeIO(seg(t, a, b));
const dist = (p) => CAM3.position.distanceTo(p.isVector3 ? p : V3(...p));
const flashK = (c, t, at, col = '255,236,200', k = .4, rate = 5) => { const f = t > at ? Math.exp(-(t - at) * rate) : 0; if (f > .01) { c.save(); c.fillStyle = `rgba(${col},${k * f})`; c.fillRect(0, 0, W, H); c.restore(); } };
const bump01 = (x, a, b) => { const m = (a + b) / 2, h = (b - a) / 2; return Math.max(0, 1 - Math.pow((x - m) / h, 2)); };
// the lens: depth of field and a grade; scary = cold shadows, warm lamps
const lens = (focus, ap = 4, o = {}) => ({ dof: { focus, aperture: ap, max: 12, nearK: .6 },
  grade: { contrast: o.contrast ?? 1.1, sat: o.sat ?? 1.04, temp: o.temp ?? .02, tint: 0, lift: o.lift ?? 0, gamma: o.gamma ?? 1, gain: o.gain ?? 1,
    ...(o.split ? { split: o.split } : {}) } });
const R3 = (c, o) => render3(c, SET.S, CAM3, o);
// a camera shake (screen-space roll and offset) after a hit
const shakeAt = (t, at, k = 1) => { const f = t > at ? Math.exp(-(t - at) * 6) * k : 0; return [f * .04 * Math.sin(t * 61), f * .03 * Math.cos(t * 47), f * .012 * Math.sin(t * 37)]; };
// points on the murti (world)
const MP = SET.MP, FRONT = MP([0, .74, .2]), BACK = MP([0, .74, -.2]), MID = MP([0, .5, 0]);
const HAND = (id) => { const h = SET.M.hand(id); return MP([h.x, h.y, h.z]); };
// an orbit round the murti: a (radians, 0 = in front, +z), r, y
const orbit = (a, r, y) => [r * Math.sin(a), y, r * Math.cos(a)];
// a word over the top band: big, with a small line under it
function topTitle(c, t, at, out, big, small, o = {}) {
  const a = seg(t, at, at + .3) * (1 - seg(t, out, out + .3)); if (a <= 0) return;
  band(c, o.y0 ?? 390, o.y1 ?? 640, .55 * a);
  text(c, big, 540, o.y ?? 480, o.font || '700 88px Cinzel', o.col || GOLD, { pop: t - at, alpha: a, spacing: o.spacing ?? 5, glow: [o.glowCol || 'rgba(244,170,60,.35)', 28], maxW: 960 });
  if (small) text(c, small, 540, (o.y ?? 480) + (o.dy ?? 80), o.sfont || 'italic 40px Marcellus', o.scol || CREAM, { pop: t - at - .2, alpha: a, glow: ['rgba(6,5,10,.95)', 16], maxW: 920 });
}
// a round badge with a number, at a screen point
function disc2(c, n, x, y, t, at, o = {}) {
  if (t < at) return;
  const a = (o.alpha ?? 1) * clamp((t - at) * 5) * (1 - seg(t, o.out ?? 1e9, (o.out ?? 1e9) + .3)); if (a <= 0) return;
  const r = o.r || 34, k = popK(t - at), col = o.col || GOLD;
  c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(k, k);
  c.fillStyle = o.fill || 'rgba(14,9,8,.82)'; c.strokeStyle = col; c.lineWidth = 3.5; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); c.stroke();
  c.restore();
  text(c, String(n), x, y + 3, `700 ${Math.round(r * (String(n).length > 1 ? 1 : 1.2))}px Cinzel`, o.ncol || col, { alpha: a * Math.min(1, k), glow: ['rgba(6,5,10,.9)', 10] });
}
// a darkening vignette for the horror beats
function dread(c, k) {
  if (k <= 0) return;
  c.save(); const g = c.createRadialGradient(540, 860, 200, 540, 960, 1150); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${.75 * k})`);
  c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
}

// ================= A · the hook: from behind, in the dark; then the creep =================
// frame 0: the murti's dark side against the lit doorway, one flame flickering at his feet; the hook caption up
SHOTS.push({ a: 0, b: TL.B0 + .2, draw(c, u, t) {
  // the push is moving from frame 0 and speeds up into the reveal (owner, 23 Nov: no slow start)
  const s0 = seg(t, 0, TL.B0 + .2), creep = .4 * s0 + .6 * s0 * s0;
  const back = .45 + .15 * seg(t, 1, TL.B0);
  const ex = SET.set(t, { front: 1, door: 1, back, fill: .8, dust: .7 });
  const [sx, sy, sr] = shakeAt(t, TL.NEVER - .02, .5);
  const p = at3(creep, [0, 1.48, -3.5], [.18, 1.56, -2.0]), sway = .03 * Math.sin(t * 1.7) * creep;
  cam3({ pos: [p[0] + sway + sx, p[1] + .01 * Math.sin(t * 2.3) + sy, p[2]], at: at3(creep, [0, 1.42, 0], BACK), fov: lerp(40, 34, creep), roll: sr });
  R3(c, { exposure: ex, fx: lens(dist(BACK), 3, { contrast: 1.08, temp: -.01, lift: .015 }) });
  dread(c, .15 + .15 * creep);
  if (t < TL.A1) capBand(c, .5);
} });

// ================= B · "Because he has… TWO FACES." the diya flares: a face looks back =================
SHOTS.push({ a: TL.B0, b: TL.C0 + .3, draw(c, u, t) {
  const up = R_(t, TL.B0, TL.TWOF - .05), hit = TL.TWOF - .02;
  const back = .22 + 1.1 * up + .5 * Math.exp(-Math.max(0, t - hit) * 3) * (t > hit ? 1 : 0);
  const ex = SET.set(t, { front: .8, door: 1, back, fill: .7, dust: .7 });
  const k = R_(t, TL.B0, TL.C0 + .3), [sx, sy, sr] = shakeAt(t, hit, 1);
  const p = at3(k, [.18, 1.56, -2.0], [.06, 1.6, -1.32]);
  cam3({ pos: [p[0] + sx, p[1] + sy, p[2]], at: at3(k, BACK, MP([0, .72, -.2])), fov: lerp(34, 33, k), roll: sr });
  R3(c, { exposure: ex, fx: lens(dist(BACK), 3, { contrast: 1.08, temp: -.01, lift: .015 }) });
  dread(c, .25 * (1 - seg(t, hit, hit + .8)) + .1);
  flashK(c, t, hit, '255,230,190', .35, 5);
  capBand(c);
} });

// ================= C · the name: a fast orbit from the back face round to the front one =================
SHOTS.push({ a: TL.C0, b: TL.D0 + .3, xf: .25, draw(c, u, t) {
  const k = R_(t, TL.C0, TL.TWOFACED + .2);
  const a = lerp(Math.PI * 1.02, 2 * Math.PI + .28, k), r = lerp(2.3, 3.0, k), y = lerp(1.62, 1.5, k);
  const ex = SET.set(t, { front: .6 + .4 * k, door: 1, back: 1, dust: .7 });
  cam3({ pos: orbit(a, r, y), at: [0, 1.38, 0], fov: 40 });
  R3(c, { exposure: ex, fx: lens(r, 3, { contrast: 1.08 }) });
  dread(c, .1);
  topTitle(c, t, TL.DVI - .2, TL.D0 + .1, 'द्विमुख गणपति', 'DVIMUKHA GANAPATI', { font: `96px ${DEVA}`, y: 470, dy: 96, y0: 360, y1: 650, sfont: '700 50px Cinzel', scol: GOLD, glowCol: 'rgba(10,6,4,.9)' });
  capBand(c);
} });

// ================= D · "a secret form… never hidden. Only forgotten." out through the doorway, the dust =================
SHOTS.push({ a: TL.D0, b: TL.E0 + .3, xf: .4, draw(c, u, t) {
  const k = R_(t, TL.D0, TL.E0 + .3);
  const fade = seg(t, TL.FORGOT - .2, TL.FORGOT + 1.2);
  const ex = SET.set(t, { front: 1 - .3 * fade, door: 1 - .15 * fade, back: .8 - .3 * fade, dust: .9 + .6 * fade });
  cam3({ pos: at3(k, [0, 1.5, 1.9], [0, 1.65, SET.HW + 1.4]), at: [0, 1.4, 0], fov: lerp(36, 30, k) });
  R3(c, { exposure: ex * (1 - .1 * fade), fx: lens(dist([0, 1.4, 0]), 2.5, { contrast: 1.08, sat: 1 - .3 * fade }) });
  dread(c, .12 + .2 * fade);
  tag(c, 'GUPT?', 540, 520, t, TL.SECRET - .05, { out: TL.NEVERH - .2, size: 40 });
  capBand(c);
} });

// ================= E · the 32 forms: a ring of niches lights one by one; the 27th =================
const E2 = TL.N27 - .9;
SHOTS.push({ a: TL.E0, b: TL.F0 + .3, xf: .45, draw(c, u, t) {
  const lit = 32 * seg(t, TL.MUDGALA - .2, TL.COLOUR + .2);
  const dim = seg(t, E2, TL.N27);
  const ex = SET.set(t, { hall: true, lit, hallK: (1 - .7 * dim) * (.35 + .65 * clamp(lit / 32)), glow27: seg(t, TL.N27 - .3, TL.N27 + .2) });
  const m27 = SET.MINI[26].front(), C0 = [60, 0, 0];
  const k1 = R_(t, TL.E0, E2), k2 = R_(t, E2, TL.F0 + .3), spin = .35 * k1;
  const p1 = [60 + 8.6 * Math.sin(spin), 10.5 - 1.5 * k1, 8.6 * Math.cos(spin)];
  const toward = V3(...m27).sub(V3(60, 0, 0)).normalize();
  const p2 = [m27.x - toward.x * 1.55, m27.y + .35, m27.z - toward.z * 1.55];
  cam3({ pos: at3(k2, p1, p2), at: at3(k2, [60, .2, .6], m27.toArray()), fov: lerp(50, 36, k2) });
  R3(c, { exposure: ex, fx: lens(dist(k2 > .5 ? m27 : V3(60, .4, 0)), lerp(1.5, 4, k2), { contrast: 1.08 }) });
  // the numbers on the niches as they light
  if (k2 < .35) SET.MINI.forEach((m, i) => {
    const [x, y, z] = toScreen3(m.front().clone().add(V3(0, .5, 0))); if (z > 1) return;
    disc2(c, i + 1, x, y, t, TL.MUDGALA - .2 + (TL.COLOUR + .2 - TL.MUDGALA + .2) * i / 32, { r: 22, out: E2 - .3, col: i === 26 ? TEAL : GOLD, alpha: i === 26 ? 1 : .9 });
  });
  topTitle(c, t, TL.N32 - .2, E2, '32 FORMS', 'of Ganesha · Mudgala Purana', { y: 470, y0: 380, y1: 590, font: '700 92px Cinzel' });
  const [qx, qy] = toScreen3(m27.clone().add(V3(0, .45, 0)));
  disc2(c, 27, k2 > .9 ? 540 : qx, k2 > .9 ? 560 : qy, t, TL.N27 - .1, { r: 62, col: TEAL, ncol: '#E8FFFB', fill: 'rgba(6,24,24,.85)', out: TL.F0 });
  capBand(c);
} });

// ================= F · the verse: the colours come on, then each hand =================
const F1 = TL.RED - .35, F2 = TL.GEMS - .45, F3 = TL.HANDS + .1, F4 = TL.NOOSE - .35, F5 = TL.GOAD - .45, F6 = TL.JEWELS - .6;
const SW0 = TL.SKIN - .1, SW1 = TL.BG + .9;   // the sweep: from the lotus to the crown's tip
const sweepY = (t) => lerp(SET.SEAT - .05, SET.SEAT + 1.5 * SET.MS, easeIO(seg(t, SW0, SW1)));
const VLINE = 'स्वदन्तपाशाङ्कुशरत्नपात्रं';
const verseTop = (c, t, at, out, deva, eng) => topTitle(c, t, at, out, deva, eng, { font: `64px ${DEVA}`, y: 450, dy: 76, y0: 360, y1: 590, sfont: 'italic 40px Marcellus', glowCol: 'rgba(10,6,4,.9)' });
const paintO = (t, o = {}) => ({ front: 1, door: .8, back: .9, key: .9 * seg(t, SW0, SW1) + .1, paint: 1, sweep: sweepY(t), dust: .5, cold: .08, ...o });
SHOTS.push({ a: TL.F0, b: F1 + .3, xf: .4, draw(c, u, t) {
  const k = R_(t, TL.F0, F1 + .3);
  const ex = SET.set(t, paintO(t));
  cam3({ pos: orbit(lerp(.35, .22, k), lerp(3.4, 3.1, k), 1.55), at: [0, 1.35, 0], fov: 40 });
  R3(c, { exposure: ex, fx: lens(dist([0, 1.35, 0]), 3) });
  verseTop(c, t, TL.SKIN - .1, F1 + .2, 'हरिनीलगात्रः', 'his body, blue-green');
  capBand(c);
} });
SHOTS.push({ a: F1, b: F2 + .3, xf: .35, draw(c, u, t) {
  const k = R_(t, F1, F2 + .3), ex = SET.set(t, paintO(t));
  cam3({ pos: at3(k, [-.9, .95, 1.75], [-1.05, 1.0, 1.6]), at: MP([0, .12, .15]), fov: 36 });
  R3(c, { exposure: ex, fx: lens(dist(MP([0, .12, .15])), 4) });
  capBand(c);
} });
SHOTS.push({ a: F2, b: F3 + .3, xf: .35, draw(c, u, t) {
  const k = R_(t, F2, F3 + .3), ex = SET.set(t, paintO(t));
  const crownAt = MP([0, 1.0, 0]);
  cam3({ pos: at3(k, [.5, 1.85, 1.35], [.4, 2.0, 1.2]), at: crownAt, fov: 34 });
  R3(c, { exposure: ex, fx: lens(dist(crownAt), 4) });
  verseTop(c, t, TL.GEMS - .3, F3 + .2, 'रत्नकिरीटमाली', 'wearing a crown of gems');
  capBand(c);
} });
// the four hands: close on each as it's named
const handShot = (a, b, id, from, to, lbl) => SHOTS.push({ a, b: b + .3, xf: .3, draw(c, u, t) {
  const k = R_(t, a, b + .3), ex = SET.set(t, paintO(t));
  const hp = V3(...HAND(id)).add(V3(0, .1, 0));
  cam3({ pos: at3(k, from, to).map((v, i) => v * 1.25 + hp.toArray()[i]), at: hp.toArray(), fov: 38 });
  R3(c, { exposure: ex, fx: lens(dist(hp), 5) });
  verseTop(c, t, a, b + .2, VLINE, lbl);
  capBand(c);
} });
handShot(F3, F4, 'tusk', [-.35, .3, 1.45], [-.45, .25, 1.3], 'his own tusk…');
handShot(F4, F5, 'noose', [.7, -.05, 1.3], [.6, 0, 1.2], '…a noose…');
handShot(F5, F6, 'goad', [-.7, -.05, 1.3], [-.6, 0, 1.2], '…a goad…');
handShot(F6, TL.G0, 'pot', [.35, .35, 1.35], [.45, .3, 1.2], '…a pot of gems');

// ================= G · why two faces? he sees every way: a full orbit, ending behind him =================
SHOTS.push({ a: TL.G0, b: TL.H0 + .3, xf: .45, draw(c, u, t) {
  const k = R_(t, TL.G0, TL.BEHIND + .4);
  const a = lerp(.3, Math.PI, k), r = lerp(3.4, 2.1, k), y = lerp(1.7, 1.62, k);
  const ex = SET.set(t, { front: 1, door: .8, back: 1, key: .9, paint: 1, sweep: 9, dust: .5 });
  cam3({ pos: orbit(a, r, y), at: at3(seg(t, TL.NOONE - .5, TL.BEHIND + .4), [0, 1.4, 0], BACK), fov: lerp(42, 36, k) });
  R3(c, { exposure: ex, fx: lens(r, 3) });
  // every direction: eight gold rays round the floor, turning
  const rk = bump01(t, TL.EVERY - .6, TL.NOONE + .2);
  if (rk > 0) for (let i = 0; i < 8; i++) {
    const ang = i / 8 * TAU + t * .2, p0 = toScreen3([.7 * Math.sin(ang), SET.SEAT + .05, .7 * Math.cos(ang)]), p1 = toScreen3([3 * Math.sin(ang), .05, 3 * Math.cos(ang)]);
    if (p0[2] > 1 || p1[2] > 1) continue;
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = rk * .5; c.strokeStyle = '#FFD890'; c.lineWidth = 6; c.shadowColor = '#FFB040'; c.shadowBlur = 20;
    c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke(); c.restore();
  }
  topTitle(c, t, TL.DOESNT - .3, TL.EVERY - .4, 'THE VERSE IS SILENT', null, { y: 470, y0: 400, y1: 540, font: '700 66px Cinzel', col: CREAM });
  capBand(c);
} });

// ================= H · Mandsaur: India, a pillar of light in Madhya Pradesh =================
const I3 = india3(); CAM3.far = 12000;
const MANDSAUR = I3.at(75.07, 24.07), PIL = pillar3(I3.scene, MANDSAUR, { h: 60, r: 1.4, col: '#FFC860' });
SHOTS.push({ a: TL.H0, b: TL.I0 + .3, xf: .45, draw(c, u, t) {
  const ex = I3.mood('space', { focus: 1, sun: 1.7, hemi: .3, exposure: .9, sunAt: [-.6, .45, .5], at: I3.at(80, 21), shadow: 320 }); I3.set(t, { clouds: .25 });
  const k = R_(t, TL.H0, TL.SEVENFT);
  const M = V3(...MANDSAUR);
  cam3({ pos: at3(k, [M.x + 40, 620, M.z + 330], [M.x + 10, 210, M.z + 150]), at: at3(k, [M.x + 25, 0, M.z - 30], M.toArray()), fov: 44 });
  I3.border.set(1, at3(k, [620], [210])[0] * .005, .8);
  PIL.set(t, seg(t, TL.MANDSAUR - .4, TL.MANDSAUR + .3));
  render3(c, I3.scene, CAM3, { exposure: ex });
  pin3(c, 'MANDSAUR', M.toArray(), t, TL.MANDSAUR - .1, { size: 54, dy: -150, col: '#FFE2A0', spacing: 4 });
  pin3(c, 'Madhya Pradesh', M.toArray(), t, TL.MANDSAUR + .5, { font: 'italic 40px Marcellus', dy: -95, col: CREAM, spacing: 0 });
  topTitle(c, t, TL.SEVENFT - .2, TL.I0 + .2, 'DWIMUKHI CHINTAHAR GANAPATI', '7 feet tall · a face on each side · since 1929', { y: 470, y0: 390, y1: 600, font: '700 48px Cinzel', spacing: 3 });
  capBand(c);
} });

// ================= I · the ask: seen a two-faced Ganesha? where? =================
SHOTS.push({ a: TL.I0, b: TL.J0 + .3, xf: .45, draw(c, u, t) {
  const k = R_(t, TL.I0, TL.J0 + .3);
  const ex = SET.set(t, { front: 1, door: 1, back: 1, key: 1, paint: 1, sweep: 9, aarti: 1, dust: .4 });
  cam3({ pos: orbit(lerp(-.3, -.12, k), lerp(3.6, 2.9, k), lerp(1.45, 1.55, k)), at: [0, 1.42, 0], fov: 40 });
  R3(c, { exposure: ex, fx: lens(dist([0, 1.42, 0]), 3) });
  topTitle(c, t, TL.WHERE - .15, TL.SEND - .15, 'COMMENT WHERE', 'your temple · your town', { y: 470, y0: 390, y1: 600, font: '700 80px Cinzel' });
  topTitle(c, t, TL.SEND - .1, TL.J0 + .2, 'SEND THIS', 'to a Bappa devotee', { y: 470, y0: 390, y1: 600, font: '700 88px Cinzel' });
  capBand(c);
} });

// ================= J · Ganpati Bappa Morya: petals, every lamp, a pull back =================
SHOTS.push({ a: TL.J0, b: TL.CARD, xf: .35, draw(c, u, t) {
  const k = R_(t, TL.J0, TL.CARD), hit = TL.MORYA - .05;
  const ex = SET.set(t, { front: 1 + .4 * seg(t, hit, hit + .3), door: 1.2, back: 1, key: 1, paint: 1, sweep: 9, aarti: 1, dust: .4, petals: seg(t, TL.J0, TL.J0 + .6) });
  const [sx, sy] = shakeAt(t, hit, .5);
  cam3({ pos: orbit(-.12, lerp(2.9, 4.1, k), lerp(1.55, 1.85, k)).map((v, i) => v + (i === 0 ? sx : i === 1 ? sy : 0)), at: [0, 1.4, 0], fov: 42 });
  R3(c, { exposure: ex * (1 + .15 * seg(t, hit, hit + .3)), fx: lens(dist([0, 1.4, 0]), 2) });
  flashK(c, t, hit, '255,220,160', .25, 3);
  capBand(c, .45);
} });

// ================= the card =================
SHOTS.push({ a: TL.CARD, b: TL.END + 1, draw(c, u, t) {
  rkCardCine(c, u, t, { title: 'MEET OUR GODS', line: 'Picture books of our gods, for kids', price: 'The Navadurga Set is out now', note: 'Link in bio' });
} });
