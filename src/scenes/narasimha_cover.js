// narasimha_cover.js: the cover (cover.html = studio.html + this): the claws above Prahlad, before they fold away; the title inside y 240-1680.
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
const COVER_IMG = plateImage(TL.bless + 1.36);
SHOTS.push({ a: 0, b: 1, draw(c) {
  c.drawImage(COVER_IMG, 0, 0, W, H);
  const g = c.createLinearGradient(0, 1060, 0, 1760); g.addColorStop(0, 'rgba(14,5,8,0)'); g.addColorStop(.32, 'rgba(14,5,8,.74)'); g.addColorStop(.82, 'rgba(14,5,8,.74)'); g.addColorStop(1, 'rgba(14,5,8,0)'); c.fillStyle = g; c.fillRect(0, 1060, W, 700);
  text(c, 'HE BROKE', 540, 1318, '700 110px Cinzel', GOLD, { spacing: 2, glow: ['rgba(8,3,5,.98)', 36], maxW: 960 });
  text(c, 'THE PILLAR', 540, 1438, '700 110px Cinzel', GOLD, { spacing: 2, glow: ['rgba(8,3,5,.98)', 36], maxW: 960 });
  text(c, 'for one little boy', 540, 1560, 'italic 72px Marcellus', CREAM, { glow: ['rgba(8,3,5,.95)', 20], maxW: 940 });
} });
