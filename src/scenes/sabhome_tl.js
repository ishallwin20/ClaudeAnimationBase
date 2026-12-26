// sabhome_tl.js: the timeline of "Bring him home" (Sabarimala), from the voice (sabhome_vo.js). Shared by the overlay (sabhome.js), the sound
// (tools/sabhome_sfx.py) and Blender (blender/sabhome.py reads out/sabhome_bl/tl.json).
const TL = (() => {
  const LN = VO.lines, mid = (a, b) => (LN[a].end + LN[b].a) / 2;
  const norm = s => s.replace(/[*“”"'’.,:?!…|]/g, '').toLowerCase();
  const Wd = (id, word, n = 0) => {
    const hits = [];
    VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (norm(w) === norm(word)) hits.push(c.at[i]); }));
    if (hits[n] == null) throw new Error(`no "${word}" in ${id}`); return hits[n];
  };
  const T = { THIS: Wd('hook', 'this'), SEND: Wd('hook', 'send'), BEFORE: Wd('hook', 'before'), LOST: LN.lost.a, N45: Wd('lost', '45'), AYY: Wd('lost', 'ayyappa'), NEVER: Wd('lost', 'never'), HOME1: Wd('lost', 'home'), N44: Wd('heart', '44'), HEART: Wd('heart', 'heart'), HEART_E: LN.heart.end,
    CHECK: LN.check.a, FOUR: Wd('check', 'four'), ONE: LN.med.a, MED: Wd('med', 'medicines'), MANY: Wd('med', 'many'), BP: Wd('med', 'bp'), NOT: Wd('med', 'not'), TWO: LN.legs.a, NOW: Wd('legs', 'now'), FOOT: Wd('legs', 'foot'), HILL: Wd('legs', 'hill'), THREE: LN.doc.a, ATTACK: Wd('doc', 'attack'), STENT: Wd('doc', 'stent'), SURG: Wd('doc', 'surgery'), ASKD: Wd('doc', 'ask'),
    PACE: LN.pace.a, EAT: Wd('pace', 'eat'), REST: Wd('pace', 'rest'), HILL2: Wd('pace', 'hill'), TIGHT: Wd('tight', 'tight'), STOP: Wd('tight', 'stop'), SIT: Wd('tight', 'sit'), CALL: Wd('tight', 'call'), CALL_E: LN.tight.end, ABOVE: Wd('tat', 'above'), WRIT: Wd('tat', 'written'), TAT: Wd('tat', 'tat'), YOU: Wd('tat', 'you'), ONE2: LN.same.a, SEE: Wd('same', 'see'), ALSO: Wd('same', 'also'), CLIMB: Wd('same', 'climbing', 1), BRING: LN.home.a, HOME: Wd('home', 'home'), ASK: LN.ask.a, YOUR: Wd('ask', 'your'), ASK_E: LN.ask.end };
  T.S1B = T.SEND - .12;                        // his bare feet leave; the chappals stay
  T.S2 = mid('hook', 'lost');                  // one pair of forty-five
  T.S3 = mid('lost', 'heart');                 // forty-four of them
  T.S4 = mid('heart', 'check');                // at the door, before he leaves
  T.S5 = mid('check', 'med');                  // one: the tablets
  T.S6 = mid('med', 'legs');                   // two: bare feet on the road
  T.S6B = Wd('legs', 'not') - .12;             // the foot of the hill
  T.S7 = mid('legs', 'doc');                   // three: the stethoscope
  T.S8 = mid('doc', 'pace');                   // four: the steps in the forest
  T.S8B = Wd('pace', 'the') - .12;             // the hill waits
  T.S9 = mid('pace', 'tight');                 // his hand goes to his chest
  T.S10 = LN.tat.a - .35;                      // the eighteen steps
  T.S10B = T.WRIT - .10;                       // the board
  T.S10C = T.YOU - .12;                        // his face in that light
  T.S11 = mid('tat', 'same');                  // the lit door at the top
  T.S11B = T.ALSO - .22;                       // the locket on his chest
  T.S12 = LN.home.a - .55;                     // the chappals at the door: feet come back
  T.S13 = LN.ask.a - .45;                      // home
  T.CARD = LN.ask.end + 1.0; T.END = T.CARD + 7.2;
  return T;
})();
