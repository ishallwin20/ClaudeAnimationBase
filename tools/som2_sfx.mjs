// som2_sfx.mjs: the sound of ad 121, 12 JYOTIRLINGAS Episode 2: Somnath II, the arrow and the fight over Somnath (src/scenes/som2.js). Times from the voice and
// the timeline (src/scenes/som2_vo.js + som2_tl.js, loaded with vm), in step with the scene.
//   1. the score: a Lyria take (assets/som2_score_<n>.mp3, --take=n) cut to the picture → assets/som2_score_cut.wav
//   2. the SFX → assets/som2_sfx.wav
//   3. the mix: the voice over the SFX and the score (ducked under the voice, up under the card), -14 LUFS
//      → assets/som2_mix.wav
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, shimmer, note, seed, chime, thud, rnd, drum, om, wind, drone, crunch, crackle, fire, conch, click, clang, damru } from './sfx.mjs';

const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const { VO, TL } = runInNewContext(readFileSync('src/scenes/som2_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/som2_tl.js', 'utf8') + '\n;({ VO, TL })');
const TAU = Math.PI * 2, rr = (a, b) => a + (b - a) * rnd(), LN = VO.lines, END = TL.END;

// ---------- 1. the score ----------
// [picture start, picture end, take start, fade in, fade out, volume, tempo]. Take 2 (122.7 s for a 120 s brief) runs
// about 2.5% late; it was written for the first cut (the arrow first), so its first 41 s sit under the hook, the promise
// and the arrow almost as they are (its wonder under the Baan Stambh, its journey under the line due south, its awe swell
// on 10,000 KM); its tense "debate" (1:19) under the 1951 letters, so its warm resolution lands on "And he went"; its
// warm, proud craftsman section (1:03) under the twist, 1990 and the Sompuras (its swell on the Ram Mandir); its last
// section so the final chord lands on the card.
const CUTS = {
  2: [[0, 41.7, 0, 0, .6, 1, 1], [41.3, 64.9, 77.6, .4, .6, 1, 1], [64.4, 80.9, 62.6, .4, .6, 1, 1], [80.5, END, 106.1, .4, 1.2, 1, 1]],
};
const take = args.take || 2, SRC = `assets/som2_score_${take}.mp3`;
if (existsSync(SRC)) {
  const SEG = CUTS[take] || [[0, END, 0, 0, 1.5, 1]];
  const parts = SEG.map(([a, b, st, fi, fo, v, tp = 1], i) => { const d = b - a; return `[0:a]atrim=${st}:${(st + d * tp).toFixed(3)},asetpts=PTS-STARTPTS,atempo=${tp},volume=${v},afade=t=in:d=${fi || .01},afade=t=out:st=${(d - fo).toFixed(3)}:d=${fo},adelay=${Math.round(a * 1000)}|${Math.round(a * 1000)}[p${i}]`; });
  const fc = parts.join(';') + ';' + SEG.map((_, i) => `[p${i}]`).join('') + `amix=inputs=${SEG.length}:normalize=0:duration=longest,apad=whole_dur=${END.toFixed(3)},atrim=0:${END.toFixed(3)}[o]`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', SRC, '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/som2_score_cut.wav']);
  console.log('assets/som2_score_cut.wav from', SRC);
}

// ---------- 2. the SFX ----------
const T = track(END);
seed(121);
const lp1 = (b, fc) => { const a = 1 - Math.exp(-TAU * fc / 48000); let l = 0; for (let i = 0; i < b.length; i++) { l += a * (b[i] - l); b[i] = l; } return b; };
const sub = (amp = 1, dur = 3) => mixb(tone(dur, t => 26 + 36 * Math.exp(-t * 2.2), { e: (t, D) => Math.min(1, t / .006) * Math.exp(-t * 1.5), amp }), thud(amp * .9), lp1(noise(dur * .7, { e: env.pluck(2.2), amp: amp * .5 }), 260));
const braam = (amp = 1, dur = 3.4) => lp1(mixb(...[note(31), note(38), note(43), note(31) * 1.004].map((f, i) => tone(dur, t => f * (1 + .002 * Math.sin(t * 5 + i)), { type: 'saw', e: (t, D) => Math.min(1, t / .07) * Math.exp(-t * 1.1), amp: amp * (i === 2 ? .5 : .8) }))), 420);
const riser = (dur, amp = 1) => mixb(noise(dur, { hp: 300, lp: t => 500 + 9000 * (t / dur) ** 2.2, e: (t, D) => (t / D) ** 2.6, amp }), tone(dur, t => 140 * Math.pow(9, t / dur), { type: 'tri', e: (t, D) => (t / D) ** 3, amp: amp * .35 }));
const fall = (dur, amp = 1) => mixb(tone(dur, t => 900 * Math.pow(.08, t / dur), { type: 'tri', e: (t, D) => Math.min(1, t / .05) * (1 - t / D), amp: amp * .5 }), noise(dur, { hp: 200, lp: t => 6000 * Math.pow(.05, t / dur) + 300, e: (t, D) => (1 - t / D), amp: amp * .6 }));
const templeBell = (f = 76, amp = 1, dur = 4) => bell(note(f), dur, { partials: [[1, 1], [2.02, .6], [2.76, .45], [4.1, .3], [5.4, .18]], k: 1.1, amp });
const debris = (dur, amp = 1) => { const o = new Float32Array(Math.floor(dur * 48000)); for (let t = 0; t < dur; t += rr(.015, .08)) { const k = Math.exp(-t * 1.6), b = mixb(click(amp * k * rr(.3, 1)), drum(rr(90, 260), amp * k * rr(.1, .4), .08)), s = Math.floor(t * 48000); for (let j = 0; j < b.length && s + j < o.length; j++) o[s + j] += b[j]; } return o; };
const crash = (amp = 1) => mixb(sub(amp, 3), crunch(amp), lp1(noise(1.6, { hp: 80, lp: 3000, e: env.pluck(2.5), amp: amp * .7 }), 2400), debris(2.4, amp * .6));
const clacks = (dur, amp = 1) => { const o = new Float32Array(Math.floor(dur * 48000)); let dt = .22; for (let t = 0; t < dur; t += dt) { dt = Math.max(.035, dt * .9); const b = mixb(click(amp * .6), drum(rr(140, 300), amp * .35, .06)), s = Math.floor(t * 48000); for (let j = 0; j < b.length && s + j < o.length; j++) o[s + j] += b[j]; } return o; };
const stamp = (amp = 1) => mixb(thud(amp), drum(60, amp * .7, .3), click(amp * .8), noise(.06, { hp: 800, lp: 4000, e: env.pluck(60), amp: amp * .5 }));
const tick = (amp = 1) => mixb(tone(.05, 1100, { e: env.pluck(90), amp }), noise(.03, { hp: 1500, lp: 5000, e: env.pluck(150), amp: amp * .5 }));
const key = (amp = 1) => mixb(click(amp), noise(.025, { hp: 1200, lp: 6000, e: env.pluck(200), amp: amp * .6 }), drum(rr(500, 700), amp * .2, .03));
const sea = (dur, amp = 1) => noise(dur, { brown: true, lp: t => 500 + 300 * Math.sin(t * .9), hp: 60, e: (t, D) => Math.min(1, t / .3, (D - t) / .5) * (.6 + .4 * Math.sin(t * 1.1)), amp });
const march = (t0, t1, amp = 1) => { let i = 0; for (let t = t0; t < t1; t += .333, i++) { T.at(t, drum(i % 4 === 0 ? 52 : 66, amp * (i % 2 ? .6 : 1), .5), .1, 0); if (i % 2) T.at(t + .166, damru(260, amp * .35), .04, rr(-.4, .4)); } };
const coin = (amp = 1) => mixb(...[1, 2.76, 5.4].map((k, i) => tone(.5, 2600 * k * rr(.97, 1.03), { e: env.pluck(9 + i * 4), amp: amp * [.5, .25, .12][i] })));

const typing = (t0, dur, amp = 1) => { for (let t = t0; t < t0 + dur; t += rr(.05, .09)) T.at(t, key(rr(.5, 1) * amp), .05, rr(-.2, .2)); T.at(t0 + dur + .05, clang(note(96), .3), .02, .3); };
const swoosh = (t) => T.at(t, whoosh(.6, 2000, 500, .5), .05, 0);
const snap = (t, pan = .2) => T.at(t, mixb(click(.8), noise(.08, { hp: 1500, lp: 6000, e: env.pluck(40), amp: .5 })), .07, pan);
// ================= the hook: the temple breaks at night, five years =================
T.at(0, sub(.9, 2.6), .14, 0);
T.at(0, crackle(TL.DELHI + .3, .7), .05, -.3);
T.at(.3, crash(1.1), .2, 0);
T.at(.6, fire(2, .8, .4), .06, 0);
[0, 1, 2, 3, 4].forEach(i => T.at(.35 + i * .36, mixb(stamp(.8), drum(64 - i * 3, .6, .3)), .11, [-.4, -.2, 0, .2, .4][i]));
T.at(TL.FIVE - .05, mixb(crash(.8), braam(.7, 2.4)), .14, 0);
// ================= the biggest fight was in Delhi =================
T.at(TL.DELHI - .25, riser(.3, .7), .06, 0);
T.at(TL.DELHI, mixb(whoosh(.8, 2600, 300, .7), drum(46, .9, .8)), .1, 0);
T.at(TL.DELHI + .3, whoosh(TL.DELW - TL.DELHI, 300, 2200, .5), .05, 0);
T.at(TL.DELW - .05, mixb(stamp(1.1), sub(.7, 2)), .15, 0);
// ================= Prime Minister vs President =================
T.at(TL.PM - .3, riser(.3, .7), .06, 0);
T.at(TL.PMW - .1, mixb(drum(44, 1, 1.2), thud(.8)), .15, -.3);
T.at(TL.PRES - .1, mixb(drum(48, 1, 1.2), thud(.8)), .15, .3);
T.at(TL.PRES + .35, mixb(clang(note(62), .5), sub(.8, 2.2)), .14, 0);
// ================= the promise: the twist… at the end; first, this arrow =================
T.at(TL.TWIST - .05, mixb(stamp(.9), drum(60, .6, .3)), .12, 0);
T.at(TL.ENDW - .05, mixb(stamp(1.1), sub(.6, 1.6)), .14, 0);
T.at(TL.FIRST - .3, whoosh(.7, 400, 3000, .6), .06, 0);
T.at(TL.FIRST, mixb(sea(TL.A3 - TL.FIRST, .8), wind(TL.A3 - TL.FIRST, 4, .5)), .05, 0);
T.at(TL.ARROWW - .05, mixb(drum(48, .8, .8), shimmer(1.2, [note(79), note(83), note(86)], .5, .05)), .1, 0);
// ================= the arrow: the Baan Stambh, the line due south =================
T.at(TL.LINE - .1, mixb(templeBell(69, .8, 5), shimmer(2, [note(74), note(79), note(83), note(86)], .6, .06)), .08, 0);
T.at(TL.A3, whoosh(1, 300, 2400, .6), .06, 0);
T.at(TL.A3 + .2, drone(TL.BACK - TL.A3, note(38), .5), .03, 0);
T.at(TL.SOUTH - .1, riser(.3, .6), .05, 0);
T.at(TL.SOUTH + .15, whoosh(TL.A4 + .5 - TL.SOUTH, 400, 3200, .8), .07, 0);
for (let t = TL.SOUTH + .2; t < TL.KERG - .2; t += .1) T.at(t, tick(.25), .02, rr(-.3, .3));
T.at(TL.KERG - .1, mixb(stamp(1), sub(.6, 2)), .15, 0);
T.at(TL.KERG + .2, whoosh(.6, 2000, 500, .4), .04, 0);
T.at(TL.ACROSS - .05, mixb(drum(48, 1, .8), clang(note(84), .35)), .13, 0);
T.at(TL.A5 + .1, whoosh(2.4, 300, 2600, .6), .05, 0);
T.at(TL.ANT - .1, mixb(sub(.8, 2.4), shimmer(2.4, [note(76), note(81), note(88)], .6, .06)), .12, 0);
T.at(TL.KM10 - .2, whoosh(1.6, 3000, 300, .6), .05, 0);
T.at(TL.ONEI - .05, mixb(stamp(1.1), templeBell(64, .7, 4)), .15, 0);
// ================= now, back to the fight in Delhi =================
T.at(TL.BACK - .25, riser(.3, .7), .06, 0);
T.at(TL.BACK, mixb(whoosh(.8, 2600, 300, .7), drum(46, .9, .8)), .1, 0);
T.at(TL.BACK + .3, whoosh(TL.BFIGHT + .3 - TL.BACK, 300, 2200, .5), .05, 0);
T.at(TL.BFIGHT + .15, mixb(stamp(1.1), sub(.7, 2)), .15, 0);
// ================= 1951: the letters =================
T.at(TL.GV1, mixb(wind(TL.WENT - TL.GV1, 6, .5), drum(44, .8, 1)), .08, 0);
T.at(TL.MUNSHI - .1, tick(.6), .05, 0);
swoosh(TL.NEHRU0 - .1); typing(TL.NEHRU0 + .4, 1.2);
swoosh(TL.GV2); typing(TL.GV2 + .5, 2.2);
swoosh(TL.GV3); typing(TL.GV3 + .5, 1.4);
swoosh(TL.LETGO - .05); typing(TL.LETGO + .45, .9);
// ================= and he went: Prasad at Somnath; the temple rebuilds =================
snap(TL.WENT);
T.at(TL.WENT + .15, mixb(drum(48, .9, 1), shimmer(1.4, [note(69), note(74), note(78)], .5, .05)), .12, 0);
T.at(TL.WENT + .3, clacks(TL.BOTH - TL.WENT - .6, .6), .04, 0);
T.at(TL.WENT + .5, mixb(sub(.8, 3), templeBell(60, 1, 6), conch(2, 311, .6)), .13, 0);
// ================= the twist: both Congress =================
T.at(TL.BOTH, whoosh(.7, 400, 3000, .6), .06, 0);
T.at(TL.CONG - .1, mixb(stamp(1.2), sub(.7, 1.8)), .16, -.25);
T.at(TL.CONG + .12, mixb(stamp(1.2), crunch(.4)), .14, .25);
// ================= 1990: the rath yatra from Somnath =================
T.at(TL.YT - .15, whoosh(.7, 400, 3000, .6), .06, 0);
T.at(TL.YT + .1, mixb(drum(44, 1, 1), thud(.7)), .12, 0);
T.at(TL.ADV - .05, stamp(.9), .12, 0);
T.at(TL.ADV + .2, whoosh(TL.AYO - TL.ADV, 300, 2600, .6), .06, 0);
T.at(TL.AYO - .05, mixb(stamp(1.1), templeBell(64, .7, 4)), .14, 0);
T.at(TL.HERE - .05, mixb(clang(note(60), .4), sub(.6, 1.6)), .1, 0);
// ================= the Sompuras: Somnath, then the Ram Mandir =================
swoosh(TL.SP);
T.at(TL.PRABHA - .3, riser(.3, .5), .05, 0);
T.at(TL.PRABHA - .05, mixb(templeBell(62, .9, 5), drum(48, .8, 1), shimmer(1.6, [note(67), note(74), note(79)], .5, .05)), .12, 0);
for (let t = TL.PRABHA + .1; t < TL.GRAND; t += rr(.06, .14)) T.at(t, mixb(click(rr(.2, .5)), noise(.02, { hp: 2500, lp: 7000, e: env.pluck(160), amp: .2 })), .03, rr(-.3, .3));
snap(TL.GRAND - .05);
T.at(TL.RAM - .25, mixb(sub(.8, 2.6), templeBell(60, 1, 6), shimmer(2.4, [note(72), note(76), note(79), note(84)], .7, .08)), .14, 0);
// ================= the ask, next, the card =================
T.at(TL.ASK, mixb(templeBell(64, .7, 5), sea(TL.CARD - TL.ASK, .6)), .06, 0);
T.at(TL.NEH - .05, mixb(stamp(.9), drum(60, .6, .3)), .12, -.3);
T.at(TL.PRA - .05, mixb(stamp(.9), drum(52, .6, .3)), .12, .3);
T.at(TL.NX0, whoosh(.8, 400, 2600, .5), .05, 0);
T.at(TL.NX0 + .3, mixb(drum(44, .9, 1), shimmer(1.6, [note(72), note(76), note(79)], .5, .05)), .1, 0);
T.at(TL.CARD - .3, whoosh(.7, 400, 3200), .08, 0);
T.at(TL.CARD + .35, mixb(...[62, 67, 71, 74].map((m) => bell(note(m), 2.6, { partials: [[1, 1], [2, .35], [3, .12]], k: 1.2, amp: .7 }))), .1, 0);

T.write('assets/som2_sfx.wav');
console.log('assets/som2_sfx.wav', END.toFixed(2), 's');

// ---------- 3. the mix (voice padded before the split, so the score stays up under the card) ----------
const D = END.toFixed(3), score = existsSync('assets/som2_score_cut.wav') && !args.noscore ? 'assets/som2_score_cut.wav' : null;
const inputs = ['-i', 'assets/som2_vo.wav', '-i', 'assets/som2_sfx.wav', ...(score ? ['-i', score] : [])];
const fc = score
  ? `[0:a]volume=1.15,apad=whole_dur=${D},asplit[v][vk];[1:a]volume=0.8[s];[2:a]volume='if(gte(t,${TL.CARD.toFixed(2)}),1.1,0.6)':eval=frame[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=450:makeup=1[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`
  : `[1:a]volume=0.95[s];[0:a]apad=whole_dur=${D}[v];[v][s]amix=inputs=2:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`;
execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/som2_mix.wav']);
console.log('assets/som2_mix.wav', score ? '(with the score)' : '(voice + SFX)');
