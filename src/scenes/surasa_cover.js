// surasa_cover.js: the cover (cover.html = studio.html + this): Hanuman at her mouth; the title inside y 240–1680.
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
const COVER_IMG = plateImage(.5);
SHOTS.push({ a: 0, b: 1, draw(c) {
  c.drawImage(COVER_IMG, 130, 330, 820, 1458, 0, 130, W, H); 
  const g = c.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, 'rgba(5,9,15,1)'); g.addColorStop(.6, 'rgba(5,9,15,.80)'); g.addColorStop(1, 'rgba(5,9,15,0)'); c.fillStyle = g; c.fillRect(0, 0, W, 640);
  text(c, 'WHY DID HANUMAN', 540, 300, '700 92px Cinzel', CREAM, { spacing: 1, glow: ['rgba(6,6,14,.95)', 30], maxW: 980 });
  text(c, 'FLY IN?', 540, 430, '700 150px Cinzel', '#FF6A4A', { spacing: 2, glow: ['rgba(6,6,14,.98)', 34], maxW: 980 });
  band(c, 1450, 1750, .85);
  text(c, 'Surasa’s test · Sundara Kanda', 540, 1605, 'italic 62px Marcellus', GOLD, { glow: ['rgba(6,5,10,.95)', 20], maxW: 940 });
} });
