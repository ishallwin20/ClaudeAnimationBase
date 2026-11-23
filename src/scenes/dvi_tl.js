// dvi_tl.js: the timeline of "The Ganesha you can never stand behind" (ad 108), from the voice (dvi_vo.js), shared by
// the scene (dvi.js) and the sound (tools/dvi_sfx.mjs, which loads both files with vm).
// Short captions are held a little longer (they'd flash by): each caption stays up until the next one starts.
(() => {
  for (let i = 0; i < VO.caps.length - 1; i++) { const a = VO.caps[i], b = VO.caps[i + 1]; if (b.a - a.b < 1.2) a.b = b.a - .02; }
})();
const TL = (() => {
  const LN = VO.lines, mid = (a, b) => (LN[a].end + LN[b].a) / 2;
  const norm = s => s.replace(/[*“”"'’.,:?!]/g, '').toLowerCase();
  const Wd = (id, word, n = 0) => {
    const hits = [];
    VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (norm(w) === norm(word)) hits.push(c.at[i]); }));
    if (hits[n] == null) throw new Error(`no "${word}" in ${id}`); return hits[n];
  };
  const T = {
    // the shots
    A1: LN.hook.end + .25,          // the creep round the dark side begins
    B0: LN.reveal.a - .1,           // "Because he has…": the diya's light climbs his face
    C0: mid('reveal', 'name') - .2, // the name: the orbit to the front face
    D0: mid('name', 'secret'),      // secret / forgotten: pull back out of the sanctum
    E0: mid('secret', 'forms'),     // the 32 forms
    F0: mid('forms', 'verse'),      // the verse: the colours come on
    G0: mid('verse', 'why'),        // why two faces
    H0: mid('why', 'where'),        // Mandsaur
    I0: mid('where', 'ask'),        // the ask
    J0: mid('ask', 'morya'),        // Ganpati Bappa Morya
    CARD: LN.morya.end + 1.3,
    // the words
    NEVER: Wd('hook', 'never'), BEHIND0: Wd('hook', 'behind'),
    BECAUSE: Wd('reveal', 'because'), TWOF: Wd('reveal', 'two'),
    DVI: Wd('name', 'dvimukha'), TWOFACED: Wd('name', 'two-faced'),
    SECRET: Wd('secret', 'secret'), NEVERH: Wd('secret', 'never'), FORGOT: Wd('secret', 'forgotten'),
    MUDGALA: Wd('forms', 'mudgala'), N32: Wd('forms', '32'), COLOUR: Wd('forms', 'colour'), N27: Wd('forms', '27'),
    EXACTLY: Wd('verse', 'exactly'), SKIN: Wd('verse', 'skin'), BG: Wd('verse', 'blue-green'), RED: Wd('verse', 'red'), GEMS: Wd('verse', 'gems'),
    HANDS: Wd('verse', 'hands'), TUSK: Wd('verse', 'tusk'), NOOSE: Wd('verse', 'noose'), GOAD: Wd('verse', 'goad'), JEWELS: Wd('verse', 'jewels'),
    WHY: Wd('why', 'why'), DOESNT: Wd('why', "doesn't"), EVERY: Wd('why', 'every'), NOONE: Wd('why', 'no'), BEHIND: Wd('why', 'behind'),
    FEW: Wd('where', 'few'), MANDSAUR: Wd('where', 'mandsaur'), SEVENFT: Wd('where', 'seven-foot'), EACH: Wd('where', 'each'),
    SEEN: Wd('ask', 'seen'), WHERE: Wd('ask', 'where'), SEND: Wd('ask', 'send'),
    MORYA: Wd('morya', 'morya'), GANPATI: Wd('morya', 'ganpati'),
  };
  T.END = T.CARD + 7;
  return T;
})();
