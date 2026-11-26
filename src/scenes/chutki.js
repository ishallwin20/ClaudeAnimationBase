// chutki.js: "Everyone got a job serving RAM. HANUMAN got… NOTHING." (ad 117, standalone Hanuman reel, Painted, ~75 s,
// Bangers captions, retro SFX, no voice). The chutki-seva legend (told in homes and katha, not in Valmiki or the Manas;
// the reel says so): Sita and Ram's brothers split every seva among themselves; Hanuman finds the one left, snapping
// his fingers when Ram yawns; he watches Ram's face all day; sent out at night, he snaps outside the door all night;
// Ram yawns with every snap so none goes to waste; at dawn Sita brings him back to Ram's side.
// STORYBOARD.md has the plan and the sources; sets and props are in chutki_props.js. All times are video time (t);
// tools/chutki_sfx.mjs uses the same constants.
(() => {
  // ---- time constants (keep in sync with STORYBOARD.md and tools/chutki_sfx.mjs)
  const SMALL = 2.2, TEAR = 2.9;
  const B0 = 4.6;
  const C0 = 9.6, POPS = [10.2, 10.6, 11.0, 11.4, 11.8, 12.2, 12.6, 13.0], FIVE = 13.6;
  const D0 = 14.8, END_D = 17.6;
  const E0 = 19.6, YAWN1 = 20.5, EAR = 21.5, BULB = 22.6;
  const F0 = 24.2, SNAP1 = 24.75, LISTF = 26.2, ROW = 26.8;
  const G0 = 29.4, BFLY = 30.0, LAND = 31.0, GLANCE = 31.8, GYAWN = 33.0, GSNAP = 33.25;
  const H0 = 34.8;
  const I0 = 39.8, ISNAPS = Array.from({ length: 7 }, (_, i) => I0 + .7 + i * .62);
  const J0 = 45.0, JSNAPS = [45.5, 46.9, 48.3, 49.7], WAKE = 46.4;
  const K0 = 50.6, PEEK = 52.2;
  const L0 = 56.0, OPEN = 56.5, MELT = 57.7, LEAD = 59.0;
  const M0 = 61.4, PULL = 62.6, FAKE = 63.3, MSNAP = 64.2;
  const N0 = 66.6, NYAWN = 67.0, NSNAP = 68.2, CHIPS = 68.6, CARD = 71.6;
  const CARDC = hsCardTimes(CARD);

  const GOLDC = '#F5C542';
  const popk = (t, t0, k = 4) => backOut(clamp((t - t0) * k));
  const wipeIn = (lt, cols) => { if (lt < .3) { flushLetters(); brushWipe(.5 + lt / .6, cols); } };
  const wipeOut = (lt, dur, cols) => { if (lt > dur - .3) { flushLetters(); brushWipe((lt - (dur - .3)) / .6, cols); } };
  const talk = (t, a, b, rest = 'smile', open = 'open') => (t > a && t < b && Math.sin((t - a) * 19) > -.2) ? open : rest;
  const blinkAt = (t, t0, d = .13) => t > t0 && t < t0 + d;
  const kick = (t, t0) => t > t0 ? .05 * Math.exp(-(t - t0) * 6) * Math.cos((t - t0) * 20) : 0;
  const hearts = (x, y, t, t0, key, n = 3) => { if (t < t0) return; boilSeed(key); for (let i = 0; i < n; i++) { const a = t - t0 - i * .22; if (a < 0 || a > 1.6) continue; const px = x + (i - 1) * 46 + Math.sin(a * 5 + i) * 14, py = y - a * 150, s = 22 * backOut(clamp(a * 4)) * (1 - clamp((a - 1.1) / .5)); paint(heartPts(px, py, s), { wash: '#F2557A', ink: HSK.ink, sw: .8 }); } };
  // a hand target (narada rig, standing-frame u) that lands on the world point (wx, wy)
  const handAt = (x, y, u, o, wx, wy) => [(wx - x) / u - (o.dx || 0), (wy - y) / u - (o.dy || 0) - (o.sit ? 8.6 : 0)];
  const lastOf = (t, times) => { let a = -1; for (const s of times) if (t >= s) a = s; return a; };
  // a yawn's shape: opens over .35 s, holds, closes over .3 s (0..1)
  const yawnK = (t, t0, d = 1.1) => t < t0 || t > t0 + d ? 0 : Math.min(easeOut(clamp((t - t0) / .35)), 1 - easeIn(clamp((t - (t0 + d - .3)) / .3)));
  const yawnHand = (x, y, u, o, mo) => handAt(x, y, u, o, mo[0] - 2.3 * u, mo[1] + 1.9 * u);   // a hand by the chin, the yawn left clear
  const snapL = k => (u, sw) => { push(); scale(-1, 1); ckSnapHand(u, sw, k); pop(); };   // the snapping hand, mirrored for the left
  const yawnFace = k => k > .05 ? { mouth: 'yawn', yawnK: k, eyes: k > .3 ? 'closed' : 'happy', htilt: -.07 * k, brow: .4 * k } : {};
  const COURTW = [P1.hall, P1.pillar], NIGHTW = [CK.night, CK.nightLt], WARMW = [HSK.marigold, HSK.petal], DAWNW = [CK.dawnHi, CK.dawnLo];

  // ---- the cast's fixed options
  const HN = { boilKey: 'hanu', seed: 60, gada: 0 };
  const RM = { boilKey: 'ram', seed: 62, kodanda: false };
  const sita = (x, y, u, o = {}) => parvati(x, y, u, { boilKey: 'sita', seed: 63, ...o, pal: { ...SITA_PAL, ...(o.pal || {}) }, ...SITA_SKIN });
  const BHARAT_PAL = { skin: RAM.skin, skinDk: RAM.skinDk, skinLt: RAM.skinLt, ink: RAM.ink, dhoti: '#8E6AD2', dhotiDk: '#6A4AA8', dhotiLt: '#B89AEA', border: '#F2C230', shawl: '#E8DCC0', shawlDk: '#BDAF90' };
  const SHATRU_PAL = { dhoti: '#46A874', dhotiDk: '#2E7A52', dhotiLt: '#7ACC9E', border: '#F2C230', shawl: '#C8323A', shawlDk: '#962338' };
  const lak = (x, y, u, o = {}) => lakshman(x, y, u, { boilKey: 'lak', seed: 64, kodanda: false, ...o });
  const bha = (x, y, u, o = {}) => ram(x, y, u, { boilKey: 'bha', seed: 65, crown: 'small', kodanda: false, ...o, pal: { ...BHARAT_PAL, ...(o.pal || {}) } });
  const sha = (x, y, u, o = {}) => lakshman(x, y, u, { boilKey: 'sha', seed: 66, kodanda: false, ...o, pal: { ...SHATRU_PAL, ...(o.pal || {}) } });

  // ---- every caption: [text, y, t0, life, size, colour]
  const two = (a, b, t0, life, sa = 72, sb = 76, gold = 1) => [[a, 470, t0 + .1, life - .1, sa, gold === 0 ? GOLDC : undefined], [b, 470 + (sa + sb) * .68, t0 + .35, life - .35, sb, gold === 1 ? GOLDC : undefined]];
  const CAPS = [
    ['A LEGEND EVERY DADI KNOWS', 452, SMALL, B0 - .1 - SMALL, 44], ['EVERYONE GOT A JOB SERVING RAM.', 530, -1, B0 + .9, 70], ['HANUMAN GOT… NOTHING.', 632, -1, B0 + .9, 100, GOLDC],
    ...two('AFTER RAM BECAME KING, HANUMAN', 'DID EVERY SINGLE SEVA HIMSELF.', B0, 5.0, 66, 70, -1),
    ...two('SO SITA AND RAM\'S BROTHERS', 'SPLIT EVERY SEVA AMONG THEMSELVES.', C0, 5.2, 72, 58, -1),
    ...two('HANUMAN READ IT TWICE.', 'HIS NAME WASN\'T ON IT.', D0, 4.8, 80, 84),
    ['THEN…', 474, E0 + .1, 4.4, 80], ['RAM YAWNED.', 574, YAWN1 + .3, E0 + 4.5 - YAWN1 - .3, 116, GOLDC],
    ...two('IN INDIAN HOMES, YOU SNAP WHEN SOMEONE YAWNS.', 'NOBODY HAD TAKEN THAT JOB!', F0, 5.2, 50, 78),
    ...two('FROM THEN ON, HE WATCHED', 'RAM\'S FACE ALL DAY. NOT ONE BLINK.', G0, 5.4, 74, 62, -1),
    ...two('AT NIGHT, SITA SENT HIM OUT.', '"BUT WHAT IF HE YAWNS IN HIS SLEEP?!"', H0, 5.0, 74, 56),
    ...two('SO HE SAT OUTSIDE THE DOOR…', 'AND SNAPPED. ALL. NIGHT.', I0, 5.2, 72, 84),
    ...two('AND INSIDE, RAM COULDN\'T STOP YAWNING.', 'ONE YAWN FOR EVERY SNAP.', J0, 5.6, 56, 76),
    ...two('BECAUSE RAM WOULDN\'T LET', 'A SINGLE SNAP GO TO WASTE.', K0, 5.4, 80, 78),
    ...two('AT DAWN, SITA FOUND HIM STILL SNAPPING…', 'AND BROUGHT HIM BACK TO RAM\'S SIDE.', L0, 5.4, 54, 60, -1),
    ...two('THE SMALLEST SEVA ON THE LIST…', 'KEPT HANUMAN CLOSEST TO RAM.', M0, 5.2, 70, 78),
    ['WHO IN YOUR HOUSE STILL', 462, N0 + .1, 4.9, 80], ['SNAPS AT A YAWN?', 560, N0 + .35, 4.65, 104, GOLDC], ['COMMENT BELOW', 650, N0 + 1.4, 3.6, 48],
  ];
  const caps = t => { for (const [txt, y, t0, life, size, color] of CAPS) caption(txt, y, t - t0, { life, size, color }); };

  // ================= A · the hook: Hanuman and the list without his name =================
  const AX = 560, AY = 1780, AU = 22;
  function listInHands(x, y, u, o, w, lo) {   // the list's rod held in both hands at the chest
    const hl = naradaLocal(x, y, u, o, -2.6, -14.6), hr = naradaLocal(x, y, u, o, 2.6, -14.6);
    ckList((hl[0] + hr[0]) / 2, (hl[1] + hr[1]) / 2 - 6, w, lo);
  }
  function shotHook(t, lt, dur) {
    camBegin(540, 1250 - lt * 3, 1.2 + .014 * lt);
    warmBack(t, 'wbA', 540, 1250);
    boilSeed('floorA'); paint(rectPts(-300, 1780, W + 600, 900), { wash: '#E8B07A', ink: null });
    const sad = t > TEAR - .4, o = { ...HN, boilKey: 'ha', lookX: 0, lookY: sad ? -.1 : lerp(.3, .95, clamp(t / 2.4)), bow: sad ? .05 : .22, eyes: sad ? 'teary' : 'look', mouth: sad ? 'wobble' : 'flat', blush: .2,
      handL: [-2.6, -14.6], handR: [2.6, -14.6], bendL: 1, bendR: 1, tail: 'droop', tailSway: t * .8, brow: sad ? -.4 : 0 };
    hanuman(AX, AY, AU, o);
    listInHands(AX, AY, AU, o, 210, { key: 'listA', n: 8, len: 300, curl: 0, spill: 1 });
    if (sad) { const hd = naradaHead(AX, AY, AU, o); tears(hd[0] - 30, hd[1] + 18, (t - TEAR) * .7, 'aTear', 1); }
    camEnd();
    caps(t);
    wipeOut(lt, dur, COURTW);
  }

  // ================= B · the court: Hanuman does every seva himself; the others can't get near =================
  const TX = 520, TY = 1400, TU = 22;
  function shotCourt(t, lt, dur) {
    camBegin(540, 1180, 1.0 + .01 * lt);
    court(t, 'ctB');
    throne(TX, TY, 400, 'thB');
    ram(TX, TY, TU, { ...RM, sit: 1, mudra: 1, eyes: blinkAt(t, 7.2) ? 'closed' : 'happy', mouth: 'smile', lookX: .5, lookY: .3, hx: .2 });
    // Hanuman at Ram's feet: fanning with one hand, offering a betel leaf with the other
    const fan = Math.sin(t * 9) * .35;
    hanuman(800, 1680, 20, { ...HN, boilKey: 'hb', sit: 1, eyes: 'happy', mouth: 'grin', blush: .7, lookX: -.7, lookY: -.5, hx: -.35, tailSway: t * 3,
      handR: [4.4 + fan * 2, -22.5], bendR: 1, armR: (u, sw) => ckChamar(u, sw, -.5 + fan), handL: [-5.4, -14.4], bendL: 1, armL: (u, sw) => { boilSeed('betel'); paint([[0, -.2 * u], [-1.1 * u, -.9 * u], [-1.5 * u, -.2 * u], [-.9 * u, .5 * u]], { wash: '#6EAA4A', fill: '#4A8A30', fillOp: 50, ink: HSK.ink, sw: sw * .6, curv: .5 }); } });
    // the four by the pillar, pouting, each with a seva they can't do
    const pout = { eyes: 'look', mouth: 'pout', lookX: .8, hx: .3, brow: -.6 };
    sha(250, 1640, 14, { ...pout, eyes: blinkAt(t, 6.3) ? 'closed' : 'look' });
    bha(130, 1650, 14.5, { ...pout, handR: [4.2, -14], bendR: 1, armR: (u, sw) => ckIcon('kalash', 0, -.8 * u, 2.4 * u, 'bKal') });
    lak(330, 1690, 15, { ...pout, mouth: 'frown', handR: [3.6, -11.4], bendR: 1, armR: (u, sw) => ckIcon('chamar', .4 * u, -1 * u, 2.4 * u, 'bCh') });
    sita(190, 1720, 16, { ...pout, handR: [4.0, -12.6], bendR: 1, armR: (u, sw) => ckIcon('thali', .6 * u, -.4 * u, 2.6 * u, 'bTh') });
    boilSeed('ctBpil'); paint(rectPts(0, 300, 120, 1300), { wash: P1.pillar, fill: P1.pillarDk, fillOp: 50, tex: .4, ink: P1.ink, sw: 1 });
    hearts(760, 1290, t, B0 + .8, 'bh1'); hearts(760, 1290, t, B0 + 2.8, 'bh2');
    camEnd();
    caps(t);
    wipeIn(lt, COURTW);
    wipeOut(lt, dur, [CK.woodDk, P1.hall]);
  }

  // ================= C · the huddle: the list, every seva claimed =================
  function nook(t, key) {
    boilSeed(key + 'wall');
    paint(rectPts(-300, -300, W + 600, H + 600), { wash: '#6A2A30', ink: null });
    paint(ellPts(540, 1150, 760, 820, 26), { fill: '#9A4A3A', fillOp: 170, bleed: .3, tex: .4, ink: null });
    glow(540, 1100, 620, '#FFC070', .35);
    boilSeed(key + 'floor');
    paint(rectPts(-300, 1700, W + 600, 900), { wash: P1.floor, fill: P1.floorDk, fillOp: 50, tex: .5, ink: P1.ink, sw: .9 });
  }
  function shotHuddle(t, lt, dur) {
    camBegin(540, 1190, 1.0 + .008 * lt);
    nook(t, 'nkC');
    const pops = POPS.map(p => t - p), claim = i => t > POPS[i] && t < POPS[i] + .5;
    // the list on the wall between them
    ckList(540, 900, 250, { key: 'listC', n: 8, pop: pops, len: 760 });
    const g = t > FIVE;
    const lean = s => ({ hx: .35 * s, lookX: .7 * s, eyes: g ? 'happy' : 'look', mouth: g ? 'grin' : 'smug' });
    // back pair (smaller), then the front pair; each reaches when one of their rows pops
    bha(160, 1660, 15, { ...lean(1), mouth: claim(0) || claim(4) ? 'grin' : lean(1).mouth, handR: claim(0) || claim(4) ? [7, -24] : [3.6, -11.4], bendR: 1 });
    sha(930, 1660, 15, { ...lean(-1), mouth: claim(2) || claim(7) ? 'grin' : lean(-1).mouth, handL: claim(2) || claim(7) ? [-7, -24] : [-3.6, -11.4], bendL: 1 });
    sita(280, 1740, 17, { ...lean(1), handR: g ? [4.6, -24 + 1.2 * Math.sin(t * 20)] : (claim(1) || claim(6) ? [6.6, -21] : [3.3, -11.2]), bendR: 1 });
    lak(810, 1740, 17, { ...lean(-1), handL: g ? [-4.6, -26 + 1.2 * Math.sin(t * 20)] : (claim(3) || claim(5) ? [-7.4, -25] : [-3.45, -10.8]), bendL: 1 });
    if (g) sparkleBurst(540, 1260, 260, (t - FIVE) * .8, 'fiveC', 10, ['#FFFFFF', GOLDC]);
    camEnd();
    caps(t);
    wipeIn(lt, [CK.woodDk, P1.hall]);
    wipeOut(lt, dur, WARMW);
  }

  // ================= D · Hanuman reads it, twice; no gold dot =================
  function shotRead(t, lt, dur) {
    const z = ease(seg(t, D0, D0 + 1.2));
    camBegin(540, lerp(1300, 1240, z), lerp(1.3, 1.5, z));
    warmBack(t, 'wbD', 540, 1250);
    const read = clamp((t - D0 - .3) / (END_D - D0 - .3)), done = t > END_D;
    const o = { ...HN, boilKey: 'hd', lookX: 0, lookY: done ? -.2 : .6 + .3 * Math.sin(read * 14), hx: done ? 0 : .1 * Math.sin(read * 6), bow: done ? 0 : .18,
      eyes: done ? 'teary' : 'look', mouth: done ? 'wobble' : 'flat', brow: done ? -.5 : .3, handL: [-2.6, -14.6], handR: [2.6, -14.6], bendL: 1, bendR: 1,
      tail: done ? 'droop' : 'curl', tailSway: t };
    hanuman(AX, AY, AU, o);
    // the rows run up through his hands (read twice: off 0 → 7, back, → 7)
    listInHands(AX, AY, AU, o, 210, { key: 'listD', n: 8, len: 300, curl: 0, spill: 1, off: read < .5 ? lerp(0, 6.5, ease(read * 2)) : lerp(0, 6.5, ease((read - .5) * 2)) });
    if (done) { const hd = naradaHead(AX, AY, AU, o); tears(hd[0] - 30, hd[1] + 18, (t - END_D) * .7, 'dTear', 1); tears(hd[0] + 32, hd[1] + 18, (t - END_D - .3) * .7, 'dTear2', 1); }
    camEnd();
    caps(t);
    wipeOut(lt, dur, COURTW);
  }

  // ================= E · Ram yawns; Hanuman's ear twitches; a bulb =================
  const HE = [820, 1700];
  function shotYawn(t, lt, dur) {
    camBegin(560, 1220, 1.0 + .01 * lt);
    court(t, 'ctE');
    throne(TX, TY, 400, 'thE');
    const yk = yawnK(t, YAWN1, 1.3), ro = { sit: 1 };
    const mo = naradaMouth(TX, TY, TU, { ...ro, hx: .1 });
    ram(TX, TY, TU, { ...RM, ...ro, mudra: yk > .05 ? 0 : 1, eyes: 'happy', mouth: 'smile', lookX: .3, hx: .1, ...yawnFace(yk),
      handL: yk > .05 ? yawnHand(TX, TY, TU, ro, mo) : undefined, bendL: 1 });
    const turn = ease(seg(t, EAR + .3, EAR + 1.1)), idea = t > BULB;
    hanuman(HE[0], HE[1], 20, { ...HN, boilKey: 'he', sit: 1, bow: lerp(.55, 0, turn), eyes: idea ? 'shine' : (turn > .5 ? 'wide' : 'teary'), mouth: idea ? 'grin' : (turn > .5 ? 'O' : 'wobble'),
      lookX: lerp(.2, -.9, turn), lookY: lerp(.6, -.4, turn), hx: lerp(.2, -.45, turn), tail: idea ? 'curl' : 'droop', tailSway: t * (idea ? 4 : .6),
      sq: t > EAR && t < EAR + .25 ? .06 * Math.sin((t - EAR) * 50) : 0,
      emote: idea ? 'bulb' : (t > EAR && t < EAR + 1 ? '!' : null), emoteK: idea ? popk(t, BULB, 6) : popk(t, EAR, 6), emoteAge: t - (idea ? BULB : EAR) });
    camEnd();
    caps(t);
    wipeIn(lt, COURTW);
  }

  // ================= F · SNAP! and his own row on the list =================
  function shotSnap(t, lt, dur) {
    if (t < LISTF) {
      camBegin(560, 1220, 1.02 + kick(t, SNAP1));
      court(t, 'ctE');
      throne(TX, TY, 400, 'thE');
      const yk = yawnK(t, F0 - .2, 1.2), ro = { sit: 1 }, after = t > SNAP1 + .3;
      const mo = naradaMouth(TX, TY, TU, { ...ro, hx: .1 });
      ram(TX, TY, TU, { ...RM, ...ro, mudra: yk > .05 ? 0 : 1, eyes: after ? (t > SNAP1 + .9 ? 'happy' : 'wide') : 'happy', mouth: after ? (t > SNAP1 + .9 ? 'grin' : 'O') : 'smile', lookX: .7, hx: .3, ...yawnFace(yk),
        handL: yk > .05 ? yawnHand(TX, TY, TU, ro, mo) : undefined, bendL: 1 });
      const jp = jump(t, F0 + .05, SNAP1, 3), sn = t > SNAP1 - .1;
      const o = { ...HN, boilKey: 'hf', dy: jp.dy, sq: jp.sq, eyes: sn ? 'happy' : 'shine', mouth: 'grin', blush: .6, lookX: -.8, hx: -.4, tailSway: t * 5,
        handL: [-6.4, -22.5], bendL: 1, armL: snapL(clamp((t - SNAP1 + .05) * 8)), handR: [4.6, -15], bendR: 1 };
      hanuman(820, 1740, 21, o);
      const hp = naradaHand(820, 1740, 21, o, -1);
      ckSnap(hp[0] - 6, hp[1] - 26, 80, t - SNAP1, 'snapF');
      camEnd();
    } else {   // the list, close: his own row pops in, a snapping hand and a gold dot
      const z = ease(seg(t, LISTF, LISTF + 1.4));
      camBegin(540, lerp(1240, 1320, z), lerp(1.4, 1.6, z));
      warmBack(t, 'wbF', 540, 1300);
      ckList(540, 640, 300, { key: 'listF', n: 8, len: 1130, mine: clamp((t - ROW) * 2), pop: [9, 9, 9, 9, 9, 9, 9, 9, t - ROW] });
      if (t > ROW) sparkleBurst(540, 640 + 18 + 300 * .22 + 8 * 102, 300, (t - ROW) * .8, 'rowF', 12, ['#FFFFFF', GOLDC]);
      camEnd();
    }
    caps(t);
    if (t > LISTF && t < LISTF + .25) { flushLetters(); flash(1 - (t - LISTF) / .25, '#FFF5E2'); }
    wipeOut(lt, dur, COURTW);
  }

  // ================= G · all day: staring at Ram's face, no blink; a butterfly; a tiny yawn: SNAP =================
  const GX = 470, GHX = 790, GHY = 1700;
  function shotStare(t, lt, dur) {
    camBegin(600, 1250, 1.15 + .01 * lt + kick(t, GSNAP));
    court(t, 'ctG');
    throne(GX, TY, 400, 'thG');
    const yk = yawnK(t, GYAWN, .7), ro = { sit: 1 }, gl = t > GLANCE && t < GYAWN - .1;
    const mo = naradaMouth(GX, TY, TU, { ...ro, hx: .1 });
    ram(GX, TY, TU, { ...RM, ...ro, mudra: yk > .05 ? 0 : 1, eyes: gl ? 'look' : (t > GSNAP + .3 ? 'happy' : 'normal'), mouth: gl ? 'sheepish' : 'smile', lookX: gl ? .9 : 0, hx: gl ? .25 : 0, sweat: gl, ...yawnFace(yk),
      handL: yk > .05 ? yawnHand(GX, TY, TU, ro, mo) : undefined, bendL: 1 });
    const sn = t > GSNAP - .15 && t < GSNAP + .9;
    const o = { ...HN, boilKey: 'hg', sit: 1, eyes: sn ? 'happy' : 'wide', mouth: sn ? 'grin' : 'flat', lookX: -.9, lookY: -.7, hx: -.5, htilt: .06, blush: .4, tailSway: t * 1.5,
      handR: sn ? [5.4, -22.6] : [4.6, -9.6], bendR: 1, armR: sn ? (u, sw) => ckSnapHand(u, sw, clamp((t - GSNAP + .05) * 8)) : undefined };
    hanuman(GHX, GHY, 20, o);
    if (sn) { const hp = naradaHand(GHX, GHY, 20, o, 1); ckSnap(hp[0] + 6, hp[1] - 24, 70, t - GSNAP, 'snapG'); }
    // the butterfly drifts in and sits on his nose; he doesn't blink; it leaves at the snap
    const nose = naradaLocal(GHX, GHY, 20, o, -.9 * .5 - .5, -19.2);
    if (t > BFLY && t < GSNAP + 1) {
      const fly = clamp((t - BFLY) / (LAND - BFLY)), off = clamp((t - GSNAP) / .9);
      const bx = off > 0 ? lerp(nose[0], 1100, easeIn(off)) : lerp(1150, nose[0], ease(fly)) + (fly < 1 ? 40 * Math.sin(fly * 9) : 0);
      const by = off > 0 ? lerp(nose[1] - 30, 700, easeIn(off)) : lerp(900, nose[1] - 30, ease(fly)) + (fly < 1 ? -60 * Math.sin(fly * Math.PI) : 0);
      ckButterfly(bx, by - (off > 0 ? 0 : 12), 46, t * (fly < 1 || off > 0 ? 22 : 4), 'bfG');
    }
    camEnd();
    caps(t);
    wipeIn(lt, COURTW);
    wipeOut(lt, dur, NIGHTW);
  }

  // ================= H · night: Sita sends him out; "what if he yawns in his sleep?!" =================
  const DX = 400, DY = 1640, DW = 340, DH = 700;
  function shotOut(t, lt, dur) {
    camBegin(540, 1220, 1.0 + .008 * lt);
    ckCorridor(t, 'corH');
    ckDoor(DX, DY, DW, DH, { key: 'doorH', open: 1 });
    const g = t - H0, steer = ease(clamp(g / 1.4));
    sita(DX + 10, DY + 40, 19, { eyes: 'happy', mouth: 'smile', lookX: .7, hx: .3, handL: [-1.0, -18.6], bendL: 1, handR: [lerp(4.6, 6.6, steer), -15.6], bendR: 1 });
    const plead = g > 1.8;
    const o = { ...HN, boilKey: 'hh', lookX: -.8, hx: -.4, lean: -.4, eyes: plead ? 'teary' : 'wide', mouth: plead ? talk(t, H0 + 1.9, H0 + 4.2, 'wobble', 'open') : 'O', blush: .5, brow: .6,
      handL: plead ? [-4.6, -23.5 + .5 * Math.sin(t * 9)] : [-2.6, -12.6], bendL: 1, armL: plead ? snapL(0) : undefined, handR: [3.45, -10.8], bendR: 1, tailSway: t * 3 };
    hanuman(lerp(640, 720, steer), DY + 80, 19, o);
    camEnd();
    caps(t);
    wipeIn(lt, NIGHTW);
    wipeOut(lt, dur, NIGHTW);
  }

  // ================= I · outside the door: snapping all night =================
  function shotNight(t, lt, dur) {
    camBegin(540, 1230, 1.06 + .01 * lt);
    ckCorridor(t, 'corI');
    ckDoor(DX, DY, DW, DH, { key: 'doorI', open: 0, crack: .6 });
    const s = lastOf(t, ISNAPS), side = ISNAPS.indexOf(s) % 2 ? -1 : 1, age = s < 0 ? 9 : t - s;
    const up = age < .45, droop = clamp((t - I0) / 5);
    const o = { ...HN, boilKey: 'hi', sit: 1, eyes: up ? 'happy' : (droop > .5 ? 'sleepy' : 'look'), mouth: up ? 'grin' : 'flat', lookX: -.4, hx: -.2, bow: .1 + .15 * droop, htilt: .05 * Math.sin(t * 1.3),
      handR: side > 0 && up ? [3.2, -24.5] : [4.6, -9.6], bendR: 1, armR: side > 0 && up ? (u, sw) => ckSnapHand(u, sw, clamp(age * 8)) : undefined,
      handL: side < 0 && up ? [-3.2, -24.5] : [-4.6, -9.6], bendL: 1, armL: side < 0 && up ? snapL(clamp(age * 8)) : undefined, tailSway: t * 1.4 };
    hanuman(720, DY + 70, 20, o);
    if (s > 0) { const hp = naradaHand(720, DY + 70, 20, o, side); ckSnap(hp[0] + 6 * side, hp[1] - 24, 64, age, 'snapI'); }
    camEnd();
    caps(t);
    wipeIn(lt, NIGHTW);
    wipeOut(lt, dur, [CK.nightDk, CK.night]);
  }

  // ================= J · inside: Ram yawns with every snap; Sita worried =================
  const BX = 560, BY = 1500, BW = 560;
  function shotInside(t, lt, dur) {
    camBegin(540, 1230, 1.02 + .008 * lt);
    chamber(t, 1, 'chJ');
    ckDoor(30, 1640, 300, 700, { key: 'doorJ', open: 0, crack: .4 + .6 * clamp(1 - (t - lastOf(t, JSNAPS)) * 2) });
    const s = lastOf(t, JSNAPS), age = s < 0 ? 9 : t - s;
    if (s > 0) ckSnap(30, 1290, 60, age, 'snapJ');
    glow(820, 1150, 420, '#FFC870', .35);
    ckBed(BX, BY, BW, 'back', 'bedJ');
    const yk = JSNAPS.reduce((m, j) => Math.max(m, yawnK(t, j + .3, 1.0)), 0), ro = { sit: 1 };
    const mo = naradaMouth(BX, BY, 21, { ...ro });
    ram(BX, BY, 21, { ...RM, boilKey: 'rj', ...ro, crown: false, mudra: 0, eyes: 'closed', mouth: 'smile', hx: 0, ...yawnFace(yk),
      handL: yk > .05 ? yawnHand(BX, BY, 21, ro, mo) : [-4.6, -9.6], bendL: 1, handR: [4.6, -9.6], bendR: 1 });
    ckBed(BX, BY + 20, BW, 'front', 'bedJ');
    const woke = t > WAKE, flinch = s > 0 && age > .3 && age < .7;
    sita(870, 1720, 18, { eyes: woke ? (flinch ? 'wide' : 'look') : 'closed', mouth: woke ? 'O' : 'smile', lookX: -.8, hx: -.35, brow: .6, sweat: woke,
      handR: [-.6, -14.4], bendR: 1, armR: (u, sw) => diya(0, -.2 * u, 1.6 * u, 1, 'sitaDiya'), handL: woke ? [-1.4, -15.4] : [-3.3, -11.2], bendL: 1,
      emote: woke ? '?' : null, emoteK: popk(t, WAKE, 6), emoteAge: t - WAKE });
    camEnd();
    caps(t);
    wipeIn(lt, [CK.nightDk, CK.night]);
  }

  // ================= K · twist: Ram won't let a single snap go to waste =================
  function shotTwist(t, lt, dur) {
    const z = ease(seg(t, K0, K0 + 2.2));
    camBegin(lerp(560, 540, z), lerp(1140, 1090, z), lerp(1.5, 1.9, z));
    chamber(t, 1, 'chJ');
    glow(560, 1080, 520, '#FFD890', .25 + .25 * clamp((t - PEEK) * 2));
    ckBed(BX, BY, BW, 'back', 'bedJ');
    const yk = yawnK(t, K0 - .1, 1.3), ro = { sit: 1 }, peek = t > PEEK;
    const mo = naradaMouth(BX, BY, 21, { ...ro });
    ram(BX, BY, 21, { ...RM, boilKey: 'rk', ...ro, crown: false, mudra: 0, eyes: peek ? (blinkAt(t, PEEK + 2.2) ? 'closed' : 'happy') : 'closed', mouth: peek ? 'smile' : 'smile', lookX: peek ? -.9 : 0, hx: peek ? -.3 : 0, ...yawnFace(yk),
      handL: yk > .05 ? yawnHand(BX, BY, 21, ro, mo) : [-4.6, -9.6], bendL: 1, handR: peek ? handAt(BX, BY, 21, ro, BX + 18, BY - 6.4 * 21) : [4.6, -9.6], bendR: 1 });
    ckBed(BX, BY + 20, BW, 'front', 'bedJ');
    if (peek) hearts(BX + 150, BY - 15 * 21, t, PEEK + .6, 'kh1', 2);
    camEnd();
    caps(t);
    wipeOut(lt, dur, DAWNW);
  }

  // ================= L · dawn: Sita finds him still snapping, asleep; she brings him in =================
  function shotDawn(t, lt, dur) {
    camBegin(540, 1230, 1.02 + .01 * lt);
    ckCorridor(t, 'corL', 1);
    const op = ease(clamp((t - OPEN) / .7));
    ckDoor(DX, DY, DW, DH, { key: 'doorL', open: op });
    const melt = t > MELT, led = t > LEAD, lg = t - LEAD;
    if (op > .3) sita(DX + 20, DY + 40, 19, { eyes: melt ? 'happy' : 'wide', mouth: melt ? 'smile' : 'O', lookX: .7, hx: .35, blush: melt ? .6 : 0,
      handL: melt && !led ? [-.6, -15] : [-3.3, -11.2], bendL: 1, handR: led ? [lerp(4.6, 8.4, ease(clamp(lg / .6))), -14] : (melt ? [.6, -15] : [3.3, -11.2]), bendR: 1 });
    // he snaps in his sleep (slow, every .9 s), then wakes as she takes his hand
    const snaps = Array.from({ length: 4 }, (_, i) => L0 + .2 + i * .9).filter(s => s < LEAD), s = lastOf(t, snaps), age = s < 0 ? 9 : t - s, up = !led && age < .4;
    const tk = take(t, LEAD + .1, .6);
    const o = { ...HN, boilKey: 'hl', sit: led ? 0 : 1, sq: tk.sq, dy: tk.dy, eyes: led ? (lg < .5 ? 'wide' : 'happy') : 'closed', mouth: led ? 'grin' : 'smile', lookX: -.6, hx: -.3, bow: led ? 0 : .3, htilt: led ? 0 : .12, blush: led ? .8 : .2, tailSway: t,
      handR: up ? [3.2, -24] : [4.6, -9.6], bendR: 1, armR: up ? (u, sw) => ckSnapHand(u, sw, clamp(age * 6)) : undefined,
      handL: led ? [-5.6, -15.4] : [-4.6, -9.6], bendL: 1, emote: led ? null : 'zzz', emoteK: led ? 0 : 1, emoteAge: t };
    const hx = led ? lerp(720, 660, ease(clamp(lg / .8))) : 720;
    hanuman(hx, DY + 70, 20, o);
    if (up && s > 0) { const hp = naradaHand(hx, DY + 70, 20, o, 1); ckSnap(hp[0] + 6, hp[1] - 24, 50, age, 'snapL'); }
    if (melt) hearts(DX + 60, DY - 19 * 23, t, MELT + .2, 'lh1');
    camEnd();
    caps(t);
    wipeIn(lt, DAWNW);
    wipeOut(lt, dur, WARMW);
  }

  // ================= M · his row on the list; then side by side: a fake yawn, a wink, a snap =================
  function shotClose(t, lt, dur) {
    if (t < PULL) {
      camBegin(540, 1260, 1.6 - .1 * ease(seg(t, M0, PULL)));
      warmBack(t, 'wbM', 540, 1300);
      ckList(540, 640, 300, { key: 'listM', n: 8, len: 1130, mine: 1 });
      camEnd();
    } else {
      const z = ease(seg(t, PULL, PULL + 1));
      camBegin(560, 1200, lerp(1.25, 1.06, z) + kick(t, MSNAP));
      court(t, 'ctM');
      throne(GX, TY, 400, 'thM');
      const yk = yawnK(t, FAKE, .8), ro = { sit: 1 }, wink = t > FAKE + .5 && t < MSNAP + .6;
      const mo = naradaMouth(GX, TY, TU, { ...ro, hx: .1 });
      ram(GX, TY, TU, { ...RM, ...ro, mudra: yk > .05 ? 0 : 1, eyes: wink ? 'wink' : 'happy', mouth: t > MSNAP + .2 ? talk(t, MSNAP + .2, MSNAP + 1.4, 'grin', 'open') : 'smile', lookX: .8, hx: .3, ...(wink ? {} : yawnFace(yk)),
        handL: yk > .05 && !wink ? yawnHand(GX, TY, TU, ro, mo) : undefined, bendL: 1 });
      const sn = t > MSNAP - .15;
      const o = { ...HN, boilKey: 'hm', sit: 1, eyes: sn ? 'happy' : 'heart', mouth: sn ? talk(t, MSNAP + .2, MSNAP + 1.6, 'grin', 'open') : 'smile', lookX: -.9, lookY: -.6, hx: -.5, blush: .8, tailSway: t * 2,
        handR: sn && t < MSNAP + 1 ? [5.4, -22.6] : [4.6, -9.6], bendR: 1, armR: sn && t < MSNAP + 1 ? (u, sw) => ckSnapHand(u, sw, clamp((t - MSNAP + .05) * 8)) : undefined };
      hanuman(GHX, GHY, 20, o);
      if (sn) { const hp = naradaHand(GHX, GHY, 20, o, 1); ckSnap(hp[0] + 6, hp[1] - 24, 70, t - MSNAP, 'snapM'); }
      hearts(640, 1160, t, MSNAP + .5, 'mh1'); hearts(640, 1160, t, MSNAP + 1.4, 'mh2');
      camEnd();
    }
    caps(t);
    wipeIn(lt, WARMW);
    wipeOut(lt, dur, WARMW);
  }

  // ================= N · the ask: who in your house still snaps at a yawn? =================
  function shotAsk(t, lt, dur) {
    camBegin(540, 1200, 1.0 + .01 * lt + kick(t, NSNAP));
    warmBack(t, 'wbN', 540, 1250);
    boilSeed('floorN'); paint(rectPts(-300, 1780, W + 600, 900), { wash: '#E8B07A', ink: null });
    const yk = yawnK(t, NYAWN, .9), sn = t > NSNAP - .15;
    const mo = naradaMouth(AX, AY, AU, {});
    const o = { ...HN, boilKey: 'hn', eyes: sn ? 'happy' : 'normal', mouth: sn ? 'grin' : 'smile', lookX: 0, blush: .5, tailSway: t * 2, ...yawnFace(yk),
      handL: yk > .05 ? yawnHand(AX, AY, AU, {}, mo) : [-3.45, -10.8], bendL: 1,
      handR: sn ? [4.2, -21.4] : [3.45, -10.8], bendR: 1, armR: sn ? (u, sw) => ckSnapHand(u, sw, clamp((t - NSNAP + .05) * 8)) : undefined,
      emote: t > CHIPS + 1.2 ? '?' : null, emoteK: popk(t, CHIPS + 1.2, 6), emoteAge: t - CHIPS - 1.2 };
    hanuman(AX, AY, AU, o);
    if (sn) { const hp = naradaHand(AX, AY, AU, o, 1); ckSnap(hp[0] + 6, hp[1] - 26, 80, t - NSNAP, 'snapN'); }
    camEnd();
    const C = [['DADI!', 200, 1180, 0, -.06], ['NANI!', 800, 1120, .3, .05], ['MUMMY!', 230, 1400, .6, .04], ['PAPA!', 790, 1360, .9, -.04]];
    for (const [txt, x, y, d, rot] of C) ckChip(txt, x, y - 10 * Math.sin(t * 2 + x), t - CHIPS - d, { rot, w: txt.length * 30 + 70, col: '#FFFFFF' });
    caps(t);
    wipeIn(lt, WARMW);
  }
  function shotCard(t, lt, dur) { hsCard(t, CARDC); }

  shots([[0, shotHook], [B0, shotCourt], [C0, shotHuddle], [D0, shotRead], [E0, shotYawn], [F0, shotSnap], [G0, shotStare], [H0, shotOut],
    [I0, shotNight], [J0, shotInside], [K0, shotTwist], [L0, shotDawn], [M0, shotClose], [N0, shotAsk], [CARD, shotCard]]);
})();
