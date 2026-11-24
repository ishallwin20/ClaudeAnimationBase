// ardha_cover.js: the Instagram cover for "Half of him is Parvati" (cover.html = studio.html + this).
// One still: Ardhanarishvara before Arunachala and its flame at blue hour; the title and PART 2 inside the 3:4 grid crop
// (y 240–1680).
//   node render.mjs --page=cover.html --stills=0 --out=out/ardha_out   (then rename t0_00.png to cover.png)
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
SHOTS.push({ a: 0, b: 1, draw(c, u, t) {
  const p = STREETP(.3);
  cam({ pos: p, at: aimAbove(p, FIRETOP, 640, 42), fov: 42, near: .5 });
  const ex = SET.set(3, { ...BLUE, crowd: 1.2, fireO: { beacon: .014, haze: .4 } });
  R3(c, ex, lens(dist(SU), 1.4, { max: 7 }));
  glow(c, 540, 330, 520, '#FF9A50', .2);
  bokeh2(c, 3, { n: 26, y0: 1500, y1: 1920, r: 46, a: .3, seed: 3 });
  c.save(); c.translate(540, 2120); c.scale(1.62, 1.62); ardhanari(c, { t: 3, fx: { shiva: camphorFx(.5), devi: sindoorFx(.5) } }); c.restore();
  band(c, 250, 640, .6);
  text(c, 'HALF OF HIM', 540, 365, '700 96px Cinzel', CREAM, { spacing: 5, glow: ['rgba(6,5,10,.95)', 24], maxW: 1000 });
  text(c, 'IS PARVATI', 540, 490, '700 124px Cinzel', GOLD, { spacing: 6, glow: ['rgba(255,140,50,.5)', 34], maxW: 1000 });
  text(c, 'Ardhanarishvara · Arunachala', 540, 585, 'italic 46px Marcellus', CREAM, { glow: ['rgba(6,5,10,.95)', 18] });
  band(c, 1440, 1690, .62);
  text(c, 'PART 2', 540, 1555, '700 120px Cinzel', GOLD, { spacing: 10, glow: ['rgba(255,140,50,.5)', 30] });
  text(c, 'அர்த்தநாரீஸ்வரர்', 540, 1648, `800 50px ${TAMIL}`, CREAM, { glow: ['rgba(6,5,10,.95)', 16] });
} });
