#!/usr/bin/env python3
"""例の言葉(words)が1つもない字に、JMdict から例の言葉を選んで、index.html に入れる。

使い方(リポジトリのいちばん上のフォルダで):
    python tools/add_example_words.py            # 確認だけ(index.html は変えない)
    python tools/add_example_words.py --write    # index.html に書き込み、一覧を tools/reports/example_words.md に作る
    python tools/add_example_words.py --redo --write
        # 前に自動で入れた言葉(auto: true)を消して、選び直す

字を足したとき(tools/add_kanjidic_grade.py のあと)にも、もう一度動かすと、新しい字にだけ入る。

使うデータ(tools/data/ に置く。.gitignore で、リポジトリには入れない。なければ取ってくる):
    JMdict           言葉・読み・英語とスペイン語の訳(EDRDG、CC BY-SA 4.0)
                     https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project
    JmdictFurigana   言葉の読みを、漢字1字ずつに分けたもの(Doublevil、JMdict と同じ CC BY-SA)
                     https://github.com/Doublevil/JmdictFurigana

index.html への書き方:
    自分で作った例の言葉と同じ形に、auto: true を足したもの。
        { w: "{学生|がくせい}", en: "student", es: "estudiante; alumno", auto: true }
    その字の読みのところ(on か kun の words)に入れる。スペイン語の訳がない言葉は es を "" にする。
    手で直した言葉は auto: true を消しておくと、--redo でも変わらない。

選び方:
    使う言葉
      - 書き方と読みの両方に、よく使う言葉の印(news1・ichi1・spec1・gai1)がある
      - 1つ目の意味に、古い・めったに使わない・俗語・ふつうはかなで書く、の印がない
        (arch・obs・rare・dated・hist・sl など・uk)
      - どの意味にも、失礼な言葉の印(vulg・X・derog・sens)がない
      - 読みを漢字1字ずつに分けられる(熟字訓は使わない)
      - その字の読みが、アプリにある読みと合う(がっこう の がっ = ガク、でぐち の ぐち = くち、のような変化はよい)
      - 下の EXCLUDE にない(できあがった一覧を人が見て、外すことにした言葉)
    順番(減点が少ない順)
      - 長さ: 2〜3字は0点、1字と4字は1点、5字からは2点
      - 漢字: 全部アプリにあり、レベルがその字と同じかやさしい = 0点、
              全部アプリにあるが、難しい字がまざる = 1点、アプリにない字がまざる = 2点
      - 基本の言葉の印(ichi1)がない = 1点
      - 「〜語」のように、ほかの言葉に付けて使うもの = 1点
      同じ点なら、日本語を学ぶ人向けの辞書にある言葉(JMdict にスロベニア語の訳がある言葉。日本語学習者向けの
      jaSlo という辞書から来ている)、その字だけの言葉(開く など)でないもの、スペイン語の訳があるもの、
      新聞でよく使うもの(nf の数字が小さいもの)の順
    1字に2つまで。音読みの言葉と訓読みの言葉を1つずつ。片方しかなければ、同じほうから2つ(できれば違う読み)
"""

import argparse
import gzip
import json
import re
import sys
import xml.etree.ElementTree as ET
import zipfile
from collections import defaultdict
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))  # 同じフォルダの部品を使う
from check_readings import load_app  # noqa: E402
from joyo import download  # noqa: E402

JMDICT_URL = "https://www.edrdg.org/pub/Nihongo/JMdict.gz"
FURIGANA_URL = "https://github.com/Doublevil/JmdictFurigana/releases/download/2.3.1%2B2026-11-25/JmdictFurigana.json.zip"
NL = "\r\n"  # index.html の改行(CRLF)
XML_LANG = "{http://www.w3.org/XML/1998/namespace}lang"

COMMON = {"news1", "ichi1", "spec1", "gai1"}
OLD_OR_SLANG = {"arch", "obs", "rare", "dated", "hist", "sl", "m-sl", "net-sl", "uk"}  # 1つ目の意味にあれば使わない
RUDE = {"vulg", "X", "derog", "sens"}                                                 # どの意味にあっても使わない
ATTACHED = {"suf", "pref", "n-suf", "n-pref", "ctr"}                                  # ほかの言葉に付けて使うもの

# できあがった一覧を見て、例の言葉には向かないので外したもの。
# 「本(もと)」のように書くと、その読みのときだけ、「字:赤字」のように書くと、その字の例のときだけ外す
EXCLUDE = set((
    "石頭 口答え 横着 一体 "                # 悪口や、きつい言い方になりやすい
    "白人 黒人 子宮 福助 "                  # 説明なしで出すと、誤解されやすい
    "千葉 千島 千島列島 広島 千代 八千代 "             # 地名
    "本木 本(もと) 字(あざ) 文(ふみ) 由(よし) 度(たび) 有り様 中次ぎ 一丸 幾何 幾何学 弾丸 一重 その外 神業 大水 取水 万里 "  # ふだんあまり使わない
    "山川 千里 里子 大商い 決め球 先取 矢先 人事 大手 出馬 下車 白書 主体 年頭 "                                    # 同じ字に、もっと基本の言葉がある
    "字:赤字 字:黒字 高:円高 "
    "打消し 取消し 取決め 祭る 放れる 有様"  # ほかの書き方・言い方のほうがふつう
).split())

# JMdict の訳をそのまま使わない言葉("" は、訳なしにする)
#   英語とスペイン語は別々の辞書から来ていて、意味の順番がそろっていない。明らかに別の意味の訳は、入れない
FIX_ES = {
    "声明": "", "漢語": "", "意見": "", "保守": "", "文庫": "", "歩道": "", "早口": "",  # 英語と違う意味の訳
    "貝": "molusco", "秒": "segundo",                                                    # 2つ目の訳がおかしい
    "花火": "fuegos artificiales", "本音": "intenciones verdaderas",                     # つづりの間違い
}
FIX_EN = {"国内": "within the country"}  # 2つ目の訳の county は country の間違い

# 英語のつづりは、アプリのほかの文(center など)に合わせて、アメリカ式にする
AMERICAN = [(r"\b(col|harb|vap|hon|fav|lab|neighb|behavi|flav|rum|hum|sav|parl)our", r"\1or"), (r"\b(cen|thea|me|kilome)tre", r"\1ter"),
            (r"isation\b", "ization"), (r"\baluminium\b", "aluminum"), (r"\bhaem", "hem"), (r"\bprogramme\b", "program"),
            (r"\bdraught\b", "draft"), (r"\bdefence\b", "defense"), (r"\bgrey\b", "gray")]

KANJI = re.compile(r"[\u3400-\u9fff々]")
KANA = re.compile(r"^[ぁ-ゖァ-ヶー]+$")


# ---------- 読みの合わせ方 ----------
VOICED = dict(zip("かきくけこさしすせそたちつてとはひふへほ", "がぎぐげござじずぜぞだぢづでどばびぶべぼ"))
HALF = dict(zip("はひふへほ", "ぱぴぷぺぽ"))
TO_I = dict(zip("うくぐすつぬぶむる", "いきぎしちにびみり"))  # 五段の動詞の「ます」の前の形


def hira(text):
    return "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in text)


def sound_changes(reading, small_tsu):
    """読みが言葉の中で変わった形(連濁・半濁音、音読みは「っ」も)。もとの形は入れない。"""
    bases = [reading]
    if small_tsu and len(reading) > 1 and reading[-1] in "くきちつ":
        bases.append(reading[:-1] + "っ")
    out = []
    for b in bases:
        out.append(b)
        for table in (VOICED, HALF):
            if b[0] in table:
                out.append(table[b[0]] + b[1:])
        if b[0] in "ちつ":  # 「ぢ・づ」を「じ・ず」と書く言葉
            out.append({"ち": "じ", "つ": "ず"}[b[0]] + b[1:])
    return [x for x in dict.fromkeys(out) if x != reading]


def noun_forms(okurigana):
    """送り仮名の、「ます」の前の形(べる → べ、む → み、る → り)。"""
    forms = []
    if okurigana.endswith("る") and len(okurigana) > 1:
        forms.append(okurigana[:-1])
    if okurigana and okurigana[-1] in TO_I:
        forms.append(okurigana[:-1] + TO_I[okurigana[-1]])
    return forms


def find_reading(item, rt, after):
    """言葉の中の読み rt(後ろに続くかな after)が、その字のどの読みか。("on" か "kun", 番号)、なければ None。"""
    found = []  # (合い方。小さいほどよい, 種類, 番号)
    for i, r in enumerate(item["on"]):
        y = hira(r["yomi"])
        if rt == y:
            found.append((0, "on", i))
        elif rt in sound_changes(y, True):
            found.append((3, "on", i))
    for i, r in enumerate(item["kun"]):
        m = re.fullmatch(r"([^\[]+)(?:\[(.+)\])?", r["yomi"])
        stem, oku = m.group(1), m.group(2) or ""
        same = rt == stem
        if not same and rt not in sound_changes(stem, False):
            # 送り仮名を書かない言葉(建物 の たて = た[てる]、入口 の いり = い[る])
            full = [stem + f for f in noun_forms(oku)]
            if not after and rt in full:
                found.append((1, "kun", i))
            elif not after and any(rt in sound_changes(f, False) for f in full):
                found.append((4, "kun", i))
            continue
        change = 0 if same else 3
        if not oku:
            found.append((change, "kun", i))
        elif after.startswith(oku):
            found.append((change, "kun", i))
        elif any(after.startswith(f) for f in noun_forms(oku) if f):
            found.append((change + 1, "kun", i))
        elif not after:  # 長年 の なが = なが[い]
            found.append((change + 2, "kun", i))
    return min(found)[1:] if found else None


# ---------- JMdict ----------
def load_furigana(path):
    """{(言葉, 読み): [(文字, ふりがな か "")…]}"""
    with zipfile.ZipFile(path) as z:
        data = json.loads(z.read(z.namelist()[0]).decode("utf-8-sig"))
    return {(x["text"], x["reading"]): [(p["ruby"], p.get("rt", "")) for p in x["furigana"]] for x in data}


def load_jmdict(path):
    """よく使う言葉の印がある <entry> だけを、1つずつ返す。印(&arch; など)は、名前のまま読む。"""
    text = gzip.open(path, "rt", encoding="utf-8").read()
    mark = re.compile("<ke_pri>(?:" + "|".join(sorted(COMMON)) + ")</ke_pri>")
    start = text.index("<entry>")
    while start >= 0:
        end = text.index("</entry>", start) + len("</entry>")
        if mark.search(text, start, end):
            yield ET.fromstring(re.sub(r"&(?!amp;|lt;|gt;|quot;|apos;|#)([\w-]+);", r"\1", text[start:end]))
        start = text.find("<entry>", end)


def texts(el, tag):
    return [x.text for x in el.findall(tag)]


def clean_gloss(gloss):
    """訳の形を整える: カッコの片方がないものは外し、よけいな空白を取る。"""
    g = re.sub(r"\s+", " ", gloss or "").strip()
    g = re.sub(r"\(\s+", "(", g)
    if g.count("(") > g.count(")"):  # 「ámbito (campo」のように、途中で切れているもの
        g = g[:g.rindex("(")].strip()
    elif g.count(")") > g.count("("):
        g = g.replace(")", "", 1).strip()
    return g


def american(text):
    for a, b in AMERICAN:
        text = re.sub(a, b, text)
    return text


def short_meaning(glosses):
    """最初の1〜2個。2個で長くなるときは1個だけ。1個でも長いときは、カッコの中の説明を外す。"""
    two = [g for g in dict.fromkeys(clean_gloss(x) for x in glosses) if g][:2]
    if not two:
        return ""
    bare = lambda g: re.sub(r"\s*\([^()]*\)", "", g).strip().lower()  # カッコの中と、大文字・小文字の違いは気にしない
    if len(two) == 2 and bare(two[0]) != bare(two[1]) and len("; ".join(two)) <= 40:
        return "; ".join(two)
    g = two[0]
    return (re.sub(r"\s*\([^()]*\)", "", g).strip() or g) if len(g) > 40 else g


def words_of(entry, furigana):
    """1つの <entry> から、例の言葉に使える言葉を取り出す。"""
    senses = entry.findall("sense")
    if any(set(texts(s, "misc")) & RUDE for s in senses):
        return
    learner = any(g.get(XML_LANG) == "slv" for g in entry.iter("gloss"))
    for k in entry.findall("k_ele"):
        keb = k.findtext("keb")
        k_pri = set(texts(k, "ke_pri"))
        if not k_pri & COMMON or k.find("ke_inf") is not None or not KANJI.search(keb) or keb in EXCLUDE:
            continue
        for r in entry.findall("r_ele"):
            reb = r.findtext("reb")
            r_pri = set(texts(r, "re_pri"))
            restr = texts(r, "re_restr")
            if keb + "(" + reb + ")" in EXCLUDE:
                continue
            if (not r_pri & k_pri & COMMON or r.find("re_inf") is not None or r.find("re_nokanji") is not None
                    or (restr and keb not in restr)):
                continue
            parts = furigana.get((keb, reb))
            # 漢字は1字ずつふりがながあり、残りはかなだけ
            if not parts or not all((len(c) == 1 and KANJI.match(c) and rt) or (KANA.match(c) and not rt) for c, rt in parts):
                continue
            mine = [s for s in senses
                    if (not s.findall("stagk") or keb in texts(s, "stagk"))
                    and (not s.findall("stagr") or reb in texts(s, "stagr"))]
            en = next((s for s in mine if any(g.get(XML_LANG, "eng") == "eng" for g in s.findall("gloss"))), None)
            es = next((s for s in mine if any(g.get(XML_LANG) == "spa" for g in s.findall("gloss"))), None)
            if en is None or set(texts(en, "misc")) & OLD_OR_SLANG:
                continue
            meaning = FIX_EN.get(keb) or short_meaning([american(g.text) for g in en.findall("gloss") if g.get(XML_LANG, "eng") == "eng" and not g.get("g_type")])
            if not meaning:
                continue
            spanish = short_meaning([g.text for g in es.findall("gloss") if g.get(XML_LANG) == "spa"]) if es is not None else ""
            spanish = FIX_ES.get(keb, spanish)
            pos = set(texts(en, "pos"))
            nf = min([int(x[2:]) for x in k_pri & r_pri if x.startswith("nf")] or [99])
            yield {"text": keb, "reading": reb, "parts": parts, "en": meaning, "es": spanish,
                   "attached": bool(pos) and pos <= ATTACHED, "basic": "ichi1" in k_pri & r_pri, "learner": learner, "nf": nf}


# ---------- 選ぶ ----------
def ruby(parts):
    """今の例の言葉の書き方にする。続いている漢字はまとめる: {銀行|ぎんこう}、{売|う}り{場|ば}"""
    out, kanji, rt = "", "", ""
    for c, r in parts + [("", "")]:
        if r:
            kanji, rt = kanji + c, rt + r
            continue
        if kanji:
            out += "{" + kanji + "|" + rt + "}"
            kanji = rt = ""
        out += c
    return out


def kanji_tier(text, k, levels):
    """0 = 全部アプリにあり、その字と同じかやさしい / 1 = 難しい字がまざる / 2 = アプリにない字がまざる"""
    others = [c for c in KANJI.findall(text) if c not in (k, "々")]
    if any(c not in levels for c in others):
        return 2
    hard = lambda c: levels[c] or 0  # N5 = 5(やさしい)… N1 = 1、レベルなしは 0(いちばん難しい)
    return 1 if any(hard(c) < hard(k) for c in others) else 0


def candidates(item, words, levels):
    """その字の例の言葉の候補を、よい順に。"""
    k, out = item["k"], []
    for w in words:
        if k + ":" + w["text"] in EXCLUDE:
            continue
        i = next(i for i, (c, _) in enumerate(w["parts"]) if c == k)
        after = "" if i + 1 == len(w["parts"]) or w["parts"][i + 1][1] else w["parts"][i + 1][0]
        where = find_reading(item, w["parts"][i][1], after)
        if where is None:
            continue
        n = len(w["text"])
        points = (0 if 2 <= n <= 3 else 1 if n in (1, 4) else 2) + kanji_tier(w["text"], k, levels) + w["attached"] + (not w["basic"])
        # 開く・山 など、その字だけの言葉。どれにするか迷うときは、アプリの読みの順番(歩く → 歩む)
        alone = 1 + where[1] if len(KANJI.findall(w["text"])) == 1 else 0
        out.append(((points, not w["learner"], alone, not w["es"], w["nf"], n, w["text"], w["reading"]), where, w))
    out.sort(key=lambda x: x[0])
    return out


def choose(item, words, levels):
    """2つまで選ぶ: 音読みと訓読みを1つずつ。片方しかなければ、同じほうから2つ(できれば違う読み)。"""
    cands = candidates(item, words, levels)
    on = [c for c in cands if c[1][0] == "on"]
    kun = [c for c in cands if c[1][0] == "kun"]
    if on and kun:
        return [on[0], kun[0]]
    side = on or kun
    if not side:
        return []
    rest = [c for c in side[1:] if c[2]["text"] != side[0][2]["text"] and c[0][0] < 4]  # 条件に合わなすぎる言葉は、入れない
    rest.sort(key=lambda c: (c[0][0], c[1] == side[0][1], c[0]))
    return side[:1] + rest[:1]


# ---------- index.html を書き換える ----------
S = lambda text: json.dumps(text, ensure_ascii=False)
WORD_AUTO = re.compile(r"^        \{ w: .*, auto: true \},$")


def remove_auto(lines):
    """自動で入れた言葉(auto: true)を消す。その読みの言葉がなくなったら、入れる前の1行の形に戻す。"""
    out = []
    for line in lines:
        if WORD_AUTO.match(line):
            continue
        if line == "      ] }," and out and out[-1].endswith(", words: ["):
            head = out.pop()
            is_kun = ", forms: " in head
            out.append(head[:-len(", words: [")] + " }," if is_kun else head + "] },")
            continue
        out.append(line)
    return out


def insert_words(entry, picks):
    """1字ぶんの行 entry に、選んだ言葉を入れる。"""
    out, kind, index = [], None, -1
    for line in entry:
        m = re.fullmatch(r"    (on|kun|ex): \[(?:\],)?", line)
        if m:
            kind, index = m.group(1), -1
        if kind in ("on", "kun") and line.startswith("      { yomi: "):
            index += 1
            mine = [w for _, where, w in picks if where == (kind, index)]
            if mine:
                head = line[:-len(" },")]
                if head.endswith(", words: []"):
                    head = head[:-len(", words: []")]
                out.append(head + ", words: [")
                for w in mine:
                    out.append("        { w: " + S(ruby(w["parts"])) + ", en: " + S(w["en"]) + ", es: " + S(w["es"]) + ", auto: true },")
                out.append("      ] },")
                continue
        out.append(line)
    return out


def has_words(item):
    return any(r.get("words") for r in item["on"] + item["kun"])


def plain_word(w):
    return re.sub(r"\{([^|}]+)\|[^}]+\}", r"\1", w), re.sub(r"\{[^|}]+\|([^}]+)\}", r"\1", w)


# ---------- 一覧 ----------
def report(kanji):
    """自動で入れた言葉(auto: true)の一覧を、今の index.html の中身から作る。"""
    levels = {x["k"]: x["jlpt"] for x in kanji}
    rows, none, no_es, outside, harder = [], [], [], [], []
    n_words = both = one = 0
    for x in kanji:
        mine = [(kind, r["yomi"], w) for kind in ("on", "kun") for r in x[kind] for w in r.get("words", []) if w.get("auto")]
        if not mine:
            if not has_words(x):
                none.append(x["k"])
            continue
        n_words += len(mine)
        both += {m[0] for m in mine} == {"on", "kun"}
        one += len(mine) == 1
        for kind, yomi, w in mine:
            text, reading = plain_word(w["w"])
            tier = kanji_tier(text, x["k"], levels)
            note = ["", "難しい字あり", "アプリにない字あり"][tier]
            (outside if tier == 2 else harder if tier == 1 else []).append(text)
            if not w["es"]:
                no_es.append(text)
            level = "N" + str(x["jlpt"]) if x["jlpt"] else "なし"
            rows.append("| {} | {} | {} {} | {} | {} | {} | {} | {} |".format(
                x["k"], level, "音" if kind == "on" else "訓", yomi, text, reading, w["en"], w["es"] or "(なし)", note))
    n_kanji = len({r.split("|")[1] for r in rows})
    lines = ["# 自動で入れた例の言葉", "",
             "- 作った日: " + date.today().isoformat(),
             "- 作り方: `python tools/add_example_words.py --write`(選び方は、スクリプトの最初の説明に書いてある)",
             "- データ: JMdict(EDRDG、CC BY-SA 4.0)、JmdictFurigana(Doublevil、CC BY-SA)",
             "- index.html の中では、`auto: true` が付いている。手で直したら `auto: true` を消す", "",
             "## まとめ", "", "| | 数 |", "|---|---|",
             "| 例の言葉を入れた字 | {} 字 |".format(n_kanji),
             "| 入れた言葉 | {} |".format(n_words),
             "| 音読みと訓読みの言葉が1つずつある字 | {} 字 |".format(both),
             "| 言葉が1つだけの字 | {} 字 |".format(one),
             "| スペイン語の訳がない言葉 | {} |".format(len(no_es)),
             "| その字より難しいレベルの字がまざる言葉 | {} |".format(len(harder)),
             "| アプリにない字がまざる言葉 | {} |".format(len(outside)),
             "| 条件に合う言葉が見つからなかった字 | {} 字 |".format(len(none)), "",
             "## 条件に合う言葉が見つからなかった字", "", "、".join(none) or "なし", "",
             "## 選んだ言葉", "",
             "| 字 | レベル | 使った読み | 言葉 | 読み | English | Español | メモ |", "|---|---|---|---|---|---|---|---|"]
    return "\n".join(lines + rows) + "\n", {"kanji": n_kanji, "words": n_words, "both": both, "one": one, "none": none,
                                            "no_es": no_es, "outside": outside, "harder": harder}


def main():
    p = argparse.ArgumentParser(description="例の言葉がない字に、JMdict から例の言葉を入れる")
    p.add_argument("--jmdict", type=Path, default=ROOT / "tools" / "data" / "jmdict" / "JMdict.gz")
    p.add_argument("--furigana", type=Path, default=ROOT / "tools" / "data" / "jmdict-furigana" / "JmdictFurigana.json.zip")
    p.add_argument("--html", type=Path, default=ROOT / "index.html")
    p.add_argument("--out", type=Path, default=ROOT / "tools" / "reports" / "example_words.md")
    p.add_argument("--redo", action="store_true", help="前に自動で入れた言葉(auto: true)を消して、選び直す")
    p.add_argument("--write", action="store_true", help="index.html と一覧に書き込む(付けないと確認だけ)")
    args = p.parse_args()

    for path, url in ((args.jmdict, JMDICT_URL), (args.furigana, FURIGANA_URL)):
        if not path.exists():
            print("ないので取ってくる:", url)
            download(url, path)

    html = args.html.read_bytes().decode("utf-8")
    if "\n" in html.replace("\r\n", ""):
        sys.exit("index.html の改行が CRLF にそろっていない")
    a = html.index("const KANJI = [")
    b = html.index(NL + "];", a)
    lines = html[a:b].split(NL)
    kanji, _ = load_app(args.html)
    if args.redo:
        lines = remove_auto(lines)
        for x in kanji:
            for r in x["on"] + x["kun"]:
                if "words" in r:
                    r["words"] = [w for w in r["words"] if not w.get("auto")]
    levels = {x["k"]: x["jlpt"] for x in kanji}
    empty = {x["k"]: x for x in kanji if not has_words(x)}

    furigana = load_furigana(args.furigana)
    words = defaultdict(list)
    for entry in load_jmdict(args.jmdict):
        for w in words_of(entry, furigana):
            for k in set(w["text"]) & set(empty):
                words[k].append(w)
    picks = {k: choose(x, words[k], levels) for k, x in empty.items()}

    out, i = [], 0
    while i < len(lines):
        m = re.match(r'    k: "(.)",', lines[i + 1]) if lines[i] == "  {" else None
        if m and picks.get(m.group(1)):
            j = lines.index("  },", i)
            out += insert_words(lines[i:j + 1], picks[m.group(1)])
            i = j + 1
        else:
            out.append(lines[i])
            i += 1
    new = html[:a] + NL.join(out) + html[b:]

    print("例の言葉がなかった字: {} 字 / 入れる字: {} 字 / 見つからない字: {}".format(
        len(empty), sum(1 for v in picks.values() if v), "".join(k for k, v in picks.items() if not v) or "なし"))
    if not args.write:
        for k, v in picks.items():
            print(k, " / ".join("{}({}){} {} | {}".format(w["text"], w["reading"], key[0], w["en"], w["es"] or "-") for key, _, w in v))
        print("(確認だけ。書き込むときは --write を付ける)")
        return
    args.html.write_bytes(new.encode("utf-8"))
    text, n = report(load_app(args.html)[0])
    args.out.write_text(text, encoding="utf-8")
    print("一覧: 字 {kanji} / 言葉 {words} / 音と訓が1つずつ {both} / 1つだけ {one}".format(**n))
    print("スペイン語なし {} / 難しい字がまざる {} / アプリにない字がまざる {}".format(len(n["no_es"]), len(n["harder"]), len(n["outside"])))
    print("index.html と", args.out, "に書き込みました")


if __name__ == "__main__":
    main()
