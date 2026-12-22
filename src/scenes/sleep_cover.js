// sleep_cover.js: the cover (cover.html = studio.html + this): the sleeper from above, N red; the title inside y 240–1680.
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
const COVER_IMG = plateImage(0);
SHOTS.push({ a: 0, b: 1, draw(c) {
  c.drawImage(COVER_IMG, 0, 0, W, 200, 0, 0, W, 200); c.drawImage(COVER_IMG, 0, 170, W, H);
  const g = c.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, 'rgba(6,8,22,.96)'); g.addColorStop(.72, 'rgba(6,8,22,.74)'); g.addColorStop(1, 'rgba(6,8,22,0)'); c.fillStyle = g; c.fillRect(0, 0, W, 560);
  text(c, 'YOU SLEPT THE', 540, 290, '700 92px Cinzel', CREAM, { spacing: 1, glow: ['rgba(6,6,14,.95)', 30], maxW: 980 });
  text(c, 'WRONG WAY', 540, 408, '700 150px Cinzel', '#FF6A4A', { spacing: 2, glow: ['rgba(6,6,14,.98)', 34], maxW: 980 });
  band(c, 1450, 1750, .85);
  text(c, 'Where does your head point?', 540, 1605, 'italic 62px Marcellus', GOLD, { glow: ['rgba(6,5,10,.95)', 20], maxW: 940 });
} });
