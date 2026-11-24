// deepam_tl.js: the timeline of "The mountain IS the fire" (ad 110), from the voice (deepam_vo.js), shared by the scene
// (deepam.js) and the sound (tools/deepam_sfx.mjs, which loads both files with vm).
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
    B0: mid('hook', 'crowd'),            // the crowd looks up
    B1: Wd('crowd', 'from') - .25,       // 35 km: the pull-back
    C0: mid('crowd', 'twist'),           // the Puranas: back to the hill
    D0: mid('twist', 'fight'),           // the void: Brahma and Vishnu
    E0: Wd('pillar', 'between') - .1,    // the pillar
    F0: mid('pillar', 'search'),         // the boar
    F1: Wd('search', 'brahma') - .2,     // the swan
    F2: Wd('search', 'for') - .15,       // neither: the wide
    G0: mid('search', 'cool'),           // too bright
    H0: Wd('hill', 'and') - .15,         // the fire becomes the hill
    I0: mid('hill', 'promise'),          // the promise: the night sky
    J0: mid('promise', 'today'),         // 6 PM at the temple
    K0: mid('today', 'facts'),           // the summit close
    L0: mid('facts', 'arohara'),         // Arohara: the wide
    M0: mid('arohara', 'payoff'),        // the Purana says
    N0: mid('payoff', 'ask'),            // the ask
    CARD: LN.ask.end + 1.2,
    // the words
    MOUNTAIN0: Wd('hook', 'mountain'), LAKHS: Wd('crowd', 'millions'), KM35: Wd('crowd', '35'),
    PURANAS: Wd('twist', 'puranas'), ON: Wd('twist', 'on'), IS: Wd('twist', 'is'), FIRE2: Wd('twist', 'fire', 1),
    BRAHMA: Wd('fight', 'brahma'), VISHNU: Wd('fight', 'vishnu'), FOUGHT: Wd('fight', 'fought'), WHO: Wd('fight', 'who'),
    PILLAR: Wd('pillar', 'pillar'), SPLIT: Wd('pillar', 'split'), NOB: Wd('pillar', 'no'), NOE: Wd('pillar', 'no', 1),
    BOAR: Wd('search', 'boar'), DUG: Wd('search', 'dug'), SWAN: Wd('search', 'swan'), FLEW: Wd('search', 'flew'), AGES: Wd('search', 'ages'), NEITHER: Wd('search', 'neither'),
    BRIGHT: Wd('cool', 'bright'), BEGGED: Wd('cool', 'begged'), COOL: Wd('cool', 'cool'),
    ARUNACHALA: Wd('hill', 'arunachala'), RED: Wd('hill', 'red'),
    SAID: Wd('promise', 'said'), ONCE: Wd('promise', 'once'), KARTHIGAI: Wd('promise', 'karthigai'), KRITTIKA: Wd('promise', 'krittika'), SHOW: Wd('promise', 'show'),
    PM6: Wd('today', '6'), TEMPLE: Wd('today', 'temple'), RAISES: Wd('today', 'raises'), SUMMIT: Wd('today', 'summit'), ANSWERS: Wd('today', 'answers'),
    TONNES: Wd('facts', 'tonnes'), KILOMETRE: Wd('facts', 'kilometre'), WICK: Wd('facts', 'wick'), DAYS11: Wd('facts', '11'),
    SHOUT: Wd('arohara', 'shout'), ANNA: Wd('arohara', 'annamalaiyarukku'), AROHARA: Wd('arohara', 'arohara'),
    SEEING: Wd('payoff', 'seeing'), REMEMBERING: Wd('payoff', 'remembering'), FREE: Wd('payoff', 'free'),
    SAW: Wd('ask', 'saw'), SEND: Wd('ask', 'send'), TYPE: Wd('ask', 'type'), SHIVA: Wd('ask', 'shiva'),
  };
  T.END = T.CARD + 6.5;
  return T;
})();
