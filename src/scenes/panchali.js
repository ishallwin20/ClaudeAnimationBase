// panchali.js: "She started a fitness page. Her family wasn't ready." (ad 134, Painted, ~120 s, Bangers captions,
// OG-style SFX with a tanpura only under the legend and the ending, no voice). LESSONS FROM LEGEND, Episode 4:
// Draupadi. Idea and script by Shivangi Singh. Shanvi, a small-town wife in a joint family, vlogs her home workouts;
// her saas stops her ("What will people say?!"), her husband Ravi is supportive but scared, the aunties next door laugh.
// About to burn a gym flyer in the chulha, she meets Draupadi, who steps out of the fire and tells her own story
// (Mahabharata: born from a yagna, the dice game, the disrobing and Krishna, her husbands bound by the game and Bhima's
// vow, 13 years of exile, 11 armies against 7, her five sons, the vows kept). Ravi is by her side; next day she's at the
// gym; 1,000 followers; a flying kiss for the haters. Sets and props in panchali_props.js; tools/panchali_sfx.mjs uses
// the same time constants.
(() => {
  // ---- time constants (keep in sync with STORYBOARD.md and tools/panchali_sfx.mjs)
  const B0 = 3.4, SAAS_IN = 6.4;
  const C0 = 7.8;
  const D0 = 12.0;
  const E0 = 15.0;
  const F0 = 19.2, F2 = 21.4, PAN = 21.8;
  const G0 = 24.0, SNATCH = 25.4;
  const H0 = 28.2, SURGE = 31.6;
  const I0 = 32.4, BALL = 32.6, FLASH = 33.4, NAME = 33.7;
  const J0 = 37.0;
  const K0 = 41.2;
  const L0 = 45.4;
  const M0 = 50.2, FIVE = 52.2;
  const N0 = 55.0, ROLL1 = 55.6, ROLL2 = 57.0;
  const O0 = 58.8, KRISHNA = 60.2;
  const P0 = 63.6, RISE = 65.4;
  const Q0 = 68.0, WAR = 70.2;
  const R0 = 71.8, LAMP0 = 73.0;
  const S0 = 76.0;
  const T0 = 79.8;
  const U0 = 84.0;
  const V0 = 88.2, RAVI_IN = 90.2;
  const W0 = 93.0, BACK = 95.2, GIVE = 96.2, HUG = 96.8;
  const X0 = 97.8;
  const Y0 = 102.0;
  const Z0 = 105.6, KISS = 107.0, ZCUT = 107.6, GASP = 108.2;
  const AA0 = 109.8, CARD = 114.0;
  const CARDC = hsCardTimes(CARD);

  const GOLDC = '#F5C542';
  const popk = (t, t0, k = 4) => backOut(clamp((t - t0) * k));
  const wipeIn = (lt, cols) => { if (lt < .3) { flushLetters(); brushWipe(.5 + lt / .6, cols); } };
  const wipeOut = (lt, dur, cols) => { if (lt > dur - .3) { flushLetters(); brushWipe((lt - (dur - .3)) / .6, cols); } };
  const talk = (t, a, b, rest = 'smile', open = 'open') => (t > a && t < b && Math.sin((t - a) * 17) > -.2) ? open : rest;
  const kick = (t, t0) => t > t0 ? .05 * Math.exp(-(t - t0) * 6) * Math.cos((t - t0) * 20) : 0;
  const HOMEW = ['#94C4A8', '#BFE2CC'], FIREW = ['#D2281E', '#FFB43A'], OLDW = ['#8E5A2E', '#3A2418'], NBW = ['#D2909E', '#F2B8C6'];
  const old = (lt) => flashEdge(Math.min(clamp(lt / .5), 1), 'fe');
  const SG = {}, SS = { look: 'saree' };   // Shanvi in her gym clothes / in her saree

  // ---- every caption: [text, y, t0, life, size, colour, x]
  const two = (a, b, t0, life, sa = 72, sb = 76, gold = 1) => [[a, 470, t0 + .1, life - .1, sa, gold === 0 ? GOLDC : undefined], [b, 470 + (sa + sb) * .68, t0 + .35, life - .35, sb, gold === 1 ? GOLDC : undefined]];
  const three = (a, b, c, t0, life, sa = 64, sb = 64, sc = 70) => [[a, 466, t0 + .1, life - .1, sa], [b, 466 + (sa + sb) * .62, t0 + .5, life - .5, sb], [c, 466 + (sa + sb) * .62 + (sb + sc) * .62, t0 + .9, life - .9, sc, GOLDC]];
  const CAPS = [
    ['SHE STARTED A FITNESS PAGE.', 480, -1, B0 + .9, 74], ['HER FAMILY WASN\'T READY.', 576, -1, B0 + .9, 84, GOLDC],
    ...two('"WELCOME TO MY NEW VLOG, EVERYONE!', 'TODAY: A PUSH-UP ROUTINE—"', B0, C0 - B0, 60, 68),
    ...two('"SHE\'S DOING THAT NONSENSE AGAIN!', 'STOP HER AT ONCE!"', C0, D0 - C0, 62, 92),
    ['"BUT MA, SHE\'S TRYING—"', 500, D0 + .1, E0 - D0 - .1, 88],
    ...two('"I SAID NO!', 'WHAT WILL PEOPLE SAY?!"', E0, F0 - E0, 96, 84),
    ['"SHE WEARS SHORTS IN VIDEOS!', 470, F0 + .1, G0 - F0 - .1, 66], ['NO WONDER SHE HAS MAN-SHOULDERS!"', 560, F2, G0 - F2, 64, GOLDC],
    ...two('"I DON\'T WANT TO', 'BRING ANY SHAME!"', SNATCH - .2, H0 - SNATCH + .2, 84, 92),
    ...two('SHE WAS ABOUT TO', 'BURN IT.', H0, I0 - H0, 80, 120),
    ['DRAUPADI.', 500, NAME, J0 - NAME - .1, 140, GOLDC], ['PANCHALI. BORN FROM A YAGNA.', 606, NAME + .5, J0 - NAME - .6, 50],
    ...two('"WHAT MAKES YOU THINK', 'YOU\'RE BRINGING SHAME, MY DEAR?"', J0, K0 - J0, 80, 66),
    ...two('"BUT I AM DIFFERENT.', 'NONE OF THE OTHER WOMEN DO THIS."', K0, L0 - K0, 84, 66),
    ...three('"OF COURSE YOU ARE DIFFERENT.', 'THAT IS WHAT MAKES YOU POWERFUL.', 'YOU STARTED WHAT NONE OF THEM DID."', L0, M0 - L0, 62, 62, 62),
    ['I WAS BORN FROM A YAGNA.', 470, M0 + .2, N0 - M0 - .2, 76], ['WIFE OF FIVE PANDAVAS. A QUEEN.', 560, FIVE, N0 - FIVE, 68, GOLDC],
    ...two('IN ONE GAME OF DICE, HE LOST IT ALL:', 'KINGDOM, BROTHERS, HIMSELF… AND ME.', N0, O0 - N0, 60, 62),
    ...three('DRAGGED INTO A FULL COURT,', 'THEY TRIED TO DISROBE ME.', 'KRISHNA SAVED ME.', O0, P0 - O0, 70, 70, 96),
    ['MY HUSBANDS WERE BOUND BY THE GAME.', 470, P0 + .1, Q0 - P0 - .1, 60], ['BUT BHIMA VOWED REVENGE, RIGHT THERE.', 556, RISE, Q0 - RISE, 60, GOLDC],
    ['13 YEARS OF EXILE.', 470, Q0 + .1, R0 - Q0 - .1, 84], ['THEN WAR: 11 ARMIES AGAINST OUR 7.', 566, WAR - .2, R0 - WAR + .2, 64, GOLDC],
    ...two('THE WAR TOOK', 'ALL FIVE OF MY SONS.', R0, S0 - R0, 84, 92),
    ...two('THE VOWS WERE KEPT. WE WON.', 'I WAS QUEEN AGAIN.', S0, T0 - S0, 70, 96),
    ...two('"DESPITE THE HUMILIATION,', 'I NEVER LET GO OF MY TRUTH."', T0, U0 - T0, 76, 72),
    ...two('"BUT WHAT IF', 'THEY DON\'T SUPPORT ME?"', U0, V0 - U0, 84, 84),
    ...two('"ALL YOU NEED IS YOUR WILLPOWER.', 'AND YOU HAVE YOUR HUSBAND BY YOUR SIDE."', V0, W0 - V0, 64, 58),
    ...three('"YOU WILL INSPIRE OTHER WOMEN', 'TO STAND UP FOR THEMSELVES.', 'LIKE I DID."', W0, X0 - W0, 66, 66, 96),
    ...two('THE NEXT DAY,', 'HE DROPPED HER AT THE GYM.', X0, Y0 - X0, 80, 72),
    ...two('1,000 FOLLOWERS.', 'AND ONE VERY PROUD HUSBAND.', Y0 + 1.4, Z0 - Y0 - 1.4, 92, 70),
    ...two('AND THE HATERS?', 'THEY GET A FLYING KISS.', Z0, AA0 - Z0, 88, 76),
    ['TAG A WOMAN', 480, AA0 + .1, CARD - AA0 - .1, 96], ['WHO DIDN\'T STOP.', 596, AA0 + .4, CARD - AA0 - .4, 112, GOLDC],
  ];
  const caps = t => {
    if (t < B0 + .4) lflTag('DRAUPADI', 1 - seg(t, B0 - .2, B0 + .4), 540, 722, 1.15);   // the series mark, from frame 0 through the hook
    for (const [txt, y, t0, life, size, color, x] of CAPS) caption(txt, y, t - t0, { life, size, color, x, maxW: x ? 500 : 900 });
  };

  // ================= A · the hook: Shanvi starts her vlog =================
  function shotHook(t, lt, dur) {
    camBegin(560, 1300, 1.15);
    home('hA', { mat: 440, matY: 1950, doorX: -200 });
    shanvi(420, 2000, 32, { ...SG, eyes: 'happy', mouth: talk(t, .2, 3.2, 'grin', 'open'), hx: .4, lookX: .7, handR: [4.8, -20.4 + Math.sin(t * 9) * .9], bendR: 1, handL: [-3.4, -11.4] });
    tripod(870, 2000, 1.1, 'hAt');
    camEnd();
    caps(t);
    wipeOut(lt, dur, HOMEW);
  }
  // ================= B · the vlog, through her phone =================
  function shotVlog(t, lt, dur) {
    camBegin(540, 1250, 1.4);
    const sk = clamp((t - SAAS_IN) / .35);
    home('hB', { doorX: 820, almirah: false, photoX: 380, calX: 980, curtainOpen: sk > 0 ? 1 : .2,
      saas: (dx, fy) => { if (sk > 0) saas(dx, fy + 40 * (1 - sk), 22, { eyes: 'angry', mouth: 'O', hx: -.3, lookX: -.6, emote: 'anger', emoteK: popk(t, SAAS_IN + .2), emoteAge: t - SAAS_IN, noShadow: true }); } });
    const saw = t > SAAS_IN + .5;
    shanvi(460, 2010, 32, { ...SG, eyes: saw ? 'wide' : 'happy', mouth: saw ? 'O' : talk(t, B0 + .2, SAAS_IN, 'grin', 'open'), hx: saw ? .6 : 0, lookX: saw ? .9 : 0,
      handR: saw ? [3.6, -13] : [4.6, -18.6 + Math.sin(t * 6) * .5], bendR: 1, handL: saw ? [-3.4, -12] : [-4.4, -17.2], bendL: 1, sq: saw ? take(t, SAAS_IN + .5, .8).sq : 0 });
    camEnd();
    recUI(t - B0);
    caps(t);
    wipeIn(lt, HOMEW);
  }
  // ================= C · the saas in the doorway =================
  function shotSaas(t, lt, dur) {
    camBegin(820, 1330, 1.45 + kick(t, C0 + 2.4));
    home('hC', { doorX: 820, almirah: false, photoX: 380, calX: 1180,
      saas: (dx, fy) => saas(dx, fy + 300, 30, { eyes: 'angry', mouth: talk(t, C0 + .2, D0 - .4, 'frown', 'open'), hx: .5, lookX: 1, handR: t > C0 + 2.2 ? [7.2, -19.6] : [6.4, -17.8 + Math.sin(t * 8) * .5], bendR: .6, handL: [-3.0, -11.4],
        emote: 'anger', emoteK: 1, emoteAge: t, noShadow: true }) });
    camEnd();
    caps(t);
  }
  // ================= D · Ravi: "But Ma, she's trying—" =================
  function shotRavi(t, lt, dur) {
    camBegin(540, 1370, 1.45);
    home('hD', { almirah: false, photoX: 760, calX: 200 });
    const cut = t > E0 - .7;
    ravi(540, 2040, 30, { eyes: cut ? 'wide' : 'normal', brow: .6, mouth: cut ? 'O' : talk(t, D0 + .2, E0 - .8, 'sheepish', 'open'), hx: -.5, lookX: -.8, handR: [3.8, -14.2], bendR: .8, armR: chai,
      handL: cut ? [-3.4, -12] : [-5.0, -16.4 + Math.sin(t * 7) * .4], bendL: .8, sweat: 1, sq: cut ? take(t, E0 - .7, .7).sq : 0 });
    camEnd();
    caps(t);
  }
  // ================= E · "I said NO! What will people say?!" =================
  function shotNo(t, lt, dur) {
    camBegin(540, 1320, 1.0 + kick(t, E0 + .1));
    home('hE', { doorX: 60, almirah: false, photoX: 560, calX: 900, mat: 860,
      saas: (dx, fy) => kid(dx + 80, fy, 17, { eyes: 'wide', mouth: 'O', hx: .6, lookX: .8, handL: [-1, -14.2], handR: [1, -14.4] }) });
    saas(290, 1790, 28, { eyes: 'angry', mouth: talk(t, E0 + .1, E0 + 2.6, 'frown', 'open'), hx: .4, lookX: .7, handR: [6.8, -20.2], bendR: .6, handL: [-3.0, -11.4], emote: 'steam', emoteK: 1, emoteAge: t });
    ravi(630, 1800, 26, { eyes: 'closed', brow: .8, mouth: 'sheepish', hx: -.3, lookX: -.6, handR: [3.6, -13.6], bendR: .8, armR: chai, sq: .06 + .03 * Math.sin(t * 9), sweat: 1 });
    shanvi(910, 1800, 26, { ...SG, eyes: 'sad', mouth: 'frown', hx: -.4, lookX: -.7, handL: [-.6, -13.8], handR: [.6, -14.2], bendL: .5, bendR: .5, armR: phoneFront(0, '#F0705A') });
    camEnd();
    caps(t);
    wipeOut(lt, dur, NBW);
  }
  // ================= F · the aunties next door; Shanvi at her window below =================
  function shotAunties(t, lt, dur) {
    const pk = ease(clamp((t - PAN) / 1.2));
    camBegin(540, lerp(1020, 1770, pk), lerp(1.2, 1.4, pk));
    balconyBack('fB');
    const lol = t > F2 + .2, sh = lol ? Math.abs(Math.sin(t * 14)) * .15 : 0;
    aunty(0, 410, BAL_RAIL + 230, 26, { eyes: lol ? 'happy' : 'look', mouth: lol ? 'laugh' : talk(t, F0 + .2, F2, 'smile', 'open'), hx: .3, lookX: .6, lookY: .6, handR: [3.6, -15.4], bendR: .6, dy: -sh, htilt: lol ? .1 : 0 });
    aunty(1, 670, BAL_RAIL + 230, 26, { eyes: lol ? 'happy' : 'look', mouth: lol ? 'laugh' : 'grin', hx: -.3, lookX: -.6, lookY: .6, handL: [-3.6, -15.0], bendL: .6, dy: -sh * .8, htilt: lol ? -.1 : 0 });
    gossipPhone(540, BAL_RAIL - 60, 1, 'fP');
    balconyFront('fB');
    myWindow('fW', (x, y) => shanvi(x, y + 190, 26, { ...SG, sit: true, eyes: t > PAN + .6 ? 'sad' : 'look', lookY: -.8, lookX: .2, mouth: 'frown', hx: .2, handL: [-.6, -13.4], handR: [.6, -13.8], bendL: .5, bendR: .5, noShadow: true }));
    camEnd();
    if (lol) sfx('HAHAHA!', 830, 860, 80, '#FFF5E2', t - F2 - .2, { life: 1.4 });
    caps(t);
    wipeOut(lt, dur, ['#D8C08A', '#F2E0B0']);
  }
  // ================= G · the gym flyer: "I don't want to bring any shame!" =================
  function shotFlyer(t, lt, dur) {
    camBegin(560, 1380, 1.15);
    bedroom('gB');
    const got = t > SNATCH;
    shanvi(370, 2010, 30, { ...SS, sit: true, eyes: got ? 'teary' : 'sad', brow: .8, mouth: got ? talk(t, SNATCH, SNATCH + 1.6, 'wobble', 'open') : 'frown', hx: got ? .2 : .5, lookX: got ? .1 : .8,
      handR: got ? [4.0, -13.6] : [3.0, -12.6], bendR: .8, handL: got ? [1.0, -14.0] : [-3.0, -12.6], bendL: .6, armR: got ? flyerHeld(-.35, .9) : null, sq: got ? kick(t, SNATCH) * 3 : 0 });
    bedSheet('gS', FL - 60);
    const off = clamp((t - G0) / .8);
    ravi(lerp(1000, 820, easeOut(off)), 2030, 30, { eyes: got ? 'wide' : 'happy', mouth: got ? 'O' : 'smile', hx: -.5, lookX: -.9, walk: off < 1 ? t * 1.4 : null,
      handL: got ? [-4.4, -13.2] : [-6.6, -16.4], bendL: .6, armL: got ? null : flyerHeld(.2), handR: [3.6, -11.2], sq: got ? take(t, SNATCH + .05, .6).sq : 0 });
    camEnd();
    caps(t);
    wipeOut(lt, dur, FIREW);
  }
  // ================= H · the chulha: about to burn it =================
  function shotBurn(t, lt, dur) {
    const sk = clamp((t - SURGE) / .4);
    camBegin(560, 1320, 1.12 + .02 * (t - H0) + kick(t, SURGE));
    kitchen('hK', { night: true });
    chulha('hC', 1 + sk * 1.6, 660);
    const hand = [6.2, -15.8 + Math.sin(t * 2) * .2];
    shanvi(470, 1900, 30, { ...SS, eyes: sk > 0 ? 'wide' : 'closed', brow: .8, mouth: sk > 0 ? 'O' : 'wobble', hx: .5, lookX: .8, handR: sk > 0 ? [4.2, -13.4] : hand, bendR: .5, armR: flyerHeld(.3, .9), handL: [-.8, -14.6], bendL: .5,
      lean: sk > 0 ? -1.2 : .6, sq: sk > 0 ? take(t, SURGE + .05, .9).sq : 0 });
    camEnd();
    caps(t);
  }
  // ================= I · the fire leaps: DRAUPADI =================
  const DX = 760;
  function shotReveal(t, lt, dur) {
    camBegin(560, 1370, 1.0 + kick(t, FLASH));
    kitchen('iK', { night: true });
    const on = t > FLASH;
    chulha('iC', on ? .9 : 2.2, 660);
    if (!on && t > BALL) {   // a ball of fire rises out of the chulha and hangs, swelling
      const bk = clamp((t - BALL) / .8), bx = lerp(660, DX, bk), by = lerp(1420, 1300, bk);
      boilSeed('i ball'); glow(bx, by, 220 + 160 * bk, '#FF9A3A', .9); bigFire(bx, by + 80, .6 + .5 * bk, 'iBall', 1.2);
      glow(bx, by, 120, '#FFF4C8', 1);
    }
    if (on) draupadi(DX, 1900, 31, { ring: clamp((t - FLASH) * 2), eyes: 'normal', mouth: 'smile', hx: -.4, lookX: -.7, lookY: .3, pray: t < FLASH + 1.4 ? 1 : 0, handL: [-2.2, -14.4], handR: [3.3, -11.2], dy: Math.sin(t * 2) * .1 });
    const shock = on ? take(t, FLASH + .05, 1) : { sq: 0, dy: 0 };
    shanvi(330, 1900, 30, { ...SS, eyes: on ? 'wide' : 'wide', brow: 1, mouth: 'O', hx: .6, lookX: .9, lookY: on ? -.3 : 0, handR: [3.6, -12.8], handL: [-3.6, -15.6], bendL: 1, sq: shock.sq, dy: shock.dy, lean: -.8,
      emote: on ? '!!' : null, emoteK: popk(t, FLASH + .1, 6), emoteAge: t - FLASH });
    if (t > BALL) flyer(lerp(500, 470, clamp((t - BALL) / .5)), lerp(1500, 1890, easeIn(clamp((t - BALL) / .5))), .7, .9 + clamp((t - BALL) / .5) * .6, 'drop', { text: false });   // the dropped flyer
    camEnd();
    if (t > FLASH && t < FLASH + .5) flash(1 - (t - FLASH) / .5, '#FFF0D8');
    caps(t);
    wipeOut(lt, dur, FIREW);
  }
  // ================= J · Draupadi close: "What makes you think you're bringing shame?" =================
  function shotShame(t, lt, dur) {
    camBegin(540, 1390, 1.55 + .02 * (t - J0));
    kitchen('jK', { night: true });
    boilSeed('j glow'); glow(540, 1350, 520, '#FF9A3A', .4);
    draupadi(540, 2130, 36, { ring: .9, eyes: 'normal', brow: -.2, mouth: talk(t, J0 + .3, J0 + 3.2, 'smile', 'open'), htilt: .05, handL: [-2.4, -14.2], handR: [2.4, -14.2], bendL: .8, bendR: .8 });
    camEnd();
    caps(t);
    wipeIn(lt, FIREW);
  }
  // ================= K · Shanvi: "But I am different." =================
  function shotDifferent(t, lt, dur) {
    camBegin(540, 1400, 1.55 + .02 * (t - K0));
    kitchen('kK', { night: true });
    boilSeed('k glow'); glow(900, 1300, 400, '#FF9A3A', .35);
    shanvi(540, 2000, 32, { ...SS, eyes: 'teary', brow: .9, mouth: talk(t, K0 + .2, L0 - .6, 'wobble', 'open'), hx: .2, lookX: .5, lookY: -.3, handL: [-.9, -14.6], handR: [.9, -15.0], bendL: .5, bendR: .5, htilt: .05 });
    camEnd();
    caps(t);
  }
  // ================= L · "Of course you are different. That is what makes you powerful." =================
  function shotPowerful(t, lt, dur) {
    camBegin(600, 1420, 1.2 + .02 * (t - L0));
    kitchen('lK', { night: true });
    chulha('lC', .9, 1000);
    draupadi(DX, 1960, 30, { ring: 1, eyes: t > L0 + 3.2 ? 'happy' : 'normal', mouth: talk(t, L0 + .2, L0 + 3.6, 'smile', 'open'), hx: -.3, lookX: -.6, handL: [-6.0, -18.4], bendL: .6, handR: [3.3, -11.2], lean: -.4 });
    shanvi(400, 1990, 30, { ...SS, eyes: 'look', brow: .5, mouth: 'O', hx: .6, lookX: .9, lookY: -.4, handL: [-.8, -14.6], handR: [.8, -15.0], bendL: .5, bendR: .5 });
    camEnd();
    caps(t);
    wipeOut(lt, dur, OLDW);
  }

  // ================= M · the legend: born from a yagna; wife of five, a queen =================
  function shotBorn(t, lt, dur) {
    camBegin(540, 1380, 1.0 + .015 * (t - M0));
    yagnaHall('mY');
    const rk = ease(clamp((t - M0 - .3) / 1.4));
    bigFire(540, 1700, 1.5, 'mF', 1.1);
    draupadi(540, lerp(1960, 1690, rk), 20, { ring: rk * .6, eyes: rk < 1 ? 'closed' : 'normal', mouth: 'smile', pray: 1, noShadow: true });
    vedi(540, 1830, 560, 'mV');
    bigFire(540, 1700, .7, 'mF2', .6 * (1 - rk * .6));
    const fk = ease(clamp((t - FIVE) / .7));
    if (fk > 0) {
      const pal = (x) => ({ walk: fk < 1 ? t * 1.2 : null, eyes: 'happy', mouth: 'smile', hx: x < 540 ? .4 : -.4, lookX: x < 540 ? .6 : -.6, dy: (1 - fk) * 2 });
      bhima(lerp(-120, 110, fk), 1900, 15, { ...pal(110), gada: 'shoulder' });
      arjunaP(lerp(-60, 250, fk), 1910, 15, pal(250));
      yudhishthira(lerp(1180, 810, fk), 1900, 15, pal(810));
      nakula(lerp(1240, 940, fk), 1910, 15, pal(940));
      sahadeva(lerp(1300, 1050, fk), 1905, 15, pal(1050));
    }
    camEnd();
    old(lt);
    caps(t);
    wipeIn(lt, OLDW);
  }
  // ================= N · the dice game at Hastinapura =================
  function shotDice(t, lt, dur) {
    camBegin(540, 1330, 1.1 + .02 * (t - N0));
    court(t, 'nC');
    const lost = t > ROLL2 + .8;
    yudhishthira(250, 1820, 25, { eyes: lost ? 'closed' : t > ROLL1 + .7 ? 'wide' : 'normal', brow: .8, mouth: lost ? 'frown' : 'O', hx: .4, lookX: .7, lookY: .7, sweat: t > ROLL1 + .7 ? 1 : 0,
      handL: lost ? [-1.8, -20.4] : [-3.4, -11.4], handR: lost ? [1.8, -20.4] : [3.4, -11.4], bendL: 1, bendR: 1, htilt: lost ? .08 : 0 });
    shakuni(830, 1820, 25, { eyes: 'smug', mouth: t > ROLL1 + .7 ? 'grin' : 'smug', hx: -.4, lookX: -.7, lookY: .7, handR: [3.6, -11.4], handL: [-5.8, -15.8 + Math.sin(t * 10) * .3], bendL: .6 });
    diceBoard(540, 1930, 640, 'nD');
    for (const [r0, k] of [[ROLL1, 0], [ROLL2, 1]]) {
      const a = clamp((t - r0) / .7); if (t < r0) continue;
      for (let i = 0; i < 2; i++) {
        const p = arcPt([700, 1640], [470 + i * 90 + k * 40, 1870 - i * 20], -160, easeOut(a));
        pasa(p[0], p[1], 90, (1 - a) * 9 + i * .4 + k, 'r' + k + i, k * 2 + i + Math.floor(a * 6));
      }
    }
    camEnd();
    for (const r0 of [ROLL1, ROLL2]) sfx('CLACK!', 540, 1150, 64, '#FFF5E2', t - r0 - .7, { life: .8 });
    old(lt);
    caps(t);
  }
  // ================= O · the sabha: the disrobing, and Krishna =================
  function shotSabha(t, lt, dur) {
    camBegin(540, 1380, 1.0 + .015 * (t - O0));
    court(t, 'oC');
    const kk = clamp((t - KRISHNA) / .8), heap = clamp((t - O0) / (P0 - O0));
    if (kk > 0) {
      boilSeed('o krishna light'); glow(200, 1250, 380 * kk, '#9AC8FF', .6 * kk); glow(420, 1500, 420 * kk, '#FFE8A0', .45 * kk);
      krishna(175, 1570 + 30 * Math.sin(t * 1.5), 15, { cloud: 1, eyes: 'normal', mouth: 'smile', hx: .4, lookX: .6, handR: [5.4, -19.6], bendR: .6, flute: 'hand', dy: (1 - kk) * 3 });
    }
    const dux = 900, duy = 1880, du = 26, pull = Math.sin(t * 5) * .8, tired = clamp((t - P0 + 1.2) / .8);
    const dhand = naradaHand(dux, duy, du, { lean: 1.6 + pull, handL: [-6.4, -13.4], bendL: .6 }, -1);
    endlessCloth(470, 1650, dhand[0], dhand[1], 700, 1960, heap, 'oCl', kk);
    draupadi(420, 1890, 26, { eyes: 'closed', brow: .6, mouth: 'flat', pray: 1, hx: -.2, htilt: -.04 });
    dushasana(dux, duy, du, { eyes: tired > 0 ? 'wide' : 'angry', brow: -1, mouth: tired > 0 ? 'O' : 'grin', hx: -.4, lookX: -.8, lean: 1.6 + pull * (1 - tired), handL: [-6.4, -13.4], bendL: .6, handR: [-4.6, -12.8], bendR: .6, sweat: tired, sq: tired * .08 });
    camEnd();
    old(lt);
    caps(t);
    wipeOut(lt, dur, OLDW);
  }
  // ================= P · her husbands, bound; Bhima's vow =================
  function shotBound(t, lt, dur) {
    old(lt);
    if (t < RISE) {
      camBegin(540, 1420, 1.0);
      court(t, 'pC');
      const B = { sit: 1, eyes: 'closed', mouth: 'frown', brow: .7, bow: .35, noShadow: false };
      yudhishthira(140, 1800, 17, B);
      bhima(330, 1800, 17, { ...B, eyes: 'angry', brow: -1, mouth: 'flat', bow: .1, sq: .02 * Math.sin(t * 30) });
      arjunaP(540, 1800, 17, { ...B, kodanda: false });
      nakula(740, 1800, 17, B);
      sahadeva(940, 1800, 17, B);
      camEnd();
    } else {
      const rk = easeOut(clamp((t - RISE) / .5));
      camBegin(540, 1400, 1.4 + .03 * (t - RISE) + kick(t, RISE + .5));
      court(t, 'pC2');
      boilSeed('p red'); glow(540, 1350, 600, '#E2302A', .45 * rk);
      bhima(540, 2080 - 200 * (1 - rk), 32, { eyes: 'angry', brow: -1, mouth: talk(t, RISE + .4, RISE + 2.2, 'flat', 'scream'), hx: 0, gada: 'hand', handR: [5.4, -21.4], bendR: 1, puff: .6 });
      camEnd();
      if (t > RISE + .4) sfx('"I SWEAR IT!"', 820, 1180, 70, '#FFF5E2', t - RISE - .4, { life: 1.6 });
    }
    flashEdge(1, 'fe');
    caps(t);
  }
  // ================= Q · 13 years of exile; then war =================
  function shotExile(t, lt, dur) {
    if (t < WAR) {
      camBegin(540, 1380, 1.0);
      forestDusk('qF');
      const k = (t - Q0) / (WAR - Q0);
      [['man', 0], ['big', 1], ['bow', 2], ['woman', 3], ['man', 4], ['man', 5]].forEach(([kind, i]) => walker(lerp(1100, 700, k) - i * 120 + (i > 3 ? 20 : 0), 1720 + i * 4, kind === 'woman' ? 210 : 240, t * 1.1 + i * .17, kind, 'q' + i));
      camEnd();
      wipeOut(t - Q0, WAR - Q0, OLDW);
    } else {
      camBegin(540, 1380, 1.0 + .02 * (t - WAR));
      kurukshetra('qK', clamp((t - WAR) / 1.0));
      camEnd();
      const nk = clamp((t - WAR - .8) * 3);
      if (nk > 0) {
        letter('11', 260, 1080, 120, '#FFFFFF', { screen: true, stroke: PC.ink, sw: .22, ink: false, pop: (t - WAR - .8) * 5 });
        letter('7', 830, 1080, 120, GOLDC, { screen: true, stroke: PC.ink, sw: .22, ink: false, pop: (t - WAR - 1.0) * 5 });
      }
      if (t < WAR + .3) { flushLetters(); brushWipe(.5 + (t - WAR) / .6, OLDW); }
    }
    flashEdge(1, 'fe');
    caps(t);
  }
  // ================= R · the five lamps: her sons =================
  function shotSons(t, lt, dur) {
    camBegin(540, 1400, 1.12 + .02 * (t - R0));
    chamber(t, 1, 'rC');
    draupadi(540, 1960, 28, { eyes: t > LAMP0 + 1.4 ? 'teary' : 'sad', brow: .8, mouth: 'wobble', hx: 0, lookY: .8, handL: [-2.2, -14.6], handR: [2.2, -14.6], bendL: .8, bendR: .8 });
    for (let i = 0; i < 5; i++) {
      const off = LAMP0 + i * .5, lit = t < off ? 1 : Math.max(0, 1 - (t - off) * 4), x = 190 + i * 165, y = 1990 + Math.abs(i - 2) * -14;
      diya(x, y, 40, lit, 'son' + i);
      if (t > off && t < off + 1.6) { boilSeed('smoke' + i); const ph = (t - off) / 1.6; for (let j = 0; j < 3; j++) paint(ellPts(x + 24 + Math.sin(ph * 6 + j) * 12, y - 40 - ph * 160 - j * 30, 10 + j * 4, 10 + j * 4, 8), { wash: '#8A8090', washOp: 140 * (1 - ph), ink: null }); }
    }
    camEnd();
    old(lt);
    caps(t);
  }
  // ================= S · the vows kept: queen again =================
  function shotQueen(t, lt, dur) {
    camBegin(540, 1400, 1.05 + .015 * (t - S0));
    court(t, 'sC');
    throne(540, 1690, 330, 'sT');
    yudhishthira(540, 1780, 19, { sit: 1, eyes: 'happy', mouth: 'smile', mudra: 0, handL: [-3.4, -12.6], handR: [3.4, -12.6], noShadow: true });
    bhima(210, 1880, 21, { eyes: 'happy', mouth: 'grin', gada: 'hand', hx: .3, lookX: .5 });
    draupadi(850, 1880, 23, { eyes: 'normal', mouth: 'smile', hx: -.2, lookX: -.3, handL: [-2.2, -14.2], handR: [3.3, -11.2], ring: .35 });
    boilSeed('s petals');
    for (let i = 0; i < 16; i++) { const ph = frac(T * .25 + hash(i)), px = hash(i * 3) * 1080, py = 900 + ph * 1100; push(); translate(px + Math.sin(ph * 9 + i) * 30, py); rotate(ph * 8 + i); paint(ellPts(0, 0, 11, 6, 8), { wash: i % 2 ? '#F39A2E' : '#F5C542', ink: null }); pop(); }
    camEnd();
    old(lt);
    caps(t);
    wipeOut(lt, dur, FIREW);
  }

  // ================= T · back in the kitchen: "I never let go of my truth." =================
  function shotTruth(t, lt, dur) {
    camBegin(600, 1420, 1.2 + .02 * (t - T0));
    kitchen('tK', { night: true });
    chulha('tC', .9, 1000);
    draupadi(DX, 1960, 30, { ring: 1, eyes: 'normal', brow: -.3, mouth: talk(t, T0 + .3, T0 + 3.2, 'smile', 'open'), hx: -.3, lookX: -.6, handL: [-1.4, -15.4], bendL: .6, handR: [3.3, -11.2] });
    shanvi(400, 1990, 30, { ...SS, eyes: 'look', brow: .4, mouth: 'flat', hx: .6, lookX: .9, lookY: -.4, handL: [-.8, -14.6], handR: [.8, -15.0], bendL: .5, bendR: .5 });
    camEnd();
    caps(t);
    wipeIn(lt, FIREW);
  }
  // ================= U · Shanvi: "But what if they don't support me?" =================
  function shotSupport(t, lt, dur) {
    camBegin(540, 1400, 1.55 + .02 * (t - U0));
    kitchen('uK', { night: true });
    boilSeed('u glow'); glow(900, 1300, 400, '#FF9A3A', .35);
    shanvi(540, 2000, 32, { ...SS, eyes: 'teary', brow: 1, mouth: talk(t, U0 + .2, V0 - .6, 'wobble', 'wobble'), hx: .3, lookX: .6, lookY: -.3, handL: [-.9, -14.6], handR: [.9, -15.0], bendL: .5, bendR: .5, dx: Math.sin(t * 40) * .06 });
    camEnd();
    caps(t);
  }
  // ================= V · "All you need is your willpower. And you have your husband by your side." =================
  function shotSide(t, lt, dur) {
    camBegin(560, 1390, 1.0 + .015 * (t - V0));
    const rk = easeOut(clamp((t - RAVI_IN) / .6));
    kitchen('vK', { night: true, door: true, doorX: 150, inDoor: (dx, fy) => { if (rk > 0) ravi(dx + 20, fy + 40 + (1 - rk) * 60, 26, { eyes: 'happy', mouth: 'smile', hx: .5, lookX: .8, handR: [5.2, -15.6], bendR: .6, armR: flyerHeld(.15, .8), handL: [-3.6, -11], noShadow: true }); } });
    chulha('vC', .9, 1060);
    const turn = t > RAVI_IN + .4;
    draupadi(820, 1900, 28, { ring: 1, eyes: 'normal', mouth: talk(t, V0 + .2, V0 + 4.0, 'smile', 'open'), hx: -.4, lookX: turn ? -1 : -.6, handL: turn ? [-7.0, -17.4] : [-1.4, -15.4], bendL: .5, handR: [3.3, -11.2] });
    shanvi(480, 1930, 28, { ...SS, eyes: turn ? 'wide' : 'look', brow: .6, mouth: turn ? 'O' : 'flat', hx: turn ? -.7 : .6, lookX: turn ? -1 : .9, lookY: -.2, handL: [-.8, -14.6], handR: [.8, -15.0], bendL: .5, bendR: .5 });
    camEnd();
    caps(t);
  }
  // ================= W · "You will inspire other women… like I did." Draupadi goes back into the fire; Ravi at her side =================
  function shotInspire(t, lt, dur) {
    camBegin(560, 1390, 1.05 + .015 * (t - W0));
    kitchen('wK', { night: true, door: true, doorX: 150 });
    const fd = clamp((t - BACK) / .7), wk = clamp((t - W0 - .3) / 1.4), has = t > GIVE, hug = t > HUG;
    chulha('wC', .9 + (fd > 0 && fd < 1 ? 1.4 * Math.sin(fd * Math.PI) : 0), 1060);
    if (fd < 1) {
      push(); translate(1000, 1500); scale(1 - fd * .8); translate(-1000, -1500);
      draupadi(820 + fd * 180, 1900 - fd * 260, 28, { ring: 1 - fd, eyes: t > BACK - 1 ? 'happy' : 'normal', mouth: talk(t, W0 + .2, W0 + 2.0, 'smile', 'open'), hx: -.4, lookX: -.6, handL: [-1.4, -15.4], bendL: .6, handR: [3.3, -11.2] });
      pop();
    }
    if (fd > 0 && fd < 1.4) sparkleBurst(1060, 1380, 240, (t - BACK) / 1.2, 'wSb', 10, ['#FFE08A', '#FF9A3A']);
    shanvi(500, 1960, 28, { ...SS, eyes: hug ? 'happy' : t > W0 + 1 ? 'look' : 'look', brow: .4, mouth: hug ? 'smile' : has ? 'O' : 'flat', hx: has ? -.5 : .6, lookX: has ? -.8 : .9, lookY: -.3, blush: hug ? .6 : 0,
      handL: has ? [-3.6, -15.2] : [-.8, -14.6], bendL: .5, armL: has ? flyerHeld(.1, .85) : null, handR: [.8, -15.0], bendR: .5 });
    const rx = lerp(150, 300, easeOut(wk));   // Ravi comes in from the door to her left side; drawn after her so his hand lands on her shoulder
    ravi(rx, 1950, 27, { eyes: 'happy', mouth: 'smile', hx: .5, lookX: .8, walk: wk > 0 && wk < 1 ? t * 1.4 : null, blush: hug ? .4 : 0,
      handR: hug ? [4.3, -16.4] : t > GIVE - .4 ? [6.4, -15.2] : [5.2, -15.6], bendR: hug ? .3 : .6, armR: t > GIVE ? null : flyerHeld(.15, .8), handL: [-3.6, -11] });
    if (hug) { boilSeed('w hearts'); emote('hearts', 400, 1240, 34, popk(t, HUG + .2), t - HUG - .2); }
    camEnd();
    caps(t);
    wipeOut(lt, dur, HOMEW);
  }
  // ================= X · the next day, the gym =================
  function shotGym(t, lt, dur) {
    camBegin(540, 1330, 1.05 + .015 * (t - X0));
    gymRoom('xG');
    const rep = (Math.sin((t - X0) * 3.2) + 1) / 2;
    tripod(170, 1900, .95, 'xT');
    shanvi(500, 1900, 30, { ...SG, eyes: rep > .6 ? 'closed' : 'normal', brow: -.3, mouth: rep > .6 ? 'teeth' : 'smile', handL: [-4.4, lerp(-17.2, -23.6, rep)], handR: [4.4, lerp(-17.2, -23.6, rep)], bendL: 1, bendR: 1, armL: dumbbell(0), armR: dumbbell(0), sweat: rep > .7 ? 1 : 0 });
    // Ravi at the glass door, waving, his scooter key in the other hand
    boilSeed('x door'); paint(rectPts(760, 1000, 300, 900), { wash: '#C8DCE8', washOp: 140, ink: PC.ink, sw: 1.1 });
    ravi(900, 1870, 24, { eyes: 'happy', mouth: 'grin', hx: -.4, lookX: -.7, handR: [5.4, -20.4 + Math.sin(t * 9) * .8], bendR: .8, handL: [-3.6, -11.4], noShadow: true });
    boilSeed('x glass'); for (const dx of [800, 880]) inkLine([[dx, 1040], [dx + 80, 1200]], 3, '#FFFFFF', 'ink', .2);
    camEnd();
    caps(t);
    wipeIn(lt, HOMEW);
  }
  // ================= Y · 1,000 followers =================
  function shotParty(t, lt, dur) {
    camBegin(540, 1360, 1.0 + .015 * (t - Y0));
    colony('yC');
    balloon(130, 1080, 1, '#E2304A', 'yb1'); balloon(950, 1060, 1, '#3A8AE2', 'yb2'); balloon(1020, 1150, .9, '#F5C542', 'yb3');
    ravi(360, 1820, 27, { eyes: 'happy', mouth: talk(t, Y0 + 1.6, Y0 + 3.8, 'grin', 'open'), hx: .5, lookX: .8, puff: .8, handR: [6.4, -18.4], bendR: .6, armR: phoneFront(1), handL: [-3.6, -11] });
    boss(720, 1820, 26, { boilKey: 'uncle', seed: 8, blazer: false, tie: false, belly: 1, eyes: 'wide', mouth: 'O', hx: -.4, lookX: -.8, pal: { shirt: '#F6F2EA', shirtDk: '#D8D2C6', trouser: '#F0ECE2', trouserDk: '#CFC8BA', hair: '#C8C4CC', hairLt: '#E8E4EC', grey: '#E8E4EC', skin: '#D2A074', skinDk: '#AE7C50', skinLt: '#EEC49A' } });
    shanvi(560, 1900, 24, { ...SS, eyes: 'happy', mouth: 'grin', blush: .7, hx: .2, handL: [-.8, -14.6], handR: [.8, -14.8], bendL: .5, bendR: .5 });
    kid(900, 1900, 17, { eyes: 'happy', mouth: 'grin', handR: [3, -15], handL: [-2.8, -10] });
    boilSeed('y table'); paint(rrPts(380, 1880, 360, 40, 10), { wash: '#F6F2EA', ink: PC.ink, sw: 1 }); for (const s of [-1, 1]) inkLine([[560 + s * 150, 1920], [560 + s * 150, 2080]], 3, PC.woodDk, 'ink', 0);
    cake(560, 1880, .9, 'yCake');
    camEnd();
    const mk = Math.min(popk(t, Y0 + .1, 3), 1 - clamp((t - Y0 - 1.3) * 4));
    milestone(540, 1000, .95, Math.round(lerp(986, 1000, clamp((t - Y0 - .3) / .8))), mk);
    if (t > Y0 + 1.1 && t < Y0 + 2.6) sparkleBurst(540, 1000, 400, (t - Y0 - 1.1) / 1.2, 'ySb', 14, ['#F5C542', '#E2304A', '#3A8AE2']);
    caps(t);
    wipeOut(lt, dur, NBW);
  }
  // ================= Z · the haters get a flying kiss =================
  function shotKiss(t, lt, dur) {
    if (t < ZCUT) {   // Shanvi in the lane in her gym clothes, looks up at the balcony and blows the kiss
      camBegin(540, 1420, 1.3);
      balconyFront('zB');
      boilSeed('z lane'); paint(rectPts(-300, 2060, W + 600, 900), { wash: '#B8A88E', fill: '#98886E', fillOp: 60, tex: .6, ink: PC.ink, sw: 1 });
      boilSeed('z door'); paint(rectPts(140, 1560, 240, 500), { wash: '#4E8A7A', ink: PC.ink, sw: 1.1 }); paint(ellPts(340, 1820, 10, 10, 8), { wash: PC.gold, ink: null });
      boilSeed('z win'); paint(rectPts(820, 1560, 260, 240), { wash: '#4E8A7A', ink: PC.ink, sw: 1.1 }); paint(rectPts(836, 1576, 228, 208), { wash: PC.bedWall, ink: null }); for (let i = 1; i < 4; i++) inkLine([[836 + i * 57, 1576], [836 + i * 57, 1784]], 2.4, '#3A4A4A', 'ink', 0);
      paint([[860, 2060], [940, 2060], [930, 1980], [870, 1980]], { wash: PC.clay, ink: PC.ink, sw: .8 }); for (let i = 0; i < 5; i++) paint(ellPts(900 + (i - 2) * 16, 1950 - Math.abs(i - 2) * 8, 14, 26, 8, 0, (i - 2) * .35), { wash: '#4E8A3E', ink: PC.ink, sw: .4 });
      const kp = t > KISS, out = t > KISS + .3;
      shanvi(600, 2120, 30, { ...SG, eyes: out ? 'wink' : 'happy', mouth: out ? 'pout' : 'grin', hx: .2, lookX: .3, lookY: -1, htilt: -.06, handR: out ? [7.0, -21.4] : kp ? [1.0, -18.6] : [3.6, -11.4], bendR: .7, handL: [-3.4, -11.4], walk: t < KISS - .5 ? t * 1.3 : null });
      if (out) { const k = clamp((t - KISS - .3) / .4), hp = meghaHand(600, 2120, 30, { ...SG, handR: [7.0, -21.4], bendR: .7 }, 1); boilSeed('z kiss'); emote('heart', hp[0] + 40 * k, hp[1] - 220 * k, 36 + 10 * k, 1, t); }
      camEnd();
      if (out) sfx('MWAH!', 820, 1250, 80, '#FFF5E2', t - KISS - .3, { life: 1.0 });
    } else {   // the aunties on their balcony: the heart flies in and lands; they gasp
      camBegin(540, 1180, 1.3 + kick(t, GASP));
      balconyBack('zB');
      const gasp = t > GASP;
      for (const [i, x] of [[0, 400], [1, 680]]) aunty(i, x, BAL_RAIL + 230, 24, { eyes: gasp ? 'wide' : 'look', mouth: gasp ? 'O' : i ? 'smug' : 'frown', hx: i ? -.3 : .3, lookX: i ? -.3 : .3, lookY: .9,
        handL: gasp && i ? [-.6, -18.4] : [-3.2, -12], handR: gasp && !i ? [.6, -18.4] : [3.2, -12], bendL: .6, bendR: .6, take: gasp ? take(t, GASP + .05, .8).sq : 0, emote: gasp ? '!!' : null, emoteK: popk(t, GASP + .1, 6), emoteAge: t - GASP });
      balconyFront('zB');
      const k = clamp((t - ZCUT) / (GASP - ZCUT)), p = arcPt([560, 1700], [540, 1140], -60, easeOut(k));
      boilSeed('z kiss2'); emote('heart', p[0], p[1], 50 + 30 * k, 1, t);
      if (gasp) sparkleBurst(540, 1140, 200, (t - GASP) / 1.0, 'zSb', 8, ['#FF9AB8', '#FFFFFF']);
      camEnd();
    }
    caps(t);
  }
  // ================= AA · the ask =================
  function shotAsk(t, lt, dur) {
    camBegin(540, 1360, 1.05);
    home('aaH', { almirah: false, photoX: 560, calX: 900, mat: 540 });
    ravi(760, 1840, 28, { eyes: 'happy', mouth: 'smile', hx: -.3, lookX: -.4, handL: [-3.6, -11], handR: [5.4, -17.4], bendR: .6, blush: .3 });
    shanvi(400, 1860, 29, { ...SG, eyes: 'happy', mouth: 'grin', handL: [-5.4, -17.8], bendL: 1.2, handR: [3.6, -11.4], blush: .4 });
    camEnd();
    caps(t);
    wipeIn(lt, NBW);
  }
  function shotCard(t, lt, dur) { hsCard(t, CARDC); }

  shots([[0, shotHook], [B0, shotVlog], [C0, shotSaas], [D0, shotRavi], [E0, shotNo], [F0, shotAunties], [G0, shotFlyer], [H0, shotBurn], [I0, shotReveal],
    [J0, shotShame], [K0, shotDifferent], [L0, shotPowerful], [M0, shotBorn], [N0, shotDice], [O0, shotSabha], [P0, shotBound], [Q0, shotExile], [R0, shotSons],
    [S0, shotQueen], [T0, shotTruth], [U0, shotSupport], [V0, shotSide], [W0, shotInspire], [X0, shotGym], [Y0, shotParty], [Z0, shotKiss], [AA0, shotAsk], [CARD, shotCard]]);
})();
