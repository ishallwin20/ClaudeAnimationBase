# blender/toy_wall.py: a clay-toy god as a phone wallpaper (1290x2796, the iPhone lock screen), rendered in Cycles.
#   Blender -b --factory-startup -P blender/toy_wall.py -- --god=ganesha [--pct=40 --spp=48] [--bg=#hex] [--out=file.png]
# Without --out it writes out/wallpapers_claytoy/<NN>-<god>/wallpaper.png and wallpaper_with_time.png (the clock from
# tools/lockscreen.py). --save=file.blend keeps the scene. See rk/toy.py and rk/toy_cast.py.
import os, sys, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from rk import toy, toy_cast
from rk.toy import A

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
ORDER = ['ganesha', 'shiva', 'hanuman', 'krishna', 'lakshmi', 'durga']
god = A.get('god', 'ganesha')

toy.setup(spp=int(A.get('spp', 192)))
f = getattr(toy_cast, god)()
toy.cyclorama(A.get('bg', f['bg']), y_wall=f.get('wall', 2.6))
toy.studio(world_hex=f['world'], key=f.get('key', 1.))
tz = f['target'][2]
toy.camera((0, -16, tz + .9), f['target'], width=float(A.get('width', f['width'])), shift=float(A.get('shift', f['shift'])))

if 'save' in A: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, A['save']))
out = A.get('out')
if out:
    toy.render(out if os.path.isabs(out) else os.path.join(ROOT, out))
else:
    d = os.path.join(ROOT, 'out/wallpapers_claytoy', '%02d-%s' % (ORDER.index(god) + 1 if god in ORDER else 99, god))
    os.makedirs(d, exist_ok=True); p = os.path.join(d, 'wallpaper.png'); toy.render(p)
    lock = os.path.join(ROOT, 'out/wallpapers_claytoy/lock_ios.png')
    if not os.path.exists(lock):
        subprocess.run(['python3', os.path.join(ROOT, 'tools/lockscreen.py'), 'ios', lock, 'Friday 18 December', '9:41'])
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', p, '-i', lock, '-filter_complex', 'overlay',
                    os.path.join(d, 'wallpaper_with_time.png')])
    print('WALLPAPER', d)
