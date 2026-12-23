// 「書く」の判定を、くわしく調べる(用意と動かし方は tools/test_lib.mjs)。厳しさの数字(JUDGE)は変えない
//
// すべての画で、見本の線を変えた線を50通りずつ作り、アプリの判定(judgeStroke)に通す:
//   ずれ10・ゆれ10・長さ10・速さ10・全部まぜたもの10
//     ずれ: 場所を、枠の一辺の 4〜16% 動かす     ゆれ: ゆっくりした揺れ 1〜4% と、細かいふるえ
//     長さ: 真ん中をそろえて、0.6〜1.5倍         速さ: 速い(点が4〜10個で、角が丸くなる)・遅い(点が200個以上で、ふるえて、途中で止まる)
// どれも「正しい画を、少し雑に書いた」つもりの線なので、「合っている」になってほしい。ならなかった画と、その理由を一覧にする。
// あわせて、通ってはいけない線(次の画・前後の画を、同じように雑に書いたもの)が通ってしまう割合も出し、
// 厳しさの数字を変えたらどうなるかを、計算だけで試す(index.html は変えない)。
// 乱数の種は決めてあるので、何回動かしても同じ結果になる。結果は tools/reports/test_judge.md
import { playwright, startServer, openPage, today, writeReport } from "./test_lib.mjs";

const { server, url } = await startServer();
const browser = await playwright.chromium.launch();
const { page } = await openPage(browser, url, {});

const run = function (change) {  // 画面の中で動かす
  const before = Object.assign({}, JUDGE);
  Object.assign(JUDGE, change);
  let seed = 20261224;
  const random = function () {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const between = function (a, b) { return a + (b - a) * random(); };
  const size = FRAME_SIZE / 100;
  const at = function (m, t) { const x = t * (m.length - 1), i = Math.min(m.length - 2, Math.floor(x)); return [m[i][0] + (m[i + 1][0] - m[i][0]) * (x - i), m[i][1] + (m[i + 1][1] - m[i][1]) * (x - i)]; };
  const move = function (m, percent) { const a = between(0, 6.283), r = percent * size; return m.map(function (p) { return [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r]; }); };
  const wobble = function (m, wave, shake) {
    const w = [between(0, 7), between(0, 7), between(0.5, 2), between(0.5, 2)];
    return m.map(function (p, i) { const t = i / (m.length - 1); return [p[0] + (Math.sin(w[0] + t * 6.28 * w[2]) * wave + between(-shake, shake)) * size, p[1] + (Math.sin(w[1] + t * 6.28 * w[3]) * wave + between(-shake, shake)) * size]; });
  };
  const scale = function (m, f) { const cx = average(m.map(function (p) { return p[0]; })), cy = average(m.map(function (p) { return p[1]; })); return m.map(function (p) { return [cx + (p[0] - cx) * f, cy + (p[1] - cy) * f]; }); };
  const fast = function (m) {  // 速い: 点が少なく、前の点に引っぱられて角が丸くなる
    const n = Math.round(between(4, 10)), out = [];
    let x = m[0];
    for (let i = 0; i < n; i++) { const p = at(m, i / (n - 1)); x = i === n - 1 ? p : [x[0] + (p[0] - x[0]) * 0.8, x[1] + (p[1] - x[1]) * 0.8]; out.push(x); }
    return out;
  };
  const slow = function (m) {  // 遅い: 点が多く、細かくふるえて、途中で少し止まる
    const n = Math.round(between(200, 320)), stop = Math.floor(between(0, n)), out = [];
    for (let i = 0; i < n; i++) {
      const p = at(m, i / (n - 1));
      for (let k = 0; k < (i === stop ? 25 : 1); k++) out.push([p[0] + between(-0.6, 0.6) * size, p[1] + between(-0.6, 0.6) * size]);
    }
    return out;
  };
  const round = function (m) { return m.map(function (p) { return [Number(p[0].toFixed(1)), Number(p[1].toFixed(1))]; }); };
  const ways = {
    "ずれ": function (m) { return move(m, between(4, 16)); },
    "ゆれ": function (m) { return wobble(m, between(1, 4), between(0.2, 1)); },
    "長さ": function (m) { return scale(m, between(0.6, 1.5)); },
    "速さ": function (m, n) { return n % 2 ? fast(m) : slow(m); },
    "全部": function (m, n) { const x = scale(wobble(move(m, between(2, 10)), between(0.5, 2.5), between(0.2, 0.6)), between(0.75, 1.3)); return n % 2 ? fast(x) : slow(x); },
  };
  const why = function (line, k, index) {  // どの決まりで落ちたか
    const m = measureStroke(evenPoints(line), modelStrokes(k)[index]), out = [];
    if (m.start > JUDGE.start) out.push("始まり");
    if (m.end > JUDGE.end) out.push("終わり");
    if (m.shape > JUDGE.shape) out.push("形");
    if (m.corner < JUDGE.cornerMin) out.push("角");
    if (m.direction > (m.short ? JUDGE.shortDirection : JUDGE.direction)) out.push("向き");
    if (m.length < (m.short ? JUDGE.shortLengthMin : JUDGE.lengthMin)) out.push("短い");
    if (m.length > (m.short ? JUDGE.shortLengthMax : JUDGE.lengthMax)) out.push("長い");
    return out.length ? out : ["別の画に近い"];
  };
  const total = {}, reasons = {}, strokes = [];
  let wrongTried = 0, wrongPassed = 0;
  const pairs = [];  // 前後の画を書いても、4回のうち3回以上通ってしまうところ
  for (const name in ways) total[name] = { ok: 0, n: 0 };
  for (const item of KANJI) {
    const k = item.k, models = modelStrokes(k);
    models.forEach(function (m, i) {
      const r = { name: k + (i + 1), ok: 0, by: {}, why: {}, short: lineLength(m) / size < JUDGE.short, corner: hasCorner(m) };
      for (const name in ways) {
        r.by[name] = 0;
        for (let n = 0; n < 10; n++) {
          const line = round(ways[name](m, n));
          total[name].n++;
          if (judgeStroke(line, k, i)) { r.ok++; r.by[name]++; total[name].ok++; }
          else for (const w of why(line, k, i)) { r.why[w] = (r.why[w] || 0) + 1; reasons[w] = (reasons[w] || 0) + 1; }
        }
      }
      for (const j of [i + 1, i + 2, i - 1]) {  // 通ってはいけない線
        if (!models[j]) continue;
        let passed = 0;
        for (let n = 0; n < 4; n++) { wrongTried++; if (judgeStroke(round(ways["全部"](models[j], n)), k, i)) passed++; }
        wrongPassed += passed;
        if (passed >= 3) pairs.push(k + (i + 1) + "←" + (j + 1));
      }
      strokes.push(r);
    });
  }
  Object.assign(JUDGE, before);
  return { total, reasons, strokes, wrongTried, wrongPassed, pairs, judge: before };
};

const base = await page.evaluate(run, {});
console.log(JSON.stringify(base.total), JSON.stringify(base.reasons), base.wrongPassed + "/" + base.wrongTried);
const TRIALS = [
  ["今のまま", {}],
  ["始まり・終わりを 25 → 28", { start: 28, end: 28 }],
  ["始まり・終わりを 25 → 22(きびしく)", { start: 22, end: 22 }],
  ["折れ曲がりのふくらみ(cornerMin)を 0.4 → 0.3", { cornerMin: 0.3 }],
  ["短い画の向き(shortDirection)を 80 → 90", { shortDirection: 90 }],
  ["短い画の長さ(shortLengthMin)を 0.3 → 0.2", { shortLengthMin: 0.2 }],
  ["長さ(lengthMin)を 0.5 → 0.4", { lengthMin: 0.4 }],
  ["向き(direction)を 50 → 60", { direction: 60 }],
  ["別の画との差(otherCloser)を 8 → 5(きびしく)", { otherCloser: 5 }],
  ["別の画との差(otherCloser)を 8 → 10", { otherCloser: 10 }],
  ["別の画との比(otherRatio)を 0.5 → 0.7(きびしく)", { otherRatio: 0.7 }],
  ["差 5・比 0.7(両方きびしく)", { otherCloser: 5, otherRatio: 0.7 }],
  ["始まり・終わり 22、差 5・比 0.7", { start: 22, end: 22, otherCloser: 5, otherRatio: 0.7 }],
  ["始まり・終わり 20、差 5・比 0.7", { start: 20, end: 20, otherCloser: 5, otherRatio: 0.7 }],
  ["始まり・終わり 22、差 5・比 0.7、向き 60、短い画の長さ(shortLengthMax)3 → 4", { start: 22, end: 22, otherCloser: 5, otherRatio: 0.7, direction: 60, shortLengthMax: 4 }],
];
const trials = [];
for (const [name, change] of TRIALS) {
  const r = Object.keys(change).length ? await page.evaluate(run, change) : base;
  const ok = Object.values(r.total).reduce(function (s, t) { return s + t.ok; }, 0), n = Object.values(r.total).reduce(function (s, t) { return s + t.n; }, 0);
  trials.push({ name, ok, n, wrong: r.wrongPassed, tried: r.wrongTried });
  console.log(name, (ok / n * 100).toFixed(2) + "%", (r.wrongPassed / r.wrongTried * 100).toFixed(2) + "%");
}
await browser.close();
server.close();

const percent = function (a, b) { return (a / b * 100).toFixed(2) + "%"; };
const lines = ["# 「書く」の判定の、くわしいテスト", "", "- 作った時刻: " + today(), "- 作り方: `node tools/test_judge.mjs`(アプリの judgeStroke をそのまま使う)",
  "- ためした線: " + base.strokes.length + " 画 × 50通り = " + base.strokes.length * 50 + " 本", "- 厳しさの数字(JUDGE)は、変えていない", "",
  "## 正しい画を、少し雑に書いた線が、「合っている」になった割合", "", "| 変え方 | 合っている |", "|---|---|"];
for (const name in base.total) lines.push("| " + name + " | " + percent(base.total[name].ok, base.total[name].n) + "(" + base.total[name].ok + " / " + base.total[name].n + ") |");
lines.push("", "通ってはいけない線(前や後ろの画を、雑に書いたもの)が、通ってしまった割合: " + percent(base.wrongPassed, base.wrongTried) + "(" + base.wrongPassed + " / " + base.wrongTried + ")", "",
  "## 「違う」になった理由(1本に、理由が2つ以上あることもある)", "", "| 理由 | 本数 |", "|---|---|");
for (const [w, n] of Object.entries(base.reasons).sort(function (a, b) { return b[1] - a[1]; })) lines.push("| " + w + " | " + n + " |");
const weak = base.strokes.filter(function (r) { return r.ok < 48; }).sort(function (a, b) { return a.ok - b.ok; });
lines.push("", "## まちがえやすい画(50本のうち、合っていたのが48本より少ない: " + weak.length + " 画)", "", "「上2」は「上」の2画目。どの変え方で落ちたかは、10本のうち合っていた数。", "",
  "| 画 | 合っている(50本中) | ずれ | ゆれ | 長さ | 速さ | 全部 | おもな理由 | 種類 |", "|---|---|---|---|---|---|---|---|---|");
for (const r of weak) lines.push("| " + r.name + " | " + r.ok + " | " + Object.values(r.by).join(" | ") + " | " + Object.entries(r.why).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 2).map(function (w) { return w[0] + " " + w[1]; }).join("、") + " | " + [r.short && "短い画", r.corner && "折れ曲がる画"].filter(Boolean).join("・") + " |");
lines.push("", "## 数字を変えたら、どうなるか(計算だけ。アプリは変えていない)", "", "| 案 | 雑に書いた正しい線が、合っている | 前後の画を書いた線が、通ってしまう |", "|---|---|---|");
for (const t of trials) lines.push("| " + t.name + " | " + percent(t.ok, t.n) + " | " + percent(t.wrong, t.tried) + " |");
lines.push("", "## となりの画を書いても、通ってしまうところ(" + base.pairs.length + ")", "", "「三1←2」は、1画目のときに2画目を書いても、4回のうち3回以上「合っている」になるという意味。どれも、場所も形も近い画。書いた線は、正しい画の場所へ動く。", "", base.pairs.join("、"));
lines.push("", "## まとめと案", "",
  "- 雑に書いた正しい線は、ほとんど全部「合っている」になる。ずれ・長さ・速さには、とても強い。落ちるのは、点のような短い画が、ゆれて長くなったとき(船4・薬4 など)と、線がゆれて向きが変わったとき",
  "- 速さ(速く書いて点が少ない・ゆっくり書いて点が多い)では、1本も落ちなかった",
  "- いっぽう、となりのよく似た画を先に書いても、通ってしまうことがある(書き順の練習としては、少しやさしい)",
  "- 案: もっときびしくしたいときは、表の「始まり・終わり」「差」「比」をきびしくする。正しい線が落ちる数はあまり増えずに、順番ちがいに気づきやすくなる。点のような画を通りやすくしたいときは、短い画の長さ(shortLengthMax)を 3 → 4 にする",
  "- 数字を変えるかどうかは、作っている人が決める(ここでは変えていない)。変えたら `tools/check_strokes.js` とこのテストを、もう一度動かす");
writeReport("test_judge.md", lines);
