# Adds the punctuation in SIGNS to the pixel font client/bits.ttf, or draws it again after a change here: python3 tools/art/font.py
# One sign is a list of rows. The first is at the top of a capital letter, the seventh on the baseline, and # is a pixel.
# The letters and digits stay as they are. Needs no packages.
import struct
from pathlib import Path

FONT = Path(__file__).resolve().parents[2] / 'client/bits.ttf'
PIXEL, WIDER = 120, 30  # a pixel is a little wider than its cell, which makes the letters bold
CURL = ['.#', '.#', '#.']
SIGNS = {
    ',': [''] * 5 + ['##', '##', '#.'],
    ':': ['', '##', '##', '', '', '##', '##'],
    ';': ['', '##', '##', '', '', '##', '##', '#.'],
    '·': ['', '', '##', '##'],
    '…': [''] * 5 + ['##.##.##', '##.##.##'],
    "'": ['#', '#'],
    '"': ['#.#', '#.#'],
    '’': CURL,
    '‘': [row[::-1] for row in CURL[::-1]],
    '”': [row + '.' + row for row in CURL],
    '“': [row[::-1] + '.' + row[::-1] for row in CURL[::-1]],
    '(': ['.#', '#.', '#.', '#.', '#.', '#.', '.#'],
    ')': ['#.', '.#', '.#', '.#', '.#', '.#', '#.'],
    '–': ['', '', '', '######'],
    '−': ['', '', '', '#####'],
    '%': ['##..#', '##.#.', '...#.', '..#..', '.#...', '.#.##', '#..##'],
    '&': ['.##..', '#..#.', '#..#.', '.##..', '#..##', '#..#.', '.##.#'],
}


def tables(data):
    count = struct.unpack('>H', data[4:6])[0]
    found = {}
    for i in range(count):
        tag, _, start, size = struct.unpack('>4sIII', data[12 + 16 * i:28 + 16 * i])
        found[tag.decode()] = bytearray(data[start:start + size])
    return found


def characters(cmap):  # which glyph each character has, from a format 4 table
    start = struct.unpack('>I', cmap[8:12])[0]
    s = cmap[start:]
    n = struct.unpack('>H', s[6:8])[0] // 2
    row = lambda at: struct.unpack(f'>{n}H', s[at:at + 2 * n])
    ends, starts, deltas, offsets = row(14), row(16 + 2 * n), row(16 + 4 * n), row(16 + 6 * n)
    found = {}
    for i in range(n):
        for ch in range(starts[i], min(ends[i], 0xfffe) + 1):
            glyph = ch
            if offsets[i]:
                at = 16 + 6 * n + 2 * i + offsets[i] + 2 * (ch - starts[i])
                glyph = struct.unpack('>H', s[at:at + 2])[0]
            found[ch] = (glyph + deltas[i]) & 0xffff
    return found


def draw(rows):
    boxes = [(x * PIXEL, (6 - y) * PIXEL) for y, row in enumerate(rows) for x, dot in enumerate(row) if dot == '#']
    points = [p for x, y in boxes for p in ((x, y), (x, y + PIXEL), (x + PIXEL + WIDER, y + PIXEL), (x + PIXEL + WIDER, y))]
    xs, ys = zip(*points)
    out = struct.pack('>5h', len(boxes), min(xs), min(ys), max(xs), max(ys))
    out += struct.pack(f'>{len(boxes)}H', *(4 * i + 3 for i in range(len(boxes)))) + b'\0\0' + b'\1' * len(points)
    for line in (xs, ys):
        out += struct.pack(f'>{len(line)}h', *(b - a for a, b in zip((0, *line), line)))
    return out + b'\0' * (-len(out) % 4), max(map(len, rows)) * PIXEL + PIXEL + WIDER, min(xs)


def charmap(chars):
    runs = []
    for ch in sorted(chars):
        if runs and ch == runs[-1][1] + 1 and chars[ch] - ch == runs[-1][2]:
            runs[-1][1] = ch
        else:
            runs.append([ch, ch, chars[ch] - ch])
    runs.append([0xffff, 0xffff, 1])
    n = len(runs)
    power = 2 ** (n.bit_length() - 1)
    body = struct.pack('>4H', 2 * n, 2 * power, power.bit_length() - 1, 2 * (n - power))
    body += struct.pack(f'>{n}H', *(r[1] for r in runs)) + b'\0\0' + struct.pack(f'>{n}H', *(r[0] for r in runs))
    body += struct.pack(f'>{n}H', *(r[2] & 0xffff for r in runs)) + b'\0\0' * n
    table = struct.pack('>3H', 4, 6 + len(body), 0) + body
    return struct.pack('>HHHHIHHI', 0, 2, 0, 3, 20, 3, 1, 20) + table


def checksum(data):
    data = bytes(data) + b'\0' * (-len(data) % 4)
    return sum(struct.unpack(f'>{len(data) // 4}I', data)) & 0xffffffff


def write(found):
    names = sorted(found)
    power = 2 ** (len(names).bit_length() - 1)
    head = struct.pack('>I4H', 0x10000, len(names), 16 * power, power.bit_length() - 1, 16 * (len(names) - power))
    found['head'][8:12] = b'\0' * 4
    at, body, places = 12 + 16 * len(names), b'', {}
    for name in names:
        places[name] = at + len(body)
        head += struct.pack('>4sIII', name.encode(), checksum(found[name]), places[name], len(found[name]))
        body += bytes(found[name]) + b'\0' * (-len(found[name]) % 4)
    whole = bytearray(head + body)
    whole[places['head'] + 8:places['head'] + 12] = struct.pack('>I', (0xb1b0afba - checksum(whole)) & 0xffffffff)
    return bytes(whole)


def main():
    found = tables(FONT.read_bytes())
    chars = characters(found['cmap'])
    count = struct.unpack('>H', found['maxp'][4:6])[0]
    starts = [2 * x for x in struct.unpack(f'>{count + 1}H', found['loca'])]
    shapes = [bytes(found['glyf'][a:b]) for a, b in zip(starts, starts[1:])]
    sizes = [bytes(found['hmtx'][4 * i:4 * i + 4]) for i in range(count)]
    for sign, rows in SIGNS.items():
        shape, wide, left = draw(rows)
        size = struct.pack('>Hh', wide, left)
        if ord(sign) in chars:
            shapes[chars[ord(sign)]], sizes[chars[ord(sign)]] = shape, size
        else:
            chars[ord(sign)] = len(shapes)
            shapes.append(shape)
            sizes.append(size)
    starts = [0]
    for shape in shapes:
        starts.append(starts[-1] + len(shape))
    lines = max(struct.unpack('>h', s[:2])[0] for s in shapes if s)
    found['glyf'] = b''.join(shapes)
    found['loca'] = struct.pack(f'>{len(starts)}H', *(x // 2 for x in starts))
    found['hmtx'] = b''.join(sizes)
    found['cmap'] = charmap(chars)
    found['hhea'][34:36] = struct.pack('>H', len(shapes))
    found['maxp'][4:10] = struct.pack('>3H', len(shapes), 4 * lines, lines)
    found['head'][38:40] = struct.pack('>h', -PIXEL)
    found['OS/2'][64:68] = struct.pack('>2H', min(chars), max(chars))
    found['post'] = struct.pack('>I', 0x30000) + bytes(found['post'][4:32])  # no names for the glyphs
    FONT.write_bytes(write(found))
    print(len(SIGNS), 'signs,', len(shapes), 'glyphs in all')


if __name__ == '__main__':
    main()
