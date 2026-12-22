// vira_cover.js: the cover (cover.html = studio.html + this): Virabhadra over the yagna (frame 0); the title inside y 240–1680.
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
const COVER_IMG = plateImage(0);
SHOTS.push({ a: 0, b: 1, draw(c) {
  c.drawImage(COVER_IMG, 0, 0, 1080, 1920, -54, -40, 1188, 2112);
  glow(c, 540, 520, 640, '#FF7A2A', .10, 'screen');
  const g = c.createLinearGradient(0, 1180, 0, H); g.addColorStop(0, 'rgba(8,3,2,0)'); g.addColorStop(.22, 'rgba(8,3,2,.80)'); g.addColorStop(1, 'rgba(8,3,2,.94)'); c.fillStyle = g; c.fillRect(0, 1180, W, H - 1180);
  text(c, 'BORN FROM', 540, 1360, '700 92px Cinzel', CREAM, { spacing: 4, glow: ['rgba(6,2,2,.95)', 30], maxW: 980 });
  text(c, 'SHIVA’S HAIR', 540, 1480, '700 150px Cinzel', '#FFC25A', { spacing: 1, glow: ['rgba(120,30,0,.95)', 40], maxW: 980 });
  text(c, 'Virabhadra · Bhagavata Purana', 540, 1610, 'italic 62px Marcellus', CREAM, { glow: ['rgba(6,2,2,.95)', 20], maxW: 940 });
} });
