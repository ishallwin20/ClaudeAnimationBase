// kvr_sleep_cover.js: the cover of "Kanha vs Radha" #11 (cover.html): the title inside the grid's 3:4 crop (y 240–1680);
// the reel at 12.6 s (Kanha "asleep" on Shesha with his snot bubble, Shesha wide awake and deadpan, Radha's "!?")
const SCENE = SHOTS[0];
SHOTS.length = 0;
SHOTS.push({ a: 0, b: 1, draw(c) {
  SCENE.draw(c, 12.6);
  const title = (txt, x, y, col, size, halo = true) => { c.save(); c.font = `700 ${size}px Kalam`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#FFF8EE'; c.lineWidth = 22; if (halo) c.strokeText(txt, x, y); c.fillStyle = col; c.fillText(txt, x, y); c.restore(); };
  title('Kanha', 268, 350, INK.k, 112); title('vs', 540, 362, '#3A2E4A', 72); title('Radha', 806, 350, INK.r, 112);
  c.save(); c.fillStyle = '#E2E6FA'; c.beginPath(); c.roundRect(350, 432, 380, 58, 29); c.fill(); c.restore();
  title('#11  Fake sleep', 540, 462, '#3A2E4A', 38, false);
  title('Is he REALLY', 520, 600, INK.r, 96);
  title('asleep?', 520, 720, '#E8861A', 136);
} });
