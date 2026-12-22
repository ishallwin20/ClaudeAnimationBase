// sleep_tl.js: the timeline of the sleep-direction reel (ad 158), from the voice (sleep_vo.js). Shared by the overlay
// (sleep.js), the sound (tools/sleep_sfx.mjs) and Blender (blender/sleep.py reads out/sleep_bl/tl.json).
const TL = (() => {
  const LN = VO.lines, mid = (a, b) => (LN[a].end + LN[b].a) / 2;
  const norm = s => s.replace(/[*“”"'’.,:?!…|]/g, '').toLowerCase();
  const Wd = (id, word, n = 0) => {
    const hits = [];
    VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (norm(w) === norm(word)) hits.push(c.at[i]); }));
    if (hits[n] == null) throw new Error(`no "${word}" in ${id}`); return hits[n];
  };
  const T = { WRONG: Wd('hook', 'wrong'), NORTH: Wd('if', 'north'), OR: Wd('if', 'or'), WEST: Wd('if', 'west'), MARK: LN.never.a, NEVER: Wd('never', 'never'), NN: Wd('never', 'north'), NW: Wd('never', 'west'), VISH: LN.ill.a, ILL: Wd('ill', 'illness'),
    TURN: Wd('turn', 'turn'), TURN_E: LN.turn.end, SOUTH: LN.south.a, AGAST: Wd('south', 'agastya'), EAST: Wd('east', 'east'), INDRA: Wd('east', 'indras'), SURG: Wd('surgeon', 'surgeons'), WARD: Wd('surgeon', 'ward'), HEADS: Wd('surgeon', 'head'), FACED: Wd('surgeon', 'east'),
    WEAPON: Wd('weapon', 'weapon'), NIGHT: Wd('demon', 'night'), DEMONS: Wd('demon', 'demons'), SMELL: Wd('demon', 'smell'), BLOOD: Wd('demon', 'blood'), QEAST: Wd('gods', 'east'), GODS: Wd('gods', 'gods'), LYING: Wd('gods', 'lying'), BOW: Wd('gods', 'bow'),
    TONIGHT: LN.phone.a, COMPASS: Wd('phone', 'compass'), LAY: Wd('phone', 'lay'), PILLOW: Wd('phone', 'pillow'), WHERE: LN.ask.a, YOUR: Wd('ask', 'your'), AN: Wd('ask', 'north'), AS: Wd('ask', 'south'), AE: Wd('ask', 'east'), AW: Wd('ask', 'west') };
  T.S2 = mid('if', 'never');        // low across the room: north and west burn
  T.S3 = mid('never', 'ill');       // his face, cold
  T.S4 = mid('ill', 'turn');        // straight down again: the bed turns
  T.S5 = LN.south.a - .15;          // south: the walls sink, the star
  T.S6 = mid('south', 'east');      // east: the dawn
  T.S7 = mid('east', 'surgeon');    // Sushruta's ward
  T.S8 = mid('surgeon', 'weapon');  // the sword
  T.S9 = mid('weapon', 'demon');    // the night: shadows
  T.S10 = mid('demon', 'gods');     // the dawn comes in
  T.S11 = Wd('gods', 'even') - .12; // the patient joins his palms
  T.S12 = mid('gods', 'phone');     // the phone
  T.S13 = mid('phone', 'ask');      // the town
  T.CARD = LN.ask.end + .85; T.END = T.CARD + 5.5;
  return T;
})();
