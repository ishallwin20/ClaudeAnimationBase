// ulte3_sfx.mjs: the sound of "उल्टे पैर · भाग 2" (src/scenes/ulte3.js, 84.5 s). Times from src/scenes/ulte3_vo.js and the shots in
// blender/ulte3.py. The score is Lyria take 1 (tools/ulte3_score.txt), which already follows the story, plus its own coda under the morning.
//   → assets/ulte3_score_cut.wav, assets/ulte3_sfx.wav, assets/ulte3_mix.wav (-14 LUFS)
import { readFileSync, writeFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync, spawnSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, note, seed, chime, thud, rnd, wind, drone, click, fire, heart, crunch, chirp, clang } from './sfx.mjs';

const { VO } = runInNewContext(readFileSync('src/scenes/ulte3_vo.js', 'utf8') + '\n;({ VO })');
const L = VO.lines, END = 84.5, TAU = Math.PI * 2, rr = (a, b) => a + (b - a) * rnd();

// ---------- 1. the score [reel start, reel end, source start, gain, fade in, fade out] ----------
const EDIT = [[0, 28.55, 0, .95, .01, .25], [28.9, 57.9, 28.9, 1.15, .3, .25], [59.75, 69.3, 59.75, 1.0, .5, 1.6], [68.3, 77.3, 108.2, 1.0, 1.2, .5], [77.6, 84.5, 14.2, 1.0, .5, .12]];
{
  const X = .25, fc = EDIT.map(([a, b, src, g, i0, o0], i) => `[0:a]atrim=${src}:${src + b - a + X},asetpts=PTS-STARTPTS,afade=t=in:d=${i0},afade=t=out:st=${b - a + X - o0}:d=${o0},volume=${g},adelay=${Math.round(a * 1000)}|${Math.round(a * 1000)}[p${i}]`).join(';')
    + ';' + EDIT.map((_, i) => `[p${i}]`).join('') + `amix=inputs=${EDIT.length}:normalize=0,apad=whole_dur=${END},atrim=0:${END}[o]`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/ulte3_score_1.mp3', '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/ulte3_score_cut.wav']);
}

// ---------- 2. the SFX ----------
const T = track(END);
seed(2312);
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
const crack = (amp = 1) => mixb(...Array.from({ length: 9 }, (_, i) => { const b = mixb(crunch(amp * rr(.5, 1)), click(amp * rr(.4, 1)), tone(.05, rr(180, 420), { type: 'tri', e: env.pluck(50), amp: amp * .5 })); return add(new Float32Array(b.length + 24000), b, i * .034 + rr(0, .02)); }));
const cloth = (dur = .4, amp = 1) => noise(dur, { hp: 900, lp: 4200, e: env.swell(dur * .3, dur * .5), amp });
const step = (amp = 1) => mixb(noise(.16, { hp: 300, lp: 2600, e: env.pluck(20), amp: amp * .7 }), tone(.12, t => 95 * Math.exp(-t * 9) + 45, { e: env.pluck(24), amp }));
// a breath: in, or out
const breath = (dur, out, amp = 1) => noise(dur, { hp: 350, lp: t => out ? 2300 - 1100 * t / dur : 1200 + 1300 * t / dur, e: env.swell(dur * (out ? .15 : .7), dur * (out ? .8 : .25)), amp });
const laugh = (amp = 1, f = 430) => mixb(...[0, .14, .27, .39].map((d, i) => { const b = tone(.10, t => f * (1.15 - i * .05) * (1 + .12 * Math.sin(t * 40)), { type: 'tri', e: env.hann(), amp }); return add(new Float32Array(b.length + 24000), b, d); }), noise(.5, { hp: 900, lp: 3500, e: env.hann(), amp: amp * .12 }));
const bird = (amp = 1) => mixb(...[0, .12, .22, .42].map(d => add(new Float32Array(30000), chirp(amp * rr(.5, 1)), d)));

// the beds: night outside, the diya's fire inside, and day
for (const [a, b] of [[0, 12.2], [16.3, 21.3], [23.25, 69.3]]) T.at(a, crickets(b - a, .5), .075, .3);
T.at(0, wind(12.2, 0, .3), .08, 0); T.at(25.5, wind(43.8, 2, 1.5), .07, 0);
for (const [a, b] of [[2.5, 5.4], [16.3, 21.2], [23.3, 25.5], [30.4, 41.4], [48.5, 52.7], [59.85, 61.2]]) T.at(a, fire(b - a, .2, .2), .045, .2);
// 1: a hit on frame 0; her neck cracks as she lunges; bangles
T.at(0, sting(1.1), .24, 0); for (const t of [.95, 1.02, 1.1]) T.at(t, mixb(crunch(.5), click(.9)), .15, .1); T.at(1.12, mixb(whoosh(.5, 400, 2600, .7), sub(.8, 1.6)), .18, -.1); T.at(1.15, bangles(1), .12, -.2);
// 2-3: the grip; down to his feet; then hers
T.at(2.55, mixb(cloth(.25, .7), thud(.6)), .13, .1); T.at(4.0, breath(.5, false, .6), .06, 0); T.at(5.45, whoosh(.8, 1500, 350, .4), .07, 0); T.at(6.1, sub(.6, 2), .12, 0); T.at(7.72, mixb(jingle(1), sub(.7, 2.2)), .15, .1);
T.at(8.6, whoosh(.6, 300, 1400, .4), .06, 0); T.at(10.05, mixb(crunch(.4), click(.8)), .11, .1);
// 5: a bright day: birds, bat on ball, laughter; nobody hears him
T.at(12.2, mixb(noise(4.1, { hp: 400, lp: 2400, e: env.swell(.05, .1), amp: .12 })), .06, 0); for (const t of [12.35, 13.7, 14.9, 15.7]) T.at(t, bird(.6), .06, rr(-.5, .5));
T.at(12.72, whoosh(.45, 900, 2400, .4), .08, .2); T.at(13.2, mixb(click(1.2), tone(.10, 620, { type: 'tri', e: env.pluck(40), amp: .8 }), tone(.12, 260, { type: 'tri', e: env.pluck(26), amp: .7 })), .26, -.2);
T.at(13.4, laugh(.6, 460), .08, -.3); T.at(13.62, laugh(.55, 520), .07, .3); T.at(14.7, laugh(.6, 480), .08, .3); for (let i = 0; i < 8; i++) T.at(14.55 + i * .135, step(.5), .10, .7 - i * .19); T.at(15.3, tone(.8, note(52), { e: env.swell(.3, .4), amp: .3 }), .06, 0);
// 6-8: her hand on his hair; steel on the floor; morning flies
for (const t of [16.6, 17.6, 18.6]) T.at(t, cloth(.4, .4), .05, -.1);
T.at(19.62, mixb(clang(820, .5), clang(1230, .25), thud(.3)), .13, 0); T.at(20.75, cloth(.3, .4), .04, 0); T.at(21.3, whoosh(.35, 2600, 500, .4), .06, 0); T.at(21.45, bird(.7), .07, .4); T.at(22.1, noise(1.1, { hp: 180, lp: 700, e: (t, D) => .5 + .5 * Math.sin(t * TAU * 21), amp: .25 }), .03, .2);
// 9: the moon slides out; the pot's shadow; and the place where his should be. Then nothing.
T.at(25.9, mixb(whoosh(1.2, 250, 1500, .4), ...[84, 91, 96].map((m, i) => add(new Float32Array(170000), chime(note(m), .25, 2.2), i * .16))), .07, 0);
for (let t = 25.8, d = .86; t < 28.5; t += d, d *= .93) T.at(t, heart(1), .13, 0);
T.at(28.62, sting(.9), .24, 0); T.at(29.1, breath(.45, false, .8), .08, 0);
// 10-11: only breath
T.at(30.35, breath(.35, false, .5), .05, 0); T.at(33.75, breath(.5, true, .5), .045, 0); T.at(34.1, breath(.35, false, .5), .05, .1); T.at(37.55, breath(.8, true, .6), .055, .1);
T.at(35.95, sub(.55, 2.5), .12, 0);
// 13-14: the first night; the baby
T.at(43.45, mixb(whoosh(.5, 2600, 400, .4), wind(2.6, 3, .4)), .09, 0); T.at(44.0, bangles(.6), .06, -.3);
const cry = (amp = 1) => mixb(...[0, .42, .88].map((d, i) => { const b = tone(.34, t => 520 + 130 * Math.sin(Math.min(1, t / .34) * Math.PI), { type: 'saw', e: env.swell(.05, .15), fm: t => .02 * Math.sin(t * TAU * 9), amp }); return add(new Float32Array(b.length + 48000), lp1(lp1(b, 1700), 1700), d); }));
T.at(44.35, cry(.6), .055, .2);
// 15: ten years: rain, then stillness
T.at(48.45, mixb(noise(1.55, { hp: 700, lp: 7000, e: env.swell(.08, .2), amp: .5 }), noise(1.55, { lp: 420, e: env.swell(.08, .2), amp: .5 })), .10, -.3); T.at(49.9, whoosh(.5, 1800, 300, .5), .06, 0); T.at(51.2, whoosh(.5, 1800, 300, .5), .06, 0);
// 16: the latch
T.at(52.7, wind(2.2, 4, .4), .05, 0); T.at(53.35, scrape(.42, 1), .32, .2); T.at(53.95, scrape(.45, .9), .32, .2); T.at(54.38, mixb(metal(1), thud(.5)), .30, .2); T.at(54.45, creak(.5, .8), .16, 0);
// 17-18: she only looks; a silence; the ankles
for (let t = 55.6, d = .82; t < 57.9; t += d, d *= .95) T.at(t, heart(.9), .11, 0);
T.at(58.40, mixb(crack(1.3), sub(.9, 1.2)), .52, -.15); T.at(58.90, mixb(crack(1.5), sub(1.1, 2.4)), .46, .15); T.at(59.1, sting(.6), .15, 0);
// 19: her last breaths; the flame; the smoke
T.at(59.95, breath(.5, false, .8), .20, .1); T.at(60.45, breath(.65, true, .8), .20, .1); T.at(61.18, mixb(breath(.5, true, .7), noise(.12, { hp: 1500, lp: 6000, e: env.pluck(30), amp: .5 })), .20, -.2); T.at(61.3, tone(2.4, note(81), { e: env.swell(.8, 1.4), amp: .12 }), .05, 0);
// 20: both hands; the claw becomes a hand
T.at(65.45, mixb(cloth(.25, .6), thud(.25)), .09, -.1); T.at(65.9, mixb(...[76, 80, 83, 88, 92].map((m, i) => add(new Float32Array(180000), chime(note(m), .28, 2.4), i * .07))), .10, -.1); T.at(66.0, bangles(.9), .10, -.3);
// 21: they walk
for (let i = 0; i < 5; i++) { T.at(67.55 + i * .38, step(.45), .08, i % 2 ? .1 : -.1); T.at(67.6 + i * .38, jingle(.6), .06, .1); }
// 22-23: morning; the kids gasp; the door closes by itself; the bolt
T.at(69.2, mixb(noise(8.2, { hp: 500, lp: 2600, e: env.swell(.8, .5), amp: .10 })), .05, 0); for (const t of [69.6, 71.4, 73.3, 74.4]) T.at(t, bird(.6), .055, rr(-.5, .5)); T.at(70.5, breath(.35, false, .6), .05, .3);
T.at(72.05, whoosh(.7, 400, 1600, .3), .05, 0); T.at(74.85, creak(1.2, .9, 150), .26, 0); T.at(76.12, mixb(thud(1.2), sub(.8, 1.3)), .52, 0); T.at(76.45, scrape(.28, .8), .24, .1); T.at(76.72, metal(.9), .28, .1);
// 24: a year later: no birds, wind; somebody's anklet; her eyes; her neck; and the follow
T.at(77.45, wind(7, 5, .5), .11, 0); T.at(77.6, sub(.6, 2.2), .16, 0); T.at(79.5, whoosh(1.3, 250, 1100, .4), .09, 0); T.at(80.35, jingle(.9), .13, .15); T.at(80.8, jingle(.6), .09, .1); T.at(77.6, fire(6.9, .2, .2), .03, .2);
T.at(81.22, sting(1.2), .36, 0); T.at(81.1, breath(.4, false, .8), .12, 0); for (const t of [82.72, 82.8, 82.88, 82.97]) T.at(t, mixb(crunch(.6), click(1)), .26, .1); T.at(83.3, whoosh(1.2, 250, 3200, .7), .13, 0);

T.write('assets/ulte3_sfx.wav');

// ---------- 3. the voice, levelled line by line (its takes differ by 9 dB): two thirds of the way to -16 dB ----------
{
  const b = readFileSync('assets/ulte3_vo.wav'); let o = 12, ch = 1, sr = 48000, d = 0, n = 0;
  while (o < b.length - 8) { const id = b.toString('ascii', o, o + 4), len = b.readUInt32LE(o + 4); if (id === 'fmt ') { ch = b.readUInt16LE(o + 10); sr = b.readUInt32LE(o + 12); if (b.readUInt16LE(o + 22) !== 16) throw new Error('16-bit voice expected'); } if (id === 'data') { d = o + 8; n = Math.min(len, b.length - d); break; } o += 8 + len + (len & 1); }
  const x = new Int16Array(b.buffer.slice(b.byteOffset + d, b.byteOffset + d + n - n % 2)), fr = x.length / ch, g = new Float32Array(fr).fill(1);
  const ls = Object.values(L); ls.forEach((l, i) => { const a = Math.floor(l.a * sr), e = Math.min(fr, Math.floor(l.end * sr)); let q = 0, c = 0; for (let k = a; k < e; k++) { q += (x[k * ch] / 32768) ** 2; c++; }
    const db = 10 * Math.log10(q / c + 1e-9), gain = 10 ** ((-18.5 - db) * .67 / 20), a1 = Math.max(0, a - .1 * sr), e1 = i + 1 < ls.length ? Math.floor(ls[i + 1].a * sr - .1 * sr) : fr; for (let k = Math.floor(a1); k < e1; k++) g[k] = gain; });
  for (let k = 0; k < fr; k++) for (let c = 0; c < ch; c++) x[k * ch + c] = Math.max(-32768, Math.min(32767, Math.round(x[k * ch + c] * g[k])));
  const out = Buffer.from(b); Buffer.from(x.buffer).copy(out, d); writeFileSync('assets/ulte3_vo_level.wav', out);
}

// ---------- 4. the mix ----------
const D = String(END);
const fc = `[0:a]volume=1.6,alimiter=limit=.85:level=0,apad=whole_dur=${D},asplit[v][vk];[1:a]volume=2.1[s];[2:a]volume=0.45[m0];[m0][vk]sidechaincompress=threshold=0.03:ratio=4:attack=40:release=450:makeup=1[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},alimiter=limit=.95:level=0[o]`;
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/ulte3_vo_level.wav', '-i', 'assets/ulte3_sfx.wav', '-i', 'assets/ulte3_score_cut.wav', '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_f32le', 'out/ulte3_premix.wav']);
// one fixed gain to -14 LUFS and a limiter (loudnorm's automatic gain would lift the silences this story needs)
const lufs = f => +spawnSync('ffmpeg', ['-i', f, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/I:\s+(-?[\d.]+) LUFS\s+Threshold/)[1];
let gain = -14 - lufs('out/ulte3_premix.wav');
for (let k = 0; k < 3; k++) { execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'out/ulte3_premix.wav', '-af', `volume=${gain}dB,alimiter=limit=.8:level=0:attack=3:release=80`, '-ar', '48000', 'assets/ulte3_mix.wav']); gain += -14 - lufs('assets/ulte3_mix.wav'); }
console.log('assets/ulte3_mix.wav', END, 's');
