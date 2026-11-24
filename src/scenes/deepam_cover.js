// deepam_cover.js: the Instagram cover for "The mountain IS the fire" (cover.html = studio.html + this).
// One still: Arunachala at blue hour with the fire in its cracks and the Maha Deepam on top, the town's lamps below;
// the title inside the 3:4 grid crop (y 240–1680).
//   node render.mjs --page=cover.html --stills=0 --out=out/deepam_out   (then rename t0_00.png to cover.png)
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
SHOTS.push({ a: 0, b: 1, draw(c, u, t) {
  cam({ pos: [2500, 420, 2350], at: [0, 330, 0], fov: 38 });
  const ex = SET.set(3, { ...BLUE, hemi: .22, sun: .15, crack: 1.1, exposure: 1.05, fireO: { beacon: .014, flare: .3 } });
  R3(c, ex, lens(dist(SU), .8, { bloom: .14 }));
  band(c, 250, 700, .55);
  text(c, 'THE MOUNTAIN', 540, 380, '700 104px Cinzel', CREAM, { spacing: 5, glow: ['rgba(6,5,10,.95)', 24], maxW: 1000 });
  text(c, 'IS THE FIRE', 540, 510, '700 128px Cinzel', GOLD, { spacing: 6, glow: ['rgba(255,140,50,.5)', 34], maxW: 1000 });
  text(c, 'Arunachala · Karthigai Deepam', 540, 610, 'italic 46px Marcellus', CREAM, { glow: ['rgba(6,5,10,.95)', 18] });
  band(c, 1450, 1690, .6);
  text(c, 'அருணாசலம்', 540, 1560, `800 80px ${TAMIL}`, GOLD, { glow: ['rgba(6,5,10,.95)', 20] });
} });
