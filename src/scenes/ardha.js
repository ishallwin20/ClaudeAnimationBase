// ardha.js: "Half of him is Parvati" (ad 112), Ardhanarishvara at Arunachala: PART 2 of the Deepam reel (ad 110), in the
// 3D style (the real-DEM Arunachala of deepam_sets.js, Kailash from cine3d_kailash.js) with the Cinematic cast on top.
// Skanda Purana, Maheshvara Khanda, Arunachala Mahatmya (Motilal/Tagare, wisdomlib's numbering):
//   Gauri steals up behind Shiva and playfully closes his three eyes, the moon, the sun and the fire; the universe goes
//   dark; "with half a moment of the Lord crores of (human) years passed by" (Purvardha 3.23b-28a, 3.43); "O Gauri, leave
//   off my eyes" (3.41); "I am not able to stay anywhere even for a single moment after leaving you" (3.54); he sends her
//   to Kanchi for penance (3.59-63). On the Kampa she makes a linga of sand; Shiva sends a flood to test her; she embraces
//   the linga and does not let go (4.13, 4.21-31); "go to Sage Gautama… perform penance there" at Arunachala (4.44-45).
//   There she vows "let there be my inseparable unity with the Lord for ever" in bark garments (9.118-120); she stands on
//   the tip of her big toe among five fires (Uttarardha 18.71-73). In Karttika on Krittika the hill blazes like "crores of
//   rising suns" and a golden Purusha stands up from it (P 12.19-31); she asks that this light be seen every year on
//   Krittika (12.44-48). "Our unity is like that of the moonlight and the moon" (U 21.9-12a); he makes her merge into his
//   own body: "in one half it was as white as camphor and in the other half… as red as red lead" (U 21.19-24); she
//   "secured the left side of the body" of Shiva at Arunachala (U 4.47b-51a). Today: the Ardhanareeswarar utsava murti
//   comes out once a year, for a few minutes at dusk on Karthigai Deepam, just before the Maha Deepam is lit.
// STORYBOARD.md has the plan; the timeline (from the voice) is ardha_tl.js, the 2D props ardha_props.js.
LOOK.bloom = .1;
const CAPY = 1360;
VO.caps.forEach((k, i) => say(i ? k.a : -1, k.b, k.text, { at: i ? k.at : k.at.map(() => -1), y: k.id === 'send' ? 1130 : CAPY }));
const capBand = (c, a = .5) => band(c, 1180, 1560, Math.max(a, .55));
const lens = (focus, ap = 1.5, o = {}) => ({ dof: { focus, aperture: ap, max: o.max ?? 6, nearK: .5 },
  bloom: { k: o.bloom ?? .12, thresh: 1.6, knee: .6, radius: 1 },
  grade: { contrast: o.contrast ?? 1.08, sat: o.sat ?? 1.06, temp: o.temp ?? .02, tint: 0, lift: o.lift ?? 0, gamma: 1, gain: o.gain ?? 1 } });
const SU = SUMMIT, TP = TEMPLE, RAJA = V3(TP.x + 120, TP.y, TP.z), FIRETOP = SU.clone().add(V3(0, 7, 0));
const dist = (p) => CAM3.position.distanceTo(p.isVector3 ? p : V3(...p));
function cam(o) { CAM3.near = o.near ?? 2; CAM3.far = o.far ?? 220000; return cam3(o); }
const R3 = (c, ex, fx) => render3(c, SET.S, CAM3, { exposure: ex, fx });
const BLUE = { sky: ['blue', 'blue', 0], sunAt: [.75, .4, .35], sunCol: '#9AACE0', hemi: 1.05, hemiSky: '#7E8CC8', hemiGround: '#3A3028', sun: 1.1, exposure: 1.32 };
const NIGHT = { sky: ['night', 'night', 0], sunCol: '#9AACE0', hemi: .95, hemiSky: '#6E7CB8', hemiGround: '#30281E', sun: 1.1, exposure: 1.35 };
const DAY = { sky: ['gold', 'gold', 0], sunAt: [-.6, .45, .55], sun: 2.6, sunCol: '#FFD8A8', hemi: 1.1, hemiSky: '#A8B8E0', hemiGround: '#5A4030', fire: 0, town: 0, crowd: 0, vill: 0, templeO: { flood: 0, lights: 0 }, fog: 1 / 60000, exposure: 1.1 };
// aim the camera so that target sits dy px above the frame's centre (fov vertical, degrees)
function aimAbove(pos, target, dy, fov) {
  const P = V3(...pos), d = target.clone().sub(P), hz = Math.hypot(d.x, d.z), e = Math.atan2(d.y, hz) - Math.atan(dy / 960 * Math.tan(fov * Math.PI / 360));
  return [P.x + d.x / hz * Math.cos(e) * 1000, P.y + Math.sin(e) * 1000, P.z + d.z / hz * Math.cos(e) * 1000];
}
// the street spot from Part 1, looking up at the hill and its flame
const STREETP = (k) => { const p = [TP.x + 470 - 40 * k, 0, TP.z + 280 - 20 * k]; p[1] = arH(p[0], p[2]) + 1.6 + .6 * k; return p; };
const ARDHA_LIT = (k = 0) => ({ shiva: { ...LT.deepam, tint: ['#FFFFFF', .05 + .1 * k] }, devi: { ...LT.deepam, tint: ['#B01820', .05 + .12 * k] } });
// a 2D Kailash-gold sky behind the close-ups
const warmSky = (c, a = '#2A1408', b = '#6A3416') => sky(c, [[0, a], [1920, b]]);

// Kailash, the Cinematic way (the iconic pyramid of cine_sets.js), in a golden or an alpen-glow sky; cm = plane() camera
const KAI2 = {
  golden: { sky: [[0, '#26366A'], [650, '#B07A86'], [1150, '#F2B47E'], [1920, '#5A3A34']], sun: [860, 1060, '#FFC27A'], L: 1, rock: '#3A2632', snow: '#FFE0C2', snowSh: '#C08A96', far: '#5A3A4A', cl: ['#C88A8A', '#F0B89A', '#FFE2C0'] },
  alpen: { sky: [[0, '#141C46'], [700, '#5A3A6E'], [1150, '#E08A78'], [1920, '#2A2230']], sun: [180, 1180, '#FF9A70'], L: -1, rock: '#2A1A2C', snow: '#F6B8A8', snowSh: '#9A6A88', far: '#3A2A44', cl: ['#7A5A7A', '#C88A92', '#F2B6A8'] },
};
function kai2(c, t, cm, mood) {
  const M = KAI2[mood];
  plane(c, cm, 0, (c) => { sky(c, M.sky); glow(c, M.sun[0], M.sun[1], 700, M.sun[2], .55); });
  plane(c, cm, .15, (c) => clouds(c, [[-80, 360, 760, 11, 12], [560, 520, 640, 12, 16, true], [80, 880, 900, 13, 10]], t, M.cl, .55));
  plane(c, cm, .3, (c) => { kailash(c, 540, 560, 500, { rock: M.rock, snow: M.snow, snowSh: M.snowSh, light: M.L }); haze(c, 1180, 260, M.sky[2][1], .45); });
  plane(c, cm, .45, (c) => fillPath(c, 'M -60 1300 C 140 1200 300 1240 420 1190 C 560 1150 700 1230 860 1180 C 980 1150 1080 1200 1160 1220 L 1160 1960 L -60 1960 Z', M.far));
}

// ================= A · the hook: Ardhanarishvara before the hill and its flame (frame 0 finished) =================
SHOTS.push({ a: 0, b: TL.A1 + .25, draw(c, u, t) {
  const k = seg(t, 0, TL.A1 + .25), p = STREETP(k);
  cam({ pos: p, at: aimAbove(p, FIRETOP, 700, 42), fov: 42, near: .5 });
  const ex = SET.set(t, { ...BLUE, crowd: 1.1, fireO: { beacon: .012, haze: .4 } });
  R3(c, ex, lens(dist(SU), 1.4, { max: 7 }));
  glow(c, 540, 260, 520, '#FF9A50', .18);
  bokeh2(c, t, { n: 26, y0: 1500, y1: 1920, r: 46, a: .3, seed: 3 });
  const s = lerp(1.8, 1.9, easeOut(k));
  c.save(); c.translate(540, 2130); c.scale(s, s); ardhanari(c, { t, fx: ARDHA_LIT(.4) }); c.restore();
  capBand(c, .5);
} });

// "…comes out of his temple": the east Rajagopuram lit up, the god at its gate stepping out
SHOTS.push({ a: TL.A1, b: TL.A2 + .2, xf: .2, draw(c, u, t) {
  const k = R_(t, TL.A1, TL.A2 + .2), base = arH(RAJA.x + 40, RAJA.z);
  const pos = [RAJA.x + lerp(118, 96, k), base + lerp(3, 4, k), RAJA.z + lerp(26, 18, k)];
  cam({ pos, at: [RAJA.x, base + lerp(24, 19, k), RAJA.z], fov: 46, near: .5 });
  const ex = SET.set(t, { ...BLUE, crowd: 1.3, templeO: { flood: 1, lights: 1 }, fireO: { beacon: .012 } });
  R3(c, ex, lens(dist(RAJA), .6));
  const g = toScreen3([RAJA.x + 8, base + 5, RAJA.z]); glow(c, g[0], g[1], 420, '#FFC070', .55); glow(c, g[0], g[1] - 40, 160, '#FFF0D0', .5);
  fig3(c, [RAJA.x + 14 + 34 * easeOut(k), base, RAJA.z], 19, (f) => ardhanari(f, { t }), { tint: ['#FFD8A0', .22], edge: { col: '#FFE8C0', w: 2, a: .8 }, rim: { col: '#FFF4D8', dx: 0, dy: -4, a: .9 } });
  bokeh2(c, t, { n: 30, y0: 1450, y1: 1920, r: 40, a: .35, seed: 8 });
  capBand(c, .5);
} });

// "And HALF of him… is PARVATI": the split face
SHOTS.push({ a: TL.A2, b: TL.B0 + .25, xf: .15, draw(c, u, t) {
  const k = R_(t, TL.A2, TL.B0 + .25), seam = bump01(t, TL.HALF0 - .2, TL.HALF0 + 1.4), par = seg(t, TL.PARVATI0 - .2, TL.PARVATI0 + .4);
  warmSky(c, '#140A10', '#3A1A14'); bokeh2(c, t, { n: 22, r: 70, a: .18, seed: 11 });
  const s = lerp(6.2, 6.7, k);
  c.save(); c.translate(540, 830); c.scale(s, s); c.translate(0, 815);
  ardhanariHead(c, { t, eyes: .5, fx: { shiva: { ...LT.face, tint: ['#FFFFFF', .06 + .06 * seam] }, devi: { ...LT.face, tint: ['#D02028', .04 + .1 * par] } } });
  c.restore();
  // a thread of light down the seam on HALF
  c.save(); c.globalCompositeOperation = 'lighter'; const gg = c.createLinearGradient(520, 0, 560, 0); gg.addColorStop(0, 'rgba(255,230,190,0)'); gg.addColorStop(.5, `rgba(255,236,200,${.7 * seam})`); gg.addColorStop(1, 'rgba(255,230,190,0)'); c.fillStyle = gg; c.fillRect(520, 0, 40, H); c.restore();
  capBand(c, .5);
} });

// ================= B · "It all began with a game": Kailash =================
SHOTS.push({ a: TL.B0, b: TL.C0 + .3, xf: .3, draw(c, u, t) {
  const k = R_(t, TL.B0 - .3, TL.C0 + .3);
  kai2(c, t, { z: lerp(1, 1.18, k), fx: 540, fy: 820 }, 'golden');
  rock2(c, 1640, '#1E1218', '#FFC890', .45, 7);
  capBand(c, .45);
} });

// ================= C · she creeps up behind him =================
SHOTS.push({ a: TL.C0, b: TL.C1 + .2, xf: .3, draw(c, u, t) {
  const k = R_(t, TL.C0, TL.C1 + .2), w = seg(t, TL.C0, TL.C1 + .2);
  kai2(c, t, { z: lerp(1.2, 1.26, k), fx: 540, fy: 820 }, 'golden');
  rock2(c, 1560, '#1A1012', '#FFC890', .5, 7);
  // Shiva seated from behind, still; Parvati tiptoes in from the right
  figure(c, (f) => { f.translate(420, 1600); f.scale(1.05, 1.05); shivaSeated(f, { t, col: '#140C12' }); }, { ...LIGHTS.dawnBack, tint: ['#140C12', .2] });
  const sx = lerp(960, 610, easeOut(w)), sy = lerp(1980, 1760, easeOut(w)), sc = lerp(1.15, .9, easeOut(w)), bob = Math.abs(Math.sin(t * 5.5)) * 10 * (1 - w);
  figure(c, (f) => { f.translate(sx, sy - bob); f.scale(sc, sc); sati(f, { t, wind: .5, trishul: false }); }, LIGHTS.dawnBack);
  capBand(c, .45);
} });

// "and playfully covered his EYES": his face; her hands
SHOTS.push({ a: TL.C1, b: TL.D0 + .2, xf: .2, draw(c, u, t) {
  const k = R_(t, TL.C1, TL.D0 + .2), hk = easeOut(seg(t, TL.COVERED - .35, TL.EYES + .05));
  warmSky(c); glow(c, 220, 300, 700, '#FFB060', .4); bokeh2(c, t, { n: 18, r: 80, a: .16, seed: 21 });
  const s = lerp(7, 7.5, k);
  c.save(); c.translate(540, 900); c.scale(s, s); c.translate(0, 815);
  figure(c, (f) => { shivaHead(f, { t, eyes: .85, third: 0 }); gauriHands(f, { k: hk }); }, LT.gold);
  c.restore();
  capBand(c, .5);
} });

// ================= D · his eyes are the sun, the moon and fire: his face across the sky over the world =================
const SKYF = { x: 540, y: 690, s: 7.6 };
// his face across the sky: drawn faint (screen), fading out below the nose so no neck hangs over the land
function skyFace(c, t, a, hk, lift) {
  if (a <= 0) return; const s = scratch('skyface');
  s.translate(SKYF.x, SKYF.y); s.scale(SKYF.s, SKYF.s); s.translate(0, 820);
  shivaHead(s, { t, eyes: .9, third: .8 }); gauriHands(s, { k: hk, lift });
  s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'destination-in';
  const g = s.createLinearGradient(0, SKYF.y + 60, 0, SKYF.y + 420); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); s.fillStyle = g; s.fillRect(0, 0, W, H);
  const g2 = s.createRadialGradient(SKYF.x, SKYF.y - 120, 300, SKYF.x, SKYF.y - 120, 620); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); s.fillStyle = g2; s.fillRect(0, 0, W, H);
  blit(c, s.canvas, a, 'screen');
}
const eyeAt = (i) => i === 0 ? [SKYF.x - 19 * SKYF.s, SKYF.y] : i === 1 ? [SKYF.x + 19 * SKYF.s, SKYF.y] : [SKYF.x, SKYF.y - 33 * SKYF.s];
SHOTS.push({ a: TL.D0, b: TL.E1 + .2, xf: .3, draw(c, u, t) {
  const k = R_(t, TL.D0, TL.E1 + .2), hk = easeIO(seg(t, TL.UNIVERSE - .3, TL.DARK)), dark = easeIO(seg(t, TL.DARK - .6, TL.DARK + .15));
  const pos = [5200, lerp(2300, 2000, k), 6400];
  cam({ pos, at: [0, lerp(2600, 2200, k), 0], fov: 50, near: 5, far: 300000 });
  const ex = SET.set(t, { ...DAY, sky: ['gold', 'night', dark], sun: 2.6 * (1 - dark), hemi: 1.1 * (1 - dark) + .02 });
  R3(c, ex * (1 - .97 * dark), lens(8000, 0));
  // the face in the sky, faint
  const fa = .42 * seg(t, TL.D0, TL.THREE) * (1 - dark);
  skyFace(c, t, fa, hk, 0);
  // the three eyes: the sun (his right), the moon (his left), the fire (the third)
  const lit = (w) => seg(t, w - .25, w + .2) * (1 - hk);
  const [a, b, d] = [0, 1, 2].map(eyeAt);
  sun2(c, a[0], a[1], 44, lit(TL.SUN)); moon2(c, b[0], b[1], 40, lit(TL.MOON)); flame2(c, d[0], d[1] + 40, 96, t, lit(TL.FIRE));
  const lab = (txt, p, w, col) => text(c, txt, p[0], p[1] + 130, '700 64px Cinzel', col, { pop: t - w, alpha: lit(w), spacing: 6, glow: ['rgba(6,5,10,.95)', 16] });
  lab('SUN', a, TL.SUN, GOLD); lab('MOON', b, TL.MOON, BLUEL); text(c, 'FIRE', d[0] + 190, d[1] - 10, '700 64px Cinzel', EMBER, { pop: t - TL.FIRE, alpha: lit(TL.FIRE), spacing: 6, glow: ['rgba(6,5,10,.95)', 16] });
  capBand(c, .45);
} });

// ================= E · half a blink for him; millions of years for the world =================
SHOTS.push({ a: TL.E1, b: TL.E2 + .2, xf: .2, draw(c, u, t) {
  const k = R_(t, TL.E1, TL.E2 + .2);
  sky(c, [[0, '#05060C'], [1920, '#0C0E18']]);
  const s = lerp(7.2, 7.8, k);
  c.save(); c.translate(540, 880); c.scale(s, s); c.translate(0, 815);
  figure(c, (f) => { shivaHead(f, { t, eyes: .85, third: 0 }); gauriHands(f, { k: 1 }); }, LT.sorrow);
  c.restore();
  topTitle(c, t, TL.BLINK - .35, TL.E2 + .2, '½ BLINK', 'for Shiva', { y: 470, font: '700 92px Cinzel' });
  edge2(c, .8);
  capBand(c, .5);
} });
SHOTS.push({ a: TL.E2, b: TL.F0 + .15, xf: .15, draw(c, u, t) {
  const k = R_(t, TL.E2, TL.F0 + .15);
  cam({ pos: [3800, lerp(1500, 1300, k), 4600], at: [0, 300, 0], fov: 44, near: 5, far: 300000 });
  const ex = SET.set(t, { ...NIGHT, sky: ['void', 'void', 0], sun: .05, hemi: .08, fire: 0, town: 0, crowd: 0, vill: 0, temple: false, fog: 1 / 20000 });
  R3(c, ex * .8, lens(6000, 0));
  edge2(c, .9);
  counter2(c, t, TL.E2, TL.F0 + .2, 43200000, 760, seg(t, TL.E2, TL.E2 + .3));
  capBand(c, .5);
} });

// ================= F · the hands lift, light comes back; she had ended the world, playing =================
SHOTS.push({ a: TL.F0, b: TL.F1 + .2, xf: .1, draw(c, u, t) {
  const k = R_(t, TL.F0, TL.F1 + .2), back = easeOut(seg(t, TL.F0, TL.F0 + .8));
  cam({ pos: [5200, lerp(2000, 2100, k), 6400], at: [0, 2200, 0], fov: 50, near: 5, far: 300000 });
  const ex = SET.set(t, { ...DAY, sky: ['night', 'gold', back], sun: 2.6 * back, hemi: 1.1 * back + .02 });
  R3(c, ex * (.03 + .97 * back), lens(8000, 0, { bloom: .14 + .2 * (1 - back) }));
  const [a, b, d] = [0, 1, 2].map(eyeAt);
  sun2(c, a[0], a[1], 34, back * .9); moon2(c, b[0], b[1], 30, back * .9); flame2(c, d[0], d[1] + 30, 70, t, back * .9);
  skyFace(c, t, .42 * (1 - back * .7), 1, back);
  flashK(c, t, TL.F0 + .05, '255,236,200', .6, 3);
  capBand(c, .45);
} });
SHOTS.push({ a: TL.F1, b: TL.G0 + .2, xf: .25, draw(c, u, t) {
  const k = R_(t, TL.F1, TL.G0 + .2);
  warmSky(c, '#0E0A12', '#2A1418'); bokeh2(c, t, { n: 16, r: 90, a: .12, seed: 31, cols: ['#9AB4E8', '#FFD08A'] });
  const s = lerp(6.4, 6.9, k);
  c.save(); c.translate(540, 880); c.scale(s, s); c.translate(0, 815);
  figure(c, (f) => deviHead(f, { t, eyes: .3, look: [0, .6], tears: seg(t, TL.F1, TL.F1 + 1.2) }), LT.sorrow);
  c.restore();
  capBand(c, .5);
} });

// ================= G · "I can't bear a moment without you… but go. Do tapasya." =================
SHOTS.push({ a: TL.G0, b: TL.G1 + .2, xf: .25, draw(c, u, t) {
  const k = R_(t, TL.G0, TL.G1 + .2);
  warmSky(c, '#0A0C18', '#1C2034'); bokeh2(c, t, { n: 16, r: 90, a: .12, seed: 41, cols: ['#9AB4E8'] });
  const s = lerp(6.6, 7.1, k);
  c.save(); c.translate(540, 880); c.scale(s, s); c.translate(0, 815);
  figure(c, (f) => shivaHead(f, { t, eyes: .7, look: [.55, .15], third: 0 }), { ...LIGHTS.moon, rim: { ...LIGHTS.moon.rim, dx: 9, blur: 2 } });
  c.restore();
  capBand(c, .5);
} });
SHOTS.push({ a: TL.G1, b: TL.H0 + .3, xf: .25, draw(c, u, t) {
  const k = R_(t, TL.G1, TL.H0 + .3), w = seg(t, TL.G1, TL.H0 + .3);
  kai2(c, t, { z: lerp(1.05, 1, k), fx: 540, fy: 900 }, 'alpen');
  rock2(c, 1640, '#1A0E14', '#FFB8A0', .45, 5);
  // she walks away down the snow, getting smaller
  const bob = Math.abs(Math.sin(t * 4.2)) * 6, sc = lerp(.62, .42, w);
  figure(c, (f) => { f.translate(lerp(600, 560, w), lerp(1760, 1650, w) - bob); f.scale(sc, sc); sati(f, { t, wind: .7, trishul: false }); }, LIGHTS.dawnBack);
  capBand(c, .45);
} });

// ================= H · Kanchi: the sand linga, the flood, she holds on =================
// Parvati kneeling at the Kampa, her own arms round the sand linga (drawn between her lap and her arms)
const KN = { x: 430, y: 1700, s: .82, lx: 560, ly: 1760, ls: 1.75 };
function kneelHold(c, t, grow, o = {}) {
  const toRoot = ([x, y]) => [(x - KN.x) / KN.s, (y - KN.y) / KN.s];
  return figure(c, (f) => { f.translate(KN.x, KN.y); f.scale(KN.s, KN.s);
    sita(f, { t, pose: 'kneel', eyes: o.eyes ?? .5, look: o.look, wind: o.wind, pal: PAL_PARVATI,
      grip: grow > .5 ? [toRoot([KN.lx - 58, 1592 + (o.shake || 0)]), toRoot([KN.lx + 60, 1596 - (o.shake || 0)])] : null,
      before: (g) => { g.save(); g.scale(1 / KN.s, 1 / KN.s); g.translate(-KN.x, -KN.y); g.translate(KN.lx, KN.ly); g.scale(1, grow + .001); sandLinga(g, 0, 0, KN.ls, o.linga || {}); g.restore(); } }); }, o.light || LIGHTS.fire);
}
const KANCHI_SKY = (c, storm) => sky(c, storm ? [[0, '#06080E'], [900, '#141A28'], [1920, '#0A0C12']] : [[0, '#1A1638'], [700, '#6A3A52'], [1200, '#E08A5A'], [1920, '#2A1A20']]);
function kanchiSet(c, t, storm, flood, o = {}) {
  KANCHI_SKY(c, storm);
  if (!storm) { glow(c, 760, 1140, 380, '#FFB070', .5); ellipse(c, 760, 1140, 60, 60, '#FFE0B0'); }
  // the far bank, the single mango tree, the river
  fillPath(c, 'M -40 1210 C 200 1180 500 1196 760 1186 C 900 1182 1040 1196 1120 1190 L 1120 1300 L -40 1300 Z', storm ? '#05060A' : '#2A1820');
  mangoTree(c, 250, 1230, .95, storm ? '#04050A' : '#1C0E16', t);
  c.save(); const g = c.createLinearGradient(0, 1230, 0, 1920); g.addColorStop(0, storm ? '#141C28' : '#C07850'); g.addColorStop(1, storm ? '#06080C' : '#3A2028'); c.fillStyle = g; c.fillRect(0, 1230, W, 700); c.restore();
  for (let i = 0; i < 14; i++) { const y = 1250 + i * 26, x = ((i * 137 + t * (storm ? 400 : 40)) % 1300) - 100; strokePath(c, `M ${x} ${y} l ${80 + i * 6} 0`, rgba(storm ? '#8AA0C0' : '#FFD0A0', storm ? .15 : .35), 2); }
  // the sand bank she kneels on
  fillPath(c, 'M -40 1640 C 200 1600 600 1590 1120 1620 L 1120 1960 L -40 1960 Z', storm ? '#141418' : '#7A5A48');
}
SHOTS.push({ a: TL.H0, b: TL.H1 + .2, xf: .3, draw(c, u, t) {
  const k = R_(t, TL.H0, TL.H1 + .2);
  const cm = { z: lerp(1, 1.08, k), fx: 600, fy: 1500 };
  plane(c, cm, .3, (c) => kanchiSet(c, t, false, 0));
  plane(c, cm, 1, (c) => {
    kneelHold(c, t, easeOut(seg(t, TL.H0, TL.SAND + .2)), { look: [.4, .6] });
  });
  topTitle(c, t, TL.KANCHI - .2, TL.H1, 'KANCHI', 'on the river Kampa', { y: 520, font: '700 92px Cinzel' });
  source2(c, t, TL.H0 + .2, TL.H1, 'Arunachala Mahatmya · Purvardha 3–4', 690);
  capBand(c, .45);
} });
SHOTS.push({ a: TL.H1, b: TL.I0 + .3, xf: .12, draw(c, u, t) {
  const k = R_(t, TL.H1, TL.I0 + .3), surge = easeIO(seg(t, TL.H1 + .2, TL.HELD)), calm = easeIO(seg(t, TL.LETGO, TL.I0 + .3));
  const fl = [TL.FLOOD - .05, TL.TEST + .2, TL.NOT - .1].reduce((m, a) => Math.max(m, t > a ? Math.exp(-(t - a) * 6) : 0), 0);
  const close = easeIO(seg(t, TL.H2 - .2, TL.H2 + .5)), cm = { z: lerp(1.05, 1.5, close), fx: 560, fy: 1560, x: Math.sin(t * 23) * 6 * surge * (1 - calm) };
  plane(c, cm, .3, (c) => { kanchiSet(c, t, true, surge); bolt(c, 860, -40, 700, 1100, 7 + Math.floor(t * 3), fl); flash(c, fl * .35, '#BFD4FF'); });
  const lvl = lerp(1900, 1600, surge * (1 - calm * .7));
  plane(c, cm, 1, (c) => {
    kneelHold(c, t, 1, { eyes: .2, wind: 1, shake: Math.sin(t * 17) * 3 * surge, linga: { col: '#8E7A60', sh: '#5A4A38', lt: '#B8A080' }, light: { ...LT.storm, tint: ['#0A0C16', .62 - .3 * fl], rim: { ...LT.storm.rim, a: .7 + fl } } });
    flood2(c, t, lvl, surge * (1 - calm * .6), { col: '#16222E' });
    spray2(c, t, 520, lvl - 10, surge * (1 - calm)); spray2(c, t, 640, lvl - 20, surge * (1 - calm) * .8);
  });
  edge2(c, .5);
  capBand(c, .5);
} });

// ================= I · "Then he sent her to ARUNACHALA" =================
SHOTS.push({ a: TL.I0, b: TL.J0 + .3, xf: .3, draw(c, u, t) {
  const k = R_(t, TL.I0, TL.J0 + .3), a = lerp(.82, .98, k), r = lerp(5000, 4300, k);
  cam({ pos: [r * Math.sin(a), lerp(700, 560, k), r * Math.cos(a)], at: [0, lerp(380, 340, k), 0], fov: 38, far: 300000 });
  const ex = SET.set(t, { sky: ['dawn', 'dawn', 0], sunAt: [1, .05, -.3], sun: 2.4, sunCol: '#FF8A5A', hemi: .65, hemiSky: '#C08AA0', fog: 1 / 40000, fire: 0, town: .04, crowd: 0, vill: .05, templeO: { flood: 0, lights: 0 }, exposure: 1.05 });
  R3(c, ex, lens(dist([0, 300, 0]), 0, { bloom: .12 }));
  topTitle(c, t, TL.ARUNA - .15, TL.J0 + .2, 'அருணாசலம்', 'ARUNACHALA · the red mountain', { font: `800 100px ${TAMIL}`, y: 500, dy: 100, sfont: '700 44px Cinzel', scol: GOLD, glowCol: 'rgba(10,6,4,.9)' });
  capBand(c, .45);
} });

// ================= J · tapas: one toe, five fires, one vow =================
const FIRES = [[170, 1770, 190], [910, 1770, 190], [300, 1560, 130], [780, 1560, 130]];
SHOTS.push({ a: TL.J0, b: TL.J1 + .2, xf: .3, draw(c, u, t) {
  const k = R_(t, TL.J0, TL.J1 + .2);
  const p = [1400, 520, 900];
  cam({ pos: p, at: [0, lerp(720, 760, k), 0], fov: 40, far: 300000 });
  const ex = SET.set(t, { ...DAY, sunAt: [.2, .95, .1], sun: 3, sunCol: '#FFE0B0' });
  R3(c, ex * 1.05, lens(dist([0, 700, 0]), 3, { max: 10, temp: .08 }));
  sun2(c, 540, 330, 46, 1);                                                // the fifth fire, overhead
  rock2(c, 1660, '#2A1410', '#FFB070', .6, 9);
  const cm = { z: lerp(1, 1.06, k), fx: 540, fy: 1100 };
  plane(c, cm, 1, (c) => {
    FIRES.slice(2).forEach(([x, y, w], i) => yagna(c, x, y, w, t + i, .7 + .5 * seg(t, TL.FIVE - .2 + i * .12, TL.FIVE + .3 + i * .12)));
    figure(c, (f) => { f.translate(540, 1780); f.scale(1.08, 1.08); devi(f, { t, arms: 2, front: ['pray'], eyes: 0, crown: false, pal: PAL_BARK, wind: .2 }); }, LT.fire);
    FIRES.slice(0, 2).forEach(([x, y, w], i) => yagna(c, x, y, w, t + i * 2, .8 + .5 * seg(t, TL.FIVE - .2 + i * .12, TL.FIVE + .3 + i * .12)));
  });
  topTitle(c, t, TL.FIVE - .1, TL.J1, '5 FIRES', 'four around her, the sun above', { y: 580, font: '700 84px Cinzel' });
  capBand(c, .5);
} });
SHOTS.push({ a: TL.J1, b: TL.K0 + .3, xf: .3, draw(c, u, t) {
  const k = R_(t, TL.J1, TL.K0 + .3), fl = .85 + .15 * Math.sin(t * 9) * Math.sin(t * 5.3);
  warmSky(c, '#2A0C04', '#7A2A0A'); glow(c, 540, 1500, 900, '#FF7A26', .5 * fl);
  const s = lerp(5.6, 6.2, k);
  c.save(); c.translate(540, 900); c.scale(s, s); c.translate(0, 815);
  figure(c, (f) => deviHead(f, { t, eyes: 0, crown: false }), { ...LT.fire, rim: { ...LT.fire.rim, a: fl } });
  c.restore();
  for (let i = 0; i < 14; i++) { const r = lcg(i + 1), x = r() * W, y = 1900 - ((t * (120 + r() * 160) + r() * 2000) % 2000); ellipse(c, x, y, 2 + r() * 3, 2 + r() * 3, rgba('#FFB060', .6)); }
  source2(c, t, TL.VOW - .1, TL.K0, 'Arunachala Mahatmya · Purvardha 9.118', 1620);
  capBand(c, .5);
} });

// ================= K · Krittika night: the hill blazes; Shiva steps out of the fire =================
const MOON_AZ = 1.24, MOON_ALT = .36;
SHOTS.push({ a: TL.K0, b: TL.K1 + .2, xf: .3, draw(c, u, t) {
  const k = R_(t, TL.K0, TL.K1 + .2), heat = easeIO(seg(t, TL.BLAZED - .3, TL.TEN)), white = easeIO(seg(t, TL.BRIGHTER, TL.SUNS + .3));
  const [sx, sy, sr] = shakeAt(t, TL.SUNS - .1, 30);
  const p = [lerp(-2400, -2100, k) + sx, lerp(300, 340, k) + sy, lerp(900, 800, k)];
  const md = V3(Math.sin(MOON_AZ) * Math.cos(MOON_ALT), Math.sin(MOON_ALT), -Math.cos(MOON_AZ) * Math.cos(MOON_ALT));
  cam({ pos: p, at: [0, 760, 0], fov: 46, roll: sr });
  const ex = SET.set(t, { ...NIGHT, sunAt: [md.x, md.y, md.z], hemi: .75, fire: 0, crack: .4 + .6 * heat, heat: heat, templeO: { flood: .3, lights: .3 }, town: .4, crowd: .2,
    moon: [MOON_AZ, MOON_ALT, { size: .05, spread: .016, starK: 1.2 }], pillar: white > .02 ? { r: 300 * white, k: .6 + 1.2 * white, white: white * .6, cy: 400, embers: .3 } : null });
  R3(c, ex * (1 + 1.2 * white), lens(dist(SU), 0, { bloom: .14 + .4 * white }));
  const kr = SET.moon.place(CAM3, MOON_AZ, MOON_ALT, { size: .05, spread: .016, starK: 1.2 }).krittika;
  pin2(c, 'KRITTIKA', kr, t, TL.KRITTIKA - .1, TL.BLAZED + .4, { dy: 6, dx: -250, col: BLUEL, sub: 'the Pleiades' });
  flash(c, .85 * white, '#FFF4E0');
  flashK(c, t, TL.SUNS - .1, '255,250,235', .5, 2);
  topTitle(c, t, TL.TEN - .1, TL.K1, '10,000,000', 'suns', { y: 560, font: '700 110px Cinzel', col: '#7A3A10', glowCol: 'rgba(255,255,255,.6)', scol: '#5A2A0A', bandA: 0 });
  capBand(c, .55);
} });
SHOTS.push({ a: TL.K1, b: TL.L0 + .2, xf: .15, draw(c, u, t) {
  const k = R_(t, TL.K1, TL.L0 + .2), out = easeOut(seg(t, TL.K1, TL.FIRE2 + .3)), fl = .5 + .5 * Math.sin(t * 7);
  sky(c, [[0, '#FFF2D8'], [900, '#FFC070'], [1920, '#B04A12']]);
  glow(c, 540, 900, 1100, '#FFFFFF', .7 * (1 - .4 * out));
  const s = lerp(1.25, 1.5, out);
  figure(c, (f) => { f.translate(540, 1900 + 80 * (1 - out)); f.scale(s, s); shiva(f, { t, eyes: .8, arm: 'abhaya', wind: .8 }); },
    { tint: ['#FFD080', .75 - .45 * out], edge: { col: '#FFFFFF', w: 3, a: .9 }, rim: { col: '#FFFFFF', dx: 0, dy: -7, a: 1, blur: 2 }, alpha: clamp(.2 + 1.2 * out) });
  for (let i = 0; i < 30; i++) { const r = lcg(i + 9), x = r() * W, y = 1950 - ((t * (200 + r() * 260) + r() * 2000) % 2100); ellipse(c, x, y, 2 + r() * 4, 2 + r() * 4, rgba('#FFF0C0', .7)); }
  source2(c, t, TL.K1 + .2, TL.L0, 'Arunachala Mahatmya · Purvardha 12.27–31', 1620);
  capBand(c, .55);
} });

// ================= L · she asks: let this light be seen every year; Part 1's fire =================
SHOTS.push({ a: TL.L0, b: TL.L1 + .2, xf: .25, draw(c, u, t) {
  const k = R_(t, TL.L0, TL.L1 + .2);
  warmSky(c, '#2A1206', '#5A2A10'); glow(c, 540, 0, 1100, '#FFD890', .7);
  const s = lerp(2.1, 2.3, k);
  figure(c, (f) => { f.translate(540, 2200); f.scale(s, s); devi(f, { t, arms: 2, front: ['pray'], eyes: .85, look: [0, -.8], crown: false, pal: PAL_BARK }); },
    { tint: ['#3A1A06', .12], edge: { col: '#FFE8B0', w: 2.6, a: .6 }, rim: { col: '#FFF4D0', dx: 0, dy: -8, a: 1, blur: 2 } });
  rays(c, 540, -100, { n: 9, dir: Math.PI / 2, spread: .9, len: 1900, w: 220, col: '#FFE4A8', a: .14, t });
  source2(c, t, TL.L0 + .2, TL.L1, 'Arunachala Mahatmya · Purvardha 12.44–48', 1620);
  capBand(c, .5);
} });
SHOTS.push({ a: TL.L1, b: TL.M0 + .3, xf: .2, draw(c, u, t) {
  const k = R_(t, TL.L1, TL.M0 + .3);
  cam({ pos: at3(k, [RAJA.x + 470, 22, RAJA.z + 560], [RAJA.x + 380, 28, RAJA.z + 470]), at: [300, 330, 300], fov: lerp(33, 30, k) });
  const ex = SET.set(t, { ...BLUE, fireO: { beacon: .014 } });
  R3(c, ex, lens(dist(SU), .6));
  pin2(c, 'PART 1', FIRETOP, t, TL.PART1 - .3, TL.M0 + .3, { dy: -150, col: GOLD, sub: 'the fire on the mountain' });
  capBand(c, .5);
} });

// ================= M · "we are like the moon and its moonlight" =================
SHOTS.push({ a: TL.M0, b: TL.N0 + .3, xf: .35, draw(c, u, t) {
  const k = R_(t, TL.M0, TL.N0 + .3);
  sky(c, [[0, '#02040C'], [800, '#0A1430'], [1500, '#1C2850'], [1920, '#0A0E1C']]);
  motes(c, { n: 120, seed: 4, box: [0, 0, W, 1300], r: 1.6, col: '#E8F0FF', a: .5, vx: 0, vy: 0, t });
  const mr = lerp(300, 330, k); moon2(c, 540, 980, mr, 1);
  // the summit ridge, the two of them standing on it
  fillPath(c, 'M -40 1500 C 200 1420 380 1330 520 1300 C 660 1310 840 1400 1120 1480 L 1120 1960 L -40 1960 Z', '#05060C');
  strokePath(c, 'M -40 1500 C 200 1420 380 1330 520 1300 C 660 1310 840 1400 1120 1480', rgba('#C8D8FF', .5), 3);
  const d = lerp(150, 120, easeIO(k));
  figure(c, (f) => { f.translate(540 - d, 1318); f.scale(.5, .5); shiva(f, { t, eyes: 0, arm: 'down', wind: .6 }); }, LIGHTS.moonSilhouette);
  figure(c, (f) => { f.translate(540 + d, 1312); f.scale(.5, .5); devi(f, { t, arms: 2, front: ['down', 'lotus'], wind: .6 }); }, LIGHTS.moonSilhouette);
  source2(c, t, TL.M0 + .2, TL.N0, 'Arunachala Mahatmya · Uttarardha 21.9', 1620);
  capBand(c, .45);
} });

// ================= N · he draws her into his own body: half camphor, half sindoor =================
SHOTS.push({ a: TL.N0, b: TL.O0 + .3, xf: .3, draw(c, u, t) {
  const k = R_(t, TL.N0, TL.O0 + .3), come = easeIO(seg(t, TL.N0, TL.MERGE)), one = t >= TL.MERGE;
  const wk = easeOut(seg(t, TL.CAMPHOR - .5, TL.CAMPHOR + .3)), rk = easeOut(seg(t, TL.SINDOOR - .5, TL.SINDOOR + .3));
  sky(c, [[0, '#06040C'], [1100, '#1A0E1C'], [1920, '#3A1410']]); glow(c, 540, 1250, 900, '#FF8A3A', .22); bokeh2(c, t, { n: 20, r: 70, a: .12, seed: 51 });
  const z = easeIO(seg(t, TL.MERGE + .4, TL.O0 + .3)), side = easeIO(seg(t, TL.CAMPHOR - .7, TL.CAMPHOR + .2)) - 2 * easeIO(seg(t, TL.SINDOOR - .8, TL.SINDOOR + .2));
  const s = lerp(1.5, 1.6, k) + .7 * z;
  c.save(); c.translate(540 + 170 * side * z, 2000 + 420 * z); c.scale(s, s);
  if (!one) {
    const d = lerp(260, 40, come);
    figure(c, (f) => { f.translate(d, 0); devi(f, { t, arms: 2, eyes: .6, look: [-.5, 0], front: ['abhaya', 'lotus'] }); }, LIGHTS.moon);
    figure(c, (f) => { f.translate(-d, 0); shiva(f, { t, eyes: .6, look: [.5, 0], arm: 'down' }); }, LIGHTS.moon);
  } else ardhanari(c, { t, seam: Math.exp(-(t - TL.MERGE) * 1.5), fx: { shiva: camphorFx(wk), devi: sindoorFx(rk) } });
  c.restore();
  glow(c, 540, 900, 700 * (one ? Math.exp(-(t - TL.MERGE) * 2) : come * come), '#FFF0D8', .9);
  flashK(c, t, TL.MERGE, '255,244,225', .95, 2.5);
  source2(c, t, TL.CAMPHOR - .3, TL.O0, 'Arunachala Mahatmya · Uttarardha 21.21–24', 1620);
  capBand(c, .5);
} });

// ================= O · "She became his LEFT HALF. ARDHANARISHVARA." =================
SHOTS.push({ a: TL.O0, b: TL.P0 + .3, xf: .3, draw(c, u, t) {
  const k = R_(t, TL.O0, TL.P0 + .3), p = STREETP(1 - k);
  cam({ pos: p, at: aimAbove(p, FIRETOP, 700, 42), fov: 42, near: .5 });
  const ex = SET.set(t, { ...BLUE, sky: ['blue', 'night', .3], crowd: 1, crack: .25, fireO: { beacon: .012, haze: .4 } });
  R3(c, ex, lens(dist(SU), 1.4, { max: 7 }));
  glow(c, 540, 260, 520, '#FF9A50', .2);
  const s = lerp(1.62, 1.75, easeOut(k)), y = lerp(1980, 2120, easeIO(k));
  c.save(); c.translate(540, y); c.scale(s, s); ardhanari(c, { t, fx: { shiva: camphorFx(.6), devi: sindoorFx(.6) } }); c.restore();
  topTitle(c, t, TL.NAME - .15, TL.P0 + .2, 'அர்த்தநாரீஸ்வரர்', 'the Lord who is half woman', { font: `800 74px ${TAMIL}`, y: 470, dy: 90, sfont: 'italic 44px Marcellus', glowCol: 'rgba(10,6,4,.9)', bandA: .45 });
  source2(c, t, TL.LEFT - .2, TL.P0, 'Arunachala Mahatmya · Uttarardha 4.47–51', 1620);
  capBand(c, .5);
} });

// ================= P · every year on Deepam night he comes out, then goes back in; the summit is lit =================
SHOTS.push({ a: TL.P0, b: TL.P1 + .2, xf: .3, draw(c, u, t) {
  const k = R_(t, TL.P0, TL.P1 + .2);
  cam({ pos: at3(k, [RAJA.x + 900, 160, RAJA.z + 420], [RAJA.x + 420, 60, RAJA.z + 160]), at: at3(k, [RAJA.x, 30, RAJA.z], [RAJA.x, 26, RAJA.z]), fov: 40, near: 1 });
  const ex = SET.set(t, { ...BLUE, crowd: 1.35, town: 1.1, fire: 0, templeO: { flood: 1, lights: 1 } });
  R3(c, ex, lens(dist(RAJA), .4));
  topTitle(c, t, TL.DEEPAM - .3, TL.P1, 'DEEPAM NIGHT', 'Karthigai · Tiruvannamalai', { y: 500, font: '700 88px Cinzel' });
  capBand(c, .5);
} });
SHOTS.push({ a: TL.P1, b: TL.Q0 + .3, xf: .25, draw(c, u, t) {
  const crane = easeIO(seg(t, TL.BACK - .1, TL.IGNITE + .5)), base = arH(RAJA.x + 40, RAJA.z), on = t < TL.IGNITE ? 0 : easeOut(seg(t, TL.IGNITE, TL.IGNITE + .5));
  const [sx, sy, sr] = shakeAt(t, TL.IGNITE, 3);
  const p = at3(crane, [RAJA.x + 100, base + 4, RAJA.z + 20], [RAJA.x + 260, base + 40, RAJA.z + 90]);
  const look = at3(crane, [RAJA.x, base + 19, RAJA.z], FIRETOP.toArray());
  cam({ pos: [p[0] + sx, p[1] + sy, p[2]], at: look, fov: lerp(46, 30, crane), roll: sr, near: .5 });
  const ex = SET.set(t, { ...BLUE, crowd: 1.3 + .4 * on, templeO: { flood: 1, lights: 1 }, fire: on, fireO: { flare: t > TL.IGNITE ? Math.exp(-(t - TL.IGNITE) * 2) : 0, beacon: .012 } });
  R3(c, ex, lens(crane > .5 ? dist(SU) : dist(RAJA), crane > .5 ? 1 : .6, { bloom: .14 + .1 * on }));
  // he comes out of the gate, glows, and goes back in
  const outk = easeOut(seg(t, TL.P1, TL.OUT + .4)), ink = easeIO(seg(t, TL.BACK - .1, TL.IN + .4));
  const pres = outk * (1 - ink);
  if (pres > .01) {
    const g = toScreen3([RAJA.x + 8, base + 5, RAJA.z]); glow(c, g[0], g[1], 420, '#FFC070', .5 * pres);
    fig3(c, [RAJA.x + 14 + 32 * pres, base, RAJA.z], 19, (f) => ardhanari(f, { t }), { tint: ['#FFD8A0', .2], edge: { col: '#FFE8C0', w: 2, a: .8 }, rim: { col: '#FFF4D8', dx: 0, dy: -4, a: .9 }, alpha: clamp(pres * 1.4) });
  }
  topTitle(c, t, TL.MINUTES2 - .2, TL.BACK - .1, 'ONCE A YEAR', 'for a few minutes', { y: 500, font: '700 88px Cinzel' });
  flashK(c, t, TL.IGNITE, '255,190,110', .35, 4);
  capBand(c, .5);
} });

// ================= Q · "SEND this to your OTHER HALF" =================
SHOTS.push({ a: TL.Q0, b: TL.CARD, xf: .35, draw(c, u, t) {
  const k = seg(t, TL.Q0, TL.CARD), p = STREETP(k);
  cam({ pos: p, at: aimAbove(p, FIRETOP, 700, 42), fov: 42, near: .5 });
  const ex = SET.set(t, { ...BLUE, crowd: 1.3, fireO: { beacon: .012, haze: .4 } });
  R3(c, ex, lens(dist(SU), 1.4, { max: 7 }));
  glow(c, 540, 260, 520, '#FF9A50', .22);
  bokeh2(c, t, { n: 26, y0: 1500, y1: 1920, r: 46, a: .3, seed: 3 });
  const s = lerp(1.9, 1.84, k);
  c.save(); c.translate(540, 2130); c.scale(s, s); ardhanari(c, { t, fx: { shiva: camphorFx(.5), devi: sindoorFx(.5) } }); c.restore();
  band(c, 960, 1310, .5);
  fadeK(c, seg(t, TL.CARD - .35, TL.CARD) * .6);
} });

// ================= the card =================
SHOTS.push({ a: TL.CARD, b: TL.END + 1, draw(c, u, t) {
  rkCardCine(c, u, t, { title: 'MEET OUR GODS', line: 'Picture books of our gods, for kids', price: 'The Navadurga Set is out now', note: 'Link in bio' });
} });
