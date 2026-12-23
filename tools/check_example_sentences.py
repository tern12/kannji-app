#!/usr/bin/env python3
"""例文(KANJI の ex)を確かめて、一覧を tools/reports/example_sentences.md に書く。index.html は変えない。

使い方(リポジトリのいちばん上のフォルダで):
    pip install sudachipy sudachidict_core      # 読みを調べるソフトと辞書。リポジトリには入れない
    python tools/check_example_sentences.py
字や例文を足したあとにも、そのままもう一度動かせる。直すところがあれば、最後に出して終わる(終了コード 1)。

例文の書き方(index.html の ex):
    { ja: "{毎日|まいにち}、{歩|ある}いて{学校|がっこう}に{行|い}きます。", en: "…", es: "…" }
    - その字の例の言葉(1つ目)を、words に書いてあるのと同じ形で入れる(画面で太字になる)。
      1つ目が使えない字は、下の OTHER_WORD に、代わりの言葉と理由を書く
    - 「です・ます」の文で、20文字まで(、や。も数える)。すべての漢字にふりがなを付ける

確かめること:
    1. 例文がない字が、0字になっている
    2. 文の中に、その漢字と例の言葉が入っている
    3. 20文字以内で、同じ文がほかの字にない
    4. 英語とスペイン語の訳が、空になっていない
    5. すべての漢字にふりがなが付いていて、「です・ます」で終わっている
    6. ふりがなを SudachiPy の読みと比べて、違うところは全部見直した(見直した結果は、下の REVIEWED に書く)
2〜6 は、AI が書いた例文だけ。もとから例文がある字(自分で作った29字)は変えない決まりなので、気になったところを一覧にするだけ。
"""

import re
import sys
from collections import defaultdict
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))  # 同じフォルダの部品を使う
from check_readings import load_app  # noqa: E402

OUT = ROOT / "tools" / "reports" / "example_sentences.md"
MAX = 20
RUBY = re.compile(r"\{([^|{}]+)\|([^|{}]+)\}")
KANJI_CHAR = re.compile(r"[一-龯々〆ヶ]")
POLITE = re.compile(r"(です|ます|でした|ました|ません|ましょう|でしょう|ください)か?。$")

# 例の言葉の1つ目を使わなかった字: (使った言葉, 理由)
OTHER_WORD = {
    "首": ("{足首|あしくび}", "1つ目の「首相」は、政治の話になるため"),
    "去": ("{去|さ}る", "1つ目の「死去」は、暗い話になるため"),
    "死": ("{死|し}ぬ", "1つ目の「死去」は、暗い話になるため(「死ぬほど」という、ふだんの言い方にした)"),
    "雲": ("{雲|くも}", "1つ目の「暗雲」は、「悪いことが起こりそう」の意味で使う言葉で、本当の雲にはふつう使わないため"),
    "戸": ("{雨戸|あまど}", "1つ目の「門戸」は、N5〜N4 の人には難しいため"),
    "夏": ("{夏|なつ}", "1つ目の「春夏秋冬」は、「春夏秋冬の中で」とは言わないため"),
    "親": ("{親|おや}", "1つ目の「肉親」は、話すときにはほとんど使わないため"),
    "数": ("{数|かぞ}える", "1つ目の「多数」は、話すときにはかたいため"),
    "雪": ("{大雪|おおゆき}", "1つ目の「積雪」は、天気予報の言葉のため"),
    "父": ("{父|ちち}", "1つ目の「父母」は、書類の言葉のため(話すときは「両親」)"),
    "母": ("{母|はは}", "1つ目の「父母」は、書類の言葉のため(話すときは「両親」)"),
    "暗": ("{暗|くら}い", "1つ目の「明暗」は、話すときにはほとんど使わないため"),
    "君": ("{君|きみ}", "1つ目の「君主」は、N5〜N4 の人には難しいため"),
    "里": ("{里帰|さとがえ}り", "1つ目の「里(り)」は、昔の長さの単位で、今は使わないため"),
    "祭": ("{祭|まつ}り", "1つ目の「祭日」は、古い言い方のため(今は「祝日」)"),
    "拾": ("{拾|ひろ}う", "1つ目の「収拾」は、N5〜N4 の人には難しいため"),
    "暑": ("{暑|あつ}い", "1つ目の「避暑」は、ふだんあまり使わないため"),
    "消": ("{消|き}える", "1つ目の「消息」は、N5〜N4 の人には難しいため"),
}

# SudachiPy と読みが違ったところを、1つずつ見直した結果: (文の中の部分, 例文の読み, SudachiPy の読み) → 理由
REVIEWED = {
    ("九月", "くがつ", "きゅうがつ"): "例文が正しい。月の名前は「くがつ」(ソフトは数字と「月」を分けて読んでいる)",
    ("四月", "しがつ", "よんがつ"): "例文が正しい。月の名前は「しがつ」(同じ理由)",
    ("七月", "しちがつ", "なながつ"): "例文が正しい。月の名前は「しちがつ」(同じ理由)",
    ("七時", "しちじ", "ななじ"): "例文が正しい。時間は「しちじ」とふつう言う",
    ("一回", "いっかい", "いちかい"): "例文が正しい。「いっかい」と、つまる音になる",
    ("三百年", "さんびゃくねん", "さんひゃくねん"): "例文が正しい。「さんびゃく」と、にごる音になる",
    ("一年中", "いちねんじゅう", "いちねんちゅう"): "例文が正しい。「1年の間ずっと」の意味では「じゅう」",
    ("箱", "はこ", "ばこ"): "例文が正しい。「この箱」「箱の」のように、1つの言葉のときは「はこ」",
    ("日本", "にほん", "にっぽん"): "どちらも正しい。ふだんよく使い、「日本語」とも同じ「にほん」にした",
    ("何", "なに", "なん"): "例文が正しい。「何を」「何か」は「なに」",
    ("春夏秋冬", "しゅんかしゅうとう", "はるなつあきふゆ"): "例文が正しい。例の言葉の読みと同じ",
    ("寒気", "かんき", "さむけ"): "例文が正しい。天気の「冷たい空気」は「かんき」(「さむけ」は、体がぞくぞくすること)",
}

# 自信がない文: 字 → 理由
UNSURE = {
    "寒": "「寒気」は「さむけ」とも読む。天気の話なので「かんき」",
    "急": "「急行」は電車の種類の意味で使った。アプリの例の言葉の訳(hurrying; rushing)とは意味が違う",
    "調": "「調子」は「具合」の意味で使った。アプリの例の言葉の訳(tune; tone)とは意味が違う",
    "葉": "「紅葉」は「もみじ」とも読む。例の言葉と同じ「こうよう」にした",
    "等": "「高等学校」は正しい名前。ふだんは「高校」と言う",
}


def surface(text):
    return RUBY.sub(r"\1", text)


def reading(text):
    return RUBY.sub(r"\2", text)


def hira(text):
    return "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in text)


def words_of(item):
    return [w["w"] for r in item["on"] + item["kun"] for w in r.get("words", [])]


def target_word(item):
    return OTHER_WORD[item["k"]][0] if item["k"] in OTHER_WORD else (words_of(item) or [""])[0]


# ---------- 読みを SudachiPy と比べる ----------
def open_sudachi():
    try:
        from sudachipy import dictionary, tokenizer
        tok = dictionary.Dictionary().create()
    except Exception as e:  # 入っていない・辞書がない
        sys.exit("SudachiPy が使えません。先に pip install sudachipy sudachidict_core を動かしてください\n" + repr(e))
    mode = tokenizer.Tokenizer.SplitMode.C
    # 漢字がない部分は、書いてあるとおりに読む(記号や助詞の「は」を比べないため)
    return lambda text: [(m.surface(), hira(m.reading_form() if KANJI_CHAR.search(m.surface()) else m.surface()))
                         for m in tok.tokenize(text, mode)]


def my_parts(text):
    """例文を (文字, 読み) に分ける。ふりがながない部分は1文字ずつ。"""
    parts, at = [], 0
    for m in RUBY.finditer(text):
        parts += [(c, hira(c)) for c in text[at:m.start()]]
        parts.append((m.group(1), hira(m.group(2))))
        at = m.end()
    return parts + [(c, hira(c)) for c in text[at:]]


def reading_diffs(mine, theirs):
    """両方の区切りがそろうところごとに読みを比べて、違うところを [(文字, 例文の読み, ソフトの読み)] で返す。"""
    out, i, j = [], 0, 0
    while i < len(mine):
        a, b = list(mine[i]), list(theirs[j])
        i, j = i + 1, j + 1
        while len(a[0]) != len(b[0]):
            if len(a[0]) < len(b[0]):
                a, i = [a[0] + mine[i][0], a[1] + mine[i][1]], i + 1
            else:
                b, j = [b[0] + theirs[j][0], b[1] + theirs[j][1]], j + 1
        if a[1] != b[1]:
            out.append((a[0], a[1], b[1]))
    return out


# ---------- 1つの例文を確かめる ----------
def problems_of(item, s, word):
    """[(何番のチェックか, 内容), …]"""
    found, text = [], surface(s["ja"])
    if item["k"] not in text:
        found.append((2, "その漢字が入っていない"))
    if not word or word not in s["ja"]:
        found.append((2, "例の言葉「" + surface(word) + "」が、同じ形で入っていない"))
    if len(text) > MAX:
        found.append((3, "{}文字ある".format(len(text))))
    for key, name in (("en", "英語"), ("es", "スペイン語")):
        if not s.get(key, "").strip():
            found.append((4, name + "の訳が空"))
    if KANJI_CHAR.search(RUBY.sub("", s["ja"])) or re.search(r"[{}|]", RUBY.sub("", s["ja"])):
        found.append((5, "ふりがなが付いていない漢字がある"))
    if any(not re.fullmatch(r"[ぁ-ゖー]+", m.group(2)) for m in RUBY.finditer(s["ja"])):
        found.append((5, "ふりがなが、ひらがなだけではない"))
    if not POLITE.search(text):
        found.append((5, "「です・ます」で終わっていない"))
    return found


def main():
    kanji, handmade = load_app(ROOT / "index.html")
    sudachi = open_sudachi()
    old, new = kanji[:handmade], kanji[handmade:]
    in_app = {x["k"] for x in kanji}

    empty = [x["k"] for x in kanji if not x["ex"]]
    where = defaultdict(list)  # 文 → その文がある字
    for x in kanji:
        for s in x["ex"]:
            where[surface(s["ja"])].append(x["k"])

    bad = [("".join(empty), 1, "例文がない")] if empty else []
    reviewed, outside, notes = [], defaultdict(list), []
    for x in new:
        for s in x["ex"]:
            text = surface(s["ja"])
            bad += [(x["k"], n, t) for n, t in problems_of(x, s, target_word(x))]
            if len(where[text]) > 1:
                bad.append((x["k"], 3, "同じ文がある: " + "・".join(where[text])))
            for d in reading_diffs(my_parts(s["ja"]), sudachi(text)):
                if d in REVIEWED:
                    reviewed.append((x["k"], text, *d, REVIEWED[d]))
                else:
                    bad.append((x["k"], 6, "読みが違う(まだ見直していない): {} {} / SudachiPy {}".format(*d)))
            for c in dict.fromkeys(KANJI_CHAR.findall(text)):
                if c not in in_app and c != "々":
                    outside[c].append(x["k"])
    for x in old:
        for s in x["ex"]:
            text = surface(s["ja"])
            for n, t in problems_of(x, s, next((w for w in words_of(x) if w in s["ja"]), "")):
                if "例の言葉" not in t:
                    notes.append((x["k"], text, t))
            notes += [(x["k"], text, "読みが違う: {} {} / SudachiPy {}".format(*d)) for d in reading_diffs(my_parts(s["ja"]), sudachi(text))]

    names = ["例文がない字が、0字になっている", "文の中に、その漢字と例の言葉が入っている", "20文字以内で、同じ文がほかの字にない",
             "英語とスペイン語の訳が、空になっていない", "すべての漢字にふりがなが付いていて、「です・ます」で終わっている",
             "ふりがなを SudachiPy の読みと比べて、違うところを1つずつ見直した"]
    done = [x for x in new if x["ex"]]

    def table(items):
        rows = ["| 字 | 文 | 読み | English | Español |", "|---|---|---|---|---|"]
        return rows + ["| {} | {} | {} | {} | {} |".format(x["k"], surface(s["ja"]), reading(s["ja"]), s["en"], s["es"])
                       for x in items for s in x["ex"]]

    lines = ["# 例文の一覧とチェック", "",
             "- 作った日: " + date.today().isoformat(),
             "- 作り方: `python tools/check_example_sentences.py`",
             "- AI が例文を書いた字: {} 字(1字に1文)".format(len(done)),
             "- もとから例文がある字: {} 字(変えていない)".format(len(old)),
             "- 例文がない字: {} 字 {}".format(len(empty), "".join(empty)), "",
             "## チェック", "", "| 確かめたこと | 問題の数 | |", "|---|---|---|"]
    for i, name in enumerate(names, 1):
        n = len(empty) if i == 1 else sum(1 for b in bad if b[1] == i)
        lines.append("| {}. {} | {} | {} |".format(i, name, n, "×" if n else "○"))
    lines += ["", "見つかった問題: " + ("" if bad else "なし")] + ["- {}: {}".format(b[0], b[2]) for b in bad]
    lines += ["", "## 例の言葉の1つ目を使わなかった字", "", "| 字 | 使った言葉 | 理由 |", "|---|---|---|"]
    lines += ["| {} | {} | {} |".format(k, surface(w), why) for k, (w, why) in OTHER_WORD.items()]
    lines += ["", "## SudachiPy と読みが違ったところ(全部見直した)", "",
              "| 字 | 文 | 部分 | 例文の読み | SudachiPy | 見直した結果 |", "|---|---|---|---|---|---|"]
    lines += ["| " + " | ".join(r) + " |" for r in reviewed]
    lines += ["", "## 自信がない文", "", "| 字 | 文 | 理由 |", "|---|---|---|"]
    lines += ["| {} | {} | {} |".format(x["k"], surface(x["ex"][0]["ja"]), UNSURE[x["k"]]) for x in done if x["k"] in UNSURE]
    lines += ["", "## アプリにない漢字", "",
              "例の言葉に入っている字だけ、そのまま使った。ほかの難しい字は、ひらがなにした: " + "、".join("{}({})".format(c, "・".join(ks)) for c, ks in sorted(outside.items()))]
    lines += ["", "## 例文({} 字)".format(len(done)), ""] + table(done)
    lines += ["", "## もとからある例文({} 字)".format(len(old)), "",
              "もとからある例文は変えない、という決まりなので、気になったところも直していない。", ""]
    lines += ["- {} {}: {}".format(*n) for n in notes] + [""] + table(old)
    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8")

    sys.stdout.reconfigure(encoding="utf-8")
    print("\n".join(lines[:lines.index("## 例の言葉の1つ目を使わなかった字")]))
    print("SudachiPy と読みが違ったところ(見直した): {} / 一覧: {}".format(len(reviewed), OUT.relative_to(ROOT).as_posix()))
    if bad:
        sys.exit(1)


if __name__ == "__main__":
    main()
