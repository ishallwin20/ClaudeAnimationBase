// vel_tl.js: the timeline of "The sea destroyed MURUGAN's temple. TWICE." from the voice (vel_vo.js). Shared by the overlay (vel.js), the sound
// (tools/vel_sfx.mjs) and Blender (blender/vel.py reads out/vel_bl/tl.json).
const TL = (() => {
  const LN = VO.lines, mid = (a, b) => (LN[a].end + LN[b].a) / 2;
  const norm = s => s.replace(/[*“”"'’.,:?!…|]/g, '').toLowerCase();
  const Wd = (id, word, n = 0) => {
    const hits = [];
    VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (norm(w) === norm(word)) hits.push(c.at[i]); }));
    if (hits[n] == null) throw new Error(`no "${word}" in ${id}`); return hits[n];
  };
  const T = { TWICE: Wd('hook', 'twice'), TSU: Wd('hook', 'tsunami'), GAVE: Wd('hook', 'gave'), DATE: LN.back.a, BACK: Wd('back', 'back'), HALF: Wd('back', 'half'), ROCKS: Wd('row', 'rocks'), WATER: Wd('row', 'then'), THOU: Wd('row', 'thousands'),
    DRAG: Wd('rock', 'dragged'), WRIT: Wd('rock', 'writing'), GOLD: Wd('lamp', 'gold'), LAMP: Wd('lamp', 'lamp'), FOREVER: Wd('lamp', 'forever'), NO: Wd('sand', 'no'), SANDW: Wd('sand', 'sand'),
    DUG: Wd('dig', 'dug'), GRAN: Wd('dig', 'granite'), THS: Wd('dig', 'thousand'), UNDER: Wd('dig', 'under'), BRICK: Wd('dig', 'brick'), Y15: Wd('dig', '1500'), LAYER: Wd('why', 'layer'), SEAS: Wd('why', 'sea'), BROKEN: Wd('why', 'broken'),
    BUILT: Wd('why', 'built'), TOP: Wd('why', 'top'), BROKE2: Wd('why', 'broke'), BUILT2: Wd('why', 'built', 1), AGAIN: Wd('why', 'again', 2), THIS: Wd('vel', 'this'), VELW: Wd('vel', 'vel'), STONE: Wd('vel', 'stone'),
    ASK: LN.ask.a, OUT: Wd('ask', 'out'), LIGHT: Wd('ask', 'light'), WRITE: Wd('ask', 'write'), VETRI: Wd('ask', 'vetrivel'), ASK_E: LN.ask.end };
  T.S1B = Wd('hook', 'then') - .10;           // the water drains off the vel
  T.S2 = mid('hook', 'back');                 // the satellite
  T.S2B = Wd('back', 'sea') - .20;            // the sea pulls back
  T.S3 = mid('back', 'row');                  // the line of rocks
  T.S3C = Wd('row', 'it') - .12;              // lamps on a dark sea
  T.S4 = mid('row', 'rock') + .12;            // the writing on the rock
  T.S5 = mid('rock', 'lamp');                 // the gold, the lamp
  T.S6 = mid('lamp', 'sand');                 // only sand
  T.S7 = mid('sand', 'dig');                  // down through the ground
  T.S7P = Wd('dig', 'more') - .12;            // the real brickwork
  T.S8 = mid('dig', 'why');                   // the layer of sea sand
  T.S8B = Wd('why', 'the') - .10;             // the sea breaks it, they build it, twice
  T.S9 = mid('why', 'vel');                   // the real place
  T.S9B = T.THIS - .16;                       // the real vel
  T.S10 = mid('vel', 'ask');                  // the lamp goes out, and is lit again
  T.CARD = T.ASK_E + 4.3; T.END = T.CARD;     // no card: the lamps, the memory, the follow
  return T;
})();
