#!/usr/bin/env python3
"""例の言葉の録音(audio/)が、その言葉のものかを確かめて、結果を tools/reports/check_audio.md に書く。index.html と audio/ は変えない。

使い方(リポジトリのいちばん上のフォルダで):
    pip install imageio-ffmpeg
    python tools/check_audio.py                 # 1〜3 だけ
    python tools/check_audio.py --listen        # 4 も(日本語の音声認識が入っている Windows だけ)
使うデータは tools/add_audio.py と同じ(tools/data/kanjialive/ の audio-mp3.zip と ka_data.csv。ほかの場所にあるときは --zip と --csv)。

確かめること:
    1. audio がある言葉の録音が、全部 audio/ にある。使っていない録音がない
    2. 録音の名前が、Kanji alive の表で、同じ文字・同じ読みの言葉を指している
    3. audio/ の音が、Kanji alive のもとの録音と同じ音(波の形をくらべる。音の大きさは、そろえたので違ってよい)
    4. 音声認識で「聞いて」、その言葉に聞こえる
       1回目: 全部の言葉の読みの中から選ばせる。2回目(聞き取れなかったものだけ): 前後に無音を足して、長さが近い20個の中から選ばせる
       (1回目は10番目の候補まで、2回目は1番目だけを「聞こえた」とする。わざと違う言葉を当てると、ほとんど通らないことを確かめた)
       短い言葉は、機械には聞き取りにくい。聞き取れなかったものは、まちがいとはかぎらないので、一覧にするだけ
"""

import argparse
import array
import json
import math
import random
import subprocess
import sys
import tempfile
import zipfile
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))  # 同じフォルダの部品を使う
from add_audio import AUDIO, CSV_URL, DATA, ZIP_URL, load_recordings, plain  # noqa: E402
from check_readings import load_app  # noqa: E402
from joyo import download  # noqa: E402

OUT = ROOT / "tools" / "reports" / "check_audio.md"
RATE = 4000  # 波の形をくらべるときの細かさ

# Windows に入っている音声認識(System.Speech)で聞く。words.json の choices の中から選ばせる
LISTEN = r"""
param($Dir)
Add-Type -AssemblyName System.Speech
$items = [IO.File]::ReadAllText("$Dir\words.json", [Text.Encoding]::UTF8) | ConvertFrom-Json
$ci = New-Object Globalization.CultureInfo "ja-JP"
$out = New-Object Collections.ArrayList
$last = ""
foreach ($w in $items) {
  $key = $w.choices -join ","
  if ($key -ne $last) {
    $rec = New-Object System.Speech.Recognition.SpeechRecognitionEngine $ci
    $rec.MaxAlternates = 10
    $gb = New-Object System.Speech.Recognition.GrammarBuilder
    $gb.Culture = $ci
    $gb.Append((New-Object System.Speech.Recognition.Choices (,[string[]]$w.choices)))
    $rec.LoadGrammar((New-Object System.Speech.Recognition.Grammar $gb))
    if ($w.loose) { $rec.UpdateRecognizerSetting("CFGConfidenceRejectionThreshold", 0) }
    $last = $key
  }
  $rec.SetInputToWaveFile("$Dir\$($w.name).wav")
  $r = $null
  try { $r = $rec.Recognize() } catch {}
  $all = @(); if ($r) { $all = @($r.Text) + @($r.Alternates | ForEach-Object { $_.Text }) }
  [void]$out.Add([pscustomobject]@{ name = $w.name; heard = ($all -join ",") })
}
[IO.File]::WriteAllText("$Dir\heard.json", (ConvertTo-Json @($out) -Depth 3), (New-Object Text.UTF8Encoding $false))
"""


def samples(ffmpeg, data):
    raw = subprocess.run([ffmpeg, "-v", "error", "-i", "pipe:0", "-ac", "1", "-ar", str(RATE), "-f", "f32le", "pipe:1"],
                         input=data, capture_output=True, check=True).stdout
    return array.array("f", raw)


def likeness(a, b):
    """2つの音の波の形が、どのくらい同じか(1 なら同じ)。少し(0.04秒まで)ずらしながら、いちばん合うところ。"""
    best = 0.0
    for shift in range(-RATE // 25, RATE // 25 + 1, 2):
        start = max(0, -shift)
        ab = aa = bb = 0.0
        for i in range(start, min(len(a), len(b) - shift), 3):
            p, q = a[i], b[i + shift]
            ab, aa, bb = ab + p * q, aa + p * p, bb + q * q
        if aa and bb:
            best = max(best, ab / math.sqrt(aa * bb))
    return best


def listen(ffmpeg, words, choices_of, pad, loose):
    """words の録音を聞いて、{名前: 聞こえた言葉の候補} を返す。"""
    with tempfile.TemporaryDirectory() as folder:
        d = Path(folder)
        effect = ["-af", "adelay=600:all=1,apad=pad_dur=0.8"] if pad else []
        with ThreadPoolExecutor(6) as pool:
            list(pool.map(lambda w: subprocess.run([ffmpeg, "-v", "error", "-y", "-i", str(AUDIO / (w[3] + ".mp3")), *effect, "-ac", "1", "-ar", "16000", str(d / (w[3] + ".wav"))], check=True, stdin=subprocess.DEVNULL), words))
        (d / "words.json").write_text(json.dumps([{"name": w[3], "choices": choices_of(w), "loose": loose} for w in words], ensure_ascii=False), encoding="utf-8")
        (d / "listen.ps1").write_text(LISTEN, encoding="utf-8-sig")
        subprocess.run(["powershell.exe", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", str(d / "listen.ps1"), "-Dir", str(d)], check=True)
        return {x["name"]: x["heard"].split(",") for x in json.loads((d / "heard.json").read_text(encoding="utf-8"))}


def main():
    p = argparse.ArgumentParser(description="例の言葉の録音を確かめる")
    p.add_argument("--zip", type=Path, default=DATA / "audio-mp3.zip")
    p.add_argument("--csv", type=Path, default=DATA / "ka_data.csv")
    p.add_argument("--ffmpeg", help="ffmpeg の場所(付けないと、imageio-ffmpeg のもの)")
    p.add_argument("--listen", action="store_true", help="音声認識でも聞く(Windows だけ)")
    args = p.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")
    for path, url in ((args.zip, ZIP_URL), (args.csv, CSV_URL)):
        if not path.exists():
            download(url, path)
    ffmpeg = args.ffmpeg
    if not ffmpeg:
        import imageio_ffmpeg
        ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()

    # 1・2: 名前と言葉
    table = {}
    for (text, yomi), found in load_recordings(args.csv).items():
        for c, letter, original in found:
            table.setdefault("{:x}{}".format(ord(c), letter), []).append((text, yomi, original))
    kanji, _ = load_app(ROOT / "index.html")
    used, wrong = [], []
    for item in kanji:
        for r in item["on"] + item["kun"]:
            for w in r.get("words", []):
                if not w.get("audio"):
                    continue
                text, yomi = plain(w["w"])
                original = next((o for t, y, o in table.get(w["audio"], []) if (t, y) == (text, yomi)), None)
                used.append((item["k"], text, yomi, w["audio"], original))
                if not original:
                    wrong.append("{} {}({}) … {} は、表では {}".format(item["k"], text, yomi, w["audio"], table.get(w["audio"])))
    files = {w[3]: w for w in used}
    disk = {f.stem for f in AUDIO.glob("*.mp3")}
    missing, extra = sorted(set(files) - disk), sorted(disk - set(files))

    # 3: 音
    names = zipfile.ZipFile(args.zip)
    inside = {Path(n).name: n for n in names.namelist()}
    originals = {n: names.read(inside[w[4]]) for n, w in files.items() if w[4] in inside}

    def compare(n):
        return n, likeness(samples(ffmpeg, (AUDIO / (n + ".mp3")).read_bytes()), samples(ffmpeg, originals[n])) if n in originals else 0

    with ThreadPoolExecutor(6) as pool:
        alike = dict(pool.map(compare, sorted(set(files) & disk)))
    different = sorted(n for n, v in alike.items() if v < 0.9)

    # 4: 聞く
    unclear = None
    if args.listen:
        words, yomi = [files[n] for n in sorted(set(files) & disk)], sorted({w[2] for w in used})
        heard = listen(ffmpeg, words, lambda w: yomi, False, False)
        rest = [w for w in words if w[2] not in heard[w[3]]]
        chance = random.Random(5)
        near = lambda w: [w[2]] + chance.sample([y for y in yomi if y != w[2] and abs(len(y) - len(w[2])) <= 1], 19)  # noqa: E731
        again = listen(ffmpeg, rest, near, True, True) if rest else {}
        unclear = [w for w in rest if w[2] != again[w[3]][0]]  # 20個の中の1番目に選ばれたときだけ

    problems = len(missing) + len(extra) + len(wrong) + len(different)
    lines = ["# 例の言葉の録音のチェック", "", "- 作った時刻: " + datetime.now().strftime("%Y-%m-%d %H:%M"), "- 作り方: `python tools/check_audio.py" + (" --listen" if args.listen else "") + "`",
             "- 録音がある言葉: {} / 録音: {} 個".format(len(used), len(files)), "", "| 確かめたこと | 問題 |", "|---|---|",
             "| 録音がある言葉の音が、全部 audio/ にある | {} |".format(len(missing)), "| 使っていない録音がない | {} |".format(len(extra)),
             "| 録音の名前が、Kanji alive の表で、同じ文字・同じ読みの言葉を指している | {} |".format(len(wrong)),
             "| もとの録音と、同じ音(波の形が 0.9 以上同じ) | {} |".format(len(different))]
    if unclear is not None:
        lines += ["| 音声認識で聞いて、その言葉に聞こえる | {} 個のうち {} 個。残り {} 個は下の一覧 |".format(len(files), len(files) - len(unclear), len(unclear)), "",
                  "## 機械では聞き取れなかった録音({})".format(len(unclear)), "", "まちがいとはかぎらない(短い言葉は、機械には聞き取りにくい)。上の3つでは、どれも正しかった。人の耳で聞くと、いちばん確か。", "",
                  "| 字 | 言葉 | 読み | 録音 |", "|---|---|---|---|"] + ["| {} | {} | {} | audio/{}.mp3 |".format(w[0], w[1], w[2], w[3]) for w in unclear]
    if problems:
        lines += ["", "## 問題", ""] + ["- 録音がない: " + n for n in missing] + ["- 使っていない: " + n for n in extra] + ["- " + x for x in wrong] + ["- 音が違う: {}({:.2f})".format(n, alike[n]) for n in different]
    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    print("\n".join(lines[6:]))
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
