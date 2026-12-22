#!/usr/bin/env python3
"""KANJIDIC2 から、指定した学年の漢字を取り出して、index.html に足す。

使い方(リポジトリのいちばん上のフォルダで):
    python tools/add_kanjidic_grade.py --grade 1            # 確認だけ(index.html は変えない)
    python tools/add_kanjidic_grade.py --grade 1 --write    # index.html に書き込む
    python tools/add_kanjidic_grade.py --grade 2 --write    # 2年生も同じように足せる

前もって用意するもの:
    KANJIDIC2 を tools/data/kanjidic2.xml.gz に置く(.gitignore で、リポジトリには入れない)
        ダウンロード: https://www.edrdg.org/kanjidic/kanjidic2.xml.gz
        説明: https://www.edrdg.org/wiki/KANJIDIC_Project.html
        ライセンス: https://www.edrdg.org/edrdg/licence.html (CC BY-SA 4.0)

することの中身:
    - 今 index.html の KANJI にある字は、上書きしない。まだない字だけを、KANJI の最後に足す。
    - 足す字の書き方は、今の KANJI と同じにする。
        音読み: ja_on。例の言葉(words)は空。
        訓読み: ja_kun。「.」の後ろは送り仮名にする(ひと.つ → ひと[つ])。「-」が付いた読みは入れない。
        音読み・訓読みとも、常用漢字表(文化庁、tools/joyo.py で読む)にある読みだけを入れる
        (訓読みは送り仮名を含めた形で比べる)。表にない読みも入れるときは --keep-non-joyo を付ける。
        意味:   英語は m_lang がない meaning、スペイン語は m_lang="es" の meaning から、最初の数個だけ。
                日本語の意味は空。
        例文:   空。
    - 書き順は KanjiVG から取る(取った SVG は tools/data/kanjivg/ にためておく)。
      取れなかった字や、SVG の形が想定と違う字は、足さない。
    - すべての字(今ある字も)に、KANJIDIC2 の学年(grade)を付ける。KANJIDIC2 に学年がない字は null。
    - 最後に、確認用の一覧を出す(足した字、足さなかった字、画数が合わない字、
      スペイン語の意味がない字、訓読みが4つ以上ある字)。
    - JLPT のレベルは付けない。足したあとに tools/add_jlpt_levels.py --write を動かす。
"""

import argparse
import gzip
import json
import re
import subprocess
import sys
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))  # 同じフォルダの joyo.py を使う
from joyo import get_joyo  # noqa: E402
KANJIVG_URL = "https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/{}.svg"
NL = "\r\n"  # index.html の改行(CRLF)


def load_kanjidic(path):
    """KANJIDIC2 を読んで、{漢字: 情報} を返す。"""
    data = {}
    with gzip.open(path, "rb") as f:
        for _, el in ET.iterparse(f, events=("end",)):
            if el.tag != "character":
                continue
            literal = el.findtext("literal")
            misc = el.find("misc")
            grade = misc.findtext("grade") if misc is not None else None
            strokes = misc.findtext("stroke_count") if misc is not None else None  # 最初のものが正しい画数
            on, kun, en, es = [], [], [], []
            for group in el.iterfind("reading_meaning/rmgroup"):
                for r in group.iterfind("reading"):
                    if r.get("r_type") == "ja_on":
                        on.append(r.text)
                    elif r.get("r_type") == "ja_kun":
                        kun.append(r.text)
                for m in group.iterfind("meaning"):
                    lang = m.get("m_lang")
                    if lang is None:
                        en.append(m.text)
                    elif lang == "es":
                        es.append(m.text)
            data[literal] = {
                "grade": int(grade) if grade else None,
                "strokes": int(strokes) if strokes else None,
                "on": on, "kun": kun, "en": en, "es": es,
            }
            el.clear()
    return data


def unique(items):
    seen, out = set(), []
    for x in items:
        if x not in seen:
            seen.add(x)
            out.append(x)
    return out


def build_entry(k, info, grade, max_meanings, joyo_set=None):
    """今の KANJI と同じ書き方の、1字ぶんの JavaScript を作る。
    joyo_set(その字の常用漢字表の音訓)を渡したときは、表にある読みだけを入れる。"""
    s = lambda text: json.dumps(text, ensure_ascii=False)
    on = unique([r for r in info["on"] if "-" not in r])
    kun = []
    for r in unique([r for r in info["kun"] if "-" not in r]):  # 「-」が付いた読み(前後に何か付く形)は入れない
        stem, dot, oku = r.partition(".")
        kun.append({
            "yomi": stem + "[" + oku + "]" if dot else r,  # [ ] の中が送り仮名(赤くなる)
            "forms": k + "[" + oku + "]" if dot else k,
            "plain": stem + oku,
        })
    dropped = []
    if joyo_set is not None:  # 常用漢字表にない読みは入れない
        dropped = [r for r in on if r not in joyo_set] + [x["yomi"] for x in kun if x["plain"] not in joyo_set]
        on = [r for r in on if r in joyo_set]
        kun = [x for x in kun if x["plain"] in joyo_set]
    en = "; ".join(info["en"][:max_meanings])
    es = "; ".join(info["es"][:max_meanings])
    # 一覧に出す読み: 最初の訓読み・最初の音読み(今の字と同じ「訓・音」の順)
    yomi = "・".join(x for x in [kun[0]["plain"] if kun else "", on[0] if on else ""] if x)

    lines = ["  {",
             "    k: " + s(k) + ", grade: " + json.dumps(grade) + ", yomi: " + s(yomi) + ",",
             "    mean: { ja: \"\", en: " + s(en) + ", es: " + s(es) + " },"]
    if on:
        lines.append("    on: [")
        lines += ["      { yomi: " + s(r) + ", words: [] }," for r in on]
        lines.append("    ],")
    else:
        lines.append("    on: [],")
    if kun:
        lines.append("    kun: [")
        lines += ["      { yomi: " + s(x["yomi"]) + ", forms: " + s(x["forms"]) + " }," for x in kun]
        lines.append("    ],")
    else:
        lines.append("    kun: [],")
    lines += ["    ex: [],", "  },"]
    return NL.join(lines), {"on": on, "kun": kun, "en": en, "es": es, "dropped": dropped}


def download(url, dest):
    """url を dest に保存する。Python で取れないとき(証明書の設定がない Windows の Python など)は curl で取る。"""
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "kanji-app-tools"})
        with urllib.request.urlopen(req, timeout=30) as res:
            dest.write_bytes(res.read())
        return
    except Exception as e:
        first_error = e
    try:
        r = subprocess.run(["curl", "-sSfL", "--max-time", "30", "-o", str(dest), url],
                           capture_output=True, text=True)
    except OSError:
        raise RuntimeError(str(first_error))
    if r.returncode != 0:
        dest.unlink(missing_ok=True)
        raise RuntimeError(str(first_error) + " / curl: " + r.stderr.strip())


def fetch_strokes(k, cache_dir):
    """KanjiVG から、画の順番に path の d を取り出す。取れないときは (None, 理由)。"""
    code = format(ord(k), "05x")
    cache = cache_dir / (code + ".svg")
    if not cache.exists():
        try:
            download(KANJIVG_URL.format(code), cache)
        except Exception as e:  # 取れなかった字は足さない
            return None, "ダウンロードできない(" + str(e) + ")"
    svg = re.sub(r"<!--.*?-->", "", cache.read_text(encoding="utf-8"), flags=re.S)
    found = [(int(n), d) for n, d in re.findall(
        r'<path id="kvg:' + code + r'-s(\d+)"[^>]*?\sd="([^"]+)"', svg)]
    all_paths = len(re.findall(r"<path\b[^>]*\sd=\"", svg))
    numbers = len(re.findall(r"<text\b", svg))
    if not found or len(found) != all_paths or len(found) != numbers:
        return None, "画の数がそろわない(path {} / 全部 {} / 番号 {})".format(len(found), all_paths, numbers)
    found.sort()
    if [n for n, _ in found] != list(range(1, len(found) + 1)):
        return None, "画の番号が飛んでいる"
    if any(not re.fullmatch(r"[Mm][0-9a-zA-Z.,\- ]+", d) for _, d in found):
        return None, "path に想定外の文字がある"
    return [d for _, d in found], None


def block(html, start_mark, end_mark):
    """start_mark から、そのあと最初の end_mark までの位置を返す。"""
    a = html.find(start_mark)
    if a < 0 or html.count(start_mark) != 1:
        sys.exit("index.html に「" + start_mark + "」がちょうど1つない")
    b = html.find(end_mark, a)
    if b < 0:
        sys.exit("index.html で「" + start_mark + "」の終わりが見つからない")
    return a, b


def main():
    p = argparse.ArgumentParser(description="KANJIDIC2 から指定した学年の漢字を index.html に足す")
    p.add_argument("--grade", type=int, required=True, help="学年(1〜6)")
    p.add_argument("--kanjidic", type=Path, default=ROOT / "tools" / "data" / "kanjidic2.xml.gz")
    p.add_argument("--html", type=Path, default=ROOT / "index.html")
    p.add_argument("--kanjivg-dir", type=Path, default=ROOT / "tools" / "data" / "kanjivg")
    p.add_argument("--max-meanings", type=int, default=3, help="意味をいくつまで入れるか(英語・スペイン語)")
    p.add_argument("--keep-non-joyo", action="store_true", help="常用漢字表にない読みも入れる")
    p.add_argument("--write", action="store_true", help="index.html に書き込む(付けないと確認だけ)")
    args = p.parse_args()

    joyo = None
    if not args.keep_non_joyo:
        joyo, why = get_joyo()
        if joyo is None:
            sys.exit("常用漢字表を読めないので止めます: " + why + "\n表にない読みも入れてよいときは --keep-non-joyo を付ける")
    if not args.kanjidic.exists():
        sys.exit("KANJIDIC2 がない: " + str(args.kanjidic) + "\nhttps://www.edrdg.org/kanjidic/kanjidic2.xml.gz から取ってきて置いてください")
    kd = load_kanjidic(args.kanjidic)
    html = args.html.read_bytes().decode("utf-8")
    if "\n" in html.replace("\r\n", ""):
        sys.exit("index.html の改行が CRLF にそろっていない")

    ka, kb = block(html, "const KANJI = [", NL + "];")
    sa, sb = block(html, "const STROKES = {", NL + "};")
    existing = re.findall(r'^    k: "(.)",', html[ka:kb], flags=re.M)
    in_strokes = set(re.findall(r'^  "(.)": \[', html[sa:sb], flags=re.M))
    missing_strokes = [k for k in existing if k not in in_strokes]
    if missing_strokes:
        sys.exit("STROKES にない字がある: " + "".join(missing_strokes))

    targets = [k for k, v in kd.items() if v["grade"] == args.grade]
    skipped = [k for k in targets if k in existing]
    entries, stroke_lines = [], []
    added, failed, mismatch, no_es, many_kun, dropped_on, not_joyo = [], [], [], [], [], [], []
    args.kanjivg_dir.mkdir(parents=True, exist_ok=True)
    for k in targets:
        if k in existing:
            continue
        info = kd[k]
        paths, why = fetch_strokes(k, args.kanjivg_dir)
        if paths is None:
            failed.append((k, why))
            continue
        joyo_set = None if joyo is None else joyo.get(k)  # 常用漢字でない字は、そのまま全部入れる
        text, parts = build_entry(k, info, info["grade"], args.max_meanings, joyo_set)
        if parts["dropped"]:
            not_joyo.append((k, parts["dropped"]))
        entries.append(text)
        stroke_lines.append("  " + json.dumps(k, ensure_ascii=False) + ": [" +
                            ", ".join(json.dumps(d) for d in paths) + "]")
        added.append(k)
        if info["strokes"] != len(paths):
            mismatch.append((k, len(paths), info["strokes"]))
        if not parts["es"]:
            no_es.append(k)
        if len(parts["kun"]) >= 4:
            many_kun.append((k, [x["yomi"] for x in parts["kun"]]))
        if any("-" in r for r in info["on"]):
            dropped_on.append(k)

    # 今ある字の画数(KanjiVG)と KANJIDIC2 の画数も比べる
    for k in existing:
        m = re.search(r'^  "' + re.escape(k) + r'": \[(.*)\],?\r?$', html[sa:sb], flags=re.M)
        n = len(re.findall(r'"M', m.group(1))) if m else None
        if k in kd and kd[k]["strokes"] != n:
            mismatch.append((k, n, kd[k]["strokes"]))

    # 書き込む: 後ろの STROKES から先に直す(前の位置がずれないように)
    new = html
    if stroke_lines:
        new = new[:sb] + "," + NL + ("," + NL).join(stroke_lines) + new[sb:]
    if entries:
        header = "  // ---------- 小学{}年生(KANJIDIC2 から。日本語の意味・例の言葉・例文はまだ) ----------".format(args.grade)
        new = new[:kb] + NL + header + NL + NL.join(entries) + new[kb:]
    # すべての字に学年を付ける(もう付いていれば、付け直す)。JLPT のレベル(jlpt)は、そのまま残す
    def set_grade(m):
        g = kd.get(m.group(1), {}).get("grade")
        return '    k: "' + m.group(1) + '", grade: ' + json.dumps(g) + "," + (m.group(2) or "") + " yomi:"
    ka2, kb2 = block(new, "const KANJI = [", NL + "];")
    body, n_grade = re.subn(r'^    k: "(.)",(?: grade: [^,]+,)?( jlpt: [^,]+,)? yomi:', set_grade, new[ka2:kb2], flags=re.M)
    new = new[:ka2] + body + new[kb2:]

    print("学年", args.grade, ": KANJIDIC2 に", len(targets), "字")
    print("足した字(" + str(len(added)) + "):", "".join(added) or "なし")
    print("もとからあったので足さなかった字(" + str(len(skipped)) + "):", "".join(skipped) or "なし")
    print("書き順を取れなかったので足さなかった字(" + str(len(failed)) + "):",
          " / ".join(k + " " + why for k, why in failed) or "なし")
    print("KanjiVG と KANJIDIC2 の画数が合わない字:",
          " / ".join("{} KanjiVG {}画・KANJIDIC2 {}画".format(*x) for x in mismatch) or "なし")
    print("スペイン語の意味がない字(" + str(len(no_es)) + "):", "".join(no_es) or "なし")
    print("訓読みが4つ以上ある字(" + str(len(many_kun)) + "):")
    for k, ys in many_kun:
        print("  " + k + " " + str(len(ys)) + "個: " + "、".join(ys))
    if dropped_on:
        print("「-」付きの音読みを外した字:", "".join(dropped_on))
    if joyo is None:
        print("常用漢字表にない読み: 外していない(--keep-non-joyo)")
    else:
        print("常用漢字表にないので入れなかった読み: {} 字、{} 件".format(len(not_joyo), sum(len(d) for _, d in not_joyo)))
        for k, d in not_joyo:
            print("  " + k + ": " + "、".join(d))
    print("学年を付けた字:", n_grade)

    if args.write:
        args.html.write_bytes(new.encode("utf-8"))
        print("index.html に書き込みました")
    else:
        print("(確認だけ。書き込むときは --write を付ける)")


if __name__ == "__main__":
    main()
