// vahana27.js: "New Year photo! Everybody smile!" The vahanas line up with gold number balloons, and the year reads 2072.
// Lakshmi's owl (2), Nandi (0), Mooshak (7) and Shani's crow (2) on a temple terrace on New Year's night. The owl turns
// her head right round and sees it; the crow and Mooshak swap; Mooshak's balloon carries him off; Nandi, without looking,
// catches him with his tail and sets him down: 2027. Bappa photobombs. A greeting, 20 s, no card. Painted, foley + groove.
// Times below are shared with tools/vahana27_sfx.mjs.
(() => {
  const OWLC = 2.5, TURN = 3.3, TURN2 = 4.25, WAIT = 4.5, PAN = 5.9, SAYS = 6.0, MSK = 7.5, GULP = 8.3, WIDE = 8.9,
    CROW = 9.0, LANDC = 10.0, RUN = 9.15, LEAP = 9.75, UHOH = 10.3, GRAB = 11.5, PULL = 12.1, DOWN = 12.9, GLINT = 13.3,
    SNAP = 14.2, HNY = 14.3, BAPPA = 14.7, BLAND = 15.3, SEND = 16.1, END = 20;
  const GOLDT = '#FFD45A';
  const inW = (t, a, b) => t >= a && t < b;
  const mixO = (a, b, k) => lerp(a, b, ease(k));

  // ---- the line-up (world = screen at zoom 1)
  const DY = 850, DH = 262, DX = [180, 420, 660, 900];   // the four balloon places
  const OX = 168, OY = 1362, OU = 23;                   // the owl
  const NX = 585, NY = 1330, NU = 23.5;                     // Nandi, facing left
  const MX = 690, MY = 1402, MU = 18;                     // Mooshak's first place
  const PX = 902, PTOP = 1262, PBOT = 1385;               // the matka the crow stands on
  const CS = 22, CX0 = 902, CY0 = PTOP - 3 * CS;          // the crow (middle of the body)
  const CX1 = 668, CY1 = NY - 8.45 * NU - 3 * CS;         // the crow on Nandi's back
  const BX = 436, BY = 1500, BU = 17;                   // Bappa

  // ---- the set: a temple terrace on New Year's night
  const S = { top: '#171B47', mid: '#2C2C6B', low: '#5B3F86', hor: '#B5668C', far: '#241F4F', farLt: '#FFC765', wall: '#9C5F6B', wallDk: '#6E3F55', cap: '#C98A82', jali: '#4E2F4B',
    floor: '#7A4A56', floorDk: '#57344A', line: '#4A2B40', mari: '#F39A2E', mari2: '#FFD04E', leaf: '#5E9A6A', bulb: ['#FFD45A', '#FF9A4A', '#FFE7A0', '#FF8FA0'], pot: '#C4673A', potDk: '#8E4324', potLt: '#E8925C' };
  function shikhara(x, y, w, h, key) {
    boilSeed('shikhara ' + key);
    const P = [[-.5, 0], [-.47, -.3], [-.38, -.6], [-.24, -.82], [-.1, -.93], [.1, -.93], [.24, -.82], [.38, -.6], [.47, -.3], [.5, 0]].map(([a, b]) => [x + a * w, y + b * h]);
    paint(P, { wash: S.far, ink: null });
    for (const k of [-.22, 0, .22]) inkLine([[x + k * w, y], [x + k * w * .9, y - h * .5], [x + k * w * .35, y - h * .88]], 1.4, '#3B3270', 'inkfine', .5);
    paint(ellPts(x, y - h * .94, w * .13, h * .025, 12), { wash: S.far, ink: null });
    paint([[x - w * .035, y - h * .95], [x + w * .035, y - h * .95], [x, y - h * 1.05]], { wash: '#E8B23C', ink: null });
  }
  function set(t) {
    boilSeed('sky');
    const SK = [[0, S.top], [.45, '#22265A'], [.66, S.mid], [.84, S.low], [1, '#A65C92']];
    paint(rectPts(-500, -500, W + 1000, 700), { wash: S.top, ink: null });
    for (let i = 0; i < 22; i++) { const k = i / 21; let j = 0; while (j < SK.length - 2 && k > SK[j + 1][0]) j++; paint(rectPts(-500, 190 + i * 40, W + 1000, 46, 2), { wash: mixCol(SK[j][1], SK[j + 1][1], (k - SK[j][0]) / (SK[j + 1][0] - SK[j][0])), ink: null }); }
    boilSeed('stars');
    for (let i = 0; i < 26; i++) { const x = hash(i * 3.1) * 1500 - 210, y = hash(i * 5.7) * 820 - 60, r = 1.8 + 2.4 * hash(i * 1.9) * (.7 + .3 * Math.sin(t * 2 + i)); paint(ellPts(x, y, r, r, 6), { wash: '#FFF1C8', ink: null }); }
    if (t > SNAP) fireworks(t);
    shikhara(60, 1060, 230, 430, 'a'); shikhara(560, 1060, 170, 250, 'b'); shikhara(1010, 1060, 260, 500, 'c');
    boilSeed('windows');
    for (const [x, y] of [[40, 950], [84, 950], [560, 985], [985, 930], [1034, 930], [1010, 850]]) { glow(x, y, 30, S.farLt, .5); paint(rrPts(x - 6, y - 11, 12, 22, 5), { wash: S.farLt, ink: null }); }
    // the parapet
    boilSeed('wall');
    paint(rectPts(-500, 1052, W + 1000, 250), { wash: S.wall, fill: S.wallDk, fillOp: 70, bleed: .04, tex: .6, border: .3, ink: null });
    for (let i = 0; i < 13; i++) {
      const x = -260 + i * 126;
      paint([[x, 1262], [x, 1168], [x + 14, 1132], [x + 42, 1108], [x + 70, 1132], [x + 84, 1168], [x + 84, 1262]], { wash: S.jali, washOp: 150, ink: null, curv: .2 });
    }
    paint(rectPts(-500, 1036, W + 1000, 34), { wash: S.cap, ink: PAL.ink, sw: 1.6 });
    // the floor
    boilSeed('floor');
    paint(rectPts(-500, 1286, W + 1000, 1300), { wash: S.floor, fill: S.floorDk, fillOp: 60, bleed: .04, tex: .6, border: .3, ink: null });
    paint(rectPts(-500, 1280, W + 1000, 14), { wash: S.wallDk, ink: null });
    for (const y of [1365, 1480, 1650, 1880]) inkLine([[-400, y], [540, y + 3], [W + 400, y]], 2, S.line, 'inkfine', 0);
    for (let i = -7; i < 8; i++) inkLine([[540 + i * 150, 1294], [540 + i * 330, 2200]], 2, S.line, 'inkfine', 0);
    glow(540, 1420, 620, '#FFB45A', .22);
    // the foreground: a rangoli and a row of diyas
    boilSeed('rangoli');
    const R0 = [540, 1665], el = (k, c, op) => paint(ellPts(R0[0], R0[1], 430 * k, 128 * k, 44), { wash: c, washOp: op, ink: null });
    for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; paint(ellPts(R0[0] + Math.cos(a) * 440, R0[1] + Math.sin(a) * 131, 40, 17, 12, 0, a), { wash: i % 2 ? '#F39A2E' : '#F25C8A', ink: null }); }
    el(.93, '#FFF1DC', 255); el(.87, '#8E4BB0', 255); el(.68, '#FFD04E', 255); el(.62, '#E2476E', 255);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; paint(ellPts(R0[0] + Math.cos(a) * 332, R0[1] + Math.sin(a) * 99, 34, 13, 12, 0, a), { wash: '#FFF1DC', ink: null }); paint(ellPts(R0[0] + Math.cos(a + .26) * 185, R0[1] + Math.sin(a + .26) * 55, 52, 15, 12, 0, Math.atan2(Math.sin(a + .26) * .3, Math.cos(a + .26))), { wash: '#FFD9A0', ink: null }); }
    el(.24, '#2FA79A', 255); el(.13, '#FFF1DC', 255);
    for (let i = 0; i < 9; i++) diya(22 + i * 130, 1850 - 26 * Math.sin(i / 8 * Math.PI), 27, i);
    // a marigold toran and bulbs, high over them
    boilSeed('bulbs');
    const sag = x => 330 + 74 * Math.abs(Math.sin((x + 90) / 420 * Math.PI));
    inkLine(Array.from({ length: 22 }, (_, i) => { const x = -240 + i * 74; return [x, sag(x)]; }), 2, '#120F2C', 'inkfine', .3);
    for (let i = 0; i < 20; i++) { const x = -200 + i * 74, y = sag(x) + 14, c = S.bulb[i % 4], on = .65 + .35 * Math.sin(t * 3 + i * 1.7); glow(x, y, 50, c, .5 * on); paint(ellPts(x, y, 9, 12, 8), { wash: c, ink: PAL.ink, sw: .8 }); }
    boilSeed('toran');
    for (let i = 0; i < 60; i++) paint(ellPts(-120 + i * 23, 234 + 3 * Math.sin(i * .9), 13, 12, 8, 1.2), { wash: i % 3 === 2 ? S.mari2 : S.mari, ink: null });
    for (let j = 0; j < 9; j++) { const x = -60 + j * 150, n = 4 + (j % 2) * 2, sw = 4 * Math.sin(t * 1.2 + j); for (let i = 0; i < n; i++) paint(ellPts(x + sw * i / n, 250 + i * 23, 12, 11, 8, 1.2), { wash: i % 3 === 2 ? S.mari2 : S.mari, ink: null }); paint(ellPts(x + sw, 250 + n * 23 - 4, 7, 11, 6), { wash: S.leaf, ink: null }); }
  }
  function diya(x, y, s, i) {
    boilSeed('diya ' + i); glow(x, y - s, s * 4, '#FF9A3A', .55);
    paint([[x - s, y - s * .55], [x + s, y - s * .55], [x + s * .75, y - s * .15], [x + s * .4, y], [x - s * .4, y], [x - s * .75, y - s * .15]], { wash: '#B85A32', ink: PAL.ink, sw: 1.1, curv: .3 });
    const h = s * (1.35 + .2 * Math.sin(T * 9 + i * 2)), fy = y - s * .5, lean = Math.sin(T * 6 + i) * s * .1;
    paint([[x - s * .3, fy], [x - s * .24, fy - h * .45], [x + lean, fy - h], [x + s * .24, fy - h * .45], [x + s * .3, fy]], { wash: '#FFC23A', ink: null, curv: .6 });
    paint(ellPts(x, fy - h * .28, s * .13, h * .26, 8), { wash: '#FFF6D0', ink: null });
  }
  function fireworks(t) {
    for (const [dt, x, y, r, c] of [[.05, 250, 640, 210, '#FF7A9A'], [.45, 820, 560, 240, '#FFD45A'], [.95, 520, 470, 200, '#7FE0D0'], [1.5, 130, 430, 190, '#FFB05A'], [2.0, 900, 700, 210, '#C69AFF'],
      [2.6, 330, 560, 220, '#FFD45A'], [3.2, 760, 420, 210, '#FF7A9A'], [3.8, 170, 690, 200, '#7FE0D0'], [4.3, 880, 540, 220, '#FFB05A'], [4.9, 480, 480, 210, '#FFD45A']])
      firework(x, y, r, t - SNAP - dt, c, { key: dt * 10, n: 14 });
  }
  function matka() {
    boilSeed('matka');
    paint(ellPts(PX, PBOT + 4, 74, 13, 20), { fill: PAL.ink, fillOp: 90, bleed: .2, tex: .3, border: .1, ink: null });
    // upside down: the mouth on the floor, the round base up, flat enough to stand on
    paint([[PX - 40, PBOT], [PX - 46, PBOT - 16], [PX - 62, PBOT - 46], [PX - 60, PBOT - 84], [PX - 38, PTOP + 6], [PX, PTOP], [PX + 38, PTOP + 6], [PX + 60, PBOT - 84], [PX + 62, PBOT - 46], [PX + 46, PBOT - 16], [PX + 40, PBOT]], { wash: S.pot, fill: S.potDk, fillOp: 70, tex: .5, ink: PAL.ink, sw: 1.5, curv: .4 });
    inkLine([[PX - 48, PBOT - 62], [PX, PBOT - 56], [PX + 48, PBOT - 62]], 2.2, '#F3DCC0', 'ink', .5);
    for (let i = -2; i <= 2; i++) paint(ellPts(PX + i * 24, PBOT - 42 + Math.abs(i) * -1.5, 4, 4, 8), { wash: '#F3DCC0', ink: null });
    paint(ellPts(PX - 30, PBOT - 90, 7, 15, 10, 0, .5), { wash: S.potLt, ink: null });
  }

  // ---- where Mooshak's feet are: run, leap, up and away, caught, pulled down onto the matka
  function mskFeet(t) {
    if (t < RUN) return [MX, MY];
    if (t < LEAP) return [lerp(MX, 800, ease(seg(t, RUN, LEAP))), MY - Math.abs(Math.sin(seg(t, RUN, LEAP) * Math.PI * 4)) * 10];
    const top = [892, 1010];
    if (t < GRAB) { const k = seg(t, LEAP, GRAB), up = Math.sin(k * Math.PI / 2); return [lerp(800, top[0], ease(k)) + Math.sin((t - LEAP) * 3) * 10 * k, lerp(MY, top[1], up)]; }
    const held = [top[0], top[1] - 14 * Math.exp(-(t - GRAB) * 4) * Math.cos((t - GRAB) * 22)];
    if (t < PULL) return held;
    const k = seg(t, PULL, DOWN); return [lerp(top[0], PX, ease(k)), lerp(top[1], PTOP + 3, k * k * (1.2 - .2 * k))];
  }
  function crowAt(t) {
    if (t < CROW) return [CX0, CY0];
    const k = ease(seg(t, CROW, LANDC)); return arcPt([CX0, CY0], [CX1, CY1], 70, k);
  }
  function mskOpts(t) {
    const [fx, fy] = mskFeet(t), air = t > LEAP && t < DOWN, gy = fx > PX - 75 && t > GRAB ? PTOP + 3 : MY;
    const o = { boilKey: 'msk', eyes: 'happy', mouth: 'smile', aR: 1.05, aL: -.7, tail: .2 + Math.sin(t * 1.5) * .15 };
    if (inW(t, MSK - .3, MSK + .35)) Object.assign(o, { eyes: 'normal', mouth: 'smile', lookX: -.6, lookY: -.4 });
    if (inW(t, MSK + .35, GULP)) Object.assign(o, { eyes: 'normal', lookX: .2, lookY: -1, mouth: 'flat', emote: '?', emoteK: seg(t, MSK + .4, MSK + .6) * (1 - seg(t, GULP - .15, GULP)), emoteAge: t - MSK });
    if (inW(t, GULP, RUN)) Object.assign(o, { eyes: 'wide', mouth: 'O', sq: take(t, GULP + .1, .5).sq, emote: '!', emoteK: seg(t, GULP, GULP + .15), emoteAge: t - GULP });
    if (inW(t, RUN, LEAP)) Object.assign(o, { eyes: 'determined', mouth: 'flat', rot: .14 });
    if (air) Object.assign(o, { eyes: t < UHOH ? 'determined' : t < GRAB ? 'scared' : t < PULL ? 'wide' : 'squeeze', mouth: t < UHOH ? 'smile' : t < PULL ? 'wail' : 'wobble', aR: 1.35, aL: t < UHOH ? -.3 : .2 + .9 * Math.sin(t * 17), rot: -.1 + .1 * Math.sin(t * 4), sq: -.07 });
    if (t >= DOWN) { const sq = .24 * Math.exp(-7 * (t - DOWN)) * Math.cos(18 * (t - DOWN)); Object.assign(o, { eyes: t < DOWN + .45 ? 'x' : t < SNAP - .5 ? 'normal' : 'happy', mouth: t < DOWN + .45 ? 'wobble' : 'grin', sq, lookX: -.3, lookY: -.6, aL: t > SNAP - .4 ? .9 : -.5 }); }
    o.dy = (fy - gy) / MU;
    return [fx, gy, o];
  }
  const mskHand = (x, y, o) => { const a = o.aR, px = (1.5 + Math.cos(a) * 1.4) * MU, py = (-2.7 - Math.sin(a) * 1.4) * MU, r = o.rot || 0; return [x + px * Math.cos(r) - py * Math.sin(r), y + o.dy * MU + px * Math.sin(r) + py * Math.cos(r)]; };

  function owlOpts(t) {
    const o = { boilKey: 'owl', eyes: 'happy', mouth: 'smile', wingR: [3.5, -6.6], wingShapeR: 'hold', blush: .5, sq: .008 * Math.sin(t * 2.2) };
    if (t > OWLC - .1) Object.assign(o, { eyes: 'normal', mouth: 'flat', blush: 0, hx: ease(seg(t, OWLC, OWLC + .3)) * .9, lookX: .6 * seg(t, OWLC, OWLC + .3), lookY: -.5 });
    if (t > TURN) { o.hturn = -ease(seg(t, TURN, TURN2)); o.hx = .9 * (1 - ease(seg(t, TURN, TURN + .3))); o.spin = Math.sin(Math.PI * seg(t, TURN, TURN2)); o.lookX = 0; o.lookY = 0; }
    if (t > TURN2) { const tk = take(t, WAIT, .5); Object.assign(o, { eyes: 'wide', mouth: 'flat', hturn: 0, puff: backOut(seg(t, WAIT, WAIT + .2)) * (1 - ease(seg(t, WAIT + 1, WAIT + 1.5))), sq: tk.sq }); }
    if (t > MSK - .6) Object.assign(o, { eyes: 'side', hx: .7, lookX: 1, lookY: 0, wingL: undefined });
    if (t > CROW) Object.assign(o, { eyes: 'normal', lookX: .8, lookY: t > LEAP ? -.8 : -.2, mouth: t > UHOH && t < DOWN ? 'O' : 'flat', hx: .7 });
    if (t > DOWN + .3) Object.assign(o, { hx: lerp(.7, 0, ease(seg(t, DOWN + .3, DOWN + .7))), eyes: 'happy', mouth: 'smile', blush: .6 });
    if (t > SNAP) { const k = easeOut(seg(t, HNY, HNY + .3)); o.wingL = [lerp(-3.05, -4.6, k), lerp(-2, -10.4 + .25 * Math.sin(t * 6), k)]; o.wingShapeL = 'open'; o.mouth = 'grin'; }
    return o;
  }
  function nandiOpts(t) {
    const o = { boilKey: 'nan', flip: true, eyes: 'happy', seed: 2.2, nod: .03 * Math.sin(t * 1.3), ear: .25 * Math.max(0, Math.sin(t * 1.1)) ** 8 };
    if (t > PAN - .2) Object.assign(o, { eyes: 'normal', lookX: -.2, lookY: -1, nod: -.1 * seg(t, PAN - .2, PAN + .3) });
    if (t > WIDE) Object.assign(o, { nod: 0, lookX: -.9, lookY: t > LEAP ? -.7 : .1 });
    if (t > UHOH + .3) { const k = seg(t, UHOH + .3, UHOH + .6); Object.assign(o, { eyes: 'closed', lookY: 0, nod: .08 * k }); }   // eyes shut: he doesn't even look
    o.ear += .5 * (spring(t, LANDC, 7, 20) + spring(t, GRAB - .25, 7, 20));
    o.sq = .03 * spring(t, LANDC, 9, 22);
    if (t > DOWN + .5) o.eyes = 'happy';
    return o;
  }
  // his tail's reach: whips out at GRAB, holds Mooshak round the middle from then on
  function tailTo(t) {
    if (t < GRAB - .22) return null;
    const [fx, fy] = mskFeet(t), tgt = [fx + 6, fy - 2.1 * MU], k = easeOut(seg(t, GRAB - .22, GRAB)), b = [NX + 6.1 * NU, NY - 7.5 * NU];
    const tip = [lerp(b[0] + 30, tgt[0], k), lerp(b[1] + 90, tgt[1], k)], bow = t < GRAB ? 60 * (1 - k) + 24 : 24 * (1 - .6 * seg(t, GRAB, PULL));
    const toL = p => [-(p[0] - NX) / NU, (p[1] - NY) / NU];
    return { pts: [[lerp(b[0], tip[0], .35), lerp(b[1], tip[1], .3) + bow], [lerp(b[0], tip[0], .72), lerp(b[1], tip[1], .74) + bow * .6], tip].map(toL), held: t >= GRAB, at: [fx, fy] };
  }

  // ---- the balloons: [digit, x, y, rot]
  function balloons(t) {
    const sway = i => [Math.sin(t * 1.1 + i * 1.6) * 5, Math.sin(t * .9 + i * 2.1) * 5, .03 * Math.sin(t * 1.1 + i * 1.6)];
    const B = [[2, DX[0]], [0, DX[1]], [7, DX[2]], [2, DX[3]]].map(([d, x], i) => { const [a, b, r] = sway(i); return [d, x + a, DY + b, r]; });
    if (t > CROW) { const k = ease(seg(t, CROW + .12, LANDC + .25)); B[3][1] = lerp(B[3][1], DX[2] + sway(3)[0], k); B[3][2] -= 34 * Math.sin(k * Math.PI); B[3][3] += .22 * Math.sin(k * Math.PI) + .12 * spring(t, LANDC + .1, 3, 9); }
    if (t > RUN) {
      const [fx, fy] = mskFeet(t), rise = Math.min(0, fy - MY), onPot = ease(seg(t, PULL, DOWN)), lag = mskFeet(t - .1)[0];
      B[2][1] = lerp(DX[2], DX[3], seg(lerp(lag, fx, .3), MX, 892)) + sway(2)[0];
      B[2][2] = lerp(DY + rise, DY, onPot) + 40 * Math.sin(seg(t, RUN, LEAP + .3) * Math.PI) + sway(2)[1] - 16 * spring(t, DOWN, 4, 10);
      B[2][3] += -.2 * Math.sin(seg(t, RUN, LEAP + .4) * Math.PI) + .1 * spring(t, DOWN, 3, 9) + .12 * spring(t, GRAB, 4, 14);
    }
    return B;
  }

  // ---- camera: [t, [cx, cy, zoom]]
  const C0 = [540, 960, 1], COWL = [290, 1172, 1.86], CP0 = [480, 925, 1.6], CP1 = [745, 925, 1.6], CMSK = [705, 1290, 2.0], CUP = [548, 850, 1.04];
  const CAM = [[0, C0], [OWLC - .25, [532, 962, 1.02]], [OWLC + .25, COWL], [PAN - .15, [290, 1172, 1.9]], [PAN + .3, CP0], [MSK - .35, CP1], [MSK, CMSK], [WIDE - .15, [705, 1290, 2.06]], [WIDE + .15, C0], [LEAP + .2, C0], [UHOH + .6, CUP], [PULL, CUP], [DOWN + .1, C0], [END, [540, 965, 1.03]]];

  function lineup(t) {
    const B = balloons(t), [cx, cy] = crowAt(t), [mx, my, mo] = mskOpts(t), oo = owlOpts(t), no = nandiOpts(t), tl = tailTo(t);
    if (tl) no.tailPts = tl.pts;
    const fly = inW(t, CROW, LANDC);
    matka();
    const bal = i => { const [d, x, y, r] = B[i]; foilDigit(d, x, y, DH, { rot: r, key: 'b' + i, glint: seg(t, GLINT + [0, .14, .42, .28][i], GLINT + .4 + [0, .14, .42, .28][i]) }); };
    bal(0); bal(1); bal(3); bal(2);
    nandi(NX, NY, NU, no);
    const str = (i, p, o) => { const [, x, y, r] = B[i]; balloonString(foilKnot(x, y, DH, { rot: r }), p, { key: i, ...o }); };
    str(1, nandiHornTip(NX, NY, NU, no), { slack: 4 });
    str(0, owlWing(OX, OY, OU, oo, 1), { slack: 6 });
    const cst = [cx + .2 * CS, cy + 2.3 * CS];
    str(3, cst, { slack: t < CROW ? 14 : 8 });
    const co = { boilKey: 'crow', flip: true, eyes: 'normal', look: 0, tail: 0 };
    if (inW(t, PAN, CROW)) Object.assign(co, { eyes: 'wide', look: -1, rot: 0 });
    if (fly) Object.assign(co, { fly: true, flap: Math.sin((t - CROW) * 30), eyes: 'wide', rot: .12 });
    if (t >= LANDC) Object.assign(co, { eyes: t > UHOH && t < DOWN ? 'wide' : t > DOWN + .4 ? 'closed' : 'normal', look: -1, caw: t > HNY && t < SEND + 2 ? .5 + .5 * Math.sin(t * 9) : 0, flip: t < DOWN + .3 ? false : true });
    shaniCrow(cx, cy, CS, co);
    owl(OX, OY, OU, oo);
    str(2, mskHand(mx, my, mo), { slack: t > LEAP && t < DOWN ? 1 : 9, sway: t > LEAP ? 0 : 4 });
    mooshak(mx, my, MU, mo);
    if (tl && tl.held) {   // the tail's coil round Mooshak's middle, in front
      boilSeed('coil'); const [fx, fy] = tl.at, q = .55 * NU;
      for (const dy of [-1.95]) paint(ribbon([[fx - 1.95 * MU, fy + (dy - .25) * MU], [fx - .9 * MU, fy + (dy + .25) * MU], [fx + .9 * MU, fy + (dy + .25) * MU], [fx + 1.95 * MU, fy + (dy - .25) * MU]], q, q), { wash: NAN.body, ink: NAN.ink, sw: .8 });
      paint(ellPts(fx + 2.5 * MU, fy - 2.9 * MU, .42 * NU, .75 * NU, 12, .6, .5), { wash: NAN.tuft, ink: NAN.ink, sw: .6 });
    }
    if (inW(t, DOWN, DOWN + .5)) { const k = (t - DOWN) / .5; boilSeed('dust'); for (let i = 0; i < 8; i++) { const a = Math.PI * i / 7, d = 60 + 50 * easeOut(k); paint(ellPts(PX + Math.cos(a) * d, PTOP + 6 - Math.sin(a) * 14, 14 * (1 - k * .5), 11 * (1 - k * .5), 10, 1), { wash: '#F3DCC8', washOp: 220 * (1 - k), ink: null }); } }
    if (t > BAPPA) {
      const k = seg(t, BAPPA, BLAND), [bx, by] = arcPt([-190, BY], [BX, BY], 250, k), a = t - BLAND, sq = a < 0 ? -.08 : .2 * Math.exp(-7 * a) * Math.cos(18 * a);
      balBappa(bx, BY, BU, { boilKey: 'bappa', dy: (by - BY) / BU, rot: (1 - k) * -.5, sq, eyes: 'happy', mouth: 'grin', blush: .6, aL: .95 + .06 * Math.sin(t * 5), aR: .95 + .06 * Math.sin(t * 5 + 1), ear: .25 + .15 * Math.sin(t * 2.4), trunk: 'up' });
    }
  }

  window.V27 = { set, lineup };   // for the cover
  const cap = (txt, y, t, t0, t1, size, color, x = 540, rot) => caption(txt, y, t - t0, { life: t1 - t0, size, color, x, rot, maxW: 820 });
  shots([[0, t => {
    const sh = t > DOWN && t < DOWN + .25 ? shakeXY(t, 5 * (1 - (t - DOWN) / .25)) : [0, 0], c = kf(t, CAM);
    camBegin(c[0] + sh[0], c[1] + sh[1], c[2]);
    set(t); lineup(t);
    camEnd();
    flash(t < SNAP ? 0 : 1 - ease(seg(t, SNAP, SNAP + .38)));

    cap('New Year photo!', 486, t, -1, OWLC - .05, 96, GOLDT); cap('Everybody SMILE!', 596, t, -1, OWLC - .05, 76);
    cap('…wait.', 655, t, WAIT, PAN - .05, 110);
    cap('That says', 455, t, SAYS, MSK - .25, 70); cap('2072?!', 545, t, SAYS + .1, MSK - .25, 112, GOLDT);
    cap('Mooshak…', 560, t, MSK + .1, WIDE - .1, 110);
    cap('Quick! SWAP!', 560, t, WIDE + .05, UHOH - .15, 104, GOLDT);
    cap('Uh oh.', 600, t, UHOH, PULL + .3, 124, null, 350);
    cap('HAPPY NEW YEAR!', 480, t, HNY, END + 1, 112, GOLDT, 540, 0);
    cap('Send this to someone who\'ll', 590, t, SEND, END + 1, 56, null, 540, 0); cap('still write 2026 tomorrow.', 654, t, SEND + .15, END + 1, 56, null, 540, 0);

    picture(PICS.logo, 602, 1470, 48, 48, { alpha: .85 });
    letter('@therishikatha', 636, 1471, 26, '#FBE0CF', { screen: true, font: '600 26px Poppins', align: 'left', ink: false, alpha: .85, stroke: 'rgba(40,20,40,.55)', sw: .16 });
  }]]);
})();
