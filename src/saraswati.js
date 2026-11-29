// saraswati.js: Maa Saraswati, the goddess of speech, learning and music, standing, on Parvati's rig (parvati.js), as
// in her images: fair skin, a WHITE saree with a gold border, a pale-gold blouse, Lakshmi's tall gold kirita, a white
// halo, four arms: the front pair play the VEENA held across her body (its big gourd at her right hip, the neck rising
// past her left shoulder to the small top gourd), the back pair raise a palm-leaf book (screen left) and a crystal
// japa mala (screen right). Load after parvati.js, lakshmi.js (lakshmiCrown()) and ramayan.js (palmLeaf()).
// (x, y) is the ground under her; u is the size unit (about 26.5u tall to the tip of the kirita).
//
// saraswati(x, y, u, o): every parvati() option works (walk, hx, htilt, lean, eyes, mouth, lookX, blush, emote,
// boilKey…); and
//   veena: false   no veena (the front hands hang, or go where handL / handR say)
//   pluck 0..1     the right hand plucks (a little flick, and notes rise)
//   notes 0..1     gold music notes drifting up from the strings (default: pluck)
//   halo 0..1      the white halo (default 1), glowK (her soft light, default .5)
//   backArms: false
// Helpers: saraswatiStrings(x, y, u, o) → world [x, y] of where the strings are plucked (for a note that flies off).
const SRS_PAL = {
  skin: '#F8D6B8', skinDk: '#DEAE8C', skinLt: '#FFF0E2', saree: '#FBF7F0', sareeDk: '#D8CEBE', sareeLt: '#FFFFFF',
  blouse: '#F0C04A', blouseDk: '#C8962A', bangle: '#F0C04A', lip: '#D0606A', sindoor: '#D2283A', ink: '#3A2A3A',
  wood: '#8A4E26', woodDk: '#5E3218', woodLt: '#B87440', gourd: '#C8823A', gourdDk: '#8E5222', string: '#FFF0C8', halo: '#FFF6DE',
};
const SRS_SKIN = { col: SRS_PAL.skin, dk: SRS_PAL.skinDk, lt: SRS_PAL.skinLt };
const SRS_HAND_L = [-2.7, -15.5], SRS_HAND_R = [1.05, -12.5];
const SRS_V0 = [1.7, -11.1], SRS_V1 = [-5.6, -18.7];   // the neck: from the big gourd up to the top gourd

function saraswatiVeena(u, sw, C, pl = 0) {
  const P = pts => U(pts, u), INK = C.ink;
  // the top gourd, the neck, the big gourd
  paint(ellPts(-5.95 * u, -19.2 * u, 1.0 * u, .95 * u, 18), { wash: C.gourd, fill: C.gourdDk, fillOp: 60, tex: .4, ink: INK, sw: sw * .6 });
  paint(ribbon(P([SRS_V0, SRS_V1]), .95 * u, .7 * u), { wash: C.wood, fill: C.woodDk, fillOp: 50, tex: .5, ink: INK, sw: sw * .6 });
  for (let i = 1; i < 9; i++) { const k = .15 + i * .085, px = lerp(SRS_V0[0], SRS_V1[0], k), py = lerp(SRS_V0[1], SRS_V1[1], k); inkLine(P([[px - .3, py - .2], [px + .3, py + .2]]), sw * .45, C.gold, 'inkfine', 0); }   // frets
  push(); translate(2.45 * u, -10.0 * u); rotate(-.5);
  paint(ellPts(0, 0, 1.9 * u, 1.6 * u, 24), { wash: C.wood, fill: C.woodDk, fillOp: 55, tex: .5, ink: INK, sw: sw * .7 });
  paint(ellPts(-.2 * u, -.1 * u, 1.25 * u, 1.0 * u, 18), { wash: C.woodLt, ink: null });
  inkLine(ellPts(0, 0, 1.55 * u, 1.3 * u, 20).concat([[1.55 * u, 0]]), sw * .6, C.gold, 'inkfine', .5);
  pop();
  // the strings, shivering when plucked
  for (const k of [-.12, .04, .2]) {
    const w = pl * Math.sin(T * 60 + k * 30) * .08;
    inkLine(P([[2.3 + k, -10.6 + k * .5], [lerp(2.3, -5.5, .5) + k + w, lerp(-10.6, -18.4, .5) + k * .5], [-5.5 + k, -18.4 + k * .5]]), sw * .3, C.string, 'inkfine', .3);
  }
  paint(P([[1.6, -10.6], [2.6, -11.2], [2.75, -10.95], [1.75, -10.35]]), { wash: C.gold, ink: INK, sw: sw * .4 });   // the bridge
}
function saraswatiStrings(x, y, u, o = {}) { return parvatiHand(x, y, u, { handR: SRS_HAND_R, ...o }, 1); }

function saraswati(x, y, u, o = {}) {
  const C = { ...PRV, ...SRS_PAL, ...(o.pal || {}) }, INK = C.ink, hal = o.halo ?? 1, vn = o.veena !== false, pl = clamp(o.pluck || 0);
  const q = { ...o, ...SRS_SKIN, pal: C, crown: o.crown ?? lakshmiCrown };
  if (vn) {
    if (!q.handL) q.handL = SRS_HAND_L;
    if (!q.handR) q.handR = [SRS_HAND_R[0] + pl * .25 * Math.sin(T * 30), SRS_HAND_R[1] - pl * .3 * Math.abs(Math.sin(T * 15))];
  }
  q.behind = (uu, sw) => {
    if (hal > 0) {
      glow(0, -20.6 * uu, 7 * uu, '#FFFBEA', .5 * hal);
      paint(ellPts(0, -20.6 * uu, 4.4 * uu, 4.4 * uu, 32), { wash: C.halo, washOp: 220 * hal, ink: null });
      inkLine(ellPts(0, -20.6 * uu, 4.4 * uu, 4.4 * uu, 32).concat([[4.4 * uu, -20.6 * uu]]), sw * 1.3, C.gold, 'ink', .5);
    }
    if (o.backArms !== false) for (const s of [-1, 1]) {   // the back arms: the book (screen left), the mala (screen right)
      const sh = [s * 2.2, -15.9], el = [s * 4.75, -15.6 + Math.sin(T * 1.3 + s) * .1], ha = [s * 5.0, -19.4 + Math.sin(T * 1.3 + s) * .15];
      const sk = mixCol(q.col, q.dk, .35);
      paint(ribbon(U([sh, el, ha], uu), .95 * uu, .7 * uu), { wash: sk, fill: q.dk, fillOp: 40, tex: .5, ink: INK, sw: sw * .75 });
      for (const k of [.62, .72]) { const bx = lerp(el[0], ha[0], k), by = lerp(el[1], ha[1], k); inkLine(U([[bx - .45, by], [bx + .45, by]], uu), sw * 1.1, C.gold, 'ink', 0); }
      push(); translate(ha[0] * uu, ha[1] * uu);
      if (s < 0) { push(); translate(-3.0 * uu, -.6 * uu); palmLeaf(uu, sw, .85, INK); pop(); }
      else for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .3, r = 1.0; paint(ellPts(Math.cos(a) * r * .7 * uu, (1.25 + Math.sin(a) * r) * uu, .17 * uu, .17 * uu, 8), { wash: '#F4FAFF', ink: INK, sw: sw * .25 }); }
      paint(ellPts(0, 0, .55 * uu, .5 * uu, 12), { wash: sk, ink: INK, sw: sw * .6 });
      pop();
    }
    if (o.behind) o.behind(uu, sw);
  };
  const hookL = o.armL;
  q.armL = (uu, sw) => {   // the veena goes in here: over the body and the left arm, under the right arm
    if (vn) {
      push(); translate(-q.handL[0] * uu, -q.handL[1] * uu); saraswatiVeena(uu, sw, C, pl); pop();
      paint(ellPts(0, 0, .6 * uu, .55 * uu, 14), { wash: q.col, ink: INK, sw: sw * .7 });   // the left hand again, on the neck
      for (const k of [-.25, .05, .35]) inkLine(U([[k, -.45], [k + .05, -.15]], uu), sw * .4, q.dk, 'inkfine', 0);
    }
    if (hookL) hookL(uu, sw);
  };
  delete q.veena; delete q.pluck; delete q.notes; delete q.halo; delete q.glowK; delete q.backArms;
  if (o.glowK ?? .5) { boilSeed(`saraswati glow ${o.boilKey ?? ''}`); glow(x + (o.dx || 0) * u, y - 14 * u, 16 * u, '#FFF4D2', (o.glowK ?? .5) * .5); }
  parvati(x, y, u, q);
  const nk = clamp(o.notes ?? pl);
  if (vn && nk > 0) {   // gold notes rising from the strings
    const [sx, sy] = saraswatiStrings(x, y, u, q);
    for (let i = 0; i < 4; i++) {
      const a = frac(T * .6 + i / 4); if (hash(i * 2.7) > nk + .1) continue;
      boilSeed(`srs note ${o.boilKey ?? ''} ${i}`);
      const nx = sx + (i % 2 ? 1 : -1) * a * 3 * u + Math.sin(a * 7 + i) * u * .6, ny = sy - a * 9 * u, r = u * .42 * (1 - a * .4);
      paint(ellPts(nx, ny, r, r * .8, 10, 0, -.4), { wash: '#F5C542', washOp: 255 * (1 - a), ink: INK, sw: .6 });
      inkLine([[nx + r * .9, ny], [nx + r * .9, ny - r * 2.6], [nx + r * 2, ny - r * 2]], .8, '#B8862E', 'inkfine', .4);
    }
  }
}

// Model sheet: studio.html?loop=saraswati, or node render.mjs --loop=saraswati --sheet=0.5 --cols=1 --w=540
(() => {
  LOOPS.saraswati = t => {
    paint(rectPts(-40, -40, W + 80, H + 80), { wash: '#3A4A7A', ink: null });
    saraswati(300, 900, 22, { eyes: 'closed', mouth: 'smile', boilKey: 's1' });
    saraswati(780, 900, 22, { eyes: 'normal', mouth: 'smile', pluck: 1, lookX: .6, boilKey: 's2' });
    saraswati(540, 1760, 22, { eyes: 'wink', mouth: 'smile', pluck: .5, htilt: .1, boilKey: 's3' });
  };
  LOOPS.saraswati.len = 4;
})();
