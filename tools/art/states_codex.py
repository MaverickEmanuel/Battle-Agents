# Knockout and compacting art for Gamer, Night-shift, Janitor, Courier and Scientist. Built by states.py, which explains the format.
import math
import codex_moves as mv
from codex_moves import Actor, EMPTY, BROOM, SIGN, BOX, flask, parcel
from moves import Stage
from states import cross, turned
D = dict
FLAT = ((0, 0), (0, 0))

def xface(s, x, y=0):
    """X eyes on an upright screen. x: left edge of the head, y: how far it has dropped."""
    s.loose(); s.dot('ink', (x + 5, 16 + y, 16, 8)); cross(s, x + 6, 17 + y, 'cyan'); cross(s, x + 14, 17 + y, 'cyan')
def xeyes(s, x, pivot, at, ang):
    """The same on a turned head: the eyes move with it, but stay crisp."""
    a = math.radians(ang)
    for ex in (x + 8.5, x + 16.5):
        u, v = ex - pivot[0], 19.5 - pivot[1]; cross(s, round(at[0] + u * math.cos(a) - v * math.sin(a) - 2.5), round(at[1] + u * math.sin(a) + v * math.cos(a) - 2.5), 'cyan')
def blank(s): s.dot('ink', (s.x + 5, 16, 16, 8))                                        # screen without eyes, before a turn
def soles(s, x, gap=0):
    """Sitting: his feet stick out towards us."""
    s.loose(); s.part('bdark', (x + 7 - gap, 36, 5, 3)); s.part('bdark', (x + 14 + gap, 36, 5, 3))
def puff(s, f, x0, x1):
    if f: s.dot('steam', (x0 - 4 - f * 3, 37 - f, 4, 3), (x0 - 9 - f * 3, 38, 3, 1), (x1 + f * 3, 37 - f, 4, 3), (x1 + 6 + f * 3, 38, 3, 1))
def paste(s, top): s.im.alpha_composite(top.im); s.px = s.im.load()

# ---------------------------------------------------------------- Gamer
def pad(light='bar'):
    trig = ('grey', (3, 0, 4, 2), (13, 0, 4, 2))
    return [('white', (2, 2, 16, 4), (1, 3, 5, 5), (14, 3, 5, 5), (0, 5, 4, 5), (16, 5, 4, 5)), trig, ('steam', (6, 5, 8, 1)), (light, (7, 3, 6, 1))]
def headset(s):
    x = s.x; s.dot('blue', (x + 12, 12, 4, 4))
    s.part('dark', (x + 4, 9, 18, 2), (x + 1, 11, 4, 2), (x + 21, 11, 4, 2), (x - 1, 13, 3, 3), (x + 24, 13, 3, 3))
    for cx in (x - 2, x + 24): s.part('meter', (cx, 16, 4, 7))
    s.part('dark', (x + 1, 24, 5, 1), (x + 5, 24, 3, 2))
HEART = ((1, 0, 3, 1), (5, 0, 3, 1), (0, 1, 9, 3), (1, 4, 7, 1), (2, 5, 5, 1), (3, 6, 3, 1), (4, 7, 1, 1))
def heart(s, x, y, crack=0):
    """His last life. crack: 1 splits it, 2 and 3 pull the halves apart."""
    if crack < 2:
        s.part('red', *[(x + a, y + b, w, h) for a, b, w, h in HEART]); s.dot('white', (x + 1, y + 1, 2, 1), (x + 1, y + 2, 1, 1))
        if crack: s.dot('ink', *[(x + 4 + (j % 4 == 1) - (j % 4 == 3), y + j, 1, 1) for j in range(8)])
        return
    px = Stage.cells(HEART); g = crack - 1; edge = lambda j: 4 + (j % 4 == 1) - (j % 4 == 3)
    s.part('red', *[(x + i - g, y + j + g - 1, 1, 1) for i, j in px if i < edge(j)]); s.dot('white', (x + 1 - g, y + g, 2, 1), (x + 1 - g, y + 1 + g, 1, 1))
    s.part('red', *[(x + i + g, y + j + g - 1, 1, 1) for i, j in px if i > edge(j)])
def gamer_ko(at=None, ang=0, ctl=None, light='bar', life=None, dust=0, flat=0):
    """at: centre of the tumbling body. flat: on his back, face up, bounced flat - 1 off the floor. ctl: (centre x, y, angle) of the controller."""
    if not at and not flat: s = mv.gamer(dx=-2, hx=-2, eyes='open', pad=(0, -1)); xface(s, 3); return s
    s = Stage(); puff(s, dust, -8, 33)
    if at:
        p = Actor(7, 0, 0, 0, ((-2, 0), (2, 0))); p.body('green'); p.head(0, 'line'); blank(p); headset(p); p.torso(); p.back('green', (5, 24)); p.front('green', (31, 24))
        turned(s, p, (20, 24), at, ang); xeyes(s, 7, (20, 24), at, ang)
    else:
        u = flat - 1
        s.part('bdark', (45, 32, 3, 7)); s.part('bdark', (41, 32, 3, 7)); s.part('green', (22, 31 - u, 18, 8))   # toes up
        p = Actor(0, 0, -u); p.head(12, 'line'); blank(p); headset(p); xface(p, 0, 12 - u); paste(s, p)
        s.part('green', (32, 33 - u, 3, 3 + u)); s.dot('green', (32, 32 - u, 3, 1)); s.part('blue', (32, 36, 3, 3))   # an arm hanging limp
    if ctl: s.place(pad(light), (10, 5), ctl[:2], ctl[2])
    if life: heart(s, *life)
    return s
def gamer_compact(breath=0, body=0):
    """Sitting back on his hands, headset still on, his controller switched off on the floor."""
    s = Actor(7, c=3); x = 7
    s.bob = 0; s.part('green', (x + 7, 31 - body, 12, 8 + body))
    s.part('green', (x + 2, 31, 6, 3), (x, 33, 3, 3)); s.part('green', (x + 18, 31, 6, 3), (x + 23, 33, 3, 3))
    s.part('blue', (x - 1, 36, 3, 3)); s.part('blue', (x + 24, 36, 3, 3))
    s.c = 0; s.head(4 - breath, 'shut'); headset(s); s.loose()
    soles(s, x); s.place(pad('dark'), (10, 5), (47, 34), 0)
    return s

# ---------------------------------------------------------------- Night-shift
CAN = [('can', (0, 0, 5, 9)), ('grey', (0, 0, 5, 1), (0, 8, 5, 1)), ('yellow', (2, 2, 2, 2), (1, 4, 3, 1), (1, 5, 2, 2))]
def nightshift_ko(up=None, turn=None, can=None, empty=(3, 36, 0), spill=0, dust=0, down=0):
    """up: settings for a standing pose. turn: (x, y, angle) of his feet while he topples. down: folded over, head on the floor, bottom in the air."""
    s = Stage(); puff(s, dust, -2, 38)
    if spill: s.part('lime', (48, 38, 1 + spill * 3, 1), (48, 37, spill * 3 - 1, 1)); s.dot('white', (52, 37, spill * 2 - 2, 1))
    if empty: s.place(EMPTY, (3, 36), empty[:2], empty[2])
    if up is not None:
        dx, dy, hx, h = up; p = Actor(4, dx, dy, 0, FLAT); p.body('purple'); p.dot('white', (14, 28, 1, 3), (19, 28, 1, 3)); p.head(h, 'line', 0, hx); p.torso(); p.back('purple', (2, 33)); p.front('purple', (29, 33)); xface(p, 4 + dx + hx, dy + h); paste(s, p)
    if turn:
        p = Actor(4); p.body('purple'); p.dot('white', (14, 28, 1, 3), (19, 28, 1, 3)); p.head(0, 'line'); blank(p); p.torso(); p.back('purple', (3, 32)); p.front('purple', (27, 32))
        turned(s, p, (17, 39), turn[:2], turn[2]); xeyes(s, 4, (17, 39), turn[:2], turn[2])
    if down:
        u = down - 1
        s.part('bdark', (28, 36, 4, 3)); s.part('bdark', (33, 36, 4, 3))
        s.part('purple', (17, 27, 5, 9), (20, 23 + u, 14, 12 - u), (22, 21 + u, 11, 5), (24, 20 + u, 7, 3), (28, 30, 8, 5))
        p = Actor(4); p.head(0, 'line'); blank(p); c = (9, 26)
        turned(s, p, (17, 19), c, -90); xeyes(s, 4, (17, 19), c, -90)
        s.part('purple', (20, 29, 3, 7)); s.dot('purple', (20, 28, 3, 1)); s.part('blue', (20, 36, 3, 3))      # an arm hanging limp
    if can: s.place(CAN, (2.5, 4.5), can[:2], can[2])
    return s
def hooded(s, h):
    """Head with the hood up: the same cloud, in purple, with his face looking out."""
    x, y = s.x, 11; s.head(h, 'shut'); s.dot('purple', (x + 3, y + 3, 20, 11), (x + 1, y + 5, 24, 8), (x, y + 6, 26, 5), (x + 6, y, 7, 3), (x + 4, y + 2, 9, 1), (x + 13, y + 2, 2, 2), (x + 15, y + 1, 6, 2), (x + 6, y + 14, 14, 2))
    s.part('blue', (x + 4, y + 4, 18, 10)); s.dot('ink', (x + 5, y + 5, 16, 8)); s.dot('cyan', (x + 7, y + 9, 4, 1), (x + 15, y + 9, 4, 1))
def nightshift_compact(breath=0, body=0):
    """Hugging his knees with his hood up, both cans on the floor."""
    s = Actor(4); x = 4; s.part('purple', (x + 6, 30 - body, 14, 9 + body)); hooded(s, 4 - breath); s.loose()
    s.part('bdark', (x + 8, 36, 4, 3)); s.part('bdark', (x + 14, 36, 4, 3))
    s.part('purple', (x + 4, 32 - body, 18, 3)); s.part('blue', (x + 10, 32 - body, 3, 3)); s.part('blue', (x + 13, 32 - body, 3, 3))
    s.part('can', (1, 33, 4, 6)); s.dot('grey', (1, 33, 4, 1)); s.dot('yellow', (2, 35, 1, 2), (3, 36, 1, 2))
    s.place(CAN, (2.5, 4.5), (34.5, 34.5), 0)
    return s

# ---------------------------------------------------------------- Janitor
def cap(s, x, y=0, lift=0):
    y -= lift; s.part('teal', (x + 6, 7 + y, 13, 4), (x + 4, 9 + y, 17, 4)); s.part('teal', (x + 2, 13 + y, 23, 2)); s.dot('white', (x + 11, 9 + y, 3, 2))
def puddle(s, x0, x1): s.part('sky', (x0, 38, x1 - x0, 1), (x0 + 3, 37, x1 - x0 - 6, 1)); s.dot('white', (x0 + 4, 37, 5, 1), (x1 - 9, 38, 5, 1))
def janitor_ko(hit=0, at=None, ang=0, sit=0, h=0, lift=0, broom=None, sign=None, wet=(-14, 4), splash=0, dust=0):
    s = Stage(); puddle(s, *wet)
    if dust: s.dot('steam', (54 + dust * 3, 37 - dust, 4, 3), (60 + dust * 3, 38, 3, 1))
    if splash: k = splash; s.part('sky', *[(a - k * 3 * d, b - (6, 9, 6)[k - 1] - e, 2, 2) for a, b, d, e in ((-4, 36, 1, 0), (0, 34, 1, 5), (32, 36, -1, 0), (28, 34, -1, 5))])
    if hit: p = mv.janitor(dx=-2, hx=-2, eyes='open'); xface(p, -2); paste(s, p); return s
    if broom and broom[3:]: s.place(BROOM, (4, 12), broom[:2], broom[2])                  # behind him
    if at:
        p = Actor(2, 0, 0, 0, ((-1, 0), (2, 0))); p.body('teal'); p.head(0, 'line'); blank(p); cap(p, 2); p.torso(); p.back('blue', (0, 23), 28); p.front('blue', (26, 23), 28)
        turned(s, p, (15, 24), at, ang); xeyes(s, 2, (15, 24), at, ang)
    if sit:
        s.x = 2; s.part('teal', (9, 31, 12, 8)); s.part('blue', (5, 32, 4, 3), (3, 34, 3, 3)); s.part('blue', (21, 32, 4, 3), (24, 34, 3, 3))
        p = Actor(2); p.head(5 + h, 'line'); xface(p, 2, 5 + h); cap(p, 2, 5 + h, lift); paste(s, p); soles(s, 2, 3)
    if broom and not broom[3:]: s.place(BROOM, (4, 12), broom[:2], broom[2])
    if sign: s.place(SIGN, (7.5, 12), (sign[0], sign[1]), sign[2])
    return s
def janitor_compact(breath=0, body=0):
    """Cross-legged, cap tipped low, hands on his knees, his broom on the floor."""
    s = Actor(2); s.place(BROOM, (4, 12), (44, 35), 270)
    s.part('teal', (9, 30 - body, 12, 9 + body)); s.part('teal', (3, 35, 24, 4), (5, 34, 20, 1)); s.part('bdark', (10, 36, 4, 3)); s.part('bdark', (16, 36, 4, 3))
    s.head(3 - breath, 'shut'); cap(s, 2, 2); s.loose()
    s.part('blue', (4, 32, 3, 3)); s.part('blue', (23, 32, 3, 3))
    return s

# ---------------------------------------------------------------- Courier
def tall(): return Stage(h=104, oy=64)                                                  # room above the scene, for things that leave it and come back
def lower(s, b): s.im.alpha_composite(b.im.crop((0, 40, 120, 104))); s.px = s.im.load()
def redcap(s, x, y): s.part('red', (x + 4, y, 15, 4), (x + 2, y + 2, 19, 4)); s.part('red', (x + 2, y + 6, 28, 2)); s.dot('white', (x + 10, y + 2, 3, 2))
def carton(s, top, eyes=None):
    """A big box, open side down, over his whole body. He looks out through its handle hole. It may still be partly above the scene."""
    b = tall(); x, y = 3, top; b.part('tan', (x - 5, y + 23, 5, 2)); b.part('tan', (x + 32, y + 23, 5, 2))
    b.part('card', (x, y, 32, 25)); b.dot('cream', (x + 14, y, 4, 3)); b.dot('tan', (x, y + 22, 32, 3))
    b.dot('ink', (x + 6, y + 5, 20, 8), (x + 7, y + 4, 18, 10))
    if eyes == 'x': cross(b, x + 9, y + 7, 'cyan'); cross(b, x + 18, y + 7, 'cyan')
    if eyes == 'wide': b.dot('cyan', (x + 9, y + 7, 4, 4), (x + 19, y + 7, 4, 4))
    if eyes == 'shut': b.dot('cyan', (x + 9, y + 9, 4, 1), (x + 19, y + 9, 4, 1))
    b.dot('white', (x + 3, y + 16, 8, 5)); b.dot('ink', (x + 5, y + 17, 4, 1), (x + 5, y + 19, 3, 1))
    b.dot('red', (x + 24, y + 15, 2, 3), (x + 22, y + 18, 6, 1), (x + 23, y + 19, 4, 1), (x + 24, y + 20, 2, 1))   # "this way up", pointing down
    lower(s, b)
def courier_ko(hit=0, him=None, hat=None, box=None, crate=None, eyes=None, dust=0):
    """him: dx, dy, crouch, lean, arms up. hat: top left of the loose cap. crate: top of the big box."""
    if hit: s = mv.courier(dx=-2, hx=-2, eyes='open'); xface(s, 2); return s
    s = Stage(); puff(s, dust, -3, 41)
    if him:
        dx, dy, c, hx, face = him; p = Actor(6, dx, dy, c, FLAT if not dy else ((-1, 0), (1, 0))); p.body('red'); p.head(0, face or 'line', 0, hx); p.torso()
        p.back('red', (3, 23)); p.front('red', (32, 23))
        if not face: xface(p, 6 + dx + hx, dy + c)
        paste(s, p)
    if crate is not None:
        carton(s, crate, eyes)
        if not him: soles(s, 6)
    if hat: b = tall(); redcap(b, *hat); lower(s, b)
    if box: s.place(BOX, (6, 4.5), box[:2], box[2])
    return s
def courier_compact(breath=0):
    """Sitting behind his biggest delivery, asleep with his chin on his folded arms."""
    s = Actor(2); s.part('bdark', (-2, 36, 5, 3)); s.part('bdark', (27, 36, 5, 3))                                 # a foot out on each side
    s.part('card', (3, 31, 24, 8)); s.dot('cream', (13, 32, 4, 4)); s.dot('tan', (3, 38, 24, 1))
    s.dot('white', (20, 34, 5, 3)); s.dot('ink', (21, 35, 3, 1))
    s.part('red', (1, 29, 28, 3))                                                       # arms folded on the lid
    s.head(4 - breath, 'shut'); redcap(s, 2, 8)
    return s

# ---------------------------------------------------------------- Scientist
def goggles(s, y=0, lens='sky'):
    s.part('dark', (5, 13 + y, 22, 1)); s.part('dark', (8, 10 + y, 7, 5)); s.part('dark', (17, 10 + y, 7, 5)); s.dot(lens, (9, 11 + y, 5, 3), (18, 11 + y, 5, 3)); s.dot('white', (9, 11 + y, 2, 1), (18, 11 + y, 2, 1))
def labcoat(s): s.dot('blue', (14, 28, 4, 2), (15, 30, 2, 1)); s.dot('steam', (15, 32, 1, 4), (18, 33, 3, 1))
ICE = [(1, 3, 30, 36), (-1, 6, 34, 33), (-3, 10, 38, 29), (5, 1, 12, 4), (21, 2, 6, 3)]
def scientist_ko(hit=0, him=(0, 0, 0), jar=None, level=5, liquid='bar', pour=0, ice=0, glint=0, dust=0):
    """ice: 1 to 3, how far the frost has grown down over him. jar: (centre x, y, angle) of the flask."""
    if hit: s = mv.scientist(dx=-2, hx=-2, eyes='open'); xface(s, -1); return s
    s = Stage(); dx, dy, hx = him; puff(s, dust, -6, 34)
    if ice:
        end = (19, 30, 39)[ice - 1] + dy
        rows = [(x + dx, y + dy, w, min(y + h + dy, end) - y - dy) for x, y, w, h in ICE if y + dy < end]
        if ice < 3: rows += [(x + dx, end, 4, n) for x, n in ((-2, 3), (6, 5), (15, 3), (22, 6), (30, 3))]
        s.part('sky', *rows)
        if ice == 3: s.dot('bar', (dx - 3, dy + 38, 38, 1), (dx + 34, dy + 24, 1, 14)); dy -= 2     # held up inside the block
    p = Actor(3, dx, dy, 0, ((-2, 0), (3, -1))); p.body('white'); labcoat(p); p.head(0, 'line', 0, hx); goggles(p); p.torso(); p.back('white', (1, 24)); p.front('white', (29, 24)); xface(p, 3 + dx + hx, dy); paste(s, p)
    if ice == 3:
        s.dx, s.dy = dx, dy + 2; s.dot('white', (-1, 12, 2, 8), (6, 3, 7, 1), (28, 5, 2, 3), (32, 14, 1, 5))
        if glint: a, b = ((2, 8), (29, 8))[glint - 1]; s.dot('white', (a, b - 3, 1, 7), (a - 3, b, 7, 1))
        s.loose()
    if pour: s.part('bar', *(((14, -2, 4, 8),) if pour == 1 else ((8, 6, 17, 3), (6, 8, 4, 4), (22, 8, 5, 5), (14, -2, 4, 9))))
    if jar: s.place(flask(liquid, level), (30.5, 29), jar[:2], jar[2])
    return s
def scientist_compact(breath=0, body=0):
    """Sitting wrapped in his lab coat like a blanket, goggles over his eyes like a sleep mask."""
    s = Actor(3); b = body
    s.part('white', (7, 28 - b, 18, 4), (4, 30 - b, 24, 6), (2, 34, 28, 5)); s.dot('steam', (2, 38, 28, 1), (15, 31, 1, 7), (6, 35, 1, 3), (25, 35, 1, 3))
    s.part('bdark', (9, 36, 4, 3)); s.part('bdark', (18, 36, 4, 3))                                             # toes out at the bottom
    s.head(3 - breath, 'shut'); goggles(s, 7); s.dot('ink', (9, 20, 5, 1), (18, 20, 5, 1)); s.loose()
    s.place(flask(), (30.5, 34.5), (38.5, 38.5), 0)
    return s

BREATH = [(1300, D()), (300, D(body=1)), (1300, D(body=1, breath=1)), (600, D(breath=1))]
STATES = dict(
    gamer=dict(
        ko=('Out of Lives', 'Flips through the air and lands flat on his back, his controller drops onto his belly, and his last heart breaks.', gamer_ko, [
            (90, D()),
            (80, D(at=(16, 20), ang=-30, ctl=(39, 19, 45))),
            (80, D(at=(14, 13), ang=-100, ctl=(42, 7, 100))),
            (80, D(at=(13, 9), ang=-180, ctl=(44, -3, 160))),
            (80, D(at=(13, 9), ang=-255, ctl=(44, -9, 220))),
            (80, D(at=(14, 13), ang=-330, ctl=(43, -11, 280))),
            (70, D(at=(16, 22), ang=-400, ctl=(41, -7, 320))),
            (80, D(flat=1, ctl=(41, 2, 360), dust=1)),
            (80, D(flat=3, ctl=(40, 14, 360), dust=2)),
            (90, D(flat=1, ctl=(40, 25, 360))),
            (80, D(flat=1, ctl=(40, 23, 360))),
            (90, D(flat=1, ctl=(40, 25, 360), life=(9, 9))),
            (140, D(flat=1, ctl=(40, 25, 360), life=(9, 7))),
            (130, D(flat=1, ctl=(40, 25, 360), life=(9, 7, 1))),
            (110, D(flat=1, ctl=(40, 25, 360), life=(9, 7, 2))),
            (420, D(flat=1, ctl=(40, 25, 360), light='dark', life=(9, 7, 3)))]),
        compact=('On Pause', 'Sits back on his hands with his headset on and his controller switched off beside him.', gamer_compact, BREATH)),
    nightshift=dict(
        ko=('Caffeine Crash', 'Sways, runs out of energy all at once, and folds up on the floor with his bottom in the air.', nightshift_ko, [
            (90, D(up=(-2, 0, -2, 0), can=(35, 26, 30))),
            (90, D(up=(-3, 0, -3, 0), can=(39, 18, 110), empty=(1, 36, 0))),
            (90, D(up=(0, 0, 2, 0), can=(43, 17, 200), empty=(-4, 37, -90))),
            (90, D(up=(1, 0, 3, 1), can=(46, 27, 300), empty=(-7, 36, -180))),
            (90, D(up=(0, 0, -2, 0), can=(46, 36.5, 450), empty=(-9, 37, -270))),
            (110, D(up=(0, 0, -3, 1), can=(46, 35, 450), empty=(-10, 37, -270))),
            (90, D(turn=(20, 36, -20), can=(46, 36.5, 450), empty=(-10, 37, -270))),
            (80, D(turn=(24, 31, -50), can=(46, 36.5, 450), empty=(-10, 37, -270), spill=1)),
            (90, D(down=3, can=(46, 36.5, 450), empty=(-10, 37, -270), spill=1, dust=1)),
            (90, D(down=1, can=(46, 36.5, 450), empty=(-10, 37, -270), spill=2, dust=2)),
            (120, D(down=2, can=(46, 36.5, 450), empty=(-10, 37, -270), spill=2)),
            (140, D(down=1, can=(46, 36.5, 450), empty=(-10, 37, -270), spill=3)),
            (530, D(down=1, can=(46, 36.5, 450), empty=(-10, 37, -270), spill=4))]),
        compact=('Power Nap', 'Hugs his knees with his hood up and both cans on the floor.', nightshift_compact, BREATH)),
    janitor=dict(
        ko=('Slip Hazard', 'Slips on his own clean floor, and the warning sign turns up too late.', janitor_ko, [
            (90, D(hit=1)),
            (80, D(at=(10, 22), ang=-20, broom=(32, 18, 330))),
            (80, D(at=(7, 16), ang=-60, broom=(30, 6, 270), wet=(-14, 14), splash=1)),
            (90, D(at=(9, 13), ang=-90, broom=(24, -5, 180), wet=(-14, 24), splash=2)),
            (80, D(at=(12, 18), ang=-60, broom=(14, -10, 135), wet=(-10, 30))),
            (80, D(sit=1, h=1, broom=(3, -6, 110), wet=(-6, 36), splash=1)),
            (80, D(sit=1, h=-1, lift=4, broom=(-4, 6, 90, 1), wet=(-6, 36), splash=2)),
            (80, D(sit=1, lift=3, broom=(-6, 21, 90, 1), wet=(-6, 36), splash=3)),
            (80, D(sit=1, broom=(-6, 35, 90, 1), wet=(-6, 36))),
            (80, D(sit=1, broom=(-6, 35, 90, 1), wet=(-6, 36), sign=(47, -10, 0))),
            (70, D(sit=1, broom=(-6, 35, 90, 1), wet=(-6, 36), sign=(47, 6, 0))),
            (90, D(sit=1, h=-1, lift=1, broom=(-6, 35, 90, 1), wet=(-6, 36), sign=(47, 27, 0), dust=1)),
            (90, D(sit=1, broom=(-6, 35, 90, 1), wet=(-6, 36), sign=(47, 26, 0), dust=2)),
            (630, D(sit=1, broom=(-6, 35, 90, 1), wet=(-6, 36), sign=(47, 27, 0)))]),
        compact=('Break Time', 'Sits cross-legged with his cap tipped low and his broom on the floor beside him.', janitor_compact, BREATH)),
    courier=dict(
        ko=('This Way Up', 'A big box drops over him upside down, and his cap lands on top.', courier_ko, [
            (90, D(hit=1)),
            (90, D(him=(-4, -3, 0, -3, ''), hat=(0, -5), box=(39, 20, 45))),
            (90, D(him=(-5, -3, 0, -3, ''), hat=(1, -15), box=(45, 14, 90))),
            (90, D(him=(-4, 0, 1, 0, ''), hat=(4, -27), box=(49, 21, 135))),
            (100, D(him=(-2, 0, 0, 0, 'wide'), box=(50, 34, 180), crate=-44)),
            (50, D(him=(-1, 0, 0, 0, 'wide'), box=(50, 32, 180), crate=-27)),
            (50, D(him=(0, 0, 1, 0, 'wide'), box=(50, 34, 180), crate=-7)),
            (90, D(crate=14, box=(50, 34, 180), dust=1)),
            (80, D(crate=13, box=(50, 33, 180), dust=2)),
            (140, D(crate=14, box=(50, 34, 180), eyes='wide')),
            (80, D(crate=14, box=(50, 34, 180), eyes='shut', hat=(6, -27))),
            (70, D(crate=14, box=(50, 34, 180), eyes='x', hat=(6, -15))),
            (90, D(crate=14, box=(50, 34, 180), eyes='x', hat=(6, 5))),
            (90, D(crate=14, box=(50, 34, 180), eyes='x', hat=(6, 3))),
            (500, D(crate=14, box=(50, 34, 180), eyes='x', hat=(6, 5)))]),
        compact=('Off the Clock', 'Naps behind his biggest delivery, with his chin on his folded arms.', courier_compact, [(1600, D()), (1900, D(breath=1))])),
    scientist=dict(
        ko=('Frozen Solid', 'His flask flies up, tips over him, and freezes him in a block of ice.', scientist_ko, [
            (90, D(hit=1)),
            (80, D(him=(-3, -1, -2), jar=(34, 16, 20), liquid='can')),
            (80, D(him=(-3, -3, -3), jar=(32, 3, 70), liquid='can')),
            (80, D(him=(-3, -4, -3), jar=(26, -9, 120), liquid='can')),
            (90, D(him=(-2, -4, -2), jar=(16, -10, 180))),
            (80, D(him=(-1, -4, -1), jar=(16, -10, 180), level=3, pour=1)),
            (80, D(him=(0, -4, 0), jar=(16, -10, 180), level=1, pour=2)),
            (80, D(him=(0, -4, 0), jar=(24, -9, 225), level=1, ice=1)),
            (80, D(him=(0, -4, 0), jar=(35, -2, 290), level=1, ice=2)),
            (90, D(him=(0, -3, 0), jar=(44, 12, 340), level=1, ice=3)),
            (90, D(jar=(50, 28, 360), level=1, ice=3, dust=1)),
            (80, D(him=(0, -1, 0), jar=(51, 33, 360), level=1, ice=3, dust=2)),
            (100, D(jar=(51, 31, 360), level=1, ice=3)),
            (90, D(jar=(51, 33, 360), level=1, ice=3, glint=1)),
            (90, D(jar=(51, 33, 360), level=1, ice=3, glint=2)),
            (440, D(jar=(51, 33, 360), level=1, ice=3))]),
        compact=('Lab Coat Blanket', 'Wraps himself in his lab coat, with his goggles on like a sleep mask.', scientist_compact, BREATH)))
