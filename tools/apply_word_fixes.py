#!/usr/bin/env python3
"""言葉の見直し(tools/word_fixes.json)を、index.html に入れる。もう入っているものは、とばす。

使い方(リポジトリのいちばん上のフォルダで):
    python tools/apply_word_fixes.py            # 入れられるかを確かめるだけ
    python tools/apply_word_fixes.py --write    # index.html に入れる

守っていること:
    - 自分で作った字(「小学1年生」より前)と、録音(audio)が付いている言葉は、変えない(見つけたら止まる)。
      ただし、アプリを作った人が見て決めたもの(decided: true)は変える。録音は日本語なので、訳だけを変えて、録音はそのまま
    - 前の中身が word_fixes.json の old と同じときだけ、書きかえる(だれかが手で直したものは、上書きしない)
    - 直した言葉は、auto: true を消す(add_example_words.py が選び直すときに、消えないように)
"""

import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
from check_readings import load_app  # noqa: E402

HTML = ROOT / "index.html"


def text_of(d, keys):
    return ", ".join('{}: {}'.format(k, json.dumps(d[k], ensure_ascii=False)) for k in keys if k in d)


def apply_fix(block, f):
    """字1つ分の文字(block)を書きかえる。(新しい block, 結果) を返す。"""
    old, new = f["old"], f["new"]
    if f["kind"] == "例文":
        a, b = "{ " + text_of(old, ("ja", "en", "es")) + " }", "{ " + text_of(new, ("ja", "en", "es")) + " }"
    elif f["kind"] == "字の意味":
        a, b = text_of(old, ("en", "es")) + " },", text_of(new, ("en", "es")) + " },"
        line = re.search(r"mean: \{.*", block)
        if a not in line.group():
            return block, "もう入っている" if b in line.group() else "前の中身が違う"
        return block.replace(line.group(), line.group().replace(a, b), 1), "入れた"
    else:
        a, b = "{ " + text_of(old, ("w", "en", "es")) + ", auto: true }", "{ " + text_of(new, ("w", "en", "es", "audio")) + " }"
        if f.get("decided") and "audio" in old:
            if new["w"] != old["w"] or new.get("audio") != old["audio"]:
                sys.exit("止めました: 「{}」は、録音と言葉が合わなくなります".format(f["k"]))
            a = "{ " + text_of(old, ("w", "en", "es", "audio"))
            a += ", auto: true }" if a + ", auto: true }" in block else " }"
    if block.count(a) != 1:
        if b in block:
            return block, "もう入っている"
        sys.exit("止めました: 「{}」の {} が、前の中身と違います(録音が付いているか、手で直してあるかもしれません)".format(f["k"], a))
    if "row" not in f:
        return block.replace(a, b), "入れた"
    # 別の読みの行へ移す: 前の行は空にして、新しい行に入れる
    nl = "\r\n" if "\r\n" in block else "\n"
    row_old = re.compile(r'words: \[' + nl + r' +' + re.escape(a) + "," + nl + r' +\] \}')
    empty = '{ yomi: "' + f["row"] + '", words: [] }'
    if len(row_old.findall(block)) != 1 or block.count(empty) != 1:
        sys.exit("止めました: 「{}」の読みの行を移せません".format(f["k"]))
    block = row_old.sub("words: [] }", block)
    return block.replace(empty, '{ yomi: "' + f["row"] + '", words: [' + nl + "        " + b + "," + nl + "      ] }"), "入れた"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--write", action="store_true")
    args = ap.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")
    fixes = json.loads((ROOT / "tools" / "word_fixes.json").read_text(encoding="utf-8"))
    kanji, handmade = load_app(HTML)
    own = {x["k"] for x in kanji[:handmade]}
    with open(HTML, encoding="utf-8", newline="") as fh:
        html = fh.read()
    count = {}
    for f in fixes:
        if f["k"] in own and not f.get("decided"):
            sys.exit("止めました: 「{}」は、自分で作った字です".format(f["k"]))
        start = html.index('    k: "' + f["k"] + '", ')
        end = re.compile(r"^  \},", re.M).search(html, start).end()
        block, result = apply_fix(html[start:end], f)
        html = html[:start] + block + html[end:]
        count[(f["kind"], result)] = count.get((f["kind"], result), 0) + 1
    for (kind, result), n in sorted(count.items()):
        print(kind, result, n)
    if args.write:
        with open(HTML, "w", encoding="utf-8", newline="") as fh:
            fh.write(html)
        print("index.html を書きかえました")


if __name__ == "__main__":
    main()
