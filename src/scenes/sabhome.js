// sabhome.js: "Someone you love is wearing THIS mala? Send them this BEFORE they climb." (reel/sabarimala-home). The picture is rendered in Blender
// (blender/sabhome.py → out/sabhome_plates/p<frame>.jpg); this page lays each plate down and draws the 2D layer: captions, the four-things counter,
// sources, the health control room's number, and a card to save. No books and no price on this one. Facts: STORYBOARD.md.
LOOK.bloom = .06; LOOK.vignette = .40; LOOK.grain = .04;
const CAPY = 1415, GOLD = '#F4C46A', CREAM = '#FFF3DC', NUM = '04735 203232';
const BREAK = { 'Start walking *NOW.* | Not at the foot of the hill.': 'Start walking *NOW.* | Not at the foot | of the hill.', 'Because above that shrine, | it is *written:*': 'Because above | that shrine, | it is *written:*' };
VO.caps.map(k => ({ ...k, text: BREAK[k.text] || k.text })).forEach((k, i) => i === 0 ? say(-1, k.b, k.text, { at: k.at.map(() => -1), y: 1425, size: 64 }) : say(k.a, k.b, k.text, { y: CAPY, at: k.at }));
plates(window.PLATE_DIR || 'out/sabhome_plates', TL.CARD);
const inShot = (t, a, b) => t >= a - 1e-6 && t < b - 1e-6;
// the four things, ticked off one by one at the top of the safe band
const FOUR = [[TL.ONE, TL.TWO], [TL.TWO, TL.THREE], [TL.THREE, TL.PACE], [TL.PACE, TL.S9 - .45]];
function counter(c, t) {
  const k = fadeWin(t, TL.FOUR - .05, TL.S9 + .45, .3) * (1 - fadeWin(t, TL.S6B - .1, TL.S7 + .05, .12)); if (k <= 0) return;      // not over the shrine on the hill
  FOUR.forEach(([a, b], i) => {
    const x = 540 + (i - 1.5) * 108, y = 470, on = seg(t, a - .05, a + .15), done = seg(t, b - .05, b + .20), z = popK(t - TL.FOUR - i * .09) * (1 + .16 * on * (1 - done) * (1 + .5 * Math.exp(-Math.max(0, t - a) * 6)));
    c.save(); c.globalAlpha = k; c.translate(x, y); c.scale(z, z); c.shadowColor = on && done < 1 ? 'rgba(244,196,106,.75)' : 'rgba(0,0,0,.6)'; c.shadowBlur = 24; c.fillStyle = done > .5 ? '#2F7D4F' : on > .5 ? GOLD : 'rgba(10,8,14,.72)'; c.strokeStyle = done > .5 ? '#8FE0AE' : GOLD; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 38, 0, 7); c.fill(); c.shadowBlur = 0; c.stroke();
    if (done > .5) { c.strokeStyle = '#FFFFFF'; c.lineWidth = 8; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-16, 1); c.lineTo(-4, 14); c.lineTo(18, -13); c.stroke(); }
    c.restore(); if (done <= .5) text(c, String(i + 1), x, y + 3, '700 46px Poppins', on > .5 ? '#2A1206' : CREAM, { alpha: k * Math.min(1, z) });
  });
}
// the number, big enough to screenshot
function phone(c, t, a, b) {
  const k = fadeWin(t, a, b, .2); if (k <= 0) return; const y = 610, z = popK(t - a) * (1 + .02 * Math.sin((t - a) * 9));
  text(c, 'SABARIMALA HEALTH CONTROL ROOM', 540, y - 112, '700 34px Poppins', '#BFF3D0', { alpha: k, spacing: 2, maxW: 860, glow: ['rgba(0,0,0,.95)', 16] });
  c.save(); c.globalAlpha = k; c.translate(540, y); c.scale(z, z); c.fillStyle = '#157A3E'; c.strokeStyle = '#D9FFE6'; c.lineWidth = 5; c.shadowColor = 'rgba(40,220,120,.55)'; c.shadowBlur = 40; c.beginPath(); c.roundRect(-385, -72, 770, 144, 72); c.fill(); c.shadowBlur = 0; c.stroke(); c.restore();
  text(c, NUM, 540, y + 6, '700 104px Poppins', '#FFFFFF', { pop: t - a, alpha: k, maxW: 700 });
  text(c, 'or 108, ambulance', 540, y + 122, '700 46px Poppins', '#FFFFFF', { pop: t - a - .25, alpha: k, glow: ['rgba(0,0,0,.95)', 18] });
}
SHOTS.push({ a: 0, b: TL.CARD + .4, draw(c, u, t) {
  drawPlate(c);
  band(c, 1270, 1570, inShot(t, TL.S2, TL.S4) ? .30 : .52);
  srcTag(c, 'REPORT TO KERALA HIGH COURT · 2025–26', t, TL.N45 - .1, TL.S4, 1312);
  if (inShot(t, TL.S3, TL.S4)) plateFlash(c, t, TL.HEART + .08, '255,40,20', .22, 5);
  counter(c, t);
  srcTag(c, 'STATE HEALTH ADVISORY · NOV 2026', t, TL.BP - .1, TL.S6, 566);
  srcTag(c, 'STATE HEALTH ADVISORY · NOV 2026', t, TL.EAT, TL.S8B, 566);
  if (inShot(t, TL.CALL - .2, TL.S10)) band(c, 400, 800, .50 * seg(t, TL.CALL - .2, TL.CALL));
  phone(c, t, TL.CALL - .05, TL.S10);
  srcTag(c, 'CHANDOGYA UPANISHAD 6.8.7', t, TL.TAT - .25, TL.S11 - .05, 1290);
  if (inShot(t, TL.S10B, TL.S10C)) plateFlash(c, t, TL.TAT, '255,214,140', .26, 4);
  if (inShot(t, TL.S11B, TL.S12)) plateFlash(c, t, TL.CLIMB, '255,206,130', .16, 3);
  if (inShot(t, TL.S12, TL.S13)) plateFlash(c, t, TL.HOME + .42, '255,214,150', .14, 3);
} });
// ---------- the card: a list to save ----------
const LIST = [['His medicines', "Vratam or not, he doesn't stop them."], ['His legs', 'Start walking now, not at the hill.'], ['His doctor', 'Heart attack, stent, surgery? Ask first.'], ['His pace', 'Eat first. Drink water. Rest often.']];
function saveCard(c, u, t) {
  drawPlate(c); c.fillStyle = 'rgba(9,6,10,.80)'; c.fillRect(0, 0, W, H); glow(c, 480, 800, 780, '#7A3A10', .38, 'screen'); motes(c, { n: 46, seed: 61, box: [-50, 300, W + 50, 1900], r: 3, col: '#F4C46A', a: .5, vx: 6, vy: -26, t });
  const X = 490, pk = d => u - d;
  text(c, 'BEFORE HE CLIMBS', X, 462, '700 76px Cinzel', GOLD, { pop: pk(.05), spacing: 2, maxW: 860, glow: ['rgba(244,196,106,.45)', 26] });
  LIST.forEach(([h, s], i) => {
    const y = 580 + i * 134, k = popK(pk(.25 + i * .16)); if (k <= .01) return;
    c.save(); c.translate(122, y); c.scale(k, k); c.fillStyle = '#2F7D4F'; c.strokeStyle = '#8FE0AE'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 36, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#FFF'; c.lineWidth = 8; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-15, 1); c.lineTo(-4, 13); c.lineTo(17, -12); c.stroke(); c.restore();
    c.save(); c.globalAlpha = clamp(k); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#FFFFFF'; c.font = '700 46px Poppins'; c.fillText(h, 186, y - 22); c.fillStyle = '#F0DDBB'; c.font = '500 34px Poppins'; c.fillText(s, 186, y + 30); c.restore();
  });
  const k = popK(pk(1.0)) * (1 + .018 * Math.max(0, Math.sin(t * 4.5))); 
  text(c, 'CHEST PAIN OR BREATHLESS? STOP. CALL', X, 1128, '700 34px Poppins', '#FFB49A', { pop: pk(.95), maxW: 840, spacing: 1 });
  if (k > .01) { c.save(); c.translate(X, 1222); c.scale(k, k); c.fillStyle = '#157A3E'; c.strokeStyle = '#D9FFE6'; c.lineWidth = 4; c.shadowColor = 'rgba(40,220,120,.45)'; c.shadowBlur = 30; c.beginPath(); c.roundRect(-345, -62, 690, 124, 62); c.fill(); c.shadowBlur = 0; c.stroke(); c.restore(); }
  text(c, NUM, X, 1227, '700 84px Poppins', '#FFFFFF', { pop: pk(1.0), maxW: 620 });
  text(c, 'Sabarimala health control room · or 108', X, 1318, '500 34px Poppins', CREAM, { pop: pk(1.12), maxW: 840 });
  picture(c, PICS.logo, 196, 1424, 92, 92, { pop: pk(1.45), r: 46 });
  c.save(); c.globalAlpha = clamp(popK(pk(1.5))); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#FFFFFF'; c.font = '700 40px Poppins'; c.fillText('Save it. Send it to your Swami.', 264, 1402); c.fillStyle = '#F4C46A'; c.font = '500 34px Poppins'; c.fillText('Follow @therishikatha', 264, 1452); c.restore();
}
SHOTS.push({ a: TL.CARD, b: TL.END + 1, xf: .35, draw(c, u, t) { saveCard(c, u, t); } });
