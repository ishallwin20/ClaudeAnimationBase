// chakra_tl.js: the timeline of the Chakravyuha reel (ad 169), from the voice (chakra_vo.js). Shared by the overlay (chakra.js), the sound
// (tools/chakra_sfx.mjs) and Blender (blender/chakra.py reads out/chakra_bl/tl.json, written by tools/bl_tl.mjs).
const TL = (() => {
  const LN = VO.lines, norm = s => s.replace(/[*“”"'’.,:?!…|]/g, '').toLowerCase();
  const Wd = (id, word, n = 0) => {
    const hits = [];
    VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (norm(w) === norm(word)) hits.push(c.at[i]); }));
    if (hits[n] == null) throw new Error(`no "${word}" in ${id}`); return hits[n];
  };
  const T = { TOLD: Wd('hook', 'told'), HOOK_E: LN.hook.end, DAY: LN.wheel.a, DRONA0: Wd('wheel', 'drona'), WHEEL: Wd('wheel', 'wheel'), WATCH: Wd('wheel', 'watch'), WHO: Wd('wheel', 'who'), WHEEL_E: LN.wheel.end,
    FOUR: LN.four.a, FOURW: Wd('four', 'four'), THAT: Wd('four', 'that'), ONE: Wd('four', 'one'), HE: Wd('four', 'he'), SIXTEEN: Wd('four', 'sixteen'), FOUR_E: LN.four.end, SAYS: LN.told.a, CANIN: Wd('told', 'in'), DANGER: Wd('told', 'danger'), OUT: Wd('told', 'out'), THEY: Wd('told', 'they'), GO: Wd('told', 'go'), BEHIND: Wd('told', 'behind'), SAYS_E: LN.told.end,
    IN: LN.in.a, INW: Wd('in', 'in'), IN_E: LN.in.end, RUSH: LN.shut.a, BUT: Wd('shut', 'but'), SHUTS: Wd('shut', 'shuts'), JAYA: Wd('shut', 'jayadratha'), BOON: Wd('shut', 'boon'), SHIVA: Wd('shut', 'shiva'), HOLDS: Wd('shut', 'holds'), ALL: Wd('shut', 'all'), SHUT_E: LN.shut.end,
    SO: LN.alone.a, ALONE: Wd('alone', 'alone'), RING: Wd('alone', 'ring'), FAST: Wd('alone', 'fast'), BOW: Wd('alone', 'bow'), CIRCLE: Wd('alone', 'circle'), ALONE_E: LN.alone.end, EVEN: LN.proud.a, DRONA: Wd('proud', 'drona'), SMILES: Wd('proud', 'smiles'), BOY: Wd('proud', 'boy'), ARJUNA: Wd('proud', 'arjuna'), PROUD_E: LN.proud.end,
    HOW: LN.how.a, KARNA: Wd('how', 'karna'), TELLS: Wd('how', 'tells'), TAKE: Wd('how', 'take'), BOWW: Wd('how', 'bow'), HOW_E: LN.how.end, SIX: LN.six.a, ONEBOY: Wd('six', 'one'), CUTB: Wd('six', 'bow'), PICKS: Wd('six', 'picks'), SWORD: Wd('six', 'sword'), CUTS: Wd('six', 'sword', 1), LIFTS: Wd('six', 'lifts'), LWHEEL: Wd('six', 'wheel'), SIX_E: LN.six.end,
    FALLS: LN.sky.a, VOICES: Wd('sky', 'voices'), SKY: Wd('sky', 'sky'), ONE6: Wd('sky', 'one'), AGAINST: Wd('sky', 'six'), THISW: Wd('sky', 'this'), NOT: Wd('sky', 'not'), SKY_E: LN.sky.end, ASK: LN.ask.a, FAILED: Wd('ask', 'failed'), THESIX: Wd('ask', 'six'), OR: Wd('ask', 'or'), ELDERS: Wd('ask', 'elders'), ASK_E: LN.ask.end, FOLLOW: LN.follow.a, FOLLOW_E: LN.follow.end };
  T.HIT = T.INW - .06;              // he breaks the first ring
  T.CARD = T.FOLLOW - .25; T.END = T.CARD + 5.4;
  return T;
})();
