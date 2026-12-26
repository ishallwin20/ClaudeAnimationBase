// vel.js: "The sea destroyed MURUGAN's temple. TWICE. Then a TSUNAMI gave it back." The 3D is rendered in Blender (blender/vel.py → out/vel_plates/p<frame>.jpg);
// this page lays each plate down, and draws the satellite zoom, the real photographs and the 2D layer: captions, sources, depth labels, the ask. Facts: STORYBOARD.md.
LOOK.bloom = .06; LOOK.vignette = .36; LOOK.grain = .035;
const CAPY = 1405, ASKY = 1172, GOLD = '#F4C46A', CREAM = '#FFF3DC', TAMIL = '"Noto Serif Tamil"', AQUA = '#9FEFF5';
const inShot = (t, a, b) => t >= a - 1e-6 && t < b - 1e-6;
// ---------- captions ----------
CAP.dim = .58;
const HOOK = VO.caps.filter(k => k.id === 'hook');
say(-1, TL.S1B, 'The sea destroyed | *MURUGAN\'S* temple.', { at: Array(5).fill(-1), y: 492, size: 64 });
say(-1, TL.S1B, '*TWICE.*', { at: [TL.TWICE - .04], y: 648, size: 96 });
say(HOOK[1].a, TL.S2, 'Then a *TSUNAMI* | gave it back.', { at: HOOK[1].at, y: CAPY, size: 64 });
// the same words, broken where they fit
const BREAK = { 'And where it had dragged | the *sand* away...': 'And where it had | dragged the *sand* | away...', 'That king wanted the lamp | to burn *forever.*': 'That king wanted | the lamp to burn *forever.*', 'so that a lamp for *Murugan* | would burn...': 'so that a lamp | for *Murugan* | would burn...', 'First came *GRANITE.* | About a *thousand* years old.': 'First came *GRANITE.* | About a *thousand* | years old.', 'More than *1,500* years old.': 'More than *1,500* | years old.' };
VO.caps.filter(k => k.id !== 'hook' && !(k.id === 'ask' && k.a > TL.LIGHT + .5)).forEach(k => say(k.a, k.b, BREAK[k.text] || k.text, { y: k.id === 'ask' ? ASKY : /FOREVER/.test(k.text) ? 1482 : CAPY, at: k.at, size: /FOREVER|DUG|OUT\.|VEL\.|SAND\.\*$/.test(k.text) && k.text.length < 26 ? 74 : k.id === 'ask' && k.text.length > 26 ? 52 : 58 }));
plates(window.PLATE_DIR || 'out/vel_plates', TL.END);
// ---------- the real pictures ----------
const IMG = {};
const loadImg = (k, src) => { const im = new Image(); (window.LOADS = window.LOADS || []).push(new Promise(r => { im.onload = r; im.onerror = () => { console.warn('no image ' + src); r(); }; })); im.src = src; IMG[k] = im; };
[5, 7, 9, 11, 13, 14].forEach(z => loadImg('z' + z, `assets/vel/sat_${z}.jpg`)); ['vel', 'pano1', 'pano2'].forEach(n => loadImg(n, `assets/vel/${n}.jpg`));
// a photograph filling the frame: (fx, fy) = the point of the picture (0..1) at the middle of the screen, z = 1 just covers
function photo(c, k, fx, fy, z) {
  const im = IMG[k]; if (!im || !im.naturalWidth) return; const s = Math.max(W / im.naturalWidth, H / im.naturalHeight) * z, w = im.naturalWidth * s, h = im.naturalHeight * s;
  c.save(); c.imageSmoothingQuality = 'high'; c.drawImage(im, clamp(W / 2 - fx * w, W - w, 0), clamp(H / 2 - fy * h, H - h, 0), w, h); c.restore();
}
const between = (t, a, b, p, q) => { const u = clamp((t - a) / (b - a)), e = u * u * (3 - 2 * u) * .55 + u * .45; return p.map((v, i) => v + (q[i] - v) * e); };
function credit(c, txt, t, a, b, y = 1532) { const k = fadeWin(t, a, b, .15); if (k > 0) text(c, txt, 500, y, '500 25px Poppins', '#FFFFFF', { alpha: k * .82, glow: ['rgba(0,0,0,.95)', 10], maxW: 860 }); }
// the satellite pictures, one inside the next; the boulder is at the middle of each, (540, CY) on screen
const CY = 880, satZ = t => { const u = clamp((t - TL.S2) / 1.75), e = 1 - Math.pow(1 - u, 2.5); return 5.3 + (14.1 - 5.3) * e + .25 * clamp((t - TL.S2 - 1.5) / 1.2); };
function satellite(c, t) {
  const Z = satZ(t), L = [5, 7, 9, 11, 13, 14]; c.fillStyle = '#0B1B33'; c.fillRect(0, 0, W, H); c.save(); c.imageSmoothingQuality = 'high';
  L.forEach((l, i) => { const a = i ? seg(Z, l + .42, l + .80) : 1, nx = L[i + 1]; if (a <= 0 || (nx && Z > nx + .80)) return; const s = 1536 * Math.pow(2, Z - l); c.globalAlpha = a; c.drawImage(IMG['z' + l], 540 - s / 2, CY - s / 2, s, s); });
  c.restore(); c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(150,178,190,.50)'; c.fillRect(0, 0, W, H); c.restore();
  const e = .9 * (1 - seg(t, TL.S2 + 1.0, TL.S2 + 1.8)); if (e > 0) { const g = c.createRadialGradient(540, CY, 240, 540, CY, 900); g.addColorStop(0, 'rgba(9,24,42,0)'); g.addColorStop(1, `rgba(9,24,42,${e})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }      // the mosaic's seams, while it rushes by
}
// ---------- small pieces ----------
// a depth mark at the left edge of the pit: a gold tick, the depth, what is there
function depth(c, y, big, small, t, at, off) {
  const k = seg(t, at, at + .16) * (1 - seg(t, off - .14, off)); if (k <= 0) return; const q = 1 - Math.pow(1 - seg(t, at, at + .32), 3);
  c.save(); c.globalAlpha = k; const g = c.createRadialGradient(250, y - 14, 20, 250, y - 14, 380); g.addColorStop(0, 'rgba(14,8,4,.80)'); g.addColorStop(.5, 'rgba(14,8,4,.52)'); g.addColorStop(1, 'rgba(14,8,4,0)'); c.save(); c.translate(0, y - 14); c.scale(1, .42); c.translate(0, 14 - y); c.fillStyle = g; c.fillRect(-140, y - 420, 780, 840); c.restore();
  c.strokeStyle = GOLD; c.lineWidth = 5; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 12; c.beginPath(); c.moveTo(60, y); c.lineTo(60 + 330 * q, y); c.moveTo(60, y - 20); c.lineTo(60, y + 20); c.stroke();
  c.textAlign = 'left'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(10,6,3,.98)'; c.shadowBlur = 20; c.font = '700 66px Cinzel'; c.fillStyle = GOLD; c.fillText(big, 78, y - 52); c.font = 'italic 40px Marcellus'; c.fillStyle = CREAM; c.fillText(small, 80, y + 40); c.restore();
}
function pill(c, name, x, y, w, t, at, on) {
  const k = seg(t, at, at + .18); if (k <= 0) return; const lit = seg(t, on - .06, on + .08), z = popK(t - at) * (1 + .08 * lit * Math.exp(-Math.max(0, t - on) * 5) + .018 * lit * Math.sin((t - on) * 3.4));
  c.save(); c.translate(x, y); c.scale(z, z); c.globalAlpha = k; c.fillStyle = lit > .5 ? GOLD : 'rgba(6,18,26,.84)'; c.strokeStyle = GOLD; c.lineWidth = 5; c.shadowColor = lit > .5 ? 'rgba(244,196,106,.8)' : 'rgba(0,0,0,.6)'; c.shadowBlur = 30; c.beginPath(); c.roundRect(-w / 2, -62, w, 124, 62); c.fill(); c.stroke(); c.restore();
  text(c, name, x, y + 4, '700 58px Poppins', lit > .5 ? '#2A1206' : '#FFFFFF', { alpha: k, maxW: w - 60 });
}
const PH1 = TL.S9, PH2 = TL.S9B;
SHOTS.push({ a: 0, b: TL.END + 1, draw(c, u, t) {
  // ---------- the picture ----------
  if (inShot(t, TL.S2, TL.S2B)) satellite(c, t);
  else if (inShot(t, TL.S7P, TL.S8)) photo(c, 'pano1', ...between(t, TL.S7P, TL.S8, [.545, .60, 1.30], [.655, .62, 1.30]));
  else if (inShot(t, PH1, PH2)) photo(c, 'pano2', ...between(t, PH1, PH2, [.24, .5, 1.02], [.62, .5, 1.02]));
  else if (inShot(t, PH2, TL.S10)) photo(c, 'vel', ...between(t, PH2, TL.S10, [.50, .52, 1.0], [.50, .50, 1.36]));
  else drawPlate(c);
  // ---------- the words ----------
  if (t < TL.S1B) band(c, 340, 790, .46); else if (inShot(t, TL.S10, TL.WRITE - .1)) band(c, 1030, 1310, .52); else if (t < TL.WRITE - .1) band(c, 1250, 1570, inShot(t, TL.S7P, TL.S8) || inShot(t, PH1, TL.S10) || inShot(t, TL.S2, TL.S2B) ? .66 : .50);
  // 2 the coast
  if (inShot(t, TL.S2, TL.S2B)) {
    const k = seg(t, TL.S2 + 1.15, TL.S2 + 1.4); if (k > 0) { glow(c, 540, CY, 170, '#FFC65A', .5 * k); glow(c, 540, CY, 40, '#FFF3D0', .9 * k); c.save(); c.globalAlpha = k * (1 - seg(t, TL.S2 + 1.2, TL.S2 + 1.9)); c.strokeStyle = GOLD; c.lineWidth = 6; c.beginPath(); c.arc(540, CY, 40 + 220 * seg(t, TL.S2 + 1.15, TL.S2 + 1.9), 0, 6.29); c.stroke(); c.restore(); band(c, 560, 830, .5 * k); text(c, 'SALUVANKUPPAM', 540, 670, '700 64px Cinzel', GOLD, { pop: t - TL.S2 - 1.15, glow: ['rgba(8,6,4,.98)', 24], maxW: 820 }); text(c, '6 km north of Mahabalipuram', 540, 736, 'italic 40px Marcellus', CREAM, { alpha: k, glow: ['rgba(8,6,4,.98)', 18] }); }
    credit(c, 'Satellite: Sentinel-2 cloudless 2016 by EOX, CC BY 4.0', t, TL.S2 + .05, TL.S2B);
  }
  srcTag(c, 'AS WITNESSES TOLD THE BBC, 2005', t, TL.S2B + .2, TL.S3, 458);
  srcTag(c, 'BBC · FRONTLINE, 2005', t, TL.S3 + .2, TL.WATER - .1, 458);
  // 4 the rock
  srcTag(c, 'CURRENT SCIENCE, 2011 · ASI', t, TL.S4 + .3, TL.S5, 458); credit(c, '3D reconstruction, a few words of the inscription in modern Tamil letters', t, TL.WRIT - .2, TL.S5);
  // 5 the king
  srcTag(c, 'KRISHNA III · 10TH CENTURY', t, TL.S5 + .2, TL.S6, 458);
  // 7 down
  depth(c, 985, '2 M DOWN', 'granite', t, TL.GRAN - .02, TL.UNDER - .08); depth(c, 790, '3.2 M DOWN', 'brick', t, TL.BRICK - .02, TL.S7P);
  srcTag(c, 'REAL PHOTO · GRANITE OVER BRICK', t, TL.S7P + .08, TL.S8, 458); credit(c, 'Photo: Ssriram mt, CC BY-SA 4.0', t, TL.S7P, TL.S8);
  // 8 the layer
  srcTag(c, 'RAJENDRAN ET AL., CURRENT SCIENCE, 2006', t, TL.S8 + .15, TL.S8B, 458); credit(c, 'Layers drawn thicker than they are', t, TL.S8 + .15, TL.S8B);
  if (inShot(t, TL.LAYER, TL.S8B)) { band(c, 790, 1080, .46); text(c, 'SEA SAND', 520, 935, '700 92px Cinzel', '#FFF6DC', { pop: t - TL.SEAS + .10, glow: ['rgba(40,22,8,.98)', 34], maxW: 800 }); };
  credit(c, 'Storm wave or tsunami? The scientists leave both open.', t, TL.S8B + .1, TL.S9);
  // 9 the real place
  srcTag(c, 'SALUVANKUPPAM, TAMIL NADU', t, PH1 + .1, PH2, 458); credit(c, 'Photo: Ssriram mt, CC BY-SA 4.0', t, PH1, PH2); credit(c, 'Photo: Jopazhani, 2013, CC BY-SA 3.0', t, PH2, TL.S10);
  if (inShot(t, PH2, TL.S10)) plateFlash(c, t, PH2, '255,232,190', .5, 5);
  // 10 the ask; the lamps; who it is for
  if (t >= TL.WRITE - .1) { band(c, 340, 820, .30); const e = seg(t, TL.ASK_E + .9, TL.ASK_E + 1.4);
    text(c, 'Light one lamp in the comments', 520, 456, 'italic 48px Marcellus', CREAM, { alpha: seg(t, TL.WRITE - .1, TL.WRITE + .2), maxW: 840, glow: ['rgba(4,8,18,.98)', 20] });
    pill(c, 'VETRIVEL MURUGAN', 520, 566, 800, t, TL.WRITE - .05, TL.VETRI); text(c, 'வெற்றிவேல் முருகன்', 520, 684, `700 60px ${TAMIL}`, GOLD, { alpha: seg(t, TL.VETRI + .2, TL.VETRI + .5), maxW: 820, glow: ['rgba(4,8,18,.98)', 22] });
    if (e > 0) { band(c, 1190, 1580, .58 * e); text(c, 'In memory of everyone we lost', 520, 1312, 'italic 46px Marcellus', CREAM, { alpha: e, maxW: 860, glow: ['rgba(4,8,18,.98)', 20] }); text(c, '26 DECEMBER 2004', 520, 1374, '700 46px Cinzel', GOLD, { alpha: e, spacing: 3, maxW: 860, glow: ['rgba(4,8,18,.98)', 20] });
      const f = seg(t, TL.ASK_E + 1.8, TL.ASK_E + 2.2); if (f > 0) { c.save(); c.globalAlpha = f; picture(c, PICS.logo, 236, 1462, 64, 64, { r: 32 }); c.restore(); text(c, 'Follow @therishikatha', 540, 1464, '500 36px Poppins', '#FFFFFF', { alpha: f, maxW: 620, glow: ['rgba(4,8,18,.98)', 16] }); } } }
} });
