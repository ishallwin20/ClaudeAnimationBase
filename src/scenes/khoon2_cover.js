// khoon2_cover.js: the cover of "ख़ून की गवाह · भाग 2" (khoon2_cover.html): the line-up, and her in front of it, full of blood; the title inside
// the 3:4 grid crop (y 240–1680). Render: node render.mjs --page=khoon2_cover.html --stills=0 --out=out/khoon2_out
LOOK.bloom = .06; LOOK.vignette = .5; LOOK.grain = .05;
const IMG = new Image(); IMG.src = 'out/khoon2_bl/cover.jpg'; window.LOADS = (window.LOADS || []).concat([new Promise(r => { IMG.onload = IMG.onerror = r; })]);
SHOTS.push({ a: 0, b: 2, draw(c) {
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H); if (IMG.naturalWidth) c.drawImage(IMG, -11, -285, W * 1.02, H * 1.02);
  const g = c.createLinearGradient(0, 1130, 0, 1680); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.36, 'rgba(0,0,0,.74)'); g.addColorStop(1, 'rgba(0,0,0,1)'); c.fillStyle = g; c.fillRect(0, 1130, W, 790);
  text(c, 'ख़ून की गवाह', 540, 1345, '800 158px Poppins', '#FFD23F', { glow: ['rgba(0,0,0,.95)', 30], maxW: 980 });
  text(c, 'इन पाँच में से एक क़ातिल है', 540, 1487, '700 60px Poppins', '#FFFFFF', { glow: ['rgba(0,0,0,.95)', 18], maxW: 920 });
  text(c, 'भाग 2', 540, 1590, '800 64px Poppins', '#FF6A5A', { glow: ['rgba(0,0,0,.95)', 16] });
} });
