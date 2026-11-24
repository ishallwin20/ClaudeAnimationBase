// pushpak1_cover.js: the Instagram cover for "Ravana's Pushpak" (cover.html = studio.html + this). One still: the
// Pushpak over the golden sea; the title inside the 3:4 grid crop (y 240–1680).
//   node render.mjs --page=cover.html --stills=0 --out=out/pushpak1_out   (then rename t0_00.png to cover.png)
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
SHOTS.push({ a: 0, b: 1, draw(c, u, t) {
  cam({ pos: [-76, 2, 104], at: [0, 9, 0], fov: 40 });
  const ex = setW(1.2, {});
  R3(c, ex, lens(dist([0, 9, 0]), .6));
  band(c, 250, 640, .55);
  text(c, "RAVANA'S", 540, 360, '700 92px Cinzel', CREAM, { spacing: 6, glow: ['rgba(6,5,10,.95)', 24], maxW: 1000 });
  text(c, 'PUSHPAK', 540, 486, '700 140px Cinzel', GOLD, { spacing: 8, glow: ['rgba(255,140,50,.5)', 34], maxW: 1000 });
  text(c, 'built exactly as Valmiki describes it', 540, 580, 'italic 44px Marcellus', CREAM, { glow: ['rgba(6,5,10,.95)', 18] });
  band(c, 1460, 1680, .6);
  text(c, 'PART 1', 540, 1560, '700 96px Cinzel', GOLD, { spacing: 10, glow: ['rgba(6,5,10,.95)', 20] });
  text(c, 'its size · its secrets · two myths busted', 540, 1640, 'italic 36px Marcellus', CREAM, { glow: ['rgba(6,5,10,.95)', 16] });
} });
