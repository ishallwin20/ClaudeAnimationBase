// dwarka_cover.js: the cover (cover.html = studio.html + this): the sea standing open round the one lit house; the title inside y 240–1680.
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
const COVER_IMG = plateImage(2.75);
SHOTS.push({ a: 0, b: 1, draw(c) {
  c.drawImage(COVER_IMG, 0, 0, W, H);
  const g = c.createLinearGradient(0, 1010, 0, 1720); g.addColorStop(0, 'rgba(2,16,24,0)'); g.addColorStop(.26, 'rgba(2,16,24,.74)'); g.addColorStop(.80, 'rgba(2,16,24,.74)'); g.addColorStop(1, 'rgba(2,16,24,0)'); c.fillStyle = g; c.fillRect(0, 1010, W, 710);
  text(c, 'DWARKA', 540, 1250, '700 190px Cinzel', GOLD, { spacing: 6, glow: ['rgba(2,10,16,.98)', 40], maxW: 960 });
  text(c, 'THE ONE HOUSE', 540, 1412, '700 92px Cinzel', CREAM, { spacing: 2, glow: ['rgba(2,10,16,.98)', 34], maxW: 940 });
  text(c, 'THE SEA COULDN\'T TAKE', 540, 1520, '700 76px Cinzel', CREAM, { spacing: 1, glow: ['rgba(2,10,16,.98)', 34], maxW: 940 });
} });
