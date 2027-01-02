// eklavya_cover.js: the Instagram cover for ad 170 (cover.html = studio.html + this). One still: Pratham under a dark
// billboard, headphones round his neck, tired; Eklavya beside him in gold light with his bow, his hand out towards him; the
// title inside the 3:4 grid crop (y 240–1680).
//   node render.mjs --page=cover.html --stills=0 --out=out/eklavya_cover
SHOTS.length = 0;
(() => {
  shots([[0, () => {
    camBegin(540, 1160, 1.12); nightStreet('cov', { lampX: -60 });
    boilSeed('cov glow'); glow(770, 1220, 560, '#FFB84A', .85); glow(770, 1500, 420, '#FF9A3A', .45);
    eklavya(765, 1800, 32, { glove: 1, bow: 1, handR: [3.9, -12.4], eyes: 'normal', brow: -.1, lookX: -.7, mouth: 'smile', hx: -.35, handL: [-5.6, -15.4], bendL: .7 });
    pratham(330, 1810, 31, { messy: 1, bags: 1, eyes: 'teary', lookX: .1, lookY: .6, brow: .8, mouth: 'frown', hx: .15, htilt: .06, handL: [-3.4, -10.6], handR: [3.4, -10.6] });
    camEnd();
    lflTag('EKLAVYA', 1, 540, 1580, 1.25);
    for (const [txt, y, size, col] of [['ABOUT TO GIVE UP', 330, 128, '#FFFFFF'], ['ON YOUR DREAM?', 462, 128, '#F5C542'], ['WATCH THIS FIRST.', 590, 104, '#FFFFFF']])
      letter(txt, 540, y, size, col, { screen: true, stroke: AB.ink, sw: .22, ink: false, maxW: 980, rot: -.02 });
  }]]);
})();
