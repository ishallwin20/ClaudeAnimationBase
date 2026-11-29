// slip.js: "FIRST TIME?" Kumbhakarna and the tongue slip (ad 123, Painted, ~83 s, Bangers captions, SFX + score, no
// voice). Idea by Shivangi Singh. A neta's tongue slips at his big rally ("I will fill every POCKET… POTHOLE!"); the
// bored ghost of Kumbhakarna floats up: "First time?", and tells how Saraswati turned his INDRASANA into NIDRASANA
// (Valmiki, Uttara 10; the popular wordplay; six months asleep, Yuddha 61). Moral: take a moment, think, then speak.
// STORYBOARD.md has the plan and the sources; sets and props are in slip_props.js. All times are video time (t);
// tools/slip_sfx.mjs uses the same constants.
(() => {
  // ---- time constants (keep in sync with STORYBOARD.md and tools/slip_sfx.mjs)
  const B0 = 3.2, VOTE = 3.4, POCKET = 5.2;
  const C0 = 8.0, DROP = 8.4;
  const D0 = 10.6, POTH = 10.8, TOSS = 13.2, SPLAT = 13.8;
  const E0 = 15.0;
  const F0 = 19.6, MIST = 20.0, APPEAR = 20.4, SOLID = 21.8, FIRST = 21.7, SCOFF = 22.7, TURN = 23.0, JUMP = 23.3;
  const G0 = 24.4, GYAWN = 24.5, NAME = 25.0, SLIPPED = 27.4;
  const H0 = 31.0;
  const I0 = 35.4, LAND = 36.8, BLESS = 37.2;
  const J0 = 39.8, BUBBLE = 41.6;
  const K0 = 44.6, HEARS = 45.5, HUG = 46.4;
  const L0 = 49.0, PLUCK = 50.4, NOTE = 51.0;
  const M0 = 54.0, GULP = 54.6, WORD = 55.3, WIGGLE = 56.0, HOP = 56.5, HOPE = 57.6, BEDLINE = 58.0, REAL = 58.3;
  const N0 = 60.0, TATHA = 60.2, BEDIN = 62.0, NYAWN = 62.6, FALL = 63.6, FALLE = 64.2, SLEPT = 62.8;
  const O0 = 66.0;
  const P0 = 71.0, PYAWN = 71.3, FADE0 = 72.3, FADE1 = 73.7, BLINK = 73.9, BULB = 74.1, ZIP = 74.5;
  const Q0 = 75.0, PEEK = 76.8, CARD = 79.4;
  const CARDC = hsCardTimes(CARD);

  const GOLDC = '#F5C542', LAV = '#C8B8FF';
  const popk = (t, t0, k = 4) => backOut(clamp((t - t0) * k));
  const wipeIn = (lt, cols) => { if (lt < .3) { flushLetters(); brushWipe(.5 + lt / .6, cols); } };
  const wipeOut = (lt, dur, cols) => { if (lt > dur - .3) { flushLetters(); brushWipe((lt - (dur - .3)) / .6, cols); } };
  const talk = (t, a, b, rest = 'grin', open = 'O') => (t > a && t < b && Math.sin((t - a) * 19) > -.2) ? open : rest;
  const kick = (t, t0) => t > t0 ? .05 * Math.exp(-(t - t0) * 6) * Math.cos((t - t0) * 20) : 0;
  const yawnK = (t, t0, d = 1.2) => t < t0 || t > t0 + d ? 0 : Math.min(easeOut(clamp((t - t0) / .35)), 1 - easeIn(clamp((t - (t0 + d - .3)) / .3)));
  const DUSKW = ['#C8607A', '#4E3E7E'], BLUEW = ['#22284E', '#5A5A8E'], OLDW = ['#8E5A2E', '#3A2418'], GOLDW = ['#F5C542', '#FFF0C8'];

  // ---- the cast's fixed options
  const NT = { boilKey: 'neta', seed: 3 };
  const KG = { boilKey: 'kghost', seed: 5, ghost: 1 };
  const KR = { boilKey: 'kumbha', seed: 5 };
  const netaAt = (x, y, u, o) => neta(x, y, u, { ...NT, ...o });
  const headTop = (x, y, u, o = {}) => { const h = netaHead(x, y, u, o); return [h[0] - 20, h[1] - 2.3 * u]; };
  const splatOn = (p, r, key, k = 1) => tomato(p[0], p[1], r, key, k);   // the tomato, burst on his bald dome

  // ---- every caption: [text, y, t0, life, size, colour]
  const two = (a, b, t0, life, sa = 72, sb = 76, gold = 1) => [[a, 470, t0 + .1, life - .1, sa, gold === 0 ? GOLDC : undefined], [b, 470 + (sa + sb) * .68, t0 + .35, life - .35, sb, gold === 1 ? GOLDC : undefined]];
  const CAPS = [
    ['HE HAD ONE SPEECH', 480, -1, B0 + .9, 82], ['TO WIN THE ELECTION.', 586, -1, B0 + .9, 96, GOLDC],
    ['"VOTE FOR ME, AND I WILL FILL…', 470, VOTE, C0 - VOTE - .1, 62], ['EVERY POCKET!"', 572, POCKET, C0 - POCKET - .1, 112, GOLDC],
    ['"I MEAN POTHOLES!', 476, POTH, E0 - POTH - .1, 84], ['EVERY POTHOLE!!"', 586, POTH + .6, E0 - POTH - .7, 104, GOLDC],
    ...two('HE BEGGED. THEY LEFT.', '"IT WAS ONE WORD!!"', E0, 4.5, 84, 84, -1),
    ['"FIRST TIME?"', 500, FIRST, G0 - FIRST - .05, 124, GOLDC],
    ['KUMBHAKARNA.', 492, NAME, SLIPPED - NAME - .2, 118, GOLDC], ["RAVANA'S BROTHER", 590, NAME + .5, SLIPPED - NAME - .7, 52],
    ...two('MY TONGUE SLIPPED TOO.', 'IT COST ME A THRONE.', SLIPPED, H0 - SLIPPED, 80, 88),
    ...two('I DID TAPAS FOR', '10,000 YEARS.', H0, I0 - H0, 80, 110),
    ...two('BRAHMA HIMSELF CAME:', '"ASK FOR ANY BOON."', I0, J0 - I0, 80, 92),
    ...two('I WAS GOING TO ASK FOR', "INDRASANA: INDRA'S THRONE.", J0, K0 - J0, 74, 76),
    ['INDRA AND THE DEVAS', 480, K0 + .1, L0 - K0 - .1, 86], ['PANICKED.', 586, HEARS + .2, L0 - HEARS - .2, 120, GOLDC],
    ...two('SO SARASWATI, GODDESS OF SPEECH…', 'SAT ON MY TONGUE.', L0, M0 - L0, 58, 96),
    ['I OPENED MY MOUTH TO SAY…', 470, M0 + .1, N0 - M0 - .1, 70],
    ['A BED. TO SLEEP ON.', 870, BEDLINE, N0 - BEDLINE, 64],
    ['"TATHASTU!"', 520, TATHA, SLEPT - TATHA - .1, 130, GOLDC],
    ...two('AND I SLEPT…', 'SIX MONTHS AT A TIME.', SLEPT, O0 - SLEPT, 84, 88),
    ...two('SO BEFORE YOU SPEAK…', 'TAKE A MOMENT. THINK.', O0, P0 - O0 + .4, 80, 92),
    ['WHEN DID YOUR TONGUE SLIP', 466, Q0 + .1, CARD - Q0 - .1, 72], ['AT THE WORST MOMENT?', 562, Q0 + .4, CARD - Q0 - .4, 92, GOLDC], ['COMMENT BELOW', 652, Q0 + 1.4, CARD - Q0 - 1.4, 48],
  ];
  const caps = t => {
    if (t < D0) lflTag('KUMBHAKARNA', 1 - seg(t, D0 - .6, D0), 316, 1410, 1.15);   // the series mark, from frame 0 through the opening
    for (const [txt, y, t0, life, size, color] of CAPS) caption(txt, y, t - t0, { life, size, color });
  };

  // ================= A · the hook: the neta at the podium =================
  const NX = 540, NY = 1640, NU = 30, POD = [540, 1370, 430];
  function crowdFront(t, key, mood = 'cheer', flag = 1) {
    const P = [[60, 1760, 62, 0], [250, 1800, 66, 1], [470, 1770, 60, 2], [700, 1810, 68, 3], [920, 1770, 62, 4], [1060, 1830, 64, 5]];
    for (const [x, y, s, i] of P) crowdPerson(x, y + Math.abs(Math.sin(t * 5 + i)) * -14 * (mood === 'cheer'), s, { back: true, hair: i % 3 ? '#2A2020' : '#4A3A34', shirt: CROWD_SHIRT[i], cap: i === 3 ? '#FFF8EC' : null, flag: i % 2 ? flag * (.6 + .4 * Math.abs(Math.sin(t * 4 + i))) : 0 }, key + i);
  }
  function netaPodium(t, o, key = 'pod') {
    netaAt(NX, NY, NU, o);
    return podium(...POD, key);
  }
  function shotHook(t, lt, dur) {
    camBegin(540, 1260, 1.14 + .015 * lt);
    stageSet(t, 'stA');
    netaPodium(t, { eyes: 'happy', mouth: 'laugh', mouthK: .7 + .3 * Math.sin(t * 8), handR: [5.6, -19.6 + Math.sin(t * 6) * .4], handL: [-4.6, -9.6], dy: -Math.abs(Math.sin(t * 4)) * .3 });
    crowdFront(t, 'cA');
    camEnd();
    caps(t);
    wipeOut(lt, dur, DUSKW);
  }
  // ================= B · "I will fill every POCKET!" =================
  function shotPocket(t, lt, dur) {
    const z = 1.45 + .03 * lt + kick(t, POCKET);
    camBegin(540, 1120, z);
    stageSet(t, 'stB');
    const pr = t > POCKET;
    netaPodium(t, { eyes: pr ? 'happy' : 'normal', mouth: pr ? (t < POCKET + .8 ? 'laugh' : 'grin') : talk(t, VOTE, POCKET, 'grin', 'O'), mouthK: 1,
      lookX: .1, handR: pr ? [5.6, -19.8] : [4.4, -12.6 + Math.sin(t * 7) * .8], handL: [-4.6, -9.6], puff: pr ? 1 : 0,
      sq: pr ? -.04 * Math.exp(-(t - POCKET) * 4) : 0, emote: pr && t > POCKET + .3 ? 'spark' : null, emoteK: popk(t, POCKET + .3), emoteAge: t - POCKET });
    camEnd();
    caps(t);
    wipeIn(lt, DUSKW);
  }
  // ================= C · the crowd goes silent =================
  function shotCrowd(t, lt, dur) {
    camBegin(540, 1180, 1.05 + .02 * lt);
    rallySky('skyC');
    bunting(-40, 520, 1120, 560, 60, 16, 'bC', 2);
    const rows = [[1000, 40, 7, 0], [1210, 50, 6, 10], [1440, 62, 5, 20]];
    const fk = 1 - easeIn(clamp((t - DROP) / 1.0));
    for (const [y, s, n, o] of rows) for (let i = 0; i < n; i++) {
      const x = 540 + (i - (n - 1) / 2) * (1000 / n) + (o % 20 ? 30 : 0), id = o + i;
      const mood = t < DROP ? 'cheer' : id === 12 ? 'side' : (id % 4 === 1 ? 'frown' : 'flat');
      crowdPerson(x, y, s, { skin: CROWD_SKIN[id % 6], hair: id % 5 === 2 ? '#8A8486' : '#2A2020', bald: id === 12, shirt: CROWD_SHIRT[id % 8], cap: id % 7 === 3 ? '#FFF8EC' : null, dupatta: id % 6 === 4 ? '#E0406E' : null,
        mood, look: id === 12 ? -1 : 0, flag: id % 3 === 0 ? fk : 0, bob: t < DROP ? -Math.abs(Math.sin(t * 6 + id)) * 10 : 0 }, 'cc' + id);
    }
    camEnd();
    caps(t);
  }
  // ================= D · "I MEAN POTHOLES!" and the tomato =================
  function shotPanic(t, lt, dur) {
    camBegin(540, 1120, 1.45 + .02 * lt + kick(t, SPLAT));
    stageSet(t, 'stB');
    const w = Math.sin(t * 14), o = { eyes: 'scared', mouth: talk(t, POTH, 12.6, 'wobble', 'roar'), mouthK: .8, sweat: frac(t * 1.5), shake: .6, brows: .8,
      handL: [-3.2 + w * 1.2, -16.5 + Math.cos(t * 14) * .8], handR: [3.2 - w * 1.2, -16.8 - Math.cos(t * 14) * .8] };
    netaPodium(t, o);
    const hd = netaHead(NX, NY, NU, o), tp = [hd[0] - 20, hd[1] - 2.3 * NU];
    if (t > TOSS && t < SPLAT) { const k = (t - TOSS) / (SPLAT - TOSS), p = arcPt([-60, 1900], tp, -500, k); tomato(p[0], p[1], 30, 'tD', 0); }
    if (t >= SPLAT) splatOn(tp, 30, 'tD', clamp((t - SPLAT) * 6));
    camEnd();
    if (t >= SPLAT) sfx('SPLAT!', 760, 1000, 90, '#E0402E', t - SPLAT, { life: 1.0 });
    caps(t);
    wipeOut(lt, dur, DUSKW);
  }
  // ================= E · he begs, they leave =================
  function shotBeg(t, lt, dur) {
    camBegin(540, 1180, 1.0 - .01 * lt);
    stageSet(t, 'stE', clamp(lt / dur) * .3);
    netaPodium(t, { eyes: 'scared', mouth: talk(t, E0 + .5, E0 + 2.6, 'wobble', 'roar'), mouthK: .6, sweat: frac(t), pray: 1, handL: [-1.0, -15.2], handR: [1.0, -15.2], brows: .9, dy: Math.sin(t * 9) * .15 });
    splatOn(headTop(NX, NY, NU), 30, 'tE');   // still on his head
    const P = [[90, 1760, 62], [300, 1800, 66], [520, 1770, 60], [740, 1810, 68], [960, 1770, 62]];
    P.forEach(([x, y, s], i) => { const dir = x < 540 ? -1 : 1, go = easeIn(clamp((lt - .3 - i * .25) / 3.2)); crowdPerson(x + dir * go * 700, y - Math.abs(Math.sin(t * 7 + i)) * 12, s, { back: true, hair: '#2A2020', shirt: CROWD_SHIRT[i + 2], cap: i === 3 ? '#FFF8EC' : null }, 'cE' + i); });
    camEnd();
    for (let i = 0; i < 2; i++) sfx(i ? 'BOOO!' : 'BOO!', i ? 820 : 230, i ? 1320 : 1240, 70, '#FFF5E2', t - (E0 + .6 + i * 1.1), { life: 1.2 });
    caps(t);
    wipeIn(lt, DUSKW);
    wipeOut(lt, dur, BLUEW);
  }
  // ================= F · the empty ground: "FIRST TIME?" =================
  const FX = 330, GX = 770, GY = 2120, GU = 48;
  function emptyGround(t, key) {
    stageSet(t, key, 1);
    chair(140, 1760, 120, key + 'c1', -1.4); chair(960, 1730, 110, key + 'c2', .2); chair(820, 1800, 120, key + 'c3', 1.5);
    tomato(260, 1800, 22, key + 'tm');
  }
  const ghostA = t => t < APPEAR ? 0 : .78 * easeOut(clamp((t - APPEAR) / (SOLID - APPEAR)));
  function shotFirst(t, lt, dur) {
    camBegin(540, 1180, .92 + .015 * lt);
    emptyGround(t, 'eF');
    mistSwirl(GX, GY - 14 * GU, 360, t - MIST, 'mF');
    const sc = t > SCOFF && t < SCOFF + 1.0;
    ghostLayer(ghostA(t), () => kumbhakarna(GX, GY, GU, { ...KG, eyes: 'bored', lid: .6, mouth: t > FIRST && t < SCOFF ? talk(t, FIRST + .05, SCOFF - .1, 'flat', 'O') : sc ? 'smirk' : 'flat',
      handL: [1.4, -12.4], handR: [-1.4, -12.0], bendL: 1, bendR: 1, lookX: -.8, hx: -.3 + (sc ? Math.sin((t - SCOFF) * 18) * .15 : 0), htilt: sc ? .08 : 0 }));
    if (sc) { const hd = kmbHead(GX, GY, GU, { ...KG, hx: -.3 }); poof(hd[0] - 40, hd[1] + 40, 50, (t - SCOFF) / .7, 'scoff', ['#DDEEF6', '#B8D8E8']); }
    const jumped = t > JUMP, tk = take(t, JUMP, 1.2);
    netaAt(FX, 1660, 30, { eyes: jumped ? 'scared' : t > TURN ? 'wide' : 'sad', mouth: jumped ? 'O' : 'frown', hx: t > TURN ? .7 : -.2, lookX: t > TURN ? 1 : -.4, lookY: t > TURN ? -.5 : .4,
      handL: [-4.2, -9.4], handR: [4.2, -9.4], dy: (jumped ? -Math.sin(Math.PI * clamp((t - JUMP) / .45)) * 1.6 : 0) + tk.dy, sq: tk.sq, sweat: jumped ? frac(t * 2) : 0, gloom: jumped ? 0 : .4,
      emote: jumped ? '!!' : null, emoteK: popk(t, JUMP, 6), emoteAge: t - JUMP, shake: jumped ? .5 : 0 });
    splatOn(headTop(FX, 1660, 30), 30, 'tF');
    camEnd();
    caps(t);
    wipeIn(lt, BLUEW);
  }
  // ================= G · the ghost, close: KUMBHAKARNA =================
  function shotName(t, lt, dur) {
    camBegin(540, 1180, 1.0);
    rallySky('skyG', 1);
    boilSeed('glowG'); glow(540, 1150, 600, '#7EB8FF', .35);
    const yk = yawnK(t, GYAWN, 1.3), lean = t > SLIPPED ? .8 * easeOut(clamp((t - SLIPPED) / .6)) : 0;
    ghostLayer(.8, () => kumbhakarna(540, 2020, 46, { ...KG, eyes: yk > .3 ? 'closed' : 'bored', lid: .6, mouth: yk > .05 ? 'yawn' : talk(t, SLIPPED + .1, SLIPPED + 2.4, 'flat', 'O'), mouthK: yk,
      handL: yk > .05 ? [-1.6, -16.4] : [-4.6, -10.4], handR: t > SLIPPED ? [5.2, -18.6] : [4.6, -10.4], nod: lean * .4, htilt: yk * -.06, lookX: 0 }));
    camEnd();
    caps(t);
    wipeOut(lt, dur, OLDW);
  }
  // ================= H · flashback: tapas in a ring of fire =================
  const old = (lt, dur, k = 1) => flashEdge(k * Math.min(clamp(lt / .5), 1), 'fe');
  function shotTapas(t, lt, dur) {
    camBegin(540, 1250, 1.0 + .02 * lt);
    forestDusk('fdH', 1800);
    boilSeed('sunH');   // days passing: sun and moon whip across the sky
    for (let i = 0; i < 2; i++) { const ph = frac(lt * .7 + i * .5), x = -100 + ph * 1280, y = 900 - Math.sin(ph * Math.PI) * 220; paint(ellPts(x, y, 46, 46, 18), { wash: i ? '#F4F0E0' : '#FFC04A', ink: null }); }
    fireRing(540, 1800, 370, 90, 220, 'frH', 'back');
    kumbhakarna(540, 1800, 32, { ...KR, tapas: 1, eyes: 'closed', mouth: 'flat', dy: Math.sin(t * 1.4) * .08 });
    fireRing(540, 1800, 370, 90, 220, 'frH', 'front');
    camEnd();
    old(lt, dur);
    caps(t);
    wipeIn(lt, OLDW);
  }
  // ================= I · Brahma comes =================
  function shotBrahma(t, lt, dur) {
    camBegin(540, 1200, 1.0);
    forestDusk('fdI');
    heavenSky(t, clamp(lt / 1.2), 'hvI');
    const y = lerp(1000, 1500, easeOut(clamp((t - I0) / (LAND - I0)))), bl = easeOut(clamp((t - BLESS) / .5));
    brahma(540, y, 30, { boilKey: 'br', eyes: 'closed', mouth: 'smile', bless: bl });
    camEnd();
    old(lt, dur);
    caps(t);
  }
  // ================= J · "Indrasana!": the greedy grin =================
  function shotGreed(t, lt, dur) {
    camBegin(540, 1250, 1.0 + .03 * lt);
    forestDusk('fdJ');
    fireRing(640, 2000, 420, 90, 140, 'frJ', 'back', .8);
    const rub = Math.sin(t * 16) * .5;
    const o = { ...KR, eyes: t > BUBBLE ? 'happy' : 'normal', mouth: 'grin', handL: [-.9 + rub, -13.4], handR: [.9 + rub, -13.6], fistL: false, fistR: false, lookX: -.6, lookY: -.6, hx: -.2, brows: -.4 };
    kumbhakarna(640, 2000, 40, o);
    const hd = kmbHead(640, 2000, 40, o);
    thoughtThrone(260, 1060, 320, clamp((t - BUBBLE) * 3), [hd[0] - 120, hd[1] - 120], 'ttJ');
    camEnd();
    old(lt, dur);
    caps(t);
  }
  // ================= K · Indra panics =================
  function shotIndra(t, lt, dur) {
    const z = 1.0 + .02 * lt + kick(t, HUG);
    camBegin(540, 1200, z);
    swarga('swK');
    throne(540, 1470, 560, 'thK');
    const hear = t > HEARS, hug = t > HUG;
    indra(540, 1450, 60, { boilKey: 'ind', eyes: hear ? 'wide' : 'happy', mouth: hear ? (hug ? 'shout' : 'O') : 'smile', sweat: hear ? 1 : 0, brows: hear ? 1 : 0, tint: hug ? '#F6E0D0' : null, tintK: .4,
      handL: hug ? [-3.6, -.8 + Math.sin(t * 30) * .1] : undefined, handR: hug ? [3.6, -.8 - Math.sin(t * 30) * .1] : undefined, vajra: hug ? 0 : 1, lean: hug ? Math.sin(t * 30) * .02 : 0 });
    camEnd();
    old(lt, dur);
    caps(t);
  }
  // ================= L · Saraswati =================
  function shotSaraswati(t, lt, dur) {
    camBegin(540, 1200, 1.0 + .02 * lt);
    swarga('swL');
    cloudPuff(540, 1920, 480, 'clL', 255, SL.cloud, SL.cloudDk);
    const pl = t > PLUCK && t < NOTE + .4 ? 1 : 0;
    saraswati(540, 1880, 40, { boilKey: 'srs', eyes: t > PLUCK - .6 && t < PLUCK ? 'wink' : 'closed', mouth: 'smile', pluck: pl, notes: pl, htilt: .06 * Math.sin(t * 1.2) });
    if (t > NOTE) { const k = clamp((t - NOTE) / 1.2), st = saraswatiStrings(540, 1880, 40, {}), p = arcPt(st, [1300, 2300], -300, easeIn(k)); goldNote(p[0], p[1], 30 + 40 * k, 'gnL', k * 2); }
    camEnd();
    old(lt, dur);
    caps(t);
  }
  // ================= M · INDRASANA → NIDRASANA =================
  function shotWord(t, lt, dur) {
    camBegin(540, 1300, 1.0 + .02 * lt + kick(t, HOPE));
    forestDusk('fdM');
    fireRing(540, 2250, 460, 90, 140, 'frM', 'back', .7);
    const real = t > REAL, swirl = t > GULP && t < GULP + .5;
    const o = { ...KR, eyes: swirl ? 'swirl' : real ? 'wide' : 'happy', mouth: real ? 'O' : t > WORD - .3 ? talk(t, WORD - .3, HOPE, 'laugh', 'roar') : t > M0 + .2 ? 'laugh' : 'grin', mouthK: 1,
      handL: real ? [-3.7, -17.0] : [-5.4, -18.6], handR: real ? [3.7, -17.0] : [5.4, -18.6], sweat: real ? frac(t * 1.5) : 0, brows: real ? .9 : -.2, fistL: !real, fistR: !real };
    kumbhakarna(540, 2250, 42, o);
    if (t > M0 && t < GULP) { const mo = kmbMouth(540, 2250, 42, o), k = (t - M0) / (GULP - M0), p = arcPt([1100, 600], mo, -200, easeIn(k)); goldNote(p[0], p[1], 34 * (1 - k * .5), 'gnM', 1 - k); }
    if (t > GULP && t < GULP + .4) { boilSeed('gulpM'); const mo = kmbMouth(540, 2250, 42, o); glow(mo[0], mo[1], 180, '#FFE27A', .8 * (1 - (t - GULP) / .4)); }
    camEnd();
    if (t > WORD) {
      const k = clamp((t - HOP) / (HOPE - HOP)), sw = k >= 1;
      hopWord('INDRASANA', 500, 760, 120, GOLDC, k, [1, 0, 2, 3, 4, 5, 6, 7, 8],
        { pop: (t - WORD) * 5, shake: t > WIGGLE && t < HOP ? 1 : 0, colOf: (i, kk) => kk > .5 && i < 2 ? LAV : kk >= 1 ? LAV : GOLDC, rot: -.02 + (sw ? Math.sin((t - HOPE) * 20) * .02 * Math.exp(-(t - HOPE) * 3) : 0) });
    }
    old(lt, dur);
    caps(t);
  }
  // ================= N · "TATHASTU!" and the bed =================
  function shotBed(t, lt, dur) {
    if (t < BEDIN) {   // Brahma blesses, close
      camBegin(540, 1250, 1.5 + .03 * lt);
      forestDusk('fdN'); heavenSky(t, 1, 'hvN');
      brahma(540, 1560, 30, { boilKey: 'brN', eyes: 'happy', mouth: talk(t, TATHA, TATHA + .9, 'smile', 'open'), bless: 1 });
      camEnd();
      if (t > TATHA) { boilSeed('blessN'); sparkleBurst(640, 900, 160, (t - TATHA - .1) / 1.2, 'sbN', 10); }
    } else {
      camBegin(540, 1250, 1.0 + .01 * (t - BEDIN));
      forestDusk('fdN2');
      fireRing(540, 1760, 470, 80, 100, 'frN', 'back', .6);
      const bx = lerp(1500, 470, easeOut(clamp((t - BEDIN) / .6))), BY = 1760, BS = 900, top = BY - BS * .36;
      goldBed(bx, BY, BS, 'bedN');
      const fk = easeIn(clamp((t - FALL) / (FALLE - FALL))), yk = yawnK(t, NYAWN, 1.0), land = t > FALLE;
      const KX = 900, ky = lerp(BY, top - 4.6 * 30, fk), rot = -Math.PI / 2 * fk + (land ? Math.sin((t - FALLE) * 14) * .03 * Math.exp(-(t - FALLE) * 4) : 0);
      kumbhakarna(KX, ky, 30, { ...KR, eyes: land || yk > .3 ? 'closed' : 'bored', lid: lerp(.5, .9, clamp((t - BEDIN) / 1.4)), mouth: yk > .05 ? 'yawn' : land ? 'smirk' : 'flat', mouthK: yk, rot, noShadow: fk > .1,
        handL: yk > .05 ? [-1.6, -16.2] : [-4.6, -10.2] });
      if (land) {
        const hd = kmbHead(KX, ky, 30, { ...KR, rot: -Math.PI / 2 });
        const a = (t - FALLE) % 1.6, bub = Math.sin(Math.PI * clamp(a / 1.4));
        boilSeed('snoreN'); paint(ellPts(hd[0] + 10, hd[1] - 40 - bub * 30, 16 + bub * 40, 16 + bub * 40, 18), { wash: '#DDEEFA', washOp: 200, ink: SL.ink, sw: .8 });
        emote('zzz', hd[0] + 120, hd[1] - 200, 50, 1, t - FALLE);
      }
      camEnd();
    }
    old(lt, dur);
    caps(t);
    wipeOut(lt, dur, BLUEW);
  }
  // ================= O · back: "Take a moment. Think." =================
  function shotMoral(t, lt, dur) {
    camBegin(540, 1180, .95 + .015 * lt);
    emptyGround(t, 'eO');
    const lean = easeOut(clamp((t - O0 - .2) / .8));
    ghostLayer(.78, () => kumbhakarna(GX, GY, GU, { ...KG, eyes: 'bored', lid: .45, mouth: talk(t, O0 + .3, O0 + 2.2, 'flat', 'O'), lean: -1.2 * lean, hx: -.5 * lean, lookX: -1, lookY: .4,
      handL: [-4.6, -10.4], handR: t > O0 + 1.6 ? [5.0, -19.6] : [4.6, -10.4], nod: Math.sin(t * 3) * .1 }));
    netaAt(FX, 1660, 30, { eyes: 'wide', mouth: 'flat', hx: .6, lookX: 1, lookY: -.6, handL: [-4.2, -9.4], handR: [4.2, -9.4], sweat: frac(t) * .8 });
    splatOn(headTop(FX, 1660, 30), 30, 'tO');
    camEnd();
    caps(t);
    wipeIn(lt, BLUEW);
  }
  // ================= P · he yawns and fades; the neta zips his lips =================
  function shotFade(t, lt, dur) {
    camBegin(520, 1240, 1.1 + .02 * lt);
    emptyGround(t, 'eO');
    const yk = yawnK(t, PYAWN, 1.1), a = .78 * (1 - easeIn(clamp((t - FADE0) / (FADE1 - FADE0))));
    mistSwirl(GX, GY - 14 * GU, 340, t - FADE0 + .3, 'mP');
    ghostLayer(a, () => kumbhakarna(GX, GY - (t > FADE0 ? (t - FADE0) * 60 : 0), GU, { ...KG, eyes: yk > .3 ? 'closed' : 'bored', lid: .7, mouth: yk > .05 ? 'yawn' : 'smirk', mouthK: yk, handL: yk > .05 ? [-1.6, -16.2] : [-4.6, -10.4], lookX: -1, hx: -.3 }));
    if (t > FADE1 - .4) emote('zzz', GX + 60, GY - 26 * GU - (t - FADE1) * 80, 50, clamp(1 - (t - FADE1) / 1.2), t);
    const zip = t > ZIP;
    netaAt(FX, 1660, 30, { eyes: t > BLINK && t < BLINK + .15 ? 'closed' : 'wide', mouth: zip ? 'flat' : 'O', mouthK: .6, hx: zip ? 0 : .6, lookX: zip ? 0 : 1, lookY: zip ? 0 : -.5,
      handL: [-4.2, -9.4], handR: zip ? [.2, -16.4] : [4.2, -9.4], emote: t > BULB ? 'bulb' : null, emoteK: popk(t, BULB, 6), emoteAge: t - BULB });
    if (zip) { const mo = netaMouth(FX, 1660, 30, {}); boilSeed('zipP'); const k = clamp((t - ZIP) / .3); inkLine([[mo[0] - 40, mo[1]], [mo[0] - 40 + 80 * k, mo[1]]], 3, SL.ink, 'ink', 0); for (let i = 0; i < 5 * k; i++) inkLine([[mo[0] - 34 + i * 16, mo[1] - 7], [mo[0] - 34 + i * 16, mo[1] + 7]], 1.4, SL.ink, 'inkfine', 0); }
    splatOn(headTop(FX, 1660, 30), 30, 'tP');
    camEnd();
    caps(t);
    wipeOut(lt, dur, BLUEW);
  }
  // ================= Q · the ask =================
  function shotAsk(t, lt, dur) {
    camBegin(540, 1240, 1.4);
    stageSet(t, 'stQ', 1);
    if (t > PEEK) {   // the ghost peeks in from the right edge, bored
      const k = easeOut(clamp((t - PEEK) / .6));
      ghostLayer(.7, () => kumbhakarna(1260 - 420 * k, 1900, 34, { ...KG, eyes: 'bored', lid: .6, mouth: 'smirk', lookX: -1, hx: -.6, htilt: -.12 }));
    }
    netaPodium(t, { eyes: 'happy', mouth: 'wobble', sweat: frac(t), handR: [3.6, -20.6], handL: [-4.6, -9.6], blush: .6, lookX: 0 });
    splatOn(headTop(NX, NY, NU), 30, 'tQ');
    camEnd();
    caps(t);
    wipeIn(lt, BLUEW);
  }
  function shotCard(t, lt, dur) { hsCard(t, CARDC); }

  shots([[0, shotHook], [B0, shotPocket], [C0, shotCrowd], [D0, shotPanic], [E0, shotBeg], [F0, shotFirst], [G0, shotName], [H0, shotTapas],
    [I0, shotBrahma], [J0, shotGreed], [K0, shotIndra], [L0, shotSaraswati], [M0, shotWord], [N0, shotBed], [O0, shotMoral], [P0, shotFade], [Q0, shotAsk], [CARD, shotCard]]);
})();
