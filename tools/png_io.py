"""Мінімальна робота з картинками й запис PNG без сторонніх бібліотек."""
import struct
import zlib


def hexc(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


class Image:
    def __init__(self, w, h, bg=(0, 0, 0, 0)):
        self.w, self.h = w, h
        self.px = bytearray(bytes(bg) * (w * h))

    def set(self, x, y, rgba):
        if 0 <= x < self.w and 0 <= y < self.h:
            i = (y * self.w + x) * 4
            self.px[i:i + 4] = bytes(rgba)

    def get(self, x, y):
        i = (y * self.w + x) * 4
        return tuple(self.px[i:i + 4])

    def blit(self, other, ox, oy):
        for y in range(other.h):
            for x in range(other.w):
                c = other.get(x, y)
                if c[3]:
                    self.set(ox + x, oy + y, c)

    def scaled(self, k):
        out = Image(self.w * k, self.h * k)
        for y in range(self.h):
            for x in range(self.w):
                c = self.get(x, y)
                if c[3]:
                    for dy in range(k):
                        for dx in range(k):
                            out.set(x * k + dx, y * k + dy, c)
        return out


def _chunk(tag, data):
    crc = zlib.crc32(tag + data) & 0xFFFFFFFF
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", crc)


def save_png(img, path):
    row = img.w * 4
    raw = bytearray()
    for y in range(img.h):
        raw.append(0)
        raw += img.px[y * row:(y + 1) * row]
    ihdr = struct.pack(">IIBBBBB", img.w, img.h, 8, 6, 0, 0, 0)
    with open(path, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n")
        f.write(_chunk(b"IHDR", ihdr))
        f.write(_chunk(b"IDAT", zlib.compress(bytes(raw), 9)))
        f.write(_chunk(b"IEND", b""))
