// gayatri_cover.js: the cover (cover.html = studio.html + this): seven flames, one dark finger; the title inside y 240–1680.
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
const COVER_T = TL.Y7 + .45, COVER_IMG = plateImage(COVER_T);
SHOTS.push({ a: 0, b: 1, draw(c) {
  c.drawImage(COVER_IMG, 0, 0, W, H); flameGlow(c, COVER_T);
  band(c, 200, 780, .85);
  text(c, 'YOUR GAYATRI MANTRA', 540, 350, '700 76px Cinzel', CREAM, { spacing: 1, glow: ['rgba(10,6,4,.95)', 30], maxW: 980 });
  text(c, 'IS ONE SYLLABLE', 540, 460, '700 92px Cinzel', CREAM, { spacing: 1, glow: ['rgba(10,6,4,.95)', 30], maxW: 980 });
  text(c, 'SHORT', 540, 620, '700 190px Cinzel', '#FF6A4A', { spacing: 8, glow: ['rgba(10,6,4,.98)', 34], maxW: 980 });
  band(c, 1400, 1700, .8);
  text(c, 'Count it on your fingers', 540, 1560, 'italic 62px Marcellus', GOLD, { glow: ['rgba(6,5,10,.95)', 20] });
} });
