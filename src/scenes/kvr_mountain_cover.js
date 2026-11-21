// kvr_mountain_cover.js: the cover of "Kanha vs Radha" #3 (cover.html): the title inside the grid's 3:4 crop (y 240–1680),
// both kids in the same pose: Kanha with a tiny Govardhan on his palm, proud; Radha with her water pot on hers, smug.
SHOTS.length = 0;
SHOTS.push({ a: 0, b: 1, draw(c) {
  c.fillStyle = '#FFF8EE'; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(540, 1200, 0, 540, 1200, 760); g.addColorStop(0, 'rgba(255,214,222,.5)'); g.addColorStop(1, 'rgba(255,214,222,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const S = .98, K = { ...K0, td: 0, land: 9, talk: 0, hL: [-168, -206], eL: [-1, .7], handL: 'open', hR: [84, -30], eR: [1, -.4], handR: 'fist', lean: .04, head: .06, look: [1, 0] };
  const R = { ...R0, td: 0, land: 9, eyes: 'closed', mouth: 'smug', brow: .3, browR: .3, lid: 0, hR: [180, -190], eR: [1, .8], handR: 'open', lean: -.1, head: -.02 };
  for (const x of [350, 740]) { c.save(); c.translate(x, 1634); c.scale(1, .2); const s = c.createRadialGradient(0, 0, 0, 0, 0, 190); s.addColorStop(0, 'rgba(150,90,110,.22)'); s.addColorStop(1, 'rgba(150,90,110,0)'); c.fillStyle = s; c.fillRect(-190, -190, 380, 380); c.restore(); }
  const AK = celKanha(c, 350, 1630, S, K), AR = celRadha(c, 740, 1630, S, R);
  miniHill(c, AK.handL[0], AK.handL[1], 1.3, 1, -1);
  celBegin(0); celMatki(c, AR.handR[0] + 22, AR.handR[1] - 12, 1.05, { water: true, tilt: .05 });
  celSparkle(c, 545, 900, 30, { rot: .3 }); celSparkle(c, 470, 820, 18, { rot: .8 }); celSparkle(c, 620, 1000, 16, { rot: .1 });
  const title = (txt, x, y, col, size, halo = true) => { c.save(); c.font = `700 ${size}px Kalam`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#FFF8EE'; c.lineWidth = 22; if (halo) c.strokeText(txt, x, y); c.fillStyle = col; c.fillText(txt, x, y); c.restore(); };
  title('Kanha', 268, 470, INK.k, 124); title('vs', 540, 482, '#3A2E4A', 80); title('Radha', 806, 470, INK.r, 124);
  c.save(); c.fillStyle = '#F7E6DC'; c.beginPath(); c.roundRect(250, 566, 580, 84, 42); c.fill(); c.restore();
  title('#3  One hand.', 540, 610, '#3A2E4A', 54, false);
} });
