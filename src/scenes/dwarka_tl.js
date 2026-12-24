// dwarka_tl.js: the timeline of the Dwarka reel (ad 163), from the voice (dwarka_vo.js). Shared by the overlay (dwarka.js), the sound
// (tools/dwarka_sfx.mjs) and Blender (blender/dwarka.py reads out/dwarka_bl/tl.json).
const TL = (() => {
  const LN = VO.lines, mid = (a, b) => (LN[a].end + LN[b].a) / 2;
  const norm = s => s.replace(/[*“”"'’.,:?!…|]/g, '').toLowerCase();
  const Wd = (id, word, n = 0) => {
    const hits = [];
    VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (norm(w) === norm(word)) hits.push(c.at[i]); }));
    if (hits[n] == null) throw new Error(`no "${word}" in ${id}`); return hits[n];
  };
  const T = { EXCEPT: Wd('hook', 'except'), ONE: Wd('hook', 'one'), HOOK_E: LN.hook.end, STILL: Wd('still', 'still'), TODAY: Wd('still', 'today'), ASKED: Wd('land', 'asked'), STEPPED: Wd('land', 'stepped'), ROSE: Wd('land', 'dwarka'),
    LEFT: Wd('left', 'left'), BACK: Wd('left', 'back'), ARJ: LN.out.a, STEP: Wd('out', 'step'), UNDER: Wd('out', 'under'), BLOCKS: Wd('dive', 'blocks'), N120: Wd('dive', '120'), ANCH: Wd('dive', 'anchors'),
    KC: LN.proof.a, ONEA: Wd('proof', 'one'), YES: Wd('proof', 'yes'), NO: Wd('proof', 'no'), TOOK: Wd('turn', 'took'), COULDNT: Wd('turn', 'couldnt'), THIS: LN.temple.a, DEV: Wd('temple', 'devotees'), OWN: Wd('temple', 'own'),
    THERE: Wd('tide', 'there'), TWICE: Wd('tide', 'twice'), CLIMBS: Wd('tide', 'climbs'), GOES: Wd('tide', 'goes'), GOBACK: Wd('tide', 'back'), ASK: LN.ask.a, AYES: Wd('ask', 'yes'), AJAI: Wd('ask', 'jai'), ASK_E: LN.ask.end };
  T.S2 = mid('hook', 'still');                // at its door: the wall of water
  T.S3 = mid('still', 'land');                // sunrise: he asks the sea for land
  T.S4 = mid('land', 'left');                 // the peacock feather
  T.S5 = mid('left', 'out');                  // the people leave
  T.S6 = mid('out', 'dive');                  // the dive: cut blocks
  T.S6B = Wd('dive', 'and') - .10;            // the anchors
  T.S7 = mid('dive', 'proof');                // two answers
  T.PIVOT = Wd('proof', 'another') - .15;       // the other answer
  T.S8 = mid('proof', 'turn');                // the satellite
  T.S9 = mid('turn', 'temple');               // the real temple over the water
  T.S9B = T.DEV - .12;                        // its tower and flag
  T.S9C = Wd('temple', 'built') - .45;         // its flag
  T.S10 = mid('temple', 'tide');              // the sea is right there
  T.S10B = Wd('tide', 'and') - .12;           // the water climbs to the house, and goes back
  T.S11 = mid('tide', 'ask');                 // sunrise, the ask
  T.CARD = LN.ask.end + 1.2; T.END = T.CARD + 5.2;
  return T;
})();
