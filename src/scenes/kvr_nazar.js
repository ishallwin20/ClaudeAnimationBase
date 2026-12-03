// kvr_nazar.js: "Kanha vs Radha" #13, Nazar (Cel style; STORYBOARD.md). Kanha is preening ("Am I… TOO cute?") in front of
// his fan club: a calf, a monkey standing on its back and a parrot on the monkey's head, all heart-eyed. Radha rushes in,
// hands on her cheeks: "Too cute… NAZAR lag jayegi!" She wipes kajal from the corner of her own eye and dabs a kala tika on
// his cheek. BOOP. The fans are still staring: "STILL staring?! One more… one more…" BOOP. BOOP. Then a fight-cloud of
// BOOPs, and out comes a polka-dotted Kanha (the nose last: boop.). The hearts pop, the fans blink, "…moo?", and they
// leave. "Now NOBODY looks at me…" Radha, heart-eyed, hands on her cheeks: "…doesn't work on ME." He beams, and strikes his
// too-cute pose again, dots and all.
// The kids and the fans are held on threes (celKeys); words, hearts, the cloud and the dust run at the full frame rate.
const GROUND = 1478, S = .88;
const INK = { k: '#2F5FC4', r: '#D23A78' };
const KX = 480, RX = 182, RX0 = -260;
const CX = 794, CS = .79, MS = .55, PS = .46;   // the calf, the monkey on its back, the parrot on the monkey's head
// beats
const RUN = [2.9, 3.5], BOOPS = [6.6, 9.1, 9.9], CLOUD = [10.3, 12.2], NOSE = 12.9, POP = 13.2, MOO = 13.7, FLY = [13.95, 15.3], TROT = [14.15, 15.6];
const SAD = 15.3, ME = 19.1, BEAM = 21.6, POSE = 23.0;
// [from, to, who, lines, delays (s after `from`), x, sizes]
const LINES = [
  [-1, 3.2, 'k', ['Am I…', 'TOO cute?'], [0, .9], 520, [100, 128]],
  [3.6, 7.2, 'r', ['Too cute…', 'NAZAR lag jayegi!'], [0, 1.0], 520, [96, 92]],
  [7.4, 11.0, 'r', ['STILL staring?!', 'One more… one more…'], [0, 1.0], 520, [92, 80]],
  [SAD, 18.9, 'k', ['Now NOBODY', 'looks at me…'], [0, .9], 520, [100, 96]],
  [ME, 22.8, 'r', ["…doesn't work", 'on ME.'], [0, 1.0], 520, [92, 128]],
];
const sm = x => (x = clamp(x), x * x * (3 - 2 * x));
const between = (t, a, b) => t >= a && t < b;
const rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
// a point in a kid's head coordinates → the screen (the kid's feet at X, GROUND; breath and squash left out)
function headPt(X, P, p) {
  const q = rot([p[0], p[1] - 138], P.head || 0), u = rot([q[0], q[1] - 150], P.lean || 0);
  return [X + (P.hip[0] + u[0]) * S, GROUND + (P.hip[1] - (P.hop || 0) + u[1]) * S];
}
// the wrist target in Radha's upper-body frame that puts her pointing fingertip on the screen point T (as far as it reaches)
function reachR(T, P) {
  const L = rot([(T[0] - RX) / S - P.hip[0], (T[1] - GROUND) / S - (P.hip[1] - (P.hop || 0))], -(P.lean || 0));
  const d = v2.sub(L, [64, -134]), n = Math.hypot(d[0], d[1]);
  return v2.add([64, -134], v2.mul(d, Math.min(n - 58, 97) / n));
}

// Kanha: preening (the hair flick, the flower pose), puzzled, leaning in to see her finger, BOOP (squeezed eyes), deadpan,
// in the cloud, polka-dotted and deadpan, "wait!", sad, surprised, beaming, the pose again
const K0 = { hip: [0, -112], lean: 0, head: .1, fL: [-44, 0], fR: [44, 0], kL: [-1, -.3], kR: [1, -.3], hL: [-66, -46], eL: [-1, -.2], hR: [100, -210], eR: [1, .8],
  handL: 'open', handR: 'open', eyes: 'sparkle', look: [.5, -.2], lid: 0, brow: .7, browR: .7, tilt: -.1, mouth: 'smug', blush: .8, flush: 0, sweat: 0, talk: 1, hop: 0, cry: 0 };
const KB = { hip: [0, -112], hop: 0, lean: -.07, head: -.08 };   // his pose at each boop: leaning in to see her finger
const KANHA = [
  [0, K0],   // "Am I…" (a hair flick)
  [.5, { talk: 0 }],
  [.9, { talk: 1, mouth: 'cat', head: .18, hR: [108, -222], tr: .12 }],   // "TOO cute?"
  [1.75, { talk: 0 }],
  [2.0, { hL: [-40, -178], eL: [-1, .7], hR: [40, -178], eR: [1, .7], eyes: 'happy', mouth: 'cat', head: .04, tilt: 0, tr: .15 }],   // the flower pose
  [2.5, { head: .14, tr: .3 }], [3.0, { head: .04, tr: .3 }],
  [3.35, { eyes: 'open', look: [-1, 0], mouth: 'o', brow: .8, browR: .8, hL: [-86, -36], eL: [-1, .5], hR: [86, -36], eR: [1, .5], head: 0, tr: .15 }],   // ?
  [5.0, { look: [-1, -.1], brow: .5, browR: .9, mouth: 'flat', tr: .15 }],
  [5.9, { look: [-1, -.35], lean: KB.lean, head: KB.head, mouth: 'o', brow: .9, browR: .9, tr: .2 }],   // leaning in: what's on her finger?
  [BOOPS[0], { eyes: 'squeeze', mouth: 'flat', head: KB.head, tr: .05 }],   // BOOP
  [BOOPS[0] + .3, { eyes: 'open', look: [0, 0], lid: .35, mouth: 'flat', head: KB.head, brow: .2, browR: .2, tilt: 0, tr: .1 }],   // deadpan, at us
  [7.6, { look: [1, 0], lid: .2, tr: .15 }],   // the fans, still staring
  [8.6, { look: [-1, -.2], lid: .3, tr: .12 }],
  [BOOPS[1], { eyes: 'squeeze', tr: .05 }], [BOOPS[1] + .25, { eyes: 'open', lid: .45, look: [0, 0], tr: .08 }],
  [BOOPS[2], { eyes: 'squeeze', tr: .05 }], [BOOPS[2] + .25, { eyes: 'open', lid: .5, look: [0, 0], tr: .08 }],
  [CLOUD[0], { eyes: 'squeeze', mouth: 'wobble', tr: .06 }],   // in the cloud
  [CLOUD[1], { eyes: 'open', lid: .5, look: [0, 0], mouth: 'flat', lean: 0, head: 0, brow: .1, browR: .1, tilt: 0, tr: .06 }],   // polka-dotted, deadpan
  [NOSE, { eyes: 'squeeze', tr: .05 }], [NOSE + .2, { eyes: 'open', lid: .5, look: [0, .3], tr: .06 }],   // boop. (the nose)
  [POP, { look: [1, 0], lid: .1, brow: .6, browR: .6, mouth: 'o', tr: .12 }],   // the fans…?
  [14.3, { eyes: 'wide', mouth: 'open', hR: [150, -116], eR: [1, .3], lean: .06, tilt: .6, tr: .15 }],   // wait!
  [SAD, { eyes: 'puppy', look: [0, .15], lid: 0, mouth: 'wobble', tilt: .9, brow: .5, browR: .5, hR: [86, -36], eR: [1, .5], lean: 0, head: -.06, cry: .3, talk: 1, tr: .2 }],   // "Now NOBODY…"
  [16.1, { talk: 0 }], [16.25, { talk: 1 }], [17.8, { talk: 0 }],
  [19.7, { eyes: 'open', look: [-1, -.1], cry: 0, mouth: 'o', tilt: .4, head: 0, tr: .2 }],   // …huh?
  [20.8, { eyes: 'sparkle', brow: .9, browR: .9, tilt: 0, tr: .12 }],
  [BEAM, { eyes: 'happy', mouth: 'grin', flush: .22, blush: 1, hop: 16, tr: .12 }],   // beaming
  [BEAM + .25, { hop: 0, tr: .1 }], [BEAM + .5, { hop: 12, tr: .1 }], [BEAM + .75, { hop: 0, tr: .1 }],
  [POSE, { hL: [-66, -46], eL: [-1, -.2], hR: [104, -214], eR: [1, .8], eyes: 'sparkle', look: [.5, -.2], mouth: 'cat', head: .14, brow: .7, browR: .7, flush: .12, tr: .2 }],   // too cute (dots and all)
  [23.8, { head: .04, tr: .3 }], [24.4, { head: .14, tr: .3 }],
];

// Radha: rushes in, hands on her cheeks, "Too cute… NAZAR lag jayegi!", wipes kajal from her eye and dabs it on him (three
// times), "STILL staring?!", "One more… one more…", the cloud, proud, the fans leave (a fist pump), soft, heart-eyed
const R0 = { hip: [0, -112], lean: .14, head: 0, hL: [-96, -150], eL: [-1, .6], hR: [96, -150], eR: [1, .6], handL: 'open', handR: 'open',
  eyes: 'wide', look: [1, 0], lid: 0, brow: .8, browR: .8, tilt: .8, mouth: 'open', blush: .6, flush: 0, talk: 0, hop: 0, inkR: 0 };
const HIPS = { hL: [-66, -46], hR: [66, -46], eL: [-1, -.2], eR: [1, -.2] }, CHEEKS = { hL: [-104, -208], eL: [-1, .8], hR: [104, -208], eR: [1, .8] };
const EYE = [80, -244];   // the fingertip at the outer corner of her own (screen-right) eye, in her upper-body frame
const HOPS = [36, 44, 62];
// each dab: [wipe from her eye, reach, BOOP, back (or null: straight on to the next wipe)]; they speed up
const DAB_T = [[5.85, 6.35, BOOPS[0], 6.9], [8.45, 8.85, BOOPS[1], null], [9.3, 9.65, BOOPS[2], 10.15]];
const DABS = DAB_T.flatMap(([w, r, b, bk], i) => {
  const reach = { hip: [0, -112], hop: HOPS[i], lean: .06 }, T = headPt(KX, KB, CEL_NAZAR[i]);
  return [
    [w, { hR: EYE, eR: [1, .6], handR: 'point', eyes: ['open', 'closed'], look: [1, -.1], mouth: 'flat', lean: 0, hop: 0, ...(i ? {} : { hL: [-66, -46], eL: [-1, -.2] }), tr: .15 }],   // a wipe from her eye
    [w + .2, { inkR: 1, tr: .08 }],
    [r, { hR: reachR(T, reach), eR: [1, .2], hop: reach.hop, lean: reach.lean, eyes: 'open', look: [1, -.3], mouth: 'pout', tr: b - r - .05 }],   // on tiptoe…
    [b + .05, { inkR: 0, tr: .05 }],   // BOOP
    ...(bk ? [[bk, { hop: 0, lean: 0, hR: [74, -52], eR: [1, -.1], eyes: 'closed', mouth: 'smile', tr: .15 }]] : []),   // there.
  ];
});
const RADHA = [
  [0, R0],
  [RUN[1], { lean: 0, ...CHEEKS, eyes: 'open', mouth: 'o', tilt: .7, brow: .6, browR: .6, look: [1, -.1], tr: .12 }],   // hai!
  [3.6, { talk: 1 }], [4.3, { talk: 0 }],   // "Too cute…"
  [4.6, { talk: 1, eyes: 'wide', head: .06 }], [5.0, { head: -.06, tr: .1 }], [5.6, { talk: 0, head: 0 }],   // "NAZAR lag jayegi!"
  ...DABS,
  [7.35, { eyes: 'wide', mouth: 'open', look: [1, -.15], tilt: -.6, brow: .2, browR: .2, hL: [-74, -24], eL: [-1, .2], hR: [74, -24], eR: [1, .2], handL: 'fist', handR: 'fist', hop: 14, talk: 1, tr: .1 }],   // "STILL staring?!"
  [7.6, { hop: 0, tr: .1 }], [8.2, { talk: 0 }],
  [8.4, { talk: 1, eyes: 'open', lid: .3, mouth: 'pout', tilt: -.5, handL: 'open' }], [9.6, { talk: 0, lid: 0 }],   // "One more… one more…"
  [CLOUD[0], { eyes: 'squeeze', mouth: 'pout', tilt: -.6, lean: .08, tr: .06 }],   // in the cloud
  [CLOUD[1], { ...HIPS, handR: 'open', inkR: 0, hop: 0, lean: 0, eyes: 'closed', mouth: 'grin', tilt: 0, brow: .5, browR: .5, look: [1, 0], tr: .1 }],   // done!
  [POP - .1, { eyes: 'open', mouth: 'smug', look: [1, -.15], tr: .12 }],   // well?
  [14.3, { eyes: 'happy', mouth: 'grin', hop: 20, hR: [96, -176], eR: [1, .7], handR: 'fist', tr: .1 }], [14.55, { hop: 0, tr: .1 }],   // it worked!
  [15.6, { eyes: 'open', mouth: 'o', look: [1, .1], tilt: .5, brow: .6, browR: .6, hL: [-86, -36], eL: [-1, .5], hR: [86, -36], eR: [1, .5], handR: 'open', tr: .2 }],   // aww…
  [17.5, { eyes: 'closed', mouth: 'smile', tilt: .3, head: .08, tr: .25 }],
  [ME, { ...CHEEKS, eyes: 'heart', mouth: 'cat', blush: 1, flush: .45, head: .1, tilt: .3, talk: 1, tr: .15 }],   // "…doesn't work"
  [19.9, { talk: 0, head: -.04, tr: .3 }], [20.1, { talk: 1 }], [20.9, { talk: 0, head: .1, tr: .3 }],   // "on ME."
  [21.7, { head: -.04, tr: .35 }], [22.4, { head: .1, tr: .35 }],
  [POSE, { eyes: 'happy', mouth: 'grin', head: .04, hop: 10, tr: .12 }], [POSE + .25, { hop: 0, tr: .1 }], [POSE + .5, { hop: 8, tr: .1 }], [POSE + .75, { hop: 0, tr: .1 }],
  [23.9, { eyes: 'heart', mouth: 'cat', tr: .15 }],
].sort((a, b) => a[0] - b[0]);   // the dabs are spliced in: keep the keys in time order

// the fans: heart-eyed, swooning; then the hearts pop, a blink, "…moo?", and they leave
const FAN = { eyes: 'heart', look: [-1, 0], mouth: 'cat', blush: 1, lid: 0, brow: .5, browR: .5, tilt: .3, talk: 0, head: -.05 };
const CALF = [[0, { ...FAN, dir: -1, ears: .45, wag: .9 }], [POP, { eyes: 'open', mouth: 'flat', tilt: 0, blush: .5, tr: .06 }], [POP + .25, { eyes: 'closed', tr: .05 }], [POP + .35, { eyes: 'open', tr: .05 }],
  [MOO, { talk: 1, mouth: 'o', look: [-1, -.2], tr: .1 }], [MOO + .5, { talk: 0, mouth: 'flat', eyes: ['open', 'closed'] }],
  [TROT[0], { dir: 1, eyes: 'closed', mouth: 'smile', look: [1, 0], tr: .06 }]];
const MONKEY = [[0, { ...FAN, mouth: 'grin', hL: [-56, -198], hR: [56, -198], eL: [-1, .7], eR: [1, .7] }],
  [POP, { eyes: 'open', mouth: 'flat', tilt: 0, blush: .5, tr: .06 }], [POP + .3, { eyes: 'closed', tr: .05 }], [POP + .4, { eyes: 'open', tr: .05 }],
  [MOO + .3, { hL: [-84, -96], hR: [84, -96], eL: [-1, -.4], eR: [1, -.4], eyes: 'closed', mouth: 'flat', head: .22, brow: .9, browR: .9, tr: .12 }],   // a shrug
  [TROT[0] + .5, { eyes: 'open', look: [-1, 0], head: 0, mouth: 'o', hL: [-50, -60], hR: [50, -60], tr: .12 }]];
const PARROT = [[0, { ...FAN, cheek: 1, beak: 0, wL: 0, wR: 0, flap: 0, fly: 0, lean: 0, hop: 0 }],
  [POP, { eyes: 'open', cheek: 0, mouth: 'flat', blush: .5, tilt: 0, tr: .06 }], [POP + .2, { eyes: 'closed', tr: .05 }], [POP + .3, { eyes: 'open', head: .2, tr: .05 }],
  [FLY[0], { fly: 1, flap: 1, dir: 1, eyes: 'closed', head: 0, tr: .08 }]];

function shadow(c, x, y, w, a = .22) {
  if (a <= .01) return;
  c.save(); c.translate(x, y); c.scale(1, .2); const g = c.createRadialGradient(0, 0, 0, 0, 0, w);
  g.addColorStop(0, `rgba(110,110,140,${a})`); g.addColorStop(1, 'rgba(110,110,140,0)'); c.fillStyle = g; c.fillRect(-w, -w, 2 * w, 2 * w); c.restore();
}
// a handwritten line: Kalam, the speaker's colour on a cream halo, popping in, re-wobbling a little each drawing
function hand(c, txt, x, y, col, age, size = 74) {
  const k = popK(age); if (k <= .01) return 0;
  const d = Math.floor(celHold(T) * 10), j = i => (hash(d * 3.7 + i + txt.length) - .5);
  c.save(); c.translate(x + j(1) * 3, y + j(2) * 3); c.rotate(j(3) * .02); c.scale(k, k);
  c.font = `700 ${size}px Kalam`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineJoin = 'round'; c.strokeStyle = '#FFF8EE'; c.lineWidth = 16; c.strokeText(txt, 0, 0);
  c.fillStyle = col; c.fillText(txt, 0, 0); c.restore();
  c.font = `700 ${size}px Kalam`; return c.measureText(txt).width * k;
}
// a sound word popping out, tilted, then fading
function word(c, txt, x, y, age, life, col, rot = 0, size = 80) {
  if (age < 0 || age > life) return;
  const k = popK(age) * (1 + age * .15), a = 1 - seg(age, life - .25, life);
  c.save(); c.translate(x, y - age * 40); c.rotate(rot); c.scale(k, k); c.globalAlpha *= a;
  c.font = `700 ${size}px Kalam`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.strokeStyle = CEL.ink; c.lineWidth = 14; c.strokeText(txt, 0, 0); c.strokeStyle = '#FFF8EE'; c.lineWidth = 7; c.strokeText(txt, 0, 0);
  c.fillStyle = col; c.fillText(txt, 0, 0); c.restore();
}
// the fight cloud: a boiling ball of dust puffs over his head and her arm, stars and BOOPs flying out of it
function fightCloud(c, td, x, y, r) {
  const u = seg(td, CLOUD[0], CLOUD[0] + .15), v = seg(td, CLOUD[1] - .1, CLOUD[1] + .25);
  if (u <= 0 || v >= 1) return;
  const k = backOut(u, 1.8), d = CEL.d;   // it bursts at the end: the puffs fly apart and shrink (no see-through fade)
  c.save();
  celBegin(td); CEL.n = 3100;
  const n = 13;
  for (let i = 0; i < n; i++) {
    const an = i / n * TAU + hash(d * 1.3 + i) * .3, rr = r * k * (.72 + hash(d * 2.1 + i) * .12) * (1 + v * 1.1), pr = r * k * (.36 + hash(d * .7 + i) * .1) * (1 - v);
    if (pr > 3) celOval(c, x + Math.cos(an) * rr, y + Math.sin(an) * rr * .8, pr, pr * .86, '#FFFFFF', { w: 4.5, boil: .5, shade: ['#E4DEEA', 8, 10] });
  }
  if (v < .35) celOval(c, x, y, r * k * .86 * (1 - v * 2.5), r * k * .72 * (1 - v * 2.5), '#FFFFFF', { w: 0, ink: false, boil: .4 });
  if (v > 0) { c.restore(); return; }
  // little limbs and stars thrown out of it, new each drawing
  for (let i = 0; i < 3; i++) {
    const an = hash(d * 3.3 + i * 7) * TAU, px = x + Math.cos(an) * r * k * 1.02, py = y + Math.sin(an) * r * k * .85;
    celSparkle(c, px, py, 24 + hash(d + i) * 14, { rot: an, col: '#FFD95A' });
  }
  for (let i = 0; i < 4; i++) { const an = hash(d * 5.1 + i * 3) * TAU; celLine(c, [[x + Math.cos(an) * r * k * .9, y + Math.sin(an) * r * k * .75], [x + Math.cos(an) * r * k * 1.25, y + Math.sin(an) * r * k * 1.05]], 5, { taper: .5 }); }
  c.restore();
  // the BOOPs, one or two a drawing, all round it
  const hd = Math.floor(td * 10);
  for (let i = 0; i < 2; i++) {
    const s0 = hd + i * .5, an = hash(s0 * 1.7) * TAU, age = (td * 10 - hd) / 10 + i * .05;
    if (td > CLOUD[1] - .2) break;
    word(c, 'BOOP!', x + Math.cos(an) * r * 1.05, y + Math.sin(an) * r * .8, age, .35, INK.r, (hash(s0) - .5) * .5, 50 + hash(s0 * 3) * 18);
  }
}

SHOTS.push({ a: 0, b: DUR + 1, draw(c, t) {
  c.fillStyle = '#FFF8EE'; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(KX + 60, 1440, 0, KX + 60, 1440, 860); g.addColorStop(0, 'rgba(250,214,226,.55)'); g.addColorStop(1, 'rgba(250,214,226,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const K = celKeys(t, KANHA), R = celKeys(t, RADHA), CF = celKeys(t, CALF), MF = celKeys(t, MONKEY), PF = celKeys(t, PARROT), td = K.td;

  // the dots: three boops, the cloud's flurry (4..15, hidden), the nose last
  let nz = 0; for (const b of BOOPS) nz += seg(td, b, b + .12);
  nz += 12 * seg(td, CLOUD[0] + .2, CLOUD[1] - .3) + seg(td, NOSE, NOSE + .12);
  K.nazar = nz;

  // Radha rushing in: quick steps, a bob, dust
  const ru = seg(td, ...RUN), rx = lerp(RX0, RX, 1 - (1 - ru) * (1 - ru)), running = ru > 0 && ru < 1, ph = ru * 9;
  const Rh = { ...R, hop: (R.hop || 0) + (running ? Math.abs(Math.sin(ph)) * 26 : 0) };
  if (running) { Rh.fL = [-44 + Math.sin(ph) * 22, -Math.max(0, Math.sin(ph)) * 26]; Rh.fR = [44 - Math.sin(ph) * 22, -Math.max(0, -Math.sin(ph)) * 26]; }
  // in the cloud she bounces and flails
  if (between(td, CLOUD[0], CLOUD[1])) { const j = i => hash(CEL.d * 2.3 + i) - .5; Rh.hop = 20 + j(1) * 30; Rh.hR = [96 + j(2) * 40, -170 + j(3) * 50]; Rh.handR = 'point'; Rh.inkR = 1; }

  // the fans: the calf (and its trot away), the monkey riding it, the parrot (and its flight)
  const tu = seg(td, ...TROT), cx = lerp(CX, 1420, sm(tu) * .7 + tu * .3), trot = tu > 0 && tu < 1;
  const CFp = { ...CF, walk: trot ? (td - TROT[0]) * 16 : 0, stride: trot ? .85 : 0 };
  const sway = Math.sin(td * 2.2) * .05;
  if (td < POP) { CFp.head = (CF.head || 0) + sway; }
  const dir = CF.dir ?? -1, bob = trot ? -Math.abs(Math.sin(CFp.walk)) * 10 * .85 * CS : 0;
  const mx = cx - dir * 25 * CS / .72, my = GROUND - 186 * CS + bob;

  // shadows
  if (rx > RX0 + 30) shadow(c, rx, GROUND + 4, 150, .22 * (1 - Math.min(1, Rh.hop / 160)));
  shadow(c, KX, GROUND + 4, 150, .24 * (1 - Math.min(1, (K.hop || 0) / 160)));
  if (cx < 1300) shadow(c, cx, GROUND + 4, 170, .2);

  // the fans (behind the kids)
  let AC = null, AM = null, AP = null;
  if (cx < 1300) {
    AC = celCalf(c, cx, GROUND, CS, CFp);
    AM = celMonkey(c, mx, my, MS, { ...MF, lean: (MF.lean || 0) + (td < POP ? -sway : trot ? -.12 : 0), land: 9 });
  }
  const perch = AM ? [AM.top[0], AM.top[1] + 6] : [CX - 25, GROUND - 186 * CS - 110 * MS];
  const fu = seg(td, ...FLY), pp = [lerp(perch[0], 1240, sm(fu)), lerp(perch[1], 860, sm(fu)) - Math.sin(fu * Math.PI) * 60];
  if (fu < 1) AP = celParrot(c, pp[0], pp[1], PS, { ...PF, lean: (PF.lean || 0) + (td < POP ? sway * 1.5 : 0) });

  // the kids: Radha behind him (their heads overlap; her hand comes in front when it reaches his face)
  let AR = null; if (rx > RX0 + 30) AR = celRadha(c, rx, GROUND, S, Rh);
  const AK = celKanha(c, KX, GROUND, S, K);
  const reaching = BOOPS.some(b => between(td, b - .28, b + .32)) && AR && AR.tipR;
  if (reaching) {
    const d = v2.norm(v2.sub(AR.tipR, AR.handR)), a = v2.sub(AR.handR, v2.mul(d, 22)), b = AR.tipR, r = 30 * S;
    c.save(); c.beginPath();
    for (let i = 0; i <= 6; i++) { const p = v2.lerp(a, b, i / 6); c.moveTo(p[0] + r, p[1]); c.arc(p[0], p[1], r, 0, TAU); }
    c.clip(); celRadha(c, rx, GROUND, S, Rh); c.restore();
  }

  // the cloud
  fightCloud(c, td, KX - 77, GROUND - 363, 209);

  // hearts rising off the fans (from before frame 0), popping at POP; hers and his at the end
  if (td < POP) {
    const heads = [AC && AC.head, AM && AM.head, AP && AP.head].filter(Boolean);
    heads.forEach((hp, j) => { for (let i = 0; i < 3; i++) {
      const per = 1.8, u = ((td + 3 + i * per / 3 + j * .37) % per) / per, sd = (i + j) % 2 ? 1 : -1;
      celHeart(c, hp[0] + sd * (40 + u * 30) + Math.sin(u * 7 + i) * 8, hp[1] - 60 - u * 150, (14 + (i % 2) * 6) * Math.min(1, u * 5), { rot: sd * .2, a: 1 - seg(u, .7, 1) });
    } });
  } else if (td < POP + .4) {
    for (const hp of [AC && AC.head, AM && AM.head, AP && AP.head]) if (hp) celSparkle(c, hp[0], hp[1] - 40, 40 * popK(td - POP) * (1 - seg(td, POP + .2, POP + .4)), { col: '#FF8FB6' });
  }
  if (AR && td > ME) for (let i = 0; i < 7; i++) { const u = td - (ME + .1 + i * .45); if (u < 0 || u > 1.6) continue; const sd = i % 2 ? 1 : -1; celHeart(c, AR.head[0] + sd * (130 + u * 20) + Math.sin(u * 4 + i) * 10, AR.head[1] - 120 - u * 110, (18 + (i % 3) * 5) * popK(u), { rot: sd * .2, a: 1 - seg(u, 1.1, 1.6) }); }
  for (let i = 0; i < 6; i++) { const u = td - (BEAM + i * .22); if (u < 0 || u > 1.4) continue; const an = -Math.PI / 2 + (i - 2.5) * .5; celHeart(c, AK.head[0] + Math.cos(an) * (200 + u * 60), AK.head[1] + Math.sin(an) * (170 + u * 60), (20 + (i % 3) * 6) * popK(u), { rot: Math.cos(an) * .3, a: 1 - seg(u, 1.0, 1.4) }); }
  // sparkles off the hair flick (frame 0 and the callback)
  for (const [t0, k] of [[-.4, 1], [.9, 1], [POSE + .1, 1]]) { const u = td - t0; if (u >= 0 && u < .7) celSparkle(c, AK.head[0] + 175, AK.head[1] - 150 + u * 10, 30 * k * Math.sin(u / .7 * Math.PI), { rot: .3 }); }
  // Radha's run: dust; marks
  if (running) for (let i = 0; i < 3; i++) celPuff(c, rx - 70 - i * 50, GROUND - 6, 36 - i * 8, (1 - i * .3) * .9);
  const mark = (t0, t1, x, y, kind = '!') => { if (td >= t0 && td < t1) celMark(c, x, y, popK(td - t0) * .8, kind); };
  if (AR) mark(RUN[1] - .1, 4.6, AR.top[0] - 120, AR.top[1] + 60, '!');
  mark(5.0, 5.8, AK.top[0] + 130, AK.top[1] + 90, '?');
  mark(POP + .5, 14.3, AK.top[0] + 130, AK.top[1] + 90, '?');
  mark(19.75, 20.8, AK.top[0] + 130, AK.top[1] + 90, '!?');

  // sound words
  for (const b of BOOPS) word(c, 'BOOP!', AK.head[0] - 120, AK.head[1] - 270, td - b, .7, INK.r, -.15, 64);
  for (const [w] of DAB_T) word(c, '*wipe*', AR ? AR.head[0] - 60 : 200, AR ? AR.head[1] - 210 : 900, td - w, .5, '#5A4A6A', -.08, 44);
  word(c, 'boop.', AK.head[0] + 10, AK.head[1] - 210, td - NOSE, .8, INK.r, .1, 52);
  word(c, 'pop! pop! pop!', 760, 880, td - POP, .9, '#E8608E', .06, 50);
  word(c, '…moo?', 830, 1000, td - MOO, 1.0, '#8A5A32', .08, 58);
  word(c, 'whoosh!', 120, 1430, td - RUN[0], .7, INK.r, -.08, 54);

  // the lines
  for (const [a, b, who, Ls, dl, x, sizes] of LINES) {
    if (t < a || t >= b) continue;
    Ls.forEach((s, i) => {
      const size = sizes[i], y = 452 + (i ? sizes[0] * .55 + size * .6 : 0) + (Ls.length === 1 ? 40 : 0), age = t - a - dl[i] + (a < 0 ? 9 : 0);
      hand(c, s, x, y, INK[who], age, size);
    });
  }
  text(c, '@therishikatha', 540, 1580, '600 30px Poppins', 'rgba(100,100,130,.5)');
} });
LOOK.bloom = 0; LOOK.vignette = 0; LOOK.grain = .02;
