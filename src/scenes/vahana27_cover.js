// vahana27_cover.js: the cover (cover.html = studio.html + this): the finished photo, 2027 up, Bappa in front, fireworks;
// the title inside the 3:4 grid crop (y 240-1680).
//   node render.mjs --page=cover.html --stills=0 --out=out/vahana27_out
SHOTS.length = 0;
shots([[0, () => {
  const t = 17.15; T = t;
  camBegin(540, 1010, 1.04); V27.set(t); V27.lineup(t); camEnd();
  letter('HAPPY NEW YEAR', 540, 400, 150, '#FFD45A', { screen: true, stroke: PAL.ink, sw: .2, ink: false, maxW: 960, rot: -.02 });
  letter('from the gods\' rides', 540, 530, 84, '#FFF5E2', { screen: true, stroke: PAL.ink, sw: .22, ink: false, maxW: 900, rot: -.02 });
}]]);
