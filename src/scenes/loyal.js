// loyal.js: "Loyal… or used?" (ad 124, Painted, ~91 s, Bangers captions, OG-style SFX with a tanpura only under the
// flashback and the moral, no voice). LESSONS FROM LEGEND, Episode 2: Karna. Idea by Shivangi Singh. Megha, an
// overworked, underpaid office worker, is handed another pile at night ("Good job, Megha!"); the lamp on her desk
// becomes a ball of sunlight and Karna, Surya's son, stands there: "You're confusing exploitation for loyalty." He tells
// his own story: the tournament, Duryodhana's crown and friendship, Krishna's truth, his mother, Kurukshetra
// (Mahabharata: Adi, Udyoga, Karna Parva; STORYBOARD.md has the verses). She leaves for a job that values her.
// Moral: honour those who stood by you without surrendering your life to them. Sets and props in loyal_props.js;
// tools/loyal_sfx.mjs uses the same time constants.
(() => {
  // ---- time constants (keep in sync with STORYBOARD.md and tools/loyal_sfx.mjs)
  const B0 = 3.2, WALKIN = 3.4, STOP = 4.3, LIFT = 4.45, DROP = 4.95, THUMB = 5.3;
  const C0 = 7.2;
  const D0 = 10.2, SWITCH = 12.9, EXIT0 = 13.1;
  const E0 = 13.8, BUB1 = 15.0, BUB2 = 15.7;
  const F0 = 18.2, FLK1 = 18.7, FLK2 = 19.1, BALL = 19.5, FLASH = 20.8, NAME = 21.1;
  const G0 = 23.6;
  const H0 = 28.2;
  const I0 = 32.4;
  const J0 = 36.4, ASK = 37.0, HANG = 38.4;
  const K0 = 41.0, CROWN = 42.6, CROWNED = 43.2;
  const L0 = 45.6, EMBRACE = 47.6;
  const N0 = 50.0, TRUTH = 51.0;
  const O0 = 54.6, TURN = 56.8;
  const Q0 = 59.2, LOOKUP = 60.6, ARROW = 61.0, QFLASH = 61.2, RISE = 61.5;
  const R0 = 64.0;
  const S0 = 68.4, BULB = 71.4;
  const T0 = 72.8, PLACE = 73.5, NEWJOB = 75.0;
  const V0 = 78.2, WINK = 81.4;
  const W0 = 83.2, CARD = 87.0;
  const CARDC = hsCardTimes(CARD);

  const GOLDC = '#F5C542';
  const popk = (t, t0, k = 4) => backOut(clamp((t - t0) * k));
  const wipeIn = (lt, cols) => { if (lt < .3) { flushLetters(); brushWipe(.5 + lt / .6, cols); } };
  const wipeOut = (lt, dur, cols) => { if (lt > dur - .3) { flushLetters(); brushWipe((lt - (dur - .3)) / .6, cols); } };
  const talk = (t, a, b, rest = 'smile', open = 'open') => (t > a && t < b && Math.sin((t - a) * 17) > -.2) ? open : rest;
  const kick = (t, t0) => t > t0 ? .05 * Math.exp(-(t - t0) * 6) * Math.cos((t - t0) * 20) : 0;
  const NIGHTW = ['#1C2238', '#2E3E62'], SUNW = ['#F5C542', '#FFE8A8'], OLDW = ['#8E5A2E', '#3A2418'], DAYW = ['#2E5F5A', '#9ED2C8'];
  const old = (lt) => flashEdge(Math.min(clamp(lt / .5), 1), 'fe');

  // ---- the cast's fixed options
  const MX = 540, MY = 2100, MU = 34;   // Megha seated at her desk
  const MG = { boilKey: 'meg', seed: 2, sit: true, specs: true };
  const NIGHTMG = { ...MG, eyes: 'tired', bags: 1, messy: .9, slump: .3 };
  const KA = { boilKey: 'karna', seed: 4 };
  const BS = { boilKey: 'boss', seed: 3 };
  const meg = o => megha(MX, MY, MU, { ...MG, ...o });

  // ---- every caption: [text, y, t0, life, size, colour]
  const two = (a, b, t0, life, sa = 72, sb = 76, gold = 1) => [[a, 470, t0 + .1, life - .1, sa, gold === 0 ? GOLDC : undefined], [b, 470 + (sa + sb) * .68, t0 + .35, life - .35, sb, gold === 1 ? GOLDC : undefined]];
  const CAPS = [
    ['OVERWORKED. UNDERPAID.', 480, -1, B0 + .9, 84], ['AND STILL "LOYAL."', 592, -1, B0 + .9, 100, GOLDC],
    ['"GOOD JOB, MEGHA!"', 500, DROP + .15, C0 - DROP - .25, 108, GOLDC],
    ['"BUT SIR, I ALREADY HAVE—"', 490, C0 + .3, D0 - C0 - .35, 70],
    ...two('"SEE YOU TOMORROW', 'WITH THE REPORT!"', D0, E0 - D0, 80, 84),
    ...two("SHE KNEW IT WASN'T FAIR.", 'BUT LEAVING FELT… DISLOYAL.', E0, F0 - E0, 76, 72),
    ['KARNA.', 500, NAME, G0 - NAME - .1, 140, GOLDC], ['SON OF SURYA, THE SUN GOD', 606, NAME + .5, G0 - NAME - .6, 52],
    ...two('"YOU\'RE CONFUSING', 'EXPLOITATION FOR LOYALTY."', G0, H0 - G0, 84, 76),
    ...two('"THEY BELIEVED IN ME WHEN', 'I HAD NO EXPERIENCE!"', H0, I0 - H0, 72, 80, -1),
    ...two('"I KNOW. I WAS LOYAL TOO…', 'TO THE ONE WHO STOOD BY ME."', I0, J0 - I0, 72, 70),
    ...two('AT A ROYAL TOURNAMENT, THEY ASKED:', '"WHO IS YOUR FATHER?"', J0, K0 - J0, 58, 86),
    ...two('DURYODHANA STOOD UP FOR ME.', 'HE MADE ME KING OF ANGA.', K0, L0 - K0, 72, 76, 0),
    ...two('"WHAT CAN I GIVE YOU IN RETURN?"', '"ONLY YOUR FRIENDSHIP."', L0, N0 - L0, 62, 86),
    ...two("KRISHNA TOLD ME I WAS KUNTI'S SON.", 'I KNEW THEIR SIDE WOULD WIN.', N0, O0 - N0, 62, 72),
    ...two('MY MOTHER CAME FOR ME TOO.', 'I STILL CHOSE DURYODHANA.', O0, Q0 - O0, 74, 78),
    ...two('I DIED AT KURUKSHETRA,', 'FIGHTING HIS WAR.', Q0 + .3, R0 - Q0 - .3, 80, 92),
    ...two('"IF LOYALTY IS ALL THAT', 'KEEPS YOU HERE…"', R0, S0 - R0, 80, 84, -1),
    ...two('"…WHAT KEEPS THEM', 'LOYAL TO YOU?"', S0, T0 - S0, 84, 108),
    ['SO SHE LEFT…', 500, T0 + .2, NEWJOB - T0 - .3, 100],
    ...two('FOR A JOB THAT VALUED HER', 'AND PAID HER FAIRLY.', NEWJOB, V0 - NEWJOB, 72, 80),
    ['YOU MAY HONOUR THOSE', 466, V0 + .1, W0 - V0 - .1, 64], ['WHO STOOD BY YOU,', 540, V0 + .3, W0 - V0 - .3, 64], ['WITHOUT SURRENDERING', 624, V0 + .9, W0 - V0 - .9, 74, GOLDC], ['THE REST OF YOUR LIFE TO THEM.', 708, V0 + 1.2, W0 - V0 - 1.2, 70, GOLDC],
    ['WOULD YOU STAY LIKE KARNA…', 470, W0 + .1, CARD - W0 - .1, 72], ['OR LEAVE LIKE MEGHA?', 566, W0 + .5, CARD - W0 - .5, 92, GOLDC], ['COMMENT BELOW', 654, W0 + 1.4, CARD - W0 - 1.4, 48],
  ];
  const caps = t => {
    if (t < B0 + .4) lflTag('KARNA', 1 - seg(t, B0 - .2, B0 + .4), 316, 1410, 1.15);   // the series mark, from frame 0 through the hook
    for (const [txt, y, t0, life, size, color] of CAPS) caption(txt, y, t - t0, { life, size, color });
  };

  // ================= the office at night, seen across her desk =================
  // mo: Megha's options; o: lit (ceiling), day, clock, mid (aisle), back (behind the desk, before her), top (on the desk,
  // given the lamp bulb), lamp (0..1), pileR (folders in the right pile), drop (the boss's pile: 0 none, else its age),
  // sway (the right pile leans), mug, extra piles
  const LAMPX = 130;
  function deskScene(t, key, mo, o = {}) {
    officeBack(key, { lit: o.lit ?? 0, day: o.day || 0, clock: o.clock, clockAt: o.clockAt, mid: o.mid, plant: o.plant });
    if (o.back) o.back();
    chairBack(MX, 1720, .95, key + 'ch');
    meg(mo);
    if (o.front) o.front();
    desk(30, 1050, key + 'dk', o.day || 0);
    const bulb = o.lamp === false ? null : deskLamp(LAMPX, 1, key + 'lp', o.lamp ?? 1);
    if (o.piles !== false) {
      filePile(330, o.pileL ?? 6, 150, key + 'pl');
      filePile(930, o.pileR ?? 13, 180, key + 'pr', o.sway || 0);
    }
    if (o.mug !== false) coffeeMug(o.mugX ?? 230, .9, key + 'mug');
    if (o.drop != null) {   // the boss's pile, landed in front of her right hand
      const sq = o.drop < .5 ? .25 * Math.exp(-o.drop * 9) * Math.cos(o.drop * 30) : 0;
      push(); translate(770, DESK - 20); scale(1 + sq * .6, 1 - sq); translate(-770, -(DESK - 20));
      filePile(770, 8, 170, key + 'drop');
      pop();
    }
    if (o.top) o.top(bulb);
    return bulb;
  }
  // a stack of folders carried in both hands (the boss's right-hand hook: hand space)
  const carried = (u, sw) => { for (let i = 0; i < 5; i++) paint(rectPts(-5.4 * u + (hash(i) - .5) * .5 * u, -.2 * u - (i + 1) * .75 * u, 5.6 * u, .72 * u, 1), { wash: LY.folder[i % 7], ink: LY.ink, sw: sw * .5 }); };
  // a colleague walking the aisle (behind the cubicles), waving
  function colleagues(t, key, k) {
    if (k <= 0) return;
    const xs = [lerp(760, -260, k), lerp(980, -60, clamp(k * 1.1 - .1))];
    megha(xs[0], 1760, 22, { boilKey: key + 'c1', seed: 7, hair: 'open', walk: t * 1.6, eyes: 'happy', mouth: 'grin', specs: false, handR: [4.4, -20 + Math.sin(t * 12)], pal: { kurta: '#E8862E', kurtaDk: '#B85E18', kurtaLt: '#FFB870', skin: '#C68A60', skinDk: '#A06A44', skinLt: '#E2A87E' } });
    boss(xs[1], 1790, 21, { boilKey: key + 'c2', seed: 8, walk: t * 1.5, eyes: 'happy', mouth: 'grin', blazer: false, tie: false, belly: .1, handR: [4.8, -21 + Math.sin(t * 11)], pal: { shirt: '#7EA8D8', shirtDk: '#5A86B8', check: '#4A6E9E', trouser: '#5A4A3A', trouserDk: '#3A2E22', hair: '#2A2020', grey: '#2A2020', skin: '#E2B08A', skinDk: '#C08A62', skinLt: '#F6CCA6' } });
  }

  // ================= A · the hook: Megha at her desk, late =================
  function shotHook(t, lt, dur) {
    camBegin(540, 1390, 1.38 + .03 * lt);
    deskScene(t, 'dA', { ...NIGHTMG, mouth: t > 1.3 && t < 2.5 ? 'yawn' : 'flat', handL: t > 1.3 && t < 2.5 ? [-1.4, -18.4] : [-3.4, -14.8], handR: [3.2, -14.9 + Math.sin(t * 9) * .15], hx: -.1, lookY: .6 }, { lit: .5 });
    camEnd();
    caps(t);
    wipeOut(lt, dur, NIGHTW);
  }
  // ================= B · "Good job, Megha!": the boss drops another pile =================
  function shotDrop(t, lt, dur) {
    camBegin(560, 1380, .95 + .02 * lt + kick(t, DROP));
    const bx = t < STOP ? lerp(1300, 860, easeOut(clamp((t - WALKIN) / (STOP - WALKIN)))) : 860;
    const carrying = t < DROP - .1, lifted = t > LIFT && carrying;
    deskScene(t, 'dB', { ...NIGHTMG, eyes: t > DROP ? 'wide' : 'tired', mouth: t > DROP ? 'O' : 'flat', hx: .5, lookX: .9, lookY: -.4, handL: [-3.4, -14.8], handR: [3.2, -14.9], slump: t > DROP ? 0 : .3, sq: t > DROP ? .05 * Math.exp(-(t - DROP) * 5) * Math.cos((t - DROP) * 25) : 0 },
      { lit: .5, mid: () => colleagues(t, 'cB', clamp((t - B0) / 3.6)),
        back: () => boss(bx, FLOOR, 33, { ...BS, walk: t < STOP ? t * 1.6 : null, eyes: t > THUMB ? 'happy' : 'smug', mouth: t > DROP ? 'grin' : 'smug', hx: -.3, lookX: -.8, lookY: .4, puff: t > THUMB ? .6 : 0,
          handL: carrying ? (lifted ? [-4.6, -17.2] : [-3.4, -12.6]) : [-3.6, -10.6], handR: carrying ? (lifted ? [-.6, -17.4] : [1.6, -12.8]) : t > THUMB ? [5.0, -19.6] : [3.6, -10.6], bendR: carrying ? .3 : .8,
          armR: carrying ? carried : null, emote: t > THUMB + .2 ? 'spark' : null, emoteK: popk(t, THUMB + .2), emoteAge: t - THUMB }),
        drop: t > DROP ? t - DROP : null });
    if (t > DROP - .1 && t < DROP) { const k = (t - (DROP - .1)) / .1; filePile(lerp(780, 770, k), 8, 170, 'dBfall', 0, lerp(1380, DESK - 20, k * k)); }
    if (t > DROP) { boilSeed('dBpoof'); poof(770, DESK - 30, 140, (t - DROP) / .8, 'dBp', ['#E8E2D4', '#C8C0B0']); paperFly(770, DESK - 180, t - DROP, 'dBpf', 4, .6); }
    camEnd();
    if (t > DROP) sfx('THUD!', 820, 1120, 96, '#FFF5E2', t - DROP, { life: .9 });
    caps(t);
    wipeIn(lt, NIGHTW);
  }
  // ================= C · "But sir, I already have—" =================
  function shotBut(t, lt, dur) {
    camBegin(540, 1380, 1.55 + .03 * lt);
    deskScene(t, 'dC', { ...NIGHTMG, slump: 0, eyes: 'wide', bags: 1, mouth: talk(t, C0 + .3, C0 + 2.0, 'wobble', 'open'), handL: [-3.4, -14.8], handR: [3.6, -19.6 + Math.sin(t * 6) * .2], bendR: 1.2, hx: .3, lookX: .8, lookY: -.6, brow: .8 },
      { lit: .5, drop: 2 });
    camEnd();
    caps(t);
  }
  // ================= D · "See you tomorrow with the report!" =================
  function doorSet(key, lit) {
    officeBack(key, { lit, plant: false });
    boilSeed(key + 'door');
    paint(rectPts(140, 900, 360, 1000), { wash: LY.door, fill: '#262E48', fillOp: 60, tex: .5, ink: LY.ink, sw: 1.4 });
    paint(rectPts(170, 930, 300, 600), { wash: '#4A6A8E', washOp: 160, ink: LY.ink, sw: 1 });   // the glass
    inkLine([[200, 960], [300, 1060]], 3, '#9AC0E0', 'ink', 0);
    paint(ellPts(460, 1380, 16, 16, 10), { wash: LY.brass, ink: LY.ink, sw: .6 });
    paint(rrPts(220, 820, 200, 60, 10), { wash: LY.exit, ink: LY.ink, sw: 1 }); glow(320, 850, 140, LY.exit, .5);
    letter('EXIT', 320, 852, 42, '#FFFFFF', { ink: false, rot: 0 });
    paint(rrPts(560, 1260, 50, 80, 8), { wash: '#E8E2D4', ink: LY.ink, sw: .8 });   // the light switch
    boilSeed(key + 'floor'); paint(rectPts(-400, 1900, W + 800, 600), { wash: LY.floor, ink: null });
  }
  function shotLeave(t, lt, dur) {
    camBegin(540, 1300, 1.0 + .02 * lt);
    const off = t > SWITCH, gone = clamp((t - EXIT0) / .7);
    doorSet('dD', off ? 0 : .5);
    const sp = t * 7;
    boss(lerp(740, 300, easeIn(gone)), FLOOR, 32, { ...BS, walk: t * 1.6, eyes: 'happy', mouth: talk(t, D0 + .2, D0 + 2.2, 'grin', 'open'), hx: -.5, lookX: -1, flip: false,
      handR: t > SWITCH - .3 && t < SWITCH + .2 ? [-2.6 + 0, -14] : [5.4, -17.4], handL: [-4.2, -14.6], bendL: 1.2,
      armL: (u, sw) => { push(); rotate(sp); for (let i = 0; i < 2; i++) { inkLine(U([[0, 0], [Math.cos(i * 2) * 1.2, Math.sin(i * 2) * 1.2]], u), sw * .6, '#C8C8D0', 'ink', 0); paint(rrPts(Math.cos(i * 2) * 1.2 * u - .25 * u, Math.sin(i * 2) * 1.2 * u - .5 * u, .5 * u, 1 * u, .2 * u), { wash: '#D8D8E0', ink: LY.ink, sw: sw * .3 }); } pop(); } });
    if (off) { flushBrush(); boilSeed('dDdark'); paint(rectPts(-400, -400, W + 800, H + 800), { wash: '#0A0E1E', washOp: 150 * clamp((t - SWITCH) * 6), ink: null }); }
    camEnd();
    if (t > SWITCH) sfx('CLICK', 640, 1260, 64, '#FFF5E2', t - SWITCH, { life: .7 });
    caps(t);
    wipeOut(lt, dur, NIGHTW);
  }
  // ================= E · alone: loyal or leave? =================
  function shotAlone(t, lt, dur) {
    camBegin(540, 1300, .78 + .02 * lt);
    const sw = Math.sin((t - BUB2) * 2.4);
    const mo = { ...NIGHTMG, slump: .7, eyes: 'tired', mouth: 'frown', handL: [-3.4, -14.8], handR: [3.2, -14.9], hx: t > BUB2 ? sw * .7 : 0, lookX: t > BUB1 ? (t > BUB2 ? sw : -1) : 0, lookY: -.7 };
    deskScene(t, 'dE', mo, { lit: 0 });
    const hd = meghaHead(MX, MY, MU, mo);
    thought(270, 1000, 300, clamp((t - BUB1) * 3), [hd[0] - 60, hd[1] - 110], 'bE1', (x, y, s) => iconExit(x, y, s, 'ieE'));
    thought(810, 1000, 300, clamp((t - BUB2) * 3), [hd[0] + 60, hd[1] - 110], 'bE2', (x, y, s) => iconChain(x, y, s, 'icE'));
    camEnd();
    caps(t);
    wipeIn(lt, NIGHTW);
  }
  // ================= F · the lamp becomes the sun: KARNA =================
  const KX = 300;
  function shotSun(t, lt, dur) {
    const fl = (t > FLK1 && t < FLK1 + .15) || (t > FLK2 && t < FLK2 + .2), on = fl ? .1 : 1;
    camBegin(540, 1360, .95 + .02 * lt + kick(t, FLASH));
    const kar = t > FLASH, jolt = kar ? take(t, FLASH + .1, 1.2) : { sq: 0, dy: 0 };
    deskScene(t, 'dF', { ...NIGHTMG, slump: kar ? 0 : .9, eyes: kar ? 'wide' : 'closed', mouth: kar ? 'O' : 'flat', handL: kar ? [-4.2, -18.6] : [-3.4, -14.8], handR: kar ? [4.0, -18.4] : [3.2, -14.9],
      lean: kar ? 1.4 * easeOut(clamp((t - FLASH) / .3)) : 0, hx: kar ? -.6 : 0, lookX: kar ? -1 : 0, lookY: -.6, sq: jolt.sq, dy: jolt.dy, emote: kar ? '!!' : null, emoteK: popk(t, FLASH + .1, 6), emoteAge: t - FLASH },
      { lit: 0, lamp: t < BALL ? on : Math.max(.2, 1 - (t - BALL)),
        pileL: 3,
        top: (bulb) => {
          if (kar) paperFly(930, 1300, t - FLASH, 'pfF', 9, 1);
          if (kar) karna(KX - 40, 2080, 40, { ...KA, sun: 1, eyes: 'normal', brow: -.2, mouth: 'smile', handL: [1.4, -13.6], handR: [-1.4, -13.2], bendL: 1, bendR: 1, glowK: 1, hx: .25, lookX: .7, lookY: .3, dy: Math.sin(t * 2) * .15 });
          if (t > BALL && t < FLASH + .3) {
            const k = clamp((t - BALL) / (FLASH - BALL)), p = [lerp(bulb[0], KX - 40, easeIn(k)), lerp(bulb[1], 1300, easeOut(k))];
            sunBall(p[0], p[1], lerp(14, 120, k * k), t > FLASH ? 1 - (t - FLASH) / .3 : 1, 'sbF');
          }
        } });
    camEnd();
    if (t > FLASH && t < FLASH + .5) flash(1 - (t - FLASH) / .5, '#FFF4D0');
    if (t > FLK1 && t < BALL) { flushBrush(); boilSeed('flk'); if (fl) paint(rectPts(-60, -60, W + 120, H + 120), { wash: '#05070F', washOp: 120, ink: null }); }
    caps(t);
    wipeOut(lt, dur, SUNW);
  }
  // ================= G · "You're confusing exploitation for loyalty." =================
  function shotConfuse(t, lt, dur) {
    camBegin(540, 1375, 1.5 + .02 * lt);
    officeBack('gG', { lit: 0 });
    karna(540, 2290, 44, { ...KA, sun: 1, eyes: 'normal', brow: -.5, mouth: talk(t, G0 + .3, G0 + 2.6, 'flat', 'open'), handL: [1.4, -13.6], handR: [-1.4, -13.2], bendL: 1, bendR: 1, glowK: 1, nod: Math.sin(t * 3) * .1 });
    camEnd();
    caps(t);
    wipeIn(lt, SUNW);
  }
  // ================= H · "They believed in me when I had no experience!" =================
  const fileHug = (u, sw) => { paint(rectPts(-4.6 * u, -1.2 * u, 3.6 * u, 4.4 * u, 1), { wash: LY.folder[0], fill: LY.folder[1], fillOp: 60, ink: LY.ink, sw: sw * .7 }); paint(rectPts(-4.2 * u, -1.6 * u, 3.0 * u, 1 * u), { wash: LY.paper, ink: LY.ink, sw: sw * .4 }); };
  function shotBelieve(t, lt, dur) {
    camBegin(540, 1400, 1.5 + .02 * lt);
    deskScene(t, 'dH', { ...NIGHTMG, slump: 0, eyes: 'wide', mouth: talk(t, H0 + .3, H0 + 2.6, 'wobble', 'open'), brow: .9, handL: [-1.8, -15.6], handR: [1.6, -15.2], bendL: .6, bendR: .6, armR: fileHug, hx: -.3, lookX: -.8, lookY: -.6, htilt: .05 },
      { lit: 0, lamp: .9, top: () => { boilSeed('hsun'); glow(80, 1200, 500, '#FFC24A', .5); } });
    camEnd();
    caps(t);
  }
  // ================= I · "I know. I was loyal too…" =================
  function shotToo(t, lt, dur) {
    camBegin(540, 1400, 1.5 + .03 * lt);
    officeBack('iI', { lit: 0 });
    karna(540, 2290, 44, { ...KA, sun: 1, eyes: t < I0 + 1.2 ? 'closed' : 'look', lookY: .8, lookX: -.3, brow: .4, mouth: talk(t, I0 + .3, I0 + 2.8, 'smile', 'open'), handL: [-4.4, -11.4], handR: [4.4, -11.4], glowK: 1, htilt: -.06 });
    camEnd();
    caps(t);
    wipeOut(lt, dur, OLDW);
  }
  // ================= J · flashback: the tournament: "Who is your father?" =================
  function shotTourney(t, lt, dur) {
    camBegin(500, 1400, 1.15 + .02 * lt);
    arenaSet('aJ', id => t > ASK + .5 ? (id % 4 === 1 ? 'laugh' : id % 4 === 3 ? 'side' : 'flat') : 'cheer');
    const hang = t > HANG;
    kripa(250, 1760, 27, { boilKey: 'kripa', seed: 6, eyes: t > ASK ? 'angry' : 'normal', brow: -.6, mouth: talk(t, ASK, ASK + 1.6, 'frown', 'open'), handR: t > ASK ? [6.6, -18.4] : [3.45, -10.8], bendR: .4, hx: .4, lookX: 1 });
    karna(720, 1780, 29, { ...KA, crown: false, dhanush: 1, eyes: hang ? 'closed' : 'normal', brow: hang ? .6 : 0, mouth: hang ? 'frown' : 'flat', hx: hang ? 0 : -.3, lookX: hang ? 0 : -.8, bow: hang ? .6 : 0, glowK: .2, handL: hang ? [-4.0, -9.8] : [-4.6, -12.6] });
    camEnd();
    old(lt);
    caps(t);
    wipeIn(lt, OLDW);
  }
  // ================= K · Duryodhana makes him king of Anga =================
  function shotCrown(t, lt, dur) {
    camBegin(540, 1360, 1.05 + .02 * lt + kick(t, CROWNED));
    arenaSet('aK', t > CROWN ? 'shock' : 'side');
    const dx = lerp(-160, 330, easeOut(clamp((t - K0) / .9))), crowned = t > CROWNED;
    const DO = { boilKey: 'dur', seed: 9, walk: t < K0 + .9 ? t * 1.5 : null, eyes: crowned ? 'happy' : 'normal', mouth: crowned ? 'grin' : 'smile', hx: .4, lookX: 1, lookY: -.2, handR: t < CROWN ? [5.4, -21.6] : [7.2, -24], bendR: .5 };
    duryodhana(dx, 1760, 29, DO);
    const KO = { ...KA, crown: crowned ? 'band' : false, dhanush: 1, eyes: crowned ? 'wide' : 'look', lookX: -.8, lookY: -.6, mouth: crowned ? 'O' : 'frown', bow: crowned ? 0 : .3, glowK: crowned ? 1 : .2, sun: crowned ? .6 * clamp((t - CROWNED) * 2) : 0 };
    karna(720, 1780, 29, KO);
    // the crown, from Duryodhana's raised hand onto Karna's head
    if (!crowned) {
      const h = naradaHand(dx, 1760, 29, DO, 1), top = naradaTop(720, 1780, 29, KO), k = clamp((t - CROWN) / (CROWNED - CROWN));
      const p = t < CROWN ? [h[0], h[1] - 20] : arcPt([h[0], h[1] - 20], [top[0], top[1] + 60], 120, ease(k));
      boilSeed('crownK'); push(); translate(p[0], p[1]); scale(29 / 20);
      paint(U([[-3.1, 0], [-3.1, -1.1], [-1.5, -1.8], [0, -2.7], [1.5, -1.8], [3.1, -1.1], [3.1, 0]], 20), { wash: LY.gold, ink: LY.ink, sw: 1, curv: .1 });
      paint(ellPts(0, -1.1 * 20, 10, 10, 10), { wash: '#D2283A', ink: LY.ink, sw: .5 });
      pop(); glow(p[0], p[1], 120, '#FFE29A', .6);
    } else { const top = naradaTop(720, 1780, 29, KO); sparkleBurst(top[0], top[1] + 40, 200, (t - CROWNED) / 1.2, 'sbK', 10); for (let i = 0; i < 8; i++) { const a = (t - CROWNED) * 2 + i; paint(ellPts(top[0] - 80 + i * 22, top[1] + 60 + frac(a * .7) * 300, 5, 9, 8), { wash: '#BFE4FF', washOp: 200, ink: null }); } }
    camEnd();
    old(lt);
    caps(t);
  }
  // ================= L · "What can I give you?" "Only your friendship." =================
  function shotFriend(t, lt, dur) {
    camBegin(530, 1160, 1.2 + .02 * lt);
    arenaSet('aL', 'cheer');
    const em = clamp((t - EMBRACE) / .5);
    karna(660, 1780, 29, { ...KA, crown: 'band', eyes: t > EMBRACE ? 'happy' : 'normal', mouth: talk(t, L0 + .3, L0 + 1.8, 'smile', 'open'), bow: t < EMBRACE ? .5 : 0, pray: t < EMBRACE ? 1 : 0, hx: -.4, lookX: -.8, glowK: .6, quiver: false });
    duryodhana(390, 1760, 29, { boilKey: 'dur', seed: 9, eyes: t > EMBRACE ? 'happy' : 'normal', mouth: talk(t, L0 + 2.2, L0 + 3.6, 'grin', 'open'), hx: .5, lookX: .8, handR: em > 0 ? [lerp(3.45, 6.2, em), lerp(-10.8, -16.2, em)] : undefined, bendR: em > 0 ? -.4 : .6 });
    if (t > EMBRACE) { boilSeed('hrtL'); emote('hearts', 525, 1200, 40, popk(t, EMBRACE + .2), t - EMBRACE); }
    camEnd();
    old(lt);
    caps(t);
    wipeOut(lt, dur, OLDW);
  }
  // ================= N · years later: Krishna tells him the truth =================
  function shotKrishna(t, lt, dur) {
    camBegin(540, 1330, 1.1 + .02 * lt);
    roadSet('rN');
    chariot(820, 1700, 380, 'chN', { col: '#E8B43A', dk: '#A87A1C', flag: '#E8A02E', wheel: '#FFF0C0' });
    const tr = t > TRUTH;
    krishna(330, 1780, 29, { boilKey: 'krs', seed: 11, eyes: 'normal', mouth: talk(t, N0 + .2, TRUTH + 1.0, 'smile', 'open'), hx: .4, lookX: .8, handR: [7.0, -16.4], bendR: -.3, flute: false });
    karna(700, 1790, 29, { ...KA, crown: 'band', eyes: tr ? (t > TRUTH + 2.2 ? 'closed' : 'wide') : 'normal', brow: tr ? .8 : 0, mouth: tr ? (t > TRUTH + 2.2 ? 'frown' : 'O') : 'smile', hx: -.3, lookX: -.8, take: tr ? take(t, TRUTH, .8).sq : 0, glowK: .5 });
    camEnd();
    old(lt);
    caps(t);
    wipeIn(lt, OLDW);
  }
  // ================= O · the Ganga at dawn: his mother; he still says no =================
  function shotKunti(t, lt, dur) {
    camBegin(540, 1330, 1.05 + .02 * lt);
    gangaDawn('gO');
    const turned = t > TURN, shake = turned && t < TURN + 1.2 ? Math.sin((t - TURN) * 14) * .5 : 0;
    kunti(230, 1700, 25, { boilKey: 'kunti', seed: 12, eyes: turned ? 'teary' : 'normal', mouth: turned ? 'wobble' : 'frown', pray: t < TURN - .4 ? 1 : 0, handR: t >= TURN - .4 ? [5.6, -15.6] : undefined, lookX: 1, hx: .4 });
    karna(620, 1840, 32, { ...KA, crown: 'band', eyes: 'closed', mouth: turned ? 'frown' : 'flat', handL: turned ? [-3.45, -10.8] : [-4.2, -24.4], handR: turned ? [3.45, -10.8] : [4.2, -24.4], bendL: .3, bendR: .3, hx: turned ? (t < TURN + 1.2 ? -.4 + shake : .4) : 0, brow: turned ? -.4 : .3, glowK: .8, sun: .5 });
    camEnd();
    old(lt);
    caps(t);
    wipeOut(lt, dur, ['#5A1E2E', '#C8402E']);
  }
  // ================= Q · Kurukshetra: the wheel, the arrow, his light into the sun =================
  function shotKuru(t, lt, dur) {
    camBegin(540, 1320, 1.0 + .015 * lt);
    kuruSunset('kQ', 1, 880);
    const sink = clamp((t - Q0) / 1.4), gone = t > QFLASH, strain = Math.sin(t * 30) * .12;
    chariot(780, 1660, 300, 'chQ', { sink, col: '#4A2A22', dk: '#2A1612', flag: '#7A1E22', wheel: '#C8A060' });
    if (!gone) karna(560, 1780, 30, { ...KA, crown: 'band', eyes: t > LOOKUP ? 'wide' : 'closed', mouth: t > LOOKUP ? 'O' : 'flat', brow: -.6, handL: [2.8 + strain, -8.8], handR: [4.4 - strain, -8.4], bendL: .3, bendR: .4, lean: t > LOOKUP ? .4 : 1.6, hx: t > LOOKUP ? -.5 : .3, lookX: -1, lookY: t > LOOKUP ? -1 : .4, tint: '#5A1E2E', tintK: .5, glowK: .3, dy: strain * .2 });
    else { boilSeed('bowQ'); push(); translate(480, 1790); rotate(1.45); dhanush(26, 1.2, 0, LY.ink); pop(); }
    if (t > ARROW && t < QFLASH + .05) { boilSeed('arQ'); const k = (t - ARROW) / (QFLASH - ARROW); inkLine([[-100, 1100], [lerp(-100, 600, k), lerp(1100, 1350, k)]], 4, '#FFF0C0', 'ink', 0); glow(lerp(-100, 600, k), lerp(1100, 1350, k), 80, '#FFF0C0', 1); }
    if (t > RISE) {   // "a light passing through the welkin penetrated the sun" (Karna Parva)
      const k = clamp((t - RISE) / 1.8), p = [lerp(580, 540, ease(k)), lerp(1380, 880, ease(k))];
      boilSeed('lightQ'); sunBall(p[0], p[1], 26 * (1 - k * .3), 1 - k * .2, 'lqQ');
      for (let i = 0; i < 6; i++) { const q = clamp(k - i * .05), pp = [lerp(580, 540, ease(q)), lerp(1380, 880, ease(q))]; paint(starPts(pp[0] + Math.sin(i * 2 + t * 5) * 20, pp[1] + 40 + i * 30, 10 - i, .35, 4), { wash: '#FFF4C8', ink: null }); }
      if (k >= 1) glow(540, 880, 400 * (1 + .1 * Math.sin(t * 6)), '#FFF0C0', .6);
    }
    camEnd();
    if (t > QFLASH && t < QFLASH + .4) flash(1 - (t - QFLASH) / .4, '#FFF8E0');
    old(lt);
    caps(t);
    wipeOut(lt, dur, SUNW);
  }
  // ================= R · back: "If loyalty is all that keeps you here…" =================
  function shotIf(t, lt, dur) {
    camBegin(540, 1360, .98 + .02 * lt);
    deskScene(t, 'dR', { ...NIGHTMG, slump: 0, eyes: 'normal', mouth: 'flat', handL: [-3.4, -14.8], handR: [3.2, -14.9], hx: -.5, lookX: -1, lookY: -.6 },
      { lit: 0, lamp: .5, pileL: 3, top: () => karna(KX - 60, 2080, 40, { ...KA, sun: .8, eyes: 'normal', brow: .2, mouth: talk(t, R0 + .3, R0 + 2.6, 'smile', 'open'), handR: [6.2, -19.2], bendR: .5, hx: .4, lookX: 1, lookY: .5, lean: .6, glowK: 1 }) });
    camEnd();
    caps(t);
    wipeIn(lt, SUNW);
  }
  // ================= S · "…what keeps them loyal to you?" =================
  function shotThem(t, lt, dur) {
    camBegin(540, 1400, 1.45 + .03 * lt);
    const bulb = t > BULB;
    deskScene(t, 'dS', { ...NIGHTMG, slump: 0, eyes: bulb ? 'normal' : t > S0 + 2 ? 'look' : 'wide', lookX: t > S0 + 2 && !bulb ? 1 : 0, lookY: t > S0 + 2 && !bulb ? -.3 : 0, brow: bulb ? -.8 : .5, mouth: bulb ? 'smile' : 'flat',
      handL: [-3.4, -14.8], handR: bulb ? [1.4, -20.8] : [3.2, -14.9], bendR: 1, emote: bulb ? 'bulb' : null, emoteK: popk(t, BULB, 6), emoteAge: t - BULB }, { lit: 0, lamp: 1, top: () => { boilSeed('ssun'); glow(60, 1200, 420, '#FFC24A', .45); } });
    camEnd();
    caps(t);
    wipeOut(lt, dur, DAYW);
  }
  // ================= T · she leaves (the letter, the ID card); a new job =================
  function bossCabin(key) {
    officeBack(key, { day: .7, lit: 1, plant: true });
    boilSeed(key + 'chair');
    paint(rrPts(560, 1080, 300, 460, 60), { wash: '#4A2A22', fill: '#2A1612', fillOp: 60, tex: .5, ink: LY.ink, sw: 1.2 });   // his big empty chair
    desk(380, 1050, key + 'dk', .3);
    filePile(980, 5, 140, key + 'pl');
    boilSeed(key + 'np'); paint(rrPts(560, DESK - 70, 200, 50, 6), { wash: '#3A2A22', ink: LY.ink, sw: .8 }); letter('BOSS', 660, DESK - 45, 34, LY.gold, { ink: false, rot: 0, font: '700 34px Poppins' });
  }
  function shotLeft(t, lt, dur) {
    if (t < NEWJOB) {
      camBegin(520, 1370, 1.25 + .02 * lt);
      bossCabin('tT');
      const pl = clamp((t - PLACE) / .4);
      megha(300, FLOOR, 33, { ...MG, sit: false, boilKey: 'megT', eyes: t > PLACE + .5 ? 'happy' : 'normal', mouth: 'smile', messy: .3, bags: .5, lanyard: t < PLACE + .2, hx: .4, lookX: .8, lookY: .5, handR: [lerp(3.4, 7.6, pl), lerp(-11, -16.4, pl)], bendR: .4 });
      if (t > PLACE + .2) { letterSheet(620, DESK - 26, 120, -.12, 'lsT'); boilSeed('idT'); paint(rrPts(700, DESK - 40, 46, 60, 6), { wash: LY.paper, ink: LY.ink, sw: .6 }); paint(rectPts(700, DESK - 40, 46, 14), { wash: '#2E5F5A', ink: null }); inkLine([[723, DESK - 40], [690, DESK - 90], [760, DESK - 92], [723, DESK - 40]], 1.6, '#D2402E', 'ink', .5); }
      camEnd();
      if (t > PLACE + .2) sfx('PLOP.', 720, 1280, 60, '#FFF5E2', t - PLACE - .2, { life: .8 });
    } else {
      camBegin(540, 1400, 1.08 + .02 * (t - NEWJOB));
      deskScene(t, 'dT', { ...MG, hair: 'open', eyes: 'happy', mouth: 'grin', handL: [-3.4, -14.8], handR: [3.2, -14.9], hx: .2 },
        { day: 1, lit: 1, lamp: false, pileL: 1, pileR: 2, mugX: 240, clock: [5, 58], clockAt: [870, 1250],
          top: () => { boilSeed('stickT'); paint(rectPts(780, DESK - 260, 150, 120), { wash: '#FFE27A', ink: LY.ink, sw: .7 }); letter('WELCOME', 855, DESK - 222, 26, '#2A2230', { ink: false, rot: -.05, font: '700 26px Poppins' }); letter('MEGHA :)', 855, DESK - 182, 26, '#2A2230', { ink: false, rot: -.05, font: '700 26px Poppins' }); } });
      camEnd();
    }
    caps(t);
    if (t > NEWJOB - .3 && t < NEWJOB + .3) { flushLetters(); brushWipe((t - (NEWJOB - .3)) / .6, DAYW); }
    wipeIn(lt, DAYW);
  }
  // ================= V · the moral; Karna winks from the sun in the window =================
  function shotMoral(t, lt, dur) {
    camBegin(540, 1360, .95 + .015 * lt);
    deskScene(t, 'dV', { ...MG, hair: 'open', eyes: 'happy', mouth: 'smile', handL: [-2.2, -16.6], handR: [2.2, -16.6], bendL: .8, bendR: .8, hx: .1, htilt: .05 * Math.sin(t * 1.4) },
      { day: .85, lit: 1, lamp: false, pileL: 1, pileR: 2, mugX: 240, clock: [6, 0], clockAt: [200, 1250],
        mid: () => { boilSeed('vsun'); glow(880, 1130, 300, '#FFD27A', .9); paint(ellPts(880, 1130, 80, 80, 20), { wash: '#FFE8A8', ink: null });
          karna(880, 1480, 13, { ...KA, noShadow: true, eyes: t > WINK && t < WINK + .9 ? ['normal', 'closed'] : 'normal', mouth: t > WINK ? 'smug' : 'smile', sun: .8, handR: t > WINK ? [5.2, -19.4] : undefined, swMul: 1.4 }); } });
    camEnd();
    caps(t);
  }
  // ================= W · the ask =================
  function shotAsk(t, lt, dur) {
    camBegin(540, 1380, 1.0);
    deskScene(t, 'dW', { ...MG, hair: 'open', eyes: 'normal', mouth: 'smile', handL: [-3.4, -14.8], handR: [3.2, -14.9], hx: .3, lookX: .4, brow: .4 },
      { day: .85, lit: 1, lamp: false, pileL: 1, pileR: 2, mugX: 240,
        back: () => karna(860, FLOOR, 30, { ...KA, sun: .6, eyes: 'normal', brow: .6, mouth: 'smug', handL: [1.4, -13.6], handR: [-1.4, -13.2], bendL: 1, bendR: 1, hx: -.3, lookX: -.4, glowK: .6 }) });
    camEnd();
    caps(t);
    wipeIn(lt, DAYW);
  }
  function shotCard(t, lt, dur) { hsCard(t, CARDC); }

  shots([[0, shotHook], [B0, shotDrop], [C0, shotBut], [D0, shotLeave], [E0, shotAlone], [F0, shotSun], [G0, shotConfuse], [H0, shotBelieve], [I0, shotToo],
    [J0, shotTourney], [K0, shotCrown], [L0, shotFriend], [N0, shotKrishna], [O0, shotKunti], [Q0, shotKuru], [R0, shotIf], [S0, shotThem], [T0, shotLeft],
    [V0, shotMoral], [W0, shotAsk], [CARD, shotCard]]);
})();
