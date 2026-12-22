# The 18 Spark attacks. Each pose function repeats its sprite from spark.py, with extra settings for the moves;
# called with no settings it must match the approved still exactly (moves_build.py checks this).
# MOVES has the same shape as in codex_moves.py. Volley shots with no fx only play their impact strip, which is how
# things that grow on the spot (equalizer bars, flytrap, orbital beam, black hole) are done.
import math
import spark                                                                            # adds the Spark colours to the palette
from codex_moves import ring, boom
from moves import Stage, Fx, burst
D = dict

class Actor(Stage):
    """Spark on the big stage. dy: hover height (negative is up). c: how far the star sinks; from 2 on, the feet press on the floor.
    lean: how far the top tip leans, up to 3; the bottom tip stays put. feet: (trail, lift, spread), relative to the star."""
    def __init__(s, cx, cy, a, b, dx=0, dy=0, c=0, lean=0, feet=(0, 0, 0)):
        super().__init__(dx, 0); s.cx, s.cy, s.b, s.lean = cx, cy, b, lean
        s.cells_ = {(x, y) for x in range(40) for y in range(40) if (abs(x + .5 - cx) / a) ** .8 + (abs(y + .5 - cy) / b) ** .8 <= 1}
        t, lift, w = feet; y = min(37, 36 + dy + lift + (c > 1))
        for x in (cx - 6 + t - w, cx + 4 + t + w): s.part('sblue', (x, y, 2, 2))
        s.dy, s.bob = dy, c
        s.part('sblue', *[(x + s.k(y), y, 1, 1) for x, y in s.cells_])
        for x, y in s.cells_:
            dx, dy = x + .5 - cx, y + .5 - cy; r = (x + s.k(y), y, 1, 1)
            edge = (x - 3, y) not in s.cells_ or (x - 2, y + 2) not in s.cells_
            if dy < -4 - (dx > 0) * 1: s.dot('sred', r)
            elif dy < 2 and dx < -5 - max(0, (dy + 4) // 2): s.dot('syel', r)
            elif dy >= 2 and dx < 0 and edge and dy < b * .72: s.dot('sgreen', r)
    def k(s, y):
        """Sideways shift of row y in a lean."""
        return round(s.lean * (s.cy + s.b - y) / (2 * s.b))
    def on(s, c, *rects): s.dot(c, *[(x + s.k(y), y, 1, 1) for x, y in s.cells(rects) if (x, y) in s.cells_])
    def eyes(s, kinds='open', look=0, dy=0):
        for x in (s.cx - 5, s.cx + 3):
            y = s.cy - 3 + dy; x += s.k(s.cy) + look
            s.dot('ink', *dict(none=[], open=[(x, y, 2, 5)], shut=[(x - 1, y + 3, 4, 1)], happy=[(x, y + 1, 2, 1), (x - 1, y + 2, 1, 2), (x + 2, y + 2, 1, 2)], line=[(x - 1, y + 2, 4, 2)], wide=[(x - 1, y - 1, 3, 6)])[kinds])
    def hand(s, x, y): s.part('sblue', (x, y, 3, 3))
    def clash(s, x, y, f=1):
        """The flash where a shot is stopped."""
        s.loose(); s.part('white', (x + 2, y - 4, 2, 9), (x, y - 1, 7, 3)); s.dot('gold', (x + 6 + f, y - 6 - f, 2, 2), (x + 8 + f, y, 3, 1), (x + 6 + f, y + 5 + f, 2, 2))
def move(k, *rects): return [(x + k, y, w, h) for x, y, w, h in rects]
def disc(cx, cy, r): return [(x, y, 1, 1) for x in range(int(cx - r) - 1, int(cx + r) + 2) for y in range(int(cy - r) - 1, int(cy + r) + 2) if (x + .5 - cx) ** 2 + (y + .5 - cy) ** 2 < r * r]
def dust(s, f, x0=5, x1=33):
    """Kicked up on both sides when the feet press down."""
    s.loose(); s.dot('steam', (x0 - f * 3, 37 - f, 4, 3), (x0 - 4 - f * 4, 38, 3, 2), (x1 + f * 3, 37 - f, 4, 3), (x1 + 5 + f * 4, 38, 3, 2))

# ---------------------------------------------------------------- Matcha
BELL = (2, 3, 4, 5, 5, 5, 5, 4)                                                         # half height of the whisk's head, column by column
WHISK = [('tan', (0, 3, 6, 5)), ('cream', (0, 4, 5, 1)), ('deep', (6, 3, 2, 5)), ('straw', *[(8 + i, 5 - h, 1, 2 * h + 1) for i, h in enumerate(BELL)]),
         ('weave', *[(9 + i, y, 1, 1) for i, h in enumerate(BELL[1:]) for y in (1, 3, 5, 7, 9) if abs(y - 5) < h]),
         ('matcha', (15, 1, 2, 9), (17, 2, 1, 3), (17, 6, 1, 3)), ('lime', (15, 2, 1, 2), (16, 6, 1, 2))]   # a bamboo tea whisk: short grip, thread band, a bell of fine tines, froth on the end
BOWL = [('deep', (0, 0, 14, 4), (1, 4, 12, 2), (3, 6, 8, 1)), ('matcha', (1, 0, 12, 2))]
def sidebowl(s, x, y):
    """The empty bowl on its side, a third bigger, with its round bottom toward the opponent."""
    s.part('deep', (x, y - 10, 5, 20), (x + 5, y - 8, 2, 16), (x + 7, y - 6, 2, 12), (x + 9, y - 4, 2, 8)); s.dot('matcha', (x, y - 10, 2, 20)); s.dot('green', (x + 3, y - 8, 1, 14), (x + 6, y - 6, 1, 9))
def matcha(dx=0, dy=0, c=0, lean=0, feet=(0, 0, 0), eyes='open', look=0, bowl=(0, 0), fill=2, right=None, left=None, whisk=None, fling=None, foam=0, tip=None, shield=None, hum=0, puff=0, clash=0):
    """bowl: offset, or None. right and left move a hand off the bowl. fling: (x, y, angle) of the whisk in the right hand. tip: (x, y, stream) when the bowl is poured out. shield: offset of the side-on bowl."""
    s = Actor(20, 20, 17, 15, dx, dy, c, lean, feet); s.eyes(eyes, look, dy=-1); k = s.k(11)
    s.on('white', (0, 11, 40, 2)); s.part('white', *move(k, (24, 9, 3, 2), (25, 12, 3, 2)))
    if bowl and not shield and not tip:
        x, y = bowl; x += 13; y += 24
        if whisk is not None: w = x + 6 + whisk; s.part('straw', (w - 1, y - 4, 5, 7)); s.dot('weave', (w, y - 3, 1, 6), (w + 2, y - 3, 1, 6)); s.part('tan', (w, y - 9, 3, 5)); s.hand(w, y - 10)
        s.part('deep', (x, y, 14, 4), (x + 1, y + 4, 12, 2), (x + 3, y + 6, 8, 1))
        if fill: s.dot('matcha', (x + 1, y, 12, fill))
        if foam: s.part('matcha', *[(x + 1 + i * 4, y - foam + (i + foam) % 2 * 2, 4, foam + 1) for i in range(3)]); s.dot('lime', (x + 2, y - foam + 2, 3, 1), (x + 8, y - foam + 2, 3, 1))
        s.hand(*(left or (x - 2, y + 2)))
        if whisk is None: s.hand(*(right or (x + 13, y + 2)))
    if tip:
        x, y, n = tip; s.place(BOWL if n < 3 else BOWL[:1], (7, 3), (x, y), 45); s.hand(x - 8, y - 5); s.hand(x - 1, y + 5)
        if n: s.part('matcha', (x + 7, y + 6, 3, 37 - y - 6 - c)); s.dot('lime', (x + 8, y + 7 + n % 3 * 2, 1, 4))
    if fling: s.place(WHISK, (3, 5), fling[:2], fling[2]); s.hand(fling[0] - 1, fling[1] - 1)
    if shield: x, y = 36 + shield[0], 21 + shield[1]; sidebowl(s, x, y); s.hand(x - 3, y - 7); s.hand(x - 3, y + 4)
    s.loose()
    if hum:                                                                             # the bowl rings
        for i in range(2): r = 14 + i * 5 + hum * 2; s.dot('gold' if i else 'lime', *[(X, Y, 1, 1) for X, Y, *_ in disc(38 + dx, 21, r) if (X + .5 - 38 - dx) ** 2 + (Y - 20.5) ** 2 >= (r - 2) ** 2 and X - 38 - dx > abs(Y - 21) * 1.1])
    if puff: dust(s, puff)
    if clash: s.clash(50 + dx, 21, clash)
    return s
def whirl():
    out = []
    for f in range(4):
        s = Fx(30, 30); s.place(WHISK, (10, 5.5), (15, 15), 90 * f)
        for i in range(3): a = f * math.pi / 2 + 2.4 + i * .5; s.dot('matcha' if i % 2 else 'lime', (round(15 + 12 * math.cos(a)) - 1, round(15 + 12 * math.sin(a)) - 1, 3 - i // 2, 3 - i // 2))
        out.append(s.im)
    return out
KETTLE = [('grey', (6, 1, 2, 8), (28, 1, 2, 8), (6, -1, 24, 2)), ('dark', (6, 8, 24, 3), (3, 11, 30, 10), (5, 21, 26, 4), (9, 25, 18, 2), (33, 12, 4, 6), (36, 9, 4, 6), (39, 7, 4, 5), (10, 5, 16, 3)),
          ('gold', (16, 3, 4, 2)), ('ink', (8, 8, 20, 1)), ('grey', (5, 12, 2, 6), *[(x + y % 2 * 2, 13 + y * 3, 1, 1) for y in range(3) for x in range(10, 30, 4)])]
def kettle():
    """An iron tea kettle comes down over the opponent, tips, pours and leaves. The strip covers the whole height of the scene; the floor is row 63."""
    out = []; pour = 0
    for y, a in ((-44, 0), (-26, 0), (-12, 0), (-6, 0), (-7, 0), (-7, 20), (-7, 45), *((-7 + i % 2, 45) for i in range(8)), (-7, 20), (-7, 0), (-20, 0), (-42, 0)):
        s = Fx(110, 130); X, Y = 49, 60 + 24 + y; k = len(out)
        if 6 <= k <= 14:                                                                # the stream leaves the spout, reaches the floor, then dries up from the top
            pour += 1; x = X + 22; top = Y + (12 if k < 14 else 34); end = 123 if k > 6 else Y + 30; w = 5 if k in (6, 14) else 12
            if k > 7:
                n = min(5, k - 7); s.part('matcha', (x - 14 - n * 4, 120, 28 + n * 8, 4), (x - 8 - n * 3, 118, 16 + n * 6, 3)); s.dot('lime', (x - 12 - n * 3, 120, 9, 1), (x + 4 + n * 2, 120, 9, 1))
            s.part('matcha', (x - w // 2, top, w, end - top)); s.dot('lime', *[(x - w // 2 + 2 + i * 4, top + (pour * 7 + i * 9) % 18 + j * 18, 2, 8) for i in range(w // 4) for j in range(4) if top + (pour * 7 + i * 9) % 18 + j * 18 + 8 < end])
            if k > 6:                                                                   # splash where it lands on the head
                for q in (-1, 1): s.part('matcha', (x + q * (9 + pour % 3 * 2) - 2, 88 - pour % 2 * 3, 4, 3), (x + q * (15 + pour % 2 * 3) - 1, 93 + pour % 3 * 3, 3, 3)); s.part('white', (x + q * (12 + pour % 2) - 1, 83 + pour % 3 * 2, 2, 2))
        s.place(KETTLE, (18, 16), (X, Y), a)
        if 3 <= k <= 5: s.dot('steam', *[(X + 24 + i % 2 * 2, Y - 14 - i * 3 - k, 2, 2) for i in range(3)])
        out.append(s.im.crop((0, 60, 110, 130)))
    return out
def gong():
    out = []
    for f in range(2):
        s = Fx(30, 34)
        for i, col in enumerate(('lime', 'gold', 'white')):
            h = 7 + i * 4; s.part('gold' if i != 1 else 'matcha', *[(round(3 + i * 7 + f + 5 * math.cos(j / h * 1.2)), 17 + j, 3, 1) for j in range(-h, h + 1)])
        out.append(s.im)
    return out

# ---------------------------------------------------------------- Boombox
TAPE = [('dark', (0, 0, 16, 10)), ('orange', (1, 1, 14, 2)), ('cream', (1, 3, 14, 4)), ('ink', (3, 4, 3, 2), (10, 4, 3, 2)), ('white', (4, 4, 1, 1), (11, 4, 1, 1)), ('grey', (4, 8, 8, 2))]
def mirror(s, x, y, t, lit=0):
    """Mirror ball on a wire that always reaches the top of the scene."""
    s.part('grey', *[(round(56 + (x - 56) * (j + 24) / max(1, y + 13)), j, 1, 1) for j in range(-23, y - 13)]); s.part('dark', (x - 2, y - 14, 4, 3))
    m = disc(x, y, 11.5); s.part('dark', *m, round=True)
    for a, b, *_ in m:
        i, j = (a - x + 30 + t) // 3, (b - y + 30) // 3
        if (a - x + 30 + t) % 3 < 2 and (b - y + 30) % 3 < 2: s.dot(('silver', 'white', 'silver', 'panel', 'grey', 'silver', 'bloom' if lit else 'silver', 'white', 'syel' if lit else 'grey')[(i * 5 + j * 7) % 9], (a, b, 1, 1))
    if lit:
        for i, col in enumerate(('sred', 'syel', 'mint', 'panel', 'bloom', 'syel', 'mint', 'sred')):
            a = i * math.pi / 4 + lit * .4; s.dot(col, *[(round(x + r * math.cos(a)) - 1, round(y + r * math.sin(a)) - 1, 2, 2) for r in range(15, 19, 2)])
def boombox(dx=0, dy=0, c=0, lean=0, feet=(0, 0, 0), eyes='happy', look=0, pulse=0, t=2, box=(0, 0), left=None, right=None, notes=True, tape=None, inside=0, ball=None, lit=0, loud=0, puff=0, clash=0):
    """box: offset of the boombox. inside: how far the tape sticks out of the top. tape: (x, y, angle) once it is out. ball: (x, y, turn)."""
    s = Actor(20, 16, 15, 14, dx, dy, c, lean, feet); s.eyes(eyes, look, dy=-1); X, Y = box; m = lambda *r: [(x + X, y + Y, w, h) for x, y, w, h in r]
    if inside: s.place(TAPE, (0, 0), (15 + X, 24 + Y - inside), 0)
    s.part('silver', *m((31, 17, 1, 7))); s.part('silver', *m((7, 24, 26, 10)))
    for x in (8, 25):
        s.part('dark', *m((x + 1, 26, 5, 7), (x, 27, 7, 5)), round=True); s.dot('grey', *m((x + 2 - pulse, 28 - pulse, 3 + 2 * pulse, 3 + 2 * pulse))); s.dot('ink', *m((x + 3, 29, 1, 1)))
    s.dot('ink', *m((17, 28, 6, 4)))
    if loud: s.dot('sred', *m((18, 28, 1, 4), (20, 28, 1, 4), (22, 28, 1, 4)))
    else: s.dot('mint', *m(*[(18 + 2 * i, 32 - h, 1, h) for i, h in enumerate(((2, 3, 1), (3, 1, 2), (1, 2, 3), (2, 1, 2))[(t + 2) % 4])]))
    s.dot('red', *m((17, 25, 2, 2))); s.dot('syel', *m((21, 25, 2, 2))); s.hand(*(left or (10 + X, 22 + Y))); s.hand(*(right or (26 + X, 22 + Y)))
    if tape: s.place(TAPE, (8, 5), tape[:2], tape[2])
    if loud:                                                                            # sound lines beside the speakers
        for sx, x in ((-1, 3 + X), (1, 36 + X)): s.dot('orange', (x + sx * loud, 26 + Y, 1, 6), (x + sx * (loud + 3), 24 + Y, 1, 10))
    s.loose()
    if notes:
        for x, j in ((1, t % 8), (32, (t + 4) % 8)): spark.note(s, x + j // 2 % 2, 7 - j, 'orange')
    if ball: mirror(s, *ball, lit)
    if puff: dust(s, puff)
    if clash: s.clash(65, 22, clash)
    return s
def cassette():
    out = []
    for f in range(4): s = Fx(24, 24); s.place(TAPE, (8, 5), (12, 12), 90 * f); s.dot('orange', *(((0, 4, 3, 1), (0, 19, 3, 1)) if f % 2 else ((0, 1, 5, 1), (0, 22, 5, 1)))); out.append(s.im)
    return out
def bars(heights, cols):
    """Equalizer columns: mint at the floor, then yellow, then red. The floor is the last row but one."""
    out = []
    for f, hs in enumerate(heights):
        s = Fx(18 * cols, 66)
        for i in range(cols):
            for j in range(hs[i]): s.part('mint' if j < 5 else 'syel' if j < 10 else 'sred', (3 + 18 * i, 61 - 4 * j, 12, 3)); s.dot('white', (4 + 18 * i, 61 - 4 * j, 3, 1))
        out.append(s.im)
    return out
def lights():
    out = []
    for f in range(2):
        s = Fx(36, 28)
        for i, (x, y, col) in enumerate(((26, 14, 'white'), (17, 6, 'sred'), (17, 22, 'mint'), (9, 14, 'syel'))): r = 4 if i % 2 == f else 5; s.part(col, *[(x - j, y - r + 1 + j, 1 + 2 * j, 1) for j in range(r)], *[(x - j, y + r - 1 - j, 1 + 2 * j, 1) for j in range(r)]); s.dot('white', (x, y - 1, 1, 2))
        out.append(s.im)
    return out

# ---------------------------------------------------------------- Probe
SCAN = [('silver', (0, 0, 10, 4), (2, 4, 3, 5)), ('grey', (10, 0, 1, 5)), ('ink', (9, 0, 1, 5)), ('dark', (2, 1, 6, 2)), ('mint', (2, 1, 2, 2))]
SKY = [(c, *[(x, 4 - y - h, w, h) for x, y, w, h in q]) for c, *q in SCAN]                   # flipped, so the grip is on his side when it points up
def reticle(s, x, y, r, col, dot=True):
    for a in (-1, 1):
        for b in (-1, 1): s.part(col, (x + (a * r if a < 0 else r - 4), y + (b * r if b < 0 else r - 1), 5, 2), (x + (a * r if a < 0 else r - 1), y + (b * r if b < 0 else r - 4), 2, 5))
    if dot: s.part(col, (x - 1, y - 1, 3, 3))
def ghost(tear=0):
    """Probe's still as a hologram: three mints, a dark scan line every third row, and rows that slip when it is hit."""
    im = spark.probe(on=False).im; out = {}
    for y in range(40):
        for x in range(33):
            p = im.getpixel((x, y))
            if p[3]: lum = p[0] * .3 + p[1] * .6 + p[2] * .1; out[x + (round(tear * math.sin(y * 1.9)) if tear else 0), y] = 'deep' if lum < 30 else 'white' if y % 6 == 0 and lum > 60 else 'mint' if lum > 125 or 60 < lum < 85 and y % 3 else 'teal'
    return {k: v for k, v in out.items() if k[1] % 3 != 1 or v == 'deep'}
def probe(dx=0, dy=0, c=0, lean=0, feet=(0, 0, 0), gun=(0, 0), up=False, aim=0, on=True, light=0, found=False, lens=None, muzzle=0, signal=0, copy=None, project=0, puff=0, clash=0):
    """gun: offset of the scanner. up: it points at the sky. copy: (x, tear, rows shown) of the hologram."""
    s = Actor(17, 20, 15, 15, dx, dy, c, lean, feet); k = s.k(18); X, Y = gun; m = lambda *r: [(x + X, y + Y, w, h) for x, y, w, h in r]
    s.on('dark', (0, 18, 40, 2)); s.part('dark', *move(k, (10, 16, 14, 6))); s.dot('dark', *move(k, (16, 15, 2, 1)))
    for x in (11, 18): s.dot(lens or ('white' if found else 'mint'), (x + k, 17, 5, 4)); s.dot('ink', (x + 2 + k, 18, 2, 2))
    if up:
        s.place(SKY, (5, 2), (35 + X, 24 + Y), 270)
        if signal: s.dot('mint', (34 + X, -23 - dy - c, 3, 40 + Y + dy + c)); s.dot('white', (35 + X, -23 - dy - c + signal % 2 * 3, 1, 37 + Y + dy + c))
        s.hand(28 + X, 25 + Y); s.hand(34 + X, 27 + Y)
    else:
        if on:
            for i in range(8): s.dot('mint', *m((32 + i, 27 - i // 2 + aim * i // 3, 1, 3 + i // 2 * 2)))
            if found: s.dot('ink', *m((35, 27, 3, 3), (34, 26, 1, 1), (38, 26, 1, 1), (34, 30, 1, 1), (38, 30, 1, 1)))
        s.part('silver', *m((20, 25, 10, 4), (22, 29, 3, 5))); s.part('grey', *m((30, 25, 1, 5)))
        s.dot('dark', *m((22, 26, 6, 2))); s.dot('mint', *m((22 + light * 2, 26, 2, 2)))
        s.part('sblue', *m((21, 30, 4, 3))); s.part('sblue', *m((27, 28, 3, 3)))
        if muzzle: s.part('white', *m((33, 25, 2 + muzzle, 5), (34, 22, 2, 11))); s.dot('mint', *m((36 + muzzle, 26, 3, 3)))
    s.loose()
    if copy:
        for (x, y), col in ghost(copy[1]).items():
            if y >= 40 - copy[2]: s.dot(col, (x + copy[0], y, 1, 1))
    if project: s.dot('mint', *[(33 + dx + i, 27 - round(i * j / 9), 1, 1) for i in range(0, 9) for j in (-9, -4, 0, 5, 12)])
    if puff: dust(s, puff, 2, 30)
    if clash: s.clash(66, 23, clash)
    return s
def lock():
    out = []
    for f in range(2): s = Fx(38, 38); reticle(s, 19, 19, 14 if f else 16, 'sred'); out.append(s.im)
    return out
def pulse():
    out = []
    for f in range(2): s = Fx(30, 11); s.part('mint', (8, 3, 19, 5)); s.dot('white', (12, 4, 13, 3)); s.dot('mint', (1 + f, 5, 5, 1), (3 - f, 2, 4, 1), (3, 8, 3, 1)); out.append(s.im)
    return out
def mark():
    out = []
    for f in range(2): s = Fx(44, 70); s.dot('sred' if f else 'white', (21, 0, 2, 64)); s.part('sred', (6 + f * 2, 62, 32 - f * 4, 2), (12, 60, 20, 6)); s.dot('white', (17, 62, 10, 2)); out.append(s.im)
    return out
def column():
    """The beam from orbit. The floor is row 63."""
    out = []
    for f, w in enumerate((8, 34, 42, 38, 42, 38, 24, 12, 4)):
        s = Fx(84, 70); x = 42 - w // 2; s.part('mint', (x, 1, w, 63))
        if w > 10: s.dot('panel', (x + 3 + f % 2, 0, 3, 64), (x + w - 6 - f % 2, 0, 3, 64))
        if w > 6: s.dot('white', (x + w // 4, 0, w - w // 4 * 2, 64))
        if 0 < f < 7:
            for k in (-1, 1): z = 42 + k * (w // 2 + 4 + f * 2); s.part('mint', (z - 3, 57 + f // 2, 6, 7 - f // 2)); s.dot('white', (z - 2, 57 + f // 2, 3, 1)); s.part('white', (42 + k * (w // 2 + 3 + f % 3 * 3) - 1, 10 + (f * 13) % 40, 2, 2))
        out.append(s.im)
    return out
def hologram():
    out = []
    for f in range(2):
        s = Fx(52, 40)
        for (x, y), col in ghost(1 + f).items(): s.dot(col, (x + 11, y, 1, 1))
        s.dot('mint', *[(1 + (i * 5 + f * 3) % 7, 8 + i * 6, 6, 1) for i in range(5)]); out.append(s.im)
    return out

# ---------------------------------------------------------------- Gardener
def blades(s, px, py, wide, big=0):
    """Shears held level, pointing at the opponent, turning about the pin at (px, py)."""
    n = 11 + big
    for k in (-wide, wide):
        f = lambda i: py + round(i * k)
        s.part('red', *[(px - i, f(-i), 1, 2) for i in range(2, 9)]); s.part('silver', *[(px + i, f(i), 1, 3 if i < n - 2 else 2) for i in range(1, n)])
    s.part('gold', (px, py, 2, 2)); s.part('sblue', (px - 6, py - 1, 3, 5))
def flower(s, x, y, r, base=39, tip=0):
    """Sunflower: petals round a brown seed head, on a thick stem from the floor."""
    if y + r < base: s.part('green', *[(x - 1 + round(tip * (base - j) / 20), j, 3, 1) for j in range(y, base)])
    if base - y > 16: s.part('sgreen', (x - 9, 31, 7, 3), (x - 7, 34, 5, 1)); s.part('sgreen', (x + 3, 28, 7, 3), (x + 3, 31, 5, 1))
    x += tip; q = max(1, r - 5)
    s.part('gold', *[c for i in range(12) for c in disc(x + (r - 2) * math.cos(i * math.pi / 6), y + (r - 2) * math.sin(i * math.pi / 6), 2.6 if r > 6 else 1.6)], *disc(x, y, r - 2))
    if r > 6: s.dot('syel', *[c for i in range(12) for c in disc(x + (r - 2) * math.cos(i * math.pi / 6), y + (r - 2) * math.sin(i * math.pi / 6), 1.5)])
    s.part('brown', *disc(x, y, q), round=True)
    if r > 6: s.dot('tan', *[(a, b, 1, 1) for a, b, *_ in disc(x, y, q - 1) if (a + b) % 3 == 0 and (a - b) % 2])
def gardener(dx=0, dy=0, c=0, lean=0, feet=(0, 0, 0), snip=0, grow=0, eyes='open', look=0, pot=(0, 0), shears=(0, 0), level=None, seed=None, sun=None, roots=0, puff=0, clash=0):
    """level: (pin x, pin y, how wide open, extra length) when the shears point at the opponent. sun: (x, y, size, tip) of the sunflower."""
    s = Actor(18, 23, 14, 13, dx, dy, c, lean, feet); s.eyes(eyes, look); k = s.k(14)
    s.part('straw', *move(k, (15, 7, 7, 1), (13, 8, 11, 2), (12, 10, 13, 4))); s.part('straw', *move(k, (7, 14, 23, 1), (4, 15, 29, 2), (3, 16, 3, 2), (31, 16, 3, 2)))
    s.dot('weave', *move(k, *[(x, y, 1, 1) for y in (8, 10, 15, 16) for x in range(4, 33) if (x + y) % 2 and (y > 14 or 13 <= x < 24)], (3, 17, 1, 1), (33, 17, 1, 1))); s.dot('red', *move(k, (12, 12, 13, 2)))
    X, Y = pot; m = lambda *r: [(x + X, y + Y, w, h) for x, y, w, h in r]
    s.part('green', *m((5, 23, 2, 5), (2, 23, 3, 2), (7, 21, 2, 2))); s.dot('sgreen', *m((2, 23, 3, 1), (7, 21, 2, 1)))
    if grow == 1: s.part('bloom', *m((5, 21, 2, 2)))
    if grow == 2: s.part('bloom', *m((4, 20, 4, 3))); s.dot('syel', *m((5, 21, 2, 1)))
    s.part('pot', *m((3, 30, 6, 5))); s.part('pot', *m((2, 28, 8, 2))); s.part('sblue', *m((9, 31, 3, 3)))
    if level: blades(s, *level)
    else:
        X, Y = shears; m = lambda *r: [(x + X, y + Y, w, h) for x, y, w, h in r]; w = 0.35 if snip else 0.17
        for tilt in (0.35 - w, 0.35 + w):
            at = lambda y: 31 + round((27 - y) * tilt)
            s.part('red', *m(*[(at(y), y, 2, 1) for y in range(28, 36 - snip)])); s.part('silver', *m(*[(at(y), y, 2, 1) for y in range(19, 27)]))
        s.part('gold', *m((31, 26, 2, 2))); s.part('sblue', *m((28, 29, 5, 3)))
    s.loose()
    if roots: s.dot('brown', *[(6 + dx + i * 4 * a, 38 - (i + roots) % 2, 3, 2) for i in range(1, roots + 1) for a in (-1, 1)])
    if seed: s.part('tan', (seed[0], seed[1], 2, 3))
    if sun: flower(s, sun[0], sun[1], sun[2], 39, sun[3] if len(sun) > 3 else 0)
    if puff: dust(s, puff, 2, 33)
    if clash: s.clash(67, 22, clash)
    return s
def cut():
    """A crescent slash with a second one crossing it."""
    out = []
    for f in range(2):
        s = Fx(34, 30); a = [(x, y, 1, 1) for x, y, *_ in disc(14, 15, 13) if (x + .5 - 8) ** 2 + (y + .5 - 15) ** 2 >= 14 ** 2 - 20]
        s.part('white', *[(x + 5, y, 1, 1) for x, y, *_ in a]); s.dot('panel', *[(x + 5, y, 1, 1) for x, y, *_ in a if (x + .5 - 14) ** 2 + (y + .5 - 15) ** 2 < 121])
        s.dot('white', (4 + f, 8, 11, 1), (1 + f * 2, 14, 13, 2), (4 - f, 21, 11, 1)); out.append(s.im)
    return out
def snipped():
    """Two cuts cross in an X, with leaves falling out of it."""
    out = []
    for f in range(6):
        s = Fx(48, 44); cx, cy = 24, 21; n = (14, 18, 18, 12, 6, 0)[f]
        for k in ((1,), (1, -1), (1, -1), (1, -1), (1, -1), ())[f]: s.part('white', *[(cx + i, cy + round(i * .8) * k, 3 if abs(i) < n // 2 else 1, 3 if abs(i) < n // 2 else 1) for i in range(-n, n)])
        for i in range(6):
            a = i * 1.05 + .4; d = 4 + f * 3.4; x, y = round(cx + d * math.cos(a)), round(cy + d * math.sin(a) * .8 + f * f * .4)
            if f and y < 41: s.dot('sgreen' if i % 2 else 'green', (x, y, 4 - (f > 3), 2), (x + 1, y - 1, 2, 1))
        out.append(s.im)
    return out
def mound():
    out = []
    for f in range(2): s = Fx(30, 14); s.part('brown', (3, 10, 24, 3), (8, 7, 17, 4), (13 + f, 4, 9, 5)); s.dot('tan', (14 + f, 4, 5, 1), (9, 7, 4, 1), (4, 10, 3, 1)); s.dot('sgreen', (17 + f, 1, 2, 3), (15 + f, 1, 2, 1)); s.dot('brown', (5 - f, 5 + f, 2, 2), (1 + f, 9, 2, 2)); out.append(s.im)
    return out
def flytrap():
    """Two toothed jaws hinged at the floor. They snap shut round the opponent once, hold, then open. The floor is row 57."""
    out = []; Z = 58
    for f, (h, gap, hide) in enumerate(((14, 8, 0), (36, 24, 0), (46, 26, 0), (47, 27, 0), (46, 0, 0), (45, 0, 1), (45, 0, 1), (46, 0, 0), (46, 26, 0), (44, 28, 0), (26, 16, 0), (10, 6, 0))):
        s = Fx(96, 62); cx = 48
        s.part('green', (cx - 14, Z - 4, 28, 4), (cx - 9, Z - 7, 18, 4)); shell = {-1: [], 1: []}; lip = {-1: [], 1: []}
        for k in (-1, 1):
            for j in range(h):
                u = j / h; bulge = math.sin(math.pi * min(1, u * .92 + .06)) ** .7; inner = gap * u ** .8; w = max(2, round((9 if gap else 21 + hide * 2) * bulge))
                a = round(cx + k * inner); shell[k].append((a if k > 0 else a - w, Z - 5 - j, w, 1)); lip[k].append((a if k > 0 else a - 2, Z - 5 - j, 2, 1))
        for k in (-1, 1):
            s.part('sgreen', *shell[k]); s.dot('green', *[(x + w - 2 if k > 0 else x, y, 2, 1) for x, y, w, _ in shell[k] if w > 5])
            s.dot('bloom', *lip[k]); s.dot('red', *[(x + (2 if k > 0 else -1), y, 1, 1) for x, y, *_ in lip[k][3:-3]])
            if gap: s.part('white', *[(x - 4 if k > 0 else x + 2, y, 4, 2) for x, y, *_ in lip[k][6::6]])
        if not gap and h > 12: s.part('white', *[(cx - 5 if i % 2 else cx, Z - 8 - i * 3, 5, 2) for i in range(1, h // 3 - 2)])
        out.append(s.im)
    return out
def seeds():
    out = []
    for f in range(2):
        s = Fx(34, 26)
        for x, y in ((22 + f, 12), (12 - f, 4), (11 + f, 20)): s.part('dark', (x, y, 8, 3), (x + 1, y - 1, 5, 5)); s.dot('white', (x + 1, y + 1, 6, 1)); s.dot('gold', (x - 7, y + 1, 5, 1))
        out.append(s.im)
    return out

# ---------------------------------------------------------------- Pilot
def turn(im, ang):
    """Any angle: turn it at 9 times the size, then let each block take the colour that fills most of it."""
    big = im.resize((360, 360), 0).rotate(-ang); q = big.load(); out = im.copy(); o = out.load()
    for x in range(40):
        for y in range(40): c = [q[x * 9 + i, y * 9 + j] for i in range(9) for j in range(9)]; o[x, y] = max(sorted(set(c)), key=lambda v: c.count(v) * (1.35 if v[3] and v[:3] == (11, 13, 28) else 1))
    return out
def pilot(dx=0, dy=0, pitch=0, ang=0, spin=0, wave=0, eyes='open', look=0, wash=0, streak=0, clash=0):
    """pitch: how many px the nose rises. ang: turn of the whole plane, clockwise. He never leaves the plane, but the plane may leave the scene."""
    p = Stage(); p2 = Actor.__new__(Actor); p2.__dict__.update(p.__dict__); star = spark.Spark(0, cx=20, cy=16, a=14, b=14, feet=False)
    p2.im.paste(star.im, (40, 24)); p2.px = p2.im.load(); p2.cells_ = star.cells_; p2.lean = 0; p2.cy, p2.b = 16, 14; s = p2
    s.on('brown', (0, 14, 40, 2))
    for x in (13, 21): s.part('brown', (x, 11, 6, 7)); s.dot('sky', (x + 1, 12, 4, 5)); s.dot('ink', (x + 2 + look, 13, 2, 3) if eyes == 'open' else (x + 1, 15, 4, 1) if eyes == 'shut' else (x + 1, 14, 4, 2))
    s.part('silver', *(((36, 25, 1, 13),), ((36, 28, 1, 7),), ((36, 23, 1, 15),))[spin]); s.part('grey', (33, 30, 3, 3))
    if spin == 2: s.dot('white', (36, 26, 1, 3), (36, 34, 1, 2))
    s.part('gold', (3, 26, 4, 4)); s.part('gold', (5, 29, 27, 6), (3, 29, 2, 3)); s.dot('white', (9, 29, 2, 6)); s.dot('navy', (28, 29, 4, 6))
    s.part('cream', (13, 34, 13, 2)); s.part('dark', (27, 36, 3, 2))
    s.part('red', (14, 23, 12, 2)); s.part('red', (8, 21 + wave, 6, 3)); s.part('red', (3, 20 - wave, 5, 3))
    s.hand(15, 27); s.hand(23, 27)
    im = s.im.crop((40, 24, 80, 64))
    if ang % 90 == 0: im = im.rotate(-ang)
    elif ang: im = turn(im, ang)
    out = Stage(); q = im.load()
    for x in range(40):
        for y in range(40):
            if q[x, y][3]:
                X, Y = x + 40 + dx, y + 24 + dy - round((x - 20) * pitch / 20)
                if 0 <= X < 120 and 0 <= Y < 64: out.px[X, Y] = q[x, y]
    if wash: out.dot('steam', *[(dx + 41 + (i * 4 + wash * 3) % 9, dy + 24 + i * 3, 4 + i % 2 * 3, 1) for i in range(5)])
    if streak: out.dot('steam', *[(dx - 4 - n - streak * 2, dy + y, n, 1) for y, n in ((12, 6), (27, 9), (33, 7)) if dx - 4 - n - streak * 2 >= -40 and dy + y >= -24])
    if clash: Actor.clash(out, 42 + dx, 21 + dy, clash)
    return out
def drill():
    """Air wound into a cone, with bands that climb toward the point."""
    out = []
    for f in range(4):
        s = Fx(50, 30); m = [(3 + i, 15 + j) for i in range(44) for h in [round(12 - i * .26)] for j in range(-h, h + 1)]
        s.part('white', *[(x, y, 1, 1) for x, y in m]); s.dot('panel', *[(x, y, 1, 1) for x, y in m if (x + (y - 15) // 2 - f * 3) % 12 < 5]); s.dot('ink', *[(x, y, 1, 1) for x, y in m if (x + (y - 15) // 2 - f * 3) % 12 == 5])
        out.append(s.im)
    return out
def flyby():
    """The plane from further away."""
    out = []
    for f in range(2):
        s = Fx(34, 26); s.part('sblue', *[(16 - w // 2, 3 + j, w, 1) for j, w in enumerate((2, 2, 4, 6, 10, 16, 14, 10, 8, 6))]); s.dot('sred', (15, 3, 2, 2), (14, 5, 4, 1), (13, 6, 6, 1)); s.dot('syel', (8, 8, 3, 1), (9, 9, 2, 1))
        s.part('brown', (12, 7, 9, 3)); s.dot('sky', (13, 8, 3, 2), (17, 8, 3, 2)); s.part('red', (12, 13, 8, 1), (5, 12 + f, 7, 2)); s.part('gold', (4, 14, 3, 3)); s.part('gold', (5, 16, 19, 5)); s.dot('white', (8, 16, 2, 5)); s.dot('navy', (21, 16, 3, 5)); s.part('cream', (11, 20, 9, 1)); s.part('dark', (19, 22, 2, 1))
        s.part('silver', (27, 14 + f * 2, 1, 10 - f * 4)); s.dot('grey', (25, 18, 1, 2)); out.append(s.im)
    return out
def bomb(r):
    out = []
    for f in range(2):
        n = 2 * r + 12; s = Fx(n, n + 2); c = n // 2; y = c + 3; s.part('dark', *disc(c, y, r), round=True); s.dot('grey', (c - r // 2 - 1, y - r // 2 - 1, max(2, r // 2), max(1, r // 3))); s.part('grey', (c - 2, y - r - 2, 4, 2))
        s.dot('tan', (c, y - r - 4, 1, 2), (c + 1, y - r - 5, 2, 1)); s.dot('syel' if f else 'orange', (c + 2, y - r - 7, 3, 3)); s.dot('white', (c + 3, y - r - 6, 1, 1)); out.append(s.im)
    return out
def gust():
    out = []
    for f in range(2):
        s = Fx(44, 30)
        def curl(x, y, n, r):
            """A wind line that ends in a curl."""
            pts = [(i, y) for i in range(x, x + n)] + [(round(x + n + r * math.sin(a / 8)), round(y - r + r * math.cos(a / 8))) for a in range(0, 36)]
            return [(a, b, 2, 2) for a, b in pts]
        for q in (curl(4 + f, 14, 24, 5), curl(10 - f, 20, 17, 0), curl(3 + f * 2, 25, 26, 4)): s.part('white', *q)
        s.dot('panel', (6, 15, 12 + f * 3, 1), (6, 26, 14 + f * 3, 1)); out.append(s.im)
    return out

# ---------------------------------------------------------------- Astronomer
TELE = [('gold', (0, 1, 9, 4), (9, 0, 6, 6)), ('tan', (6, 1, 1, 4)), ('panel', (14, 1, 1, 4))]
def star5(s, x, y, r=5, col='syel'):
    m = [(x, y - 5, 1, 2), (x - 1, y - 3, 3, 1), (x - 5, y - 2, 11, 2), (x - 4, y, 9, 1), (x - 3, y + 1, 7, 2), (x - 4, y + 3, 3, 2), (x + 2, y + 3, 3, 2)] if r == 5 else [(x, y - 3, 1, 2), (x - 3, y - 1, 7, 1), (x - 2, y, 5, 2), (x - 2, y + 2, 2, 1), (x + 1, y + 2, 2, 1)]
    s.part(col, *m); s.dot('white', (x - 1, y - 2 if r == 5 else y - 1, 2, 2))
def moon(s, x, y, r, phase=0, dents=0):
    """phase 0 is full; the shadow then eats it from the left until a crescent is left."""
    m = disc(x, y, r); d = (0, 1.55, .85, .5)[phase]
    if phase: m = [q for q in m if (q[0] + .5 - x + r * d) ** 2 + (q[1] + .5 - y) ** 2 >= r * r * (1 if phase > 1 else 1.0)]
    if phase == 1: m = [q for q in disc(x, y, r) if q[0] > x - r * .35 - (r * r - (q[1] - y) ** 2) ** .5 * .15 if (q[1] - y) ** 2 < r * r]
    s.part('beam', *m, round=True); on = {(a, b) for a, b, *_ in m}
    for a, b, q in ((-5, -5, 3), (4, 3, 4), (-6, 5, 2.4), (4, -7, 2.2), *(((9, 1, 3.4),) if dents else ())): s.dot('straw' if (a, b) != (9, 1) else 'tan', *[c for c in disc(x + a, y + b, q) if c[:2] in on])
def astronomer(dx=0, dy=0, c=0, lean=0, feet=(0, 0, 0), tilt=0, twinkle=0, glint=False, eyes='shut', look=0, bat=None, lens=0, hold=False, star=None, lune=None, puff=0, clash=0):
    """bat: (grip x, y, angle) when both hands swing or raise the telescope. hold: one hand keeps his hat on. star: (x, y) of a loose star."""
    s = Actor(17, 22, 15, 14, dx, dy, c, lean, feet); s.eyes(eyes, look); k = s.k(13)
    s.part('hat', *move(k, (12, 11, 11, 2), (13, 9, 9, 2), (15, 6, 7, 3), (17, 4, 6, 2), (20, 3, 6, 2), (25, 4, 2, 3))); s.part('hat', *move(k, (7, 13, 20, 2)))
    s.dot('gold', *move(k, (15, 9, 1, 3), (14, 10, 3, 1), (19, 6, 1, 3), (18, 7, 3, 1)))
    if bat:
        x, y, a = bat; r = math.radians(a); s.place(TELE, (3, 3), (x + .5, y + .5), a)
        s.hand(x - 1, y - 1); s.hand(*((8 + k, 10) if hold else (round(x - 1 + 5 * math.cos(r)), round(y - 1 + 5 * math.sin(r)))))
        if lens: q = (x + 14, y); s.part('hat', *disc(*q, 1 + lens)); s.dot('bloom', (q[0] - 1, q[1] - 1, 2, 2))
    else:
        tube = lambda i: 20 - i * (3, 2, 4)[tilt] // 6
        s.part('gold', *[(20 + i, tube(i), 1, 4) for i in range(9)])
        s.part('gold', *[(29 + i, tube(8 + i) - 1, 1, 6) for i in range(6)]); s.dot('tan', (26, tube(6), 1, 4)); s.dot('white' if glint else 'panel', (34, tube(13), 1, 4))
        s.part('sblue', (22, tube(3) + 5, 3, 3)); s.part('sblue', (27, tube(8) + 5, 3, 3))
    s.loose()
    for i, (x, y) in enumerate(((34, 5), (4, 6), (12, 3))):
        if (twinkle >> i) & 1: s.dot('gold', (x, y - 1, 1, 3), (x - 1, y, 3, 1))
    if star: star5(s, *star)
    if lune: moon(s, *lune)
    if puff: dust(s, puff, 2, 30)
    if clash: s.clash(67, 22, clash)
    return s
def comet():
    out = []
    for f in range(2): s = Fx(38, 17); s.dot('gold', (4 + f, 5, 20, 2), (1 + f * 2, 8, 23, 2), (6 - f, 11, 17, 2)); s.dot('white', (10, 8, 14, 1)); star5(s, 30, 8); out.append(s.im)
    return out
def speck():
    out = []
    for f in range(2): s = Fx(20, 20); s.part('hat', *disc(10, 10, 6)); s.dot('ink', *disc(10, 10, 4)); s.dot('bloom', *(((3, 9, 2, 2), (15, 9, 2, 2)) if f else ((9, 3, 2, 2), (9, 15, 2, 2)))); out.append(s.im)
    return out
def hole():
    """A black hole that swells while bright bands spiral into it, then shrinks to a point."""
    out = []
    for f, r in enumerate((4, 7, 10, 12, 13, 14, 14, 9, 4)):
        s = Fx(84, 68); cx, cy = 42, 34; R = r * 2.1; m = {}
        for x in range(84):
            for y in range(68):
                X, Y = x + .5 - cx, y + .5 - cy; q = math.hypot(X, Y)
                if r <= q < R:
                    b = (math.atan2(Y, X) + q * .16 - f * .9) % (math.pi * 2 / 3) / (math.pi * 2 / 3)
                    if q < r + 2: m[x, y] = 'gold'
                    elif b < .55 * (1 - (q - r) / (R - r) * .6): m[x, y] = 'bloom' if b < .16 else 'purple'
        s.part('hat', *[(x, y, 1, 1) for x, y in m]); s.part('ink', *disc(cx, cy, r), round=True)
        for (x, y), col in m.items(): s.dot(col, (x, y, 1, 1))
        if 1 < f < 8:
            for i in range(7): a = i * .9 + f * .5; d = R + 11 - (f * 4 + i * 3) % 11; x, y = round(cx + d * math.cos(a)), round(cy + d * .8 * math.sin(a)); s.dot(('syel', 'white')[i % 2], (min(81, max(0, x)), min(65, max(0, y)), 2, 2))
        out.append(s.im)
    return out
def crescent():
    s = Fx(24, 24); moon(s, 10, 12, 9.5, 3); return [s.im.rotate(-90 * f) for f in range(4)]

STILL = dict(matcha=matcha, boombox=boombox, probe=probe, gardener=gardener, pilot=pilot, astronomer=astronomer)
GO, ZIP, BACK, UP, WIDE = (-2, 0, 0), (-4, -1, 0), (2, 0, 0), (0, 2, -1), (0, 0, 2)        # feet: gliding, dashing, wound up, in the air, planted
MOVES = dict(
    matcha=dict(
        quick=D(name='Whisk Fling', line='Whips the tea to a froth, then flings the foamy bamboo whisk. It splats green all over the opponent.', fx=whirl(), path='fly', start=(58, 18), launch=660, hit=910, arc=4, total=1420, push=7, impact=burst(['matcha', 'lime', 'white'], 'big', core='matcha', size=40, n=10, drop=2), frames=[
            (60, D()), (70, D(bowl=(3, 2), right=(23, 29), look=1)), (70, D(bowl=(7, 4), whisk=1, look=1, lean=-1))] + [
            (45, D(bowl=(7, 4), whisk=(0, 2, 3, 1)[i % 4], look=1, lean=(-1, -2)[i % 2], eyes='line', foam=1 + i // 2)) for i in range(4)] + [
            (70, D(bowl=(-1, 2), foam=2, look=1, fling=(31, 20, 315))), (130, D(dx=-4, bowl=(-5, 2), foam=1, lean=-3, fling=(30, 11, 270), eyes='line', feet=BACK)), (80, D(dx=6, bowl=(-5, 1), lean=2, fling=(38, 13, 0), eyes='line', feet=ZIP)),
            (90, D(dx=13, bowl=(-5, 0), lean=3, right=(38, 23), eyes='line', feet=ZIP)), (160, D(dx=12, bowl=(-5, 0), lean=2, right=(36, 27), feet=GO)), (100, D(dx=6, dy=-1, bowl=(-5, 1), lean=1, right=(31, 28), feet=GO)), (90, D(dx=2, bowl=(-2, 0), eyes='happy')), (100, D(dy=-1, eyes='happy'))]),
        power=D(name='Tea Time', line='Tips the bowl, and a giant iron kettle copies the move. It pours a flood of hot matcha over the opponent.', fx=kettle(), impact=boom('matcha', 'lime', ['matcha', 'white', 'lime', 'matcha', 'white', 'lime'], floor='matcha', big=3), path='volley', launch=330, hit=1450, total=2150, volley=[
                D(imp='impact', launch=330, hit=1450, push=17, shake=5, at=(131, 24)), D(imp='fx', launch=330, hit=330, at=(115, 11), push=.01, pace=80), D(launch=330, hit=920, push=2), D(launch=330, hit=1080, push=2), D(launch=330, hit=1240, push=2)], frames=[
            (60, D()), (90, D(bowl=(0, 1), look=1)), (90, D(dy=-2, bowl=(3, -1), look=1, feet=UP)), (90, D(dy=-4, bowl=(8, -3), look=1, lean=1, feet=UP)), (160, D(dy=-4, bowl=(10, -3), eyes='wide', look=1, feet=UP)), (150, D(dy=-3, bowl=(10, -2), eyes='happy', look=1, feet=UP)), (90, D(c=1, bowl=(11, -1), eyes='line', look=1, lean=1)),
            *[(90, D(c=2, tip=(34, 22, 1 + i), eyes='line', look=1, lean=3 - i % 2, feet=WIDE)) for i in range(7)], (90, D(c=2, tip=(34, 22, 0), eyes='wide', look=1, lean=1, feet=WIDE)), (120, D(c=2, bowl=(8, 0), fill=0, eyes='shut', lean=-2, feet=WIDE)), (120, D(c=1, bowl=(4, 0), fill=0, eyes='wide', look=1)), (130, D(dy=-1, bowl=(0, 0), fill=0, eyes='happy')), (130, D(dy=-2, eyes='happy', fill=1)), (110, D(dy=-1, eyes='happy'))]),
        shield=D(name='Singing Bowl', line='Drains the bowl and turns it on its side. The shot makes it ring like a gong, and the sound rolls back.', fx=gong(), path='fly', start=(66, 21), launch=790, hit=1030, block=520, guard=50, total=1500, impact=burst(['gold', 'lime', 'white'], 'line', core='gold'), frames=[
            (60, D()), (150, D(bowl=(0, -2), fill=1, eyes='happy')), (70, D(bowl=(0, -1), fill=0, eyes='open')), (50, D(shield=(-2, 1), eyes='open', lean=-1)), (190, D(dx=2, c=2, shield=(0, 0), eyes='line', look=1, feet=WIDE)),
            (70, D(dx=-1, c=2, shield=(0, 0), eyes='shut', lean=-2, feet=WIDE, clash=1)), (70, D(dx=-1, c=2, shield=(-1, 0), eyes='shut', lean=-1, feet=WIDE, clash=2)), (45, D(shield=(1, 0), eyes='happy', hum=1)), (45, D(shield=(-1, 0), eyes='happy', hum=2)), (40, D(shield=(1, 0), eyes='happy', hum=3)),
            (80, D(dx=3, lean=2, shield=(1, 0), eyes='happy', hum=4, feet=GO)), (70, D(dx=3, lean=2, shield=(0, 0), eyes='happy', feet=GO)), (100, D(dx=2, lean=1, shield=(0, 0), eyes='happy', feet=GO)), (120, D(shield=(-1, 1), eyes='happy')), (110, D(fill=0, bowl=(0, 0), eyes='happy')), (90, D(fill=1, eyes='happy'))])),
    boombox=dict(
        quick=D(name='Eject', line='A cassette pops out of the top, and one swat sends it spinning across.', fx=cassette(), path='fly', start=(56, 14), launch=510, hit=780, arc=4, total=1240, impact=burst(['orange', 'dark', 'cream'], 'big', core='orange'), frames=[
            (60, D()), (70, D(t=3, right=(20, 22), c=1)), (60, D(t=3, inside=5)), (60, D(tape=(35, 17, 0), eyes='open', look=1, notes=False)), (70, D(tape=(38, 10, 45), notes=False, eyes='open', look=1, dy=-1)), (120, D(tape=(41, 6, 90), notes=False, dx=-3, lean=-3, right=(30, 13), eyes='line', look=1, feet=BACK)),
            (70, D(tape=(44, 11, 180), notes=False, dx=4, lean=2, right=(35, 10), eyes='line', look=1, feet=ZIP)), (90, D(dx=8, lean=3, right=(37, 12), notes=False, eyes='happy', feet=ZIP)), (180, D(dx=8, lean=2, right=(35, 17), notes=False, feet=GO)), (100, D(dx=4, dy=-1, lean=1, t=5, feet=GO)), (90, D(dx=1, t=6, pulse=1)), (90, D(dy=-1, t=7))]),
        power=D(name='Max Volume', line='Turns it all the way up. Every stomp throws an equalizer bar out of the floor, and the last beat hits off the scale.',
            fx=bars([(2,), (4,), (6,), (6,), (4,), (2,)], 1), fx2=bars([(4,), (8,), (10,), (9,), (6,), (3,)], 1), ret=bars([(6, 4, 5), (14, 10, 11), (15, 12, 14), (13, 15, 12), (15, 13, 14), (12, 9, 10), (7, 5, 6), (3, 2, 2)], 3), impact=boom('sred', 'syel', ['mint', 'syel', 'sred', 'mint', 'syel', 'sred'], floor='mint', big=3), path='volley', launch=700, hit=1330, total=2100, volley=[
                D(imp='fx', launch=700, hit=700, at=(58, 9), push=.01, pace=70), D(imp='fx2', launch=700, hit=960, at=(82, 9), push=.01, pace=70, shake=1), D(imp='impact', launch=700, hit=1330, push=17, shake=5, at=(131, 24)), D(imp='ret', launch=700, hit=1270, at=(131, 9), push=.01, pace=65)], frames=[
            (60, D()), (80, D(right=(20, 22), eyes='open')), (90, D(right=(22, 22), eyes='line', pulse=1, c=1)), (90, D(right=(24, 21), eyes='wide', loud=1, dy=-1)), (80, D(eyes='line', loud=2, pulse=1, c=1, notes=False)),
            (100, D(dy=-6, eyes='happy', notes=False, feet=UP)), (100, D(dy=-8, eyes='happy', notes=False, feet=UP)), (100, D(dy=-5, eyes='happy', notes=False, feet=UP)), (60, D(c=3, eyes='shut', notes=False, loud=1, pulse=1, puff=1)), (50, D(c=2, eyes='line', notes=False, loud=2, puff=2)),
            (75, D(dy=-6, eyes='happy', notes=False, feet=UP)), (75, D(dy=-6, eyes='happy', notes=False, feet=UP)), (60, D(c=3, eyes='shut', notes=False, loud=1, pulse=1, puff=1)), (50, D(c=3, eyes='line', notes=False, loud=2, puff=2)),
            (60, D(dy=-8, eyes='wide', notes=False, feet=UP)), (90, D(dy=-13, eyes='wide', lean=-1, notes=False, feet=UP)), (50, D(dy=-7, eyes='line', notes=False, feet=UP)), (60, D(c=3, eyes='shut', notes=False, loud=1, pulse=1, puff=1, feet=WIDE)),
            (80, D(c=3, eyes='line', notes=False, loud=2, pulse=1, puff=2, feet=WIDE)), (130, D(c=3, eyes='line', notes=False, loud=1, pulse=1, feet=WIDE)), (130, D(c=2, eyes='line', notes=False, loud=2, feet=WIDE)), (120, D(c=1, notes=False)), (110, D(dy=-1, t=4, pulse=1)), (110, D(t=5))]),
        shield=D(name='Disco Ball', line='Points up, and a mirror ball drops in to stop the shot. It lights up and throws the lights back.', fx=lights(), path='fly', start=(82, 22), launch=790, hit=1020, block=500, guard=69, total=1500, impact=burst(['sred', 'syel', 'mint', 'panel'], 'star', core='white'), frames=[
            (60, D()), (80, D(right=(33, 12), dy=-1, notes=False)), (60, D(right=(33, 10), dy=-2, notes=False, ball=(56, -9, 0))), (60, D(right=(33, 10), dy=-1, notes=False, ball=(56, 8, 1))), (60, D(notes=False, c=1, ball=(56, 24, 2))), (180, D(notes=False, c=2, eyes='line', ball=(56, 22, 3), feet=WIDE)),
            (60, D(notes=False, c=2, dx=-1, eyes='shut', ball=(54, 22, 4), feet=WIDE, clash=1)), (70, D(notes=False, c=2, dx=-1, eyes='shut', ball=(53, 22, 5), feet=WIDE, clash=2)), (80, D(notes=False, ball=(57, 22, 6), dy=-1, pulse=1)), (80, D(notes=False, ball=(56, 22, 7), lit=1, dy=-2)),
            (80, D(notes=False, ball=(56, 22, 8), lit=2, lean=2, dx=2, pulse=1)), (80, D(notes=False, ball=(56, 22, 9), lit=3, lean=-2, dx=-1, dy=-1)), (80, D(notes=False, ball=(56, 22, 10), lit=4, lean=2, dx=2, pulse=1)), (90, D(notes=False, ball=(56, 22, 11), dy=-1)), (60, D(notes=False, ball=(56, 6, 12), pulse=1)), (60, D(notes=False, ball=(56, -9, 13))), (90, D(t=6, dy=-1))])),
    probe=dict(
        quick=D(name='Target Lock', line='Throws a red target onto the opponent. It locks on, then one clean pulse follows it in.', fx=lock(), fx2=pulse(), impact=burst(['mint', 'white', 'panel'], 'line', core='mint'), path='volley', launch=290, hit=850, total=1300, volley=[
                D(fx='fx', launch=290, hit=510, start=(52, 24), end=(131, 24), push=.01, stay=340, step=90), D(fx='fx2', imp='impact', launch=690, hit=850, start=(66, 27), end=(118, 25), push=8, at=(125, 24))], frames=[
            (60, D()), (80, D(lens='white', light=1)), (80, D(dx=-1, lens='white', aim=-2, light=2)), (70, D(dx=-1, aim=2, lens='sred')), (110, D(dx=2, lens='sred', on=False, lean=1, feet=GO)), (110, D(dx=2, lens='sred', on=False, light=1, lean=1, feet=GO)), (180, D(dx=-3, c=1, lens='sred', on=False, light=2, lean=-2, feet=BACK)),
            (60, D(dx=5, lens='white', on=False, lean=1, gun=(-1, 0), muzzle=2, feet=GO)), (100, D(dx=2, on=False, lean=-1, gun=(-3, -1), feet=GO)), (120, D(dx=3, on=False, feet=GO)), (110, D(dx=1, found=True)), (120, D(found=True)), (90, D(light=1))]),
        power=D(name='Orbital Strike', line='Signals straight up. A marker drops onto the opponent, and a satellite answers with one enormous beam.', fx=mark(), ret=column(), impact=burst(['mint', 'white', 'panel'], 'big', core='white', size=40, n=10), impact2=boom('mint', 'white', ['mint', 'panel', 'white', 'mint', 'panel'], floor='mint', big=3), path='volley', launch=710, hit=1790, total=2450, volley=[
                D(fx='fx', launch=710, hit=720, start=(131, 11), end=(131, 11), push=.01, stay=520, step=80), D(imp='ret', launch=710, hit=1250, at=(131, 11), pace=75, push=3), D(launch=710, hit=1325, push=2, shake=5), D(imp='impact2', launch=710, hit=1790, at=(131, 24), push=17)], frames=[
            (60, D()), (80, D(lens='white', on=False)), (70, D(up=True, gun=(0, 2), lens='white')), (110, D(c=2, up=True, gun=(0, 1), feet=WIDE, puff=1))] + [
            (55, D(c=2, up=True, gun=(0, 0), lens=('mint', 'white')[i % 2], signal=i + 1, feet=WIDE)) for i in range(6)] + [(60, D(c=1, up=True, gun=(0, 1))), (130, D(lens='sred', on=False, dy=-1)), (130, D(lens='sred', on=False, dx=1, lean=1)), (130, D(lens='sred', on=False, light=1, dx=1, lean=2)), (150, D(lens='sred', on=False, light=2, dx=-2, lean=-2, c=1)),
            (90, D(dx=-4, c=2, lean=-3, lens='white', on=False, feet=WIDE)), (120, D(dx=-6, c=2, lean=-3, lens='white', on=False, feet=WIDE)), (120, D(dx=-5, c=2, lean=-3, lens='mint', on=False, feet=WIDE)), (120, D(dx=-6, c=2, lean=-2, lens='white', on=False, feet=WIDE)), (120, D(dx=-3, lens='mint', on=False)), (110, D(dy=-1, found=True)), (110, D(found=True)), (90, D(light=1))]),
        shield=D(name='Decoy', line='The scanner projects a hologram of him. It takes the shot, glitches, then charges the opponent.', fx=hologram(), path='fly', start=(64, 20), launch=810, hit=1060, block=520, guard=73, total=1500, impact=burst(['mint', 'white', 'teal'], 'big', core='mint', size=40, n=10), frames=[
            (60, D()), (70, D(lens='white', light=1, on=False)), (60, D(on=False, project=1, copy=(39, 0, 14), light=2)), (60, D(on=False, project=1, copy=(39, 0, 26))), (60, D(on=False, project=1, copy=(39, 0, 40), light=1)), (210, D(on=False, c=2, copy=(39, 0, 40), feet=WIDE)),
            (70, D(on=False, c=2, lens='white', copy=(38, 3, 40), feet=WIDE, clash=1)), (70, D(on=False, c=2, lens='white', copy=(38, 2, 40), feet=WIDE, clash=2)), (70, D(on=False, copy=(38, 0, 40), light=1)), (80, D(on=False, copy=(36, 1, 40), light=2, lean=-2, dx=-2)),
            (90, D(on=False, dx=4, lean=3, feet=GO, light=1)), (160, D(on=False, dx=4, lean=2, feet=GO)), (110, D(on=False, dx=2, light=1)), (110, D(found=True, dy=-1)), (110, D(found=True)), (80, D(light=1))])),
    gardener=dict(
        quick=D(name='Quick Trim', line='Swoops in with the shears wide open and snips. The cut carries on to the opponent.', fx=cut(), path='fly', start=(82, 24), launch=520, hit=720, total=1240, push=7, impact=snipped(), frames=[
            (60, D()), (70, D(snip=1)), (70, D(level=(32, 27, .1, 0), look=1)), (150, D(dx=-6, level=(31, 27, .55, 0), lean=-3, eyes='line', look=1, feet=BACK)), (50, D(dx=8, dy=-1, level=(34, 27, .55, 0), lean=2, eyes='line', look=1, feet=ZIP)), (60, D(dx=22, dy=-1, level=(35, 27, .55, 0), lean=3, eyes='line', look=1, feet=ZIP)), (60, D(dx=28, level=(35, 27, .1, 0), lean=3, eyes='line', look=1, feet=ZIP)),
            (70, D(dx=28, level=(35, 27, 0, 0), lean=2, eyes='line', look=1, feet=GO)), (130, D(dx=27, level=(34, 27, 0, 0), lean=1, look=1, feet=GO)), (80, D(dx=18, dy=-2, level=(33, 27, .1, 0), feet=(2, 0, 0))), (80, D(dx=8, dy=-2, feet=(2, 0, 0))), (80, D(dx=1, eyes='happy')), (80, D(snip=1, eyes='happy')), (80, D(eyes='happy'))]),
        power=D(name='Flytrap', line='Stamps the pot down and its roots dig in. They tunnel across, and a giant flytrap snaps shut in one huge bite, then spits the opponent out.', fx=mound(), impact=flytrap(), ret=burst(['sgreen', 'white', 'bloom'], 'big', core='white', size=48, n=10), impact2=boom('sgreen', 'white', ['sgreen', 'brown', 'bloom', 'sgreen', 'brown'], floor='brown', big=1), path='volley', launch=560, hit=1580, total=2300, volley=[
                D(fx='fx', launch=560, hit=980, start=(16, 32), end=(127, 32), behind=True, ease=1.3, push=.01), D(imp='impact', launch=560, hit=980, at=(131, 12), pace=75, push=3, shake=1), D(imp='ret', launch=560, hit=1280, at=(131, 14), push=2, shake=2), D(imp='impact2', launch=560, hit=1580, at=(131, 24), push=17, shake=4)], frames=[
            (60, D()), (80, D(snip=1, look=-1)), (80, D(dy=-4, look=-1, pot=(0, -1), feet=UP)), (100, D(dy=-8, look=-1, pot=(0, -2), lean=1, feet=UP)), (70, D(c=3, eyes='shut', lean=-1, puff=1, feet=WIDE)), (80, D(c=3, eyes='line', puff=2, roots=1, feet=WIDE)), (90, D(c=3, eyes='line', roots=2, grow=1, look=1, feet=WIDE)),
            (100, D(c=3, eyes='line', roots=3, grow=1, look=1, feet=WIDE)), (120, D(c=3, eyes='line', roots=3, look=1, lean=1, feet=WIDE)), (200, D(c=2, eyes='wide', roots=2, look=1, lean=1, feet=WIDE)), (150, D(c=2, eyes='wide', roots=2, look=1, feet=WIDE)), (150, D(c=2, eyes='wide', roots=2, look=1, lean=-1, feet=WIDE)), (150, D(c=3, eyes='line', snip=1, roots=2, look=1, lean=1, feet=WIDE)), (150, D(c=2, eyes='line', snip=1, roots=1, look=1, feet=WIDE)),
            (120, D(c=1, eyes='happy')), (130, D(dy=-2, eyes='happy', grow=1)), (150, D(dy=-1, eyes='happy', grow=2)), (100, D(eyes='happy', grow=1))]),
        shield=D(name='Sunflower', line='His plant drops a seed, and a giant sunflower shoots up to take the shot. Then it spits its seeds back.', fx=seeds(), path='fly', start=(80, 22), launch=890, hit=1120, block=610, guard=68, total=1640, impact=burst(['dark', 'gold', 'white'], 'big', core='gold'), frames=[
            (60, D()), (70, D(grow=1, look=-1)), (70, D(grow=2, look=-1)), (50, D(seed=(12, -4), look=-1)), (50, D(seed=(32, -10), look=1)), (50, D(seed=(48, 8), look=1)), (50, D(seed=(54, 34), look=1)), (50, D(sun=(55, 30, 4), look=1, eyes='wide')), (50, D(sun=(55, 20, 7), look=1, eyes='wide')), (110, D(c=2, sun=(55, 20, 12), look=1, eyes='line', feet=WIDE)),
            (70, D(c=2, dx=-1, sun=(55, 20, 12, -3), eyes='shut', feet=WIDE, clash=1)), (70, D(c=2, dx=-1, sun=(55, 20, 12, -2), eyes='shut', feet=WIDE, clash=2)), (140, D(sun=(55, 21, 12, -5), look=1, eyes='open', lean=-1)),
            (80, D(sun=(55, 20, 12, 5), look=1, eyes='line', lean=2, snip=1)), (150, D(sun=(55, 20, 12, 3), look=1, lean=1)), (110, D(sun=(55, 20, 12), look=1, eyes='happy')), (60, D(sun=(55, 24, 9), eyes='happy')), (60, D(sun=(55, 32, 5), eyes='happy')), (100, D(eyes='happy', dy=-1))])),
    pilot=dict(
        quick=D(name='Corkscrew', line='Pulls up, then dives in low. The propeller winds the air into a drill and sends it into the opponent.', fx=drill(), path='fly', start=(88, 27), launch=560, hit=740, total=1300, push=8, impact=burst(['steam', 'white', 'gold'], 'line', core='white', size=40, n=10), frames=[
            (60, D()), (60, D(spin=2, eyes='line')), (70, D(dx=-3, dy=-4, pitch=3, spin=1, wave=1, eyes='line')), (80, D(dx=-6, dy=-10, pitch=5, spin=2, eyes='line')), (110, D(dx=-6, dy=-13, pitch=2, spin=1, wave=1, eyes='line')), (60, D(dx=2, dy=-11, pitch=-4, spin=2, eyes='line', streak=1)), (60, D(dx=16, dy=-5, pitch=-5, spin=1, wave=1, eyes='line', streak=2)), (60, D(dx=29, dy=-1, pitch=-1, spin=2, eyes='line', streak=2)),
            (80, D(dx=33, dy=-2, pitch=2, spin=1, wave=1, eyes='line', streak=1)), (100, D(dx=33, dy=-7, pitch=5, spin=2, eyes='line')), (80, D(dx=26, dy=-11, pitch=5, spin=1, wave=1)), (80, D(dx=16, dy=-11, pitch=3, spin=2)), (80, D(dx=7, dy=-7, pitch=1, spin=1, wave=1)), (90, D(dx=2, dy=-3, spin=0)), (90, D(dy=-1, spin=1))]),
        power=D(name='Bombs Away', line='Climbs right out of the scene, crosses high above and drops one enormous bomb.', fx=flyby(), fx2=bomb(10), impact=boom('orange', 'yellow', ['dark', 'orange', 'yellow', 'dark', 'yellow', 'orange', 'dark'], big=8), path='volley', launch=620, hit=1450, total=2250, volley=[
                D(fx='fx2', imp='impact', launch=1080, hit=1450, start=(104, -5), end=(131, 14), ease=1.8, push=20, shake=6, at=(131, 24), pace=70), D(fx='fx', launch=620, hit=1140, start=(-34, -11), end=(120, -11), through=True, push=.01, step=50)], frames=[
            (60, D()), (70, D(spin=2, eyes='line')), (80, D(dx=-3, dy=0, spin=1, pitch=1, wave=1, eyes='line')), (90, D(dx=-5, spin=2, pitch=3, eyes='line')), (50, D(dx=0, dy=-6, spin=1, pitch=6, wave=1, eyes='line', streak=1)), (50, D(dx=9, dy=-16, spin=2, pitch=8, eyes='line', streak=2)), (50, D(dx=19, dy=-32, spin=1, pitch=9, wave=1, eyes='line')), (50, D(dx=29, dy=-50, spin=2, pitch=9, eyes='line')), (120, D(dx=0, dy=-90)), (830, D(dx=0, dy=-90)),
            (60, D(dx=-60, dy=-14, pitch=-2, spin=1)), (60, D(dx=-47, dy=-13, pitch=-3, spin=2, wave=1)), (60, D(dx=-34, dy=-10, pitch=-3, spin=1)), (60, D(dx=-23, dy=-7, pitch=-2, spin=2, wave=1)), (70, D(dx=-14, dy=-4, pitch=-1, spin=1)), (70, D(dx=-7, dy=-2, pitch=0, spin=0, wave=1)), (80, D(dx=-2, dy=-1, pitch=1, spin=1, eyes='shut')), (90, D(dy=-1, spin=0)), (90, D(spin=1))]),
        shield=D(name='Loop the Loop', line='Stands the plane on its tail so the belly takes the shot, loops all the way over, and blows a gust back.', fx=gust(), path='fly', start=(66, 26), launch=960, hit=1210, block=470, guard=50, total=1640, impact=burst(['white', 'panel', 'steam'], 'line', core='white'), frames=[
            (60, D()), (60, D(dx=3, spin=1, pitch=3, eyes='line')), (60, D(dx=7, dy=-3, spin=2, pitch=7, eyes='line', wave=1)), (50, D(dx=10, dy=-5, ang=315, spin=1, eyes='line')), (240, D(dx=12, dy=-3, ang=270, spin=2, eyes='line')),
            (70, D(dx=8, dy=-3, ang=270, spin=1, eyes='shut', clash=1)), (70, D(dx=7, dy=-3, ang=270, spin=2, eyes='shut', clash=2)), (50, D(dx=8, dy=-13, ang=270, spin=1, eyes='line')), (50, D(dx=5, dy=-20, ang=225, spin=1, eyes='line')), (60, D(dx=-3, dy=-23, ang=180, spin=2, eyes='line')), (50, D(dx=-13, dy=-18, ang=135, spin=1, eyes='line')), (50, D(dx=-17, dy=-10, ang=90, spin=2, eyes='line')), (50, D(dx=-12, dy=-4, ang=45, spin=1, eyes='line')), (40, D(dx=-4, dy=-1, pitch=-2, spin=2, eyes='line')),
            (80, D(dx=4, dy=-1, pitch=1, spin=2, eyes='line', wash=1)), (80, D(dx=5, dy=-1, pitch=2, spin=1, eyes='line', wash=2)), (90, D(dx=4, dy=-1, pitch=1, spin=2, eyes='line', wash=3, wave=1)), (90, D(dx=2, dy=-1, spin=1)), (90, D(dx=1, wave=1)), (80, D(dy=-1, spin=1))])),
    astronomer=dict(
        quick=D(name='Home Run', line='A star drops out of the sky, and he bats it away with his telescope.', fx=comet(), path='fly', start=(70, 23), launch=570, hit=800, total=1300, push=7, impact=burst(['syel', 'white', 'gold'], 'star', core='syel'), frames=[
            (60, D()), (70, D(twinkle=1, eyes='open', look=1)), (70, D(star=(40, 2, 3), eyes='open', look=1, bat=(28, 27, 0))), (60, D(star=(43, 2, 5), eyes='open', look=1, bat=(29, 27, 315))), (80, D(star=(47, 5), eyes='line', look=1, dx=-3, lean=-2, bat=(30, 27, 270), feet=BACK)), (90, D(star=(49, 12), eyes='line', look=1, dx=-5, lean=-3, c=1, bat=(30, 26, 270), feet=BACK)),
            (50, D(star=(51, 18), eyes='line', look=1, dx=0, lean=0, bat=(32, 26, 315), feet=GO)), (90, D(star=(56, 24), eyes='line', look=1, dx=6, lean=2, bat=(33, 26, 0), feet=ZIP)), (70, D(eyes='line', look=1, dx=9, lean=3, bat=(33, 24, 45), feet=ZIP)), (160, D(eyes='open', look=1, dx=9, lean=2, bat=(33, 24, 45), feet=GO)), (110, D(eyes='happy', dx=5, bat=(30, 27, 0), feet=GO)), (100, D(eyes='happy', dx=1, twinkle=2)), (100, D(twinkle=6, dy=-1))]),
        power=D(name='Black Hole', line='Sends a dark speck out through the telescope. It swells into a black hole, swallows the light, then collapses.', fx=speck(), impact=hole(), impact2=boom('purple', 'bloom', ['purple', 'syel', 'bloom', 'white', 'purple', 'syel'], floor='purple', big=4), path='volley', launch=690, hit=1860, total=2550, volley=[
                D(fx='fx', launch=690, hit=1080, start=(60, 27), end=(131, 16), push=.01), D(imp='impact', launch=690, hit=1080, at=(131, 16), pace=87, push=.01), D(imp='impact2', launch=690, hit=1860, at=(131, 24), push=18, shake=6)], frames=[
            (60, D()), (80, D(twinkle=7, eyes='open')), (80, D(bat=(29, 27, 0), eyes='open', look=1, twinkle=5)), (90, D(c=2, bat=(30, 27, 0), eyes='line', look=1, lens=1, feet=WIDE)), (90, D(c=2, bat=(30, 27, 0), eyes='line', look=1, lens=2, lean=-1, feet=WIDE)), (100, D(c=2, dx=-1, bat=(30, 27, 0), eyes='line', look=1, lens=3, lean=-2, feet=WIDE)), (120, D(c=2, dx=-2, bat=(30, 27, 0), eyes='line', look=1, lens=4, lean=-3, feet=WIDE)),
            (70, D(c=2, dx=-5, bat=(28, 26, 0), eyes='shut', lean=-3, feet=WIDE, puff=1)), (120, D(c=1, dx=-3, bat=(29, 27, 0), eyes='open', look=1)), (200, D(bat=(29, 27, 0), eyes='open', look=1)), (160, D(dx=2, bat=(29, 27, 0), eyes='wide', look=1, lean=1, hold=True)), (150, D(dx=4, dy=-1, bat=(29, 27, 0), eyes='wide', look=1, lean=2, hold=True, feet=(3, -1, 0))), (150, D(dx=6, dy=-2, bat=(29, 27, 0), eyes='wide', look=1, lean=3, hold=True, feet=(4, -2, 0))), (150, D(dx=8, dy=-2, bat=(29, 27, 0), eyes='shut', lean=3, hold=True, feet=(5, -3, 0))), (150, D(dx=6, dy=-1, bat=(29, 27, 0), eyes='wide', look=1, lean=2, hold=True, feet=(4, -1, 0))), (90, D(dx=3, bat=(29, 27, 0), eyes='wide', look=1, hold=True)),
            (120, D(dx=-5, c=2, bat=(28, 27, 0), eyes='shut', lean=-3, hold=True, feet=WIDE)), (120, D(dx=-5, c=2, bat=(28, 27, 0), eyes='shut', lean=-2, hold=True, feet=WIDE)), (120, D(dx=-2, bat=(28, 27, 0), eyes='open')), (110, D(eyes='happy', twinkle=2)), (110, D(eyes='happy', dy=-1, twinkle=6))]),
        shield=D(name='Moon Phase', line='A full moon rises and takes the shot as a new crater. It wanes to a crescent, which spins off at the opponent.', fx=crescent(), path='fly', start=(72, 21), launch=930, hit=1180, block=550, guard=71, total=1660, impact=burst(['beam', 'straw', 'white'], 'star', core='beam'), frames=[
            (60, D()), (70, D(eyes='open', look=1, twinkle=2)), (60, D(eyes='open', look=1, tilt=2, twinkle=6)), (60, D(eyes='open', look=1, tilt=2, lune=(57, 32, 6))), (60, D(eyes='open', look=1, tilt=2, lune=(57, 25, 11))), (240, D(c=2, eyes='line', look=1, lune=(57, 21, 14), feet=WIDE)),
            (70, D(c=2, dx=-1, eyes='shut', lean=-1, lune=(55, 21, 14, 0, 1), feet=WIDE, clash=1)), (80, D(c=2, dx=-1, eyes='shut', lean=-1, lune=(55, 21, 14, 0, 1), feet=WIDE, clash=2)), (75, D(eyes='open', look=1, lune=(57, 21, 14, 1, 1))), (75, D(eyes='open', look=1, lune=(57, 21, 13, 2))), (80, D(dx=-2, eyes='line', look=1, lean=-2, lune=(57, 21, 11, 3), feet=BACK)),
            (100, D(dx=4, eyes='line', look=1, lean=3, tilt=1, feet=GO)), (150, D(dx=4, eyes='open', look=1, lean=2, tilt=1, feet=GO)), (110, D(dx=2, eyes='happy', twinkle=2)), (110, D(eyes='happy', twinkle=6, dy=-1)), (110, D(eyes='happy', twinkle=4))])))
