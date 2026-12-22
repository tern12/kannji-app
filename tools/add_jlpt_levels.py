#!/usr/bin/env python3
"""アプリ(index.html)に入っているすべての字に、JLPT のレベル(N5〜N1)を付ける。

使い方(リポジトリのいちばん上のフォルダで):
    python tools/add_jlpt_levels.py            # 確認だけ(index.html は変えない)
    python tools/add_jlpt_levels.py --write    # index.html に書き込む

字を足したあと(tools/add_kanjidic_grade.py のあと)にも、もう一度動かすと、新しい字にもレベルが付く。

レベルのもと:
    Jonathan Waller さんの JLPT Resources(https://www.tanos.co.uk/jlpt/ 、CC BY)の漢字リスト。
    tanos.co.uk を直接読めなかったため、同じリストをもとにした davidluzgouveia/kanji-data の
    kanji.json の jlpt_new を使う(README に「JLPT: Jonathan Waller's JLPT Resources page」とある。
    リポジトリのライセンスは MIT)。
        https://github.com/davidluzgouveia/kanji-data
    ダウンロードした kanji.json は tools/data/kanji-data/ に置く(.gitignore で、リポジトリには入れない)。
    なければ、下の KANJI_DATA_URL(決まったコミット)から取ってくる。

書き方:
    KANJI の各字の「k: "日", grade: 1, yomi: …」を「k: "日", grade: 1, jlpt: 5, yomi: …」にする。
    5 が N5、1 が N1。リストにない字は null。もう付いていれば、付け直す。
"""

import argparse
import json
import re
import subprocess
import sys
import urllib.request
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KANJI_DATA_COMMIT = "00fd7079c3890f430759536f91aa5e854ec0ca4f"
KANJI_DATA_URL = "https://raw.githubusercontent.com/davidluzgouveia/kanji-data/" + KANJI_DATA_COMMIT + "/kanji.json"
NL = "\r\n"  # index.html の改行(CRLF)


def download(url, dest):
    """url を dest に保存する。Python で取れないとき(証明書の設定がない Windows の Python など)は curl で取る。"""
    dest.parent.mkdir(parents=True, exist_ok=True)
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "kanji-app-tools"})
        with urllib.request.urlopen(req, timeout=60) as res:
            dest.write_bytes(res.read())
        return
    except Exception as e:
        first_error = e
    try:
        r = subprocess.run(["curl", "-sSfL", "--max-time", "120", "-o", str(dest), url],
                           capture_output=True, text=True)
    except OSError:
        raise RuntimeError(str(first_error))
    if r.returncode != 0:
        dest.unlink(missing_ok=True)
        raise RuntimeError(str(first_error) + " / curl: " + r.stderr.strip())


def main():
    p = argparse.ArgumentParser(description="index.html のすべての字に JLPT のレベルを付ける")
    p.add_argument("--source", type=Path, default=ROOT / "tools" / "data" / "kanji-data" / "kanji.json")
    p.add_argument("--html", type=Path, default=ROOT / "index.html")
    p.add_argument("--write", action="store_true", help="index.html に書き込む(付けないと確認だけ)")
    args = p.parse_args()

    if not args.source.exists():
        print("kanji.json がないので取ってくる:", KANJI_DATA_URL)
        download(KANJI_DATA_URL, args.source)
    data = json.loads(args.source.read_text(encoding="utf-8"))
    level = {k: v.get("jlpt_new") for k, v in data.items() if isinstance(v, dict)}

    html = args.html.read_bytes().decode("utf-8")
    if "\n" in html.replace("\r\n", ""):
        sys.exit("index.html の改行が CRLF にそろっていない")
    a = html.find("const KANJI = [")
    b = html.find(NL + "];", a)
    if a < 0 or b < 0 or html.count("const KANJI = [") != 1:
        sys.exit("index.html の KANJI が見つからない")

    counts, none = Counter(), []
    def set_level(m):
        k = m.group(2)
        n = level.get(k)
        if n not in (1, 2, 3, 4, 5):
            n = None
            none.append(k)
        counts[n] += 1
        return m.group(1) + " jlpt: " + json.dumps(n) + ", yomi:"
    body, total = re.subn(r'^(    k: "(.)",(?: grade: [^,]+,)?)(?: jlpt: [^,]+,)? yomi:', set_level, html[a:b], flags=re.M)
    entries = len(re.findall(r'^    k: "', html[a:b], flags=re.M))
    if total != entries:
        sys.exit("レベルを付けられない書き方の字がある({} 字中 {} 字だけ)".format(entries, total))
    new = html[:a] + body + html[b:]

    print("レベルを付けた字:", total)
    for n in (5, 4, 3, 2, 1):
        print("  N{}: {}字".format(n, counts[n]))
    print("  レベルなし: {}字 {}".format(len(none), "".join(none)))
    if args.write:
        if new != html:
            args.html.write_bytes(new.encode("utf-8"))
            print("index.html に書き込みました")
        else:
            print("index.html は変わりませんでした(もう付いています)")
    else:
        print("(確認だけ。書き込むときは --write を付ける)")


if __name__ == "__main__":
    main()
