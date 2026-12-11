// ked_cover.js: the Instagram cover for KEDARNATH I (cover.html = studio.html + this): the buffalo, glowing from inside,
// diving into the snow with Bhima at his tail; the title inside the 3:4 crop (y 240–1680).
//   node render.mjs --page=cover.html --stills=0 --out=out/ked_out   (then rename t0_00.png to cover.png)
{ const grab = SHOTS[1];
  SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
  SHOTS.push({ a: 0, b: 1, draw(c, u, t) {
    t = 3.32; grab.draw(c, t - grab.a, t);
    band(c, 220, 660, .72);
    text(c, '12 JYOTIRLINGAS · EPISODE 7', 540, 310, '700 34px "Space Mono"', '#FFF3DC', { spacing: 4, glow: ['rgba(0,0,0,.9)', 18], maxW: 990 });
    text(c, 'KEDARNATH', 540, 440, '400 140px Anton', '#FFC65A', { spacing: 8, glow: ['rgba(255,150,60,.5)', 30], maxW: 1010 });
    jTag(c, 9, 0, 99, 'JYOTIRLINGA 5 / 12 · PART I', 540, 585, { align: 'center', size: 30 });
    band(c, 1280, 1700, .82);
    text(c, 'SHIVA RAN AWAY', 540, 1400, '400 104px Anton', '#FFC65A', { spacing: 4, glow: ['rgba(255,150,60,.45)', 30], maxW: 1000 });
    text(c, 'FROM THE PANDAVAS', 540, 1515, '400 92px Anton', '#FFF4E4', { spacing: 3, glow: ['rgba(0,0,0,.85)', 26], maxW: 1000 });
    text(c, 'and left his back in the Himalaya', 540, 1620, 'italic 46px Marcellus', '#FFF3DC', { glow: ['rgba(0,0,0,.9)', 16] });
  } }); }
