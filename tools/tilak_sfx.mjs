// tilak_sfx.mjs: the sound of ad 165, the Tilak reel. Times from the voice and the timeline (tilak_vo.js, tilak_tl.js), in step with
// blender/tilak.py.
//   1. the score: Lyria take 2 (assets/tilak_score_2.mp3) re-cut so its biggest moment lands on "moksha" → assets/tilak_score_cut.wav
//   2. the SFX → assets/tilak_sfx.wav      3. the mix (-14 LUFS) → assets/tilak_mix.wav
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, shimmer, note, seed, rnd, drum, wind, click, drone, thud } from './sfx.mjs';
const { VO, TL } = runInNewContext(readFileSync('src/scenes/tilak_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/tilak_tl.js', 'utf8') + '\n;({ VO, TL })');
const END = TL.END, D = END.toFixed(3), f3 = x => x.toFixed(3), PEAK = +(process.argv.find(a => a.startsWith('--peak=')) || '--peak=102.05').slice(7);

// ---------- 1. the score ----------  [from in the take, to, place at, fade in, fade out, gain]
const M = TL.MOKSHA - .06, parts = [
  [0, TL.S3 + .35, 0, .01, .5, 1.8],                                                     // the hook and the hand
  [83.2, 83.2 + TL.S4 - TL.S3 + .5, TL.S3 - .05, .25, .6, 1.5],                          // still water
  [PEAK - (M - TL.S4), PEAK + TL.S8 - M + .9, TL.S4, .35, 1.2, 1.15],                    // lamps, wheat, the pointing hands: one long climb that opens on "moksha"
  [120.2, 120.2 + TL.S9 - TL.S8 + .4, TL.S8, .6, .6, 1.9],                               // Dwarka in the evening
  [86.4, 86.4 + TL.S10 - TL.S9 + .4, TL.S9, .4, .5, 1.5],                                // your mother
  [0, TL.CARD - TL.S10 + .4, TL.S10, .08, .5, 1.8], [137.6 - (END - TL.CARD), 137.9, TL.CARD, .25, .4, 1.15]];   // the question again; the end
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/tilak_score_2.mp3', '-filter_complex',
  `[0:a]aresample=48000,asplit=${parts.length}${parts.map((_, i) => `[i${i}]`).join('')};` + parts.map(([a, b, at, fi, fo, g], i) =>
    `[i${i}]atrim=${f3(a)}:${f3(b)},asetpts=PTS-STARTPTS,volume=${g},afade=t=in:d=${fi},afade=t=out:st=${f3(b - a - fo)}:d=${fo},adelay=${Math.round(Math.max(0, at) * 1000)}:all=1[p${i}]`).join(';') +
  `;${parts.map((_, i) => `[p${i}]`).join('')}amix=inputs=${parts.length}:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D}[o]`, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/tilak_score_cut.wav']);

// ---------- 2. the SFX ----------  (tuned to A flat minor, the key of the take)
const T = track(END); seed(165);
const templeBell = (m, amp = 1, len = 4) => bell(note(m), len, { partials: [[1, 1], [2.02, .6], [2.76, .45], [4.1, .3], [5.4, .18]], k: 1.1, amp });
const boom = (amp = 1, len = 2.4) => mixb(tone(len, t => 50 * Math.exp(-t * .9) + 24, { e: env.pluck(1.4), amp }), noise(1.2, { lp: 380, hp: 25, brown: true, e: env.pluck(3), amp: amp * .8 }));
const pop = (amp = 1, f = 1) => mixb(click(amp), tone(.07, t => f * (500 + 2600 * t / .07), { e: env.pluck(40), amp: amp * .7 }));
const cloth = (amp = 1, d = .5) => noise(d, { hp: 800, lp: 4600, e: env.hann(), amp });
const bird = (amp = 1) => { const f0 = 2600 + rnd() * 1400; return tone(.13, t => f0 * (1 - t * 2.2), { e: env.hann(), amp }); };
const cricket = (amp = 1, f = 4300) => mixb(...[0, 1, 2].map(i => tone(.16, () => f, { e: t => t < i * .05 || t > i * .05 + .035 ? 0 : Math.sin(Math.PI * (t - i * .05) / .035), amp })));
const flame = (d, amp = 1) => noise(d, { lp: t => 520 + 260 * Math.sin(t * 31) * Math.sin(t * 13), hp: 90, brown: true, e: env.swell(.1, .2), amp });
const sea = (d, amp = 1) => noise(d, { lp: t => 900 + 700 * Math.sin(t * 1.4), hp: 120, e: env.swell(.3, .4), amp });
const drop = (amp = 1) => mixb(tone(.16, t => 420 + 1500 * t / .16, { e: env.pluck(22), amp }), tone(.12, t => 900 + 700 * t, { e: env.pluck(34), amp: amp * .4 }), noise(.10, { hp: 1500, lp: 6000, e: env.pluck(40), amp: amp * .3 }));
const churi = (amp = 1, n = 6) => mixb(...Array.from({ length: n }, (_, i) => { const f = 3300 + rnd() * 2600, d0 = i * .035 + rnd() * .02; return tone(.34, () => f, { e: t => t < d0 ? 0 : Math.exp(-(t - d0) * 26), amp: amp * (.5 + rnd() * .5) }); }));    // glass bangles
const lampOn = (amp = 1) => noise(.16, { lp: 2600, hp: 420, e: env.pluck(18), amp });
// 1 the hook
T.at(0, mixb(templeBell(68, .8), templeBell(75, .4)), .10, 0); T.at(TL.GET - .04, mixb(pop(.6), templeBell(80, .5, 2)), .06, 0);
// 2 your own hand turns over; four fingers light
T.at(TL.S2 - .05, whoosh(.3, 500, 3600, .8), .075, 0); for (let t = TL.S2 + .2; t < TL.S3 - .2; t += .42 + rnd() * .5) T.at(t, bird(.8), .020, rnd() * 1.6 - .8); T.at(TL.HAND - .5, cloth(1, .7), .045, 0);
[0, 1, 2, 3].forEach(i => T.at(TL.FOUR - .15 + .19 * i, mixb(bell(note([68, 71, 75, 80][i]), 1.6, { amp: .7 }), pop(.35, 1 + i * .12)), .085, (i - 1.5) * .3));
// 3 ring: the chop, one drop, and it stops
const c3 = TL.RING + .02; T.at(TL.S3 - .04, whoosh(.3, 2600, 240, .8), .06, 0); T.at(TL.S3, mixb(sea(c3 - TL.S3 + .5, 1.2), wind(c3 - TL.S3 + .5, 3, .8)), .10, 0); T.at(c3, drop(1), .20, 0); T.at(c3 + .02, templeBell(80, .8, 3.2), .10, 0);
[.35, .6, .85, 1.1].forEach((d, i) => T.at(c3 + d, bell(note([75, 80, 83, 87][i]), 1.3, { amp: .4 }), .045, i % 2 ? .5 : -.5)); for (let t = c3 + .9; t < TL.S4 - .1; t += .44) T.at(t, cricket(.7, 4200 + rnd() * 400), .013, rnd() * 1.6 - .8);
// 4 middle: one wick, then all of them
const c4 = TL.MIDDLE + .04, L = TL.LONG - .10; T.at(TL.S4 - .03, whoosh(.24, 700, 2400, .6), .045, 0); T.at(c4, mixb(lampOn(1), templeBell(71, .5, 2.4)), .12, 0); T.at(c4, flame(TL.S5 - c4, 1), .032, 0); T.at(L - .04, whoosh(1.15, 180, 4200, 1), .13, 0);
for (let i = 0; i < 20; i++) T.at(L + .03 + i * .046, mixb(lampOn(.7), bell(note([68, 71, 75, 80, 83, 87][i % 6]), .8, { amp: .16 })), .045 * (1 - i * .02), (i % 2 ? 1 : -1) * (.1 + i * .04));
// 5 thumb: the press, the shoots, the harvest
const c5 = TL.THUMB + .02, g0 = TL.NOUR - .16; T.at(TL.S5 - .04, whoosh(.26, 2400, 300, .7), .05, 0); T.at(TL.S5, wind(TL.S6 - TL.S5, 5, .5), .035, 0); T.at(c5, mixb(thud(1), noise(.3, { lp: 1200, hp: 120, brown: true, e: env.pluck(12), amp: .7 }), drum(56, .8, .5)), .20, 0);
for (let i = 0; i < 26; i++) T.at(g0 + i * .046, noise(.07, { hp: 1700 - i * 25, lp: 7200, e: env.pluck(46), amp: .5 + .5 * rnd() }), .050, rnd() * 1.6 - .8); T.at(g0 + .1, mixb(whoosh(1.2, 240, 2600, .9), cloth(.8, 1.2)), .095, 0); [.25, .6, .95].forEach((d, i) => T.at(g0 + d, drum(70 + i * 12, .7, .4), .09, (i - 1) * .3));
// 6 they point
T.at(TL.S6 - .03, whoosh(.3, 1800, 120, .9), .07, 0); T.at(TL.S6, drone(TL.S7 - TL.S6, 44, 1), .065, 0); T.at(TL.S6 - .18 + .12, whoosh(.22, 500, 2200, .7), .06, .2); for (let i = 1; i < 7; i++) T.at(TL.POINT - .62 + .10 * i, mixb(whoosh(.2, 600, 2800, .8), cloth(.5, .18)), .085, [0, .7, .6, 0, -.6, -.8, -.6][i]);
T.at(TL.POINT + .02, mixb(drum(46, 1, .8), boom(.7, 1.4)), .19, 0);
// 7 the sky opens
T.at(TL.S7 - .02, whoosh(.9, 200, 2600, .9), .075, 0); T.at(TL.S7 + .1, cloth(.8, .5), .035, 0); T.at(M, mixb(boom(1.1, 3.2), templeBell(56, 1), templeBell(68, .7)), .20, 0); T.at(M - .02, shimmer(2.4, [68, 75, 80, 83, 87, 92].map(note), .7, .08), .10, 0); T.at(M, whoosh(1.5, 260, 4600, .9), .09, 0);
// 8 the clay, and Dwarka
T.at(TL.S8 - .05, whoosh(.5, 2600, 200, .7), .05, 0); T.at(TL.S8, sea(TL.S9 - TL.S8, 1), .075, 0); T.at(TL.S8 + .55, mixb(thud(.4), noise(.2, { lp: 1800, hp: 300, e: env.pluck(18), amp: .4 })), .08, 0); T.at(TL.KRISHNA - .3, whoosh(.7, 300, 1900, .6), .05, 0); T.at(TL.KRISHNA + .12, mixb(templeBell(63, .7), templeBell(75, .4)), .075, 0); [1.3, 2.6, 4.1].forEach(d => T.at(TL.S8 + d, bird(.7), .018, rnd() * 1.6 - .8));
// 9 your mother: the bowl, her bangles, the touch
T.at(TL.S9 - .03, whoosh(.25, 700, 2600, .6), .045, 0); for (let t = TL.S9 + .3; t < TL.S10 - .3; t += .7 + rnd() * .6) T.at(t, bird(.7), .016, rnd() * 1.6 - .8); T.at(TL.S9 + .28, mixb(noise(.18, { lp: 1500, hp: 260, e: env.hann(), amp: .8 }), bell(note(87), 1., { amp: .22 })), .07, .2);
[[.55, .8], [1.05, .6], [1.75, .9], [2.35, .7]].forEach(([d, a]) => T.at(TL.S9 + d, churi(a), .040, -.35)); T.at(TL.WISH - .3, churi(.9, 8), .045, -.2); T.at(TL.WISH + .14, mixb(thud(.5), templeBell(80, .8, 3), templeBell(68, .6)), .13, 0); T.at(TL.WISH + .16, shimmer(1.5, [75, 80, 83, 87, 92].map(note), .6, .09), .07, 0); T.at(TL.WISH + .85, churi(.6), .03, -.5);
// 10 which finger?
T.at(TL.S10 - .04, whoosh(.3, 500, 2600, .7), .06, 0); [0, 1, 2, 3].forEach(i => T.at(TL.ASK + .12 + i * .26, mixb(pop(.8, .9 + i * .12), bell(note([68, 71, 75, 80][i]), 1.1, { amp: .45 })), .085, [-.4, 0, .5, .2][i])); T.at(TL.ASK_E + .34, mixb(pop(.9), templeBell(75, .6)), .08, 0);
T.at(TL.CARD - .3, whoosh(.7, 400, 3200), .11, 0); for (let k = 0; k < 3; k++) T.at(TL.CARD + .8 + k * .25, pop(.8, 1 + k * .15), .09, (k - 1) * .4);
T.write('assets/tilak_sfx.wav');

// ---------- 3. the mix ----------
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/tilak_vo.wav', '-i', 'assets/tilak_sfx.wav', '-i', 'assets/tilak_score_cut.wav', '-filter_complex',
  `[0:a]volume=1.2,apad=whole_dur=${D},asplit=2[v][vk];[1:a]volume=1.5[s];[2:a]volume='if(gte(t,${f3(TL.CARD)}),1.0,if(between(t,${f3(M)},${f3(TL.S8)}),0.85,0.55))':eval=frame[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=420[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000,atrim=0:${D}[o]`,
  '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/tilak_mix.wav']);
console.log('assets/tilak_mix.wav', D, 's');
