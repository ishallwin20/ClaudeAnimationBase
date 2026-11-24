// pushpak1_tl.js: the timeline of "Ravana's Pushpak" (ad 111, PUSHPAK Part 1), from the voice (pushpak1_vo.js), shared
// by the scene (pushpak1.js) and the sound (tools/pushpak1_sfx.mjs, which loads both files with vm).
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
    B0: mid('hook', 'stole'),           // stolen: under the hull
    C0: mid('stole', 'gold'),           // the build: pillars, arches, pearls, stairs
    D0: mid('gold', 'birds'),           // birds, serpents, horses
    E0: mid('birds', 'lakshmi'),        // the shrine
    F0: mid('lakshmi', 'swans'),        // swans, bells, trees
    G0: mid('swans', 'big'),            // how big?
    G1: Wd('big', "that's") - .25,      // the palace
    H0: mid('big', 'nosize'),           // no size: mountain, cloud
    I0: mid('nosize', 'army'),          // the army climbs in
    J0: Wd('shape', 'because') - .2,    // it changes shape
    K0: mid('shape', 'fly'),            // speed of thought
    L0: mid('fly', 'manual'),           // the manual
    M0: mid('manual', 'ask'),           // the ask
    CARD: LN.ask.end + 1.2,
    // the words
    PUSHPAK0: Wd('hook', 'pushpak'), VALMIKI0: Wd('hook', 'valmiki'),
    HIS: Wd('stole', 'his'), STOLE: Wd('stole', 'stole'),
    PILLARS: Wd('gold', 'pillars'), ARCHES: Wd('gold', 'arches'), PEARLS: Wd('gold', 'pearls'), STAIRS: Wd('gold', 'stairs'), GEMS: Wd('gold', 'gems'),
    BIRDS: Wd('birds', 'birds'), SERP: Wd('birds', 'serpents'), HORSES: Wd('birds', 'horses'),
    HEART: Wd('lakshmi', 'heart'), LAKSHMI: Wd('lakshmi', 'lakshmi'), ELEPH: Wd('lakshmi', 'elephants'),
    SWANS: Wd('swans', 'swans'), BELLS: Wd('swans', 'bells'), TREES: Wd('swans', 'trees'), WISH: Wd('swans', 'wish'),
    BIG: Wd('big', 'big'), QUOTE: Wd('big', 'people'), HALF: Wd('big', 'half'), PALACE: Wd('big', 'palace'), INSIDE: Wd('big', 'inside'),
    NO: Wd('nosize', 'no'), MOUNTAIN: Wd('nosize', 'mountain'), CLOUD: Wd('nosize', 'cloud'),
    ARMY: Wd('army', 'whole'), MONKEYS: Wd('army', 'monkeys'), COMF: Wd('army', 'comfortably'),
    SHAPE: Wd('shape', 'change'), WILL: Wd('shape', 'will'),
    THOUGHT: Wd('fly', 'thought'), MIND: Wd('fly', 'mind'), HOT: Wd('fly', 'hot'), COLD: Wd('fly', 'cold'),
    MANUAL: Wd('manual', 'manual'), VAIM: Wd('manual', 'vaimanika'), Y1918: Wd('manual', '1918'), Y1974: Wd('manual', '1974'), NONE: Wd('manual', 'none'),
    FLYQ: Wd('ask', 'fly'), PART2: Wd('ask', 'part'), REFUSED: Wd('ask', 'refused'),
  };
  T.END = T.CARD + 6.5;
  return T;
})();
