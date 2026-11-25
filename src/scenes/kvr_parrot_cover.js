// kvr_parrot_cover.js: the cover of "Kanha vs Radha" #9 (cover.html): the title inside the grid's 3:4 crop (y 240–1680);
// Kanha holding his flute out to the parrot, teaching it: "Say KRISHNA!" and the parrot's "Radhe Radhe!"
SHOTS.length = 0;
SHOTS.push({ a: 0, b: 1, draw(c) {
  c.fillStyle = '#FFF8EE'; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(540, 1250, 0, 540, 1250, 780); g.addColorStop(0, 'rgba(214,240,214,.6)'); g.addColorStop(1, 'rgba(214,240,214,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const GY = 1640, td = .2, s = 1.05, kx = 330;
  shadow(c, kx, GY + 4, 160);
  const AK = celKanha(c, kx, GY, s, { ...K0, td, land: 9, lid: .3, mouth: 'open' });
  celBegin(td); CEL.n = 60; const grip = AK.handR;
  celFlute(c, grip[0], grip[1], 300 * s, 0, td);
  celOval(c, grip[0], grip[1], 22, 20, CEL_KANHA.skin, { shade: [CEL_KANHA.sh, 4, 5], w: 4.5 });
  const AP = celParrot(c, grip[0] + 175 * s, grip[1] - 9, 1.02, { ...P0, td, land: 9, eyes: 'happy', head: .12, beak: 1, wL: .9, wR: .9, blush: .9 });
  for (let i = 0; i < 3; i++) celNote(c, AP.head[0] + 120 + i * 40, AP.head[1] - 60 - i * 60, 20, { kind: 1 + (i % 2), col: '#46AE4C', rot: .2 });
  celMark(c, AK.top[0] + 160, AK.top[1] + 100, 1, '!?');
  const title = (txt, x, y, col, size, halo = true) => { c.save(); c.font = `700 ${size}px Kalam`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#FFF8EE'; c.lineWidth = 22; if (halo) c.strokeText(txt, x, y); c.fillStyle = col; c.fillText(txt, x, y); c.restore(); };
  title('Kanha', 268, 350, INK.k, 112); title('vs', 540, 362, '#3A2E4A', 72); title('Radha', 806, 350, INK.r, 112);
  title('Say KRISHNA!', 540, 590, INK.k, 128);
  title('“Radhe Radhe!”', 640, 740, INK.p, 104);
  c.save(); c.fillStyle = '#E4F3DE'; c.beginPath(); c.roundRect(360, 432, 360, 58, 29); c.fill(); c.restore();
  title('#9  The parrot', 540, 462, '#3A2E4A', 38, false);
} });
