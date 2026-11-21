// kvr_mountain.js: "Kanha vs Radha" #3, The mountain (Cel style; STORYBOARD.md). One frame, like a comic panel: Kanha,
// a tiny Govardhan floating on his palm with a grumpy cloud raining on it, brags that he lifted a mountain with one hand,
// for seven days. Radha: "Then carry my pot home." He tries with one hand, then both, and the pot won't budge. "…I'm
// tired." She flicks the pot up onto her palm, in his exact pose: "One hand." He goes starry-eyed: "So strong…!"
// Bhagavata 10.25.19–23. The kids are held on threes (celKeys); the rain, the glow and the particles run at full rate.
const GROUND = 1478, KX = 250, RX = 830, KS = 1, KX2 = 372;
const INK = { k: '#2F5FC4', r: '#D23A78' };
const POT = [522, GROUND + 4], POTS = 1.1;
const POOF = 5.35, GO = [7.9, 8.25], BACK = [10.0, 10.35], STRAIN = [9.0, 9.85], THUNK = 9.9, FLICK = [12.45, 12.8];
const HEART_K = [13.9, 14.2, 14.5], HEART_R = [15.3, 15.55, 15.85, 16.15];
// [from, to, who, lines, delays (s after `from` that each line appears)]
const LINES = [
  [-1, 3.5, 'k', ['I lifted a MOUNTAIN', 'with one hand!'], [0, .5]],
  [3.6, 5.25, 'k', ['For 7 days!']],
  [5.4, 7.75, 'r', ['Then carry', 'my pot home.'], [0, .5]],
  [10.5, 12.4, 'k', ['…I’m', 'tired.'], [0, .55]],
  [12.9, 14.65, 'r', ['One hand.']],
  [14.8, 99, 'k', ['So strong…!']],
];
const LX = { k: 430, r: 650 };
const sm = x => (x = clamp(x), x * x * (3 - 2 * x));

const K0 = { hip: [0, -112], lean: -.04, head: -.12, hL: [-84, -30], hR: [168, -206], eL: [-1, -.4], eR: [1, .7], handL: 'fist', handR: 'open', fL: [-44, 0], fR: [44, 0],
  eyes: 'closed', look: [0, 0], lid: 0, brow: .5, browR: .5, tilt: -.2, mouth: 'grin', blush: .3, sweat: 0, talk: 1, hop: 0, squash: 0 };
const SHAKE = []; for (let t = STRAIN[0] + .1, i = 0; t < STRAIN[1]; t += .1, i++) SHAKE.push([t, { hop: i % 2 ? 0 : 5, head: i % 2 ? .03 : -.03, tr: .05 }]);
const KANHA = [
  [0, K0],
  [1.8, { talk: 0 }],
  [2.0, { head: -.2, hop: 12, squash: -.3, tr: .15 }],   // proud bounce
  [2.25, { hop: 0, squash: 0, head: -.12, tr: .12 }],
  [3.6, { eyes: 'open', look: [1, -.3], brow: .9, browR: .9, talk: 1, tr: .15 }],   // "For 7 days!"
  [3.95, { hop: 14, squash: -.3, tr: .12 }], [4.15, { hop: 0, squash: 0, tr: .1 }],
  [4.6, { talk: 0 }],
  [5.4, { eyes: 'wide', look: [.6, -.8], mouth: 'o', brow: .8, browR: .8, tilt: .3, hR: [84, -30], eR: [1, -.4], handR: 'fist', head: 0, lean: 0, blush: 0, tr: .15 }],   // the hill's gone
  [5.9, { eyes: 'open', look: [1, 0], mouth: 'smile', brow: .4, browR: .4, tilt: 0, tr: .2 }],
  [6.5, { browR: .9, mouth: 'o', tr: .15 }],   // her pot?
  [7.05, { eyes: 'closed', mouth: 'smug', brow: .6, browR: .6, hL: [-124, -116], hR: [124, -116], eL: [-1, .6], eR: [1, .6], handL: 'open', handR: 'open', head: .08, tr: .18 }],   // pfft, easy
  [GO[0], { eyes: 'open', look: [1, .7], mouth: 'smug', hL: [-84, -30], hR: [84, -30], eL: [-1, -.4], eR: [1, -.4], handL: 'fist', handR: 'fist', head: .04, tr: .15 }],
  [8.4, { lean: .06, hip: [0, -94], hR: [90, -26], eR: [1, .2], handR: 'fist', eyes: 'closed', mouth: 'smug', head: .1, tr: .15 }],   // one hand on the rim
  [8.75, { eyes: 'open', look: [1, .6], mouth: 'o', brow: .8, browR: .8, squash: .25, tr: .1 }],   // tug: nothing
  [STRAIN[0], { eyes: 'squeeze', mouth: 'puff', sweat: 1, blush: 1, hL: [36, -60], eL: [-1, .8], handL: 'fist', squash: .3, tilt: -.6, brow: .3, browR: .3, tr: .1 }],   // both hands, STRAIN
  ...SHAKE,
  [STRAIN[1], { eyes: 'wide', mouth: 'o', hop: 0, squash: -.2, lean: -.05, hip: [0, -112], hL: [-130, -150], hR: [130, -150], eL: [-1, .6], eR: [1, .6], handL: 'open', handR: 'open', head: -.06, tilt: .4, tr: .1 }],   // lets go
  [10.4, { eyes: 'closed', mouth: 'wobble', squash: .1, lean: 0, hip: [0, -104], hL: [-76, 14], hR: [76, 14], eL: [-1, -.2], eR: [1, -.2], handL: 'open', handR: 'open', head: .12, blush: .3, tilt: .8, brow: 0, browR: 0, tr: .2 }],   // pooped
  [10.6, { eyes: 'open', lid: .55, look: [.5, .3], talk: 1, tr: .2 }],   // "…I'm tired."
  [11.8, { talk: 0 }],
  [12.5, { eyes: 'wide', look: [1, -.4], mouth: 'o', lid: 0, head: 0, tilt: .3, brow: .9, browR: .9, sweat: .6, squash: -.2, tr: .12 }],   // !!!
  [13.65, { eyes: 'sparkle', mouth: 'open', blush: 1, sweat: 0, hL: [-92, -214], hR: [92, -214], eL: [-1, .2], eR: [1, .2], handL: 'open', handR: 'open', head: -.06, squash: 0, tilt: 0, brow: .6, browR: .6, look: [.8, -.2], tr: .2 }],   // starry-eyed
  [14.8, { talk: 1, head: .04, tr: .3 }], [15.3, { head: -.06, tr: .3 }], [15.8, { head: .04, tr: .3 }],
  [16.0, { talk: 0, mouth: 'cat', tr: .2 }], [16.3, { head: -.04, tr: .3 }],
];
const R0 = { hip: [0, -112], lean: 0, head: .04, hL: [-84, -30], hR: [84, -30], eL: [-1, -.4], eR: [1, -.4], handL: 'fist', handR: 'fist', fL: [-44, 0], fR: [44, 0],
  eyes: 'open', look: [-1, 0], lid: .45, brow: -.1, browR: .45, tilt: 0, mouth: 'flat', blush: 0, sweat: 0, talk: 0, hop: 0, squash: 0 };
const RADHA = [
  [0, R0],
  [2.2, { browR: .85, lid: .55, tr: .35 }],   // the brow creeps up
  [4.0, { look: [0, -1], lid: .15, brow: .3, browR: .5, mouth: 'pout', head: -.06, tr: .2 }],   // eye roll
  [4.8, { look: [-1, 0], lid: .45, brow: -.1, browR: .45, mouth: 'flat', head: .04, tr: .2 }],
  [5.4, { lean: -.05, hL: [-152, -36], eL: [-1, -.3], handL: 'point', talk: 1, lid: .4, browR: .85, look: [-1, .5], tr: .18 }],   // "Then carry my pot home."
  [6.95, { talk: 0 }],
  [7.15, { lean: 0, hL: [-84, -30], eL: [-1, -.4], handL: 'fist', mouth: 'smug', look: [-1, 0], lid: .5, tr: .2 }],
  [8.4, { look: [-1, .5], tr: .15 }],
  [9.2, { browR: 1.05, mouth: 'cat', tr: .2 }],   // watching, delighted
  [10.6, { lid: .6, mouth: 'flat', look: [-1, 0], tr: .2 }],
  [11.5, { eyes: 'closed', head: .1, mouth: 'smile', tr: .25 }],   // sigh
  [FLICK[0], { hL: [-180, -190], eL: [-1, .8], handL: 'open', lean: .1, head: .02, mouth: 'smug', eyes: 'closed', brow: .3, browR: .3, tr: .15 }],   // flick!
  [12.9, { talk: 1 }], [13.45, { talk: 0 }],
  [14.1, { eyes: ['open', 'closed'], look: [-1, 0], lid: 0, tr: .12 }],   // peeks at him
  [15.2, { eyes: 'happy', mouth: 'cat', blush: 1, head: -.08, lean: -.02, tr: .2 }],   // so strong? hee
];

// Kanha's x: he hops over to the pot and back (held time)
function kxAt(td) {
  if (td < GO[0]) return [KX, 0];
  if (td < GO[1]) { const u = seg(td, GO[0], GO[1]); return [lerp(KX, KX2, sm(u)), Math.sin(u * Math.PI) * 70]; }
  if (td < BACK[0]) return [KX2, 0];
  if (td < BACK[1]) { const u = seg(td, BACK[0], BACK[1]); return [lerp(KX2, KX, sm(u)), Math.sin(u * Math.PI) * 50]; }
  return [KX, 0];
}
const KVR_SCR = document.createElement('canvas').getContext('2d');
function shadow(c, x, y, w, a = .22) {
  if (a <= .01) return;
  c.save(); c.translate(x, y); c.scale(1, .2); const g = c.createRadialGradient(0, 0, 0, 0, 0, w);
  g.addColorStop(0, `rgba(150,90,110,${a})`); g.addColorStop(1, 'rgba(150,90,110,0)'); c.fillStyle = g; c.fillRect(-w, -w, 2 * w, 2 * w); c.restore();
}
// a handwritten line: Kalam, the speaker's colour on a cream halo, popping in, re-wobbling a little each drawing
function hand(c, txt, x, y, col, age, size = 76) {
  const k = popK(age); if (k <= .01) return;
  const d = Math.floor(celHold(T) * 10), j = i => (hash(d * 3.7 + i + txt.length) - .5);
  c.save(); c.translate(x + j(1) * 3, y + j(2) * 3); c.rotate(j(3) * .02); c.scale(k, k);
  c.font = `700 ${size}px Kalam`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineJoin = 'round'; c.strokeStyle = '#FFF8EE'; c.lineWidth = 16; c.strokeText(txt, 0, 0);
  c.fillStyle = col; c.fillText(txt, 0, 0); c.restore();
}
// the little Govardhan on his palm, a grumpy cloud raining on it (k its size, 0..1)
function miniHill(c, hx, hy, t, k, sd = 1) {
  if (k <= .01) return;
  const r = 100 * k, bob = Math.sin(t * 2.6) * 6, x = hx + 62 * sd, y = hy - 70 * k + bob;
  glow(c, x, y - 30 * k, 190 * k, '#FFE7A0', .6);
  for (let i = 0; i < 5; i++) { const u = (t * .9 + i / 5) % 1; celSparkle(c, lerp(hx, x, u) + Math.sin(u * 9 + i) * 10, lerp(hy - 20, y + 20, u), 9 * k * Math.sin(u * Math.PI), { rot: i + t * 3 }); }   // it floats on his palm's magic
  celGovardhan(c, x, y, r, celHold(t));
  const cy = y - 225 * k + Math.sin(t * 1.9) * 4;
  // the rain falls on the hill and runs off it: nothing reaches him
  celRain(c, x - 84 * k, x + 84 * k, cy + 22 * k, xx => y - 2 * k - Math.sqrt(Math.max(0, 1 - ((xx - x) / (r * 1.04)) ** 2)) * 76 * k, t, { n: 12, a: k, slant: .12 });
  celRainCloud(c, x, cy, 104 * k, { face: 'grumpy' });
  for (let i = 0; i < 4; i++) { const a = -2.4 + i * 1.2, tw = .6 + .4 * Math.abs(Math.sin(t * 4 + i * 1.9)); celSparkle(c, x + Math.cos(a) * 150 * k, y - 50 * k + Math.sin(a) * 90 * k, 16 * k * tw, { rot: i }); }
}

SHOTS.push({ a: 0, b: DUR + 1, draw(c, t) {
  c.fillStyle = '#FFF8EE'; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(540, 1150, 0, 540, 1150, 700); g.addColorStop(0, 'rgba(255,214,222,.45)'); g.addColorStop(1, 'rgba(255,214,222,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const K = celKeys(t, KANHA), R = celKeys(t, RADHA), td = K.td;
  const [kx, kh] = kxAt(td); K.hop = (K.hop || 0) + kh;
  if (td >= GO[1]) K.land = Math.min(K.land, td < BACK[0] ? td - GO[1] : 9);
  if (td >= BACK[1]) K.land = Math.min(K.land, td - BACK[1]);
  shadow(c, kx, GROUND + 4, 170 - kh, .22 * (1 - kh / 120)); shadow(c, RX, GROUND + 4, 160);

  // the pot: on the ground (jiggling while he strains), then flicked up onto her palm
  let px = POT[0], py = POT[1], rot = 0;
  if (td >= STRAIN[0] && td < STRAIN[1]) { const j = Math.floor(td * 10) % 2; py -= 4 + j * 5 + 6 * seg(td, STRAIN[0], STRAIN[1]); rot = (j ? .03 : -.03); }
  else if (td >= 8.75 && td < 8.85) py -= 2;
  if (t >= FLICK[0]) {
    const AR0 = celRadha(KVR_SCR, RX, GROUND, KS, R), tgt = [AR0.handL[0] - 26, AR0.handL[1] - 12];
    const u = seg(t, FLICK[0], FLICK[1]), e = sm(u);
    if (u < 1) { px = lerp(POT[0], tgt[0], e); py = lerp(POT[1], tgt[1], e) - Math.sin(u * Math.PI) * 190; rot = -TAU * e; }
    else { px = tgt[0]; py = tgt[1]; rot = Math.sin(t * 2.2) * .03; }
    if (u > 0 && u < 1) for (let i = 0; i < 5; i++) { const v = clamp(u - i * .06), q = sm(v); celSparkle(c, lerp(POT[0], tgt[0], q), lerp(POT[1], tgt[1], q) - Math.sin(v * Math.PI) * 190 - 60, (18 - i * 3), { rot: i + t * 4, a: 1 - i * .15 }); }
  }
  if (!(t >= FLICK[0])) shadow(c, POT[0], GROUND + 6, 80, .18);
  const potDraw = () => { celBegin(td); celMatki(c, px, py, POTS, { water: true, tilt: rot }); };
  if (t < FLICK[0]) potDraw();

  // the little Govardhan rides on his palm until she speaks; then it poofs
  const AK = celKanha(c, kx, GROUND, KS, K), AR = celRadha(c, RX, GROUND, KS, R);
  if (t >= FLICK[0]) potDraw();   // in her hand, in front of her
  const hk = t < POOF ? 1 : 1 - sm(seg(t, POOF, POOF + .22));
  if (hk > .01) miniHill(c, AK.handR[0], AK.handR[1], t, hk);
  if (t >= POOF && t < POOF + .5) { const u = (t - POOF) / .5; celPuff(c, AK.handR[0] + 4, AK.handR[1] - 90, 90, 1 - u); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; celSparkle(c, AK.handR[0] + Math.cos(a) * 120 * u, AK.handR[1] - 90 + Math.sin(a) * 100 * u, 18 * (1 - u), { rot: a }); } }
  // landings, the thunk
  if (td >= GO[1] && td < GO[1] + .5) celPuff(c, kx, GROUND - 6, 70, 1 - (td - GO[1]) / .5);
  if (td >= BACK[1] && td < BACK[1] + .5) celPuff(c, kx, GROUND - 6, 70, 1 - (td - BACK[1]) / .5);
  if (td >= THUNK && td < THUNK + .45) celPuff(c, POT[0], GROUND - 4, 66, 1 - (td - THUNK) / .45);
  if (t > 2.25 && t < 2.7) celPuff(c, KX, GROUND - 6, 60, 1 - (t - 2.25) / .45);

  // the strain: effort lines round the pot, sweat flying off him, his "!?" at the tug
  const top = AK.top;
  if (td >= 8.75 && td < STRAIN[0]) celMark(c, top[0] + 130, top[1] + 40, popK(td - 8.75) * .85, '!?');
  if (td >= STRAIN[0] && td < STRAIN[1]) {
    const on = Math.floor(td * 10) % 2;
    for (let i = 0; i < 5; i++) { const a = -Math.PI + .3 + i * (Math.PI - .6) / 4, r0 = 92 + on * 8; celLine(c, [[POT[0] + Math.cos(a) * r0, POT[1] - 60 + Math.sin(a) * r0], [POT[0] + Math.cos(a) * (r0 + 34), POT[1] - 60 + Math.sin(a) * (r0 + 34)]], 5, { taper: .5 }); }
    for (let i = 0; i < 3; i++) { const u = ((td - STRAIN[0]) * 1.6 + i / 3) % 1, sd = i % 2 ? 1 : -1; celSweat(c, AK.head[0] + sd * (150 + u * 90), AK.head[1] - 120 - Math.sin(u * Math.PI) * 70 + u * 40, .8 * (1 - u)); }
  }
  // the catch: drops of water jump out of her pot
  const cu = seg(t, FLICK[1], FLICK[1] + .5);
  if (cu > 0 && cu < 1) for (let i = 0; i < 4; i++) { const sd = i - 1.5; c.save(); c.globalAlpha = 1 - cu * cu; celOval(c, px + sd * 26 + sd * 40 * cu, py - 110 * POTS - Math.sin(cu * Math.PI) * 70 - 10, 7, 9, '#7CC6F2', { w: 2.5 }); c.restore(); }
  // starry-eyed: sparkles round him, hearts rising from him, then from her
  if (td >= 13.65) for (let i = 0; i < 5; i++) {
    const a = -2.7 + i * .6, r = 240 + (i % 2) * 40, tw = .65 + .35 * Math.abs(Math.sin(td * 5 + i * 1.7));
    celSparkle(c, AK.head[0] + Math.cos(a) * r, AK.head[1] + Math.sin(a) * r * .8, (22 + (i % 3) * 8) * popK(td - 13.65 - i * .08) * tw, { rot: i });
  }
  const hearts = (H, A, sx) => H.forEach((h0, i) => {
    const u = td - h0; if (u < 0 || u > 2.4) return;
    const sd = i % 2 ? 1 : -1, x = A.head[0] + sd * (70 + i * 30) * sx + Math.sin(u * 4 + i) * 12, y = A.head[1] - 230 - u * 80;
    celHeart(c, x, y, (30 + (i % 2) * 10) * popK(u), { rot: sd * .2, a: 1 - seg(u, 1.8, 2.4) });
  });
  hearts(HEART_K, AK, 1); hearts(HEART_R, AR, 1);

  // the lines
  for (const [a, b, who, L, dl] of LINES) {
    if (t < a || t >= b) continue;
    L.forEach((s, i) => hand(c, s, LX[who], 450 + i * 78 - (L.length === 1 ? -36 : 0), INK[who], t - a - (dl ? dl[i] : 0) + (a < 0 ? 9 : 0)));
  }
  text(c, '@therishikatha', 540, 1560, '600 30px Poppins', 'rgba(150,100,120,.5)');
} });
LOOK.bloom = 0; LOOK.vignette = 0; LOOK.grain = .02;
