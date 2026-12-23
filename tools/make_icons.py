#!/usr/bin/env python3
"""ホーム画面のアイコン(icons/ の PNG)を、元の絵 icons/icon.svg から作る。

使い方(リポジトリのいちばん上のフォルダで):
    python tools/make_icons.py

アイコンの形や色を変えたいときは、icons/icon.svg を直してから、これを動かす。
背景は透明にせず、角も丸くしない(スマホが自動で丸くするため)。

作るもの:
    icons/apple-touch-icon.png   180×180  iPhone のホーム画面
    icons/icon-192.png           192×192  Android など
    icons/icon-512.png           512×512  Android など
    icons/icon-maskable-512.png  512×512  Android で丸く切られる用(まわりの余白が多い)

Python に最初から入っているものだけで動く(pip は使わない)。
読める SVG は、icon.svg と同じ書き方のものだけ: 100×100 の枠、背景の rect が1つ、
線(path)は太さがそろっていて、先と角は丸く、命令は M・L・C(大文字)だけ。
"""

import math
import re
import struct
import xml.etree.ElementTree as ET
import zlib
from pathlib import Path

ICONS_DIR = Path(__file__).resolve().parent.parent / "icons"
SVG = "{http://www.w3.org/2000/svg}"
VIEW = 100              # icon.svg の枠の大きさ
MASKABLE_SCALE = 0.86   # maskable は、絵をこの割合に縮める(必ず見えるのは、中心から半径 40% の丸の中だけ)

ICONS = [
    # ファイル名, 1辺のピクセル数, 絵を縮める割合
    ("apple-touch-icon.png", 180, 1),
    ("icon-192.png", 192, 1),
    ("icon-512.png", 512, 1),
    ("icon-maskable-512.png", 512, MASKABLE_SCALE),
]


def to_color(text):
    """#rrggbb を (赤, 緑, 青) にする。"""
    return tuple(int(text[i:i + 2], 16) for i in (1, 3, 5))


def to_points(d):
    """1本の線(path の d)を、短い直線をつないだ点の列にする。"""
    points = []
    for command, numbers in re.findall(r"([A-Za-z])([^A-Za-z]*)", d):
        n = [float(v) for v in re.findall(r"-?\d+(?:\.\d+)?", numbers)]
        if command in "ML" and len(n) == 2:
            points.append((n[0], n[1]))
        elif command == "C" and len(n) == 6:
            x0, y0 = points[-1]
            for step in range(1, 33):  # 1つの曲線を 32 本の直線に分ける
                t = step / 32
                a, b, c, e = (1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t ** 3
                points.append((a * x0 + b * n[0] + c * n[2] + e * n[4], a * y0 + b * n[1] + c * n[3] + e * n[5]))
        else:
            raise SystemExit("読めない線です(M・L・C だけ使えます): " + d)
    return points


def load_svg():
    """icon.svg から、背景の色、線の太さ、線(色と点の列)を下から順に取り出す。"""
    root = ET.parse(ICONS_DIR / "icon.svg").getroot()
    group = root.find(SVG + "g")
    strokes = [(to_color(p.get("stroke")), to_points(p.get("d"))) for p in group.findall(SVG + "path")]
    return to_color(root.find(SVG + "rect").get("fill")), float(group.get("stroke-width")), strokes


def draw(background, width, strokes, size, shrink):
    """絵を描いて、画素ごとの色を返す。後の線ほど上に重なる。"""
    scale = size / VIEW * shrink
    radius = width * scale / 2
    pixels = [[background] * size for _ in range(size)]
    for color, points in strokes:
        line = [((x - VIEW / 2) * scale + size / 2, (y - VIEW / 2) * scale + size / 2) for x, y in points]
        cover = {}  # この線が、画素をどれだけおおうか(0〜1)
        for (ax, ay), (bx, by) in zip(line, line[1:]):
            dx, dy = bx - ax, by - ay
            length2 = dx * dx + dy * dy
            for row in range(max(0, int(min(ay, by) - radius - 1)), min(size, int(max(ay, by) + radius + 2))):
                for col in range(max(0, int(min(ax, bx) - radius - 1)), min(size, int(max(ax, bx) + radius + 2))):
                    px, py = col + 0.5, row + 0.5
                    t = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / length2)) if length2 else 0
                    value = min(1, radius - math.hypot(px - ax - t * dx, py - ay - t * dy) + 0.5)  # ふちは、なめらかに
                    if value > cover.get((row, col), 0):
                        cover[row, col] = value
        for (row, col), value in cover.items():
            pixels[row][col] = tuple(under + (over - under) * value for under, over in zip(pixels[row][col], color))
    return pixels


def save_png(path, pixels):
    """透明なし(RGB)の PNG にして保存する。"""
    size = len(pixels)
    rows = bytearray()
    for line in pixels:
        rows.append(0)
        for pixel in line:
            rows.extend(round(v) for v in pixel)

    def chunk(name, data):
        return struct.pack(">I", len(data)) + name + data + struct.pack(">I", zlib.crc32(name + data))

    path.write_bytes(b"\x89PNG\r\n\x1a\n"
                     + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0))
                     + chunk(b"IDAT", zlib.compress(bytes(rows), 9))
                     + chunk(b"IEND", b""))


def main():
    background, width, strokes = load_svg()
    for name, size, shrink in ICONS:
        save_png(ICONS_DIR / name, draw(background, width, strokes, size, shrink))
        print("icons/" + name, str(size) + "×" + str(size))


if __name__ == "__main__":
    main()
