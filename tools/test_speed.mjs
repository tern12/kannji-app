// たくさん使ったあとの速さのテスト(用意と動かし方は tools/test_lib.mjs)
//
// 「はじめて使う人」と「フォルダ70個(どれにも字がたくさん)・全部『書けた』・連続記録あり」の人で、同じ操作の時間をくらべる。
// 遅いスマホの代わりに、CPU を4倍・6倍遅くしたとき(Chromium の機能)も測る。1つの操作を7回ずつ行い、真ん中の値を出す。
// 押してから画面が描き終わるまでの時間。0.1秒までは「すぐ」、1秒を超えると「遅い」と感じる(よく使われる目安)。
// 結果は tools/reports/test_speed.md
import { playwright, startServer, openPage, today, writeReport } from "./test_lib.mjs";

const { server, url } = await startServer();
const browser = await playwright.chromium.launch();
const TIMES = 7;
const middle = function (list) { return list.slice().sort(function (a, b) { return a - b; })[Math.floor(list.length / 2)]; };
const PEOPLE = ["はじめて", "たくさん使った"], CPUS = [1, 4, 6];
const table = {};

for (const who of PEOPLE) {
  for (const cpu of CPUS) {
    const { context, page, errors } = await openPage(browser, url, { width: 375, height: 667, touch: true });
    if (who === "たくさん使った") {
      await page.evaluate(function () {
        const all = KANJI.map(function (x) { return x.k; });
        localStorage.setItem("written", JSON.stringify(all));
        localStorage.setItem("folders", JSON.stringify(Array.from({ length: 70 }, function (_, i) { return { id: i + 1, name: "フォルダの名前がながいもの" + (i + 1), kanji: all.slice(0, 442 - i * 3) }; })));
        localStorage.setItem("streak", JSON.stringify({ day: dayKey(0), count: 365 }));
        localStorage.setItem("quizMissed", JSON.stringify(all));
      });
    }
    const cdp = await context.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
    const put = function (name, ms) { ((table[name] = table[name] || {})[who + cpu] = ms); };
    const opens = [];
    for (let i = 0; i < 5; i++) { await page.reload(); opens.push(await page.evaluate(function () { return performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd; })); }
    put("アプリを開く(最初の画面が出るまで)", middle(opens));
    // 画面の中で1つの操作をして、描き終わるまでを測る
    const measure = async function (name, before, act) {
      const list = [];
      for (let i = 0; i < TIMES; i++) {
        await page.evaluate("(" + before + ")(" + i + ")");
        await page.waitForTimeout(60);
        list.push(await page.evaluate("(async function () { const start = performance.now(); await (" + act + ")(" + i + "); await new Promise(function (r) { requestAnimationFrame(function () { setTimeout(r, 0); }); }); return performance.now() - start; })()"));
      }
      put(name, middle(list));
    };
    const none = "function () {}", hash = 'await new Promise(function (r) { window.addEventListener("hashchange", function () { setTimeout(r, 0); }, { once: true }); location.hash = ';
    const toList = "async function () { if (location.hash !== '#list') { " + hash + '"list"; }); } }';
    await measure("最初の画面を出す(今日の5字を選び直す)", "function () { today5 = null; }", "function () { showHome(); }");
    await measure("言語を変える", none, 'function (i) { document.querySelectorAll("#lang-switch button")[(i + 1) % 3].click(); }');
    await page.evaluate(function () { document.querySelector('#lang-switch [data-lang="ja"]').click(); location.hash = "list"; });
    await page.waitForTimeout(120);
    await measure("検索で1文字打つ", 'function () { $("search-input").value = ""; renderItems(); }', 'function () { $("search-input").value = "み"; $("search-input").dispatchEvent(new Event("input")); }');
    await measure("検索を消して、全部に戻す", 'function () { $("search-input").value = "みず"; renderItems(); }', 'function () { $("search-clear").click(); }');
    await measure("レベルを選ぶ", 'function (i) { document.querySelector(\'#level-tabs [data-level=""]\').click(); }', 'function (i) { document.querySelectorAll("#level-tabs button")[1 + i % 5].click(); }');
    await measure("レベルを「すべて」に戻す", 'function () { document.querySelectorAll("#level-tabs button")[1].click(); }', 'function () { document.querySelector("#level-tabs button").click(); }');
    await measure("状態「まだ」を選ぶ", 'function () { document.querySelector(\'#state-tabs [data-state="all"]\').click(); }', 'function () { document.querySelector(\'#state-tabs [data-state="new"]\').click(); }');
    await page.evaluate(function () { document.querySelector('#state-tabs [data-state="all"]').click(); });
    await measure("字を開く", toList, "async function (i) { " + hash + 'encodeURIComponent(KANJI[i * 37].k); }); }');
    await measure("字から一覧に戻る", "async function (i) { if (location.hash === '#list') { " + hash + 'encodeURIComponent(KANJI[i * 41 + 1].k); }); } }', "async function () { " + hash + '"list"; }); }');
    await page.evaluate(function () { location.hash = encodeURIComponent("議鬱行".split("").find(function (k) { return KANJI.some(function (x) { return x.k === k; }); })); });
    await page.waitForTimeout(150);
    await measure("「復習に入れる」を押す", none, 'function () { $("done-btn").click(); }');
    await page.evaluate(function () { if (!written.has(current.k) && written.size > 100) $("done-btn").click(); });
    await measure("「フォルダに追加」を開く", 'function () { if (topLayer()) closeLayer(); }', 'function () { $("folder-btn").click(); }');
    await page.evaluate(function () { if (topLayer()) closeLayer(); });
    await page.waitForTimeout(80);
    await measure("1画書いて、判定する", 'function () { clearInk(); updateModel(); }', 'function () { const p = modelStrokes(current.k)[0]; const ok = judgeStroke(p, current.k, 0); nextStroke(); return ok; }');
    await measure("クイズを始める", toList + "", "async function () { quiz = null; " + hash + '"quiz"; }); }');
    await page.evaluate(function () { location.hash = "list"; });
    await page.waitForTimeout(120);
    if (who === "たくさん使った") {
      await page.evaluate(function () { if (!folderOpen) $("folder-toggle").click(); document.querySelector('#folder-tabs [data-id="1"]').click(); });
      await measure("フォルダを選ぶ", 'function () { document.querySelector(\'#folder-tabs [data-id=""]\').click(); }', 'function (i) { document.querySelectorAll("#folder-tabs button")[1 + i * 9].click(); }');
      await measure("「字を追加」を開く(字が多い)", 'function () { if (topLayer()) closeLayer(); folderId = 70; }', 'function () { openPicker(70, true); }');
      await page.evaluate(function () { if (topLayer()) closeLayer(); });
    }
    if (errors.length) console.log("エラー", errors.slice(0, 3));
    const size = await page.evaluate(function () { let n = 0; for (const k in localStorage) if (Object.hasOwn(localStorage, k)) n += k.length + localStorage.getItem(k).length; return n; });
    put("保存している量(文字数)", size);
    await context.close();
    console.log(who, "CPU 1/" + cpu, "終わり");
  }
}
await browser.close();
server.close();

const lines = ["# たくさん使ったあとの速さのテスト", "", "- 作った時刻: " + today(), "- 作り方: `node tools/test_speed.mjs`", "- 「たくさん使った」: フォルダ70個(1つに 235〜442 字)、442字ぜんぶ「書けた」、間違えた字も全部", "- 数字はミリ秒(1000 = 1秒)。押してから、画面を描き終わるまで。「1/4」「1/6」は、CPU を遅くしたとき(古いスマホのつもり)", "",
  "| 操作 | はじめて | たくさん | はじめて 1/4 | たくさん 1/4 | はじめて 1/6 | たくさん 1/6 |", "|---|---|---|---|---|---|---|"];
for (const name in table) lines.push("| " + name + " | " + CPUS.flatMap(function (c) { return PEOPLE.map(function (p) { const v = table[name][p + c]; return v === undefined ? "—" : Math.round(v); }); }).join(" | ") + " |");
writeReport("test_speed.md", lines);
console.log(lines.slice(7).join("\n"));
