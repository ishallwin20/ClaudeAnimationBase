// lothal_sfx.mjs: the sound of the Lothal reel. Times from the voice and the timeline (lothal_vo.js, lothal_tl.js), in step with blender/lothal.py.
//   1. the score: two Lyria takes in D minor (assets/lothal_score_1.mp3, _2.mp3) re-cut to the beats → assets/lothal_score_cut.wav
//   2. the SFX → assets/lothal_sfx.wav      3. the mix (-14 LUFS) → assets/lothal_mix.wav
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync, spawnSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, shimmer, note, seed, rnd, drum, wind, click, drone, thud, rumble, torrent } from './sfx.mjs';
const { VO, TL } = runInNewContext(readFileSync('src/scenes/lothal_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/lothal_tl.js', 'utf8') + '\n;({ VO, TL })');
const END = TL.END, D = END.toFixed(3), f3 = x => x.toFixed(3);

// ---------- 1. the score ----------  [take, from in the take, to, place at, fade in, fade out, gain]   (take 1 enters at 6.0, 12.1, 18.0, 30.1, 36.1 and, after a silence, 128.3 for good; take 2 strikes every 3 s: 0, 9, 15, 33, 45, 54, 75, 93; both are at 80 BPM, a bar is 3 s)
const seg_ = (k, hit, at, a, b, fi, fo, g = 1) => [k, hit - (at - a), hit + (b - at), a, fi, fo, g];      // the take's `hit` lands on reel time `at`, heard from a to b
const parts = [
  [2, 0, TL.DEAD - .02, 0, .005, .06, 1.1],                                         // the hook's hit on frame 0, thinning; it stops dead with the lamp
  seg_(2, 9.0, TL.S2 + .3, TL.S2 - .1, TL.S4 + .2, .1, .6, .9),                     // dread, then her bells
  seg_(1, 48.25, TL.S4, TL.S4 - .02, TL.S5 + .1, .02, .4, .9),                      // the question
  seg_(2, 75.0, TL.S5, TL.S5 - .02, TL.S7 + .1, .02, .25),                          // digging, the count
  seg_(1, 36.1, TL.S7, TL.S7 - .02, TL.LOTHAL - 1.15, .02, .5),                     // over the dry dock, up to a held breath
  seg_(1, 128.3, TL.LOTHAL, TL.LOTHAL - 1.2, TL.S9 + .25, .02, .5, 1.2),            // the water comes: everything
  seg_(2, 93.0, TL.S9B, TL.S9 - .2, TL.S10 + .1, .3, .3),                           // the doubt, the river
  seg_(1, 12.1, TL.S10, TL.S10 - .02, TL.S11 + .1, .02, .5),                        // the man, Dwarka, the plunge
  seg_(1, 100.0, TL.S11, TL.S11 - .1, TL.S12 + .3, .4, .7, .75),                    // night
  [1, 153.6 - (END - TL.S12), 154.2, TL.S12, .5, .4, 1.1]];                         // the ask, the last chord
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'assets/lothal_score_1.mp3', '-i', 'assets/lothal_score_2.mp3', '-filter_complex',
  [1, 2].map(n => { const k = parts.map((p, i) => [p[0], i]).filter(p => p[0] === n); return `[${n - 1}:a]aresample=48000,asplit=${k.length}${k.map(p => `[i${p[1]}]`).join('')};`; }).join('') + parts.map(([, a, b, at, fi, fo, g], i) =>
    `[i${i}]atrim=${f3(a)}:${f3(b)},asetpts=PTS-STARTPTS,volume=${g},afade=t=in:d=${fi},afade=t=out:st=${f3(b - a - fo)}:d=${fo},adelay=${Math.round(Math.max(0, at) * 1000)}:all=1[p${i}]`).join(';') +
  `;${parts.map((_, i) => `[p${i}]`).join('')}amix=inputs=${parts.length}:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D}[o]`, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/lothal_score_cut.wav']);

// ---------- 2. the SFX ----------  (tuned to D minor, the key of the score)
const T = track(END); seed(78);
const templeBell = (m, amp = 1, len = 4) => bell(note(m), len, { partials: [[1, 1], [2.02, .6], [2.76, .45], [4.1, .3], [5.4, .18]], k: 1.1, amp });
const boom = (amp = 1, len = 2.4) => mixb(tone(len, t => 50 * Math.exp(-t * .9) + 24, { e: env.pluck(1.4), amp }), noise(1.2, { lp: 380, hp: 25, brown: true, e: env.pluck(3), amp: amp * .8 }));
const pop = (amp = 1, f = 1) => mixb(click(amp), tone(.07, t => f * (500 + 2600 * t / .07), { e: env.pluck(40), amp: amp * .7 }));
const surf = (d, amp = 1, f = 1, fi = .3, fo = .5) => noise(d, { lp: t => (900 + 500 * Math.sin(t * 1.9 * f) * Math.sin(t * .83 * f)) * f, hp: 70, brown: false, e: env.swell(fi, fo), amp });
const crash = (amp = 1, d = 2) => mixb(noise(d, { lp: t => 5200 * Math.exp(-t * 1.1) + 500, hp: 160, e: env.pluck(2.0), amp }), noise(d, { lp: 320, hp: 30, brown: true, e: env.pluck(2.2), amp }));
const bird = (amp = 1) => { const f0 = 1500 + rnd() * 500; return tone(.34, t => f0 * (1 + .25 * Math.sin(t * 9)) * (1 - t * .5), { type: 'tri', e: env.hann(), amp }); };
const bubble = (amp = 1) => { const f = 260 + rnd() * 520; return tone(.08 + rnd() * .06, t => f * (1 + 7 * t), { e: env.hann(), amp }); };
const dig = (amp = 1) => mixb(noise(.26, { lp: 2600, hp: 260, e: env.pluck(14), amp }), thud(.7 * amp));                    // a spade going in
const clay = (amp = 1) => mixb(click(.6 * amp), tone(.06, 640 + rnd() * 500, { e: env.pluck(48), amp: .5 * amp }));        // clay on clay
const creak = (d, f, amp = 1) => tone(d, t => f + 40 * Math.sin(t * 23) + 60 * t, { type: 'saw', e: env.swell(.1, .3), amp });
// 1 dusk on the mound; the stones are gone; the lamp goes out
T.at(0, mixb(boom(1.1, 3), templeBell(50, .6)), .20, 0); T.at(0, wind(TL.S2, 2, .5), .055, 0); T.at(.5, templeBell(74, .5, 3), .030, .4); T.at(TL.DAYS - .16, mixb(whoosh(.35, 2200, 200, 1), boom(.8, 2)), .15, 0);
T.at(TL.DEAD - .85, creak(.5, 210, .5), .030, -.4); T.at(TL.DEAD - .06, mixb(boom(1.3, 3), thud(1.2), noise(.5, { lp: 1800, hp: 120, e: env.pluck(7), amp: .8 })), .26, 0); T.at(TL.DEAD + .02, noise(.5, { lp: 5200, hp: 900, e: env.pluck(8), amp: 1 }), .045, .2);
// 2 dropped tools, a dry flash of lightning
T.at(TL.S2, wind(TL.S3 - TL.S2, 2, .6), .070, 0); T.at(TL.STOPPED - .1, mixb(thud(1), tone(.7, 1240, { e: env.pluck(6), amp: .35 }), tone(.6, 1873, { e: env.pluck(8), amp: .2 })), .10, .4); T.at(TL.ANGRY - .08, mixb(crash(.5, 1.1), rumble(1.6, 1.2)), .20, -.2);
// 3 her bells; for a moment, the sea
[.1, 1.5, 2.6].forEach((d, i) => T.at(TL.S3 + d, templeBell([69, 74, 77][i], .7, 3.2), .055, [-.3, .3, 0][i])); T.at(TL.SEA - .7, surf(1.8, 1, 1.2, .6, .6), .120, 0); T.at(TL.SEA - .04, mixb(templeBell(62, .9), shimmer(1.2, [74, 77, 81, 86].map(note), .5, .07)), .085, 0);
// 4 up into the sky; the line to the sea
T.at(TL.S4 - .06, whoosh(1.1, 300, 3400, 1), .115, 0); T.at(TL.S4 + .9, thud(.8), .08, 0); for (let i = 0; i < 14; i++) T.at(TL.THIRTY - .5 + i * .055, tone(.05, 1174 * (1 + .02 * i), { e: env.pluck(50), amp: .7 }), .024, -.4 + i * .06); T.at(TL.THIRTY + .3, mixb(pop(.8), surf(1.4, 1, 1, .2, .8)), .070, .5); T.at(TL.HERE - .05, mixb(boom(.9, 2), templeBell(62, .5)), .13, 0);
// 5 she is carried off; the spades
T.at(TL.S5, wind(TL.S6 - TL.S5, 2, .3), .035, 0); T.at(TL.HOME - .7, mixb(templeBell(74, .7, 3), shimmer(1.4, [69, 74, 77, 81].map(note), .6, .08)), .075, .3); for (let t = TL.DUG - .1, i = 0; t < TL.SITTING + .1; t += .17, i++) T.at(t, dig(.9), .075, i % 2 ? .35 : -.35); T.at(TL.DUG - .1, rumble(1.5, .8), .080, 0); T.at(TL.SITTING + .05, mixb(boom(1, 2.4), shimmer(1.2, [74, 81, 86].map(note), .4, .06)), .16, 0);
// 6 fifty, one by one
for (let i = 0; i < 50; i++) { const u = Math.pow(i / 49, 1.25); T.at(TL.FIFTY - .05 + (TL.HOURS + .15 - TL.FIFTY) * u, clay(.8), .038, rnd() * 1.2 - .6); } T.at(TL.HOURS + .15, mixb(templeBell(69, .7, 2.6), thud(1)), .090, 0); T.at(TL.PRESSED - .75, whoosh(.8, 200, 1600, .8), .060, 0); T.at(TL.PRESSED, mixb(thud(1.2), noise(.3, { lp: 900, hp: 80, e: env.pluck(12), amp: .7 })), .15, 0); T.at(TL.CARGO, boom(.8, 2), .12, 0);
// 7 over the edge; the long dry dock
T.at(TL.S7, wind(TL.LOTHAL - TL.S7 - 1, 2, .5), .060, 0); T.at(TL.S7B - .1, whoosh(1.5, 120, 1500, 1), .095, 0); T.at(TL.DOCK - .05, mixb(boom(1, 2.6), drum(60, .8, .6)), .16, 0); for (let i = 0; i < 16; i++) T.at(TL.DOCK + i * .035, click(.6), .030, -.5 + i * .06);
// 8 the water; the town; the ships
T.at(TL.LOTHAL - 1.0, mixb(whoosh(1.0, 60, 1800, 1), rumble(1.0, 1)), .13, 0); T.at(TL.LOTHAL - .1, mixb(boom(1.3, 3.4), crash(1, 2.4)), .22, 0); T.at(TL.LOTHAL - .2, torrent(2.6, 1), .12, 0); T.at(TL.LOTHAL + .3, surf(TL.S9 - TL.LOTHAL - .2, 1, .9, .5, .5), .070, 0);
for (let i = 0; i < 26; i++) T.at(TL.LOTHAL + .15 + i * .085, mixb(thud(.6), noise(.12, { lp: 1600, hp: 200, e: env.pluck(18), amp: .6 })), .050, (rnd() * 2 - 1) * .8); [0, .8, 1.9, 2.8].forEach((d, i) => T.at(TL.SHIPS - .3 + d, creak(.6, 120 + 30 * i, .5), .022, i % 2 ? .5 : -.5)); T.at(TL.SHIPS - .1, mixb(templeBell(62, .9), templeBell(74, .6)), .085, 0); [.7, 1.5, 2.1, 2.7].forEach((d, i) => T.at(TL.SHIPS + d - .6, bird(.9), .022, i % 2 ? .6 : -.6));
// 9 the basin today; the river
T.at(TL.S9 - .05, whoosh(.4, 2600, 260, .9), .070, 0); T.at(TL.S9, wind(TL.S9B - TL.S9, 2, .4), .045, 0); T.at(TL.TANK - .04, mixb(thud(1), drum(66, .6, .4)), .10, 0); T.at(TL.S9B - .05, whoosh(.7, 200, 2800, 1), .095, 0); T.at(TL.RIVER - .75, surf(TL.S10 - TL.RIVER + .7, 1, 1.3, .5, .4), .105, 0); T.at(TL.RIGHT + .3, mixb(templeBell(74, .8, 3), shimmer(1.2, [74, 77, 81, 86].map(note), .5, .06), boom(.6, 2)), .11, 0);
// 10 the man; the other temple; down
T.at(TL.S10 - .03, mixb(thud(1.1), boom(.7, 2)), .13, 0); T.at(TL.S10B - .03, mixb(boom(.9, 2.6), templeBell(50, 1), templeBell(69, .6)), .15, 0); [1.0, 2.1].forEach((d, i) => T.at(TL.S10B + d, templeBell([74, 77][i], .5, 2.6), .042, i ? .5 : -.5));
T.at(TL.S10C - .05, mixb(crash(.9, 1.8), boom(1, 2.6), whoosh(.6, 1800, 120, 1)), .18, 0); T.at(TL.S10C, noise(TL.S11 - TL.S10C, { lp: 240, hp: 30, brown: true, e: env.swell(.1, .3), amp: 1 }), .080, 0); for (let i = 0; i < 34; i++) T.at(TL.S10C + .1 + i * .06 + rnd() * .05, bubble(.8), .036, rnd() * 1.2 - .6);
// 11 night: the sea and the ships go; crickets, her lamp
T.at(TL.S11, surf(TL.GONE2 - TL.S11 + .8, .9, .6, .4, 1.0), .060, 0); for (let t = TL.S11 + .3; t < TL.S12; t += .42) T.at(t, tone(.16, 4300, { e: env.hann(), amp: 1 }), .006, .7); T.at(TL.GONE1 - .5, whoosh(1.1, 2400, 200, .8), .060, .3); T.at(TL.GONE2 - .4, whoosh(1.2, 1500, 90, 1), .080, 0); T.at(TL.SHE - .08, mixb(templeBell(74, 1, 4), templeBell(62, .7), noise(.5, { lp: 1500, hp: 200, e: env.swell(.1, .3), amp: .4 })), .125, 0);
// 12 dawn, the ask
T.at(TL.S12, wind(TL.END - TL.S12, 2, .3), .030, 0); [.4, 1.6, 2.9, 4.1].forEach((d, i) => T.at(TL.S12 + d, bird(.9), .020, i % 2 ? .6 : -.6)); T.at(TL.YOUR - .05, mixb(drum(80, .7, .4), templeBell(69, .6, 2)), .085, 0); T.at(TL.NAME - .55, pop(.9), .080, 0); T.at(TL.NAME - .04, mixb(templeBell(62, .9), templeBell(74, .8, 3), shimmer(1.5, [74, 77, 81, 86, 89].map(note), .6, .07)), .12, 0);
T.write('assets/lothal_sfx.wav');

// ---------- 3. the mix ----------  a fixed gain into a limiter, not loudnorm's moving one: the hush at the door and the temple keep their distance
const mix = tail => ['-i', 'assets/lothal_vo.wav', '-i', 'assets/lothal_sfx.wav', '-i', 'assets/lothal_score_cut.wav', '-filter_complex',
  `[0:a]volume=1.2,apad=whole_dur=${D},asplit=2[v][vk];[1:a]volume=2.0[s];[2:a]volume='if(between(t,${f3(TL.LOTHAL - .2)},${f3(TL.S9)}),0.72,if(gte(t,${f3(TL.S12)}),0.66,0.56))':eval=frame[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=420[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,atrim=0:${D}${tail}[o]`, '-map', '[o]'];
const probe = a => { const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...a, '-f', 'null', '-'], { encoding: 'utf8' }).stderr; return +r.match(/I:\s+(-?[\d.]+) LUFS\s+Threshold[\s\S]*$/)[1]; };
let g = 0; for (let k = 0; k < 3; k++) g += -14 - probe(mix(`,volume=${g.toFixed(2)}dB,alimiter=limit=0.82:attack=4:release=80:level=false,ebur128`));      // the limiter takes some back: settle in three steps
execFileSync('ffmpeg', ['-y', '-v', 'error', ...mix(`,volume=${g.toFixed(2)}dB,alimiter=limit=0.82:attack=4:release=80:level=false,aresample=48000`), '-ar', '48000', '-ac', '2', 'assets/lothal_mix.wav']);
console.log('assets/lothal_mix.wav', D, 's, gain', g.toFixed(2), 'dB');
