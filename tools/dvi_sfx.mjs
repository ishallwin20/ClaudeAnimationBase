// dvi_sfx.mjs: the sound of "The Ganesha you can never stand behind" (src/scenes/dvi.js) → assets/dvi_sfx.wav, then the
// mix with the voice (and the Lyria score, assets/dvi_score.mp3, when there is one) → assets/dvi_mix.wav. Times come
// from the voice and the timeline (src/scenes/dvi_vo.js + dvi_tl.js, loaded with vm), so they follow the picture.
// The arc: horror (a sub drone, a far detuned bell, a heartbeat that speeds up, a rising whine) → half a second of
// nothing → the stinger on TWO FACES (boom, slam, a ringing clang) → a dark ritual (om drone, a low pulse) → forgotten
// (wind, one soft bell) → wonder (a plink as each of the 32 lamps lights, a shimmer on 27) → colour (a rising shimmer
// as the paint sweeps up, chimes on each thing in his hands, a soft tabla pulse) → awe (an om swell, a boom on BEHIND)
// → the journey (a whoosh to the map, a ping on Mandsaur) → the festival (dhol and tasha, a conch on MORYA) → the card.
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, plink, click, shimmer, note, seed, chime, thud, rnd, drum, heart, om, conch, wind, drone, slide, clang } from './sfx.mjs';

const TL = runInNewContext(readFileSync('src/scenes/dvi_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/dvi_tl.js', 'utf8') + '\n;TL');
const T = track(TL.END);
seed(108);
const pop = (amp = 1, f = 1) => mixb(click(amp), tone(.07, t => f * (500 + 2600 * t / .07), { e: env.pluck(40), amp: amp * .7 }), noise(.05, { lp: 2500, hp: 300, e: env.pluck(60), amp: amp * .5 }));
const pad = (dur, ms, amp = 1) => mixb(...ms.map((m, i) => tone(dur, t => note(m) * (1 + .003 * Math.sin(t * 2 + i)), { type: 'tri', e: env.swell(.9, .9), amp: amp / ms.length })));
const templeBell = (f = 76, amp = 1, dur = 4) => bell(note(f), dur, { partials: [[1, 1], [2.02, .6], [2.76, .45], [4.1, .3], [5.4, .18]], k: 1.1, amp });
// a far, slightly out-of-tune bell: two bells a few cents apart beating
const badBell = (f = 62, amp = 1) => mixb(templeBell(f, amp * .6, 6), bell(note(f) * 1.018, 6, { partials: [[1, 1], [2.1, .5], [3.1, .3]], k: .9, amp: amp * .45 }));
// a reversed swell into a hit
const swellUp = (dur, amp = 1) => noise(dur, { hp: 300, lp: t => 800 + 9000 * (t / dur) ** 2, e: (t, D) => (t / D) ** 2.2, amp });
// the tabla: a ringing high "na" and a low "ge"
const na = (amp = 1) => mixb(tone(.25, t => 520 * (1 + .1 * Math.exp(-t * 40)), { e: env.pluck(14), amp }), tone(.2, 1040, { e: env.pluck(24), amp: amp * .3 }), noise(.03, { hp: 2000, e: env.pluck(120), amp: amp * .3 }));
const ge = (amp = 1) => tone(.45, t => 95 + 40 * Math.exp(-t * 5), { e: env.pluck(6), amp });
// dhol (a big two-skin barrel drum) and tasha (a sharp high snare-like kettle)
const dhol = (amp = 1) => mixb(drum(62, amp, .5), noise(.08, { lp: 1200, e: env.pluck(40), amp: amp * .35 }));
const tasha = (amp = 1) => mixb(noise(.07, { hp: 1800, lp: 9000, e: env.pluck(55), amp }), tone(.06, 900, { e: env.pluck(60), amp: amp * .4 }));

// ================= A · horror (fast: the stinger is ~4 s in; owner, 23 Nov: no silent start) =================
T.at(0, mixb(drum(36, 1, 1.6), thud(1), noise(.4, { lp: 700, e: env.pluck(7), amp: .6 })), .34, 0);   // a hit on frame 0
T.at(0, drone(TL.TWOF - .35, note(31), 1), .07, 0);                                    // a sub drone (B0, ~49 Hz)
T.at(0, wind(TL.TWOF, 0, 1.5), .05, -.3); T.at(0, wind(TL.TWOF, 2, 1.5), .05, .3);
T.at(.05, badBell(62, 1), .09, -.2);
T.at(TL.NEVER - .03, mixb(drum(42, .8, 1), clang(note(55), .3)), .14, 0);             // a knock on NEVER
// a heartbeat from the first second, speeding up to the hit; it stops half a second before
for (let t = .35, gap = .8; t < TL.TWOF - .55; t += gap, gap = Math.max(.34, gap * .86)) T.at(t, heart(1), .3, 0);
T.at(.3, slide(TL.TWOF - .65, 140, 420, .5), .03, 0);                                   // a whine rising under the creep
T.at(.3, tone(TL.TWOF - .65, t => note(43) * (1 + .006 * Math.sin(t * 5)), { type: 'saw', e: env.swell(1.5, .1), amp: .4 }), .025, 0);
T.at(TL.TWOF - 1.25, swellUp(1.2, 1), .09, 0);
// ================= B · the stinger =================
T.at(TL.TWOF - .03, mixb(drum(38, 1, 1.8), thud(1.2), noise(.5, { lp: 900, e: env.pluck(6), amp: .8 })), .42, 0);
T.at(TL.TWOF - .03, clang(note(50), .8), .12, 0);
T.at(TL.TWOF, mixb(tone(3, note(38), { e: env.swell(.01, 2.5), amp: .8 }), tone(3, note(45) * 1.01, { e: env.swell(.01, 2.5), amp: .5 })), .12, 0);
// ================= C · the name: the orbit, a bell, the ritual drone =================
T.at(TL.C0 - .1, whoosh(1.6, 200, 1800, 1), .08, 0);
T.at(TL.DVI - .15, templeBell(57, 1, 5), .13, 0);
T.at(TL.C0, om(TL.E0 - TL.C0 + .5, note(38), 1), .12, 0);
for (let t = TL.C0 + .4; t < TL.D0; t += 60 / 84 * 2) T.at(t, ge(.8), .1, 0);
// ================= D · forgotten =================
T.at(TL.D0, wind(TL.E0 - TL.D0 + 1, 1, 1.5), .08, 0);
T.at(TL.D0, om(TL.E0 - TL.D0 + .5, note(38), .8), .07, 0);
T.at(TL.SECRET - .05, mixb(tone(1.2, note(74), { e: env.swell(.02, 1), amp: .3 }), noise(.6, { hp: 3000, e: env.swell(.05, .5), amp: .3 })), .04, 0);
T.at(TL.FORGOT - .1, templeBell(69, .6, 5), .07, .2);
// ================= E · the 32 lamps =================
T.at(TL.E0, whoosh(1.2, 300, 2000, 1), .06, 0);
const PENTA = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86];
for (let i = 0; i < 32; i++) { const at = TL.MUDGALA - .2 + (TL.COLOUR + .2 - TL.MUDGALA + .2) * i / 32; T.at(at, plink(note(PENTA[i % 11]), .8), .11, Math.sin(i / 32 * Math.PI * 2) * .6); }
T.at(TL.N32 - .6, pad(TL.N27 - TL.N32 + 1.5, [62, 69, 74, 78], 1), .09, 0);
T.at(TL.N27 - .1, mixb(shimmer(1.4, [note(86), note(90), note(93), note(98)], .8, .06), chime(note(74), .7, 2.5)), .12, 0);
T.at(TL.N27 - .1, tone(2, note(50), { e: env.swell(.05, 1.6), amp: .6 }), .08, 0);
// ================= F · the colours and the hands =================
T.at(TL.F0, whoosh(1.0, 300, 1600, 1), .05, 0);
T.at(TL.SKIN - .1, shimmer(2.2, [note(74), note(78), note(81), note(86), note(90), note(93)], .7, .16), .1, 0);
T.at(TL.SKIN - .1, noise(1.6, { hp: 2000, lp: t => 3000 + 6000 * t / 1.6, e: env.swell(.3, .6), amp: .5 }), .04, 0);
T.at(TL.F0, pad(TL.G0 - TL.F0 + .5, [62, 69, 74, 78], 1), .09, 0);
for (let t = TL.SKIN, i = 0; t < TL.G0 - .3; t += 60 / 84 / 2, i++) { const s = i % 8; if (s === 0 || s === 5) T.at(t, ge(.7), .14, 0); if (s === 2 || s === 4 || s === 6 || s === 7) T.at(t, na(.6), .09, .15); }
T.at(TL.RED - .05, templeBell(69, .7, 3), .07, -.2);
T.at(TL.GEMS - .05, shimmer(1, [note(93), note(98), note(102)], .7, .05), .07, .2);
for (const [w, m, p] of [[TL.TUSK, 74, -.3], [TL.NOOSE, 78, .3], [TL.GOAD, 81, -.3], [TL.JEWELS, 86, .3]]) T.at(w - .05, chime(note(m), .8, 1.8), .08, p);
// ================= G · every direction =================
T.at(TL.G0, whoosh(1.4, 200, 1200, 1), .06, 0);
T.at(TL.G0, om(TL.H0 - TL.G0 + .5, note(38), 1), .14, 0);
T.at(TL.G0, pad(TL.H0 - TL.G0 + .5, [50, 57, 62, 66], 1.2), .07, 0);
T.at(TL.EVERY - .3, mixb(whoosh(1.6, 400, 3000, 1), shimmer(1.2, [note(81), note(86), note(90)], .6, .1)), .08, 0);
T.at(TL.BEHIND - .05, mixb(drum(44, .9, 1.4), clang(note(57), .4)), .2, 0);
// ================= H · the map =================
T.at(TL.H0 - .1, whoosh(1.6, 150, 2400, 1), .1, 0);
T.at(TL.H0, wind(TL.I0 - TL.H0 + .5, 3, 1), .07, 0);
T.at(TL.H0, pad(TL.I0 - TL.H0 + .5, [57, 62, 66, 69], 1), .08, 0);
T.at(TL.MANDSAUR - .4, mixb(whoosh(.8, 800, 4000, 1), chime(note(81), .8, 2)), .1, 0);
T.at(TL.SEVENFT - .2, pop(.6, 1), .07, 0);
for (let t = TL.H0 + .2, i = 0; t < TL.I0; t += 60 / 84 / 2, i++) { const s = i % 8; if (s === 0 || s === 3 || s === 6) T.at(t, ge(.6), .13, 0); if (s % 2 === 1) T.at(t, na(.5), .08, -.15); }
// ================= I · the ask: the build =================
T.at(TL.I0, pad(TL.J0 - TL.I0 + .3, [62, 66, 69, 74], 1), .09, 0);
for (let t = TL.I0 + .2, i = 0; t < TL.J0; t += 60 / 84 / 2, i++) { const k = (t - TL.I0) / (TL.J0 - TL.I0); if (i % 2 === 0) T.at(t, dhol(.5 + .5 * k), .06 + .06 * k, 0); if (i % 4 === 3) T.at(t, na(.5), .05, .2); }
T.at(TL.WHERE - .1, pop(.7, 1.1), .09, 0);
T.at(TL.SEND - .05, mixb(pop(.9, 1.3), shimmer(.7, [note(91), note(95), note(98)], .6, .06)), .1, 0);
T.at(TL.J0 - 1.2, swellUp(1.2, 1), .06, 0);
// ================= J · Ganpati Bappa Morya: dhol-tasha =================
const beat = 60 / 126;   // a procession beat
for (let t = TL.J0, i = 0; t < TL.CARD + .4; t += beat / 2, i++) {
  const s = i % 8; if (s === 0 || s === 3 || s === 4 || s === 6) T.at(t, dhol(1), .2, 0);
  T.at(t, tasha(.6 + .4 * (s % 2 === 0)), .07, (i % 2 ? .3 : -.3));
  T.at(t + beat / 4, tasha(.45), .05, (i % 2 ? -.3 : .3));
}
T.at(TL.MORYA - .05, mixb(drum(40, 1, 1.4), thud(1)), .32, 0);
T.at(TL.MORYA - .05, conch(2.6, 311, 1), .12, 0);
T.at(TL.MORYA - .05, mixb(...[62, 66, 69, 74].map(m => templeBell(m, .5, 4))), .12, 0);
// ================= the card =================
T.at(TL.CARD - .3, whoosh(.7, 400, 3200), .18, 0);
T.at(TL.CARD + .35, mixb(...[67, 71, 74, 79].map((m) => bell(note(m), 2.2, { partials: [[1, 1], [2, .35], [3, .12]], k: 1.4, amp: .7 }))), .18, 0);
for (let k = 0; k < 3; k++) T.at(TL.CARD + .7 + k * .12, pop(.8, 1 + k * .15), .2, (k - 1) * .4);
T.at(TL.CARD + 1.65, mixb(pop(1, 1.3), shimmer(.7, [note(91), note(95), note(98)], .6, .06)), .2, 0);
T.at(TL.CARD, pad(TL.END - TL.CARD, [62, 66, 69, 74], .7), .07, 0);
T.at(TL.CARD + .2, drone(TL.END - TL.CARD - .2, note(38), .8), .06, 0);

T.write('assets/dvi_sfx.wav');
console.log('assets/dvi_sfx.wav', TL.END.toFixed(2), 's');
// the mix: the voice over the SFX (and the score under both when there is one), normalised to -14 LUFS
const D = TL.END.toFixed(3), score = existsSync('assets/dvi_score_cut.wav') ? 'assets/dvi_score_cut.wav' : null;
const inputs = ['-i', 'assets/dvi_vo.wav', '-i', 'assets/dvi_sfx.wav', ...(score ? ['-i', score] : [])];
const fc = score
  ? `[1:a]volume=0.8[s];[2:a]volume=0.42[m];[0:a][s][m]amix=inputs=3:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`
  : `[1:a]volume=0.95[s];[0:a][s]amix=inputs=2:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`;
execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/dvi_mix.wav']);
console.log('assets/dvi_mix.wav', score ? '(with the score)' : '(voice + SFX)');
