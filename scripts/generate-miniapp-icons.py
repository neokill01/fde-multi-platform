"""Generate small, local line icons for the WeChat miniapp using the standard library."""
from pathlib import Path
import math
import struct
import zlib

ROOT = Path(__file__).resolve().parents[1] / "apps/miniapp/src/assets"
ROOT.mkdir(parents=True, exist_ok=True)
# Coordinates are on a 24 by 24 grid.
ICONS = {
    "home": ([[(3, 11), (12, 3), (21, 11)], [(6, 10), (6, 21), (18, 21), (18, 10)], [(10, 21), (10, 15), (14, 15), (14, 21)]], []),
    "org": ([[(9, 3), (15, 3), (15, 9), (9, 9), (9, 3)], [(12, 9), (12, 13)], [(5, 16), (5, 13), (19, 13), (19, 16)], [(2, 16), (8, 16), (8, 22), (2, 22), (2, 16)], [(16, 16), (22, 16), (22, 22), (16, 22), (16, 16)]], []),
    "people": ([[(2, 21), (3, 17), (6, 15), (10, 15), (13, 17), (14, 21)], [(15, 15), (19, 16), (22, 20)]], [(8, 8, 4), (17, 8, 3)]),
    "user": ([[(4, 21), (5, 17), (8, 15), (16, 15), (19, 17), (20, 21)]], [(12, 8, 4)]),
    "arrow": ([[(9, 5), (16, 12), (9, 19)]], []),
    "back": ([[(15, 5), (8, 12), (15, 19)]], []),
    "search": ([[(15, 15), (21, 21)]], [(10, 10, 6)]),
    "brand": ([[(4, 8), (12, 3), (20, 8), (12, 13), (4, 8)], [(4, 12), (12, 17), (20, 12)], [(4, 16), (12, 21), (20, 16)]], []),
}
COLORS = {"blue": (32, 95, 205), "slate": (100, 116, 139), "white": (255, 255, 255)}

def distance(x, y, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    t = max(0, min(1, ((x-a[0])*dx + (y-a[1])*dy) / (dx*dx+dy*dy or 1)))
    return math.hypot(x-a[0]-t*dx, y-a[1]-t*dy)

def chunk(kind, data):
    return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind+data) & 0xffffffff)

for name, (paths, circles) in ICONS.items():
    segments = [(a, b) for path in paths for a, b in zip(path, path[1:])]
    size, samples = 64, 3
    alpha = []
    for py in range(size):
        for px in range(size):
            hits = 0
            for sy in range(samples):
                for sx in range(samples):
                    x = (px+(sx+.5)/samples)*24/size
                    y = (py+(sy+.5)/samples)*24/size
                    d = min([distance(x,y,a,b) for a,b in segments] + [abs(math.hypot(x-cx,y-cy)-r) for cx,cy,r in circles])
                    hits += d <= .9
            alpha.append(round(255*hits/(samples*samples)))
    for color, rgb in COLORS.items():
        raw = b"".join(b"\0" + b"".join(bytes((*rgb, alpha[y*size+x])) for x in range(size)) for y in range(size))
        png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB",size,size,8,6,0,0,0)) + chunk(b"IDAT",zlib.compress(raw)) + chunk(b"IEND",b"")
        (ROOT / f"{name}-{color}.png").write_bytes(png)
