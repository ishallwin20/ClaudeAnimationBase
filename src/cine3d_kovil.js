// cine3d_kovil.js: a Dravida (southern) temple kit for the 3D style, made for the 12 JYOTIRLINGAS series
// (JYOTIRLINGA_SERIES.md; first used on Episode 3, Mallikarjuna at Srisailam, ad 125). The northern Nagara temple is
// cine3d_mandir.js; this one builds the south's parts: gopurams (tiered gate towers with pavilions on every storey and a
// barrel-vaulted crown of kalashas), vimanas (the sanctum's stepped tower, in stone or gilded), the prakara (an enclosure
// wall carved in registers of elephants, horses, hunters and yogis), pillared mandapas and cloisters.
// Load after cine3d.js and cine3d_fx.js. Units are metres; a part's local front is +x (its gate faces +x), y up.
//
//   kvGopuram(parent, o)   o: w (across the gate), d (through it), h, tiers, base (stone storey height), pos [x, y, z],
//                          rot (y). → a group; .top (the crown's height); .chunks (each tier's four sides and the crown,
//                          as separate meshes) and .collapse(t, k, o) (o.from: the first tier that falls; k 0..1: 0 stands,
//                          1 down; o.mode 'fall' | 'rise' (the same fall run backwards: rebuilt); dust sprites with it).
//   kvVimana(parent, o)    o: s (the sanctum's side), h, tiers, pos, rot, gold (gilded: the whole tower plated, as
//                          Krishnadevaraya's brass at Srisailam). → a group; .top.
//   kvWall(parent, o)      a rectangular prakara: o.x0, x1, z0, z1, h, th, gaps [[side, centre, width]] for the gates
//                          (side 0 east +x, 1 south +z, 2 west -x, 3 north -z), carved (true: the relief registers).
//   kvMandapa(parent, o)   a pillared hall: o.w, d, h, pos, rot, cols, rows, walls (0..1 how much of the sides is closed).
//   kvCloister(parent, o)  a colonnade along a rectangle's inside (o.x0..x1, z0..z1, depth, h).
//   KV_MAT                 the materials (stucco, stone, granite, gold, dark), shared by every part.

const KV = { stucco: '#E6D9BF', stone: '#B4A284', granite: '#8A8274', gold: '#C9963E' };

// ---------- carved surfaces (colour with the relief baked in, lit from above) ----------
function kvEmboss(g, path, base, k = 1) {
  g.save(); g.translate(1 * k, 2.6 * k); g.filter = 'blur(1.5px)'; g.fillStyle = 'rgba(36,24,12,.5)'; g.fill(path); g.restore();
  g.save(); g.translate(-.6 * k, -1.4 * k); g.fillStyle = 'rgba(255,248,232,.32)'; g.fill(path); g.restore();
  g.fillStyle = base; g.fill(path);
}
function kvNoise(g, w, h, seed, a = .12) {
  const r = lcg(seed); for (let i = 0; i < w * h / 50; i++) { const v = r() > .5 ? 255 : 0; g.fillStyle = `rgba(${v},${v * .92},${v * .8},${a * r()})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 2); }
  for (let i = 0; i < 40; i++) { const x = r() * w, y = r() * h, rr = 20 + r() * 90, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(80,58,30,${.1 * r()})`); gr.addColorStop(1, 'rgba(80,58,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
}
const kvRect = (x, y, w, h) => { const p = new Path2D(); p.rect(x, y, w, h); return p; };
// little relief figures (side views, ~s px tall, standing on y): an elephant, a horse and rider, a hunter with a bow, a
// seated yogi, a dancer, a warrior with a shield
function kvFig(kind, x, y, s, dir = 1) {
  const p = new Path2D(), X = (v) => x + v * s * dir, Y = (v) => y - v * s;
  if (kind === 'elephant') {
    p.ellipse(X(0), Y(.55), s * .42, s * .3, 0, 0, TAU); p.ellipse(X(.42), Y(.62), s * .2, s * .22, 0, 0, TAU);
    p.moveTo(X(.56), Y(.6)); p.quadraticCurveTo(X(.72), Y(.3), X(.62), Y(.06)); p.lineTo(X(.56), Y(.08)); p.quadraticCurveTo(X(.62), Y(.3), X(.5), Y(.5)); p.closePath();
    for (const lx of [-.3, -.12, .14, .3]) p.rect(X(lx) - s * .06, Y(.32), s * .12, s * .32);
  } else if (kind === 'horse') {
    p.ellipse(X(0), Y(.52), s * .36, s * .16, 0, 0, TAU);
    p.moveTo(X(.28), Y(.6)); p.lineTo(X(.42), Y(.9)); p.lineTo(X(.56), Y(.86)); p.lineTo(X(.5), Y(.78)); p.lineTo(X(.38), Y(.56)); p.closePath();
    for (const [lx, a] of [[-.28, -.1], [-.18, .1], [.2, -.15], [.28, .2]]) { p.moveTo(X(lx), Y(.45)); p.lineTo(X(lx + a), Y(.02)); p.lineTo(X(lx + a + .06), Y(.02)); p.lineTo(X(lx + .07), Y(.45)); p.closePath(); }
    p.moveTo(X(-.34), Y(.56)); p.quadraticCurveTo(X(-.5), Y(.4), X(-.46), Y(.2)); p.lineTo(X(-.42), Y(.22)); p.lineTo(X(-.3), Y(.5)); p.closePath();
    p.ellipse(X(-.02), Y(.86), s * .08, s * .18, 0, 0, TAU); p.ellipse(X(0), Y(1.08), s * .07, s * .07, 0, 0, TAU);   // the rider
  } else if (kind === 'hunter') {
    p.ellipse(X(0), Y(.9), s * .07, s * .08, 0, 0, TAU); p.moveTo(X(-.08), Y(.8)); p.lineTo(X(.08), Y(.8)); p.lineTo(X(.06), Y(.45)); p.lineTo(X(.2), Y(0)); p.lineTo(X(.1), Y(0)); p.lineTo(X(0), Y(.36)); p.lineTo(X(-.14), Y(0)); p.lineTo(X(-.24), Y(0)); p.lineTo(X(-.06), Y(.45)); p.closePath();
    p.moveTo(X(.06), Y(.74)); p.lineTo(X(.34), Y(.76)); p.lineTo(X(.34), Y(.7)); p.lineTo(X(.06), Y(.68)); p.closePath();
    p.moveTo(X(.36), Y(1.02)); p.quadraticCurveTo(X(.52), Y(.73), X(.36), Y(.44)); p.lineTo(X(.33), Y(.46)); p.quadraticCurveTo(X(.46), Y(.73), X(.33), Y(1)); p.closePath();   // the bow
  } else if (kind === 'yogi') {
    p.ellipse(X(0), Y(.72), s * .08, s * .09, 0, 0, TAU); p.ellipse(X(0), Y(.84), s * .05, s * .06, 0, 0, TAU);   // head, the jata knot
    p.moveTo(X(-.12), Y(.62)); p.lineTo(X(.12), Y(.62)); p.lineTo(X(.14), Y(.26)); p.lineTo(X(.32), Y(.16)); p.lineTo(X(.3), Y(.02)); p.lineTo(X(-.3), Y(.02)); p.lineTo(X(-.32), Y(.16)); p.lineTo(X(-.14), Y(.26)); p.closePath();
  } else if (kind === 'dancer') {
    p.ellipse(X(0), Y(.9), s * .07, s * .08, 0, 0, TAU); p.moveTo(X(-.07), Y(.8)); p.lineTo(X(.07), Y(.8)); p.lineTo(X(.12), Y(.45)); p.lineTo(X(.28), Y(.2)); p.lineTo(X(.18), Y(0)); p.lineTo(X(.1), Y(0)); p.lineTo(X(.14), Y(.2)); p.lineTo(X(0), Y(.38)); p.lineTo(X(-.08), Y(0)); p.lineTo(X(-.16), Y(0)); p.lineTo(X(-.1), Y(.45)); p.closePath();
    p.moveTo(X(-.06), Y(.76)); p.lineTo(X(-.3), Y(.92)); p.lineTo(X(-.28), Y(.97)); p.lineTo(X(-.02), Y(.8)); p.closePath();
    p.moveTo(X(.06), Y(.74)); p.lineTo(X(.3), Y(.62)); p.lineTo(X(.32), Y(.67)); p.lineTo(X(.04), Y(.8)); p.closePath();
  } else {   // a warrior with a shield and a sword up
    p.ellipse(X(0), Y(.9), s * .07, s * .08, 0, 0, TAU); p.moveTo(X(-.08), Y(.8)); p.lineTo(X(.08), Y(.8)); p.lineTo(X(.08), Y(.45)); p.lineTo(X(.22), Y(0)); p.lineTo(X(.12), Y(0)); p.lineTo(X(0), Y(.36)); p.lineTo(X(-.12), Y(0)); p.lineTo(X(-.22), Y(0)); p.lineTo(X(-.08), Y(.45)); p.closePath();
    p.ellipse(X(-.18), Y(.6), s * .13, s * .15, 0, 0, TAU);
    p.moveTo(X(.06), Y(.76)); p.lineTo(X(.2), Y(.92)); p.lineTo(X(.24), Y(1.25)); p.lineTo(X(.27), Y(1.24)); p.lineTo(X(.25), Y(.9)); p.lineTo(X(.1), Y(.7)); p.closePath();
  }
  return p;
}
// textures: 'wall' (the prakara: three registers of figures between mouldings, as Srisailam's enclosure is carved),
// 'tier' (a gopuram storey: pilasters and niches with stucco figures), 'stone' (a stone storey: pilasters, a niche),
// 'pillar' (a carved square pillar), 'ashlar' (plain courses)
function kvTex(kind) {
  return tex3('kv_' + kind, 1024, 512, (g, w, h) => {
    const B = kind === 'tier' ? '#DCCFB4' : '#C6B79A'; g.fillStyle = B; g.fillRect(0, 0, w, h);
    const band = (y, hh, c = '#DACBAE') => kvEmboss(g, kvRect(0, y, w, hh), c);
    if (kind === 'wall') {
      band(0, 22, '#D6C7A8'); band(160, 16); band(318, 16); band(476, 36, '#D2C2A2');
      const R = lcg(17), rows = [[150, ['elephant', 'elephant', 'horse', 'elephant', 'horse']], [306, ['hunter', 'yogi', 'dancer', 'warrior', 'yogi', 'hunter', 'dancer']], [462, ['horse', 'warrior', 'elephant', 'hunter', 'horse']]];
      for (const [y, kinds] of rows) {
        g.fillStyle = 'rgba(70,48,24,.16)'; g.fillRect(0, y - 126, w, 124);
        const n = kinds.length;
        for (let i = 0; i < n; i++) { const x = (i + .5) * w / n, s = kinds[i] === 'elephant' ? 128 : kinds[i] === 'horse' ? 118 : 120; kvEmboss(g, kvFig(kinds[i], x, y - 6, s, R() < .5 ? 1 : -1), '#CCBD9F', 1.5); }
        for (let i = 0; i <= 8; i++) { g.fillStyle = 'rgba(60,40,20,.25)'; g.fillRect(i * w / 8 + ((y / 156) % 2) * 64, y - 126, 2, 124); }
      }
    } else if (kind === 'tier') {
      band(0, 30, '#E0D3B8'); band(470, 42, '#D6C8AC');
      for (let i = 0; i < 8; i++) {
        const x0 = i * 128;
        kvEmboss(g, kvRect(x0 + 4, 40, 16, 420), '#E2D6BC');
        g.fillStyle = 'rgba(64,44,22,.5)'; g.fillRect(x0 + 34, 90, 78, 330);
        const arch = new Path2D(); arch.moveTo(x0 + 28, 92); arch.quadraticCurveTo(x0 + 73, 20, x0 + 118, 92); arch.lineTo(x0 + 110, 96); arch.quadraticCurveTo(x0 + 73, 40, x0 + 36, 96); arch.closePath(); kvEmboss(g, arch, '#E4D8BE');
        kvEmboss(g, kvFig(['dancer', 'warrior', 'yogi', 'dancer'][i % 4], x0 + 73, 410, 300), '#E2D5BA', 1.4);
      }
    } else if (kind === 'stone') {
      band(0, 26); band(440, 72, '#CDBE9F');
      for (let i = 0; i < 4; i++) { const x0 = i * 256; kvEmboss(g, kvRect(x0 + 10, 30, 30, 400), '#D4C6AA'); kvEmboss(g, kvRect(x0 + 216, 30, 30, 400), '#D4C6AA');
        g.fillStyle = 'rgba(60,42,20,.45)'; g.fillRect(x0 + 80, 90, 96, 300); kvEmboss(g, kvRect(x0 + 70, 70, 116, 22), '#D8CAAE'); kvEmboss(g, kvFig(i % 2 ? 'yogi' : 'dancer', x0 + 128, 380, 260), '#D2C4A6', 1.3); }
    } else if (kind === 'pillar') {
      band(0, 40); band(472, 40);
      for (const y0 of [60, 300]) { g.fillStyle = 'rgba(60,42,20,.35)'; g.fillRect(0, y0, w, 150); for (let i = 0; i < 4; i++) kvEmboss(g, kvFig(['dancer', 'yogi', 'warrior', 'hunter'][(i + y0) % 4], i * 256 + 128, y0 + 146, 140), '#D6C8AC', 1.2); }
      band(222, 70, '#D0C2A4');
    } else {
      for (let y = 0; y < h; y += 64) { g.fillStyle = 'rgba(80,58,30,.3)'; g.fillRect(0, y, w, 3); for (let x = ((y / 64) % 2) * 96; x < w; x += 192) g.fillRect(x, y, 3, 64); }
    }
    kvNoise(g, w, h, kind.length * 13 + 5, .16);
    { const r = lcg(kind.length * 7 + 1); for (let i = 0; i < 26; i++) { const x = r() * w, gr = g.createLinearGradient(x, 0, x + 30, h); gr.addColorStop(0, 'rgba(60,46,30,0)'); gr.addColorStop(.5, `rgba(60,46,30,${.07 * r()})`); gr.addColorStop(1, 'rgba(60,46,30,0)'); g.fillStyle = gr; g.fillRect(x, 0, 6 + r() * 26, h); } }
  });
}
const KV_MAT = (() => {
  const m = (col, tex, rep, o = {}) => { const t = tex ? kvTex(tex).rep(...rep) : null; return new THREE.MeshStandardMaterial({ color: col, map: t, roughness: o.rough ?? .9, metalness: o.metal ?? 0, envMapIntensity: o.env ?? .45 }); };
  return {
    stucco: m(KV.stucco, null), stone: m(KV.stone, null), granite: m(KV.granite, null),
    gold: new THREE.MeshStandardMaterial({ color: KV.gold, metalness: .55, roughness: .45, envMapIntensity: .6 }),
    dark: new THREE.MeshStandardMaterial({ color: '#0E0B09', roughness: 1 }),
  };
})();
// a box-mapped material: the texture laid by world position on each face (so long walls and odd boxes need no UVs).
// size: metres a tile across, metres a tile up.
function kvTriMat(kind, size, o = {}) {
  const m = new THREE.MeshStandardMaterial({ color: o.col || '#FFFFFF', map: kvTex(kind), roughness: o.rough ?? .9, metalness: o.metal ?? 0, envMapIntensity: o.env ?? .45 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uSz = { value: new THREE.Vector2(...size) }; sh.uniforms.uOy = { value: o.oy ?? 0 };
    sh.vertexShader = 'varying vec3 vKP; varying vec3 vKN;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vec4 kwp = modelMatrix * vec4(transformed, 1.); vKP = kwp.xyz; vKN = normalize(mat3(modelMatrix) * objectNormal);');
    if (!sh.vertexShader.includes('vec4 kwp')) sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vec4 kwp = modelMatrix * vec4(transformed, 1.); vKP = kwp.xyz; vKN = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = 'uniform vec2 uSz; uniform float uOy; varying vec3 vKP; varying vec3 vKN;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
      vec3 an = abs(vKN); vec2 ku = an.y > .7 ? vKP.xz / uSz.x : (an.x > an.z ? vec2(vKP.z * sign(vKN.x), vKP.y - uOy) : vec2(-vKP.x * sign(vKN.z), vKP.y - uOy)) / uSz;
      vec4 sampledDiffuseColor = texture2D(map, an.y > .7 ? ku * .25 : ku); diffuseColor *= sampledDiffuseColor;`);
  };
  m.customProgramCacheKey = () => 'kvtri_' + kind + size.join(',') + (o.oy ?? 0);
  return m;
}

// kvGildMat(): a gold that spreads up a tower: below world height uGild it is gold, above it stone, with a hot seam
// between (set .userData.U.uGild.value per frame; 1e4 = all gold)
function kvGildMat(o = {}) {
  const m = new THREE.MeshStandardMaterial({ color: KV.gold, metalness: .55, roughness: .45, envMapIntensity: .6 });
  const U = { uGild: { value: 1e4 }, uStone: { value: new THREE.Color(o.stone || '#9C9080') } }; m.userData.U = U;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying float vGy;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vGy = (modelMatrix * vec4(transformed, 1.)).y;');
    sh.fragmentShader = 'uniform float uGild; uniform vec3 uStone; varying float vGy;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n float gk = 1. - smoothstep(uGild - .15, uGild + .15, vGy); diffuseColor.rgb = mix(uStone, diffuseColor.rgb, gk);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor *= gk;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(.9, roughnessFactor, gk);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(1., .75, .35) * 2.2 * exp(-pow((vGy - uGild) / .35, 2.)) * step(uGild, 9e3);');
  };
  m.customProgramCacheKey = () => 'kvgild';
  return m;
}

// ---------- building parts into merged meshes ----------
// a batch: parts (geometry + transform) collected per material, merged into one mesh each
function kvBatch() {
  const L = new Map();
  const put = (mat, geo, x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, rx = 0, rz = 0) => {
    const g = geo.clone(); const m4 = new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V3(sx, sy, sz));
    g.applyMatrix4(m4); (L.get(mat) || L.set(mat, []).get(mat)).push(g.index ? g.toNonIndexed() : g);
  };
  const build = (parent, o = {}) => {
    const merge = THREE.mergeGeometries || (THREE.BufferGeometryUtils && THREE.BufferGeometryUtils.mergeGeometries), out = [];
    for (const [mat, gs] of L) { gs.forEach(g => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); });
      const m = mesh3(parent, merge(gs), mat, [0, 0, 0], { cast: o.cast ?? true, receive: true }); out.push(m); }
    return out;
  };
  return { put, build };
}
const KV_GEO = (() => {
  const box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, .5, 0);   // standing on y 0
  const vault = new THREE.CylinderGeometry(.5, .5, 1, 16, 1, false, 0, Math.PI); vault.rotateZ(Math.PI / 2); vault.rotateX(-Math.PI / 2);   // a half-cylinder along x, flat side down
  const dome = lathe3([[.5, 0], [.5, .12], [.44, .4], [.3, .66], [.1, .86], [.04, 1]], 12);
  const kalash = lathe3([[0, 0], [.4, .02], [.5, .2], [.42, .42], [.18, .52], [.14, .6], [.3, .66], [.12, .76], [.08, .92], [.02, 1]], 16);
  const arch = (() => { const s = new THREE.Shape(); s.moveTo(-.5, 0); s.lineTo(-.5, .35); s.absarc(0, .35, .5, Math.PI, 0, true); s.lineTo(.5, 0); s.lineTo(.36, 0); s.lineTo(.36, .35); s.absarc(0, .35, .36, 0, Math.PI, false); s.lineTo(-.36, 0); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: .12, bevelEnabled: false, curveSegments: 10 }); g.translate(0, 0, -.06); return g; })();
  const cyl = new THREE.CylinderGeometry(.5, .5, 1, 8); cyl.translate(0, .5, 0); cyl.rotateY(Math.PI / 8);
  const oct = new THREE.CylinderGeometry(.5, .5, 1, 8); oct.translate(0, .5, 0); oct.rotateY(Math.PI / 8);
  return { box, vault, dome, kalash, arch, cyl, oct };
})();
// a row of pavilions (the hara) round a storey's edge: kutas (square, domed) at the corners, shalas (barrel-vaulted) in
// the middle, panjaras between; w × d the storey's outline at y; s the pavilions' size
function kvHara(P, mat, w, d, y, s, gold) {
  const kuta = (x, z) => { P.put(mat, KV_GEO.box, x, y, z, s, s * .9, s); P.put(mat, KV_GEO.dome, x, y + s * .9, z, s * 1.1, s * .8, s * 1.1); if (gold) P.put(gold, KV_GEO.kalash, x, y + s * 1.65, z, s * .22, s * .34, s * .22); };
  const shala = (x, z, ry, len) => { P.put(mat, KV_GEO.box, x, y, z, len, s * .85, s * .9, ry); P.put(mat, KV_GEO.vault, x, y + s * .85, z, len, s * .7, s * .9, ry); };
  const hx = w / 2 - s / 2, hz = d / 2 - s / 2;
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) kuta(sx * hx, sz * hz);
  // along x (the long sides, at ±z) and along z (at ±x)
  const side = (len, fixed, alongX) => {
    const free = len - 2 * s, n = Math.max(1, Math.round(free / (s * 1.6)));
    for (let i = 0; i < n; i++) {
      const v = -free / 2 + (i + .5) * free / n, mid = Math.abs(i - (n - 1) / 2) < .6;
      for (const sg of [1, -1]) {
        const x = alongX ? v : sg * fixed, z = alongX ? sg * fixed : v;
        if (mid) shala(x, z, alongX ? 0 : Math.PI / 2, s * 1.5);
        else P.put(mat, KV_GEO.box, x, y, z, s * .55, s * .7, s * .55);
      }
    }
  };
  side(w, hz, true); side(d, hx, false);
}

// ---------- the gopuram ----------
function kvGopuram(parent, o = {}) {
  const G = new THREE.Group(); G.position.set(...(o.pos || [0, 0, 0])); G.rotation.y = o.rot || 0; parent.add(G);
  const w = o.w ?? 24, d = o.d ?? 16, h = o.h ?? 40, n = o.tiers ?? 7, hb = o.base ?? h * .22, gw = o.gate ?? w * .22;
  const stoneM = o.stoneMat || kvTriMat('stone', [4, hb / 2]), tierM = o.tierMat || kvTriMat('tier', [6, 3.2], { col: '#F2E8D4' }), plain = o.plainMat || KV_MAT.stucco, gold = KV_MAT.gold;
  // the stone storeys: two piers either side of the gateway and a lintel, a moulded plinth, a cornice
  const S = kvBatch();
  const pw = (w - gw) / 2;
  for (const sz of [1, -1]) {
    S.put(stoneM, KV_GEO.box, 0, 0, sz * (gw / 2 + pw / 2), d, hb * .48, pw);                 // the lower storey (piers along the gate's sides)
    S.put(stoneM, KV_GEO.box, 0, hb * .5, sz * (gw / 2 + pw / 2), d * .96, hb * .46, pw * .98);
    S.put(KV_MAT.stone, KV_GEO.box, 0, 0, sz * (gw / 2 + pw / 2), d + .8, .9, pw + .8);            // the plinth's moulding
  }
  S.put(stoneM, KV_GEO.box, 0, hb * .72, 0, d * .96, hb * .26, gw + .2);                          // over the gateway
  S.put(KV_MAT.stone, KV_GEO.box, 0, hb * .47, 0, d + .7, hb * .04, w + .7);                      // the cornice between the storeys
  S.put(KV_MAT.stone, KV_GEO.box, 0, hb * .96, 0, d + 1, hb * .05, w + 1);
  S.put(KV_MAT.dark, KV_GEO.box, 0, 0, 0, d * .98, hb * .7, gw * .98);                            // the passage's shade
  const base = S.build(G);
  // the tiers: each a storey that steps in, a cornice, and its hara; built per side so a side can fall on its own
  const top = h * .86, th = (top - hb) / n, chunks = [];
  const tierBox = (i) => { const k = i / n; return { tw: w * lerp(.92, .42, k), td: d * lerp(.86, .46, k), y: hb + i * th }; };
  for (let i = 0; i < n; i++) {
    const { tw, td, y } = tierBox(i), ps = Math.min(2.2, th * .55);
    // four sides: +z, -z (the long faces, across the gate) and +x, -x (the gate faces)
    for (let s = 0; s < 4; s++) {
      const P = kvBatch(), along = s < 2, sg = s % 2 ? -1 : 1, len = along ? tw : td, off = along ? td / 2 : tw / 2, thick = Math.min(2.4, (along ? td : tw) * .3);
      const cx = along ? 0 : sg * (off - thick / 2), cz = along ? sg * (off - thick / 2) : 0;
      P.put(tierM, KV_GEO.box, cx, y, cz, along ? len : thick, th * .82, along ? thick : len);                                   // the storey's wall
      P.put(plain, KV_GEO.box, cx + (along ? 0 : sg * .35), y + th * .8, cz + (along ? sg * .35 : 0), along ? len + .9 : thick + .7, th * .08, along ? thick + .7 : len + .9);   // the cornice
      if (s === 0) P.put(plain, KV_GEO.box, 0, y, 0, tw - 2 * thick + .1, th * .82, td - 2 * thick + .1);                         // the core (with the first side)
      // the hara on this side: one line of pavilions along the cornice's outer edge (the corner kutas go with the long sides)
      const hy = y + th * .88, ex = along ? 0 : sg * (off + .1), ez = along ? sg * (off + .1) : 0, ends = along;
      const pav = (v, kind) => { const x = along ? v : ex, z = along ? ez : v, ry = along ? 0 : Math.PI / 2;
        if (kind === 'kuta') { P.put(plain, KV_GEO.box, x, hy, z, ps, ps * .9, ps); P.put(plain, KV_GEO.dome, x, hy + ps * .9, z, ps * 1.1, ps * .8, ps * 1.1); }
        else if (kind === 'shala') { P.put(plain, KV_GEO.box, x, hy, z, ps * 1.6, ps * .85, ps * .9, ry); P.put(plain, KV_GEO.vault, x, hy + ps * .85, z, ps * 1.6, ps * .7, ps * .9, ry); }
        else P.put(plain, KV_GEO.box, x, hy, z, ps * .55, ps * .7, ps * .55); };
      const half = len / 2 - ps / 2; if (ends) { pav(-half, 'kuta'); pav(half, 'kuta'); }
      const free = len - 2 * ps * (ends ? 1.2 : .6), m = Math.max(1, Math.round(free / (ps * 1.7)));
      for (let k = 0; k < m; k++) { const v = -free / 2 + (k + .5) * free / m; pav(v, Math.abs(k - (m - 1) / 2) < .6 ? 'shala' : 'panjara'); }
      const grp = new THREE.Group(); grp.position.set(cx, y, cz); G.add(grp);
      const meshes = P.build(grp, {}); meshes.forEach(m => m.position.set(-cx, -y, -cz));
      grp.userData = { tier: i, side: s, rest: grp.position.clone(), dir: V3(along ? 0 : sg, 0, along ? sg : 0), seed: i * 4 + s };
      chunks.push(grp);
    }
  }
  // the crown: a barrel vault across the width with horseshoe gables at its ends and a row of kalashas on the ridge
  { const { tw, td, y } = tierBox(n), cw = tw * .96, cd = Math.max(3, td * .62), P = kvBatch(), grp = new THREE.Group(); G.add(grp); grp.position.set(0, y, 0);
    P.put(plain, KV_GEO.box, 0, 0, 0, cd, th * .35, cw);
    P.put(plain, KV_GEO.vault, 0, th * .35, 0, cw, cd * 1.15, cd, Math.PI / 2);
    for (const sz of [1, -1]) P.put(plain, KV_GEO.arch, 0, th * .2, sz * cw / 2, cd * 1.4, cd * 1.15, 3, 0);
    for (const sx of [1, -1]) P.put(plain, KV_GEO.arch, sx * cd * .42, th * .3, 0, cd * .7, cd * .7, 3, Math.PI / 2);   // the nasi on the gate faces
    const nk = o.kalashas ?? Math.max(5, Math.round(cw / 2.6) | 1);
    for (let k = 0; k < nk; k++) P.put(gold, KV_GEO.kalash, 0, th * .35 + cd * .56, (k / (nk - 1) - .5) * cw * .9, cd * .2, cd * .42, cd * .2);
    P.build(grp); grp.userData = { tier: n, side: -1, rest: grp.position.clone(), dir: V3(.3, 0, .2), seed: n * 4 + 9 };
    chunks.push(grp); G.top = y + th * .35 + cd * .98; }
  G.chunks = chunks; G.tierH = th; G.hb = hb;
  // dust for the fall
  const dustTex = tex3('kv_dust', 128, 128, (g2) => { const gr = g2.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.5, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, 128, 128); });
  const rd = lcg(o.seed ?? 33), dust = [];
  for (let i = 0; i < 40; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustTex, color: '#C8B494', transparent: true, opacity: 0, depthWrite: false })); s.userData = { a: rd() * TAU, r: rd(), y: rd(), s0: rd() }; G.add(s); dust.push(s); }
  // collapse(t, k, o): tiers from o.from up fall outward and down (k 0..1); o.mode 'rise' runs it back (rebuilt)
  G.collapse = (t, k, oc = {}) => {
    const from = oc.from ?? Math.ceil(n * .5), R = lcg(7);
    for (const c of chunks) {
      const u = c.userData, on = u.tier >= from; R(); R();
      if (!on || k <= 0) { c.position.copy(u.rest); c.rotation.set(0, 0, 0); continue; }
      // higher pieces go first when falling, lower first when rising
      const order = (u.tier - from) / Math.max(1, n - from), st = oc.mode === 'rise' ? order * .45 : (1 - order) * .45;
      let q = clamp((k - st) / .55); q = oc.mode === 'rise' ? 1 - ease(1 - q) : q * q;
      const fall = (u.rest.y - hb * .3) * q, out = (4 + u.tier * .8) * q, lr = lcg(u.seed + 5);
      c.position.set(u.rest.x + u.dir.x * out + (lr() - .5) * 3 * q, u.rest.y - fall + Math.sin(Math.PI * Math.min(1, q * 1.2)) * 2, u.rest.z + u.dir.z * out + (lr() - .5) * 3 * q);
      c.rotation.set((lr() - .5) * 1.6 * q + u.dir.z * .9 * q, (lr() - .5) * .8 * q, (lr() - .5) * 1.4 * q - u.dir.x * .9 * q);
    }
    const dk = oc.dust ?? 1, amt = k > 0 && k < 1 ? Math.sin(Math.PI * k) : (k >= 1 && oc.mode !== 'rise' ? .35 : 0);
    dust.forEach(s => { const u = s.userData, ph = clamp(k * 1.3 - u.s0 * .3); s.visible = amt * dk > .01; s.material.opacity = .6 * amt * dk * (.5 + .5 * u.r);
      const r = 4 + 16 * ph * u.r + 6, sz = 8 + 22 * ph; s.scale.set(sz, sz, 1); s.position.set(Math.cos(u.a) * r, hb * .4 + u.y * (h * .5) * (1 - ph * .6), Math.sin(u.a) * r); });
  };
  G.collapse(0, 0);
  return G;
}

// ---------- the vimana ----------
function kvVimana(parent, o = {}) {
  const G = new THREE.Group(); G.position.set(...(o.pos || [0, 0, 0])); G.rotation.y = o.rot || 0; parent.add(G);
  const s = o.s ?? 10, h = o.h ?? 18, n = o.tiers ?? 3, gold = o.gold ? (o.goldMat || KV_MAT.gold) : null;
  const wallM = gold || kvTriMat('stone', [3.2, 2.6]), M = gold || KV_MAT.stucco, P = kvBatch();
  const hw = h * .34, th = (h * .66 - s * .55) / n;
  P.put(gold || KV_MAT.stone, KV_GEO.box, 0, 0, 0, s + 1.2, .9, s + 1.2); P.put(gold || KV_MAT.stone, KV_GEO.box, 0, .9, 0, s + .6, .5, s + .6);   // the plinth
  P.put(wallM, KV_GEO.box, 0, 1.4, 0, s, hw - 1.4, s);                                                         // the sanctum's wall
  // pilasters and the central projection (bhadra) on each side
  for (let q = 0; q < 4; q++) { const ry = q * Math.PI / 2, c = Math.cos(ry), sn = Math.sin(ry);
    P.put(wallM, KV_GEO.box, c * (s / 2 + .2), 1.4, -sn * (s / 2 + .2), c ? .5 : s * .36, hw - 1.4, c ? s * .36 : .5);
    for (const v of [-.42, .42]) P.put(wallM, KV_GEO.box, c * (s / 2 + .12) - sn * v * s, 1.4, -sn * (s / 2 + .12) - c * v * s, c ? .3 : .5, hw - 1.4, c ? .5 : .3); }
  P.put(M, KV_GEO.box, 0, hw, 0, s + 1.2, .5, s + 1.2);                                                         // the cornice
  kvHara(P, M, s + .6, s + .6, hw + .5, Math.min(1.6, s * .16), gold);
  // the stepped tiers
  let y = hw + .5;
  for (let i = 0; i < n; i++) { const k = 1 - (i + 1) / (n + 1), ts = s * lerp(.86, .5, i / Math.max(1, n - 1));
    P.put(M, KV_GEO.box, 0, y, 0, ts, th * .8, ts); P.put(M, KV_GEO.box, 0, y + th * .8, 0, ts + .6, th * .12, ts + .6);
    kvHara(P, M, ts, ts, y + th * .92, Math.min(1.3, ts * .17), gold); y += th; void k; }
  // the neck, the shikhara (a square dome with a gable on each face) and the kalasha
  const gs = s * .34; P.put(M, KV_GEO.box, 0, y, 0, gs, s * .12, gs);
  P.put(M, KV_GEO.dome, 0, y + s * .12, 0, gs * 1.5, s * .32, gs * 1.5);
  for (let q = 0; q < 4; q++) { const ry = q * Math.PI / 2; P.put(M, KV_GEO.arch, Math.cos(ry) * gs * .62, y + s * .1, -Math.sin(ry) * gs * .62, gs * .7, gs * .7, 2.5, ry + Math.PI / 2); }
  P.put(KV_MAT.gold, KV_GEO.kalash, 0, y + s * .42, 0, gs * .32, s * .26, gs * .32);
  P.build(G); G.top = y + s * .68; G.s = s;
  return G;
}

// ---------- the prakara ----------
function kvWall(parent, o = {}) {
  const P = kvBatch(), h = o.h ?? 8.5, th = o.th ?? 2.2, tw = o.tile ?? 9, wm = o.carved === false ? KV_MAT.stone : kvTriMat('wall', [tw, tw * h * .82 / 9], { oy: (o.y ?? 0) + h * .1, col: '#F0E6D2' });
  const sides = [[o.x1, o.z0, o.x1, o.z1], [o.x0, o.z1, o.x1, o.z1], [o.x0, o.z0, o.x0, o.z1], [o.x0, o.z0, o.x1, o.z0]];   // east, south, west, north
  sides.forEach(([ax, az, bx, bz], si) => {
    const along = az === bz, L = along ? bx - ax : bz - az, gaps = (o.gaps || []).filter(g => g[0] === si).map(g => [g[1] - g[2] / 2, g[1] + g[2] / 2]).sort((a, b) => a[0] - b[0]);
    let cur = along ? ax : az; const segs = [];
    for (const [g0, g1] of gaps) { segs.push([cur, g0]); cur = g1; } segs.push([cur, along ? bx : bz]);
    for (const [s0, s1] of segs) { if (s1 - s0 < .2) continue; const m = (s0 + s1) / 2, len = s1 - s0 + (si % 2 ? th : 0);
      const x = along ? m : ax, z = along ? az : m;
      P.put(KV_MAT.stone, KV_GEO.box, x, o.y ?? 0, z, along ? len : th + .8, h * .1, along ? th + .8 : len);
      P.put(wm, KV_GEO.box, x, (o.y ?? 0) + h * .1, z, along ? len : th, h * .8, along ? th : len);
      P.put(KV_MAT.stone, KV_GEO.box, x, (o.y ?? 0) + h * .9, z, along ? len : th + .5, h * .1, along ? th + .5 : len);
      // a row of small merlons on the coping
      const nm = Math.floor(len / 2.4); for (let i = 0; i < nm; i++) { const v = s0 + (i + .5) * (s1 - s0) / nm; P.put(KV_MAT.stone, KV_GEO.box, along ? v : ax, (o.y ?? 0) + h, along ? az : v, .9, .6, .9); }
    }
  });
  return P.build(parent);
}

// ---------- mandapas and cloisters ----------
function kvMandapa(parent, o = {}) {
  const G = new THREE.Group(); G.position.set(...(o.pos || [0, 0, 0])); G.rotation.y = o.rot || 0; parent.add(G);
  const w = o.w ?? 16, d = o.d ?? 12, h = o.h ?? 5, cols = o.cols ?? 5, rows = o.rows ?? 4, pm = kvTriMat('pillar', [1.2, h]), P = kvBatch(), M = o.mat || KV_MAT.stone;
  P.put(M, KV_GEO.box, 0, 0, 0, w + 1, 1, d + 1); P.put(M, KV_GEO.box, 0, 1, 0, w + .4, .3, d + .4);
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const x = (i / (cols - 1) - .5) * (w - 1), z = (j / (rows - 1) - .5) * (d - 1); P.put(pm, KV_GEO.box, x, 1.3, z, .7, h - 1.3, .7); }
  P.put(M, KV_GEO.box, 0, h, 0, w + 1.6, .55, d + 1.6);                              // the roof slab, the eaves
  P.put(M, KV_GEO.box, 0, h + .55, 0, w + .6, .5, d + .6);
  if (o.walls) for (const sz of [1, -1]) P.put(kvTriMat('stone', [3, h * .9]), KV_GEO.box, 0, 1.3, sz * (d / 2 - .3), w * o.walls, h - 1.3, .6);
  if (o.hara !== false) kvHara(P, o.haraMat || KV_MAT.stucco, w + .2, d + .2, h + 1.05, Math.min(1.3, w * .09), null);
  P.build(G); G.top = h + 2.2;
  return G;
}
function kvCloister(parent, o = {}) {
  const P = kvBatch(), dp = o.depth ?? 5, h = o.h ?? 4.2, pm = kvTriMat('pillar', [1.2, h]), y0 = o.y ?? 0;
  const run = (ax, az, bx, bz, nx, nz) => {
    const L = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.round(L / 3.2)), along = az === bz;
    for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(ax, bx, u) + nx * dp, z = lerp(az, bz, u) + nz * dp; if (o.skip && o.skip(x, z)) continue; P.put(pm, KV_GEO.box, x, y0 + .6, z, .6, h - .6, .6); }
    const mx = (ax + bx) / 2 + nx * dp / 2, mz = (az + bz) / 2 + nz * dp / 2;
    P.put(KV_MAT.stone, KV_GEO.box, mx, y0, mz, along ? L : dp + .6, .6, along ? dp + .6 : L);
    P.put(KV_MAT.stone, KV_GEO.box, mx, y0 + h, mz, along ? L + .4 : dp + 1.4, .5, along ? dp + 1.4 : L + .4);
  };
  const { x0, x1, z0, z1 } = o;
  run(x0, z0, x1, z0, 0, 1); run(x0, z1, x1, z1, 0, -1); run(x0, z0, x0, z1, 1, 0); run(x1, z0, x1, z1, -1, 0);
  return P.build(parent);
}
