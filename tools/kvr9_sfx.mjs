// kvr9_sfx.mjs: the sound of "Kanha vs Radha" #9, Say Krishna (src/scenes/kvr_parrot.js), 25.4 s. No voice: the kids
// "talk" in pitched blips (Kanha mid, Radha higher); the parrot really "says" its words as chirped syllables (Ra-dhe
// Ra-dhe, Krish-na) a phone speaker can play. Birds; Kanha's teaching; the parrot's breath and "Radhe Radhe!" with a
// flutter; his stomp and "No! KRISH-NA!!"; "RADHE RADHE!!" in his face, a storm of wingbeats and feathers; a deflating
// slide; Radha's skipping feet and payal; the swoon in Kanha's own lower, dreamy voice with heart plinks; his panic and a
// kettle whistle; "So YOU taught him!", the parrot's two nods; his innocent whistle; the hop onto her head; "Say…
// Krishna."; "KRISH-NA! KRISH-NA!"; a sting; "HEY!!"; a sulky hmph and puffed cheeks; their giggles.
//   node tools/kvr9_sfx.mjs → assets/kvr9_sfx.wav
import { track, seed, rnd, note, tone, env, mixb, plink, squeak, thud, slide, shimmer, whoosh, click, noise, chirp, clamp } from './sfx.mjs';
seed(97);
const DUR = 25.4, T = track(DUR);
const babble = (t0, t1, base, pan, { gap = .085, spread = 5, type = 'tri', amp = .26, q = false, fall = 0 } = {}) => {
  for (let t = t0; t < t1 - .04; t += gap * (.85 + rnd() * .35)) {
    const last = t + gap * 1.3 >= t1, m = base + Math.round((rnd() - .5) * spread) + (q && last ? 5 : 0) - fall * (t - t0) / (t1 - t0), d = .055 + rnd() * .03, f = note(m);
    T.at(t, mixb(tone(d, x => f * (1 + .06 * x / d), { type, e: env.hann(), amp: 1 }), tone(d, 2 * f, { e: env.hann(), amp: .18 })), amp, pan);
  }
};
const giggle = (t0, n, top, pan, g = .14) => { for (let i = 0; i < n; i++) { const t = t0 + i * .26; [top, top - 2, top - 4].forEach((m, j) => T.at(t + j * .07, tone(.07, note(m - (i % 2)), { type: 'tri', e: env.hann(), amp: 1 }), g, pan)); } };
const whistle = (t0, seq, pan, g = .06) => { let t = t0; for (const [m, d] of seq) { const f = note(m); T.at(t, tone(d, x => f * (1 + .012 * Math.sin(x * 34)), { type: 'sine', e: (x, D) => clamp(x / .04) * clamp((D - x) / .06), amp: 1 }), g, pan); t += d + .03; } };
const patter = (t0, t1, pan) => { for (let t = t0; t < t1; t += .14) { T.at(t, tone(.05, x => 240 * Math.exp(-x * 30) + 120, { e: env.pluck(40), amp: 1 }), .1, pan); T.at(t + .01, plink(note(103 + Math.floor(rnd() * 3))), .025, pan); } };
// the parrot's voice: a raspy chirped syllable (a saw and a square-ish buzz, a fast flutter), sliding from m0 to m1;
// cons: a breathy consonant in front ('dh', 'kr', 'sh')
const syl = (t, m0, m1, d, pan, g = .2, cons = null, vib = 28) => {
  if (cons) T.at(t - .03, noise(.05, { hp: cons === 'sh' ? 2600 : 1200, lp: cons === 'sh' ? 8000 : 4000, e: env.hann(), amp: 1 }), g * .5, pan);
  const f = x => note(lerp(m0, m1, x / d)) * (1 + .035 * Math.sin(x * TAU * vib));
  T.at(t, mixb(tone(d, f, { type: 'saw', e: (x, D) => clamp(x / .015) * clamp((D - x) / .04), amp: .55 }), tone(d, x => f(x) * 2, { type: 'tri', e: (x, D) => clamp(x / .015) * clamp((D - x) / .04), amp: .35 })), g, pan);
};
const lerp = (a, b, k) => a + (b - a) * k, TAU = Math.PI * 2;
const radhe = (t, base, pan, g = .2, k = 1) => { syl(t, base, base + 2, .12 * k, pan, g); syl(t + .17 * k, base - 1, base - 4, .2 * k, pan, g, 'dh'); syl(t + .46 * k, base + 1, base + 3, .12 * k, pan, g); syl(t + .63 * k, base, base + 4, .28 * k, pan, g, 'dh'); };
const krishna = (t, base, pan, g = .2) => { syl(t, base + 1, base + 3, .1, pan, g, 'kr'); T.at(t + .1, noise(.11, { hp: 2600, lp: 8000, e: env.hann(), amp: 1 }), g * .6, pan); syl(t + .22, base, base + 4, .2, pan, g, null); };
// wingbeats: a puff of air each drawing
const flutter = (t0, t1, pan, g = .08) => { for (let t = t0; t < t1; t += .1) T.at(t, noise(.08, { hp: 300, lp: 2200, e: env.pluck(30), amp: 1 }), g * (.7 + rnd() * .5), pan); };
const KP = -.4, RP = .45, PP = .05, PH = .45;   // the parrot on the flute, then on her head

// a garden: birds now and then, a soft air
T.at(0, noise(DUR, { hp: 300, lp: 1400, e: env.swell(.3, .5), amp: 1 }), .011, 0);
for (let t = .6; t < DUR - .5; t += 1.6 + rnd() * 1.6) { const n = 2 + Math.floor(rnd() * 2); for (let i = 0; i < n; i++) T.at(t + i * .11, chirp(1), .018, .7 - rnd() * 1.4); }

// 0–3.4 "Say… / KRISHNA." (slow, the teacher)
babble(.15, .6, 74, KP, { gap: .12, spread: 2, amp: .24 });
babble(.9, 1.85, 72, KP, { gap: .16, spread: 4, amp: .28 }); T.at(.9, slide(.3, note(70), note(77)), .05, KP);
// 3.0 the parrot's breath in; 3.5 "Radhe Radhe!" with a flutter, a note plink; Kanha's "!"
T.at(3.0, noise(.4, { hp: 800, lp: t => 1500 + 3000 * t, e: env.hann(), amp: 1 }), .04, PP);
radhe(3.5, 90, PP, .2); flutter(3.5, 4.4, PP, .07);
T.at(3.62, squeak(700, 1200, .1), .07, KP); T.at(3.62, plink(note(96)), .06, KP);
T.at(4.6, slide(.45, note(79), note(72)), .05, KP);   // deadpan
// 5.6 the stomp, "No!" 6.3 "KRISH-NA!!"; the parrot blown back
T.at(5.6, thud(1), .2, KP); babble(5.62, 5.95, 80, KP, { gap: .1, spread: 2, amp: .3 });
babble(6.3, 7.6, 78, KP, { gap: .14, spread: 5, amp: .32, fall: 3 }); T.at(6.3, slide(.18, note(74), note(84)), .07, KP);
T.at(5.72, whoosh(.35, 600, 2400), .05, PP); T.at(5.72, squeak(1400, 900, .1), .06, PP);
// 7.9 a deep breath; 8.7 "RADHE RADHE!!" right in his face: louder, higher, a storm of wings and feathers
T.at(7.9, noise(.7, { hp: 700, lp: t => 1200 + 2600 * t, e: env.hann(), amp: 1 }), .06, PP);
radhe(8.7, 93, PP - .1, .28, .9); flutter(8.7, 10.1, PP - .15, .13);
T.at(8.75, whoosh(.6, 900, 3800), .06, KP); for (let i = 0; i < 6; i++) T.at(8.8 + i * .12, plink(note(98 + (i % 3) * 2)), .02, KP + .1);
T.at(9.7, slide(.6, note(76), note(64)), .05, KP);   // a deflating slide
// 10.0 Radha skips in, her payal ringing; 11.3 her "aww"
patter(10.0, 10.85, .8); T.at(10.9, plink(note(101)), .04, RP);
T.at(11.35, slide(.35, note(84), note(96)), .07, RP);
// 11.1 the swoon, in HIS lower, dreamier voice: Raa-dhe… Raa-dhe… Raa-dheeee… with heart plinks
const dreamy = (t, base, last = 1) => { syl(t, base + 1, base + 3, .26, PP, .16, null, 7); syl(t + .34, base + 2, base - 3, .4 * last, PP, .16, 'dh', 6); };
dreamy(11.25, 77); dreamy(12.25, 78); dreamy(13.35, 79, 2.2);
[11.6, 12.15, 12.7, 13.25, 13.8, 14.3].forEach((t, i) => T.at(t, plink(note(91 + (i % 3) * 3)), .05, PP));
// 11.6 his shock, 12.2 the panic ("no no no", a kettle whistle as he goes red)
T.at(11.6, squeak(800, 1500, .12), .09, KP); T.at(11.62, plink(note(98)), .06, KP);
babble(12.2, 14.3, 82, KP, { gap: .07, spread: 6, amp: .14 });
T.at(12.4, tone(1.9, x => 1900 + 300 * Math.sin(x * 9) + 200 * x, { type: 'sine', e: env.swell(.5, .3), amp: 1 }), .02, KP);
// 14.8 "So YOU / taught him!" (smug); 15.6 the parrot nods twice: mm-hm!
babble(14.85, 15.4, 89, RP, { gap: .1, spread: 3, amp: .26 }); babble(15.6, 16.7, 87, RP, { spread: 6, amp: .25 });
syl(15.62, 92, 94, .08, PP, .13); syl(16.12, 94, 90, .12, PP, .13);
// 16.2 his innocent whistle; 16.9 her giggle
whistle(16.25, [[86, .2], [83, .2], [88, .32], [84, .4]], KP, .05);
giggle(17.0, 3, 96, RP, .11);
// 18.25 the hop onto her head: wings, a whoosh, a soft landing; her "ooh" and hearts
flutter(18.25, 18.85, .25, .1); T.at(18.3, whoosh(.5, 700, 2600), .05, .25);
T.at(18.85, tone(.2, x => 520 - 300 * x, { type: 'tri', e: env.pluck(14), amp: 1 }), .07, PH); T.at(18.9, slide(.3, note(86), note(95)), .06, RP);
[19.0, 19.3, 19.6].forEach((t, i) => T.at(t, plink(note(96 + i * 3)), .04, RP));
// 19.3 "Say…" 20.1 "Krishna." (sweetly)
babble(19.3, 19.75, 88, RP, { gap: .13, spread: 2, amp: .22 }); babble(20.1, 20.75, 86, RP, { gap: .12, spread: 3, amp: .22 });
// 21.3 "KRISH-NA! KRISH-NA!" with wings; a sting for Kanha
krishna(21.3, 91, PH, .22); krishna(21.92, 93, PH, .22); flutter(21.3, 22.6, PH, .07);
T.at(21.35, squeak(800, 1500, .12), .09, KP);
[[21.45, 64], [21.6, 63], [21.75, 67]].forEach(([t, m], i) => T.at(t, tone(i === 2 ? .45 : .12, note(m), { type: 'saw', e: env.pluck(i === 2 ? 5 : 12), amp: 1 }), .06, 0));
T.at(22.2, shimmer(.6, [96, 100, 103].map(note), .4, .05), .05, RP);   // her wink
// 23.3 "HEY!!", the landing; 24.1 hmph and puffed cheeks
babble(23.32, 23.75, 82, KP, { gap: .11, spread: 2, amp: .36 }); T.at(23.3, slide(.2, note(76), note(88)), .08, KP);
T.at(23.62, thud(.9), .18, KP);
T.at(24.1, noise(.25, { hp: 200, lp: 900, e: env.hann(), amp: 1 }), .09, KP);   // hmph
T.at(24.3, tone(.25, x => 180 + 260 * x, { type: 'sine', e: env.hann(), amp: 1 }), .1, KP);   // the cheeks blow up
// 23.8 their giggles: hers, and the parrot's little chirps
giggle(23.8, 5, 97, RP, .12);
for (let i = 0; i < 5; i++) syl(23.95 + i * .26, 96 - (i % 2) * 2, 98, .06, PH, .09);
T.write('assets/kvr9_sfx.wav');
