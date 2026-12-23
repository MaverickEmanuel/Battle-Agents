# Knockout and compacting art for Boombox, Probe, Gardener, Pilot and Matcha. Built by states.py, which explains the format.
import math
from PIL import Image
from moves import Stage
from spark import Spark, note
from spark_moves import TAPE, SCAN, BOWL, dust
from states import NAME, cross, crosses, names, turned
D = dict

def star(cx, cy, a, b, eyes='none', dy=0):
    """The star alone, without feet or hands, ready to dress and hand to turned()."""
    p = Spark(0, cx, cy, a, b, feet=False); p.w = p.h = 40; p.ox = p.oy = 0; p.a, p.b = a, b
    if eyes == 'wide': p.dot('ink', *[(x, cy - 4 + dy, 3, 6) for x in (cx - 6, cx + 2)])
    else: p.eyes('none' if eyes == 'cross' else eyes, dy=dy)
    return p
def spun(s, p, pivot, at, ang):
    """turned() for a star. Its shape is worked out afresh at each angle, because copying turned pixels blunts the points into a square."""
    if ang % 90 == 0: return turned(s, p, pivot, at, ang)
    names(); clear = lambda x, y: not (0 <= x < 40 and 0 <= y < 40) or p.px[x, y][3] == 0
    bare = star(p.cx, p.cy, p.a, p.b)                                                   # the star with nothing on it
    def paint(x, y):
        """The colour at a point of the unturned pose, or None outside it."""
        i, j = math.floor(x), math.floor(y)
        if not clear(i, j) and p.px[i, j] != bare.px[i, j]:                             # something drawn on the star or beside it
            c = NAME[p.px[i, j]]
            if c != 'ink' or not any(clear(i + a, j + b) for a in (-1, 0, 1) for b in (-1, 0, 1)): return c
        on = lambda u, v: (abs(u) / p.a) ** .8 + (abs(v) / p.b) ** .8 <= 1
        u, v = x - p.cx, y - p.cy
        if not on(u, v): return None
        if v < -4 - (u > 0): return 'sred'
        if v < 2 and u < -5 - max(0, (v + 4) // 2): return 'syel'
        return 'sgreen' if 2 <= v < p.b * .72 and u < 0 and not (on(u - 3, v) and on(u - 2, v + 2)) else 'sblue'
    a = math.radians(ang); ca, sa = math.cos(a), math.sin(a); out = {}
    for X in range(math.floor(at[0]) - 24, math.ceil(at[0]) + 24):
        for Y in range(math.floor(at[1]) - 24, math.ceil(at[1]) + 24):
            u, v = X + .5 - at[0], Y + .5 - at[1]; c = paint(u * ca + v * sa + pivot[0], -u * sa + v * ca + pivot[1])
            if c: out[X, Y] = c
    s.part('sblue', *[(x, y, 1, 1) for x, y in out])
    for (x, y), c in out.items(): s.dot(c, (x, y, 1, 1))
def feet(s, *at):
    for x, y in at: s.part('sblue', (x, y, 2, 2))
def hands(s, *at):
    for x, y in at: s.part('sblue', (x, y, 3, 3))
def puffs(s, *at):
    """Smoke: (x, y, size)."""
    for x, y, n in at: s.dot('steam', (x, y, n, n))

# ---------------------------------------------------------------- Boombox
def box(s, x, y, line=None):
    """His boombox, switched off. x, y: its top left. line: the equalizer, live in mint or flat in red."""
    m = lambda *r: [(a + x, b + y, w, h) for a, b, w, h in r]
    s.part('silver', *m((24, -7, 1, 7))); s.part('silver', *m((0, 0, 26, 10)))
    for i in (1, 18): s.part('dark', *m((i + 1, 2, 5, 7), (i, 3, 7, 5)), round=True); s.dot('grey', *m((i + 2, 4, 3, 3))); s.dot('ink', *m((i + 3, 5, 1, 1)))
    s.dot('ink', *m((10, 4, 6, 4)))
    if line == 'mint': s.dot(line, *m((11, 6, 1, 2), (13, 5, 1, 3), (15, 7, 1, 1)))
    elif line: s.dot(line, *m((10, 6, 6, 1)))
    s.dot('red', *m((10, 1, 2, 2))); s.dot('syel', *m((14, 1, 2, 2)))
def ribbon(s, a, b, loops, r):
    """The tape pulled out of the cassette, always joined to the boombox and the cassette."""
    pts = set()
    for i in range(601):
        t = i / 600; w = 2 * math.pi * loops * t
        pts.add((round(a[0] + (b[0] - a[0]) * t - r * math.sin(w)), min(38, round(a[1] + (b[1] - a[1]) * t - r * (1 - math.cos(w))))))
    s.dot('tan', *[(x, y, 1, 1) for x, y in pts])
def boombox_ko(at=(20, 16), ang=0, eyes='cross', case=(7, 24, 0), line='sred', stick=0, tape=None, loops=2, r=3, l=(8, 24), rt=(28, 24), foot=((14, 36), (24, 36)), notes=(), puff=0):
    """case: the boombox's top left and turn. stick: how far the cassette is out of the slot. tape: its middle and turn once it is free. notes: (x, y); they stop when the tape comes out."""
    s = Stage(); feet(s, *foot); x, y, a = case
    spun(s, star(20, 16, 15, 14, eyes, -1), (20, 16), at, ang)                          # behind the boombox, as on the still
    if eyes == 'cross': crosses(s, ((16.5, 14.5), (24.5, 14.5)), (20, 16), at, ang)
    if tape: ribbon(s, (x + 23, y - 1), (tape[0] - 6, tape[1] - 2), loops, r)
    if stick: s.place(TAPE, (0, 0), (x + 8, y - stick), 0)
    if a: p = Stage(); box(p, 7, 24, line); turned(s, p, (20, 29), (x + 13, y + 5), a)
    else: box(s, x, y, line)
    hands(s, l, rt)
    if tape: s.place(TAPE, (8, 5), tape[:2], tape[2])
    for x, y in notes: note(s, x, y, 'orange')
    if puff: dust(s, puff, 2, 36)
    return s
def boombox_compact(breath=0, lift=0):
    """Sitting on the floor with one arm on his boombox, which is switched off."""
    s = Stage(); box(s, 26, 29); turned(s, star(20, 16, 15, 14, 'shut', -1), (20, 16), (16, 24 - breath), 0)
    hands(s, (3, 31 - lift), (28, 26)); feet(s, (9, 37), (20, 37))
    return s

# ---------------------------------------------------------------- Probe
FLOORSCAN = [(c, *[(-x - w, -y - h, w, h) for x, y, w, h in q]) for c, *q in SCAN]          # upside down on the floor, looking back at him
def goggles(s, x=0, y=0, lit='mint', shut=False):
    s.part('dark', (10 + x, 16 + y, 14, 6)); s.dot('dark', (16 + x, 15 + y, 2, 1))
    for i in (11, 18):
        s.dot(lit, (i + x, 17 + y, 5, 4))
        if not shut: s.dot('ink', (i + 2 + x, 18 + y, 2, 2))
def probe_ko(at=(17, 20), ang=0, face='cross', up=6, scan=None, beam=0, found=False, l=(3, 27), r=(29, 27), foot=((11, 36), (21, 36)), whirl=0, puff=0):
    """face: wide, dizzy, cross, or back when he is facing away. up: how far the goggles have slid up. scan: the scanner's muzzle and turn. beam: its length."""
    s = Stage(); feet(s, *foot)
    if beam:
        x = scan[0] - 13; s.dot('mint', *[(x - i, 34 - i // 2, 1, 5 + i // 2) for i in range(beam)])
        if found: cross(s, x - 7, 32)
    p = star(17, 20, 15, 15)
    p.on('dark', (0, 18 - up, 40, 2))
    if face == 'back': p.im = p.im.transpose(Image.FLIP_LEFT_RIGHT).transform((40, 40), Image.AFFINE, (1, 0, 6, 0, 1, 0)); p.px = p.im.load()
    else: goggles(p, 0, -up, lit='white' if face in ('wide', 'dizzy') else 'mint', shut=face in ('dizzy', 'cross')); face == 'dizzy' and p.dot('ink', (11, 19, 5, 1), (18, 19, 5, 1))
    spun(s, p, (17, 20), at, ang)
    if face == 'cross': crosses(s, ((13.5, 20.5), (21.5, 20.5)), (17, 20), at, ang)
    hands(s, l, r)
    if scan: s.place(FLOORSCAN if scan[2] is None else SCAN, (0, 0) if scan[2] is None else (5, 4), scan[:2], scan[2] or 0)
    if whirl:
        for y, w in ((14, 6), (23, 4), (31, 7)): s.dot('steam', (at[0] - 21 - w + whirl % 2 * 2, y, w, 1), (at[0] + 20 - whirl % 2 * 2, y + 1, w, 1))
    if puff: dust(s, puff, -5, 28)
    return s
def probe_compact(breath=0, lift=0):
    """Leaning back with his hands behind his head and his feet out, eyes shut behind the goggles."""
    s = Stage(); hands(s, (5, 15 - breath), (23, 15 - breath))
    q = star(17, 20, 15, 15); q.on('dark', (0, 18, 40, 2)); p = star(17, 20, 15, 15)
    p.im = Image.new('RGBA', (40, 40)); p.px = p.im.load()
    for y in range(40):                                                                 # the top tip leans back; the bottom tip stays put
        k = round((35 - y) / 10)
        for x in range(max(0, k), 40): p.px[x - k, y] = q.px[x, y]
    goggles(p, -2, 0, shut=True); p.dot('ink', (10, 19, 3, 1), (17, 19, 3, 1))
    turned(s, p, (17, 20), (17, 24 - breath), 0)
    feet(s, (24, 37 - lift), (29, 37)); s.place(FLOORSCAN, (0, 0), (52, 39), 0)
    return s

# ---------------------------------------------------------------- Gardener
def straw(s, x=0, y=0):
    m = lambda *r: [(a + x, b + y, w, h) for a, b, w, h in r]
    s.part('straw', *m((15, 7, 7, 1), (13, 8, 11, 2), (12, 10, 13, 4))); s.part('straw', *m((7, 14, 23, 1), (4, 15, 29, 2), (3, 16, 3, 2), (31, 16, 3, 2)))
    s.dot('weave', *m(*[(i, j, 1, 1) for j in (8, 10, 15, 16) for i in range(4, 33) if (i + j) % 2 and (j > 14 or 13 <= i < 24)], (3, 17, 1, 1), (33, 17, 1, 1))); s.dot('red', *m((12, 12, 13, 2)))
def plant(s, x, y):
    """The potted plant. x, y: offset from the still."""
    m = lambda *r: [(a + x, b + y, w, h) for a, b, w, h in r]
    s.part('green', *m((5, 23, 2, 5), (2, 23, 3, 2), (7, 21, 2, 2))); s.dot('sgreen', *m((2, 23, 3, 1), (7, 21, 2, 1)))
    s.part('pot', *m((3, 30, 6, 5))); s.part('pot', *m((2, 28, 8, 2)))
def shears(s, x, y, ang=0):
    """The shears, closed. x, y: the middle of the pin."""
    p = Stage()
    for k in (0, 1): p.part('red', *[(20 + (1 + (j > 2)) * (1 if k else -1), 21 + j, 2, 1) for j in range(1, 8)])
    p.part('silver', (20, 11, 2, 9)); p.dot('grey', (21, 13, 1, 7)); p.part('gold', (20, 20, 2, 2))
    turned(s, p, (21, 21), (x, y), ang)
def daisy(s, x, h):
    """h: how far it has grown, up to 3."""
    if h == 1: s.part('sgreen', (x, 33, 1, 5), (x - 2, 32, 2, 1), (x + 1, 32, 2, 1)); return
    y = 31 - 2 * h
    s.part('green', (x, y, 1, 38 - y))
    if h == 2: s.part('white', (x - 1, y - 2, 3, 3)); s.dot('gold', (x, y - 1, 1, 1))
    else: s.part('white', (x - 1, y - 3, 3, 7), (x - 3, y - 1, 7, 3), round=True); s.dot('gold', (x - 1, y - 1, 3, 3))
def gardener_ko(at=(18, 23), ang=0, eyes='cross', cap=(0, 0), pot=(0, 0), cut=(32, 27, 20), l=(2, 28), r=(32, 27), foot=((12, 36), (22, 36)), dirt=0, spray=0, buds=()):
    """dirt: size of the mound he is planted in. cap: the hat's offset. cut: the shears' pin and turn."""
    s = Stage(); big = Stage(h=100); feet(s, *foot); shears(big, *cut)
    spun(big, star(18, 23, 14, 13, eyes), (18, 23), at, ang)
    if eyes == 'cross': crosses(big, ((14.5, 23.5), (22.5, 23.5)), (18, 23), at, ang)
    s.im.alpha_composite(big.im.crop((0, 0, 120, 64)))
    straw(s, *cap); plant(s, *pot)
    if dirt:
        for x, h in buds:
            daisy(s, x, h)
        w = (0, 13, 21)[dirt]; s.part('brown', (18 - w, 38, 2 * w, 1), (20 - w, 37, 2 * w - 4, 1), (24 - w, 36, 2 * w - 12, 1), (29 - w, 35, 2 * w - 22, 1)); s.dot('tan', (22 - w, 37, 3, 1), (10 + w, 38, 4, 1), (14, 36, 3, 1), (20, 38, 3, 1))
    hands(s, l, r)
    if spray:
        for k in (-1, 1): s.part('brown', (17 + k * (12 + spray * 3), 27 - spray * 4, 3, 2), (17 + k * (17 + spray * 3), 30 - spray * 4, 2, 2))
    return s
def gardener_compact(breath=0, lift=0):
    """Sitting with his hat low over his shut eyes, plant and shears on the ground."""
    s = Stage(); feet(s, (8, 37), (26, 37))
    turned(s, star(18, 23, 14, 13, 'shut', 1), (18, 23), (18, 26 - breath), 0); straw(s, 0, 6 - breath); hands(s, (10, 32 - lift), (23, 32 - lift))
    plant(s, -11, 4); shears(s, 42, 36, 90)
    return s

# ---------------------------------------------------------------- Pilot
def plane(eyes='shut', wave=0, blade=13, wheel=True, up=0, rest=0, limp=False, lift=0):
    """Pilot and his plane, as on the still. blade: length of the propeller, 0 once it has gone. up: goggles pushed up. rest: how far he sinks into the seat. limp: the scarf hangs down."""
    s = Stage(); p = star(20, 16, 14, 14, 'none'); p.on('brown', (0, 14 - up, 40, 2))
    if up: p.eyes(eyes)
    for x in (13, 21):
        p.part('brown', (x, 11 - up, 6, 7)); p.dot('sky', (x + 1, 12 - up, 4, 5))
        if eyes == 'cross': p.dot('sky', (x + (x > 13), 12, 5, 5))                       # room for a whole X
        elif not up: p.dot('ink', (x + 2, 13, 2, 3))
    s.im.paste(p.im, (40, 24 + rest))
    if blade: s.part('silver', (36, 25 + (13 - blade) // 2, 1, blade))
    s.part('grey', (33, 30, 3, 3)); s.part('gold', (3, 26, 4, 4)); s.part('gold', (5, 29, 27, 6), (3, 29, 2, 3)); s.dot('white', (9, 29, 2, 6)); s.dot('navy', (28, 29, 4, 6))
    s.part('cream', (13, 34, 13, 2))
    if wheel: s.part('dark', (27, 36, 3, 2))
    s.part('red', (14, 23, 12, 2))
    if limp: s.part('red', (11, 23, 4, 3), (10, 25, 3, 7))
    else: s.part('red', (8, 21 + wave, 6, 3)); s.part('red', (3, 20 - wave, 5, 3))
    hands(s, (15, 27 - lift), (23, 27 - lift)); return s
def pilot_ko(at=(0, 0), ang=0, eyes='cross', wave=0, blade=0, wheel=True, limp=False, prop=None, tyre=None, smoke=(), puff=0):
    """prop: (centre x, y, length, upright) of the loose propeller. tyre: where the wheel has rolled to."""
    s = Stage(); over = 0; p = plane(eyes, wave, blade, wheel, limp=limp)
    if ang:                                                                             # never lower than the floor
        big = Stage(h=120); turned(big, p, (20, 24), (20 + at[0], 24 + at[1]), ang); over = max(0, big.im.getbbox()[3] - 64); s.im.alpha_composite(big.im.crop((0, over, 120, 64 + over)))
    else: s.im.alpha_composite(p.im.crop((10, 10, 110, 64 - max(0, at[1]))), (10 + at[0], 10 + at[1]))
    if eyes == 'cross': crosses(s, ((15.5, 14.5), (24.5, 14.5)), (20, 24), (20 + at[0], 24 + at[1] - over), ang)
    puffs(s, *smoke)
    if prop:
        x, y, n, stand = prop
        if stand: s.part('silver', (x, y - n // 2, 1, n))
        else: s.part('grey', (x - 1, y + 1, 2, 2)); s.part('silver', (x - n // 2, y, n, 1))
    if tyre: s.part('dark', (tyre[0], tyre[1], 3, 2))
    if puff: dust(s, puff, 0, 36)
    return s
def pilot_compact(breath=0, lift=0):
    """Asleep in the parked plane, which rests on its wheel and a wooden block."""
    s = Stage(); p = plane('shut', up=4, rest=1 - breath, limp=True, lift=lift); s.im.alpha_composite(p.im.crop((10, 5, 110, 63)), (10, 6))
    s.part('tan', (15, 38, 3, 1))
    return s

# ---------------------------------------------------------------- Matcha
def bowl(s, x, y, front=False):
    s.part('deep', (x, y, 14, 4), (x + 1, y + 4, 12, 2), (x + 3, y + 6, 8, 1)); s.dot('matcha', (x + 1, y, 12, 2))
def matcha_star(eyes):
    p = star(20, 20, 17, 15, eyes, -1); p.on('white', (0, 11, 40, 2)); p.part('white', (24, 9, 3, 2), (25, 12, 3, 2)); return p
def matcha_ko(at=(20, 20), ang=0, eyes='cross', cup=(20, 27, 0), dunk=False, l=(4, 24), r=(33, 24), foot=((14, 36), (24, 36)), drops=(), spill=0, puff=0):
    """cup: the bowl's middle and turn. dunk: his head is in it."""
    s = Stage(); feet(s, *foot); x, y, a = cup
    if spill: s.part('matcha', (x - 9 - spill, 38, 18 + 2 * spill, 1))
    def dish(): s.place(BOWL, (7, 3), (x, y), a) if a else bowl(s, x - 7, y - 3)
    if dunk: dish()
    spun(s, matcha_star(eyes), (20, 20), at, ang)
    if eyes == 'cross': crosses(s, ((16.5, 18.5), (24.5, 18.5)), (20, 20), at, ang)
    if dunk:                                                                            # the front of the bowl hides the tip of his head
        X, Y = x - 7, y - 3; s.dot('ink', (X - 1, Y + 1, 16, 4), (X, Y + 5, 14, 2), (X + 2, Y + 7, 10, 1)); s.dot('deep', (X, Y + 2, 14, 2), (X + 1, Y + 4, 12, 2), (X + 3, Y + 6, 8, 1)); s.dot('matcha', (X + 1, Y + 1, 12, 1))
    else: dish()
    hands(s, l, r)
    for x, y, n in drops: s.part('matcha', (x, y, n, n))
    if puff: dust(s, puff, 2, 36)
    return s
def matcha_compact(breath=0, lift=0):
    """Sitting on a floor cushion with his eyes shut and the bowl beside him."""
    s = Stage(); turned(s, matcha_star('shut'), (20, 20), (20, 20 - breath), 0)
    s.part('purple', (6, 34, 28, 4), (8, 33, 24, 6)); s.dot('hat', (8, 38, 24, 1), (6, 37, 28, 1))
    feet(s, (15, 33), (23, 33)); hands(s, (8, 30 - lift), (29, 30 - lift)); bowl(s, 39, 32)
    return s

REST = [(1300, D()), (300, D(lift=1)), (1400, D(lift=1, breath=1)), (500, D(breath=1))]
STATES = dict(
    boombox=dict(
        ko=('Tape Jam', 'His boombox hits the floor and spits out its cassette, and he slumps over it as the music flatlines.', boombox_ko, [
            (90, D(at=(17, 15), ang=-12, eyes='wide', case=(9, 23, 0), line='mint', l=(3, 20), rt=(31, 18), foot=((10, 36), (20, 36)), notes=((-4, 4), (38, 2)))),
            (90, D(at=(14, 9), ang=-24, case=(11, 20, 14), line='mint', l=(-4, 13), rt=(29, 8), foot=((6, 31), (16, 33)), notes=((-7, 2), (43, 0)))),
            (90, D(at=(13, 4), ang=-30, case=(9, 23, 8), line='mint', l=(-5, 8), rt=(28, 2), foot=((3, 24), (13, 21)), notes=((-9, 1), (46, -2)))),
            (90, D(at=(13, 1), ang=-24, case=(7, 29, 0), line='mint', stick=5, l=(-4, 4), rt=(28, 2), foot=((5, 19), (13, 19)), notes=((-10, 0), (48, -4)), puff=1)),
            (80, D(at=(14, 4), ang=-8, case=(7, 28, 0), line=None, tape=(26, 16, 20), loops=0, r=0, l=(-3, 2), rt=(29, 1), foot=((7, 22), (14, 23)), puff=2)),
            (90, D(at=(16, 12), ang=10, case=(7, 29, 0), line=None, tape=(37, 9, 110), loops=1, r=2, l=(-1, 11), rt=(31, 13), foot=((2, 28), (8, 27)))),
            (90, D(at=(18, 19), ang=24, case=(7, 29, 0), tape=(43, 12, 200), l=(5, 22), rt=(29, 23), foot=((-1, 33), (4, 32)))),
            (90, D(at=(18, 23), ang=28, case=(7, 29, 0), tape=(46, 23, 290), loops=1, l=(9, 28), rt=(24, 28), foot=((-3, 37), (2, 37)))),
            (100, D(at=(18, 22), ang=24, case=(7, 29, 0), tape=(46, 34, 360), loops=1, l=(9, 28), rt=(24, 28), foot=((-3, 37), (2, 37))))]
            + [(t, D(at=(18, 22), ang=24, case=(7, 29, 0), line=c, tape=(46, 34, 360), loops=1, l=(9, 28), rt=(24, 28), foot=((-3, 37), (2, 37)))) for t, c in ((160, None), (160, 'sred'), (160, None), (410, 'sred'))]),
        compact=('Off Air', 'Sits on the floor with one arm resting on his switched-off boombox.', boombox_compact, REST)),
    probe=dict(
        ko=('Fault Found', 'Spins like a top and keels over, then his own scanner lands and finds the problem: him.', probe_ko, [
            (90, D(at=(14, 20), ang=-14, face='wide', up=0, scan=(33, 22, -35), l=(-3, 23), r=(30, 22), foot=((8, 36), (18, 36)))),
            (80, D(at=(15, 21), ang=10, face='back', up=0, scan=(39, 10, -120), l=(-3, 16), r=(31, 24), foot=((9, 37), (19, 37)), whirl=1)),
            (80, D(at=(16, 21), ang=-8, face='dizzy', up=0, scan=(44, 2, -200), l=(-2, 24), r=(32, 16), foot=((9, 37), (21, 37)), whirl=2)),
            (80, D(at=(17, 21), ang=12, face='back', up=0, scan=(48, -3, -280), l=(-1, 16), r=(33, 24), foot=((11, 37), (21, 37)), whirl=1)),
            (80, D(at=(17, 21), ang=-12, face='dizzy', up=0, scan=(51, -4, -360), l=(-1, 24), r=(33, 16), foot=((10, 37), (22, 37)), whirl=2)),
            (100, D(at=(16, 21), ang=-22, up=5, scan=(54, 1, -440), l=(-4, 26), r=(30, 13), foot=((14, 37), (25, 37)))),
            (100, D(at=(17, 22), ang=14, up=7, scan=(56, 14, -500), l=(-1, 15), r=(33, 27), foot=((3, 37), (12, 37)))),
            (90, D(at=(18, 26), ang=30, up=7, scan=(55, 28, None), l=(1, 26), r=(31, 33), foot=((2, 33), (-4, 31)), puff=1)),
            (80, D(at=(18, 24), ang=22, up=7, scan=(55, 39, None), l=(3, 33), r=(28, 35), foot=((0, 37), (-5, 36)), puff=2)),
            (120, D(at=(18, 25), ang=24, up=7, scan=(55, 39, None), l=(5, 36), r=(27, 36), foot=((0, 37), (-5, 37)))),
            (80, D(at=(18, 25), ang=24, up=7, scan=(55, 39, None), beam=8, l=(5, 36), r=(27, 36), foot=((0, 37), (-5, 37)))),
            (260, D(at=(18, 25), ang=24, up=7, scan=(55, 39, None), beam=18, l=(5, 36), r=(27, 36), foot=((0, 37), (-5, 37)))),
            (460, D(at=(18, 25), ang=24, up=7, scan=(55, 39, None), beam=18, found=True, l=(5, 36), r=(27, 36), foot=((0, 37), (-5, 37))))]),
        compact=('Feet Up', 'Leans back with his hands behind his head and his eyes shut, scanner on the floor.', probe_compact, REST)),
    gardener=dict(
        ko=('Planted', 'Drops out of the air point first, gets planted in the ground, and daisies come up around him.', gardener_ko, [
            (90, D(at=(15, 21), ang=-14, eyes='wide', cap=(-5, -4), pot=(-4, -2), cut=(35, 24, 30), l=(8, 30), r=(29, 28), foot=((9, 35), (19, 35)))),
            (90, D(at=(15, 13), ang=-20, cap=(-5, -14), pot=(-9, -9), cut=(40, 14, 110), l=(-1, 20), r=(30, 16), foot=((8, 28), (18, 29)))),
            (90, D(at=(16, 6), ang=-10, cap=(-3, -23), pot=(-12, -12), cut=(43, 8, 200), l=(-2, 9), r=(32, 7), foot=((10, 21), (20, 21)))),
            (90, D(at=(17, 4), ang=0, cap=(-2, -28), pot=(-14, -9), cut=(46, 8, 290), l=(-1, 0), r=(33, 0), foot=((11, 18), (21, 18)))),
            (80, D(at=(18, 14), ang=0, cap=(-1, -29), pot=(-16, -3), cut=(47, 16, 400), l=(0, 6), r=(33, 6), foot=((12, 28), (22, 28)))),
            (90, D(at=(18, 31), ang=0, cap=(0, -26), pot=(-17, 4), cut=(48, 26, 480), l=(-2, 17), r=(35, 17), foot=(), dirt=1, spray=1)),
            (80, D(at=(18, 27), ang=0, cap=(0, -20), pot=(-17, 3), cut=(49, 31, 540), l=(-4, 28), r=(37, 28), foot=(), dirt=2, spray=2)),
            (90, D(at=(18, 28), ang=0, cap=(0, -9), pot=(-17, 4), cut=(49, 31, 540), l=(-2, 31), r=(35, 31), foot=(), dirt=2)),
            (100, D(at=(18, 28), ang=0, cap=(0, 6), pot=(-17, 4), cut=(49, 31, 540), l=(2, 33), r=(31, 33), foot=(), dirt=2)),
            (140, D(at=(18, 28), ang=0, cap=(0, 5), pot=(-17, 4), cut=(49, 31, 540), l=(2, 33), r=(31, 33), foot=(), dirt=2))]
            + [(t, D(at=(18, 28), ang=0, cap=(0, 5), pot=(-17, 4), cut=(49, 31, 540), l=(2, 33), r=(31, 33), foot=(), dirt=2, buds=b)) for t, b in ((100, ((-2, 1),)), (100, ((-2, 2), (38, 1))), (100, ((-2, 3), (38, 2))), (460, ((-2, 3), (38, 3))))]),
        compact=('Siesta', 'Sits in the shade of his hat with his hands folded, plant and shears on the ground.', gardener_compact, REST)),
    pilot=dict(
        ko=('Propeller Hat', 'Noses into the ground, bounces flat, and his lost propeller comes down on his head.', pilot_ko, [
            (90, D(at=(-3, 0), ang=-10, eyes='wide', wave=1, blade=13)),
            (90, D(at=(-6, -5), ang=-24, prop=(35, 6, 13, True), smoke=((38, 22, 4), (43, 17, 3)))),
            (90, D(at=(-6, -9), ang=-8, wave=1, prop=(36, -4, 7, True), smoke=((36, 17, 5), (40, 10, 4), (44, 5, 2)))),
            (90, D(at=(-4, -6), ang=18, prop=(35, -12, 13, False), smoke=((38, 24, 4), (36, 14, 4), (38, 7, 3)))),
            (90, D(at=(-2, -3), ang=38, wave=1, prop=(33, -17, 7, False), smoke=((38, 31, 4), (40, 22, 4), (37, 13, 3)))),
            (110, D(at=(0, -1), ang=48, prop=(31, -20, 13, False), smoke=((44, 28, 4), (42, 18, 3)), puff=1)),
            (80, D(at=(0, 0), ang=20, wheel=False, prop=(28, -21, 7, False), tyre=(38, 32), smoke=((42, 24, 4),), puff=2)),
            (90, D(at=(0, 3), wheel=False, prop=(25, -20, 13, False), tyre=(42, 28), smoke=((38, 24, 4),), puff=1)),
            (80, D(at=(0, 1), wheel=False, prop=(23, -16, 7, False), tyre=(45, 34), smoke=((37, 21, 4), (41, 14, 3)), puff=2)),
            (80, D(at=(0, 3), wheel=False, limp=True, prop=(21, -10, 13, False), tyre=(47, 37), smoke=((38, 18, 4),))),
            (80, D(at=(0, 3), wheel=False, limp=True, prop=(20, -4, 7, False), tyre=(48, 37), smoke=((36, 23, 3), (39, 14, 3)))),
            (90, D(at=(0, 3), wheel=False, limp=True, prop=(20, 2, 13, False), tyre=(49, 37), smoke=((37, 20, 4),))),
            (90, D(at=(0, 3), wheel=False, limp=True, prop=(20, 1, 7, False), tyre=(50, 37), smoke=((38, 16, 3),))),
            (110, D(at=(0, 3), wheel=False, limp=True, prop=(20, 1, 13, False), tyre=(50, 37), smoke=((36, 24, 3),))),
            (130, D(at=(0, 3), wheel=False, limp=True, prop=(20, 1, 7, False), tyre=(50, 37), smoke=((37, 21, 3),))),
            (360, D(at=(0, 3), wheel=False, limp=True, prop=(20, 1, 13, False), tyre=(50, 37), smoke=((36, 24, 3), (39, 17, 2))))]),
        compact=('Layover', 'Naps in his parked plane with his goggles pushed up and his scarf hanging down.', pilot_compact, REST)),
    matcha=dict(
        ko=('Oversteeped', 'Flips over and lands head first in his own tea bowl.', matcha_ko, [
            (90, D(at=(17, 19), ang=-12, eyes='wide', cup=(25, 27, 15), l=(5, 25), r=(32, 20), foot=((9, 36), (19, 36)), drops=((29, 17, 2),))),
            (90, D(at=(15, 13), ang=-45, cup=(29, 20, 25), l=(-3, 23), r=(26, 6), foot=((17, 32), (24, 28)), drops=((36, 13, 2), (32, 9, 2)))),
            (90, D(at=(15, 8), ang=-85, cup=(25, 25, 0), l=(3, 24), r=(8, -6), foot=((31, 14), (30, 4)), drops=((38, 14, 2), (34, 8, 2)))),
            (90, D(at=(17, 6), ang=-125, cup=(20, 35, 0), l=(16, 22), r=(-3, 0), foot=((31, 2), (25, -6)), drops=((39, 20, 2), (34, 14, 2)), puff=1)),
            (90, D(at=(19, 9), ang=-160, cup=(20, 35, 0), l=(32, 10), r=(2, 6), foot=((26, -8), (17, -10)))),
            (90, D(at=(20, 21), ang=-180, cup=(20, 35, 0), dunk=True, l=(35, 12), r=(2, 12), foot=((24, 0), (14, 0)), drops=((8, 28, 3), (30, 28, 3), (4, 23, 2), (34, 23, 2)), puff=1)),
            (80, D(at=(20, 23), ang=-180, cup=(20, 35, 0), dunk=True, l=(36, 16), r=(1, 16), foot=((24, 2), (14, 2)), drops=((3, 25, 3), (35, 25, 3), (9, 19, 2), (31, 20, 2)), spill=1)),
            (100, D(at=(20, 22), ang=-172, cup=(20, 35, 0), dunk=True, l=(35, 22), r=(2, 20), foot=((25, 1), (15, 0)), drops=((-1, 32, 2), (39, 32, 2)), spill=3)),
            (110, D(at=(20, 22), ang=-188, cup=(20, 35, 0), dunk=True, l=(35, 25), r=(3, 24), foot=((22, 1), (12, 1)), spill=4)),
            (110, D(at=(20, 22), ang=-174, cup=(20, 35, 0), dunk=True, l=(34, 26), r=(3, 26), foot=((25, 2), (15, 1)), spill=5)),
            (120, D(at=(20, 22), ang=-180, cup=(20, 35, 0), dunk=True, l=(34, 26), r=(3, 26), spill=5, foot=((25, 3), (13, 3)))),
            (120, D(at=(20, 22), ang=-180, cup=(20, 35, 0), dunk=True, l=(34, 26), r=(3, 26), spill=5, foot=((27, 5), (13, 3)))),
            (120, D(at=(20, 22), ang=-180, cup=(20, 35, 0), dunk=True, l=(34, 26), r=(3, 26), spill=5, foot=((26, 4), (13, 3)))),
            (400, D(at=(20, 22), ang=-180, cup=(20, 35, 0), dunk=True, l=(34, 26), r=(3, 26), spill=5, foot=((28, 6), (13, 3))))]),
        compact=('Tea Ceremony', 'Sits on a floor cushion with his eyes shut and his bowl beside him.', matcha_compact, REST)))
