#!/usr/bin/env python3
"""KANJIDIC2 から足した字から、常用漢字表にない読みを消す。

使い方(リポジトリのいちばん上のフォルダで):
    python tools/remove_non_joyo_readings.py            # 確認だけ(index.html は変えない)
    python tools/remove_non_joyo_readings.py --write    # index.html に書き込む
もう一度動かしても、消すものがなければ何も変わらない。

することの中身:
    - 対象は、index.html の KANJI のうち「小学N年生(KANJIDIC2 から…)」の見出しより下の字だけ。
      自分で作った字(見出しより上)は変えない。
    - 音読み・訓読みのうち、常用漢字表(文化庁、tools/joyo.py で読む)にない読みを、その行ごと消す。
      訓読みは、送り仮名を含めた形(例: あ[がる] → あがる)で比べる。
    - 一覧に出す読み(yomi)に、消した読みが入っていたら、残った読みで作り直す(最初の訓読み・最初の音読み)。
    - 書き方が tools/add_kanjidic_grade.py の作った形と違う字(手で直した字など)は、さわらずに知らせる。
"""

import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))  # 同じフォルダの joyo.py を使う
from joyo import get_joyo, plain  # noqa: E402

NL = "\r\n"  # index.html の改行(CRLF)
K_LINE = re.compile(r'^    k: "(.)",(.*) yomi: ("[^"]*"),$')
ON_ITEM = re.compile(r'^      \{ yomi: ("[^"]*"), words: \[\] \},$')
KUN_ITEM = re.compile(r'^      \{ yomi: ("[^"]*"), forms: ("[^"]*") \},$')
s = lambda text: json.dumps(text, ensure_ascii=False)


def section(entry, name, item):
    """entry の中の「on: [ … ],」などを探す。(始まり, 終わり, [読みの組…]) か、形が違えば None。"""
    head = "    " + name + ": ["
    i = next((n for n, l in enumerate(entry) if l.startswith(head)), None)
    if i is None:
        return None
    if entry[i] == head + "],":
        return i, i, []
    if entry[i] != head:
        return None
    items, j = [], i + 1
    while entry[j] != "    ],":
        m = item.match(entry[j])
        if not m:
            return None
        items.append(tuple(json.loads(g) for g in m.groups()))
        j += 1
    return i, j, items


def fix_entry(entry, joyo, report):
    m = K_LINE.match(entry[1]) if len(entry) > 1 else None
    if not m:
        report["skipped"].append("?(読めない形)")
        return entry
    k, middle, yomi = m.group(1), m.group(2), json.loads(m.group(3))
    if k not in joyo:
        report["skipped"].append(k + "(常用漢字ではない)")
        return entry
    on, kun = section(entry, "on", ON_ITEM), section(entry, "kun", KUN_ITEM)
    if on is None or kun is None:
        report["skipped"].append(k + "(書き方が違う)")
        return entry
    keep_on = [x for x in on[2] if x[0] in joyo[k]]
    keep_kun = [x for x in kun[2] if plain(x[0]) in joyo[k]]
    gone = [x[0] for x in on[2] if x not in keep_on] + [x[0] for x in kun[2] if x not in keep_kun]
    if not gone:
        return entry
    report["removed"].append((k, gone))

    def build(name, items, fmt):
        if not items:
            return ["    " + name + ": [],"]
        return ["    " + name + ": ["] + [fmt(x) for x in items] + ["    ],"]
    new_on = build("on", keep_on, lambda x: "      { yomi: " + s(x[0]) + ", words: [] },")
    new_kun = build("kun", keep_kun, lambda x: "      { yomi: " + s(x[0]) + ", forms: " + s(x[1]) + " },")
    # on と kun は並んでいる(on が先)。間にほかの行があっても、そのまま残す
    out = entry[:on[0]] + new_on + entry[on[1] + 1:kun[0]] + new_kun + entry[kun[1] + 1:]

    # 一覧の読みに、消した読みが入っていたら作り直す
    rest = [plain(x[0]) for x in keep_kun] + [x[0] for x in keep_on]
    if any(part not in rest for part in yomi.split("・")):
        new_yomi = "・".join(x for x in [plain(keep_kun[0][0]) if keep_kun else "", keep_on[0][0] if keep_on else ""] if x)
        out[1] = '    k: "' + k + '",' + middle + " yomi: " + s(new_yomi) + ","
        report["yomi"].append((k, yomi, new_yomi))
    return out


def main():
    p = argparse.ArgumentParser(description="KANJIDIC2 から足した字から、常用漢字表にない読みを消す")
    p.add_argument("--html", type=Path, default=ROOT / "index.html")
    p.add_argument("--write", action="store_true", help="index.html に書き込む(付けないと確認だけ)")
    args = p.parse_args()

    joyo, why = get_joyo()
    if joyo is None:
        sys.exit("常用漢字表を読めないので止めます: " + why)
    html = args.html.read_bytes().decode("utf-8")
    if "\n" in html.replace("\r\n", ""):
        sys.exit("index.html の改行が CRLF にそろっていない")
    a = html.index("const KANJI = [")
    b = html.index(NL + "];", a)
    head = html.find("// ---------- 小学", a, b)
    if head < 0 or "KANJIDIC2 から" not in html[head:html.find(NL, head)]:
        sys.exit("「小学N年生(KANJIDIC2 から…)」の見出しが見つからない")
    head = html.rfind(NL, a, head) + len(NL)  # 見出しの行の頭から

    lines, out, i = html[head:b].split(NL), [], 0
    report = {"removed": [], "yomi": [], "skipped": []}
    while i < len(lines):
        if lines[i] == "  {":
            j = lines.index("  },", i)
            out += fix_entry(lines[i:j + 1], joyo, report)
            i = j + 1
        else:
            out.append(lines[i])
            i += 1
    new = html[:head] + NL.join(out) + html[b:]

    total = sum(len(g) for _, g in report["removed"])
    print("常用漢字表にない読みを消す字: {} 字、読み {} 件".format(len(report["removed"]), total))
    for k, gone in report["removed"]:
        print("  " + k + ": " + "、".join(gone))
    print("一覧の読み(yomi)を作り直した字: {} 字".format(len(report["yomi"])))
    for k, old, newy in report["yomi"]:
        print("  {}: {} → {}".format(k, old, newy))
    if report["skipped"]:
        print("さわらなかった字:", "、".join(report["skipped"]))
    if args.write:
        if new != html:
            args.html.write_bytes(new.encode("utf-8"))
            print("index.html に書き込みました")
        else:
            print("index.html は変わりませんでした(消すものがありません)")
    else:
        print("(確認だけ。書き込むときは --write を付ける)")


if __name__ == "__main__":
    main()
