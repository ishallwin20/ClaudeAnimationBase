// kvr_mirror_cover.js: the cover of "Kanha vs Radha" #12 (cover.html): the title inside the grid's 3:4 crop (y 240–1680);
// the reel at 9.1 s (both faces in the plate, Kanha frozen wide-eyed, Radha leaning in behind him)
const SCENE = SHOTS[0];
SHOTS.length = 0;
SHOTS.push({ a: 0, b: 1, draw(c) {
  SCENE.draw(c, 9.1);
  const title = (txt, x, y, col, size, halo = true) => { c.save(); c.font = `700 ${size}px Kalam`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#FFF8EE'; c.lineWidth = 22; if (halo) c.strokeText(txt, x, y); c.fillStyle = col; c.fillText(txt, x, y); c.restore(); };
  title('Kanha', 268, 322, INK.k, 112); title('vs', 540, 334, '#3A2E4A', 72); title('Radha', 806, 322, INK.r, 112);
  c.save(); c.fillStyle = '#FBE0E8'; c.beginPath(); c.roundRect(350, 400, 380, 58, 29); c.fill(); c.restore();
  title('#12  The mirror', 540, 430, '#3A2E4A', 38, false);
  title('Caught in the', 520, 548, INK.k, 96);
  title('MIRROR!', 520, 660, '#E8861A', 132);
} });
