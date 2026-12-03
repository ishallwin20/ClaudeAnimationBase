// mhk_tl.js: the timeline of MAHAKAL (12 JYOTIRLINGAS Episode 5: the story of Avantika, Kotirudra 16), built from the
// voice (mhk_vo.js). Loaded by the scene and by tools/mhk_sfx.mjs.
const Wd = (id, word, n = 0) => { const hits = []; VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (w.replace(/[*“”"'’.,:?!…]/g, '').toLowerCase() === word.toLowerCase()) hits.push(c.at[i]); })); if (hits[n] == null) throw new Error(`no ${word} in ${id}`); return hits[n]; };
const LN = VO.lines, CAPS = (id) => VO.caps.filter(c => c.id === id);
const TL = {
  GODS0: Wd('hook', 'gods'), FOUR0: Wd('hook', 'four'), CLAY0: Wd('hook', 'clay'),
  CRACK: LN.crack.a - .1, EARTH0: Wd('crack', 'earth'), CRACKW: Wd('crack', 'cracked'), OPENW: Wd('crack', 'open'),
  IDENT: LN.ident.a - .25, MAHAKALW: Wd('ident', 'mahakal'), UJJ: Wd('ident', 'ujjain'),
  AVANTI: LN.avanti.a - .2, AVANTIKA: Wd('avanti', 'avantika'), DEAR: Wd('avanti', 'dear'),
  FATHER: LN.father.a - .15, VEDA: Wd('father', 'vedapriya'), SONS0: Wd('father', 'four'),
  SONS: LN.father.end + .15,
  DAILY: LN.daily.a - .15, WORSH: Wd('daily', 'worshipped'),
  DUSH: LN.dushana.a - .25, RATNA: Wd('dushana', 'ratnamala'), DUSHW: Wd('dushana', 'dushana'),
  BOON: LN.boon.a - .1, BRAHMA: Wd('boon', 'brahma'), DEFEAT: Wd('boon', 'defeated'),
  ORDER: LN.order.a - .1, NO1: Wd('order', 'no', 0), NO2: Wd('order', 'no', 1), NO3: Wd('order', 'no', 2),
  DARK: LN.dark.a - .1, FIREW: Wd('dark', 'fire'), DARKW: Wd('dark', 'dark'),
  MARCH: LN.march.a - .15, ARMYW: Wd('march', 'army'),
  FOUR: LN.four.a - .05, GIANT: Wd('four', 'giant'), SIDE: Wd('four', 'every'),
  RAN: LN.ran.a - .15, DEMONS: Wd('ran', 'demons'),
  ANSWER: LN.answer.a - .15, NOARMY: Wd('answer', 'army'), NOWEAP: Wd('answer', 'weapons'), ALONE: Wd('answer', 'shiva'),
  PRAY: LN.pray.a - .15, PRAYW: Wd('pray', 'pray'),
  KILL: LN.kill.a - .35, BIND: Wd('kill', 'bind'),
  HEAR: LN.hear.a - .1,
  SPLIT: LN.split.a - .2, SPLITW: Wd('split', 'split'), ROAR: Wd('split', 'roar'),
  ROSE: LN.rose.a - .05, ROSEW: Wd('rose', 'rose'), TERR: Wd('rose', 'terrifying'),
  IAM: LN.iam.a - .15, MAHAKALA: Wd('iam', 'mahakala'),
  SOUND: LN.sound.a - .1, HUM: LN.sound.end + .45,
  ASH: LN.ash.a - .1, ASHW: Wd('ash', 'ash'),
  FLOW: LN.flowers.a - .2, FLOWW: Wd('flowers', 'flowers'), SAID: CAPS('flowers')[1].a, BOONW: Wd('flowers', 'boon'),
  ASKED: LN.asked.a - .1, STAYW: Wd('asked', 'stay'), PROTECT: CAPS('asked')[1].a,
  STAYED: LN.stayed.a - .1, STAYEDW: Wd('stayed', 'stayed'), EARTHW: Wd('stayed', 'earth'),
  TODAY: LN.today.a - .2, BELOW: Wd('today', 'below'),
  SORROW: LN.sorrow.a - .1, SORROWW: Wd('sorrow', 'sorrow'), DREAM: Wd('sorrow', 'dream'),
  ASK: LN.ask.a - .15, JAI: Wd('ask', 'jai'),
  NEXT: LN.next.a - .15, OMK: Wd('next', 'omkareshwar'), CARD: LN.next.end + .55,
};
[0, 1, 2, 3].forEach(i => TL['S' + (i + 1)] = TL.SONS + .25 + i * .55);   // the sons' names: on screen only, not spoken (owner, 3 Dec)
TL.END = TL.CARD + 6.2;
