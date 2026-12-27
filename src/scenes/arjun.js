// arjun.js: "She's 16. Tomorrow, they marry her off." (ad 164, Painted, Bangers captions, OG-style SFX with music in a few
// places, no voice). LESSONS FROM LEGEND, Episode 7: Arjun. Script by Shivangi Singh (@thebrowngirl_ss). Dev, 22, a
// factory technician, comes home on holiday to a village and finds his sister Sona's wedding is tomorrow. His mother,
// his grandmother and aunts, his father and uncles all tell him to keep out of it. On the roof that night she begs him to
// take her away; "I can't go against family." "WHY NOT?" says Arjun, warming his hands at their fire, and tells them
// about Kurukshetra (Bhishma Parva 25–26, 108, 120–122; Karna Parva 91; Stri Parva 27). Dev calls the police. She finishes
// school in the city, and the village's other girls go to college too. Moral: stand up against wrong, even if it's your
// own family. Sets in src/village.js and src/kuru.js, props in arjun_props.js; tools/arjun_sfx.mjs has the same times.
(() => {
  // ---- time constants (keep in sync with STORYBOARD.md and tools/arjun_sfx.mjs)
  const SNATCH = 1.3, GARLAND = 2.1;
  const B0 = 3.2, SIGN = 4.8, SEES = 5.9;
  const C0 = 7.4, CLING = 8.7;
  const D0 = 11.2;
  const E0 = 14.6, LOOKDOWN = 17.3;
  const F0 = 18.8;
  const G0 = 22.2, BADA = 24.2;
  const H0 = 26.6;
  const I0 = 30.4;
  const J0 = 33.2, REVEAL = 34.2, NAME = 35.0;
  const K0 = 37.4;
  const L0 = 41.0;
  const M0 = 43.6;
  const N0 = 46.4, FLARE = 48.6;
  const O0 = 49.8, FACE = 51.9;
  const P0 = 54.6, SLIP = 56.2;
  const Q0 = 58.4, RISE = 60.4;
  const R0 = 62.2, BED = 64.3;
  const S0 = 66.6, SHAK = 67.9, KARNA = 69.0;
  const T0 = 71.0;
  const U0 = 75.2;
  const V0 = 78.4;
  const X1 = 81.8;
  const X0 = 85.6;
  const Y0 = 88.0, FOOT = 89.9, FADE = 91.4;
  const Z0 = 92.4, EAR = 93.7;
  const AA0 = 96.0, CLEAR = 97.6;
  const BB0 = 99.2;
  const CC0 = 102.6;
  const DD0 = 106.2;
  const EE0 = 109.8, ASK = 112.0, CARD = 114.8;
  const CARDC = cardTimes(CARD);

  const popk = (t, t0, k = 4) => backOut(clamp((t - t0) * k));
  const wipeIn = (lt, cols) => { if (lt < .3) { flushLetters(); brushWipe(.5 + lt / .6, cols); } };
  const wipeOut = (lt, dur, cols) => { if (lt > dur - .3) { flushLetters(); brushWipe((lt - (dur - .3)) / .6, cols); } };
  const talk = (t, a, b, rest = 'flat', open = 'open') => (t > a && t < b && Math.sin((t - a) * 17) > -.2) ? open : rest;
  const eio = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  const LIMEW = ['#D8C4A0', '#F4E8D2'], MUDW = ['#BE9A68', '#E2C69A'], DUSKW = ['#C87A6A', '#F6C88A'], NIGHTW = ['#20264E', '#3E3A6E'], FIREW = ['#F07A22', '#FFD27A'], OLDW = ['#8E5A2E', '#3A2418'], DAYW = ['#8EC8E8', '#E2F2FA'];
  const old = lt => flashEdge(clamp(lt / .4), 'fe');
  const sitY = (top, u) => top + 11.3 * u;

  // ---- every caption: [text, y, t0, life, size, colour, x]
  const two = (a, b, t0, life, sa = 72, sb = 76, y = 470, gap = .35) => [[a, y, t0 + .1, life - .1, sa], [b, y + (sa + sb) * .68, t0 + gap, life - gap, sb, GOLDC]];
  const CAPS = [
    ['SHE\'S 16.', 482, -1, B0 + .9, 120], ['TOMORROW, THEY MARRY HER OFF.', 604, -1, B0 + .9, 78, GOLDC],
    ...two('DEV, 22, CAME HOME FOR A HOLIDAY.', 'HIS SISTER\'S WEDDING WAS TOMORROW.', B0, C0 - B0, 66, 64, 470, SIGN - B0 + .1),
    ...two('THEY\'D PICKED A MUCH OLDER MAN.', '"BHAIYA, PLEASE STOP THEM…"', C0, D0 - C0, 68, 74, 470, CLING - C0 + .1),
    ...two('"MA, SHE\'S STILL IN SCHOOL! SHE\'S TOO', 'YOUNG, AND IT\'S ILLEGAL!"', D0, E0 - D0, 60, 86),
    ...two('"THAT\'S COMPLETELY NORMAL. I WAS MARRIED', 'AT 14. SHE\'S TWO YEARS LATE!"', E0, F0 - E0, 56, 74),
    ...two('"THIS IS TRADITION.', 'DON\'T YOU DARE INTERFERE!"', F0, G0 - F0, 86, 80),
    ...two('"AB TU BATAYEGA HAMEIN KYA KARNA HAI?!', 'BADA AAYA!"', G0, H0 - G0, 60, 124, 470, BADA - G0),
    ...two('"BHAIYA! TAKE ME WITH YOU TO THE CITY!', 'I DON\'T WANT TO GET MARRIED."', H0, I0 - H0, 60, 74),
    ...two('"WHAT! ARE YOU CRAZY?', 'I CAN\'T DO THAT!"', I0, J0 - I0, 84, 96),
    ['"WHY NOT?"', 510, J0 + .1, REVEAL + 2.2 - J0, 170, GOLDC],
    ['ARJUN.', 1290, NAME, K0 - NAME - .1, 150, GOLDC], ['HE ONCE STOOD WHERE DEV IS NOW.', 1404, NAME + .4, K0 - NAME - .5, 54],
    ...two('"BECAUSE… THEY\'RE FAMILY.', 'I CAN\'T GO AGAINST THEM."', K0, L0 - K0, 80, 78),
    ...two('"EVEN IF IT HARMS', 'YOUR SISTER?"', L0, M0 - L0, 84, 112),
    ...two('"NO! I WON\'T LET', 'ANYONE HARM HER!"', M0, N0 - M0, 88, 96),
    ...two('"ONLY IF YOU ACT NOW.', 'LIKE I DID."', N0, O0 - N0, 84, 128, 470, 1.4),
    ...two('KURUKSHETRA. ON THE OTHER SIDE…', 'MY OWN FAMILY.', O0, P0 - O0, 68, 118, 470, FACE - O0),
    ...two('I SAID WHAT YOU SAID.', 'MY BOW FELL FROM MY HAND.', P0, Q0 - P0, 82, 76, 470, SLIP - P0),
    ...two('KRISHNA SAID: "GET UP.', 'FIGHT FOR DHARMA."', Q0, R0 - Q0, 80, 104, 470, 1.0),
    ...two('BHISHMA, WHOSE LAP I PLAYED IN…', 'I LAID HIM ON A BED OF ARROWS.', R0, S0 - R0, 68, 70, 470, BED - R0),
    ...two('A HUNDRED COUSINS. UNCLE SHAKUNI.', 'KARNA, MY OWN BROTHER.', S0, T0 - S0, 66, 84, 470, KARNA - S0),
    ...two('WE WON THE KINGDOM. I LOST MY SONS.', 'STILL, DHARMA CAME FIRST.', T0, U0 - T0, 62, 80, 470, 1.2),
    ...two('"IF YOU DON\'T STOP THEM,', 'YOU\'RE ONE OF THEM!"', U0, V0 - U0, 82, 98),
    ...two('"BUT THE WORLD WILL CALL ME', 'A DISRESPECTFUL SON."', V0, X1 - V0, 72, 86),
    ...two('"THEY\'LL REMEMBER A GREAT BROTHER', 'WHO PROTECTED HIS SISTER."', X1, X0 - X1, 64, 76),
    ['"BUT WHAT ABOUT', 480, X0 + .1, Y0 - X0 - .1, 88], ['TRADITION?"', 604, X0 + .3, Y0 - X0 - .3, 120, GOLDC],
    ...two('"TRADITIONS THAT HARM INNOCENT PEOPLE', 'NEED TO BE CHANGED!"', Y0, Z0 - Y0, 60, 92, 470, 1.3),
    ['SO DEV MADE THE CALL.', 500, Z0 + .1, AA0 - Z0 - .1, 100, GOLDC],
    ...two('THEY SHOUTED. THEY HIT HIM.', 'HE DIDN\'T MOVE.', AA0, BB0 - AA0, 76, 120, 470, CLEAR - AA0),
    ['THEN THE POLICE CAME.', 500, BB0 + .1, CC0 - BB0 - .1, 100, GOLDC],
    ...two('SONA FINISHED SCHOOL IN THE CITY.', 'TODAY: HER FIRST DAY OF COLLEGE.', CC0, DD0 - CC0, 66, 66),
    ...two('BACK HOME, OTHER GIRLS SAID NO TOO.', 'AND FATHERS WALKED THEM TO COLLEGE.', DD0, EE0 - DD0, 62, 62),
    ...two('STAND UP AGAINST WRONG.', 'EVEN IF IT\'S YOUR OWN FAMILY.', EE0, CARD - EE0, 80, 76),
    ['TAG THE BROTHER OR SISTER', 1346, ASK, CARD - ASK, 74], ['WHO\'D STAND UP FOR YOU.', 1442, ASK + .3, CARD - ASK - .3, 80, GOLDC],
  ];
  const caps = t => {
    if (t < B0 + .3) lflTag('ARJUN', 1 - seg(t, B0 - .2, B0 + .3), 540, 1410, 1.0);   // the series mark, from frame 0 through the hook
    for (const [txt, y, t0, life, size, color, x] of CAPS) caption(txt, y, t - t0, { life, size, color, x, maxW: 830 });
  };

  // ================= A · the hook: a schoolgirl in a bridal chunni; the book is taken, the garland put on =================
  function shotHook(t, lt, dur) {
    camBegin(540, 1250, 1.28 + .02 * lt);
    boilSeed('a wall'); paint(rectPts(-200, -200, W + 400, H + 600), { wash: '#F0DDB8', ink: null }); paint(rectPts(-200, 1340, W + 400, 900), { fill: '#D8B488', fillOp: 90, bleed: .3, tex: .4, ink: null });
    const sn = seg(t, SNATCH, SNATCH + .38), gk = clamp((t - GARLAND) / .22), gone = t > SNATCH + .1;
    const so = { veil: 1, eyes: gone && t < GARLAND ? 'wide' : 'teary', lookX: gone && t < GARLAND ? .9 : 0, lookY: gone ? 0 : .5, brow: .8, mouth: gone && t < GARLAND ? 'O' : 'wobble', hx: gone ? .35 * (1 - gk) : 0, tears: .45 + .5 * gk, slump: .35 * gk,
      handL: gone ? [-3.0, -11.0] : [-1.9, -13.2], handR: gone ? [lerp(5.4, 3.0, gk), lerp(-15.0, -11.0, gk)] : [1.9, -13.2], bendL: .8, bendR: .8, sq: take(t, GARLAND + .02, .35).sq, chest: gk >= 1 ? vGarland : null };
    sona(540, 1780, 30, so);
    if (sn < 1) schoolBook(540 + easeIn(sn) * 700, 1780 - 13.4 * 30 - easeIn(sn) * 60, 150, 'a book', -.04 + sn * .7);
    if (t > SNATCH - .28) { const inn = easeOut(clamp((t - SNATCH + .28) / .26)), hx = lerp(1180, 640, inn) + easeIn(sn) * 700; if (sn < 1) bangleHand(hx + 420, 1290 - easeIn(sn) * 60, hx, 1385 - easeIn(sn) * 60, 62, 'a hand'); }
    if (t > GARLAND - .1 && gk < 1) { push(); translate(540, 1780 - lerp(520, 0, easeIn(gk))); vGarland(30, 30 / 22); pop(); }
    camEnd();
    caps(t);
    wipeOut(lt, dur, LIMEW);
  }

  // ================= B · Dev comes home; the banner; the grin drops =================
  function shotHome(t, lt, dur) {
    if (t < SIGN) {
      camBegin(560, 1370, 1.0);
      vLane('bL', { wed: 1, houseX: 520 });
      const k = clamp((t - B0) / 1.5);
      dev(lerp(-60, 330, k), AFL + 60, 26, { walk: t * 1.5, bag: true, eyes: 'happy', mouth: 'grin', hx: .3, handL: [-3.0, -10.4], handR: [lerp(3.0, 5.4, seg(k, .55, .8)), lerp(-10.4, -20.5, seg(k, .55, .8)) + Math.sin(t * 13) * .5 * seg(k, .7, .8)], bendR: 1 });
      camEnd();
      wipeIn(lt, LIMEW);
    } else if (t < SEES) {
      const k = eio(clamp((t - SIGN) / 1.1));
      camBegin(860, lerp(1090, 1060, k), lerp(1.3, 1.62, k));
      vLane('bL', { wed: 1, houseX: 470, sign: 'SHUBH VIVAH' });
      camEnd();
    } else {
      camBegin(400, 1230, 1.55 + .03 * (t - SEES));
      vLane('bL2', { houseX: 900 });
      const fall = easeIn(clamp((t - SEES - .35) / .35));
      dev(400, AFL + 60, 26, { bag: fall <= 0, eyes: 'wide', lookX: .7, lookY: -.5, brow: .9, mouth: t < SEES + .3 ? 'grin' : 'O', hx: .3, handL: [-3.0, -10.4], handR: [3.0, -10.4], sq: take(t, SEES + .25, .35).sq });
      if (fall > 0) bagProp(560, lerp(1330, AFL + 80, fall), 1.1, 'b bag', .4 * fall);
      camEnd();
    }
    caps(t);
    wipeOut(lt, dur, MUDW);
  }

  // ================= C · the groom's photo; she clings to his arm =================
  function shotGroom(t, lt, dur) {
    if (t < CLING) {
      camBegin(560, 1200, 1.32 + .05 * lt);
      vCourtyard('cC', { wed: 1, niche: false });
      groomPhoto(560, 1190, 1.35, 'c photo');
      camEnd();
      wipeIn(lt, MUDW);
    } else {
      camBegin(530, 1270, 1.42 + .02 * (t - CLING));
      vCourtyard('cC2', { wed: 1, nicheX: 960 });
      const sh = Math.sin(t * 22) * .05;
      dev(640, AFL + 60, 26, { eyes: 'sad', worry: 1, lookX: -.6, lookY: .5, brow: .8, mouth: 'frown', hx: -.4, handL: [-2.6, -12.6], handR: [3.0, -10.4], bendL: .8 });
      sona(430, AFL + 66, 24, { eyes: 'teary', lookX: .7, lookY: -.6, brow: .9, mouth: talk(t, CLING + .15, D0 - .5, 'wobble', 'open'), hx: .4, tears: .8, dx: sh, handL: [.9, -13.4], handR: [5.2, -13.4], bendL: 1, bendR: .5 });
      camEnd();
    }
    caps(t);
  }

  // ================= D · "Ma, she's still in school!" =================
  function shotTellMa(t, lt, dur) {
    camBegin(400, 1250, 1.5 + .015 * lt);
    vCourtyard('dC', { sky: false, tulsi: 690, niche: false });
    const g = Math.sin(t * 7) * .5;
    dev(370, AFL + 60, 27, { eyes: 'sad', worry: 1, lookX: .8, brow: .9, mouth: talk(t, D0 + .1, D0 + 2.9, 'frown', 'open'), hx: .5, lean: .3, handL: [-1.0, -13.4 + g * .4], handR: [5.6, -16.0 + g], bendL: 1, bendR: .8 });
    camEnd();
    caps(t);
  }
  // ================= E · Ma at the chulha: "completely normal"; for a second her eyes drop =================
  function shotMa(t, lt, dur) {
    const dn = eio(seg(t, LOOKDOWN - .15, LOOKDOWN + .25));
    camBegin(lerp(560, 540, dn), 1260, 1.42 + .1 * dn);
    vCourtyard('eC', { sky: false, kitchen: 1, shelfX: 170, shelfY: 1160, niche: false });
    const pat = Math.sin(t * 9) * .5 * (1 - dn);
    ma(520, AFL + 80, 26, { eyes: dn > .5 ? 'closed' : 'normal', lookX: -.5, lookY: 0, mouth: dn > .5 ? 'flat' : talk(t, E0 + .15, LOOKDOWN - .3, 'smile', 'open'), hx: -.3 * (1 - dn), htilt: .06 * dn, handL: [-1.2 - pat, -13.0], handR: [1.2 + pat, -13.0], bendL: .9, bendR: .9 });
    boilSeed('e roti'); paint(ellPts(520, AFL + 80 - 13.0 * 26, 44, 30 + pat * 8, 16), { wash: '#F0D8A8', fill: '#C89A5A', fillOp: 45, tex: .5, ink: AB.ink, sw: .9 });
    vChulha('eH', 60, 1060, 1480, { fireX: 860, rotis: 250, puff: .5 + .5 * Math.sin(t * 2.4) });
    camEnd();
    caps(t);
  }
  // ================= F · Dadi and the aunts: "This is tradition." =================
  function shotWomen(t, lt, dur) {
    camBegin(540, 1300, 1.14 + .03 * lt);
    vCourtyard('fC', { wed: 1, niche: false });
    const w = Math.sin(t * 12) * .5, b = t > F0 + 1.4;
    chachi(250, AFL + 30, 25, { hx: .3, mouth: b ? talk(t, F0 + 1.4, G0 - .3, 'frown', 'open') : 'frown', handL: [-3.0, -11.6], bendL: 2.0, handR: b ? [5.4 + w, -18.2] : [3.0, -11.6], bendR: b ? .8 : 2.0 });
    tai(830, AFL + 30, 25, { hx: -.3, mouth: b ? talk(t, F0 + 1.55, G0 - .3, 'frown', 'open') : 'frown', handR: [3.0, -11.6], bendR: 2.0, handL: b ? [-5.4 - w, -18.2] : [-3.0, -11.6], bendL: b ? .8 : 2.0 });
    dadi(540, AFL + 70, 25, { mouth: talk(t, F0 + .1, F0 + 1.4, 'frown', 'open'), handL: [-3.0, -11.2], handR: [2.4, -15.4 + Math.sin(t * 10) * .4], bendR: 1, armR: (u, sw) => { boilSeed('finger'); paint(ribbon(U([[0, -.4], [.1, -1.9]], u), .42 * u, .34 * u), { wash: DADI_PAL.skin, ink: AB.ink, sw: sw * .5 }); } });
    camEnd();
    caps(t);
    wipeOut(lt, dur, DUSKW);
  }
  // ================= G · the men on their khatiyas =================
  function shotMen(t, lt, dur) {
    const b = t > BADA;
    camBegin(524, 1330, 1.02 + .05 * eio(clamp((t - BADA + .1) / .5)) + .01 * lt);
    vChaupal('gC', { treeX: 1010 });
    const la = b ? Math.abs(Math.sin((t - BADA) * 9)) * .25 : 0;
    vKhatiya(775, 1560, 540, 'gK2');
    tau(905, 1545, 24, { sit: 1, eyes: b ? 'closed' : 'normal', lookX: -.8, mouth: b ? 'open' : 'frown', hx: -.3, dy: -la * .4, handL: [-3.4, -10.2], handR: [3.8, -10.4] });
    papa(650, 1545, 25, { sit: 1, eyes: b ? 'smug' : 'angry', lookX: -.9, brow: -.6, mouth: b ? 'open' : talk(t, G0 + .2, BADA - .2, 'frown', 'open'), hx: -.5, lean: b ? 0 : -.8, handL: b ? [-3.6, -10.4] : [-6.4, -17.2], bendL: .6, handR: [3.6, -10.4], armL: b ? null : (u, sw) => { boilSeed('pfinger'); paint(ribbon(U([[-.3, 0], [-1.9, .2]], u), .46 * u, .36 * u), { wash: '#A86E46', ink: AB.ink, sw: sw * .5 }); } });
    vHookah(770, 1790, .95, 'gH');
    boilSeed('g mat'); paint([[330, 1762], [590, 1762], [620, 1806], [300, 1806]], { wash: '#B8483A', fill: '#7E2A20', fillOp: 55, tex: .5, ink: AB.ink, sw: 1 });
    chacha(462, 1790, 23, { sit: 1, noShadow: true, eyes: b ? 'closed' : 'smug', lookX: -.6, mouth: b ? 'open' : 'smug', hx: -.3, dy: -la * .3, handL: [-3.4, -10.2], handR: [3.4, -10.2] });
    const st = eio(clamp((t - BADA) / .5));
    dev(150 - st * 26, AFL + 130, 25, { eyes: b ? 'sad' : 'normal', worry: 1, lookX: .8, lookY: b ? .8 : 0, brow: .8, mouth: 'frown', hx: b ? .1 : .5, slump: .6 * st, handL: [-2.8, -10.2], handR: [2.8, -10.2], sq: take(t, G0 + .4, .2).sq });
    camEnd();
    caps(t);
    wipeIn(lt, DUSKW);
    wipeOut(lt, dur, NIGHTW);
  }

  // ---------------- the roof at night: Sona and Dev under one blanket, the fire, and (o.arj) Arjun
  const SX = 262, DX = 462, FX = 672, AX = 888, LAP = 1652;
  function roof(key, t, o) {
    vRoof(key, { bulbs: 1, moon: o.moon ?? [830, 900] });
    const k = o.k ?? 1;
    boilSeed(key + ' warm'); glow(FX, 1640, 620 * (1 + .04 * Math.sin(t * 9)), '#FF9A3A', .4 * Math.min(1.5, k));
    if (o.arj) arjunAura(AX, 1500, .7);
    if (o.sona) sona(SX, sitY(LAP, 23), 23, { sit: true, noShadow: true, ...o.sona });
    if (o.dev) dev(DX, sitY(LAP, 24), 24, { sit: true, noShadow: true, ...o.dev });
    if (o.over) o.over();
    if (o.sona || o.dev) vBlanket(148, 590, LAP - 12, key + ' bl', '#7A3A5A', 170);
    if (o.arj) arjun(AX, 1800, 23, { sit: 1, ...o.arj });
    vFire(FX, 1800, .72, key + ' fire', k);
  }
  const WARM = { handL: [-6.0, -13.8], handR: [-2.6, -12.8], bendL: .6, bendR: -.5 };   // both palms held out to the fire
  const LAPH = { handL: [-2.2, -12.0], handR: [2.2, -12.0], bendL: .8, bendR: .8 };

  // ================= H · "Bhaiya! Take me with you." =================
  function shotRoof(t, lt, dur) {
    const p = eio(clamp((t - H0 - .3) / 1.6));
    camBegin(lerp(500, 400, p), lerp(1370, 1450, p), lerp(1.04, 1.5, p));
    const up = t > H0 + .5;
    roof('hR', t, { k: .9,
      sona: { eyes: 'teary', lookX: up ? .8 : .4, lookY: up ? -.3 : .8, brow: .9, mouth: talk(t, H0 + .5, I0 - .5, 'wobble', 'open'), hx: up ? .5 : .1, tears: .8, slump: up ? 0 : .4, handL: up ? [3.0, -13.2] : [-2.0, -12], handR: up ? [5.4, -13.2] : [2.0, -12], bendL: up ? -.4 : .8, bendR: .4 },
      dev: { eyes: 'sad', worry: 1, lookX: up ? -.6 : .5, lookY: .6, brow: .6, mouth: 'frown', hx: up ? -.3 : .2, slump: .35, ...LAPH } });
    camEnd();
    caps(t);
    wipeIn(lt, NIGHTW);
  }
  // ================= I · "What! Are you crazy?" =================
  function shotCrazy(t, lt, dur) {
    camBegin(440, 1430, 1.72 + .02 * lt);
    const g = Math.sin(t * 8) * .4;
    roof('iR', t, { k: .9,
      sona: { eyes: 'teary', lookX: .8, lookY: -.3, brow: .9, mouth: 'wobble', hx: .5, tears: .8, ...LAPH },
      dev: { eyes: 'wide', lookX: -.5, brow: 1, mouth: talk(t, I0 + .05, J0 - .4, 'frown', 'open'), hx: -.3, handL: [-3.4, -14.4 + g], handR: [4.6, -15.0 - g], bendL: 1, bendR: 1, sq: take(t, I0 + .05, .45).sq, sweat: 1 } });
    camEnd();
    caps(t);
  }
  // ================= J · "WHY NOT?" Arjun is at the fire, warming his hands =================
  function shotWhyNot(t, lt, dur) {
    const p = eio(clamp((t - REVEAL) / .32)), q = eio(clamp((t - NAME - .3) / 2));
    camBegin(lerp(lerp(440, 800, p), 620, q), lerp(1430, lerp(1450, 1420, q), p), lerp(lerp(1.72, 1.5, p), 1.08, q));
    const rub = Math.sin(t * 7) * .25;
    roof('jR', t, { k: 1, arj: { ...WARM, handL: [-6.0, -13.8 + rub], handR: [-2.6, -12.8 - rub], eyes: t < REVEAL + .7 ? 'look' : 'normal', lookX: t < REVEAL + .7 ? -.6 : -.9, lookY: t < REVEAL + .7 ? .8 : 0, mouth: t > REVEAL + .7 ? 'smile' : 'flat', hx: -.4, brow: .3 },
      sona: { eyes: 'wide', lookX: 1, brow: 1, mouth: 'O', hx: .7, tears: .3, ...LAPH },
      dev: { eyes: 'wide', lookX: 1, brow: 1, mouth: 'O', hx: .7, ...LAPH, sq: take(t, J0 + .25, .5).sq, emote: t > REVEAL ? '!!' : null, emoteK: popk(t, REVEAL + .4, 6), emoteAge: t - REVEAL } });
    camEnd();
    caps(t);
  }
  // ================= K · "Because… they're family." =================
  function shotFamily(t, lt, dur) {
    camBegin(430, 1440, 1.66 + .02 * lt);
    roof('kR', t, { k: .8,
      sona: { eyes: 'sad', lookX: .2, lookY: .9, brow: .8, mouth: 'frown', slump: .4, hx: .2, tears: .3, ...LAPH },
      dev: { eyes: t > K0 + 1.4 ? 'closed' : 'sad', worry: 1, lookX: .4, lookY: 1, brow: .8, mouth: talk(t, K0 + .3, L0 - .6, 'frown', 'open'), slump: .8, hx: .15, ...LAPH } });
    camEnd();
    caps(t);
  }
  // ================= L · "Even if it harms your sister?" =================
  function shotEvenIf(t, lt, dur) {
    camBegin(840, 1435, 1.7 + .03 * lt);
    roof('lR', t, { k: .9, moon: false, arj: { ...WARM, eyes: 'look', lookX: -.9, lookY: 0, brow: .9, mouth: talk(t, L0 + .15, M0 - .5, 'flat', 'open'), hx: -.5, htilt: .06 } });
    camEnd();
    caps(t);
  }
  // ================= M · "No! I won't let anyone harm her!" =================
  function shotNo(t, lt, dur) {
    camBegin(400, 1430, 1.62 + .02 * lt);
    roof('mR', t, { k: 1,
      sona: { eyes: 'teary', lookX: .8, lookY: -.4, brow: .8, mouth: 'smile', hx: .4, tears: .5, dx: .5, htilt: .1, ...LAPH },
      dev: { eyes: 'angry', lookX: .9, brow: -.8, mouth: talk(t, M0 + .05, N0 - .5, 'frown', 'open'), hx: .5, lean: -.2, handL: [-6.2, -14.0], bendL: .3, handR: [3.8, -15.4], bendR: 1, sq: take(t, M0 + .05, .45).sq } });
    camEnd();
    caps(t);
  }
  // ================= N · "Only if you act now. Like I did." The fire leaps =================
  function shotLikeIDid(t, lt, dur) {
    const fl = easeOut(clamp((t - FLARE) / .5)), p = eio(clamp((t - N0) / 2.2));
    camBegin(lerp(800, 760, p), 1430, lerp(1.42, 1.6, p) + .14 * fl);
    roof('nR', t, { k: .9 + 2.6 * fl, moon: false, arj: { eyes: 'normal', lookX: -.9, brow: -.3, mouth: talk(t, N0 + .1, FLARE - .3, 'flat', 'open'), hx: -.4, lean: -.5, handL: [-5.0, -14.8], bendL: .7, handR: [2.6, -11.0] } });
    camEnd();
    if (t > O0 - .45) flash(clamp((t - O0 + .45) / .4), '#FFD27A');
    caps(t);
  }

  // ================= O · Kurukshetra: the chariot; then who stands on the other side =================
  function shotKuru(t, lt, dur) {
    if (t < FACE) {
      const k = lt / (FACE - O0);
      camBegin(lerp(500, 550, k), 1390, 1.0);
      kuruField('oF', { dusk: .1, gy: 1500, sunX: 800, sunY: 1210 });
      kuruArmy('oA', 640, 1240, 1512, 170, 9, '#6A4A4E');
      for (const [hx, hy, i] of [[850, 1716, 0], [800, 1764, 1]]) kalkiHorse(hx, hy, 20, { boilKey: 'oh' + i, gallop: 0, dy: Math.sin(t * 3 + i) * .1 });
      boilSeed('o reins'); for (const q of [0, 1]) inkLine([[548, 1400], [700, 1470 + q * 16], [880 - q * 50, 1470 + q * 46]], 2, '#6A3A20', 'inkfine', .4);
      kuruRath(330, 1780, 300, 'oR', { part: 'back' });
      arjun(230, 1625, 19, { gandiva: 1, eyes: 'look', lookX: .9, mouth: 'flat', hx: .5, brow: .2 });
      krishna(470, 1622, 17, { eyes: 'look', lookX: .9, mouth: 'smile', hx: .5, handR: [4.6, -13.4], handL: [1.8, -12.4], bendL: .4 });
      kuruRath(330, 1780, 300, 'oR', { part: 'front' });
      camEnd();
    } else {
      const a = t - FACE;
      camBegin(lerp(500, 560, a / 2.7), 1290, 1.12);
      kuruField('oG', { dusk: .15, gy: 1560, sunX: 540, sunY: 1160 });
      kuruArmy('oB', -80, 1160, 1572, 330, 8, '#5A3A46');
      bhishma(190, 1770, 23, { eyes: 'sad', mouth: 'flat', lookX: -.2 });
      drona(420, 1780, 22, { eyes: 'normal', mouth: 'flat', handR: [2.8, -13.0] });
      duryodhana(655, 1780, 22, { eyes: 'angry', mouth: 'frown', gada: false });
      shakuni(890, 1780, 21, { eyes: 'smug', mouth: 'smug', hx: -.2, armR: dicePair, handR: [3.2, -13.8] });
      nameTag('GRANDFATHER', 196, 1122, .72, (a - .1) * 4); nameTag('TEACHER', 420, 1096, .8, (a - .35) * 4); nameTag('COUSINS', 655, 1052, .8, (a - .6) * 4); nameTag('UNCLE', 890, 1136, .8, (a - .85) * 4);
      camEnd();
    }
    if (lt < .4) flash(1 - lt / .4, '#FFD27A');
    old(lt); legendTag('MAHABHARATA · BHISHMA PARVA', clamp(lt * 3));
    caps(t);
  }
  // ================= P · "I said what you said." The Gandiva slips =================
  function shotSlip(t, lt, dur) {
    const f = clamp((t - SLIP) / .45), sit = eio(clamp((t - SLIP - .5) / .5));
    camBegin(520, lerp(1105, 1215, Math.max(f * .4, sit)), 1.42 - .06 * f);
    kuruField('pF', { dusk: .25, gy: 1560, sunX: 860, sunY: 1230 });
    kuruRath(520, 1900, 460, 'pR', { part: 'back' });
    const sh = t > P0 + .7 && f < 1 ? Math.sin(t * 40) * .08 : 0;
    arjun(500, 1690 + sit * 130, 25, { gandiva: f > 0 ? 0 : 1, gandA: .1 + sh, eyes: t > SLIP + .3 ? 'closed' : 'teary', lookX: .5, lookY: .3, brow: .9, mouth: talk(t, P0 + .2, SLIP - .3, 'frown', 'open'), hx: .2 * (1 - sit), bow: .9 * sit, handL: [lerp(-4.4, -3.4, f) + sh, lerp(-13.0, -10.6, f)], handR: sit > .3 ? [.9, -18.2] : [3.4, -10.8], bendR: sit > .3 ? 1.6 : .6 });
    if (f > 0) bowProp(500 - 4.4 * 25 - f * 40, lerp(1690 - 13 * 25, 1655, easeIn(f)), 25, .1 + 1.25 * easeIn(f), 'p bow');
    kuruRath(520, 1900, 460, 'pR', { part: 'front', skirt: 1 });
    if (f >= 1) { boilSeed('p dust'); const a = clamp((t - SLIP - .45) / .5); for (let i = 0; i < 6; i++) paint(ellPts(350 + (i - 2.5) * 50 * (1 + a), 1660 - a * 30, 26 + a * 22, 16 + a * 14, 10), { wash: '#F2D8AE', washOp: 190 * (1 - a), ink: null }); }
    camEnd();
    old(1); legendTag('BHAGAVAD GITA 1.30', 1);
    caps(t);
  }
  // ================= Q · Krishna: "Get up. Fight for dharma." =================
  function shotGetUp(t, lt, dur) {
    const r = eio(clamp((t - RISE) / .5)), gl = clamp((t - RISE - .2) / .6);
    camBegin(lerp(560, 530, r), lerp(1165, 1135, r), lerp(1.36, 1.2, r));
    kuruField('qF', { dusk: .15, gy: 1560, sunX: 560, sunY: 1160 });
    boilSeed('q light'); glow(700, 1250, 520, '#FFE69A', .45); if (gl > 0) glow(330, 1250, 420, '#FFD27A', .5 * gl);
    kuruRath(520, 1900, 500, 'qR', { part: 'back' });
    krishna(705, 1690, 25, { eyes: 'normal', lookX: -.8, lookY: .1, mouth: talk(t, Q0 + .15, RISE, 'smile', 'open'), hx: -.45, handL: [lerp(-5.2, -4.2, r), lerp(-14.6, -18.4, r)], bendL: .8, handR: [3.4, -10.8] });
    arjun(350, 1690 + (1 - r) * 130, 25, { gandiva: r, gandA: .05, gandK: gl * .7, eyes: r > .4 ? 'normal' : 'sad', lookX: .7, lookY: r > .4 ? -.1 : .3, brow: r > .4 ? -.4 : .8, mouth: r > .4 ? 'flat' : 'frown', hx: .4, bow: .8 * (1 - r), handL: [lerp(-3.2, -4.6, r), lerp(-11, -14.2, r)], handR: [3.2, -10.8] });
    kuruRath(520, 1900, 500, 'qR', { part: 'front', skirt: 1 });
    camEnd();
    old(1); legendTag('BHAGAVAD GITA 2.3, 2.31', 1);
    caps(t);
  }
  // ================= R · Bhishma's lap; Bhishma's bed of arrows =================
  function shotBhishma(t, lt, dur) {
    if (t < BED) {
      camBegin(540, 1340, 1.34 + .02 * lt);
      boilSeed('r hall'); paint(rectPts(-300, -300, W + 600, 2200), { wash: '#F2D29A', ink: null }); paint(rectPts(-300, 900, W + 600, 900), { fill: '#E2A45A', fillOp: 110, bleed: .3, tex: .4, ink: null });
      glow(540, 1200, 620, '#FFF0C0', .6);
      boilSeed('r seat'); paint(rrPts(180, 1620, 720, 90, 30), { wash: '#B8322E', fill: '#7E1A1E', fillOp: 55, tex: .5, ink: AB.ink, sw: 1.3 }); paint(rectPts(-300, 1700, W + 600, 600), { wash: '#C88A4A', ink: null });
      bhishma(520, 1655, 27, { sit: 1, eyes: 'happy', mouth: 'smile', hx: .2, handL: [-3.6, -11.2], handR: [4.4, -12.6], bendR: 1.4 });
      littleArjun(585, 1608 + 11.3 * 15 + Math.sin(t * 6) * 3, 15, { sit: true, noShadow: true, eyes: 'happy', mouth: 'grin', hx: -.3, handL: [-3.8, -18.6 + Math.sin(t * 7) * .5], bendL: .8, handR: [3.0, -11.4] });
      boilSeed('r lap'); paint(ribbon([[430, 1636], [540, 1626], [668, 1632]], 46, 50), { wash: '#F4F0E6', fill: '#CFC6B4', fillOp: 45, ink: AB.ink, sw: 1, curv: .4 });
      camEnd();
    } else {
      const a = t - BED;
      camBegin(560, 1370, 1.1 + .02 * a);
      kuruField('rF', { dusk: 1, gy: 1500, sunX: 300, sunY: 1330 });
      arrowBed(480, 1490, 640, 'rA', 1, { gy: 1650, n: 21 });
      bhishma(850, 1484, 24, { rot: -Math.PI / 2, noShadow: true, eyes: 'normal', lookX: 0, lookY: -.6, mouth: 'smile', handL: [-1.2, -13.4], handR: [1.2, -13.0], bendL: .8, bendR: .8 });
      boilSeed('r shafts'); for (const [ax, ay, r] of [[420, 1440, -.16], [500, 1420, .12], [580, 1440, -.06], [650, 1430, .2]]) { inkLine([[ax, ay + 30], [ax + Math.sin(r) * 130, ay - 96]], 3, KU.shaft, 'ink', 0); paint([[ax + Math.sin(r) * 130 - 9, ay - 78], [ax + Math.sin(r) * 130, ay - 112], [ax + Math.sin(r) * 130 + 9, ay - 78]], { wash: KU.feather, ink: KU.ink, sw: .5 }); }
      arjun(860, 1800, 22, { sit: 1, bow: 1, eyes: 'cry', mouth: 'frown', brow: .9, hx: -.4, pray: 1 });
      bowProp(690, 1722, 20, 1.45, 'r bow');
      camEnd();
      if (a < .3) flash(1 - a / .3, '#FFF0D0');
    }
    old(1); legendTag(t < BED ? 'BHISHMA PARVA 108' : 'BHISHMA PARVA 120–122', 1);
    caps(t);
  }
  // ================= S · the cousins, Shakuni, Karna =================
  function shotFaced(t, lt, dur) {
    if (t < SHAK) {
      camBegin(540, 1290, 1.2 + .05 * lt);
      kuruField('sF', { dusk: .3, gy: 1560, sunX: 540, sunY: 1140 });
      kuruArmy('sA', -140, 1220, 1590, 380, 9, '#5A3240'); kuruArmy('sB', -60, 1140, 1680, 330, 7, '#7A3A44');
      duryodhana(540, 1790, 27, { eyes: 'angry', brow: -1, mouth: 'scream' });
      camEnd();
    } else if (t < KARNA) {
      const a = t - SHAK;
      camBegin(560, 1240, 1.6 + .06 * a);
      boilSeed('s hall'); paint(rectPts(-300, -300, W + 600, H + 900), { wash: '#4A2438', ink: null }); glow(560, 1160, 520, '#8E4A5A', .6);
      shakuni(540, 1740, 26, { eyes: 'smug', mouth: 'grin', hx: .2, htilt: -.05, handR: [3.4, -14.6 + Math.sin(t * 14) * .4], armR: dicePair, handL: [-3.4, -10.8] });
      camEnd();
    } else {
      const a = t - KARNA;
      camBegin(540, 1230, 1.34 + .04 * a);
      kuruField('sG', { dusk: .8, gy: 1560, sunX: 540, sunY: 1180 });
      karna(540, 1770, 27, { sun: 1, eyes: 'normal', brow: -.3, mouth: 'flat', dhanush: 1 });
      camEnd();
      letter('KUNTI TOLD US ONLY AFTER THE WAR.', 540, 1330, 44, '#FFF5E2', { screen: true, stroke: AB.ink, sw: .22, ink: false, rot: -.02, pop: (a - .5) * 5 });
    }
    old(1); legendTag(t < SHAK ? 'BHISHMA PARVA' : t < KARNA ? 'SHALYA PARVA 28' : 'KARNA PARVA 91 · STRI PARVA 27', 1);
    caps(t);
  }
  // ================= T · "I lost my sons. Still, dharma came first." =================
  function shotSons(t, lt, dur) {
    camBegin(540, 1370, 1.2 + .025 * lt);
    kuruField('tF', { dusk: 1, gy: 1480, sunX: 540, sunY: 1390 });
    boilSeed('t river'); paint(rectPts(-300, 1490, W + 600, 130), { wash: '#6A3A56', fill: '#E2804A', fillOp: 90, bleed: .2, tex: .4, ink: null }); for (let i = 0; i < 7; i++) inkLine([[60 + i * 150 + Math.sin(t + i) * 14, 1510 + (i % 3) * 34], [150 + i * 150 + Math.sin(t + i) * 14, 1510 + (i % 3) * 34]], 2, '#FFC88A', 'inkfine', 0);
    for (let i = 0; i < 4; i++) diya(150 + i * 60, 1660 + (i % 2) * 26, .62, 't dl' + i); for (let i = 0; i < 4; i++) diya(760 + i * 62, 1660 + (i % 2) * 26, .62, 't dr' + i);
    const o = { sit: 1, bow: .8, eyes: t > T0 + 2.6 ? 'normal' : 'teary', lookY: t > T0 + 2.6 ? 0 : .9, brow: t > T0 + 2.6 ? 0 : .9, mouth: t > T0 + 2.6 ? 'flat' : 'frown', handL: [-2.2, -11.6], handR: [2.2, -11.6], bendL: .9, bendR: .9 };
    arjun(540, 1800, 28, o);
    const hl = naradaHand(540, 1800, 28, o, -1), hr = naradaHand(540, 1800, 28, o, 1); crownProp((hl[0] + hr[0]) / 2, hl[1] - 26, 1.05, 't crown');
    camEnd();
    old(1); legendTag('BHISHMA 91 · DRONA PARVA 48', 1);
    caps(t);
    wipeOut(lt, dur, FIREW);
  }

  // ================= U · "If you don't stop them, you're one of them!" =================
  function shotOneOfThem(t, lt, dur) {
    const hit = t > U0 + 1.3;
    camBegin(hit ? 440 : 820, 1435, (hit ? 1.6 : 1.62) + .03 * lt);
    roof('uR', t, { k: 1.1, moon: false, arj: { eyes: 'normal', lookX: -.9, brow: -.7, mouth: talk(t, U0 + .1, U0 + 2.4, 'frown', 'open'), hx: -.5, lean: -.6, handL: [-6.0, -15.6], bendL: .5, handR: [2.8, -11.0] },
      sona: { eyes: 'wide', lookX: .9, lookY: -.1, brow: .8, mouth: 'flat', hx: .5, tears: .3, ...LAPH }, dev: { eyes: 'wide', lookX: 1, brow: 1, mouth: 'flat', hx: .5, ...LAPH, sq: take(t, U0 + 1.32, .5).sq } });
    camEnd();
    caps(t);
    wipeIn(lt, FIREW);
  }
  // ================= V · "The world will call me a disrespectful son." =================
  function shotWorld(t, lt, dur) {
    camBegin(440, 1440, 1.72 + .02 * lt);
    roof('vR', t, { k: .8, sona: { eyes: 'sad', lookX: .5, lookY: .3, brow: .7, mouth: 'flat', hx: .4, tears: .2, ...LAPH },
      dev: { eyes: 'sad', worry: 1, lookX: .8, lookY: .2, brow: .9, mouth: talk(t, V0 + .15, X1 - .5, 'frown', 'open'), hx: .4, slump: .3, handL: [-2.2, -12], handR: [4.2, -13.8 + Math.sin(t * 6) * .3], bendL: .8, bendR: 1 } });
    camEnd();
    caps(t);
  }
  // ================= W · "They'll remember a great brother." A hand on his shoulder =================
  function shotBrother(t, lt, dur) {
    const h = easeOut(clamp((t - X1 - .7) / .5)), rest = t > X1 + 1.6;
    camBegin(540, 1430, 1.24 + .02 * lt);
    vRoof('wR', { bulbs: 1, moon: [840, 960] });
    boilSeed('w warm'); glow(520, 1640, 700, '#FF9A3A', .42); arjunAura(740, 1500, .8);
    const ao = { sit: 1, eyes: 'normal', lookX: -.8, lookY: 0, mouth: talk(t, X1 + .1, X0 - .8, 'smile', 'open'), hx: -.4, handL: [lerp(-3.4, -8.3, h), lerp(-11.2, -19.0, h)], bendL: lerp(.6, .5, h), handR: [3.0, -10.8] };
    dev(DX, sitY(LAP, 24), 24, { sit: true, noShadow: true, eyes: rest ? 'teary' : 'sad', lookX: rest ? -.5 : .7, lookY: rest ? .3 : 0, brow: .6, mouth: rest ? 'smile' : 'flat', hx: rest ? -.2 : .4, handL: [-5.2, -14.2], bendL: .3, handR: [2.2, -12], bendR: .8 });
    sona(SX + 34, sitY(LAP, 23), 23, { sit: true, noShadow: true, eyes: rest ? 'closed' : 'teary', lookX: .7, lookY: -.4, mouth: 'smile', hx: .4, htilt: rest ? .16 : .06, tears: .4, dx: rest ? .5 : 0, ...LAPH });
    vBlanket(168, 590, LAP - 12, 'w bl', '#7A3A5A', 170);
    arjun(728, 1790, 23, ao);
    vFire(420, 1880, .6, 'w fire', .8);
    camEnd();
    caps(t);
  }
  // ================= X · "But what about tradition?" =================
  function shotTradition(t, lt, dur) {
    camBegin(440, 1440, 1.72 + .02 * lt);
    roof('xR', t, { k: .8, sona: { eyes: 'look', lookX: .5, lookY: -.2, brow: .6, mouth: 'flat', hx: .4, ...LAPH },
      dev: { eyes: 'normal', lookX: .8, lookY: -.3, brow: .8, mouth: talk(t, X0 + .15, Y0 - .5, 'frown', 'open'), hx: .5, handL: [-2.2, -12], handR: [2.2, -12], bendL: .8, bendR: .8 } });
    camEnd();
    caps(t);
  }
  // ================= Y · he stands and puts his foot down; then he's gone in sparks =================
  function shotFoot(t, lt, dur) {
    const st = t > FOOT, s = t - FOOT, fd = clamp((t - FADE) / .7), lift = st ? 0 : eio(clamp((t - FOOT + .5) / .35));
    const [jx, jy] = st && s < .35 ? shakeXY(t, 12 * (1 - s / .35)) : [0, 0];
    camBegin(600 + jx, 1200 + jy, 1.14 + (st ? .04 : 0));
    vRoof('yR', { bulbs: 1, moon: [250, 830] });
    boilSeed('y warm'); glow(560, 1640, 640, '#FF9A3A', .45); arjunAura(740, 1330, (st ? 1.3 : .8) * (1 - fd));
    const lk = { lookX: .9, lookY: -.8, hx: .5, brow: 1 };
    sona(190, sitY(LAP, 21), 21, { sit: true, noShadow: true, eyes: 'wide', mouth: st ? 'smile' : 'flat', ...lk, ...LAPH });
    dev(370, sitY(LAP, 22), 22, { sit: true, noShadow: true, eyes: 'wide', mouth: st ? 'O' : 'flat', ...lk, ...LAPH, sq: take(t, FOOT + .02, .5).sq });
    vBlanket(92, 480, LAP - 12, 'y bl', '#7A3A5A', 170);
    if (fd < .3) {
      arjun(740, 1780, 27, { eyes: 'normal', brow: -.8, lookX: -.6, mouth: talk(t, Y0 + .1, FADE - .3, 'flat', 'open'), hx: -.35, gandiva: 1, gandA: 0, gandK: st ? .6 : .15, handL: [-4.8, -13.4], handR: st ? [3.6, -10.8] : [4.8, -17.6], bendR: 1, walk: null, lean: lift * .25, sq: st ? take(t, FOOT, .35).sq : -.03 * lift });
    }
    if (fd > 0) { const g = fd < .3 ? fd / .3 : 1 - (fd - .3) / .7; boilSeed('y gone'); for (const yy of [1080, 1240, 1400, 1560, 1700]) for (const r of [300, 210]) glow(740, yy, r, '#FFE9B0', g); }
    if (st && s < .8) { boilSeed('y dust'); for (let i = 0; i < 9; i++) { const q = s / .8; paint(ellPts(740 + (i - 4) * (40 + 60 * q), 1770 - Math.sin(q * 3) * 26, 30 + q * 30, 18 + q * 14, 10), { wash: '#C8A890', washOp: 210 * (1 - q), ink: null }); } boilSeed('y ring'); paint(ellPts(740, 1780, 160 + s * 700, 28 + s * 90, 30), { wash: null, ink: '#FFD27A', sw: 5 * (1 - s / .8) }); }
    vFire(545, 1830, .66, 'y fire', st ? .9 + 1.5 * Math.exp(-s * 2.2) : .9);
    if (t > FADE) sparkleBurst(740, 1340, 420, (t - FADE) / 1.2, 'ySb', 18, ['#FFE08A', '#FFFFFF', '#FFB43A']);
    camEnd();
    if (st) sfx('THUD!', 840, 1290, 92, '#FFD27A', s, { life: .8 });
    caps(t);
    wipeOut(lt, dur, ['#F2A66A', '#F8D8A8']);
  }

  // ================= Z · the call =================
  function shotCall(t, lt, dur) {
    if (t < EAR) {
      const k = t > Z0 + .75 ? 1 : 0, th = clamp((t - Z0 - .3) / .4);
      camBegin(540, 1000, 1.0);
      boilSeed('z bg'); paint(rectPts(-100, -100, W + 200, H + 200), { wash: '#F2B27A', ink: null }); paint(rectPts(-100, 1100, W + 200, 900), { fill: '#C87A5A', fillOp: 110, bleed: .3, tex: .3, ink: null });
      phoneCall(500, 990, .92, 'z ph', k);
      boilSeed('z thumb'); const tx = lerp(860, 560, easeOut(th)), ty = lerp(1600, 1262, easeOut(th)) + (k ? 8 : 0);
      paint(ribbon([[tx + 760, ty + 900], [tx + 260, ty + 330], [tx, ty]], 230, 104), { wash: DEV_PAL.skin, fill: DEV_PAL.skinDk, fillOp: 45, ink: AB.ink, sw: 1.8, curv: .4 }); paint(ellPts(tx, ty, 58, 62, 18), { wash: DEV_PAL.skin, ink: null }); paint(ellPts(tx - 14, ty - 14, 27, 32, 14, 0, -.5), { wash: '#F2D0B0', ink: DEV_PAL.skinDk, sw: 1 });
      camEnd();
      wipeIn(lt, ['#F2A66A', '#F8D8A8']);
    } else {
      camBegin(500, 1290, 1.42 + .02 * (t - EAR));
      vCourtyard('zC', { wed: 1, sky: true, nicheX: 900, wall: '#E8BC94', wallDk: '#C88A64' });
      sona(300, AFL + 60, 24, { eyes: 'teary', lookX: .7, lookY: -.3, brow: .6, mouth: 'flat', hx: .4, tears: .3, handL: [2.4, -13.6], handR: [4.8, -13.0], bendL: -.6, bendR: .4 });
      dev(520, AFL + 60, 27, { eyes: 'normal', brow: -.4, lookX: .5, mouth: talk(t, EAR + .2, AA0 - .4, 'flat', 'open'), hx: .2, handR: [3.0, -18.9], bendR: 1.1, armR: phoneEar, handL: [-2.8, -11] });
      camEnd();
    }
    helpPill((t - Z0 - .5) * 3);
    caps(t);
    wipeOut(lt, dur, ['#C8283A', '#F5A623']);
  }
  // ================= AA · they come at him; he doesn't move =================
  function shotHit(t, lt, dur) {
    const cl = t > CLEAR, a = t - CLEAR, [jx, jy] = cl ? [0, 0] : shakeXY(t, 9);
    camBegin(540 + jx, 1330 + jy, cl ? 1.16 + .03 * a : 1.06);
    vCourtyard('aC', { wed: 1, niche: false }); vMandap('aM', { kund: false, w: 960, top: 770 });
    const so = cl ? 1 : 0;
    sona(cl ? 540 : 560, AFL + 16, 23, { eyes: 'teary', lookX: 0, brow: 1, mouth: cl ? 'wobble' : 'scream', hx: .3, dx: cl ? 1.6 : 0, tears: .8, handL: [-1.4, -14.2], handR: [1.4, -14.2] });
    const hit = Math.abs(Math.sin(t * 9));
    tau(945, AFL + 40, 24, { eyes: 'angry', brow: -1, mouth: talk(t, AA0, BB0, 'frown', 'scream'), hx: -.5, handL: [-5.4, -17.8 - hit * so], bendL: .8, handR: [3.4, -10.8] });
    papa(140, AFL + 50, 25, { eyes: 'angry', brow: -1, mouth: talk(t + .2, AA0, BB0, 'frown', 'scream'), hx: .5, handR: [5.6, -18.4 + hit * so], bendR: .8, handL: [-3.4, -10.8] });
    if (cl) dev(470, AFL + 90, 27, { eyes: 'normal', lookX: 0, brow: -.8, mouth: 'flat', handL: [-7.4, -15.2], handR: [7.4, -15.2], bendL: .3, bendR: .3, onFace: devScrape, sweat: 1, pal: { shirt: '#4A7CAA' } });
    if (!cl || a < .35) vBrawl(500, 1470, 1.0, 'aBr', cl ? 1 - a / .35 : clamp((t - AA0) / .2 + .3));
    camEnd();
    if (!cl) for (const [txt, x, y, t1, c] of [['DHAD!', 270, 830, .15, '#FFD25A'], ['PHAT!', 800, 800, .6, '#FF8A5A'], ['DHISHUM!', 330, 900, 1.05, '#FFD25A']]) sfx(txt, x, y, 80, c, t - AA0 - t1, { life: .5 });
    caps(t);
    wipeIn(lt, ['#C8283A', '#F5A623']);
  }
  // ================= BB · the police =================
  function shotPolice(t, lt, dur) {
    camBegin(540, 1360, 1.02 + .02 * lt);
    vLane('pL', { wed: 1, houseX: 560, open: true, sky: '#B8C8DE', skyLo: '#E8C8B0' });
    const jx = lerp(-420, 185, easeOut(clamp(lt / .7)));
    vJeep(jx, AFL + 50, .98, 'pJ', {});
    const w = clamp((lt - .5) / 2.6), px = lerp(840, 712, w), py = AFL + 120;
    const po = { eyes: 'closed', brow: .3, mouth: 'frown', hx: -.2, bow: .4, handL: [-.9, -11.8], handR: [.9, -11.8], bendL: .8, bendR: .8, walk: t * .8 };
    tau(px + 200, py - 10, 23, { ...po, boilKey: 'ptau' }); vCuffs(bossHand(px + 200, py - 10, 23, po, -1), bossHand(px + 200, py - 10, 23, po, 1), 1, 'cuf2');
    papa(px, py, 24, { ...po, boilKey: 'ppapa' }); vCuffs(bossHand(px, py, 24, po, -1), bossHand(px, py, 24, po, 1), 1, 'cuf1');
    vLadyOfficer(px - 210, py + 10, 25, { eyes: 'look', lookX: .7, brow: -.4, mouth: 'flat', hx: .3, handR: [4.6, -13.6], bendR: .5, handL: [-3.2, -11.0], walk: t * .8 });
    camEnd();
    vSiren(.9 * clamp(lt * 3));
    caps(t);
    wipeOut(lt, dur, DAYW);
  }
  // ================= CC · the first day of college =================
  function shotCollege(t, lt, dur) {
    camBegin(560, 1275, 1.06 + .015 * lt);
    cityCollege('cCi');
    const w = clamp(lt / 1.4), wv = Math.sin(t * 12) * .7;
    sonaCollege(lerp(470, 690, easeOut(w)), AFL + 50, 26, { chest: jhola(), eyes: 'happy', mouth: w < 1 ? 'smile' : 'open', hx: w < 1 ? .3 : -.4, walk: w < 1 ? t * 1.5 : null, handL: w < 1 ? [-3.2, -11] : [-5.9 + wv, -20.2], bendL: 1, handR: [2.4, -12.6], bendR: 1, blush: .4 });
    dev(235, AFL + 110, 27, { eyes: 'happy', lookX: .8, mouth: 'grin', hx: .5, handR: [6.2 + wv * .8, -20.4], bendR: 1, handL: [-3.0, -10.4], onFace: devPlaster, tears: 0, blush: .3 });
    camEnd();
    caps(t);
    wipeIn(lt, DAYW);
    wipeOut(lt, dur, LIMEW);
  }
  // ================= DD · back in the village =================
  function shotGirls(t, lt, dur) {
    camBegin(540, 1370, 1.0 + .01 * lt);
    vLane('gL', { houseX: 900, sky: '#CFE8F4' });
    const X = lt * 44, wk = t * 1.3;
    boilSeed('g post'); paint(rectPts(76, 1230, 18, AFL - 1230), { wash: VL.wood, ink: AB.ink, sw: 1 }); paint([[-60, 1130], [250, 1130], [300, 1182], [250, 1234], [-60, 1234]], { wash: '#2E6A4A', ink: AB.ink, sw: 1.2 }); letter('COLLEGE', 122, 1184, 60, '#FFF5E2', { ink: false, rot: 0, maxW: 240 });
    girl(1, 250 + X, AFL + 20, 22, { walk: wk + .3, eyes: 'happy', mouth: 'smile', hx: .3, chest: jhola('#C8603A') });
    vElder(440 + X, AFL + 20, 22, { boilKey: 'gv1', seed: 71, walk: wk, pagdi: '#E8862E', age: .4, belly: .3, eyes: 'happy', mouth: 'grin', hx: -.2, handL: [-4.6, -14.4], bendL: .6, pal: { skin: '#9A663E', skinDk: '#744626', skinLt: '#BA8660' } });
    girl(0, 640 + X, AFL + 110, 25, { walk: wk + .1, eyes: 'happy', mouth: 'open', hx: .2, chest: jhola('#3E6A8A'), handR: [3.2, -11] });
    vElder(860 + X, AFL + 110, 25, { boilKey: 'gv2', seed: 73, walk: wk + .5, pagdi: '#2E8A7A', jacket: '#7A5A3A', age: .8, eyes: 'happy', mouth: 'grin', hx: -.4, lookX: -.7, handL: [-4.4, -14.8], bendL: .6, pal: { stache: '#B8B2B6', skin: '#BA825A', skinDk: '#946038', skinLt: '#D8A47C' } });
    girl(2, 80 + X, AFL + 170, 24, { walk: wk + .6, eyes: 'happy', mouth: 'smile', hx: .4, chest: jhola('#7A4A8A') });
    camEnd();
    caps(t);
    wipeIn(lt, LIMEW);
    wipeOut(lt, dur, NIGHTW);
  }
  // ================= EE · the city roof: a rakhi; a bow in the stars; the moral and the ask =================
  function shotRakhi(t, lt, dur) {
    const tie = t < EE0 + 1.5, p = eio(clamp((t - EE0) / 3.6));
    camBegin(540, 1400, lerp(1.3, 1.12, p));
    vRoof('eR', { city: 1, moon: false });
    // the bow in the stars, over the city
    const S = [[250, 895], [300, 830], [390, 785], [490, 768], [590, 785], [680, 830], [730, 895]], sk = clamp((t - EE0 - .8) / 1.4);
    boilSeed('e stars'); if (sk > 0) glow(490, 830, 320, '#FFE69A', .3 * sk);
    const n = S.length; for (let i = 0; i < n - 1; i++) { const q = clamp(sk * n - i); if (q > 0) inkLine([S[i], [lerp(S[i][0], S[i + 1][0], q), lerp(S[i][1], S[i + 1][1], q)]], 2, '#FFE69A', 'inkfine', 0); } if (sk >= 1) inkLine([S[0], S[n - 1]], 1.2, '#FFE69A', 'inkfine', 0);
    S.forEach(([x, y], i) => { if (sk * n > i) paint(starPts(x, y, 13 + 3 * Math.sin(t * 4 + i), .3, 4), { wash: '#FFF5D0', ink: null }); });
    boilSeed('e warm'); glow(540, 1660, 560, '#FF9A3A', .42);
    const doo = { sit: true, noShadow: true, eyes: tie ? 'look' : 'teary', lookX: tie ? .7 : .5, lookY: tie ? .8 : 0, mouth: 'smile', hx: .4, handR: [5.2, -13.6], bendR: .4, handL: [-2.2, -12], bendL: .8, armR: tie && t < EE0 + .8 ? null : rakhi, onFace: devPlaster, blush: .3 };
    dev(400, sitY(LAP, 25), 25, doo);
    const kn = tie ? Math.sin(t * 9) * .25 : 0;
    sonaCollege(680, sitY(LAP, 24), 24, { sit: true, noShadow: true, eyes: tie ? 'look' : 'happy', lookX: -.7, lookY: .8, mouth: 'smile', hx: -.4, handL: tie ? [-5.4 + kn, -13.4] : [-4.6, -12.8], bendL: .4, handR: tie ? [-3.6 - kn, -12.6] : [2.4, -12], bendR: tie ? -.4 : .8, blush: .4 });
    vBlanket(270, 810, LAP - 12, 'e bl', '#3E6A8A', 170);
    vFire(960, 1820, .5, 'e fire', .8);
    camEnd();
    caps(t);
    wipeIn(lt, NIGHTW);
  }
  function shotCard(t, lt, dur) { card9(t, CARDC); if (lt < .3) { flushLetters(); iris(540, 960, lerp(0, 1500, easeIn(lt / .3)), AB.peach); } }

  shots([[0, shotHook], [B0, shotHome], [C0, shotGroom], [D0, shotTellMa], [E0, shotMa], [F0, shotWomen], [G0, shotMen], [H0, shotRoof], [I0, shotCrazy], [J0, shotWhyNot],
    [K0, shotFamily], [L0, shotEvenIf], [M0, shotNo], [N0, shotLikeIDid], [O0, shotKuru], [P0, shotSlip], [Q0, shotGetUp], [R0, shotBhishma], [S0, shotFaced], [T0, shotSons],
    [U0, shotOneOfThem], [V0, shotWorld], [X1, shotBrother], [X0, shotTradition], [Y0, shotFoot], [Z0, shotCall], [AA0, shotHit], [BB0, shotPolice], [CC0, shotCollege], [DD0, shotGirls], [EE0, shotRakhi], [CARD, shotCard]]);
})();
