#!/usr/bin/env python3
"""アプリ(index.html)に入っている字の読みをチェックして、結果を tools/reports/readings.md に書く。

使い方(リポジトリのいちばん上のフォルダで):
    python tools/check_readings.py
字を足したあとにも、そのままもう一度動かせる。index.html は変えない(読むだけ)。

チェックすること:
    1. 元のデータと合っているか
       KANJIDIC2 から足した字(index.html の「小学N年生(KANJIDIC2 から…)」より下)の音読み・訓読みが、
       KANJIDIC2 の ja_on / ja_kun(「-」付きの読みを除く)と同じか。足りない読み・余計な読みがないか。
    2. 書き方
       音読みはカタカナだけ、訓読みはひらがなだけ(送り仮名は [ ] で囲む)か。
       「.」「-」などの記号が残っていないか。
       送り仮名(赤くする部分 = [ ] の中)が、KANJIDIC2 の「.」より後ろと同じか。
       空の読み、同じ読みの重複、"undefined" "null" がないか。
    3. 常用漢字表
       文化庁の常用漢字表(平成22年内閣告示)の音訓と比べて、表にない読みを一覧にする(消さない)。
       表は文化庁の PDF を pdftotext で文字にして読む。pdftotext がないときは、このチェックだけ飛ばす。
           https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/pdf/joyokanjihyo_20101130.pdf
    自分で作った字(KANJIDIC2 から足す前からある字)も同じチェックをするが、報告だけにする。

画面の表示のチェックは、tools/check_screens.js(ブラウザで動かす)を使う。

使うファイル(tools/data/ に置く。.gitignore でリポジトリには入れない。なければ取ってくる):
    tools/data/kanjidic2.xml.gz                  KANJIDIC2(tools/add_kanjidic_grade.py と同じ)
    tools/data/joyo/joyokanjihyo_20101130.pdf    常用漢字表(文化庁)
"""

import argparse
import gzip
import json
import re
import shutil
import subprocess
import sys
import urllib.request
import xml.etree.ElementTree as ET
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
JOYO_URL = "https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/pdf/joyokanjihyo_20101130.pdf"
KANJIDIC_URL = "https://www.edrdg.org/kanjidic/kanjidic2.xml.gz"
KATAKANA = re.compile(r"^[ァ-ヶー]+$")
HIRAGANA = re.compile(r"^[ぁ-ゖー]+$")
KUN_FORM = re.compile(r"^[ぁ-ゖー]+(\[[ぁ-ゖー]+\])?$")  # ひらがな + 送り仮名([ ] の中)


def download(url, dest):
    """url を dest に保存する。Python で取れないとき(証明書の設定がない Windows の Python など)は curl で取る。"""
    dest.parent.mkdir(parents=True, exist_ok=True)
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "kanji-app-tools"})
        with urllib.request.urlopen(req, timeout=120) as res:
            dest.write_bytes(res.read())
        return
    except Exception as e:
        first_error = e
    r = subprocess.run(["curl", "-sSfL", "--max-time", "300", "-o", str(dest), url], capture_output=True, text=True)
    if r.returncode != 0:
        dest.unlink(missing_ok=True)
        raise RuntimeError(str(first_error) + " / curl: " + r.stderr.strip())


# ---------- index.html の KANJI を読む ----------
def js_to_json(text):
    """KANJI の JavaScript(キーに " がない、最後のカンマ、// のコメント)を JSON にする。"""
    out, i, n = [], 0, len(text)
    while i < n:
        c = text[i]
        if c == '"':  # 文字列はそのまま
            j = i + 1
            while text[j] != '"':
                j += 2 if text[j] == "\\" else 1
            out.append(text[i:j + 1])
            i = j + 1
        elif text.startswith("//", i):  # コメントは飛ばす
            while i < n and text[i] not in "\r\n":
                i += 1
        elif c.isalpha() or c == "_":  # キー(や null)
            j = i
            while j < n and (text[j].isalnum() or text[j] == "_"):
                j += 1
            word = text[i:j]
            k = j
            while k < n and text[k] in " \t":
                k += 1
            out.append('"' + word + '"' if k < n and text[k] == ":" else word)
            i = j
        elif c in "]}":  # 最後のカンマを外す
            while out and out[-1].strip() == "":
                out.pop()
            if out and out[-1] == ",":
                out.pop()
            out.append(c)
            i += 1
        else:
            out.append(c)
            i += 1
    return "".join(out)


def load_app(html_path):
    html = html_path.read_text(encoding="utf-8")
    a = html.index("const KANJI = [")
    b = html.index("\n];", a)
    block = html[a + len("const KANJI = "):b + 2]
    kanji = json.loads(js_to_json(block))
    # 「小学N年生(KANJIDIC2 から」より前にある字は、自分で作った字
    first = block.find("小学")
    first = block.rfind("\n", 0, block.find("KANJIDIC2 から", first)) if first >= 0 else len(block)
    handmade = len(re.findall(r'^    k: "', block[:first], flags=re.M))
    return kanji, handmade


# ---------- KANJIDIC2 ----------
def load_kanjidic(path):
    data = {}
    with gzip.open(path, "rb") as f:
        for _, el in ET.iterparse(f, events=("end",)):
            if el.tag != "character":
                continue
            on, kun = [], []
            for r in el.iterfind("reading_meaning/rmgroup/reading"):
                if r.get("r_type") == "ja_on":
                    on.append(r.text)
                elif r.get("r_type") == "ja_kun":
                    kun.append(r.text)
            data[el.findtext("literal")] = {"on": on, "kun": kun}
            el.clear()
    return data


def expected(info):
    """KANJIDIC2 の読みを、アプリの書き方にしたもの(「-」付きは除く。「.」の後ろは送り仮名)。"""
    def unique(xs):
        return list(dict.fromkeys(xs))
    on = unique([r for r in info["on"] if "-" not in r])
    kun = unique([(r.replace(".", "[", 1) + "]") if "." in r else r for r in info["kun"] if "-" not in r])
    return on, kun


# ---------- 常用漢字表 ----------
def load_joyo(pdf, txt):
    """常用漢字表の本表から {漢字: 音訓の集まり} を作る。うまく読めなければ (None, 理由)。"""
    if not shutil.which("pdftotext"):
        return None, "pdftotext が見つからない"
    subprocess.run(["pdftotext", "-raw", "-enc", "UTF-8", str(pdf), str(txt)], check=True)
    lines = txt.read_bytes().decode("utf-8", errors="replace").splitlines()
    start = next((i for i, l in enumerate(lines) if l.replace("　", "").strip() == "本表"), None)
    end = next((i for i, l in enumerate(lines) if start is not None and i > start and l.replace("　", "").strip() == "付表"), None)
    if start is None:
        return None, "PDF の中に「本表」が見つからない"
    joyo, current = {}, None
    kana = re.compile(r"^[ァ-ヶー]+$|^[ぁ-ゖー]+$")
    one_kanji = r"[\u3400-\u9fff\uf900-\ufaff\U00020000-\U0002ffff々〆ヶ]"

    def readings_part(text):
        """（旧字体）や、カッコなしで並んだ旧字体を外して、残りを空白で分ける。"""
        text = re.sub(r"^(?:[（［][^）］]*[）］]\s*)+", "", text.strip())
        tokens = text.replace("　", " ").split()
        while tokens and re.fullmatch(one_kanji, tokens[0]):
            tokens.pop(0)
        return tokens

    for line in lines[start + 1:end]:
        # 𠮟(U+20B9F)は、常用漢字でただ1つ BMP の外の字で、pdftotext では文字化けする(\ufffd が並ぶ)。
        # そのままだと読みが前の字にくっつくので、この字だと分かるようにする
        line = re.sub("^\ufffd+(?=\\s)", "\U00020b9f", line)
        s = line.strip()
        if not s:
            continue
        if current and line[:1] in (" ", "　") and re.fullmatch(one_kanji, s):
            continue  # 字下げした1字だけの行は、前の字の旧字体(例: 弁 の 瓣・辯)
        m = re.match("^(" + one_kanji + r")(?:\s+(.*))?$", s)
        tokens = readings_part(m.group(2) or "") if m else []
        if m and (not tokens or kana.match(tokens[0])):
            current = m.group(1)  # 新しい字(旧字体が次の行に続くこともある)
            joyo.setdefault(current, set())
            on_kanji_line = True
        elif current:
            tokens = readings_part(s)
            on_kanji_line = False
        else:
            continue
        # 読みの行は「読み 例…」の形。字の行は、例がなくてもよい(例: 朕)。
        # 字の行でなく、読みだけの行は、ページの見出し(例: 「イ」)なので入れない
        if tokens and kana.match(tokens[0]) and (len(tokens) >= 2 or on_kanji_line):
            joyo[current].add(tokens[0])
    count = len(joyo)
    if not 2130 <= count <= 2140:  # 常用漢字は 2136 字
        return None, "読めた字の数がおかしい({} 字)".format(count)
    empty = [k for k, v in joyo.items() if not v]
    if empty:
        return None, "読みが読めなかった字がある(" + "".join(empty) + ")"
    return joyo, None


def plain(kun):
    return kun.replace("[", "").replace("]", "")


# ---------- チェック ----------
def check_entry(e, kd):
    """1字ぶんのチェック。{チェックの種類: [見つかったこと]} を返す。"""
    found = {"source": [], "format": [], "split": [], "same": []}
    on = [r["yomi"] for r in e.get("on", [])]
    kun = [r["yomi"] for r in e.get("kun", [])]

    # 1. 元のデータと合っているか
    if e["k"] in kd:
        exp_on, exp_kun = expected(kd[e["k"]])
        miss_on = [r for r in exp_on if r not in on]
        extra_on = [r for r in on if r not in exp_on]
        miss_kun = [r for r in exp_kun if r not in kun]
        extra_kun = [r for r in kun if r not in exp_kun]
        if miss_on:
            found["source"].append("足りない音読み: " + "、".join(miss_on))
        if extra_on:
            found["source"].append("KANJIDIC2 にない音読み: " + "、".join(extra_on))
        if miss_kun:
            found["source"].append("足りない訓読み: " + "、".join(miss_kun))
        if extra_kun:
            found["source"].append("KANJIDIC2 にない(または送り仮名の区切りが違う)訓読み: " + "、".join(extra_kun))
    else:
        found["source"].append("KANJIDIC2 にない字")

    # 2. 書き方
    for r in on:
        if not r:
            found["format"].append("空の音読み")
        elif not KATAKANA.match(r):
            found["format"].append("カタカナだけでない音読み: " + r)
    for r in e.get("kun", []):
        y = r["yomi"]
        if not y:
            found["format"].append("空の訓読み")
        elif not KUN_FORM.match(y):
            found["format"].append("ひらがなと [送り仮名] だけでない訓読み: " + y)
        forms = r.get("forms", "")
        first = forms.split("・")[0]
        oku_y = re.findall(r"\[([^\]]*)\]", y)
        oku_f = re.findall(r"\[([^\]]*)\]", first)
        if oku_y != oku_f:  # 読みと形(1つ目)の送り仮名がそろっているか
            found["format"].append("読みと形の送り仮名が違う: {} / {}".format(y, forms))
    for label, xs in (("音読み", on), ("訓読み", kun)):
        dup = sorted({x for x in xs if xs.count(x) > 1})
        if dup:
            found["format"].append("同じ{}が2回: {}".format(label, "、".join(dup)))
    # (参考)読みは同じで、送り仮名の区切りだけ違う訓読み(KANJIDIC2 に両方あるもの。ミスではない)
    plains = [plain(x) for x in kun]
    for pl in dict.fromkeys(p for p in plains if plains.count(p) > 1):
        found["same"].append("、".join(x for x in kun if plain(x) == pl))
    texts = []
    def walk(x):
        if isinstance(x, dict):
            for v in x.values():
                walk(v)
        elif isinstance(x, list):
            for v in x:
                walk(v)
        elif isinstance(x, str):
            texts.append(x)
    walk({"on": e.get("on", []), "kun": e.get("kun", []), "yomi": e.get("yomi", "")})
    for t in texts:
        if re.search(r"\bundefined\b|\bnull\b", t):
            found["format"].append("読みに undefined / null: " + t)
        if re.search(r"[.\-．－。]", t):
            found["format"].append("記号が残っている: " + t)
    if any(v is None for v in (e.get("yomi"),)) or not e.get("yomi"):
        found["format"].append("一覧の読み(yomi)が空")

    # 送り仮名(赤くする部分)が、KANJIDIC2 の「.」より後ろと同じか
    if e["k"] in kd:
        src = [r for r in kd[e["k"]]["kun"] if "-" not in r]
        for y in kun:
            if "[" not in y:
                continue
            same = [r for r in src if r.replace(".", "") == plain(y)]
            ok = any("." in r and r.split(".", 1)[1] == y.split("[", 1)[1].rstrip("]") for r in same)
            if not ok:
                where = "、".join(same) if same else "同じ読みがない"
                found["split"].append("{} (KANJIDIC2: {})".format(y, where))
    return found


def main():
    p = argparse.ArgumentParser(description="アプリの読みをチェックして tools/reports/readings.md に書く")
    p.add_argument("--html", type=Path, default=ROOT / "index.html")
    p.add_argument("--kanjidic", type=Path, default=ROOT / "tools" / "data" / "kanjidic2.xml.gz")
    p.add_argument("--joyo-pdf", type=Path, default=ROOT / "tools" / "data" / "joyo" / "joyokanjihyo_20101130.pdf")
    p.add_argument("--out", type=Path, default=ROOT / "tools" / "reports" / "readings.md")
    args = p.parse_args()

    if not args.kanjidic.exists():
        print("KANJIDIC2 がないので取ってくる:", KANJIDIC_URL)
        download(KANJIDIC_URL, args.kanjidic)
    kanji, handmade = load_app(args.html)
    kd = load_kanjidic(args.kanjidic)

    joyo, joyo_skip = None, None
    try:
        if not args.joyo_pdf.exists():
            print("常用漢字表がないので取ってくる:", JOYO_URL)
            download(JOYO_URL, args.joyo_pdf)
        joyo, joyo_skip = load_joyo(args.joyo_pdf, args.joyo_pdf.with_suffix(".txt"))
    except Exception as e:
        joyo_skip = "常用漢字表を読めなかった(" + str(e) + ")"

    results = []
    for i, e in enumerate(kanji):
        found = check_entry(e, kd)
        not_joyo = []
        if joyo is not None:
            if e["k"] not in joyo:
                not_joyo.append("(常用漢字ではない)")
            else:
                for r in [x["yomi"] for x in e.get("on", [])] + [plain(x["yomi"]) for x in e.get("kun", [])]:
                    if r not in joyo[e["k"]] and r not in not_joyo:
                        not_joyo.append(r)
        results.append({"k": e["k"], "handmade": i < handmade, "found": found, "not_joyo": not_joyo})

    def rows(kind, group):
        return [(r["k"], x) for r in results if r["handmade"] == group for x in r["found"][kind]]

    added = [r for r in results if not r["handmade"]]
    made = [r for r in results if r["handmade"]]
    lines = ["# 読みのチェック", "",
             "- 作った日: " + date.today().isoformat(),
             "- 作り方: `python tools/check_readings.py`(index.html は変えない)",
             "- 字の数: {} 字(KANJIDIC2 から足した字 {} 字、自分で作った字 {} 字)".format(len(results), len(added), len(made)),
             ""]
    lines += ["## まとめ", "",
              "| チェック | KANJIDIC2 から足した字 | 自分で作った字 |", "|---|---|---|"]
    for label, kind in (("1. 元のデータ(KANJIDIC2)と違う読み", "source"),
                        ("2. 書き方の問題", "format"),
                        ("2. 送り仮名の区切りが KANJIDIC2 と違う", "split"),
                        ("(参考)読みは同じで、送り仮名の区切りだけ違う訓読み", "same")):
        lines.append("| {} | {} 件 | {} 件 |".format(label, len(rows(kind, False)), len(rows(kind, True))))
    if joyo is None:
        lines.append("| 3. 常用漢字表にない読み | 飛ばした({}) | 飛ばした |".format(joyo_skip))
    else:
        lines.append("| 3. 常用漢字表にない読み | {} 字 {} 件 | {} 字 {} 件 |".format(
            sum(1 for r in added if r["not_joyo"]), sum(len(r["not_joyo"]) for r in added),
            sum(1 for r in made if r["not_joyo"]), sum(len(r["not_joyo"]) for r in made)))
    lines.append("")

    for title, group in (("KANJIDIC2 から足した字", False), ("自分で作った字(報告だけ。直さない)", True)):
        lines += ["## " + title, ""]
        for label, kind in (("1. 元のデータ(KANJIDIC2)と違う読み", "source"),
                            ("2. 書き方の問題", "format"),
                            ("2. 送り仮名の区切りが KANJIDIC2 と違う", "split"),
                            ("(参考)読みは同じで、送り仮名の区切りだけ違う訓読み(KANJIDIC2 に両方ある。ミスではない)", "same")):
            items = rows(kind, group)
            lines += ["### " + label, ""]
            lines += ["- **{}** {}".format(k, x) for k, x in items] or ["なし"]
            lines.append("")
        lines += ["### 3. 常用漢字表にない読み", ""]
        if joyo is None:
            lines.append("飛ばした(" + joyo_skip + ")")
        else:
            items = [r for r in results if r["handmade"] == group and r["not_joyo"]]
            lines += ["- **{}** {}".format(r["k"], "、".join(r["not_joyo"])) for r in items] or ["なし"]
        lines.append("")

    lines += ["## 使ったデータ", "",
              "- KANJIDIC2: " + KANJIDIC_URL + "(EDRDG、CC BY-SA 4.0)",
              "- 常用漢字表: 文化庁「常用漢字表」(平成22年11月30日内閣告示)の PDF " + JOYO_URL,
              "  - 本表の「音訓」の列を pdftotext -raw で文字にして読んだ。一字下げの音訓(特別なもの・用法のごく狭いもの)も表の読みに入れる。",
              "  - 訓読みは、送り仮名を含めた形(例: たべる)で比べる。", ""]
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text("\n".join(lines), encoding="utf-8")

    print("字:", len(results), "(足した字", len(added), "/ 自分で作った字", len(made), ")")
    for label, kind in (("1 元のデータと違う", "source"), ("2 書き方", "format"), ("2 送り仮名の区切り", "split"), ("参考 区切りだけ違う同じ読み", "same")):
        print("  {}: 足した字 {} 件 / 自分で作った字 {} 件".format(label, len(rows(kind, False)), len(rows(kind, True))))
    if joyo is None:
        print("  3 常用漢字表: 飛ばした(" + joyo_skip + ")")
    else:
        print("  3 常用漢字表: 表の字 {} 字 / 表にない読みがある字: 足した字 {} 字、自分で作った字 {} 字".format(
            len(joyo), sum(1 for r in added if r["not_joyo"]), sum(1 for r in made if r["not_joyo"])))
    print("書き出した:", args.out)


if __name__ == "__main__":
    main()
