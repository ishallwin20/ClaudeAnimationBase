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
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = .55; c.globalCompositeOperation = 'overlay';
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

// ---------- Shantakaram: Vishnu on Shesha ----------
const EK_CLOTH_N = 12, EK_LOTUS_N = 10;
function ekVishnuScene(c, t, o = {}) {
  const L = o.len || 15, LP = TAU / L, wake = o.wake ?? 1, e = easeOut(wake), n = k => ekPer(L, k), top = o.top || 0;
  const looped = (t, draw) => { const u = t / L; draw(t, 1 - u); draw(t - L, u); };
  ptDraw(c, ptLayer('ek_sea' + top, [0, top, PT_W, PT_H - top], c2 => ekSea(c2, top), { seed: 5 }));
  // the water: glints drifting along the swells, and rings spreading from the coils
  looped(t, (tt, k) => {
    for (let i = 0; i < 46; i++) {
      const h = hash(i * 3.1), yy = EK_HZ + 20 + Math.pow(hash(i * 5.7), 1.3) * (PT_H - EK_HZ - 40), sp = 8 + h * 14;
      const x = ((hash(i) * 1300 + tt * sp) % 1300 + 1300) % 1300 - 110, a = (.25 + .35 * Math.pow(.5 + .5 * Math.sin(tt * (.8 + h) + i), 3)) * k;
      limb(c, [[x - 18 - h * 20, yy], [x, yy - 1], [x + 18 + h * 20, yy]], [1, 2.4, 1], `rgba(255,252,240,${a})`, false);
    }
  });
  for (let i = 0; i < 3; i++) {
    const q = frac(t / L * n(2) + i / 3), rx = 470 + q * 160, ry = 74 + q * 30;
    c.save(); c.strokeStyle = `rgba(255,255,250,${.32 * (1 - q) * Math.min(1, q * 6)})`; c.lineWidth = 3;
    c.beginPath(); c.ellipse(590, 1612, rx, ry, 0, 0, Math.PI); c.stroke(); c.restore();
  }
  // two egrets crossing the dawn sky
  for (let i = 0; i < (o.birds === false ? 0 : 2); i++) {
    const q = frac(t / L + i * .5), x = -120 + q * 1340, y = 760 + i * 70 - Math.sin(q * Math.PI) * 50 + (top < 0 ? -200 * i : 0), fl = Math.sin(t * TAU * n(22) / L + i * 2);
    c.save(); c.translate(x, y); c.scale(1.3 - i * .35, 1.3 - i * .35);
    c.fillStyle = 'rgba(250,246,238,.92)'; c.strokeStyle = 'rgba(120,96,80,.5)'; c.lineWidth = 1.2;
    const wing = sd => { c.beginPath(); c.moveTo(-6, 0); c.quadraticCurveTo(-20, sd * (14 + fl * 22) - 10, -46, sd * (6 + fl * 28) - 14); c.quadraticCurveTo(-24, sd * 6 - 2, 8, 2); c.closePath(); c.fill(); c.stroke(); };
    wing(-1); ellipse(c, 0, 0, 24, 6, 'rgba(250,246,238,.95)'); limb(c, [[20, -2], [30, -10], [38, -8]], [5, 4, 3], 'rgba(250,246,238,.95)'); limb(c, [[38, -8], [50, -6]], [2.4, 1], '#E0A030', false); limb(c, [[-22, 2], [-46, 6]], [2, 1.5], '#3A2A20', false);
    wing(1); c.restore();
  }
  // the hoods, swaying a little about the neck
  const sway = Math.sin(t * n(1) * LP) * .012 + Math.sin(t * n(3) * LP + 1) * .004;
  c.save(); c.translate(...EK_NECK); c.rotate(sway); c.translate(-EK_NECK[0], -EK_NECK[1]);
  ptDraw(c, ptLayer('ek_hood', EK_HOOD_BOX, ekHood, { alpha: true, seed: 21, brushes: PT_BRUSHES.slice(1) }));
  // now and then a head flicks its tongue
  [[3, .14], [1, .47], [5, .8]].forEach(([i, at]) => {
    const q = frac(t / L - at), fk = q < .03 ? Math.sin(q / .03 * Math.PI) : 0, tip = EK_HOOD_TIPS[i];
    if (fk <= 0 || !tip) return;
    const [mx, my, a] = tip, len = 30 * fk, wig = Math.sin(t * 80) * 3;
    c.save(); c.translate(mx, my); c.rotate(a + Math.PI); c.strokeStyle = '#B81E2A'; c.lineCap = 'round'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(wig, len * .6, 0, len); c.stroke();
    c.lineWidth = 2; c.beginPath(); c.moveTo(0, len); c.lineTo(-6, len + 8 * fk); c.moveTo(0, len); c.lineTo(6, len + 8 * fk); c.stroke(); c.restore();
  });
  c.restore();
  // his halo: a disc of dawn light behind his head over the hoods, a gold rim glowing round it, breathing
  const br = .5 + .5 * Math.sin(t * n(2) * LP), [hx, hy] = EK_HALO, HR = EK_HALO_R * lerp(.85, 1, e);
  glow(c, hx, hy, HR * 2.2, '#FFC870', (.35 + .12 * br) * lerp(.3, 1, e), 'screen');
  c.save(); c.globalAlpha = lerp(.5, 1, e);
  c.fillStyle = ptRad(c, hx, hy, 0, HR, [[0, '#FFFBEA'], [.55, '#FFF0C4'], [.85, '#FFD884'], [1, '#F6B24A']]);
  c.beginPath(); c.arc(hx, hy, HR, 0, TAU); c.fill(); c.restore();
  c.save(); c.globalCompositeOperation = 'screen'; c.strokeStyle = `rgba(255,170,70,${(.75 + .25 * br) * e})`; c.lineWidth = 6; c.shadowColor = 'rgba(255,140,40,1)'; c.shadowBlur = 26 + 10 * br;
  c.beginPath(); c.arc(hx, hy, HR, 0, TAU); c.stroke(); c.stroke(); c.restore();
  // the lotus from his navel (behind his arm), swaying; it opens on wake
  const kl = Math.floor(t / L * n(1) * EK_LOTUS_N) % EK_LOTUS_N, bl = wake >= 1 ? 1 : Math.round(easeOut(seg(wake, .3, 1)) * 5) / 5;
  ptDraw(c, ptLayer('ek_lotus' + kl + ':' + bl, EK_LOTUS_BOX, ekNavel(kl / EK_LOTUS_N, bl), { alpha: true, seed: 25, brushes: PT_BRUSHES.slice(2) }));
  glow(c, EK_LOTUS[0], EK_LOTUS[1] - 10, 110, '#FFC8DA', (.25 + .1 * br) * bl, 'screen');
  const hero = ptLayer('ek_bed', EK_BED_BOX, ekBed, { alpha: true, seed: 17, brushes: PT_BRUSHES.slice(1), k: (o.k || 1) * 2, fine: EK_BED_FINE, keep: EK_BED_KEEP });
  ptDraw(c, hero);
  const rim = ptRim(hero, { dx: -3, dy: -5, col: '#FFE6B0', blur: 6, key: 'ekv' });
  ptDraw(c, rim, (.45 + .15 * br) * lerp(.2, 1, e), 'screen');
  // lotus pads in front, bobbing
  EK_PADS.forEach((p, i) => {
    const dy = Math.sin(t * n(2) * LP + i * 1.9) * 4, dr = Math.sin(t * n(1) * LP + i) * .02;
    c.save(); c.translate(p[0], p[1] + dy); c.rotate(dr); c.translate(-p[0], -p[1]);
    ptDraw(c, ptLayer('ek_pad' + i, [p[0] - 200 * p[2], p[1] - 140 * p[2], 360 * p[2], 220 * p[2]], ekPad(i), { alpha: true, seed: 31 + i, brushes: PT_BRUSHES.slice(2) }));
    c.restore();
  });
  // motes of gold light, sparkles on his rim
  looped(t, (tt, k) => motes(c, { n: 40, seed: 4, box: [40, 700 + top * .5, 1040, 1500], r: 2.8, col: '#FFE2A0', a: .6 * k * e, vx: 6, vy: -9, t: tt }));
  rim.pts.forEach(([x, y], i) => {
    const rate = Math.max(1, Math.round((.3 + hash(i) * .4) * L)) / L, q = frac(t * rate + hash(i + 9));
    twinkle(c, x, y, 8 + hash(i + 3) * 7, Math.pow(Math.max(0, Math.sin(q * Math.PI)), 6) * .45 * e, '#FFF4D0');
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
    } else ekVerse(c, ...ekPadaAt(t, DUR, EK_PADA), 490);
    text(c, '@therishikatha', 540, 1745, '500 26px Poppins', 'rgba(255,255,255,.55)', { spacing: 1 });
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
