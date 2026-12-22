# The 18 Codex attacks. Each pose function repeats its sprite from codex.py, with extra settings for the moves;
# called with no settings it must match the approved still exactly (moves_build.py checks this).
# MOVES has the same shape as in clawd_moves.py, plus two ways to cross the gap:
#   volley: a list of shots, each with its own strips (fx, imp), launch, hit, start, end, push and shake.
#   path punch: a glove on a spring that stays joined to the box (hold: ms at full stretch, back: ms when it is home).
import math
import codex                                                                            # adds the Codex colours to the palette
from codex import Codex
from moves import Stage, Fx, burst
D = dict

class Actor(Stage):
    """Codex on the big stage. c: crouch, which lowers everything but the feet. feet: how far each foot has stepped from its planted spot."""
    def __init__(s, x, dx=0, dy=0, c=0, feet=((0, 0), (0, 0))):
        super().__init__(dx, dy); s.x, s.c, s.home, s.feet = x, c, dx, feet
    def body(s, col, arms=()):
        s.bob = 0
        for f, (a, b) in zip((8, 14), s.feet):
            if a > 8: s.part('bdark', (s.x + 18, 35 + b, a + f - 14, 3), (s.x + f + a + 1, 33 + b, 3, 3))      # kicking: leg out straight, toe up
            else: s.part('bdark', (s.x + f + a, 36 + b, 4 + max(0, -a - 4), 3))
        s.bob = s.c; s.part(col, (s.x + 7, 28, 12, 8), *arms)
    def head(s, h=0, eyes='open', look=0, hx=0):
        """The cloud never changes shape. hx leans it. Headgear drawn next moves with it, until torso()."""
        s.dx = s.home + hx; Codex.head(s, h + s.c, eyes, look)
    def torso(s): s.dx, s.bob = s.home, s.c
    def front(s, col, hand, y0=30):
        """Arm on the side facing the opponent: straight, or an L when the hand is higher or lower than the shoulder."""
        s.limb(col, s.x + 19, y0, *hand, s.x + 18)
    def back(s, col, hand, y0=29): s.limb(col, s.x + 3, y0, *hand, s.x + 6)
    def limb(s, col, x0, y0, x, y, join):
        s.part(col, (min(x0, x), y0, abs(x - x0) + 3, 3), (x, min(y0, y), 3, abs(y - y0) + 3)); s.dot(col, (join, y0, 1, 3)); s.part('blue', (x, y, 3, 3))
    def clash(s, x, y, f=1):
        """The flash where a shot is stopped."""
        s.loose(); s.part('white', (x + 2, y - 4, 2, 9), (x, y - 1, 7, 3)); s.dot('gold', (x + 6 + f, y - 6 - f, 2, 2), (x + 8 + f, y, 3, 1), (x + 6 + f, y + 5 + f, 2, 2))

def ring(s, cx, cy, r, w, c):
    s.dot(c, *[(x, y, 1, 1) for x in range(s.w) for y in range(s.h) if (r - w) ** 2 <= (x + .5 - cx) ** 2 + (y + .5 - cy) ** 2 < r * r])
def boom(c1, c2, bits, floor='steam', big=0):
    """A heavy hit: flash, spreading ring, flying pieces, then a wave along the ground. The ground is row 43."""
    out = []
    for f in range(8):
        s = Fx(84, 56); cx, cy = 42, 26
        if f == 0: ring(s, cx, cy, 13 + big, 13 + big, c1); ring(s, cx, cy, 9 + big, 9 + big, c2); s.dot('white', (cx - 5, cy - 6, 10, 12), (cx - 18, cy - 1, 36, 3), (cx - 1, cy - 18, 3, 36))
        if f == 1: ring(s, cx, cy, 18 + big, 18 + big, c1); ring(s, cx, cy, 13 + big, 13 + big, c2); ring(s, cx, cy, 8, 8, 'white')
        if f == 2: ring(s, cx, cy, 23, 5, c1); ring(s, cx, cy, 15, 4, c2)
        if f == 3: ring(s, cx, cy, 26, 2, c1)
        if f:                                                                           # blocky wave running both ways along the floor, tallest at its front
            for k in (-1, 1):
                for i in range(3):
                    h = (9, 6, 3)[i] - max(0, f - 3) * 2; x = cx + k * (8 + f * 5 - i * 5)
                    if h > 0 and 0 <= x - 2 and x + 2 <= 84: s.dot(floor, (x - 2, 44 - h, 4, h)); s.dot('white', (x - 2, 44 - h, 4, 1))
        if 1 <= f <= 6:
            for i, col in enumerate(bits):
                a = math.pi * (1.1 + .8 * i / (len(bits) - 1)); d = 7 + 5 * f; x, y = round(cx + d * math.cos(a)), round(cy + d * math.sin(a) + f * f * .9); z = 4 if f < 4 else 2
                if 1 <= x and x + z < 83 and 1 <= y and y + z < 44: s.part(col, (x, y, z, z)) if z > 2 else s.dot(col, (x, y, z, z))
        out.append(s.im)
    return out

# ---------------------------------------------------------------- Night-shift
EMPTY = [('can', (1, 33, 4, 6)), ('grey', (1, 33, 4, 1)), ('yellow', (2, 35, 1, 2), (3, 36, 1, 2))]
def giant(s, y, h=33, dent=0):
    """An energy can as tall as he is, h high with its top at y. It crumples when h shrinks."""
    x, b = 40, h - 8; side = [(x, y + 4, 17, b)]
    if dent: d = min(4, b // 5); side = [(x, y + 4, 17, 8), (x, y + 12, 15, 2), (x, y + 14, 12, d + 2), (x, y + 16 + d, 15, 2), (x, y + 18 + d, 17, b - 14 - d)] if h == 33 else [(x, y + 4, 17 - 2 * (h < 20), b)]
    s.part('grey', (x + 2, y, 13, 3)); s.part('can', *side); s.part('grey', (x + 1, y + h - 3, 15, 3)); s.dot('white', (x + 3, y, 5, 1)); s.dot('lime', (x + 1, y + 5, 2, b - 2))
    if h == 33:
        m = -1 if dent else 0
        s.part('yellow', *[(x + m + a, y + 7 + j, w, 1) for j, (a, w) in enumerate(((9, 4), (8, 5), (8, 4), (7, 5), (7, 4), (6, 5), (6, 4), (5, 9), (5, 8), (8, 5), (8, 4), (7, 4), (7, 3), (6, 4), (6, 3), (5, 3), (5, 2)))] if not dent else [(x + a, y + 7 + j, w, 1) for j, (a, w) in enumerate(((7, 4), (6, 5), (6, 4), (5, 5), (5, 4), (4, 5), (4, 4), (3, 7), (3, 6), (5, 4), (5, 3), (4, 4), (4, 3), (4, 3), (4, 2)))])
def nightshift(dx=0, dy=0, c=0, feet=((0, 0), (0, 0)), h=0, hx=0, look=0, eyes=('open', 'half'), sip=False, zap=0, can=(0, 0), empty=(3, 36, 0), big=None, spray=0, dust=0, dash=0, clash=0):
    """empty: centre and angle of the can on the floor, or None. big: (top y, height, dented) of the giant can."""
    s = Actor(4, dx, dy, c, feet); s.body('purple')
    s.part('purple', (7, 29, 3, 3)); s.part('blue', (7, 32, 3, 2)); s.dot('purple', (7, 31, 3, 1), (10, 29, 1, 2))
    s.dot('white', (14, 28, 1, 3), (19, 28, 1, 3))
    if empty:                                                                           # stands on the floor, so it stays put when he moves
        s.loose()
        if empty[2] % 360 or empty[:2] != (3, 36): s.place(EMPTY, (3, 36), empty[:2], empty[2])
        else: s.part('can', (1, 33, 4, 6)); s.dot('grey', (1, 33, 4, 1)); s.dot('yellow', (2, 35, 1, 2), (3, 36, 1, 2))
    s.head(h, eyes, look, hx); s.torso()
    x, y = (20, 23) if sip else (29 + can[0], 26 + can[1])
    s.part('can', (x, y, 5, 9)); s.dot('grey', (x, y, 5, 1), (x, y + 8, 5, 1))
    s.dot('yellow', (x + 2, y + 2, 2, 2), (x + 1, y + 4, 3, 1), (x + 1, y + 5, 2, 2))
    if sip: s.part('purple', (23, 31, 5, 3), (26, 29, 3, 5)); s.part('blue', (x + 4, y + 4, 3, 3))
    else: s.front('purple', (x - 1, y + 4))
    s.loose()
    if big: giant(s, *big)
    if spray: s.dot('lime', (54, 22, 6 + spray * 3, 3), (58, 20, 3 + spray * 3, 7)); s.dot('white', (55, 23, 6 + spray * 3, 1), (60 + spray, 21, 3, 1)); s.dot('can', (62 + spray * 2, 17 + spray, 2, 2), (61 + spray * 2, 28 - spray, 2, 2))
    if dust: s.dot('steam', *[(48 + k * (9 + dust * 3) - 1, 39 - h, w, h) for k in (-1, 1) for w, h in ((4, 3),)], (48 + 12 + dust * 3, 33 - dust, 2, 2), (48 - 12 - dust * 2, 33 - dust, 2, 2))
    if zap:                                                                             # sparks jump about his head
        for i, (a, b) in enumerate(((1, 9), (33, 9), (-4, 20), (36, 19), (6, 1), (27, 1))[:2 + 2 * zap]):
            if (i + zap) % 3 or zap == 1: a += dx; b += dy; s.dot('yellow', (a, b, 2, 2), (a + 1 - 2 * (i % 2), b + 2, 2, 1), (a, b + 3, 2, 2))
    if dash: s.dot('yellow', *[(dx - 4 - n - dash * 3, y, n, 1) for y, n in ((13, 8), (20, 13), (27, 7), (33, 11))]); s.dot('steam', (dx - 8 - dash * 4, 36, 4, 3), (dx - 14 - dash * 4, 37, 3, 2))
    if clash: s.clash(59, 23, clash)
    return s
def tin():
    out = []
    for f in range(4): s = Fx(18, 14); s.place(EMPTY, (3, 36), (11, 7), 90 * f); s.dot('steam', (0 + f % 2, 5, 4, 1), (1, 9, 3, 1)); out.append(s.im)
    return out
def bolt():
    """One thick, jagged bolt. The two frames zig the opposite way."""
    out = []
    for f in range(2):
        s = Fx(56, 28); y = (12, 5, 15, 6, 16, 10) if f == 0 else (12, 17, 6, 16, 5, 10); pts = []
        for i in range(5):
            for k in range(10): pts.append((2 + i * 10 + k, y[i] + round((y[i + 1] - y[i]) * k / 10), 1, 7))
        s.part('yellow', *pts, (52, 9, 2, 9)); s.dot('white', *[(a, b + 2, 1, 3) for a, b, *_ in pts], (52, 12, 2, 3)); s.dot('cyan', (8, (22, 3)[f], 3, 2), (30, (24, 2)[f], 3, 2), (44, (3, 23)[f], 3, 2)); out.append(s.im)
    return out
def fizz():
    out = []
    for f in range(2):
        s = Fx(36, 24); s.part('lime', (12, 6, 17, 12), (16, 4, 14, 16), (26, 7, 7, 10), (5, 9, 10, 6)); s.dot('white', (18, 6, 7, 3), (26, 9 + f, 4, 3), (14, 12 - f, 5, 2), (21, 14, 4, 3)); s.dot('can', (13, 16, 13, 2), (6, 13, 6, 2))
        s.part('lime', (6 + f, 2, 2, 2), (3, 19 - f, 2, 2)); out.append(s.im)
    return out

# ---------------------------------------------------------------- Gamer
def tri(x, y, h):
    """A play button: h rows, pointing right."""
    return [(x, y + i, 2 + 2 * min(i, h - 1 - i), 1) for i in range(h)]
def gamer(dx=0, dy=0, c=0, feet=((0, 0), (0, 0)), h=0, hx=0, eyes='line', look=0, lean=0, pad=(0, 0), win=False, tap=0, muzzle=0, bars=0, play=0, clash=0):
    """pad moves the controller and both hands. tap: 1 or 2 presses with one thumb, 3 with both."""
    s = Actor(7, dx, dy, c, feet); s.body('green'); s.x += lean; s.head(h, eyes, look, hx); x = s.x
    s.dot('blue', (x + 12, 12, 4, 4))
    s.part('dark', (x + 4, 9, 18, 2), (x + 1, 11, 4, 2), (x + 21, 11, 4, 2), (x - 1, 13, 3, 3), (x + 24, 13, 3, 3))
    for cx in (x - 2, x + 24): s.part('meter', (cx, 16, 4, 7))
    s.part('dark', (x + 1, 24, 5, 1), (x + 5, 24, 3, 2)); s.torso(); s.bob = min(1, s.c + pad[1])
    if abs(pad[0]) > 1:                                                                 # sleeves show once the controller leaves the lap
        s.part('green', (24, 30, 6 + pad[0], 3)); s.dot('green', (23, 30, 1, 3))
    x += 3 + pad[0]
    trig = [(x + 3, 28, 4, 2), (x + 13, 28, 4, 2)]
    s.part('grey', *trig)
    s.part('white', (x + 2, 30, 16, 4), (x + 1, 31, 5, 5), (x + 14, 31, 5, 5), (x, 33, 4, 5), (x + 16, 33, 4, 5)); s.dot('grey', *trig)
    s.dot('steam', (x + 6, 33, 8, 1)); s.dot('gold' if win or muzzle else 'bar', (x + 7, 31, 6, 1))
    s.part('blue', (x - 1, 31 + (tap & 1), 4, 3)); s.part('blue', (x + 17, 31 + (tap >> 1), 4, 3)); s.bob = 0
    if not (dy or any(b for _, b in feet)): s.dot('bdark', *[(15 + 6 * i + feet[i][0], 37, 4, 2) for i in (0, 1)])
    if win: s.dot('gold', (3, 7, 1, 3), (2, 8, 3, 1), (36, 6, 1, 3), (35, 7, 3, 1))
    if muzzle: x += 24; s.dot('yellow', (x, 31, 2 + muzzle * 2, 3), (x + 1, 28, 2, 9)); s.dot('white', (x, 32, 2 + muzzle, 1))
    s.loose()
    if bars: b = (6, 16, 28)[bars - 1]; s.part('white', (47, 23 - b // 2, 6, b), (58, 23 - b // 2, 6, b)); s.dot('bar', (47, 23 - b // 2, 2, b), (58, 23 - b // 2, 2, b))
    if play == 1: s.part('white', (52, 11, 6, 24), (58, 13, 3, 20)); s.dot('bar', (52, 11, 2, 24))                                      # the two bars slide together
    if play > 1: s.part('meter', *tri(52, 13, 21)); s.dot('white', (54, 18, 2, 11))
    if clash: s.clash(66, 23, clash)
    return s
def pixel():
    out = []
    for f, col in enumerate(('yellow', 'cyan')): s = Fx(18, 9); s.part(col, (9, 1, 7, 7)); s.dot('white', (11, 3, 3, 3)); s.dot('bar', (1 + f, 3, 3, 3), (5 + f, 3, 2, 3)); out.append(s.im)
    return out
def cells(s, col, x, y, at):
    s.part(col, *[(x + a * 9, y + b * 9, 9, 9) for a, b in at])
    for a, b in at: s.dot('ink', (x + a * 9 + 8, y + b * 9, 1, 9), (x + a * 9, y + b * 9 + 8, 9, 1)); s.dot('white', (x + a * 9 + 1, y + b * 9 + 1, 3, 1), (x + a * 9 + 1, y + b * 9 + 1, 1, 3))
LOW, TOP = ((0, 0), (0, 1), (1, 1), (2, 1)), ((1, 0), (2, 0), (3, 0), (3, 1))           # two L shapes that lock into a 4x2 block
def piece(col, at):
    s = Fx(40, 22); cells(s, col, 2, 2, at); return [s.im]
def cleared():
    out = []
    for f in range(2): s = Fx(40, 22); s.part(('white', 'yellow')[f], (2, 2, 36, 18)); out.append(s.im)
    return out
def button():
    out = []
    for f in range(2): s = Fx(32, 27); s.part('meter', *tri(9, 3, 21)); s.dot('white', (11, 8, 2, 11)); s.dot('meter', (2 + f, 8, 4, 2), (f, 17, 6, 2)); out.append(s.im)
    return out

# ---------------------------------------------------------------- Tracer
LAMP = [('yellow', (0, 1, 6, 3)), ('ink', (6, 0, 1, 5)), ('gold', (7, 0, 2, 5))]
DISC = [('red', (2, 0, 7, 11), (1, 1, 9, 9), (0, 2, 11, 7)), ('white', (2, 4, 7, 3))]
def bug(s, x, y, f=0, big=False):
    """Red beetle walking right; (x, y) is the top left of its shell."""
    k = f % 2
    if big: s.part('red', (x + 2, y, 9, 2), (x, y + 2, 13, 5)); s.part('dark', (x + 13, y + 2, 4, 5)); s.dot('ink', (x + 5, y, 1, 7), (x + 2, y + 3, 2, 2), (x + 8, y + 3, 2, 2)); s.dot('yellow', (x + 15, y + 3, 1, 2)); s.dot('grey', *[(x + 1 + i * 5 + (k if i % 2 else -k), y + 8, 2, 3) for i in range(3)], (x + 17, y - 1 + k, 2, 1), (x + 16, y, 1, 2))
    else: s.part('red', (x + 1, y, 5, 1), (x, y + 1, 7, 3)); s.part('dark', (x + 7, y + 1, 2, 3)); s.dot('ink', (x + 3, y, 1, 4)); s.dot('yellow', (x + 8, y + 2, 1, 1)); s.dot('grey', *[(x + i * 3 + (k if i % 2 else 1 - k), y + 5, 1, 2) for i in range(3)])
def tracer(dx=0, dy=0, c=0, feet=((0, 0), (0, 0)), h=0, hx=0, eyes='line', look=0, lamp=(0, 0, 0), light=1, back=None, disc=None, swipe=0, pool=0, bugs=(), high=0, clash=0):
    """lamp: offset and angle of the flashlight about the fist. light: 0 off, 1 the still's short beam."""
    s = Actor(2, dx, dy, c, feet); s.body('coat', arms=() if back else ((6, 29, 3, 2),))
    if not back: s.part('blue', (6, 31, 3, 2))
    s.dot('grey', (14, 28, 1, 8))
    s.head(h, eyes, look, hx)
    s.part('coat', (8, 8, 14, 3), (6, 10, 18, 3)); s.part('dark', (5, 13, 20, 2)); s.dot('coat', *[(x, 13, 1, 2) for x in range(7, 25, 3)])
    s.torso(); x, y, a = lamp
    if pool:                                                                            # cone from the lens to a patch of light on the floor
        s.bob = 0; s.dot('beam', *[(31 + x + j, 33 + j, 4 + j * (1 + pool), 1) for j in range(6)]); s.bob = c
    if a: s.place(LAMP, (1.5, 2.5), (23.5 + x, 30.5 + y), a)
    else:
        if light == 1 and not high:
            for i in range(8): s.dot('beam', (31 + x + i, 28 + y - i // 2, 1, 5 + i // 2 * 2))
        if high:                                                                        # full beam: a solid wedge of light with a bright face
            n = (8, 14, 20)[high - 1]; g = lambda i: min(12, 2 + i * 3 // 4)
            wedge = lambda i, a: (28 + y + 2 - g(i) - a - i // 4, min(38 - c, 28 + y + 2 + g(i) + a - i // 4))               # top and bottom; it stops at the floor
            for i in range(n): t, b = wedge(i, 0); s.dot('beam', (31 + x + i, t, 1, b - t + 1))
            t, b = wedge(n - 1, 1); s.part('white', (31 + x + n, t, 3, b - t + 1)); s.dot('yellow', (31 + x + n, t, 1, b - t + 1))
        s.part('yellow', (22 + x, 29 + y, 6, 3)); s.part('gold', (28 + x, 28 + y, 2, 5))
    if x > 0 or y: s.front('coat', (22 + x, 29 + y), 29)
    s.part('blue', (22 + x, 29 + y, 3, 3))
    if disc: s.place(DISC, (5.5, 5.5), disc, 0, round=True)
    if back: s.back('coat', back)
    if swipe: s.dot('steam', *[(26, 24, 5, 1), (31, 25, 4, 1), (35, 26, 3, 1)][swipe - 1:])
    s.loose()
    for i, (x, y, *big) in enumerate(bugs): bug(s, x, y - 1, i, bool(big))
    if clash: s.clash(60, 24, clash)
    return s
def stop():
    out = []
    for f in range(2):
        s = Fx(24, 13); s.place(DISC, (5.5, 5.5), (17.5, 6.5), 0, round=True)
        if f: s.dot('red', (14, 5, 7, 3)); s.dot('white', (16, 3, 3, 7))                                                                  # spinning: the bar turns
        s.dot('red', (4 - f, 3, 5, 1), (1 + f, 6, 7, 1), (4 - f, 9, 5, 1)); out.append(s.im)
    return out
def critter(big=False):
    out = []
    for f in range(2): s = Fx(26, 16) if big else Fx(14, 10); bug(s, 3 if big else 2, 3 if big else 2, f, big); out.append(s.im)
    return out
def flare():
    out = []
    for f in range(2):
        s = Fx(26, 21); ring(s, 15, 10.5, 7, 7, 'gold'); ring(s, 15, 10.5, 6, 6, 'yellow'); ring(s, 15, 10.5, 4, 4, 'white')
        s.dot('gold', *(((14, 0, 2, 2), (14, 19, 2, 2), (23, 10, 3, 1)) if f else ((8, 2, 2, 2), (20, 2, 2, 2), (8, 17, 2, 2), (20, 17, 2, 2))), (1 + f, 7, 4, 1), (f, 13, 5, 1)); out.append(s.im)
    return out

# ---------------------------------------------------------------- Janitor
BROOM = [('tan', (3, 0, 2, 16)), ('yellow', (1, 16, 6, 2), (0, 18, 8, 4)), ('gold', (1, 17, 6, 1)), ('ink', (2, 20, 1, 2), (5, 20, 1, 2))]
SIGN = [('yellow', *[(3 - i // 6, i, 9 + i // 6 * 2, 1) for i in range(24)]), ('gold', (0, 21, 15, 3)), ('ink', (7, 4, 2, 9), (7, 15, 2, 2), (4, 23, 7, 1))]
def twister(s, cx, base, f, n):
    """A funnel, 6 rows per n: narrow at the floor, wide at the top. It sways, and bands of dust climb round it."""
    rows = []
    for j in range(6 * n): w = 4 + round(24 * (j / 36) ** 1.4); rows.append((cx - w // 2 + round(2 * math.sin(j / 5 + f * math.pi / 2)), base - 1 - j, w, 1))
    s.part('steam', *rows)
    for k, (x, y, w, _) in enumerate(rows):
        for i in range(w):
            q = (i + k * 3 + f * 4) % 16
            if q < 4 or q == 9: s.dot('white' if q < 4 else 'grey', (x + i, y, 1, 1))
def janitor(dx=0, dy=0, c=0, feet=((0, 0), (0, 0)), h=0, hx=0, eyes='open', look=0, sweep=0, dust=0, broom=None, back=None, sign=None, swirl=0, storm=0, bunny=0, slick=0, clash=0):
    """sweep slides the broom as in the idle. broom: (centre x, y, angle) when it leaves the floor; the front fist holds its middle.
    sign: (centre x, foot y, angle, behind | front). A planted sign stands on the floor by itself."""
    s = Actor(2, dx, dy, c, feet)
    if sign and sign[3] == 'behind': s.bob = c; s.place(SIGN, (7.5, 12), sign[:2], sign[2])
    s.body('teal')
    s.x += sweep > 1
    s.head(h, eyes, look, hx); x = s.x + 6; s.part('teal', (x, 7, 13, 4), (x - 2, 9, 17, 4)); s.part('teal', (x - 4, 13, 23, 2)); s.dot('white', (x + 5, 9, 3, 2)); s.torso(); s.x = 2
    if sign and sign[3] == 'front': s.place(SIGN, (7.5, 12), sign[:2], sign[2])
    if broom:
        if broom[2] % 180 == 0: broom = (broom[0], min(broom[1], 28 - c), broom[2])       # upright, it stands on the floor
        s.place(BROOM, (4, 12), broom[:2], broom[2])
        if swirl:                                                                       # two arcs chasing each other round the spin
            for k in (0, math.pi):
                for i in range(7): a = swirl * 1.1 + k + i * .16; s.dot('steam', (round(broom[0] + 15 * math.cos(a)), min(37 - c, round(broom[1] + 13 * math.sin(a))), 2, 2 if i > 3 else 1))
        s.front('blue', (round(broom[0]) - 2, round(broom[1]) - 1), 28)
        s.back('blue', back or (6, 31), 28)
    else:
        b = 26 + sweep; s.bob = 0
        s.part('tan', *[(13 + i + sweep, 27 + i // 2, 1, 2) for i in range(15)])
        s.part('yellow', (b + 1, 33, 6, 2), (b, 35, 8, 4)); s.dot('gold', (b + 1, 34, 6, 1)); s.dot('ink', *[(b + i, 37, 1, 2) for i in (2, 5)])
        s.part('blue', (7, 28, 9 + sweep, 3)); s.part('blue', (20, 28, 3, 3), (20 + sweep, 30, 4, 3))
        if dust: s.dot('steam', *(((b + 9, 36, 1, 2), (b + 9, 33, 1, 1)) if dust == 1 else ((b + 9, 34, 1, 1), (b + 8, 31, 1, 1))))
    s.loose()
    if sign and sign[3] == 'floor': s.place(SIGN, (7.5, 12), sign[:2], sign[2])
    if storm: twister(s, 60, 39, storm, (2, 4, 6)[min(2, (storm - 1) // 2)])
    if bunny: r = bunny + 1; s.part('steam', (47 - r, 39 - 2 * r, 2 * r, 2 * r), round=True); s.dot('white', (47 - r + 1, 40 - 2 * r, 2, 1)); s.dot('steam', (47 + r + 2, 36 - r, 2, 2), (43 - r, 35 - r * 2, 2, 1))
    if slick: s.part('sky', (56, 36, 6 + slick * 5, 3)); s.dot('white', (58, 36, 3 + slick * 2, 1))
    if clash: s.clash(59, 24, clash)
    return s
def bunny():
    out = []
    for f in range(2):
        s = Fx(22, 24); y = f
        s.part('steam', (7, 1 + y, 2, 7), (12, 1 + y, 2, 7), (4, 8 + y, 14, 10), (3, 10 + y, 16, 6)); s.dot('white', (5, 9 + y, 5, 2), (2, 13 + y, 3, 3)); s.dot('grey', (5, 17 + y, 12, 1), (7, 3 + y, 1, 4), (12, 3 + y, 1, 4))
        s.dot('ink', (11, 10 + y, 2, 3), (16, 10 + y, 2, 3)); s.part('steam', *(((14, 18 + y, 4, 2), (4, 18 + y, 5, 2)) if f == 0 else ((15, 18 + y, 5, 2), (1, 17 + y, 5, 2)))); out.append(s.im)
    return out
def tornado():
    out = []
    for f in range(4):
        s = Fx(38, 40); twister(s, 19, 39, f + 5, 6)
        for i, col in enumerate(('yellow', 'tan', 'card', 'brown')): a = f * math.pi / 2 + i * 1.7; s.dot(col, (round(18 + (8 + i * 3) * math.cos(a)), 30 - i * 7, 3, 2))
        out.append(s.im)
    return out
def slick():
    out = []
    for f in range(2):
        s = Fx(38, 18); s.part('sky', (2, 14, 28, 3), (14, 11, 19, 6), (22, 7, 12, 10), (27, 4, 6, 4)); s.dot('white', (28, 4, 4, 1), (23, 7, 4, 1), (15 - f, 11, 6, 1), (5 + f * 3, 14, 6, 1))
        s.dot('bar', (3, 16, 30, 1), (24, 12, 7, 1))
        for x, y in ((9 + f, 7), (17, 3 + f), (3, 9 - f)): s.part('white', (x, y, 2, 2))
        out.append(s.im)
    return out

# ---------------------------------------------------------------- Courier
def parcel(s, x, y):
    s.part('card', (x, y, 12, 9)); s.dot('tan', (x, y, 12, 2)); s.dot('cream', (x + 5, y, 2, 4)); s.dot('white', (x + 7, y + 5, 4, 3)); s.dot('ink', (x + 8, y + 6, 2, 1))
BOX = [('card', (0, 0, 12, 9)), ('tan', (0, 0, 12, 2)), ('cream', (5, 0, 2, 4)), ('white', (7, 5, 4, 3)), ('ink', (8, 6, 2, 1))]
def courier(dx=0, dy=0, c=0, feet=((0, 0), (0, 0)), h=0, hx=0, eyes='open', look=0, toss=0, box=None, flaps=0, inside=None, bulge=0, hail=0, clash=0, honk=0):
    """box: (centre x, y, angle) when he turns it; at 90 its lid faces the opponent. flaps: 1 ajar, 2 wide open."""
    s = Actor(6, dx, dy, c, feet); s.body('red', arms=() if box or hail else ((9, 29, 20, 4),)); s.head(h, eyes, look, hx)
    s.part('red', (10, 7, 15, 4), (8, 9, 19, 4)); s.part('red', (8, 13, 28, 2)); s.dot('white', (16, 9, 3, 2)); s.torso()
    if box:
        x, y, a = box; X, Y = math.floor(x), math.floor(y)
        s.back('red', (X - 8, Y)) if a else s.back('red', (X - 9, Y))                    # one hand behind the box, one under it
        if a == 90:
            g = bulge; s.part('card', (X - 4 - g, Y - 6 - g, 7 + g, 12 + 2 * g)); s.dot('cream', (X - 1, Y - 1, 4, 2)); s.dot('white', (X - 3, Y + 1, 3, 4)); s.dot('ink', (X - 2, Y + 2, 1, 2))
            if flaps == 0: s.part('tan', (X + 3, Y - 6 - g, 2, 12 + 2 * g))
            else:
                s.part('ink', (X + 3, Y - 5, 2, 10))
                k = 3 if flaps == 1 else 5
                s.part('tan', *[(X + 3 + i, Y - 6 - i * (flaps - 1) // 2, 1, 2) for i in range(k)]); s.part('tan', *[(X + 3 + i, Y + 4 + i * (flaps - 1) // 2, 1, 2) for i in range(k)])
            if inside: s.dot('grey', (X + 3, Y - 3, 2, 6)); s.dot('white', (X + 3, Y - 2, 1, 2))
        else: s.place(BOX, (6, 4.5), (x, y), a)
        s.front('red', (X - 1, Y + (6 if a == 90 else 4)))
    else:
        s.bob = c - toss; bx = -5 if hail else 0; parcel(s, 13 + bx, 27)
        s.part('blue', (10 + bx, 31, 3, 3))
        if not hail: s.part('blue', (25, 31, 3, 3))
        else: s.bob = c; s.front('red', (33, 30 - (0, 5, 8, 7)[hail]), 29)
    s.loose()
    if honk: s.dot('gold', *[(-38 + i * 3, 27 + j * (3 + i), 2, 2) for i in range(honk) for j in (-1, 1)])
    if clash: s.dot('gold', (40 + clash, 18 - clash, 2, 2), (40 + clash, 34 + clash, 2, 2), (44 + clash, 26, 2, 1))
    return s
def glove():
    s = Fx(22, 17); s.part('red', (7, 2, 11, 12), (6, 4, 14, 8), round=True); s.part('red', (8, 10, 6, 4)); s.dot('orange', (15, 4, 2, 3)); s.part('white', (2, 4, 4, 9)); s.dot('steam', (2, 8, 4, 1)); return [s.im]
def spring():
    """One coil. Tiled, it reads as a spring; the bar through the middle keeps it in one piece."""
    s = Fx(6, 13); s.dot('ink', (0, 5, 6, 3), (0, 1, 4, 11)); s.dot('grey', (1, 2, 2, 9), (3, 6, 3, 1)); s.dot('white', (1, 3, 1, 3)); return [s.im]
def van():
    out = []
    for f in range(2):
        s = Fx(76, 42)
        s.part('white', (10, 3, 40, 29)); s.part('red', (50, 12, 14, 20), (64, 21, 7, 11)); s.dot('red', (10, 24, 40, 8)); s.dot('steam', (10, 3, 1, 21))
        s.part('sky', (53, 14, 9, 8)); s.dot('white', (54, 15, 2, 4)); s.part('yellow', (69, 24, 3, 4)); s.part('dark', (66, 30, 7, 3), (8, 30, 4, 3))
        s.part('card', (22, 8, 12, 10)); s.dot('tan', (22, 8, 12, 2)); s.dot('cream', (27, 8, 2, 5))                                      # parcel logo
        for x in (15, 52): s.part('dark', (x + 1, 28, 9, 11), (x, 29, 11, 9), round=True); s.dot('steam', (x + 3, 31, 5, 5)); s.dot('dark', *(((x + 5, 31, 1, 5),) if f else ((x + 3, 33, 5, 1),)))
        s.dot('steam', (1 + f, 10, 6, 1), (f, 20, 7, 1), (2 - f, 29, 5, 1), (4, 35 - f, 4, 4)); out.append(s.im)
    return out
def crate():
    s = Fx(30, 30); s.part('card', (2, 7, 26, 21)); s.dot('tan', (2, 7, 26, 4)); s.dot('cream', (13, 7, 4, 9)); s.dot('white', (18, 19, 8, 6)); s.dot('ink', (20, 21, 4, 1), (20, 23, 3, 1)); s.dot('steam', (6, 0, 1, 5), (15, 1, 1, 4), (24, 0, 1, 5)); return [s.im]
def returned():
    out = []
    for f in range(2):
        s = Fx(28, 18); s.part('card', (9, 3, 16, 12)); s.dot('tan', (9, 3, 16, 2))
        s.dot('red', (13, 9, 9, 2), (13, 8, 2, 4), (14, 7, 2, 6)); s.dot('steam', (2 + f, 5, 5, 1), (f, 9, 7, 1), (2 + f, 13, 5, 1)); out.append(s.im)
    return out

# ---------------------------------------------------------------- Scientist
def flask(l='can', level=5):
    rows = [(28, 27, 5, 1), (28, 28, 5, 1), (27, 29, 7, 1), (27, 30, 7, 1), (26, 31, 9, 1), (26, 32, 9, 1), (26, 33, 9, 1), (26, 34, 9, 1)]
    return [('sky', (29, 23, 3, 4), *rows), ('ink', (28, 22, 5, 2)), ('white', (28, 22, 5, 1)), (l, *rows[8 - level:])]
TUBE = [('sky', (0, 0, 3, 3)), ('red', (0, 3, 3, 5)), ('white', (0, 0, 1, 2))]
def crystals(s, n, broken=0):
    """Three ice-blue prisms, the outer two leaning away from the tall one. Each has a lit left face and a dark right face."""
    for x, w, h, lean in ((46, 7, 20, -1), (56, 7, 22, 1), (48, 9, 32, 0)):
        h = h * (4, 8, 10)[n - 1] // 10; keep = h * 3 // 5 if broken else h; rows = []
        for j in range(keep):
            k = w if broken else min(w, 1 + 2 * (h - 1 - j))                               # pointed tip, or snapped off flat
            if broken and j >= keep - 3: k = w - 2 * (j - keep + 4)
            rows.append((x + lean * (j // 3) + (0 if broken else (w - k) // 2), 38 - j, k, 1))
        s.part('sky', *rows); s.dot('bar', *[(a + k - max(1, k // 3), y, max(1, k // 3), 1) for a, y, k, _ in rows]); s.dot('white', *[(a + 1, y, 2 if w > 7 else 1, 1) for a, y, k, _ in rows[2:] if k > 4])
def scientist(dx=0, dy=0, c=0, feet=((0, 0), (0, 0)), h=0, hx=0, eyes='open', look=0, bubbles=0, fizz=False, hold=(0, 0, 0), liquid='can', level=5, foam=0, goggles=0, back=None, tube=None, drop=None, bubble=0, jet=0, wall=0, broken=0, clash=0):
    """hold: offset and angle of the flask about the fist. goggles: 0 up, 1 sliding, 2 over the eyes. tube: (centre x, y, angle)."""
    s = Actor(3, dx, dy, c, feet); s.body('white'); s.dot('blue', (14, 28, 4, 2), (15, 30, 2, 1)); s.dot('steam', (15, 32, 1, 4), (18, 33, 3, 1))
    if not back: s.part('white', (6, 29, 3, 3)); s.part('blue', (6, 32, 3, 2)); s.dot('white', (6, 31, 3, 1), (9, 29, 1, 2))
    s.head(h, eyes, look, hx); g = (0, 3, 7)[goggles]
    s.part('dark', (5, 13 + g, 22, 1)); s.part('dark', (8, 10 + g, 7, 5)); s.part('dark', (17, 10 + g, 7, 5)); s.dot('sky', (9, 11 + g, 5, 3), (18, 11 + g, 5, 3))
    if goggles == 2: s.dot('ink', (11, 18, 2, 3), (20, 18, 2, 3))
    s.dot('white', (9, 11 + g, 2, 1), (18, 11 + g, 2, 1)); s.torso()
    x, y, a = hold; m = lambda q: [(i + x, j + y, k, l) for i, j, k, l in q]
    if a: s.place(flask(liquid, level), (26.5, 30.5), (26.5 + x, 30.5 + y), a)
    else:
        s.part('sky', *m([(29, 23, 3, 4), (28, 27, 5, 2), (27, 29, 7, 2), (26, 31, 9, 4)])); s.part('white', *m([(28, 22, 5, 1)]))
        s.dot(liquid, *m(flask(liquid, level)[3][1:])); s.dot('white', *m([(31, 33 - bubbles % 3, 1, 1), (28, 32 + bubbles % 2, 1, 1)]))
        if foam: s.part('white', *m([(28 - foam // 2, 22 - foam, 5 + foam // 2 * 2, foam + 1)])); s.dot(liquid, *m([(29, 22 - foam, 2, 1), (31, 23 - foam, 1, 1)]))
    if bubbles is not None and not a and not foam and not jet and not bubble:
        for bx, k in ((30, bubbles), (33, bubbles + 3), (31, bubbles + 6)):
            k %= 9; z = 2 if k < 6 else 1; s.dot(liquid, (bx + x + k // 2 % 2, 18 + y - k, z, z))
    if fizz: s.dot('yellow', (36, 17, 1, 3), (35, 18, 3, 1), (29, 7, 1, 3), (28, 8, 3, 1))
    if x or y: s.front('white', (25 + x, 29 + y), 29)
    else: s.part('white', (22, 29, 3, 3)); s.dot('white', (21, 29, 1, 3)); s.part('blue', (25, 29, 3, 3))
    if tube: s.place(TUBE, (1.5, 4), tube[:2], tube[2])
    if back: s.back('white', back)
    if bubble: r = (2, 4, 6)[bubble - 1]; soap(s, 31 + x + bubble, 20 + y - r, r)
    if jet:                                                                             # the eruption leaves the flask as one solid column
        rows = [(j, (22 + y - j) // 11) for j in range(-23, 22 + y)]                     # it widens a little as it climbs
        for col, k in (('orange', 0), ('yellow', 1)): s.dot(col, *[(28 + k + x - e + (j // 3 + jet) % 2, j, 5 - 2 * k + 2 * e, 1) for j, e in rows])
        s.dot('white', *[(30 + x, j, 1, 4) for j in range(-23 + jet % 3, 18 + y, 7)])
    s.loose()
    if drop: s.part(drop[2] if len(drop) > 2 else 'can', (drop[0], drop[1], 2, 3))
    if wall: crystals(s, wall, broken)
    if clash: s.clash(67, 23, clash)
    return s
def soap(s, cx, cy, r, f=0):
    a, b = (r, r - f) if r > 4 else (r, r)
    m = [(x, y, 1, 1) for x in range(cx - r - 1, cx + r + 2) for y in range(cy - r - 1, cy + r + 2) if ((x + .5 - cx) / a) ** 2 + ((y + .5 - cy) / b) ** 2 < 1]
    s.part('can', *m, round=True); s.dot('lime', *[q for q in m if (q[0] - cx + 1.5) ** 2 + (q[1] - cy + 1.5) ** 2 < (r - 1.5) ** 2])
    if r > 3: s.dot('white', (cx - r // 2 - 1, cy - r // 2 - 1, r // 3 + 1, r // 4 + 1), (cx - r // 2 - 1, cy - r // 2, 1, 2))
def blub():
    out = []
    for f in range(2):
        s = Fx(24, 22); soap(s, 12, 11, 8, f)
        out.append(s.im)
    return out
def lava():
    out = []
    for f in range(3):
        s = Fx(34, 24); s.part('orange', (14, 4, 14, 16), (11, 7, 20, 10)); s.dot('yellow', (16, 7, 11, 9), (14, 9, 14, 5)); s.dot('white', (20, 9, 5, 4)); s.dot('red', (13, 17, 12, 2))
        s.dot('orange', (4 + f, 6, 6, 3), (1 + f, 12, 8, 3), (5 - f, 17, 5, 2)); s.dot('yellow', (6 + f, 13, 4, 1)); out.append(s.im)
    return out
def mushroom():
    """A cloud that climbs on its stalk, then thins out. The ground is row 63."""
    out = []
    for f in range(11):
        s = Fx(84, 64); cx = 42
        if f == 0: ring(s, cx, 46, 17, 17, 'yellow'); ring(s, cx, 46, 12, 12, 'white')
        elif f == 1: ring(s, cx, 42, 21, 21, 'orange'); ring(s, cx, 42, 16, 16, 'yellow'); ring(s, cx, 42, 10, 10, 'white')
        elif f < 8:
            k = min(f - 2, 4); y = 36 - k * 6; w = 13 + k * 2; hot = ('white', 'yellow', 'yellow', 'yellow', 'white', 'white')[f - 2]
            s.part('orange' if f < 6 else 'steam', (cx - 6, y + 5, 12, 58 - y), (cx - 8, 53, 16, 10), (cx - 11, 58, 22, 5), (cx - 9, y + 16, 18, 3)); s.dot('yellow' if f < 6 else 'white', (cx - 2, y + 6, 4, 52 - y))
            s.part('orange' if f < 6 else 'steam', (cx - w, y, 2 * w, 9), (cx - w + 3, y - 4, 2 * w - 6, 15), (cx - w + 8, y - 8, 2 * w - 16, 6)); s.dot(hot, (cx - w + 5, y - 1, 2 * w - 12, 5), (cx - w + 9, y - 5, 2 * w - 20, 5)); s.dot('red' if f < 6 else 'grey', (cx - w + 3, y + 9, 2 * w - 6, 2))
            for sx in (-1, 1): x = cx + sx * (8 + f * 4); s.dot('steam', (x - 3, 57 + f // 3, 6, 6 - f // 3)); s.dot('white', (x - 2, 57 + f // 3, 3, 1))
        else:
            z = (6, 4, 2)[f - 8]
            for x, y in ((-18, 12), (-8, 6), (4, 9), (15, 13), (-3, 24), (2, 38), (-6, 52), (8, 55)): s.dot('steam', (cx + x, y - (f - 8) * 2 + 2, z, z - z // 4))
        out.append(s.im)
    return out
def shards():
    out = []
    for f in range(2):
        s = Fx(36, 30)
        for x, y in ((14, 5), (22, 14), (12, 23)):
            x += f; rows = [(x - 6 + i, y - k, 1, 2 * k + 1) for i, k in enumerate((0, 1, 2, 3, 3, 2, 2, 2, 1, 1, 1, 0, 0))]
            s.part('sky', *rows); s.dot('bar', *[(a, y + 1, 1, b + h - y - 1) for a, b, _, h in rows if b + h > y + 1], (x - 3, y - 3, 1, 6)); s.dot('white', (x - 2, y - 1, 4, 1))
        s.dot('bar', (1 + f, 13, 6, 1), (5, 16, 5, 1)); out.append(s.im)
    return out

STILL = dict(nightshift=nightshift, gamer=gamer, tracer=tracer, janitor=janitor, courier=courier, scientist=scientist)
STEP, LAND, AIR, WIDE = ((-2, 0), (2, 0)), ((-1, 0), (1, 0)), ((1, 1), (-1, 1)), ((-3, 0), (2, 0))   # lunging, landed, off the ground, braced
SH = ('shut', 'shut'); HF = ('half', 'half')
MOVES = dict(
    nightshift=dict(
        quick=D(name='Kick the Can', line='Rolls the empty out from behind him, steps up and boots it. Another empty rolls in to replace it.', fx=tin(), path='fly', start=(50, 33), launch=830, hit=1060, arc=2, total=1640, push=7, impact=burst(['can', 'grey', 'yellow'], 'big'), frames=[
            (60, D()), (70, D(c=1, eyes='open', look=-2)), (70, D(dx=-4, dy=-1, hx=-1, eyes='open', look=-2, feet=((-5, -1), (2, 1)))), (80, D(dx=-7, c=1, eyes='open', look=-2, feet=((-8, 0), (2, 0)))),
            (50, D(dx=-6, eyes='open', look=-2, feet=((-4, 0), (2, 0)), empty=(6, 35, 45))), (60, D(dx=-4, eyes='open', look=-1, feet=((1, -1), (2, 0)), empty=(13, 37, 90))), (60, D(dx=-2, eyes='open', feet=((0, 0), (1, 0)), empty=(20, 36, 180))),
            (60, D(dx=0, eyes='open', look=1, can=(0, -3), empty=(27, 37, 270))), (60, D(dx=1, eyes='open', look=1, can=(0, -5), empty=(33, 36, 0))), (70, D(dx=3, eyes='open', look=1, can=(0, -5), feet=((0, 0), (2, -1)), empty=(40, 37, 90))),
            (120, D(dx=6, c=1, hx=-3, eyes='line', look=1, can=(-2, -5), feet=((-5, -1), (1, 0)), empty=(45, 37, 90))), (70, D(dx=9, hx=-1, eyes='line', look=1, can=(-2, -5), feet=((17, 1), (0, 0)), empty=(45, 37, 90))),
            (60, D(dx=12, hx=-2, eyes='line', look=1, can=(-2, -6), feet=((18, 0), (0, 0)), empty=None)), (100, D(dx=13, hx=-2, eyes='wide', look=1, can=(-2, -6), feet=((18, -2), (0, 0)), empty=None)), (70, D(dx=13, c=1, eyes='open', look=1, can=(0, -2), feet=LAND, empty=None)),
            (70, D(dx=9, eyes='open', look=1, feet=((0, -1), (0, 0)), empty=None)), (60, D(dx=5, eyes='open', look=-2, feet=((0, 0), (0, -1)), empty=(-36, 37, 90))), (60, D(dx=3, eyes='open', look=-2, empty=(-27, 36, 180))), (60, D(dx=1, eyes='open', look=-2, empty=(-18, 37, 270))), (60, D(eyes='open', look=-2, empty=(-9, 36, 0))), (60, D(eyes='open', look=-2, empty=(-2, 35, 45))),
            (100, D(eyes='happy', h=1)), (80, D())]),
        power=D(name='Caffeine Rush', line='Chugs the whole can, jolts wide awake, then lands one huge lightning jab.', fx=bolt(), path='volley', launch=1160, hit=1230, total=1850, impact=boom('yellow', 'cyan', ['yellow', 'white', 'cyan', 'yellow', 'white'], big=3), volley=[
                D(fx='fx', imp='impact', launch=1160, hit=1230, start=(92, 27), end=(96, 25), step=45, push=16, shake=4, stay=140)], frames=[
            (70, D()), (100, D(h=1, eyes=HF)), (70, D(can=(-3, -2), eyes=HF)), (110, D(sip=True, eyes='shut')), (110, D(sip=True, h=-1, hx=-1, eyes='shut')), (110, D(sip=True, eyes='shut')), (110, D(sip=True, h=-1, hx=-1, eyes='shut')),
            (70, D(eyes='wide', h=-2, dy=-2, feet=AIR, zap=1)), (60, D(eyes='wide', c=1, zap=2)), (60, D(eyes='wide', h=-1, dx=1, zap=1)), (60, D(eyes='wide', dx=-1, zap=2)), (70, D(c=2, hx=-2, eyes='line', zap=1, dx=-3)), (60, D(c=2, hx=-3, eyes='line', zap=2, dx=-4)),
            (50, D(dx=12, hx=2, eyes='line', feet=STEP, dash=1, zap=1)), (50, D(dx=26, hx=3, eyes='line', feet=STEP, can=(-1, 0), dash=2, zap=2)),
            (60, D(dx=30, c=1, hx=3, eyes='wide', feet=WIDE, can=(4, 0), dash=1, zap=2)), (70, D(dx=30, c=1, hx=3, eyes='wide', feet=WIDE, can=(4, 0), zap=1)), (80, D(dx=30, c=1, hx=3, eyes='wide', feet=WIDE, can=(4, 0), zap=2)), (110, D(dx=29, c=1, hx=1, eyes='wide', feet=WIDE, can=(2, 0), zap=1)),
            (70, D(dx=18, dy=-4, feet=AIR, eyes='open')), (70, D(dx=7, dy=-4, feet=AIR, eyes='open')), (70, D(c=2, feet=LAND, eyes='open')), (110, D(eyes=HF)), (100, D(h=1, eyes=SH))]),
        shield=D(name='Family Size', line='A giant energy can slams down in front of him. The shot dents it, and it bursts a leak that sprays back.', fx=fizz(), path='fly', start=(74, 23), launch=700, hit=945, block=480, guard=57, total=1500, impact=burst(['can', 'lime', 'white'], 'drop', core='can', drop=2), frames=[
            (60, D()), (80, D(eyes='wide', h=-1, look=1)), (50, D(eyes='wide', h=-1, look=1, big=(-22,))), (50, D(eyes='wide', look=1, big=(-9,))), (60, D(dx=-1, dy=-2, feet=AIR, eyes='wide', big=(6,), dust=1)), (60, D(dx=-1, c=1, feet=WIDE, eyes='wide', big=(6,), dust=2)),
            (120, D(c=2, hx=2, h=1, eyes='line', look=1, feet=WIDE, can=(1, 0), big=(6,))), (70, D(dx=-2, c=2, h=1, eyes='shut', feet=WIDE, big=(6, 33, 1), clash=1)), (80, D(dx=-2, c=2, h=1, eyes='shut', feet=WIDE, big=(6, 33, 1), clash=2)),
            (70, D(dx=-1, c=1, eyes='wide', look=1, feet=WIDE, big=(6, 33, 1), spray=1)), (90, D(dx=-1, eyes='wide', look=1, feet=WIDE, big=(6, 33, 1), spray=3)), (80, D(dx=-1, eyes='open', look=1, feet=WIDE, big=(6, 33, 1), spray=2)), (75, D(eyes='open', look=1, big=(6, 33, 1), spray=1)),
            (80, D(eyes='open', look=1, big=(17, 22, 1))), (90, D(eyes='happy', big=(26, 13, 1))), (80, D(eyes='happy', h=1, dust=1)), (70, D(eyes='happy', h=1, dust=2)), (90, D(eyes='happy'))])),
    gamer=dict(
        quick=D(name='Rapid Fire', line='Three quick button presses fire three pixels out of the controller.', fx=pixel(), path='volley', launch=330, hit=790, impact=burst(['cyan', 'yellow', 'white']), volley=[
                D(fx='fx', imp='impact', launch=a, hit=a + 220, start=(50, 32), end=(116, y), push=p, at=(121, y)) for a, y, p in ((330, 26, 2), (450, 18, 2), (570, 24, 6))], frames=[
            (70, D()), (90, D(h=1)), (100, D(hx=-2, lean=-1, dx=-2, look=1)), (70, D(dx=4, hx=2, look=1, feet=STEP, pad=(4, -1)))] + [q for i in range(3) for q in
            ((50, D(dx=3, hx=2, look=1, feet=STEP, pad=(3, -1), tap=2, muzzle=2)), (70, D(dx=4, hx=2, look=1, feet=STEP, pad=(4, -1))))] + [(130, D(dx=4, hx=1, look=1, feet=STEP, pad=(4, -1))), (90, D(dx=2, pad=(1, 0))), (120, D(eyes='happy', win=True, h=-1)), (80, D(eyes='happy'))]),
        power=D(name='Block Drop', line='Steers two giant blocks onto the opponent. They lock together, flash and clear.', fx=piece('gold', LOW), fx2=piece('purple', TOP), ret=cleared(), path='volley', launch=420, hit=1290, total=1950, impact=burst(['gold', 'white', 'purple'], 'big'), impact2=boom('gold', 'white', ['gold', 'purple', 'gold', 'purple', 'gold', 'purple'], big=2), volley=[
                D(fx='fx', imp='impact', launch=420, hit=660, start=(131, -34), end=(131, 2), ease=1.6, push=3, shake=2, stay=470, at=(131, 10)), D(fx='fx2', imp='impact', launch=780, hit=990, start=(131, -46), end=(131, 2), ease=1.6, push=4, shake=2, stay=140, at=(131, 4)),
                D(fx='ret', imp='impact2', launch=1130, hit=1290, start=(131, 2), end=(131, 2), step=40, at=(131, 24), push=15, shake=4)], frames=[
            (70, D()), (90, D(h=1)), (80, D(lean=-1, hx=-1, look=-1, tap=1)), (80, D(lean=1, hx=1, look=1, tap=2)), (100, D(h=-1, look=1, eyes='wide', pad=(0, -3))),
            (120, D(hx=1, look=1, c=2, pad=(0, 1), tap=3)), (120, D(hx=1, look=1, c=1, tap=3)), (60, D(lean=-1, look=1, tap=1)), (60, D(lean=1, look=1, tap=2)), (90, D(h=-1, look=1, eyes='wide', pad=(0, -3))), (120, D(hx=1, look=1, c=2, pad=(0, 1), tap=3)),
            (80, D(look=1, eyes='wide')), (60, D(look=1, eyes='wide', h=1)), (80, D(c=2, eyes='shut', h=1)), (80, D(c=2, eyes='shut')), (90, D(dy=-5, feet=AIR, eyes='happy', win=True, pad=(0, -2))), (80, D(dy=-6, feet=AIR, eyes='happy', win=True, pad=(0, -2))), (70, D(c=2, feet=LAND, eyes='happy')), (120, D(h=-1, eyes='happy', win=True, pad=(0, -2))), (110, D(eyes='happy')), (80, D(eyes='shut'))]),
        shield=D(name='Pause', line='Hits pause and two big bars stop the shot. Then he hits play and fires it back.', fx=button(), path='fly', start=(62, 23), launch=640, hit=880, block=400, guard=64, total=1300, impact=burst(['meter', 'white'], 'big', core='meter'), frames=[
            (60, D()), (70, D(h=-1, eyes='wide', look=1)), (60, D(c=1, tap=3, look=1)), (50, D(tap=3, bars=1, look=1)), (50, D(bars=2, look=1)), (110, D(bars=3, look=1, feet=WIDE)),
            (70, D(dx=-1, hx=-1, eyes='shut', bars=3, feet=WIDE, clash=1)), (70, D(dx=-1, look=1, bars=3, feet=WIDE, clash=2)), (50, D(c=1, tap=3, look=1, play=1)), (50, D(look=1, play=2)),
            (60, D(dx=3, hx=2, look=1, feet=STEP, pad=(2, -1), tap=3)), (180, D(dx=3, hx=2, look=1, feet=STEP, pad=(2, -1))), (100, D(dx=1, eyes='happy')), (120, D(eyes='happy', win=True, h=-1)), (90, D(eyes='happy'))])),
    tracer=dict(
        quick=D(name='Breakpoint', line='Pulls a red stop disc from his jacket and slings it like a frisbee.', fx=stop(), path='fly', start=(52, 27), launch=490, hit=750, total=1240, impact=burst(['red', 'white', 'red']), frames=[
            (60, D()), (80, D(lamp=(0, 0, 45), look=-1, eyes='open')), (80, D(lamp=(0, 0, 90), look=-1, eyes='open', back=(11, 30))), (70, D(lamp=(0, 0, 90), eyes='open', back=(4, 29), disc=(4, 27))), (130, D(dx=-3, c=1, hx=-3, lamp=(0, 0, 90), look=1, back=(-1, 28), disc=(-5, 27), feet=WIDE)),
            (30, D(dx=3, hx=1, lamp=(0, 0, 90), look=1, back=(12, 30), disc=(18, 33), feet=STEP)), (40, D(dx=9, hx=3, lamp=(0, 0, 90), look=1, back=(24, 28), disc=(33, 27), feet=STEP)), (60, D(dx=11, hx=3, lamp=(0, 0, 90), look=1, back=(26, 28), feet=STEP, swipe=1)), (60, D(dx=11, c=1, hx=2, lamp=(0, 0, 90), look=1, back=(24, 30), feet=STEP, swipe=3)),
            (150, D(dx=10, c=1, hx=1, lamp=(0, 0, 90), look=1, back=(21, 30), feet=STEP)), (90, D(dx=5, lamp=(0, 0, 90), back=(9, 30))), (80, D(dx=1, lamp=(0, 0, 45))), (100, D(h=1))]),
        power=D(name='Bug Swarm', line='Shines a light on the floor. Bugs crawl out, charge, and the biggest one leaps.', fx=critter(), fx2=critter(True), path='volley', launch=760, hit=1400, total=2050, impact=burst(['red', 'dark', 'yellow'], size=32), impact2=boom('red', 'yellow', ['red', 'dark', 'red', 'dark', 'red'], big=1), volley=[
                D(fx='fx', imp='impact', launch=a, hit=a + 260, start=(x, y0), end=(112, y), push=2, shake=1, at=(119, y), arc=4, hops=2) for a, x, y0, y in ((760, 72, 35, 32), (850, 66, 31, 24), (940, 60, 35, 30))] + [D(fx='fx2', imp='impact2', launch=1030, hit=1400, start=(50, 33), end=(114, 18), arc=16, push=14, shake=3)], frames=[
            (60, D()), (80, D(h=1, look=1)), (80, D(lamp=(2, -4, 45), look=1)), (80, D(lamp=(2, -4, 45), look=1, pool=2)), (80, D(lamp=(2, -4, 45), look=1, pool=4)), (90, D(lamp=(2, -4, 45), look=1, pool=4, eyes='wide', h=-1, bugs=((50, 33),))),
            (90, D(lamp=(2, -4, 45), look=1, pool=4, eyes='wide', bugs=((58, 33), (47, 32)))), (90, D(lamp=(2, -4, 45), look=1, pool=4, eyes='line', bugs=((64, 32), (55, 29), (47, 33)))), (110, D(lamp=(2, -4, 45), look=1, pool=4, eyes='line', c=1, hx=-2, bugs=((67, 33), (61, 29), (55, 33), (39, 29, 1)))),
            (90, D(dx=5, lamp=(2, 0, 0), look=1, hx=3, feet=STEP, bugs=((61, 29), (55, 33), (40, 29, 1)))), (90, D(dx=5, lamp=(2, 0, 0), look=1, hx=3, feet=STEP, bugs=((55, 33), (40, 29, 1)))), (90, D(dx=5, lamp=(2, 0, 0), look=1, hx=2, h=1, feet=STEP, bugs=((40, 29, 1),))),
            (170, D(dx=5, lamp=(2, 0, 0), look=1, hx=2, feet=STEP)), (200, D(dx=5, lamp=(2, 0, 0), look=1, eyes='wide', feet=STEP)), (160, D(dx=4, lamp=(1, 0, 0), eyes='wide', c=1, h=-1, feet=STEP)), (120, D(dx=2, eyes='happy')), (120, D(eyes='happy', h=1)), (90, D(eyes='shut'))]),
        shield=D(name='High Beam', line='Turns the flashlight to full beam. The wall of light stops the shot, then a flare bursts out of it.', fx=flare(), path='fly', start=(66, 25), launch=570, hit=815, block=400, guard=57, total=1240, impact=burst(['gold', 'yellow', 'white'], 'star', core='yellow'), frames=[
            (60, D()), (70, D(light=0, h=1, look=1)), (50, D(high=1, look=1)), (50, D(high=2, look=1)), (170, D(dx=2, high=3, look=1, feet=WIDE)), (80, D(dx=1, high=3, hx=-1, c=1, eyes='shut', feet=WIDE, clash=1)), (90, D(dx=1, high=3, look=1, c=1, feet=WIDE, clash=2)),
            (60, D(dx=6, lamp=(4, 0, 0), high=1, hx=2, look=1, feet=STEP)), (120, D(dx=6, lamp=(3, 0, 0), light=0, hx=2, look=1, feet=STEP)), (90, D(dx=5, lamp=(2, 0, 0), light=0, hx=1, look=1, feet=STEP)), (90, D(dx=2, light=0)), (60, D(eyes='happy')), (60, D(light=0, eyes='happy')), (90, D(eyes='happy'))])),
    janitor=dict(
        quick=D(name='Dust Bunny', line='One hard sweep, and a dust bunny hops off to do the rest.', fx=bunny(), path='volley', launch=420, hit=780, total=1200, impact=burst(['steam', 'white', 'grey'], 'big'), volley=[
                D(fx='fx', imp='impact', launch=420, hit=780, start=(47, 27), end=(112, 27), arc=13, hops=2, step=90, push=6)], frames=[
            (60, D()), (70, D(sweep=-1)), (120, D(sweep=-3, dx=-2, hx=-2, c=1, eyes='line', feet=WIDE)), (40, D(sweep=1, dx=1, eyes='line')), (40, D(sweep=4, dx=4, hx=2, eyes='line', feet=STEP, dust=1, bunny=1)), (90, D(sweep=6, dx=6, hx=3, eyes='line', feet=STEP, dust=2, bunny=3)),
            (110, D(sweep=6, dx=6, hx=2, eyes='wide', look=1, feet=STEP, dust=1)), (130, D(sweep=5, dx=5, look=1, feet=STEP)), (110, D(sweep=3, dx=3, look=1)), (100, D(sweep=1, eyes='happy')), (90, D(eyes='happy', h=1)), (80, D(sweep=-1, eyes='happy'))]),
        power=D(name='Twister', line='Spins the broom until it whips up a tornado that grinds into the opponent.', fx=tornado(), path='volley', launch=860, hit=1560, total=2050, impact=burst(['yellow', 'steam', 'tan', 'card'], 'big', size=40, n=10), impact2=boom('steam', 'white', ['yellow', 'tan', 'card', 'brown', 'yellow']), volley=[
                D(fx='fx', imp='impact', launch=860, hit=1140, start=(60, 20), end=(122, 20), ease=1.4, stay=420, step=50, push=3, shake=1), D(imp='impact', launch=1140, hit=1290, push=4, shake=1, at=(119, 14)), D(imp='impact', launch=1290, hit=1420, push=4, shake=1, at=(125, 30)), D(imp='impact2', launch=1420, hit=1560, push=15, shake=4)], frames=[
            (60, D()), (80, D(sweep=-1, eyes='line')), (70, D(broom=(30, 27, 315), hx=-3, c=1, eyes='line'))] + [
            (50, D(broom=(30, 27, 45 * (i % 4)), swirl=i + 1, eyes='line', look=1, hx=(-3, -3, -2, -3)[i % 4], h=-(i % 2), feet=STEP, storm=max(0, i - 3) // 1)) for i in range(10)] + [(50, D(broom=(30, 26, 90), swirl=11, c=1, hx=-3, eyes='line', look=1, feet=WIDE, storm=6)), (50, D(broom=(30, 26, 135), swirl=12, c=1, hx=-3, eyes='line', look=1, feet=WIDE, storm=5)), (50, D(broom=(30, 26, 0), swirl=13, c=1, hx=-3, eyes='line', look=1, feet=WIDE, storm=6)),
            (80, D(dx=6, hx=3, broom=(29, 27, 270), eyes='line', look=1, feet=STEP)), (200, D(dx=6, hx=3, broom=(30, 27, 270), eyes='line', look=1, feet=STEP)), (200, D(dx=6, hx=2, h=1, broom=(30, 27, 270), eyes='line', look=1, feet=STEP)), (220, D(dx=6, hx=2, broom=(30, 27, 270), eyes='wide', look=1, feet=STEP)),
            (100, D(dx=4, hx=-3, broom=(30, 26, 315), eyes='wide', c=1)), (90, D(dx=2, sweep=1, eyes='happy')), (90, D(sweep=2, eyes='happy', dust=1)), (90, D(eyes='happy'))]),
        shield=D(name='Wet Floor', line='Plants a warning sign that stops the shot, then sweeps a soapy slick at the opponent.', fx=slick(), path='ground', start=(66, 30), launch=790, hit=1040, block=560, guard=57, total=1500, impact=burst(['sky', 'white', 'bar'], 'drop', drop=2), frames=[
            (60, D()), (70, D(broom=(27, 28, 0), look=-2, back=(3, 28))), (80, D(broom=(27, 28, 0), look=-2, back=(1, 26), sign=(0, 25, 0, 'behind'))), (80, D(broom=(29, 28, 0), back=(6, 30), sign=(9, 30, 90, 'front'))), (80, D(broom=(31, 28, 0), dx=4, back=(17, 30), sign=(23, 30, 90, 'front'), feet=STEP)),
            (60, D(broom=(28, 28, 0), dx=8, hx=2, back=(23, 29), sign=(49, 24, 0, 'floor'), feet=STEP)), (130, D(broom=(27, 28, 0), dx=2, sign=(49, 27, 0, 'floor'), feet=WIDE, look=1)),
            (80, D(broom=(27, 28, 0), c=1, hx=-1, eyes='shut', sign=(48, 27, 0, 'floor'), feet=WIDE, clash=1)), (70, D(broom=(27, 28, 0), c=1, look=1, sign=(49, 27, 0, 'floor'), feet=WIDE, clash=2)), (80, D(sweep=-3, dx=-1, hx=-2, eyes='line', sign=(49, 27, 0, 'floor'), slick=1)),
            (70, D(sweep=5, dx=5, hx=3, eyes='line', feet=STEP, sign=(49, 27, 0, 'floor'), slick=3)), (180, D(sweep=5, dx=5, hx=2, look=1, feet=STEP, sign=(49, 27, 0, 'floor'))),
            (80, D(broom=(28, 28, 0), dx=8, back=(23, 29), sign=(49, 24, 0, 'floor'), feet=STEP)), (70, D(broom=(31, 28, 0), dx=4, back=(17, 30), sign=(23, 30, 90, 'front'), feet=STEP)), (70, D(broom=(29, 28, 0), back=(6, 30), sign=(9, 30, 90, 'front'))), (70, D(broom=(27, 28, 0), look=-2, back=(1, 26), sign=(0, 25, 0, 'behind'))), (80, D(broom=(27, 28, 0), eyes='happy'))])),
    courier=dict(
        quick=D(name='Surprise Package', line='The box springs open and a boxing glove punches out.', fx=glove(), trail=spring(), path='punch', start=(38, 26), launch=460, hit=600, hold=110, back=930, total=1300, push=8, shake=1, impact=burst(['red', 'gold', 'white'], 'star', core='gold'), frames=[
            (60, D()), (70, D(toss=1, eyes='wide')), (60, D(eyes='open')), (60, D(toss=1, eyes='wide')), (80, D(box=(25, 29, 45), eyes='open', look=1)), (130, D(dx=-1, c=1, hx=-2, box=(33, 25, 90), eyes='line', look=1, feet=WIDE)),
            (50, D(dx=1, hx=1, box=(33, 26, 90), flaps=2, eyes='wide', feet=WIDE)), (90, D(dx=0, hx=-2, box=(33, 26, 90), flaps=2, eyes='wide', feet=WIDE)), (110, D(dx=0, hx=-1, box=(33, 26, 90), flaps=2, eyes='happy', feet=WIDE)), (220, D(dx=0, box=(33, 26, 90), flaps=2, eyes='happy', feet=WIDE)),
            (80, D(dx=-1, hx=-1, box=(33, 26, 90), flaps=1, eyes='shut', feet=WIDE)), (70, D(box=(33, 27, 90), eyes='happy')), (70, D(box=(25, 29, 45), eyes='happy')), (90, D(h=1, eyes='happy'))]),
        power=D(name='Special Delivery', line='Flags down his van. It drives straight through the opponent, and a heavy crate lands on top.', fx=van(), fx2=crate(), path='volley', launch=560, hit=1370, total=2000, impact=boom('orange', 'yellow', ['red', 'white', 'red', 'white']), impact2=boom('gold', 'yellow', ['card', 'tan', 'card', 'cream', 'card', 'tan'], big=3), volley=[
                D(fx='fx', imp='impact', launch=560, hit=940, start=(-80, 20), end=(84, 20), behind=True, through=True, step=50, push=9), D(fx='fx2', imp='impact2', launch=1130, hit=1370, start=(131, -42), end=(131, -2), ease=1.7, stay=90, at=(131, 24), push=15, shake=4)], frames=[
            (60, D()), (80, D(look=-1)), (80, D(hail=1, look=1)), (90, D(hail=2, h=-1, look=1)), (80, D(hail=3, look=-1)), (80, D(hail=2, h=-1, look=-2, honk=1)), (90, D(hail=3, look=-2, eyes='wide', honk=2)),
            (100, D(hail=1, c=2, look=-2, eyes='wide')), (90, D(dy=-6, feet=AIR, eyes='wide')), (90, D(dy=-8, feet=AIR, eyes='wide', look=1)), (100, D(dy=-4, feet=AIR, eyes='wide', look=1)), (90, D(c=2, feet=LAND, look=1)), (100, D(look=1)),
            (110, D(h=-1, hx=1, look=1, eyes='wide')), (110, D(h=-1, hx=1, look=1, eyes='wide')), (120, D(c=2, h=1, eyes='shut')), (100, D(c=1, eyes='happy')), (90, D(hail=1, eyes='happy')), (130, D(hail=2, eyes='happy', h=-1)), (90, D(hail=1, eyes='happy')), (80, D(eyes='happy'))]),
        shield=D(name='Return to Sender', line='Catches the shot inside the box, shuts the lid, then mails it back.', fx=returned(), path='fly', start=(52, 26), launch=790, hit=1035, block=440, guard=36, absorb=True, total=1420, impact=burst(['card', 'tan', 'red'], 'big'), frames=[
            (60, D()), (80, D(eyes='wide', look=1, h=-1)), (70, D(box=(25, 29, 45), look=1)), (60, D(box=(33, 26, 90), look=1, feet=WIDE)), (60, D(box=(33, 26, 90), flaps=1, look=1, feet=WIDE)), (110, D(box=(33, 26, 90), flaps=2, look=1, feet=WIDE)),
            (70, D(dx=-3, c=1, hx=-2, box=(33, 26, 90), flaps=2, inside=True, eyes='shut', feet=WIDE, clash=1)), (70, D(dx=-3, c=1, hx=-1, box=(33, 26, 90), bulge=1, eyes='line', feet=WIDE, clash=2)), (50, D(dx=-2, box=(33, 25, 90), eyes='wide', feet=WIDE)), (50, D(dx=-3, box=(33, 26, 90), bulge=1, eyes='wide', feet=WIDE)), (110, D(dx=-4, c=1, hx=-3, box=(31, 26, 90), eyes='line', look=1, feet=WIDE)),
            (60, D(dx=5, hx=3, box=(35, 26, 90), flaps=2, eyes='line', look=1, feet=STEP)), (190, D(dx=5, hx=2, box=(35, 26, 90), flaps=2, eyes='line', look=1, feet=STEP)), (90, D(dx=2, box=(33, 26, 90), flaps=1, eyes='happy')), (70, D(box=(33, 27, 90), eyes='happy')), (70, D(box=(25, 29, 45), eyes='happy')), (90, D(h=1, eyes='happy'))])),
    scientist=dict(
        quick=D(name='Bubble Trouble', line='Swirls the flask, and one big bubble wobbles over and bursts.', fx=blub(), path='fly', start=(50, 13), launch=480, hit=820, arc=5, total=1240, impact=burst(['can', 'lime', 'white'], 'drop', core='can'), frames=[
            (60, D()), (60, D(hold=(1, 0, 0), bubbles=1, look=1)), (60, D(hold=(0, 1, 0), bubbles=2, look=1)), (60, D(hold=(1, -1, 0), bubbles=3, look=1)), (70, D(hold=(1, 0, 0), bubble=1, eyes='wide', look=1)), (70, D(hold=(1, 0, 0), bubble=2, eyes='wide', look=1, h=-1)), (100, D(dx=-1, hx=-2, c=1, hold=(1, 0, 0), bubble=3, eyes='line', look=1, feet=WIDE)),
            (60, D(dx=5, hx=2, hold=(4, -2, 45), eyes='line', look=1, feet=STEP)), (170, D(dx=5, hx=2, hold=(4, -1, 45), look=1, feet=STEP)), (110, D(dx=3, hold=(2, 0, 0), look=1, bubbles=5)), (110, D(hold=(1, 0, 0), look=1, bubbles=6)), (100, D(eyes='happy', bubbles=7)), (100, D(eyes='happy', h=1, bubbles=8))]),
        power=D(name='Chain Reaction', line='Goggles down, one red drop, and the flask erupts. It lands as a mushroom cloud.', fx=lava(), path='volley', launch=1060, hit=1360, total=2150, impact=mushroom(), volley=[D(fx='fx', imp='impact', launch=1060, hit=1360, start=(38, -14), end=(118, 26), arc=8, push=18, shake=5, pace=70, at=(127, 8))], frames=[
            (60, D()), (70, D(c=1, h=1)), (50, D(h=2, goggles=1)), (80, D(goggles=2, bubbles=1)), (70, D(goggles=2, bubbles=2, back=(9, 32), look=-1)), (70, D(goggles=2, bubbles=3, back=(5, 29), tube=(6, 26, 0))), (80, D(goggles=2, hx=-1, hold=(0, 3, 0), bubbles=4, back=(17, 31), tube=(21, 29, 0))),
            (80, D(goggles=2, hx=-2, hold=(0, 3, 0), bubbles=4, back=(20, 26), tube=(26, 23, 90))), (60, D(goggles=2, hx=-2, hold=(0, 3, 0), bubbles=5, back=(20, 26), tube=(26, 23, 90), drop=(31, 22, 'red'))), (70, D(goggles=2, hold=(0, 3, 0), liquid='gold', bubbles=6, back=(12, 32), tube=(12, 30, 0))),
            (60, D(goggles=2, hold=(0, 1, 0), liquid='orange', foam=2, level=6, h=-1)), (50, D(goggles=2, hold=(1, 0, 0), liquid='orange', foam=4, level=7, hx=-1)), (50, D(goggles=2, hold=(0, 1, 0), liquid='red', foam=5, level=8, hx=-2)), (50, D(goggles=2, hold=(1, 0, 0), liquid='orange', foam=6, level=8, hx=-2)), (50, D(goggles=2, hold=(0, 1, 0), liquid='red', foam=7, level=8, hx=-3, feet=WIDE)),
            (60, D(goggles=2, c=2, dx=-1, hx=-3, hold=(1, 0, 0), liquid='yellow', level=8, jet=1, feet=WIDE)), (50, D(goggles=2, c=2, dx=-2, hx=-3, hold=(1, 0, 0), liquid='yellow', level=8, jet=2, feet=WIDE)), (60, D(goggles=2, c=2, dx=-2, hx=-3, hold=(1, 0, 0), liquid='orange', level=6, jet=3, feet=WIDE)), (120, D(goggles=2, c=1, dx=-2, hold=(1, 0, 0), liquid='orange', level=3, look=1, feet=WIDE)), (120, D(goggles=2, dx=-1, liquid='gold', level=3)),
            (110, D(goggles=2, c=2, h=1, dx=-3, hx=-2, liquid='gold', level=3, feet=WIDE)), (130, D(goggles=2, c=1, dx=-3, liquid='gold', level=3, feet=WIDE)), (120, D(goggles=2, dx=-1, liquid='can', level=3)), (90, D(goggles=2, h=1, level=4)), (60, D(goggles=1, h=-1, level=4)), (100, D(eyes='happy', bubbles=5)), (90, D(eyes='happy', h=1, bubbles=7))]),
        shield=D(name='Crystal Growth', line='The flask turns blue, and one drop on the floor grows a wall of crystal. It stops the shot, then its tips fire back.', fx=shards(), path='fly', start=(74, 20), launch=640, hit=870, block=490, guard=64, total=1340, impact=burst(['sky', 'bar', 'white'], 'big', core='bar'), frames=[
            (60, D()), (70, D(hold=(0, 1, 0), liquid='bar', bubbles=1, look=1)), (70, D(dx=2, hold=(3, -2, 90), liquid='bar', look=1, feet=STEP)), (60, D(dx=2, hold=(3, -2, 90), liquid='bar', look=1, feet=STEP, drop=(47, 32, 'bar'))), (50, D(dx=2, hold=(2, -2, 45), liquid='bar', look=1, feet=STEP, wall=1)), (50, D(dx=1, hold=(1, 0, 0), liquid='bar', look=1, eyes='wide', wall=2)), (130, D(hold=(1, 0, 0), look=1, eyes='line', wall=3, feet=WIDE)),
            (70, D(dx=-1, hx=-2, c=1, eyes='shut', wall=3, feet=WIDE, clash=1)), (80, D(dx=-1, look=1, eyes='line', wall=3, feet=WIDE, clash=2)), (60, D(hx=2, eyes='line', look=1, wall=3, broken=1)), (170, D(hx=1, look=1, wall=3, broken=1)), (100, D(look=1, eyes='happy', wall=2, broken=1, bubbles=4)), (90, D(eyes='happy', wall=1, broken=1, bubbles=5)), (90, D(eyes='happy', h=1, bubbles=6)), (80, D(bubbles=8))])),
)
