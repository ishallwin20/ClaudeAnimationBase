#!/usr/bin/env python3
"""aksharas.py: shape Devanagari syllables (conjuncts and all) with HarfBuzz and write their outlines as polygons, for Blender (rk/akshara.py),
which can't shape Indian scripts itself. Needs: pip install uharfbuzz fonttools shapely.
  python3 tools/aksharas.py <font.ttf> <out.json> [--wght=700] [--fat=.02] "स्थि रा ग ..." ["second list" ...]
Out: {"syllable": {"w": advance, "loops": [[[x, y], ...], ...]}}, 1 unit = the font's em, baseline at y 0, centred on x 0 by its ink."""
import sys, json
import uharfbuzz as hb
from fontTools.pens.recordingPen import RecordingPen
def shape(font, txt):
    b = hb.Buffer(); b.add_str(txt); b.guess_segment_properties(); hb.shape(font, b, {}); x = 0; out = []
    for i, p in zip(b.glyph_infos, b.glyph_positions): pen = RecordingPen(); font.draw_glyph_with_pen(i.codepoint, pen); out.append((x + p.x_offset, p.y_offset, pen.value)); x += p.x_advance
    return out, x
def loops(glyphs, n=7):
    P = []
    for ox, oy, val in glyphs:
        cur = None
        for op, a in val:
            a = [(q[0] + ox, q[1] + oy) for q in a if q is not None]
            if op == 'moveTo': cur = [a[0]]
            elif op == 'lineTo': cur.append(a[0])
            elif op == 'qCurveTo':
                p0 = cur[-1]
                for k in range(len(a) - 1):
                    c = a[k]; e = a[k + 1] if k == len(a) - 2 else ((a[k][0] + a[k + 1][0]) / 2, (a[k][1] + a[k + 1][1]) / 2)
                    cur += [tuple((1 - t) ** 2 * p0[i] + 2 * t * (1 - t) * c[i] + t * t * e[i] for i in (0, 1)) for t in ((j + 1) / n for j in range(n))]; p0 = e
            elif op == 'curveTo':
                p0 = cur[-1]; c1, c2, e = a; cur += [tuple((1 - t) ** 3 * p0[i] + 3 * t * (1 - t) ** 2 * c1[i] + 3 * t * t * (1 - t) * c2[i] + t ** 3 * e[i] for i in (0, 1)) for t in ((j + 1) / n for j in range(n))]
            elif op in ('closePath', 'endPath'):
                if cur and len(cur) > 2:
                    q = [cur[0]]
                    for v in cur[1:]:
                        if abs(v[0] - q[-1][0]) + abs(v[1] - q[-1][1]) > .8: q.append(v)
                    if abs(q[0][0] - q[-1][0]) + abs(q[0][1] - q[-1][1]) < .8: q.pop()
                    P.append(q)
                cur = None
    return P
def merge(glyphs, fat=0.):
    """One clean outline: each glyph's holes cut out of it, then all glyphs (and overlapping strokes) joined."""
    from shapely.geometry import Polygon
    from shapely.ops import unary_union
    A = []
    for g in glyphs:
        L = [Polygon(l) for l in loops([g])]
        if not L: continue
        sg = lambda q: q.exterior.is_ccw; big = max(L, key=lambda q: q.area); out = unary_union([q.buffer(0) for q in L if sg(q) == sg(big)]); hole = [q.buffer(0) for q in L if sg(q) != sg(big)]
        A.append(out.difference(unary_union(hole)) if hole else out)
    u = unary_union(A)
    if fat: u = u.buffer(fat, quad_segs=6).simplify(.6)          # a thin calligraphic face made heavy enough to cast in gold
    R = []
    for q in (u.geoms if hasattr(u, 'geoms') else [u]): R += [list(q.exterior.coords)[:-1]] + [list(h.coords)[:-1] for h in q.interiors]
    return R
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if not a.startswith('--')]; O = dict(a[2:].split('=') for a in sys.argv[1:] if a.startswith('--'))
    f = hb.Font(hb.Face(hb.Blob.from_file_path(A[0])))
    fat = float(O.pop('fat', 0))
    if O: f.set_variations({k: float(v) for k, v in O.items()})
    up = f.face.upem; out = {}
    for s in dict.fromkeys(' '.join(A[2:]).split()):
        g, w = shape(f, s); L = merge(g, fat * up); xs = [p[0] for l in L for p in l]; m = (min(xs) + max(xs)) / 2
        out[s] = dict(w=round((max(xs) - min(xs)) / up, 4), loops=[[[round((x - m) / up, 5), round(y / up, 5)] for x, y in l] for l in L])
    json.dump(out, open(A[1], 'w'), ensure_ascii=False); print(len(out), 'syllables ->', A[1], 'widest', max(v['w'] for v in out.values()))
