// kanya.js: "Kanyadaan does NOT mean giving your daughter away." (ad 168, Painted, voiced in English or Hindi: whichever
// VO file is loaded first). Harihara's commentary on the Paraskara Grihya Sutra: the "daan" in kanyadaan is figurative,
// because a daughter never stops being one's own; the wedding mantra then asks who gave her, and answers "Love gave, to
// Love". Times: kanya_tl.js (from the voice). Cast, props, captions, card: kanya_props.js. Sources: STORYBOARD.md.
(() => {
  const { SHOCK, TAG, BOOK, COW, HAND, NOTMY, STILL, DOOR, HUG, BURN, FLY, WHO, FIRE, Q1, Q2, LOVE, A1, A2, AUNT, SEND, ASK, WORD, CARD } = KT;
  const CARDC = cardTimes(CARD - .12);
  const eio = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  const talk = (t, a, b, rest = 'flat', open = 'open') => (t > a && t < b && Math.sin((t - a) * 17) > -.2) ? open : rest;
  const wipeIn = (lt, cols) => { if (lt < .22) { flushLetters(); brushWipe(.5 + lt / .44, cols); } };
  const wipeOut = (lt, dur, cols) => { if (lt > dur - .22) { flushLetters(); brushWipe((lt - (dur - .22)) / .44, cols); } };
  const REDW = ['#8E1626', '#C8283A'], MUDW = ['#BE9A68', '#E2C69A'], FIREW = ['#F07A22', '#FFD27A'];
  const caps = t => { for (const k of VO.caps) if (k.id !== 'card') karLine(k.id === 'hook' ? { ...k, a: k.a - 1, b: SHOCK } : k.id === 'ask' && k.at.at(-1) >= WORD - .01 ? { ...k, b: CARD + 1 } : k.id === 'cow' ? { ...k, b: Math.min(k.b, STILL) } : k.id === 'para' && k.a < SEND ? { ...k, b: Math.min(k.b, SEND) } : k, t, k.id === 'hook' ? { lit: 1, noFade: 1 } : {}); };

  // ================= 1 · the hook: her hennaed hand in her father's; both close to tears =================
  const PX = 348, BX = 700, HY = 1790, HU = 29;
  const handsP = { handR: [6.0, -13.2], bendR: .5, handL: [-3.5, -10.8], bendL: .6 }, handsB = { handL: [-5.9, -13.5], bendL: .5, handR: [-4.2, -12.7], bendR: -.2 };
  function shotHook(t, lt) {
    camBegin(530, 1205 - 4 * lt, 1.3 + .03 * lt);
    nightMandap('A', { w: 900, top: 800 });
    glow(528, 1400, 300, '#FFD27A', .5);
    papa(PX, HY, HU, { ...handsP, eyes: 'teary', wet: .7, lookX: .9, lookY: .1, brow: .7, mouth: 'smile', hx: .5, htilt: .05 });
    bride(BX, HY, HU - 1, { ...handsB, eyes: 'teary', wet: .7, lookX: -.9, lookY: -.1, brow: .6, mouth: 'smile', hx: -.5, htilt: -.05 });
    camEnd(); caps(t);
  }
  // ================= 2 · "but daan means donating": the tag drops on her =================
  function shotTag(t, lt, dur) {
    const on = t > TAG, k = on ? 1 : 0, fall = easeIn(clamp((t - TAG + .22) / .22)), p = eio(clamp((t - TAG) / .35)), sw = on ? .3 * Math.exp(-2.4 * (t - TAG)) * Math.cos(9 * (t - TAG)) : 0;
    camBegin(lerp(540, 640, p), lerp(1215, 1225, p), lerp(1.24, 1.46, p) + .01 * lt);
    nightMandap('B', { w: 900, top: 800 });
    papa(PX - 20, HY, HU, { eyes: k ? 'wide' : 'look', lookX: .9, lookY: k ? .3 : 0, brow: k ? 1 : .4, mouth: k ? 'O' : 'flat', hx: .5, handR: k ? [4.6, -17.6] : [3.6, -11.4], bendR: 1, handL: [-3.4, -10.8], sq: take(t, TAG + .05, .4).sq });
    bride(BX, HY, HU - 1, { eyes: k ? 'wide' : 'look', lookX: k ? -.9 : (Math.sin(lt * 2.2) * .8), lookY: k ? -.1 : -.2, brow: k ? 1 : .2, mouth: k ? 'O' : 'flat', hx: k ? -.55 : -.1, handL: [-3.0, -11.0], handR: [3.0, -11.0], sq: take(t, TAG + .02, .5).sq });
    if (t > TAG - .22) daanTag(BX - 4, lerp(600, HY - 11.6 * (HU - 1), fall), 1.0, 'B tag', { rot: sw, len: 150 });
    camEnd();
    if (on) for (const [x, y, d] of [[250, 800, 0], [820, 1250, .1]]) { const a = (t - TAG - d) * 5; if (a > 0) letter('?!', x, y, 120, GOLDC, { screen: true, stroke: AB.ink, sw: .2, ink: false, pop: a, rot: Math.sin(t * 8 + x) * .08 }); }
    caps(t); wipeOut(lt, dur, MUDW);
  }
  // ================= 3 · the old commentary =================
  function shotBook(t, lt, dur) {
    const k = lt / dur;
    camBegin(540, 1180 - 30 * k, 1.1 + .1 * k);
    boilSeed('C wall'); paint(rectPts(-300, -300, W + 600, H + 900), { wash: '#6A3E34', ink: null }); paint(rectPts(-300, 1000, W + 600, 1200), { fill: '#3A1E22', fillOp: 120, bleed: .3, tex: .4, ink: null });
    for (let i = 0; i < 5; i++) { boilSeed('C shelf' + i); paint(rrPts(-10 + i * 222, 820, 190, 74, 10), { wash: ['#B8483A', '#C88A3A', '#4A6A5A', '#8A4A6A', '#B8683A'][i], fill: '#2A1822', fillOp: 45, tex: .5, ink: AB.ink, sw: 1.2 }); inkLine([[60 + i * 222, 822], [60 + i * 222, 892]], 2, '#F2D08A', 'ink', 0); inkLine([[120 + i * 222, 822], [120 + i * 222, 892]], 2, '#F2D08A', 'ink', 0); }
    paint(rectPts(-300, 894, W + 600, 22), { wash: '#8A5A34', ink: AB.ink, sw: 1.2 });
    glow(540, 1180, 560, '#FFC25A', .55);
    boilSeed('C table'); paint(rectPts(-300, 1470, W + 600, 900), { wash: '#8A5230', fill: '#54301C', fillOp: 60, tex: .6, ink: AB.ink, sw: 1.6 });
    pothi(540, 1290, 800, 'C po');
    for (const s of [-1, 1]) { const x = 540 + s * 440, y = 1490; boilSeed('C diya' + s); glow(x, y - 60, 200, '#FFB43A', .7); paint([[x - 48, y - 26], [x + 48, y - 26], [x + 28, y], [x - 28, y]], { wash: '#C8862E', ink: AB.ink, sw: 1.2 }); paint([[x - 11, y - 26], [x + Math.sin(T * 7 + s) * 4, y - 84 - Math.sin(T * 9) * 6], [x + 11, y - 26]], { wash: '#FFE08A', ink: '#F07A22', sw: .8, curv: .5 }); }
    camEnd(); caps(t);
    if (lt > .25) letter('HARIHARA ON THE PARASKARA GRIHYA SUTRA', 500, 1420, 34, '#FFE9B8', { screen: true, font: '700 34px Poppins', stroke: AB.ink, sw: .22, ink: false, rot: 0, maxW: 800, alpha: clamp((lt - .25) * 4) });
    wipeIn(lt, MUDW);
  }
  // ================= 4 · a real daan: the cow's rope changes hands; she isn't his any more =================
  function shotCow(t, lt, dur) {
    const g = eio(clamp((t - COW - .9) / .5)), walk = clamp((t - HAND - .1) / 2.2), gone = t > NOTMY, X = walk * 150;
    camBegin(540, 1275, 1.02 + .012 * lt);
    vLane('D', { houseX: 980, sky: '#CFE8F4' });
    const po = { pagdi: '#E8672E', eyes: gone ? 'sad' : 'happy', lookX: .9, brow: gone ? .8 : .3, mouth: gone ? 'frown' : 'smile', hx: .5, handR: gone ? [5.0, -15.6] : [lerp(5.6, 3.8, g), lerp(-13.4, -11.6, g)], bendR: .6, handL: [-3.4, -10.6], sq: take(t, NOTMY, .25).sq };
    papa(190, AFL + 70, 26, po);
    const nx = 860 + X, no = { eyes: 'happy', lookX: -.5, mouth: gone ? 'grin' : 'smile', hx: -.3, handL: [lerp(-4.6, -3.6, 0), -12.8], bendL: .6, handR: [3.6, -11], walk: walk > 0 && walk < 1 ? t * 1.1 : null };
    const co = { coat: 'gauri', walk: walk > 0 && walk < 1 ? t * .9 : null, eyes: gone ? 'wide' : 'happy', lookX: gone ? -1 : .3, mouth: 'smile', lift: .2, boilKey: 'D cow' };
    const cx = 500 + X; cow(cx, AFL + 130, 27, co);
    neighbour(nx, AFL + 50, 25, no);
    const mz = cowMuzzle(cx, AFL + 130, 27, co), hA = bossHand(190, AFL + 70, 26, po, 1), hB = bossHand(nx, AFL + 50, 25, no, -1), hd = [lerp(hA[0], hB[0], g), lerp(hA[1], hB[1], g)];
    boilSeed('D rope'); inkLine([mz, [(mz[0] + hd[0]) / 2, Math.max(mz[1], hd[1]) + 56], hd], 1.7, '#C89A5A', 'ink', .5);
    if (g > .5) { boilSeed('D tag'); daanTag(cx - 40, AFL - 20, .62, 'D tag', { rot: .06 * Math.sin(t * 3), len: 110 }); }
    camEnd(); caps(t); wipeIn(lt, MUDW); wipeOut(lt, dur, REDW);
  }
  // ================= 5 · "but a daughter?" =================
  function shotBut(t, lt) {
    camBegin(700, 1215, 1.95 + .05 * lt);
    nightMandap('E', { w: 1000, top: 760 });
    bride(700, HY, HU, { eyes: 'teary', wet: .9, lookX: -.1, lookY: -.2, brow: .8, mouth: 'flat', htilt: .04, handL: [-1.6, -13.2], handR: [1.6, -13.2] });
    camEnd(); caps(t); wipeIn(lt, REDW);
  }
  // ================= 6 · years later: she's at his door =================
  function shotDoor(t, lt, dur) {
    const h = eio(clamp((t - HUG + .25) / .4)), w = clamp(lt / .9);
    camBegin(lerp(540, 500, h), lerp(1235, 1215, h), lerp(1.1, 1.36, h) + .01 * lt);
    vCourtyard('F', { tulsi: 950, niche: false, wall: '#F0D8A8' });
    boilSeed('F door'); paint(rectPts(560, 900, 290, AFL - 900), { wash: '#FFF2C8', ink: AB.ink, sw: 2 }); paint([[560, 900], [500, 930], [500, AFL + 24], [560, AFL]], { wash: '#2E7A9A', fill: '#1E5670', fillOp: 50, tex: .5, ink: AB.ink, sw: 1.4 }); vToran(560, 850, 900, 'F tor');
    glow(700, 1260, 340, '#FFE9A8', .5);
    const bx = lerp(lerp(790, 690, easeOut(w)), 590, h), wv = Math.sin(t * 13) * .6;
    const pp = lerp(300, 375, h), up = clamp(lt * 4);
    if (h < .5) bag(bx + 120, AFL + 62, .95, 'F bag'); else bag(840, AFL + 62, .95, 'F bag');
    beti(bx, AFL + 50, 26, { eyes: h > .5 ? 'closed' : 'happy', lookX: -.8, mouth: h > .5 ? 'smile' : 'grin', hx: -.45, htilt: -.14 * h, walk: w < 1 ? t * 1.5 : null, handL: h > .4 ? [-4.4, -13.6] : [-5.6 + wv, -20.0], bendL: h > .4 ? .5 : 1, handR: h > .4 ? [-2.6, -12.6] : [3.2, -11], bendR: h > .4 ? -.2 : .5, blush: .6 });
    papa(pp, AFL + 80, 27, { pagdi: '#F6F0E2', pagdiDk: '#C8BCA2', jacket: '#7A5A3A', age: 1, eyes: h > .5 ? 'happy' : (lt < .35 ? 'wide' : 'happy'), lookX: h > .5 ? .2 : .9, brow: .7, mouth: h > .5 ? talk(t, HUG, HUG + 1.2, 'grin', 'open') : 'grin', hx: h > .5 ? .15 : .5, htilt: .08 * h, handR: h > .4 ? [7.2, -14.4] : [lerp(3.6, 6.4, up), lerp(-11, -16.0, up)], bendR: h > .4 ? .3 : .7, handL: [-3.6, -11], bendL: .6, pal: { stache: '#DAD6DA', hair: '#D2CED2', hairLt: '#F4F2F4' }, sq: take(t, DOOR + .25, .35).sq });
    for (let i = 0; i < 5; i++) heartUp(400 + i * 60, 1120 - (i % 2) * 40, 26 + (i % 3) * 7, (t - HUG - i * .16) / 1.5);
    camEnd(); caps(t); wipeIn(lt, ['#F2C230', '#FFF0C0']); wipeOut(lt, dur, FIREW);
  }
  // ================= 7 · so it was never literal: the tag goes into the fire =================
  function shotBurn(t, lt, dur) {
    const f = clamp((t - FLY) / .55), b = clamp((t - FLY - .55) / 1.05), arc = Math.sin(f * Math.PI) * 70;
    camBegin(540, 1320, 1.1 + .03 * lt);
    nightMandap('G', { w: 940, top: 860, kund: false });
    const th = eio(clamp((t - FLY + .15) / .2));
    bride(880, AFL + 30, 25, { eyes: b > .2 ? 'happy' : 'look', lookX: -.9, lookY: .6, brow: .5, mouth: b > .2 ? 'grin' : 'smile', hx: -.5, handL: [-4.6, -12.8], handR: [3, -11] });
    papa(200, AFL + 40, 26, { eyes: b > .2 ? 'happy' : 'normal', lookX: .9, lookY: .5, brow: f > 0 ? .5 : -.3, mouth: b > .2 ? 'grin' : 'flat', hx: .5, handR: [lerp(3.4, 6.2, th), lerp(-18.6, -15.0, th)], bendR: 1, handL: [-3.4, -10.8] });
    vFire(540, AFL + 96, 1.15, 'G fire', 1 + 1.3 * Math.sin(Math.PI * clamp(b * 1.1)));
    if (f < 1) daanTag(lerp(300, 540, f), lerp(1300, 1540, easeIn(f)) - arc, .74, 'G tag', { rot: f * 5.4, string: false });
    else if (b < 1) daanTag(540, 1540 + b * 60, .74, 'G tag', { rot: -.1, burn: b, string: false });
    boilSeed('G kund'); paint([[400, AFL + 70], [680, AFL + 70], [650, AFL + 180], [430, AFL + 180]], { wash: VL.brick, fill: VL.brickDk, fillOp: 55, tex: .5, ink: AB.ink, sw: 1.5 }); inkLine([[410, AFL + 106], [670, AFL + 106]], 1.6, VL.brickDk, 'ink', 0);
    camEnd(); caps(t); wipeIn(lt, FIREW);
  }
  // ================= 8 · then who gave her? they all look at each other =================
  function shotWho(t, lt) {
    const q = Math.floor(lt / .42) % 2 ? 1 : -1;
    camBegin(540, 1230, 1.08 + .02 * lt);
    nightMandap('H', { w: 1000, top: 820 });
    papa(215, AFL + 90, 26, { eyes: 'wide', lookX: q > 0 ? .9 : .2, brow: 1, mouth: 'O', hx: .4, handR: [4.2, -14.6], handL: [-4.2, -14.6], bendR: 1, bendL: 1, emote: '?', emoteK: backOut(clamp((lt - .1) * 5)), emoteAge: lt });
    groom(868, AFL + 80, 26, { eyes: 'wide', lookX: q > 0 ? -.9 : -.2, brow: 1, mouth: 'sheepish', hx: -.4, handR: [4.2, -14.6], handL: [-4.2, -14.6], bendR: 1, bendL: 1 });
    bride(540, AFL + 110, 26, { eyes: 'look', lookX: q * .9, brow: .8, mouth: 'flat', hx: q * .45, handL: [-2.8, -11.4], handR: [2.8, -11.4] });
    camEnd(); caps(t);
  }
  // ================= 9 · the mantra's question, written in the fire =================
  const DEV = '"Tiro Devanagari Sanskrit"';
  const verse = (txt, x, y, size, a, col = '#FFE9A8') => { if (a <= 0) return; letter(txt, x, y, size, col, { screen: true, font: `${size}px ${DEV}`, stroke: '#5A1A10', sw: .2, ink: false, pop: a * 5, rot: 0, maxW: 800 }); };
  const small = (txt, y, a) => { if (a > 0) letter(txt, 507, y, 36, '#FFF5E2', { screen: true, font: '700 36px Poppins', stroke: '#3A1420', sw: .22, ink: false, rot: 0, maxW: 800, alpha: clamp(a * 5) }); };
  function fireBg(key, k, zoom) {
    boilSeed(key + ' bg'); paint(rectPts(-500, -300, W + 1000, H + 800), { wash: '#3A1626', ink: null }); paint(rectPts(-500, 1100, W + 1000, 1200), { fill: '#A83A1E', fillOp: 130, bleed: .35, tex: .3, ink: null });
    glow(540, 1400, 760, '#FF8A2A', .55);
  }
  function shotFire(t, lt, dur) {
    const k = 1.25 + .25 * clamp(lt) + (t > Q1 ? .5 * Math.exp(-2.5 * (t - Q1)) : 0) + (t > Q2 ? .6 * Math.exp(-2.5 * (t - Q2)) : 0);
    camBegin(540, 1220, 1.0 + .03 * lt);
    fireBg('I', k); vFire(540, 1800, 2.5, 'I fire', k, { glow: .9 });
    boilSeed('I kund'); paint([[170, 1780], [910, 1780], [850, 2060], [230, 2060]], { wash: VL.brick, fill: VL.brickDk, fillOp: 60, tex: .5, ink: AB.ink, sw: 2 });
    camEnd();
    verse('कोऽदात्', 507, 850, 168, (t - Q1 + .1)); small('KO ADĀT?', 960, t - Q1 - .05);
    verse('कस्मा अदात्', 507, 1110, 150, (t - Q2 + .1)); small('KASMĀ ADĀT?', 1216, t - Q2 - .05);
    caps(t); wipeIn(lt, FIREW); wipeOut(lt, dur, ['#F5A623', '#FFE69A']);
  }
  // ================= 10 · Love gave, to Love: three hands; then two men in tears =================
  function palm(x, y, s, flip, col, dk, sleeve, sleeveDk, key, o = {}) {   // a hand from the side, open, the forearm in from the edge; flip -1: from the right
    boilSeed(key); push(); translate(x, y); rotate(o.rot || 0); scale(s * flip, s);
    paint([[-720, -64], [-170, -52], [-170, 62], [-720, 92]], { wash: col, fill: dk, fillOp: 45, tex: .4, ink: AB.ink, sw: 2 });
    paint([[-760, -104], [-330, -88], [-310, 96], [-760, 130]], { wash: sleeve, fill: sleeveDk, fillOp: 55, tex: .5, ink: AB.ink, sw: 2 });
    if (o.trim) paint([[-352, -94], [-322, -92], [-302, 100], [-332, 102]], { wash: o.trim, ink: AB.ink, sw: 1.2 });
    if (o.bangles) for (let i = 0; i < 5; i++) paint([[-296 + i * 20, -66], [-283 + i * 20, -66], [-277 + i * 20, 80], [-290 + i * 20, 80]], { wash: i % 2 ? '#F2C230' : '#D2283A', ink: AB.ink, sw: .8 });
    paint([[-190, -54], [-70, -66], [50, -56], [210, -30], [232, -8], [214, 14], [60, 40], [-60, 66], [-190, 62]], { wash: col, fill: dk, fillOp: 35, tex: .4, ink: AB.ink, sw: 2, curv: .35 });
    for (let i = 0; i < 2; i++) inkLine([[66, -32 + i * 24], [206, -18 + i * 15]], 1.5, dk, 'ink', .3);
    paint([[-110, -50], [-40, -108], [26, -122], [44, -98], [0, -76], [-40, -46]], { wash: col, ink: AB.ink, sw: 1.8, curv: .4 });
    if (o.mehndi) { paint(ellPts(-60, 2, 30, 26, 14), { wash: null, ink: '#8E3A1E', sw: 3 }); paint(ellPts(-60, 2, 11, 10, 10), { wash: '#8E3A1E', ink: null }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; paint(ellPts(-60 + Math.cos(a) * 42, 2 + Math.sin(a) * 37, 6, 6, 8), { wash: '#8E3A1E', ink: null }); } for (let i = 0; i < 4; i++) paint(ellPts(30 + i * 44, -8 + i * 1.5, 8, 7, 8), { wash: '#8E3A1E', ink: null }); }
    pop();
  }
  const SPLIT = VO.lines.love.end - .1;
  function shotLove(t, lt, dur) {
    if (t < SPLIT) {
      const a = easeOut(clamp(lt / .55)), g = eio(clamp((t - A1) / .6)), r = eio(clamp((t - A2 + .15) / .45));
      camBegin(540, 1010, 1.0 + .035 * lt);
      boilSeed('J bg'); paint(rectPts(-500, -300, W + 1000, H + 800), { wash: '#F2A65A', ink: null }); paint(rectPts(-500, -300, W + 1000, 1100), { fill: '#C8485A', fillOp: 110, bleed: .35, tex: .3, ink: null });
      glow(540, 1210, lerp(300, 720, g), '#FFF0B0', .5 + .45 * g);
      for (let i = 0; i < 14; i++) { const q = frac(hash(i * 3.1) + t * (.1 + .06 * hash(i))), x = hash(i * 7.7) * 1080; boilSeed('J pet' + i); paint(ellPts(x + Math.sin(t * 2 + i) * 20, -60 + q * 2100, 15, 9, 9, 0, t * 1.5 + i), { wash: i % 2 ? '#F5A623' : '#E2344A', ink: null }); }
      // papa's from below left, the groom's open hand from the right, hers resting on them
      palm(lerp(-300, 470, a), 1350, 1.05, 1, PAPA_PAL.skin, PAPA_PAL.skinDk, '#F6EAD0', '#D2BE94', 'J papa', { rot: -.06 });
      palm(lerp(1400, 610, lerp(a, 1, r)), 1290 - 16 * r, 1.0, -1, '#C48A5E', '#9E673E', '#E2B04A', '#A87A22', 'J groom', { rot: .05, trim: '#8E1626' });
      palm(lerp(-260, 500, a) + 40 * r, 1205 + 4 * r, .9, 1, BRIDE_PAL.skin, BRIDE_PAL.skinDk, '#C8202E', '#8E1220', 'J bride', { rot: .06, bangles: 1, mehndi: 1, trim: '#F2C230' });
      if (g > 0) { boilSeed('J heart'); const p = 1 + .06 * Math.sin(t * 7); paint(heartPts(590, 1068, 50 * backOut(g) * p), { wash: '#F0344E', fill: '#B81E3A', fillOp: 40, ink: AB.ink, sw: 1.8 }); paint(ellPts(572, 1054, 9, 6, 10, 0, -.6), { wash: '#FFB8C0', ink: null }); }
      camEnd();
      verse('कामोऽदात्', 507, 690, 130, t - A1 + .1, '#FFF5D0'); verse('कामायादात्', 507, 850, 122, t - A2 + .1, '#FFF5D0');
      caps(t); wipeIn(lt, ['#F5A623', '#FFE69A']);
    } else {
      const s = t - SPLIT;
      camBegin(540, 1240, 1.14 + .03 * s);
      nightMandap('K', { w: 1000, top: 820 });
      papa(235, AFL + 90, 27, { eyes: 'cry', brow: .8, mouth: 'wobble', hx: .3, lean: Math.sin(t * 15) * .1, handR: [2.0, -18.2], bendR: 1.1, handL: [-3.2, -11], tears: 1 });
      groom(855, AFL + 80, 27, { eyes: 'cry', brow: .8, mouth: 'wobble', hx: -.3, lean: Math.sin(t * 15 + 1) * .1, handL: [-2.0, -18.2], bendL: 1.1, handR: [3.2, -11], tears: 1 });
      bride(545, AFL + 110, 26, { eyes: 'happy', lookX: 0, mouth: 'grin', handL: [-5.0, -14.6], handR: [5.0, -14.6], bendL: .7, bendR: .7, blush: .6 });
      camEnd(); caps(t);
    }
  }
  // ================= 11 · "paraya dhan": two aunties; then father and daughter send the reel =================
  function phone(x, y, s, rot, key) { boilSeed(key); push(); translate(x, y); rotate(rot); scale(s); paint(rrPts(-66, -118, 132, 236, 20), { wash: '#24262E', ink: AB.ink, sw: 1.8 }); paint(rrPts(-56, -104, 112, 208, 12), { wash: '#FFE9C8', ink: null }); paint(heartPts(0, -14, 36), { wash: '#F0344E', ink: null }); paint(rrPts(-40, 46, 80, 30, 15), { wash: '#2ECC71', ink: null }); pop(); glow(x, y, 190 * s, '#FFF0C0', .45); }
  function shotAunt(t, lt, dur) {
    if (t < SEND) {
      camBegin(540, 1290, 1.2 + .02 * lt);
      vCourtyard('L', { wed: 1, niche: false });
      auntie(0, 340, AFL + 90, 27, { eyes: 'look', lookX: .9, brow: .4, mouth: talk(t, VO.lines.para.a + .2, SEND - .3, 'smug', 'open'), hx: .5, handR: [3.2, -17.4], bendR: 1, handL: [-3, -11.4] });
      auntie(1, 740, AFL + 90, 27, { eyes: 'wide', lookX: -.9, brow: .8, mouth: 'O', hx: -.5, handL: [-1.4, -17.6], bendL: 1, handR: [3, -11.4], dy: .1 * Math.sin(t * 5) });
      camEnd(); caps(t); wipeIn(lt, REDW);
    } else {
      const s = t - SEND, up = backOut(clamp(s / .3));
      camBegin(540, 1225, 1.26 + .02 * s);
      vCourtyard('M', { tulsi: 980, niche: false, wall: '#F0D8A8' });
      beti(680, AFL + 90, 27, { eyes: 'happy', mouth: 'grin', hx: -.3, htilt: -.1, lookX: -.5, handL: [-4.4, -12.8], bendL: .5, handR: [3, -11], blush: .6 });
      const po = { pagdi: '#F6F0E2', pagdiDk: '#C8BCA2', jacket: '#7A5A3A', age: 1, eyes: 'smug', lookX: .1, brow: .3, mouth: 'grin', hx: .1, handL: [-3.6, lerp(-11, -17.0, up)], bendL: 1, handR: [4.6, -12.6], bendR: .5, pal: { stache: '#DAD6DA', hair: '#D2CED2', hairLt: '#F4F2F4' } };
      papa(420, AFL + 90, 28, po); const h = bossHand(420, AFL + 90, 28, po, -1); phone(h[0] - 24, h[1] - 50, .82, -.14 + .04 * Math.sin(t * 9), 'M ph');
      camEnd(); caps(t); wipeOut(lt, dur, ['#F2C230', '#FFF0C0']);
    }
  }
  // ================= 12 · the ask: on the khatiya at dusk, her head on his shoulder =================
  function shotAsk(t, lt) {
    const on = t > WORD;
    camBegin(530, 1300, 1.26 + .02 * lt);
    vChaupal('N', { treeX: 1000 });
    vKhatiya(520, 1640, 640, 'N kh');
    const sy = (top, u) => top + 11.3 * u;
    papa(405, 1628, 26, { sit: 1, noShadow: true, pagdi: '#F6F0E2', pagdiDk: '#C8BCA2', jacket: '#7A5A3A', age: 1, eyes: on ? 'closed' : 'happy', lookX: .5, lookY: .3, brow: .4, mouth: 'smile', hx: .3, htilt: .12, handL: [-3.2, -10.2], handR: [4.2, -11.0], pal: { stache: '#DAD6DA', hair: '#D2CED2', hairLt: '#F4F2F4' } });
    beti(622, sy(1612, 25), 25, { sit: true, noShadow: true, eyes: 'closed', mouth: 'smile', hx: -.3, htilt: -.24, dx: -.4, lean: -.9, handL: [-3.6, -12.2], handR: [1.6, -12.0], bendR: .8, blush: .7 });
    for (const [kx, key] of [[596, 'a'], [668, 'b']]) { boilSeed('N leg' + key); paint([[kx - 24, 1660], [kx + 24, 1660], [kx + 17, 1800], [kx - 17, 1800]], { wash: '#FFF5E2', fill: '#DCC696', fillOp: 50, tex: .4, ink: AB.ink, sw: 1.2 }); paint(ellPts(kx - 3, 1808, 32, 15, 14), { wash: '#8A2A3A', ink: AB.ink, sw: 1.2 }); }
    boilSeed('N lap'); paint([[556, 1586], [692, 1586], [712, 1640], [706, 1694], [556, 1694], [548, 1640]], { wash: '#2E9AA0', fill: '#1E7078', fillOp: 60, tex: .5, ink: AB.ink, sw: 1.3, curv: .25 });
    for (let i = 0; i < 6; i++) heartUp(420 + i * 44, 1180, 24 + (i % 3) * 6, frac((t - ASK) * .5 + i / 6) * (lt > .4 ? 1 : 0));
    camEnd();
    caps(t); wipeIn(lt, ['#F2C230', '#FFF0C0']);
  }
  function shotCard(t, lt) { card9(t, CARDC); if (lt < .25) { flushLetters(); iris(540, 960, lerp(0, 1500, easeIn(lt / .25)), AB.peach); } }

  shots([[0, shotHook], [SHOCK, shotTag], [BOOK, shotBook], [COW, shotCow], [STILL, shotBut], [DOOR, shotDoor], [BURN, shotBurn], [WHO, shotWho], [FIRE, shotFire], [LOVE, shotLove], [AUNT, shotAunt], [ASK, shotAsk], [CARD, shotCard]]);
})();
