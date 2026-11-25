// kvr_parrot.js: "Kanha vs Radha" #9, Say Krishna (Cel style; STORYBOARD.md). Kanha holds his flute out like a perch and
// teaches a parrot his name: "Say… KRISHNA." It chirps "Radhe Radhe!" (the Braj greeting). "No! KRISH-NA!!" "RADHE
// RADHE!!" right in his face, feathers everywhere. Radha skips in; the parrot sees her, lays a wing on its cheek and
// swoons, heart-eyed: "Radhe… Radhe… Radheee…", the way it heard someone say it. Kanha goes tomato red and waves his arms.
// "So YOU taught him!" The parrot nods. She holds out her hand, it hops over: "Say… Krishna." "KRISHNA! KRISHNA!"
// "HEY!!" and he sulks with puffed cheeks while she and the parrot giggle. The last frame loops back to frame 0.
// The kids and the parrot are held on threes (celKeys); feathers, hearts, sparkles and marks boil with them.
const GROUND = 1478, KS = 1, KX = 270, RS = 1, RX = 885, PS = .95;
const INK = { k: '#2F5FC4', r: '#D23A78', p: '#3A8A2C' };
// beats
const SQUAWK1 = 3.5, YELL = 5.6, SQUAWK2 = 8.7, ENTER = [10.0, 10.85], SWOON = 11.1, SHOCK = 11.6, WAVE = 12.2, TAUGHT = 14.8;
const NOD = 15.6, HOP = [18.25, 18.85], SAY = 19.3, KRISHNA = 21.3, HEY = 23.3, SULK = 24.1;
// [from, to, who, lines, delays (s after `from` that each line appears), x, sizes]
const LINES = [
  [-1, 3.4, 'k', ['Say…', 'KRISHNA.'], [0, .9], 520, [84, 124]],
  [3.5, 5.5, 'p', ['Radhe Radhe!'], [0], 600, [96]],
  [5.6, 8.6, 'k', ['No!', 'KRISH-NA!!'], [0, .7], 520, [84, 124]],
  [8.7, 10.6, 'p', ['RADHE RADHE!!'], [0], 560, [108]],
  [11.1, 14.6, 'p', ['Radhe… Radhe…', 'Radheee…'], [0, 1.5], 600, [80, 96]],
  [14.8, 18.0, 'r', ['So YOU', 'taught him!'], [0, .8], 620, [100, 84]],
  [18.9, 21.2, 'r', ['Say…', 'Krishna.'], [.4, 1.2], 520, [84, 100]],
  [21.3, 23.2, 'p', ['KRISHNA!', 'KRISHNA!'], [0, .6], 500, [100, 100]],
  [23.3, 99, 'k', ['HEY!!'], [0], 470, [160]],
];
const sm = x => (x = clamp(x), x * x * (3 - 2 * x));

// Kanha: teaching, hopeful, shocked, yelling, flapped in the face, deadpan, tomato red and waving, "who, ME?", smug, HEY!!
const K0 = { hip: [0, -112], lean: .05, head: .1, hL: [-84, -30], eL: [-1, -.4], handL: 'fist', hR: [150, -128], eR: [1, .6], handR: 'fist', fL: [-44, 0], fR: [44, 0], flute: 'none',
  eyes: 'open', look: [1, 0], lid: .3, brow: -.2, browR: -.2, tilt: -.4, mouth: 'o', blush: .5, sweat: 0, talk: 0, hop: 0, squash: 0 };
const WAVES = []; for (let i = 0; i < 8; i++) WAVES.push([WAVE + i * .28, { hL: i % 2 ? [-132, -186] : [-62, -204], head: i % 2 ? .07 : -.05, tr: .08 }]);
const KANHA = [
  [0, K0],
  [.15, { talk: 1 }],
  [.7, { talk: 0, mouth: 'o' }],
  [.9, { lean: .1, head: .17, lid: .15, brow: -.4, browR: -.4, talk: 1, tr: .15 }],   // "KRISHNA."
  [1.9, { talk: 0, mouth: 'flat', lid: .3 }],
  [2.6, { look: [1, -.1], mouth: 'smile', lid: .05, brow: .3, browR: .3, tilt: .2, lean: .06, head: .1, tr: .25 }],   // hopeful
  [SQUAWK1 + .1, { eyes: 'wide', mouth: 'o', lid: 0, brow: .8, browR: .8, tilt: .5, hop: 12, tr: .06 }],   // "Radhe Radhe!"?!
  [3.85, { hop: 0, tr: .08 }],
  [4.6, { eyes: 'open', lid: .6, mouth: 'flat', brow: -.1, browR: .5, tilt: 0, sweat: .8, head: .04, lean: .02, tr: .25 }],
  [YELL, { lid: 0, tilt: -1, brow: -.4, browR: -.4, mouth: 'wail', talk: 1, hop: 20, hL: [-110, -60], handL: 'fist', eL: [-1, -.3], sweat: 0, blush: .9, tr: .08 }],   // "No!"
  [5.85, { hop: 0, tr: .08 }],
  [6.3, { lean: .15, head: .18, eyes: 'squeeze', hL: [-130, -150], eL: [-1, .5], tr: .1 }],   // "KRISH-NA!!"
  [6.9, { head: .1, tr: .1 }],
  [7.25, { head: .2, tr: .1 }],
  [7.9, { talk: 0, mouth: 'pout', eyes: 'open', lid: .2, lean: .08, head: .1, tr: .15 }],
  [SQUAWK2, { eyes: 'squeeze', mouth: 'wobble', head: -.12, lean: -.12, hL: [-96, -150], handL: 'open', eL: [-1, .5], brow: .4, browR: .4, tilt: .6, tr: .08 }],   // flapped in the face
  [9.7, { eyes: 'open', lid: .62, look: [1, 0], mouth: 'flat', head: -.04, lean: -.02, tilt: 0, brow: 0, browR: 0, sweat: 1, hL: [-70, -40], eL: [-1, -.4], tr: .2 }],   // deadpan, a feather on his head
  [SHOCK, { eyes: 'wide', lid: 0, mouth: 'o', brow: .9, browR: .9, tilt: .6, sweat: 0, hop: 16, blush: 1, tr: .06 }],   // the parrot does HIM
  [11.85, { hop: 0, tr: .08 }],
  [WAVE - .05, { eyes: 'squeeze', mouth: 'wobble', sweat: 1, tilt: .9, handL: 'open', eL: [-1, .6], tr: .08 }],
  ...WAVES,
  [TAUGHT - .1, { eyes: 'puppy', look: [1, .2], mouth: 'cat', hL: [-60, -60], eL: [-1, -.4], head: -.08, tilt: .8, sweat: .6, tr: .2 }],   // who, ME?
  [16.2, { eyes: 'closed', mouth: 'o', head: -.14, sweat: .3, tr: .2 }],   // looks away, whistling
  [17.6, { eyes: 'puppy', look: [1, 0], mouth: 'cat', head: -.06, tr: .2 }],
  [HOP[0] + .05, { hR: [140, -70], eR: [1, .4], eyes: 'open', look: [1, -.2], lid: .3, mouth: 'o', tilt: .3, sweat: 0, tr: .2 }],   // his perch is empty
  [19.2, { flute: 'tuck', eyes: 'closed', mouth: 'smug', head: -.12, hL: [-84, -30], hR: [84, -30], eL: [-1, -.4], eR: [1, -.4], handL: 'fist', handR: 'fist', blush: .6, tilt: 0, brow: .5, browR: .5, tr: .15 }],   // good luck with THAT
  [KRISHNA, { eyes: 'wide', look: [1, 0], mouth: 'o', hop: 16, brow: .9, browR: .9, tilt: .6, head: 0, tr: .06 }],
  [21.55, { hop: 0, tr: .08 }],
  [22.2, { eyes: 'open', lid: .5, mouth: 'flat', tilt: 0, brow: 0, browR: .6, sweat: .7, tr: .2 }],
  [HEY, { eyes: 'squeeze', mouth: 'wail', talk: 1, hop: 34, squash: -.3, hL: [-136, -150], hR: [136, -150], eL: [-1, .6], eR: [1, .6], tilt: -1, brow: -.4, browR: -.4, sweat: 0, blush: 1, tr: .07 }],   // HEY!!
  [23.6, { hop: 0, squash: 0, tr: .08 }],
  [SULK, { talk: 0, eyes: 'open', lid: .35, look: [1, .1], mouth: 'puff', hL: [-84, -30], hR: [84, -30], eL: [-1, -.4], eR: [1, -.4], tilt: -.8, head: -.04, tr: .15 }],   // sulking, cheeks puffed
  [24.8, { head: .05, tr: .3 }],
];

// the parrot: curious, chirping, smug, blown back, a deep breath, RADHE RADHE!!, the swoon, the nod, the hop, KRISHNA!
const P0 = { eyes: 'puppy', look: [-1, 0], lid: 0, brow: .3, browR: .3, tilt: .4, blush: .5, head: -.15, lean: 0, hop: 0, squash: 0, beak: 0, talk: 0, wL: 0, wR: 0, flap: 0, cheek: 0, fly: 0 };
const SWAYP = []; for (let i = 0; i < 5; i++) SWAYP.push([SWOON + .2 + i * .68, { head: i % 2 ? -.02 : .24, lean: i % 2 ? 0 : .06, tr: .3 }]);
const GIGP = []; for (let i = 0; i < 5; i++) GIGP.push([23.9 + i * .26, { head: i % 2 ? .02 : .14, hop: i % 2 ? 0 : 8, tr: .1 }]);
const PARROT = [
  [0, P0],
  [1.0, { head: -.26, tr: .25 }],
  [2.2, { eyes: 'closed', tr: .05 }], [2.35, { eyes: 'puppy', tr: .05 }],
  [3.0, { squash: -.3, wL: .4, wR: .4, eyes: 'open', brow: .6, browR: .6, head: 0, tr: .2 }],   // a breath in
  [SQUAWK1, { eyes: 'happy', squash: .1, talk: 1, flap: 1, hop: 24, head: .1, tr: .08 }],   // "Radhe Radhe!"
  [3.75, { hop: 0, tr: .08 }], [4.15, { head: -.1, tr: .12 }], [4.6, { head: .1, tr: .12 }],
  [5.1, { talk: 0, flap: 0, wL: 0, wR: 0, eyes: 'closed', head: 0, squash: 0, blush: .8, tr: .2 }],   // pleased with itself
  [YELL + .1, { eyes: 'wide', look: [-1, 0], lean: .14, wL: .35, wR: .35, head: .06, brow: .8, browR: .8, tr: .08 }],   // blown back by the yell
  [7.9, { eyes: 'closed', lean: 0, wL: 0, wR: 0, brow: .3, browR: .3, squash: -.35, head: 0, tr: .3 }],   // a deep breath
  [SQUAWK2, { eyes: 'squeeze', talk: 1, flap: 1, lean: -.16, hop: 30, squash: .15, head: -.1, tr: .06 }],   // RADHE RADHE!!
  [8.95, { hop: 0, tr: .06 }], [9.3, { hop: 22, tr: .06 }], [9.5, { hop: 0, tr: .06 }],
  [10.2, { talk: 0, flap: 0, eyes: 'happy', lean: 0, head: .05, squash: 0, tr: .2 }],
  [10.6, { eyes: 'open', look: [1, 0], head: .15, tr: .15 }],   // someone's coming
  [SWOON, { eyes: 'heart', cheek: -1, blush: 1, head: .2, talk: 1, tilt: .6, lean: .05, tr: .15 }],   // "Radhe… Radhe… Radheee…"
  ...SWAYP,
  [14.6, { talk: 0, tr: .1 }],
  [14.9, { eyes: 'happy', cheek: 0, head: 0, tilt: 0, blush: .6, lean: 0, tr: .2 }],
  [NOD, { head: .16, hop: 14, tr: .1 }], [15.85, { head: -.05, hop: 0, tr: .1 }], [16.1, { head: .16, hop: 14, tr: .1 }], [16.35, { head: 0, hop: 0, tr: .1 }],   // yes he did
  [HOP[0], { eyes: 'sparkle', look: [1, -.2], flap: 1, fly: 1, dir: 1, tr: .1 }],   // off to her hand
  [HOP[1], { flap: 0, fly: 0, eyes: 'sparkle', look: [0, 1], head: 0, blush: .9, tr: .12 }],
  [20.4, { eyes: 'puppy', look: [0, 1], tr: .15 }],
  [KRISHNA, { eyes: 'happy', talk: 1, flap: 1, hop: 26, head: -.1, look: [0, 0], tr: .06 }],   // KRISHNA! KRISHNA!
  [21.55, { hop: 0, tr: .06 }], [21.9, { hop: 26, head: .1, tr: .06 }], [22.15, { hop: 0, tr: .06 }],
  [23.1, { talk: 0, flap: 0, eyes: 'happy', head: 0, tr: .2 }],
  ...GIGP,
];

// Radha: off frame, skipping in, "aww", the slow smug turn, "So YOU taught him!", the giggle, her hand out, "Say… Krishna."
const R0 = { hip: [0, -112], lean: 0, head: 0, hL: [-52, -40], hR: [52, -40], eL: [-1, -.4], eR: [1, -.4], handL: 'open', handR: 'open', fL: [-44, 0], fR: [44, 0],
  eyes: 'happy', look: [-1, 0], lid: 0, brow: .4, browR: .4, tilt: 0, mouth: 'grin', blush: .5, sweat: 0, talk: 0, hop: 0, squash: 0 };
const GIG1 = []; for (let i = 0; i < 4; i++) GIG1.push([17.0 + i * .26, { head: i % 2 ? .02 : .12, tr: .1 }]);
const GIG2 = []; for (let i = 0; i < 6; i++) GIG2.push([23.8 + i * .26, { head: i % 2 ? -.02 : -.12, tr: .1 }]);
const RADHA = [
  [0, R0],
  [ENTER[0], { lean: -.12, hL: [-100, -160], hR: [100, -160], eL: [-1, .6], eR: [1, .6], tr: .1 }],   // skipping in, waving
  [ENTER[1], { lean: 0, hL: [-52, -40], hR: [52, -40], eL: [-1, -.4], eR: [1, -.4], tr: .12 }],
  [11.3, { eyes: 'sparkle', look: [-1, 0], mouth: 'o', hL: [-40, -150], hR: [40, -150], eL: [-1, .7], eR: [1, .7], blush: .9, tilt: .6, tr: .2 }],   // aww
  [12.6, { eyes: 'open', look: [-1, 0], lid: .45, mouth: 'smug', browR: .9, brow: .3, tilt: 0, hL: [-52, -40], hR: [52, -40], eL: [-1, -.4], eR: [1, -.4], blush: .5, tr: .3 }],   // …wait. HE says it like that
  [13.6, { look: [-1, .1], lid: .55, head: -.04, tr: .3 }],
  [TAUGHT, { eyes: ['open', 'closed'], mouth: 'grin', hL: [-150, -100], eL: [-1, .4], handL: 'point', talk: 1, lean: -.04, head: -.06, lid: 0, tr: .12 }],   // "So YOU taught him!"
  [15.6, { hop: 16, tr: .08 }], [15.85, { hop: 0, tr: .08 }],
  [16.9, { talk: 0, eyes: 'happy', mouth: 'grin', hL: [-40, -110], handL: 'open', eL: [-1, .7], head: .08, tr: .2 }],   // giggle
  ...GIG1,
  [HOP[0] - .1, { eyes: 'open', lid: 0, look: [-1, -.2], mouth: 'smile', hL: [-132, -150], eL: [-1, .5], handL: 'open', head: -.06, lean: -.03, tr: .15 }],   // come here
  [HOP[1] - .1, { hL: [-52, -40], eL: [-1, -.4], tr: .2 }],
  [HOP[1], { look: [0, -1], eyes: 'sparkle', mouth: 'o', blush: .8, head: 0, tr: .1 }],   // it lands on her head
  [SAY, { eyes: 'open', look: [0, -1], mouth: 'smile', talk: 1, head: .05, tr: .2 }],   // "Say…"
  [19.8, { talk: 0 }],
  [20.1, { talk: 1 }],   // "Krishna."
  [20.8, { talk: 0, eyes: 'open', look: [0, -1], lid: 0, mouth: 'smile' }],
  [KRISHNA, { eyes: 'happy', mouth: 'grin', hop: 14, tr: .08 }], [21.55, { hop: 0, tr: .08 }],
  [22.2, { eyes: ['open', 'closed'], look: [-1, 0], mouth: 'smug', head: -.06, browR: .8, tr: .2 }],   // a wink at him
  [23.5, { eyes: 'happy', mouth: 'grin', hR: [40, -120], eR: [1, .7], handR: 'open', head: -.06, tr: .15 }],   // giggling, a hand at her mouth
  ...GIG2,
];

function shadow(c, x, y, w, a = .22) {
  if (a <= .01) return;
  c.save(); c.translate(x, y); c.scale(1, .2); const g = c.createRadialGradient(0, 0, 0, 0, 0, w);
  g.addColorStop(0, `rgba(120,110,90,${a})`); g.addColorStop(1, 'rgba(120,110,90,0)'); c.fillStyle = g; c.fillRect(-w, -w, 2 * w, 2 * w); c.restore();
}
// a handwritten line: Kalam, the speaker's colour on a cream halo, popping in, re-wobbling a little each drawing
function hand(c, txt, x, y, col, age, size = 74) {
  const k = popK(age); if (k <= .01) return;
  const d = Math.floor(celHold(T) * 10), j = i => (hash(d * 3.7 + i + txt.length) - .5);
  c.save(); c.translate(x + j(1) * 3, y + j(2) * 3); c.rotate(j(3) * .02); c.scale(k, k);
  c.font = `700 ${size}px Kalam`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineJoin = 'round'; c.strokeStyle = '#FFF8EE'; c.lineWidth = 16; c.strokeText(txt, 0, 0);
  c.fillStyle = col; c.fillText(txt, 0, 0); c.restore();
  c.font = `700 ${size}px Kalam`; return c.measureText(txt).width * k;
}

// the flute in his fist: a perch held out straight, drooping once the parrot leaves, down on his hip, waved up at HEY
function fluteRot(td) {
  const K = [[0, 0], [HOP[0] + .05, 0], [HOP[0] + .3, .55]];
  for (let i = 1; i < K.length; i++) if (td < K[i][0]) return lerp(K[i - 1][1], K[i][1], sm(seg(td, K[i - 1][0], K[i][0])));
  return K[K.length - 1][1];
}
// where Radha is: off frame, skipping in, at her spot
function rX(td) { if (td < ENTER[0]) return 1400; return lerp(1400, RX, sm(seg(td, ...ENTER))); }
function rY(td) { return td < ENTER[1] ? GROUND - Math.abs(Math.sin(seg(td, ...ENTER) * Math.PI * 3)) * 36 : GROUND; }

const FEATHERS = []; for (let i = 0; i < 7; i++) FEATHERS.push({ t0: SQUAWK2 + .05 + i * .12, dx: -170 - hash(i + 2) * 200, dy: -160 + hash(i + 9) * 280, rot: hash(i + 4) * 6, r: 22 + hash(i + 6) * 12, col: i % 3 === 2 ? CEL_PARROT.tip : CEL_PARROT.wing });

const KVR_SCR = document.createElement('canvas').getContext('2d');
SHOTS.push({ a: 0, b: DUR + 1, draw(c, t) {
  c.fillStyle = '#FFF8EE'; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(560, 1150, 0, 560, 1150, 760); g.addColorStop(0, 'rgba(214,240,214,.5)'); g.addColorStop(1, 'rgba(214,240,214,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const K = celKeys(t, KANHA), R = celKeys(t, RADHA), PP = celKeys(t, PARROT), td = K.td;
  const rx = rX(td), ry = rY(td);
  shadow(c, KX, GROUND + 4, 150, .22 * (1 - Math.min(1, (K.hop || 0) / 120)));
  if (rx < 1250) shadow(c, rx, GROUND + 4, 150);
  // Kanha, his flute and the fist round it
  const AK = celKanha(c, KX, GROUND, KS, K), fr = fluteRot(td), grip = AK.handR, fd = [Math.cos(fr), Math.sin(fr)];
  celBegin(td); CEL.n = 60;
  if (K.flute !== 'tuck') {
    celFlute(c, grip[0], grip[1], 300 * KS, fr, td);
    celOval(c, grip[0], grip[1], 21, 19, CEL_KANHA.skin, { shade: [CEL_KANHA.sh, 4, 5], w: 4.5 });
  }
  // the parrot: on the flute, hopping across, sitting on her head (behind her hair, so only its body shows above it)
  const onFlute = [grip[0] + fd[0] * 165 * KS, grip[1] + fd[1] * 165 * KS - 9];
  const AR0 = rx < 1300 ? celRadha(KVR_SCR, rx, ry, RS, R) : null, onHead = AR0 ? [AR0.top[0], AR0.top[1] + 22] : onFlute;
  let pp;
  if (td < HOP[0]) pp = onFlute;
  else if (td < HOP[1]) { const u = seg(td, ...HOP), q = sm(u); pp = [lerp(onFlute[0], onHead[0], q), lerp(onFlute[1], onHead[1], q) - Math.sin(u * Math.PI) * 200]; }
  else pp = onHead;
  const perched = td >= HOP[1] - .06;
  let AP; if (perched) AP = celParrot(c, pp[0], pp[1], PS, PP);
  let AR = null; if (rx < 1300) AR = celRadha(c, rx, ry, RS, R);
  if (!perched) AP = celParrot(c, pp[0], pp[1], PS, PP);

  // feathers flying off its wings into his face; one stays on his head
  for (const F of FEATHERS) {
    const u = td - F.t0; if (u < 0 || u > 1.3) continue;
    const q = sm(u / 1.1); celFeatherBit(c, AP.head[0] + F.dx * q + Math.sin(u * 7 + F.rot) * 14, AP.head[1] + 40 + F.dy * q + u * u * 120, F.r, F.rot + u * 4, F.col, 1 - seg(u, 1.0, 1.3));
  }
  if (td >= 9.3) {
    const fall = Math.max(0, td - SHOCK), x0 = AK.top[0] + 70, y0 = AK.top[1] + 80;
    if (fall < 1.4) celFeatherBit(c, x0 + Math.sin(fall * 5) * 30 * fall, y0 + fall * fall * 420, 30 * popK(td - 9.3), .7 + fall * 3, CEL_PARROT.wing, 1 - seg(fall, 1.0, 1.4));
  }
  // the swoon's hearts rising off the parrot
  if (td >= SWOON && td < 15.0) for (let i = 0; i < 6; i++) {
    const u = td - (SWOON + .2 + i * .55); if (u < 0 || u > 1.8) continue;
    const sd = i % 2 ? 1 : -1; celHeart(c, AP.head[0] + sd * (70 + i * 8) + Math.sin(u * 4 + i) * 12, AP.head[1] - 90 - u * 110, (20 + (i % 3) * 6) * popK(u), { rot: sd * .2, a: 1 - seg(u, 1.3, 1.8) });
  }
  // tomato Kanha: steam puffs off his head while he waves
  if (td >= WAVE && td < TAUGHT) for (let i = 0; i < 6; i++) {
    const u = (td - WAVE - i * .35) % 1.0; if (u < 0 || td - WAVE < i * .35) continue;
    const sd = i % 2 ? 1 : -1; celPuff(c, AK.top[0] + sd * 120 + sd * u * 30, AK.top[1] + 120 - u * 90, 34 * (.6 + u * .5), 1 - u);
  }
  // marks: "!" when it says Radhe, "!" when it does him, "!" at KRISHNA; sparkles on her winks; music-note chirps
  const mark = (t0, t1, x, y, kind = '!') => { if (td >= t0 && td < t1) celMark(c, x, y, popK(td - t0) * .85, kind); };
  mark(SQUAWK1 + .1, 4.6, AK.top[0] + 150, AK.top[1] + 90);
  mark(SHOCK, WAVE, AK.top[0] + 150, AK.top[1] + 90);
  mark(KRISHNA, 22.2, AK.top[0] + 150, AK.top[1] + 90, '!?');
  if (AR) {
    if (td >= TAUGHT && td < TAUGHT + .5) celSparkle(c, AR.head[0] + 120, AR.head[1] - 10, 24 * popK(td - TAUGHT) * (1 - seg(td, TAUGHT + .3, TAUGHT + .5)), { rot: .3 });
    if (td >= 22.2 && td < 22.7) celSparkle(c, AR.head[0] + 120, AR.head[1] - 10, 24 * popK(td - 22.2) * (1 - seg(td, 22.5, 22.7)), { rot: .3 });
    if (td >= HOP[1] && td < 20.4) for (let i = 0; i < 3; i++) { const u = td - HOP[1] - i * .3; if (u > 0 && u < 1.2) celHeart(c, AR.head[0] - 150 + i * 40, AR.head[1] - 150 - u * 90, 18 * popK(u), { a: 1 - seg(u, .8, 1.2) }); }
  }
  for (const t0 of [SQUAWK1, SQUAWK2, KRISHNA]) for (let i = 0; i < 3; i++) {
    const u = td - t0 - i * .3; if (u < 0 || u > 1.1) continue;
    const nd = perched ? -1 : 1; celNote(c, AP.head[0] + nd * (90 + i * 30 + u * 40), AP.head[1] - 60 - u * 120, 18, { kind: 1 + (i % 2), col: '#46AE4C', rot: .2, a: 1 - seg(u, .8, 1.1) });
  }
  // the giggles at the end: hearts over her and the parrot
  if (td >= 23.8) for (let i = 0; i < 4; i++) { const u = td - 23.8 - i * .4; if (u > 0 && u < 1.6) celHeart(c, (i % 2 ? AP.head[0] : AR.head[0] + 40) + Math.sin(u * 4 + i) * 10, (i % 2 ? AP.head[1] - 90 : AR.head[1] - 190) - u * 80, 22 * popK(u), { rot: i % 2 ? .2 : -.2, a: 1 - seg(u, 1.2, 1.6) }); }

  // the lines
  for (const [a, b, who, Ls, dl, x, sizes] of LINES) {
    if (t < a || t >= b) continue;
    Ls.forEach((s, i) => {
      const size = sizes[i], y = 452 + (i ? sizes[0] * .55 + size * .6 : 0) + (Ls.length === 1 ? 40 : 0), age = t - a - dl[i] + (a < 0 ? 9 : 0);
      const w = hand(c, s, x, y, INK[who], age, size);
      if (who === 'p' && a === SWOON && i === 1 && age > .3) celHeart(c, x + w / 2 + 40, y - 6, 26 * popK(age - .3), { rot: .2 });
    });
  }
  text(c, '@therishikatha', 540, 1560, '600 30px Poppins', 'rgba(110,120,100,.5)');
} });
LOOK.bloom = 0; LOOK.vignette = 0; LOOK.grain = .02;
