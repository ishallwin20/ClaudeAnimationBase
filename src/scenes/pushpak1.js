// pushpak1.js: "Ravana's Pushpak, built exactly as Valmiki describes it" (ad 111, PUSHPAK Part 1), in the 3D style.
// The model is src/cine3d_pushpak.js (each part cited there); the plan and every source are in PUSHPAK_SERIES.md.
// Myth busts: "half a yojana by one" is Ravana's palace (Sundara 5.9.2; the Pushpak stood inside it, 5.8.1), and the
// Vaimanika Shastra was written down 1918–1923 (IISc 1974: none of its planes could fly).
LOOK.bloom = .04;
const CAPY = 1400;

VO.caps.forEach((k, i) => say(i ? k.a : -1, k.b, k.text, { at: i ? k.at : k.at.map(() => -1), y: k.y ?? CAPY }));
const capBand = (c, a = .5) => band(c, CAPY - 200, CAPY + 170, Math.max(a, .5));

// ---------- the world ----------
const W3 = pkWorld3(), PK = pushpak3(W3.scene, {});
const PAL = pkPalace3(W3.scene); PAL.visible = false;
const CROWD = pkCrowd3(W3.scene, 760);
const ROT = -1.2;                                   // the sky turned so the low sun lights the Pushpak's front-left
const GRADE = { contrast: 1.15, sat: 1.1, temp: .08, tint: 0, lift: 0, gamma: 1, gain: 1 };
const lens = (focus, ap = 1, o = {}) => ({ dof: { focus, aperture: ap, max: o.max ?? 5, nearK: .5 }, bloom: { k: o.bloom ?? .05, thresh: 2, knee: .6, radius: 1 }, grade: { ...GRADE, ...(o.grade || {}) } });
const ALL = ['hull', 'deck', 'horses', 'serpents', 'tower', 'walls', 'pillars', 'arches', 'pearls', 'stairs', 'lakshmi', 'birds', 'swans', 'bells', 'flags', 'trees', 'top'];
const built = (over = {}) => { const b = {}; ALL.forEach(k => b[k] = 1); return Object.assign(b, over); };
const LATER = ['pillars', 'arches', 'pearls', 'stairs', 'birds', 'serpents', 'horses', 'lakshmi', 'swans', 'bells', 'flags', 'trees'];
// what has been built by time t in the build sequence (C–F): each part rises in at its word
const BUILD_AT = () => ({ pillars: TL.PILLARS - .15, arches: TL.ARCHES - .15, pearls: TL.PEARLS - .15, stairs: TL.STAIRS - .15, birds: TL.BIRDS - .2, serpents: TL.SERP - .2, horses: TL.HORSES - .2, lakshmi: TL.LAKSHMI - .35, swans: TL.SWANS - .2, bells: TL.BELLS - .2, flags: TL.BELLS - .1, trees: TL.TREES - .2 });
function buildBy(t) { const at = BUILD_AT(), b = built(); LATER.forEach(k => b[k] = seg(t, at[k], at[k] + .7)); return b; }
const wp = (v) => PK.localToWorld(v.clone());       // a model anchor in the world
const dist = (p) => CAM3.position.distanceTo(p.isVector3 ? p : V3(...p));
function cam(o) { CAM3.near = o.near ?? .5; CAM3.far = o.far ?? 90000; return cam3(o); }
// set the world for a shot: the Pushpak placed, the sky and sun, the palace or the sea
function setW(t, o = {}) {
  PK.position.set(...(o.pk || [0, 0, 0])); PK.rotation.set(0, o.yaw ?? 0, o.bank ?? 0); PK.scale.setScalar(o.scale ?? 1);
  PK.position.y += Math.sin(t * 1.3) * .35 * (o.bob ?? 1);
  PK.updateMatrixWorld(true);
  PK.set(t, { build: o.build || built(), wind: o.wind ?? .6, lit: o.lit ?? .35, glow: o.glow ?? .25 });
  PAL.visible = !!o.palace;
  if (!o.crowd) CROWD.set(t, () => null);
  return W3.set(t, { rot: o.rot ?? ROT, envK: o.envK ?? .5, sunK: o.sunK ?? 6, center: PK.position.toArray(), exposure: o.exposure ?? 1,
    seaY: o.seaY, sea: o.sea, fog: o.fog, clouds: o.clouds, cloudX: o.cloudX, cloudY: o.cloudY, cloudZ: o.cloudZ });
}
const R3 = (c, ex, fx) => render3(c, W3.scene, CAM3, { exposure: ex, fx });
// a quick gold glint where a part lands (screen-space, additive)
function glint2(c, p, t, at) {
  const f = t > at ? Math.exp(-(t - at) * 4) : 0; if (f < .02) return; const [x, y, z] = toScreen3(p); if (z > 1) return;
  c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 0, x, y, 260); g.addColorStop(0, `rgba(255,230,170,${.5 * f})`); g.addColorStop(1, 'rgba(255,230,170,0)'); c.fillStyle = g; c.fillRect(x - 260, y - 260, 520, 520); c.restore();
}

// ================= A · the hook: the Pushpak over a golden sea (frame 0 finished) =================
SHOTS.push({ a: 0, b: TL.B0 + .2, draw(c, u, t) {
  const k = R_(t, 0, TL.B0 + .2);
  cam({ pos: at3(k, [-70, 8, 92], [-60, 11, 78]), at: [0, 7, 0], fov: lerp(39, 37, k) });
  const ex = setW(t, {});
  R3(c, ex, lens(dist([0, 7, 0]), .8));
  capBand(c, .45);
} });

// ================= B · "it wasn't even his. Ravana STOLE it" — under the lotus =================
SHOTS.push({ a: TL.B0, b: TL.C0 + .2, xf: .25, draw(c, u, t) {
  const k = R_(t, TL.B0, TL.C0 + .2);
  cam({ pos: at3(k, [64, -22, 56], [50, -17, 46]), at: [0, -3, 0], fov: 42 });
  const ex = setW(t, { glow: .5 });
  R3(c, ex * .92, lens(dist([0, -4, 0]), 1));
  topTitle(c, t, TL.STOLE - .1, TL.C0, 'STOLEN', 'from his brother Kubera', { y: 520 });
  source2(c, t, TL.STOLE, TL.C0, 'Valmiki · Sundara 5.9.11–12');
  capBand(c, .45);
} });

// ================= C · the build: pillars of gold, arches of cat's-eye, nets of pearls, stairs of gold and gems =================
SHOTS.push({ a: TL.C0, b: TL.D0 + .2, xf: .3, draw(c, u, t) {
  const k = R_(t, TL.C0, TL.D0 + .2), down = R_(t, TL.STAIRS - .4, TL.STAIRS + .6);
  cam({ pos: at3(k, [-30, 9, 56], [-16, 6, 46]), at: at3(down, [0, 9, 0], [0, 3.5, 12]), fov: 42 });
  const ex = setW(t, { build: buildBy(t), lit: .5 });
  R3(c, ex, lens(dist(at3(down, [0, 9, 8], [0, 3.5, 12])), 1.2));
  const at = BUILD_AT();
  glint2(c, wp(PK.at.pillar), t, at.pillars + .5); glint2(c, wp(PK.at.arch), t, at.arches + .5); glint2(c, wp(PK.at.pearl), t, at.pearls + .5); glint2(c, wp(PK.at.stairs), t, at.stairs + .5);
  source2(c, t, TL.PILLARS, TL.D0, 'Valmiki · Uttara 7.15.39–40');
  capBand(c, .45);
} });

// ================= D · birds of silver and coral, serpents of jewels, horses — three close-ups =================
SHOTS.push({ a: TL.D0, b: TL.SERP - .1, xf: .25, draw(c, u, t) {
  const k = R_(t, TL.D0, TL.SERP), b = PK.at.bird;
  const ex = setW(t, { build: buildBy(t), lit: .5 });
  cam({ pos: wp(b.clone().add(V3(lerp(4.5, 3, k), 1.6, 7))).toArray(), at: wp(b.clone().add(V3(0, .5, 0))).toArray(), fov: 34 });
  R3(c, ex, lens(dist(wp(b)), 3.5, { max: 8 }));
  glint2(c, wp(b), t, BUILD_AT().birds + .5);
  source2(c, t, TL.D0, TL.E0, 'Valmiki · Sundara 5.7.12–13');
  capBand(c, .45);
} });
SHOTS.push({ a: TL.SERP - .1, b: TL.HORSES - .1, draw(c, u, t) {
  const k = R_(t, TL.SERP - .1, TL.HORSES), s = PK.at.serpent;
  const ex = setW(t, { build: buildBy(t), lit: .5 });
  cam({ pos: wp(s.clone().add(V3(lerp(-10, -7, k), lerp(-.5, .8, k), 15))).toArray(), at: wp(s.clone().add(V3(1, -1.2, 0))).toArray(), fov: 34 });
  R3(c, ex, lens(dist(wp(s)), 3, { max: 8 }));
  source2(c, t, TL.D0, TL.E0, 'Valmiki · Sundara 5.7.12–13');
  capBand(c, .45);
} });
SHOTS.push({ a: TL.HORSES - .1, b: TL.E0 + .2, draw(c, u, t) {
  const k = R_(t, TL.HORSES - .1, TL.E0 + .2), a = lerp(-.9, -1.02, k), r = 28 + 4.5;
  const ex = setW(t, { build: buildBy(t), lit: .5 });
  cam({ pos: [Math.sin(a) * r, -.6, Math.cos(a) * r], at: [Math.sin(a + .16) * 28, -1.5, Math.cos(a + .16) * 28], fov: 30 });
  R3(c, ex, lens(dist([Math.sin(a - .28) * 28, -1.5, Math.cos(a - .28) * 28]), 2.5, { max: 7 }));
  source2(c, t, TL.D0, TL.E0, 'Valmiki · Sundara 5.7.12–13');
  capBand(c, .45);
} });

// ================= E · "at its heart, Lakshmi, with elephants in a lotus pool" — up the stairs =================
SHOTS.push({ a: TL.E0, b: TL.F0 + .2, xf: .3, draw(c, u, t) {
  const k = R_(t, TL.E0, TL.F0 + .2), L = PK.at.lakshmi;
  const ex = setW(t, { build: buildBy(t), lit: .7 });
  const tgt = at3(k, [0, 5.5, 6], [L.x, L.y - .2, L.z]);
  cam({ pos: at3(k, [0, 6, 44], [0, 6.6, 19]), at: tgt, fov: lerp(40, 34, k) });
  R3(c, ex, lens(dist(tgt), 1.6, { max: 6 }));
  glint2(c, wp(L), t, BUILD_AT().lakshmi + .6);
  source2(c, t, TL.LAKSHMI, TL.F0, 'Valmiki · Sundara 5.7.14');
  capBand(c, .45);
} });

// ================= F · swans, bells that sing, trees that bear any fruit you wish =================
SHOTS.push({ a: TL.F0, b: TL.BELLS - .15, xf: .25, draw(c, u, t) {
  const k = R_(t, TL.F0, TL.BELLS), s = PK.at.swan;
  const ex = setW(t, { build: buildBy(t), lit: .5 });
  const tgt = s.clone().add(V3(0, .5, 0));
  cam({ pos: [s.x + lerp(9, 6, k), s.y + 1.5, s.z + lerp(11, 9, k)], at: tgt.toArray(), fov: 36 });
  R3(c, ex, lens(dist(tgt), 2.5, { max: 7 }));
  glint2(c, wp(s), t, BUILD_AT().swans + .5);
  source2(c, t, TL.F0, TL.G0, 'Valmiki · Yuddha 6.122.26 · 6.121.28 · Uttara 7.15.39');
  capBand(c, .45);
} });
SHOTS.push({ a: TL.BELLS - .15, b: TL.TREES - .15, draw(c, u, t) {
  const k = R_(t, TL.BELLS - .15, TL.TREES), b = PK.bells[4] ? PK.bells[4].p : PK.at.bell;
  const ex = setW(t, { build: buildBy(t), lit: .5, wind: 1.4 });
  cam({ pos: [b.x - 5.5 + k, b.y - 1.6, b.z + 8], at: [b.x, b.y - .6, b.z], fov: 38 });
  R3(c, ex, lens(dist([b.x, b.y - .3, b.z]), 3, { max: 8 }));
  source2(c, t, TL.F0, TL.G0, 'Valmiki · Yuddha 6.122.26 · 6.121.28 · Uttara 7.15.39');
  capBand(c, .45);
} });
SHOTS.push({ a: TL.TREES - .15, b: TL.G0 + .2, draw(c, u, t) {
  const k = R_(t, TL.TREES - .15, TL.G0 + .2), tr = PK.at.tree;
  const ex = setW(t, { build: buildBy(t), lit: .5 });
  const tgt = [tr.x, tr.y + .3, tr.z];
  cam({ pos: [tr.x + lerp(-11, -9, k), tr.y + 2.2, tr.z + lerp(14, 12, k)], at: tgt, fov: 38 });
  R3(c, ex, lens(dist(tgt), 2.5, { max: 7 }));
  glint2(c, V3(...tgt), t, BUILD_AT().trees + .5);
  source2(c, t, TL.F0, TL.G0, 'Valmiki · Yuddha 6.122.26 · 6.121.28 · Uttara 7.15.39');
  capBand(c, .45);
} });

// ================= G · "So how BIG was it? People quote half a yojana by one…" =================
SHOTS.push({ a: TL.G0, b: TL.G1 + .2, xf: .35, draw(c, u, t) {
  const k = R_(t, TL.G0, TL.G1 + .2);
  cam({ pos: at3(k, [-80, 14, 104], [-130, 26, 170]), at: [0, 8, 0], fov: 38 });
  const ex = setW(t, {});
  R3(c, ex, lens(dist([0, 8, 0]), .6));
  topTitle(c, t, TL.HALF - .1, TL.G1 + .2, '½ × 1 YOJANA', 'the size people quote', { y: 520 });
  capBand(c, .45);
} });
// "That's Ravana's PALACE. The Pushpak stood INSIDE it." — the Pushpak in the court; the camera rises over the compound
SHOTS.push({ a: TL.G1, b: TL.H0 + .2, xf: .15, draw(c, u, t) {
  const k = easeIO(seg(t, TL.G1, TL.INSIDE + .3)), d = 240 * Math.pow(60, k);
  const dir = V3(.22, lerp(.62, .95, k), .62).normalize();
  const look = [0, 40 * (1 - k), lerp(0, 300, k)];
  cam({ pos: [dir.x * d, dir.y * d, dir.z * d], at: look, fov: 40, near: lerp(.5, 40, k), far: 120000 });
  const ex = setW(t, { pk: [0, 25.3, 0], palace: true, bob: 0, seaY: -3, fog: lerp(.00008, .000018, k), clouds: 0, glow: .1 });
  R3(c, ex, lens(d, 0));
  // the compound's outline draws on, with its sides named
  const C = PAL.corners, ring = [C[0], C[1], C[2], C[3], C[0]].map(p => p.clone().setY(40)), pts = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j <= 30; j++) pts.push(ring[i].clone().lerp(ring[i + 1], j / 30));
  const on = seg(t, TL.PALACE - .3, TL.PALACE + .6);
  ring2(c, pts, on, 1, '255,214,120');
  if (on > .5) {
    const mid = (a, b) => a.clone().lerp(b, .5);
    const lab = (p, txt, dx, dy) => { const [x, y, z] = toScreen3(p); if (z < 1) text(c, txt, clamp(x + dx, 170, 910), clamp(y + dy, 440, 1480), '700 42px Cinzel', GOLD, { alpha: seg(t, TL.PALACE, TL.PALACE + .4), glow: ['rgba(6,5,10,.95)', 16], spacing: 3 }); };
    lab(mid(C[1], C[2]), '1 YOJANA', 110, 0); lab(mid(C[0], C[1]), '½ YOJANA', 0, -50);
  }
  topTitle(c, t, TL.PALACE - .1, TL.H0, "RAVANA'S PALACE", 'Sundara 5.9.2', { y: 470, font: '700 80px Cinzel' });
  pin2(c, 'PUSHPAK', V3(0, 40, 0), t, TL.INSIDE - .15, TL.H0, { dy: -150, col: CREAM, sub: 'in the middle · 5.8.1' });
  capBand(c, .45);
} });

// ================= H · "no size at all. Like a mountain. Like a cloud." =================
SHOTS.push({ a: TL.H0, b: TL.MOUNTAIN - .2, xf: .3, draw(c, u, t) {
  const k = R_(t, TL.H0, TL.MOUNTAIN);
  cam({ pos: at3(k, [70, 30, 120], [60, 22, 100]), at: [0, 6, 0], fov: 38 });
  const ex = setW(t, {});
  R3(c, ex, lens(dist([0, 6, 0]), .6));
  topTitle(c, t, TL.NO - .1, TL.MOUNTAIN - .2, 'NO SIZE', 'in all of Valmiki', { y: 500 });
  capBand(c, .45);
} });
SHOTS.push({ a: TL.MOUNTAIN - .2, b: TL.CLOUD - .2, draw(c, u, t) {
  const k = R_(t, TL.MOUNTAIN - .2, TL.CLOUD);
  // low, looking up: it towers like a peak
  cam({ pos: at3(k, [-46, -40, 82], [-38, -42, 70]), at: [0, 14, 0], fov: 46 });
  const ex = setW(t, {});
  R3(c, ex, lens(dist([0, 10, 0]), 1));
  source2(c, t, TL.MOUNTAIN - .2, TL.I0, 'Valmiki · Yuddha 6.121.30 · 6.121.11');
  capBand(c, .45);
} });
SHOTS.push({ a: TL.CLOUD - .2, b: TL.I0 + .2, draw(c, u, t) {
  const k = R_(t, TL.CLOUD - .2, TL.I0 + .2);
  // far off, half hidden in a bank of cloud
  cam({ pos: at3(k, [260, 40, 420], [230, 40, 380]), at: [0, 10, 0], fov: 30 });
  const ex = setW(t, { cloudX: 0, cloudY: -80, clouds: 1.3 });
  R3(c, ex, lens(dist([0, 10, 0]), .3));
  source2(c, t, TL.MOUNTAIN - .2, TL.I0, 'Valmiki · Yuddha 6.121.30 · 6.121.11');
  capBand(c, .45);
} });

// ================= I · the whole army climbs in and sits comfortably; J · it changes its shape =================
// seats: on the deck round the tower and in the ground tier's gallery (local coords)
const SEATS = (() => {
  const R = 28, out = [], r = lcg(17);
  for (let i = 0; out.length < 760 && i < 20000; i++) {
    const a = r() * TAU, rr = 15 + r() * 11.5, x = Math.sin(a) * rr, z = Math.cos(a) * rr;
    if (Math.max(Math.abs(x), Math.abs(z + 1)) < 16) continue;     // the plinth
    if (Math.abs(x) < 4.6 && z > 12) continue;                      // the stairs
    out.push({ p: V3(x, 0, z), yaw: Math.atan2(x, z) + (r() - .5) * .6, d: r() });
  }
  return out;
})();
function crowdAt(t, from, sitAt) {
  CROWD.set(t, (i) => {
    const s = SEATS[i]; if (!s) return null;
    const t0 = from + s.d * 2.6, k = seg(t, t0, t0 + .7); if (k <= 0) return null;
    const out = s.p.clone().multiplyScalar(1.16); out.y = -5;
    const lp = out.lerp(s.p, easeOut(k)); lp.y += Math.sin(k * Math.PI) * 5;
    const w = PK.localToWorld(lp);
    return { pos: w.toArray(), yaw: s.yaw + PK.rotation.y, sit: seg(t, sitAt + s.d * .5, sitAt + s.d * .5 + .4), a: 1 };
  });
}
SHOTS.push({ a: TL.I0, b: TL.J0 + .1, xf: .3, draw(c, u, t) {
  const k = R_(t, TL.I0, TL.J0 + .2);
  cam({ pos: at3(k, [44, 34, 66], [38, 30, 56]), at: [0, 2, 2], fov: 42 });
  const ex = setW(t, { crowd: true });
  crowdAt(t, TL.ARMY - .3, TL.COMF - .2);
  R3(c, ex, lens(dist([0, 2, 2]), 1.2));
  source2(c, t, TL.ARMY, TL.K0, 'Valmiki · Yuddha 6.122.24–27');
  capBand(c, .45);
} });
SHOTS.push({ a: TL.J0, b: TL.K0 + .2, draw(c, u, t) {
  const g = easeIO(seg(t, TL.SHAPE - .25, TL.WILL + .35)), sc = lerp(1, 1.7, g), k = R_(t, TL.J0, TL.K0 + .2);
  cam({ pos: at3(k, [38, 30, 56], [50, 40, 76]), at: [0, 6, 2], fov: 42 });
  const ex = setW(t, { crowd: true, scale: sc, glow: .25 + .5 * bump01(t, TL.SHAPE - .3, TL.WILL + .6) });
  crowdAt(t, -99, -99);
  R3(c, ex, lens(dist([0, 4, 2]), .8, { bloom: .05 + .05 * bump01(t, TL.SHAPE - .3, TL.WILL + .6) }));
  flashK(c, t, TL.SHAPE - .2, '255,230,170', .25, 4);
  source2(c, t, TL.SHAPE, TL.K0, 'kāmarūpa: any form at will · Uttara 7.15.40');
  capBand(c, .45);
} });

// ================= K · speed of thought, steered by the mind; never too hot, never too cold =================
SHOTS.push({ a: TL.K0, b: TL.L0 + .2, xf: .25, draw(c, u, t) {
  const s = t - TL.K0, V = 260, z = -V * s, k = R_(t, TL.K0, TL.L0 + .2);
  const bank = .08 * Math.sin(s * 1.2);
  const pos = [lerp(-130, -105, k), lerp(26, 34, k), z + lerp(40, 10, k)];
  cam({ pos, at: [0, 4, z - 6], fov: 36, roll: -bank * .5 });
  const ex = setW(t, { pk: [0, 0, z], yaw: Math.PI, bank, bob: .3, cloudZ: 0, cloudY: -120, wind: 1.6, rot: ROT + .4 });
  R3(c, ex, lens(dist([0, 6, z]), .6));
  wisps2(c, t, 1);
  streaks2(c, t, 1, '255,236,210');
  const top = toScreen3(wp(PK.at.top)); ripples2(c, top[0], top[1] + 60, t, seg(t, TL.MIND - .3, TL.MIND + .2) * (1 - seg(t, TL.HOT - .4, TL.HOT)));
  temp2(c, bump01(t, TL.HOT - .4, TL.HOT + .9) * .6 - bump01(t, TL.COLD - .4, TL.COLD + .9) * .7);
  source2(c, t, TL.THOUGHT - .3, TL.L0, 'Valmiki · Uttara 7.15.40–42 · Sundara 5.8.4');
  capBand(c, .45);
} });

// ================= L · the "ancient" aircraft manual =================
SHOTS.push({ a: TL.L0, b: TL.M0 + .2, xf: .3, draw(c, u, t) {
  const k = R_(t, TL.L0, TL.M0 + .2);
  cam({ pos: at3(k, [-90, 20, 120], [-100, 24, 132]), at: [0, 8, 0], fov: 38 });
  const ex = setW(t, {});
  R3(c, ex, lens(dist([0, 8, 0]), .6));
  const pg = seg(t, TL.MANUAL - .5, TL.MANUAL + .3) * (1 - seg(t, TL.M0 - .3, TL.M0 + .1));
  fadeK(c, .5 * pg);
  manual2(c, t, pg, { y1918: TL.Y1918 - .05, y1974: TL.Y1974 - .05, none: TL.NONE - .05, out: TL.M0 - .3 });
  flashK(c, t, TL.NONE - .05, '255,255,255', .15, 6);
  source2(c, t, TL.Y1974 - .2, TL.M0, 'Mukunda et al., IISc · Scientific Opinion, 1974', 1590);
  capBand(c, .45);
} });

// ================= M · the ask: into the sunset =================
SHOTS.push({ a: TL.M0, b: TL.CARD, xf: .35, draw(c, u, t) {
  const s = t - TL.M0, z = -40 * s, k = R_(t, TL.M0, TL.CARD);
  cam({ pos: [lerp(30, 18, k), lerp(16, 22, k), z + lerp(95, 140, k)], at: [0, 8, z - 30], fov: 40 });
  const ex = setW(t, { pk: [0, 0, z], yaw: Math.PI, rot: 2.249, bob: .6 });
  R3(c, ex, lens(dist([0, 8, z]), .4, { bloom: .07 }));
  topTitle(c, t, TL.PART2 - .1, TL.CARD, 'PART 2', 'how Ravana got it · and why it refused him', { y: 500 });
  fadeK(c, seg(t, TL.CARD - .35, TL.CARD) * .6);
  capBand(c, .45);
} });

// ================= the card =================
SHOTS.push({ a: TL.CARD, b: TL.END + 1, draw(c, u, t) {
  rkCardCine(c, u, t, { title: 'MEET OUR GODS', line: 'Picture books of our gods, for kids', price: 'The Navadurga Set is out now', note: 'Link in bio' });
} });
