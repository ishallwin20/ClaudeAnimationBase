// mlk_sets.js: the 3D world of ad 125 (12 JYOTIRLINGAS Episode 3, Mallikarjuna at Srisailam).
//   srWorld3(): the Srisailam plateau from real ground (src/data/srisailam_dem.js, SRTM at ~22 m; srisailamfar_dem.js,
//     the Nallamala hills for ~30 km at ~130 m), the Krishna's gorge filled by the reservoir, the dry forest, the town,
//     and the temple at its real size (the enclosure 183 × 152 m, 8.5 m high: Wikipedia), built with cine3d_kovil.js:
//     four gopurams (the north one the Shivaji Gopuram), the gilded vimana of Mallikarjuna, the mukha mandapa, the
//     Nandi mandapa and flagstaff, the cloister, Bhramaramba's shrine raised at the west. Moods: dawn, golden, blue, night.
//   hall3(): a lamp-lit stone hall before the goddess's door, its wall taking the king's shadow (a canvas drawn per
//     frame, multiplied onto the stone), a brass lamp, and Shivaji's sword (a straight firangi with a basket hilt, as
//     in his c. 1680 portrait) that falls to the floor.
// Units: metres, y up; north = -z, east = +x; the origin is the temple's centre, at the court's level.

const SR = { lon: 78.8681, lat: 16.0742 };
SR.kx = 111320 * Math.cos(SR.lat * Math.PI / 180); SR.kz = 110600;
SR.xz = (lon, lat) => [(lon - SR.lon) * SR.kx, -(lat - SR.lat) * SR.kz];
const SDN = dem3('srisailam'), SDF = dem3('srisailamfar');
// knock down single-cell spikes and pits (voids in the tiles)
[SDN, SDF].forEach(D => { if (D.despiked) return; const { w, h, e } = D, o = e.slice();
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const k = j * w + i, n = [o[k - 1], o[k + 1], o[k - w], o[k + w], o[k - w - 1], o[k - w + 1], o[k + w - 1], o[k + w + 1]].sort((a, b) => a - b);
    if (o[k] > n[7] + 40 || o[k] < n[0] - 40) e[k] = (n[3] + n[4]) / 2; }
  D.despiked = true; });
SR.base = SDN.at(SR.lon, SR.lat);
const SR_WY = (268.5 - SR.base) * 1.25;   // the reservoir's level (full: ~269.7 m)
const srIn = (lon, lat) => lon > SDN.lon0 + .002 && lon < SDN.lon1 - .002 && lat > SDN.lat0 + .002 && lat < SDN.lat1 - .002;
// the court and the town are levelled: within 150 m of the centre flat, blending out to 260 m
// the relief is drawn 1.25× (the gorge reads as it feels from its rim); the reservoir's bed is cut below the water
const SR_VEX = 1.25;
function srE(e) { e = (e - SR.base) * SR_VEX; return e < SR_WY + 4 ? e - 30 * clamp((SR_WY + 4 - e) / 5) : e; }
function srRaw(x, z) { const lon = SR.lon + x / SR.kx, lat = SR.lat - z / SR.kz; return srE(srIn(lon, lat) ? SDN.at(lon, lat) : SDF.at(lon, lat)); }
function srH(x, z) {
  const e = srRaw(x, z), r = Math.hypot(x * .85, z), d = (kFbm(x / 60, z / 60, 3) - .5) * 3 * clamp((r - 200) / 300);
  return r > 260 ? e + d : lerp(0, e + d, ease(clamp((r - 150) / 110)));
}

// ---------- the terrain's look: dry forest, red earth, banded cliffs, the bleached shore ----------
const SR_GLSL = `
uniform float uWY, uTime;
varying vec3 vW; varying vec3 vWN;
float sh(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float sn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(sh(i), sh(i + vec3(1,0,0)), f.x), mix(sh(i + vec3(0,1,0)), sh(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(sh(i + vec3(0,0,1)), sh(i + vec3(1,0,1)), f.x), mix(sh(i + vec3(0,1,1)), sh(i + vec3(1,1,1)), f.x), f.y), f.z) * 2. - 1.; }
float sf(vec3 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * sn(p); p = p * 2.07 + 13.1; a *= .5; } return s; }
`;
function srTerrainMat3() {
  const m = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: .95, metalness: 0 });
  const U = { uWY: { value: SR_WY }, uTime: { value: 0 } }; m.userData.U = U;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vWN;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + SR_GLSL)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {
        vec3 P = vW; vec3 wn = normalize(vWN); float up = wn.y;
        float n1 = sf(P * .0018), n2 = sf(P * .011 + 7.), n3 = sf(P * .05 + 3.), n4 = sf(P * .28 + 11.);
        // the forest: clumps of dark and olive crowns, glades of dry grass and red earth
        float canopy = smoothstep(-.75, -.05, n2 + .35 * n1);
        vec3 forest = mix(vec3(.055, .085, .035), vec3(.14, .17, .07), clamp(.5 + n3 * .8, 0., 1.));
        forest = mix(forest, vec3(.24, .21, .09), smoothstep(.2, .7, n3 + n1 * .4) * .3);   // yellowing teak
        vec3 glade = mix(vec3(.34, .29, .16), vec3(.36, .21, .12), smoothstep(-.2, .5, n3));
        vec3 land = mix(glade, forest, canopy);
        land *= .82 + .32 * (n4 * .5 + .5);
        // the cliffs: banded quartzite and shale, reddish grey
        float steep = 1. - smoothstep(.62, .88, up + n3 * .1);
        float band = .5 + .5 * sin(P.y * .32 + n2 * 2.5 + n3 * .8);
        vec3 rock = mix(vec3(.30, .22, .17), vec3(.52, .42, .33), band);
        rock = mix(rock, vec3(.24, .2, .18), smoothstep(.2, .6, n4) * .5);
        vec3 c = mix(land, rock, steep);
        // the shore the reservoir leaves bare when it drops
        float shore = 1. - smoothstep(uWY + 1., uWY + 7. + n2 * 3., P.y);
        c = mix(c, vec3(.46, .4, .33) * (.85 + .2 * n4), shore * .8);
        // the levelled town and court: paved and built
        float r = length(P.xz * vec2(.85, 1.));
        c = mix(c, vec3(.50, .45, .38) * (.85 + .25 * n4), (1. - smoothstep(170., 330., r + n2 * 60.)) * .8);
        diffuseColor.rgb = c;
        roughnessFactor = .95;
        vec3 wb = normalize(wn - (.22 * steep + .05) * vec3(n4 * .5, 0., sn(P * .3 + 4.) * .5));
        normal = normalize((viewMatrix * vec4(wb, 0.)).xyz);
      }`);
  };
  return m;
}
function srGeo3(D, step, o = {}) {
  const w = Math.floor((D.w - 1) / step) + 1, h = Math.floor((D.h - 1) / step) + 1, pos = new Float32Array(w * h * 3);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const lon = D.lon0 + (i * step + .5) * D.res, lat = D.lat1 - (j * step + .5) * D.res, [x, z] = SR.xz(lon, lat), k = (j * w + i) * 3;
    pos[k] = x; pos[k + 1] = (o.raw ? srE(D.at(lon, lat)) : srH(x, z)) - (o.drop ? o.drop(lon, lat) : 0); pos[k + 2] = z;
  }
  const idx = new Uint32Array((w - 1) * (h - 1) * 6); let n = 0;
  for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i, b = a + 1, c = a + w, d = c + 1; idx[n++] = a; idx[n++] = c; idx[n++] = b; idx[n++] = b; idx[n++] = c; idx[n++] = d; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals(); return g;
}
// the HDRI's sun: the direction of its brightest texel (three's equirect mapping)
function hdriSunDir3(name) {
  const t = hdriTex3(name), { width: w, height: h, data } = t.image; let best = -1, bi = 0;
  for (let i = 0; i < w * h; i++) { const v = data[i * 4] + data[i * 4 + 1] + data[i * 4 + 2]; if (v > best) { best = v; bi = i; } }
  const x = bi % w, r = Math.floor(bi / w), u = (x + .5) / w, v = (r + .5) / h, lat = (v - .5) * Math.PI, lon = (u - .5) * TAU;
  return V3(-Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon)).normalize();
}

// ---------- the world ----------
function srWorld3() {
  const scene = new THREE.Scene();
  const hemi = new THREE.HemisphereLight('#B8C8E8', '#5A4636', .35); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#FFC890', 3); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -140, right: 140, top: 140, bottom: -140, near: 1, far: 900 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .08;
  scene.add(sun, sun.target);
  scene.fog = new THREE.FogExp2('#B8B6B4', .00007);
  // the ground
  const tm = srTerrainMat3();
  const near = mesh3(scene, srGeo3(SDN, 1), tm, [0, 0, 0], { cast: false });
  const far = mesh3(scene, srGeo3(SDF, 1, { raw: true, drop: (lon, lat) => srIn(lon, lat) ? 25 : 0 }), tm, [0, 0, 0], { cast: false });
  // the reservoir
  const nrm = tex3('sr_waternrm', 256, 256, (g, w, h) => {
    const img = g.createImageData(w, h), r = lcg(5), hs = []; for (let i = 0; i < 40; i++) hs.push([r() * w, r() * h, 6 + r() * 30, r() * TAU]);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let dx = 0, dy = 0; for (const [cx, cy, s, a] of hs) { const k = TAU / s, ph = (x * Math.cos(a) + y * Math.sin(a)) * k; dx += Math.cos(a) * Math.cos(ph) * .3; dy += Math.sin(a) * Math.cos(ph) * .3; }
      const i = (y * w + x) * 4; img.data[i] = 128 + dx * 60; img.data[i + 1] = 128 + dy * 60; img.data[i + 2] = 255; img.data[i + 3] = 255; }
    g.putImageData(img, 0, 0);
  }, { data: true });
  nrm.repeat.set(900, 900);
  const water = mesh3(scene, new THREE.PlaneGeometry(60000, 60000), new THREE.MeshStandardMaterial({ color: '#1C3A40', roughness: .1, metalness: .05, normalMap: nrm, normalScale: new THREE.Vector2(.25, .25), envMapIntensity: 1 }), [0, SR_WY, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  // the forest: crowns as instanced blobs on the plateau and the slopes (not on cliffs, the shore, the town)
  const TR = (() => {
    const pts = [], r = lcg(77);
    for (let i = 0; i < 260000 && pts.length < 70000; i++) {
      const a = r() * TAU, d = 160 + Math.pow(r(), .85) * 2600, x = Math.cos(a) * d, z = Math.sin(a) * d, y = srH(x, z);
      if (y < SR_WY + 14) continue;
      const sl = Math.abs(srH(x + 6, z) - srH(x - 6, z)) + Math.abs(srH(x, z + 6) - srH(x, z - 6)); if (sl > 7) continue;
      const town = Math.hypot(x * .85, z) < 520 + kFbm(x / 300, z / 300, 2) * 200; if (town && r() < .55) continue;
      if (kFbm(x / 90 + 3, z / 90, 3) < .3 && r() < .7) continue;
      pts.push([x, y, z, 2.4 + r() * 3.2, r()]);
    }
    // a crown: three lumpy blobs (a big one, two smaller beside it), one geometry for every tree
    const lump = (r0, ox, oy, oz, sd) => { const g = new THREE.IcosahedronGeometry(r0, 2), p = g.attributes.position, R2 = lcg(sd);
      const ph = [R2() * 9, R2() * 9, R2() * 9]; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .22 * Math.sin(x * 3.1 + ph[0]) * Math.sin(y * 2.7 + ph[1]) * Math.sin(z * 3.3 + ph[2]) + .1 * Math.sin(x * 7 + z * 6);
        p.setXYZ(i, x * k + ox, y * k * .8 + oy, z * k + oz); } g.computeVertexNormals(); return g.toNonIndexed(); };
    const merge = THREE.mergeGeometries || THREE.BufferGeometryUtils.mergeGeometries;
    const geo = merge([lump(1, 0, 0, 0, 3), lump(.7, .7, -.15, .3, 5), lump(.62, -.55, -.2, -.45, 8)]); geo.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 1, envMapIntensity: .25 });
    const im = new THREE.InstancedMesh(geo, m, pts.length), dm = new THREE.Object3D(), col = new THREE.Color();
    pts.forEach(([x, y, z, s, q], i) => { dm.position.set(x, y + s * .55, z); dm.scale.set(s, s * (.75 + q * .3), s); dm.rotation.set(0, q * 37, 0); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix);
      col.setHSL(.2 + q * .07, .3 + q * .14, .06 + q * .06); im.setColorAt(i, col); });
    im.castShadow = true; im.receiveShadow = true; scene.add(im); return im;
  })();
  // the town round the temple: low flat-roofed houses, lodges and choultries, cream, white and pastel
  const TOWN = (() => {
    const pts = [], r = lcg(91);
    // a street grid (cells of 15 m), the blocks filled where the ground is gentle, thinning out towards 480 m
    for (let gx = -560; gx <= 560; gx += 15) for (let gz = -480; gz <= 480; gz += 15) {
      const x = gx + (r() - .5) * 2, z = gz + (r() - .5) * 2, d = Math.hypot(x / 1.15, z);
      if (Math.abs(x) < 108 && Math.abs(z) < 94) continue;
      if (gx % 75 === 0 || gz % 60 === 0) continue;                  // the streets
      if (Math.abs(z) < 9 && x > 90) continue;                       // the street to the east gate
      if ((Math.abs(x) < 45 && Math.abs(z) < 170) || (Math.abs(z) < 45 && Math.abs(x) < 190)) continue;   // the squares before the gates
      if (d > 260 + kFbm(x / 200, z / 200, 2) * 260 || r() < .25 + d / 700) continue;
      const y = srH(x, z); if (y < SR_WY + 20) continue;
      const sl = Math.abs(srH(x + 8, z) - srH(x - 8, z)) + Math.abs(srH(x, z + 8) - srH(x, z - 8)); if (sl > 6) continue;
      pts.push([x, y, z, 10 + r() * 4, 3.2 + Math.floor(r() * r() * 4) * 3, 10 + r() * 4, r()]);
    }
    const m = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: .9 }), im = new THREE.InstancedMesh(KV_GEO.box, m, pts.length), dm = new THREE.Object3D(), col = new THREE.Color();
    const PAL = ['#9A9284', '#A49C8C', '#8C7E66', '#9C8066', '#808A84', '#94765E', '#8A8A90', '#766A56'];
    pts.forEach(([x, y, z, w, h, d, q], i) => { const yaw = (q - .5) * .06; dm.position.set(x, y - 1, z); dm.scale.set(w, h + 1, d); dm.rotation.set(0, yaw, 0); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); im.setColorAt(i, col.set(PAL[Math.floor(q * PAL.length)])); });
    im.castShadow = true; im.receiveShadow = true; scene.add(im); return { im, pts };
  })();
  // the night: windows and street lamps in the town (points), lamps on the temple's walls
  const lightPts = TOWN.pts.filter((p, i) => i % 2 === 0).map(([x, y, z, w, h], i) => [x + (i % 3 - 1) * 2, y + h * .6, z, 1.6, ['#FFB060', '#FFC890', '#F4E8D0', '#FFD8A0'][i % 4], 1.3]);
  const TL3 = srLights3(scene, lightPts);
  const temple = srTemple3(scene);
  // the light of the legend: three lights (Kartikeya, Shiva, Parvati) and the pillar of fire that becomes the linga
  const pillar = pillar3(scene, [-10, 0, 0], { h: 2600, r: 7, col: '#FFD27A' }); pillar.set(0, 0);
  const orbs = ['#7FF0E0', '#E8F2FF', '#FFB0C0'].map(c => { const g = glow3(scene, [0, 0, 0], 40, c, 0); const core = glow3(g, [0, 0, 0], .35, '#FFFFFF', 1); g.core = core; return g; });
  const SUNS = { dawn: hdriSunDir3('dawn'), evening: V3(.7685, .1619, .619).normalize() };
  // mood(name, o): sky, sun, fog, water; returns the exposure. o.rot turns the sky (and its sun) round y.
  const mood = (name, o = {}) => {
    const t = o.t ?? 0; tm.userData.U.uTime.value = t; nrm.offset.set(t * .002, t * .0013);
    let sd;
    if (name === 'night') {
      env3(scene, 'night2', { bg: true, k: o.envK ?? .3, rot: o.rot ?? 0, bgK: o.bgK ?? .55 });
      sun.color.set('#9AB0E0'); sun.intensity = o.sun ?? .45; hemi.intensity = o.hemi ?? .1; hemi.color.set('#40507A'); hemi.groundColor.set('#140C08');
      scene.fog.color.set('#0E1222'); scene.fog.density = o.fog ?? .00012; sd = V3(-.3, .62, .5).normalize();
    } else {
      const hd = name === 'dawn' ? 'dawn' : 'evening', rot = o.rot ?? (name === 'dawn' ? 0 : 0);
      env3(scene, hd, { bg: true, k: o.envK ?? (name === 'blue' ? .45 : .85), rot, bgK: o.bgK ?? (name === 'blue' ? .5 : 1) });
      sun.color.set(name === 'blue' ? '#FFA070' : name === 'dawn' ? '#FFD2A0' : '#FFC080'); sun.intensity = o.sun ?? (name === 'blue' ? 1.1 : 3.1);
      hemi.intensity = o.hemi ?? .32; hemi.color.set('#B8C8E8'); hemi.groundColor.set('#5A4636');
      scene.fog.color.set(o.fogCol || (name === 'blue' ? '#4A4A66' : name === 'dawn' ? '#B8BCC8' : '#B4A8A8')); scene.fog.density = o.fog ?? .00007;
      sd = SUNS[hd].clone().applyAxisAngle(V3(0, 1, 0), rot); if (sd.y < .12) { sd.y = .12; sd.normalize(); }
    }
    const c = o.center || [0, 0, 0], R0 = 400;
    sun.position.set(c[0] + sd.x * R0, c[1] + sd.y * R0, c[2] + sd.z * R0); sun.target.position.set(...c);
    const sc = o.shadow ?? 140; Object.assign(sun.shadow.camera, { left: -sc, right: sc, top: sc, bottom: -sc }); sun.shadow.camera.updateProjectionMatrix();
    TL3.set(t, o.lights ?? (name === 'night' ? 1 : name === 'blue' ? .7 : 0)); temple.set(t, { lamps: o.lamps ?? (name === 'night' ? 1 : name === 'blue' ? .8 : 0) });
    return o.exposure ?? (name === 'night' ? 1.05 : name === 'blue' ? 1 : 1);
  };
  return { scene, sun, hemi, water, trees: TR, town: TOWN, temple, pillar, orbs, mood, h: srH, SUNS };
}

// town lights (points that keep a few pixels at any distance; additive)
function srLights3(scene, pts) {
  const n = pts.length, P = new Float32Array(n * 3), S = new Float32Array(n), C = new Float32Array(n * 3);
  pts.forEach((p, i) => { P.set([p[0], p[1], p[2]], i * 3); S[i] = p[3]; const c = new THREE.Color(p[4]); C.set([c.r * p[5], c.g * p[5], c.b * p[5]], i * 3); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aSize', new THREE.BufferAttribute(S, 1)); g.setAttribute('aCol', new THREE.BufferAttribute(C, 3));
  const U = { uScale: { value: 1000 }, uK: { value: 1 } };
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
    vertexShader: 'attribute float aSize; attribute vec3 aCol; uniform float uScale; varying vec3 vC; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; float px = min(aSize * uScale / -mv.z, 18.); vA = clamp(px / 1.5, 0., 1.); gl_PointSize = max(px, 1.5); vC = aCol; }',
    fragmentShader: 'uniform float uK; varying vec3 vC; varying float vA; void main(){ float r = length(gl_PointCoord - .5); float a = smoothstep(.5, 0., r); gl_FragColor = vec4(vC * a * a * (.4 + .6 * vA) * uK, 1.); }' });
  const pt = new THREE.Points(g, m); pt.frustumCulled = false; scene.add(pt);
  pt.set = (t, k) => { pt.visible = k > .01; U.uK.value = k; U.uScale.value = H / 2 / Math.tan(CAM3.fov / 2 * Math.PI / 180); };
  return pt;
}

// ---------- the temple ----------
function srTemple3(scene) {
  const T = new THREE.Group(); scene.add(T);
  const X0 = -91.5, X1 = 91.5, Z0 = -76, Z1 = 76;
  const paving = pbr3('paving', { rep: [40, 34], tint: '#D8CDB8', env: .4 });
  mesh3(T, new THREE.BoxGeometry(X1 - X0 + 30, .4, Z1 - Z0 + 30), paving, [0, -.18, 0], { cast: false });
  // the gopurams in the middle of each side (the gates' widths are the walls' gaps)
  const GOP = {
    east: kvGopuram(T, { w: 26, d: 16, h: 46, tiers: 7, pos: [X1, 0, 0], rot: 0, seed: 1 }),
    north: kvGopuram(T, { w: 22, d: 15, h: 38, tiers: 6, pos: [0, 0, Z0], rot: Math.PI / 2, seed: 2 }),       // the Shivaji Gopuram
    south: kvGopuram(T, { w: 22, d: 15, h: 36, tiers: 6, pos: [0, 0, Z1], rot: -Math.PI / 2, seed: 3 }),
    west: kvGopuram(T, { w: 21, d: 14, h: 34, tiers: 6, pos: [X0, 0, 0], rot: Math.PI, seed: 4 }),
  };
  kvWall(T, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: 8.5, th: 2.4, tile: 5.2, gaps: [[0, 0, 26.5], [3, 0, 22.5], [1, 0, 22.5], [2, 0, 21.5]] });
  // the inner court: a cloister round it, the sanctum's gilded vimana, the mukha mandapa, the Nandi mandapa, the flagstaff
  kvCloister(T, { x0: -44, x1: 44, z0: -36, z1: 36, depth: 5, h: 4.4, skip: (x, z) => Math.abs(z) < 5 && x > 30 });
  const GILD = kvGildMat();
  const VIM = kvVimana(T, { s: 9, h: 21, tiers: 3, pos: [-10, 0, 0], gold: true, goldMat: GILD });
  block3(T, 5, 6, 6, VIM.children[0].material, [-3.8, 0, 0]);                       // the antarala
  const MM = kvMandapa(T, { w: 14, d: 12, h: 5.6, pos: [7.5, 0, 0], cols: 5, rows: 4, walls: .4 });
  const NM = kvMandapa(T, { w: 6, d: 6, h: 4.6, pos: [24, 0, 0], cols: 3, rows: 3, hara: false });
  const nandi = new THREE.Group(); T.add(nandi); nandi.position.set(24, 1.3, 0);
  { const nm = new THREE.MeshStandardMaterial({ color: '#2A2622', roughness: .5 }); mesh3(nandi, new THREE.SphereGeometry(1, 16, 12), nm, [0, .7, 0], { scale: [1.3, .7, .7] }); mesh3(nandi, new THREE.SphereGeometry(.45, 12, 10), nm, [-1.2, 1.2, 0]); }
  mesh3(T, new THREE.CylinderGeometry(.22, .32, 15, 12), KV_MAT.gold, [33, 7.5, 0]);
  mesh3(T, new THREE.BoxGeometry(1.6, 1.2, 1.6), KV_MAT.stone, [33, .6, 0]);
  // Bhramaramba's shrine, raised at the west, with its mandapa and steps
  const BH = new THREE.Group(); T.add(BH); BH.position.set(-64, 0, 0);
  block3(BH, 30, 3, 26, KV_MAT.stone, [0, 0, 0]);
  for (let i = 0; i < 6; i++) block3(BH, 1, (i + 1) * .5, 8, KV_MAT.stone, [15.5 + (5 - i) * .9 - 4.5, 0, 0]);
  const BV = kvVimana(BH, { s: 7, h: 15, tiers: 2, pos: [-4, 3, 0] });
  kvMandapa(BH, { w: 9, d: 8, h: 4.6, pos: [6.5, 3, 0], cols: 4, rows: 3 });
  // small shrines round the courts
  const R = lcg(19), SM = [];
  for (const [x, z] of [[-30, -24], [-30, 24], [-22, -26], [-22, 26], [38, -26], [38, 26], [55, -52], [55, 52], [70, -40], [70, 40], [-40, -58], [-40, 58], [-78, -55], [-78, 55], [20, -56], [20, 56]]) SM.push(kvVimana(T, { s: 3 + R() * 1.4, h: 5 + R() * 2.5, tiers: 1, pos: [x, 0, z], rot: Math.atan2(-z, -x) }));
  // a few halls in the outer court (the rows of mandapas)
  for (const [x, z, w, d, ry] of [[62, -58, 24, 9, 0], [62, 58, 24, 9, 0], [-12, -60, 30, 8, 0], [-12, 60, 30, 8, 0], [-82, -30, 8, 24, 0], [-82, 30, 8, 24, 0]]) kvMandapa(T, { w, d, h: 4.4, pos: [x, 0, z], rot: ry, cols: Math.max(3, Math.round(w / 3)), rows: Math.max(2, Math.round(d / 3)), hara: false });
  // lamps on the walls' coping and the gopurams' cornices (blue hour and night)
  const lamps = []; for (let x = X0; x <= X1; x += 6) for (const z of [Z0, Z1]) lamps.push([x, 9.2, z]); for (let z = Z0; z <= Z1; z += 6) for (const x of [X0, X1]) lamps.push([x, 9.2, z]);
  const lampPts = srLights3(scene, lamps.map(([x, y, z]) => [x, y, z, 1.2, '#FFC070', 1.6]));
  const sanct = new THREE.PointLight('#FFB060', 0, 40, 1.6); sanct.position.set(-10, 4, 0); T.add(sanct);
  T.set = (t, o = {}) => { lampPts.set(t, o.lamps ?? 0); sanct.intensity = (o.lamps ?? 0) * 600; };
  T.gild = (y) => { GILD.userData.U.uGild.value = y; };
  T.gop = GOP; T.vim = VIM; T.bh = BH; T.bv = BV; T.mm = MM; T.at = { vim: [-10, VIM.top, 0], bh: [-68, 3 + BV.top, 0], north: [0, GOP.north.top, Z0], east: [X1, GOP.east.top, 0], X0, X1, Z0, Z1 };
  return T;
}

// ---------- the hall before the goddess ----------
// a stone hall lit by one brass lamp: the back wall (x = 0 plane, facing +x) carved, the sanctum door in it with gold
// light inside; the shadow is a canvas (SHADOW_CV) drawn by the scene each frame and multiplied onto the wall.
const SHADOW_CV = document.createElement('canvas'); SHADOW_CV.width = 1024; SHADOW_CV.height = 1024;
function hall3() {
  const scene = new THREE.Scene();
  env3(scene, 'lamplit', { k: .12 });
  const hemi = new THREE.HemisphereLight('#6A5040', '#140C08', .25); scene.add(hemi);
  const gran = (rep) => { const m = kvTriMat('stone', rep, { col: '#9A8E80' }); m.roughness = .78; return m; };
  const wallM = kvTriMat('stone', [3.6, 3.4], { col: '#8E857A', oy: .2 }); wallM.roughness = .85;
  const frieze = kvTriMat('wall', [5.4, 2.2], { col: '#8E857A', oy: 4.65 }); frieze.roughness = .85;
  const floorM = pbr3('paving', { rep: [6, 6], tint: '#6A6258', env: .5 }); floorM.roughness = .55;
  mesh3(scene, new THREE.PlaneGeometry(40, 40), floorM, [8, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  // the back wall, with the door to the sanctum at z -3.2
  const P = kvBatch();
  P.put(wallM, KV_GEO.box, -.5, 0, 4.2, 1, 7, 12.4); P.put(wallM, KV_GEO.box, -.5, 0, -7.6, 1, 7, 6.8);
  P.put(wallM, KV_GEO.box, -.5, 4.6, -3.2, 1, 2.4, 2.4); P.put(frieze, KV_GEO.box, -.45, 4.7, 1, 1.1, 2.3, 26);
  P.put(gran([2, 2]), KV_GEO.box, -.5, 7, 0, 2, .7, 24);   // the beam
  P.put(gran([2, 2]), KV_GEO.box, 8, 7.6, 0, 20, .5, 24);   // the roof slabs
  // the door's frame (brass), its steps, the sanctum's glow behind
  P.put(KV_MAT.gold, KV_GEO.box, -.3, 0, -4.5, .5, 4.7, .3); P.put(KV_MAT.gold, KV_GEO.box, -.3, 0, -1.9, .5, 4.7, .3); P.put(KV_MAT.gold, KV_GEO.box, -.3, 4.4, -3.2, .5, .35, 2.9);
  P.put(gran([1, 1]), KV_GEO.box, .4, 0, -3.2, .8, .25, 3.2);
  // two rows of pillars down the hall
  const pm = kvTriMat('pillar', [1.1, 6.4], { col: '#A09484' }); pm.roughness = .75;
  for (let i = 0; i < 4; i++) for (const z of [-6.8, 6.8]) { const x = 3.5 + i * 4.2; P.put(gran([1, 1]), KV_GEO.box, x, 0, z, 1.2, .5, 1.2); P.put(pm, KV_GEO.box, x, .5, z, .85, 6.3, .85); P.put(gran([1, 1]), KV_GEO.box, x, 6.8, z, 1.5, .4, 1.5); }
  P.build(scene);
  const innerTex = tex3('hall_inner', 128, 256, (g, w, h) => { const gr = g.createRadialGradient(64, 150, 6, 64, 150, 150); gr.addColorStop(0, '#FFD08A'); gr.addColorStop(.25, '#E88A30'); gr.addColorStop(.7, '#5A2408'); gr.addColorStop(1, '#1A0804'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const inner = mesh3(scene, new THREE.PlaneGeometry(2.3, 4.3), new THREE.MeshBasicMaterial({ map: innerTex, toneMapped: true }), [-.9, 2.15, -3.2], { rot: [0, Math.PI / 2, 0], cast: false });
  const innerGlow = glow3(scene, [-.2, 2.2, -3.2], 4, '#FFA040', .5);
  const doorL = new THREE.PointLight('#FFA040', 30, 14, 1.8); doorL.position.set(.8, 2.4, -3.2); scene.add(doorL);
  // the shadow: a plane on the wall, the canvas multiplied over the stone
  const stex = new THREE.CanvasTexture(SHADOW_CV); stex.colorSpace = THREE.SRGBColorSpace;
  const smat = new THREE.MeshBasicMaterial({ map: stex, transparent: true, blending: THREE.MultiplyBlending, premultipliedAlpha: true, depthWrite: false, toneMapped: false });
  const splane = mesh3(scene, new THREE.PlaneGeometry(9, 9), smat, [.02, 3.4, 3.3], { rot: [0, Math.PI / 2, 0], cast: false, receive: false });
  // the brass lamp (a tall samai with five wicks) on the floor in front of the wall, and its flames
  const brass = new THREE.MeshStandardMaterial({ color: '#B8863A', metalness: .6, roughness: .38, envMapIntensity: .8 });
  const LP = [7.6, 0, 5.4], lamp = new THREE.Group(); lamp.position.set(...LP); scene.add(lamp);
  mesh3(lamp, lathe3([[0, 0], [.42, 0], [.4, .06], [.18, .14], [.08, .3], [.06, 1.1], [.1, 1.16], [.05, 1.22], [.05, 1.4], [.36, 1.44], [.42, 1.5], [.3, 1.53], [0, 1.53]], 32), brass, [0, 0, 0]);
  const flames = [0, 1, 2, 3, 4].map(i => { const a = i / 5 * TAU; return flame3(lamp, [Math.cos(a) * .34, 1.56, Math.sin(a) * .34], 1.6, { power: i ? 0 : 1, light: i === 0, range: 20, col: '#FFA040', seed: i * 3.3 }); });
  const lampL = new THREE.PointLight('#FFB070', 60, 0, 2); lampL.position.set(LP[0], 1.75, LP[2]); lampL.castShadow = true; lampL.shadow.mapSize.set(1024, 1024); lampL.shadow.bias = -.002; lampL.shadow.radius = 6; scene.add(lampL);
  // a soft fill on the wall where the shadow falls (the lamp's bounce)
  const wallFill = new THREE.SpotLight('#FFB070', 0, 30, .55, .9, 1.6); wallFill.position.set(8, 1.4, 3.6); wallFill.target.position.set(0, 3.2, 2.6); scene.add(wallFill, wallFill.target);
  // the sword: a straight firangi blade, a basket hilt with a knuckle guard and a spike on the pommel
  const steel = new THREE.MeshStandardMaterial({ color: '#E4E8EC', metalness: .9, roughness: .22, envMapIntensity: 1.6 });
  const hiltM = new THREE.MeshStandardMaterial({ color: '#B08840', metalness: .65, roughness: .4, envMapIntensity: .8 });
  const sword = new THREE.Group(); scene.add(sword);
  { const bs = new THREE.Shape(); bs.moveTo(0, -.018); bs.lineTo(1.02, -.012); bs.lineTo(1.1, 0); bs.lineTo(1.02, .012); bs.lineTo(0, .018); bs.closePath();
    const blade = new THREE.ExtrudeGeometry(bs, { depth: .004, bevelEnabled: true, bevelThickness: .003, bevelSize: .004, bevelSegments: 1 }); blade.translate(0, 0, -.002);
    mesh3(sword, blade, steel, [0, 0, 0], { rot: [Math.PI / 2, 0, 0] });
    mesh3(sword, new THREE.BoxGeometry(.016, .012, .12), hiltM, [0, 0, 0]);                                      // the quillons
    const cup = new THREE.SphereGeometry(.062, 24, 12, 0, TAU, 0, Math.PI * .55); cup.rotateZ(Math.PI / 2);
    mesh3(sword, cup, new THREE.MeshStandardMaterial({ color: '#A07830', metalness: .65, roughness: .4, side: THREE.DoubleSide }), [.012, 0, 0]);   // the basket, open towards the blade
    mesh3(sword, new THREE.CylinderGeometry(.015, .018, .11, 10), hiltM, [-.06, 0, 0], { rot: [0, 0, Math.PI / 2] });   // the grip
    mesh3(sword, new THREE.SphereGeometry(.024, 12, 8), hiltM, [-.12, 0, 0]);                                    // the pommel
    mesh3(sword, new THREE.ConeGeometry(.009, .1, 8), hiltM, [-.18, 0, 0], { rot: [0, 0, Math.PI / 2] });        // the spike
    mesh3(sword, new THREE.TorusGeometry(.065, .006, 6, 20, Math.PI), hiltM, [-.06, 0, .0], { rot: [Math.PI / 2, 0, 0], scale: [1, 1.05, 1] });   // the knuckle bow
    sword.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); }
  sword.visible = false;
  // dust in the lamp's light
  const motes = motes3(scene, { n: 260, box: [1, .2, -5, 9, 6, 6], size: .012, col: '#FFD8A0', drift: [.03, .05, .01] });
  const set = (t, o = {}) => {
    flames.forEach(f => f.set(t, o.lamp ?? 1));
    const fl = 1 + .1 * vnoise(t * 8, 3) + .05 * Math.sin(t * 21);
    lampL.intensity = 95 * (o.lamp ?? 1) * fl; wallFill.intensity = (o.fill ?? 1) * 75 * fl; doorL.intensity = 16 * (o.door ?? 1) * (1 + .05 * Math.sin(t * 13));
    innerGlow.material.opacity = .3 * (o.door ?? 1); inner.material.color.setScalar(.9 * (o.door ?? 1));
    stex.needsUpdate = true; splane.visible = o.shadow !== false;
    if (motes.set) motes.set(t, o.motes ?? 1);
    return fl;
  };
  return { scene, set, sword, lamp, LP, lampL, splane, flames };
}
