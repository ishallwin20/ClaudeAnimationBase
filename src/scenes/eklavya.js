// eklavya.js: "He's 30. Tonight, he quits singing." (ad 170, Painted, Bangers captions, OG-style SFX with music in a few
// places, no voice). LESSONS FROM LEGEND, Episode 8: Eklavya. Script by Shivangi Singh (@thebrowngirl_ss). Pratham, 30, an
// office worker who wants to sing, has been turned away by every audition and label. Under a billboard at night Eklavya
// tells him what he did when Drona turned him away (Adi Parva 134; Drona Parva 181; Sabha Parva 43, 52). Pratham builds a stage in
// his bedroom. Moral: when the doors are closed, build your own stage. Times: eklavya_tl.js. Shared sets: src/stage.js,
// src/eklavya.js. Sides: a figure facing us has his RIGHT hand on screen left (see src/eklavya.js).
(() => {
  const { BUZZ, B0, SHUT, C0, CRICK, D0, E0, DROP, F0, REVEAL, NAME, G0, H0, PLANT, I0, REFUSE, K0, FOLD, L0, RAIN, NIGHT, M0, SHOOT, SHUTM, N0, ANS, O0, P0, THUMB, Q0, CUT, R0, AGAIN, LOOSE, S0, T0, U0, V0, DARK, W0, X0, GONE, Y0, LAMP, Z0, DAWN, AA0, GIG, BB0, CROWD, CC0, ASK, CARD } = TL;
  const CARDC = cardTimes(CARD), FL = 1740;
  const popk = (t, t0, k = 4) => backOut(clamp((t - t0) * k));
  const wipeIn = (lt, c) => { if (lt < .3) { flushLetters(); brushWipe(.5 + lt / .6, c); } };
  const wipeOut = (lt, dur, c) => { if (lt > dur - .3) { flushLetters(); brushWipe((lt - (dur - .3)) / .6, c); } };
  const talk = (t, a, b, rest = 'flat', open = 'open') => (t > a && t < b && Math.sin((t - a) * 17) > -.2) ? open : rest;
  const sing = (t, sp = 4.2) => Math.sin(t * sp) > -.5 ? 'open' : 'O';
  const eio = k => { k = clamp(k); return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };
  const cam = (cx, top, st, z) => camBegin(cx, top + (960 - st) / z, z);   // the world y `top` lands at screen y `st`
  const NIGHTW = ['#1C2146', '#4A3E78'], LEAFW = ['#5E9A4E', '#DCEFC8'], ORW = ['#E8764A', '#F8C88A'], GREYW = ['#6A7486', '#B8C4D0'], GOLDW = ['#F0A030', '#FFE2A0'];
  const old = lt => flashEdge(clamp(lt / .4), 'fe');

  const two = (a, b, t0, t1, sa = 72, sb = 76, gap = .35, y = 470) => [[a, y, t0 + .1, t1 - t0 - .1, sa], [b, y + (sa + sb) * .68, t0 + gap, t1 - t0 - gap, sb, GOLDC]];
  const CAPS = [
    ['HE\'S 30.', 482, -1, B0 + .9, 124], ['TONIGHT, HE QUITS SINGING.', 608, -1, B0 + .9, 84, GOLDC],
    ...two('HE STOOD IN LINES OF 1,000 PEOPLE.', 'THE DOOR SHUT BEFORE HIS TURN.', B0, C0, 66, 74, SHUT - B0),
    ...two('HE SENT HIS SONGS TO EVERY LABEL.', 'NOT ONE REPLY.', C0, D0, 66, 124, CRICK - C0),
    ...two('SO NOW IT\'S JUST THE DESK. 9 TO 5.', '"MAYBE I\'M NOT MEANT TO SING."', D0, E0, 64, 72, 1.2),
    ...two('THAT NIGHT, WALKING HOME, HE SAW', 'SOMEONE ELSE\'S NEW ALBUM.', E0, F0, 64, 84, 1.0),
    ...two('"THAT COULD BE YOU', 'ONE DAY."', F0, NAME - .1, 88, 130, .5),
    ['EKLAVYA.', 1290, NAME, G0 - NAME - .1, 150, GOLDC], ['A TRIBAL PRINCE. HE WAS TURNED AWAY TOO.', 1404, NAME + .4, G0 - NAME - .5, 54],
    ...two('"ME? NOT ANYMORE.', 'EVERYONE IS ALREADY AHEAD OF ME."', G0, H0, 90, 66, 1.0),
    ...two('"IT\'S NOT A RACE. IT\'S A BATTLE.', 'WHO STANDS TILL THE END, WINS."', H0, I0, 68, 72, PLANT - H0),
    ...two('I ASKED DRONA TO TEACH ME ARCHERY.', 'HE SAW A NISHAD, AND SAID NO.', I0, K0, 62, 74, REFUSE - I0),
    ...two('SO I MADE MY OWN DRONA, OUT OF CLAY,', 'AND CALLED HIM MY GURU.', K0, L0, 60, 86, FOLD - K0 - .5),
    ...two('SUN. RAIN. NIGHT.', 'NOBODY WAS WATCHING.', L0, M0, 104, 92, 1.6),
    ...two('A DOG WOULDN\'T STOP BARKING.', 'SEVEN ARROWS SHUT ITS MOUTH.', M0, N0, 70, 74, SHUTM - M0),
    ...two('THE PRINCES ASKED: "WHO TAUGHT YOU?"', '"DRONA."', N0, O0, 60, 150, ANS - N0),
    ...two('BUT DRONA HAD PROMISED ARJUN', 'NO ONE WOULD EVER BE BETTER.', O0, P0, 68, 74, 1.0),
    ...two('SO HE ASKED FOR HIS GURU DAKSHINA:', 'MY RIGHT THUMB.', P0, Q0, 62, 122, THUMB - P0),
    ['I GAVE IT.', 480, Q0 + .2, R0 - Q0 - .2, 124], ['WITH A SMILE.', 608, CUT + .5, R0 - CUT - .5, 96, GOLDC],
    ...two('MY OLD SPEED WAS GONE.', 'I PICKED UP THE BOW ANYWAY.', R0, S0, 84, 76, AGAIN - R0),
    ...two('THE BOY THEY TURNED AWAY', 'BECAME A KING.', S0, T0, 78, 126, 1.0),
    ...two('"AND YOU\'RE ASKING A BILLBOARD', 'FOR PERMISSION TO SING?"', T0, U0, 70, 84, 1.1),
    ...two('"NO COURT HANDED ME A BOW.', 'I CUT MY OWN PATH IN THE DIRT."', U0, V0, 74, 70, 1.2),
    ...two('"YOU DON\'T NEED THEIR STAGE.', 'BUILD YOUR OWN."', V0, W0, 72, 122, DARK - V0),
    ['"BUT HOW DO I', 480, W0 + .1, X0 - W0 - .1, 92], ['START OVER?"', 604, W0 + .3, X0 - W0 - .3, 124, GOLDC],
    ...two('"DON\'T START OVER. START HERE.', 'USE THAT STUBBORNNESS!"', X0, Y0, 72, 90, 1.3),
    ...two('SO HE BUILT A STAGE.', 'NEXT TO HIS BED.', Y0, Z0, 90, 108, 1.1),
    ...two('FIRST VIDEO: 11 VIEWS.', 'HE SANG AGAIN THE NEXT MORNING.', Z0, AA0, 86, 70, DAWN - Z0),
    ...two('OFFICE BY DAY. IN THE EVENINGS,', 'CAFÉS, BIRTHDAYS, WEDDINGS.', AA0, BB0, 68, 80, GIG - AA0),
    ...two('THREE YEARS LATER…', 'THEY KNEW EVERY WORD.', BB0, CC0, 86, 94, CROWD - BB0),
    ...two('WHEN THE DOORS ARE CLOSED,', 'BUILD YOUR OWN STAGE.', CC0, CARD, 78, 98, .8),
    ['SEND THIS TO SOMEONE', 1346, ASK, CARD - ASK, 78], ['WHO\'S ABOUT TO GIVE UP.', 1442, ASK + .3, CARD - ASK - .3, 84, GOLDC],
  ];
  const caps = t => { if (t < B0 + .3) lflTag('EKLAVYA', 1 - seg(t, B0 - .2, B0 + .3), 500, 1446, 1.0); for (const [txt, y, t0, life, size, color, x] of CAPS) caption(txt, y, t - t0, { life, size, color, x, maxW: 830 }); };
  const badge = (u, sw) => { boilSeed('badge'); push(); translate(0, -14.1 * u); rotate(.04); paint(rectPts(-1.75 * u, -1.1 * u, 3.5 * u, 2.2 * u), { wash: AB.paper, ink: AB.ink, sw: sw * .7 }); pop(); };

  // ================= A · the audition: he sings; the buzzer =================
  function shotHook(t, lt, dur) {
    const bz = t > BUZZ, r = bz ? 1 - .35 * clamp((t - BUZZ - .2) * 2) : 0, [jx, jy] = bz && t < BUZZ + .3 ? shakeXY(t, 9) : [0, 0];
    cam(540 + jx, 940 + jy, 800, 1.3 + .02 * lt);
    stageSet('aS', { k: bz ? .25 : 1, red: r });
    const x = 520, y = 1790, u = 30;
    pratham(x, y, u, { look: 'sing', phones: false, chest: badge, eyes: bz ? (t < BUZZ + .35 ? 'wide' : 'teary') : 'closed', lookY: bz ? .5 : 0, brow: bz ? .6 : .5, mouth: bz ? (t < BUZZ + .35 ? 'O' : 'frown') : sing(t), hx: bz ? .1 : .15, htilt: bz ? 0 : Math.sin(t * 2.4) * .06, handL: bz ? [-3.4, -10.6] : [-5.0, -16.0 + Math.sin(t * 2.4) * .7], handR: bz ? [3.6, -10.6] : [2.9, -14.4], bendL: .9, bendR: .9, sq: take(t, BUZZ + .02, .3).sq * .35 });
    letter('998', x, y - 14.05 * u, 52, AB.red, { ink: false, rot: .04 }); flushLetters();
    micStand(690, 1810, 560, 'aM', { s: 1.25 });
    if (!bz) floatNotes(770, 1210, t + 1.2, 'aN', 4);
    camEnd();
    if (bz) for (let i = 0; i < 3; i++) letter('✕', 270 + i * 250, 742, 150, '#FF4A3A', { screen: true, ink: false, stroke: AB.ink, sw: .1, rot: 0, font: '700 150px Poppins', pop: (t - BUZZ - i * .07) * 7 });
    caps(t); wipeOut(lt, dur, ORW);
  }
  // ================= B · the queue; the shutter =================
  function shotQueue(t, lt, dur) {
    const sh = easeIn(clamp((t - SHUT + .25) / .25)), c = sh >= 1, a = t - SHUT, [jx, jy] = c && a < .25 ? shakeXY(t, 10) : [0, 0], p = eio(lt / 2.2);
    camBegin(540 + jx, 985 + jy, 1.0 + .012 * lt);
    idolHall('bH', sh);
    vOfficer(925, 1490, 16.5, { boilKey: 'bG', eyes: 'normal', mouth: c ? talk(t, SHUT, SHUT + .9, 'flat', 'open') : 'flat', handL: c ? [-5.4, -17] : [-3.2, -11], handR: [3.4, -10.6] });
    for (let i = 0; i < 6; i++) backPerson(520 - i * 98, 1472 + (i % 2) * 8, .62, 'bR' + i, i + 2);
    for (const [x, y, s, i] of [[690, 1478, .72, 0], [620, 1500, .8, 1], [700, 1550, .88, 2], [790, 1596, .96, 3], [850, 1672, 1.08, 4], [690, 1722, 1.16, 5]]) backPerson(x, y + (c ? 8 * s : 0), s, 'bQ' + i, i);
    pratham(330, 1830, 24, { look: 'sing', chest: badge, eyes: c ? 'sad' : 'happy', lookX: .9, lookY: c ? .4 : 0, brow: .6, mouth: c ? 'frown' : 'smile', hx: .7, handL: [-3.4, -10.6], handR: c ? [3.4, -10.6] : [5.0, -15.2], phones: false, sq: take(t, SHUT, .35).sq });
    letter('998', 330, 1830 - 14.05 * 24, 42, AB.red, { ink: false, rot: .04 });
    camEnd();
    if (c) sfx('DHADAAM!', 290, 960, 92, '#FFD25A', a, { life: .9 });
    caps(t); wipeIn(lt, ORW);
  }
  // ================= C · five songs sent; a cricket =================
  function shotMail(t, lt, dur) {
    const q = eio((t - CRICK) / .5); camBegin(540, lerp(930, 940, q), 1 + .03 * q);
    mailScreen('cM', Math.floor((lt + .3) / .34), clamp((t - CRICK + .5) / .55));
    if (t > CRICK + .1) { const a = t - CRICK - .1, hop = Math.abs(Math.sin(Math.min(a * 3.4, Math.PI * 2))); cricket(lerp(1040, 700, clamp(a / .95)), 1406 - hop * 66, 1.15, 'cC'); }
    camEnd(); caps(t); wipeOut(lt, dur, GREYW);
  }
  // ================= D · the desk =================
  function shotDesk(t, lt, dur) {
    cam(540, 1120, 690, 1.24 + .02 * lt);
    dullOffice('dO', { h: 5, m: 52 + lt }); const g = t > D0 + 1.3;
    pratham(545, 1960, 30, { messy: 1, bags: 1, eyes: g ? 'sad' : 'smug', lookX: -.2, lookY: .8, brow: g ? .5 : 0, mouth: g ? talk(t, D0 + 1.4, E0 - .6, 'frown', 'O') : 'flat', htilt: .13, hx: .12, handR: [2.7, -17.6], bendR: 1.3, handL: [-3.6, -11.6] });
    officeDesk('dD', { files: Math.min(7, 3 + Math.floor(lt * 1.4)) });
    camEnd(); caps(t); wipeIn(lt, GREYW); wipeOut(lt, dur, NIGHTW);
  }

  // ---------------- the street at night
  const PX = 330, EX = 745, BB = [650, 850, 640, 370];
  function street(key, t, o) {
    nightStreet(key, { lampX: o.lampX ?? 30 }); if (o.board !== false) billboard(...BB, key + ' bb', o.on ?? 1); if (o.dim) { boilSeed(key + ' dim'); paint(rectPts(BB[0] - BB[2] / 2 - 14, BB[1] - BB[3] / 2 - 14, BB[2] + 28, BB[3] + 28), { wash: '#1C2146', washOp: 190 * o.dim, ink: null }); } if (o.on === 0 && o.board !== false) { boilSeed(key + ' off'); paint(rectPts(BB[0] - BB[2] / 2, BB[1] - BB[3] / 2, BB[2], BB[3]), { wash: '#12142E', washOp: 205, ink: null }); }
    if (o.under) o.under();
    if (o.ek) { clayAura(EX, 1420, o.ek.aura ?? 1); eklavya(EX, FL, 25, { glove: 1, bow: 1, handR: [3.9, -12.4], ...o.ek }); }
    if (o.pr) pratham(o.px ?? PX, FL, 25, { messy: 1, bags: .7, ...o.pr });
  }
  // ================= E · someone else's album =================
  function shotBoard(t, lt, dur) {
    const w = clamp(lt / 1.3), up = t > E0 + 1.35, dn = t > DROP, z = eio((t - DROP) / .7);
    camBegin(lerp(540, 286, z), lerp(1010, 1260, z), lerp(1.0, 1.56, z));
    street('eS', t, { dim: z, px: lerp(-60, PX, easeOut(w)), pr: { walk: w < 1 ? t * 1.3 : null, eyes: dn ? 'sad' : up ? 'look' : 'smug', lookX: dn ? .1 : up ? .8 : .2, lookY: dn ? 1 : up ? -1 : .6, brow: .6, mouth: up && !dn ? 'O' : 'frown', hx: dn ? .05 : up ? .6 : .2, htilt: dn ? .12 : up ? -.1 : 0, dy: dn ? .25 * z : 0, handL: [-3.4, -10.6], handR: [3.4, -10.6] } });
    camEnd(); caps(t); wipeIn(lt, NIGHTW);
  }
  // ================= F · "That could be you one day." =================
  function shotVoice(t, lt, dur) {
    const p = eio((t - REVEAL) / .35), q = eio((t - NAME + .2) / 1.6);
    camBegin(lerp(lerp(286, 720, p), 560, q), lerp(1260, lerp(1275, 1290, q), p), lerp(lerp(1.56, 1.5, p), 1.14, q));
    street('fS', t, { dim: 1 - q, pr: { eyes: t > F0 + .35 ? 'wide' : 'sad', lookX: t > F0 + .35 ? 1 : 0, lookY: t > F0 + .35 ? 0 : 1, brow: 1, mouth: t > F0 + .35 ? 'O' : 'frown', hx: t > F0 + .35 ? .7 : .05, handL: [-3.4, -10.6], handR: [3.4, -10.6], sq: take(t, F0 + .35, .35).sq, emote: t > REVEAL + .5 ? '!!' : null, emoteK: popk(t, REVEAL + .5, 6), emoteAge: t - REVEAL },
      ek: { eyes: t < REVEAL + .8 ? 'look' : 'normal', lookX: -.7, lookY: t < REVEAL + .8 ? -.9 : 0, brow: .3, mouth: t < REVEAL + .2 ? 'open' : 'smile', hx: -.45, handL: [-3.5, -10.8] } });
    camEnd(); caps(t);
  }
  // ================= G, H · a race; a battle =================
  function shotAhead(t, lt, dur) {
    camBegin(385, 1262, 1.62 + .015 * lt); const s = t > G0 + 1;
    street('gS', t, { dim: 1, pr: { eyes: s ? 'sad' : 'wide', lookX: s ? .2 : .9, lookY: s ? .8 : 0, brow: .8, mouth: talk(t, G0 + .1, H0 - .6, 'frown', 'open'), hx: s ? .2 : .6, handL: s ? [-3.4, -10.6] : [-1.0, -14.2], handR: s ? [5.0, -13.4 + Math.sin(t * 6) * .3] : [3.4, -10.6], bendL: 1, bendR: .8 }, ek: { eyes: 'normal', lookX: -.9, mouth: 'flat', hx: -.5 } });
    camEnd(); caps(t);
  }
  function shotBattle(t, lt, dur) {
    const h = t > PLANT, s = t - PLANT, up = h ? 0 : eio((t - PLANT + .6) / .4), [jx, jy] = h && s < .3 ? shakeXY(t, 10) : [0, 0];
    camBegin(700 + jx, 1262 + jy, 1.5 + (h ? .05 : 0));
    street('hS', t, { dim: 1, pr: { eyes: 'wide', lookX: .9, brow: .6, mouth: 'flat', hx: .6 }, ek: { aura: h ? 1.5 : 1, eyes: 'normal', brow: -.6, lookX: -.7, mouth: talk(t, H0 + .1, I0 - .7, 'flat', 'open'), hx: -.35, handR: h ? [4.3, -9.4] : [3.9, -12.4 - up * 2.6], handL: h ? [-4.4, -16.8] : [-3.6, -11], bendL: 1, sq: h ? take(t, PLANT, .3).sq : 0 } });
    if (h && s < .7) { const k = s / .7; boilSeed('h ring'); paint(ellPts(EX + 90, FL + 20, 60 + 420 * k, 14 + 60 * k, 28), { wash: null, ink: '#FFD27A', sw: 2.4 * (1 - k) }); }
    camEnd(); if (h) sfx('THAK!', 810, 1330, 84, '#FFD27A', s, { life: .6 });
    if (t > I0 - .4) flash(clamp((t - I0 + .4) / .35), '#FFE2A0');
    caps(t);
  }

  // ================= I · Drona says no =================
  function shotRefuse(t, lt, dur) {
    const no = t > REFUSE, p = eio((t - REFUSE + .1) / .5);
    camBegin(lerp(540, 560, p), lerp(1250, 1262, p), lerp(1.08, 1.2, p));
    gurukul('iG'); if (lt < .4) flash(1 - lt / .4, '#FFE2A0');
    princeKid(1, 850, 1660, 17, { eyes: no ? 'smug' : 'normal', lookX: -.8, mouth: no ? 'smug' : 'flat', hx: -.5 }); princeKid(0, 938, 1690, 18, { eyes: 'normal', lookX: -.8, mouth: 'flat', hx: -.5, bow: true });
    drona(650, 1780, 24, { eyes: no ? 'closed' : 'normal', lookX: -.9, lookY: .3, brow: no ? -.3 : 0, hx: no ? .5 : -.5, mouth: no ? talk(t, REFUSE, REFUSE + .7, 'frown', 'open') : 'flat', handL: no ? [-5.8, -16.4] : [-3.4, -11.4], bendL: .8, handR: [3.4, -11.2] });
    eklavya(300, 1790, 21, { pray: no ? 0 : 1, eyes: no ? 'sad' : 'happy', lookX: .8, lookY: no ? .7 : -.3, mouth: no ? 'frown' : talk(t, I0 + .3, I0 + 1.9, 'smile', 'open'), hx: .5, quiver: false, handL: no ? [-3.4, -10.8] : null, handR: no ? [3.4, -10.8] : null, dx: -.9 * p, sq: take(t, REFUSE + .1, .3).sq });
    camEnd(); old(1); legendTag('MAHABHARATA · ADI PARVA 134', clamp(lt * 3)); caps(t); wipeOut(lt, dur, LEAFW);
  }
  // ================= K · the clay guru =================
  function shotClay(t, lt, dur) {
    const k = clamp((t - K0 - .2) / 1.5), f = t > FOLD;
    camBegin(530, 1310, 1.14 + .03 * lt); ekForest('kF', { time: 'day', treeX: 1180 });
    if (f) { boilSeed('k gl'); glow(700, 1380, 460, '#FFD87A', .6 * clamp((t - FOLD) * 2)); }
    clayDrona(700, 1660, 1.12, 'kC', k, { garland: f });
    const w = Math.sin(t * 9) * .5;
    eklavya(330, 1770, 23, { sit: 1, quiver: false, pray: f ? 1 : 0, eyes: f ? 'closed' : 'look', lookX: .9, lookY: f ? 0 : .1, mouth: f ? 'smile' : 'flat', hx: .5, lean: f ? 0 : .8, handL: f ? null : [1.6 + w, -13.2 - k * 2], handR: f ? null : [6.0 - w, -12.4 - k * 3], bendL: -.3, bendR: .4, onFace: null });
    camEnd(); old(1); legendTag('MAHABHARATA · ADI PARVA 134', 1); caps(t); wipeIn(lt, LEAFW);
  }
  // ---------------- Eklavya at practice: draws and looses every P seconds
  const AIM = { hx: .55, lookX: .9, eyes: 'normal', brow: -.5, bendR: .15, bendL: 1.5 };
  function archer(x, y, u, k, o = {}) { const q = { ...AIM, handR: [6.5, -16.7], handL: [lerp(1.2, -2.3, k), lerp(-16.8, -17.1, k)], mouth: 'flat', ...o }; eklavya(x, y, u, q); ekDraw(x, y, u, q, k); return q; }
  // ================= L · sun, rain, night =================
  function shotPractice(t, lt, dur) {
    const s = t < RAIN ? 0 : t < NIGHT ? 1 : 2, t0 = [L0, RAIN, NIGHT][s], a = t - t0, c = a / .7, ph = frac(c), n = [1, 5, 11][s] + Math.floor(c);
    camBegin(560, 1290, [1.06, 1.16, 1.26][s] + .05 * a); ekForest('lF' + s, { time: ['day', 'rain', 'night'][s], target: 1, targetX: 880 });
    clayDrona(585, 1560, .42, 'lC');
    const k = ph < .62 ? eio(ph / .5) : 0, fly = ph > .62, q = archer(300, FL, 23, k, { loose: fly, eyes: s === 1 ? 'angry' : 'normal', mouth: s === 2 ? 'frown' : 'flat', sweat: s === 0 });
    ekTarget(875, 1310, .8, 'lT', n);
    if (fly) { const f = (ph - .62) / .2; if (f < 1) arrowAt(lerp(470, 860, f), lerp(1356, 1310, f), -.08, 120, 'lA'); }
    camEnd(); if (s === 1) ekRain(1); if (a < .12 && s) flash(1 - a / .12, s === 1 ? '#DCEAF2' : '#34406E');
    old(1); legendTag('MAHABHARATA · ADI PARVA 134', 1); caps(t);
  }
  // ================= M · the dog =================
  function shotDog(t, lt, dur) {
    if (t < SHUTM) {
      const sh = t > SHOOT, bk = Math.max(0, Math.sin(lt * 11)), f = clamp((t - SHOOT) / .36);
      camBegin(560, 1330, 1.1); ekForest('mF', { time: 'gold' }); clayDrona(500, 1560, .42, 'mC');
      dog(840, 1750, 1.25, 'mD', { bark: bk, wag: 0, dy: -bk * 12 });
      archer(270, FL, 23, sh ? 0 : eio((t - M0 - .5) / .6), { loose: sh, eyes: sh ? 'angry' : lt < .8 ? 'closed' : 'normal', brow: -.8, lookY: .3, mouth: sh ? 'flat' : 'frown' });
      if (sh) for (let i = 0; i < 7; i++) { const g = clamp(f * 1.6 - i * .09); if (g > 0 && g < 1) arrowAt(lerp(440, 720, g), lerp(1356, 1530, g) + (i - 3) * 9, .52, 130, 'mA' + i); }
      camEnd(); for (let i = 0; i < 3; i++) sfx('BHOW!', [800, 640, 820][i], [1010, 900, 860][i], 84, '#FFE27A', lt - .15 - i * .57, { life: .5 });
      if (lt < .12) flash(1 - lt / .12, '#FBDCA0');
    } else {
      const a = t - SHUTM; camBegin(540, 1480, 1.7 + .04 * a); ekForest('mF2', { time: 'gold' });
      dog(590, 1740, 1.5, 'mD2', { arrows: 7, sit: 1, look: -.6, wag: a > 1.1 ? 1 : 0, rot: a < .25 ? .05 * Math.sin(a * 50) : 0 });
      camEnd(); if (a > .6) letter('. . .', 330, 690, 120, AB.cream, { screen: true, stroke: AB.ink, sw: .2, ink: false, rot: 0, pop: (a - .6) * 5 });
    }
    old(1); legendTag('MAHABHARATA · ADI PARVA 134', 1); caps(t);
  }
  // ================= N · "Who taught you?" "Drona." =================
  function shotWho(t, lt, dur) {
    if (t < ANS) {
      camBegin(530, 1310, 1.1 + .03 * lt); ekForest('nF', { time: 'gold', sunX: 900 });
      const L = { lookX: .9, hx: .55, eyes: 'wide', brow: 1 };
      princeKid(1, 190, 1740, 22, { ...L, mouth: 'O' }); princeKid(2, 790, 1730, 22, { ...L, mouth: 'O', sq: take(t, N0 + .1, .3).sq }); princeKid(0, 490, 1770, 25, { ...L, mouth: talk(t, N0 + .2, ANS - .4, 'O', 'open'), handR: [5.4, -14.4], bendR: .8, sq: take(t, N0 + .05, .35).sq });
      dog(905, 1810, .8, 'nD', { arrows: 7, sit: 1, sad: 1 }); camEnd();
    } else {
      const a = t - ANS; cam(520, 1060, 690, 1.5 + .03 * a); ekForest('nF2', { time: 'gold', treeX: 1200 }); boilSeed('n gl'); glow(790, 1420, 330, '#FFE69A', .7);
      clayDrona(790, 1620, .72, 'nC'); eklavya(440, 1750, 25, { pray: 1, eyes: 'happy', mouth: talk(t, ANS + .05, ANS + .8, 'smile', 'open'), hx: .2, bend0: .2 }); camEnd();
    }
    old(1); legendTag('MAHABHARATA · ADI PARVA 134', 1); caps(t);
  }
  // ================= O · the promise =================
  function shotPromise(t, lt, dur) {
    camBegin(530, 1300, 1.24 + .03 * lt); gurukul('oG', { dusk: 1, sunX: 540 }); const b = t > O0 + 2.3;
    drona(680, 1780, 26, { eyes: b ? 'closed' : 'normal', lookX: -.8, lookY: .6, worry: 1, brow: .2, hx: b ? .1 : -.45, mouth: 'frown', handL: [-6.4, -13.2], bendL: .5, handR: [3.4, -11.2] });
    princeKid(0, 400, 1790, 22, { eyes: 'teary', lookX: .8, lookY: -.7, brow: .8, mouth: talk(t, O0 + .2, O0 + 2.0, 'frown', 'open'), hx: .5, handR: [1.4, -14.0], bendR: 1 });
    camEnd(); old(1); legendTag('MAHABHARATA · ADI PARVA 134', 1); caps(t); wipeOut(lt, dur, GOLDW);
  }
  // ================= P · the fee =================
  function shotFee(t, lt, dur) {
    if (t < THUMB) {
      camBegin(540, 1290, 1.2 + .03 * lt); ekForest('pF', { time: 'gold', treeX: 1200 });
      drona(735, 1770, 26, { eyes: 'normal', lookX: -.9, lookY: .2, worry: .6, hx: -.5, mouth: talk(t, P0 + .3, THUMB - .3, 'frown', 'open'), handL: [-5.6, -15.0], bendL: .8, handR: [3.4, -11.2] });
      eklavya(330, 1780, 23, { pray: 1, bend0: .3, eyes: 'happy', lookX: .8, mouth: 'smile', hx: .5 }); camEnd(); wipeIn(lt, GOLDW);
    } else {
      const a = t - THUMB; camBegin(540, 1120, 1.0 + .05 * a); boilSeed('p dark'); paint(rectPts(-200, -200, W + 400, H + 400), { wash: '#2A161C', ink: null }); glow(560, 1150, 640, '#7A3A2A', .7);
      bigHand(500, 1300, 1.0, 'pH', { glow: .8 + .2 * Math.sin(a * 6) }); camEnd(); if (a < .12) flash(1 - a / .12, '#FFF2D0');
    }
    old(1); legendTag('MAHABHARATA · ADI PARVA 134', 1); caps(t);
  }
  // ================= Q · he gives it =================
  function shotGive(t, lt, dur) {
    if (t < CUT) {
      cam(540, 1000, 700, 1.72 + .05 * lt); ekForest('qF', { time: 'gold', treeX: 1200 }); boilSeed('q gl'); glow(540, 1260, 480, '#FFE2A0', .5);
      eklavya(540, 1780, 27, { quiver: false, eyes: t > Q0 + .9 ? 'happy' : 'normal', lookX: .1, mouth: 'smile', handL: [-3.0, -14.6], bendL: 1, handR: [3.4, -13.4], bendR: 1, armR: (u, sw) => { boilSeed('knife'); push(); rotate(-.9); paint(U([[-.25, 0], [.25, 0], [.34, -3.0], [0, -3.9], [-.25, -3.0]], u), { wash: '#DCE4EC', ink: EK.ink, sw: sw * .5 }); pop(); paint(ellPts(0, 0, .74 * u, .66 * u, 12), { wash: EK_PAL.skin, ink: EK.ink, sw: sw * .6 }); } }); camEnd();
    } else {
      const a = t - CUT; camBegin(540, 1330, 1.12 + .03 * a); ekForest('qG', { time: 'gold', treeX: 1200 });
      drona(800, 1770, 26, { eyes: a > .9 ? 'closed' : 'normal', lookX: -.7, lookY: .9, worry: 1, wet: .5, hx: -.35, mouth: 'frown', handL: [-3.4, -11], handR: [3.4, -11] });
      eklavya(330, 1790, 24, { sit: 1, wrap: 1, quiver: false, eyes: 'happy', lookX: .6, mouth: 'smile', hx: .4, bend0: .3, handL: [-2.6, -12.4], handR: [6.2, -11.4], bendR: .3, bendL: 1 }); dakshina(560, 1790, 1.0, 'qL');
      camEnd(); if (a < .5) flash(a < .28 ? 1 : 1 - (a - .28) / .22, '#FFFDF6');
    }
    old(1); legendTag('MAHABHARATA · ADI PARVA 134', 1); if (t < CUT || t > CUT + .3) caps(t);
  }
  // ================= R · the bow again =================
  function shotAgain(t, lt, dur) {
    const g = t > AGAIN, k = g ? eio((t - AGAIN - .1) / .9) : eio(lt / .6), rel = g ? t > LOOSE : lt > .9, a = g ? t - LOOSE : lt - .9;
    camBegin(560, 1290, (g ? 1.2 : 1.08) + .03 * lt); ekForest('rF' + g, { time: g ? 'gold' : 'rain', target: 1, targetX: 880 }); clayDrona(712, 1560, .36, 'rC');
    boilSeed('r fallen'); for (let i = 0; i < (g ? 9 : 4); i++) arrowAt(560 + hash(i * 3) * 270, 1700 + hash(i * 7) * 110, .3 + hash(i) * .5, 130, 'rf' + i);
    ekTarget(875, 1310, .8, 'rT', g && a > .14 ? 1 : 0);
    archer(300, FL, 23, rel ? 0 : k, { loose: rel, glove: g, wrap: !g, eyes: g ? 'angry' : rel ? 'sad' : 'normal', lookY: !g && rel ? .8 : 0, mouth: g ? (rel && a > .25 ? 'smile' : 'flat') : 'frown', dx: !rel && !g ? Math.sin(t * 40) * .06 : 0 });
    if (rel && !g && a < .5) arrowAt(lerp(450, 640, a / .5), 1350 + 340 * (a / .5) ** 2, .2 + a * 2, 130, 'rA'); if (rel && g && a < .14) arrowAt(lerp(470, 860, a / .14), lerp(1356, 1310, a / .14), -.08, 130, 'rA2');
    if (g && a > .14) sparkleBurst(880, 1310, 110, a - .14, 'rS', 9);
    camEnd(); if (!g) ekRain(.8); if (g && a > .14) sfx('THAK!', 640, 770, 96, '#FFD27A', a - .14, { life: .8 }); if (g && t - AGAIN < .12) flash(1 - (t - AGAIN) / .12, '#FBDCA0');
    old(1); legendTag(g ? 'DRONA PARVA 181: "GLOVES OF LEATHER"' : 'MAHABHARATA · ADI PARVA 134', 1); caps(t); wipeOut(lt, dur, GOLDW);
  }
  // ================= S · a king =================
  function shotKing(t, lt, dur) {
    cam(540, 1000, 690, 1.12 + .04 * eio(lt / 3)); ekForest('sF', { time: 'gold', treeX: 1200 }); boilSeed('s gl'); glow(540, 1260, 640, '#FFE08A', .75); for (const [x, c] of [[120, '#A83226'], [965, '#3E7038']]) kuruBanner(x, 1560, 560, c, 'sB' + x);
    const ch = i => Math.abs(Math.sin(t * 5 + i)) * .5; for (const [i, x, y] of [[2, 170, 1700], [1, 900, 1700]]) nishad(i, x, y, 20, { eyes: 'happy', mouth: 'grin', armR: ekSpear, handR: [4.2, -16.5 - ch(i)], handL: [-3.4, -11], dy: -ch(i) * .3, topknot: true });
    boilSeed('s rock'); paint([[330, 1840], [350, 1745], [430, 1716], [660, 1716], [735, 1750], [755, 1840]], { wash: '#8E8A86', fill: '#5E5A5A', fillOp: 60, tex: .6, ink: EK.ink, sw: 1.7, curv: .2 });
    const up = eio((t - S0 - .9) / .4); eklavya(540, 1735, 26, { king: 1, glove: 1, bow: 1, eyes: 'normal', brow: -.2, mouth: up > .5 ? 'grin' : 'smile', handR: [lerp(3.9, 5.2, up), lerp(-12.4, -19.0, up)], handL: [-3.5, -11.0], bendR: .8 }); nishad(0, 300, 1820, 20, { eyes: 'happy', mouth: 'open', handL: [-4.6, -21 - ch(4)], handR: [4.6, -21 - ch(4)], dy: -ch(4) * .3 });
    sparkleBurst(700, 1210, 200, t - S0 - 1.2, 'sS', 12); camEnd(); old(1); legendTag('SABHA PARVA 43, 52', 1); caps(t); wipeIn(lt, GOLDW); wipeOut(lt, dur, NIGHTW);
  }

  // ================= T · "asking a billboard for permission" =================
  function shotAskBoard(t, lt, dur) {
    camBegin(540, 1010, 1.0 + .01 * lt); street('tS', t, { pr: { eyes: t > T0 + 1.5 ? 'look' : 'wide', lookX: .7, lookY: t > T0 + 1.5 ? -1 : 0, brow: .7, mouth: 'flat', hx: .5, handL: [-3.4, -10.6], handR: [3.4, -10.6] }, ek: { eyes: 'normal', lookX: -.9, brow: .5, mouth: talk(t, T0 + .15, U0 - .6, 'flat', 'open'), hx: -.45, handL: t > T0 + .9 ? [-4.4, -25.5] : [-4.6, -14], bendL: .7 } });
    camEnd(); caps(t); wipeIn(lt, NIGHTW);
  }
  // ================= U · a path in the dirt =================
  function shotPath(t, lt, dur) {
    const k = eio((t - U0 - .9) / 1.5); camBegin(560, 1290, 1.28 + .02 * lt);
    street('uS', t, { board: false, under: () => { if (k > 0) { const P = [[EX - 110, FL - 46], [EX - 200, FL - 20], [EX - 290, FL - 54], [PX + 60, FL - 34]], A = through(P), n = Math.max(3, Math.round(A.length * k)), Q = A.slice(0, n); boilSeed('u path'); for (const p of Q) if (hash(p[0]) > .3) glow(p[0], p[1], 100, '#FFC25A', .4); paint(ribbon(Q, 34, 20), { wash: '#FFD87A', ink: null }); } },
      pr: { eyes: k > .6 ? 'wide' : 'normal', lookX: .6, lookY: k > .2 ? 1 : 0, brow: .7, mouth: k > .6 ? 'O' : 'flat', hx: .45 }, ek: { eyes: 'normal', lookX: -.8, lookY: k > 0 ? .5 : 0, mouth: talk(t, U0 + .15, V0 - .6, 'flat', 'open'), hx: -.4, handL: k > 0 ? [-6.0, -11.0 + Math.sin(t * 3) * .3] : [-4.6, -15.2], bendL: .6, lean: -.3 * k } });
    camEnd(); caps(t);
  }
  // ================= V · the billboard goes dark; the lamp finds him =================
  function shotOwn(t, lt, dur) {
    const d = t > DARK, a = t - DARK, fl = d && a < .35 ? (Math.sin(a * 70) > 0 ? 1 : 0) : d ? 0 : 1, k = eio((a - .3) / .5);
    camBegin(540, lerp(1020, 1070, eio(a)), 1.02 + .02 * lt); street('vS', t, { on: fl, lampX: 20, under: () => { if (k > 0) { boilSeed('v spot'); paint([[PX - 30, 300], [PX + 30, 300], [PX + 210, FL + 30], [PX - 210, FL + 30]], { wash: '#FFE9B0', washOp: 80 * k, ink: null }); paint(ellPts(PX, FL + 26, 210, 40, 24), { wash: '#FFE9B0', washOp: 150 * k, ink: null }); glow(PX, 1400, 420, '#FFE9B0', .55 * k); } },
      pr: { eyes: k > .4 ? 'wide' : 'look', lookX: k > .4 ? 0 : .6, lookY: k > .4 ? -.8 : -.9, brow: .9, mouth: k > .4 ? 'O' : 'flat', hx: k > .4 ? 0 : .4, handL: k > .4 ? [-4.4, -13] : [-3.4, -10.6], handR: k > .4 ? [4.4, -13] : [3.4, -10.6] }, ek: { eyes: 'normal', lookX: -.8, brow: -.2, mouth: talk(t, V0 + .1, W0 - 1.2, d ? 'smile' : 'flat', 'open'), hx: -.4, handL: [-5.8, -15.6], bendL: .6 } });
    camEnd(); caps(t);
  }
  // ================= W · "how do I start over?" =================
  function shotHow(t, lt, dur) {
    camBegin(385, 1232, 1.62 + .02 * lt); street('wS', t, { on: 0, pr: { eyes: 'sad', lookX: .7, lookY: .1, brow: .9, mouth: talk(t, W0 + .1, X0 - .5, 'frown', 'open'), hx: .45, handL: [-4.6, -13.4], handR: [4.6, -13.4], bendL: .9, bendR: .9 }, ek: { eyes: 'normal', lookX: -.9, mouth: 'smile', hx: -.5 } }); camEnd(); caps(t);
  }
  // ================= X · "Start here." The clay figure; he's gone =================
  function shotHere(t, lt, dur) {
    const g = clamp((t - GONE) / .6), h = eio((t - X0 - 1.2) / .4); camBegin(560, 1290, 1.24 + .02 * lt);
    street('xS', t, { on: 0, board: false, pr: { eyes: g > .5 ? 'happy' : h > .5 ? 'look' : 'normal', lookX: h > .5 ? .5 : .7, lookY: h > .5 ? .8 : 0, brow: .6, mouth: g > .5 ? 'smile' : h > .5 ? 'O' : 'flat', hx: .4, handR: [lerp(3.4, 5.4, h), lerp(-10.6, -13.6, h)], handL: [-3.4, -10.6], bendR: .6, armR: h > .9 ? (u, sw) => clayDoll(0, -.3 * u, .2, 'x doll') : null },
      ek: g < .35 ? { eyes: 'normal', lookX: -.8, mouth: talk(t, X0 + .1, GONE - .5, 'smile', 'open'), hx: -.45, handL: [lerp(-3.6, -7.6, h), lerp(-11, -13.8, h)], bendL: .3, aura: 1 + g * 3, armL: h > .2 && h <= .9 ? (u, sw) => clayDoll(0, -.3 * u, .2, 'x doll') : null } : null });
    if (g > 0) { const q = g < .35 ? g / .35 : 1 - (g - .35) / .65; boilSeed('x gone'); for (const y of [1120, 1290, 1460, 1630]) glow(EX, y, 260, '#FFE9B0', q); sparkleBurst(EX, 1360, 330, t - GONE, 'xS', 16); }
    camEnd(); caps(t); wipeOut(lt, dur, ORW);
  }

  // ================= Y · the bedroom becomes a stage =================
  function shotBuild(t, lt, dur) {
    const b = clamp((lt - .2) / 2.1), on = t > LAMP, a = t - LAMP; camBegin(540, 1290, 1.06 + (on ? .05 * eio(a / .6) : 0)); studioRoom('yR', b); bedEdge('yB', 1690);
    if (on) { boilSeed('y spot'); glow(540, 1300, 520, '#FFE9B0', .7); }
    const bs = !on && lt > .2, w = Math.sin(t * 14);
    if (b > .8) { boilSeed('y stool'); paint(rectPts(870, 1560, 150, 26), { wash: '#9A6A4A', ink: ST.ink, sw: 1.3 }); for (const q of [885, 995]) paint(rectPts(q, 1586, 16, 190), { wash: '#7A4E32', ink: ST.ink, sw: 1 }); clayDoll(980, 1556, .22, 'yD'); bedLamp(905, 1560, .9, 'yL', on ? 1 : 0, -1); }
    pratham(540, FL + 20, 26, { look: 'sing', eyes: on ? 'happy' : 'look', lookX: bs ? Math.sin(t * 2.6) : 0, lookY: -.7, mouth: on ? 'grin' : 'smile', handL: bs ? [-5.0, -22 + w * .9] : [-3.6, -11], handR: bs ? [5.0, -22 - w * .9] : on ? [3.0, -14.2] : [3.6, -11], bendL: .8, bendR: .8, hx: bs ? Math.sin(t * 2.6) * .5 : 0, sq: on ? take(t, LAMP, .3).sq : 0 });
    if (b > .6) micStand(640, FL + 70, 530 * popk(t, Y0 + 1.5, 4), 'yM', { s: 1.1 });
    camEnd(); if (on) sfx('CLICK!', 780, 900, 74, '#FFE9B0', a, { life: .7 }); else for (let i = 0; i < 3; i++) sfx('THAK!', [250, 760, 330][i], [820, 860, 1000][i], 62, '#FFD27A', lt - .35 - i * .6, { life: .45 });
    caps(t); wipeIn(lt, ORW);
  }
  // ================= Z · 11 views; the next morning =================
  const inVideo = (t, look = 'sing') => (x, y, s) => { boilSeed('iv'); paint(rectPts(x - 290 * s, y - 470 * s, 580 * s, 740 * s), { wash: ST.sheet, fill: ST.sheetDk, fillOp: 50, tex: .5, ink: null }); vBulbs(x - 290 * s, y - 420 * s, x + 290 * s, y - 420 * s, 40 * s, 'iv b', 1, 9); glow(x, y - 60 * s, 330 * s, '#FFE9B0', .7); pratham(x - 20 * s, y + 500 * s, 31 * s, { look, noShadow: true, phones: true, eyes: 'closed', brow: .5, mouth: sing(t), htilt: Math.sin(t * 2.4) * .07, handR: [1.7, -15.6], armR: micHand, bendR: 1.3, handL: [-4.8, -15 + Math.sin(t * 2.4)] }); };
  function shotEleven(t, lt, dur) {
    if (t < DAWN) {
      camBegin(540, 960, 1); boilSeed('z bg'); paint(rectPts(-60, -60, W + 120, H + 120), { wash: '#4A4674', ink: null }); glow(520, 1040, 640, '#8A7AC8', .5);
      videoPhone(500, 1090, .84, 'zP', { views: [0, 3, 7, 11][Math.min(3, Math.floor(lt / .3))], prog: lt / 3, inner: inVideo(t) }); camEnd();
    } else {
      const a = t - DAWN; camBegin(530, 1330, 1.16 + .02 * a); studioRoom('zR', 1, { day: 1 }); bedEdge('zB', 1690); const sx = 905; boilSeed('z stool'); paint(rectPts(830, 1560, 150, 26), { wash: '#9A6A4A', ink: ST.ink, sw: 1.3 }); for (const q of [845, 955]) paint(rectPts(q, 1586, 16, 190), { wash: '#7A4E32', ink: ST.ink, sw: 1 }); clayDoll(sx, 1556, .3, 'zD');
      const k = Math.sin(t * 7) * .5; pratham(500, 1800, 27, { look: 'sing', sit: 1, eyes: 'closed', brow: .5, mouth: sing(t), htilt: Math.sin(t * 2.2) * .07, handL: [-2.6 + k, -10.6], handR: [2.9 + k, -10.8], bendL: .9, bendR: .9 }); harmonium(505, 1840, 1.0, 'zH'); floatNotes(700, 1300, a + 1.2, 'zN', 5, '#FFF5D0'); camEnd(); if (a < .15) flash(1 - a / .15, '#FFF2C8');
      letter('6:00 AM', 250, 740, 66, AB.cream, { screen: true, stroke: AB.ink, sw: .2, ink: false, rot: -.05, pop: (a - .1) * 5 });
    }
    caps(t);
  }
  // ================= AA · the desk, smiling; the evening gig =================
  function shotBalance(t, lt, dur) {
    if (t < GIG) {
      cam(540, 1120, 690, 1.24); dullOffice('wO', { joy: 1, h: 10, m: 10 }); const w = Math.sin(t * 12) * .3;
      pratham(545, 1960, 30, { eyes: 'happy', mouth: 'smile', htilt: Math.sin(t * 5) * .09, dy: -Math.abs(Math.sin(t * 5)) * .12, hx: -.2, handL: [-3.0, -12.2 + w], handR: [2.0, -12.2 - w] }); floatNotes(760, 1290, lt + 1, 'wN', 4); officeDesk('wD', { files: 2 }); camEnd();
    } else {
      const a = t - GIG; camBegin(540, 1240, 1.1 + .03 * a); cafeSet('gC', { banner: 1 }); pratham(540, 1670, 24, { look: 'sing', eyes: 'happy', mouth: sing(t, 6), handR: [1.5, -15.5], armR: micHand, bendR: 1.3, handL: [-5.6, -18 + Math.sin(t * 5)], dy: -Math.abs(Math.sin(t * 5)) * .25, htilt: Math.sin(t * 5) * .06 }); floatNotes(720, 1250, a + 1, 'gN', 5);
      for (let i = 0; i < 5; i++) backPerson(110 + i * 215, 1990 + (i % 2) * 30, 1.15, 'gB' + i, i + 3); camEnd(); if (a < .12) flash(1 - a / .12, '#FFE0A0');
    }
    caps(t); wipeOut(lt, dur, ['#C8307A', '#F8A04A']);
  }
  // ---------------- his stage
  function bigStage(key, t) { const by = 530; stageSet(key, { k: 1, col: '#FFD9A0' }); for (const [x, c] of [[150, '#FF7AB0'], [930, '#7AC8FF']]) { boilSeed(key + x); paint([[x - 20, -200], [x + 20, -200], [540 + (540 - x) * .3 + 190 + Math.sin(t * 2 + x) * 40, 1700], [540 + (540 - x) * .3 - 190 + Math.sin(t * 2 + x) * 40, 1700]], { wash: c, washOp: 46, ink: null }); } vBulbs(-40, by, 540, by, 60, key + 'b1', 1, 11); vBulbs(540, by, 1120, by, 60, key + 'b2', 1, 11); }
  // ================= BB · the numbers; the crowd =================
  function shotBlow(t, lt, dur) {
    if (t < CROWD) {
      camBegin(540, 960, 1); boilSeed('b bg'); paint(rectPts(-60, -60, W + 120, H + 120), { wash: '#C8307A', ink: null }); glow(520, 1040, 700, '#F8A04A', .7); const k = Math.pow(clamp(lt / 1.6), 3);
      const [jx, jy] = lt > 1.3 ? shakeXY(t, 5) : [0, 0]; videoPhone(500 + jx, 1090 + jy, .84, 'bP', { views: 11 * Math.pow(1.2e6 / 11, easeOut(clamp(lt / 1.7)) * .5 + k * .5), prog: .8, inner: inVideo(t, 'star') });
      boilSeed('b hearts'); for (let i = 0; i < 12; i++) { const q = frac(lt * .8 + hash(i)); if (lt * .8 + hash(i) < .6) continue; paint(heartPts(760 + Math.sin(q * 7 + i) * 70 + hash(i * 3) * 70, 1420 - q * 760, 22 + 16 * hash(i * 5)), { wash: i % 2 ? '#FF5A7A' : '#FFD25A', ink: AB.ink, sw: 1 }); } camEnd(); wipeIn(lt, ['#C8307A', '#F8A04A']);
    } else {
      const a = t - CROWD; camBegin(540, lerp(1180, 1150, eio(a / 2)), 1.02 + .03 * a); bigStage('bS', t); pratham(540, 1620, 21, { look: 'star', phones: false, eyes: 'happy', mouth: 'grin', handR: [5.4, -20.5], armR: micHand, bendR: .8, handL: [-5.2, -14.2], dy: -Math.abs(Math.sin(t * 4.4)) * .2 }); crowdFront('bC', { y: 1610, up: .75 }); camEnd();
      for (let i = 0; i < 3; i++) sfx(['LA LA LA!', 'LA LA!', 'LA LA LA!'][i], [270, 790, 430][i], [900, 1010, 1280][i], 74, ['#FFE27A', '#FF9AC8', '#9AE0FF'][i], a - .1 - i * .5, { life: 1.0 }); if (a < .15) flash(1 - a / .15, '#FFFDF6');
    }
    caps(t);
  }
  // ================= CC · the moral, the ask =================
  function shotStage(t, lt, dur) {
    const p = eio(lt / 4); camBegin(540, lerp(1235, 1215, p), lerp(1.2, 1.1, p)); bigStage('cS', t); const b = Math.abs(Math.sin(t * 4.4));
    const ek = clamp((lt - 1.2) / .6) * (1 - clamp((t - CARD + .9) / .5)); if (ek > 0) { clayAura(850, 1350, 1.4 * ek); if (ek > .5) eklavya(850, 1680, 21, { glove: 1, bow: 1, handR: [3.9, -12.4], eyes: 'happy', mouth: 'smile', hx: -.35, handL: [-3.6, -17.8], bendL: 1 }); else sparkleBurst(850, 1380, 210, ek * .8, 'cSp', 12); }
    megha(235, 1700, 23, { boilKey: 'indie', seed: 63, hair: 'open', specs: false, lanyard: false, watch: false, bindi: false, chest: guitarChest(), handL: [-2.6, -12.2 + Math.sin(t * 8.8) * .5], handR: [4.9, -14.6], eyes: 'happy', mouth: sing(t + .4), hx: .25, dy: -b * .12, pal: { kurta: '#E8B43A', kurtaDk: '#B8862E', print: '#FFF5E2', skin: '#C88E62', skinDk: '#A06A40', skinLt: '#E6B288' } });
    pratham(530, 1720, 26, { look: 'star', phones: false, eyes: 'closed', brow: .5, mouth: sing(t), handR: [1.6, -15.6], armR: micHand, bendR: 1.3, handL: [-5.4, -17.4 + Math.sin(t * 2.2) * .8], htilt: Math.sin(t * 2.2) * .06, dy: -b * .1 });
    crowdFront('cC', { y: 1800, up: .55 }); camEnd();
    if (t > ASK - .1) { boilSeed('ask band'); paint(rrPts(-80, 1288, W + 160, 222, 20), { wash: '#1A1430', washOp: 205 * clamp((t - ASK + .1) * 5), ink: null }); }
    caps(t);
  }
  function shotCard(t, lt, dur) { card9(t, CARDC); if (lt < .3) { flushLetters(); iris(540, 960, lerp(0, 1500, easeIn(lt / .3)), AB.peach); } }

  shots([[0, shotHook], [B0, shotQueue], [C0, shotMail], [D0, shotDesk], [E0, shotBoard], [F0, shotVoice], [G0, shotAhead], [H0, shotBattle], [I0, shotRefuse], [K0, shotClay], [L0, shotPractice], [M0, shotDog], [N0, shotWho], [O0, shotPromise],
    [P0, shotFee], [Q0, shotGive], [R0, shotAgain], [S0, shotKing], [T0, shotAskBoard], [U0, shotPath], [V0, shotOwn], [W0, shotHow], [X0, shotHere], [Y0, shotBuild], [Z0, shotEleven], [AA0, shotBalance], [BB0, shotBlow], [CC0, shotStage], [CARD, shotCard]]);
})();
