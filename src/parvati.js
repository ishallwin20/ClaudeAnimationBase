// parvati.js: Parvati Maa, standing: a red saree with a gold border, a green blouse, the pallu over her left shoulder,
// a long braid, a small gold mukut, bindi and sindoor, jhumkas, a nath and green-and-gold bangles.
// Load after bappa.js (U()) and clawd.js (eyes() / mouth() / emote(), so feel() and emotions() drive her too).
// (x, y) is the ground point under her; u is the size unit (about 25.5u tall to the top of the mukut, 9u wide at the hem).
//
// Body-local coordinates in u (y up is negative):
//   hem -1.2..0, out to ±4.5 · waist -11.8 · blouse -16.6..-13.6 · shoulders (±2.6, -16.2) · head centre (0, -19.8),
//   2.8 × 2.7 · eyes (±1.1, -19.7) · mouth (0, -18.35) · mukut -24..-22.3 (the head is then scaled 1.18× about
//   the neck at (0, -17.6), so on screen the eyes sit at -20.1 and the mukut tops out near -25.4)
//
// Options (all optional):
//   pose:   walk (phase: the hem swings and the feet peek), dx, dy (in u), sq, rot, flip, hx (-1..1 head turn), htilt,
//           lean (u: the upper body leans sideways, e.g. to offer something)
//   arms:   handL / handR = [x, y] in u (default hanging relaxed), bendL / bendR, armL(u, sw) / armR(u, sw) (upright hooks),
//           pray 0..1 (palms joined at the chest)
//   face:   eyes, mouth, lookX / lookY, squint, blush, seed, tint + tintK. 'normal' / 'look' / 'wide' are her own almond
//           eyes with lashes, 'closed' and 'wink' her own lids; every other kind is Clawd's.
//   colour: pal = { saree, sareeDk, sareeLt, blouse, blouseDk, gold, goldDk, goldLt, hair, hairLt, sindoor, lip, bangle, skin… }
//           overrides PRV, to draw another woman on her rig (Shani's wife, a Gandharva princess, in the Shani reels;
//           YSD_PAL is Yashoda, Krishna's mother: a rani-pink saree, a teal blouse, an orange odhni)
//   hooks:  behind(u, sw) (body space, drawn first: extra arms, a halo), crown(u, sw, C) (a function draws another
//           crown in head space in place of the mukut: Lakshmi's kirita)
//   ghunghat 0..1 (with veil: 1): the veil drawn down over her face, .3 to the brows, .7 to the nose, 1 to the chin; it's
//           thin cloth, so her eyes show through (veilOp 0..255, default 165); lift: 0..1 raises its edge on one side
//   mother: crown: false (no mukut: a woman of Gokul), veil 0..1 (an odhni over her head and shoulders, pal.veil /
//           veilDk), eyeStars 0..1 (starlight in her eyes: what she saw in her son's mouth)
//   face:   face = { … } gives another woman her own face (all optional; {} is Parvati's):
//             w (head width ×, ~.9–1.12), chin (lower-face length ×, ~.95–1.15), taper (+ a pointed chin, - a broad jaw / jowls),
//             brow 'soft' | 'thick' (arched, kohl-dark) | 'stern' (low, angled in) | 'thin' (plucked high arches),
//             eyeW / eyeH (×), iris (×), lid (a crease above the eye), kohl (kajal under the eye and a long wing),
//             nose 'button' | 'long' | 'broad', nath true | false | 'big' (a hoop with a chain to the ear),
//             lips 'soft' | 'full' | 'thin', bindi (size ×, 0 = none) or 'tilak', mole [x, y] (u, head space),
//             age 0..1 (smile lines, bags under the eyes, crow's feet), specs 'round' | 'cat' (pal.specs colours the frame),
//             hair 'braid' | 'bun' (a low bun at the nape) | 'puff' (a high bouffant with a bun), part (the parting's x, u),
//             gajra (a string of jasmine round the bun), tikka: false (no maang tikka: everyday wear)
//   extras: emote + emoteK + emoteAge, boilKey, noShadow
const PRV = {
  skin: '#F2BE98', skinDk: '#D69470', skinLt: '#FFE0C8', ink: '#4A2530',
  saree: '#C8324A', sareeDk: '#962338', sareeLt: '#E8697A', gold: '#EDB43C', goldDk: '#B67D1C', goldLt: '#FFE39A',
  blouse: '#3E8E6A', blouseDk: '#2A6A4E', hair: '#2A2030', hairLt: '#4E4058', sindoor: '#D2283A',
  eye: '#2A1A1E', white: '#FFF8EC', bangle: '#3E9E5A', lip: '#C8505E',
};
const PRV_SKIN = { col: PRV.skin, dk: PRV.skinDk, lt: PRV.skinLt };
const YSD_PAL = { skin: '#EDB48A', skinDk: '#CC8A5F', skinLt: '#FFD9B8', saree: '#D9467C', sareeDk: '#A82E5C', sareeLt: '#F28AB0',
  blouse: '#2E8C8A', blouseDk: '#1F6664', bangle: '#C8324A', veil: '#F39A3A', veilDk: '#C8701E', lip: '#C0505E' };
const YSD_SKIN = { col: YSD_PAL.skin, dk: YSD_PAL.skinDk, lt: YSD_PAL.skinLt };

function parvatiArm(o, s) {
  const sh = [s * 2.6, -16.2];
  let ha = (s < 0 ? o.handL : o.handR) || [s * 3.3, -11.2];
  const pr = clamp(o.pray || 0); if (pr > 0) ha = [lerp(ha[0], s * .38, pr), lerp(ha[1], -14.1, pr)];
  const dx = ha[0] - sh[0], dy = ha[1] - sh[1], d = Math.hypot(dx, dy) || 1;
  let nx = -dy / d, ny = dx / d; if (nx * s < 0) { nx = -nx; ny = -ny; }
  const b = (s < 0 ? o.bendL : o.bendR) ?? 1;
  return [sh, [(sh[0] + ha[0]) / 2 + nx * b, (sh[1] + ha[1]) / 2 + ny * b], ha];
}
function parvatiHand(x, y, u, o, s) {
  const [, , h] = parvatiArm({ ...o, lean: 0 }, s), sq = o.sq || 0, fx = o.flip ? -1 : 1, l = o.lean || 0, r = l * .035;
  // the upper body is drawn leaned: about the waist, rotated by lean * .035 and shifted by lean * .6
  const px = h[0] + l * .6, py = h[1] + 11.8, hx = px * Math.cos(r) - py * Math.sin(r), hy = px * Math.sin(r) + py * Math.cos(r) - 11.8;
  return [x + (o.dx || 0) * u + fx * hx * u * (1 + sq * .6), y + (o.dy || 0) * u + hy * u * (1 - sq)];
}

function parvati(x, y, u, o = {}) {
  const C = o.pal ? { ...PRV, ...o.pal } : PRV;   // pal recolours her (another woman on the same rig)
  const id = o.boilKey ?? 'p' + (++CLAWD_N), rs = p => boilSeed(`parvati ${id} ${p}`);
  x += (o.dx || 0) * u;
  const dy = (o.dy || 0) * u, sq = (o.sq || 0) + (o.take || 0), sw = clamp(u / 20, .4, 2) * (o.swMul || 1), J = u * .04;
  const { col, dk, lt } = tintCols({ ...o, col: o.col || C.skin, dk: o.dk || C.skinDk, lt: o.lt || C.skinLt });
  const P = pts => U(pts, u), INK = C.ink, wk = o.walk, hx = clamp(o.hx || 0, -1, 1), lean = o.lean || 0;
  const hs = wk == null ? 0 : Math.sin(wk * TAU) * .35;   // hem swing

  if (!o.noShadow) { rs('shadow'); paint(ellPts(x, y + u * .1, u * 5 * (1 - Math.min(.5, Math.abs(o.dy || 0) * .05)), u * .95, 22), { fill: PAL.ink, fillOp: 80, bleed: .25, tex: .3, border: .1, ink: null }); }
  push();
  translate(x, y + dy);
  if (o.rot) rotate(o.rot);
  scale((o.flip ? -1 : 1) * (1 + sq * .6), 1 - sq);
  const F = o.face || {}, fw = F.w ?? 1, fh = F.chin ?? 1, fdy = (fh - 1) * 1.1;   // her face (see the face option)
  const headScale = () => { translate(0, -17.6 * u); scale(1.18 * fw, 1.18); translate(0, 17.6 * u); };   // a big chibi head, like the rest of the family
  const upper = f => { push(); translate(0, -11.8 * u); rotate(lean * .035); translate(lean * .6 * u, 11.8 * u); f(); pop(); };

  // ---- behind: the behind hook (extra arms, a halo), back hair and the braid, the pallu behind her left shoulder
  upper(() => {
    if (o.behind) { rs('behind'); o.behind(u, sw); }
    rs('backhair');
    push(); translate(hx * .4 * u, 0); headScale();
    const hairdo = F.hair || 'braid';
    if (hairdo === 'puff') paint(ellPts(0, -21.0 * u, 3.3 * u, 3.3 * u, 26, J), { wash: C.hair, ink: INK, sw: sw * .8 });   // the bouffant
    paint(ellPts(0, -20.1 * u, 3.25 * u, 3.1 * u, 26, J), { wash: C.hair, ink: INK, sw: sw * .8 });
    if (hairdo === 'braid') {
    const bs = Math.sin(T * 1.6) * .25 + hs * .5;
    const braid = [[-1.4, -18.5], [-2.9, -16.4], [-3.4 + bs * .4, -13.5], [-3.5 + bs, -10.6]];
    paint(ribbon(P(braid), 1.2 * u, .7 * u), { wash: C.hair, ink: INK, sw: sw * .7 });
    const BC = through(P(braid)); for (let k = 2; k < BC.length - 1; k += 2) { const [bx, by] = BC[k]; inkLine([[bx - .45 * u, by - .2 * u], [bx + .2 * u, by + .3 * u]], sw * .5, C.hairLt, 'inkfine', .4); }
    paint(ellPts((-3.5 + bs) * u, -10.1 * u, .45 * u, .6 * u, 10), { wash: C.gold, ink: INK, sw: sw * .5 });   // tassel
    } else {   // a bun at the nape, peeking out on her left (puff: higher up)
      const [bx, by] = hairdo === 'puff' ? [-2.6, -21.2] : [-2.7, -18.0];
      paint(ellPts(bx * u, by * u, 1.35 * u, 1.2 * u, 16, J), { wash: C.hair, ink: INK, sw: sw * .7 });
      inkLine(P([[bx - .7, by - .4], [bx + .1, by - .8], [bx + .7, by - .2]]), sw * .45, C.hairLt, 'inkfine', .5);
      if (F.gajra) for (let k = 0; k < 7; k++) { const a = -1.2 + k * .45; paint(ellPts((bx + Math.cos(a) * 1.25) * u, (by + Math.sin(a) * 1.1) * u, .26 * u, .26 * u, 7), { wash: '#FFFDF2', ink: INK, sw: sw * .3 }); }
    }
    if (o.veil) {   // the odhni behind: over the head, falling behind the shoulders
      rs('veilback');
      const vs = Math.sin(T * 1.3) * .15 + hs * .3;
      paint(P([[-3.3, -19.2], [-3.3, -21.6], [-2.2, -23.2], [0, -23.7], [2.2, -23.2], [3.3, -21.6], [3.3, -19.2], [3.9, -16.6], [4.4 + vs, -13.4], [3.4 + vs, -12.6], [2.6, -15.2], [-2.6, -15.2], [-3.4 - vs, -12.6], [-4.4 - vs, -13.4], [-3.9, -16.6]]),
        { wash: C.veil || C.saree, fill: C.veilDk || C.sareeDk, fillOp: 70, tex: .6, ink: INK, sw: sw * .75, curv: .4 });
      inkLine(P([[-3.4 - vs, -12.8], [-4.3 - vs, -13.5]]), sw * 1.4, C.gold, 'ink', 0); inkLine(P([[3.4 + vs, -12.8], [4.3 + vs, -13.5]]), sw * 1.4, C.gold, 'ink', 0);
    }
    pop();
    rs('pallback');
    paint(ribbon(P([[-2.6, -16.4], [-3.5, -14], [-3.9 + hs * .3, -11], [-4.2 + hs * .6, -8.2]]), 2 * u, 1.9 * u), { wash: C.saree, fill: C.sareeDk, fillOp: 90, tex: .6, ink: INK, sw: sw * .75 });
    inkLine(P([[-3.3, -16], [-4.3, -13.5], [-4.8 + hs * .3, -11], [-5.1 + hs * .6, -8.4]]), sw * 1.6, C.gold, 'ink', .5);
  });

  // ---- feet under the hem, the skirt with its pleats and border
  rs('feet');
  for (const s of [-1, 1]) {
    const l = wk == null ? 0 : Math.max(0, Math.sin((wk + (s < 0 ? 0 : .5)) * TAU)) * .5;
    paint(ellPts((s * 1.1 + (wk == null ? 0 : s * l * .3)) * u, (-.25 - l) * u, .95 * u, .45 * u, 14, J), { wash: col, fill: dk, fillOp: 50, tex: .5, ink: INK, sw: sw * .7 });
    inkLine(P([[s * 1.1 - .6, -.45 - l], [s * 1.1 + .6, -.45 - l]]), sw * .9, C.gold, 'ink', 0);   // anklet
  }
  rs('skirt');
  const skirt = P([[-2.2, -11.9], [2.2, -11.9], [2.9, -8.5], [3.7, -4.6], [4.3 + hs * .4, -1.5], [4.6 + hs, -.5], [2.6 + hs * .5, -.35], [0, -.3], [-2.6 + hs * .5, -.35], [-4.6 + hs, -.5], [-4.3 + hs * .4, -1.5], [-3.7, -4.6], [-2.9, -8.5]]);
  paint(skirt, { wash: C.saree, fill: C.sareeDk, fillOp: 90, bleed: .06, tex: .7, border: .5, ink: INK, sw: sw * .9, curv: .3 });
  paint(ribbon(P([[-4.5 + hs, -1.05], [-2.2 + hs * .5, -.9], [0, -.85], [2.2 + hs * .5, -.9], [4.5 + hs, -1.05]]), .75 * u, .75 * u), { wash: C.gold, fill: C.goldDk, fillOp: 50, tex: .5, ink: null });
  for (const k of [-.5, .1, .6]) inkLine(P([[k * .6, -10.5], [k * 1.2 + hs * .3, -5.5], [k * 1.8 + hs * .5, -1.5]]), sw * .5, C.sareeDk, 'inkfine', .5);   // pleats
  for (let k = 0; k < 6; k++) { const bx = lerp(-3.4, 3.6, (k + .5) / 6) + hs * .5; paint(ellPts(bx * u, -2.3 * u, .22 * u, .22 * u, 8), { wash: C.gold, ink: null }); }   // butis

  upper(() => {
    // ---- torso: midriff, blouse, the pallu across the chest, necklace
    rs('torso');
    paint(P([[-2.3, -16.6], [2.3, -16.6], [2.4, -14], [2.1, -11.6], [-2.1, -11.6], [-2.4, -14]]), { wash: col, ink: INK, sw: sw * .8, curv: .3 });
    paint(P([[-2.6, -16.8], [2.6, -16.8], [2.55, -14.6], [1.9, -13.7], [-1.9, -13.7], [-2.55, -14.6]]), { wash: C.blouse, fill: C.blouseDk, fillOp: 70, tex: .6, ink: INK, sw: sw * .8, curv: .3 });
    inkLine(P([[-.4, -12.6], [0, -12.4], [.4, -12.6]]), sw * .45, INK, 'inkfine', .5);   // navel
    rs('pallu');
    paint(ribbon(P([[2.3, -11.2], [1.4, -12.8], [-.2, -14.6], [-1.8, -16.3], [-2.7, -16.9]]), 2.2 * u, 1.6 * u), { wash: C.saree, fill: C.sareeDk, fillOp: 60, tex: .6, ink: INK, sw: sw * .8 });
    inkLine(P([[3, -11.7], [2.1, -13.3], [.5, -15.2], [-1, -16.8], [-1.8, -17.4]]), sw * 1.5, C.gold, 'ink', .5);
    for (const [bx, by] of [[1.4, -12.7], [0, -14.4], [-1.5, -16]]) paint(ellPts(bx * u, by * u, .2 * u, .2 * u, 8), { wash: C.gold, ink: null });
    rs('neck');
    paint(P([[-.75, -17.9], [.75, -17.9], [.8, -16.7], [-.8, -16.7]]), { wash: col, fill: dk, fillOp: 50, tex: .5, ink: INK, sw: sw * .6 });
    inkLine(P([[-1.5, -17], [-.7, -16.1], [0, -15.85], [.7, -16.1], [1.5, -17]]), sw * 1.6, C.gold, 'ink', .6);
    paint(P([[0, -15.95], [.35, -15.6], [0, -15.05], [-.35, -15.6]]), { wash: C.saree, ink: INK, sw: sw * .4 });

    // ---- head
    push(); translate(hx * .45 * u, 0); headScale();
    if (o.htilt) { translate(0, -17.5 * u); rotate(o.htilt); translate(0, 17.5 * u); }
    rs('head');
    const tap = F.taper || 0, head = ellPts(0, -19.8 * u, 2.8 * u, 2.75 * u, 30, J).map(([px, py]) => {   // the face shape: a longer chin, pointed or broad
      const d = py + 19.8 * u; if (d <= 0) return [px, py];
      const k = d / (2.75 * u); return [px * (1 - tap * k * k), -19.8 * u + d * fh];
    });
    paint(head, { wash: col, ink: null });
    paint(ellPts((-1 + hx) * u, -20.8 * u, 1.5 * u, .8 * u, 14, J * 2, -.2), { fill: lt, fillOp: 130, bleed: .2, tex: .85, border: .8, ink: null });
    paint(ellPts(0, (-17.7 + fdy * 1.6) * u, 2 * u * (1 - tap * .6), .7 * u, 14, J), { fill: dk, fillOp: 60, bleed: .1, tex: .6, border: .5, ink: null });
    paint(head, { ink: INK, sw });
    rs('jhumka');
    for (const s of [-1, 1]) {
      push(); translate(s * 2.75 * u * (1 - tap * .3), -19 * u); rotate(Math.sin(T * 2.4 + s) * .12);
      inkLine([[0, 0], [0, .5 * u]], sw * .5, C.goldDk, 'inkfine', 0);
      paint(U([[-.45, 1.2], [0, .45], [.45, 1.2]], u), { wash: C.gold, fill: C.goldDk, fillOp: 50, ink: INK, sw: sw * .45, curv: .5 });
      for (const k of [-.3, 0, .3]) paint(ellPts(k * u, 1.35 * u, .1 * u, .1 * u, 6), { wash: C.goldLt, ink: null });
      pop();
    }
    rs('hairfront');
    const pt = F.part || 0, ph = F.hair === 'puff' ? .5 : 0;   // the parting (side-parted: pt ≠ 0); a puff lifts the front
    paint(P([[-2.85, -19.2], [-3, -21], [-2.2, -22.3 - ph], [pt - .6, -22.75 - ph], [pt, -22.3 - ph], [pt + .6, -22.75 - ph], [2.2, -22.3 - ph], [3, -21], [2.85, -19.2], [2.35, -20.6], [1.3, -21.55], [pt + .15, -21.55], [pt, -21.9], [pt - .15, -21.55], [-1.3, -21.55], [-2.35, -20.6]]),
      { wash: C.hair, ink: INK, sw: sw * .85, curv: .4 });
    inkLine(P([[-2.2, -21.6], [-1.2, -22.3 - ph], [pt - .3, -22.4 - ph]]), sw * .45, C.hairLt, 'inkfine', .5);
    if (o.sindoor !== false) inkLine(P([[pt, -22.4 - ph], [pt, -21.7]]), sw * 1.1, C.sindoor, 'ink', 0);   // sindoor in the parting
    if (o.veil) {   // the odhni's front edge, over the crown of her head, with a gold border
      rs('veilfront');
      paint(ribbon(P([[-3.15, -18.8], [-3.05, -21.0], [-2.0, -22.6], [0, -23.15], [2.0, -22.6], [3.05, -21.0], [3.15, -18.8]]), 1.0 * u, .7 * u), { wash: C.veil || C.saree, fill: C.veilDk || C.sareeDk, fillOp: 50, tex: .6, ink: INK, sw: sw * .7 });
      inkLine(P([[-2.75, -18.9], [-2.6, -20.8], [-1.7, -22.05], [0, -22.55], [1.7, -22.05], [2.6, -20.8], [2.75, -18.9]]), sw * 1.3, C.gold, 'ink', .5);
      for (const [bx, by] of [[-2.7, -20.9], [-1.4, -22.6], [0, -23.0], [1.4, -22.6], [2.7, -20.9]]) paint(ellPts(bx * u, by * u, .16 * u, .16 * u, 7), { wash: C.gold, ink: null });
    }
    if (typeof o.crown === 'function' && !o.veil) { rs('mukut'); o.crown(u, sw, C); }   // another crown (Lakshmi's kirita)
    else if (o.crown !== false && !o.veil) {
    rs('mukut');
    paint(P([[-1.7, -22.5], [1.7, -22.5], [1.3, -23.4], [.7, -23.3], [0, -24.2], [-.7, -23.3], [-1.3, -23.4]]), { wash: C.gold, fill: C.goldDk, fillOp: 60, tex: .5, ink: INK, sw: sw * .6, curv: .15 });
    paint(ellPts(0, -23.1 * u, .25 * u, .3 * u, 8), { wash: C.saree, ink: INK, sw: sw * .35 });
    }
    if (F.tikka !== false) {
    inkLine(P([[0, -22], [0, -21.25]]), sw * .6, C.goldDk, 'inkfine', 0);   // maang tikka
    paint(ellPts(0, -21.05 * u, .2 * u, .24 * u, 8), { wash: C.gold, ink: INK, sw: sw * .35 });
    }

    push(); translate(hx * .8 * u, 0);
    rs('bindi');
    if (F.bindi === 'tilak') paint(P([[-.1, -21.15], [.1, -21.15], [.07, -20.35], [0, -20.25], [-.07, -20.35]]), { wash: C.sindoor, ink: null });
    else if ((F.bindi ?? 1) > 0) paint(ellPts(0, -20.55 * u, .17 * u * (F.bindi ?? 1), .17 * u * (F.bindi ?? 1), (F.bindi ?? 1) > 1.2 ? 12 : 8), { wash: C.sindoor, ink: null });
    if (o.blush) for (const s of [-1, 1]) paint(ellPts(s * 1.75 * u, -18.7 * u, .65 * u, .35 * u, 14), { fill: PAL.rose, fillOp: 150 * clamp(o.blush), bleed: .2, tex: .4, ink: null });
    rs('eyes');
    const kinds = Array.isArray(o.eyes) ? o.eyes : o.eyes === 'wink' ? ['normal', 'closed'] : [o.eyes || 'normal', o.eyes || 'normal'];
    const own = k => ['normal', 'look', 'wide', 'closed', 'happy'].includes(k);
    if (kinds.every(own)) {
      const lx = (o.lookX || 0) * u * .2, ly = (o.lookY || 0) * u * .15;
      const blink = ((T * .9 + (o.seed || 0) * 1.7 + 1.6) % 3.3) < .12;
      [-1, 1].forEach((s, i) => {
        const k = (o.squint || 0) > .5 ? 'closed' : kinds[i], ex = s * 1.1 * u, ey = -19.7 * u, wide = k === 'wide';
        const bw = wide ? .3 : 0, br = F.brow || 'soft';   // the brow: her own kind
        if (br === 'thick') paint(ribbon(P([[s * .55, -20.78 - bw], [s * 1.05, -21.08 - bw], [s * 1.55, -21.02 - bw], [s * 1.85, -20.72 - bw]]), .26 * u, .08 * u), { wash: C.hair, ink: null });
        else if (br === 'stern') paint(ribbon(P([[s * .5, -20.35 - bw], [s * 1.1, -20.62 - bw], [s * 1.75, -20.72 - bw]]), .3 * u, .14 * u), { wash: C.hair, ink: null });
        else if (br === 'thin') inkLine(P([[s * .65, -20.75 - bw], [s * 1.15, -21.2 - bw], [s * 1.7, -20.9 - bw]]), sw * .4, C.hair, 'inkfine', .5);
        else inkLine(P([[s * .6, -20.55 - bw], [s * 1.1, -20.75 - bw], [s * 1.65, -20.55 - bw]]), sw * .55, C.hair, 'inkfine', .5);
        if (k === 'closed' || k === 'happy' || blink) {
          const c = k === 'happy' ? -.25 : .2;
          inkLine([[ex - .55 * u, ey], [ex, ey + c * u], [ex + .55 * u, ey]], sw * 1.1, INK, 'ink', .5);
          inkLine([[ex + s * .5 * u, ey], [ex + s * .75 * u, ey - .15 * u]], sw * .6, INK, 'inkfine', 0);   // a lash flick
          return;
        }
        const rx = (wide ? .62 : .55) * u * (F.eyeW ?? 1), ry = (wide ? .58 : .4) * u * (F.eyeH ?? 1), ir = F.iris ?? 1;
        paint(ellPts(ex, ey, rx, ry, 16), { wash: C.white, ink: null });
        paint(ellPts(ex + lx, ey + ly, .3 * u * ir, Math.min(.36 * u * ir, ry * 1.05), 12), { wash: C.eye, ink: null });
        paint(ellPts(ex + lx - .1 * u, ey + ly - .12 * u, .1 * u, .11 * u, 8), { wash: C.white, ink: null });
        if (F.kohl) {   // kajal: a dark line under the eye, running out into a long wing
          const mir = ([a, b]) => [s < 0 ? 2 * ex - a : a, b];
          inkLine([[ex - rx * .2, ey + ry * 1.0], [ex + rx * .7, ey + ry * .75], [ex + rx * 1.15, ey + ry * .05]].map(mir), sw * .45, INK, 'inkfine', .5);
          inkLine([[ex + rx * 1.0, ey - ry * .45], [ex + rx * 1.45, ey - ry * .85], [ex + rx * 1.7, ey - ry * 1.05]].map(mir), sw * .7, INK, 'ink', .4);   // the wing
        }
        if (F.lid) inkLine([[ex - rx * .8, ey - ry * 1.5], [ex, ey - ry * 1.85], [ex + rx * .9, ey - ry * 1.55]].map(([a, b]) => [s < 0 ? 2 * ex - a : a, b]), sw * .45, C.skinDk, 'inkfine', .5);
        const es = clamp(o.eyeStars || 0);
        if (es > 0) for (let j = 0; j < 3; j++) { const tw = .7 + .3 * Math.sin(T * 9 + j * 2 + s); paint(starPts(ex + lx + (j - 1) * .14 * u, ey + ly + (j === 1 ? -.08 : .1) * u, (j === 1 ? .16 : .09) * u * tw * es, .35, 4), { wash: '#FFF4C8', ink: null }); }
        inkLine([[ex - rx * 1.05, ey + ry * .1], [ex - rx * .3, ey - ry * 1.05], [ex + rx * .5, ey - ry * 1], [ex + rx * 1.15, ey - ry * .3], [ex + s * rx * 1.4, ey - ry * .8]].map(([a, b]) => [s < 0 ? 2 * ex - a : a, b]), sw * 1.2, INK, 'ink', .5);   // lid with a flick outward
      });
    } else { push(); translate(0, -19.7 * u); scale(.44); translate(0, 6 * u); eyes(u, o, sw / .44 * .85, [-1, 1], 0); pop(); }
    rs('nose');
    if (F.nose === 'long') { inkLine(P([[.05, -20.0], [.12, -19.3], [-.08, -18.82], [.16, -18.72]]), sw * .55, C.skinDk, 'inkfine', .5); paint(ellPts(-.18 * u, -18.82 * u, .08 * u, .06 * u, 6), { wash: C.skinDk, ink: null }); }
    else if (F.nose === 'broad') { inkLine(P([[-.32, -18.95], [-.18, -18.72], [.18, -18.72], [.32, -18.95]]), sw * .6, C.skinDk, 'inkfine', .5); inkLine(P([[0, -19.4], [.04, -19.05]]), sw * .4, C.skinDk, 'inkfine', .5); }
    else inkLine(P([[.02, -19.2], [-.08, -18.85], [.12, -18.75]]), sw * .5, C.skinDk, 'inkfine', .5);
    if (F.nath === 'big') {   // a big hoop with a chain of pearls to the ear
      inkLine(ellPts(.62 * u, -18.6 * u, .3 * u, .32 * u, 14).concat([[.92 * u, -18.6 * u]]), sw * .6, C.gold, 'ink', .5);
      paint(ellPts(.62 * u, -18.28 * u, .08 * u, .08 * u, 6), { wash: '#D2283A', ink: null });
      const ch = [[.88, -18.75], [1.5, -18.95], [2.2, -19.4], [2.55, -20.1]]; inkLine(P(ch), sw * .45, C.gold, 'inkfine', .5);
      for (const [cx, cy] of ch.slice(1)) paint(ellPts(cx * u, cy * u, .08 * u, .08 * u, 6), { wash: '#FFF8EC', ink: null });
    } else if (F.nath !== false) inkLine(ellPts(.3 * u, -18.7 * u, .22 * u, .22 * u, 10).concat([[.52 * u, -18.7 * u]]), sw * .45, C.gold, 'inkfine', .5);   // nath
    if (F.age) {   // smile lines, bags under the eyes, crow's feet
      const a = clamp(F.age);
      for (const s of [-1, 1]) {
        inkLine(P([[s * 1.0, -18.95], [s * 1.12, -18.5], [s * 1.02, -18.0]]), sw * .4 * a, C.skinDk, 'inkfine', .5);   // smile lines, out on the cheeks
        inkLine(P([[s * .8, -19.22], [s * 1.12, -19.1], [s * 1.42, -19.2]]), sw * .3 * a, C.skinDk, 'inkfine', .5);
        for (const k of [-1, 1]) inkLine(P([[s * 1.95, -19.72 + k * .12], [s * 2.2, -19.72 + k * .24]]), sw * .3 * a, C.skinDk, 'inkfine', 0);
      }
    }
    if (F.mole) paint(ellPts(F.mole[0] * u, F.mole[1] * u, .1 * u, .1 * u, 7), { wash: '#3A2224', ink: null });
    rs('mouth');
    push(); translate(0, fdy * u);
    if (!o.mouth || o.mouth === 'smile') {   // her own small smile, with a touch of colour (lips: full / thin)
      const lp = F.lips || 'soft', lw = lp === 'thin' ? .42 : lp === 'full' ? .6 : .5, lh = lp === 'full' ? .32 : .12;
      if (lp !== 'thin') paint(P([[-lw, -18.3], [0, lp === 'full' ? -18.1 : -18.05], [lw, -18.3], [0, -18.3 + lh]]), { wash: C.lip, ink: null, curv: .5 });
      inkLine(P([[-lw - .05, -18.32], [0, -18.02], [lw + .05, -18.32]]), sw * (lp === 'thin' ? .75 : .6), INK, 'inkfine', .6);
    } else { push(); translate(0, -18.3 * u); scale(.36 * (F.lips === 'thin' ? .85 : 1)); translate(0, 4.3 * u); mouth(u, o.mouth, sw / .36 * .8); pop(); }
    pop();
    if (F.specs) {   // spectacles: round, or the cat-eye kind
      const fc = C.specs || '#5A3A2A', cat = F.specs === 'cat';
      for (const s of [-1, 1]) {
        const rim = cat ? [[s * .35, -19.4], [s * .4, -20.1], [s * 1.2, -20.3], [s * 2.0, -20.55], [s * 1.95, -19.6], [s * 1.5, -19.05], [s * .75, -19.05]] : ellPts(s * 1.12 * u, -19.72 * u, .78 * u, .68 * u, 18).map(([a, b]) => [a / u, b / u]);
        paint(P(rim), { wash: '#E8F2F6', washOp: 60, ink: fc, sw: sw * .8, curv: cat ? .4 : 0 });
      }
      inkLine(P([[-.38, -19.85], [0, -19.98], [.38, -19.85]]), sw * .75, fc, 'ink', .5);
      for (const s of [-1, 1]) inkLine(P([[s * (cat ? 1.98 : 1.9), -19.9], [s * 2.7, -19.65]]), sw * .7, fc, 'ink', 0);
    }
    pop();
    if (o.ghunghat) {   // the veil drawn down over her face: thin cloth with a gold border, her eyes showing through
      rs('ghunghat');
      const g = clamp(o.ghunghat), lf = clamp(o.lift || 0) * 1.8, by = lerp(-21.3, -16.8, g), sy = Math.sin(T * 1.4 + (o.seed || 0)) * .07, top = Math.min(-20.6, by - .4);
      paint(P([[-3.1, top], [-2.95, -21.5], [-2.0, -22.6], [0, -23.1], [2.0, -22.6], [2.95, -21.5], [3.1, top], [3.0 + sy, by - lf], [1.5 + sy, by + .3 - lf * .6], [sy, by + .4 - lf * .2], [-1.5 + sy, by + .3], [-3.0 + sy, by]]),
        { wash: C.veil || C.saree, washOp: o.veilOp ?? 165, fill: C.veilDk || C.sareeDk, fillOp: 35, tex: .5, ink: INK, sw: sw * .7, curv: .3 });
      inkLine(P([[3.0 + sy, by - lf], [1.5 + sy, by + .3 - lf * .6], [sy, by + .4 - lf * .2], [-1.5 + sy, by + .3], [-3.0 + sy, by]]), sw * 1.9, C.gold, 'ink', .5);
      for (const k of [-1.6, 0, 1.6]) inkLine(P([[k * .6, -22.6], [k + sy * .5, by - .2 - (k > 0 ? lf * .6 : 0)]]), sw * .35, C.veilDk || C.sareeDk, 'inkfine', .3);
    }
    pop();

    // ---- arms, last
    for (const s of [-1, 1]) {
      rs('arm' + s);
      const [sh, el, ha] = parvatiArm({ ...o, lean: 0 }, s), hook = s < 0 ? o.armL : o.armR;
      paint(ribbon(P([sh, el, ha]), 1.05 * u, .75 * u), { wash: col, fill: dk, fillOp: 40, tex: .5, ink: INK, sw: sw * .8 });
      const d = Math.hypot(ha[0] - el[0], ha[1] - el[1]) || 1, nx = -(ha[1] - el[1]) / d * .45, ny = (ha[0] - el[0]) / d * .45;
      for (const [k, c] of [[.66, C.bangle], [.74, C.gold], [.82, C.bangle]]) { const bx = lerp(el[0], ha[0], k), by = lerp(el[1], ha[1], k); inkLine(P([[bx - nx, by - ny], [bx + nx, by + ny]]), sw * 1.1, c, 'ink', 0); }
      if ((o.pray || 0) > .5) {   // joined palms, fingers up
        if (s > 0) { paint(P([[-.48, -13.5], [-.44, -14.8], [0, -15.8], [.44, -14.8], [.48, -13.5], [0, -13.2]]), { wash: col, ink: INK, sw: sw * .65, curv: .4 }); inkLine(P([[0, -15.6], [0, -13.4]]), sw * .45, INK, 'inkfine', 0); }
        continue;
      }
      push(); translate(ha[0] * u, ha[1] * u);
      paint(ellPts(0, 0, .6 * u, .55 * u, 14, J), { wash: col, ink: INK, sw: sw * .7 });
      if (hook) hook(u, sw);
      pop();
    }
  });
  pop();

  if (o.emote) {
    rs('emote');
    const top = EMOTE_TOP.includes(o.emote), dir = o.flip ? -1 : 1;
    emote(o.emote, top ? x : x + dir * 4.6 * u, y + dy + (top ? -26.5 : -22) * u * (1 - sq), u * 1.1, o.emoteK ?? 1, o.emoteAge ?? T);
  }
  rs('after');
}

// Model sheet: studio.html?loop=parvati, or node render.mjs --loop=parvati --sheet=0.5 --cols=1 --w=1080
(() => {
  LOOPS.parvati = t => {
    paint(rectPts(-40, -40, W + 80, H + 80), { wash: PAL.paper, ink: null });
    const cells = [
      ['neutral', {}], ['happy', { eyes: 'closed' }], ['playful', { eyes: 'wink', mouth: 'smile', handR: [5, -15.5], lean: 1 }],
      ['smug', { handL: [-1.2, -14], handR: [1, -14] }], ['surprised', { walk: t * 1.2 }], ['love', { eyes: 'closed' }],
    ];
    cells.forEach(([name, over], i) => {
      const cx = 200 + (i % 3) * 340, gy = 900 + Math.floor(i / 3) * 860;
      parvati(cx, gy, 26, { ...feel(name, t + i * .3, { seed: i }), ...PRV_SKIN, ...over });
    });
  };
  LOOPS.parvati.len = 4;
})();

// Yashoda, Krishna's mother, on this rig: studio.html?loop=yashoda
(() => {
  LOOPS.yashoda = t => {
    paint(rectPts(-40, -40, W + 80, H + 80), { wash: PAL.paper, ink: null });
    const Y = { pal: YSD_PAL, ...YSD_SKIN, crown: false, veil: 1 };
    parvati(270, 900, 26, { ...feel('angry', t, { seed: 1 }), ...Y, eyes: 'normal', mouth: 'frown', handR: [3.0, -12.2], handL: [-3.6, -18.5] });
    parvati(800, 900, 26, { ...feel('surprised', t, { seed: 2 }), ...Y, eyes: 'wide', mouth: 'O', eyeStars: 1, pray: 1 });
    parvati(270, 1750, 26, { ...feel('love', t, { seed: 3 }), ...Y, eyes: 'closed', handL: [-1.6, -12.8], handR: [1.6, -12.8], htilt: .12 });
    kartikeya(800, 1750, 30, { ...feel('angry', t), pal: { skin: '#F7E3CF', skinDk: '#DDBFA2', skinLt: '#FFF4E8', teal: '#2E4F9C', tealDk: '#1E356E', tealLt: '#6E8ED0', sash: '#F2C230', sashDk: '#B88A1C' },
      feather: false, spear: false, shield: false, eyes: 'normal', mouth: 'open', aR: .05, aL: -1.2 });
  };
  LOOPS.yashoda.len = 4;
})();
