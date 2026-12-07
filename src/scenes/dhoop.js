// dhoop.js: ad 133, Agarbatti Part 2 × Ganga Sutra (collab, paid partnership). "STOP lighting this in your mandir… until
// you know what's inside." Inside a typical (dipped) agarbatti: a bamboo stick, charcoal and jigat glue, dipped in
// perfume (DC-MSME project profile); BIS IS 19412:2025 bars 5 insecticides and 3 fragrance chemicals; "never burn
// bamboo" is a folk belief (no verse found: we ask for it); Charaka's wick had its reed pulled out (Part 1); the Vedic
// fire's ground smeared with gomaya (Shatapatha Brahmana); guggul still burnt on dung cakes; then Ganga Sutra's cow-dung
// dhoopbatti, made by rural women at the Ganga ghat (an NGO), a sale on their website, DM @ganga_sutra_. See STORYBOARD.md.
LOOK.bloom = .02; LOOK.grain = .06; LOOK.vignette = .7;
Object.assign(CAP, { font: 'Oswald', weight: 600, size: 56, maxW: 900, x: 540, gold: '#FFC65A', lit: '#FFF6E6', dim: .3 });
const CAPY = 1330;
const capSize = (k) => k.size ?? (Math.max(...k.text.split('|').map(l => l.replace(/[*]/g, '').trim().length)) > 34 ? 50 : undefined);
VO.caps.forEach((k, i) => say(i ? k.a : -1, k.b, k.text, { at: i ? k.at : k.at.map(() => -1), y: k.y ?? CAPY, size: capSize(k) }));

const TW = tableWorld3(), DW = dhoopWorld(TW);
const GOLD = '#F4C46A', CREAM = '#FFF3DC', RED = '#C8281E';
const R_ = (t, a, b) => easeIO(seg(t, a, b));
const flashAt = (c, t, t0, a = .7, col = '#FFE2B0', d = 5) => { if (t >= t0) flash(c, a * Math.exp(-(t - t0) * d), col); };
function band(c, y0, y1, a = .5) {
  if (a <= .01) return; const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.3, `rgba(4,2,2,${a})`); g.addColorStop(.7, `rgba(4,2,2,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0);
}
const capBand = (c, a = .42) => band(c, 1180, 1480, a);

// ---------- the lens, the camera (as in ad 132) ----------
const G_WARM = { sh: '#140A10', hi: '#FFC890', split: .16, contrast: 1.1 }, G_OLD = { sh: '#1A0E08', hi: '#FFB870', split: .22, contrast: 1.12 };
const lens = (focus, g = G_WARM, o = {}) => ({ dof: { focus, aperture: (o.ap ?? 1) * 22, max: 40, nearK: .7 }, bloom: { k: o.bloom ?? .08, thresh: 1.5, knee: .6, radius: 1 }, ca: .0012,
  grade: { contrast: g.contrast, sat: o.sat ?? 1.06, temp: 0, tint: 0, lift: 0, gamma: 1, gain: o.gain ?? 1, shadows: g.sh, highlights: g.hi, split: g.split } });
const cam = (o) => { CAM3.near = o.near ?? .004; CAM3.far = o.far ?? 30; return cam3(o); };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// a shot on the table: aim the light, set the props (the dhoop's stand turns its logo to the lens), render
function table(c, t, C, set, o = {}) {
  TW.light(o.light || C.at, o.lo || {}); TW.set(t, set); DW.set(t, set); xray3(TW, set.xray || 0);
  DW.stand.rotation.y = Math.atan2(C.pos[0] - DH[0], C.pos[2] - DH[2]) + (o.turn || 0);
  render3(c, TW.scene, cam(C), { exposure: o.ex ?? 1, fx: lens(o.focus ?? dist(C.pos, C.at), o.g || G_WARM, o) });
}
function callout(c, t, t0, p, txt, dx, dy, o = {}) {
  if (t < t0 || (o.t1 && t > o.t1)) return; const [x, y, z] = toScreen3(p); if (z > 1) return;
  const k = R_(t, t0, t0 + .35), a = o.t1 ? 1 - seg(t, o.t1 - .2, o.t1) : 1;
  c.save(); c.globalAlpha = a; c.strokeStyle = 'rgba(255,230,190,.85)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + dx * k, y + dy * k); c.stroke();
  c.fillStyle = '#FFE6B8'; c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); c.restore();
  if (k > .7 && o.box) { const tx = x + dx + (dx > 0 ? 1 : -1) * (o.w ?? 0), ty = y + dy + (o.sub ? 16 : -4), kk = popK(t - t0 - .25); c.save(); c.globalAlpha = a * clamp(kk); c.fillStyle = 'rgba(8,5,3,.8)'; c.beginPath(); c.roundRect(tx - o.box / 2, ty - (o.sub ? 52 : 36), o.box, o.sub ? 108 : 72, 14); c.fill(); c.restore(); }
  if (k > .7) { c.save(); c.globalAlpha = a; text(c, txt, x + dx + (dx > 0 ? 1 : -1) * (o.w ?? 0), y + dy - 4, o.font || '700 46px Oswald', o.col || CREAM, { pop: t - t0 - .25, glow: ['rgba(0,0,0,.95)', 18], spacing: 2 }); if (o.sub) text(c, o.sub, x + dx + (dx > 0 ? 1 : -1) * (o.w ?? 0), y + dy + 42, 'italic 34px Marcellus', '#FFD9A0', { pop: t - t0 - .35, glow: ['rgba(0,0,0,.95)', 14] }); c.restore(); }
}
const big = (c, t, t0, txt, y, o = {}) => { if (t < t0 || (o.t1 && t > o.t1)) return; c.save(); c.globalAlpha = o.t1 ? 1 - seg(t, o.t1 - .2, o.t1) : 1; text(c, txt, o.x ?? 540, y, o.font || '400 130px Anton', o.col || GOLD, { pop: t - t0, spacing: o.spacing ?? 6, glow: o.glow || ['rgba(255,140,40,.45)', 30], maxW: o.maxW ?? 980 }); c.restore(); };
const sub = (c, t, t0, txt, y, o = {}) => { if (t < t0 || (o.t1 && t > o.t1)) return; c.save(); c.globalAlpha = (o.t1 ? 1 - seg(t, o.t1 - .2, o.t1) : 1) * (o.a ?? 1); text(c, txt, o.x ?? 540, y, o.font || '600 40px Oswald', o.col || CREAM, { pop: t - t0, spacing: o.spacing ?? 5, glow: ['rgba(0,0,0,.95)', 18], maxW: o.maxW ?? 980 }); c.restore(); };
const tag = (c, t, t0, t1, txt, col = JCOL.gold) => cornerTag(c, t, t0, t1, txt, col);
// a pill (a website, a handle)
function pill(c, t, t0, txt, x, y, o = {}) {
  if (t < t0 || (o.t1 && t > o.t1)) return; const k = popK(t - t0) * (1 + .03 * Math.max(0, Math.sin(t * 5))), fs = o.size ?? 50;
  c.save(); c.font = `700 ${fs}px Poppins`; const w = c.measureText(txt).width + fs * 1.4, h = fs * 1.7; c.restore();
  if (k > .01) { c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = o.col || '#F15A24'; c.shadowColor = 'rgba(241,90,36,.55)'; c.shadowBlur = 30; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h / 2); c.fill(); c.restore(); }
  text(c, txt, x, y + 3, `700 ${fs}px Poppins`, '#FFFFFF', { pop: t - t0 });
}

const TIP = [0, STICK_TOP + .002, 0];
const HOOK_LIT = { ex: 1.12, bokehK: 2.4, ap: 1.8, lo: { wall: 2.6, wallR: 1.05, wx: .02, wy: .22, k: 6.5, fill: .3 } };
const wispStick = (c, t, o = {}) => smokeWisp(c, TIP, t, { h: .34, strands: 3, seed: 2, a: .55, w: 2.4, ...o });
const wispDhoop = (c, t, o = {}) => smokeWisp(c, DH_TIP, t, { h: .4, strands: 3, seed: 5, a: .62, w: 3.4, drift: [.03, -.03], ...o });

// ================= 1 · the hook: one agarbatti burning (frame 0 finished: the caption, STOP, PART 2) =================
SHOTS.push({ a: 0, b: TL.BETTER, draw(c, u, t) {
  const k = easeIO(clamp(t / TL.BETTER)), C = { pos: [lerp(.09, .06, k), lerp(.17, .2, k), lerp(.46, .32, k)], at: [0, lerp(.15, .175, k), 0], fov: 32 };
  table(c, t, C, { stick: true, ember: TIP, emberK: .05, bokehK: HOOK_LIT.bokehK }, { ap: HOOK_LIT.ap, ex: HOOK_LIT.ex, focus: dist(C.pos, [0, .2, 0]), lo: HOOK_LIT.lo });
  wispStick(c, t, { w: 3, a: .7 });
  sticker(c, t, -1, 'STOP', 540, 860, { size: 130, col: RED, rot: -.06 });
  if (t > TL.INSIDE - .1) sticker(c, t, TL.INSIDE - .1, 'WHAT’S INSIDE?', 540, 1040, { size: 60, col: '#2A2A2A', rot: .04 });
  tag(c, t, -1, TL.BETTER, 'AGARBATTI · PART 2');
  capBand(c, .45);
} });
// ================= 2 · there's a better way, and it's far older (the dhoop on its Ganga Sutra stand) =================
SHOTS.push({ a: TL.BETTER, b: TL.OPEN, xf: .25, draw(c, u, t) {
  const k = R_(t, TL.BETTER, TL.BETTER + 1.6);
  const C = { pos: [lerp(.06, DH[0] + .14, k), lerp(.2, .1, k), lerp(.32, DH[2] + .66, k)], at: [lerp(0, DH[0], k), lerp(.175, .03, k), lerp(0, DH[2], k)], fov: 32 };
  table(c, t, C, { stick: true, ember: DH_TIP, emberK: .05, bokehK: HOOK_LIT.bokehK }, { ap: lerp(HOOK_LIT.ap, 1, k), ex: HOOK_LIT.ex, light: [lerp(0, DH[0], k), .08, DH[2]], lo: HOOK_LIT.lo, focus: dist(C.pos, [lerp(0, DH[0], k), lerp(.2, .05, k), DH[2]]) });
  wispStick(c, t, { k: 1 - .6 * k }); wispDhoop(c, t, { k: R_(t, TL.BETTER + .2, TL.BETTER + 1) });
  if (t > TL.OLDER - .1) { band(c, 470, 720, .5); big(c, t, TL.OLDER - .1, 'DHOOP', 560, { font: '400 120px Anton' }); sub(c, t, TL.OLDER + .1, 'NO BAMBOO INSIDE', 655); }
  callout(c, t, TL.BETTER + 1.4, [DH[0] + .02, DH_STAND * .5, DH[2] + .01], 'GANGA SUTRA', 170, -170, { font: '700 54px Oswald', col: GOLD, sub: 'cow-dung dhoop', box: 330, w: 40 });
  capBand(c, .45);
} });
// ================= 3 · crack open a typical agarbatti (x-ray: bamboo, charcoal + glue, dipped in perfume) =================
SHOTS.push({ a: TL.OPEN, b: TL.SMOKE, xf: .25, draw(c, u, t) {
  const k = R_(t, TL.OPEN, TL.PERFUME + .6), C = { pos: [lerp(.075, .06, k), lerp(.2, .1, k), lerp(.3, .2, k)], at: [0, lerp(.17, .1, k), 0], fov: 32 };
  const xr = R_(t, TL.CRACK, TL.CRACK + .9) * (1 - R_(t, TL.DIPPED - .2, TL.DIPPED + .4));
  table(c, t, C, { stick: true, ember: TIP, emberK: .05, bokehK: HOOK_LIT.bokehK, xray: xr }, { ap: HOOK_LIT.ap, ex: HOOK_LIT.ex, light: [0, lerp(.16, .1, k), 0], lo: HOOK_LIT.lo, focus: dist(C.pos, [0, lerp(.18, .1, k), 0]) });
  wispStick(c, t);
  if (xr > 0) flash(c, .08 * xr, '#6AB8FF');   // the scan's cool cast
  if (t > TL.CRACK - .1 && t < TL.DIPPED - .2) { band(c, 470, 640, .5 * (1 - seg(t, TL.DIPPED - .4, TL.DIPPED - .2))); sub(c, t, TL.CRACK - .1, 'INSIDE A TYPICAL AGARBATTI', 555, { font: '400 64px Anton', col: GOLD, spacing: 3, t1: TL.DIPPED - .2 }); }
  callout(c, t, TL.BAMBOO1 - .1, [.0011, C.at[1] + .004, 0], 'BAMBOO STICK', 170, -40, { w: 120, t1: TL.DIPPED });
  callout(c, t, TL.CHARCOAL - .1, [-.0025, C.at[1] + .016, .001], 'CHARCOAL', -170, -60, { w: 100, sub: '+ jigat glue', t1: TL.DIPPED });
  if (t > TL.DIPPED - .1) { band(c, 500, 800, .55); big(c, t, TL.PERFUME - .1, 'PERFUME', 610, { font: '400 120px Anton', col: '#E8A0FF', glow: ['rgba(200,90,255,.5)', 30] }); sub(c, t, TL.DIPPED - .1, 'THE STICK IS DIPPED IN', 715, { a: .9 }); }
  tag(c, t, TL.CRACK - .1, TL.SMOKE, 'HOW IT’S MADE · DC-MSME PROFILE', JCOL.teal);
  capBand(c, .45);
} });
// ================= 4 · what the smoke carries: 4× a cigarette's particles, benzene, a lab study, the 2025 standard =================
SHOTS.push({ a: TL.SMOKE, b: TL.BAMBOO, xf: .3, draw(c, u, t) {
  const k = easeIO(clamp(u / (TL.BAMBOO - TL.SMOKE))), C = { pos: [lerp(.05, .03, k), lerp(.27, .3, k), lerp(.36, .26, k)], at: [0, lerp(.26, .29, k), 0], fov: 34 };
  table(c, t, C, { stick: true, ember: TIP, emberK: .05, bokehK: 2 }, { ap: 1.4, ex: .95, light: [0, .2, 0], lo: HOOK_LIT.lo, focus: dist(C.pos, [0, .27, 0]) });
  wispStick(c, t, { h: .5, strands: 4, a: .85, w: 3.6 }); smokeBillow(c, [0, STICK_TOP + .03, 0], t, { n: 22, h: .3, r: .05, a: .55, seed: 9 });
  band(c, 470, 1000, .6);
  const seg4 = [[TL.X4 - .15, TL.BENZENE - .15], [TL.BENZENE - .15, TL.LAB], [TL.LAB, TL.STD], [TL.STD, TL.BAMBOO + 1]];
  const on = (i) => t > seg4[i][0] && t < seg4[i][1];
  if (on(0)) { big(c, t, seg4[0][0], '4×', 640, { font: '400 260px Anton', col: '#FF7A5A', glow: ['rgba(255,80,40,.5)', 40] }); sub(c, t, TL.CIG - .2, 'THE PARTICLES OF A CIGARETTE', 820, { font: '400 58px Anton', spacing: 3 }); sub(c, t, TL.CIG, 'GRAM FOR GRAM', 890, { font: '600 36px Oswald', col: GOLD }); }
  if (on(1)) { big(c, t, seg4[1][0], 'BENZENE', 640, { font: '400 150px Anton', col: '#FF7A5A', glow: ['rgba(255,80,40,.5)', 40] }); sticker(c, t, TL.CANCER - .15, 'KNOWN CARCINOGEN', 540, 820, { size: 56, col: RED, rot: -.04 }); }
  if (on(2)) { big(c, t, seg4[2][0], 'MORE HARMFUL', 610, { font: '400 120px Anton', col: '#FF7A5A', glow: ['rgba(255,80,40,.5)', 40] }); sub(c, t, seg4[2][0] + .3, 'TO CELLS THAN CIGARETTE SMOKE', 730, { font: '400 54px Anton', spacing: 3 }); sub(c, t, seg4[2][0] + .5, 'IN A LAB TEST', 800, { font: '600 36px Oswald', col: GOLD }); }
  if (on(3)) { big(c, t, seg4[3][0], 'IS 19412 : 2025', 610, { font: '400 100px Anton', spacing: 4 }); sub(c, t, seg4[3][0] + .2, 'INDIA’S FIRST AGARBATTI STANDARD', 705, { font: '600 38px Oswald' }); if (t > TL.INSECT - .15) sticker(c, t, TL.INSECT - .15, 'INSECTICIDES BARRED', 540, 840, { size: 64, col: RED, rot: -.04 }); }
  if (t < TL.LAB) tag(c, t, TL.SMOKE, TL.LAB, 'LIN ET AL. 2008 · CLIN MOL ALLERGY', JCOL.teal);
  else if (t < TL.STD) tag(c, t, TL.LAB, TL.STD, 'ZHOU ET AL. 2015 · LAB STUDY', JCOL.teal);
  else tag(c, t, TL.STD, TL.BAMBOO, 'BIS · IS 19412:2025', JCOL.teal);
  capBand(c, .45);
} });
// ================= 5 · bamboo is VAMSHA, the family line: the mandap, the cradle, a family that keeps growing =================
SHOTS.push({ a: TL.BAMBOO, b: TL.HOMES - .1, xf: .3, draw(c, u, t) {
  const grow = easeIO(seg(t, TL.BAMBOO, TL.GROWING + .6)), k = easeIO(clamp(u / (TL.HOMES - TL.BAMBOO)));
  const C = { pos: [BAMB[0] + lerp(.16, .1, k), lerp(.05, .12, k), BAMB[2] + lerp(.5, .42, k)], at: [BAMB[0], lerp(.12, .3, k), BAMB[2]], fov: 40 };
  table(c, t, C, { stick: false, dhoop: false, grove: true, grow: .25 + .75 * grow, bokehK: 1.8 }, { ap: .7, light: [BAMB[0], .2, BAMB[2]], lo: { angle: .7, k: 8, wall: 1.4 }, focus: dist(C.pos, [BAMB[0], .2, BAMB[2]]) });
  if (t > TL.VAMSHA - .15 && t < TL.MANDAP - .2) { band(c, 470, 800, .55); big(c, t, TL.VAMSHA - .15, 'वंश', 590, { font: '400 160px "Tiro Devanagari Sanskrit"', spacing: 0 }); sub(c, t, TL.VAMSHA, 'VAMSHA · BAMBOO', 710, { t1: TL.VANSH - .1 }); if (t > TL.VANSH - .1) sub(c, t, TL.VANSH - .1, 'VANSH · YOUR FAMILY LINE', 710, { col: GOLD }); }
  if (t > TL.MANDAP - .15) sticker(c, t, TL.MANDAP - .15, 'WEDDING MANDAP', 330, 640, { size: 56, col: '#B8521A', rot: -.05 });
  if (t > TL.CRADLE - .15) sticker(c, t, TL.CRADLE - .15, 'CRADLE', 790, 780, { size: 60, col: '#2E5F5A', rot: .05 });
  if (t > TL.GROWING - .15) { band(c, 900, 1080, .5); sub(c, t, TL.GROWING - .15, 'A FAMILY THAT KEEPS GROWING', 990, { font: '400 58px Anton', col: GOLD, spacing: 3 }); }
  tag(c, t, TL.BAMBOO, TL.HOMES, 'SANSKRIT · वंश = BAMBOO = LINEAGE');
  capBand(c, .45);
} });
// ================= 5b · that's why, in so many homes, bamboo is NEVER BURNT =================
const FB = AG.board;
SHOTS.push({ a: TL.HOMES - .1, b: TL.RECIPE - .15, xf: .25, draw(c, u, t) {
  const k = easeIO(clamp(u / (TL.RECIPE - TL.HOMES))), C = { pos: [FB[0] + lerp(.07, .05, k), lerp(.2, .17, k), lerp(.27, .23, k)], at: [FB[0], .015, .01], fov: 32 };
  table(c, t, C, { stick: false, dhoop: false, board: true, roll: 0, many: 0 }, { ap: .9, light: [FB[0], .02, 0] });
  callout(c, t, TL.HOMES + .2, TW.loc(TW.F, [-.02, .0175, 0]), 'BAMBOO', -170, -90, { t1: TL.NEVER - .1 });
  if (t > TL.NEVER - .1) { flashAt(c, t, TL.NEVER - .1, .2, '#FFD0A0', 6); sticker(c, t, TL.NEVER - .1, 'NEVER BURNT', 540, 660, { size: 96, col: RED, rot: -.04 }); }
  tag(c, t, TL.HOMES, TL.RECIPE, 'FAMILY TRADITION');
  capBand(c, .45);
} });
// ================= 6 · but in Charaka's old recipe, the stick was PULLED OUT (Part 1's reed) =================
SHOTS.push({ a: TL.RECIPE - .15, b: TL.VEDIC, xf: .25, draw(c, u, t) {
  const k = easeIO(clamp(u / (TL.VEDIC - TL.RECIPE))), pull = easeIO(seg(t, TL.PULLED - .4, TL.PULLED + .5));
  const F0 = TW.loc(TW.D, [.07, .041, 0]), C = { pos: [F0[0] + lerp(.12, .1, k), lerp(.12, .1, k), F0[2] + lerp(.2, .16, k)], at: [F0[0] - .01, .04, F0[2] - .03], fov: 34 };
  table(c, t, C, { stick: false, dhoop: false, sil: true, wrap: 1, dry: 1, pull }, { ap: 1.1, light: F0, focus: dist(C.pos, F0) });
  if (t > TL.CHARAKA - .1 && t < TL.PULLED + .3) { band(c, 500, 760, .5); big(c, t, TL.CHARAKA - .1, 'CHARAKA', 600, { font: '900 100px Cinzel', spacing: 10, t1: TL.PULLED + .3 }); sub(c, t, TL.CHARAKA + .1, 'HIS SMOKE WICK · FROM PART 1', 700, { t1: TL.PULLED + .3 }); }
  flashAt(c, t, TL.PULLED + .2, .25, '#FFF0D0', 6);
  if (t > TL.PULLED + .3) { band(c, 500, 800, .55); big(c, t, TL.PULLED + .3, 'NO STICK', 610, { font: '400 120px Anton' }); sub(c, t, TL.PULLED + .45, '“WITH ITS CORE TAKEN OUT”', 715); }
  tag(c, t, TL.RECIPE - .15, TL.VEDIC, 'CHARAKA SAMHITA · SUTRA 5.24');
  capBand(c, .45);
} });
// ================= 7 · before the Vedic fire was lit, its ground was smeared with gomaya =================
SHOTS.push({ a: TL.VEDIC, b: TL.GUGGUL + .05, xf: .3, draw(c, u, t) {
  const k = easeIO(clamp(u / (TL.GUGGUL - TL.VEDIC))), C = { pos: [VD[0] + lerp(.16, .12, k), lerp(.46, .36, k), lerp(.56, .46, k)], at: [VD[0], 0, .03], fov: 34 };
  const fire = R_(t, TL.DUNG + .1, TL.DUNG + .6);
  table(c, t, C, { stick: false, dhoop: false, vedi: true, smear: lerp(.45, 1, R_(t, TL.SMEARED - .5, TL.GOMAYA + .3)) * R_(t, TL.SMEARED - .7, TL.SMEARED - .3), fire, ember: [VD[0], .04, 0], emberK: .1 * fire }, { ap: .7, g: G_OLD, light: [VD[0], .01, .03], lo: { angle: .9, k: 9, wall: 1.2 } });
  if (fire > 0) smokeBillow(c, [VD[0], .04, 0], t, { n: 18, h: .3, r: .05, a: .8 * fire, burst: t - TL.DUNG - .1 });
  tag(c, t, TL.VEDIC, TL.GUGGUL, 'VEDIC FIRE RITE · DARSHA-PURNAMASA');
  if (t > TL.GOMAYA - .1) { band(c, 480, 790, .55); big(c, t, TL.GOMAYA - .1, 'गोमय', 590, { font: '400 140px "Tiro Devanagari Sanskrit"', spacing: 0 }); sub(c, t, TL.DUNG - .1, 'GOMAYA · COW DUNG', 705); }
  capBand(c, .45);
} });
// ================= 8 · and guggul is still burnt on cow-dung cakes =================
SHOTS.push({ a: TL.GUGGUL + .05, b: TL.GS, xf: .25, draw(c, u, t) {
  const P = AG.guggul, k = easeIO(clamp(u / (TL.GS - TL.GUGGUL))), C = { pos: [P[0] + lerp(.05, .03, k), lerp(.14, .12, k), P[2] + lerp(.3, .24, k)], at: [P[0], .03, P[2]], fov: 32 };
  table(c, t, C, { stick: false, dhoop: false, old: true, ember: [P[0], .04, P[2]], emberK: .08 }, { ap: 1, g: G_OLD, light: [P[0], .03, P[2]], lo: { angle: .55 }, focus: dist(C.pos, [P[0], .02, P[2]]) });
  smokeWisp(c, TW.smokeTip.guggul, t, { h: .32, strands: 2, seed: 13, a: .55, w: 3 }); smokeBillow(c, TW.smokeTip.guggul, t + 2, { n: 12, h: .3, r: .04, a: .7, seed: 12 });
  callout(c, t, TL.CAKES - .3, [P[0] + .02, .016, P[2] + .01], 'COW-DUNG CAKE', 150, 140, { w: 140 });
  tag(c, t, TL.GUGGUL - .15, TL.GS, 'STILL DONE TODAY', JCOL.teal);
  capBand(c, .45);
} });
// ================= 9 · Ganga Sutra's dhoop stick: no bamboo; cow dung, cow ghee, herbs, flower premix =================
const INGR = [['COW DUNG', 'COWDUNG', '#6A4A2A'], ['COW GHEE', 'GHEE', '#C89A2A'], ['HERBS', 'HERBS', '#3E6A2A'], ['FLOWER PREMIX', 'FLOWER', '#C8501E']];
function solidSection(c, t, t0, x, y) {
  if (t < t0) return; const k = popK(t - t0);
  c.save(); c.translate(x, y); c.scale(k * 1.3, k * 1.3); c.globalAlpha = clamp(k);
  c.fillStyle = '#4A3424'; c.beginPath(); c.arc(0, 0, 70, 0, TAU); c.fill(); c.strokeStyle = '#E8C890'; c.lineWidth = 4; c.stroke();
  for (let i = 0; i < 120; i++) { const a = hash(i) * TAU, r = Math.sqrt(hash(i + 50)) * 64; c.fillStyle = ['#6A4A30', '#2A1A10', '#C8781E', '#8A3A3A', '#5A6A30'][Math.floor(hash(i + 9) * 5)]; c.fillRect(Math.cos(a) * r, Math.sin(a) * r, 4, 4); }
  c.restore();
}
SHOTS.push({ a: TL.GS, b: TL.WOMEN, xf: .3, draw(c, u, t) {
  // in on the stand (the logo), then up the stick as the ingredients are named
  const k1 = R_(t, TL.GS, TL.GANGA + .5), k2 = R_(t, TL.NOBAMBOO - .2, TL.FLOWER + .5);
  const close = { pos: [DH[0] + .035, .035, DH[2] + .17], at: [DH[0], .008, DH[2]] }, wide = { pos: [DH[0] + .12, .1, DH[2] + .6], at: [DH[0], .05, DH[2]] }, up = { pos: [DH[0] + .06, .1, DH[2] + .3], at: [DH[0], .085, DH[2]] };
  const pos = close.pos.map((v, i) => lerp(lerp(wide.pos[i], v, k1), up.pos[i], k2)), at = close.at.map((v, i) => lerp(lerp(wide.at[i], v, k1), up.at[i], k2));
  const C = { pos, at, fov: 32 };
  table(c, t, C, { stick: true, ember: DH_TIP, emberK: .06, bokehK: 2 }, { ap: 1.2, ex: 1.08, light: [DH[0], lerp(.02, .08, k2), DH[2]], lo: { ...HOOK_LIT.lo, wx: -.15, k: 7 }, focus: dist(pos, [DH[0], lerp(.008, .085, k2), DH[2] + .02]) });
  wispDhoop(c, t);
  if (t > TL.GANGA - .15 && t < TL.NOBAMBOO - .1) { band(c, 450, 720, .5); picture(c, PICS.gsLogoW, 540, 585, 300, 206, { pop: t - TL.GANGA + .15 }); }
  if (t > TL.NOBAMBOO - .1 && t < TL.COWDUNG - .15) { band(c, 470, 830, .6); solidSection(c, t, TL.NOBAMBOO - .1, 540, 640); sticker(c, t, TL.NOBAMBOO + .1, 'NO BAMBOO', 540, 780, { size: 56, col: RED, rot: -.04 }); }
  if (t > TL.COWDUNG - .15) { band(c, 480, 820, .45); INGR.forEach(([s, w, col], i) => { const a = TL[w] - .12; if (t > a) sticker(c, t, a, s, i % 2 ? 790 : 290, 570 + Math.floor(i / 2) * 150, { size: 50, col, rot: i % 2 ? .05 : -.05 }); }); }
  tag(c, t, TL.GS, TL.WOMEN, 'GANGA SUTRA · COW DUNG DHOOPBATTI');
  capBand(c, .45);
} });
// ================= 10 · made by rural women at the Ganga ghat; Ganga Sutra is an NGO =================
function photoCard(c, t, t0, img, x, y, w, h, o = {}) {
  if (t < t0) return; const k = popK(t - t0), zoom = 1 + .06 * clamp((t - t0) / 7);
  c.save(); c.translate(x, y); c.rotate(o.rot ?? -.025); c.scale(k, k); c.globalAlpha = clamp(k);
  c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 40; c.shadowOffsetY = 14; c.fillStyle = '#F6F0E4'; c.fillRect(-w / 2 - 16, -h / 2 - 16, w + 32, h + 32); c.shadowBlur = 0; c.shadowOffsetY = 0;
  c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip();
  if (img && img.naturalWidth) { const s = Math.max(w / img.naturalWidth, h / img.naturalHeight) * zoom; c.drawImage(img, -img.naturalWidth * s / 2, -img.naturalHeight * s / 2 + (o.dy || 0), img.naturalWidth * s, img.naturalHeight * s); }
  else { c.fillStyle = '#3A3028'; c.fillRect(-w / 2, -h / 2, w, h); c.font = '600 34px Oswald'; c.fillStyle = '#FFE6B8'; c.textAlign = 'center'; c.fillText('PHOTO: WOMEN AT THE GHAT', 0, -10); c.fillText('assets/gangasutra/ghat.png', 0, 36); }
  c.restore();
}
SHOTS.push({ a: TL.WOMEN, b: TL.SALE, xf: .3, draw(c, u, t) {
  const k = easeIO(clamp(u / (TL.SALE - TL.WOMEN))), C = { pos: [DH[0] + lerp(.12, .08, k), .12, DH[2] + lerp(.6, .5, k)], at: [DH[0] - .05, .08, DH[2]], fov: 34 };
  table(c, t, C, { stick: true, ember: DH_TIP, emberK: .05, bokehK: 2.2 }, { ap: 2.4, ex: .85, light: [DH[0], .08, DH[2]], lo: HOOK_LIT.lo, focus: .12 });
  wispDhoop(c, t, { a: .4 });
  band(c, 440, 1190, .55);
  photoCard(c, t, TL.WOMEN + .05, PICS.gsGhat, 540, 815, 560, 650);
  if (t > TL.GANGA2 - .2) { c.save(); c.fillStyle = 'rgba(8,6,4,.72)'; c.fillRect(0, 1040, W, 92); c.restore(); sub(c, t, TL.GANGA2 - .2, 'RURAL WOMEN · AT THE GANGA GHAT', 1087, { font: '600 42px Oswald', col: CREAM, spacing: 3 }); }
  if (t > TL.NGO - .1) sticker(c, t, TL.NGO - .1, 'NGO', 800, 610, { size: 80, col: '#2E5F5A', rot: .08 });
  tag(c, t, TL.NGO - .1, TL.SALE, 'GANGA SUTRA WELFARE FOUNDATION', JCOL.teal);
  capBand(c, .45);
} });
// ================= 11 · a sale on their website; DM @ganga_sutra_ =================
SHOTS.push({ a: TL.SALE, b: TL.ASK, xf: .3, draw(c, u, t) {
  const k = easeIO(clamp(u / (TL.ASK - TL.SALE))), C = { pos: [DH[0] + .1, .12, DH[2] + lerp(.5, .45, k)], at: [DH[0] - .03, .08, DH[2]], fov: 34 };
  table(c, t, C, { stick: true, ember: DH_TIP, emberK: .05, bokehK: 2.2 }, { ap: 2.4, ex: .85, light: [DH[0], .08, DH[2]], lo: HOOK_LIT.lo, focus: .12 });
  wispDhoop(c, t, { a: .4 });
  band(c, 440, 1190, .55);
  photoCard(c, t, TL.SALE + .05, PICS.gsBox, 540, 760, 440, 560, { rot: .03 });
  if (t > TL.SALEW - .1) sticker(c, t, TL.SALEW - .1, 'SALE', 800, 520, { size: 96, col: RED, rot: .12 });
  pill(c, t, TL.SALEW + .3, 'gangasutra.org', 540, 1110, { size: 48, t1: TL.DM - .05 });
  pill(c, t, TL.DM - .05, 'DM @ganga_sutra_', 540, 1110, { size: 48, col: '#2E5F5A' });
  capBand(c, .45);
} });
// ================= 12 · so: AGARBATTI or DHOOP in YOUR mandir? =================
SHOTS.push({ a: TL.ASK, b: TL.CARD, xf: .3, draw(c, u, t) {
  const k = easeIO(clamp(u / (TL.CARD - TL.ASK))), C = { pos: [.085 + lerp(.02, 0, k), lerp(.16, .14, k), lerp(.7, .64, k)], at: [.085, .085, .015], fov: 40 };
  table(c, t, C, { stick: true, ember: [.085, .1, 0], emberK: .08, bokehK: 2.4 }, { ap: .5, ex: HOOK_LIT.ex, light: [.085, .1, 0], lo: { ...HOOK_LIT.lo, angle: .6 } });
  wispStick(c, t); wispDhoop(c, t);
  if (t > TL.AGB - .1) sticker(c, t, TL.AGB - .1, 'AGARBATTI', 250, 700, { size: 54, col: '#7A3A8A', rot: -.06 });
  if (t > TL.DHOOP2 - .1) sticker(c, t, TL.DHOOP2 - .1, 'DHOOP', 830, 700, { size: 62, col: '#B8521A', rot: .06 });
  if (t > TL.COMMENTS - .2) sticker(c, t, TL.COMMENTS - .2, 'COMMENT BELOW', 540, 1000, { size: 64, col: '#F15A24', rot: -.03 });
  capBand(c, .45);
} });
// ================= 13 · the card: Ganga Sutra × Rishi Katha =================
SHOTS.push({ a: TL.CARD, b: TL.END + 1, xf: .3, draw(c, u, t) {
  sky(c, [[0, '#0C0604'], [900, '#2A160C'], [1920, '#0A0504']]);
  glow(c, 470, 900, 760, '#C8702A', .4, 'screen');
  motes(c, { n: 60, seed: 61, box: [-50, 300, W + 50, 1900], r: 3, col: '#F4C46A', a: .6, vx: 6, vy: -26, t });
  const X = 470, pk = d => u - d;
  picture(c, PICS.gsLogoW, X, 560, 300, 206, { pop: pk(.15) });
  text(c, 'COW DUNG DHOOPBATTI', X, 715, '700 54px Cinzel', GOLD, { pop: pk(.35), glow: ['rgba(244,196,106,.5)', 24], spacing: 2, maxW: 860 });
  text(c, 'made with flower premix · by rural women at the Ganga', X, 778, '36px Marcellus', '#FBE0CF', { pop: pk(.5), maxW: 840 });
  picture(c, PICS.gsBox, X, 1000, 270, 360, { pop: pk(.65), r: 10, shadow: 26, rot: -.03 + Math.sin(t * 1.3) * .006 });
  if (u > .9) sticker(c, t, TL.CARD + .9, 'SALE ON', X + 175, 870, { size: 44, col: RED, rot: .12 });
  pill(c, t, TL.CARD + 1.2, 'gangasutra.org', X, 1262, { size: 48 });
  text(c, 'DM @ganga_sutra_', X, 1352, '700 46px Poppins', '#FFFFFF', { pop: pk(1.5) });
  picture(c, PICS.logo, X - 230, 1440, 64, 64, { pop: pk(1.8), r: 32 });
  text(c, 'with @therishikatha · follow both', X + 40, 1440, '500 38px Poppins', '#CFE3DF', { pop: pk(1.85), maxW: 500 });
} });
