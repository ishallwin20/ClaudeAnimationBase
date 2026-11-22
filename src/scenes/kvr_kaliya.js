// kvr_kaliya.js: "Kanha vs Radha" #5, Kaliya and the stick (Cel style; STORYBOARD.md). Kanha dances on a dizzy little
// Kaliya's hoods: "I danced on Kaliya's THOUSAND hoods!" (Bhagavata 10.16.26–30). He hops down: "Nothing in Vraja scares
// ME!" Radha, sweetly: "Not even… Maiya's stick?" and out comes Yashoda's stick (10.9.9). He freezes, his lip wobbles, he
// bawls, rubbing his eyes till his kajal runs (10.9.11), and hides behind Kaliya: "I'll be good! I'll be GOOD!!" She melts
// and throws the stick away (10.9.12); he pops straight back up, kajal smeared: "See? Not scared!" Behind him Kaliya's tail
// curls round the stick and lifts it… WAAAH: he hides behind Radha. "Good snake!" Kaliya blushes.
// The kids and Kaliya are held on threes (celKeys); the tears' drops, sparkles and hearts boil with them.
const GROUND = 1478, KS = .78, KLX = 270, KLS = .69, KX1 = 565, RX = 905, KX2 = 770;
const INK = { k: '#2F5FC4', r: '#D23A78' };
const STICK = 232;   // the stick's length on screen
// beats
const DANCE = 3.6, HOP = [3.7, 4.15], STICK_OUT = 9.0, FREEZE = 9.05, WOBBLE = 10.0, WAAH = 10.8, RUN1 = [11.9, 12.4];
const MELT = 16.1, TOSS = [16.5, 17.0], POP = [17.2, 17.75], LIFT = [19.4, 20.0], SEE = 20.4, FREEZE2 = 20.6, WAAH2 = 21.0, RUN2 = [21.05, 21.6];
const HEART_KL = [22.2, 22.55, 22.9, 23.3];
// [from, to, who, lines, delays (s after `from` that each line appears), x, size, y]
const LINES = [
  [-1, 3.6, 'k', ['I danced on Kaliya’s', 'THOUSAND hoods!'], [0, .8], 622, 66, 440],
  [4.3, 7.5, 'k', ['Nothing in Vraja', 'scares ME!'], [0, .8], 600],
  [7.7, 11.1, 'r', ['Not even…', 'Maiya’s stick?'], [0, STICK_OUT - 7.7], 640],
  [12.5, 15.9, 'k', ['I’ll be good!', 'I’ll be GOOD!!'], [0, 1.1], 560],
  [17.9, 21.0, 'k', ['See?', 'Not scared!'], [0, .7], 600],
  [21.9, 99, 'r', ['Good snake!'], [0], 620],
];
const sm = x => (x = clamp(x), x * x * (3 - 2 * x));

// Kanha: the Kaliya dance (a knee up, a hand up, swapping each stomp), the brag, the freeze, the bawl, the hiding
const DA = { hip: [0, -112], lean: .06, head: .08, hL: [-100, -196], hR: [104, -92], eL: [-1, .5], eR: [1, -.3], fL: [-40, 0], fR: [56, -58], kR: [1, -.6], kL: [-1, -.3], eyes: 'happy', mouth: 'grin', tr: .12 };
const DB = { hip: [0, -112], lean: -.06, head: -.08, hL: [-104, -92], hR: [100, -196], eL: [-1, -.3], eR: [1, .5], fL: [-56, -58], fR: [40, 0], kL: [-1, -.6], kR: [1, -.3], eyes: 'happy', mouth: 'grin', tr: .12 };
const STOMPS = []; for (let i = 0; i < 8; i++) STOMPS.push(i * .45);
const K0 = { ...DA, handL: 'open', handR: 'open', look: [0, 0], lid: 0, brow: .5, browR: .5, tilt: 0, blush: .6, sweat: 0, talk: 1, hop: 0, squash: 0, cry: 0, kajal: 0 };
const RUB = []; for (let i = 0; i < 5; i++) RUB.push([11.0 + i * .18, { hL: [-56, i % 2 ? -186 : -200], hR: [56, i % 2 ? -200 : -186], kajal: .3 + i * .17, tr: .08 }]);
const SOB = []; for (let i = 0; i < 4; i++) SOB.push([22.4 + i * .7, i % 2 ? { eyes: 'puppy', mouth: 'wobble', cry: .45, head: .1, tr: .12 } : { eyes: 'squeeze', mouth: 'frown', cry: .7, head: .16, tr: .12 }]);
const KANHA = [
  [0, K0],
  ...STOMPS.slice(1).map((t, i) => [t, i % 2 ? DA : DB]),
  [2.9, { talk: 0 }],
  [DANCE, { hip: [0, -96], lean: 0, head: 0, hL: [-90, -60], hR: [90, -60], eL: [-1, -.3], eR: [1, -.3], fL: [-44, 0], fR: [44, 0], eyes: 'closed', mouth: 'grin', tr: .1 }],   // crouch to hop
  [3.9, { hip: [0, -112], hL: [-110, -170], hR: [110, -170], eL: [-1, .6], eR: [1, .6], fL: [-40, -20], fR: [40, -20], eyes: 'happy', tr: .1 }],
  [4.2, { hL: [-84, -30], hR: [84, -30], eL: [-1, -.4], eR: [1, -.4], handL: 'fist', handR: 'fist', fL: [-50, 0], fR: [50, 0], eyes: 'closed', mouth: 'smug', head: -.12, brow: .5, browR: .5, tr: .12 }],   // hands on hips, nose up
  [4.3, { talk: 1, mouth: 'grin' }],
  [6.7, { talk: 0, mouth: 'smug' }],
  [7.9, { eyes: 'open', look: [1, 0], lid: .35, head: 0, brow: .2, browR: .6, tr: .2 }],   // smug look at her
  [FREEZE, { eyes: 'wide', look: [1, 0], lid: 0, mouth: 'o', hL: [-80, -20], hR: [80, -20], eL: [-1, .3], eR: [1, .3], handL: 'open', handR: 'open', head: .04, sweat: .9, hop: 16, tilt: .6, brow: .9, browR: .9, blush: .2, tr: .06 }],   // FREEZE
  [9.3, { hop: 0, tr: .1 }],
  [WOBBLE, { eyes: 'puppy', look: [1, .2], mouth: 'wobble', cry: .25, tilt: 1, brow: .4, browR: .4, sweat: .4, blush: .7, tr: .2 }],   // the lip wobbles, the eyes fill
  [WAAH, { eyes: 'squeeze', mouth: 'wail', cry: 1, kajal: .15, head: -.12, hL: [-56, -196], hR: [56, -196], eL: [-1, .4], eR: [1, .4], handL: 'fist', handR: 'fist', sweat: 0, tilt: 1, talk: 0, tr: .1 }],   // WAAAH, rubbing his eyes
  ...RUB,
  [RUN1[0], { lean: -.22, head: -.1, hL: [-110, -170], hR: [110, -170], eL: [-1, .6], eR: [1, .6], handL: 'open', handR: 'open', kajal: 1, tr: .08 }],   // runs to Kaliya, arms up
  [RUN1[1], { lean: 0, head: .06, hL: [-60, -190], hR: [60, -190], tr: .1 }],   // peeking over Kaliya's hood
  [12.5, { talk: 1 }],
  [13.3, { eyes: 'puppy', look: [0, .3], mouth: 'wobble', cry: .7, talk: 0, tr: .1 }],
  [13.6, { eyes: 'squeeze', mouth: 'wail', cry: 1, talk: 1, tr: .1 }],
  [15.2, { talk: 0 }],
  [15.9, { eyes: 'puppy', look: [1, .2], mouth: 'wobble', cry: .55, tr: .15 }],   // sniffle
  [POP[0], { eyes: 'open', look: [1, 0], mouth: 'grin', cry: 0, tilt: 0, brow: .5, browR: .5, hL: [-110, -170], hR: [110, -170], tr: .06 }],   // tears gone in a blink (kajal still all over)
  [POP[1] + .05, { eyes: 'closed', mouth: 'smug', head: -.12, hL: [-84, -30], hR: [84, -30], eL: [-1, -.4], eR: [1, -.4], handL: 'fist', handR: 'fist', blush: .6, tr: .12 }],   // hands on hips again
  [17.9, { talk: 1, mouth: 'grin' }],
  [19.7, { talk: 0, mouth: 'smug' }],
  [SEE, { eyes: 'open', look: [-1, .1], head: .06, lid: .2, brow: .3, browR: .3, tr: .15 }],   // a glance behind him…
  [FREEZE2, { eyes: 'wide', look: [-1, -.2], lid: 0, mouth: 'o', hL: [-80, -20], hR: [80, -20], eL: [-1, .3], eR: [1, .3], handL: 'open', handR: 'open', sweat: 1, hop: 16, tilt: .6, brow: .9, browR: .9, blush: .2, tr: .06 }],
  [20.8, { hop: 0, tr: .08 }],
  [WAAH2, { eyes: 'squeeze', mouth: 'wail', cry: 1, head: -.1, hL: [-110, -170], hR: [110, -170], eL: [-1, .6], eR: [1, .6], sweat: 0, tilt: 1, lean: .2, tr: .08 }],   // WAAAH, off he runs
  [RUN2[1], { eyes: 'puppy', look: [-1, .1], mouth: 'wobble', cry: .55, lean: -.14, head: -.1, hL: [-70, -150], hR: [60, -150], eL: [-1, .5], eR: [1, .5], blush: .8, tr: .15 }],   // peeking from behind her
  ...SOB,
];

// Radha: deadpan, then sweet hands behind her back, the stick, the melt, the toss, "Good snake!"
const R0 = { hip: [0, -112], lean: 0, head: -.04, hL: [-52, -40], hR: [52, -40], eL: [-1, -.4], eR: [1, -.4], handL: 'open', handR: 'open', fL: [-44, 0], fR: [44, 0],
  eyes: 'open', look: [-1, -.1], lid: .45, brow: -.1, browR: .45, tilt: 0, mouth: 'flat', blush: .1, sweat: 0, talk: 0, hop: 0, squash: 0 };
const SWAY = []; for (let i = 0; i < 4; i++) SWAY.push([7.75 + i * .32, { head: i % 2 ? .1 : -.1, lean: i % 2 ? .03 : -.03, tr: .14 }]);
const GIG = []; for (let i = 0; i < 7; i++) GIG.push([22.5 + i * .28, { head: i % 2 ? .02 : -.1, tr: .1 }]);
const RADHA = [
  [0, R0],
  [1.8, { browR: .8, lid: .55, tr: .3 }],
  [5.0, { look: [0, -1], lid: .15, brow: .3, browR: .5, mouth: 'pout', tr: .2 }],   // eye roll at "scares ME!"
  [6.2, { look: [-1, 0], lid: .5, mouth: 'smug', tr: .2 }],
  [7.7, { eyes: 'closed', mouth: 'smile', lid: 0, hL: [-70, -56], hR: [70, -56], eL: [-1, -.8], eR: [1, -.8], handL: 'fist', handR: 'fist', brow: .4, browR: .4, blush: .5, talk: 1, tr: .2 }],   // sweetly, hands behind her
  ...SWAY,
  [8.9, { talk: 0 }],
  [STICK_OUT, { eyes: 'closed', mouth: 'smile', head: .06, lean: -.04, hR: [96, -190], eR: [1, .2], handR: 'fist', talk: 1, tr: .1 }],   // …and out comes the stick
  [10.2, { talk: 0 }],
  [10.9, { eyes: 'open', look: [-1, .1], lid: .3, mouth: 'smug', tr: .2 }],
  [12.0, { look: [-1, 0], tr: .2 }],
  [MELT, { eyes: 'sparkle', look: [-1, .1], lid: 0, mouth: 'o', tilt: 1, brow: .5, browR: .5, blush: .9, tr: .2 }],   // aww
  [TOSS[0], { eyes: 'happy', mouth: 'smile', hR: [130, -150], eR: [1, .4], handR: 'open', lean: .06, tr: .1 }],   // throws it away
  [TOSS[0] + .3, { lean: 0, hR: [52, -40], eR: [1, -.4], hL: [-52, -40], eL: [-1, -.4], handL: 'open', tilt: 0, tr: .2 }],
  [POP[1], { eyes: 'open', look: [-1, 0], lid: .5, mouth: 'flat', brow: -.1, browR: .6, blush: .2, tr: .15 }],   // …he's fine?
  [LIFT[0] + .1, { look: [-1, .3], lid: .2, mouth: 'smug', browR: .8, tr: .2 }],   // she sees the tail
  [WAAH2 + .2, { look: [1, 0], eyes: 'open', lid: 0, mouth: 'o', tr: .1 }],   // he's behind her
  [21.9, { eyes: ['open', 'closed'], look: [-1, 0], mouth: 'grin', hL: [-110, -150], eL: [-1, .5], handL: 'point', blush: .5, talk: 1, tr: .15 }],   // "Good snake!" a wink to Kaliya
  [22.5, { eyes: 'happy', mouth: 'grin', talk: 0, hL: [-40, -150], hR: [40, -150], eL: [-1, .7], eR: [1, .7], handL: 'open', tr: .2 }],
  ...GIG,
];

// Kaliya: dizzy under the dance, relieved, unimpressed, a deadpan "really?" with a kid behind him, smug with the stick
const KL0 = { eyes: 'dizzy', mouth: 'wobble', side: 'dizzy', look: [0, 0], lid: 0, brow: .3, browR: .3, tilt: .6, blush: .4, talk: 0, lean: 0, prints: 0, tongue: 0, tail: [262, -18], stick: false, stickRot: Math.PI / 2 };
const KALIYA = [
  [0, KL0],
  [HOP[1], { eyes: 'closed', mouth: 'smile', side: 'sleep', tilt: .3, prints: 1, tr: .2 }],   // phew
  [5.0, { eyes: 'open', look: [1, -.6], lid: .5, mouth: 'flat', side: 'flat', tilt: 0, brow: 0, browR: .4, tr: .2 }],   // unimpressed
  [FREEZE + .1, { look: [1, 0], lid: 0, mouth: 'o', brow: .6, browR: .6, side: 'open', tr: .15 }],   // ooh, the stick
  [WAAH + .2, { look: [1, .2], lid: .3, mouth: 'smug', side: 'happy', tr: .2 }],
  [RUN1[1], { look: [0, -1], lid: .55, mouth: 'flat', side: 'flat', brow: .2, browR: .2, tilt: 0, lean: .04, tr: .15 }],   // …really? (a kid crying over his head)
  [14.2, { lean: -.04, tr: .3 }],
  [TOSS[0] + .1, { look: [1, .4], lid: .2, tr: .15 }],   // watches the stick land
  [POP[0], { look: [1, -.3], tr: .1 }],
  [18.6, { eyes: 'closed', mouth: 'smug', side: 'happy', lean: .04, tr: .2 }],   // heh
  [LIFT[0], { tail: [262, -18], stick: true, stickRot: Math.PI / 2, tr: .05 }],
  [LIFT[1], { eyes: ['open', 'closed'], look: [1, -.2], tongue: 1, tail: [176, -610], stickRot: -.22, tr: .55 }],   // the tail lifts the stick behind him
  [20.3, { tongue: 0, tr: .12 }],
  [21.9, { eyes: 'happy', mouth: 'cat', side: 'happy', blush: 1, tongue: 0, lean: -.05, tr: .2 }],   // "Good snake!": he blushes
];

function shadow(c, x, y, w, a = .22) {
  if (a <= .01) return;
  c.save(); c.translate(x, y); c.scale(1, .2); const g = c.createRadialGradient(0, 0, 0, 0, 0, w);
  g.addColorStop(0, `rgba(150,90,110,${a})`); g.addColorStop(1, 'rgba(150,90,110,0)'); c.fillStyle = g; c.fillRect(-w, -w, 2 * w, 2 * w); c.restore();
}
// a handwritten line: Kalam, the speaker's colour on a cream halo, popping in, re-wobbling a little each drawing
function hand(c, txt, x, y, col, age, size = 74) {
  const k = popK(age); if (k <= .01) return;
  const d = Math.floor(celHold(T) * 10), j = i => (hash(d * 3.7 + i + txt.length) - .5);
  c.save(); c.translate(x + j(1) * 3, y + j(2) * 3); c.rotate(j(3) * .02); c.scale(k, k);
  c.font = `700 ${size}px Kalam`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineJoin = 'round'; c.strokeStyle = '#FFF8EE'; c.lineWidth = 16; c.strokeText(txt, 0, 0);
  c.fillStyle = col; c.fillText(txt, 0, 0); c.restore();
}
// WAAAH: wobbly letters over him
function waahWord(c, x, y, age, life = 1.1) {
  if (age < 0 || age > life) return;
  const k = popK(age) * (1 + .4 * Math.exp(-age * 8)), a = 1 - seg(age, life - .3, life), d = Math.floor(celHold(T) * 10);
  c.save(); c.globalAlpha *= a; c.translate(x + (hash(d) - .5) * 10, y + (hash(d + 3) - .5) * 10); c.rotate(.08 + (hash(d + 5) - .5) * .06); c.scale(k, k);
  c.font = '700 118px Kalam'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.strokeStyle = CEL.ink; c.lineWidth = 26; c.strokeText('WAAAH!', 0, 0);
  c.strokeStyle = '#FFF8EE'; c.lineWidth = 15; c.strokeText('WAAAH!', 0, 0);
  c.fillStyle = '#5FA8F0'; c.fillText('WAAAH!', 0, 0); c.restore();
}

// where Kanha is: on Kaliya's hood, hopping down, at his spot, behind Kaliya (peeking: up on his toes), back out, behind Radha
function kAt(td, stand) {
  const arc = (a, b, p0, p1, h) => { const u = seg(td, a, b), q = sm(u); return [lerp(p0[0], p1[0], q), lerp(p0[1], p1[1], q) - Math.sin(u * Math.PI) * h]; };
  const run = (a, b, x0, x1) => { const u = seg(td, a, b); return [lerp(x0, x1, sm(u)), GROUND - Math.abs(Math.sin(u * Math.PI * 3)) * 40]; };
  const peekY = GROUND - 74 + Math.sin(td * 5) * 4;
  if (td < HOP[0]) return [...stand, 'top'];
  if (td < HOP[1]) return [...arc(...HOP, stand, [KX1, GROUND], 140), 'top'];
  if (td < RUN1[0]) return [KX1, GROUND, 'top'];
  if (td < RUN1[1]) { const [x, y] = run(...RUN1, KX1, KLX); return [x, Math.min(y, lerp(GROUND, peekY, seg(td, RUN1[1] - .15, RUN1[1]))), 'behind']; }
  if (td < POP[0]) return [KLX, peekY, 'behind'];
  if (td < POP[1]) return [...arc(...POP, [KLX, peekY], [KX1, GROUND], 220), seg(td, ...POP) < .25 ? 'behind' : 'top'];
  if (td < RUN2[0]) return [KX1, GROUND, 'top'];
  if (td < RUN2[1]) return [...run(...RUN2, KX1, KX2), 'behindR'];
  return [KX2, GROUND, 'behindR'];
}
// the stick: in Radha's hand, thrown, lying by Kaliya's tail; then Kaliya has it
function stickAt(td, AR, tailRest) {
  const grip = [AR.handR[0], AR.handR[1] + 6];
  if (td < STICK_OUT - .05) return null;
  if (td < TOSS[0] + .05) return { p: grip, rot: .18, hand: true };
  if (td < TOSS[1]) { const u = seg(td, TOSS[0] + .05, TOSS[1]), q = sm(u), end = [tailRest[0] + 6, tailRest[1] - 2]; return { p: [lerp(grip[0], end[0], q), lerp(grip[1], end[1], q) - Math.sin(u * Math.PI) * 260], rot: lerp(.18, Math.PI / 2 - TAU, q) }; }
  if (td < LIFT[0]) return { p: [tailRest[0] + 6, tailRest[1] - 2], rot: Math.PI / 2, land: td - TOSS[1] };
  return null;
}

const KVR_SCR = document.createElement('canvas').getContext('2d');
SHOTS.push({ a: 0, b: DUR + 1, draw(c, t) {
  c.fillStyle = '#FFF8EE'; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(560, 1150, 0, 560, 1150, 720); g.addColorStop(0, 'rgba(220,214,255,.42)'); g.addColorStop(1, 'rgba(220,214,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const K = celKeys(t, KANHA), R = celKeys(t, RADHA), L = celKeys(t, KALIYA), td = K.td;
  // the stomps squash Kaliya's hoods; footprints come up as he dances (10.16.63)
  let sq = 0; if (td < DANCE + .2) for (const s0 of STOMPS) { const u = td - s0; if (u >= 0) sq += .45 * Math.exp(-u * 12); }
  L.squash = Math.min(.6, sq); L.prints = td < HOP[1] ? clamp(td / DANCE) : L.prints;
  // Kanha's place and draw order
  const stand = celKaliya(KVR_SCR, KLX, GROUND, KLS, L).stand, [kx, ky, where] = kAt(td, stand);
  if (td >= HOP[1] - .05 && td < HOP[1] + .25) K.land = Math.min(K.land, td - HOP[1]);
  if (td >= POP[1] && td < POP[1] + .3) K.land = Math.min(K.land, td - POP[1]);

  shadow(c, KLX, GROUND + 4, 190, .22); shadow(c, RX, GROUND + 4, 150);
  if (where === 'top' && ky > GROUND - 30) shadow(c, kx, GROUND + 4, 150, .22 * (1 - (GROUND - ky) / 200));
  const kanha = () => celKanha(c, kx, ky, KS, K);
  let AK, AL;
  if (where === 'behind') { AK = kanha(); AL = celKaliya(c, KLX, GROUND, KLS, L); }
  else { AL = celKaliya(c, KLX, GROUND, KLS, L); }
  // his fists on the hood's rim while he peeks over it
  if (where === 'behind' && td >= RUN1[1] - .05 && td < POP[0]) { celBegin(td); CEL.n = 77; for (const sd of [-1, 1]) celOval(c, AL.stand[0] + sd * 46, AL.stand[1] + 16, 19, 17, CEL_KANHA.skin, { shade: [CEL_KANHA.sh, 4, 5], w: 4 }); }
  const tailRest = celKaliya(KVR_SCR, KLX, GROUND, KLS, { ...L, tail: [262, -18] }).tail;
  if (where === 'behindR') AK = kanha();
  const AR = celRadha(c, RX, GROUND, KS, R);
  if (where === 'top') AK = kanha();
  // the stick
  const S = stickAt(td, AR, tailRest);
  if (S) {
    celBegin(td); CEL.n = 60;
    if (S.land != null && S.land < .25) { const u = S.land / .25; celPuff(c, S.p[0] + 80, GROUND - 6, 50, 1 - u); }
    celStick(c, S.p[0], S.p[1], STICK, S.rot);
    if (S.hand) celOval(c, S.p[0], S.p[1] - 4, 19, 17, CEL_RADHA.skin, { shade: [CEL_RADHA.sh, 4, 5], w: 4 });   // her fist round it
  }
  // the stick's twinkle as it comes out; the "!" freezes; the dizzy stars over Kaliya
  if (td >= STICK_OUT && td < STICK_OUT + .5 && S) { const u = (td - STICK_OUT) / .5; celSparkle(c, S.p[0] + 50, S.p[1] - STICK * .7, 30 * Math.sin(u * Math.PI), { rot: u * 2 }); }
  if (td >= FREEZE && td < WOBBLE) celMark(c, AK.top[0] + 120, AK.top[1] + 70, popK(td - FREEZE) * .85, '!');
  if (td >= FREEZE2 && td < WAAH2) celMark(c, AK.top[0] + 120, AK.top[1] + 70, popK(td - FREEZE2) * .85, '!');
  if (td < HOP[1] + .3) for (let i = 0; i < 3; i++) { const a = td * 3 + i / 3 * TAU; celSparkle(c, AL.head[0] + Math.cos(a) * 110, AL.head[1] - 110 + Math.sin(a) * 26, 15, { rot: a, col: '#FFE27A' }); }
  // the stomps: little puffs off the hood
  if (td < DANCE + .1) for (const s0 of STOMPS) { const u = (td - s0) / .3; if (u >= 0 && u < 1) celPuff(c, AL.stand[0] + (STOMPS.indexOf(s0) % 2 ? -70 : 70), AL.stand[1] + 6, 34, 1 - u); }
  if (td >= HOP[1] && td < HOP[1] + .35) celPuff(c, kx + 40, GROUND - 4, 60, 1 - (td - HOP[1]) / .35);
  if (td >= POP[1] && td < POP[1] + .35) celPuff(c, kx + 40, GROUND - 4, 60, 1 - (td - POP[1]) / .35);
  // WAAAH
  waahWord(c, 560, 700, td - WAAH, 1.0);
  waahWord(c, 700, 720, td - WAAH2, 1.0);
  // Kaliya's "…really?" sweat while a kid cries over his head; his hearts at "Good snake!"
  if (where === 'behind' && td >= RUN1[1] + .2 && td < POP[0]) celSweat(c, AL.head[0] + 76, AL.head[1] - 24, 1.1);
  HEART_KL.forEach((h0, i) => {
    const u = td - h0; if (u < 0 || u > 2.4) return;
    const sd = i % 2 ? 1 : -1, x = AL.head[0] + sd * (80 + i * 26) + Math.sin(u * 4 + i) * 12, y = AL.head[1] - 140 - u * 80;
    celHeart(c, x, y, (28 + (i % 2) * 10) * popK(u), { rot: sd * .2, a: 1 - seg(u, 1.8, 2.4) });
  });
  if (td >= 21.9 && td < 22.4) celSparkle(c, AR.head[0] - 120, AR.head[1] - 10, 24 * popK(td - 21.9) * (1 - seg(td, 22.2, 22.4)), { rot: .3 });   // her wink

  // the lines
  for (const [a, b, who, Ls, dl, x, size = 74, y0 = 452] of LINES) {
    if (t < a || t >= b) continue;
    Ls.forEach((s, i) => hand(c, s, x, y0 + i * size * 1.05 - (Ls.length === 1 ? -36 : 0), INK[who], t - a - (dl ? dl[i] : 0) + (a < 0 ? 9 : 0), size));
  }
  text(c, '@therishikatha', 540, 1560, '600 30px Poppins', 'rgba(150,100,120,.5)');
} });
LOOK.bloom = 0; LOOK.vignette = 0; LOOK.grain = .02;
