// lingas_tl.js: the timeline of ad 153 ("12 JYOTIRLINGAS. Not ONE looks the same."), built from the voice
// (lingas_vo.js), so a re-rendered voice moves the picture and the SFX with it. Loaded by the scene and tools/lingas_sfx.mjs.
const Wd = (id, word, n = 0) => { const hits = []; VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (w.replace(/[*“”"'’.,:?!…]/g, '').toLowerCase() === word.toLowerCase()) hits.push(c.at[i]); })); if (hits[n] == null) throw new Error(`no ${word} in ${id}`); return hits[n]; };
const LN = VO.lines, CAPS = (id) => VO.caps.filter(c => c.id === id);
// the twelve beats in Kotirudra 1's order: the VO line of each, and its hop (the flight over the map into its sanctum)
const BEAT = ['som', 'mal', 'mah', 'omk', 'ked', 'bhi', 'kas', 'tri', 'vai', 'nag', 'ram', 'gri'];
const HOP = 1.05;   // seconds of flight before each line starts
const TL = {
  SEE: LN.see.a, CANT: CAPS('see')[0].a, TWELVE: Wd('see', 'twelve'), ONE: Wd('see', 'one'),
  MAP: CAPS('see')[1].a - .15,
  SOM60: LN.som60.a - .1, GOLD: Wd('som', 'gold'),
  NAGA: Wd('mal', 'naga'), TOUCH: Wd('mal', 'touch'),
  UNDER: Wd('mah', 'underground'), SOUTH: Wd('mah', 'south'), AWAY: Wd('mah', 'away'), COURT: Wd('mah', 'supreme'),
  CARVED: Wd('omk', 'carved'), SIDE: Wd('omk', 'side'), DOOR: Wd('omk', 'door'), PLAN: CAPS('omk')[1].a - .3,
  ROCK: Wd('ked', 'rock'), THREE: Wd('ked', 'three'), BUFF: Wd('ked', 'buffalo'), BACK: Wd('ked', 'back'),
  DOWN: Wd('bhi', 'down'), SILVERB: Wd('bhi', 'silver'),
  Q1868: Wd('kas', '1868'), TODAY: CAPS('kas')[1].a, SILVERK: Wd('kas', 'silver'),
  REMEMBER: LN.tri.a, TRIW: Wd('tri', 'trimbakeshwar'), HOLLOW: Wd('tri', 'hollow'), INSIDE: CAPS('tri')[2].a, BRAHMA: Wd('tri', 'brahma'),
  NINE: LN.nine.a - .2, BROKEN9: Wd('nine', 'broken'), FOLLOW: Wd('nine', 'follow'),
  MEAS: Wd('vai', 'measured'), SIX: CAPS('vai')[1].a, BROKE: Wd('vai', 'broken'), LEGEND: CAPS('vai')[2].a, RAVANA: Wd('vai', 'ravana'),
  NAGAS: Wd('nag', 'nagas'), SNAKE: CAPS('nag')[1].a,
  TWO: Wd('ram', 'two'), RAM: Wd('ram', 'ram'), HAN: Wd('ram', 'hanuman'), FIRST: Wd('ram', 'first'), NOCAM: CAPS('ram')[3].a,
  LAST: LN.gri.a, SHIRTS: Wd('gri', 'shirts'),
  ASK: LN.ask.a - .25, YOU: Wd('ask', 'you'), NUMBER: Wd('ask', 'number'),
};
// each beat: [a (the hop starts), land (the sanctum starts), b (the next hop starts)]
TL.B = BEAT.map((id, i) => ({ id, i, a: LN[id].a - HOP, land: LN[id].a + .12 }));
TL.B.forEach((b, i) => { b.b = i < 11 ? (i === 7 ? TL.NINE : TL.B[i + 1].a) : TL.ASK; });
TL.B[8].a = LN.vai.a - HOP;   // after the "number nine" map beat
TL.CARD = LN.ask.end + .7;
TL.END = TL.CARD + 6.4;
