// lingas.js: ad 153, "12 JYOTIRLINGAS. Not ONE looks the same." How the linga looks at each of the twelve, in the
// Shiva Purana's order (Kotirudra Samhita 1), the camera flying over India into each sanctum. Every linga is modelled
// from LINGAS_RESEARCH.md: the district gazetteers (Nimar 1908, Santal Parganas 1910, Sherring 1868), public-domain
// pictures (Somnath 1960, Shiva Lal's Baijnath c. 1870), the PMO's GODL photographs, and the owner's darshan references
// (for modelling only). Opens on Trimbak's hollow ("you're looking at a Jyotirlinga") and pays it off at number 8.
// The sanctums are lingas_sets.js; the 2D and the card lingas_props.js; the timeline lingas_tl.js (from the voice).
LOOK.bloom = .03; LOOK.grain = .05; LOOK.vignette = .7;
Object.assign(CAP, { font: 'Oswald', weight: 600, size: 60, maxW: 900, x: 540, gold: '#FFC65A', lit: '#FFF6E6', dim: .3 });
const CAPY = 1335;
const capSize = (k) => { const n = Math.max(...k.text.replace(/\*/g, '').split('|').map(l => l.trim().length)); return n > 40 ? 46 : n > 34 ? 52 : undefined; };
VO.caps.forEach((k, i) => say(i ? k.a : -1, k.b, k.text, { at: i ? k.at : k.at.map(() => -1), y: k.y ?? CAPY, size: capSize(k) }));

// the real pictures (Wikimedia Commons): Somnath's linga in 1960 (public domain); the Kashi Vishwanath linga in its basin
// (Prime Minister's Office, GODL-India, cropped to the basin); priests at the Baijnath linga, Shiva Lal, c. 1870 (public domain)
PICS.som60 = Object.assign(new Image(), { src: 'assets/lingas/somnath1960.jpg' });
PICS.kasPmo = Object.assign(new Image(), { src: 'assets/lingas/kashi_pmo.jpg' });
PICS.baiPaint = Object.assign(new Image(), { src: 'assets/lingas/baijnath_shivalal.jpg' });

// ---------- the worlds ----------
const SET = [somnath3, mallik3, mahakal3, omkar3, kedar3, bhima3, kashi3, trimbak3, vaidya3, nagesh3, rames3, grish3].map(f => f());
const NAMES = ['SOMNATH', 'MALLIKARJUNA', 'MAHAKAL', 'OMKARESHWAR', 'KEDARNATH', 'BHIMASHANKAR', 'KASHI VISHWANATH', 'TRIMBAKESHWAR', 'VAIDYANATH', 'NAGESHWAR', 'RAMESWARAM', 'GRISHNESHWAR'];
const I3 = india3();
const SITE = JL.map(s => I3.at(s.lon, s.lat));
const PIL = SITE.map(p => pillar3(I3.scene, p, { h: 70, r: 2.2, col: '#FFC860' }));
const PHOT = SITE.map(p => pillar3(I3.scene, p, { h: 150, r: 3.6, col: '#FFE0A0' }));
// the route through the twelve in order, laid on the ground; LEN[i] = its length up to site i
const ROUTE = (() => {
  const pts = [], LEN = [0]; let L = 0;
  for (let i = 0; i < 11; i++) {
    const A = JL[i], B = JL[i + 1], n = Math.max(8, Math.ceil(Math.hypot(B.lon - A.lon, B.lat - A.lat) * 4));
    for (let k = i ? 1 : 0; k <= n; k++) { const lon = lerp(A.lon, B.lon, k / n), lat = lerp(A.lat, B.lat, k / n), p = I3.at(lon, lat, .6); if (pts.length) L += Math.hypot(p[0] - pts[pts.length - 1][0], p[2] - pts[pts.length - 1][2]); pts.push(p); }
    LEN.push(L);
  }
  return { line: line3(I3.scene, pts, { col: '#FFC860', add: true, core: .7 }), LEN, tot: L };
})();
const route = (k, w, a = 1) => ROUTE.line.set(k / ROUTE.tot, w, a);

// ---------- the lens, the cameras ----------
const GRADE = { contrast: 1.12, sat: 1.0, temp: 0, tint: 0, lift: 0, gamma: 1, gain: 1, shadows: '#1A1418', highlights: '#FFE2BC', split: .12 };
const lensS = (focus, o = {}) => ({ dof: o.dof === 0 ? undefined : { focus, aperture: o.ap ?? 1.4, max: 14, nearK: .7 }, bloom: { k: o.bloom ?? .07, thresh: 1.5, knee: .6, radius: 1 }, ca: .001, grade: { ...GRADE, ...(o.grade || {}) } });
const lensM = () => ({ bloom: { k: .1, thresh: 1.2, knee: .6, radius: 1 }, ca: .0008, grade: { ...GRADE, contrast: 1.08, highlights: '#FFE0B0', shadows: '#141C30' } });
const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// render a sanctum: S.set(t, o), the camera, the lens focused on what it looks at
let PHOTO_T = -1;
function sanct(c, S, t, pos, at, o = {}) {
  S.set(t, o.set || {}); CAM3.near = o.near ?? .02; CAM3.far = 40;
  cam3({ pos, at, fov: o.fov ?? 40 }); CAM3.setViewOffset(W, H, 0, o.oy ?? 150, W, H);   // the subject sits above the captions
  render3(c, S.scene, CAM3, { exposure: o.ex ?? 1.2, fx: lensS(o.focus ?? dist3(pos, at), o) });
}
// the map: the camera over (lon, lat) at a zoom (1 ≈ all of India), tilted ~65°
const mapMood = () => I3.mood('space', { focus: 1, sun: 1.7, hemi: .32, exposure: .92, sunAt: [-.6, .45, .5], at: I3.at(80, 21), shadow: 320 });
function mapCam(lon, lat, z) { CAM3.clearViewOffset(); CAM3.far = 12000; CAM3.near = z < .1 ? .3 : 4; const [x, , zz] = I3.at(lon, lat); const h = 680 * z; return cam3({ pos: [x, h + .6, zz + h * .48], at: [x, 0, zz], fov: 44 }); }
// the pillars: those before `cur` lit low, `cur` the tall bright one
function pillars(t, cur, o = {}) { PIL.forEach((p, i) => p.set(t, i < cur ? .55 : i === cur ? 0 : (o.rest ?? 0))); PHOT.forEach((p, i) => p.set(t, i === cur ? (o.on ?? 1) : 0)); }

// ================= the hop: out of a sanctum, over the map, down into the next =================
// from (lon, lat, zoom) to site i: rise, travel, dive; the route draws on behind; a gold flash on landing
function hop(c, t, i, a, land, from) {
  const k = seg(t, a, land), s = JL[i], ex = mapMood();
  const rise = easeOut(seg(k, 0, .3)), tr = easeIO(seg(k, .15, .78)), dv = easeIn(seg(k, .72, 1));
  const z0 = from.z, zTop = Math.max(.42, Math.min(.85, Math.hypot(s.lon - from.lon, s.lat - from.lat) * .06 + .3));
  const z = lerp(lerp(z0, zTop, rise), .015, dv), lon = lerp(from.lon, s.lon, tr), lat = lerp(from.lat, s.lat, tr);
  pillars(t, i, { on: 1 }); I3.border.set(1, 680 * z * .004, .5);
  route(lerp(ROUTE.LEN[Math.max(0, i - 1)], ROUTE.LEN[i], i ? tr : 0), Math.max(.06, 680 * z * .006), .95);
  render3(c, I3.scene, mapCam(lon, lat, z), { exposure: ex * 1.15, fx: lensM() });
  if (k > .25 && k < .92) siteLabel(c, s, SITE[i], t, a + .3, { big: 1.2, alpha: 1 - seg(k, .8, .92) });
  flashAt(c, t, a, .55, '#FFE8C0', 7);
  if (k > .8) flash(c, easeIn(seg(k, .8, 1)) * .9, '#FFE6B0');
  flashAt(c, t, land, .9, '#FFE6B0', 6);
}
// a sanctum beat: hop in, then draw(c, u, t) with u from landing; the beat's tag over it
function beat(i, draw, o = {}) {
  const b = TL.B[i];
  SHOTS.push({ a: b.a, b: b.land, draw(c, u, t) { hop(c, t, i, b.a, b.land, o.from || (i ? { lon: JL[i - 1].lon, lat: JL[i - 1].lat, z: .03 } : { lon: 80, lat: 22, z: 1 })); } });
  SHOTS.push({ a: b.land, b: b.b, draw(c, u, t) { draw(c, u, t, b); flashAt(c, t, b.land, .7, '#FFE6B0', 5); capBand(c); beatTag(c, t, b, NAMES[i], { model: o.model }); } });
}
const KF = (u, keys) => kf(u, keys, easeIO);

// ================= 0 · the hook: straight down into Trimbak's hollow (frame 0 finished) =================
SHOTS.push({ a: 0, b: TL.MAP, draw(c, u, t) {
  const up = easeIn(seg(t, TL.MAP - 1.1, TL.MAP)), S = SET[7];
  const pos = [0, lerp(lerp(1.75, 1.5, R_(t, 0, TL.CANT)), 6, up), lerp(lerp(1.75, 1.45, R_(t, 0, TL.CANT)), .1, up)];
  sanct(c, S, t, pos, [0, -.05, lerp(-.25, 0, up)], { fov: 40, set: { pour: 0 }, ap: 1, oy: 90 });
  // the hollow, ringed in light while the question hangs
  if (t > TL.CANT - .2 && up < .5) { const [x, y] = toScreen3([0, -.03, 0]), r = 95 * (1 - up); c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,214,140,${.5 * seg(t, TL.CANT - .2, TL.CANT + .3) * (1 - up * 2)})`; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r * (1 + .04 * Math.sin(t * 4)), 0, TAU); c.stroke(); c.restore(); }
  if (up > .6) flash(c, (up - .6) * 2.2, '#FFE6B0');
  capBand(c, .5);
  cornerTag(c, t, -1, TL.MAP, '12 JYOTIRLINGAS', JCOL.gold);
} });
// ================= 1 · there are twelve: the map, the pillars rising one by one =================
SHOTS.push({ a: TL.MAP, b: TL.B[0].a, draw(c, u, t) {
  const ex = mapMood(), k = R_(t, TL.MAP, TL.B[0].a);
  PIL.forEach((p, i) => p.set(t, seg(t, TL.TWELVE + i * .14, TL.TWELVE + i * .14 + .4))); PHOT.forEach(p => p.set(t, 0)); route(0, 1, 0);
  I3.border.set(1, 2.6, .55);
  render3(c, I3.scene, mapCam(lerp(80.5, 79, k), lerp(21.5, 21.5, k), lerp(1.12, .98, k)), { exposure: ex * 1.15, fx: lensM() });
  flashAt(c, t, TL.MAP, .9, '#FFE6B0', 4);
  JL.forEach((s, i) => { if (t > TL.TWELVE + i * .14 + .2) pin3(c, String(i + 1), [SITE[i][0], SITE[i][1] + 70, SITE[i][2]], t, TL.TWELVE + i * .14 + .2, { size: 34, font: '700 34px Cinzel', col: '#FFE6B0' }); });
  if (t > TL.ONE - .1) stamp(c, t, TL.ONE - .05, 'NOT ONE ALIKE', 540, 1080, { col: '#FFD060', glow: 'rgba(255,160,40,.6)', font: '400 96px Anton' });
  capBand(c); cornerTag(c, t, -1, 1e9, '12 JYOTIRLINGAS', JCOL.gold);
} });

// ================= the twelve =================
// 1 · SOMNATH: tall, black, polished, a gold sanctum; then the 1960 photograph
beat(0, (c, u, t, b) => {
  const S = SET[0], ph = R_(t, TL.SOM60 - .1, TL.SOM60 + .4);
  const pos = KF(u, [[0, [0, 1.7, 4.6]], [3.2, [.45, 1.25, 2.3]], [7, [.7, 1.2, 1.9]]]), at = KF(u, [[0, [0, .95, 0]], [3.2, [0, .8, 0]], [7, [0, .8, 0]]]);
  sanct(c, S, t, pos, at, { fov: 40, ap: 1.2 });
  if (t > TL.GOLD - .2 && t < TL.SOM60) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 540, 520, 700, '#FFC060', .12 * fade(t, TL.GOLD - .2, TL.SOM60, .4)); c.restore(); }
  dim(c, .62 * ph);
  realPic(c, t, TL.SOM60, b.b + .1, PICS.som60, [150, 40, 680, 600], 540, 860, 860, 759, 'REAL PHOTO · 1960', 'PHOTO: UNKNOWN · 1960 · PUBLIC DOMAIN · WIKIMEDIA COMMONS', { filter: 'contrast(1.06)' });
});
// 2 · MALLIKARJUNA: small and low, under a five-headed naga; you may touch it
beat(1, (c, u, t, b) => {
  const S = SET[1], pos = KF(u, [[0, [-.6, 1.1, 2.4]], [5.5, [.25, .62, 1.45]]]);
  sanct(c, S, t, pos, [0, .32, -.1], { fov: 40, ap: 1.6 });
  if (t > TL.TOUCH - .1) { const [x, y] = toScreen3(S.at.linga); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y, 260, '#FFD890', .35 * (.6 + .4 * Math.sin((t - TL.TOUCH) * 5)) * seg(t, TL.TOUCH - .1, TL.TOUCH + .3)); c.restore(); jTag(c, t, TL.TOUCH, b.b, 'SPARSHA DARSHAN · AT SET HOURS', 540, 1110, { col: JCOL.teal, size: 30, align: 'center' }); }
});
// 3 · MAHAKAL: down the steps to the underground sanctum; faces south; the water wore it away; the Supreme Court
beat(2, (c, u, t, b) => {
  const S = SET[2], d = TL.UNDER - b.land;
  const pos = KF(u, [[0, [0, 2.6, 5.4]], [d + .4, [0, 1.45, 2.9]], [8, [.85, 1.25, 2.45]]]), at = KF(u, [[0, [0, .4, 0]], [d + .4, [0, .55, 0]], [8, [0, .55, 0]]]);
  sanct(c, S, t, pos, at, { fov: 42, ap: 1.2 });
  if (t > TL.SOUTH - .15 && t < TL.AWAY) { const a = fade(t, TL.SOUTH - .15, TL.AWAY, .25), k = popK(t - TL.SOUTH + .15); c.save(); c.globalAlpha = a; c.translate(860, 700); c.scale(k, k);
    c.fillStyle = 'rgba(10,8,6,.75)'; c.beginPath(); c.arc(0, 0, 96, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,224,138,.8)'; c.lineWidth = 3; c.stroke();
    c.fillStyle = 'rgba(244,236,220,.5)'; c.beginPath(); c.moveTo(0, -70); c.lineTo(14, 0); c.lineTo(-14, 0); c.fill();
    c.fillStyle = '#FFE08A'; c.beginPath(); c.moveTo(0, 74); c.lineTo(18, 0); c.lineTo(-18, 0); c.fill(); c.restore();
    text(c, 'N', 860, 700 - 122, '400 34px Anton', 'rgba(244,236,220,.7)', { alpha: a }); text(c, 'S', 860, 700 + 128, '400 46px Anton', '#FFE08A', { alpha: a, glow: ['rgba(0,0,0,.9)', 10] });
    jTag(c, t, TL.SOUTH, TL.AWAY, 'DAKSHINAMUKHI · IT FACES SOUTH', 540, 1110, { size: 30, align: 'center' }); }
  if (t > TL.AWAY - .3) { const [x, y] = toScreen3(S.at.top); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y, 160, '#9AD8FF', .3 * fade(t, TL.AWAY - .3, TL.COURT + .2)); c.restore(); }
  if (t > TL.COURT - .1) { sticker(c, t, TL.COURT - .1, 'SUPREME COURT', 540, 860, { size: 60, col: '#1E3A6A', rot: -.03 }); jTag(c, t, TL.COURT + .2, b.b, 'ORDER, 2017 · ONLY RO WATER ON THE LINGA', 540, 1110, { size: 28, align: 'center', col: JCOL.teal }); }
});
// 4 · OMKARESHWAR: the uncarved stone in its pool; then from above, the cell off the door's line
beat(3, (c, u, t, b) => {
  const S = SET[3], { CX, CZ } = S.at, pl = R_(t, TL.PLAN, TL.PLAN + 1.3);
  const near = KF(u, [[0, [CX + 1.1, .9, CZ + 1.5]], [4, [CX + .55, .55, CZ + .85]]]), top = [0, 11.5, .4];
  const pos = [lerp(near[0], top[0], pl), lerp(near[1], top[1], pl), lerp(near[2], top[2], pl)], at = [lerp(CX + .05, 0, pl), lerp(.08, 0, pl), lerp(CZ, 0, pl)];
  sanct(c, S, t, pos, at, { fov: lerp(40, 50, pl), ap: lerp(1.4, .01, pl), set: { plan: pl }, ex: lerp(1.2, 1.5, pl), oy: lerp(150, 0, pl) });
  if (pl > .7) { const cn = [[-2.75, 3.5], [2.75, 3.5], [2.75, -3.5], [-2.75, -3.5]].map(([x, z]) => toScreen3([x, 0, z])); c.save(); c.strokeStyle = `rgba(255,226,160,${.7 * seg(pl, .7, 1)})`; c.lineWidth = 4; c.beginPath(); cn.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.stroke(); c.restore(); }
  if (pl > .9) {
    const k = seg(t, TL.PLAN + 1.2, TL.PLAN + 1.9), dA = toScreen3([0, 0, 3.6]), dB = toScreen3([0, 0, -3.4]);
    dashed(c, dA, dB, k, '#FFE08A', 6);
    pin3(c, 'DOOR', [0, 0, 3.6], t, TL.PLAN + 1.2, { size: 38, dy: 60, col: '#FFE08A' });
    const [lx, ly] = toScreen3(S.at.cell); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, lx, ly, 150, '#FFC860', .5 * seg(t, TL.SIDE - .2, TL.SIDE + .3)); c.restore();
    if (t > TL.SIDE - .2) { c.save(); c.strokeStyle = `rgba(255,214,140,${seg(t, TL.SIDE - .2, TL.SIDE + .2)})`; c.lineWidth = 5; c.beginPath(); c.arc(lx, ly, 78, 0, TAU); c.stroke(); c.restore(); pin3(c, 'THE LINGA', S.at.cell, t, TL.SIDE, { size: 36, dy: 120, col: '#FFE08A' }); }
  }
  quoteCard(c, t, TL.DOOR + .3, b.b, '“not placed as usual in line with the front door… | but to one side”', 'NIMAR DISTRICT GAZETTEER · 1908 · p. 242', 1040, { size: 38 });
});
// 5 · KEDARNATH: the three-sided rock, worshipped as the back of the buffalo
beat(4, (c, u, t, b) => {
  const S = SET[4], a = lerp(.55, -.35, easeIO(clamp(u / 7))), r = lerp(3.1, 2.4, easeIO(clamp(u / 7)));
  sanct(c, S, t, [Math.sin(a) * r, lerp(1.6, 1.15, clamp(u / 7)), Math.cos(a) * r], [0, .38, 0], { fov: 40, ap: 1.2 });
  jTag(c, t, TL.THREE - .1, TL.BACK - .1, 'A NATURAL ROCK · THREE-SIDED', 540, 1110, { size: 30, align: 'center' });
  jTag(c, t, TL.BACK, b.b, 'LEGEND · SHIVA PURANA, KOTIRUDRA 19', 540, 1110, { size: 28, align: 'center', col: JCOL.red });
});
// 6 · BHIMASHANKAR: step down, then over the silver pitha: the linga barely rises
beat(5, (c, u, t, b) => {
  const S = SET[5], d = TL.DOWN - b.land, ov = R_(t, TL.SILVERB - 1.2, TL.SILVERB + .3);
  const walk = KF(u, [[0, [0, 2.5, 4.9]], [d + .6, [0, 1.45, 2.4]]]), pos = [walk[0], lerp(walk[1], 2.3, ov), lerp(walk[2], .75, ov)];
  sanct(c, S, t, pos, [0, .15, lerp(0, -.15, ov)], { fov: 42, ap: 1.1 });
  if (ov > .5) { const [x, y] = toScreen3(S.at.linga); c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,220,150,${(ov - .5) * 1.6 * fade(t, TL.SILVERB - .4, b.b)})`; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 95, 0, TAU); c.stroke(); c.restore(); pin3(c, 'THE LINGA', S.at.linga, t, TL.SILVERB - .2, { size: 34, dy: -130, col: '#FFE08A' }); }
});
// 7 · KASHI VISHWANATH: "a plain conical stone, set on end" (1868); in its square silver basin; the PMO photograph
beat(6, (c, u, t, b) => {
  const S = SET[6], pos = KF(u, [[0, [.7, 1.75, 1.45]], [8.5, [.3, 1.15, .75]]]);
  sanct(c, S, t, pos, [-.15, -.34, .12], { fov: 40, ap: 1.3, set: { pour: 1 } });
  quoteCard(c, t, TL.Q1868 - .2, TL.TODAY - .05, '“a plain conical stone | set on end”', 'SHERRING · THE SACRED CITY OF THE HINDUS · 1868', 1040, { size: 48 });
  dim(c, .55 * R_(t, TL.SILVERK - .6, TL.SILVERK - .1));
  realPic(c, t, TL.SILVERK - .4, b.b + .1, PICS.kasPmo, [150, 540, 420, 400], 540, 860, 760, 724, 'REAL PHOTO', 'PHOTO: PRIME MINISTER’S OFFICE · GODL-INDIA · WIKIMEDIA COMMONS');
});
// 8 · TRIMBAKESHWAR: the hook paid off: the hollow, the pour, and under the water: Brahma, Vishnu and Shiva
beat(7, (c, u, t, b) => {
  const S = SET[7], rv = R_(t, TL.TRIW - .3, TL.HOLLOW), dive = R_(t, TL.INSIDE - .2, TL.INSIDE + 1.6);
  const p1 = [0, lerp(.95, 1.75, rv), lerp(.05, 1.35, rv)], p2 = [0, .3, .14], pos = [lerp(p1[0], p2[0], dive), lerp(p1[1], p2[1], dive), lerp(p1[2], p2[2], dive)];
  const at = [0, lerp(-.03, -.08, dive), lerp(lerp(0, -.25, rv), 0, dive)];
  sanct(c, S, t, pos, at, { fov: 40, ap: lerp(1, 1.6, dive), set: { pour: fade(t, TL.HOLLOW - .2, TL.INSIDE + .4, .3), inner: dive } });
  if (dive > .8) [[-.045, -.105, .02], [.045, -.105, .02], [0, -.105, -.05]].forEach((p, i) => { const tw = TL.BRAHMA + i * .45; if (t > tw) { const [x, y] = toScreen3(p); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y, 70, '#FFE6A0', .65 * (.7 + .3 * Math.sin(t * 6 + i)) * seg(t, tw, tw + .3)); c.restore(); } });
  if (t < TL.TRIW + .2) { const [x, y] = toScreen3([0, -.03, 0]); c.save(); c.strokeStyle = `rgba(255,214,140,${.6 * fade(t, b.land, TL.TRIW + .2)})`; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 200, 0, TAU); c.stroke(); c.restore(); }
  if (t > TL.HOLLOW - .2 && t < TL.INSIDE) stamp(c, t, TL.HOLLOW - .1, 'NO LINGA STANDS', 540, 830, { col: '#FFD060', glow: 'rgba(255,160,40,.6)', font: '400 92px Anton', out: TL.INSIDE - .3 });
}, { model: '3D MODEL · FROM DARSHAN PHOTOS' });
// the number-nine beat: the map, the route so far, Deoghar's pillar pulsing; BROKEN; follow
SHOTS.push({ a: TL.NINE, b: TL.B[8].a, draw(c, u, t) {
  const ex = mapMood(), k = R_(t, TL.NINE, TL.B[8].a), s = JL[8];
  PIL.forEach((p, i) => p.set(t, i < 8 ? .55 : 0)); PHOT.forEach((p, i) => p.set(t, i === 8 ? .6 + .4 * Math.sin(t * 6) : 0));
  const z = lerp(.75, .5, k); route(ROUTE.LEN[7], 680 * z * .006, .95); I3.border.set(1, 680 * z * .004, .5);
  render3(c, I3.scene, mapCam(lerp(80.5, 84.5, k), lerp(22, 23.6, k), z), { exposure: ex * 1.15, fx: lensM() });
  flashAt(c, t, TL.NINE, .8, '#FFE6B0', 6);
  pin3(c, '9', [SITE[8][0], SITE[8][1] + 160, SITE[8][2]], t, TL.NINE + .2, { size: 70, font: '400 80px Anton', col: '#FFE6B0' });
  stamp(c, t, TL.BROKEN9 - .05, 'BROKEN', 540, 900, { out: TL.FOLLOW - .2 });
  if (t > TL.FOLLOW - .1) { pill2(c, 'FOLLOW @therishikatha', 540, 900, t, TL.FOLLOW - .1, { pulse: true, size: 46 }); text(c, 'to see all twelve', 540, 990, 'italic 40px Marcellus', CREAM, { pop: t - TL.FOLLOW - .2, glow: ['rgba(0,0,0,.9)', 12] }); }
  capBand(c); cornerTag(c, t, TL.NINE, 1e9, '12 JYOTIRLINGAS', JCOL.gold);
} });
// 9 · VAIDYANATH: the 1910 measurement: six inches wide, four inches high, the top broken; Shiva Lal's painting c. 1870
beat(8, (c, u, t, b) => {
  const S = SET[8], pos = KF(u, [[0, [.5, .5, .85]], [7.5, [.3, .34, .5]]]), r = S.at.r;
  sanct(c, S, t, pos, [0, .1, 0], { fov: 31, ap: 1.4, near: .01, oy: -40 });
  quoteCard(c, t, b.land + .2, TL.SIX - .1, '“The top is broken… | one side being a little higher than the other”', "O'MALLEY · SANTAL PARGANAS GAZETTEER · 1910", 1040, { size: 36 });
  if (t > TL.SIX - .1 && t < TL.BROKE + .95) {
    const o = TL.BROKE + .6, L = toScreen3([-r, .19, 0]), R = toScreen3([r, .19, 0]), B0 = toScreen3([-r - .012, .075, 0]), B1 = toScreen3([-r - .012, .172, 0]);
    measure(c, t, TL.SIX - .05, [L[0], L[1] - 30], [R[0], R[1] - 30], '6 INCHES WIDE', { out: o, ly: -60 });
    measure(c, t, TL.SIX + .9, B0, B1, '4 IN HIGH', { out: o, lx: -150, ly: 0, font: '400 54px Anton' });
    if (t > TL.BROKE - .1) { const T0 = toScreen3([-r, .088, 0]), T1 = toScreen3([r, .118, 0]); c.save(); c.strokeStyle = `rgba(255,80,40,${seg(t, TL.BROKE - .1, TL.BROKE + .2) * (1 - seg(t, o, o + .3))})`; c.lineWidth = 6; c.shadowColor = '#FF4020'; c.shadowBlur = 20; c.beginPath(); c.moveTo(T0[0], T0[1] - 52); c.lineTo(T1[0], T1[1] - 52); c.stroke(); c.restore(); }
  }
  dim(c, .55 * R_(t, TL.BROKE + .9, TL.BROKE + 1.3));
  realPic(c, t, TL.BROKE + 1.0, b.b + .1, PICS.baiPaint, [0, 0, 491, 647], 540, 830, 560, 738, 'REAL PAINTING · c. 1870', 'SHIVA LAL · c. 1870 · PUBLIC DOMAIN · WIKIMEDIA COMMONS', { filter: 'contrast(1.05)' });
  jTag(c, t, TL.RAVANA - .1, b.b, 'LEGEND · HINDU TRADITION (1910 GAZETTEER)', 540, 1270 - 140, { size: 26, align: 'center', col: JCOL.red });
  jTag(c, t, TL.LEGEND - .3, b.b, 'ALSO CLAIMED: PARLI VAIJNATH', 540, 1500 - 20, { size: 24, align: 'center', col: JCOL.teal });
}, { from: { lon: 84.5, lat: 23.6, z: .5 } });
// 10 · NAGESHWAR: the brown egg, the silver snake coiled round it, the hood on its stand, the chequered floor
beat(9, (c, u, t, b) => {
  const S = SET[9], a = lerp(.45, -.25, easeIO(clamp(u / 4.5))), r = lerp(2.6, 2.0, easeIO(clamp(u / 4.5)));
  sanct(c, S, t, [Math.sin(a) * r, lerp(1.3, 1.1, clamp(u / 4.5)), Math.cos(a) * r], [0, .6, -.2], { fov: 40, ap: 1.3 });
  jTag(c, t, TL.SNAKE, b.b, 'ALSO CLAIMED: AUNDHA · JAGESHWAR', 540, 1110, { size: 26, align: 'center', col: JCOL.teal });
});
// 11 · RAMESWARAM: two lingas as silhouettes; no camera is allowed in here
beat(10, (c, u, t, b) => {
  const S = SET[10], pos = KF(u, [[0, [.45, .62, 4.3]], [8, [.3, .55, 3.5]]]);
  sanct(c, S, t, pos, [-.05, .4, -.4], { fov: 40, ap: 1.2, oy: 10, set: { arati: R_(t, TL.FIRST - .5, TL.FIRST + .4) }, ex: 1.3 });
  pin3(c, 'RAMALINGAM', S.at.l1, t, TL.RAM, { size: 32, dy: -200, col: '#FFE08A', alpha: fade(t, TL.RAM, TL.NOCAM) });
  pin3(c, 'VISHWALINGAM', S.at.l2, t, TL.HAN, { size: 32, dy: -150, col: '#FFE08A', alpha: fade(t, TL.HAN, TL.NOCAM) });
  jTag(c, t, TL.RAM - .1, TL.NOCAM, 'TRADITION · SHIVA PURANA, KOTIRUDRA 31', 540, 1110, { size: 26, align: 'center' });
  if (t > TL.NOCAM - .1) { noCamera(c, t, TL.NOCAM - .1, 540, 760); text(c, 'NO CAMERA ALLOWED IN HERE', 540, 905, '400 58px Anton', '#FFFFFF', { pop: t - TL.NOCAM, spacing: 2, glow: ['rgba(0,0,0,.95)', 16] }); }
}, { model: 'SILHOUETTES · NO PHOTOGRAPHS ARE ALLOWED' });
// 12 · GRISHNESHWAR: the last: the short black linga on its stepped stone in the wet floor; men take off their shirts
beat(11, (c, u, t, b) => {
  const S = SET[11], pos = KF(u, [[0, [1.7, 1.7, 2.6]], [4.5, [.75, .85, 1.35]]]);
  sanct(c, S, t, pos, [0, .22, 0], { fov: 40, ap: 1.3 });
  jTag(c, t, TL.SHIRTS - .1, b.b, 'LOCAL TRADITION', 540, 1110, { size: 30, align: 'center', col: JCOL.red });
});
// ================= the ask: the twelve and the route, all of India =================
SHOTS.push({ a: TL.ASK, b: TL.CARD, draw(c, u, t) {
  const ex = mapMood(), k = R_(t, TL.ASK, TL.ASK + 2.4);
  PIL.forEach(p => p.set(t, .8)); PHOT.forEach(p => p.set(t, 0)); route(ROUTE.tot, 680 * lerp(.3, 1.08, easeOut(k)) * .005, .95); I3.border.set(1, 2.6, .55);
  render3(c, I3.scene, mapCam(lerp(JL[11].lon, 79.5, k), lerp(JL[11].lat, 21.5, k), lerp(.3, 1.08, easeOut(k))), { exposure: ex * 1.15, fx: lensM() });
  flashAt(c, t, TL.ASK, .8, '#FFE6B0', 5);
  if (k > .9) JL.forEach((s, i) => pin3(c, String(i + 1), [SITE[i][0], SITE[i][1] + 70, SITE[i][2]], t, TL.ASK + 2.2 + i * .05, { size: 32, font: '700 32px Cinzel', col: '#FFE6B0' }));
  if (t > TL.YOU - .2) { const k2 = popK(t - TL.YOU + .2); c.save(); c.translate(540, 830); c.scale(k2, k2); text(c, '? / 12', 0, 0, '400 210px Anton', '#FFD060', { glow: ['rgba(255,150,40,.7)', 40], spacing: 4 }); c.restore(); }
  capBand(c); cornerTag(c, t, TL.ASK, 1e9, '12 JYOTIRLINGAS', JCOL.gold);
} });
// ================= the card =================
SHOTS.push({ a: TL.CARD, b: TL.END + 1, xf: .25, draw(c, u, t) { saleCard(c, u, t); } });
