// vaishno_cover.js: the cover (cover.html = studio.html + this), a poster and not a frame of the film: the scene from blender/vaishno_cover.py
// (a clear-sky PNG) between a linen night sky with a gold sun and stitched gold clouds, and paper hills that carry the title. Title inside y 240–1680.
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0; LOOK.bloom = 0; LOOK.grain = 0; LOOK.vignette = 0;
PROJECT.fonts.push('900 120px "Cinzel Decorative"', '700 120px "Cinzel Decorative"');
const SCN = new Image(); SCN.src = 'out/vaishno_cover/scene_paint.png'; window.PRELOAD = () => SCN.decode();
const cv = (w, h, f) => { const k = document.createElement('canvas'); k.width = w; k.height = h; f(k.getContext('2d'), w, h); return k; };
const rnd01 = (s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; })(166);
// woven cloth: threads across and down, each a little lighter or darker
const LINEN = cv(1080, 1920, (g, w, h) => {
  g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 2) for (let x = -60 * rnd01(); x < w;) { const l = 30 + rnd01() * 150; g.fillStyle = `rgba(${rnd01() < .5 ? '255,255,255' : '0,0,0'},${rnd01() * .20})`; g.fillRect(x, y, l, 1.3); x += l; }
  for (let x = 0; x < w; x += 2) for (let y = -60 * rnd01(); y < h;) { const l = 30 + rnd01() * 150; g.fillStyle = `rgba(${rnd01() < .5 ? '255,255,255' : '0,0,0'},${rnd01() * .16})`; g.fillRect(x, y, 1.3, l); y += l; }
});
// beaten gold leaf: warm blotches and fine specks
const FOIL = cv(1080, 1920, (g, w, h) => {
  const q = g.createLinearGradient(0, 0, 90, 34); g.fillStyle = '#E9B955'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { const x = rnd01() * w, y = rnd01() * h, r = 2 + rnd01() * 13; g.fillStyle = ['rgba(255,236,170,.20)', 'rgba(176,112,30,.18)', 'rgba(255,214,120,.18)', 'rgba(140,84,20,.12)'][i % 4]; g.beginPath(); g.ellipse(x, y, r, r * (.3 + rnd01() * .5), rnd01() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 16000; i++) { g.fillStyle = rnd01() < .55 ? 'rgba(255,246,205,.55)' : 'rgba(110,62,12,.35)'; g.fillRect(rnd01() * w, rnd01() * h, 1.4, 1.4); }
});
const weave = (c, a) => { c.save(); c.globalCompositeOperation = 'overlay'; c.globalAlpha = a; c.drawImage(LINEN, 0, 0); c.restore(); };
// letters cut from the leaf: a dark edge below, a light edge above
function foilText(c, s, x, y, font, sp = 0, maxW = 990) {
  const L = cv(1080, 1920, g => { g.font = font; g.letterSpacing = sp + 'px'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const k = Math.min(1, maxW / g.measureText(s).width); g.translate(x + sp / 2 * k, y); g.scale(k, k); g.fillText(s, 0, 0); });
  const tint = (fill, paint) => cv(1080, 1920, g => { g.drawImage(L, 0, 0); g.globalCompositeOperation = 'source-in'; if (paint) paint(g); else { g.fillStyle = fill; g.fillRect(0, 0, 1080, 1920); } });
  c.save(); c.shadowColor = 'rgba(0,4,12,.9)'; c.shadowBlur = 26; c.shadowOffsetY = 8; c.drawImage(tint('#5A3208'), 0, 3); c.restore(); c.drawImage(tint('#7A4A12'), 1.5, 2.5); c.drawImage(tint('#FFF1BE'), -1, -1.6);
  c.drawImage(tint(null, g => { g.drawImage(FOIL, 0, 0); const q = g.createLinearGradient(0, y - 110, 0, y + 10); q.addColorStop(0, 'rgba(255,240,180,.55)'); q.addColorStop(.5, 'rgba(255,214,120,0)'); q.addColorStop(1, 'rgba(150,84,14,.45)'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = q; g.fillRect(0, 0, 1080, 1920); }), 0, 0);
}
// a cloud in two stitched gold lines, its tail drawn out to one side
function goldCloud(c, x, y, k, flip = 1) {
  c.save(); c.translate(x, y); c.scale(k * flip, k); c.lineCap = 'round'; c.lineJoin = 'round';
  const P = [new Path2D('M-250 62 C-190 66 -150 40 -96 44 C-84 40 -78 30 -80 14 C-86 -22 -40 -44 -14 -20 C-10 -64 50 -92 92 -56 C112 -76 160 -66 164 -30 C206 -40 244 -10 230 26 C262 28 284 50 280 74'), new Path2D('M-196 70 C-140 74 -110 56 -62 62 C-20 68 0 56 14 40 C34 16 78 22 78 52 C78 76 46 80 42 60'), new Path2D('M42 60 C60 88 130 80 170 72 C214 64 250 74 280 74')];
  [['rgba(90,52,10,.8)', 5, 1.5], ['#D9AC55', 3, 0]].forEach(([col, w, o]) => { c.strokeStyle = col; c.lineWidth = w / k; c.save(); c.translate(0, o); P.forEach(p => c.stroke(p)); c.restore(); });
  c.strokeStyle = 'rgba(255,240,190,.95)'; c.lineWidth = 1.7 / k; c.setLineDash([9 / k, 5 / k]); P.forEach(p => c.stroke(p)); c.restore();
}
const hill = (y0, A) => { const p = new Path2D(), f = x => y0 + A.reduce((s, [a, w, q]) => s + a * Math.sin(x / w + q), 0) + 2.2 * Math.sin(x / 9) * Math.sin(x / 23); p.moveTo(-20, 1960); for (let x = -20; x <= 1100; x += 4) p.lineTo(x, f(x)); p.lineTo(1100, 1960); p.closePath(); return p; };
function paperHill(c, p, top, bot, y, gold) { c.save(); c.shadowColor = 'rgba(0,3,10,.85)'; c.shadowBlur = 34; c.shadowOffsetY = -8; const q = c.createLinearGradient(0, y - 60, 0, y + 300); q.addColorStop(0, top); q.addColorStop(1, bot); c.fillStyle = q; c.fill(p); c.restore(); if (gold) { c.save(); c.strokeStyle = 'rgba(230,184,92,' + gold + ')'; c.lineWidth = 2.6; c.stroke(p); c.restore(); } }
SHOTS.push({ a: 0, b: 1, draw(c) {
  const q = c.createLinearGradient(0, 0, 0, 1100); q.addColorStop(0, '#12283B'); q.addColorStop(.35, '#1D4258'); q.addColorStop(.7, '#3B6676'); q.addColorStop(1, '#86908C'); c.fillStyle = q; c.fillRect(0, 0, 1080, 1920); glow(c, 176, 560, 520, '#FFC878', .55, 'screen');
  // the sun, a disc of leaf with stitched rays
  c.save(); c.translate(172, 526); c.lineCap = 'round'; for (let i = 0; i < 40; i++) { c.rotate(Math.PI / 20); c.strokeStyle = i % 2 ? 'rgba(255,226,150,.95)' : 'rgba(226,176,84,.9)'; c.lineWidth = i % 2 ? 3 : 2.4; c.beginPath(); c.moveTo(100, 0); c.lineTo(i % 2 ? 146 : 124, 0); c.stroke(); } c.restore();
  c.save(); c.beginPath(); c.arc(172, 526, 84, 0, 7); c.shadowColor = 'rgba(255,200,110,.9)'; c.shadowBlur = 60; c.fillStyle = '#F0C368'; c.fill(); c.shadowBlur = 0; c.clip(); c.drawImage(FOIL, 0, 0); c.strokeStyle = 'rgba(255,244,200,.8)'; c.lineWidth = 4; c.stroke(); c.restore();
  weave(c, .55); goldCloud(c, 128, 236, .86, -1); goldCloud(c, 938, 150, .80, 1); goldCloud(c, 800, 470, .50, 1);
  c.save(); c.filter = 'saturate(1.12) contrast(1.06)'; c.drawImage(SCN, 0, -14, 1080, 1920); c.restore();
  glow(c, 389, 1165, 210, '#FFB648', .34, 'screen'); glow(c, 540, 905, 190, '#FF9A3C', .35, 'screen');
  for (let i = 0; i < 70; i++) { const u = rnd01(), x = 389 + (rnd01() - .5) * 150 * (1 + u), y = 1260 - u * 250, r = .8 + rnd01() * 2.2; glow(c, x, y, r * 5, '#FFC766', .75, 'screen'); c.fillStyle = 'rgba(255,240,200,.95)'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  weave(c, .22);
  // paper hills
  paperHill(c, hill(1464, [[26, 210, 3.3], [7, 74, 2.0]]), '#17324A', '#0B1B2B', 1450, .9); paperHill(c, hill(1716, [[20, 190, .4], [9, 80, 1.]]), '#0F2336', '#081420', 1716, .75); paperHill(c, hill(1800, [[22, 160, 2.6]]), '#0B1A29', '#050D16', 1800, .5); c.save(); c.beginPath(); c.rect(0, 1380, 1080, 540); c.clip(); weave(c, .30); c.restore();
  // the words
  text(c, 'WHY DOES IT STOP AT 5 PLACES?', 540, 356, '700 50px Cinzel', '#FBF0DA', { spacing: 3, maxW: 900, glow: ['rgba(4,12,22,.9)', 16] });
  foilText(c, 'YATRA TO', 540, 1530, '700 54px Cinzel', 12); foilText(c, 'Vaishno devi', 540, 1658, '900 132px "Cinzel Decorative"', 0, 985);
  const v = c.createRadialGradient(540, 940, 700, 540, 960, 1240); v.addColorStop(0, 'rgba(2,6,14,0)'); v.addColorStop(1, 'rgba(2,6,14,.62)'); c.fillStyle = v; c.fillRect(0, 0, 1080, 1920);
} });
