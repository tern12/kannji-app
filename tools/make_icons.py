#!/usr/bin/env python3
"""ホーム画面のアイコン(icons/ の PNG)を作る。

使い方(リポジトリのいちばん上のフォルダで):
    python tools/make_icons.py

濃いグレーの背景に、白い「字」の1文字だけ。フォントは使わず、index.html の STROKES に入っている
「字」の書き順の線(KanjiVG、CC BY-SA 3.0)を、太くして描く。
背景は透明にせず、角も丸くしない(スマホが自動で丸くするため)。

作るもの:
    icons/apple-touch-icon.png   180×180  iPhone のホーム画面
    icons/icon-192.png           192×192  Android など
    icons/icon-512.png           512×512  Android など
    icons/icon-maskable-512.png  512×512  Android で丸く切られる用(まわりの余白が多い)

Python に最初から入っているものだけで動く(pip は使わない)。色・太さ・大きさは、すぐ下の値で変えられる。
"""

import json
import math
import re
import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KANJI = "字"
BACKGROUND = (0x33, 0x33, 0x33)  # 濃いグレー(アプリの「スタート」のボタンと同じ色)
LINE = (0xFF, 0xFF, 0xFF)
LINE_WIDTH = 6.5                 # 線の太さ(字の枠を 109 としたとき。アプリの画面の線は 4)

# 字の大きさ: アイコンの幅を 1 としたときの、字(線の太さも入れる)の高さか幅の長いほう
NORMAL_SIZE = 0.74
# maskable は、中心から半径 40% の丸の中だけが、必ず見える。字のいちばん外の角でも、この半径の中に入れる
MASKABLE_RADIUS = 0.33

ICONS = [
    # ファイル名, 1辺のピクセル数, maskable か
    ("apple-touch-icon.png", 180, False),
    ("icon-192.png", 192, False),
    ("icon-512.png", 512, False),
    ("icon-maskable-512.png", 512, True),
]


def load_strokes():
    """index.html の STROKES から、KANJI の線(SVG のパス)を画の順に取り出す。"""
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    data = html[html.index("const STROKES = {"):]
    found = re.search(r'^\s*"' + KANJI + r'": (\[.*?\]),?\s*$', data, re.M)
    if not found:
        raise SystemExit("index.html の STROKES に「" + KANJI + "」がありません")
    return json.loads(found.group(1))


def to_points(d):
    """1画のパスを、短い直線をつないだ点の列にする。KanjiVG の線は M・C・S(と小文字)だけでできている。"""
    tokens = re.findall(r"[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)", d)
    points = []
    x = y = 0.0
    last = None  # 1つ前の曲線の、2つ目の制御点(S で使う)
    command = ""
    i = 0
    while i < len(tokens):
        if tokens[i].isalpha():
            command = tokens[i]
            i += 1
        count = {"M": 2, "C": 6, "S": 4}.get(command.upper())
        if count is None:
            raise SystemExit("知らないパスの命令です: " + command)
        n = [float(t) for t in tokens[i:i + count]]
        i += count
        if command.islower():
            n = [v + (y if j % 2 else x) for j, v in enumerate(n)]
        if command.upper() == "M":
            x, y = n
            points.append((x, y))
            continue
        if command.upper() == "S":
            n = ([2 * x - last[0], 2 * y - last[1]] if last else [x, y]) + n
        x1, y1, x2, y2, x3, y3 = n
        for step in range(1, 25):  # 1つの曲線を 24 本の直線に分ける
            t = step / 24
            a, b, c, e = (1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t ** 3
            points.append((a * x + b * x1 + c * x2 + e * x3, a * y + b * y1 + c * y2 + e * y3))
        x, y, last = x3, y3, (x2, y2)
    return points


def draw(strokes, size, maskable):
    """線を描いて、画素ごとの白さ(0〜1)を返す。線の端と角は丸い。"""
    xs = [p[0] for stroke in strokes for p in stroke]
    ys = [p[1] for stroke in strokes for p in stroke]
    cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2  # 字のまん中を、アイコンのまん中に合わせる
    if maskable:
        farthest = max(math.hypot(p[0] - cx, p[1] - cy) for stroke in strokes for p in stroke)
        scale = size * MASKABLE_RADIUS / (farthest + LINE_WIDTH / 2)
    else:
        scale = size * NORMAL_SIZE / (max(max(xs) - min(xs), max(ys) - min(ys)) + LINE_WIDTH)
    radius = LINE_WIDTH * scale / 2

    white = [[0.0] * size for _ in range(size)]
    for stroke in strokes:
        line = [((px - cx) * scale + size / 2, (py - cy) * scale + size / 2) for px, py in stroke]
        for (ax, ay), (bx, by) in zip(line, line[1:]):
            dx, dy = bx - ax, by - ay
            length2 = dx * dx + dy * dy
            for row in range(max(0, int(min(ay, by) - radius - 1)), min(size, int(max(ay, by) + radius + 2))):
                for col in range(max(0, int(min(ax, bx) - radius - 1)), min(size, int(max(ax, bx) + radius + 2))):
                    px, py = col + 0.5, row + 0.5
                    t = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / length2)) if length2 else 0
                    distance = math.hypot(px - ax - t * dx, py - ay - t * dy)
                    value = max(0, min(1, radius - distance + 0.5))  # ふちは、なめらかに
                    if value > white[row][col]:
                        white[row][col] = value
    return white


def save_png(path, white):
    """透明なし(RGB)の PNG にして保存する。"""
    size = len(white)
    rows = bytearray()
    for line in white:
        rows.append(0)
        for value in line:
            rows.extend(round(b + (w - b) * value) for b, w in zip(BACKGROUND, LINE))

    def chunk(name, data):
        return struct.pack(">I", len(data)) + name + data + struct.pack(">I", zlib.crc32(name + data))

    path.write_bytes(b"\x89PNG\r\n\x1a\n"
                     + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0))
                     + chunk(b"IDAT", zlib.compress(bytes(rows), 9))
                     + chunk(b"IEND", b""))


def main():
    strokes = [to_points(d) for d in load_strokes()]
    folder = ROOT / "icons"
    folder.mkdir(exist_ok=True)
    for name, size, maskable in ICONS:
        save_png(folder / name, draw(strokes, size, maskable))
        print("icons/" + name, str(size) + "×" + str(size))


if __name__ == "__main__":
    main()
