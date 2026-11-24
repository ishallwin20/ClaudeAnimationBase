// hanu109_cover.js: the Instagram cover for ad 109 (cover.html = studio.html + this). One still: Ram on his rock at
// golden hour, Hanuman bowed at his feet, eyes shut and smiling, Ram's hand on his head, Ram's eyes wet; the title
// inside the 3:4 grid crop (y 240–1680).
//   node render.mjs --page=cover.html --stills=0 --out=out/hanu109_cover
SHOTS.length = 0;
(() => {
  shots([[0, (t) => {
    const SX = 380, SY = 1440, RU = 27, GY = 1730, FX = 545, HU = 25;
    const FEETO = { sit: 1, bow: 1, lean: -1.4, hx: -.6 };
    const handAt = (x, y, u, o, wx, wy) => [(wx - x) / u - (o.dx || 0), (wy - y) / u - (o.dy || 0) - (o.sit ? 8.6 : 0)];
    camBegin(480, 1112, 1.1);
    h9Hill(.4, 'cov');
    h9Slab(470, SY, 540, 'covsl', GY - SY + 14);
    const hd = naradaHead(FX, GY, HU, FEETO), ro = { sit: 1, lean: .7 };
    glow(hd[0], hd[1], 300, '#FFE7B0', .45);
    vanRam(SX, SY, RU, { boilKey: 'covr', seed: 62, sit: 1, kodanda: false, ...ro, eyes: 'teary', mouth: 'smile', lookX: .6, lookY: .8, hx: .35, mudra: 0, handR: handAt(SX, SY, RU, ro, hd[0] - 6, hd[1] - 2.4 * HU), bendR: 1 });
    hanuman(FX, GY, HU, { boilKey: 'covh', seed: 60, gada: 0, ...FEETO, lookX: -.8, lookY: .6, eyes: 'closed', mouth: 'smile', blush: 1,
      handL: handAt(FX, GY, HU, FEETO, SX + 70, SY + 90), handR: handAt(FX, GY, HU, FEETO, SX + 150, SY + 110), bendL: 1, bendR: 1 });
    h9Palm(hd[0] - 4, hd[1] - 5.4 * HU, 3.4 * HU, -.15, 'covpalm', naradaLocal(SX, SY, RU, ro, 6.2, -12.4));
    for (const [x, y, r] of [[700, 1150, 26], [760, 1080, 18], [650, 1070, 15]]) { boilSeed('ch' + x); paint(heartPts(x, y, r), { wash: '#F2557A', ink: '#2B2233', sw: .9 }); }
    camEnd();
    for (const [txt, y, size, col] of [['WHY HANUMAN NEVER', 300, 100, '#FFFFFF'], ['SAT IN FRONT', 430, 146, '#F5C542'], ['OF RAM', 566, 146, '#F5C542'], ['IT\'S NOT "RESPECT"', 672, 64, '#FFFFFF']])
      letter(txt, 540, y, size, col, { screen: true, stroke: HSK.ink, sw: .22, ink: false, maxW: 980, rot: -.02 });
  }]]);
})();
