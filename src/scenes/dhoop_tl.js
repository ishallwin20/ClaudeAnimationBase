// dhoop_tl.js: the timeline of ad 133 (Agarbatti Part 2 × Ganga Sutra), built from the voice (dhoop_vo.js). Loaded by
// the scene and by tools/dhoop_sfx.mjs.
const Wd = (id, word, n = 0) => { const hits = []; VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (w.replace(/[*“”"'’.,:?!…]/g, '').toLowerCase() === word.toLowerCase()) hits.push(c.at[i]); })); if (hits[n] == null) throw new Error(`no ${word} in ${id}`); return hits[n]; };
const LN = VO.lines, CAPS = (id) => VO.caps.filter(c => c.id === id);
const TL = {
  INSIDE: Wd('hook', 'inside'),
  BETTER: LN.better.a - .15, OLDER: Wd('better', 'older'),
  OPEN: LN.open.a - .15, CRACK: Wd('open', 'crack'), BAMBOO1: Wd('open', 'bamboo'), CHARCOAL: Wd('open', 'charcoal'), GLUE: Wd('open', 'glue'), DIPPED: Wd('open', 'dipped'), PERFUME: Wd('open', 'perfume'),
  SMOKE: LN.smoke.a - .2, X4: Wd('smoke', '4'), CIG: Wd('smoke', 'cigarette'), BENZENE: Wd('smoke', 'benzene'), CANCER: Wd('smoke', 'cancer'), LAB: CAPS('smoke')[2].a, MORE: Wd('smoke', 'more'), STD: CAPS('smoke')[3].a, INSECT: Wd('smoke', 'insecticides'),
  BAMBOO: LN.bamboo.a - .2, VAMSHA: Wd('bamboo', 'vamsha'), VANSH: Wd('bamboo', 'vansh'), MANDAP: Wd('bamboo', 'mandap'), CRADLE: Wd('bamboo', 'cradle'), GROWING: Wd('bamboo', 'growing'), HOMES: CAPS('bamboo')[4].a, NEVER: Wd('bamboo', 'never'), RECIPE: CAPS('bamboo')[5].a, CHARAKA: Wd('bamboo', 'charaka'), PULLED: Wd('bamboo', 'pulled'),
  VEDIC: LN.gomaya.a - .2, SMEARED: Wd('gomaya', 'smeared'), GOMAYA: Wd('gomaya', 'gomaya'), DUNG: Wd('gomaya', 'dung'), GUGGUL: CAPS('gomaya')[2].a, CAKES: Wd('gomaya', 'cakes'),
  GS: LN.gs.a - .2, DHOOP: Wd('gs', 'dhoop'), GANGA: Wd('gs', 'ganga'), NOBAMBOO: CAPS('gs')[1].a, COWDUNG: Wd('gs', 'cow'), GHEE: Wd('gs', 'ghee'), HERBS: CAPS('gs')[2].a, FLOWER: Wd('gs', 'flower'),
  WOMEN: LN.women.a - .2, RURAL: Wd('women', 'rural'), GANGA2: Wd('women', 'ganga'), NGO: Wd('women', 'ngo'), BOX: Wd('women', 'box'), LIVELI: Wd('women', 'livelihood'),
  SALE: LN.sale.a - .2, SALEW: Wd('sale', 'sale'), DM: CAPS('sale')[1].a,
  ASK: LN.ask.a - .2, AGB: Wd('ask', 'agarbatti'), DHOOP2: Wd('ask', 'dhoop'), COMMENTS: Wd('ask', 'comments'),
};
TL.CARD = LN.ask.end + .6;
TL.END = TL.CARD + 6;
