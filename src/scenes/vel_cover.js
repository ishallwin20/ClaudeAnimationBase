// vel_cover.js: the cover (cover.html = studio.html + this): the lit temple and the wall of water behind it; the title inside y 240–1680.
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
const COVER_IMG = plateImage(.75);
SHOTS.push({ a: 0, b: 1, draw(c) {
  c.drawImage(COVER_IMG, 0, -40, W, H + 40);
  band(c, 190, 700, .58); band(c, 1480, 1720, .62);
  text(c, 'MURUGAN\'S', 540, 372, '700 150px Cinzel', GOLD, { spacing: 2, glow: ['rgba(2,10,16,.98)', 40], maxW: 960 });
  text(c, 'BURIED TEMPLE', 540, 514, '700 92px Cinzel', CREAM, { spacing: 2, glow: ['rgba(2,10,16,.98)', 34], maxW: 940 });
  text(c, 'THE SEA BROKE IT TWICE', 540, 1606, '700 64px Cinzel', CREAM, { spacing: 1, glow: ['rgba(2,10,16,.98)', 30], maxW: 940 });
} });
