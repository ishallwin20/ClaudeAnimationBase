// ulte_cover.js: the cover of "उल्टे पैर" (cover.html): her face from shot 15 (Blender plate), the title inside the 3:4
// grid crop (y 240–1680). Render: node render.mjs --page=cover.html --stills=0 --out=out/ulte_out
LOOK.bloom = .05; LOOK.vignette = .7; LOOK.grain = .06;
plates('out/ulte_plates', 96, 12);
const IMG = plateImage(+(new URLSearchParams(location.search).get('t') || 66.6));
SHOTS.push({ a: 0, b: 2, draw(c) {
  if (IMG.naturalWidth) c.drawImage(IMG, 0, 0, W, H);
  const g = c.createLinearGradient(0, 1080, 0, 1700); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.55, 'rgba(0,0,0,.78)'); g.addColorStop(1, 'rgba(0,0,0,.9)');
  c.fillStyle = g; c.fillRect(0, 1080, W, 840);
  text(c, 'उल्टे पैर', 540, 1360, '800 168px Poppins', '#FFD23F', { glow: ['rgba(0,0,0,.95)', 30] });
  text(c, 'माँ मर चुकी थी… फिर दरवाज़ा किसने खटखटाया?', 540, 1500, '700 46px Poppins', '#FFFFFF', { glow: ['rgba(0,0,0,.95)', 18], maxW: 900 });
  text(c, 'भाग 1', 540, 1590, '700 44px Poppins', '#CFF2F8', { glow: ['rgba(0,0,0,.95)', 14] });
} });
