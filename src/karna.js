// karna.js: Karna, Surya's son, and the people of his story, in the Painted style, all on Narad Muni's rig (narada.js)
// or Parvati's (parvati.js), so they stand at one height with Ram, Krishna, Parshurama and Ashwatthama.
// Load after narada.js, parvati.js, parshurama.js (psrQuiver()), ram.js (ramKirita()) and chandraghanta.js (dhanush(),
// baan(), gada()).
//
// karna(x, y, u, o): warm golden skin, a warrior's build (brawn), long black hair falling behind his shoulders, a gold
//   band crown with a sun disc (the king of Anga), a curled moustache, a red tilak, THE KAVACHA (the gold armour he was
//   born with, a sun on its breast) and THE KUNDALAS (gold earrings with rubies), a red dhoti with a gold border, gold
//   armbands, a quiver on his back. Every narada() option works (walk, sit, bow, pray, lean, hx, htilt, handL / handR,
//   eyes, mouth, brow, emote, …) except the veena, the topknot, the uttariya and the mala.
//   His own options:
//     kavacha   (default true) the gold armour; false: a bare chest (after he gave it away, Vana Parva)
//     kundala   (default true) the earrings; glowK 0..1 lights both with a soft sun-glow
//     crown     'band' (default) | false
//     dhanush   0..1 the bow in his left hand (Vijaya), arrow: 1 nocks an arrow
//     quiver    (default true)
//     sun       0..1 Surya's light behind him: a warm glow and slow-turning rays (drawn first, behind him)
//     pal       overrides KRN
//   karnaHead / karnaHand: narada's helpers work as they are (naradaHead, naradaHand, naradaMouth, …).
//
// duryodhana(x, y, u, o): the Kaurava prince: wheat skin, brawn, a tall gold kirita (ramKirita), a thin moustache, a
//   violet dhoti with a gold border, a maroon uttariya, gold beads; gada 'hand' (in his right hand, resting on the
//   ground) | 'shoulder' | false. Every narada() option works.
// kunti(x, y, u, o): Kunti (Pritha) on Parvati's rig: a widow's cream saree with a thin border, a cream odhni over her
//   head, grey in her hair, no sindoor, white bangles. Every parvati() option works.
// kripa(x, y, u, o): Kripacharya, the elder teacher: narada() with NRD_SAGE, a white beard, no veena.
const KRN = {
  skin: '#EDB67A', skinDk: '#C68650', skinLt: '#FFDCA6', ink: '#3A1E1A',
  dhoti: '#B02A30', dhotiDk: '#7E1A22', dhotiLt: '#D8504E', border: '#F2C230',
  shawl: '#F4E6CC', shawlDk: '#D2BE98', hair: '#1E1620', hairLt: '#463A4A', bead: '#E8B43A', beadDk: '#B07A1C', tulsi: '#E8B43A',
  gold: '#F2C230', goldDk: '#B8861C', goldLt: '#FFE8A0', ruby: '#D2283A', rubyLt: '#FF8A8A',
  wood: '#7A4A2A', woodDk: '#4E2C14', quiver: '#5A2A1E', quiverDk: '#3A1810', feather: '#F2E2C0',
  white: '#FFF8EC', iris: '#22140F', lip: '#9A4248', mouth: '#4A1820', tilak: '#FFF6E6', red: '#D9302E', sunRay: '#FFD27A',
};

// the long locks behind his head and shoulders, in head space (drawn under the head)
function karnaLocks(u, sw, o, C) {
  const P = pts => U(pts, u), INK = C.ink;
  paint(ellPts(0, -21.2 * u, 3.5 * u, 3.0 * u, 24), { wash: C.hair, ink: INK, sw: sw * .7 });
  for (const s of [-1, 1]) for (const j of [0, 1]) {
    const w = Math.sin(T * 1.6 + s * 1.3 + j * 2) * .1, x0 = s * (2.4 + j * .7);
    const pts = [[x0, -22.2], [s * (3.5 + j * .5), -20.2], [s * (3.9 + j * .55) + w, -17.8], [s * (3.8 + j * .5) + w * 1.6, -15.4]];
    paint(ribbon(P(pts), (1.3 - j * .2) * u, .45 * u), { wash: C.hair, ink: INK, sw: sw * .6 });
    inkLine(P(pts.slice(1, 3).map(([a, b]) => [a - s * .25, b])), sw * .4, C.hairLt, 'inkfine', .5);
  }
}
// the crown band, the kundalas and the tilak, in narada()'s head space (head centre (0, -20.6), 3.2 × 3.05)
function karnaHead(u, sw, o, C) {
  const P = pts => U(pts, u), INK = C.ink, hx = clamp(o.hx || 0, -1, 1);
  if (o.kundala !== false) {
    boilSeed(`karna ${o.boilKey ?? ''} kundala`);
    const g = clamp(o.glowK ?? .5);
    for (const s of [-1, 1]) {
      const kx = s * 3.3 * u, ky = -18.35 * u, sway = Math.sin(T * 2.2 + s) * .05;
      if (g > 0) glow(kx, ky, 1.9 * u, '#FFC24A', 120 * g);
      push(); translate(kx, ky - .55 * u); rotate(sway); translate(-kx, -ky + .55 * u);
      inkLine([[kx, ky - .75 * u], [kx, ky - .5 * u]], sw * .6, C.goldDk, 'inkfine', 0);
      paint(ellPts(kx, ky, .62 * u, .62 * u, 16), { wash: C.gold, fill: C.goldDk, fillOp: 50, tex: .4, ink: INK, sw: sw * .5 });
      paint(ellPts(kx, ky, .3 * u, .3 * u, 10), { wash: C.ruby, ink: INK, sw: sw * .3 });
      paint(ellPts(kx - .1 * u, ky - .1 * u, .09 * u, .09 * u, 6), { wash: C.rubyLt, ink: null });
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; paint(ellPts(kx + Math.cos(a) * .47 * u, ky + Math.sin(a) * .47 * u, .07 * u, .07 * u, 6), { wash: C.goldLt, ink: null }); }
      pop();
    }
  }
  if (o.crown !== false) {
    boilSeed(`karna ${o.boilKey ?? ''} crown`);
    push(); translate(0, -.3 * u);
    paint(P([[-3.15, -22.2], [-3.1, -23.3], [-2.2, -23.15], [-1.5, -24.0], [-.8, -23.5], [0, -24.9], [.8, -23.5], [1.5, -24.0], [2.2, -23.15], [3.1, -23.3], [3.15, -22.2], [0, -22.6]]),
      { wash: C.gold, fill: C.goldDk, fillOp: 55, bleed: .08, tex: .5, ink: INK, sw: sw * .75, curv: .1 });
    paint(P([[-3.2, -22.85], [3.2, -22.85], [3.15, -22.1], [0, -22.5], [-3.15, -22.1]]), { wash: C.goldDk, ink: INK, sw: sw * .55, curv: .2 });
    const sx = 0, sy = -23.35;   // the sun disc, his father's mark
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + T * .3; inkLine([[(sx + Math.cos(a) * .55) * u, (sy + Math.sin(a) * .55) * u], [(sx + Math.cos(a) * .85) * u, (sy + Math.sin(a) * .85) * u]], sw * .5, C.goldLt, 'inkfine', 0); }
    paint(ellPts(sx * u, sy * u, .5 * u, .5 * u, 14), { wash: C.ruby, fill: '#A01E2A', fillOp: 60, ink: INK, sw: sw * .4 });
    paint(ellPts((sx - .14) * u, (sy - .14) * u, .14 * u, .14 * u, 8), { wash: C.rubyLt, ink: null });
    pop();
  }
  push(); translate(hx * .8 * u, 0);   // the tilak: a red flame on the brow
  boilSeed(`karna ${o.boilKey ?? ''} tilak`);
  paint(P([[0, -22.05], [.2, -21.6], [0, -21.05], [-.2, -21.6]]), { wash: C.red, ink: null, curv: .4 });
  pop();
}
// the kavacha, over narada()'s torso (chest -16.9..-12): a gold breastplate with a sun on it, worn as skin
function karnaChest(u, sw, o, C) {
  const P = pts => U(pts, u), INK = C.ink;
  if (o.kavacha === false) {
    for (const s of [-1, 1]) inkLine(P([[s * 2.55, -15.15], [s * 1.5, -14.55], [s * .3, -14.85]]), sw * .55, C.skinDk, 'inkfine', .5);
    return;
  }
  boilSeed(`karna ${o.boilKey ?? ''} kavacha`);
  const plate = P([[-3.2, -16.7], [-1.3, -17.0], [0, -16.6], [1.3, -17.0], [3.2, -16.7], [3.45, -14.6], [3.2, -12.5], [0, -12.1], [-3.2, -12.5], [-3.45, -14.6]]);
  paint(plate, { wash: C.gold, fill: C.goldDk, fillOp: 70, bleed: .06, tex: .5, ink: INK, sw: sw * .85, curv: .2 });
  for (const s of [-1, 1]) paint(ellPts(s * 1.55 * u, -15.4 * u, 1.15 * u, .8 * u, 12), { fill: C.goldLt, fillOp: 110, bleed: .2, tex: .5, ink: null });
  for (const yy of [-13.4, -12.8]) inkLine(P([[-3.0, yy], [0, yy + .25], [3.0, yy]]), sw * .45, C.goldDk, 'inkfine', .4);
  inkLine(P([[-3.2, -16.65], [-1.3, -16.95], [0, -16.55], [1.3, -16.95], [3.2, -16.65]]), sw * 1.3, C.goldDk, 'ink', .4);
  const sx = 0, sy = -14.75, rot = T * .25;   // the sun on the breast
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + rot; paint(P([[sx + Math.cos(a - .12) * .75, sy + Math.sin(a - .12) * .75], [sx + Math.cos(a) * 1.25, sy + Math.sin(a) * 1.25], [sx + Math.cos(a + .12) * .75, sy + Math.sin(a + .12) * .75]]), { wash: C.goldLt, ink: INK, sw: sw * .25 }); }
  paint(ellPts(sx * u, sy * u, .72 * u, .72 * u, 16), { wash: C.ruby, fill: '#A01E2A', fillOp: 60, tex: .4, ink: INK, sw: sw * .45 });
  paint(ellPts((sx - .2) * u, (sy - .2) * u, .2 * u, .2 * u, 8), { wash: C.rubyLt, washOp: 200, ink: null });
}
// Surya's light behind him (world space, drawn before him)
function karnaSun(x, y, u, o, k) {
  const [hx, hy] = naradaHead(x, y, u, o), C = { ...KRN, ...(o.pal || {}) };
  boilSeed(`karna ${o.boilKey ?? ''} sun`);
  glow(hx, hy + 7 * u, 17 * u * (.94 + .06 * Math.sin(T * 3)), '#FF9A3A', 110 * k);
  glow(hx, hy, 8 * u, '#FFE29A', 120 * k);
  const n = 14, r0 = 4.2 * u, r1 = 11 * u * (.9 + .1 * Math.sin(T * 2));
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + T * .12, w = .07;
    paint([[hx + Math.cos(a - w) * r0, hy + Math.sin(a - w) * r0], [hx + Math.cos(a) * r1 * (i % 2 ? .75 : 1), hy + Math.sin(a) * r1 * (i % 2 ? .75 : 1)], [hx + Math.cos(a + w) * r0, hy + Math.sin(a + w) * r0]], { wash: C.sunRay, washOp: 110 * k, ink: null });
  }
}

function karna(x, y, u, o = {}) {
  const C = { ...KRN, ...(o.pal || {}) };
  if (o.sun) karnaSun(x, y, u, o, clamp(o.sun));
  const q = { veena: false, topknot: false, shawl: false, mala: false, tilak: false, brawn: 1, moustache: C.hair, ...o,
    pal: C, col: C.skin, dk: C.skinDk, lt: C.skinLt };   // his own skin always
  q.headBehind = (uu, sw) => { karnaLocks(uu, sw, o, C); if (o.headBehind) o.headBehind(uu, sw); };
  q.hat = (uu, sw) => { karnaHead(uu, sw, o, C); if (o.hat) o.hat(uu, sw); };
  q.chest = (uu, sw) => { karnaChest(uu, sw, o, C); if (o.chest) o.chest(uu, sw); };
  q.behind = (uu, sw) => { if (o.quiver !== false && !o.sit) psrQuiver(uu, sw, C); if (o.behind) o.behind(uu, sw); };
  const bw = clamp(o.dhanush || 0);
  if (bw > 0) {
    q.handL = o.handL || [-4.6, -12.6]; q.bendL = o.bendL ?? .9;
    q.armL = (uu, sw) => {
      push(); scale(bw * 1.25); dhanush(uu, sw, 0, C.ink); if (o.arrow) baan(uu * .9, sw, -Math.PI / 2, C.ink); pop();
      if (o.armL) o.armL(uu, sw);
    };
  }
  for (const k of ['kavacha', 'kundala', 'glowK', 'crown', 'dhanush', 'arrow', 'quiver', 'sun']) delete q[k];
  return narada(x, y, u, q);
}

// Duryodhana: the eldest Kaurava, on the same rig
const DRY = {
  skin: '#D8A070', skinDk: '#B07848', skinLt: '#F2C49A', ink: '#2A1A2A',
  dhoti: '#5A3E92', dhotiDk: '#3E2A6E', dhotiLt: '#8A6EC0', border: '#F2C230',
  shawl: '#9A2A3E', shawlDk: '#6E1A2C', hair: '#1A141E', hairLt: '#3E3446', bead: '#E8B43A', beadDk: '#B07A1C', tulsi: '#F2C230',
  gold: '#F2C230', goldDk: '#B8861C', goldLt: '#FFE8A0', gem: '#2E9C6A', gem2: '#D2283A', pearl: '#FFF6E8',
  iris: '#1A1014', lip: '#9A4248', mouth: '#4A1820', white: '#FFF8EC', tilak: '#FFF6E6', red: '#D9302E',
};
function duryodhana(x, y, u, o = {}) {
  const C = { ...DRY, ...(o.pal || {}) };
  const q = { veena: false, topknot: false, tilak: false, brawn: 1, moustache: C.hair, ...o, pal: C, col: C.skin, dk: C.skinDk, lt: C.skinLt };
  q.hat = (uu, sw) => { ramKirita(uu, sw, { ...o, crown: 'kirita' }, C); if (o.hat) o.hat(uu, sw); };
  if (o.gada === 'hand') {   // in his right hand (screen left when unflipped), its head resting on the ground
    q.handL = o.handL || [-4.4, -11.4]; q.bendL = o.bendL ?? .8;
    q.armL = (uu, sw) => { push(); scale(1.05); gada(uu, sw, Math.PI, C.ink); pop(); paint(ellPts(0, 0, .82 * uu, .72 * uu, 14), { wash: C.skin, ink: C.ink, sw: sw * .7 }); if (o.armL) o.armL(uu, sw); };
  } else if (o.gada === 'shoulder') {
    q.handL = o.handL || [-4.0, -14.2]; q.bendL = o.bendL ?? 1.0;
    q.armL = (uu, sw) => { push(); scale(1.05); gada(uu, sw, -.45, C.ink); pop(); paint(ellPts(0, 0, .82 * uu, .72 * uu, 14), { wash: C.skin, ink: C.ink, sw: sw * .7 }); if (o.armL) o.armL(uu, sw); };
  }
  delete q.gada;
  return narada(x, y, u, q);
}

// Kunti, on Parvati's rig
const KUNTI_PAL = { skin: '#E8B48A', skinDk: '#C88A62', skinLt: '#FAD2AE', saree: '#F4EEE0', sareeDk: '#D2C6AE', sareeLt: '#FFFFFF',
  blouse: '#C8B490', blouseDk: '#A08E6A', hair: '#3A3238', hairLt: '#A49CA4', sindoor: '#3A3238', bangle: '#FFF8EC', veil: '#F4EEE0', veilDk: '#D2C6AE',
  gold: '#C8A060', goldDk: '#9A7A40', goldLt: '#E8D0A0', lip: '#B86A6A' };
const KUNTI_SKIN = { col: KUNTI_PAL.skin, dk: KUNTI_PAL.skinDk, lt: KUNTI_PAL.skinLt };
function kunti(x, y, u, o = {}) { return parvati(x, y, u, { crown: false, veil: 1, ...KUNTI_SKIN, ...o, pal: { ...KUNTI_PAL, ...(o.pal || {}) } }); }

// Kripacharya, the elder teacher
function kripa(x, y, u, o = {}) { return narada(x, y, u, { veena: false, beard: NRD_SAGE.hair, ...o, pal: { ...NRD_SAGE, ...(o.pal || {}) }, col: NRD_SAGE.skin, dk: NRD_SAGE.skinDk, lt: NRD_SAGE.skinLt }); }

// Model sheet: studio.html?loop=karna, or node render.mjs --loop=karna --sheet=0.5 --cols=1 --w=1080
(() => {
  LOOPS.karna = t => {
    paint(rectPts(-40, -40, W + 80, H + 80), { wash: '#2A2440', ink: null });
    karna(220, 860, 20, { seed: 1, mouth: 'smile', sun: 1 });
    karna(560, 860, 20, { seed: 2, eyes: 'angry', mouth: 'flat', dhanush: 1, arrow: 1, glowK: 1 });
    karna(890, 860, 20, { seed: 3, eyes: 'closed', mouth: 'smile', pray: 1, bow: .3 });
    duryodhana(220, 1500, 20, { seed: 4, mouth: 'smug', eyes: 'smug', gada: 'shoulder' });
    kunti(560, 1500, 22, { seed: 5, eyes: 'closed', mouth: 'frown', pray: 1 });
    kripa(890, 1500, 20, { seed: 6, mouth: 'open', handR: [5.2, -19] });
    karna(280, 1880, 13, { seed: 7, kavacha: false, kundala: false, eyes: 'wide', mouth: 'O' });
    duryodhana(780, 1880, 13, { seed: 8, gada: 'hand', mouth: 'grin', eyes: 'happy' });
  };
  LOOPS.karna.len = 4;
})();
