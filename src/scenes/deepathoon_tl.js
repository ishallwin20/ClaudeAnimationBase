// deepathoon_tl.js: the timeline of "It stayed DARK" (ad 113), from the voice (deepathoon_vo.js), shared by the scene
// (deepathoon.js) and the sound (tools/deepathoon_sfx.mjs, which loads both files with vm).
(() => {
  for (let i = 0; i < VO.caps.length - 1; i++) { const a = VO.caps[i], b = VO.caps[i + 1]; if (b.a - a.b < 1.2) a.b = b.a - .02; }
})();
const TL = (() => {
  const LN = VO.lines, mid = (a, b) => (LN[a].end + LN[b].a) / 2;
  const norm = s => s.replace(/[*“”"'’.,:?!…]/g, '').toLowerCase();
  const Wd = (id, word, n = 0) => {
    const hits = [];
    VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (norm(w) === norm(word)) hits.push(c.at[i]); }));
    if (hits[n] == null) throw new Error(`no "${word}" in ${id}`); return hits[n];
  };
  const T = {
    // the shots
    B0: mid('hook', 'place'),          // the hill: establishing
    C0: mid('place', 'two'),           // the mandapam and its lamp
    C1: Wd('two', 'but') - .15,        // across to the other peak: the pillar
    D0: mid('two', 'hc'),              // the High Court
    E0: mid('hc', 'hrce'),             // HR&CE
    F0: mid('hrce', 'sc'),             // the Supreme Court
    G0: mid('sc', 'review'),           // the review
    H0: mid('review', 'warn'),         // the High Court's warning
    I0: mid('warn', 'police'),         // the police
    J0: mid('police', 'lit'),          // the lamp lit at the mandapam
    J1: Wd('lit', 'deepathoon') - .35, // the pillar dark
    K0: mid('lit', 'govt'),            // the government's side
    L0: mid('govt', 'next'),           // the report
    M0: mid('next', 'ask'),            // the question
    CARD: LN.ask.end + 1.2,
    // the words
    LIT0: Wd('hook', 'lit'), DARK0: Wd('hook', 'dark'),
    THIRU: Wd('place', 'thiruparankundram'), FIRST: Wd('place', 'first'),
    MANDAPAM: Wd('two', 'mandapam'), PILLAR: Wd('two', 'pillar'), DEEPATHOON: Wd('two', 'deepathoon'),
    DEC: Wd('hc', 'december'), ORDERED: Wd('hc', 'ordered'), JANUARY: Wd('hc', 'january'), AGREED: Wd('hc', 'agreed'),
    AGAINST: Wd('hrce', 'against'), OWN: Wd('hrce', 'own'), HRCE: Wd('hrce', 'hr&ce'), NOT: Wd('hrce', 'not'),
    NOV20: Wd('sc', 'november'), ALLOWED: Wd('sc', 'allowed'), ONE: Wd('sc', 'one'), TEAM: Wd('sc', 'team'), CROWDS: Wd('sc', 'crowds'),
    TVK: Wd('review', 'tvk'), REVIEW: Wd('review', 'review'),
    CRITICISE: Wd('warn', 'criticise'), DEFY: Wd('warn', 'defy'),
    POLICE: Wd('police', '5600'), ORDERS: Wd('police', 'orders'), HUNDREDS: Wd('police', 'hundreds'), PRESIDENT: Wd('police', 'president'),
    MANDAPAM2: Wd('lit', 'mandapam'), DARK2: Wd('lit', 'dark'),
    YEARS: Wd('govt', '150'), PEACE: Wd('govt', 'peace'),
    REPORT: Wd('next', 'report'),
    DECIDE: Wd('ask', 'decide'), GOVT: Wd('ask', 'government'), DEVOTEES: Wd('ask', 'devotees'), COMMENTS: Wd('ask', 'comments'),
  };
  T.END = T.CARD + 6.5;
  return T;
})();
