// loyal_cover.js: the Instagram cover for ad 124 (cover.html = studio.html + this). One still: Megha at her desk at
// night, tired, behind her piles; Karna glowing beside her, arms crossed; the title inside the 3:4 grid crop (y 240–1680).
//   node render.mjs --page=cover.html --stills=0 --out=out/loyal_cover
SHOTS.length = 0;
(() => {
  shots([[0, (t) => {
    camBegin(540, 1330, 1.12);
    officeBack('cov', { lit: 0 });
    chairBack(540, 1720, .95, 'covch');
    megha(540, 2100, 34, { boilKey: 'covm', seed: 2, sit: true, specs: true, eyes: 'tired', bags: 1, messy: .9, slump: .2, mouth: 'frown', handL: [-3.4, -14.8], handR: [3.2, -14.9], hx: -.3, lookX: -1, lookY: -.5 });
    desk(30, 1050, 'covdk');
    deskLamp(130, 1, 'covlp', 1);
    filePile(780, 15, 180, 'covp1'); filePile(950, 11, 170, 'covp2', .4);
    karna(240, 2080, 40, { boilKey: 'covk', seed: 4, sun: 1, eyes: 'normal', brow: .3, mouth: 'smile', handL: [1.4, -13.6], handR: [-1.4, -13.2], bendL: 1, bendR: 1, glowK: 1, hx: .3, lookX: .4 });
    camEnd();
    lflTag('KARNA', 1, 540, 1540, 1.35);
    for (const [txt, y, size, col] of [['LOYAL…', 330, 150, '#FFFFFF'], ['OR USED?', 480, 150, '#F5C542'], ['KARNA KNOWS THE DIFFERENCE.', 610, 62, '#FFFFFF']])
      letter(txt, 540, y, size, col, { screen: true, stroke: LY.ink, sw: .22, ink: false, maxW: 980, rot: -.02 });
  }]]);
})();
