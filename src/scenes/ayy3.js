// ayy3.js: "Ayyappa refused to marry her. So she became his SISTER." (ad 107, Ayyappa series Part 3, Painted, Bangers
// captions, retro SFX, no voice). Read on 22 Nov 2026 (STORYBOARD.md has the facts with chapter numbers):
//   Bhoothanathopakhyanam (Malayalam kilippattu, 1929), ch. 1: Leela, Datta's wife, blocks his way to tapas crying "I am
//   your mahishi (queen)"; he curses her to be born a mahishi (she-buffalo) among the danavas; she curses him back; born
//   Karambha's daughter with a buffalo's face; Brahma's boon (only a son of Hari and Hara who has served a human twelve
//   years may kill her); ch. 6: no weapon touches her; the devas pray at the Pampa; he whirls her by the horns "as
//   children whirl a stick", throws her down by the Azhutha, dances on her (Adishesha's hoods squeezed, the earth shakes,
//   people fear an earthquake; Narada plays, Shiva and Vishnu stand in the sky pleased, the devas rain parijata); she
//   knows him and praises him; he strokes her; Leela rises freed in a vimana: "I shall stay as your shakti"; "in this
//   birth I cannot leave brahmacharya: be my sister, Manjamata, a little to my left"; Brahma: bury the body under stones
//   east of the Azhutha or it will grow and block the sun and moon (Kallidamkunnu). (Janmabhumi's prose serial, 2014)
// Props and the extra cast are in ayy3_props.js; the kit is src/ayyappa_series.js (+ hanuman_series.js).
// Times are video time (t); tools/ayy3_sfx.mjs uses the same constants.
(() => {
  // ---- time constants (keep in sync with STORYBOARD.md and tools/ayy3_sfx.mjs)
  const NO = 1.2, FOLD = 2.8;
  const B0 = 4.8, MORPH = 5.8, C0 = 9.6, D0 = 14.2, BLK = 15.3, E0 = 19.0, ZAP = 20.3, BACKC = 22.7;
  const F0 = 24.4, BRAHMA = 24.9, BUB = 26.4, LAUGH = 27.6, G0 = 29.6, ARR = 30.2, H0 = 34.2, APPEAR = 35.8;
  const I0 = 39.0, GRAB = 40.2, THROW = 43.3, J0 = 44.0, LAND = 44.4, HOPON = 45.6, K0 = 49.0, L0 = 53.8;
  const M0 = 58.6, REAL = 59.6, PRAISE = 60.8, N0 = 63.2, STROKE = 64.0, FLASH = 65.2, O0 = 68.4;
  const P0 = 73.2, LEFTG = 75.6, VANISH = 77.9, Q0 = 79.0, PILG = 81.2, R0 = 84.2, S0 = 89.0, CARD = 94.0;
  const CARDC = hsCardTimes(CARD);

  const GOLDC = '#F5C542';
  const popk = (t, t0, k = 4) => backOut(clamp((t - t0) * k));
  const wipeIn = (lt, cols) => { if (lt < .3) { flushLetters(); brushWipe(.5 + lt / .6, cols); } };
  const wipeOut = (lt, dur, cols) => { if (lt > dur - .3) { flushLetters(); brushWipe((lt - (dur - .3)) / .6, cols); } };
  const talk = (t, a, b, rest = 'smile', open = 'open') => (t > a && t < b && Math.sin((t - a) * 19) > -.2) ? open : rest;
  const hop = (g, a = .3, f = 8, d = 1.6) => g > 0 ? -a * Math.abs(Math.sin(g * f)) * Math.exp(-g * d) : 0;
  const hearts = (x, y, t, t0, key, n = 3, s = 22, cyc = 0) => { if (t < t0) return; boilSeed(key); for (let i = 0; i < n; i++) { let a = t - t0 - i * .22; if (cyc) a = ((a % cyc) + cyc) % cyc; if (a < 0 || a > 1.6) continue; const px = x + (i - 1) * s * 2.1 + Math.sin(a * 5 + i) * s * .6, py = y - a * s * 7, r = s * backOut(clamp(a * 4)) * (1 - clamp((a - 1.1) / .5)); paint(heartPts(px, py, r), { wash: '#F2557A', ink: HSK.ink, sw: .8 }); } };
  const bellSw = (t, ts) => { let a = Math.sin(T * 2.6) * .1; for (const t0 of ts) if (t > t0) a += .6 * Math.exp(-(t - t0) * 3) * Math.sin((t - t0) * 16); return a; };
  const ting = (x, y, t, t0, key, s = 60) => { if (t > t0 && t < t0 + .8) sparkleBurst(x, y, s, (t - t0), key, 8, ['#FFFFFF', GOLDC]); };
  const ASHW = [A3.sepiaDk, A3.sepia], PEAKW = [A3.duskLo, A3.duskSky], HVW = [A3.heavenLo, A3.gold], NOONW = [A3.leaf, A3.sky], DUSKW = [A3.dLeafDk, A3.dSky],
    SKYW = [A3.vk, '#FFFFFF'], DAWNW = [A3.hill, A3.dawn], PEACH = [HSK.marigold, HSK.petal];

  // ---- the cast's fixed options
  const AY = { boilKey: 'ayy', seed: 7 };
  const LE = { boilKey: 'lee', seed: 61 };
  const DT = { boilKey: 'dat', seed: 63 };
  const MH = { boilKey: 'mhi', seed: 41 };
  const BELLHAND = { handR: [.75, -5.7], bendR: -1, handShapeR: 'point' };
  const NAMASTE = { handL: [-.35, -8.4], handR: [.35, -8.4], bendL: 1, bendR: -1, handShapeL: 'open', handShapeR: 'open' };
  // Mahishi lying on her back after the throw: her feet at x, her head to the left, on the ground gy (u: her unit).
  // The top of her belly is at [x - 11u, gy - 8u]; o.sq squashes her (a stomp).
  const lie = (x, gy, u, o = {}) => {
    boilSeed('lie shadow ' + (o.boilKey || '')); paint(ellPts(x - 12 * u, gy + u * .3, 13.5 * u, 1.6 * u, 22), { wash: '#000000', washOp: 40, ink: null });
    push(); translate(x, gy - 4.4 * u); rotate(-HALF_PI); if (o.sq) { scale(1 - o.sq * .12, 1); }
    mahishi(0, 0, u, { ...MH, noShadow: true, ...o, sq: 0 });
    pop();
  };
  const bellyTop = (x, gy, u) => [x - 11 * u, gy - 6.6 * u];
  // Mahishi spun round by the horns "as children whirl a stick" (ch. 6): her horns at the pivot (px, py), her body
  // straight out sideways; a is the spin angle about the vertical axis (cos a foreshortens her)
  const spun = (px, py, u, a, o = {}) => {
    push(); translate(px, py); rotate(a);
    mahishi(0, 22.2 * u, u, { ...MH, noShadow: true, ...o });
    pop();
  };
  // Manikanta's dance on her: stomps every .44 s; returns the phase info for the shot
  const STOMP = .44;
  const danceOpts = (t, t0) => {
    const g = t - t0, ph = ((g % STOMP) + STOMP) % STOMP / STOMP, n = Math.floor(g / STOMP), side = n % 2 ? 1 : -1;
    return { dy: -.9 * Math.sin(ph * Math.PI), rot: side * .1 * Math.sin(ph * Math.PI), wiggle: side * .6,
      handL: [-4.4, -8.2 - 2.6 * (side < 0 ? Math.sin(ph * Math.PI) : 0)], handR: [4.4, -8.2 - 2.6 * (side > 0 ? Math.sin(ph * Math.PI) : 0)], bendL: 1, bendR: -1,
      handShapeL: 'open', handShapeR: 'open', eyes: 'happy', mouth: 'grin', stomp: ph < .12 && g > 0, stompAge: ph * STOMP, n };
  };
  const dust = (x, y, age, key, s = 1) => { if (age < 0 || age > .5) return; boilSeed(key); for (let i = 0; i < 6; i++) { const k = age / .5; paint(ellPts(x + (i - 2.5) * 40 * s * (1 + k * 1.6), y - k * 30 * s, 26 * s * (1 - k), 14 * s * (1 - k), 8), { wash: '#E8C8A8', washOp: 210, ink: null }); } };

  // ---- every caption: [text, y, t0, life, size, colour]
  const fit = (txt, max) => Math.min(max, Math.floor(1960 / txt.length));
  const three = (a, b, c, t0, life, sa = 60, sb = 60, sc = 70, gold = 2) => { sa = fit(a, sa); sb = fit(b, sb); sc = fit(c, sc); return [[a, 466, t0 + .1, life - .1, sa, gold === 0 ? GOLDC : undefined], [b, 466 + (sa + sb) * .68, t0 + .4, life - .4, sb, gold === 1 ? GOLDC : undefined], [c, 466 + (sa + sb) * .68 + (sb + sc) * .68, t0 + 1.2, life - 1.2, sc, gold === 2 ? GOLDC : undefined]]; };
  const at = (rows, i, t0, t1, col) => rows.map((c, j) => j === i ? [c[0], c[1], t0, t1 - t0 - .1, c[4], col ?? c[5]] : c);
  const small = (txt, rows, size = 30, d = .3) => { const l = rows[rows.length - 1]; return [txt, l[1] + l[4] * .62 + size * .9, l[2] + d, l[3] - d, size]; };
  const R_D = three('WHEN HE LEFT FOR TAPAS,', 'SHE BLOCKED HIS WAY:', '"I AM YOUR MAHISHI!"', D0, 4.8, 66, 70, 84);
  const R_E = at(three('BUT "MAHISHI" ALSO MEANS', 'A SHE-BUFFALO. HE SAID:', '"THEN BE BORN AS ONE!"', E0, 5.4, 66, 66, 80), 2, ZAP - .3, F0);
  const R_F = three('REBORN WITH A BUFFALO\'S FACE,', 'SHE WON A BOON: ONLY A SON OF', 'SHIVA AND VISHNU COULD KILL HER.', F0, 5.2, 64, 62, 64);
  const R_K = three('THE EARTH SHOOK.', 'FAR BELOW, EVEN SHESHA\'S', 'HOODS GOT SQUASHED.', K0, 4.8, 84, 64, 80);
  const R_L = three('NARADA PLAYED THE VEENA.', 'SHIVA AND VISHNU WATCHED', 'THEIR SON DANCE.', L0, 4.8, 66, 66, 90);
  const R_P = three('"IN THIS LIFE I AM A BRAHMACHARI.', 'BE MY SISTER, MANJAMATA,', 'A LITTLE TO MY LEFT."', P0, 5.8, 56, 76, 64, 1);
  const R_Q = three('HER BUFFALO BODY WAS BURIED', 'UNDER A HILL OF STONES.', 'PILGRIMS STILL ADD ONE.', Q0, 5.2, 64, 66, 76);
  const R_S = three('IN YOUR FAMILY\'S TELLING,', 'IS SHE HIS SISTER...', 'OR IS SHE STILL WAITING?', S0, 5.0, 66, 76, 72);
  const CAPS = [
    ['AYYAPPA REFUSED', 474, -1, B0 + .85, 78], ['TO MARRY HER.', 574, -1, B0 + .85, 78], ['SO SHE BECAME', 680, -1, B0 + .85, 78], ['HIS SISTER.', 806, -1, B0 + .85, 128, GOLDC],
    ...at(three('THE STRANGE PART?', 'SHE WAS THE DEMON', 'HE WAS BORN TO KILL.', B0, 4.8, 80, 76, 84), 2, MORPH + .2, C0),
    ...three('IN A PAST LIFE', 'SHE WAS LEELA, WIFE OF', 'THE SAGE DATTATREYA.', C0, 4.6, 80, 70, 74),
    ...R_D, small('(MAHISHI = QUEEN)', R_D, 36, .6),
    ...R_E, ['SHE CURSED HIM RIGHT BACK.', R_E[2][1] + R_E[2][4] * .62 + 32 * .9, BACKC, F0 - BACKC - .1, 32],
    ...R_F, small('(AND ONLY AFTER 12 YEARS AS A HUMAN\'S SERVANT)', R_F, 28, .8),
    ...at(three('SHE TOOK HEAVEN.', 'NOT ONE WEAPON', 'COULD TOUCH HER.', G0, 4.6, 88, 80, 96), 2, ARR + 1.0, H0),
    ...at(three('THE DEVAS RAN TO THE PAMPA', 'AND PRAYED TO THE ONE BOY', 'WHO COULD STOP HER.', H0, 4.8, 64, 64, 84), 2, APPEAR - .2, I0),
    ...at(three('SHE CHARGED. HE GRABBED', 'HER HORNS AND SPUN HER', 'LIKE A KID SPINS A STICK.', I0, 5.0, 70, 70, 76), 2, GRAB + .8, J0),
    ...at(three('THEN HE THREW HER TO EARTH,', 'BY THE AZHUTHA RIVER...', 'AND DANCED ON HER.', J0, 5.0, 64, 70, 96), 2, HOPON + .1, K0),
    ...R_K, small('(PEOPLE THOUGHT IT WAS AN EARTHQUAKE)', R_K, 30, .6),
    ...R_L, small('THE DEVAS RAINED PARIJATA FLOWERS', R_L, 30, .6),
    ...at(three('THEN SHE REALISED', 'WHO HE WAS... AND BEGAN', 'TO PRAISE HIM.', M0, 4.6, 84, 70, 96), 2, PRAISE - .2, N0),
    ...at(three('HE STEPPED DOWN AND', 'STROKED HER GENTLY...', 'LEELA ROSE, FREE.', N0, 5.2, 76, 76, 96), 2, FLASH + .1, O0),
    ...three('SHE SAID: "BY YOUR GRACE,', 'I AM FREE. NOW LET ME BE', 'YOUR SHAKTI."', O0, 4.8, 66, 66, 104),
    ...R_P, small('BHOOTHANATHOPAKHYANAM · CH. 6', R_P, 30, .8),
    ...R_Q, small('(BRAHMA WARNED IT WOULD GROW TILL IT BLOCKED THE SUN)', R_Q, 26, .8),
    ...at(three('TODAY, AT SABARIMALA,', 'SHE IS WORSHIPPED AS', 'MALIKAPPURATHAMMA.', R0, 4.8, 76, 76, 96), 2, R0 + 1.6, S0),
    ...R_S, small('COMMENT BELOW · SWAMIYE SHARANAM AYYAPPA', R_S, 32),
  ];
  // the series marks: the part pill and the source line show in the opening only, then fade out
  const MARKS = C0 + 3.4;
  const caps = t => {
    for (const [txt, y, t0, life, size, color] of CAPS) caption(txt, y, t - t0, { life, size, color });
    if (t < MARKS && t > B0) { ayPill(3, (1 - seg(t, MARKS - .3, MARKS)) * clamp((t - B0) * 4)); aySource('BHOOTHANATHOPAKHYANAM · CH. 1 & 6', t - B0 - .3, MARKS - B0 - .3); }
  };

  // ================= A · the hook: he says no; she will be his sister =================
  function shotHook(t, lt, dur) {
    const n = t - NO, f = t - FOLD;
    camBegin(540, 1200, 1.0 + .006 * lt);
    warmBack(t, 'wbA', 540, 1380);
    glow(540, 1480, 460, '#FFE9A8', .5);
    leela(350, 1840, 21.5, { ...LE, divine: true, glowK: .35, pray: f > 0 ? 1 : .9, eyes: f > .2 ? 'happy' : n > 0 ? 'wide' : 'happy', mouth: f > .2 ? 'smile' : n > 0 ? 'O' : 'smile', blush: .5, hx: .35, lookX: .8,
      htilt: f > .2 ? -.08 : 0, nod: f > .2 && f < 1 ? .3 * Math.sin(f * 8) : 0 });
    if (f < .2) hearts(350, 1330, t, -1.2, 'hA', 3, 16, 1.8);
    const ao = { ...AY, pose: 'stand', eyes: n > 0 && f < 0 ? 'normal' : 'happy', mouth: f > 0 ? 'smile' : n > 0 ? 'flat' : 'smile', blush: .45, hx: -.35, lookX: -.8, bellSwing: bellSw(t, [FOLD + .3]),
      shake: n > 0 && n < .9 ? .14 * Math.sin(n * 14) : 0,
      ...(f > 0 ? NAMASTE : n > 0 ? { handR: [3.6, -10.6], bendR: -1, handShapeR: 'open' } : {}) };
    ayyappa(770, 1840, 27, ao);
    const [bx, by] = bkChest(770, 1840, 27, ao);
    ting(bx, by + 40, t, FOLD + .3, 'tgA', 70);
    if (f > .3) sparkleBurst(560, 1360, 120, (f - .3) * .7, 'spA', 8, ['#FFFFFF', GOLDC]);
    camEnd();
    caps(t);
  }

  // ================= B · the twist: she was the demon he was born to kill =================
  function shotTwist(t, lt, dur) {
    const m = t - MORPH;
    camBegin(540, 1200, 1.0 + .006 * lt);
    warmBack(t, 'wbA', 540, 1380);
    if (m < 0) glow(540, 1480, 460, '#FFE9A8', .5);
    if (m < .12) leela(350, 1840, 21.5, { ...LE, divine: true, glowK: .35, eyes: 'happy', mouth: 'smile', blush: .5, hx: .35, lookX: .8 });
    else mahishi(350, 1840, 22, { ...MH, eyes: m < 1.4 ? 'angry' : 'happy', mouth: m < 1.4 ? 'roar' : 'laugh', hx: .3, lookX: .7, handL: [-4.6, -12.5], handR: [4.6, -12.5], dy: m > 1.4 ? -.2 * Math.abs(Math.sin(t * 9)) : 0 });
    if (m > 0) poof(350, 1460, 280, m / .7, 'pfB', ['#E8D8F0', '#A49CC0']);
    const ao = { ...AY, pose: 'stand', eyes: m > 0 ? (m < 1.6 ? 'wide' : 'normal') : 'happy', mouth: m > 0 ? (m < 1.6 ? 'O' : 'smile') : 'smile', blush: m > 1.6 ? 0 : .45, hx: -.35, lookX: -.8,
      dy: hop(m - .1, .5, 10, 3), emote: m > 0 && m < 1.6 ? '!' : null, emoteK: popk(t, MORPH + .1, 5), emoteAge: m,
      ...(m > 1.6 ? { handL: [-2.6, -4.6], handR: [2.6, -4.6], bendL: 1, bendR: -1, handShapeL: 'fist', handShapeR: 'fist', brows: -.6 } : {}) };
    ayyappa(770, 1840, 27, ao);
    camEnd();
    caps(t);
    wipeOut(lt, dur, ASHW);
  }

  // ================= C · in a past life: Leela, Datta's wife (ch. 1) =================
  function shotPast(t, lt, dur) {
    camBegin(540, 1330, 1.0 + .006 * lt);
    a3Ashram(t, 'asC');
    leela(400, 1840, 19, { ...LE, eyes: 'happy', mouth: 'smile', blush: .6, hx: .4, lookX: .8, htilt: -.06, lean: .6 });
    datta(720, 1840, 17, { ...DT, eyes: 'closed', mouth: 'smile', hx: -.3, lookX: -.6, blush: .3 });
    hearts(400, 1240, t, C0 + .5, 'hC', 3, 18, 2.2);
    camEnd();
    a3Flashback(1);
    caps(t);
    wipeIn(lt, ASHW);
  }

  // ================= D · he leaves for tapas; she blocks his way: "I am your mahishi!" =================
  function shotBlock(t, lt, dur) {
    const b = t - BLK, w = clamp((t - D0) / 1.3);
    camBegin(540, 1330, 1.0 + .006 * lt);
    a3Ashram(t, 'asC');
    const dx = lerp(860, 690, easeOut(w));
    datta(dx, 1840, 17, { ...DT, flip: true, walk: w < 1 && b < 0 ? t * 2 : undefined, eyes: b > 0 ? 'wide' : 'closed', mouth: b > 0 ? 'O' : 'smile', sweat: b > .4 ? 1 : 0, hx: -.2,
      emote: b > 0 ? '!' : null, emoteK: popk(t, BLK + .05, 5), emoteAge: b });
    if (b > -.35) {
      const k = clamp((b + .35) / .35), lx = lerp(-100, 380, easeOut(k));
      leela(lx, 1840, 19, { ...LE, eyes: b > .2 ? 'squeeze' : 'wide', mouth: b > .2 ? talk(t, BLK + .2, BLK + 2.6, 'open', 'O') : 'O', hx: .4, lookX: .8, blush: .3,
        handL: [-6.2, -18.4 + Math.sin(t * 7) * .4], handR: [6.2, -18.4 - Math.sin(t * 7) * .4], bendL: -1, bendR: 1, dy: b > 0 && b < .5 ? -.3 * Math.sin(b * 6) : 0 });
      if (b > .2) { boilSeed('tearsD'); tears(lx - 18, 1840 - 19 * 20.1 + 20, t, 'trD', .6); }
    }
    camEnd();
    a3Flashback(1);
    caps(t);
  }

  // ================= E · the curse: "mahishi" also means a she-buffalo =================
  function shotCurse(t, lt, dur) {
    const z = t - ZAP, bc = t - BACKC, hk = easeOut(clamp((z - .15) / .8));
    camBegin(540, 1330, 1.04 + .006 * lt);
    a3Ashram(t, 'asE');
    boilSeed('curseTint'); paint(rectPts(-300, -300, 1680, 2600), { wash: '#7A3A5A', washOp: 50 + 40 * clamp(z * 2), ink: null });
    const dox = { ...DT, flip: true, eyes: bc > 0 ? 'wide' : 'angry', mouth: bc > 0 ? 'O' : talk(t, ZAP - .8, ZAP + .1, 'frown', 'open'), brow: -1, hx: -.2, sweat: bc > .3 ? 1 : 0,
      handR: z > -1.2 && bc < 0 ? [-6.8, -17.6] : undefined, bendR: 1 };
    datta(720, 1840, 17, dox);
    if (z > 0 && z < .5) { boilSeed('zap' + Math.floor(t * 20)); const x0 = 720 - 6.8 * 17 - 10, y0 = 1840 - 17.6 * 17; inkLine([[x0, y0], [x0 - 70, y0 + 30], [x0 - 130, y0 - 10], [x0 - 200, y0 + 20], [430, 1840 - 19 * 21]], 4, '#FFE38A', 'ink', 0); }
    if (z > .1) poof(380, 1840 - 19 * 21, 160, (z - .1) / .6, 'pfE', ['#E8D8F0', '#A49CC0']);
    leela(380, 1840, 19, { ...LE, horns: hk, eyes: bc > 0 ? 'angry' : z > 0 ? 'wide' : 'sad', mouth: bc > 0 ? talk(t, BACKC, BACKC + 1.2, 'frown', 'open') : z > 0 ? 'O' : 'frown', hx: .4, lookX: .8,
      handL: z > .6 && bc < 0 ? [-2.9, -21.8] : undefined, handR: bc > 0 ? [6.4, -17.8] : z > .6 ? [2.9, -21.8] : undefined, bendL: -1, bendR: bc > 0 ? 1 : -1,
      emote: z > .5 && bc < 0 ? '!?' : null, emoteK: popk(t, ZAP + .5, 5), emoteAge: z - .5 });
    camEnd();
    a3Flashback(1);
    caps(t);
    wipeOut(lt, dur, PEAKW);
  }

  // ================= F · reborn with a buffalo's face; Brahma's boon =================
  function shotBoon(t, lt, dur) {
    const b = t - BRAHMA, s = t - BUB, l = t - LAUGH;
    camBegin(540, 1330, 1.0 + .006 * lt);
    a3Peak(t, 'pkF');
    if (b > 0) { glow(250, 1240, 300, '#FFF2C0', .5 * clamp(b * 3)); poof(250, 1260, 120, b / .7, 'pfF'); brahma(250, 1360 - 30 * (1 - popk(t, BRAHMA, 3)), 9.5, { boilKey: 'brF', bless: clamp(b * 2), eyes: 'normal', mouth: talk(t, BRAHMA + .5, BUB - .2), lookX: .6 }); }
    mahishi(600, 1712, 21, { ...MH, eyes: l > 0 ? 'happy' : s > 0 ? 'normal' : b > .3 ? 'wide' : 'closed', mouth: l > 0 ? 'laugh' : s > 0 ? 'smirk' : b > .3 ? 'O' : 'flat', hx: -.3, lookX: s > 0 && l < 0 ? .4 : -.6, lookY: s > 0 && l < 0 ? -.6 : 0,
      ...(b < .3 ? { handL: [-.5, -12.8], handR: [.5, -12.8] } : l > 0 ? { handL: [-4.6, -10.4], handR: [4.6, -10.4] } : {}), dy: l > 0 ? -.2 * Math.abs(Math.sin(t * 9)) : 0 });
    const bk = popk(t, BUB, 4);
    if (s > 0) { a3Bubble(820, 1250, 330, 170, bk, 'bbF', 700, 1400); if (bk > .8) { a3Moon(705, 1250, 42, 'mF'); letter('+', 770, 1262, 46, A3.ink, { ink: false, rot: 0 }); a3Chakra(840, 1250, 42, t, 'cF'); letter('= ?', 925, 1262, 46, A3.ink, { ink: false, rot: 0 }); } }
    camEnd();
    caps(t);
    wipeIn(lt, PEAKW);
    wipeOut(lt, dur, HVW);
  }

  // ================= G · she took heaven; no weapon could touch her =================
  function shotHeaven(t, lt, dur) {
    const a = t - ARR;
    camBegin(540, 1330, 1.0 + .006 * lt);
    a3Heaven(t, 'hvG', { throne: 540 });
    mahishi(540, 1760, 19, { ...MH, eyes: 'happy', mouth: 'laugh', handL: [-4.4, -10.2], handR: [4.6, -10.2], dy: -.2 * Math.abs(Math.sin(t * 9)) });
    // the devas' arrows, from both sides: they hit her and bounce off
    const hits = [[-160, 1200, 440, 1500, 0], [1240, 1180, 640, 1480, .35], [-160, 1420, 450, 1560, .7], [1240, 1380, 630, 1540, 1.05], [-160, 1300, 460, 1440, 1.4]];
    hits.forEach(([x0, y0, x1, y1, d], i) => { const k = (a - d) / .3, bk = clamp((a - d - .3) / .7); if (k > 0 && bk < 1) a3Arrow(x0, y0, x1, y1, k, bk, 'arG' + i, 1.7); if (k > 1 && k < 1.8) sparkleBurst(x1, y1, 50, (a - d - .3), 'tkG' + i, 6, ['#FFFFFF', '#C9D3DF']); });
    // Indra on a cloud, aghast, then off
    const q = clamp((t - ARR - 2.0) / 1.2), ix = lerp(900, 1300, easeIn(q));
    cloudPuff(ix, 1270, 90, 'cpG', 255, '#FFFFFF', '#E6D6C0');
    indra(ix, 1240, 16, { boilKey: 'inG', eyes: 'wide', mouth: 'O', sweat: 1, lookX: -.8, vajra: 1 });
    camEnd();
    caps(t);
    wipeIn(lt, HVW);
    wipeOut(lt, dur, NOONW);
  }

  // ================= H · the devas pray at the Pampa; he appears =================
  function shotPray(t, lt, dur) {
    const p = t - APPEAR;
    camBegin(540, 1330, 1.0 + .006 * lt);
    a3Bank(t, 'bkH', { palmX: 1120 });
    cloudPuff(330, 1830, 150, 'cpH', 255, '#FFFFFF', '#E6D6C0');
    indra(330, 1800, 30, { boilKey: 'inH', bow: p > 0 ? .5 : .25 + .1 * Math.sin(t * 3), eyes: p > 0 ? 'wide' : 'closed', mouth: p > 0 ? 'O' : 'flat', lookX: .8, vajra: 0,
      handL: [-.4, -2.6], handR: [.4, -2.6] });
    vayu(140, 1500, 15, { boilKey: 'vyH', eyes: p > 0 ? 'happy' : 'closed', mouth: 'smile', aL: .5, aR: .5, tail: t * 2, dy: Math.sin(t * 2) * .3 });
    if (p > 0) {
      glow(800, 1640, 360 * clamp(p * 2), '#FFF2C0', .8);
      poof(800, 1600, 220, p / .7, 'pfH', ['#FFFFFF', '#FFE38A']);
      const ao = { ...AY, pose: 'stand', glowK: .7, eyes: 'happy', mouth: 'smile', hx: -.4, lookX: -.7, blush: .4, bellSwing: bellSw(t, [APPEAR + .4]), dy: -.25 * (1 - popk(t, APPEAR, 3)) };
      ayyappa(800, 1840, 24 * (.7 + .3 * popk(t, APPEAR, 4)), ao);
      ting(800, 1550, t, APPEAR + .4, 'tgH', 70);
      a3Badge('AYYAPPA · AGE 12', 800, 1330, 32, clamp((p - .5) * 3), HSK.orange, 'bdH');
    }
    camEnd();
    caps(t);
    wipeIn(lt, NOONW);
    wipeOut(lt, dur, HVW);
  }

  // ================= I · she charges; he grabs her horns and spins her like a stick =================
  function shotSpin(t, lt, dur) {
    const g = t - GRAB, th = t - THROW;
    camBegin(540, 1250, 1.0 + .006 * lt);
    a3Heaven(t, 'hvI');
    const ao = { ...AY, pose: 'stand', eyes: g > 0 ? 'happy' : 'normal', mouth: g > 0 ? 'grin' : 'smile', blush: .4, brows: g > 0 ? 0 : -.5,
      ...(g > 0 && th < .2 ? { handL: [-2.9, -12.4], handR: [2.9, -12.4], bendL: 1, bendR: -1, handShapeL: 'fist', handShapeR: 'fist' } : { handL: [-2.6, -4.6], handR: [2.6, -4.6], bendL: 1, bendR: -1, handShapeL: 'fist', handShapeR: 'fist' }) };
    const [hx, hy] = bkHead(540, 1840, 22, ao), px = hx, py = hy - 112;
    if (g < 0) {   // the charge, head down, from the right
      const w = clamp((t - I0) / (GRAB - I0)), mx = lerp(1060, 690, w);
      ayyappa(540, 1840, 22, ao);
      mahishi(mx, 1840, 19, { ...MH, walk: t * 4, eyes: 'angry', mouth: 'roar', hx: -.6, lookX: -1, htilt: -.25, handL: [-5, -12], handR: [-1.5, -13] });
      dust(mx + 110, 1830, (t * 2.2) % .5, 'duI', .8);
    } else if (th < 0) {   // the spin by the horns, faster and faster
      const a = -HALF_PI + TAU * (.5 * g + .5 * g * g);
      if (g > .3) a3SpinLines(px, py, 400, t, 'slI', 1);
      spun(px, py, 16, a, { eyes: 'swirl', mouth: 'wobble' });
      ayyappa(540, 1840, 22, ao);
    } else {   // let go: she flies off, up and away
      ayyappa(540, 1840, 22, { ...ao, eyes: 'happy', mouth: 'grin', handR: [3.6, -11], bendR: -1, handShapeR: 'open' });
      const k = th / .7;
      if (k < 1) { push(); translate(px + k * 700, py - k * 500); rotate(k * 12); scale(1 - k * .85); mahishi(0, 355, 16, { ...MH, noShadow: true, eyes: 'swirl', mouth: 'wobble' }); pop(); }
      else { boilSeed('twI'); paint(starPts(px + 700, py - 500, 26 * (1 + Math.sin(t * 20) * .3), .35, 4), { wash: '#FFFFFF', ink: null }); }
    }
    camEnd();
    caps(t);
    wipeOut(lt, dur, DUSKW);
  }

  // ================= J · thrown down by the Azhutha; he dances on her =================
  function shotThrow(t, lt, dur) {
    const l = t - LAND, h = t - HOPON;
    const shake = l > 0 && l < .4 ? 14 * (1 - l / .4) * Math.sin(l * 70) : 0;
    camBegin(540 + shake, 1330, 1.0 + .006 * lt);
    a3Bank(t, 'bkJ', { dusk: true, palmX: 1120 });
    const X = 940, GY = 1860, U = 22;
    if (l < 0) { const y = lerp(700, GY, 1 + l / .4); push(); translate(680, y); rotate(t * 10); mahishi(0, 200, 16, { ...MH, noShadow: true, eyes: 'swirl', mouth: 'wobble' }); pop(); }
    else {
      const d = h > 0 ? danceOpts(t, HOPON + .3) : null;
      lie(X, GY, U, { eyes: 'swirl', mouth: 'wobble', sq: d && d.stomp ? .5 : 0 });
      dust(X - 12 * U, GY, l, 'duJ', 1.8); a3Ring(X - 12 * U, GY, l, 640, 'rgJ');
      const [bx, by] = bellyTop(X, GY, U);
      if (h > 0) {
        const fall = clamp(h / .3), ay = lerp(900, by, easeIn(fall));
        ayyappa(bx, ay, 17, { ...AY, pose: 'stand', noShadow: true, bellSwing: bellSw(t, [HOPON + .3]), ...(h > .3 ? d : { eyes: 'happy', mouth: 'grin', handL: [-3, -11], handR: [3, -11], bendL: 1, bendR: -1 }) });
        if (d && h > .3) { dust(bx, by, d.stompAge, 'duJ2' + d.n, .7); }
      }
    }
    camEnd();
    caps(t);
    wipeIn(lt, DUSKW);
  }

  // ================= K · the earth shakes; far below, Adishesha's hoods get squashed =================
  function shotQuake(t, lt, dur) {
    const d = danceOpts(t, HOPON + .3), sq = d.stompAge < .2 ? 1 - d.stompAge / .2 : 0;
    camBegin(540, 960, 1.0);
    const GY = 1000;
    a3Quake(t, 'qkK', GY, 6 * sq, sq);
    push(); translate(6 * sq * Math.sin(t * 61), 0);
    // two villagers wobbling: "earthquake?!"
    for (let i = 0; i < 2; i++) { const x = 120 + i * 150; pilgrim(x, GY, 7.4, i + 1, { boilKey: 'vlK' + i, irumudi: false, pal: { dhoti: '#F4ECDA', dhotiDk: '#D8CCB0', dhotiLt: '#FFFFFF', shawl: '#F4ECDA', shawlDk: '#D8CCB0', border: '#C8922A' },
      eyes: 'wide', mouth: 'scream', sweat: 1, rot: .08 * Math.sin(t * 22 + i), handL: [-3.6, -22], handR: [3.6, -22], bendL: 1, bendR: -1, emote: i === 0 ? '!?' : null, emoteK: 1, emoteAge: t - K0 }); }
    const X = 800, U = 8.4;
    lie(X, GY, U, { eyes: 'swirl', mouth: 'wobble', sq: sq * .5 });
    const [bx, by] = bellyTop(X, GY, U);
    ayyappa(bx, by, 10.5, { ...AY, pose: 'stand', noShadow: true, ...d });
    pop();
    // Adishesha, his five hoods squeezed with every stomp
    push(); translate(540, 1560); scale(1 + .22 * sq, 1 - .3 * sq); translate(-540, -1560);
    shesha(540, 1990, 32, { boilKey: 'ssK', eyes: sq > .3 ? 'closed' : 'wide', sway: .04 * Math.sin(t * 3), tongue: sq > .3 ? .6 : 0 });
    pop();
    if (sq > .5) { boilSeed('ssStars' + d.n); for (let i = 0; i < 5; i++) paint(starPts(380 + i * 80, 1480 - (i % 2) * 40, 16, .35, 4, t * 3), { wash: '#FFE38A', ink: null }); }
    camEnd();
    caps(t);
    wipeOut(lt, dur, SKYW);
  }

  // ================= L · Narada plays; Shiva and Vishnu watch their son dance =================
  function shotSky(t, lt, dur) {
    camBegin(540, 1330, 1.0 + .006 * lt);
    a3Sky(t, 'skL');
    narada(170, 1830, 15, { boilKey: 'naL', cloud: 1, strum: .5 + .5 * Math.sin(t * 9), eyes: 'closed', mouth: 'smile', hx: .3, dy: Math.sin(t * 1.8) * .2 });
    shivaStand(500, 1830, 15.5, { boilKey: 'shL', cloud: 1, eyes: 'happy', mouth: 'grin', blush: .6, hx: .2, lookY: .5, trishul: 1, dy: Math.sin(t * 1.6 + 1) * .2 });
    const VX = 830, VY = 1660 + Math.sin(t * 1.5 + 2) * 4;
    cloudPuff(VX, VY + 50, 150, 'cpL', 255, '#FFFFFF', '#D6E2F2');
    vishnu(VX, VY, 26, { boilKey: 'vsL', eyes: 'happy', mouth: 'grin', lookX: -.3, lookY: .5, chakraSpin: t * 2 });
    hearts(500, 1290, t, L0 + 1.0, 'hL1', 2, 16, 1.9); hearts(830, 1300, t, L0 + 1.5, 'hL2', 2, 16, 1.9);
    a3FlowerRain(t, L0, 'frL', 20, 0, 1080, 900, 2000);
    camEnd();
    caps(t);
    wipeIn(lt, SKYW);
    wipeOut(lt, dur, DUSKW);
  }

  // ================= M · she knows him, and praises him =================
  function shotRealise(t, lt, dur) {
    const r = t - REAL, p = t - PRAISE;
    camBegin(600, 1400, 1.06 + .006 * lt);
    a3Bank(t, 'bkJ', { dusk: true, palmX: 1120 });
    const X = 1000, GY = 1860, U = 22;
    const d = p < 0 ? danceOpts(t, HOPON + .3) : null;
    lie(X, GY, U, { eyes: p > 0 ? 'closed' : r > 0 ? 'wide' : 'swirl', mouth: p > 0 ? talk(t, PRAISE + .3, N0, 'smile', 'open') : r > 0 ? 'O' : 'wobble', sq: d && d.stomp ? .4 : 0,
      ...(p > 0 ? { handL: [-.5, -12.8], handR: [.5, -12.8] } : {}) });
    const [bx, by] = bellyTop(X, GY, U);
    ayyappa(bx, by, 17, { ...AY, pose: 'stand', noShadow: true, ...(d || { eyes: 'look', lookX: -.6, lookY: .8, mouth: 'smile', hx: -.3 }), bellSwing: bellSw(t, []) });
    const bk = popk(t, REAL, 4);
    if (r > 0) { a3Bubble(400, 1380, 360, 170, bk, 'bbM', 440, 1600); if (bk > .8) { a3Moon(290, 1380, 38, 'mM'); letter('+', 350, 1392, 42, A3.ink, { ink: false, rot: 0 }); a3Chakra(415, 1380, 38, t, 'cM'); letter('=', 478, 1392, 42, A3.ink, { ink: false, rot: 0 }); ayBell(530, 1336, 80, Math.sin(t * 5) * .2, 'blM'); } }
    if (p > 0) hearts(520, 1520, t, PRAISE + .3, 'hM', 3, 14, 2);
    camEnd();
    caps(t);
  }

  // ================= N · he strokes her; the curse breaks; Leela rises in a vimana =================
  function shotFree(t, lt, dur) {
    const s = t - STROKE, f = t - FLASH, rise = easeOut(clamp((f - .1) / 1.4));
    camBegin(540, 1330, 1.0 + .006 * lt);
    a3Bank(t, 'bkJ', { dusk: true, palmX: 1120 });
    const X = 1070, GY = 1860, U = 18, HX = X - 24 * U;
    lie(X, GY, U, { eyes: 'closed', mouth: f > 0 ? 'flat' : 'smile', handL: [-.5, -12.8], handR: [.5, -12.8], tint: f > 0 ? '#6A6478' : undefined, tintK: f > 0 ? .5 * clamp(f) : 0 });
    if (s > -.6 && f < .3) glow(HX + 200, 1720, 300 * clamp((s + .6) * 1.2), '#FFF2C0', .7);
    const ao = { ...AY, pose: 'stand', eyes: f > .2 ? 'look' : 'closed', lookY: f > .2 ? -.8 : 0, mouth: 'smile', hx: .3, lookX: .4, blush: .4, bellSwing: bellSw(t, [STROKE + .2]),
      ...(s > 0 && f < .2 ? { handR: [4.6, -7.8 + Math.sin(t * 6) * .5], bendR: -1, handShapeR: 'open' } : {}) };
    ayyappa(HX - 90, GY, 24, ao);
    ting(HX - 10, GY - 230, t, STROKE + .2, 'tgN', 60);
    if (f > 0) {
      const vx = X - 12 * U, vy = lerp(1760, 1330, rise);
      a3VimanaBack(vx, vy, 300, t, 'vmN');
      leela(vx, vy - 8, 11.5, { ...LE, divine: true, noShadow: true, glowK: .5, eyes: f < 1.4 ? 'closed' : 'happy', mouth: 'smile', blush: .5, pray: 1 });
      a3VimanaFront(vx, vy, 300, t, 'vmN');
      if (f < .6) { push(); resetMatrix(); glow(W / 2, H * .62, 900, '#FFFFFF', 1 - f / .6); pop(); }
      sparkleBurst(vx, vy - 200, 240, (f - .2) * .5, 'spN', 12, ['#FFFFFF', GOLDC]);
    }
    camEnd();
    caps(t);
  }

  // ================= O · "let me be your shakti" =================
  function shotAskHer(t, lt, dur) {
    camBegin(540, 1330, 1.0 + .006 * lt);
    a3Bank(t, 'bkJ', { dusk: true, palmX: 1120 });
    glow(680, 1500, 520, '#FFE9A8', .45);
    const vx = 700, vy = 1600 + Math.sin(t * 1.4) * 8;
    a3VimanaBack(vx, vy, 360, t, 'vmO');
    leela(vx, vy - 10, 14, { ...LE, divine: true, noShadow: true, glowK: .5, eyes: 'happy', mouth: talk(t, O0 + .3, O0 + 3.2, 'smile'), blush: .6, hx: -.4, lookX: -.8, lookY: .5,
      handL: [-.6, -14.6], handR: [3.2, -13.6], bendL: 1, bendR: -1 });
    a3VimanaFront(vx, vy, 360, t, 'vmO');
    hearts(vx, 1080, t, O0 + 1.0, 'hO', 3, 16, 2);
    ayyappa(280, 1840, 24, { ...AY, pose: 'stand', eyes: 'look', lookX: .8, lookY: -.8, mouth: 'smile', hx: .3, blush: .4, bellSwing: bellSw(t, []) });
    camEnd();
    caps(t);
  }

  // ================= P · "in this life I am a brahmachari: be my sister, Manjamata, a little to my left" =================
  function shotAnswer(t, lt, dur) {
    const lg = t - LEFTG, v = t - VANISH, vk = 1 - easeIn(clamp(v / .5));
    camBegin(540, 1330, 1.0 + .006 * lt);
    a3Bank(t, 'bkJ', { dusk: true, palmX: 1120 });
    glow(680, 1500, 520, '#FFE9A8', .45);
    const vx = 700, vy = 1600 + Math.sin(t * 1.4) * 8;
    if (vk > .02) {
      push(); translate(vx, vy); scale(vk); translate(-vx, -vy);
      a3VimanaBack(vx, vy, 360, t, 'vmO');
      leela(vx, vy - 10, 14, { ...LE, divine: true, noShadow: true, glowK: .5, eyes: lg > .3 ? 'happy' : 'normal', mouth: 'smile', blush: .5, hx: -.4, lookX: -.8, lookY: .5,
        pray: lg > .3 ? 1 : 0, nod: lg > .3 && lg < 1.2 ? .3 * Math.sin(lg * 8) : 0 });
      a3VimanaFront(vx, vy, 360, t, 'vmO');
      pop();
    }
    if (v > 0) sparkleBurst(vx, vy - 160, 260, v * .6, 'spP', 12, ['#FFFFFF', GOLDC]);
    const ao = { ...AY, pose: 'stand', eyes: 'happy', mouth: talk(t, P0 + .3, LEFTG - .2, 'smile'), hx: .3, lookX: .8, lookY: -.6, blush: .4, bellSwing: bellSw(t, [VANISH]),
      ...(lg > 0 && lg < 1.6 ? { handL: [-5.2, -9.6], bendL: 1, handShapeL: 'open' } : t < LEFTG ? NAMASTE : {}) };
    ayyappa(280, 1840, 24, ao);
    if (lg > 0 && lg < 1.8) { boilSeed('arrowP'); const k = easeOut(clamp(lg * 2.5)), x1 = 150 - 120 * k; inkLine([[170, 1500], [x1, 1500]], 9, '#FFFFFF', 'ink', 0); paint([[x1, 1470], [x1 - 44, 1500], [x1, 1530]], { wash: '#FFFFFF', ink: A3.ink, sw: .6 }); }
    camEnd();
    caps(t);
    wipeOut(lt, dur, NOONW);
  }

  // ================= Q · Kallidamkunnu: her body under a hill of stones; pilgrims still add one =================
  function shotCairn(t, lt, dur) {
    const g = clamp((t - Q0) / 2.2), p = t - PILG;
    camBegin(540, 1330, 1.0 + .006 * lt);
    a3Bank(t, 'bkQ', { palm: false });
    // a horn tip peeks out of the top (it is her, after all)
    a3Cairn(500, 1900, 400, 'crQ', Math.floor(10 + 50 * easeOut(g)));
    // stones still falling in
    if (g < 1) for (let i = 0; i < 4; i++) { const a = frac(t * 1.6 + i / 4); boilSeed('fallQ' + i); paint(ellPts(380 + i * 110, lerp(1100, 1720, a * a), 22, 16, 10), { wash: A3.stoneLt, ink: A3.ink, sw: .6 }); }
    a3Badge('KALLIDAMKUNNU', 500, 1420, 42, clamp((t - Q0 - 1.4) * 3), HSK.teal, 'bdQ');
    // two pilgrims walk in and drop their pebbles
    for (let i = 0; i < 2; i++) {
      const w = clamp((p - i * .5) / 1.2), x = lerp(1250 + i * 160, 860 + i * 150, easeOut(w)), drop = p - i * .5 - 1.3;
      if (p - i * .5 < 0) continue;
      pilgrim(x, 1900, 13, i, { boilKey: 'pgQ' + i, flip: true, walk: w < 1 ? t * 2.4 : undefined, eyes: drop > 0 ? 'closed' : 'normal', mouth: 'smile', hx: -.3,
        handR: drop > -.4 && drop < .6 ? [-5.4, -17] : undefined, bendR: 1, pray: drop > .6 ? 1 : 0 });
      if (drop > 0 && drop < .5) { boilSeed('pebQ' + i); paint(ellPts(x - 70 - drop * 60, lerp(1680, 1800, drop * 2), 12, 9, 8), { wash: A3.stoneLt, ink: A3.ink, sw: .5 }); }
    }
    camEnd();
    caps(t);
    wipeIn(lt, NOONW);
    wipeOut(lt, dur, DAWNW);
  }

  // ================= R · today: Malikappurathamma, at Sabarimala =================
  function shotSabari(t, lt, dur) {
    camBegin(540, 1330, 1.0 + .01 * lt);
    a3Sabarimala(t, 'sbR');
    glow(270, 1320, 220, '#FFE0A0', .4 + .1 * Math.sin(t * 2));
    a3Badge('MALIKAPPURAM', 270, 1190, 34, clamp((t - R0 - 1.2) * 3), A3.red, 'bdR1');
    // pilgrims climbing the steps, and two at her shrine
    for (let i = 0; i < 4; i++) { const k = frac(t * .08 + i / 4), x = lerp(560, 690, k) + (i % 2) * 40, y = lerp(1820, 1650, k); pilgrim(x, y, 4.8, i, { boilKey: 'pgR' + i, pray: 1, eyes: 'closed', mouth: 'smile', noShadow: true }); }
    for (let i = 0; i < 2; i++) pilgrim(220 + i * 110, 1600, 5.2, i + 1, { boilKey: 'pgR2' + i, pray: 1, eyes: 'closed', mouth: 'smile', noShadow: true, hx: -.2 });
    camEnd();
    caps(t);
    wipeIn(lt, DAWNW);
    wipeOut(lt, dur, PEACH);
  }

  // ================= S · the ask (the hook's picture, as brother and sister) =================
  function shotAsk(t, lt, dur) {
    const g = t - S0, rings = [S0 + 1.0, S0 + 2.8];
    camBegin(540, 1200, 1.0 + .006 * lt);
    warmBack(t, 'wbS', 540, 1380);
    glow(540, 1480, 460, '#FFE9A8', .5);
    leela(370, 1840, 21.5, { ...LE, divine: true, glowK: .35, eyes: 'happy', mouth: g > 1.2 && g < 2.6 ? 'laugh' : 'smile', blush: .5, hx: .35, lookX: .8, htilt: -.06 });
    const flick = rings.some(r => t > r - .3 && t < r + .4);
    const ao = { ...AY, pose: 'stand', eyes: 'happy', mouth: 'grin', blush: .5, hx: -.3, lookX: -.6, bellSwing: bellSw(t, rings), ...(flick ? BELLHAND : {}) };
    ayyappa(750, 1840, 27, ao);
    const [bx, by] = bkChest(750, 1840, 27, ao);
    for (const r of rings) ting(bx, by + 40, t, r, 'tgS' + r, 70);
    hearts(560, 1320, t, S0 + .6, 'hS', 3, 16, 2.2);
    camEnd();
    caps(t);
    wipeIn(lt, PEACH);
  }

  function shotCard(t, lt, dur) { hsCard(t, CARDC); }

  shots([[0, shotHook], [B0, shotTwist], [C0, shotPast], [D0, shotBlock], [E0, shotCurse], [F0, shotBoon], [G0, shotHeaven], [H0, shotPray], [I0, shotSpin],
    [J0, shotThrow], [K0, shotQuake], [L0, shotSky], [M0, shotRealise], [N0, shotFree], [O0, shotAskHer], [P0, shotAnswer], [Q0, shotCairn], [R0, shotSabari], [S0, shotAsk], [CARD, shotCard]]);
})();
