// kumbhakarna.js: Kumbhakarna, Ravana's giant brother, and the modern NETA who is his "new-age" double, both on
// Mahishasura's rig (mahishasura.js) so they share one silhouette: the barrel chest, the big belly, the same head.
// Load after mahishasura.js and asuras.js (asuraCrown()).
//
// kumbhakarna(x, y, u, o): deep bronze skin, a tall gold mukut with a ruby, gold kundal hoops, a black mane, a huge
//   curling moustache, two small tusks, a maroon sash, an ochre dhoti with a gold border, a big belly (belly .7). His
//   eyes default to 'bored' (the heavy lids of a giant who sleeps six months at a time). Every mahishasura() option
//   works (eyes incl. 'bored' + lid, mouth incl. 'yawn' + mouthK, handL / handR, upper, rot, flip…) and:
//   ghost 0..1   his ghost: the colours drift to a cold blue, a pale mist tail replaces his legs (upper body only),
//                a cold glow behind him. For real see-through, draw him inside ghostLayer() (below).
//   tapas 0..1   palms joined at his chest (the penance pose; hands only, the scene sets the place)
// kmbHead / kmbMouth / kmbHand(x, y, u, o, s) → world [x, y].
//
// neta(x, y, u, o): a middle-aged politician, the reel's "new-age Kumbhakarna": wheat-brown skin, a bald dome with
//   grey side tufts, ear hair and nose hair, a thick black moustache, a white kurta to the knees over a white dhoti,
//   a fat gold chain with a medallion, gold rings on both fists, a gold watch, a big belly (belly 1). Every
//   mahishasura() option works; o.rings: false, o.chain: false take them off.
//
// ghostLayer(alpha, fn): draws fn() (any painting) see-through: the frame so far is snapshotted, fn() paints over it,
//   and the snapshot is laid back on top at (1 - alpha), so alpha 0 = invisible, 1 = solid. Call it outside any
//   camera or inside one; anything drawn after it is solid as usual.
const KMB_PAL = { skin: '#8C5A3C', skinDk: '#663E26', skinLt: '#B27C58', hair: '#1E1618', hairLt: '#45383C', eye: '#FFF2DA', pupil: '#2A1A1E',
  sash: '#8E1E44', sashDk: '#62122E', dhoti: '#D9902A', dhotiDk: '#A8661A', ink: '#2A1A16', mouth: '#4A1620', tongue: '#D86A66' };
const KMB_GHOST = { skin: '#9CC4D6', skinDk: '#6C98B2', skinLt: '#D2EAF2', hair: '#3E5670', hairLt: '#6A86A0', eye: '#F4FBFF', pupil: '#1E2A3E',
  sash: '#7A8EC0', sashDk: '#56689A', dhoti: '#A8C8DA', dhotiDk: '#7EA2BA', gold: '#E6DC9A', goldDk: '#B4AA6E', goldLt: '#FFF6C6', ink: '#24324A', mouth: '#2E3A56', tongue: '#B07A8E', tusk: '#F4FAFF' };
const NETA_PAL = { skin: '#C68A60', skinDk: '#9E643E', skinLt: '#E2AC82', hair: '#26201E', hairLt: '#4A4240', eye: '#FFF8EC', pupil: '#2A1A1E',
  dhoti: '#F7F2E6', dhotiDk: '#D6CDBA', gold: '#EDB43C', goldDk: '#B67D1C', goldLt: '#FFE39A', ink: '#2E2220', mouth: '#5A1E2A', tongue: '#E07A72' };
const NETA_KURTA = { col: '#FBF7EE', dk: '#D9CFBC', lt: '#FFFFFF' };
const NETA_GREY = '#9A9294';

function kmbOpts(o = {}) {
  const g = clamp(o.ghost || 0), base = { ...MHS, ...KMB_PAL };
  const pal = {}; for (const k of Object.keys(base)) pal[k] = g > 0 && KMB_GHOST[k] ? mixCol(base[k], KMB_GHOST[k], g) : base[k];
  for (const k of ['gold', 'goldDk', 'goldLt', 'tusk']) if (g > 0) pal[k] = mixCol(MHS[k], KMB_GHOST[k], g * .8);
  const q = { horns: 'none', ring: false, sword: false, shield: false, stache: 'curl', belly: .7, eyes: 'bored', mouth: 'flat', ...o, pal: { ...pal, ...(o.pal || {}) } };
  if (g > .3 && o.upper == null) q.upper = true;
  const tp = clamp(o.tapas || 0);
  if (tp > 0) { q.handL = [lerp((o.handL || [-4.9, -10.2])[0], -.62, tp), lerp((o.handL || [-4.9, -10.2])[1], -13.6, tp)]; q.handR = [lerp((o.handR || [4.9, -10.2])[0], .62, tp), lerp((o.handR || [4.9, -10.2])[1], -13.6, tp)]; q.fistL = q.fistR = false; }
  const hat = o.hat, INK = q.pal.ink;
  q.hat = (u, sw) => {
    for (const s of [-1, 1]) { const r = ellPts(s * 3.25 * u, -17.6 * u, .55 * u, .7 * u, 14); inkLine([...r, r[0], r[1]], sw * 1.5, q.pal.gold, 'ink', .5); }   // kundal hoops
    asuraCrown(u, sw, { tall: 1.5, gem: g > .5 ? '#E89AAE' : '#D2283A', ink: INK });
    if (hat) hat(u, sw);
  };
  delete q.ghost; delete q.tapas;
  return q;
}
// the mist tail under his ghost (world space, under the waist point)
function kmbMist(x, y, u, k, key) {
  boilSeed('kmb mist ' + key);
  for (let i = 0; i < 6; i++) {
    const a = i / 5, sx = Math.sin(T * 1.6 + i * 1.3) * u * .8 * a;
    paint(ellPts(x + sx + (i % 2 ? .6 : -.6) * u * a, y + a * 6.5 * u, (3.9 - a * 2.6) * u, (1.5 - a * .5) * u, 16), { wash: mixCol('#D2EAF2', '#9CC4D6', a), washOp: 255, ink: null });
  }
  const tip = [x + Math.sin(T * 2.2) * 1.2 * u, y + 8.6 * u];
  paint(ribbon([[x, y + 4 * u], [x + Math.sin(T * 1.8) * u, y + 6.4 * u], tip], 2.2 * u, .1 * u), { wash: '#C2E0EC', ink: null, curv: .5 });
}
function kumbhakarna(x, y, u, o = {}) {
  const g = clamp(o.ghost || 0), q = kmbOpts(o);
  if (g > 0) {
    boilSeed('kmb glow ' + (o.boilKey ?? ''));
    glow(x + (o.dx || 0) * u, y - 13 * u, 15 * u, '#8EC8FF', .5 * g);
    if (q.upper) kmbMist(x + (o.dx || 0) * u, y + (o.dy || 0) * u - 9.6 * u, u, g, o.boilKey ?? '');
  }
  mahishasura(x, y, u, q);
}
function kmbHead(x, y, u, o = {}) { return mahishHead(x, y, u, kmbOpts(o)); }
function kmbMouth(x, y, u, o = {}) { return mahishMouth(x, y, u, kmbOpts(o)); }
function kmbHand(x, y, u, o = {}, s = 1) { return mahishHand(x, y, u, kmbOpts(o), s); }

// ---------------------------------------------------------------- the neta
function netaOpts(o = {}) {
  const C = { ...MHS, ...NETA_PAL, ...(o.pal || {}) }, INK = C.ink;
  const q = { horns: 'none', hair: 'bald', stache: 'none', ring: false, tusks: false, sword: false, shield: false, belly: 1, ears: 'round', kurta: NETA_KURTA, eyes: 'normal', mouth: 'grin', ...o, pal: C };
  const hat = o.hat, face = o.face, chest = o.chest, aL = o.armL, aR = o.armR;
  q.hat = (u, sw) => {   // grey side tufts, ear hair, a few strands combed over the dome, a shine
    for (const s of [-1, 1]) {
      paint(U([[s * 2.55, -20.2], [s * 3.15, -19.6], [s * 3.25, -18.6], [s * 3.0, -17.6], [s * 2.7, -18.2], [s * 2.6, -19.2]], u), { wash: NETA_GREY, ink: INK, sw: sw * .5, curv: .4 });
      for (const k of [0, 1, 2]) inkLine(U([[s * 3.5, -18.9 + k * .25], [s * (3.95 + k * .12), -19.25 + k * .35 + Math.sin(T * 3 + k) * .05]], u), sw * .45, INK, 'inkfine', .3);   // ear hair
    }
    for (const k of [-.5, 0, .5]) inkLine(U([[-2.0, -20.0 + k * .3], [-.4, -21.15 + k * .25], [1.4, -20.9 + k * .3]], u), sw * .35, C.hairLt, 'inkfine', .6);   // the comb-over
    paint(ellPts(-.9 * u, -20.6 * u, .7 * u, .3 * u, 10, 0, -.3), { wash: C.skinLt, ink: null });   // the shine on the dome
    if (hat) hat(u, sw);
  };
  q.face = (u, sw) => {   // a thick black moustache, nose hair
    const m = o.mouth || 'grin', mw = m === 'laugh' || m === 'roar' || m === 'yawn' || m === 'O' ? .2 : 0;
    paint(U([[-1.9, -16.65 - mw], [-1.25, -17.35 - mw], [-.4, -17.45 - mw], [0, -17.3 - mw], [.4, -17.45 - mw], [1.25, -17.35 - mw], [1.9, -16.65 - mw], [1.1, -16.95 - mw], [0, -16.95 - mw], [-1.1, -16.95 - mw]], u), { wash: C.hair, ink: INK, sw: sw * .5, curv: .4 });
    for (const s of [-1, 1]) inkLine(U([[s * .32, -17.6], [s * .38, -17.4]], u), sw * .4, INK, 'inkfine', 0);   // nose hair
    if (face) face(u, sw);
  };
  q.chest = (u, sw) => {   // the fat gold chain and its medallion
    if (o.chain !== false) {
      const ch = [[-2.3, -15.4], [-1.9, -13.6], [-1.0, -12.4], [0, -12.1], [1.0, -12.4], [1.9, -13.6], [2.3, -15.4]];
      inkLine(U(ch, u), sw * 3.6, C.goldDk, 'ink', .5); inkLine(U(ch, u), sw * 2.4, C.gold, 'ink', .5);
      for (let i = 0; i < 9; i++) { const k = i / 8, j = Math.min(5, Math.floor(k * 6)), f = k * 6 - j, px = lerp(ch[j][0], ch[j + 1][0], f), py = lerp(ch[j][1], ch[j + 1][1], f); paint(ellPts(px * u, py * u, .12 * u, .12 * u, 6), { wash: C.goldLt, ink: null }); }
      paint(ellPts(0, -11.35 * u, .75 * u, .75 * u, 16), { wash: C.gold, fill: C.goldDk, fillOp: 50, tex: .3, ink: INK, sw: sw * .55 });
      paint(ellPts(0, -11.35 * u, .38 * u, .38 * u, 10), { wash: '#D2283A', ink: INK, sw: sw * .35 });
      paint(ellPts(-.25 * u, -11.6 * u, .16 * u, .1 * u, 6), { wash: C.goldLt, ink: null });
    }
    if (chest) chest(u, sw);
  };
  const ringHook = (hook, s) => (u, sw) => {   // gold rings on the knuckles and a watch at the wrist
    if (o.rings !== false) {
      for (const k of [-.35, .45]) paint(ellPts(k * u, -.55 * u, .24 * u, .2 * u, 8), { wash: C.gold, ink: INK, sw: sw * .35 });
      paint(ellPts(.45 * u, -.62 * u, .12 * u, .1 * u, 6), { wash: s > 0 ? '#3EAA6A' : '#D2283A', ink: null });
      if (s > 0) { inkLine(U([[-.7, .75], [.7, .75]], u), sw * 2.2, C.goldDk, 'ink', 0); inkLine(U([[-.6, .72], [.6, .72]], u), sw * 1.3, C.gold, 'ink', 0); }
    }
    if (hook) hook(u, sw);
  };
  q.armL = ringHook(aL, -1); q.armR = ringHook(aR, 1);
  delete q.rings; delete q.chain;
  return q;
}
function neta(x, y, u, o = {}) { mahishasura(x, y, u, netaOpts(o)); }
function netaHead(x, y, u, o = {}) { return mahishHead(x, y, u, netaOpts(o)); }
function netaMouth(x, y, u, o = {}) { return mahishMouth(x, y, u, netaOpts(o)); }
function netaHand(x, y, u, o = {}, s = 1) { return mahishHand(x, y, u, netaOpts(o), s); }

// ---------------------------------------------------------------- see-through painting
let GHOST_G = null;
function ghostLayer(alpha, fn) {
  const a = clamp(alpha);
  if (a <= .001) return;
  if (a >= .999) { fn(); return; }
  flushBrush();
  if (!GHOST_G) { GHOST_G = createGraphics(W, H); GHOST_G.pixelDensity(1); }
  const c = GHOST_G.drawingContext; c.clearRect(0, 0, W, H); c.drawImage(drawingContext.canvas, 0, 0, W, H);
  fn();
  flushBrush();
  push(); resetMatrix(); translate(-W / 2, -H / 2); tint(255, 255 * (1 - a)); image(GHOST_G, 0, 0); noTint(); pop();
}

// Model sheet: studio.html?loop=kumbhakarna, or node render.mjs --loop=kumbhakarna --sheet=0.5,2.5 --cols=2 --w=960
(() => {
  LOOPS.kumbhakarna = t => {
    paint(rectPts(-40, -40, W + 80, H + 80), { wash: '#E4DCCF', ink: null });
    const c = t % 4, u = 20;
    kumbhakarna(270, 620, u, { eyes: 'bored', mouth: c < 2 ? 'flat' : 'yawn', mouthK: .5 + .5 * Math.sin(t * 2), boilKey: 'k1' });
    ghostLayer(.7, () => kumbhakarna(800, 620, u, { ghost: 1, eyes: 'bored', lid: .6, mouth: 'smirk', handR: [2.4, -16.4], boilKey: 'k3' }));
    neta(270, 1240, u, { eyes: c < 2 ? 'normal' : 'wide', mouth: c < 2 ? 'grin' : 'O', handR: [5.6, -19.5], boilKey: 'n1' });
    neta(800, 1240, u, { eyes: 'scared', mouth: 'wobble', sweat: frac(t), shake: 1, handL: [-1.2, -14], handR: [1.2, -14], boilKey: 'n2' });
    kumbhakarna(270, 1820, u * .9, { tapas: 1, eyes: 'closed', mouth: 'flat', boilKey: 'k2' });
    kumbhakarna(700, 1700, u * .8, { eyes: 'closed', mouth: 'yawn', mouthK: 1, rot: -Math.PI / 2, boilKey: 'k4' });
  };
  LOOPS.kumbhakarna.len = 4;
})();
