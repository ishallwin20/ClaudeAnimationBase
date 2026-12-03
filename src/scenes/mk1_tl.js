// mk1_tl.js: the timeline of MALLIKARJUNA PART 1 (12 JYOTIRLINGAS Episode 3, Part 1: the son who left home), built from
// the voice (mk1_vo.js). Loaded by the scene and by tools/mk1_sfx.mjs.
const Wd = (id, word, n = 0) => { const hits = []; VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (w.replace(/[*“”"'’.,:?!…]/g, '').toLowerCase() === word.toLowerCase()) hits.push(c.at[i]); })); if (hits[n] == null) throw new Error(`no ${word} in ${id}`); return hits[n]; };
const LN = VO.lines, CAPS = (id) => VO.caps.filter(c => c.id === id);
const TL = {
  ANGER0: Wd('hook', 'anger'), HOME: LN.home.a - .12, HOMEW: Wd('home', 'home'), NEVER: LN.never.a - .1, LEFTW: Wd('never', 'left'),
  RACE: LN.race.a - .15, FIRST: Wd('race', 'first'), COND: LN.cond.a - .1, EARTH: Wd('cond', 'earth'), RETURNS: Wd('cond', 'returns'),
  KART: LN.kart.a - .1, ONCE: Wd('kart', 'once'),
  GAN: LN.gan.a - .15, BATHED: Wd('gan', 'bathed'), SEATED: Wd('gan', 'seated'), WALKED: Wd('gan', 'walked'), SEVEN: Wd('gan', 'seven'),
  FEET: LN.feet.a - .1, FEETW: Wd('feet', 'feet'),
  WON: LN.won.a - .1, SIDDHI: Wd('won', 'siddhi'), BUDDHI: Wd('won', 'buddhi'),
  RET: LN.ret.a - .15, NARADA: Wd('ret', 'narada'), TRICK: Wd('ret', 'trick'),
  ANG: LN.anger.a - .1, MOMENT: Wd('anger', 'moment'), BOWED: Wd('anger', 'bowed'), KRAUNCHA: Wd('anger', 'krauncha'),
  GRIEF: LN.grief.a - .15, HEART: Wd('grief', 'heartbroken'), LETUS: CAPS('grief')[1].a,
  SENT: LN.sent.a - .1, GODS: Wd('sent', 'gods'), LISTEN: Wd('sent', 'listen'),
  CAME: LN.came.a - .1, THEMSELVES: Wd('came', 'themselves'),
  MOVED: LN.moved.a - .1, YOJ: Wd('moved', 'three'), AWAY: Wd('moved', 'away'),
  STAYED: LN.stayed.a - .1, LIGHT: Wd('stayed', 'light'), MALLI: Wd('stayed', 'mallikarjuna'),
  VISITS: LN.visits.a - .1, NEW: Wd('visits', 'new'), PARV: CAPS('visits')[1].a, FULL: Wd('visits', 'full'),
  TODAY: LN.today.a - .15, SRI: Wd('today', 'srisailam'), TWELVE: Wd('today', '12'),
  ASK: LN.ask.a - .2, TAG: Wd('ask', 'tag'),
  P2: LN.p2.a - .15, KINGW: Wd('p2', 'king'), NECKW: Wd('p2', 'neck'), CARD: LN.p2.end + .55,
};
TL.END = TL.CARD + 6.2;
