// som2_cover.js: the Instagram cover for ad 121 (cover.html = studio.html + this). One still: the Baan Stambh's arrow over
// the sea at sunset; JYOTIRLINGA 1/12, SOMNATH big, PART II, the hook; all inside the 3:4 grid crop (y 240–1680).
//   node render.mjs --page=cover.html --stills=0 --out=out/som2_out   (then rename t0_00.png to cover.png)
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
SHOTS.push({ a: 0, b: 1, draw(c, u, t) {
  reset(); TM.set(.5, { flag: 1 }); const ex = SW.mood('golden', { t: .5, exposure: .9 });
  render3(c, SW.scene, arrowCam(.6), { exposure: ex, fx: lens(8.5, GOLDG, { ap: 1.1 }) });
  arrowLine(c, 3, 1);
  const band = (y0, y1, a) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0); };
  band(220, 760, .72);
  text(c, 'JYOTIRLINGA 1 / 12', 540, 330, '700 46px "Space Mono"', '#FFF3DC', { spacing: 6, glow: ['rgba(0,0,0,.9)', 18] });
  text(c, 'SOMNATH', 540, 470, '900 150px Cinzel', '#FFC65A', { spacing: 8, glow: ['rgba(255,150,60,.55)', 36], maxW: 1000 });
  text(c, 'PART II', 540, 600, '700 44px Cinzel', '#FBE8C8', { spacing: 14, glow: ['rgba(0,0,0,.9)', 16] });
  band(1220, 1720, .76);
  text(c, 'NO LAND TO THE', 540, 1360, '400 92px Anton', '#FFF4E4', { spacing: 3, glow: ['rgba(0,0,0,.85)', 26], maxW: 980 });
  text(c, 'SOUTH POLE?', 540, 1475, '400 110px Anton', '#FFC65A', { spacing: 5, glow: ['rgba(255,150,60,.45)', 30], maxW: 980 });
  jTag(c, 9, 0, 99, 'WE CHECKED THE MAP', 540, 1600, { align: 'center', size: 34, col: '#C8281E' });
} });
