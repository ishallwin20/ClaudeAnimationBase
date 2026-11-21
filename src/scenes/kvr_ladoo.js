// kvr_ladoo.js: "Kanha vs Radha" #4, The ladoos (Cel style; STORYBOARD.md). A follower's plot (@thebrowngirl_ss). Radha
// carries a plate of ladoos to the little Vishnu shrine for the morning bhog; Kanha peeks over her shoulder: "Feed ME
// instead! I'm God!" She pouts, sets the plate before the murti, rings the bell and folds her hands. The sweet smell rises
// to the murti, a twinkle flies from the shrine to Kanha… BURP! The ladoos are all still there. "Mmm… tasty ladoos!"
// "But I gave them to Vishnu!" "Vishnu… is ME!" (the murti's light jumps to him: a halo) "Told you!" and they laugh. Gita 9.24, 9.26; Bhagavata 10.3.9–10, 1.3.28.
// The kids are held on threes (celKeys); the glow, wisps and particles run at full rate.
const GROUND = 1478, KX = 215, RX0 = 450, RX1 = 640, RX2 = 545, KS = .92;
const INK = { k: '#2F5FC4', r: '#D23A78' };
const SHR = [870, GROUND], SHS = .86, TS = .8, TS2 = .66;
// slower than #1–#3 (owner, 21 Nov: the lines moved too fast): two-line lines stay up ≥3 s; the ending spells out the
// puzzle ("But I gave them to Vishnu!") and its answer ("Vishnu… is ME!": he points at the murti, then at himself, and
// both of them glow)
const HOP1 = [7.5, 7.8], SET = [7.95, 8.3], HOP2 = [8.45, 8.7], BELL = 8.9, PRAY = 9.45;
const WISP = [9.65, 10.5], TWINK = [10.45, 10.75], BURP = 10.9, SAME = 20.3;
const HEART_K = [23.0, 23.4, 23.8], HEART_R = [23.2, 23.6, 24.0];
// [from, to, who, lines, delays (s after `from` that each line appears)]
const LINES = [
  [-1, 3.6, 'k', ['Feed ME instead!', 'I’m God!'], [0, .9]],
  [3.8, 7.3, 'k', ['Why go all the way', 'to the temple?'], [0, .7]],
  [12.6, 15.6, 'k', ['Mmm…', 'tasty ladoos!'], [0, .6]],
  [15.8, 19.2, 'r', ['But I gave them', 'to Vishnu!'], [0, .8]],
  [19.4, 22.6, 'k', ['Vishnu…', '…is ME!'], [0, SAME - 19.4]],
  [22.8, 99, 'k', ['Told you!']],
];
const LX = { k: 430, r: 600 };
const sm = x => (x = clamp(x), x * x * (3 - 2 * x));

const K0 = { hip: [0, -112], lean: .1, head: .16, hL: [-70, -170], hR: [90, -60], eL: [-1, .6], eR: [1, -.4], handL: 'open', handR: 'open', fL: [-44, 0], fR: [44, 0],
  eyes: 'puppy', look: [1, -.3], lid: 0, brow: .6, browR: .6, tilt: .6, mouth: 'cat', blush: .6, sweat: 0, talk: 1, hop: 0, squash: 0, belly: 0 };
const PAT = []; for (let i = 0; i < 6; i++) PAT.push([12.65 + i * .25, { hL: [-58, i % 2 ? -66 : -78], hR: [58, i % 2 ? -78 : -66], tr: .1 }]);
const LAUGH = []; for (let i = 0; i < 9; i++) LAUGH.push([22.95 + i * .24, { head: i % 2 ? .1 : -.04, hop: i % 2 ? 0 : 6, tr: .1 }]);
const KANHA = [
  [0, K0],
  [.9, { eyes: 'closed', mouth: 'grin', head: -.06, hL: [-24, -104], eL: [-1, .4], brow: .5, browR: .5, tilt: 0, tr: .18 }],   // "I'm God!" (a hand on his chest)
  [2.4, { talk: 0 }],
  [3.8, { eyes: 'open', look: [1, -.3], mouth: 'o', hL: [-140, -120], eL: [-1, .6], brow: .9, browR: .9, tilt: .5, head: .2, talk: 1, tr: .15 }],   // "Why go all the way…"
  [5.6, { talk: 0, mouth: 'cat' }],
  [HOP1[0] + .05, { eyes: 'wide', mouth: 'o', lean: .28, head: .3, hL: [-130, -150], hR: [130, -150], eL: [-1, .6], eR: [1, .6], sweat: .7, tilt: .4, tr: .1 }],   // she's gone: he tips over
  [SET[0], { eyes: 'open', look: [1, 0], lid: .3, lean: 0, head: .04, mouth: 'pout', hL: [-84, -30], hR: [84, -30], eL: [-1, -.4], eR: [1, -.4], handL: 'fist', handR: 'fist', sweat: 0, brow: -.2, browR: -.2, tilt: -.5, blush: .3, tr: .18 }],   // hmph, hands on hips
  [PRAY, { lid: .5, look: [1, .1], tr: .2 }],
  [10.6, { eyes: 'wide', look: [0, .5], lid: 0, mouth: 'puff', belly: .6, hL: [-52, -60], hR: [52, -60], eL: [-1, -.2], eR: [1, -.2], handL: 'open', handR: 'open', blush: .9, tilt: .5, brow: .8, browR: .8, tr: .12 }],   // something's coming up
  [BURP, { eyes: 'squeeze', mouth: 'aah', head: -.14, squash: -.35, hop: 10, belly: 1, hL: [-110, -60], hR: [110, -60], tilt: 0, tr: .08 }],   // BURP!
  [11.2, { eyes: 'wide', look: [1, 0], mouth: 'puff', head: .06, squash: .1, hop: 0, hL: [-20, -196], hR: [20, -196], eL: [-1, .7], eR: [1, .7], blush: 1, tilt: .6, tr: .12 }],   // oops: hands over his mouth
  [12.3, { eyes: 'happy', mouth: 'cat', head: .1, squash: 0, hL: [-58, -70], hR: [58, -70], eL: [-1, -.2], eR: [1, -.2], blush: .6, tilt: 0, brow: .5, browR: .5, tr: .2 }],   // pats his tummy
  [12.6, { talk: 1 }],
  ...PAT,
  [14.3, { talk: 0 }],
  [14.6, { eyes: 'closed', mouth: 'smile', head: .14, tr: .25 }],   // content
  [17.0, { eyes: 'open', look: [1, -.2], lid: .3, mouth: 'cat', head: .06, brow: .7, browR: .2, tr: .2 }],   // "to Vishnu?" heh
  [19.4, { eyes: 'open', lid: 0, look: [1, -.3], mouth: 'open', talk: 1, head: .1, hL: [-58, -70], hR: [100, -150], eR: [1, .3], handR: 'open', brow: .6, browR: .6, tilt: .3, tr: .15 }],   // "Vishnu…": he points at the murti
  [SAME, { eyes: ['happy', 'open'], look: [1, -.2], mouth: 'grin', head: -.08, hL: [-24, -104], hR: [58, -70], eL: [-1, .4], eR: [1, -.2], handR: 'open', tilt: 0, tr: .15 }],   // "…is ME!": a hand on his chest, a wink
  [21.4, { talk: 0 }],
  [22.8, { eyes: 'happy', mouth: 'grin', talk: 1, hL: [-110, -150], hR: [110, -150], eL: [-1, .6], eR: [1, .6], tr: .15 }],   // "Told you!" and he laughs
  ...LAUGH,
  [23.6, { talk: 0 }],
];
const R0 = { hip: [0, -112], lean: -.02, head: -.06, hL: [-52, -40], hR: [52, -40], eL: [-1, -.4], eR: [1, -.4], handL: 'open', handR: 'open', fL: [-44, 0], fR: [44, 0],
  eyes: 'open', look: [-1, -.2], lid: .45, brow: -.1, browR: .45, tilt: 0, mouth: 'flat', blush: .1, sweat: 0, talk: 0, hop: 0, squash: 0 };
const GIGGLE = []; for (let i = 0; i < 8; i++) GIGGLE.push([23.1 + i * .26, { head: i % 2 ? -.1 : .02, tr: .1 }]);
const RADHA = [
  [0, R0],
  [2.4, { browR: .85, lid: .55, tr: .3 }],
  [4.6, { look: [0, -1], lid: .15, brow: .3, browR: .5, mouth: 'pout', tr: .2 }],   // eye roll
  [5.8, { eyes: 'closed', head: .16, brow: .4, browR: .4, tilt: -.3, mouth: 'pout', tr: .2 }],   // hmph: nose up
  [HOP1[0], { eyes: 'open', look: [1, 0], lid: 0, mouth: 'smile', head: 0, tilt: 0, brow: .2, browR: .2, tr: .15 }],
  [SET[0], { lean: .12, hL: [60, -36], hR: [160, -20], eL: [-1, .3], eR: [1, -.3], look: [1, .7], tr: .18 }],   // sets it down
  [HOP2[0], { lean: 0, hL: [-52, -40], hR: [52, -40], eL: [-1, -.4], eR: [1, -.4], look: [1, 0], tr: .15 }],
  [BELL - .05, { lean: .16, hR: [178, -128], eR: [1, .3], look: [1, -.5], head: .1, tr: .15 }],   // leans out and rings the bell
  [BELL + .3, { lean: 0, head: .05, tr: .2 }],
  [PRAY, { hL: [-14, -100], hR: [14, -100], eL: [-1, -.6], eR: [1, -.6], handL: 'pray', handR: 'pray', eyes: 'closed', mouth: 'smile', head: .05, blush: .4, tr: .22 }],
  [11.05, { eyes: ['open', 'closed'], look: [-1, 0], tr: .1 }],   // one eye opens: what was THAT?
  [11.45, { eyes: 'open', look: [1, .8], mouth: 'o', head: .08, brow: .6, browR: .6, tr: .15 }],   // the ladoos are all still there
  [12.4, { look: [-1, 0], lid: .25, brow: .8, browR: .8, head: -.06, tr: .15 }],   // …and he's full?
  [15.8, { look: [-1, 0], lid: 0, mouth: 'pout', talk: 1, hL: [-110, -120], hR: [110, -120], eL: [-1, .5], eR: [1, .5], handL: 'open', handR: 'open', head: -.08, brow: .9, browR: .9, tilt: -.4, tr: .15 }],   // "But I gave them…": palms up
  [16.6, { look: [1, -.3], hL: [-52, -40], hR: [170, -150], eL: [-1, -.4], eR: [1, -.2], handR: 'point', head: .1, tr: .15 }],   // "…to Vishnu!": she points at the murti
  [17.8, { look: [-1, 0], talk: 0, head: -.06, mouth: 'pout', tr: .15 }],
  [18.4, { hR: [52, -40], eR: [1, -.4], handR: 'open', tr: .2 }],
  [19.5, { look: [1, -.3], head: .1, lid: 0, tr: .1 }],   // he points: she looks at the murti…
  [SAME + .1, { eyes: 'sparkle', look: [-1, -.1], mouth: 'open', blush: 1, hL: [-92, -214], hR: [92, -214], eL: [-1, .2], eR: [1, .2], handL: 'open', handR: 'open', head: -.04, brow: .4, browR: .4, tilt: 0, tr: .18 }],   // …and back at him, mesmerized
  [23.0, { eyes: 'happy', mouth: 'grin', hL: [-40, -150], hR: [40, -150], eL: [-1, .7], eR: [1, .7], tr: .2 }],   // and laughs with him
  ...GIGGLE,
];

// Radha's x: she hops to the shrine and back (held time)
function rxAt(td) {
  const hopTo = (a, b, x0, x1, h) => { const u = seg(td, a, b); return [lerp(x0, x1, sm(u)), Math.sin(u * Math.PI) * h]; };
  if (td < HOP1[0]) return [RX0, 0];
  if (td < HOP1[1]) return hopTo(...HOP1, RX0, RX1, 60);
  if (td < HOP2[0]) return [RX1, 0];
  if (td < HOP2[1]) return hopTo(...HOP2, RX1, RX2, 36);
  return [RX2, 0];
}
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
// the BURP: big wobbly letters bursting out of him, a ring of puffs
function burpWord(c, x, y, age) {
  if (age < 0 || age > 1.1) return;
  const k = popK(age) * (1 + .5 * Math.exp(-age * 8)), a = 1 - seg(age, .8, 1.1), d = Math.floor(celHold(T) * 10);
  c.save(); c.globalAlpha *= a; c.translate(x + (hash(d) - .5) * 8, y + (hash(d + 3) - .5) * 8); c.rotate(-.12 + (hash(d + 5) - .5) * .05); c.scale(k, k);
  c.font = '700 150px Kalam'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.strokeStyle = CEL.ink; c.lineWidth = 30; c.strokeText('BURP!', 0, 0);
  c.strokeStyle = '#FFF8EE'; c.lineWidth = 18; c.strokeText('BURP!', 0, 0);
  c.fillStyle = '#F2862E'; c.fillText('BURP!', 0, 0); c.restore();
}

const KVR_SCR = document.createElement('canvas').getContext('2d');
SHOTS.push({ a: 0, b: DUR + 1, draw(c, t) {
  c.fillStyle = '#FFF8EE'; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(560, 1150, 0, 560, 1150, 720); g.addColorStop(0, 'rgba(255,214,222,.45)'); g.addColorStop(1, 'rgba(255,214,222,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const K = celKeys(t, KANHA), R = celKeys(t, RADHA), td = K.td;
  const [rx, rh] = rxAt(td); R.hop = (R.hop || 0) + rh;
  if (td >= HOP1[1]) R.land = Math.min(R.land, td < HOP2[0] ? td - HOP1[1] : 9);
  if (td >= HOP2[1]) R.land = Math.min(R.land, td - HOP2[1]);

  // the shrine: the bell swings after she rings it, the murti glows once the offering rises to it
  const bu = td - BELL, bell = bu > 0 ? Math.sin(bu * 15) * .32 * Math.exp(-bu * 3) : 0;
  const same = sm(seg(t, SAME, SAME + .3)) * (1 - sm(seg(t, 22.6, 23.2)));   // "…is ME!": he glows like the murti
  const gl = Math.max(sm(seg(t, 10.0, 10.5)) * (1 - .45 * sm(seg(t, 11.0, 12.0))), sm(seg(t, 19.5, 19.8)) * (1 - .4 * sm(seg(t, 22.6, 23.2))));
  shadow(c, SHR[0], GROUND + 4, 250, .2);
  const S = celShrine(c, SHR[0], SHR[1], SHS, t, { bell, glow: gl, lateBell: true });
  if (td < HOP2[1]) celShrineBell(c, S.bellAt[0], S.bellAt[1], SHS, bell);   // behind her while she's at the step
  shadow(c, KX, GROUND + 4, 170); shadow(c, rx, GROUND + 4, 160 - rh, .22 * (1 - rh / 120));

  // the plate: in her hands, then set down before the murti
  const plateAt = A => [(A.handL[0] + A.handR[0]) / 2, Math.max(A.handL[1], A.handR[1]) - 4];
  const stepPt = [S.step[0] - 10, S.step[1] - 8];
  if (same > .01) {   // a gold halo and a ring of rays behind his head, like the murti's prabhavali
    const H = celKanha(KVR_SCR, KX, GROUND, KS, K).head, hx = H[0], hy = H[1], R = 270 * (.7 + .3 * same);
    c.save(); c.globalAlpha = same;
    const hg = c.createRadialGradient(hx, hy, 0, hx, hy, R * 1.25); hg.addColorStop(0, 'rgba(255,214,100,.95)'); hg.addColorStop(.7, 'rgba(255,200,80,.7)'); hg.addColorStop(1, 'rgba(255,200,80,0)');
    c.fillStyle = hg; c.beginPath(); c.arc(hx, hy, R * 1.25, 0, TAU); c.fill();
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + t * .4, r0 = R * .98, r1 = R * 1.18 + 14 * Math.sin(t * 5 + i); celLine(c, [[hx + Math.cos(a) * r0, hy + Math.sin(a) * r0], [hx + Math.cos(a) * r1, hy + Math.sin(a) * r1]], 8, { col: '#F2A93A', taper: .5 }); }
    c.restore();
  }
  const AK = celKanha(c, KX, GROUND, KS, K);   // behind her
  const AR = celRadha(c, rx, GROUND, KS, R);
  let pp;
  if (td < SET[0]) pp = plateAt(AR);
  else if (td < SET[1]) { const A0 = celRadha(KVR_SCR, rx, GROUND, KS, celKeys(SET[0] - .02, RADHA)), p0 = plateAt(A0), u = sm(seg(td, SET[0], SET[1])); pp = [lerp(p0[0], stepPt[0], u), lerp(p0[1], stepPt[1], u) - Math.sin(u * Math.PI) * 40]; }
  else pp = stepPt;
  celBegin(td); if (td >= HOP2[1]) celShrineBell(c, S.bellAt[0], S.bellAt[1], SHS, bell);   // over her once she's back to ring it
  celThali(c, pp[0], pp[1], lerp(TS, TS2, sm(seg(td, SET[0], SET[1]))));
  if (td >= SET[1] && td < SET[1] + .4) for (let i = 0; i < 4; i++) { const u = (td - SET[1]) / .4, a = -Math.PI * (.15 + .7 * i / 3); celSparkle(c, pp[0] + Math.cos(a) * 110 * (.6 + u * .5), pp[1] - 40 + Math.sin(a) * 70 * (.6 + u * .5), 16 * (1 - u), { rot: i }); }

  // the bell: little ring marks
  if (bu > 0 && bu < .9) for (let i = 0; i < 3; i++) { const a = -2.4 + i * .5, u = seg(bu, i * .12, .6 + i * .12); if (u > 0 && u < 1) celLine(c, [[S.bell[0] + Math.cos(a) * (40 + 30 * u), S.bell[1] + Math.sin(a) * (40 + 30 * u)], [S.bell[0] + Math.cos(a) * (60 + 30 * u), S.bell[1] + Math.sin(a) * (60 + 30 * u)]], 5 * (1 - u), { taper: .4 }); }

  // the offering rises: sweet curls of scent from the ladoos up to the murti's face
  if (t > WISP[0] && t < WISP[1] + .4) {
    const a = sm(seg(t, WISP[0], WISP[0] + .3)) * (1 - sm(seg(t, WISP[1], WISP[1] + .4)));
    c.save(); c.globalAlpha = .75 * a; c.lineCap = 'round';
    for (let w = 0; w < 3; w++) {
      c.strokeStyle = ['#FFC24A', '#FFD98A', '#FFB0C8'][w]; c.lineWidth = 7 - w; c.beginPath();
      for (let i = 0; i <= 24; i++) { const u = i / 24, ph = t * 3 + w * 2; c.lineTo(pp[0] + (w - 1) * 26 + Math.sin(u * 7 + ph) * 18 * (1 - u * .5) + (S.murti[0] - pp[0]) * u * .2, lerp(pp[1] - 110, S.murti[1] - 40, u) ); }
      c.stroke();
    }
    c.restore();
    for (let i = 0; i < 3; i++) { const u = ((t - WISP[0]) * .9 + i / 3) % 1; celSparkle(c, pp[0] + Math.sin(u * 9 + i) * 30, lerp(pp[1] - 110, S.murti[1] - 40, u), 12 * Math.sin(u * Math.PI) * a, { rot: i + t }); }
  }
  // …and a twinkle flies from the murti to Kanha's tummy
  if (t >= TWINK[0] && t < TWINK[1] + .1) {
    const tgt = [AK.head[0] + 10, AK.head[1] + 300];
    for (let i = 0; i < 6; i++) { const u = clamp(seg(t, TWINK[0], TWINK[1]) - i * .05), q = sm(u); if (u <= 0 || u >= 1) continue; celSparkle(c, lerp(S.murti[0], tgt[0], q), lerp(S.murti[1], tgt[1], q) - Math.sin(u * Math.PI) * 560, (30 - i * 4), { rot: t * 6 + i, a: 1 - i * .14 }); }
  }
  // "…is ME!": the murti's light jumps to his head
  if (t >= SAME - .3 && t < SAME + .05) {
    const tgt = AK.head;
    for (let i = 0; i < 6; i++) { const u = clamp(seg(t, SAME - .3, SAME) - i * .05), q = sm(u); if (u <= 0 || u >= 1) continue; celSparkle(c, lerp(S.murti[0], tgt[0], q), lerp(S.murti[1], tgt[1], q) - Math.sin(u * Math.PI) * 420, (30 - i * 4), { rot: t * 6 + i, a: 1 - i * .14 }); }
  }
  if (t >= TWINK[1] && t < TWINK[1] + .3) { const u = (t - TWINK[1]) / .3; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; celSparkle(c, AK.head[0] + 10 + Math.cos(a) * 90 * u, AK.head[1] + 300 + Math.sin(a) * 60 * u, 16 * (1 - u), { rot: a }); } }

  // his tip-over when she walks off; her "hmph"
  if (td >= HOP1[0] + .05 && td < SET[0]) celMark(c, AK.top[0] + 150, AK.top[1] + 60, popK(td - HOP1[0] - .05) * .8, '!');
  if (t >= 5.85 && t < 6.6) { const u = (t - 5.85) / .75; celPuff(c, AR.head[0] + 190 + u * 50, AR.head[1] - 60 - u * 40, 46, 1 - u); }
  // the BURP: a ring of puffs out of his mouth, the word
  if (t >= BURP && t < BURP + .55) { const u = (t - BURP) / .55; celPuff(c, AK.mouth[0] + 60 + u * 80, AK.mouth[1] - 20 - u * 60, 60 + 40 * u, 1 - u); }
  burpWord(c, AK.head[0] + 70, AK.head[1] - 330, t - BURP);
  // her one eye, the plate, the "?"
  if (td >= 11.45 && td < 12.4) celMark(c, AR.top[0] + 150, AR.top[1] + 50, popK(td - 11.45) * .8, '?');
  // mesmerized: sparkles round her; hearts from both as they laugh
  if (td >= SAME + .1) for (let i = 0; i < 5; i++) {
    const a = -2.7 + i * .6, r = 240 + (i % 2) * 40, tw = .65 + .35 * Math.abs(Math.sin(td * 5 + i * 1.7));
    celSparkle(c, AR.head[0] + Math.cos(a) * r, AR.head[1] + Math.sin(a) * r * .8, (22 + (i % 3) * 8) * popK(td - SAME - .1 - i * .08) * tw, { rot: i });
  }
  if (td >= SAME && td < SAME + .5) celSparkle(c, AK.head[0] + 120, AK.head[1] - 20, 26 * popK(td - SAME) * (1 - seg(td, SAME + .3, SAME + .5)), { rot: .3 });   // the wink
  const hearts = (Hs, A) => Hs.forEach((h0, i) => {
    const u = td - h0; if (u < 0 || u > 2.4) return;
    const sd = i % 2 ? 1 : -1, x = A.head[0] + sd * (70 + i * 30) + Math.sin(u * 4 + i) * 12, y = A.head[1] - 230 - u * 80;
    celHeart(c, x, y, (30 + (i % 2) * 10) * popK(u), { rot: sd * .2, a: 1 - seg(u, 1.8, 2.4) });
  });
  hearts(HEART_K, AK); hearts(HEART_R, AR);

  // the lines
  for (const [a, b, who, L, dl] of LINES) {
    if (t < a || t >= b) continue;
    L.forEach((s, i) => hand(c, s, LX[who], 450 + i * 78 - (L.length === 1 ? -36 : 0), INK[who], t - a - (dl ? dl[i] : 0) + (a < 0 ? 9 : 0)));
  }
  text(c, '@therishikatha', 540, 1560, '600 30px Poppins', 'rgba(150,100,120,.5)');
  text(c, 'story idea: @thebrowngirl_ss', 540, 1600, '600 24px Poppins', 'rgba(150,100,120,.45)');
} });
LOOK.bloom = 0; LOOK.vignette = 0; LOOK.grain = .02;
