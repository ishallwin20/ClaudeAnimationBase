// po_kaliya.js: Krishna dancing on Kaliya, in the Pothi style (needs pothi.js, po_cast.js, dhGem). Bhagavata 10.16:
// the boy leaps from the kadamba into the Yamuna's poisoned pool and dances on the serpent's heads till Kaliya yields.
//   poKaliya(c, o): the serpent about the point Krishna stands on (0, 0): five hoods raised from the water (the centre
//     one under his foot, bowed), the necks down to the waterline at y 140, coils humping out of the water, the tail
//     rising to his raised hand (o.hand: [x, y] in these coords). o.ph, o.k (the loop's phase, cycles), o.dip (px).
//   poKrishnaDance(c, o): Krishna about his navel (0, 0), y down, the standing foot's sole at (−26, 360): the right hand
//     raised in abhaya, the left up holding the tail, the left leg lifted in the dance. o.lift (0..1), o.ph, o.k.
//     KR.hand: where his left hand is (navel coords).
const KR = {
  skin: { base: '#5A6890', lt: '#7E8CB2', dk: '#3C476A' },
  kaliya: { base: '#3A4250', lt: '#62708A', dk: '#20252F', belly: '#CDB892', bellyDk: '#9C8664' },
  hand: [176, -256]
};

function poKaliyaHood(c, x, y, a, s, o = {}) {
  const K = KR.kaliya, open = o.open || 0;
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
  poFill(c, [[-15, 64], [-30, 30], [-46, 0], [-48, -22], [-38, -42], [-18, -54], [0, -56], [18, -54], [38, -42], [48, -22], [46, 0], [30, 30], [15, 64]], K.base,
    { sh: [[0, 10, 10, rgba(K.dk, .9)]], hi: [0, -8, 8, rgba(K.lt, .8)] });
  poFill(c, [[-10, 62], [-20, 30], [-28, 0], [-28, -20], [-16, -34], [0, -38], [16, -34], [28, -20], [28, 0], [20, 30], [10, 62]], K.belly,
    { sh: [0, 8, 8, rgba(K.bellyDk, .8)], inside: () => { for (let k = 0; k < 9; k++) { const yy = -26 + k * 10; poLine(c, [[-24, yy - 2], [0, yy + 4], [24, yy - 2]], rgba(K.bellyDk, .55), 1.4); } } });
  // the head, small and flat on top of the hood, facing us; now and then the tongue flicks
  poFill(c, [[-12, -48], [-15, -58], [-11, -68], [0, -71], [11, -68], [15, -58], [12, -48], [0, -45]], K.base, { sh: [0, 4, 4, rgba(K.dk, .85)], hi: [0, -3, 3, rgba(K.lt, .8)] });
  for (const sx of [-1, 1]) { ellipse(c, sx * 10, -60, 2.6, 2.2, '#D8C46A'); ellipse(c, sx * 10, -60, .8, 2, '#1A1A1A'); }
  if (open > .85) { const f = (open - .85) / .15 * 14; c.strokeStyle = '#8E2A30'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -45); c.lineTo(0, -45 + f); c.lineTo(-3, -40 + f); c.moveTo(0, -45 + f); c.lineTo(3, -40 + f); c.stroke(); }
  c.restore();
}

function poKaliya(c, o = {}) {
  const K = KR.kaliya, ph = (o.ph || 0) * TAU, k = o.k || 2, dip = o.dip || 0, hd = o.hand || [230, -330];
  const neck = (P, W) => {
    poFill(c, poLimb(P, W), K.base, { sh: [10, 0, 10, rgba(K.dk, .9)], hi: [-8, 0, 8, rgba(K.lt, .7)] });
    poFill(c, poLimb(P.map(([x, y]) => [x, y]), W.map(w => w * .38)), K.belly, { sh: [3, 0, 3, rgba(K.bellyDk, .7)], alpha: .9 });
  };
  // the outer hoods, raised round him, swaying
  const H = [[-300, -10, -.4, 1.3, 0], [300, -10, .4, 1.3, 1.4], [-168, -90, -.18, 1.4, 2.6], [168, -90, .18, 1.4, 3.7]];
  for (const [x, y, a, s, off] of H) {
    const w = Math.sin(ph * k + off) * 6, bx = x * .3, P = [[bx, 150], [x * .6, 110], [x * .9 + w * .3, y + 90], [x + w, y + 60 * s]];
    neck(P, [72, 68, 62, 56]);
    poKaliyaHood(c, x + w, y, a + w * .004, s, { open: .5 + .5 * Math.sin(ph * k + off) });
  }
  // the tail: out of the water on his left, rising to his hand
  const tw = Math.sin(ph * k + .5) * 8;
  const tail = [[330, 150], [370, 60], [360, -60], [320, -170], [hd[0] + 40, hd[1] + 50 + tw * .3], [hd[0], hd[1]], [hd[0] - 34, hd[1] - 30 + tw], [hd[0] - 50, hd[1] - 70 + tw]];
  poFill(c, poLimb(tail, [52, 44, 36, 28, 20, 16, 11, 4]), K.base, { sh: [8, 0, 8, rgba(K.dk, .9)], hi: [-6, 0, 6, rgba(K.lt, .7)] });
  // the centre hood, bowed under his foot
  neck([[0, 150], [0, 130], [2, 110 + dip], [0, 92 + dip]], [84, 80, 74, 66]);
  poKaliyaHood(c, 0, 40 + dip, 0, 1.4, { open: 0 });
}

function poKrishnaDance(c, o = {}) {
  const sk = KR.skin, Y = PO.silk, M = PO.maroon, G = PO.gold, ph = (o.ph || 0) * TAU, k = o.k || 2, lift = o.lift ?? .5;
  // the dupatta: its two ends hanging from his elbows, lifting as he turns
  const sw = Math.sin(ph * k) * 10;
  poFill(c, poLimb([[-100, -128], [-118, -60 + sw * .3], [-128, 20 + sw], [-122, 90 + sw * 1.4]], [14, 20, 18, 6]), M.base, { sh: [6, 0, 6, rgba(M.dk, .85)], hi: [-5, 0, 5, rgba(M.lt, .6)] });
  poFill(c, poLimb([[100, -150], [124, -70 - sw * .3], [136, 10 - sw], [150, 80 - sw * 1.4]], [14, 20, 18, 6]), M.base, { sh: [6, 0, 6, rgba(M.dk, .85)], hi: [-5, 0, 5, rgba(M.lt, .6)] });
  // the raised leg (his left, our right): the thigh out, the shin folded back down, the foot pointed
  const kx = 112, ky = 96 - lift * 26, ax = 92 + lift * 4, ay = 214 - lift * 30;
  poFill(c, poLimb([[22, 40], [70, 70], [kx, ky]], [62, 54, 44]), sk.base, { sh: [0, 10, 9, rgba(sk.dk, .85)], hi: [0, -6, 6, rgba(sk.lt, .7)] });
  poFill(c, poLimb([[kx, ky], [kx - 4, (ky + ay) / 2], [ax, ay]], [42, 38, 26]), sk.base, { sh: [8, 0, 8, rgba(sk.dk, .85)], hi: [-6, 0, 6, rgba(sk.lt, .7)] });
  c.save(); c.translate(ax, ay); c.rotate(.5 - lift * .2);
  poFill(c, [[-12, -4], [12, -6], [18, 12], [14, 34], [6, 46, 1], [-4, 44], [-8, 24], [-14, 8]], sk.base, { sh: [6, 0, 5, rgba(sk.dk, .85)], hi: [-4, 0, 4, rgba(sk.lt, .7)],
    inside: () => poLine(c, [[10, 0], [16, 24], [8, 44]], '#A8303A', 5) });
  poDots(c, [[-12, -2], [0, -6], [12, -6]], 3.2, 6);
  c.restore();
  // the standing leg (his right, our left), on the hood
  poFill(c, poLimb([[-22, 40], [-28, 120], [-30, 200], [-28, 280], [-24, 340]], [64, 54, 42, 38, 26]), sk.base, { sh: [-8, 0, 8, rgba(sk.dk, .85)], hi: [6, 0, 6, rgba(sk.lt, .7)] });
  poFill(c, [[-40, 334], [-12, 334], [-4, 352], [4, 362, 1], [-50, 364, 1], [-52, 350]], sk.base, { sh: [0, 4, 4, rgba(sk.dk, .85)], hi: [0, -3, 3, rgba(sk.lt, .7)],
    inside: () => poLine(c, [[-52, 362], [4, 362]], '#A8303A', 4) });
  poDots(c, [[-42, 330], [-26, 326], [-10, 330]], 3.2, 6);
  // the pitambar: yellow silk to the knees, flaring with the dance, its ends flying
  const fl = Math.sin(ph * k + .7) * 8;
  poFill(c, [[-40, -12], [40, -12], [56, 30], [90, 60], [120 - fl * .3, 96, 1], [70, 110], [40, 120], [10, 150 + fl * .4, 1], [-20, 120], [-56, 140 + fl * .5, 1], [-66, 92], [-52, 30]], Y.base,
    { sh: [0, 14, 12, rgba(Y.dk, .8)], hi: [0, -8, 8, rgba(Y.lt, .85)],
      inside: () => { for (const [a, b] of [[[-30, 10], [-50, 120]], [[-6, 10], [6, 130]], [[20, 10], [44, 110]], [[40, 20], [96, 86]]]) poFold(c, [a, b], 5, rgba(Y.dk, .5), 4); } });
  poBorder(c, [[120 - fl * .3, 96], [70, 110], [40, 120], [10, 150 + fl * .4], [-20, 120], [-56, 140 + fl * .5]], 6);
  poFill(c, poLimb([[0, 0], [8, 60], [2, 130 + fl * .4], [12, 190 + fl]], [20, 22, 18, 10]), Y.base, { sh: [5, 0, 5, rgba(Y.dk, .8)], hi: [-4, 0, 4, rgba(Y.lt, .8)] });   // the front end
  // the torso
  poFill(c, [[-22, -194], [-60, -180], [-74, -160], [-70, -126], [-56, -86], [-44, -44], [-42, -10], [42, -10], [44, -44], [56, -86], [70, -126], [74, -160], [60, -180], [22, -194]], sk.base,
    { sh: [[-10, 6, 12, rgba(sk.dk, .8)], [10, 6, 12, rgba(sk.dk, .5)]], hi: [0, -8, 10, rgba(sk.lt, .7)],
      inside: () => { poFold(c, [[-48, -120], [0, -110], [48, -120]], 6, rgba(sk.dk, .35), 6); ellipse(c, 0, -40, 3, 4, rgba(sk.dk, .9)); } });
  poBorder(c, [[-42, -12], [0, -8], [42, -12]], 8);                                          // the waist band
  poDots(c, [[-40, -6], [-20, -2], [0, 0], [20, -2], [40, -6]], 2.4, 6, '#F2EEE2', false);
  c.save(); c.translate(0, 36);
  // the right arm raised, the palm toward us (abhaya)
  poFill(c, poLimb([[-64, -196], [-110, -168], [-148, -150]], [40, 34, 28]), sk.base, { sh: [0, 8, 8, rgba(sk.dk, .85)], hi: [0, -6, 6, rgba(sk.lt, .7)] });
  poFill(c, poLimb([[-148, -150], [-156, -196], [-158, -236]], [28, 24, 20]), sk.base, { sh: [-6, 0, 6, rgba(sk.dk, .85)], hi: [5, 0, 5, rgba(sk.lt, .7)] });
  poFill(c, [[-172, -246], [-170, -272], [-164, -284], [-158, -280], [-156, -290], [-150, -286], [-146, -276], [-140, -272], [-140, -246], [-144, -232], [-170, -232]], sk.base,
    { sh: [-4, 2, 4, rgba(sk.dk, .85)], hi: [3, -2, 3, rgba(sk.lt, .7)], inside: () => { for (const x of [-163, -156, -149]) poLine(c, [[x, -250], [x, -278]], rgba(sk.dk, .5), 1.1); ellipse(c, -156, -246, 5, 5, 'rgba(176,50,56,.5)'); } });
  poBorder(c, [[-172, -230], [-158, -226], [-142, -230]], 6);
  poBorder(c, [[-104, -186], [-110, -168], [-116, -150]], 7);
  // the left arm up to the tail
  poFill(c, poLimb([[64, -196], [104, -224], [138, -244]], [40, 34, 28]), sk.base, { sh: [0, 8, 8, rgba(sk.dk, .85)], hi: [0, -6, 6, rgba(sk.lt, .7)] });
  poFill(c, poLimb([[138, -244], [158, -270], [172, -288]], [28, 24, 20]), sk.base, { sh: [4, 6, 6, rgba(sk.dk, .85)], hi: [-4, -4, 5, rgba(sk.lt, .7)] });
  poBorder(c, [[100, -240], [106, -224], [112, -206]], 7);
  poBorder(c, [[158, -280], [168, -270], [178, -262]], 6);
  // the necklaces and the vanamala to his knees
  poDots(c, [[-30, -222], [-16, -200], [0, -194], [16, -200], [30, -222]], 3, 7);
  dhGem(c, 0, -194, 5, PO.red);
  const vm = [[-44, -218], [-52, -140], [-48, -40], [-40, 40], [-34, 84], [-20, 92], [-6, 50], [6, -40], [22, -140], [40, -218]];
  limb(c, vm, vm.map(() => 11), '#5A7650', false);
  for (const [x, y] of poAlong(vm, 5)) ellipse(c, x, y - 1, 3.6, 3.6, '#7E9C6A');
  poAlong(vm, 50).forEach(([x, y], i) => { ellipse(c, x, y, 5, 5, i % 2 ? '#EDE6D4' : '#B0303A'); ellipse(c, x, y, 1.8, 1.8, G.lt); });
  // the neck and the head
  poFill(c, [[-18, -270], [18, -270], [24, -224], [-24, -224]], sk.base, { sh: [0, 6, 6, rgba(sk.dk, .8)] });
  poKrishnaHead(c, 0, -292, ph, k);
  // his hand round the tail (drawn last, over it)
  poFill(c, [[160, -300], [178, -308], [192, -300], [192, -282], [180, -276], [164, -280]], sk.base, { sh: [3, 4, 4, rgba(sk.dk, .85)], hi: [-3, -3, 3, rgba(sk.lt, .7)],
    inside: () => { for (const y of [-300, -292, -284]) poLine(c, [[176, y], [190, y + 2]], rgba(sk.dk, .5), 1.1); } });
  c.restore();
}

function poKrishnaHead(c, x, y, ph, k) {
  const sk = KR.skin, G = PO.gold;
  c.save(); c.translate(x, y); c.translate(0, 40); c.scale(1.3, 1.3); c.translate(0, -40);
  // hair behind, curls at the sides
  poFill(c, [[-46, -10], [-50, -40], [-36, -62], [0, -70], [36, -62], [50, -40], [46, -10], [52, 20], [40, 36], [30, 10], [-30, 10], [-40, 36], [-52, 20]], PO.hair, { hi: [0, -4, 5, 'rgba(110,100,110,.4)'] });
  // the face, a little round
  const F = [[0, -56, 1], [22, -54], [36, -42], [42, -20], [41, 2], [36, 22], [26, 36], [12, 44], [0, 46, 1]];
  poFill(c, [...F, ...arMir(F).reverse().slice(1, -1)], sk.base, { sh: [[-10, 4, 12, rgba(sk.dk, .7)], [10, 4, 12, rgba(sk.dk, .45)], [0, 8, 6, rgba(sk.dk, .35)]], hi: [0, -6, 10, rgba(sk.lt, .6)] });
  // hair over the brow
  poFill(c, [[-42, -20], [-40, -44], [-22, -60], [0, -64], [22, -60], [40, -44], [42, -20], [34, -36], [16, -44], [0, -42], [-16, -44], [-34, -36]], PO.hair);
  // eyes looking down at us, a little lowered; brows; the nose; the smile
  for (const s of [-1, 1]) {
    const ex = s * 17;
    const eye = poPath([[ex - s * 12, -8], [ex - s * 4, -10.5], [ex + s * 6, -10.5], [ex + s * 13, -8], [ex + s * 5, -4.5], [ex - s * 5, -4.5]]);
    c.save(); c.fillStyle = '#EDE4D8'; c.fill(eye); c.clip(eye); ellipse(c, ex, -5.8, 3.8, 3.8, '#1E1820'); c.restore();
    poLine(c, [[ex - s * 13, -8], [ex - s * 5, -11.2], [ex + s * 6, -11.2], [ex + s * 15, -8.6]], 'rgba(20,14,20,.95)', 2.4);
    poLine(c, [[ex - s * 9, -23], [ex + s * 1, -26], [ex + s * 12, -22]], 'rgba(20,14,20,.75)', 2);
  }
  c.save(); c.filter = 'blur(2px)'; poLine(c, [[3, -16], [5, 0], [6, 8]], rgba(sk.dk, .6), 3); c.restore();
  poLine(c, [[-5, 10], [0, 12], [5, 10]], 'rgba(30,24,40,.5)', 1.3);
  poFill(c, [[-11, 22], [-4, 20], [0, 21], [4, 20], [11, 22], [6, 27], [0, 28], [-6, 27]], '#8A4A5E');
  poLine(c, [[-12, 21], [0, 23.5], [12, 21]], 'rgba(40,20,30,.7)', 1.2);
  // the urdhva pundra and a gold mukut with a peacock feather
  poLine(c, [[-5, -30], [-6, -42]], '#F2EEE2', 2.4); poLine(c, [[5, -30], [6, -42]], '#F2EEE2', 2.4); poLine(c, [[0, -31], [0, -40]], PO.red, 2);
  // a small gold crown: a band, five petal points, a little peak
  poFill(c, [[-40, -50, 1], [-38, -62], [38, -62], [40, -50, 1]], G.base, { sh: [0, 4, 4, rgba(G.dk, .8)] });
  [[-30, -60, 18], [-15, -62, 22], [0, -63, 28], [15, -62, 22], [30, -60, 18]].forEach(([px, py, h]) =>
    poFill(c, [[px - 8, py + 2], [px - 6, py - h * .5], [px, py - h, 1], [px + 6, py - h * .5], [px + 8, py + 2]], G.base, { sh: [-4, 0, 4, rgba(G.dk, .7)], hi: [3, -3, 3, rgba(G.lt, .8)] }));
  // the feather, swaying
  const fw = Math.sin(ph * k + 1) * .06;
  c.save(); c.translate(16, -74); c.rotate(.3 + fw);
  poLine(c, [[0, 0], [2, -60], [0, -118]], '#6A6040', 2);
  for (let i = 0; i < 14; i++) { const yy = -14 - i * 7.4, w = 6 + Math.sin(i / 13 * Math.PI) * 14; poLine(c, [[0, yy], [-w, yy - 8]], 'rgba(86,120,96,.7)', 1.2); poLine(c, [[0, yy], [w, yy - 8]], 'rgba(86,120,96,.7)', 1.2); }
  ellipse(c, 0, -100, 15, 19, '#3E6A62'); ellipse(c, 0, -98, 10, 13, '#C99A3A'); ellipse(c, 0, -96, 6.4, 8.4, '#2E4C8A'); ellipse(c, 0, -95, 3.4, 4.4, '#18223E');
  c.restore();
  // makara kundalas
  for (const s of [-1, 1]) { poFill(c, [[s * 40, 4], [s * 50, 10], [s * 48, 26], [s * 40, 32], [s * 36, 20]], G.base, { sh: [s * 3, 2, 3, rgba(G.dk, .8)] }); ellipse(c, s * 44, 34, 3, 3, PO.red); }
  c.restore();
}
