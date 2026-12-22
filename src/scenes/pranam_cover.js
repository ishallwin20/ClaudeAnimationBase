// pranam_cover.js: the cover (cover.html = studio.html + this): the hook: both hands reaching straight down (the wrong way), the title inside y 240–1680.
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
const COVER_T = .72, COVER_IMG = plateImage(COVER_T);
SHOTS.push({ a: 0, b: 1, draw(c) {
  c.drawImage(COVER_IMG, 0, 0, W, H);
  band(c, 230, 720, .85);
  text(c, "YOU'VE BEEN", 540, 345, '700 76px Cinzel', CREAM, { spacing: 4, glow: ['rgba(10,6,4,.95)', 30] });
  text(c, 'TOUCHING FEET', 540, 455, '700 92px Cinzel', CREAM, { spacing: 2, glow: ['rgba(10,6,4,.95)', 30], maxW: 980 });
  text(c, 'WRONG', 540, 600, '700 150px Cinzel', '#FF5A40', { spacing: 8, glow: ['rgba(10,6,4,.98)', 34], maxW: 980 });
  band(c, 1400, 1700, .7);
  text(c, 'Right hand? Which foot?', 540, 1560, 'italic 60px Marcellus', GOLD, { glow: ['rgba(6,5,10,.95)', 20] });
} });
