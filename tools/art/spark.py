# Hand-placed 40x40 Spark sprites (Antigravity). Uses Sprite from draw.py. up = hover height; the feet trail behind.
from draw import Sprite, PAL
PAL.update(sblue='#1278ff', sred='#ff3b30', syel='#ffd60a', sgreen='#22d653', matcha='#8ae01f', deep='#175c33', mint='#1df2bd',
           hat='#7a22b8', silver='#c3c8d4', panel='#6ecbff', straw='#f0cf6b', weave='#c9962f', pot='#c8623a', bloom='#ff7ab8')
D = dict

class Spark(Sprite):
    def __init__(s, up=0, cx=20, cy=20, a=17, b=15, feet=True):
        super().__init__(-up); s.cx, s.cy = cx, cy
        s.cells_ = {(x, y) for x in range(40) for y in range(40) if (abs(x + .5 - cx) / a) ** .8 + (abs(y + .5 - cy) / b) ** .8 <= 1}
        if feet:
            s.bob = -(up // 2)
            for x in (cx - 6, cx + 4): s.part('sblue', (x, 36, 2, 2))
            s.bob = -up
        s.part('sblue', *[(x, y, 1, 1) for x, y in s.cells_])
        for x, y in s.cells_:
            dx, dy = x + .5 - cx, y + .5 - cy
            edge = (x - 3, y) not in s.cells_ or (x - 2, y + 2) not in s.cells_
            if dy < -4 - (dx > 0) * 1: s.dot('sred', (x, y, 1, 1))
            elif dy < 2 and dx < -5 - max(0, (dy + 4) // 2): s.dot('syel', (x, y, 1, 1))
            elif dy >= 2 and dx < 0 and edge and dy < b * .72: s.dot('sgreen', (x, y, 1, 1))
    def on(s, c, *rects): s.dot(c, *[(x, y, 1, 1) for x, y in s.cells(rects) if (x, y) in s.cells_])   # paint only on the star
    def eyes(s, kinds='open', dx=0, dy=0):
        for i, x in enumerate((s.cx - 5 + dx, s.cx + 3 + dx)):
            k = kinds if isinstance(kinds, str) else kinds[i]; y = s.cy - 3 + dy
            s.dot('ink', *dict(none=[], open=[(x, y, 2, 5)], shut=[(x - 1, y + 3, 4, 1)], happy=[(x, y + 1, 2, 1), (x - 1, y + 2, 1, 2), (x + 2, y + 2, 1, 2)])[k])
    def hands(s, y, l, r):
        for x in (l, r): s.part('sblue', (x, y, 3, 3))

def matcha(up=0, sip=False, eyes='open'):
    s = Spark(up); s.eyes('happy' if sip else eyes, dy=-1)
    s.on('white', (0, 11, 40, 2)); s.part('white', (24, 9, 3, 2), (25, 12, 3, 2))       # headband and knot
    y = 22 if sip else 24
    s.part('deep', (13, y, 14, 4), (14, y + 4, 12, 2), (16, y + 6, 8, 1)); s.dot('matcha', (14, y, 12, 1 if sip else 2))
    s.hands(y + 2, 11, 26)
    return s

def note(s, x, y, c): s.dot(c, (x + 2, y, 1, 5), (x + 3, y, 2, 2), (x, y + 4, 3, 2))

def boombox(up=0, eyes='happy', pulse=0, t=2):
    s = Spark(up, cy=16, a=15, b=14); s.eyes(eyes, dy=-1)
    s.part('silver', (31, 17, 1, 7)); s.part('silver', (7, 24, 26, 10))
    for x in (8, 25):
        s.part('dark', (x + 1, 26, 5, 7), (x, 27, 7, 5), round=True); s.dot('grey', (x + 2 - pulse, 28 - pulse, 3 + 2 * pulse, 3 + 2 * pulse)); s.dot('ink', (x + 3, 29, 1, 1))
    s.dot('ink', (17, 28, 6, 4)); s.dot('mint', *[(18 + 2 * i, 32 - h, 1, h) for i, h in enumerate(((2, 3, 1), (3, 1, 2), (1, 2, 3), (2, 1, 2))[(t + 2) % 4])])
    s.dot('red', (17, 25, 2, 2)); s.dot('syel', (21, 25, 2, 2)); s.hands(22, 10, 26); s.bob = 0
    for x, k in ((1, t % 8), (32, (t + 4) % 8)): note(s, x + k // 2 % 2, 7 - k, 'orange')
    return s

def probe(up=0, aim=0, on=True, light=0, found=False):
    s = Spark(up, cx=17, a=15)
    s.on('dark', (0, 18, 40, 2)); s.part('dark', (10, 16, 14, 6)); s.dot('dark', (16, 15, 2, 1))
    for x in (11, 18): s.dot('white' if found else 'mint', (x, 17, 5, 4)); s.dot('ink', (x + 2, 18, 2, 2))
    if on:
        for i in range(8): s.dot('mint', (32 + i, 27 - i // 2 + aim * i // 3, 1, 3 + i // 2 * 2))
        if found: s.dot('ink', (35, 27, 3, 3), (34, 26, 1, 1), (38, 26, 1, 1), (34, 30, 1, 1), (38, 30, 1, 1))
    s.part('silver', (20, 25, 10, 4), (22, 29, 3, 5)); s.part('grey', (30, 25, 1, 5))
    s.dot('dark', (22, 26, 6, 2)); s.dot('mint', (22 + light * 2, 26, 2, 2))
    s.part('sblue', (21, 30, 4, 3)); s.part('sblue', (27, 28, 3, 3))
    return s

def gardener(up=0, snip=0, grow=0, eyes='open'):
    s = Spark(up, cx=18, a=14, cy=23, b=13); s.eyes(eyes)
    s.part('straw', (15, 7, 7, 1), (13, 8, 11, 2), (12, 10, 13, 4)); s.part('straw', (7, 14, 23, 1), (4, 15, 29, 2), (3, 16, 3, 2), (31, 16, 3, 2))   # domed crown, drooping brim
    s.dot('weave', *[(x, y, 1, 1) for y in (8, 10, 15, 16) for x in range(4, 33) if (x + y) % 2 and (y > 14 or 13 <= x < 24)], (3, 17, 1, 1), (33, 17, 1, 1))
    s.dot('red', (12, 12, 13, 2))                                                                                                    # ribbon
    s.part('green', (5, 23, 2, 5), (2, 23, 3, 2), (7, 21, 2, 2)); s.dot('sgreen', (2, 23, 3, 1), (7, 21, 2, 1))                        # plant
    if grow == 1: s.part('bloom', (5, 21, 2, 2))
    if grow == 2: s.part('bloom', (4, 20, 4, 3)); s.dot('syel', (5, 21, 2, 1))
    s.part('pot', (3, 30, 6, 5)); s.part('pot', (2, 28, 8, 2)); s.part('sblue', (9, 31, 3, 3))
    k = 0.35 if snip else 0.17                                                                                                       # shears: two straight pieces crossing at the gold pivot
    for lean in (0.35 - k, 0.35 + k):                                                                                                # each piece turns about the pivot, so blade and handle swing opposite ways
        at = lambda y: 31 + round((27 - y) * lean)
        s.part('red', *[(at(y), y, 2, 1) for y in range(28, 36 - snip)]); s.part('silver', *[(at(y), y, 2, 1) for y in range(19, 27)])
    s.part('gold', (31, 26, 2, 2)); s.part('sblue', (28, 29, 5, 3))
    return s

def pilot(up=0, spin=0, wave=0, eyes='open'):
    s = Spark(up, cx=20, cy=16, a=14, b=14, feet=False)
    s.on('brown', (0, 14, 40, 2))
    for x in (13, 21): s.part('brown', (x, 11, 6, 7)); s.dot('sky', (x + 1, 12, 4, 5)); s.dot('ink', (x + 2, 13, 2, 3) if eyes == 'open' else (x + 1, 15, 4, 1))   # goggles
    s.part('silver', (36, 25, 1, 13) if not spin else (36, 28, 1, 7)); s.part('grey', (33, 30, 3, 3))
    s.part('gold', (3, 26, 4, 4)); s.part('gold', (5, 29, 27, 6), (3, 29, 2, 3)); s.dot('white', (9, 29, 2, 6)); s.dot('navy', (28, 29, 4, 6))   # yellow plane
    s.part('cream', (13, 34, 13, 2)); s.part('dark', (27, 36, 3, 2))
    s.part('red', (14, 23, 12, 2)); s.part('red', (8, 21 + wave, 6, 3)); s.part('red', (3, 20 - wave, 5, 3))                            # scarf
    s.hands(27, 15, 23)
    return s

def astronomer(up=0, tilt=0, twinkle=0, glint=False):
    s = Spark(up, cx=17, a=15, cy=22, b=14); s.eyes('shut')
    s.part('hat', (12, 11, 11, 2), (13, 9, 9, 2), (15, 6, 7, 3), (17, 4, 6, 2), (20, 3, 6, 2), (25, 4, 2, 3)); s.part('hat', (7, 13, 20, 2))
    s.dot('gold', (15, 9, 1, 3), (14, 10, 3, 1), (19, 6, 1, 3), (18, 7, 3, 1))
    tube = lambda i: 20 - i * (3, 2, 4)[tilt] // 6                                       # one straight line per angle, turning about the eyepiece; hands follow
    s.part('gold', *[(20 + i, tube(i), 1, 4) for i in range(9)])
    s.part('gold', *[(29 + i, tube(8 + i) - 1, 1, 6) for i in range(6)]); s.dot('tan', (26, tube(6), 1, 4)); s.dot('white' if glint else 'panel', (34, tube(13), 1, 4))
    s.part('sblue', (22, tube(3) + 5, 3, 3)); s.part('sblue', (27, tube(8) + 5, 3, 3)); s.bob = 0
    for i, (x, y) in enumerate(((34, 5), (4, 6), (12, 3))):
        if (twinkle >> i) & 1: s.dot('gold', (x, y - 1, 1, 3), (x - 1, y, 3, 1))
    return s

# --- Idle loops: (milliseconds, frame settings). The first frame is the still. ---
H = (0, 0, 1, 1, 2, 2, 1, 1)   # hover
IDLE = dict(
    matcha=(matcha, [(200, D(up=H[i % 8], eyes='shut' if i == 6 else 'open')) for i in range(8)] + [(120, D(up=1, sip=True)), (900, D(sip=True)), (400, D(eyes='happy')), (300, D())]),
    boombox=(boombox, [(150, D(up=(0, 1, 2, 1)[i % 4], pulse=(i % 4 == 2) * 1, t=i + 2)) for i in range(8)]),
    probe=(probe, [(200, D(up=H[i], aim=(0, -1, -2, -1, 0, 1, 2, 1)[i], light=i % 3)) for i in range(8)] + [(150, D(found=True)), (150, D(found=True, on=False)), (150, D(found=True)), (500, D(found=True, light=2)), (200, D(light=1))]),
    pilot=(pilot, [(110, D(up=H[i % 8], spin=i % 2, wave=i // 3 % 2, eyes='shut' if i == 13 else 'open')) for i in range(24)]),
    astronomer=(astronomer, [(240, D(up=H[i % 8], tilt=(0, 0, 2, 2, 2, 2, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0)[i], twinkle=(0, 1, 3, 2, 6, 4, 5, 1)[i % 8], glint=i in (4, 10))) for i in range(16)]),
    gardener=(gardener, [(t, D(up=u, snip=n, grow=g, eyes=e)) for t, u, n, g, e in (
        (300, 0, 0, 0, 'open'), (300, 1, 0, 0, 'open'), (300, 2, 0, 0, 'open'), (120, 2, 0, 0, 'shut'), (300, 1, 0, 0, 'open'), (140, 0, 1, 0, 'open'), (140, 0, 0, 0, 'open'), (140, 0, 1, 0, 'open'), (140, 0, 0, 0, 'open'),
        (250, 1, 0, 1, 'open'), (300, 2, 0, 2, 'happy'), (300, 2, 0, 2, 'happy'), (300, 1, 0, 2, 'happy'), (300, 0, 0, 2, 'happy'), (250, 0, 0, 1, 'open'))]))
