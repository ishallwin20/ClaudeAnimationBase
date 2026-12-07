// agar_cover.js: the Instagram cover for ad 132 (cover.html = studio.html + this): one agarbatti burning in the dark,
// its smoke rising; the title inside the 3:4 crop (y 240–1680).
//   node render.mjs --page=cover.html --stills=0 --out=out/agar_out   (then rename t0_00.png to cover.png)
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
SHOTS.push({ a: 0, b: 1, draw(c, u, t) {
  t = 3.2; const C = { pos: [.05, .205, .2], at: [0, .212, 0], fov: 32 };
  table(c, t, C, { stick: true, ember: TIP, emberK: .05, bokehK: HOOK_LIT.bokehK }, { ap: HOOK_LIT.ap, ex: HOOK_LIT.ex, focus: dist(C.pos, [0, .22, 0]), lo: HOOK_LIT.lo });
  wispStick(c, t, { w: 3.4, a: .7 });
  band(c, 240, 620, .7);
  text(c, 'DID OUR ANCESTORS', 540, 360, '400 104px Anton', CREAM, { spacing: 4, glow: ['rgba(0,0,0,.9)', 24], maxW: 980 });
  text(c, 'BURN AGARBATTIS?', 540, 490, '400 124px Anton', GOLD, { spacing: 4, glow: ['rgba(255,140,40,.5)', 30], maxW: 1000 });
  band(c, 1300, 1700, .8);
  text(c, '3,000 YEARS OF INCENSE', 540, 1440, '400 92px Anton', CREAM, { spacing: 3, glow: ['rgba(0,0,0,.9)', 24], maxW: 1000 });
  text(c, 'THE STICK? ONLY ~130', 540, 1550, '400 92px Anton', GOLD, { spacing: 3, glow: ['rgba(255,140,40,.45)', 28], maxW: 1000 });
} });
