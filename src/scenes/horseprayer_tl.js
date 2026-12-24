// horseprayer_tl.js: the timeline of "A saint hid a HORSE inside a PRAYER" (reel/horse-prayer), from the voice (horseprayer_vo.js). Shared by the overlay
// (horseprayer.js), the sound (tools/horseprayer_mix.py) and Blender (blender/horseprayer.py reads out/horseprayer_bl/tl.json).
const TL = (() => {
  const LN = VO.lines, norm = s => s.replace(/[*“”"'’.,:?!…|]/g, '').toLowerCase();
  const Wd = (id, word, n = 0) => { const h = []; VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (norm(w) === norm(word)) h.push(c.at[i]); })); if (h[n] == null) throw new Error(`no "${word}" in ${id}`); return h[n]; };
  const T = { HOOK_E: LN.hook.end };
  // verse 1 (Paduka Sahasram 929), chanted while its 32 letters light in reading order: each syllable's start inside its quarter, and where each quarter starts
  const Q1 = [[0, .21, .40, .48, .78, .97, 1.17, 1.43], [.03, .14, .30, .53, .64, .775, .95, 1.10], [0, .21, .48, .585, .76, .95, 1.08, 1.32], [.01, .235, .31, .51, .66, .765, 1.05, 1.15]], QL = [1.70, 1.33, 1.48, 1.50];
  T.CH1 = LN.hook.end + .22; T.Q1 = []; let q = T.CH1; QL.forEach(l => { T.Q1.push(q); q += l + .10; }); T.CH1_E = q - .10;
  T.LIT = Q1.flatMap((v, i) => v.map(x => T.Q1[i] + x));
  // the horse: when it lands on each of its 32 squares (verse 930 is spoken on the landings)
  const L = [LN.put.end + .26, LN.two.end + .24]; [.70, .64, .60, .58, .56, .56].forEach(d => L.push(L.at(-1) + d));
  L.push(LN.wait.end + .50); for (let i = 9; i < 32; i++) L.push(L.at(-1) + (i === 31 ? .46 : i === 30 ? .38 : .335));
  T.LAND = L; T.PUT = LN.put.a; T.TWO = LN.two.a; T.ONE = Wd('two', 'one'); T.SPEAK = Wd('wait', 'speaking'); T.SECOND = Wd('wait', 'second'); T.HIDDEN = Wd('wait', 'hidden'); T.EVERY = LN.every.a; T.NONE = Wd('every', 'none');
  T.TOUR = Wd('euler', 'knights'); T.EULER = Wd('euler', 'euler'); T.Y1759 = Wd('euler', '1759'); T.DESIKA = LN.desika.a; T.PRAYED = Wd('desika', 'prayed'); T.Y400 = Wd('desika', '400'); T.LOOK = LN.look.a; T.STOPPED = Wd('look', 'stopped');
  T.HIM = Wd('name', 'him'); T.LASTSQ = Wd('name', 'and'); T.NAME = Wd('name', 'his'); T.NAME_E = LN.name.end; T.BEGS = Wd('feet', 'it', 0); T.TAKE = Wd('feet', 'take'); T.SANDALS = Wd('feet', 'sandals'); T.SAVE = LN.save.a; T.TRACE = Wd('save', 'and');
  // the shots
  T.S2 = T.CH1 - .10;                       // the board, row 1 close
  T.S2B = T.Q1[1] - .06;                    // the whole board
  T.S3 = LN.feet.a - .20;                   // the padukas
  T.S4 = LN.put.a - .22;                    // the first square; the horse comes down
  T.S5 = LN.two.a - .12;                    // the first leaps, followed close
  T.S6 = L[7] + .42;                        // the first line of the second prayer hangs in the air
  T.S7 = L[8] - .42;                        // the gallop: low and close
  T.S7B = L[16] - .17;                      // from high above one corner
  T.S7C = L[24] - .17;                      // the whole hall: the verse completes
  T.S8 = L[31] + .62;                       // from above: the web
  T.S9 = LN.desika.a - .15;                 // the palm leaf
  T.S10 = LN.look.a - .18;                  // where it stopped
  T.S11 = Wd('name', 'and') - .15;          // the four letters
  T.S12 = LN.name.end + .30;                // the bow
  T.S13 = LN.save.a - .15; T.CARD = T.S13; T.END = LN.save.end + 2.6;
  return T;
})();
