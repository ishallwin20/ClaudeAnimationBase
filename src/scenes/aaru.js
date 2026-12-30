// aaru.js: "वो फ़ोन किसने उठाया?", the 2008 Noida double murder told through three pieces of evidence, for @crimes.lenore (reel/aarushi).
// The picture is Blender plates (blender/aaru.py) and three photographs' worth of real places; this page adds captions, dates and sources.
// A real case: the parents were acquitted in 2017 and the three helpers were never charged, so the page accuses no one. See STORYBOARD.md.
LOOK.bloom = .05; LOOK.vignette = .34; LOOK.grain = .06;
const CAPY = 1392, YEL = '#FFD23F', RED = '#FF4A3D', GRN = '#59E08B', WHITE = '#FFFFFF', END = 84.5, FOLLOW = 82.05;
plates(new URLSearchParams(location.search).get('plates') || 'out/aaru_plates', END, 24);
VO.caps[0].a = -1;   // frame 0 is a finished picture: the hook caption is already up
const photo = src => { const im = new Image(); window.LOADS = (window.LOADS || []).concat([new Promise(r => { im.onload = r; im.onerror = r; })]); im.src = src; return im; };
const HC_ = photo('assets/aaru/hc.jpg'), SC_ = photo('assets/aaru/sc.jpg'), T1_ = plateImage(37.6), CLUES = [plateImage(1.2), plateImage(68.6), plateImage(54.5)];
const at3 = (shot, k, t) => { const s = ATRACK[shot], p = s.pts[k]; return p[Math.max(0, Math.min(p.length - 1, Math.round(t * 24) - s.f0))]; };

// a caption chunk: one or two lines, centred, popping in; *word* in yellow
function chunk(c, k, t) {
  const vis = Math.min(seg(t, k.a, k.a + .1), 1 - seg(t, k.b - .1, k.b)); if (vis <= 0) return;
  let size = 88, hi = false, src = k.text; c.save(); const wd = s => { c.font = `800 ${size}px Poppins`; return c.measureText(s.replace(/\*/g, '')).width; };
  if (!src.includes(' | ') && wd(src) > 800) { const w = src.split(/\s+/); let best = 1, bw = 1e9; for (let i = 1; i < w.length; i++) { const m = Math.max(wd(w.slice(0, i).join(' ')), wd(w.slice(i).join(' '))); if (m < bw) { bw = m; best = i; } } src = w.slice(0, best).join(' ') + ' | ' + w.slice(best).join(' '); }
  while (size > 60 && Math.max(...src.split(' | ').map(wd)) > 800) size -= 2; c.restore();
  const lines = src.split(' | ').map(() => []);
  src.split(' | ').forEach((l, li) => l.split(/\s+/).filter(Boolean).forEach(w => { const n = (w.match(/\*/g) || []).length, was = hi; if (n % 2) hi = !hi; lines[li].push({ txt: w.replace(/\*/g, ''), hi: was || n > 0 }); }));
  const pop = popK(t - k.a + .02), lh = size * 1.3;
  c.save(); c.translate(525, CAPY); c.scale(pop, pop); c.globalAlpha = vis; c.font = `800 ${size}px Poppins`; c.textBaseline = 'middle'; const sp = c.measureText(' ').width;
  lines.forEach((ln, li) => {
    ln.forEach(w => w.w = c.measureText(w.txt).width); let x = -(ln.reduce((s, w) => s + w.w, 0) + sp * (ln.length - 1)) / 2; const y = (li - (lines.length - 1) / 2) * lh;
    for (const w of ln) { c.lineJoin = 'round'; c.lineWidth = size * .17; c.strokeStyle = 'rgba(5,6,10,.88)'; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = size * .35; c.strokeText(w.txt, x, y); c.shadowBlur = 0; c.fillStyle = w.hi ? YEL : WHITE; c.fillText(w.txt, x, y); x += w.w + sp; }
  });
  c.restore();
}
// a small dark tag: a date, or where a fact comes from
function tag(c, s, t, a, b, y = 452, col = WHITE) {
  const k = a <= 0 ? 1 - seg(t, b - .15, b) : fadeWin(t, a, b, .15); if (k <= 0) return; c.save(); c.globalAlpha = k; c.font = '600 32px Poppins'; const w = c.measureText(s).width + 56;
  c.fillStyle = 'rgba(6,8,14,.78)'; c.beginPath(); c.roundRect(525 - w / 2, y - 32, w, 64, 12); c.fill(); c.fillStyle = YEL; c.fillRect(525 - w / 2, y - 32, 8, 64); c.restore(); text(c, s, 529, y + 1, '600 32px Poppins', col, { alpha: k });
}
// a name on one of the four lights
function name(c, s, p, t, a, b, dx, dy, col = WHITE) {
  const k = fadeWin(t, a, b, .2); if (k <= 0) return; const [x, y] = p, lx = Math.max(150, Math.min(870, x + dx)), ly = y + dy;
  c.save(); c.globalAlpha = k; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; c.shadowColor = '#000'; c.shadowBlur = 8; c.beginPath(); c.arc(x, y, 30, 0, TAU); c.stroke(); c.beginPath(); const L = Math.hypot(lx - x, ly - y); c.moveTo(x + (lx - x) * 30 / L, y + (ly - y) * 30 / L); if (Math.abs(dy) < 60) c.lineTo(lx - Math.sign(dx) * 105, ly); else c.lineTo(lx, ly + (dy < 0 ? 26 : -26)); c.stroke(); c.restore();
  text(c, s, lx, ly, '700 46px Poppins', col, { alpha: k, pop: t - a, glow: ['rgba(0,0,0,.95)', 16] });
}
const big = (c, s, x, y, size, col, t, a, b) => { const k = fadeWin(t, a, b, .12); if (k > 0) text(c, s, x, y, `800 ${size}px Poppins`, col, { alpha: k, pop: t - a, glow: ['rgba(0,0,0,.95)', 30] }); };
// a photograph filling the frame, drifting; darkened top and bottom so words read
function still(c, im, k, fx = .5, z0 = 1.02, z1 = 1.12, dim = .34) {
  const s = Math.max(W / im.width, H / im.height) * lerp(z0, z1, k), w = im.width * s, h = im.height * s; c.save(); c.filter = 'contrast(1.08) saturate(.55) brightness(.86)'; c.drawImage(im, (W - w) * lerp(fx - .05, fx + .05, k), (H - h) / 2, w, h); c.restore();
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(6,10,20,${dim + .2})`); g.addColorStop(.42, `rgba(6,10,20,${dim * .5})`); g.addColorStop(.72, `rgba(6,10,20,${dim + .3})`); g.addColorStop(1, `rgba(6,10,20,${dim + .35})`); c.fillStyle = g; c.fillRect(0, 0, W, H);
}
const credit = (c, s, a = 1) => text(c, s, 525, 1560, '500 26px Poppins', 'rgba(255,255,255,.8)', { alpha: a, glow: ['rgba(0,0,0,.9)', 10] });
// one of the twenty-six prints
function print(c, x, y, e, bad) {
  if (e < 0) return; const k = popK(e); c.save(); c.translate(x, y); c.scale(k, k); c.strokeStyle = bad > 0 ? 'rgba(190,196,210,.55)' : YEL; c.lineWidth = 3.4; c.lineCap = 'round';
  for (let i = 1; i < 5; i++) { c.beginPath(); c.ellipse(0, i * .8, i * 6, i * 8.4, 0, .5 + i * .3, .5 + i * .3 + 5.2); c.stroke(); }
  if (bad > 0) { const q = Math.min(1, bad / .12); c.strokeStyle = RED; c.lineWidth = 8; c.beginPath(); c.moveTo(-30, -34); c.lineTo(-30 + 60 * q, -34 + 68 * q); c.stroke(); } c.restore();
}

SHOTS.push({ a: 0, b: END + 1, draw(c, u, t) {
  if (t >= TL.HC && t < TL.T2) {                       // the two verdicts, over the real High Court
    const m = 40.35; if (t < m) { c.save(); c.filter = 'blur(10px) brightness(.5) saturate(.6)'; if (T1_.width) c.drawImage(T1_, -40, -70, W + 80, H + 140); c.restore(); } else still(c, HC_, (t - m) / (TL.T2 - m), .36);   // the 2013 verdict was another court's: no photo of the High Court under it
    tag(c, t < m ? 'CBI कोर्ट, ग़ाज़ियाबाद · नवंबर 2013' : 'इलाहाबाद हाई कोर्ट · 12 अक्टूबर 2017', t, t < m ? TL.HC : m, t < m ? m : TL.T2);
    big(c, '2013', 525, 690, 120, WHITE, t, TL.HC, m); big(c, 'उम्रक़ैद', 525, 860, 170, RED, t, 39.2, m); big(c, '2017', 525, 640, 120, WHITE, t, m, TL.T2); big(c, 'बरी', 525, 880, 210, GRN, t, 42.4, TL.T2); if (t >= m) credit(c, 'फ़ोटो: Vroomtrapit, CC0 (इलाहाबाद हाई कोर्ट)');
  } else if (t >= TL.NONE && t < TL.ASK) {             // still undecided: the Supreme Court
    still(c, SC_, (t - TL.NONE) / (TL.ASK - TL.NONE), .52, 1.0, 1.1, .2); tag(c, 'अपील: 2018 से सुप्रीम कोर्ट में', t, TL.NONE, TL.ASK);
    big(c, 'उम्रक़ैद', 525, 640, 130, RED, t, TL.NONE + 1.0, TL.ASK); big(c, 'बरी', 525, 810, 130, GRN, t, TL.NONE + 1.45, TL.ASK); credit(c, 'फ़ोटो: Pinakpani, CC BY-SA 4.0 (सुप्रीम कोर्ट)');
  } else if (t >= TL.ASK && t < TL.LOOP) {             // the three clues to vote on
    c.fillStyle = '#0B0F1A'; c.fillRect(0, 0, W, H); const crop = [[190, 260, 700], [120, 560, 840], [40, 480, 1000]], say3 = [76.3, 77.0, 77.75], nm = ['फ़ोन', 'बोतल', 'तकिया'];
    CLUES.forEach((im, i) => { const y = 420 + i * 292, e = t - TL.ASK - i * .14, on = t > say3[i] && t < (say3[i + 1] ?? 99) ? 1 : 0, k = popK(e); if (e < 0 || !im.width) return; const f = im.width / 1080, [sx, sy, sw] = crop[i]; c.save(); c.translate(525, y + 132); c.scale(k * (1 + .03 * on), k * (1 + .03 * on)); c.beginPath(); c.roundRect(-385, -132, 770, 264, 22); c.save(); c.clip(); c.drawImage(im, sx * f, sy * f, sw * f, sw * f * 264 / 770, -385, -132, 770, 264); const g = c.createLinearGradient(-385, 0, 100, 0); g.addColorStop(0, 'rgba(6,9,16,.88)'); g.addColorStop(1, 'rgba(6,9,16,.05)'); c.fillStyle = g; c.fillRect(-385, -132, 770, 264); c.restore(); c.lineWidth = on ? 10 : 3; c.strokeStyle = on ? YEL : 'rgba(255,255,255,.35)'; c.stroke(); c.restore();
      text(c, String(i + 1), 215, y + 134, '800 150px Poppins', on ? YEL : WHITE, { alpha: k > .5 ? 1 : 0 }); text(c, nm[i], 410, y + 136, '800 76px Poppins', WHITE, { alpha: k > .5 ? 1 : 0, glow: ['rgba(0,0,0,.95)', 20] }); });
  } else drawPlate(c);

  // hook
  tag(c, 'सच्चा केस · 16 मई 2008', t, 0, 4.3, 1232); tag(c, 'पोस्टमॉर्टम: मौत रात 12 से 1 के बीच', t, 5.6, TL.FLAT, 1232);
  // the flat, and the four people in it
  tag(c, 'असली नक़्शे पर बना मॉडल', t, TL.FLAT + .1, TL.HUNT);
  if (t < TL.HUNT) { name(c, 'माँ-बाप', at3('flat', 'papa', t), t, 8.9, 11.4, 330, 20); name(c, 'हेमराज, 45', at3('flat', 'hemraj', t), t, 9.3, 11.4, -40, -165); name(c, 'आरुषि, 13', at3('flat', 'aarushi', t), t, 10.1, TL.HUNT, 175, -150, YEL); }
  tag(c, '16 मई 2008 · पुलिस का शक', t, TL.HUNT, TL.ROOF); if (t < TL.ROOF) { name(c, 'हेमराज', at3('hunt', 'hemraj', t), t, 15.95, 17.75, -30, -190, YEL); } big(c, '₹20,000 इनाम', 525, 640, 104, YEL, t, 17.8, TL.ROOF);
  tag(c, '17 मई 2008 · घर की छत', t, TL.ROOF, TL.WHO); if (t > TL.WHO && t < TL.MESS) big(c, '?', 525, 980, 420, YEL, t, TL.WHO + .5, TL.MESS);
  // twenty-six prints, twenty-four of them useless
  if (t > 29.75 && t < TL.T1) { band(c, 470, 960, .8 * seg(t, 29.75, 29.95)); for (let i = 0; i < 26; i++) { const r = i < 9 ? 0 : i < 18 ? 1 : 2, q = r === 2 ? i - 18 : i % 9, n = r === 2 ? 8 : 9; print(c, 525 + (q - (n - 1) / 2) * 88, 590 + r * 120, t - 29.8 - i * .035, i === 12 || i === 21 ? 0 : t - 31.5 - i * .02); } }
  tag(c, t < 29.7 ? 'पुलिस के पहुँचने से पहले' : 'CBI के मुताबिक़', t, t < 29.7 ? TL.MESS : 29.7, t < 29.7 ? 29.7 : TL.T1);
  // theory one: two beds, one wall
  const theory = (n, a, b) => tag(c, 'थ्योरी ' + n + '/3', t, a, b, 452, YEL); theory(1, TL.T1, TL.HC);
  if (t > TL.T1 && t < TL.HC) { const p = at3('t1', 'papa', t), q = at3('t1', 'aarushi', t), k = seg(t, 33.9, 34.5) * (1 - seg(t, TL.HC - .15, TL.HC)); name(c, 'माँ-बाप', p, t, 33.1, TL.HC, 290, -30); name(c, 'आरुषि', q, t, 33.8, TL.HC, 130, 130, YEL); if (k > 0) { c.save(); c.setLineDash([16, 12]); c.lineWidth = 6; c.strokeStyle = YEL; c.shadowColor = '#000'; c.shadowBlur = 10; c.beginPath(); c.moveTo(p[0] + 34, p[1] + 12); c.lineTo(lerp(p[0] + 34, q[0] - 22, k), lerp(p[1] + 12, q[1] - 30, k)); c.stroke(); c.restore(); text(c, '7–8 फ़ीट', (p[0] + q[0]) / 2 + 150, (p[1] + q[1]) / 2 - 50, '800 64px Poppins', YEL, { alpha: seg(t, 34.4, 34.6) * (1 - seg(t, TL.HC - .15, TL.HC)), pop: t - 34.4, glow: ['rgba(0,0,0,.95)', 18] }); } }
  theory(2, TL.T2, TL.PILLOW); if (t > 46.2 && t < TL.PILLOW) big(c, 'चार्जशीट: कभी नहीं', 525, 620, 76, WHITE, t, 46.4, TL.PILLOW);
  tag(c, t < 53.55 ? 'CDFD लैब, हैदराबाद · नवंबर 2008' : 'CBI का जवाब · 2011', t, t < 53.55 ? TL.PILLOW : 53.55, t < 53.55 ? 53.55 : TL.T3);
  theory(3, TL.T3, 60.45); tag(c, 'इलाहाबाद हाई कोर्ट, 2017', t, 60.45, TL.BOTTLE); tag(c, 'CBI क्लोज़र रिपोर्ट, 2010', t, TL.BOTTLE, TL.NONE);
  for (const k of VO.caps) if (t >= k.a && t <= k.b) chunk(c, k, t);
  // cuts that hit
  for (const [z, col, k0, r] of [[TL.HUNT, '0,0,0', .5, 9], [20.84, '255,230,190', .35, 8], [53.5, '120,60,255', .15, 6]]) plateFlash(c, t, z, col, k0, r);
  if (t > FOLLOW) {
    band(c, 1130, 1640, .82 * seg(t, FOLLOW, FOLLOW + .2)); text(c, 'ऐसे और केस के लिए', 525, 1258, '700 62px Poppins', WHITE, { pop: t - FOLLOW, glow: ['rgba(0,0,0,.95)', 20] }); text(c, 'FOLLOW करो', 525, 1372, '800 120px Poppins', YEL, { pop: t - FOLLOW - .12, glow: ['rgba(0,0,0,.95)', 26] }); text(c, '@crimes.lenore', 525, 1470, '700 54px Poppins', WHITE, { pop: t - FOLLOW - .24, glow: ['rgba(0,0,0,.95)', 18] });
  }
} });
