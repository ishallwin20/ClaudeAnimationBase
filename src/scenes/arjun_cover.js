// arjun_cover.js: the Instagram cover for ad 164 (cover.html = studio.html + this). One still: Sona in her school kurta
// under the red bridal chunni, her science book held tight, teary; Dev in front of her with his arms out; Arjun in gold
// light behind them both; the title inside the 3:4 grid crop (y 240–1680).
//   node render.mjs --page=cover.html --stills=0 --out=out/arjun_cover
SHOTS.length = 0;
(() => {
  shots([[0, (t) => {
    camBegin(540, 1262, 1.12);
    vRoof('cov', { bulbs: 1, moon: false });
    boilSeed('cov glow'); glow(780, 1240, 620, '#FFD27A', .6); glow(300, 1500, 480, '#FF9A3A', .35);
    arjun(800, 1770, 25, { boilKey: 'covA', gandiva: 1, gandA: 0, gandK: .5, eyes: 'normal', brow: -.4, lookX: -.7, mouth: 'flat', hx: -.4, handL: [-4.4, -14.4], handR: [3.6, -10.8] });
    const so = { boilKey: 'covS', veil: 1, eyes: 'teary', lookX: 0, lookY: .2, brow: .9, mouth: 'wobble', tears: .8, handL: [-1.9, -13.2], handR: [1.9, -13.2], bendL: .8, bendR: .8 };
    sona(340, 1790, 32, so); schoolBook(340, 1790 - 13.4 * 32, 165, 'cov book', -.05);
    camEnd();
    lflTag('ARJUN', 1, 540, 1580, 1.25);
    for (const [txt, y, size, col] of [['SHE\'S 16. THEY FIXED', 320, 104, '#FFFFFF'], ['HER WEDDING.', 436, 112, '#FFFFFF'], ['WOULD YOU STOP IT?', 568, 112, '#F5C542']])
      letter(txt, 540, y, size, col, { screen: true, stroke: AB.ink, sw: .22, ink: false, maxW: 980, rot: -.02 });
  }]]);
})();
