// po_hanuman.js: Hanuman in flight, in the Pothi style (needs pothi.js, po_cast.js). Side on, flying right, the body
// near level: the far arm reaches out ahead, the near hand holds the gada under his chest, the legs trail, the tail
// curls up behind; a maroon dhoti whose ends stream back, a saffron scarf. Drawn about the hip at (0, 0), facing +x,
// about 820 px from the tail's tip to his fingers; place it with a transform.
//   poHanumanFly(c, o): o.ph (0..1, the loop's phase: cloth, tail, hair flutter), o.k (whole flutter cycles per loop)
const HN = {
  skin: { base: '#B9733F', lt: '#D69460', dk: '#874A26', far: '#9C5E34' },
  face: { base: '#D9A77C', lt: '#EFC9A2', dk: '#A97650' },
  scarf: { base: '#D7A43C', lt: '#EDC66A', dk: '#A57A22' }
};
function poHanumanFly(c, o = {}) {
  const sk = HN.skin, M = PO.maroon, G = PO.gold, Sc = HN.scarf, ph = (o.ph || 0) * TAU, k = o.k || 2;
  // a wave travelling back along a streamer: u (0 at the root .. 1 at the end) → a sideways offset
  const wv = (u, amp, sp = 1, off = 0) => Math.sin(ph * k * sp - u * 5.5 + off) * amp * u;
  const stream = (P, amp, sp, off) => P.map(([x, y], i) => [x, y + wv(i / (P.length - 1), amp, sp, off)]);
  // a foot pointed back (toes behind him), the sole turned up: ankle at (x, y), a: the shin's direction
  const foot = (x, y, a, col) => {
    c.save(); c.translate(x, y); c.rotate(a);
    poFill(c, [[6, -15], [-10, -19], [-30, -17], [-50, -12], [-62, -6, 1], [-60, 2], [-46, 6], [-26, 12], [-4, 16], [8, 12]], col,
      { sh: [0, 6, 5, rgba(sk.dk, .8)], hi: [0, -5, 4, rgba(sk.lt, .7)], inside: () => { poLine(c, [[-12, -18], [-40, -15], [-60, -7]], 'rgba(170,48,52,.75)', 4); } });
    poBorder(c, [[6, -15], [9, 0], [8, 12]], 5);
    c.restore();
  };

  // ---- the tail: up from the small of his back, a long S curling at the tip
  const tail = stream([[-20, -26], [-60, -86], [-124, -134], [-212, -156], [-312, -146], [-396, -116], [-446, -118], [-468, -148]], 26, 1, .6);
  poFill(c, poLimb(tail, [26, 21, 17, 15, 14, 13, 12, 9]), sk.base, { sh: [0, 7, 6, rgba(sk.dk, .85)], hi: [0, -5, 4, rgba(sk.lt, .8)] });

  // ---- the far leg, a shade darker, bent, the shin lifting behind
  poFill(c, poLimb([[-14, -16], [-70, -18], [-136, -12], [-190, -34], [-236, -62]], [74, 62, 44, 44, 26]), sk.far, { sh: [0, 10, 9, rgba(sk.dk, .9)], hi: [0, -6, 6, rgba(sk.lt, .5)] });
  foot(-236, -62, -.5, sk.far);

  // ---- the dhoti's end and the scarf, streaming back behind him
  const end1 = stream([[-20, -34], [-90, -62], [-170, -72], [-250, -62], [-330, -76], [-390, -70]], 30, 1, 0);
  poFill(c, poLimb(end1, [24, 34, 34, 28, 18, 6]), M.base, { sh: [0, 8, 8, rgba(M.dk, .85)], hi: [0, -6, 6, rgba(M.lt, .6)] });
  poBorder(c, end1.slice(1).map(([x, y]) => [x, y - 15]), 4);
  const scarf = stream([[150, -56], [90, -78], [10, -102], [-80, -116], [-190, -110], [-290, -126], [-360, -120]], 34, 1.2, 1.4);
  poFill(c, poLimb(scarf, [20, 26, 30, 30, 26, 18, 6]), Sc.base, { sh: [0, 9, 8, rgba(Sc.dk, .8)], hi: [0, -7, 6, rgba(Sc.lt, .8)],
    inside: () => poFold(c, scarf.slice(1, -1).map(([x, y]) => [x, y + 4]), 3, rgba(Sc.dk, .5), 2) });

  // ---- the far arm, reaching out ahead and up, the hand open, fingers together
  poFill(c, poLimb([[156, -44], [208, -58], [258, -72], [306, -86], [350, -100]], [50, 44, 34, 30, 25]), sk.far, { sh: [0, 9, 8, rgba(sk.dk, .85)], hi: [0, -7, 6, rgba(sk.lt, .7)] });
  c.save(); c.translate(350, -100); c.rotate(-.24);
  poFill(c, [[-4, -12], [20, -15], [44, -14], [66, -11], [74, -6, 1], [66, -1], [44, 2], [30, 6], [40, 12], [42, 17], [30, 18], [12, 13], [-4, 12]], sk.far,
    { sh: [0, 5, 4, rgba(sk.dk, .8)], hi: [0, -4, 3, rgba(sk.lt, .7)],
      inside: () => { for (const y of [-9, -4]) poLine(c, [[30, y], [68, y + 1]], rgba(sk.dk, .45), 1.2); } });
  poBorder(c, [[-2, -13], [0, 0], [-2, 13]], 7);
  c.restore();
  poBorder(c, [[226, -84], [230, -64], [232, -44]], 8);                                       // the armlet

  // ---- the torso: a deep chest underneath, a narrow waist, the back along the top
  const torso = [[-24, -20], [-14, -38], [30, -46], [80, -54], [124, -60], [154, -56], [172, -44], [182, -24], [184, 0], [176, 24], [158, 46], [122, 50], [84, 38], [40, 30], [0, 30], [-22, 12]];
  poFill(c, torso, sk.base, { sh: [0, 18, 14, rgba(sk.dk, .9)], hi: [0, -12, 10, rgba(sk.lt, .9)],
    inside: () => { poFold(c, [[124, -10], [160, 8], [168, 34]], 7, rgba(sk.dk, .45), 5); poFold(c, [[96, 18], [118, 36]], 4, rgba(sk.dk, .3), 3); poFold(c, [[40, -38], [110, -48]], 6, rgba(sk.lt, .6), 4); } });
  poLine(c, [[170, -44], [140, -10], [104, 18], [60, 30]], 'rgba(244,236,214,.85)', 2);    // the sacred thread
  poDots(c, [[180, -28], [180, -6], [172, 16]], 3, 7);                                       // a gold necklace
  dhGem(c, 178, -4, 5, PO.red);

  // ---- the near leg trailing, then the dhoti over the hips and thighs
  poFill(c, poLimb([[-4, 8], [-72, 20], [-146, 30], [-204, 26], [-262, 10]], [82, 68, 46, 48, 28]), sk.base, { sh: [0, 12, 10, rgba(sk.dk, .9)], hi: [0, -8, 8, rgba(sk.lt, .8)],
    inside: () => poFold(c, [[-150, 26], [-200, 16], [-250, 6]], 5, rgba(sk.lt, .6), 4) });
  foot(-262, 10, -.25, sk.base);
  const dh = [[20, -40], [14, 30], [-30, 46], [-90, 52], [-128, 46, 1], [-126, 6], [-132, -30, 1], [-90, -40], [-40, -44]];
  poFill(c, dh, M.base, { sh: [0, 14, 12, rgba(M.dk, .85)], hi: [0, -8, 8, rgba(M.lt, .6)],
    inside: () => { for (const y of [-20, 4, 26]) poFold(c, [[4, y - 8], [-60, y], [-124, y + 4]], 4, rgba(M.dk, .5), 3); for (const [x, y] of [[-30, -20], [-70, 0], [-100, -24], [-40, 20], [-100, 28]]) ellipse(c, x, y, 2.8, 3.8, G.base); } });
  poBorder(c, [[-128, 48], [-127, 8], [-132, -30]], 7);
  poFill(c, [[22, -42], [30, -40], [24, 32], [14, 32]], G.base, { sh: [4, 0, 3, rgba(G.dk, .8)], hi: [-3, 0, 3, rgba(G.lt, .8)] });   // the waist band

  // ---- the gada under him, its head below his belly; the near arm bent, the fist round the shaft
  const gx0 = 226, gy0 = 64, gx1 = 82, gy1 = 92;
  poLine(c, [[gx1, gy1], [gx0, gy0]], G.dk, 12); poLine(c, [[gx1, gy1 - 1], [gx0, gy0 - 1]], G.base, 8); poLine(c, [[gx1 + 10, gy1 - 4], [gx0, gy0 - 3]], rgba(G.lt, .8), 2);
  ellipse(c, gx0 + 4, gy0 - 1, 10, 10, G.base); ellipse(c, gx0 + 2, gy0 - 3, 4, 4, G.lt);
  c.save(); c.translate(56, 100); c.rotate(-.17);
  poFill(c, [[-50, 0], [-42, -28], [-14, -42], [16, -42], [44, -28], [54, 0], [44, 28], [16, 42], [-14, 42], [-42, 28]], G.base, { sh: [0, 14, 12, rgba(G.dk, .9)], hi: [-6, -10, 10, rgba(G.lt, .9)],
    inside: () => { for (const x of [-28, -8, 12, 32]) poFold(c, [[x, -40], [x + 4, 0], [x, 40]], 3, rgba(G.dk, .55), 2); poBorder(c, [[-52, 0], [54, 0]], 5); } });
  poFill(c, [[46, -11], [64, -9], [64, 9], [46, 11]], G.base, { sh: [0, 4, 3, rgba(G.dk, .8)] });
  c.restore();
  poFill(c, poLimb([[150, -16], [140, 20], [126, 54]], [46, 40, 32]), sk.base, { sh: [8, 6, 8, rgba(sk.dk, .8)], hi: [-6, -4, 6, rgba(sk.lt, .8)] });
  poFill(c, poLimb([[126, 54], [158, 68], [186, 72]], [32, 29, 24]), sk.base, { sh: [0, 8, 6, rgba(sk.dk, .8)], hi: [0, -5, 5, rgba(sk.lt, .8)] });
  poFill(c, [[180, 54], [200, 52], [212, 60], [212, 78], [200, 86], [182, 84], [176, 70]], sk.base, { sh: [0, 6, 5, rgba(sk.dk, .8)], hi: [0, -4, 4, rgba(sk.lt, .8)],
    inside: () => { for (const y of [61, 69, 77]) poLine(c, [[200, y], [211, y + 1]], rgba(sk.dk, .5), 1.2); } });
  poBorder(c, [[174, 60], [176, 72], [178, 84]], 6);
  poBorder(c, [[128, 2], [146, 8], [162, 12]], 8);

  // ---- the neck and the head, lifted, looking ahead
  poFill(c, poLimb([[160, -30], [184, -46], [204, -58]], [62, 56, 50]), sk.base, { sh: [0, 10, 8, rgba(sk.dk, .8)] });
  poHanumanHead(c, 216, -76, -.2, o);
}

// the head in profile facing +x: the vanara's muzzle and full jaw (hanu), a gold kirita, locks blown back
function poHanumanHead(c, x, y, r, o = {}) {
  const sk = HN.skin, F = HN.face, G = PO.gold, ph = (o.ph || 0) * TAU, k = o.k || 2;
  c.save(); c.translate(x, y); c.rotate(r); c.scale(1.22, 1.22);
  // the locks, streaming back
  for (let i = 0; i < 4; i++) {
    const w = Math.sin(ph * k - i) * 5, by = -6 + i * 10;
    poFill(c, poLimb([[-14, by - 14], [-44, by - 8 + w * .5], [-74, by - 2 + w], [-98 - i * 6, by + 6 + w * 1.4]], [22, 18, 12, 4]), PO.hair, { hi: [0, -3, 3, 'rgba(110,90,80,.35)'] });
  }
  // the head and face: a round skull, a brow ridge, the flat nose, the pouting muzzle and the full jaw
  const head = [[16, -32], [32, -22], [39, -12], [36, -3], [46, 3], [55, 9], [60, 18], [57, 27], [50, 33], [48, 40], [36, 50], [18, 52], [2, 44], [-14, 30], [-30, 12], [-34, -12], [-24, -32], [-2, -40]];
  poFill(c, head, sk.base, { sh: [[-12, 6, 12, rgba(sk.dk, .7)], [0, 8, 6, rgba(sk.dk, .4)]], hi: [6, -6, 6, rgba(sk.lt, .7)] });
  // the pale muzzle and cheek
  poFill(c, [[34, -2], [46, 3], [55, 9], [60, 18], [57, 27], [50, 33], [48, 40], [36, 50], [18, 52], [10, 38], [14, 20], [24, 6]], F.base,
    { sh: [[-8, 6, 8, rgba(F.dk, .6)], [0, 6, 4, rgba(F.dk, .35)]], hi: [4, -4, 4, rgba(F.lt, .8)] });
  poLine(c, [[56, 24], [48, 27], [40, 27]], rgba('#5A2E22', .8), 1.8);                        // the mouth
  ellipse(c, 52, 9, 2.4, 1.8, rgba('#5A2E22', .6), .3);                                    // the nostril
  // the eye, open, looking ahead under the brow
  poFill(c, [[34, -6.5], [28, -9.5], [21, -9.5], [16, -6.5], [21, -4.2], [28, -4.4]], '#F1E6D2');
  ellipse(c, 27.5, -6.8, 2.6, 2.6, '#2A1C18');
  poLine(c, [[35, -6.5], [28, -10.4], [20, -10.4], [14, -6.6]], 'rgba(40,24,20,.9)', 2);
  poLine(c, [[39, -14], [30, -18], [18, -17]], 'rgba(60,34,24,.7)', 2.2);                   // the brow
  poLine(c, [[30, -18], [27, -34]], PO.red, 3); poLine(c, [[31, -19], [29, -30]], 'rgba(255,220,180,.6)', 1);   // the tilak
  // the ear and a kundala
  poFill(c, [[-6, -10], [2, -4], [2, 10], [-4, 16], [-12, 8], [-12, -4]], sk.base, { sh: [-3, 3, 3, rgba(sk.dk, .7)] });
  poFill(c, [[-6, 16], [2, 20], [4, 30], [-2, 40], [-10, 38], [-6, 30], [-10, 24]], G.base, { sh: [3, 2, 3, rgba(G.dk, .8)], hi: [-2, -2, 2, rgba(G.lt, .8)] });
  // the kirita: a gold band, petal points, a tall tier and a finial
  poFill(c, [[30, -26, 1], [26, -42], [16, -60], [-2, -70], [-20, -70], [-32, -60], [-38, -44], [-34, -28, 1]], G.base, { sh: [-10, 0, 10, rgba(G.dk, .8)], hi: [8, -4, 8, rgba(G.lt, .8)] });
  [[22, -38], [6, -42], [-12, -42], [-28, -38]].forEach(([px, py], i) => {
    const h = 22 - Math.abs(i - 1.5) * 3;
    poFill(c, [[px - 8, py + 4], [px - 6, py - h * .5], [px, py - h, 1], [px + 6, py - h * .5], [px + 8, py + 4]], G.base, { sh: [-4, 0, 4, rgba(G.dk, .7)], hi: [3, -3, 3, rgba(G.lt, .8)] });
    poLine(c, [[px - 4, py], [px - 3, py - h * .45], [px, py - h * .8], [px + 3, py - h * .45], [px + 4, py]], rgba(G.dk, .6), 1.1);
  });
  poFill(c, [[-2, -68], [-6, -80], [-10, -90, 1], [-14, -80], [-18, -69]], G.base, { sh: [-3, 0, 3, rgba(G.dk, .8)] });
  ellipse(c, -10, -76, 2.6, 2.6, PO.red);
  poBorder(c, [[32, -28], [0, -34], [-34, -28]], 7);
  dhGem(c, 0, -34, 3.6, PO.red);
  c.restore();
}
