# blender/toy_wall.py: a clay-toy god as a phone wallpaper, rendered in Cycles.
#   Blender -b --factory-startup -P blender/toy_wall.py -- --god=ganesha [--pct=40 --spp=48] [--bg=#hex] [--out=file.png]
#     the still (1290x2796, the iPhone lock screen) at the loop's key frame: out/wallpapers_claytoy/<NN>-<god>/
#     wallpaper.png and wallpaper_with_time.png (the clock from tools/lockscreen.py)
#   ... -- --god=ganesha --anim [--spp=40]
#     the live loop: 4 s at 30 fps (rk/toy.py LOOP, FPS), 1108x2400, to out/wallpapers_claytoy/_work/<god>/f0000.png...
#     (resumable: frames already there are skipped; --force redoes them). tools/toypack.mjs packs them.
#   ... --anim --border=x0,y0,x1,y1 --work=dir   renders only that pixel box of every frame (the rest left empty), to
#     patch a static change into an existing loop: tools/toypatch.py pastes the box onto the frames.
# --save=file.blend keeps the scene. See rk/toy.py and rk/toy_cast.py.
import os, sys, subprocess, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from rk import toy, toy_cast
from rk.toy import A

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
ORDER = ['ganesha', 'shiva', 'hanuman', 'krishna', 'lakshmi', 'radha_krishna', 'durga']
god = A.get('god', 'ganesha')
live = 'anim' in A
if live:
    A.setdefault('w', '1108'); A.setdefault('h', '2400')

toy.setup(spp=int(A.get('spp', 40 if live else 192)))
f = getattr(toy_cast, god)()
toy.cyclorama(A.get('bg', f['bg']), y_wall=f.get('wall', 2.6))
toy.studio(world_hex=f['world'], key=f.get('key', 1.))
tz = f['target'][2]
toy.camera((0, -16, tz + .9), f['target'], width=float(A.get('width', f['width'])), shift=float(A.get('shift', f['shift'])))
toy_cast.motion(god)
toy.apply_anim()
KF = int(round(toy.KEY * toy.FPS)) + 1          # the key frame: everything at rest
toy.sc.frame_set(KF)

if 'save' in A: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, A['save']))
NN = '%02d-%s' % (ORDER.index(god) + 1 if god in ORDER else 99, god)
if live:
    d = A.get('work') or os.path.join(ROOT, 'out/wallpapers_claytoy/_work', god); os.makedirs(d, exist_ok=True)
    toy.sc.render.use_persistent_data = True
    if 'border' in A:                                   # pixels, top-left origin
        x0, y0, x1, y1 = [float(v) for v in A['border'].split(',')]; W, H = int(A['w']), int(A['h'])
        r = toy.sc.render; r.use_border = True; r.use_crop_to_border = False
        r.border_min_x, r.border_max_x = x0 / W, x1 / W
        r.border_min_y, r.border_max_y = 1 - y1 / H, 1 - y0 / H
    t0 = time.time(); n = 0
    only = [int(x) for x in A['frames'].split(',')] if 'frames' in A else None   # --frames=0,18,45 (indices) for a check
    for fr in range(toy.sc.frame_start, toy.sc.frame_end + 1):
        if only and fr - 1 not in only: continue
        p = os.path.join(d, 'f%04d.png' % (fr - 1))
        if os.path.exists(p) and 'force' not in A: continue
        toy.sc.frame_set(fr); toy.render(p); n += 1
        print('FRAME %d  %.1f s/frame' % (fr - 1, (time.time() - t0) / n), flush=True)
    print('LOOP DONE', d)
else:
    out = A.get('out')
    if out:
        toy.render(out if os.path.isabs(out) else os.path.join(ROOT, out))
    else:
        d = os.path.join(ROOT, 'out/wallpapers_claytoy', NN); os.makedirs(d, exist_ok=True)
        p = os.path.join(d, 'wallpaper.png'); toy.render(p)
        lock = os.path.join(ROOT, 'out/wallpapers_claytoy/lock_ios.png')
        if not os.path.exists(lock):
            subprocess.run(['python3', os.path.join(ROOT, 'tools/lockscreen.py'), 'ios', lock, 'Friday 18 December', '9:41'])
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', p, '-i', lock, '-filter_complex', 'overlay',
                        os.path.join(d, 'wallpaper_with_time.png')])
        print('WALLPAPER', d)
