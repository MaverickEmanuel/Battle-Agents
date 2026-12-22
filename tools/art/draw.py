# Shared drawing code, the Clawd sprites, and the build for all 18. Codex and Spark are in codex.py and spark.py.
# Run: python3 tools/art/draw.py (needs Pillow)
# Style guide: docs/art-style.md. Writes to assets/sprites/<family>/: <slot>.1x.png, <slot>.png (16x),
# <slot>.idle.png (idle frames side by side) and idle.json (milliseconds per frame).
# A sprite is a stack of parts. part() paints a shape plus its 1px navy outline over what is below;
# dot() paints flat pixels with no outline. Rects are (x, y, w, h).
import json, os
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
OUT = os.path.join(ROOT, 'assets', 'sprites')
S = 40
PAL = dict(
    ink='#0b0d1c', skin='#d97757', shade='#b9512a',
    white='#fbf7ec', cream='#f3dfb0', brown='#5b3018', tan='#a5672f',
    green='#1f6b3f', grey='#8d93a3', dark='#474b5c', purple='#8a3ffc',
    gold='#f2b51d', yellow='#ffd60a', orange='#ff7a00', lime='#b6f23c',
    red='#e0222f', navy='#2b3a80', sky='#a9e4ff', steam='#aab6cc')
rgba = lambda c: tuple(int(PAL[c][i:i + 2], 16) for i in (1, 3, 5)) + (255,)

class Sprite:
    def __init__(s, bob=0): s.bob = bob; s.im = Image.new('RGBA', (S, S)); s.px = s.im.load()
    def put(s, x, y, c):
        y += s.bob   # moves everything; clawd() shortens the legs to match, so the feet stay planted
        assert 0 <= x < S and 0 <= y < S, (x, y, c)
        s.px[x, y] = rgba(c)
    @staticmethod
    def cells(rects): return {(i, j) for x, y, w, h in rects for i in range(x, x + w) for j in range(y, y + h)}
    def dot(s, c, *rects):
        for x, y in s.cells(rects): s.put(x, y, c)
    def part(s, c, *rects, round=False):
        m = s.cells(rects)
        for x, y in m:
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    if round and dx and dy: continue
                    if (x + dx, y + dy) not in m: s.put(x + dx, y + dy, 'ink')
        for x, y in m: s.put(x, y, c)

    # --- Clawd. (x, y) is the top-left of the 22x15 body fill; it stands when y == 19. ---
    LEGS = (1, 6, 13, 18)
    def clawd(s, x, y=19, legs=(5, 5, 5, 5), arms=()):
        """legs: length of each leg. arms: extra rects merged into the silhouette (arms at the sides)."""
        s.x, s.y = x, y
        s.part('skin', (x, y, 22, 15), *[(x + l, y + 15, 3, n - (s.bob if y == 19 else 0)) for l, n in zip(s.LEGS, legs)], *arms)
        s.dot('shade', (x, y + 14, 22, 1))
    def eye(s, i, kind='open', dx=0, dy=0):
        x, y = s.x + (3, 16)[i] + dx, s.y + 3 + dy
        if kind == 'open': s.dot('ink', (x, y, 3, 5))
        if kind == 'shut': s.dot('ink', (x - 1, y + 3, 5, 1))
        if kind == 'happy': s.dot('ink', (x, y + 1, 3, 1), (x - 1, y + 2, 1, 2), (x + 3, y + 2, 1, 2))
    def eyes(s, kind='open', dx=0, dy=0): s.eye(0, kind, dx, dy); s.eye(1, kind, dx, dy)
    def arm(s, *rects, join=()):
        """An arm in front of the body. join: rects that reopen the outline at the shoulder."""
        s.part('skin', *rects); s.dot('skin', *join)
    def lens(s, x, y):
        """9x9 magnifier ring with glass."""
        s.part('gold', (x + 2, y, 5, 9), (x + 1, y + 1, 7, 7), (x, y + 2, 9, 5), round=True)
        s.dot('sky', (x + 2, y + 2, 5, 5))

def barista(bob=0, steam=0):
    s = Sprite(bob); s.clawd(4, arms=((1, 26, 3, 4),)); s.eyes('happy', dy=-2)
    s.part('green', (7, 13, 16, 4), (4, 16, 22, 2)); s.dot('white', (14, 14, 2, 2))      # cap
    s.dot('green', (7, 29, 16, 5), (10, 27, 10, 2))                                    # apron
    s.part('white', (28, 22, 3, 1), (27, 22, 1, 9), (28, 30, 3, 1))                    # handle
    s.part('white', (31, 20, 7, 12)); s.dot('brown', (32, 20, 5, 2)); s.dot('green', (33, 25, 3, 3))                   # mug, coffee
    s.arm((24, 26, 5, 3), join=((23, 26, 1, 3),))                                      # fist closed round the handle
    s.bob = 0
    s.dot('steam', *[(x + (y + steam) // 2 % 2, y, 1, 1) for x in (32, 35) for y in range(10 + (x == 35), 17)])
    return s

def note(s, x, y): s.dot('purple', (x + 2, y, 1, 5), (x + 3, y, 2, 2), (x, y + 4, 3, 2))
def headphones(bob=0, t=2):
    s = Sprite(bob); s.clawd(9, legs=(5, 3 + (bob == 2) * 2, 5, 5), arms=((5, 29, 4, 4),)); s.eyes('shut')
    s.part('dark', (8, 15, 24, 2), (7, 16, 2, 5), (31, 16, 2, 5))                      # band
    s.part('purple', (5, 19, 4, 8)); s.part('purple', (31, 19, 4, 8))
    s.arm((31, 30, 5, 3), (33, 28, 3, 5), join=((30, 29, 1, 4),))                      # short L, hand under the ear cup
    s.bob = 0
    for x, k in ((3, t % 8), (32, (t + 4) % 8)): note(s, x + (k // 2 % 2), 8 - k)
    return s

def detective(bob=0, pose='stand', dx=0, eyes='open'):
    s = Sprite(bob); s.clawd(4, arms=((1, 26, 3, 4),)); s.eye(0, 'shut' if pose == 'look' else eyes); s.eye(1, eyes)
    s.dot('cream', (4, 29, 22, 5)); s.dot('brown', (4, 31, 22, 1)); s.dot('gold', (14, 30, 2, 3))   # coat, belt
    s.part('brown', (9, 8, 4, 2), (17, 8, 4, 2), (13, 9, 4, 1))                        # tied ear flaps
    s.part('tan', (8, 11, 14, 2), (6, 13, 18, 4)); s.part('tan', (2, 17, 26, 2))
    s.dot('brown', *[(x, y, 2, 2) for r, y in enumerate((11, 13, 15)) for x in range(8 - 2 * (r == 1), 23 - (r == 0) * 2, 4)], (2, 18, 26, 1))
    if pose == 'look':
        s.part('brown', (25, 28, 2, 2), (26, 30, 2, 2)); s.lens(17, 20); s.dot('ink', (20 + dx, 22, 3, 5), (25, 20, 1, 1))
        s.arm((25, 31, 5, 3))
    elif pose == 'raise':
        s.part('brown', (29, 26, 2, 4)); s.lens(24, 17); s.arm((25, 28, 6, 4), join=((24, 28, 1, 4),))
    else:
        s.part('brown', (31, 22, 2, 2), (30, 24, 2, 4)); s.lens(29, 13); s.dot('white', (31, 15, 2, 1), (31, 16, 1, 1))
        s.arm((25, 26, 6, 4), join=((24, 26, 1, 4),))
    return s

def hardhat(bob=0, lift=0, eyes='open'):
    s = Sprite(bob); s.clawd(5, arms=((2, 27, 3, 4),)); s.eyes(eyes)
    s.dot('orange', (5, 28, 22, 6)); s.dot('lime', (5, 30, 22, 2))
    s.part('yellow', (9, 11, 14, 3), (7, 13, 18, 4)); s.part('yellow', (4, 17, 24, 2)); s.dot('gold', (4, 18, 24, 1))
    s.part('yellow', (13, 9, 6, 8)); s.dot('yellow', (13, 17, 6, 1))
    s.bob -= lift
    s.part('grey', (30, 13, 2, 3), (35, 14, 2, 2), (30, 16, 7, 3), (32, 19, 3, 3), (31, 22, 3, 4), (30, 26, 3, 6))
    s.arm((27, 26, 5, 4), join=((26, 26, 1, 4),))
    return s

def rocket(rise=0, flame=0, kick=0, dx=0, eyes='open'):
    s = Sprite(-rise); n = (4, 2, 3)[flame]
    for x in (2, 33):
        s.part('orange', (x, 29, 5, 5), (x + 1, 34, 3, n)); s.dot('yellow', (x + 1, 29, 3, 4), (x + 2, 33, 1, n - 1))
        s.part('white', (x, 7, 5, 3), (x + 1, 4, 3, 3)); s.part('red', (x, 11, 5, 17)); s.dot('dark', (x, 26, 5, 2))
    s.clawd(9, 11, legs=((5, 3, 3, 5), (4, 4, 4, 4), (3, 5, 5, 3))[kick]); s.dot('dark', (9, 15, 22, 2))
    for x in (11, 23):
        s.dot('dark', (x, 12, 6, 7)); s.dot('sky', (x + 1, 13, 4, 5))
        s.dot('ink', (x + 2 + dx, 14, 2, 3) if eyes == 'open' else (x + 1, 16, 4, 1))
    s.arm((5, 22, 5, 4), join=((10, 22, 1, 4),)); s.arm((30, 22, 5, 4), join=((29, 22, 1, 4),))
    return s

def scholar(dx=0, flip=0, sway=0, eyes='open'):
    s = Sprite(); s.clawd(9)
    for x in (10, 23): s.dot('gold', (x, 20, 7, 8)); s.dot('skin', (x + 1, 21, 5, 6))
    s.dot('gold', (17, 23, 6, 1)); s.eyes(eyes, dx if eyes == 'open' else 0)
    s.part('navy', (10, 15, 20, 3)); s.part('navy', (5, 12, 30, 2))
    s.part('gold', (32 + sway, 19, 3, 4)); s.dot('gold', (33, 13, 1, 6))
    s.part('red', (7, 30, 26, 6))                                                      # cover
    top = lambda d: 31 if d == 0 else 30 if d == 1 or d > 8 else 29                    # pages curl down into the spine
    s.part('white', *[(x, top(d), 1, 34 - top(d)) for d in range(11) for x in (18 - d, 21 + d)], (19, 32, 2, 2))
    s.dot('red', (7, 35, 26, 1)); s.dot('steam', (19, 32, 2, 2), *[(x, y, w, 1) for x in (10, 23) for y, w in ((30, 7), (32, 5))])   # gutter, text
    if flip == 1: s.part('white', *[(21 + i, 28 - i // 2, 1, 6) for i in range(8)])
    if flip == 2: s.part('white', (19, 24, 2, 9))
    if flip == 3: s.part('white', *[(18 - i, 28 - i // 2, 1, 6) for i in range(8)])
    s.arm((5, 31, 3, 4)); s.arm((32, 31, 3, 4))
    return s

# --- Idle loops: (milliseconds, frame settings). The first frame is the still. ---
D = dict
IDLE = dict(
    barista=(barista, [(220, D(bob=i // 4, steam=i % 4)) for i in range(8)]),
    headphones=(headphones, [(130, D(bob=(0, 1, 2, 1)[i % 4], t=i)) for i in range(8)]),
    detective=(detective, [(600, D()), (600, D(bob=1)), (600, D()), (120, D(eyes='shut')), (500, D()), (600, D(bob=1)), (400, D()), (90, D(pose='raise')),
        (450, D(pose='look')), (300, D(pose='look', dx=-1)), (300, D(pose='look', dx=1)), (90, D(pose='raise'))]),
    hardhat=(hardhat, [(550, D()), (550, D(bob=1)), (550, D()), (120, D(eyes='shut')), (430, D()), (550, D(bob=1)),
        (130, D(lift=2)), (130, D()), (130, D(lift=2)), (300, D())]),
    rocket=(rocket, [(120, D(rise=(0, 0, 1, 1, 2, 2, 3, 3, 3, 2, 2, 1, 1, 0, 0, 0)[i], flame=i % 3, kick=(0, 0, 1, 1, 2, 2, 1, 1)[i % 8],
        dx=0, eyes='shut' if i == 12 else 'open')) for i in range(15)]),
    scholar=(scholar, [(450, D(dx=-1)), (450, D()), (450, D(dx=1)), (450, D(dx=-1)), (450, D()), (120, D(eyes='shut')), (400, D(dx=1)),
        (100, D(dx=1, flip=1)), (100, D(flip=2, sway=1)), (100, D(dx=-1, flip=3, sway=1))]))
if __name__ == '__main__':
    import codex, spark
    for family, idle in dict(clawd=IDLE, codex=codex.IDLE, spark=spark.IDLE).items():
        out = os.path.join(OUT, family); os.makedirs(out, exist_ok=True)
        for n, (f, seq) in idle.items():
            ims = [f(**k).im for _, k in seq]; p = os.path.join(out, n)
            ims[0].save(p + '.1x.png'); ims[0].resize((640, 640), 0).save(p + '.png')
            W = Image.new('RGBA', (S * len(ims), S))
            for i, im in enumerate(ims): W.paste(im, (i * S, 0))
            W.save(p + '.idle.png')
        json.dump({n: [ms for ms, _ in seq] for n, (f, seq) in idle.items()}, open(os.path.join(out, 'idle.json'), 'w'))
