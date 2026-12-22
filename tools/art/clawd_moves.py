# The 18 Clawd attacks. Each pose function repeats its sprite from draw.py, with extra settings for the moves;
# called with no settings it must match the approved still exactly (moves_build.py checks this).
# MOVES[type][slot] = name, frames [(ms, settings)], and the effect that crosses the gap:
#   fx: frames of the projectile, path: fly | ground | beam | swing, start: its centre when it leaves, launch/hit: ms.
#   back: ms when a thrown prop is home again, ret: its frames for the trip back. impact: frames at the target.
import math
from draw import note
from moves import Stage, Fx, burst
D = dict

# ---------------------------------------------------------------- Barista
MUG = [('white', (28, 22, 3, 1), (27, 22, 1, 9), (28, 30, 3, 1)), ('ink', (30, 23, 1, 7)), ('white', (31, 20, 7, 12)), ('brown', (32, 20, 5, 2)), ('green', (33, 25, 3, 3))]
def barista(dx=0, dy=0, bob=0, steam=0, mug=(0, 0), ang=0, eyes='happy', boil=0, pour=0, wall=0, wf=0, spray=0):
    s = Stage(dx, dy, bob); s.clawd(4, arms=((1, 26, 3, 4),)); s.eyes(eyes, dy=-2 if eyes == 'happy' else 0)
    s.part('green', (7, 13, 16, 4), (4, 16, 22, 2)); s.dot('white', (14, 14, 2, 2))
    s.dot('green', (7, 29, 16, 5), (10, 27, 10, 2))
    mx, my = mug
    if ang: s.place(MUG, (27.5, 27.5), (27.5 + mx, 27.5 + my), ang)
    else:
        s.part('white', (28 + mx, 22 + my, 3, 1), (27 + mx, 22 + my, 1, 9), (28 + mx, 30 + my, 3, 1)); s.part('white', (31 + mx, 20 + my, 7, 12))
        s.dot('brown', (32 + mx, 20 + my, 5, 2)); s.dot('green', (33 + mx, 25 + my, 3, 3))
    x = 26 if my < 0 else 24                                                            # always straight; when raised it starts further out, clear of the eye
    s.arm((x, 26 + my, 29 + mx - x, 3), join=((x - 1, 26 + my, 1, 3),))
    if boil:                                                                            # coffee domes over the rim, bubbles jump
        s.part('brown', (32 + mx, 19 + my - boil // 2, 5, 1 + boil // 2)); s.dot('tan', (33 + mx + boil % 2, 19 + my - boil // 2, 2, 1))
        for i in range(boil): s.dot('tan', (31 + mx + (i * 5 + boil * 3) % 8, 14 + my - (i * 3 + boil * 2) % 8, 2, 2))
        s.dot('steam', *[(30 + mx + (i * 4 + boil) % 10, 5 + my - (i * 3 + boil) % 6, 2, 2) for i in range(boil)])
    if spray: s.dot('tan', *[(37 + mx + i * 3, 33 + my - (2, 3, 2)[i], 2, 2) for i in range(3)])
    if pour:                                                                            # one thick stream from the rim down to the ground
        ys = [min(32 + my + (i * i) // 12, 38 - bob) for i in range(3 + 5 * pour)]
        s.dot('brown', *[(36 + mx + i, y, 1, min(6, 39 - bob - y)) for i, y in enumerate(ys)]); s.dot('tan', *[(36 + mx + i, y, 1, 1) for i, y in enumerate(ys)])
    s.loose()
    if steam is not None: s.dot('steam', *[(x + mx + dx + (y + steam) // 2 % 2, y + my, 1, 1) for x in (32, 35) for y in range(10 + (x == 35), 17)])
    if wall:                                                                            # puffs spread up and down from the mug's rim, and churn
        rows = sorted((16, 9, 23, 2, 30, 35)[:wall])
        for y in rows: i = y // 7; j = (0, 4, 2)[(i + wf) % 3]; s.dot('steam', (42 + j, y - 5, 11, 9), (40 + j, y - 3, 15, 5), (41 + j, y - 4, 13, 7))
        for y in rows: i = y // 7; j = (0, 4, 2)[(i + wf) % 3]; s.dot('white', (44 + j, y - 4, 5, 2), (42 + j, y - 2, 2, 2))
    return s
def blob():
    out = []
    for f in range(2):
        s = Fx(16, 12); s.part('brown', (6, 3, 7, 6), (5, 4, 9, 4)); s.dot('tan', (9, 4, 3, 1)); s.dot('brown', (2 + f, 4, 2, 2), (f, 7, 2, 1)); out.append(s.im)
    return out
def wave():
    out = []
    edge = ((2, 16, 21), (3, 14, 24), (4, 12, 26), (5, 11, 27), (6, 10, 27), (7, 9, 18), (8, 8, 16), (9, 7, 15), (10, 7, 14), (11, 6, 14), (12, 5, 14), (13, 5, 14), (14, 4, 15), (15, 4, 15), (16, 3, 16), (17, 2, 18), (18, 1, 20), (19, 1, 23), (20, 1, 26))
    for f in range(3):                                                                  # back slope, curling crest, hollow face
        s = Fx(31, 22); s.part('brown', *[(a, y, b - a, 1) for y, a, b in edge], (24, 7, 3, 2))
        s.dot('tan', (16, 2, 5, 1), (13, 4, 9 + f, 1), (9, 8 + f, 5, 1), (6, 13 + f, 6, 1), (4, 18, 9, 1)); s.dot('white', (21, 3, 3, 1), (24, 5, 2, 1)); s.dot('brown', (22 - f, 11 + f * 2, 2, 2), (28, 12 - f * 2, 2, 2)); out.append(s.im)
    return out
def puff():
    out = []
    for f in range(2):
        s = Fx(16, 12); s.dot('steam', (4, 2, 9, 8), (3, 3, 11, 6), (f, 5, 3, 2)); s.dot('white', (6, 3, 4, 2)); out.append(s.im)
    return out

# ---------------------------------------------------------------- Headphones
def headphones(dx=0, dy=0, bob=0, t=0, legs=(5, 3, 5, 5), press=False, eyes='shut', ring=0, rf=0, dust=0, dart=None, notes=True):
    s = Stage(dx, dy, bob); s.clawd(9, legs=legs, arms=() if press else ((5, 29, 4, 4),)); s.eyes(eyes)
    s.part('dark', (8, 15, 24, 2), (7, 16, 2, 5), (31, 16, 2, 5))
    s.part('purple', (5, 19, 4, 8)); s.part('purple', (31, 19, 4, 8))
    s.arm((31, 30, 5, 3), (33, 28, 3, 5), join=((30, 29, 1, 4),))
    if press: s.arm((4, 30, 5, 3), (4, 28, 3, 5), join=((9, 29, 1, 4),))
    s.loose()
    if notes:
        for x, k in ((3, t % 8), (32, (t + 4) % 8)): note(s, x + (k // 2 % 2), 8 - k)
    if dart: s.place(NOTE, (0, 0), dart)
    if ring:                                                                            # square barrier with cut corners; white glints march round it
        a, b, c = -4 - ring, 1 - ring, 43 + ring
        edge = [(a, y) for y in range(38, b + 5, -1)] + [(a + i, b + 5 - i) for i in range(6)] + [(x, b) for x in range(a + 6, c - 5)] + [(c - 5 + i, b + i) for i in range(6)] + [(c, y) for y in range(b + 6, 39)]
        for i, (x, y) in enumerate(edge): s.dot('white' if (i + rf * 5) % 20 < 4 else 'purple', (x, y, 2, 2 if y < 38 else 1))
    if dust:
        for x, k in ((3, -1), (36, 1)): s.dot('steam', (x + k * dust * 3, 37, 3, 2), (x + k * dust * 4, 34 - dust, 2, 2))
    return s
NOTE = [('purple', (4, 0, 2, 9), (6, 0, 4, 2), (8, 2, 2, 2), (0, 7, 6, 4))]
def dart():
    out = []
    for f in range(2):
        s = Fx(26, 14); s.place(NOTE, (0, 0), (13, 1 + f)); s.dot('white', (14, 9 + f, 2, 1)); s.dot('purple', (4 - f, 5, 7, 1), (2 + f, 9, 8, 1)); out.append(s.im)
    return out
def bass():
    out = []
    for f in range(3):
        s = Fx(28, 24)
        for i, h in enumerate((6, 11, 16, 21)):
            h -= (f + i) % 3 * 2; s.dot('purple', (1 + i * 7, 24 - h, 4, h)); s.dot('white', (1 + i * 7, 24 - h, 4, 2))
        out.append(s.im)
    return out
def pulse():
    out = []
    for f in range(2):
        s = Fx(14, 26)
        for x, h in ((9, 24), (4 - f, 14)): y = 13 - h // 2; s.dot('purple', (x + 1, y + 2, 2, h - 4), (x - 1, y, 2, 2), (x, y + 1, 2, 2), (x - 1, y + h - 2, 2, 2), (x, y + h - 3, 2, 2))
        out.append(s.im)
    return out

# ---------------------------------------------------------------- Detective
HAT = [('brown', (9, 8, 4, 2), (17, 8, 4, 2), (13, 9, 4, 1)), ('ink', (8, 10, 14, 1)), ('tan', (8, 11, 14, 2), (6, 13, 18, 3)), ('ink', (6, 16, 18, 1)), ('tan', (2, 17, 26, 1)),
       ('brown', *[(x, y, 2, 2 - (y == 15)) for r, y in enumerate((11, 13, 15)) for x in range(8 - 2 * (r == 1), 23 - (r == 0) * 2, 4)], (2, 18, 26, 1))]
def doff(dx=0, bob=0, eyes='open', hat=(15, 17, 0), arm='front', glass=True, swap=0, clash=0, spark=0):
    """Undercover: the glass goes to the back hand and the front hand uses the hat as a buckler. hat: brim centre and angle."""
    s = Stage(dx, 0, bob); s.clawd(4, arms=((1, 26, 3, 4),) if swap == 1 else ((26, 26, 3, 4),) if swap == 3 else ()); s.eyes(eyes)
    s.dot('cream', (4, 29, 22, 5)); s.dot('brown', (4, 31, 22, 1)); s.dot('gold', (14, 30, 2, 3))
    if swap:                                                                            # the glass is passed across the belly, below the eyes: 1 front hand, 2 both hands, 3 back hand
        gx = (20, 12, 4)[swap - 1]
        if swap == 2: s.arm((17, 29, 9, 4))
        s.part('brown', (gx, 30, 7, 2)); s.lens(gx + 6, 27); s.dot('white', (gx + 8, 29, 2, 1), (gx + 8, 30, 1, 1))
        if swap == 1: s.arm((21, 28, 5, 4))
        if swap == 2: s.arm((4, 29, 9, 4))
        if swap == 3: s.arm((1, 28, 6, 4))
    elif glass:
        s.part('brown', (-3, 22, 2, 2), (-2, 24, 2, 4)); s.lens(-8, 13); s.dot('white', (-6, 15, 2, 1), (-6, 16, 1, 1)); s.arm((-1, 26, 6, 4), join=((5, 26, 1, 4),))
    x, y, a = hat
    if arm == 'front': s.arm((26, 25, x - 27, 4), join=((25, 25, 1, 4),))               # hand inside the crown, so the hat covers it
    s.place(HAT, (15, 17.5), (x, y + .5), a)
    if arm == 'side': s.part('skin', (26, 26, 3, 4)); s.dot('skin', (25, 26, 1, 4))
    if arm == 'up': s.arm((26, 26, 4, 4), (28, y + 1, 3, 29 - y), join=((25, 26, 1, 4),))
    s.loose()
    if clash: s.part('white', (45, 19, 2, 8), (43, 22, 6, 2)); s.dot('gold', (48 + clash * 3, 16 - clash * 2, 2, 2), (50 + clash * 3, 23, 3, 1), (48 + clash * 3, 28 + clash * 2, 2, 2))
    if spark: s.dot('gold', (48, 20, 2, 8), (45, 23, 8, 2))
    return s
def detective(dx=0, dy=0, bob=0, eyes='open', lens=(0, 0), ang=0, glow=0, hat=0, sun=0, clash=0, tug=False, spark=0, doffed=None):
    """ang: turns the glass about the fist. The ring stays a clean circle and only its handle is turned. tug: back hand on the brim."""
    if doffed: return doff(**doffed)
    s = Stage(dx, dy, bob); s.clawd(4, arms=() if tug else ((1, 26, 3, 4),)); s.eyes(eyes)
    s.dot('cream', (4, 29, 22, 5)); s.dot('brown', (4, 31, 22, 1)); s.dot('gold', (14, 30, 2, 3))
    s.bob += hat
    if hat > 0:                                                                         # the head goes up inside the hat instead of sticking out beside it
        for x in range(0, 30):
            for y in range(18 - hat, 18): s.px[x + s.ox + s.dx, y + s.oy + s.dy + s.bob] = (0, 0, 0, 0)
    s.part('brown', (9, 8, 4, 2), (17, 8, 4, 2), (13, 9, 4, 1))
    s.part('tan', (8, 11, 14, 2), (6, 13, 18, 4)); s.part('tan', (2, 17, 26, 2))
    s.dot('brown', *[(x, y, 2, 2) for r, y in enumerate((11, 13, 15)) for x in range(8 - 2 * (r == 1), 23 - (r == 0) * 2, 4)], (2, 18, 26, 1))
    s.bob -= hat
    lx, ly = lens; a = math.radians(ang)
    if ang:
        s.place([('brown', (31, 21, 2, 7))], (32, 28), (32 + lx, 28 + ly), ang)
        gx, gy = round(27.5 + lx + 11 * math.sin(a)), round(23.5 + ly - 11 * math.cos(a))
    else: s.part('brown', (31 + lx, 22 + ly, 2, 2), (30 + lx, 24 + ly, 2, 4)); gx, gy = 29 + lx, 13 + ly
    s.lens(gx, gy)
    if glow: s.dot(('', 'yellow', 'white')[glow], (gx + 2, gy + 2, 5, 5))
    else: s.dot('white', (gx + 2, gy + 2, 2, 1), (gx + 2, gy + 3, 1, 1))
    if abs(ly) < 4: s.arm((25, 26 + ly, 6 + lx, 4), join=((24, 26 + ly, 1, 4),))
    else: s.arm((25, 26, 6 + lx, 4), (28 + lx, 26 + ly, 3, 4 - ly), join=((24, 26, 1, 4),))
    if tug: y = 18 + hat; s.arm((0, 26, 4, 4), (-1, min(y, 26), 4, max(4, 30 - y)), join=((4, 26, 1, 4),))
    s.loose()
    if sun:                                                                             # straight rays narrowing into the glass
        cx, top = gx + 4 + dx, gy - 3 + bob
        for i in range(-2, 3):
            for y in range(-24, top):
                if (y - sun * 4) % 10 < 7: s.dot('yellow' if i % 2 else 'gold', (round(cx + i * 6 * (top - y) / (top + 24)), y, 2 if i % 2 == 0 else 1, 1))
    if clash: s.part('white', (29, 23, 2, 8), (27, 26, 6, 2)); s.dot('gold', (32 + clash * 3, 21 - clash * 3, 2, 2), (34 + clash * 3, 26, 3, 1))
    if spark: s.dot('gold', (33, 11 - spark, 2, 6), (31, 13 - spark, 6, 2))
    return s
def glint():
    out = []
    for f in range(2):
        s = Fx(16, 22); s.dot('gold', (9, 2, 3, 18), (7, 1, 3, 2), (7, 19, 3, 2), (11, 5, 2, 12)); s.dot('white', (10, 6, 2, 10)); s.dot('gold', (2 + f, 7, 5, 1), (f, 14, 6, 1)); out.append(s.im)
    return out
def beam():
    out = []
    for f in range(2):
        s = Fx(8, 9); s.dot('orange', (0, 1, 8, 7), (f * 4, 0, 3, 9)); s.dot('yellow', (0, 2, 8, 5)); s.dot('white', (0, 3, 8, 3)); out.append(s.im)
    return out
def star(c='gold'):
    out = []
    for f in range(2):
        s = Fx(18, 13); r = 5 - f; s.dot(c, (11 - r, 5, 2 * r + 2, 3), (10, 6 - r, 3, 2 * r + 1), (9, 4, 5, 5)); s.dot('white', (10, 5, 3, 3)); s.dot(c, (1 + f, 6, 3, 1)); out.append(s.im)
    return out

# ---------------------------------------------------------------- Hard-hat
WRENCH = [('grey', (30, 13, 2, 3), (35, 14, 2, 2), (30, 16, 7, 3), (32, 19, 3, 3), (31, 22, 3, 4), (30, 26, 3, 6))]
def pull(s, y):
    """Chain from the very top of the scene to a red handle at y. The links travel with the handle, so there is never a gap."""
    s.dot('ink', (-2, -24, 4, y + 24)); s.dot('grey', *[(-1, j, 2, 1) for k in range(y - 3, -25, -4) for j in (k, k + 1) if j >= -24]); s.part('red', (-3, y, 6, 3))
def hardhat(dx=0, dy=0, bob=0, eyes='open', wrench=(0, 0), ang=0, held=True, chain=None, drop=None, wall=0, gap=False, clash=0, reach=0):
    s = Stage(dx, dy, bob); s.clawd(5, arms=() if chain is not None else ((2, 27, 3, 4),)); s.eyes(eyes)
    s.dot('orange', (5, 28, 22, 6)); s.dot('lime', (5, 30, 22, 2))
    s.part('yellow', (9, 11, 14, 3), (7, 13, 18, 4)); s.part('yellow', (4, 17, 24, 2)); s.dot('gold', (4, 18, 24, 1))
    s.part('yellow', (13, 9, 6, 8)); s.dot('yellow', (13, 17, 6, 1))
    wx, wy = wrench
    if held:
        if ang: s.place(WRENCH, (31.5, 28), (31.5 + wx, 28 + wy), ang)
        else: s.part('grey', *[(x + wx, y + wy, w, h) for x, y, w, h in WRENCH[0][1:]])
    if abs(wy) < 4: s.arm((27, 26 + wy, 5 + wx + reach, 4), join=((26, 26 + wy, 1, 4),))
    else: s.arm((27, 26, 5 + wx, 4), (28 + wx, 26 + wy, 4, 4 - wy), join=((26, 26, 1, 4),))
    if chain is not None:                                                               # pull chain from the top of the scene, back hand on its ring
        y = 19 + chain * 2 // 3; s.bob = 0; pull(s, y); s.bob = bob
        s.arm((-2, 26, 6, 4), (-2, y + 2 - bob, 4, 28 - y + bob), join=((4, 26, 1, 4),))
    s.loose()
    if drop is not None: pull(s, drop)
    for r in range(wall):                                                               # brick courses, staggered like real ones
        y = 35 - r * 6
        for x, w in (((41, 6), (48, 6)) if r % 2 else ((41, 3), (45, 9))):
            if gap and r == 2 and w == 9: continue                                          # only the knocked brick is missing
            s.part('shade', (x, y, w, 4)); s.dot('skin', (x, y, w, 1))
    if clash: s.part('white', (55, 18, 2, 8), (53, 21, 7, 2)); s.dot('steam', (58 + clash * 2, 14 - clash, 2, 2), (59 + clash * 2, 28 + clash, 2, 2))
    return s
def spin():
    out = []
    for f in range(4): s = Fx(26, 26); s.place(WRENCH, (32.5, 22.5), (13, 13), 90 * f + 45 * 0); out.append(s.im)
    return out
def ball():
    s = Fx(18, 18); s.part('dark', (4, 1, 10, 16), (2, 2, 14, 14), (1, 4, 16, 10), round=True); s.dot('grey', (5, 4, 4, 2), (4, 6, 2, 3)); return [s.im]
def brick():
    out = []
    for f in range(4): s = Fx(16, 16); s.place([('shade', (0, 0, 9, 5)), ('skin', (0, 0, 9, 1))], (4.5, 2.5), (8, 8), 90 * f); out.append(s.im)
    return out

# ---------------------------------------------------------------- Rocket
def rkt(flame=0, big=0):
    n = (4, 2, 3)[flame] + big
    return [('orange', (0, 29, 5, 5), (1, 34, 3, n)), ('yellow', (1, 29, 3, 4), (2, 33, 1, n - 1)), ('ink', (0, 28, 5, 1)), ('white', (0, 7, 5, 3), (1, 4, 3, 3)), ('ink', (0, 10, 5, 1)), ('red', (0, 11, 5, 17)), ('dark', (0, 26, 5, 2))]
def rocket(dx=0, dy=0, bob=0, y=11, flame=0, big=0, legs=(5, 3, 3, 5), eyes='open', look=0, rk='on', wall=0, clash=0, puffs=0, grip=False):
    """y: 11 hovers, 19 stands. rk: on, off, or a list of (x, y, angle) rocket centres. big: extra flame length."""
    s = Stage(dx, dy); n = (4, 2, 3)[flame]
    if rk == 'on':
        o = y - 11; s.bob = o if o < 5 else 0
        for x in (2, 33):
            s.part('orange', (x, 29, 5, 5), (x + 1, 34, 3, n)); s.dot('yellow', (x + 1, 29, 3, 4), (x + 2, 33, 1, n - 1))
            s.part('white', (x, 7, 5, 3), (x + 1, 4, 3, 3)); s.part('red', (x, 11, 5, 17)); s.dot('dark', (x, 26, 5, 2))
        s.bob = 0
    front = []
    if isinstance(rk, list):
        for x, yy, a in rk: s.place(rkt(flame, big), (2.5, 19), (x, yy), a)
    s.bob = bob
    s.clawd(9, y, legs=legs, arms=((6, y + 9, 3, 4), (31, y + 9, 3, 4)) if rk == 'off' or isinstance(rk, list) else ()); s.dot('dark', (9, y + 4, 22, 2))
    for x in (11, 23):
        s.dot('dark', (x, y + 1, 6, 7)); s.dot('sky', (x + 1, y + 2, 4, 5))
        s.dot('ink', (x + 2 + look, y + 3, 2, 3) if eyes == 'open' else (x + 1, y + 5, 4, 1))
    if rk == 'on':
        s.arm((5, y + 11, 5, 4), join=((10, y + 11, 1, 4),)); s.arm((30, y + 11, 5, 4), join=((29, y + 11, 1, 4),))
    if grip: s.arm((31, y + 1, 7, 4), join=((30, y + 1, 1, 4),))                            # forearm clamped between the two rockets
    s.loose()
    if puffs: s.dot('steam', *[(x + k * puffs * 3, y, w, w) for x, k in ((2, -1), (35, 1)) for y, w in ((36, 3), (33 - puffs, 2))])
    if wall:
        for i in range(5):
            h = (24, 33, 38, 31, 22)[(i + wall) % 5] if 0 < i < 4 else (15, 20, 12)[(i + wall) % 3]
            s.dot('orange', (57 + i * 4, 39 - h, 4, h))
            if 0 < i < 4: s.dot('yellow', (58 + i * 4, 39 - h * 2 // 3, 3, h * 2 // 3)); s.dot('white', (58 + i * 4 + i % 2, 39 - h // 3, 2, h // 3))
    if clash: s.part('white', (76, 18, 2, 8), (74, 21, 5, 2))
    return s
def ram():
    out = []
    for f in range(2):
        s = Fx(18, 30)
        for x, h, c in ((13, 28, 'orange'), (9, 20, 'yellow'), (4 - f, 12, 'orange')): y = 15 - h // 2; s.dot(c, (x, y + 3, 3, h - 6), (x - 2, y + 1, 3, 3), (x - 2, y + h - 4, 3, 3), (x - 3, y, 2, 1), (x - 3, y + h - 1, 2, 1))
        out.append(s.im)
    return out
def single(back=False):
    out = []
    for f in range(3): s = Fx(46, 10); s.place(rkt(f, 6), (2.5, 19), (27, 5), 90); out.append(s.im.transpose(0) if back else s.im)
    return out
def smoke():
    """One puff of trail, by age."""
    out = []
    for c, r in (('yellow', 2), ('orange', 3), ('steam', 4), ('steam', 3), ('steam', 1)):
        s = Fx(10, 10); s.dot(c, (5 - r, 5 - r + 1, 2 * r, 2 * r - 2 or 1), (5 - r + 1, 5 - r, 2 * r - 2 or 1, 2 * r)); out.append(s.im)
    return out
def slam():
    """The second, heavy hit: flash, a ring that spreads, then smoke rolling along the ground. The ground is row 43."""
    out = []
    def ring(s, r, w, c):
        s.dot(c, *[(x, y, 1, 1) for x in range(80) for y in range(44) if (r - w) ** 2 <= (x - 39.5) ** 2 + (y - 27.5) ** 2 < r * r])
    def puffs(s, n, r, d):
        for i in range(n):
            x = 40 + round((i - (n - 1) / 2) * d); r_, r = r, max(1, r + (1, -1, 0)[i % 3]); y = 43 - r - (i % 2) * 2; s.dot('steam', (x - r, y - r + 1, 2 * r, 2 * r - 1), (x - r + 1, y - r, 2 * r - 2, 2 * r + 1)); s.dot('white', (x - r + 1, y - r + 1, r, 1)); r = r_
    for f in range(8):
        s = Fx(80, 56)
        if f == 0: ring(s, 11, 11, 'orange'); ring(s, 8, 8, 'yellow'); s.dot('white', (35, 22, 10, 12), (24, 26, 32, 3), (38, 12, 3, 31))
        if f == 1: ring(s, 17, 17, 'orange'); ring(s, 13, 13, 'yellow'); ring(s, 8, 8, 'white')
        if f == 2: ring(s, 22, 5, 'orange'); ring(s, 15, 5, 'yellow'); puffs(s, 4, 4, 9)
        if f == 3: ring(s, 26, 3, 'orange'); puffs(s, 6, 5, 9)
        if f == 4: puffs(s, 6, 5, 12)
        if f == 5: puffs(s, 6, 4, 13)
        if f == 6: puffs(s, 6, 3, 14)
        if f == 7: puffs(s, 6, 2, 14)
        if 1 <= f <= 4: z = 3 - f // 3; s.dot('red', *[(round(40 + a * (6 + f * 6)), round(24 - b * f * 5 + f * f), z, z) for a, b in ((-1, .8), (1, .8), (-1.2, .1), (1.2, .2))])
        out.append(s.im)
    return out
def fireball():
    out = []
    for f in range(2): s = Fx(20, 14); s.dot('orange', (8, 2, 9, 10), (7, 3, 11, 8), (3 + f, 4, 5, 2), (1 + f, 8, 6, 2)); s.dot('yellow', (10, 4, 6, 6)); s.dot('white', (12, 5, 3, 4)); out.append(s.im)
    return out

# ---------------------------------------------------------------- Scholar
CLOSED = [('red', (0, 0, 18, 13)), ('white', (1, 10, 17, 2)), ('steam', (2, 11, 16, 1)), ('gold', (3, 2, 12, 1), (3, 7, 12, 1), (7, 4, 4, 2))]
PAGE = [('white', (0, 0, 9, 9)), ('steam', (1, 2, 6, 1), (1, 4, 6, 1), (1, 6, 6, 1))]
def scholar(dx=0, bob=0, look=-1, eyes='open', book='open', at=(0, 0), ang=0, scale=1, flip=0, arms='book', sway=0, clash=0, glow=0, swipe=0):
    s = Stage(dx, 0, bob); s.clawd(9)
    for x in (10, 23): s.dot('gold', (x, 20, 7, 8)); s.dot('skin', (x + 1, 21, 5, 6))
    s.dot('gold', (17, 23, 6, 1)); s.eyes(eyes, look if eyes == 'open' else 0)
    s.part('navy', (10, 15, 20, 3)); s.part('navy', (5, 12, 30, 2))
    s.part('gold', (32 + sway, 19, 3, 4)); s.dot('gold', (33, 13, 1, 6))
    if book == 'open':
        s.bob = 0
        s.part('red', (7, 30, 26, 6))
        top = lambda d: 31 if d == 0 else 30 if d == 1 or d > 8 else 29
        s.part('white', *[(x, top(d), 1, 34 - top(d)) for d in range(11) for x in (18 - d, 21 + d)], (19, 32, 2, 2))
        s.dot('red', (7, 35, 26, 1)); s.dot('steam', (19, 32, 2, 2), *[(x, y, w, 1) for x in (10, 23) for y, w in ((30, 7), (32, 5))])
        if flip == 1: s.part('white', *[(21 + i, 28 - i // 2, 1, 6) for i in range(8)])
        if flip == 2: s.part('white', (19, 24, 2, 9))
        if flip == 3: s.part('white', *[(18 - i, 28 - i // 2, 1, 6) for i in range(8)])
    if arms == 'up':
        s.arm((5, 25, 4, 4), (5, 17, 3, 12), join=((9, 25, 1, 4),)); s.arm((31, 25, 4, 4), (32, 17, 3, 12), join=((30, 25, 1, 4),))
    if book == 'closed': s.place(CLOSED, (9, 6.5), at, ang, scale=scale)
    if arms == 'book': s.arm((5, 31, 3, 4)); s.arm((32, 31, 3, 4))
    if arms == 'flick': s.arm((5, 31, 3, 4)); s.arm((31, 27, 9, 4), join=((30, 27, 1, 4),))
    if arms == 'cock': s.arm((5, 31, 3, 4)); s.place(PAGE, (4.5, 8), (39, 18), 0); s.arm((31, 27, 9, 4), (37, 17, 3, 11), join=((30, 27, 1, 4),))      # page held up and back
    if arms == 'whip': s.arm((5, 31, 3, 4)); s.place(PAGE, (4.5, 9), (41, 24), 90); s.arm((31, 25, 9, 4), join=((30, 25, 1, 4),))                      # snapping forward
    if arms == 'through': s.arm((5, 31, 3, 4)); s.arm((31, 28, 8, 4), join=((30, 28, 1, 4),))                                                          # arm carries on down
    if arms == 'grab': s.arm((5, 31, 3, 4)); s.place(PAGE, (4.5, 8), (32, 28), 0); s.arm((31, 27, 4, 4), join=((30, 27, 1, 4),))
    if arms == 'low': s.arm((8, 31, 4, 4)); s.arm((28, 31, 4, 4))
    if arms == 'front': s.part('skin', (6, 28, 3, 4)); s.dot('skin', (9, 28, 1, 4)); s.arm((31, 27, 5, 4), join=((30, 27, 1, 4),))
    if arms == 'out': s.arm((6, 28, 3, 4), join=((9, 28, 1, 4),)); s.arm((31, 25, 7, 4), join=((30, 25, 1, 4),))
    s.loose()
    if swipe: s.dot('steam', *[(46, 8, 3, 2), (49, 10, 2, 2), (51, 12, 2, 3), (52, 15, 2, 4)][swipe - 1:])                        # the arc the hand just travelled
    if book == 'shield':                                                                # cover facing the opponent, seen at a slight angle
        s.part('red', (37, 10, 13, 28)); s.dot('white', (37, 11, 3, 26)); s.dot('steam', (38, 11, 1, 26)); s.dot('gold', (42, 13, 6, 1), (42, 34, 6, 1), (42, 13, 1, 22), (47, 13, 1, 22), (44, 21, 2, 6))
    if book == 'ajar':
        s.part('red', (36, 10, 3, 28), (50, 10, 3, 28)); s.part('white', (39, 11, 5, 26), (45, 11, 5, 26)); s.dot('steam', *[(x, y, 3, 1) for x in (40, 46) for y in range(14, 35, 4)])
        if glow: s.dot('gold', (43, 19, 3, 11), (39, 23, 11, 3)); s.dot('white', (43, 23, 3, 3))
    if clash: s.part('white', (52, 18, 2, 9), (50, 21, 7, 3)); s.dot('gold', (56 + clash, 14 - clash, 2, 2), (56 + clash, 29 + clash, 2, 2))
    return s
def paper():
    """The page tumbles: face, edge, back, edge. Clean angles only, so the paper never looks ragged."""
    out = []
    for f in range(4):
        s = Fx(22, 14)
        if f % 2: s.part('white', (9, 6, 10, 2)); s.dot('steam', (2, 5, 4, 1), (4, 9, 3, 1))
        else: s.part('white', (9, 2, 9, 9)); s.dot('steam', *[(10, y, (6, 7)[f // 2], 1) for y in ((4, 6, 8), (3, 5, 7, 9))[f // 2]], (3, 4, 4, 1), (1, 8, 5, 1))
        out.append(s.im)
    return out
def tome():
    out = []
    for f in range(4): s = Fx(36, 36); s.place(CLOSED, (9, 6.5), (18, 18), 90 * f, scale=4 / 3); out.append(s.im)
    return out
def small():
    out = []
    for f in range(4): s = Fx(26, 26); s.place(CLOSED, (9, 6.5), (13, 13), -90 * f); out.append(s.im)
    return out

STILL = dict(barista=barista, headphones=headphones, detective=detective, hardhat=hardhat, rocket=rocket, scholar=scholar)
W1 = (5, 5, 5, 5)
MOVES = dict(
    barista=dict(
        quick=D(name='Espresso Shot', line='Flicks the mug and one hot blob of coffee flies out.', fx=blob(), path='fly', start=(52, 24), launch=400, hit=730, arc=5, impact=burst(['brown', 'tan'], 'drop', drop=2), frames=[
            (60, D()), (90, D(bob=1, steam=1, mug=(0, 1))), (150, D(dx=-3, bob=2, steam=2, mug=(0, 2), eyes='squint')), (50, D(dx=2, bob=1, steam=None, mug=(2, -2), eyes='open')),
            (50, D(dx=8, steam=None, mug=(4, -3), ang=45, eyes='open', spray=0)), (60, D(dx=10, steam=None, mug=(4, -5), ang=90, eyes='open', spray=1)), (150, D(dx=10, bob=1, steam=None, mug=(4, -4), ang=90, eyes='open')),
            (120, D(dx=8, bob=1, steam=None, mug=(3, -3), ang=45)), (110, D(dx=4, steam=None, mug=(1, -1))), (100, D(dx=2, bob=1, steam=1)), (100, D(dx=1, steam=2)), (100, D(steam=3))]),
        power=D(name='Boil Over', line='The mug shakes and boils, then he heaves out a wave of coffee.', fx=wave(), path='ground', start=(62, 28), launch=740, hit=990, impact=burst(['brown', 'tan', 'brown', 'steam'], 'big', size=48, n=14, drop=3), frames=[
            (60, D()), (70, D(steam=1, mug=(1, 0), eyes='open')), (70, D(steam=2, mug=(0, 0), boil=1, eyes='open')), (70, D(bob=1, steam=None, mug=(1, 0), boil=2, eyes='open')), (70, D(steam=None, boil=3, eyes='open')),
            (60, D(bob=1, steam=None, mug=(1, 0), boil=4, eyes='squint')), (110, D(dx=-4, bob=2, steam=None, mug=(-1, 1), boil=5, eyes='squint')), (60, D(dx=2, steam=None, mug=(3, -4), eyes='open')),
            (70, D(dx=10, steam=None, mug=(5, -5), ang=45, eyes='open')), (100, D(dx=12, bob=1, steam=None, mug=(5, -5), ang=90, eyes='open', pour=2)), (110, D(dx=12, bob=2, steam=None, mug=(5, -5), ang=90, eyes='open', pour=3)),
            (110, D(dx=12, bob=1, steam=None, mug=(5, -5), ang=90, eyes='open', pour=1)), (130, D(dx=11, bob=1, steam=None, mug=(5, -4), ang=90)), (110, D(dx=8, steam=None, mug=(3, -3), ang=45)), (110, D(dx=5, steam=None, mug=(1, -1))),
            (120, D(dx=2, bob=1, steam=1)), (120, D(dx=1, steam=2))]),
        shield=D(name='Steam Screen', line='Steam billows into a wall, then one puff shoots back.', fx=puff(), path='fly', start=(56, 22), launch=510, hit=755, block=380, guard=56, impact=burst(['steam', 'white'], 'square'), frames=[
            (50, D()), (60, D(bob=1, steam=1, mug=(0, 1))), (60, D(bob=1, steam=2, mug=(1, 0), wall=2, eyes='open')), (60, D(steam=3, mug=(1, 0), wall=4, wf=1, eyes='open')), (70, D(bob=1, steam=0, mug=(1, 0), wall=6, wf=2)),
            (80, D(bob=1, steam=1, mug=(1, 0), wall=6, wf=0)), (80, D(dx=-2, bob=2, steam=2, mug=(1, 0), wall=6, wf=1, eyes='shut')), (50, D(dx=-1, bob=1, steam=3, mug=(1, 0), wall=6, wf=2)), (100, D(dx=3, steam=0, mug=(2, 0), wall=5, wf=0, eyes='open')),
            (100, D(dx=2, steam=1, mug=(1, 0), wall=4, wf=1)), (100, D(steam=2, wall=3, wf=2)), (100, D(bob=1, steam=3, wall=2, wf=0)), (90, D(bob=1, steam=0, wall=1, wf=1)), (90, D(steam=1)), (90, D(steam=2))])),
    headphones=dict(
        quick=D(name='Sharp Note', line='Nods hard and a music note shoots off like a dart.', fx=dart(), path='fly', start=(50, 18), launch=390, hit=730, impact=burst(['purple', 'white'], 'note'), frames=[
            (60, D()), (90, D(bob=1, t=1)), (120, D(dx=-3, bob=2, t=2, dart=(31, 2), notes=False)), (70, D(dx=-4, bob=0, dart=(34, 4), notes=False)), (50, D(dx=4, bob=2, legs=W1, dart=(42, 7), notes=False)),
            (160, D(dx=8, bob=3, legs=W1, notes=False)), (110, D(dx=7, bob=2, legs=W1, notes=False)), (110, D(dx=4, bob=1, legs=W1, t=5)), (120, D(dx=2, bob=2, legs=W1, t=6)), (130, D(dx=1, bob=1, t=7)), (120, D(t=7))]),
        power=D(name='Bass Drop', line='Hops up, lands on all four legs, and square shockwaves roll out.', fx=bass(), path='ground', start=(50, 27), launch=640, hit=990, impact=burst(['purple', 'white', 'purple'], 'big', size=48, n=14), frames=[
            (60, D()), (80, D(bob=1, t=1)), (80, D(bob=2, legs=W1, t=2)), (110, D(bob=3, legs=W1, t=3)), (50, D(dy=-6, legs=W1, notes=False)), (60, D(dy=-12, legs=(4, 3, 3, 4), notes=False)), (110, D(dy=-15, legs=(3, 3, 3, 3), notes=False)),
            (50, D(dy=-10, legs=W1, notes=False)), (40, D(bob=1, legs=W1, notes=False)), (90, D(bob=3, legs=W1, dust=1, notes=False)), (90, D(bob=3, legs=W1, dust=2, notes=False)), (90, D(bob=2, legs=W1, dust=3, notes=False)), (130, D(bob=3, legs=W1, notes=False)),
            (130, D(bob=2, legs=W1, notes=False)), (130, D(bob=1, legs=W1, t=5)), (130, D(bob=2, legs=W1, t=6)), (120, D(bob=1, t=7))]),
        shield=D(name='Noise Cancelling', line='Presses both cups, a barrier goes up, then one pulse goes out.', fx=pulse(), path='fly', start=(52, 22), launch=510, hit=755, block=380, guard=46, impact=burst(['purple', 'white'], 'line'), frames=[
            (50, D()), (60, D(bob=1, t=1)), (60, D(bob=1, legs=W1, press=True, notes=False, ring=0)), (60, D(bob=2, legs=W1, press=True, notes=False, ring=1)), (70, D(bob=1, legs=W1, press=True, notes=False, ring=3, rf=1)),
            (80, D(bob=1, legs=W1, press=True, notes=False, ring=3, rf=2)), (80, D(bob=2, legs=W1, press=True, notes=False, ring=1, rf=3)), (50, D(bob=1, legs=W1, press=True, notes=False, ring=2, rf=1)), (90, D(legs=W1, press=True, notes=False, ring=4, rf=2)),
            (90, D(legs=W1, press=True, notes=False, ring=3, rf=0)), (90, D(bob=1, legs=W1, press=True, notes=False, ring=2, rf=1)), (90, D(bob=1, legs=W1, press=True, notes=False)), (110, D(bob=2, legs=W1, t=6)), (100, D(bob=1, t=7)), (100, D(t=7))])),
    detective=dict(
        quick=D(name='Close Inspection', line='Lunges and jabs with the magnifying glass.', fx=glint(), path='fly', start=(72, 25), launch=430, hit=730, impact=burst(['gold', 'white'], 'line', core='gold'), frames=[
            (60, D()), (100, D(dx=-2, bob=1)), (170, D(dx=-6, bob=2, lens=(-1, 0), eyes='squint')), (50, D(dx=6, bob=1, lens=(1, -1), ang=45, eyes='squint')), (50, D(dx=18, bob=2, lens=(2, -2), ang=90, eyes='squint')),
            (170, D(dx=28, bob=2, lens=(2, -2), ang=90, eyes='open')), (110, D(dx=25, bob=2, lens=(2, -2), ang=90)), (100, D(dx=14, bob=1, lens=(1, -1), ang=45)), (90, D(dx=8, lens=(0, 0))), (80, D(dx=3, bob=1)), (80, D(dx=1, bob=1)), (80, D(eyes='shut'))]),
        power=D(name='Burning Clue', line='Sunlight gathers in the raised glass and a hot beam fires.', fx=beam(), path='beam', start=(53, 25), launch=760, hit=990, stop=1200, impact=burst(['orange', 'yellow', 'red'], 'square', core='orange', size=48, n=14), frames=[
            (60, D()), (80, D(bob=1)), (70, D(lens=(3, -6))), (80, D(lens=(3, -8), sun=1)), (90, D(lens=(3, -8), sun=2, glow=1)), (90, D(bob=1, lens=(3, -8), sun=1, glow=1)), (90, D(bob=1, lens=(3, -8), sun=2, glow=2, eyes='squint')),
            (100, D(dx=-3, bob=2, lens=(0, 0), glow=2, eyes='squint')), (100, D(dx=2, bob=1, lens=(2, -2), glow=2, ang=45, eyes='squint')), (110, D(dx=4, bob=1, lens=(2, -3), glow=2, ang=90, eyes='squint')), (110, D(dx=3, bob=1, lens=(2, -3), glow=1, ang=90, eyes='squint')),
            (110, D(dx=2, bob=1, lens=(2, -3), glow=2, ang=90, eyes='squint')), (110, D(dx=1, bob=1, lens=(2, -3), glow=1, ang=90, eyes='squint')), (110, D(dx=1, lens=(1, -2), ang=45)), (80, D(lens=(0, -1))), (80, D(bob=1)), (80, D(eyes='shut'))]),
        shield=D(name='Undercover', line='Takes off his hat and tilts it to block, flicks a spark back, then puts it on again.', fx=star(), path='fly', start=(56, 24), launch=670, hit=915, block=540, total=1440, guard=44, impact=burst(['gold', 'white'], 'star'), frames=[
            (50, D()), (60, D(doffed=D(bob=0, arm='', swap=1))), (60, D(doffed=D(bob=1, arm='', swap=2))), (60, D(doffed=D(bob=0, arm='', swap=3))), (60, D(doffed=D(bob=1, arm='up'))), (60, D(doffed=D(hat=(20, 11, 20), arm='up'))), (60, D(doffed=D(bob=1, hat=(30, 17, 60), eyes='squint'))), (130, D(doffed=D(bob=1, hat=(32, 23, 90), eyes='squint'))),
            (60, D(doffed=D(dx=-3, bob=2, hat=(32, 22, 90), eyes='shut', clash=1))), (70, D(doffed=D(dx=-2, bob=1, hat=(32, 23, 90), eyes='squint', clash=2))), (110, D(doffed=D(dx=5, hat=(33, 23, 90), spark=1))), (135, D(doffed=D(dx=3, hat=(32, 23, 90)))), (75, D(doffed=D(bob=1, hat=(30, 17, 60)))),
            (75, D(doffed=D(hat=(20, 10, 20), arm='up'))), (75, D(doffed=D(bob=1, arm='up'))), (70, D(doffed=D(bob=0, arm='', swap=3))), (70, D(doffed=D(bob=1, arm='', swap=2))), (70, D(doffed=D(bob=0, arm='', swap=1))), (60, D(bob=1))])),
    hardhat=dict(
        quick=D(name='Wrench Toss', line='Throws the wrench like a boomerang and catches it.', fx=spin(), path='fly', start=(48, 18), launch=370, hit=640, back=940, home=(34, 22), arc=6, loop=-6, impact=burst(['grey', 'white'], 'line'), frames=[
            (60, D()), (90, D(bob=1, wrench=(0, 1))), (130, D(dx=-4, bob=2, wrench=(3, -8), eyes='squint')), (50, D(dx=2, bob=1, wrench=(3, -8), ang=45)), (40, D(dx=6, bob=1, wrench=(2, -3), ang=90)),
            (130, D(dx=8, bob=1, held=False, reach=2)), (130, D(dx=6, held=False, reach=1)), (150, D(dx=2, held=False, reach=2)), (160, D(held=False, reach=2)), (80, D(dx=-3, bob=2, wrench=(0, 0), ang=0)), (60, D(dx=-1, bob=1)), (60, D(bob=1))]),
        power=D(name='Wrecking Ball', line='Tugs a chain and a heavy ball swings through.', fx=ball(), path='swing', start=(24, -30), launch=550, hit=990, impact=burst(['grey', 'gold', 'dark', 'white'], 'big', size=48, n=14, drop=1), frames=[
            (60, D()), (45, D(bob=1, drop=-13)), (45, D(bob=1, drop=3)), (100, D(drop=17)), (110, D(chain=-3, eyes='squint')), (90, D(bob=1, chain=0, eyes='squint')), (100, D(bob=2, chain=4, eyes='squint')), (110, D(bob=3, chain=5, eyes='squint')), (110, D(bob=2, chain=3)), (110, D(bob=1, chain=0)), (110, D(chain=-3)),
            (120, D(bob=1, chain=-3, eyes='happy')), (60, D(drop=12, eyes='happy')), (60, D(drop=-4, eyes='happy')), (60, D(bob=1, drop=-17, eyes='happy')), (120, D(bob=1, eyes='happy')), (110, D(eyes='happy')), (110, D(bob=1))]),
        shield=D(name='Brick Up', line='A brick wall stacks up, then he knocks one brick loose.', fx=brick(), path='fly', start=(56, 24), launch=510, hit=755, block=380, guard=56, arc=3, impact=burst(['shade', 'skin'], 'big'), frames=[
            (50, D()), (50, D(bob=1, wall=1)), (50, D(wall=2)), (50, D(bob=1, wall=3)), (50, D(wall=4)), (130, D(bob=1, wall=5)), (50, D(bob=2, wall=5, eyes='shut', clash=1)), (40, D(dx=-3, bob=1, wall=5, clash=2)), (40, D(dx=-3, bob=1, wall=5, wrench=(0, -3), eyes='squint')),
            (110, D(dx=2, bob=1, wall=5, gap=True, wrench=(-1, -2), ang=90)), (100, D(dx=1, wall=5, gap=True, wrench=(0, -1))), (100, D(wall=4, gap=True)), (90, D(bob=1, wall=2)), (90, D(wall=1)), (90, D(bob=1)), (90, D())])),
    rocket=dict(
        quick=D(name='Booster Bump', line='A burst of flame shoves him into a shoulder charge.', fx=ram(), path='fly', start=(78, 20), launch=440, hit=730, impact=burst(['orange', 'yellow'], 'square', core='orange'), frames=[
            (60, D()), (80, D(dx=-3, flame=1)), (150, D(dx=-7, dy=2, flame=2, look=1, legs=(3, 5, 5, 3))), (50, D(dx=4, flame=0, big=2, look=1, rk=[(3, 20, 45), (34, 20, 45)], legs=(3, 3, 3, 3))), (50, D(dx=20, flame=1, big=5, look=1, rk=[(3, 20, 45), (34, 20, 45)], legs=(3, 3, 3, 3))), (50, D(dx=28, flame=0, big=5, look=1, rk=[(3, 20, 45), (34, 20, 45)], legs=(3, 3, 3, 3))),
            (110, D(dx=30, flame=1, big=1, look=1, rk=[(3, 20, 45), (34, 20, 45)], eyes='shut')), (110, D(dx=27, dy=1, flame=2)), (110, D(dx=22, dy=1, flame=0, legs=(4, 4, 4, 4))), (100, D(dx=14, flame=1, legs=(3, 5, 5, 3))), (90, D(dx=7, flame=2, legs=(4, 4, 4, 4))), (90, D(dx=3, flame=1)), (90, D(dx=1, flame=2))]),
        power=D(name='Twin Launch', line='Both rockets blast off and hit one after the other; the second one slams.', fx=single(), ret=single(True), trail=smoke(), path='shots', start=(24, -5), launch=560, hit=860, back=1480, total=1900,
            shots=[D(start=(24, -5), launch=560, hit=860, back=1400, home=(36, -3), end=20, loop=12, push=5, shake=1), D(start=(16, -14), launch=720, hit=1020, back=1480, home=(9, -3), end=24, loop=6, push=11, shake=3)],
            impact=burst(['orange', 'yellow', 'red'], 'big', core='yellow', size=48, n=16), impact2=slam(), frames=[
            (60, D()), (80, D(flame=1, dy=2, eyes='shut')), (100, D(flame=2, dy=2, look=1)), (90, D(y=15, flame=0, big=2, legs=W1, rk=[(4.5, 12, 0), (35.5, 12, 0)])), (80, D(y=19, legs=W1, flame=1, big=6, rk=[(4.5, 3, 0), (35.5, 3, 0)], puffs=1)), (80, D(y=19, legs=W1, flame=2, big=4, rk=[(8.5, -4, 45), (36.5, -2, 45)], puffs=2)),
            (70, D(y=19, legs=W1, flame=0, rk=[(16, -14, 90), (24, -5, 90)], puffs=3)), (80, D(dx=-2, y=19, legs=W1, bob=1, flame=1, rk=[(16, -14, 90)], look=1)), (80, D(dx=-2, y=19, legs=W1, bob=1, flame=0, big=2, rk=[(16, -14, 90)], look=1)), (140, D(dx=-3, y=19, legs=W1, bob=2, rk='off', look=1)),
            (160, D(dx=-2, y=19, legs=W1, bob=1, rk='off', look=1)), (150, D(y=19, legs=W1, bob=1, rk='off', eyes='shut')), (120, D(y=19, legs=W1, rk='off', look=1)), (110, D(y=19, legs=W1, bob=1, rk='off', look=1)),
            (80, D(y=19, legs=W1, flame=1, rk=[(36.5, -3, -45)])), (80, D(y=19, legs=W1, flame=2, rk=[(8.5, -3, -45), (36.5, 3, 0)])), (70, D(y=19, legs=W1, flame=0, rk=[(4.5, 5, 0), (35.5, 8, 0)])), (60, D(y=15, flame=1, legs=W1, rk=[(4.5, 14, 0), (35.5, 14, 0)])), (70, D(dy=2, flame=1)), (70, D(dy=1, flame=2))]),
        shield=D(name='Retro Burn', line='Turns the rockets so their exhaust makes a wall of flame.', fx=fireball(), path='fly', start=(72, 22), launch=510, hit=755, block=380, guard=76, impact=burst(['orange', 'yellow'], 'drop', core='orange'), frames=[
            (50, D()), (60, D(y=15, legs=(5, 5, 5, 5), flame=1, rk=[(4.5, 21, 0), (35.5, 21, 0)])), (60, D(y=19, legs=W1, flame=2, rk=[(10, 4, -45), (38, 19, -45)])), (60, D(y=19, legs=W1, flame=0, grip=True, rk=[(39, 17, -90), (39, 27, -90)], look=1)), (70, D(y=19, legs=W1, flame=1, grip=True, rk=[(39, 17, -90), (39, 27, -90)], wall=1, look=1)),
            (80, D(y=19, legs=W1, flame=2, grip=True, rk=[(39, 17, -90), (39, 27, -90)], wall=2, look=1)), (70, D(dx=-3, y=19, legs=W1, flame=0, grip=True, rk=[(39, 17, -90), (39, 27, -90)], wall=3, eyes='shut', clash=1)), (60, D(dx=-2, y=19, legs=W1, flame=1, grip=True, rk=[(39, 17, -90), (39, 27, -90)], wall=4, look=1)),
            (110, D(y=19, legs=W1, flame=0, grip=True, rk=[(39, 17, -90), (39, 27, -90)], wall=5, look=1)), (100, D(y=19, legs=W1, flame=1, grip=True, rk=[(39, 17, -90), (39, 27, -90)], wall=1, look=1)), (90, D(y=19, legs=W1, flame=2, grip=True, rk=[(39, 17, -90), (39, 27, -90)])), (90, D(y=19, legs=W1, flame=0, rk=[(10, 4, -45), (38, 19, -45)])),
            (90, D(y=15, legs=(5, 5, 5, 5), flame=1, rk=[(4.5, 21, 0), (35.5, 21, 0)])), (100, D(dy=1, flame=2)), (90, D(flame=1))])),
    scholar=dict(
        quick=D(name='Paper Cut', line='Tears out a page, winds up and hurls it like a blade.', fx=paper(), path='fly', start=(56, 24), launch=440, hit=730, impact=burst(['white', 'steam'], 'page', core='steam'), frames=[
            (50, D()), (60, D(look=1, flip=1)), (70, D(look=1, bob=1, arms='grab')), (60, D(dx=-2, look=1, arms='cock', sway=-1)), (120, D(dx=-5, bob=2, look=1, eyes='squint', arms='cock', sway=-1)), (40, D(dx=1, bob=1, look=1, eyes='squint', arms='cock')),
            (40, D(dx=6, bob=1, look=1, arms='whip', sway=1, swipe=1)), (60, D(dx=9, bob=2, look=1, arms='through', sway=1, swipe=2)), (130, D(dx=9, bob=2, look=1, arms='through', sway=1)), (120, D(dx=7, bob=1, look=1, arms='through')), (110, D(dx=4, look=1)),
            (100, D(dx=2, look=0)), (100, D(dx=1, look=0)), (100, D(eyes='shut'))]),
        power=D(name='Heavy Reading', line='The book snaps shut, gets a little heavier overhead and is hurled.', fx=tome(), ret=small(), path='fly', start=(42, 8), launch=640, hit=950, back=1310, arc=0, home=(20, 28), loop=20, impact=burst(['red', 'gold', 'white'], 'page', core='gold', size=48, n=14), frames=[
            (60, D()), (90, D(look=0, eyes='shut')), (80, D(book='closed', at=(20, 30), arms='low')), (80, D(bob=1, book='closed', at=(20, 24), arms='low', eyes='shut')), (70, D(book='closed', at=(20, 9), arms='up', look=0)), (70, D(bob=1, book='closed', at=(20, 8), arms='up', look=0)),
            (110, D(dx=-3, bob=2, book='closed', at=(20, 7), arms='up', scale=4 / 3, eyes='squint')), (40, D(dx=3, bob=1, book='closed', at=(23, 7), arms='up', scale=4 / 3, look=1)), (40, D(dx=8, bob=1, book='closed', at=(27, 8), arms='up', scale=4 / 3, look=1)),
            (150, D(dx=8, bob=2, book='none', arms='out', look=1)), (160, D(dx=6, bob=1, book='none', arms='out', look=1)), (180, D(dx=3, book='none', arms='out', look=1)), (180, D(book='none', arms='out', look=1)), (80, D(bob=1, book='closed', at=(20, 30), arms='low', look=0)),
            (80, D(book='closed', at=(20, 30), arms='low', look=0)), (80, D(flip=2, look=0))]),
        shield=D(name='Hardcover', line='Stands the closed book up as a shield, then a spark of insight shoots out.', fx=star(), path='fly', start=(54, 24), launch=510, hit=755, block=380, guard=52, impact=burst(['gold', 'yellow'], 'star', core='gold'), frames=[
            (50, D()), (60, D(look=0, eyes='shut')), (60, D(book='closed', at=(20, 30), arms='low')), (60, D(book='closed', at=(38, 21), ang=-45, scale=1.5, arms='front', look=1)), (70, D(book='shield', arms='front', look=1)), (80, D(bob=1, book='shield', arms='front', look=1)),
            (60, D(dx=-3, bob=2, book='shield', arms='front', eyes='shut', clash=1)), (70, D(dx=-2, bob=1, book='shield', arms='front', look=1, clash=2)), (110, D(book='ajar', arms='front', look=1, glow=1)), (100, D(book='ajar', arms='front', look=1)), (90, D(book='shield', arms='front', look=0)),
            (90, D(book='closed', at=(38, 21), ang=-45, scale=1.5, arms='front', look=0)), (90, D(book='closed', at=(20, 30), arms='low', look=0)), (100, D(flip=2, look=0)), (90, D())])))
