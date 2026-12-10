"""Draws Tarn's placeholder icon: a mountain lake on a rounded square. Writes a 1024px PNG.

Run with: python3 -I config/scripts/assets/make-icon.py resources/build/icon.png
"""
import math
import struct
import sys
import zlib

SIZE = 1024
RADIUS = 220
MARGIN = 64


def inside_rounded_square(x, y):
    lo, hi = MARGIN, SIZE - MARGIN
    if not (lo <= x < hi and lo <= y < hi):
        return 0.0
    cx = min(max(x, lo + RADIUS), hi - RADIUS)
    cy = min(max(y, lo + RADIUS), hi - RADIUS)
    d = math.hypot(x - cx, y - cy)
    return max(0.0, min(1.0, RADIUS - d + 0.5))


def mix(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


SKY_TOP, SKY_BOTTOM = (16, 42, 67), (38, 92, 120)
PEAK = (226, 236, 240)
WATER_TOP, WATER_BOTTOM = (64, 160, 176), (20, 78, 102)


def pixel(x, y):
    alpha = inside_rounded_square(x + 0.5, y + 0.5)
    if alpha == 0:
        return (0, 0, 0, 0)
    horizon = 600
    if y < horizon:
        colour = mix(SKY_TOP, SKY_BOTTOM, y / horizon)
        # Two peaks.
        for px, top, half in ((400, 260, 260), (660, 340, 220)):
            if y >= top + abs(x - px) * (horizon - top) / half:
                colour = mix(PEAK, SKY_BOTTOM, (y - top) / (horizon - top) * 0.7)
    else:
        t = (y - horizon) / (SIZE - MARGIN - horizon)
        colour = mix(WATER_TOP, WATER_BOTTOM, t)
        if (y - horizon) % 70 < 10 and abs(x - SIZE / 2) < 300 - (y - horizon) * 0.4:
            colour = mix(colour, (255, 255, 255), 0.35)
    return (*colour, round(255 * alpha))


def write_png(path):
    rows = bytearray()
    for y in range(SIZE):
        rows.append(0)
        for x in range(SIZE):
            rows.extend(pixel(x, y))
    header = struct.pack(">IIBBBBB", SIZE, SIZE, 8, 6, 0, 0, 0)

    def chunk(kind, data):
        body = kind + data
        return struct.pack(">I", len(data)) + body + struct.pack(">I", zlib.crc32(body))

    with open(path, "wb") as out:
        out.write(b"\x89PNG\r\n\x1a\n")
        out.write(chunk(b"IHDR", header))
        out.write(chunk(b"IDAT", zlib.compress(bytes(rows), 9)))
        out.write(chunk(b"IEND", b""))


if __name__ == "__main__":
    write_png(sys.argv[1])
