// ulte2_sfx.mjs: the sound of the 2nd cut of "उल्टे पैर" (src/scenes/ulte2.js, 48.5 s). Times from src/scenes/ulte2_vo.js
// and the shot list in blender/ulte2.py. The score is Lyria take 1 of the first cut, re-edited to the new beats (EDIT).
//   → assets/ulte2_score_cut.wav, assets/ulte2_sfx.wav, assets/ulte2_mix.wav (-14 LUFS)
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, note, seed, chime, thud, rnd, drum, wind, drone, click, fire, heart, crunch, slide } from './sfx.mjs';

const { VO } = runInNewContext(readFileSync('src/scenes/ulte2_vo.js', 'utf8') + '\n;({ VO })');
const L = VO.lines, END = 48.5, TAU = Math.PI * 2, rr = (a, b) => a + (b - a) * rnd();
const capAt = re => VO.caps.find(k => re.test(k.text));

// ---------- 1. the score: pieces of take 1 [reel start, reel end, source start, gain] ----------
const EDIT = [
  [0, 6.9, 13.4, 1], [6.9, 9.5, 44, 1.2],          // the hit on frame 0; near silence for the knocks and her voice
  [9.6, 13.3, 20.05, 1], [13.34, 18.9, 25.05, 1], // the grab; the wide shot
  [18.9, 26.5, 32.2, 1],                          // the build, then a second of nothing
  [27.7, 29.7, 53.35, 1.1], [29.75, 38, 60.05, .9],  // the reveal; her lament
  [38.05, 44.4, 71.25, 1], [44.42, 48.2, 80.05, 1]];
{
  const X = .25, fc = EDIT.map(([a, b, src, g], i) => `[0:a]atrim=${src}:${src + b - a + X},asetpts=PTS-STARTPTS,afade=t=in:d=${i ? .12 : .01},afade=t=out:st=${b - a}:d=${X},volume=${g},adelay=${Math.round(a * 1000)}|${Math.round(a * 1000)}[p${i}]`).join(';')
    + ';' + EDIT.map((_, i) => `[p${i}]`).join('') + `amix=inputs=${EDIT.length}:normalize=0,apad=whole_dur=${END},atrim=0:${END},afade=t=out:st=${END - .5}:d=0.5[o]`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/ulte_score_1.mp3', '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/ulte2_score_cut.wav']);
}

// ---------- 2. the SFX ----------
const T = track(END);
seed(2112);
const lp1 = (b, fc) => { const a = 1 - Math.exp(-TAU * fc / 48000); let l = 0; for (let i = 0; i < b.length; i++) { l += a * (b[i] - l); b[i] = l; } return b; };
const add = (o, b, t) => { const s = Math.floor(t * 48000); for (let j = 0; j < b.length && s + j < o.length; j++) o[s + j] += b[j]; return o; };
const sub = (amp = 1, dur = 2.5) => mixb(tone(dur, t => 28 + 30 * Math.exp(-t * 2.4), { e: (t) => Math.min(1, t / .006) * Math.exp(-t * 1.5), amp }), lp1(noise(dur * .6, { e: env.pluck(2.4), amp: amp * .4 }), 220));
// a fist on a plank door: a woody thump, the boards' rattle, the chain shivering
const knock = (amp = 1) => mixb(tone(.22, t => 150 * Math.exp(-t * 14) + 70, { e: env.pluck(16), amp }), lp1(noise(.12, { e: env.pluck(30), amp: amp * .9 }), 900),
  bell(rr(380, 430), .25, { partials: [[1, 1], [2.4, .4], [4.1, .2]], k: 22, amp: amp * .35 }), noise(.35, { hp: 2500, lp: 7000, e: env.pluck(9), amp: amp * .08 }));
// crickets: little chirp trains, two layers
const crickets = (dur, amp = 1) => { const o = new Float32Array(Math.ceil(dur * 48000)); for (let t = .2; t < dur - .3; t += rr(.35, .9)) { const f = rr(4300, 4900), n = 3 + Math.floor(rnd() * 3);
  for (let k = 0; k < n; k++) add(o, tone(.03, f, { e: env.hann(), amp: amp * rr(.4, 1) }), t + k * .045); } return o; };
// a dog far off: a sad howl
const howl = (amp = 1) => mixb(tone(2.6, t => 520 + 90 * Math.sin(Math.min(1, t / 2.6) * Math.PI) - 140 * Math.max(0, t - 1.9), { type: 'tri', e: env.swell(.35, .8), fm: t => .006 * Math.sin(t * TAU * 5), amp }),
  tone(2.6, t => 1040 + 180 * Math.sin(Math.min(1, t / 2.6) * Math.PI), { e: env.swell(.4, .8), amp: amp * .15 }));
// iron sliding through a staple: a gritty scrape with a rough pitch, then a tick
const scrape = (dur, amp = 1) => { const n = noise(dur, { hp: 1800, lp: 6500, e: env.swell(.03, .08), amp }); let g = 1; for (let i = 0; i < n.length; i++) { if (i % 200 === 0) g = .4 + rnd() * .6; n[i] *= g; }
  return mixb(n, tone(dur, t => 900 + 300 * Math.sin(t * 23), { type: 'saw', e: env.swell(.03, .08), amp: amp * .05 })); };
const metal = (amp = 1) => mixb(bell(rr(1700, 2100), .6, { partials: [[1, 1], [2.7, .5], [5.1, .25]], k: 8, amp }), click(amp * .7));
// a wooden door creaking open: a slow, rough, stuttering low tone
const creak = (dur, amp = 1) => { const o = tone(dur, t => 160 + 90 * Math.sin(t * 2.1) + 40 * Math.sin(t * 7), { type: 'saw', e: env.swell(.1, .3), amp });
  let g = 1; for (let i = 0; i < o.length; i++) { if (i % 330 === 0) g = rnd() < .55 ? 1 : .2; o[i] *= g; } return lp1(o, 1600); };
// a sting: a cluster of detuned strings and a sub
const sting = (amp = 1) => mixb(sub(amp, 3), ...[0, 1, 6, 11].map(d => tone(2.4, note(57 + d) * (1 + rr(-.004, .004)), { type: 'saw', e: (t) => Math.min(1, t / .02) * Math.exp(-t * 1.4), amp: amp * .12 })),
  noise(1.2, { hp: 3000, lp: 9000, e: env.pluck(4), amp: amp * .2 }));
const whisperBed = (dur, amp = 1) => noise(dur, { hp: 1800, lp: 6500, e: (t, D) => Math.min(1, t / .4) * Math.min(1, (D - t) / .4) * (.5 + .5 * Math.sin(t * 9) ** 2), amp });


T.at(0, crickets(END, .5), .045, .3); T.at(0, wind(END, 0, 2), .045, 0); T.at(0, mixb(drone(END, note(33), .3)), .05, 0);
for (const [a, b] of [[4.3, 13.4], [15.1, 29.8], [35, 48.5]]) T.at(a, fire(b - a, .2, .2), .025, .2);
// 0: her face is already there: a hit on frame 0; the neck cracks as her head cocks
T.at(0, mixb(sting(1)), .22, 0);
for (const t of [.88, .95, 1.01, 1.1]) T.at(t, mixb(crunch(.5), click(.9)), .16, .1);
// down to the feet: payal, then the word
const jingle = () => mixb(...[0, .05, .09].map(d => { const b = bell(rr(5200, 6400), .5, { partials: [[1, 1], [1.5, .4]], k: 9, amp: .4 }); const o = new Float32Array(b.length + 6000); return add(o, b, d); }));
T.at(1.8, whoosh(.9, 1800, 300, .5), .1, 0); T.at(2.75, jingle(), .1, 0); T.at(3.7, jingle(), .07, .2);
T.at(capAt(/उल्टे\*? थे/).at[0] - .05, mixb(sub(1, 2.5)), .22, 0);
// the photo: a temple-bell of mourning
T.at(4.33, bell(note(57), 3.5, { partials: [[1, 1], [2.02, .5], [2.76, .35]], k: 1.2, amp: .6 }), .12, 0);
T.at(5.9, noise(.35, { hp: 1500, lp: 6000, e: env.swell(.2, .1), amp: .5 }), .07, 0);
// three fast knocks
[7.05, 7.25, 7.45].forEach((t, i) => T.at(t - .01, knock(1.3 - i * .05), .5, -.05));
T.at(7.65, mixb(whoosh(.8, 300, 1500, .6), sub(.5, 2)), .1, 0); T.at(8.7, sting(.4), .08, .2);
// the grab
T.at(9.62, mixb(sting(.7), noise(.25, { hp: 1500, lp: 6000, e: env.pluck(10), amp: .5 })), .15, 0);
// "chudail": the wide shot, her neck again
T.at(13.36, mixb(sting(.8), wind(2, 3, 1)), .17, 0); for (const t of [14.35, 14.43, 14.52]) T.at(t, mixb(crunch(.5), click(.9)), .13, .1);
T.at(15.1, whisperBed(3.8, .6), .03, .1);
T.at(capAt(/उतारने/).at[0] - .05, sub(.6, 2), .1, 0);
T.at(19.0, mixb(...[76, 79, 83].map((m, i) => { const b = chime(note(m), .3, 2); const o = new Float32Array(b.length + 48000); return add(o, b, i * .35); })), .05, 0);
// the knot, the grip, heartbeats speeding into the reveal
T.at(23.9, noise(1.3, { hp: 1200, lp: 5000, e: env.swell(.05, .2), amp: .55 }), .08, .2);
T.at(25.3, mixb(thud(.8), noise(.18, { hp: 1000, lp: 5000, e: env.pluck(14), amp: .5 })), .18, 0);
for (let t = 20, d = .95; t < 27.4; t += d, d = Math.max(.34, d * .93)) T.at(t, heart(1), .14, 0);
T.at(27.72, sting(1.3), .32, 0);
// her grief, Dadi's
T.at(29.75, wind(5.5, 2, 1.5), .07, -.2); T.at(34.0, sting(.5), .1, 0);
// the bolt, the door, her shape
T.at(38.4, scrape(.55, 1), .18, .3); T.at(38.95, metal(.6), .12, .3); T.at(39.15, scrape(.3, .8), .16, .3); T.at(39.42, mixb(metal(1), thud(.4)), .2, .3);
T.at(39.75, creak(1.1, .9), .17, -.1); T.at(39.8, mixb(whoosh(1.4, 200, 2400, .6), wind(2.5, 4, .8)), .1, 0);
T.at(40.2, sting(1.1), .24, 0); for (const t of [40.74, 40.82, 40.92]) T.at(t, mixb(crunch(.5), click(.9)), .13, 0);
for (let t = 41.5; t < 44.4; t += .95) T.at(t, heart(.9), .13, 0);
T.at(L.follow.a - .06, mixb(drum(52, .7, .6), sub(.6, 2)), .14, 0);
// his eyes: the swell runs into the loop's first hit
T.at(46.6, mixb(whoosh(1.9, 200, 3500, .7), tone(1.9, note(95), { e: env.swell(1.7, .05), amp: .12 })), .14, 0);

T.write('assets/ulte2_sfx.wav');

// ---------- 3. the mix ----------
const D = String(END), G = '0.5';
const fc = `[0:a]volume=1.25,apad=whole_dur=${D},asplit[v][vk];[1:a]volume=0.9[s];[2:a]volume=${G}[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=450:makeup=1[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`;
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/ulte2_vo.wav', '-i', 'assets/ulte2_sfx.wav', '-i', 'assets/ulte2_score_cut.wav', '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/ulte2_mix.wav']);
console.log('assets/ulte2_mix.wav', END, 's');
