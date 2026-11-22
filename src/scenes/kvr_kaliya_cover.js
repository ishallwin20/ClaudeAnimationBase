// kvr_kaliya_cover.js: the cover of "Kanha vs Radha" #5 (cover.html): the title inside the grid's 3:4 crop (y 240–1680);
// Kanha bawling with his kajal running, Radha sweetly holding up Yashoda's stick, a smug little Kaliya with footprints on his hoods.
SHOTS.length = 0;
SHOTS.push({ a: 0, b: 1, draw(c) {
  c.fillStyle = '#FFF8EE'; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(540, 1200, 0, 540, 1200, 760); g.addColorStop(0, 'rgba(220,214,255,.5)'); g.addColorStop(1, 'rgba(220,214,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const GY = 1630, td = 11.4;
  const K = { ...K0, td, land: 9, talk: 0, eyes: 'squeeze', mouth: 'wail', cry: 1, kajal: .8, head: -.1, lean: 0, hL: [-56, -196], hR: [56, -190], eL: [-1, .4], eR: [1, .4], handL: 'fist', handR: 'fist', tilt: 1, blush: .7, fL: [-44, 0], fR: [44, 0], kL: [-1, -.3], kR: [1, -.3], hip: [0, -112] };
  const R = { ...R0, td, land: 9, eyes: 'closed', mouth: 'smile', hR: [96, -190], eR: [1, .2], handR: 'fist', hL: [-70, -56], eL: [-1, -.8], handL: 'fist', head: .06, brow: .4, browR: .4, blush: .5 };
  const L = { ...KL0, td, land: 9, eyes: ['open', 'closed'], look: [1, 0], mouth: 'smug', side: 'happy', tilt: 0, prints: 1, tongue: .8, blush: .6 };
  shadow(c, 250, GY + 4, 200, .22); shadow(c, 560, GY + 4, 150); shadow(c, 880, GY + 4, 150);
  const AL = celKaliya(c, 250, GY, .74, L);
  const AK = celKanha(c, 560, GY, .8, K), AR = celRadha(c, 880, GY, .8, R);
  celBegin(0); celStick(c, AR.handR[0], AR.handR[1] + 6, 240, .18); celOval(c, AR.handR[0], AR.handR[1] + 2, 19, 17, CEL_RADHA.skin, { shade: [CEL_RADHA.sh, 4, 5], w: 4 });
  T = 11.4; waahWord(c, 600, 880, .5);
  celSparkle(c, AR.handR[0] + 52, AR.handR[1] - 170, 28, { rot: .3 });
  const title = (txt, x, y, col, size, halo = true) => { c.save(); c.font = `700 ${size}px Kalam`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#FFF8EE'; c.lineWidth = 22; if (halo) c.strokeText(txt, x, y); c.fillStyle = col; c.fillText(txt, x, y); c.restore(); };
  title('Kanha', 268, 420, INK.k, 124); title('vs', 540, 432, '#3A2E4A', 80); title('Radha', 806, 420, INK.r, 124);
  c.save(); c.fillStyle = '#ECE6FA'; c.beginPath(); c.roundRect(170, 516, 740, 84, 42); c.fill(); c.restore();
  title('#5  Not even Maiya’s stick?', 540, 560, '#3A2E4A', 52, false);
} });
