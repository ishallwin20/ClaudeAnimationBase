// deepam_lab.js: framing and look tests for Arunachala (lab.html), one candidate a second. Not in the reel.
LOOK.bloom = .12;
const lens = (focus, ap = 2) => ({ dof: { focus, aperture: ap, max: 6, nearK: .5 }, bloom: { k: .12, thresh: 1.6, knee: .6, radius: 1 }, grade: { contrast: 1.08, sat: 1.06, temp: .02, tint: 0, lift: 0, gamma: 1, gain: 1 } });
const TP = TEMPLE, SU = SUMMIT;
const LAB = [
  // 0 the hook: from the east, the temple's gopurams in front, the hill and its flame behind, blue hour
  [{ pos: [TP.x + 2600, 90, TP.z + 700], at: [400, 330, 300], fov: 30, far: 150000 }, { sky: ['blue', 'blue', 0], sunAt: [-1, -.02, .25], hemi: .5, exposure: 1.2 }],
  // 1 the street: looking up at the hill from among the lamps
  [{ pos: [TP.x + 420, 6, TP.z + 260], at: [0, 560, 0], fov: 44 }, { sky: ['blue', 'blue', 0], sunAt: [-1, -.02, .25], hemi: .5, exposure: 1.2 }],
  // 2 35 km out: the plain, the hill small, the ring
  [{ pos: [26000, 5200, 30000], at: [0, 0, 0], fov: 40 }, { sky: ['night', 'night', 0], hemi: .35, ring: 1, exposure: 1.2, fireO: { beacon: .03 } }],
  // 3 the mountain IS the fire: cracks
  [{ pos: [2600, 500, 2400], at: [0, 360, 0], fov: 36 }, { sky: ['blue', 'void', .4], hemi: .4, crack: 1, exposure: 1.1 }],
  // 4 the void: the pillar and the two lights
  [{ pos: [0, 400, 7000], at: [0, 400, 0], fov: 46 }, { ground: false, sky: ['void', 'void', 0], pillar: { r: 320, k: 1, cy: 400 }, brahma: 1, vishnu: 1, brahmaAt: [-1150, 300, 0], vishnuAt: [1150, 300, 0], hemi: .1, exposure: 1 }],
  // 5 the summit close: the cauldron and the flame
  [{ pos: [SU.x + 16, SU.y + 7, SU.z + 22], at: [SU.x, SU.y + 5, SU.z], fov: 40, near: .3 }, { sky: ['blue', 'blue', 0], hemi: .4, exposure: 1.1, fireO: { power: 3e3, halo: .25, haze: 0 } }],
  // 6 the hill red-hot, rising
  [{ pos: [4200, 900, 3600], at: [0, 300, 0], fov: 38 }, { sky: ['void', 'dawn', .5], heat: 1, rise: .6, hemi: .3, exposure: 1.1, fire: 0, town: 0, crowd: 0, vill: 0 }],
  // 7 dawn: the red mountain
  [{ pos: [5200, 700, 4200], at: [0, 300, 0], fov: 36 }, { sky: ['dawn', 'dawn', 0], sunAt: [1, .06, -.25], sun: 2.6, sunCol: '#FF8A5A', hemi: .6, hemiSky: '#C08AA0', exposure: 1.05, fire: 0, town: .2, crowd: 0, vill: .2 }],
  // 8 night: the moon and Krittika over the summit
  [{ pos: [-600, 520, 900], at: [400, 1100, -400], fov: 50 }, { sky: ['night', 'night', 0], hemi: .25, exposure: 1.2, fire: 0, moon: [Math.PI * .38, .5, { size: .045 }] }],
  // 9 the boar under the ground
  [{ pos: [900, -6000, 1200], at: [0, -6300, 0], fov: 50 }, { ground: false, sky: ['void', 'void', 0], pillar: { r: 320, k: 1, cy: -6000 }, rocks: true, boar: [[480, -6200, 520], 1, {}], hemi: .05, exposure: 1 }],
];
LAB.forEach(([cam, o], i) => SHOTS.push({ a: i, b: i + 1, draw(c, u, t) {
  CAM3.near = cam.near ?? 2; CAM3.far = cam.far ?? 150000;
  cam3(cam);
  const ex = SET.set(t, o);
  render3(c, SET.S, CAM3, { exposure: ex, fx: lens(CAM3.position.distanceTo(V3(...cam.at)), 1.5) });
  text(c, 'LAB ' + i, 540, 300, '700 50px Cinzel', '#fff');
} }));
console.log('summit', SUMMIT.toArray().map(v => v.toFixed(0)), 'temple', TEMPLE.toArray().map(v => v.toFixed(0)));
