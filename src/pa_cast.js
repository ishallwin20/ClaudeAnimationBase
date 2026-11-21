// pa_cast.js: the Pastel style's cast (src/pastel.js). Each character is baked in parts (paBake) in its own units and
// placed with paAt(c, x, y, s); the parts that move (a head, a foot, a feather) are separate bakes turned about their
// pivots, and the faces' eyes and mouths are drawn live on top.
//   paKanha   Bal Krishna lying on his tummy, chin in his fists, feet swinging up behind his head (origin: his face's
//             centre). o: t, look ([x, y] or { l, r } per eye), blink, happy, mouth ('smile' 'o' 'grin'), tilt, legs [a, b]
//             (each leg's lean in rad), feather (sway), giggle (0..1)
//   paCalf    a desi calf asleep in side view, legs folded, chin on the ground facing right (origin: the ground under
//             its middle). o: t, part ('body' / 'head')
//   paMatki   a clay pot of butter, overflowing (origin: the ground under it)
//   paButterfly(c, x, y, s, flap, rot)  a little butterfly; flap 0..1 (wings open … edge on)
const PA_SKIN = { col: '#7083CF', dk: '#4753A3', lt: '#A3B4EC' };
const PA_HAIR = { col: '#8A6142', dk: '#573A26', lt: '#B48A64' };
const PA_YEL = { col: '#EEC877', dk: '#B98B3E', lt: '#FBE6B4' };
const PA_GOLD = '#D9A23C';

function paAt(c, x, y, s, draw) { c.save(); c.translate(x, y); c.scale(s, s); draw(); c.restore(); }
// paTube(P, widths): the outline of a rounded limb along points P (width per point, interpolated)
function paTube(P, Wd) {
  const C = through(P, 8), n = C.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = C[Math.max(0, i - 1)], b = C[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const u = i / (n - 1) * (Wd.length - 1), j = Math.min(Wd.length - 2, Math.floor(u)), w = lerp(Wd[j], Wd[j + 1], u - j) / 2;
    L.push([C[i][0] - dy / d * w, C[i][1] + dx / d * w]); R.push([C[i][0] + dy / d * w, C[i][1] - dx / d * w]);
  }
  const e0 = C[0], e1 = C[n - 1], d0 = [C[1][0] - e0[0], C[1][1] - e0[1]], d1 = [e1[0] - C[n - 2][0], e1[1] - C[n - 2][1]];
  const arc = (p, d, w, s) => { const a0 = Math.atan2(d[1], d[0]), out = []; for (let k = 1; k < 8; k++) { const a = a0 + s * (Math.PI / 2 - k / 8 * Math.PI); out.push([p[0] + Math.cos(a) * w / 2, p[1] + Math.sin(a) * w / 2]); } return out; };
  return [...L, ...arc(e1, d1, Wd[Wd.length - 1], 1), ...R.reverse(), ...arc(e0, [-d0[0], -d0[1]], Wd[0], 1)];
}
// a scalloped ring of curls (a head of curly hair)
function paCurls(cx, cy, rx, ry, bumps, amp, ph = 0) {
  const P = []; for (let i = 0; i < 160; i++) { const a = i / 160 * TAU, b = Math.pow(Math.abs(Math.sin(a * bumps / 2 + ph)), .55); P.push([cx + Math.cos(a) * rx * (1 + amp * b), cy + Math.sin(a) * ry * (1 + amp * b)]); }
  return P;
}

// ---------- Bal Krishna, lying on his tummy ----------
const PAK = { neck: [0, 118], legA: [118, -150], legB: [88, -160], feather: [-78, -196] };
function paKanhaLeg(key, flip) {
  // a calf rising from behind the hair, with a gold anklet and a round little foot (toes up); origin = the knee pivot
  return paBake('kleg' + key, [-80, -300, 160, 330], c => {
    const S = PA_SKIN;
    paWash(c, paTube([[0, 10], [2, -90], [0, -190]], [58, 52, 40]), S.col, { dk: S.dk, lt: S.lt, edge: 8, shade: [0, .3], seed: 3 + flip });
    // the foot: heel toward us, toes pointing up and back
    paEll(c, flip * 4, -226, 34, 50, S.col, { dk: S.dk, lt: S.lt, edge: 8, hi: [flip * -8, -236, 30, .5], seed: 5 + flip });
    paEll(c, flip * 10, -230, 20, 34, '#B4C0F0', { alpha: .5, edge: 0, gran: .2, seed: 7 });   // the sole's soft pink-lilac
    for (let k = 0; k < 4; k++) paEll(c, flip * 4 - 21 + k * 14, -272 + Math.abs(k - 1.5) * 4, 8.5, 10, S.col, { dk: S.dk, edge: 3, blot: 0, gran: .15, seed: 9 + k });
    paSketch(c, paTube([[0, 10], [2, -90], [0, -190]], [58, 52, 40]).slice(0, 40), S.dk, 2, .35, false);
    // the anklet: a gold band and three bells
    paStroke(c, [[-24, -176], [0, -170], [24, -176]], 9, PA_GOLD, .95, { taper: .2 });
    for (const bx of [-14, 0, 14]) { paEll(c, bx, -162, 5.5, 5.5, '#E8B94E', { edge: 2, blot: 0, gran: 0 }); }
  });
}
function paKanhaBody() {
  return paBake('kbody', [-380, 60, 760, 260], c => {
    const S = PA_SKIN, Y = PA_YEL;
    // the soft shadow on the ground
    c.save(); c.filter = 'blur(10px)'; c.fillStyle = 'rgba(120,90,110,.22)'; c.beginPath(); c.ellipse(0, 284, 330, 26, 0, 0, TAU); c.fill(); c.restore();
    // upper arms, going back to the shoulders
    for (const sd of [-1, 1]) paWash(c, paTube([[sd * 168, 262], [sd * 200, 196], [sd * 196, 150]], [76, 80, 84]), S.col, { dk: S.dk, lt: S.lt, edge: 9, shade: [-1.2, .3], seed: 21 + sd });
    // the chest, under the chin
    paPoly(c, [[-150, 120], [0, 100], [150, 120], [140, 226], [96, 282], [0, 290], [-96, 282], [-140, 226]], S.col, { dk: S.dk, lt: S.lt, edge: 10, shade: [-1.57, .45], seed: 25 });
    // the vaijayanti mala resting on the ground in a loop
    for (let i = 0; i <= 18; i++) { const f = i / 18, a = Math.PI * f, x = -82 * Math.cos(a), y = 196 + Math.sin(a) * 64, col = ['#F6F1EA', '#E97C9A', '#F4C04F'][i % 3]; paEll(c, x, y, 9, 8.5, col, { edge: 3, blot: 0, gran: .15, seed: 30 + i }); if (i % 3 === 1) paStroke(c, [[x - 10, y + 6], [x - 20, y + 14]], 5, '#4F9A64', .8); }
    // the yellow uttariya over his shoulders, falling to the ground on both sides
    paPoly(c, [[-150, 132], [-210, 140], [-238, 196], [-262, 262], [-246, 288], [-200, 286], [-190, 236], [-170, 180]], Y.col, { dk: Y.dk, lt: Y.lt, edge: 9, shade: [1.2, .3], line: [Y.dk, 2.2, .5], seed: 41 });
    paPoly(c, [[150, 132], [215, 140], [258, 200], [300, 262], [330, 290], [244, 288], [200, 240], [172, 182]], Y.col, { dk: Y.dk, lt: Y.lt, edge: 9, shade: [1.2, .3], line: [Y.dk, 2.2, .5], seed: 43 });
    for (const sd of [-1, 1]) { paStroke(c, [[sd * 196, 160], [sd * 222, 214], sd < 0 ? [-246, 268] : [270, 268]], 3, Y.dk, .5); paStroke(c, [[sd * 186, 190], [sd * 214, 250], [sd * 230, 284]], 2.5, Y.dk, .35); }
  });
}
function paKanhaArms() {
  return paBake('karms', [-280, 30, 560, 270], c => {
    const S = PA_SKIN;
    for (const sd of [-1, 1]) {
      // the forearm from the elbow on the ground up to the fist at the cheek
      const P = [[sd * 168, 258], [sd * 140, 190], [sd * 104, 120]];
      paWash(c, paTube(P, [74, 68, 62]), S.col, { dk: S.dk, lt: S.lt, edge: 9, shade: [sd > 0 ? 0 : Math.PI, .3], seed: 51 + sd });
      paSketch(c, paTube(P, [74, 68, 62]).slice(0, 34), S.dk, 2, .35, false);
      // the gold bangle at the wrist
      paStroke(c, [[sd * 104 - 34, 132 + sd * 4], [sd * 108, 140], [sd * 110 + 32, 128 - sd * 4]].map(([x, y]) => [x, y]), 11, PA_GOLD, .95, { taper: .25 });
      paStroke(c, [[sd * 104 - 30, 146 + sd * 4], [sd * 110, 154], [sd * 112 + 28, 142 - sd * 4]], 4, '#A9762A', .6, { taper: .3 });
      // the fist, pressed into the cheek: knuckles toward the face
      paEll(c, sd * 98, 92, 48, 44, S.col, { dk: S.dk, lt: S.lt, edge: 9, hi: [sd * 86, 76, 30, .55], rot: sd * .3, seed: 55 + sd });
      for (let k = 0; k < 3; k++) paStroke(c, [[sd * (62 + k * 2), 66 + k * 20], [sd * (78 + k * 2), 72 + k * 20]], 3.2, S.dk, .55);
      paStroke(c, [[sd * 120, 64], [sd * 132, 92], [sd * 124, 120]], 2.5, S.dk, .35);
    }
  });
}
function paKanhaHead() {
  return paBake('khead', [-270, -320, 540, 470], c => {
    const S = PA_SKIN, Hh = PA_HAIR;
    // the back of the hair: a big cloud of curls
    const back = paCurls(0, -70, 196, 188, 13, .07, .3);
    paWash(c, back, Hh.col, { dk: Hh.dk, lt: Hh.lt, edge: 10, blot: 2.2, blotA: .3, shade: [.9, .3], seed: 61 });
    const r = lcg(62);
    c.save(); sbPath(c, back); c.clip(); c.filter = 'blur(4px)';
    for (let i = 0; i < 46; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 180, x = Math.cos(a) * d * 1.02, y = -70 + Math.sin(a) * d, dark = r() < .68; c.fillStyle = rgba(dark ? Hh.dk : Hh.lt, dark ? .38 + r() * .2 : .3); c.beginPath(); c.ellipse(x, y, 22 + r() * 20, 12 + r() * 10, a + Math.PI / 2 + (r() - .5) * .8, 0, TAU); c.fill(); }
    c.filter = 'none'; c.restore();
    for (let i = 0; i < 18; i++) { const a = r() * TAU, d = 120 + r() * 70, x = Math.cos(a) * d, y = -70 + Math.sin(a) * d * .96; paStroke(c, [[x - 10, y - 8], [x + 4, y - 14], [x + 12, y]], 4, Hh.dk, .35, { taper: .7 }); }
    // the gold kundals peeking under the hair
    for (const sd of [-1, 1]) { paEll(c, sd * 136, 42, 13, 17, '#E5B24A', { edge: 4, blot: 0, hi: [sd * 132, 36, 9, .7], seed: 64 + sd }); paEll(c, sd * 136, 66, 7, 9, '#E06B7E', { edge: 2, blot: 0, gran: 0 }); }
    // the face: round and chubby, wider at the cheeks
    const face = sbBlob(0, 0, 128, 118, { pear: .13, top: .04, wob: .012, seed: 66 });
    paWash(c, face, S.col, { dk: S.dk, lt: S.lt, edge: 12, edgeA: .5, blot: 1.4, shade: [1.1, .28], hi: [-30, 10, 90, .45], seed: 67 });
    paBlush(c, -82, 50, 44); paBlush(c, 84, 50, 44);
    // the fringe of curls across the forehead
    const fringe = sbPoly([[-134, -22], [-128, -96], [-70, -140], [0, -150], [74, -140], [130, -98], [136, -20], [114, -52], [92, -70], [62, -60], [30, -84], [-2, -64], [-34, -82], [-66, -62], [-96, -72], [-118, -48]], { n: 7, jit: 1 });
    paWash(c, fringe, Hh.col, { dk: Hh.dk, lt: Hh.lt, edge: 0, blot: 2, blotA: .3, shade: [1.4, .35], seed: 69 });
    c.save(); sbPath(c, fringe); c.clip(); c.filter = 'blur(3px)';
    for (let i = 0; i < 12; i++) { const x = -110 + i * 20 + (r() - .5) * 10, y = -78 + Math.abs(x) * .1 + (r() - .5) * 16; c.fillStyle = rgba(Hh.dk, .4); c.beginPath(); c.ellipse(x, y, 13, 20, .5 + (r() - .5), 0, TAU); c.fill(); }
    c.filter = 'none'; c.restore();
    paStroke(c, [[-118, -48], [-96, -72], [-66, -62], [-34, -82], [-2, -64], [30, -84], [62, -60], [92, -70], [114, -52]], 3, Hh.dk, .4, { taper: .3 });
    // the nose: a soft little button
    paEll(c, 1, 44, 11, 8, S.dk, { alpha: .55, edge: 0, blot: 0, gran: .1, seed: 71 }); paEll(c, -3, 41, 4, 3, S.lt, { alpha: .8, edge: 0, blot: 0, gran: 0 });
  });
}
function paKanhaFeather() {
  // the peacock feather, base at its quill's end (origin), leaning up
  return paBake('kfeather', [-70, -200, 140, 215], c => {
    paStroke(c, [[0, 0], [2, -90], [0, -170]], 4, '#7D8F5B', .9, { taper: .3 });
    const vanes = sbPoly([[0, -20], [-30, -70], [-46, -128], [-36, -176], [0, -196], [36, -176], [46, -128], [30, -70]], { n: 7 });
    paWash(c, vanes, '#9CC39A', { dk: '#4E8A6A', lt: '#D2E8C4', edge: 7, blot: 1.5, seed: 81, alpha: .92 });
    const r = lcg(83); for (let i = 0; i < 26; i++) { const y = -30 - i * 6, sd = i % 2 ? 1 : -1; paStroke(c, [[1, y], [sd * (30 + r() * 12), y - 18]], 3, '#5E9A70', .35); }
    paEll(c, 0, -142, 28, 34, '#3E9A8E', { dk: '#22625E', edge: 6, blot: .8, seed: 85 });
    paEll(c, 0, -140, 19, 23, '#E4A6B4', { dk: '#B4607A', edge: 4, blot: .5, seed: 86 });
    paEll(c, 0, -138, 11, 13, '#2B3E7E', { dk: '#18234F', edge: 3, blot: 0, seed: 87 });
    paEll(c, -2, -142, 4, 5, '#C9E2F5', { edge: 0, blot: 0, gran: 0 });
  });
}
// the face's live parts: eyes, brows, mouth
function paKanhaFace(c, o) {
  const look = o.look || [0, 0], L = Array.isArray(look) ? look : look.l, R = Array.isArray(look) ? look : look.r, ink = '#2A2340';
  paEye(c, -50, 6, 30, 37, { look: L, blink: o.blink, happy: o.happy, skin: PA_SKIN.col, lash: -1, ink });
  paEye(c, 52, 6, 30, 37, { look: R, blink: o.blink, happy: o.happy, skin: PA_SKIN.col, lash: 1, ink });
  const br = (o.brow || 0) * 6;
  paStroke(c, [[-66, -44 - br], [-50, -52 - br], [-34, -48 - br]], 5, '#3B2A30', .8, { taper: .6 });
  paStroke(c, [[36, -48 - br], [52, -52 - br], [68, -44 - br]], 5, '#3B2A30', .8, { taper: .6 });
  const m = o.mouth || 'smile';
  if (m === 'smile') { paStroke(c, [[-15, 66], [0, 74], [16, 66]], 4, '#3A2440', .85, { taper: .5 }); paStroke(c, [[-4, 80], [4, 80]], 3, '#C87A9A', .5); }
  else if (m === 'o') { c.save(); c.fillStyle = '#5A2638'; c.beginPath(); c.ellipse(1, 72, 7, 9, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(230,120,150,.7)'; c.beginPath(); c.ellipse(1, 76, 4.5, 4, 0, 0, TAU); c.fill(); c.restore(); }
  else if (m === 'grin') {
    c.save(); c.fillStyle = '#5A2638'; c.beginPath(); c.moveTo(-22, 62); c.quadraticCurveTo(0, 70, 22, 62); c.quadraticCurveTo(14, 90, 0, 90); c.quadraticCurveTo(-14, 90, -22, 62); c.fill();
    c.clip(); c.fillStyle = '#E8839E'; c.beginPath(); c.ellipse(0, 90, 14, 9, 0, 0, TAU); c.fill(); c.fillStyle = '#FFFFFF'; c.fillRect(-14, 60, 28, 6); c.restore();
  }
}
function paKanha(c, x, y, s, o = {}) {
  const t = o.t || 0, [la, lb] = o.legs || [.42 + Math.sin(t * Math.PI) * .2, .02 - Math.sin(t * Math.PI) * .2];
  paAt(c, x, y, s, () => {
    // the legs, behind everything (the far one first)
    about(c, PAK.legB[0], PAK.legB[1], lb, 1, 1, () => { c.translate(PAK.legB[0], PAK.legB[1]); paPut(c, paKanhaLeg('b', 1)); });
    about(c, PAK.legA[0], PAK.legA[1], la, 1, 1, () => { c.translate(PAK.legA[0], PAK.legA[1]); paPut(c, paKanhaLeg('a', -1)); });
    const gig = o.giggle || 0;
    c.save(); c.translate(0, -gig * 4 * Math.abs(Math.sin(t * 22))); paPut(c, paKanhaBody()); c.restore();
    // the head, tilting about the chin
    about(c, PAK.neck[0], PAK.neck[1], o.tilt || 0, 1, 1, () => {
      paPut(c, paKanhaHead());
      about(c, PAK.feather[0], PAK.feather[1], -.55 + (o.feather || 0), 1, 1, () => { c.translate(...PAK.feather); paPut(c, paKanhaFeather()); });
      paKanhaFace(c, o);
    });
    if (o.between) { c.save(); c.scale(1 / s, 1 / s); c.translate(-x, -y); o.between(c); c.restore(); }
    paPut(c, paKanhaArms());
  });
}

// ---------- the calf, asleep ----------
// A desi calf in side view, lying with its legs folded and its chin stretched out on the ground, facing right: a long
// head with a dark nose pad, an ear sticking out sideways, horn buds, hooves, a tufted tail, brown patches on cream,
// a bell on a red cord. Origin: the ground under its middle.
const PA_CALF = { col: '#F1E2C6', dk: '#C4A27A', lt: '#FFF8EA', patch: '#B9744A', hoof: '#4A3A36', nose: '#6E5552' };
function paCalfBody() {
  return paBake('calf2', [-215, -190, 420, 205], c => {
    const C = PA_CALF, P = { dk: C.dk, lt: C.lt };
    c.save(); c.filter = 'blur(9px)'; c.fillStyle = 'rgba(120,90,110,.2)'; c.beginPath(); c.ellipse(10, 2, 205, 20, 0, 0, TAU); c.fill(); c.restore();
    // the tail, lying along the ground, with its dark tuft
    paStroke(c, [[-160, -96], [-182, -60], [-176, -20], [-140, -6]], 9, C.dk, .85, { taper: .4 });
    paEll(c, -128, -6, 20, 9, '#7A5A44', { edge: 3, blot: 0, rot: .1, seed: 131 });
    // the far legs folded under (just their hooves show)
    paEll(c, 150, -10, 14, 9, C.hoof, { edge: 2, blot: 0, seed: 132 });
    // the barrel: a long body, the back rising to the hip and the withers
    const body = sbPoly([[-170, -70], [-160, -122], [-118, -140], [-40, -128], [40, -134], [96, -142], [128, -112], [120, -40], [70, -16], [-60, -14], [-150, -26]], { n: 8, jit: 1 });
    paWash(c, body, C.col, { ...P, edge: 11, shade: [1.4, .3], hi: [-30, -120, 110, .45], seed: 133 });
    // brown patches
    c.save(); sbPath(c, body); c.clip();
    paWash(c, sbPoly([[-160, -120], [-118, -142], [-60, -130], [-66, -96], [-110, -82], [-158, -92]], { n: 7 }), C.patch, { dk: '#8C4F2E', lt: '#D49A6E', edge: 6, alpha: .85, seed: 134 });
    paWash(c, sbPoly([[10, -132], [60, -138], [74, -108], [40, -90], [8, -104]], { n: 7 }), C.patch, { dk: '#8C4F2E', lt: '#D49A6E', edge: 5, alpha: .85, seed: 135 });
    c.restore();
    // the near hind leg folded: a round haunch, the shin tucked forward along the ground, a hoof
    paEll(c, -104, -66, 58, 48, C.col, { ...P, edge: 9, shade: [1.2, .3], seed: 136, line: [C.dk, 2, .35] });
    paWash(c, paTube([[-96, -26], [-50, -16], [-8, -12]], [30, 24, 20]), C.col, { ...P, edge: 6, seed: 137 });
    paEll(c, 0, -12, 13, 10, C.hoof, { edge: 2, blot: 0, rot: -.2, seed: 138 });
    // the near foreleg folded under the chest: the knee forward, the hoof tucked back
    paWash(c, paTube([[70, -40], [112, -22], [84, -10]], [34, 28, 22]), C.col, { ...P, edge: 6, seed: 139, line: [C.dk, 2, .35] });
    paEll(c, 76, -9, 12, 9, C.hoof, { edge: 2, blot: 0, seed: 140 });
    // the neck, reaching forward and down toward the head on the ground
    paPoly(c, [[86, -142], [140, -116], [180, -84], [196, -40], [150, -24], [110, -40], [96, -90]], C.col, { ...P, edge: 9, shade: [1.2, .25], seed: 141 });
  });
}
function paCalfHead() {
  return paBake('calfhead2', [100, -170, 200, 175], c => {
    const C = PA_CALF, P = { dk: C.dk, lt: C.lt };
    // the far ear behind
    paEll(c, 160, -122, 34, 12, C.col, { ...P, rot: .12, edge: 5, seed: 151 });
    // the head in profile, chin on the ground: a broad forehead tapering to the muzzle
    const head = sbPoly([[150, -112], [184, -122], [214, -104], [248, -72], [276, -46], [282, -24], [262, -10], [214, -8], [176, -18], [150, -46], [142, -84]], { n: 8, jit: .8 });
    paWash(c, head, C.col, { ...P, edge: 10, shade: [.9, .25], hi: [186, -92, 50, .5], seed: 152 });
    // a brown patch round the eye and ear, like a Gir calf's
    c.save(); sbPath(c, head); c.clip(); paEll(c, 168, -86, 36, 30, C.patch, { dk: '#8C4F2E', lt: '#D49A6E', edge: 5, alpha: .8, rot: .3, seed: 153 }); c.restore();
    // the nose pad and nostril
    paWash(c, sbBlob(268, -32, 17, 18, { rot: .4, wob: .04, seed: 154 }), C.nose, { dk: '#3E2E2C', lt: '#9A7F7A', edge: 4, blot: .5, seed: 154 });
    paStroke(c, [[270, -38], [276, -30], [272, -24]], 3.5, '#2E2222', .8, { taper: .3 });
    paStroke(c, [[246, -14], [262, -12]], 2.4, '#5A4440', .5);
    // horn buds
    paEll(c, 166, -118, 8, 9, '#D8C2A0', { dk: '#9E8466', edge: 3, blot: 0, rot: -.4, seed: 155 });
    // the near ear, sticking out sideways and back, pink inside
    paEll(c, 140, -100, 40, 15, C.col, { ...P, rot: .32, edge: 6, seed: 156, line: [C.dk, 2, .4] });
    paEll(c, 138, -98, 28, 8, '#EDB4A8', { rot: .32, alpha: .75, edge: 0, blot: 0, gran: .1 });
    // the closed eye with long lashes, content
    paStroke(c, [[194, -80], [206, -72], [220, -78]], 3.6, '#2E2222', .9, { taper: .35 });
    for (const [lx, ly, ex, ey] of [[198, -76, 194, -66], [206, -73, 205, -62], [214, -75, 217, -65]]) paStroke(c, [[lx, ly], [ex, ey]], 2, '#2E2222', .75, { taper: .5 });
    paBlush(c, 222, -54, 18, '#E99AA4', .4);
    // a red cord and a brass bell at the throat
    paStroke(c, [[150, -36], [168, -16], [184, -8]], 5, '#C2413B', .9, { taper: .2 });
    paEll(c, 168, -4, 11, 12, '#D9A23C', { dk: '#9A6A1E', lt: '#F6D27A', edge: 3, blot: 0, hi: [164, -8, 6, .8], seed: 157 });
    paStroke(c, [[162, 4], [174, 4]], 2.4, '#7A5214', .7);
  });
}
// o.part: 'body' or 'head' to draw one (so a head can lie over someone's cloth), else both
function paCalf(c, x, y, s, o = {}) {
  const t = o.t || 0, br = Math.sin(t * Math.PI / 2) * .5 + .5;
  paAt(c, x, y, s, () => {
    // a calf's proportions: the body short and deep, the head big
    if (o.part !== 'head') about(c, 120, 0, 0, .86, 1.16 * (1 + br * .02), () => paPut(c, paCalfBody()));
    if (o.part !== 'body') { c.save(); c.translate(0, -br * 2); about(c, 150, -20, 0, 1.28, 1.28, () => paPut(c, paCalfHead())); c.restore(); }
  });
}

// ---------- a pot of butter ----------
function paMatki(c, x, y, s) {
  paAt(c, x, y, s, () => paPut(c, paBake('matki', [-90, -170, 180, 180], q => {
    q.save(); q.filter = 'blur(7px)'; q.fillStyle = 'rgba(120,90,110,.25)'; q.beginPath(); q.ellipse(0, 2, 70, 12, 0, 0, TAU); q.fill(); q.restore();
    const P = { col: '#C97E55', dk: '#8E4B32', lt: '#E9A57E' };
    paEll(q, 0, -58, 66, 58, P.col, { ...P, edge: 9, shade: [.5, .35], hi: [-24, -78, 30, .6], seed: 111 });
    paStroke(q, [[-58, -60], [0, -50], [58, -60]], 5, '#F4E4C6', .7); paStroke(q, [[-50, -44], [0, -34], [50, -44]], 3, '#8E4B32', .4);
    paEll(q, 0, -114, 36, 12, P.col, { ...P, edge: 5, seed: 113 });
    // the butter, heaped and spilling over the rim
    paWash(q, sbPoly([[-38, -116], [-30, -146], [-8, -158], [16, -152], [34, -136], [40, -116], [30, -100], [22, -80], [16, -98], [-20, -104]], { n: 6 }), '#FBF4E2', { dk: '#D9C9A2', lt: '#FFFFFF', edge: 6, blot: .8, seed: 115 });
    paEll(q, -10, -140, 8, 6, '#FFFFFF', { edge: 0, blot: 0, gran: 0 });
  })));
}

// ---------- a butterfly ----------
function paButterfly(c, x, y, s = 1, flap = 0, rot = 0) {
  const k = Math.max(.12, Math.abs(Math.cos(flap * Math.PI)));
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  for (const sd of [-1, 1]) {
    c.save(); c.scale(sd * k, 1);
    paPut(c, paBake('bfly', [-4, -46, 58, 82], q => {
      paWash(q, sbPoly([[2, -4], [14, -38], [40, -42], [50, -22], [30, -2]], { n: 6 }), '#F4C25E', { dk: '#D98A3A', lt: '#FFE6A6', edge: 4, blot: 1, seed: 121 });
      paWash(q, sbPoly([[2, 2], [26, 6], [38, 24], [24, 34], [8, 22]], { n: 6 }), '#F0A1B7', { dk: '#C9607E', lt: '#FCD3DE', edge: 4, blot: 1, seed: 122 });
      paEll(q, 38, -32, 5, 5, '#5A3A50', { edge: 0, blot: 0, gran: 0 }); paEll(q, 28, -30, 3, 3, '#FFFFFF', { edge: 0, blot: 0, gran: 0 });
    }));
    c.restore();
  }
  c.fillStyle = '#3A2C3A'; c.beginPath(); c.ellipse(0, 0, 3.5, 16, 0, 0, TAU); c.fill();
  c.strokeStyle = '#3A2C3A'; c.lineWidth = 1.6; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(0, -14); c.quadraticCurveTo(sd * 6, -26, sd * 10, -30); c.stroke(); }
  c.restore();
}
