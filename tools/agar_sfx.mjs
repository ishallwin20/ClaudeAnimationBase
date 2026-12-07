// agar_sfx.mjs: the sound of ad 132, "Did our ancestors burn AGARBATTIS?" (src/scenes/agar.js). Times from the voice and
// the timeline (src/scenes/agar_vo.js + agar_tl.js, loaded with vm), in step with the scene.
//   1. the score: a Lyria take (assets/agar_score_<n>.mp3, --take=n) laid under the picture → assets/agar_score_cut.wav
//   2. the SFX → assets/agar_sfx.wav
//   3. the mix: the voice over the SFX and the score (ducked under the voice, up under the card), -14 LUFS
//      → assets/agar_mix.wav
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, shimmer, note, seed, chime, thud, rnd, drum, om, wind, drone, crackle, fire, conch, click, chirp, plink } from './sfx.mjs';

const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const { VO, TL } = runInNewContext(readFileSync('src/scenes/agar_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/agar_tl.js', 'utf8') + '\n;({ VO, TL })');
const TAU = Math.PI * 2, rr = (a, b) => a + (b - a) * rnd(), END = TL.END;

// ---------- 1. the score ----------
const take = args.take || 1, SRC = `assets/agar_score_${take}.mp3`;
if (existsSync(SRC)) {
  const len = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', SRC]).toString(), tp = Math.min(1, len / (END + .4));
  const dip = (a, b, k) => `between(t,${a.toFixed(2)},${b.toFixed(2)})*${k}`;
  const vol = `volume='1-${dip(TL.PULLED - .5, TL.PULLED + .25, .55)}':eval=frame`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', SRC, '-af', `atempo=${Math.max(.5, tp).toFixed(4)},atrim=0:${END.toFixed(3)},asetpts=PTS-STARTPTS,${vol},afade=t=in:d=0.3,afade=t=out:st=${(END - 1.6).toFixed(3)}:d=1.6,apad=whole_dur=${END.toFixed(3)}`, '-ar', '48000', '-ac', '2', 'assets/agar_score_cut.wav']);
  console.log('assets/agar_score_cut.wav from', SRC, len.toFixed(1), 's');
}

// ---------- 2. the SFX ----------
const T = track(END);
seed(132);
const lp1 = (b, fc) => { const a = 1 - Math.exp(-TAU * fc / 48000); let l = 0; for (let i = 0; i < b.length; i++) { l += a * (b[i] - l); b[i] = l; } return b; };
const scatter = (dur, make, gap = [.04, .12]) => { const o = new Float32Array(Math.floor((dur + 2) * 48000)); for (let t = 0; t < dur; t += rr(...(typeof gap === 'function' ? gap(t) : gap))) { const b = make(t), s = Math.floor(t * 48000); for (let j = 0; j < b.length && s + j < o.length; j++) o[s + j] += b[j]; } return o; };
const templeBell = (f = 76, amp = 1, dur = 4) => bell(note(f), dur, { partials: [[1, 1], [2.02, .6], [2.76, .45], [4.1, .3], [5.4, .18]], k: 1.1, amp });
const gong = (amp = 1, dur = 6) => bell(note(38), dur, { partials: [[1, 1], [1.48, .7], [2.1, .55], [2.9, .4], [4.2, .25], [6.1, .12]], k: .5, amp });
const riser = (dur, amp = 1) => mixb(noise(dur, { hp: 300, lp: t => 500 + 9000 * (t / dur) ** 2.2, e: (t, D) => (t / D) ** 2.6, amp }), tone(dur, t => 140 * Math.pow(9, t / dur), { type: 'tri', e: (t, D) => (t / D) ** 3, amp: amp * .35 }));
const sizzle = (dur = 1.2, amp = 1) => noise(dur, { hp: 2500, lp: 9000, e: (t) => Math.min(1, t / .02) * Math.exp(-t * 2.4) * (.7 + .3 * Math.sin(t * 90)), amp });
const tap = (amp = 1) => mixb(click(amp * .6), tone(.08, rr(900, 1400), { e: env.pluck(60), amp: amp * .4 }), drum(rr(180, 260), amp * .25, .08));
const puff = (amp = 1) => noise(.9, { hp: 120, lp: 1400, e: env.swell(.08, .7), amp });
const smear = (dur, amp = 1) => noise(dur, { hp: 200, lp: 2200, e: (t, D) => Math.min(1, t / .1) * Math.min(1, (D - t) / .2) * (.55 + .45 * Math.sin(t * TAU * 2.2)), amp });
const slideOut = (amp = 1) => mixb(noise(.75, { hp: 700, lp: t => 2500 + 4000 * t, e: env.swell(.05, .25), amp: amp * .6 }), tone(.75, t => 210 + 90 * t, { type: 'tri', e: env.swell(.05, .2), amp: amp * .12 }));
const popOut = (amp = 1) => mixb(tone(.12, t => 420 + 700 * Math.exp(-t * 40), { e: env.pluck(30), amp: amp * .45 }), click(amp * .5));
const tick = (amp = 1) => mixb(tone(.05, 1100, { e: env.pluck(90), amp }), noise(.03, { hp: 1500, lp: 5000, e: env.pluck(150), amp: amp * .5 }));
const flare = (amp = 1) => mixb(noise(.5, { hp: 1500, lp: 8000, e: env.pluck(9), amp: amp * .7 }), noise(1.2, { hp: 200, lp: 1800, e: env.swell(.05, 1), amp: amp * .5 }));
const stickClick = (amp = 1) => mixb(click(amp * .5), plink(rr(1600, 2600), amp * .25));
const dhak = (amp = 1) => mixb(drum(rr(88, 98), amp, .5), noise(.06, { hp: 1500, lp: 6000, e: env.pluck(60), amp: amp * .35 }));
const kathi = (amp = 1) => mixb(click(amp * .6), drum(rr(420, 520), amp * .35, .06));
const room = (dur, amp = 1) => lp1(noise(dur, { hp: 40, lp: 600, brown: true, e: env.swell(1, 1), amp }), 300);

// ================= hook: one stick in the dark =================
T.at(0, mixb(room(TL.BUT + 1, .5), drone(TL.BUT + .5, note(38), .25)), .08, 0);
T.at(0, crackle(TL.BUT, .12), .04, .2);
T.at(TL.AGB0 - .05, chime(note(81), .5, 3), .07, -.2);
// only about 130 years
T.at(TL.YEARS130 - .08, mixb(templeBell(69, .6, 4), thud(.5)), .1, 0);
// time runs back to 1000 BCE
T.at(TL.FOROVER - .4, riser(TL.Y3000 - TL.FOROVER + .4, .5), .09, 0);
T.at(TL.FOROVER - .3, scatter(TL.Y3000 - TL.FOROVER + .3, (t) => tick(.3 + .15 * t), (t) => [.14 - t * .06, .16 - t * .06].map(v => Math.max(.03, v))), .06, 0);
T.at(TL.Y3000 - .05, mixb(gong(.8, 6), shimmer(2.4, [note(72), note(76), note(79), note(84)], .6, .09)), .14, 0);
// Atharvaveda: the coals, the guggul dropped on them
T.at(TL.VEDA, mixb(fire(TL.MBH - TL.VEDA + .5, .35, .5), crackle(TL.MBH - TL.VEDA, .5)), .1, 0);
T.at(TL.ATHARVA - .05, templeBell(62, .7, 5), .08, 0);
for (let i = 0; i < 5; i++) T.at(TL.DROPPED - .2 + .175 + i * .12, tap(.8), .07, -.3 + i * .15);
T.at(TL.DROPPED + .05, mixb(sizzle(1.6, .9), puff(.7)), .1, 0);
T.at(TL.SMOKE, mixb(puff(.5), noise(TL.MBH - TL.SMOKE, { hp: 200, lp: 1200, e: env.swell(.6, .8), amp: .35 })), .06, 0);
T.at(TL.DISEASE - .05, chime(note(76), .45, 3), .06, 0);
// the Mahabharata: three plates
T.at(TL.MBHW - .05, mixb(templeBell(57, .8, 6), conch(1.8, 311, .2)), .09, 0);
T.at(TL.THREE - .05, thud(.5), .06, 0);
[TL.RESINS, TL.WOODS, TL.MIX].forEach((a, i) => T.at(a - .05, mixb(whoosh(.4, 2400, 600, .3), chime(note(74 + i * 3), .45, 2.4)), .07, -.4 + i * .4));
T.at(TL.GUGGUL2 - .1, mixb(shimmer(2, [note(76), note(79), note(83)], .6, .08), popOut(.6)), .1, 0);
// Charaka: the stone, the reed, the paste, drying, the reed pulled out
T.at(TL.CHARAKA, mixb(room(TL.LIT - TL.CHARAKA, .45), templeBell(64, .6, 5)), .07, 0);
T.at(TL.CHARAKAW - .05, mixb(gong(.5, 5), thud(.4)), .08, 0);
T.at(TL.REED + .3, smear(TL.DRY - TL.REED - .2, .6), .07, 0);
T.at(TL.REEDW - .05, kathi(.6), .06, .2);
T.at(TL.DRY - .1, mixb(whoosh(1.1, 400, 2600, .4), scatter(.9, () => tick(.18), [.09, .11])), .07, 0);
T.at(TL.PULLED - .4, slideOut(1), .12, .15);
T.at(TL.PULLED + .3, mixb(popOut(.9), thud(.6)), .1, .2);
T.at(TL.PULLED + .45, mixb(shimmer(2.6, [note(72), note(76), note(79), note(84)], .7, .08), templeBell(69, .5, 4)), .11, 0);
// lit as medicine
T.at(TL.LIT, mixb(flare(.8), crackle(TL.VARTI - TL.LIT, .3)), .09, 0);
T.at(TL.MEDICINE - .05, chime(note(79), .45, 3), .06, 0);
// dhupavarti: no stick inside
T.at(TL.VARTI, mixb(room(TL.BAMBOO - TL.VARTI, .4), crackle(TL.BAMBOO - TL.VARTI, .2)), .06, 0);
T.at(TL.DHUPAVARTI - .05, mixb(templeBell(62, .6, 5), shimmer(2, [note(74), note(78), note(81)], .45, .1)), .09, 0);
T.at(TL.NO - .1, mixb(thud(.8), drum(60, .6, .4), popOut(.6)), .1, 0);
// the bamboo stick, rolled
T.at(TL.BAMBOO, mixb(whoosh(.8, 500, 3000, .4), stickClick(.7)), .08, 0);
T.at(TL.Y1800 - .05, mixb(gong(.6, 5), thud(.4)), .09, 0);
T.at(TL.ROLLED, smear(TL.BAMBOOW - TL.ROLLED + .4, .5), .06, 0);
T.at(TL.BAMBOOW - .05, mixb(kathi(.7), chime(note(83), .4, 2)), .07, -.2);
// it took over: the cup fills
T.at(TL.TOOK + .2, scatter(TL.OVER - TL.TOOK + .4, (t) => stickClick(.25 + .2 * t), (t) => [Math.max(.02, .16 - t * .06), Math.max(.03, .2 - t * .07)]), .07, 0);
T.at(TL.OVER - .05, mixb(thud(.6), shimmer(1.6, [note(72), note(77), note(81)], .45, .1)), .08, 0);
// the drying yard in the sun
T.at(TL.Y1900 - .2, mixb(wind(TL.NAME - TL.Y1900 + .5, 2, .6), scatter(TL.NAME - TL.Y1900, () => chirp(rr(.2, .45)), [.25, .9])), .08, 0);
T.at(TL.MYSORE - .1, mixb(templeBell(60, .7, 5), whoosh(1, 600, 3000, .3)), .09, 0);
// the name
T.at(TL.NAME, mixb(room(TL.ALIVE - TL.NAME, .45), crackle(TL.ALIVE - TL.NAME, .15)), .06, 0);
T.at(TL.AGAR - .1, mixb(popOut(.8), chime(note(76), .5, 2.4)), .08, -.3);
T.at(TL.BATTI - .1, mixb(popOut(.8), chime(note(81), .5, 2.4)), .08, .3);
// the old ways: dhuno (a dhak), sambrani (a bell), guggul (a conch)
T.at(TL.ALIVE, mixb(fire(TL.CARD - TL.ALIVE, .3, .35), crackle(TL.CARD - TL.ALIVE, .25)), .07, 0);
[0, .22, .44, .78].forEach((d, i) => T.at(TL.DHUNO - .05 + d, dhak(i === 3 ? 1 : .7), .1, -.2));
[.11, .33].forEach((d) => T.at(TL.DHUNO - .05 + d, kathi(.5), .06, .3));
T.at(TL.SAMBRANI - .05, templeBell(67, .8, 5), .09, .2);
T.at(TL.GUGGUL3 - .05, conch(2.2, 311, .4), .08, -.1);
// the ask
T.at(TL.ASK, templeBell(57, .55, 5), .07, 0);
[TL.K_DHOOP, TL.K_DHUNO, TL.K_SAMB, TL.K_AGB].forEach((a, i) => T.at(a - .1, popOut(.9), .08, -.45 + i * .3));
T.at(TL.STATE - .1, mixb(popOut(1), chime(note(84), .5, 2)), .1, 0);
// part 2
T.at(TL.NEXT - .1, mixb(whoosh(.9, 3000, 300, .4), drum(52, .6, .6)), .08, 0);
T.at(TL.REALLY - .05, mixb(tone(1.4, t => 220 * Math.pow(1.5, t), { type: 'tri', e: env.swell(.05, 1), amp: .2 }), shimmer(1.6, [note(71), note(74), note(78)], .4, .12)), .07, 0);
// the card, with a bed under it
T.at(TL.CARD - .3, mixb(whoosh(.7, 400, 3200), drone(END - TL.CARD + .3, note(50), .45), om(END - TL.CARD + .3, 110, .25)), .1, 0);
T.at(TL.CARD + .35, mixb(...[62, 67, 71, 74].map((m) => bell(note(m), 2.6, { partials: [[1, 1], [2, .35], [3, .12]], k: 1.2, amp: .7 }))), .1, 0);
T.at(TL.CARD + 3.1, mixb(...[57, 62, 66, 69].map((m) => bell(note(m), 3, { partials: [[1, 1], [2, .35], [3, .12]], k: 1, amp: .55 }))), .09, 0);

T.write('assets/agar_sfx.wav');
console.log('assets/agar_sfx.wav', END.toFixed(2), 's');

// ---------- 3. the mix (voice padded before the split, so the score stays up under the card) ----------
const D = END.toFixed(3), score = existsSync('assets/agar_score_cut.wav') && !args.noscore ? 'assets/agar_score_cut.wav' : null;
const inputs = ['-i', 'assets/agar_vo.wav', '-i', 'assets/agar_sfx.wav', ...(score ? ['-i', score] : [])];
const fc = score
  ? `[0:a]volume=1.15,apad=whole_dur=${D},asplit[v][vk];[1:a]volume=0.8[s];[2:a]volume='if(gte(t,${TL.CARD.toFixed(2)}),1.1,0.55)':eval=frame[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=450:makeup=1[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`
  : `[1:a]volume=0.95[s];[0:a]apad=whole_dur=${D}[v];[v][s]amix=inputs=2:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`;
execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/agar_mix.wav']);
console.log('assets/agar_mix.wav', score ? '(with the score)' : '(voice + SFX)');
