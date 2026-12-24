// khoon2_sfx.mjs: the sound of "ख़ून की गवाह · भाग 2" (src/scenes/khoon2.js, 63 s). Times from src/scenes/khoon2_vo.js and the shots in
// blender/khoon2.py. The score is cut from two Lyria takes (tools/khoon2_score.txt), each piece levelled to the target of its scene.
//   → assets/khoon2_score_cut.wav, assets/khoon2_sfx.wav, assets/khoon2_mix.wav (-14 LUFS)
import { readFileSync, writeFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { spawnSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, note, seed, chime, thud, rnd, wind, drone, click, heart, crunch, chirp, clang, slide, plink, shimmer, wah } from './sfx.mjs';

const { VO } = runInNewContext(readFileSync('src/scenes/khoon2_vo.js', 'utf8') + '\n;({ VO })');
const L = VO.lines, END = 63, TAU = Math.PI * 2, rr = (a, b) => a + (b - a) * rnd(), run = promisify(execFile);

// ---------- 1. the score [reel start, reel end, take, source start, level dB, fade in, fade out] ----------
const EDIT = JSON.parse(readFileSync('tools/khoon2_edit.json', 'utf8'));
{
  const rms = async (f, a, d) => +(await run('ffmpeg', ['-ss', String(a), '-t', String(d), '-i', f, '-af', 'volumedetect', '-f', 'null', '-'])).stderr.match(/mean_volume: (-?[\d.]+)/)[1];
  const lv = await Promise.all(EDIT.map(([a, b, tk, src]) => rms(`assets/khoon2_score_${tk}.mp3`, src, b - a)));
  const fc = EDIT.map(([a, b, tk, src, db, i0, o0], i) => { const g = Math.min(24, db - lv[i]); return `[${tk - 1}:a]atrim=${src}:${src + b - a},asetpts=PTS-STARTPTS,afade=t=in:d=${i0},afade=t=out:st=${b - a - o0}:d=${o0},volume=${g.toFixed(1)}dB,adelay=${Math.round(a * 1000)}|${Math.round(a * 1000)}[p${i}]`; }).join(';')
    + ';' + EDIT.map((_, i) => `[p${i}]`).join('') + `amix=inputs=${EDIT.length}:normalize=0,alimiter=limit=.9:level=0,apad=whole_dur=${END},atrim=0:${END}[o]`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/khoon2_score_1.mp3', '-i', 'assets/khoon2_score_2.mp3', '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/khoon2_score_cut.wav']);
}

// ---------- 2. the SFX ----------
const T = track(END);
seed(2512);
const lp1 = (b, fc) => { const a = 1 - Math.exp(-TAU * fc / 48000); let l = 0; for (let i = 0; i < b.length; i++) { l += a * (b[i] - l); b[i] = l; } return b; };
const add = (o, b, t) => { const s = Math.floor(t * 48000); for (let j = 0; j < b.length && s + j < o.length; j++) o[s + j] += b[j]; return o; };
const sub = (amp = 1, dur = 2.5) => mixb(tone(dur, t => 28 + 30 * Math.exp(-t * 2.4), { e: t => Math.min(1, t / .006) * Math.exp(-t * 1.5), amp }), lp1(noise(dur * .6, { e: env.pluck(2.4), amp: amp * .4 }), 220));
const crickets = (dur, amp = 1) => { const o = new Float32Array(Math.ceil(dur * 48000)); for (let t = .2; t < dur - .3; t += rr(.35, .9)) { const f = rr(4300, 4900), n = 3 + Math.floor(rnd() * 3); for (let k = 0; k < n; k++) add(o, tone(.03, f, { e: env.hann(), amp: amp * rr(.4, 1) }), t + k * .045); } return o; };
const scrape = (dur, amp = 1) => { const n = noise(dur, { hp: 1800, lp: 6500, e: env.swell(.03, .08), amp }); let g = 1; for (let i = 0; i < n.length; i++) { if (i % 200 === 0) g = .4 + rnd() * .6; n[i] *= g; } return mixb(n, tone(dur, t => 900 + 300 * Math.sin(t * 23), { type: 'saw', e: env.swell(.03, .08), amp: amp * .05 })); };
const metal = (amp = 1) => mixb(bell(rr(1700, 2100), .6, { partials: [[1, 1], [2.7, .5], [5.1, .25]], k: 8, amp }), click(amp * .7));
const creak = (dur, amp = 1, f = 160) => { const o = tone(dur, t => f + 90 * Math.sin(t * 2.1) + 40 * Math.sin(t * 7), { type: 'saw', e: env.swell(.1, .3), amp }); let g = 1; for (let i = 0; i < o.length; i++) { if (i % 330 === 0) g = rnd() < .55 ? 1 : .2; o[i] *= g; } return lp1(o, 1600); };
const sting = (amp = 1) => mixb(sub(amp, 3), ...[0, 1, 6, 11].map(d => tone(2.4, note(57 + d) * (1 + rr(-.004, .004)), { type: 'saw', e: t => Math.min(1, t / .02) * Math.exp(-t * 1.4), amp: amp * .12 })), noise(1.2, { hp: 3000, lp: 9000, e: env.pluck(4), amp: amp * .2 }));
const jingle = (amp = 1) => mixb(...[0, .05, .09].map(d => { const b = bell(rr(5200, 6400), .5, { partials: [[1, 1], [1.5, .4]], k: 9, amp: .4 * amp }); return add(new Float32Array(b.length + 6000), b, d); }));
const bangles = (amp = 1) => mixb(...[0, .03, .07, .12, .2].map(d => { const b = bell(rr(2600, 3900), .35, { partials: [[1, 1], [2.3, .5], [4.2, .2]], k: 14, amp: .35 * amp * rr(.5, 1) }); return add(new Float32Array(b.length + 12000), b, d); }));
// bones and sinew: a wet, dry, many-stepped crack
const crack0 = (amp = 1) => mixb(...Array.from({ length: 9 }, (_, i) => { const b = mixb(crunch(amp * rr(.5, 1)), click(amp * rr(.4, 1)), tone(.05, rr(180, 420), { type: 'tri', e: env.pluck(50), amp: amp * .5 })); return add(new Float32Array(b.length + 24000), b, i * .034 + rr(0, .02)); }));
const cloth = (dur = .4, amp = 1) => noise(dur, { hp: 900, lp: 4200, e: env.swell(dur * .3, dur * .5), amp });
const step = (amp = 1) => mixb(noise(.16, { hp: 300, lp: 2600, e: env.pluck(20), amp: amp * .7 }), tone(.12, t => 95 * Math.exp(-t * 9) + 45, { e: env.pluck(24), amp }));
// a breath: in, or out
const breath = (dur, out, amp = 1) => noise(dur, { hp: 350, lp: t => out ? 2300 - 1100 * t / dur : 1200 + 1300 * t / dur, e: env.swell(dur * (out ? .15 : .7), dur * (out ? .8 : .25)), amp });
const laugh = (amp = 1, f = 430) => mixb(...[0, .14, .27, .39].map((d, i) => { const b = tone(.10, t => f * (1.15 - i * .05) * (1 + .12 * Math.sin(t * 40)), { type: 'tri', e: env.hann(), amp }); return add(new Float32Array(b.length + 24000), b, d); }), noise(.5, { hp: 900, lp: 3500, e: env.hann(), amp: amp * .12 }));
const bird = (amp = 1) => mixb(...[0, .12, .22, .42].map(d => add(new Float32Array(30000), chirp(amp * rr(.5, 1)), d)));

// a mosquito: a female's wings beat ~430 times a second; two reedy partials that waver. f(t) and a(t) shape a flight
const buzz = (dur, f = 430, amp = 1, a = () => 1) => { const F = typeof f === 'function' ? f : () => f, w = t => 1 + .012 * Math.sin(t * 31) + .02 * Math.sin(t * 7.3); return lp1(mixb(tone(dur, t => F(t) * w(t), { type: 'saw', e: t => a(t), amp: amp * .5 }), tone(dur, t => F(t) * 1.006 * w(t + .4), { type: 'saw', e: t => a(t), amp: amp * .4 }), tone(dur, t => F(t) * 2 * w(t), { type: 'tri', e: t => a(t), amp: amp * .35 })), 3800); };
const io = (dur, i = .08, o = .12) => t => Math.max(0, Math.min(1, t / i, (dur - t) / o));
const scratch = (amp = 1) => { const n = noise(.085, { hp: 1900, lp: 7200, e: env.swell(.012, .045), amp }); for (let i = 0; i < n.length; i++) if (i % 90 < 30) n[i] *= .45; return n; };
const spark = (amp = 1) => mixb(noise(.03, { hp: 2500, lp: 14000, e: env.pluck(90), amp }), click(amp));
const crackle = (t0, t1, rate, amp) => { for (let t = t0; t < t1; t += rr(.3, 1.7) / rate) T.at(t, spark(rr(.3, 1)), amp, rr(-.4, .4)); };
const squeak = (dur, up, amp = 1) => tone(dur, t => (up ? 1250 + 700 * t / dur : 1950 - 700 * t / dur) * (1 + .01 * Math.sin(t * 160)), { type: 'tri', e: env.swell(.05, .08), amp });
const gulp = (amp = 1) => tone(.16, t => 130 + 210 * Math.min(1, t / .1), { e: env.swell(.02, .07), amp });
const sob = (amp = 1, f = 300) => mixb(noise(.32, { hp: 500, lp: 2100, e: env.swell(.05, .22), amp: amp * .5 }), tone(.32, t => f * (1.12 - .5 * t), { type: 'tri', e: env.swell(.05, .2), amp: amp * .35, fm: t => .03 * Math.sin(t * TAU * 11) }));
const at = (o, b, t) => add(o, b, t), seq = (n, gap, f) => { const o = new Float32Array(Math.ceil((n * gap + 1.2) * 48000)); for (let i = 0; i < n; i++) at(o, f(i), i * gap); return o; };
const stampS = (amp = 1) => mixb(thud(amp), noise(.09, { hp: 500, lp: 5200, e: env.pluck(40), amp: amp * .9 }), tone(.10, 210, { e: env.pluck(34), amp: amp * .6 }));
const lampOff = (amp = 1) => mixb(click(amp * 1.2), tone(.5, t => 100 * (1 - .25 * t), { type: 'saw', e: env.pluck(9), amp: amp * .25 }), thud(amp * .7));
const hiccup = (amp = 1) => mixb(tone(.12, t => 520 + 900 * (t / .12) ** 2, { type: 'tri', e: env.swell(.01, .03), amp }), noise(.05, { hp: 900, lp: 4000, e: env.pluck(60), amp: amp * .4 }));
const fizz = (dur, amp = 1) => { const o = new Float32Array(Math.ceil(dur * 48000)); for (let t = 0; t < dur - .05; t += rr(.004, .022)) at(o, noise(.008, { hp: 3500, lp: 14000, e: env.pluck(420), amp: amp * rr(.2, 1) }), t); return o; };
const plop = (f = 700, amp = 1) => tone(.07, t => f * (1 + 1.4 * t / .07), { e: env.hann(), amp });
const snore = (amp = 1) => { const n = noise(.62, { hp: 130, lp: 900, e: env.swell(.25, .2), amp }); for (let i = 0; i < n.length; i++) n[i] *= .35 + .65 * Math.max(0, Math.sin(i / 48000 * TAU * 27)); return n; };
const shutter = (amp = 1) => mixb(click(amp), at(new Float32Array(9000), click(amp * .8), .055), noise(.5, { hp: 5000, lp: 13000, e: env.pluck(9), amp: amp * .22 }));
const exhale = (dur, amp = 1) => mixb(breath(dur, true, amp), lp1(noise(dur, { hp: 90, lp: 500, e: env.swell(dur * .15, dur * .7), amp: amp * .8 }), 500));

// the line-up: five lamps hum; a hit on frame 0
T.at(0, sting(1.1), .26, 0); T.at(0, tone(5.2, 100, { type: 'saw', e: io(5.2, .01, .15), amp: .35 }), .020, 0); T.at(0, buzz(2.35, t => 420 + 24 * Math.sin(t * 4), 1, t => .75 * io(2.35, .02, .05)(t)), .075, -.2); T.at(1.98, sub(.7, 1.6), .14, 0);
T.at(2.35, buzz(2.9, t => 440 + 18 * Math.sin(t * 5), 1, t => .6 * io(2.9, .03, .06)(t)), .08, 0); T.at(3.95, mixb(metal(.7), whoosh(.16, 1200, 5200, .5)), .13, .1);
// the racket: it comes, it strikes, and dies like a bad joke
T.at(5.25, buzz(1.4, t => 440 + 90 * t, 1, io(1.4, .02, .02)), .08, 0); T.at(5.5, whoosh(1.16, 220, 3600, 1), .42, 0); T.at(5.3, tone(1.9, t => 2300 + 1900 * (1 - Math.exp(-t * 1.6)), { e: io(1.9, .1, .03), amp: .3 }), .022, 0); crackle(5.4, 6.6, 16, .22);
T.at(6.60, mixb(sting(1), noise(.5, { hp: 900, lp: 14000, e: env.pluck(9), amp: 1.4 }), tone(.5, 100, { type: 'saw', e: env.pluck(8), amp: .8 })), .44, 0); crackle(6.66, 7.0, 46, .32); crackle(7.0, 7.2, 14, .2);
T.at(7.02, tone(.62, t => 2600 * Math.exp(-t * 5.2) + 70, { type: 'saw', e: env.swell(.01, .3), amp: .5 }), .06, 0); T.at(7.2, mixb(fizz(.4, .7), wah(150, .34, .6)), .13, 0);
for (const t of [8.30, 8.72, 9.05, 9.95, 10.2]) T.at(t, mixb(click(1.2), tone(.04, 820, { type: 'tri', e: env.pluck(70), amp: .5 })), .26, -.1); for (const t of [8.33, 8.75, 9.08]) T.at(t, fizz(.10, .5), .07, 0);
for (let t = 8.45; t < 10.2; t += .13) T.at(t, noise(.07, { hp: 2600, lp: 9000, e: env.hann(), amp: .5 }), .035, rr(-.1, .1));
// the family: one, then all of them; the photograph
T.at(10.9, mixb(noise(4.1, { hp: 400, lp: 2400, e: env.swell(.1, .1), amp: .12 })), .05, 0); T.at(12.45, whoosh(1.1, 300, 1500, .6), .10, 0); for (let i = 0; i < 9; i++) T.at(12.5 + i * .09, buzz(2.4 - i * .09, rr(360, 560), .8, t => Math.min(1, t / .5) * .5 * io(2.4 - i * .09, .1, .12)(t)), .026, rr(-.8, .8));
for (let i = 0; i < 14; i++) T.at(12.7 + i * .10 + rr(0, .04), click(.5), .05, rr(-.7, .7)); T.at(14.25, shutter(1.2), .34, 0); T.at(14.3, tone(.6, t => 5200 + 5200 * t, { e: env.swell(.05, .3), amp: .12 }), .02, 0);
// the bitter memory; a napkin
T.at(15.0, crickets(3.3, .5), .04, .4); T.at(15.1, tone(.10, t => 900 + 900 * t / .1, { e: env.hann(), amp: .8 }), .07, 0); T.at(16.15, gulp(1), .22, 0); T.at(16.36, mixb(sting(.55), buzz(.7, t => 560 + 80 * Math.sin(t * 40), 1, io(.7, .02, .25))), .15, 0); T.at(17.25, sub(.5, 1.3), .12, 0);
T.at(18.4, cloth(.35, .9), .15, -.1); T.at(18.72, mixb(cloth(.16, 1), plink(880, .4)), .13, .1); for (let t = 19.05; t < 20.2; t += .13) T.at(t, noise(.07, { hp: 2600, lp: 9000, e: env.hann(), amp: .5 }), .045, rr(-.1, .1)); T.at(20.35, mixb(metal(.9), whoosh(.2, 1200, 6000, .5)), .15, .1);
// five suspects: she drops, she lands, she drinks
for (const [a, b, p] of [[20.75, 21.80, .2], [23.05, 24.0, .3], [26.3, 27.32, -.2], [29.85, 30.66, .1]]) { const m = a + (b - a) * .52; T.at(a, buzz(m - a + .05, t => 500 - 90 * t, 1, io(m - a + .05, .01, .06)), .085, p); T.at(m, click(.7), .10, p); T.at(m + .14, mixb(noise(.06, { hp: 1500, lp: 6000, e: env.pluck(50), amp: .7 }), gulp(.8)), .20, p); }
T.at(21.95, slide(.7, 300, 520, .5), .05, 0); T.at(22.5, hiccup(1), .24, .2); T.at(22.82, hiccup(.8), .20, -.2); T.at(21.85, clang(2100, .4), .05, .1);
T.at(24.0, fizz(2.25, 1), .10, 0); for (let i = 0; i < 16; i++) T.at(24.2 + i * .13, plop(rr(500, 1300), .6), .06, rr(-.4, .4)); T.at(24.35, buzz(1.9, t => 560 + 160 * Math.sin(t * 34), 1, io(1.9, .05, .1)), .06, 0); for (let t = 24.4; t < 26.2; t += .115) T.at(t, click(.4), .05, rr(-.3, .3));
T.at(27.32, shimmer(1.6, [84, 88, 91, 95, 96, 100].map(note), .5, .07), .09, 0); T.at(28.47, plop(900, .8), .14, .1); T.at(28.8, slide(.7, 900, 420, .5), .05, .1); for (let i = 0; i < 8; i++) T.at(27.5 + i * .22, bell(rr(4200, 6400), .3, { k: 12, amp: .25 }), .05, rr(-.5, .5));
T.at(30.75, mixb(sting(1.2), bell(740, 1.2, { partials: [[1, 1], [1.06, .9], [2.4, .5]], k: 4, amp: .7 })), .36, 0); T.at(30.8, buzz(.9, t => 640 + 60 * Math.sin(t * 60), 1, io(.9, .01, .1)), .06, 0);
T.at(31.80, slide(.9, 420, 170, .6), .06, 0); T.at(32.55, snore(.9), .17, 0); T.at(33.22, snore(1), .19, 0); T.at(33.92, mixb(click(.8), buzz(.18, 620, 1, io(.18, .01, .05)), plink(1300, .5)), .15, 0);
for (const t of [22.62, 25.82, 29.36, 33.42, 40.95]) T.at(t + .09, stampS(1), .30, 0);
// the last one: it must be him. A heart, faster; the needle; and ... tea
T.at(34.12, tone(2.8, 100, { type: 'saw', e: io(2.8, .05, .05), amp: .35 }), .02, 0); T.at(34.3, buzz(2.6, t => 400 + 34 * t, 1, t => .5 + .2 * t), .05, 0); for (let t = 34.5, d = .72; t < 38.7; t += d, d *= .90) T.at(t, heart(1), .20, 0); T.at(35.0, whoosh(1.9, 200, 1600, .6), .10, 0);
T.at(37.2, mixb(noise(.06, { hp: 1500, lp: 6000, e: env.pluck(50), amp: .7 }), tone(.09, 300, { type: 'tri', e: env.pluck(40), amp: .5 })), .20, 0); for (let i = 0; i < 5; i++) T.at(37.65 + i * .23, gulp(.7 + i * .08), .17, 0);
T.at(38.92, plink(523, .7), .10, 0); T.at(39.0, noise(2.2, { hp: 2500, lp: 7000, e: env.swell(.4, 1.2), amp: .2 }), .035, 0); T.at(40.35, mixb(plink(392, .8), at(new Float32Array(20000), plink(330, .7), .16)), .10, 0);
// all five innocent: the lamp goes; whose hand was it?
T.at(42.35, lampOff(1.2), .42, 0); T.at(42.44, lampOff(.5), .16, 0); T.at(43.0, sub(1, 2.6), .22, 0); for (const t of [43.2, 43.9, 44.6]) T.at(t, mixb(cloth(.45, .8), creak(.4, .35, 130)), .10, rr(-.3, .3)); T.at(44.75, bell(1900, 1.4, { partials: [[1, 1], [2.7, .3]], k: 4, amp: .6 }), .10, .1);
// breath: hers to find, ours to give away
T.at(45.36, wind(9.6, 2, .8), .035, 0); T.at(45.55, exhale(1.2, 1), .22, -.1); T.at(46.8, exhale(1.2, 1), .20, -.1); T.at(45.4, buzz(1.9, t => 410 + 14 * Math.sin(t * 5), 1, t => .5 * io(1.9, .05, .1)(t)), .05, .2); T.at(47.25, exhale(1.4, .9), .15, .3); T.at(48.8, exhale(1.4, .9), .16, .3); T.at(47.5, mixb(...[76, 83, 88, 90].map((m, i) => at(new Float32Array(200000), chime(note(m), .22, 2.6), i * .22))), .06, 0);
// one, two, three, four, five
['n1', 'n2', 'n3', 'n4', 'n5'].forEach((k, i) => { T.at(L[k].a - .05, exhale(1.05, 1), .22, [-.4, -.5, 0, .5, .4][i]); T.at(L[k].a, plink(note(69 + [0, 2, 3, 5, 7][i]), .7), .13, [-.4, -.5, 0, .5, .4][i]); });
// a silence. Then another breath, from the middle
T.at(55.36, exhale(1.5, 1.4), .34, 0); T.at(55.56, mixb(sting(1.1), sub(1.2, 3)), .42, 0);
// the sheet: in ... and out
T.at(57.35, breath(.95, false, 1.3), .34, 0); T.at(57.95, cloth(.35, .7), .12, 0); T.at(58.45, exhale(1.1, 1.2), .26, 0); T.at(59.8, breath(.9, false, 1.1), .20, 0); T.at(60.85, exhale(1.0, 1.0), .18, 0); T.at(62.2, breath(.78, false, 1.5), .40, 0); for (const t of [57.2, 58.6, 60.0, 61.4, 62.5]) T.at(t, heart(1), .17, 0); T.at(61.1, sub(.6, 1.9), .12, 0);

T.write('assets/khoon2_sfx.wav');

// ---------- 3. the voice, levelled line by line (its takes differ by 9 dB): two thirds of the way to -16 dB ----------
{
  const b = readFileSync('assets/khoon2_vo.wav'); let o = 12, ch = 1, sr = 48000, d = 0, n = 0;
  while (o < b.length - 8) { const id = b.toString('ascii', o, o + 4), len = b.readUInt32LE(o + 4); if (id === 'fmt ') { ch = b.readUInt16LE(o + 10); sr = b.readUInt32LE(o + 12); if (b.readUInt16LE(o + 22) !== 16) throw new Error('16-bit voice expected'); } if (id === 'data') { d = o + 8; n = Math.min(len, b.length - d); break; } o += 8 + len + (len & 1); }
  const x = new Int16Array(b.buffer.slice(b.byteOffset + d, b.byteOffset + d + n - n % 2)), fr = x.length / ch, g = new Float32Array(fr).fill(1);
  const ls = Object.values(L); ls.forEach((l, i) => { const a = Math.floor(l.a * sr), e = Math.min(fr, Math.floor(l.end * sr)); let q = 0, c = 0; for (let k = a; k < e; k++) { q += (x[k * ch] / 32768) ** 2; c++; }
    const db = 10 * Math.log10(q / c + 1e-9), gain = 10 ** ((-18.5 - db) * .67 / 20), a1 = Math.max(0, a - .1 * sr), e1 = i + 1 < ls.length ? Math.floor(ls[i + 1].a * sr - .1 * sr) : fr; for (let k = Math.floor(a1); k < e1; k++) g[k] = gain; });
  for (let k = 0; k < fr; k++) for (let c = 0; c < ch; c++) x[k * ch + c] = Math.max(-32768, Math.min(32767, Math.round(x[k * ch + c] * g[k])));
  const out = Buffer.from(b); Buffer.from(x.buffer).copy(out, d); writeFileSync('assets/khoon2_vo_level.wav', out);
}

// ---------- 4. the mix ----------
const D = String(END);
const fc = `[0:a]volume=1.6,alimiter=limit=.85:level=0,apad=whole_dur=${D},asplit[v][vk];[1:a]volume=5.6,alimiter=limit=.8:level=0:attack=1:release=60[s];[2:a]volume=0.45[m0];[m0][vk]sidechaincompress=threshold=0.03:ratio=4:attack=40:release=450:makeup=1[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},alimiter=limit=.95:level=0[o]`;
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/khoon2_vo_level.wav', '-i', 'assets/khoon2_sfx.wav', '-i', 'assets/khoon2_score_cut.wav', '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_f32le', 'out/khoon2_premix.wav']);
// one fixed gain to -14 LUFS and a limiter (loudnorm's automatic gain would lift the silences this story needs)
const lufs = f => +spawnSync('ffmpeg', ['-i', f, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/I:\s+(-?[\d.]+) LUFS\s+Threshold/)[1];
let gain = -14 - lufs('out/khoon2_premix.wav');
for (let k = 0; k < 3; k++) { execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'out/khoon2_premix.wav', '-af', `volume=${gain}dB,alimiter=limit=.8:level=0:attack=3:release=80`, '-ar', '48000', 'assets/khoon2_mix.wav']); gain += -14 - lufs('assets/khoon2_mix.wav'); }
console.log('assets/khoon2_mix.wav', END, 's');
