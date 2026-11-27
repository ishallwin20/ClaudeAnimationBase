// kvr_mirror.js: "Kanha vs Radha" #12, The mirror (Cel style; STORYBOARD.md). Kanha has found a shiny brass thali and is
// pulling faces at "himself" in it: a wink, puffed cheeks, :3, an eyebrow wiggle. "Hello… HANDSOME!" Twice a little Radha
// peeks out behind him in the plate (only the plate sees her: the rewatch clue). Heart-eyed: "You're the most BEAUTIFUL in
// Vraja!" Radha tiptoes in, a finger on her lips to us, and slowly leans in until both faces are in the plate. He freezes.
// "Say that AGAIN." He goes red from the chin up, steam and all, and whips the plate behind his back: "I-I was talking to
// the PLATE!!" "Hmph!" Then, shyly: "…YOU'RE the most beautiful, Radhe." She goes red too, and slips her hand into his;
// the camera pushes into the plate at his side, where the two of them stand holding hands, hearts rising.
// The kids are held on threes (celKeys); the reflection is the same two kids drawn again inside the plate, smaller, their
// looks turned back toward the room; words, steam, hearts and the push-in run at the full frame rate.
const GROUND = 1478, S = .95;
const INK = { k: '#2F5FC4', r: '#D23A78' };
const KX = 470, RX = 180, RX0 = -300;
const HEADY = GROUND - 400 * S;   // the kids' head centres
// beats
const PEEK = [[1.45, 2.1], [4.25, 4.85]], ENTER = [5.0, 6.4], SHH = 6.55, LEAN = [7.35, 8.3], FREEZE = 8.4, GULP = 8.95;
const AGAIN = 9.4, FLUSH = [12.6, 13.25], HIDE = 13.55, PLATE = 14.4, HMPH = 17.8, SHY = 19.9, MELT = 22.35, HOLD = 23.6, ZOOM = [24.7, 26.6];
// [from, to, who, lines, delays (s after `from`), x, sizes]
const LINES = [
  [-1, 3.45, 'k', ['Hello…', 'HANDSOME!'], [0, .9], 520, [96, 124]],
  [3.6, 7.3, 'k', ["You're the most", 'BEAUTIFUL in Vraja!'], [0, .9], 520, [84, 84]],
  [AGAIN, 12.6, 'r', ['Say that', 'AGAIN.'], [0, .8], 520, [96, 132]],
  [PLATE, 17.6, 'k', ['I-I was talking', 'to the PLATE!!'], [0, .9], 520, [84, 100]],
  [HMPH, 19.7, 'r', ['Hmph!'], [0], 520, [124]],
  [SHY, 23.5, 'k', ["…YOU'RE the most", 'beautiful, Radhe.'], [0, 1.0], 520, [80, 84]],
];
const sm = x => (x = clamp(x), x * x * (3 - 2 * x));
const between = (t, a, b) => t >= a && t < b;

// Kanha: faces at the plate (wink, HANDSOME!, puff, :3, the brows), the swoon, frozen, the flush, the plate whipped behind
// his back, the panic, worried, shy, the hand held
const K0 = { hip: [0, -112], lean: 0, head: .06, fL: [-44, 0], fR: [44, 0], kL: [-1, -.3], kR: [1, -.3], hL: [-80, -36], hR: [150, -176], eL: [-1, .5], eR: [1, .7],
  handL: 'open', handR: 'open', eyes: ['open', 'closed'], look: [1, -.15], lid: 0, brow: .5, browR: .6, tilt: -.1, mouth: 'grin', blush: .6, flush: 0, sweat: 0, talk: 1, hop: 0, plate: 0 };
const WAVE = []; for (let i = 0; i < 11; i++) WAVE.push([PLATE + .2 + i * .2, { hL: i % 2 ? [-140, -150] : [-118, -92], hop: i % 2 ? 0 : 12, tr: .08 }]);
const KANHA = [
  [0, K0],   // "Hello…" (a wink at himself)
  [.55, { talk: 0 }],
  [.9, { talk: 1, eyes: 'sparkle', brow: .9, browR: .9, tr: .1 }],   // "HANDSOME!"
  [1.8, { talk: 0 }],
  [2.05, { mouth: 'puff', eyes: 'open', brow: .2, browR: .2, tr: .1 }],   // puffed cheeks
  [2.55, { mouth: 'cat', eyes: 'happy', head: .16, tilt: .2, tr: .1 }],   // :3
  [2.95, { mouth: 'smug', eyes: 'open', lid: .25, brow: 1, browR: -.2, head: .04, tilt: 0, tr: .08 }],   // the brows
  [3.15, { brow: -.2, browR: 1, tr: .07 }], [3.35, { brow: 1, browR: -.2, tr: .07 }],
  [3.6, { eyes: 'heart', lid: 0, brow: .6, browR: .6, tilt: .5, mouth: 'cat', talk: 1, hL: [-104, -208], eL: [-1, .8], head: .14, blush: 1, tr: .2 }],   // the swoon, a hand on his cheek
  [4.3, { talk: 0 }], [4.5, { talk: 1 }], [6.1, { talk: 0 }],   // "…BEAUTIFUL in Vraja!"
  [5.2, { head: .02, tr: .5 }], [6.0, { head: .16, tr: .5 }], [6.8, { head: .04, tr: .5 }], [7.6, { head: .14, tr: .5 }],
  [7.95, { eyes: 'closed', tr: .06 }], [8.1, { eyes: 'open', look: [1, -.15], mouth: 'smile', tr: .06 }],   // a blink: two faces?
  [FREEZE, { eyes: 'wide', mouth: 'o', sweat: 1, brow: .9, browR: .9, tilt: .6, hop: 10, hL: [-80, -36], eL: [-1, .5], head: 0, blush: .8, tr: .06 }],   // frozen
  [FREEZE + .2, { hop: 0, tr: .08 }],
  [GULP, { mouth: 'flat', tr: .06 }],
  [10.6, { look: [-1, 0], tr: .3 }],   // his eyes slide to her
  [FLUSH[1], { flush: 1, eyes: 'squeeze', mouth: 'wobble', sweat: .5, brow: .4, browR: .4, tilt: .8, tr: FLUSH[1] - FLUSH[0], over: 1 }],   // red from the chin up
  [HIDE, { plate: 1, hR: [128, -44], eR: [1, .2], lean: -.04, tr: .14 }],   // the plate behind his back
  [PLATE, { talk: 1, mouth: 'wail', hop: 12, hL: [-140, -150], eL: [-1, .7], lean: 0, tr: .1 }],   // "I-I was talking…"
  ...WAVE,
  [15.2, { talk: 0 }], [15.3, { talk: 1 }], [16.8, { talk: 0 }],
  [17.0, { mouth: 'wobble', hop: 0, hL: [-80, -36], eL: [-1, .5], tr: .15 }],
  [18.2, { eyes: 'open', look: [-1, .1], mouth: 'o', flush: .55, sweat: 1, tilt: .8, brow: .4, browR: .4, tr: .15 }],   // uh-oh
  [18.8, { eyes: 'puppy', mouth: 'frown', tr: .2 }],
  [SHY, { eyes: 'closed', mouth: 'smile', look: [-1, .3], head: -.1, flush: .75, hL: [-56, -116], eL: [-1, .2], talk: 1, sweat: 0, tilt: .5, brow: .3, browR: .3, tr: .25 }],   // shy: "…YOU'RE the most"
  [20.7, { talk: 0 }], [20.9, { talk: 1, eyes: 'open', lid: .35, look: [-1, .25] }], [22.2, { talk: 0, mouth: 'cat' }],   // "beautiful, Radhe."
  [MELT + .2, { eyes: 'happy', mouth: 'smile', tr: .15 }],
  [HOLD + .15, { eyes: 'wide', look: [-.7, .9], lid: 0, mouth: 'o', hL: [-150, -50], eL: [-1, .3], head: 0, tr: .15 }],   // …her hand?
  [24.2, { eyes: 'happy', mouth: 'grin', flush: .5, blush: 1, head: -.08, tilt: .2, tr: .2 }],
];

// Radha: peeks (in the plate only), tiptoes in, shh, leans in, "Say that AGAIN.", giggles, unconvinced, Hmph!, peeks,
// melts (red too, hands on her cheeks), takes his hand
const R0 = { rx: RX0, hip: [0, -112], lean: .08, head: 0, hL: [-40, -112], hR: [64, -124], eL: [-1, .7], eR: [1, .8], handL: 'open', handR: 'open',
  eyes: 'open', look: [1, .1], lid: 0, brow: .5, browR: .5, tilt: 0, mouth: 'cat', blush: .5, flush: 0, sweat: 0, talk: 0, hop: 0 };
const HIPS = { hL: [-66, -46], hR: [66, -46], eL: [-1, -.2], eR: [1, -.2] };
const RADHA = [
  [0, R0],
  [ENTER[1], { rx: RX, tr: ENTER[1] - ENTER[0], over: 1 }],   // tiptoe, tiptoe
  [SHH, { hR: [22, -194], eR: [1, .9], handR: 'point', eyes: ['open', 'closed'], look: [0, 0], mouth: 'smile', lean: 0, head: -.06, tr: .15 }],   // shh (to us)
  [LEAN[1], { hR: [62, -26], eR: [1, .4], hL: [-62, -26], eL: [-1, .4], handR: 'open', eyes: 'open', look: [1, -.1], lean: .15, head: .22, mouth: 'smile', tr: LEAN[1] - LEAN[0], over: 1 }],   // leaning in
  [AGAIN, { talk: 1, mouth: 'smug', lid: .3, brow: .3, browR: .9, look: [1, .1], tr: .12 }],   // "Say that…"
  [9.9, { talk: 0 }], [10.2, { talk: 1 }], [10.9, { talk: 0, mouth: 'smug' }],   // "…AGAIN."
  [FLUSH[0] + .3, { eyes: 'happy', mouth: 'grin', lid: 0, head: .3, tr: .12 }],   // giggles
  [FLUSH[0] + .6, { head: .16, tr: .1 }], [FLUSH[0] + .9, { head: .3, tr: .1 }], [FLUSH[0] + 1.2, { head: .16, tr: .1 }],
  [PLATE + .3, { eyes: 'open', lid: .5, look: [1, .1], mouth: 'smug', lean: .06, head: .1, brow: .2, browR: .8, tr: .15 }],   // unconvinced
  [HMPH, { ...HIPS, eyes: 'closed', mouth: 'pout', head: -.2, lean: -.05, look: [-1, 0], tilt: -.6, brow: -.2, browR: -.2, lid: 0, talk: 1, tr: .12 }],   // Hmph!
  [HMPH + .5, { talk: 0 }],
  [20.9, { eyes: ['closed', 'open'], look: [1, .2], tr: .12 }],   // one eye peeks back at him
  [MELT, { eyes: 'heart', flush: .9, hop: 16, mouth: 'wobble', hL: [-104, -208], eL: [-1, .8], hR: [104, -208], eR: [1, .8], head: 0, lean: 0, tilt: .5, brow: .5, browR: .5, tr: .12 }],   // she melts
  [MELT + .25, { hop: 0, tr: .1 }], [MELT + .5, { hop: 10, tr: .1 }], [MELT + .75, { hop: 0, tr: .1 }],
  [HOLD, { eyes: 'happy', mouth: 'smile', hR: [150, -50], eR: [1, .3], hL: [-66, -30], eL: [-1, .4], flush: .6, head: .1, lean: .04, tr: .2 }],   // her hand in his
  [24.2, { mouth: 'grin', blush: 1, tr: .2 }],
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
// a sound word popping out, tilted, then fading
function word(c, txt, x, y, age, life, col, rot = 0, size = 80) {
  if (age < 0 || age > life) return;
  const k = popK(age) * (1 + age * .15), a = 1 - seg(age, life - .25, life);
  c.save(); c.translate(x, y - age * 40); c.rotate(rot); c.scale(k, k); c.globalAlpha *= a;
  c.font = `700 ${size}px Kalam`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.strokeStyle = CEL.ink; c.lineWidth = 14; c.strokeText(txt, 0, 0); c.strokeStyle = '#FFF8EE'; c.lineWidth = 7; c.strokeText(txt, 0, 0);
  c.fillStyle = col; c.fillText(txt, 0, 0); c.restore();
}
// steam puffs off a red head (top: its top anchor), each puff rising and fading
function steam(c, top, td, t0, t1, k = 1) {
  if (td < t0 || td > t1 + 1) return;
  for (let i = 0; i < 8; i++) {
    const st = t0 + i * .28; if (td < st || st > t1) continue;
    const u = (td - st) % 1.1 / 1.1, sd = i % 2 ? 1 : -1;
    celPuff(c, top[0] + sd * (150 + u * 40) * k, top[1] + (140 - u * 120) * k, 30 * k * (.6 + u * .6), (1 - u) * (1 - seg(td, t1, t1 + .4)));
  }
}

// where the plate sits: up beside his head (plate 0), or behind his back at his side (plate 1), from his screen-right hand
function plateAt(K) {
  const hx = KX + (K.hip[0] + K.hR[0]) * S, hy = GROUND + (K.hip[1] - (K.hop || 0) + K.hR[1]) * S, u = sm(K.plate);
  return [hx + lerp(130, 70, u) * S, hy + lerp(-84, -8, u) * S];
}
// the reflection: what the plate sees, as a scaled copy of the room (k, around the world point f), its looks turned back
function mirrored(P) { return { ...P, look: P.look ? [-P.look[0], P.look[1]] : [0, 0], head: -(P.head || 0), lag: P.lag ? { ...P.lag, head: -(P.lag.head || 0) } : undefined }; }
function reflectView(td) {
  const A = { k: .52, fx: KX - 45, fy: HEADY + 10 }, B = { k: .42, fx: (KX + RX) / 2 + 50, fy: HEADY + 20 }, C = { k: .34, fx: (KX + RX) / 2 + 10, fy: GROUND - 262 * S };
  const u1 = sm(seg(td, LEAN[0], LEAN[1] + .1)), u2 = sm(seg(td, HIDE - .15, HIDE + .25));
  const mix = (a, b, u) => ({ k: lerp(a.k, b.k, u), fx: lerp(a.fx, b.fx, u), fy: lerp(a.fy, b.fy, u) });
  return mix(mix(A, B, u1), C, u2);
}

SHOTS.push({ a: 0, b: DUR + 1, draw(c, t) {
  c.fillStyle = '#FFF8EE'; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(KX - 40, 1460, 0, KX - 40, 1460, 860); g.addColorStop(0, 'rgba(250,214,226,.6)'); g.addColorStop(1, 'rgba(250,214,226,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const K = celKeys(t, KANHA), R = celKeys(t, RADHA), td = K.td;
  R.rx = lerp(RX0, RX, seg(td, ENTER[0], ENTER[1]) * .25 + sm(seg(td, ENTER[0], ENTER[1])) * .75);   // an even, sneaky pace (not the keys' overshoot)

  // tiptoe: big sneaky steps while she moves; the hands held swing together at the end
  const moving = R.rx < RX - 2 && R.rx > RX0 + 2, ph = (R.rx - RX0) / 70, rhop = moving ? Math.abs(Math.sin(ph)) * 34 : 0;
  if (moving) { R.lean = .08 + Math.sin(ph * 2) * .05; R.fL = [-44 + Math.sin(ph) * 16, -Math.max(0, Math.sin(ph)) * 22]; R.fR = [44 - Math.sin(ph) * 16, -Math.max(0, -Math.sin(ph)) * 22]; }
  if (td > 24.5) { const sw = Math.sin((td - 24.5) * 3.2) * 14; K.hL = [K.hL[0] + sw * .3, K.hL[1] + sw]; R.hR = [R.hR[0] - sw * .3, R.hR[1] + sw]; }
  const Rh = { ...R, hop: (R.hop || 0) + rhop };

  // the plate: where it is, its tremble while he's frozen, the shine
  const PA = plateAt(K), PR = 168 * S, frozen = between(td, FREEZE, FLUSH[1]);
  const prot = (frozen ? (hash(CEL.d * 1.9) - .5) * .09 : 0) + lerp(-.12, .18, sm(K.plate)), pjx = frozen ? (hash(CEL.d * 2.7 + 3) - .5) * 6 : 0;
  const shine = td < HIDE ? .25 + .1 * Math.sin(td * .7) : lerp(.25, 1.1, seg(td, HIDE, HIDE + .3)) % 1.4;
  const glint = (td < .55 ? 1 - seg(td, .3, .55) : 0) + (between(td, 2.0, 2.4) ? Math.sin(seg(td, 2.0, 2.4) * Math.PI) : 0) + (between(td, 25.2, 25.8) ? Math.sin(seg(td, 25.2, 25.8) * Math.PI) : 0);
  const V = reflectView(td);
  const reflect = (q, ri) => {
    q.save(); q.rotate(-prot); q.scale(V.k, V.k); q.translate(-V.fx, -V.fy);
    // the room behind them, as the plate sees it: a little sky, the cream ground
    const sg = q.createLinearGradient(0, GROUND - 900, 0, GROUND); sg.addColorStop(0, '#CFE2F6'); sg.addColorStop(1, '#FFF3E2');
    q.fillStyle = sg; q.fillRect(-600, GROUND - 1400, 2400, 1400); q.fillStyle = '#F4E6CC'; q.fillRect(-600, GROUND, 2400, 600);
    const ink = CEL.inkK; CEL.inkK = clamp(.8 / V.k, 1, 3);
    // the peeks: a little Radha pops up behind his shoulder, only in here
    for (const [a, b] of PEEK) if (between(td, a, b)) {
      const u = Math.sin(seg(td, a, b) * Math.PI), up = clamp(u * 1.7);   // far back (small), leaning out beside his head
      const ink2 = CEL.inkK; CEL.inkK = clamp(1.5 / V.k, 1, 4);
      celRadha(q, lerp(330, 238, up), GROUND - 150, S * .55, mirrored({ ...R0, td, land: 9, rx: 0, lean: -.12 * up, head: -.25 * up, eyes: up > .85 ? 'sparkle' : 'open', look: [1, -.1], mouth: 'cat', hL: [-60, -70], hR: [60, -70] }));
      CEL.inkK = ink2;
    }
    if (R.rx > RX0 + 40) { shadow(q, R.rx, GROUND + 4, 210, .2); celRadha(q, R.rx, GROUND, S, mirrored(Rh)); }   // behind him
    shadow(q, KX, GROUND + 4, 220, .2);
    celKanha(q, KX, GROUND, S, mirrored(K));
    CEL.inkK = ink; q.restore();
  };
  const drawPlate = () => { celBegin(td); CEL.n = 1200; celMirrorPlate(c, PA[0] + pjx, PA[1], PR, { rot: prot, reflect, shine, glint }); };

  // the push-in at the end: into the plate at his side
  const zu = sm(seg(td, ZOOM[0], ZOOM[1])), z = lerp(1, 2.55, zu), ZT = [540, 1010];
  c.save();
  if (zu > 0) { c.translate(lerp(PA[0], ZT[0], zu), lerp(PA[1], ZT[1], zu)); c.scale(z, z); c.translate(-PA[0], -PA[1]); }
  let AR = null;
  if (R.rx > RX0 + 40) { shadow(c, R.rx, GROUND + 4, 210, .22); AR = celRadha(c, R.rx, GROUND, S, Rh); }   // she's behind him
  shadow(c, KX, GROUND + 4, 220, .24);
  if (K.plate > .5) drawPlate();   // behind his back
  const AK = celKanha(c, KX, GROUND, S, K);
  if (K.plate <= .5) drawPlate();   // up beside his head, in front
  else if (zu > 0) { c.save(); c.globalAlpha = seg(zu, 0, .35); drawPlate(); c.restore(); }   // the push-in: the plate comes forward
  c.restore();

  // the push-in: the room fades to a soft cream round the plate, hearts rise out of it
  const PS = zu > 0 ? [lerp(PA[0], ZT[0], zu), lerp(PA[1], ZT[1], zu)] : PA, PZ = PR * z;
  if (zu > 0) {
    const vg = c.createRadialGradient(PS[0], PS[1], PZ * 1.01, PS[0], PS[1], PZ * lerp(2.4, 1.1, zu));
    vg.addColorStop(0, 'rgba(255,246,240,0)'); vg.addColorStop(1, `rgba(255,244,240,${zu})`);
    c.fillStyle = vg; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) {
      const u = td - (ZOOM[0] + .5 + i * .3); if (u < 0 || u > 2.2) continue;
      const a = i * 2.39, rr = PZ * (1.05 + .15 * (i % 3));
      celHeart(c, PS[0] + Math.cos(a) * rr * .9, PS[1] + Math.sin(a) * rr * .5 - u * 120, (22 + (i % 3) * 8) * popK(u), { rot: Math.cos(a) * .25, a: 1 - seg(u, 1.6, 2.2) });
    }
  }

  // hearts off the swoon, his steam, hers, marks, sparkles
  if (zu < .5) {
    for (let i = 0; i < 5; i++) { const u = td - (3.8 + i * .6); if (u < 0 || u > 1.6) continue; const sd = i % 2 ? 1 : -1; celHeart(c, AK.head[0] + sd * (120 + i * 6) + Math.sin(u * 4 + i) * 10, AK.head[1] - 150 - u * 100, (18 + (i % 3) * 5) * popK(u), { rot: sd * .2, a: 1 - seg(u, 1.1, 1.6) }); }
    steam(c, AK.top, td, FLUSH[0] + .3, 18.3, S);
    if (AR) steam(c, AR.top, td, MELT + .1, 23.9, S * .8);
    if (AR) for (let i = 0; i < 6; i++) { const u = td - (MELT + i * .2); if (u < 0 || u > 1.4) continue; const a = -Math.PI / 2 + (i - 2.5) * .5; celHeart(c, AR.head[0] + Math.cos(a) * (210 + u * 60), AR.head[1] + Math.sin(a) * (190 + u * 60), (20 + (i % 3) * 6) * popK(u), { rot: Math.cos(a) * .3, a: 1 - seg(u, 1.0, 1.4) }); }
    if (between(td, HOLD + .1, 24.6)) celHeart(c, (AK.handL[0] + AR.handR[0]) / 2, AK.handL[1] - 70 - (td - HOLD) * 40, 26 * popK(td - HOLD - .1), {});
    const mark = (t0, t1, x, y, kind = '!') => { if (td >= t0 && td < t1) celMark(c, x, y, popK(td - t0) * .85, kind); };
    mark(FREEZE, AGAIN - .1, AK.top[0] + 140, AK.top[1] + 90, '!');
    mark(18.2, 18.9, AK.top[0] + 140, AK.top[1] + 90, '!?');
    if (AR && between(td, SHH, SHH + .5)) celSparkle(c, AR.head[0] + 150, AR.head[1] - 120, 26 * popK(td - SHH) * (1 - seg(td, SHH + .3, SHH + .5)), { rot: .3 });
    // sound words
    word(c, 'tiptoe… tiptoe…', 300, 820, td - ENTER[0], 1.4, INK.r, -.06, 54);
    word(c, 'shhh…', 250, 860, td - SHH - .1, .9, INK.r, -.08, 60);
    word(c, '*gulp*', 760, 860, td - GULP, .8, INK.k, .08, 64);
    word(c, 'FWOOSH!', 800, 820, td - FLUSH[0] - .2, .9, '#E8453A', .1, 80);
    word(c, 'swish!', 830, 1180, td - HIDE, .6, '#C8902A', -.1, 60);
  }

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
