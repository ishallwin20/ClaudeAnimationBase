// chutki_sfx.mjs: the sound for "Everyone got a job serving RAM. HANUMAN got… NOTHING." (src/scenes/chutki.js, ad 117,
// no voice) → assets/chutki_sfx.wav (then ffmpeg loudnorm → assets/chutki_mix.wav). Times are the scene's constants
// (keep them in sync). The Hanuman series' retro synth foley over mild beds: a court pad by day, crickets and a soft
// drone at night, a warm swell for the twist, a music box under the ask and the card. The motif: every SNAP (a sharp
// finger click with a sparkle) and Ram's YAWN answering it.
import { track, tone, noise, bell, mixb, env, whoosh, plink, squeak, click, slide, chime, drum, note, seed, rnd, clamp, laughter, chirp, SR } from './sfx.mjs';

const SMALL = 2.2, TEAR = 2.9;
const B0 = 4.6;
const C0 = 9.6, POPS = [10.2, 10.6, 11.0, 11.4, 11.8, 12.2, 12.6, 13.0], FIVE = 13.6;
const D0 = 14.8, END_D = 17.6;
const E0 = 19.6, YAWN1 = 20.5, EAR = 21.5, BULB = 22.6;
const F0 = 24.2, SNAP1 = 24.75, LISTF = 26.2, ROW = 26.8;
const G0 = 29.4, BFLY = 30.0, LAND = 31.0, GLANCE = 31.8, GYAWN = 33.0, GSNAP = 33.25;
const H0 = 34.8;
const I0 = 39.8, ISNAPS = Array.from({ length: 7 }, (_, i) => I0 + .7 + i * .62);
const J0 = 45.0, JSNAPS = [45.5, 46.9, 48.3, 49.7], WAKE = 46.4;
const K0 = 50.6, PEEK = 52.2;
const L0 = 56.0, OPEN = 56.5, MELT = 57.7, LEAD = 59.0;
const M0 = 61.4, PULL = 62.6, FAKE = 63.3, MSNAP = 64.2;
const N0 = 66.6, NYAWN = 67.0, NSNAP = 68.2, CHIPS = 68.6, CARD = 71.6, END = 75.2;
const LSNAPS = Array.from({ length: 4 }, (_, i) => L0 + .2 + i * .9).filter(s => s < LEAD);

const T = track(END);
seed(117);
function voice(syl, f0, { amp = 1, fall = .1, rise = 0, shake = 0 } = {}) {
  const D = Math.max(...syl.map(([s, d]) => s + d)) + .1, o = new Float32Array(Math.round(D * SR));
  let ph = 0, l = 0;
  for (let i = 0; i < o.length; i++) {
    const t = i / SR, s = syl.find(([a, d]) => t >= a && t < a + d);
    if (!s) { o[i] = 0; continue; }
    const [a, d, pm, br] = s, k = (t - a) / d, e = clamp(k / .12) * clamp((1 - k) / .25);
    ph += f0 * pm * (1.04 - fall * k + rise * k) * (1 + .012 * Math.sin(t * 38) + shake * .04 * Math.sin(t * 2 * Math.PI * 7)) / SR;
    const x = 2 * (ph - Math.floor(ph)) - 1, fc = 600 + br * 2400 * Math.sin(Math.PI * clamp(k * 1.3)), al = 1 - Math.exp(-2 * Math.PI * fc / SR);
    l += al * (x * e - l); o[i] = l * amp;
  }
  return o;
}
const talk = (dur, f, { gap = .16, amp = 1, br = .5, fall = .1 } = {}) =>
  voice(Array.from({ length: Math.max(1, Math.floor(dur / gap)) }, (_, i) => [i * gap, gap * .72, 1 + .14 * Math.sin(i * 2.3) - (i % 5 === 4 ? .12 : 0), br]), f, { amp, fall });
const HANU = 230, RAMF = 150, SITAF = 290, BROF = [170, 200, 185];
const giggle = (f, amp = 1, n = 4) => voice(Array.from({ length: n }, (_, i) => [i * .11, .08, 1.25 - i * .04, .7]), f, { amp, fall: .2 });
const huh = (f, amp = 1) => voice([[0, .32, 1, .6]], f, { amp, rise: .9, fall: 0 });
const aww = (f, amp = 1) => voice([[0, .6, 1.1, .3]], f, { amp, fall: .45 });
const hmph = (f, amp = 1) => voice([[0, .12, 1.1, .4], [.16, .28, .95, .3]], f, { amp, fall: .3 });
const sob = (f, amp = 1) => voice([[0, .22, 1.2, .3], [.3, .22, 1.15, .3], [.62, .5, 1.1, .3]], f, { amp, fall: .3, shake: 1 });
// a yawn: a rising "aaah" that sinks into "mm" (d seconds)
const yawn = (f, d = 1.1, amp = 1) => voice([[0, d * .75, 1.25, .45], [d * .75, d * .25, .8, .15]], f, { amp, rise: .25, fall: .55 });
// the snap: a dry finger click, a little thump of the palm, a sparkle on top
const snap = (amp = 1, bright = 1) => mixb(click(amp), noise(.05, { hp: 1800, lp: 9000, e: env.pluck(90), amp: amp * .8 }), tone(.05, 160, { e: env.pluck(60), amp: amp * .4 }), plink(note(98), amp * .18 * bright), plink(note(103), amp * .1 * bright));
const pop = (f = 900, amp = 1) => mixb(squeak(f * .6, f * 1.6, .07, amp), plink(f * 1.5, amp * .5));
const pad = (dur, ms, amp = 1, a = 1.2, r = 1.4) => mixb(...ms.map((m, i) => tone(dur, t => note(m) * (1 + .003 * Math.sin(t * 2 + i)), { type: 'tri', e: env.swell(a, r), amp: amp / ms.length })));
const musicBox = f => bell(f, 1.6, { partials: [[1, 1], [3.0, .25], [5.1, .08]], k: 2.6 });
const harp = f => mixb(tone(1.2, f, { type: 'tri', e: env.pluck(3.5), amp: 1 }), tone(.6, f * 2, { e: env.pluck(8), amp: .25 }));
const drone = (dur, root = 50, amp = 1) => mixb(...[[root, .5], [root + 7, .4], [root + 12, .3]].map(([m, a]) => tone(dur, t => note(m) * (1 + .002 * Math.sin(t * 1.3 + m)), { type: 'tri', e: env.swell(1, 1.2), amp: amp * a })));
const swell = (dur, ms, amp = 1) => mixb(...ms.map((m, i) => tone(dur, note(m), { type: 'tri', e: env.swell(dur * .45, dur * .5), amp: amp / ms.length })));
const rustle = (dur, amp = 1) => noise(dur, { hp: 1500, lp: 6000, e: env.swell(.05, .1), amp });
const crickets = (a, b, amp = 1) => { for (let t = a + .2; t < b - .2; t += .55 + rnd() * .5) T.at(t, mixb(...[0, .06, .12].map(d => tone(.04, 4400 + rnd() * 300, { e: env.hann(), amp: .5 }))), .02 * amp, rnd() * 1.2 - .6); };
const flutter = (dur, amp = 1) => { const o = []; for (let t = 0; t < dur; t += .07) o.push(noise(.04, { hp: 900, lp: 3500, e: env.hann(), amp })); const b = new Float32Array(Math.round((dur + .1) * SR)); o.forEach((x, i) => b.set(x, Math.round(i * .07 * SR))); return b; };
const rooster = (amp = 1) => voice([[0, .18, 1.0, .9], [.2, .16, 1.3, .9], [.4, .55, 1.45, .9], [.98, .3, 1.1, .8]], 520, { amp, fall: .25 });
const creak = (amp = 1) => tone(.7, t => 180 + 90 * Math.sin(t * 9) + 60 * t, { type: 'saw', e: env.swell(.05, .2), amp: amp * .25 });
const boing = (amp = 1, f = 220) => tone(.35, t => f * (1 + 2.2 * t) * (1 + .18 * Math.sin(t * 2 * Math.PI * 18) * Math.exp(-t * 6)), { type: 'tri', e: env.pluck(6), amp });
const slideDown = (amp = 1) => tone(.9, t => 900 * Math.pow(.42, t / .9), { type: 'sine', e: env.swell(.05, .2), fm: t => .02 * Math.sin(t * 2 * Math.PI * 6), amp });

// ================= A · the hook: left off the list =================
T.at(0, pad(B0 + .2, [52, 59, 64, 67], 1, .2, 1), .05, 0);
T.at(.3, rustle(1.6, .6), .04, 0);
T.at(SMALL, mixb(pop(1100, .8), plink(note(84), .5)), .08, 0);
T.at(TEAR - .4, slideDown(1), .1, 0);
T.at(TEAR + .1, sob(HANU, .9), .09, 0);
T.at(B0 - .3, whoosh(.6, 400, 3000), .12, 0);

// ================= B · the court: Hanuman does everything; the others pout =================
T.at(B0, pad(C0 - B0, [57, 64, 69, 73], 1, .4, .8), .06, 0);
for (let t = B0 + .2; t < C0 - .4; t += .35) T.at(t, noise(.18, { hp: 600, lp: 3000, e: env.hann(), amp: .5 }), .03, .4);   // the fan
T.at(B0 + .8, mixb(pop(900, .5), plink(note(88), .4)), .06, .3); T.at(B0 + 2.8, mixb(pop(900, .5), plink(note(88), .4)), .06, .3);
T.at(B0 + .5, giggle(HANU, .9, 5), .1, .4);
T.at(B0 + 1.8, hmph(SITAF, .9), .1, -.5); T.at(B0 + 2.3, hmph(BROF[0], .9), .09, -.6); T.at(B0 + 2.7, hmph(BROF[1], .8), .08, -.7);
T.at(C0 - .3, whoosh(.6, 300, 2200), .12, 0);

// ================= C · the huddle: every seva claimed =================
T.at(C0, drone(5.4, 45, .8), .05, 0);
T.at(C0 + .1, giggle(SITAF, .6, 3), .07, -.4); T.at(C0 + .3, voice([[0, .1, 1, .3], [.14, .1, 1.1, .3]], BROF[2], { amp: .6 }), .06, .4);
POPS.forEach((p, i) => T.at(p, mixb(pop(700 + i * 90, .9), plink(note(76 + [0, 2, 4, 7, 9, 12, 14, 16][i]), .5)), .1, (i % 2 ? .3 : -.3)));
T.at(FIVE, mixb(click(1), noise(.08, { hp: 800, lp: 6000, e: env.pluck(30), amp: 1 })), .2, 0);   // the high-five
T.at(FIVE + .05, mixb(chime(note(88), .8, 1.2), giggle(SITAF, .8, 5)), .1, 0);
T.at(FIVE + .1, giggle(BROF[0], .7, 4), .07, .3);

// ================= D · he reads it twice =================
T.at(D0, pad(E0 - D0, [52, 55, 59, 64], 1, .8, .8), .05, 0);
T.at(D0 + .3, rustle(1.3, .7), .05, 0); T.at(D0 + 1.7, rustle(1.1, .7), .05, 0);
T.at(END_D, slideDown(1), .09, 0);
T.at(END_D + .3, sob(HANU, 1), .09, 0);
T.at(E0 - .3, whoosh(.6, 400, 2800), .1, 0);

// ================= E · Ram yawns; the ear; the bulb =================
T.at(YAWN1, yawn(RAMF, 1.3, 1), .16, -.3);
T.at(EAR, boing(.8, 520), .09, .3);
T.at(EAR + .3, tone(.8, t => 300 + 200 * t, { type: 'tri', e: env.swell(.1, .2), amp: .4 }), .05, .3);   // the slow turn
T.at(BULB, mixb(chime(note(91), 1, 1.4), plink(note(103), .6)), .16, .3);
T.at(BULB + .2, huh(HANU, .9), .1, .3);

// ================= F · SNAP! and his own row =================
T.at(F0 - .2, yawn(RAMF, 1.0, .8), .12, -.3);
T.at(F0 + .05, slide(.5, 300, 900, .5), .08, .3);   // the jump
T.at(SNAP1, snap(1), .34, .1);
T.at(SNAP1 + .35, huh(RAMF, .8), .09, -.3);
T.at(SNAP1 + .9, giggle(HANU, 1, 5), .12, .3);
T.at(LISTF, whoosh(.4, 900, 4000), .08, 0);
T.at(ROW, mixb(pop(1000, 1), chime(note(93), 1, 1.6)), .16, 0);
T.at(ROW + .1, mixb(...[note(88), note(93), note(97), note(100)].map((f, i) => { const b = bell(f, 1, { partials: [[1, 1], [3, .2]], k: 3 }); const o = new Float32Array(b.length + Math.round(i * .07 * SR)); o.set(b, Math.round(i * .07 * SR)); return o; })), .08, 0);
T.at(G0 - .3, whoosh(.6, 400, 3000), .1, 0);

// ================= G · all day: the stare, the butterfly, a tiny yawn, SNAP =================
T.at(G0, pad(H0 - G0, [57, 62, 66, 69], 1, .5, .8), .05, 0);
T.at(BFLY, flutter(LAND - BFLY + .2, .6), .05, .5);
T.at(LAND, plink(note(96), .5), .06, .2);
T.at(GLANCE, mixb(plink(note(72), .5), plink(note(67), .5)), .07, -.2);   // Ram's side-eye
T.at(GLANCE + .4, squeak(1400, 1800, .1, .5), .04, -.2);   // a bead of sweat
T.at(GYAWN, yawn(RAMF, .7, .7), .11, -.3);
T.at(GSNAP, snap(1), .32, .2);
T.at(GSNAP + .1, flutter(.6, .6), .05, .5);
T.at(GSNAP + .4, giggle(HANU, .9, 4), .1, .2);
T.at(H0 - .3, whoosh(.6, 300, 1800), .1, 0);

// ================= H · night: sent out =================
T.at(H0, drone(I0 - H0 + 10.6, 43, .8), .05, 0);   // the night drone runs under H, I and J
crickets(H0, K0, 1);
T.at(H0 + .3, noise(.7, { hp: 2500, lp: 7000, e: env.swell(.1, .4), amp: .6 }), .05, -.2);   // Sita's "shh"
T.at(H0 + 1.9, talk(2.2, HANU, { gap: .15, br: .6 }), .1, .2);
T.at(H0 + 4.4, mixb(thudish(), click(.6)), .1, -.2);   // the door shuts
function thudish() { return mixb(tone(.3, t => 90 * Math.exp(-t * 5) + 40, { e: env.pluck(10), amp: 1 }), noise(.12, { lp: 500, e: env.pluck(25), amp: .6 })); }

// ================= I · snapping all night =================
ISNAPS.forEach((s, i) => T.at(s, snap(.9, .8), .26, i % 2 ? -.2 : .2));
T.at(I0 + 3.2, voice([[0, .5, 1, .2]], HANU, { fall: .4, amp: .5 }), .05, 0);   // a sleepy "mm"
T.at(J0 - .3, whoosh(.5, 300, 1200), .06, 0);

// ================= J · inside: one yawn for every snap =================
JSNAPS.forEach(s => { T.at(s, snap(.6, .5), .14, -.7); T.at(s + .3, yawn(RAMF, 1.0, 1), .15, 0); });
T.at(WAKE, huh(SITAF, .9), .1, .5);
T.at(WAKE + 2, voice([[0, .3, 1.1, .5], [.35, .3, 1.0, .5]], SITAF, { amp: .6, fall: .2 }), .07, .5);

// ================= K · the twist: no snap goes to waste =================
T.at(K0 - .1, yawn(RAMF, 1.3, .9), .12, 0);
T.at(K0, swell(5.6, [50, 57, 62, 66, 69], 1), .1, 0);
[0, .6, 1.2, 1.8, 2.6, 3.2].forEach((d, i) => T.at(PEEK - .4 + d, harp(note([69, 72, 76, 74, 72, 69][i])), .08, (i % 2 ? .2 : -.2)));
T.at(PEEK + .6, mixb(pop(900, .5), plink(note(88), .4)), .06, 0);

// ================= L · dawn =================
T.at(L0, rooster(1), .06, .6);
T.at(L0 + .2, pad(M0 - L0, [55, 62, 67, 71], 1, .8, .8), .05, 0);
for (let t = L0 + .4; t < M0 - .4; t += 1.1 + rnd() * .6) T.at(t, mixb(chirp(.6), chirp(.4)), .03, rnd() - .5);
T.at(OPEN, creak(1), .08, -.3);
LSNAPS.forEach(s => T.at(s, snap(.5, .4), .14, .2));
T.at(L0 + .5, voice([[0, .6, 1, .2]], HANU, { fall: .3, amp: .4 }), .04, .2);   // snoring "mm"
T.at(MELT, aww(SITAF, .9), .1, -.2);
T.at(LEAD + .1, mixb(boing(.6, 400), giggle(HANU, 1, 5)), .1, .2);
T.at(M0 - .3, whoosh(.6, 400, 3000), .1, 0);

// ================= M · his row; the fake yawn, the wink, the snap, the laugh =================
T.at(M0, mixb(chime(note(93), 1, 1.6), plink(note(100), .5)), .1, 0);
T.at(M0, pad(N0 - M0, [57, 64, 69, 73], 1, .6, .8), .05, 0);
T.at(PULL, whoosh(.5, 600, 2400), .08, 0);
T.at(FAKE, yawn(RAMF, .6, .8), .12, -.3);
T.at(FAKE + .5, plink(note(100), .7), .1, -.3);   // the wink
T.at(MSNAP, snap(1), .32, .2);
T.at(MSNAP + .2, mixb(giggle(RAMF, .9, 6), giggle(HANU, 1, 6)), .12, 0);
T.at(MSNAP + .3, laughter(1.2, .6), .05, 0);
T.at(N0 - .3, whoosh(.6, 400, 3000), .1, 0);

// ================= N · the ask; the card =================
[0, .5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0].forEach((d, i) => T.at(N0 + .3 + d * .5, musicBox(note([76, 79, 81, 79, 76, 74, 72, 74, 76, 79, 81, 84, 81, 79, 76, 74, 72][i])), .07, (i % 2 ? .2 : -.2)));
T.at(NYAWN, yawn(HANU, .9, .9), .12, 0);
T.at(NSNAP, snap(1), .32, .2);
T.at(NSNAP + .3, giggle(HANU, 1, 4), .1, .2);
[0, .3, .6, .9].forEach((d, i) => T.at(CHIPS + d, pop(700 + i * 120, .9), .12, [-.5, .4, -.4, .3][i]));
T.at(CHIPS + 1.2, huh(HANU, .9), .08, 0);
// the card: the music box goes on under it (the card is not plain: owner, 25 Nov)
T.at(CARD, mixb(chime(note(88), 1, 2), pad(END - CARD, [52, 59, 64, 68], 1, .6, 1.2)), .1, 0);
[0, .45, .9, 1.35, 1.8, 2.25, 2.7, 3.15].forEach((d, i) => T.at(CARD + .4 + d, musicBox(note([72, 76, 79, 84, 83, 79, 76, 72][i])), .06, (i % 2 ? .2 : -.2)));

T.write('assets/chutki_sfx.wav');
