// onehand_tl.js: the timeline of the one-hand salute reel (ad 162), from the voice (onehand_vo.js). Shared by the overlay (onehand.js),
// the sound (tools/onehand_sfx.mjs) and Blender (blender/onehand.py reads out/onehand_bl/tl.json).
const TL = (() => {
  const LN = VO.lines, mid = (a, b) => (LN[a].end + LN[b].a) / 2;
  const norm = s => s.replace(/[*“”"'’.,:?!…|]/g, '').toLowerCase();
  const Wd = (id, word, n = 0) => {
    const hits = [];
    VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (norm(w) === norm(word)) hits.push(c.at[i]); }));
    if (hits[n] == null) throw new Error(`no "${word}" in ${id}`); return hits[n];
  };
  const T = { WIPES: Wd('hook', 'wipes'), GOOD: Wd('hook', 'good'), HOOK_E: LN.hook.end, SCOOT: Wd('know', 'scooter'), TEMPLE: Wd('know', 'temple'), ONE1: Wd('know', 'one'), VERSE: LN.verse.a, ALL: Wd('verse', 'all'), BIRTH: Wd('verse', 'birth'), GONE: Wd('verse', 'gone'), ONE2: Wd('verse', 'one'),
    PAST: Wd('past', 'past'), NO: LN.no.a, WARNS: Wd('no', 'warns'), NOH: Wd('none', 'no'), GAJ: Wd('none', 'gajendra'), CROC: Wd('croc', 'crocodile'), LEG: Wd('croc', 'leg'), THOU: Wd('croc', 'thousand'), LOSING: Wd('croc', 'losing'), PICKED: Wd('lotus', 'picked'), LOTUS: Wd('lotus', 'lotus'), RAISED: Wd('lotus', 'raised'), TRUNK: Wd('lotus', 'trunk'),
    VISHNU: Wd('came', 'vishnu'), HIMSELF: Wd('came', 'himself'), DOWN: Wd('came', 'down'), PULLED: Wd('came', 'pulled'), OUT: Wd('came', 'out'), ONLY: Wd('only', 'only'), YOU: Wd('only', 'you'), TWO1: Wd('only', 'two'), STOP: Wd('stop', 'stop'), TEN: Wd('stop', 'ten'), BOTH: Wd('stop', 'both'), ASK: LN.ask.a, AONE: Wd('ask', 'one'), ATWO: Wd('ask', 'two'), ASK_E: LN.ask.end };
  T.S2 = mid('hook', 'know');                 // from outside: he rides at us
  T.S2B = T.TEMPLE - .08;                     // the temple shrinks in his mirror
  T.S2C = T.ONE1 - .10;                       // close: one hand to the forehead
  T.S3 = mid('know', 'verse');                // night: a lifetime of lamps
  T.S3B = Wd('verse', 'because') - .12;       // moonlight: the one hand
  T.S4 = mid('verse', 'past');                // he rides past, eyes ahead
  T.S4B = T.NO - .14;                         // from inside the shrine: he goes by the door
  T.S5 = mid('no', 'none');                   // the lotus lake at dawn
  T.S5B = T.GAJ - .14;                        // Gajendra
  T.S6 = mid('none', 'croc');                 // the jaws
  T.S6B = Wd('croc', 'he') - .10;             // a thousand years: the sky wheels
  T.S6C = Wd('croc', 'and') - .10;            // he sinks
  T.S7 = mid('croc', 'lotus');                // the trunk finds a lotus
  T.S7B = Wd('lotus', 'and') - .10;           // the trunk goes up
  T.S8 = LN.came.a - .30;                     // the sky opens
  T.S8B = Wd('came', 'he') - .10;             // he gets down
  T.S8C = Wd('came', 'and', 1) - .12;         // the hand closes round the trunk
  T.S9 = mid('came', 'only');                 // the trunk with the lotus, alone in the light
  T.S9B = T.YOU - .12;                        // your own hands
  T.S10 = LN.stop.a - .22;                    // the scooter stops
  T.S10B = T.TEN - .12;                       // ten seconds: before the door
  T.S10C = T.BOTH - .12;                      // both hands: the lamps come back
  T.S11 = mid('stop', 'ask');                 // the ask
  T.CARD = LN.ask.end + 1.6; T.END = T.CARD + 5.5;
  return T;
})();
