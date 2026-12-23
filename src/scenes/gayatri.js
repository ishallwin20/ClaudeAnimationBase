// gayatri.js: "Your GAYATRI MANTRA is one syllable SHORT" (ad 157). The picture is rendered in Blender (blender/gayatri.py →
// out/gayatri_plates/p<frame>.jpg); this page lays each plate down and draws the 2D layer: captions, the eight syllable
// slots over the eight fingers, the search for Gayatri's name in the verse, sources, the ask and the ₹999 card.
// Facts (STORYBOARD.md): Rigveda 3.62.10 as handed down has 7 + 8 + 8 syllables; a gayatri foot has 8 (Brihadaranyaka Up. 5.14.1);
// Manu 2.81 names Om + the three vyahritis apart from the three-footed Savitri: the opening is not one of the three lines.
// Pingala 3.2 "iyādipūraṇaḥ" and Halayudha's example on it, "tat savitur vareṇiyam"; Sayana on RV 5.81.4 (Savitr before the rising).
LOOK.bloom = .05; LOOK.vignette = .42; LOOK.grain = .04;
const CAPY = 1410;
const GOLD = '#F4C46A', CREAM = '#FFF3DC', RED = '#FF5B45', DEVA = '"Tiro Devanagari Sanskrit"';
const Y = [1, 2, 3, 4, 5, 6, 7].map(i => TL['Y' + i]), N = [1, 2, 3, 4].map(i => TL['N' + i]);
say(-1, VO.lines.hook.end + .16, 'Your *GAYATRI MANTRA* | is one syllable *SHORT.*', { at: Array(7).fill(-1), y: CAPY });
VO.caps.forEach(k => {
  if (k.id === 'hook') return;
  const o = { y: k.y ?? CAPY, at: k.at };
  if (k.id === 'tat') o.at = Y;
  if (k.id === 'va') o.at = N;
  if (k.id === 'om' || k.id === 'chant') return;       // the chant has its verse on screen
  say(k.a, k.b, k.text, o);
});
plates(window.PLATE_DIR || 'out/gayatri_plates', TL.CARD);   // PLATE_DIR: small preview plates (out/gayatri_bl/prev.html)

// how lit each fingertip flame is (the same clock as hands_t() in blender/gayatri.py)
const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
function lit(t) {
  const pop = a => sm((t - a + .03) / .13), die = (a, d = .12) => 1 - sm((t - a) / d);
  if (t < TL.S2) { const out = TL.COUNT - .12; if (t < out + .25) return [0, 1, 2, 3, 4, 5, 6].map(i => die(out + .02 * i)).concat(die(TL.SHORT - .04, .16)); return Y.map(pop).concat(0); }
  if (t < TL.S4) { const b = die(TL.STRETCH - .05, .2); return [1, 1, 1, 1, ...N.slice(0, 3).map(n => Math.max(b, pop(n))), pop(N[3])]; }
  return [1, 1, 1, 1, 1, 1, 1, sm((t - TL.ASK8 + .1) / .15) * (.62 + .38 * Math.sin(t * 21) * Math.sin(t * 7.3))];
}
const POV = t => t < TL.S2 || (t >= TL.S3 && t < TL.S4) || t >= TL.S10;
function flameGlow(c, t) {
  if (!POV(t) || t >= TL.CARD + .3) return;
  lit(t).forEach((k, i) => { if (k <= .02) return; const p = trackAt('f' + (i + 1), t), s = .34 / Math.max(.2, p[2]) * 1.6;
    glow(c, p[0], p[1] - 34 * s, 150 * s, '#FF8A2A', .50 * k, 'screen'); glow(c, p[0], p[1] - 14 * s, 34 * s, '#FF6A10', .55 * k, 'multiply'); });
}
// smoke from the flame that dies
function smoke(c, p, t, t0) {
  const u = (t - t0) / 1.0; if (u <= 0 || u >= 1 || !p) return;
  c.save(); c.globalCompositeOperation = 'screen'; c.lineCap = 'round'; c.filter = 'blur(11px)';
  for (let j = 0; j < 2; j++) { c.globalAlpha = .42 * (1 - u) * Math.min(1, u * 6); c.strokeStyle = '#C9C4D6'; c.lineWidth = 9 + 22 * u; c.beginPath();
    for (let k = 0; k <= 16; k++) { const v = k / 16, y = p[1] - 20 - v * 330 * easeOut(u) - 60 * u, x = p[0] + Math.sin(v * 5 + j * 1.4 + t * 2.4) * 26 * v + j * 10 * v; k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  c.restore();
}
// the row of eight slots: one syllable a finger. at[i] = when syllable i lands (null = never)
const SX = i => 540 + (i - 3.5) * 100;
function slots(c, syl, at, t, a, b, y, hole) {
  const k = fadeWin(t, a, b, .2); if (k <= 0) return;
  band(c, y - 150, y + 150, .5 * k);
  for (let i = 0; i < 8; i++) {
    const x = SX(i), on = at[i] != null && t >= at[i] - .04, q = on ? Math.exp(-(t - at[i] + .04) * 7) : 0, bad = hole && i === 7 && t >= hole;
    c.save(); c.globalAlpha = k; c.translate(x, y); const z = 1 + .28 * q + (bad ? .07 * Math.sin(t * 9) : 0); c.scale(z, z);
    c.fillStyle = on ? 'rgba(70,32,4,.88)' : 'rgba(10,9,20,.66)'; c.strokeStyle = bad ? RED : on ? GOLD : 'rgba(255,243,220,.42)'; c.lineWidth = bad ? 6 : on ? 4 : 2.5; if (!on) c.setLineDash([10, 8]);
    if (on || bad) { c.shadowColor = bad ? RED : '#FF9A30'; c.shadowBlur = 14 + 40 * q; }
    c.beginPath(); c.roundRect(-45, -60, 90, 120, 16); c.fill(); c.stroke(); c.restore();
    if (on) text(c, syl[i], x, y - 6, `${syl[i].length > 3 ? 42 : 54}px ${DEVA}`, '#FFE2A0', { alpha: k, pop: t - at[i] + .1 });
    if (bad && !on) text(c, '?', x, y, '700 70px Poppins', RED, { alpha: k, pop: t - hole });
    text(c, String(i + 1), x, y + 92, '700 34px Poppins', bad ? RED : on ? GOLD : 'rgba(255,243,220,.6)', { alpha: k });
  }
}
// one line of the verse with its words lighting: words [[deva, time], ...]
function verseLine(c, words, y, t, k, size = 58, hot = -1, hotAt = 0) {
  c.save(); c.font = `${size}px ${DEVA}`; const gap = size * .34, w = words.map(d => c.measureText(d[0]).width), tot = w.reduce((a, b) => a + b, 0) + gap * (words.length - 1); c.restore();
  let x = 540 - tot / 2;
  words.forEach((d, i) => { const on = seg(t, d[1] - .05, d[1] + .12), h = i === hot && t >= hotAt;
    text(c, d[0], x + w[i] / 2, y, `${size}px ${DEVA}`, h ? '#FFC23A' : on > .5 ? '#FFE9BC' : 'rgba(255,243,220,.55)', { alpha: k, glow: [h ? 'rgba(255,120,10,1)' : 'rgba(8,6,20,.95)', h ? 40 : 18] }); x += w[i] + gap; });
}
const OPENING = 'ॐ भूर्भुवः स्वः';
const C1 = TL.C1, C2 = TL.C2, C3 = TL.C3;
const VERSE = [[['तत्', C1], ['सवितुर्', C1 + .4], ['वरेण्यं', C1 + 1.05]], [['भर्गो', C2], ['देवस्य', C2 + .5], ['धीमहि', C2 + 1.2]], [['धियो', C3], ['यो', C3 + .45], ['नः', C3 + .75], ['प्रचोदयात्', C3 + 1.2]]];
// the opening, chanted before the verse and not one of its three lines
const OPEN = [['ॐ', TL.O1], ['भूर्भुवः', TL.O2], ['स्वः', TL.O4]];
// a search field: "Gayatri", then the count of what it found
function search(c, t, a, b, y) {
  const k = fadeWin(t, a, b, .22); if (k <= 0) return; const no = t >= TL.NOT + .12, s = .8 + .2 * popK(t - a), sh = no ? Math.sin((t - TL.NOT) * 55) * 14 * Math.exp(-(t - TL.NOT - .12) * 7) : 0;
  c.save(); c.globalAlpha = k; c.translate(540 + sh, y); c.scale(s, s); c.fillStyle = 'rgba(255,250,240,.95)'; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 24; c.beginPath(); c.roundRect(-350, -48, 700, 96, 48); c.fill(); c.shadowBlur = 0;
  c.strokeStyle = no ? RED : '#8A7560'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.arc(-296, -5, 17, 0, 7); c.moveTo(-283, 9); c.lineTo(-269, 23); c.stroke(); c.restore();
  const n = Math.floor(clamp((t - TL.FIND - .25) / .55) * 7); c.save(); c.globalAlpha = k; c.font = '700 46px Poppins'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#2B1A10'; c.fillText('Gayatri'.slice(0, n) + (Math.sin(t * 9) > 0 && !no ? '|' : ''), 540 - 236 + sh, y + 3); c.restore();
  if (no) text(c, '0 found', 540 + 225 + sh, y + 2, '700 42px Poppins', '#E03020', { alpha: k, pop: t - TL.NOT - .1 });
}
function chip(c, big, small, x, y, t, at, s) {
  const k = seg(t, at - .1, at + .05); if (k <= 0) return; const z = popK(t - at + .1) * (1 + .025 * Math.sin(t * 7 + s));
  c.save(); c.translate(x, y); c.scale(z, z); c.fillStyle = '#F15A24'; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 24; c.beginPath(); c.roundRect(-205, -78, 410, 156, 46); c.fill(); c.restore();
  text(c, big, x, y - 25, '700 58px Poppins', '#FFFFFF', { alpha: k, spacing: 2 }); text(c, small, x, y + 36, `700 34px Poppins`, '#FFE7D4', { alpha: k });
}

SHOTS.push({ a: 0, b: TL.CARD + .4, draw(c, u, t) {
  drawPlate(c); flameGlow(c, t);
  band(c, 1260, 1580, t >= TL.S7 && t < TL.S8 ? .26 : .42);
  // 1 the hook: the eighth flame dies
  smoke(c, trackAt('f8', TL.SHORT), t, TL.SHORT); if (t < TL.COUNT) plateFlash(c, t, TL.SHORT, '120,130,190', .22, 6);
  // 2 count: tat sa vi tur va re ṇyam … ?
  slots(c, ['तत्', 'स', 'वि', 'तुर्', 'व', 'रे', 'ण्यं', ''], [...Y, null], t, TL.COUNT + .1, TL.S2, 560, TL.SHOULD - .12);
  // 3 the rhythm: three lines of eight, and the lamp that stays dark
  if (t >= TL.S2 && t < TL.S3) for (let i = 0; i < 3; i++) { const a = TL.BEATS - .1 + i * .14, k = fadeWin(t, a, TL.WHERE + .15, .2); if (k > 0) text(c, '8', 540 + (i - 1) * 230, 530, '700 150px Cinzel', GOLD, { alpha: k, pop: t - a, glow: ['rgba(20,8,0,.95)', 34] }); }
  { const k = fadeWin(t, TL.BEATS + .7, TL.S3, .2), p = trackAt('dark', t); if (k > 0) { const z = 58 + 9 * Math.sin(t * 8) + 100 * seg(t, TL.WHERE + .3, TL.S3); c.save(); c.globalAlpha = k; c.strokeStyle = RED; c.lineWidth = 6; c.shadowColor = RED; c.shadowBlur = 18; c.beginPath(); c.ellipse(p[0], p[1], z, z * .62, 0, 0, 7); c.stroke(); c.restore(); } }
  // the opening everyone knows, set apart above the three lines of lamps
  { const a = TL.RHYTHM - .3, k = fadeWin(t, a, TL.WHERE + .15, .25); if (k > 0) { const p0 = trackAt('r0a', t), p1 = trackAt('r0b', t), y = Math.min(p0[1], p1[1]) - 120;
    text(c, OPENING, 540, y, `62px ${DEVA}`, '#FFE9BC', { alpha: k, pop: t - a, glow: ['rgba(8,6,20,.95)', 22] }); text(c, 'the opening, then the verse:', 540, y + 58, 'italic 36px Marcellus', CREAM, { alpha: .9 * k, glow: ['rgba(0,0,0,.95)', 14] }); } }
  // 4 the rule
  srcTag(c, 'PINGALA · CHANDAḤSŪTRA 3.2', t, TL.RULE - .05, TL.VA - .25, 460);
  const g = fadeWin(t, TL.RULE + .5, TL.VA - .25);
  if (g > 0) { band(c, 480, 760, .5 * g); text(c, 'इयादिपूरणः', 540, 585, `92px ${DEVA}`, GOLD, { alpha: g, pop: t - TL.RULE - .5, glow: ['rgba(20,8,0,.95)', 26] }); text(c, '“fill it with iya and the like”', 540, 675, 'italic 40px Marcellus', CREAM, { alpha: g, glow: ['rgba(0,0,0,.95)', 14] }); }
  slots(c, ['तत्', 'स', 'वि', 'तुर्', 'व', 'रे', 'णि', 'यं'], [0, 0, 0, 0, ...N], t, TL.VA - .25, TL.S4, 560);
  if (t < TL.S5) { plateFlash(c, t, N[3], '255,200,110', .2, 6); plateFlash(c, t, TL.S4 + .04, '255,205,120', .26, 4.5); }
  bigWord(c, '8', t, TL.EIGHT - .02, TL.S5, 560, { font: '700 190px Cinzel', glow: 'rgba(160,60,0,.95)' });
  // 5 find her name
  const vk = fadeWin(t, TL.O1 - .4, TL.S7 - .02, .3);
  if (vk > 0) { band(c, 500, 900, .42 * vk); verseLine(c, OPEN, 574, t, vk, 50);
    c.save(); c.globalAlpha = .55 * vk; c.strokeStyle = GOLD; c.lineWidth = 2; c.beginPath(); c.moveTo(430, 618); c.lineTo(650, 618); c.stroke(); c.restore();
    VERSE.forEach((l, i) => verseLine(c, l, 668 + i * 80, t, vk, i === 2 ? 52 : 56)); }
  search(c, t, TL.FIND + .1, TL.S7 - .02, 475);
  // 6 Savitur
  const sk = fadeWin(t, TL.S7 + .02, TL.S8, .25);
  if (sk > 0) { band(c, 400, 780, .24 * sk); verseLine(c, VERSE[0], 520, t, sk, 80, 1, TL.SAVITUR - .1); }
  srcTag(c, 'ṚGVEDA 3.62.10', t, TL.S7 + .1, TL.SUN - .1, 640);
  srcTag(c, 'SĀYAṆA ON ṚGVEDA 5.81.4', t, TL.SUN, TL.S8, 640);
  if (t < TL.S8) plateFlash(c, t, TL.SAVITUR, '255,190,90', .12, 5);
  // 7 light up our minds
  const mk = fadeWin(t, TL.LIGHT - .6, TL.S9 - .02, .3);
  if (mk > 0) { band(c, 400, 660, .5 * mk); text(c, 'धियो यो नः प्रचोदयात्', 540, 500, `72px ${DEVA}`, GOLD, { alpha: mk, glow: ['rgba(20,8,0,.95)', 26] }); text(c, 'may he set our minds in motion', 540, 585, 'italic 42px Marcellus', CREAM, { alpha: mk, glow: ['rgba(0,0,0,.95)', 14] }); }
  if (t < TL.S9) plateFlash(c, t, TL.MINDS + .05, '255,210,130', .3, 3);
  // 8 Maa Gayatri
  if (t >= TL.S9 && t < TL.S10) { const m = seg(t, TL.MAA - .2, TL.MAA + .3); glow(c, 540, 780, 640, '#FFB84A', .16 * m, 'screen'); motes(c, { n: 46, seed: 57, box: [60, 300, 1020, 1500], r: 3.4, col: '#FFD98A', a: .75 * m, vx: 8, vy: -46, t }); plateFlash(c, t, TL.MAA, '255,215,140', .24, 3.2); }
  // 9 the ask
  const ak = fadeWin(t, TL.NOW, TL.CARD + .4); band(c, 380, 700, .6 * ak);
  bigWord(c, 'SAY IT NOW', t, TL.NOW + .1, TL.CARD + .4, 480, { font: '700 92px Cinzel', spacing: 4 });
  text(c, 'तत् सवितुर् वरेण्यं', 540, 600, `76px ${DEVA}`, GOLD, { alpha: fadeWin(t, TL.NOW + .3, TL.CARD + .4, .25), glow: ['rgba(20,8,0,.95)', 26] });
  chip(c, 'SEVEN', 'va · ren · yam', 312, 1190, t, TL.ASK7, 1); chip(c, 'EIGHT', 'va · re · ni · yam', 768, 1190, t, TL.ASK8, 2);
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
