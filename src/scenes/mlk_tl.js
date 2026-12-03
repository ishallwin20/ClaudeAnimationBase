// mlk_tl.js: ad 125's timeline (12 JYOTIRLINGAS Episode 3, Mallikarjuna), built from the voice (mlk_vo.js), so a new
// take moves the picture and the SFX with it. Loaded by the scene and by tools/mlk_sfx.mjs.
// Second cut (owner, 2 Dec): the Kartikeya legend out; Bhramaramba, Jyotirlinga + Shakti Peetha, Sati's neck; grander
// Krishnadevaraya and Shivaji; the ask "did you know these two kings…".
const Wd = (id, word, n = 0) => { const hits = []; VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (w.replace(/[*“”"'’.,:?!…]/g, '').toLowerCase() === word.toLowerCase()) hits.push(c.at[i]); })); if (hits[n] == null) throw new Error(`no ${word} in ${id}`); return hits[n]; };
const LN = VO.lines, CAPS = (id) => VO.caps.filter(c => c.id === id);
const TL = {
  HEAD: Wd('hook', 'head'), THIS: LN.this.a - .12, THISW: Wd('this', 'this'),
  ROUTE: Wd('route', 'march') - .25, CROWN: Wd('route', 'crowned'), FEW: Wd('route', 'few'), TEN: Wd('route', 'ten'), PRAY: Wd('route', 'prayer'),
  PURER: LN.purer.a - .2, DIE: Wd('purer', 'die'),
  SWORD: LN.sword.a - .2, GODDESS: Wd('sword', 'goddess'), RAISED: Wd('sword', 'raised'), NECK: Wd('sword', 'neck'),
  STOP: LN.stop.a - .08, STOPPED: Wd('stop', 'stopped'), PEOPLE: CAPS('stop')[1].a, NEEDED: Wd('stop', 'needed'),
  WHY: LN.why.a - .2, KING: Wd('why', 'king'),
  ANS: LN.goddess.a - .15, BHRAM: Wd('goddess', 'bhramaramba'),
  BOTH: LN.both.a - .1, SPECIAL: Wd('both', 'special'), JYOTI: Wd('both', 'jyotirlinga'), SHAKTI: Wd('both', 'shakti'), SAMEW: Wd('both', 'walls'),
  SATI: LN.sati.a - .15, SATIW: Wd('sati', 'satis'), NECKF: Wd('sati', 'neck'),
  ECHO: LN.echo.a - .1, ECHONECK: Wd('echo', 'neck'),
  WALLS: LN.walls.a - .1, M183: Wd('walls', '183'), CARVED: Wd('walls', 'carved'), ELEPH: Wd('walls', 'elephants'),
  KDR: LN.kdr1.a - .15, KDRN: Wd('kdr1', 'krishnadevaraya'), VIJ: Wd('kdr1', 'vijayanagara'), MIGHT: Wd('kdr1', 'mightiest'),
  KDR2: LN.kdr2.a - .1, CONQ: Wd('kdr2', 'conqueror'), POET: Wd('kdr2', 'poet'), EIGHT: Wd('kdr2', 'eight'),
  KDR3: LN.kdr3.a - .1, DEVOTEE: Wd('kdr3', 'devotee'), MANDAPAS: Wd('kdr3', 'mandapas'), GILDED: Wd('kdr3', 'gilded'),
  KDR4: LN.kdr4.a - .1, TIRU: Wd('kdr4', 'tirumala'), CHID: Wd('kdr4', 'chidambaram'), SOUTHT: Wd('kdr4', 'south'),
  SHV: LN.shv1.a - .15, SHVW: Wd('shv1', 'shivaji'), SWARAJ: Wd('shv1', 'hindavi'), EMPTY: Wd('shv1', 'empty-handed'),
  SHV2: LN.shv2.a - .1, GHAT: Wd('shv2', 'ghat'), MONAST: Wd('shv2', 'monastery'), REST: Wd('shv2', 'rest-house'),
  LAKH: LN.shv3.a - .1, LAKHW: Wd('shv3', 'lakh'),
  GOPL: LN.gop.a - .1, GOP: Wd('gop', 'gopuram'), Y2012: Wd('gop', '2012'), COLL: Wd('gop', 'collapsed'), ROSE: Wd('gop', 'rose'),
  ASK: LN.ask.a - .2, TWO: Wd('ask', 'two'), SRIW: Wd('ask', 'srisailam'), COMMENTS: Wd('ask', 'comments'),
  NX0: LN.next.a - .15, SOUTH: Wd('next', 'south'), CARD: LN.next.end + .55,
};
TL.SWF = TL.STOPPED + .12; TL.BOW = TL.PEOPLE + .8;   // the sword falls between "stopped" and "his people"; he bows
TL.END = TL.CARD + 6.2;
