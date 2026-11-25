// kvr_mango_cover.js: the cover of "Kanha vs Radha" #10 (cover.html): the title inside the grid's 3:4 crop (y 240–1680);
// the kids at the rock, a HUGE mango and a tiny one between them, Radha eyeing them, and the calf peeking in
SHOTS.length = 0;
SHOTS.push({ a: 0, b: 1, draw(c) {
  c.fillStyle = '#FFF8EE'; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(CX, 1620, 0, CX, 1620, 860); g.addColorStop(0, 'rgba(206,234,186,.8)'); g.addColorStop(1, 'rgba(206,234,186,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const td = .2, GY = 1600, dy = GY - GROUND;
  celBegin(td); CEL.n = 80;
  celMangoTree(c, TREE.x, TREE.y + dy, TREE.s, td, { fruit: FRUIT, crown: CROWN, h: 1.25 });
  celCalf(c, CALF_X, CALF_Y + dy - 40, CALF_S, { ...C0, td, land: 9, eyes: 'sparkle', look: [0, 1], mouth: 'open', head: -.08 });
  shadow(c, CX, GY + 4, 220, .26);
  celBegin(td); CEL.n = 90;
  const top = celRock(c, CX, GY, ROCK_S), LP = celLeafPlate(c, top[0], top[1] + 4, LEAF_S, 0, { end: 92 });
  shadow(c, KX, GY + 4, 200); shadow(c, RX, GY + 4, 220);
  const AK = celKanha(c, KX, GY, KS, { ...K0, td, land: 9 });
  celRadha(c, RX, GY, RS, { ...R0, td, land: 9, eyes: 'open', look: [-.6, .7], lid: .35, mouth: 'cat', tilt: -.2, brow: .1, browR: .7 });
  celBegin(td); CEL.n = 120;
  celMango(c, LP.b[0], LP.b[1] - SMALL * .78, SMALL, { rot: -.28 }); celMango(c, LP.a[0], LP.a[1] - BIG * .78, BIG, { rot: .32 });
  for (let i = 0; i < 2; i++) celNote(c, AK.fluteEnd[0] + 30 + i * 30, AK.fluteEnd[1] - 80 - i * 70, 22, { kind: 1 + i, col: INK.k, rot: -.2 });
  const title = (txt, x, y, col, size, halo = true) => { c.save(); c.font = `700 ${size}px Kalam`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#FFF8EE'; c.lineWidth = 22; if (halo) c.strokeText(txt, x, y); c.fillStyle = col; c.fillText(txt, x, y); c.restore(); };
  title('Kanha', 268, 350, INK.k, 112); title('vs', 540, 362, '#3A2E4A', 72); title('Radha', 806, 350, INK.r, 112);
  c.save(); c.fillStyle = '#E4F3DE'; c.beginPath(); c.roundRect(350, 432, 380, 58, 29); c.fill(); c.restore();
  title('#10  The mango', 540, 462, '#3A2E4A', 38, false);
  title('Who gets the', 520, 590, INK.r, 96);
  title('BIG mango?', 520, 720, '#E8861A', 136);
} });
