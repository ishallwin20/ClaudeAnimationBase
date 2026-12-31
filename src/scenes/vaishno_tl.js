// vaishno_tl.js: the timeline of the Vaishno Devi reel (ad 166), from the voice (vaishno_vo.js). Shared by the overlay (vaishno.js),
// the sound (tools/vaishno_sfx.mjs) and Blender (blender/vaishno_fly.py reads out/vaishno_bl/tl.json).
const TL = (() => {
  const LN = VO.lines, norm = s => s.replace(/[*“”"'’.,:?!…|]/g, '').toLowerCase();
  const Wd = (id, word, n = 0) => {
    const hits = [];
    VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (norm(w) === norm(word)) hits.push(c.at[i]); }));
    if (hits[n] == null) throw new Error(`no "${word}" in ${id}`); return hits[n];
  };
  const T = { PLACES: Wd('hook', 'places'), MAA0: Wd('hook', 'maa'), FOLLOWED: Wd('hook', 'followed'), HOOK_E: LN.hook.end, STAY: LN.stay.a, STAY_E: LN.stay.end, KATRA: LN.katra.a, BHAIRON: Wd('katra', 'bhairon'), WALKED: Wd('katra', 'walked'), HE: Wd('katra', 'he'), KATRA_E: LN.katra.end,
    BANG: LN.bang.a, THIRSTY: Wd('bang', 'thirsty'), ARROW: Wd('bang', 'arrow'), GROUND: Wd('bang', 'ground'), WATER: Wd('bang', 'water'), BANG_E: LN.bang.end, CHAR: LN.char.a, TURNED: Wd('char', 'turned'), COMING: Wd('char', 'coming'), CHAR_E: LN.char.end, WAS: LN.was.a, WAS_E: LN.was.end,
    ARDH: LN.ardh.a, CAVE: Wd('ardh', 'cave'), NINE: Wd('ardh', 'nine'), CRAWL: Wd('ardh', 'crawl'), GARBH: Wd('ardh', 'garbh'), WOMB: Wd('ardh', 'womb'), ARDH_E: LN.ardh.end, TIRED: LN.tired.a, SO: Wd('tired', 'just'), TIRED_E: LN.tired.end,
    BHAW: LN.bhaw.a, STOPPED: Wd('bhaw', 'stopped'), TURN2: Wd('bhaw', 'turned'), CUT: Wd('bhaw', 'cut'), HEAD: Wd('bhaw', 'head'), BHAW_E: LN.bhaw.end, FELL: LN.fell.a, HILL: Wd('fell', 'hill'), FELL_E: LN.fell.end, PIND: LN.pind.a, STATUE: Wd('pind', 'statue'), THREE: Wd('pind', 'three'), KALI: Wd('pind', 'kali'), LAKSHMI: Wd('pind', 'lakshmi'), SARAS: Wd('pind', 'saraswati'), PIND_E: LN.pind.end,
    FORG: LN.forg.a, FORGIVE: Wd('forg', 'forgive'), SHE: Wd('forg', 'she'), FORG_E: LN.forg.end, LAST: LN.last.a, LASTW: Wd('last', 'last'), LAST_E: LN.last.end, ASK: LN.ask.a, CALLS: Wd('ask', 'calls'), YOU: Wd('ask', 'you', 1), ASK_E: LN.ask.end, FOLLOW: LN.follow.a };
  T.JAI = T.BHAW - 2.078;         // the crowd answers
  T.IN1 = T.NINE - .10;            // into the first cave
  T.OUT1 = T.ARDH_E + .34;         // out into the night
  T.STRIKE = T.HEAD + .02; T.IN2 = T.PIND - .05; T.OUT2 = T.FORG - .12;
  T.CARD = T.ASK_E + 1.7; T.END = T.CARD + 5.2;
  return T;
})();

// The picture's own clock. The flight was rendered to the first cut's voice (out/vaishno_bl/tl.json: don't re-run bl_tl.mjs); "Watch till the end" was
// added later, so the opening glide plays slower between WARP.a and WARP.b and everything after it is WARP.x seconds later (tools/vaishno_retime.mjs).
const WARP = { a: 2.2, b: 8, x: 3, r: .15 };
const plateT = t => { const v = Math.max(0, Math.min(1, (t - WARP.a) / (WARP.b - WARP.a))), r = WARP.r, k = 1 / (1 - r); return t - WARP.x * (v < r ? k * v * v / (2 * r) : v > 1 - r ? 1 - k * (1 - v) * (1 - v) / (2 * r) : k * (v - r / 2)); };
