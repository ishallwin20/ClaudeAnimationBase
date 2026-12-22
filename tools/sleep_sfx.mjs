// sleep_sfx.mjs: the sound of ad 158, the sleep-direction reel. Times from the voice and the timeline (sleep_vo.js, sleep_tl.js),
// in step with blender/sleep.py.
//   1. the score: Lyria take 1 (assets/sleep_score_1.mp3) re-cut to the beats; it drops out for the demons → assets/sleep_score_cut.wav
//   2. the SFX → assets/sleep_sfx.wav      3. the mix (-14 LUFS) → assets/sleep_mix.wav
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, shimmer, note, seed, rnd, drum, wind, click, heart, drone, clang, thud } from './sfx.mjs';
const { VO, TL } = runInNewContext(readFileSync('src/scenes/sleep_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/sleep_tl.js', 'utf8') + '\n;({ VO, TL })');
const END = TL.END, D = END.toFixed(3), f3 = x => x.toFixed(3);

// ---------- 1. the score ----------  [from in the take, to, place at, fade in, fade out, gain]
const parts = [
  [0, TL.S5 + .3, 0, .01, .5, 1.5], [20.4, 20.4 + TL.S7 - TL.S5 + .3, TL.S5, .5, .5, 1], [37.40, 37.40 + TL.S9 - TL.S7 - .05, TL.S7, .02, .30, 1],
  [80.05, 80.05 + TL.S12 - TL.QEAST + .4, TL.QEAST - .05, .05, .9, .95], [53.40, 53.40 + TL.CARD - TL.S12 + .4, TL.S12, .3, .5, .9], [138.3 - (END - TL.CARD), 138.3, TL.CARD, .25, .6, 1]];
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/sleep_score_1.mp3', '-filter_complex',
  `[0:a]aresample=48000,asplit=${parts.length}${parts.map((_, i) => `[i${i}]`).join('')};` + parts.map(([a, b, at, fi, fo, g], i) =>
    `[i${i}]atrim=${f3(a)}:${f3(b)},asetpts=PTS-STARTPTS,volume=${g},afade=t=in:d=${fi},afade=t=out:st=${f3(b - a - fo)}:d=${fo},adelay=${Math.round(at * 1000)}:all=1[p${i}]`).join(';') +
  `;${parts.map((_, i) => `[p${i}]`).join('')}amix=inputs=${parts.length}:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D}[o]`, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/sleep_score_cut.wav']);

// ---------- 2. the SFX ----------
const T = track(END); seed(158);
const templeBell = (m, amp = 1) => bell(note(m), 4, { partials: [[1, 1], [2.02, .6], [2.76, .45], [4.1, .3], [5.4, .18]], k: 1.1, amp });
const boom = (amp = 1, len = 2.4) => mixb(tone(len, t => 50 * Math.exp(-t * .9) + 24, { e: env.pluck(1.4), amp }), noise(1.2, { lp: 380, hp: 25, brown: true, e: env.pluck(3), amp: amp * .8 }));
const pop = (amp = 1, f = 1) => mixb(click(amp), tone(.07, t => f * (500 + 2600 * t / .07), { e: env.pluck(40), amp: amp * .7 }));
const cricket = (amp = 1, f = 4300) => mixb(...[0, 1, 2].map(i => { const n = tone(.16, t => f, { e: t => t < i * .05 || t > i * .05 + .035 ? 0 : Math.sin(Math.PI * (t - i * .05) / .035), amp }); return n; }));
const breath = (inn, amp = 1) => noise(1.5, { lp: t => (inn ? 700 + 700 * t : 1300 - 500 * t), hp: 260, e: env.hann(), amp });
const grind = (d, amp = 1) => mixb(noise(d, { lp: t => 260 + 160 * Math.sin(t * 37) * Math.sin(t * 11), hp: 60, brown: true, e: env.swell(.08, .2), amp }), tone(d, t => 92 + 10 * Math.sin(t * 19), { type: 'saw', e: env.swell(.1, .2), amp: amp * .13 }));
const wrong = (amp = 1) => mixb(tone(.30, 138, { type: 'saw', e: env.pluck(8), amp: amp * .5 }), tone(.30, 146, { type: 'saw', e: env.pluck(8), amp: amp * .4 }), drum(62, amp, .5));
const snuff = (amp = 1) => mixb(noise(.35, { hp: 900, lp: 5200, e: env.pluck(9), amp }), tone(.2, t => 300 - 500 * t, { e: env.pluck(14), amp: amp * .3 }));
const ring = (f, amp = 1) => bell(f, 2.6, { partials: [[1, 1], [1.51, .7], [2.32, .6], [3.87, .4], [5.9, .3]], k: 1.7, amp });
// night: crickets and a slow breath, wherever someone sleeps under the moon
const night = (a, b, amp) => { for (let t = a; t < b - .2; t += .52 + rnd() * .22) T.at(t, cricket(.6 + rnd() * .4, 4100 + rnd() * 500), amp, rnd() * 1.6 - .8); };
night(.1, TL.S6, .020); night(TL.S12, TL.CARD, .018); T.at(0, wind(TL.S7, 1, .4), .022, 0);
[.35, 5.6, 9.5].forEach(t => { T.at(t, breath(true), .035, -.1); T.at(t + 1.5, breath(false), .035, .1); });
// 1 the hook, the head swings west
T.at(0, mixb(boom(.7, 1.6), templeBell(50, .5)), .10, 0); T.at(TL.WRONG - .02, wrong(.8), .13, 0);
T.at(TL.NORTH - .02, wrong(.7), .10, 0); T.at(TL.OR - .05, grind(TL.WEST - TL.OR + .15), .20, 0); T.at(TL.WEST + .06, mixb(thud(1), wrong(.8)), .15, -.4);
// 2 never
T.at(TL.S2 - .15, whoosh(.45, 300, 2200, .8), .07, 0); T.at(TL.NEVER - .02, mixb(boom(.9, 2), wrong(.7)), .15, 0); T.at(TL.NN - .02, wrong(1), .15, .2); T.at(TL.NW - .02, wrong(1), .15, -.4);
// 3 illness: the lamp gutters, a heartbeat
T.at(TL.S3, drone(TL.S4 - TL.S3, 55, .8), .05, 0); [TL.S3 + .3, TL.S3 + 1.35, TL.S3 + 2.35].forEach(t => T.at(t, heart(1), .13, 0)); T.at(TL.ILL - .3, snuff(1), .07, -.3); T.at(TL.ILL, boom(.8, 2), .12, 0);
// 4 the bed turns
T.at(TL.TURN - .1, grind(TL.S5 - TL.TURN), .20, 0); T.at(TL.S5 - .18, mixb(thud(1), templeBell(62, .6)), .11, 0);
// 5 the walls sink, the star
T.at(TL.S5, mixb(whoosh(.9, 1600, 200, 1), noise(.9, { lp: 260, hp: 30, brown: true, e: env.hann(), amp: .8 })), .13, 0);
T.at(TL.AGAST - .1, shimmer(1.8, [81, 86, 90, 93, 98].map(note), .6, .09), .085, .1); T.at(TL.AGAST - .05, templeBell(74, .7), .055, 0);
// 6 the dawn
T.at(TL.S6 + .02, grind(TL.INDRA - TL.S6), .15, 0); T.at(TL.INDRA - .05, mixb(thud(.7), shimmer(1.4, [78, 83, 86, 90].map(note), .5, .08)), .09, .2);
const bird = (amp = 1) => { const f0 = 2600 + rnd() * 1400; return mixb(tone(.12, t => f0 * (1 - t * 2.2), { e: env.hann(), amp }), tone(.3, t => t < .17 ? 1 : f0 * 1.15 * (1 - (t - .17) * 2), { e: t => t < .17 ? 0 : Math.sin(Math.PI * Math.min(1, (t - .17) / .12)), amp: amp * .8 })); };
for (let t = TL.S6 + .4; t < TL.S7; t += .45 + rnd() * .5) T.at(t, bird(.6), .016, rnd() * 1.6 - .8);
// 7 the ward: an arrow lights at each cot
T.at(TL.S7 - .15, whoosh(.5, 300, 2400, .8), .07, 0); for (let i = 0; i < 8; i++) T.at(TL.HEADS - .25 + i * .13, mixb(pop(.6, .9 + i * .08), bell(note(74 + [0, 2, 4, 7, 9, 12, 14, 16][i]), .8, { amp: .4 })), .065, .5 - i * .06);
// 8 the sword
T.at(TL.WEAPON - .12, mixb(whoosh(.35, 1500, 6000, .8), ring(1240, .7)), .085, .1); T.at(TL.WEAPON + .1, ring(1866, .5), .04, .2);
// 9 the demons: the music is gone; a drone, the lamps die one by one, something breathes
T.at(TL.S9 - .1, drone(TL.S10 - TL.S9 + .2, 41, 1), .10, 0); T.at(TL.S9, wind(TL.S10 - TL.S9, 3, .4), .06, 0);
for (let i = 0; i < 8; i++) T.at(TL.NIGHT - .1 + .16 * i, snuff(.9), .06, -.7 + i * .17);
[0, .95, 1.75, 2.4, 2.95].forEach(d => T.at(TL.DEMONS - .75 + d, heart(1), .15, 0));
T.at(TL.DEMONS - .55, mixb(whoosh(1.4, 90, 520, 1), tone(1.4, t => 70 + 26 * t, { type: 'saw', e: env.hann(), amp: .22 })), .15, -.4); T.at(TL.DEMONS + .35, breath(true, 1), .11, -.4);
T.at(TL.SMELL + .05, noise(.28, { lp: 2600, hp: 500, e: env.hann(), amp: 1 }), .10, .2); T.at(TL.SMELL + .36, noise(.30, { lp: 3000, hp: 600, e: env.hann(), amp: 1 }), .11, .2);
T.at(TL.BLOOD + .16, mixb(ring(1240, 1), ring(1860, .6), whoosh(.6, 5000, 300, 1)), .13, .1); T.at(TL.BLOOD + .2, mixb(whoosh(.7, 700, 90, 1), tone(.6, t => 190 - 170 * t, { type: 'saw', e: env.pluck(4), amp: .3 })), .12, -.5);
// 10–11 the gods
T.at(TL.QEAST - .4, whoosh(.6, 200, 3600, 1), .09, 0); T.at(TL.QEAST, mixb(boom(.8, 3), templeBell(62, .8), templeBell(74, .5)), .10, 0); T.at(TL.GODS, shimmer(1.8, [81, 86, 90, 93, 98].map(note), .6, .09), .08, 0);
for (let t = TL.QEAST + .4; t < TL.S12; t += .5 + rnd() * .7) T.at(t, bird(.6), .014, rnd() * 1.6 - .8);
T.at(TL.LYING + .2, noise(.7, { hp: 700, lp: 4200, e: env.hann(), amp: 1 }), .04, 0); T.at(TL.LYING + .75, mixb(thud(.35), templeBell(74, .8)), .07, 0);
// 12 the phone: the dial ticks, and settles
for (let t = TL.S12 + .1; t < TL.PILLOW - .2; t += .09 + .10 * Math.abs(Math.sin((t - TL.S12) * 2.3))) T.at(t, click(.5), .035, .1);
T.at(TL.LAY + .55, noise(.5, { lp: 900, hp: 80, e: env.pluck(7), amp: 1 }), .12, 0); T.at(TL.PILLOW + .14, mixb(bell(note(86), 1.2, { amp: .6 }), bell(note(93), 1.4, { amp: .5 }), pop(.5)), .10, 0);
// 13 the town, four letters, the card
T.at(TL.S13 + .2, whoosh(2.2, 220, 2000, .9), .09, 0); [['AN', 74, -.5], ['AS', 76, -.2], ['AE', 79, .2], ['AW', 81, .5]].forEach(([k, m, p]) => T.at(TL[k] - .06, mixb(pop(.9), drum(100, .5, .3), bell(note(m), .9, { amp: .4 })), .13, p));
T.at(TL.CARD - .3, whoosh(.7, 400, 3200), .13, 0); for (let k = 0; k < 3; k++) T.at(TL.CARD + .8 + k * .2, pop(.8, 1 + k * .15), .11, (k - 1) * .4);
T.write('assets/sleep_sfx.wav');

// ---------- 3. the mix ----------
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/sleep_vo.wav', '-i', 'assets/sleep_sfx.wav', '-i', 'assets/sleep_score_cut.wav', '-filter_complex',
  `[0:a]volume=1.2,apad=whole_dur=${D},asplit=2[v][vk];[1:a]volume=1.5[s];[2:a]volume='if(gte(t,${f3(TL.CARD)}),1.0,if(between(t,${f3(TL.QEAST - .1)},${f3(TL.S12)}),0.55,0.5))':eval=frame[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=420:makeup=1[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`,
  '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/sleep_mix.wav']);
console.log('assets/sleep_mix.wav', D, 's');
