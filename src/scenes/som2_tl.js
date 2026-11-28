// som2_tl.js: ad 121's timeline (12 JYOTIRLINGAS Episode 2, Somnath II: the arrow, then the fight over Somnath), built from the voice
// (som2_vo.js), so a new take moves the picture and the SFX with it. Loaded by the scene and by tools/som2_sfx.mjs.
const Wd = (id, word, n = 0) => { const hits = []; VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (w.replace(/[*“”"'’.,:?!…]/g, '').toLowerCase() === word.toLowerCase()) hits.push(c.at[i]); })); if (hits[n] == null) throw new Error(`no ${word} in ${id}`); return hits[n]; };
const LN = VO.lines, CAPS = (id) => VO.caps.filter(c => c.id === id);
const TL = {
  FIVE: Wd('hook', 'five'), DELHI: LN.delhi.a - .1, DELW: Wd('delhi', 'delhi'), PM: LN.pm.a - .1, PMW: Wd('pm', 'prime'), PRES: Wd('pm', 'president'),
  LATER: LN.later.a - .15, TWIST: Wd('later', 'twist'), ENDW: Wd('later', 'end'), FIRST: CAPS('later')[1].a, ARROWW: Wd('later', 'arrow'),
  A1: LN.arrow1.a - .15, LINE: CAPS('arrow1')[1].a,
  A3: LN.arrow3.a - .1, SOUTH: Wd('arrow3', 'south'), KM78: CAPS('arrow3')[1].a, A4: LN.arrow4.a - .05, KERG: Wd('arrow4', 'kerguelen'),
  ACROSS: Wd('arrow4', 'across'), A5: LN.arrow5.a - .1, ANT: Wd('arrow5', 'antarctica'), KM10: CAPS('arrow5')[1].a, ONEI: Wd('arrow5', 'one'),
  BACK: LN.back.a - .15, BFIGHT: Wd('back', 'fight'),
  GV1: LN.gov1.a - .15, MUNSHI: Wd('gov1', 'munshi'), NEHRU0: CAPS('gov1')[1].a, GV2: LN.gov2.a - .1, NOTLIKE: Wd('gov2', 'like'),
  GV3: LN.gov3.a - .1, PRIVATE: Wd('gov3', 'private'), LETGO: CAPS('gov3')[2].a,
  WENT: LN.went.a - .1, BOTH: LN.both.a - .1, CONG: Wd('both', 'congress'),
  YT: LN.yatra.a - .1, ADV: Wd('yatra', 'advani'), AYO: Wd('yatra', 'ayodhya'), HERE: CAPS('yatra')[1].a,
  SP: LN.sompura.a - .1, PRABHA: Wd('sompura', 'prabhashankar'), GRAND: CAPS('sompura')[1].a, RAM: Wd('sompura', 'ram'),
  ASK: LN.ask.a - .15, NEH: Wd('ask', 'nehru'), PRA: Wd('ask', 'prasad'), WHO: CAPS('ask')[1].a,
  NX0: LN.next.a - .15, SON: Wd('next', 'son'), CARD: LN.next.end + .6,
};
TL.END = TL.CARD + 6.2;
