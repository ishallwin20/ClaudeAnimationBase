// mhk_cover.js: the Instagram cover for MAHAKAL (cover.html = studio.html + this): Mahakala risen from the chasm in the
// courtyard at night, fire behind him, the four brothers seated small before him; the title inside the 3:4 crop (y 240–1680).
//   node render.mjs --page=cover.html --stills=0 --out=out/mhk_out   (then rename t0_00.png to cover.png)
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
SHOTS.push({ a: 0, b: 1, draw(c, u, t) {
  t = 70.5; reset(); const ex = nightCourt(t, { mood: 'burst', fire: 1300, fireAt: B3(2.6, 3, .4), fireCol: '#FFC070', fireR: 60, envK: .15 });
  AW.chasm.set(t, { crack: 1, open: 1, glow: 1, beam: .5, age: 3 });
  render3(c, AW.scene, cam({ pos: B3(-7.8, .8, 11), at: B3(2.2, 5.2, 0), fov: 58 }), { exposure: ex, fx: lens(11, G_FIRE, { ap: .6, bloom: .16 }) });
  const P = ppm(CH); glow(c, P[0], P[1] + 200, 900, '#FF9A40', .35);
  mahakala(c, P[0], P[1] + 210, P[2] * 8.4 / 1000, { t, fire: 1, third: 1 });
  glow(c, P[0], P[1] + 210, 260, '#FFE2B0', .7);
  band(c, 220, 660, .74);
  text(c, '12 JYOTIRLINGAS · EPISODE 5', 540, 310, '700 34px "Space Mono"', '#FFF3DC', { spacing: 4, glow: ['rgba(0,0,0,.9)', 18], maxW: 990 });
  text(c, 'MAHAKAL', 540, 440, '400 150px Anton', '#FFC65A', { spacing: 8, glow: ['rgba(255,150,60,.5)', 30], maxW: 1000 });
  jTag(c, 9, 0, 99, 'JYOTIRLINGA 4 / 12 · UJJAIN', 540, 585, { align: 'center', size: 30 });
  band(c, 1280, 1700, .8);
  text(c, 'HE ROSE OUT OF', 540, 1400, '400 100px Anton', '#FFF4E4', { spacing: 3, glow: ['rgba(0,0,0,.85)', 26], maxW: 1000 });
  text(c, 'THE EARTH', 540, 1520, '400 110px Anton', '#FFC65A', { spacing: 4, glow: ['rgba(255,150,60,.45)', 30], maxW: 1000 });
  text(c, 'for four brothers and a lump of clay', 540, 1625, 'italic 46px Marcellus', '#FFF3DC', { glow: ['rgba(0,0,0,.9)', 16] });
} });
