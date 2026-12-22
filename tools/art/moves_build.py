# Builds attack strips. Run: python3 tools/art/moves_build.py <family> [out folder]. The default folder is art-candidates/moves/<family>.
# Checks: frame size, solid alpha, first and last frame equal to the idle's first frame, and total length.
import importlib, json, os, sys
from PIL import Image
import draw
from moves import W, H, OX, OY, strip
TOTAL = dict(quick=1140, power=1550, shield=1180)

def fit(fr, after, total, rest=70):
    """Stretch or squeeze the recovery (frames starting at or past `after`) and end on the still, so every move has the game's length."""
    if not fr[-1][1]: fr.pop()
    at = 0; i = 0
    while i < len(fr) and at < after: at += fr[i][0]; i += 1
    tail = sum(x for x, _ in fr[i:]); room = total - rest - at
    tail_ = [round(x * room / tail) for x, _ in fr[i:]]; tail_[-1] += room - sum(tail_)
    return fr[:i] + [(x, k) for x, (_, k) in zip(tail_, fr[i:])] + [(rest, {})]

def build(family, out):
    os.makedirs(out, exist_ok=True); mod = importlib.import_module(family + '_moves'); meta = {}; bad = []
    for t, ms in mod.MOVES.items():
        rest = Image.new('RGBA', (W, H)); rest.paste(Image.open(os.path.join(draw.OUT, family, t + '.1x.png')).convert('RGBA'), (OX, OY))
        meta[t] = {}
        for slot, m in ms.items():
            total = m.get('total', TOTAL[slot])                                         # a move may set its own length
            fr = fit(list(m['frames']), max(m['hit'], m.get('back', 0), m.get('stop', 0)), total)
            starts = [sum(x for x, _ in fr[:i]) for i in range(len(fr))]
            for k in ('launch', 'back', 'block', 'stop'):
                if k in m and m[k] not in starts: bad.append(f'{t} {slot}: {k} at {m[k]} is not a frame start {starts}')
            ims = []
            for i, (_, k) in enumerate(fr):
                try: ims.append(mod.STILL[t](**k).im)
                except AssertionError as e: bad.append(f'{t} {slot} frame {i}: {e}'); ims.append(rest)
            for i in (0, -1):
                if ims[i].tobytes() != rest.tobytes(): bad.append(f'{t} {slot}: frame {i} is not the still')
            if sum(x for x, _ in fr) != total: bad.append(f'{t} {slot}: {sum(x for x, _ in fr)}ms, not {total}')
            if any(im.getchannel('A').getextrema()[0] not in (0, 255) or set(im.getchannel('A').tobytes()) - {0, 255} for im in ims + sum((m.get(k, []) for k in ('fx', 'ret', 'trail', 'impact', 'impact2')), [])): bad.append(f'{t} {slot}: soft alpha')
            p = os.path.join(out, f'{t}.{slot}'); strip(ims).save(p + '.png')
            e = {k: v for k, v in m.items() if k not in ('frames', 'fx', 'ret', 'trail', 'impact', 'impact2')}; e['ms'] = [x for x, _ in fr]
            for k in ('fx', 'ret', 'trail', 'impact', 'impact2'):
                if k in m: strip(m[k]).save(f'{p}.{k}.png'); e[k] = [*m[k][0].size, len(m[k])]
            meta[t][slot] = e
    json.dump(meta, open(os.path.join(out, 'moves.json'), 'w'), indent=1)
    return bad

if __name__ == '__main__':
    family = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(draw.ROOT, 'art-candidates', 'moves', family)
    bad = build(family, out); print('\n'.join(bad) or 'all checks pass'); sys.exit(bool(bad))
