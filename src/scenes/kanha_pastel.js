// kanha_pastel.js: "Kanha and the butterfly", an 8 s seamless Pastel cinemagraph.
// Bal Krishna lies on his tummy, chin in his fists, feet swinging, beside a sleeping calf and a pot of butter. His eyes
// follow a butterfly; it lands on his nose (he goes cross-eyed), he giggles, it flutters off and comes round again.
// Under the picture: Bhagavad Gita 9.22 in Devanagari, then in English. The art sits ART_UP px higher than it was
// drawn, to leave room for the four lines.
const KF = { x: 605, y: 968, s: 1 };            // Kanha's face centre on screen
const NOSE = [KF.x + 2, KF.y + 40];             // where the butterfly perches (its body centre)
const LOOP = 8, ART_UP = 120;

// the butterfly's path: [t, x, y], cyclic over LOOP; two equal keys in a row = perched
const BF = [[0, 430, 690], [.9, 330, 780], [1.8, 390, 610], [2.6, 520, 630], [3.1, 610, 800], [3.5, ...NOSE], [4.95, ...NOSE], [5.4, 680, 880], [6.1, 790, 730], [6.9, 660, 600], [7.5, 530, 630]];
function bfAt(t) {
  t = ((t % LOOP) + LOOP) % LOOP; const n = BF.length, K = i => { const j = ((i % n) + n) % n, w = Math.floor(i / n); return [BF[j][0] + w * LOOP, BF[j][1], BF[j][2]]; };
  let i = n - 1; for (let k = 0; k < n; k++) if (BF[k][0] <= t) i = k;
  const p0 = K(i - 1), p1 = K(i), p2 = K(i + 1), p3 = K(i + 2);
  if (p1[1] === p2[1] && p1[2] === p2[2]) return [p1[1], p1[2]];
  const u = (t - p1[0]) / (p2[0] - p1[0]), u2 = u * u, u3 = u2 * u;
  // tangents scaled by the time spans, so speed carries smoothly through each key
  const m1 = [1, 2].map(d => (p2[d] - p0[d]) / (p2[0] - p0[0]) * (p2[0] - p1[0]) * ((p1[1] === p0[1] && p1[2] === p0[2]) ? 0 : 1));
  const m2 = [1, 2].map(d => (p3[d] - p1[d]) / (p3[0] - p1[0]) * (p2[0] - p1[0]) * ((p2[1] === p3[1] && p2[2] === p3[2]) ? 0 : 1));
  return [1, 2].map((d, j) => (2 * u3 - 3 * u2 + 1) * p1[d] + (u3 - 2 * u2 + u) * m1[j] + (-2 * u3 + 3 * u2) * p2[d] + (u3 - u2) * m2[j]);
}
const bump = (t, c, w) => clamp(1 - Math.abs(t - c) / w);

// the still page: swash, doodles, ground, baked once
function kpPage(c) {
  paPut(c, paBake('page', [0, 0, W, H], q => {
    q.fillStyle = PA.page; q.fillRect(0, 0, W, H);
    paSwash(q, { y0: 560, y1: 1300, peak: 610, blues: [[70, 960, 170, 160, 5], [1015, 820, 130, 230, 9]] });
    paArrow(q, 95, 1010, 1, -.05); paArrow(q, 1000, 780, .9, .08);
    paArcs(q, 858, 990, 1, .15, '#2E8B7E'); paArcs(q, 352, 820, .9, Math.PI + .2, '#2E8B7E');
    paArcs(q, 968, 1150, .8, .1, '#D9668C', 4); paArcs(q, 120, 660, .7, Math.PI - .3, '#D9668C', 4);
    paGrass(q, 20, 1060, 1262, '#1F6E63', { seed: 5 });
  }));
}

SHOTS.push({ a: 0, b: LOOP, draw(c, u, t) {
  c.fillStyle = PA.page; c.fillRect(0, 0, W, H);
  c.save(); c.translate(0, -ART_UP);
  kpPage(c);
  // the calf asleep, and its z's drifting up
  const calf = { x: 118, y: 1258, s: .86 };
  paCalf(c, calf.x, calf.y, calf.s, { t, part: 'body' });
  for (let i = 0; i < 3; i++) {
    const f = frac(t / (LOOP / 2) + i / 3), a = Math.sin(f * Math.PI);
    c.save(); c.globalAlpha = a * .85; c.font = `${30 + f * 22}px "Caveat Brush"`; c.fillStyle = '#2E8B7E'; c.textAlign = 'center';
    c.fillText('z', 318 - f * 50 + Math.sin(f * 6) * 10, 1110 - f * 150); c.restore();
  }
  // where the butterfly is, and what Kanha does about it
  const [bx, by] = bfAt(t), perch = ease(seg(t, 3.25, 3.5)) * (1 - ease(seg(t, 4.95, 5.2)));
  const gig = ease(seg(t, 4.45, 4.7)) * (1 - ease(seg(t, 5.5, 5.9)));
  const fol = (ex, ey) => [clamp((bx - ex) / 240, -1, 1), clamp((by - ey) / 200, -1, 1)];
  const L0 = fol(KF.x - 50, KF.y + 6), R0 = fol(KF.x + 52, KF.y + 6);
  const look = { l: [lerp(L0[0], .9, perch), lerp(L0[1], .75, perch)], r: [lerp(R0[0], -.9, perch), lerp(R0[1], .75, perch)] };
  const blink = Math.max(bump(t, 1.5, .12), bump(t, 7.1, .12));
  const tilt = .035 * Math.sin(TAU * t / LOOP) + .045 * (L0[0] + R0[0]) / 2 * (1 - perch) + gig * .035 * Math.sin(t * 28);
  paKanha(c, KF.x, KF.y, KF.s, { t, look, blink, happy: gig > .5, mouth: gig > .5 ? 'grin' : perch > .5 ? 'o' : 'smile', brow: perch * (1 - gig), tilt, giggle: gig, between: q => paCalf(q, calf.x, calf.y, calf.s, { t, part: 'head' }), feather: .06 * Math.sin(TAU * t / 4) + gig * .05 * Math.sin(t * 28) });
  paMatki(c, 885, 1262, .95);
  // the butterfly: fast flaps in flight, slow ones on his nose
  const v = [bfAt(t + .03), bfAt(t - .03)], vx = v[0][0] - v[1][0], vy = v[0][1] - v[1][1];
  const flap = lerp(frac(t * 7), .2 + .2 * Math.sin(t * 3.2), perch), rot = lerp(clamp(vx / 40, -.5, .5) + Math.sin(t * 9) * .08, 0, perch);
  paButterfly(c, bx, by + (1 - perch) * Math.sin(t * 14) * 4, lerp(1.15, .8, perch), flap, rot);
  c.restore();
  // the shloka under the picture, then its meaning
  paLine(c, 'अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते । | तेषां नित्याभियुक्तानां योगक्षेमं वहाम्यहम् ॥', 525, 1232, 42, { font: 'Tiro Devanagari Sanskrit', weight: 400, lh: 1.45, maxW: 790 });
  paLine(c, 'To those who worship Me, thinking of no other, ever devoted, | I carry what they lack, and keep safe what they have.', 525, 1362, 34, { lh: 1.32, maxW: 800, col: '#3A3440' });
  paLine(c, 'Bhagavad Gita 9.22', 525, 1446, 28, { italic: true, col: '#6E6670' });
} });
