// ekadashi.js: two Ekadashi cinemagraphs in the Painterly style (designs in ek_cast.js). Seamless loops; the page picks
// one with window.EK_SCENE ('vishnu' on studio.html, 'tulsi' on tulsi.html). Each scene is a function (c, t, o) with
// o.len (the loop), o.wake (0..1: a wallpaper's wake-up; 1 in the reel) and o.top (the sky's top: 0 in a reel, negative
// in a taller wallpaper), so the wallpapers can call it too.
// The look: flat illustration on handmade paper (the owner's pick, after an Instagram example): the clean designs are
// shown as they are (no brush-stroke pass) and a paper texture is laid over the frame. ?painted brings the strokes back.
const EK_FLAT = !location.search.includes('painted'), EK_COVER = location.search.includes('cover');
if (EK_FLAT) PT.raw = true;
let EK_PAPER = null;
function ekPaper() {   // a mid-grey sheet (neutral under 'overlay'): fine tooth, long laid fibres, a soft mottle
  const w = 1080, h = 1080, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const q = cv.getContext('2d'), r = lcg(17);
  q.fillStyle = '#808080'; q.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, rr = 30 + r() * 120; q.fillStyle = `rgba(${r() < .5 ? 255 : 0},${r() < .5 ? 255 : 0},${r() < .5 ? 255 : 0},0)`; q.globalAlpha = .04; ellipse(q, x, y, rr, rr * .6, r() < .5 ? '#FFFFFF' : '#000000'); }
  q.globalAlpha = 1;
  for (let i = 0; i < 900; i++) { const y = r() * h, x = r() * w, l = 40 + r() * 260, a = .05 + r() * .09; q.strokeStyle = r() < .55 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; q.lineWidth = .8 + r() * 1.4; q.beginPath(); q.moveTo(x, y); q.bezierCurveTo(x + l * .3, y + (r() - .5) * 3, x + l * .7, y + (r() - .5) * 3, x + l, y + (r() - .5) * 2); q.stroke(); }
  const im = q.getImageData(0, 0, w, h); for (let i = 0; i < im.data.length; i += 4) { const v = (r() - .5) * 26; im.data[i] += v; im.data[i + 1] += v; im.data[i + 2] += v; } q.putImageData(im, 0, 0);
  return cv;
}
LOOK.finish = (c) => {
  if (!EK_FLAT) return;
  EK_PAPER = EK_PAPER || ekPaper();
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = window.EK_SCENE === 'tulsi' ? .55 : .22; c.globalCompositeOperation = 'overlay';
  c.fillStyle = c.createPattern(EK_PAPER, 'repeat'); c.fillRect(0, 0, W, H);
};

const EK_PADA = [   // Shantakaram, the dhyana shloka of Vishnu, a pada at a time
  ['शान्ताकारं भुजगशयनं', 'पद्मनाभं सुरेशं'],
  ['विश्वाधारं गगनसदृशं', 'मेघवर्णं शुभाङ्गम्'],
  ['लक्ष्मीकान्तं कमलनयनं', 'योगिभिर्ध्यानगम्यम्'],
  ['वन्दे विष्णुं भवभयहरं', 'सर्वलोकैकनाथम्'],
];
const ekPer = (L, k) => Math.max(1, Math.round(k * L / 15));   // k cycles per 15 s, rounded to whole cycles of the loop

// which pada is up at t, and how much: each fades in over x and out over x; the clock runs x ahead, so frame 0 holds the
// first pada fully up and it fades in over the loop's last x seconds (seamless)
function ekPadaAt(t, L, list, x = .5) {
  const P = L / list.length, s = frac((t + x) / L) * L, i = Math.min(list.length - 1, Math.floor(s / P)), q = s - i * P;
  return [list[i], clamp(Math.min(q / x, (P - q) / x))];
}
// a verse in two lines (lines, a: from ekPadaAt), its first line centred at y
function ekVerse(c, lines, a, y, o = {}) {
  if (a <= 0) return;
  const col = o.col || '#5A1E1A', size = o.size || 54, gap = o.gap || 74;
  c.save(); c.globalAlpha = a;
  if (o.scrim) { c.save(); c.translate(540, y + gap / 2); c.scale(1, .3); glow(c, 0, 0, 520, o.scrim, .55, 'source-over'); c.restore(); }
  lines.forEach((s, i) => {
    const txt = i === 0 ? '॥ ' + s : s + ' ॥';
    text(c, txt, 540, y + i * gap, `${size}px "Tiro Devanagari Sanskrit"`, col, { maxW: 900, glow: o.glow });
  });
  c.restore();
}

// ---------- Shantakaram: Vishnu on Shesha (the Pothi style, po_cast.js) ----------
const EK_LOTUS_N = 10, EK_SPRIG_N = 12;
// the sprigs at the corners: a few poses, cached
function ekSprigs(top, ph) {
  return (c) => {
    const s = Math.sin(ph * TAU);
    poSprig(c, 60, top - 10, 300, .25, { sway: .08 * s, seed: 3, buds: true, bud: '#6A5C9C', leafLen: 22 });
    poSprig(c, 120, top - 10, 200, -.15, { sway: -.06 * s, seed: 5, buds: true, bud: '#7A6AAA', leafLen: 18, n: 9 });
    poSprig(c, 1000, top - 10, 360, -.2, { sway: -.07 * s, seed: 8, buds: true, bud: '#6A5C9C', leafLen: 24 });
    poSprig(c, 1050, 1530, 520, Math.PI + .12, { sway: .06 * s, seed: 11, leafLen: 40, n: 11, w: 4 });   // rising from the water
  };
}
function ekVishnuScene(c, t, o = {}) {
  const L = o.len || 15, LP = TAU / L, wake = o.wake ?? 1, e = easeOut(wake), n = k => ekPer(L, k), top = o.top || 0, A = PO_ANANTA;
  // the paper
  c.drawImage(poPaper(1080, 1920 - top, 3), 0, top);
  // sprigs in the corners, swaying
  const ks = Math.floor(t / L * n(1) * EK_SPRIG_N) % EK_SPRIG_N;
  ptDraw(c, ptLayer('ek_sprig' + top + ':' + ks, [0, top, PT_W, 1920 - top], ekSprigs(top, ks / EK_SPRIG_N), { alpha: true, seed: 3 }));
  // the group (hoods, halo, lotus, Vishnu on the coils) drawn larger about the waterline
  const GS = 1.16; c.save(); c.translate(560, 1592); c.scale(GS, GS); c.translate(-560, -1592);
  // the hoods, swaying a little about the neck
  const sway = Math.sin(t * n(1) * LP) * .01 + Math.sin(t * n(3) * LP + 1) * .003;
  c.save(); c.translate(...A.neck); c.rotate(sway); c.translate(-A.neck[0], -A.neck[1]);
  ptDraw(c, ptLayer('ek_hood', A.hoodBox, poAnantaHood, { alpha: true, seed: 21 }));
  [[3, .14], [1, .47], [5, .8]].forEach(([i, at]) => {   // now and then a head flicks its tongue
    const q = frac(t / L - at), fk = q < .03 ? Math.sin(q / .03 * Math.PI) : 0, tip = A.tips[i];
    if (fk <= 0 || !tip) return;
    const [mx, my, a] = tip, len = 26 * fk, wig = Math.sin(t * 80) * 3;
    c.save(); c.translate(mx, my); c.rotate(a + Math.PI); c.strokeStyle = '#8E2A30'; c.lineCap = 'round'; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(wig, len * .6, 0, len); c.stroke();
    c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, len); c.lineTo(-5, len + 7 * fk); c.moveTo(0, len); c.lineTo(5, len + 7 * fk); c.stroke(); c.restore();
  });
  c.restore();
  // the halo: a pale disc patterned with dots, a glowing saffron ring, breathing
  const br = .5 + .5 * Math.sin(t * n(2) * LP), [hx, hy] = A.halo, HR = A.haloR * lerp(.85, 1, e);
  c.save(); c.globalAlpha = lerp(.4, 1, e);
  c.fillStyle = ptRad(c, hx, hy, 0, HR, [[0, '#FFFDF4'], [.6, '#FBF3D8'], [1, '#F6DFA0']]); c.beginPath(); c.arc(hx, hy, HR, 0, TAU); c.fill();
  for (let ring = 0; ring < 3; ring++) { const rr = HR * (.5 + ring * .15), m = 14 + ring * 6; for (let k = 0; k < m; k++) { const a = k / m * TAU + ring * .3; ellipse(c, hx + Math.cos(a) * rr, hy + Math.sin(a) * rr, 4.5, 4.5, `rgba(214,214,120,${.35 - ring * .06})`); } }
  c.restore();
  glow(c, hx, hy, HR * 1.5, '#FF9A40', (.25 + .1 * br) * e, 'source-over');
  c.save(); c.strokeStyle = `rgba(232,104,40,${(.8 + .2 * br) * lerp(.3, 1, e)})`; c.lineWidth = 7; c.shadowColor = 'rgba(255,120,40,.9)'; c.shadowBlur = 22 + 10 * br;
  c.beginPath(); c.arc(hx, hy, HR, 0, TAU); c.stroke(); c.restore();
  c.save(); c.strokeStyle = `rgba(255,236,170,${.8 * e})`; c.lineWidth = 2; c.beginPath(); c.arc(hx, hy, HR - 6, 0, TAU); c.stroke(); c.restore();
  // the lotus from his navel; it opens on wake
  const kl = Math.floor(t / L * n(1) * EK_LOTUS_N) % EK_LOTUS_N, bl = wake >= 1 ? 1 : Math.round(easeOut(seg(wake, .3, 1)) * 5) / 5;
  ptDraw(c, ptLayer('ek_lotus' + kl + ':' + bl, A.lotusBox, poAnantaNavel(kl / EK_LOTUS_N, bl), { alpha: true, seed: 25 }));
  // Vishnu on the coils, then the water over the lowest coil
  ptDraw(c, ptLayer('ek_bed', A.bedBox, poAnantaBed, { alpha: true, seed: 17 }));
  c.restore();
  poWater(c, 1536, t, { len: L, h: 1920 - 1536 });
  for (let i = 0; i < 3; i++) {   // rings spreading from the coils
    const q = frac(t / L * n(2) + i / 3), rx = 480 + q * 160, ry = 16 + q * 14;
    c.save(); c.strokeStyle = `rgba(232,238,234,${.4 * (1 - q) * Math.min(1, q * 6)})`; c.lineWidth = 2.4;
    c.beginPath(); c.ellipse(566, 1544, rx, ry, 0, 0, Math.PI); c.stroke(); c.restore();
  }
  // lotus pads and flowers on the water, bobbing
  [[150, 1700, 1.1, .9], [880, 1660, 1, .6], [700, 1800, .8, 0], [300, 1830, .7, 1]].forEach(([x, y, s, f], i) => {
    const dy = Math.sin(t * n(2) * LP + i * 1.9) * 3;
    c.save(); c.translate(x, y + dy); c.scale(s, s);
    poPad(c, -40, 10, 90, 22, .04); poPad(c, 60, 24, 70, 16, -.05);
    if (f) { poLine(c, [[0, 10], [2, -20], [0, -46]], PO.leaf.dk, 4); poLotus(c, 0, -40, 44 * (.6 + .4 * f), f); }
    c.restore();
  });
}

// ---------- the reel ----------
if (window.EK_SCENE === 'vishnu') SHOTS.push({
  a: 0, b: DUR, draw(c, u, t) {
    ekVishnuScene(c, t, { len: DUR });
    // the verse, a pada at a time; frame 0 holds the first, already up
    if (EK_COVER) {   // the cover: a title in the 3:4 grid crop (y 240–1680) instead of the verse
      text(c, 'शान्ताकारं', 540, 430, '96px "Tiro Devanagari Sanskrit"', '#5A1E1A');
      text(c, 'Vishnu’s dhyana mantra', 540, 540, '42px Marcellus', '#7A3A22', { spacing: 2 });
      text(c, 'for Ekadashi', 540, 600, '500 34px Poppins', '#9A5A36', { spacing: 3 });
    } else ekVerse(c, ...ekPadaAt(t, DUR, EK_PADA), 470, { col: '#2A1C1A' });
    text(c, '@therishikatha', 540, 1745, '500 26px Poppins', 'rgba(240,244,240,.7)', { spacing: 1 });
  }
});

// ---------- Tulsi and the Shaligram ----------
const EK_TULSI_VERSE = [   // the eight names of Tulsi (Devi Bhagavatam 9.25)
  ['वृन्दा वृन्दावनी', 'विश्वपूजिता विश्वपावनी'],
  ['पुष्पसारा नन्दिनी च', 'तुलसी कृष्णजीवनी'],
];
const EK_PLANT_N = 12;
function ekFlame(c, x, y, t, s, i, a = 1) {
  if (a <= 0) return;
  const f = .82 + .18 * Math.sin(t * 13 + i * 2.3) + .08 * Math.sin(t * 29 + i), lean = Math.sin(t * 7 + i * 1.7) * 3;
  c.save(); c.globalAlpha = a;
  glow(c, x, y - 16 * s, 120 * s, '#FF9A3A', .32 * f, 'lighter');
  c.translate(x, y - 4 * s); c.scale(s, s * f);
  ptShape(c, `M -7 0 C -9 -12 -2 -24 ${lean} -36 C 3 -24 9 -12 7 0 C 4 5 -4 5 -7 0 Z`, ptLin(c, 0, 0, 0, -36, [[0, '#FFF4B8'], [.5, '#FFB040'], [1, 'rgba(255,90,20,.6)']]));
  c.restore();
  glow(c, x, y - 12 * s, 22 * s, '#FFF6D0', .6 * a, 'lighter');
}
function ekTulsiScene(c, t, o = {}) {
  const L = o.len || 15, LP = TAU / L, wake = o.wake ?? 1, e = easeOut(wake), n = k => ekPer(L, k), top = o.top || 0;
  const looped = (t, draw) => { const u = t / L; draw(t, 1 - u); draw(t - L, u); };
  ptDraw(c, ptLayer('ek_night' + top, [0, top, PT_W, PT_H - top], c2 => ekNight(c2, top), { seed: 5 }));
  // stars, faint in the dusk
  for (let i = 0; i < 60; i++) {
    const x = hash(i * 7.1) * 1080, y = top + hash(i * 3.3) * (560 - top), k = .5 + .5 * Math.sin(t * n(1 + (hash(i + 5) * 4 | 0)) * LP + i * 2.4);
    twinkle(c, x, y, 3 + hash(i) * 5, (.15 + .45 * Math.pow(k, 3)) * (y < 700 ? 1 : .3), '#F4EEFF');
  }
  // the moon breathing; her light trembling on the river
  const br = .5 + .5 * Math.sin(t * n(2) * LP);
  glow(c, ...EK_MOON, EK_MOON_R * 1.5, '#FFE0B0', (.18 + .08 * br) * lerp(.4, 1, e), 'screen');
  looped(t, (tt, k) => {
    for (let i = 0; i < 40; i++) {
      const h = hash(i * 2.3), y = EK_RIVER + 10 + Math.pow(hash(i * 4.1), 1.2) * (EK_STEP - EK_RIVER - 16), spread = 70 + (y - EK_RIVER) * .4;
      const x = 540 + (hash(i) - .5) * 2 * spread + Math.sin(tt * (1 + h) + i) * 10, a = (.3 + .5 * Math.pow(.5 + .5 * Math.sin(tt * (1.3 + h * 2) + i * 3), 4)) * k;
      limb(c, [[x - 14 - h * 26, y], [x + 14 + h * 26, y]], [1.2, 2.4], `rgba(255,236,200,${a})`, false);
    }
  });
  // mist drifting low over the river and the step
  looped(t, (tt, k) => {
    for (let i = 0; i < 9; i++) {
      const y = EK_RIVER - 20 + hash(i * 3) * 380, w = 260 + hash(i) * 260, x = ((hash(i * 7) * 1600 + tt * (10 + hash(i + 2) * 14)) % 1600) - 260;
      c.save(); c.translate(x, y); c.scale(1, .22); glow(c, 0, 0, w, '#C8A0C8', (.12 + .06 * hash(i + 4)) * k, 'screen'); c.restore();
    }
  });
  // the tulsi in the breeze, and her shrine
  const kp = Math.floor(t / L * n(2) * EK_PLANT_N) % EK_PLANT_N;
  const plant = ptLayer('ek_plant' + kp, EK_PLANT_BOX, ekPlant(kp / EK_PLANT_N), { alpha: true, seed: 41, brushes: PT_BRUSHES.slice(2), k: (o.k || 1) * 1.5 });
  ptDraw(c, plant);
  ptDraw(c, ptRim(plant, { dx: 0, dy: -4, col: '#FFE2B0', blur: 4, key: 'ekp' + kp, density: 0 }), .5 + .15 * br, 'screen');
  ptDraw(c, ptLayer('ek_shrine', EK_SHRINE_BOX, ekShrine, { alpha: true, seed: 43, brushes: PT_BRUSHES.slice(1), k: (o.k || 1) * 1.5, fine: [[...EK_STONE, 90], [EK_POT[0], EK_POT[1] + 50, 50]] }));
  // the diyas: lit one by one on wake
  EK_DIYAS.forEach(([x, y], i) => {
    const a = wake >= 1 ? 1 : easeOut(seg(wake, .15 + i * .15, .35 + i * .15));
    glow(c, x, y - 10, 200, '#FF9A40', .2 * a, 'lighter');
    ekFlame(c, x + 22, y - 12, t, 1.1, i, a);
  });
  // fireflies round her, petals now and then
  looped(t, (tt, k) => motes(c, { n: 22, seed: 9, box: [160, 640 + top * .3, 920, 1500], r: 3.4, col: '#FFE68A', a: .85 * k * e, vx: 4, vy: -6, t: tt }));
}

if (window.EK_SCENE === 'tulsi') SHOTS.push({
  a: 0, b: DUR, draw(c, u, t) {
    ekTulsiScene(c, t, { len: DUR });
    if (EK_COVER) {
      text(c, 'तुलसी', 540, 400, '104px "Tiro Devanagari Sanskrit"', '#FBEACB', { glow: ['rgba(255,190,120,.7)', 20] });
      text(c, 'The 8 names of Tulsi', 540, 510, '42px Marcellus', '#F4DDB8', { spacing: 2 });
    } else ekVerse(c, ...ekPadaAt(t, DUR, EK_TULSI_VERSE), 470, { col: '#FBEACB', glow: ['rgba(255,190,120,.6)', 16] });
    text(c, '@therishikatha', 540, 1860, '500 26px Poppins', 'rgba(255,255,255,.5)', { spacing: 1 });
  }
});
LOOK.bloom = .2; LOOK.vignette = .3; LOOK.grain = .04;
if (window.EK_SCENE === 'vishnu') { LOOK.bloom = .06; LOOK.vignette = .06; LOOK.grain = .03; }
