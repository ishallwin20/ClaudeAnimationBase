// tilak_track.mjs: joins the shots' tracked points (out/tilak_bl/track/<shot>.json, from tools/tilak_render.sh track) into
// src/scenes/tilak_track.js: TRACK[name][frame] = [x, y, depth]; a point holds its nearest value outside its own shot.
import { readFileSync, writeFileSync } from 'node:fs';
const N = 910, F4 = ['ring', 'middle', 'thumb', 'index'], names = { s10: Object.fromEntries(F4.map(k => [k, k + '10'])), s02: Object.fromEntries(F4.map(k => [k, k + '2'])) }, out = {};
for (const [s, m] of Object.entries(names)) { const j = JSON.parse(readFileSync(`out/tilak_bl/track/${s}.json`, 'utf8')); for (const [k, n] of Object.entries(m)) { const a = j[k], f0 = a[0][0]; out[n] = Array.from({ length: N }, (_, i) => a[Math.max(0, Math.min(a.length - 1, i - f0))].slice(1)); } }
writeFileSync('src/scenes/tilak_track.js', '// written by tools/tilak_track.mjs: where the fingertips land on screen, per frame [x, y, depth]\nconst TRACK = ' + JSON.stringify(out) + ';\n');
console.log(Object.entries(out).map(([k, a]) => k + ' ' + a[N - 1].join(',')).join('  '));
