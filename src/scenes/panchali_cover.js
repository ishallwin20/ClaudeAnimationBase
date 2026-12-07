// panchali_cover.js: the Instagram cover for ad 134 (cover.html = studio.html + this). One still: Shanvi in her gym
// clothes, a dumbbell up, proud; Draupadi in gold behind her in a ring of fire; the title inside the 3:4 grid crop
// (y 240–1680).   node render.mjs --page=cover.html --stills=0 --out=out/panchali_cover
SHOTS.length = 0;
(() => {
  shots([[0, (t) => {
    camBegin(560, 1330, 1.12);
    kitchen('cov', { night: true });
    boilSeed('cov glow'); glow(780, 1300, 560, '#FF9A3A', .55);
    draupadi(790, 1980, 30, { boilKey: 'covd', ring: 1, eyes: 'normal', mouth: 'smile', hx: -.3, lookX: -.5, handL: [-2.4, -14.2], handR: [3.3, -11.2], bendL: .8 });
    shanvi(380, 2010, 31, { boilKey: 'covs', eyes: 'happy', mouth: 'grin', blush: .4, hx: .2, handL: [-5.0, -21.6], bendL: 1, armL: dumbbell(0), handR: [3.6, -11.4] });
    camEnd();
    lflTag('DRAUPADI', 1, 540, 1600, 1.25);
    for (const [txt, y, size, col] of [['SHE STARTED A', 320, 108, '#FFFFFF'], ['FITNESS PAGE.', 430, 118, '#FFFFFF'], ['HER FAMILY', 560, 100, '#F5C542'], ['WASN\'T READY.', 666, 100, '#F5C542']])
      letter(txt, 540, y, size, col, { screen: true, stroke: PC.ink, sw: .22, ink: false, maxW: 980, rot: -.02 });
  }]]);
})();
