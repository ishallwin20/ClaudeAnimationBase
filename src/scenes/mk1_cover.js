// mk1_cover.js: the Instagram cover for MALLIKARJUNA PART 1 (cover_mk1.html = studio_mk1.html + this): Kailash at
// alpenglow, his parents' lights on the summit, the son's light streaking away; the title inside the 3:4 crop (y 240–1680).
//   node render.mjs --page=cover_mk1.html --stills=0 --out=out/mk1_out   (then rename t0_00.png to cover.png)
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
SHOTS.push({ a: 0, b: 1, draw(c, u, t) {
  reset(); kai(c, 2, 'alpen', { pos: [24, 12.5, 100], at: [0, 15.5, 0] }, { focus: 100 });
  family(c, 2, { kart: 0 }); orbPath(c, LEAVE, .55, COL.kart, { trail: .03, r: 26 });
  band(c, 220, 640, .72);
  text(c, '12 JYOTIRLINGAS · EPISODE 3 · PART 1', 540, 310, '700 32px "Space Mono"', '#FFF3DC', { spacing: 4, glow: ['rgba(0,0,0,.9)', 18], maxW: 990 });
  text(c, 'MALLIKARJUNA', 540, 430, '400 128px Anton', '#FFC65A', { spacing: 5, glow: ['rgba(255,150,60,.5)', 30], maxW: 1000 });
  jTag(c, 9, 0, 99, 'JYOTIRLINGA 2 / 12 · SRISAILAM', 540, 565, { align: 'center', size: 30 });
  band(c, 1240, 1700, .78);
  text(c, "SHIVA & PARVATI'S SON", 540, 1370, '400 96px Anton', '#FFF4E4', { spacing: 3, glow: ['rgba(0,0,0,.85)', 26], maxW: 1000 });
  text(c, 'WALKED OUT ON THEM', 540, 1490, '400 96px Anton', '#FFC65A', { spacing: 3, glow: ['rgba(255,150,60,.45)', 30], maxW: 1000 });
  text(c, 'So they followed him here.', 540, 1600, 'italic 52px Marcellus', '#FFF3DC', { glow: ['rgba(0,0,0,.9)', 16] });
} });
