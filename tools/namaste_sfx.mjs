// namaste_sfx.mjs: the sound of ad 161, the Namaste reel. Times from the voice and the timeline (namaste_vo.js, namaste_tl.js), in step
// with blender/namaste.py.
//   1. the score: Lyria take 1 (assets/namaste_score_1.mp3) re-cut to the beats → assets/namaste_score_cut.wav (take 2 is in another key)
//   2. the SFX → assets/namaste_sfx.wav      3. the mix (-14 LUFS) → assets/namaste_mix.wav
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, shimmer, note, seed, rnd, drum, wind, click, heart, drone, thud } from './sfx.mjs';
const { VO, TL } = runInNewContext(readFileSync('src/scenes/namaste_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/namaste_tl.js', 'utf8') + '\n;({ VO, TL })');
const END = TL.END, D = END.toFixed(3), f3 = x => x.toFixed(3);

// ---------- 1. the score ----------  [from in the take, to, place at, fade in, fade out, gain]
const parts = [
  [0, 5.5, 0, .01, .3, 2.0], [5.2, TL.S7 + .55, 5.2, .3, .9, 1],                                  // the hook; the groove; the lift on HEAD (it falls there by itself)
  [27.6, 27.6 + TL.S8 - TL.S7 + .5, TL.S7, .5, .6, 1.8], [34.9, 34.9 + TL.S9 - TL.S8 + .3, TL.S8, .4, .35, 1.25], // the moon; two friends
  [59.46 - (TL.S10 - TL.S9), 59.46 + TL.S11 - TL.S10 + .3, TL.S9, .05, .6, 1.25],                  // the form, and the drop into the trembling
  [0, TL.CARD - TL.S11 + .3, TL.S11, .15, .4, 1.9], [79.2 - (END - TL.CARD), 79.2, TL.CARD, .2, .5, 1.7]];  // the theme again; the end
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/namaste_score_1.mp3', '-filter_complex',
  `[0:a]aresample=48000,asplit=${parts.length}${parts.map((_, i) => `[i${i}]`).join('')};` + parts.map(([a, b, at, fi, fo, g], i) =>
    `[i${i}]atrim=${f3(a)}:${f3(b)},asetpts=PTS-STARTPTS,volume=${g},afade=t=in:d=${fi},afade=t=out:st=${f3(b - a - fo)}:d=${fo},adelay=${Math.round(at * 1000)}:all=1[p${i}]`).join(';') +
  `;${parts.map((_, i) => `[p${i}]`).join('')}amix=inputs=${parts.length}:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D}[o]`, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/namaste_score_cut.wav']);

// ---------- 2. the SFX ----------  (tuned to E flat, the key of the score)
const T = track(END); seed(161);
const templeBell = (m, amp = 1, len = 4) => bell(note(m), len, { partials: [[1, 1], [2.02, .6], [2.76, .45], [4.1, .3], [5.4, .18]], k: 1.1, amp });
const manjira = (amp = 1) => bell(note(99), 1.6, { partials: [[1, 1], [1.51, .7], [2.32, .5], [3.9, .3]], k: 2.6, amp });
const boom = (amp = 1, len = 2.4) => mixb(tone(len, t => 50 * Math.exp(-t * .9) + 24, { e: env.pluck(1.4), amp }), noise(1.2, { lp: 380, hp: 25, brown: true, e: env.pluck(3), amp: amp * .8 }));
const pop = (amp = 1, f = 1) => mixb(click(amp), tone(.07, t => f * (500 + 2600 * t / .07), { e: env.pluck(40), amp: amp * .7 }));
const palms = (amp = 1) => mixb(noise(.10, { lp: 1900, hp: 220, e: env.pluck(34), amp }), thud(amp * .35));                       // two palms meeting
const cloth = (amp = 1, d = .5) => noise(d, { hp: 800, lp: 4600, e: env.hann(), amp });
const cricket = (amp = 1, f = 4300) => mixb(...[0, 1, 2].map(i => tone(.16, () => f, { e: t => t < i * .05 || t > i * .05 + .035 ? 0 : Math.sin(Math.PI * (t - i * .05) / .035), amp })));
const bird = (amp = 1) => { const f0 = 2600 + rnd() * 1400; return tone(.13, t => f0 * (1 - t * 2.2), { e: env.hann(), amp }); };
const flame = (d, amp = 1) => noise(d, { lp: t => 520 + 260 * Math.sin(t * 31) * Math.sin(t * 13), hp: 90, brown: true, e: env.swell(.1, .2), amp });
const stone = (amp = 1) => mixb(thud(amp), noise(.5, { lp: 900, hp: 90, brown: true, e: env.pluck(7), amp: amp * .8 }), templeBell(51, amp * .35, 2.4));
// 1 the shrine; the friend's street; the shrine
T.at(0, mixb(templeBell(63, .9), palms(.7)), .13, 0); T.at(0, flame(TL.S2, 1), .035, 0); T.at(.75, manjira(.6), .025, .4);
T.at(TL.S2 - .04, mixb(whoosh(.26, 500, 4200, .9), palms(.9)), .11, 0); for (let t = TL.S2 + .08; t < TL.S2B - .1; t += .17 + rnd() * .16) T.at(t, bird(.8), .030, rnd() * 1.6 - .8);
T.at(TL.S2B - .06, whoosh(.24, 3600, 500, .8), .07, 0); T.at(TL.S2B, flame(TL.S3 - TL.S2B, 1), .035, 0); T.at(TL.HANDS - .35, cloth(1, .55), .035, 0);
T.at(TL.HANDS + .20, mixb(whoosh(.4, 900, 3200, .7), tone(.36, t => 420 + 500 * t, { e: env.hann(), amp: .25 })), .08, 0); T.at(TL.CHEST - .02, mixb(drum(70, 1, .5), boom(.6, 1.4)), .15, 0);
// 3 the light walks along the wall; three places
T.at(TL.S3 - .1, whoosh(.5, 260, 1600, .8), .06, 0); T.at(TL.S3, wind(TL.S4 - TL.S3, 2, .4), .025, 0); [.7, 1.75, 2.8].forEach((d, i) => T.at(TL.S3 + d, templeBell([51, 55, 58][i], .5, 2.4), .040, -.5 + i * .5));
T.at(TL.THREE - .72, whoosh(.7, 300, 3200, .9), .08, 0); [-.16, .10, .36].forEach((d, i) => T.at(TL.THREE + d, mixb(stone(1), templeBell([63, 67, 70][i], .6, 2.4)), .115, (i - 1) * .5));
// 4 the friend, 5 the guru: the line, the palms
for (let t = TL.S4 + .1; t < TL.S5 - .1; t += .26 + rnd() * .3) T.at(t, bird(.7), .020, rnd() * 1.6 - .8);
T.at(TL.S4 - .06, whoosh(.3, 500, 3000, .7), .06, 0); T.at(TL.C - .04, mixb(palms(.8), templeBell(75, .6, 1.8)), .09, 0);
T.at(TL.S5 - .06, whoosh(.36, 2400, 260, .8), .07, 0); for (let t = TL.S5 + .2; t < TL.S6 - .2; t += .5 + rnd() * .2) T.at(t, cricket(.7, 4100 + rnd() * 500), .018, rnd() * 1.6 - .8);
T.at(TL.FACE - .30, cloth(1, .5), .045, -.2); T.at(TL.FACE + .04, mixb(palms(.6), templeBell(79, .6, 1.8)), .09, 0);
// 6 God: the hands rise, the lamps catch one by one, the bells
T.at(TL.S6 - .04, whoosh(.3, 400, 1500, .7), .05, 0); T.at(TL.QGOD - .12, mixb(cloth(1, 1.1), whoosh(1.3, 160, 2600, 1)), .075, 0);
for (let i = 0; i < 14; i++) T.at(TL.QGOD + .06 + i * .085, mixb(noise(.12, { lp: 2600, hp: 500, e: env.pluck(22), amp: .8 }), bell(note([75, 79, 82, 87, 91][i % 5]), .9, { amp: .22 })), .040, (i % 2 ? 1 : -1) * (.1 + i * .05));
T.at(TL.S6B - .02, mixb(boom(.9, 3), templeBell(63, 1), templeBell(75, .7)), .15, 0); [.30, .62, .94, 1.26].forEach((d, i) => T.at(TL.S6B + d, mixb(templeBell(70 + (i % 2) * 5, .7, 2.2), manjira(.4)), .055, i % 2 ? .5 : -.5)); T.at(TL.HEAD - .05, shimmer(1.8, [75, 79, 82, 87, 91].map(note), .6, .09), .07, 0);
// 7 the grove by moonlight
for (let t = TL.S7 + .1; t < TL.S8 - .2; t += .46 + rnd() * .22) T.at(t, cricket(.6 + rnd() * .4, 4100 + rnd() * 500), .017, rnd() * 1.6 - .8); T.at(TL.S7, wind(TL.S8 - TL.S7, 4, .4), .030, 0);
T.at(TL.S7 + .10, mixb(thud(.5), noise(.5, { lp: 3400, hp: 700, e: env.pluck(8), amp: .7 })), .07, -.4); T.at(TL.HANU - .05, templeBell(58, .6), .045, -.3); T.at(TL.S7B, mixb(palms(.9), whoosh(.3, 500, 2000, .6)), .07, 0); T.at(TL.HH - .05, templeBell(75, .6, 2.4), .05, 0);
T.at(TL.DEVI - .35, whoosh(.8, 300, 3400, .7), .05, .2); T.at(TL.DEVI - .05, shimmer(1.8, [79, 82, 87, 91, 94].map(note), .6, .09), .085, .2);
// 8 two friends at dusk
T.at(TL.S8, wind(TL.S9 - TL.S8, 6, .5), .045, 0); [.5, 1.4, 2.7].forEach(d => T.at(TL.S8 + d, noise(.9, { lp: 2600, hp: 900, e: env.hann(), amp: .7 }), .022, rnd() - .5)); T.at(TL.SAKHA - .08, templeBell(70, .7, 2.6), .06, 0);
// 9 the form: the arms open, a thousand suns, the hit, the rush in
T.at(TL.S9 - .08, mixb(whoosh(2.2, 70, 1500, 1), tone(2.2, t => 46 + 30 * t, { type: 'saw', e: env.swell(.5, .1), amp: .20 })), .13, 0); T.at(TL.S9, drone(TL.S10 - TL.S9, 51, 1), .07, 0);
for (let i = 0; i < 12; i++) T.at(TL.S9 + .25 + i * .15, mixb(whoosh(.35, 700, 3800, .6), bell(note([63, 67, 70, 75, 79, 82][i % 6]), 1.2, { amp: .25 })), .045, (i % 2 ? 1 : -1) * (.2 + i * .05));
T.at(TL.WAS - .03, mixb(boom(1.2, 3.4), drum(48, 1, 1), templeBell(51, .8)), .24, 0); T.at(TL.S9B - .1, whoosh(1.4, 200, 4600, 1), .13, 0); T.at(TL.S9B, shimmer(1.6, [75, 79, 82, 87, 91, 94].map(note), .7, .08), .08, 0);
// 10 he folds his hands, trembling; he kneels
T.at(TL.S10 - .02, whoosh(.5, 3000, 160, .8), .06, 0); T.at(TL.FOLD - .15, cloth(1, .6), .045, 0); T.at(TL.FOLD + .52, palms(1), .10, 0); [0, .42, .84, 1.26].forEach(d => T.at(TL.TREM - .30 + d, heart(1), .15, 0));
for (let t = TL.TREM; t < TL.S10B - .1; t += .055) T.at(t, bell(note(94 + (rnd() * 3 | 0)), .16, { amp: .3 }), .012, rnd() - .5);                                                                                              // his ornaments shake
T.at(TL.S10B + .08, mixb(thud(1), cloth(.5, .4)), .15, 0); T.at(TL.SORRY - .05, templeBell(58, .8), .07, 0);
// 11 the ask
T.at(TL.S11 - .05, whoosh(.4, 400, 2200, .7), .06, 0); T.at(TL.S11, flame(TL.CARD - TL.S11, 1), .022, 0); [0, 1, 2].forEach(i => T.at(TL.S11 + .30 + i * .16, pop(.7, .9 + i * .14), .075, .4));
[['AC', 75], ['AF', 79], ['AH', 82]].forEach(([k, m]) => T.at(TL[k] - .05, mixb(palms(.8), drum(100, .5, .3), bell(note(m), 1.1, { amp: .5 })), .125, .2)); T.at(TL.AF - .32, cloth(1, .4), .05, -.2); T.at(TL.AH - .34, cloth(1, .45), .05, -.2); T.at(TL.AH + .32, mixb(pop(.9), templeBell(75, .7)), .08, 0);
T.at(TL.CARD - .3, whoosh(.7, 400, 3200), .12, 0); for (let k = 0; k < 3; k++) T.at(TL.CARD + .8 + k * .2, pop(.8, 1 + k * .15), .10, (k - 1) * .4);
T.write('assets/namaste_sfx.wav');

// ---------- 3. the mix ----------
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/namaste_vo.wav', '-i', 'assets/namaste_sfx.wav', '-i', 'assets/namaste_score_cut.wav', '-filter_complex',
  `[0:a]volume=1.2,apad=whole_dur=${D},asplit=2[v][vk];[1:a]volume=1.5[s];[2:a]volume='if(gte(t,${f3(TL.CARD)}),1.0,if(between(t,${f3(TL.WAS_E)},${f3(TL.S10)}),0.85,0.55))':eval=frame[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=420[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000,atrim=0:${D}[o]`,
  '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/namaste_mix.wav']);
console.log('assets/namaste_mix.wav', D, 's');
