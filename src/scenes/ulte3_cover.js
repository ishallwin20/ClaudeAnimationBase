// ulte3_cover.js: the cover of "उल्टे पैर · भाग 2" (ulte3_cover.html): the boy between us and her (shot 3's first plate, rendered full size), the
// title inside the 3:4 grid crop (y 240–1680). Render: node render.mjs --page=ulte3_cover.html --stills=0 --out=out/ulte3_out
LOOK.bloom = .06; LOOK.vignette = .6; LOOK.grain = .05;
const IMG = new Image(); IMG.src = 'out/ulte3_bl/cover/s_05.42.jpg'; window.LOADS = (window.LOADS || []).concat([new Promise(r => { IMG.onload = IMG.onerror = r; })]);
SHOTS.push({ a: 0, b: 2, draw(c) {
  if (IMG.naturalWidth) c.drawImage(IMG, 0, 0, W, H);
  const g = c.createLinearGradient(0, 1060, 0, 1800); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, 'rgba(0,0,0,.72)'); g.addColorStop(1, 'rgba(0,0,0,.96)');
  c.fillStyle = g; c.fillRect(0, 1060, W, 860);
  text(c, 'उल्टे पैर', 540, 1375, '800 176px Poppins', '#FFD23F', { glow: ['rgba(0,0,0,.95)', 30] });
  text(c, 'माँ मुझे लेने आई थी…', 540, 1512, '700 60px Poppins', '#FFFFFF', { glow: ['rgba(0,0,0,.95)', 18], maxW: 900 });
  text(c, 'भाग 2', 540, 1608, '800 64px Poppins', '#CFF2F8', { glow: ['rgba(0,0,0,.95)', 16] });
} });
