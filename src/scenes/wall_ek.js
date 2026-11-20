// wall_ek.js: the Ekadashi live wallpapers (studio_wall_ek.html) at 1290×2796, drawn in the 1080×2340 design space (the
// reel's stage moved down EK_WDY, its sky grown up behind the clock), flat on paper like the reels, seamless 6 s loops.
// wallE(name, fn(c, t, k)) registers <name> (the loop, frame 0 the still), <name>_wake (the iPhone's 2 s: k rises 0 → 1
// over 1.5 s, landing on the still) and <name>_lock (a mock lock screen). As wall_pt.js on wall/4-painterly.
const WL = 6, DW = 1080, DH = 2340, KS = W / DW, WAKE = 1.5, EK_WDY = 420;
PT.k = KS;
let LOCK = false;
function lockScreen(c) {
  c.save(); c.setTransform(KS, 0, 0, KS, 0, 0); c.fillStyle = 'rgba(255,255,255,.92)'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '500 46px Poppins'; c.fillText('Saturday, 21 November', DW / 2, 255); c.font = '700 250px Poppins'; c.fillText('9:41', DW / 2, 450);
  c.fillStyle = 'rgba(30,30,40,.5)'; for (const x of [150, 930]) { c.beginPath(); c.arc(x, 2175, 62, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(DW / 2 - 140, 2282, 280, 12); c.restore();
}
function wallE(name, look, fn, len = WL) {
  const m = t => ((t % len) + len) % len;
  const at = (c, t, k) => { T = m(t); Object.assign(LOOK, look); c.setTransform(KS, 0, 0, KS, 0, 0); fn(c, m(t), k); };
  LOOPS[name] = (c, t) => at(c, t, 1); LOOPS[name + '_wake'] = (c, t) => at(c, t - WAKE, clamp(t / WAKE)); LOOPS[name + '_lock'] = (c, t) => { at(c, t, 1); c.__lock = 1; };
  LOOPS[name].len = LOOPS[name + '_lock'].len = len; LOOPS[name + '_wake'].len = 2;
}
SHOTS.push({ a: 0, b: 1e9, draw(c, u, t) { const q = new URLSearchParams(location.search).get('loop'), L = window.LOOP || LOOPS[q] || Object.values(LOOPS)[0]; c.__lock = 0; L(c, t); LOCK = !!c.__lock; } });
POST.push(c => { if (LOCK) lockScreen(c); });

// Shantakaram: the halo rises behind him and the lotus from his navel opens; the first pada below the clock
wallE('ek_vishnu', { bloom: .2, vignette: .3, grain: .04 }, (c, t, k) => {
  c.translate(0, EK_WDY);
  ekVishnuScene(c, t, { len: WL, wake: k, top: -EK_WDY, k: KS, birds: false });
  // a deeper rose-gold dawn up behind the clock, so white lock-screen type reads on it
  c.save(); c.fillStyle = ptLin(c, 0, -EK_WDY, 0, 420, [[0, 'rgba(150,72,62,.82)'], [.45, 'rgba(206,120,84,.5)'], [1, 'rgba(240,190,140,0)']]); c.fillRect(0, -EK_WDY, DW, 840); c.restore();
  ekVerse(c, EK_PADA[0], 1, 560, { size: 50, gap: 68 });
});
// Tulsi and the Shaligram: the diyas catch one by one; her first pada below the clock
wallE('ek_tulsi', { bloom: .2, vignette: .3, grain: .04 }, (c, t, k) => {
  c.translate(0, EK_WDY);
  ekTulsiScene(c, t, { len: WL, wake: k, top: -EK_WDY, k: KS });
  ekVerse(c, EK_TULSI_VERSE[0], 1, 500, { size: 50, gap: 68, col: '#FBEACB', glow: ['rgba(255,190,120,.6)', 16] });
});

// ---------- Pothi wallpapers (po_hanuman.js, po_ardha.js, po_kaliya.js): drawn straight in the 1080×2340 space ----------
// a Pothi cloud: a row of round lobes on a flat base, cream, a lavender shade along its underside, light on top
function poCloud(c, x, y, w, seed = 1, a = 1) {
  const R = lcg(seed), n = Math.max(3, Math.round(w / 60)), C = [];
  for (let i = 0; i < n; i++) { const u = (i + .5) / n, r = (22 + R() * 22) * (.55 + .45 * Math.sin(Math.PI * u)) * w / 300 + 14; C.push([x - w / 2 + u * w, y - r * .35, r]); }
  const P = [[x + w / 2 + 6, y, 1], [x - w / 2 - 6, y, 1]];
  for (let px = x - w / 2; px <= x + w / 2; px += 5) {
    let top = y; for (const [cx, cy, r] of C) { const d = px - cx; if (Math.abs(d) < r) top = Math.min(top, cy - Math.sqrt(r * r - d * d)); }
    P.push([px, Math.min(top, y - 4)]);
  }
  c.save(); c.globalAlpha *= a;
  poFill(c, P, '#F7F1E6', { sh: [0, 14, 10, 'rgba(150,140,172,.6)'], hi: [0, -8, 6, 'rgba(255,255,252,.95)'] });
  c.restore();
}
const PO_WT = 2340;   // the wallpaper's design height
function poTopFade(c, stops, h = 900) { c.save(); c.fillStyle = ptLin(c, 0, 0, 0, h, stops); c.fillRect(0, 0, DW, h); c.restore(); }

// Hanuman flying over the sea toward Lanka, the scarf and dhoti streaming; clouds drift past; a Chalisa line under the clock
wallE('po_hanuman', { bloom: .08, vignette: .12, grain: .03 }, (c, t, k) => {
  const L = WL, ph = t / L, e = easeOut(k);
  c.drawImage(poPaper(DW, PO_WT, 5), 0, 0);
  poTopFade(c, [[0, 'rgba(178,92,52,.85)'], [.45, 'rgba(222,150,90,.45)'], [1, 'rgba(244,200,150,0)']]);
  // the sun low ahead of him
  const [sx, sy] = [900, 1110]; glow(c, sx, sy, 260, '#FFB060', .35, 'source-over');
  ellipse(c, sx, sy, 92, 92, '#F8D98E'); ellipse(c, sx, sy, 78, 78, '#FBE6AE');
  // clouds drifting back past him (he moves right), two depths, wrapping seamlessly
  const drift = (y, w, sp, seed, x0, a) => { const span = DW + w + 200, x = ((x0 - ph * sp * span) % span + span) % span - w / 2 - 100; poCloud(c, x, y, w, seed, a); };
  drift(1060, 360, 1, 3, 200, .9); drift(1230, 260, 1, 8, 760, .8);
  // Lanka on the horizon, far off
  c.save(); c.globalAlpha = .55;
  poFill(c, [[720, 2002, 1], [760, 1972], [820, 1950], [880, 1962], [930, 1940], [1000, 1956], [1090, 1946], [1090, 2002, 1]], '#7A7488');
  for (const [x, h] of [[836, 40], [862, 58], [890, 34], [960, 48]]) poFill(c, [[x - 6, 1958, 1], [x - 6, 1958 - h * .6, 1], [x, 1958 - h, 1], [x + 6, 1958 - h * .6, 1], [x + 6, 1958, 1]], '#C9A15A');
  c.restore();
  poWater(c, 2000, t, { len: L, h: PO_WT - 2000 });
  drift(1720, 420, 2, 12, 300, 1); drift(1880, 300, 2, 15, 900, .95);
  // wind lines behind him
  for (let i = 0; i < 6; i++) {
    const q = frac(ph * 3 + i / 6), x = 640 - q * 700, y = 1360 + (i % 3) * 70 - i * 6;
    poLine(c, [[x, y], [x + 120, y - 18]], `rgba(255,252,244,${.7 * Math.sin(q * Math.PI)})`, 2.4);
  }
  // Hanuman, bobbing on the air
  const bob = Math.sin(ph * 2 * TAU) * 8;
  c.save(); c.translate(548 - 90 * (1 - e), 1520 + bob); c.rotate(-.2 + Math.sin(ph * 2 * TAU + 1) * .012); c.scale(1.16, 1.16);
  poHanumanFly(c, { ph, k: 2 });
  c.restore();
  // birds ahead of him
  for (const [bx, by, s, o] of [[700, 1180, 1, 0], [770, 1220, .8, 1.3], [640, 1236, .7, 2.4]]) {
    const f = Math.sin(ph * 6 * TAU + o) * 10 * s;
    poLine(c, [[bx - 14 * s, by - f], [bx - 5 * s, by - 2], [bx, by + 2], [bx + 5 * s, by - 2], [bx + 14 * s, by - f]], '#4A3A3A', 2.4 * s);
  }
  ekVerse(c, ['विद्यावान गुनी अति चातुर', 'राम काज करिबे को आतुर'], 1, 780, { size: 52, gap: 72, col: '#3A1E14' });
});

// Ardhanarishvara before Kailash at dusk: the Ganga flows from the jata, the damaru swings, petals fall; the stotram
wallE('po_ardha', { bloom: .08, vignette: .12, grain: .03 }, (c, t, k) => {
  const L = WL, ph = t / L, e = easeOut(k), X = 540, Y = 1500;
  c.drawImage(poPaper(DW, PO_WT, 7), 0, 0);
  poTopFade(c, [[0, 'rgba(70,74,112,.9)'], [.45, 'rgba(130,128,168,.5)'], [1, 'rgba(210,200,220,0)']], 960);
  // Kailash behind, pale, between lower ranges; its snow in bands
  c.save(); c.globalAlpha = .5;
  poFill(c, [[-20, 2000, 1], [-20, 1700], [90, 1640], [190, 1700], [280, 1660], [360, 1760], [420, 2000, 1]], '#A4A2B8');
  poFill(c, [[640, 2000, 1], [720, 1740], [800, 1660], [900, 1700], [990, 1620], [1100, 1680], [1100, 2000, 1]], '#A4A2B8');
  c.restore();
  c.save(); c.globalAlpha = .75;
  const kl = [[190, 2000, 1], [290, 1720], [380, 1540], [450, 1430], [500, 1360], [540, 1338], [580, 1360], [630, 1430], [700, 1540], [790, 1720], [890, 2000, 1]];
  poFill(c, kl, '#9896B0', { sh: [16, 0, 24, 'rgba(70,68,96,.55)'], hi: [-12, 0, 18, 'rgba(206,202,226,.6)'],
    inside: () => {
      poFill(c, [[300, 1700], [380, 1540], [450, 1430], [500, 1360], [540, 1338], [580, 1360], [630, 1430], [700, 1540], [780, 1700], [700, 1640], [640, 1680], [580, 1600], [540, 1650], [500, 1600], [440, 1670], [380, 1630]], '#EEEBF4', { sh: [12, 8, 12, 'rgba(160,150,196,.6)'] });
      for (const x of [420, 480, 540, 600, 660]) poFold(c, [[540 + (x - 540) * .2, 1360], [x, 1700], [x + (x - 540) * .4, 2000]], 5, 'rgba(120,116,150,.35)', 4);
    } });
  c.restore();
  // the halo: half silver-blue (his), half saffron (hers), breathing
  const br = .5 + .5 * Math.sin(ph * 2 * TAU), hx = X, hy = Y - 400, HR = 170 * lerp(.86, 1, e);
  c.save(); c.globalAlpha = lerp(.4, 1, e);
  c.fillStyle = ptRad(c, hx, hy, 0, HR, [[0, '#FFFDF6'], [.6, '#FAF4E2'], [1, '#EFE2C4']]); c.beginPath(); c.arc(hx, hy, HR, 0, TAU); c.fill();
  for (let ring = 0; ring < 3; ring++) { const rr = HR * (.55 + ring * .14), m = 16 + ring * 6; for (let i = 0; i < m; i++) { const a = i / m * TAU + ring * .3; ellipse(c, hx + Math.cos(a) * rr, hy + Math.sin(a) * rr, 4.5, 4.5, `rgba(200,190,130,${.35 - ring * .06})`); } }
  c.restore();
  for (const [a0, a1, col, sh] of [[Math.PI / 2, Math.PI * 1.5, '120,150,210', 'rgba(140,170,230,.9)'], [-Math.PI / 2, Math.PI / 2, '232,104,40', 'rgba(255,120,40,.9)']]) {
    c.save(); c.strokeStyle = `rgba(${col},${(.8 + .2 * br) * lerp(.3, 1, e)})`; c.lineWidth = 7; c.shadowColor = sh; c.shadowBlur = 22 + 10 * br;
    c.beginPath(); c.arc(hx, hy, HR, a0, a1); c.stroke(); c.restore();
  }
  // the water at his feet, a lotus seat
  poWater(c, 2150, t, { len: L, h: PO_WT - 2150 });
  c.save(); c.translate(X, Y + 640);
  for (const [a, l, w] of [[-1.35, 120, 34], [1.35, 120, 34], [-1, 130, 36], [1, 130, 36], [-.6, 130, 36], [.6, 130, 36], [-.22, 120, 34], [.22, 120, 34]]) {
    c.save(); c.scale(1.5, .42); c.rotate(a); poFill(c, [[0, 0, 1], [-w, -l * .45], [0, -l, 1], [w, -l * .45]], PO.lotus.base, { sh: [w * .4, 0, w * .5, rgba(PO.lotus.dk, .7)], hi: [-w * .4, -l * .1, w * .4, rgba(PO.lotus.lt, .6)] }); c.restore();
  }
  c.restore();
  // Ardhanarishvara
  c.save(); c.translate(X, Y);
  poArdha(c, { ph, k: 2, flick: (() => { const q = frac(ph - .35); return q < .06 ? Math.sin(q / .06 * Math.PI) : 0; })() });
  c.restore();
  // petals falling (seamless: each petal's fall is a whole number of cycles)
  const R = lcg(31);
  for (let i = 0; i < 9; i++) {
    const x0 = 120 + R() * 840, o = R(), q = frac(ph + o), y = 1000 + q * 1200, x = x0 + Math.sin(q * TAU * 2 + i) * 30, a = Math.sin(q * 1.4 * Math.PI) * .9;
    c.save(); c.translate(x, y); c.rotate(q * TAU + i); c.globalAlpha = Math.min(1, q * 8, (1 - q) * 8) * .9;
    poFill(c, [[0, -7, 1], [5, 0], [0, 7, 1], [-5, 0]], i % 2 ? '#E8C24E' : '#F2EEE2'); c.restore(); void a;
  }
  ekVerse(c, ['चाम्पेयगौरार्धशरीरकायै', 'कर्पूरगौरार्धशरीरकाय'], 1, 740, { size: 50, gap: 70, col: '#2E2240' });
});

// Krishna dancing on Kaliya in the Yamuna, the kadamba he leapt from on the bank; the Madhurashtakam's "nrityam madhuram"
function poKadamba(c) {
  const B = '#5A4636', Lf = PO.leaf, R = lcg(41);
  poFill(c, poLimb([[60, 1780], [84, 1560], [96, 1340], [110, 1160], [150, 1040]], [70, 60, 52, 44, 30]), B, { sh: [10, 0, 10, 'rgba(30,20,14,.7)'], hi: [-8, 0, 8, 'rgba(140,110,90,.5)'] });
  for (const P of [[[110, 1160], [220, 1080], [330, 1020], [430, 990]], [[130, 1080], [160, 960], [200, 880]], [[100, 1240], [30, 1140], [-20, 1100]]]) poFill(c, poLimb(P, P.map((_, i) => 24 - i * 6)), B, { sh: [0, 6, 6, 'rgba(30,20,14,.7)'] });
  const clusters = [[430, 980, 90], [330, 1010, 100], [210, 900, 100], [120, 1000, 110], [20, 1080, 90], [240, 1070, 80]];
  for (const [cx, cy, r] of clusters) for (let i = 0; i < 22; i++) {
    const a = R() * TAU, d = Math.sqrt(R()) * r, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * .7, l = 30 + R() * 16, ang = R() * TAU;
    c.save(); c.translate(x, y); c.rotate(ang);
    poFill(c, [[0, 0, 1], [l * .4, -l * .24], [l, 0, 1], [l * .4, l * .24]], R() < .5 ? Lf.base : Lf.dk, { sh: [0, l * .12, 3, rgba(Lf.dk, .6)], hi: [0, -l * .12, 3, rgba(Lf.lt, .6)] });
    c.restore();
  }
  for (const [cx, cy, r] of clusters) for (let i = 0; i < 3; i++) {
    const a = R() * TAU, d = Math.sqrt(R()) * r * .8, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * .7;
    poFill(c, (() => { const p = new Path2D(); p.arc(x, y, 15, 0, TAU); return p; })(), '#E2A23A', { sh: [4, 5, 5, 'rgba(160,90,20,.8)'], hi: [-4, -4, 4, 'rgba(255,230,150,.9)'],
      inside: () => { for (let j = 0; j < 14; j++) { const b = j / 14 * TAU; ellipse(c, x + Math.cos(b) * 12, y + Math.sin(b) * 12, 1.6, 1.6, '#F6DE9A'); } } });
  }
}
wallE('po_kaliya', { bloom: .08, vignette: .12, grain: .03 }, (c, t, k) => {
  const L = WL, ph = t / L, e = easeOut(k), S = .8;
  c.drawImage(poPaper(DW, PO_WT, 9), 0, 0);
  poTopFade(c, [[0, 'rgba(36,78,82,.9)'], [.45, 'rgba(100,146,136,.45)'], [1, 'rgba(200,220,200,0)']], 960);
  poKadamba(c);
  // the bank under the tree
  poFill(c, [[-20, 1700], [120, 1690], [260, 1716], [330, 1760, 1], [-20, 1760, 1]], '#7A8A5A', { hi: [0, -6, 6, 'rgba(160,176,120,.7)'] });
  poWater(c, 1740, t, { len: L, h: PO_WT - 1740 });
  // the dance: two stamps a loop; the hood dips under each
  const st = Math.sin(ph * 2 * TAU), dip = Math.max(0, st) * 8 * e, lift = .5 + .5 * Math.sin(ph * 2 * TAU + Math.PI / 2);
  const O = [519, 1600], N = [540, 1310];
  const hand = [N[0] + KR.hand[0] * S - O[0], N[1] + KR.hand[1] * S - O[1] + dip];
  c.save(); c.translate(540, 1745); c.scale(1.1, 1.1); c.translate(-540, -1745);
  c.save(); c.translate(...O); poKaliya(c, { ph, k: 2, dip, hand }); c.restore();
  c.save(); c.translate(N[0], N[1] + dip - 30 * (1 - e)); c.scale(S, S); poKrishnaDance(c, { ph, k: 2, lift: lift * e }); c.restore();
  c.restore();
  // rings on the water round the necks
  for (let i = 0; i < 3; i++) {
    const q = frac(ph * 2 + i / 3), rx = 380 + q * 200, ry = 14 + q * 12;
    c.save(); c.strokeStyle = `rgba(232,238,234,${.45 * (1 - q) * Math.min(1, q * 6)})`; c.lineWidth = 2.4;
    c.beginPath(); c.ellipse(O[0], O[1] + 150, rx, ry, 0, 0, Math.PI); c.stroke(); c.restore();
  }
  [[150, 1960, 1, .8], [880, 1900, .9, .5], [760, 2180, .8, 0]].forEach(([x, y, s, f], i) => {
    const dy = Math.sin(ph * 2 * TAU + i * 1.9) * 3;
    c.save(); c.translate(x, y + dy); c.scale(s, s); poPad(c, -40, 10, 90, 22, .04); poPad(c, 60, 24, 70, 16, -.05);
    if (f) { poLine(c, [[0, 10], [2, -20], [0, -46]], PO.leaf.dk, 4); poLotus(c, 0, -40, 44 * (.6 + .4 * f), f); }
    c.restore();
  });
  ekVerse(c, ['नृत्यं मधुरं सख्यं मधुरं', 'मधुराधिपतेरखिलं मधुरम्'], 1, 680, { size: 52, gap: 72, col: '#1E3434' });
});
