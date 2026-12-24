// khoon1_sfx.mjs: the sound of "ख़ून की गवाह · भाग 1" (src/scenes/khoon1.js, 56.4 s). Times from src/scenes/khoon1_vo.js and the shots in
// blender/khoon1.py. The score is cut from two Lyria takes (tools/khoon1_score.txt), each piece levelled to the target of its scene.
//   → assets/khoon1_score_cut.wav, assets/khoon1_sfx.wav, assets/khoon1_mix.wav (-14 LUFS)
import { readFileSync, writeFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync, spawnSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, note, seed, chime, thud, rnd, wind, drone, click, fire, heart, crunch, chirp, clang } from './sfx.mjs';

const { VO } = runInNewContext(readFileSync('src/scenes/khoon1_vo.js', 'utf8') + '\n;({ VO })');
const L = VO.lines, END = 56.4, CLAP = 38.2, TAU = Math.PI * 2, rr = (a, b) => a + (b - a) * rnd();

// ---------- 1. the score [reel start, reel end, take, source start, level dB, fade in, fade out] ----------
const EDIT = [[0, 2.7, 2, 0, -18, .005, .3], [2.55, 12.4, 2, 6.5, -20, .02, .12], [12.42, 19.15, 2, 32.5, -21, .005, .5], [21.45, 25.15, 2, 39, -25, .1, .15],
  [25.22, 28.6, 2, 104, -20, .005, 1.4], [26.8, 30.6, 2, 146, -26, 1.0, .5], [30.6, 35.35, 1, 21.5, -21, .3, .2], [35.35, 37.32, 1, 106.8, -16, .2, .008],
  [39.12, 44.55, 1, 40.6, -19, .01, .08], [44.68, 48.4, 1, 110.6, -17, .005, .05], [48.5, 50.95, 1, 149.2, -18, .01, .1], [50.9, 52.36, 1, 107.3, -17, .15, .01], [52.6, 56.4, 1, 156.0, -20, .3, .05]];
{
  const rms = (f, a, d) => +spawnSync('ffmpeg', ['-ss', String(a), '-t', String(d), '-i', f, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/mean_volume: (-?[\d.]+)/)[1];
  const fc = EDIT.map(([a, b, tk, src, db, i0, o0], i) => { const g = Math.min(24, db - rms(`assets/khoon1_score_${tk}.mp3`, src, b - a)); return `[${tk - 1}:a]atrim=${src}:${src + b - a},asetpts=PTS-STARTPTS,afade=t=in:d=${i0},afade=t=out:st=${b - a - o0}:d=${o0},volume=${g.toFixed(1)}dB,adelay=${Math.round(a * 1000)}|${Math.round(a * 1000)}[p${i}]`; }).join(';')
    + ';' + EDIT.map((_, i) => `[p${i}]`).join('') + `amix=inputs=${EDIT.length}:normalize=0,alimiter=limit=.9:level=0,apad=whole_dur=${END},atrim=0:${END}[o]`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/khoon1_score_1.mp3', '-i', 'assets/khoon1_score_2.mp3', '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/khoon1_score_cut.wav']);
}

// ---------- 2. the SFX ----------
const T = track(END);
seed(2412);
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

// the night: crickets, a room's air; the fan that is about to stop
for (const [a, b] of [[0, 5.4], [5.4, 19.2], [23.2, 30.6]]) T.at(a, crickets(b - a, .5), .05, .4);
T.at(0, wind(19.2, 0, .1), .05, 0); T.at(21, wind(9.6, 2, .4), .05, 0);
// 1-2: a hit on frame 0; legs on wood; a pat on a full belly
T.at(0, sting(1.1), .26, 0); for (const t of [.42, .55, 1.02, 1.5, 1.62, 2.1]) T.at(t, click(.5), .05, rr(-.4, .4)); T.at(.7, buzz(.35, 420, .6, io(.35)), .05, .2);
for (const t of [2.6, 3.35, 4.25, 4.56, 4.86]) T.at(t, mixb(gulp(.7), tone(.12, 92, { e: env.pluck(22), amp: 1 })), .22, 0);
T.at(4.45, sub(.6, 1.6), .10, 0);
// 3: two at night: the fan's blades slow and stop; she comes from the window to the lens
for (let t = 5.42, d = .11; t < 7.45; t += d, d *= 1.19) T.at(t, whoosh(Math.min(.5, d * 1.6), 260, 700, .5), .09, 0); T.at(7.5, mixb(click(.8), thud(.4)), .10, 0);
T.at(5.7, buzz(2.86, t => 400 + 26 * Math.sin(t * 2.6) + (t > 2 ? 120 * (t - 2) : 0), 1, t => Math.min(1, t / 1.1) ** 2 * (t > 2 ? 1 + 1.6 * (t - 2) : 1) * Math.min(1, (2.86 - t) / .03)), .075, .15);
// 4: down on the warm hand: silence of the wings, four feet, a needle; the blood
T.at(8.56, buzz(.95, t => 470 - 60 * t, 1, t => Math.min(1, (.95 - t) / .25)), .085, .2); for (const t of [9.36, 9.42, 9.5, 9.55]) T.at(t, click(.6), .07, rr(-.3, .3));
T.at(10.62, mixb(noise(.06, { hp: 1500, lp: 6000, e: env.pluck(50), amp: .7 }), tone(.09, 300, { type: 'tri', e: env.pluck(40), amp: .5 })), .16, 0); for (let i = 0; i < 6; i++) T.at(11.0 + i * .23, gulp(.6 + i * .08), .15, 0); for (const t of [10.7, 11.45, 12.15]) T.at(t, heart(1), .14, 0);
// 5-6: what the hand is doing: cloth, a bed's frame, a breath with nowhere to go; it stops, and so does everything
T.at(12.36, mixb(whoosh(.5, 2200, 300, .7), sub(1, 2.4)), .22, 0); for (const t of [12.9, 13.7, 14.6, 15.5, 16.4, 17.3]) T.at(t, mixb(cloth(.45, .8), creak(.4, .35, 130)), .12, rr(-.3, .3));
const muff = (dur, amp) => lp1(lp1(noise(dur, { hp: 160, lp: 1000, e: env.swell(dur * .3, dur * .4), amp }), 700), 700);
for (let t = 12.9, d = .46, k = 1; t < 18.7; t += d, k *= .955, d *= 1.02) T.at(t, muff(d * .85, 2.4 * k), .24, 0); for (let t = 12.8, d = .5; t < 19.1; t += d, d *= 1.07) T.at(t, heart(1), .15, 0);
T.at(19.12, mixb(thud(.35), cloth(.3, .5)), .15, .2); T.at(19.3, metal(.5), .07, .25);
// 7: glass squeaking clean, back and forth
for (let k = 0; k < 5; k++) T.at(21.15 + k * .419, squeak(.30, k % 2 === 0, .8), .06, k % 2 ? .15 : -.05);
// 8: the torch; the light finds her
T.at(23.24, mixb(click(1), click(.6)), .20, -.2); T.at(23.4, whoosh(1.6, 200, 900, .4), .08, 0); T.at(25.22, sting(.9), .26, 0); T.at(25.62, gulp(.7), .12, 0);
// 9: a hundred faces with nothing on them; the drop
T.at(26.5, mixb(...[88, 91, 95, 99, 103].map((m, i) => add(new Float32Array(200000), chime(note(m), .22, 2.6), i * .13))), .07, 0); T.at(26.3, breath(.9, false, .5), .07, 0); T.at(27.7, breath(.9, true, .5), .06, 0);
T.at(28.7, tone(.10, t => 900 + 900 * t / .1, { e: env.hann(), amp: .8 }), .08, 0); T.at(29.62, scrape(.3, .5), .07, .1); T.at(29.98, gulp(1), .20, 0);
// 10-11: the morning: birds, five people crying; one small red bump
T.at(30.62, mixb(noise(4.7, { hp: 400, lp: 2400, e: env.swell(.1, .1), amp: .12 })), .06, 0); for (const t of [30.8, 32.3, 33.9]) T.at(t, bird(.6), .055, rr(-.6, .6)); for (const [t, f] of [[30.9, 310], [31.35, 240], [31.75, 330], [32.3, 280], [32.75, 320], [33.2, 230], [33.9, 300], [34.45, 330], [34.9, 260]]) T.at(t, sob(.8, f), .10, rr(-.6, .6));
T.at(34.35, bell(1900, .8, { partials: [[1, 1], [2.7, .3]], k: 6, amp: .4 }), .05, -.1);
// 12-13: "this is MURDER!", and what they hear; the clap; she shoots away
T.at(36.15, buzz(1.17, t => 520 + 60 * Math.sin(t * 28), 1, io(1.17, .03, .02)), .10, 0); T.at(37.32, buzz(.86, t => 440 + 22 * Math.sin(t * 12), 1, io(.86, .02, .01)), .20, 0); T.at(38.02, whoosh(.18, 500, 2600, .7), .14, 0);
T.at(CLAP, mixb(noise(.16, { hp: 500, lp: 9000, e: env.pluck(34), amp: 1.5 }), noise(.05, { hp: 1200, lp: 14000, e: env.pluck(90), amp: 1.3 }), tone(.14, t => 190 * Math.exp(-t * 8) + 70, { e: env.pluck(24), amp: 1 })), .80, 0); T.at(38.26, buzz(.75, t => 640 - 260 * t, 1, t => Math.exp(-t * 4.2)), .12, .6);
// 14: the detective rubs her hands; the bump rises; an idea
for (let t = 39.42; t < 40.1; t += .13) T.at(t, noise(.07, { hp: 2600, lp: 9000, e: env.hann(), amp: .5 }), .05, rr(-.1, .1)); T.at(40.2, creak(1.25, .6, 210), .09, 0); T.at(41.3, mixb(gulp(.8), sub(.4, 1)), .14, 0);
for (let t = 41.7; t < 42.9; t += .13) T.at(t, noise(.07, { hp: 2600, lp: 9000, e: env.hann(), amp: .5 }), .045, rr(-.1, .1)); T.at(43.0, mixb(bell(1568, 1.2, { partials: [[1, 1], [2, .4], [3, .2]], k: 4, amp: .5 }), bell(2349, 1.0, { partials: [[1, 1], [2, .3]], k: 5, amp: .3 })), .09, 0);
// 15-16: a silence; one scratches; another; all five, in time
T.at(43.7, whoosh(.9, 1200, 300, .4), .06, 0); for (const [a, b, p] of [[44.7, 45.2, -.4], [45.2, 45.7, .4], [45.7, 46.12, -.1]]) { T.at(a, sting(.35), .10, 0); for (let t = a + .02; t < b; t += .101) T.at(t, scratch(1), .42, p); }
for (let t = 46.12, i = 0; t < 48.42; t += .1013, i++) for (let p = 0; p < 5; p++) T.at(t + p * .004, scratch(i % 2 ? .75 : 1), .19, (p - 2) * .35);
// 17: a hand takes the racket down; click; it is alive
T.at(48.55, mixb(cloth(.3, .7), thud(.4)), .14, -.2); T.at(48.9, whoosh(.9, 250, 900, .5), .10, 0); T.at(50.2, mixb(click(1.3), tone(.05, 900, { type: 'tri', e: env.pluck(60), amp: .6 })), .34, 0); T.at(50.26, tone(2.1, t => 2300 + 1900 * (1 - Math.exp(-t * 1.6)), { e: io(2.1, .3, .02), amp: .3 }), .022, 0); T.at(50.24, tone(2.12, 100, { type: 'saw', e: io(2.12, .05, .02), amp: .5 }), .05, 0); crackle(50.22, 50.6, 40, .30); crackle(50.6, 52.34, 20, .34);
// 18: the swing; the spark
T.at(50.94, buzz(1.4, t => 440 + 50 * t, 1, io(1.4, .02, .01)), .07, 0); T.at(51.05, whoosh(.5, 300, 900, .4), .09, -.3); T.at(51.75, whoosh(.62, 260, 3600, 1), .50, 0); T.at(52.33, mixb(sting(1), noise(.5, { hp: 900, lp: 14000, e: env.pluck(9), amp: 1.4 }), tone(.5, 100, { type: 'saw', e: env.pluck(8), amp: .8 })), .46, 0);
// 19: time has almost stopped: her wings are a slow flutter, the arcs crawl; it cuts back to the first frame
T.at(52.7, buzz(3.65, t => 74 - 4 * t, 1, t => Math.min(1, t / .5) * (.6 + .4 * Math.sin(t * TAU * 6)) * io(3.65, .3, .02)(t)), .10, 0); T.at(52.7, drone ? sub(.7, 3) : sub(.7, 3), .14, 0); crackle(52.9, 56.3, 6, .20); for (const t of [53.0, 54.15, 55.3]) T.at(t, heart(1), .20, 0); T.at(55.3, whoosh(1.08, 200, 3000, .8), .14, 0);

T.write('assets/khoon1_sfx.wav');

// ---------- 3. the voice, levelled line by line (its takes differ by 9 dB): two thirds of the way to -16 dB ----------
{
  const b = readFileSync('assets/khoon1_vo.wav'); let o = 12, ch = 1, sr = 48000, d = 0, n = 0;
  while (o < b.length - 8) { const id = b.toString('ascii', o, o + 4), len = b.readUInt32LE(o + 4); if (id === 'fmt ') { ch = b.readUInt16LE(o + 10); sr = b.readUInt32LE(o + 12); if (b.readUInt16LE(o + 22) !== 16) throw new Error('16-bit voice expected'); } if (id === 'data') { d = o + 8; n = Math.min(len, b.length - d); break; } o += 8 + len + (len & 1); }
  const x = new Int16Array(b.buffer.slice(b.byteOffset + d, b.byteOffset + d + n - n % 2)), fr = x.length / ch, g = new Float32Array(fr).fill(1);
  const ls = Object.values(L); ls.forEach((l, i) => { const a = Math.floor(l.a * sr), e = Math.min(fr, Math.floor(l.end * sr)); let q = 0, c = 0; for (let k = a; k < e; k++) { q += (x[k * ch] / 32768) ** 2; c++; }
    const db = 10 * Math.log10(q / c + 1e-9), gain = 10 ** ((-18.5 - db) * .67 / 20), a1 = Math.max(0, a - .1 * sr), e1 = i + 1 < ls.length ? Math.floor(ls[i + 1].a * sr - .1 * sr) : fr; for (let k = Math.floor(a1); k < e1; k++) g[k] = gain; });
  for (let k = 0; k < fr; k++) for (let c = 0; c < ch; c++) x[k * ch + c] = Math.max(-32768, Math.min(32767, Math.round(x[k * ch + c] * g[k])));
  const out = Buffer.from(b); Buffer.from(x.buffer).copy(out, d); writeFileSync('assets/khoon1_vo_level.wav', out);
}

// ---------- 4. the mix ----------
const D = String(END);
const fc = `[0:a]volume=1.6,alimiter=limit=.85:level=0,apad=whole_dur=${D},asplit[v][vk];[1:a]volume=5.6,alimiter=limit=.8:level=0:attack=1:release=60[s];[2:a]volume=0.45[m0];[m0][vk]sidechaincompress=threshold=0.03:ratio=4:attack=40:release=450:makeup=1[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},alimiter=limit=.95:level=0[o]`;
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/khoon1_vo_level.wav', '-i', 'assets/khoon1_sfx.wav', '-i', 'assets/khoon1_score_cut.wav', '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_f32le', 'out/khoon1_premix.wav']);
// one fixed gain to -14 LUFS and a limiter (loudnorm's automatic gain would lift the silences this story needs)
const lufs = f => +spawnSync('ffmpeg', ['-i', f, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/I:\s+(-?[\d.]+) LUFS\s+Threshold/)[1];
let gain = -14 - lufs('out/khoon1_premix.wav');
for (let k = 0; k < 3; k++) { execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'out/khoon1_premix.wav', '-af', `volume=${gain}dB,alimiter=limit=.8:level=0:attack=3:release=80`, '-ar', '48000', 'assets/khoon1_mix.wav']); gain += -14 - lufs('assets/khoon1_mix.wav'); }
console.log('assets/khoon1_mix.wav', END, 's');
