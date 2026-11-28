// deepathoon2_sets.js: what ad 122 ("worse than Ayodhya", the Deepathoon after the Supreme Court's 27 Nov order) adds
// to ad 113's world (deepathoon_sets.js, loaded first): the lamp on the Deepathoon lit (fire in its bowl, a halo, a light
// on the stone), the flame carried from the Deepa Mandapam across the hill to the pillar (a moving fire with a trail),
// devotees' lamps along the path and round the pillar, and the CRPF's white-blue lights at the foot.
// SET2.set(t, o) runs SET.set(t, o) and then: o.plit (0..1) the pillar's fire; o.carry (0..1, or null) the carried
// flame's place along the path; o.devo (0..1) the devotees' lamps; o.crpf (0..1) the CRPF lights.
const SET2 = (() => {
  const S = SET.S, R = lcg(122);
  // the pillar's fire: tongues in the bowl, a halo, a point light that warms the stone and the rocks round it
  const F = new THREE.Group(); F.position.copy(DT).add(V3(0, 5.05, 0)); S.add(F);
  const fl = [];
  for (let i = 0; i < 5; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireTex3(i % 4), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.center.set(.5, .05); s.userData.ph = i * 1.9; F.add(s); fl.push(s); }
  const halo = glow3(F, [0, .9, 0], 4, '#FF9A40', .6), haze = glow3(F, [0, 1.2, 0], 22, '#FF7A30', .15);
  const L = new THREE.PointLight('#FF9A4A', 0, 30, 1.6); L.position.set(0, 1.2, 0); F.add(L);
  const beacon = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex3(), color: '#FFB060', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false, sizeAttenuation: false })); beacon.position.set(0, 1, 0); beacon.renderOrder = 5; F.add(beacon);
  const fire = (t, on, o = {}) => {
    F.visible = on > .001;
    fl.forEach((s, i) => { const ph = s.userData.ph, f = 1 + .2 * vnoise(t * 5 + ph, 3) + .08 * Math.sin(t * 17 + ph * 4); s.scale.set((.55 + .2 * Math.sin(ph)) * on, (1.5 + .6 * vnoise(t * 3 + ph, 1)) * on * f, 1); s.material.rotation = .1 * vnoise(t * 4 + ph, 2) + (i - 2) * .06; s.material.opacity = .95; });
    halo.scale.setScalar(3.2 * on * (.95 + .05 * Math.sin(t * 13))); halo.material.opacity = .5 * on; haze.scale.setScalar(22 * on); haze.material.opacity = .06 * on;
    L.intensity = (o.power ?? 60) * on * (.88 + .12 * vnoise(t * 8, 5)); beacon.scale.setScalar((o.beacon ?? 0) * on); beacon.material.opacity = .9 * on;
  };
  // the path from the mandapam to the pillar (as in ad 113), sampled into a polyline on the ground
  const way = [[MD.x, MD.z - 6], [MD.x - 40, MD.z + 30], [DT.x + 40, DT.z - 40], [DT.x + 8, DT.z - 8], [DT.x + 2.5, DT.z - 2.5]];
  const P = []; for (let k = 0; k < way.length - 1; k++) { const [ax, az] = way[k], [bx, bz] = way[k + 1], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 2); for (let s = 0; s < n; s++) { const x = lerp(ax, bx, s / n), z = lerp(az, bz, s / n); P.push(V3(x, arH(x, z) + 1.6, z)); } }
  P.push(V3(DT.x + 2.5, arH(DT.x + 2.5, DT.z - 2.5) + 1.6, DT.z - 2.5));
  const along = (k) => { const f = clamp(k) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)); return P[i].clone().lerp(P[i + 1], f - i); };
  // the carried flame: a small fire on a pole (a torch) and a glow, with a fading trail of embers behind it
  const C = new THREE.Group(); S.add(C);
  const cf = []; for (let i = 0; i < 3; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireTex3(i), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.center.set(.5, .05); C.add(s); cf.push(s); }
  const cg = glow3(C, [0, .4, 0], 3, '#FFA040', .7), cL = new THREE.PointLight('#FFA050', 0, 18, 1.6); cL.position.set(0, .6, 0); C.add(cL);
  const cb = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex3(), color: '#FFC070', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false, sizeAttenuation: false })); cb.renderOrder = 6; C.add(cb);
  const trail = []; for (let i = 0; i < 24; i++) trail.push([0, 0, 0, .7, '#FF9A40', 1.4]);
  const TR = lights3(S, trail, { min: 1.2 });
  const carry = (t, k, o = {}) => {
    C.visible = k != null && k >= 0; TR.visible = C.visible; if (!C.visible) return;
    C.position.copy(along(k));
    cf.forEach((s, i) => { s.scale.set(.45, (1.1 + .4 * vnoise(t * 6 + i, 2)) * (1 + .1 * Math.sin(t * 19 + i)), 1); s.material.rotation = .15 * vnoise(t * 4 + i, 4) + (i - 1) * .08; });
    cg.scale.setScalar(2.4 * (.95 + .05 * Math.sin(t * 11))); cL.intensity = 30 * (.9 + .1 * vnoise(t * 8, 2)); cb.scale.setScalar(o.beacon ?? .012);
    const pa = TR.geometry.attributes.position, sa = TR.geometry.attributes.aSize;
    for (let i = 0; i < 24; i++) { const p = along(k - i * .006); pa.setXYZ(i, p.x + .3 * Math.sin(i * 2.1 + t), p.y - .4 + .2 * Math.sin(i + t * 3), p.z); sa.setX(i, .6 * (1 - i / 24)); }
    pa.needsUpdate = sa.needsUpdate = true; TR.set(t, 1);
  };
  // devotees' lamps: along the path (warm, held at hand height) and gathered round the pillar
  const devo = [];
  for (let i = 0; i < 260; i++) { const p = along(R()), a = R() * TAU, r = 1 + R() * 4; devo.push([p.x + Math.cos(a) * r, arH(p.x + Math.cos(a) * r, p.z + Math.sin(a) * r) + 1.1 + R() * .4, p.z + Math.sin(a) * r, .5, LAMP[(R() * 4) | 0], 1.5]); }
  for (let i = 0; i < 220; i++) { const a = R() * TAU, r = 8 + Math.pow(R(), .7) * 22, x = DT.x + Math.cos(a) * r, z = DT.z + Math.sin(a) * r; devo.push([x, arH(x, z) + 1 + R() * .4, z, .45, LAMP[(R() * 4) | 0], 1.5]); }
  const LD = lights3(S, devo, { min: 1.1 });
  // the CRPF: white and blue light bars at the foot, round the temple, and a line along the lower path
  const crpf = [];
  for (let i = 0; i < 420; i++) { const a = R() * TAU, r = 300 + R() * 240, x = HILLC.x + Math.cos(a) * r * 1.1, z = HILLC.z + Math.sin(a) * r; if (arH(x, z) > 14) continue; crpf.push([x, arH(x, z) + 2, z, 6, R() < .6 ? '#2A6AFF' : '#E8F0FF', 2]); }
  for (let i = 0; i < 160; i++) { const x = TP.x + (R() - .5) * 160, z = TP.z - 70 - R() * 160; crpf.push([x, arH(x, z) + 2, z, 6, R() < .6 ? '#2A6AFF' : '#E8F0FF', 2]); }
  const LP = lights3(S, crpf, { min: 1.5 });
  const set = (t, o = {}) => {
    const ex = SET.set(t, o);
    fire(t, o.plit ?? 0, o.plitO || {}); carry(t, o.carry ?? null, o.carryO || {});
    LD.set(t, o.devo ?? 0); LP.set(t, (o.crpf ?? 0) * (Math.floor(t * 3) % 2 ? 1 : .35));
    return ex;
  };
  return { set, along, P, fireAt: F.position.clone() };
})();
