// chutki_cover.js: the Instagram cover for ad 117 (cover.html = studio.html + this). One still: Ram on his throne
// mid-yawn, a hand by his chin; Hanuman beside him, snapping, a spark, heart eyes; the title inside the 3:4 grid crop
// (y 240–1680).
//   node render.mjs --page=cover.html --stills=0 --out=out/chutki_cover
SHOTS.length = 0;
(() => {
  shots([[0, (t) => {
    const GX = 430, TY = 1460, TU = 24, HX = 760, HY = 1780, HU = 22;
    const handAt = (x, y, u, o, wx, wy) => [(wx - x) / u - (o.dx || 0), (wy - y) / u - (o.dy || 0) - (o.sit ? 8.6 : 0)];
    camBegin(560, 1150, 1.08);
    court(.4, 'cov');
    throne(GX, TY, 430, 'covth');
    const ro = { sit: 1 }, mo = naradaMouth(GX, TY, TU, { ...ro, hx: .1 });
    ram(GX, TY, TU, { boilKey: 'covr', seed: 62, kodanda: false, ...ro, mudra: 0, eyes: 'closed', mouth: 'yawn', yawnK: 1, htilt: -.07, brow: .4,
      handL: handAt(GX, TY, TU, ro, mo[0] - 2.3 * TU, mo[1] + 1.9 * TU), bendL: 1 });
    const o = { boilKey: 'covh', seed: 60, gada: 0, sit: 1, eyes: 'heart', mouth: 'grin', lookX: -.9, lookY: -.6, hx: -.5, blush: .8,
      handR: [5.4, -22.6], bendR: 1, armR: (u, sw) => ckSnapHand(u, sw, 1) };
    hanuman(HX, HY, HU, o);
    const hp = naradaHand(HX, HY, HU, o, 1);
    ckSnap(hp[0] + 6, hp[1] - 26, 90, .12, 'covsnap');
    camEnd();
    for (const [txt, y, size, col] of [['EVERYONE GOT A JOB', 300, 104, '#FFFFFF'], ['SERVING RAM.', 420, 104, '#FFFFFF'], ['HANUMAN GOT…', 556, 128, '#F5C542'], ['NOTHING.', 684, 128, '#F5C542']])
      letter(txt, 540, y, size, col, { screen: true, stroke: HSK.ink, sw: .22, ink: false, maxW: 980, rot: -.02 });
  }]]);
})();
