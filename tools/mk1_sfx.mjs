// mk1_sfx.mjs: the sound of 12 JYOTIRLINGAS Episode 3, MALLIKARJUNA PART 1 (src/scenes/mk1.js). Times from the voice
// and the timeline (src/scenes/mk1_vo.js + mk1_tl.js, loaded with vm), in step with the scene.
//   1. the score: a Lyria take (assets/mk1_score_<n>.mp3, --take=n) laid under the picture, dipped to nothing for the
//      silence before the ministers stop him → assets/mk1_score_cut.wav
//   2. the SFX → assets/mk1_sfx.wav
//   3. the mix: the voice over the SFX and the score (ducked under the voice, up under the card), -14 LUFS
//      → assets/mk1_mix.wav
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, shimmer, note, seed, chime, thud, rnd, drum, om, wind, drone, crunch, crackle, fire, conch, click, clang, heart } from './sfx.mjs';

const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const { VO, TL } = runInNewContext(readFileSync('src/scenes/mk1_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/mk1_tl.js', 'utf8') + '\n;({ VO, TL })');
const TAU = Math.PI * 2, rr = (a, b) => a + (b - a) * rnd(), END = TL.END;

// ---------- 1. the score ----------
// take 2 (108.7 s for a 104 s brief) is stretched to the second cut (115.3 s, atempo ~.94): its pulsing open under the
// shadow, its final chord's decay under the card. It drops to almost nothing for the held breath between "his own neck" and the ministers.
const take = args.take || 1, SRC = `assets/mk1_score_${take}.mp3`;
if (existsSync(SRC)) {
  const vol = 'volume=1';
  const len = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', SRC]).toString(), tp = Math.min(1, len / (END + .4));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', SRC, '-af', `atempo=${tp.toFixed(4)},atrim=0:${END.toFixed(3)},asetpts=PTS-STARTPTS,${vol},afade=t=out:st=${(END - 1.2).toFixed(3)}:d=1.2,apad=whole_dur=${END.toFixed(3)}`, '-ar', '48000', '-ac', '2', 'assets/mk1_score_cut.wav']);
  console.log('assets/mk1_score_cut.wav from', SRC);
}

// ---------- 2. the SFX ----------
const T = track(END);
seed(125);
const lp1 = (b, fc) => { const a = 1 - Math.exp(-TAU * fc / 48000); let l = 0; for (let i = 0; i < b.length; i++) { l += a * (b[i] - l); b[i] = l; } return b; };
const sub = (amp = 1, dur = 3) => mixb(tone(dur, t => 26 + 36 * Math.exp(-t * 2.2), { e: (t, D) => Math.min(1, t / .006) * Math.exp(-t * 1.5), amp }), thud(amp * .9), lp1(noise(dur * .7, { e: env.pluck(2.2), amp: amp * .5 }), 260));
const braam = (amp = 1, dur = 3.4) => lp1(mixb(...[note(31), note(38), note(43), note(31) * 1.004].map((f, i) => tone(dur, t => f * (1 + .002 * Math.sin(t * 5 + i)), { type: 'saw', e: (t, D) => Math.min(1, t / .07) * Math.exp(-t * 1.1), amp: amp * (i === 2 ? .5 : .8) }))), 420);
const riser = (dur, amp = 1) => mixb(noise(dur, { hp: 300, lp: t => 500 + 9000 * (t / dur) ** 2.2, e: (t, D) => (t / D) ** 2.6, amp }), tone(dur, t => 140 * Math.pow(9, t / dur), { type: 'tri', e: (t, D) => (t / D) ** 3, amp: amp * .35 }));
const whine = (dur, amp = 1) => mixb(tone(dur, t => 880 + 900 * (t / dur) ** 2, { e: (t, D) => (t / D) ** 2, amp: amp * .25 }), tone(dur, t => 1320 + 1350 * (t / dur) ** 2, { e: (t, D) => (t / D) ** 2.5, amp: amp * .12 }));
const templeBell = (f = 76, amp = 1, dur = 4) => bell(note(f), dur, { partials: [[1, 1], [2.02, .6], [2.76, .45], [4.1, .3], [5.4, .18]], k: 1.1, amp });
const gong = (amp = 1, dur = 6) => bell(note(38), dur, { partials: [[1, 1], [1.48, .7], [2.1, .55], [2.9, .4], [4.2, .25], [6.1, .12]], k: .5, amp });
const debris = (dur, amp = 1) => { const o = new Float32Array(Math.floor(dur * 48000)); for (let t = 0; t < dur; t += rr(.015, .08)) { const k = Math.exp(-t * 1.6), b = mixb(click(amp * k * rr(.3, 1)), drum(rr(90, 260), amp * k * rr(.1, .4), .08)), s = Math.floor(t * 48000); for (let j = 0; j < b.length && s + j < o.length; j++) o[s + j] += b[j]; } return o; };
const crash = (amp = 1) => mixb(sub(amp, 3), crunch(amp), lp1(noise(1.6, { hp: 80, lp: 3000, e: env.pluck(2.5), amp: amp * .7 }), 2400), debris(2.4, amp * .6));
const stamp = (amp = 1) => mixb(thud(amp), drum(60, amp * .7, .3), click(amp * .8), noise(.06, { hp: 800, lp: 4000, e: env.pluck(60), amp: amp * .5 }));
const tick = (amp = 1) => mixb(tone(.05, 1100, { e: env.pluck(90), amp }), noise(.03, { hp: 1500, lp: 5000, e: env.pluck(150), amp: amp * .5 }));
const pop = (amp = 1) => mixb(tone(.12, t => 520 + 900 * Math.exp(-t * 40), { e: env.pluck(30), amp: amp * .4 }), click(amp * .5));
const swoosh = (t, amp = .5) => T.at(t, whoosh(.6, 2000, 500, amp), .05, 0);
const sparkle = (dur, amp = 1) => { const o = new Float32Array(Math.floor((dur + 1.5) * 48000)); for (let t = 0; t < dur; t += rr(.04, .12)) { const b = bell(note(84 + Math.floor(rr(0, 12))), 1.2, { partials: [[1, 1], [2.76, .3]], k: 3, amp: amp * rr(.2, .5) }), s = Math.floor(t * 48000); for (let j = 0; j < b.length && s + j < o.length; j++) o[s + j] += b[j]; } return o; };
// a blade: the long metallic ring of steel (drawn, laid against the neck)
const shing = (amp = 1) => mixb(noise(.5, { hp: 3000, lp: 11000, e: env.pluck(6), amp: amp * .5 }), bell(2350, 2.4, { partials: [[1, 1], [1.53, .5], [2.31, .35], [3.4, .2]], k: 1.8, amp: amp * .35 }));
// the sword on stone: a hard clank, its ring, two bounces
const clank = (amp = 1) => mixb(click(amp), noise(.08, { hp: 1200, lp: 9000, e: env.pluck(40), amp: amp * .8 }), clang(note(86), amp * .5), bell(1750, 2.2, { partials: [[1, 1], [1.6, .5], [2.7, .3]], k: 2, amp: amp * .3 }), drum(180, amp * .4, .1));
// a crowd of crickets and the night air (the forest)
const crickets = (dur, amp = 1) => { const o = new Float32Array(Math.floor(dur * 48000)); for (let t = 0; t < dur; t += rr(.18, .4)) { const f = rr(4200, 5200); const b = tone(.07, f, { e: env.hann(), amp: amp * rr(.15, .4), fm: (x) => .3 * Math.sin(x * TAU * 60) }), s = Math.floor(t * 48000); for (let j = 0; j < b.length && s + j < o.length; j++) o[s + j] += b[j]; } return o; };
// the heartbeat: beats from t0 to t1, the interval shrinking from d0 to d1
const heartbeats = (t0, t1, d0, d1, amp = 1) => { let t = t0; while (t < t1) { const k = (t - t0) / (t1 - t0); T.at(t, heart(amp * (.7 + .3 * k)), .16, 0); t += lerp(d0, d1, k); } };
const lerp = (a, b, k) => a + (b - a) * k;

// ================= the hook: Kailash; the son's light leaves; his parents come; the pillar =================
T.at(0, drone(TL.HOME + .4, note(38), .45), .1, 0);
T.at(.2, wind(TL.HOME + .5, 1, .6), .06, 0);
T.at(1.1, mixb(whoosh(TL.ANGER0 - .8, 600, 3000, .6), sparkle(1.4, .4)), .08, -.2);
T.at(TL.ANGER0 - .05, mixb(thud(.7), braam(.5, 2.4)), .12, 0);
T.at(TL.HOME, mixb(whoosh(1.6, 3000, 500, .5), shimmer(2, [note(76), note(80), note(83)], .5, .12)), .08, 0);
T.at(TL.NEVER - .1, mixb(sub(1.1, 3.4), gong(.9, 6), om(3, 110, .5), shimmer(2.4, [note(72), note(76), note(79), note(84)], .7, .08)), .17, 0);
// ================= the race =================
T.at(TL.RACE, mixb(templeBell(64, .6, 5), wind(TL.COND - TL.RACE, 2, .5)), .07, 0);
T.at(TL.RACE + 1, pop(.6), .06, -.3); T.at(TL.RACE + 1.2, pop(.6), .06, .3);
T.at(TL.FIRST - .1, mixb(stamp(1), drum(56, .7, .4)), .13, 0);
T.at(TL.COND, whoosh(.9, 400, 2400, .5), .06, 0);
T.at(TL.EARTH - .4, mixb(riser(1.6, .35), sparkle(1.6, .35)), .06, 0);
T.at(TL.KART, mixb(whoosh(1.8, 500, 4000, .8), drum(44, .8, .8)), .12, 0);
// Ganesha circles his parents seven times
T.at(TL.GAN - .1, mixb(templeBell(62, .6, 5), drone(TL.WON - TL.GAN, note(45), .35)), .08, 0);
{ const a = TL.WALKED - .1, b = TL.SEVEN + .5; for (let i = 0; i < 7; i++) T.at(a + (b - a) * (i + 1) / 7 - .05, chime(note(72 + [0, 2, 4, 5, 7, 9, 12][i]), .45, 2.2), .06, -.4 + i * .13); }
T.at(TL.FEET - .05, mixb(templeBell(57, .7, 6), shimmer(2.4, [note(69), note(73), note(76), note(81)], .6, .1)), .1, 0);
T.at(TL.SIDDHI - .2, mixb(sparkle(2.4, .7), templeBell(67, .6, 5)), .1, 0);
// back from the ends of the earth; Narada; the trick
T.at(TL.RET, whoosh(1.2, 4000, 600, .6), .08, 0);
T.at(TL.NARADA - .3, mixb(whoosh(.5, 2000, 600, .4), chime(note(88), .4, 2)), .07, -.2);
T.at(TL.TRICK - .05, mixb(stamp(1.1), braam(.6, 2.2)), .15, 0);
// anger: he leaves for Krauncha
T.at(TL.ANG, mixb(drone(TL.GRIEF - TL.ANG, note(36), .5), wind(TL.GRIEF - TL.ANG, 4, .7)), .08, 0);
T.at(TL.MOMENT - .05, mixb(thud(.9), drum(42, .9, 1)), .13, 0);
T.at(TL.BOWED, templeBell(55, .5, 4), .06, 0);
T.at(TL.BOWED + .85, mixb(whoosh(TL.KRAUNCHA - TL.BOWED, 3000, 500, .7), sparkle(1, .3)), .09, 0);
T.at(TL.KRAUNCHA, mixb(pop(.7), drum(50, .6, .6)), .09, 0);
// Parvati's grief; the gods and sages; the parents come
T.at(TL.GRIEF, mixb(wind(TL.SENT - TL.GRIEF + .5, 5, .6), chime(note(69), .35, 3)), .06, 0);
T.at(TL.GODS - .3, mixb(...Array.from({ length: 10 }, (_, i) => noise(1.4, { hp: 1500, lp: 7000, e: env.hann(), amp: .08 }))), .07, 0);
T.at(TL.GODS - .3, sparkle(1.8, .5), .07, 0);
T.at(TL.LISTEN - .05, mixb(stamp(1.1), drum(48, .8, .6)), .14, 0);
T.at(TL.CAME, mixb(shimmer(2.6, [note(72), note(76), note(79)], .5, .2), whoosh(TL.MOVED - TL.CAME, 2600, 500, .5)), .08, 0);
T.at(TL.THEMSELVES - .1, templeBell(60, .7, 6), .09, 0);
T.at(TL.YOJ - .1, mixb(whoosh(1.6, 600, 2400, .5), tick(.6)), .07, .3);
// the pillar of light; the moons
T.at(TL.STAYED, riser(TL.LIGHT - .45 - TL.STAYED, .6), .07, 0);
T.at(TL.LIGHT - .45, mixb(sub(1.2, 3.5), gong(1, 7), om(4, 110, .5), shimmer(2.4, [note(72), note(76), note(79), note(84)], .7, .08)), .17, 0);
T.at(TL.MALLI, templeBell(67, .7, 5), .08, 0);
T.at(TL.NEW - .2, mixb(whoosh(1.5, 400, 2000, .4), chime(note(76), .5, 3)), .07, -.2);
T.at(TL.FULL - .15, mixb(whoosh(1.5, 400, 2000, .4), chime(note(83), .6, 3), chime(note(88), .4, 3)), .07, .2);
// today: the temple; the ask
T.at(TL.TODAY - .05, mixb(templeBell(55, 1, 6), conch(2.4, 311, .55), whoosh(2.2, 300, 2400, .5)), .15, 0);
T.at(TL.TWELVE - .1, pop(.7), .06, 0);
T.at(TL.ASK, templeBell(64, .6, 5), .07, 0);
T.at(TL.TAG - .05, mixb(stamp(.9), drum(56, .6, .4)), .12, 0);
// Part 2: the king and the sword
T.at(TL.P2 - .1, mixb(whoosh(.7, 2600, 400, .6), drone(TL.CARD - TL.P2 + .3, note(38), .5), fire(TL.CARD - TL.P2, .3, .4)), .12, 0);
T.at(TL.P2 + .1, mixb(stamp(1.1), drum(44, .9, .8)), .14, 0);
heartbeats(TL.P2 + .3, TL.NECKW + .2, .9, .4, 1);
T.at(TL.KINGW, shing(.9), .1, .15);
T.at(TL.NECKW - .1, mixb(whine(.5, .7), thud(.7)), .09, 0);
// the card, with a bed under it
T.at(TL.CARD - .3, mixb(whoosh(.7, 400, 3200), drone(TL.END - TL.CARD + .3, note(50), .5), om(TL.END - TL.CARD + .3, 110, .28)), .1, 0);
T.at(TL.CARD + .35, mixb(...[62, 67, 71, 74].map((m) => bell(note(m), 2.6, { partials: [[1, 1], [2, .35], [3, .12]], k: 1.2, amp: .7 }))), .1, 0);
T.at(TL.CARD + 3.1, mixb(...[57, 62, 66, 69].map((m) => bell(note(m), 3, { partials: [[1, 1], [2, .35], [3, .12]], k: 1, amp: .55 }))), .09, 0);

T.write('assets/mk1_sfx.wav');
console.log('assets/mk1_sfx.wav', END.toFixed(2), 's');

// ---------- 3. the mix (voice padded before the split, so the score stays up under the card) ----------
const D = END.toFixed(3), score = existsSync('assets/mk1_score_cut.wav') && !args.noscore ? 'assets/mk1_score_cut.wav' : null;
const inputs = ['-i', 'assets/mk1_vo.wav', '-i', 'assets/mk1_sfx.wav', ...(score ? ['-i', score] : [])];
const fc = score
  ? `[0:a]volume=1.15,apad=whole_dur=${D},asplit[v][vk];[1:a]volume=0.8[s];[2:a]volume='if(gte(t,${TL.CARD.toFixed(2)}),1.1,0.55)':eval=frame[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=450:makeup=1[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`
  : `[1:a]volume=0.95[s];[0:a]apad=whole_dur=${D}[v];[v][s]amix=inputs=2:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`;
execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/mk1_mix.wav']);
console.log('assets/mk1_mix.wav', score ? '(with the score)' : '(voice + SFX)');
