// ayy3_props.js: sets, props and the extra cast for Ayyappa Part 3 (ad 107, "Ayyappa refused to marry her. So she
// became his SISTER."). Scene-local.
//   a3Ashram       Datta's hermitage in a past life: a warm sepia morning, a hut, a tree (the flashback look)
//   a3Peak         the Vindhya at dusk (Mahishi's tapas and Brahma's boon)
//   a3Heaven       Amaravati: gold clouds, Indra's throne (she rules it; the fight starts here)
//   a3Bank         a riverbank in the Kerala forest: the Pampa at noon (the devas pray), the Azhutha at dusk (dusk: true)
//   a3Quake        a cut through the earth: the Azhutha bank on top, Adishesha's hoods squeezed far below
//   a3Sky          a blue sky of clouds (Narada, Shiva and Vishnu watch the dance)
//   a3Sabarimala   the hill at dawn: his shrine with its gold roof and the eighteen steps, hers a little to the left
//   a3Cairn        Kallidamkunnu: a mound of stones by the forest path (a1-style badge)
//   a3Vimana, a3Bubble, a3Moon, a3Chakra, a3Parijata, a3Arrow, a3Irumudi, a3Badge     props
//   leela(x, y, u, o)     Leela, Datta's wife (Parvati's rig: a lotus-pink saree, no crown, a flower in her hair);
//                         o.horns 0..1 grows buffalo horns (the curse); o.divine: freed, in red silk and gold, crowned
//   datta(x, y, u, o)     Dattatreya as a young sage (Narad's rig without the veena: saffron, black jata, rudraksha,
//                         an ash tripundra)
//   pilgrim(x, y, u, k, o) a Sabarimala pilgrim (Narad's rig in a black mundu, a mala, the irumudi on his head)
const A3 = {
  ink: '#2B2233', cream: '#FFF5E2', gold: '#F5C542', goldLt: '#FFE69A', goldDk: '#C8922A',
  sepia: '#F3E2C4', sepiaLo: '#E6C99C', sepiaDk: '#C9A475', thatch: '#C99A5A', thatchDk: '#9A6E36', mud: '#D8B48A', mudDk: '#B08A60',
  duskHi: '#F6B074', duskLo: '#E8806A', duskSky: '#B85A7A', rock: '#7A5A6A', rockDk: '#5A3E52', rockLt: '#A07E8C',
  heaven: '#FCE7B4', heavenLo: '#F6D08A', cloud: '#FFF8EA', cloudDk: '#EAD6B4',
  sky: '#CDE8E0', skyLo: '#F2EED2', hill: '#7FB07A', hillDk: '#5A8C5E', leaf: '#4E9A5A', leafDk: '#2E6A40', leafLt: '#8CC26E',
  river: '#5E9EC2', riverDk: '#3E7AA0', riverLt: '#A8D4EC', bank: '#9CCB6A', bankDk: '#6FA24A', trunk: '#8A6A4A', palm: '#4E8E4A', palmDk: '#2E6232',
  dSky: '#E89A7A', dSkyHi: '#F6C48A', dHill: '#8A6A8A', dLeaf: '#5A6E5A', dLeafDk: '#3E4E44', dBank: '#8E9A5E', dBankDk: '#6A7444', dRiver: '#C88A8E',
  soil: '#A8703E', soilDk: '#7A4A26', deep: '#3A2430', deepLo: '#2A1A24', lava: '#E8743A',
  vk: '#9CC8EE', vkLo: '#D8ECFA', dawn: '#F7D3A8', dawnHi: '#FBE7C6', dawnSky: '#B8D0E8',
  stone: '#A8A2A0', stoneDk: '#7E7876', stoneLt: '#CAC6C2', red: '#C8283A', redDk: '#8E1A28', black: '#2A2630', blackLt: '#46404E',
};
const a3bg = (key, col) => { boilSeed(key + ' bg'); paint(rectPts(-300, -300, 1680, 2600), { wash: col, ink: null }); };
const a3band = (key, y, h, col, op = 255) => { boilSeed(key); paint(rectPts(-300, y, 1680, h), { fill: col, fillOp: op, bleed: .2, tex: .3, ink: null }); };

// ---------- the flashback: Datta's hermitage ----------
function a3Ashram(t, key = 'as') {
  a3bg(key, A3.sepia); a3band(key + 'lo', 1150, 1300, A3.sepiaLo, 200);
  boilSeed(key + 'sun'); glow(760, 980, 420, '#FFE6B0', .5); paint(ellPts(760, 980, 110, 110, 30), { wash: '#FFF0C8', ink: null });
  boilSeed(key + 'hills'); paint([[-300, 1420], [60, 1300], [380, 1380], [700, 1290], [1000, 1360], [1380, 1300], [1380, 2400], [-300, 2400]], { wash: '#D9B98C', ink: null, curv: .4 });
  // a tree on the left, the hut on the right
  boilSeed(key + 'tree');
  paint(ribbon([[120, 1720], [140, 1450], [110, 1240]], 50, 30), { wash: '#9A7450', fill: '#74502E', fillOp: 50, tex: .5, ink: A3.ink, sw: 1 });
  for (const [dx, dy, r] of [[-120, -10, 150], [40, -110, 170], [170, 0, 130], [10, 40, 150]]) paint(ellPts(110 + dx, 1200 + dy, r, r * .8, 18, 3), { wash: dx > 0 ? '#9DAE70' : '#86985E', ink: null });
  boilSeed(key + 'hut');
  paint([[760, 1720], [760, 1500], [1180, 1500], [1180, 1720]], { wash: A3.mud, fill: A3.mudDk, fillOp: 50, tex: .5, ink: A3.ink, sw: 1, curv: .05 });
  paint([[700, 1520], [970, 1300], [1240, 1520]], { wash: A3.thatch, fill: A3.thatchDk, fillOp: 60, tex: .6, ink: A3.ink, sw: 1.2, curv: .2 });
  for (let i = 0; i < 7; i++) inkLine([[760 + i * 70, 1500], [900 + i * 25, 1360]], .7, A3.thatchDk, 'inkfine', .3);
  paint(rrPts(900, 1560, 110, 160, 50), { wash: '#6A4A30', ink: A3.ink, sw: .8 });
  boilSeed(key + 'ground'); paint([[-300, 1700], [400, 1690], [1380, 1710], [1380, 2400], [-300, 2400]], { wash: '#E2C496', fill: '#C9A475', fillOp: 50, tex: .5, ink: A3.ink, sw: 1, curv: .4 });
  for (let i = 0; i < 6; i++) { boilSeed(key + 'tuft' + i); const x = 40 + i * 190 + 40 * hash(i * 3.3); for (let j = -1; j <= 1; j++) inkLine([[x + j * 8, 1990], [x + j * 18, 1950 - (j === 0 ? 14 : 0)]], 1.2, '#9A8A5A', 'inkfine', .3); }
}
// the flashback's edge: a soft sepia vignette and a thin frame (screen space)
function a3Flashback(a = 1) {
  boilSeed('fbv');
  for (let i = 0; i < 3; i++) paint(rrPts(-40 + i * 26, -40 + i * 26, W + 80 - i * 52, H + 80 - i * 52, 120), { fill: '#8A6A44', fillOp: 26 * a, bleed: .3, tex: .3, border: .6, ink: null });
}

// ---------- the Vindhya at dusk ----------
function a3Peak(t, key = 'pk') {
  a3bg(key, A3.duskSky);
  a3band(key + 'b1', 700, 700, A3.duskLo, 200); a3band(key + 'b2', 1100, 900, A3.duskHi, 220);
  boilSeed(key + 'sun'); glow(540, 1180, 520, '#FFD27A', .55); paint(ellPts(540, 1180, 190, 190, 40), { wash: '#FFE6A0', ink: null });
  boilSeed(key + 'far');
  paint([[-300, 1560], [-60, 1420], [150, 1500], [330, 1380], [520, 1470], [760, 1360], [980, 1460], [1380, 1400], [1380, 2400], [-300, 2400]], { wash: '#9A6A80', ink: null, curv: .2 });
  boilSeed(key + 'peak');
  paint([[-300, 2400], [-300, 1980], [200, 1860], [420, 1760], [500, 1700], [580, 1702], [660, 1770], [880, 1880], [1380, 1960], [1380, 2400]], { wash: A3.rock, fill: A3.rockDk, fillOp: 60, tex: .5, ink: A3.ink, sw: 1.4, curv: .15 });
  paint([[470, 1716], [500, 1700], [580, 1702], [620, 1730], [560, 1760], [500, 1756]], { wash: A3.rockLt, ink: null, curv: .3 });
}

// ---------- Amaravati ----------
function a3Heaven(t, key = 'hv', o = {}) {
  a3bg(key, A3.heaven); a3band(key + 'lo', 1200, 1200, A3.heavenLo, 200);
  boilSeed(key + 'rays'); glow(540, 900, 700, '#FFF2C8', .45);
  for (let i = 0; i < 4; i++) cloudPuff(120 + i * 290, 760 + (i % 2) * 90 + Math.sin(t * .6 + i) * 6, 120, key + 'c' + i, 255, A3.cloud, A3.cloudDk);
  if (o.throne) a3Throne(o.throne, 1760, 330, key + 'thr');
  boilSeed(key + 'floor'); paint(ellPts(540, 1820, 900, 220, 40), { wash: A3.cloud, fill: A3.cloudDk, fillOp: 40, tex: .3, ink: null });
  for (let i = 0; i < 5; i++) cloudPuff(-60 + i * 300, 1800 + (i % 2) * 40, 150, key + 'f' + i, 255, A3.cloud, A3.cloudDk);
}
function a3Throne(x, y, s, key = 'thr') {   // Indra's throne, (x, y) the ground under its seat
  boilSeed('throne ' + key);
  paint([[x - s * .55, y], [x - s * .55, y - s * .4], [x - s * .48, y - s * 1.15], [x - s * .3, y - s * 1.35], [x, y - s * 1.42], [x + s * .3, y - s * 1.35], [x + s * .48, y - s * 1.15], [x + s * .55, y - s * .4], [x + s * .55, y]], { wash: A3.gold, fill: A3.goldDk, fillOp: 50, tex: .4, ink: A3.ink, sw: 1.4, curv: .4 });
  paint(rrPts(x - s * .38, y - s * 1.12, s * .76, s * .78, s * .12), { wash: '#C8324A', fill: '#962338', fillOp: 40, ink: A3.ink, sw: 1 });
  paint(ellPts(x, y - s * 1.3, s * .08, s * .08, 10), { wash: '#3FB6A8', ink: A3.ink, sw: .8 });
}

// ---------- a Kerala riverbank: the Pampa at noon, the Azhutha at dusk ----------
function a3Palm(x, y, s, t, key, lean = .12, dusk = false) {
  boilSeed(key + 'trunk');
  const top = [x + lean * s, y - s];
  paint(ribbon([[x, y], [x + lean * s * .3, y - s * .5], top], s * .045, s * .03), { wash: dusk ? '#6E5A5A' : A3.trunk, fill: '#5E4430', fillOp: 50, tex: .5, ink: A3.ink, sw: 1, curv: .3 });
  for (let i = 0; i < 7; i++) {
    boilSeed(key + 'frond' + i);
    const a = -Math.PI / 2 + (i - 3) * .5 + Math.sin(t * 1.1 + i) * .04, L = s * (.32 + .05 * (i % 2));
    const mid = [top[0] + Math.cos(a) * L * .55, top[1] + Math.sin(a) * L * .55 - s * .05], end = [top[0] + Math.cos(a) * L, top[1] + Math.sin(a) * L + L * .45 * Math.abs(Math.cos(a))];
    paint(ribbon([top, mid, end], s * .05, s * .005), { wash: dusk ? (i % 2 ? A3.dLeaf : A3.dLeafDk) : (i % 2 ? A3.palm : A3.palmDk), ink: A3.ink, sw: .7, curv: .4 });
  }
}
function a3Bank(t, key = 'bk', o = {}) {
  const d = !!o.dusk;
  a3bg(key, d ? A3.dSky : A3.sky);
  boilSeed(key + 'lo'); paint(rectPts(-300, 900, 1680, 700), { fill: d ? A3.dSkyHi : A3.skyLo, fillOp: 200, bleed: .3, tex: .3, ink: null });
  if (d) { boilSeed(key + 'sun'); glow(300, 1120, 300, '#FFD08A', .5); paint(ellPts(300, 1120, 80, 80, 24), { wash: '#FFE2A8', ink: null }); }
  boilSeed(key + 'hills');
  paint([[-300, 1240], [0, 1080], [260, 1150], [520, 1020], [820, 1120], [1100, 1040], [1380, 1110], [1380, 1500], [-300, 1500]], { wash: d ? A3.dHill : A3.hill, fill: d ? '#6A4E6A' : A3.hillDk, fillOp: 40, tex: .3, ink: null, curv: .4 });
  for (let i = 0; i < 9; i++) { boilSeed(key + 'ft' + i); const x = -120 + i * 170 + 40 * hash(i * 2.7), r = 70 + 40 * hash(i * 4.3); paint(ellPts(x, 1240 - r * .3, r, r * .75, 14, 2), { wash: d ? (i % 2 ? A3.dLeaf : A3.dLeafDk) : (i % 2 ? A3.leaf : A3.leafDk), ink: null }); }
  boilSeed(key + 'river');
  paint([[-300, 1330], [400, 1300], [1380, 1340], [1380, 1520], [600, 1490], [-300, 1530]], { wash: d ? A3.dRiver : A3.river, fill: d ? '#9A6A7A' : A3.riverDk, fillOp: 40, tex: .3, ink: null, curv: .5 });
  for (let i = 0; i < 8; i++) { const y = 1340 + hash(i * 2.3) * 150, x = frac(hash(i * 7.7) + t * .04) * 1600 - 260; inkLine([[x, y], [x + 80, y]], 1.4, d ? '#F2C2B0' : A3.riverLt, 'inkfine', 0); }
  if (o.palm !== false) a3Palm(o.palmX ?? 1040, 1560, 760, t, key + 'p1', -.1, d);
  boilSeed(key + 'bank');
  paint([[-300, 1500], [300, 1480], [800, 1510], [1380, 1490], [1380, 2400], [-300, 2400]], { wash: d ? A3.dBank : A3.bank, fill: d ? A3.dBankDk : A3.bankDk, fillOp: 55, tex: .5, ink: A3.ink, sw: 1, curv: .5 });
  if (o.ferns !== false) for (let i = 0; i < 7; i++) {
    boilSeed(key + 'fern' + i);
    const fx = -60 + i * 190 + 30 * hash(i * 5.1), fy = 2010 + (i % 2) * 40, sw = Math.sin(t * 1.3 + i) * .05;
    for (let j = 0; j < 5; j++) { const a = -Math.PI / 2 + (j - 2) * .45 + sw; paint(ribbon([[fx, fy], [fx + Math.cos(a) * 60, fy + Math.sin(a) * 90], [fx + Math.cos(a) * 110, fy + Math.sin(a) * 140 + 30]], 18, 3), { wash: d ? (j % 2 ? A3.dLeaf : '#7A8A62') : (j % 2 ? A3.leaf : A3.leafLt), ink: A3.ink, sw: .6, curv: .4 }); }
  }
}

// ---------- the cut through the earth (the dance shakes Adishesha) ----------
// gy: the ground line; shake: px of jitter on the surface; sq 0..1 squashes the hoods
function a3Quake(t, key = 'qk', gy = 1080, shake = 0, sq = 0) {
  a3bg(key, A3.dSky);
  boilSeed(key + 'lo'); paint(rectPts(-300, gy - 380, 1680, 380), { fill: A3.dSkyHi, fillOp: 200, bleed: .3, tex: .3, ink: null });
  boilSeed(key + 'hills'); paint([[-300, gy - 120], [100, gy - 260], [420, gy - 170], [760, gy - 280], [1100, gy - 160], [1380, gy - 220], [1380, gy + 40], [-300, gy + 40]], { wash: A3.dHill, ink: null, curv: .4 });
  push(); translate(shake * Math.sin(t * 61), 0);
  boilSeed(key + 'grass'); paint([[-300, gy], [300, gy - 14], [800, gy + 6], [1380, gy - 8], [1380, gy + 70], [-300, gy + 70]], { wash: A3.dBank, fill: A3.dBankDk, fillOp: 55, tex: .5, ink: A3.ink, sw: 1.1, curv: .5 });
  pop();
  // the strata
  boilSeed(key + 'soil'); paint(rectPts(-300, gy + 60, 1680, 360), { wash: A3.soil, fill: A3.soilDk, fillOp: 50, tex: .6, ink: null });
  for (let i = 0; i < 14; i++) { boilSeed(key + 'peb' + i); paint(ellPts(hash(i * 3.1) * 1080, gy + 110 + hash(i * 5.3) * 280, 18 + 14 * hash(i), 12 + 8 * hash(i * 2), 10), { wash: '#C8905A', ink: A3.ink, sw: .5 }); }
  boilSeed(key + 'rock'); paint(rectPts(-300, gy + 410, 1680, 360), { wash: '#7A5A50', fill: '#5A3E3A', fillOp: 55, tex: .6, ink: null });
  boilSeed(key + 'deep'); paint(rectPts(-300, gy + 760, 1680, 1400), { wash: A3.deep, fill: A3.deepLo, fillOp: 60, tex: .4, ink: null });
  for (let i = 0; i < 3; i++) { const y = [gy + 60, gy + 410, gy + 760][i]; boilSeed(key + 'line' + i); inkLine([[-300, y + 4 * Math.sin(i)], [400, y - 6], [1380, y + 6]], 1.4, A3.ink, 'ink', .4); }
  // cracks that open on each stomp
  if (shake > 0) { boilSeed(key + 'cr' + Math.floor(t * 8)); for (let i = 0; i < 4; i++) { const x = 300 + i * 180; inkLine([[x, gy + 60], [x + 20, gy + 140], [x - 10, gy + 220], [x + 14, gy + 300]], 1.8, A3.ink, 'ink', .2); } }
}

// ---------- the sky ----------
function a3Sky(t, key = 'sk') {
  a3bg(key, A3.vk); a3band(key + 'lo', 1100, 1300, A3.vkLo, 220);
  boilSeed(key + 'glow'); glow(540, 1200, 600, '#FFF6D8', .45);
  for (let i = 0; i < 4; i++) cloudPuff(80 + i * 300, 760 + (i % 2) * 120 + Math.sin(t * .5 + i) * 6, 110, key + 'c' + i, 255, '#FFFFFF', '#D6E2F2');
}

// ---------- Sabarimala at dawn ----------
// his shrine with the gold roof, the eighteen steps and the gold flagstaff; hers to the left, with a red flag
function a3Shrine(x, y, s, key, roof = A3.gold, roofDk = A3.goldDk, wall = '#F3E6D0') {
  boilSeed(key + 'shrine');
  paint(rectPts(x - s * .42, y - s * .5, s * .84, s * .5), { wash: wall, fill: '#D9C6A6', fillOp: 50, tex: .4, ink: A3.ink, sw: 1 });
  paint([[x - s * .62, y - s * .48], [x - s * .3, y - s * .9], [x + s * .3, y - s * .9], [x + s * .62, y - s * .48]], { wash: roof, fill: roofDk, fillOp: 55, tex: .4, ink: A3.ink, sw: 1.2, curv: .1 });
  paint([[x - s * .3, y - s * .9], [x, y - s * 1.12], [x + s * .3, y - s * .9]], { wash: roof, fill: roofDk, fillOp: 40, ink: A3.ink, sw: 1, curv: .1 });
  paint(ellPts(x, y - s * 1.16, s * .05, s * .08, 10), { wash: A3.gold, ink: A3.ink, sw: .6 });
  paint(rrPts(x - s * .11, y - s * .36, s * .22, s * .36, s * .1), { wash: '#4A2A1A', ink: A3.ink, sw: .8 });
  glow(x, y - s * .2, s * .2, '#FFD27A', .7);
}
function a3Sabarimala(t, key = 'sb') {
  a3bg(key, A3.dawnSky); a3band(key + 'lo', 700, 900, A3.dawn, 220); a3band(key + 'hi', 1050, 600, A3.dawnHi, 200);
  boilSeed(key + 'sun'); glow(860, 1010, 380, '#FFE2A8', .6); paint(ellPts(860, 1010, 70, 70, 24), { wash: '#FFF0C8', ink: null });
  boilSeed(key + 'far'); paint([[-300, 1240], [80, 1120], [380, 1200], [700, 1100], [1000, 1180], [1380, 1120], [1380, 1600], [-300, 1600]], { wash: '#9AB4A8', ink: null, curv: .4 });
  for (let i = 0; i < 4; i++) { boilSeed(key + 'mist' + i); paint(ellPts(100 + i * 300, 1250 + (i % 2) * 40, 260, 40, 16), { wash: '#FFFFFF', washOp: 110, ink: null }); }
  boilSeed(key + 'hill'); paint([[-300, 2400], [-300, 1640], [100, 1520], [380, 1420], [700, 1400], [960, 1470], [1380, 1600], [1380, 2400]], { wash: '#5E9A64', fill: '#3E7448', fillOp: 55, tex: .5, ink: A3.ink, sw: 1.2, curv: .35 });
  for (let i = 0; i < 10; i++) { boilSeed(key + 'tr' + i); const x = -100 + i * 140, y = 1600 + (i % 3) * 60 + Math.abs(x - 560) * .25; paint(ellPts(x, y, 70, 56, 12, 2), { wash: i % 2 ? '#4E8A56' : '#3E7448', ink: null }); }
  // her shrine (left) and his (right), the steps up to his
  a3Shrine(270, 1470, 210, key + 'her', '#D2483A', '#9A2A22', '#F6E6D2');
  boilSeed(key + 'flagH'); inkLine([[150, 1470], [150, 1260]], 2.4, A3.ink, 'ink', 0); paint([[152, 1262], [230, 1280 + 6 * Math.sin(t * 4)], [152, 1310]], { wash: A3.red, ink: A3.ink, sw: .7, curv: .4 });
  boilSeed(key + 'steps');
  for (let i = 0; i < 6; i++) { const w = 300 - i * 18, y = 1640 - i * 30; paint(rectPts(700 - w / 2, y - 30, w, 30), { wash: i % 2 ? '#E8C060' : A3.gold, fill: A3.goldDk, fillOp: 30, ink: A3.ink, sw: .7 }); }
  a3Shrine(700, 1450, 300, key + 'his');
  boilSeed(key + 'mast'); paint(ribbon([[930, 1470], [930, 1150]], 12, 8), { wash: A3.gold, fill: A3.goldDk, fillOp: 40, ink: A3.ink, sw: .8 }); for (let i = 0; i < 6; i++) inkLine([[920, 1440 - i * 50], [940, 1440 - i * 50]], 1, A3.goldDk, 'inkfine', 0);
}

// ---------- Kallidamkunnu ----------
// a mound of stones, (x, y) the ground under its middle, s its half-width; n how many stones show (it grows)
function a3Cairn(x, y, s, key, n = 40) {
  for (let i = 0; i < n; i++) {
    boilSeed(key + 'st' + i);
    const a = hash(i * 1.7), b = hash(i * 3.9), row = Math.floor(i / 9), w = s * (1 - row * .2);
    const sx = x + (a - .5) * 2 * w * .9, sy = y - row * s * .17 - b * s * .08, r = s * (.09 + .05 * hash(i * 5.5));
    paint(ellPts(sx, sy, r * 1.15, r * .8, 10, 2), { wash: [A3.stone, A3.stoneLt, '#B8AEA6'][i % 3], fill: A3.stoneDk, fillOp: 35, tex: .4, ink: A3.ink, sw: .7 });
  }
}

// ---------- props ----------
// a small vimana: a gold pavilion on a cloud; (x, y) its floor's centre, s its width; drawBack / drawFront around a rider
function a3VimanaBack(x, y, s, t, key = 'vm') {
  boilSeed(key + 'back');
  glow(x, y - s * .6, s * .9, '#FFF0B8', .55);
  for (const sx of [-1, 1]) paint(ribbon([[x + sx * s * .42, y], [x + sx * s * .42, y - s * 1.05]], s * .05, s * .045), { wash: A3.gold, fill: A3.goldDk, fillOp: 40, ink: A3.ink, sw: .8 });
  paint([[x - s * .56, y - s * 1.02], [x - s * .3, y - s * 1.35], [x, y - s * 1.48], [x + s * .3, y - s * 1.35], [x + s * .56, y - s * 1.02]], { wash: A3.gold, fill: A3.goldDk, fillOp: 50, tex: .4, ink: A3.ink, sw: 1, curv: .5 });
  paint(ellPts(x, y - s * 1.52, s * .05, s * .07, 10), { wash: A3.ruby || '#D2283A', ink: A3.ink, sw: .5 });
  inkLine([[x - s * .5, y - s * 1.06], [x + s * .5, y - s * 1.06]], 1.4, A3.goldDk, 'ink', .3);
}
function a3VimanaFront(x, y, s, t, key = 'vm') {
  boilSeed(key + 'front');
  paint(rrPts(x - s * .55, y - s * .08, s * 1.1, s * .2, s * .06), { wash: A3.gold, fill: A3.goldDk, fillOp: 50, tex: .4, ink: A3.ink, sw: 1 });
  for (let i = 0; i < 5; i++) paint(ellPts(x - s * .4 + i * s * .2, y + s * .02, s * .03, s * .03, 8), { wash: '#D2283A', ink: null });
  cloudPuff(x, y + s * .2 + Math.sin(t * 1.6) * 4, s * .55, key + 'cl', 255, '#FFFFFF', '#E6D6C0');
}
// a thought bubble with a pointer at (px, py)
function a3Bubble(x, y, w, h, k, key, px, py) {
  if (k <= 0) return;
  boilSeed(key);
  push(); translate(x, y); scale(k); translate(-x, -y);
  for (const [f, r] of [[.25, 12], [.5, 18]]) paint(ellPts(lerp(px, x, f), lerp(py, y, f), r, r, 10), { wash: '#FFFFFF', ink: A3.ink, sw: 1 });
  paint(ellPts(x, y, w / 2, h / 2, 28), { wash: '#FFFFFF', ink: A3.ink, sw: 1.4 });
  pop();
}
// a crescent moon and a chakra: Shiva and Vishnu as signs
function a3Moon(x, y, s, key = 'moon') {
  boilSeed('mn ' + key);
  paint([[x - s * .2, y - s], [x + s * .5, y - s * .8], [x + s * .95, y - s * .1], [x + s * .7, y + s * .7], [x - s * .1, y + s], [x + s * .3, y + s * .3], [x + s * .4, y - s * .3]], { wash: '#FFF2B8', fill: '#E8C870', fillOp: 40, ink: A3.ink, sw: 1, curv: .5 });
}
function a3Chakra(x, y, s, t, key = 'ck') {
  boilSeed('ckr ' + key);
  push(); translate(x, y); rotate(t * 2);
  paint(starPts(0, 0, s, .78, 12), { wash: A3.gold, ink: A3.ink, sw: 1 });
  paint(ellPts(0, 0, s * .62, s * .62, 18), { wash: '#FFE69A', ink: A3.ink, sw: .8 });
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; inkLine([[0, 0], [Math.cos(a) * s * .6, Math.sin(a) * s * .6]], .8, A3.goldDk, 'inkfine', 0); }
  paint(ellPts(0, 0, s * .15, s * .15, 10), { wash: '#D2283A', ink: null });
  pop();
}
// a parijata flower: five white petals round an orange tube
function a3Parijata(x, y, s, rot, key) {
  boilSeed('pj ' + key);
  push(); translate(x, y); rotate(rot);
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; paint(ellPts(Math.cos(a) * s * .55, Math.sin(a) * s * .55, s * .5, s * .32, 10, 0, a), { wash: '#FFFFFF', ink: A3.ink, sw: .4 }); }
  paint(ellPts(0, 0, s * .2, s * .2, 8), { wash: '#F28A1E', ink: null });
  pop();
}
// falling parijata over the whole frame (world space), from t0
function a3FlowerRain(t, t0, key, n = 18, x0 = 0, x1 = 1080, y0 = 300, y1 = 2000) {
  if (t < t0) return;
  for (let i = 0; i < n; i++) {
    const sp = 260 + 120 * hash(i * 2.2), y = y0 + ((t - t0) * sp + hash(i * 4.4) * (y1 - y0)) % (y1 - y0);
    if (t - t0 < (y - y0) / sp - .01 && (t - t0) * sp < y - y0 - 40) continue;   // only the ones that have fallen that far
    const x = lerp(x0, x1, hash(i * 7.7)) + Math.sin(t * 1.6 + i) * 30;
    a3Parijata(x, y, 14 + 6 * hash(i), t * 1.2 + i, key + i);
  }
}
// an arrow in flight, from (x0, y0) toward (x1, y1) at k 0..1; then bouncing off (bk 0..1)
function a3Arrow(x0, y0, x1, y1, k, bk, key, sc = 1) {
  if (k <= 0) return;
  let x = lerp(x0, x1, Math.min(k, 1)), y = lerp(y0, y1, Math.min(k, 1)), a = Math.atan2(y1 - y0, x1 - x0);
  if (bk > 0) { x = x1 - (x1 - x0) * .25 * bk; y = y1 - 260 * bk + 520 * bk * bk; a += bk * 9; }
  boilSeed('arrow ' + key);
  push(); translate(x, y); rotate(a); scale(sc);
  inkLine([[-90, 0], [10, 0]], 3, '#7A4A2A', 'ink', 0);
  paint([[10, -9], [34, 0], [10, 9]], { wash: '#C9D3DF', ink: A3.ink, sw: .7, curv: 0 });
  paint([[-92, 0], [-74, -10], [-66, 0], [-74, 10]], { wash: '#F2F2F2', ink: A3.ink, sw: .5, curv: 0 });
  pop();
}
// the irumudi: a two-part cloth bundle carried on the head (s = width)
function a3Irumudi(x, y, s, key) {
  boilSeed(key + 'iru');
  paint(ellPts(x - s * .24, y, s * .3, s * .22, 14), { wash: '#E8742A', fill: '#B8501A', fillOp: 40, tex: .4, ink: A3.ink, sw: .7 });
  paint(ellPts(x + s * .24, y, s * .3, s * .22, 14), { wash: '#E8742A', fill: '#B8501A', fillOp: 40, tex: .4, ink: A3.ink, sw: .7 });
  paint(ellPts(x, y - s * .02, s * .1, s * .16, 10), { wash: A3.red, ink: A3.ink, sw: .5 });
}
// a name badge (world space)
function a3Badge(txt, x, y, size, k, col = HSK.orange, key = txt) {
  if (k <= .01) return;
  boilSeed('badge ' + key);
  const w = txt.length * size * .5 + size * 1.2;
  push(); translate(x, y); scale(backOut(clamp(k))); paint(rrPts(-w / 2, -size * .7, w, size * 1.4, size * .7), { wash: col, ink: A3.ink, sw: 1.2 }); pop();
  letter(txt, x, y + size * .05, size, HSK.cream, { ink: false, rot: 0, pop: k * 5, stroke: A3.ink, sw: .15 });
}
// motion arcs round a spinning body (world space)
function a3SpinLines(x, y, r, t, key, ry = .55) {
  boilSeed(key + 'spin');
  for (let i = 0; i < 3; i++) { const a0 = t * 9 + i * TAU / 3, pts = []; for (let j = 0; j <= 9; j++) { const a = a0 - j * .14; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r * ry]); } inkLine(pts, 4, '#FFFFFF', 'ink', .5); }
}
// a shock ring on the ground
function a3Ring(x, y, age, s, key, col = '#FFFFFF') {
  if (age < 0 || age > .6) return;
  const k = age / .6; boilSeed(key + 'ring');
  const P = ellPts(x, y, s * (.3 + k), s * (.3 + k) * .25, 24);
  inkLine([...P, P[0], P[1]], 3 * (1 - k), col, 'ink', .5);
}

// ---------- the extra cast ----------
// Leela: Parvati's rig in a lotus-pink saree, no crown, a white flower in her braid's root; o.horns 0..1 grows a she-
// buffalo's horns on her (the curse, ch. 1); o.divine: freed (ch. 6), in red silk and gold with a crown
const LEELA_PAL = { saree: '#F08AA6', sareeDk: '#C8607E', sareeLt: '#FFC2D2', blouse: '#3E9E8A', blouseDk: '#2A7466', bangle: '#3E9E8A',
  skin: '#F4C4A0', skinDk: '#D89A76', skinLt: '#FFE2CA', lip: '#D0506A', gold: '#F2C230', goldDk: '#B88A1C', goldLt: '#FFE69A' };
const LEELA_DIVINE = { saree: '#C8283A', sareeDk: '#8E1A28', sareeLt: '#F06A78', blouse: '#F2C230', blouseDk: '#C8922A', bangle: '#F2C230' };
function leela(x, y, u, o = {}) {
  const hk = clamp(o.horns || 0), prev = o.behind, div = !!o.divine;
  const horns = (uu, sw) => {
    if (hk <= 0) return;
    boilSeed('leela horns');
    for (const s of [-1, 1]) {
      const P = [[s * 2.3, -20.6], [s * (3.3 + .6 * hk), -20.9 - .2 * hk], [s * (3.9 + 1.0 * hk), -21.6 - .9 * hk], [s * (3.7 + .9 * hk), -22.5 - 1.5 * hk], [s * (3.5 + .5 * hk), -21.7 - .6 * hk], [s * (3.0 + .2 * hk), -21.6], [s * 2.5, -21.6]];
      paint(U(P, uu), { wash: MHS.horn, fill: MHS.hornDk, fillOp: 50, tex: .3, ink: MHS.ink, sw: sw * .6, curv: .5 });
    }
  };
  return parvati(x, y, u, { col: LEELA_PAL.skin, dk: LEELA_PAL.skinDk, lt: LEELA_PAL.skinLt, blush: .35, ...o,
    crown: div ? undefined : (uu, sw) => {   // no mukut: a white flower at the parting, then the horns if any
      boilSeed('leela flower');
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; paint(ellPts((2.3 + Math.cos(a) * .42) * uu, (-21.9 + Math.sin(a) * .42) * uu, .34 * uu, .26 * uu, 8, 0, a), { wash: '#FFFFFF', ink: PRV.ink, sw: sw * .35 }); }
      paint(ellPts(2.3 * uu, -21.9 * uu, .18 * uu, .18 * uu, 8), { wash: '#F2C230', ink: null });
      horns(uu, sw);
    },
    pal: { ...LEELA_PAL, ...(div ? LEELA_DIVINE : {}), ...(o.pal || {}) },
    behind: (uu, sw) => { if (o.glowK) { boilSeed('leela glow ' + (o.boilKey || '')); glow(0, -16 * uu, uu * 14, '#FFF0B8', o.glowK); } if (prev) prev(uu, sw); } });
}
// Dattatreya, young, as a wandering sage: Narad's rig, no veena; saffron, black jata, a rudraksha mala, ash on his brow
const DATTA_PAL = { skin: '#E8B080', skinDk: '#C68A5C', skinLt: '#FAD0A8', ink: '#4A2A18', dhoti: '#E8742A', dhotiDk: '#B8501A', dhotiLt: '#F6A060', border: '#8A2E1A',
  shawl: '#F2994A', shawlDk: '#C46A22', hair: '#2A2230', hairLt: '#4A4052', bead: '#7A4426', beadDk: '#52290F', tulsi: '#7A4426', tilak: '#F6F2EA', red: '#D2283A', flower: '#F2994A' };
function datta(x, y, u, o = {}) {
  const prevHat = o.hat;
  return narada(x, y, u, { veena: false, tilak: false, ...o, pal: { ...DATTA_PAL, ...(o.pal || {}) },
    hat: (uu, sw) => {   // the ash tripundra and a red dot
      boilSeed('datta ash');
      for (const k of [-21.0, -21.4, -21.8]) inkLine(U([[-1.1, k], [0, k - .1], [1.1, k]], uu), sw * 1.2, '#F6F2EA', 'ink', 0);
      paint(ellPts(0, -21.4 * uu, .22 * uu, .22 * uu, 8), { wash: '#D2283A', ink: null });
      if (prevHat) prevHat(uu, sw);
    } });
}
// a Sabarimala pilgrim: Narad's rig in a black mundu and shawl, a mala, the irumudi on his head (k picks a skin)
const PILGRIM_SKINS = [['#C88A5E', '#A06A40', '#E2AA80'], ['#E2AA80', '#BE8458', '#F6C8A0'], ['#A8704A', '#84522E', '#C8906A']];
function pilgrim(x, y, u, k = 0, o = {}) {
  const [sk, dk, lt] = PILGRIM_SKINS[k % 3], prevHat = o.hat;
  return narada(x, y, u, { veena: false, tilak: false, ...o, pal: { skin: sk, skinDk: dk, skinLt: lt, ink: '#2A1E1A', dhoti: A3.black, dhotiDk: '#1A161E', dhotiLt: A3.blackLt, border: '#5A5060',
    shawl: A3.black, shawlDk: '#1A161E', hair: '#1E1A22', hairLt: '#3E3842', bead: '#3E2A1E', beadDk: '#2A1A10', tulsi: '#C8902E', flower: '#2A2630', ...(o.pal || {}) },
    hat: (uu, sw) => {   // sandal paste on the brow, then the irumudi on top
      boilSeed('pilgrim ' + k);
      paint(ellPts(0, -22.3 * uu, .35 * uu, .5 * uu, 8), { wash: '#F2C27A', ink: null });
      paint(ellPts(0, -22.4 * uu, .15 * uu, .18 * uu, 8), { wash: '#D2283A', ink: null });
      if (o.irumudi !== false) a3Irumudi(0, -26.6 * uu, 6.4 * uu, 'pg' + k);
      if (prevHat) prevHat(uu, sw);
    } });
}
