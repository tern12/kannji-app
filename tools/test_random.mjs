// でたらめ操作のテスト(用意と動かし方は tools/test_lib.mjs)
//
//   node tools/test_random.mjs            1000回の操作を、20回(種 1〜20)
//   node tools/test_random.mjs 7          種 7 だけ、もう一度(同じ種なら、同じ順番で押す)
//
// ボタン、タブ、チェック、戻る、進む、再読み込み、検索、書く、Esc、スクロール、画面の向き などを、でたらめに行う。
// 1つ行うたびに確かめること:
//   1. エラーが出ていない   2. いつも、画面が1つだけ出ている(真っ白や、2つ重なることがない)
//   3. ポップアップがないのに、画面が動かせないまま(ロック)になっていない。ポップアップが出ているのに、後ろが押せることもない
//   4. 記録が勝手に消えない: 「書けた」は「書けた」のボタンだけ、フォルダは「フォルダを消す」だけ、フォルダの中の字は「字を消す」と「フォルダに追加」だけ、
//      連続記録は減らない。画面が覚えているものと、保存したものが同じ。「書けた」の字には、かならず復習の日がある
//      (ログイン・ログアウトで、クラウドの記録と入れかわるとき・端末の記録を消すときは、変わってよい)
//   5. 操作に、いつも2秒以内に返事がある(止まらない)
//   6. 最後に開き直しても、記録が同じ。一覧に戻って、ふつうに使える
// 結果は tools/reports/test_random.md
import { playwright, startServer, openPage, today, cell, writeReport } from "./test_lib.mjs";

const STEPS = 1000;
const only = process.argv[2] ? [Number(process.argv[2])] : Array.from({ length: 20 }, function (_, i) { return i + 1; });
const browser = await playwright.chromium.launch();

function randomFrom(seed) {
  return function () {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 画面の中で動かす: 今の様子
function look() {
  const seen = function (id) { return document.getElementById(id).getClientRects().length > 0; };
  const get = function (key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return "こわれている"; } };
  return {
    screens: ["lang-screen", "home-screen", "list-screen", "kanji-screen", "lesson-screen", "credits-screen", "quiz-screen", "pick-screen"].filter(seen),
    popups: ["folders-popup", "name-popup", "confirm-popup", "level-popup", "home-popup"].filter(seen),
    menus: ["folder-menu", "account-menu"].filter(seen),
    locked: document.documentElement.classList.contains("locked"), layers: layers.slice(), depth: (history.state && history.state.depth) || 0,
    joined: localStorage.getItem("cloud") !== null, written: get("written") || [], folders: get("folders") || [], review: get("review") || [], streak: get("streak"), missed: get("quizMissed") || [],
    memory: { written: Array.from(written), folders: JSON.parse(JSON.stringify(folders)), review: reviewList() },
    k: current && current.k, count: strokeCount, hash: decodeURIComponent(location.hash.slice(1)), text: document.body.innerText.length,
    bad: /undefined|NaN|\[object/.test(document.body.innerText),
  };
}

async function runOne(seed) {
  const random = randomFrom(seed * 7919);
  const pick = function (list) { return list[Math.floor(random() * list.length)]; };
  const { server, url } = await startServer();  // クラウドが混ざらないように、1回ごとに
  const { context, page, errors } = await openPage(browser, url, { width: 375, height: 667, touch: true, fakeAuth: seed % 2 === 0, lang: seed % 5 === 0 ? "" : pick(["ja", "en", "es"]) });
  if (seed % 3 === 0) {  // 3回に1回は、復習の日が来た字が10字ある人から始める
    await page.evaluate(function () { const ks = Array.from("水木火山川人学駅病院"); localStorage.setItem("written", JSON.stringify(ks)); localStorage.setItem("review", JSON.stringify(ks.map(function (k, i) { return { k: k, next: dayKey(-i), step: i % 4, last: null }; }))); localStorage.removeItem("today5"); });
    await page.reload();
  }
  page.setDefaultTimeout(2000);
  const log = [], problems = [];
  let slowest = 0;
  let before = await page.evaluate(look);
  const note = function (step, text) { problems.push({ step, text, last: log.slice(-6) }); };

  for (let step = 1; step <= STEPS; step++) {
    let done = "";
    const start = Date.now();
    const dice = random();
    try {
      if (dice < 0.62) {  // 見えていて、押せるものを、1つ押す(重なりのいちばん上だけ)
        const x = random();
        const what = await page.evaluate(function (x) {
          const list = Array.from(document.querySelectorAll("button, label, a[href^='#'], .popup")).filter(function (el) {
            const r = el.getBoundingClientRect();
            if (!r.width || !r.height || el.disabled || el.closest("[inert]") || getComputedStyle(el).visibility === "hidden") return false;
            return true;
          });
          // 漢字の行は多すぎるので軽く、「今日の5字」を進めるボタンと、記録を消すかもしれないボタン(フォルダの編集・消す・はい など)は重くして選ぶ
          const heavy = "#begin-btn, #lesson-next, #about-next, #lesson-more, #can-link, #list-link, #state-tabs button, #folder-toggle, #folder-edit, #folder-menu button, #confirm-yes, #pick-ok, #pick-all, #kanji-folder-done, #kanji-folder-checks label, #folder-tabs button:not([data-id='']), #logout-btn, #account-btn";
          const picking = document.getElementById("pick-screen").getClientRects().length > 0;
          const rows = list.filter(function (el) { return el.closest(".kanji-list"); }).length;
          const weights = list.map(function (el) { return el.closest(".kanji-list") ? (picking ? 12 : 8) / rows : el.matches(heavy) ? 5 : 1; });
          let left = x * weights.reduce(function (s, w) { return s + w; }, 0), el = null;
          for (let i = 0; i < list.length && !el; i++) { left -= weights[i]; if (left <= 0) el = list[i]; }
          if (!el) return null;
          el.scrollIntoView({ block: "center" });
          const r = el.getBoundingClientRect();
          const popup = el.matches(".popup");
          const px = popup ? 4 : r.left + r.width / 2, py = popup ? innerHeight - 4 : r.top + r.height / 2;
          const top = document.elementFromPoint(px, py);
          return { x: px, y: py, name: (el.id || el.dataset.k || el.dataset.id || el.dataset.level || el.dataset.lang || el.className || el.textContent.trim()).slice(0, 24), hit: !!top && (top === el || el.contains(top)), covered: top ? top.id || top.className || top.tagName : "" };
        }, x);
        if (what) {
          done = "押す " + what.name + (what.hit ? "" : "(上に " + what.covered + ")");
          await page.mouse.click(what.x, what.y);
        }
      } else if (dice < 0.70) { done = "戻る"; if (before.hash || before.layers.length) await page.goBack({ timeout: 1500 }).catch(function () {}); }
      else if (dice < 0.72) { done = "進む"; await page.goForward({ timeout: 1500 }).catch(function () {}); }
      else if (dice < 0.735) { done = "再読み込み"; await page.reload(); }
      else if (dice < 0.76) { done = "Esc"; await page.keyboard.press("Escape"); }
      else if (dice < 0.80) {
        const q = pick(["みず", "a", "ギョウ", "学", "zz", "", "agua", "いく", "(", "び"]);
        done = "検索 " + q;
        if (await page.evaluate(function () { return $("search-input").getClientRects().length > 0 && !$("list-screen").inert; })) await page.fill("#search-input", q);
      } else if (dice < 0.84) {
        const name = pick(["あ", "病院", "テスト" + step, "x".repeat(25), "", "<i>", "  "]);
        done = "名前を入れて保存 " + name;
        if (await page.evaluate(function () { return $("folder-name").getClientRects().length > 0; })) { await page.fill("#folder-name", name); await page.keyboard.press("Enter"); }
      } else if (dice < 0.96) {  // 書く(8割は正しい線、残りはでたらめな線)
        const line = await page.evaluate(function (r) {
          const f = $("frame");
          if (!f.getClientRects().length || $("kanji-screen").inert) return null;
          f.scrollIntoView({ block: "center" });
          const m = f.getScreenCTM(), p = $("model").children[Math.min(strokeCount, $("model").children.length - 1)], total = p.getTotalLength();
          return Array.from({ length: 10 }, function (_, i) { const q = r < 0.8 ? p.getPointAtLength(total * i / 9) : { x: 10 + (r * 1000 * (i + 1)) % 90, y: 10 + (r * 777 * (i + 2)) % 90 }; const s = new DOMPoint(q.x, q.y).matrixTransform(m); return [s.x, s.y]; });
        }, random());
        done = "書く";
        if (line) { await page.mouse.move(...line[0]); await page.mouse.down(); for (const p of line.slice(1)) await page.mouse.move(...p); await page.mouse.up(); }
      } else if (dice < 0.98) { done = "スクロール"; await page.mouse.move(180, 400); await page.mouse.wheel(0, (random() - 0.4) * 3000); }
      else { done = "向きを変える"; await page.setViewportSize(random() < 0.5 ? { width: 667, height: 375 } : { width: 375, height: 667 }); }
    } catch (e) {
      note(step, "操作に返事がない(" + done + "): " + e.message.split("\n")[0]);
    }
    log.push(done + " @" + (before.k && before.screens[0] === "kanji-screen" ? before.k : before.screens[0]));
    let now;
    try {
      await page.waitForTimeout(done === "再読み込み" || done === "戻る" || done === "進む" ? 40 : 15);
      if (page.url() === "about:blank") { await page.goto(url); done = "アプリの外へ出たので、開き直した"; }
      now = await page.evaluate(look);
      if (now.screens.length !== 1 || now.layers.length !== now.depth) { await page.waitForTimeout(150); now = await page.evaluate(look); }  // 画面が変わる途中
    } catch (e) {
      note(step, "画面が答えない: " + e.message.split("\n")[0]);
      await page.goto(url);
      now = await page.evaluate(look);
    }
    slowest = Math.max(slowest, Date.now() - start);

    // ---------- 確かめる ----------
    if (errors.length) { note(step, errors.splice(0).join(" / ")); }
    if (now.screens.length !== 1) note(step, "出ている画面が " + now.screens.length + " つ: " + now.screens.join("、"));
    if (now.text < 5) note(step, "真っ白な画面");
    if (now.bad) note(step, "undefined などの文字が出ている");
    if (now.locked !== now.popups.length > 0) note(step, "ポップアップと、後ろのロックが合わない(ロック " + now.locked + "、ポップアップ " + now.popups.join() + ")");
    if (now.popups.length > 1) note(step, "ポップアップが2つ出ている");
    if (now.layers.length !== now.depth) note(step, "重なりの数(" + now.layers.join(">") + ")と、履歴の数(" + now.depth + ")が合わない");
    for (const key of ["written", "folders", "review"]) if (JSON.stringify(now[key]) !== JSON.stringify(now.memory[key])) note(step, key + ": 画面が覚えているものと、保存したものが違う");
    if (now.review.map(function (r) { return r.k; }).sort().join("") !== now.written.slice().sort().join("")) note(step, "「書けた」の字と、復習の日がある字が違う");
    const pressed = done.startsWith("押す ") ? done.slice(3) : "";
    const lost = before.written.filter(function (k) { return !now.written.includes(k); });
    if (before.joined !== now.joined) {
      // ログインして、クラウドの記録と入れかわった・ログアウトして、端末の記録を消した。このときだけは、記録が変わってよい
      if (!now.joined && (now.written.length || now.folders.length || now.streak || now.missed.length)) note(step, "ログアウトしたのに、端末に記録が残っている");
      before = now;
      continue;
    }
    if (lost.length && !(pressed.startsWith("done-btn") && lost.length === 1)) note(step, "「書けた」が消えた: " + lost.join(""));
    const gone = before.folders.filter(function (f) { return !now.folders.some(function (g) { return g.id === f.id; }); });
    if (gone.length && !(pressed.startsWith("confirm-yes") && gone.length === 1)) note(step, "フォルダが消えた: " + gone.map(function (f) { return f.name; }).join("、"));
    for (const f of before.folders) {
      const g = now.folders.find(function (x) { return x.id === f.id; });
      if (g && f.kanji.some(function (k) { return !g.kanji.includes(k); }) && !/^(confirm-yes|kanji-folder-done)/.test(pressed)) note(step, "フォルダ「" + f.name + "」の中の字が消えた");
    }
    if (before.streak && (!now.streak || now.streak.count < before.streak.count)) note(step, "連続記録が消えた");
    before = now;
    if (problems.length > 25) break;
  }
  // 最後に開き直しても、同じ記録か。一覧に戻って使えるか
  await page.goto(url);
  await page.reload();
  let end = await page.evaluate(look);
  if (end.screens[0] === "lang-screen") { await page.click('#lang-choices [data-lang="ja"]'); end = await page.evaluate(look); }
  for (const key of ["written", "folders", "streak", "missed", "review"]) if (end.joined === before.joined && JSON.stringify(end[key]) !== JSON.stringify(before[key])) note("最後", "開き直したら、" + key + " が変わった");
  await page.goto(url + "#list");
  await page.fill("#search-input", "みず").catch(function (e) { note("最後", "一覧で検索できない: " + e.message.split("\n")[0]); });
  await context.close();
  server.close();
  const r = { seed, problems, slowest, written: end.written.length, folders: end.folders.length, log };
  console.log("種", seed, "問題", problems.length, "いちばん遅い操作", slowest + "ms", "書けた", r.written, "フォルダ", r.folders, problems.slice(0, 3).map(function (p) { return p.step + ":" + p.text; }).join(" | "));
  return r;
}

const results = [];
for (let i = 0; i < only.length; i += 4) results.push(...await Promise.all(only.slice(i, i + 4).map(runOne)));
await browser.close();
if (process.argv[2]) {
  for (const p of results[0].problems) console.log(p.step, p.text, "\n   ", p.last.join(" → "));
} else {
  const lines = ["# でたらめ操作のテスト", "", "- 作った時刻: " + today(), "- 作り方: `node tools/test_random.mjs`(同じ種なら、同じ順番で押す。種を付けて動かすと、くわしい手順が出る)",
    "- 操作: " + STEPS + " 回 × " + results.length + " 回(半分は、にせもののログイン付き)", "",
    "| 種 | 見つかった問題 | いちばん遅い操作 | 終わったときの「書けた」 | フォルダ |", "|---|---|---|---|---|"];
  for (const r of results) lines.push("| " + r.seed + " | " + r.problems.length + " | " + r.slowest + "ms | " + r.written + " | " + r.folders + " |");
  const tally = {};  // どの操作を、何回したか(20回の合計)
  for (const r of results) for (const l of r.log) { const name = l.replace(/ @.*$/, "").replace(/\(上に.*$/, "").replace(/^(検索|名前を入れて保存) .*$/, "$1").replace(/^押す ([一-龯])$/, "押す 漢字").replace(/^押す \d+$/, "押す フォルダやレベルのタブ"); if (name) tally[name] = (tally[name] || 0) + 1; }
  lines.push("", "## した操作の数(20回の合計)", "", Object.entries(tally).sort(function (a, b) { return b[1] - a[1]; }).map(function (t) { return cell(t[0]) + " " + t[1]; }).join("、"));
  lines.push("", "## 見つかった問題", "");
  const all = results.flatMap(function (r) { return r.problems.map(function (p) { return "- 種 " + r.seed + "、" + p.step + " 回目: " + cell(p.text) + "(直前の操作: " + p.last.map(cell).join(" → ") + ")"; }); });
  lines.push(...(all.length ? all.slice(0, 60) : ["なし"]));
  writeReport("test_random.md", lines);
}
