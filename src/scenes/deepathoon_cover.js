// deepathoon_cover.js: the Instagram cover for "It stayed DARK" (cover.html = studio.html + this).
// One still: the Deepathoon on its rock behind the barricades, the town's lights below; the title inside the 3:4 grid
// crop (y 240–1680).
//   node render.mjs --page=cover.html --stills=0 --out=out/deepathoon_out   (then rename t0_00.png to cover.png)
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
SHOTS.push({ a: 0, b: 1, draw(c, u, t) {
  cam({ pos: add(DT, [-9.5, 1.5, 7.6]), at: add(DT, [1.2, 3.6, -1]), fov: 46 });
  const ex = SET.set(3, NIGHT([-.62, .42, .62], { fireO: { beacon: .006 }, ...AT(DT) }));
  R3(c, ex, lens(dist(DT), 2.2, { max: 8 }));
  band(c, 250, 720, .6);
  text(c, 'THE SUPREME COURT', 540, 360, '700 72px Cinzel', CREAM, { spacing: 4, glow: ['rgba(6,5,10,.95)', 24], maxW: 1000 });
  text(c, 'ALLOWED THIS LAMP', 540, 450, '700 72px Cinzel', CREAM, { spacing: 4, glow: ['rgba(6,5,10,.95)', 24], maxW: 1000 });
  text(c, 'IT STAYED DARK', 540, 580, '700 110px Cinzel', GOLD, { spacing: 5, glow: ['rgba(255,140,50,.45)', 30], maxW: 1020 });
  band(c, 1420, 1690, .65);
  text(c, 'திருப்பரங்குன்றம்', 540, 1510, `800 76px ${TAMIL}`, GOLD, { glow: ['rgba(6,5,10,.95)', 20], maxW: 1000 });
  text(c, 'Thiruparankundram · Karthigai Deepam 2026', 540, 1600, 'italic 42px Marcellus', CREAM, { glow: ['rgba(6,5,10,.95)', 18], maxW: 1000 });
} });
