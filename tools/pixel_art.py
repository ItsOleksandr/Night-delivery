"""Піксель-арт: спрайти задані рядками символів, контур додається автоматично."""
from png_io import Image, hexc

PALETTE = {
    "K": "#1c1424",  # контур
    "R": "#c3313a", "r": "#86202b", "H": "#e85a5f",  # шуба
    "M": "#8f1d2a",  # рукавиці
    "W": "#f4f6fb", "w": "#bcc6dc",  # хутро, борода
    "S": "#f1c29e", "s": "#d4906c", "N": "#e07272", "E": "#2b1d1d",
    "B": "#8a5630", "b": "#5a3519",  # палиця
    "C": "#8fe3ff", "c": "#3fa3dc",  # кристал
    "Y": "#e9b949", "g": "#8b93a7",
    "D": "#8b5a35", "d": "#5b3a22", "L": "#b48352",  # олень
    "U": "#eadcbf", "A": "#d9c49a",
}

MOROZ = [
    "....C",
    "...CWC",
    "..CCWCc.........RRRR",
    "...cCc.........RRHRRr",
    "....c.........RRHHRRRr",
    "....Bb........RHRRRRrr",
    "....Bb.......wWWWWWWWWWw",
    "....Bb.......wWWWWWWWWww",
    "....Bb........WWWSSSWWW",
    "....Bb........WSESSSESW",
    "....Bb.....RRRWSSsNsSSWRRR",
    "....Bb....HRRwWWWWwWWWWwRRr",
    "....Bb...HRRRWWWWWWWWWWwRRrr",
    "...MMMWHRRRRRwWWWWWWWWWwRRrr",
    "...MMMWRRRRRrWWWWWWWWWWwRRrr",
    "....Bb....HRRWWWWWWWWWWwRRrr",
    "....Bb....HRRwWWWWWWWWWwRRrr",
    "....Bb....HRRRwWWWWWWWwRRRrr",
    "....Bb...HRRRRRWWWWWWwRRRRrr",
    "....Bb...YYYYYYYWWWWwYYYYRrr",
    "....Bb...HRRRRRRRWWwRRRRRrrr",
    "....Bb..HRRRRRRRRRWRRRRRRwWWw",
    "....Bb..HRRRRRRRRRWRRRRRRMMMM",
    "....Bb.HRRRRRRRRRRWRRRRRRMMMM",
    "....Bb.HRRRRRRRRRRWRRRRRRrr",
    "....Bb.HRRRRRRRRRRWRRRRRRRrr",
    "....BbHRRRRRRRRRRRWRRRRRRRrr",
    "....BbHRRRRRRRRRRRWRRRRRRRRrr",
    "....BbWWWWWWWWWWWWWWWWWWWWWww",
    "....BbwWWWWWWWWWWWWWWWWWWWWww",
    "....Bb.....gggg.....gggg",
    "....Bb....ggggg.....ggggg",
]

DEER = [
    ".A..A....A..A",
    ".A..A....A..A",
    ".AA.A....A.AA",
    "..AAA....AAA",
    "...AA....AA",
    "....AA..AA",
    ".....A..A",
    "....LDDDDDDd",
    "...LDEDDDDd",
    ".KLLLDDDDD",
    ".KUULDDDDDd",
    "..UUDDDDDDDd",
    "......UDDDDDd",
    "......RRRRRRRLLLLLLLLLLLLLLdU",
    "......UYUDDDDDDDDDDDDDDDDDDDd",
    ".......UUDDDDDDDDDDDDDDDDDDDd",
    ".......UUDDDDDDDDDDDDDDDDDDDd",
    ".......UDDDDDDDDDDDDDDDDDDDDd",
    "........DDDDDDDDDDDDDDDDDDDd",
    "........dUUUUUUUUUUUUUUUUUDd",
    ".........DD.Dd.......DDDDDd",
] + [".........Dd.Dd........Dd.Dd"] * 6 + [
    ".........KK.KK........KK.KK",
]


def sprite(rows):
    """Рядки → картинка з відступом 1 px і автоматичним зовнішнім контуром."""
    w = max(len(r) for r in rows) + 2
    h = len(rows) + 2
    grid = [["."] * w for _ in range(h)]
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            grid[y + 1][x + 1] = ch
    img = Image(w, h)
    for y in range(h):
        for x in range(w):
            ch = grid[y][x]
            if ch == ".":
                near = any(
                    0 <= x + dx < w and 0 <= y + dy < h and grid[y + dy][x + dx] != "."
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))
                )
                if near:
                    img.set(x, y, hexc(PALETTE["K"]) + (255,))
            else:
                img.set(x, y, hexc(PALETTE[ch]) + (255,))
    return img
