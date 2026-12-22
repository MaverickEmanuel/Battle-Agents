# Hand-placed 40x40 Codex sprites. Uses Sprite from draw.py. h = head bob; the feet never move.
from draw import Sprite, PAL
PAL.update(blue='#4b7dff', bdark='#2f57d6', cyan='#4df3ff', coat='#2e3040', teal='#12b5a2',
           beam='#fff3a0', card='#cf9654', bar='#00b4e6', meter='#1fc24d', can='#7be021')
D = dict

class Codex(Sprite):
    def __init__(s, x): super().__init__(); s.x = x
    def body(s, c='blue', arms=()):
        """12x7 body plus feet. arms: rects merged into the body colour."""
        for f in (8, 14): s.part('bdark', (s.x + f, 36, 4, 3))
        s.part(c, (s.x + 7, 28, 12, 8), *arms)
    def head(s, h=0, eyes='open', dx=0):
        """26x16 cloud with a screen face. Leaves s.bob = h so headgear drawn next moves with it."""
        s.bob = h; x, y = s.x, 11
        s.part('blue', (x + 3, y + 3, 20, 11), (x + 1, y + 5, 24, 8), (x, y + 6, 26, 5), (x + 6, y, 7, 3), (x + 4, y + 2, 9, 1), (x + 15, y + 1, 6, 2), (x + 6, y + 14, 14, 2))
        s.dot('ink', (x + 5, y + 5, 16, 8), (x + 13, y + 3, 1, 1))
        for i, ex in enumerate((x + 8 + dx, x + 16 + dx)):
            k = eyes if isinstance(eyes, str) else eyes[i]
            s.dot('cyan', *dict(open=[(ex, y + 7, 2, 4)], shut=[(ex - 1, y + 9, 4, 1)], half=[(ex, y + 9, 2, 2)], wide=[(ex - 1, y + 7, 4, 4)],
                happy=[(ex, y + 8, 2, 1), (ex - 1, y + 9, 1, 1), (ex + 2, y + 9, 1, 1)], line=[(ex - 1, y + 8, 4, 2)])[k])

# Order: Caffeinated, Focus, Debug, Refactor, Ship, Research.
def nightshift(h=0, eyes=('open', 'half'), sip=False, zap=False):
    s = Codex(4); s.body('purple'); s.part('purple', (7, 29, 3, 3)); s.part('blue', (7, 32, 3, 2)); s.dot('purple', (7, 31, 3, 1), (10, 29, 1, 2))
    s.dot('white', (14, 28, 1, 3), (19, 28, 1, 3))                                     # hoodie strings
    s.part('can', (1, 33, 4, 6)); s.dot('grey', (1, 33, 4, 1)); s.dot('yellow', (2, 35, 1, 2), (3, 36, 1, 2))   # an empty
    s.head(h, eyes); s.bob = 0
    x, y = (20, 23) if sip else (29, 26)
    s.part('can', (x, y, 5, 9)); s.dot('grey', (x, y, 5, 1), (x, y + 8, 5, 1))
    s.dot('yellow', (x + 2, y + 2, 2, 2), (x + 1, y + 4, 3, 1), (x + 1, y + 5, 2, 2))
    s.part('purple', *(((23, 31, 5, 3), (26, 29, 3, 5)) if sip else ((23, 30, 5, 3),)))
    if not sip: s.dot('purple', (22, 30, 1, 3))
    s.part('blue', (x + 4, y + 4, 3, 3) if sip else (28, 30, 3, 3))
    if zap: s.dot('yellow', (1, 9, 2, 2), (2, 11, 2, 1), (1, 12, 2, 2), (33, 9, 2, 2), (32, 11, 2, 1), (33, 12, 2, 2))
    return s

def gamer(h=0, eyes='line', dx=0, lean=0, lift=0, win=False):
    """Headset and controller. lean moves head and controller together."""
    s = Codex(7); s.body('green'); s.x += lean; s.head(h, eyes, dx); x = s.x
    s.dot('blue', (x + 12, 12, 4, 4))                                                  # fill the cloud's notch, which looks like a mark under a headband
    s.part('dark', (x + 4, 9, 18, 2), (x + 1, 11, 4, 2), (x + 21, 11, 4, 2), (x - 1, 13, 3, 3), (x + 24, 13, 3, 3))
    for cx in (x - 2, x + 24): s.part('meter', (cx, 16, 4, 7))
    s.part('dark', (x + 1, 24, 5, 1), (x + 5, 24, 3, 2)); s.bob = -lift                 # mic
    x += 3                                                                              # controller, seen from the back: he faces us, so its buttons face him
    trig = [(x + 3, 28, 4, 2), (x + 13, 28, 4, 2)]
    s.part('grey', *trig)
    s.part('white', (x + 2, 30, 16, 4), (x + 1, 31, 5, 5), (x + 14, 31, 5, 5), (x, 33, 4, 5), (x + 16, 33, 4, 5)); s.dot('grey', *trig)   # shell, flared grips, triggers
    s.dot('steam', (x + 6, 33, 8, 1)); s.dot('gold' if win else 'bar', (x + 7, 31, 6, 1))   # light bar
    s.part('blue', (x - 1, 31, 4, 3)); s.part('blue', (x + 17, 31, 4, 3)); s.bob = 0
    s.dot('bdark', (15, 37, 4, 2), (21, 37, 4, 2))                                      # feet stay whole when he leans
    if win: s.dot('gold', (3, 7, 1, 3), (2, 8, 3, 1), (36, 6, 1, 3), (35, 7, 3, 1))
    return s

def tracer(h=0, aim=0, eyes='line', dx=0, bug=False):
    s = Codex(2); s.body('coat', arms=((6, 29, 3, 2),)); s.part('blue', (6, 31, 3, 2)); s.dot('grey', (14, 28, 1, 8))   # zipped jacket
    s.head(h, eyes, dx)
    s.part('coat', (8, 8, 14, 3), (6, 10, 18, 3)); s.part('dark', (5, 13, 20, 2)); s.dot('coat', *[(x, 13, 1, 2) for x in range(7, 25, 3)])
    s.bob = aim
    for i in range(8): s.dot('beam', (31 + i, 28 - i // 2 + (aim * i) // 4, 1, 5 + i // 2 * 2))
    if bug: s.dot('ink', (34, 29, 3, 3), (33, 28, 1, 1), (37, 28, 1, 1), (33, 32, 1, 1), (37, 32, 1, 1)); s.dot('red', (35, 29, 1, 3))
    s.part('yellow', (22, 29, 6, 3)); s.part('gold', (28, 28, 2, 5))
    s.part('blue', (22, 29, 3, 3)); s.bob = 0
    return s

def janitor(h=0, sweep=0, eyes='open', dust=0):
    s = Codex(2); s.body('teal')
    s.x += sweep > 1                                                                   # leans into the stroke
    s.head(h, eyes); x = s.x + 6; s.part('teal', (x, 7, 13, 4), (x - 2, 9, 17, 4)); s.part('teal', (x - 4, 13, 23, 2)); s.dot('white', (x + 5, 9, 3, 2)); s.bob = 0
    b = 26 + sweep                                                                     # broom, hands and arms all move by sweep
    s.part('tan', *[(13 + i + sweep, 27 + i // 2, 1, 2) for i in range(15)])
    s.part('yellow', (b + 1, 33, 6, 2), (b, 35, 8, 4)); s.dot('gold', (b + 1, 34, 6, 1)); s.dot('ink', *[(b + i, 37, 1, 2) for i in (2, 5)])
    s.part('blue', (7, 28, 9 + sweep, 3)); s.part('blue', (20, 28, 3, 3), (20 + sweep, 30, 4, 3))
    if dust: s.dot('steam', *(((b + 9, 36, 1, 2), (b + 9, 33, 1, 1)) if dust == 1 else ((b + 9, 34, 1, 1), (b + 8, 31, 1, 1))))
    return s

def courier(h=0, toss=0, eyes='open'):
    s = Codex(6); s.body('red', arms=((9, 29, 20, 4),)); s.head(h, eyes)
    s.part('red', (10, 7, 15, 4), (8, 9, 19, 4)); s.part('red', (8, 13, 28, 2)); s.dot('white', (16, 9, 3, 2)); s.bob = -toss
    s.part('card', (13, 27, 12, 9)); s.dot('tan', (13, 27, 12, 2)); s.dot('cream', (18, 27, 2, 4)); s.dot('white', (20, 32, 4, 3)); s.dot('ink', (21, 33, 2, 1)); s.bob = 0   # lid, tape, label
    s.part('blue', (10, 31, 3, 3)); s.part('blue', (25, 31, 3, 3))
    return s

def scientist(h=0, bubbles=0, eyes='open', fizz=False):
    s = Codex(3); s.body('white'); s.dot('blue', (14, 28, 4, 2), (15, 30, 2, 1)); s.dot('steam', (15, 32, 1, 4), (18, 33, 3, 1))    # lab coat
    s.part('white', (6, 29, 3, 3)); s.part('blue', (6, 32, 3, 2)); s.dot('white', (6, 31, 3, 1), (9, 29, 1, 2))
    s.head(h, eyes)
    s.part('dark', (5, 13, 22, 1)); s.part('dark', (8, 10, 7, 5)); s.part('dark', (17, 10, 7, 5)); s.dot('sky', (9, 11, 5, 3), (18, 11, 5, 3)); s.dot('white', (9, 11, 2, 1), (18, 11, 2, 1))
    s.bob = 0
    s.part('sky', (29, 23, 3, 4), (28, 27, 5, 2), (27, 29, 7, 2), (26, 31, 9, 4)); s.part('white', (28, 22, 5, 1))               # flask
    s.dot('can', (27, 30, 7, 1), (26, 31, 9, 4)); s.dot('white', (31, 33 - bubbles % 3, 1, 1), (28, 32 + bubbles % 2, 1, 1))
    for x, k in ((30, bubbles), (33, bubbles + 3), (31, bubbles + 6)):                                                          # bubbles rise and shrink
        k %= 9; z = 2 if k < 6 else 1; s.dot('can', (x + k // 2 % 2, 18 - k, z, z))
    if fizz: s.dot('yellow', (36, 17, 1, 3), (35, 18, 3, 1), (29, 7, 1, 3), (28, 8, 3, 1))
    s.part('white', (22, 29, 3, 3)); s.dot('white', (21, 29, 1, 3)); s.part('blue', (25, 29, 3, 3))
    return s

# --- Idle loops: (milliseconds, frame settings). The first frame is the still. ---
IDLE = dict(
    nightshift=(nightshift, [(500, D()), (500, D(h=1)), (500, D()), (120, D(eyes=('shut', 'shut'))), (500, D(h=1, eyes=('half', 'half'))), (900, D(sip=True, eyes='shut')),
        (110, D(eyes='wide', zap=True, h=-1)), (110, D(eyes='wide')), (110, D(eyes='wide', zap=True, h=-1)), (400, D(eyes='wide'))]),
    gamer=(gamer, [(t, D(eyes=e, dx=d, lean=l, lift=u, h=h, win=w)) for t, e, d, l, u, h, w in (
        (400, 'line', 0, 0, 0, 0, False), (400, 'line', 0, 0, 0, 1, False), (350, 'line', -1, -1, 0, 0, False), (150, 'line', 0, 0, 0, 0, False), (350, 'line', 1, 1, 0, 0, False),
        (150, 'line', 0, 0, 0, 0, False), (400, 'line', 0, 0, 0, 1, False), (300, 'wide', 0, 0, 0, 0, False), (160, 'happy', 0, 0, 2, -1, True), (160, 'happy', 0, 0, 1, 0, False),
        (160, 'happy', 0, 0, 2, -1, True), (400, 'happy', 0, 0, 0, 0, False), (110, 'shut', 0, 0, 0, 0, False))]),
    tracer=(tracer, [(500, D()), (500, D(h=1)), (600, D(aim=-1, dx=1)), (300, D()), (600, D(aim=1)), (300, D()),
        (700, D(bug=True, eyes='wide', h=-1)), (120, D(eyes='shut'))]),
    janitor=(janitor, [(170, D(sweep=a, h=b, dust=d, eyes=e)) for a, b, d, e in (
        (0, 0, 0, 'open'), (1, 0, 0, 'open'), (2, 1, 1, 'open'), (3, 1, 2, 'open'), (2, 0, 0, 'open'), (1, 0, 0, 'open'), (0, 0, 0, 'shut'), (-1, 0, 0, 'open'))]),
    courier=(courier, [(500, D()), (500, D(h=1)), (500, D()), (120, D(eyes='shut')), (400, D()), (80, D(toss=1, h=1)), (80, D(toss=3)), (140, D(toss=4, eyes='happy')), (90, D(toss=4, eyes='happy')), (80, D(toss=2)), (140, D(h=1, eyes='happy'))]),
    scientist=(scientist, [(220, D(h=i // 4 % 2, bubbles=i, eyes='shut' if i == 6 else 'open')) for i in range(9)] + [(150, D(bubbles=k, eyes='wide', fizz=k % 2 == 0, h=-1)) for k in range(4)]))
