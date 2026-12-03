// mlk_cover.js: the Instagram cover for ad 125 (cover.html = studio.html + this). One still: the king's shadow with the
// sword at his own throat; JYOTIRLINGA 2/12, MALLIKARJUNA, the hook; all inside the 3:4 grid crop (y 240–1680).
//   node render.mjs --page=cover.html --stills=0 --out=out/mlk_out   (then rename t0_00.png to cover.png)
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
SHOTS.push({ a: 0, b: 1, draw(c, u, t) {
  hall(c, 2.4, { k: .97, tr: 0 }, HALLP(.62));
  band(c, 220, 700, .78);
  text(c, '12 JYOTIRLINGAS · EPISODE 3 · PART 2', 540, 320, '700 34px "Space Mono"', '#FFF3DC', { spacing: 4, glow: ['rgba(0,0,0,.9)', 18], maxW: 980 });
  text(c, 'MALLIKARJUNA', 540, 445, '400 128px Anton', '#FFC65A', { spacing: 5, glow: ['rgba(255,150,60,.5)', 30], maxW: 1000 });
  jTag(c, 9, 0, 99, 'JYOTIRLINGA 2 / 12 · SRISAILAM', 540, 580, { align: 'center', size: 30 });
  band(c, 1240, 1700, .8);
  text(c, 'SHIVAJI RAISED', 540, 1380, '400 104px Anton', '#FFF4E4', { spacing: 4, glow: ['rgba(0,0,0,.85)', 26], maxW: 1000 });
  text(c, 'A SWORD TO HIS OWN NECK', 540, 1500, '400 78px Anton', '#FFC65A', { spacing: 3, glow: ['rgba(255,150,60,.45)', 30], maxW: 1000 });
  text(c, 'here. Why?', 540, 1600, 'italic 54px Marcellus', '#FFF3DC', { glow: ['rgba(0,0,0,.9)', 16] });
} });
