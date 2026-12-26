// いろいろな幅の画面で、主な画面を見るテスト(用意と動かし方は tools/test_lib.mjs)
//
// 幅 320・390・430・768・1024・1920px × 3つの言語で、主な画面を開いて確かめる:
//   はみ出し、文字が切れていないか、文字とボタンの重なり、押せる大きさ(縦44px)、エラー
// 画面の写真は、SHOTS=フォルダ を付けて動かすと、そのフォルダに残る(リポジトリには入れない)。結果は tools/reports/test_widths.md
import fs from "node:fs";
import path from "node:path";
import { playwright, startServer, openPage, today, cell, writeReport, openFolders } from "./test_lib.mjs";

const WIDTHS = [[320, 568], [390, 844], [430, 932], [768, 1024], [1024, 768], [1920, 1080]];
const { server, url } = await startServer();
const problems = [];
let views = 0;

// 画面の中で動かす: 今出ている画面の、まずいところ
function inspect() {
  const found = [];
  const seen = function (el) { return el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden" && Number(getComputedStyle(el).opacity) > 0; };
  const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (wide > 0) found.push("ページが横に" + wide + "px はみ出す");
  if (/undefined|NaN|\[object/.test(document.body.innerText)) found.push("undefined などの文字");
  const scrollable = function (el) { return el.closest(".folder-tabs, .level-tabs"); };  // 横にスクロールする所は、はみ出してよい
  const range = document.createRange();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!n.textContent.trim() || !seen(el) || el.closest("script, style") || scrollable(el)) continue;
    const box = el.getBoundingClientRect();
    if (getComputedStyle(el).textOverflow === "ellipsis" && box.left >= 0 && box.right <= innerWidth) continue;  // 長いメールアドレスなどは、わざと「…」で切っている
    range.selectNodeContents(n);
    for (const r of range.getClientRects()) if (r.left < -0.5 || r.right > innerWidth + 0.5) { found.push("画面の外の文字: " + n.textContent.trim().slice(0, 20)); break; }
  }
  document.querySelectorAll("button, a, label, .card, .menu").forEach(function (el) {
    if (!seen(el)) return;
    const r = el.getBoundingClientRect();
    if (el.matches("button, a, label") && r.height < 43.5) found.push("小さい: " + (el.id || el.textContent.trim().slice(0, 15)) + " " + Math.round(r.height) + "px");
    if (!scrollable(el) && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== "inline") found.push((getComputedStyle(el).textOverflow === "ellipsis" ? "「…」で切れる: " : "枠からはみ出す: ") + (el.id || el.textContent.trim().slice(0, 20)));
  });
  // 同じ行のボタンや文字の重なり
  const items = Array.from(document.querySelectorAll("button, .streak, #streak, .lang-switch, .head-text > div, .folder-info-name, .folder-info-count")).filter(function (el) { return seen(el) && !scrollable(el) && !el.matches("#top-btn, #about-next"); });  // この2つは、画面に固定したボタン
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length && j < i + 12; j++) {
    const a = items[i], b = items[j];
    if (a.contains(b) || b.contains(a) || a.closest(".popup") !== b.closest(".popup") || a.closest(".menu") !== b.closest(".menu")) continue;
    const p = a.getBoundingClientRect(), q = b.getBoundingClientRect();
    if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 2 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 2) found.push("重なる: " + (a.id || a.textContent.slice(0, 10)) + " と " + (b.id || b.textContent.slice(0, 10)));
  }
  return Array.from(new Set(found));
}

const browser = await playwright.chromium.launch();
const LONG = "とてもながいなまえのフォルダでございます";  // 20文字
await Promise.all(WIDTHS.map(async function ([width, height]) {
  for (const lang of ["ja", "en", "es"]) {
    const store = { folders: JSON.stringify([{ id: 1, name: LONG, kanji: ["病", "院", "薬"] }, { id: 2, name: "旅行", kanji: [] }, { id: 3, name: "x".repeat(20), kanji: ["行"] }]), written: '["行","食"]', hideGuide: "1" };
    const { context, page, errors } = await openPage(browser, url, { width, height, lang, store, fakeAuth: true });
    await page.evaluate(function () { const d = dayKey(0); localStorage.setItem("streak", JSON.stringify({ day: d, count: 128 })); });
    await page.reload();
    await page.waitForFunction(function () { return authStatus === "ready"; });
    const see = async function (name) {
      await page.waitForTimeout(120);
      views++;
      for (const f of await page.evaluate(inspect)) problems.push([name, width, lang, f]);
      if (process.env.SHOTS) { fs.mkdirSync(process.env.SHOTS, { recursive: true }); await page.screenshot({ path: path.join(process.env.SHOTS, name + "_" + width + "_" + lang + ".png") }); }
    };
    const go = async function (h) { await page.evaluate(function (h) { location.hash = h && encodeURIComponent(h); }, h); await page.waitForTimeout(80); };
    await see("01最初の画面");
    await page.click("#progress-btn"); await see("01学ぶレベル"); await page.click("#level-close"); await page.waitForTimeout(60);
    await page.click("#home-link"); await see("09ホーム画面の説明"); await page.click("#home-close"); await page.waitForTimeout(60);
    await page.click("#login-btn"); await see("02ログイン中");
    await page.click("#account-btn"); await see("03ログインのメニュー");
    await page.click("#logout-btn"); await page.evaluate(function () { showError("confirm-error", "logoutUnsent"); }); await see("03ログアウトの確認"); await page.click("#confirm-no"); await page.waitForTimeout(60);
    await page.evaluate(function () { localStorage.removeItem("cloud"); cloudFailed = true; renderAccount(); openLayer("account"); showAccountMenu(true); }); await see("03送れていないメニュー"); await page.goBack(); await page.waitForTimeout(60);
    // 今日の5字: 復習(「行」「食」)と新しい字。復習の日は、今日にしておく
    await page.evaluate(function () { for (const k of written) reviews.set(k, { next: dayKey(0), step: 0, last: null }); saveRecord("review", reviewList()); today5 = null; }); await go("today");
    const write = async function (lit) { await page.evaluate(function (lit) { if (lit) showHint(); while (strokeCount < STROKES[current.k].length) nextStroke(); }, lit); };
    const about = async function (name) { await page.waitForSelector("#lesson-about:not(.hidden)"); await see(name); await page.click("#about-next"); };
    await see("20復習"); await write(false); await see("20復習できた"); await about("24説明できた"); await write(true); await see("20復習もう一度"); await page.click("#lesson-next"); await write(false); await about("24説明もう一度");
    await see("21新しい字");
    for (let i = 0; i < 3; i++) { await write(false); await page.click("#lesson-next"); await write(false); await about("24説明新しい字" + (i + 1)); }
    await see("22今日はここまで"); await go(""); await see("23終わったあとの最初の画面"); await go("list"); await see("04一覧");
    await openFolders(page); await page.click('#folder-tabs [data-id="1"]'); await see("04フォルダ");
    await page.click("#folder-edit"); await see("05フォルダのメニュー");
    await page.click('#folder-menu [data-action="delete"]'); await see("06消す確認"); await page.click("#confirm-no"); await page.waitForTimeout(60);
    await page.click("#folder-edit"); await page.click('#folder-menu [data-action="add"]'); await page.check("#pick-list input"); await see("07字を選ぶ"); await page.click("#pick-close"); await page.waitForTimeout(60);
    await openFolders(page); await page.click("#folder-add"); await page.fill("#folder-name", "あ".repeat(21)); await see("08名前の入力"); await page.click("#folder-cancel"); await page.waitForTimeout(60);
    await openFolders(page); await page.click('#folder-tabs [data-id=""]');
    await page.evaluate(function () { window.scrollTo(0, 5000); }); await see("10一覧の下のほう");
    for (const k of ["行", "生", "上", "議", "重"]) { if (await page.evaluate(function (k) { return KANJI.some(function (x) { return x.k === k; }); }, k)) { await go(k); await see("11字_" + k); } }
    await page.click("#folder-btn"); await see("12フォルダに追加"); await page.keyboard.press("Escape"); await page.waitForTimeout(60);
    await page.click("#tab-see"); await see("13お手本");
    await page.click("#tab-write");
    await page.evaluate(function () { while (strokeCount < STROKES[current.k].length) nextStroke(); $("related").scrollIntoView({ block: "end" }); }); await see("14次はこれ");
    await go("quiz"); await see("15クイズ");
    await page.locator("#quiz-choices button").first().click(); await see("16クイズの答え");
    await page.click("#quiz-next"); await see("17クイズ2");
    for (let i = 0; i < 4; i++) { await page.locator("#quiz-choices button").first().click(); await page.click("#quiz-next"); }
    await see("18クイズの結果");
    await go("credits"); await see("19出典");
    for (const e of errors) problems.push(["エラー", width, lang, e]);
    await context.close();
  }
  console.log(width, "終わり");
}));
await browser.close();
server.close();

const lines = ["# いろいろな幅の画面のテスト", "", "- 作った時刻: " + today(), "- 作り方: `node tools/test_widths.mjs`", "- 幅: " + WIDTHS.map(function (w) { return w[0]; }).join("・") + "px × 3つの言語。見た画面: " + views, "",
  "## 見つかったこと", ""];
const grouped = new Map();
for (const [name, width, lang, text] of problems) { const key = name + "\t" + text; grouped.set(key, (grouped.get(key) || []).concat(width + "/" + lang)); }
if (grouped.size) { lines.push("| 画面 | 内容 | 幅/言語 |", "|---|---|---|"); for (const [key, where] of grouped) lines.push("| " + key.split("\t").map(cell).join(" | ") + " | " + where.join("、") + " |"); }
else lines.push("なし");
writeReport("test_widths.md", lines);
console.log("問題", grouped.size);
