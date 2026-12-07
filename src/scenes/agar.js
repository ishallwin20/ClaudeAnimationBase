// agar.js: ad 132, "Did our ancestors really burn AGARBATTIS?" (3D + VO). Incense in India is over 3,000 years old;
// the bamboo-core agarbatti is about 130. Atharvaveda 19.38 (guggulu's healing smoke), Mahabharata Anushasana 98 (three
// kinds of dhupa; guggulu the best of the resins), Charaka Sutra 5.23–24 (the dhumavarti: paste on a reed, the reed
// taken out, the wick lit in a pipe as medicine), dhupavarti (coreless sticks in the old perfumery texts), the bamboo core
// (late 1800s), Mysore and Bangalore (an industry by the 1900s), the name (agaru + varti), the old ways still alive
// (dhuno, sambrani, guggul dhoop). Ask: what did YOUR family burn, with your state. See STORYBOARD.md.
LOOK.bloom = .02; LOOK.grain = .06; LOOK.vignette = .7;
Object.assign(CAP, { font: 'Oswald', weight: 600, size: 56, maxW: 900, x: 540, gold: '#FFC65A', lit: '#FFF6E6', dim: .3 });
const CAPY = 1330;
VO.caps.forEach((k, i) => say(i ? k.a : -1, k.b, k.text, { at: i ? k.at : k.at.map(() => -1), y: k.y ?? CAPY, size: k.size }));

const TW = tableWorld3(), YW = yardWorld3();
const GOLD = '#F4C46A', CREAM = '#FFF3DC';
const R_ = (t, a, b) => easeIO(seg(t, a, b));
const flashAt = (c, t, t0, a = .7, col = '#FFE2B0', d = 5) => { if (t >= t0) flash(c, a * Math.exp(-(t - t0) * d), col); };
function band(c, y0, y1, a = .5) {
  if (a <= .01) return; const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.3, `rgba(4,2,2,${a})`); g.addColorStop(.7, `rgba(4,2,2,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0);
}
const capBand = (c, a = .42) => band(c, 1180, 1480, a);

// ---------- the lens, the camera ----------
const G_WARM = { sh: '#140A10', hi: '#FFC890', split: .16, contrast: 1.1 }, G_OLD = { sh: '#1A0E08', hi: '#FFB870', split: .22, contrast: 1.12 }, G_SUN = { sh: '#20283A', hi: '#FFD8A0', split: .14, contrast: 1.06 };
const lens = (focus, g = G_WARM, o = {}) => ({ dof: o.dof === 0 ? undefined : { focus, aperture: (o.ap ?? 1) * 22, max: 40, nearK: .7 }, bloom: { k: o.bloom ?? .08, thresh: 1.5, knee: .6, radius: 1 }, ca: .0012,
  grade: { contrast: g.contrast, sat: o.sat ?? 1.06, temp: 0, tint: 0, lift: 0, gamma: 1, gain: o.gain ?? 1, shadows: g.sh, highlights: g.hi, split: g.split } });
const cam = (o) => { CAM3.near = o.near ?? .004; CAM3.far = o.far ?? 30; return cam3(o); };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const ADD = (a, b) => a.map((v, i) => v + b[i]);
// a shot on the table: aim the light, set the props, render with the focus on `at` (or o.focus)
function table(c, t, C, set, o = {}) {
  TW.light(o.light || C.at, o.lo || {}); TW.set(t, set);
  render3(c, TW.scene, cam(C), { exposure: o.ex ?? 1, fx: lens(o.focus ?? dist(C.pos, C.at), o.g || G_WARM, o) });
}
// a callout: a thin line from a world point to a label
function callout(c, t, t0, p, txt, dx, dy, o = {}) {
  if (t < t0 || (o.t1 && t > o.t1)) return; const [x, y, z] = toScreen3(p); if (z > 1) return;
  const k = R_(t, t0, t0 + .35), a = o.t1 ? 1 - seg(t, o.t1 - .2, o.t1) : 1;
  c.save(); c.globalAlpha = a; c.strokeStyle = 'rgba(255,230,190,.85)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + dx * k, y + dy * k); c.stroke();
  c.fillStyle = '#FFE6B8'; c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); c.restore();
  if (k > .7) { c.save(); c.globalAlpha = a; text(c, txt, x + dx + (dx > 0 ? 1 : -1) * (o.w ?? 0), y + dy - 4, o.font || '700 46px Oswald', o.col || CREAM, { pop: t - t0 - .25, glow: ['rgba(0,0,0,.95)', 18], spacing: 2 }); if (o.sub) text(c, o.sub, x + dx + (dx > 0 ? 1 : -1) * (o.w ?? 0), y + dy + 42, 'italic 34px Marcellus', '#FFD9A0', { pop: t - t0 - .35, glow: ['rgba(0,0,0,.95)', 14] }); c.restore(); }
}
const big = (c, t, t0, txt, y, o = {}) => { if (t < t0 || (o.t1 && t > o.t1)) return; c.save(); c.globalAlpha = o.t1 ? 1 - seg(t, o.t1 - .2, o.t1) : 1; text(c, txt, o.x ?? 540, y, o.font || '400 130px Anton', o.col || GOLD, { pop: t - t0, spacing: o.spacing ?? 6, glow: o.glow || ['rgba(255,140,40,.45)', 30], maxW: o.maxW ?? 980 }); c.restore(); };
const sub = (c, t, t0, txt, y, o = {}) => { if (t < t0 || (o.t1 && t > o.t1)) return; c.save(); c.globalAlpha = (o.t1 ? 1 - seg(t, o.t1 - .2, o.t1) : 1) * (o.a ?? 1); text(c, txt, o.x ?? 540, y, o.font || '600 40px Oswald', o.col || CREAM, { pop: t - t0, spacing: o.spacing ?? 5, glow: ['rgba(0,0,0,.95)', 18], maxW: 980 }); c.restore(); };
const tag = (c, t, t0, t1, txt, col = JCOL.gold) => cornerTag(c, t, t0, t1, txt, col);

const TIP = [0, STICK_TOP + .002, 0];
// the hook and the cover: a warm, glowing wall behind the stick (a dark frame 0 reads as nothing in the feed)
const HOOK_LIT = { ex: 1.12, bokehK: 2.4, ap: 1.8, lo: { wall: 2.6, wallR: 1.05, wx: .02, wy: .22, k: 6.5, fill: .3 } };
const wispStick = (c, t, o = {}) => smokeWisp(c, TIP, t, { h: .34, strands: 3, seed: 2, a: .55, w: o.w ?? 2.4, ...o });
const SIL = AG.sil, WTIP = TW.loc(TW.D, [.082, .03 + TW.RW, 0]);

// ================= 1 · the hook: one agarbatti burning in the dark (frame 0 finished) =================
SHOTS.push({ a: 0, b: TL.YOUNG, draw(c, u, t) {
  const k = easeIO(clamp(t / TL.YOUNG)), C = { pos: [lerp(.09, .06, k), lerp(.17, .2, k), lerp(.46, .3, k)], at: [0, lerp(.15, .175, k), 0], fov: 32 };
  table(c, t, C, { stick: true, ember: TIP, emberK: .05, bokehK: HOOK_LIT.bokehK }, { ap: HOOK_LIT.ap, ex: HOOK_LIT.ex, focus: dist(C.pos, [0, .2, 0]), lo: HOOK_LIT.lo });
  wispStick(c, t, { w: 3, a: .7 });
  capBand(c, .45);
} });
// ================= 2 · only about 130 years old (down the stick to its bamboo core) =================
SHOTS.push({ a: TL.YOUNG, b: TL.BUT, xf: .3, draw(c, u, t) {
  const k = R_(t, TL.YOUNG, TL.YEARS130 + .2), C = { pos: [lerp(.06, .07, k), lerp(.2, .07, k), lerp(.3, .22, k)], at: [0, lerp(.175, .05, k), 0], fov: 32 };
  table(c, t, C, { stick: true, ember: TIP, emberK: .05, bokehK: HOOK_LIT.bokehK }, { ap: HOOK_LIT.ap, ex: HOOK_LIT.ex, light: [0, .12, 0], lo: HOOK_LIT.lo, focus: dist(C.pos, [0, lerp(.2, .04, k), 0]) });
  wispStick(c, t);
  callout(c, t, TL.YEARS130 - .6, [.0013, .035, 0], 'BAMBOO CORE', 170, 60, { w: 130 });
  big(c, t, TL.YEARS130 - .05, '~130 YEARS', 610); sub(c, t, TL.YEARS130 + .1, 'THE BAMBOO-STICK AGARBATTI', 715);
  capBand(c, .45);
} });
// ================= 3 · but they DID burn incense… for over 3,000 years (time runs back) =================
SHOTS.push({ a: TL.BUT, b: TL.VEDA, xf: .2, draw(c, u, t) {
  const k = R_(t, TL.FOROVER - .3, TL.Y3000 + .3), C = { pos: [lerp(.07, .05, k), lerp(.08, .3, k), lerp(.22, .9, k)], at: [0, lerp(.06, .14, k), 0], fov: lerp(32, 40, k), roll: .08 * Math.sin(k * Math.PI) };
  table(c, t, C, { stick: true, ember: TIP, bokehK: lerp(HOOK_LIT.bokehK, 1, k) }, { lo: { ...HOOK_LIT.lo, wall: lerp(HOOK_LIT.lo.wall, .6, k) }, ap: lerp(1.8, .5, k), sat: lerp(1.05, .55, k), ex: lerp(1, .75, k), light: [0, .15, 0] });
  wispStick(c, t, { reverse: t > TL.FOROVER - .3, k: 1 - .5 * k });
  // the years run back
  if (t > TL.FOROVER - .3) {
    const yk = easeIn(seg(t, TL.FOROVER - .3, TL.Y3000 + .1)), yr = Math.round(lerp(2026, -1000, yk));
    band(c, 470, 820, .55); text(c, yr > 0 ? String(yr) : `${-yr} BCE`, 540, 610, '400 150px Anton', yr > 0 ? CREAM : GOLD, { spacing: 6, glow: ['rgba(0,0,0,.9)', 24] });
    sub(c, t, TL.Y3000 - .05, 'OVER 3,000 YEARS OF INCENSE', 730, { col: GOLD });
    flash(c, .25 * Math.abs(Math.sin(t * 22)) * seg(t, TL.FOROVER, TL.Y3000) * (1 - seg(t, TL.Y3000, TL.Y3000 + .2)), '#FFE8C8');
  }
  flashAt(c, t, TL.VEDA - .12, .0);
  capBand(c, .45);
} });
// ================= 4 · Atharvaveda: guggul, a tree's resin, dropped on hot coals =================
const BC = AG.coals;
SHOTS.push({ a: TL.VEDA, b: TL.SMOKE, xf: .25, draw(c, u, t) {
  const k = easeIO(clamp(u / (TL.SMOKE - TL.VEDA))), C = { pos: [BC[0] + lerp(.08, .05, k), lerp(.3, .22, k), lerp(.44, .3, k)], at: [BC[0], lerp(.06, .05, k), 0], fov: 30 };
  const drop = t - (TL.DROPPED - .2);
  table(c, t, C, { stick: false, coals: true, drop, coalGlow: 2.2, ember: [BC[0], .06, 0], emberK: .12 }, { ap: 1, g: G_OLD, ex: 1.05, focus: dist(C.pos, [BC[0], .04, 0]) });
  smokeBillow(c, [BC[0], .055, 0], t, { n: 18, h: .3, r: .05, a: .5 + .6 * seg(t, TL.DROPPED, TL.DROPPED + .8), burst: drop - .2 });
  smokeWisp(c, [BC[0] + .01, .06, 0], t, { h: .3, strands: 2, seed: 7, a: .35, w: 3 });
  flashAt(c, t, TL.VEDA, .5, '#FFF0D8', 5);
  tag(c, t, TL.ATHARVA - .1, TL.MBH, 'ATHARVA VEDA · 19.38');
  if (t > TL.GUGGUL - .1) { band(c, 500, 800, .5); big(c, t, TL.GUGGUL - .1, 'गुग्गुल', 610, { font: '400 140px "Tiro Devanagari Sanskrit"', spacing: 0 }); sub(c, t, TL.RESIN, 'GUGGUL · A TREE RESIN', 725); }
  capBand(c, .45);
} });
// ================= 5 · its smoke was said to keep disease away (crane up with the smoke) =================
SHOTS.push({ a: TL.SMOKE, b: TL.MBH, xf: .3, draw(c, u, t) {
  const k = easeIO(clamp(u / (TL.MBH - TL.SMOKE))), C = { pos: [BC[0] + .05, lerp(.24, .36, k), lerp(.36, .44, k)], at: [BC[0], lerp(.1, .22, k), 0], fov: 34 };
  table(c, t, C, { stick: false, coals: true, drop: 9, coalGlow: 2, ember: [BC[0], .06, 0], emberK: .1 }, { ap: 1, g: G_OLD, focus: dist(C.pos, [BC[0], .15, 0]) });
  smokeBillow(c, [BC[0], .055, 0], t, { n: 26, h: .4, r: .07, a: 1.1 });
  smokeWisp(c, [BC[0] + .01, .06, 0], t, { h: .4, strands: 3, seed: 7, a: .4, w: 3 });
  if (t > TL.SMOKE + .3) {
    band(c, 470, 830, .55); const a0 = TL.SMOKE + .3;
    sub(c, t, a0, '“No disease, no curse reaches him', 580, { font: 'italic 46px Marcellus', spacing: 0 });
    sub(c, t, a0 + .15, 'whom the healing guggulu’s scent reaches.”', 640, { font: 'italic 46px Marcellus', spacing: 0 });
    sub(c, t, a0 + .4, 'ATHARVA VEDA 19.38.1', 730, { font: '700 30px "Space Mono"', col: GOLD, spacing: 4 });
  }
  capBand(c, .45);
} });
// ================= 6 · the Mahabharata: three kinds of dhoop (three leaf plates) =================
const PL = AG.plates, PZ = [-.1, 0, .1];
SHOTS.push({ a: TL.MBH, b: TL.BEST, xf: .3, draw(c, u, t) {
  const f = t < TL.RESINS ? 1 : t < TL.WOODS - .1 ? 0 : t < TL.MIX - .1 ? 1 : 2;
  const fz = kf(t, [[TL.MBH, 0], [TL.RESINS, 0], [TL.RESINS + .5, PZ[0]], [TL.WOODS - .1, PZ[0]], [TL.WOODS + .4, PZ[1]], [TL.MIX - .1, PZ[1]], [TL.MIX + .4, PZ[2]]], easeIO);
  const wide = 1 - R_(t, TL.THREE + .3, TL.RESINS + .4);
  const C = { pos: [PL[0] + .02, lerp(.19, .42, wide), fz + lerp(.22, .4, wide)], at: [PL[0], .01, fz], fov: 32 };
  table(c, t, C, { stick: false, plates: true }, { ap: lerp(1, .4, wide), light: [PL[0], .02, fz], lo: { angle: .55 } });
  tag(c, t, TL.MBHW - .1, TL.CHARAKA, 'MAHABHARATA · ANUSHASANA 98');
  if (t > TL.THREE - .1 && t < TL.RESINS + .2) { band(c, 500, 760, .5); big(c, t, TL.THREE - .1, '3 KINDS OF DHOOP', 620, { maxW: 900 }); }
  const L = [['RESINS', TL.RESINS], ['FRAGRANT WOODS', TL.WOODS], ['HAND-MADE MIXES', TL.MIX]];
  L.forEach(([s, a], i) => { if (t > a - .05 && i === f) { band(c, 520, 760, .45); big(c, t, a - .05, s, 610, { font: '400 104px Anton', maxW: 900 }); sub(c, t, a + .1, ['1', '2', '3'][i] + ' OF 3', 705, { col: GOLD }); } });
  capBand(c, .45);
} });
// ================= 7 · the best resin? guggul =================
SHOTS.push({ a: TL.BEST, b: TL.CHARAKA, xf: .25, draw(c, u, t) {
  const k = easeIO(clamp(u / (TL.CHARAKA - TL.BEST))), C = { pos: [PL[0] + .02, lerp(.16, .13, k), PZ[0] + lerp(.2, .16, k)], at: [PL[0], .012, PZ[0]], fov: 30 };
  table(c, t, C, { stick: false, plates: true }, { ap: 1.2, light: [PL[0], .02, PZ[0]], lo: { k: 6 + 4 * seg(t, TL.GUGGUL2 - .1, TL.GUGGUL2 + .3) } });
  tag(c, t, TL.BEST - .1, TL.CHARAKA, 'MAHABHARATA · ANUSHASANA 98');
  if (t > TL.GUGGUL2 - .1) { flashAt(c, t, TL.GUGGUL2 - .1, .35, '#FFE0A0', 6); sticker(c, t, TL.GUGGUL2 - .1, 'BEST: GUGGUL', 540, 620, { size: 80, col: '#B8521A' }); }
  capBand(c, .45);
} });
// ================= 8 · ~2,000 years ago, Charaka (a reed on a grinding stone, herbs, paste) =================
const wickCam = (k, o = {}) => ({ pos: [SIL[0] + lerp(.1, .06, k), lerp(.34, .3, k), lerp(.42, .36, k)], at: [SIL[0], .03, 0], fov: 32, ...o });
SHOTS.push({ a: TL.CHARAKA, b: TL.REED, xf: .35, draw(c, u, t) {
  const k = easeIO(clamp(u / (TL.REED - TL.CHARAKA))), C = wickCam(k * .4);
  table(c, t, C, { stick: false, sil: true, wrap: 0, dry: 0, pull: 0 }, { ap: .8, light: [SIL[0], .04, 0], lo: { angle: .45 } });
  tag(c, t, TL.CHARAKA, TL.VARTI, 'CHARAKA SAMHITA · SUTRA 5.23–24');
  if (t > TL.CHARAKAW - .1) { band(c, 510, 800, .55); big(c, t, TL.CHARAKAW - .1, 'CHARAKA', 610, { font: '900 100px Cinzel', spacing: 10 }); sub(c, t, TL.CHARAKAW + .2, 'AYURVEDA · ~2,000 YEARS AGO', 710); }
  capBand(c, .45);
} });
// ================= 9 · herb paste smeared on a reed =================
SHOTS.push({ a: TL.REED, b: TL.DRY, xf: .25, draw(c, u, t) {
  const k = easeIO(clamp(u / (TL.DRY - TL.REED))), C = wickCam(.4 + .6 * k);
  table(c, t, C, { stick: false, sil: true, wrap: R_(t, TL.REED + .3, TL.DRY + .1), dry: 0, pull: 0 }, { ap: .9, light: [SIL[0], .04, 0] });
  callout(c, t, TL.REEDW - .2, TW.loc(TW.D, [.105, .041, 0]), 'REED', 170, 40);
  tag(c, t, TL.CHARAKA, TL.VARTI, 'CHARAKA SAMHITA · SUTRA 5.23–24');
  capBand(c, .45);
} });
// ================= 10 · left to dry (the light sweeps: hours pass) =================
SHOTS.push({ a: TL.DRY, b: TL.THEN, xf: .2, draw(c, u, t) {
  const k = clamp(u / (TL.THEN - TL.DRY)), C = wickCam(1);
  table(c, t, C, { stick: false, sil: true, wrap: 1, dry: k, pull: 0 }, { ap: .9, light: [SIL[0], .04, 0], lo: { kx: lerp(-.6, .6, k), kz: .35, col: mixCol('#FFE0B0', '#FFB070', k) } });
  sub(c, t, TL.DRY, 'DRIED', 620, { font: '400 90px Anton', col: GOLD, spacing: 8 });
  tag(c, t, TL.CHARAKA, TL.VARTI, 'CHARAKA SAMHITA · SUTRA 5.23–24');
  capBand(c, .45);
} });
// ================= 11 · and then, the reed was PULLED OUT =================
SHOTS.push({ a: TL.THEN, b: TL.LIT, xf: .2, draw(c, u, t) {
  const k = easeIO(clamp(u / (TL.LIT - TL.THEN))), pull = easeIO(seg(t, TL.PULLED - .35, TL.PULLED + .7));
  const F0 = TW.loc(TW.D, [.07, .041, 0]), C = { pos: [F0[0] + lerp(.12, .1, k), lerp(.12, .1, k), F0[2] + lerp(.2, .16, k)], at: [F0[0] - .01, .04, F0[2] - .03], fov: 34 };
  table(c, t, C, { stick: false, sil: true, wrap: 1, dry: 1, pull }, { ap: 1.1, light: F0, focus: dist(C.pos, F0) });
  flashAt(c, t, TL.PULLED + .2, .25, '#FFF0D0', 6);
  if (t > TL.PULLED + .5) { band(c, 500, 800, .55); big(c, t, TL.PULLED + .5, 'निगर्भा', 610, { font: '400 120px "Tiro Devanagari Sanskrit"', spacing: 0 }); sub(c, t, TL.PULLED + .7, '“WITH ITS CORE TAKEN OUT”', 715); }
  tag(c, t, TL.CHARAKA, TL.VARTI, 'CHARAKA SAMHITA · SUTRA 5.23–24');
  capBand(c, .45);
} });
// ================= 12 · only the hollow wick was lit, as medicine, breathed in through a pipe =================
SHOTS.push({ a: TL.LIT, b: TL.VARTI, xf: .3, draw(c, u, t) {
  const k = easeIO(clamp(u / (TL.VARTI - TL.LIT))), C = { pos: [SIL[0] + lerp(.24, .2, k), lerp(.12, .11, k), lerp(.36, .32, k)], at: [SIL[0] - .03, -.005, -.1], fov: 34 };
  table(c, t, C, { stick: false, sil: true, wrap: 1, dry: 1, pull: 1, reed: false, pipe: true, burn: R_(t, TL.LIT, TL.LIT + .6), ember: WTIP, emberK: .05 }, { ap: .8, light: [SIL[0], .04, 0], focus: dist(C.pos, SIL) });
  smokeWisp(c, WTIP, t, { h: .25, strands: 2, seed: 11, a: .5, w: 2.6, k: R_(t, TL.LIT + .2, TL.LIT + 1) });
  if (t > TL.MEDICINE - .1 && t < TL.PIPE0 + .8) { band(c, 500, 790, .5 * (1 - seg(t, TL.PIPE0 + .6, TL.PIPE0 + .8))); big(c, t, TL.MEDICINE - .1, 'MEDICINE', 605, { font: '400 120px Anton', t1: TL.PIPE0 + .8 }); sub(c, t, TL.MEDICINE + .1, 'DHUMAPANA · MEDICINAL SMOKE, NOT PUJA', 705, { t1: TL.PIPE0 + .8 }); }
  callout(c, t, TL.PIPE0 + .9, TW.loc(TW.D, [-.17, .045, 0]), 'PIPE', -160, 80, { font: '700 54px Oswald' });
  tag(c, t, TL.CHARAKA, TL.VARTI, 'CHARAKA SAMHITA · SUTRA 5.23–24');
  capBand(c, .45);
} });
// ================= 13 · later texts: dhupavarti… with NO stick inside =================
const VX = AG.varti;
function crossSection(c, t, t0) {
  if (t < t0) return; band(c, 440, 880, .82);
  const k = popK(t - t0), dot = (x, label, core) => {
    c.save(); c.translate(x, 650); c.scale(k, k); c.globalAlpha = clamp(k);
    c.scale(1.4, 1.4); c.fillStyle = '#3A2418'; c.beginPath(); c.arc(0, 0, 70, 0, TAU); c.fill(); c.strokeStyle = '#E8C890'; c.lineWidth = 4; c.stroke();
    for (let i = 0; i < 70; i++) { const a = hash(i) * TAU, r = Math.sqrt(hash(i + 50)) * 64; c.fillStyle = hash(i + 9) > .5 ? '#5A3A24' : '#1E120A'; c.fillRect(Math.cos(a) * r, Math.sin(a) * r, 4, 4); }
    if (core) { c.fillStyle = '#D6B070'; c.beginPath(); c.arc(0, 0, 26, 0, TAU); c.fill(); }
    c.restore();
    text(c, label, x, 800, '700 44px Oswald', CREAM, { pop: t - t0 - .1, spacing: 4, glow: ['rgba(0,0,0,.9)', 14] });
  };
  dot(330, 'AGARBATTI', true); dot(750, 'DHUPAVARTI', false);
  sub(c, t, t0 + .2, 'BAMBOO', 640, { x: 330, font: '700 30px Oswald', col: '#2A1808', spacing: 2 });
  if (t > t0 + .3) sticker(c, t, t0 + .3, 'NO STICK', 750, 520, { size: 46, col: '#B8521A', rot: .06 });
}
SHOTS.push({ a: TL.VARTI, b: TL.BAMBOO, xf: .35, draw(c, u, t) {
  const k = easeIO(clamp(u / (TL.BAMBOO - TL.VARTI))), C = { pos: [VX[0] + lerp(.09, .06, k), lerp(.17, .2, k), lerp(.46, .38, k)], at: [VX[0], lerp(.1, .12, k), 0], fov: 32 };
  table(c, t, C, { stick: false, varti: true, ember: [VX[0], .15, 0], emberK: .015 }, { ap: .9, light: [VX[0], .09, 0], focus: dist(C.pos, [VX[0], .1, 0]) });
  TW.VARTI_TIPS.forEach(({ g, h }, i) => { const p = V3(0, h + .012, 0); g.localToWorld(p); smokeWisp(c, p.toArray(), t + i * .7, { h: .22, strands: 1, seed: 20 + i, a: .45, w: 2 }); });
  if (t < TL.NO - .1 && t > TL.DHUPAVARTI - .1) { band(c, 500, 800, .5); big(c, t, TL.DHUPAVARTI - .1, 'DHUPAVARTI', 605, { font: '900 96px Cinzel', spacing: 6 }); sub(c, t, TL.DHUPAVARTI + .1, 'धूपवर्ती · INCENSE STICKS', 710); }
  crossSection(c, t, TL.NO - .1);
  tag(c, t, TL.VARTI, TL.BAMBOO, 'OLD PERFUMERY TEXTS');
  capBand(c, .45);
} });
// ================= 14 · late 1800s: paste rolled onto a thin bamboo stick =================
const FB = AG.board;
SHOTS.push({ a: TL.BAMBOO, b: TL.TOOK, xf: .35, draw(c, u, t) {
  const k = easeIO(clamp(u / (TL.TOOK - TL.BAMBOO))), C = { pos: [FB[0] + lerp(.06, .04, k), lerp(.22, .17, k), lerp(.27, .21, k)], at: [FB[0], .015, .01], fov: 32 };
  table(c, t, C, { stick: false, board: true, roll: R_(t, TL.ROLLED, TL.BAMBOOW + .4), many: 0 }, { ap: .9, light: [FB[0], .02, 0] });
  if (t > TL.Y1800 - .1 && t < TL.BAMBOOW - .2) { band(c, 500, 760, .5); big(c, t, TL.Y1800 - .1, 'LATE 1800s', 615); }
  callout(c, t, TL.BAMBOOW - .15, TW.loc(TW.F, [-.095, .0175, 0]), 'BAMBOO', -170, -60);
  capBand(c, .45);
} });
// ================= 15 · easy to hold, easy to make… and it took over (a cup fills with sticks) =================
SHOTS.push({ a: TL.TOOK, b: TL.Y1900, xf: .3, draw(c, u, t) {
  const k = easeIO(clamp(u / (TL.Y1900 - TL.TOOK))), cup = TW.loc(TW.F, [-.07, .13, -.07]), C = { pos: [cup[0] + lerp(.06, .1, k), lerp(.22, .26, k), cup[2] + lerp(.42, .56, k)], at: [cup[0], lerp(.13, .14, k), cup[2]], fov: 34 };
  table(c, t, C, { stick: false, board: true, roll: 1, many: 1 + 259 * easeIn(seg(t, TL.TOOK + .2, TL.OVER + .6)) }, { ap: .8, light: cup, lo: { angle: .5, k: 9 }, focus: dist(C.pos, cup), ex: 1.2 });
  capBand(c, .45);
} });
// ================= 16 · by the 1900s, Mysore and Bangalore made it an industry (the drying yard) =================
SHOTS.push({ a: TL.Y1900, b: TL.NAME, xf: .35, draw(c, u, t) {
  const k = easeIO(clamp(u / (TL.NAME - TL.Y1900))), C = { pos: [lerp(-1.05, -1.3, k), lerp(.78, 1.15, k), lerp(.5, 1.0, k)], at: [lerp(-.1, .3, k), .5, lerp(-.2, -1.6, k)], fov: 42 };
  CAM3.near = .02; CAM3.far = 200;
  render3(c, YW.scene, cam3(C), { exposure: 1.05, fx: lens(lerp(1.1, 2.6, k), G_SUN, { ap: .5, bloom: .05, sat: 1.08 }) });
  if (t > TL.MYSORE - .15) { band(c, 480, 790, .55); big(c, t, TL.MYSORE - .15, 'MYSORE · BANGALORE', 600, { font: '400 100px Anton', maxW: 960 }); sub(c, t, TL.MYSORE + .2, 'AN INDUSTRY BY THE 1900s', 700); }
  capBand(c, .45);
} });
// ================= 17 · its name still remembers: AGAR (agarwood) + BATTI (varti, a wick) =================
SHOTS.push({ a: TL.NAME, b: TL.ALIVE, xf: .4, draw(c, u, t) {
  const k = easeIO(clamp(u / (TL.ALIVE - TL.NAME))), C = { pos: [lerp(-.06, -.01, k), lerp(.12, .15, k), lerp(.38, .44, k)], at: [-.02, lerp(.1, .12, k), .01], fov: 34 };
  table(c, t, C, { stick: true, chip: true, ember: TIP, emberK: .05, bokehK: HOOK_LIT.bokehK }, { ap: 1.2, ex: HOOK_LIT.ex, light: [-.02, .08, .02], lo: HOOK_LIT.lo, focus: dist(C.pos, [-.02, .08, .02]) });
  wispStick(c, t);
  if (t > TL.AGAR - .1) {
    band(c, 470, 800, .55);
    big(c, t, TL.AGAR - .1, 'AGAR', 590, { x: 320, font: '400 140px Anton' }); sub(c, t, TL.AGAR + .15, 'AGARU · AGARWOOD', 700, { x: 320, font: '600 34px Oswald', spacing: 3 });
    if (t > TL.BATTI - .1) { big(c, t, TL.BATTI - .1, 'BATTI', 590, { x: 770, font: '400 140px Anton', col: CREAM, glow: ['rgba(0,0,0,.8)', 24] }); sub(c, t, TL.VARTIW, 'VARTI · A WICK', 700, { x: 770, font: '600 34px Oswald', spacing: 3 }); }
    text(c, '+', 545, 590, '400 90px Anton', CREAM, { pop: t - TL.BATTI + .2, glow: ['rgba(0,0,0,.8)', 16] });
  }
  callout(c, t, TL.AGAR + .3, [-.055, .006, .035], 'AGARWOOD', 60, 160, { t1: TL.BATTI - .1, w: 110 });
  capBand(c, .45);
} });
// ================= 18 · the old ways never left: dhuno, sambrani, guggul dhoop =================
const OLD = [['dhunuchi', TL.DHUNO, 'DHUNO', 'BENGAL · THE DHUNUCHI'], ['sambrani', TL.SAMBRANI, 'SAMBRANI', 'THE SOUTH'], ['guggul', TL.GUGGUL3, 'GUGGUL DHOOP', 'THE NORTH']];
function oldSmoke(c, t, k = 1) {
  smokeBillow(c, TW.smokeTip.dhunuchi, t, { n: 26, h: .42, r: .07, a: 1.2 * k, seed: 4 });
  smokeBillow(c, TW.smokeTip.sambrani, t + 1, { n: 20, h: .38, r: .06, a: 1 * k, seed: 8 });
  smokeWisp(c, TW.smokeTip.guggul, t, { h: .32, strands: 2, seed: 13, a: .5 * k, w: 3 });
  smokeBillow(c, TW.smokeTip.guggul, t + 2, { n: 10, h: .3, r: .04, a: .6 * k, seed: 12 });
}
SHOTS.push({ a: TL.ALIVE, b: TL.ASK, xf: .35, draw(c, u, t) {
  const i = t < TL.DHUNO - .3 ? -1 : t < TL.SAMBRANI - .3 ? 0 : t < TL.GUGGUL3 - .3 ? 1 : 2;
  const MID = [-.07, 0, -.02], P = kf(t, [[TL.ALIVE, MID], [TL.DHUNO - .3, MID], [TL.DHUNO + .2, AG.dhunuchi], [TL.SAMBRANI - .3, AG.dhunuchi], [TL.SAMBRANI + .2, AG.sambrani], [TL.GUGGUL3 - .3, AG.sambrani], [TL.GUGGUL3 + .2, AG.guggul]], easeIO);
  const wide = 1 - R_(t, TL.DHUNO - .5, TL.DHUNO + .1);
  const C = { pos: [P[0] + .03, lerp(.24, .4, wide), P[2] + lerp(.36, .66, wide)], at: [P[0], lerp(.08, .09, wide), P[2]], fov: lerp(32, 40, wide) };
  table(c, t, C, { stick: false, old: true, ember: [P[0], .08, P[2]], emberK: .08 }, { ap: lerp(.9, .4, wide), g: G_OLD, light: [P[0], .06, P[2]], lo: { angle: .6 }, focus: dist(C.pos, [P[0], .07, P[2]]) });
  oldSmoke(c, t);
  if (i >= 0) { const [, a, name, where] = OLD[i]; band(c, 480, 760, .5); big(c, t, a - .1, name, 590, { font: '400 110px Anton', maxW: 900 }); sub(c, t, a + .1, where, 690); }
  capBand(c, .45);
} });
// ================= 19 · so what did YOUR family burn? (all four in a row) =================
SHOTS.push({ a: TL.ASK, b: TL.NEXT, xf: .4, draw(c, u, t) {
  const k = easeIO(clamp(u / (TL.NEXT - TL.ASK))), C = { pos: [lerp(-.07, -.06, k), lerp(.46, .42, k), lerp(.74, .68, k)], at: [-.06, .07, -.03], fov: 42 };
  table(c, t, C, { stick: true, old: true, ember: [-.05, .08, 0], emberK: .08 }, { ap: .35, g: G_OLD, light: [-.05, .06, -.02], lo: { angle: .7, k: 7 } });
  oldSmoke(c, t, .8); wispStick(c, t, { k: .9 });
  const S = [[TL.K_DHOOP, 'DHOOP', AG.guggul, '#B8521A'], [TL.K_DHUNO, 'DHUNO', AG.dhunuchi, '#C8281E'], [TL.K_SAMB, 'SAMBRANI', AG.sambrani, '#2E5F5A'], [TL.K_AGB, 'AGARBATTI', AG.stick, '#7A3A8A']];
  S.forEach(([a, s, p, col], i) => { if (t > a - .1) { const [x, y] = toScreen3([p[0], .25, p[2]]); sticker(c, t, a - .1, s, [330, 250, 800, 720][i], [620, 520, 520, 620][i], { size: 50, col, rot: (i % 2 ? .05 : -.05) }); } });
  if (t > TL.STATE - .1) sticker(c, t, TL.STATE - .1, '+ YOUR STATE', 540, 960, { size: 66, col: '#F15A24', rot: -.03 });
  capBand(c, .45);
} });
// ================= 20 · Part 2: what's REALLY inside today's agarbatti =================
SHOTS.push({ a: TL.NEXT, b: TL.CARD, xf: .4, draw(c, u, t) {
  const k = easeIO(clamp(u / (TL.CARD - TL.NEXT))), C = { pos: [lerp(.06, .04, k), lerp(.19, .2, k), lerp(.26, .2, k)], at: [0, lerp(.17, .18, k), 0], fov: 32 };
  table(c, t, C, { stick: true, ember: TIP, emberK: .05, bokehK: HOOK_LIT.bokehK }, { ap: HOOK_LIT.ap, ex: HOOK_LIT.ex, light: [0, .16, 0], lo: HOOK_LIT.lo });
  wispStick(c, t);
  band(c, 470, 800, .55);
  big(c, t, TL.NEXT + .1, 'PART 2', 580, { font: '400 120px Anton', col: CREAM, glow: ['rgba(0,0,0,.8)', 24] });
  sub(c, t, TL.REALLY - .1, 'WHAT’S REALLY INSIDE?', 690, { font: '400 72px Anton', col: GOLD, spacing: 4 });
  capBand(c, .45);
} });
// ================= 21 · the card =================
SHOTS.push({ a: TL.CARD, b: TL.END + 1, xf: .3, draw(c, u, t) {
  rkCardCine(c, u, t, { title: 'MEET OUR GODS', line: 'Picture books of our gods, for kids', price: 'The Navadurga Set is out now', note: 'Link in bio' });
} });
