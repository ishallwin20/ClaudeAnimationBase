// onehand_cover.js: the cover (cover.html = studio.html + this): the opening shot, his own hand going up as the temple comes by; the title inside y 240–1680.
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
const COVER_IMG = plateImage(0);
SHOTS.push({ a: 0, b: 1, draw(c) {
  c.drawImage(COVER_IMG, 0, 0, W, H);
  const g = c.createLinearGradient(0, 1040, 0, 1700); g.addColorStop(0, 'rgba(6,8,16,0)'); g.addColorStop(.28, 'rgba(6,8,16,.66)'); g.addColorStop(.80, 'rgba(6,8,16,.66)'); g.addColorStop(1, 'rgba(6,8,16,0)'); c.fillStyle = g; c.fillRect(0, 1040, W, 660);
  text(c, 'YOU SALUTE GOD', 540, 1272, '700 92px Cinzel', CREAM, { spacing: 2, glow: ['rgba(4,6,12,.98)', 34], maxW: 940 });
  text(c, 'WITH ONE HAND?', 540, 1396, '700 110px Cinzel', GOLD, { spacing: 1, glow: ['rgba(4,6,12,.98)', 38], maxW: 960 });
  text(c, 'An old verse has a warning', 540, 1520, 'italic 62px Marcellus', CREAM, { glow: ['rgba(6,5,10,.95)', 20], maxW: 940 });
} });
