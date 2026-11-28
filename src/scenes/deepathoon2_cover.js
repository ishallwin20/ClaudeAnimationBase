// deepathoon2_cover.js: the Instagram cover for ad 122 "worse than Ayodhya" (cover.html = studio.html + this).
// One still: the Deepathoon lit (as ordered for 28 Nov), J Sai Deepak's face from the ANI frame, the quote as the title,
// all inside the 3:4 grid crop (y 240–1680).
//   node render.mjs --page=cover.html --stills=0 --out=out/deepathoon2_out   (then rename t0_00.png to cover.png)
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
SHOTS.push({ a: 0, b: 1, draw(c, u, t) {
  cam({ pos: add(DT, [-6.2, 1.5, 9.4]), at: add(DT, [1.6, 4.2, -1.6]), fov: 44 });
  const ex = SET2.set(3, NIGHT([-.62, .42, .62], { plit: 1, devo: 1, pillar: { bars: false }, ...AT(DT) }));
  R3(c, ex, lens(dist(DT), 2, { max: 8, bloom: .16 }));
  band(c, 250, 640, .65);
  text(c, '“WORSE THAN', 540, 370, '700 96px Cinzel', CREAM, { spacing: 4, glow: ['rgba(6,5,10,.95)', 24], maxW: 1000 });
  text(c, 'AYODHYA”', 540, 500, '700 140px Cinzel', GOLD, { spacing: 6, glow: ['rgba(255,140,50,.45)', 30], maxW: 1020 });
  // his face, from the ANI frame (the photo part of the News Mill card), in a white frame, lower left
  const img = PICS.c_ani, sx = 300, sy = 290, sw = 440, sh = 520, w = 360, h = w * sh / sw, x = 70, y = 830;
  c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(-.03); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 40; c.fillStyle = '#F6F1E8'; c.fillRect(-w / 2 - 12, -h / 2 - 12, w + 24, h + 24); c.shadowColor = 'transparent';
  c.drawImage(img, sx, sy, sw, sh, -w / 2, -h / 2, w, h); c.restore();
  text(c, 'J SAI DEEPAK', x + w / 2, y + h + 64, '700 40px Cinzel', GOLD, { spacing: 2, glow: ['rgba(6,5,10,.95)', 18] });
  text(c, 'photo: ANI', x + w / 2, y + h + 104, 'italic 24px Marcellus', CREAM, { glow: ['rgba(6,5,10,.95)', 12] });
  band(c, 1440, 1690, .7);
  text(c, 'SC: LIGHT IT TODAY', 540, 1530, '700 78px Cinzel', GOLD, { spacing: 3, glow: ['rgba(255,140,50,.4)', 24], maxW: 1000 });
  text(c, 'Thiruparankundram Deepathoon · 28 Nov', 540, 1615, 'italic 40px Marcellus', CREAM, { glow: ['rgba(6,5,10,.95)', 18], maxW: 1000 });
} });
