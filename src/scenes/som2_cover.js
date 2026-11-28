// som2_cover.js: the Instagram cover for ad 121 (cover.html = studio.html + this). One still: Nehru VS Rajendra Prasad over
// the temple at blue hour; JYOTIRLINGA 1/12, SOMNATH PART II, the question; all inside the 3:4 grid crop (y 240–1680).
//   node render.mjs --page=cover.html --stills=0 --out=out/som2_out   (then rename t0_00.png to cover.png)
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
SHOTS.push({ a: 0, b: 1, draw(c, u, t) {
  reset(); blueBg(c, 5, 3, .5);
  const band = (y0, y1, a) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0); };
  band(220, 640, .75);
  text(c, 'JYOTIRLINGA 1 / 12 · SOMNATH II', 540, 320, '700 38px "Space Mono"', '#FFF3DC', { spacing: 4, glow: ['rgba(0,0,0,.9)', 18], maxW: 980 });
  text(c, 'THE FIGHT', 540, 430, '400 120px Anton', '#FFF4E4', { spacing: 5, glow: ['rgba(0,0,0,.85)', 26] });
  text(c, 'OVER SOMNATH', 540, 545, '400 96px Anton', '#FFC65A', { spacing: 5, glow: ['rgba(255,150,60,.45)', 30] });
  vsCard(c, 9, 0, 0, { y: 930, tV: 0, credit: 0 });
  band(1300, 1700, .75);
  text(c, 'WHO WAS RIGHT?', 540, 1460, '400 110px Anton', '#FFC65A', { spacing: 5, glow: ['rgba(255,150,60,.45)', 30], maxW: 980 });
  jTag(c, 9, 0, 99, '1951 TO 2026 · THE FIGHT GOES ON', 540, 1590, { align: 'center', size: 30, col: '#C8281E' });
} });
