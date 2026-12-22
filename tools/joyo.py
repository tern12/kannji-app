"""常用漢字表(文化庁、平成22年内閣告示)の音訓を読む部品。tools/ のスクリプトから使う。

    from joyo import get_joyo
    joyo, why = get_joyo()   # {漢字: {音訓…}}。読めなければ (None, 理由)

音読みはカタカナ(例: ジョウ)、訓読みは送り仮名を含めたひらがな(例: あがる)。
一字下げの音訓(特別なもの・用法のごく狭いもの)も、表にある読みとして入れる。
表は文化庁の PDF を pdftotext(Git for Windows などに入っている)で文字にして読む。
PDF は tools/data/joyo/ に置く(.gitignore でリポジトリには入れない)。なければ取ってくる。
2136 字・4388 音訓(音 2352・訓 2036)で、公式の数と同じになることを確かめてある。
"""

import re
import shutil
import subprocess
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
JOYO_URL = "https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/pdf/joyokanjihyo_20101130.pdf"
JOYO_PDF = ROOT / "tools" / "data" / "joyo" / "joyokanjihyo_20101130.pdf"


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


def get_joyo(pdf=JOYO_PDF):
    """常用漢字表を読む(PDF がなければ取ってくる)。(表, None) か (None, 理由) を返す。"""
    try:
        if not pdf.exists():
            print("常用漢字表がないので取ってくる:", JOYO_URL)
            download(JOYO_URL, pdf)
        return load_joyo(pdf, pdf.with_suffix(".txt"))
    except Exception as e:
        return None, "常用漢字表を読めなかった(" + str(e) + ")"


def plain(kun):
    """訓読みから [ ] を外す(例: あ[がる] → あがる)。"""
    return kun.replace("[", "").replace("]", "")


def in_joyo(reading, kanji, joyo):
    """その字の、常用漢字表にある読みか(訓読みは送り仮名を含めて比べる)。"""
    return plain(reading) in joyo.get(kanji, ())
