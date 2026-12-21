// ulte_sfx.mjs: the sound of "उल्टे पैर" (reel/chudail-ulte-pair, src/scenes/ulte.js). Times from the voice
// (src/scenes/ulte_vo.js) and the shot list in blender/ulte.py.
//   1. the score: a Lyria take (assets/ulte_score_<n>.mp3, --take=n, default 1) with a hush after the reveal → assets/ulte_score_cut.wav
//   2. the SFX: the night (crickets, wind, a far dog), the diya, three knocks, the latch, the door, heartbeats, stings → assets/ulte_sfx.wav
//   3. the mix: the voice over the SFX and the score (ducked under the voice), -14 LUFS → assets/ulte_mix.wav
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, note, seed, chime, thud, rnd, drum, wind, drone, click, fire, heart, crunch, slide } from './sfx.mjs';

const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const { VO } = runInNewContext(readFileSync('src/scenes/ulte_vo.js', 'utf8') + '\n;({ VO })');
const L = VO.lines, END = 96, TAU = Math.PI * 2, rr = (a, b) => a + (b - a) * rnd();
const capAt = re => VO.caps.find(k => re.test(k.text));

// ---------- 1. the score ----------
const take = args.take || 1, SRC = `assets/ulte_score_${take}.mp3`;
if (existsSync(SRC)) {
  const dip = (a, b, k) => `between(t,${a},${b})*${k}`;
  const vol = `volume='1-${dip(52.8, 55.2, .6)}-${dip(60.85, 62.7, .95)}-${dip(7.6, 9.6, .5)}':eval=frame`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', SRC, '-af', `atrim=0:${END},asetpts=PTS-STARTPTS,${vol},afade=t=out:st=${END - 1.5}:d=1.5,apad=whole_dur=${END}`, '-ar', '48000', '-ac', '2', 'assets/ulte_score_cut.wav']);
  console.log('assets/ulte_score_cut.wav from', SRC);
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

// the night under everything outside and, softer, inside
T.at(0, crickets(END, .5), .05, .3);
T.at(0, crickets(END, .5), .04, -.3);
T.at(0, wind(END, 0, 2), .045, 0);
T.at(0, mixb(drone(END, note(33), .3)), .05, 0);
// the diya: a soft flicker in the inside shots
for (const [a, b] of [[0, 9.6], [13.5, 19.9], [29.5, 31.8], [45.9, 63], [70, 78.3], [78.3, 96]]) T.at(a, fire(b - a, .2, .2), .025, .2);
// the hook: a low bell of grief
T.at(.05, mixb(sub(.5, 3), bell(note(45), 5, { partials: [[1, 1], [2.02, .5], [2.76, .35]], k: .8, amp: .6 })), .1, 0);
// three knocks, after "खटखटाया"
[8.05, 8.45, 8.85].forEach((t, i) => T.at(t - .01, knock(1.15 - i * .05), .42, -.05));
T.at(9.2, howl(.8), .035, .6);
// her voice outside: a cold breath under it
T.at(9.6, whoosh(1.2, 300, 1500, .6), .06, 0);
// the grab: a sharp intake, a sting
T.at(13.6, mixb(sting(.7), noise(.25, { hp: 1500, lp: 6000, e: env.pluck(10), amp: .5 })), .12, 0);
// heartbeats through the lore and the peek
for (let t = 20.2, k = 0; t < 37.8; t += 1.05 - k * .012, k++) T.at(t, heart(.9), .12, 0);
// the footprints: a soft squelch on each print as the camera passes
for (let i = 0; i < 4; i++) T.at(26.9 + i * .55, crunch(.35), .06, i % 2 ? .3 : -.3);
const ulte1 = capAt(/उल्टे\*? होते/); T.at(ulte1.at[0] - .05, mixb(sub(.8, 2.5), chime(note(82), .4, 2)), .13, 0);
// the peek: cloth on the floor, the slit of moonlight
T.at(29.6, noise(.8, { hp: 900, lp: 4000, e: env.hann(), amp: .5 }), .05, 0);
T.at(31.8, mixb(whoosh(1.4, 2000, 300, .5), tone(5, note(88), { e: env.swell(1, 1), amp: .08 })), .08, 0);
// the payal at her ankles: a tiny jingle
for (const t of [33.0, 35.2, 36.9]) T.at(t, mixb(...[0, .05, .09].map(d => { const b = bell(rr(5200, 6400), .5, { partials: [[1, 1], [1.5, .4]], k: 9, amp: .4 }); const o = new Float32Array(b.length + 6000); return add(o, b, d); })), .06, -.1);
// her whisper at the crack
T.at(38.2, whisperBed(7.4, .6), .03, .1);
T.at(capAt(/उतारने/).at[0] - .05, mixb(sub(.5, 2), whoosh(.8, 400, 3000, .4)), .08, 0);
// remember: a music-box shiver
T.at(46.2, mixb(...[76, 79, 83].map((m, i) => { const b = chime(note(m), .3, 2); const o = new Float32Array(b.length + 48000); return add(o, b, i * .35); })), .05, 0);
// untying: cord through the fingers
T.at(55.4, noise(1.5, { hp: 1200, lp: 5000, e: env.swell(.05, .2), amp: .55 }), .07, .2);
// Dadi grabs his wrist
T.at(57.2, mixb(thud(.6), noise(.18, { hp: 1000, lp: 5000, e: env.pluck(14), amp: .5 })), .12, 0);
// the diya comes down: the flame's breath
T.at(58.3, whoosh(1.2, 300, 1100, .4), .06, 0);
// heartbeats speeding into the reveal
for (let t = 55.3, d = .8; t < 60.7; t += d, d = Math.max(.32, d * .9)) T.at(t, heart(1), .13, 0);
// the reveal: a sting, then nothing
const ulte2 = capAt(/उल्टे\*? थे/); T.at(ulte2.at[0] - .06, sting(1.2), .26, 0);
// her lament: the wind rises
T.at(63.0, wind(7, 2, 1.5), .06, -.2);
// the latch: it starts, stops, gives; the door creaks in
T.at(75.1, scrape(.75, 1), .16, .3); T.at(75.95, metal(.6), .1, .3); T.at(76.2, scrape(.35, .8), .14, .3); T.at(76.58, mixb(metal(1), thud(.4)), .16, .3);
T.at(77.0, creak(1.4, .9), .14, -.1);
T.at(77.1, mixb(whoosh(1.8, 200, 2400, .6), wind(3, 4, .8)), .09, 0);
T.at(78.3, howl(1), .03, -.6);
// the two hands: slow heartbeats
for (let t = 78.4; t < 86; t += 1.2) T.at(t, heart(.8), .11, 0);
T.at(capAt(/पकड़ूँ/).at[0] - .05, mixb(sub(.6, 2), chime(note(70), .35, 2)), .1, 0);
// follow: a hit
T.at(L.follow.a - .08, mixb(sting(.6), drum(52, .7, .6)), .14, 0);
// the end: his eyes catch the pale light
T.at(92.6, mixb(whoosh(1.0, 300, 2500, .4), tone(3.4, note(95), { e: env.swell(.8, 1.5), amp: .12 })), .07, 0);
T.at(93.55, mixb(sub(1, 3), sting(.7)), .2, 0);

T.write('assets/ulte_sfx.wav');
console.log('assets/ulte_sfx.wav', END, 's');

// ---------- 3. the mix ----------
const D = String(END), score = existsSync('assets/ulte_score_cut.wav') && !args.noscore ? 'assets/ulte_score_cut.wav' : null;
const inputs = ['-i', 'assets/ulte_vo.wav', '-i', 'assets/ulte_sfx.wav', ...(score ? ['-i', score] : [])];
const fc = score
  ? `[0:a]volume=1.2,apad=whole_dur=${D},asplit[v][vk];[1:a]volume=0.9[s];[2:a]volume=0.6[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=450:makeup=1[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`
  : `[1:a]volume=0.95[s];[0:a]apad=whole_dur=${D}[v];[v][s]amix=inputs=2:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`;
execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/ulte_mix.wav']);
console.log('assets/ulte_mix.wav', score ? '(with the score)' : '(voice + SFX)');
