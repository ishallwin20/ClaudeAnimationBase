// namaste_cover.js: the cover (cover.html = studio.html + this): his folded hands before Radha-Krishna; the title inside y 240–1680.
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
const COVER_IMG = plateImage(0);
SHOTS.push({ a: 0, b: 1, draw(c) {
  c.drawImage(COVER_IMG, 0, 0, W, H);
  const g = c.createLinearGradient(0, 150, 0, 640); g.addColorStop(0, 'rgba(4,8,14,0)'); g.addColorStop(.25, 'rgba(4,8,14,.72)'); g.addColorStop(.72, 'rgba(4,8,14,.62)'); g.addColorStop(1, 'rgba(4,8,14,0)'); c.fillStyle = g; c.fillRect(0, 150, W, 490);
  text(c, 'GREETING GOD', 540, 318, '700 92px Cinzel', CREAM, { spacing: 2, glow: ['rgba(4,6,12,.98)', 34], maxW: 940 });
  text(c, 'LIKE A FRIEND?', 540, 440, '700 110px Cinzel', GOLD, { spacing: 1, glow: ['rgba(4,6,12,.98)', 38], maxW: 960 });
  band(c, 1430, 1740, .88);
  text(c, 'Chest, face or head?', 540, 1590, 'italic 62px Marcellus', CREAM, { glow: ['rgba(6,5,10,.95)', 20], maxW: 940 });
} });
