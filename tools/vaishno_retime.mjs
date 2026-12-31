// vaishno_retime.mjs: puts the finished plates of ad 166 on the new clock (plateT in vaishno_tl.js). The slowed opening is rendered by
//   Blender … --frames=2.1667:8.0417 --warp=2.2,8,3 --out=out/vaishno_plates_v2 ; every other frame is a hard link to a plate that exists.
// Also resamples Blender's tracking (out/vaishno_bl/track_raw.js) → src/scenes/vaishno_track.js.
import { readFileSync, writeFileSync, existsSync, linkSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const rd = f => readFileSync(f, 'utf8'), { TL, WARP, plateT } = runInNewContext(rd('src/scenes/vaishno_vo.js') + '\n' + rd('src/scenes/vaishno_tl.js') + '\n;({ TL, WARP, plateT })');
const TR = runInNewContext(rd('out/vaishno_bl/track_raw.js') + '\n;TRACK'), P = (d, i) => `${d}/p${String(i).padStart(5, '0')}.jpg`, A = 'out/vaishno_plates', B = 'out/vaishno_plates_v2';
const N = TR.cam.length + WARP.x * 24, out = Object.fromEntries(Object.keys(TR).map(k => [k, []])); let made = 0, miss = [];
for (let n = 0; n < N; n++) {
  const t = n / 24, f = plateT(t) * 24, i = Math.min(TR.cam.length - 1, Math.floor(f + 1e-4)), j = Math.min(TR.cam.length - 1, i + 1), q = Math.max(0, f - i), v = Math.abs(f - i) < 1e-3 ? 1 : (plateT(t + .02) - plateT(t - .02)) / .04;
  for (const k in TR) out[k].push(TR[k][i].map((a, c) => +((a + (TR[k][j][c] - a) * q) * (k === 'pan' || (k === 'cam' && c === 0) ? v : 1)).toFixed(2)));
  if (existsSync(P(B, n))) continue;
  if (Math.abs(f - Math.round(f)) < 1e-3) { linkSync(P(A, Math.round(f)), P(B, n)); made++; } else miss.push(n);
}
writeFileSync('src/scenes/vaishno_track.js', '// written by tools/vaishno_retime.mjs from blender --track: screen positions per frame [x, y, depth]; cam: [speed, x, y of the point of flight]; pan: how far the picture slides\nconst TRACK = ' + JSON.stringify(out) + ';\n');
console.log(N, 'frames;', made, 'linked; still to render:', miss.length ? `${miss[0]}–${miss.at(-1)} (${miss.length})` : 'none');
