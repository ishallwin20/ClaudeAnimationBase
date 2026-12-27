// lothal_tl.js: the timeline of the Lothal reel, from the voice (lothal_vo.js). Shared by the overlay (lothal.js), the sound
// (tools/lothal_sfx.mjs) and Blender (blender/lothal.py reads out/lothal_bl/tl.json).
const TL = (() => {
  const LN = VO.lines, mid = (a, b) => (LN[a].end + LN[b].a) / 2;
  const norm = s => s.replace(/[*“”"'’.,:?!…|]/g, '').toLowerCase();
  const Wd = (id, word, n = 0) => {
    const hits = [];
    VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (norm(w) === norm(word)) hits.push(c.at[i]); }));
    if (hits[n] == null) throw new Error(`no "${word}" in ${id}`); return hits[n];
  };
  const T = { GODDESS: Wd('hook', 'goddess'), DAYS: Wd('hook', 'days'), DEAD: Wd('hook', 'dead'), STOPPED: Wd('stop', 'stopped'), ANGRY: Wd('stop', 'angry'), STONES: Wd('who', 'stones'), MAA: Wd('who', 'vahanvati'), SEA: Wd('who', 'sea'),
    THIRTY: Wd('far', 'thirty'), HERE: Wd('far', 'here'), HOME: Wd('dig', 'home'), DUG: Wd('dig', 'dug'), SITTING: Wd('dig', 'sitting'), FIFTY: Wd('seals', 'fifty'), HOURS: Wd('seals', 'hours'), PRESSED: Wd('seals', 'pressed'), CARGO: Wd('seals', 'cargo'),
    WARE: Wd('dock', 'warehouse'), FRONT: Wd('dock', 'front'), DOCK: Wd('dock', 'dock'), LONGER: Wd('dock', 'longer'), LOTHAL: Wd('city', 'lothal'), YEARS: Wd('city', 'years'), SHIPS: Wd('city', 'ships'), CITY_E: LN.city.end,
    TANK: Wd('doubt', 'tank'), Y2024: Wd('doubt', '2024'), SAT: Wd('doubt', 'satellites'), RIVER: Wd('doubt', 'river'), RIGHT: Wd('doubt', 'right'), MAN: LN.rao.a, YLATER: Wd('rao', 'years'), KRISH: Wd('rao', 'krishnas'), DWARKA: Wd('rao', 'dwarka'), TRAIL: Wd('rao', 'and', 1), INTO: Wd('rao', 'sea'),
    LOST: Wd('stay', 'lost'), GONE1: Wd('stay', 'gone'), GONE2: Wd('stay', 'gone', 1), SHE: Wd('stay', 'she'), STILL: Wd('stay', 'still'), ASK: LN.ask.a, YOUR: Wd('ask', 'your'), NAME: Wd('ask', 'name'), ASK_E: LN.ask.end };
  T.S2 = mid('hook', 'stop');            // the tools lie where they fell
  T.S3 = mid('stop', 'who');             // her stones, close
  T.S4 = mid('who', 'far');              // satellite: 30 km to the sea
  T.S5 = mid('far', 'dig');              // the ground cut open under her
  T.S6 = mid('dig', 'seals');            // fifty sealings in three feet of earth
  T.S7 = mid('seals', 'dock');           // the warehouse
  T.S7B = T.FRONT - .20;                 // the dock, dry
  T.S8 = mid('dock', 'city');            // water, town, ships
  T.S9 = LN.doubt.a - .30;               // the basin today (photo)
  T.S9B = Wd('doubt', 'then') - .15;     // satellite: the old river
  T.S10 = mid('doubt', 'rao');           // Rao's seal photo
  T.S10B = T.YLATER - .15;               // Dwarka
  T.S10C = T.TRAIL - .12;                // under the sea
  T.S11 = mid('rao', 'stay');            // night: the ghost sea goes, she stays
  T.S12 = mid('stay', 'ask');            // dawn, the ask
  T.CARD = LN.ask.end + 2.6; T.END = T.CARD + .6;
  return T;
})();
