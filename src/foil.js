// foil.js: gold foil number balloons on strings, and night-sky fireworks (Painted style). Load after core.js and
// timeline.js (it registers ?loop=foil).
//   foilDigit(d, x, y, h, o)        a foil balloon digit (0-9) centred at (x, y), h px tall. o: rot, col / dk / lt, glint
//                                   (0..1: a band of light crossing it), key
//   foilKnot(x, y, h, o)            → the world point under it where its string is tied
//   balloonString(a, b, o)          a slack string from a (the knot) to b (a hand); o: slack px, sway, sw, col
//   firework(x, y, r, age, col, o)  one burst, about 1.6 s long: sparks fly out, hang, fall and fade; o: n, key
const FOIL = { col: '#F0B12E', dk: '#B87716', lt: '#FFF3BE', ink: '#5A3312' };
const FOIL_W = .36;   // the tube's width, in units of 1/1.5 of the height
const FOIL_PATHS = (() => {
  const ell = (cx, cy, rx, ry, a0 = 0, a1 = TAU + .3, n = 19) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  return {
    0: [ell(0, 0, .31, .56)],
    1: [[[-.2, -.38], [.04, -.56]], [[.04, -.56], [.04, .56]]],
    2: [[[-.33, -.32], [-.24, -.5], [0, -.57], [.25, -.47], [.31, -.22], [.14, .08], [-.12, .32], [-.3, .54]], [[-.3, .54], [.34, .54]]],
    3: [ell(-.04, -.29, .32, .28, -2.5, 1.5, 12), ell(-.04, .27, .35, .3, -1.5, 2.5, 12)],
    4: [[[.14, .58], [.14, -.56]], [[.14, -.56], [-.34, .2]], [[-.34, .2], [.36, .2]]],
    5: [[[.3, -.55], [-.26, -.55]], [[-.26, -.55], [-.28, -.08]], [[-.28, -.08], [.06, -.16], [.33, .08], [.28, .42], [0, .57], [-.3, .46]]],
    6: [[[.26, -.54], [-.06, -.4], [-.28, -.06], [-.32, .26]], ell(0, .25, .31, .31)],
    7: [[[-.34, -.55], [.33, -.55]], [[.33, -.55], [.14, -.12], [-.04, .24], [-.12, .58]]],
    8: [ell(0, -.3, .27, .26), ell(0, .25, .32, .31)],
    9: [ell(0, -.25, .31, .31), [[.31, -.26], [.28, .06], [.06, .4], [-.26, .54]]],
  };
})();
function foilDigit(d, x, y, h, o = {}) {
  const S = h / 1.5, key = o.key ?? d, paths = FOIL_PATHS[d], col = o.col || FOIL.col, dk = o.dk || FOIL.dk, lt = o.lt || FOIL.lt;
  const sc = (P, dx = 0, dy = 0) => P.map(([a, b]) => [(a + dx) * S, (b + dy) * S]);
  const tube = (w, c, op, dx = 0, dy = 0) => {
    for (const P of paths) {
      const Q = sc(P, dx, dy), closed = P.length > 15;
      paint(ribbon(Q, w, w), { wash: c, washOp: op, ink: null });
      if (!closed) for (const e of [Q[0], Q[Q.length - 1]]) paint(ellPts(e[0], e[1], w / 2, w / 2, 18), { wash: c, washOp: op, ink: null });
    }
  };
  const w = FOIL_W * S;
  push(); translate(x, y); rotate(o.rot || 0);
  boilSeed('foil knot ' + key);
  paint([[-.07 * S, .86 * S], [0, .7 * S], [.07 * S, .86 * S]], { wash: dk, ink: FOIL.ink, sw: 1 });
  boilSeed('foil ' + key);
  tube(w + Math.max(5, S * .045), FOIL.ink, 255);
  tube(w, dk, 255);
  tube(w * .84, col, 255, -.018, -.022);
  // the crimps along the seams, short dark ticks in from both edges
  let n = 0;
  for (const P of paths) {
    const C = through(sc(P), 5);
    let acc = 0;
    for (let i = 1; i < C.length - 1; i++) {
      const dx = C[i + 1][0] - C[i - 1][0], dy = C[i + 1][1] - C[i - 1][1], L = Math.hypot(dx, dy) || 1;
      acc += Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]); if (acc < S * .13) continue; acc = 0; n++;
      const nx = -dy / L, ny = dx / L;
      for (const s of [-1, 1]) if (hash(n * 3.1 + s) > .25) inkLine([[C[i][0] + nx * s * w * .47, C[i][1] + ny * s * w * .47], [C[i][0] + nx * s * w * (.25 + .08 * hash(n)), C[i][1] + ny * s * w * (.25 + .08 * hash(n))]], .9, dk, 'inkfine', 0);
    }
  }
  for (const P of paths) {   // the highlights: broken streaks up and to the left, as on crinkled foil
    const C = through(sc(P, -.07, -.075), 6), m = C.length - 1, lit = P.length > 15 ? [[.42, .68], [.72, .77], [.02, .09]] : [[.04, .5], [.57, .63], [.78, .94]];
    for (const [a, b] of lit) {
      const Q = C.slice(Math.round(a * m), Math.round(b * m) + 1); if (Q.length < 2) continue;
      for (const [ww, c] of [[w * .2, lt], [w * .09, '#FFFFFF']]) { paint(ribbon(Q.length > 2 ? Q.filter((_, i) => i % 3 === 0 || i === Q.length - 1) : Q, ww, ww), { wash: c, ink: null }); for (const e of [Q[0], Q[Q.length - 1]]) paint(ellPts(e[0], e[1], ww / 2, ww / 2, 10), { wash: c, ink: null }); }
    }
  }
  const g = o.glint || 0;
  if (g > 0 && g < 1) {
    const gy = lerp(-.72, .72, g) * S;
    for (const P of paths) for (const q of through(sc(P), 5)) if (Math.abs(q[1] - gy + q[0] * .5) < S * .06) paint(ellPts(q[0], q[1], w * .34, w * .34, 12), { wash: '#FFE99A', washOp: 190, ink: null });
  }
  pop();
  if (g > 0 && g < 1) glow(x, y + lerp(-.6, .6, g) * S, h * .5, '#FFE08A', .5 * Math.sin(g * Math.PI));
}
function foilKnot(x, y, h, o = {}) { const S = h / 1.5, r = o.rot || 0; return [x - Math.sin(r) * .86 * S, y + Math.cos(r) * .86 * S]; }
function balloonString(a, b, o = {}) {
  const sl = o.slack ?? 10, sw = (o.sway || 0) + Math.sin(T * 1.7 + a[0] * .01) * 3, P = [];
  for (let i = 0; i <= 5; i++) { const k = i / 5; P.push([lerp(a[0], b[0], k) + Math.sin(k * Math.PI) * sl + Math.sin(k * TAU) * sw, lerp(a[1], b[1], k)]); }
  boilSeed('string ' + (o.key || ''));
  inkLine(P, o.sw ?? 1.2, o.col || '#FFF3DA', 'inkfine', .5);
}
function firework(x, y, r, age, col, o = {}) {
  const D = 1.7; if (age < 0 || age > D) return;
  const n = o.n || 16, k = easeOut(age / .8), fade = 1 - ease(seg(age, .8, D)), key = o.key || x;
  if (age < .35) glow(x, y, r * 1.5, col, .8 * (1 - age / .35));
  glow(x, y, r * (.6 + k), col, .38 * fade);
  for (let ring = 0; ring < 2; ring++) for (let i = 0; i < n; i++) {
    const a = (i + ring * .5) / n * TAU + hash(key + i) * .15, d = r * k * (ring ? .58 : 1) * (.9 + .2 * hash(key + i * 2.3)), g = 70 * age * age;
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d + g, q = Math.max(0, d - r * .42 * (1 - .6 * age / D));
    if (fade < .06) continue;
    paint(ribbon([[x + Math.cos(a) * q, y + Math.sin(a) * q + g * .8], [(px + x + Math.cos(a) * q) / 2, (py + y + Math.sin(a) * q + g * .8) / 2], [px, py]], 1.5, 6 * fade + 1), { wash: ring ? '#FFF3C4' : col, washOp: 255 * fade, ink: null });
    paint(ellPts(px, py, 5.5 * fade + 1, 5.5 * fade + 1, 8), { wash: '#FFF8DC', washOp: 255 * fade, ink: null });
  }
}
// Model sheet: node render.mjs --loop=foil --sheet=0.5 --cols=1 --w=1080
(() => {
  LOOPS.foil = t => {
    paint(rectPts(-40, -40, W + 80, H + 80), { wash: '#232A5C', ink: null });
    for (let d = 0; d < 10; d++) { const x = 200 + (d % 4) * 230, y = 300 + Math.floor(d / 4) * 400; foilDigit(d, x, y, 270, { key: 'm' + d, glint: d === 7 ? frac(t) : 0 }); balloonString(foilKnot(x, y, 270), [x + 10, y + 230], { key: d }); }
    firework(540, 1600, 200, frac(t) * 1.7, '#FF7A9A');
  };
  LOOPS.foil.len = 2;
})();
