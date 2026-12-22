// lastdrop.js: "आख़िरी बूँद", a comic Hindi explainer of post-micturition dribble and the NHS urethral-milking fix.
Object.assign(LOOK, { bloom: 0, vignette: 0, grain: 0 });
const LN = VO.lines, L = id => LN[id].a, E = id => LN[id].end;
// the start of caption j's word k in line `id`
const wd = (id, j = 0, k = 0) => VO.caps.filter(q => q.id === id)[j].at[k];
const talk = (id, t) => t < L(id) || t > E(id) ? 0 : .35 + .65 * Math.abs(Math.sin(t * 13)) * (.6 + .4 * Math.sin(t * 5.3));
const cut = (id, lead = .14) => L(id) - lead;
const shot = (a, b, draw) => SHOTS.push({ a, b, draw });
const C1 = cut('name'), C2 = cut('tank'), C3 = cut('zip'), C4 = cut('d_out'), C5 = cut('excuse', .3), C6 = cut('cure', .25), C7 = cut('s1'), C8 = LN.d_no.a + .75, C9 = cut('dry'), C10 = cut('send'), END = PROJECT.duration;
const zoom = (c, k, x, y) => { c.translate(540, 1125); c.scale(k, k); c.translate(-x, -y); };
const BL = ['#3D3FB5', '#4649C4'];

// 1. the hook: the stain, framed as modern art
shot(0, C1, (c, u, t) => {
  burst(c, '#F0573F', '#F5684F', t, 540, 1050);
  const k = ease(seg(t, wd('hook', 1), wd('hook', 1) + .45)), art = wd('hook', 2) - .05;
  c.save(); zoom(c, lerp(1, 1.9, k), lerp(540, 585, k), lerp(1040, 1175, k));
  const sh = Math.sin(t * 24) * 7 * (t < 1.05 ? 1 : 0);
  man(c, 540 + sh, 1500, .96, t, { face: 'shock', patch: 1.15 + .05 * Math.sin(t * 5), arms: 'head', look: [0, 1] });
  if (t > art) at(c, 582, 1188, popK(t - art), -.03, () => {
    for (const [w, col] of [[52, LINE], [36, '#E9B93A'], [10, '#FFE08A']]) { c.strokeStyle = col; c.lineWidth = w; c.strokeRect(-104, -112, 208, 232); }
    box(c, -92, 152, 184, 50, 6, '#fff', 6); label(c, '“बिना शीर्षक”', 0, 179, 27, LINE, { stroke: .01 });
  });
  c.restore();
});
// 2. the mugshot
shot(C1, C2, (c, u, t) => {
  c.fillStyle = '#39436B'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 7; i++) { const y = 700 + i * 130; curve(c, '#56628F', 6, c => { c.moveTo(0, y); c.lineTo(W, y); }); label(c, `${7 - i} ml`, 96, y - 32, 38, '#8E9BC9', { stroke: .01 }); }
  const s = 1.75 * lerp(1.12, 1, easeOut(seg(u, 0, .4)));
  oval(c, 540, 1420, 250, 34, 'rgba(0,0,0,.25)');
  drop(c, 540, 1085, s, t, { mood: 'smug', arms: 'placard', noLegs: 1, talk: talk('d_hi', t), look: [t < L('d_hi') ? .7 : 0, 0], rot: .05 * Math.sin(t * 9) * (talk('d_hi', t) > 0 ? 1 : 0) });
  for (const f of [wd('name', 1), L('d_hi') - .08]) flash(c, .95 * Math.exp(-Math.max(0, t - f) * 7) * (t >= f ? 1 : 0), '#FFFFFF', 'source-over');
});
// 3. the plumbing: the empty tank, the bend, the shaking
const shakeRot = t => {
  const a = L('shake') + .25, b = E('d_swing') + .1, c0 = L('why'), c1 = wd('why', 2, 0);
  if (t > a && t < b) { const g = t < wd('shake', 2) ? .7 : 1.15; return Math.sin((t - a) * (t < wd('shake', 1) ? 11 : 15)) * .26 * g * Math.min(1, (t - a) * 5); }
  if (t > c0 && t < c1) return Math.sin((t - c0) * 14) * .28; return 0;
};
shot(C2, C3, (c, u, t) => {
  c.fillStyle = BL[0]; c.fillRect(0, 0, W, H);
  const bz = ease(seg(t, wd('bend', 1), wd('bend', 1) + .5)) * (1 - ease(seg(t, L('shake') - .25, L('shake') + .15)));
  c.save(); zoom(c, lerp(1, 1.5, bz), lerp(540, 480, bz), lerp(1040, 1130, bz));
  const rot = shakeRot(t), sw = t > L('d_swing') - .1 && t < L('why'), fill = 1 - ease(seg(t, C2, wd('tank', 0, 1)));
  plumbing(c, t, { rot, fill, inPipe: () => {
    const flow = 1 - seg(t, wd('tank', 1), wd('tank', 1) + .5);
    if (flow > 0) { curve(c, YEL, 50, c => run(c, lerp(.98, 0, flow), 1, 0)); const p = pipeAt(1); curve(c, YEL, 34 * flow + 4, c => { c.moveTo(p.x, p.y); c.lineTo(p.x + 14, p.y + 420); }); }
    else if (sw) { const g = Math.sin(t * 9) * .55, p = pipeAt(BEND), x = p.x, y = p.y - 190;   // a swing hung in the bend
      const X = x + Math.sin(g) * 170, Y = y + Math.cos(g) * 170; for (const d of [-46, 46]) curve(c, '#fff', 8, c => { c.moveTo(x + d, y - 40); c.lineTo(X + d, Y + 40); }); at(c, X, Y + 44, 1, -g, () => box(c, -62, -8, 124, 18, 8, '#B5532A', 6)); drop(c, X, Y - 10, .64, t, { mood: 'happy', arms: 'up', rot: -g, talk: talk('d_swing', t) }); }
    else riding(c, BEND, 0, t, { s: .66, dy: -34, mood: t > L('why') ? 'bored' : 'smug', look: [Math.sin(t * 3), 0], noLegs: 1 });
  } });
  c.restore();
  if (t < cut('bend')) { tag(c, 'टंकी', 760, 720, u - .1); tag(c, '0%', 400, 862, t - wd('tank', 0, 1), '#FF5C5C', '#fff', 60); }
  else if (t < L('shake') - .1) tag(c, 'मोड़ = छुपने का अड्डा', 540, 1440, t - wd('bend', 1), YEL);
  else if (t < L('why') - .1) { const n = t < wd('shake', 1) ? 1 : t < wd('shake', 2) ? 3 : t < L('d_swing') ? Math.min(10, 3 + Math.floor((t - wd('shake', 2)) * 12)) : 10; tag(c, `झटके: ${n}`, 830, 720, t - L('shake') - .2, '#fff', '#D8342B', 58); }
  else { tag(c, 'ये हिला', 850, 960, t - wd('why', 1), '#7CFFB2'); tag(c, 'ये टस से मस नहीं', 400, 1440, t - wd('why', 2), '#FF5C5C', '#fff'); }
});
// 4. the zip
shot(C3, C4, (c, u, t) => {
  c.fillStyle = '#C9A36A'; c.fillRect(0, 0, W, H); c.translate(0, 110);
  c.save(); c.globalAlpha = .18; for (let i = -10; i < 24; i++) curve(c, '#7D5A2E', 8, c => { c.moveTo(i * 90, 0); c.lineTo(i * 90 - 340, H); }); c.restore();
  const zy = lerp(1480, 760, easeIO(seg(t, wd('zip', 1) - .15, E('zip'))));
  shape(c, '#F2E6CF', 0, c => { c.moveTo(540, zy); c.lineTo(420, 640); c.lineTo(660, 640); c.closePath(); });
  shape(c, '#5E6B8C', 9, c => { c.moveTo(540, zy); c.lineTo(400, 610); c.lineTo(680, 610); c.closePath(); });
  for (let y = 660; y < 1700; y += 34) for (const sd of [-1, 1]) { const o = y < zy ? (zy - y) / (zy - 610) * 128 : 0; box(c, 540 + sd * o + (sd > 0 ? -4 : -34), y + (sd > 0 ? 17 : 0), 38, 20, 5, '#E9C24B', 5); }
  at(c, 540, zy, 1, .06 * Math.sin(t * 20), () => { box(c, -52, -50, 104, 100, 20, '#E9B93A', 11); box(c, -28, 36, 56, 170, 26, '#FFD766', 11); oval(c, 0, 168, 12, 12, '#8a6410', 5); });
  box(c, -20, 540, 1120, 116, 0, '#4A2E22', 11); box(c, 430, 520, 220, 156, 18, '#E9C24B', 12); box(c, 474, 560, 132, 76, 10, '#4A2E22', 9);
  tag(c, '“अब तो सेफ़ हूँ”', 790, 1180, t - E('zip') + .35, '#fff', LINE, 44);
});
// 5. the escape
shot(C4, C5, (c, u, t) => {
  burst(c, '#1F9E8F', '#26AD9D', t, 880, 1335); c.translate(0, 85);
  const s = lerp(BEND, 1.0, easeIn(seg(t, L('d_out') + .35, E('d_out') + .1))), out = t > E('d_out') + .1;
  plumbing(c, t, { inPipe: () => { if (!out) riding(c, s, 0, t, { s: .72, dy: -22, mood: 'shades', arms: 'bag', talk: talk('d_out', t), rot: .12 * Math.sin(t * 16) }); } });
  if (out) { const q = t - E('d_out') - .1; drop(c, 880 - q * 60, 1290 + q * 900, .6, t, { mood: 'shades', arms: 'bag', sy: 1.15 }); }
  at(c, 850, 860, 1 + .06 * Math.sin(t * 12), 0, () => { box(c, -130, -52, 260, 104, 16, '#18B85A', 10); label(c, 'EXIT ↓', 0, 6, 62, '#fff', { stroke: .01 }); });
});
// 6. the office excuse; the tap overhears
shot(C5, C6, (c, u, t) => {
  c.fillStyle = '#F7C66B'; c.fillRect(0, 0, W, H); c.fillStyle = '#E6AC4B'; c.fillRect(0, 1480, W, 440);
  for (let i = 0; i < 3; i++) { box(c, 80 + i * 330, 640, 250, 190, 14, '#BFE9FF', 9); curve(c, '#fff', 10, c => { c.moveTo(120 + i * 330, 800); c.lineTo(210 + i * 330, 670); }); }
  const tl = talk('nal', t), late = t > wd('nal', 0, 1);
  // the colleague's stare: a dotted line from his eyes to the patch
  man(c, 830, 1560, .74, t, { shirt: '#8C6BE0', pant: '#4B4F77', face: 'smile', look: [-1, 1], arms: 'hips' });
  man(c, 350, 1560, .84, t, { face: 'awkward', patch: 1.2 * easeOut(seg(u, .1, .7)), talk: tl, look: [t > L('nal') ? -.9 : .9, 0], armR: 'down', armL: 'head', tilt: .05 * Math.sin(t * 4) });
  c.save(); c.setLineDash([4, 26]); curve(c, '#E33', 12, c => { c.moveTo(782, 896); const k = seg(u, .3, .8); c.lineTo(lerp(782, 400, k), lerp(896, 1265, k)); }); c.restore();
  const q = easeOut(seg(t, wd('nal', 0, 1) + .55, wd('nal', 0, 1) + .8));
  if (q > 0) { basinTap(c, 560, lerp(2100, 1390, q), 1.0, t, { talk: Math.abs(Math.sin(t * 12)), rot: .04 * Math.sin(t * 18) }); bubble(c, 800, 1140, 380, 130, t - wd('nal', 0, 1) - .8, [-110, 50, -190, 130, -40, 54], () => label(c, 'मैंने क्या किया?!', 0, 6, 46, '#D8342B', { stroke: .01 })); }
});
// 7. the cure: the same man, now a doctor
shot(C6, C7, (c, u, t) => {
  burst(c, '#12A87B', '#18B788', t);
  man(c, 430, 1620, .96, t, { coat: 1, face: 'smile', talk: talk('cure', t), armR: 'point', armL: 'hips' });
  for (let i = 0; i < 3; i++) { const v = t - wd('cure', 2) - i * .16; if (v > 0) at(c, 860, 760 + i * 220, popK(v), 0, () => { oval(c, 0, 0, 88, 88, [YEL, '#FF8A5C', '#7CD9FF'][i], 11); label(c, String(i + 1), 0, 10, 110, LINE, { stroke: .01 }); }); }
});
// 8. the three steps, on one diagram
const fingerS = t => t < L('s3') ? .30 : lerp(.30, .74, easeIO(seg(t, wd('s3', 1), E('d_push') - .1)));
shot(C7, C8, (c, u, t) => {
  c.fillStyle = '#2A6FB8'; c.fillRect(0, 0, W, H);
  const n = t < cut('s2') ? 1 : t < cut('s3') ? 2 : t < cut('last') ? 3 : 4, A = [0, C7, cut('s2'), cut('s3'), cut('last')][n];
  const z = ease(seg(t, L('s2'), L('s2') + .5)) * (1 - ease(seg(t, L('s3') - .1, L('s3') + .4)));
  c.save(); zoom(c, lerp(1, 1.22, z), lerp(540, 530, z), lerp(1040, 1090, z));
  const press = ease(seg(t, wd('s2', 0, 1), wd('s2', 1, 1))) * (1 - ease(seg(t, E('d_push') + .02, E('d_push') + .3)));
  const f = n >= 2 && press > .01 ? fingerS(t) : null, s = t < L('s3') ? BEND : Math.max(BEND, Math.min(.86, fingerS(t) + .13)), fl = seg(t, L('last'), L('last') + .5);
  const rot = n === 4 ? Math.sin((t - L('last')) * 11) * .14 * ease(seg(t, wd('last', 0, 3) - .1, wd('last', 0, 3) + .2)) : 0;
  const g = seg(t, L('d_no') + .35, C8);
  plumbing(c, t, { rot, finger: f, press, inPipe: () => {
    const m = n === 1 ? (t > L('d_wait') - .2 ? 'bored' : 'smug') : n === 2 ? (press > .5 ? 'scared' : 'smug') : 'scared';
    const o = { s: .66, dy: n === 4 ? lerp(-10, 60, easeIn(g)) : -32, mood: m, noLegs: n > 1, arms: n >= 3 ? 'up' : 'hips', talk: Math.max(talk('d_wait', t), talk('d_push', t), talk('d_no', t)), look: n === 1 ? [Math.sin(t * 2), .3] : n === 2 ? [-.5, 1] : [-1, .3] };
    riding(c, n === 4 ? lerp(.86, .97, g) : s, rot, t, { ...o, dx: n === 3 ? 4 * Math.sin(t * 50) : 0 });
  } });
  if (n === 2 && t > wd('s2', 0, 2)) { c.save(); c.setLineDash([16, 14]); curve(c, '#fff', 8, c => { c.moveTo(470, 1335); c.lineTo(556, 1335); }); c.restore(); }
  if (n === 3) for (let i = 0; i < 3; i++) { const q = frac(t * 1.4 + i / 3), p = [lerp(480, 780, q), 1440]; c.save(); c.globalAlpha = Math.sin(Math.PI * q); curve(c, '#7CFFB2', 18, c => { c.moveTo(p[0] - 22, p[1] - 34); c.lineTo(p[0] + 14, p[1]); c.lineTo(p[0] - 22, p[1] + 34); }); c.restore(); }
  c.restore();
  if (n < 4) at(c, 130, 720, popK(t - A), 0, () => { oval(c, 0, 0, 78, 78, [YEL, '#FF8A5C', '#7CD9FF'][n - 1], 11); label(c, String(n), 0, 9, 100, LINE, { stroke: .01 }); });
  if (n === 1) { const q = t - wd('s1', 1); if (q > 0) { const k = Math.min(2, Math.floor(q / .8)), p = clamp(q / 2.4); at(c, 830, 770, popK(q), 0, () => { oval(c, 0, 0, 108, 108, '#fff', 11); curve(c, '#18B85A', 18, c => c.arc(0, 0, 84, -Math.PI / 2, -Math.PI / 2 + p * TAU)); label(c, String(3 - k), 0, 10, 118, LINE, { stroke: .01 }); }); } }
  if (n === 2) {
    tag(c, 'गोटियाँ', 800, 1530, t - wd('s2', 0, 1), '#C9BCFF'); tag(c, '3 उँगली पीछे', 215, 1470, t - wd('s2', 1), '#7CFFB2', LINE, 42);
    const q = t - L('shy') + .1; if (q > 0) at(c, 850, 800, popK(q), 0, () => { const p = new Path2D(); p.arc(0, 0, 160, 0, TAU); oval(c, 0, 0, 160, 160, '#FFB3A0', 0); inside(c, p, () => man(c, 0, 962, 1.05, t, { face: 'blush', look: [Math.sin(t * 5), .4] })); shape(c, null, 12, c => c.arc(0, 0, 160, 0, TAU)); });
  }
  if (n === 3) tag(c, '2–3 बार दोहराओ', 760, 760, t - wd('s3', 1, 1), '#7CFFB2');
});
// 9. the fall, in slow motion
shot(C8, C9, (c, u, t) => {
  const d = C9 - C8, hit = 1.35, D = seg(u, 0, hit);
  burst(c, '#5B2A86', '#6A3399', t, 540, 900);
  commode(c, 540, 1300, 1.05, 0);
  const y = lerp(560, 1290, easeIn(D) * .6 + D * .4);
  if (u < hit) { for (let i = 0; i < 7; i++) { const x = 220 + i * 107, q = frac(t * 2 + hash(i)); curve(c, 'rgba(255,255,255,.5)', 8, c => { c.moveTo(x, 1250 - q * 700); c.lineTo(x, 1150 - q * 700); }); } drop(c, 540 + 30 * Math.sin(t * 6), y, lerp(1.35, .75, D), t, { mood: 'scared', arms: 'up', talk: 1, rot: Math.sin(t * 5) * .5 }); }
  else { const q = u - hit; for (let i = 0; i < 12; i++) { const a = lerp(-2.7, -.45, i / 11), v = 620 + 380 * hash(i); oval(c, 540 + Math.cos(a) * v * q, 1290 + Math.sin(a) * v * q * 1.3 + 1500 * q * q, 17, 22, i % 3 ? '#8FE3FF' : YEL, 7); } if (q < .8) at(c, 540, 1010, popK(q), -.08, () => label(c, 'छपाक!', 0, 0, 170, YEL)); }
  commode(c, 540, 1300, 1.05, 1);
});
// 10. dry
shot(C9, C10, (c, u, t) => {
  burst(c, '#F5A623', '#FFB63D', t);
  man(c, 540, 1610, .94 * lerp(.92, 1, popK(u + .02)), t, { face: 'proud', arms: 'hips' });
  for (let i = 0; i < 7; i++) { const q = .5 + .5 * Math.sin(t * 6 + i * 2.1), a = i / 7 * TAU + .3; at(c, 540 + Math.cos(a) * 400, 1040 + Math.sin(a) * 400, q * 1.1, 0, () => shape(c, '#fff', 0, c => { for (let k = 0; k < 8; k++) { const r = k % 2 ? 11 : 42, b = k / 8 * TAU; c.lineTo(Math.cos(b) * r, Math.sin(b) * r); } })); }
  const v = t - wd('dry', 1, 1); if (v > 0) at(c, 740, 1400, lerp(2.4, 1, easeOut(seg(v, 0, .14))), -.2, () => { box(c, -190, -72, 380, 144, 16, 'rgba(255,255,255,.94)', 0); c.strokeStyle = '#D8342B'; c.lineWidth = 13; c.strokeRect(-172, -56, 344, 112); label(c, 'केस बंद', 0, 8, 88, '#D8342B', { stroke: .01 }); });
});
// 11. send it to the friend with the fast tap
shot(C10, END + 1, (c, u, t) => {
  burst(c, '#159A6C', '#1BA877', t);
  at(c, 420, 1035 + 60 * (1 - popK(u + .05)), 1, -.03, () => {
    box(c, -290, -370, 580, 700, 60, '#1b1230', 11); box(c, -262, -340, 524, 640, 40, '#ECE5DB', 0);
    box(c, -262, -340, 524, 120, [40, 40, 0, 0], '#0E7A5F', 0); oval(c, -200, -280, 38, 38, '#FFD766', 6); label(c, 'नल वाला दोस्त', 32, -274, 50, '#fff', { stroke: .01 });
    const a = t - wd('send', 1), b = t - wd('send', 2), d = t - E('send') - .15;
    if (a > 0) at(c, 60, -90, popK(a), 0, () => { box(c, -170, -90, 340, 190, 26, '#D5F8C4', 6); drop(c, -90, 10, .5, t, { mood: 'smug', noLegs: 1 }); label(c, '▶', 60, 0, 90, '#0E7A5F', { stroke: .01 }); });
    if (b > 0) at(c, 30, 90, popK(b), 0, () => { box(c, -195, -48, 390, 96, 24, '#D5F8C4', 6); label(c, 'भाई, तेरे लिए 🙏', 0, 6, 46, LINE, { stroke: .01 }); });
    if (d > 0) at(c, -40, 220, popK(d), 0, () => { box(c, -200, -48, 400, 96, 24, '#fff', 6); label(c, 'नल सच में तेज़ था', 0, 6, 45, LINE, { stroke: .01 }); });
  });
  basinTap(c, 790, 1190, .82, t, { talk: 0, rot: .1 * Math.sin(t * 9) });
  c.save(); c.globalAlpha = ease(seg(u, .3, .7)); label(c, 'दर्द, जलन या बार-बार दिक्कत हो तो डॉक्टर को दिखाओ', 490, 1430, 38, '#fff', { stroke: 8 }); label(c, 'तरीक़ा: NHS, UK (urethral milking)', 490, 1482, 32, '#D9FFE9', { stroke: 7 }); c.restore();
});

// the captions: white with yellow key words, thick outline; the drop's lines in yellow on a tilted strip
const DROPS = new Set(['d_hi', 'd_swing', 'd_out', 'd_wait', 'd_push', 'd_no']);
POST.push((c, t) => {
  for (const k of VO.caps) {
    if (t < k.a || t >= k.b || (k.id === 'd_no' && t > C8 + 1.35)) continue;
    const dr = DROPS.has(k.id), ws = k.text.split(/\s+/); let gold = false;
    const words = ws.map(w => { const o = w.startsWith('*') || /^[“]\*/.test(w); if (o) gold = true; const g = gold; if (/\*[^*]*$/.test(w.slice(1)) || (/\*/.test(w.slice(1)) && !o)) gold = false; return { s: w.replace(/\*/g, ''), g }; });
    let size = 118; c.font = `800 ${size}px ${FN}`; let sp = size * .26, tw = words.reduce((s, w) => s + c.measureText(w.s).width, 0) + sp * (words.length - 1);
    if (tw > 850) { size *= 850 / tw; tw = 850; sp = size * .26; c.font = `800 ${size}px ${FN}`; }
    at(c, 510, 495, k.a <= 0 ? 1 : lerp(.8, 1, popK((t - k.a) * 1.6 + .02)), dr ? -.035 : 0, () => {
      if (dr) box(c, -tw / 2 - 34, -size * .72, tw + 68, size * 1.36, 30, YEL, 10);
      let x = -tw / 2; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      for (const w of words) { if (!dr) { c.strokeStyle = LINE; c.lineWidth = size * .24; c.strokeText(w.s, x, size * .08); } x += c.measureText(w.s).width + sp; }
      x = -tw / 2; for (const w of words) { c.fillStyle = dr ? (w.g ? '#D8342B' : LINE) : w.g ? YEL : '#fff'; c.fillText(w.s, x, size * .08); x += c.measureText(w.s).width + sp; }
    });
  }
});
