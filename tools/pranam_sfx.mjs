// pranam_sfx.mjs: the sound of ad 156, the touching-feet reel. Times from the voice and the timeline (pranam_vo.js,
// pranam_tl.js), in step with blender/pranam.py.
//   1. the score: Lyria take 1 (assets/pranam_score_1.mp3) re-cut to the edit → assets/pranam_score_cut.wav: the groove to the
//      red-hot iron (a dead stop), the tender part to the blessing, the build, a breath, the big hit on THOUSAND, its ending
//   2. the SFX → assets/pranam_sfx.wav      3. the mix (-14 LUFS) → assets/pranam_mix.wav
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, shimmer, note, seed, chime, rnd, drum, wind, crackle, click, heart, plink } from './sfx.mjs';
const { VO, TL } = runInNewContext(readFileSync('src/scenes/pranam_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/pranam_tl.js', 'utf8') + '\n;({ VO, TL })');
const END = TL.END, D = END.toFixed(3), f3 = x => x.toFixed(3);

// ---------- 1. the score ----------
const HIT = TL.THOUSAND - .02, STOP = TL.IRON - .1;
const parts = [   // [from in the take, to, place at, fade in, fade out, gain]
  [4.0, 4.0 + STOP, 0, .02, .05, 1], [38.6, 38.6 + (TL.JEETE - .1 - TL.S7), TL.S7, .5, .7, 1.7], [49.75, 49.75 + (HIT - .55 - TL.JEETE), TL.JEETE + .05, .4, .35, 1.25], [74.0, 74.0 + (END - HIT), HIT, .01, 1.8, 1]];
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/pranam_score_1.mp3', '-filter_complex',
  `[0:a]aresample=48000,asplit=${parts.length}${parts.map((_, i) => `[i${i}]`).join('')};` + parts.map(([a, b, at, fi, fo, g], i) =>
    `[i${i}]atrim=${f3(a)}:${f3(b)},asetpts=PTS-STARTPTS,volume=${g},afade=t=in:d=${fi},afade=t=out:st=${f3(b - a - fo)}:d=${fo},adelay=${Math.round(at * 1000)}:all=1[p${i}]`).join(';') +
  `;${parts.map((_, i) => `[p${i}]`).join('')}amix=inputs=${parts.length}:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D}[o]`, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/pranam_score_cut.wav']);

// ---------- 2. the SFX ----------
const T = track(END); seed(156);
const templeBell = (f = 76, amp = 1) => bell(note(f), 4, { partials: [[1, 1], [2.02, .6], [2.76, .45], [4.1, .3], [5.4, .18]], k: 1.1, amp });
const boom = (amp = 1, len = 2.4) => mixb(tone(len, t => 50 * Math.exp(-t * .9) + 24, { e: env.pluck(1.4), amp }), noise(1.2, { lp: 380, hp: 25, brown: true, e: env.pluck(3), amp: amp * .8 }));
const pat = (amp = 1) => mixb(noise(.09, { brown: true, lp: 700, e: env.pluck(38), amp }), noise(.05, { hp: 900, lp: 4200, e: env.pluck(70), amp: amp * .35 }));   // a palm on skin
const cloth = (d = .35, amp = 1) => noise(d, { hp: 900, lp: 5200, e: env.swell(.3, .5), amp });
const buzz = (amp = 1) => mixb(tone(.3, 118, { type: 'saw', e: env.ad(.005, .28), amp }), tone(.3, 125, { type: 'saw', e: env.ad(.005, .28), amp: amp * .8 }));
const pop = (amp = 1, f = 1) => mixb(click(amp), tone(.07, t => f * (500 + 2600 * t / .07), { e: env.pluck(40), amp: amp * .7 }));
const sizzle = (d = .7, amp = 1) => mixb(noise(d, { hp: 3200, lp: 11000, e: env.pluck(4.5), amp }), crackle(d, amp * .8));
const jingle = (amp = 1) => mixb(...[96, 99, 103, 101].map((n, i) => bell(note(n), .5 + i * .06, { partials: [[1, 1], [2.7, .4]], k: 7, amp: amp * (.5 + rnd() * .4) })));
const bird = (amp = 1) => { const f0 = 2600 + rnd() * 1400; return mixb(tone(.12, t => f0 * (1 - t * 2.2), { e: env.hann(), amp }), tone(.3, t => t < .17 ? 1 : f0 * 1.15 * (1 - (t - .17) * 2), { e: t => t < .17 ? 0 : Math.sin(Math.PI * Math.min(1, (t - .17) / .12)), amp: amp * .8 })); };
const poof = (amp = 1, f = 1) => mixb(noise(.22, { hp: 200, lp: 1800, e: env.pluck(14), amp }), tone(.18, t => f * (240 + 300 * t), { e: env.pluck(16), amp: amp * .35 }));   // a lamp catching

// beds: a courtyard morning; crickets and lamp crackle at dusk
T.at(0, wind(TL.S11, 1, .5), .025, 0);
for (let t = .5; t < TL.S11 - 1; t += 1.3 + rnd() * 1.4) if (Math.abs(t - TL.JEETE) > 1) T.at(t, bird(.6), .018, rnd() * 1.4 - .7);
T.at(TL.S11, crackle(TL.S14 - TL.S11, .6), .045, -.2);
for (let t = TL.S11; t < TL.S14 - .3; t += .42) T.at(t, tone(.24, 4300, { e: u => Math.max(0, Math.sin(u * 2 * Math.PI * 26)) * Math.sin(Math.PI * Math.min(1, u / .24)), amp: 1 }), .007, .5);
// 1 hook
T.at(.03, pat(1), .15, -.15); T.at(.05, jingle(.7), .03, 0);
T.at(TL.WRONG - .06, mixb(buzz(1), boom(.5, .8)), .13, 0);
// 2 look
T.at(TL.RIGHTH - .08, pop(.8), .11, .2); T.at(TL.LEFTF - .02, pat(1), .15, .2); T.at(TL.LEFTF - .06, buzz(.6), .07, .2);
// 3 the crossing
T.at(TL.S3 + .02, cloth(.45), .06, 0); T.at(TL.CROSS - .35, whoosh(.8, 300, 2600, .8), .08, 0); T.at(TL.CROSS + .1, shimmer(1.2, [note(86), note(90), note(93), note(98)], .7, .06), .07, 0);
T.at(TL.R2 + .06, mixb(pat(1), chime(note(81), .6, 1.6)), .15, -.25); T.at(TL.L2 + .02, mixb(pat(1), chime(note(86), .7, 2)), .16, .25); T.at(TL.L2 + .08, jingle(.8), .04, 0);
// 4 the lazy tap
T.at(TL.S5 + .1, pop(.5, 1.6), .05, -.3); T.at(TL.TAP - .5, cloth(.3), .07, .1); T.at(TL.TAP - .1, mixb(pat(.8), plink(note(84), .8)), .13, 0); T.at(TL.TAP + .2, cloth(.35), .06, .1);
// 5 red-hot iron
T.at(TL.S6 + .1, whoosh(.9, 200, 1500, .7), .07, 0); T.at(TL.S6 + .6, crackle(TL.S7 - TL.S6 - .6, 1), .06, 0);
T.at(TL.DONT + .22, sizzle(.35, .7), .09, .1); T.at(TL.IRON - .12, mixb(sizzle(.9, 1), boom(.4, .8)), .2, .1); T.at(TL.IRON + .02, whoosh(.3, 700, 3200, .9), .1, .3);
// 6 whole palms; 7 the bow
T.at(TL.LAY + .8, pat(.8), .12, .2); T.at(TL.LAY + .95, mixb(pat(.8), chime(note(74), .5, 2)), .12, -.2); T.at(TL.GENTLY, jingle(.5), .03, 0);
T.at(TL.S8, cloth(.5), .04, 0); T.at(TL.LONG - .1, templeBell(69, .7), .07, 0);
// 8 the blessing
T.at(TL.JEETE - .5, cloth(.3, .7), .05, -.1); T.at(TL.JEETE - .35, pat(.5), .07, 0); T.at(TL.JEETE + .02, mixb(templeBell(62, .8), templeBell(74, .5), shimmer(1.4, [note(86), note(90), note(93)], .5, .08)), .1, 0);
// 9 the guru, the hundred, the thousand
T.at(TL.GURU - .15, templeBell(64, .8), .08, 0);
for (let i = 0; i < 14; i++) T.at(TL.HUNDRED - .35 + i * .057, poof(.8, 1 + i * .03), .07, rnd() * 1.4 - .7);
T.at(TL.MOTHER - .05, heart(1), .15, 0); T.at(TL.THOUSAND - .5, whoosh(.55, 200, 3600, 1), .1, 0); T.at(TL.THOUSAND - .03, mixb(boom(1, 3), templeBell(50, .9), templeBell(62, .7)), .2, 0);
for (let i = 0; i < 40; i++) T.at(TL.THOUSAND - .25 + (i / 40) ** 1.2 * 1.35, poof(.8, .9 + rnd() * .5), .055, rnd() * 1.8 - .9);
T.at(TL.THOUSAND + .3, shimmer(1.8, [note(86), note(90), note(93), note(98), note(102)], .7, .07), .06, 0);
T.at(TL.RIGHTWAY, mixb(pat(.6), jingle(.6)), .06, 0);
// 10 the ask
T.at(TL.S14 + .1, cloth(.5), .06, 0); T.at(TL.S14 + .95, pat(1), .13, 0); T.at(TL.TOP - .1, chime(note(86), .5, 1.6), .06, 0); T.at(TL.ASKL - .08, pop(.9), .13, -.4); T.at(TL.ASKR - .08, pop(.9, 1.2), .13, .4);
// the card
T.at(TL.CARD - .3, whoosh(.7, 400, 3200), .13, 0); for (let k = 0; k < 3; k++) T.at(TL.CARD + .8 + k * .2, pop(.8, 1 + k * .15), .11, (k - 1) * .4);
T.write('assets/pranam_sfx.wav');

// ---------- 3. the mix ----------
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/pranam_vo.wav', '-i', 'assets/pranam_sfx.wav', '-i', 'assets/pranam_score_cut.wav', '-filter_complex',
  `[0:a]volume=1.2,apad=whole_dur=${D},asplit[v][vk];[1:a]volume=0.9[s];[2:a]volume='if(gte(t,${f3(TL.CARD)}),1.0,if(between(t,${f3(HIT)},${f3(TL.S13)}),0.75,0.5))':eval=frame[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=420:makeup=1[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`,
  '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/pranam_mix.wav']);
console.log('assets/pranam_mix.wav', D, 's');
