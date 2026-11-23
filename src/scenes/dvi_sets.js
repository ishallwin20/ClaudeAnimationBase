// dvi_sets.js: the sets of "The Ganesha you can never stand behind" (ad 108, 3D).
//   SET.S        the scene: a stone sanctum (garbhagriha) with the two-faced murti free-standing in the middle on a
//                moulded pitha, a doorway to the front (+z) glowing from the hall outside, two tall brass lamps (samai)
//                at the front corners, one clay diya on the floor behind him (-z), dust in the air; and, far off at
//                x = 60, the hall of the 32 forms: a round gallery of 32 niches, each with a small murti in its verse's
//                colour and a lamp, the 27th the two-faced one.
//   SET.M        the murti (DVI.build), SET.MINI[i] the hall's niches (pos, the murti's front point, lamp)
//   SET.set(t, o) → exposure. o: front (the samai, 0..1), back (the diya behind him), door (the doorway's light),
//                paint, sweep (world y), edge, dust, hall (true: the 32 forms), lit (how many niches are lit, 0..32),
//                glow27 (the 27th niche's glow), petals (0..1 falling marigolds), aarti (a brighter, warmer room)
const SET = (() => {
  const S = new THREE.Scene();
  S.fog = new THREE.Fog('#050302', 8, 26);
  S.background = new THREE.Color('#000000');
  env3(S, 'lamplit', { k: .18 });
  const hemi = new THREE.HemisphereLight('#3A5070', '#0A0806', .12); S.add(hemi);

  // ---------------- the sanctum ----------------
  const ROOM = new THREE.Group(); S.add(ROOM);
  const HW = 3.6, HT = 4.2;   // half width, height
  const floorM = stone3({ col: '#4A443E', rows: 6, cols: 6, seed: 5, rep: [1, 1], speck: .5, mottle: .4, bumpK: 1.2, rough: .48 });
  mesh3(ROOM, new THREE.PlaneGeometry(HW * 2, HW * 2 + 6), floorM, [0, 0, 3], { rot: [-Math.PI / 2, 0, 0], cast: false });
  const wallM = stone3({ col: '#3A332C', rows: 7, cols: 3, seed: 8, rep: [1, 1], bumpK: 2.4, rough: .85 });
  const wallM2 = stone3({ col: '#3A332C', rows: 7, cols: 3, seed: 9, rep: [1, 1], bumpK: 2.4, rough: .85 });
  box3(ROOM, HW * 2, HT, .4, wallM, [0, HT / 2, -HW - .2]);                       // back wall
  box3(ROOM, .4, HT, HW * 2, wallM2, [-HW - .2, HT / 2, 0]);                      // side walls
  box3(ROOM, .4, HT, HW * 2, wallM2, [HW + .2, HT / 2, 0]);
  const DW = .7, DH = 2.35;                                                         // the doorway's half width, height
  box3(ROOM, HW - DW, HT, .5, wallM, [-(DW + (HW - DW) / 2), HT / 2, HW + .25]);  // the front wall, either side of the door
  box3(ROOM, HW - DW, HT, .5, wallM, [DW + (HW - DW) / 2, HT / 2, HW + .25]);
  box3(ROOM, DW * 2 + .2, HT - DH, .6, wallM, [0, DH + (HT - DH) / 2, HW + .25]); // the lintel
  box3(ROOM, HW * 2 + .8, .3, HW * 2 + .8, stone3({ col: '#2A2622', rows: 4, cols: 4, seed: 3, rough: .9 }), [0, HT + .15, 0], { cast: false });
  // door frame: two jamb pillars and a carved threshold
  const jambM = stone3({ col: '#6A6058', rows: 6, cols: 1, seed: 12, bumpK: 1.6, rough: .7 });
  for (const s of [-1, 1]) box3(ROOM, .16, DH, .62, jambM, [s * (DW - .02), DH / 2, HW + .25]);
  box3(ROOM, DW * 2 + .3, .1, .7, jambM, [0, .05, HW + .25]);
  // outside the door: a lamp-lit hall, seen only as warm light, a floor and pillars far off
  const OUT = new THREE.Group(); S.add(OUT);
  const doorGlow = mesh3(OUT, new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#FFB060', fog: false }), [0, 1.4, HW + 4.5], { rot: [0, Math.PI, 0], cast: false, receive: false });
  for (const s of [-1, 1]) box3(OUT, .5, 3.4, .5, stone3({ col: '#3A3028', rows: 6, cols: 1, seed: 21 + s }), [s * 1.3, 1.7, HW + 3], { cast: false });
  const doorLight = new THREE.SpotLight('#FFB070', 0, 14, .5, .8, 1.2); doorLight.position.set(0, 2.2, HW + 2.5); doorLight.target.position.set(0, 1.2, 0);
  doorLight.castShadow = true; doorLight.shadow.mapSize.set(1024, 1024); doorLight.shadow.bias = -.0008; doorLight.shadow.radius = 5;
  S.add(doorLight, doorLight.target);
  // a soft white key from above the door (for the painted look: true colours)
  const key = new THREE.SpotLight('#FFF0DC', 0, 12, .45, .9, 1.2); key.position.set(.6, 3.9, 2.6); key.target.position.set(0, 1.4, 0);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.0008; key.shadow.radius = 6; S.add(key, key.target);
  // a soft warm fill from the back face's side (so the hook and the back face read)
  const fill = new THREE.SpotLight('#FFD9B0', 0, 12, .6, 1, 1.2); fill.position.set(-1.2, 3.3, -3.0); fill.target.position.set(0, 1.4, 0); S.add(fill, fill.target);

  // ---------------- the pitha and the murti ----------------
  const pithaM = stone3({ col: '#2C2824', rows: 2, cols: 3, seed: 14, bumpK: .8, rough: .45 });
  const PROF = [[.82, 0], [.82, .1], [.76, .12], [.76, .16], [.7, .2], [.62, .22], [.62, .42], [.68, .44], [.74, .48], [.74, .56], [.66, .6], [0, .6]];
  mesh3(ROOM, lathe3(PROF, 4), pithaM, [0, 0, 0], { rot: [0, Math.PI / 4, 0] });
  // the lotus seat on the pitha
  const lotM = DVI.dmat({ stone: '#24201C', paint: '#E87A94', rough: .55, sRough: .42 });
  {
    const G = new THREE.Group(); G.position.set(0, .6, 0); ROOM.add(G);
    mesh3(G, lathe3([[0, 0], [.6, 0], [.62, .04], [.58, .08], [0, .08]], 48), lotM, [0, 0, 0]);
    const pet = new THREE.SphereGeometry(1, 16, 10); pet.scale(.5, 1, .1);
    for (const [row, n, rr, y, tilt, sz] of [[0, 16, .6, .02, 1.3, .13], [1, 12, .5, .06, .95, .12]]) {
      for (let i = 0; i < n; i++) { const a = (i + row * .5) / n * TAU, g = new THREE.Group(); g.rotation.y = a; G.add(g); mesh3(g, pet, lotM, [0, y + sz * .4, rr], { rot: [tilt, 0, 0], scale: sz }); }
    }
  }
  const SEAT = .68, MS = 1.25;   // the murti sits on the lotus; scale
  const M = DVI.build(ROOM, { pos: [0, SEAT, 0], scale: MS, faces: 2, h: .004 });
  const MP = (p) => [p[0] * MS, SEAT + p[1] * MS, p[2] * MS];   // a murti-local point in the world

  // ---------------- the lamps ----------------
  const brass = new THREE.MeshStandardMaterial({ color: '#B88A3E', metalness: .55, roughness: .45, envMapIntensity: .6 });
  const SAMAI = [[-1.25, 1.35], [1.25, 1.35]].map(([x, z]) => {
    const G = new THREE.Group(); G.position.set(x, 0, z); ROOM.add(G);
    mesh3(G, lathe3([[.22, 0], [.22, .03], [.1, .06], [.05, .12], [.035, .2], [.03, 1.0], [.05, 1.04], [.035, 1.08], [.03, 1.22], [.14, 1.26], [.17, 1.3], [.16, 1.32], [0, 1.31]], 32), brass, [0, 0, 0]);
    const fl = [0, 1, 2, 3, 4].map(i => { const a = i / 5 * TAU; return flame3(G, [Math.cos(a) * .13, 1.33, Math.sin(a) * .13], .7, { light: i === 0, power: 6, range: 9, shadow: i === 0, seed: i * 3 + x }); });
    return { G, fl };
  });
  // the clay diya on the floor behind him: low, so its light comes up from below
  // a low brass stand behind him (so the pitha doesn't hide its light), a clay diya on it
  const DIYA = new THREE.Group(); DIYA.position.set(.62, .82, -.92); ROOM.add(DIYA);
  mesh3(ROOM, lathe3([[.16, 0], [.16, .03], [.07, .06], [.03, .12], [.025, .78], [.09, .8], [.1, .82], [0, .82]], 28), brass, [.62, 0, -.92]);
  mesh3(DIYA, lathe3([[0, 0], [.07, 0], [.09, .03], [.085, .045], [0, .03]], 24), new THREE.MeshStandardMaterial({ color: '#7A3A1E', roughness: .8 }), [0, 0, 0], { scale: [1, 1, 1.25] });
  const diyaF = flame3(DIYA, [0, .05, .1], .9, { power: 5, range: 6, shadow: true, seed: 4 });
  // dust in the air
  const dust = motes3(S, { n: 260, box: [-2.4, .2, -2.4, 2.4, 3.4, 2.6], size: .0028, col: '#A08060', drift: [.01, .015, 0], seed: 3 });
  // falling marigold petals (the end)
  const PET = (() => {
    const n = 260, geo = new THREE.SphereGeometry(.03, 8, 6); geo.scale(1, .3, .8);
    const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: .7 }), n); m.frustumCulled = false; S.add(m);
    const rnd = lcg(108), base = [], cols = ['#F29A18', '#E8641A', '#F6C228', '#C0182E'];
    for (let i = 0; i < n; i++) { base.push([rnd() * 4.4 - 2.2, rnd(), rnd() * 4.4 - 2.2, rnd() * TAU, .5 + rnd()]); m.setColorAt(i, new THREE.Color(cols[i % 4])); }
    const d = new THREE.Object3D();
    m.set = (t, k) => {
      m.visible = k > .001; if (!m.visible) return;
      for (let i = 0; i < n; i++) { const [x, y0, z, ph, sp] = base[i]; const y = 3.6 - (((y0 + t * .16 * sp) % 1) * 3.7); d.position.set(x + .15 * Math.sin(t * 1.3 + ph), y, z + .15 * Math.cos(t * 1.1 + ph)); d.rotation.set(t * 2 * sp + ph, ph, t * sp); d.scale.setScalar(k); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }
      m.instanceMatrix.needsUpdate = true;
    };
    return m;
  })();

  // ---------------- the hall of the 32 forms (far off, x = 60) ----------------
  const HALL = new THREE.Group(); HALL.position.set(60, 0, 0); S.add(HALL);
  // the forms in order, with their verse colours (the Sritattvanidhi's meditation verses, via the Wikipedia list)
  const FORMS = [['Bala', 'r'], ['Taruna', 'r'], ['Bhakti', 'w'], ['Vira', 'r'], ['Shakti', 'r'], ['Dvija', 'w'], ['Siddhi', 'g'], ['Ucchishta', 'b'],
    ['Vighna', 'g'], ['Kshipra', 'r'], ['Heramba', 'd'], ['Lakshmi', 'w'], ['Maha', 'r'], ['Vijaya', 'r'], ['Nritya', 'g'], ['Urdhva', 'g'],
    ['Ekakshara', 'r'], ['Vara', 'r'], ['Tryakshara', 'g'], ['Kshipra Prasada', 'r'], ['Haridra', 'y'], ['Ekadanta', 'b'], ['Srishti', 'r'], ['Uddanda', 'r'],
    ['Rinamochana', 'w'], ['Dhundhi', 'r'], ['Dvimukha', 'gb'], ['Trimukha', 'r'], ['Simha', 'w'], ['Yoga', 'r'], ['Durga', 'g'], ['Sankatahara', 'r']];
  const FC = { r: '#B83A26', w: '#E9E2D4', g: '#D7A23C', b: '#2C4C9C', y: '#E2B91E', d: '#3E3630', gb: '#2C8C86' };
  const RR = 2.7, N = 32;
  const hallWall = stone3({ col: '#2E2822', rows: 4, cols: 8, seed: 31, bumpK: 2, rough: .85 });
  mesh3(HALL, new THREE.CircleGeometry(RR + .6, 64), stone3({ col: '#3A342E', rows: 8, cols: 8, seed: 33, rough: .5 }), [0, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  const miniGeoMs = (() => { const t0 = performance.now(); return t0; })();
  const MINI = [];
  // single-faced minis: one SDF body (coarse) shared, instanced, each in its colour; with a gold crown each
  const ONE = (() => { const G = new THREE.Group(); const m = DVI.build(G, { faces: 1, h: .008 }); return m; })();
  const miniMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: .5, metalness: 0, envMapIntensity: .4 });
  const miniBody = new THREE.InstancedMesh(ONE.body.geometry, miniMat, N); miniBody.castShadow = true; miniBody.receiveShadow = true; HALL.add(miniBody);
  const crownGeo = lathe3([[.152, 0], [.158, .02], [.135, .04], [.125, .075], [.104, .115], [.08, .155], [.055, .19], [.032, .225], [.008, .27], [0, .28]], 24);
  const miniCrown = new THREE.InstancedMesh(crownGeo, new THREE.MeshStandardMaterial({ color: '#C8963A', metalness: .5, roughness: .45 }), N); HALL.add(miniCrown);
  const nicheM = stone3({ col: '#2A241F', rows: 2, cols: 1, seed: 41, rough: .9 });
  const d0 = new THREE.Object3D(), SC = .42;
  const miniLamps = [];
  for (let i = 0; i < N; i++) {
    const a = Math.PI - i / N * TAU;   // number 1 straight ahead of a camera looking -z from the centre, then clockwise
    const x = Math.sin(a) * RR, z = Math.cos(a) * RR, yaw = Math.atan2(-x, -z);
    const G = new THREE.Group(); G.position.set(x, 0, z); G.rotation.y = yaw; HALL.add(G);
    // the niche: a dark recess with a stepped arch, a ledge
    // a plinth, a back slab with a pointed top
    block3(G, .46, .5, .44, nicheM, [0, 0, 0]);
    block3(G, .5, 1.0, .1, hallWall, [0, 0, -.27]);
    mesh3(G, new THREE.ConeGeometry(.3, .32, 4, 1), hallWall, [0, 1.16, -.27], { rot: [0, Math.PI / 4, 0], scale: [1, 1, .25] });
    const seat = [0, .5, -.02];
    if (i === 26) {
      const m = DVI.build(G, { pos: seat, scale: SC, faces: 2, h: .006 });
      MINI.push({ G, m, front: () => G.localToWorld(V3(0, .5 + .74 * SC, .2 * SC)) });
    } else {
      d0.position.copy(G.localToWorld(V3(...seat))).sub(HALL.position); d0.rotation.set(0, yaw, 0); d0.scale.setScalar(SC); d0.updateMatrix();
      miniBody.setMatrixAt(i, d0.matrix); miniBody.setColorAt(i, new THREE.Color(FC[FORMS[i][1]]));
      d0.position.y += .885 * SC; d0.updateMatrix(); miniCrown.setMatrixAt(i, d0.matrix);
      MINI.push({ G, front: () => G.localToWorld(V3(0, .5 + .74 * SC, .2 * SC)) });
    }
    const L = flame3(G, [.0, .5, .19], .42, { light: i % 2 === 0, power: 1.1, range: 2.2, seed: i * 1.7 });
    miniLamps.push(L);
    MINI[i].name = FORMS[i][0]; MINI[i].col = FC[FORMS[i][1]];
  }
  // the 27th's tall instanced slot: park it out of sight
  d0.position.set(0, -50, 0); d0.updateMatrix(); miniBody.setMatrixAt(26, d0.matrix); miniCrown.setMatrixAt(26, d0.matrix);
  miniBody.instanceMatrix.needsUpdate = true; miniCrown.instanceMatrix.needsUpdate = true; if (miniBody.instanceColor) miniBody.instanceColor.needsUpdate = true;
  HALL.updateMatrixWorld(true);
  const glow27 = glow3(HALL, [0, 0, 0], .7, '#7FE0D0', 0); glow27.position.copy(MINI[26].G.localToWorld(V3(0, .5 + .55 * SC, -.2))).sub(HALL.position);
  const hallLight = new THREE.PointLight('#FFC890', 0, 9, 1.2); hallLight.position.set(0, 2.4, 0); HALL.add(hallLight);

  function set(t, o = {}) {
    const hall = !!o.hall;
    ROOM.visible = OUT.visible = !hall; HALL.visible = hall;
    doorLight.visible = !hall;
    // the sanctum
    const front = o.front ?? 1, back = o.back ?? 0, door = o.door ?? 1, aarti = o.aarti ?? 0;
    SAMAI.forEach(L => L.fl.forEach(f => f.set(t, front)));
    diyaF.set(t, back);
    doorLight.intensity = 26 * door; key.intensity = 16 * (o.key ?? 0); key.visible = !hall; doorGlow.material.color.set('#FFB060').multiplyScalar(.6 + .9 * door);
    hemi.intensity = (o.cold ?? .38) + .25 * aarti; hemi.color.set(aarti > .5 ? '#8A7058' : '#6A6470');
    fill.intensity = 16 * (o.fill ?? .6); fill.visible = !hall;
    S.environmentIntensity = .4 + .2 * aarti;
    M.paint(o.paint ?? 0, o.sweep ?? 9, o.edge ?? 1); M.glint(o.glint ?? 0);
    dust.set(t, o.dust ?? .7);
    PET.set(t, o.petals ?? 0);
    // the hall
    if (hall) {
      const lit = o.lit ?? 32;
      miniLamps.forEach((L, i) => L.set(t, clamp(lit - i)));
      hallLight.intensity = 9 * (o.hallK ?? clamp(lit / 32));
      glow27.material.opacity = (o.glow27 ?? 0) * .55;
      DVI.U.uPaint.value = 1; DVI.U.uSweep.value = 9;
    }
    return o.exposure ?? (hall ? 1.4 : 1.45);
  }
  return { S, M, MP, SEAT, MS, set, MINI, FORMS, HALL, DIYA, SAMAI, PET, HW };
})();
