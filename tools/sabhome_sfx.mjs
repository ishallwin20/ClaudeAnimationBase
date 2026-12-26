// sabhome_sfx.mjs: the sound of "Bring him home" (reel/sabarimala-home). Times from the voice and the timeline (sabhome_vo.js, sabhome_tl.js), in step
// with blender/sabhome.py.
//   1. the score: two Lyria takes in E minor made for the Karthigai Deepam reel (veena, nadaswaram, mridangam; assets/kula_score_1/3.mp3), re-cut to the
//      beats → assets/sabhome_score_cut.wav   (tools/sabhome_score.txt is the prompt for a score of its own)
//   2. the SFX → assets/sabhome_sfx.wav      3. the mix (-14 LUFS) → assets/sabhome_mix.wav
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync, spawnSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, shimmer, note, seed, rnd, drum, wind, click, heart, drone, thud } from './sfx.mjs';
const { VO, TL } = runInNewContext(readFileSync('src/scenes/sabhome_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/sabhome_tl.js', 'utf8') + '\n;({ VO, TL })');
const END = TL.END, D = END.toFixed(3), f3 = x => x.toFixed(3);

// ---------- 1. the score ----------  [take, from in the take, to, place at, fade in, fade out, gain]
const parts = [
  [1, 0, TL.S2 + .5, 0, .005, .7, 1.0],                                                       // the hook: a drone, a slow pulse, a call
  [3, 25.2, 25.2 + TL.HEART - TL.S2 + .1, TL.S2, .4, .12, 1.5],                                // forty-five: the drums stop; it breaks off on HEART
  [1, 12, 12 + TL.S6B - TL.S4 + .4, TL.S4, .8, .6, .72],                                       // the things to check: a steady walk
  [1, 24.5, 24.5 + TL.S8 - TL.S7 + .5, TL.S7, .5, .8, .72],
  [1, 56.2, 56.2 + TL.S9 - TL.S8 + .3, TL.S8, .7, .4, .95],                                     // he rests: strings, night
  [3, 26.0, 26.0 + TL.STOP - TL.S9 - .05, TL.S9, .3, .10, 1.7],                                 // tight: a held note, cut dead on STOP
  [1, 64.2 - (TL.TAT - TL.S10), 64.2 + TL.S12 - TL.TAT + .6, TL.S10, .25, 1.2, .95],             // the steps, the board, the lit door
  [3, 56.4, 56.4 + TL.CARD - TL.S12 + .5, TL.S12, .5, .6, 1.25],                                // home: strings and nadaswaram
  [1, 82.7 - (END - TL.CARD), 82.7, TL.CARD, .3, .9, 1.05]];                                    // the list, the last chord
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/kula_score_1.mp3', '-i', 'assets/kula_score_3.mp3', '-filter_complex',
  [1, 3].map((n, j) => { const k = parts.map((p, i) => [p[0], i]).filter(p => p[0] === n); return `[${j}:a]aresample=48000,asplit=${k.length}${k.map(p => `[i${p[1]}]`).join('')};`; }).join('') + parts.map(([, a, b, at, fi, fo, g], i) =>
    `[i${i}]atrim=${f3(a)}:${f3(b)},asetpts=PTS-STARTPTS,volume=${g},afade=t=in:d=${fi},afade=t=out:st=${f3(b - a - fo)}:d=${fo},adelay=${Math.round(at * 1000)}:all=1[p${i}]`).join(';') +
  `;${parts.map((_, i) => `[p${i}]`).join('')}amix=inputs=${parts.length}:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D}[o]`, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/sabhome_score_cut.wav']);

// ---------- 2. the SFX ----------  (tuned to E minor, the key of the score)
const T = track(END); seed(41);
const templeBell = (m, amp = 1, len = 4) => bell(note(m), len, { partials: [[1, 1], [2.02, .6], [2.76, .45], [4.1, .3], [5.4, .18]], k: 1.1, amp });
const boom = (amp = 1, len = 2.4) => mixb(tone(len, t => 50 * Math.exp(-t * .9) + 24, { e: env.pluck(1.4), amp }), noise(1.2, { lp: 380, hp: 25, brown: true, e: env.pluck(3), amp: amp * .8 }));
const pop = (amp = 1, f = 1) => mixb(click(amp), tone(.07, t => f * (500 + 2600 * t / .07), { e: env.pluck(40), amp: amp * .7 }));
const cloth = (amp = 1, d = .5) => noise(d, { hp: 800, lp: 4600, e: env.hann(), amp });
const cricket = (amp = 1, f = 4300) => mixb(...[0, 1, 2].map(i => tone(.16, () => f, { e: t => t < i * .05 || t > i * .05 + .035 ? 0 : Math.sin(Math.PI * (t - i * .05) / .035), amp })));
const bird = (amp = 1) => { const f0 = 2600 + rnd() * 1400; return tone(.13, t => f0 * (1 - t * 2.2), { e: env.hann(), amp }); };
const flame = (d, amp = 1) => noise(d, { lp: t => 520 + 260 * Math.sin(t * 31) * Math.sin(t * 13), hp: 90, brown: true, e: env.swell(.1, .2), amp });
const barefoot = (amp = 1) => mixb(noise(.10, { lp: 900, hp: 90, e: env.pluck(32), amp }), noise(.16, { lp: 3600, hp: 900, e: env.pluck(22), amp: amp * .22 }), thud(amp * .35));
const slap = (amp = 1) => mixb(barefoot(amp), noise(.07, { lp: 3000, hp: 500, e: env.pluck(46), amp: amp * .8 }));       // a leather sole
const tok = (f, amp = 1) => mixb(tone(.09, () => f, { e: env.pluck(48), amp }), noise(.03, { lp: 3200, hp: 600, e: env.pluck(70), amp: amp * .5 }));
const bangles = (amp = 1) => mixb(...[0, .05, .09, .16].map((d, i) => { const b = bell(3100 + i * 420, .5, { amp: amp * (.5 - i * .08) }); const o = new Float32Array(Math.round(d * 48000) + b.length); o.set(b, Math.round(d * 48000)); return o; }));
const conch = (d, m, amp = 1) => mixb(...[1, 2, 3, 4].map((h, i) => tone(d, t => note(m) * h * (1 + .012 * Math.exp(-t * 6)) * (1 + .003 * Math.sin(t * 30)), { e: env.swell(.18, .4), amp: amp * [1, .5, .3, .14][i] })));
const breath = (d, amp = 1, up = false) => noise(d, { lp: t => up ? 900 + 1500 * t / d : 2300 - 1500 * t / d, hp: 300, e: env.hann(), amp });
const chenda = (t0, t1, amp = 1) => { for (let t = t0, i = 0; t < t1; i++) { const u = (t - t0) / (t1 - t0); T.at(t, mixb(drum(190, .5, .10), noise(.05, { lp: 5200, hp: 900, e: env.pluck(60), amp: .7 })), amp * (.35 + .65 * u) * (i % 4 ? .7 : 1), i % 2 ? .35 : -.35); t += .125 - .062 * u; } };
const birds = (a, b, amp = .017) => { for (let t = a; t < b; t += .28 + rnd() * .4) T.at(t, bird(.7), amp, rnd() * 1.6 - .8); };
const crickets = (a, b, amp = .013) => { for (let t = a; t < b; t += .42 + rnd() * .25) T.at(t, cricket(.6, 4100 + rnd() * 500), amp, rnd() * 1.6 - .8); };
// 1 the hook: him, the mala; then his bare feet leave
T.at(0, mixb(boom(.9), templeBell(64, .5)), .16, 0); T.at(0, flame(TL.S1B, .8), .018, 0); T.at(TL.THIS - .05, templeBell(76, .6, 2.6), .060, 0); for (let i = 0; i < 9; i++) T.at(TL.THIS - .10 + i * .045 + rnd() * .02, click(.5), .040, rnd() * .6 - .3);
T.at(TL.S1B - .05, whoosh(.32, 500, 2600, .7), .050, 0); birds(TL.S1B + .1, TL.S2 - .2); T.at(TL.S1B, wind(TL.S2 - TL.S1B, 4, .4), .022, 0);
for (let i = 0; i < 5; i++) { const t = TL.S1B + .04 + i * .663; if (t < TL.S2) T.at(t, barefoot(1), .17 * Math.pow(.80, i), i % 2 ? .12 : -.12); }
// 2 forty-five pairs, one by one out of the dark
T.at(TL.S2 - .03, mixb(boom(.9, 2.6), whoosh(.4, 900, 90, .8)), .12, 0); T.at(TL.S2, drone(TL.S3 - TL.S2, 40, 1), .040, 0);
{ const a = TL.N45 - .12, b = TL.NEVER - .25; for (let i = 1; i < 45; i++) { const u = i / 44, t = a + (b - a) * Math.pow(u, .72); T.at(t, tok(300 + 9 * (i % 7) + 90 * u, .9), .055 + .020 * u, (rnd() * 2 - 1) * .7 * u); } }
T.at(TL.NEVER - .22, whoosh(.5, 1500, 100, .8), .050, 0); T.at(TL.HOME1 - .02, mixb(boom(.7, 2.2), templeBell(52, .7)), .11, 0);
// 3 one heartbeat through forty-four of them, and out
[TL.S3 + .10, TL.N44, TL.N44 + .78].forEach((t, i) => T.at(t, heart(1), .20 + .03 * i, 0)); T.at(TL.HEART + .08, mixb(heart(1.2), boom(1, 2.6)), .25, 0); T.at(TL.HEART + .42, whoosh(1.0, 1300, 60, .9), .080, 0); T.at(TL.HEART + 1.0 > TL.S4 ? TL.S4 - .30 : TL.HEART + 1.0, templeBell(83, .3, 1.6), .022, .2);
// 4 at the door; the four things
T.at(TL.S4 + .02, flame(TL.S5 - TL.S4, .8), .020, 0); T.at(TL.S4 + .10, cloth(1, .5), .050, -.2); T.at(TL.S4 + .40, bangles(1), .050, -.3); [0, 1, 2, 3].forEach(i => T.at(TL.FOUR + i * .09, pop(.7, .9 + i * .16), .070, (i - 1.5) * .3));
// 5 one: out go the razor, the cigarettes, the glass; the tablets stay
T.at(TL.ONE - .02, templeBell(64, .6, 2), .070, -.4); T.at(TL.S5 + .1, cloth(.8, .5), .030, 0); [[-.30, -1], [-.06, 1], [.20, -1]].forEach(([d, p], i) => { T.at(TL.MANY + d + .02, whoosh(.42, 500, 3400, .9), .070, p * .6); T.at(TL.MANY + d, [click(.8), noise(.08, { lp: 1800, hp: 200, e: env.pluck(30), amp: .8 }), bell(2300, .5, { amp: .5 })][i], .060, p * .3); });
T.at(TL.NOT - .10, noise(.26, { hp: 2600, lp: 9000, e: env.pluck(12), amp: 1 }), .040, 0); T.at(TL.NOT + .18, mixb(thud(.8), tok(520, .6), noise(.05, { hp: 1800, lp: 7000, e: env.pluck(50), amp: .6 })), .14, 0);
// 6 two: bare feet on the road; then the hill
T.at(TL.TWO - .02, templeBell(67, .6, 2), .070, -.13); birds(TL.S6 + .1, TL.S6B - .2, .020); for (let t = TL.S6 + .16, i = 0; t < TL.S6B; t += .515, i++) T.at(t, barefoot(1), .16, i % 2 ? .15 : -.15);
T.at(TL.S6B - .05, whoosh(.5, 180, 1400, .9), .070, 0); T.at(TL.S6B, wind(TL.S7 - TL.S6B, 3, .5), .040, 0); crickets(TL.S6B + .1, TL.S7 - .2); T.at(TL.HILL - .05, templeBell(52, .8), .060, 0);
// 7 three: the stethoscope
T.at(TL.THREE - .02, templeBell(71, .6, 2), .070, .13); T.at(TL.S7 + .60, mixb(click(.7), thud(.4)), .080, .3); for (let t = TL.S7 + .85; t < TL.S8 - .5; t += .80) T.at(t, heart(.8), .11, .1);
[TL.ATTACK, TL.STENT, TL.SURG].forEach((t, i) => T.at(t - .03, tok(420 + 60 * i, .8), .070, (i - 1) * .4));
// 8 four: he sits, eats, breathes out; the hill waits
T.at(TL.PACE - .02, templeBell(76, .6, 2), .070, .4); crickets(TL.S8, TL.S9 - .2, .016); T.at(TL.S8, wind(TL.S9 - TL.S8, 3, .4), .024, 0); for (let t = TL.S8 + .2, i = 0; t < TL.S8B; t += .46, i++) T.at(t, barefoot(.7), .050, i % 2 ? -.6 : -.4);
T.at(TL.EAT + .30, noise(.09, { lp: 1500, hp: 300, e: env.pluck(30), amp: 1 }), .050, .2); T.at(TL.REST + .10, breath(.9), .060, .2); T.at(TL.HILL2 - .05, templeBell(52, .7), .055, 0);
// 9 tight; stop; sit; call
for (let t = TL.S9 + .12, i = 0; t < TL.TIGHT - .2; t += .60, i++) T.at(t, barefoot(1), .13, i % 2 ? .15 : -.15); for (let t = TL.S9 + .15, i = 0; t < TL.STOP - .1; t += .62 - .09 * i, i++) T.at(t, heart(1), .15 + .03 * i, 0); [0, .75].forEach(d => T.at(TL.S9 + .2 + d, breath(.5, 1, true), .045, .1));
T.at(TL.STOP - .02, mixb(boom(1, 2), thud(1)), .22, 0); T.at(TL.SIT - .05, cloth(1, .5), .060, .2); T.at(TL.SIT + .25, thud(.6), .080, .2); T.at(TL.SIT + .5, breath(.9), .050, .2); crickets(TL.SIT, TL.S10 - .3, .012);
T.at(TL.CALL - .05, mixb(pop(1), templeBell(76, .4, 1.6)), .11, 0); '04735203232'.split('').forEach((d, i) => T.at(TL.CALL + .12 + i * .066, tone(.045, () => 700 + 62 * +d, { e: env.hann(), amp: 1 }), .022, 0));
// 10 the eighteen steps, and what is written
T.at(TL.S10 - .10, whoosh(.6, 120, 2400, 1), .090, 0); T.at(TL.S10 + .05, conch(1.9, 52, 1), .075, 0); chenda(TL.S10 + .05, TL.TAT - .06, .090); for (let i = 0; i < 6; i++) T.at(TL.S10 + .2 + i * .33, templeBell(i % 2 ? 76 : 79, .5, 1.6), .028, i % 2 ? .6 : -.6);
T.at(TL.TAT - .03, mixb(boom(1.2, 3.4), drum(46, 1, 1), templeBell(52, 1), templeBell(76, .5), shimmer(1.8, [76, 80, 83, 88, 92].map(note), .7, .08)), .23, 0); T.at(TL.YOU - .04, templeBell(71, .8, 3), .075, 0);
// 11 the lit door; the locket
T.at(TL.S11, flame(TL.S11B - TL.S11, 1), .045, 0); T.at(TL.SEE - .04, templeBell(64, .8, 3), .060, 0); T.at(TL.S11B - .04, whoosh(.3, 400, 1900, .6), .040, 0); T.at(TL.CLIMB - .04, mixb(shimmer(1.7, [76, 80, 83, 88].map(note), .6, .09), templeBell(76, .6, 3)), .085, 0); T.at(TL.CLIMB, heart(.9), .13, 0);
// 12 home: four steps and into his own chappals
const H = TL.HOME; T.at(TL.S12, wind(TL.CARD - TL.S12, 5, .4), .020, 0); birds(TL.S12 + .1, TL.CARD - .3, .020); T.at(H - .92, barefoot(1), .11, .1); T.at(H - .46, barefoot(1), .15, -.1); T.at(H, slap(1), .24, .1); T.at(H + .46, slap(1), .26, -.1); T.at(H + .44, mixb(templeBell(64, .8, 3.4), templeBell(76, .4, 3)), .085, 0);
// 13 the ask; the list to save
T.at(TL.S13 + .1, bangles(.9), .040, -.3); T.at(TL.YOUR - .05, templeBell(76, .6, 2.4), .060, 0); T.at(TL.CARD - .25, whoosh(.6, 400, 3000), .090, 0); [0, 1, 2, 3].forEach(i => T.at(TL.CARD + .27 + i * .16, pop(.8, 1 + i * .14), .085, -.4 + i * .1)); T.at(TL.CARD + 1.02, mixb(pop(1, .9), templeBell(71, .4, 1.6)), .10, 0);
T.write('assets/sabhome_sfx.wav');

// ---------- 3. the mix ----------
// a fixed gain into a limiter, not loudnorm's moving one: the hush after STOP and the light at the top keep their distance
const mix = tail => ['-i', 'assets/sabhome_vo.wav', '-i', 'assets/sabhome_sfx.wav', '-i', 'assets/sabhome_score_cut.wav', '-filter_complex',
  `[0:a]volume=1.2,apad=whole_dur=${D},asplit=2[v][vk];[1:a]volume=1.7[s];[2:a]volume='if(gte(t,${f3(TL.CARD)}),0.70,if(between(t,${f3(TL.S10)},${f3(TL.S12)}),0.66,0.52))':eval=frame[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=420[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,atrim=0:${D}${tail}[o]`, '-map', '[o]'];
const probe = a => { const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...a, '-f', 'null', '-'], { encoding: 'utf8' }).stderr; return +r.match(/I:\s+(-?[\d.]+) LUFS\s+Threshold[\s\S]*$/)[1]; };
let g = 0; for (let k = 0; k < 3; k++) g += -14 - probe(mix(`,volume=${g.toFixed(2)}dB,alimiter=limit=0.82:attack=4:release=80:level=false,ebur128`));      // the limiter takes some back: settle in three steps
execFileSync('ffmpeg', ['-y', '-v', 'error', ...mix(`,volume=${g.toFixed(2)}dB,alimiter=limit=0.82:attack=4:release=80:level=false,aresample=48000`), '-ar', '48000', '-ac', '2', 'assets/sabhome_mix.wav']);
console.log('assets/sabhome_mix.wav', D, 's, gain', g.toFixed(2), 'dB');
