// som2_tl.js: ad 121's timeline (12 JYOTIRLINGAS Episode 2, Somnath II: the fight over Somnath), built from the voice
// (som2_vo.js), so a new take moves the picture and the SFX with it. Loaded by the scene and by tools/som2_sfx.mjs.
const Wd = (id, word, n = 0) => { const hits = []; VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (w.replace(/[*“”"'’.,:?!…]/g, '').toLowerCase() === word.toLowerCase()) hits.push(c.at[i]); })); if (hits[n] == null) throw new Error(`no ${word} in ${id}`); return hits[n]; };
const LN = VO.lines, CAPS = (id) => VO.caps.filter(c => c.id === id);
const TL = {
  FIVE: Wd('hook', 'five'), DELHI: LN.delhi.a - .1, DELW: Wd('delhi', 'delhi'), PM: LN.pm.a - .1, PMW: Wd('pm', 'prime'), PRES: Wd('pm', 'president'),
  GV1: LN.gov1.a - .15, MUNSHI: Wd('gov1', 'munshi'), NEHRU0: CAPS('gov1')[1].a, GV2: LN.gov2.a - .1, QUOTE1: CAPS('gov2')[1].a,
  GV3: LN.gov3.a - .1, PRIVATE: Wd('gov3', 'private'), LETGO: CAPS('gov3')[2].a,
  WENT: LN.went.a - .1, GV4: LN.gov4.a - .1, FAITH: Wd('gov4', 'faith'), EMP: Wd('gov4', 'emperors'),
  BOTH: LN.both.a - .1, CONG: Wd('both', 'congress'),
  YT: LN.yatra.a - .1, ADV: Wd('yatra', 'advani'), AYO: Wd('yatra', 'ayodhya'), HERE: CAPS('yatra')[1].a,
  SP: LN.sompura.a - .1, PRABHA: Wd('sompura', 'prabhashankar'), GRAND: CAPS('sompura')[1].a, RAM: Wd('sompura', 'ram'),
  RH: LN.rahul.a - .1, NONH: Wd('rahul', 'non-hindus'), BJPQ: CAPS('rahul')[1].a, JANEU: Wd('rahul', 'janeu-dhari'),
  MD: LN.modi.a - .1, THOUS: Wd('modi', 'thousand'), MODI: CAPS('modi')[1].a, FORCES: CAPS('modi')[2].a, STILL: Wd('modi', 'still'),
  CG: LN.cong.a - .1, GOVM: Wd('cong', 'government'),
  ASK: LN.ask.a - .15, NEH: Wd('ask', 'nehru'), PRA: Wd('ask', 'prasad'), WHO: CAPS('ask')[1].a,
  NX0: LN.next.a - .15, SON: Wd('next', 'son'), CARD: LN.next.end + .6,
};
TL.END = TL.CARD + 6.2;
