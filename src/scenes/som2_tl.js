// som2_tl.js: ad 121's timeline (12 JYOTIRLINGAS Episode 2, Somnath II), built from the voice (som2_vo.js), so a new
// take moves the picture and the SFX with it. Loaded by the scene and by tools/som2_sfx.mjs.
const Wd = (id, word, n = 0) => { const hits = []; VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (w.replace(/[*“”"'’.,:?!…]/g, '').toLowerCase() === word.toLowerCase()) hits.push(c.at[i]); })); if (hits[n] == null) throw new Error(`no ${word} in ${id}`); return hits[n]; };
const LN = VO.lines, CAPS = (id) => VO.caps.filter(c => c.id === id);
const TL = {
  CHK: LN.checked.a - .1, ID0: LN.checked.end + .25, RC0: LN.recap.a - .15, BROKEN: Wd('recap', 'broken'), REBUILT: Wd('recap', 'rebuilt'),
  Q3: CAPS('recap')[1].a, THREE: Wd('recap', 'three'),
  A1: LN.arrow1.a - .15, LINE: CAPS('arrow1')[1].a, A2: LN.arrow2.a - .1, NOREC: Wd('arrow2', 'no'),
  A3: LN.arrow3.a - .1, SOUTH: Wd('arrow3', 'south'), KM78: CAPS('arrow3')[1].a, A4: LN.arrow4.a - .05, KERG: Wd('arrow4', 'kerguelen'),
  ACROSS: Wd('arrow4', 'across'), A5: LN.arrow5.a - .1, ANT: Wd('arrow5', 'antarctica'), KM10: CAPS('arrow5')[1].a, ONEI: Wd('arrow5', 'one'),
  G1: LN.gates1.a - .15, Y1842: Wd('gates1', '1842'), GATES: CAPS('gates1')[1].a, GHAZNI: Wd('gates1', 'ghazni'),
  G2: LN.gates2.a - .1, DEODAR: Wd('gates2', 'deodar'), NOTGUJ: CAPS('gates2')[1].a, NOTSOM: Wd('gates2', 'somnaths'),
  G3: LN.gates3.a - .1, AGRA: Wd('gates3', 'agra'), STILL: CAPS('gates3')[1].a,
  SP0: LN.sompura1.a - .15, PRABHA: Wd('sompura1', 'prabhashankar'), ROOTS: CAPS('sompura1')[2].a, SP2: LN.sompura2.a - .1, OLD: Wd('sompura2', 'old'),
  SP3: LN.sompura3.a - .1, RAM: Wd('sompura3', 'ram'),
  GV1: LN.gov1.a - .15, MUNSHI: Wd('gov1', 'munshi'), NEHRU0: CAPS('gov1')[1].a, GV2: LN.gov2.a - .1, GV3: LN.gov3.a - .1, PRIVATE: Wd('gov3', 'private'),
  LETGO: CAPS('gov3')[2].a, GV4: LN.gov4.a - .1, FAITH: Wd('gov4', 'faith'),
  ASK: LN.ask.a - .15, RIGHT: Wd('ask', 'right', 1), WRONG: Wd('ask', 'wrong'), NX0: LN.next.a - .15, SON: Wd('next', 'son'), CARD: LN.next.end + .6,
};
TL.END = TL.CARD + 6.2;
