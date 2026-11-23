// kvr_gift_cover.js: the cover of "Kanha vs Radha" #7 (cover.html): the title inside the grid's 3:4 crop (y 240–1680);
// Radha in his colours in the flower-hung doorway, arms out, "ta-da"; Kanha starry-eyed beside the gopas' gifts.
SHOTS.length = 0;
SHOTS.push({ a: 0, b: 1, draw(c) {
  c.fillStyle = '#FFF8EE'; c.fillRect(0, 0, W, H);
  const d = c.createLinearGradient(0, 0, 0, H); d.addColorStop(0, 'rgba(255,186,150,.5)'); d.addColorStop(1, 'rgba(255,226,200,.25)'); c.fillStyle = d; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(560, 1250, 0, 560, 1250, 760); g.addColorStop(0, 'rgba(255,214,228,.5)'); g.addColorStop(1, 'rgba(255,214,228,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const GY = 1640, td = 14.6, S = .95, DXc = 790;
  const hut = { curtain: 1, heap: 1, toran: 1, light: 1 };
  celBegin(td); CEL.n = 900; celHut(c, DXc, GY, 1.12, td, { ...hut, part: 'back' });
  for (const x of [DXc - 262, DXc + 262]) { celBegin(td); CEL.n = 950 + x; celDiya(c, x, GY + 2, 1, 1.3, 1); }
  PILE.forEach(([kind, px, lift, s, o], i) => { celBegin(td); CEL.n = 1000 + i * 20; celGift(c, px - 20, GY - lift * 1.05, s * 1.05, kind, o); });
  celBegin(td); CEL.n = 900; celHut(c, DXc, GY, 1.12, td, { ...hut, part: 'front' });
  shadow(c, 330, GY + 4, 180); shadow(c, DXc, GY + 4, 180);
  const R = { ...R0, td, land: 9, eyes: 'happy', mouth: 'grin', blush: .9 };
  const AR = celRadha(c, DXc, GY, S, R, { pal: CEL_RADHA_PIT });
  const K = { ...K0, td, land: 9, eyes: 'sparkle', look: [1, -.05], mouth: 'o', blush: 1, tilt: .5, brow: .6, browR: .6, lean: 0, head: .05, hL: [-60, -150], hR: [60, -150], eL: [-1, .8], eR: [1, .8], handL: 'fist', handR: 'fist' };
  const AK = celKanha(c, 330, GY, S, K);
  [[-170, -380], [190, -420], [-200, -120], [210, -150]].forEach(([dx, dy], i) => celSparkle(c, DXc + dx, GY + dy - 60, 34 - i * 3, { rot: i }));
  [[-80, -150, 32], [70, -200, 26], [-20, -260, 20]].forEach(([dx, dy, r], i) => celHeart(c, AK.head[0] + dx, AK.head[1] + dy - 60, r, { rot: (i % 2 ? .2 : -.2) }));
  [[560, 900, 0], [640, 1000, 3], [980, 860, 2], [470, 1060, 5]].forEach(([x, y, i]) => celPetal(c, x, y, 18, i, BITS[i]));
  const title = (txt, x, y, col, size, halo = true) => { c.save(); c.font = `700 ${size}px Kalam`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#FFF8EE'; c.lineWidth = 22; if (halo) c.strokeText(txt, x, y); c.fillStyle = col; c.fillText(txt, x, y); c.restore(); };
  title('Kanha', 268, 400, INK.k, 124); title('vs', 540, 412, '#3A2E4A', 80); title('Radha', 806, 400, INK.r, 124);
  c.save(); c.fillStyle = '#FBE3EC'; c.beginPath(); c.roundRect(170, 496, 740, 84, 42); c.fill(); c.restore();
  title('#7  The best birthday gift…', 540, 540, '#3A2E4A', 48, false);
} });
