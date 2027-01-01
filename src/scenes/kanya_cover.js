// kanya_cover.js: the Instagram covers for ad 168 (cover.html English, cover_hi.html Hindi = the reel's page + this).
// One still: the father holding his bride-daughter's hennaed hand, both in tears, the DAAN tag crossed out between them.
//   node render.mjs --page=cover.html --stills=0 --out=out/kanya_cover
SHOTS.length = 0;
(() => {
  const HI = location.pathname.includes('_hi');
  const T3 = HI ? [['KANYADAAN KA MATLAB', 330, 104, '#FFFFFF'], ['BETI KO DAAN KARNA', 452, 118, '#F5C542'], ['NAHI HAI.', 590, 150, '#FFFFFF']] : [['KANYADAAN DOES', 330, 116, '#FFFFFF'], ['NOT MEAN GIVING YOUR', 448, 104, '#FFFFFF'], ['DAUGHTER AWAY.', 584, 142, '#F5C542']];
  shots([[0, (t) => {
    camBegin(530, 1190, 1.42);
    nightMandap('cov', { w: 1100, top: 560 });
    boilSeed('cov glow'); glow(528, 1380, 420, '#FFD27A', .6);
    papa(340, 1790, 29, { boilKey: 'covP', handR: [6.0, -13.2], bendR: .5, handL: [-3.5, -10.8], eyes: 'teary', wet: .9, lookX: .9, lookY: .1, brow: .7, mouth: 'smile', hx: .5, htilt: .05 });
    bride(706, 1790, 28, { boilKey: 'covB', handL: [-5.9, -13.5], bendL: .5, handR: [-4.2, -12.7], bendR: -.2, eyes: 'teary', wet: .9, lookX: -.9, lookY: -.1, brow: .6, mouth: 'smile', hx: -.5, htilt: -.05 });
    camEnd();
    for (const [txt, y, size, col] of T3) letter(txt, 540, y, size, col, { screen: true, stroke: AB.ink, sw: .22, ink: false, maxW: 960, rot: -.02 });
  }]]);
})();
