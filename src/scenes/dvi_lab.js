// dvi_lab.js: framing and look tests for the sanctum and the murti (lab.html), one candidate a second. Not in the reel.
LOOK.bloom = .1;
const lens = (focus, ap = 4) => ({ dof: { focus, aperture: ap, max: 12, nearK: .6 }, grade: { contrast: 1.08, sat: 1.05, temp: .03, tint: 0, lift: 0, gamma: 1, gain: 1 } });
const F1 = SET.MP([0, .74, .2]), B1 = SET.MP([0, .74, -.2]);
const LAB = [
  [{ pos: [0, 1.55, 3.4], at: [0, 1.3, 0], fov: 42 }, { front: 1, door: .6 }],
  [{ pos: [0, 1.5, -3.3], at: [0, 1.35, 0], fov: 42 }, { front: 1, door: 1, back: 0 }],
  [{ pos: [0, 1.5, -2.6], at: [0, 1.45, 0], fov: 40 }, { front: 1, door: 1, back: 1 }],
  [{ pos: [.1, 1.62, -1.35], at: B1, fov: 36 }, { front: .6, door: 1, back: 1 }],
  [{ pos: [1.9, 1.7, 2.6], at: [0, 1.3, 0], fov: 40 }, { front: 1, door: .8, paint: 1, key: 1 }],
  [{ pos: [.5, 1.35, 1.6], at: SET.MP([0, .4, .2]), fov: 38 }, { front: 1, door: .8, paint: 1, sweep: 1.4 }],
  [{ pos: [60, 6.2, 3.2], at: [60, .3, -.4], fov: 50 }, { hall: true, lit: 32, glow27: 1 }],
  [{ pos: [3, 1.5, 0], at: [0, 1.4, 0], fov: 40 }, { front: 1, door: 1 }],
];
LAB.forEach(([cam, o], i) => SHOTS.push({ a: i, b: i + 1, draw(c, u, t) {
  const ex = SET.set(t, o); cam3(cam);
  render3(c, SET.S, CAM3, { exposure: ex, fx: lens(CAM3.position.distanceTo(V3(...cam.at)), 3) });
  text(c, 'LAB ' + i, 540, 300, '700 50px Cinzel', '#fff');
} }));
console.log('murti mesh', SET.M.ms.toFixed(0), 'ms', SET.M.verts, 'verts');
