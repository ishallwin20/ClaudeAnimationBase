// dvi_murti.js: Dvimukha Ganapati, the two-faced Ganesha (the 27th of the 32 forms; Sritattvanidhi, from the Mudgala
// Purana): a seated stone murti carved in the round, one face to the front (+z) and one to the back (-z), built at load
// from a signed distance field (smooth-blended ellipsoids and capsules, like a carving) and meshed with block-sparse
// surface nets (ad 92's hand). Four arms hold what his verse names: his own tusk (lower right), a noose (upper left),
// a goad (upper right) and a pot of gems (lower left):
//   svadanta-pāśāṅkuśa-ratnapātraṃ karair dadhāno harinīlagātraḥ | ratnāṃśuko ratnakirīṭamālī …
// Two looks on one mesh: black temple stone (oiled basalt, silver eyes, a sindoor tilak) and the verse's colours
// (blue-green skin, a red robe, a gold crown with gems). DVI.paint(k, sweep) wipes the colours on from the feet up, with
// a thin gold line at the edge.
// Local units: metres, the seat at y 0, about 1.2 m to the crown's tip; the front face looks +z. His right is -x.
//   const M = DVI.build(parent, { pos, rot, scale, h, faces: 2 })  → { group, paint(k, sweep, edge), eyes, at: {...} }
const DVI = (() => {
  const { sqrt, min, max, abs, cos, sin, PI } = Math;
  const cl = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
  const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; };
  const len3 = (x, y, z) => sqrt(x * x + y * y + z * z);
  function cap(px, py, pz, a, b, r1, r2) {
    const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], qx = px - a[0], qy = py - a[1], qz = pz - a[2];
    const h = cl((qx * bx + qy * by + qz * bz) / (bx * bx + by * by + bz * bz));
    return len3(qx - bx * h, qy - by * h, qz - bz * h) - (r1 + (r2 - r1) * h);
  }
  function ell(x, y, z, c, r) {
    const X = x - c[0], Y = y - c[1], Z = z - c[2];
    const k0 = len3(X / r[0], Y / r[1], Z / r[2]), k1 = len3(X / (r[0] * r[0]), Y / (r[1] * r[1]), Z / (r[2] * r[2]));
    return k1 < 1e-9 ? -min(r[0], r[1], r[2]) : k0 * (k0 - 1) / k1;
  }
  // a polyline tube with radii going r0 → r1 along it (smooth-joined)
  function tube(x, y, z, P, r0, r1, k = .01) {
    let d = 1e9; const n = P.length - 1;
    for (let i = 0; i < n; i++) d = smin(d, cap(x, y, z, P[i], P[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n), k);
    return d;
  }

  // ---------------- the skeleton ----------------
  // trunk paths, one per face (s = +1 front, -1 back). The front trunk curls to his left (+x) toward the pot of gems;
  // the back one lies down his back and curls to that face's left (-x).
  const TRUNK = {
    1: [[0, .705, .195], [0, .64, .262], [0, .56, .3], [.004, .49, .322], [.022, .43, .333], [.06, .39, .336], [.105, .388, .322], [.13, .412, .302], [.128, .44, .292]],
    '-1': [[0, .705, -.19], [0, .64, -.245], [0, .56, -.262], [-.004, .49, -.262], [-.02, .43, -.258], [-.055, .395, -.252], [-.095, .4, -.24], [-.112, .428, -.228]],
  };
  // arms (his right = -x): shoulder, elbow, wrist; the hand's centre and its size
  const ARMS = [
    { id: 'goad', S: [-.19, .6, -.05], E: [-.37, .6, -.09], Wr: [-.4, .78, -.08], H: [-.405, .83, -.075] },   // upper right
    { id: 'noose', S: [.19, .6, -.05], E: [.37, .6, -.09], Wr: [.4, .78, -.08], H: [.405, .83, -.075] },      // upper left
    { id: 'tusk', S: [-.2, .55, .02], E: [-.33, .37, .06], Wr: [-.25, .31, .22], H: [-.225, .31, .262] },      // lower right
    { id: 'pot', S: [.2, .55, .02], E: [.33, .37, .06], Wr: [.27, .3, .21], H: [.25, .29, .25] },              // lower left
  ];

  function makeSDF(faces) {
    const F = faces === 2 ? [1, -1] : [1];
    // bounds for skipping a group's parts when the point is far from it
    const headC = [0, .76, 0], headR = .42, armB = ARMS.map(a => { const c = [(a.S[0] + a.H[0]) / 2, (a.S[1] + a.H[1]) / 2, (a.S[2] + a.H[2]) / 2]; return { c, r: .26 }; });
    function sdf(x, y, z) {
      // the seat of the body: the crossed legs (sukhasana), the hips
      let d = ell(x, y, z, [0, .15, -.02], [.25, .13, .2]);
      for (const s of [-1, 1]) {
        d = smin(d, cap(x, y, z, [s * .12, .12, -.02], [s * .34, .085, .17], .105, .085), .05);              // thigh
        d = smin(d, cap(x, y, z, [s * .34, .075, .19], [-s * .07, .07, .27], .078, .058), .04);              // shin, crossing in front
        d = smin(d, ell(x, y, z, [-s * .12, .085, .255], [.085, .042, .05]), .03);                            // foot, sole up
      }
      // the belly, the chest, the back, the shoulders
      d = smin(d, ell(x, y, z, [0, .345, .07], [.255, .235, .225]), .06);
      d = smin(d, ell(x, y, z, [0, .53, -.015], [.215, .15, .155]), .07);
      d = smin(d, ell(x, y, z, [0, .43, -.065], [.215, .24, .145]), .06);
      for (const s of [-1, 1]) d = smin(d, ell(x, y, z, [s * .19, .575, -.02], [.1, .085, .09]), .05);
      // the arms
      for (let i = 0; i < 4; i++) {
        const A = ARMS[i], B = armB[i];
        if (len3(x - B.c[0], y - B.c[1], z - B.c[2]) - B.r > d + .05) continue;
        let a = cap(x, y, z, A.S, A.E, .062, .05);
        a = smin(a, cap(x, y, z, A.E, A.Wr, .05, .038), .02);
        a = smin(a, ell(x, y, z, A.H, [.045, .052, .042]), .02);
        d = smin(d, a, .035);
      }
      // the head: one skull, a face each way, the great ears shared
      if (len3(x - headC[0], y - headC[1], z - headC[2]) - headR < d + .05) {
        let h = ell(x, y, z, [0, .78, 0], [.16, .15, .16]);
        h = smin(h, ell(x, y, z, [0, .655, 0], [.12, .07, .12]), .05);   // the neck
        for (const s of F) {
          h = smin(h, ell(x, y, z, [0, .8, s * .07], [.15, .14, .12]), .04);                          // the brow
          for (const e of [-1, 1]) h = smin(h, ell(x, y, z, [e * .058, .845, s * .125], [.072, .07, .065]), .03);   // twin domes
          h = smin(h, ell(x, y, z, [0, .725, s * .148], [.105, .09, .075]), .04);                     // the cheeks, the trunk's root
          h = smin(h, tube(x, y, z, TRUNK[s], .05, .021, .012), .03);                                   // the trunk
          h = smin(h, ell(x, y, z, [0, .655, s * .165], [.04, .022, .03]), .015);                       // the lower lip
          // the eyes' sockets, pressed in
          for (const e of [-1, 1]) h = max(h, -ell(x, y, z, [e * .066, .768, s * .186], [.029, .017, .022]));
        }
        if (faces === 1) h = smin(h, ell(x, y, z, [0, .78, -.07], [.15, .14, .12]), .05);   // the back of the head
        // the ears: thick fans, a little forward of the middle so they frame the front face (and the back one too)
        for (const e of [-1, 1]) {
          const ex = x - e * .205, ey = y - .745, ez = z, c = cos(e * .25), sn = sin(e * .25);
          const rx = ex * c - ez * sn, rz = ex * sn + ez * c;
          let ear = ell(rx, ey, rz, [0, 0, 0], [.03, .165, .175]);
          ear = max(ear, -(ey + .14 - .1 * (rz * rz) / .02));   // a lobe cut at the bottom
          h = smin(h, ear, .03);
        }
        d = smin(d, h, .045);
      }
      return d;
    }
    return sdf;
  }

  // ---------------- block-sparse surface nets (from ad 92) ----------------
  function mesh(sdf, box, h) {
    const [X0, Y0, Z0, X1, Y1, Z1] = box;
    const nx = Math.ceil((X1 - X0) / h), ny = Math.ceil((Y1 - Y0) / h), nz = Math.ceil((Z1 - Z0) / h);
    const Nx = nx + 1, Ny = ny + 1, Nz = nz + 1, Fd = new Float32Array(Nx * Ny * Nz), B = 6, reach = B * h * .9 + .01;
    for (let bk = 0; bk < Nz; bk += B) for (let bj = 0; bj < Ny; bj += B) for (let bi = 0; bi < Nx; bi += B) {
      const ci = min(bi + B / 2, Nx - 1), cj = min(bj + B / 2, Ny - 1), ck = min(bk + B / 2, Nz - 1);
      const dc = sdf(X0 + ci * h, Y0 + cj * h, Z0 + ck * h);
      const ie = min(bi + B, Nx), je = min(bj + B, Ny), ke = min(bk + B, Nz);
      if (abs(dc) > reach) { const v = dc > 0 ? 1 : -1; for (let k = bk; k < ke; k++) for (let j = bj; j < je; j++) Fd.fill(v, bi + Nx * (j + Ny * k), ie + Nx * (j + Ny * k)); continue; }
      for (let k = bk; k < ke; k++) for (let j = bj; j < je; j++) for (let i = bi; i < ie; i++) Fd[i + Nx * (j + Ny * k)] = sdf(X0 + i * h, Y0 + j * h, Z0 + k * h);
    }
    const VI = new Int32Array(nx * ny * nz).fill(-1), pos = [];
    const C = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
    const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    const v = new Float32Array(8);
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      let m = 0;
      for (let c = 0; c < 8; c++) { v[c] = Fd[(i + C[c][0]) + Nx * ((j + C[c][1]) + Ny * (k + C[c][2]))]; if (v[c] < 0) m |= 1 << c; }
      if (m === 0 || m === 255) continue;
      let sx = 0, sy = 0, sz = 0, n = 0;
      for (const [a, b] of E) {
        if ((v[a] < 0) === (v[b] < 0)) continue;
        const s = v[a] / (v[a] - v[b]);
        sx += C[a][0] + (C[b][0] - C[a][0]) * s; sy += C[a][1] + (C[b][1] - C[a][1]) * s; sz += C[a][2] + (C[b][2] - C[a][2]) * s; n++;
      }
      VI[i + nx * (j + ny * k)] = pos.length / 3;
      pos.push(X0 + (i + sx / n) * h, Y0 + (j + sy / n) * h, Z0 + (k + sz / n) * h);
    }
    const idx = [], cell = (i, j, k) => VI[i + nx * (j + ny * k)];
    const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d); };
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const f0 = Fd[i + Nx * (j + Ny * k)] < 0;
      if (j > 0 && k > 0 && (Fd[(i + 1) + Nx * (j + Ny * k)] < 0) !== f0) quad(cell(i, j - 1, k - 1), cell(i, j, k - 1), cell(i, j, k), cell(i, j - 1, k), f0);
      if (i > 0 && k > 0 && (Fd[i + Nx * ((j + 1) + Ny * k)] < 0) !== f0) quad(cell(i - 1, j, k - 1), cell(i - 1, j, k), cell(i, j, k), cell(i, j, k - 1), f0);
      if (i > 0 && j > 0 && (Fd[i + Nx * (j + Ny * (k + 1))] < 0) !== f0) quad(cell(i - 1, j - 1, k), cell(i, j - 1, k), cell(i, j, k), cell(i - 1, j, k), f0);
    }
    const nv = pos.length / 3, nor = new Float32Array(nv * 3), e = h * .5;
    for (let q = 0; q < nv; q++) {
      const x = pos[q * 3], y = pos[q * 3 + 1], z = pos[q * 3 + 2];
      let gx = sdf(x + e, y, z) - sdf(x - e, y, z), gy = sdf(x, y + e, z) - sdf(x, y - e, z), gz = sdf(x, y, z + e) - sdf(x, y, z - e);
      const L = sqrt(gx * gx + gy * gy + gz * gz) || 1; nor[q * 3] = gx / L; nor[q * 3 + 1] = gy / L; nor[q * 3 + 2] = gz / L;
    }
    for (let t = 0; t < idx.length; t += 3) {
      const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
      const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], wx = pos[c] - pos[a], wy = pos[c + 1] - pos[a + 1], wz = pos[c + 2] - pos[a + 2];
      const fx = uy * wz - uz * wy, fy = uz * wx - ux * wz, fz = ux * wy - uy * wx;
      if (fx * (nor[a] + nor[b] + nor[c]) + fy * (nor[a + 1] + nor[b + 1] + nor[c + 1]) + fz * (nor[a + 2] + nor[b + 2] + nor[c + 2]) < 0) { const s = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = s; }
    }
    return { pos: new Float32Array(pos), nor, idx };
  }

  // ---------------- the two looks ----------------
  // one shared set of uniforms: every DVI material reads them, so one call repaints the whole murti
  const U = { uPaint: { value: 0 }, uSweep: { value: 2 }, uEdge: { value: 1 }, uEdgeCol: { value: new THREE.Color('#FFC860') } };
  // a material whose two looks come from per-vertex attributes (cStone, cPaint, mrP) or from fixed colours (o.stone,
  // o.paint, o.metal, o.rough); the stone look's own roughness/metal in o.sRough / o.sMetal
  function dmat(o = {}) {
    const m = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: o.sRough ?? .42, metalness: 0, envMapIntensity: o.env ?? .5 });
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U, { cS: { value: new THREE.Color(o.stone || '#1A1816') }, cP: { value: new THREE.Color(o.paint || '#888888') },
        mrS: { value: new THREE.Vector2(o.sMetal ?? 0, o.sRough ?? .42) }, mrPf: { value: new THREE.Vector2(o.metal ?? 0, o.rough ?? .5) } });
      const attr = !!o.attr;
      sh.vertexShader = (attr ? 'attribute vec3 cStone; attribute vec3 cPaint; attribute vec2 mrP;\n' : '') +
        'varying vec3 vSt; varying vec3 vPt; varying vec2 vMr; varying float vY; varying vec3 vLP;\nuniform vec3 cS; uniform vec3 cP; uniform vec2 mrPf;\n' +
        sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
          ${attr ? 'vSt = cStone; vPt = cPaint; vMr = mrP;' : 'vSt = cS; vPt = cP; vMr = mrPf;'}
          vY = (modelMatrix * vec4(position, 1.)).y; vLP = position;`);
      sh.fragmentShader = 'varying vec3 vSt; varying vec3 vPt; varying vec2 vMr; varying float vY; varying vec3 vLP;\nuniform float uPaint, uSweep, uEdge; uniform vec3 uEdgeCol; uniform vec2 mrS;\n' +
        'float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }\n' +
        'float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }\n' +
        sh.fragmentShader
          .replace('#include <color_fragment>', `#include <color_fragment>
            float pk = uPaint * smoothstep(vY - .012, vY + .012, uSweep);
            float nz = n3(vLP * 38.) * .6 + n3(vLP * 140.) * .4;
            diffuseColor.rgb = mix(vSt, vPt, pk) * (.86 + .26 * nz);`)
          .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(mix(mrS.y, vMr.y, pk) + .22 * (nz - .5), .05, 1.);')
          .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(mrS.x, vMr.x, pk);')
          .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
            float edge = uPaint * uEdge * (1. - smoothstep(0., .022, abs(vY - uSweep))) * step(uSweep, 1.6);
            totalEmissiveRadiance += uEdgeCol * edge * 2.2;`);
    };
    m.customProgramCacheKey = () => 'dvi' + (o.attr ? 'A' : 'U') + JSON.stringify([o.stone, o.paint, o.metal, o.rough, o.sMetal, o.sRough]);
    return m;
  }
  const COL = {
    stone: '#0D0C0B', stoneHi: '#1A1816', sindoor: '#9A2014',
    skin: '#2A7880', skinD: '#1D5A62', cloth: '#9C161A', clothB: '#D49A36', gold: '#D9A640', ivory: '#EFE6D2',
  };

  // per-vertex looks for the body: skin / robe (the lap and hips) / tilak
  function paintBody(geo, faces) {
    const P = geo.attributes.position.array, n = P.length / 3;
    const cs = new Float32Array(n * 3), cp = new Float32Array(n * 3), mr = new Float32Array(n * 2);
    const c = new THREE.Color(), cSt = new THREE.Color(COL.stone), cSh = new THREE.Color(COL.stoneHi), cSin = new THREE.Color(COL.sindoor);
    const cSk = new THREE.Color(COL.skin), cSkD = new THREE.Color(COL.skinD), cCl = new THREE.Color(COL.cloth), cClB = new THREE.Color(COL.clothB);
    const Fc = faces === 2 ? [1, -1] : [1];
    for (let q = 0; q < n; q++) {
      const x = P[q * 3], y = P[q * 3 + 1], z = P[q * 3 + 2];
      // the robe: the lap, the hips, up to a waistband under the belly (the feet stay skin)
      const feet = Math.min(len3(x - .12, y - .085, z - .255), len3(x + .12, y - .085, z - .255));
      const band = .215, rad = Math.sqrt(x * x + (z - .02) * (z - .02));
      const robe = y < band && feet > .052;
      const hem = robe && band - y < .018 && rad < .3;
      // the tilak: a short vertical sindoor mark between the domes of each face
      let tilak = false;
      for (const s of Fc) if (Math.abs(x) < .0045 + .003 * (y - .8) / .07 && y > .8 && y < .87 && z * s > .17) tilak = true;
      // stone: a faint mottle and lighter on the most worn high points
      const mt = .5 + .5 * Math.sin(x * 61 + y * 37) * Math.sin(z * 53 - y * 29);
      c.copy(cSt).lerp(cSh, .35 * mt);
      if (tilak) c.copy(cSin);
      cs[q * 3] = c.r; cs[q * 3 + 1] = c.g; cs[q * 3 + 2] = c.b;
      if (robe) c.copy(hem ? cClB : cCl).multiplyScalar(.92 + .16 * mt); else c.copy(cSk).lerp(cSkD, .3 * (1 - mt));
      if (tilak) c.copy(cSin);
      cp[q * 3] = c.r; cp[q * 3 + 1] = c.g; cp[q * 3 + 2] = c.b;
      mr[q * 2] = hem ? .5 : 0; mr[q * 2 + 1] = robe ? (hem ? .45 : .78) : .58;
    }
    geo.setAttribute('cStone', new THREE.BufferAttribute(cs, 3));
    geo.setAttribute('cPaint', new THREE.BufferAttribute(cp, 3));
    geo.setAttribute('mrP', new THREE.BufferAttribute(mr, 2));
  }

  const CACHE = new Map();
  function bodyGeo(faces, h) {
    const key = faces + ':' + h; if (CACHE.has(key)) return CACHE.get(key);
    const sdf = makeSDF(faces);
    const t0 = performance.now();
    const M = mesh(sdf, [-.5, -.01, -.42, .5, 1.0, .44], h);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(M.pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(M.nor, 3));
    geo.setIndex(M.idx);
    paintBody(geo, faces);
    geo.userData = { sdf, ms: performance.now() - t0, verts: M.pos.length / 3 };
    CACHE.set(key, geo); return geo;
  }

  // march from p along -dir to the surface (to seat the eyes and ornaments on it)
  function onSurf(sdf, p, dir, reach = .06) {
    const D = V3(...dir).normalize(); const q = V3(...p).addScaledVector(D, reach);
    for (let i = 0; i < 200; i++) { const d = sdf(q.x, q.y, q.z); if (d < .0002) break; q.addScaledVector(D, -max(d * .8, .0002)); }
    return q;
  }

  // ---------------- the parts that aren't skin ----------------
  const MATS = {};
  function mats() {
    if (MATS.body) return MATS;
    MATS.body = dmat({ attr: true, sRough: .34, env: .22 });
    MATS.gold = dmat({ stone: '#1E1B18', paint: COL.gold, metal: .55, rough: .45, sRough: .38 });
    MATS.goldD = dmat({ stone: '#1A1715', paint: '#B07E28', metal: .5, rough: .5, sRough: .4 });
    MATS.ivory = dmat({ stone: '#24201C', paint: COL.ivory, rough: .4, sRough: .35 });
    MATS.rope = dmat({ stone: '#1E1B18', paint: '#C9A24A', metal: .3, rough: .55, sRough: .4 });
    MATS.ruby = dmat({ stone: '#2A1210', paint: '#D0182A', metal: .2, rough: .25, sRough: .3 });
    MATS.emerald = dmat({ stone: '#10201A', paint: '#18A060', metal: .2, rough: .25, sRough: .3 });
    MATS.pearl = dmat({ stone: '#26221E', paint: '#F4EEE2', metal: .1, rough: .3, sRough: .3 });
    // the eyes: silver in the stone (temple murtis wear silver eyes), white in the painted look; they catch the lamp
    MATS.eye = dmat({ stone: '#B8B0A4', paint: '#F2EEE6', sMetal: 0, sRough: .65, rough: .6, env: .3 });   // matte: no lamp glints (owner: they looked scary)
    MATS.pupil = new THREE.MeshStandardMaterial({ color: '#0A0706', roughness: .6 });
    return MATS;
  }
  const tubeGeo = (pts, r, tr = 10, rad = 10) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V3(...p))), tr, r, rad, false);
  // a tapered tube along points (tusks, the goad's hook)
  function taper(pts, r0, r1, segs = 24) {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => V3(...p)));
    const g = new THREE.TubeGeometry(curve, segs, 1, 12, false), P = g.attributes.position, N = g.attributes.normal;
    for (let i = 0; i <= segs; i++) {
      const k = i / segs, r = r0 + (r1 - r0) * k, c = curve.getPointAt(k);
      for (let j = 0; j <= 12; j++) { const q = i * 13 + j; P.setXYZ(q, c.x + N.getX(q) * r, c.y + N.getY(q) * r, c.z + N.getZ(q) * r); }
    }
    g.computeVertexNormals(); return g;
  }

  function build(parent, o = {}) {
    const faces = o.faces ?? 2, h = o.h ?? .004, M = mats();
    const R = new THREE.Group(); if (o.pos) R.position.set(...o.pos); if (o.rot) R.rotation.y = o.rot; if (o.scale) R.scale.setScalar(o.scale); parent.add(R);
    const geo = bodyGeo(faces, h), sdf = geo.userData.sdf;
    const body = mesh3(R, geo, M.body, [0, 0, 0]);
    const Fc = faces === 2 ? [1, -1] : [1];
    const eyes = [];
    // eyes and tusks, per face
    for (const s of Fc) {
      for (const e of [-1, 1]) {
        const c = [e * .066, .768, s * .186];
        const p = onSurf(sdf, [c[0], c[1], c[2]], [e * .25, 0, s], .03);
        const eg = new THREE.Group(); eg.position.copy(p); eg.lookAt(p.x + e * .25, p.y, p.z + s); R.add(eg);
        mesh3(eg, new THREE.SphereGeometry(.02, 20, 14), M.eye, [0, 0, -.008], { scale: [1.15, .56, .5], cast: false });
        mesh3(eg, new THREE.SphereGeometry(.0095, 14, 10), M.pupil, [0, -.0005, .0012], { scale: [1, 1, .5], cast: false });
        const gl = glow3(eg, [.004, .003, .006], .05, '#FFE8C0', 0);   // the glint that catches the lamp
        eyes.push({ p, s, e, gl });
      }
      // tusks: his left one whole, his right one broken (the broken piece is in his lower right hand)
      for (const e of [-1, 1]) {
        const L = e * s > 0;   // his left side for this face: front face's left is +x, back face's left is -x
        const root = [e * .062, .69, s * .19];
        const pts = L ? [root, [e * .078, .655, s * .235], [e * .088, .61, s * .262], [e * .085, .57, s * .27]] : [root, [e * .074, .668, s * .222]];
        mesh3(R, taper(pts, .019, L ? .005 : .015, 16), M.ivory, [0, 0, 0]);
        if (!L) mesh3(R, new THREE.CircleGeometry(.0148, 14), M.ivory, pts[1], { rot: [0, 0, 0] }).lookAt(R.localToWorld(V3(e * .09, .64, s * .26)));
      }
    }
    // the crown (karanda mukuta): tiers on the skull, a lotus bud on top; jewels round its band
    const crown = new THREE.Group(); crown.position.set(0, .885, 0); R.add(crown);
    const prof = [[.152, 0], [.158, .02], [.15, .035], [.135, .04], [.138, .06], [.125, .075], [.115, .078], [.118, .1], [.104, .115], [.094, .118], [.096, .14], [.08, .155], [.07, .158], [.07, .178], [.055, .19], [.046, .192], [.046, .21], [.032, .225], [.02, .25], [.008, .27], [0, .28]];
    mesh3(crown, lathe3(prof, 48), M.gold, [0, 0, 0]);
    mesh3(crown, new THREE.SphereGeometry(.022, 16, 12), M.goldD, [0, .282, 0]);
    for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2, gem = i % 2 ? M.ruby : M.emerald; mesh3(crown, new THREE.SphereGeometry(.011, 10, 8), gem, [Math.sin(a) * .157, .022, Math.cos(a) * .157], { scale: [1, 1.2, .6], cast: false }).lookAt(crown.localToWorld(V3(Math.sin(a), .022, Math.cos(a)))); }
    for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * PI * 2; mesh3(crown, new THREE.ConeGeometry(.022, .05, 4), M.gold, [Math.sin(a) * .128, .095, Math.cos(a) * .128], { rot: [0, a, 0], cast: false }); }
    // a crown band down over the forehead's edge, round the skull
    mesh3(R, new THREE.TorusGeometry(.152, .012, 8, 48), M.goldD, [0, .885, 0], { rot: [PI / 2, 0, 0] });
    // necklaces: a gold torque and a long pearl-and-gem chain over the belly
    mesh3(R, new THREE.TorusGeometry(.16, .014, 10, 48), M.gold, [0, .6, .01], { rot: [PI / 2 + .55, 0, 0], scale: [1, 1.08, 1] });
    {
      const N = 40, pts = [];
      for (let i = 0; i <= N; i++) { const u = -1 + 2 * i / N; pts.push([.15 * u, .47 + .12 * u * u, 0]); }
      for (const p of pts) { const q = onSurf(sdf, [p[0], p[1], 0], [0, 0, 1], .5); p[2] = q.z + .008; }
      pts.forEach((p, i) => { if (i % 2 === 0 && i > 2 && i < N - 2) mesh3(R, new THREE.SphereGeometry(.0105, 10, 8), i % 6 === 0 ? M.ruby : M.pearl, p, { cast: false }); });
      mesh3(R, new THREE.SphereGeometry(.03, 16, 12), M.gold, [0, pts[N / 2][1] - .03, pts[N / 2][2] + .01], { scale: [1, 1.3, .6] });
    }
    // the snake belt (udarabandha) round the belly, its hood at the front
    mesh3(R, new THREE.TorusGeometry(.262, .016, 10, 64), M.goldD, [0, .265, .06], { rot: [PI / 2 - .12, 0, 0], scale: [1.02, 1, 1] });
    mesh3(R, new THREE.SphereGeometry(.034, 16, 12), M.goldD, [0, .29, .325], { scale: [1.2, 1.2, .55] });
    // armlets and bangles
    for (const A of ARMS) {
      const up = V3(...A.E).sub(V3(...A.S)), fo = V3(...A.Wr).sub(V3(...A.E));
      const a1 = V3(...A.S).addScaledVector(up, .55), a2 = V3(...A.E).addScaledVector(fo, .82);
      for (const [p, d, r] of [[a1, up, .058], [a2, fo, .044]]) { const m = mesh3(R, new THREE.TorusGeometry(r, .01, 8, 28), M.gold, [p.x, p.y, p.z]); m.lookAt(R.localToWorld(p.clone().add(d))); }
    }
    // ---- what the hands hold ----
    const at = {};
    const H = Object.fromEntries(ARMS.map(A => [A.id, V3(...A.H)]));
    // the goad (ankusha), upper right: a gold staff, a spike and a hook
    {
      const g = new THREE.Group(); g.position.copy(H.goad); g.rotation.set(0, 0, .18); R.add(g);
      mesh3(g, new THREE.CylinderGeometry(.008, .008, .3, 10), M.gold, [0, .05, 0]);
      mesh3(g, new THREE.ConeGeometry(.014, .07, 10), M.gold, [0, .235, 0]);
      mesh3(g, taper([[0, .17, 0], [-.04, .2, 0], [-.055, .17, 0], [-.045, .14, 0]], .008, .003, 12), M.gold, [0, 0, 0]);
      mesh3(g, new THREE.SphereGeometry(.014, 12, 10), M.ruby, [0, .19, .006]);
      at.goad = g;
    }
    // the noose (pasha), upper left: a gold rope loop with a knot
    {
      const g = new THREE.Group(); g.position.copy(H.noose); g.rotation.set(.2, 0, -.25); R.add(g);
      mesh3(g, new THREE.TorusGeometry(.065, .007, 8, 40), M.rope, [0, .11, 0], { rot: [0, .5, 0] });
      mesh3(g, new THREE.TorusGeometry(.05, .006, 8, 40), M.rope, [.01, .1, .01], { rot: [.3, -.2, 0] });
      mesh3(g, tubeGeo([[0, .045, 0], [.004, .0, .0], [-.004, -.06, .01], [.01, -.11, .0]], .006, 16, 8), M.rope, [0, 0, 0]);
      mesh3(g, new THREE.SphereGeometry(.013, 10, 8), M.gold, [0, .046, 0]);
      at.noose = g;
    }
    // his own broken tusk, lower right: ivory, held point up
    {
      const g = new THREE.Group(); g.position.copy(H.tusk); R.add(g);
      mesh3(g, taper([[0, -.04, 0], [.005, .03, .01], [.02, .09, .012], [.035, .13, 0]], .017, .004, 16), M.ivory, [0, 0, 0]);
      at.tusk = g;
    }
    // the pot of gems (ratnapatra), lower left: a gold pot heaped with rubies, emeralds and pearls
    {
      const g = new THREE.Group(); g.position.copy(H.pot).add(V3(0, .01, .02)); R.add(g);
      mesh3(g, lathe3([[.0, 0], [.03, .0], [.05, .012], [.058, .035], [.052, .058], [.04, .066], [.046, .074], [.0, .074]], 28), M.gold, [0, -.02, 0]);
      const rnd = lcg(27);
      for (let i = 0; i < 18; i++) { const a = rnd() * PI * 2, r = rnd() * .036, gm = [M.ruby, M.emerald, M.pearl][i % 3]; mesh3(g, new THREE.IcosahedronGeometry(.011 + rnd() * .005, 0), gm, [Math.cos(a) * r, .058 + (1 - r / .04) * .022 + rnd() * .006, Math.sin(a) * r], { cast: false }); }
      at.pot = g;
    }
    R.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    const paint = (k, sweep = 2, edge = 1) => { U.uPaint.value = k; U.uSweep.value = sweep; U.uEdge.value = edge; };
    // the eyes' glints: g 0..1 for each face ({ 1: front, '-1': back })
    const glint = () => eyes.forEach(E => { E.gl.material.opacity = 0; E.gl.visible = false; });   // kept off (owner, 22 Nov)
    glint(0);
    paint(0);
    // handy points (local): each face's eyes' middle, the hands
    const loc = (p) => R.localToWorld(V3(...p));
    return { group: R, body, paint, glint, eyes, at, faces, sdf, loc,
      face: (s = 1) => [0, .74, s * .2], hand: (id) => H[id].clone(), ms: geo.userData.ms, verts: geo.userData.verts };
  }
  return { build, U, COL, dmat, ARMS };
})();
