// kvr_brahma.js: "Kanha vs Radha" #8, Find Kanha (Cel style; STORYBOARD.md). Brahma-vimohana, Bhagavata 10.13.
// Radha's butter pot lies empty. Three gopa boys and a calf stand in a row, whistling. "Which one of you is KANHA?"
// "Not me!" "Not me!" "Not me!" "…moo." "Then WHO ate my makhan?!" They all point at each other. She squints… "Wait…
// it's ALL of you!" POOF: three Kanhas (10.13.46: the boys turn the colour of rainclouds, in yellow silk) and the calf
// winks. "Brahma hid my friends… so I BECAME them!" (10.13.17–19) while a tiny four-headed Brahma counts and goes dizzy
// (10.13.43). "Then ALL of you owe me makhan!" Three pots stack up by her; she licks her finger. Each boy carries one
// hidden clue (a feather in his turban, a flute at his waist, butter on his face, a feather behind the calf's ear) for
// the rewatch. The kids are held on threes (celKeys); marks, hearts and sparkles boil with them.
const GROUND = 1478, RS = .86, RXp = 878, POTX = 994, EMPTYX = 752;
const INK = { k: '#2F5FC4', r: '#D23A78', g: '#5E8A4E', b: '#C0641A' };
// beats
const NOTME = [3.9, 4.55, 5.2], MOO = 5.95, STOMP = 7.25, POINT = 8.7, SQUINT = 11.0, GASP = 12.2, POOF = [12.5, 12.62, 12.74, 12.86];
const BRAHMA = 15.0, OWE = 18.4, SLUMP = 19.5, PULL = 19.9, POTS = [20.5, 20.95, 21.4], LICK = 22.1;
// [from, to, who, lines, delays, x, size(s), y]
const LINES = [
  [-1, 3.7, 'r', ['Which one of you', 'is KANHA?'], [0, .7], 540, [74, 108]],
  [7.2, 10.8, 'r', ['Then WHO', 'ate my makhan?!'], [0, .7], 540, [92, 74]],
  [11.0, 14.5, 'r', ['Wait…', 'it’s ALL of you!'], [0, 1.1], 540, [74, 92]],
  [14.7, 18.2, 'k', ['Brahma hid my friends…', 'so I BECAME them!'], [0, 1.1], 540, [70, 86]],
  [18.4, 22.0, 'r', ['Then ALL of you', 'owe me makhan!'], [0, .8], 540, [74, 92]],
];
const sm = x => (x = clamp(x), x * x * (3 - 2 * x));

// the three gopas (x, palette, gopa look, clue) and the calf behind them
const GOPAS = [
  { x: 136, y: GROUND - 44, s: .7, pal: { skin: '#E9B98A', sh: '#C98E62', lt: '#F8D4AE', pit: '#7CC46A', pitSh: '#559A46', pitLt: '#A8E092', border: '#F2B52E', iris2: '#6A4024' },
    gopa: { turban: '#FF9B1E', turbanSh: '#D9731A', turbanLt: '#FFC46E', sash: '#E04A36', feather: 1 }, P: { flute: 'none' } },
  { x: 360, y: GROUND, s: .76, pal: { skin: '#C68A5E', sh: '#A2683E', lt: '#DCA678', pit: '#FFF6E6', pitSh: '#E2D2B8', pitLt: '#FFFFFF', border: '#E04A36', iris2: '#6A4024', blush: '#F07890' },
    gopa: { sash: '#3FA45E', tilak: '#E2452B' }, P: { flute: 'tuck' } },
  { x: 588, y: GROUND - 44, s: .7, pal: { skin: '#F2C69A', sh: '#D9A070', lt: '#FFE2C2', pit: '#8EC6F0', pitSh: '#5E9ED0', pitLt: '#C0E2FF', border: '#F7C744', iris2: '#6A4024' },
    gopa: { turban: '#F2578A', turbanSh: '#C23466', turbanLt: '#FF9CC0', sash: '#F7C744' }, P: { flute: 'none' }, butter: 1 },
];
const CALF = { x: 670, y: GROUND - 50, s: .52 };

// a gopa's acting: whistling innocently, "Not me!", pointing at each other, the POOF, a sheepish grin, smug, slumped, a pot
const HIPS = { hL: [-84, -36], hR: [84, -36], eL: [-1, -.4], eR: [1, -.4], handL: 'fist', handR: 'fist' };
const HIPL = { hL: [-84, -36], eL: [-1, -.4], handL: 'fist' }, HIPR = { hR: [84, -36], eR: [1, -.4], handR: 'fist' };
const DOWN = { hL: [-70, -14], hR: [70, -14], eL: [-1, -.6], eR: [1, -.6], handL: 'open', handR: 'open' };
function gopaKeys(i) {
  const lk = [[-1, -.7], [1, -.8], [-.6, -.9]][i], nm = NOTME[i], pt = POINT + i * .08, pf = POOF[i];
  const point = [{ hR: [160, -196], eR: [1, -.3], handR: 'point', ...HIPL },
    { hL: [-160, -170], eL: [-1, -.3], handL: 'point', hR: [160, -170], eR: [1, -.3], handR: 'point' },
    { hL: [-160, -196], eL: [-1, -.3], handL: 'point', ...HIPR }][i];
  const sway = []; for (let k = 0; k < 5; k++) sway.push([.5 + k * .62 + i * .17, { head: (k + i) % 2 ? .07 : -.07, tr: .25 }]);
  return [
    [0, { hip: [0, -112], lean: 0, fL: [-44, 0], fR: [44, 0], ...DOWN, eyes: 'open', look: lk, lid: .15, brow: .7, browR: .7, tilt: .3, mouth: 'o', head: 0, blush: .4, sweat: i === 2 ? .8 : 0, talk: 0, hop: 0, squash: 0, butter: 0, tr: .22 }],
    ...sway,
    [nm, { eyes: 'closed', mouth: 'open', talk: 1, head: [-.1, .1, -.06][i], hL: [-110, -150], hR: [110, -150], eL: [-1, .5], eR: [1, .5], handL: 'open', handR: 'open', hop: 10, lid: 0, tr: .1 }],   // "Not me!"
    [nm + .3, { hop: 0, tr: .1 }],
    [nm + .9, { talk: 0, eyes: 'open', look: lk, mouth: 'o', ...DOWN, head: 0, tr: .2 }],
    [STOMP + .1, { eyes: 'wide', look: [1, 0], mouth: 'o', sweat: 1, hop: 8, tr: .08 }],
    [STOMP + .35, { hop: 0, tr: .1 }],
    [pt, { ...point, eyes: 'open', look: [i === 0 ? 1 : -1, -.1], lid: .25, brow: -.4, browR: -.4, tilt: -.8, mouth: 'open', talk: 1, lean: [.1, 0, -.1][i], head: [.1, -.04, -.1][i], sweat: 0, hop: 10, tr: .12 }],   // HIM!
    [pt + .25, { hop: 0, tr: .1 }],
    [pt + .9, { talk: 0, mouth: 'pout', tr: .2 }],
    [SQUINT + .3, { ...DOWN, eyes: 'open', look: [1, 0], lid: 0, brow: .8, browR: .8, tilt: .7, mouth: 'wobble', sweat: 1, lean: 0, head: 0, tr: .2 }],   // uh-oh
    [GASP + .1, { eyes: 'wide', mouth: 'o', hop: 10, tr: .08 }], [GASP + .3, { hop: 0, tr: .1 }],
    // POOF: Kanha now (the drawing swaps under the puff): a sheepish grin, a hand behind his head
    [pf + .12, { eyes: 'happy', mouth: 'cat', sweat: 0, blush: .9, tilt: .2, brow: .5, browR: .5, hR: [130, -230], eR: [1, .7], handR: 'open', hL: [-70, -14], eL: [-1, -.6], handL: 'open', hop: 18, head: [-.08, .06, -.04][i], tr: .08 }],
    [pf + .4, { hop: 0, tr: .1 }],
    [14.7 + i * .06, { ...HIPS, eyes: 'closed', mouth: 'smug', talk: 1, head: [.08, -.06, .08][i], lean: [-.04, .03, -.03][i], blush: .6, tilt: 0, tr: .15 }],   // Brahma hid my friends…
    [15.9 + i * .06, { talk: 0 }], [15.95 + i * .06, { talk: 1, eyes: 'happy', mouth: 'grin', hop: 12, tr: .1 }], [16.2 + i * .06, { hop: 0, tr: .1 }],
    [17.5, { talk: 0, eyes: 'closed', mouth: 'smug', tr: .2 }],
    [OWE + .9, { eyes: 'wide', look: [1, 0], mouth: 'o', tr: .1 }],
    [SLUMP + i * .08, { eyes: 'squeeze', mouth: 'wobble', ...DOWN, hip: [0, -104], lean: 0, head: [.12, -.1, .1][i], sweat: 1, tilt: .9, tr: .2 }],   // …fine
    [PULL + i * .45, { eyes: 'open', look: [1, .2], mouth: 'pout', hR: [130, -70], eR: [1, .4], handR: 'open', head: .04, tr: .15 }],   // holds out a pot
    [POTS[i] + .1, { ...DOWN, mouth: 'pout', eyes: 'open', lid: .4, look: [1, 0], sweat: 0, tr: .2 }],
    [LICK + .2 + i * .1, { eyes: 'puppy', mouth: 'wobble', look: [1, -.1], lid: 0, tilt: .8, tr: .2 }],
  ];
}
const GK = GOPAS.map((g, i) => gopaKeys(i));

// Radha: cross, hands on hips; stomps; squints; gasps; "owe me makhan"; the pots; a lick
const R0 = { hip: [0, -112], lean: 0, head: -.04, ...HIPS, fL: [-44, 0], fR: [44, 0], eyes: 'open', look: [-1, 0], lid: .35, brow: -.3, browR: -.3, tilt: -.8,
  mouth: 'pout', blush: .5, sweat: 0, talk: 0, hop: 0, squash: 0, flute: 'none' };
const RADHA = [
  [0, R0],
  [.3, { talk: 1, tr: .1 }], [1.0, { talk: 1, head: -.1, lean: -.03, tr: .2 }], [2.4, { talk: 0, mouth: 'pout', head: -.04, lean: 0, tr: .2 }],
  [NOTME[0], { lid: .5, look: [-1, .1], tr: .2 }], [NOTME[1], { head: .04, tr: .2 }], [NOTME[2], { head: -.06, lid: .6, tr: .2 }],
  [MOO + .2, { eyes: 'open', lid: .7, mouth: 'flat', brow: -.1, browR: .5, look: [-1, .2], tr: .2 }],   // …moo.
  [STOMP, { eyes: 'squeeze', mouth: 'open', talk: 1, hL: [-150, -140], eL: [-1, .2], handL: 'point', hR: [84, -36], eR: [1, -.4], handR: 'fist', squash: .4, hop: 0, head: -.08, lid: 0, tilt: -1, tr: .08 }],   // Then WHO
  [STOMP + .3, { squash: 0, tr: .1 }],
  [8.0, { eyes: 'open', look: [-1, .3], lid: .2, hL: [-140, -30], eL: [-1, .5], handL: 'point', head: -.1, tr: .15 }],   // ate my makhan?! (at the pot)
  [POINT + .3, { talk: 0, eyes: 'wide', look: [-1, 0], mouth: 'o', ...HIPS, tilt: .3, brow: .6, browR: .6, head: 0, tr: .12 }],
  [SQUINT, { eyes: 'open', lid: .62, look: [-1, 0], brow: -.2, browR: .4, tilt: -.4, mouth: 'flat', lean: -.1, head: -.12, hL: [-30, -120], eL: [-1, .4], handL: 'fist', hR: [84, -36], talk: 0, tr: .3 }],   // hmm…
  [GASP, { eyes: 'wide', lid: 0, mouth: 'aah', look: [-1, 0], lean: .02, head: 0, ...HIPS, hL: [-60, -150], hR: [60, -150], eL: [-1, .8], eR: [1, .8], handL: 'open', handR: 'open', hop: 14, tilt: .5, brow: .9, browR: .9, talk: 1, tr: .08 }],   // it's ALL of you!
  [GASP + .3, { hop: 0, tr: .1 }],
  [13.5, { talk: 0, mouth: 'o', tr: .2 }],
  [14.9, { eyes: 'open', lid: .5, look: [-1, 0], mouth: 'flat', brow: -.1, browR: .4, tilt: 0, ...HIPS, tr: .2 }],   // deadpan through his brag
  [BRAHMA + 1.2, { look: [-1, -.8], lid: .2, mouth: 'o', tr: .2 }],   // …Brahma?
  [17.4, { look: [-1, 0], lid: .55, mouth: 'smug', tr: .2 }],
  [OWE, { eyes: ['open', 'closed'], lid: 0, look: [-1, 0], mouth: 'grin', talk: 1, hL: [-150, -150], eL: [-1, .2], handL: 'point', brow: .4, browR: .4, tilt: 0, head: -.06, tr: .15 }],   // Then ALL of you…
  [19.3, { talk: 0, eyes: 'closed', mouth: 'smug', ...HIPS, head: .04, tr: .2 }],
  ...POTS.map((p, i) => [p + .05, { eyes: i === 2 ? 'sparkle' : 'happy', mouth: 'grin', hop: 12, look: [-1, 0], tr: .06 }]).flatMap((k, i) => [k, [POTS[i] + .3, { hop: 0, tr: .1 }]]),
  [21.7, { eyes: 'sparkle', mouth: 'grin', hL: [-60, -150], hR: [60, -150], eL: [-1, .8], eR: [1, .8], handL: 'fist', handR: 'fist', blush: 1, tr: .15 }],
  [LICK, { eyes: 'closed', mouth: 'cat', hL: [-36, -176], eL: [-1, .7], handL: 'butter', hR: [84, -36], eR: [1, -.4], handR: 'fist', head: -.06, blush: 1, tr: .2 }],   // mmm
  [22.8, { eyes: 'happy', mouth: 'grin', head: .06, tr: .15 }], [23.1, { head: -.06, tr: .12 }], [23.4, { head: .06, tr: .12 }],
];

// the calf: blinking, "…moo.", looking from boy to boy, a wink after the POOF, heart eyes for Radha at the end
const CALF0 = { dir: 1, eyes: 'open', look: [1, 0], mouth: 'smile', ears: .3, wag: .4, head: 0, blush: .5, hx: 0, hy: 0, tr: .2 };
const CALFK = [
  [0, CALF0], [1.4, { eyes: 'closed', tr: .08 }], [1.6, { eyes: 'open', tr: .08 }],
  [MOO, { mouth: 'open', talk: 1, ears: .8, look: [1, -.4], head: .1, hy: -30, tr: .12 }], [MOO + .6, { talk: 0, mouth: 'cat', ears: .3, head: 0, tr: .2 }], [7.2, { hy: 0, tr: .3 }],
  [POINT + .2, { look: [-1, 0], head: -.12, mouth: 'flat', tr: .2 }], [POINT + 1.0, { look: [1, 0], head: .12, tr: .2 }],
  [POOF[3] + .12, { eyes: ['open', 'closed'], mouth: 'cat', look: [1, 0], head: .08, ears: 1, wag: 1.2, tr: .1 }],
  [14.5, { eyes: 'open', tr: .15 }],
  [POTS[2], { eyes: 'heart', ears: 1, mouth: 'smile', look: [1, 0], tr: .15 }],
];
// Brahma: pops in on a cloud, counts the Kanhas (his finger hops along them), his heads swivel, dizzy
const BK = [
  [0, { eyes: 'open', look: [0, .4], mouth: 'o', side: 'open', swivel: 0, hL: [-70, -120], hR: [70, -120], handL: 'open', handR: 'open', brow: .6, browR: .6, tilt: .4, sweat: 0, hop: 0, tr: .2 }],
  [BRAHMA + .5, { hL: [-110, -130], handL: 'point', look: [-1, .6], swivel: -1, tr: .15 }],
  [BRAHMA + .95, { hL: [-60, -140], look: [0, .6], swivel: 0, tr: .15 }],
  [BRAHMA + 1.4, { hL: [-20, -150], hR: [110, -130], handR: 'point', handL: 'open', look: [1, .6], swivel: 1, tr: .15 }],
  [BRAHMA + 1.9, { hR: [60, -110], handR: 'open', hL: [-110, -130], handL: 'point', look: [-1, .6], swivel: -1, mouth: 'wobble', sweat: 1, tr: .15 }],
  [BRAHMA + 2.3, { side: 'dizzy', swivel: 1, look: [1, .3], tr: .15 }],
  [BRAHMA + 2.7, { eyes: 'dizzy', side: 'dizzy', mouth: 'wobble', swivel: 0, hL: [-70, -170], hR: [70, -170], handL: 'open', handR: 'open', tilt: .9, tr: .2 }],
];
const brahmaSway = t => Math.sin(t * 2.4) * .08;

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
function bigWord(c, txt, x, y, age, life, fill, rot = -.08, size = 100) {
  if (age < 0 || age > life) return;
  const k = popK(age) * (1 + .3 * Math.exp(-age * 8)), a = 1 - seg(age, life - .3, life), d = Math.floor(celHold(T) * 10);
  c.save(); c.globalAlpha *= a; c.translate(x + (hash(d) - .5) * 8, y + (hash(d + 3) - .5) * 8); c.rotate(rot); c.scale(k, k);
  c.font = `700 ${size}px Kalam`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.strokeStyle = CEL.ink; c.lineWidth = 22; c.strokeText(txt, 0, 0);
  c.strokeStyle = '#FFF8EE'; c.lineWidth = 12; c.strokeText(txt, 0, 0);
  c.fillStyle = fill; c.fillText(txt, 0, 0); c.restore();
}
// a big POOF cloud (the disguise drops): puffs bursting out and fading
function poof(c, x, y, u, sc = 1) {
  if (u < 0 || u > 1) return;
  const k = backOut(clamp(u * 3), 2) * sc, a = 1 - seg(u, .55, 1);
  c.save(); c.globalAlpha *= a;
  for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + .3, r = 70 + 60 * k; celOval(c, x + Math.cos(an) * r * .9, y + Math.sin(an) * r * .75, 58 * k * (.8 + .3 * hash(i)), 50 * k * (.8 + .3 * hash(i + 4)), '#FFFFFF', { w: 4, boil: .5 }); }
  celOval(c, x, y, 110 * k, 96 * k, '#FFFFFF', { w: 4, boil: .5 }); c.restore();
}
// a cloud under Brahma's lotus
function cloud(c, x, y, k) {
  if (k <= .02) return;
  c.save(); c.translate(x, y); c.scale(k, k);
  for (const [dx, dy, rx, ry] of [[-120, 0, 70, 44], [-50, -24, 80, 56], [40, -20, 84, 56], [120, 0, 70, 44], [0, 18, 150, 36]]) celOval(c, dx, dy, rx, ry, '#FFFFFF', { w: 4.5, boil: .5, shade: ['#E3E8F6', 0, 10] });
  c.restore();
}

SHOTS.push({ a: 0, b: DUR + 1, draw(c, t) {
  const td = celHold(t);
  c.fillStyle = '#FFF8EE'; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(520, 1180, 0, 520, 1180, 760); g.addColorStop(0, 'rgba(255,214,228,.42)'); g.addColorStop(1, 'rgba(255,214,228,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);

  // Brahma on his cloud, over the boys
  const bk = popK(td - BRAHMA);
  if (bk > .01) {
    const B = celKeys(t, BK), bx = 362, by = 960 + Math.sin(t * 2) * 8;
    cloud(c, bx, by + 6, .7 * bk);
    c.save(); c.translate(bx, by); c.rotate(brahmaSway(t) * (td > BRAHMA + 2.6 ? 1.6 : .4)); c.scale(bk, bk);
    const ik = CEL.inkK; CEL.inkK = 1.5; const AB = celBrahma(c, 0, 0, .6, B); CEL.inkK = ik;
    c.restore();
    if (td > BRAHMA + 2.7 && td < OWE + 3.6) celMark(c, AB.top[0] + 90, AB.top[1] + 50, popK(td - BRAHMA - 2.7) * .7, '?');
    // little stars circling his crowns once he's dizzy
    if (td > BRAHMA + 2.7) for (let i = 0; i < 3; i++) { const a = t * 3 + i * TAU / 3; celSparkle(c, AB.top[0] + Math.cos(a) * 110, AB.top[1] + 40 + Math.sin(a) * 24, 16, { rot: a }); }
  }

  // the calf behind the boys
  const CK = celKeys(t, CALFK);
  const ACf = celCalf(c, CALF.x, CALF.y, CALF.s, CK);
  if (td >= POOF[3]) { const k = popK(td - POOF[3]); c.save(); c.translate(ACf.head[0] + 44, ACf.head[1] - 40); c.rotate(.55 + Math.sin(t * 2) * .05); c.scale(.36 * k, .36 * k); celPeacockFeather(c, CEL_KANHA); c.restore(); }
  else { c.save(); c.translate(ACf.head[0] + 44, ACf.head[1] - 40); c.rotate(.75); c.scale(.24, .24); celPeacockFeather(c, CEL_KANHA); c.restore(); }   // the clue: a tiny feather behind its ear

  // the boys: gopas until the POOF, then Kanhas
  const AG = [];
  for (const i of [0, 2, 1]) {
    const G = GOPAS[i], P = celKeys(t, GK[i]), kanha = td >= POOF[i] + .1;
    Object.assign(P, kanha ? { flute: 'tuck', butter: 0 } : G.P);
    shadow(c, G.x, G.y + 4, 120);
    const ik = CEL.inkK; CEL.inkK = 1.2;
    AG[i] = kanha ? celKanha(c, G.x, G.y, G.s, P, { seed: 40 * i }) : celKanha(c, G.x, G.y, G.s, P, { gopa: G.gopa, pal: G.pal, seed: 40 * i });
    CEL.inkK = ik;
    if (G.butter && !kanha) { const [mx, my] = AG[i].mouth, k = G.s; celButter(c, mx + 46 * k, my - 4 * k, 15 * k, CEL_KANHA, 1); celButter(c, mx - 92 * k, my - 30 * k, 11 * k, CEL_KANHA, 2); }
  }

  // Radha
  const R = celKeys(t, RADHA);
  shadow(c, RXp, GROUND + 4, 120);
  const ik = CEL.inkK; CEL.inkK = 1.25; const AR = celRadha(c, RXp, GROUND, RS, R); CEL.inkK = ik;
  // the knocked-over empty pot by her feet (it rolls away when the first pot lands)
  if (td < POTS[0] + .5) { const u = seg(td, POTS[0], POTS[0] + .5), ex = EMPTYX - 900 * u * u; shadow(c, ex + 30, GROUND + 6, 80, .16); celBegin(td); CEL.n = 1200; c.save(); c.translate(ex + 40, GROUND - 30); c.rotate(-u * 8); celMatki(c, -40, 30, .52, { empty: true, tilt: 1.42 }); c.restore(); if (u === 0) celButter(c, ex + 96, GROUND - 4, 9, CEL_KANHA, 3); }
  if (td >= POTS[0] - .5) shadow(c, POTX, GROUND + 6, 100, .18);
  // the stack of paid-back pots: each held out, then flying onto the stack
  POTS.forEach((p, i) => {
    const t0 = PULL + i * .45, A = AG[i]; if (td < t0) return;
    const sy = GROUND - i * 80, u = seg(td, p - .45, p), land = td - p, bounce = land > 0 ? Math.abs(Math.sin(land * 16)) * Math.exp(-land * 10) * 22 : 0;
    const hx = A.handR[0] + 10, hy = A.handR[1] + 30;
    const x = lerp(hx, POTX, u), y = lerp(hy, sy, u) - Math.sin(u * Math.PI) * 420 - bounce, k = popK(td - t0);
    celBegin(td); CEL.n = 1250 + i * 30; celMatki(c, x, y, .68 * k, { tilt: (1 - u) * .5 * (i % 2 ? 1 : -1) });
    if (land > 0 && land < .35) celPuff(c, POTX, sy, 34, 1 - land / .35);
    if (land > 0 && land < .7) { const kk = Math.sin(land / .7 * Math.PI); celSparkle(c, POTX - 70, sy - 80, 22 * kk, { rot: land * 3 }); celSparkle(c, POTX + 66, sy - 100, 18 * kk, { rot: -land * 3 }); }
  });


  // POOF clouds and the reveal's sparkles
  AG.forEach((A, i) => { poof(c, GOPAS[i].x, GOPAS[i].y - 260, (td - POOF[i]) / .8); if (td > POOF[i] + .2 && td < POOF[i] + 1.4) { const u = seg(td, POOF[i] + .2, POOF[i] + 1.4); [[-110, -380], [110, -330], [0, -470]].forEach(([dx, dy], j) => celSparkle(c, GOPAS[i].x + dx, GOPAS[i].y + dy - 40, 26 * Math.sin(Math.min(1, u * 1.4 + j * .1) * Math.PI), { rot: u * 2 })); } });
  poof(c, ACf.head[0], ACf.head[1], (td - POOF[3]) / .7, .45);

  // marks: "!" on Radha at the gasp; sweat drops; "?" on her through the "Not me"s
  if (td >= GASP && td < GASP + 1.1) celMark(c, AR.top[0] - 100, AR.top[1] + 60, popK(td - GASP) * .8, '!');
  if (td >= MOO + .3 && td < STOMP) celMark(c, AR.top[0] - 100, AR.top[1] + 60, popK(td - MOO - .3) * .7, '?');

  // "Not me!" over each boy, "…moo." over the calf
  NOTME.forEach((nm, i) => { if (td >= nm && td < 7.2) hand(c, 'Not me!', GOPAS[i].x + [6, 0, 6][i], AG[i].top[1] - 40 - (i === 1 ? 0 : 60), INK.g, t - nm, 56); });
  if (td >= MOO && td < 7.2) hand(c, '…moo.', ACf.head[0] + 6, ACf.top[1] - 24, '#8A6A50', t - MOO, 46);
  // "HIM!" from each boy as they point at each other
  [0, 1, 2].forEach(i => { const at = POINT + i * .08; if (td >= at && td < 10.9) hand(c, 'HIM!', GOPAS[i].x + [-10, 0, 10][i], AG[i].top[1] - 40 - (i === 1 ? 0 : 60), INK.g, t - at, 60); });
  // hearts off Radha and the calf with the butter
  if (td >= POTS[2]) for (let s0 = POTS[2]; s0 < DUR; s0 += .45) { const u = td - s0; if (u < 0 || u > 2) continue; const i = Math.round((s0 - POTS[2]) / .45), sd = i % 2 ? 1 : -1; celHeart(c, AR.head[0] + sd * (90 + (i % 3) * 16) + Math.sin(u * 4 + i) * 10, AR.head[1] - 120 - u * 100, 24 * popK(u), { rot: sd * .2, a: 1 - seg(u, 1.4, 2) }); }
  bigWord(c, 'POOF!', 340, 900, td - POOF[0], 1.1, '#F7C744', -.08, 120);

  // the lines
  for (const [a, b, who, Ls, dl, x, size = 74, y0 = 452] of LINES) {
    if (t < a || t >= b) continue;
    let y = y0 + (Ls.length === 1 ? 36 : 0);
    Ls.forEach((s, i) => { const sz = Array.isArray(size) ? size[i] : size; hand(c, s, x, y + (i ? sz * .2 : 0), INK[who], t - a - (dl ? dl[i] : 0) + (a < 0 ? 9 : 0), sz); y += sz * 1.05; });
  }
  text(c, '@therishikatha', 540, 1560, '600 30px Poppins', 'rgba(150,100,120,.5)');
} });
LOOK.bloom = 0; LOOK.vignette = 0; LOOK.grain = .02;
