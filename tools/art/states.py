# Knockout and compacting art for the 3v3 fights. Run: python3 tools/art/states.py (needs Pillow)
# Writes <id>.ko.png, <id>.compact.png and states.json to assets/sprites/<family>/. Frames are 120x64, like the attack
# strips. A knockout plays once and ends on a pose that can be held or faded out. Compacting is a seamless loop: the agent just rests, almost still,
# so it doesn't distract from the fight.
# STATES[family][id][state] = name, line, pose function, frames [(ms, settings)]. The three starters are here, with the shared
# helpers. The other 15 are in states_clawd.py, states_codex.py and states_spark.py, each with its own STATES[id][state].
# Name families to rebuild only those: python3 tools/art/states.py clawd
import importlib, json, math, os, sys
import draw
from moves import Stage, strip
from clawd_moves import MUG
from codex_moves import Actor as Codex, LAMP, bug
from spark_moves import Actor as Spark, TELE, move
D = dict
NAME = {}                                                                               # colour value -> palette name, to redraw a finished pose turned
def names(): NAME.update({draw.rgba(c): c for c in reversed(list(draw.PAL))})

def cross(s, x, y, c='ink'):
    """A 5x5 X for a knocked-out eye."""
    s.dot(c, *[(x + i, y + j, 1, 1) for i in range(5) for j in range(5) if i in (j, 4 - j)])
def crosses(s, eyes, pivot, at, ang):
    """Knocked-out eyes on a turned body: they move with it, but stay crisp."""
    a = math.radians(ang)
    for x, y in eyes: x -= pivot[0]; y -= pivot[1]; cross(s, round(at[0] + x * math.cos(a) - y * math.sin(a) - 2.5), round(at[1] + x * math.sin(a) + y * math.cos(a) - 2.5))
def turned(s, pose, pivot, at, ang):
    """Paint a finished pose, turned. Its outer outline is dropped first, because place() redraws it."""
    names(); w, h = pose.im.size; px = pose.px; inside = {}
    clear = lambda x, y: not (0 <= x < w and 0 <= y < h) or px[x, y][3] == 0
    for x in range(w):
        for y in range(h):
            if clear(x, y): continue
            c = NAME[px[x, y]]
            if c == 'ink' and any(clear(x + i, y + j) for i in (-1, 0, 1) for j in (-1, 0, 1)): continue
            inside[x - pose.ox, y - pose.oy] = c
    s.place([(c, (x, y, 1, 1)) for (x, y), c in inside.items()], pivot, at, ang)
def twinkle(s, x, y, c='gold'): s.dot(c, (x, y - 1, 1, 3), (x - 1, y, 3, 1))
def steam(s, x, y, k): s.dot('steam', *[(x + i + (j + k) // 2 % 2, y - j, 1, 1) for i in (0, 3) for j in range(6 - (i > 0))])

# ---------------------------------------------------------------- Barista
def barista_body(s, legs=(5, 5, 5, 5), eyes='happy', stub=True):
    s.clawd(4, legs=legs, arms=((1, 26, 3, 4), *(((26, 26, 3, 4),) if stub else ())))
    if eyes != 'cross': s.eyes(eyes, dy=-2 if eyes == 'happy' else 0)
    s.part('green', (7, 13, 16, 4), (4, 16, 22, 2)); s.dot('white', (14, 14, 2, 2))
    s.dot('green', (7, 29, 16, 5), (10, 27, 10, 2))
def barista_ko(at=(15, 26), ang=0, legs=(5, 5, 5, 5), eyes='cross', mug=None, wisp=None, dust=0, held=False):
    """at: where the body's centre is. mug: (centre x, y, angle)."""
    pose = Stage(); barista_body(pose, legs, eyes, not held); s = Stage()
    if held:
        s.dx, s.dy = at[0] - 15, at[1] - 26; barista_body(s, legs, eyes, False)
        for c, *r in MUG: (s.dot if c in ('ink', 'brown', 'green') else s.part)(c, *r)
        s.arm((24, 26, 5, 3), join=((23, 26, 1, 3),)); s.loose()
    else: turned(s, pose, (15, 26), at, ang); crosses(s, ((8.5, 23.5), (21.5, 23.5)), (15, 26), at, ang)
    if mug: s.place(MUG, (34.5, 26), (mug[0] + .5, mug[1]), mug[2])
    if wisp is not None: steam(s, 14, -4, wisp)
    if dust: s.dot('steam', (-2 - dust * 3, 37 - dust, 4, 3), (-7 - dust * 3, 38, 3, 1), (29 + dust * 3, 37 - dust, 4, 3), (35 + dust * 3, 38, 3, 1))
    return s
def barista_compact(breath=0, wisp=0):
    """Legs folded under him, like a cat, with his mug on the floor."""
    s = Stage(); n = breath; s.clawd(4, 24 - n, legs=(n,) * 4, arms=((1, 34 - n, 3, 4), (26, 34 - n, 3, 4))); s.eyes('shut', dy=-1)
    s.part('green', (7, 18 - n, 16, 4), (4, 21 - n, 22, 2)); s.dot('white', (14, 19 - n, 2, 2))
    s.dot('green', (7, 34 - n, 16, 5), (10, 32 - n, 10, 2))
    s.place(MUG, (34.5, 32), (38.5, 39), 0)
    s.dot('steam', (38 + wisp % 2, 23, 1, 1), (39 - wisp % 2, 24, 1, 1))
    return s

# ---------------------------------------------------------------- Tracer
def tracer_head(s, h, eyes, hx=0, face=None):
    s.head(h, 'line' if face else eyes, 0, hx)
    if face: s.dot('ink', (7, 16, 16, 8)); face(s)
    s.part('coat', (8, 8, 14, 3), (6, 10, 18, 3)); s.part('dark', (5, 13, 20, 2)); s.dot('coat', *[(x, 13, 1, 2) for x in range(7, 25, 3)])
FACES = dict(
    cross=lambda s: (cross(s, 8, 17, 'cyan'), cross(s, 16, 17, 'cyan')),
    noise=lambda s: s.dot('cyan', (8, 17, 3, 1), (14, 17, 6, 1), (10, 19, 7, 1), (19, 19, 2, 1), (8, 21, 4, 1), (15, 21, 3, 1), (11, 22, 8, 1)),
    line=lambda s: s.dot('white', (8, 19, 14, 2)), spot=lambda s: s.dot('white', (14, 19, 2, 2)), off=lambda s: None)
def lamp(s, x, y, a, lit=0):
    if lit and not a: s.dot('beam', *[(x + 9 + i, y - i // 3, 1, 5 + min(i // 3 + 1, 38 - y - 4) + i // 3 - 1) for i in range(12)])
    s.place(LAMP, (4.5, 2.5), (x + 4.5, y + 2.5), a)
def tracer_ko(dx=0, dy=0, c=0, h=0, hx=0, face='cross', feet=((0, 0), (0, 0)), arms='up', torch=(26, 34, 0), lit=0, pest=None, dust=0):
    s = Codex(2, dx, dy, c, feet); s.body('coat'); s.dot('grey', (14, 28, 1, 8))
    if arms == 'down': w = 2 * (c == 3); s.part('coat', (6, 30, 3, 3), (21, 30, 3, 3)); s.part('blue', (4 - w, 32, 3, 3)); s.part('blue', (23 + w, 32, 3, 3))
    tracer_head(s, h, 'line', hx, FACES[face]); s.torso()
    if c == 3:                                                                          # sitting: his soles face us
        s.bob = 0; s.part('bdark', (10, 36, 5, 3)); s.part('bdark', (17, 36, 5, 3)); s.bob = c
    if arms == 'up': s.back('coat', (1, 25)); s.front('coat', (24, 25))
    s.loose(); lamp(s, *torch, lit)
    if pest: bug(s, *pest)
    if dust: s.dot('steam', (0 - dust * 3, 37 - dust, 4, 3), (-5 - dust * 3, 38, 3, 1), (27 + dust * 3, 36 - dust, 4, 3))
    return s
def tracer_compact(breath=0, back=0):
    """Lying on his front with his chin on his hands. breath lifts his head, back lifts his jacket."""
    s = Codex(8)
    s.part('bdark', (-9, 36, 4, 3)); s.part('bdark', (-7, 35, 4, 3))                    # feet behind him
    s.part('coat', (-3, 31 - back, 17, 8 + back)); s.dot('dark', (-3, 38, 17, 1))
    s.head(9 - breath, 'shut'); s.dx = 6
    s.part('coat', (8, 8, 14, 3), (6, 10, 18, 3)); s.part('dark', (5, 13, 20, 2)); s.dot('coat', *[(x, 13, 1, 2) for x in range(7, 25, 3)])
    s.loose()
    s.part('blue', (15, 36, 4, 3)); s.part('blue', (23, 36, 4, 3))                      # hands under his chin
    lamp(s, 38, 34, 0)
    return s

# ---------------------------------------------------------------- Astronomer
def hat(s, x=0, y=0, k=0):
    """x, y: how far the hat is from his head."""
    m = lambda *r: [(a + x + k, b + y, w, h) for a, b, w, h in r]
    s.part('hat', *m((12, 11, 11, 2), (13, 9, 9, 2), (15, 6, 7, 3), (17, 4, 6, 2), (20, 3, 6, 2), (25, 4, 2, 3))); s.part('hat', *m((7, 13, 20, 2)))
    s.dot('gold', *m((15, 9, 1, 3), (14, 10, 3, 1), (19, 6, 1, 3), (18, 7, 3, 1)))
def astronomer_ko(at=(17, 22), ang=0, eyes='cross', cap=(0, 0), scope=None, feet=((11, 37), (21, 37)), orbit=None, dust=0):
    """at: centre of the star. cap: the hat's offset from its place on the still. scope: (x, y, angle) of the telescope's middle."""
    pose = Spark(17, 22, 15, 14); pose.eyes('none' if eyes == 'cross' else eyes)
    star = Stage()                                                                      # the star alone: his feet fall on their own
    for x, y in pose.cells_: star.px[x + 40, y + 24] = pose.px[x + 40, y + 24]
    s = Stage()
    for x, y in feet: s.part('sblue', (x, y, 2, 2))
    names(); s.place([(NAME[star.px[x + 40, y + 24]], (x, y, 1, 1)) for x, y in pose.cells_], (17, 22), at, ang)
    if eyes == 'cross': crosses(s, ((13.5, 21.5), (21.5, 21.5)), (17, 22), at, ang)
    if orbit is not None:                                                               # stars circle his head; the far ones pass behind the hat
        for i in range(3):
            x, y = ((-14, 1), (-8, -3), (1, -5), (10, -4), (15, 0), (12, 4))[(orbit + i * 2) % 6]; twinkle(s, 15 + x, 3 + y, ('gold', 'syel', 'gold')[i])
    hat(s, *cap)
    if scope: s.place(TELE, (7.5, 3), scope[:2], scope[2])
    if dust: s.dot('steam', (-1 - dust * 3, 37 - dust, 4, 3), (-6 - dust * 3, 38, 3, 1), (31 + dust * 3, 37 - dust, 4, 3), (37 + dust * 3, 38, 3, 1))
    return s
def astronomer_compact(breath=0, hands=0):
    """Sitting on the ground, eyes shut, with his hat hung on the upright telescope."""
    s = Spark(17, 22, 15, 14, 0, 3 - breath, 0, 0, (0, 0, 0)); s.eyes('shut'); s.loose()
    for x in (10, 20): s.part('sblue', (x, 36, 3, 3))                                    # feet stretched out on the floor
    s.hand(6, 30 - hands); s.hand(26, 30 - hands)
    s.place(TELE, (0, 3), (45, 39), -90); hat(s, 28, 9)
    return s

STATES = dict(
    clawd=dict(barista=dict(
        ko=('Not a Drop', 'Flips onto his back with his legs in the air, and his mug lands on his feet without spilling.', barista_ko, [
            (90, D(at=(12, 26), eyes='squint', held=True)),
            (80, D(at=(9, 22), ang=-30, mug=(30, 12, 30))),
            (80, D(at=(7, 15), ang=-75, mug=(28, 2, 100))),
            (80, D(at=(9, 14), ang=-125, mug=(25, -6, 190))),
            (80, D(at=(13, 20), ang=-160, mug=(21, -9, 280))),
            (90, D(at=(15, 26), ang=-180, legs=(3, 5, 5, 3), mug=(17, -8, 345), dust=1)),
            (80, D(at=(15, 25), ang=-180, mug=(15, 0, 360), dust=2)),
            (110, D(at=(15, 26), ang=-180, legs=(5, 4, 4, 5), mug=(15, 7, 360))),
            (110, D(at=(15, 26), ang=-180, legs=(3, 5, 5, 5), mug=(15, 6, 360))),
            (110, D(at=(15, 26), ang=-180, legs=(5, 5, 5, 3), mug=(15, 6, 360))),
            (110, D(at=(15, 26), ang=-180, legs=(3, 5, 5, 5), mug=(15, 6, 360), wisp=0)),
            (220, D(at=(15, 26), ang=-180, legs=(3, 5, 5, 3), mug=(15, 6, 360), wisp=1)),
            (220, D(at=(15, 26), ang=-180, legs=(3, 5, 5, 3), mug=(15, 6, 360), wisp=2)),
            (240, D(at=(15, 26), ang=-180, legs=(3, 5, 5, 3), mug=(15, 6, 360), wisp=3))]),
        compact=('Coffee Break', 'Settles down with his legs tucked under him and his mug beside him.', barista_compact,
            [(1000, D()), (800, D(breath=1)), (900, D(breath=1, wisp=1)), (700, D(wisp=1))]))),
    codex=dict(tracer=dict(
        ko=('Lost Signal', 'His screen cuts out like an old TV, he slumps to the floor, and the bug he was chasing gets away.', tracer_ko, [
            (90, D(dx=-2, hx=-2, face='cross', torch=(25, 24, -30))),
            (90, D(dx=-4, dy=-3, hx=-3, face='noise', torch=(28, 15, -120))),
            (90, D(dx=-5, dy=-4, hx=-3, face='cross', torch=(31, 12, -210))),
            (80, D(dx=-5, c=1, hx=-2, face='noise', torch=(34, 20, -300))),
            (90, D(dx=-5, c=0, hx=0, face='noise', arms='down', torch=(35, 34, 0), lit=1)),
            (90, D(dx=-5, face='line', arms='down', torch=(35, 32, 0), lit=0)),
            (120, D(dx=-5, face='line', arms='down', torch=(36, 34, 0), lit=1)),
            (90, D(dx=-5, face='spot', arms='down', torch=(36, 34, 0), lit=1)),
            (80, D(dx=-5, c=2, h=3, face='spot', arms='down', feet=((2, 0), (3, 0)), torch=(36, 34, 0), lit=1)),
            (90, D(dx=-5, c=3, h=6, face='off', arms='down', torch=(36, 34, 0), dust=1)),
            (80, D(dx=-5, c=3, h=5, face='off', arms='down', torch=(36, 34, 0), lit=1, pest=(12, 4, 0), dust=2)),
            (90, D(dx=-5, c=3, h=6, face='off', arms='down', torch=(36, 34, 0), pest=(9, 2, 1))),
            (100, D(dx=-5, c=3, h=6, face='off', arms='down', torch=(36, 34, 0), pest=(6, 9, 0))),
            (130, D(dx=-5, c=3, h=6, face='off', arms='down', torch=(36, 34, 0), pest=(7, 9, 1))),
            (130, D(dx=-5, c=3, h=6, face='off', arms='down', torch=(36, 34, 0), pest=(8, 9, 0))),
            (260, D(dx=-5, c=3, h=6, face='off', arms='down', torch=(36, 34, 0), pest=(9, 9, 1)))]),
        compact=('Sleep Mode', 'Lies on his front with his chin on his hands, flashlight off.', tracer_compact,
            [(1300, D()), (300, D(back=1)), (1300, D(back=1, breath=1)), (500, D(breath=1))]))),
    spark=dict(astronomer=dict(
        ko=('Fallen Star', 'Tumbles out of the sky with his hat and telescope, and ends up seeing stars.', astronomer_ko, [
            (90, D(at=(14, 21), ang=-10, eyes='wide', cap=(-4, -3), scope=(31, 22, -40), feet=((8, 35), (18, 35)))),
            (90, D(at=(12, 15), ang=-45, cap=(-4, -14), scope=(34, 14, -110), feet=((6, 31), (16, 32)))),
            (90, D(at=(12, 12), ang=-120, cap=(-3, -22), scope=(37, 9, -190), feet=((5, 28), (17, 30)))),
            (90, D(at=(13, 13), ang=-200, cap=(-2, -24), scope=(40, 14, -270), feet=((5, 31), (21, 32)))),
            (90, D(at=(15, 17), ang=-290, cap=(-1, -23), scope=(43, 25, -330), feet=((3, 34), (27, 34)))),
            (100, D(at=(17, 25), ang=-372, cap=(-1, -18), scope=(46, 35, -360), feet=((0, 35), (32, 35)), dust=1)),
            (80, D(at=(17, 24), ang=-372, cap=(-2, -11), scope=(46, 33, -360), feet=((-1, 37), (33, 37)), dust=2)),
            (90, D(at=(17, 25), ang=-372, cap=(-2, -3), scope=(46, 35, -360), feet=((-1, 37), (33, 37)))),
            (90, D(at=(17, 25), ang=-372, cap=(-2, 4), scope=(46, 35, -360), feet=((-1, 37), (33, 37))))] +
            [(120, D(at=(17, 25), ang=-372, cap=(-2, 3), scope=(46, 35, -360), feet=((-1, 37), (33, 37)), orbit=i)) for i in range(7)]),
        compact=('Stargazer’s Nap', 'Sits on the ground with his eyes shut and his hat hung on his telescope.', astronomer_compact,
            [(1300, D()), (300, D(hands=1)), (1400, D(hands=1, breath=1)), (600, D(breath=1))]))))

def build(only=()):
    for family, agents in STATES.items():
        if only and family not in only: continue
        agents = {**agents, **importlib.import_module('states_' + family).STATES}
        meta = {}
        for n, states in agents.items():
            meta[n] = {}
            for state, (name, line, pose, frames) in states.items():
                ims = [pose(**k).im for _, k in frames]
                assert all(im.size == (120, 64) and not set(im.getchannel('A').tobytes()) - {0, 255} for im in ims)
                strip(ims).save(os.path.join(draw.OUT, family, f'{n}.{state}.png'))
                meta[n][state] = dict(name=name, line=line, ms=[ms for ms, _ in frames])
                print(n, state, len(frames), 'frames', sum(meta[n][state]['ms']), 'ms')
        json.dump(meta, open(os.path.join(draw.OUT, family, 'states.json'), 'w'), indent=1, ensure_ascii=False)
if __name__ == '__main__': build(sys.argv[1:])
