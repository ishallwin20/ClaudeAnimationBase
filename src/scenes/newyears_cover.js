// newyears_cover.js: the cover (cover.html = studio.html + this): one big calendar page, "INDIA / 12 / NEW YEARS", over a wall of the reel's photographs.
// Everything that reads sits inside the 3:4 grid crop, y 240-1680.
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0; LOOK.bloom = .05; LOOK.grain = .02; LOOK.vignette = .25;
PROJECT.fonts.push('700 400px Cinzel', '700 92px Poppins', '700 78px Cinzel');
const WALL = [['fire', .42, .4], ['baisakhi', .45, .5], ['kashmir', .5, .3], ['perak', .5, .4], ['ugadi', .6, .5], ['bihu2', .42, .5], ['tawang', .5, .3], ['onam', .6, .6], ['gudi', .5, .55], ['golden', .5, .5], ['puthandu', .5, .5], ['mask', .5, .42], ['sunrise', .55, .5], ['flag', .53, .15], ['monk', .55, .45]];
SHOTS.push({ a: 0, b: 1, draw(c) {
  c.fillStyle = '#12080C'; c.fillRect(0, 0, W, H); const w = 360, h = 384;
  WALL.forEach(([k, fx, fy], i) => photo(c, k, fx, fy, k === 'flag' ? 2.4 : k === 'bihu2' ? 1.1 : 1.0, (i % 3) * w + 4, Math.floor(i / 3) * h + 4, w - 8, h - 8));
  const g = c.createRadialGradient(540, 930, 260, 540, 930, 1050); g.addColorStop(0, 'rgba(10,4,6,.55)'); g.addColorStop(.55, 'rgba(10,4,6,.12)'); g.addColorStop(1, 'rgba(10,4,6,.50)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.translate(540, 520); c.rotate(-.035); const lw = 700, lh = 830, hd = 190;
  c.save(); c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 80; c.shadowOffsetY = 26; c.fillStyle = PAPER; c.beginPath(); c.roundRect(-lw / 2, 0, lw, lh, 34); c.fill(); c.restore();
  c.save(); c.beginPath(); c.roundRect(-lw / 2, 0, lw, lh, 34); c.clip(); c.fillStyle = RED; c.fillRect(-lw / 2, 0, lw, hd); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(-lw / 2, hd - 5, lw, 5); c.restore();
  text(c, 'INDIA HAS', 0, 106, '700 92px Poppins', '#FFFFFF', { spacing: 4, maxW: 600 }); text(c, '12', 0, 425, '700 400px Cinzel', '#2A1810', { maxW: 620 }); text(c, 'NEW YEARS', 0, 722, '700 92px Poppins', RED, { spacing: 2, maxW: 620 });
  c.fillStyle = '#3A2A20'; for (const s of [-1, 1]) { c.beginPath(); c.roundRect(s * 190 - 15, -44, 30, 88, 15); c.fill(); } c.restore();
  c.save(); c.translate(540, 1470); c.rotate(-.035); c.fillStyle = 'rgba(14,6,8,.88)'; c.strokeStyle = GOLD; c.lineWidth = 4; c.beginPath(); c.roundRect(-395, -62, 790, 124, 62); c.fill(); c.stroke(); text(c, 'Which one is yours?', 0, 2, '700 66px Cinzel', GOLD, { maxW: 720 }); c.restore();
} });
