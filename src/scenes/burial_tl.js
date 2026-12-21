// burial_tl.js: the timeline of ad 155 ("Hindus did NOT always BURN their dead"), built from the voice (burial_vo.js), so a
// re-rendered voice moves the picture and the SFX with it. Loaded by the scene and tools/burial_sfx.mjs.
const Wd = (id, word, n = 0) => { const hits = []; VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (w.replace(/[*“”"'’.,:?!…]/g, '').toLowerCase() === word.toLowerCase()) hits.push(c.at[i]); })); if (hits[n] == null) throw new Error(`no ${word} in ${id}`); return hits[n]; };
const LN = VO.lines, CAPS = (id) => VO.caps.filter(c => c.id === id);
const TL = {
  HOOK: 0, BURN: Wd('hook', 'burn'),
  PROOF: CAPS('proof')[0].a, VEDA: Wd('proof', 'rig'),
  V15: CAPS('v15')[0].a, ANC: Wd('v15', 'ancestors'), BURNT: Wd('v15', 'burnt'), NOT: Wd('v15', 'not'),
  WAIT: LN.wait.a - .1, NOTB: Wd('wait', 'not'), WHAT: CAPS('wait')[0].a + 1.2,
  EARTH: LN.earth.a - .15, EARTHW: Wd('earth', 'earth'), RISE: CAPS('earth')[1].a, COVER: CAPS('earth')[2].a, MOTHER: Wd('earth', 'mother'), CHILD: Wd('earth', 'child'), CLOTH: Wd('earth', 'cloth'),
  FIRE: LN.fire.a - .15, FIREW: Wd('fire', 'fire'), SAME: CAPS('fire')[1].a, SIXTEEN: Wd('fire', 'sixteen'), AGNI: Wd('fire', 'agni'), READY: Wd('fire', 'ready'), FATHERS: Wd('fire', 'fathers'),
  BOTH: LN.both.a - .1, SAMEB: Wd('both', 'same'), CHOOSE: CAPS('both')[1].a, CHOOSEW: Wd('both', 'choose'),
  FOLLOW: LN.follow.a - .05,
  BONES: LN.bones.a - .1, BOTHW: Wd('bones', 'both'), GATHER: CAPS('bones')[1].a, BONESW: Wd('bones', 'bones'), BURIED: CAPS('bones')[2].a, MOTHERE: Wd('bones', 'mother'),
  TODAY: LN.today.a - .1, GANGA: Wd('today', 'ganga'),
  NEVER: LN.never.a - .1, NEVERW: Wd('never', 'never'), CHILDB: CAPS('never')[1].a, TWO: Wd('never', 'two'), NOFIRE: CAPS('never')[2].a, SANN: CAPS('never')[3].a, SAMADHI: Wd('never', 'samadhi'),
  WHY: LN.why.a - .1, ANTY: CAPS('why')[1].a, ANTYW: Wd('why', 'antyeshti'), LAST: CAPS('why')[2].a, OFFER: CAPS('why')[3].a, OFFERW: Wd('why', 'offering'), HOME: Wd('why', 'home'),
  ASK: LN.ask.a - .1, RIVER: Wd('ask', 'river'),
};
TL.CARD = LN.ask.end + .75;
TL.END = TL.CARD + 6.4;
