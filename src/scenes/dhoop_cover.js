// dhoop_cover.js: the Instagram cover for ad 133 (cover.html = studio.html + this): the agarbatti and Ganga Sutra's dhoop
// side by side, both smoking; the title inside the 3:4 crop (y 240–1680).
//   node render.mjs --page=cover.html --stills=0 --out=out/dhoop_out   (then rename t0_00.png to cover.png)
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
SHOTS.push({ a: 0, b: 1, draw(c, u, t) {
  t = 3.2; const C = { pos: [.085, .13, .62], at: [.085, .095, .015], fov: 40 };
  table(c, t, C, { stick: true, ember: [.085, .1, 0], emberK: .08, bokehK: 2.4 }, { ap: .5, ex: HOOK_LIT.ex, light: [.085, .1, 0], lo: { ...HOOK_LIT.lo, angle: .6 } });
  wispStick(c, t, { a: .7 }); wispDhoop(c, t, { a: .7 });
  band(c, 240, 640, .75);
  text(c, 'STOP LIGHTING', 540, 360, '400 120px Anton', CREAM, { spacing: 4, glow: ['rgba(0,0,0,.9)', 24], maxW: 980 });
  text(c, 'AGARBATTI', 540, 500, '400 150px Anton', GOLD, { spacing: 6, glow: ['rgba(255,140,40,.5)', 30], maxW: 1000 });
  sticker(c, 9, 0, 'PART 2', 870, 260, { size: 54, col: RED, rot: .08 });
  band(c, 1320, 1700, .8);
  text(c, 'UNTIL YOU KNOW', 540, 1440, '400 92px Anton', CREAM, { spacing: 3, glow: ['rgba(0,0,0,.9)', 24], maxW: 1000 });
  text(c, 'WHAT’S INSIDE', 540, 1550, '400 100px Anton', GOLD, { spacing: 3, glow: ['rgba(255,140,40,.45)', 28], maxW: 1000 });
} });
