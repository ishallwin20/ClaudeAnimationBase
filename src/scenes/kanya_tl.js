// kanya_tl.js: ad 168's shot times, all taken from the voice (VO: kanya_en_vo.js or kanya_hi_vo.js), so one scene fits both
// languages. tools/kanya_sfx.mjs evaluates this same file. Load after the VO file, before kanya.js.
const KT = (() => {
  const L = VO.lines, C = id => VO.caps.filter(c => c.id === id), w = (id, i, j = 0) => C(id)[i].at.at(j), r = x => +x.toFixed(3);
  const o = {
    SHOCK: L.donate.a - .22, TAG: w('donate', 1, -2) - .05, BOOK: L.rule.a - .3, COW: w('rule', 2) - .3, HAND: L.cow.a + .1, NOTMY: w('cow', 0, -3) - .1,
    STILL: L.cow.end + .08, DOOR: w('still', 1) - .25, HUG: w('still', 2) - .15, BURN: L.so.a - .45, FLY: L.so.a + .1, WHO: L.who.a - .28,
    FIRE: L.mantra.a - .3, Q1: w('mantra', 1), Q2: w('mantra', 2), LOVE: L.love.a - .3, A1: w('love', 1), A2: w('love', 2),
    AUNT: L.para.a - .35, SEND: w('para', 1) - .3, ASK: L.ask.a - .3, WORD: w('ask', 1, -1), CARD: L.card.a - .55, END: L.card.end + 1.0,
  };
  for (const k in o) o[k] = r(o[k]);
  return o;
})();
