// 「書く」の判定のチェック(ブラウザで動かす)
//
// 使い方:
//   1. アプリ(index.html)をブラウザで開く(公開サイトでも、手元のサーバーでもよい)
//   2. 開発者ツールのコンソールを開いて、このファイルの中身を全部貼り付けて、Enter
//   3. アプリに入っているすべての字の、すべての画を確かめて、結果(Markdown)をコンソールに出す
//      (結果は tools/reports/strokes.md に貼っておくと、あとで比べやすい)
//
// 確かめること(判定は、アプリの judgeStroke をそのまま使う):
//   必ず守ること
//     1. 見本と同じ線                                    → 全部「合っている」
//     2. 少しずらして、手ぶれのように揺らした線          → 95%以上が「合っている」
//     3. 逆向きの線                                      → 全部「違う」
//     4. 折れ曲がる画を、まっすぐな線で書いた            → 全部「違う」
//   参考
//     5. はねを書かなかった線                            → 「合っている」になってほしい
//     6. もっと大きくずらして揺らした線                  → どのくらい「合っている」か
//     7. 順番をまちがえて、後の画を先に書いた(少し揺らす)→ どのくらい「違う」か
//     8・9. 3と4の線を、少し揺らしたもの                 → どのくらい「違う」か
//   書いた線を見本に合わせる動き(settleStroke)
//     10. 少しずらして揺らした線を合わせたあと           → 全部、見本とぴったり重なる
//     11. 動いている途中の線                             → 全部、ねじれない(線の太さより目立つ輪ができない)
// 乱数の種を決めてあるので、何回動かしても同じ結果になる。画面や、保存しているものは変えない(全部で20秒くらいかかる)。
(async function checkStrokes() {
  let seed = 20260101;
  const random = function () {  // 0〜1 の乱数(いつも同じ並び)
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const between = function (a, b) { return a + (b - a) * random(); };
  const size = FRAME_SIZE / 100;  // 1%の長さ

  // 指で書いたような線にする: 場所・大きさ・傾きを変えて、ゆっくりした揺れと、細かいふるえを足す
  //   move: 場所のずれ(%)、scale: 縦と横の大きさのちがい、turn: 傾き(度)、wave: ゆっくりした揺れ(%)、shake: 細かいふるえ(%)
  const shaky = function (points, o) {
    const cx = average(points.map(function (p) { return p[0]; })), cy = average(points.map(function (p) { return p[1]; }));
    const dx = between(-o.move, o.move) * size, dy = between(-o.move, o.move) * size;
    const sx = between(1 - o.scale, 1 + o.scale), sy = between(1 - o.scale, 1 + o.scale);
    const turn = between(-o.turn, o.turn) * Math.PI / 180;
    const w = [between(0, 7), between(0, 7), between(0.5, 2), between(0.5, 2)];
    return points.map(function (p, i) {
      const t = i / (points.length - 1);
      const x = (p[0] - cx) * sx, y = (p[1] - cy) * sy;
      return [
        cx + dx + x * Math.cos(turn) - y * Math.sin(turn) + (Math.sin(w[0] + t * 6.28 * w[2]) * o.wave + between(-o.shake, o.shake)) * size,
        cy + dy + x * Math.sin(turn) + y * Math.cos(turn) + (Math.sin(w[1] + t * 6.28 * w[3]) * o.wave + between(-o.shake, o.shake)) * size,
      ];
    });
  };
  const LITTLE = { move: 6, scale: 0.12, turn: 6, wave: 1.5, shake: 0.5 };
  const MUCH = { move: 12, scale: 0.25, turn: 12, wave: 2.5, shake: 0.8 };
  const TIMES = 10;  // 揺らした線を、1画につき何本ためすか

  // はねの始まり(角)の番号。はねがなければ -1: 線の後ろ半分で、いちばん大きく曲がるところから、終わりまでが短い
  const hookAt = function (m) {
    let at = -1, best = 0;
    for (let i = 16; i < m.length - 1; i++) {
      const bend = distance(m[i], m[m.length - 1]) * Math.sin(angleBetween(m[i - 4], m[i], m[i], m[m.length - 1]) * Math.PI / 360);
      if (bend > best) { best = bend; at = i; }
    }
    const end = m[m.length - 1];
    return at > 0 && distance(m[at], end) / size <= JUDGE.cornerSide && angleBetween(m[at - 4], m[at], m[at], end) >= 90 ? at : -1;
  };

  const count = { strokes: 0, same: 0, little: 0, much: 0, tries: 0, reverse: 0, corner: 0, straight: 0, hook: 0, noHook: 0, order: 0, orderWrong: 0, reverseShaky: 0, straightShaky: 0 };
  const failed = { same: [], reverse: [], straight: [], noHook: [] };
  const weak = [], hard = [], confused = [];
  for (const item of KANJI) {
    const k = item.k, models = modelStrokes(k);
    models.forEach(function (m, i) {
      const name = k + (i + 1);
      count.strokes++;
      if (judgeStroke(m, k, i)) count.same++; else failed.same.push(name);
      let good = 0, much = 0;
      for (let n = 0; n < TIMES; n++) {
        if (judgeStroke(shaky(m, LITTLE), k, i)) good++;
        if (judgeStroke(shaky(m, MUCH), k, i)) much++;
      }
      count.little += good;
      count.much += much;
      count.tries += TIMES;
      if (good < TIMES * 0.8) weak.push(name + "(" + good + "/" + TIMES + ")");
      if (much < TIMES * 0.8) hard.push(name + "(" + much + "/" + TIMES + ")");
      if (!judgeStroke(m.slice().reverse(), k, i)) count.reverse++; else failed.reverse.push(name);
      if (!judgeStroke(shaky(m.slice().reverse(), LITTLE), k, i)) count.reverseShaky++;
      if (hasCorner(m)) {
        count.corner++;
        if (!judgeStroke(shaky(evenPoints([m[0], m[m.length - 1]]), LITTLE), k, i)) count.straightShaky++;
        if (!judgeStroke([m[0], m[m.length - 1]], k, i)) count.straight++; else failed.straight.push(name);
      }
      const hook = hookAt(m);
      if (hook > 0) {
        count.hook++;
        if (judgeStroke(m.slice(0, hook + 1), k, i)) count.noHook++; else failed.noHook.push(name);
      }
      for (let j = i + 1; j < models.length; j++) {
        count.order++;
        if (!judgeStroke(shaky(models[j], LITTLE), k, i)) count.orderWrong++;
        else confused.push(k + (i + 1) + "←" + (j + 1));
      }
    });
  }

  // 書いた線を見本に合わせる動き。アプリの settleStroke を本当に動かして、終わったあとの線を見本とくらべる
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("style", "position: fixed; width: 0; height: 0;");
  document.body.appendChild(svg);
  const jobs = [];
  const twisted = [], apart = [];
  let farthest = 0;
  // 線が自分と交わってできる輪の大きさ(いちばん大きいもの)。交わっていなければ 0
  const loopSize = function (m) {
    const side = function (a, b, c) { return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); };
    let biggest = 0;
    for (let i = 0; i + 1 < m.length; i++) {
      for (let j = i + 2; j + 1 < m.length; j++) {
        if (side(m[i], m[i + 1], m[j]) * side(m[i], m[i + 1], m[j + 1]) >= 0 || side(m[j], m[j + 1], m[i]) * side(m[j], m[j + 1], m[i + 1]) >= 0) continue;
        for (let n = i + 1; n <= j; n++) biggest = Math.max(biggest, distance(m[i], m[n]));
      }
    }
    return biggest;
  };
  const HALF_WIDTH = 2;  // 線の太さ(4)の半分。これより小さい輪は、線の中にかくれて見えない
  for (const item of KANJI) {
    modelStrokes(item.k).forEach(function (m, i) {
      const line = shaky(m, Object.assign({}, LITTLE, { shake: 0 }));  // 細かいふるえは、それだけで線が交わるので入れない
      const from = evenPoints(line);
      const before = Math.max(HALF_WIDTH, loopSize(from), loopSize(m));
      if ([0.2, 0.4, 0.6, 0.8].some(function (t) { return loopSize(betweenLines(from, m, t)) > before; })) twisted.push(item.k + (i + 1));
      jobs.push({ k: item.k, i: i, line: shaky(m, LITTLE), model: m });
    });
  }
  for (let at = 0; at < jobs.length; at += 200) {
    const group = jobs.slice(at, at + 200);
    for (const job of group) {
      job.path = makePath("M0 0", "");
      svg.appendChild(job.path);
      settleStroke(job.path, job.line, job.k, job.i);
    }
    await wait(SETTLE_TIME + 150);
    for (const job of group) {
      const total = job.path.getTotalLength();
      const gap = Math.max(...job.model.map(function (p, n) {
        const q = job.path.getPointAtLength(total * n / (job.model.length - 1));
        return distance(p, [q.x, q.y]) / size;
      }));
      farthest = Math.max(farthest, gap);
      if (!(gap < 0.1)) apart.push(job.k + (job.i + 1));
      job.path.remove();
    }
  }
  svg.remove();

  const percent = function (a, b) { return (a / b * 100).toFixed(1) + "%(" + a + " / " + b + ")"; };
  const mark = function (ok) { return ok ? "○" : "×"; };
  const names = function (list) { return list.length ? list.join("、") : "なし"; };
  const lines = [
    "# 「書く」の判定のチェック", "",
    "- 作った日: " + new Date().toISOString().slice(0, 10),
    "- 作り方: アプリを開いて、tools/check_strokes.js の中身をコンソールで動かす",
    "- 見た画: " + KANJI.length + " 字の、全部の " + count.strokes + " 画(「口2」は「口」の2画目)", "",
    "| チェック | 結果 | |", "|---|---|---|",
    "| 1. 見本と同じ線 → 合っている(全部) | " + percent(count.same, count.strokes) + " | " + mark(count.same === count.strokes) + " |",
    "| 2. 少しずらして揺らした線 → 合っている(95%以上) | " + percent(count.little, count.tries) + " | " + mark(count.little / count.tries >= 0.95) + " |",
    "| 3. 逆向きの線 → 違う(全部) | " + percent(count.reverse, count.strokes) + " | " + mark(count.reverse === count.strokes) + " |",
    "| 4. 折れ曲がる画を、まっすぐな線で書いた → 違う(全部) | " + percent(count.straight, count.corner) + " | " + mark(count.straight === count.corner) + " |",
    "| 5. (参考)はねを書かなかった線 → 合っている | " + percent(count.noHook, count.hook) + " | |",
    "| 6. (参考)もっと大きくずらして揺らした線 → 合っている | " + percent(count.much, count.tries) + " | |",
    "| 7. (参考)後の画を先に書いた(少し揺らす) → 違う | " + percent(count.orderWrong, count.order) + " | |",
    "| 8. (参考)逆向きの線を少し揺らした → 違う | " + percent(count.reverseShaky, count.strokes) + " | |",
    "| 9. (参考)まっすぐな線を少し揺らした → 違う | " + percent(count.straightShaky, count.corner) + " | |",
    "| 10. 書いた線を合わせたあと、見本と重なる(全部) | " + percent(jobs.length - apart.length, jobs.length) + "、いちばん大きいずれ " + farthest.toFixed(2) + "% | " + mark(!apart.length) + " |",
    "| 11. 合わせる動きの途中で、線がねじれない(全部) | " + percent(jobs.length - twisted.length, jobs.length) + " | " + mark(!twisted.length) + " |", "",
    "揺らし方は、少し: " + JSON.stringify(LITTLE) + "、大きく: " + JSON.stringify(MUCH), "",
    "## 厳しさの数字(index.html の JUDGE)", "",
    "```", JSON.stringify(JUDGE, null, 2), "```", "",
    "## うまくいかなかった画", "",
    "- 1. 見本と同じ線: " + names(failed.same),
    "- 3. 逆向きの線: " + names(failed.reverse),
    "- 4. まっすぐな線: " + names(failed.straight),
    "- 5. はねを書かなかった線: " + names(failed.noHook),
    "- 10. 見本と重ならない線: " + names(apart),
    "- 11. 途中でねじれる線: " + names(twisted), "",
    "## 少し揺らしただけで「違う」になりやすい画(10本のうち、合っていたのが8本より少ない)", "", names(weak), "",
    "## 大きくずれると「違う」になりやすい画(同じく、8本より少ない)", "", names(hard), "",
    "## 順番をまちがえても気づけない画(「三1←2」は、1画目のときに2画目を書いても通る)", "", names(confused),
  ];
  const markdown = lines.join("\n");
  console.log(markdown);
  return markdown;
})();
