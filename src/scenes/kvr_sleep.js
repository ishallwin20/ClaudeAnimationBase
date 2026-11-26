// kvr_sleep.js: "Kanha vs Radha" #11, Fake sleep (Cel style; STORYBOARD.md). Kanha lies on a little white Shesha like
// Vishnu (Bhagavata 3.8.10, 3.8.23), a snot bubble swelling, and talks in his sleep: "Shhh… Vishnu is SLEEPING." Radha
// skips in: "KANHA! The calves are waiting!" A snore. She shakes the bed (his head flops), bangs a thali (CLANG!), blows a
// conch (PAAAWN: Shesha's hoods jump awake; Kanha snores on), tickles his feet with his own feather (a wobbly grin, still
// "asleep"). Then, quietly: "…makhan." The bubble POPS and he springs up: "WHERE?!" "Yoga NIDRA, huh?" He tips slowly back
// down: "…zzz." "…makhan." "WHERE?!" His eyes are never quite shut (3.8.10): he peeks at her through one eye now and then.
// The kids and Shesha are held on threes (celKeys); the Zzz, words and the shake run at the full frame rate.
const GROUND = 1478, G = 1.06, KS = .9 * G, RS = 1 * G, SS = .9 * G;
const INK = { k: '#2F5FC4', r: '#D23A78' };
const BX = 450, BY = GROUND, FANX = BX - 150 * SS;
// where Kanha's hip sits lying (rot -90°: head to screen left, feet to the right) and standing on the bed
const LIE = { rot: -Math.PI / 2, px: FANX + 288 * KS, py: BY - 218 * SS };
const UP = { rot: 0, px: BX + 30, py: BY - 196 * SS - 112 * KS };
const RX = 862, RX0 = 1330;
// beats
const ENTER = [3.0, 3.65], SHAKE = [7.0, 8.6], CLANG = [8.9, 9.35, 9.8], CONCH = [10.45, 10.85, 11.95], TICKLE = [13.0, 13.4, 15.0];
const WHISPER = 15.6, SNIFF = 16.5, POP = 17.1, YOGA = 19.4, RELAPSE = 23.4, WHISPER2 = 24.3, POP2 = 25.2;
// [from, to, who (or one per line), lines, delays (s after `from`), x, sizes]
const LINES = [
  [-1, 3.3, 'k', ['Shhh…', 'Vishnu is SLEEPING.'], [0, .9], 520, [96, 96]],
  [3.7, 6.9, 'r', ['KANHA!', 'The calves are waiting!'], [0, .8], 520, [120, 80]],
  [WHISPER, POP - .05, 'r', ['…makhan.'], [0], 520, [64]],
  [POP, 19.3, 'k', ['WHERE?!'], [0], 520, [130]],
  [YOGA, 22.8, 'r', ['Yoga NIDRA,', 'huh?'], [0, .9], 520, [104, 120]],
  [WHISPER2, POP2 - .05, 'r', ['…makhan.'], [0], 520, [64]],
  [POP2, 99, 'k', ['WHERE?!'], [0], 520, [130]],
];
const sm = x => (x = clamp(x), x * x * (3 - 2 * x));
const between = (t, a, b) => t >= a && t < b;

// Kanha: asleep (talking in his sleep), snoring through it all with a peek now and then, a giggle fought down, the sniff,
// POP, WHERE?!, caught, the relapse, POP again
const HD = 1.32;   // lying, his head turns back upright on the pillow so his face reads
const K0 = { ...LIE, hairK: 1, armsFirst: 1, hip: [0, -112], lean: 0, head: HD, fL: [-30, 0], fR: [36, -10], kL: [-1, -.3], kR: [1, -.7], hL: [-80, -10], hR: [10, -96], eL: [-1, .5], eR: [1, -.3],
  handL: 'open', handR: 'open', eyes: 'closed', look: [0, 0], lid: 0, brow: .2, browR: .2, tilt: .4, mouth: 'o', blush: .6, zz: 1, talk: 0, hop: 0, sweat: 0, flute: 'tuck' };
const peek = (t0, d = .45) => [[t0, { eyes: ['closed', 'open'], lid: .62, look: [1, .2], tr: .06 }], [t0 + d, { eyes: 'closed', lid: 0, look: [0, 0], tr: .06 }]];
const FLOP = []; for (let i = 0; i < 9; i++) FLOP.push([SHAKE[0] + .1 + i * .17, { head: HD + (i % 2 ? -.3 : .25), tr: .08 }]);
const AWAKE = { ...UP, hairK: .85, armsFirst: 0, hip: [0, -112], head: 0, fL: [-44, 0], fR: [44, 0], kL: [-1, -.3], kR: [1, -.3], hL: [-150, -176], hR: [150, -176], eL: [-1, .7], eR: [1, .7],
  eyes: 'sparkle', look: [0, -.2], lid: 0, mouth: 'open', brow: 1, browR: 1, tilt: .3, blush: .9, zz: 0, talk: 1, sweat: 0 };
const LOOKS = t0 => [[t0 + .55, { look: [-1, 0], head: -.08, tr: .1 }], [t0 + .95, { look: [1, 0], head: .08, tr: .1 }], [t0 + 1.35, { look: [-1, -.3], head: -.06, tr: .1 }], [t0 + 1.75, { look: [1, -.3], head: .06, tr: .1 }]];
const KANHA = [
  [0, { ...K0, talk: 1 }],   // "Shhh…" (in his sleep)
  [.6, { talk: 0 }], [.95, { talk: 1 }], [2.6, { talk: 0 }],   // "…Vishnu is SLEEPING."
  [4.4, { head: HD + .08, tr: .4 }], [5.6, { head: HD - .04, tr: .5 }],
  ...peek(6.25, .35),   // who's that?
  ...FLOP, [SHAKE[1] + .05, { head: HD, tr: .15 }],
  ...peek(8.0, .3),
  [CLANG[0], { tilt: -.4, mouth: 'flat', tr: .05 }], [CLANG[0] + .2, { tilt: .4, mouth: 'o', tr: .1 }],
  [CLANG[1], { tilt: -.4, mouth: 'flat', tr: .05 }], [CLANG[1] + .2, { tilt: .4, mouth: 'o', tr: .1 }],
  [CLANG[2], { tilt: -.4, mouth: 'flat', tr: .05 }], [CLANG[2] + .2, { tilt: .4, mouth: 'o', tr: .1 }],
  ...peek(12.15, .4),   // through the conch, then a peek
  [TICKLE[1] + .15, { mouth: 'wobble', blush: 1, tilt: -.1, sweat: .4, tr: .1 }],   // fighting a giggle, still "asleep"
  [14.0, { mouth: 'grin', sweat: .9, tr: .1 }], [14.3, { mouth: 'wobble', tr: .1 }], [14.6, { mouth: 'grin', tr: .1 }],
  [TICKLE[2] + .1, { mouth: 'o', blush: .6, tilt: .4, sweat: 0, tr: .2 }],
  [SNIFF, { mouth: 'cat', head: HD + .14, tilt: .7, brow: .7, browR: .7, tr: .1 }],   // sniff… sniff…
  [SNIFF + .3, { head: HD, tr: .1 }], [SNIFF + .5, { head: HD + .14, tr: .1 }],
  [POP, { ...AWAKE, tr: .16, over: 2.2 }],   // WHERE?!
  ...LOOKS(POP),
  [YOGA + .1, { eyes: 'open', look: [1, .1], head: 0, mouth: 'flat', talk: 0, brow: .6, browR: .6, tilt: 0, tr: .1 }],   // …caught
  [20.4, { sweat: 1, lid: .2, hL: [-120, -120], hR: [120, -120], eL: [-1, .4], eR: [1, .4], tr: .4 }],
  [21.2, { eyes: 'puppy', mouth: 'cat', blush: 1, head: .12, tilt: .6, lid: 0, tr: .2 }],   // :3
  [RELAPSE, { ...K0, sweat: .6, tr: .6, over: 1.1 }],   // tips slowly back down: …zzz
  [RELAPSE + 1.1, { sweat: 0, tr: .3 }],
  ...peek(23.95, .3),
  [POP2, { ...AWAKE, tr: .16, over: 2.2 }],
  ...LOOKS(POP2),
];

// Radha: skips in, hands on hips, the shake, the thali, the conch, the feather, the idea, the whisper, deadpan, the whisper again
const R0 = { rx: RX0, hip: [0, -112], lean: 0, head: 0, hL: [-84, -36], hR: [84, -36], eL: [-1, .5], eR: [1, .5], handL: 'open', handR: 'open',
  eyes: 'open', look: [-1, .3], lid: 0, brow: .3, browR: .3, tilt: .2, mouth: 'smile', blush: .5, sweat: 0, talk: 0, hop: 0, feather: 1, prop: 0 };
const HIPS = { hL: [-66, -46], hR: [66, -46], eL: [-1, -.2], eR: [1, -.2] };
const SHOVE = []; for (let i = 0; i < 8; i++) SHOVE.push([SHAKE[0] + .15 + i * .18, { hL: i % 2 ? [-150, -30] : [-128, -40], lean: i % 2 ? -.2 : -.12, tr: .08 }]);
const RADHA = [
  [0, R0],
  [ENTER[1], { rx: RX, tr: ENTER[1] - ENTER[0], over: 1 }],
  [3.75, { ...HIPS, talk: 1, eyes: 'open', lid: .15, tilt: -.8, brow: -.3, browR: -.3, mouth: 'open', lean: .04, tr: .12 }],   // "KANHA!"
  [4.3, { talk: 0 }], [4.5, { talk: 1, mouth: 'pout' }], [6.0, { talk: 0 }],   // "The calves are waiting!"
  [6.3, { lid: .5, tilt: -1, mouth: 'pout', tr: .15 }],   // (a snore)
  [SHAKE[0], { hL: [-128, -40], eL: [-1, .3], hR: [66, -46], lean: -.12, eyes: 'squeeze', mouth: 'grin', lid: 0, tr: .12 }], ...SHOVE,   // shake the bed
  [SHAKE[1], { ...HIPS, lean: 0, eyes: 'open', lid: .55, mouth: 'flat', tilt: -.6, tr: .12 }],
  [CLANG[0] - .25, { prop: 1, hL: [-40, -96], eL: [-1, .5], hR: [96, -150], eR: [1, .7], handR: 'fist', eyes: 'closed', mouth: 'grin', tilt: -.3, tr: .12 }],   // the thali and the ladle
  ...CLANG.flatMap(t => [[t, { hR: [34, -100], eR: [1, .3], eyes: 'squeeze', tr: .06 }], [t + .2, { hR: [96, -150], eR: [1, .7], eyes: 'closed', tr: .1 }]]),
  [10.15, { prop: 0, ...HIPS, handR: 'open', eyes: 'open', lid: .6, look: [-1, .3], mouth: 'flat', tr: .12 }],   // …nothing.
  [CONCH[0], { prop: 2, hL: [-92, -138], eL: [-1, .5], hR: [-24, -112], eR: [1, .2], eyes: 'closed', mouth: 'o', head: -.06, tr: .12 }],   // the conch
  [CONCH[1], { eyes: 'squeeze', squash: -.15, lean: -.05, tr: .06 }],   // PAAAWN
  [CONCH[2], { squash: 0, lean: 0, eyes: 'open', lid: .2, tr: .1 }],
  [12.3, { prop: 0, ...HIPS, eyes: 'wide', look: [-1, .3], mouth: 'o', brow: .8, browR: .8, tilt: .5, lid: 0, head: 0, tr: .12 }],   // STILL asleep?!
  [TICKLE[0], { feather: 0, prop: 3, hL: [-120, -116], eL: [-1, .4], hR: [66, -46], eyes: 'closed', mouth: 'cat', brow: .5, browR: .5, tilt: 0, blush: .8, tr: .15 }],   // his feather out of her hair
  ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [TICKLE[1] + i * .2, { hL: i % 2 ? [-132, -128] : [-118, -108], tr: .08 }]),
  [TICKLE[2] + .1, { prop: 0, feather: 1, ...HIPS, eyes: 'open', lid: .5, mouth: 'pout', tilt: -.8, brow: -.2, browR: -.2, blush: .5, tr: .15 }],
  [WHISPER - .4, { eyes: 'sparkle', mouth: 'cat', lid: 0, look: [-.4, -.6], tilt: .2, brow: .6, browR: .6, head: .06, tr: .12 }],   // an idea
  [WHISPER, { hL: [-56, -168], eL: [-1, .1], eyes: 'closed', look: [-1, .3], mouth: 'smug', talk: 1, head: -.08, lean: -.04, tr: .12 }],   // "…makhan." (a whisper)
  [WHISPER + .9, { talk: 0 }],
  [POP + .05, { ...HIPS, eyes: 'open', lid: .5, look: [-1, -.4], mouth: 'flat', brow: .2, browR: .7, tilt: 0, lean: 0, head: 0, tr: .1 }],   // there he is
  [YOGA, { talk: 1, lid: .55, mouth: 'smug', head: -.06, tr: .12 }], [20.0, { talk: 0 }], [20.3, { talk: 1 }], [21.0, { talk: 0, mouth: 'smug' }],   // "Yoga NIDRA, huh?"
  [RELAPSE + .4, { lid: .7, look: [-1, .3], mouth: 'flat', head: .06, tr: .4 }],   // …really?
  [WHISPER2, { hL: [-56, -168], eL: [-1, .1], eyes: 'closed', mouth: 'smug', talk: 1, head: -.08, tr: .12 }],
  [WHISPER2 + .7, { talk: 0 }],
  [POP2 + .05, { ...HIPS, eyes: 'happy', mouth: 'grin', head: .08, blush: .9, tr: .1 }],   // got you, twice
  [POP2 + .6, { head: -.04, hop: 10, tr: .1 }], [POP2 + .85, { head: .08, hop: 0, tr: .1 }], [POP2 + 1.1, { head: -.04, hop: 10, tr: .1 }], [POP2 + 1.35, { head: .06, hop: 0, tr: .1 }],
];

// Shesha: asleep under him; the conch jolts every hood awake; a look at Kanha, a deadpan look at us; watching
const S0 = { eyes: 'closed', look: [0, 0], lid: 0, brow: .2, browR: .2, tilt: .3, mouth: 'smile', blush: .5, side: 'sleep', lean: 0, hop: 0, squash: 0, sweat: 0, tail: 0 };
const SHESHA = [
  [0, S0],
  [CONCH[1] + .03, { eyes: 'wide', mouth: 'o', side: 'open', hop: 70, squash: -.5, brow: .9, browR: .9, sweat: 1, tail: 1, tr: .06 }],   // PAAAWN!!
  [CONCH[2], { hop: 0, squash: 0, eyes: 'open', mouth: 'flat', look: [.7, 1], lid: .35, brow: .3, browR: .3, tilt: 0, tail: 0, tr: .15 }],   // …he's still asleep?
  [12.4, { look: [0, 0], lid: .6, side: 'flat', sweat: .5, tr: .15 }],   // (to us)
  [TICKLE[1], { look: [.9, .7], lid: .4, sweat: 0, tr: .2 }],
  [POP + .03, { eyes: 'wide', mouth: 'o', side: 'open', hop: 30, brow: .9, browR: .9, lid: 0, tr: .06 }],
  [POP + .5, { hop: 0, eyes: 'open', lid: .55, look: [.8, .4], mouth: 'flat', side: 'flat', brow: .2, browR: .2, tr: .15 }],
  [YOGA + 1.0, { squash: .25, tr: .1 }], [YOGA + 1.25, { squash: 0, tr: .1 }], [YOGA + 1.5, { squash: .25, tr: .1 }], [YOGA + 1.75, { squash: 0, tr: .1 }],   // nods
  [RELAPSE + .3, { look: [0, 0], lid: .7, sweat: .7, tr: .2 }],
  [POP2 + .03, { eyes: 'happy', mouth: 'grin', side: 'happy', hop: 20, lid: 0, sweat: 0, tail: 1, tr: .08 }],   // even Shesha laughs
  [POP2 + .4, { hop: 0, tr: .1 }],
];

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
// a sound word (CLANG!, PAAAWN!) popping out, tilted, then fading
function word(c, txt, x, y, age, life, col, rot = 0, size = 80) {
  if (age < 0 || age > life) return;
  const k = popK(age) * (1 + age * .15), a = 1 - seg(age, life - .25, life);
  c.save(); c.translate(x, y - age * 40); c.rotate(rot); c.scale(k, k); c.globalAlpha *= a;
  c.font = `700 ${size}px Kalam`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.strokeStyle = CEL.ink; c.lineWidth = 14; c.strokeText(txt, 0, 0); c.strokeStyle = '#FFF8EE'; c.lineWidth = 7; c.strokeText(txt, 0, 0);
  c.fillStyle = col; c.fillText(txt, 0, 0); c.restore();
}
// Zzz: blue z's rising from the sleeper, growing and drifting
function zzz(c, x, y, td, a) {
  if (a <= .02) return;
  for (let i = 0; i < 3; i++) {
    const u = ((td * .8 + i / 3) % 1), s = 34 + u * 40;
    c.save(); c.globalAlpha = a * Math.min(1, u * 5) * (1 - seg(u, .7, 1)); c.translate(x + u * 120 + Math.sin(u * 6 + i) * 14, y - u * 230); c.rotate(-.2 + Math.sin(u * 4) * .1);
    c.font = `700 ${s}px Kalam`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.strokeStyle = '#FFF8EE'; c.lineWidth = 9; c.strokeText('z', 0, 0); c.fillStyle = INK.k; c.fillText('z', 0, 0); c.restore();
  }
}
// sound rings off the conch's bell
function rings(c, x, y, age, dir = -1) {
  if (age < 0 || age > 1.1) return;
  for (let i = 0; i < 3; i++) { const u = (age * 1.6 + i / 3) % 1, r = 40 + u * 220; c.save(); c.globalAlpha = .7 * (1 - u) * (1 - seg(age, .9, 1.1)); c.strokeStyle = '#7CC4F0'; c.lineWidth = 7 * (1 - u) + 2; c.beginPath(); c.arc(x, y, r, Math.PI + (dir < 0 ? -.7 : 2.4), Math.PI + (dir < 0 ? .7 : 3.9)); c.stroke(); c.restore(); }
}

SHOTS.push({ a: 0, b: DUR + 1, draw(c, t) {
  c.fillStyle = '#FFF8EE'; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(BX + 60, 1500, 0, BX + 60, 1500, 820); g.addColorStop(0, 'rgba(204,214,246,.7)'); g.addColorStop(1, 'rgba(204,214,246,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const K = celKeys(t, KANHA), R = celKeys(t, RADHA), S = celKeys(t, SHESHA), td = K.td;

  // the shake: the bed and the sleeper jiggle, a new offset each drawing
  const shaking = between(td, SHAKE[0] + .1, SHAKE[1]), jx = shaking ? (hash(CEL.d * 1.7) - .5) * 22 : 0, jy = shaking ? (hash(CEL.d * 2.3 + 1) - .5) * 10 : 0;
  // the tickle: his toes wriggle
  const tick = between(td, TICKLE[1], TICKLE[2]);
  if (tick) { const w = (hash(Math.floor(td * 10) * 1.3) - .5) * 14; K.fL = [K.fL[0] + w, K.fL[1] - Math.abs(w)]; K.fR = [K.fR[0] - w, K.fR[1] - Math.abs(w) * .6]; }

  // the snot bubble: it swells and shrinks with the snore; it wobbles on a clang, swells huge on the sniff, POPs
  const asleep = K.zz > .5;
  let bub = 0;
  if (asleep) {
    bub = K.zz * (.25 + .6 * (.5 + .5 * Math.sin(td * TAU / 2.2 + 1.2)));
    for (const tc of CLANG) { const u = td - tc; if (u > 0 && u < .4) bub *= 1 + .25 * Math.sin(u * 40) * (1 - u / .4); }
    if (between(td, CONCH[1], CONCH[2])) bub = Math.min(1.25, bub + .5 * seg(td, CONCH[1], CONCH[1] + .3));
    if (between(td, SNIFF, POP)) bub = lerp(bub, 1.3, seg(td, SNIFF, POP - .1));
  }
  const pops = [POP, POP2].map(p => td - p).filter(u => u >= 0 && u < .35);
  K.bubble = bub; K.bubblePop = pops.length ? Math.max(.01, pops[0] / .35) : 0;

  shadow(c, BX + 20, BY + 4, 380, .28);
  // Shesha's back (coils, neck, hoods), then Kanha on him, then the top coil's front
  const AS = celShesha(c, BX + jx, BY + jy, SS, S, { part: 'back', hk: 1.25, hy: -600 });
  c.save(); c.translate(K.px + jx, K.py + jy); c.rotate(K.rot);
  const AK = celKanha(c, 0, 112 * KS, KS, K);
  c.restore();
  celShesha(c, BX + jx, BY + jy, SS, S, { part: 'front' });

  // Radha (skipping in), and what's in her hands
  const moving = R.rx > RX + 2, rhop = moving ? Math.abs(Math.sin((RX0 - R.rx) / 40)) * 26 : 0;
  shadow(c, R.rx, GROUND + 4, 210, .22);
  const AR = celRadha(c, R.rx, GROUND, RS, { ...R, hop: (R.hop || 0) + rhop });
  celBegin(td); CEL.n = 900;
  if (R.prop === 1) {   // the thali at her chest, the ladle in her raised fist
    celPlate(c, AR.handL[0] + 34, AR.handL[1] - 8, 66 * RS, { rot: -.2, sq: .92 });
    const d = v2.sub([AR.handL[0] + 34, AR.handL[1] - 8], AR.handR), rot = Math.atan2(d[1], d[0]);
    celLadle(c, AR.handR[0], AR.handR[1], 150 * RS, rot);
  } else if (R.prop === 2) {   // the conch at her lips, pointing at him
    celConch(c, AR.mouth[0] - 8, AR.mouth[1] + 6, 1.25 * RS, Math.PI + .62);
  } else if (R.prop === 3) {   // his feather, its eye at his toes
    const toe = AK.feet ? AK.feet[1] : [LIE.px + 100, LIE.py], d = v2.sub(toe, AR.handL), rot = Math.atan2(d[1], d[0]) + Math.PI / 2;
    c.save(); c.translate(...AR.handL); c.rotate(rot); c.scale(.62 * RS, .62 * RS); celPeacockFeather(c, CEL_KANHA); c.restore();
  }

  // Zzz while he sleeps; the conch's sound rings; marks
  if (asleep && AK.head) zzz(c, AK.head[0] + 40, AK.head[1] - 200, td, between(td, POP - .5, POP) ? 0 : 1);
  if (R.prop === 2) rings(c, AR.mouth[0] - 170 * RS, AR.mouth[1] + 20, td - CONCH[1]);
  const mark = (t0, t1, x, y, kind = '!') => { if (td >= t0 && td < t1) celMark(c, x, y, popK(td - t0) * .85, kind); };
  if (AS.top) mark(CONCH[1] + .05, CONCH[2], AS.top[0] + 150, AS.top[1] + 20, '!');
  mark(12.3, 12.95, AR.top[0] - 150, AR.top[1] + 70, '!?');
  mark(POP + .05, POP + .7, AR.top[0] - 160, AR.top[1] + 70, '!');
  // sparkles for her idea; little shake lines while she shoves
  if (between(td, WHISPER - .4, WHISPER + .3)) celSparkle(c, AR.head[0] + 150, AR.head[1] - 150, 28 * popK(td - WHISPER + .4), { rot: .3 });
  if (shaking) for (let i = 0; i < 3; i++) { const yy = BY - 120 - i * 70; celLine(c, [[BX + 330 * SS + 20, yy - 20], [BX + 330 * SS + 34, yy], [BX + 330 * SS + 20, yy + 20]], 5, { boil: .4 }); celLine(c, [[BX - 330 * SS - 20, yy - 20], [BX - 330 * SS - 34, yy], [BX - 330 * SS - 20, yy + 20]], 5, { boil: .4 }); }
  // sound words
  word(c, 'SNORE…', 640, 860, td - 6.0, 1.0, INK.k, -.08, 64);
  word(c, 'jiggle jiggle', 560, 880, td - SHAKE[0] - .2, 1.3, '#8A7AC8', .06, 58);
  CLANG.forEach((tc, i) => word(c, 'CLANG!', 690 + (i % 2 ? 60 : -40), 900 - i * 40, td - tc, .5, '#E8A21A', i % 2 ? .14 : -.12, 78));
  word(c, 'PAAAWN!!', 470, 700, td - CONCH[1], 1.1, '#F2804E', -.1, 112);
  word(c, 'hee… hee…', 700, 770, td - 13.9, 1.1, INK.k, -.06, 56);
  word(c, 'sniff… sniff…', 700, 770, td - SNIFF, .55, INK.k, -.06, 52);
  word(c, 'POP!', 230, 800, td - POP, .55, '#7CC4F0', -.15, 84);
  word(c, 'POP!', 230, 800, td - POP2, .55, '#7CC4F0', -.15, 84);
  word(c, '…zzz.', 560, 820, td - (RELAPSE + .3), 1.2, INK.k, -.06, 64);

  // the lines
  for (const [a, b, who, Ls, dl, x, sizes] of LINES) {
    if (t < a || t >= b) continue;
    Ls.forEach((s, i) => {
      const size = sizes[i], y = 452 + (i ? sizes[0] * .55 + size * .6 : 0) + (Ls.length === 1 ? 40 : 0), age = t - a - dl[i] + (a < 0 ? 9 : 0);
      hand(c, s, x, y, INK[Array.isArray(who) ? who[i] : who], age, size);
    });
  }
  text(c, '@therishikatha', 540, 1580, '600 30px Poppins', 'rgba(100,100,130,.5)');
} });
LOOK.bloom = 0; LOOK.vignette = 0; LOOK.grain = .02;
