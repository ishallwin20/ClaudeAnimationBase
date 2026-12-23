#!/usr/bin/env python3
# tools/squirrel_cut.py: the edit of reel/squirrel-setu. Lays the shots' plates (out/squ_bl/<shot>_plates) end to end as out/squirrel_plates/p<frame>.jpg
# (links, nothing is copied) and writes the times of every shot to src/scenes/squirrel_tl.js (for the text) and out/squ_bl/tl.json (for the sound).
import os, json, glob
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); FPS = 24
r = lambda a, b, s=1: list(range(a, b, s))
CUT = [('burrow', r(14, 85)), ('beach', r(0, 93)), ('wave', r(0, 20)), ('under', r(0, 55)), ('roll', r(0, 71)), ('run', r(0, 131)), ('shake', r(0, 122)),
       ('again1', [('wave', i) for i in r(5, 19, 2)] + [('roll', i) for i in r(10, 36, 4)] + [('run', i) for i in r(54, 75, 3)] + [('shake', i) for i in r(14, 38, 3)]),
       ('again2', [('wave', i) for i in r(8, 20, 3)] + [('roll', i) for i in r(12, 36, 5)] + [('run', i) for i in r(56, 75, 4)] + [('shake', i) for i in r(15, 36, 4)]),
       ('again3', [('wave', i) for i in r(10, 20, 4)] + [('roll', i) for i in r(14, 38, 6)] + [('run', i) for i in r(58, 76, 5)] + [('shake', i) for i in r(16, 40, 5)]),
       ('sole', r(0, 55)), ('dark', [('sole', 54)] * 9), ('ram', r(0, 106)), ('high', r(0, 105)), ('pool', r(0, 110)), ('back', [('burrow', i) for i in r(0, 14)])]
out = 'out/squirrel_plates'; os.makedirs(out, exist_ok=True)
for f in glob.glob(out + '/p*.jpg'):
    if os.path.islink(f): os.unlink(f)
n, TL, miss = 0, {}, {}
for name, fr in CUT:
    TL[name] = round(n / FPS, 4)
    for q in fr:
        s, i = q if isinstance(q, tuple) else (name, q); src = 'out/squ_bl/%s_plates/p%05d.jpg' % (s, i)
        if os.path.exists(src): os.symlink(os.path.abspath(src), '%s/p%05d.jpg' % (out, n))
        else: miss[s] = miss.get(s, 0) + 1
        n += 1
TL['end'] = round(n / FPS, 4); TL['frames'] = n; json.dump(TL, open('out/squ_bl/tl.json', 'w'), indent=1)
open('src/scenes/squirrel_tl.js', 'w').write('// written by tools/squirrel_cut.py: when each shot starts, in seconds\nconst TL = ' + json.dumps(TL) + ';\n'); print(TL, 'MISSING' if miss else 'complete', miss or '')
