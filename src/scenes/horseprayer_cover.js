// horseprayer_cover.js: the cover (cover.html = studio.html + this): the horse over the glowing letters; the title inside y 240–1680.
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
const COVER_IMG = plateImage(0);
SHOTS.push({ a: 0, b: 1, draw(c) {
  c.drawImage(COVER_IMG, 0, 0, W, H); band(c, 1010, 1720, .80);
  text(c, 'THE HORSE', 540, 1262, '700 150px Cinzel', GOLD, { spacing: 4, glow: ['rgba(2,6,14,.98)', 40], maxW: 960 });
  text(c, 'HIDDEN IN A PRAYER', 540, 1410, '700 96px Cinzel', CREAM, { spacing: 1, glow: ['rgba(2,6,14,.98)', 34], maxW: 940 });
  text(c, '32 letters. One secret path.', 540, 1520, 'italic 48px Marcellus', ICE, { glow: ['rgba(2,6,14,.98)', 22] });
} });
