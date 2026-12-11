// ked_tl.js: the timeline of KEDARNATH I (12 JYOTIRLINGAS Episode 7), built from the voice (ked_vo.js). Loaded by the
// scene and by tools/ked_sfx.mjs.
const Wd = (id, word, n = 0) => { const hits = []; VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (w.replace(/[*“”"'’.,:?!…]/g, '').toLowerCase() === word.toLowerCase()) hits.push(c.at[i]); })); if (hits[n] == null) throw new Error(`no ${word} in ${id}`); return hits[n]; };
const LN = VO.lines, CAPS = (id) => VO.caps.filter(c => c.id === id);
const TL = {
  RAN0: Wd('hook', 'ran'), PANDW: Wd('hook', 'pandavas'), GRAB: CAPS('hook')[1].a, TAILW: Wd('hook', 'tail'), HEADW: Wd('hook', 'head'), NEPW: Wd('hook', 'nepal'),
  IDENT: LN.ident.a - .1, KEDW: Wd('ident', 'kedarnath'),
  WAR: LN.war.a - .25, OVERW: Wd('war', 'over'), WONW: Wd('war', 'won'), FAMW: Wd('war', 'family'), LOOK: CAPS('war')[1].a, FORGW: Wd('war', 'forgiven'),
  KASHI: LN.kashi.a - .2, KASHIW: Wd('kashi', 'kashi'), FOUNDW: Wd('kashi', 'found'), HID: CAPS('kashi')[1].a, GUPTW: Wd('kashi', 'guptkashi'), HIDDENW: Wd('kashi', 'hidden'),
  BHIMA: LN.bhima.a - .2, BHIMAW: Wd('bhima', 'bhima'), TWOW: Wd('bhima', 'two'), SEARCHW: Wd('bhima', 'searched'),
  SAW: LN.saw.a - .2, SAWW: Wd('saw', 'saw'), BUFW: Wd('saw', 'buffalo'), RANW: Wd('saw', 'ran'),
  CAUGHT: LN.caught.a - .15, CAUGHTW: Wd('caught', 'caught'), DOWNW: Wd('caught', 'down'), HELD: CAPS('caught')[1].a, AGAINW: Wd('caught', 'again', 1),
  BHAKTA: LN.bhakta.a - .15, BVW: Wd('bhakta', 'bhaktavatsala'), LOVESW: Wd('bhakta', 'loves'),
  NEPAL: LN.nepal.a - .15, NEPW2: Wd('nepal', 'nepal'), STAYH: CAPS('nepal')[1].a, WORSHIPW: Wd('nepal', 'worship'),
  JOY: LN.joy.a - .15, JOYW: Wd('joy', 'joy'), SORW: Wd('joy', 'sorrows'),
  BULL: LN.bull.a - .2, BULLW: Wd('bull', 'bull'), BUFF: LN.buff.a - .05, BUFFW: Wd('buff', 'buffalo'),
  PANCH: LN.panch.a - .2, FOURW: Wd('panch', 'four'), PKW: Wd('panch', 'panch'),
  BUILT: LN.built.a - .2, PANDW2: Wd('built', 'pandavas'), FIRSTW: Wd('built', 'first'),
  REAL: LN.real.a - .15, Y1882: Wd('real', '1882'), TODAYP: Wd('real', 'today'),
  HUMP: LN.hump.a - .2, ROCKW: Wd('hump', 'rock'), HUMPW: Wd('hump', 'hump'),
  ASK: LN.ask.a - .25, BULLA: Wd('ask', 'bull'), BUFFA: Wd('ask', 'buffalo'),
  NEXT: LN.next.a - .15, BEFW: Wd('next', 'before'), FLOODW: Wd('next', 'flood'), CARD: LN.next.end + .55,
};
TL.END = TL.CARD + 6.2;
