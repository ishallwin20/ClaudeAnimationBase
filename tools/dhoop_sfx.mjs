// dhoop_sfx.mjs: the sound of ad 133, Agarbatti Part 2 × Ganga Sutra (src/scenes/dhoop.js). Times from the voice and
// the timeline (src/scenes/dhoop_vo.js + dhoop_tl.js, loaded with vm), in step with the scene.
//   1. the score: a Lyria take (assets/dhoop_score_<n>.mp3, --take=n) laid under the picture → assets/dhoop_score_cut.wav
//   2. the SFX → assets/dhoop_sfx.wav
//   3. the mix: the voice over the SFX and the score (ducked under the voice, up under the card), -14 LUFS
//      → assets/dhoop_mix.wav
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { track, tone, noise, bell, mixb, env, whoosh, shimmer, note, seed, chime, thud, rnd, drum, om, wind, drone, crackle, fire, conch, click, chirp, plink } from './sfx.mjs';

const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const { VO, TL } = runInNewContext(readFileSync('src/scenes/dhoop_vo.js', 'utf8') + '\n' + readFileSync('src/scenes/dhoop_tl.js', 'utf8') + '\n;({ VO, TL })');
const TAU = Math.PI * 2, rr = (a, b) => a + (b - a) * rnd(), END = TL.END;

// ---------- 1. the score ----------
const take = args.take || 2, SRC = `assets/dhoop_score_${take}.mp3`;
if (existsSync(SRC)) {
  const len = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', SRC]).toString(), r = len / (END + .1), tp = r > .8 && r < 1.2 ? r : Math.min(1, r);   // a take within 20% is fitted (its last chord lands at the end); a longer one is trimmed
  const dip = (a, b, k) => `between(t,${a.toFixed(2)},${b.toFixed(2)})*${k}`;
  const vol = `volume='1-${dip(TL.PULLED - .5, TL.PULLED + .25, .5)}':eval=frame`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', SRC, '-af', `atempo=${Math.max(.5, tp).toFixed(4)},atrim=0:${END.toFixed(3)},asetpts=PTS-STARTPTS,${vol},afade=t=in:d=0.3,afade=t=out:st=${(END - 1.6).toFixed(3)}:d=1.6,apad=whole_dur=${END.toFixed(3)}`, '-ar', '48000', '-ac', '2', 'assets/dhoop_score_cut.wav']);
  console.log('assets/dhoop_score_cut.wav from', SRC, len.toFixed(1), 's');
}

// ---------- 2. the SFX ----------
const T = track(END);
seed(133);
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

// ================= hook: STOP =================
T.at(0, mixb(room(TL.OPEN + 1, .5), drone(TL.BETTER + .5, note(36), .3)), .08, 0);
T.at(0, crackle(TL.SMOKE, .12), .04, .2);
T.at(0, mixb(drum(48, 1, .9), thud(.9), noise(.4, { hp: 80, lp: 900, e: env.pluck(8), amp: .5 })), .14, 0);
T.at(TL.INSIDE - .1, mixb(popOut(.7), noise(1.2, { hp: 200, lp: 1600, e: env.swell(.3, .8), amp: .3 })), .08, .1);
// a better way: the dhoop
T.at(TL.BETTER, mixb(whoosh(1.4, 300, 2600, .4), shimmer(2.4, [note(72), note(76), note(79), note(84)], .5, .1)), .09, 0);
T.at(TL.OLDER - .1, mixb(templeBell(69, .6, 4), popOut(.5)), .09, 0);
T.at(TL.OLDER + .2, kathi(.5), .05, .3);
// x-ray: inside the agarbatti
T.at(TL.CRACK - .1, mixb(tone(1, t => 300 * Math.pow(4, t), { type: 'tri', e: env.swell(.05, .8), amp: .2 }), noise(1, { hp: 2000, lp: 8000, e: env.swell(.1, .7), amp: .25 })), .08, 0);
T.at(TL.BAMBOO1 - .05, mixb(stickClick(.8), kathi(.5)), .08, .3);
T.at(TL.CHARCOAL - .05, mixb(thud(.4), noise(.6, { hp: 150, lp: 1200, e: env.pluck(6), amp: .3 })), .07, -.3);
T.at(TL.DIPPED - .1, mixb(noise(.8, { hp: 300, lp: 2500, e: env.swell(.05, .6), amp: .35 }), tone(.6, t => 500 - 200 * t, { e: env.pluck(8), amp: .15 })), .07, 0);
T.at(TL.PERFUME - .1, shimmer(2, [note(76), note(80), note(83), note(88)], .5, .08), .08, 0);
// the smoke: 4×, benzene, a lab study, the standard
T.at(TL.SMOKE, mixb(drone(TL.BAMBOO - TL.SMOKE, note(38), .25), noise(TL.BAMBOO - TL.SMOKE, { hp: 120, lp: 900, e: env.swell(1, 1), amp: .3 })), .09, 0);
T.at(TL.X4 - .15, mixb(drum(48, 1, .8), thud(.8)), .12, 0);
T.at(TL.CIG - .2, kathi(.5), .05, .2);
T.at(TL.BENZENE - .15, mixb(drum(55, .9, .5), thud(.7), tone(1.2, t => 180 - 40 * t, { type: 'tri', e: env.pluck(3), amp: .2 })), .11, 0);
T.at(TL.CANCER - .15, mixb(popOut(.8), drum(70, .7, .2)), .1, .1);
T.at(TL.LAB - .05, mixb(tone(.9, t => 600 + 400 * t, { e: env.swell(.05, .7), amp: .15 }), tick(.4)), .07, 0);
T.at(TL.MORE - .1, mixb(drum(52, .9, .5), thud(.6)), .1, 0);
T.at(TL.STD - .05, mixb(gong(.6, 5), templeBell(64, .4, 4)), .09, 0);
T.at(TL.INSECT - .15, mixb(popOut(1), drum(70, .7, .2)), .1, 0);
// bamboo: vamsha, the family line, the grove growing; never burnt
T.at(TL.BAMBOO, mixb(wind(TL.HOMES - TL.BAMBOO + .5, 1.5, .45), scatter(TL.HOMES - TL.BAMBOO, () => chirp(rr(.15, .3)), [.6, 1.4])), .07, 0);
T.at(TL.BAMBOO + .2, scatter(TL.GROWING - TL.BAMBOO + .5, (t) => kathi(.25 + .03 * t), [.25, .55]), .05, 0);
T.at(TL.VAMSHA - .15, mixb(templeBell(62, .7, 5), shimmer(2, [note(74), note(78), note(81)], .45, .1)), .09, 0);
T.at(TL.VANSH - .1, chime(note(79), .5, 2.4), .07, 0);
T.at(TL.MANDAP - .15, mixb(popOut(.8), bell(note(76), 1.6, { partials: [[1, 1], [2.4, .4]], k: 2, amp: .5 })), .08, -.35);
T.at(TL.CRADLE - .15, mixb(popOut(.8), chime(note(84), .4, 2)), .08, .35);
T.at(TL.GROWING - .15, shimmer(2.4, [note(72), note(76), note(79), note(84)], .6, .09), .09, 0);
T.at(TL.HOMES - .1, mixb(whoosh(.8, 500, 3000, .4), stickClick(.7)), .08, 0);
T.at(TL.NEVER - .1, mixb(popOut(1), dhak(.8), thud(.6)), .11, 0);
// Charaka: the reed pulled out
T.at(TL.RECIPE - .15, mixb(room(TL.VEDIC - TL.RECIPE + .2, .45), templeBell(62, .6, 4)), .07, 0);
T.at(TL.PULLED - .4, slideOut(1), .12, .15);
T.at(TL.PULLED + .25, mixb(popOut(.9), thud(.6)), .1, .2);
T.at(TL.PULLED + .35, shimmer(2.2, [note(72), note(76), note(79), note(84)], .6, .08), .09, 0);
// the Vedic fire's ground smeared with gomaya
T.at(TL.VEDIC, mixb(templeBell(57, .8, 6), conch(1.6, 311, .15), room(TL.GS - TL.VEDIC, .4)), .09, 0);
T.at(TL.SMEARED - .5, smear(TL.GOMAYA - TL.SMEARED + .8, .6), .08, 0);
T.at(TL.GOMAYA - .1, mixb(templeBell(64, .6, 4), popOut(.4)), .08, 0);
T.at(TL.DUNG + .1, mixb(flare(.9), fire(TL.GS - TL.DUNG, .35, .4)), .09, 0);
// guggul on a dung cake
T.at(TL.GUGGUL, mixb(sizzle(1.2, .6), puff(.5), crackle(TL.GS - TL.GUGGUL, .3)), .08, 0);
T.at(TL.CAKES - .3, kathi(.5), .05, .3);
// Ganga Sutra
T.at(TL.GS - .2, mixb(whoosh(1, 400, 3000, .4), room(TL.WOMEN - TL.GS, .45), crackle(TL.WOMEN - TL.GS, .12)), .08, 0);
T.at(TL.DHOOP - .05, templeBell(69, .6, 4), .07, 0);
T.at(TL.GANGA - .15, mixb(shimmer(2.6, [note(72), note(76), note(79), note(84), note(88)], .7, .08), popOut(.6)), .1, 0);
T.at(TL.NOBAMBOO - .1, mixb(thud(.6), popOut(.7)), .09, 0);
['COWDUNG', 'GHEE', 'HERBS', 'FLOWER'].forEach((w, i) => T.at(TL[w] - .12, mixb(popOut(.8), chime(note(76 + i * 2), .35, 1.6)), .08, i % 2 ? .35 : -.35));
// the women at the ghat: a river, birds
T.at(TL.WOMEN, mixb(wind(TL.SALE - TL.WOMEN + .5, 1.5, .4), noise(TL.SALE - TL.WOMEN + .5, { hp: 200, lp: 1800, e: env.swell(.6, .8), amp: .25 }), scatter(TL.SALE - TL.WOMEN, () => chirp(rr(.15, .35)), [.4, 1.2])), .08, 0);
T.at(TL.NGO - .1, mixb(popOut(.9), templeBell(67, .5, 3)), .09, .3);
// the sale, the DM
T.at(TL.SALE, whoosh(.7, 600, 3000, .35), .07, 0);
T.at(TL.SALEW - .1, mixb(popOut(1), drum(70, .6, .2)), .1, .3);
T.at(TL.SALEW + .3, chime(note(83), .45, 2), .07, 0);
T.at(TL.DM - .05, mixb(popOut(.8), chime(note(88), .4, 2)), .08, 0);
// the ask
T.at(TL.ASK, mixb(templeBell(57, .55, 5), crackle(TL.CARD - TL.ASK, .15)), .07, 0);
T.at(TL.AGB - .1, popOut(.9), .08, -.45);
T.at(TL.DHOOP2 - .1, popOut(.9), .08, .45);
T.at(TL.COMMENTS - .2, mixb(popOut(1), chime(note(84), .5, 2)), .1, 0);
// the card, with a bed under it
T.at(TL.CARD - .3, mixb(whoosh(.7, 400, 3200), drone(END - TL.CARD + .3, note(50), .45), om(END - TL.CARD + .3, 110, .2)), .1, 0);
T.at(TL.CARD + .35, mixb(...[62, 67, 71, 74].map((m) => bell(note(m), 2.6, { partials: [[1, 1], [2, .35], [3, .12]], k: 1.2, amp: .7 }))), .1, 0);
T.at(TL.CARD + 2.6, mixb(...[57, 62, 66, 69].map((m) => bell(note(m), 3, { partials: [[1, 1], [2, .35], [3, .12]], k: 1, amp: .55 }))), .09, 0);

T.write('assets/dhoop_sfx.wav');
console.log('assets/dhoop_sfx.wav', END.toFixed(2), 's');

// ---------- 3. the mix (voice padded before the split, so the score stays up under the card) ----------
const D = END.toFixed(3), score = existsSync('assets/dhoop_score_cut.wav') && !args.noscore ? 'assets/dhoop_score_cut.wav' : null;
const inputs = ['-i', 'assets/dhoop_vo.wav', '-i', 'assets/dhoop_sfx.wav', ...(score ? ['-i', score] : [])];
const fc = score
  ? `[0:a]volume=1.15,apad=whole_dur=${D},asplit[v][vk];[1:a]volume=0.8[s];[2:a]volume='if(gte(t,${TL.CARD.toFixed(2)}),1.1,0.55)':eval=frame[m0];[m0][vk]sidechaincompress=threshold=0.04:ratio=3:attack=40:release=450:makeup=1[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`
  : `[1:a]volume=0.95[s];[0:a]apad=whole_dur=${D}[v];[v][s]amix=inputs=2:normalize=0:duration=longest,apad=whole_dur=${D},atrim=0:${D},loudnorm=I=-14:TP=-1.5:LRA=11[o]`;
execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', fc, '-map', '[o]', '-ar', '48000', '-ac', '2', 'assets/dhoop_mix.wav']);
console.log('assets/dhoop_mix.wav', score ? '(with the score)' : '(voice + SFX)');
