// tilak_tl.js: the timeline of the Tilak reel (ad 165), from the voice (tilak_vo.js). Shared by the overlay (tilak.js),
// the sound (tools/tilak_sfx.mjs) and Blender (blender/tilak.py reads out/tilak_bl/tl.json).
const TL = (() => {
  const LN = VO.lines, mid = (a, b) => (LN[a].end + LN[b].a) / 2;
  const norm = s => s.replace(/[*“”"'’.,:?!…|]/g, '').toLowerCase();
  const Wd = (id, word, n = 0) => {
    const hits = [];
    VO.caps.filter(c => c.id === id).forEach(c => c.text.split(/\s+/).filter(w => w && w !== '|').forEach((w, i) => { if (norm(w) === norm(word)) hits.push(c.at[i]); }));
    if (hits[n] == null) throw new Error(`no "${word}" in ${id}`); return hits[n];
  };
  const T = { TILAK: Wd('hook', 'tilak'), GET: Wd('hook', 'get'), LOOK: LN.look.a, HAND: Wd('look', 'hand'), SKANDA: Wd('look', 'skanda'), FOUR: Wd('look', 'four'), GIFTS: Wd('look', 'gifts'), LOOK_E: LN.look.end,
    RING: Wd('ring', 'ring'), PEACE: Wd('ring', 'peace'), MIDDLE: Wd('mid', 'middle'), LONG: Wd('mid', 'long'), THUMB: Wd('thumb', 'thumb'), NOUR: Wd('thumb', 'nourishment'), POINT: Wd('idx', 'point'), IDX: LN.idx.a,
    MOKSHA: Wd('mok', 'moksha'), FREE: Wd('mok', 'freedom'), GOPI: Wd('gopi', 'gopichandan'), CLAY: Wd('gopi', 'clay'), KRISHNA: Wd('gopi', 'krishnas'), NEXT: Wd('turn', 'next'), PUTS: Wd('turn', 'puts'), WATCH: Wd('turn', 'watch'),
    WISH: Wd('turn', 'wishing'), YOU: Wd('turn', 'you', 1), ASK: LN.ask.a, MOTHER: Wd('ask', 'mother'), ASK_E: LN.ask.end };
  T.S2 = mid('hook', 'look');        // your own hand
  T.S3 = LN.ring.a - .34;            // ring: the still water
  T.S4 = LN.mid.a - .32;             // middle: the lamps
  T.S5 = LN.thumb.a - .32;           // thumb: the wheat
  T.S6 = LN.idx.a - .34;             // the pointing hands
  T.S7 = LN.mok.a - .20;             // the finger turns to the sky
  T.S8 = LN.gopi.a - .48;            // the clay, and Dwarka
  T.S9 = LN.turn.a - .28;            // a mother and her son
  T.S9B = T.WATCH - .14;             // her finger, from your side
  T.S10 = LN.ask.a - .34;            // your hand again: the chart
  T.CARD = LN.ask.end + 1.75; T.END = T.CARD + 5.4;
  return T;
})();
