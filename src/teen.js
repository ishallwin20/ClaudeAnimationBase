// teen.js: a modern Indian teenager (about 16) in the Painted style, and the same boy as a prince of the epics. Load
// after bappa.js (U()), clawd.js (eyes() / mouth() / emote() / tintCols()), narada.js (naradaEyes(), naradaMouth_():
// his face is drawn with Narad's eyes and mouths), office.js (_arm2()) and chandraghanta.js (dhanush(), for the bow).
// First used by LESSONS FROM LEGEND: Abhimanyu (ad 143), where Rohan, a boy in Class 12, meets Abhimanyu, who "looks
// like him in a prince's armour. The owner asked for two different faces (13 Dec), so Abhimanyu has his own hair, face,
// eyes and tilak (the face options below).
//
// teen(x, y, u, o): (x, y) is the ground point under him; about 25u tall to the top of his hair (a bit shorter and slimmer
//   than the boss, with a bigger head). Body-local (u, y up negative): shoes (±1.15, -.45) · trousers -11.4..-.8 ·
//   waist -11.4 · shoulders (±2.55, -15.9) · head centre (0, -19.8), 3.0 × 2.85, scaled 1.18 about the neck (0, -17.4).
//   Options:
//     pose:  walk (phase), sit (true: nothing below the waist is drawn; put a desk or table in front of him), dx, dy, sq,
//            rot, flip, hx (head turn -1..1), htilt, lean (u, sideways), slump 0..1 (shoulders and head sink: tired, sad),
//            part 'head' (only the head, for a pillow; (x, y) is then the head's centre)
//     arms:  handL / handR [x, y] in u (default hanging), bendL / bendR (1 = elbow OUT on both sides), armL / armR hooks
//            (hand space: a phone, a pen, a spoon, a controller), pray 0..1 (palms together), thumb ('L' | 'R': a thumbs-up)
//     face:  eyes (Narad's 'normal' | 'look' | 'wide' | 'closed' | 'happy' | 'smug' | 'angry', else Clawd's: 'teary',
//            'sad', 'cry', …), lookX / lookY, brow (-1 cross .. 1 raised), mouth (Narad's: 'smile' | 'grin' | 'flat' |
//            'frown' | 'O' | 'open' | 'sheepish' | 'scream' | 'yawn', else Clawd's: 'wobble', 'chew', …), blush,
//            tears 0..1 (streams down both cheeks), worry 0..1, wet 0..1 (tears welling on his own eyes: see narada.js), bags 0..1 (dark circles), sweat, specs ('round' | 'square'), seed
//     hair:  hair 'messy' (default: a mop with a fringe that falls over the forehead) | 'neat' (side-parted, combed) |
//            'spiky' | 'curly' | 'locks' (parted in the middle, falling to the shoulders: a prince of the epics)
//     older: stache 0..1 (a young man's thin moustache), stubble 0..1; onFace(u, sw) (head space, over the face: a plaster),
//            chest(u, sw) (body space, over the clothes, under the arms)
//     own face: face 'long' (a narrower, longer head), eyeShape 'almond' (narrower eyes set wider), tilak (a red line
//            on the forehead; pal.tilak), so a second boy on the rig doesn't share Rohan's face
//     dress: dress 'school' (default: a white half-sleeve shirt with a crest on the pocket, a loose maroon striped tie,
//            navy trousers, a belt, black shoes; tie: false) | 'home' (an oversized charcoal tee with a print, black
//            track pants with a stripe, slides) | 'prince' (Abhimanyu: a gold kirita over the same hair, gold kundals, a
//            bronze kavacha with gold trim, a gold necklace, a red uttariya, a crimson dhoti with a gold border, gold
//            armbands and anklets, bare feet; crown: false, kavacha: false, quiver: true, bow: true puts the bow in
//            his left hand); bag (true: a backpack on both shoulders)
//     look:  pal (overrides TEEN: skin, shirt, trouser, tie, tee, track, hair, dhoti, …; another kid on the same body),
//            emote + emoteK + emoteAge, boilKey, noShadow, swMul, glowK (a gold light behind the prince)
//   Helpers: teenLocal(x, y, u, o, px, py), teenHand(x, y, u, o, s), teenHead(x, y, u, o), teenEye(x, y, u, o, s),
//   teenChest(x, y, u, o) → world [x, y].
const TEEN = {
  skin: '#D49A6C', skinDk: '#B07648', skinLt: '#EEBC90', ink: '#24202E',
  hair: '#1C161C', hairLt: '#4A3E48',
  shirt: '#F6F4F0', shirtDk: '#D4D0CC', crest: '#2E4A8A', tie: '#8A1E32', tieDk: '#5E1222', tieStripe: '#E8B43A',
  trouser: '#2A3352', trouserDk: '#1A2038', belt: '#2A1E1A', buckle: '#C8C8D0', shoe: '#1A1416',
  tee: '#3E4356', teeDk: '#2A2E3E', teeLt: '#5E6478', print: '#F5C542', track: '#22222A', trackDk: '#141418', stripe: '#E8E4EC', slide: '#2E5FA8',
  // the prince
  dhoti: '#B8222E', dhotiDk: '#861620', dhotiLt: '#E2524E', border: '#F2C230', uttariya: '#E8862E', uttariyaDk: '#B85E18',
  kavacha: '#7E93AE', kavachaDk: '#4E6280', kavachaLt: '#C8D6E6', gold: '#F2C230', goldDk: '#B8862E', goldLt: '#FFE69A', gem: '#D2283A', gem2: '#2E9A6A',
  wood: '#8A5A32', feather: '#F6F2EA', quiver: '#7A3A22',
  white: '#FFF8EC', specs: '#2A2228', tear: '#9ED0F0', bag: '#C8402E', bagDk: '#8E2A1E',
};
const TEEN_HS = 1.18;
const _tnH = v => -17.4 + (v + 17.4) * TEEN_HS;
function teenArm(o, s) {
  const sl = clamp(o.slump || 0), sh = [s * 2.55, -15.9 + sl * .5];
  let ha = (s < 0 ? o.handL : o.handR) || [s * 3.2, -10.2];
  const pr = clamp(o.pray || 0); if (pr > 0) ha = [lerp(ha[0], s * .4, pr), lerp(ha[1], -14.2, pr)];
  return [sh, _arm2(sh, ha, (s < 0 ? o.bendL : o.bendR) ?? ((s < 0 ? o.handL : o.handR) ? 1 : .4), s), ha];
}
function teenLocal(x, y, u, o, px, py) {
  const sq = o.sq || 0, fx = o.flip ? -1 : 1, l = o.lean || 0, r = l * .04;
  const qx = px + l * .5, qy = py + 11.4, hx = qx * Math.cos(r) - qy * Math.sin(r), hy = qx * Math.sin(r) + qy * Math.cos(r) - 11.4;
  const R = o.rot || 0, X = fx * hx * (1 + sq * .6), Y = hy * (1 - sq);
  return [x + (o.dx || 0) * u + (X * Math.cos(R) - Y * Math.sin(R)) * u, y + (o.dy || 0) * u + (X * Math.sin(R) + Y * Math.cos(R)) * u];
}
const _tnHeadY = (o, v) => _tnH(v) + clamp(o.slump || 0) * 1.1;
function teenHand(x, y, u, o, s) { const [, , h] = teenArm(o, s); return teenLocal(x, y, u, o, h[0], h[1]); }
function teenHead(x, y, u, o = {}) { return teenLocal(x, y, u, o, clamp(o.hx || 0, -1, 1) * .45, _tnHeadY(o, -19.8)); }
function teenEye(x, y, u, o = {}, s = 1) { const hx = clamp(o.hx || 0, -1, 1); return teenLocal(x, y, u, o, hx * .45 + (hx * .8 + s * 1.15) * TEEN_HS, _tnHeadY(o, -19.7)); }
function teenChest(x, y, u, o = {}) { return teenLocal(x, y, u, o, 0, -14.2); }

// his hair, in head space: the back part (behind the head) or the front (over it)
function _teenHair(u, sw, C, kind, front, J) {
  const P = pts => U(pts, u), INK = C.ink;
  if (!front) {   // the mass of hair behind the head, a little wider than the skull
    if (kind === 'curly') { const pts = []; for (let i = 0; i <= 18; i++) { const a = Math.PI * (1 + i / 18), r = 3.45 + (i % 2 ? .25 : 0); pts.push([Math.cos(a) * r * 1.02, -20.2 + Math.sin(a) * r * .98]); } pts.push([3.2, -18.6], [-3.2, -18.6]); paint(P(pts), { wash: C.hair, ink: INK, sw: sw * .8, curv: .4 }); }
    else if (kind === 'locks') {   // thick wavy hair to the jaw, flicking out at the ends, behind the head
      paint(P([[-2.8, -17.4], [-3.3, -16.85], [-3.85, -17.0], [-3.6, -17.6], [-3.75, -18.6], [-3.55, -20.4], [-3.45, -22.2], [-2.9, -23.4], [-1.9, -24.2], [0, -24.55], [1.9, -24.2], [2.9, -23.4], [3.45, -22.2], [3.55, -20.4], [3.75, -18.6], [3.6, -17.6], [3.85, -17.0], [3.3, -16.85], [2.8, -17.4], [2.9, -18.4], [-2.9, -18.4]]), { wash: C.hair, ink: INK, sw: sw * .8, curv: .4 });
      for (const s of [-1, 1]) inkLine(P([[s * 3.3, -19.8], [s * 3.45, -18.4], [s * 3.5, -17.3]]), sw * .4, C.hairLt, 'inkfine', .5);
    }
    else paint(P([[-3.2, -18.6], [-3.4, -21.2], [-3.0, -23.1], [-1.9, -24.1], [0, -24.45], [1.9, -24.1], [3.0, -23.1], [3.4, -21.2], [3.2, -18.6]]), { wash: C.hair, ink: INK, sw: sw * .8, curv: .4 });
    return;
  }
  if (kind === 'neat') {   // combed, a side parting on his right, a swept fringe
    paint(P([[-3.15, -19.3], [-3.35, -21.5], [-2.8, -23.2], [-1.4, -24.15], [.4, -24.35], [2.0, -23.9], [3.0, -22.9], [3.35, -21.2], [3.15, -19.3], [2.85, -20.9], [2.1, -22.0], [.6, -22.45], [-.6, -22.35], [-1.7, -22.2], [-2.6, -21.4]]), { wash: C.hair, ink: INK, sw: sw * .85, curv: .35 });
    inkLine(P([[-1.1, -24.1], [-1.2, -22.6]]), sw * .45, C.hairLt, 'inkfine', 0);
    for (const k of [0, .7, 1.4]) inkLine(P([[-.6 + k, -23.9], [.9 + k * .8, -23.0], [2.4, -22.3 + k * .2]]), sw * .4, C.hairLt, 'inkfine', .5);
    return;
  }
  if (kind === 'locks') {   // parted in the middle and swept back to both sides, the hairline high over a clear forehead
    paint(P([[-3.2, -19.4], [-3.45, -21.3], [-3.05, -23.0], [-1.95, -24.1], [0, -24.45], [1.95, -24.1], [3.05, -23.0], [3.45, -21.3], [3.2, -19.4], [2.95, -20.6], [2.55, -21.7], [1.75, -22.45], [.85, -22.8], [0, -22.55], [-.85, -22.8], [-1.75, -22.45], [-2.55, -21.7], [-2.95, -20.6]]), { wash: C.hair, ink: INK, sw: sw * .85, curv: .35 });
    for (const s of [-1, 1]) for (const k of [0, .55, 1.1]) inkLine(P([[s * (.3 + k * .5), -23.9 + k * .25], [s * (1.4 + k * .6), -23.2 + k * .35], [s * (2.5 + k * .3), -21.9 + k * .3]]), sw * .4, C.hairLt, 'inkfine', .5);
    return;
  }
  if (kind === 'curly') {   // a cap of curls, bumps along the hairline
    const pts = [];
    for (let i = 0; i <= 20; i++) { const a = Math.PI * (1.02 + i / 20 * .96), r = 3.35 + (i % 2 ? .3 : 0); pts.push([Math.cos(a) * r, -20.6 + Math.sin(a) * r * .98]); }
    for (let i = 0; i <= 8; i++) { const xx = 3.0 - i * .75; pts.push([xx, -21.3 + (i % 2 ? .45 : 0)]); }
    paint(P(pts), { wash: C.hair, ink: INK, sw: sw * .85, curv: .3 });
    for (let i = 0; i < 6; i++) inkLine(P([[-2.4 + i * .95, -23.2 + Math.abs(i - 2.5) * .25], [-2.0 + i * .95, -22.6]]), sw * .4, C.hairLt, 'inkfine', .6);
    return;
  }
  // messy (default) and spiky: a mop with a jagged fringe falling over the forehead and tufts on top
  const sp = kind === 'spiky';
  paint(P([[-3.15, -19.3], [-3.4, -21.4], [-3.0, -23.0], [-2.1, -23.9], [-1.3, -24.15], [-.9, sp ? -25.4 : -24.9], [-.4, -24.3], [.3, sp ? -25.6 : -25.0], [.7, -24.3], [1.5, sp ? -25.1 : -24.5], [1.8, -24.0], [2.7, -23.4], [3.2, -22.4], [3.4, -21.0], [3.15, -19.3],
    [2.75, -20.7], [2.25, -21.5], [1.75, -20.9], [1.2, -21.75], [.55, -21.0], [-.05, -21.8], [-.7, -21.05], [-1.35, -21.85], [-1.95, -21.1], [-2.55, -21.7], [-2.85, -20.6]]), { wash: C.hair, ink: INK, sw: sw * .85, curv: .15 });
  for (const [a, b, c, d] of [[-2.2, -23.3, -1.3, -22.0], [-.6, -23.9, -.2, -22.2], [.9, -23.8, 1.0, -22.2], [2.3, -23.0, 2.0, -21.8]]) inkLine(P([[a, b], [c, d]]), sw * .4, C.hairLt, 'inkfine', .4);
}

function teen(x, y, u, o = {}) {
  const C = o.pal ? { ...TEEN, ...o.pal } : TEEN;
  const id = o.boilKey ?? 'tn' + (++CLAWD_N), rs = p => boilSeed(`teen ${id} ${p}`);
  x += (o.dx || 0) * u;
  const dy = (o.dy || 0) * u, sq = (o.sq || 0) + (o.take || 0), sw = clamp(u / 20, .4, 2) * (o.swMul || 1), J = u * .035;
  const { col, dk, lt } = tintCols({ ...o, col: o.col || C.skin, dk: o.dk || C.skinDk, lt: o.lt || C.skinLt });
  const P = pts => U(pts, u), INK = C.ink, wk = o.walk, hx = clamp(o.hx || 0, -1, 1), lean = o.lean || 0, sit = !!o.sit;
  const sl = clamp(o.slump || 0), dress = o.dress || 'school', sch = dress === 'school', home = dress === 'home', pr = dress === 'prince';
  const hair = o.hair || 'messy';
  const headT = () => { translate(hx * .45 * u, sl * 1.1 * u); translate(0, -17.4 * u); scale(TEEN_HS); if (o.htilt || sl) rotate((o.htilt || 0) + sl * .12); translate(0, 17.4 * u); };

  // ---- the head alone (for a pillow)
  const drawHead = () => {
    rs('hairback'); _teenHair(u, sw, C, hair, false, J);
    rs('ears');
    for (const s of [-1, 1]) paint(ellPts(s * 2.95 * u, -19.5 * u, .5 * u, .78 * u, 12, J), { wash: col, fill: dk, fillOp: 60, tex: .5, ink: INK, sw: sw * .7 });
    if (pr) { rs('kundals'); for (const s of [-1, 1]) { paint(ellPts(s * 3.05 * u, -18.35 * u, .42 * u, .5 * u, 14), { wash: null, ink: C.gold, sw: sw * 1.4 }); paint(ellPts(s * 3.05 * u, -17.85 * u, .16 * u, .16 * u, 8), { wash: C.gem, ink: null }); } }
    rs('head');
    const lng = o.face === 'long', head = lng ? ellPts(0, -19.65 * u, 2.8 * u, 3.0 * u, 30, J) : ellPts(0, -19.8 * u, 3.0 * u, 2.85 * u, 30, J);
    paint(head, { wash: col, ink: null });
    paint(ellPts((-1.1 + hx) * u, -20.9 * u, 1.6 * u, .85 * u, 14, J * 2, -.2), { fill: lt, fillOp: 120, bleed: .2, tex: .85, border: .8, ink: null });
    paint(ellPts(0, (lng ? -17.3 : -17.6) * u, (lng ? 1.8 : 2.0) * u, .65 * u, 14, J), { fill: dk, fillOp: 50, bleed: .1, tex: .6, border: .5, ink: null });
    paint(head, { ink: INK, sw });
    rs('hair'); _teenHair(u, sw, C, hair, true, J);
    if (pr && o.crown !== false) {   // a small gold kirita sitting on the mop: a band with three points and a ruby
      rs('crown');
      paint(P([[-2.7, -23.0], [-2.75, -24.5], [-1.8, -24.1], [-1.05, -25.5], [0, -24.5], [1.05, -25.5], [1.8, -24.1], [2.75, -24.5], [2.7, -23.0], [0, -23.35]]), { wash: C.gold, fill: C.goldDk, fillOp: 50, tex: .4, ink: INK, sw: sw * .8, curv: .1 });
      inkLine(P([[-2.6, -23.4], [0, -23.75], [2.6, -23.4]]), sw * .5, C.goldDk, 'inkfine', .4);
      paint(ellPts(0, -24.05 * u, .32 * u, .38 * u, 10), { wash: C.gem, ink: INK, sw: sw * .4 });
      for (const s of [-1, 1]) paint(ellPts(s * 1.6 * u, -23.75 * u, .17 * u, .17 * u, 8), { wash: C.gem2, ink: null });
    }
    push(); translate(hx * .8 * u, 0);
    if (o.blush) for (const s of [-1, 1]) paint(ellPts(s * 1.9 * u, -18.5 * u, .62 * u, .32 * u, 14), { fill: PAL.rose, fillOp: 150 * clamp(o.blush), bleed: .2, tex: .4, ink: null });
    const bags = clamp(o.bags || 0);
    if (bags > 0) { rs('bags'); for (const s of [-1, 1]) inkLine(P([[s * .7, -19.05], [s * 1.15, -18.85], [s * 1.6, -19.05]]), sw * .9, mixCol(C.skinDk, '#6A4A6A', .5), 'inkfine', .5); }
    // his own sad and teary eyes: Narad's open eye with the brows lifted in the middle (worry), looking down; teary adds a
    // wet line on the lower lid and a big shine
    const ek = Array.isArray(o.eyes) ? null : o.eyes, sadK = ek === 'sad' || ek === 'teary' || ek === 'cry';
    const eo = sadK ? { ...o, eyes: 'normal', worry: o.worry ?? 1, lookY: o.lookY ?? .5 } : o;
    const alm = o.eyeShape === 'almond';   // narrower, longer eyes set a little wider apart
    naradaEyes(u, { ...eo, boilKey: id }, sw, col, alm ? [-1.22, -19.75] : [-1.15, -19.7], alm ? .6 : .6, alm ? .43 : .48, C.hair);
    if (o.tilak) { rs('tilak'); paint(P([[0, -22.25], [.17, -21.4], [.1, -20.75], [0, -20.65], [-.1, -20.75], [-.17, -21.4]]), { wash: C.tilak || '#D2283A', ink: null, curv: .4 }); }
    if (sadK && ek !== 'sad') { rs('wet'); for (const s of [-1, 1]) { inkLine(P([[s * 1.15 - .55, -19.3], [s * 1.15, -19.12], [s * 1.15 + .55, -19.3]]), sw * 1.1, C.tear, 'ink', .5); paint(ellPts((s * 1.15 + .2) * u, -19.95 * u, .13 * u, .13 * u, 8), { wash: C.white, ink: null }); } }
    if (o.specs) {
      rs('specs');
      for (const s of [-1, 1]) paint(o.specs === 'square' ? rrPts((s * 1.15 - .82) * u, -20.35 * u, 1.64 * u, 1.3 * u, .3 * u) : ellPts(s * 1.15 * u, -19.7 * u, .85 * u, .72 * u, 18), { wash: null, ink: C.specs, sw: sw * .9 });
      inkLine(P([[-.3, -19.85], [0, -20.0], [.3, -19.85]]), sw * .8, C.specs, 'inkfine', .4);
    }
    rs('nose');
    inkLine(P([[.02, -19.15], [-.13, -18.6], [.18, -18.5]]), sw * .55, C.skinDk, 'inkfine', .5);
    if (o.stubble) { rs('stubble'); for (let i = 0; i < 26; i++) { const a = hash(i * 3.1) * Math.PI, r = .55 + hash(i * 7.7) * .45; paint(ellPts(Math.cos(a) * 2.15 * r * u, (-17.75 + Math.sin(a) * .95 * r) * u, .065 * u, .065 * u, 5), { wash: C.hair, washOp: 120 * o.stubble, ink: null }); } }
    if (o.stache) { rs('stache'); paint(P([[-1.05, -18.12], [-.5, -18.38], [0, -18.24], [.5, -18.38], [1.05, -18.12], [.7, -18.06], [0, -18.1], [-.7, -18.06]]), { wash: C.hair, washOp: 255 * clamp(o.stache), ink: null, curv: .4 }); }
    rs('mouth');
    naradaMouth_(u, o, sw, -17.75, .9);
    if (o.onFace) { rs('onface'); o.onFace(u, sw); }
    const tr = clamp(o.tears || 0);
    if (tr > 0) { rs('tears'); for (const s of [-1, 1]) { const len = .6 + tr * 1.6; paint(ribbon(P([[s * 1.2, -19.2], [s * 1.3, -19.2 + len * .5], [s * 1.25, -19.2 + len]]), .16 * u, .3 * u), { wash: C.tear, washOp: 220, ink: null }); paint(ellPts(s * 1.25 * u, (-19.2 + len + .1) * u, .2 * u, .24 * u, 8), { wash: C.tear, ink: null }); } }
    if (o.sweat) { rs('sweat'); paint(P([[2.5, -22.2], [2.85, -21.3], [2.5, -20.9], [2.15, -21.3]]), { wash: '#9ED0F0', ink: INK, sw: sw * .4, curv: .6 }); }
    pop();
  };
  if (o.part === 'head') {
    push(); translate(x, y + dy); if (o.rot) rotate(o.rot); scale((o.flip ? -1 : 1), 1); translate(0, 19.8 * u); push(); headT(); drawHead(); pop(); pop();
    rs('after'); return;
  }

  if (pr && (o.glowK || 0) > 0) { rs('glow'); glow(x, y + dy - 16 * u, 16 * u, '#FFD27A', .55 * o.glowK); }
  if (!o.noShadow && !sit) { rs('shadow'); paint(ellPts(x, y + u * .1, u * 3.6, u * .8, 22), { fill: PAL.ink, fillOp: 80, bleed: .25, tex: .3, border: .1, ink: null }); }
  push();
  translate(x, y + dy);
  if (o.rot) rotate(o.rot);
  scale((o.flip ? -1 : 1) * (1 + sq * .6), 1 - sq);
  const upper = f => { push(); translate(0, -11.4 * u); rotate(lean * .07); translate(0, 11.4 * u); f(); pop(); };

  // ---- the bow, held upright in his left hand, behind the body
  if (pr && o.bow) { const [, , ha] = teenArm(o, -1); rs('bow'); push(); translate(ha[0] * u, ha[1] * u); scale(1.25); dhanush(u, sw / 1.25, o.bowA ?? 0, INK); pop(); }
  // ---- the quiver on his back, the arrows over his right shoulder
  if (pr && o.quiver) { rs('quiver'); paint(P([[1.6, -17.4], [2.7, -17.9], [4.1, -10.6], [3.0, -10.1]]), { wash: C.quiver, fill: '#4E2214', fillOp: 60, tex: .4, ink: INK, sw: sw * .7 }); for (const k of [0, 1, 2]) { const a = 2.0 + k * .45, b = -18.4 - k * .25; inkLine(P([[a + .2, b + 1.2], [a - .2, b - .5]]), sw * .6, C.wood, 'ink', 0); paint(P([[a - .2, b - .5], [a + .15, b - 1.0], [a - .1, b - 1.5], [a - .45, b - .9]]), { wash: C.feather, ink: INK, sw: sw * .3, curv: .3 }); } }
  // ---- the backpack, behind him
  if (o.bag) { rs('bagback'); paint(rrPts(-2.9 * u, -16.2 * u, 5.8 * u, 6.6 * u, 1.2 * u), { wash: C.bag, fill: C.bagDk, fillOp: 60, tex: .4, ink: INK, sw: sw * .8 }); }

  // ---- legs
  if (!sit) {
    rs('legs');
    for (const s of [-1, 1]) {
      const l = wk == null ? 0 : Math.max(0, Math.sin((wk + (s < 0 ? 0 : .5)) * TAU)) * .8, cx = s * 1.1;
      if (pr) {   // the dhoti to mid-calf, bare shins, gold anklets, bare feet
        paint(P([[cx - .55, -5.2], [cx + .55, -5.2], [cx + .45, -.7 - l], [cx - .45, -.7 - l]]), { wash: col, fill: dk, fillOp: 40, tex: .4, ink: INK, sw: sw * .7 });
        inkLine(P([[cx - .5, -1.5 - l], [cx + .5, -1.5 - l]]), sw * 1.5, C.gold, 'ink', 0);
        paint(ellPts((cx + s * .2) * u, (-.45 - l) * u, .95 * u, .42 * u, 14, J), { wash: col, ink: INK, sw: sw * .7 });
      } else if (home) {   // track pants with a side stripe, slides
        paint(P([[cx - .95, -11.4], [cx + .95, -11.4], [cx + .8, -.9 - l], [cx - .8, -.9 - l]]), { wash: C.track, fill: C.trackDk, fillOp: 60, tex: .5, ink: INK, sw: sw * .8 });
        inkLine(P([[cx + s * .82, -11.0], [cx + s * .7, -1.2 - l]]), sw * .9, C.stripe, 'ink', 0);
        paint(ellPts((cx + s * .2) * u, (-.45 - l) * u, 1.05 * u, .45 * u, 14, J), { wash: col, ink: INK, sw: sw * .7 });
        paint(P([[cx + s * .2 - .9, -.75 - l], [cx + s * .2 + .9, -.75 - l], [cx + s * .2 + .85, -.35 - l], [cx + s * .2 - .85, -.35 - l]]), { wash: C.slide, ink: INK, sw: sw * .6 });
      } else {   // school trousers, black shoes
        paint(P([[cx - 1.0, -11.6], [cx + 1.0, -11.6], [cx + .82, -.8 - l], [cx - .82, -.8 - l]]), { wash: C.trouser, fill: C.trouserDk, fillOp: 60, tex: .5, ink: INK, sw: sw * .8 });
        inkLine(P([[cx, -10.6], [cx, -1.2 - l]]), sw * .35, C.trouserDk, 'inkfine', 0);
        paint(ellPts((cx + s * .22) * u, (-.5 - l) * u, 1.15 * u, .52 * u, 16, J), { wash: C.shoe, ink: INK, sw: sw * .8 });
        paint(ellPts((cx + s * .1) * u, (-.72 - l) * u, .35 * u, .12 * u, 8), { wash: '#6A6070', ink: null });
      }
    }
  }

  upper(() => {
    const shY = -15.9 + sl * .5;
    rs('torso');
    if (pr) {
      // the dhoti from the waist (pleats, a gold border at the hem)
      if (!sit) { paint(P([[-2.55, -11.8], [2.55, -11.8], [2.75, -5.0], [1.4, -4.6], [0, -5.4], [-1.4, -4.6], [-2.75, -5.0]]), { wash: C.dhoti, fill: C.dhotiDk, fillOp: 60, tex: .5, ink: INK, sw: sw * .85, curv: .1 });
        inkLine(P([[-2.7, -5.15], [-1.4, -4.75], [0, -5.55], [1.4, -4.75], [2.7, -5.15]]), sw * 1.8, C.border, 'ink', .3);
        for (const k of [-.4, .3]) inkLine(P([[k, -11.2], [k * 1.4, -5.8]]), sw * .4, C.dhotiDk, 'inkfine', 0);
        paint(P([[-.5, -11.2], [.5, -11.2], [.35, -6.4], [-.35, -6.4]]), { wash: C.dhotiLt, washOp: 150, ink: null }); }
      // the bare torso, then the kavacha over it
      paint(P([[-2.55, shY - .1], [2.55, shY - .1], [2.7, -13.8], [2.45, -11.6], [-2.45, -11.6], [-2.7, -13.8]]), { wash: col, fill: dk, fillOp: 50, tex: .5, ink: INK, sw: sw * .85, curv: .3 });
      if (o.kavacha !== false) {
        rs('kavacha');
        const kv = P([[-2.45, shY + .4], [-1.0, shY + .1], [0, shY + .55], [1.0, shY + .1], [2.45, shY + .4], [2.55, -13.6], [2.3, -11.9], [-2.3, -11.9], [-2.55, -13.6]]);
        paint(kv, { wash: C.kavacha, fill: C.kavachaDk, fillOp: 70, bleed: .1, tex: .6, ink: INK, sw: sw * .85, curv: .2 });
        paint(P([[-1.9, shY + 1.1], [-.6, shY + .9], [-.7, -13.6], [-1.8, -13.9]]), { fill: C.kavachaLt, fillOp: 120, bleed: .2, tex: .5, ink: null });
        inkLine(P([[-2.4, shY + .45], [-1.0, shY + .15], [0, shY + .6], [1.0, shY + .15], [2.4, shY + .45]]), sw * 1.5, C.gold, 'ink', .3);
        inkLine(P([[0, shY + .7], [0, -12.1]]), sw * .6, C.kavachaDk, 'inkfine', 0);
        for (const yy of [-13.8, -12.9]) inkLine(P([[-2.4, yy], [2.4, yy]]), sw * .45, C.kavachaDk, 'inkfine', .2);
        paint(ellPts(0, -14.6 * u, .55 * u, .55 * u, 14), { wash: C.gold, fill: C.goldDk, fillOp: 40, ink: INK, sw: sw * .5 });   // a sun-disc boss at the chest
        paint(ellPts(0, -14.6 * u, .24 * u, .24 * u, 8), { wash: C.gem, ink: null });
      }
      rs('belt'); paint(rrPts(-2.55 * u, -12.2 * u, 5.1 * u, .65 * u, .2 * u), { wash: C.gold, fill: C.goldDk, fillOp: 50, ink: INK, sw: sw * .5 });
      rs('uttariya');   // a red cloth over the left shoulder, across to the right hip, its end falling behind
      paint(ribbon(P([[-2.2, shY - .1], [-1.0, -14.4], [.9, -12.9], [2.5, -12.2]]), .9 * u, .75 * u), { wash: C.uttariya, fill: C.uttariyaDk, fillOp: 60, tex: .4, ink: INK, sw: sw * .6 });
      rs('neck');
      paint(P([[-.85, -17.7], [.85, -17.7], [.9, shY + .1], [-.9, shY + .1]]), { wash: col, fill: dk, fillOp: 60, tex: .5, ink: INK, sw: sw * .6 });
      rs('necklace');
      inkLine(P([[-1.5, shY + .2], [-.8, shY + 1.0], [0, shY + 1.3], [.8, shY + 1.0], [1.5, shY + .2]]), sw * 1.2, C.gold, 'ink', .5);
      paint(ellPts(0, (shY + 1.45) * u, .22 * u, .26 * u, 8), { wash: C.gem2, ink: INK, sw: sw * .3 });
    } else if (home) {
      paint(P([[-2.85, shY - .15], [2.85, shY - .15], [3.05, -13.6], [2.95, -10.4], [-2.95, -10.4], [-3.05, -13.6]]), { wash: C.tee, fill: C.teeDk, fillOp: 60, tex: .5, ink: INK, sw: sw * .85, curv: .25 });
      rs('print');   // a game controller on the tee
      paint(rrPts(-1.15 * u, -14.4 * u, 2.3 * u, 1.05 * u, .45 * u), { wash: C.print, ink: INK, sw: sw * .4 });
      inkLine(P([[-.75, -13.88], [-.35, -13.88]]), sw * .5, C.teeDk, 'inkfine', 0); inkLine(P([[-.55, -14.08], [-.55, -13.68]]), sw * .5, C.teeDk, 'inkfine', 0);
      for (const [a, b] of [[.45, -14.0], [.75, -13.75]]) paint(ellPts(a * u, b * u, .1 * u, .1 * u, 6), { wash: C.teeDk, ink: null });
      rs('neck');
      paint(P([[-.85, -17.7], [.85, -17.7], [.9, shY + .1], [-.9, shY + .1]]), { wash: col, fill: dk, fillOp: 60, tex: .5, ink: INK, sw: sw * .6 });
      inkLine(P([[-1.1, shY - .05], [0, shY + .45], [1.1, shY - .05]]), sw * .8, C.teeDk, 'ink', .5);
    } else {
      // the shirt, tucked in, a belt; a pocket with the school crest
      paint(P([[-2.65, shY - .15], [2.65, shY - .15], [2.8, -13.8], [2.55, -11.2], [-2.55, -11.2], [-2.8, -13.8]]), { wash: C.shirt, fill: C.shirtDk, fillOp: 50, tex: .5, ink: INK, sw: sw * .85, curv: .3 });
      for (const yy of [-14.8, -13.6, -12.4]) paint(ellPts(.05 * u, yy * u, .09 * u, .09 * u, 6), { wash: C.shirtDk, ink: null });
      rs('pocket'); paint(P([[-2.1, -14.9], [-.9, -14.9], [-.95, -13.6], [-1.5, -13.4], [-2.05, -13.6]]), { wash: C.shirt, ink: INK, sw: sw * .45 });
      paint(P([[-1.7, -14.75], [-1.25, -14.75], [-1.3, -14.25], [-1.5, -14.1], [-1.7, -14.25]]), { wash: C.crest, ink: null });
      rs('belt'); paint(rrPts(-2.6 * u, -11.85 * u, 5.2 * u, .5 * u, .18 * u), { wash: C.belt, ink: INK, sw: sw * .5 }); paint(rrPts(-.35 * u, -11.92 * u, .7 * u, .62 * u, .1 * u), { wash: C.buckle, ink: INK, sw: sw * .4 });
      rs('neck');
      paint(P([[-.85, -17.7], [.85, -17.7], [.9, shY + .1], [-.9, shY + .1]]), { wash: col, fill: dk, fillOp: 60, tex: .5, ink: INK, sw: sw * .6 });
      paint(P([[-1.25, shY + .5], [0, shY + 1.0], [-.35, shY + 1.55], [-1.2, shY + 1.0]]), { wash: C.shirt, ink: INK, sw: sw * .5 });   // collar points
      paint(P([[1.25, shY + .5], [0, shY + 1.0], [.35, shY + 1.55], [1.2, shY + 1.0]]), { wash: C.shirt, ink: INK, sw: sw * .5 });
      if (o.tie !== false) {   // loosened: the knot a little low and to one side
        rs('tie');
        paint(P([[-.33, shY + .95], [.33, shY + .95], [.25, shY + 1.5], [-.25, shY + 1.5]]), { wash: C.tie, ink: INK, sw: sw * .45 });
        paint(P([[-.25, shY + 1.5], [.25, shY + 1.5], [.62, -12.6], [.12, -12.05], [-.42, -12.65]]), { wash: C.tie, fill: C.tieDk, fillOp: 50, tex: .4, ink: INK, sw: sw * .55 });
        for (const k of [-14.7, -13.6]) inkLine(P([[-.3, k + .28], [.42, k - .28]]), sw * .55, C.tieStripe, 'inkfine', 0);
      }
    }
    if (o.bag) { rs('straps'); for (const s of [-1, 1]) paint(ribbon(P([[s * 1.6, shY - .1], [s * 2.1, -14.0], [s * 2.3, -12.4]]), .55 * u, .45 * u), { wash: C.bag, ink: INK, sw: sw * .5 }); }

    if (o.chest) { rs('chest'); o.chest(u, sw); }

    // ---- head
    push(); headT(); drawHead(); pop();

    // ---- arms
    for (const s of [-1, 1]) {
      rs('arm' + s);
      const [sh, el, ha] = teenArm(o, s), hook = s < 0 ? o.armL : o.armR;
      paint(ribbon(P([sh, el, ha]), 1.15 * u, .95 * u), { wash: col, fill: dk, fillOp: 50, tex: .4, ink: INK, sw: sw * .8 });
      const sl2 = [lerp(sh[0], el[0], pr ? 0 : .75), lerp(sh[1], el[1], pr ? 0 : .75)];
      if (!pr) paint(ribbon(P([[sh[0] + s * .1, sh[1] - .2], sl2]), 1.45 * u, 1.35 * u), home ? { wash: C.tee, fill: C.teeDk, fillOp: 60, tex: .5, ink: INK, sw: sw * .8 } : { wash: C.shirt, fill: C.shirtDk, fillOp: 50, tex: .5, ink: INK, sw: sw * .8 });
      else { const ab = [lerp(sh[0], el[0], .55), lerp(sh[1], el[1], .55)], d = Math.hypot(el[0] - sh[0], el[1] - sh[1]) || 1, nx = -(el[1] - sh[1]) / d * .55, ny = (el[0] - sh[0]) / d * .55; inkLine(P([[ab[0] - nx, ab[1] - ny], [ab[0] + nx, ab[1] + ny]]), sw * 1.8, C.gold, 'ink', 0);
        const wr = [lerp(el[0], ha[0], .78), lerp(el[1], ha[1], .78)], d2 = Math.hypot(ha[0] - el[0], ha[1] - el[1]) || 1, mx = -(ha[1] - el[1]) / d2 * .5, my = (ha[0] - el[0]) / d2 * .5; inkLine(P([[wr[0] - mx, wr[1] - my], [wr[0] + mx, wr[1] + my]]), sw * 1.6, C.gold, 'ink', 0); }
      if (home && s < 0) { const wr = [lerp(el[0], ha[0], .8), lerp(el[1], ha[1], .8)]; paint(ellPts(wr[0] * u, wr[1] * u, .42 * u, .3 * u, 8), { wash: '#D2283A', washOp: 200, ink: null }); }   // a band on his wrist
      push(); translate(ha[0] * u, ha[1] * u);
      if (o.thumb === (s < 0 ? 'L' : 'R')) { paint(ellPts(0, 0, .66 * u, .6 * u, 14, J), { wash: col, ink: INK, sw: sw * .7 }); paint(rrPts(-.2 * u, -1.35 * u, .42 * u, 1.0 * u, .2 * u), { wash: col, ink: INK, sw: sw * .6 }); }
      else paint(ellPts(0, 0, .64 * u, .6 * u, 14, J), { wash: col, ink: INK, sw: sw * .7 });
      if (hook) hook(u, sw);
      pop();
    }
    if ((o.pray || 0) > .5) { rs('pray'); paint(P([[-.45, -15.9], [.45, -15.9], [.55, -13.6], [-.55, -13.6]]), { wash: col, ink: INK, sw: sw * .6, curv: .5 }); }
  });
  pop();

  if (o.emote) {
    rs('emote');
    const top = EMOTE_TOP.includes(o.emote), dir = o.flip ? -1 : 1;
    emote(o.emote, top ? x : x + dir * 5.0 * u, y + dy + (top ? -29 : -24) * u * (1 - sq), u * 1.1, o.emoteK ?? 1, o.emoteAge ?? T);
  }
  rs('after');
}

// Model sheet: studio.html?loop=teen, or node render.mjs --loop=teen --sheet=0.5 --cols=1 --w=1080
(() => {
  LOOPS.teen = t => {
    paint(rectPts(-40, -40, W + 80, H + 80), { wash: PAL.paper, ink: null });
    teen(200, 900, 28, { seed: 1, mouth: 'smile', bag: true });
    teen(540, 900, 28, { seed: 2, dress: 'home', eyes: 'teary', tears: .8, mouth: 'wobble', slump: .6, bags: 1, handR: [3.0, -14.5], bendR: 1 });
    teen(880, 900, 28, { seed: 3, dress: 'prince', eyes: 'happy', mouth: 'grin', bow: true, quiver: true, handL: [-3.6, -13.4], handR: [4.4, -19.4], glowK: 1 });
    teen(200, 1780, 28, { seed: 4, hair: 'neat', specs: 'square', eyes: 'smug', mouth: 'smug', thumb: 'R', handR: [3.8, -15.6], pal: { skin: '#E6B48A', skinDk: '#C48E62', skinLt: '#FAD2AE' } });
    teen(540, 1780, 28, { seed: 5, hair: 'curly', eyes: 'wide', mouth: 'O', walk: t * 1.2, pal: { skin: '#A8724A', skinDk: '#845030', skinLt: '#C89068' } });
    teen(880, 1780, 28, { seed: 6, hair: 'spiky', dress: 'home', eyes: 'closed', mouth: 'yawn', handL: [-3.8, -21.4], handR: [3.8, -21.4], pal: { tee: '#2E8A6A', teeDk: '#1E604A', teeLt: '#5EB89A' } });
  };
  LOOPS.teen.len = 4;
})();
