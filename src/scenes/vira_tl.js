// vira_tl.js: the timeline of ad 160 (Virabhadra), from the voice (vira_vo.js). Shared by the overlay (vira.js), the sound
// (tools/vira_sfx.mjs) and Blender (blender/vira.py reads out/vira_bl/tl.json).
const TL = (() => {
  const LN = VO.lines, mid = (a, b) => (LN[a].end + LN[b].a) / 2, norm = s => s.replace(/[*“”"'’.,:?!…|]/g, '').toLowerCase();
  const Wd = (id, word) => { for (const c of VO.caps.filter(c => c.id === id)) { const w = c.text.split(/\s+/).filter(w => w && w !== '|'), i = w.findIndex(x => norm(x) === word); if (i >= 0) return c.at[i]; } throw new Error(`no "${word}" in ${id}`); };
  const T = { AND: Wd('hook', 'and'), GODS: Wd('hook', 'gods'), SATI: Wd('sati', 'sati'), DEAD: Wd('sati', 'dead'), DAK: LN.dak.a, HAD: Wd('dak', 'had'), EVERY: Wd('dak', 'everyone'), SHE: Wd('dak', 'she'), BEAR: Wd('dak', 'bear'),
    WHEN: LN.bit.a, BIT: Wd('bit', 'bit'), TORE: Wd('bit', 'tore'), BURN: Wd('bit', 'burned'), LIGHT: Wd('bit', 'lightning'), THREW: Wd('stood', 'threw'), STOOD: Wd('stood', 'stood'), VIRA: LN.vira.a, TALL: Wd('vira', 'tall'), SKY: Wd('vira', 'sky'), THOU: Wd('vira', 'thousand'), WHAT: LN.ask1.a, END1: Wd('ask1', 'end'),
    YAG: LN.dark.a, BLACK: Wd('dark', 'black'), LAUGH: Wd('teeth', 'laughed'), LOST1: Wd('teeth', 'lost'), TEETH: Wd('teeth', 'teeth'), SIG: Wd('eyes', 'signalled'), LOST2: Wd('eyes', 'lost'), EYES: VO.caps.filter(c => c.id === 'eyes').at(-1).at.at(-1), BUT: LN.weap.a, NO: Wd('weap', 'no'), CUT: Wd('weap', 'cut'), HEAD: Wd('head', 'head'), ANIM: Wd('head', 'animals'), THREW2: Wd('head', 'threw'), FIRE: Wd('head', 'fire'),
    CAME: LN.calm.a, BEG: Wd('calm', 'begging'), SMILE: Wd('calm', 'smiled'), CHILD: Wd('child', 'children'), LIFE: Wd('goat', 'life'), ASH: Wd('goat', 'ash'), SO: Wd('goat', 'so'), GOAT: Wd('goat', 'goats'), YOU: Wd('ask', 'you') };
  T.S1b = T.AND - .10;              // the gods run at us
  T.S2 = mid('hook', 'sati');       // Kailash, his back
  T.S3 = mid('sati', 'dak');        // Daksha before the fire
  T.S3b = T.SHE - .12;              // Sati, light from within
  T.S4 = mid('dak', 'bit');         // Shiva hears
  T.S4b = T.BIT - .22;              // his face: the lip
  T.S4c = T.BURN - .15;             // the lock, burning
  T.S5 = mid('bit', 'stood');       // it hits the ground
  T.S5b = T.STOOD - .30;            // it stands up
  T.S6 = mid('stood', 'vira');      // three eyes open in the dark
  T.S6b = T.TALL - .15;             // as tall as the sky
  T.S6c = T.THOU - .30;             // the arms
  T.S7 = mid('vira', 'ask1');       // "What should I do?"
  T.S7b = T.END1 - .15;             // "End Daksha."
  T.S8 = mid('ask1', 'dark');       // the yagna, the sky
  T.S9 = mid('dark', 'teeth');      // the one who laughed
  T.S9b = T.LOST1 - .15;            // teeth on the stones
  T.S10 = mid('teeth', 'eyes');     // the one who signalled
  T.S10b = T.LOST2 - .10;           // the eyes go out
  T.S11 = mid('eyes', 'weap');      // no weapon
  T.S12 = mid('weap', 'head');      // the post
  T.S12b = T.THREW2 - .15;          // the fire
  T.S13 = LN.head.end + .55;        // dawn, the gods bow
  T.S13b = T.SMILE - .75;           // the smile
  T.S14 = mid('calm', 'child');     // like children
  T.S15 = mid('child', 'goat');     // life
  T.S15b = T.ASH - 1.05;            // ash
  T.S15c = T.SO - .12;              // he turns: the goat
  T.S16 = mid('goat', 'ask');       // the ask
  T.CARD = LN.ask.end + .75; T.END = T.CARD + 4.6;
  return T;
})();
