// newyears_tl.js: the timeline of "India has ELEVEN more New Years", from the voice (newyears_vo.js). Shared by the scene and tools/newyears_sfx.mjs.
const TL = (() => {
  const L = VO.lines, cap = (id, n) => VO.caps.filter(c => c.id === id)[n], A = (id, n) => cap(id, n).a;
  const T = { WATCH: L.watch.a - .1, KING: A('watch', 1), FEB: A('feb', 0), TAWANG: cap('feb', 1).at[3] - .1, MAR: A('mar', 0), GOV: A('mar', 2), APR: A('apr', 0), THREE: cap('apr', 1).at[0], WHY: cap('apr', 1).at[6],
    MOON: A('moon', 0), UGADI: A('moon', 1), GUDI: A('moon', 2), NAVREH: A('moon', 3), CHEI: A('moon', 4),
    SUN: A('sun', 0), BAI: A('sun', 1), PUTH: A('sun', 2), PANA: A('sun', 3), NEXT: A('sun', 4), VISHU: A('sun', 5), BENGAL: A('sun', 6), BIHU: A('sun', 7),
    JUL: A('jul', 0), RAIN: cap('jul', 1).at[7], AUG: A('aug', 0), PARSI: A('aug', 2), KER: A('ker', 0), OCT: A('oct', 0), SAAL: A('oct', 2), LAD: A('lad', 0), WAR: A('lad', 1), ORACLE: A('lad', 2), SOHE: A('lad', 3), EARLY: A('lad', 4), STILL: A('lad', 5),
    RES: A('res', 0), BREAK: cap('res', 0).at[4], MORE: cap('res', 1).at[0] + .35, ALREADY: cap('hook', 0).at[5], GIVES: A('hook', 1), ELEVEN: cap('hook', 1).at[3], ELEVEN2: cap('hook', 2).at[3], ASK: A('ask', 0), FOLLOW: L.follow.a };
  T.CARD = L.ask.end + 1.35; T.END = T.CARD + 5.6;
  return T;
})();
