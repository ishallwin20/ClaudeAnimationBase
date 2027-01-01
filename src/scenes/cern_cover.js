// cern_cover.js: the cover (cover.html = studio.html + this), a poster: him in his ring of fire, inside the detector, the crash bursting behind him
// (blender/cern.py --cover=out/cern_bl/cover.png), with the title cut from gold leaf. Title inside y 240–1680.
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0; LOOK.bloom = .06; LOOK.grain = .02; LOOK.vignette = .1;
PROJECT.fonts.push('900 120px "Cinzel Decorative"', '700 120px "Cinzel Decorative"');
const SCN = new Image(); SCN.src = 'out/cern_bl/cover.png'; window.PRELOAD = () => SCN.decode();
const cv = (w, h, f) => { const k = document.createElement('canvas'); k.width = w; k.height = h; f(k.getContext('2d'), w, h); return k; };
const rnd01 = (s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; })(166);
// beaten gold leaf: warm blotches and fine specks
const FOIL = cv(1080, 1920, (g, w, h) => {
  const q = g.createLinearGradient(0, 0, 90, 34); g.fillStyle = '#E9B955'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { const x = rnd01() * w, y = rnd01() * h, r = 2 + rnd01() * 13; g.fillStyle = ['rgba(255,236,170,.20)', 'rgba(176,112,30,.18)', 'rgba(255,214,120,.18)', 'rgba(140,84,20,.12)'][i % 4]; g.beginPath(); g.ellipse(x, y, r, r * (.3 + rnd01() * .5), rnd01() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 16000; i++) { g.fillStyle = rnd01() < .55 ? 'rgba(255,246,205,.55)' : 'rgba(110,62,12,.35)'; g.fillRect(rnd01() * w, rnd01() * h, 1.4, 1.4); }
});
// letters cut from the leaf: a dark edge below, a light edge above
function foilText(c, s, x, y, font, sp = 0, maxW = 990) {
  const L = cv(1080, 1920, g => { g.font = font; g.letterSpacing = sp + 'px'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const k = Math.min(1, maxW / g.measureText(s).width); g.translate(x + sp / 2 * k, y); g.scale(k, k); g.fillText(s, 0, 0); });
  const tint = (fill, paint) => cv(1080, 1920, g => { g.drawImage(L, 0, 0); g.globalCompositeOperation = 'source-in'; if (paint) paint(g); else { g.fillStyle = fill; g.fillRect(0, 0, 1080, 1920); } });
  c.save(); c.shadowColor = 'rgba(0,4,12,.9)'; c.shadowBlur = 26; c.shadowOffsetY = 8; c.drawImage(tint('#5A3208'), 0, 3); c.restore(); c.drawImage(tint('#7A4A12'), 1.5, 2.5); c.drawImage(tint('#FFF1BE'), -1, -1.6);
  c.drawImage(tint(null, g => { g.drawImage(FOIL, 0, 0); const q = g.createLinearGradient(0, y - 110, 0, y + 10); q.addColorStop(0, 'rgba(255,240,180,.55)'); q.addColorStop(.5, 'rgba(255,214,120,0)'); q.addColorStop(1, 'rgba(150,84,14,.45)'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = q; g.fillRect(0, 0, 1080, 1920); }), 0, 0);
}
SHOTS.push({ a: 0, b: 1, draw(c) {
  c.save(); c.filter = 'brightness(1.10) saturate(1.14) contrast(1.05)'; c.drawImage(SCN, 0, 0, 1080, 1920); c.restore();
  let q = c.createLinearGradient(0, 1240, 0, 1920); q.addColorStop(0, 'rgba(6,3,8,0)'); q.addColorStop(.32, 'rgba(6,3,8,.80)'); q.addColorStop(1, 'rgba(4,2,6,.95)'); c.fillStyle = q; c.fillRect(0, 1240, 1080, 680);
  q = c.createLinearGradient(0, 150, 0, 470); q.addColorStop(0, 'rgba(6,3,8,.0)'); q.addColorStop(.45, 'rgba(6,3,8,.72)'); q.addColorStop(1, 'rgba(6,3,8,0)'); c.fillStyle = q; c.fillRect(0, 150, 1080, 320);
  text(c, 'WHY IS HE AT A PHYSICS LAB?', 540, 296, '700 50px Cinzel', '#FBF0DA', { spacing: 2, maxW: 930, glow: ['rgba(0,0,0,.95)', 20] });
  foilText(c, 'THE DANCE OF', 540, 1486, '700 60px Cinzel', 12); foilText(c, 'Shiva at CERN', 540, 1630, '900 138px "Cinzel Decorative"', 0, 985);
} });
