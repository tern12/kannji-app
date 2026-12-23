#!/usr/bin/env python3
"""例の言葉が1つもない字に、1字ずつ見て選んだ言葉を、index.html に入れる。

tools/add_example_words.py(自動で選ぶ)で言葉が見つからなかった字のためのもの。
このスクリプトは候補を出すだけで、どれにするかは人(またはAI)が見て決めて、下の PICKS に書く。

使い方(リポジトリのいちばん上のフォルダで):
    pip install jamdict jamdict-data                  # 辞書(JMdict)のデータ。リポジトリには入れない
    python tools/pick_example_words.py                # 例の言葉がない字の候補を出す(index.html は変えない)
    python tools/pick_example_words.py --write        # PICKS の言葉を、例の言葉がない字にだけ入れる
    python tools/check_example_words.py               # 入れたあとに確かめる

候補に出す言葉: 書き方と読みの両方に、よく使う言葉の印(news1・ichi1・spec1・gai1)がある、4文字までの言葉。
選ぶときに気をつけること:
    - 日本語を勉強している人が、生活でよく見る言葉。ほかの漢字も、なるべくアプリにある、やさしい字
    - 古い言葉、失礼な言葉、人の名前、地名、1字ずつに読みを分けられない言葉(今日 など)は選ばない
    - 1字に1〜2個。できれば、音読みの言葉と訓読みの言葉を1つずつ
    - 英語は辞書の意味を短くする。この辞書にスペイン語はないので、英語をもとに短い訳を付ける(今の PICKS は AI が付けた)

index.html には、add_example_words.py と同じ形で、auto: true を付けて入れる。
add_example_words.py --redo は auto: true の言葉を消して選び直すので、そのあとは、これをもう一度動かす。
"""

import argparse
import re
import sqlite3
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))  # 同じフォルダの部品を使う
from add_example_words import COMMON, has_words, insert_words, report  # noqa: E402
from check_readings import load_app  # noqa: E402

# 1字ずつ見て選んだ言葉。parts は、言葉を [漢字, 読み] に1字ずつ分けたもの(かなは [かな, ""])。
# where は、その字のどの読みのところに入れるか("on" か "kun" と、0からの番号)
PICKS = {
    # 印が付いている言葉は「昭和」だけ。元号(人の名前や地名ではない)で、生年月日や「昭和の日」などでよく見る
    "昭": [{"parts": [["昭", "しょう"], ["和", "わ"]], "where": ("on", 0),
            "en": "Shōwa era (1926-1989)", "es": "era Shōwa (1926-1989)"}],
}


def open_dictionary():
    try:
        from jamdict_data import JAMDICT_DB_PATH
    except ImportError:
        sys.exit("辞書がありません。先に pip install jamdict jamdict-data を動かしてください")
    return sqlite3.connect("file:" + Path(JAMDICT_DB_PATH).as_posix() + "?mode=ro", uri=True)


def candidates(db, k):
    """字 k が入っている、よく使う4文字までの言葉。[(言葉, 読み, 意味, 注意の印), …]"""
    rows = db.execute("SELECT ID, idseq, text FROM Kanji WHERE text LIKE ? AND length(text) <= 4", ("%" + k + "%",)).fetchall()
    out = []
    for kid, seq, text in rows:
        marks = {r[0] for r in db.execute("SELECT text FROM KJP WHERE kid = ?", (kid,))}
        if not marks & COMMON:
            continue
        readings = [r[0] for r in db.execute(
            "SELECT DISTINCT n.text FROM Kana n JOIN KNP p ON p.kid = n.ID WHERE n.idseq = ? AND p.text IN (%s)" % ",".join("?" * len(COMMON)),
            (seq, *sorted(COMMON)))]
        senses = [r[0] for r in db.execute("SELECT g.text FROM Sense s JOIN SenseGloss g ON g.sid = s.ID WHERE s.idseq = ? ORDER BY s.ID, g.rowid", (seq,))]
        notes = sorted({r[0] for r in db.execute("SELECT m.text FROM Sense s JOIN misc m ON m.sid = s.ID WHERE s.idseq = ?", (seq,))})
        out += [(text, r, "; ".join(senses[:4]), "、".join(notes)) for r in readings]
    return sorted(out, key=lambda c: (len(c[0]), c[0]))


def main():
    p = argparse.ArgumentParser(description="例の言葉がない字に、1字ずつ見て選んだ言葉を入れる")
    p.add_argument("--html", type=Path, default=ROOT / "index.html")
    p.add_argument("--write", action="store_true", help="PICKS の言葉を index.html に書き込む(付けないと候補を出すだけ)")
    args = p.parse_args()

    kanji, _ = load_app(args.html)
    empty = [x["k"] for x in kanji if not has_words(x)]
    print("例の言葉がない字: {} 字 {}".format(len(empty), "".join(empty)))
    if not args.write:
        db = open_dictionary()
        for k in empty:
            print("\n" + k + (" (PICKS にあり)" if k in PICKS else ""))
            for c in candidates(db, k) or [("候補なし", "", "", "")]:
                print("  " + " | ".join(c))
        return

    html = args.html.read_bytes().decode("utf-8")
    nl = "\r\n" if "\r\n" in html else "\n"
    lines = html.split(nl)
    done = []
    for k in empty:
        if k not in PICKS:
            continue
        i = next(n for n, line in enumerate(lines) if re.match('    k: "' + k + '",', line)) - 1
        j = lines.index("  },", i)
        lines[i:j + 1] = insert_words(lines[i:j + 1], [(None, w["where"], w) for w in PICKS[k]])
        done.append(k)
    args.html.write_bytes(nl.join(lines).encode("utf-8"))
    print("言葉を入れた字: {} 字 {}".format(len(done), "".join(done)))
    if args.html == ROOT / "index.html":  # 自動で入れた言葉の一覧も、今の中身に合わせる
        (ROOT / "tools" / "reports" / "example_words.md").write_text(report(load_app(args.html)[0])[0], encoding="utf-8")


if __name__ == "__main__":
    main()
