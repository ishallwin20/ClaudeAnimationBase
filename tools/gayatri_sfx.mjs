// gayatri_sfx.mjs: the sound of ad 157, the Gayatri Mantra reel. Times from the voice and the timeline (gayatri_vo.js,
// gayatri_tl.js), in step with blender/gayatri.py.
//   1. the score: Lyria take 1 (assets/gayatri_score_1.mp3) re-cut: its hits on EIGHT and on MAA, a tanpura alone under the chant
//      → assets/gayatri_score_cut.wav      2. the SFX → assets/gayatri_sfx.wav      3. the mix (-14 LUFS) → assets/gayatri_mix.wav
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, shimmer, note, seed, chime, rnd, drum, wind, crackle, click, plink } from './sfx.mjs';
const { VO, TL } = runInNewContext(readFileSync('src/scenes/gayatri_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/gayatri_tl.js', 'utf8') + '\n;({ VO, TL })');
const END = TL.END, D = END.toFixed(3), f3 = x => x.toFixed(3), ROOT = +(process.env.ROOT || 49);
const Y = [1, 2, 3, 4, 5, 6, 7].map(i => TL['Y' + i]), N = [1, 2, 3, 4].map(i => TL['N' + i]);

// ---------- 1. the score ----------
const o1 = 24.07 - (TL.S4 + .04), o2 = 54.75 - TL.MAA;      // take time = reel time + o
const parts = [   // [from in the take, to, place at, fade in, fade out, gain]
  [12.05, 12.05 + TL.COUNT - .05, 0, .01, .25, 1.5], [TL.S2 + o1, TL.S5 + .9 + o1, TL.S2, .12, 1.3, 1], [36.6, TL.S10 + .25 + o2, 36.6 - o2, 2.2, .5, 1], [66.0, 66.0 + (END - TL.S10 - 3.0), TL.S10, .35, .5, .85]];
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/gayatri_score_1.mp3', '-filter_complex',
  `[0:a]aresample=48000,asplit=${parts.length + 1}${parts.map((_, i) => `[i${i}]`).join('')}[ie];` + parts.map(([a, b, at, fi, fo, g], i) =>
    `[i${i}]atrim=${f3(a)}:${f3(b)},asetpts=PTS-STARTPTS,volume=${g},afade=t=in:d=${fi},afade=t=out:st=${f3(b - a - fo)}:d=${fo},adelay=${Math.round(at * 1000)}:all=1[p${i}]`).join(';') +
  `;[ie]atrim=24.07:28.2,asetpts=PTS-STARTPTS,volume=0.8,afade=t=in:d=0.01,afade=t=out:st=0.5:d=3.3,adelay=${Math.round((END - 3.6) * 1000)}:all=1[pe];${parts.map((_, i) => `[p${i}]`).join('')}[pe]amix=inputs=${parts.length + 1}:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D}[o]`, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/gayatri_score_cut.wav']);

// ---------- 2. the SFX ----------
const T = track(END); seed(157);
const templeBell = (f = 76, amp = 1) => bell(note(f), 4, { partials: [[1, 1], [2.02, .6], [2.76, .45], [4.1, .3], [5.4, .18]], k: 1.1, amp });
const boom = (amp = 1, len = 2.4) => mixb(tone(len, t => 50 * Math.exp(-t * .9) + 24, { e: env.pluck(1.4), amp }), noise(1.2, { lp: 380, hp: 25, brown: true, e: env.pluck(3), amp: amp * .8 }));
const poof = (amp = 1, f = 1) => mixb(noise(.22, { hp: 200, lp: 1800, e: env.pluck(14), amp }), tone(.18, t => f * (240 + 300 * t), { e: env.pluck(16), amp: amp * .35 }));   // a flame catching
const pop = (amp = 1, f = 1) => mixb(click(amp), tone(.07, t => f * (500 + 2600 * t / .07), { e: env.pluck(40), amp: amp * .7 }));
const cloth = (d = .35, amp = 1) => noise(d, { hp: 900, lp: 5200, e: env.swell(.3, .5), amp });
const lap = (amp = 1) => noise(1.1, { lp: t => 500 + 700 * Math.sin(Math.PI * t / 1.1), hp: 90, e: env.hann(), amp });     // water lapping
const drip = (amp = 1) => tone(.12, t => 700 + 1500 * t / .12, { e: env.pluck(26), amp });
const bird = (amp = 1) => { const f0 = 2600 + rnd() * 1400; return mixb(tone(.12, t => f0 * (1 - t * 2.2), { e: env.hann(), amp }), tone(.3, t => t < .17 ? 1 : f0 * 1.15 * (1 - (t - .17) * 2), { e: t => t < .17 ? 0 : Math.sin(Math.PI * Math.min(1, (t - .17) / .12)), amp: amp * .8 })); };
// the river, all through; the birds wake up with the light
T.at(0, wind(TL.CARD, 1, .5), .035, 0);
for (let t = 0; t < TL.CARD - 1; t += .8 + rnd() * .5) T.at(t, lap(.6 + rnd() * .5), .075, rnd() * 1.4 - .7);
for (let t = 1.2; t < TL.CARD - 1; t += 2.2 + rnd() * 2) T.at(t, drip(.5), .02, rnd() * 1.4 - .7);
for (let t = TL.S5; t < TL.S10; t += t > TL.RISES ? .5 + rnd() * .7 : 1.5 + rnd() * 1.4) T.at(t, bird(.6), .016, rnd() * 1.6 - .8);
// tanpura: under the count, and alone under the chant
const tan = (a, b, amp) => { const ns = [ROOT + 7, ROOT + 12, ROOT + 12, ROOT]; for (let k = 0, t = a; t < b; k++, t += .72) { const g = Math.min(1, (t - a + .4) / 1.2, (b - t + .3) / 1.4); for (const [h, w] of [[1, 1], [2, .5], [3, .35], [4, .22], [5, .16], [7, .08]]) T.at(t, tone(2.4, note(ns[k % 4]) * h, { type: 'tri', e: env.pluck(1.5 + h * .35), amp: w }), amp * g, k % 2 ? .25 : -.25); } };
tan(TL.COUNT + .2, TL.S2 + .2, .050); tan(TL.S5 - .1, TL.S7 + 1.2, .085);
// 1 the hook
for (let i = 0; i < 4; i++) T.at(.02 + i * .03, poof(.6, 1 + i * .1), .05, i * .4 - .6);
T.at(TL.SHORT - .05, mixb(noise(.5, { hp: 2400, lp: 9000, e: env.pluck(7), amp: 1 }), boom(.6, .9)), .16, .4);
T.at(TL.COUNT - .12, mixb(whoosh(.35, 2200, 300, .8), cloth(.3, .6)), .08, 0);
// 2 the count: a drum and a flame on every syllable, climbing the scale; the eighth is a hole
const sc = [0, 2, 4, 5, 7, 9, 11, 12].map(n => ROOT + 24 + n);
const beat = (t, i, a = 1) => T.at(t - .02, mixb(drum(78, .9, .5), poof(.8, 1 + i * .06), chime(note(sc[i]), .45, 1.5)), .17 * a, i * .2 - .7);
Y.forEach((t, i) => beat(t, i));
T.at(TL.SEVEN - .05, pop(.7), .07, .3); T.at(TL.SHOULD - .12, mixb(boom(.7, 1), tone(.4, 116, { type: 'saw', e: env.pluck(7), amp: .3 })), .13, .5);
// 3 the lamps
T.at(TL.S2 - .15, whoosh(.5, 300, 2400, .8), .07, 0);
[TL.RHYTHM - .35, TL.THREE - .05, TL.THREE + .28].forEach((t0, r) => { for (let i = 0; i < (r ? 8 : 7); i++) T.at(t0 + .035 * i, poof(.8, .9 + i * .05 + r * .08), .055, i * .2 - .7); });
for (let i = 0; i < 3; i++) T.at(TL.BEATS - .1 + i * .14, mixb(drum(90, .8, .4), pop(.6, 1 + i * .15)), .12, (i - 1) * .4);
T.at(TL.WHERE + .1, whoosh(1.9, 1800, 260, .6), .06, .2); T.at(TL.GO, drip(1), .08, .3);
// 4 the rule, the stretched word
T.at(TL.RULE + .45, templeBell(ROOT + 24, .7), .06, 0); T.at(TL.STRETCH - .05, whoosh(.6, 400, 3000, .8), .08, .2);
N.forEach((t, i) => beat(t, i + 4, 1.05));
T.at(TL.S4 - .45, whoosh(.5, 200, 3800, 1), .10, 0); T.at(TL.S4 + .02, mixb(boom(1, 2.4), templeBell(ROOT + 12, .8), templeBell(ROOT + 24, .5)), .10, 0);
for (let i = 0; i < 26; i++) T.at(TL.S4 + .1 + i * .035, poof(.8, .9 + rnd() * .5), .045, rnd() * 1.8 - .9);
// 5 the search
T.at(TL.FIND + .1, pop(.7), .08, 0); for (let i = 0; i < 7; i++) T.at(TL.FIND + .28 + i * .08, click(.8), .05, -.3 + i * .1);
[TL.O1, TL.C1, TL.C2, TL.C3].forEach(t => T.at(t, templeBell(ROOT + 24, .5), .035, 0));
T.at(TL.NOT + .1, mixb(tone(.16, 220, { type: 'tri', e: env.pluck(12) }), drum(70, .6, .3)), .11, 0); T.at(TL.NOT + .27, tone(.24, 165, { type: 'tri', e: env.pluck(9) }), .10, 0);
// 6 Savitur, the sun
T.at(TL.SAVITUR - .1, mixb(templeBell(ROOT + 24, .8), shimmer(1.4, [86, 90, 93, 98].map(n => note(n - 50 + ROOT)), .5, .07)), .09, 0);
T.at(TL.BEFORE - .3, whoosh(1.6, 160, 1500, .8), .08, 0); T.at(TL.RISES + .05, mixb(boom(.7, 2.6), shimmer(1.8, [81, 86, 90, 93, 98].map(n => note(n - 50 + ROOT)), .6, .09)), .11, 0);
T.at(TL.MONEY, plink(note(ROOT + 36), .6), .05, .3); T.at(TL.MINDS, mixb(templeBell(ROOT + 24, .8), shimmer(1.4, [90, 93, 98].map(n => note(n - 50 + ROOT)), .5, .08)), .09, 0);
// 7 Maa: 24 flames, one by one
for (let i = 0; i < 24; i++) T.at(TL.S9 + .45 + (TL.MAA - .15 - TL.S9 - .45) / 24 * i, mixb(poof(.6, .9 + i * .02), i % 8 === 7 ? drum(80, .8, .4) : drum(120, .25, .18)), .075, Math.sin(i / 24 * 6.28) * .8);
T.at(TL.MAA - .6, whoosh(.6, 200, 3600, 1), .09, 0); T.at(TL.MAA - .02, mixb(boom(1, 3), templeBell(ROOT, .9), templeBell(ROOT + 12, .7), templeBell(ROOT + 24, .5)), .11, 0);
// 8 the ask, the card
T.at(TL.S10, cloth(.4), .05, 0); T.at(TL.NOW + .08, pop(.8), .10, 0); T.at(TL.ASK7 - .08, mixb(pop(.9), drum(90, .5, .3)), .13, -.4); T.at(TL.ASK8 - .08, mixb(pop(.9, 1.2), drum(110, .5, .3)), .13, .4); T.at(TL.ASK8, crackle(1, .6), .04, .5);
T.at(TL.CARD - .3, whoosh(.7, 400, 3200), .13, 0); for (let k = 0; k < 3; k++) T.at(TL.CARD + .8 + k * .2, pop(.8, 1 + k * .15), .11, (k - 1) * .4);
T.write('assets/gayatri_sfx.wav');

// ---------- 3. the mix (the verse gets a little river-temple echo; not the opening: an echo turns its last word, svaḥ, into "swaha") ----------
const L = VO.lines, ch = `between(t,${f3(L.chant.a - .05)},${f3(L.chant.end + .1)})`;
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/gayatri_vo.wav', '-i', 'assets/gayatri_sfx.wav', '-i', 'assets/gayatri_score_cut.wav', '-filter_complex',
  `[0:a]volume=1.2,apad=whole_dur=${D},asplit=3[v][vk][vc];[vc]volume='if(${ch},.5,0)':eval=frame,aecho=.8:.7:90|190|330|520:.45|.34|.24|.15,atrim=0:${D}[ve];[1:a]volume=1.5[s];[2:a]volume='if(gte(t,${f3(TL.CARD)}),1.0,if(between(t,${f3(TL.MAA - .05)},${f3(TL.S10)}),0.6,if(between(t,${f3(TL.S4)},${f3(TL.S5)}),.6,0.5)))':eval=frame[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=420:makeup=1[m];[v][ve][s][m]amix=inputs=4:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`,
  '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/gayatri_mix.wav']);
console.log('assets/gayatri_mix.wav', D, 's');
