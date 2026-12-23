// gayatri_tl.js: the timeline of the Gayatri Mantra reel (ad 157), from the voice (gayatri_vo.js). Shared by the overlay
// (gayatri.js), the sound (tools/gayatri_sfx.mjs) and Blender (blender/gayatri.py reads out/gayatri_bl/tl.json).
const TL = (() => {
  const LN = VO.lines, mid = (a, b) => (LN[a].end + LN[b].a) / 2;
  const norm = s => s.replace(/[*“”"'’.,:?!…]/g, '').toLowerCase();
  const Wd = (id, word, n = 0) => {
    const hits = [];
    VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (norm(w) === norm(word)) hits.push(c.at[i]); }));
    if (hits[n] == null) throw new Error(`no "${word}" in ${id}`); return hits[n];
  };
  const T = { SHORT: Wd('hook', 'short'), COUNT: LN.count.a, FINGERS: Wd('count', 'fingers') };
  // the syllables, measured on the takes (tat sa vi tur va re ṇyam · va re ṇi yam)
  [0, .66, 1.08, 1.52, 1.88, 2.36, 2.92].forEach((d, i) => T['Y' + (i + 1)] = LN.tat.a + d);
  [0, .5, 1.08, 1.54].forEach((d, i) => T['N' + (i + 1)] = LN.va.a + d);
  // the chant: the opening (om bhūr bhuvaḥ svaḥ, measured on the take), then the verse's three lines
  [0, 1.04, 1.86, 2.60].forEach((d, i) => T['O' + (i + 1)] = LN.om.a + d);
  [0, 2.0, 4.3].forEach((d, i) => T['C' + (i + 1)] = LN.chant.a + d); T.CEND = LN.chant.end;
  Object.assign(T, { SEVEN: LN.seven.a, SHOULD: Wd('seven', 'eight'), RHYTHM: Wd('metre', 'rhythm'), THREE: Wd('metre', 'three'), BEATS: Wd('metre', 'eight'), WHERE: LN.where.a, GO: Wd('where', 'go'),
    RULE: LN.rule.a, HIDING: Wd('rule', 'hiding'), STRETCH: Wd('rule', 'stretch'), VA: LN.va.a, EIGHT: LN.eight.a, FIND: LN.name.a, NOT: LN.not.a, NOT_E: LN.not.end, SAVITUR: Wd('who', 'savitur'), SUN: LN.sun.a, BEFORE: Wd('sun', 'before'), RISES: Wd('sun', 'rises'),
    MONEY: Wd('pray', 'money'), LIGHT: Wd('pray', 'light'), MINDS: Wd('pray', 'minds'), MAA: Wd('maa', 'maa'), MAAG: Wd('maa', 'maa', 1), NOW: LN.ask.a, ASK7: Wd('ask', 'seven'), ASK8: Wd('ask', 'eight') });
  T.S2 = mid('seven', 'metre');     // the river: three rows of eight lamps
  T.S3 = mid('where', 'rule');      // back to the hands: stretch the word
  T.S4 = LN.eight.a - .06;          // the last lamp lights, the river blazes
  T.S5 = LN.name.a - .3;            // the boy in the river, from the side
  T.S6 = T.C2 - .1;                 // the chant, from behind him
  T.S7 = mid('not', 'who');         // the glow on the horizon
  T.S8 = LN.pray.a - .3;            // his face in the first light
  T.S9 = LN.maa.a - .3;             // Maa Gayatri
  T.S10 = LN.ask.a - .3;            // his hands again: seven or eight
  T.CARD = LN.ask.end + .75; T.END = T.CARD + 5.5;
  return T;
})();
