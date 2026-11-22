// ayy3_cover.js: the Instagram cover for ad 107 (cover.html = studio.html + this). One still: Leela, freed, in red and
// gold, and little Manikanta with his bell, side by side as sister and brother, in the warm light of the hook. The
// series template: the orange PART 3 pill over the title, inside the 3:4 grid crop (y 240–1680).
//   node render.mjs --page=cover.html --stills=0 --out=out/ayy3_cover
SHOTS.length = 0;
(() => {
  shots([[0, (t) => {
    camBegin(540, 960, 1.0);
    warmBack(.4, 'cov', 540, 1300);
    glow(540, 1350, 500, '#FFE9A8', .6);
    leela(360, 1640, 21, { boilKey: 'covl', seed: 61, divine: true, glowK: .4, eyes: 'happy', mouth: 'smile', blush: .6, hx: .3, lookX: .7, htilt: -.06 });
    ayyappa(740, 1640, 26, { boilKey: 'cova', seed: 7, pose: 'stand', eyes: 'happy', mouth: 'grin', blush: .6, hx: -.3, lookX: -.6, bellSwing: .25 });
    for (const [x, y, r] of [[540, 1030, 22], [600, 980, 16], [480, 990, 14]]) { boilSeed('ch' + x); paint(heartPts(x, y, r), { wash: '#F2557A', ink: '#2B2233', sw: .9 }); }
    camEnd();
    hsCoverTitle(3, [['HE REFUSED', 440, 96, '#FFFFFF'], ['TO MARRY HER.', 552, 100, '#FFFFFF'], ['SO SHE BECAME', 666, 92, '#FFFFFF'], ['HIS SISTER.', 800, 150, '#F5C542']]);
  }]]);
})();
