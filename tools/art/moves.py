# Shared code for attack animations: a bigger stage, rigid props that turn, and effect strips.
# An attack frame is 120x64. The 40x40 sprite sits at (40, 24), so the ground line is still the last row and
# a mirrored frame flips about the fighter's own centre. Drawing code keeps using the 40x40 coordinates:
# x runs -40..79 and y runs -24..39.
import math
from PIL import Image
from draw import Sprite, rgba
W, H, OX, OY = 120, 64, 40, 24

class Stage(Sprite):
    def __init__(s, dx=0, dy=0, bob=0, w=W, h=H, ox=OX, oy=OY):
        s.w, s.h, s.ox, s.oy, s.dx, s.dy, s.bob = w, h, ox, oy, dx, dy, bob
        s.im = Image.new('RGBA', (w, h)); s.px = s.im.load()
    def put(s, x, y, c):
        X, Y = x + s.ox + s.dx, y + s.oy + s.dy + s.bob
        assert 0 <= X < s.w and 0 <= Y < s.h, f'cropped: {c} at {x},{y}'
        s.px[X, Y] = rgba(c)
    def loose(s):
        """What is drawn next stays put when the body lunges or bobs."""
        s.dx = s.dy = s.bob = 0
    def eye(s, i, kind='open', dx=0, dy=0):
        if kind == 'squint': s.dot('ink', (s.x + (3, 16)[i] + dx, s.y + 5 + dy, 3, 3))
        else: super().eye(i, kind, dx, dy)
    def place(s, prop, pivot=(0, 0), at=(0, 0), ang=0, round=False, scale=1):
        """Paint a rigid prop, turned ang degrees clockwise about pivot, which lands on at. Outline is redrawn after the turn."""
        src = {}
        for c, *rects in prop:
            for p in s.cells(rects): src[p] = c
        a = math.radians(ang); ca, sa = math.cos(a), math.sin(a); r = int(max(max(abs(x - pivot[0]), abs(y - pivot[1])) for x, y in src) * 1.5 * scale) + 3
        out = {}
        for X in range(math.floor(at[0]) - r, math.ceil(at[0]) + r):
            for Y in range(math.floor(at[1]) - r, math.ceil(at[1]) + r):
                u, v = (X + .5 - at[0]) / scale, (Y + .5 - at[1]) / scale
                c = src.get((math.floor(u * ca + v * sa + pivot[0] + 1e-6), math.floor(-u * sa + v * ca + pivot[1] + 1e-6)))
                if c: out[X, Y] = c
        for x, y in out:
            for i in (-1, 0, 1):
                for j in (-1, 0, 1):
                    if (x + i, y + j) not in out and not (round and i and j): s.put(x + i, y + j, 'ink')
        for (x, y), c in out.items(): s.put(x, y, c)

class Fx(Stage):
    """One frame of a projectile or impact. Coordinates start at the top left."""
    def __init__(s, w, h): super().__init__(w=w, h=h, ox=0, oy=0)

def burst(colours, bit='square', core=None, size=32, n=8, spin=0, drop=0):
    """Impact strip: a flash, then bits flying outward, then gone. bit picks the shape of the pieces."""
    out = []
    for f in range(5):
        s = Fx(size, size); c = size // 2
        if f < 2:
            r = (5, 7)[f]; k = core or colours[0]
            s.dot(k, (c - r, c - 1, 2 * r, 2), (c - 1, c - r, 2, 2 * r), (c - r // 2 - 1, c - r // 2 - 1, r + 1, r + 1))
            s.dot('white', (c - 2, c - 2, 4, 4))
        for i in range(n):
            a = 2 * math.pi * (i + .5 * spin) / n; d = (3, 7, 10, 12, 13)[f] * (1 if i % 2 else .8)
            x, y = round(c + d * math.cos(a)), round(c + d * math.sin(a) + drop * f * f / 4); col = colours[i % len(colours)]
            if f == 4 and i % 2: continue
            small = f >= 3
            rects = dict(square=[(x - 1, y - 1, 2, 2)], big=[(x - 1, y - 1, 3, 2)], drop=[(x - 1, y, 2, 2), (x, y - 1, 1, 1)], line=[(x - 1, y, 3, 1)] if abs(math.cos(a)) > .7 else [(x, y - 1, 1, 3)],
                         star=[(x - 1, y, 3, 1), (x, y - 1, 1, 3)], page=[(x - 1, y - 1, 3, 3)], note=[(x + 1, y - 2, 1, 4), (x - 1, y + 1, 2, 1)])[bit]
            if small: rects = [(x, y, 1, 1)] if bit != 'page' else [(x, y, 2, 2)]
            s.dot(col, *[q for q in rects if q[0] >= 0 and q[1] >= 0 and q[0] + q[2] <= size and q[1] + q[3] <= size])
        out.append(s.im)
    return out

def strip(ims):
    w, h = ims[0].size; out = Image.new('RGBA', (w * len(ims), h))
    for i, im in enumerate(ims): out.paste(im, (i * w, 0))
    return out
