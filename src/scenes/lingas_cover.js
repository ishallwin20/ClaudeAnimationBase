// lingas_cover.js: the Instagram cover for ad 153 (cover.html = studio.html + this): four of the twelve side by side, as
// unlike as they get (Somnath tall and polished, Kedarnath a rock, Trimbak a hollow, Vaidyanath broken), the title above,
// all inside the 3:4 crop (y 240–1680).
//   node render.mjs --page=cover.html --stills=0 --out=out/lingas_out   (then rename t0_00.png to cover.png)
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
const COVER_TILES = [
  [0, 'SOMNATH', 'tall & polished', (S) => [[.7, 1.45, 3.1], [0, .78, 0], {}]],
  [4, 'KEDARNATH', 'a three-sided rock', (S) => [[1.7, 1.6, 3.2], [0, .4, 0], {}]],
  [7, 'TRIMBAKESHWAR', 'a hollow', (S) => [[0, 1.2, 1.0], [0, -.05, -.1], { set: { pour: 0 } }]],
  [8, 'VAIDYANATH', 'broken', (S) => [[.36, .36, .6], [0, .1, 0], { fov: 31, near: .01, oy: -40 }]],
];
SHOTS.push({ a: 0, b: 1, draw(c, u, t) {
  const tw = 500, th = 520, tiles = COVER_TILES.map(([i, name, sub, cam]) => {
    const S = SET[i], [pos, at, o] = cam(S); sanct(c, S, 30, pos, at, { fov: 40, ap: 1.2, ...o });
    const k = document.createElement('canvas'); k.width = tw; k.height = th; k.getContext('2d').drawImage(c.canvas, 40, 420, 1000, 1040, 0, 0, tw, th); return [k, name, sub];
  });
  c.fillStyle = '#0A0705'; c.fillRect(0, 0, W, H);
  c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 540, 420, 700, '#FFB040', .18); c.restore();
  text(c, '12 JYOTIRLINGAS', 540, 380, '400 128px Anton', '#FFC65A', { spacing: 4, glow: ['rgba(255,140,40,.55)', 34], maxW: 1000 });
  text(c, 'NOT ONE LOOKS THE SAME', 540, 500, '600 62px Oswald', '#FFF3DC', { spacing: 6, glow: ['rgba(0,0,0,.9)', 16] });
  tiles.forEach(([k, name, sub], j) => {
    const x = 30 + (j % 2) * 520, y = 580 + Math.floor(j / 2) * 545;
    c.drawImage(k, x, y); c.strokeStyle = 'rgba(255,214,150,.75)'; c.lineWidth = 3; c.strokeRect(x + 1.5, y + 1.5, tw - 3, th - 3);
    const g = c.createLinearGradient(0, y + th - 150, 0, y + th); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.85)'); c.fillStyle = g; c.fillRect(x, y + th - 150, tw, 150);
    text(c, name, x + tw / 2, y + th - 70, '400 50px Anton', '#FFE6B0', { spacing: 3, glow: ['rgba(0,0,0,.9)', 12] });
    text(c, sub, x + tw / 2, y + th - 26, 'italic 34px Marcellus', '#F4E6D0', { glow: ['rgba(0,0,0,.9)', 10] });
  });
} });
