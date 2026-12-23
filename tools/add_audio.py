#!/usr/bin/env python3
"""例の言葉に、Kanji alive の日本人の録音を付ける。使う音声だけを audio/ に入れる。

使い方(リポジトリのいちばん上のフォルダで):
    pip install imageio-ffmpeg                # 音の大きさをそろえる道具(ffmpeg)。リポジトリには入れない
    python tools/add_audio.py                 # 確認だけ(index.html も audio/ も変えない)
    python tools/add_audio.py --write         # 言葉の入れかえ・録音の印・audio/ を書き込み、一覧を tools/reports/audio.md に作る
字や例の言葉を足したあとにも、もう一度動かせる(録音の印は、付け直す)。

使うデータ(tools/data/kanjialive/ に置く。.gitignore で、リポジトリには入れない。なければ取ってくる。ほかの場所にあるときは --zip と --csv):
    audio-mp3.zip   録音(約130MB)       https://media.kanjialive.com/examples_audio/audio-mp3.zip
    ka_data.csv     漢字とファイル名の表  https://github.com/kanjialive/kanji-data-media (language-data/)
    どちらも Kanji alive(https://kanjialive.com)、CC BY 4.0
ファイル名の決まり(examples-audio/README.md): 表の kname + "_06_" + a〜l。a が1つ目の例の言葉、b が2つ目…。

index.html への書き方:
    録音がある言葉に、audio を足す。audio/(名前).mp3 を鳴らす。スピーカーのボタンは、audio がある言葉だけに出る。
        { w: "{銀行|ぎんこう}", en: "bank", es: "banco", audio: "9280b" }
    ファイル名は、録音の漢字の番号(Unicode、16進)と、a〜l。銀(9280)の2つ目の言葉 gin_06_b.mp3 → 9280b.mp3。

することの順番:
    1. 下の SWAPS の言葉を入れかえる(自動で入れた auto: true の言葉で、録音がないものだけ)。
       例文がその言葉を使っている字は、入れかえない。入れかえた言葉は auto を付けない(add_example_words.py --redo で消えないように)
    2. 文字も読みも同じ録音がある言葉に、audio を付ける(「勉強」に「勉強する」の録音は付けない)。同じ録音がいくつもあるときは、その字のもの
    3. 使う録音だけを audio/ に入れる。声の部分の大きさ(dB)を計って、TARGET にそろえる(音が割れない範囲で)
"""

import argparse
import array
import csv
import io
import json
import math
import re
import subprocess
import sys
import zipfile
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))  # 同じフォルダの部品を使う
from check_readings import load_app  # noqa: E402
from joyo import download  # noqa: E402

DATA = ROOT / "tools" / "data" / "kanjialive"
ZIP_URL = "https://media.kanjialive.com/examples_audio/audio-mp3.zip"
CSV_URL = "https://raw.githubusercontent.com/kanjialive/kanji-data-media/master/language-data/ka_data.csv"
AUDIO = ROOT / "audio"
OUT = ROOT / "tools" / "reports" / "audio.md"
TARGET = -14.0  # そろえる大きさ(声の部分の平均、dBFS)。元の録音は、だいたい -13 〜 -8
PEAK = -1.0     # いちばん大きいところは、ここまで(これより上げると音が割れる)
RATE = 16000    # 大きさを計るときの細かさ

# 入れかえる言葉: 字 → (前の言葉, 新しい言葉, 入れる読み, 英語, スペイン語)。1字ずつ見て、やさしくてふだん使う言葉を選んだ
SWAPS = {
    "一": ("一休み", "{一|ひと}つ", "ひと[つ]", "one (thing)", "uno; una (cosa)"),
    "下": ("年下", "{下|した}", "した", "under; below", "abajo; debajo"),
    "休": ("一休み", "{休|やす}み", "やす[む]", "rest; day off", "descanso; día libre"),
    "月": ("半月", "{正月|しょうがつ}", "ガツ", "New Year", "Año Nuevo"),
    "見": ("見出し", "{見|み}る", "み[る]", "to see; to look", "ver; mirar"),
    "左": ("左手", "{左|ひだり}", "ひだり", "left", "izquierda"),
    "三": ("三日月", "{三|みっ}つ", "みっ[つ]", "three (things)", "tres (cosas)"),
    "耳": ("耳元", "{耳|みみ}", "みみ", "ear", "oreja; oído"),
    "生": ("長生き", "{生|う}まれる", "う[まれる]", "to be born", "nacer"),
    "先": ("先に", "{先|さき}", "さき", "ahead; before", "delante; antes"),
    "早": ("早起き", "{早|はや}い", "はや[い]", "early", "temprano; pronto"),
    "足": ("足元", "{足|あし}", "あし", "foot; leg", "pie; pierna"),
    "男": ("男の子", "{男|おとこ}", "おとこ", "man", "hombre"),
    "町": ("町中", "{町|まち}", "まち", "town", "pueblo; ciudad"),
    "日": ("月日", "{朝日|あさひ}", "ひ", "morning sun", "sol de la mañana"),
    "年": ("毎年", "{今年|ことし}", "とし", "this year", "este año"),
    "文": ("注文", "{文法|ぶんぽう}", "ブン", "grammar", "gramática"),
    "本": ("本来", "{本|ほん}", "ホン", "book", "libro"),
    "目": ("目安", "{目|め}", "め", "eye", "ojo"),
    "立": ("目立つ", "{立|た}つ", "た[つ]", "to stand", "ponerse de pie; estar de pie"),
    "力": ("力強い", "{力|ちから}", "ちから", "strength; power", "fuerza"),
    "引": ("取引", "{引|ひ}く", "ひ[く]", "to pull", "tirar (de algo)"),
    "羽": ("羽根", "{羽|はね}", "はね", "feather; wing", "pluma; ala"),
    "何": ("何十", "{何時|なんじ}", "なん", "what time", "qué hora"),
    "夏": ("夏休み", "{夏|なつ}", "なつ", "summer", "verano"),
    "画": ("計画", "{映画|えいが}", "ガ", "movie", "película"),
    "会": ("出会う", "{会|あ}う", "あ[う]", "to meet", "encontrarse; ver (a alguien)"),
    "回": ("後回し", "{回|まわ}る", "まわ[る]", "to turn; to go around", "girar; dar vueltas"),
    "角": ("町角", "{角|かど}", "かど", "corner", "esquina"),
    "活": ("生活", "{生活|せいかつ}する", "カツ", "to live (one's daily life)", "vivir; llevar una vida"),
    "京": ("帰京", "{東京|とうきょう}", "キョウ", "Tokyo", "Tokio"),
    "強": ("強気", "{強|つよ}い", "つよ[い]", "strong", "fuerte"),
    "近": ("間近", "{近|ちか}い", "ちか[い]", "near; close", "cerca; cercano"),
    "原": ("原っぱ", "{野原|のはら}", "はら", "field; meadow", "campo; prado"),
    "古": ("古本", "{古|ふる}い", "ふる[い]", "old (not new)", "viejo; antiguo"),
    "後": ("後書き", "{後|あと}で", "あと", "later", "después; más tarde"),
    "高": ("名高い", "{高|たか}い", "たか[い]", "high; expensive", "alto; caro"),
    "黒": ("黒字", "{黒|くろ}い", "くろ[い]", "black", "negro"),
    "今": ("今に", "{今|いま}", "いま", "now", "ahora"),
    "才": ("秀才", "{何才|なんさい}", "サイ", "how old", "cuántos años (de edad)"),
    "細": ("細長い", "{細|ほそ}い", "ほそ[い]", "thin; slender", "delgado; fino"),
    "作": ("作り話", "{作|つく}る", "つく[る]", "to make", "hacer; fabricar"),
    "算": ("決算", "{算数|さんすう}", "サン", "math (in elementary school)", "matemáticas (de primaria)"),
    "市": ("市場", "{市役所|しやくしょ}", "シ", "city hall", "ayuntamiento"),
    "止": ("口止め", "{止|と}める", "と[める]", "to stop (something)", "parar; detener"),
    "心": ("真心", "{心|こころ}", "こころ", "heart; mind", "corazón; mente"),
    "親": ("親子", "{親|おや}", "おや", "parent", "padre o madre"),
    "晴": ("晴れ", "{晴|は}れる", "は[れる]", "to clear up; to be sunny", "despejarse; hacer sol"),
    "長": ("長年", "{長|なが}い", "なが[い]", "long", "largo"),
    "直": ("見直す", "{直|なお}る", "なお[る]", "to be fixed", "arreglarse"),
    "通": ("見通し", "{通|とお}る", "とお[る]", "to pass; to go through", "pasar"),
    "冬": ("冬休み", "{冬|ふゆ}", "ふゆ", "winter", "invierno"),
    "当": ("手当", "{本当|ほんとう}", "トウ", "true; real", "verdad; de verdad"),
    "答": ("答え", "{答|こた}える", "こた[える]", "to answer", "responder; contestar"),
    "道": ("使い道", "{道|みち}", "みち", "road; way", "camino; calle"),
    "内": ("内気", "{案内|あんない}する", "ナイ", "to show around; to guide", "guiar; mostrar el lugar"),
    "半": ("半ば", "{半分|はんぶん}", "ハン", "half", "mitad"),
    "分": ("手分け", "{分|わ}かる", "わ[かる]", "to understand", "entender; comprender"),
    "方": ("見方", "{夕方|ゆうがた}", "かた", "early evening", "atardecer"),
    "毎": ("毎年", "{毎朝|まいあさ}", "マイ", "every morning", "todas las mañanas"),
    "万": ("万人", "{一万円|いちまんえん}", "マン", "ten thousand yen", "diez mil yenes"),
    "明": ("明け方", "{明|あか}るい", "あか[るい]", "bright", "claro; luminoso"),
    "友": ("友", "{友達|ともだち}", "とも", "friend", "amigo"),
    "来": ("行き来", "{来|く}る", "く[る]", "to come", "venir"),
    "理": ("心理", "{料理|りょうり}する", "リ", "to cook", "cocinar"),
    "悪": ("意地悪", "{悪|わる}い", "わる[い]", "bad", "malo"),
    "安": ("目安", "{安|やす}い", "やす[い]", "cheap", "barato"),
    "暗": ("真っ暗", "{暗|くら}い", "くら[い]", "dark", "oscuro"),
    "委": ("委ねる", "{委員会|いいんかい}", "イ", "committee", "comité"),
    "意": ("意外", "{意見|いけん}", "イ", "opinion", "opinión"),
    "育": ("育ち", "{育|そだ}てる", "そだ[てる]", "to raise; to grow", "criar; cultivar"),
    "駅": ("駅員", "{駅|えき}", "エキ", "station", "estación"),
    "屋": ("小屋", "{本屋|ほんや}", "や", "bookstore", "librería"),
    "化": ("化け物", "お{化|ば}け", "ば[ける]", "ghost", "fantasma"),
    "開": ("店開き", "{開|あ}ける", "あ[ける]", "to open (something)", "abrir"),
    "感": ("感動", "{感|かん}じる", "カン", "to feel", "sentir"),
    "期": ("期待", "{期間|きかん}", "キ", "period (of time)", "período"),
    "起": ("早起き", "{起|お}きる", "お[きる]", "to get up; to wake up", "levantarse; despertarse"),
    "客": ("旅客", "{客|きゃく}", "キャク", "customer; guest", "cliente; invitado"),
    "急": ("大急ぎ", "{急|いそ}ぐ", "いそ[ぐ]", "to hurry", "darse prisa"),
    "究": ("究明", "{研究|けんきゅう}する", "キュウ", "to do research", "investigar"),
    "銀": ("銀紙", "{銀色|ぎんいろ}", "ギン", "silver (color)", "plateado"),
    "苦": ("苦手", "{苦|にが}い", "にが[い]", "bitter", "amargo"),
    "係": ("係員", "{係|かかり}", "かかり", "person in charge", "encargado"),
    "向": ("前向き", "{向|む}こう", "む[こう]", "over there; the other side", "allá; el otro lado"),
    "使": ("使い道", "{使|つか}う", "つか[う]", "to use", "usar"),
    "始": ("始め", "{始|はじ}める", "はじ[める]", "to start (something)", "empezar (algo)"),
    "詩": ("詩歌", "{詩|し}", "シ", "poem; poetry", "poema; poesía"),
    "次": ("次々に", "{次|つぎ}", "つぎ", "next", "siguiente; próximo"),
    "式": ("正式", "{結婚式|けっこんしき}", "シキ", "wedding", "boda"),
    "者": ("悪者", "{医者|いしゃ}", "シャ", "doctor", "médico"),
    "主": ("地主", "{主人|しゅじん}", "シュ", "husband; owner", "marido; dueño"),
    "取": ("取引", "{取|と}る", "と[る]", "to take", "tomar"),
    "受": ("受取", "{受|う}ける", "う[ける]", "to receive; to take (a test)", "recibir; hacer (un examen)"),
    "終": ("終わり", "{終|お}わる", "お[わる]", "to end; to finish", "terminar; acabar"),
    "勝": ("勝ち", "{勝|か}つ", "か[つ]", "to win", "ganar"),
    "商": ("商い", "{商店|しょうてん}", "ショウ", "shop; store", "tienda; comercio"),
    "乗": ("乗組員", "{乗|の}る", "の[る]", "to ride; to get on", "subir (a un vehículo)"),
    "昔": ("一昔", "{昔|むかし}", "むかし", "long ago", "hace mucho tiempo"),
    "相": ("外相", "{相談|そうだん}する", "ソウ", "to ask for advice", "pedir consejo; consultar"),
    "送": ("見送り", "{送|おく}る", "おく[る]", "to send", "enviar; mandar"),
    "息": ("息切れ", "{息|いき}", "いき", "breath", "aliento; respiración"),
    "他": ("他に", "その{他|た}", "タ", "others; and so on", "lo demás; otros"),
    "対": ("対立", "{絶対|ぜったい}", "タイ", "absolutely; definitely", "absolutamente; sin falta"),
    "代": ("代わり", "{電気代|でんきだい}", "ダイ", "electricity bill", "factura de la luz"),
    "第": ("落第", "{第一|だいいち}", "ダイ", "first; number one", "primero; número uno"),
    "談": ("相談", "{相談|そうだん}する", "ダン", "to ask for advice", "pedir consejo; consultar"),
    "丁": ("丁重", "{丁寧|ていねい}な", "テイ", "polite; careful", "cortés; cuidadoso"),
    "調": ("下調べ", "{調|しら}べる", "しら[べる]", "to look up; to check", "buscar; investigar"),
    "度": ("何度", "{一度|いちど}", "ド", "once", "una vez"),
    "農": ("農地", "{農家|のうか}", "ノウ", "farmer; farmhouse", "agricultor; granja"),
    "配": ("気配り", "{配|くば}る", "くば[る]", "to hand out", "repartir"),
    "倍": ("人一倍", "{百倍|ひゃくばい}", "バイ", "a hundred times (as much)", "cien veces (más)"),
    "発": ("発足", "{出発|しゅっぱつ}する", "ハツ", "to depart; to leave", "salir; partir"),
    "鼻": ("鼻紙", "{鼻|はな}", "はな", "nose", "nariz"),
    "負": ("負け", "{負|ま}ける", "ま[ける]", "to lose", "perder"),
    "部": ("本部", "{全部|ぜんぶ}", "ブ", "all; everything", "todo"),
    "服": ("服用", "{服|ふく}", "フク", "clothes", "ropa"),
    "平": ("平ら", "{平日|へいじつ}", "ヘイ", "weekday", "día entre semana"),
    "勉": ("勉学", "{勉強|べんきょう}する", "ベン", "to study", "estudiar"),
    "放": ("見放す", "{放|はな}す", "はな[す]", "to let go; to release", "soltar"),
    "有": ("国有", "{有料|ゆうりょう}", "ユウ", "not free; paid", "de pago"),
    "予": ("予想", "{予約|よやく}する", "ヨ", "to reserve; to book", "reservar"),
    "様": ("様々", "お{客様|きゃくさま}", "さま", "customer (polite)", "cliente (forma cortés)"),
    "洋": ("海洋", "{洋服|ようふく}", "ヨウ", "clothes (Western-style)", "ropa (de estilo occidental)"),
    "羊": ("小羊", "{羊|ひつじ}", "ひつじ", "sheep", "oveja"),
    "陽": ("陽気", "{陽気|ようき}な", "ヨウ", "cheerful", "alegre"),
    "流": ("流れ", "{流|なが}れる", "なが[れる]", "to flow", "fluir; correr (el agua)"),
    "礼": ("朝礼", "{失礼|しつれい}する", "レイ", "to be rude; to excuse oneself", "ser descortés; disculparse al irse"),
    "列": ("配列", "{列|れつ}", "レツ", "line; row", "fila"),
}

S = lambda text: json.dumps(text, ensure_ascii=False)  # noqa: E731
RUBY = re.compile(r"\{([^|{}]+)\|([^|{}]+)\}")
WORD = re.compile(r'^        \{ w: ("(?:[^"\\]|\\.)*"), .* \},$')


def plain(w):
    """{銀行|ぎんこう} → (銀行, ぎんこう)"""
    return RUBY.sub(r"\1", w), RUBY.sub(r"\2", w)


# ---------- Kanji alive の表 ----------
def load_recordings(path):
    """{(文字, 読み): [(漢字, a〜l, 元のファイル名), …]}。読みが2つ書いてある言葉(市場 しじょう/いちば など)は、どちらの録音か分からないので使わない。"""
    out = {}
    for row in csv.DictReader(io.StringIO(path.read_text(encoding="utf-8-sig"))):
        for i, (word, _) in enumerate(json.loads(row["examples"])):
            m = re.fullmatch(r"\*?(.+?)（\*?(.+?)）", word.strip())  # * は、特別な読みの印
            if m and re.fullmatch(r"[ぁ-ゖァ-ヶー]+", m.group(2)):
                out.setdefault(m.groups(), []).append((row["kanji"], chr(97 + i), row["kname"] + "_06_" + chr(97 + i) + ".mp3"))
    return out


def pick(recordings, k, w):
    """言葉 w と同じ録音の (audio/ の名前, 元のファイル名)。なければ None。"""
    found = recordings.get(plain(w), [])
    if not found:
        return None
    c, letter, original = next((f for f in found if f[0] == k), found[0])
    return "{:x}{}".format(ord(c), letter), original


# ---------- 言葉を入れかえて、audio を付ける ----------
def entry_range(lines, k):
    i = next(n for n, line in enumerate(lines) if line.startswith('    k: "' + k + '",'))
    return i, next(n for n in range(i, len(lines)) if lines[n].startswith("    ex: ["))


def swap(lines, item, recordings):
    """SWAPS の言葉に入れかえる。入れかえたら True。"""
    k = item["k"]
    old, new, yomi, en, es = SWAPS[k]
    i, j = entry_range(lines, k)
    at = next((n for n in range(i, j) if WORD.match(lines[n]) and plain(json.loads(WORD.match(lines[n]).group(1)))[0] == old), None)
    if at is None or not lines[at].endswith(", auto: true },"):
        return False
    w = json.loads(WORD.match(lines[at]).group(1))
    if pick(recordings, k, w) or any(w in s["ja"] for s in item["ex"]):  # 録音がある・例文で使っている
        return False
    if not pick(recordings, k, new):
        sys.exit("入れかえる言葉に録音がありません: " + k + " " + new)
    del lines[at]
    j -= 1
    if lines[at - 1].endswith(", words: [") and lines[at] == "      ] },":  # その読みの言葉がなくなったら、1行の形に戻す
        head = lines[at - 1][:-len(", words: [")]
        lines[at - 1:at + 1] = [head + " }," if ", forms: " in head else head + ", words: [] },"]
        j -= 1
    slot = next((n for n in range(i, j) if lines[n].startswith('      { yomi: "' + yomi + '"')), None)
    if slot is None:
        sys.exit("読みがありません: " + k + " " + yomi)
    line = "        { w: " + S(new) + ", en: " + S(en) + ", es: " + S(es) + " },"
    if lines[slot].endswith(", words: ["):
        lines.insert(next(n for n in range(slot, j) if lines[n] == "      ] },"), line)
    else:
        head = lines[slot][:-len(" },")]
        head = head[:-len(", words: []")] if head.endswith(", words: []") else head
        lines[slot:slot + 1] = [head + ", words: [", line, "      ] },"]
    return True


def mark(lines, kanji, recordings):
    """録音がある言葉の行に audio を付ける(前に付けたものは、付け直す)。[(字, audio/ の名前, 元のファイル名), …] を返す。"""
    out = []
    for item in kanji:
        i, j = entry_range(lines, item["k"])
        for n in range(i, j):
            m = WORD.match(lines[n])
            if not m:
                continue
            line = re.sub(r', audio: "[^"]*"', "", lines[n])
            found = pick(recordings, item["k"], json.loads(m.group(1)))
            if found:
                tail = ", auto: true }," if line.endswith(", auto: true },") else " },"
                line = line[:-len(tail)] + ", audio: " + S(found[0]) + tail
                out.append((item["k"], *found))
            lines[n] = line
    return out


# ---------- 音の大きさ ----------
def level(ffmpeg, data):
    """(声の部分の平均の大きさ, いちばん大きいところ)。どちらも dBFS。"""
    raw = subprocess.run([ffmpeg, "-v", "error", "-i", "pipe:0", "-ac", "1", "-ar", str(RATE), "-f", "f32le", "pipe:1"],
                         input=data, capture_output=True, check=True).stdout
    pcm = array.array("f", raw)  # 小数で計る(元の録音には、0dB を少し超えるところがあるため)
    size = RATE // 50  # 0.02秒ずつ
    powers = [sum(x * x for x in pcm[i:i + size]) / size for i in range(0, len(pcm) - size + 1, size)]
    loud = [p for p in powers if p > max(powers) / 1000]  # いちばん大きいところより 30dB 以上小さいところは、声ではない(無音)とみなす
    db = lambda p: 10 * math.log10(max(p, 1e-12))  # noqa: E731
    return db(sum(loud) / len(loud)), db(max(x * x for x in pcm))


def convert(ffmpeg, data, gain):
    return subprocess.run([ffmpeg, "-v", "error", "-i", "pipe:0", "-map", "0:a", "-map_metadata", "-1", "-af", "volume={:.2f}dB".format(gain),
                           "-ac", "1", "-c:a", "libmp3lame", "-b:a", "64k", "-id3v2_version", "0", "-write_xing", "0", "-f", "mp3", "pipe:1"],
                          input=data, capture_output=True, check=True).stdout


def spread(levels):
    return "{:.1f} 〜 {:.1f} dB".format(min(levels), max(levels))


# ---------- 本体 ----------
def main():
    p = argparse.ArgumentParser(description="例の言葉に、Kanji alive の録音を付ける")
    p.add_argument("--html", type=Path, default=ROOT / "index.html")
    p.add_argument("--zip", type=Path, default=DATA / "audio-mp3.zip")
    p.add_argument("--csv", type=Path, default=DATA / "ka_data.csv")
    p.add_argument("--ffmpeg", help="ffmpeg の場所(付けないと、imageio-ffmpeg のもの)")
    p.add_argument("--write", action="store_true", help="index.html と audio/ に書き込む(付けないと確認だけ)")
    args = p.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")
    for path, url in ((args.zip, ZIP_URL), (args.csv, CSV_URL)):
        if not path.exists():
            download(url, path)

    recordings = load_recordings(args.csv)
    kanji, _ = load_app(args.html)
    html = args.html.read_bytes().decode("utf-8")
    nl = "\r\n" if "\r\n" in html else "\n"
    lines = html.split(nl)
    swapped = [x["k"] for x in kanji if x["k"] in SWAPS and swap(lines, x, recordings)]
    used = mark(lines, kanji, recordings)
    files = {name: original for _, name, original in used}  # audio/ の名前 → 元の名前
    with_audio = {k for k, _, _ in used}
    print("入れかえた言葉: {} / 録音を付けた言葉: {} / 録音がある字: {} / 使う音声: {}".format(len(swapped), len(used), len(with_audio), len(files)))
    if not args.write:
        return

    ffmpeg = args.ffmpeg
    if not ffmpeg:
        try:
            import imageio_ffmpeg
        except ImportError:
            sys.exit("ffmpeg がありません。先に pip install imageio-ffmpeg を動かしてください")
        ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    with zipfile.ZipFile(args.zip) as z:
        sources = {name: z.read("audio-mp3/" + original) for name, original in files.items()}

    def work(name):
        before, peak = level(ffmpeg, sources[name])
        data = convert(ffmpeg, sources[name], min(TARGET - before, PEAK - peak))
        return name, before, level(ffmpeg, data)[0], data

    with ThreadPoolExecutor(8) as pool:
        done = list(pool.map(work, sources))
    AUDIO.mkdir(exist_ok=True)
    for name, _, _, data in done:
        (AUDIO / (name + ".mp3")).write_bytes(data)
    for path in AUDIO.glob("*.mp3"):  # 前に入れて、もう使わない音声は消す
        if path.stem not in files:
            path.unlink()
    args.html.write_bytes(nl.join(lines).encode("utf-8"))

    # 一覧
    kanji, _ = load_app(args.html)
    silent = [x["k"] for x in kanji if x["k"] not in with_audio]
    total = sum(len(d) for _, _, _, d in done)
    rows = {(x["k"], w["w"]): w for x in kanji for r in x["on"] + x["kun"] for w in r.get("words", [])}
    now = [k for k in SWAPS if (k, SWAPS[k][1]) in rows]
    text = ["# 例の言葉の録音", "",
            "- 作った日: " + date.today().isoformat(),
            "- 作り方: `python tools/add_audio.py --write`",
            "- 録音: Kanji alive(https://kanjialive.com)、CC BY 4.0。使うものだけを選んで、音の大きさをそろえた", "",
            "| | 数 |", "|---|---|",
            "| 録音を付けた字 | {} 字 |".format(len(with_audio)),
            "| 録音が1つもない字 | {} 字 |".format(len(silent)),
            "| 録音を付けた言葉 | {} |".format(len(used)),
            "| 入れかえた言葉 | {} |".format(len(now)),
            "| audio/ の音声 | {} 個、{:.1f} MB |".format(len(done), total / 1024 / 1024),
            "| 音の大きさ(そろえる前) | {} |".format(spread([b for _, b, _, _ in done])),
            "| 音の大きさ(そろえた後) | {} |".format(spread([a for _, _, a, _ in done])), "",
            "## 録音が1つもない字", "", "".join(silent) or "なし", "",
            "## 入れかえた言葉({})".format(len(now)), "",
            "| 字 | 前の言葉 | 新しい言葉 | 読み | English | Español |", "|---|---|---|---|---|---|"]
    text += ["| {} | {} | {} | {} | {} | {} |".format(k, SWAPS[k][0], *plain(SWAPS[k][1]), SWAPS[k][3], SWAPS[k][4]) for k in now]
    text += ["", "## 使っている音声", "", "| 字 | 言葉 | 読み | audio/ | 元のファイル |", "|---|---|---|---|---|"]
    for x in kanji:
        for r in x["on"] + x["kun"]:
            for w in r.get("words", []):
                if w.get("audio"):
                    text.append("| {} | {} | {} | {}.mp3 | {} |".format(x["k"], *plain(w["w"]), w["audio"], files[w["audio"]]))
    OUT.write_text("\n".join(text) + "\n", encoding="utf-8")
    print("\n".join(text[6:19]))


if __name__ == "__main__":
    main()
