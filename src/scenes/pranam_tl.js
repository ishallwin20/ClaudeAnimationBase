// pranam_tl.js: the timeline of the touching-feet reel (ad 156), from the voice (pranam_vo.js). Shared by the overlay
// (pranam.js), the sound (tools/pranam_sfx.mjs) and Blender (blender/pranam.py reads out/pranam_bl/tl.json).
const TL = (() => {
  const LN = VO.lines, mid = (a, b) => (LN[a].end + LN[b].a) / 2;
  const norm = s => s.replace(/[*“”"'’.,:?!…]/g, '').toLowerCase();
  const Wd = (id, word, n = 0) => {
    const hits = [];
    VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (norm(w) === norm(word)) hits.push(c.at[i]); }));
    if (hits[n] == null) throw new Error(`no "${word}" in ${id}`); return hits[n];
  };
  const T = {
    WRONG: Wd('hook', 'wrong'), RIGHTH: Wd('look', 'right'), LEFTF: Wd('look', 'left'), CROSS: Wd('cross', 'cross'),
    R1: Wd('pair', 'right'), R2: Wd('pair', 'right', 1), L1: Wd('pair', 'left'), L2: Wd('pair', 'left', 1),
    TAP: Wd('tap', 'tap'), KNEE: Wd('tap', 'knee'), IRON: Wd('iron', 'iron'), DONT: Wd('iron', "don't"), LAY: LN.palm.a, GENTLY: Wd('palm', 'gently'),
    BAUDH: Wd('life', 'baudhayana'), LONG: Wd('life', 'long'), LIFE: Wd('life', 'life'), JEETE: LN.jeete.a, JEETE_E: LN.jeete.end,
    GURU: Wd('guru', 'guru'), HIGHER: Wd('guru', 'higher'), MANU: Wd('rank', 'manu'), FATHER: Wd('rank', 'father'), HUNDRED: Wd('rank', 'hundred'), MOTHER: Wd('maa', 'mother'), THOUSAND: Wd('maa', 'thousand'),
    MAAS: Wd('today', 'maas'), RIGHTWAY: Wd('today', 'right'), NOW: LN.ask.a, TOP: Wd('ask', 'top'), ASKL: Wd('ask', 'left'), ASKR: Wd('ask', 'right'),
  };
  T.S2 = mid('hook', 'look');       // the hands, close: right hand on the LEFT foot
  T.S3 = mid('look', 'cross');      // the hands lift, cross and land
  T.S5 = mid('pair', 'tap');        // the knee tap, wide
  T.S6 = mid('tap', 'iron');        // red-hot iron
  T.S7 = mid('iron', 'palm');       // whole palms
  T.S8 = mid('palm', 'life');       // the bow in the sun
  T.S9 = mid('life', 'elder');      // her hand on his head
  T.S10 = LN.guru.a - .3;           // the guru's padukas
  T.S11 = mid('guru', 'rank');      // the father, a hundred lamps
  T.S12 = mid('rank', 'maa');       // the mother, a thousand
  T.S13 = LN.today.a - .35;         // the bow among the lamps
  T.S14 = mid('today', 'ask');      // cross your hands
  T.CARD = LN.ask.end + .7; T.END = T.CARD + 5.5;
  return T;
})();
