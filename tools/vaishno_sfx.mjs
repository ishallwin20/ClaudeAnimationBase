// vaishno_sfx.mjs: the sound of ad 166, the Vaishno Devi flight. Times from the voice and the timeline (vaishno_vo.js, vaishno_tl.js).
//   1. the score: Lyria take 2 (assets/vaishno_score_2.mp3) re-cut: its full stop falls on "HEAD", its sunrise opens on "She did" → vaishno_score_cut.wav
//   2. the crowd: three voices saying "जय माता दी!" layered into a hillside of people → vaishno_crowd.wav
//   3. the SFX → vaishno_sfx.wav      4. the mix (-14 LUFS) → assets/vaishno_mix.wav
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, shimmer, note, seed, rnd, drum, wind, click, drone, thud } from './sfx.mjs';
const { VO, TL, WARP } = runInNewContext(readFileSync('src/scenes/vaishno_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/vaishno_tl.js', 'utf8') + '\n;({ VO, TL, WARP })');
const END = TL.END, D = END.toFixed(3), f3 = x => x.toFixed(3), ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a]);

// ---------- 1. the score ----------  [from in the take, to, place at, fade in, fade out, gain]
const parts = [[13.0, 19.7 + WARP.x, 0, .01, .5, 1], [6.3, TL.IN1 - WARP.x + .3, 6.3 + WARP.x, .35, .4, 1], [26.2, 30.8, TL.IN1, .3, .6, 1.25], [42.72 - (TL.STRIKE - TL.OUT1 + .3), 42.72, TL.OUT1 - .3, .15, .05, 1], [45.7, 61.2, TL.STRIKE + 1.55, .5, .7, 1.5], [60.6, 60.6 + END - TL.SHE + .35, TL.SHE - .35, .12, .9, 1]];
ff('-i', 'assets/vaishno_score_2.mp3', '-filter_complex', `[0:a]aresample=48000,asplit=${parts.length}${parts.map((_, i) => `[i${i}]`).join('')};` + parts.map(([a, b, at, fi, fo, g], i) =>
  `[i${i}]atrim=${f3(a)}:${f3(b)},asetpts=PTS-STARTPTS,volume=${g},afade=t=in:d=${fi},afade=t=out:st=${f3(b - a - fo)}:d=${fo},adelay=${Math.round(at * 1000)}:all=1[p${i}]`).join(';') +
  `;${parts.map((_, i) => `[p${i}]`).join('')}amix=inputs=${parts.length}:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D}[o]`, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/vaishno_score_cut.wav');

// ---------- 2. the crowd ----------
seed(166); const takes = ['1-aditi_en_stories', '1-rustom_en_suspense', '1-simran_hi_latenight'], N = 21;
const vs = Array.from({ length: N }, (_, i) => ({ k: i % 3, p: .94 + rnd() * .13, d: i < 3 ? 0 : .01 + rnd() * .05, pan: i < 3 ? .5 : rnd(), g: i < 3 ? 1.5 : .16 + rnd() * .2 }));
ff(...takes.flatMap(n => ['-i', `out/vo_audition/${n}.wav`]), '-filter_complex', takes.map((_, k) => `[${k}:a]aresample=48000,aformat=channel_layouts=mono,silenceremove=start_periods=1:start_threshold=-38dB,atempo=${f3([.981, 1.327, 1.155][k] / 1.2)},asplit=${N / 3}${vs.map((v, i) => v.k === k ? `[s${i}]` : '').join('')}`).join(';') + ';' +
  vs.map((v, i) => `[s${i}]asetrate=${Math.round(48000 * v.p)},aresample=48000,atempo=${f3(1 / v.p)},volume=${f3(v.g)},adelay=${Math.round(v.d * 1000)},pan=stereo|c0=${f3(Math.cos(v.pan * 1.57))}*c0|c1=${f3(Math.sin(v.pan * 1.57))}*c0[v${i}]`).join(';') +
  `;${vs.map((_, i) => `[v${i}]`).join('')}amix=inputs=${N}:normalize=0:duration=longest,apad=pad_dur=1.2,aecho=.9:.8:140|330:.20|.12,alimiter=limit=.8[o]`, '-map', '[o]', '-ar', '48000', '-ac', '2', 'out/vaishno_bl/chant.wav');
// placed in a second pass: at the end of the long chain above, adelay did nothing and the shout landed on the hook
ff('-f', 'lavfi', '-t', f3(TL.JAI), '-i', 'anullsrc=r=48000:cl=stereo', '-i', 'out/vaishno_bl/chant.wav', '-filter_complex', `[1:a]aformat=channel_layouts=stereo[c];[0:a][c]concat=n=2:v=0:a=1,apad=whole_dur=${D},atrim=0:${D}[o]`, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/vaishno_crowd.wav');

// ---------- 3. the SFX ----------
const T = track(END); seed(166);
const tbell = (m, amp = 1, len = 4) => bell(note(m), len, { partials: [[1, 1], [2.02, .6], [2.76, .45], [4.1, .3], [5.4, .18]], k: 1.1, amp });
const boom = (amp = 1, len = 2.4) => mixb(tone(len, t => 50 * Math.exp(-t * .9) + 24, { e: env.pluck(1.4), amp }), noise(1.2, { lp: 380, hp: 25, brown: true, e: env.pluck(3), amp: amp * .8 }));
const pop = (amp = 1, f = 1) => mixb(click(amp), tone(.07, t => f * (500 + 2600 * t / .07), { e: env.pluck(40), amp: amp * .7 }));
const bird = (amp = 1) => { const f0 = 2600 + rnd() * 1400; return tone(.13, t => f0 * (1 - t * 2.2), { e: env.hann(), amp }); };
const cricket = (amp = 1, f = 4300) => mixb(...[0, 1, 2].map(i => tone(.16, () => f, { e: t => t < i * .05 || t > i * .05 + .035 ? 0 : Math.sin(Math.PI * (t - i * .05) / .035), amp })));
const stream = (d, amp = 1) => noise(d, { lp: t => 2600 + 900 * Math.sin(t * 5.3) * Math.sin(t * 2.1), hp: 420, e: env.swell(.5, .5), amp });
const crowd = (d, amp = 1) => noise(d, { lp: t => 620 + 240 * Math.sin(t * 9.1) * Math.sin(t * 3.7), hp: 170, e: env.swell(.3, .4), amp });
const drop = (amp = 1) => tone(.16, t => 520 + 1500 * t / .16, { e: env.pluck(22), amp });
const heart = (amp = 1) => mixb(drum(46, amp, .3), tone(.24, t => 62 - 40 * t, { e: env.pluck(14), amp }));
const rush = (t, d = 1, g = .13, pan = 0) => T.at(t - d * .5, mixb(whoosh(d, 160, 3400, 1), wind(d, 4, .6)), g, pan);
// the hook: wind over the mountain, a light climbing it, a bell at each stop
T.at(0, wind(TL.KATRA, 6, .8), .06, 0); T.at(0, tbell(62, .8), .055, 0);          // the question must be heard: nothing loud under it

[0, 1, 2, 3, 4].forEach(i => T.at(.40 + i * .52, mixb(tbell([74, 78, 81, 86, 90][i], .7, 2.2), whoosh(.3, 400, 3000, .4)), .034, .5 - i * .22)); T.at(TL.FOLLOWED - .02, mixb(boom(.8), drone(1.2, 38, .7)), .13, 0);
T.at(TL.STAY + .55, tbell(57, .8, 3), .06, .2); rush(TL.KATRA - .15, 1.5, .16);
// Katra: a bazaar in the morning
T.at(TL.KATRA, crowd(7, 1), .055, 0); for (let t = TL.KATRA + .4; t < TL.KATRA_E; t += .5 + rnd() * .6) T.at(t, rnd() < .5 ? bird(.7) : tbell(86 + Math.floor(rnd() * 8), .3, 1), .024, rnd() * 1.6 - .8);
T.at(TL.BHAIRON - .1, mixb(boom(.7), drone(1.6, 38, .8)), .12, .3); [0, .62].forEach(d => T.at(TL.HE - .2 + d, heart(1), .16, 0)); rush(TL.KATRA_E + .7, 1.5, .15, .2);
// Banganga: a stream; the bow; the rock opens
T.at(TL.BANG + .3, stream(TL.BANG_E - TL.BANG + .7, 1), .055, 0); for (let t = TL.BANG + .4; t < TL.BANG_E; t += .6 + rnd() * .5) T.at(t, bird(.7), .018, rnd() * 1.6 - .8);
T.at(TL.ARROW - .65, noise(.6, { hp: 500, lp: 1500, e: env.swell(.5, .05), amp: .5 }), .05, -.3); T.at(TL.ARROW + .20, mixb(tone(.4, t => 190 - 60 * t, { type: 'tri', e: env.pluck(11), amp: 1 }), whoosh(.45, 900, 5200, 1)), .17, 0);
const w0 = TL.WATER - .28; T.at(w0, mixb(boom(1, 1.8), thud(1)), .22, .1); T.at(w0, noise(2.2, { hp: 380, lp: t => 7200 - 1600 * t, e: env.ad(.03, .8), amp: 1 }), .14, .1); T.at(w0 + .02, shimmer(1.8, [74, 78, 81, 86, 93].map(note), .7, .06), .09, 0);
rush(TL.BANG_E + .8, 1.4, .15, -.2);
// Charan Paduka: she turns; he is there
T.at(TL.CHAR + .9, tbell(74, .7, 3), .075, 0); T.at(TL.TURNED, whoosh(.6, 300, 1300, .7), .06, 0); [0, .55, 1.1, 1.65].forEach((d, i) => T.at(TL.TURNED + .4 + d, heart(.7 + i * .12), .13, 0)); T.at(TL.WAS - .16, whoosh(.3, 500, 4200, 1), .12, 0); T.at(TL.WAS + .02, mixb(boom(1.2, 2.6), drum(40, 1, .8), drone(1.2, 36, 1)), .26, 0);
rush(TL.WAS_E + .75, 1.5, .16);
// Ardhkuwari: into the dark; nine moons; the crawl; out into the night
T.at(TL.ARDH + .5, crowd(2.2, .8), .03, 0); T.at(TL.IN1 - .2, whoosh(.6, 1800, 120, 1), .12, 0); T.at(TL.IN1, drone(TL.OUT1 - TL.IN1, 38, 1), .075, 0); for (let i = 0; i < 9; i++) T.at(TL.NINE - .12 + i * .146, bell(note([74, 78, 81, 86, 90, 93, 98, 102, 105][i]), 1.3, { amp: .45 }), .055, i % 2 ? .4 : -.4);
for (let t = TL.CRAWL; t < TL.OUT1; t += .5 + rnd() * .4) T.at(t, drop(.7), .06, rnd() * 1.4 - .7); [0, .5, 1, 1.5].forEach((d, i) => T.at(TL.CRAWL + .2 + d, noise(.32, { lp: 900, hp: 140, brown: true, e: env.hann(), amp: 1 }), .10, i % 2 ? .4 : -.4)); [0, .8].forEach(d => T.at(TL.GARBH + d, heart(.8), .12, 0));
rush(TL.OUT1, .9, .13); for (let t = TL.OUT1 + .2; t < TL.STRIKE - 1.2; t += .40) T.at(t, cricket(.7, 4200 + rnd() * 400), .013, rnd() * 1.6 - .8); T.at(TL.OUT1 + .2, crowd(TL.JAI + 2.2 - TL.OUT1, 1), .045, 0);
T.at(TL.JAI, mixb(drum(52, 1, .6), tbell(74, .6)), .15, 0); T.at(TL.JAI + .9, mixb(drum(52, 1, .6), tbell(81, .5)), .11, 0); rush(TL.JAI + 1.45, 2.2, .16);
// Bhawan: she stops, she turns, one stroke; then nothing
for (let i = 0; i < 6; i++) T.at(TL.STOPPED + .05 + i * .40, heart(.6 + i * .09), .11, 0); T.at(TL.TURN2, whoosh(.7, 260, 1200, .7), .07, 0); T.at(TL.STRIKE - .15, mixb(whoosh(.34, 1400, 7200, 1), tone(.5, t => 2600 + 900 * t, { e: env.pluck(8), amp: .25 })), .23, -.1); T.at(TL.STRIKE, mixb(boom(1.3, 3.2), thud(1)), .30, 0);
T.at(TL.STRIKE + .42, whoosh(TL.HILL + .18 - TL.STRIKE - .42, 260, 2200, .8), .085, .3); const h0 = TL.HILL + .18; T.at(h0, mixb(boom(.9, 2.6), tbell(50, 1, 6), tbell(62, .6, 5)), .20, .2); for (let t = TL.STRIKE + 1.8; t < TL.IN2; t += .44) T.at(t, cricket(.7, 4200 + rnd() * 400), .010, rnd() * 1.6 - .8);
// the cave: lamps, water, bells
T.at(TL.IN2 - .25, whoosh(.6, 1500, 120, .8), .09, 0); T.at(TL.IN2, drone(TL.OUT2 - TL.IN2, 50, 1), .045, 0); T.at(TL.IN2, stream(TL.OUT2 - TL.IN2, 1), .016, 0); for (let t = TL.IN2 + .8; t < TL.OUT2; t += .7 + rnd() * .5) T.at(t, drop(.6), .035, rnd() * 1.4 - .7); [[TL.KALI, 62], [TL.LAKSHMI, 69], [TL.SARAS, 74]].forEach(([t, m], i) => T.at(t - .06, tbell(m, .8, 4), .11, [.5, 0, -.5][i]));
rush(TL.OUT2 + .3, 1.4, .13);
// forgiven; the last stop; the whole road
for (let t = TL.FORG + .6; t < TL.END - 6; t += .5 + rnd() * .7) T.at(t, bird(.8), .018, rnd() * 1.6 - .8); T.at(TL.SHE, mixb(tbell(62, .9, 5), tbell(74, .6, 4)), .13, 0); T.at(TL.SHE + .02, shimmer(2.4, [74, 78, 81, 86, 90, 93].map(note), .7, .07), .10, 0); T.at(TL.LAST + .1, whoosh(1.6, 300, 2600, .6), .06, .2); T.at(TL.LASTW, tbell(69, .7), .09, 0);
rush(TL.LAST_E + .6, 2.2, .15); T.at(TL.LAST_E, wind(TL.CARD - TL.LAST_E, 6, .8), .05, 0); [4, 3, 2, 1, 0].forEach((i, j) => T.at(TL.LAST_E + .35 + .42 * j, tbell([74, 78, 81, 86, 90][i], .6, 2), .07, .5 - i * .22)); T.at(TL.YOU, tbell(74, .7), .08, 0); T.at(TL.ASK_E + .30, pop(.9), .08, 0);
T.at(TL.CARD - .3, whoosh(.7, 400, 3200), .11, 0); for (let k = 0; k < 3; k++) T.at(TL.CARD + .8 + k * .25, pop(.8, 1 + k * .15), .09, (k - 1) * .4);
T.write('assets/vaishno_sfx.wav');

// ---------- 4. the mix ----------
ff('-i', 'assets/vaishno_vo.wav', '-i', 'assets/vaishno_sfx.wav', '-i', 'assets/vaishno_score_cut.wav', '-i', 'assets/vaishno_crowd.wav', '-filter_complex',
  `[0:a]volume=1.2,apad=whole_dur=${D},asplit=2[v][vk];[1:a]volume=1.5[s];[3:a]volume=1.15[cr];[2:a]volume='if(lt(t,3.4),0.44,if(lt(t,4.4),0.44+0.16*(t-3.4),if(gte(t,${f3(TL.CARD)}),0.9,if(between(t,${f3(TL.OUT1)},${f3(TL.STRIKE)}),0.72,if(gte(t,${f3(TL.SHE)}),0.75,0.6)))))':eval=frame[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=420[m];[v][s][m][cr]amix=inputs=4:normalize=0:duration=longest,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000,atrim=0:${D}[o]`,
  '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/vaishno_mix.wav');
console.log('assets/vaishno_mix.wav', D, 's');
