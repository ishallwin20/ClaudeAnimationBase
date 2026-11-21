// sj.js: "JATAYU HAD A BIG BROTHER. He burned his wings for him." (ad 106, Painted, Bangers captions, retro SFX, no
// voice). Valmiki Ramayana, Kishkindha Kanda 56–63 (the facts, verse by verse, are in STORYBOARD.md): the bet on Kailash
// to follow the Sun till it set (61.4), cities like wheels and rivers like threads (61.5–8), at noon Jatayu weakens
// (58.5), Sampati covers him with both wings out of love (58.6), burns and falls on the Vindhya (58.7, 60.4), the sage's
// promise (62.11–12), thousands of years (60.9), the monkeys he takes for food (56.3–5), his brother's name (57.2–4),
// the news (57.16–18), the water at the sea (58.35, 60.1), Lanka and Sita a hundred yojanas off (58.20, 58.30), and the
// wings growing back red as he speaks (63.8–13).
// Props and sets are in sj_props.js; the brothers are vulture() (src/vulture.js); times are video time (t), and
// tools/sj_sfx.mjs uses the same constants.
(() => {
  // ---- time constants (keep in sync with STORYBOARD.md and tools/sj_sfx.mjs)
  const PEEK = 2.0, BRAVE = 3.0;
  const B0 = 4.8, POINT = 5.4, NODS = 6.6, BET = 7.6, CROUCH = 8.7, LAUNCH = 9.4;
  const C0 = 10.2, WOW = 11.6, D0 = 14.6, TONGUE = 15.2, PASS = 16.6, SMIRK = 17.4;
  const E0 = 18.8, SINK = 22.0, F0 = 23.8, DIVE = 25.0, WRAP = 26.0, FIRE = 26.8, SMILE = 28.8;
  const G0 = 30.4, LAND = 33.2, CRASH = 34.0, H0 = 35.0, WAKE = 35.6, STUBS = 36.4, CALL = 37.8;
  const I0 = 40.0, BLESS = 42.6, J0 = 45.2, K0 = 48.6, SWORD = 50.6, UNAWARE = 52.2;
  const L0 = 53.8, PEEKOUT = 54.4, FOOD = 55.2, LOOKUP = 56.6, M0 = 58.6, NAME = 60.4;
  const N0 = 64.0, ASK = 64.2, GRIEF = 66.0, O0 = 69.2, OFFER = 72.0, P0 = 74.6, ZOOM = 75.6, SITA = 77.2, BACK = 78.6;
  const Q0 = 79.6, GROW = 81.2, SPREAD = 84.0, TAKEOFF = 85.2, R0 = 86.4, CARD = 91.2;
  const CARDC = hsCardTimes(CARD);

  const GOLDC = '#F5C542';
  const popk = (t, t0, k = 4) => backOut(clamp((t - t0) * k));
  const wipeIn = (lt, cols) => { if (lt < .3) { flushLetters(); brushWipe(.5 + lt / .6, cols); } };
  const wipeOut = (lt, dur, cols) => { if (lt > dur - .3) { flushLetters(); brushWipe((lt - (dur - .3)) / .6, cols); } };
  const fadeIn = (lt, col, d = .35) => { if (lt < d) flash(1 - lt / d, col); };
  const fadeOut = (lt, dur, col, d = .35) => { if (lt > dur - d) flash((lt - (dur - d)) / d, col); };
  const talk = (t, a, b, rest = 'flat', open = 'talk') => (t > a && t < b && Math.sin((t - a) * 19) > -.2) ? open : rest;
  const hearts = (x, y, t, t0, key, n = 3, s = 22) => { if (t < t0) return; boilSeed(key); for (let i = 0; i < n; i++) { const a = t - t0 - i * .22; if (a < 0 || a > 1.6) continue; const px = x + (i - 1) * s * 2.1 + Math.sin(a * 5 + i) * s * .6, py = y - a * s * 7, r = s * backOut(clamp(a * 4)) * (1 - clamp((a - 1.1) / .5)); paint(heartPts(px, py, r), { wash: '#F2557A', ink: SJ.ink, sw: .8 }); } };
  const emo = (t, t0, len = 9) => ({ emoteK: clamp((t - t0) * 4) * (1 - seg(t, t0 + len - .3, t0 + len)), emoteAge: t - t0 });
  const SKYW = [SJ.dayMid, SJ.cream], DAWNW = [SJ.dawnMid, SJ.dawnLo], NIGHTW = [SJ.nightMid, '#6E6AA0'], DUSKW = [SJ.duskMid, SJ.duskLo], STONEW = [SJ.stone, SJ.stoneLt];

  // ---- the cast's fixed options
  const SAM = { who: 'sampati', boilKey: 'sam', seed: 3 }, JAT = { who: 'jatayu', boilKey: 'jat', seed: 9 };
  const ANG_PAL = { skin: '#B07A4A', skinDk: '#84562E', skinLt: '#D49C6A', fur: '#B07A4A', furDk: '#84562E', furLt: '#D49C6A', dhoti: '#8A3A6A', dhotiDk: '#62244A', dhotiLt: '#B0628E' };
  const angada = (x, y, u, o = {}) => sugriva(x, y, u, { boilKey: 'ang', seed: 21, ...o, pal: { ...ANG_PAL, ...(o.pal || {}) } });
  const flap = (t, f = 1.6, a = 1, ph = 0, y0 = 0) => vultureFlap(t * f + ph, a, y0);
  // Sampati wrapping both wings round Jatayu: his body, then Jatayu, then his wings over him, then the fire
  const HUG = { wingL: [-7.4, -9.6], wingR: [7.4, -9.6], wingShapeL: 'spread', wingShapeR: 'spread', wingAL: Math.PI - 1.25, wingAR: 1.25, bendL: 2, bendR: 2 };
  function shield(x, y, uS, t, so, jo, fireK = 0, key = 'sh') {
    const S = { ...SAM, fly: 1, ...HUG, ...so };
    if (fireK > 0) glow(x, y - uS * 4, uS * 9 * fireK, SJ.flameOut, .35 * fireK);
    vulture(x, y, uS, { ...S, part: 'body' });
    vulture(x + (jo.dx || 0) * uS, y + uS * 1.6, uS * .6, { ...JAT, fly: 1, noShadow: true, ...jo, dx: 0 });
    vulture(x, y, uS, { ...S, part: 'wings' });
    if (fireK > 0) for (const s of [-1, 1]) {   // flames licking up the outer edges of both wings
      const [ex, ey] = vultureElbow(x, y, uS, S, s), [hx, hy] = vultureWing(x, y, uS, S, s), [sx, sy] = vultureWorld(x, y, uS, S, s * 2.8, -6.4);
      const pts = [[sx, sy], [lerp(sx, ex, .5), lerp(sy, ey, .5)], [ex, ey], [lerp(ex, hx, .5), lerp(ey, hy, .5)]];
      pts.forEach(([px, py], i) => sjFlame(px + s * uS * .2, py - uS * .35, uS * (.8 + .4 * hash(i + s)) * fireK, t + i * .37 + s, key + 'f' + s + i));
    }
  }

  // ---- every caption: [text, y, t0, life, size, colour]
  const fit = (txt, max) => Math.min(max, Math.floor(1960 / txt.length));
  const two = (a, b, t0, life, sa = 72, sb = 76, gold = 1) => { sa = fit(a, sa); sb = fit(b, sb); return [[a, 470, t0 + .1, life - .1, sa, gold === 0 ? GOLDC : undefined], [b, 470 + (sa + sb) * .68, t0 + .35, life - .35, sb, gold === 1 ? GOLDC : undefined]]; };
  const three = (a, b, c, t0, life, sa = 60, sb = 60, sc = 70, gold = 2) => { sa = fit(a, sa); sb = fit(b, sb); sc = fit(c, sc); return [[a, 466, t0 + .1, life - .1, sa, gold === 0 ? GOLDC : undefined], [b, 466 + (sa + sb) * .68, t0 + .4, life - .4, sb, gold === 1 ? GOLDC : undefined], [c, 466 + (sa + sb) * .68 + (sb + sc) * .68, t0 + 1.2, life - 1.2, sc, gold === 2 ? GOLDC : undefined]]; };
  const at = (rows, i, t0, t1, col) => rows.map((c, j) => j === i ? [c[0], c[1], t0, t1 - t0 - .1, c[4], col ?? c[5]] : c);
  const small = (txt, rows, size = 30, d = .3) => { const l = rows[rows.length - 1]; return [txt, l[1] + l[4] * .62 + size * .9, l[2] + d, l[3] - d, size]; };
  const R_Q = two('TAG THE SIBLING', 'WHO\'D BURN THEIR WINGS FOR YOU.', R0, CARD - R0, 92, 66);
  const CAPS = [
    ['JATAYU HAD A BIG BROTHER.', 480, -1, B0 + .9, 74], ['HE BURNED HIS WINGS FOR HIM.', 580, -1, B0 + .9, 80, GOLDC],
    ...three('SAMPATI AND LITTLE JATAYU', 'MADE A BET ON KAILASH:', 'CHASE THE SUN TILL IT SETS!', B0, C0 - B0, 70, 66, 70),
    ...two('SO HIGH, CITIES LOOKED LIKE WHEELS,', 'AND RIVERS LIKE THREADS.', C0, D0 - C0, 58, 70),
    ...two('NEITHER WOULD GIVE UP.', 'HIGHER. AND HIGHER.', D0, E0 - D0, 80, 84),
    ...at(two('AT NOON, THE SUN BLAZED.', 'LITTLE JATAYU COULDN\'T TAKE IT.', E0, F0 - E0, 76, 64), 1, E0 + 1.6, F0),
    ...at(at(three('SAMPATI DIDN\'T THINK TWICE.', 'HE COVERED HIM', 'WITH BOTH HIS WINGS.', F0 + .2, 6.0, 68, 74, 82), 1, WRAP - .3, F0 + 5.6), 2, WRAP + .4, F0 + 5.6),
    ...two('JATAYU WAS SAFE.', 'SAMPATI FELL, HIS WINGS BURNT AWAY.', G0, H0 - G0, 84, 58),
    ...at(two('HE WOKE UP ON THE VINDHYA MOUNTAINS.', 'NO WINGS. NO BROTHER.', H0 + .2, I0 - H0 - .2, 56, 82), 1, STUBS + .2, I0),
    ...three('A SAGE TOLD HIM: "RAM\'S MONKEYS', 'WILL COME SEARCHING. HELP THEM,', 'AND YOUR WINGS WILL GROW BACK."', I0, J0 - I0, 60, 60, 62),
    ...two('HE WAITED.', 'FOR THOUSANDS OF YEARS.', J0, K0 - J0, 86, 80),
    ...at(three('FAR AWAY, OLD JATAYU', 'DIED FIGHTING RAVANA TO SAVE SITA.', 'SAMPATI NEVER KNEW.', K0, L0 - K0, 72, 56, 80), 2, UNAWARE - .1, L0),
    ...at(two('ONE DAY, MONKEYS SAT BELOW HIS CAVE.', 'HE THOUGHT: "FOOD! AT LAST!"', L0, M0 - L0, 56, 72), 1, FOOD - .1, M0),
    ...at(three('THEN ONE OF THEM SAID A NAME', 'HE HADN\'T HEARD IN AGES:', 'JATAYU.', M0, N0 - M0, 64, 66, 140), 2, NAME + .3, N0),
    ...at(two('THAT\'S HOW HE FOUND OUT.', 'HIS LITTLE BROTHER WAS GONE.', N0, O0 - N0, 74, 70), 1, GRIEF - .3, O0),
    ...three('HE ASKED THE MONKEYS TO CARRY HIM', 'TO THE SEA, TO OFFER WATER', 'FOR HIS LITTLE BROTHER.', O0, P0 - O0, 58, 64, 72),
    ...at(two('THEN HIS VULTURE EYES LOOKED ACROSS THE SEA:', 'LANKA. AND SITA.', P0, Q0 - P0, 48, 96), 1, ZOOM + .9, Q0),
    ...at(two('AS HE TOLD THEM,', 'HIS WINGS GREW BACK.', Q0, R0 - Q0, 80, 100), 1, GROW + .3, R0),
    ...R_Q, small('OR JUST SEND THIS TO THEM', R_Q, 34, .8),
  ];
  const MARKS = C0 + 3.0;
  const caps = t => {
    for (const [txt, y, t0, life, size, color] of CAPS) caption(txt, y, t - t0, { life, size, color });
    if (t < MARKS && t > B0) { sjPill((1 - seg(t, MARKS - .3, MARKS)) * clamp((t - B0) * 4)); sjSource('KISHKINDHA KANDA 58–63', t - B0 - .3, MARKS - B0 - .3); }
  };

  // ================= A · the hook: Sampati wraps his wings round Jatayu in front of the white-hot Sun =================
  function shotHook(t, lt, dur) {
    camBegin(540, 1100, 1.0 + .01 * lt);
    sjSky(t, ['noon', 'white', .6], 'skA');
    sjSun(820, 700, 170, { heat: .85, key: 'sunA' });
    sjHeat(t, 1);
    const pk = t > PEEK, br = t > BRAVE;
    shield(540, 1760, 52, t,
      { eyes: br ? 'happy' : 'squeeze', mouth: br ? 'smile' : 'grit', brows: br ? 0 : -.3, worry: br ? 1 : .5, lookY: .8, hx: br ? .25 : 0, burn: .7, smoke: .9, sweat: .5, htilt: br ? .08 : 0, dy: Math.sin(t * 2.2) * .1 },
      { eyes: pk ? 'look' : 'closed', lookY: -.9, lookX: .2, mouth: pk ? 'O' : 'flat', blush: .4, hx: .15, dy: pk ? -.25 * easeOut(seg(t, PEEK, PEEK + .4)) : 0, htilt: pk ? -.1 : 0 }, 1, 'A');
    camEnd();
    caps(t);
    if (lt > dur - .35) flash((lt - (dur - .35)) / .35, '#FFFBEE');
  }

  // ================= B · Kailash at dawn: the bet =================
  function shotKailash(t, lt, dur) {
    const jump = seg(t, LAUNCH, LAUNCH + .55), crouch = clamp((t - CROUCH) * 3) * (1 - clamp((t - LAUNCH) * 8));
    camBegin(540, 1230 - 30 * easeIn(jump), 1.0 + .008 * lt);
    sjSky(t, 'dawn', 'skB');
    sjSun(800, 1440 - 60 * seg(t, B0, C0), 110, { key: 'sunB', heat: .1 });
    sjKailash(t, { cx: 540, top: 1440, flat: 230, sages: true, sx: 140, sy: 1760 });
    const bump = clamp(1 - Math.abs(t - BET) * 2.2);
    const pt = t > POINT && t < BET - .5;
    // little Jatayu: hops, points at the Sun with his chest out, then the wing bump, then crouch, launch
    const jHop = t < BET ? -.25 * Math.abs(Math.sin((t - B0) * 6)) * (t < POINT + 1 ? 1 : .3) : 0;
    vulture(660, 1450, 28, { ...JAT, eyes: t < POINT + .2 ? 'happy' : t < CROUCH ? 'sparkle' : 'determined', mouth: pt ? talk(t, POINT, BET - .6, 'grin', 'open') : t > CROUCH ? 'grit' : 'grin', blush: .4, puff: pt ? .8 : .2,
      hx: pt ? .5 : -.4, ...(pt ? { wingR: [7.2, -11.8], wingShapeR: 'point' } : {}), ...(bump > 0 ? { wingL: [-6.4, -7.6], wingShapeL: 'open' } : {}),
      dy: jHop - jump * 40, sq: crouch * .2 - jump * .3 + (jump > 0 && jump < .2 ? -.2 : 0), ...(jump > 0 ? flap(t, 2.4) : {}), fly: jump });
    vulture(420, 1450, 32, { ...SAM, eyes: t < NODS ? 'side' : t < CROUCH ? 'happy' : 'determined', lookX: t < NODS ? .9 : 0, mouth: t < NODS ? 'smirk' : t < CROUCH ? 'grin' : 'grit', hx: t < CROUCH ? .45 : 0,
      nod: t > NODS && t < NODS + .5 ? .4 * Math.sin((t - NODS) * 12) : 0, ...(bump > 0 ? { wingR: [6.4, -7.4], wingShapeR: 'open' } : {}),
      dy: -jump * 40, sq: crouch * .2 - jump * .3, ...(jump > 0 ? flap(t, 2.2, 1, .3) : {}), fly: jump });
    if (t > BET && t < BET + .6) sparkleBurst(540, 1230, 70, t - BET, 'bumpB', 8, ['#FFFFFF', GOLDC]);
    if (t > LAUNCH) for (const [x, k] of [[420, 'a'], [660, 'b']]) poof(x, 1440, 90, (t - LAUNCH) * 1.4, 'snow' + k, ['#FFFFFF', '#E4E2F2']);
    camEnd();
    caps(t);
  }

  // ================= C · so high: cities like wheels, rivers like threads =================
  function shotHigh(t, lt, dur) {
    const rise = 1 - easeOut(clamp(lt / .7));
    camBegin(540, 1000 + 20 * Math.sin(lt * .5), 1.0);
    sjSky(t, 'day', 'skC');
    sjEarth(t, { y: 1320 + lt * 6, k: .6 });
    sjCloudsPast(t, 160, 'cC', { n: 4, a: 200 });
    const w = t > WOW;
    vulture(340, 1170, 30, { ...SAM, fly: 1, ...flap(t, 1.6), eyes: w ? 'happy' : 'determined', mouth: w ? 'smile' : 'grin', hx: w ? .5 : 0, lookX: w ? .8 : 0, dy: rise * 30 + Math.sin(t * 3.2) * .3, rot: -.06 });
    vulture(740, 1230, 26, { ...JAT, fly: 1, ...flap(t, 1.9, 1, .4), eyes: w ? 'sparkle' : 'happy', lookY: w ? 1 : 0, mouth: w ? 'O' : 'grin', blush: .5, hx: -.1, nod: w ? .6 : 0, dy: rise * 34 + Math.sin(t * 3.6 + 1) * .3, rot: .06 });
    if (t > WOW) sparkleBurst(760, 960, 50, t - WOW, 'wowC', 6, ['#FFFFFF', GOLDC]);
    camEnd();
    caps(t);
    wipeOut(lt, dur, SKYW);
  }

  // ================= D · the race: overtakes, a tongue, a smirk =================
  function shotRace(t, lt, dur) {
    camBegin(540, 1050, 1.0);
    sjSky(t, ['day', 'noon', lt / dur * .4], 'skD');
    sjCloudsPast(t, 1100, 'cD', { n: 6, a: 220 });
    sjSpeed(t, .8, 'spD');
    const pass = easeInOutQ(seg(t, PASS - .3, PASS + .5)), tg = t > TONGUE && t < PASS - .3;
    // Jatayu ahead (higher) first, then Sampati overtakes
    const jy = lerp(1080, 1330, pass), sy = lerp(1380, 1080, pass);
    vulture(700, jy, 24, { ...JAT, fly: 1, ...flap(t, 2.6, 1, .2), eyes: tg ? ['happy', 'normal'] : pass > .5 ? 'angry' : 'happy', mouth: tg ? 'tongue' : pass > .5 ? 'grit' : 'grin', hx: tg ? -.7 : 0, lookY: tg ? .6 : 0, blush: .4, puff: pass > .6 ? .6 : 0, rot: .05, sweat: pass > .5 ? .4 : 0 });
    vulture(380, sy, 27, { ...SAM, fly: 1, ...flap(t, pass > 0 && pass < 1 ? 3.6 : 2.4, 1, .6), eyes: t > SMIRK ? 'side' : 'determined', lookX: t > SMIRK ? .9 : 0, lookY: t > SMIRK ? .5 : 0, mouth: t > SMIRK ? 'smirk' : 'grit', hx: t > SMIRK ? .6 : 0, rot: -.05, sweat: .3 });
    camEnd();
    caps(t);
    wipeIn(lt, SKYW);
  }
  const easeInOutQ = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;

  // ================= E · noon: the Sun blazes; Jatayu sinks =================
  function shotNoon(t, lt, dur) {
    const h = seg(t, E0, SINK), sink = easeIn(seg(t, SINK, F0 + .1));
    camBegin(540, 1060 + shakeXY(t, 2 * h)[1], 1.0);
    sjSky(t, ['noon', 'white', h], 'skE');
    sjSun(540, 300, 230 + 40 * h, { heat: .4 + .6 * h, key: 'sunE' });
    sjHeat(t, h);
    vulture(330, 1240, 26, { ...SAM, fly: 1, ...flap(t, 2.0, .9, .4), eyes: 'squeeze', mouth: 'grit', sweat: .4 + .6 * h, smoke: h * .4, rot: -.04 });
    const jo = { ...JAT, fly: 1, eyes: h < .45 ? 'tired' : 'swirl', mouth: h < .45 ? 'grit' : 'wobble', sweat: 1, smoke: .3 + .7 * h, burn: h * .6, blush: .2 };
    if (t < SINK) vulture(720, 1280, 23, { ...jo, ...flap(t, lerp(2.4, 1.0, h), lerp(1, .5, h), .2), rot: .05 + .1 * h, dy: Math.sin(t * 5) * .3 * h });
    else vulture(720 + 80 * sink, 1280 + 900 * sink, 23, { ...jo, eyes: 'closed', mouth: 'O', wingL: [-4.6, -10.5], wingR: [4.6, -10.5], wingShapeL: 'fold', wingShapeR: 'fold', rot: .3 + sink * 1.8 });
    camEnd();
    caps(t);
    if (lt > dur - .1) flash(1, '#FFFBEE');
  }

  // ================= F · Sampati sees, dives and covers him =================
  function shotShield(t, lt, dur) {
    if (t < DIVE) {   // F1: close on Sampati: the eyes go wide
      const sw = t > F0 + .35;
      camBegin(540, 1080, 1.0 + .03 * lt);
      sjSky(t, 'white', 'skF1');
      sjSun(860, 520, 200, { heat: 1, key: 'sunF1' });
      vulture(540, 1980, 70, { ...SAM, fly: 1, eyes: sw ? 'wide' : 'squeeze', mouth: sw ? 'O' : 'grit', lookX: .6, lookY: .9, hx: .3, sweat: .8, brows: sw ? .8 : -.3, take: sw ? .08 * Math.exp(-(t - F0 - .35) * 6) : 0, emote: sw ? '!' : null, ...emo(t, F0 + .35, 2) });
      camEnd();
      fadeIn(lt, '#FFFBEE', .25);
    } else if (t < WRAP) {   // F2: the dive, speed lines streaming UP (he plunges)
      const k = seg(t, DIVE, WRAP);
      camBegin(540, 1060, 1.0);
      sjSky(t, ['white', 'noon', .3], 'skF2');
      sjSpeed(t, 1, 'spF2', -1);
      vulture(540 + 60 * Math.sin(k * 3), lerp(700, 1500, easeIn(k)), 30, { ...SAM, fly: 1, wingL: [-4.2, -12.8], wingR: [4.2, -12.8], wingShapeL: 'fold', wingShapeR: 'fold', eyes: 'determined', mouth: 'grit', rot: Math.PI * .92, smoke: .3 });
      vulture(560, lerp(1500, 1620, k), 20, { ...JAT, fly: 1, eyes: 'closed', mouth: 'O', wingL: [-4.6, -10.5], wingR: [4.6, -10.5], wingShapeL: 'fold', wingShapeR: 'fold', rot: .7 + k, smoke: .6 });
      camEnd();
    } else {   // F3: the wrap, the fire, the brave smile
      const fk = clamp((t - FIRE) * 1.5), sm = t > SMILE, wr = backOut(clamp((t - WRAP) * 3.5));
      camBegin(540, 1100 + 30 * (1 - wr), 1.0 + .02 * (t - WRAP));
      sjSky(t, ['noon', 'white', .7], 'skF3');
      sjSun(830, 640, 180, { heat: .9, key: 'sunF3' });
      sjHeat(t, .8);
      const S = { eyes: sm ? 'happy' : t > FIRE + .2 ? 'squeeze' : 'determined', mouth: sm ? 'smile' : 'grit', brows: sm ? 0 : -.3, worry: sm ? 1 : 0, lookY: .8, hx: sm ? .25 : 0, burn: fk * .8, smoke: fk, sweat: .6, htilt: sm ? .08 : 0, sq: .12 * (1 - wr), take: t < WRAP + .3 ? .1 : 0 };
      const F = flap(t, 2.4), mixW = (a, b) => [lerp(a[0], b[0], wr), lerp(a[1], b[1], wr)];
      if (wr < 1) Object.assign(S, { wingL: mixW(F.wingL, HUG.wingL), wingR: mixW(F.wingR, HUG.wingR), wingAL: lerp(F.wingAL, HUG.wingAL, wr), wingAR: lerp(F.wingAR, HUG.wingAR, wr) });
      shield(540, 1760, 52, t, S, { eyes: t > SMILE + .6 ? 'look' : 'closed', lookY: -.9, lookX: .2, mouth: t > SMILE + .6 ? 'O' : 'flat', blush: .4, hx: .15, dy: t > SMILE + .6 ? -.2 : 0 }, fk, 'F');
      camEnd();
    }
    caps(t);
    fadeOut(lt, dur, '#3A2A30', .3);
  }

  // ================= G · the fall: Jatayu safe on the trees, Sampati onto the rocks =================
  function shotFall(t, lt, dur) {
    const k = seg(t, G0, CRASH), sh = t > CRASH ? shakeXY(t, 14 * Math.exp(-(t - CRASH) * 5)) : [0, 0];
    camBegin(540 + sh[0], lerp(1000, 1380, ease(k)) + sh[1], 1.0);
    sjSky(t, ['smoke', 'noon', .3], 'skG', -400, 2900);
    sjSun(540, 220, 140, { heat: .6, key: 'sunG' });
    sjForest(t, { y: 1900, x0: -120 });
    sjRocks(t, { y: 1930, x0: 620 });
    // Jatayu drifts down left, swaying like a leaf; lands in the treetops
    const jk = ease(seg(t, G0, LAND)), jx = lerp(470, 220, jk) + Math.sin(t * 3) * 30 * (1 - jk), jy = lerp(900, 1820, jk);
    vulture(jx, jy, 18, { ...JAT, fly: 1, eyes: 'closed', mouth: 'flat', wingL: [-5.5, -9], wingR: [5.5, -9], wingShapeL: 'open', wingShapeR: 'open', rot: Math.sin(t * 3) * .3, smoke: .3 * (1 - jk) });
    if (t > LAND) poof(220, 1840, 80, (t - LAND) * 1.2, 'leafG', [SJ.leafLt, SJ.leaf]);
    // Sampati tumbles right, burning, smoke trail
    const sk = easeIn(seg(t, G0, CRASH)), sx = lerp(600, 820, sk), sy = lerp(880, 1930, sk);
    if (t < CRASH) {
      boilSeed('trailG');
      for (let i = 0; i < 6; i++) { const q = clamp(sk - i * .06); paint(ellPts(lerp(600, 820, q), lerp(880, 1930, q) - 200, 50 + i * 12, 40 + i * 10, 12), { wash: SJ.smoke, washOp: 120 - i * 16, ink: null }); }
      vulture(sx, sy, 22, { ...SAM, fly: 1, eyes: 'squeeze', mouth: 'wobble', wingL: [-5, -11], wingR: [5, -11], wingShapeL: 'fold', wingShapeR: 'fold', burn: 1, smoke: 1, rot: t * 4 });
      for (let i = 0; i < 3; i++) sjFlame(sx + (i - 1) * 40, sy - 200 + i * 20, 22, t + i, 'gf' + i);
    } else {
      poof(820, 1900, 160, (t - CRASH) * 1.1, 'dustG', [SJ.stoneLt, SJ.stone]);
      vulture(820, 1935, 22, { ...SAM, bald: 1, eyes: 'x', mouth: 'flat', rot: -1.45, noShadow: true, smoke: .5 * (1 - clamp(t - CRASH)) });
    }
    camEnd();
    caps(t);
    fadeIn(lt, '#3A2A30', .3);
    fadeOut(lt, dur, '#1A1830', .4);
  }

  // ================= H · the Vindhya at dawn: no wings, no brother =================
  function shotWake(t, lt, dur) {
    camBegin(540, 1180, 1.0 + .01 * lt);
    sjVindhya(t, { k: lerp(.25, .75, seg(t, H0, I0)), ledge: [600, 1460] });
    const up = t > WAKE, st = t > STUBS, call = t > CALL;
    const look = call ? Math.sin((t - CALL) * 2.4) : 0;
    vulture(560, 1462, 32, { ...SAM, age: .15, bald: 1, eyes: !up ? 'closed' : st && !call ? 'wide' : call ? (t > CALL + 1.4 ? 'sad' : 'normal') : 'tired', mouth: call ? (t < CALL + 1.3 ? 'open' : 'wobble') : st ? 'O' : 'flat', mouthK: 1.2,
      ...(st && !call ? { wingL: [-4.6, -6.4], wingR: [4.6, -6.6], lookY: .3, lookX: 0 } : {}), hx: call ? look * .9 : 0, lookX: call ? look : 0, nod: !up ? 1.2 : 0, htilt: !up ? .3 : 0, worry: call ? .6 : 0,
      emote: st && !call ? '!?' : null, ...emo(t, STUBS, 1.4), sq: !up ? .1 : 0 });
    if (call && t < CALL + 1.8) {   // the call ringing out (painted arcs, fading: the echo)
      boilSeed('echoH');
      for (let i = 0; i < 3; i++) { const a = (t - CALL - i * .35) * 1.1; if (a < 0 || a > 1) continue; const r = 80 + a * 340; inkLine(Array.from({ length: 7 }, (_, j) => { const an = -1.2 + j * .4; return [560 + Math.sin(an) * r, 1110 - Math.cos(an) * r * .5]; }), 3 * (1 - a), '#FFF6E8', 'ink', .6); }
    }
    camEnd();
    caps(t);
    fadeIn(lt, '#1A1830', .5);
    wipeOut(lt, dur, STONEW);
  }

  // ================= I · the sage's promise =================
  function shotSage(t, lt, dur) {
    camBegin(540, 1180, 1.0);
    sjSky(t, 'day', 'skI');
    boilSeed('iground');
    paint([[-300, 1440], [400, 1420], [1380, 1450], [1380, 2600], [-300, 2600]], { wash: SJ.lawn, fill: SJ.lawnDk, fillOp: 50, tex: .5, ink: SJ.ink, sw: 1.2, curv: .4 });
    sjAshoka(160, 1450, 300, 'iTree');
    sjAshoka(930, 1440, 260, 'iTree2');
    const b = t > BLESS;
    rishi(330, 1500, 12.5, 0, { boilKey: 'rsI', seed: 5, eyes: b ? 'happy' : 'normal', mouth: talk(t, I0 + .3, BLESS, 'smile', 'open'), hx: .4, handR: b ? [5.5, -21] : [4.6, -16], bendR: 1, armR: null });
    vulture(720, 1500, 30, { ...SAM, age: .3, bald: 1, eyes: b ? 'sparkle' : 'sad', mouth: b ? 'smile' : 'flat', hx: -.5, lookX: -.6, blush: b ? .5 : 0, worry: b ? 0 : .5, nod: b ? -.3 : .4 });
    if (t > BLESS && t < BLESS + 1) sparkleBurst(720, 1080, 90, t - BLESS, 'blessI', 10, ['#FFFFFF', GOLDC]);
    if (b) hearts(720, 1000, t, BLESS + .5, 'hI', 2, 16);
    camEnd();
    caps(t);
    wipeIn(lt, STONEW);
  }

  // ================= J1 · the years: suns and moons wheel; he grows old =================
  function shotYears(t, lt, dur) {
    const k = seg(t, J0, K0), cyc = (t - J0) * 1.3;
    camBegin(540, 1180, 1.0 + .03 * lt);
    const day = .5 + .5 * Math.sin(cyc * TAU);
    sjVindhya(t, { k: day, ledge: [600, 1460], sun: () => {
      const a = frac(cyc) * Math.PI;   // the sun by day, the moon by night, arcing over
      boilSeed('wheel');
      const sx = 1100 - frac(cyc) * 1160, sy = 1100 - Math.sin(a) * 600;
      if (day > .5) sjSun(sx, sy, 60, { key: 'sunJ' }); else { glow(sx, sy, 120, '#DCE6FF', .4); paint(ellPts(sx, sy, 50, 50, 20), { wash: '#F4F2E6', ink: SJ.ink, sw: 1 }); }
    } });
    if (k > .35 && k < .65) { boilSeed('rainJ'); for (let i = 0; i < 26; i++) { const x = hash(i * 3.1) * 1180, y = ((hash(i * 7.7) * 2000 + t * 1600) % 2000); inkLine([[x, y], [x - 12, y + 60]], 1.6, '#C8E0F4', 'inkfine', 0); } }
    vulture(560, 1462, 32, { ...SAM, age: lerp(.3, 1, ease(k)), bald: 1, eyes: k < .5 ? 'tired' : 'sad', mouth: 'flat', lookY: -.6, lookX: .3, hx: .2, nod: -.2 + .3 * k });
    camEnd();
    caps(t);
    fadeOut(lt, dur, '#3A1A20', .35);
  }

  // ================= J2 · far away: old Jatayu dies fighting Ravana; Sampati never knew =================
  function shotRavana(t, lt, dur) {
    if (t < UNAWARE) {
      const atk = ease(seg(t, K0 + .3, SWORD)), hit = t > SWORD, fall = easeIn(seg(t, SWORD + .15, UNAWARE));
      const sh = hit ? shakeXY(t, 10 * Math.exp(-(t - SWORD) * 5)) : [0, 0];
      camBegin(540 + sh[0], 1150 + sh[1], 1.0);
      sjSky(t, ['dusk', 'night', .35], 'skJ2');
      for (let i = 0; i < 3; i++) sjCloud(150 + i * 400, 1700 + (i % 2) * 60, 180, 'cj' + i, { col: '#7A5A7A', dk: '#5A3E5E' });
      // Ravana in his chariot: from the rail up
      const swing = hit ? 1 : seg(t, SWORD - .5, SWORD) * -.4;
      ravana(640, 1990, 21, { boilKey: 'rvJ', all: { eyes: hit ? 'angry' : 'wide', mouth: hit ? 'grin' : 'O' }, heads: { 4: { eyes: 'angry', mouth: hit ? 'smirk' : 'teeth' } }, noShadow: true,
        arm: (a, s, kk, def) => a === 19 ? { ...def, hand: hit ? [4, -12] : [10.5, -25], shape: 'fist', front: true, held: (u, sw) => khadga(u, sw, hit ? 2.2 : -.4 + swing) } : def });
      boilSeed('railJ');
      paint(rrPts(330, 1800, 680, 110, 30), { wash: SJ.gold, fill: SJ.goldDk, fillOp: 60, tex: .4, ink: SJ.ink, sw: 1.4 });
      for (let i = 0; i < 5; i++) paint(ellPts(400 + i * 135, 1855, 20, 20, 10), { wash: '#D2304A', ink: SJ.ink, sw: .8 });
      if (t > SWORD - .1 && t < SWORD + .3) { boilSeed('slashJ'); paint(ribbon([[380, 900], [520, 1080], [700, 1180]], 30, 4), { wash: '#FFFFFF', washOp: 230, ink: null }); }
      // old Jatayu: flies in to attack, then falls
      const jx = lerp(180, 360, atk) - fall * 120, jy = lerp(1120, 1020, atk) + fall * 1100;
      vulture(jx, jy, 22, { ...JAT, boilKey: 'jatOld', age: 1, fly: 1, ...(hit ? { wingL: [-5.5, -11], wingR: [5.5, -11], wingShapeL: 'fold', wingShapeR: 'fold' } : flap(t, 2.6)), eyes: hit ? 'closed' : 'angry', mouth: hit ? 'O' : 'open', mouthK: 1.2, hx: .5, rot: hit ? .4 + fall * 2 : .15 });
      if (hit) for (let i = 0; i < 6; i++) { const q = t - SWORD; sjFeather(360 + Math.cos(i) * 80 * (1 + q) + i * 10, 1000 + q * 260 + Math.sin(i * 2) * 60, 22, q * 3 + i, i % 2 ? VULT_WHO.jatayu.body : VULT_WHO.jatayu.lt, 'fj' + i); }
      camEnd();
      fadeIn(lt, '#3A1A20', .35);
    } else {   // back on the Vindhya: Sampati, unaware, watching the sunset
      camBegin(540, 1160, 1.05);
      sjVindhya(t, { dusk: .8, ledge: [600, 1460], sun: () => sjSun(300, 1060, 80, { key: 'sunJ3', gentle: 1, heat: 0 }) });
      vulture(560, 1462, 32, { ...SAM, age: 1, bald: 1, eyes: 'tired', mouth: 'flat', lookX: -.6, lookY: -.2, hx: -.4 });
      camEnd();
      if (t < UNAWARE + .2) flash(1 - (t - UNAWARE) / .2, '#000000');
    }
    caps(t);
    wipeOut(lt, dur, DUSKW);
  }

  // ================= K · the monkeys below his cave: "food!" =================
  const MONKEYS = (t, o = {}) => {
    const up = o.up || 0;
    jambavan(110, 1650, 14, { boilKey: 'jbK', seed: 31, sit: 1, eyes: up ? 'wide' : 'closed', mouth: up ? 'O' : 'frown', hx: up ? .5 : 0, bow: up ? 0 : .3, emote: up ? '!!' : null, emoteK: up, emoteAge: o.age || 0 });
    angada(330, 1665, 15, { sit: 1, eyes: o.angEyes || (up ? 'wide' : 'closed'), mouth: o.angMouth || (up ? 'O' : 'frown'), hx: up ? .6 : .2, bow: o.angBow ?? (up ? 0 : .4), brow: -.3 });
    hanuman(560, 1665, 15, { boilKey: 'hnK', seed: 13, sit: 1, gada: 0, eyes: up ? 'wide' : 'closed', mouth: up ? 'O' : 'frown', hx: up ? .7 : 0, bow: up ? 0 : .35, sweat: up ? .8 : 0 });
  };
  function shotMonkeys(t, lt, dur) {
    camBegin(540, 1200, 1.0);
    sjVindhya(t, { k: 1, ledge: [600, 1250], plateau: 1570 });
    const out = easeOut(seg(t, PEEKOUT, PEEKOUT + .8)), up = t > LOOKUP, SX = lerp(1010, 830, out);
    const SO = { ...SAM, age: 1, bald: 1, eyes: t > FOOD ? 'sparkle' : 'tired', mouth: t > FOOD ? 'grin' : 'flat', hx: -.6, lookX: -.8, lookY: .7, blush: t > FOOD ? .3 : 0, nod: .3 };
    vulture(SX, 1252, 30, SO);
    if (t > FOOD + .3) { boilSeed('droolK'); const q = frac((t - FOOD) * .8), [bx, by] = vultureBeak(SX, 1252, 30, SO); paint(ellPts(bx - 6, by + 24 + q * 60, 9, 13, 8), { wash: '#BFE6FF', washOp: 255 * (1 - q), ink: SJ.ink, sw: .6 }); }
    MONKEYS(t, { up: up ? 1 : 0, age: t - LOOKUP });
    camEnd();
    caps(t);
    wipeIn(lt, DUSKW);
  }

  // ================= L · the name =================
  function shotName(t, lt, dur) {
    if (t < NAME) {
      camBegin(540, 1200, 1.0);
      sjVindhya(t, { k: 1, ledge: [600, 1250], plateau: 1570 });
      vulture(830, 1252, 30, { ...SAM, age: 1, bald: 1, eyes: 'sparkle', mouth: 'grin', hx: -.6, lookX: -.8, lookY: .7, nod: .3 });
      MONKEYS(t, { up: 0, angEyes: 'sad', angMouth: talk(t, M0 + .2, NAME - .2, 'frown', 'open'), angBow: .2 });
      sjBubble(300, 1150, 140, clamp((t - M0 - .5) * 3), 330, 1380, (x, y, r) => vulture(x, y + r * .72, r * .08, { ...JAT, boilKey: 'jbub', age: 1, eyes: 'normal', mouth: 'smile', wingL: [-6, -9], wingR: [6, -9], wingShapeL: 'spread', wingShapeR: 'spread', noShadow: true }), 'bubL');
      camEnd();
    } else {   // a slow push in on Sampati's face, frozen
      const k = seg(t, NAME, N0);
      camBegin(540, 1060, 1.0 + .25 * ease(k));
      sjVindhya(t, { k: .85, ledge: [640, 1700], cave: false });
      vulture(540, 1880, 62, { ...SAM, age: 1, bald: 1, eyes: 'wide', mouth: t < NAME + .4 ? 'grin' : 'O', mouthK: .8, hx: 0, lookX: 0, lookY: .2, take: .1 * Math.exp(-(t - NAME) * 5), brows: .6, worry: .3 });
      camEnd();
      if (t < NAME + .15) flash(1 - (t - NAME) / .15, '#FFFFFF');
    }
    caps(t);
    fadeOut(lt, dur, '#2A2A3A', .3);
  }

  // ================= M · he finds out; he cries =================
  function shotGrief(t, lt, dur) {
    camBegin(560, 1330, 1.25 + .02 * lt);
    sjVindhya(t, { k: .7, ledge: [640, 1700], plateau: 1570, cave: false });
    const g = t > GRIEF, w = t > GRIEF + .6;
    angada(360, 1665, 15, { sit: 1, eyes: 'sad', mouth: talk(t, ASK + 1.0, GRIEF - .2, 'frown', 'open'), hx: .5, bow: .3, brow: -.3 });
    hanuman(150, 1665, 14, { boilKey: 'hnM', seed: 13, sit: 1, gada: 0, eyes: 'sad', mouth: 'frown', hx: .5, bow: .3, pray: g ? .8 : 0 });
    vulture(760, 1660, 34, { ...SAM, age: 1, bald: 1, eyes: g ? (w ? 'squeeze' : 'sad') : 'wide', mouth: g ? (w ? 'open' : 'wobble') : talk(t, ASK, ASK + 1.0, 'O', 'talk'), mouthK: .9, worry: 1, tears: g ? clamp((t - GRIEF) * 1.5) : 0, hx: -.4, lookX: -.5, nod: g ? .6 : 0, htilt: g ? -.1 : 0, dy: w ? Math.sin(t * 14) * .08 : 0 });
    camEnd();
    caps(t);
    fadeIn(lt, '#2A2A3A', .3);
    wipeOut(lt, dur, DUSKW);
  }

  // ================= N · the water for his brother =================
  function shotOffer(t, lt, dur) {
    camBegin(540, 1200, 1.0);
    sjShore(t, { dusk: .9, sandY: 1600, sun: () => sjSun(540, 1080, 90, { key: 'sunN', gentle: 1, glowK: .8 }) });
    const walk = seg(t, O0, OFFER - .6), x = lerp(-80, 560, ease(walk)), carry = t < OFFER - .4;
    if (carry) {   // Hanuman and Angada carry him between them
      vulture(x, 1560, 26, { ...SAM, age: 1, bald: 1, eyes: 'sad', mouth: 'flat', tears: .5, hx: .3, dy: -1.5 + Math.sin(t * 9) * .1, noShadow: true });
      hanuman(x - 120, 1640, 10, { boilKey: 'hnN', seed: 13, gada: 0, walk: t * 1.6, eyes: 'sad', mouth: 'flat', hx: .5, handR: [6, -18], bendR: 1 });
      angada(x + 130, 1640, 10, { walk: t * 1.6 + .5, eyes: 'sad', mouth: 'flat', hx: -.4, handL: [-6, -18], bendL: 1 });
    } else {
      const off = t > OFFER, q = clamp((t - OFFER) * .8);
      vulture(560, 1630, 28, { ...SAM, age: 1, bald: 1, eyes: 'closed', mouth: off ? 'smile' : 'flat', tears: .6, ...(off ? { wingL: [-1.6, -4.6], wingR: [1.6, -4.4], bendL: 1, bendR: 1 } : {}), nod: .5 });
      if (off) { boilSeed('dropsN'); for (let i = 0; i < 8; i++) { const d = frac((t - OFFER) * .9 + i / 8); paint(ellPts(540 + (i % 2) * 40 + Math.sin(i) * 8, 1520 + d * 150, 7, 10, 8), { wash: '#CFEFFF', washOp: 230 * (1 - d), ink: SJ.ink, sw: .5 }); }
        glow(560, 1660, 260 * q, '#FFE0A0', .45 * q); }
      sjBubble(840, 1120, 140, clamp((t - OFFER - .8) * 2.5) * (1 - seg(t, P0 - .5, P0)), 640, 1300,
        (bx, by, r) => vulture(bx, by + r * .66, r * .066, { ...JAT, boilKey: 'jmem', eyes: 'happy', mouth: 'grin', blush: .6, noShadow: true }), 'bubN');
    }
    camEnd();
    caps(t);
    wipeIn(lt, DUSKW);
    fadeOut(lt, dur, '#1A1A2A', .25);
  }

  // ================= O · his vulture eyes: Lanka, and Sita =================
  function shotSight(t, lt, dur) {
    if (t < ZOOM) {   // the eye narrows, a glint
      camBegin(540, 1000, 1.0);
      sjShore(t, { dusk: .9, sandY: 2400 });
      const SE = { ...SAM, age: 1, bald: 1, eyes: t > P0 + .4 ? 'focus' : 'normal', lookX: .2, hx: .1, brows: -.4 };
      vulture(470, 2350, 110, SE);
      if (t > P0 + .5) { const [ex, ey] = vultureEye(470, 2350, 110, SE, 1); paint(starPts(ex + 20, ey - 30, 40 * popk(t, P0 + .5), .3, 4), { wash: '#FFFFFF', ink: null }); }
      camEnd();
      fadeIn(lt, '#1A1A2A', .25);
    } else if (t < SITA) {   // flying across the sea to Lanka
      const z = easeIn(seg(t, ZOOM, SITA));
      camBegin(540, lerp(1150, 1050, z), lerp(1, 3.2, z));
      sjShore(t, { dusk: .9, hz: 1100, sandY: 2600, sun: () => sjSun(860, 900, 60, { key: 'sunO', gentle: 1 }) });
      sjLanka(540, 1100, 80, 'lkO');
      camEnd();
      sjSpeed(t, .6 * z, 'spO', 1);
    } else if (t < BACK) {   // Sita under the ashoka, in a gold-ringed vision
      camBegin(540, 1200, 1.0);
      sjSky(t, ['dusk', 'night', .4], 'skO');
      boilSeed('grO'); paint([[-300, 1450], [1380, 1430], [1380, 2600], [-300, 2600]], { wash: '#4E7A4A', fill: '#2E5A3A', fillOp: 50, tex: .5, ink: SJ.ink, sw: 1 });
      sjAshoka(720, 1460, 420, 'asO');
      parvati(470, 1470, 15, { boilKey: 'stO', seed: 7, pal: SITA_PAL, ...SITA_SKIN, eyes: 'sad', mouth: 'frown', hx: .3, lean: .2 });
      camEnd();
      boilSeed('visO');   // the vision's ring
      const R = 470 * popk(t, SITA, 5);
      const ring = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU; ring.push([540 + Math.cos(a) * R, 1150 + Math.sin(a) * R * 1.05]); }
      const outer = [[-60, -60], [W + 60, -60], [W + 60, H + 60], [-60, H + 60], [-60, -60]];
      paint([...outer, ...ring.reverse()], { wash: '#1A1A2A', ink: null });
      inkLine(ring, 6, GOLDC, 'ink', .5);
    } else {   // back: the monkeys leap for joy
      camBegin(540, 1220, 1.0);
      sjShore(t, { dusk: 1, sandY: 1600, sun: () => sjSun(540, 1080, 90, { key: 'sunN', gentle: 1 }) });
      const hop = k => -2 * Math.abs(Math.sin((t - BACK) * 7 + k));
      hanuman(260, 1660, 10, { boilKey: 'hnO', seed: 13, gada: 0, eyes: 'happy', mouth: 'grin', dy: hop(0), handL: [-6, -27], handR: [6, -27], emote: '!!', emoteK: popk(t, BACK) });
      angada(820, 1660, 10, { eyes: 'happy', mouth: 'grin', dy: hop(1), handL: [-6, -27], handR: [6, -27] });
      vulture(540, 1620, 26, { ...SAM, age: 1, bald: 1, eyes: 'happy', mouth: 'smile', blush: .4 });
      camEnd();
    }
    caps(t);
    wipeOut(lt, dur, DUSKW);
  }

  // ================= P · as he told them, his wings grew back (red) =================
  function shotWings(t, lt, dur) {
    const g = seg(t, GROW, SPREAD - .3), sp = t > SPREAD, off = easeIn(seg(t, TAKEOFF, R0 + .2));
    camBegin(540, 1200 - 300 * off, 1.0);
    sjVindhya(t, { dusk: .85, ledge: [640, 1760], plateau: 1560, cave: false, sun: () => sjSun(860, 900, 110, { key: 'sunP', gentle: 1, glowK: .8 }) });
    if (t > GROW) glow(540, 1250, 300 + 200 * g, '#FFC07A', .5 * clamp((t - GROW) * 2));
    const SO = { ...SAM, age: lerp(1, .55, g), bald: 1, regrow: ease(g), eyes: t < GROW ? 'normal' : sp ? 'happy' : 'wide', mouth: t < GROW ? talk(t, Q0 + .2, GROW, 'smile', 'talk') : sp ? 'grin' : 'O', tears: sp ? .4 : 0, blush: sp ? .4 : 0,
      ...(t > GROW && !sp ? { wingL: [-6, -8.5], wingR: [6, -8.5], wingShapeL: 'spread', wingShapeR: 'spread' } : {}),
      ...(sp ? flap(t, off > 0 ? 2.2 : .8, off > 0 ? 1 : .5) : {}), fly: off > 0 ? 1 : 0, dy: -off * 60 };
    vulture(560, 1600, 32, SO);
    if (t > GROW) for (let i = 0; i < 4; i++) if (t > GROW + i * .6 && t < GROW + i * .6 + .8) sparkleBurst(540 + (i % 2 ? 160 : -160), 1240 - i * 20, 70, t - GROW - i * .6, 'gP' + i, 8, ['#FFFFFF', '#FF8A5A']);
    const ch = sp;
    jambavan(110, 1720, 12.5, { boilKey: 'jbP', seed: 31, eyes: ch ? 'happy' : 'wide', mouth: ch ? 'grin' : 'O', hx: .5, handR: ch ? [6, -26] : undefined });
    hanuman(300, 1730, 13, { boilKey: 'hnP', seed: 13, gada: 0, eyes: ch ? 'happy' : 'wide', mouth: ch ? 'grin' : 'O', hx: .5, dy: ch ? -1.5 * Math.abs(Math.sin(t * 7)) : 0, handL: ch ? [-6, -27] : undefined, handR: ch ? [6, -27] : undefined });
    angada(830, 1730, 13, { eyes: ch ? 'happy' : 'wide', mouth: ch ? 'grin' : 'O', hx: -.5, dy: ch ? -1.5 * Math.abs(Math.sin(t * 7 + 1)) : 0, handL: ch ? [-6, -27] : undefined, handR: ch ? [6, -27] : undefined });
    camEnd();
    caps(t);
    wipeIn(lt, DUSKW);
    if (lt > dur - .4) flash((lt - (dur - .4)) / .4, '#FFE6C0');
  }

  // ================= Q · the ask: the brothers, little again, snuggled at sunset on Kailash =================
  function shotAsk(t, lt, dur) {
    camBegin(540, 1230, 1.0 + .01 * lt);
    sjSky(t, 'dusk', 'skQ');
    sjSun(190, 1290, 100, { key: 'sunQ', gentle: 1, glowK: .9 });
    sjKailash(t, { cx: 540, top: 1440, flat: 230 });
    const S = { ...SAM, eyes: 'happy', mouth: 'smile', blush: .5, hx: .3, wingR: [3.4, -2.4], wingShapeR: 'hug', bendR: 1, htilt: .1 };
    vulture(470, 1450, 32, { ...S, part: 'body' });
    vulture(640, 1452, 25, { ...JAT, eyes: 'happy', mouth: 'smile', blush: .7, hx: -.4, htilt: -.18 + .04 * Math.sin(t * 2), lean: -.3 });
    vulture(470, 1450, 32, { ...S, part: 'wings' });
    hearts(560, 1080, t, R0 + 1.4, 'hQ', 3, 18);
    camEnd();
    caps(t);
    fadeIn(lt, '#FFE6C0', .4);
    if (lt > dur - .3) { flushLetters(); brushWipe((lt - (dur - .3)) / .6, [HSK.peach, HSK.marigold]); }
  }

  function shotCard(t, lt, dur) {
    hsCard(t, CARDC);
    if (lt < .3) brushWipe(.5 + lt / .6, [HSK.peach, HSK.marigold]);
  }

  shots([[0, shotHook], [B0, shotKailash], [C0, shotHigh], [D0, shotRace], [E0, shotNoon], [F0, shotShield], [G0, shotFall], [H0, shotWake], [I0, shotSage],
    [J0, shotYears], [K0, shotRavana], [L0, shotMonkeys], [M0, shotName], [N0, shotGrief], [O0, shotOffer], [P0, shotSight], [Q0, shotWings], [R0, shotAsk], [CARD, shotCard]]);
})();
