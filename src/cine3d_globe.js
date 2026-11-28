// cine3d_globe.js: the Earth as a matte 3D globe for the 3D style (load after cine3d.js and src/data/world_land.js).
// The land is Natural Earth's 1:50m (tools/world_land.mjs), painted on an equirectangular canvas: sand-stone land, ice
// south of 60° S, lighter shelves along the coasts, a faint graticule; a thin atmosphere rim; stars. First used by ad 121
// (the Baan Stambh's line due south from Somnath).
// Units: the globe's radius R = 100; y = north; lon 0 on +x, east towards -z.
//
//   const G = globe3();   G.scene, G.R, G.ll(lon, lat, h) → [x, y, z] (h above the surface), G.north(lon, lat) → the
//   local north [x, y, z], G.cam(lon, lat, alt, o) → cam3 options looking down at (lon, lat) from alt (o.tilt: degrees
//   the camera sits south of the target, looking north-ish over it (o.south: north of it, looking south, south up); o.fov; o.aim [dLon, dLat] shifts the target),
//   G.mood(o) → exposure (the sun follows the camera: o.sunK, o.side), G.visible(p) (true when a surface point faces
//   the camera), G.path(c, pts, o) (a 2D line through surface points [[lon, lat], ...], hidden behind the limb; o.k
//   0..1 draws it on, o.col, o.w, o.glow).
function globe3(o = {}) {
  const R = 100, scene = new THREE.Scene(), D2R = Math.PI / 180;
  const ll = (lon, lat, h = 0) => { const r = R + h, a = lon * D2R, b = lat * D2R; return [r * Math.cos(b) * Math.cos(a), r * Math.sin(b), -r * Math.cos(b) * Math.sin(a)]; };
  const north = (lon, lat) => { const a = lon * D2R, b = lat * D2R; return [-Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]; };
  // the map: ocean, shelves, land, ice, graticule
  const TW = o.tw ?? 8192, TH = TW / 2;
  const map = tex3('globe_map' + TW, TW, TH, (g, w, h) => {
    const X = lon => (lon + 180) / 360 * w, Y = lat => (90 - lat) / 180 * h;
    const og = g.createLinearGradient(0, 0, 0, h); og.addColorStop(0, '#14405A'); og.addColorStop(.5, '#124868'); og.addColorStop(1, '#143A54');
    g.fillStyle = og; g.fillRect(0, 0, w, h);
    const path = new Path2D(); WORLD.land.forEach(r => { path.moveTo(X(r[0] / 20), Y(r[1] / 20)); for (let i = 2; i < r.length; i += 2) path.lineTo(X(r[i] / 20), Y(r[i + 1] / 20)); path.closePath(); });
    // shelves: the coasts' shallow water, soft and lighter
    g.save(); g.strokeStyle = 'rgba(70,150,170,.16)'; g.lineJoin = 'round'; [36, 20, 10].forEach(lw => { g.lineWidth = lw * w / 8192; g.stroke(path); }); g.restore();
    // land: warm stone, darker to the tropics' green-brown, ice in the far south
    const lg = g.createLinearGradient(0, 0, 0, h);
    lg.addColorStop(0, '#E6ECEE'); lg.addColorStop(.12, '#B9AE96'); lg.addColorStop(.3, '#B49C74'); lg.addColorStop(.42, '#A08A5E'); lg.addColorStop(.5, '#8C8A5A');
    lg.addColorStop(.6, '#A48C62'); lg.addColorStop(.7, '#B6A07A'); lg.addColorStop(.8, '#C4C2BA'); lg.addColorStop(.84, '#E8EEF2'); lg.addColorStop(1, '#F2F6F8');
    g.fillStyle = lg; g.fill(path, 'evenodd');
    g.save(); g.clip(path, 'evenodd'); const rn = lcg(7); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${rn() < .5 ? '255,240,210' : '60,40,20'},${.03 + rn() * .05})`; g.beginPath(); g.arc(rn() * w, rn() * h, (4 + rn() * 30) * w / 8192, 0, TAU); g.fill(); } g.restore();
    g.strokeStyle = 'rgba(255,236,200,.35)'; g.lineWidth = 1.6 * w / 8192; g.stroke(path);
    // graticule every 10°
    g.strokeStyle = 'rgba(200,225,255,.07)'; g.lineWidth = 2 * w / 8192;
    for (let lon = -180; lon <= 180; lon += 10) { g.beginPath(); g.moveTo(X(lon), 0); g.lineTo(X(lon), h); g.stroke(); }
    for (let lat = -80; lat <= 80; lat += 10) { g.beginPath(); g.moveTo(0, Y(lat)); g.lineTo(w, Y(lat)); g.stroke(); }
    g.strokeStyle = 'rgba(200,225,255,.14)'; g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(w, Y(0)); g.stroke();
  });
  map.wrapS = THREE.RepeatWrapping; map.wrapT = THREE.ClampToEdgeWrapping;
  const mat = new THREE.MeshStandardMaterial({ map, roughness: .92, metalness: 0 });
  const earth = mesh3(scene, new THREE.SphereGeometry(R, 384, 192), mat, [0, 0, 0], { cast: false, receive: false });
  // the atmosphere: a back-faced rim, brighter at the limb
  const atm = new THREE.Mesh(new THREE.SphereGeometry(R * 1.025, 128, 64), new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { col: { value: new THREE.Color('#6FA8FF') }, k: { value: .9 } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 col; uniform float k; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(clamp(1. - abs(dot(vN, vV)), 0., 1.), 3.); gl_FragColor = vec4(col * f * k, f * k); }',
  })); scene.add(atm);
  // stars
  const sg = new THREE.BufferGeometry(), sp = [], rs = lcg(21); for (let i = 0; i < 4000; i++) { const u = rs() * 2 - 1, a = rs() * TAU, s = Math.sqrt(1 - u * u); sp.push(s * Math.cos(a) * 3000, u * 3000, s * Math.sin(a) * 3000); }
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#FFFFFF', size: 1.8, sizeAttenuation: false, transparent: true, opacity: .8, fog: false, depthWrite: false })); scene.add(stars);
  const hemi = new THREE.HemisphereLight('#9AB8E8', '#1A1410', .5); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#FFF0DC', 2.6); scene.add(sun, sun.target);
  scene.background = new THREE.Color('#010207');
  const mood = (m = {}) => {
    // the sun sits behind and to the side of the camera, so the side we look at is lit and the limb falls off
    const p = CAM3.position, s = m.side ?? .6, up = CAM3.up;
    const right = V3().crossVectors(V3().subVectors(V3(0, 0, 0), p).normalize(), up).normalize();
    sun.position.copy(p).add(right.multiplyScalar(p.length() * s)).add(up.clone().multiplyScalar(p.length() * .4)); sun.target.position.set(0, 0, 0);
    sun.intensity = m.sunK ?? 2.6; hemi.intensity = m.hemi ?? .45; atm.material.uniforms.k.value = m.atm ?? .9; stars.material.opacity = m.stars ?? .8;
    return m.exposure ?? 1;
  };
  const cam = (lon, lat, alt, c = {}) => {
    const [dl, db] = c.aim || [0, 0], tl = lon + dl, tb = lat + db, tilt = c.tilt ?? 0;
    const at = ll(tl, tb, 0), S = c.south ? -1 : 1, pos = ll(tl, tb - S * tilt, alt), up = north(tl, tb).map(v => v * S);
    CAM3.near = Math.max(.05, alt * .02); CAM3.far = 8000;
    return cam3({ pos, at, up, fov: c.fov ?? 40 });
  };
  const visible = (p) => { const n = V3(...p).normalize(), v = V3().subVectors(CAM3.position, V3(...p)); return n.dot(v) > 0; };
  const path = (c, pts, m = {}) => {
    const k = m.k ?? 1, n = pts.length, last = (n - 1) * clamp(k); if (last <= 0) return;
    const P = []; for (let i = 0; i <= Math.floor(last); i++) P.push(pts[i]);
    if (last % 1) { const a = pts[Math.floor(last)], b = pts[Math.ceil(last)], f = last % 1; P.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f)]); }
    c.save(); c.lineCap = c.lineJoin = 'round';
    const draw = (lw, col, blur) => { c.strokeStyle = col; c.lineWidth = lw; c.shadowColor = col; c.shadowBlur = blur; c.beginPath(); let on = false;
      for (const q of P) { const w = ll(q[0], q[1], .05); if (!visible(w)) { on = false; continue; } const [x, y, z] = toScreen3(w); if (z > 1) { on = false; continue; } on ? c.lineTo(x, y) : c.moveTo(x, y); on = true; } c.stroke(); };
    if (m.glow !== 0) draw((m.w ?? 6) * 3, rgba(m.col || '#FFC65A', .25), 30);
    draw(m.w ?? 6, m.col || '#FFD27A', 12);
    // the head: a bright dot where the line is being drawn
    if (k < 1 && m.head !== 0) { const q = P[P.length - 1], w = ll(q[0], q[1], .05); if (visible(w)) { const [x, y] = toScreen3(w); c.shadowBlur = 30; c.fillStyle = '#FFF4D0'; c.beginPath(); c.arc(x, y, (m.w ?? 6) * 1.6, 0, TAU); c.fill(); } }
    c.restore();
  };
  return { scene, R, ll, north, cam, mood, visible, path, earth, atm, stars, sun, hemi };
}
