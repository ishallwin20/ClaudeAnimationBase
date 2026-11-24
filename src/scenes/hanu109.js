// hanu109.js: "Why does HANUMAN never SIT in front of RAM?" (ad 109, standalone Hanuman reel, Painted, ~79 s, Bangers
// captions, retro SFX, no voice). Ramcharitmanas, Sundar Kand 30–33 (Gita Press): Jambavan tells Ram what Hanuman did
// (30.1–3); the chudamani, held to Ram's heart (31.1); "no god, man or sage has done me such good; what can I give you
// back? my heart cannot even come before you" (32.3); "son, I can never repay you", looking at him again and again with
// tears (32.4); Hanuman falls at his feet, "save me, save me, Bhagavan" (doha 32); Ram tries again and again to lift
// him, but lost in love he does not want to rise; the lotus hand on his head; Shiva, remembering, is lost (33.1); Shiva
// steadies and goes on; Ram lifts him, holds him to his heart, takes his hand and seats him very close (33.2); "how did
// you burn Lanka?" "it was all your glory, none of it mine" (33.3–5).
// STORYBOARD.md has the plan and the sources; sets are in hanu109_props.js. All times are video time (t);
// tools/hanu109_sfx.mjs uses the same constants.
(() => {
  // ---- time constants (keep in sync with STORYBOARD.md and tools/hanu109_sfx.mjs)
  const SMALL = 2.2;
  const B0 = 4.6, CHIP = 5.2, NOPE = 7.0;
  const C0 = 9.0, LAND = 9.4, JAM = 10.4, BUB = 11.0;
  const D0 = 13.6, GIVE = 14.0, HEART = 15.0;
  const E0 = 18.0, BADGE = 18.9;
  const F0 = 22.6, VERSE1 = 23.6;
  const G0 = 28.0;
  const H0 = 32.2, GL = [32.7, 33.6, 34.5], TEAR = 34.9;
  const I0 = 36.8, FLOP = 37.5;
  const J0 = 41.2, PULLS = [41.7, 43.1, 44.5];
  const K0 = 46.0, VERSE2 = 47.0;
  const L0 = 51.4, STOP = 52.3, WAVE = 53.1, ON = 55.0;
  const M0 = 56.4, LIFT = 56.9, HUG = 57.7, SEAT = 59.8;
  const N0 = 61.8, O0 = 66.4, ANS = 68.6, P0 = 71.0, CARD = 75.8;
  const CARDC = hsCardTimes(CARD);

  const GOLDC = '#F5C542';
  const popk = (t, t0, k = 4) => backOut(clamp((t - t0) * k));
  const wipeIn = (lt, cols) => { if (lt < .3) { flushLetters(); brushWipe(.5 + lt / .6, cols); } };
  const wipeOut = (lt, dur, cols) => { if (lt > dur - .3) { flushLetters(); brushWipe((lt - (dur - .3)) / .6, cols); } };
  const talk = (t, a, b, rest = 'smile', open = 'open') => (t > a && t < b && Math.sin((t - a) * 19) > -.2) ? open : rest;
  const blinkAt = (t, t0, d = .13) => t > t0 && t < t0 + d;
  const kick = (t, t0) => t > t0 ? .05 * Math.exp(-(t - t0) * 6) * Math.cos((t - t0) * 20) : 0;
  const hop = (g, a = .3, f = 8, d = 1.6) => g > 0 ? -a * Math.abs(Math.sin(g * f)) * Math.exp(-g * d) : 0;
  const hearts = (x, y, t, t0, key, n = 3) => { if (t < t0) return; boilSeed(key); for (let i = 0; i < n; i++) { const a = t - t0 - i * .22; if (a < 0 || a > 1.6) continue; const px = x + (i - 1) * 46 + Math.sin(a * 5 + i) * 14, py = y - a * 150, s = 22 * backOut(clamp(a * 4)) * (1 - clamp((a - 1.1) / .5)); paint(heartPts(px, py, s), { wash: '#F2557A', ink: HSK.ink, sw: .8 }); } };
  // a hand target (narada rig, standing-frame u) that lands on the world point (wx, wy)
  const handAt = (x, y, u, o, wx, wy) => [(wx - x) / u - (o.dx || 0), (wy - y) / u - (o.dy || 0) - (o.sit ? 8.6 : 0)];
  const COURTW = [P1.hall, P1.pillar], HILLW = [H9.skyHi, H9.grass], SNOWW = [H9.kSky, H9.snow], PEACH = [HSK.marigold, HSK.petal];

  // ---- the cast's fixed options
  const HN = { boilKey: 'hanu', seed: 60, gada: 0 };
  const RM = { boilKey: 'ram', seed: 62 };
  // the hilltop two-shot: Ram on the slab, Hanuman before him
  const SX = 360, SY = 1440, RU = 26, GY = 1730, HXs = 680, HU = 24;
  const ramSeat = (o = {}) => vanRam(SX, SY, RU, { ...RM, sit: 1, kodanda: false, mudra: 1, ...o });

  // ---- every caption: [text, y, t0, life, size, colour]
  const two = (a, b, t0, life, sa = 72, sb = 76, gold = 1) => [[a, 470, t0 + .1, life - .1, sa, gold === 0 ? GOLDC : undefined], [b, 470 + (sa + sb) * .68, t0 + .35, life - .35, sb, gold === 1 ? GOLDC : undefined]];
  const CAPS = [
    ['WHY DOES HANUMAN NEVER', 474, -1, B0 + .9, 82], ['SIT IN FRONT OF RAM?', 584, -1, B0 + .9, 104, GOLDC], ['(IT\'S NOT "RESPECT")', 686, SMALL, B0 - .1 - SMALL, 54],
    ...two('EVERYONE SAYS: RESPECT.', 'TULSIDAS TELLS A DIFFERENT STORY.', B0, 4.4, 80, 58, -1),
    ...two('HANUMAN IS BACK FROM LANKA.', 'JAMBAVAN TELLS RAM ALL HE DID.', C0, 4.6, 70, 66, -1),
    ...two('HE GIVES RAM SITA\'S JEWEL.', 'RAM HOLDS IT TO HIS HEART.', D0, 4.4, 72, 74),
    ...two('RAM SAYS: "NO GOD, NO HUMAN,', 'NO SAGE HAS DONE WHAT YOU DID."', E0, 4.6, 66, 64, -1),
    ['"WHAT CAN I EVER GIVE YOU BACK?', 466, F0 + .1, 5.3, 60], ['MY HEART CAN\'T EVEN FACE YOU."', 690, VERSE1 + .6, F0 + 5.4 - VERSE1 - .6, 70, GOLDC],
    ...two('WAIT. RAM SAID HE COULDN\'T', 'FACE HANUMAN?!', G0, 4.2, 76, 120),
    ...two('"SON, I\'VE THOUGHT IT THROUGH.', 'I CAN NEVER REPAY YOU."', H0, 4.6, 68, 84),
    ...two('HANUMAN FELL AT HIS FEET:', '"SAVE ME, SAVE ME, BHAGAVAN!"', I0, 4.4, 76, 70),
    ...two('RAM TRIED TO LIFT HIM UP.', 'AGAIN. AND AGAIN. AND AGAIN.', J0, 4.8, 80, 70, -1),
    ['TULSIDAS TELLS US WHY:', 466, K0 + .1, 5.3, 64], ['"LOST IN LOVE, HE DIDN\'T WANT TO GET UP."', 690, VERSE2 + .6, K0 + 5.4 - VERSE2 - .6, 58, GOLDC],
    ...two('EVEN SHIVA, TELLING THIS STORY,', 'REMEMBERED IT… AND HAD TO STOP.', L0, 5.0, 66, 62, -1),
    ['SO RAM LIFTED HIM UP HIMSELF,', 466, M0 + .1, 5.3, 64], ['HUGGED HIM, TOOK HIS HAND…', 548, M0 + 1.3, 4.1, 64], ['AND SAT HIM RIGHT BESIDE HIM.', 640, SEAT - .2, M0 + 5.4 - SEAT + .2, 70, GOLDC],
    ...two('HE NEVER SAT IN FRONT OF RAM.', 'RAM SAT HIM BESIDE HIMSELF.', N0, 4.6, 70, 84),
    ...two('"HOW DID YOU BURN LANKA?"', '"IT WAS ALL YOUR GRACE, PRABHU."', O0, 4.6, 76, 68, -1),
    ['WHERE WOULD YOU SIT?', 462, P0 + .1, 4.7, 82], ['AT RAM\'S FEET… OR BY HIS SIDE?', 552, P0 + .35, 4.45, 64, GOLDC], ['COMMENT FEET OR SIDE', 628, P0 + 1.2, 3.6, 46],
  ];
  const MARKS = C0 - .1;
  const caps = t => {
    for (const [txt, y, t0, life, size, color] of CAPS) caption(txt, y, t - t0, { life, size, color });
    if (t > B0 && t < MARKS) hsSource('RAMCHARITMANAS · SUNDAR KAND', t - B0 - .3, MARKS - B0 - .3);
  };

  // ================= A · the hook: Ayodhya's court, Hanuman at Ram's feet =================
  const TX = 470, TY = 1400, TU = 22;
  function courtShot(t, lt, cy, zoom) {
    camBegin(540, cy, zoom);
    court(t, 'ctA');
    throne(TX, TY, 400, 'thA');
    ram(TX, TY, TU, { ...RM, sit: 1, kodanda: false, mudra: 1, handR: [4.4, -17.2], bendR: 1, eyes: blinkAt(t, 3.1) ? 'closed' : 'happy', mouth: 'smile', lookX: .5, lookY: .5, hx: .15 });
    const nope = t > NOPE && t < NOPE + 1.4, shake = nope ? .55 * Math.sin((t - NOPE) * 16) * (1 - seg(t, NOPE + 1, NOPE + 1.4)) : 0;
    hanuman(760, 1650, 20, { ...HN, sit: 1, pray: nope ? 0 : 1, bow: .12, eyes: nope ? 'happy' : 'heart', mouth: nope ? 'grin' : 'smile', lookX: nope ? .3 : -.7, lookY: nope ? 0 : -.6, hx: nope ? shake : -.35, blush: .6,
      handL: nope ? [-2.2, -12.6] : undefined, handR: nope ? [4.6, -17.6] : undefined, bendL: 1, bendR: 1, tailSway: t * 2 });
    if (!nope && t > .8) hearts(700, 1300, t, 1.0 + 2.4 * Math.floor((t - 1) / 2.4), 'ahearts' + Math.floor((t - 1) / 2.4));
    camEnd();
  }
  function shotHook(t, lt, dur) {
    courtShot(t, lt, 1146 - lt * 3, 1.12 + .01 * lt);
    caps(t);
  }
  // ================= B · everyone says "respect" =================
  function shotRespect(t, lt, dur) {
    courtShot(t, lt, 1146 - (B0 + lt) * 3, 1.12 + .01 * (B0 + lt));
    const chips = [['RESPECT!', 230, 1250, CHIP, -.06], ['RESPECT!!', 660, 1180, CHIP + .35, .05], ['SEVA!', 300, 1400, CHIP + .7, .04], ['RESPECT!!!', 640, 1350, CHIP + 1.05, -.04]];
    const fade = 1 - seg(t, NOPE + 1.3, NOPE + 1.7);
    for (const [txt, x, y, t0, rot] of chips) h9Chip(txt, x, y - 10 * Math.sin(t * 2 + x), t - t0, { rot, alpha: fade, w: txt.length * 30 + 60 });
    caps(t);
    wipeOut(lt, dur, HILLW);
  }

  // ================= C · back from Lanka: Jambavan tells Ram (30.1–3) =================
  function shotBack(t, lt, dur) {
    const g = t - LAND, landed = g > 0;
    camBegin(540, 1200, .95 + .006 * lt);
    h9Hill(t, 'hC');
    h9Slab(450, SY, 520, 'slC', GY - SY + 14);
    vanLakshman(150, GY, 20, { boilKey: 'lak', seed: 64, eyes: landed ? 'happy' : 'look', mouth: landed ? 'grin' : 'smile', lookX: .7, hx: .3 });
    ramSeat({ eyes: landed ? (blinkAt(t, BUB + 1.2) ? 'closed' : 'happy') : 'look', mouth: talk(t, -1, -1, landed ? 'grin' : 'smile'), lookX: .8, hx: .3, lookY: -.2 });
    // Hanuman drops from the sky, lands in a poof
    const fall = clamp((t - C0) / (LAND - C0)), hy = landed ? GY : lerp(900, GY, easeIn(fall)), tk = take(t, LAND, .7);
    const shy = t > BUB;
    hanuman(HXs - 60, hy, 21, { ...HN, boilKey: 'hc', noShadow: !landed, sq: tk.sq, dy: tk.dy + (landed && !shy ? hop(g, .25, 9, 2) : 0), eyes: shy ? 'happy' : 'shine', mouth: shy ? 'sheepish' : 'grin', blush: shy ? .9 : .3,
      lookX: -.7, hx: -.3, handL: shy ? [-4.4, -12] : [-4.6, -18.6], handR: shy ? [2.4, -24] : [4.6, -18.6], bendL: 1, bendR: 1, tailSway: t * 3 });
    if (landed) poof(HXs - 60, GY - 20, 150, g / .6, 'landpoof');
    // Jambavan talks with big arms; a bubble of Lanka on fire
    const jt = t > JAM;
    jambavan(900, GY, 19, { boilKey: 'jmb', seed: 66, lookX: -.8, hx: -.4, eyes: 'happy', mouth: jt ? talk(t, JAM, C0 + 4.4, 'grin', 'open') : 'smile', bow: .15,
      handL: jt ? [-5.6 - .8 * Math.sin(t * 6), -22 + Math.sin(t * 5) * .8] : undefined, bendL: 1 });
    h9Bubble(800, 1080, 130, 85, 860, 1230, popk(t, BUB, 5), 'bubC');
    if (t > BUB) h9Lanka(800, 1118, 190, t, 'lkC');
    camEnd();
    caps(t);
    wipeIn(lt, HILLW);
  }

  // ================= D · the jewel, held to his heart (31.1) =================
  function shotJewel(t, lt, dur) {
    const g = t - GIVE, given = t > HEART, k = ease(seg(t, GIVE, HEART));
    camBegin(500, 1170, 1.0 + .01 * lt);
    h9Hill(t, 'hC');
    h9Slab(450, SY, 520, 'slC', GY - SY + 14);
    // Ram's right hand reaches for it, then it goes to his heart
    const ro0 = { sit: 1 }, heart = handAt(SX, SY, RU, ro0, SX + 10, SY - 6.2 * RU);
    const jwH = [HXs - 70, GY - 22 * HU];   // in Hanuman's raised hands
    const reach = handAt(SX, SY, RU, ro0, lerp(SX + 160, jwH[0], k), lerp(SY - 300, jwH[1], k));
    ramSeat({ eyes: given ? 'closed' : 'wide', mouth: given ? 'smile' : 'O', lookX: given ? 0 : .8, hx: given ? 0 : .35, htilt: given ? -.08 : 0, mudra: 0,
      handR: given ? heart : reach, bendR: 1, handL: given ? handAt(SX, SY, RU, ro0, SX - 20, SY - 5.6 * RU) : undefined, bendL: 1 });
    const hk = { ...HN, boilKey: 'hd', lookX: -.7, hx: -.3, eyes: given ? 'teary' : 'happy', mouth: given ? 'wobble' : 'smile', blush: .6, tailSway: t * 2 };
    if (!given) { hk.handL = [-2.8 - 3 * k, -21.6]; hk.handR = [-1.2 - 3 * k, -21.6]; hk.bendL = 1; hk.bendR = 1; } else hk.pray = 1;
    hanuman(HXs, GY, HU, hk);
    const jx = given ? SX + 10 : lerp(jwH[0], jwH[0] - 60, k * 0), jy = given ? SY - 6.2 * RU : jwH[1];
    if (!given) h9Jewel(lerp(jwH[0], jwH[0] - 2.6 * HU, k), jy - 8, 34, .6, 'jwD');
    else { glow(jx, jy, 260, '#FFE2A0', .5 * clamp((t - HEART) * 2)); h9Jewel(jx, jy, 30, .4, 'jwD'); }
    if (given) hearts(SX + 20, SY - 22 * RU, t, HEART + .4, 'dhearts');
    camEnd();
    caps(t);
  }

  // ================= E · "no god, no human, no sage" (32.3) =================
  const citizen = (x, y, u, o) => narada(x, y, u, { veena: false, topknot: false, shawl: false, boilKey: 'cit', ...o, pal: { dhoti: '#2E7A9A', dhotiDk: '#1E5A74', dhotiLt: '#5EA6C4', border: '#F2C230', skin: '#E0A878', skinDk: '#BC845A', skinLt: '#F4C8A0' },
    col: '#E0A878', dk: '#BC845A', lt: '#F4C8A0',
    hat: (uu, sw) => { boilSeed('cit turban'); paint(U([[-3.3, -21.6], [-3.1, -23.8], [-1.6, -25.0], [0, -25.3], [1.7, -24.9], [3.2, -23.6], [3.3, -21.6], [0, -22.4]], uu), { wash: '#F2A23A', fill: '#C8781E', fillOp: 50, tex: .4, ink: HSK.ink, sw: sw * .7, curv: .4 }); } });
  function shotNone(t, lt, dur) {
    camBegin(500, 1170, 1.0 + .006 * lt);
    h9Hill(t, 'hC');
    h9Slab(450, SY, 520, 'slC', GY - SY + 14);
    ramSeat({ eyes: 'shine', mouth: talk(t, E0 + .2, E0 + 4.2, 'smile'), lookX: .8, hx: .35, brow: .5, handR: [5.6, -16.4], bendR: 1 });
    hanuman(HXs, GY, HU, { ...HN, boilKey: 'hd', pray: 1, lookX: -.7, hx: -.3, eyes: 'happy', mouth: 'smile', blush: .6, tailSway: t * 2 });
    camEnd();
    // three badges: a deva, a human, a sage, each shaking its head
    const B = [[180, 'deva'], [400, 'man'], [620, 'sage']];
    B.forEach(([x, who], i) => {
      const a = t - BADGE - i * .45, k = popk(t, BADGE + i * .45, 5) * (1 - seg(t, E0 + 4.2, E0 + 4.6)); if (a < 0 || k < .02) return;
      const y = 1330, sh = .5 * Math.sin(a * 14) * Math.exp(-Math.max(0, a - .5) * 1.5);
      boilSeed('badge' + i);
      push(); translate(x, y); scale(k); translate(-x, -y);
      paint(ellPts(x, y, 86, 86, 28), { wash: '#FFF6E2', ink: HSK.ink, sw: 1.6 });
      if (who === 'deva') indra(x, y + 56, 10.8, { boilKey: 'bind', eyes: 'happy', mouth: 'sheepish', bow: .2, lookX: sh, vajra: 0 });
      if (who === 'man') citizen(x, y + 126, 5.3, { sit: 0, eyes: 'happy', mouth: 'sheepish', hx: sh, noShadow: true });
      if (who === 'sage') rishi(x, y + 126, 5.3, 0, { boilKey: 'bri', eyes: 'happy', mouth: 'sheepish', hx: sh, noShadow: true, staff: 0 });
      pop();
    });
    caps(t);
  }

  // ================= F · "my heart can't even face you" (32.3) =================
  function shotFace(t, lt, dur) {
    const z = ease(seg(t, F0, F0 + 2.4));
    camBegin(lerp(500, 400, z), lerp(1170, 1066, z), lerp(1.0, 1.6, z));
    h9Hill(t, 'hC');
    h9Slab(450, SY, 520, 'slC', GY - SY + 14);
    const ro = { sit: 1 }, down = t > VERSE1 - .4;
    ramSeat({ eyes: down ? 'teary' : 'shine', mouth: talk(t, F0 + .2, F0 + 1.6, down ? 'wobble' : 'smile'), lookX: down ? .2 : .8, lookY: down ? .9 : 0, hx: down ? .1 : .35, htilt: down ? .06 : 0, brow: .6,
      mudra: 0, handL: handAt(SX, SY, RU, ro, SX - 8, SY - 6 * RU), bendL: 1, handR: [4.6, -9.6], bendR: 1 });
    hanuman(HXs, GY, HU, { ...HN, boilKey: 'hd', pray: 1, lookX: -.7, hx: -.3, eyes: 'happy', mouth: 'smile', blush: .6, tailSway: t * 2 });
    camEnd();
    rkVerse(['सनमुख होइ न सकत मन मोरा'], 470, 578, 62, t - VERSE1, { color: GOLDC, alpha: 1 - seg(t, F0 + 5.2, F0 + 5.4) });
    caps(t);
  }

  // ================= G · Hanuman freezes: Ram couldn't face HIM? =================
  function shotFreeze(t, lt, dur) {
    const g = t - G0;
    camBegin(lerp(660, 690, ease(clamp(g * 3))), lerp(1300, 1180, ease(clamp(g * 3))), lerp(1.2, 1.55, easeOut(clamp(g * 3))) + kick(t, G0 + .05));
    h9Hill(t, 'hC');
    h9Slab(450, SY, 520, 'slC', GY - SY + 14);
    ramSeat({ eyes: 'teary', mouth: 'wobble', lookY: .9, lookX: .2, hx: .1 });
    const turn = g > 1.6;
    hanuman(HXs, GY, HU, { ...HN, boilKey: 'hd', lookX: turn ? 0 : -.8, hx: turn ? 0 : -.35, eyes: 'wide', mouth: turn ? 'O' : 'flat', brow: 1, blush: 0,
      handL: [-2.6, -12.6], handR: [2.6, -12.6], bendL: 1, bendR: 1, tailSway: t * (turn ? 7 : .2), sq: g < .25 ? -.05 : 0,
      emote: turn ? '?' : '!!', emoteK: popk(t, turn ? G0 + 1.6 : G0 + .1, 6), emoteAge: turn ? g - 1.6 : g });
    camEnd();
    caps(t);
  }

  // ================= H · "son, I can never repay you", looking again and again (32.4) =================
  function shotRepay(t, lt, dur) {
    camBegin(510, 1170, 1.0 + .01 * lt);
    h9Hill(t, 'hC');
    h9Slab(450, SY, 520, 'slC', GY - SY + 14);
    const look = GL.some(a => t > a && t < a + .55);
    ramSeat({ eyes: t > TEAR ? 'teary' : (look ? 'shine' : 'normal'), mouth: talk(t, H0 + .2, H0 + 3.6, 'wobble'), lookX: look ? .9 : .1, lookY: look ? 0 : .8, hx: look ? .4 : .05, brow: .6 });
    if (t > TEAR) { const hd = naradaHead(SX, SY, RU, { sit: 1, hx: .05 }); tears(hd[0] - 30, hd[1] + 16, (t - TEAR) * .8, 'rTear', 1.1); tears(hd[0] + 34, hd[1] + 16, (t - TEAR - .3) * .8, 'rTear2', 1.1); }
    hanuman(HXs, GY, HU, { ...HN, boilKey: 'hd', lookX: -.7, hx: -.3, eyes: 'wide', mouth: 'wobble', blush: .9, sweat: t > H0 + 2, handL: [-2.2, -15.6], handR: [-.6, -16.6], bendL: 1, bendR: 1, tailSway: t * 4 });
    camEnd();
    caps(t);
  }

  // ================= I · he falls at Ram's feet: "save me, save me" (doha 32) =================
  const FX = 520;   // where he sits at the feet
  const FEETO = { sit: 1, bow: 1, lean: -1.4, hx: -.6 };
  const atFeet = (t, extra = {}) => hanuman(FX, GY, HU, { ...HN, boilKey: 'hf', ...FEETO, lookX: -.8, lookY: .6, tailSway: t * 1.5,
    handL: handAt(FX, GY, HU, FEETO, SX + 70, SY + 90), handR: handAt(FX, GY, HU, FEETO, SX + 150, SY + 110), bendL: 1, bendR: 1, ...extra });
  function shotFall(t, lt, dur) {
    const g = t - FLOP, down = g > 0;
    camBegin(480, 1170, 1.0 + .01 * lt + kick(t, FLOP + .15));
    h9Hill(t, 'hC');
    h9Slab(450, SY, 520, 'slC', GY - SY + 14);
    ramSeat({ eyes: down ? 'wide' : 'teary', mouth: down ? 'O' : 'wobble', lookX: down ? .7 : .8, lookY: down ? .7 : 0, hx: .3 });
    if (!down) {
      const k = ease(seg(t, I0 + .2, FLOP));
      hanuman(lerp(HXs, FX + 40, k), GY, HU, { ...HN, boilKey: 'hf', lookX: -.8, hx: -.4, eyes: 'teary', mouth: 'scream', blush: .9, lean: -1.2 * k, handL: [-6.4, -17], handR: [-4.6, -18.4], bendL: 1, bendR: 1, tailSway: t * 8, sweat: true });
    } else {
      const tk = take(t, FLOP, .8);
      atFeet(t, { sq: tk.sq, dy: tk.dy, eyes: g < 1.4 ? 'teary' : 'closed', mouth: talk(t, FLOP + .3, FLOP + 2.6, 'wobble', 'open'), blush: .9 });
      poof(FX - 40, GY - 10, 120, g / .5, 'flop');
    }
    camEnd();
    caps(t);
  }

  // ================= J · Ram tries to lift him: again, and again, and again (33.1) =================
  function shotLift(t, lt, dur) {
    camBegin(480, 1170, 1.0 + .006 * lt);
    h9Hill(t, 'hC');
    h9Slab(450, SY, 520, 'slC', GY - SY + 14);
    // one pull: 0..0.55 he stretches up, 0.55..0.9 he flops back (heart eyes)
    let pu = -1; for (const p of PULLS) if (t > p && t < p + 1.2) pu = t - p;
    const up = pu >= 0 ? (pu < .55 ? easeOut(pu / .55) : 1 - easeIn(clamp((pu - .55) / .3))) : 0;
    const hd = naradaHead(FX, GY, HU, FEETO);
    const sh = [hd[0] - 30 + 40 * up, hd[1] + 60 - 80 * up];
    const ro = { sit: 1, lean: .9 * (pu >= 0 ? 1 : .4) };
    ramSeat({ ...ro, eyes: pu >= 0 && pu < .6 ? 'determined' : 'happy', mouth: pu >= 0 && pu < .6 ? 'grin' : 'smile', lookX: .7, lookY: .7, hx: .4, mudra: 0,
      handR: handAt(SX, SY, RU, ro, sh[0] + 30, sh[1]), handL: handAt(SX, SY, RU, ro, sh[0] - 20, sh[1] + 20), bendL: 1, bendR: 1 });
    atFeet(t, { boilKey: 'hj', dy: -3.4 * up, sq: -.22 * up + (pu > .85 && pu < 1.1 ? .12 * Math.sin((pu - .85) * 25) : 0), eyes: up > .2 ? 'heart' : 'closed', mouth: 'smile', blush: 1, bow: 1 - .5 * up });
    for (const p of PULLS) hearts(FX - 40, GY - 13 * HU, t, p + .85, 'jh' + p);
    camEnd();
    caps(t);
  }

  // ================= K · lost in love; the lotus hand on his head (33.1) =================
  function shotLove(t, lt, dur) {
    const z = ease(seg(t, K0, K0 + 3));
    camBegin(lerp(480, 470, z), lerp(1170, 1150, z), lerp(1.0, 1.12, z));
    h9Hill(t, 'hC');
    h9Slab(450, SY, 520, 'slC', GY - SY + 14);
    const hd = naradaHead(FX, GY, HU, FEETO);
    const ro = { sit: 1, lean: .7 };
    glow(hd[0], hd[1], 260, '#FFE7B0', .35);
    ramSeat({ ...ro, eyes: 'teary', mouth: 'smile', lookX: .6, lookY: .8, hx: .35, mudra: 0, handR: handAt(SX, SY, RU, ro, hd[0] - 6, hd[1] - 2.4 * HU), bendR: 1 });
    atFeet(t, { boilKey: 'hk', eyes: 'closed', mouth: 'smile', blush: 1, dy: .1 * Math.sin(t * 2) });
    h9Palm(hd[0] - 4, hd[1] - 5.4 * HU, 3.4 * HU, -.15, 'palmK', naradaLocal(SX, SY, RU, ro, 6.2, -12.4));
    hearts(hd[0] + 20, hd[1] - 120, t, K0 + 1.2, 'kh1'); hearts(hd[0] + 20, hd[1] - 120, t, K0 + 3.2, 'kh2');
    camEnd();
    rkVerse(['प्रेम मगन तेहि उठब न भावा'], 470, 578, 64, t - VERSE2, { color: GOLDC, alpha: 1 - seg(t, K0 + 5.2, K0 + 5.4) });
    caps(t);
    wipeOut(lt, dur, SNOWW);
  }

  // ================= L · Kailash: Shiva, telling it, has to stop (33.1–2) =================
  function shotShiva(t, lt, dur) {
    const lost = t > STOP && t < ON, g = t - STOP;
    camBegin(560, 1265, 1.1 + .008 * lt);
    h9Kailash(t, 'kL');
    shiva(420, 1720, 25, { boilKey: 'shv', seed: 70, eyes: lost ? 'closed' : (blinkAt(t, ON) ? 'closed' : 'normal'), mouth: lost ? 'smile' : talk(t, ON > t ? L0 + .2 : ON + .2, ON > t ? STOP : L0 + 5, 'smile'), lookX: .6, hx: lost ? 0 : .25, htilt: lost ? -.08 : 0,
      handR: lost ? undefined : [5.6 + .6 * Math.sin(t * 4), -10.6], bendR: 1 });
    const wv = t > WAVE && t < ON - .2;
    parvati(760, 1720, 20, { boilKey: 'prv', seed: 71, lookX: -.8, hx: -.4, eyes: wv ? 'wide' : 'happy', mouth: wv ? 'O' : 'smile', brow: 0,
      handL: wv ? [-5.6 + 1.2 * Math.sin((t - WAVE) * 12), -19.6] : undefined, bendL: 1, pray: wv ? 0 : (t > ON ? 0 : .0),
      emote: wv ? '?' : null, emoteK: popk(t, WAVE + .2, 6), emoteAge: t - WAVE });
    if (lost && g > 1.0) hearts(590, 1330, t, STOP + 1.0, 'shh');
    camEnd();
    caps(t);
    wipeIn(lt, SNOWW);
    wipeOut(lt, dur, HILLW);
  }

  // ================= M · lifted, hugged, hand in hand, seated right beside him (33.2) =================
  const BX = 560, BY = SY;   // Hanuman's seat on the slab, beside Ram
  function seatedPair(t, ho = {}, ro2 = {}) {
    const ro = { sit: 1 };
    const hand = [(SX + BX) / 2 + 20, SY - 4.4 * RU];
    ramSeat({ eyes: 'happy', mouth: 'smile', lookX: .7, hx: .3, mudra: 0, handR: handAt(SX, SY, RU, ro, hand[0], hand[1]), bendR: 1, ...ro2 });
    hanuman(BX + 40, BY, 23, { ...HN, boilKey: 'hm', sit: 1, eyes: 'happy', mouth: 'grin', blush: 1, lookX: -.7, hx: -.35, handL: handAt(BX + 40, BY, 23, { sit: 1 }, hand[0] + 16, hand[1] + 6), bendL: 1, tailSway: t * 2, ...ho });
  }
  function shotSeat(t, lt, dur) {
    const lifted = t > LIFT, hugging = t > HUG && t < SEAT, seated = t >= SEAT;
    camBegin(500, 1170, 1.0 + .008 * lt + kick(t, HUG + .1) + kick(t, SEAT + .1));
    h9Hill(t, 'hC');
    h9Slab(450, SY, 520, 'slC', GY - SY + 14);
    if (!lifted) {
      ramSeat({ eyes: 'teary', mouth: 'smile', lookX: .6, lookY: .8, hx: .35 });
      atFeet(t, { boilKey: 'hm0', eyes: 'closed', mouth: 'smile', blush: 1 });
    } else if (!seated) {
      const k = ease(seg(t, LIFT, HUG)), tk = take(t, LIFT, .6);
      const hx = lerp(FX, 540, k);
      const held = t > HUG;
      const ro = { sit: 1, lean: held ? 1.2 : .8 * k };
      const hd = [hx, GY - 20.6 * HU];
      ramSeat({ ...ro, eyes: held ? 'closed' : 'happy', mouth: held ? 'smile' : 'grin', lookX: .8, hx: .45, htilt: held ? .14 : 0, mudra: 0,
        handR: handAt(SX, SY, RU, ro, hd[0] + (held ? 40 : 0), hd[1] + 5.4 * HU), handL: handAt(SX, SY, RU, ro, hd[0] - 30, hd[1] + 8.4 * HU), bendL: .6, bendR: -.4 });
      hanuman(hx, GY, HU, { ...HN, boilKey: 'hm1', sq: tk.sq, dy: tk.dy, eyes: held ? (t - HUG > 1 ? 'teary' : 'closed') : 'wide', mouth: held ? 'wobble' : 'O', blush: 1, lookX: -.8, hx: -.45, htilt: held ? -.12 : 0,
        handL: held ? [-6.6, -15.6] : [-3.6, -16.6], handR: held ? [-2.8, -14.4] : [2.6, -14.6], bendL: -.5, bendR: 1, tailSway: t * 3 });
      if (held) { glow(500, GY - 17 * HU, 480, '#FFE2A0', .5 * clamp((t - HUG) * 2)); hearts(500, GY - 25 * HU, t, HUG + .5, 'mh1'); sparkleBurst(500, GY - 18 * HU, 300, (t - HUG) * .7, 'mburst', 12, ['#FFFFFF', GOLDC]); }
    } else {
      seatedPair(t, { sq: take(t, SEAT, .6).sq, dy: take(t, SEAT, .6).dy });
      sparkleBurst(BX + 40, BY - 12 * 23, 260, (t - SEAT) * .8, 'seatburst', 10, ['#FFFFFF', GOLDC]);
      hearts(470, SY - 23 * RU, t, SEAT + .5, 'mh2');
    }
    camEnd();
    caps(t);
  }

  // ================= N · twist: Ram sat him beside himself =================
  function shotBeside(t, lt, dur) {
    camBegin(470, 1150, 1.15 + .012 * lt);
    h9Hill(t, 'hC');
    h9Slab(450, SY, 520, 'slC', GY - SY + 14);
    glow(470, SY - 10 * RU, 520, '#FFE7B0', .35);
    seatedPair(t, { eyes: blinkAt(t, N0 + 2.6) ? 'closed' : 'heart', htilt: -.08 }, { eyes: 'happy', htilt: .06 });
    hearts(470, SY - 23 * RU, t, N0 + .4, 'nh1'); hearts(470, SY - 23 * RU, t, N0 + 2.4, 'nh2');
    camEnd();
    caps(t);
  }

  // ================= O · "how did you burn Lanka?" "all your grace" (33.3–5) =================
  function shotGrace(t, lt, dur) {
    camBegin(420, 1170, .95 + .006 * lt);
    h9Hill(t, 'hC');
    h9Slab(450, SY, 520, 'slC', GY - SY + 14);
    const ans = t > ANS, g = t - ANS;
    const ro = { sit: 1 };
    ramSeat({ eyes: 'happy', mouth: talk(t, O0 + .2, O0 + 1.8, 'smile'), lookX: .7, hx: .3, brow: .4, handL: undefined });
    hanuman(BX + 40, BY, 23, { ...HN, boilKey: 'hm', sit: 1, eyes: ans ? 'happy' : 'look', mouth: ans ? talk(t, ANS + .1, ANS + 2, 'grin', 'open') : 'O', blush: 1, lookX: ans ? -.7 : -.2, lookY: ans ? 0 : -.8, hx: ans ? -.35 + .3 * Math.sin(g * 12) * (1 - clamp(g / .8)) : -.1,
      pray: ans && g > .9 ? 1 : 0, handL: ans && g <= .9 ? [-7.2, -16.4] : undefined, bendL: 1, tailSway: t * 2 });
    // the bubble: Lanka burning; at the answer it turns to Ram (a gold arrow of light)
    h9Bubble(94, 1002, 120, 75, 250, 1080, popk(t, O0 + .6, 5) * (1 - seg(t, ANS + .6, ANS + .9)), 'bubO');
    if (t > O0 + .6 && t < ANS + .7) h9Lanka(94, 1035, 170, t, 'lkO');
    if (ans && g > .9) hearts(SX, SY - 22 * RU, t, ANS + 1, 'oh');
    camEnd();
    caps(t);
    wipeOut(lt, dur, PEACH);
  }

  // ================= P · the ask: at the feet, or by his side? =================
  function shotAsk(t, lt, dur) {
    const g = t - P0;
    camBegin(540, 1200, .95 + .01 * lt);
    warmBack(t, 'wbP', 540, 1250);
    boilSeed('askground'); paint(rectPts(-300, 1720, W + 600, 900), { wash: '#E8B07A', ink: null });
    h9Slab(450, SY, 520, 'slP', GY - SY + 14);
    vanRam(400, SY, 23, { ...RM, sit: 1, kodanda: false, mudra: 1, handR: [4.4, -17.2], bendR: 1, eyes: blinkAt(t, P0 + 2.4) ? 'closed' : 'happy', mouth: 'smile', lookX: .2 });
    h9Spot(620, SY + 4, 90, t, popk(t, P0 + .6, 4), 'spS');
    h9Spot(480, GY + 24, 110, t, popk(t, P0 + .3, 4), 'spF');
    hanuman(860, GY, 20, { ...HN, boilKey: 'hp', eyes: 'happy', mouth: 'grin', lookX: 0, hx: .1, blush: .5, handL: g > 1.4 ? [-7.6, -15.6 - 3 * (Math.sin(g * 2.5) > 0 ? 1 : 0)] : [-2.6, -12.6], bendL: 1, tailSway: t * 2,
      emote: g > .8 ? '?' : null, emoteK: popk(t, P0 + .8, 6), emoteAge: g - .8 });
    camEnd();
    h9Chip('SIDE', 660, 1090, t - P0 - 1.0, { w: 190, h: 74, size: 48, col: GOLDC });
    h9Chip('FEET', 300, 1440, t - P0 - .7, { w: 190, h: 74, size: 48, col: GOLDC });
    caps(t);
    wipeIn(lt, PEACH);
  }
  function shotCard(t, lt, dur) { hsCard(t, CARDC); }

  shots([[0, shotHook], [B0, shotRespect], [C0, shotBack], [D0, shotJewel], [E0, shotNone], [F0, shotFace], [G0, shotFreeze], [H0, shotRepay],
    [I0, shotFall], [J0, shotLift], [K0, shotLove], [L0, shotShiva], [M0, shotSeat], [N0, shotBeside], [O0, shotGrace], [P0, shotAsk], [CARD, shotCard]]);
})();
