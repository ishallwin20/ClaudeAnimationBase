// office.js: modern office people in the Painted style. Load after bappa.js (U()), clawd.js (eyes() / mouth() /
// emote()) and narada.js (naradaEyes(), naradaMouth_(): the boss's face is Narad's face).
//
// megha(x, y, u, o): a young Indian office worker (LESSONS FROM LEGEND, Karna): Parvati's proportions and face (about
//   25u tall to the top of her bun), wheat skin, black hair in a bun, a cotton kurta (dusty teal with little white
//   butis) over cream churidar, maroon flats, an office lanyard and ID card, gold studs, a small bindi, a thin watch.
//   (x, y) is the ground point under her. Body-local (u, y up negative): feet (±1, -.3) · kurta hem -5.8 · waist -11.6 ·
//   shoulders (±2.6, -16.2) · head centre (0, -19.8), 2.8 × 2.75, scaled 1.18 about the neck (0, -17.6) like parvati().
//   Options:
//     pose:  sit (true: nothing below the kurta's waist is drawn; put a desk in front of her), walk (phase), dx, dy, sq,
//            rot, flip, hx, htilt, lean (u, sideways), slump 0..1 (tired: shoulders and head sink, the head droops)
//     arms:  handL / handR [x, y] in u (default hanging), bendL / bendR (1 = elbow out, both sides), armL / armR hooks
//            (hand space: a pen, a mug, a box), pray 0..1
//     face:  eyes ('normal' | 'look' | 'wide' | 'closed' | 'happy' | 'tired' (half lids) are her own, else Clawd's),
//            lookX / lookY, brow (-1 cross .. 1 raised), mouth ('smile' is her own, else Clawd's), blush, worry 0..1 (the brows' inner
//            ends lift: pleading), wet 0..1 (tears welling on her own eyes; past .5 they run), tears 0..1 (streams), bags 0..1
//            (dark circles under the eyes), specs (round glasses), sweat, seed
//     hair:  hair 'bun' (default) | 'open' (down to the shoulders) | 'pony' (a high ponytail that swings) | 'low' (a low
//            bun at the nape, for a saree) | 'braids' (a schoolgirl's two plaits with ribbons, over her shoulders; pal.ribbon),
//            messy 0..1 (loose strands, a lopsided bun)
//     dress: dress 'kurta' (default) | 'saree' (a cotton saree: pleats to the ankle, a blouse with short sleeves, the
//            pallu across the chest to the left shoulder and down her back; pal.saree / sareeDk / sareeLt / border /
//            blouse / blouseDk) | 'gym' (a fitted tee with short sleeves, track pants with a side stripe, sneakers;
//            pal.tee / teeDk / teeLt / track / trackDk / stripe / sneaker; capri: true cuts the pants at mid-calf); the lanyard and the watch are kurta-only
//            by default (lanyard: true / watch: true bring them back)
//     wife:  sindoor (true: red in the parting), mangalsutra (true: black beads and a gold pendant), bangles (a colour,
//            or [colour, colour]: glass bangles on both wrists)
//     drape: dupatta (a colour: a V across the chest, its ends falling behind the shoulders; dupattaDk) , veil 0..1 (a
//            chunni over her head with a gold border, falling behind the shoulders: pal.veil / veilDk / border)
//     hooks: hat(u, sw) (head space, last: a cap), onFace(u, sw) (head space, over the face), chest(u, sw) (body space,
//            over the dress, under the arms: a garland)
//     look:  pal (overrides MGH: kurta, kurtaDk, print, pant, shoe, lanyard, …; another woman on the same body),
//            lanyard (default true), bindi (default true), emote + emoteK + emoteAge, boilKey, noShadow, swMul
//   Helpers: meghaHead(x, y, u, o), meghaHand(x, y, u, o, s), meghaEye(x, y, u, o, s) → world [x, y].
//
// boss(x, y, u, o): her boss, on Narad's proportions (about 28u tall): wheat skin, slicked hair with grey temples, a
//   neat moustache, a navy suit, a white shirt, a red tie, a red pocket square, a gold watch, black shoes, a small
//   paunch. (x, y) is the ground point under him. Body-local: shoes (±1.3, -.45) · trousers -12..-.6 · blazer
//   -17..-10.4 · shoulders (±3.1, -16.4) · head centre (0, -20.6), 3.2 × 3.05, scaled 1.16 about the neck (0, -18).
//   Options: walk, dx, dy, sq, rot, flip, hx, htilt, lean, puff 0..1 (chest out), handL / handR, bendL / bendR,
//   armL / armR hooks, eyes / mouth / brow / lookX / lookY / blush / sweat (Narad's face: his eyes 'normal' | 'look' |
//   'wide' | 'closed' | 'happy' | 'smug' | 'angry', mouths 'smile' | 'grin' | 'smug' | 'flat' | 'frown' | 'O' | 'open'
//   | …), blazer (default true), tie (default true), moustache (default true; false: a clean upper lip, a young man),
//   stubble 0..1 (a light beard shadow), belly 0..1 (default .5),
//   a village elder (src/village.js): kurta (true: a long kurta to the knee in pal.shirt over a dhoti in pal.trouser),
//   jacket (a colour: a sleeveless bandi over it), pagdi (a colour: a wound turban; pagdiDk, tail: false), stache
//   'handlebar' (big, curled up at the ends; pal.stache), age 0..1 (lines, grey brows), sit (1: cross-legged on the
//   ground or a khatiya; everything above the waist drops by 8.6u, as narada()), hat(u, sw) (head space, last: a police
//   cap), onFace(u, sw), chest(u, sw) (body space, over the clothes), pal (overrides BOS: suit, shirt, tie, …;
//   a colleague in a checked shirt with blazer: false), emote, boilKey, noShadow, swMul.
//   Helpers: bossHead(x, y, u, o), bossHand(x, y, u, o, s) → world [x, y].
const MGH = {
  skin: '#E0A57A', skinDk: '#BE7E56', skinLt: '#F6C8A0', ink: '#3A2228',
  kurta: '#4E8C94', kurtaDk: '#356A72', kurtaLt: '#7EB4B8', print: '#F4EEE2', pant: '#EFE6D6', pantDk: '#CFC2AC', shoe: '#7A2A34',
  saree: '#2E9AA0', sareeDk: '#1E7078', sareeLt: '#6CC8C8', border: '#E8B43A', blouse: '#8E2A3E', blouseDk: '#661A2C',
  tee: '#F0705A', teeDk: '#C24E3C', teeLt: '#FFA48E', track: '#2A3458', trackDk: '#1A2240', stripe: '#F6F2EA', sneaker: '#F6F4F0', sneakerDk: '#C8C4D0', sole: '#E2604A',
  sindoor: '#D2283A', bead: '#1E1A22',
  hair: '#221A22', hairLt: '#4A3E4A', eye: '#2A1A1E', white: '#FFF8EC', lip: '#B85A5E', bindi: '#9A1E2E', gold: '#E8B43A', goldDk: '#B07A1C',
  lanyard: '#D2402E', card: '#FFFDF6', cardBand: '#2E5F5A', bag: '#6A4A8A', specs: '#2A2228', watch: '#5A4A44',
};
function _arm2(sh, ha, b, s) {   // shoulder → hand, the elbow bent out by b (1 = out on both sides)
  const dx = ha[0] - sh[0], dy = ha[1] - sh[1], d = Math.hypot(dx, dy) || 1;
  let nx = -dy / d, ny = dx / d; if (nx * s < 0) { nx = -nx; ny = -ny; }
  return [(sh[0] + ha[0]) / 2 + nx * b, (sh[1] + ha[1]) / 2 + ny * b];
}
function meghaArm(o, s) {
  const sl = clamp(o.slump || 0), sh = [s * 2.35, -16.1 + sl * .5];
  let ha = (s < 0 ? o.handL : o.handR) || [s * 3.3, -11.0];
  const pr = clamp(o.pray || 0); if (pr > 0) ha = [lerp(ha[0], s * .38, pr), lerp(ha[1], -14.1, pr)];
  return [sh, _arm2(sh, ha, (s < 0 ? o.bendL : o.bendR) ?? ((s < 0 ? o.handL : o.handR) ? 1 : .35), s), ha];
}
function _mghWorld(x, y, u, o, px, py) {
  const sq = o.sq || 0, fx = o.flip ? -1 : 1, l = o.lean || 0, r = l * .035;
  const qx = px + l * .6, qy = py + 11.8, hx = qx * Math.cos(r) - qy * Math.sin(r), hy = qx * Math.sin(r) + qy * Math.cos(r) - 11.8;
  const R = o.rot || 0, X = fx * hx * (1 + sq * .6), Y = hy * (1 - sq);
  return [x + (o.dx || 0) * u + (X * Math.cos(R) - Y * Math.sin(R)) * u, y + (o.dy || 0) * u + (X * Math.sin(R) + Y * Math.cos(R)) * u];
}
const _mghHeadY = (o, v) => { const sl = clamp(o.slump || 0); return -17.6 + (v + 17.6) * 1.18 + sl * 1.1; };
function meghaHand(x, y, u, o, s) { const [, , h] = meghaArm(o, s); return _mghWorld(x, y, u, o, h[0], h[1]); }
function meghaHead(x, y, u, o = {}) { return _mghWorld(x, y, u, o, clamp(o.hx || 0, -1, 1) * .45, _mghHeadY(o, -19.8)); }
function meghaEye(x, y, u, o = {}, s = 1) { const hx = clamp(o.hx || 0, -1, 1); return _mghWorld(x, y, u, o, hx * .45 + (hx * .8 + s * 1.1) * 1.18, _mghHeadY(o, -19.7)); }

function megha(x, y, u, o = {}) {
  const C = o.pal ? { ...MGH, ...o.pal } : MGH;
  const id = o.boilKey ?? 'mg' + (++CLAWD_N), rs = p => boilSeed(`megha ${id} ${p}`);
  x += (o.dx || 0) * u;
  const dy = (o.dy || 0) * u, sq = (o.sq || 0) + (o.take || 0), sw = clamp(u / 20, .4, 2) * (o.swMul || 1), J = u * .04;
  const { col, dk, lt } = tintCols({ ...o, col: o.col || C.skin, dk: o.dk || C.skinDk, lt: o.lt || C.skinLt });
  const P = pts => U(pts, u), INK = C.ink, wk = o.walk, hx = clamp(o.hx || 0, -1, 1), lean = o.lean || 0, sit = !!o.sit;
  const sl = clamp(o.slump || 0), ms = clamp(o.messy || 0), hs = wk == null ? 0 : Math.sin(wk * TAU) * .3;
  const dress = o.dress || 'kurta', kur = dress === 'kurta', sar = dress === 'saree', gym = dress === 'gym';

  if (!o.noShadow && !sit) { rs('shadow'); paint(ellPts(x, y + u * .1, u * 3.8, u * .8, 22), { fill: PAL.ink, fillOp: 80, bleed: .25, tex: .3, border: .1, ink: null }); }
  push();
  translate(x, y + dy);
  if (o.rot) rotate(o.rot);
  scale((o.flip ? -1 : 1) * (1 + sq * .6), 1 - sq);
  const headT = () => { translate(hx * .45 * u, sl * 1.1 * u); translate(0, -17.6 * u); scale(1.18); if (o.htilt || sl) rotate((o.htilt || 0) + sl * .12); translate(0, 17.6 * u); };
  const upper = f => { push(); translate(0, -11.8 * u); rotate(lean * .035); translate(lean * .6 * u, 11.8 * u); f(); pop(); };

  // ---- back hair (open hair falls behind the shoulders)
  upper(() => {
    rs('backhair');
    push(); headT();
    if (o.hair === 'open') {
      const sway = Math.sin(T * 1.5) * .12 + hs * .3;
      paint(P([[-3.0, -21.5], [-3.4, -19], [-3.5 + sway, -16.4], [-3.0 + sway, -14.9], [3.0 + sway, -14.9], [3.5 + sway, -16.4], [3.4, -19], [3.0, -21.5], [0, -23.2]]), { wash: C.hair, ink: INK, sw: sw * .75, curv: .4 });
    } else paint(ellPts(0, -20.1 * u, 3.15 * u, 3.05 * u, 26, J), { wash: C.hair, ink: INK, sw: sw * .8 });
    if (o.hair === 'pony') {   // a high ponytail behind the head, swinging out past the right side of the neck
      const sway = Math.sin(T * 2.2 + (o.seed || 0)) * .25 + hs * .6 + (o.ponySwing || 0);
      paint(ribbon(P([[1.2, -23.0], [2.9, -22.6], [3.7 + sway * .5, -20.4], [3.6 + sway, -17.6], [3.1 + sway * 1.3, -15.6]]), 1.25 * u, .45 * u), { wash: C.hair, ink: INK, sw: sw * .7 });
      inkLine(P([[2.6, -22.3], [3.3 + sway * .5, -20.2], [3.25 + sway, -17.8]]), sw * .4, C.hairLt, 'inkfine', .5);
    }
    if (o.hair === 'low') paint(ellPts(1.2 * u, -17.9 * u, 1.5 * u, 1.1 * u, 16, J), { wash: C.hair, ink: INK, sw: sw * .7 });   // the low bun, peeking past the neck
    if (o.veil) {   // the chunni behind: over the head, falling behind the shoulders
      rs('veilback');
      const vs = Math.sin(T * 1.3) * .12 + hs * .3;
      paint(P([[-3.2, -19.2], [-3.25, -21.6], [-2.2, -23.2], [0, -23.75], [2.2, -23.2], [3.25, -21.6], [3.2, -19.2], [3.7, -16.6], [4.1 + vs, -13.2], [3.2 + vs, -12.4], [2.5, -15.2], [-2.5, -15.2], [-3.2 - vs, -12.4], [-4.1 - vs, -13.2], [-3.7, -16.6]]),
        { wash: C.veil, fill: C.veilDk, fillOp: 70, tex: .6, ink: INK, sw: sw * .75, curv: .4 });
      for (const q of [-1, 1]) inkLine(P([[q * (3.2 + vs * q), -12.6], [q * (4.0 + vs * q), -13.3]]), sw * 1.5, C.border, 'ink', 0);
    }
    pop();
    if (o.dupatta) {   // its two ends behind the shoulders
      rs('dupback');
      for (const q of [-1, 1]) paint(ribbon(P([[q * 2.2, -16.6], [q * 3.0, -14.2], [q * 3.3 + hs * .3, -11.4], [q * 3.5 + hs * .7, -8.6]]), 1.3 * u, 1.5 * u), { wash: o.dupatta, fill: o.dupattaDk || C.kurtaDk, fillOp: 50, tex: .5, ink: INK, sw: sw * .7 });
    }
    if (sar) {   // the pallu falling down her back from the left shoulder
      rs('pallback');
      paint(ribbon(P([[-2.4, -16.4], [-3.3, -14], [-3.6 + hs * .3, -11], [-3.9 + hs * .6, -8.6]]), 1.9 * u, 1.8 * u), { wash: C.saree, fill: C.sareeDk, fillOp: 90, tex: .6, ink: INK, sw: sw * .75 });
      inkLine(P([[-3.1, -16], [-4.1, -13.5], [-4.5 + hs * .3, -11], [-4.8 + hs * .6, -8.8]]), sw * 1.5, C.border, 'ink', .5);
    }
  });

  // ---- the saree's pleated skirt to the ankle (feet peeking), or track pants and sneakers, or (kurta) the churidar
  if (sar) {
    rs('skirt');
    if (!sit) for (const s of [-1, 1]) {
      const l = wk == null ? 0 : Math.max(0, Math.sin((wk + (s < 0 ? 0 : .5)) * TAU)) * .5;
      paint(ellPts((s * 1.0) * u, (-.25 - l) * u, .85 * u, .42 * u, 14, J), { wash: col, fill: dk, fillOp: 50, tex: .5, ink: INK, sw: sw * .7 });
      inkLine(P([[s * 1.0 - .5, -.42 - l], [s * 1.0 + .5, -.42 - l]]), sw * .8, C.gold, 'ink', 0);   // an anklet
    }
    const hem = sit ? -8.2 : -.4;
    const skirt = P(sit ? [[-2.1, -11.9], [2.1, -11.9], [2.6, -8.2], [-2.6, -8.2]]
      : [[-2.1, -11.9], [2.1, -11.9], [2.6, -8.5], [3.2, -4.6], [3.6 + hs * .4, -1.5], [3.8 + hs, hem - .1], [0, hem + .1], [-3.8 + hs, hem - .1], [-3.6 + hs * .4, -1.5], [-3.2, -4.6], [-2.6, -8.5]]);
    paint(skirt, { wash: C.saree, fill: C.sareeDk, fillOp: 80, bleed: .06, tex: .7, border: .5, ink: INK, sw: sw * .85, curv: .3 });
    if (!sit) {
      paint(ribbon(P([[-3.7 + hs, -.95], [-1.8 + hs * .5, -.8], [0, -.75], [1.8 + hs * .5, -.8], [3.7 + hs, -.95]]), .7 * u, .7 * u), { wash: C.border, fill: C.goldDk, fillOp: 40, tex: .5, ink: null });
      for (const k of [-.4, .15, .65]) inkLine(P([[k * .5, -10.4], [k * 1.0 + hs * .3, -5.5], [k * 1.5 + hs * .5, -1.5]]), sw * .5, C.sareeDk, 'inkfine', .5);   // the pleats
    }
  } else if (gym && !sit) {
    rs('track');
    for (const s of [-1, 1]) {
      const l = wk == null ? 0 : Math.max(0, Math.sin((wk + (s < 0 ? 0 : .5)) * TAU)) * .7, cx = s * 1.05, ce = o.capri ? -4.2 : -1.3, cw = o.capri ? .82 : .7;
      if (o.capri) paint(P([[cx - .62, -4.6 - l], [cx + .62, -4.6 - l], [cx + .5, -.9 - l], [cx - .5, -.9 - l]]), { wash: col, fill: dk, fillOp: 40, tex: .5, ink: INK, sw: sw * .7 });   // bare calves
      paint(P([[cx - 1.05, -11.6], [cx + 1.05, -11.6], [cx + cw, ce - l], [cx - cw, ce - l]]), { wash: C.track, fill: C.trackDk, fillOp: 60, tex: .5, ink: INK, sw: sw * .75 });
      inkLine(P([[cx + s * .95, -11.2], [cx + s * (cw - .04), ce - .2 - l]]), sw * .9, C.stripe, 'ink', 0);   // the side stripe
      paint(rrPts((cx - cw - .02) * u, (ce - .25 - l) * u, (cw * 2 + .04) * u, .4 * u, .15 * u), { wash: C.trackDk, ink: INK, sw: sw * .5 });   // the cuff
      paint(ellPts((cx + s * .2) * u, (-.6 - l) * u, 1.0 * u, .55 * u, 16, J), { wash: C.sneaker, fill: C.sneakerDk, fillOp: 50, tex: .4, ink: INK, sw: sw * .7 });
      inkLine(P([[cx + s * .2 - .9, -.2 - l], [cx + s * .2 + .9, -.2 - l]]), sw * 1.1, C.sole, 'ink', 0);
      inkLine(P([[cx + s * .2 - .3, -.85 - l], [cx + s * .2 + .3, -.75 - l]]), sw * .4, C.sneakerDk, 'inkfine', 0);   // laces
    }
  } else if (!gym && !sit) {
    rs('legs');
    for (const s of [-1, 1]) {
      const l = wk == null ? 0 : Math.max(0, Math.sin((wk + (s < 0 ? 0 : .5)) * TAU)) * .7, cx = s * 1.0;
      paint(P([[cx - .75, -6.4], [cx + .75, -6.4], [cx + .5, -.7 - l], [cx - .5, -.7 - l]]), { wash: C.pant, fill: C.pantDk, fillOp: 60, tex: .5, ink: INK, sw: sw * .75 });
      for (const k of [-1.6, -2.1, -2.6]) inkLine(P([[cx - .5, k - l], [cx + .5, k - l + .1]]), sw * .35, C.pantDk, 'inkfine', .3);   // the churidar's gathers
      paint(ellPts((cx + s * .15) * u, (-.42 - l) * u, .85 * u, .42 * u, 14, J), { wash: C.shoe, ink: INK, sw: sw * .7 });
    }
  }

  upper(() => {
    // ---- the kurta: an A-line to the knee, slits at the sides, little butis
    if (sar) {   // ---- the saree: a bare midriff, the blouse, the pallu across the chest
      rs('torso');
      paint(P([[-2.25, -16.6], [2.25, -16.6], [2.35, -14], [2.05, -11.7], [-2.05, -11.7], [-2.35, -14]]), { wash: col, fill: dk, fillOp: 40, tex: .5, ink: INK, sw: sw * .8, curv: .3 });
      paint(P([[-2.55, -16.85], [2.55, -16.85], [2.6, -14.6], [1.9, -13.8], [-1.9, -13.8], [-2.6, -14.6]]), { wash: C.blouse, fill: C.blouseDk, fillOp: 70, tex: .6, ink: INK, sw: sw * .8, curv: .3 });
      paint(P([[-.95, -16.85], [.95, -16.85], [.5, -15.75], [0, -15.55], [-.5, -15.75]]), { wash: col, ink: INK, sw: sw * .5, curv: .4 });   // the neckline
      rs('pallu');
      paint(ribbon(P([[2.2, -11.0], [1.4, -12.7], [-.1, -14.5], [-1.7, -16.2], [-2.55, -16.95]]), 2.3 * u, 1.7 * u), { wash: C.saree, fill: C.sareeDk, fillOp: 60, tex: .6, ink: INK, sw: sw * .8 });
      inkLine(P([[2.95, -11.5], [2.1, -13.2], [.5, -15.1], [-.9, -16.7], [-1.7, -17.3]]), sw * 1.4, C.border, 'ink', .5);
      for (const k of [.3, .55]) inkLine(P([[lerp(2.2, -2.5, k) - .5, lerp(-11, -16.9, k) + .3], [lerp(2.2, -2.5, k) + .4, lerp(-11, -16.9, k) - .5]]), sw * .4, C.sareeDk, 'inkfine', .4);   // folds
    } else if (gym) {   // ---- a fitted tee to the hip
      rs('tee');
      const tee = P([[-2.2, -16.85], [2.2, -16.85], [2.65, -16.2], [2.6, -14.2], [2.25, -12.2], [2.45, -10.4], [-2.45, -10.4], [-2.25, -12.2], [-2.6, -14.2], [-2.65, -16.2]]);
      paint(tee, { wash: C.tee, fill: C.teeDk, fillOp: 70, bleed: .06, tex: .6, border: .5, ink: INK, sw: sw * .85, curv: .2 });
      paint(ellPts(-1.1 * u, -15.2 * u, .9 * u, .6 * u, 12, 0, -.3), { fill: C.teeLt, fillOp: 90, bleed: .2, tex: .6, ink: null });
      paint(starPts(1.2 * u, -14.8 * u, .42 * u, .45, 5), { wash: C.stripe, ink: INK, sw: sw * .3 });   // a little star logo
      paint(P([[-.9, -16.85], [.9, -16.85], [.45, -16.0], [0, -15.9], [-.45, -16.0]]), { wash: col, ink: INK, sw: sw * .5, curv: .4 });   // the crew neck
      inkLine(P([[-.95, -16.8], [-.45, -15.95], [0, -15.85], [.45, -15.95], [.95, -16.8]]), sw * .8, C.teeDk, 'ink', .4);
    }
    if (kur) {
    rs('kurta');
    const hem = sit ? -8.2 : -5.8;
    const kurta = P([[-2.2, -16.85], [2.2, -16.85], [2.7, -16.2], [2.75, -14.2], [2.45, -11.6], [3.0 + hs * .3, -8.2], [3.35 + hs, hem], [-3.35 + hs, hem], [-3.0 + hs * .3, -8.2], [-2.45, -11.6], [-2.75, -14.2], [-2.7, -16.2]]);
    paint(kurta, { wash: C.kurta, fill: C.kurtaDk, fillOp: 70, bleed: .06, tex: .6, border: .5, ink: INK, sw: sw * .85, curv: .2 });
    paint(ellPts(-1.2 * u, -15.2 * u, 1.0 * u, .7 * u, 12, 0, -.3), { fill: C.kurtaLt, fillOp: 90, bleed: .2, tex: .6, ink: null });
    for (let i = 0; i < 14; i++) { const bx = -2.2 + (i % 4) * 1.45 + (Math.floor(i / 4) % 2) * .7, by = -15.5 + Math.floor(i / 4) * 2.4; if (by < hem + .4 && Math.abs(bx) < 2.9) paint(ellPts(bx * u, by * u, .12 * u, .12 * u, 6), { wash: C.print, ink: null }); }
    if (!sit) for (const s of [-1, 1]) inkLine(P([[s * 3.0, -8.4], [s * 3.3 + hs, hem]]), sw * .5, C.kurtaDk, 'inkfine', 0);
    }
    rs('neck');
    paint(P([[-.7, -18.0], [.7, -18.0], [.75, -16.7], [-.75, -16.7]]), { wash: col, fill: dk, fillOp: 50, tex: .5, ink: INK, sw: sw * .6 });
    if (kur) {
      paint(P([[-.95, -16.75], [.95, -16.75], [.4, -15.7], [0, -15.5], [-.4, -15.7]]), { wash: col, ink: INK, sw: sw * .55, curv: .4 });   // the neckline
      inkLine(P([[0, -15.5], [0, -14.4]]), sw * .5, C.kurtaDk, 'inkfine', 0);
    }
    if (o.mangalsutra) {   // black beads in a V, a gold pendant
      rs('mangalsutra');
      const mv = P([[-1.0, -16.9], [-.6, -15.9], [0, -15.2], [.6, -15.9], [1.0, -16.9]]);
      inkLine(mv, sw * 1.1, C.bead, 'ink', .5);
      for (const [mx, my] of through(mv).filter((_, i) => i % 2 === 0)) paint(ellPts(mx, my, .1 * u, .1 * u, 6), { wash: C.gold, ink: null });
      paint(P([[0, -15.3], [.28, -14.95], [0, -14.55], [-.28, -14.95]]), { wash: C.gold, ink: INK, sw: sw * .35 });
    }
    if (o.lanyard ?? kur) {
      rs('lanyard');
      for (const s of [-1, 1]) inkLine(P([[s * .95, -16.75], [s * .45, -14.6], [0, -13.6]]), sw * 1.1, C.lanyard, 'ink', .3);
      paint(rrPts(-.55 * u, -13.6 * u, 1.1 * u, 1.45 * u, .12 * u), { wash: C.card, ink: INK, sw: sw * .45 });
      paint(rectPts(-.55 * u, -13.6 * u, 1.1 * u, .35 * u), { wash: C.cardBand, ink: null });
      paint(ellPts(0, -12.85 * u, .22 * u, .25 * u, 8), { wash: '#C8B8A8', ink: null });
      inkLine(P([[-.32, -12.4], [.32, -12.4]]), sw * .3, '#8A8A90', 'inkfine', 0);
    }

    if (o.dupatta) {   // the V across the chest
      rs('dupatta');
      paint(ribbon(P([[-2.35, -16.85], [-1.5, -14.9], [0, -14.0], [1.5, -14.9], [2.35, -16.85]]), 1.15 * u, 1.15 * u), { wash: o.dupatta, fill: o.dupattaDk || C.kurtaDk, fillOp: 40, tex: .5, ink: INK, sw: sw * .65 });
      inkLine(P([[-1.9, -16.3], [-1.1, -14.7], [0, -14.05], [1.1, -14.7], [1.9, -16.3]]), sw * .4, o.dupattaDk || C.kurtaDk, 'inkfine', .5);
    }
    if (o.chest) { rs('chest'); o.chest(u, sw); }
    if (o.hair === 'braids') {   // two plaits over her shoulders, a ribbon bow at the end of each
      rs('braids');
      for (const q of [-1, 1]) {
        const bs = Math.sin(T * 1.8 + q) * .1 + hs * .5, br = P([[q * 2.7 + hx * .4, -18.9], [q * 3.15 + hx * .2, -17.2], [q * 2.95 + bs, -15.2], [q * 2.7 + bs * 1.3, -13.2]]);
        paint(ribbon(br, 1.05 * u, .7 * u), { wash: C.hair, ink: INK, sw: sw * .7 });
        const BC = through(br); for (let k = 2; k < BC.length - 1; k += 2) { const [bx, by] = BC[k]; inkLine([[bx - .4 * u, by - .2 * u], [bx, by + .2 * u], [bx + .4 * u, by - .2 * u]], sw * .45, C.hairLt, 'inkfine', .3); }
        const ex = (q * 2.7 + bs * 1.3) * u, ey = -13.0 * u, rb = C.ribbon || '#D2283A';
        for (const z of [-1, 1]) paint([[ex, ey], [ex + z * .75 * u, ey - .45 * u], [ex + z * .8 * u, ey + .35 * u]], { wash: rb, ink: INK, sw: sw * .45, curv: .3 });
        paint(ellPts(ex, ey, .2 * u, .22 * u, 8), { wash: rb, ink: INK, sw: sw * .35 });
        paint(P([[q * 2.7 + bs * 1.3 - .25, -12.8], [q * 2.7 + bs * 1.3 + .25, -12.8], [q * 2.7 + bs * 1.3 + .1, -12.0], [q * 2.7 + bs * 1.3 - .1, -12.0]]), { wash: C.hair, ink: INK, sw: sw * .4 });
      }
    }

    // ---- head
    push(); headT();
    rs('head');
    const head = ellPts(0, -19.8 * u, 2.8 * u, 2.75 * u, 30, J);
    paint(head, { wash: col, ink: null });
    paint(ellPts((-1 + hx) * u, -20.8 * u, 1.5 * u, .8 * u, 14, J * 2, -.2), { fill: lt, fillOp: 130, bleed: .2, tex: .85, border: .8, ink: null });
    paint(ellPts(0, -17.7 * u, 2 * u, .7 * u, 14, J), { fill: dk, fillOp: 60, bleed: .1, tex: .6, border: .5, ink: null });
    paint(head, { ink: INK, sw });
    rs('studs');
    for (const s of [-1, 1]) paint(ellPts(s * 2.78 * u, -18.9 * u, .17 * u, .17 * u, 8), { wash: C.gold, ink: INK, sw: sw * .3 });
    rs('hairfront');   // a side parting, the fringe swept to screen right, a lock at each temple
    paint(P([[-2.85, -19.0], [-3.05, -21.0], [-2.3, -22.4], [-1.1, -22.85], [-.4, -22.6], [.6, -22.95], [2.2, -22.4], [3.05, -21.0], [2.85, -19.0], [2.55, -20.3], [1.9, -20.9], [.9, -21.25], [-.2, -21.7], [-.9, -21.4], [-1.7, -21.1], [-2.45, -20.4]]),
      { wash: C.hair, ink: INK, sw: sw * .85, curv: .4 });
    inkLine(P([[-.55, -22.65], [.4, -21.7], [1.6, -21.1]]), sw * .45, C.hairLt, 'inkfine', .5);
    inkLine(P([[-2.3, -21.6], [-1.4, -22.3], [-.6, -22.5]]), sw * .45, C.hairLt, 'inkfine', .5);
    if (o.sindoor) { rs('sindoor'); inkLine(P([[-.42, -22.85], [-.36, -22.3]]), sw * 1.3, C.sindoor, 'ink', 0); }
    if (o.hair === 'pony') { rs('scrunchie'); paint(ellPts(1.5 * u, -23.0 * u, .42 * u, .5 * u, 10, 0, .5), { wash: C.tee, ink: INK, sw: sw * .4 }); }
    if (o.veil) {   // the chunni's front edge over the crown of her head, a gold border
      rs('veilfront');
      paint(ribbon(P([[-3.05, -18.9], [-3.0, -21.0], [-2.0, -22.6], [0, -23.2], [2.0, -22.6], [3.0, -21.0], [3.05, -18.9]]), 1.0 * u, .75 * u), { wash: C.veil, fill: C.veilDk, fillOp: 50, tex: .6, ink: INK, sw: sw * .7 });
      inkLine(P([[-2.65, -19.0], [-2.5, -20.8], [-1.65, -22.05], [0, -22.6], [1.65, -22.05], [2.5, -20.8], [2.65, -19.0]]), sw * 1.6, C.border, 'ink', .5);
    }
    if (!o.hair || o.hair === 'bun') {   // the bun, on top and a little to one side; messy pulls it askew and lets strands loose
      rs('bun');
      const bx = .5 + ms * .6, by = -23.25 + ms * .15;
      paint(ellPts(bx * u, by * u, 1.35 * u, 1.05 * u, 18, J * (1 + ms * 2), ms * .3), { wash: C.hair, ink: INK, sw: sw * .8 });
      inkLine(P([[bx - .9, by + .2], [bx - .1, by - .6], [bx + .9, by - .1]]), sw * .4, C.hairLt, 'inkfine', .5);
      paint(rrPts((bx - .8) * u, (by + .55) * u, 1.6 * u, .38 * u, .15 * u), { wash: '#C8324A', ink: INK, sw: sw * .35 });   // a scrunchie
      if (ms > 0) {
        rs('strands');
        const wv = Math.sin(T * 1.7) * .08;
        for (let i = 0; i < Math.round(ms * 9); i++) {   // short curly wisps all round the bun
          const a = -Math.PI * (.05 + .9 * i / 8) + (hash(i * 3.3) - .5) * .3, r0 = 1.15, r1 = 1.55 + hash(i * 1.7) * .45, cv = (hash(i * 5.1) - .5) * .7;
          const p0 = [bx + Math.cos(a) * r0 * 1.15, by + Math.sin(a) * r0 * .9], p2 = [bx + Math.cos(a + cv * .4) * r1 * 1.15, by + Math.sin(a + cv * .4) * r1 * .9];
          inkLine(P([p0, [lerp(p0[0], p2[0], .5) + cv * .35 + wv, lerp(p0[1], p2[1], .5)], p2]), sw * .38, C.hair, 'inkfine', .7);
        }
        for (const s of [-1, 1]) inkLine(P([[s * 2.4, -21.6], [s * 2.95 + wv, -20.0], [s * 2.7, -18.4 - (s > 0 ? .3 : 0)]]), sw * .55 * ms, C.hair, 'inkfine', .6);   // loose locks by the face
      }
    }

    push(); translate(hx * .8 * u, 0);
    if (o.bindi !== false) { rs('bindi'); paint(ellPts(0, -20.6 * u, .13 * u, .13 * u, 8), { wash: C.bindi, ink: null }); }
    if (o.blush) for (const s of [-1, 1]) paint(ellPts(s * 1.75 * u, -18.7 * u, .65 * u, .35 * u, 14), { fill: PAL.rose, fillOp: 150 * clamp(o.blush), bleed: .2, tex: .4, ink: null });
    rs('eyes');
    const kinds = Array.isArray(o.eyes) ? o.eyes : o.eyes === 'wink' ? ['normal', 'closed'] : [o.eyes || 'normal', o.eyes || 'normal'];
    const own = k => ['normal', 'look', 'wide', 'closed', 'happy', 'tired'].includes(k), br = clamp(o.brow || 0, -1, 1);
    const bags = clamp(o.bags || 0);
    if (bags > 0) for (const s of [-1, 1]) {   // dark circles, under the eyes
      paint(ellPts(s * 1.15 * u, -19.05 * u, .62 * u, .3 * u, 12), { fill: '#7A4A6E', fillOp: 190 * bags, bleed: .25, tex: .4, ink: null });
      inkLine(P([[s * .65, -19.2], [s * 1.15, -18.9], [s * 1.65, -19.2]]), sw * .7 * bags, '#6A3A58', 'inkfine', .5);
    }
    if (kinds.every(own)) {
      const lx = (o.lookX || 0) * u * .2, ly = (o.lookY || 0) * u * .15;
      const blink = ((T * .9 + (o.seed || 0) * 1.7 + 1.6) % 3.3) < .12;
      [-1, 1].forEach((s, i) => {
        const k = (o.squint || 0) > .5 ? 'closed' : kinds[i], ex = s * 1.1 * u, ey = -19.7 * u, wide = k === 'wide', tired = k === 'tired';
        const bry = -20.55 - (wide ? .3 : 0) - Math.max(0, br) * .3, inner = (br < 0 ? -br * .3 : br > 0 ? -br * .1 : 0) - clamp(o.worry || 0) * .42;   // cross pulls the inner end down
        inkLine(P([[s * .6, bry + inner], [s * 1.1, bry - .2], [s * 1.65, bry + (tired ? .15 : 0) + clamp(o.worry || 0) * .18]]), sw * (o.worry ? .85 : .6), C.hair, 'inkfine', .5);
        if (k === 'closed' || k === 'happy' || (blink && !wide)) {
          const c = k === 'happy' ? -.25 : .2;
          inkLine([[ex - .55 * u, ey], [ex, ey + c * u], [ex + .55 * u, ey]], sw * 1.1, INK, 'ink', .5);
          inkLine([[ex + s * .5 * u, ey], [ex + s * .75 * u, ey - .15 * u]], sw * .6, INK, 'inkfine', 0);
          return;
        }
        const rx = (wide ? .62 : .55) * u, ry = (wide ? .58 : o.wet ? .47 : .4) * u;
        paint(ellPts(ex, ey, rx, ry, 16), { wash: C.white, ink: null });
        paint(ellPts(ex + lx, ey + ly + (tired ? .08 * u : 0), .3 * u, .36 * u, 12), { wash: C.eye, ink: null });
        paint(ellPts(ex + lx - .1 * u, ey + ly - .12 * u + (tired ? .1 * u : 0), .1 * u, .11 * u, 8), { wash: C.white, ink: null });
        if (tired) {   // heavy lids: skin over the top half
          const l0 = ey - ry * .05;
          paint([[ex - rx * 1.2, ey - ry * 1.5], [ex + rx * 1.2, ey - ry * 1.5], [ex + rx * 1.2, l0], [ex - rx * 1.2, l0]], { wash: col, ink: null });
          inkLine([[ex - rx * 1.05, l0 + .03 * u], [ex + rx * 1.05, l0 - .02 * u], [ex + rx * 1.35, l0 - .2 * u]].map(([a, b]) => [s < 0 ? 2 * ex - a : a, b]), sw * 1.2, INK, 'ink', .4);
        } else if (o.worry) inkLine([[ex - rx * .95, ey - ry * .75], [ex - rx * .3, ey - ry * 1.1], [ex + rx * .45, ey - ry * .95], [ex + rx * 1.1, ey - ry * .1], [ex + rx * 1.35, ey + ry * .05]].map(([a, b]) => [s < 0 ? 2 * ex - a : a, b]), sw * .95, INK, 'ink', .5);   // worried: the lid slopes down and out, no flick
        else inkLine([[ex - rx * 1.05, ey + ry * .1], [ex - rx * .3, ey - ry * 1.05], [ex + rx * .5, ey - ry * 1], [ex + rx * 1.15, ey - ry * .3], [ex + rx * 1.4, ey - ry * .8]].map(([a, b]) => [s < 0 ? 2 * ex - a : a, b]), sw * 1.2, INK, 'ink', .5);
        if (o.wet) wetEye(ex, ey, rx, ry, u, clamp(o.wet), s);
      });
    } else { push(); translate(0, -19.7 * u); scale(.44); translate(0, 6 * u); eyes(u, o, sw / .44 * .85, [-1, 1], 0); pop(); }
    if (o.specs) {
      rs('specs');
      for (const s of [-1, 1]) paint(ellPts(s * 1.15 * u, -19.65 * u, .88 * u, .72 * u, 18), { ink: C.specs, sw: sw * .75 });
      inkLine(P([[-.3, -19.85], [0, -20.0], [.3, -19.85]]), sw * .7, C.specs, 'ink', .5);
      for (const s of [-1, 1]) inkLine(P([[s * 2.02, -19.8], [s * 2.75, -20.0]]), sw * .6, C.specs, 'ink', 0);
      for (const s of [-1, 1]) inkLine(P([[s * 1.15 - .45, -19.9], [s * 1.15 - .15, -20.2]]), sw * .35, '#FFFFFF', 'inkfine', 0);   // glint
    }
    rs('nose');
    inkLine(P([[.02, -19.2], [-.08, -18.85], [.12, -18.75]]), sw * .5, C.skinDk, 'inkfine', .5);
    rs('mouth');
    if (!o.mouth || o.mouth === 'smile') {
      paint(P([[-.5, -18.3], [0, -18.05], [.5, -18.3], [0, -18.18]]), { wash: C.lip, ink: null, curv: .5 });
      inkLine(P([[-.55, -18.32], [0, -18.02], [.55, -18.32]]), sw * .6, INK, 'inkfine', .6);
    } else { push(); translate(0, -18.3 * u); scale(.36); translate(0, 4.3 * u); mouth(u, o.mouth, sw / .36 * .8); pop(); }
    if (o.sweat) { rs('sweat'); paint(P([[2.3, -22.2], [2.65, -21.4], [2.3, -21.0], [1.95, -21.4]]), { wash: '#9ED0F0', ink: INK, sw: sw * .4, curv: .6 }); }
    const tr = clamp(o.tears || 0);
    if (tr > 0) { rs('tears'); for (const q of [-1, 1]) { const len = .5 + tr * 1.5; paint(ribbon(P([[q * 1.15, -19.25], [q * 1.25, -19.25 + len * .5], [q * 1.2, -19.25 + len]]), .15 * u, .28 * u), { wash: '#9ED0F0', washOp: 225, ink: null }); paint(ellPts(q * 1.2 * u, (-19.2 + len) * u, .19 * u, .23 * u, 8), { wash: '#9ED0F0', ink: null }); } }
    if (o.onFace) { rs('onface'); o.onFace(u, sw); }
    pop();
    if (o.hat) { rs('hat'); o.hat(u, sw); }
    pop();

    // ---- arms, last: 3/4 sleeves, a thin watch on the left wrist
    for (const s of [-1, 1]) {
      rs('arm' + s);
      const [sh, el, ha] = meghaArm(o, s), hook = s < 0 ? o.armL : o.armR;
      paint(ribbon(P([sh, el, ha]), 1.0 * u, .7 * u), { wash: col, fill: dk, fillOp: 40, tex: .5, ink: INK, sw: sw * .8 });
      if (kur) {
        const cuff = [lerp(el[0], ha[0], .35), lerp(el[1], ha[1], .35)];
        paint(ribbon(P([sh, el, cuff]), 1.15 * u, 1.0 * u), { wash: C.kurta, fill: C.kurtaDk, fillOp: 60, tex: .5, ink: INK, sw: sw * .75 });
      } else {   // a short sleeve: the blouse's or the tee's
        const sl2 = [lerp(sh[0], el[0], sar ? .5 : .6), lerp(sh[1], el[1], sar ? .5 : .6)];
        paint(ribbon(P([[sh[0] - s * .15, sh[1] - .2], sl2]), 1.3 * u, 1.15 * u), { wash: sar ? C.blouse : C.tee, fill: sar ? C.blouseDk : C.teeDk, fillOp: 60, tex: .5, ink: INK, sw: sw * .75 });
      }
      if (o.bangles) {   // glass bangles, two rings at the wrist
        const bc = [].concat(o.bangles), d = Math.hypot(ha[0] - el[0], ha[1] - el[1]) || 1, nx = -(ha[1] - el[1]) / d * .42, ny = (ha[0] - el[0]) / d * .42;
        [.74, .82].forEach((k, i) => { const wx = lerp(el[0], ha[0], k), wy = lerp(el[1], ha[1], k); inkLine(P([[wx - nx, wy - ny], [wx + nx, wy + ny]]), sw * 1.1, bc[i % bc.length], 'ink', 0); });
      }
      if (s < 0 && (o.watch ?? kur)) { const d = Math.hypot(ha[0] - el[0], ha[1] - el[1]) || 1, nx = -(ha[1] - el[1]) / d * .4, ny = (ha[0] - el[0]) / d * .4, wx = lerp(el[0], ha[0], .8), wy = lerp(el[1], ha[1], .8); inkLine(P([[wx - nx, wy - ny], [wx + nx, wy + ny]]), sw * 1.3, C.watch, 'ink', 0); }
      if ((o.pray || 0) > .5) {
        if (s > 0) { paint(P([[-.48, -13.5], [-.44, -14.8], [0, -15.8], [.44, -14.8], [.48, -13.5], [0, -13.2]]), { wash: col, ink: INK, sw: sw * .65, curv: .4 }); inkLine(P([[0, -15.6], [0, -13.4]]), sw * .45, INK, 'inkfine', 0); }
        continue;
      }
      push(); translate(ha[0] * u, ha[1] * u);
      paint(ellPts(0, 0, .58 * u, .54 * u, 14, J), { wash: col, ink: INK, sw: sw * .7 });
      if (hook) hook(u, sw);
      pop();
    }
  });
  pop();

  if (o.emote) {
    rs('emote');
    const top = EMOTE_TOP.includes(o.emote), dir = o.flip ? -1 : 1;
    emote(o.emote, top ? x : x + dir * 4.6 * u, y + dy + (top ? -27 : -22) * u * (1 - sq), u * 1.1, o.emoteK ?? 1, o.emoteAge ?? T);
  }
  rs('after');
}

// ---------------------------------------------------------------- the boss
const BOS = {
  skin: '#D8A276', skinDk: '#B07A50', skinLt: '#F0C49C', ink: '#24202E',
  suit: '#26345E', suitDk: '#17203E', suitLt: '#4A5A8A', shirt: '#F6F4F0', shirtDk: '#D6D2CC', tie: '#C8283A', tieDk: '#8E1A28',
  trouser: '#2A2F44', trouserDk: '#1A1E2E', shoe: '#1A1416', belt: '#3A2418', gold: '#E8B43A', goldDk: '#B07A1C',
  hair: '#1E1A20', hairLt: '#4A4450', grey: '#B8B4BC',
};
function bossArm(o, s) {
  const pf = clamp(o.puff || 0), sh = [s * 3.1 * (1 + pf * .06), -16.4];
  const ha = (s < 0 ? o.handL : o.handR) || [s * 3.6, -10.4];
  return [sh, _arm2(sh, ha, (s < 0 ? o.bendL : o.bendR) ?? .6, s), ha];
}
function bossHand(x, y, u, o, s) { const [, , h] = bossArm(o, s); return naradaLocal(x, y, u, o, h[0], h[1]); }
function bossHead(x, y, u, o = {}) { return naradaLocal(x, y, u, o, clamp(o.hx || 0, -1, 1) * .5, _nrH(-20.6) - (o.puff || 0) * .3); }

function boss(x, y, u, o = {}) {
  const C = o.pal ? { ...BOS, ...o.pal } : BOS;
  const id = o.boilKey ?? 'bs' + (++CLAWD_N), rs = p => boilSeed(`boss ${id} ${p}`);
  x += (o.dx || 0) * u;
  const dy = (o.dy || 0) * u, sq = (o.sq || 0) + (o.take || 0), sw = clamp(u / 20, .4, 2) * (o.swMul || 1), J = u * .04;
  const { col, dk, lt } = tintCols({ ...o, col: o.col || C.skin, dk: o.dk || C.skinDk, lt: o.lt || C.skinLt });
  const P = pts => U(pts, u), INK = C.ink, wk = o.walk, hx = clamp(o.hx || 0, -1, 1), lean = o.lean || 0;
  const pf = clamp(o.puff || 0), bl = clamp(o.belly ?? .5), kt = !!o.kurta, bz = o.blazer !== false && !kt, sit = !!o.sit;

  if (!o.noShadow) { rs('shadow'); paint(ellPts(x, y + u * .1, u * (sit ? 6.4 : 4.4), u * .9, 22), { fill: PAL.ink, fillOp: 80, bleed: .25, tex: .3, border: .1, ink: null }); }
  push();
  translate(x, y + dy);
  if (o.rot) rotate(o.rot);
  scale((o.flip ? -1 : 1) * (1 + sq * .6), 1 - sq);
  const upper = f => { push(); if (sit) translate(0, NRD_SIT * u); translate(0, -12 * u); rotate(lean * .07); translate(0, 12 * u); f(); pop(); };
  const headT = () => { translate(hx * .5 * u, -pf * .3 * u); translate(0, -18 * u); if (o.htilt) rotate(o.htilt); rotate(-pf * .06); scale(NRD_HS); translate(0, 18 * u); };

  // ---- trousers and shoes
  rs('legs');
  if (sit) {   // cross-legged: the dhoti over the knees, a foot under each
    for (const s of [-1, 1]) paint(ellPts(s * 2.5 * u, -.35 * u, 1.25 * u, .5 * u, 14, J, s * .1), { wash: col, fill: dk, fillOp: 40, tex: .5, ink: INK, sw: sw * .7 });
    paint(P([[-5.6, -.4], [-6.0, -1.7], [-4.4, -3.4], [-2, -4.0], [0, -3.6], [2, -4.0], [4.4, -3.4], [6.0, -1.7], [5.6, -.4], [3.2, -.9], [0, -.5], [-3.2, -.9]]), { wash: C.trouser, fill: C.trouserDk, fillOp: 60, tex: .6, ink: INK, sw: sw * .85, curv: .4 });
    for (const s of [-1, 1]) inkLine(P([[s * 5.2, -1.4], [s * 2.6, -1.9], [s * .4, -1.2]]), sw * .5, C.trouserDk, 'inkfine', .5);
  } else for (const s of [-1, 1]) {
    const l = wk == null ? 0 : Math.max(0, Math.sin((wk + (s < 0 ? 0 : .5)) * TAU)) * .8, cx = s * 1.3;
    paint(P([[cx - 1.05, -12.2], [cx + 1.05, -12.2], [cx + .85, -.8 - l], [cx - .85, -.8 - l]]), { wash: C.trouser, fill: C.trouserDk, fillOp: 60, tex: .5, ink: INK, sw: sw * .8 });
    inkLine(P([[cx, -11], [cx, -1.2 - l]]), sw * .4, C.trouserDk, 'inkfine', 0);   // the crease
    paint(ellPts((cx + s * .25) * u, (-.5 - l) * u, 1.25 * u, .55 * u, 16, J), { wash: C.shoe, ink: INK, sw: sw * .8 });
    paint(ellPts((cx + s * .1) * u, (-.75 - l) * u, .4 * u, .14 * u, 8), { wash: '#6A6070', ink: null });   // a shine
  }

  upper(() => {
    // ---- shirt, belly, belt
    rs('shirt');
    push(); translate(0, -14.6 * u); scale(1 + pf * .12, 1 + pf * .05); translate(0, 14.6 * u);
    if (kt) {   // ---- a long kurta to the knee (to the lap when he sits), a buttoned placket, a bandi over it
      const hs = wk == null ? 0 : Math.sin(wk * TAU) * .25, hem = sit ? -11.2 : -6.0;
      const kb = P([[-3.0, -17.0], [3.0, -17.0], [3.25, -14.6], [3.0 + bl * .6, -13.0], [3.1 + bl * .5, -11.4], ...(sit ? [] : [[3.5 + bl * .3 + hs, hem]]), ...(sit ? [] : [[-3.5 - bl * .3 + hs, hem]]), [-3.1 - bl * .5, -11.4], [-3.0 - bl * .6, -13.0], [-3.25, -14.6]]);
      paint(kb, { wash: C.shirt, fill: C.shirtDk, fillOp: 55, tex: .5, ink: INK, sw: sw * .85, curv: .2 });
      inkLine(P([[0, -16.6], [0, -13.2]]), sw * .5, C.shirtDk, 'inkfine', 0);
      for (const yy of [-15.9, -15.0, -14.1]) paint(ellPts(.02 * u, yy * u, .12 * u, .12 * u, 6), { wash: C.gold, ink: null });
      if (!sit) for (const k of [-1.7, 1.6]) inkLine(P([[k * .8, -11.8], [k + hs * .5, hem + .5]]), sw * .45, C.shirtDk, 'inkfine', .3);
      if (o.jacket) for (const s of [-1, 1]) {
        paint(P([[s * 3.1, -17.05], [s * 1.0, -17.05], [s * .7, -14.6], [s * .95, -11.3], [s * (3.15 + bl * .55), -11.1], [s * (3.1 + bl * .6), -13.0], [s * 3.3, -14.8]]), { wash: o.jacket, fill: mixCol(o.jacket, '#000000', .3), fillOp: 60, tex: .6, ink: INK, sw: sw * .8, curv: .15 });
        paint(P([[s * 1.4, -14.0], [s * 2.6, -14.0], [s * 2.6, -13.7], [s * 1.4, -13.7]]), { wash: mixCol(o.jacket, '#000000', .3), ink: null });
      }
    } else {
    const torso = P([[-3.0, -17.0], [3.0, -17.0], [3.2, -14.6], [2.9 + bl * .5, -13.0], [2.8 + bl * .3, -11.8], [-2.8 - bl * .3, -11.8], [-2.9 - bl * .5, -13.0], [-3.2, -14.6]]);
    paint(torso, { wash: C.shirt, fill: C.shirtDk, fillOp: 50, tex: .5, ink: INK, sw: sw * .85, curv: .3 });
    if (o.pal && o.pal.check) for (let i = -3; i <= 3; i++) { inkLine(P([[i * .9, -16.8], [i * .95, -12]]), sw * .35, o.pal.check, 'inkfine', 0); inkLine(P([[-3, -16 + Math.abs(i) * 0 + (i + 3) * .7], [3, -16 + (i + 3) * .7]]), sw * .35, o.pal.check, 'inkfine', 0); }
    for (const yy of [-15.6, -14.4, -13.2]) paint(ellPts(0, yy * u, .1 * u, .1 * u, 6), { wash: C.shirtDk, ink: null });
    paint(rrPts(-2.9 * u, -12.35 * u, 5.8 * u, .55 * u, .2 * u), { wash: C.belt, ink: INK, sw: sw * .5 });
    paint(rrPts(-.4 * u, -12.42 * u, .8 * u, .68 * u, .1 * u), { wash: C.gold, ink: INK, sw: sw * .4 });
    }
    rs('neck');
    paint(P([[-.95, -18.4], [.95, -18.4], [1.0, -16.9], [-1.0, -16.9]]), { wash: col, fill: dk, fillOp: 60, tex: .5, ink: INK, sw: sw * .6 });
    paint(P([[-1.3, -17.3], [0, -16.6], [-.4, -16.0], [-1.25, -16.6]]), { wash: C.shirt, ink: INK, sw: sw * .5 });   // collar points
    paint(P([[1.3, -17.3], [0, -16.6], [.4, -16.0], [1.25, -16.6]]), { wash: C.shirt, ink: INK, sw: sw * .5 });
    if (o.tie !== false && !kt) {
      rs('tie');
      paint(P([[-.38, -16.75], [.38, -16.75], [.28, -16.15], [-.28, -16.15]]), { wash: C.tie, ink: INK, sw: sw * .45 });
      paint(P([[-.3, -16.15], [.3, -16.15], [.62, -12.9], [0, -12.3], [-.62, -12.9]]), { wash: C.tie, fill: C.tieDk, fillOp: 50, tex: .4, ink: INK, sw: sw * .55 });
      for (const k of [-15.2, -14.0]) inkLine(P([[-.35, k + .3], [.4, k - .3]]), sw * .35, C.tieDk, 'inkfine', 0);
    }
    if (bz) {   // the blazer, open over the shirt: two panels with lapels, a pocket square
      rs('blazer');
      for (const s of [-1, 1]) {
        const M = pts => P(pts.map(([a, b]) => [a * s, b]));
        paint(M([[3.15, -17.05], [1.0, -17.05], [.75, -14.4], [1.15 + bl * .2, -10.6], [3.45 + bl * .4, -10.4], [3.55 + bl * .3, -13.0], [3.4, -15.2]]), { wash: C.suit, fill: C.suitDk, fillOp: 70, tex: .6, ink: INK, sw: sw * .85, curv: .15 });
        paint(M([[1.0, -17.05], [1.75, -17.0], [1.95, -15.6], [1.35, -15.2], [.8, -14.3]]), { wash: C.suitLt, fill: C.suit, fillOp: 50, ink: INK, sw: sw * .55 });   // the lapel
      }
      paint(P([[-2.6, -15.0], [-1.7, -15.0], [-1.75, -15.55], [-2.2, -15.75], [-2.55, -15.5]]), { wash: C.tie, ink: INK, sw: sw * .4, curv: .3 });   // pocket square
      inkLine(P([[-2.75, -15.0], [-1.55, -15.0]]), sw * .5, C.suitDk, 'inkfine', 0);
      paint(ellPts(1.25 * u, -12.2 * u, .16 * u, .16 * u, 8), { wash: '#C8C8D0', ink: INK, sw: sw * .3 });
    }
    if (o.chest) { rs('chest'); o.chest(u, sw); }
    pop();

    // ---- head
    push(); headT();
    rs('ears');
    for (const s of [-1, 1]) paint(ellPts(s * 3.15 * u, -20.3 * u, .55 * u, .85 * u, 12, J), { wash: col, fill: dk, fillOp: 60, tex: .5, ink: INK, sw: sw * .7 });
    rs('head');
    const head = ellPts(0, -20.6 * u, 3.2 * u, 3.05 * u, 30, J);
    paint(head, { wash: col, ink: null });
    paint(ellPts((-1.2 + hx) * u, -21.8 * u, 1.7 * u, .9 * u, 14, J * 2, -.2), { fill: lt, fillOp: 120, bleed: .2, tex: .85, border: .8, ink: null });
    paint(ellPts(0, -18.2 * u, 2.2 * u, .75 * u, 14, J), { fill: dk, fillOp: 55, bleed: .1, tex: .6, border: .5, ink: null });
    paint(head, { ink: INK, sw });
    rs('hair');   // slicked back with a side parting and a quiff, grey at the temples
    paint(P([[-3.25, -20.0], [-3.4, -22.4], [-2.6, -23.9], [-1.0, -24.5], [.6, -24.6], [2.2, -24.2], [3.3, -22.9], [3.35, -20.4], [3.0, -21.6], [2.2, -22.6], [.8, -22.9], [-.6, -22.6], [-1.3, -23.0], [-2.4, -22.6], [-3.0, -21.5]]),
      { wash: C.hair, ink: INK, sw: sw * .85, curv: .35 });
    inkLine(P([[-1.3, -24.2], [-1.25, -23.1]]), sw * .45, C.hairLt, 'inkfine', 0);   // the parting
    for (const k of [0, .6, 1.2]) inkLine(P([[-.6 + k, -24.3], [.8 + k, -23.4], [2.2 + k * .6, -23.0]]), sw * .4, C.hairLt, 'inkfine', .5);
    for (const s of [-1, 1]) for (const k of [0, .28]) inkLine(P([[s * (3.05 - k), -20.3 - k], [s * (3.2 - k * .6), -21.3], [s * (3.0 - k * .8), -22.1]]), sw * .55, C.grey, 'inkfine', .5);   // grey at the temples
    push(); translate(hx * .8 * u, 0);
    if (o.blush) for (const s of [-1, 1]) paint(ellPts(s * 2 * u, -19.2 * u, .7 * u, .36 * u, 14), { fill: PAL.rose, fillOp: 150 * clamp(o.blush), bleed: .2, tex: .4, ink: null });
    naradaEyes(u, o, sw, col, [-1.2, -20.5], .6, .46, C.hair);
    rs('nose');
    inkLine(P([[.02, -19.9], [-.15, -19.3], [.2, -19.2]]), sw * .6, C.skinDk, 'inkfine', .5);
    rs('moustache');
    if (o.stubble) for (let i = 0; i < 26; i++) { const a = hash(i * 3.1) * Math.PI, r = .55 + hash(i * 7.7) * .45; paint(ellPts(Math.cos(a) * 2.3 * r * u, (-18.3 + Math.sin(a) * 1.1 * r) * u, .07 * u, .07 * u, 5), { wash: C.hair, washOp: 120 * o.stubble, ink: null }); }
    if ((o.age || 0) > 0) { rs('age'); for (const s of [-1, 1]) { inkLine(P([[s * .95, -19.35], [s * 1.5, -18.75], [s * 1.55, -18.1]]), sw * .5 * o.age, C.skinDk, 'inkfine', .5); inkLine(P([[s * 2.0, -20.3], [s * 2.45, -20.05]]), sw * .45 * o.age, C.skinDk, 'inkfine', 0); } inkLine(P([[-.9, -22.35], [0, -22.5], [.9, -22.35]]), sw * .45 * o.age, C.skinDk, 'inkfine', .4); }
    if (o.stache === 'handlebar') {   // a big moustache, thick at the middle, its ends curled up over the cheeks
      const mc = C.stache || C.hair;
      for (const s of [-1, 1]) paint(P([[0, -19.3], [s * .7, -19.45], [s * 1.5, -19.05], [s * 2.15, -19.25], [s * 2.45, -19.9], [s * 2.2, -20.15], [s * 2.1, -19.75], [s * 1.8, -19.6], [s * 2.55, -19.95], [s * 2.35, -18.95], [s * 1.6, -18.5], [s * .7, -18.6], [0, -18.95]]), { wash: mc, ink: INK, sw: sw * .5, curv: .4 });
      inkLine(P([[-1.3, -18.95], [-.4, -19.1]]), sw * .35, C.hairLt, 'inkfine', .3); inkLine(P([[1.3, -18.95], [.4, -19.1]]), sw * .35, C.hairLt, 'inkfine', .3);
    } else if (o.moustache !== false) paint(P([[-1.25, -18.95], [-.6, -19.2], [0, -19.05], [.6, -19.2], [1.25, -18.95], [.9, -18.75], [0, -18.85], [-.9, -18.75]]), { wash: C.hair, ink: INK, sw: sw * .4, curv: .4 });
    rs('mouth');
    naradaMouth_(u, o, sw, -18.3, 1);
    if (o.sweat) { rs('sweat'); paint(P([[2.6, -23], [3, -22.1], [2.6, -21.7], [2.25, -22.1]]), { wash: '#9ED0F0', ink: INK, sw: sw * .4, curv: .6 }); }
    if (o.onFace) { rs('onface'); o.onFace(u, sw); }
    pop();
    if (o.pagdi) {   // a wound turban: a band low on the brow, crossing folds, a puffed crown, a tail over the shoulder
      rs('pagdi');
      const pc = o.pagdi, pd = o.pagdiDk || mixCol(pc, '#000000', .28), pl = mixCol(pc, '#FFFFFF', .35);
      if (o.tail !== false) paint(ribbon(P([[2.6, -22.4], [3.7, -20.6], [3.9, -18.4], [3.5 + Math.sin(T * 1.6) * .1, -16.2]]), 1.0 * u, 1.3 * u), { wash: pc, fill: pd, fillOp: 60, tex: .5, ink: INK, sw: sw * .65 });
      paint(P([[-3.55, -21.9], [-3.95, -23.6], [-3.2, -25.5], [-1.4, -26.6], [.6, -26.7], [2.6, -25.8], [3.85, -24.0], [3.55, -21.9], [1.8, -22.7], [0, -22.95], [-1.8, -22.7]]), { wash: pc, fill: pd, fillOp: 55, tex: .6, ink: INK, sw: sw * .85, curv: .4 });
      for (const [a, b, c] of [[[-3.7, -23.0], [-.6, -24.6], [2.4, -26.0]], [[-3.0, -25.2], [.4, -24.4], [3.7, -23.0]], [[-3.8, -23.9], [-1.0, -25.7], [.8, -26.6]], [[-2.2, -22.8], [1.0, -23.7], [3.8, -24.4]]]) inkLine(P([a, b, c]), sw * .6, pd, 'inkfine', .5);
      inkLine(P([[-2.4, -25.2], [-.8, -26.0]]), sw * .9, pl, 'inkfine', .4);
    }
    if (o.hat) { rs('hat'); o.hat(u, sw); }
    pop();

    // ---- arms: sleeves to the wrist, a white cuff, a gold watch on the left
    for (const s of [-1, 1]) {
      rs('arm' + s);
      const [sh, el, ha] = bossArm(o, s), hook = s < 0 ? o.armL : o.armR;
      const wr = [lerp(el[0], ha[0], .82), lerp(el[1], ha[1], .82)];
      paint(ribbon(P([sh, el, wr]), 1.45 * u, 1.1 * u), bz ? { wash: C.suit, fill: C.suitDk, fillOp: 60, tex: .5, ink: INK, sw: sw * .85 } : { wash: C.shirt, fill: C.shirtDk, fillOp: 50, tex: .5, ink: INK, sw: sw * .85 });
      const d = Math.hypot(ha[0] - el[0], ha[1] - el[1]) || 1, nx = -(ha[1] - el[1]) / d * .5, ny = (ha[0] - el[0]) / d * .5;
      inkLine(P([[wr[0] - nx, wr[1] - ny], [wr[0] + nx, wr[1] + ny]]), sw * 1.6, bz ? C.shirt : C.shirtDk, 'ink', 0);
      if (s < 0) { const wx = lerp(wr[0], ha[0], .5), wy = lerp(wr[1], ha[1], .5); inkLine(P([[wx - nx * .9, wy - ny * .9], [wx + nx * .9, wy + ny * .9]]), sw * 1.6, C.gold, 'ink', 0); }
      push(); translate(ha[0] * u, ha[1] * u);
      paint(ellPts(0, 0, .7 * u, .64 * u, 14, J), { wash: col, ink: INK, sw: sw * .75 });
      if (hook) hook(u, sw);
      pop();
    }
  });
  pop();

  if (o.emote) {
    rs('emote');
    const top = EMOTE_TOP.includes(o.emote), dir = o.flip ? -1 : 1;
    emote(o.emote, top ? x : x + dir * 5.4 * u, y + dy + (top ? -31 : -25) * u * (1 - sq), u * 1.15, o.emoteK ?? 1, o.emoteAge ?? T);
  }
  rs('after');
}

// Model sheet: studio.html?loop=office, or node render.mjs --loop=office --sheet=0.5 --cols=1 --w=1080
(() => {
  LOOPS.office = t => {
    paint(rectPts(-40, -40, W + 80, H + 80), { wash: PAL.paper, ink: null });
    megha(200, 900, 26, { seed: 1, mouth: 'smile' });
    megha(540, 900, 26, { seed: 2, eyes: 'tired', bags: 1, messy: 1, slump: .6, mouth: 'flat', specs: true });
    megha(880, 900, 26, { seed: 3, eyes: 'wide', mouth: 'O', specs: true, handR: [4.4, -19], walk: t });
    boss(200, 1780, 26, { seed: 4, eyes: 'smug', mouth: 'grin', puff: .6, handR: [5, -19.5] });
    boss(540, 1780, 26, { seed: 5, eyes: 'happy', mouth: 'smile', walk: t * 1.2 });
    megha(880, 1780, 26, { seed: 6, eyes: 'happy', mouth: 'grin', hair: 'open', pal: { kurta: '#E8862E', kurtaDk: '#B85E18', kurtaLt: '#FFB870' }, handL: [-2, -15], handR: [2, -15] });
  };
  LOOPS.office.len = 4;
  // the saree and gym looks (a small-town wife: sindoor, mangalsutra, glass bangles): studio.html?loop=officeLooks
  LOOPS.officeLooks = t => {
    paint(rectPts(-40, -40, W + 80, H + 80), { wash: PAL.paper, ink: null });
    megha(270, 900, 30, { seed: 1, dress: 'saree', hair: 'low', sindoor: true, mangalsutra: true, bangles: ['#C8283A', '#2E8A4A'], mouth: 'smile', specs: false });
    megha(810, 900, 30, { seed: 2, dress: 'gym', capri: true, hair: 'pony', sindoor: true, bangles: '#C8283A', eyes: 'happy', mouth: 'grin', handL: [-4.6, -21], handR: [4.6, -21], walk: t });
    megha(270, 1780, 30, { seed: 3, dress: 'saree', hair: 'low', sindoor: true, mangalsutra: true, walk: t * 1.2, eyes: 'look', lookX: .6 });
    megha(810, 1780, 30, { seed: 4, dress: 'gym', hair: 'pony', sit: true, eyes: 'tired', mouth: 'flat' });
  };
  LOOPS.office.len = 4;
})();
