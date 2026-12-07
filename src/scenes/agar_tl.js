// agar_tl.js: the timeline of ad 132 (Did our ancestors burn AGARBATTIS?), built from the voice (agar_vo.js). Loaded by
// the scene and by tools/agar_sfx.mjs.
const Wd = (id, word, n = 0) => { const hits = []; VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (w.replace(/[*“”"'’.,:?!…]/g, '').toLowerCase() === word.toLowerCase()) hits.push(c.at[i]); })); if (hits[n] == null) throw new Error(`no ${word} in ${id}`); return hits[n]; };
const LN = VO.lines, CAPS = (id) => VO.caps.filter(c => c.id === id);
const TL = {
  NEVER: CAPS('hook')[1].a, AGB0: Wd('hook', 'agarbatti'),
  YOUNG: LN.young.a - .15, YEARS130: Wd('young', '130'),
  BUT: LN.but.a - .2, DID: Wd('but', 'did'), FOROVER: CAPS('but')[1].a, Y3000: Wd('but', '3000'),
  VEDA: LN.veda.a - .15, ATHARVA: Wd('veda', 'atharva'), GUGGUL: Wd('veda', 'guggul'), RESIN: CAPS('veda')[1].a, DROPPED: Wd('veda', 'dropped'), SMOKE: CAPS('veda')[2].a, DISEASE: Wd('veda', 'disease'),
  MBH: LN.mbh.a - .15, MBHW: Wd('mbh', 'mahabharata'), THREE: Wd('mbh', 'three'), RESINS: CAPS('mbh')[1].a, WOODS: Wd('mbh', 'fragrant'), MIX: CAPS('mbh')[2].a, BEST: CAPS('mbh')[3].a, GUGGUL2: Wd('mbh', 'guggul'),
  CHARAKA: LN.charaka.a - .2, CHARAKAW: Wd('charaka', 'charaka'), WICK: Wd('charaka', 'wick'),
  REED: LN.reed.a - .15, REEDW: Wd('reed', 'reed'), DRY: CAPS('reed')[1].a, THEN: CAPS('reed')[2].a, PULLED: Wd('reed', 'pulled'),
  LIT: LN.lit.a - .15, MEDICINE: Wd('lit', 'medicine'), PIPE0: CAPS('lit')[1].a,
  VARTI: LN.varti.a - .15, DHUPAVARTI: Wd('varti', 'dhupavarti'), NO: Wd('varti', 'no'),
  BAMBOO: LN.bamboo.a - .2, Y1800: Wd('bamboo', '1800s'), ROLLED: Wd('bamboo', 'rolled'), BAMBOOW: Wd('bamboo', 'bamboo'),
  TOOK: LN.took.a - .15, OVER: CAPS('took')[1].a, Y1900: CAPS('took')[2].a, MYSORE: Wd('took', 'mysore'), INDUSTRY: Wd('took', 'industry'),
  NAME: LN.name.a - .2, AGAR: Wd('name', 'agar'), BATTI: Wd('name', 'batti'), VARTIW: Wd('name', 'varti'),
  ALIVE: LN.alive.a - .2, DHUNO: Wd('alive', 'dhuno'), SAMBRANI: Wd('alive', 'sambrani'), GUGGUL3: Wd('alive', 'guggul'),
  ASK: LN.ask.a - .2, K_DHOOP: Wd('ask', 'dhoop'), K_DHUNO: Wd('ask', 'dhuno'), K_SAMB: Wd('ask', 'sambrani'), K_AGB: Wd('ask', 'agarbatti'), STATE: Wd('ask', 'state'),
  NEXT: LN.next.a - .2, REALLY: Wd('next', 'really'),
  CARD: LN.next.end + .7,
};
TL.END = TL.CARD + 6.2;
