// dhoop_sets.js: what ad 133 adds to ad 132's table (agar_sets.js, tableWorld3()). Units metres, y up.
//   x .17   Ganga Sutra's cow-dung dhoop stick, lit, on a white clay stand with their logo printed round its side
//           (next to the agarbatti at x 0, so the two stand side by side)
//   x -1.2  a clump of bamboo canes that grow (vamsha, the family line)
//   x 3.75  a Vedic fire altar: a brick kunda with samidha sticks, its ground smeared with gomaya (cow dung) that spreads
//   dhoopWorld(TW): builds these into TW.scene and returns the controls; TW.xray(k) turns the agarbatti's paste to glass.

const DH = [.17, 0, .03];          // the dhoop stand's foot
const DH_H = .118, DH_STAND = .016; // the stick's length, the stand's height
const DH_TIP = [DH[0], DH_STAND + DH_H + .003, DH[2]];
const VD = [3.75, 0, 0];            // the fire altar
const BAMB = [-1.2, 0, -.05];       // the bamboo grove

function dhoopWorld(TW) {
  const scene = TW.scene;
  // ---------- the dhoop stick and its stand ----------
  const H = new THREE.Group(); H.position.set(...DH); scene.add(H);
  // the stand's side: the logo drawn onto a canvas texture once the image has loaded (see ready())
  const S = 1400, SH = 160, cv = document.createElement('canvas'); cv.width = S; cv.height = SH;
  const sideTex = new THREE.CanvasTexture(cv); sideTex.colorSpace = THREE.SRGBColorSpace; sideTex.anisotropy = 8;
  const clayW = '#ECE6DA';
  const drawSide = () => {
    const g = cv.getContext('2d'); g.fillStyle = clayW; g.fillRect(0, 0, S, SH);
    const r = lcg(7); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${r() < .5 ? '150,140,120' : '255,255,255'},${.08 + r() * .12})`; g.fillRect(r() * S, r() * SH, 2, 2); }
    const img = PICS.gsLogo; if (!img || !img.naturalWidth) return false;
    const h = SH * .86, w = h * img.naturalWidth / img.naturalHeight;
    [.5, 0, 1].forEach(u => g.drawImage(img, u * S - w / 2, (SH - h) / 2, w, h));   // front (u .5) and back (the seam)
    sideTex.needsUpdate = true; return true;
  };
  let drawn = drawSide();
  const sideM = new THREE.MeshStandardMaterial({ map: sideTex, roughness: .85 });
  const topM = new THREE.MeshStandardMaterial({ map: speckTex('dh_clay', clayW, ['#D4CCBC', '#FFFFFF', '#C8BEAA'], 4000), roughness: .9 });
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(.021, .023, DH_STAND, 64, 1), [sideM, topM, topM]);
  stand.position.set(0, DH_STAND / 2, 0); stand.castShadow = stand.receiveShadow = true; H.add(stand);
  mesh3(H, new THREE.TorusGeometry(.021, .0012, 8, 64), topM, [0, DH_STAND, 0], { rot: [Math.PI / 2, 0, 0] });
  // the stick: cow dung, ghee, herbs and flower premix (flecks of marigold and rose), no core
  const dungM = new THREE.MeshStandardMaterial({ map: speckTex('dh_dung', '#5E4632', ['#3A2A1C', '#7A5E44', '#4A3826', '#C8781E', '#8A3A3A', '#6A5A3A', '#2A1E14'], 14000).rep(1, 6), roughness: 1 });
  const stick = mesh3(H, new THREE.CylinderGeometry(.0034, .0037, DH_H, 20, 8), dungM, [0, DH_STAND + DH_H / 2, 0]);
  const tipM = new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 1.6, .35) });
  mesh3(H, new THREE.CylinderGeometry(.0035, .0035, .004, 18), tipM, [0, DH_STAND + DH_H - .002, 0], { cast: false });
  mesh3(H, new THREE.CylinderGeometry(.0024, .0034, .007, 18), new THREE.MeshStandardMaterial({ color: '#A8A29A', roughness: 1 }), [0, DH_STAND + DH_H + .003, 0]);
  const tipHalo = glow3(H, [0, DH_STAND + DH_H, 0], .018, '#FF8A3A', .6);
  // a little heap of ash on the stand
  mesh3(H, lump3(.004, 300, { sy: .35, jag: .3 }), new THREE.MeshStandardMaterial({ color: '#B8B2AA', roughness: 1 }), [.009, DH_STAND + .001, .006]);

  // ---------- the Vedic fire altar ----------
  const V = new THREE.Group(); V.position.set(...VD); scene.add(V);
  const brickM = stone3({ col: '#8A5A42', rows: 3, cols: 4, speck: 1.2, mottle: .7, seed: 9, rep: [1, 1], bumpK: 1 });
  const K = .08, T = .016, HK = .032;
  [[0, -K / 2, K + T, T], [0, K / 2, K + T, T], [-K / 2, 0, T, K], [K / 2, 0, T, K]].forEach(([x, z, w, d]) => block3(V, w, HK, d, brickM, [x, HK / 2, z]));
  // the gomaya on the ground round it: a disc that spreads (smear 0..1)
  const smearTex = tex3('dh_gomaya', 512, 512, (g) => {
    g.fillStyle = '#4A4630'; g.fillRect(0, 0, 512, 512); const r = lcg(23);
    for (let i = 0; i < 420; i++) { const rr = 30 + r() * 230, a0 = r() * TAU, cx = 256 + (r() - .5) * 90, cy = 256 + (r() - .5) * 90; g.strokeStyle = `rgba(${r() < .55 ? '34,32,18' : '92,86,56'},${.2 + r() * .3})`; g.lineWidth = 6 + r() * 18; g.beginPath(); g.arc(cx, cy, rr, a0, a0 + .3 + r() * .8); g.stroke(); }
    const e = g.createRadialGradient(256, 256, 200, 256, 256, 256); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(30,28,16,.6)'); g.fillStyle = e; g.fillRect(0, 0, 512, 512);
  });
  const smearM = new THREE.MeshStandardMaterial({ map: smearTex, roughness: .85, transparent: true, alphaMap: tex3('dh_gomaya_a', 256, 256, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); const e = g.createRadialGradient(128, 128, 100, 128, 128, 128); e.addColorStop(0, '#FFF'); e.addColorStop(.85, '#FFF'); e.addColorStop(1, '#000'); g.fillStyle = e; g.fillRect(0, 0, 256, 256); }), color: '#FFFFFF', polygonOffset: true, polygonOffsetFactor: -2 });
  const smear = mesh3(V, new THREE.CircleGeometry(.13, 64), smearM, [0, .0008, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  // the floor inside the kunda, the samidha sticks, coals that light
  mesh3(V, new THREE.PlaneGeometry(K, K), smearM, [0, .002, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  const woodM = new THREE.MeshStandardMaterial({ map: fibreTex('dh_samidh', '#7A5A3A', '#3A2818', 80).rep(1, 2), roughness: .85 });
  const rs = lcg(15);
  for (let i = 0; i < 9; i++) { const a = (i % 2 ? Math.PI / 2 : 0) + (rs() - .5) * .3; mesh3(V, new THREE.CylinderGeometry(.0035, .0035, .085, 8), woodM, [(rs() - .5) * .03, .008 + Math.floor(i / 2) * .006, (rs() - .5) * .03], { rot: [Math.PI / 2, a, 0] }); }
  const fireM = new THREE.MeshStandardMaterial({ color: '#1A1412', roughness: .95, emissive: '#FFFFFF', emissiveMap: crackTex().rep(2, 2), emissiveIntensity: 0 });
  for (let i = 0; i < 6; i++) mesh3(V, lump3(.008, 320 + i, { sy: .6 }), fireM, [Math.cos(i * 1.1) * .02, .03, Math.sin(i * 1.1) * .02]);
  const fireHalo = glow3(V, [0, .05, 0], .16, '#FF7A2A', 0);

  // ---------- a bamboo grove (vamsha): canes in a clump that grow ----------
  const BG = new THREE.Group(); BG.position.set(...BAMB); scene.add(BG);
  const caneM = new THREE.MeshStandardMaterial({ map: fibreTex('dh_cane', '#8EA43E', '#4E6A1E', 90).rep(1, 1), roughness: .45, color: '#FFFFFF' });
  const nodeM = new THREE.MeshStandardMaterial({ color: '#B8B060', roughness: .5 });
  const leafM = new THREE.MeshStandardMaterial({ color: '#5E8A2A', roughness: .6, side: THREE.DoubleSide });
  const leafG = (() => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(.007, .02, 0, .065); sh.quadraticCurveTo(-.007, .02, 0, 0); return new THREE.ShapeGeometry(sh, 6); })();
  const canes = [], rb = lcg(57);
  for (let i = 0; i < 11; i++) {
    const a = rb() * TAU, d = Math.sqrt(rb()) * .07, h = .26 + rb() * .3, r = .0055 + rb() * .004, g = new THREE.Group();
    g.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); g.rotation.set((rb() - .5) * .12, rb() * 3, (rb() - .5) * .12); BG.add(g);
    mesh3(g, new THREE.CylinderGeometry(r * .9, r, h, 14), caneM, [0, h / 2, 0]);
    for (let y = .03 + rb() * .02; y < h; y += .045 + rb() * .015) mesh3(g, new THREE.TorusGeometry(r * 1.02, r * .14, 6, 18), nodeM, [0, y, 0], { rot: [Math.PI / 2, 0, 0], cast: false });
    for (let k = 0; k < 4; k++) { const y = h * (.6 + .4 * rb()); mesh3(g, leafG, leafM, [0, y, 0], { rot: [rb() * .8 - .4 + .9, rb() * TAU, rb() - .5], cast: false }); }
    canes.push({ g, h, delay: rb() * .35 });
  }
  mesh3(BG, new THREE.CircleGeometry(.12, 40), new THREE.MeshStandardMaterial({ map: speckTex('dh_soil', '#3A2A1C', ['#2A1E14', '#4E3A28', '#5A4A30']), roughness: 1 }), [0, .0008, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });

  scene.updateMatrixWorld(true);
  const D = { H, V, BG, stand, stick, smear, fireM, fireHalo, tipM, tipHalo };
  // per frame: the dhoop burns; smear (0..1) spreads the gomaya; fire (0..1) lights the altar
  D.set = (t, o = {}) => {
    if (!drawn) drawn = drawSide();
    const fl = (s) => .85 + .15 * Math.sin(t * 13 + s) * Math.sin(t * 7.3 + s * 2) + .05 * Math.sin(t * 31 + s);
    H.visible = o.dhoop ?? true; V.visible = o.vedi ?? false; BG.visible = o.grove ?? false;
    if (BG.visible) canes.forEach(({ g, delay }) => { const k = Math.max(.02, clamp(((o.grow ?? 1) - delay) / (1 - delay))); g.scale.set(1, k, 1); });
    tipM.color.setRGB(5 * fl(3), 1.6 * fl(3), .35); tipHalo.material.opacity = .55 * fl(4);
    const sk = Math.max(.001, o.smear ?? 1); smear.scale.set(sk, sk, 1);
    fireM.emissiveIntensity = 2.4 * (o.fire ?? 0) * fl(5); fireHalo.material.opacity = .45 * (o.fire ?? 0) * fl(6);
  };
  return D;
}
// the agarbatti's paste turned to glass (k 0..1): the bamboo core shows through
function xray3(TW, k) {
  // the paste hides and a faint glass shell takes its place (a transparent paste fights the lens's depth passes)
  if (!TW.ghost) TW.ghost = mesh3(TW.A, new THREE.CylinderGeometry(.0027, .0029, .155, 24), new THREE.MeshBasicMaterial({ color: '#5AA8E0', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), [0, .1375, 0], { cast: false, receive: false });
  TW.coat.visible = k < .5; TW.ghost.visible = k > 0; TW.ghost.material.opacity = .22 * k;
  const b = TW.A.children[1].material; b.emissive.set('#FFB040'); b.emissiveIntensity = .2 * k;   // the bamboo core glows a little
}
