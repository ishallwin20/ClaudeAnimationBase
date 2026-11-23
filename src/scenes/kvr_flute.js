// kvr_flute.js: "Kanha vs Radha" #6, The flute (Cel style; STORYBOARD.md). Kanha plays his flute and a little calf stands
// spellbound, its ears up "like cups" (Bhagavata 10.21.13): "Every calf in Vraja melts for MY flute!" Radha: "Ooh! Can I
// try it?" He hands it over, smug. PWEEEP! The worst note in Vraja… and the calf trots straight to HER, hearts and all.
// "Hey!! That was TERRIBLE!" / "It's not YOU… it's the FLUTE!" She hides it behind her back (the Braj bansi-chori).
// Puppy eyes, folded hands: "Radhe… please?" She melts, gives it back; he plays, and now Radha has heart eyes too:
// "…fine. It's YOU." The kids and the calf are held on threes (celKeys); notes, hearts and sparkles boil with them.
const GROUND = 1478, KS = .78, KX = 395, RX = 915, CS = .86, CX0 = 118, CX1 = 655, FL = 236;
const INK = { k: '#2F5FC4', r: '#D23A78' };
// beats
const LOWER = 3.5, ASK = 4.0, HAND = [6.35, 6.85], LIPS = 7.05, SQUEAK = 7.5, CALF_SEE = 8.05, TROT = [8.5, 9.6], DOWN = 8.6;
const HIDE = 16.8, MELT = 19.5, BACK = [19.95, 20.45], PLAY2 = 20.55, SWOON = 21.0;
// [from, to, who, lines, delays, x, size, y]
const LINES = [
  [-1, 3.6, 'k', ['Every calf in Vraja', 'melts for MY flute!'], [0, .8], 600, 70, 446],
  [ASK, 7.3, 'r', ['Ooh!', 'Can I try it?'], [0, .7], 600],
  [9.8, 13.2, 'k', ['Hey!!', 'That was TERRIBLE!'], [0, .6], 560],
  [13.4, 16.7, 'r', ['It’s not YOU…', 'it’s the FLUTE!'], [0, 1.0], 600],
  [17.0, 20.3, 'k', ['Radhe…', 'please?'], [0, 1.1], 560],
  [21.4, 99, 'r', ['…fine.', 'It’s YOU.'], [0, 1.2], 620],
];
const sm = x => (x = clamp(x), x * x * (3 - 2 * x));

// Kanha: playing, holding it up proudly, handing it over, the wince, the "?!", the protest, puppy eyes, playing again
const PLAYK = { flute: 'play', hL: [-120, -120], hR: [-28, -164], eL: [-1, .5], eR: [1, .7], handL: 'fist', handR: 'fist', eyes: 'closed', mouth: 'smile', head: -.08, tr: .2 };
const K0 = { hip: [0, -112], lean: 0, fL: [-44, 0], fR: [44, 0], ...PLAYK, look: [0, 0], lid: 0, brow: .45, browR: .45, tilt: 0, blush: .6, sweat: 0, talk: 0, hop: 0, squash: 0, cry: 0 };
const PROUD = { flute: 'none', hL: [-84, -30], hR: [96, -176], eL: [-1, -.4], eR: [1, .3], handL: 'fist', handR: 'fist', head: -.1 };
const KANHA = [
  [0, K0],
  [LOWER, { ...PROUD, eyes: ['open', 'closed'], look: [1, 0], mouth: 'grin', tr: .18 }],   // the flute up, a wink
  [4.6, { eyes: 'closed', mouth: 'smug', tr: .2 }],
  [5.6, { eyes: 'open', look: [1, 0], lid: .3, mouth: 'smug', head: -.04, tr: .2 }],
  [HAND[0], { hR: [132, -96], eR: [1, .5], head: .04, tr: .25 }],   // here, try it
  [HAND[1] + .1, { hR: [84, -36], eR: [1, -.4], eyes: 'closed', mouth: 'smug', head: -.12, tr: .25 }],   // hands on hips
  [SQUEAK, { eyes: 'squeeze', mouth: 'wobble', hop: 14, sweat: 1, tilt: .8, head: .1, lean: -.06, brow: .8, browR: .8, tr: .06 }],   // PWEEEP: wince
  [7.9, { hop: 0, tr: .1 }],
  [CALF_SEE + .25, { eyes: 'wide', look: [1, .3], mouth: 'o', lean: 0, head: 0, sweat: .5, tilt: .5, hL: [-80, -20], hR: [80, -20], eL: [-1, .3], eR: [1, .3], handL: 'open', handR: 'open', tr: .12 }],   // the calf goes…
  [9.2, { look: [1, .1], tr: .15 }],
  [9.8, { eyes: 'squeeze', mouth: 'wail', tilt: -.9, brow: -.4, browR: -.4, hR: [140, -86], eR: [1, .5], handR: 'point', hL: [-90, -60], handL: 'fist', hop: 12, talk: 1, sweat: 0, lean: .08, tr: .1 }],   // Hey!!
  [10.15, { hop: 0, tr: .1 }],
  [10.5, { eyes: 'open', look: [1, 0], mouth: 'wail', lid: 0, tr: .15 }],
  [12.4, { talk: 0, mouth: 'pout', tr: .15 }],
  [13.6, { eyes: 'open', look: [1, .1], lid: .25, mouth: 'pout', tilt: -.6, hR: [84, -36], eR: [1, -.4], handR: 'fist', hL: [-84, -36], eL: [-1, -.4], lean: 0, tr: .25 }],   // a pout, arms crossed-ish
  [15.0, { eyes: 'open', look: [1, .2], lid: .1, tilt: .6, brow: .3, browR: .3, mouth: 'frown', tr: .2 }],
  [HIDE + .15, { eyes: 'wide', look: [1, .1], mouth: 'o', hop: 10, tr: .06 }],   // she hid it!
  [16.95, { hop: 0, tr: .1 }],
  [17.0, { eyes: 'puppy', look: [1, -.2], mouth: 'wobble', tilt: 1, brow: .5, browR: .5, hL: [-14, -98], hR: [14, -98], eL: [-1, .6], eR: [1, .6], handL: 'pray', handR: 'pray', head: .1, lean: .04, blush: .9, cry: .15, talk: 1, tr: .25 }],   // Radhe… please?
  [18.0, { talk: 0 }], [18.1, { talk: 1 }], [19.4, { talk: 0 }],
  [MELT + .2, { mouth: 'o', look: [1, 0], cry: 0, tr: .15 }],
  [BACK[0], { hR: [132, -96], eR: [1, .5], hL: [-84, -36], eL: [-1, -.4], handL: 'fist', handR: 'fist', eyes: 'sparkle', mouth: 'grin', tilt: 0, head: 0, lean: 0, tr: .2 }],
  [PLAY2, { ...PLAYK, blush: .7, tr: .22 }],
  [23.2, { eyes: ['open', 'closed'], look: [1, -.1], mouth: 'smile', tr: .2 }],   // a wink at her, still playing
  [24.0, { eyes: 'closed', tr: .2 }],
];

// Radha: deadpan at the brag, sweet "can I try", the squeak (cheeks puffed), giggling with the calf, smug, the flute hidden,
// the melt, heart eyes
const R0 = { hip: [0, -112], lean: 0, head: -.04, hL: [-52, -40], hR: [52, -40], eL: [-1, -.4], eR: [1, -.4], handL: 'open', handR: 'open', fL: [-44, 0], fR: [44, 0],
  eyes: 'open', look: [-1, -.1], lid: .45, brow: -.1, browR: .45, tilt: 0, mouth: 'flat', blush: .1, sweat: 0, talk: 0, hop: 0, squash: 0, flute: 'none' };
const SWAY = []; for (let i = 0; i < 6; i++) SWAY.push([SWOON + .2 + i * .6, { head: i % 2 ? .1 : -.1, lean: i % 2 ? .04 : -.04, tr: .3 }]);
const GIG = []; for (let i = 0; i < 6; i++) GIG.push([10.0 + i * .28, { head: i % 2 ? .02 : -.1, tr: .1 }]);
const RADHA = [
  [0, R0],
  [1.6, { look: [0, -1], lid: .15, brow: .3, browR: .5, mouth: 'pout', tr: .2 }],   // eye roll
  [2.8, { look: [-1, 0], lid: .5, mouth: 'flat', tr: .2 }],
  [ASK, { eyes: 'sparkle', look: [-1, -.1], lid: 0, mouth: 'open', brow: .6, browR: .6, hL: [-14, -98], hR: [14, -98], eL: [-1, .6], eR: [1, .6], handL: 'pray', handR: 'pray', blush: .7, head: .08, talk: 1, hop: 10, tr: .15 }],   // Ooh!
  [4.3, { hop: 0, tr: .1 }],
  [5.9, { talk: 0, mouth: 'smile' }],
  [HAND[0], { hL: [-124, -96], eL: [-1, .5], handL: 'fist', hR: [52, -40], eR: [1, -.4], handR: 'open', eyes: 'happy', mouth: 'grin', tr: .25 }],   // takes it
  [LIPS, { flute: 'play', hL: [-120, -120], hR: [-28, -164], eL: [-1, .5], eR: [1, .7], handL: 'fist', handR: 'fist', eyes: 'closed', mouth: 'flat', head: -.08, tr: .2 }],
  [SQUEAK, { eyes: 'squeeze', mouth: 'puff', blush: 1, head: -.02, tilt: .5, brow: .7, browR: .7, tr: .05 }],   // PWEEEP (cheeks puffed)
  [DOWN, { flute: 'none', hR: [96, -176], eR: [1, .3], hL: [-52, -40], eL: [-1, -.4], handL: 'open', eyes: 'wide', look: [-1, .5], mouth: 'o', tilt: 0, head: 0, blush: .5, tr: .15 }],   // the calf?!
  [9.65, { eyes: 'happy', mouth: 'grin', blush: .7, tr: .15 }],
  ...GIG,
  [11.9, { eyes: 'closed', mouth: 'smug', head: -.06, tr: .2 }],
  [13.4, { eyes: ['open', 'closed'], look: [-1, 0], mouth: 'grin', talk: 1, head: -.04, tr: .15 }],   // It's not YOU…
  [14.3, { eyes: 'closed', mouth: 'smug', tr: .15 }],
  [15.6, { talk: 0, eyes: 'closed', mouth: 'smug', head: -.1, tr: .15 }],
  [HIDE, { hR: [70, -56], eR: [1, -.8], hL: [-70, -56], eL: [-1, -.8], handL: 'fist', handR: 'fist', eyes: 'closed', mouth: 'cat', head: .06, tr: .15 }],   // behind her back
  [18.2, { eyes: 'open', look: [-1, .1], lid: .3, mouth: 'smug', head: .04, tr: .2 }],
  [MELT, { eyes: 'sparkle', look: [-1, .1], lid: 0, mouth: 'o', tilt: 1, brow: .5, browR: .5, blush: .9, tr: .2 }],   // aww
  [BACK[0], { hL: [-132, -96], eL: [-1, .5], handL: 'fist', hR: [52, -40], eR: [1, -.4], handR: 'open', eyes: 'happy', mouth: 'smile', tilt: .3, tr: .2 }],
  [BACK[1] + .1, { hL: [-52, -40], eL: [-1, -.4], handL: 'open', tr: .2 }],
  [SWOON, { eyes: 'heart', mouth: 'cat', blush: 1, tilt: .6, hL: [-60, -150], hR: [60, -150], eL: [-1, .8], eR: [1, .8], handL: 'fist', handR: 'fist', tr: .25 }],   // heart eyes, fists at her cheeks
  ...SWAY,
  [21.4, { talk: 1 }], [22.1, { talk: 0 }], [22.6, { talk: 1 }], [23.3, { talk: 0 }],
];

// the calf: spellbound, then the squeak (ears pop), heart eyes, trots to Radha and nuzzles her, ignores Kanha, turns back
// to the flute when he plays again
const C0 = { dir: 1, eyes: 'heart', mouth: 'cat', look: [0, 0], lid: 0, brow: .5, browR: .5, tilt: .4, blush: .8, talk: 0, ears: 1, milk: 0, head: -.08, hx: 0, hy: 0, wag: .9, lean: 0 };
const CALF = [
  [0, C0],
  [LOWER + .1, { eyes: 'sparkle', mouth: 'smile', ears: .45, milk: 0, head: 0, tr: .2 }],
  [5.2, { eyes: 'open', look: [1, -.2], ears: .3, wag: .3, tr: .2 }],
  [SQUEAK + .05, { eyes: 'wide', mouth: 'o', ears: 1, tilt: 0, hop: 16, tr: .05 }],   // PWEEEP: ears up
  [7.85, { hop: 0, tr: .1 }],
  [CALF_SEE, { eyes: 'heart', mouth: 'cat', ears: 1, blush: 1, wag: 1.2, tilt: .4, tr: .12 }],   // …it's the flute!
  [TROT[1], { head: .14, hx: 26, hy: 18, ears: .55, eyes: 'closed', mouth: 'cat', tr: .2 }],   // nuzzles her
  [10.4, { eyes: 'open', look: [-1, -.1], lid: .5, mouth: 'flat', head: .06, hx: 10, hy: 6, tr: .2 }],   // a flat look back at Kanha's "Hey!!"
  [11.2, { eyes: 'closed', mouth: 'cat', head: .14, hx: 26, hy: 18, tr: .2 }],   // …and back to nuzzling
  [13.6, { eyes: 'heart', ears: .6, head: .04, hx: 0, hy: 0, tr: .2 }],
  [HIDE + .1, { eyes: 'open', look: [1, .3], mouth: 'o', ears: .2, wag: .1, tr: .15 }],   // where did it go?
  [18.0, { eyes: 'puppy', look: [1, -.2], mouth: 'wobble', tilt: 1, tr: .2 }],   // puppy eyes too
  [PLAY2 + .15, { eyes: 'heart', mouth: 'cat', ears: 1, tilt: .4, wag: .9, head: -.06, tr: .15 }],   // turns to the flute
];
// where the calf stands and how it trots
function calfAt(td) {
  if (td < TROT[0]) return { x: CX0, walk: 0, stride: 0 };
  if (td < TROT[1]) { const u = seg(td, ...TROT); return { x: lerp(CX0, CX1, sm(u)), walk: (td - TROT[0]) * 15, stride: Math.sin(u * Math.PI) * .6 + .4 * (u < .9) }; }
  return { x: CX1, walk: 0, stride: 0 };
}
// the flute when nobody is playing it: up in Kanha's hand, across to Radha, up in hers, behind her back, back to him
function fluteAt(td, AK, AR) {
  if (td < LOWER) return null;
  if (td < HAND[0]) return { p: AK.handR, rot: -1.2 };
  if (td < HAND[1]) { const u = sm(seg(td, ...HAND)); return { p: v2.lerp(AK.handR, AR.handL, u), rot: lerp(-1.2, -.15, u) }; }
  if (td < LIPS) return { p: AR.handL, rot: -.15 };
  if (td < DOWN) return null;
  if (td < HIDE) return { p: AR.handR, rot: -1.2, sparkle: true };
  if (td < BACK[0]) return { p: [RX + 30, GROUND - 96], rot: -.2, behind: true };
  if (td < BACK[1]) { const u = sm(seg(td, ...BACK)); return { p: v2.lerp(AR.handL, AK.handR, u), rot: lerp(-.15, -1.2, u) }; }
  if (td < PLAY2) return { p: AK.handR, rot: -1.2 };
  return null;
}

function shadow(c, x, y, w, a = .22) {
  if (a <= .01) return;
  c.save(); c.translate(x, y); c.scale(1, .2); const g = c.createRadialGradient(0, 0, 0, 0, 0, w);
  g.addColorStop(0, `rgba(150,90,110,${a})`); g.addColorStop(1, 'rgba(150,90,110,0)'); c.fillStyle = g; c.fillRect(-w, -w, 2 * w, 2 * w); c.restore();
}
function hand(c, txt, x, y, col, age, size = 74) {
  const k = popK(age); if (k <= .01) return;
  const d = Math.floor(celHold(T) * 10), j = i => (hash(d * 3.7 + i + txt.length) - .5);
  c.save(); c.translate(x + j(1) * 3, y + j(2) * 3); c.rotate(j(3) * .02); c.scale(k, k);
  c.font = `700 ${size}px Kalam`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineJoin = 'round'; c.strokeStyle = '#FFF8EE'; c.lineWidth = 16; c.strokeText(txt, 0, 0);
  c.fillStyle = col; c.fillText(txt, 0, 0); c.restore();
}
// PWEEEP!: a wobbly, squashed word over her
function bigWord(c, txt, x, y, age, life, fill, rot = -.08, size = 112) {
  if (age < 0 || age > life) return;
  const k = popK(age) * (1 + .4 * Math.exp(-age * 8)), a = 1 - seg(age, life - .3, life), d = Math.floor(celHold(T) * 10);
  c.save(); c.globalAlpha *= a; c.translate(x + (hash(d) - .5) * 14, y + (hash(d + 3) - .5) * 14); c.rotate(rot + (hash(d + 5) - .5) * .1); c.scale(k * (1 + .12 * Math.sin(age * 40)), k);
  c.font = `700 ${size}px Kalam`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.strokeStyle = CEL.ink; c.lineWidth = 26; c.strokeText(txt, 0, 0);
  c.strokeStyle = '#FFF8EE'; c.lineWidth = 15; c.strokeText(txt, 0, 0);
  c.fillStyle = fill; c.fillText(txt, 0, 0); c.restore();
}
// notes floating off a flute's far end, every `gap` s while it plays (sweet: round notes drifting up; sour: crooked, jumping)
const NOTE_COLS = ['#5B8FE0', '#F0507E', '#F2B52E', '#3FA45E'];
function notes(c, td, t0, t1, P, sour = false) {
  if (!P) return;
  const gap = sour ? .12 : .42, life = sour ? .9 : 2.4;
  for (let s0 = t0; s0 < t1; s0 += gap) {
    const u = td - s0; if (u < 0 || u > life) continue;
    const i = Math.round((s0 - t0) / gap), sd = i % 2 ? 1 : -1;
    if (sour) {
      const x = P[0] - (sd > 0 ? 60 + 260 * u : 20 + 120 * u) + (hash(i) - .5) * 50, y = P[1] - 40 - 320 * u + 240 * u * u;
      celNote(c, x, y, 26 * popK(u), { kind: 1 + (i % 2), col: '#9A8FB0', rot: sd * (.6 + u * 3), a: 1 - seg(u, .6, .9) });
    } else {
      const x = P[0] - 30 - u * 60 + Math.sin(u * 3 + i) * 34, y = P[1] - 60 - u * 230;
      celNote(c, x, y, (22 + (i % 3) * 4) * popK(u), { kind: 1 + (i % 3 === 1), col: NOTE_COLS[i % 4], rot: Math.sin(u * 4 + i) * .3, a: 1 - seg(u, 1.8, 2.4) });
    }
  }
}

SHOTS.push({ a: 0, b: DUR + 1, draw(c, t) {
  c.fillStyle = '#FFF8EE'; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(560, 1150, 0, 560, 1150, 720); g.addColorStop(0, 'rgba(255,214,228,.42)'); g.addColorStop(1, 'rgba(255,214,228,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const K = celKeys(t, KANHA), R = celKeys(t, RADHA), CF = celKeys(t, CALF), td = K.td;
  // a gentle sway while he plays
  if (K.flute === 'play') { K.lean = (K.lean || 0) + Math.sin(td * 2.4) * .035; K.head = (K.head || 0) + Math.sin(td * 2.4 - .6) * .03; }
  const cp = calfAt(td); Object.assign(CF, { walk: cp.walk, stride: cp.stride });
  if (td >= TROT[1] && td < TROT[1] + .3) CF.land = Math.min(CF.land, td - TROT[1]);

  shadow(c, KX, GROUND + 4, 150); shadow(c, RX, GROUND + 4, 150); shadow(c, cp.x + 10, GROUND + 4, 170, .2);
  const behind = td >= HIDE && td < BACK[0];
  let F = null;
  // the calf behind the kids: behind Kanha at the start and as it trots past him, tucked in at Radha's side after
  const AC = celCalf(c, cp.x, GROUND, CS, CF);
  const AK = celKanha(c, KX, GROUND, KS, K);
  // the flute hidden behind her back (drawn before her: its tassel end peeks out)
  if (behind) { celBegin(td); CEL.n = 60; celFlute(c, RX + 40, GROUND - 100, FL, -.25, td); }
  const AR = celRadha(c, RX, GROUND, KS, R);
  F = fluteAt(td, AK, AR);
  if (F && !F.behind) {
    celBegin(td); CEL.n = 60;
    celFlute(c, F.p[0], F.p[1] + 4, FL, F.rot, td);
    celOval(c, F.p[0], F.p[1], 19, 17, (td > HAND[0] + (HAND[1] - HAND[0]) / 2 && td < BACK[0] + (BACK[1] - BACK[0]) / 2 ? CEL_RADHA : CEL_KANHA).skin, { w: 4 });   // the fist round it
  }
  if (F && F.sparkle && td < DOWN + .5) { const u = (td - DOWN) / .5; celSparkle(c, F.p[0] + 60, F.p[1] - FL * .55, 28 * Math.sin(u * Math.PI), { rot: u * 2 }); }

  // the music: sweet notes off his flute, sour ones off hers
  notes(c, td, 0, LOWER - .3, AK.fluteEnd && K.flute === 'play' ? AK.fluteEnd : null);
  if (td < LOWER + 2.4 && td >= LOWER) notes(c, td, 0, LOWER - .3, [KX - 180, GROUND - 150]);   // the last ones drift away
  notes(c, td, PLAY2 + .1, 99, K.flute === 'play' ? AK.fluteEnd : null);
  notes(c, td, SQUEAK, SQUEAK + .6, [RX - 180, GROUND - 140], true);
  bigWord(c, 'PWEEEP!', 690, 760, td - SQUEAK, 1.1, '#F0507E');

  // marks: the calf's "!" at the squeak, Kanha's "?!" as it trots off, his "!" when she hides it; sweat
  if (td >= SQUEAK + .05 && td < CALF_SEE + .2) celMark(c, AC.top[0] + 70, AC.top[1] - 40, popK(td - SQUEAK) * .7, '!');
  if (td >= 9.3 && td < 10.0) celMark(c, AK.top[0] + 120, AK.top[1] + 70, popK(td - 9.3) * .85, '!?');
  if (td >= HIDE + .15 && td < 17.0) celMark(c, AK.top[0] + 120, AK.top[1] + 70, popK(td - HIDE - .15) * .85, '!');
  // hearts: off the calf while it is spellbound, round it as it nuzzles Radha, from Radha at the end
  const hearts = (x, y, t0, t1, gap, spread, big = 30) => { for (let s0 = t0; s0 < t1; s0 += gap) { const u = td - s0; if (u < 0 || u > 2.2) continue; const i = Math.round((s0 - t0) / gap), sd = i % 2 ? 1 : -1; celHeart(c, x + sd * (spread + (i % 3) * 18) + Math.sin(u * 4 + i) * 12, y - u * 110, (big + (i % 2) * 8) * popK(u), { rot: sd * .2, a: 1 - seg(u, 1.6, 2.2) }); } };
  hearts(AC.head[0] - 45, AC.head[1] - 70, -1.2, LOWER - .4, .55, 40, 22);
  hearts(AC.head[0] - 30, AC.head[1] - 60, TROT[1], 13.2, .6, 40, 20);
  hearts(AC.head[0] - 30, AC.head[1] - 70, PLAY2 + .3, 99, .6, 40, 22);
  hearts(AR.head[0], AR.head[1] - 120, SWOON + .1, 99, .45, 150, 30);
  // sparkles round the calf's ears popping up
  if (td >= SQUEAK + .05 && td < SQUEAK + .45) { const u = (td - SQUEAK - .05) / .4; for (const sd of [-1, 1]) celSparkle(c, AC.head[0] + sd * 90, AC.head[1] - 90, 22 * Math.sin(u * Math.PI), { rot: u * 2 * sd }); }
  if (td >= TROT[1] && td < TROT[1] + .35) celPuff(c, cp.x - 40, GROUND - 4, 50, 1 - (td - TROT[1]) / .35);
  if (td >= TROT[0] && td < TROT[1]) { const u = (td - TROT[0]) % .3 / .3; celPuff(c, cp.x - 80 - u * 40, GROUND - 4, 26, (1 - u) * .8); }

  // the lines
  for (const [a, b, who, Ls, dl, x, size = 74, y0 = 452] of LINES) {
    if (t < a || t >= b) continue;
    Ls.forEach((s, i) => hand(c, s, x, y0 + i * size * 1.05 - (Ls.length === 1 ? -36 : 0), INK[who], t - a - (dl ? dl[i] : 0) + (a < 0 ? 9 : 0), size));
  }
  text(c, '@therishikatha', 540, 1560, '600 30px Poppins', 'rgba(150,100,120,.5)');
} });
LOOK.bloom = 0; LOOK.vignette = 0; LOOK.grain = .02;
