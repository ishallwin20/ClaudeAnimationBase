#!/usr/bin/env python3
# tools/narasimha_cut.py: the edit of reel/narasimha-pillar. Lays the shots' plates (out/nara_bl/<shot>_plates) end to end as out/nara_plates/p<frame>.jpg (links)
# and writes the time of every shot to src/scenes/narasimha_tl.js (for the text) and out/nara_bl/tl.json (for the sound).
import os, json, glob
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); FPS = 24
r = lambda a, b, s=1: list(range(a, b, s))
CUT = [('pillar', r(14, 124)), ('yes', r(6, 92)), ('strike', r(4, 67)), ('wake', r(0, 78)), ('grip', r(2, 124)), ('burst', r(0, 130)), ('door', r(4, 77)), ('dark', [('door', 76)] * 22), ('walk', r(0, 142)), ('bless', r(0, 130)), ('back', [('pillar', i) for i in r(0, 14)])]
out = 'out/nara_plates'; os.makedirs(out, exist_ok=True)
for f in glob.glob(out + '/p*.jpg'): os.unlink(f)
n, TL, miss = 0, {}, {}
for name, fr in CUT:
    TL[name] = round(n / FPS, 4)
    for q in fr:
        s, i = q if isinstance(q, tuple) else (name, q); src = 'out/nara_bl/%s_plates/p%05d.jpg' % (s, i)
        if os.path.exists(src): os.symlink(os.path.abspath(src), '%s/p%05d.jpg' % (out, n))
        else: miss[s] = miss.get(s, 0) + 1
        n += 1
TL['end'] = round(n / FPS, 4); TL['frames'] = n; json.dump(TL, open('out/nara_bl/tl.json', 'w'), indent=1)
open('src/scenes/narasimha_tl.js', 'w').write('// written by tools/narasimha_cut.py: when each shot starts, in seconds\nconst TL = ' + json.dumps(TL) + ';\n'); print(TL, 'MISSING' if miss else 'complete', miss or '')
