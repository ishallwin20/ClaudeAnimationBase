# The one throw that shots 5 and 6 share: the anklet leaves the rock turning, is a ring by the time it hangs in the air, and falls into the grove.
# tau = seconds from the start of shot 6 (negative: still in shot 5). Both shots use the same world coordinates, so the ring sits on the same pixels.
import math
ss = lambda x: (lambda y: y * y * (3 - 2 * y))(max(0., min(1., x)))
T1, TOP = .72, 2.6                                           # it lands at T1; the top of the throw (the ring's centre)
_k = lambda t: 2 * math.pi * (1 - ss((t - .3) / 2.0)) ** 1.5   # shot 6's own spin, met at T1 with the same speed
SP1, SV = _k(T1), (_k(T1 - .01) - _k(T1 + .01)) / .02
T0 = -1.5; _S0 = 4 * math.pi; _d = _S0 - (SP1 + SV * T1); _x = max(0., 2 * (_d / SV) + T0); TV = -_x   # it starts to turn at T0, full speed from TV
def spin(tau):
    if tau >= TV: return SP1 + SV * (T1 - tau)
    q = max(0., (tau - T0) / (TV - T0)); return _S0 - SV * (TV - T0) * q * q / 2
def wobble(tau): w = ss((tau + .45) / 1.1); return .34 * math.sin(tau * 9 + .6) * w, .40 * math.cos(tau * 7.) * w
A0 = .40
def height(tau): x = max(0., tau) / T1; return TOP - 2.0 * (A0 * x + (1 - A0) * x * x)   # already falling a little at the join
VZ = -2.0 * A0 / T1
def cam(tau):   # shot 6's first camera move (SINE eased), for tau >= 0
    e = (1 - math.cos(math.pi * max(0., min(1., tau / T1)))) / 2; L = lambda a, b: tuple(x + (y - x) * e for x, y in zip(a, b))
    return L((0, -2.85, 2.6), (.45, -2.35, 3.0)), L((0, 0, 2.6), (0, 0, .80)), 2.85 + (3.1 - 2.85) * e
