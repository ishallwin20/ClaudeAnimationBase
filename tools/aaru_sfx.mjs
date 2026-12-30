// aaru_sfx.mjs: the sound of reel/aarushi (src/scenes/aaru.js, 84.5 s). Times from aaru_vo.js and aaru_tl.js; the score is Lyria take 1
// (tools/aaru_score.txt), pulled down where the picture needs quiet.   → assets/aaru_sfx.wav, assets/aaru_mix.wav (-14 LUFS)
import { readFileSync, writeFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync, spawnSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, seed, thud, rnd, wind, click, heart, clang } from './sfx.mjs';
const { VO, TL } = runInNewContext(readFileSync('src/scenes/aaru_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/aaru_tl.js', 'utf8') + '\n;({ VO, TL })');
const L = VO.lines, END = 84.5, rr = (a, b) => a + (b - a) * rnd(), T = track(END); seed(1605);
const sub = (amp = 1, d = 2.4) => tone(d, t => 30 + 34 * Math.exp(-t * 3), { e: t => Math.min(1, t / .006) * Math.exp(-t * 1.7), amp });
const vib = (d = .85, amp = 1) => { const n = mixb(tone(d, 158, { type: 'saw', e: env.swell(.02, .05), amp: amp * .5 }), noise(d, { hp: 120, lp: 900, e: env.swell(.02, .05), amp: amp * .4 })); for (let i = 0; i < n.length; i++) n[i] *= .6 + .4 * Math.sin(i / 48000 * 6.283 * 26); return n; };
const ring = (amp = 1) => mixb(...[0, .16, .32].map(d => { const b = tone(.12, 1320, { type: 'tri', e: env.swell(.004, .03), amp: amp * .5 }), c = tone(.12, 1660, { type: 'tri', e: env.swell(.004, .03), amp: amp * .35 }), o = new Float32Array(b.length + 48000); b.forEach((v, i) => o[i + Math.round(d * 48000)] = v + c[i]); return o; }));
const lampOff = (amp = 1) => mixb(click(amp), tone(.5, t => 100 * (1 - .3 * t), { type: 'saw', e: env.pluck(8), amp: amp * .3 }), thud(amp * .8));
const step = (amp = 1) => mixb(noise(.13, { hp: 250, lp: 2200, e: env.pluck(24), amp: amp * .7 }), tone(.1, t => 95 * Math.exp(-t * 9) + 45, { e: env.pluck(26), amp }));
const stamp = (amp = 1) => mixb(thud(amp), noise(.09, { hp: 500, lp: 5200, e: env.pluck(40), amp: amp * .8 }));
const camera = (amp = 1) => mixb(click(amp), noise(.05, { hp: 3000, lp: 11000, e: env.pluck(70), amp: amp * .6 }));
// the call: three buzzes, a pickup, two seconds of someone's open line, cut off
for (const t of [0, 1.3]) { T.at(t, vib(), .34, 0); T.at(t + .04, ring(), .13, 0); } T.at(2.6, mixb(click(1), thud(.6)), .34, 0); T.at(2.66, noise(1.05, { hp: 300, lp: 3200, e: env.swell(.05, .02), amp: .5 }), .10, 0); T.at(3.72, mixb(click(1.2), tone(.09, 480, { e: env.hann(), amp: .6 })), .32, 0); T.at(4.55, click(.5), .12, 0); T.at(7.35, sub(1.1, 3), .5, 0);
// the flat; a light goes out; his too
T.at(TL.FLAT - .25, whoosh(.9, 300, 1800, .8), .16, 0); T.at(12.75, lampOff(1), .36, .2); T.at(12.8, sub(1, 2.6), .42, 0); T.at(TL.HUNT, stamp(.8), .26, 0); T.at(15.1, lampOff(.8), .26, .2); T.at(17.8, stamp(1), .34, 0);
// the roof: the lock, its fall, a hinge, the open air
for (const t of [19.85, 20.25]) T.at(t, clang(620, .6), .11, 0); T.at(20.83, mixb(clang(1500, 1), clang(480, .8), thud(1)), .36, 0); T.at(21.25, mixb(clang(2100, .5), thud(.5)), .16, .1); T.at(21.3, tone(1.0, t => 170 + 60 * Math.sin(t * 5) + 30 * Math.sin(t * 17), { type: 'saw', e: env.swell(.1, .3), amp: .3 }), .07, -.2); T.at(21.4, wind(3.6, 1, .6), .13, 0); T.at(23.4, sub(1.1, 2.6), .44, 0);
T.at(TL.WHO, lampOff(.7), .20, 0); T.at(25.35, sub(.9, 2), .32, 0);
// twenty people walk through; twenty-six prints; twenty-four gone
for (let i = 0; i < 46; i++) T.at(27.0 + i * .058 + rr(0, .05), step(rr(.4, 1)), .15, rr(-.7, .7)); for (let i = 0; i < 26; i++) T.at(29.8 + i * .035, click(rr(.4, .8)), .09, rr(-.6, .6)); for (let i = 0; i < 24; i++) T.at(31.5 + i * .021, camera(.5), .09, rr(-.6, .6)); T.at(32.05, stamp(1), .28, 0);
// theories
for (const t of [TL.T1, TL.T2, TL.T3]) T.at(t, mixb(stamp(1), sub(.7, 1.4)), .34, 0); T.at(33.9, whoosh(.6, 400, 2200, .6), .10, 0); T.at(39.2, stamp(1.1), .38, 0); T.at(TL.HC, camera(1), .22, 0); T.at(42.4, mixb(stamp(1), bell(880, 1.6, { k: 3, amp: .3 })), .32, 0);
for (let i = 0; i < 3; i++) T.at(46.55 + i * .34, lampOff(1), .28, [-.5, 0, .5][i]); T.at(TL.PILLOW, camera(1), .22, 0); T.at(51.9, mixb(click(.8), tone(1.4, 100, { type: 'saw', e: env.swell(.02, .6), amp: .3 })), .12, 0); T.at(52.1, sub(1.1, 2.6), .44, 0);
T.at(58.1, tone(1.4, t => 190 + 70 * Math.sin(t * 4) + 25 * Math.sin(t * 19), { type: 'saw', e: env.swell(.15, .3), amp: .3 }), .08, 0); T.at(59.5, clang(300, .7), .14, 0); T.at(61.5, stamp(.8), .24, 0);
T.at(TL.BOTTLE, mixb(bell(1250, 1.2, { k: 4, amp: .4 }), thud(.6)), .22, 0); T.at(65.95, bell(1760, 2.2, { k: 2.2, amp: .4 }), .13, 0); for (let t = 66.4; t < 69.6; t += .86) T.at(t, heart(1), .26, 0);
T.at(TL.NONE, camera(1), .22, 0); T.at(70.95, stamp(1), .30, -.2); T.at(71.4, stamp(1), .30, .2); T.at(73.3, sub(1.1, 2.4), .42, 0); for (let i = 0; i < 3; i++) T.at(TL.ASK + i * .14, whoosh(.25, 600, 2600, .6), .13, 0); for (const t of [76.3, 77.0, 77.75]) T.at(t, stamp(.9), .26, 0);
// it rings again; nobody picks up
for (const t of [78.9, 80.2, 81.5, 82.8]) { T.at(t, vib(), .32, 0); T.at(t + .04, ring(), .13, 0); } T.at(80.6, sub(1.1, 3), .46, 0); T.at(84.0, mixb(click(1), thud(.8)), .34, 0);
T.write('assets/aaru_sfx.wav');
// the score's level over the reel (dB), then the mix: voice on top, the score ducked under it
const LV = [[0, -9], [4.3, -7], [8.5, -3], [19.5, -3], [20.8, -9], [24.8, -3], [44, -2], [62.4, -3], [63, -8], [69.9, -1], [74.2, -2], [78.6, -4], [79, -16], [84.5, -20]];
const ex = LV.slice(1).reduceRight((acc, [t1, d1], i) => { const [t0, d0] = LV[i]; return `if(lt(t,${t1}),${d0}+(${d1}-${d0})*(t-${t0})/${(t1 - t0).toFixed(3)},${acc})`; }, String(LV.at(-1)[1]));
const D = String(END), fc = `[0:a]loudnorm=I=-16:LRA=7:TP=-2,aresample=48000,apad=whole_dur=${D},asplit[v][vk];[1:a]volume=4.6,alimiter=limit=.8:level=0:attack=1:release=60[s];[2:a]atrim=0:${D},volume='pow(10,(${ex})/20)':eval=frame,volume=.62[m0];[m0][vk]sidechaincompress=threshold=0.03:ratio=4:attack=40:release=450:makeup=1[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},alimiter=limit=.95:level=0[o]`;
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/aaru_vo.wav', '-i', 'assets/aaru_sfx.wav', '-i', 'assets/aaru_score_1.mp3', '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_f32le', 'out/aaru_bl/premix.wav']);
const lufs = f => +spawnSync('ffmpeg', ['-i', f, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/I:\s+(-?[\d.]+) LUFS\s+Threshold/)[1];
let g = -14 - lufs('out/aaru_bl/premix.wav'); for (let k = 0; k < 3; k++) { execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'out/aaru_bl/premix.wav', '-af', `volume=${g}dB,alimiter=limit=.8:level=0:attack=3:release=80`, '-ar', '48000', 'assets/aaru_mix.wav']); g += -14 - lufs('assets/aaru_mix.wav'); }
console.log('mix', lufs('assets/aaru_mix.wav'), 'LUFS');
