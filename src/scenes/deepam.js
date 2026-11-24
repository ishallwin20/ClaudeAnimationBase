// deepam.js: "The mountain IS the fire" (ad 110), Karthigai Deepam at Arunachala, in the 3D style.
// Skanda Purana, Maheshvara Khanda, Arunachala Mahatmya (Motilal/Tagare): Brahma and Vishnu quarrel; Shiva rises between
// them as a column of fire with neither beginning nor end; Vishnu as a boar goes down, Brahma as a swan flies up; neither
// finds its end (Purvardha 1). They beg him to withdraw his brilliance and become an immobile linga named Arunachala
// (Purvardha 2.31, 2.50; Uttarardha 16.35-36: "let its refulgence be like that of an ordinary mountain"); "once every
// year in the month of Karttika at the close of the day of the constellation Krittika" it shows its brilliance (U 16.37);
// "this Arunadri is a mountain of fire itself, lying concealed" (U 20.21); salvation "by the vision of this place from
// afar or by recollection" (U 16.26). Today: the Maha Deepam lit on the summit at 6 PM on Karthigai Deepam (24 Nov 2026),
// seen ~35 km away, burning ~11 days, fed by tonnes of ghee through a cloth wick over a kilometre long.
// STORYBOARD.md has the plan and the sources; the timeline (from the voice) is deepam_tl.js, the world deepam_sets.js.
LOOK.bloom = .1;
const CAPY = 1360;

VO.caps.forEach((k, i) => say(i ? k.a : -1, k.b, k.text, { at: i ? k.at : k.at.map(() => -1), y: k.y ?? (i === 0 || k.id === 'ask' ? 1130 : CAPY) }));
const capBand = (c, a = .5) => band(c, 1180, 1560, Math.max(a, .55));
const lens = (focus, ap = 1.5, o = {}) => ({ dof: { focus, aperture: ap, max: o.max ?? 6, nearK: .5 },
  bloom: { k: o.bloom ?? .12, thresh: 1.6, knee: .6, radius: 1 },
  grade: { contrast: o.contrast ?? 1.08, sat: o.sat ?? 1.06, temp: o.temp ?? .02, tint: 0, lift: o.lift ?? 0, gamma: 1, gain: o.gain ?? 1 } });
const SU = SUMMIT, TP = TEMPLE, RAJA = V3(TP.x + 120, TP.y, TP.z), FIRETOP = SU.clone().add(V3(0, 7, 0));
const dist = (p) => CAM3.position.distanceTo(p.isVector3 ? p : V3(...p));
// cam(o): near/far, then the camera (call before SET.set: the moon is placed from it)
function cam(o) { CAM3.near = o.near ?? 2; CAM3.far = o.far ?? 220000; return cam3(o); }
const R3 = (c, ex, fx) => render3(c, SET.S, CAM3, { exposure: ex, fx });
// the blue hour at 6 PM: the sun just set in the west-south-west, the moon about to rise
const BLUE = { sky: ['blue', 'blue', 0], sunAt: [.75, .4, .35], sunCol: '#9AACE0', hemi: 1.05, hemiSky: '#7E8CC8', hemiGround: '#3A3028', sun: 1.1, exposure: 1.32 };
const NIGHT = { sky: ['night', 'night', 0], sunCol: '#9AACE0', hemi: .95, hemiSky: '#6E7CB8', hemiGround: '#30281E', sun: 1.1, exposure: 1.35 };
const VOID = { ground: false, sky: ['void', 'void', 0], hemi: .06, sun: 0, temple: false, exposure: 1 };
// the hook composition: the Rajagopuram in front, the hill and its flame behind (also the ending)
const HOOK_POS = (k) => at3(k, [RAJA.x + 470, 22, RAJA.z + 560], [RAJA.x + 360, 28, RAJA.z + 450]);
const HOOK_AT = [300, 330, 300];
// the girivalam road and the 35 km ring (world points for the 2D layer)
const RING35 = []; for (let i = 0; i <= 240; i++) { const a = i / 240 * TAU + 1.2, x = Math.cos(a) * 35000, z = Math.sin(a) * 35000; RING35.push(V3(x, arH(x, z) + 20, z)); }

// ================= A · the hook: the Rajagopuram, the hill, the flame (frame 0 finished) =================
SHOTS.push({ a: 0, b: TL.B0 + .25, draw(c, u, t) {
  const k = seg(t, 0, TL.B0 + .25);
  cam({ pos: HOOK_POS(k), at: HOOK_AT, fov: lerp(34, 31, k) });
  const ex = SET.set(t, { ...BLUE, fireO: { beacon: .012 } });
  R3(c, ex, lens(dist(SU), .6));
  band(c, 940, 1330, .5);
} });

// ================= B · "Lakhs are looking up at it" — among the lamps; then 35 km out =================
SHOTS.push({ a: TL.B0, b: TL.B1 + .2, xf: .2, draw(c, u, t) {
  const k = R_(t, TL.B0, TL.B1 + .2);
  const p = [TP.x + 470 - 60 * k, 0, TP.z + 280 - 30 * k]; p[1] = arH(p[0], p[2]) + 1.7 + 2 * k;
  cam({ pos: p, at: at3(k, [400, 260, 300], FIRETOP.toArray()), fov: lerp(46, 40, k), near: .5 });
  const ex = SET.set(t, { ...BLUE, crowd: 1.1, fireO: { beacon: .01, haze: .3 } });
  R3(c, ex, lens(dist(SU), 2.2, { max: 7 }));
  capBand(c, .45);
} });
SHOTS.push({ a: TL.B1, b: TL.C0 + .2, xf: .15, draw(c, u, t) {
  // a fast pull-back: from the hill to 60 km up; the ring draws on as "35 KM" lands
  const k = easeOut(seg(t, TL.B1, TL.C0 + .3)), d = 1800 * Math.pow(75, k);
  const dir = V3(.45, lerp(.35, 1.6, k), .62).normalize();
  cam({ pos: [dir.x * d, dir.y * d, dir.z * d], at: [0, 200 * (1 - k), 0], fov: lerp(42, 58, k), near: 10, far: 600000 });
  const ex = SET.set(t, { ...BLUE, sky: ['blue', 'night', k], fog: 1 / lerp(30000, 200000, k), fireO: { beacon: .016 + .01 * k }, crowd: 1, vill: 1.2 });
  R3(c, ex, lens(d, 0));
  ring2(c, RING35, seg(t, TL.KM35 - .5, TL.KM35 + .5), 1);
  const [rx, ry, rz] = toScreen3(RING35[60]);
  if (rz < 1) text(c, '35 KM', clamp(rx, 200, 880), ry - 50, '700 56px Cinzel', GOLD, { pop: t - TL.KM35, alpha: seg(t, TL.KM35 - .1, TL.KM35 + .2), spacing: 4, glow: ['rgba(6,5,10,.95)', 18] });
  capBand(c, .45);
} });

// ================= C · "the fire isn't ON the mountain… the mountain IS the fire" =================
SHOTS.push({ a: TL.C0, b: TL.D0 + .3, xf: .2, draw(c, u, t) {
  const dive = easeIO(seg(t, TL.C0, TL.ON + .6)), hit = TL.IS - .1;
  const crack = seg(t, hit - .25, hit + .5), [sx, sy, sr] = shakeAt(t, hit, 6);
  const p1 = [36000, 118000, 50000], p2 = [3300, 620, 3000], p3 = [2300, 520, 2100];
  const p = dive < 1 ? at3(dive, p1, p2) : at3(R_(t, TL.ON + .6, TL.D0 + .3), p2, p3);
  cam({ pos: [p[0] + sx, p[1] + sy, p[2]], at: [0, lerp(0, 360, dive), 0], fov: lerp(42, 36, dive), roll: sr, near: 5, far: 400000 });
  const vk = seg(t, hit, TL.D0 + .3);
  const ex = SET.set(t, { ...BLUE, sky: dive < 1 ? ['night', 'blue', dive] : ['blue', 'void', vk * .6], fog: 1 / lerp(200000, 30000, dive), crack, town: 1 - .6 * vk, crowd: 1 - .5 * vk, vill: 1 - .6 * vk, fireO: { beacon: .014, flare: crack * .6 } });
  R3(c, ex * (1 - .25 * vk), lens(dist([0, 360, 0]), dive < 1 ? 0 : 1.2, { bloom: .12 + .1 * crack }));
  flashK(c, t, hit, '255,160,80', .45, 4);
  source2(c, t, TL.PURANAS - .1, TL.D0, 'Skanda Purana · Arunachala Mahatmya');
  capBand(c, .5);
} });

// ================= D · the void: Brahma's gold light, Vishnu's blue one =================
const BR0 = [-760, 320, 0], VI0 = [760, 320, 0];
SHOTS.push({ a: TL.D0, b: TL.E0 + .25, xf: .35, draw(c, u, t) {
  const k = R_(t, TL.D0, TL.E0 + .25), surge = bump01(t, TL.FOUGHT - .1, TL.FOUGHT + 1.2) + bump01(t, TL.WHO - .1, TL.WHO + 1);
  cam({ pos: [lerp(-500, 300, k), lerp(150, 420, k), lerp(6200, 4400, k)], at: [0, 300, 0], fov: 46 });
  const ex = SET.set(t, { ...VOID, brahma: seg(t, TL.D0, TL.BRAHMA), vishnu: seg(t, TL.D0 + .2, TL.VISHNU), brahmaAt: BR0, vishnuAt: VI0, brahmaO: { surge }, vishnuO: { surge } });
  R3(c, ex, lens(4600, 0, { bloom: .2 }));
  const a = toScreen3(BR0), b = toScreen3(VI0);
  bolt2(c, a, b, t, .9 * surge, '255,226,170');
  pin2(c, 'BRAHMA', V3(...BR0), t, TL.BRAHMA - .1, TL.E0, { dy: 190, col: GOLD });
  pin2(c, 'VISHNU', V3(...VI0), t, TL.VISHNU - .1, TL.E0, { dy: 190, col: BLUEL });
  capBand(c, .45);
} });

// ================= E · the pillar of fire: no beginning, no end =================
const ERUPT = TL.E0 + .45;
SHOTS.push({ a: TL.E0, b: TL.F0 + .2, xf: .1, draw(c, u, t) {
  const g = easeOut(seg(t, ERUPT, ERUPT + .9)), [sx, sy, sr] = shakeAt(t, ERUPT, 40);
  // the camera backs off as it bursts, then tilts down (no beginning) and up (no end)
  const back = easeOut(seg(t, ERUPT, ERUPT + 1.6)), pitch = kf(t, [[TL.SPLIT - .3, 0], [TL.SPLIT + .6, .35], [TL.NOB - .1, .35], [TL.NOB + .55, -1.1], [TL.NOE - .15, -1.1], [TL.NOE + .7, 1.25]], easeIO);
  const pos = [lerp(300, 0, back) + sx, 400 + sy, lerp(4400, 5600, back)];
  cam({ pos, at: [0, 400 + Math.tan(pitch) * 5000, 0], fov: lerp(46, 52, back), roll: sr });
  const ex = SET.set(t, { ...VOID, pillar: { r: 340 * g + 4, k: .3 + .7 * g + .8 * Math.exp(-Math.max(0, t - ERUPT) * 3) * (t > ERUPT ? 1 : 0), cy: pos[1] + Math.tan(pitch) * 3000 },
    brahma: 1 - .4 * g, vishnu: 1 - .4 * g, brahmaAt: BR0, vishnuAt: VI0 });
  R3(c, ex, lens(5600, 0, { bloom: .22 }));
  flashK(c, t, ERUPT, '255,220,170', .9, 3);
  capBand(c, .45);
} });

// ================= F · the boar goes down, the swan flies up; neither finds the end =================
const DIVE = 1400;   // m a second
SHOTS.push({ a: TL.F0, b: TL.F1 + .2, xf: .2, draw(c, u, t) {
  const s = t - TL.F0, by = 300 - DIVE * s * s * .5 - 200 * s, bp = [900, by, 1000];
  const morph = seg(t, TL.F0, TL.BOAR);
  cam({ pos: [313, by + 500, 2739], at: [bp[0] * .85, by - 60, bp[2] * .85], fov: 46 });
  const ex = SET.set(t, { ...VOID, pillar: { r: 340, k: .8, cy: by, embers: .6, light: 2e5 }, boar: [bp, morph, { light: 1e5, rot: -.6 }], vishnu: 1 - morph, vishnuAt: bp, brahma: 0 });
  R3(c, ex, lens(dist(bp), 0, { bloom: .14 }));
  streaks2(c, t, 1, '150,190,255');
  flashK(c, t, TL.BOAR - .2, '140,190,255', .35, 5);
  capBand(c, .45);
} });
SHOTS.push({ a: TL.F1, b: TL.F2 + .2, xf: .2, draw(c, u, t) {
  const s = t - TL.F1, sy = 400 + DIVE * s * s * .5 + 200 * s, sp = [-900, sy, 1000];
  const morph = seg(t, TL.F1, TL.SWAN);
  cam({ pos: [-313, sy - 500, 2739], at: [sp[0] * .7, sy + 250, sp[2] * .7], fov: 46 });
  const ex = SET.set(t, { ...VOID, pillar: { r: 340, k: .8, cy: sy, embers: 0, light: 2e5 }, clouds: true, swan: [sp, morph, { light: 4e5 }], brahma: 1 - morph, brahmaAt: sp, vishnu: 0 });
  R3(c, ex, lens(dist(sp), 0, { bloom: .14 }));
  streaks2(c, t, -1, '255,226,180');
  flashK(c, t, TL.SWAN - .2, '255,230,170', .35, 5);
  capBand(c, .45);
} });
SHOTS.push({ a: TL.F2, b: TL.G0 + .2, xf: .3, draw(c, u, t) {
  // ages: very far out, the pillar a thread from top to bottom; a blue spark far below, a gold one far above, fading
  const k = R_(t, TL.F2, TL.G0 + .2), tired = seg(t, TL.NEITHER, TL.G0);
  cam({ pos: [0, 0, lerp(60000, 52000, k)], at: [0, 0, 0], fov: 50, near: 20, far: 400000 });
  const ex = SET.set(t, { ...VOID, pillar: { r: 340, k: 1.2, cy: 0, embers: 0 }, boar: [[700, -21000, 0], 1 - .6 * tired, { light: 0 }], swan: [[-700, 21000, 0], 1 - .6 * tired, { light: 0 }] });
  R3(c, ex, lens(50000, 0, { bloom: .25 }));
  // their trails as faint lines along the pillar
  const b = toScreen3([700, -21000, 0]), s2 = toScreen3([-700, 21000, 0]);
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const [p, col] of [[b, '120,180,255'], [s2, '255,220,150']]) { const g = c.createLinearGradient(540, 960, p[0], p[1]); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${.6 * (1 - tired * .5)})`); c.strokeStyle = g; c.lineWidth = 4; c.beginPath(); c.moveTo(p[0], 960); c.lineTo(p[0], p[1]); c.stroke(); }
  for (const [p, col] of [[b, '#7AB8FF'], [s2, '#FFD890']]) { const g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], 40); g.addColorStop(0, rgba(col, .95 * (1 - .6 * tired))); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(p[0] - 40, p[1] - 40, 80, 80); }
  c.restore();
  capBand(c, .45);
} });

// ================= G · too bright to bear; "cool down" =================
SHOTS.push({ a: TL.G0, b: TL.H0 + .2, xf: .25, draw(c, u, t) {
  const k = R_(t, TL.G0, TL.H0 + .2), white = seg(t, TL.G0, TL.BRIGHT + .5) * (1 - .8 * easeOut(seg(t, TL.COOL, TL.H0 + .2)));
  cam({ pos: [lerp(0, -300, k), lerp(-300, -100, k), lerp(7400, 8200, k)], at: [0, 900, 0], fov: 50 });
  const ex = SET.set(t, { ...VOID, pillar: { r: 340, k: 1 + .5 * white, white: white * .45, cy: 400, embers: .5 }, brahma: .6, vishnu: .6, brahmaAt: [-520, -500, 2600], vishnuAt: [520, -500, 2600], brahmaO: { surge: -.5 }, vishnuO: { surge: -.5 } });
  R3(c, ex * (1 + .3 * white), lens(8000, 0, { bloom: .22 + .2 * white }));
  edge2(c, .4);
  capBand(c, .5);
} });

// ================= H · the fire sinks into the earth and becomes Arunachala, the red mountain =================
SHOTS.push({ a: TL.H0, b: TL.I0 + .3, xf: .3, draw(c, u, t) {
  const k = R_(t, TL.H0, TL.I0 + .3), sink = easeIO(seg(t, TL.H0, TL.ARUNACHALA + .2)), cool = easeIO(seg(t, TL.ARUNACHALA, TL.I0));
  const rise = easeOut(seg(t, TL.H0 + .2, TL.ARUNACHALA + .3)), dawn = seg(t, TL.ARUNACHALA - .3, TL.RED + .4);
  const a = lerp(.75, .95, k), r = lerp(7600, 6400, k);
  cam({ pos: [r * Math.sin(a), lerp(1400, 900, k), r * Math.cos(a)], at: [0, lerp(500, 280, k), 0], fov: 38, far: 300000 });
  const top = lerp(60000, 300, sink);
  const ex = SET.set(t, { sky: ['void', 'dawn', dawn], sunAt: [1, .05, -.3], sun: 2.4 * dawn, sunCol: '#FF8A5A', hemi: .25 + .4 * dawn, hemiSky: '#C08AA0', fog: 1 / 40000,
    heat: (1 - cool) * rise, rise, fire: 0, temple: dawn > .5, town: .04 * dawn, crowd: 0, vill: .05 * dawn, templeO: { flood: 0, lights: 0 },
    pillar: sink < 1 ? { r: lerp(340, 260, sink), k: 1 - .6 * sink, cy: 300, y: top - 100000, embers: .4, light: 3e4 } : null, exposure: lerp(1, 1.05, dawn) });
  R3(c, ex, lens(dist([0, 300, 0]), 0, { bloom: .12 + .12 * (1 - cool) }));
  topTitle(c, t, TL.ARUNACHALA - .15, TL.I0 + .1, 'அருணாசலம்', 'ARUNACHALA · the red mountain', { font: `800 100px ${TAMIL}`, y: 470, dy: 100, sfont: '700 44px Cinzel', scol: GOLD, glowCol: 'rgba(10,6,4,.9)' });
  capBand(c, .45);
} });

// ================= I · the promise: night, the full moon and Krittika over the summit =================
const MOON_AZ = 1.24, MOON_ALT = .36;
SHOTS.push({ a: TL.I0, b: TL.J0 + .3, xf: .4, draw(c, u, t) {
  const k = R_(t, TL.I0, TL.J0 + .3), show = seg(t, TL.SHOW - .3, TL.SHOW + 1);
  const p = [lerp(-2000, -1800, k), lerp(240, 300, k), lerp(700, 600, k)];
  const md = V3(Math.sin(MOON_AZ) * Math.cos(MOON_ALT), Math.sin(MOON_ALT), -Math.cos(MOON_AZ) * Math.cos(MOON_ALT));
  const md2 = V3(md.x, md.y - .075, md.z).normalize(), aim = V3(...p).addScaledVector(md2, 3000);
  cam({ pos: p, at: aim.toArray(), fov: 48 });
  const ex = SET.set(t, { ...NIGHT, sunAt: [md.x, md.y, md.z], sun: 1.1, sunCol: '#A8B8E8', hemi: .75, fire: 0, crack: .35 * show, templeO: { flood: .4, lights: .3 }, town: .5, crowd: .2, vill: .6,
    moon: [MOON_AZ, MOON_ALT, { size: .05, spread: .016, starK: 1.2 }] });
  R3(c, ex, lens(dist(SU), 0, { bloom: .14 }));
  const kr = SET.moon.place(CAM3, MOON_AZ, MOON_ALT, { size: .05, spread: .016, starK: 1.2 }).krittika;
  topTitle(c, t, TL.KARTHIGAI - .5, TL.J0, 'கார்த்திகை', 'KARTHIGAI · the Tamil month', { font: `800 90px ${TAMIL}`, y: 1010, dy: 96, sfont: '700 42px Cinzel', scol: GOLD, glowCol: 'rgba(10,6,4,.9)', bandA: .35 });
  pin2(c, 'KRITTIKA', kr, t, TL.KRITTIKA - .1, TL.J0, { dy: 6, dx: -250, col: BLUEL, sub: 'the Pleiades' });
  source2(c, t, TL.SAID - .1, TL.J0, 'Arunachala Mahatmya · Uttarardha 16.37');
  capBand(c, .45);
} });

// ================= J · 6 PM: the temple raises its lamp; the summit answers =================
const IGNITE = TL.ANSWERS - .15;
SHOTS.push({ a: TL.J0, b: TL.K0 + .25, xf: .35, draw(c, u, t) {
  const crane = easeIO(seg(t, TL.SUMMIT - .7, IGNITE + .2)), lamp = seg(t, TL.RAISES - .3, TL.RAISES + .4);
  const [sx, sy, sr] = shakeAt(t, IGNITE, 3);
  // from the temple courtyard, past the lamp, up to the summit
  const p0 = [TP.x + 190, 18, TP.z + 90], p1 = [TP.x + 260, 60, TP.z + 150];
  const p = at3(crane, at3(seg(t, TL.J0, TL.SUMMIT), p0, [TP.x + 175, 22, TP.z + 80]), p1);
  const look = at3(crane, at3(R_(t, TL.J0, TL.RAISES), [TP.x + 20, 30, TP.z + 10], SET.T3.lampAt.toArray()), FIRETOP.toArray());
  cam({ pos: [p[0] + sx, p[1] + sy, p[2]], at: look, fov: lerp(48, 30, crane), roll: sr, near: .5 });
  const on = t < IGNITE ? 0 : easeOut(seg(t, IGNITE, IGNITE + .5));
  const ex = SET.set(t, { ...BLUE, fire: on, fireO: { flare: Math.exp(-Math.max(0, t - IGNITE) * 2) * (t > IGNITE ? 1 : 0), beacon: .012 }, templeO: { lamp, flood: 1, lights: 1 }, crowd: .8 + .4 * on });
  R3(c, ex, lens(crane > .5 ? dist(SU) : dist(SET.T3.lampAt), crane > .5 ? 1 : 2.4, { bloom: .14 + .1 * on }));
  flashK(c, t, IGNITE, '255,190,110', .35, 4);
  topTitle(c, t, TL.PM6 - .3, TL.TEMPLE - .1, '6:00 PM', 'Karthigai Deepam · 24 November', { y: 500, font: '700 104px Cinzel' });
  capBand(c, .45);
} });

// ================= K · the summit: tonnes of ghee, a kilometre of cloth, eleven days =================
SHOTS.push({ a: TL.K0, b: TL.L0 + .25, xf: .25, draw(c, u, t) {
  const k = R_(t, TL.K0, TL.L0 + .25), a = lerp(.5, 1.6, k), r = lerp(34, 46, k);
  cam({ pos: [SU.x + r * Math.sin(a), SU.y + lerp(6, 14, k), SU.z + r * Math.cos(a)], at: [SU.x, SU.y + 5.5, SU.z], fov: 40, near: .3, far: 160000 });
  const ex = SET.set(t, { ...BLUE, hemi: .5, sun: .4, exposure: 1.15, sky: ['blue', 'night', k * .6], fireO: { power: 380, halo: .12, haze: 0, beacon: 0, beaconA: 0, flameA: .5 }, exposure: 1.05 });
  R3(c, ex, lens(r, 2.5, { bloom: .14 }));
  const tag = (txt, sub, at, out) => topTitle(c, t, at, out, txt, sub, { y: 500, font: '700 92px Cinzel' });
  tag('TONNES', 'of ghee', TL.TONNES - .1, TL.KILOMETRE - .3);
  tag('1 KM+', 'of cloth for the wick', TL.KILOMETRE - .1, TL.DAYS11 - .3);
  tag('11 DAYS', 'and nights', TL.DAYS11 - .1, TL.L0);
  capBand(c, .45);
} });

// ================= L · "Annamalaiyarukku Arohara!" — the pull-back over the hill and the crowd =================
SHOTS.push({ a: TL.L0, b: TL.M0 + .3, xf: .25, draw(c, u, t) {
  const k = easeIO(seg(t, TL.L0, TL.M0 + .3)), roar = bump01(t, TL.ANNA - .2, TL.AROHARA + 1.4);
  const a = lerp(.9, .55, k), r = lerp(500, 7800, k);
  cam({ pos: [r * Math.sin(a), lerp(700, 2600, k), r * Math.cos(a)], at: at3(k, FIRETOP.toArray(), [600, 0, 700]), fov: 44, near: 1 });
  const ex = SET.set(t, { ...BLUE, sky: ['blue', 'night', .35], crowd: 1 + .8 * roar, town: 1 + .3 * roar, fireO: { flare: .3 * roar, beacon: .012 } });
  R3(c, ex, lens(dist(SU), 0, { bloom: .14 + .06 * roar }));
  topTitle(c, t, TL.ANNA - .2, TL.M0 + .1, 'அண்ணாமலையாருக்கு', 'அரோகரா!', { font: `800 72px ${TAMIL}`, sfont: `800 90px ${TAMIL}`, scol: GOLD, y: 470, dy: 120, bandA: .4 });
  capBand(c, .45);
} });

// ================= M · "just seeing this mountain… even remembering it" =================
SHOTS.push({ a: TL.M0, b: TL.N0 + .3, xf: .5, draw(c, u, t) {
  const k = R_(t, TL.M0, TL.N0 + .3), a = lerp(2.6, 2.2, k), r = lerp(5200, 4600, k);
  cam({ pos: [HILLC.x + r * Math.sin(a), lerp(380, 620, k), HILLC.z + r * Math.cos(a)], at: [0, 360, 0], fov: 36 });
  const ex = SET.set(t, { ...NIGHT, sunAt: [.55, .5, .65], fireO: { beacon: .012 }, moon: [MOON_AZ, MOON_ALT, { size: .05, stars: .8 }] });
  R3(c, ex, lens(dist(SU), 0));
  source2(c, t, TL.M0, TL.N0, 'Arunachala Mahatmya · Uttarardha 16.26');
  capBand(c, .45);
} });

// ================= N · "You just saw it…" — back to the gopuram, the hill and the flame =================
SHOTS.push({ a: TL.N0, b: TL.CARD, xf: .45, draw(c, u, t) {
  const k = R_(t, TL.N0, TL.CARD);
  cam({ pos: at3(k, HOOK_POS(1), [RAJA.x + 700, 50, RAJA.z + 800]), at: HOOK_AT, fov: lerp(31, 34, k) });
  const ex = SET.set(t, { ...BLUE, sky: ['blue', 'night', .3], fireO: { beacon: .012 } });
  R3(c, ex, lens(dist(SU), 1.2));
  topTitle(c, t, TL.TYPE - .1, TL.CARD, 'அருணாசல சிவ', 'ARUNACHALA SHIVA', { font: `800 84px ${TAMIL}`, sfont: '700 50px Cinzel', scol: GOLD, y: 480, dy: 100, bandA: .4 });
  fadeK(c, seg(t, TL.CARD - .35, TL.CARD) * .6);
  band(c, 960, 1310, .5);
} });

// ================= the card =================
SHOTS.push({ a: TL.CARD, b: TL.END + 1, draw(c, u, t) {
  rkCardCine(c, u, t, { title: 'MEET OUR GODS', line: 'Picture books of our gods, for kids', price: 'The Navadurga Set is out now', note: 'Link in bio' });
} });
