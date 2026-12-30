// tilak_cover.js: the cover (cover.html = studio.html + this): the hand with its four clay fingertips; the title inside y 240–1680.
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
const COVER_IMG = plateImage(1.2);
SHOTS.push({ a: 0, b: 1, draw(c) {
  c.drawImage(COVER_IMG, 0, 0, W, H); band(c, 1080, 1760, .82);
  text(c, 'WHICH FINGER', 540, 1290, '700 110px Cinzel', CREAM, { spacing: 1, glow: ['rgba(4,6,12,.98)', 36], maxW: 960 });
  text(c, 'FOR TILAK?', 540, 1424, '700 110px Cinzel', GOLD, { spacing: 1, glow: ['rgba(4,6,12,.98)', 38], maxW: 960 });
  text(c, 'Each one gives a different gift', 540, 1550, 'italic 62px Marcellus', CREAM, { glow: ['rgba(6,5,10,.95)', 20], maxW: 900 });
} });
