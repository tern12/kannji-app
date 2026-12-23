#!/usr/bin/env python3
"""例の言葉と例文を、見直すための道具。index.html は変えない。

1回目の見直し(正しさ)で使う:
    - 言葉と読みを、辞書(jamdict-data に入っている JMdict)とくらべる
    - 例文と言葉のふりがなを、SudachiPy と janome(どちらも読みを調べるソフト)の結果とくらべる
    - 言葉と例文の訳が空でないか、ふりがなのない漢字がないかを見る
2回目から先は、人(またはAI)が読んで見直す。--batch で、20字ずつの一覧を出す。

使い方(リポジトリのいちばん上のフォルダで):
    pip install jamdict-data sudachipy sudachidict_core janome     # リポジトリには入れない
    python tools/review_words.py                    # 全部を調べて、気になるところを出す
    python tools/review_words.py --batch 3          # 41〜60番目の字(0から数えて2番目の組)の一覧を出す
    python tools/review_words.py --batch 3 --only ja   # 日本語だけ(2回目用)。en なら英語とスペイン語だけ(3回目用)
"""

import argparse
import re
import sqlite3
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
from check_readings import load_app  # noqa: E402
from check_example_sentences import KANJI_CHAR, RUBY, hira, my_parts, open_sudachi, reading, reading_diffs, surface  # noqa: E402
from pick_example_words import open_dictionary  # noqa: E402

SIZE = 20
COMMON = {"news1", "ichi1", "spec1", "spec2", "gai1"}
RARE = ("arch", "obs", "rare", "obsc", "poet", "archaism", "obsolete term", "rare term", "obscure term")


def words_of(item):
    """[(音/訓, 読み, 言葉のデータ), …]"""
    return [(name, r["yomi"], w) for kind, name in (("on", "音"), ("kun", "訓")) for r in item[kind] for w in r.get("words", [])]


def look_up(db, text, kana):
    """辞書のことば。{ 'seqs': 書き方があるもの, 'match': 読みも合うもの, 'marks': よく使う印, 'gloss': 意味, 'readings': 読み }"""
    seqs = [r[0] for r in db.execute("SELECT DISTINCT idseq FROM Kanji WHERE text = ?", (text,))]
    if not KANJI_CHAR.search(text):
        seqs = [r[0] for r in db.execute("SELECT DISTINCT idseq FROM Kana WHERE text = ?", (text,))]
    out = {"seqs": seqs, "match": [], "marks": set(), "gloss": [], "readings": [], "misc": set()}
    for seq in seqs:
        kanas = [r[0] for r in db.execute("SELECT text FROM Kana WHERE idseq = ?", (seq,))]
        out["readings"] += kanas
        if hira(kana) not in {hira(k) for k in kanas}:
            continue
        out["match"].append(seq)
        out["marks"] |= {r[0] for r in db.execute(
            "SELECT p.text FROM KJP p JOIN Kanji k ON k.ID = p.kid WHERE k.idseq = ? AND k.text = ?", (seq, text))}
        for (sid,) in db.execute("SELECT ID FROM Sense WHERE idseq = ?", (seq,)).fetchall():
            misc = {r[0] for r in db.execute("SELECT text FROM misc WHERE sid = ?", (sid,))}
            gloss = [r[0] for r in db.execute("SELECT text FROM SenseGloss WHERE sid = ? AND (lang = 'eng' OR lang = '' OR lang IS NULL)", (sid,))]
            if gloss:
                out["gloss"].append("; ".join(gloss))
                out["misc"] |= misc
    return out


def forms_of(w):
    """辞書で引く形。「相談する」「丁寧な」「その他」「お客様」などは、辞書の見出しの形も試す。"""
    text, kana = surface(w), reading(w)
    forms = [(text, kana)]
    for tail in ("する", "な", "の", "に", "と"):
        if text.endswith(tail) and len(text) > len(tail) + 0:
            forms.append((text[:-len(tail)], kana[:-len(tail)]))
    for head in ("その", "お", "ご"):
        if text.startswith(head):
            forms.append((text[len(head):], kana[len(head):]))
    return forms


def open_janome():
    try:
        from janome.tokenizer import Tokenizer
    except ImportError:
        return None
    tok = Tokenizer()
    return lambda text: [(m.surface, hira(m.reading) if KANJI_CHAR.search(m.surface) and m.reading != "*" else hira(m.surface)) for m in tok.tokenize(text)]


def check_word(db, sudachi, janome, w):
    """[(番号, 説明), …]"""
    found = []
    text, kana = surface(w["w"]), reading(w["w"])
    hits = [look_up(db, *f) for f in forms_of(w["w"])]
    hit = next((h for h in hits if h["match"]), None)
    if not hit:
        known = sorted({r for h in hits for r in h["readings"]})
        found.append("読みが辞書と違う({} / 辞書 {})".format(kana, "・".join(known)) if known else "辞書にない")
    else:
        if not hit["marks"] & COMMON:
            found.append("よく使う印がない({})".format("・".join(sorted(hit["marks"])) or "印なし"))
        if hit["misc"] & set(RARE):
            found.append("古い・まれの印: " + "・".join(sorted(hit["misc"])))
    if KANJI_CHAR.search(RUBY.sub("", w["w"])):
        found.append("ふりがなのない漢字")
    for name, tool in (("SudachiPy", sudachi), ("janome", janome)):
        if tool:
            for d in reading_diffs(my_parts(w["w"]), tool(text)):
                found.append("{} の読み {} → {}".format(name, d[1], d[2]))
    for lang in ("en", "es"):
        if not w.get(lang, "").strip():
            found.append(lang + " が空")
    return found, hit


def check_sentence(sudachi, janome, s):
    found, text = [], surface(s["ja"])
    if KANJI_CHAR.search(RUBY.sub("", s["ja"])):
        found.append("ふりがなのない漢字")
    for name, tool in (("SudachiPy", sudachi), ("janome", janome)):
        if tool:
            found += ["{} の読み {}: {} → {}".format(name, *d) for d in reading_diffs(my_parts(s["ja"]), tool(text))]
    for lang in ("en", "es"):
        if not s.get(lang, "").strip():
            found.append(lang + " が空")
    return found


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--batch", type=int, default=0, help="何番目の組か(1から)。なければ、全部の気になるところだけを出す")
    ap.add_argument("--only", choices=["ja", "en"], help="ja: 日本語だけ、en: 英語とスペイン語だけ")
    ap.add_argument("--html", default=str(ROOT / "index.html"), help="調べる index.html(ほかの版とくらべるとき)")
    args = ap.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")
    kanji, handmade = load_app(Path(args.html))
    part = kanji if not args.batch else kanji[(args.batch - 1) * SIZE:args.batch * SIZE]
    tools = None if args.only else (open_dictionary(), open_sudachi(), open_janome())
    total = {"字": len(part), "言葉": 0, "文": 0, "気になる言葉": 0, "気になる文": 0}
    for x in part:
        own = "(自分で作った字)" if kanji.index(x) < handmade else ""
        lines, flagged = [], False
        for kind, yomi, w in words_of(x):
            total["言葉"] += 1
            tag = ("録音" if w.get("audio") else "") + ("" if w.get("auto") else "・手")
            if args.only == "ja":
                lines.append("  {}{} {}({}){}".format(kind, yomi, surface(w["w"]), reading(w["w"]), tag))
            elif args.only == "en":
                lines.append("  W {} | {} [{}]".format(w["en"], w["es"], tag))
            else:
                notes, hit = check_word(*tools, w)
                if notes:
                    flagged = True
                    total["気になる言葉"] += 1
                if notes or args.batch:
                    lines.append("  {}{} {}({}) {} | {} [{}] {}{}".format(
                        kind, yomi, surface(w["w"]), reading(w["w"]), w["en"], w["es"], tag,
                        " ★" + "、".join(notes) if notes else "", "  辞書: " + " / ".join(hit["gloss"][:3])[:160] if hit and args.batch else ""))
        for s in x["ex"]:
            total["文"] += 1
            if args.only == "ja":
                lines.append("  例 " + s["ja"])
            elif args.only == "en":
                lines.append("  S {} | {}".format(s["en"], s["es"]))
            else:
                notes = check_sentence(tools[1], tools[2], s)
                if notes:
                    flagged = True
                    total["気になる文"] += 1
                if notes or args.batch:
                    lines.append("  例 {} | {} | {}{}".format(s["ja"], s["en"], s["es"], " ★" + "、".join(notes) if notes else ""))
        if args.batch or flagged:
            m = x["mean"]
            head = {"ja": "", "en": " {} | {}".format(m["en"], m["es"]), None: " {} | {} | {}".format(m["ja"], m["en"], m["es"])}[args.only]
            print("{}{} N{}{}".format(x["k"], own, x["jlpt"], head))
            print("\n".join(lines))
    print("---", total)


if __name__ == "__main__":
    main()
