// lothal_cover.js: the cover (cover.html = studio.html + this): her stones and the lamp at dusk, the men with spades behind; the title inside y 240–1680.
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
const COVER_IMG = plateImage(.5);
SHOTS.push({ a: 0, b: 1, draw(c) {
  c.save(); c.filter = 'brightness(1.22) saturate(1.08)'; c.drawImage(COVER_IMG, 0, 0, W, H); c.restore();
  const g = c.createLinearGradient(0, 200, 0, 800); g.addColorStop(0, 'rgba(24,8,4,.30)'); g.addColorStop(.25, 'rgba(24,8,4,.70)'); g.addColorStop(.68, 'rgba(24,8,4,.62)'); g.addColorStop(1, 'rgba(24,8,4,0)'); c.fillStyle = g; c.fillRect(0, 200, W, 600); c.fillStyle = 'rgba(24,8,4,.30)'; c.fillRect(0, 0, W, 200);
  text(c, 'THEY MOVED', 540, 350, '700 110px Cinzel', CREAM, { spacing: 2, glow: ['rgba(16,4,0,.98)', 36], maxW: 960 });
  text(c, 'A GODDESS', 540, 490, '700 150px Cinzel', GOLD, { spacing: 2, glow: ['rgba(16,4,0,.98)', 40], maxW: 960 });
  text(c, 'LOTHAL, 1956', 540, 612, '700 64px Cinzel', CREAM, { spacing: 6, glow: ['rgba(16,4,0,.98)', 26], maxW: 900 });
} });
