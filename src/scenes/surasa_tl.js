// surasa_tl.js: the timeline of ad 159 (Surasa), from the voice (surasa_vo.js). Shared by the overlay (surasa.js), the sound
// (tools/surasa_sfx.mjs) and Blender (blender/surasa.py reads out/surasa_bl/tl.json).
const TL = (() => {
  const LN = VO.lines, mid = (a, b) => (LN[a].end + LN[b].a) / 2, norm = s => s.replace(/[*“”"'’.,:?!…|]/g, '').toLowerCase();
  const Wd = (id, word) => { for (const c of VO.caps.filter(c => c.id === id)) { const w = c.text.split(/\s+/).filter(w => w && w !== '|'), i = w.findIndex(x => norm(x) === word); if (i >= 0) return c.at[i]; } throw new Error(`no "${word}" in ${id}`); };
  const T = { INTO: Wd('hook', 'into'), PURP: Wd('hook', 'purpose'), SUR: LN.who.a, BOON: Wd('boon', 'boon'), NOBODY: Wd('boon', 'nobody'), MOUTH: Wd('boon', 'mouth'), FOLD: LN.word.a, SITA: Wd('word', 'sita'), BACK: Wd('word', 'back'), PROM: Wd('word', 'promise'), NO: Wd('no', 'no'),
    GREW: Wd('grew', 'grew'), N10: Wd('grew', 'ten'), N20: Wd('twenty', 'twenty'), N30: Wd('count', 'thirty'), N40: Wd('count', 'forty'), N50: Wd('count', 'fifty'), N60: Wd('count', 'sixty'), N70: Wd('count', 'seventy'), N80: Wd('count', 'eighty'), N90: Wd('count', 'ninety'),
    ANDTHEN: LN.thumb.a, BECAME: Wd('thumb', 'became'), THUMB: Wd('thumb', 'thumb'), IN: LN.in.a, OUT: Wd('out', 'out'), KEPT: Wd('kept', 'kept'), GONE: Wd('gone', 'gone'), GODD: Wd('gone', 'goddess'), GODS: Wd('test', 'gods'), TEST: Wd('test', 'test'),
    BIG: Wd('wise', 'bigger'), SMALL: Wd('wise', 'small'), YOU: Wd('ask', 'you') };
  T.S2 = mid('hook', 'who');        // her face rises from the sea
  T.S2b = T.NOBODY - .12;           // the eyes and the teeth, close
  T.S3 = mid('boon', 'word');       // Hanuman's word
  T.S3b = Wd('word', 'then') - .12; // the other side of his face, she looms behind
  T.S4 = mid('word', 'no');         // NO: the jaws
  T.S5 = mid('no', 'grew');         // he grows
  T.S5b = T.N90 - .10;              // ninety: from below
  T.S5c = T.N90 + 1.05;             // hell: the jaws at their widest
  T.S6 = T.BECAME - .1;             // the shrink (same shot)
  T.S6b = T.THUMB - .12;            // the thumb: tiny before the teeth
  T.S7 = T.IN - .12;                // inside the mouth
  T.S8 = mid('out', 'kept');        // before her shut face
  T.S9 = T.GONE - .1;               // the light: the goddess
  T.S9b = T.TEST - .5;              // her face
  T.S10 = mid('test', 'wise');      // he flies on
  T.S11 = mid('wise', 'ask');       // the ask
  T.CARD = LN.ask.end + .75; T.END = T.CARD + 4.6;
  return T;
})();
