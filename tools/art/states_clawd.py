# Knockout and compacting art for Headphones, Detective, Hard-hat, Rocket and Scholar. Built by states.py, which explains the format.
from draw import note
from moves import Stage, H
from clawd_moves import WRENCH, CLOSED, PAGE, rkt
from states import cross, crosses, turned
D = dict

def dust(s, k, l=-2, r=29):
    """Two puffs that leave a landing, from the body's left edge l and right edge r. k: 1 then 2."""
    if k: s.dot('steam', (l - k * 3, 37 - k, 4, 3), (l - 5 - k * 3, 38, 3, 1), (r + k * 3, 37 - k, 4, 3), (r + 6 + k * 3, 38, 3, 1))
def soles(s, x, c='skin'):
    """Legs stretched out towards us: only the four feet show."""
    for l in s.LEGS: s.part(c, (x + l, 36, 3, 3))
def xeyes(s):
    for x in (3, 16): cross(s, s.x + x - 1, s.y + 3)

# ---------------------------------------------------------------- Headphones
def cans(s, y=0):
    s.part('dark', (8, 15 + y, 24, 2), (7, 16 + y, 2, 5), (31, 16 + y, 2, 5))
    s.part('purple', (5, 19 + y, 4, 8)); s.part('purple', (31, 19 + y, 4, 8))
def tipped(s, x, y): s.dot('purple', (x + 1, y + 2, 5, 1), (x + 4, y + 3, 2, 2), (x, y, 2, 3))   # a note lying on its back
def headphones_ko(x=20, up=0, ang=0, eyes='cross', notes=((3, 8, 0), (32, 4, 0)), puff=0):
    """x: middle of the body. up: how far its lowest point is off the floor. notes: (x, y, tipped)."""
    pose = Stage(); pose.clawd(9, arms=((5, 29, 4, 4), (31, 29, 4, 4)))
    if eyes != 'cross': pose.eyes(eyes)
    cans(pose); test = Stage(h=140); turned(test, pose, (20, 26.5), (x, 40), ang)
    at = (x, 40 + 63 - (test.im.getbbox()[3] - 1) - up); s = Stage(); turned(s, pose, (20, 26.5), at, ang)
    if eyes == 'cross': crosses(s, ((13.5, 24.5), (26.5, 24.5)), (20, 26.5), at, ang)
    for a, b, t in notes: (tipped if t else note)(s, a, b)
    dust(s, puff, -3, 25)
    return s
def headphones_compact(breath=0, hands=0):
    """Sitting with his legs stretched out and his arms at his sides."""
    s = Stage(); n = breath; s.clawd(9, 24 - n, legs=(n,) * 4, arms=((5, 34 - hands, 4, 4), (31, 34 - hands, 4, 4))); s.eyes('shut'); cans(s, 5 - n)
    soles(s, 9)
    return s

# ---------------------------------------------------------------- Detective
def deerstalker(s, x=0, y=0):
    m = lambda *r: [(a + x, b + y, w, h) for a, b, w, h in r]
    s.part('brown', *m((9, 8, 4, 2), (17, 8, 4, 2), (13, 9, 4, 1)))
    s.part('tan', *m((8, 11, 14, 2), (6, 13, 18, 4))); s.part('tan', *m((2, 17, 26, 2)))
    s.dot('brown', *m(*[(i, j, 2, 2) for r, j in enumerate((11, 13, 15)) for i in range(8 - 2 * (r == 1), 23 - (r == 0) * 2, 4)], (2, 18, 26, 1)))
def glass(s, x, y, ang):
    """x, y: middle of the lens. The ring stays a clean circle; only the handle turns round it."""
    s.place([('brown', (-1, 5, 2, 6))], (0, 0), (x + .5, y + .5), ang); s.lens(x - 4, y - 4); s.dot('white', (x - 2, y - 2, 2, 1), (x - 2, y - 1, 1, 1))
def coat(s, y): s.dot('cream', (4, y + 10, 22, 5)); s.dot('brown', (4, y + 12, 22, 1)); s.dot('gold', (14, y + 11, 2, 3))
def detective_ko(dx=0, dy=0, eyes='cross', hat=(0, 0), lens=None, splits=False, bump=0, shine=0, puff=0):
    """splits: down on the floor with his legs out sideways. lens: (x, y, angle), 'held', or 'eye' when it leans on his face."""
    s = Stage(dx, dy); y = 24 - bump if splits else 19
    s.clawd(4, y, legs=(0,) * 4 if splits else (5,) * 4, arms=((1, y + 7, 3, 4), *(((26, y + 7, 3, 4),) if lens != 'held' else ()), *(((-2, 36 - bump, 6, 3), (26, 36 - bump, 6, 3)) if splits else ())))
    xeyes(s) if eyes == 'cross' else s.eyes(eyes)
    coat(s, y)
    if splits:
        for x in (10, 17): s.part('skin', (x, 36 - bump, 3, 3))
    deerstalker(s, hat[0], hat[1] + y - 19)
    if lens == 'held':
        s.part('brown', (31, 22, 2, 2), (30, 24, 2, 4)); s.lens(29, 13); s.dot('white', (31, 15, 2, 1), (31, 16, 1, 1)); s.arm((25, 26, 6, 4), join=((24, 26, 1, 4),))
    elif lens == 'eye':                                                                 # one X seen through the glass
        s.part('brown', (25, 33, 2, 2), (26, 35, 2, 2), (27, 37, 2, 2)); s.lens(17, 25)
        cross(s, 19, 27)
        if shine: s.dot('white', (18 + shine, 26, 1, 1))                      # a glint crosses the rim
    s.loose()
    if lens and not isinstance(lens, str): glass(s, *lens)
    dust(s, puff, -10, 26)
    return s
def detective_compact(breath=0, brim=0):
    """Legs tucked in, hat tipped low over his eyes, glass on the floor."""
    s = Stage(); n = breath; s.clawd(4, 24 - n, legs=(n,) * 4, arms=((1, 34 - n, 3, 4), (26, 34 - n, 3, 4))); s.eyes('shut', dy=1)
    coat(s, 24 - n)
    m = 9 - brim                                                                        # the head goes up inside the hat
    for x in range(3, 27):
        for y in range(23 - n, 17 + m): s.px[x + 40, y + 24] = (0, 0, 0, 0)
    deerstalker(s, 0, m)
    s.part('brown', (39, 35, 2, 2), (41, 36, 2, 2), (43, 37, 2, 2)); s.lens(31, 30); s.dot('white', (33, 32, 2, 1), (33, 33, 1, 1))
    return s

# ---------------------------------------------------------------- Hard-hat
class Dig(Stage):
    """A stage whose floor hides whatever is below it."""
    def put(s, x, y, c):
        if y + s.oy + s.dy + s.bob < H: super().put(x, y, c)
def helmet(s, x=0, y=0):
    m = lambda *r: [(a + x, b + y, w, h) for a, b, w, h in r]
    s.part('yellow', *m((9, 11, 14, 3), (7, 13, 18, 4))); s.part('yellow', *m((4, 17, 24, 2))); s.dot('gold', *m((4, 18, 24, 1)))
    s.part('yellow', *m((13, 9, 6, 8))); s.dot('yellow', *m((13, 17, 6, 1)))
def vest(s, y): s.dot('orange', (5, y + 9, 22, 6)); s.dot('lime', (5, y + 11, 22, 2))
def hardhat_ko(dx=0, sink=0, eyes='cross', wrench=None, clang=0, rubble=0, puff=0):
    """sink: how far he has been hammered into the floor. wrench: (middle x, y, angle)."""
    s = Dig(dx, sink); a = min(26, 34 - sink)
    s.clawd(5, arms=((2, a, 3, 4), *(((27, a, 3, 4),) if wrench else ()))); xeyes(s) if eyes == 'cross' else s.eyes(eyes)
    if sink < 9: vest(s, 19)
    helmet(s)
    if not wrench: s.part('grey', *WRENCH[0][1:]); s.arm((27, 26, 5, 4), join=((26, 26, 1, 4),))
    s.loose()
    if rubble:                                                                          # broken floor heaped round the hole
        r = rubble - 1
        s.part('tan', (-3 - r, 37, 6, 2), (-1 - r, 36, 3, 1)); s.part('tan', (29 + r, 37, 6, 2), (30 + r, 36, 3, 1)); s.part('grey', (7, 38, 4, 1)); s.part('tan', (12, 37, 5, 2)); s.part('grey', (19, 38, 6, 1))
        s.dot('ink', (0, 39, 32, 1))
    if wrench: s.place(WRENCH, (33.5, 22.5), (wrench[0] + .5, wrench[1] + .5), wrench[2])
    if clang:
        y, k = 8 + sink, clang * 3; s.dot('gold', (3 - k, y - 1, 4, 2), (6 - k, y - 6 - k // 2, 2, 3), (25 + k, y - 1, 4, 2), (24 + k, y - 6 - k // 2, 2, 3))
    dust(s, puff, -6, 34)
    return s
def hardhat_compact(breath=0, arms=0):
    """Sitting on the floor with his legs out in front, helmet still on, wrench beside him."""
    s = Stage(); n = breath
    s.clawd(5, 24 - n, legs=(n,) * 4, arms=((2, 34 - arms, 3, 4), (27, 34 - arms, 3, 4))); s.eyes('shut'); vest(s, 24 - n); helmet(s, 0, 5 - n); soles(s, 5)
    s.place(WRENCH, (33.5, 22.5), (42.5, 35.5), 270)
    return s

# ---------------------------------------------------------------- Rocket
CONE = [('white', (0, 7, 5, 3), (1, 4, 3, 3))]
TANK = [r for r in rkt() if r[0] not in ('orange', 'yellow')]
def goggles(s, y, eyes='shut', look=0):
    s.dot('dark', (9, y + 4, 22, 2))
    for x in (11, 23):
        s.dot('dark', (x, y + 1, 6, 7)); s.dot('sky', (x + 1, y + 2, 4, 5))
        if eyes == 'open': s.dot('ink', (x + 2, y + 3 + look, 2, 3))
        if eyes == 'wide': s.dot('ink', (x + 2, y + 5, 2, 2))
        if eyes == 'shut': s.dot('ink', (x + 1, y + 5, 4, 1))
        if eyes == 'cross': a = x - (x == 11); s.dot('dark', (a, y + 1, 7, 7)); s.dot('sky', (a + 1, y + 2, 5, 5)); cross(s, a + 1, y + 2)   # one pixel wider, so the X fits
def tank(s, x, y, flame=None, cone=True):
    """A rocket standing upright, y below where it hovers. flame: None when it has gone out."""
    if flame is not None: n = (4, 2, 3)[flame]; s.part('orange', (x, 29 + y, 5, 5), (x + 1, 34 + y, 3, n)); s.dot('yellow', (x + 1, 29 + y, 3, 4), (x + 2, 33 + y, 1, n - 1))
    if cone: s.part('white', (x, 7 + y, 5, 3), (x + 1, 4 + y, 3, 3))
    s.part('red', (x, 11 + y, 5, 17)); s.dot('dark', (x, 26 + y, 5, 2))
def canopy(s, x, y, open_=True):
    if open_:
        for a in (0, 5, 11, 16) if y < 8 else (0, 5):                                                        # cords, all tied to the open rocket
            n = 40
            for i in range(n + 1): s.dot('ink', (round(x + a + (4 - x - a) * i / n), round(y + 7 + (21 - y - 7) * i / n), 1, 1))
        s.part('white', (x + 4, y, 9, 2), (x + 2, y + 2, 13, 2), (x, y + 4, 17, 3)); s.dot('orange', (x + 6, y, 5, 7), (x, y + 4, 2, 3), (x + 15, y + 4, 2, 3))
    else:
        s.part('white', (x + 4, y, 14, 2), (x, y + 2, 26, 3), (x + 23, y + 5, 4, 5)); s.dot('orange', (x + 5, y, 5, 5), (x + 15, y, 3, 2), (x + 15, y + 2, 5, 3), (x + 24, y + 5, 2, 5))
def rocket_ko(dx=0, y=0, eyes='cross', look=0, flame=(0, 0), legs=(5, 3, 3, 5), right=None, cone=None, chute=None, smoke=0, puff=0):
    """y: how far below his hover he is; 13 is on the floor. right: (x, y, angle) of the right rocket once it has come off."""
    s = Stage(dx); r = min(y, 11)
    tank(s, 2, r, flame[0], cone is None)
    if right: s.place(TANK, (2.5, 16), right[:2], right[2])
    else: tank(s, 33, r, flame[1])
    b = 11 + y; s.clawd(9, b, legs=legs, arms=((31, b + 9, 3, 4),) if right else ())
    goggles(s, b, eyes, look)
    a = min(b + 11, 34); s.arm((5, a, 5, 4), join=((10, a, 1, 4),))
    if not right: s.arm((30, a, 5, 4), join=((29, a, 1, 4),))
    if chute:
        if not chute[2]: s.dot('ink', (7, 20, 2, 1), (4, 21, 3, 1))
        canopy(s, *chute)
    if cone: s.place(CONE, (2.5, 7), cone[:2], cone[2])
    s.loose()
    if smoke:
        for x, f in ((1, flame[0]), (32, flame[1])):
            if f is not None: continue
            k = smoke; s.dot('steam', (x + dx + k % 2 * 2, 31 + r + k, 3, 3), (x + dx + 3 - k % 2 * 2, 35 + r + k // 2, 2, 2))
    dust(s, puff, -5, 34)
    return s
def rocket_compact(breath=0, arms=0):
    """Parked: rockets standing on the floor, arms over them like armrests."""
    s = Stage(); n = breath
    for x in (2, 33): tank(s, x, 11)
    s.clawd(9, 24 - n, legs=(n,) * 4); goggles(s, 24 - n)
    s.arm((5, 33 - arms, 5, 4), join=((10, 33 - arms, 1, 4),)); s.arm((30, 33 - arms, 5, 4), join=((29, 33 - arms, 1, 4),))
    return s

# ---------------------------------------------------------------- Scholar
def glasses(s, y):
    for x in (10, 23): s.dot('gold', (x, y + 1, 7, 8)); s.dot('skin', (x + 1, y + 2, 5, 6))
    s.dot('gold', (17, y + 4, 6, 1))
def cap(s, y=0, sway=0, lift=0):
    """lift: how far the tassel has been thrown up."""
    s.part('navy', (10, 15 + y, 20, 3)); s.part('navy', (5, 12 + y, 30, 2))
    s.part('gold', (32 + sway, 19 + y - lift, 3, 4)); s.dot('gold', (33, 13 + y, 1, max(1, 6 - lift)))
def tent(s, x, y, half=False):
    """The book open and face down, seen from its end: covers outside, pages inside. x, y: its spine. half: still opening."""
    if half: s.part('white', *[(x + i, y + abs(i) * 2 + 3, 1, 4) for i in range(-4, 5)]); s.part('red', *[(x + i, y + abs(i) * 2, 1, 3) for i in range(-6, 7)]); return
    e = lambda i: abs(i) * 2 // 3
    s.part('white', *[(x + i, y + e(i) + 2, 1, 4) for i in range(-10, 11)])
    s.dot('steam', *[(x + i, y + e(i) + 4, 1, 1) for i in range(-10, 11)])
    s.part('red', *[(x + i, y + e(i), 1, 2) for i in range(-13, 14)])
def scholar_ko(dx=0, dy=0, sit=False, eyes='cross', book=None, tented=None, pages=(), sway=0, lift=0, cap_=0, puff=0):
    """book: (x, y, angle) of the closed book in the air. tented: (x, y) once it is open and face down. pages: (x, y, flat)."""
    s = Stage(dx, dy); y = 24 if sit else 19
    hold = not (book or tented); s.clawd(9, y, legs=(0,) * 4 if sit else (5,) * 4, arms=() if hold else ((6, y + 9, 3, 4), (31, y + 9, 3, 4)))
    glasses(s, y); xeyes(s) if eyes == 'cross' else s.eyes(eyes)
    if sit: soles(s, 9)
    cap(s, y - 19 + cap_, sway, lift)
    if hold:
        s.part('red', (7, 30, 26, 6)); top = lambda d: 31 if d == 0 else 30 if d == 1 or d > 8 else 29
        s.part('white', *[(x, top(d), 1, 34 - top(d)) for d in range(11) for x in (18 - d, 21 + d)], (19, 32, 2, 2))
        s.dot('red', (7, 35, 26, 1)); s.dot('steam', (19, 32, 2, 2), *[(x, j, w, 1) for x in (10, 23) for j, w in ((30, 7), (32, 5))])
        s.arm((5, 31, 3, 4)); s.arm((32, 31, 3, 4))
    s.loose()
    for x, j, flat in pages:
        if flat: s.part('white', (x, j, 10, 1))
        else: s.place(PAGE, (0, 0), (x, j), 0)
    if book: s.place(CLOSED, (9, 6.5), book[:2], book[2])
    if tented: tent(s, *tented)
    dust(s, puff, 2, 34)
    return s
def scholar_compact(breath=0, hands=0):
    """Legs tucked in, the closed book in front of him."""
    s = Stage(); n = breath; s.clawd(9, 24 - n, legs=(n,) * 4, arms=((6, 34 - hands, 3, 4), (31, 34 - hands, 3, 4))); glasses(s, 24 - n); s.eyes('shut', dy=-1); cap(s, 5 - n)
    s.part('red', (10, 35, 20, 4)); s.dot('white', (11, 36, 19, 2)); s.dot('steam', (12, 37, 18, 1))
    return s

LIE = D(x=14, ang=-90)
STATES = dict(
    headphones=dict(
        ko=('Dropped Beat', 'Totters, tips over onto his side, and then his music notes drop out of the air.', headphones_ko, [
            (90, D(x=17, eyes='squint')),
            (100, D(x=15, up=2, ang=-20, notes=((-4, 7, 0), (33, 3, 0)))),
            (130, D(x=17, ang=10, notes=((-7, 7, 0), (34, 3, 0)))),
            (130, D(x=15, ang=-10, notes=((-9, 7, 0), (34, 3, 0)))),
            (90, D(x=13, ang=-35, notes=((-9, 7, 0), (34, 3, 0)))),
            (80, D(x=13, ang=-65, notes=((-9, 7, 0), (34, 3, 0)))),
            (90, D(**LIE, notes=((-9, 7, 0), (34, 3, 0)), puff=1)),
            (80, D(x=14, up=1, ang=-90, notes=((-9, 7, 0), (34, 3, 0)), puff=2)),
            (160, D(**LIE, notes=((-9, 7, 0), (34, 3, 0)))),
            (60, D(**LIE, notes=((-9, 12, 0), (34, 3, 0)))),
            (60, D(**LIE, notes=((-9, 21, 0), (34, 7, 0)))),
            (60, D(**LIE, notes=((-9, 34, 0), (34, 15, 0)))),
            (60, D(**LIE, notes=((-10, 31, 1), (34, 24, 0)))),
            (60, D(**LIE, notes=((-10, 35, 1), (34, 34, 0)))),
            (60, D(**LIE, notes=((-10, 35, 1), (34, 31, 1)))),
            (380, D(**LIE, notes=((-10, 35, 1), (34, 35, 1))))]),
        compact=('Low Volume', 'Sits with his legs stretched out in front of him, not listening to anything.', headphones_compact,
            [(1200, D()), (400, D(hands=1)), (1300, D(hands=1, breath=1)), (600, D(breath=1))])),
    detective=dict(
        ko=('Last Clue', 'Drops into the splits, and his magnifying glass lands against his face, over one crossed-out eye.', detective_ko, [
            (90, D(dx=-3, eyes='squint', lens='held')),
            (80, D(dx=-6, dy=-5, hat=(0, -4), lens=(30, 9, 60))),
            (80, D(dx=-8, dy=-6, hat=(0, -9), lens=(33, 0, 150))),
            (80, D(dx=-8, dy=-2, hat=(1, -16), lens=(34, -8, 240))),
            (90, D(dx=-6, splits=True, hat=(1, -20), lens=(32, -12, 330), puff=1)),
            (80, D(dx=-5, splits=True, bump=1, hat=(1, -15), lens=(29, -9, 420), puff=2)),
            (80, D(dx=-5, splits=True, hat=(0, -8), lens=(25, 0, 510))),
            (80, D(dx=-5, splits=True, hat=(0, 1), lens=(21, 13, 600))),
            (90, D(dx=-5, splits=True, lens='eye')),
            (120, D(dx=-5, splits=True, hat=(-1, 1), lens='eye')),
            (130, D(dx=-5, splits=True, hat=(-1, 1), lens='eye', shine=1)),
            (130, D(dx=-5, splits=True, hat=(-1, 1), lens='eye', shine=5)),
            (570, D(dx=-5, splits=True, hat=(-1, 1), lens='eye'))]),
        compact=('Off Duty', 'Dozes with his legs tucked in, his hat tipped low and his magnifying glass on the floor.', detective_compact,
            [(1200, D()), (400, D(brim=1)), (1300, D(brim=1, breath=1)), (600, D(breath=1))])),
    hardhat=dict(
        ko=('Nailed It', 'His wrench flies up, comes down on his hard hat, and hammers him into the floor like a nail.', hardhat_ko, [
            (90, D(dx=-3, eyes='squint')),
            (80, D(dx=-4, wrench=(31, 6, 60))),
            (80, D(dx=-3, wrench=(27, -7, 170))),
            (90, D(dx=-1, wrench=(22, -12, 290))),
            (80, D(wrench=(18, -12, 420))),
            (80, D(wrench=(16, -3, 540), clang=1)),
            (90, D(sink=5, wrench=(16, 2, 540), clang=2, rubble=1, puff=1)),
            (90, D(sink=5, wrench=(16, -5, 540), rubble=1, puff=2)),
            (70, D(sink=5, wrench=(16, 2, 540), clang=1, rubble=1)),
            (90, D(sink=9, wrench=(16, 6, 540), clang=2, rubble=2, puff=1)),
            (80, D(sink=9, wrench=(27, 5, 585), rubble=2, puff=2)),
            (80, D(sink=9, wrench=(39, 19, 630), rubble=2)),
            (80, D(sink=9, wrench=(47, 35, 630), rubble=2)),
            (80, D(sink=9, wrench=(47, 33, 630), rubble=2)),
            (540, D(sink=9, wrench=(47, 35, 630), rubble=2))]),
        compact=('Tools Down', 'Sits down with his legs out in front of him, helmet still on, and his wrench on the floor.', hardhat_compact,
            [(1200, D()), (400, D(arms=1)), (1300, D(arms=1, breath=1)), (600, D(breath=1))])),
    rocket=dict(
        ko=('Late Chute', 'His rockets cut out and he drops like a stone. Then his parachute opens.', rocket_ko, [
            (90, D(dx=-3, eyes='open')),
            (80, D(dx=-5, y=-2, eyes='shut', flame=(1, None), smoke=1)),
            (80, D(dx=-5, y=-3, eyes='shut', flame=(None, 1), legs=(3, 5, 5, 3), smoke=2)),
            (160, D(dx=-5, y=-3, eyes='wide', flame=(None, None), legs=(5, 5, 5, 5), smoke=3)),
            (70, D(dx=-5, y=4, eyes='wide', flame=(None, None), legs=(5, 5, 5, 5))),
            (90, D(dx=-5, y=13, flame=(None, None), legs=(0,) * 4, puff=1)),
            (80, D(dx=-5, y=12, flame=(None, None), legs=(1,) * 4, right=(42, 24, 40), puff=2)),
            (80, D(dx=-5, y=13, flame=(None, None), legs=(0,) * 4, right=(48, 36.5, 90))),
            (160, D(dx=-5, y=13, flame=(None, None), legs=(0,) * 4, right=(48, 36.5, 90))),
            (80, D(dx=-5, y=13, flame=(None, None), legs=(0,) * 4, right=(48, 36.5, 90), cone=(2.5, 4, 0), chute=(-3, 10, True))),
            (110, D(dx=-5, y=13, flame=(None, None), legs=(0,) * 4, right=(48, 36.5, 90), cone=(-4, 13, -45), chute=(0, 0, True))),
            (110, D(dx=-5, y=13, flame=(None, None), legs=(0,) * 4, right=(48, 36.5, 90), cone=(-5, 30, -90), chute=(3, 3, True))),
            (110, D(dx=-5, y=13, flame=(None, None), legs=(0,) * 4, right=(48, 36.5, 90), cone=(-4, 36, -90), chute=(9, 11, True))),
            (400, D(dx=-5, y=13, flame=(None, None), legs=(0,) * 4, right=(48, 36.5, 90), cone=(-4, 36, -90), chute=(9, 18, False)))]),
        compact=('Grounded', 'Sits between his parked rockets with his arms over them like armrests.', rocket_compact,
            [(1200, D()), (400, D(arms=1)), (1300, D(arms=1, breath=1)), (600, D(breath=1))])),
    scholar=dict(
        ko=('Overbooked', 'His book flies up, loses some pages, and lands open on his head like a roof.', scholar_ko, [
            (90, D(dx=-3, eyes='squint')),
            (80, D(dx=-6, dy=-4, book=(27, 12, 30), lift=3)),
            (80, D(dx=-7, dy=-5, book=(29, 0, 120), lift=5, pages=((34, 6, 0),))),
            (80, D(dx=-6, dy=-1, book=(27, -10, 210), lift=6, pages=((39, 2, 0), (8, -6, 0)))),
            (80, D(dx=-5, sit=True, book=(22, -12, 300), lift=3, pages=((40, 5, 0), (-2, -6, 0)), puff=1)),
            (70, D(dx=-5, sit=True, tented=(18, -18, True), lift=1, pages=((38, 10, 0), (-7, -2, 0)), puff=2)),
            (80, D(dx=-5, sit=True, tented=(16, -7), sway=1, pages=((40, 15, 0), (-11, 4, 0)))),
            (90, D(dx=-5, sit=True, tented=(15, 9), cap_=1, lift=2, pages=((38, 20, 0), (-13, 10, 0)))),
            (80, D(dx=-5, sit=True, tented=(15, 7), sway=1, pages=((40, 25, 0), (-11, 16, 0)))),
            (110, D(dx=-5, sit=True, tented=(15, 8), pages=((37, 29, 0), (-13, 21, 0)))),
            (110, D(dx=-5, sit=True, tented=(15, 8), pages=((36, 38, 1), (-11, 26, 0)))),
            (100, D(dx=-5, sit=True, tented=(15, 8), pages=((36, 38, 1), (-12, 30, 0)))),
            (650, D(dx=-5, sit=True, tented=(15, 8), pages=((36, 38, 1), (-11, 38, 1))))]),
        compact=('Between Chapters', 'Rests with his eyes shut and the closed book in front of him.', scholar_compact,
            [(1200, D()), (400, D(hands=1)), (1300, D(hands=1, breath=1)), (600, D(breath=1))])))
