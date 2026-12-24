// すべての字を、本物の指(タッチ)とマウスの動きで、最後まで書いてみる(用意と動かし方は tools/test_lib.mjs)
//
// 確かめること:
//   1. 見本どおりに書くと、どの字も最後まで書ける。線は見本とぴったり重なり、「次はこれ」が3つ出る
//   2. 逆向きに書いた線は、消える(先へ進まない)
//   3. 順番をまちがえて、あとの画を先に書いた線は、消える。
//      (場所も形もそっくりな隣の画は、判定では見分けられないので、一覧にするだけ)
//   4. 書いている間、ページが動かない。エラーが出ない
//   5. 「始まりの点」が、次に書く画の始まりにある
//   LIMIT=20 を付けて動かすと、はじめの20字だけ(急いで試すとき)
// タッチは幅375px、マウスは幅1280px。結果は tools/reports/test_writing.md
import { playwright, startServer, openPage, today, writeReport } from "./test_lib.mjs";

const { server, url } = await startServer();
const browser = await playwright.chromium.launch();
const WAYS = [{ name: "タッチ(375px)", width: 375, height: 667, touch: true }, { name: "マウス(1280px)", width: 1280, height: 800, touch: false }];
const WORKERS = 6, POINTS = 14;  // 同時に開く画面の数、1本の線を送る点の数
const LIMIT = Number(process.env.LIMIT || 9999);
const report = [];

// 1本の線を、本物の入力として送る
async function draw(page, cdp, points) {
  if (cdp) {
    const at = function (p) { return [{ x: p[0], y: p[1], id: 1 }]; };
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: at(points[0]) });
    for (const p of points.slice(1)) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: at(p) });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  } else {
    await page.mouse.move(points[0][0], points[0][1]);
    await page.mouse.down();
    for (const p of points.slice(1)) await page.mouse.move(p[0], p[1]);
    await page.mouse.up();
  }
}

const state = function () {
  return { count: strokeCount, miss: missCount, dot: $("start-dot").classList.contains("hidden") ? null : [Number($("start-dot").getAttribute("cx")), Number($("start-dot").getAttribute("cy"))], y: scrollY };
};

for (const way of WAYS) {
  const count = { kanji: 0, strokes: 0, finished: 0, reverseTried: 0, reverseGone: 0, orderTried: 0, orderGone: 0 };
  const bad = [], alike = [];
  await Promise.all(Array.from({ length: WORKERS }, async function (_, n) {
    const { context, page, errors } = await openPage(browser, url, { width: way.width, height: way.height, touch: way.touch, lang: ["ja", "en", "es"][n % 3] });
    const cdp = way.touch ? await context.newCDPSession(page) : null;
    const all = (await page.evaluate(function () { return KANJI.map(function (x) { return x.k; }); })).slice(0, LIMIT);
    for (const k of all.filter(function (_, i) { return i % WORKERS === n; })) {
      const before = errors.length;
      await page.evaluate(function (k) { location.hash = encodeURIComponent(k); }, k);
      await page.waitForFunction(function (k) { return current && current.k === k; }, k);
      const models = await page.evaluate(function (points) {  // 見本の線を、画面の座標の点にする
        $("frame").scrollIntoView({ block: "center" });
        const m = $("frame").getScreenCTM();
        return Array.from($("model").children).map(function (path) {
          const total = path.getTotalLength();
          return Array.from({ length: points }, function (_, i) {
            const p = path.getPointAtLength(total * i / (points - 1)).matrixTransform(m);
            return [p.x, p.y];
          });
        });
      }, POINTS);
      count.kanji++;
      if (count.kanji % 50 === 0) console.log(way.name, count.kanji + " 字", new Date().toTimeString().slice(0, 8));
      const y = (await page.evaluate(state)).y;
      for (let i = 0; i < models.length; i++) {
        const name = k + (i + 1);
        count.strokes++;
        const s0 = await page.evaluate(state);
        const first = await page.evaluate(function (i) { return modelStrokes(current.k)[i][0]; }, i);
        if (!s0.dot || Math.hypot(s0.dot[0] - first[0], s0.dot[1] - first[1]) > 0.01) bad.push(name + ": 始まりの点の場所が違う");
        // 逆向き
        await draw(page, cdp, models[i].slice().reverse());
        count.reverseTried++;
        let s = await page.evaluate(state);
        if (s.count === i && s.miss === s0.miss + 1) count.reverseGone++; else { bad.push(name + ": 逆向きの線が、消えなかった"); break; }
        // 順番ちがい(次の画を先に)
        if (i + 1 < models.length) {
          await draw(page, cdp, models[i + 1]);
          count.orderTried++;
          s = await page.evaluate(state);
          if (s.count === i) count.orderGone++;
          else { alike.push(k + (i + 1) + "←" + (i + 2)); continue; }  // そっくりな画。そのまま次の画へ進んだので、続ける
        }
        // 見本どおり
        await draw(page, cdp, models[i]);
        s = await page.evaluate(state);
        if (s.count !== i + 1) { bad.push(name + ": 見本どおりなのに、進まない"); break; }
      }
      await page.waitForTimeout(450);  // 線が動き終わる・消え終わるまで
      const end = await page.evaluate(function () {
        const ink = Array.from($("ink").children);
        return {
          y: scrollY, done: strokeCount === STROKES[current.k].length,
          same: JSON.stringify(ink.map(function (p) { return p.getAttribute("d"); })) === JSON.stringify(STROKES[current.k]),
          given: ink.filter(function (p) { return p.matches(".given, .wrong"); }).length,
          related: $("related").classList.contains("hidden") ? [] : Array.from($("related-list").children).map(function (b) { return b.textContent; }),
        };
      });
      const right = end.done && end.same && !end.given && end.related.length === 3 && !end.related.includes(k) && new Set(end.related).size === 3;
      if (right) count.finished++; else bad.push(k + ": 書き終わりがおかしい " + JSON.stringify(end));
      if (end.y !== y) bad.push(k + ": 書いている間に、ページが動いた(" + y + " → " + end.y + ")");
      for (const e of errors.slice(before)) bad.push(k + ": " + e);
    }
    await context.close();
  }));
  report.push({ way, count, bad, alike });
  console.log(way.name, JSON.stringify(count), "問題", bad.length, bad.slice(0, 5));
}
await browser.close();
server.close();

const lines = ["# すべての字を、最後まで書くテスト", "", "- 作った時刻: " + today(), "- 作り方: `node tools/test_writing.mjs`(本物の Chromium に、本物のタッチとマウスの入力を送る)", "",
  "| 確かめたこと | " + report.map(function (r) { return r.way.name; }).join(" | ") + " |", "|---|" + report.map(function () { return "---|"; }).join("")];
const row = function (name, f) { lines.push("| " + name + " | " + report.map(function (r) { return f(r); }).join(" | ") + " |"); };
row("見本どおりに書くと、最後まで書けた字", function (r) { return r.count.finished + " / " + r.count.kanji; });
row("逆向きに書いた線が、消えた", function (r) { return r.count.reverseGone + " / " + r.count.reverseTried; });
row("次の画を先に書いた線が、消えた", function (r) { return r.count.orderGone + " / " + r.count.orderTried; });
row("ほかの問題(点の場所・ページの動き・エラーなど)", function (r) { return r.bad.length; });
lines.push("", "## 問題", "");
for (const r of report) lines.push(...(r.bad.length ? r.bad.map(function (b) { return "- " + r.way.name + " " + b; }) : ["- " + r.way.name + ": なし"]));
lines.push("", "## 順番をまちがえても、通ってしまう画", "",
  "となりの画と、場所も形もよく似ているため。「三1←2」は、1画目のときに2画目を書いても、1画目として通ったという意味。",
  "書いた線は、正しい1画目の場所へ動く。厳しさの数字(JUDGE)の話なので、直していない。", "");
for (const r of report) lines.push("- " + r.way.name + "(" + r.alike.length + "): " + (r.alike.sort().join("、") || "なし"));
if (LIMIT > 1000) writeReport("test_writing.md", lines);
else console.log(lines.join("\n"));
