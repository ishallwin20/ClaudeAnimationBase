// kvr_brahma_cover.js: the cover of "Kanha vs Radha" #8 (cover.html): the title inside the grid's 3:4 crop (y 240–1680);
// the three gopa boys and the calf in a row, whistling, Radha cross with her empty pot: "Which one is KANHA?"
SHOTS.length = 0;
SHOTS.push({ a: 0, b: 1, draw(c) {
  c.fillStyle = '#FFF8EE'; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(540, 1250, 0, 540, 1250, 780); g.addColorStop(0, 'rgba(255,214,228,.5)'); g.addColorStop(1, 'rgba(255,214,228,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const GY = 1600, td = .2, k = 1;
  const pose = i => { const P = { ...GK[i][0][1], td, land: 9 }; Object.assign(P, GOPAS[i].P); return P; };
  celCalf(c, CALF.x, GY - 50, CALF.s, { ...CALF0, td, land: 9 });
  c.save(); c.translate(CALF.x + 98, GY - 250); c.rotate(.75); c.scale(.24, .24); celPeacockFeather(c, CEL_KANHA); c.restore();
  const AG = [];
  for (const i of [0, 2, 1]) { const G = GOPAS[i]; shadow(c, G.x, GY - (GROUND - G.y) * k + 4, 130); const ik = CEL.inkK; CEL.inkK = 1.2; AG[i] = celKanha(c, G.x, GY - (GROUND - G.y) * k, G.s * k, pose(i), { gopa: G.gopa, pal: G.pal, seed: 40 * i }); CEL.inkK = ik;
    if (G.butter) { const [mx, my] = AG[i].mouth, s = G.s * k; celButter(c, mx + 46 * s, my - 4 * s, 15 * s, CEL_KANHA, 1); celButter(c, mx - 92 * s, my - 30 * s, 11 * s, CEL_KANHA, 2); } }
  shadow(c, RXp, GY + 4, 120);
  const ik = CEL.inkK; CEL.inkK = 1.2; const AR = celRadha(c, RXp, GY, RS, { ...R0, td, land: 9, lid: .45 }); CEL.inkK = ik;
  celBegin(td); CEL.n = 1200; celMatki(c, EMPTYX, GY, .52, { empty: true, tilt: 1.42 });
  celMark(c, 236, 1090, .9, '?'); celMark(c, 470, 1060, 1, '?'); celMark(c, 690, 1090, .9, '?');
  const title = (txt, x, y, col, size, halo = true) => { c.save(); c.font = `700 ${size}px Kalam`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#FFF8EE'; c.lineWidth = 22; if (halo) c.strokeText(txt, x, y); c.fillStyle = col; c.fillText(txt, x, y); c.restore(); };
  title('Kanha', 268, 360, INK.k, 112); title('vs', 540, 372, '#3A2E4A', 72); title('Radha', 806, 360, INK.r, 112);
  title('Which one is', 540, 560, '#3A2E4A', 92); title('KANHA?', 540, 700, INK.k, 170);
  c.save(); c.fillStyle = '#FBE3EC'; c.beginPath(); c.roundRect(300, 810, 480, 70, 35); c.fill(); c.restore();
  title('#8  Find him!', 540, 846, '#3A2E4A', 44, false);
} });
