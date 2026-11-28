// deepathoon2_tl.js: the timeline of ad 122 ("worse than Ayodhya"), from the voice (deepathoon2_vo.js), shared by the
// scene (deepathoon2.js) and the sound (tools/deepathoon2_sfx.mjs, which loads both files with vm).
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
    A1: Wd('hook', 'today') - .2,        // the pillar: the promise (lit)
    B0: mid('hook', 'recap'),            // 24 Nov: dark, behind barricades
    C0: mid('recap', 'jsd1'),            // Sai Deepak: the trustees
    D0: mid('jsd1', 'jsd2'),             // a direction, not a permission
    E0: mid('jsd2', 'state'),            // the state's side
    F0: mid('state', 'bench'),           // the bench
    G0: mid('bench', 'order'),           // the order
    G1: Wd('order', 'crpf') - .25,       // the CRPF, the notices: the hill wide
    H0: mid('order', 'today'),           // today: the flame carried across
    I0: mid('today', 'line'),            // his line, the pillar burning
    J0: mid('line', 'ask'),              // 15 Dec; the ask
    CARD: LN.ask.end + 1.2,
    // the words
    WORSE: Wd('hook', 'worse'), AYODHYA: Wd('hook', 'ayodhya'), JSD: Wd('hook', 'j'), TODAY: Wd('hook', 'today'), LIT: Wd('hook', 'lit'),
    ALLOWED: Wd('recap', 'allowed'), DIDNT: Wd('recap', "didn't"), TRUSTEES: Wd('recap', 'trustees'),
    APPOINTED: Wd('jsd1', 'appointed'), NOV13: Wd('jsd1', 'november'), WAITING: Wd('jsd1', 'waiting'), ITSELF: Wd('jsd1', 'itself'),
    DIRECTION: Wd('jsd2', 'direction'), REPORT: Wd('jsd2', 'report'), PREMED: Wd('jsd2', 'premeditated'),
    PERMITTED: Wd('state', 'permitted'), MISUND: Wd('state', 'misunderstood'),
    JUDGE: Wd('bench', 'judge'), REAL: Wd('bench', 'real'), CROC: Wd('bench', 'crocodile'), NEG0: Wd('bench', 'order'), NOT: Wd('bench', 'not'),
    ACTED: Wd('order', 'acted'), SUSPENDED: Wd('order', 'suspended'), JUDGES: Wd('order', 'judges'), CRPF: Wd('order', 'crpf'),
    THIRTEEN: Wd('order', '13'), CONTEMPT: Wd('order', 'contempt'),
    TODAY2: Wd('today', 'today'), FLAME: Wd('today', 'flame'), BURNING: Wd('today', 'burning'), DEEPATHOON: Wd('today', 'deepathoon'), EVERY: Wd('today', 'every'),
    LINE: Wd('line', 'once'), DEFY: Wd('line', 'defy'),
    DEC15: Wd('ask', 'december'), PUNISHED: Wd('ask', 'punished'), YES: Wd('ask', 'yes'),
  };
  T.END = T.CARD + 6.5;
  return T;
})();
