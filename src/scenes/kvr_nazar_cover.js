// kvr_nazar_cover.js: the cover of "Kanha vs Radha" #13 (cover.html): the title inside the grid's 3:4 crop (y 240–1680);
// the reel at 12.75 s (the cloud gone: Kanha polka-dotted with kala tikas, deadpan; Radha proud; the fans still heart-eyed)
const SCENE = SHOTS[0];
SHOTS.length = 0;
SHOTS.push({ a: 0, b: 1, draw(c) {
  SCENE.draw(c, 12.75);
  const title = (txt, x, y, col, size, halo = true) => { c.save(); c.font = `700 ${size}px Kalam`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#FFF8EE'; c.lineWidth = 22; if (halo) c.strokeText(txt, x, y); c.fillStyle = col; c.fillText(txt, x, y); c.restore(); };
  title('Kanha', 268, 322, INK.k, 112); title('vs', 540, 334, '#3A2E4A', 72); title('Radha', 806, 322, INK.r, 112);
  c.save(); c.fillStyle = '#FBE0E8'; c.beginPath(); c.roundRect(370, 400, 340, 58, 29); c.fill(); c.restore();
  title('#13  Nazar', 540, 430, '#3A2E4A', 38, false);
  title('Too cute for', 520, 560, INK.k, 96);
  title('NAZAR!', 520, 690, '#E8861A', 150);
} });
