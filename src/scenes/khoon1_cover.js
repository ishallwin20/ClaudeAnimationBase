// khoon1_cover.js: the cover of "ख़ून की गवाह · भाग 1" (khoon1_cover.html): her face, the blood glowing behind it, the title inside the 3:4
// grid crop (y 240–1680). Render: node render.mjs --page=khoon1_cover.html --stills=0 --out=out/khoon1_out
LOOK.bloom = .06; LOOK.vignette = .5; LOOK.grain = .05;
const IMG = new Image(); IMG.src = 'out/khoon_bl/cover.jpg'; window.LOADS = (window.LOADS || []).concat([new Promise(r => { IMG.onload = IMG.onerror = r; })]);
SHOTS.push({ a: 0, b: 2, draw(c) {
  if (IMG.naturalWidth) c.drawImage(IMG, 0, 0, W, H);
  const g = c.createLinearGradient(0, 1000, 0, 1800); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.45, 'rgba(0,0,0,.66)'); g.addColorStop(1, 'rgba(0,0,0,.95)'); c.fillStyle = g; c.fillRect(0, 1000, W, 920);
  text(c, 'ख़ून की गवाह', 540, 1330, '800 158px Poppins', '#FFD23F', { glow: ['rgba(0,0,0,.95)', 30], maxW: 980 });
  text(c, 'क़ातिल का ख़ून मेरे पेट में है', 540, 1475, '700 60px Poppins', '#FFFFFF', { glow: ['rgba(0,0,0,.95)', 18], maxW: 920 });
  text(c, 'भाग 1', 540, 1580, '800 64px Poppins', '#FF6A5A', { glow: ['rgba(0,0,0,.95)', 16] });
} });
