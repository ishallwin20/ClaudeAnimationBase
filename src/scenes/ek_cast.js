// ek_cast.js: the designs for the two Ekadashi cinemagraphs (Painterly; see PAINTERLY_GUIDE.md). Load after
// dhan_cast.js and tulsi_cast.js (Vishnu's head is their trHead rig through headAt; the Shaligram is tvStone).
//
//   "Shantakaram": Vishnu asleep on Shesha on the ocean of milk at dawn (bhujaga-shayanam, lying on the serpent;
//   padma-nabham, the lotus from his navel). Designs in stage px (1080 wide; the sky runs up to `top`, which is 0 in a
//   reel and negative in a taller wallpaper):
//     ekSea(c, top)     the sky and the ocean of milk (full frame)
//     ekHood(c)         Shesha's seven hoods, fanned over his head (EK_HOOD_BOX; sways about EK_NECK)
//     ekBed(c)          Shesha's coils and Vishnu reclining on them (EK_BED_BOX)
//     ekCloth(ph)       the end of his uttariya hanging over the coils, ph 0..1 round one flutter (EK_CLOTH_BOX)
//     ekNavel(ph, b)    the lotus on its stalk from his navel, ph a sway, b the bloom 0 (bud) .. 1 (EK_LOTUS_BOX)
//     ekPad(i)          a lotus pad (with a flower) floating in front (EK_PADS[i])
const EK_HZ = 1180;                                   // the horizon
const EK_FS = 1.2, EK_FA = [600, 1350];               // the figure is drawn in its own frame, scaled EK_FS about EK_FA
const EKF = (x, y) => [EK_FA[0] + (x - EK_FA[0]) * EK_FS, EK_FA[1] + (y - EK_FA[1]) * EK_FS];
const EK_HF = [300, 1112], EK_TILT = -.12, EK_HK = .72;   // his face, in the figure's frame
const EK_FACE = EKF(...EK_HF);
const EK_HALO = [EK_FACE[0] - 2, EK_FACE[1] - 76], EK_HALO_R = 150;
const EK_NECK = [200, 1430];                          // where Shesha's neck leaves the coils (the hoods sway about it)
const EK_HOODC = [EK_FACE[0] + 6, EK_FACE[1] - 40];  // the fan's centre
const EK_NAVEL = EKF(583, 1294), EK_LOTUS = [800, 890];
const EK_SH = { base: '#3F4D72', dk: '#1C2440', lt: '#7E8EB8', belly: '#EADFC4', bellyDk: '#B8A888' };
const EK_SILK = { base: '#F2B82A', dk: '#B47A10', lt: '#FFE58A' };
const EK_MAROON = { base: '#8E1C2A', dk: '#4E0A14', lt: '#C2404E' };
const EK_HOOD_BOX = [0, 600, 620, 880];
const EK_BED_BOX = [40, 800, 1040, 900];
const EK_CLOTH_BOX = [360, 1300, 220, 300];
const EK_LOTUS_BOX = [540, 780, 380, 540];
const EK_PADS = [[150, 1772, 1.1], [870, 1718, 1], [990, 1846, .8], [640, 1872, .7]];
const EK_BED_FINE = [[...EK_FACE, 84], [...EKF(262, 1196), 40], [...EKF(704, 1302), 36], [...EKF(912, 1312), 46]];
const EK_BED_KEEP = [[EK_FACE[0], EK_FACE[1] + 4, 72, .7]];
const EK_SKIN = VS_BLUE;

// ---------- the sky and the ocean of milk (design) ----------
function ekSea(c, top = 0) {
  const R = lcg(81), H0 = top, hz = EK_HZ;
  // the sky: warm paper at the top, a peach-gold dawn down at the horizon
  c.fillStyle = ptLin(c, 0, H0, 0, hz, [[0, '#F4EDE0'], [.45, '#F6E8D2'], [.8, '#F6DDB8'], [1, '#F2C894']]); c.fillRect(0, H0, PT_W, hz - H0);
  if (!(typeof EK_FLAT !== 'undefined' && EK_FLAT)) ptMottle(c, 0, H0, PT_W, hz, 240, ['#F8F2E6', '#EFE2CC', '#F4E4CA', '#FBF6EC'], R, 30, 120, .3);
  // the dawn behind him: a broad glow low on the left
  c.fillStyle = ptRad(c, 300, hz - 40, 10, 760, [[0, 'rgba(255,214,150,.55)'], [.5, 'rgba(255,220,170,.18)'], [1, 'rgba(255,230,190,0)']]); c.fillRect(0, H0, PT_W, hz - H0 + 10);
  // long soft cloud bands, lit pink-gold from below
  for (let i = 0; i < 9; i++) {
    const y = hz - 80 - Math.pow(R(), 1.4) * (hz - H0 - 380), x = R() * 1200 - 60, w = 160 + R() * 260, h = 10 + R() * 14;
    ellipse(c, x, y, w, h, `rgba(246,${200 + R() * 30 | 0},${170 + R() * 30 | 0},${.35 + R() * .25})`);
    ellipse(c, x + 10, y + h * .5, w * .8, h * .45, 'rgba(255,240,220,.4)');
  }
  // the ocean of milk: pale and pearly at the horizon, deepening to teal in front
  c.fillStyle = ptLin(c, 0, hz, 0, PT_H, [[0, '#F2EEE6'], [.12, '#DCE6E2'], [.4, '#A9C8C6'], [.75, '#6E9EA4'], [1, '#41747E']]); c.fillRect(0, hz, PT_W, PT_H - hz);
  // rows of soft swells: a lit crest, a shaded trough
  for (let r = 0; r < 30; r++) {
    const u = r / 30, y = hz + 8 + Math.pow(u, 1.6) * (PT_H - hz), a = .16 + u * .22;
    for (let i = 0; i < 3 + r / 6; i++) {
      const x = R() * 1240 - 80, w = 70 + u * 240 + R() * 140, b = 3 + u * 8;
      limb(c, [[x - w, y + b], [x - w * .5, y - b * .2], [x, y + b * .4], [x + w * .5, y - b * .3], [x + w, y + b]], [1, 2 + u * 4, 2.5 + u * 5, 2 + u * 4, 1], `rgba(255,252,244,${a * .8})`, false);
      limb(c, [[x - w * .8, y + 10 + u * 14], [x, y + 13 + u * 16], [x + w * .8, y + 10 + u * 14]], [1, 3 + u * 8, 1], `rgba(30,70,84,${a * .5})`, false);
    }
  }
  if (!(typeof EK_FLAT !== 'undefined' && EK_FLAT)) ptMottle(c, 0, hz, PT_W, PT_H, 160, ['#CFE0DC', '#8DB4B6', '#E8EFEA', '#5C8C94'], R, 20, 80, .2);
  // the dawn's path on the water, under him
  c.save(); c.translate(300, hz + 60); c.scale(1, .5); glow(c, 0, 0, 240, '#FFE2AA', .45, 'source-over'); c.restore();
  // Shesha's shadow and reflection under the coils
  c.save(); c.translate(590, 1640); c.scale(1, .16); glow(c, 0, 0, 560, '#1E3A48', .6, 'source-over'); c.restore();
  for (let i = 0; i < 8; i++) { const y = 1630 + i * 16, w = 430 - i * 30; limb(c, [[590 - w, y], [590, y + 4], [590 + w, y]], [3, 8 - i * .6, 3], `rgba(34,44,80,${.3 - i * .03})`, false); }
}

// ---------- Shesha's hoods: seven, fanned over his head ----------
// one hood on its neck, pointing up from its base (0, 0), length l: the neck widens into a tall hood, slate behind, its
// cream face lined with scales; a small flat head on top bows forward over him
const EK_HOOD_TIPS = [];   // where each head sits (stage px), filled by ekHood, for the tongue flicks
function ekOneHood(c, x, y, a, l, w) {
  c.save(); c.translate(x, y); c.rotate(a);
  const h = l, back = `M ${-w * .3} 0 C ${-w * .5} ${-h * .25} ${-w * 1.05} ${-h * .5} ${-w} ${-h * .74} C ${-w * .92} ${-h * .92} ${-w * .4} ${-h} 0 ${-h * 1.01} C ${w * .4} ${-h} ${w * .92} ${-h * .92} ${w} ${-h * .74} C ${w * 1.05} ${-h * .5} ${w * .5} ${-h * .25} ${w * .3} 0 Z`;
  ptShape(c, back, ptLin(c, -w, 0, w, 0, [[0, EK_SH.dk], [.3, EK_SH.base], [.55, EK_SH.lt], [.8, EK_SH.base], [1, EK_SH.dk]]));
  const fw = w * .72, face = `M ${-fw * .3} ${-h * .1} C ${-fw * .6} ${-h * .3} ${-fw * 1.05} ${-h * .52} ${-fw} ${-h * .74} C ${-fw * .9} ${-h * .88} ${-fw * .4} ${-h * .94} 0 ${-h * .95} C ${fw * .4} ${-h * .94} ${fw * .9} ${-h * .88} ${fw} ${-h * .74} C ${fw * 1.05} ${-h * .52} ${fw * .6} ${-h * .3} ${fw * .3} ${-h * .1} Z`;
  ptShape(c, face, ptLin(c, 0, -h, 0, 0, [[0, '#F2E6C8'], [.45, '#E2D2AC'], [1, '#A89470']]));
  c.strokeStyle = 'rgba(60,50,40,.45)'; c.lineWidth = 3; c.stroke(new Path2D(face));
  inside(c, face, () => {
    for (let k = 0; k < 14; k++) { const yy = -h * (.12 + k * .06); limb(c, [[-fw, yy + 5], [0, yy], [fw, yy + 5]], [1.6, 2.6, 1.6], 'rgba(110,88,60,.45)', false); }
    ellipse(c, fw * .5, -h * .5, fw * .5, h * .4, 'rgba(90,70,50,.18)');
    limb(c, [[0, -h * .1], [0, -h * .9]], [2, 2], 'rgba(130,108,76,.35)', false);
    ellipse(c, -fw * .4, -h * .6, fw * .25, h * .2, 'rgba(255,255,255,.25)');
  });
  // the head, low and flat over the top of the hood, its snout toward us
  // (seen from above and in front: a broad crown tapering to the snout, which bows down over the hood's face)
  const hy = -h * 1.0, hw = w * .5, head = `M ${-hw} ${hy - hw * .2} C ${-hw} ${hy - hw * .75} ${hw} ${hy - hw * .75} ${hw} ${hy - hw * .2} C ${hw * .95} ${hy + hw * .35} ${hw * .4} ${hy + hw * .9} 0 ${hy + hw * 1.0} C ${-hw * .4} ${hy + hw * .9} ${-hw * .95} ${hy + hw * .35} ${-hw} ${hy - hw * .2} Z`;
  ptShape(c, head, ptRad(c, -hw * .2, hy - hw * .3, 2, hw * 1.3, [[0, EK_SH.lt], [.5, EK_SH.base], [1, EK_SH.dk]]));
  inside(c, head, () => { for (let k = 0; k < 3; k++) ellipse(c, 0, hy - hw * .2 + k * hw * .28, hw * (.5 - k * .1), hw * .1, 'rgba(20,26,50,.3)'); });
  for (const sd of [-1, 1]) { ellipse(c, sd * hw * .6, hy + hw * .05, hw * .17, hw * .14, '#F6D46A', sd * .4); ellipse(c, sd * hw * .6, hy + hw * .05, hw * .05, hw * .12, '#140C08', sd * .4); }
  for (const sd of [-1, 1]) ellipse(c, sd * hw * .12, hy + hw * .82, hw * .05, hw * .04, '#0C1024');
  dhGem(c, 0, hy - hw * .45, w * .08, '#B0182C');
  c.restore();
}
function ekHood(c) {
  const [cx, cy] = EK_HOODC;
  // the neck rising behind his head
  limb(c, [EK_NECK, [196, 1300], [214, 1180], [cx - 10, cy + 40]], [120, 112, 104, 96], EK_SH.dk);
  limb(c, [[EK_NECK[0] + 24, EK_NECK[1]], [222, 1300], [236, 1190]], [46, 42, 38], EK_SH.bellyDk);
  // seven hoods fanned like an umbrella over him, leaning toward his body; the outer ones first
  for (const i of [0, 6, 1, 5, 2, 4, 3]) {
    const f = i / 6, a = lerp(-1.25, 1.1, f), l = 350 - Math.abs(i - 3) * 22, w = 74 - Math.abs(i - 3) * 4;
    const bx = cx + Math.sin(a) * 30, by = cy + 30;
    ekOneHood(c, bx, by, a, l, w);
    const d = l - w * .5 + 2; EK_HOOD_TIPS[i] = [bx + Math.sin(a) * d, by - Math.cos(a) * d, a];
  }
  ptMottle(c, 0, 600, 620, 1480, 120, ['#2A3458', '#4C5C86', '#E4D8BC', '#1A2038'], lcg(83), 6, 22, .16);
  // the dawn behind: the hoods' tops warm, their under-side cool
  c.save(); c.globalCompositeOperation = 'source-atop';
  c.fillStyle = ptLin(c, 0, 640, 0, 1400, [[0, 'rgba(255,214,160,.16)'], [.6, 'rgba(255,214,160,0)'], [1, 'rgba(20,30,60,.2)']]); c.fillRect(0, 600, PT_W, 900);
  c.restore();
}

// ---------- Shesha's coils (one ring: its upper 'back' arc or lower 'front' arc) ----------
function ekCoil(c, cx, cy, rx, ry, w, half) {
  const P = [];
  for (let i = 0; i <= 28; i++) { const a = half === 'back' ? Math.PI + i / 28 * Math.PI : i / 28 * Math.PI; P.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  const dk = half === 'back';
  limb(c, P, P.map(() => w), dk ? EK_SH.dk : '#26304E');
  limb(c, P.map(([x, y]) => [x, y - w * .14]), P.map(() => w * .74), dk ? '#2E3A5C' : EK_SH.base);
  c.save(); c.globalAlpha = .5; limb(c, P.map(([x, y]) => [x, y - w * .3]), P.map(() => w * .2), EK_SH.lt); c.restore();
  // scales: rows of small dark arcs
  for (let i = 1; i < P.length - 1; i++) for (let k = -1; k <= 1; k++) {
    const [x, y] = P[i]; c.strokeStyle = `rgba(16,22,44,${dk ? .3 : .4})`; c.lineWidth = 2;
    c.beginPath(); c.arc(x + (k % 2) * 6, y + k * w * .2 - w * .06, 8, .2, Math.PI - .2); c.stroke();
  }
  if (!dk) {   // the cream belly showing below, in plates
    limb(c, P.map(([x, y]) => [x, y + w * .36]), P.map(() => w * .26), EK_SH.belly);
    for (let i = 1; i < P.length; i++) { const [x, y] = P[i]; limb(c, [[x, y + w * .26], [x + 2, y + w * .47]], [2, 2], 'rgba(150,130,96,.6)', false); }
  }
}
// a hand at rest, seen from the back: palm (x, y), pointing a, fingers together and a little curled
function ekHand(c, x, y, a, s, sk) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
  ptShape(c, 'M -18 -14 C -8 -22 14 -22 22 -14 C 28 0 26 16 20 26 L -16 26 C -24 14 -26 -2 -18 -14 Z', ptLin(c, -24, 0, 26, 0, [[0, sk.base], [.5, sk.lt], [1, sk.base]]));
  for (let k = 0; k < 4; k++) { const fx = -13 + k * 9; ptForm(c, [[fx, 22], [fx + 1, 40 - Math.abs(k - 1.5) * 3], [fx + 3, 52 - Math.abs(k - 1.5) * 5]], [10, 8.5, 7], sk, -.3, -.6, .4); ellipse(c, fx + 3, 52 - Math.abs(k - 1.5) * 5, 3, 2.4, '#C8303E'); }
  ptForm(c, [[-18, -4], [-30, 10], [-34, 26]], [12, 10, 8], sk, -.4, -.6, .4);   // the thumb
  dhBand(c, [[-24, -16], [0, -22], [24, -16]], 8);
  c.restore();
}
function ekBed(c) {
  const sk = EK_SKIN, R = lcg(85);
  // the coils: three rings, the lowest in the water
  ekCoil(c, 586, 1580, 454, 66, 96, 'back'); ekCoil(c, 586, 1580, 454, 66, 96, 'front');
  ekCoil(c, 600, 1500, 424, 60, 86, 'back'); ekCoil(c, 600, 1500, 424, 60, 86, 'front');
  // the top ring and the coils spiralling in inside it: the bed he lies on
  const IN = [[590, 1428, 392, 54, 76], [596, 1424, 290, 38, 66], [604, 1420, 190, 24, 58], [610, 1418, 96, 13, 50]];
  IN.forEach(r => ekCoil(c, ...r, 'back'));
  IN.slice().reverse().forEach(r => ekCoil(c, ...r, 'front'));
  // the tail curling up at the right, past his feet
  limb(c, [[1010, 1520], [1040, 1460], [1044, 1390], [1022, 1350], [1000, 1364]], [70, 56, 38, 22, 9], EK_SH.dk);
  limb(c, [[1006, 1516], [1034, 1458], [1036, 1394], [1018, 1356]], [48, 38, 24, 12], EK_SH.base);
  // ---- Vishnu, in his own frame (scaled EK_FS about EK_FA)
  ellipse(c, 610, 1388, 330, 20, 'rgba(10,14,32,.45)');   // his shadow on the coils
  c.save(); c.translate(...EK_FA); c.scale(EK_FS, EK_FS); c.translate(-EK_FA[0], -EK_FA[1]);
  // ---- his hair: long black locks falling behind his shoulder onto the coil
  for (const [P, w] of [[[[316, 1070], [352, 1130], [372, 1200], [396, 1262], [420, 1300]], 34], [[[300, 1076], [330, 1150], [344, 1230], [360, 1296]], 28], [[[332, 1080], [384, 1150], [420, 1220], [452, 1270]], 22]]) ptLock(c, P, w, R);
  // ---- his far (right) arm: elbow on the coil behind, the hand under his cheek
  ptForm(c, [[368, 1232], [322, 1272], [286, 1302]], [64, 58, 52], sk, .3, -.9, .45);
  dhBand(c, [[338, 1236], [350, 1256], [342, 1276]], 11);
  ptForm(c, [[286, 1302], [268, 1252], [262, 1206]], [52, 46, 40], sk, .45, -.5, .5);
  dhBand(c, [[244, 1222], [264, 1228], [284, 1222]], 9);
  ekHand(c, 262, 1196, Math.PI + .12, .82, sk);
  // ---- the pitambar: yellow silk from the waist to the ankles, the far knee raised
  const dhoti = 'M 588 1238 C 640 1222 700 1192 756 1180 C 800 1172 830 1200 852 1232 C 872 1258 896 1272 908 1280 L 912 1344 C 840 1356 700 1362 600 1356 C 566 1332 560 1260 588 1238 Z';
  ptShape(c, dhoti, ptLin(c, 0, 1186, 0, 1360, [[0, EK_SILK.lt], [.45, EK_SILK.base], [1, EK_SILK.dk]]));
  inside(c, dhoti, () => {
    for (let k = 0; k < 8; k++) limb(c, [[610 + k * 40, 1230 - Math.max(0, 4 - Math.abs(k - 4)) * 9], [626 + k * 40, 1300], [636 + k * 40, 1360]], [2.5, 3.5, 4], 'rgba(160,96,0,.35)');
    ellipse(c, 780, 1196, 64, 15, 'rgba(255,250,210,.55)', -.1); ellipse(c, 700, 1252, 90, 10, 'rgba(255,250,210,.3)');
    ellipse(c, 840, 1320, 120, 18, 'rgba(150,90,10,.25)');
    const RR = lcg(87); for (let i = 0; i < 40; i++) ellipse(c, 600 + RR() * 360, 1200 + RR() * 150, 3, 3, 'rgba(255,240,170,.5)');   // a woven gold dot
  });
  dhBand(c, [[600, 1354], [720, 1360], [850, 1352], [912, 1342]], 13);
  // the feet: soles toward us a little, red alta, gold anklets
  // the feet, side on: the far one crossed behind the near one, the soles red with alta, gold anklets at the hem
  for (const [fx, fy, a, s] of [[904, 1290, -.35, .92], [908, 1330, -.12, 1]]) {
    c.save(); c.translate(fx, fy); c.rotate(a); c.scale(s, s);
    const foot = 'M -4 -16 C 14 -22 40 -20 58 -12 C 70 -6 78 0 76 8 C 72 14 60 14 44 16 C 28 18 12 20 0 18 C -8 10 -10 -6 -4 -16 Z';
    ptShape(c, foot, ptLin(c, 0, -22, 0, 20, [[0, sk.lt], [.45, sk.base], [1, sk.dk]]));
    inside(c, foot, () => { limb(c, [[-6, 16], [30, 20], [70, 12], [78, 6]], [7, 8, 7, 5], '#C8303E', false); ellipse(c, 30, -10, 22, 4, `rgba(${sk.hl},.35)`); });
    for (let k = 0; k < 4; k++) ellipse(c, 66 + k * 2.4, -6 + k * 5.4, 6 - k * .6, 4.4 - k * .4, sk.base);
    ellipse(c, 72, -2, 3, 2, 'rgba(255,240,240,.6)');
    dhBeads(c, [[2, -20], [-4, 0], [2, 18]], 3.4, 6);
    c.restore();
  }
  // ---- the torso lying along the coil, the shoulders raised
  c.save(); c.translate(480, 1276); c.rotate(.1);
  const torso = 'M -140 -46 C -80 -66 70 -62 140 -34 C 154 -12 154 24 136 44 C 50 62 -70 60 -140 44 C -158 22 -158 -24 -140 -46 Z';
  ptShape(c, torso, ptRad(c, -30, -36, 10, 200, [[0, sk.lt], [.5, sk.base], [1, sk.dk]]));
  inside(c, torso, () => {
    ellipse(c, -60, -30, 60, 14, `rgba(${sk.hl},.32)`); ellipse(c, 80, 34, 70, 16, `rgba(${sk.sh},.3)`);
    ellipse(c, -50, 6, 46, 26, `rgba(${sk.sh},.14)`); ellipse(c, 30, -4, 40, 22, `rgba(${sk.sh},.12)`);   // the chest, the belly
    ellipse(c, 104, 8, 5, 4, `rgba(${sk.sh},.6)`);                                                         // the navel
  });
  // the sacred thread over his shoulder, the yellow uttariya across the chest
  limb(c, [[-132, -40], [-60, 4], [20, 34], [110, 46]], [3, 3, 3, 3], 'rgba(250,246,230,.9)', false);
  ptShape(c, 'M -138 -50 C -80 -40 0 -10 70 22 L 58 42 C -6 12 -80 -18 -146 -30 Z', ptLin(c, 0, -50, 0, 42, [[0, EK_SILK.lt], [1, '#D89A1A']]));
  // necklaces and the Kaustubha jewel
  dhBeads(c, [[-128, -40], [-96, -6], [-56, 8], [-24, -6]], 4.5, 8);
  dhBeads(c, [[-130, -30], [-90, 18], [-40, 30], [0, 14]], 4, 8, ['#F4F0E2', '#FFFFFF', '#FFFFFF']);
  dhGem(c, -62, 16, 10, '#B0182C');
  c.restore();
  // the vanamala: a long garland of forest flowers from his neck across his chest and down past the knee
  const G = [[352, 1218], [400, 1286], [470, 1330], [560, 1352], [660, 1340], [760, 1300], [800, 1250]];
  limb(c, G, G.map(() => 14), '#2E6A34', false);
  ptFlowers(c, G, 14, ['#F4F2E6', '#E2384A', '#F2A81E', '#FFFFFF', '#3E8E44'], lcg(89), 2);
  // ---- his near (left) arm resting along his side, the hand on his thigh
  ptForm(c, [[412, 1250], [474, 1302], [544, 1334]], [64, 58, 52], sk, -.2, -1, .5);
  dhBand(c, [[446, 1262], [464, 1284], [454, 1306]], 12);
  ptForm(c, [[544, 1334], [616, 1330], [686, 1308]], [52, 46, 40], sk, -.2, -1, .5);
  dhBand(c, [[640, 1300], [648, 1322], [646, 1342]], 10); dhBand(c, [[652, 1298], [660, 1320], [658, 1340]], 6);
  ekHand(c, 704, 1300, -Math.PI / 2 - .25, .82, sk);
  // ---- the neck and the head
  ptForm(c, [[352, 1222], [326, 1176]], [64, 58], sk, .2, -1, .4);
  headAt(c, { god: 'vishnu', eyes: 'shut', mouth: 'soft' }, ...EK_HF, EK_TILT, EK_HK);
  c.restore();
  // grade: the dawn from the left and above, the milk's cool glow from below
  c.save(); c.globalCompositeOperation = 'source-atop';
  c.fillStyle = ptLin(c, 0, 1060, 0, 1700, [[0, 'rgba(255,220,170,.14)'], [.5, 'rgba(255,220,170,0)'], [1, 'rgba(210,236,240,.14)']]); c.fillRect(0, 1060, PT_W, 640);
  c.fillStyle = ptLin(c, 60, 0, 1060, 0, [[0, 'rgba(255,200,140,.1)'], [1, 'rgba(255,200,140,0)']]); c.fillRect(0, 1060, PT_W, 640);
  c.restore();
}

// ---------- the end of his uttariya: maroon silk with a gold border hanging over the coils, fluttering ----------
function ekCloth(ph) {
  return (c) => {
    const s1 = Math.sin(ph * TAU), s2 = Math.sin(ph * TAU * 2 + 1);
    const P = [[470, 1312], [462 + s1 * 3, 1370], [448 + s1 * 8, 1440], [440 + s1 * 14 + s2 * 4, 1520], [446 + s1 * 20 + s2 * 6, 1580]];
    const C = through(P, 6), n = C.length, L = [], Rr = [];
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), w = 46 + u * 26 + Math.sin(u * 7 + ph * TAU) * 4;
      L.push([C[i][0] - w / 2, C[i][1]]); Rr.push([C[i][0] + w / 2 + u * 6, C[i][1] + Math.sin(u * 9 - ph * TAU * 2) * 3]);
    }
    const d = 'M ' + L.concat(Rr.slice().reverse()).map(p => p.join(' ')).join(' L ') + ' Z';
    ptShape(c, d, ptLin(c, 400, 0, 520, 0, [[0, EK_MAROON.dk], [.45, EK_MAROON.base], [.7, EK_MAROON.lt], [1, EK_MAROON.dk]]));
    inside(c, d, () => {
      for (let k = 0; k < 3; k++) limb(c, C.map(([x, y], i) => [x - 14 + k * 14 + Math.sin(i * .9 + ph * TAU + k) * 3, y]), C.map(() => 3), 'rgba(40,0,8,.35)', false);
      const RR = lcg(91); for (let i = 0; i < 24; i++) { const [x, y] = C[RR() * n | 0]; ellipse(c, x + (RR() - .5) * 40, y, 3, 3, 'rgba(240,190,80,.7)'); }
    });
    // the gold borders down both edges and along the hem
    dhBand(c, L, 7); dhBand(c, Rr, 7);
    const end = [L[n - 1], Rr[n - 1]]; dhBand(c, end, 12);
    for (let k = 0; k < 7; k++) { const x = lerp(end[0][0], end[1][0], k / 6), y = lerp(end[0][1], end[1][1], k / 6); limb(c, [[x, y + 4], [x + s1 * 2, y + 16]], [2, 1.5], DH_GOLD.base, false); }
  };
}

// ---------- the lotus from his navel (padma-nabha): a slender stalk, a lotus that opens ----------
function ekNavel(ph, bloom = 1) {
  return (c) => {
    const sw = Math.sin(ph * TAU) * 10, [nx, ny] = EK_NAVEL;
    const top = [EK_LOTUS[0] + sw, EK_LOTUS[1] + Math.abs(sw) * .1];
    const S = [[nx, ny], [nx + 30, ny - 70], [nx + 90 + sw * .2, ny - 170], [top[0] - 30 + sw * .5, top[1] + 160], [top[0], top[1] + 40]];
    limb(c, S, [11, 10, 9, 8, 8], '#3E6A2C');
    limb(c, S.map(([x, y]) => [x - 2, y]), [4, 4, 3, 3, 3], 'rgba(170,210,120,.6)', false);
    // a leaf on the stalk, unfurled
    c.save(); c.translate(nx + 70, ny - 140); c.rotate(-.9 + sw * .004);
    ptShape(c, 'M 0 0 C 30 -30 90 -34 120 -4 C 90 20 30 22 0 0 Z', ptLin(c, 0, -30, 0, 20, [[0, '#8CC060'], [1, '#3E7A30']]));
    limb(c, [[4, 0], [112, -4]], [2, 1], 'rgba(220,240,180,.6)', false);
    c.restore();
    // the flower: green sepals, then the petals, cupped (b 0) or open (b 1)
    const b = easeOut(bloom), [x, y] = top, r = 62;
    c.save(); c.translate(x, y + 28); c.rotate(sw * .006);
    for (const a of [-.9, .9]) { c.save(); c.rotate(a * (.4 + .6 * b)); ptShape(c, dhPetal(r * .7, r * .26), ptLin(c, 0, 0, 0, -r * .7, [[0, '#3E6A2C'], [1, '#8CB060']])); c.restore(); }
    const P1 = { base: '#FFF2F5', mid: '#F6A6C0', tip: '#D9497A' }, P2 = { base: '#FFF8FA', mid: '#F8BCD0', tip: '#E2608C' };
    [-1.35, 1.35, -1.0, 1.0].forEach(a => dhPetalAt(c, 0, 0, a * (.25 + .75 * b), r * 1.0, r * .36, P1));
    [-.62, -.22, .22, .62].forEach(a => dhPetalAt(c, 0, 0, a * (.2 + .8 * b), r * 1.12, r * .37, P1));
    if (b > .3) { ellipse(c, 0, -r * .32, r * .32, r * .16, '#F7C84A'); ellipse(c, 0, -r * .36, r * .22, r * .1, '#FFE89A'); for (let i = 0; i < 9; i++) ellipse(c, (i - 4) * r * .06, -r * .44, 2.2, 4.4, '#E89A22'); }
    [-.4, 0, .4].forEach(a => dhPetalAt(c, 0, 2, a * (.15 + .85 * b), r * .78, r * .34, P2));
    c.restore();
  };
}

// ---------- a lotus pad floating in front, a flower standing on it ----------
function ekPad(i) {
  const [x, y, s] = EK_PADS[i];
  return (c) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    for (const [px, py, rx, rot] of [[-40, 14, 96, .2], [70, 30, 70, -.6], [-110, 40, 56, 1.2]]) {
      ellipse(c, px, py + 8, rx, rx * .3, 'rgba(20,50,60,.35)');
      const d = `M ${px} ${py} L ${px + Math.cos(rot) * rx} ${py + Math.sin(rot) * rx * .3} A ${rx} ${rx * .3} 0 1 1 ${px + Math.cos(rot + .3) * rx} ${py + Math.sin(rot + .3) * rx * .3} Z`;
      ptShape(c, d, ptLin(c, px - rx, py, px + rx, py, [[0, '#2E6A34'], [.5, '#5E9E48'], [1, '#2E5A2C']]));
      for (let k = 0; k < 7; k++) { const a = rot + .3 + k / 7 * (TAU - .3); limb(c, [[px, py], [px + Math.cos(a) * rx * .9, py + Math.sin(a) * rx * .27]], [2, 1], 'rgba(170,210,130,.45)', false); }
    }
    // the flower on its stalk
    limb(c, [[0, 10], [-4, -30], [0, -70]], [6, 5, 5], '#3E6A2C');
    c.save(); c.translate(0, -60);
    [-1.2, 1.2].forEach(a => dhPetalAt(c, 0, 0, a, 50, 18));
    [-.7, -.25, .25, .7].forEach(a => dhPetalAt(c, 0, 0, a, 58, 20));
    ellipse(c, 0, -18, 14, 7, '#F7C84A');
    [-.35, .35].forEach(a => dhPetalAt(c, 0, 2, a, 40, 18, { base: '#FFF8FA', mid: '#F8BCD0', tip: '#E2608C' }));
    c.restore();
    c.restore();
  };
}

// ======================================================================================================================
// "Tulsi and the Shaligram": a tall tulsi in a clay pot on a river step at moonrise in Kartik, the Shaligram on a brass
// plate tied to her with a red-and-yellow mauli, diyas on the step, mist on the water.
//   ekNight(c, top)  the sky, the full moon rising, the far bank and the still river (full frame)
//   ekShrine(c)      the stone step, the pot, the Shaligram on its plate and the thread (EK_SHRINE_BOX)
//   ekPlant(ph)      the tulsi: woody stems, opposite leaf pairs, purple manjari spikes; ph sways her (EK_PLANT_BOX)
// ======================================================================================================================
const EK_MOON = [540, 840], EK_MOON_R = 236, EK_RIVER = 1420, EK_STEP = 1690;
const EK_POT = [540, 1560], EK_RIM = 1452, EK_STONE = [318, 1712], EK_TIE = [540, 1404];
const EK_DIYAS = [[150, 1736], [760, 1744], [930, 1730], [440, 1760]];
const EK_SHRINE_BOX = [0, 1360, 1080, 560];
const EK_PLANT_BOX = [120, 560, 840, 920];

function ekNight(c, top = 0) {
  const R = lcg(111);
  c.fillStyle = ptLin(c, 0, top, 0, EK_RIVER, [[0, '#120C2A'], [.35, '#241840'], [.7, '#4A2C5E'], [.92, '#8A4E72'], [1, '#B8707A']]); c.fillRect(0, top, PT_W, EK_RIVER - top);
  if (!(typeof EK_FLAT !== 'undefined' && EK_FLAT)) ptMottle(c, 0, top, PT_W, EK_RIVER, 200, ['#1C1236', '#2C1E4A', '#3A2654', '#5A3466'], R, 40, 140, .22);
  for (let i = 0; i < 7; i++) { const y = EK_RIVER - 60 - R() * 420, x = R() * 1200 - 60; ellipse(c, x, y, 200 + R() * 240, 12 + R() * 12, `rgba(${150 + R() * 60 | 0},90,130,${.18 + R() * .15})`); }
  // the moon's wide glow, then the moon: warm, pale, a few soft seas on her face
  c.fillStyle = ptRad(c, ...EK_MOON, EK_MOON_R * .8, EK_MOON_R * 3, [[0, 'rgba(255,214,170,.45)'], [.4, 'rgba(230,150,150,.16)'], [1, 'rgba(200,120,150,0)']]); c.fillRect(0, top, PT_W, EK_RIVER - top);
  ellipse(c, ...EK_MOON, EK_MOON_R, EK_MOON_R, ptRad(c, EK_MOON[0] - 60, EK_MOON[1] - 70, 10, EK_MOON_R * 1.1, [[0, '#FFF8E4'], [.6, '#FCE6B8'], [1, '#F2C68E']]));
  c.save(); c.beginPath(); c.arc(...EK_MOON, EK_MOON_R, 0, TAU); c.clip();
  for (const [dx, dy, r] of [[-70, -40, 60], [40, 30, 80], [-20, 90, 46], [90, -80, 40], [-110, 60, 34]]) ellipse(c, EK_MOON[0] + dx, EK_MOON[1] + dy, r, r * .8, 'rgba(200,150,110,.16)');
  c.restore();
  // the far bank: a low line of Vraja's trees, dark against the dusk
  c.fillStyle = '#1E1430'; c.beginPath(); c.moveTo(0, EK_RIVER + 4);
  for (let x = 0; x <= PT_W + 20; x += 20) c.lineTo(x, EK_RIVER - 18 - Math.abs(Math.sin(x * .013) * 26 + Math.sin(x * .041) * 14) - (x > 820 ? (x - 820) * .12 : 0) - (x < 200 ? (200 - x) * .1 : 0));
  c.lineTo(PT_W, EK_RIVER + 4); c.fill();
  // the river, still, holding the sky's colour; the moon's path down it
  c.fillStyle = ptLin(c, 0, EK_RIVER, 0, PT_H, [[0, '#6E4466'], [.3, '#3E2850'], [1, '#160F26']]); c.fillRect(0, EK_RIVER, PT_W, PT_H - EK_RIVER);
  c.save(); c.translate(540, EK_RIVER + 40); c.scale(1, .45); glow(c, 0, 0, 300, '#FFDDA8', .5, 'source-over'); c.restore();
  for (let r = 0; r < 26; r++) { const y = EK_RIVER + 6 + Math.pow(r / 26, 1.5) * (PT_H - EK_RIVER); for (let i = 0; i < 4; i++) { const x = R() * 1200 - 60, w = 50 + r * 8 + R() * 90; limb(c, [[x - w, y], [x, y + 2], [x + w, y]], [1, 2 + r * .2, 1], `rgba(${x > 300 && x < 780 ? '255,230,190' : '170,130,180'},${.12 + R() * .12})`, false); } }
}

function ekShrine(c) {
  const R = lcg(113);
  // the stone step, wet at its edge, running across the frame
  ptShape(c, `M 0 ${EK_STEP} L 1080 ${EK_STEP - 10} L 1080 1920 L 0 1920 Z`, ptLin(c, 0, EK_STEP, 0, 1920, [[0, '#6A5A62'], [.12, '#4A3E4C'], [1, '#1C1622']]));
  limb(c, [[0, EK_STEP], [1080, EK_STEP - 10]], [6, 6], 'rgba(255,220,190,.35)', false);
  ptMottle(c, 0, EK_STEP, 1080, 1920, 90, ['#5A4C58', '#3A3040', '#6E5E66', '#2A2230'], R, 20, 70, .3);
  for (let i = 0; i < 6; i++) limb(c, [[i * 190 + 40, EK_STEP + 6], [i * 190 + 46, 1920]], [3, 3], 'rgba(20,14,26,.5)', false);   // the joints between slabs
  // petals scattered on the step: marigold, rose
  for (let i = 0; i < 40; i++) { const x = R() * 1080, y = EK_STEP + 20 + R() * 200; ellipse(c, x, y, 7, 4.5, ['#F29A1E', '#FFC23A', '#D8304A', '#E8586E'][R() * 4 | 0], R() * TAU); }
  // the pot: round terracotta, a white chalk band of dots, a red swastika, the mauli tied round its neck
  const [px, py] = EK_POT;
  ellipse(c, px, EK_STEP + 4, 190, 26, 'rgba(10,6,14,.55)');
  const pot = `M ${px - 120} ${EK_RIM + 14} C ${px - 200} ${py - 40} ${px - 200} ${py + 80} ${px - 120} ${EK_STEP - 6} L ${px + 120} ${EK_STEP - 6} C ${px + 200} ${py + 80} ${px + 200} ${py - 40} ${px + 120} ${EK_RIM + 14} Z`;
  ptShape(c, pot, ptRad(c, px - 50, py - 30, 10, 230, [[0, '#E08A54'], [.5, '#B8582E'], [1, '#6A2814']]));
  inside(c, pot, () => {
    ellipse(c, px + 120, py + 30, 70, 130, 'rgba(40,10,10,.35)'); ellipse(c, px - 90, py - 40, 30, 70, 'rgba(255,200,150,.25)');
    limb(c, [[px - 190, py - 30], [px, py - 18], [px + 190, py - 30]], [10, 12, 10], 'rgba(250,240,220,.85)', false);
    for (let k = -8; k <= 8; k++) ellipse(c, px + k * 21, py - 4 - Math.abs(k) * .4, 4, 4, 'rgba(250,240,220,.9)');
    for (let k = -7; k <= 7; k++) ellipse(c, px + k * 23, py + 104 - Math.abs(k) * .5, 3.4, 3.4, 'rgba(250,240,220,.75)');
    // a red swastika in the middle of the band (each arm turns clockwise)
    c.save(); c.translate(px, py + 50); c.strokeStyle = '#C21A24'; c.lineWidth = 7; c.lineCap = 'square';
    c.beginPath(); c.moveTo(0, -26); c.lineTo(0, 26); c.moveTo(-26, 0); c.lineTo(26, 0);
    c.moveTo(0, -26); c.lineTo(18, -26); c.moveTo(26, 0); c.lineTo(26, 18); c.moveTo(0, 26); c.lineTo(-18, 26); c.moveTo(-26, 0); c.lineTo(-26, -18); c.stroke();
    for (const [dx, dy] of [[-13, -13], [13, -13], [-13, 13], [13, 13]]) ellipse(c, dx, dy, 3.6, 3.6, '#C21A24');
    c.restore();
  });
  // the rim and the earth in it
  ellipse(c, px, EK_RIM + 10, 132, 24, '#7A3018'); ellipse(c, px, EK_RIM + 6, 126, 20, '#C8683A'); ellipse(c, px, EK_RIM + 8, 112, 14, '#3A2418');
  for (let i = 0; i < 9; i++) ellipse(c, px + (R() - .5) * 180, EK_RIM + 8 + (R() - .5) * 8, 7, 4, ['#F29A1E', '#D8304A', '#3E8E44'][R() * 3 | 0], R() * TAU);
  // the mauli round the pot's neck
  for (let k = 0; k < 3; k++) limb(c, [[px - 124, EK_RIM + 26 + k * 6], [px, EK_RIM + 34 + k * 6], [px + 124, EK_RIM + 26 + k * 6]], [4, 4, 4], k % 2 ? '#F2B01E' : '#D01E2A', false);
  // the Shaligram on its brass plate, with tulsi leaves and a tilak
  tvStone(c, ...EK_STONE, 1.22, { plate: true, tilak: true });
  // the thread: from the knot round her stem, down past the pot's shoulder, to the Shaligram
  const T = [[EK_TIE[0] - 10, EK_TIE[1] + 20], [px - 120, EK_RIM + 40], [px - 190, py + 40], [EK_STONE[0] + 96, EK_STONE[1] - 30], [EK_STONE[0] + 80, EK_STONE[1] - 12]];
  for (let k = 0; k < 2; k++) limb(c, T.map(([x, y]) => [x + k * 4, y + k * 4]), T.map(() => 3.4), k ? '#F2B01E' : '#D01E2A', false);
  // clay diyas on the step (their flames are live)
  for (const [x, y] of EK_DIYAS) {
    ellipse(c, x, y + 10, 44, 9, 'rgba(10,6,14,.5)');
    ptShape(c, `M ${x - 40} ${y - 6} C ${x - 34} ${y + 14} ${x + 34} ${y + 14} ${x + 40} ${y - 6} Z`, ptLin(c, 0, y - 6, 0, y + 12, [[0, '#C86A36'], [1, '#6A2814']]));
    ellipse(c, x, y - 6, 40, 8, '#8A3A1C'); ellipse(c, x, y - 7, 32, 5, '#E8B850');
    limb(c, [[x + 10, y - 8], [x + 24, y - 14]], [4, 3], '#F2E6C8');
  }
  // grade: the moon from behind (warm on the tops), the lamps from below
  c.save(); c.globalCompositeOperation = 'source-atop';
  c.fillStyle = ptLin(c, 0, 1360, 0, 1920, [[0, 'rgba(255,200,160,.08)'], [1, 'rgba(10,6,20,.3)']]); c.fillRect(0, 1360, 1080, 560);
  c.restore();
}

// the tulsi: one geometry (seeded), bent by the breeze at ph
const EK_TULSI = (() => {
  const R = lcg(121), stems = [], leaves = [], spikes = [], mass = [];
  const grow = (x, y, a, len, n, w, depth) => {
    const P = [[x, y]];
    for (let k = 1; k <= n; k++) { const u = k / n, aa = a * (1 - .45 * u) + Math.sin(k * .9 + R() * 2) * .05; const [lx, ly] = P[k - 1]; P.push([lx + Math.sin(aa) * len / n, ly - Math.cos(aa) * len / n]); }
    stems.push({ P, w, depth });
    for (let k = 1; k < n; k++) {
      const u = k / n, [nx, ny] = P[k], sa = Math.atan2(P[k][0] - P[k - 1][0], -(P[k][1] - P[k - 1][1]));
      const l = (depth ? 44 : 62) * (1.2 - u * .6) * (.85 + R() * .3);
      for (const sd of [-1, 1]) leaves.push({ x: nx, y: ny, a: sa + sd * (.9 + R() * .4) + (k % 2 ? .3 : -.3), l, z: R() * .6 + u * .4 });
      if (!depth && k >= 3 && k < n - 1 && R() < .5) grow(nx, ny, sa + (k % 2 ? 1 : -1) * (.6 + R() * .25), len * (.3 + R() * .14), 5, w * .45, 1);
      if (!depth && k % 2 && u < .7) mass.push([nx, ny, 30 + R() * 22]);
    }
    const [tx, ty] = P[n], ta = Math.atan2(P[n][0] - P[n - 1][0], -(P[n][1] - P[n - 1][1]));
    for (const sd of [-1, 1]) leaves.push({ x: tx, y: ty, a: ta + sd * .65, l: depth ? 30 : 38, z: 1 });
    if (!depth || R() < .55) spikes.push({ x: tx, y: ty, a: ta, l: depth ? 70 : 130 });
  };
  const [bx, by] = [EK_POT[0], EK_RIM + 8];
  stems.push({ P: [[bx, by], [bx - 4, by - 60], [bx + 2, by - 110]], w: 28, depth: -1 });
  [[-.55, 470], [-.36, 560], [-.17, 630], [.02, 660], [.2, 620], [.38, 550], [.56, 460]].forEach(([a, len]) => grow(bx + a * 20, by - 110, a, len, 9, 15, 0));
  leaves.sort((p, q) => p.z - q.z);
  return { stems, leaves, spikes, mass };
})();
function ekPlant(ph) {
  return (c) => {
    const s1 = Math.sin(ph * TAU), base = EK_RIM + 8;
    const D = (x, y) => { const h = clamp((base - y) / 850); return [x + s1 * 16 * Math.pow(h, 1.7) + Math.sin(ph * TAU * 2 + y * .012) * 2.5 * h, y + Math.abs(s1) * 3 * h * h]; };
    const dP = P => P.map(p => D(...p));
    const md = (x, y) => Math.hypot(x - EK_MOON[0], y - EK_MOON[1]) / EK_MOON_R;   // how far from the moon's disc
    // a dark leafy mass behind, for volume
    for (const [x, y, r] of EK_TULSI.mass) { const [dx, dy] = D(x, y); ellipse(c, dx, dy, r, r * .85, md(dx, dy) < 1 ? 'rgba(40,70,24,.7)' : 'rgba(10,36,20,.7)'); }
    // the woody stems
    for (const { P, w, depth } of EK_TULSI.stems) limb(c, dP(P), depth < 0 ? [w, w * .8, w * .62] : P.map((_, i) => Math.max(2, w * (1 - i / P.length * .8))), depth < 0 ? '#4A3020' : '#5A3E2A');
    // the leaves: back-lit where they cross the moon (glowing yellow-green), dark green elsewhere, lit on their tops
    for (const L of EK_TULSI.leaves) {
      const [x, y] = D(L.x, L.y), m = md(x, y), w = L.l * .4;
      const back = m < 1.05, col = back ? (L.z > .45 ? ['#5E8A26', '#A8CC4E', '#E8F2A0'] : ['#3E6A1E', '#7EA83A', '#C8E080']) : L.z > .5 ? ['#1E5228', '#3E8238', '#7CB85A'] : ['#123A1E', '#245A2A', '#4E8A40'];
      c.save(); c.translate(x, y); c.rotate(L.a + s1 * .05);
      const d = `M 0 0 C ${w * 1.1} ${-L.l * .12} ${w * 1.05} ${-L.l * .72} 0 ${-L.l} C ${-w * 1.05} ${-L.l * .72} ${-w * 1.1} ${-L.l * .12} 0 0 Z`;
      ptShape(c, d, ptLin(c, -w, -L.l * .2, w, -L.l * .8, [[0, col[0]], [.6, col[1]], [1, col[0]]]));
      limb(c, [[0, -L.l * .06], [0, -L.l * .9]], [1.8, .8], back ? 'rgba(90,120,30,.7)' : 'rgba(170,220,140,.45)', false);
      for (let k = 1; k < 4; k++) for (const sd of [-1, 1]) limb(c, [[0, -L.l * k * .22], [sd * w * .7, -L.l * (k * .22 + .12)]], [1, .5], back ? 'rgba(90,120,30,.5)' : 'rgba(170,220,140,.3)', false);
      if (!back) ellipse(c, -w * .3, -L.l * .55, w * .3, L.l * .2, 'rgba(220,240,190,.18)');
      c.restore();
    }
    // the manjari: purple spikes of tiny flowers in whorls
    for (const S of EK_TULSI.spikes) {
      const pts = []; for (let k = 0; k <= 10; k++) { const u = k / 10; pts.push(D(S.x + Math.sin(S.a) * S.l * u, S.y - Math.cos(S.a) * S.l * u)); }
      limb(c, pts, [5, 4, 3, 2], '#5A3A4E');
      pts.forEach(([x, y], k) => { if (k && k % 1 === 0) for (const sd of [-1, 1]) { const r = (11 - k) * .55 + 2.4; ellipse(c, x + sd * r * 1.2, y, r, r * .7, k > 6 ? '#C8A0D0' : '#8A5490'); ellipse(c, x + sd * r * 1.4, y - 1, r * .4, r * .3, '#F2E2F4'); } });
    }
    // the moon's rim on her: warm light along the top edges
    c.save(); c.globalCompositeOperation = 'source-atop';
    c.fillStyle = ptRad(c, ...EK_MOON, EK_MOON_R * .7, EK_MOON_R * 1.6, [[0, 'rgba(255,230,160,.12)'], [1, 'rgba(255,230,160,0)']]); c.fillRect(0, 500, 1080, 1000);
    c.fillStyle = ptLin(c, 0, 1000, 0, 1460, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(255,150,70,.12)']]); c.fillRect(0, 1000, 1080, 460);
    c.restore();
  };
}
