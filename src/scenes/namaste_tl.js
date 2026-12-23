// namaste_tl.js: the timeline of the Namaste reel (ad 161), from the voice (namaste_vo.js). Shared by the overlay (namaste.js),
// the sound (tools/namaste_sfx.mjs) and Blender (blender/namaste.py reads out/namaste_bl/tl.json).
const TL = (() => {
  const LN = VO.lines, mid = (a, b) => (LN[a].end + LN[b].a) / 2;
  const norm = s => s.replace(/[*“”"'’.,:?!…|]/g, '').toLowerCase();
  const Wd = (id, word, n = 0) => {
    const hits = [];
    VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (norm(w) === norm(word)) hits.push(c.at[i]); }));
    if (hits[n] == null) throw new Error(`no "${word}" in ${id}`); return hits[n];
  };
  const T = { GOD: Wd('hook', 'god'), FRIEND: Wd('hook', 'friend'), HANDS: Wd('look', 'hands'), CHEST: Wd('look', 'chest'), MUNI: LN.muni.a, BOOK: Wd('muni', 'book'), THREE: Wd('muni', 'three'), C: Wd('chest', 'chest'), CF: Wd('chest', 'friend'),
    FACE: Wd('face', 'face'), GURU: Wd('face', 'guru'), QGOD: Wd('god', 'god'), HEAD: Wd('head', 'head'), HANU: Wd('hanu', 'hanuman'), SITA: Wd('hanu', 'sita'), HH: Wd('hanu', 'head'), ASKED: Wd('hanu', 'asked'), DEVI: Wd('hanu', 'goddess'),
    ARJ: Wd('arj', 'arjuna'), YEARS: Wd('arj', 'years'), SAKHA: Wd('arj', 'friend'), SAW: LN.saw.a, WAS: Wd('saw', 'was'), WAS_E: LN.saw.end, FOLD: Wd('sorry', 'folded'), TREM: Wd('sorry', 'trembling'), SORRY: Wd('sorry', 'sorry'),
    ASK: LN.ask.a, YOUR: Wd('ask', 'your'), AC: Wd('ask', 'chest'), AF: Wd('ask', 'face'), AH: Wd('ask', 'head') };
  T.S2 = T.FRIEND - .06;             // the match cut: the friend
  T.S2B = LN.look.a - .14;           // back in the shrine: the ring round the hands
  T.S3 = mid('look', 'muni');        // the carved wall
  T.S4 = mid('muni', 'chest');       // side on: he and his friend
  T.S5 = mid('chest', 'face');       // the elder
  T.S6 = mid('face', 'god');         // his own eyes: the hands rise
  T.S6B = LN.head.a - .12;           // from behind: hands on the head
  T.S7 = LN.hanu.a - .22;  // the moon
  T.S7B = Wd('hanu', 'hands') - .10; // close: his palms on his head
  T.S7C = Wd('hanu', 'and') - .12;   // Sita against the moon
  T.S8 = mid('hanu', 'arj');         // two friends at dusk
  T.S9 = mid('arj', 'saw') + .1;     // the sky fills
  T.S9B = LN.saw.end + .10;          // rushing up to him: the stars inside
  T.S10 = LN.sorry.a - .30;          // Arjuna, close
  T.S10B = Wd('sorry', 'and') - .10; // on his knees before the light
  T.S11 = mid('sorry', 'ask');       // the shrine again: the ask
  T.CARD = LN.ask.end + 1.5; T.END = T.CARD + 5.5;
  return T;
})();
