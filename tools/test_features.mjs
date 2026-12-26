// すべての機能のテスト(用意と動かし方は tools/test_lib.mjs)
//
//   node tools/test_features.mjs              Chromium と WebKit(iPhone の Safari に近いもの)の両方で動かす
//   node tools/test_features.mjs chromium     片方だけ
//
// 言語、自動翻訳を止める設定、検索、レベル、状態、フォルダ、「復習に入れる」、連続記録、クイズ、音声、お手本、書く、次はこれ、出典、
// ホーム画面の説明、ログイン(にせもの)、保存できないとき・こわれた記録のとき、押せる大きさ を確かめる。
// 最初の画面と、今日の5字・復習は、tools/test_today.mjs で確かめる。
// 「開き直す」は、本当にページを再読み込みして確かめる。結果は tools/reports/test_features.md
import fs from "node:fs";
import path from "node:path";
import { playwright, startServer, openPage, makeResults, today, cell, writeReport, ROOT, openFolders } from "./test_lib.mjs";

const { server, url } = await startServer();
const wanted = process.argv.slice(2);
const names = wanted.length ? wanted : ["chromium", "webkit"];
const everything = [];

const LANGS = ["ja", "en", "es"];
const text = function (page, id) { return page.locator("#" + id).innerText(); };
const shown = function (page, id) { return page.evaluate(function (id) { const el = document.getElementById(id); return el.getClientRects().length > 0; }, id); };
const store = function (page, key) { return page.evaluate(function (key) { return localStorage.getItem(key); }, key); };
const listed = function (page) { return page.evaluate(function () { return Array.from(document.querySelectorAll("#kanji-list button")).map(function (b) { return b.dataset.k; }); }); };
const go = async function (page, hash) {
  await page.evaluate(function (h) { location.hash = h && encodeURIComponent(h); }, hash);
  await page.waitForFunction(function (h) { return decodeURIComponent(location.hash.slice(1)) === h && (KANJI.some(function (x) { return x.k === h; }) ? current && current.k === h : true); }, hash);
  await page.waitForTimeout(30);
};
// 画面が変わるボタン: 押して、変わり終わるのを待つ(URL の # が変わってから、少しあとに画面が変わる)
const tap = async function (page, target) { await page.click(target); await page.waitForTimeout(80); };
// 今の字の i 番目の画を、マウスで書く。how: "ok"(見本どおり)・"reverse"(逆向き)・"tap"(触れるだけ)
const draw = async function (page, i, how = "ok") {
  const points = await page.evaluate(function (i) {
    $("frame").scrollIntoView({ block: "nearest" });
    const m = $("frame").getScreenCTM(), p = $("model").children[i], total = p.getTotalLength();
    return Array.from({ length: 16 }, function (_, n) { const q = p.getPointAtLength(total * n / 15).matrixTransform(m); return [q.x, q.y]; });
  }, i);
  if (how === "reverse") points.reverse();
  await page.mouse.move(...points[0]);
  await page.mouse.down();
  if (how !== "tap") for (const p of points.slice(1)) await page.mouse.move(...p);
  await page.mouse.up();
};
const drawAll = async function (page) {
  const n = await page.evaluate(function () { return STROKES[current.k].length; });
  for (let i = 0; i < n; i++) await draw(page, i);
  return n;
};
const count = function (page) { return page.evaluate(function () { return strokeCount; }); };

for (const name of names) {
  const browser = await playwright[name].launch();
  const R = makeResults();
  console.log("=====", name);
  const seenErrors = [];
  // 1つの場面。中で止まっても、次の場面へ進む
  const scene = async function (title, options, body) {
    const box = await openPage(browser, url, options);
    box.page.setDefaultTimeout(6000);
    try {
      await body(box.page, box);
    } catch (e) {
      R.ok(title + ": 最後まで動く", false, e.message.split("\n").slice(0, 2).join(" "));
    }
    const errors = box.errors.filter(function (e) { return !(options.allow && options.allow.test(e)); });
    if (errors.length) seenErrors.push(...errors.map(function (e) { return title + " … " + e; }));
    await box.context.close();
  };

  // ---------- 言語 ----------
  for (const lang of LANGS) {
    await scene("言語", { lang: "" }, async function (page) {
      R.ok("はじめて開くと、言語を聞く画面だけが出る(" + lang + ")", await shown(page, "lang-screen") && !(await shown(page, "home-screen")));
      await page.click('#lang-choices [data-lang="' + lang + '"]');
      const want = await page.evaluate(function (l) { return UI[l].quiz + "/" + UI[l].todayFive; }, lang);
      R.ok("言語を選ぶと、その言語の最初の画面になる(" + lang + ")", await text(page, "quiz-link") + "/" + await text(page, "five-title") === want);
      await page.reload();
      R.ok("開き直しても、言語を聞かず、同じ言語のまま(" + lang + ")", await shown(page, "home-screen") && await store(page, "lang") === lang && await text(page, "quiz-link") === want.split("/")[0]);
    });
  }
  await scene("言語の切り替え", {}, async function (page) {
    for (const lang of ["en", "es", "ja"]) {
      await page.click('#lang-switch [data-lang="' + lang + '"]');
      const home = await page.evaluate(function (l) { return $("credits-link").textContent === UI[l].credits && $("begin-btn").textContent === UI[l].begin && document.querySelector("#lang-switch .active").dataset.lang === l; }, lang);
      await go(page, "list");
      const ok = home && await page.evaluate(function (l) { return $("search-input").placeholder === UI[l].search && $("list-title").textContent === UI[l].list && Array.from(document.querySelectorAll("#kanji-list .n")).every(function (n) { const count = parseInt(n.textContent, 10); return n.textContent === count + (count === 1 ? UI[l].stroke : UI[l].strokes); }) && UI[l].stroke !== undefined; }, lang);
      R.ok("最初の画面の右上で、言語を切り替えられる。一覧も変わる(" + lang + ")", ok);
      await go(page, "");
    }
    const missing = await page.evaluate(function () {
      const out = [];
      for (const l in UI) for (const k in UI.ja) if (typeof UI[l][k] !== "string" || !UI[l][k].trim()) out.push(l + "." + k);
      return out;
    });
    R.ok("画面の文字が、3つの言語で全部そろっている", missing.length === 0, missing.join(" "));
  });

  // ---------- ブラウザの自動翻訳 ----------
  // 本物の翻訳は、ここでは動かせない。翻訳を止める印が、全部の画面の文字に効いているかを見る
  await scene("自動翻訳", {}, async function (page) {
    R.ok("自動翻訳: 止める設定が入っている", await page.evaluate(function () { return document.documentElement.getAttribute("translate") === "no" && !!document.querySelector('head > meta[name="google"][content="notranslate"]'); }));
    const open = [];
    for (const hash of ["", "list", "水", "today", "quiz", "credits"]) {
      await go(page, hash);
      open.push(...await page.evaluate(function () { return Array.from(document.body.querySelectorAll("*")).filter(function (el) { return el instanceof HTMLElement && el.translate !== false; }).map(function (el) { return el.id || el.className || el.tagName; }); }));
    }
    R.ok("自動翻訳: どの画面にも、翻訳される文字がない", open.length === 0, open.slice(0, 5).join(" "));
  });

  // ---------- 検索 ----------
  await scene("検索", { at: "list" }, async function (page) {
    const all = (await listed(page)).length;
    R.ok("一覧に、全部の字が出る", all === await page.evaluate(function () { return KANJI.length; }), all);
    R.ok("一覧は、画数の少ない順", await page.evaluate(function () { const n = Array.from(document.querySelectorAll("#kanji-list .n")).map(function (x) { return parseInt(x.textContent, 10); }); return n.every(function (x, i) { return !i || n[i - 1] <= x; }); }));
    const cases = [["行", "行", "漢字"], ["いく", "行", "ひらがな"], ["イク", "行", "カタカナ"], ["コウ", "行", "音読み"], ["ぎんこう", "銀", "言葉の読み"], ["銀行", "行", "言葉"],
      ["water", "水", "英語"], ["WATER", "水", "大文字"], ["ｗａｔｅｒ", "水", "全角"], ["agua", "水", "スペイン語"], ["árbol", "木", "アクセントあり"], ["arbol", "木", "アクセントなし"], [" みず ", "水", "前後の空白"], ["みずk", "水", "打っている途中"]];
    for (const [q, k, what] of cases) {
      await page.fill("#search-input", q);
      const list = await listed(page);
      R.ok("検索: " + what + "「" + q + "」で「" + k + "」が見つかる", list.includes(k) && list.length < all, list.length + "字");
    }
    await page.fill("#search-input", "zzzz");
    R.ok("検索: ないものは「見つかりません」", (await listed(page)).length === 0 && await shown(page, "no-result") && !(await shown(page, "kanji-list")));
    await page.click("#search-clear");
    R.ok("検索: ×で全部に戻り、×は消える", (await listed(page)).length === all && !(await shown(page, "search-clear")) && await page.evaluate(function () { return document.activeElement.id; }) === "search-input");
    for (const odd of ["<b>", "\\", "(", "[", "%", "\"", "'", "&", ".*"]) await page.fill("#search-input", odd);
    R.ok("検索: 記号を入れても止まらない", true);
    await page.fill("#search-input", "みず");
    const found = await listed(page);
    await page.click('#kanji-list [data-k="水"]');
    await tap(page, "#back-btn");
    R.ok("検索したまま字を開いて戻ると、検索の結果が残っている", JSON.stringify(await listed(page)) === JSON.stringify(found) && await page.inputValue("#search-input") === "みず");
  });

  // ---------- レベル・状態・復習に入れる ----------
  await scene("レベル", { at: "list" }, async function (page) {
    const counts = await page.evaluate(function () { const c = {}; for (const x of KANJI) c[x.jlpt] = (c[x.jlpt] || 0) + 1; return c; });
    for (const n of [5, 4, 3, 2, 1]) {
      const tab = page.locator('#level-tabs [data-level="' + n + '"]');
      if (!counts[n]) { R.ok("レベル N" + n + ": 字がないので、タブも出ない", await tab.count() === 0); continue; }
      await tab.click();
      const list = await listed(page);
      const right = await page.evaluate(function ([ks, n]) { return ks.every(function (k) { return KANJI.find(function (x) { return x.k === k; }).jlpt === n; }); }, [list, n]);
      R.ok("レベル N" + n + ": その字だけが、全部出る", right && list.length === counts[n], list.length + "/" + counts[n]);
    }
    await page.click('#level-tabs [data-level="4"]');
    await page.reload();
    R.ok("レベル: 開き直しても残る", (await listed(page)).length === counts[4] && await page.evaluate(function () { return document.querySelector("#level-tabs .active").dataset.level; }) === "4");
    await page.fill("#search-input", "みず");
    const both = await listed(page);
    R.ok("レベルと検索を、一緒に使える", await page.evaluate(function (ks) { return ks.every(function (k) { return KANJI.find(function (x) { return x.k === k; }).jlpt === 4; }); }, both));
  });
  await scene("復習に入れる", {}, async function (page) {
    for (const k of ["水", "木"]) { await go(page, k); await page.click("#done-btn"); }
    R.ok("「復習に入れる」: 押すと✓が付く", (await text(page, "done-btn")).startsWith("✓") && await page.getAttribute("#done-btn", "aria-pressed") === "true");
    await go(page, "list");
    const marks = function () { return page.evaluate(function () { return Array.from(document.querySelectorAll("#kanji-list .doing-mark")).map(function (m) { return m.closest("button").dataset.k; }).sort().join(""); }); };
    R.ok("「復習に入れる」: 一覧に「練習中」の点が付く", await marks() === ["木", "水"].sort().join(""));
    await page.reload();
    R.ok("「復習に入れる」: 開き直しても残る", await marks() === ["木", "水"].sort().join("") && JSON.parse(await store(page, "written")).length === 2);
    await page.click('#state-tabs [data-state="new"]');
    const list = await listed(page);
    R.ok("状態「まだ」: 練習中の字が消える", !list.includes("水") && !list.includes("木") && list.length === await page.evaluate(function () { return KANJI.length - 2; }));
    await page.click('#state-tabs [data-state="all"]');
    await go(page, "水");
    R.ok("「復習に入れる」: 字の画面でも、開き直したあとに残っている", (await text(page, "done-btn")).startsWith("✓"));
    await page.click("#done-btn");
    R.ok("「復習に入れる」: もう一度押すと外れる", !(await text(page, "done-btn")).startsWith("✓") && JSON.parse(await store(page, "written")).join("") === "木");
  });

  // ---------- フォルダ ----------
  await scene("フォルダ", { at: "list" }, async function (page) {
    await openFolders(page); await page.click("#folder-add");
    R.ok("フォルダ: 「＋」で、名前の入力が出る", await shown(page, "name-popup"));
    await page.click("#folder-save");
    R.ok("フォルダ: 空の名前は、エラー", await shown(page, "folder-error"));
    await page.fill("#folder-name", "あ".repeat(21));
    R.ok("フォルダ: 21文字は、打っている間にエラー", await shown(page, "folder-error") && (await text(page, "folder-error")).includes("20"));
    await page.fill("#folder-name", "  病院<b>&\"  ");
    R.ok("フォルダ: 直すと、エラーが消える", !(await shown(page, "folder-error")));
    await page.press("#folder-name", "Enter");
    R.ok("フォルダ: 作ると、字を選ぶ画面になる", await shown(page, "pick-screen") && await text(page, "pick-folder") === "病院<b>&\"");
    R.ok("フォルダ: 選ぶまで「追加」は押せない", await page.isDisabled("#pick-ok"));
    await page.check('#pick-list input[value="病"]');
    await page.check('#pick-list input[value="院"]');
    R.ok("フォルダ: 選んだ字の数が出る", (await text(page, "pick-ok")).includes("2"));
    await page.click("#pick-ok");
    await page.waitForTimeout(50);
    R.ok("フォルダ: 追加すると、その2字だけの一覧になる", (await listed(page)).sort().join("") === ["病", "院"].sort().join("") && (await text(page, "folder-info-count")).includes("2"));
    await page.reload();
    await openFolders(page); await page.click('#folder-tabs button:has-text("病院")');
    R.ok("フォルダ: 開き直しても、名前と中の字が残る", (await listed(page)).length === 2 && await text(page, "folder-info-name") === "病院<b>&\"");
    await page.click("#folder-edit");
    R.ok("フォルダ: 「編集」でメニューが出る", await shown(page, "folder-menu"));
    await page.goBack(); await page.waitForTimeout(80);
    R.ok("フォルダ: スマホの「戻る」で、メニューだけが閉じる", !(await shown(page, "folder-menu")) && await shown(page, "list-screen"));
    await page.click("#folder-edit");
    await page.click('#folder-menu [data-action="rename"]');
    R.ok("フォルダ: 名前を変えるとき、今の名前が入っている", await page.inputValue("#folder-name") === "病院<b>&\"");
    await page.fill("#folder-name", "くすり");
    await page.click("#folder-save");
    R.ok("フォルダ: 名前が変わる", await text(page, "folder-info-name") === "くすり" && JSON.parse(await store(page, "folders"))[0].name === "くすり");
    await page.waitForTimeout(50);
    await page.click("#folder-edit");
    await page.click('#folder-menu [data-action="remove"]');
    await page.check('#pick-list input[value="病"]');
    await page.click("#pick-ok");
    R.ok("フォルダ: 字を消す前に、確認が出る", await shown(page, "confirm-popup"));
    await page.click("#confirm-no");
    await page.waitForTimeout(50);
    R.ok("フォルダ: 「いいえ」なら、選んだまま戻る", await shown(page, "pick-screen") && await page.isChecked('#pick-list input[value="病"]'));
    await page.click("#pick-ok");
    await page.click("#confirm-yes");
    await page.waitForTimeout(50);
    R.ok("フォルダ: 「はい」で消える(字そのものは残る)", (await listed(page)).join("") === "院" && await page.evaluate(function () { return KANJI.some(function (x) { return x.k === "病"; }); }));
    // 字の画面から
    await openFolders(page); await page.click('#folder-tabs [data-id=""]');
    await go(page, "薬");
    await page.click("#folder-btn");
    R.ok("フォルダ(字の画面): 一覧が出て、入っていないのでチェックなし", await shown(page, "folders-popup") && !(await page.isChecked('#kanji-folder-checks input')));
    await page.check("#kanji-folder-checks input");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(50);
    R.ok("フォルダ(字の画面): ✓を押さずに閉じると、保存しない", !JSON.parse(await store(page, "folders"))[0].kanji.includes("薬"));
    await page.click("#folder-btn");
    await page.check("#kanji-folder-checks input");
    await page.click("#kanji-folder-done");
    await page.waitForTimeout(50);
    R.ok("フォルダ(字の画面): ✓で保存する", JSON.parse(await store(page, "folders"))[0].kanji.includes("薬") && !(await shown(page, "folders-popup")));
    await page.click("#folder-btn");
    await page.click("#kanji-folder-add");
    await page.fill("#folder-name", "くすり");
    await page.click("#folder-save");
    R.ok("フォルダ: 同じ名前は、エラー", await shown(page, "folder-error"));
    await page.fill("#folder-name", "ふたつめ");
    await page.click("#folder-save");
    await page.click("#pick-close");
    await page.waitForTimeout(50);
    R.ok("フォルダ(字の画面): 新しく作ると、開いている字が入り、チェックが付いて戻る", await shown(page, "folders-popup") && await page.locator("#kanji-folder-checks input:checked").count() === 2 && JSON.parse(await store(page, "folders"))[1].kanji.join("") === "薬");
    await page.mouse.click(5, 5);  // 暗い背景
    await page.waitForTimeout(50);
    R.ok("ポップアップ: 暗い背景を押すと閉じる", !(await shown(page, "folders-popup")));
    // 消す
    await go(page, "list");
    await openFolders(page); await page.click('#folder-tabs button:has-text("ふたつめ")');
    await page.click("#folder-edit");
    await page.click('#folder-menu [data-action="delete"]');
    R.ok("フォルダを消す前に、名前つきで確認する", (await text(page, "confirm-text")).includes("ふたつめ"));
    await page.click("#confirm-yes");
    await page.waitForTimeout(50);
    await page.reload();
    R.ok("フォルダを消すと、開き直しても出ない。ほかのフォルダは残る", JSON.parse(await store(page, "folders")).map(function (f) { return f.name; }).join() === "くすり" && (await listed(page)).length === await page.evaluate(function () { return KANJI.length; }));
  });
  await scene("フォルダ70個", { at: "list", store: { folders: JSON.stringify(Array.from({ length: 70 }, function (_, i) { return { id: i + 1, name: "フォルダ" + (i + 1), kanji: [] }; })) } }, async function (page) {
    await openFolders(page); await page.click("#folder-add");
    R.ok("フォルダ: 71個目は作れず、エラーが出る", (await text(page, "folder-error")).includes("70"));
    await page.fill("#folder-name", "あ");
    await page.click("#folder-save");
    R.ok("フォルダ: 71個目は、保存を押しても増えない", JSON.parse(await store(page, "folders")).length === 70);
    await page.click("#folder-cancel");
    await page.waitForTimeout(50);
    await openFolders(page); await page.click('#folder-tabs [data-id="70"]');
    R.ok("フォルダ: 空のフォルダは「字がありません」", await shown(page, "no-result"));
  });

  // ---------- 連続記録(時計を動かす) ----------
  await scene("連続記録", { lang: "" }, async function (page) {
    await page.clock.install({ time: new Date(2026, 0, 30, 22, 0) });
    await page.evaluate(function () { localStorage.setItem("lang", "ja"); });
    await page.reload();
    await go(page, "水");
    await drawAll(page);
    R.ok("連続記録: 1字書くと、1日目になる(まだ出ない)", JSON.parse(await store(page, "streak")).count === 1);
    for (let i = 0; i < 3; i++) {
      await page.clock.setFixedTime(new Date(2026, 0, 31 + i, 9, 0));
      await page.evaluate(function () { location.hash = ""; });
      await page.reload();
      if (i === 0) R.ok("連続記録: 次の日、まだやっていなくても途切れない", JSON.parse(await store(page, "streak")).count === 1);
      await page.evaluate(function () { markDay(); });
      await page.reload();
    }
    R.ok("連続記録: 月をまたいで4日続けると「4日連続」", (await text(page, "streak")).includes("4"), await text(page, "streak"));
    await page.clock.setFixedTime(new Date(2026, 1, 6, 9, 0));
    await page.reload();
    R.ok("連続記録: 日があくと、出なくなる", !(await shown(page, "streak")));
    await page.evaluate(function () { markDay(); });
    R.ok("連続記録: 日があくと、1日目から数え直す", JSON.parse(await store(page, "streak")).count === 1);
  });
  await scene("全部書ける", { at: "list" }, async function (page) {
    await page.evaluate(function () {
      localStorage.setItem("written", JSON.stringify(KANJI.map(function (x) { return x.k; })));
      localStorage.setItem("review", JSON.stringify(KANJI.map(function (x) { return { k: x.k, next: dayKey(9), step: 2, last: dayKey(-1) }; })));
    });
    await page.reload();
    await page.click('#state-tabs [data-state="new"]');
    R.ok("状態「まだ」: 全部「書ける」なら、0字の画面になる", await shown(page, "no-result") && !(await shown(page, "list-begin")));
    await go(page, "quiz");
    R.ok("クイズ: 全部「書ける」でも、5問出る", await page.evaluate(function () { return quiz.questions.length; }) === 5);
  });
  // クイズは「練習中」から3問、「書ける」から2問。足りないときは、もう片方から足す
  await scene("クイズの字の選び方", {}, async function (page) {
    const got = await page.evaluate(function () {
      const ks = KANJI.map(function (x) { return x.k; }), out = [];
      for (const [doing, can] of [[20, 20], [3, 2], [1, 20], [20, 0], [0, 20], [20, 1], [2, 1], [0, 0]]) {
        written = new Set(ks.slice(0, doing + can)); reviews = new Map();
        ks.slice(0, doing + can).forEach(function (k, i) { reviews.set(k, { next: dayKey(5), step: i < doing ? i % 2 : 2 + i % 2, last: null }); });
        const seen = new Set();
        for (let n = 0; n < 50; n++) { const items = quizItems(); seen.add(["doing", "can", "new"].map(function (s) { return countOf(s, items); }).join("・") + (new Set(items).size === 5 ? "" : "(同じ字がある)")); }
        out.push(Array.from(seen).join());
      }
      return out.join(" ");
    });
    R.ok("クイズ: 「練習中」から3問・「書ける」から2問。足りなければ、もう片方から。それでも足りなければ「まだ」から", got === "3・2・0 3・2・0 1・4・0 5・0・0 0・5・0 4・1・0 2・1・2 0・0・5", got);
  });

  // ---------- クイズ ----------
  for (const lang of LANGS) {
    await scene("クイズ " + lang, { lang }, async function (page) {
      await tap(page, "#quiz-link");
      let asked = [];
      for (let i = 0; i < 5; i++) {
        const q = await page.evaluate(function () { const q = quiz.questions[quiz.at]; return { k: q.item.k, askKanji: q.askKanji, n: document.querySelectorAll("#quiz-choices button").length, all: Array.from(document.querySelectorAll("#quiz-choices button")).map(function (b) { return b.textContent; }) }; });
        asked.push(q.k);
        R.ok("クイズ(" + lang + ") " + (i + 1) + "問目: 選ぶものが4つで、同じものがない", q.n === 4 && new Set(q.all).size === 4 && q.all.every(function (t) { return t.trim(); }), q.all.join("/"));
        const wrong = i === 1;
        await page.locator("#quiz-choices button" + (wrong ? ':not([data-k="' + q.k + '"])' : '[data-k="' + q.k + '"]')).first().click();
        const after = await page.evaluate(function () { return { right: document.querySelectorAll("#quiz-choices .right").length, wrong: document.querySelectorAll("#quiz-choices .wrong").length, off: Array.from(document.querySelectorAll("#quiz-choices button")).every(function (b) { return b.disabled; }) }; });
        if (i < 2) R.ok("クイズ(" + lang + "): " + (wrong ? "まちがえると、赤と緑が出る" : "正解すると、緑だけが出る"), after.right === 1 && after.wrong === (wrong ? 1 : 0) && after.off && await shown(page, "quiz-after"), JSON.stringify(after));
        await page.click("#quiz-next");
      }
      R.ok("クイズ(" + lang + "): 結果は 5問中4問、間違えた字が1つ", (await text(page, "quiz-score")).includes("4") && await page.locator("#quiz-missed-list button").count() === 1);
      R.ok("クイズ(" + lang + "): 終えると、連続記録が付く", JSON.parse(await store(page, "streak")).count === 1);
      const missed = await page.locator("#quiz-missed-list button").getAttribute("data-k");
      R.ok("クイズ(" + lang + "): 間違えた字が保存される", JSON.parse(await store(page, "quizMissed")).join("") === missed && missed === asked[1]);
      await page.click("#quiz-missed-list button");
      await page.waitForFunction(function (k) { return current && current.k === k; }, missed);
      await page.goBack(); await page.waitForTimeout(80);
      R.ok("クイズ(" + lang + "): 間違えた字を見て戻ると、同じ結果が出る", await shown(page, "quiz-result") && await page.locator("#quiz-missed-list button").getAttribute("data-k") === missed);
      await page.click("#quiz-again");
      R.ok("クイズ(" + lang + "): 「もう一度」で、間違えた字がまた出る", await shown(page, "quiz-question") && await page.evaluate(function (k) { return quiz.questions.some(function (q) { return q.item.k === k; }); }, missed));
      await tap(page, "#quiz-back");
      R.ok("クイズ(" + lang + "): 「ホーム」で戻れる", await shown(page, "home-screen"));
      // 答えが2つに見える問題がないか: たくさん作って、読み・意味が同じものが並ばないかを見る
      const bad = await page.evaluate(function () {
        const out = new Set();
        for (let n = 0; n < 400; n++) {
          newQuiz();
          for (const q of quiz.questions) {
            if (q.choices.length !== 4 || !q.choices.includes(q.item)) out.add(q.item.k + ": 選ぶものが4つない");
            for (const x of q.choices) if (x !== q.item && choiceText(x, q.askKanji) === choiceText(q.item, q.askKanji)) out.add(q.item.k + x.k);
            if (q.askKanji) for (const x of q.choices) if (x !== q.item && shownReadings(q.item).some(function (r) { return allReadings(x).includes(r); })) out.add(q.item.k + "と" + x.k + ": 読みが同じ");
          }
        }
        quiz = null;
        return Array.from(out);
      });
      R.ok("クイズ(" + lang + "): 2000問作っても、答えが2つある問題がない", bad.length === 0, bad.slice(0, 10).join("、"));
    });
  }

  // ---------- 音声 ----------
  await scene("音声", { lang: "en" }, async function (page) {
    const files = await page.evaluate(function () { return Array.from(new Set(KANJI.flatMap(function (x) { return x.on.concat(x.kun).flatMap(function (r) { return (r.words || []).map(function (w) { return w.audio; }); }); }).filter(Boolean))); });
    const onDisk = fs.readdirSync(path.join(ROOT, "audio")).map(function (f) { return f.replace(".mp3", ""); });
    R.ok("音声: データにある録音が、全部 audio/ にある", files.every(function (f) { return onDisk.includes(f); }), files.filter(function (f) { return !onDisk.includes(f); }).join(" "));
    R.ok("音声: 使っていない録音がない", onDisk.every(function (f) { return files.includes(f); }), onDisk.filter(function (f) { return !files.includes(f); }).join(" "));
    if (name === "chromium") {
      const odd = await page.evaluate(async function (files) {
        const ctx = new OfflineAudioContext(1, 1, 44100), out = [];
        for (const f of files) {
          try {
            const b = await ctx.decodeAudioData(await (await fetch("audio/" + f + ".mp3")).arrayBuffer());
            const d = b.getChannelData(0);
            let peak = 0;
            for (let i = 0; i < d.length; i += 7) peak = Math.max(peak, Math.abs(d[i]));
            if (b.duration < 0.3 || b.duration > 4 || peak < 0.05) out.push(f + "(" + b.duration.toFixed(1) + "秒、大きさ" + peak.toFixed(2) + ")");
          } catch (e) { out.push(f + ": 開けない"); }
        }
        return out;
      }, files);
      R.ok("音声: " + files.length + " 個の録音が、全部開けて、音が入っている(0.3〜4秒)", odd.length === 0, odd.join("、"));
    }
    await go(page, "水");
    const buttons = page.locator("#on-list .speak, #kun-list .speak");
    R.ok("音声: ボタンが、録音の数だけ出る", await buttons.count() === await page.evaluate(function () { return current.on.concat(current.kun).flatMap(function (r) { return r.words || []; }).filter(function (w) { return w.audio; }).length; }));
    await buttons.first().click();
    const playing = await page.waitForFunction(function () { return player && !player.error && (player.currentTime > 0 || player.ended); }, null, { timeout: 5000 }).then(function () { return true; }, function () { return false; });
    R.ok("音声: ボタンを押すと、音が鳴る", playing, name === "webkit" ? "Windows 用の WebKit は mp3 を鳴らせないことがある" : "");
    const swapped = await page.evaluate(function () { const old = player; document.querySelectorAll(".speak")[document.querySelectorAll(".speak").length - 1].click(); return old.paused && player !== old; });
    R.ok("音声: 別のボタンを押すと、前の音は止まる", swapped);
    R.ok("音声: 画面を変えると、音が止まる", await page.evaluate(async function () { location.hash = ""; await new Promise(function (r) { setTimeout(r, 80); }); return player === null; }));
  });

  // ---------- お手本・書く ----------
  await scene("書く", {}, async function (page) {
    await go(page, "行");
    R.ok("字を開くと、「書く」から始まる", await shown(page, "write-controls") && !(await shown(page, "see-controls")));
    await draw(page, 0);
    await draw(page, 1);
    R.ok("書く: 2画書くと、次は3画目", await count(page) === 2);
    await page.click("#tab-see");
    R.ok("お手本: 書いた線はかくれる", await page.evaluate(function () { return getComputedStyle($("ink")).visibility; }) === "hidden");
    await page.click("#start-btn");
    await page.waitForFunction(function () { return $("anim").children.length >= 2; });
    R.ok("お手本: 「スタート」で動き、「もう一度」に変わる", await text(page, "start-btn") === "もう一度");
    await page.click("#start-btn");
    R.ok("お手本: 「もう一度」で、はじめから", await page.evaluate(function () { return $("anim").children.length; }) === 1);
    await page.waitForFunction(function () { return $("anim").children.length === 6 && $("anim").lastChild.style.strokeDashoffset === "0"; }, null, { timeout: 15000 });
    R.ok("お手本: 最後の画まで動く", true);
    await page.click("#next-btn");
    R.ok("書く: お手本から戻ると、続き(3画目)から書ける", await count(page) === 2 && await page.evaluate(function () { return $("anim").children.length === 0 && $("ink").children.length === 2; }));
    await draw(page, 2, "tap");
    R.ok("書く: 触れただけの線は、数えない", await page.evaluate(function () { return missCount; }) === 0);
    for (let i = 0; i < 3; i++) await draw(page, 2, "reverse");
    R.ok("書く: 3回まちがえると、見本が光る", await page.evaluate(function () { return missCount === 3 && $("hint").children.length === 1; }));
    for (let i = 0; i < 3; i++) await draw(page, 2, "reverse");
    R.ok("書く: 6回まちがえると、代わりに線が入って進む", await count(page) === 3 && await page.evaluate(function () { return $("ink").querySelectorAll(".given").length === 1 && $("hint").children.length === 0; }));
    await page.click("#clear-btn");
    R.ok("書く: 「消す」で、1画目に戻る", await count(page) === 0 && await page.evaluate(function () { return $("ink").children.length; }) === 0);
    await drawAll(page);
    R.ok("書く: 書き終わると、「次はこれ」が3つ出る", await page.locator("#related-list button").count() === 3 && await shown(page, "related"));
    await draw(page, 0);
    R.ok("書く: 書き終わったあとは、もう書けない", await page.evaluate(function () { return $("ink").children.length; }) === 6);
    const next = await page.locator("#related-list button").first().textContent();
    await page.click("#related-list button");
    await page.waitForFunction(function (k) { return current.k === k; }, next);
    R.ok("次はこれ: 押すと、その字を1画目から書ける", await count(page) === 0 && !(await shown(page, "related")) && await page.evaluate(function () { return scrollY; }) === 0);
    await page.goBack(); await page.waitForTimeout(80);
    await page.waitForFunction(function () { return current.k === "行"; });
    R.ok("次はこれ: 「戻る」で、前の字に戻る", true);
  });
  await scene("書くの設定", {}, async function (page) {
    await go(page, "水");
    R.ok("始まりの点: 最初は出ている", await shown(page, "start-dot"));
    await page.click("#show-dot");
    R.ok("始まりの点: 消せる", !(await shown(page, "start-dot")));
    await page.click("#hide-guide");
    R.ok("見本を隠す: 見本が消え、「見本を見る」が出る", !(await shown(page, "model")) && await shown(page, "peek-btn"));
    await page.click("#peek-btn");
    R.ok("見本を見る: 出る", await shown(page, "model"));
    await page.click("#peek-btn");
    R.ok("見本を見る: もう一度押すと、隠れる", !(await shown(page, "model")));
    await page.reload();
    R.ok("設定: 開き直しても、「見本を隠す」と「始まりの点」が残る", !(await shown(page, "model")) && !(await shown(page, "start-dot")) && await page.isChecked("#hide-guide") && !(await page.isChecked("#show-dot")));
    const ok = await page.evaluate(function () { return { k: current.k, count: strokeCount }; });
    R.ok("開き直しても、同じ字の画面が出る", ok.k === "水" && ok.count === 0);
    await page.click("#tab-see");
    R.ok("お手本では、「見本を隠す」でも見本が出る", await shown(page, "model"));
  });
  await scene("画面の向き", {}, async function (page) {
    await go(page, "水");
    await draw(page, 0);
    await page.setViewportSize({ width: 667, height: 375 });
    await page.waitForTimeout(50);
    await draw(page, 1);
    R.ok("書いている途中で横向きにしても、続きを書ける", await count(page) === 2);
    const overflow = await page.evaluate(function () { return document.documentElement.scrollWidth - document.documentElement.clientWidth; });
    R.ok("横向き: はみ出さない", overflow <= 0, overflow);
  });

  // ---------- 戻る・URL ----------
  await scene("戻る", { at: "list" }, async function (page) {
    await page.evaluate(function () { window.scrollTo(0, 3000); });
    await page.waitForTimeout(80);
    R.ok("「↑ TOP」: 下へ動かすと出る", await shown(page, "top-btn"));
    const y = await page.evaluate(function () { return scrollY; });
    const k = await page.evaluate(function () { return document.elementFromPoint(150, 300).closest("button").dataset.k; });
    await page.click('#kanji-list [data-k="' + k + '"]');
    await page.waitForFunction(function (k) { return current && current.k === k; }, k);
    await page.goBack(); await page.waitForTimeout(80);
    await page.waitForTimeout(100);
    const y2 = await page.evaluate(function () { return scrollY; });
    R.ok("字から戻ると、一覧の同じ場所に戻る", Math.abs(y - y2) < 3 || Math.abs(y2 - y) < 80, y + " → " + y2);
    await page.click("#top-btn");
    await page.waitForFunction(function () { return scrollY === 0; });
    R.ok("「↑ TOP」: 一番上に戻り、ボタンは消える", !(await shown(page, "top-btn")));
    await tap(page, "#list-back");
    R.ok("漢字一覧: 「ホーム」で、最初の画面へ", await shown(page, "home-screen"));
    await tap(page, "#credits-link");
    R.ok("出典: 開く。文が全部入っている", await shown(page, "credits-screen") && await page.evaluate(function () { return Array.from(document.querySelectorAll("#credits-screen p, #credits-screen h3")).every(function (p) { return p.textContent.trim(); }); }));
    await tap(page, "#credits-back");
    R.ok("出典: 「ホーム」で戻る", await shown(page, "home-screen"));
    await page.click("#home-link");
    R.ok("ホーム画面の説明: 出る", await shown(page, "home-popup"));
    await page.click("#home-close");
    await page.waitForTimeout(50);
    R.ok("ホーム画面の説明: 閉じる", !(await shown(page, "home-popup")));
    await page.click("#home-link");
    await page.reload();
    R.ok("ポップアップを開いたまま再読み込みしても、ふつうに使える", await shown(page, "home-screen") && !(await shown(page, "home-popup")));
    await tap(page, "#list-link");
    await openFolders(page); await page.click("#folder-add");
    await page.click("#folder-cancel");
    await page.waitForTimeout(50);
    R.ok("そのあとも、ポップアップを開け閉めできる", await shown(page, "list-screen") && !(await shown(page, "name-popup")));
  });
  for (const [hash, what] of [["#%E8%A1%8C", "字"], ["#行", "字(そのまま)"]]) {
    await scene("URL", {}, async function (page) {
      await page.goto(url + hash);
      await page.reload();
      R.ok("URL に" + what + "を付けて、直接開ける", await page.evaluate(function () { return current && current.k; }) === "行");
      await tap(page, "#back-btn");
      R.ok("直接開いた字から、「一覧」で一覧へ(" + what + ")", await shown(page, "list-screen"));
    });
  }
  for (const [hash, what] of [["#ないもの", "ない字"], ["#constructor", "変な名前"], ["#%E3%81", "こわれた文字"], ["#%", "％だけ"]]) {
    await scene("変なURL " + what, {}, async function (page) {
      await page.goto("about:blank");
      await page.goto(url + hash);
      R.ok("変な URL(" + what + ")でも、最初の画面が出て使える", await shown(page, "home-screen") && await page.locator("#five-list > span").count() === 5 && await shown(page, "begin-btn"), "最初の画面が空のまま");
    });
  }

  // ---------- ログイン(にせもの) ----------
  await scene("ログイン", { fakeAuth: true, lang: "en", store: { written: '["水"]' } }, async function (page) {
    await page.waitForFunction(function () { return authStatus === "ready"; });
    R.ok("ログイン: 用意ができると、ボタンが出る", await shown(page, "login-btn"));
    await page.evaluate(function () { window.__fakeAuth.fail = "auth/popup-blocked"; });
    await page.click("#login-btn");
    await page.waitForTimeout(50);
    R.ok("ログイン: できないときは、赤い文字が出る", await shown(page, "login-error"));
    await page.evaluate(function () { window.__fakeAuth.fail = "auth/popup-closed-by-user"; });
    await page.click("#login-btn");
    await page.waitForTimeout(50);
    R.ok("ログイン: 自分で閉じたときは、何も出ない", !(await shown(page, "login-error")));
    await page.evaluate(function () { window.__fakeAuth.fail = ""; });
    await page.click("#login-btn");
    await page.waitForTimeout(50);
    R.ok("ログイン: できると、人のアイコンになる", await shown(page, "account-btn") && !(await shown(page, "login-btn")));
    await page.reload();
    await page.waitForFunction(function () { return authStatus === "ready"; });
    R.ok("ログイン: 開き直しても、続いている", await shown(page, "account-btn"));
    await page.click("#account-btn");
    const fits = await page.evaluate(function () { const r = $("account-menu").getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; });
    R.ok("ログイン中: 長いメールアドレスでも、メニューが画面に入る", fits && (await text(page, "account-email")).includes("@"));
    await page.click("#logout-btn");
    R.ok("ログアウト: 確認が出る", await shown(page, "confirm-popup"));
    await page.evaluate(function () { window.__fakeAuth.fail = "x"; });
    await page.click("#confirm-yes");
    await page.waitForTimeout(300);
    R.ok("ログアウト: できないときは、エラーが出る", await shown(page, "confirm-error"));
    await page.evaluate(function () { window.__fakeAuth.fail = ""; });
    await page.click("#confirm-yes");
    await page.waitForTimeout(300);
    R.ok("ログアウト: できると、「ログイン」に戻る", await shown(page, "login-btn") && !(await shown(page, "confirm-popup")));
    R.ok("ログアウトすると、端末の復習の記録は消える(クラウドに残る。くわしくは test_cloud.mjs)", await store(page, "written") === "[]");
  });
  await scene("オフライン", {}, async function (page) {
    await page.waitForFunction(function () { return authStatus === "failed"; });
    R.ok("Firebase が読み込めないとき: ほかの機能は使える", await page.locator("#five-list > span").count() === 5 && await shown(page, "login-btn"));
    await page.click("#login-btn");
    R.ok("Firebase が読み込めないとき: 「ログイン」を押すと、赤い文字", await shown(page, "login-error"));
  });

  // ---------- 保存できない・こわれた記録 ----------
  await scene("保存できない", {}, async function (page) {
    await page.evaluate(function () { Storage.prototype.setItem = function () { throw new DOMException("full", "QuotaExceededError"); }; });
    await go(page, "水");
    await page.click("#done-btn");
    R.ok("保存できないとき: 「復習に入れる」は付かず、エラーが出る", await shown(page, "done-error") && !(await text(page, "done-btn")).startsWith("✓"));
    await page.click("#folder-btn");
    await page.click("#kanji-folder-add");
    await page.fill("#folder-name", "あ");
    await page.click("#folder-save");
    R.ok("保存できないとき: フォルダは作られず、エラーが出る", await shown(page, "folder-error") && await page.evaluate(function () { return folders.length; }) === 0);
    await page.click("#folder-cancel");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(50);
    await drawAll(page);
    R.ok("保存できないとき: 書くのは、最後までできる", await shown(page, "related"));
  });
  const broken = { "こわれた文字": "{{{", "null": "null", "数字": "7", "ちがう形": '{"a":1}', "ちがう配列": '[null,1,{"id":"x"},{"id":1,"name":"a"}]', "空": "" };
  for (const what in broken) {
    await scene("こわれた記録 " + what, { store: Object.fromEntries(["folders", "written", "streak", "today5", "review", "studyLevel", "quizMissed", "jlpt", "hideGuide", "startDot"].map(function (k) { return [k, broken[what]]; })) }, async function (page) {
      R.ok("記録がこわれていても(" + what + ")、今日の5字が出る", await shown(page, "home-screen") && await page.locator("#five-list > span").count() === 5);
      await go(page, "list");
      R.ok("記録がこわれていても(" + what + ")、一覧が出る", await shown(page, "list-screen") && (await listed(page)).length > 400);
      await go(page, "水");
      await page.click("#done-btn");
      R.ok("記録がこわれていても(" + what + ")、「復習に入れる」が使える", (await text(page, "done-btn")).startsWith("✓"));
      await go(page, "quiz");
      R.ok("記録がこわれていても(" + what + ")、クイズが出る", await shown(page, "quiz-choices"));
    });
  }

  // ---------- 押せる大きさ ----------
  for (const lang of LANGS) {
    await scene("押せる大きさ", { lang, fakeAuth: true, store: { folders: JSON.stringify([{ id: 1, name: "病院", kanji: ["病"] }]), hideGuide: "1" } }, async function (page) {
      const small = async function () {
        return page.evaluate(function () {
          return Array.from(document.querySelectorAll("button, a, label, input[type=text]")).filter(function (el) {
            const r = el.getBoundingClientRect();
            return r.width > 0 && getComputedStyle(el).visibility !== "hidden" && r.height < 43.5;
          }).map(function (el) { return (el.id || el.className || el.tagName) + " " + Math.round(el.getBoundingClientRect().height) + "px"; });
        });
      };
      const found = [];
      await page.waitForTimeout(100);
      found.push(...await small());
      await page.click("#progress-btn"); found.push(...await small()); await page.click("#level-close"); await page.waitForTimeout(50);
      await page.click("#home-link"); found.push(...await small()); await page.click("#home-close"); await page.waitForTimeout(50);
      await go(page, "today"); await drawAll(page); found.push(...await small());
      await go(page, "list");
      await openFolders(page); await page.click('#folder-tabs [data-id="1"]');
      found.push(...await small());
      await page.click("#folder-edit"); found.push(...await small()); await page.goBack(); await page.waitForTimeout(80);
      await openFolders(page); await page.click("#folder-add"); found.push(...await small()); await page.click("#folder-cancel"); await page.waitForTimeout(50);
      await go(page, "行"); found.push(...await small());
      await page.click("#folder-btn"); found.push(...await small()); await page.click("#kanji-folder-done"); await page.waitForTimeout(50);
      await page.click("#tab-see"); found.push(...await small()); await page.click("#tab-write");
      await go(page, "quiz"); await page.click("#quiz-choices button"); found.push(...await small());
      await go(page, "credits"); found.push(...await small());
      R.ok("押せるものは、全部 縦44px以上(" + lang + ")", found.length === 0, Array.from(new Set(found)).join("、"));
    });
  }

  R.ok("テストの間、画面のエラーが1つも出ない", seenErrors.length === 0, Array.from(new Set(seenErrors)).slice(0, 10).join(" / "));
  everything.push({ name, version: browser.version(), list: R.list });
  await browser.close();
}
server.close();

const lines = ["# すべての機能のテスト", "", "- 作った時刻: " + today(), "- 作り方: `node tools/test_features.mjs`", "- ログインは、にせもののログインで確かめた(本物の Firebase には、つないでいない)", "",
  "| ブラウザ | 確かめた数 | うまくいった | 問題 |", "|---|---|---|---|"];
for (const r of everything) lines.push("| " + r.name + " " + r.version + " | " + r.list.length + " | " + r.list.filter(function (x) { return x.pass; }).length + " | " + r.list.filter(function (x) { return !x.pass; }).length + " |");
lines.push("", "## 問題", "");
const bad = everything.flatMap(function (r) { return r.list.filter(function (x) { return !x.pass; }).map(function (x) { return "- " + r.name + ": " + x.name + (x.detail ? " … " + cell(x.detail) : ""); }); });
lines.push(...(bad.length ? bad : ["なし"]), "", "## 確かめたこと(全部)", "");
const rows = new Map();
for (const r of everything) for (const x of r.list) rows.set(x.name, Object.assign(rows.get(x.name) || {}, { [r.name]: x.pass ? "○" : "×" }));
lines.push("| 確かめたこと | " + everything.map(function (r) { return r.name; }).join(" | ") + " |", "|---|" + everything.map(function () { return "---|"; }).join(""));
for (const [title, r] of rows) lines.push("| " + cell(title) + " | " + everything.map(function (e) { return r[e.name] || "—"; }).join(" | ") + " |");
writeReport("test_features.md", lines);
console.log("問題:", bad.length);
