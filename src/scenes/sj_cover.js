// sj_cover.js: the Instagram cover for ad 106 (cover.html = studio.html + this). One still: young Sampati spreading his
// burning wings over little Jatayu in front of the white-hot Sun (the hook's picture); the title inside the 3:4 grid
// crop (y 240–1680).   node render.mjs --page=cover.html --stills=0 --out=out/sj_cover
SHOTS.length = 0;
(() => {
  shots([[0, (t) => {
    camBegin(540, 1060, 1.0);
    sjSky(1, ['noon', 'white', .6], 'cov');
    sjSun(800, 760, 190, { heat: .85, key: 'covsun' });
    const x = 540, y = 1640, uS = 54;
    const S = { who: 'sampati', boilKey: 'cs', fly: 1, wingL: [-7.4, -9.6], wingR: [7.4, -9.6], wingShapeL: 'spread', wingShapeR: 'spread', wingAL: Math.PI - 1.25, wingAR: 1.25, bendL: 2, bendR: 2,
      eyes: 'happy', mouth: 'smile', worry: 1, lookY: .8, hx: .25, burn: .7, smoke: .7, sweat: .4, htilt: .08 };
    glow(x, y - uS * 4, uS * 9, SJ.flameOut, .35);
    vulture(x, y, uS, { ...S, part: 'body' });
    vulture(x, y + uS * 1.6, uS * .6, { who: 'jatayu', boilKey: 'cj', fly: 1, noShadow: true, eyes: 'look', lookY: -.9, lookX: .2, mouth: 'O', blush: .5, hx: .15 });
    vulture(x, y, uS, { ...S, part: 'wings' });
    for (const s of [-1, 1]) {
      const [ex, ey] = vultureElbow(x, y, uS, S, s), [hx, hy] = vultureWing(x, y, uS, S, s), [sx, sy] = vultureWorld(x, y, uS, S, s * 2.8, -6.4);
      [[sx, sy], [lerp(sx, ex, .5), lerp(sy, ey, .5)], [ex, ey], [lerp(ex, hx, .5), lerp(ey, hy, .5)]].forEach(([px, py], i) => sjFlame(px + s * uS * .2, py - uS * .35, uS * (.8 + .4 * hash(i + s)), i * .37 + s, 'cf' + s + i));
    }
    camEnd();
    const L = (txt, y, size, col) => letter(txt, 540, y, size, col, { screen: true, stroke: SJ.ink, sw: .22, ink: false, maxW: 980, rot: -.02 });
    L('JATAYU HAD A', 330, 104, '#FFFFFF');
    L('BIG BROTHER.', 450, 128, '#F5C542');
    L('HE BURNED HIS WINGS FOR HIM', 565, 58, '#FFFFFF');
  }]]);
})();
