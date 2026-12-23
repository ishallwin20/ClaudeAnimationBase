// squirrel_cover.js: the cover (cover.html = studio.html + this): the reflection with its three stripes alight; the title inside y 240-1680.
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
const COVER_IMG = plateImage(TL.pool + 3.0);
SHOTS.push({ a: 0, b: 1, draw(c) {
  c.drawImage(COVER_IMG, 0, 0, W, H);
  const g = c.createLinearGradient(0, 1080, 0, 1760); g.addColorStop(0, 'rgba(4,8,18,0)'); g.addColorStop(.30, 'rgba(4,8,18,.72)'); g.addColorStop(.80, 'rgba(4,8,18,.72)'); g.addColorStop(1, 'rgba(4,8,18,0)'); c.fillStyle = g; c.fillRect(0, 1080, W, 680);
  text(c, 'THE SMALLEST', 540, 1330, '700 110px Cinzel', GOLD, { spacing: 2, glow: ['rgba(4,6,12,.98)', 36], maxW: 960 });
  text(c, 'BUILDER OF RAM SETU', 540, 1452, '700 92px Cinzel', CREAM, { spacing: 1, glow: ['rgba(4,6,12,.98)', 34], maxW: 960 });
  text(c, 'Seen through its own eyes', 540, 1572, 'italic 62px Marcellus', CREAM, { glow: ['rgba(6,5,10,.95)', 20], maxW: 940 });
} });
