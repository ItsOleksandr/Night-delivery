"""Іконка 512x512 і банер 1024x500 для Google Play з тих самих піксельних спрайтів, що в грі.

Малюємо в малій роздільності й збільшуємо без згладжування, щоб пікселі були рівні.
Запуск: python3 tools/store_art.py  → файли в store/
"""
import os
import random

import pixel_art
from png_io import Image, hexc, save_png

HERE = os.path.dirname(os.path.abspath(__file__))

OUT = os.path.join(HERE, "..", "store")

# Ті самі рядки, що SLEIGH у js/sprites.js.
SLEIGH = [
    "HR",
    "HRR",
    "HRRRYYYYYYYYYYYYYYYYYYYYYY",
    "HRRRRRRRRRRRRRRRRRRRRRRRRRRR",
    "HRRRRRRRRRRRRRRRRRRRRRRRRRRR",
    "HRRRRYYYRRRRRRRYYYRRRRRRRRRr",
    "rRRRRRRRRRRRRRRRRRRRRRRRRRrr",
    ".rrrrrrrrrrrrrrrrrrrrrrrrrr",
    "...Y........Y........Y.......YY",
    "...Y........Y........Y......Y..Y",
    "YYYYYYYYYYYYYYYYYYYYYYYYYYYY...Y",
    ".YYYYYYYYYYYYYYYYYYYYYYYYYYYYYY",
]


def rgba(h):
    return hexc(h) + (255,)


def fill(img, x, y, w, h, color):
    for yy in range(max(0, y), min(img.h, y + h)):
        for xx in range(max(0, x), min(img.w, x + w)):
            img.set(xx, yy, color)


def sky(w, h, ground):
    img = Image(w, h)
    top, bot, bands = (10, 14, 42), (58, 52, 104), 16
    for y in range(h):
        t = min(bands - 1, y * bands // ground) / (bands - 1)
        c = bytes(round(a + (b - a) * t) for a, b in zip(top, bot)) + b"\xff"
        img.px[y * w * 4:(y + 1) * w * 4] = c * w
    return img


def stars(img, n, max_y, rng):
    for _ in range(n):
        img.set(rng.randrange(img.w), rng.randrange(max_y), rgba("#ffffff" if rng.random() < 0.4 else "#9aa4d8"))


def moon(img, cx, cy, r):
    for y in range(cy - r - 3, cy + r + 4):
        for x in range(cx - r - 3, cx + r + 4):
            d2 = (x - cx) ** 2 + (y - cy) ** 2
            if d2 <= r * r:
                img.set(x, y, rgba("#fff3cf"))
    for dx, dy, cr in ((-3, -2, 2), (3, 3, 2), (-1, 4, 1)):
        for y in range(-cr, cr + 1):
            for x in range(-cr, cr + 1):
                if x * x + y * y <= cr * cr:
                    img.set(cx + dx + x, cy + dy + y, rgba("#eadcb2"))


def gift(img, x, y, color):
    k, c, gold = rgba("#1c1424"), rgba(color), rgba("#e9b949")
    fill(img, x, y + 2, 9, 7, k)
    fill(img, x + 1, y, 3, 3, k)
    fill(img, x + 5, y, 3, 3, k)
    fill(img, x + 1, y + 3, 7, 5, c)
    fill(img, x + 4, y + 3, 1, 5, gold)
    fill(img, x + 1, y + 5, 7, 1, gold)
    for gx, gy in ((2, 1), (6, 1), (4, 2)):
        img.set(x + gx, y + gy, gold)


def flipped(src):
    out = Image(src.w, src.h)
    for y in range(src.h):
        for x in range(src.w):
            c = src.get(x, y)
            if c[3]:
                out.set(src.w - 1 - x, y, c)
    return out


def line(img, x0, y0, x1, y1, color):
    steps = max(abs(x1 - x0), abs(y1 - y0)) or 1
    for i in range(steps + 1):
        img.set(round(x0 + (x1 - x0) * i / steps), round(y0 + (y1 - y0) * i / steps), color)


def house(img, x, w, h, ground, wall, rng):
    top = ground - h
    fill(img, x - 1, top - 1, w + 2, h + 1, rgba("#1c1424"))
    fill(img, x, top, w, h, rgba(wall))
    for wy in range(top + 4, ground - 6, 10):
        for wx in range(x + 3, x + w - 5, 8):
            fill(img, wx, wy, 4, 5, rgba("#ffd36b" if rng.random() < 0.65 else "#262040"))
    fill(img, x - 2, top - 2, w + 4, 2, rgba("#e9f0fb"))
    cx = x + w // 3
    fill(img, cx, top - 8, 6, 7, rgba("#6e3a30"))
    fill(img, cx - 1, top - 10, 8, 2, rgba("#e9f0fb"))


def make_icon():
    rng = random.Random(7)
    img = sky(64, 64, 60)
    stars(img, 30, 40, rng)
    moon(img, 51, 12, 6)
    fill(img, 0, 60, 64, 4, rgba("#dfe8f5"))
    fill(img, 0, 60, 64, 1, rgba("#ffffff"))
    img.blit(pixel_art.sprite(pixel_art.MOROZ), 14, 27)
    gift(img, 48, 51, "#3aa85a")
    return img.scaled(8)


def make_banner():
    rng = random.Random(3)
    ground = 115
    img = sky(256, 125, ground)
    stars(img, 70, 80, rng)
    moon(img, 222, 22, 9)
    x = 0
    while x < 256:  # далекі силуети міста
        w, h = rng.randint(10, 24), rng.randint(15, 45)
        fill(img, x, ground - h, w, h, rgba("#1a2046"))
        x += w + rng.randint(0, 3)
    x = 4
    while x < 256:
        w = rng.randint(26, 44)
        house(img, x, w, rng.randint(18, 34), ground, rng.choice(["#6e3b33", "#4f4566", "#3d566e", "#7a6038", "#46604a"]), rng)
        x += w + rng.randint(6, 14)
    fill(img, 0, ground, 256, 10, rgba("#dfe8f5"))
    fill(img, 0, ground, 256, 1, rgba("#ffffff"))

    sx, sy = 46, 44
    deer = flipped(pixel_art.sprite(pixel_art.DEER))
    gold = rgba("#e9b949")
    for i in range(2, -1, -1):
        line(img, sx + 30, sy + 4, sx + 38 + i * 24 + 22, sy - 16 + 15, gold)
    for i in range(2, -1, -1):
        img.blit(deer, sx + 38 + i * 24, sy - 16 + (i % 2))
    img.blit(pixel_art.sprite(pixel_art.MOROZ[:21]), sx + 1, sy - 19)
    img.blit(pixel_art.sprite(SLEIGH), sx, sy)
    gift(img, sx + 14, sy + 24, "#c3313a")
    gift(img, sx - 6, sy + 46, "#3f7fd8")
    return img.scaled(4)


def main():
    os.makedirs(OUT, exist_ok=True)
    save_png(make_icon(), os.path.join(OUT, "icon-512.png"))
    save_png(make_banner(), os.path.join(OUT, "feature-1024x500.png"))


if __name__ == "__main__":
    main()
