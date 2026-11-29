// slip_cover.js: the Instagram cover for ad 123 (cover.html = studio.html + this). One still: the neta at the mic,
// eyes wide, sweating, the tomato on his dome; Kumbhakarna's ghost looming over his shoulder, bored; the title inside
// the 3:4 grid crop (y 240–1680).
//   node render.mjs --page=cover.html --stills=0 --out=out/slip_cover
SHOTS.length = 0;
(() => {
  shots([[0, (t) => {
    camBegin(540, 1180, 1.0);
    stageSet(.4, 'cov', .7);
    ghostLayer(.8, () => kumbhakarna(700, 2000, 46, { boilKey: 'covk', ghost: 1, eyes: 'bored', lid: .6, mouth: 'smirk', handL: [1.4, -12.4], handR: [-1.4, -12.0], lookX: -.8, hx: -.35 }));
    const o = { boilKey: 'covn', eyes: 'scared', mouth: 'O', sweat: .6, brows: .8, handL: [-4.6, -9.6], handR: [5.4, -19.6], hx: .3, lookX: .8, lookY: -.4 };
    neta(400, 1700, 32, o);
    const h = netaHead(400, 1700, 32, o); tomato(h[0] - 20, h[1] - 2.3 * 32, 32, 'covt', 1);
    podium(400, 1700 - 9 * 32, 430, 'covp');
    camEnd();
    lflTag('KUMBHAKARNA', 1, 540, 1520, 1.35);
    for (const [txt, y, size, col] of [['"FIRST TIME?"', 330, 150, '#F5C542'], ["KUMBHAKARNA'S TONGUE", 470, 84, '#FFFFFF'], ['SLIPPED TOO.', 560, 84, '#FFFFFF']])
      letter(txt, 540, y, size, col, { screen: true, stroke: SL.ink, sw: .22, ink: false, maxW: 980, rot: -.02 });
  }]]);
})();
