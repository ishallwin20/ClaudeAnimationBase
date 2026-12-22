// sleep.js: "Last night, you slept the WRONG WAY" (ad 158). The picture is rendered in Blender (blender/sleep.py →
// out/sleep_plates/p<frame>.jpg); this page lays each plate down and draws the 2D layer: captions, sources, the verse, the ask,
// the ₹999 card. Facts (STORYBOARD.md): Markandeya Purana 34.50–51, Vishnu Purana 3.11, Sushruta Samhita, Sutrasthana 19.
LOOK.bloom = .06; LOOK.vignette = .46; LOOK.grain = .04;
const CAPY = 1420, GOLD = '#F4C46A', CREAM = '#FFF3DC', RED = '#FF4B36', DEVA = '"Tiro Devanagari Sanskrit"';
say(-1, VO.lines.hook.end + .16, 'Last night, you slept | the *WRONG WAY.*', { at: Array(7).fill(-1), y: CAPY });
VO.caps.forEach(k => { if (k.id !== 'hook') say(k.a, k.b, k.text, { y: k.y ?? CAPY, at: k.at }); });
plates(window.PLATE_DIR || 'out/sleep_plates', TL.CARD);

// a red cross that slams onto a tracked point
function cross(c, p, t, at, b, r = 62) {
  const k = fadeWin(t, at - .04, b, .1); if (k <= 0 || !p || p[2] <= 0) return; const z = 1 + .8 * Math.exp(-(t - at + .04) * 14);
  c.save(); c.globalAlpha = k; c.translate(p[0], p[1]); c.scale(z, z); c.strokeStyle = RED; c.lineCap = 'round'; c.lineWidth = 20; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 18;
  c.beginPath(); c.moveTo(-r, -r); c.lineTo(r, r); c.moveTo(r, -r); c.lineTo(-r, r); c.stroke(); c.restore();
}
// a line of verse in the upper band, with a word that burns red when it is spoken
function verse(c, words, y, t, a, b, size, sub) {
  const k = fadeWin(t, a, b, .25); if (k <= 0) return; c.save(); c.font = `${size}px ${DEVA}`; const gap = size * .32, w = words.map(d => c.measureText(d[0]).width), tot = w.reduce((p, q) => p + q, 0) + gap * (words.length - 1); c.restore();
  let x = 540 - tot / 2; words.forEach((d, i) => { const hot = d[1] != null && t >= d[1] - .05; text(c, d[0], x + w[i] / 2, y, `${size}px ${DEVA}`, hot ? '#FF7A5E' : '#FFE9BC', { alpha: k, glow: [hot ? 'rgba(255,40,10,.95)' : 'rgba(8,6,20,.95)', hot ? 36 : 20] }); x += w[i] + gap; });
  if (sub) text(c, sub, 540, y + size + 6, 'italic 40px Marcellus', CREAM, { alpha: k, glow: ['rgba(0,0,0,.95)', 14] });
}
// a letter chip of the ask
function chip(c, big, x, y, t, at, good) {
  const k = seg(t, at - .1, at + .05); if (k <= 0) return; const z = popK(t - at + .1) * (1 + .02 * Math.sin(t * 6 + x));
  c.save(); c.translate(x, y); c.scale(z, z); c.fillStyle = 'rgba(8,10,24,.80)'; c.strokeStyle = good ? GOLD : RED; c.lineWidth = 6; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 24; c.beginPath(); c.arc(0, 0, 78, 0, 7); c.fill(); c.stroke(); c.restore();
  text(c, big, x, y + 3, '700 80px Poppins', '#FFFFFF', { alpha: k });
}

SHOTS.push({ a: 0, b: TL.CARD + .4, draw(c, u, t) {
  drawPlate(c);
  // 1 the hook, then west
  if (t < TL.S2) { plateFlash(c, t, TL.WEST, '255,40,20', .16, 6); cross(c, trackAt('W', t), t, TL.WEST + .02, TL.S2, 50); }
  // 2 never
  if (t >= TL.S2 && t < TL.S3) {
    srcTag(c, 'MĀRKAṆḌEYA PURĀṆA 34.50', t, TL.MARK, TL.S3, 470);
    band(c, 510, 760, .55 * fadeWin(t, TL.MARK + .5, TL.S3));
    verse(c, [['नोदक्शिराः', TL.NN], ['स्वपेज्जातु', null], ['न', null], ['च', null], ['प्रत्यक्शिराः', TL.NW]], 600, t, TL.MARK + .5, TL.S3, 58, 'never with the head to the north, nor to the west');
    cross(c, trackAt('N', t), t, TL.NN, TL.S3, 48); cross(c, trackAt('W', t), t, TL.NW, TL.S3, 48); plateFlash(c, t, TL.NEVER, '255,40,20', .20, 5);
  }
  // 3 why
  srcTag(c, 'VIṢṆU PURĀṆA 3.11', t, TL.VISH, TL.S4, 1235);
  if (t >= TL.S3 && t < TL.S4) { const k = seg(t, TL.ILL - .2, TL.ILL + .4); c.save(); c.fillStyle = `rgba(20,60,90,${.20 * k})`; c.fillRect(0, 0, W, H); c.restore(); }
  // 5 the star of Agastya
  if (t >= TL.S5 && t < TL.S6) { const p = trackAt('star', t), k = seg(t, TL.S5 + .1, TL.AGAST - .2), tw = 1 + .14 * Math.sin(t * 9) * Math.sin(t * 3.1), z = (.6 + .9 * k + .8 * Math.exp(-Math.max(0, t - TL.AGAST) * 4) * (t > TL.AGAST)) * tw;
    glow(c, p[0], p[1], 190 * z, '#FFC76A', .55, 'screen'); glow(c, p[0], p[1], 46 * z, '#FFF4DC', 1, 'screen');
    c.save(); c.globalCompositeOperation = 'screen'; c.translate(p[0], p[1]); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); const g = c.createLinearGradient(0, 0, 150 * z, 0); g.addColorStop(0, 'rgba(255,230,180,.95)'); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -4.5); c.lineTo(150 * z, 0); c.lineTo(0, 4.5); c.fill(); } c.restore();
    text(c, 'अगस्त्य', p[0], p[1] + 130, `58px ${DEVA}`, '#FFE9BC', { alpha: seg(t, TL.AGAST - .1, TL.AGAST + .15), pop: t - TL.AGAST + .1, glow: ['rgba(6,10,30,.95)', 20] }); }
  // 6 the dawn, Indra's side
  if (t >= TL.S6 && t < TL.S7) { const p = trackAt('sun', t); glow(c, p[0], p[1], 620, '#FFA04A', .34 * seg(t, TL.S6, TL.INDRA + .3), 'screen'); }
  // 7–9 Sushruta's ward
  srcTag(c, 'SUŚRUTA SAṂHITĀ, SŪTRA 19', t, TL.WARD - .7, TL.S8, 470);
  if (t >= TL.S8 && t < TL.S9) plateFlash(c, t, TL.WEAPON, '220,235,255', .16, 6);
  if (t >= TL.S9 && t < TL.S10) { plateFlash(c, t, TL.BLOOD + .2, '225,238,255', .30, 6); }
  // 10 the gods
  if (t >= TL.S10 && t < TL.S12) { const k = seg(t, TL.QEAST, TL.GODS + .3); motes(c, { n: 60, seed: 19, box: [40, 420, 1040, 1700], r: 3.2, col: '#FFD98A', a: .8 * k, vx: -14, vy: -18, t }); glow(c, 1000, 620, 760, '#FFB04A', .20 * k, 'screen'); if (t < TL.S11) plateFlash(c, t, TL.QEAST + .1, '255,210,140', .22, 2.5); }
  // 12 the phone: what it says
  if (t >= TL.PILLOW && t < TL.S13) { const p = trackAt('dial', t); glow(c, p[0], p[1], 420, '#FFB84A', .16 * seg(t, TL.PILLOW + .1, TL.PILLOW + .4), 'screen'); bigWord(c, 'EAST', t, TL.PILLOW + .02, TL.S13 + .25, 425, { font: '700 150px Cinzel', glow: 'rgba(90,40,0,.95)' }); }
  // 13 the ask
  if (t >= TL.S13) { band(c, 380, 760, .72 * seg(t, TL.WHERE, TL.WHERE + .3)); text(c, 'COMMENT YOURS', 540, 480, '700 76px Cinzel', GOLD, { pop: t - TL.YOUR + .1, spacing: 4, glow: ['rgba(8,6,20,.95)', 30] });
    [['N', TL.AN, 0], ['S', TL.AS, 1], ['E', TL.AE, 1], ['W', TL.AW, 0]].forEach((d, i) => chip(c, d[0], 540 + (i - 1.5) * 190, 640, t, d[1], d[2])); }
  band(c, 1290, 1570, .46);
} });
// ---------- the card: the New Year sale (all 9 books ₹999 till 31 Dec) ----------
function card999(c, u, t) {
  sky(c, [[0, '#04100E'], [900, '#0F2A27'], [1920, '#050E0C']]);
  glow(c, 470, 950, 760, '#2E5F5A', .55, 'screen');
  motes(c, { n: 60, seed: 61, box: [-50, 300, W + 50, 1900], r: 3, col: '#F4C46A', a: .6, vx: 6, vy: -26, t });
  const X = 470, pk = d => u - d;
  picture(c, PICS.logo, X, 470, 110, 110, { pop: pk(.15), r: 55 });
  text(c, 'NEW YEAR SALE', X, 585, '700 64px Cinzel', GOLD, { pop: pk(.3), glow: ['rgba(244,196,106,.5)', 26], spacing: 4 });
  for (let i = 0; i < 9; i++) {
    const cx = X + (i % 3 - 1) * 168, cy = 742 + Math.floor(i / 3) * 168;
    picture(c, PICS['book' + (i + 1)], cx, cy, 148, 148, { rot: (hash(i + 4) - .5) * .08 + Math.sin(t * 1.2 + i) * .006, pop: pk(.45 + i * .05), r: 8, shadow: 18 });
  }
  text(c, '9 BOOKS · ₹999 ONLY', X, 1212, '700 58px Poppins', '#FFFFFF', { pop: pk(1.0), maxW: 860 });
  text(c, 'Sale live till 31 Dec', X, 1272, '500 36px Poppins', '#FF9A6A', { pop: pk(1.15) });
  const k = popK(pk(1.35)) * (1 + .03 * Math.max(0, Math.sin(t * 5)));
  if (k > .01) { c.save(); c.translate(X, 1360); c.scale(k, k); c.fillStyle = '#F15A24'; c.shadowColor = 'rgba(241,90,36,.6)'; c.shadowBlur = 30; c.beginPath(); c.roundRect(-220, -44, 440, 88, 44); c.fill(); c.restore(); }
  text(c, 'rishikatha.com', X, 1363, '700 52px Poppins', '#FFFFFF', { pop: pk(1.35) });
  text(c, 'Link in bio', X, 1440, '500 36px Poppins', '#CFE3DF', { pop: pk(1.55) });
  text(c, 'Follow @therishikatha for more!', X, 1490, '500 36px Poppins', '#CFE3DF', { pop: pk(1.75), maxW: 860 });
}
SHOTS.push({ a: TL.CARD, b: TL.END + 1, xf: .35, draw(c, u, t) { card999(c, u, t); } });
