// kvr_mango.js: "Kanha vs Radha" #10, The mango swap (Cel style; STORYBOARD.md). A follower's story idea (Shivangi Singh,
// @thebrowngirl_ss), her ending kept. Noon under a mango tree: two mangoes on a banana leaf on a rock between the kids, a
// HUGE one in front of Radha and a tiny one in front of Kanha, who plays his flute with his eyes shut. "His mango… is SO
// tiny…" She spins the leaf: the big one is his. She whistles, innocent. He sees it, and the same trick: "Radhe, look! A
// PEACOCK!" Spin. Then a spinning war ("YOU take it!" "No, YOU!") until the leaf whirls on its own and both go dizzy. He
// turns it to her, slowly: "The BIG one is for YOU, Radhe." She tears up ("Kanha…"), both close their eyes, hearts… and a
// calf tiptoes in behind them and eats both mangoes. Puffed cheeks, innocent eyes: "…moo?" Gulp, ptoo, ptoo: two clean
// seeds land on the leaf, one each. "Now they're the SAME size!" and all three laugh.
// The kids and the calf are held on threes (celKeys); the leaf spins at the full frame rate; marks and hearts boil.
const GROUND = 1470, KS = 1, KX = 232, RS = 1, RX = 792, CX = 512, ROCK_S = .95, LEAF_S = 1.0;
const INK = { k: '#2F5FC4', r: '#D23A78', c: '#A0602E' };
const BIG = 58, SMALL = 26, SEED = 40;
// beats
const SPIN1 = [3.5, 4.0], WHISTLE = 4.1, SEES = 5.0, PEACOCK = 6.9, SPIN2 = [7.7, 8.2], PLAY2 = 8.35, BACK = 8.8;
const WAR = [9.6, 10.0, 10.35, 10.65, 10.9, 11.1, 11.28], FREE = [11.45, 12.9], DIZZY = [11.9, 13.1], GIVE = [14.0, 15.2];
const TEARS = 16.9, BLISS = 18.0, CALF = [17.6, 19.4], WINK = 19.5, DIP = 19.75, CHOMP = [20.0, 20.45], OPEN = 21.0, SEE = 21.2, TURN = 21.7;
const GULP = 23.3, PTOO = [23.6, 23.9], LAND = .25, LAUGH = 25.4;
// [from, to, who (or one per line), lines, delays (s after `from`), x, sizes]
const LINES = [
  [-1, 3.4, 'r', ['His mango…', 'is SO tiny…'], [0, 1.0], 520, [84, 108]],
  [6.0, 9.2, 'k', ['Radhe, look!', 'A PEACOCK!'], [0, .9], 520, [84, 120]],
  [9.6, 12.9, ['r', 'k'], ['YOU take it!', 'No, YOU!'], [0, 1.1], 520, [100, 100]],
  [13.6, 17.0, 'k', ['The BIG one', 'is for YOU, Radhe.'], [0, 1.0], 520, [100, 84]],
  [17.0, 19.4, 'r', ['Kanha…'], [0], 520, [116]],
  [21.9, 23.3, 'c', ['…moo?'], [0], 520, [110]],
  [24.3, 99, 'r', ["Now they're", 'the SAME size!'], [0, .9], 520, [84, 116]],
];
const sm = x => (x = clamp(x), x * x * (3 - 2 * x));

// the leaf's turn: half a turn per swap, the war's slaps, the free spin (three more turns, slowing), his slow gift
const SPINS = [[...SPIN1, 1], [...SPIN2, 1], ...WAR.map(w => [w, w + .24, 1]), [...FREE, 6, 'out'], [...GIVE, 1]];
function theta(t) { let th = 0; for (const [a, b, n, kind] of SPINS) { const u = seg(t, a, b); th += Math.PI * n * (kind === 'out' ? 1 - Math.pow(1 - u, 2.4) : sm(u)); } return th; }

// Kanha: playing, sees the big one, the peacock trick, playing again (innocent), the war, dizzy, the gift, bliss, the calf, laughing
const K0 = { sit: 1, hip: [0, -58], lean: -.05, head: -.12, hL: [-120, -120], hR: [-28, -164], eL: [-1, .3], eR: [1, .5], handL: 'open', handR: 'open', flute: 'play',
  eyes: 'closed', look: [-1, 0], lid: 0, brow: .3, browR: .3, tilt: .2, mouth: 'smile', blush: .5, sweat: 0, talk: 0, hop: 0, squash: 0 };
const LAP_K = { hL: [-80, -40], hR: [80, -40], eL: [-1, -.4], eR: [1, -.4] };
const PLAYK = []; for (let i = 0; i < 6; i++) PLAYK.push([.5 + i * .7, { head: i % 2 ? -.16 : -.07, lean: i % 2 ? -.07 : -.03, tr: .3 }]);
const WARK = [];
WAR.forEach((w, i) => { if (i % 2) WARK.push([w, { hR: [132, -64], eR: [1, .2], lean: .2, head: .06, eyes: 'open', lid: .15, tilt: -1, brow: -.3, browR: -.3, mouth: 'grin', tr: .07 }], [w + .16, { hR: [96, -118], lean: .08, tr: .07 }]); });
const DIZK = []; for (let i = 0; i < 6; i++) DIZK.push([DIZZY[0] + i * .2, { head: i % 2 ? -.12 : .12, lean: i % 2 ? -.05 : .05, tr: .1 }]);
const LAUGHK = []; for (let i = 0; i < 7; i++) LAUGHK.push([LAUGH + .2 + i * .26, { head: i % 2 ? -.1 : -.02, hop: i % 2 ? 0 : 10, tr: .1 }]);
const KANHA = [
  [0, K0],
  ...PLAYK,
  [4.7, { flute: 'tuck', ...LAP_K, eyes: 'open', look: [.5, .8], mouth: 'o', head: .04, lean: 0, brow: .2, browR: .2, tilt: 0, tr: .15 }],   // the music stops
  [SEES, { eyes: 'wide', mouth: 'o', hop: 12, brow: .9, browR: .9, tilt: .5, tr: .06 }],   // the big one is in front of HIM
  [5.25, { hop: 0, tr: .08 }],
  [5.4, { eyes: 'open', look: [1, 0], lid: .3, mouth: 'flat', brow: 0, browR: .5, tilt: 0, tr: .15 }],   // …her?
  [5.8, { eyes: 'closed', mouth: 'smug', brow: .5, browR: .5, head: .08, blush: .7, tr: .15 }],   // two can play this game
  [6.0, { eyes: 'open', look: [1, -.2], lid: 0, mouth: 'grin', talk: 1, tr: .12 }],   // "Radhe, look!"
  [PEACOCK - .1, { hR: [158, -222], eR: [1, .7], handR: 'point', eyes: 'sparkle', look: [1, -1], head: .1, lean: .05, tr: .12 }],   // "A PEACOCK!"
  [7.5, { talk: 0, eyes: 'open', look: [.4, .7], mouth: 'smug', tr: .1 }],
  [SPIN2[0], { hR: [134, -66], eR: [1, .2], handR: 'open', lean: .2, head: .05, mouth: 'cat', tr: .1 }],   // spin!
  [SPIN2[0] + .3, { hR: [104, -52], lean: .14, tr: .1 }],
  [PLAY2, { ...K0, land: 0, eyes: 'closed', head: -.12, blush: .7, tr: .12 }],   // innocent, playing again
  [8.9, { head: -.07, tr: .3 }],
  [9.35, { eyes: ['closed', 'open'], look: [1, 0], tr: .08 }],   // one eye peeks
  [WAR[0] - .05, { flute: 'tuck', ...LAP_K, hR: [96, -118], eR: [1, .4], eyes: 'open', lid: .2, look: [.6, .6], mouth: 'pout', tilt: -.8, brow: -.2, browR: -.2, lean: .05, head: 0, tr: .12 }],
  ...WARK,
  [10.7, { talk: 1 }],   // "No, YOU!"
  [11.35, { talk: 0 }],
  [FREE[0] + .05, { hR: [150, -150], eR: [1, .7], eyes: 'wide', look: [.6, .7], mouth: 'o', tilt: .5, brow: .8, browR: .8, lean: -.04, tr: .1 }],   // it spins on its own!
  [DIZZY[0], { eyes: 'dizzy', mouth: 'wobble', ...LAP_K, tilt: .6, blush: .6 }],
  ...DIZK,
  [13.15, { eyes: 'squeeze', head: .1, lean: 0, mouth: 'flat', tr: .08 }], [13.3, { head: -.1, tr: .08 }],   // shakes it off
  [13.45, { eyes: 'open', look: [.6, .7], head: 0, mouth: 'o', tilt: 0, brow: .3, browR: .3, tr: .1 }],   // the big one is his…
  [13.75, { eyes: 'happy', look: [1, 0], mouth: 'smile', blush: .9, head: .12, tilt: .4, talk: 1, tr: .25 }],   // "The BIG one…"
  [GIVE[0] - .1, { hR: [134, -66], eR: [1, .2], lean: .14, tr: .2 }],   // turns it to her, slowly, with one hand
  [GIVE[1] - .1, { hR: [104, -50], lean: .1, tr: .9 }],
  [15.5, { ...LAP_K, lean: .02, tr: .25 }],
  [16.3, { talk: 0, mouth: 'smile' }],
  [BLISS, { eyes: 'closed', mouth: 'smile', blush: 1, head: .14, tilt: .3, tr: .3 }],   // both shut their eyes…
  [19.0, { head: .08, tr: .5 }], [20.0, { head: .14, tr: .5 }],
  [OPEN, { eyes: 'open', look: [.4, .8], head: .04, mouth: 'smile', tr: .1 }],
  [SEE, { eyes: 'wide', mouth: 'o', hop: 12, brow: .9, browR: .9, tilt: .6, blush: .5, tr: .06 }],   // empty!
  [21.45, { hop: 0, tr: .08 }],
  [TURN, { eyes: 'open', look: [1, .4], lid: .35, mouth: 'flat', brow: 0, browR: .5, tilt: 0, head: .06, tr: .3 }],   // …YOU.
  [22.6, { lid: .6, sweat: .9, tr: .3 }],
  [PTOO[1] + LAND, { eyes: 'wide', lid: 0, look: [.4, .8], mouth: 'o', sweat: 0, brow: .8, browR: .8, tr: .08 }],   // a seed on his side
  [24.6, { eyes: 'open', lid: .3, look: [1, 0], mouth: 'flat', brow: 0, browR: .4, tr: .2 }],
  [LAUGH, { eyes: 'happy', mouth: 'grin', head: -.06, hL: [-56, -70], hR: [56, -70], eL: [-1, -.2], eR: [1, -.2], blush: 1, brow: .5, browR: .5, tilt: .3, tr: .1 }],   // laughing
  ...LAUGHK,
];

// Radha: eyeing the mangoes, the spin, whistling, the peacock, "?!", the war, dizzy, the gift, tears, bliss, the calf, "Now they're the SAME size!"
const R0 = { sit: 1, hip: [0, -58], lean: 0, head: 0, hL: [-52, -40], hR: [52, -40], eL: [-1, -.4], eR: [1, -.4], handL: 'open', handR: 'open',
  eyes: 'open', look: [-.5, .7], lid: .1, brow: .3, browR: .3, tilt: .7, mouth: 'pout', blush: .5, sweat: 0, talk: 0, hop: 0, squash: 0, cry: 0 };
const LAP_R = { hL: [-52, -40], hR: [52, -40], eL: [-1, -.4], eR: [1, -.4] };
const WARR = [];
WAR.forEach((w, i) => { if (!(i % 2)) WARR.push([w, { hL: [-132, -64], eL: [-1, .2], lean: -.2, head: -.06, eyes: 'open', lid: .15, tilt: -1, brow: -.3, browR: -.3, mouth: 'grin', tr: .07 }], [w + .16, { hL: [-96, -118], lean: -.08, tr: .07 }]); });
const DIZR = []; for (let i = 0; i < 6; i++) DIZR.push([DIZZY[0] + .1 + i * .2, { head: i % 2 ? .12 : -.12, lean: i % 2 ? .05 : -.05, tr: .1 }]);
const LAUGHR = []; for (let i = 0; i < 7; i++) LAUGHR.push([LAUGH + .1 + i * .26, { head: i % 2 ? .1 : .02, hop: i % 2 ? 0 : 10, tr: .1 }]);
const RADHA = [
  [0, R0],
  [.2, { talk: 1 }],   // "His mango…" (a whisper)
  [.85, { talk: 0 }],
  [1.15, { look: [-1, -.1], lid: .3, tr: .2 }],   // he's not looking
  [1.2, { talk: 1 }],   // "…is SO tiny…"
  [2.2, { talk: 0, look: [-.5, .7], lid: 0, eyes: 'sparkle', mouth: 'cat', tilt: .3, tr: .2 }],   // an idea
  [3.15, { hL: [-132, -66], eL: [-1, .2], lean: -.16, head: -.05, eyes: 'open', mouth: 'cat', tr: .15 }],   // a hand on the leaf…
  [SPIN1[0] + .1, { eyes: 'squeeze', tr: .06 }],
  [SPIN1[0] + .3, { hL: [-100, -50], lean: -.12, tr: .1 }],   // …and spin
  [WHISTLE, { ...LAP_R, lean: 0, head: .1, eyes: 'closed', mouth: 'o', look: [0, -1], brow: .6, browR: .6, tilt: 0, blush: .8, tr: .12 }],   // la la la
  [5.0, { head: .04, tr: .4 }], [5.6, { head: .12, tr: .4 }],
  [6.05, { eyes: 'open', look: [-1, 0], mouth: 'smile', head: 0, tr: .15 }],
  [PEACOCK + .05, { eyes: 'sparkle', look: [1, -1], head: .16, mouth: 'o', hL: [-30, -140], hR: [30, -140], eL: [-1, .7], eR: [1, .7], blush: .9, tr: .15 }],   // where?!
  [7.9, { head: .2, look: [1, -.7], tr: .4 }],
  [BACK, { ...LAP_R, eyes: 'open', look: [-.4, .8], head: 0, mouth: 'o', blush: .5, tr: .15 }],
  [8.95, { eyes: 'wide', brow: .9, browR: .9, tilt: .5, hop: 10, tr: .06 }],   // ?!
  [9.15, { hop: 0, tr: .08 }],
  [9.3, { eyes: 'open', lid: .5, look: [-1, 0], tilt: -1, brow: -.2, browR: -.2, mouth: 'pout', tr: .12 }],   // you.
  [WAR[0] - .1, { talk: 1, hL: [-96, -118], eL: [-1, .4], tr: .08 }],   // "YOU take it!"
  ...WARR,
  [10.4, { talk: 0 }],
  [FREE[0] + .05, { hL: [-150, -150], eL: [-1, .7], eyes: 'wide', look: [-.6, .7], mouth: 'o', tilt: .5, brow: .8, browR: .8, lean: .04, tr: .1 }],
  [DIZZY[0] + .1, { eyes: 'dizzy', mouth: 'wobble', ...LAP_R, tilt: .6, blush: .6 }],
  ...DIZR,
  [13.2, { eyes: 'squeeze', head: -.1, lean: 0, mouth: 'flat', tr: .08 }], [13.35, { head: .1, tr: .08 }],
  [13.5, { eyes: 'open', look: [-1, 0], lid: 0, head: 0, mouth: 'o', tilt: .3, brow: .4, browR: .4, tr: .1 }],   // listening
  [GIVE[0] + .3, { look: [-.3, .8], tr: .2 }],   // it's coming to her…
  [GIVE[1], { eyes: 'wide', look: [-.3, .8], mouth: 'o', brow: .9, browR: .9, tr: .1 }],
  [15.5, { eyes: 'sparkle', look: [-1, 0], mouth: 'wobble', blush: 1, tilt: .9, cry: .15, tr: .2 }],
  [TEARS, { hL: [-40, -150], hR: [40, -150], eL: [-1, .7], eR: [1, .7], cry: .55, talk: 1, head: -.05, tr: .2 }],   // "Kanha…"
  [17.6, { talk: 0, mouth: 'wobble' }],
  [BLISS, { eyes: 'happy', mouth: 'smile', cry: .35, head: -.14, tilt: .4, hL: [-22, -108], hR: [22, -108], eL: [-1, .3], eR: [1, .3], tr: .3 }],
  [19.0, { head: -.08, tr: .5 }], [20.0, { head: -.14, tr: .5 }],
  [OPEN, { eyes: 'open', look: [-.4, .8], cry: 0, head: -.04, ...LAP_R, tr: .1 }],
  [SEE + .05, { eyes: 'wide', mouth: 'o', hop: 12, brow: .9, browR: .9, tilt: .6, tr: .06 }],
  [21.5, { hop: 0, tr: .08 }],
  [TURN + .1, { eyes: 'open', look: [-1, .4], lid: .35, mouth: 'flat', brow: .4, browR: 0, tilt: 0, head: -.06, tr: .3 }],
  [22.6, { lid: .6, tr: .3 }],
  [PTOO[0] + LAND, { eyes: 'wide', lid: 0, look: [-.4, .8], mouth: 'o', brow: .8, browR: .8, tr: .08 }],
  [24.3, { eyes: 'open', lid: .45, look: [-.4, .8], mouth: 'flat', brow: .2, browR: .6, talk: 1, hL: [-140, -80], eL: [-1, .2], handL: 'point', tr: .15 }],   // "Now they're…
  [24.9, { talk: 0 }],
  [25.2, { talk: 1, look: [-1, 0], tr: .1 }],   // …the SAME size!"
  [LAUGH, { talk: 0, eyes: 'happy', mouth: 'grin', head: .06, ...LAP_R, hR: [40, -120], eR: [1, .7], handL: 'open', blush: 1, brow: .5, browR: .5, tilt: .3, lid: 0, tr: .1 }],
  ...LAUGHR,
];

// the calf: off frame, tiptoeing in behind her, a wink at us, chomp, chomp, chewing, innocent, gulp, ptoo, ptoo, laughing
const C0 = { dir: -1, eyes: 'sparkle', look: [-1, .4], lid: 0, brow: .3, browR: .3, tilt: .2, mouth: 'cat', blush: .6, ears: .8, wag: .8, head: 0, hx: 0, hy: 0, hop: 0, lean: 0 };
const CHEW = []; for (let i = 0; i < 4; i++) CHEW.push([20.85 + i * .2, { head: i % 2 ? -.06 : .06, hy: i % 2 ? 0 : 4, tr: .08 }]);
const LAUGHC = []; for (let i = 0; i < 6; i++) LAUGHC.push([LAUGH + .3 + i * .3, { hop: i % 2 ? 0 : 14, head: i % 2 ? .08 : -.04, tr: .1 }]);
const CALFK = [
  [0, C0],
  [WINK, { eyes: ['closed', 'open'], look: [0, 0], mouth: 'cat', head: .12, blush: .9, tr: .12 }],   // to us: shh
  [DIP, { eyes: 'sparkle', look: [0, 1], mouth: 'open', hy: 46, head: -.15, hx: -30, tr: .12 }],
  [CHOMP[0], { mouth: 'puff', hy: 40, hx: -40, head: -.1, eyes: 'squeeze', tr: .06 }],   // CHOMP (the big one)
  [CHOMP[0] + .2, { mouth: 'open', hx: 34, head: .12, eyes: 'sparkle', tr: .08 }],
  [CHOMP[1], { mouth: 'puff', hx: 30, hy: 42, eyes: 'squeeze', tr: .06 }],   // CHOMP (the small one)
  [20.75, { hy: 0, hx: 0, head: 0, eyes: 'happy', tr: .12 }],
  ...CHEW,
  [TURN, { eyes: 'puppy', look: [0, 0], head: .08, blush: .9, tr: .15 }],   // who, me?
  [22.6, { head: -.06, tr: .4 }],
  [GULP, { mouth: 'o', head: -.14, hy: -10, eyes: 'squeeze', tr: .08 }],   // gulp
  [GULP + .15, { mouth: 'smile', hy: 0, head: 0, eyes: 'happy', tr: .08 }],
  [PTOO[0], { mouth: 'o', head: .14, hx: 16, eyes: 'squeeze', tr: .06 }], [PTOO[0] + .12, { mouth: 'smile', head: 0, hx: 0, eyes: 'happy', tr: .08 }],   // ptoo
  [PTOO[1], { mouth: 'o', head: -.14, hx: -16, eyes: 'squeeze', tr: .06 }], [PTOO[1] + .12, { mouth: 'cat', head: 0, hx: 0, eyes: 'happy', tr: .08 }],   // ptoo
  [24.6, { eyes: 'closed', mouth: 'cat', blush: 1, head: .06, tr: .2 }],   // all fair now
  [LAUGH + .2, { eyes: 'happy', mouth: 'open', wag: 1.2, tr: .1 }],
  ...LAUGHC,
];
const CALF_S = 1.1, CALF_X = CX + 104 * CALF_S, CALF_Y = GROUND - 66;
function calfX(td) { return td < CALF[0] ? 1560 : lerp(1560, CALF_X, sm(seg(td, ...CALF))); }

function shadow(c, x, y, w, a = .22) {
  if (a <= .01) return;
  c.save(); c.translate(x, y); c.scale(1, .2); const g = c.createRadialGradient(0, 0, 0, 0, 0, w);
  g.addColorStop(0, `rgba(110,120,80,${a})`); g.addColorStop(1, 'rgba(110,120,80,0)'); c.fillStyle = g; c.fillRect(-w, -w, 2 * w, 2 * w); c.restore();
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
// a sound word (CHOMP!, ptoo!) popping out, tilted, then fading
function word(c, txt, x, y, age, life, col, rot = 0, size = 80) {
  if (age < 0 || age > life) return;
  const k = popK(age) * (1 + age * .15), a = 1 - seg(age, life - .25, life);
  c.save(); c.translate(x, y - age * 40); c.rotate(rot); c.scale(k, k); c.globalAlpha *= a;
  c.font = `700 ${size}px Kalam`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.strokeStyle = CEL.ink; c.lineWidth = 14; c.strokeText(txt, 0, 0); c.strokeStyle = '#FFF8EE'; c.lineWidth = 7; c.strokeText(txt, 0, 0);
  c.fillStyle = col; c.fillText(txt, 0, 0); c.restore();
}

const FRUIT = [[-880, -900, 30], [-700, -960, 24], [-120, -930, 28]];
const CROWN = [[-900, -1250, 240], [-600, -1300, 280], [-300, -1290, 280], [0, -1240, 240], [-760, -1080, 180], [-450, -1110, 220], [-150, -1100, 210], [120, -1080, 150]];
const TREE = { x: 1010, y: 1300, s: 1 };

SHOTS.push({ a: 0, b: DUR + 1, draw(c, t) {
  c.fillStyle = '#FFF8EE'; c.fillRect(0, 0, W, H);
  let g = c.createRadialGradient(CX, 1560, 0, CX, 1560, 820); g.addColorStop(0, 'rgba(206,234,186,.75)'); g.addColorStop(1, 'rgba(206,234,186,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const K = celKeys(t, KANHA), R = celKeys(t, RADHA), CF = celKeys(t, CALFK), td = K.td;
  celBegin(td); CEL.n = 80;
  celMangoTree(c, TREE.x, TREE.y, TREE.s, td, { fruit: FRUIT, crown: CROWN, h: 1.25 });
  shadow(c, TREE.x, TREE.y + 4, 120, .2);

  // the calf, behind the kids and the rock
  const cx = calfX(td), walking = td >= CALF[0] && td < CALF[1];
  let AC = null;
  if (cx < 1400) {
    shadow(c, cx - 10, CALF_Y + 4, 140, .18);
    AC = celCalf(c, cx, CALF_Y, CALF_S, { ...CF, walk: walking ? (1560 - cx) / 34 : 0, stride: walking ? .7 : 0, hop: (CF.hop || 0) + (walking ? Math.abs(Math.sin((1560 - cx) / 34)) * 6 : 0) });
  }

  // the rock and the leaf on it
  shadow(c, CX, GROUND + 4, 220, .26);
  celBegin(td); CEL.n = 90;
  const top = celRock(c, CX, GROUND, ROCK_S), th = theta(t), dth = Math.abs(theta(t + .034) - th) / .034;
  const blur = clamp((dth - 9) / 10);
  const LP = celLeafPlate(c, top[0], top[1] + 4, LEAF_S, th, { end: 92, blur });

  // the kids
  shadow(c, KX, GROUND + 4, 200, .22 * (1 - Math.min(1, (K.hop || 0) / 120)));
  shadow(c, RX, GROUND + 4, 220, .22);
  const AK = celKanha(c, KX, GROUND, KS, K), AR = celRadha(c, RX, GROUND, RS, R);

  // the mangoes on the leaf (the big one at end a, the tiny one at end b), then the seeds; the far one first
  celBegin(td); CEL.n = 120;
  const eaten = i => td >= CHOMP[i] - .12;
  const fruitAt = (E, r, k = 1) => [E[0], E[1] - r * .78 * k];
  const items = [];
  if (!eaten(0)) items.push([LP.a, BIG, 'm']);
  if (!eaten(1)) items.push([LP.b, SMALL, 'm']);
  items.sort((p, q) => p[0][2] - q[0][2]);
  if (blur > .05) for (const [E, r] of items) for (let j = 1; j <= 3; j++) {   // ghosts while it whirls
    const thj = th - j * .22 * Math.sign(theta(t + .034) - th), u = E === LP.a ? 92 : -92, gx = top[0] + Math.cos(thj) * u * LEAF_S, gy = top[1] + 4 + Math.sin(thj) * u * LEAF_S * .3;
    c.save(); c.globalAlpha = .28 * blur / j; celMango(c, gx, gy - r * .78, r, { leaf: false }); c.restore();
  }
  for (const [E, r] of items) { const k = 1 + .07 * E[2]; const p = fruitAt(E, r, k); celMango(c, p[0], p[1], r * k, { rot: r === BIG ? .32 : -.28 }); }
  // a mango flying into the calf's mouth
  if (AC) for (const [i, E, r] of [[0, LP.a, BIG], [1, LP.b, SMALL]]) {
    const u = seg(td, CHOMP[i] - .12, CHOMP[i]); if (u <= 0 || u >= 1) continue;
    const p = fruitAt(E, r); celMango(c, lerp(p[0], AC.mouth[0], u), lerp(p[1], AC.mouth[1], u) - Math.sin(u * Math.PI) * 40, r * (1 - u * .8), { rot: .3 + u * 2 });
  }
  // the seeds: spat out of its mouth onto the leaf, one at each end (the same size)
  if (AC) for (const [i, E] of [[0, LP.a], [1, LP.b]]) {
    const u = seg(td, PTOO[i], PTOO[i] + LAND); if (u <= 0) continue;
    const p = [E[0], E[1] - SEED * .45], q = sm(u);
    celMangoSeed(c, lerp(AC.mouth[0], p[0], q), lerp(AC.mouth[1], p[1], q) - Math.sin(u * Math.PI) * 130, SEED * lerp(.6, 1, q), { rot: u < 1 ? u * 9 : (i ? .4 : -.4), flat: q * .3 });
    if (u >= 1) { const age = td - PTOO[i] - LAND; if (age < .5) celPuff(c, p[0], E[1] + 6, 30, 1 - age * 2); }
  }

  // notes off the flute while he plays; her innocent whistle
  const notes = (t0, t1, x, y, dx, col) => { for (let s0 = t0; s0 < t1; s0 += .45) { const u = td - s0; if (u < 0 || u > 1.4) continue; const i = Math.round((s0 - t0) / .45); celNote(c, x + dx * (40 + u * 120) + Math.sin(u * 5 + i) * 14, y - 30 - u * 140, 20, { kind: 1 + (i % 2), col, rot: dx * .2, a: 1 - seg(u, 1, 1.4) }); } };
  if (K.flute === 'play' && AK.fluteEnd) { notes(0, 4.6, AK.fluteEnd[0], AK.fluteEnd[1], -1, '#2F5FC4'); notes(PLAY2, WAR[0] - .1, AK.fluteEnd[0], AK.fluteEnd[1], -1, '#2F5FC4'); }
  notes(WHISTLE, 6.0, AR.mouth[0], AR.mouth[1] - 20, 1, '#D23A78');
  if (td >= WHISTLE && td < WHISTLE + .6) celSparkle(c, AR.head[0] + 130, AR.head[1] - 120, 26 * popK(td - WHISTLE) * (1 - seg(td, WHISTLE + .4, WHISTLE + .6)), { rot: .3 });
  if (td >= PLAY2 && td < PLAY2 + .6) celSparkle(c, AK.head[0] - 130, AK.head[1] - 120, 26 * popK(td - PLAY2) * (1 - seg(td, PLAY2 + .4, PLAY2 + .6)), { rot: -.3 });
  // marks
  const mark = (t0, t1, x, y, kind = '!') => { if (td >= t0 && td < t1) celMark(c, x, y, popK(td - t0) * .85, kind); };
  mark(SEES, 5.8, AK.top[0] + 150, AK.top[1] + 90);
  mark(8.95, 9.6, AR.top[0] - 150, AR.top[1] + 60, '!?');
  mark(SEE, 22.0, AK.top[0] + 150, AK.top[1] + 90); mark(SEE + .05, 22.0, AR.top[0] - 150, AR.top[1] + 60);
  // the war: puffs off the leaf, sweat drops flying; dizzy: little stars round their heads
  if (td >= WAR[0] && td < FREE[1]) for (let i = 0; i < 4; i++) { const u = (td - WAR[0] + i * .21) % .84 / .84; celPuff(c, top[0] + (i % 2 ? 1 : -1) * (180 + u * 60), top[1] + 10 - u * 50, 26, (1 - u) * .7); }
  if (td >= DIZZY[0] && td < 13.15) for (const A of [AK, AR]) for (let i = 0; i < 3; i++) { const a = td * 5 + i * TAU / 3; celSparkle(c, A.top[0] + Math.cos(a) * 120, A.top[1] + 70 + Math.sin(a) * 30, 18, { rot: a }); }
  // hearts: hers as he gives it, both in their bliss (still rising while the calf eats)
  const hearts = (x, y, t0, t1, gap, spread, big = 26) => { for (let s0 = t0; s0 < t1; s0 += gap) { const u = td - s0; if (u < 0 || u > 2.0) continue; const i = Math.round((s0 - t0) / gap), sd = i % 2 ? 1 : -1; celHeart(c, x + sd * (spread + (i % 3) * 16) + Math.sin(u * 4 + i) * 12, y - u * 110, (big + (i % 2) * 8) * popK(u), { rot: sd * .2, a: 1 - seg(u, 1.4, 2.0) }); } };
  hearts(AR.head[0], AR.head[1] - 190, 15.5, 17.0, .5, 110, 24);
  hearts(CX, AK.head[1] - 200, BLISS, OPEN - .2, .4, 70, 28);
  if (td >= LAUGH) hearts(CX, AK.head[1] - 220, LAUGH, 99, .45, 170, 26);
  // chomp, chomp: the words and juice
  if (AC) {
    for (const [i, rot] of [[0, -.15], [1, .15]]) {
      word(c, 'CHOMP!', CX + (i ? -10 : 40), i ? 870 : 790, td - CHOMP[i], .9, '#F0A21E', rot, 72);
      const u = td - CHOMP[i]; if (u > 0 && u < .6) for (let j = 0; j < 5; j++) { const a = -Math.PI / 2 + (j - 2) * .5; ellipse(c, AC.mouth[0] + Math.cos(a) * (30 + u * 260), AC.mouth[1] + Math.sin(a) * (30 + u * 200) + u * u * 500, 7 * (1 - u), 9 * (1 - u), '#FFB52E'); }
    }
    word(c, 'gulp', CX + 20, 820, td - GULP, .7, '#A0602E', .1, 56);
    word(c, 'ptoo!', CX + 60, 790, td - PTOO[0], .6, '#A0602E', -.12, 60);
    word(c, 'ptoo!', CX - 10, 870, td - PTOO[1], .6, '#A0602E', .12, 60);
    if (td >= 24.6 && td < 25.3) for (const E of [LP.a, LP.b]) celSparkle(c, E[0] + 30, E[1] - 50, 20 * popK(td - 24.6) * (1 - seg(td, 25.0, 25.3)), { rot: .3 });
  }

  // the lines
  for (const [a, b, who, Ls, dl, x, sizes] of LINES) {
    if (t < a || t >= b) continue;
    Ls.forEach((s, i) => {
      const size = sizes[i], y = 452 + (i ? sizes[0] * .55 + size * .6 : 0) + (Ls.length === 1 ? 40 : 0), age = t - a - dl[i] + (a < 0 ? 9 : 0);
      const w = hand(c, s, x, y, INK[Array.isArray(who) ? who[i] : who], age, size);
      if (a === 17.0 && age > .4) celHeart(c, x + w / 2 + 44, y - 6, 28 * popK(age - .4), { rot: .2 });
    });
  }
  text(c, '@therishikatha', 540, 1560, '600 30px Poppins', 'rgba(110,120,90,.5)');
  text(c, 'story idea: @thebrowngirl_ss', 540, 1600, '600 24px Poppins', 'rgba(110,120,90,.45)');
} });
LOOK.bloom = 0; LOOK.vignette = 0; LOOK.grain = .02;
