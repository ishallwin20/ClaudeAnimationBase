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
