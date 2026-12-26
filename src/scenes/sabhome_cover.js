// sabhome_cover.js: the cover (cover.html = studio.html + this): the father at the door, the mala on his chest; the title inside y 240–1680.
SHOTS.length = 0; CAPTIONS.length = 0; POST.length = 0;
const COVER_IMG = new Image(); window.LOADS = (window.LOADS || []).concat([new Promise(r => { COVER_IMG.onload = COVER_IMG.onerror = r; })]); COVER_IMG.src = 'out/sabhome_cover/s_00.90.jpg';
SHOTS.push({ a: 0, b: 1, draw(c) {
  c.drawImage(COVER_IMG, 0, 0, W, H);
  const g = c.createLinearGradient(0, 1060, 0, 1760); g.addColorStop(0, 'rgba(6,5,8,0)'); g.addColorStop(.26, 'rgba(6,5,8,.74)'); g.addColorStop(.82, 'rgba(6,5,8,.74)'); g.addColorStop(1, 'rgba(6,5,8,0)'); c.fillStyle = g; c.fillRect(0, 1060, W, 700);
  text(c, 'GOING TO', 540, 1262, '700 64px Cinzel', CREAM, { spacing: 10, glow: ['rgba(4,6,12,.98)', 30] });
  text(c, 'SABARIMALA?', 540, 1378, '700 124px Cinzel', GOLD, { spacing: 1, glow: ['rgba(4,6,12,.98)', 38], maxW: 960 });
  text(c, '4 things to check before the climb', 540, 1500, 'italic 62px Marcellus', CREAM, { glow: ['rgba(6,5,10,.95)', 20], maxW: 930 });
} });
