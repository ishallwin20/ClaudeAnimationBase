// ardha_tl.js: the timeline of "Half of him is Parvati" (ad 112, Ardhanarishvara at Arunachala), from the voice
// (ardha_vo.js), shared by the scene (ardha.js) and the sound (tools/ardha_sfx.mjs, which loads both files with vm).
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
    // the words
    MINUTES: Wd('hook', 'minutes'), FORM: Wd('hook', 'form'), COMES: Wd('hook', 'comes'), TEMPLE0: Wd('hook', 'temple'), HALF0: Wd('hook', 'half'), PARVATI0: Wd('hook', 'parvati'),
    BEGAN: Wd('game', 'began'), GAME: Wd('game', 'game'),
    KAILASH: Wd('kailash', 'kailash'), CREPT: Wd('kailash', 'crept'), BEHIND: Wd('kailash', 'behind'), PLAYFULLY: Wd('kailash', 'playfully'), COVERED: Wd('kailash', 'covered'), EYES: Wd('kailash', 'eyes'),
    THREE: Wd('eyes', 'three'), SUN: Wd('eyes', 'sun'), MOON: Wd('eyes', 'moon'), FIRE: Wd('eyes', 'fire'),
    UNIVERSE: Wd('dark', 'universe'), DARK: Wd('dark', 'dark'), FORHIM: Wd('dark', 'for'), BLINK: Wd('dark', 'blink'), WORLD: Wd('dark', 'world'), MILLIONS: Wd('dark', 'millions'), YEARS: Wd('dark', 'years'),
    ENDED: Wd('ended', 'ended'), PLAYING: Wd('ended', 'playing'),
    SAID: Wd('moment', 'said'), MOMENT: Wd('moment', 'moment'), GO: Wd('moment', 'go'), TAPASYA: Wd('moment', 'tapasya'),
    KANCHI: Wd('kanchi', 'kanchi'), SAND: Wd('kanchi', 'sand'), FLOOD: Wd('kanchi', 'flood'), TEST: Wd('kanchi', 'test'), HELD: Wd('kanchi', 'held'), ARMS: Wd('kanchi', 'arms'), NOT: Wd('kanchi', 'not'), LETGO: Wd('kanchi', 'go'),
    ARUNA: Wd('aruna', 'arunachala'),
    STOOD: Wd('tapas', 'stood'), TOE: Wd('tapas', 'toe'), FIVE: Wd('tapas', 'five'), VOW: Wd('tapas', 'vow'), NEVER: Wd('tapas', 'never'), AGAIN: Wd('tapas', 'again'),
    KRITTIKA: Wd('blaze', 'krittika'), BLAZED: Wd('blaze', 'blazed'), BRIGHTER: Wd('blaze', 'brighter'), TEN: Wd('blaze', 'ten'), SUNS: Wd('blaze', 'suns'), STEPPED: Wd('blaze', 'stepped'), FIRE2: Wd('blaze', 'fire'),
    ASKED: Wd('ask', 'asked'), LIGHT: Wd('ask', 'light'), EVERY: Wd('ask', 'every'), THATS: Wd('ask', "that's"), PART1: Wd('ask', 'part'),
    MOON2: Wd('moon', 'moon'), MOONLIGHT: Wd('moon', 'moonlight'),
    DREW: Wd('merge', 'drew'), BODY: Wd('merge', 'body'), HALFW: Wd('merge', 'half'), CAMPHOR: Wd('merge', 'camphor'), HALFR: Wd('merge', 'half', 1), SINDOOR: Wd('merge', 'sindoor'),
    LEFT: Wd('name', 'left'), NAME: Wd('name', 'ardhanarishvara'),
    DEEPAM: Wd('payoff', 'deepam'), BEFORE: Wd('payoff', 'before'), LIT: Wd('payoff', 'lit'), NAME2: Wd('payoff', 'ardhanarishvara'), OUT: Wd('payoff', 'out'), MINUTES2: Wd('payoff', 'minutes'), BACK: Wd('payoff', 'back'), IN: Wd('payoff', 'in'),
    SEND: Wd('send', 'send'), OTHER: Wd('send', 'other'),
  };
  Object.assign(T, {
    // the shots
    A1: T.COMES - .55,                 // the gate: he comes out of the temple
    A2: T.HALF0 - .25,                 // the split face
    B0: mid('hook', 'game'),           // to Kailash
    C0: mid('game', 'kailash') + .05,  // she creeps up behind him
    C1: T.PLAYFULLY - .15,             // his face; her hands
    D0: mid('kailash', 'eyes'),        // his face in the sky: sun, moon, fire
    E1: T.FORHIM - .15,                // half a blink
    E2: T.WORLD - .3,                  // millions of years
    F0: mid('dark', 'ended'),          // the light comes back
    F1: T.PLAYING - .75,               // her tears
    G0: mid('ended', 'moment'),        // his face: I can't bear a moment
    G1: T.GO - .3,                     // she walks down from Kailash
    H0: mid('moment', 'kanchi'),       // Kanchi: the sand linga
    H1: T.FLOOD - .45,                 // the flood
    H2: T.HELD - .2,                   // she holds on
    I0: mid('kanchi', 'aruna'),        // Arunachala
    J0: mid('aruna', 'tapas'),         // tapas between five fires
    J1: T.VOW - .25,                   // the vow: her face
    K0: mid('tapas', 'blaze'),         // Krittika night: the hill blazes
    K1: T.STEPPED - .45,               // Shiva steps out of the fire
    L0: mid('blaze', 'ask'),           // she asks
    L1: T.THATS - .2,                  // Part 1's fire
    M0: mid('ask', 'moon'),            // the two on the summit under the moon
    N0: mid('moon', 'merge'),          // he draws her in
    O0: mid('merge', 'name'),          // Ardhanarishvara
    P0: mid('name', 'payoff'),         // every year: the temple at 6 PM
    P1: T.NAME2 - .3,                  // he comes out at the gate
    Q0: 0,                             // send this (set below: after the summit is lit)
    CARD: LN.send.end + 1.2,
  });
  T.MERGE = T.BODY - .05;              // the flash where two become one
  T.IGNITE = T.IN + .25;               // the summit's fire, as he goes back in
  T.Q0 = T.IGNITE + .55;
  T.END = T.CARD + 6.5;
  return T;
})();
