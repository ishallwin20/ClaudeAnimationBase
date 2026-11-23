// kvr_gift.js: "Kanha vs Radha" #7, The birthday gift (Cel style; STORYBOARD.md). A follower's plot (@thebrowngirl_ss).
// Petals and scraps of yellow cloth fly out over the curtain of Radha's door; Kanha can only hear her: "Radha…? What are
// you making?" From inside: "It's for your birthday… it'll make you SO happy!" He skips off, sparkling. That evening
// (Janmashtami) the toran and the diyas are up and the gopas' gifts come flying in from off-screen: "Happy birthday,
// Kanha!!" "Radhaaa! Where's MY surprise?" The curtain opens: Radha in his colours (a yellow pitambar lehenga with his red
// border, a blue odhni, his peacock feather, a crown of flowers, his mala): "ME! You can't even say no!" He hugs her:
// "You're the best gift, Radhe!" …"but some makhan wouldn't hurt!" "Hmph!" Then she giggles and lifts a matki of butter,
// and they laugh. The kids are held on threes (celKeys); petals, hearts and sparkles boil with them.
const GROUND = 1478, KS = .78, DX = 800, HS = 1, RX = DX;
const INK = { k: '#2F5FC4', r: '#D23A78', g: '#5E8A4E' };
// beats
const SKIP = [6.9, 7.7], DUSK = [7.4, 8.3], BACKIN = [7.9, 8.6], GIFTS = [8.8, 9.2, 9.6, 10.0];
const OPEN = [13.8, 14.25], RUN = [17.6, 18.0], STEP = [21.3, 21.6], HMPH = 23.4, POT = 24.6, DIP = 25.1, EAT = 25.5, LAUGH = 25.8;
// [from, to, who, lines, delays, x, size(s), y]
const LINES = [
  [-1, 3.3, 'k', ['Radha…?', 'What are you making?'], [0, .8], 540, 74],
  [3.5, 6.9, 'r', ['It’s for your birthday…', 'it’ll make you SO happy!'], [0, 1.2], 540, 70],
  [8.5, 10.6, 'g', ['Happy birthday, Kanha!!'], [0], 540, 72],
  [10.7, 13.8, 'k', ['Radhaaa!', 'Where’s MY surprise?'], [0, .9], 540, 74],
  [14.4, 17.6, 'r', ['ME!', 'You can’t even say no!'], [0, 1.0], 560, [104, 70]],
  [18.1, 21.3, 'k', ['You’re the best gift,', 'Radhe!'], [0, .9], 540, 74],
  [21.5, 24.6, 'k', ['…but some makhan', 'wouldn’t hurt!'], [0, 1.0], 540, 74],
];
const sm = x => (x = clamp(x), x * x * (3 - 2 * x));

// where Kanha stands: by the door, skipping off left, back in by the gifts, running to hug her, a step back
const KX0 = 440, KX1 = 380, KXH = 520, KXB = 470, PX = 648;
function kanhaX(td) {
  if (td < SKIP[0]) return KX0;
  if (td < SKIP[1]) return lerp(KX0, -260, seg(td, ...SKIP) ** 1.3);
  if (td < BACKIN[0]) return -400;
  if (td < BACKIN[1]) return lerp(-260, KX1, sm(seg(td, ...BACKIN)));
  if (td < RUN[0]) return KX1;
  if (td < RUN[1]) return lerp(KX1, KXH, sm(seg(td, ...RUN)));
  if (td < STEP[0]) return KXH;
  if (td < STEP[1]) return lerp(KXH, KXB, sm(seg(td, ...STEP)));
  return KXB;
}
const moving = td => (td >= SKIP[0] && td < SKIP[1]) || (td >= BACKIN[0] && td < BACKIN[1]) || (td >= RUN[0] && td < RUN[1]);

// Kanha: listening at the door, excited, calling for her, stunned by her, the hug, the cheeky makhan, the butter
const K0 = { hip: [0, -112], lean: .1, fL: [-44, 0], fR: [44, 0], hL: [-84, -36], hR: [128, -214], eL: [-1, -.4], eR: [1, .2], handL: 'fist', handR: 'open',
  eyes: 'open', look: [1, -.15], lid: 0, brow: .5, browR: .7, tilt: .5, mouth: 'o', head: .14, blush: .4, sweat: 0, talk: 0, hop: 0, squash: 0, flute: 'tuck', butter: 0, tr: .22 };
const HIPS = { hL: [-84, -36], hR: [84, -36], eL: [-1, -.4], eR: [1, -.4], handL: 'fist', handR: 'fist' };
const KANHA = [
  [0, K0],
  [1.5, { lean: .14, head: .18, look: [1, 0], mouth: 'cat', tr: .3 }],   // tiptoe, an ear to the curtain
  [2.4, { eyes: 'open', look: [1, -.3], mouth: 'o', tilt: .7, head: .1, tr: .2 }],
  [3.7, { eyes: 'wide', mouth: 'o', hop: 14, lean: 0, head: 0, hR: [84, -36], eR: [1, -.4], handR: 'fist', tr: .08 }],   // a birthday… for ME?
  [3.95, { hop: 0, tr: .1 }],
  [4.5, { eyes: 'sparkle', look: [1, -.1], mouth: 'grin', blush: .9, hL: [-60, -150], hR: [60, -150], eL: [-1, .8], eR: [1, .8], tilt: .3, brow: .6, browR: .6, tr: .2 }],   // fists at his cheeks
  [5.3, { head: .1, hop: 10, tr: .12 }], [5.6, { head: -.1, hop: 0, tr: .12 }], [5.9, { head: .1, hop: 10, tr: .12 }], [6.2, { head: -.06, hop: 0, tr: .12 }],
  [SKIP[0], { eyes: 'happy', mouth: 'grin', look: [-1, 0], lean: -.08, head: -.08, hL: [-110, -120], hR: [96, -60], eL: [-1, .4], eR: [1, -.2], handL: 'open', handR: 'open', tr: .15 }],   // off he skips
  [BACKIN[0], { eyes: 'happy', mouth: 'grin', look: [1, 0], lean: .06, head: .06, tr: .1 }],
  [BACKIN[1], { eyes: 'open', look: [-1, .1], mouth: 'open', lean: 0, head: -.04, hL: [-110, -150], hR: [110, -150], eL: [-1, .5], eR: [1, .5], blush: .7, tr: .15 }],
  ...GIFTS.map((g, i) => [g + .08, { eyes: i % 2 ? 'sparkle' : 'happy', hop: 14, head: i % 2 ? -.08 : .02, mouth: 'grin', tr: .06 }]).flatMap((k, i) => [k, [GIFTS[i] + .3, { hop: 0, tr: .1 }]]),
  [10.7, { eyes: 'closed', mouth: 'open', look: [1, 0], hL: [-46, -196], hR: [46, -196], eL: [-1, .3], eR: [1, .3], handL: 'open', handR: 'open', lean: .06, head: .06, talk: 1, hop: 0, blush: .5, tilt: 0, tr: .2 }],   // Radhaaa!
  [11.5, { eyes: 'open', look: [1, -.1], ...HIPS, lean: -.03, head: -.06, brow: .3, browR: .3, lid: .2, tr: .2 }],   // Where's MY surprise?
  [13.0, { talk: 0, mouth: 'pout', lid: .25, tr: .2 }],
  [OPEN[0] + .1, { eyes: 'wide', look: [1, -.1], mouth: 'o', lid: 0, hop: 16, sweat: 0, hL: [-80, -20], hR: [80, -20], eL: [-1, .3], eR: [1, .3], handL: 'open', handR: 'open', brow: .9, browR: .9, head: 0, lean: 0, tr: .08 }],
  [14.15, { hop: 0, tr: .1 }],
  [14.6, { eyes: 'sparkle', look: [1, -.05], mouth: 'o', blush: 1, tilt: .5, brow: .6, browR: .6, hL: [-44, -30], hR: [44, -30], head: .05, tr: .3 }],   // mesmerised: arms limp
  [16.4, { mouth: 'smile', head: .1, tr: .3 }],
  [RUN[0], { eyes: 'happy', mouth: 'grin', lean: .1, head: .08, hL: [-110, -120], hR: [110, -120], eL: [-1, .4], eR: [1, .4], tr: .15 }],
  [RUN[1], { eyes: 'happy', mouth: 'grin', lean: .03, head: .1, hR: [156, -150], eR: [1, -.6], handR: 'open', hL: [-30, -110], eL: [-1, .3], handL: 'fist', blush: 1, tilt: .3, tr: .15 }],   // the hug: his arm round her
  [18.4, { talk: 1 }], [19.6, { talk: 0 }], [19.9, { talk: 1 }], [20.6, { talk: 0, mouth: 'smile' }],
  [STEP[0] + .1, { eyes: ['open', 'closed'], look: [1, -.1], mouth: 'grin', lean: -.02, head: -.08, hR: [96, -176], eR: [1, .3], handR: 'point', hL: [-84, -36], eL: [-1, -.4], handL: 'fist', tilt: -.2, brow: .5, browR: .2, tr: .2 }],   // a cheeky finger up
  [21.9, { talk: 1 }], [22.6, { talk: 0 }], [22.8, { talk: 1, eyes: 'closed', mouth: 'smug' }], [23.3, { talk: 0 }],
  [HMPH + .1, { eyes: 'wide', look: [1, 0], mouth: 'wobble', sweat: 1, tilt: .9, hR: [84, -36], eR: [1, -.4], handR: 'fist', head: .04, tr: .12 }],   // uh-oh
  [POT + .1, { eyes: 'sparkle', mouth: 'aah', sweat: 0, hop: 16, tilt: .4, hL: [-60, -150], hR: [60, -150], eL: [-1, .8], eR: [1, .8], tr: .08 }],   // MAKHAN!
  [POT + .35, { hop: 0, tr: .1 }],
  [DIP, { eyes: 'happy', mouth: 'grin', hR: [150, -30], eR: [1, .4], handR: 'open', hL: [-84, -36], eL: [-1, -.4], handL: 'fist', lean: .14, head: .1, tr: .15 }],   // a dip into the pot
  [EAT, { hR: [28, -190], eR: [1, .6], handR: 'butter', mouth: 'cat', eyes: 'closed', lean: 0, head: .04, butter: .55, tr: .2 }],
  [LAUGH, { eyes: 'happy', mouth: 'open', hR: [84, -36], eR: [1, -.4], handR: 'fist', head: -.06, tr: .15 }],
  ...[0, 1, 2, 3].map(i => [LAUGH + .35 + i * .35, { head: i % 2 ? -.08 : .06, mouth: i % 2 ? 'open' : 'grin', tr: .12 }]),
];

// Radha: unseen until the curtain opens; ta-da, "ME!", the wink, the giggle, the hug, deadpan, Hmph!, the matki, laughing
const DRESS = { feather: 1, wreath: 1, mala: 1 };
const R0 = { hip: [0, -112], lean: 0, head: -.04, hL: [-150, -168], hR: [150, -168], eL: [-1, .6], eR: [1, .6], handL: 'open', handR: 'open', fL: [-44, 0], fR: [44, 0],
  eyes: 'closed', look: [-1, 0], lid: 0, brow: .5, browR: .5, tilt: 0, mouth: 'grin', blush: .8, sweat: 0, talk: 0, hop: 0, squash: 0, flute: 'none', ...DRESS };
const RSWAY = []; for (let i = 0; i < 5; i++) RSWAY.push([16.8 + i * .28, { head: i % 2 ? .08 : -.1, tr: .1 }]);
const RADHA = [
  [0, R0],
  [OPEN[1] + .1, { hop: 12, tr: .1 }], [OPEN[1] + .4, { hop: 0, tr: .12 }],
  [14.4, { eyes: 'happy', mouth: 'open', talk: 1, hR: [24, -100], eR: [1, .5], handR: 'point', hL: [-84, -36], eL: [-1, -.4], handL: 'fist', head: .06, tr: .15 }],   // ME!
  [15.2, { talk: 0, mouth: 'grin' }],
  [15.4, { eyes: ['open', 'closed'], look: [-1, 0], mouth: 'grin', talk: 1, hL: [-110, -178], eL: [-1, .2], handL: 'point', head: -.04, tr: .2 }],   // You can't even say no!
  [16.6, { talk: 0, eyes: 'happy', mouth: 'cat', hL: [-60, -150], hR: [60, -150], eL: [-1, .8], eR: [1, .8], handL: 'fist', handR: 'fist', blush: 1, tr: .15 }],   // giggles
  ...RSWAY,
  [RUN[1], { eyes: 'happy', mouth: 'smile', head: -.14, lean: -.05, hL: [-14, -98], hR: [14, -98], eL: [-1, .6], eR: [1, .6], handL: 'pray', handR: 'pray', blush: 1, tr: .15 }],   // hugged
  [STEP[0] + .1, { eyes: 'open', look: [-1, 0], lid: .1, mouth: 'smile', head: -.04, lean: 0, hL: [-52, -40], hR: [52, -40], eL: [-1, -.4], eR: [1, -.4], handL: 'open', handR: 'open', tr: .2 }],
  [22.7, { lid: .5, mouth: 'flat', brow: -.1, browR: .4, tr: .2 }],   // makhan, really?
  [HMPH, { eyes: 'closed', mouth: 'puff', tilt: -1, brow: -.3, browR: -.3, head: .14, ...HIPS, hop: 10, blush: .9, tr: .1 }],   // Hmph!
  [HMPH + .25, { hop: 0, tr: .1 }],
  [24.2, { eyes: ['open', 'closed'], look: [-1, .1], lid: 0, mouth: 'cat', tilt: 0, brow: .4, browR: .4, head: .06, tr: .15 }],   // a peek
  [24.4, { eyes: 'happy', mouth: 'grin', head: -.02, tr: .12 }],
  [POT, { hL: [-140, -60], eL: [-1, .4], handL: 'open', hR: [84, -36], eR: [1, -.4], handR: 'fist', eyes: 'happy', mouth: 'grin', head: -.04, lean: -.03, tr: .15 }],   // ta-da: a matki of butter
  [LAUGH, { mouth: 'open', head: .08, tr: .15 }],
  ...[0, 1, 2, 3].map(i => [LAUGH + .5 + i * .35, { head: i % 2 ? .1 : -.02, mouth: i % 2 ? 'grin' : 'open', tr: .12 }]),
];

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
  c.strokeStyle = CEL.ink; c.lineWidth = 24; c.strokeText(txt, 0, 0);
  c.strokeStyle = '#FFF8EE'; c.lineWidth = 14; c.strokeText(txt, 0, 0);
  c.fillStyle = fill; c.fillText(txt, 0, 0); c.restore();
}
// petals and scraps of cloth tossed up over the curtain while she works (every gap s from t0 to t1), falling by the door
const BITS = ['#FFFDF4', '#FF9B1E', '#F2578A', '#F7C744', '#5B8FE0', '#E04A36', '#F7C744'];
function tossed(c, td, t0, t1, gap) {
  for (let s0 = t0; s0 < t1; s0 += gap) {
    const u = td - s0; if (u < 0 || u > 1.6) continue;
    const i = Math.round((s0 - t0) / gap), h1 = hash(i * 1.37), h2 = hash(i * 2.71 + 4), sd = h1 < .5 ? -1 : 1;
    const x = DX + (h2 - .5) * 100 + sd * (90 + 160 * h2) * u, y = GROUND - 470 * HS - (560 + 200 * h1) * u + 1100 * u * u;
    if (y > GROUND - 10) continue;
    const col = BITS[i % BITS.length], rot = sd * u * (5 + 4 * h2) + i;
    if (i % 3 === 1) celScrap(c, x, y, 24, rot, col); else celPetal(c, x, y, 19, rot, col);
  }
}
// the gopas' gifts flying in from the left onto a pile: [kind, slot x, slot y lift, s, opts]
const PILE = [['box', 160, 0, .95, { col: '#F27BA3', rib: '#F7C744' }], ['ball', 84, 0, .9, {}], ['potli', 238, 0, .9, { col: '#3FA45E' }], ['box', 156, 110, .72, { col: '#5B8FE0', rib: '#FFF6E8', sh: '#3F6DC4' }]];

SHOTS.push({ a: 0, b: DUR + 1, draw(c, t) {
  const K = celKeys(t, KANHA), R = celKeys(t, RADHA), td = K.td, dk = sm(seg(td, ...DUSK));
  // the ground: cream by day, a warm pink-gold dusk for the birthday evening
  c.fillStyle = '#FFF8EE'; c.fillRect(0, 0, W, H);
  if (dk > 0) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(255,186,150,${.55 * dk})`); g.addColorStop(.55, `rgba(255,214,190,${.4 * dk})`); g.addColorStop(1, `rgba(255,226,200,${.3 * dk})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  const g = c.createRadialGradient(560, 1150, 0, 560, 1150, 720); g.addColorStop(0, 'rgba(255,214,228,.42)'); g.addColorStop(1, 'rgba(255,214,228,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);

  const kx = kanhaX(td);
  if (moving(td)) { const ph = td * 11; K.hop = (K.hop || 0) + Math.abs(Math.sin(ph)) * 26; K.fL = [-44 + Math.sin(ph) * 14, 0]; K.fR = [44 - Math.sin(ph) * 14, -Math.max(0, Math.sin(ph)) * 10]; }
  const open = sm(seg(td, ...OPEN)), shown = td >= OPEN[0];
  const hutO = { curtain: open, shake: td < OPEN[0] ? (td < 7.2 ? .7 + .3 * Math.sin(td * 3) : .25) : 0, heap: .55 + .45 * seg(td, 0, 7), toran: seg(td, DUSK[0] + .3, DUSK[1] + .5), light: dk };

  // the hut, Radha in its doorway once the curtain opens, the curtain and the heap over her
  celBegin(td); CEL.n = 900; celHut(c, DX, GROUND, HS, td, { ...hutO, part: 'back' });
  // the diyas by the door at dusk
  for (const [x, at] of [[DX - 236, 8.5], [DX + 236, 8.7], [620, 8.9]]) { const k = popK(td - at); if (k > .01) { celBegin(td); CEL.n = 950 + x; celDiya(c, x, GROUND + 2, .9 * k, t, 1); } }
  // the gifts' pile
  shadow(c, 160, GROUND + 4, 150 * seg(td, GIFTS[0], GIFTS[3]), .18);
  PILE.forEach(([kind, px, lift, s, o], i) => {
    const u = seg(td, GIFTS[i] - .45, GIFTS[i]); if (td < GIFTS[i] - .45) return;
    const land = td - GIFTS[i], bounce = land > 0 ? Math.abs(Math.sin(land * 14)) * Math.exp(-land * 9) * 24 : 0;
    const x = lerp(-120, px, u), y = lerp(GROUND - 520, GROUND - lift, u) - Math.sin(u * Math.PI) * 220 - bounce, rot = (1 - u) * -2.2 * (i % 2 ? 1 : -1);
    celBegin(td); CEL.n = 1000 + i * 20; celGift(c, x, y, s, kind, { ...o, rot });
    if (land > 0 && land < .35) celPuff(c, px - 60, GROUND - lift, 34, 1 - land / .35);
  });

  shadow(c, kx, GROUND + 4, 150);
  if (shown) shadow(c, RX, GROUND + 4, 150);
  // the reveal: petals burst out of the doorway, sparkles round her
  if (td >= OPEN[0] && td < OPEN[0] + 1.6) for (let i = 0; i < 16; i++) {
    const u = td - OPEN[0] - (i % 4) * .05, a = -Math.PI / 2 + (hash(i * 3.1) - .5) * 2.6, v = 520 + hash(i * 1.9) * 380;
    if (u < 0) continue;
    celPetal(c, RX + Math.cos(a) * v * u, GROUND - 260 + Math.sin(a) * v * u + 600 * u * u, 15, i + u * 6, BITS[i % BITS.length], 1 - seg(u, 1.1, 1.5));
  }
  // while the curtain opens she is behind it; once it's drawn aside she steps out in front of it
  const front = () => { celBegin(td); CEL.n = 900; celHut(c, DX, GROUND, HS, td, { ...hutO, part: 'front' }); };
  if (open > .6) front();
  const AR = shown ? celRadha(c, RX, GROUND + (open > .6 ? 10 * sm(seg(td, OPEN[1], OPEN[1] + .3)) : 0), KS, R, { pal: CEL_RADHA_PIT }) : null;
  if (open <= .6) front();
  // stuff tossed over the curtain while she works
  tossed(c, td, -1.6, 6.9, .2);
  if (td >= OPEN[0] + .2 && td < 15.6) { const u = seg(td, OPEN[0] + .2, 15.6); [[-170, -330], [180, -380], [-150, -80], [190, -120], [10, -470]].forEach(([dx, dy], i) => celSparkle(c, RX + dx, GROUND + dy - 40, 34 * Math.sin(Math.min(1, u * 1.6 + i * .08) * Math.PI), { rot: u * 2 + i })); }

  // the matki of butter: out from behind her back, plonked down between them (a bounce, sparkles)
  if (AR && td >= POT - .15) {
    const u = seg(td, POT - .15, POT + .1), land = td - POT - .1, bounce = land > 0 ? Math.abs(Math.sin(land * 16)) * Math.exp(-land * 10) * 30 : 0;
    const x = lerp(RX - 90, PX, u), y = lerp(GROUND - 110, GROUND + 6, u) - Math.sin(u * Math.PI) * 70 - bounce;
    shadow(c, PX, GROUND + 6, 110 * u, .2);
    celBegin(td); CEL.n = 1200; celMatki(c, x, y, lerp(.55, 1, Math.min(1, u * 1.6)), { tilt: (1 - u) * .4 });
    if (land > 0 && land < .35) celPuff(c, PX, GROUND, 50, 1 - land / .35);
    if (land > 0 && land < .7) { const k = Math.sin(land / .7 * Math.PI); celSparkle(c, PX - 90, GROUND - 200, 30 * k, { rot: land * 3 }); celSparkle(c, PX + 80, GROUND - 230, 24 * k, { rot: -land * 3 }); celSparkle(c, PX, GROUND - 270, 18 * k, { rot: land * 2 }); }
  }

  const AK = celKanha(c, kx, GROUND, KS, K);

  // marks: his "?" at the door, his "!" at "birthday", sweat at Hmph
  if (td >= 2.4 && td < 3.5) celMark(c, AK.top[0] + 120, AK.top[1] + 70, popK(td - 2.4) * .8, '?');
  if (td >= 3.7 && td < 4.4) celMark(c, AK.top[0] + 120, AK.top[1] + 70, popK(td - 3.7) * .85, '!');
  if (td >= OPEN[0] + .1 && td < 14.6) celMark(c, AK.top[0] + 120, AK.top[1] + 70, popK(td - OPEN[0] - .1) * .85, '!');
  // hearts: off Kanha while he's stunned, a burst at the hug, round them both laughing
  const hearts = (x, y, t0, t1, gap, spread, big = 30) => { for (let s0 = t0; s0 < t1; s0 += gap) { const u = td - s0; if (u < 0 || u > 2.2) continue; const i = Math.round((s0 - t0) / gap), sd = i % 2 ? 1 : -1; celHeart(c, x + sd * (spread + (i % 3) * 18) + Math.sin(u * 4 + i) * 12, y - u * 110, (big + (i % 2) * 8) * popK(u), { rot: sd * .2, a: 1 - seg(u, 1.6, 2.2) }); } };
  hearts(AK.head[0], AK.head[1] - 130, 14.7, 17.4, .45, 130, 28);
  hearts((AK.head[0] + RX) / 2, AK.head[1] - 150, RUN[1], 21.0, .4, 90, 32);
  if (td >= LAUGH) hearts((AK.head[0] + RX) / 2, AK.head[1] - 160, LAUGH, 99, .5, 150, 26);
  // sparkles off his eyes as the gifts land, round the toran as it goes up
  if (td >= DUSK[0] + .3 && td < DUSK[1] + .9) { const u = seg(td, DUSK[0] + .3, DUSK[1] + .9); [[-170, -640], [0, -600], [170, -640]].forEach(([dx, dy], i) => celSparkle(c, DX + dx, GROUND + dy, 26 * Math.sin(Math.min(1, u * 1.4 - i * .12) * Math.PI), { rot: u * 2 })); }
  if (td >= SKIP[0] && td < SKIP[1]) { const u = (td - SKIP[0]) % .27 / .27; celPuff(c, kx + 70 + u * 30, GROUND - 4, 24, (1 - u) * .8); }
  if (td >= RUN[0] && td < RUN[1] + .2) { const u = seg(td, RUN[0], RUN[1] + .2); celPuff(c, kx - 70, GROUND - 4, 30, 1 - u); }
  bigWord(c, 'Hmph!', RX + 40, GROUND - 600, td - HMPH, 1.1, INK.r, .1, 96);

  // the lines
  for (const [a, b, who, Ls, dl, x, size = 74, y0 = 452] of LINES) {
    if (t < a || t >= b) continue;
    let y = y0 + (Ls.length === 1 ? 36 : 0);
    Ls.forEach((s, i) => { const sz = Array.isArray(size) ? size[i] : size; hand(c, s, x, y + (i ? sz * .2 : 0), INK[who], t - a - (dl ? dl[i] : 0) + (a < 0 ? 9 : 0), sz); y += sz * 1.05; });
  }
  text(c, '@therishikatha', 540, 1560, '600 30px Poppins', 'rgba(150,100,120,.5)');
  text(c, 'story idea: @thebrowngirl_ss', 540, 1600, '600 24px Poppins', 'rgba(150,100,120,.45)');
} });
LOOK.bloom = 0; LOOK.vignette = 0; LOOK.grain = .02;
