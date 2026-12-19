// tools/toypack.mjs: the live deliverables of the clay-toy wallpapers (blender/toy_wall.py), as tools/wallpack.mjs
// (wall/2-batch) makes them for the 2D batches, in out/wallpapers_claytoy/<NN>-<god>/:
//   wallpaper.png, wallpaper_with_time.png          the still (toy_wall.py; the loop's key frame, at rest)
//   live_wallpaper_ios.heic/.mov(/.pvt)             an iPhone Live Photo: the loop's first 2 s, the key (the still) at 1.5 s
//                                                   (tools/livephoto.swift; .pvt, the AirDrop package, if makelive runs)
//   live_wallpaper_ios_with_time.*                  the same under the lock screen (a preview)
//   live_wallpaper_android.mp4                      the seamless 4 s loop played three times (12 s, under Samsung's 15 s
//                                                   cap), 1080×2400, 30 fps
//   live_wallpaper_android_with_time.mp4            the same under a One UI lock screen
// The frames: out/wallpapers_claytoy/_work/<god>/f0000.png … f0119.png (toy_wall.py --anim, 1108×2400).
// Usage: node tools/toypack.mjs [--only=shiva,lakshmi] [--ios]          (MAKELIVE=<path> if makelive isn't on PATH)
import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, existsSync, readdirSync, linkSync } from 'node:fs';

const GODS = ['ganesha', 'shiva', 'hanuman', 'krishna', 'lakshmi', 'radha_krishna'];
const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const only = args.only ? String(args.only).split(',') : null, FPS = 30, ROOT = 'out/wallpapers_claytoy', TMP = `${ROOT}/_pack`;
const run = (cmd, a) => { const r = spawnSync(cmd, a, { stdio: ['ignore', 'ignore', 'inherit'] }); if (r.error || r.status) { console.error(`${cmd} ${a.slice(0, 3).join(' ')} failed`); process.exit(1); } };
const ff = a => run('ffmpeg', ['-y', '-loglevel', 'error', ...a]);
const pngs = d => readdirSync(d).filter(f => f.endsWith('.png')).sort().map(f => `${d}/${f}`);

mkdirSync(TMP, { recursive: true });
const LP = `${TMP}/livephoto`, ML = process.env.MAKELIVE || 'makelive';
if (!existsSync(LP)) run('swiftc', ['-O', '-o', LP, 'tools/livephoto.swift']);
for (const k of ['ios', 'android']) if (!existsSync(`${TMP}/lock_${k}.png`)) run('python3', ['tools/lockscreen.py', k, `${TMP}/lock_${k}.png`, 'Friday 18 December', '9:41']);
const h264 = ['-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-r', String(FPS)];
const android = 'scale=-2:2400:flags=lanczos,crop=1080:2400';
const KEY = 45, CLIP = 60;

function live(frames, still, base) {
  const dir = `${base}_f`; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir);
  frames.forEach((f, i) => linkSync(f, `${dir}/f${String(i).padStart(4, '0')}.png`));
  run(LP, [`--frames=${dir}`, `--still=${still}`, `--key=${KEY}`, `--fps=${FPS}`, '--fadeIn=0', '--fadeOut=0', `--out=${base}`]);
  rmSync(dir, { recursive: true, force: true });
  const r = spawnSync(ML, ['--pvt', '--manual', `${base}.heic`, `${base}.mov`], { stdio: 'ignore' });
  if (r.error || r.status) console.warn('  makelive not run: no .pvt (set MAKELIVE)');
}

GODS.forEach((god, i) => {
  if (only && !only.includes(god)) return;
  const out = `${ROOT}/${String(i + 1).padStart(2, '0')}-${god}`, src = `${ROOT}/_work/${god}`, w = `${TMP}/${god}`;
  const L = pngs(src);
  if (L.length < 120 || !existsSync(`${out}/wallpaper.png`)) { console.error(`${god}: ${L.length} frames, still ${existsSync(`${out}/wallpaper.png`)}; skipped`); return; }
  console.log(`${god}: packing`); mkdirSync(w, { recursive: true });
  for (const f of readdirSync(out)) if (f.startsWith('live_wallpaper')) rmSync(`${out}/${f}`, { recursive: true, force: true });
  const ios = L.slice(0, CLIP);
  live(ios, `${out}/wallpaper.png`, `${out}/live_wallpaper_ios`);
  const tdir = `${w}/ios_t`; rmSync(tdir, { recursive: true, force: true }); mkdirSync(tdir);
  ios.forEach((f, k) => ff(['-i', f, '-i', `${TMP}/lock_ios.png`, '-filter_complex', '[1][0]scale2ref[l][b];[b][l]overlay', `${tdir}/f${String(k).padStart(4, '0')}.png`]));
  live(pngs(tdir), `${out}/wallpaper_with_time.png`, `${out}/live_wallpaper_ios_with_time`);
  if (!args.ios) {
    const seq = ['-framerate', String(FPS), '-i', `${src}/f%04d.png`];
    ff([...seq, '-vf', `${android},loop=loop=2:size=${L.length}`, ...h264, `${out}/live_wallpaper_android.mp4`]);
    ff([...seq, '-i', `${TMP}/lock_android.png`, '-filter_complex', `[0]${android}[b];[b][1]overlay,loop=loop=2:size=${L.length}`, ...h264, `${out}/live_wallpaper_android_with_time.mp4`]);
  }
  rmSync(w, { recursive: true, force: true });
  console.log(`  → ${out}/`);
});
