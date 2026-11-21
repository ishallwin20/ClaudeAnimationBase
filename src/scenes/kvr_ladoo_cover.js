// kvr_ladoo_cover.js: the cover of "Kanha vs Radha" #4 (cover.html): the title inside the grid's 3:4 crop (y 240–1680);
// Kanha with his round full tummy and a BURP, Radha at her prayer peeking with one eye, the ladoos untouched before the murti.
SHOTS.length = 0;
SHOTS.push({ a: 0, b: 1, draw(c) {
  c.fillStyle = '#FFF8EE'; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(540, 1200, 0, 540, 1200, 760); g.addColorStop(0, 'rgba(255,214,222,.5)'); g.addColorStop(1, 'rgba(255,214,222,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const GY = 1640, S = .92;
  const K = { ...K0, td: 0, land: 9, talk: 0, eyes: 'happy', mouth: 'cat', belly: 1, lean: 0, head: .1, hL: [-58, -72], hR: [58, -70], eL: [-1, -.2], eR: [1, -.2], handL: 'open', handR: 'open', blush: .8, brow: .5, browR: .5, tilt: 0, look: [0, 0] };
  const R = { ...R0, td: 0, land: 9, eyes: ['open', 'closed'], look: [-1, 0], lid: 0, mouth: 'o', hL: [-14, -100], hR: [14, -100], eL: [-1, -.6], eR: [1, -.6], handL: 'pray', handR: 'pray', head: .04, blush: .5, brow: .6, browR: .6 };
  shadow(c, 870, GY + 4, 250, .2);
  const SH = celShrine(c, 870, GY, .86, 1.2, { glow: .6 });
  shadow(c, 215, GY + 4, 170); shadow(c, 545, GY + 4, 160);
  const AK = celKanha(c, 215, GY, S, K), AR = celRadha(c, 545, GY, S, R);
  celBegin(0); celThali(c, SH.step[0] - 10, SH.step[1] - 8, .66);
  T = 9.6; burpWord(c, AK.head[0] + 60, AK.head[1] - 300, .5);
  celSparkle(c, 660, 1060, 26, { rot: .3 }); celSparkle(c, 720, 1000, 16, { rot: .8 });
  const title = (txt, x, y, col, size, halo = true) => { c.save(); c.font = `700 ${size}px Kalam`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#FFF8EE'; c.lineWidth = 22; if (halo) c.strokeText(txt, x, y); c.fillStyle = col; c.fillText(txt, x, y); c.restore(); };
  title('Kanha', 268, 420, INK.k, 124); title('vs', 540, 432, '#3A2E4A', 80); title('Radha', 806, 420, INK.r, 124);
  c.save(); c.fillStyle = '#F7E6DC'; c.beginPath(); c.roundRect(220, 516, 640, 84, 42); c.fill(); c.restore();
  title('#4  Feed ME instead!', 540, 560, '#3A2E4A', 54, false);
} });
