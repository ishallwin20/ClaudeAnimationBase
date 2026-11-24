// ardha_lab.js: cast and look tests for Ardhanarishvara (lab.html), one candidate a second. Not in the reel.
LOOK.bloom = .1;
const LABC = [
  (c, t) => { sky(c, [[0, '#120A14'], [1920, '#2A1418']]); figure(c, (f) => { f.translate(540, 1880); f.scale(1.5, 1.5); ardhanari(f, { t }); }, {}); },
  (c, t) => { sky(c, [[0, '#120A14'], [1920, '#2A1418']]); c.save(); c.translate(540, 960); c.scale(7, 7); c.translate(0, 815); ardhanariHead(c, { t }); c.restore(); },
  (c, t) => { sky(c, [[0, '#0E1424'], [1920, '#1A2238']]); c.save(); c.translate(540, 960); c.scale(7, 7); c.translate(0, 815); figure(c, (f) => { shivaHead(f, { t, eyes: .9 }); gauriHands(f, { k: 1 }); }, LIGHTS.moon); c.restore(); },
  (c, t) => { sky(c, [[0, '#0E1424'], [1920, '#1A2238']]); c.save(); c.translate(540, 960); c.scale(7, 7); c.translate(0, 815); figure(c, (f) => { shivaHead(f, { t, eyes: .9 }); gauriHands(f, { k: .5 }); }, LIGHTS.moon); c.restore(); },
  (c, t) => { sky(c, [[0, '#2A1408'], [1920, '#5A2810']]); figure(c, (f) => { f.translate(540, 1880); f.scale(1.5, 1.5); devi(f, { t, arms: 2, front: ['pray'], eyes: 0, pal: { sari: '#7A5434', sariSh: '#4E3420', sariLt: '#9A7048', border: '#6A4A2A', borderSh: '#3E2A16', blouse: '#5E3E22' }, crown: false }); }, LIGHTS.fire); },
  (c, t) => { sky(c, [[0, '#0E1424'], [1920, '#1A2238']]); figure(c, (f) => { f.translate(540, 1880); f.scale(1.5, 1.5); devi(f, { t, arms: 2, eyes: .8 }); }, LIGHTS.moon); },
  (c, t) => { sky(c, [[0, '#0E1424'], [1920, '#1A2238']]); figure(c, (f) => { f.translate(540, 1700); f.scale(1.3, 1.3); sita(f, { t, pose: 'kneel' }); }, LIGHTS.moon); },
];
LABC.forEach((d, i) => SHOTS.push({ a: i, b: i + 1, draw(c, u, t) { d(c, t); } }));
