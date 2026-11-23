// dvi_cover.js: the Instagram cover for "The Ganesha you can never stand behind" (cover.html = studio.html + this).
// One still: the murti side-on, both faces and both trunks in profile, half in the verse's colours (the sweep stopped at
// his chest), in the dark sanctum; the title inside the 3:4 grid crop (y 240–1680).
//   node render.mjs --page=cover.html --stills=0 --out=out/dvi_out   (then rename t0_00.png to cover.png)
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
SHOTS.push({ a: 0, b: 1, draw(c, u, t) {
  const ex = SET.set(1.3, { front: 1, door: 1, back: 1, key: .8, paint: 1, sweep: 9, edge: 0, dust: .5, glint: 1 });
  cam3({ pos: orbit(2.05, 3.2, 1.85), at: [0, 1.62, 0], fov: 40 });
  R3(c, { exposure: ex, fx: lens(3.3, 3, { contrast: 1.12 }) });
  dread(c, .35);
  band(c, 250, 640, .78);
  text(c, 'TWO FACES', 540, 380, '700 128px Cinzel', GOLD, { spacing: 6, glow: ['rgba(244,170,60,.4)', 30], maxW: 980 });
  text(c, 'The Ganesha you can', 540, 488, 'italic 58px Marcellus', CREAM, { glow: ['rgba(6,5,10,.95)', 20], maxW: 980 });
  text(c, 'NEVER stand behind', 540, 568, '700 62px Cinzel', '#FFE9A8', { spacing: 3, glow: ['rgba(6,5,10,.95)', 20], maxW: 980 });
  band(c, 1500, 1690, .72);
  text(c, 'DVIMUKHA GANAPATI', 540, 1585, '700 58px Cinzel', TEAL, { spacing: 4, glow: ['rgba(6,5,10,.95)', 22] });
  text(c, 'form 27 of 32', 540, 1645, 'italic 38px Marcellus', CREAM, { glow: ['rgba(6,5,10,.95)', 16] });
} });
