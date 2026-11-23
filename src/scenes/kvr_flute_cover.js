// kvr_flute_cover.js: the cover of "Kanha vs Radha" #6 (cover.html): the title inside the grid's 3:4 crop (y 240–1680);
// Radha holding up Kanha's flute with a wink, the calf nuzzling her with heart eyes, Kanha aghast ("!?").
SHOTS.length = 0;
SHOTS.push({ a: 0, b: 1, draw(c) {
  c.fillStyle = '#FFF8EE'; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(540, 1200, 0, 540, 1200, 760); g.addColorStop(0, 'rgba(255,214,228,.55)'); g.addColorStop(1, 'rgba(255,214,228,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const GY = 1650, td = 12.3;
  const K = { ...K0, td, land: 9, flute: 'none', eyes: 'wide', look: [1, .2], mouth: 'o', hL: [-80, -20], hR: [80, -20], eL: [-1, .3], eR: [1, .3], handL: 'open', handR: 'open', tilt: .6, brow: .9, browR: .9, sweat: .9, blush: .4, head: .04 };
  const R = { ...R0, td, land: 9, eyes: ['open', 'closed'], look: [-1, 0], lid: 0, mouth: 'grin', hR: [96, -176], eR: [1, .3], handR: 'fist', blush: .7, head: -.04, brow: .3, browR: .3 };
  const CF = { ...C0, td, land: 9, eyes: 'heart', mouth: 'cat', head: .14, hx: 26, hy: 18, ears: .7, blush: 1 };
  shadow(c, 255, GY + 4, 180); shadow(c, 570, GY + 4, 190, .2); shadow(c, 860, GY + 4, 180);
  const AC = celCalf(c, 545, GY, 1.0, CF);
  const AK = celKanha(c, 255, GY, .95, K), AR = celRadha(c, 860, GY, .95, R);
  celBegin(0); CEL.n = 60; celFlute(c, AR.handR[0], AR.handR[1] + 4, 290, -1.2, 0); celOval(c, AR.handR[0], AR.handR[1], 19, 17, CEL_RADHA.skin, { w: 4 });
  celSparkle(c, AR.handR[0] + 70, AR.handR[1] - 150, 30, { rot: .3 });
  celMark(c, AK.top[0] + 130, AK.top[1] + 70, .9, '!?');
  [[-70, -120, 30], [40, -170, 24], [-10, -230, 18]].forEach(([dx, dy, r], i) => celHeart(c, AC.head[0] + dx, AC.head[1] + dy, r, { rot: (i % 2 ? .2 : -.2) }));
  const title = (txt, x, y, col, size, halo = true) => { c.save(); c.font = `700 ${size}px Kalam`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#FFF8EE'; c.lineWidth = 22; if (halo) c.strokeText(txt, x, y); c.fillStyle = col; c.fillText(txt, x, y); c.restore(); };
  title('Kanha', 268, 420, INK.k, 124); title('vs', 540, 432, '#3A2E4A', 80); title('Radha', 806, 420, INK.r, 124);
  c.save(); c.fillStyle = '#FBE3EC'; c.beginPath(); c.roundRect(190, 516, 700, 84, 42); c.fill(); c.restore();
  title('#6  It’s not YOU… it’s the FLUTE!', 540, 560, '#3A2E4A', 46, false);
} });
