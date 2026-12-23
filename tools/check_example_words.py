#!/usr/bin/env python3
"""例の言葉を、辞書(JMdict)とくらべて確かめる。index.html は変えない。

使い方(リポジトリのいちばん上のフォルダで):
    pip install jamdict jamdict-data       # 辞書のデータ。リポジトリには入れない
    python tools/check_example_words.py    # 結果を画面と tools/reports/picked_example_words.md に出す

確かめること:
    1. 例の言葉が空の字が、0字になっている
    2. 言葉と読みが、辞書に本当にある
    3. ふりがなをつなげると、辞書の読みと同じになる
    4. その漢字が、例の言葉の中に入っている
    5. 英語とスペイン語の意味が、空になっていない
    6. 1字ずつに読みを分けられる(tools/pick_example_words.py で選んだ言葉だけ)
tools/pick_example_words.py で選んだ言葉に問題があれば、× を出して終わる(終了コード 1)。
もとから入っていた言葉の問題は、直さずに「参考」として一覧に出す。
"""

import re
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))  # 同じフォルダの部品を使う
from add_example_words import KANA, has_words, hira, plain_word, ruby, sound_changes  # noqa: E402
from check_readings import load_app  # noqa: E402
from pick_example_words import PICKS, open_dictionary  # noqa: E402

OUT = ROOT / "tools" / "reports" / "picked_example_words.md"


def problems_of(db, k, w):
    """1つの言葉の問題を、[(番号, 説明), …] で返す。"""
    text, reading = plain_word(w["w"])
    found = []
    seqs = [r[0] for r in db.execute("SELECT idseq FROM Kanji WHERE text = ?", (text,))]
    readings = {r[0] for seq in seqs for r in db.execute("SELECT text FROM Kana WHERE idseq = ?", (seq,))}
    if not seqs:
        found.append((2, "この書き方が辞書にない"))
    elif hira(reading) not in {hira(r) for r in readings}:
        found.append((3, "ふりがなが辞書の読み({})と違う: {}".format("、".join(sorted(readings)), reading)))
    if not KANA.match(reading):
        found.append((3, "ふりがなが付いていない漢字がある: " + w["w"]))
    if k not in text:
        found.append((4, "その漢字が入っていない"))
    for key, name in (("en", "英語"), ("es", "スペイン語")):
        if not w.get(key, "").strip():
            found.append((5, name + "の意味が空"))
    return found


def can_split(db, parts):
    """1字ずつの読みが、KANJIDIC2 のその字の読み(にごる・つまる形もよい)と合うか。"""
    for c, r in parts:
        if not r:
            continue
        rows = db.execute("SELECT r.value FROM character c JOIN rm_group g ON g.cid = c.ID JOIN reading r ON r.gid = g.ID "
                          "WHERE c.literal = ? AND r.r_type IN ('ja_on', 'ja_kun')", (c,)).fetchall()
        known = set()
        for (v,) in rows:
            base = hira(v.strip("-").split(".")[0])
            known |= {base, hira(v.strip("-").replace(".", ""))} | set(sound_changes(base, True))
        if r not in known:
            return False
    return True


def main():
    db = open_dictionary()
    kanji, _ = load_app(ROOT / "index.html")
    empty = [x["k"] for x in kanji if not has_words(x)]
    chosen = {(k, ruby(w["parts"])): w for k, words in PICKS.items() for w in words}

    mine, bad, old, total = [], [], [], 0
    for x in kanji:
        for kind in ("on", "kun"):
            for r in x[kind]:
                for w in r.get("words", []):
                    total += 1
                    found = problems_of(db, x["k"], w)
                    key = (x["k"], w["w"])
                    if key not in chosen:
                        old += [(x["k"], plain_word(w["w"])[0], n, text) for n, text in found]
                        continue
                    if not can_split(db, chosen[key]["parts"]):
                        found.append((6, "1字ずつに読みを分けられない"))
                    if not w.get("auto"):
                        found.append((0, "自動で入れた印(auto: true)がない"))
                    bad += [(x["k"], plain_word(w["w"])[0], n, text) for n, text in found]
                    mine.append((x["k"], ("音 " if kind == "on" else "訓 ") + r["yomi"], *plain_word(w["w"]), w["en"], w["es"]))
    missing = [k + " " + w for k, w in chosen if (k, plain_word(w)[0]) not in {(m[0], m[2]) for m in mine}]

    names = ["例の言葉が空の字が、0字になっている", "言葉と読みが、辞書に本当にある", "ふりがなをつなげると、辞書の読みと同じになる",
             "その漢字が、例の言葉の中に入っている", "英語とスペイン語の意味が、空になっていない", "1字ずつに読みを分けられる"]
    count = [len(empty)] + [sum(1 for b in bad if b[2] == n) for n in range(2, 7)]
    lines = ["# 1字ずつ見て選んだ例の言葉", "",
             "- 作った日: " + date.today().isoformat(),
             "- 作り方: `python tools/pick_example_words.py --write` のあとに `python tools/check_example_words.py`",
             "- データ: JMdict(EDRDG、CC BY-SA 4.0)。Python の jamdict-data に入っているもの",
             "- スペイン語の訳は、英語の意味をもとに AI が付けた",
             "- index.html の中では、`auto: true` が付いている", "",
             "## 選んだ言葉({} 字、{} 語)".format(len({m[0] for m in mine}), len(mine)), "",
             "| 字 | 使った読み | 言葉 | 読み | English | Español |", "|---|---|---|---|---|---|"]
    lines += ["| " + " | ".join(m) + " |" for m in mine]
    lines += ["", "## チェック", "", "| 確かめたこと | 問題の数 | |", "|---|---|---|"]
    lines += ["| {}. {} | {} | {} |".format(i + 1, name, n, "×" if n else "○") for i, (name, n) in enumerate(zip(names, count))]
    lines += ["", "見つかった問題: " + ("、".join("{} {}({})".format(b[0], b[1], b[3]) for b in bad) or "なし")]
    lines += ["", "## 参考: もとから入っていた言葉({} 語)で気になったところ".format(total - len(mine)), "",
              "もとから入っている字は変えない、という決まりなので、直していない。", ""]
    lines += ["- {} {}: {}".format(o[0], o[1], o[3]) for o in sorted(old, key=lambda o: o[2])] or ["なし"]
    text = "\n".join(lines) + "\n"
    OUT.write_text(text, encoding="utf-8")
    print(text)
    if empty or bad or missing:
        sys.exit("直すところがあります: 空の字 {} / 問題 {} / 入っていない言葉 {}".format("".join(empty) or "なし", len(bad), "、".join(missing) or "なし"))


if __name__ == "__main__":
    main()
