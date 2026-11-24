// pushpak1_lab.js: look tests for the Pushpak model (pklab.html), one view a second. Not in the reel.
LOOK.bloom = .06;
const W3 = pkWorld3(), PK = pushpak3(W3.scene, {});
PK.position.set(0, 0, 0);
const lens = (focus, ap = 1.2) => ({ dof: { focus, aperture: ap, max: 5, nearK: .5 }, bloom: { k: .06, thresh: 2, knee: .6, radius: 1 }, grade: { contrast: 1.06, sat: 1.04, temp: .02, tint: 0, lift: 0, gamma: 1, gain: 1 } });
const HK = { pos: [-78, 10, 96], at: [0, 4, 0], fov: 38 };
const LAB = [
  [HK, { rot: 0, envK: .9, sunK: 3.2, exposure: 1 }, {}],
  [HK, { rot: 0, envK: .5, sunK: 6, exposure: 1 }, { contrast: 1.15, sat: 1.1, temp: .08 }],
  [HK, { rot: -1.2, envK: .5, sunK: 6, exposure: 1 }, { contrast: 1.15, sat: 1.1, temp: .08 }],
  [HK, { rot: 1.4, envK: .5, sunK: 6, exposure: 1 }, { contrast: 1.15, sat: 1.1, temp: .08 }],
  [HK, { rot: 2.4, envK: .5, sunK: 6, exposure: 1 }, { contrast: 1.15, sat: 1.1, temp: .08 }],
  [HK, { rot: -2.2, envK: .45, sunK: 6, exposure: 1.05 }, { contrast: 1.18, sat: 1.12, temp: .1 }],
];
LAB.forEach(([cam, o, gr], i) => SHOTS.push({ a: i, b: i + 1, draw(c, u, t) {
  CAM3.near = .3; CAM3.far = 80000; cam3(cam);
  const ex = W3.set(t, { center: [0, 0, 0], ...o });
  PK.set(t, { wind: .6, lit: .3, glow: .3 });
  const L = lens(CAM3.position.distanceTo(V3(...cam.at))); Object.assign(L.grade, gr || {}); render3(c, W3.scene, CAM3, { exposure: ex, fx: L });
  text(c, 'LAB ' + i, 540, 300, '700 50px Cinzel', '#fff');
} }));
