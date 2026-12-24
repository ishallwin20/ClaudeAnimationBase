#!/usr/bin/env python3
"""horseprayer_tune.py: one note for each of the 32 squares, chosen so the board is a melody twice: read row by row (verse 929) and by the horse's leaps (verse 930).
Five notes, D F G A C. Simulated annealing over 32 notes, scored on both orders at once. Writes src/scenes/horseprayer_tune.json. python3 tools/horseprayer_tune.py"""
import json, math, random
STEP = [[1, 30, 9, 20, 3, 24, 11, 26], [16, 19, 2, 29, 10, 27, 4, 23], [31, 8, 17, 14, 21, 6, 25, 12], [18, 15, 32, 7, 28, 13, 22, 5]]
READ = [(r, c) for r in range(4) for c in range(8)]; HORSE = sorted(READ, key=lambda q: STEP[q[0]][q[1]]); IX = {q: i for i, q in enumerate(READ)}; O1 = list(range(32)); O2 = [IX[q] for q in HORSE]
DEG = [45, 48, 50, 53, 55, 57, 60]                                  # midi: A2 C3 D3 F3 G3 A3 C4 (the voice's comfortable range)
ARCH = [[2, 3, 4, 4, 3, 4, 5, 5], [5, 6, 5, 4, 4, 3, 4, 3], [4, 5, 6, 6, 5, 5, 4, 5], [5, 4, 4, 3, 3, 2, 1, 2]]   # the shape a sloka's four quarters make: up, answer, higher, home
END = {7: (5, 4), 15: (3, 2), 23: (5, 4), 31: (2,)}
def cost(n, o):
    m = [n[i] for i in o]; c = 0
    for i in range(31):
        d = abs(m[i + 1] - m[i]); c += (.55, 0, .7, 2.2, 5, 9, 14)[d]
    for i in range(30):
        if m[i] == m[i + 1] == m[i + 2]: c += 3
        if m[i] == m[i + 2] != m[i + 1]: c += .35
    for i in range(32): c += .40 * abs(m[i] - ARCH[i // 8][i % 8])
    for k, ok in END.items(): c += 0 if m[k] in ok else 4
    return c + (0 if m[0] in (2, 4, 5) else 2)
best = None
for seed in range(10):
    R = random.Random(seed); n = [R.randrange(7) for _ in range(32)]; c = cost(n, O1) + cost(n, O2); T = 4.
    for k in range(45000):
        i = R.randrange(32); old = n[i]; n[i] = max(0, min(6, old + R.choice((-2, -1, 1, 2)))); d = cost(n, O1) + cost(n, O2)
        if d <= c or R.random() < math.exp((c - d) / T): c = d
        else: n[i] = old
        T = max(.05, T * .99990)
    if best is None or c < best[0]: best = (c, n[:])
c, n = best; NM = ['A,', 'C', 'D', 'F', 'G', 'A', 'c']; leaps = lambda o: [abs(n[a] - n[b]) for a, b in zip(o, o[1:])]
for nm, o in (('read', O1), ('horse', O2)): print(nm, 'cost %.1f' % cost(n, o), 'steps', {k: leaps(o).count(k) for k in sorted(set(leaps(o)))}); [print('   ', ' '.join(NM[n[i]] for i in o[k:k + 8])) for k in range(0, 32, 8)]
json.dump(dict(read=[DEG[n[i]] for i in O1], horse=[DEG[n[i]] for i in O2]), open('src/scenes/horseprayer_tune.json', 'w'))
