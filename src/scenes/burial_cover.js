// burial_cover.js: the Instagram cover for ad 155 (cover.html = studio.html + this): the night bank with both rites side by
// side, the pyre burning on the left and the grave mound with its lamp on the right, the title above, all inside the 3:4
// crop (y 240–1680).
//   node render.mjs --page=cover.html --stills=0 --out=out/burial_out   (then rename t0_00.png to cover.png)
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
SHOTS.push({ a: 0, b: 1, draw(c, u, t) {
  bank(c, 31, { pyre: { fire: 1, body: 1, char: .6 }, grave: { fall: 1, earth: 1 } }, [-.05, 1.45, 9.8], [-.05, .8, -1.5], { fov: 50, ap: .7, oy: -200 });
  // the title on a dark sky band
  const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, 'rgba(4,4,14,.7)'); g.addColorStop(.75, 'rgba(4,4,14,.4)'); g.addColorStop(1, 'rgba(4,4,14,0)'); c.fillStyle = g; c.fillRect(0, 0, W, 900);
  text(c, 'HINDUS DID NOT ALWAYS', 540, 400, '400 92px Anton', '#FFF3DC', { spacing: 3, glow: ['rgba(0,0,0,.9)', 18], maxW: 1000 });
  text(c, 'BURN THEIR DEAD', 540, 520, '400 128px Anton', '#FFC65A', { spacing: 4, glow: ['rgba(255,120,30,.6)', 34], maxW: 1000 });
  text(c, 'the proof is in the RIG VEDA', 540, 620, 'italic 46px Marcellus', '#F4E6D0', { glow: ['rgba(0,0,0,.95)', 14] });
  // the two rites, named
  const lab = (s, x, col) => text(c, s, x, 1470, '400 76px Anton', col, { spacing: 4, glow: ['rgba(0,0,0,.95)', 20] });
  const b = c.createLinearGradient(0, 1300, 0, H); b.addColorStop(0, 'rgba(0,0,0,0)'); b.addColorStop(.6, 'rgba(0,0,0,.7)'); b.addColorStop(1, 'rgba(0,0,0,.8)'); c.fillStyle = b; c.fillRect(0, 1300, W, H - 1300);
  lab('FIRE', 300, '#FF8A3A'); lab('EARTH', 780, '#E8CCA0'); text(c, 'or', 540, 1462, 'italic 48px Marcellus', '#F4E6D0', { glow: ['rgba(0,0,0,.95)', 12] });
  text(c, 'BOTH. IN THE SAME BOOK.', 540, 1580, '600 44px Oswald', '#FFE6B0', { spacing: 6, glow: ['rgba(0,0,0,.95)', 12] });
} });
