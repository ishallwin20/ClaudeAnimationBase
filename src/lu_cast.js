// lu_cast.js: the Lumen style's cast and worlds (see LUMEN_GUIDE.md). Each world is drawn in its own units, the frame
// 1080 × 1920 with (0, 0) at its centre, where the next world of a zoom chain sits. Needs lumen.js; luGlobe() and
// luIndia() need src/data/world_land.js and src/data/india_geo.js.
//
//   luVishnu(c, o)     four-armed Vishnu standing on a lotus over the ocean (Bhagavata 2.2.8: lotus, chakra, conch,
//                      gada), a halo and an arch of light; o.eggs: universes rising out of his body (BhP 10.14.11)
//   luEggMini(c, x, y, rx, a)   a small brahmanda (a universe as an egg of seven shells)
//   luBrahmanda(c, o)  one universe filling the frame: seven shells, galaxies inside
//   luMilkyWay(c, o)   our galaxy, its core up and left; the Sun at (0, 0) in an arm
//   luSolar(c, o)      the Sun up and left, orbits; the Earth's place at (0, 0)
//   luGlobe(c, o)      the Earth from space, India facing us (its centre at (0, 0)), the moon
//   luIndia(c, o)      Bharat at night: the outline, rivers, the lights of its cities; its middle at (0, 0)
//   luTown(c, o)       a small town at night from above, a river and ghats, a temple; one courtyard at (0, 0)
//   luGirl(c, o)       a little girl praying, eyes closed, a diya before her; her joined hands at (0, 0)
//   luHeart(c, o)      the lotus of the heart (Chandogya 8.1.1–3): eight petals, a sky inside with sun, moon, stars,
//                      lightning, fire and a tiny earth

// a symmetric closed shape from its right half (from the top centre to the bottom centre)
const luSym = R => R.concat(R.slice(1, -1).reverse().map(([x, y]) => [-x, y]));
const luMx = P => P.map(([x, y]) => [-x, y]);
// a limb's outline as a closed path: centre points and a width per point
function luLimbPath(P, Wd) {
  const C = through(P, 6), n = C.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = C[Math.max(0, i - 1)], b = C[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const u = i / (n - 1) * (Wd.length - 1), j = Math.min(Wd.length - 2, Math.floor(u)), w = lerp(Wd[j], Wd[j + 1], u - j) / 2;
    L.push([C[i][0] - dy / d * w, C[i][1] + dx / d * w]); R.push([C[i][0] + dy / d * w, C[i][1] - dx / d * w]);
  }
  // round caps: from the L side round the tip to the R side at the end, and round the back at the start
  const ang = (A, B) => Math.atan2(B[1] - A[1], B[0] - A[0]), w0 = Wd[0] / 2, w1 = Wd[Wd.length - 1] / 2;
  const arc = (O, q0, w) => { const out = []; for (let i = 1; i < 8; i++) { const a = q0 - i / 8 * Math.PI; out.push([O[0] + Math.cos(a) * w, O[1] + Math.sin(a) * w]); } return out; };
  const qe = ang(C[n - 2], C[n - 1]), qs = ang(C[0], C[1]);
  return luPath(L.concat(arc(C[n - 1], qe + Math.PI / 2, w1), R.reverse(), arc(C[0], qs - Math.PI / 2, w0)), true, false);
}
// a pointed petal from (x, y) along angle q: length len, half-width w
function luPetal(x, y, q, len, w, bulge = .45) {
  const c = Math.cos(q), s = Math.sin(q), P = (u, v) => [x + c * u - s * v, y + s * u + c * v];
  const [a, b, e, f, g] = [P(0, 0), P(len * bulge, w), P(len, 0), P(len * bulge, -w), P(len * .82, w * .55)];
  const h = P(len * .82, -w * .55);
  return `M${a[0]} ${a[1]}C${b[0]} ${b[1]} ${g[0]} ${g[1]} ${e[0]} ${e[1]}C${h[0]} ${h[1]} ${f[0]} ${f[1]} ${a[0]} ${a[1]}Z`;
}
const luPulse = t => { const u = frac(t * 1.15); return Math.exp(-(((u - .08) / .05) ** 2)) + .6 * Math.exp(-(((u - .3) / .06) ** 2)); };   // lub-dub

// ---------- Vishnu ----------
const LV = (() => {
  const face = luPath(luSym([[0, -392], [40, -386], [62, -358], [67, -318], [63, -280], [50, -248], [28, -224], [0, -216]]), true);
  const crown = luPath(luSym([[0, -528], [10, -512], [24, -500], [44, -478], [54, -446], [60, -412], [66, -392], [66, -380], [0, -380]]), true, false);
  const torso = luPath(luSym([[0, -196], [60, -194], [124, -188], [160, -174], [172, -146], [152, -108], [132, -60], [112, 0], [96, 40], [0, 40]]), true);
  const dhoti = luPath(luSym([[0, 36], [98, 36], [126, 112], [146, 260], [150, 420], [158, 560], [176, 640], [120, 652], [60, 640], [0, 648]]), true);
  const armR = [[158, -176], [268, -150], [300, -250], [304, -318]];   // back pair (screen right: his left): conch
  const armF = [[166, -160], [218, -60], [236, 40], [252, 100]];        // front pair (screen right): on the gada
  const armFL = [[-166, -160], [-226, -60], [-226, -110], [-214, -150]]; // front (screen left: his right): lotus held up
  const limbs = {
    backR: luLimbPath(armR, [58, 46, 38, 30]), backL: luLimbPath(luMx(armR), [58, 46, 38, 30]),
    frontR: luLimbPath(armF, [62, 48, 40, 32]), frontL: luLimbPath([[-166, -160], [-236, -50], [-270, -96], [-286, -126]], [62, 48, 40, 32]),
  };
  return { face, crown, torso, dhoti, armR, armF, armFL, limbs };
})();
function luChakra(c, x, y, r, t, a = 1) {
  luGlow(c, x, y, r * 2.4, LU.gold, .25 * a);
  luS(c, luCirc(x, y, r), LU.core, 2.4, a); luS(c, luCirc(x, y, r * .78), LU.gold, 1.6, a); luS(c, luCirc(x, y, r * .2), LU.core, 1.8, a);
  luRays(c, x, y, r * .22, r * .76, 12, LU.gold, 1.4, .9 * a, t * .8);
  // flame tongues round the rim, spinning
  let d = ''; for (let i = 0; i < 16; i++) { const q = t * 1.6 + i / 16 * TAU, q2 = q + TAU / 32; d += `M${x + Math.cos(q) * r} ${y + Math.sin(q) * r}Q${x + Math.cos(q2) * r * 1.34} ${y + Math.sin(q2) * r * 1.34} ${x + Math.cos(q + TAU / 16) * r} ${y + Math.sin(q + TAU / 16) * r}`; }
  luS(c, d, LU.amber, 1.6, .85 * a);
}
function luConch(c, x, y, s, a = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(-.5);
  const body = 'M-34 6C-30 -22 6 -34 30 -20C42 -12 40 6 26 14C10 24 -10 26 -22 20L-40 30C-42 22 -38 14 -34 6Z';
  luF(c, body, LU.core, .14); luS(c, body, LU.core, 2.2, a);
  luS(c, 'M-20 -4C-6 -18 18 -18 26 -6M-14 8C0 -2 16 -2 22 6M14 -24C22 -34 30 -32 34 -24', LU.gold, 1.4, .8 * a);
  c.restore();
}
function luLotusBud(c, x, y, s, a = 1, col = LU.rose) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const q of [-1.95, -1.57, -1.19]) luS(c, luPetal(0, 0, q, 62, 18), col, 1.8, a);
  luS(c, luPetal(0, 0, -2.4, 44, 14), col, 1.4, .8 * a); luS(c, luPetal(0, 0, -.74, 44, 14), col, 1.4, .8 * a);
  luS(c, 'M0 0Q-4 40 2 90', LU.teal, 1.6, .8 * a);
  c.restore();
}
function luHand(c, x, y, q, s, a = 1) {   // a mitten hand, fingers along angle q
  c.save(); c.translate(x, y); c.rotate(q); c.scale(s, s);
  const d = 'M-14 -12C4 -16 26 -14 34 -8C40 -4 40 4 34 8C24 14 4 16 -14 12Z';
  luSolid(c, d, LU_SKIN, .2, LU.core, 1.8, a); luS(c, 'M8 -5L32 -4M8 0L34 0M8 5L32 5', LU.gold, 1, .6 * a);
  c.restore();
}
function luVishnu(c, o = {}) {
  c.save(); c.scale(o.sc ?? .86, o.sc ?? .86); luVishnuAt(c, o); c.restore();
}
const LU_SKIN = '#2F55FF';
function luVishnuAt(c, o) {
  const t = o.t || 0, a = 1, br = Math.sin(t * 1.3) * 2;
  // aura, arch of light (prabhavali), halo
  luGlow(c, 0, -200, 820, LU.amber, .16); luGlow(c, 0, -300, 300, LU.gold, .22); luGlow(c, 0, 300, 900, LU_SKIN, .14);
  const arch = luPath([[-330, 690], [-372, 300], [-370, -120], [-320, -460], [-180, -640], [0, -690], [180, -640], [320, -460], [370, -120], [372, 300], [330, 690]]);
  luS(c, arch, LU.gold, 2, .55); luS(c, luPath([[-300, 690], [-340, 300], [-338, -120], [-292, -440], [-164, -610], [0, -656], [164, -610], [292, -440], [338, -120], [340, 300], [300, 690]]), LU.amber, 1.2, .4);
  { let d = ''; const n = 46; for (let i = 0; i <= n; i++) { const u = i / n, q = Math.PI * (1.02 + u * .96); const rx = 372 + 26, ry = 700 + 40; const cx = 0, cy = 40; const px = cx + Math.cos(q) * rx, py = cy + Math.sin(q) * ry; if (py > 690) continue; const f = 12 + 6 * Math.sin(t * 3 + i); d += `M${px} ${py}Q${px + Math.cos(q) * f * 1.6} ${py + Math.sin(q) * f * 1.6} ${px + Math.cos(q + .02) * (f + 14)} ${py + Math.sin(q + .02) * (f + 14)}`; } luS(c, d, LU.amber, 1.4, .55); }
  luS(c, luCirc(0, -300, 150), LU.gold, 2, .8); luS(c, luCirc(0, -300, 162), LU.amber, 1.2, .55); luRays(c, 0, -300, 168, 196, 60, LU.gold, 1.2, .55, t * .05);
  // back arms (behind the body): conch (screen right), chakra (screen left)
  for (const k of ['backR', 'backL']) luSolid(c, LV.limbs[k], LU_SKIN, .2, LU.core, 2, a);
  luS(c, 'M262 -160Q280 -150 290 -166M-262 -160Q-280 -150 -290 -166', LU.gold, 2.2, .9);   // armlets
  luHand(c, 304, -334, -1.5, 1.05); luHand(c, -304, -334, -1.64, 1.05);
  luConch(c, 314, -392, 1.25); luChakra(c, -310, -408, 54, t);
  // dhoti (pitambara)
  luSolid(c, LV.dhoti, LU.gold, .1, LU.gold, 2.2, a);
  { let d = ''; for (let i = -2; i <= 2; i++) d += `M${i * 9} 60Q${i * 12 + 4} 340 ${i * 16} 640`; luS(c, d, LU.amber, 1.3, .7); }
  luS(c, 'M-120 640Q-60 622 0 646Q60 622 120 640M-146 300Q-120 420 -110 600M146 300Q120 420 110 600', LU.amber, 1.2, .55);
  luS(c, 'M122 108Q190 160 210 250Q196 300 214 360M-122 108Q-190 160 -210 250Q-196 300 -214 360', LU.gold, 1.6, .7);   // sash
  // feet and anklets
  for (const s of [-1, 1]) { const d = `M${s * 26} 648C${s * 20} 674 ${s * 40} 690 ${s * 66} 688C${s * 86} 686 ${s * 88} 672 ${s * 76} 652`; luF(c, d, LU_SKIN, .2); luS(c, d, LU.core, 1.8); luS(c, `M${s * 26} 652Q${s * 50} 664 ${s * 78} 654`, LU.gold, 1.6, .8); }
  // torso
  luSolid(c, LV.torso, LU_SKIN, .2, LU.core, 2.2, a);
  luS(c, 'M18 -112Q70 -84 122 -116M-18 -112Q-70 -84 -122 -116', LU.sky, 1.2, .5);
  luS(c, luCirc(0, 8 + br * .3, 5), LU.core, 1.4, .7);
  // belt
  luS(c, 'M-98 30Q0 50 98 30M-98 46Q0 66 98 46', LU.gold, 2, .95); for (let i = -4; i <= 4; i++) luDot(c, i * 22, 46 + 8 * (1 - (i / 4) ** 2), 1.8, LU.gold, .9);
  luS(c, 'M-60 56Q-30 110 0 120Q30 110 60 56', LU.gold, 1.4, .7);
  // neck, head
  luS(c, 'M-24 -224L-26 -190M24 -224L26 -190M-20 -206Q0 -200 20 -206', LU.core, 1.6, .9);
  // hair locks onto the shoulders
  luS(c, 'M62 -350Q88 -300 84 -250Q96 -214 126 -196M-62 -350Q-88 -300 -84 -250Q-96 -214 -126 -196', LU.violet, 2, .8);
  luS(c, 'M66 -330Q100 -290 96 -244M-66 -330Q-100 -290 -96 -244', LU.violet, 1.4, .6);
  luSolid(c, LV.face, LU_SKIN, .22, LU.core, 2.2, a);
  // ears and makara kundalas
  for (const s of [-1, 1]) { luS(c, `M${s * 64} -334Q${s * 78} -322 ${s * 70} -292`, LU.core, 1.6); luS(c, luCirc(s * 76, -262, 13), LU.gold, 2); luDot(c, s * 76, -262, 2.2, LU.rose); luS(c, `M${s * 76} -249L${s * 76} -232`, LU.gold, 1.4); luDot(c, s * 76, -228, 2, LU.gold); }
  // face: brows, half-closed lotus eyes, nose, smile, tilak
  luS(c, 'M10 -344Q34 -358 58 -344M-10 -344Q-34 -358 -58 -344', LU.core, 1.8, .9);
  const blink = 1 - Math.exp(-(((frac(t / 7.5) - .5) / .012) ** 2)) * .9;
  luS(c, `M12 -318Q32 ${-330 * 1 + 0} 54 -318M-12 -318Q-32 -330 -54 -318`, LU.core, 2.1);
  luS(c, `M14 -316Q32 ${-316 + 8 * blink} 52 -317M-14 -316Q-32 ${-316 + 8 * blink} -52 -317`, LU.sky, 1.4, .75);
  luS(c, 'M3 -316Q1 -290 8 -276Q0 -270 -8 -276', LU.core, 1.5, .8);
  luS(c, 'M-18 -252Q-8 -257 0 -253Q8 -257 18 -252M-13 -249Q0 -240 13 -249', LU.rose, 1.7, .9);
  luS(c, 'M-11 -336L-15 -382M11 -336L15 -382M-11 -336Q0 -326 11 -336', LU.core, 1.4, .8); luS(c, 'M0 -340L0 -376', LU.rose, 2.2, .95);
  // crown (kirita)
  luSolid(c, LV.crown, LU.gold, .12, LU.gold, 2.2);
  luS(c, 'M-66 -392L66 -392M-60 -412L60 -412M-55 -440L55 -440M-46 -470L46 -470', LU.gold, 1.4, .75);
  for (let i = -3; i <= 3; i++) luDot(c, i * 17, -402, 2, i % 2 ? LU.rose : LU.teal, .9);
  luDot(c, 0, -455, 3.2, LU.rose, 1); luDot(c, 0, -536, 3.2, LU.core, 1);
  for (const s of [-1, 1]) luS(c, `M${s * 66} -386Q${s * 96} -398 ${s * 92} -430Q${s * 80} -412 ${s * 66} -410`, LU.gold, 1.6, .8);
  // necklaces, Kaustubha, srivatsa, the sacred thread
  luS(c, 'M-56 -188Q0 -140 56 -188M-84 -180Q0 -92 84 -180', LU.gold, 1.8, .95); luDot(c, 0, -100, 3.6, LU.teal, 1);
  for (let i = 1; i < 10; i++) { const u = i / 10, x = lerp(-84, 84, u), y = -180 + 88 * (1 - (2 * u - 1) ** 2); luDot(c, x, y, 1.6, LU.gold, .8); }
  luS(c, 'M-62 -96L-50 -84M-56 -100L-58 -80', LU.gold, 1.4, .7);
  luS(c, 'M124 -182Q20 -60 -100 40', LU.core, 1.2, .6);
  // front arms: lotus (screen left), resting on the gada (screen right)
  // gada first (behind the hand)
  luS(c, 'M276 168L276 660', LU.gold, 4, .9); luS(c, 'M276 168L276 660', LU.core, 1.4, .9);
  { const d = 'M276 92C304 92 318 118 314 146C310 172 296 182 276 182C256 182 242 172 238 146C234 118 248 92 276 92Z'; luSolid(c, d, LU.gold, .16, LU.gold, 2.2); luS(c, 'M244 128Q276 140 308 128M246 158Q276 168 306 158', LU.amber, 1.2, .8); luDot(c, 276, 86, 2.6, LU.core); }
  for (const k of ['frontR', 'frontL']) luSolid(c, LV.limbs[k], LU_SKIN, .2, LU.core, 2.1);
  luS(c, 'M196 -70Q224 -58 242 -76M-200 -70Q-226 -58 -244 -76', LU.gold, 2, .9);
  luS(c, 'M238 70Q254 82 268 70M-290 -100Q-272 -96 -262 -118', LU.gold, 1.8, .85);   // bracelets
  luHand(c, 262, 96, -.2, 1.05); luHand(c, -292, -140, -2.0, 1.05);
  luLotusBud(c, -306, -176, 1.1, 1);
  // vanamala, the forest garland, over everything, to the knees
  { const P = through([[-150, -168], [-176, 40], [-150, 260], [-70, 420], [0, 444], [70, 420], [150, 260], [176, 40], [150, -168]], 10);
    luS(c, luPath(P, false, false), LU.teal, 1.6, .7);
    for (let i = 0; i < P.length; i += 3) luDot(c, P[i][0], P[i][1], 2.4, [LU.rose, LU.gold, LU.core][i % 3], .95); }
  // the lotus he stands on, and the ocean
  luS(c, luEll(0, 700, 250, 34), LU.gold, 2, .85);
  for (let i = -4; i <= 4; i++) { luS(c, luPetal(i * 54, 698, -Math.PI / 2 + i * .08, 66, 22), LU.rose, 1.6, .85); luS(c, luPetal(i * 56, 706, Math.PI / 2 - i * .06, 54, 20), LU.rose, 1.3, .6); }
  { let d = ''; for (let r = 0; r < 9; r++) { const y = 760 + r * 26 + r * r * 2; for (let x = -560; x < 560; x += 70) { const ph = t * 1.4 + r * .7 + x * .02; const yy = y + Math.sin(ph) * 5; d += `M${x} ${yy}Q${x + 17} ${yy - 9} ${x + 35} ${yy}Q${x + 52} ${yy + 9} ${x + 70} ${yy}`; } } luS(c, d, LU.sky, 1.2, .5); }
  // universes rising out of his body, like dust through a window
  if (o.eggs !== false) {
    const rnd = lcg(31), P = o.P || 30, NE = 34;
    for (let i = 0; i < NE; i++) {
      const sx = (rnd() - .5) * 300, sy = -460 + rnd() * 1000, q = Math.atan2(sy + 100, sx) + (rnd() - .5) * .8, dist = 380 + rnd() * 520, per = P / (1 + Math.floor(rnd() * 2)), ph = rnd();
      const u = frac(t / per + ph), x = sx + Math.cos(q) * dist * easeOut(u) * 1.1 + (sx > 0 ? 1 : -1) * dist * .5 * u, y = sy - dist * .8 * u;
      const al = ease(seg(u, 0, .12)) * (1 - ease(seg(u, .7, 1)));
      if (Math.hypot(x, y) < 70) continue;
      luEggMini(c, x, y, 9 + 22 * Math.sqrt(u) * (.6 + rnd() * .5), al);
    }
  }
  luGlow(c, 0, 0, 120, LU.gold, .35);   // where the next universe sits
}

// ---------- the universe: a brahmanda ----------
const LU_SHELL = [LU.core, LU.gold, LU.amber, LU.rose, LU.violet, LU.sky, LU.teal];
function luEggMini(c, x, y, rx, a = 1) {
  if (a <= .01) return;
  const la = LA; LA *= a; const ry = rx * 1.29;
  luGlow(c, x, y, rx * 2.2, LU.violet, .18);
  for (let i = 0; i < 3; i++) luS(c, luEll(x, y, rx + i * rx * .07, ry + i * rx * .08), LU_SHELL[i + 1], 1.4 - i * .3, .9 - i * .25);
  luDot(c, x, y, 1.6, LU.core, .9); luDot(c, x - rx * .3, y + ry * .2, 1, LU.sky, .7); luDot(c, x + rx * .25, y - ry * .3, 1, LU.gold, .7);
  LA = la;
}
const LB = (() => {
  const rnd = lcg(77), gal = [];
  while (gal.length < 90) {
    const x = (rnd() * 2 - 1) * 400, y = (rnd() * 2 - 1) * 520;
    if ((x / 400) ** 2 + (y / 520) ** 2 > .86 || Math.hypot(x, y) < 70) continue;
    gal.push({ x, y, r: 5 + rnd() ** 2 * 22, q: rnd() * TAU, tilt: .35 + rnd() * .65, type: rnd() < .65 ? 1 : 0, col: [LU.sky, LU.violet, LU.gold, LU.core][Math.floor(rnd() * 4)] });
  }
  // the cosmic web: each galaxy to its two nearest
  let web = ''; for (const g of gal) { const n = gal.filter(h => h !== g).sort((p, q) => Math.hypot(p.x - g.x, p.y - g.y) - Math.hypot(q.x - g.x, q.y - g.y)).slice(0, 2); for (const h of n) web += `M${g.x} ${g.y}L${h.x} ${h.y}`; }
  return { gal, web };
})();
function luSpiral(c, x, y, r, q, tilt, col, a = 1) {
  c.save(); c.translate(x, y); c.rotate(q); c.scale(1, tilt);
  let d = ''; for (const ph of [0, Math.PI]) { const P = []; for (let i = 0; i <= 14; i++) { const th = i / 14 * 4.2, rr = r * .12 * Math.exp(.5 * th); P.push([Math.cos(th + ph) * rr, Math.sin(th + ph) * rr]); } d += luPath(P); }
  luS(c, d, col, 1.2, .8 * a); c.restore();
  luDot(c, x, y, 2.2, LU.core, a);
}
function luBrahmanda(c, o = {}) {
  const t = o.t || 0;
  luGlow(c, 0, 0, 760, LU.violet, .22); luGlow(c, 0, 0, 420, LU.blue, .16);
  for (let i = 6; i >= 0; i--) { luS(c, luEll(0, 0, 420 + i * 11, 545 + i * 13), LU_SHELL[i], 2.6 - i * .2, .95 - i * .09); }
  // the shells turn: a dashed ring on the outer coverings
  { let d = ''; for (let i = 0; i < 72; i++) { const q = i / 72 * TAU + t * .05; d += `M${Math.cos(q) * 500} ${Math.sin(q) * 638}L${Math.cos(q + .03) * 500} ${Math.sin(q + .03) * 638}`; } luS(c, d, LU.gold, 1.6, .6); }
  luS(c, LB.web, LU.violet, .9, .22);
  luStars(c, { box: [-400, -520, 400, 520], n: o.z < .15 ? 60 : 260, seed: 5, t, r: 1.2, a: .7 });
  for (const g of LB.gal) g.type ? luSpiral(c, g.x, g.y, g.r, g.q + t * .03, g.tilt, g.col) : (luDot(c, g.x, g.y, 2 + g.r * .12, g.col, .9), luS(c, luEll(g.x, g.y, g.r * .5, g.r * .3), g.col, 1, .5));
  luGlow(c, 0, 0, 70, LU.gold, .3);
}

// ---------- our galaxy ----------
const LMW = (() => {
  const rnd = lcg(123), gx = -250, gy = -170, b = .21, r0 = 45, sq = .78, pts = [], phi0 = Math.atan2(170 / sq, 250) - Math.log(Math.hypot(250, 170 / sq) / r0) / b;
  const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
  const P = (x, y) => [gx + x, gy + y * sq];
  for (let i = 0; i < 320; i++) { const r = Math.abs(gauss()) * 130, q = rnd() * TAU; pts.push([...P(Math.cos(q) * r, Math.sin(q) * r * .8), 1 + rnd() * 1.2, rnd() < .75 ? LU.gold : LU.core, .3 + rnd() * .4]); }
  const arms = [];
  for (let j = 0; j < 4; j++) {
    const ph = phi0 + j * Math.PI / 2, A = [];
    for (let i = 0; i <= 80; i++) { const th = i / 80 * 12.6, r = r0 * Math.exp(b * th); A.push(P(Math.cos(th + ph) * r, Math.sin(th + ph) * r)); }
    arms.push(luPath(A));
    for (let i = 0; i < 560; i++) { const th = rnd() * 12.6, r = r0 * Math.exp(b * th), w = (8 + r * .1) * gauss(), q = th + ph; const x = Math.cos(q) * r - Math.sin(q) * w, y = Math.sin(q) * r + Math.cos(q) * w; const m = rnd(); pts.push([...P(x, y), .7 + m * m * 2.2, m > .93 ? LU.rose : m > .5 ? LU.sky : LU.core, .4 + rnd() * .6]); }
  }
  return { gx, gy, pts, arms };
})();
function luMilkyWay(c, o = {}) {
  const t = o.t || 0, lod = o.z < .2 ? 3 : 1;
  luGlow(c, LMW.gx, LMW.gy, 300, LU.gold, .24); luGlow(c, LMW.gx, LMW.gy, 760, LU.violet, .14);
  for (const d of LMW.arms) { luS(c, d, LU.blue, 26, .07); luS(c, d, LU.sky, 6, .1); }
  for (let i = 0; i < LMW.pts.length; i += lod) { const p = LMW.pts[i]; luDot(c, p[0], p[1], p[2], p[3], p[4] * (.75 + .25 * Math.sin(t * 2 + i))); }
  luStars(c, { box: [-560, -980, 560, 980], n: 90, seed: 41, t, r: 1.2, a: .5 });
  // you are here: a fine ring round the Sun
  luS(c, luCirc(0, 0, 20), LU.gold, 1.4, .7 * (1 - seg(o.x ?? 0, -.2, .3)));
}

// ---------- the solar system ----------
const LSOL = { sx: -330, sy: -260, orb: [210, 380, 534, 700, 980, 1300], pl: [[1.2, 3, LU.gold], [2.6, 5, LU.core], null, [.4, 4, LU.rose], [1.0, 11, LU.amber], [1.35, 9, LU.gold]] };
function luSolar(c, o = {}) {
  const t = o.t || 0, { sx, sy } = LSOL;
  luStars(c, { box: [-560, -980, 560, 980], n: 120, seed: 9, t, r: 1.3, a: .6 });
  luGlow(c, sx, sy, 520, LU.amber, .3); luGlow(c, sx, sy, 160, LU.gold, .7);
  luS(c, luCirc(sx, sy, 34), LU.core, 3); luF(c, luCirc(sx, sy, 34), LU.gold, .5);
  luRays(c, sx, sy, 44, 84, 36, LU.gold, 1.6, .7, t * .1); luRays(c, sx, sy, 50, 64, 36, LU.amber, 1.4, .6, t * .1 + .09);
  LSOL.orb.forEach((rx, i) => {
    luS(c, luEll(sx, sy, rx, rx * .62), i === 2 ? LU.sky : LU.gold, i === 2 ? 1.6 : 1.1, i === 2 ? .75 : .35);
    const p = LSOL.pl[i]; if (!p) return;
    const q = p[0] + t * .02 / (i + 1), x = sx + Math.cos(q) * rx, y = sy + Math.sin(q) * rx * .62;
    luDot(c, x, y, p[1] * .7, p[2], 1); luS(c, luCirc(x, y, p[1] * 1.2), p[2], 1.2, .6);
    if (i === 5) luS(c, luEll(x, y, p[1] * 2.6, p[1] * .9), LU.gold, 1.4, .8);
  });
  // the asteroid belt
  { const rnd = lcg(3); for (let i = 0; i < 160; i++) { const q = rnd() * TAU, rr = 800 + rnd() * 110; luDot(c, sx + Math.cos(q) * rr, sy + Math.sin(q) * rr * .62, .8, LU.core, .4); } }
}

// ---------- the Earth ----------
const LGL = { R: 420, lon0: 79.1, lat0: 21.1 };
function luOrtho(lon, lat) {
  const d2r = Math.PI / 180, { R, lon0, lat0 } = LGL, f = lat * d2r, l = (lon - lon0) * d2r, f0 = lat0 * d2r;
  const cc = Math.sin(f0) * Math.sin(f) + Math.cos(f0) * Math.cos(f) * Math.cos(l);
  return [R * Math.cos(f) * Math.sin(l), -R * (Math.cos(f0) * Math.sin(f) - Math.sin(f0) * Math.cos(f) * Math.cos(l)), cc];
}
let LGLP = null;
function luGlobePaths() {
  if (LGLP) return LGLP;
  const ring = (pts) => { let d = '', pen = false; for (const [lon, lat] of pts) { const [x, y, cc] = luOrtho(lon, lat); if (cc < 0) { pen = false; continue; } d += (pen ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); pen = true; } return d; };
  let land = ''; for (const r of WORLD.land) { if (r.length < 24) continue; const pts = []; for (let i = 0; i < r.length; i += 2) pts.push([r[i] / 20, r[i + 1] / 20]); land += ring(pts); }
  let india = ''; for (const r of GEO.india) india += ring(r) + 'Z';
  let grat = ''; for (let lon = -180; lon < 180; lon += 15) { const P = []; for (let lat = -88; lat <= 88; lat += 4) P.push([lon, lat]); grat += ring(P); }
  for (let lat = -75; lat <= 75; lat += 15) { const P = []; for (let lon = -180; lon <= 180; lon += 4) P.push([lon, lat]); grat += ring(P); }
  return (LGLP = { land: new Path2D(land), india: new Path2D(india), grat: new Path2D(grat) });
}
const LU_CITIES = [[77.2, 28.6, 6], [72.88, 19.08, 6], [88.36, 22.57, 5], [80.27, 13.08, 5], [77.59, 12.97, 5], [78.47, 17.39, 5], [72.57, 23.02, 4], [73.86, 18.52, 4], [75.79, 26.91, 3], [80.95, 26.85, 3], [80.35, 26.45, 3], [83.0, 25.3, 3], [85.1, 25.6, 3], [77.41, 23.26, 3], [75.86, 22.72, 3], [72.83, 21.17, 3], [76.27, 9.93, 3], [76.94, 8.52, 2], [76.96, 11.02, 3], [78.12, 9.93, 2], [83.22, 17.69, 3], [85.82, 20.3, 2], [91.75, 26.18, 2], [76.78, 30.73, 2], [74.8, 34.08, 2], [74.87, 31.63, 2], [78.03, 30.32, 2], [75.78, 23.18, 2], [81.63, 21.25, 2], [85.31, 23.34, 2], [80.62, 16.5, 2], [74.85, 12.91, 2], [73.83, 15.49, 2], [70.8, 22.3, 2], [73.71, 24.58, 2], [73.02, 26.24, 2], [78.0, 27.18, 2], [81.85, 25.43, 2], [83.37, 26.76, 2], [88.4, 26.7, 2], [93.94, 24.82, 1], [91.88, 25.58, 1], [85.83, 19.81, 1], [79.31, 9.29, 1], [68.97, 22.24, 1], [70.4, 20.89, 1], [78.16, 29.95, 1], [79.94, 23.17, 2], [74.12, 15.86, 1], [77.03, 31.1, 1], [76.65, 12.3, 2], [79.13, 12.92, 1], [78.69, 10.8, 2], [84.0, 27.5, 1], [79.0, 21.15, 3]];
function luGlobe(c, o = {}) {
  const t = o.t || 0, { R } = LGL, G = luGlobePaths();
  luGlow(c, 0, 0, R * 1.5, LU.blue, .3);
  luF(c, luCirc(0, 0, R), LU.blue, .12); luS(c, luCirc(0, 0, R), LU.sky, 3, .9); luS(c, luCirc(0, 0, R + 10), LU.sky, 1.4, .4);
  luS(c, G.grat, LU.sky, .8, .16);
  luS(c, G.land, LU.teal, 1.5, .8);
  luF(c, G.india, LU.gold, .05); luS(c, G.india, LU.gold, 2, .9);
  for (const [lon, lat, w] of LU_CITIES) { const [x, y, cc] = luOrtho(lon, lat); if (cc > 0) luDot(c, x, y, .6 + w * .25, LU.gold, .6); }
  // the moon
  luS(c, luCirc(430, -560, 34), LU.core, 1.8, .7); luF(c, luCirc(430, -560, 34), LU.core, .08); luDot(c, 420, -566, 2, LU.core, .4); luDot(c, 442, -548, 1.6, LU.core, .4);
  luStars(c, { box: [-560, -980, 560, 980], n: 70, seed: 21, t, r: 1.2, a: .45 });
}

// ---------- Bharat at night ----------
const LIN = { k: 28, cx: 79.1, cy: 21.1 };
const luIP = (lon, lat) => [(lon - LIN.cx) * LIN.k * .934, -(lat - LIN.cy) * LIN.k];
const LU_RIVERS = [
  [[78.9, 31.0], [78.16, 29.95], [79.3, 28.6], [80.35, 26.45], [81.85, 25.43], [83.0, 25.3], [85.1, 25.6], [87.0, 25.25], [87.9, 24.8], [88.3, 22.5], [88.6, 21.6]],
  [[78.45, 31.0], [77.3, 29.9], [77.23, 28.6], [78.0, 27.18], [79.0, 26.8], [80.5, 25.9], [81.85, 25.43]],
  [[81.75, 22.67], [79.95, 23.17], [77.6, 22.6], [76.15, 22.25], [74.3, 22.0], [72.98, 21.7]],
  [[73.8, 20.0], [75.6, 19.5], [77.3, 19.15], [79.9, 18.8], [81.0, 17.6], [81.78, 17.0], [82.3, 16.6]],
  [[73.65, 17.92], [75.6, 16.5], [77.5, 16.3], [78.87, 16.07], [80.62, 16.5], [81.0, 15.9]],
  [[75.5, 12.4], [76.68, 12.42], [77.5, 12.2], [78.7, 10.85], [79.85, 11.0]],
  [[95.0, 28.0], [94.9, 27.48], [93.0, 26.7], [91.75, 26.18], [89.8, 25.9], [89.7, 25.2]],
];
let LINP = null;
function luIndiaPaths() {
  if (LINP) return LINP;
  let out = '', lanka = ''; const main = GEO.india.reduce((a, b) => b.length > a.length ? b : a);
  for (const r of GEO.india) out += luPath(r.map(p => luIP(...p)), true, false);
  for (const r of GEO.lanka || []) lanka += luPath(r.map(p => luIP(...p)), true, false);
  const rivers = LU_RIVERS.map(r => luPath(r.map(p => luIP(...p)))).join('');
  // villages: dots inside the mainland
  const inPoly = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const rnd = lcg(55), vil = [];
  while (vil.length < 1100) { const lon = 68 + rnd() * 29, lat = 7 + rnd() * 30; if (inPoly(lon, lat, main)) vil.push([...luIP(lon, lat), rnd()]); }
  const city = []; for (const [lon, lat, w] of LU_CITIES) { const [x, y] = luIP(lon, lat); for (let i = 0; i < w * 4; i++) { const q = rnd() * TAU, r = Math.sqrt(rnd()) * w * 3.2; city.push([x + Math.cos(q) * r, y + Math.sin(q) * r, rnd()]); } }
  return (LINP = { out: new Path2D(out), lanka: new Path2D(lanka), rivers, vil, city });
}
function luIndia(c, o = {}) {
  const t = o.t || 0, G = luIndiaPaths(), lod = o.z < .3 ? 3 : 1;
  luStars(c, { box: [-560, -980, 560, 980], n: 60, seed: 13, t, r: 1.1, a: .35 });
  luGlow(c, 0, -60, 640, LU.amber, .12);
  luF(c, G.out, LU.gold, .06); luS(c, G.out, LU.gold, 2.4, .95); luS(c, G.lanka, LU.gold, 1.4, .5);
  luS(c, G.rivers, LU.sky, 1.6, .65);
  for (let i = 0; i < G.vil.length; i += lod) { const v = G.vil[i]; luDot(c, v[0], v[1], .7 + v[2] * .6, LU.amber, .35 + .25 * Math.sin(t * 1.7 + i)); }
  for (let i = 0; i < G.city.length; i += lod) { const v = G.city[i]; luDot(c, v[0], v[1], .9 + v[2] * 1.3, v[2] > .7 ? LU.core : LU.gold, .8); }
}

// ---------- a town at night, from above ----------
let LTW = null;
function luTownPaths() {
  if (LTW) return LTW;
  const rnd = lcg(808), riverX = y => -470 + 120 * Math.sin(y / 520) + 40 * Math.sin(y / 170);
  let house = '', roof = '', tree = '', road = '', ghat = '', fields = '';
  const lamps = [];
  for (let gy = -1000; gy < 1000; gy += 52) for (let gx = -560; gx < 580; gx += 52) {
    const col = Math.round((gx + 560) / 52), row = Math.round((gy + 1000) / 52);
    if (col % 5 === 2 || row % 6 === 3) continue;   // streets
    const cx = gx + 26 + (rnd() - .5) * 8, cy = gy + 26 + (rnd() - .5) * 8;
    if (cx < riverX(cy) + 90 || Math.hypot(cx, cy) < 70) continue;
    if (Math.hypot(cx + 200, cy + 520) < 120 || Math.hypot(cx - 230, cy - 420) < 80) continue;   // the temple, the pond
    // an organic edge: dense in the middle, thinning out into fields
    const rr = Math.hypot(cx * 1.25, cy * .8) + 160 * vnoise(Math.atan2(cy, cx) * 2.2, 4);
    if (rnd() > 1 - seg(rr, 300, 660)) continue;
    const r = rnd();
    if (r < .16) { for (let k = 0; k < 3; k++) { const x = cx + (rnd() - .5) * 30, y = cy + (rnd() - .5) * 30, rr = 6 + rnd() * 8; tree += luCirc(x, y, rr); } continue; }
    const w = 30 + rnd() * 14, h = 30 + rnd() * 14, x = cx - w / 2, y = cy - h / 2;
    house += `M${x} ${y}h${w}v${h}h${-w}Z`;
    if (rnd() < .5) roof += `M${x + 5} ${y + 5}h${w - 10}v${h - 10}h${-(w - 10)}Z`;
    if (rnd() < .55) lamps.push([x + rnd() * w, y + rnd() * h, rnd()]);
  }
  // streets: wobbly lines along the gaps
  for (let col = 0; col < 23; col++) if (col % 5 === 2) { const x = -560 + col * 52 + 26; const P = []; for (let y = -560 + 60 * Math.sin(col); y <= 520 - 50 * Math.cos(col); y += 80) P.push([x + 10 * Math.sin(y * .01 + col), y]); road += luPath(P); }
  for (let row = 0; row < 39; row++) if (row % 6 === 3) { const y = -1000 + row * 52 + 26; if (Math.abs(y) > 700) continue; const P = []; for (let x = Math.max(-420, riverX(y) + 20); x <= 460; x += 80) P.push([x, y + 8 * Math.sin(x * .013 + row)]); road += luPath(P); }
  // fields beyond the edge: faint furrows
  for (let i = 0; i < 26; i++) { const q = rnd() * TAU, r0 = 720 + rnd() * 260, x = Math.cos(q) * r0 * .8, y = Math.sin(q) * r0 * 1.25, a = rnd() * Math.PI, L = 60 + rnd() * 50; if (x < riverX(y) + 40) continue; for (let k = -3; k <= 3; k++) { const ox = -Math.sin(a) * k * 9, oy = Math.cos(a) * k * 9; fields += `M${x + ox - Math.cos(a) * L} ${y + oy - Math.sin(a) * L}L${x + ox + Math.cos(a) * L} ${y + oy + Math.sin(a) * L}`; } }
  // the river: two banks, the ghat steps
  const bankA = [], bankB = []; for (let y = -1000; y <= 1000; y += 60) { bankA.push([riverX(y), y]); bankB.push([riverX(y) - 260, y]); }
  for (let y = -300; y <= 200; y += 14) ghat += `M${riverX(y) + 4} ${y}L${riverX(y) + 60} ${y}`;
  const water = []; for (let i = 0; i < 40; i++) { const y = -900 + rnd() * 1800; water.push([riverX(y) - 30 - rnd() * 220, y, rnd()]); }
  return (LTW = { house: new Path2D(house), roof: new Path2D(roof), tree: new Path2D(tree), road, ghat, bank: luPath(bankA) + luPath(bankB), lamps, water, riverX, fields });
}
function luTown(c, o = {}) {
  const t = o.t || 0, G = luTownPaths();
  luGlow(c, 0, 0, 600, LU.amber, .12);
  luS(c, G.bank, LU.sky, 2, .7); luS(c, G.ghat, LU.amber, 1.2, .55);
  for (const [x, y, m] of G.water) { const yy = y + ((t * 14 + m * 200) % 200) - 100; luDot(c, x, yy, 1.6, LU.gold, .8); luS(c, `M${x - 6} ${yy + 6}Q${x} ${yy + 9} ${x + 6} ${yy + 6}`, LU.gold, 1, .5); }
  luS(c, G.fields, LU.teal, 1, .22);
  luS(c, G.road, LU.gold, 2.2, .35);
  luS(c, G.house, LU.amber, 1.2, .55); luS(c, G.roof, LU.rose, .9, .35);
  luS(c, G.tree, LU.teal, 1.1, .5);
  for (let i = 0; i < G.lamps.length; i++) { const [x, y, m] = G.lamps[i]; luDot(c, x, y, 1.3 + m, LU.gold, .65 + .35 * Math.sin(t * 3 + i)); }
  // the temple from above: concentric squares, the spire, a flag
  { const x = -200, y = -520; for (let i = 0; i < 6; i++) { const r = 96 - i * 16; luS(c, `M${x - r} ${y - r}h${2 * r}v${2 * r}h${-2 * r}Z`, i % 2 ? LU.rose : LU.gold, 1.6, .8 - i * .06); } luDot(c, x, y, 4, LU.core); luS(c, `M${x} ${y}L${x + 30} ${y - 40}l20 8l-20 8`, LU.amber, 1.4, .8); luGlow(c, x, y, 160, LU.gold, .2); }
  luS(c, luEll(230, 420, 70, 54), LU.sky, 1.6, .7); luS(c, `M170 420h120M180 400h100M180 440h100`, LU.sky, .8, .3);
  // the courtyard home at the centre
  luS(c, 'M-44 -44h88v88h-88Z', LU.gold, 2, .95); luS(c, 'M-28 -28h56v56h-56Z', LU.amber, 1.4, .8);
  luGlow(c, 0, 0, 70, LU.gold, .55);
}

// ---------- a little girl praying ----------
const LG = (() => {
  const head = luPath(luSym([[0, -470], [56, -462], [96, -428], [112, -372], [108, -316], [90, -268], [56, -236], [0, -224]]), true);
  const hair = luPath(luSym([[0, -486], [64, -478], [110, -440], [126, -380], [122, -330], [108, -300], [100, -360], [80, -420], [40, -444], [0, -440]]), true);
  const body = luPath(luSym([[0, -212], [40, -210], [86, -200], [116, -180], [130, -146], [120, -60], [112, 40], [130, 120], [0, 130]]), true);
  const skirt = luPath(luSym([[0, 100], [130, 100], [230, 170], [330, 250], [340, 300], [250, 330], [120, 336], [0, 330]]), true);
  const arm = [[-122, -168], [-150, -80], [-112, -20], [-30, -40]];
  return { head, hair, body, skirt, armL: luLimbPath(arm, [48, 40, 34, 30]), armR: luLimbPath(luMx(arm), [48, 40, 34, 30]) };
})();
function luDiya(c, x, y, s, t, a = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const bowl = 'M-60 -6C-50 24 -24 34 0 34C24 34 50 24 60 -6C30 2 -30 2 -60 -6Z';
  luF(c, bowl, LU.amber, .2); luS(c, bowl, LU.amber, 2.2, a); luS(c, 'M60 -6Q70 -12 74 -20', LU.amber, 2, a);
  const fl = 1 + .08 * Math.sin(t * 13) + .05 * Math.sin(t * 7.3), sw = Math.sin(t * 4.1) * 3;
  const flame = `M66 -20C56 -34 ${62 + sw} ${-58 * fl} ${70 + sw} ${-78 * fl}C${80 + sw} ${-56 * fl} 82 -34 72 -20Z`;
  luGlow(c, 70, -44, 150, LU.amber, .55 * a); luF(c, flame, LU.gold, .5); luS(c, flame, LU.core, 2, a);
  c.restore();
}
function luGirl(c, o = {}) {
  c.save(); c.scale(o.sc ?? .9, o.sc ?? .9); luGirlAt(c, o); c.restore();
}
function luGirlAt(c, o) {
  const t = o.t || 0, br = Math.sin(t * 1.6) * 3;
  // the puja niche behind her: an arch, a window of stars, a crescent moon
  const arch = 'M-400 520L-400 -360Q-400 -720 0 -760Q400 -720 400 -360L400 520';
  luS(c, arch, LU.gold, 2.2, .6); luS(c, 'M-370 520L-370 -350Q-370 -690 0 -728Q370 -690 370 -350L370 520', LU.amber, 1.2, .4);
  luStars(c, { box: [-340, -700, 340, -420], n: 40, seed: 17, t, r: 1.4, a: .7 });
  luS(c, 'M250 -600A40 40 0 1 0 280 -540A32 32 0 1 1 250 -600Z', LU.core, 1.8, .8);
  luS(c, 'M-560 520L560 520', LU.amber, 1.4, .4);
  // skirt and crossed legs
  luSolid(c, LG.skirt, LU.rose, .1, LU.rose, 2.2);
  luS(c, 'M-200 190Q-120 230 -40 220M200 190Q120 230 40 220M-280 260Q-150 300 0 290Q150 300 280 260', LU.rose, 1.3, .6);
  luS(c, 'M-250 330Q0 352 250 330', LU.gold, 1.6, .8);   // the border
  // body (kurta) and its embroidery
  c.save(); c.translate(0, br * .3);
  luSolid(c, LG.body, LU.teal, .09, LU.gold, 2.2);
  luS(c, 'M-40 -208Q0 -168 40 -208', LU.gold, 1.6, .85);
  // two braids over the shoulders, ribbons
  for (const s of [-1, 1]) { const P = [[s * 92, -290], [s * 116, -220], [s * 112, -150], [s * 104, -70]]; luS(c, luPath(P), LU.violet, 6, .55); luS(c, luPath(P), LU.violet, 2, .9); for (let i = 0; i < 5; i++) { const y = -270 + i * 38; luS(c, `M${s * 100} ${y}Q${s * 120} ${y + 10} ${s * 104} ${y + 22}`, LU.violet, 1.2, .7); } luS(c, `M${s * 104} -70l${s * -14} 26M${s * 104} -70l${s * 16} 24`, LU.rose, 2, .9); }
  // arms to the joined hands at her heart
  luSolid(c, LG.armL, LU.amber, .1, LU.core, 2); luSolid(c, LG.armR, LU.amber, .1, LU.core, 2);
  luS(c, 'M-60 -46Q-50 -30 -60 -14M60 -46Q50 -30 60 -14', LU.gold, 2, .9);   // bangles
  // the joined palms, fingertips up
  const palms = 'M0 -128C-14 -126 -26 -110 -28 -84C-30 -60 -26 -34 -16 -10L16 -10C26 -34 30 -60 28 -84C26 -110 14 -126 0 -128Z';
  luSolid(c, palms, LU.amber, .12, LU.core, 2); luS(c, 'M0 -126L0 -12', LU.core, 1.2, .7);
  luS(c, 'M-16 -112L-20 -96M16 -112L20 -96', LU.core, 1, .5);
  // the light in her heart, beating
  const pu = luPulse(t), hz = o.heart ?? 1;
  luGlow(c, 0, 0, 130 + pu * 30, LU.rose, (.35 + pu * .25) * hz); luGlow(c, 0, 0, 50, LU.gold, (.5 + pu * .3) * hz);
  c.restore();
  // head: hair, face, closed eyes, bindi, cheeks
  luSolid(c, LG.hair, LU.violet, .14, LU.violet, 2.2, .95);
  luSolid(c, LG.head, LU.amber, .1, LU.core, 2.2);
  luS(c, 'M0 -484L0 -444', LU.rose, 1.6, .8);   // the parting, sindoor-free: a child's
  for (const s of [-1, 1]) { luS(c, `M${s * 106} -350Q${s * 122} -340 ${s * 112} -316`, LU.core, 1.6); luDot(c, s * 112, -302, 2.4, LU.gold); }
  luS(c, 'M-62 -350Q-40 -336 -18 -350M62 -350Q40 -336 18 -350', LU.core, 2.2);           // closed eyes
  luS(c, 'M-60 -348l-6 8M-48 -342l-3 9M-34 -340l0 9M60 -348l6 8M48 -342l3 9M34 -340l0 9', LU.core, 1.2, .7);
  luS(c, 'M-66 -386Q-42 -398 -20 -388M66 -386Q42 -398 20 -388', LU.violet, 1.6, .8);
  luS(c, 'M-4 -320Q0 -308 6 -310', LU.core, 1.4, .7); luS(c, 'M-16 -284Q0 -274 16 -284', LU.rose, 2, .9);
  luDot(c, 0, -394, 3.2, LU.rose, 1);
  luGlow(c, -62, -306, 34, LU.rose, .3); luGlow(c, 62, -306, 34, LU.rose, .3);
  // the diya before her, marigolds
  luDiya(c, 0, 450, 1.15, t);
  for (const [x, y] of [[-170, 470], [-120, 500], [150, 480], [200, 500], [110, 510]]) { luS(c, luCirc(x, y, 12), LU.amber, 1.4, .8); luDot(c, x, y, 2, LU.gold, .8); }
}

// ---------- the lotus of the heart ----------
function luHeart(c, o = {}) {
  const t = o.t || 0, pu = luPulse(t), k = 1 + pu * .018;
  luGlow(c, 0, 0, 900, LU.rose, .14); luGlow(c, 0, 0, 380, LU.violet, .1);
  c.save(); c.scale(k, k);
  for (let i = 0; i < 8; i++) { const q = i / 8 * TAU - Math.PI / 2 + TAU / 16; const d = luPetal(Math.cos(q) * 250, Math.sin(q) * 250, q, 330, 120); luF(c, d, LU.rose, .06); luS(c, d, LU.rose, 2.2, .85); luS(c, `M${Math.cos(q) * 270} ${Math.sin(q) * 270}L${Math.cos(q) * 540} ${Math.sin(q) * 540}`, LU.rose, 1, .4); }
  for (let i = 0; i < 8; i++) { const q = i / 8 * TAU - Math.PI / 2; const d = luPetal(Math.cos(q) * 220, Math.sin(q) * 220, q, 260, 100); luF(c, d, LU.gold, .05); luS(c, d, LU.gold, 2.2, .9); for (const s of [-1, 1]) luS(c, `M${Math.cos(q) * 250} ${Math.sin(q) * 250}Q${Math.cos(q + s * .12) * 340} ${Math.sin(q + s * .12) * 340} ${Math.cos(q + s * .05) * 430} ${Math.sin(q + s * .05) * 430}`, LU.gold, 1, .35); }
  // stamens
  for (let i = 0; i < 64; i++) { const q = i / 64 * TAU, r = 306 + (i % 2) * 14; luS(c, `M${Math.cos(q) * 296} ${Math.sin(q) * 296}L${Math.cos(q) * r} ${Math.sin(q) * r}`, LU.gold, 1, .6); luDot(c, Math.cos(q) * r, Math.sin(q) * r, 1.6, LU.gold, .8); }
  c.restore();
  // the space inside: as vast as the sky (Chandogya 8.1.3)
  luF(c, luCirc(0, 0, 292), LU.ink, .5); luF(c, luCirc(0, 0, 292), LU.blue, .05); luS(c, luCirc(0, 0, 292), LU.core, 2, .9);
  luStars(c, { box: [-270, -270, 270, 270], n: 90, seed: 61, t, r: 1.3, a: .8, cols: [LU.core, LU.sky] });
  // sun, moon, lightning, fire, wind, a tiny earth
  luGlow(c, -178, -150, 60, LU.gold, .5); luS(c, luCirc(-178, -150, 16), LU.core, 2); luRays(c, -178, -150, 22, 34, 16, LU.gold, 1.3, .8, t * .2);
  luS(c, 'M170 -176A26 26 0 1 0 196 -124A20 20 0 1 1 170 -176Z', LU.core, 1.8, .9);
  { const fl = .5 + .5 * Math.sin(t * 9) * Math.sin(t * 3.7); luS(c, 'M-196 96L-176 126L-192 130L-170 168', LU.sky, 1.8, .4 + fl * .6); }
  { const f = 1 + .08 * Math.sin(t * 11); luS(c, `M186 150C176 136 180 ${118 - 10 * f} 192 ${100 - 12 * f}C200 ${120 - 8 * f} 206 136 196 150Z`, LU.amber, 1.8, .9); }
  luS(c, 'M-60 -226Q-20 -246 20 -226Q50 -210 30 -196M-40 -206Q-10 -218 14 -206', LU.sky, 1.3, .6);
  luS(c, luCirc(0, 254, 16), LU.sky, 1.6, .9); luS(c, 'M-10 247Q0 241 7 250Q4 261 -8 259', LU.teal, 1.2, .8);
  luGlow(c, 0, -20, 200, LU.gold, .06);
}
