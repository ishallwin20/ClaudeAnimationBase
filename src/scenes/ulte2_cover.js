// ulte2_cover.js: the cover of "उल्टे पैर" (ulte2_cover.html): her face from shot 1 (Blender plate), the title inside the 3:4
// grid crop (y 240–1680). Render: node render.mjs --page=ulte2_cover.html --stills=0 --out=out/ulte2_out
LOOK.bloom = .05; LOOK.vignette = .7; LOOK.grain = .06;
plates('out/ulte2_plates', 48.5 - 10 / 12, 12);
const IMG = plateImage(+(new URLSearchParams(location.search).get('t') || 1.5));
SHOTS.push({ a: 0, b: 2, draw(c) {
  if (IMG.naturalWidth) c.drawImage(IMG, 0, -130, W, H);
  const g = c.createLinearGradient(0, 1180, 0, 1785); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.55, 'rgba(0,0,0,.78)'); g.addColorStop(1, 'rgba(0,0,0,1)');
  c.fillStyle = g; c.fillRect(0, 1180, W, 740);
  text(c, 'उल्टे पैर', 540, 1450, '800 168px Poppins', '#FFD23F', { glow: ['rgba(0,0,0,.95)', 30] });
  text(c, 'माँ को मरे दस साल हो चुके थे…', 540, 1575, '700 46px Poppins', '#FFFFFF', { glow: ['rgba(0,0,0,.95)', 18], maxW: 900 });
  text(c, 'भाग 1', 540, 1645, '700 44px Poppins', '#CFF2F8', { glow: ['rgba(0,0,0,.95)', 14] });
} });
