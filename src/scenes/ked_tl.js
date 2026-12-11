// ked_tl.js: the timeline of KEDARNATH I (12 JYOTIRLINGAS Episode 7), built from the voice (ked_vo.js). Loaded by the
// scene and by tools/ked_sfx.mjs.
const Wd = (id, word, n = 0) => { const hits = []; VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (w.replace(/[*“”"'’.,:?!…]/g, '').toLowerCase() === word.toLowerCase()) hits.push(c.at[i]); })); if (hits[n] == null) throw new Error(`no ${word} in ${id}`); return hits[n]; };
const LN = VO.lines, CAPS = (id) => VO.caps.filter(c => c.id === id);
const TL = {
  RAN0: Wd('hook', 'ran'), PANDW: Wd('hook', 'pandavas'), GRAB: CAPS('hook')[1].a, TAILW: Wd('hook', 'tail'), HEADW: Wd('hook', 'head'), NEPW: Wd('hook', 'nepal'),
  IDENT: LN.ident.a - .1, KEDW: Wd('ident', 'kedarnath'),
  SAW: LN.saw.a - .2, SAWW: Wd('saw', 'saw'), BUFW: Wd('saw', 'buffalo'), RANW: Wd('saw', 'ran'),
  CAUGHT: LN.caught.a - .15, CAUGHTW: Wd('caught', 'caught'), DOWNW: Wd('caught', 'down'), HELD: CAPS('caught')[1].a, AGAINW: Wd('caught', 'again', 1),
  NEPAL: LN.nepal.a - .15, NEPW2: Wd('nepal', 'nepal'), STAYH: CAPS('nepal')[1].a, WORSHIPW: Wd('nepal', 'worship'),
  BULL: LN.bull.a - .2, BULLW: Wd('bull', 'bull'), BUFF: LN.buff.a - .05, BUFFW: Wd('buff', 'buffalo'),
  WHY: LN.why.a - .2, FORGW: Wd('why', 'forgiveness'), KURUW: Wd('why', 'kurukshetra'),
  PANCH: LN.panch.a - .2, FOURW: Wd('panch', 'four'), PKW: Wd('panch', 'panch'),
  NARA: LN.nara.a - .25, NARAW: Wd('nara', 'nara'), CLAY: CAPS('nara')[1].a, CLAYW: Wd('nara', 'clay'), EVERYW: Wd('nara', 'every'),
  BOON: LN.boon.a - .15, THEMW: Wd('boon', 'themselves'), STAYQ: CAPS('boon')[1].a, DEVW: Wd('boon', 'devotees'),
  STAYED: LN.stayed.a - .15, KEDSW: Wd('stayed', 'kedareshwara'),
  TODAY: LN.today.a - .3, FEETW: Wd('today', 'feet'), KMW: Wd('today', '17'),
  SNOW: LN.snow.a - .15, CLOSEW: Wd('snow', 'close'), CARRIED: CAPS('snow')[1].a, UKHW: Wd('snow', 'ukhimath'),
  REAL: LN.real.a - .15, Y1882: Wd('real', '1882'), TODAYP: Wd('real', 'today'),
  SHANK: LN.shankara.a - .2, ADIW: Wd('shankara', 'adi'), SAMW: Wd('shankara', 'samadhi'),
  GOV: LN.gov1.a - .25, Y2019: Wd('gov1', '2019'), ONEW: Wd('gov1', 'one'), CMW: Wd('gov1', 'chief'),
  GOV2: LN.gov2.a - .1, UPHELDW: Wd('gov2', 'upheld'), PROTW: Wd('gov2', 'protested'), LETTER: CAPS('gov2')[1].a, BLOODW: Wd('gov2', 'blood'),
  GOV3: LN.gov3.a - .1, Y2021: Wd('gov3', '2021'), WITHW: Wd('gov3', 'withdrew'),
  TEASE: LN.tease.a - .3, Y2013: Wd('tease', '2013'), FLOODW: Wd('tease', 'flood'), ROCK: CAPS('tease')[1].a, ROCKW: Wd('tease', 'rock'), BEHINDW: Wd('tease', 'behind'),
  ASK: LN.ask.a - .25, BULLA: Wd('ask', 'bull'), BUFFA: Wd('ask', 'buffalo'),
  NEXT: LN.next.a - .15, KEDN: Wd('next', 'kedarnath'), CARD: LN.next.end + .55,
};
TL.END = TL.CARD + 6.2;
