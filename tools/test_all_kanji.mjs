// すべての字の画面を、3つの言語と、幅375px・1280px で開いて確かめる(用意と動かし方は tools/test_lib.mjs)
//
// 確かめること:
//   1. 「undefined」「null」「NaN」や、空の欄、[ ] や { | } の残りがない
//   2. エラーが出ない
//   3. 文字がはみ出さない: ページが横に動かない、どの文字も画面の中に入っている、「…」や枠で切れていない、
//      ふりがなどうしが重ならない、隣のボタンと文字が重ならない
//   4. 画数: 書き順の線の数(STROKES)、一覧の「◯画」、画面の見本の線の数が、辞書(KANJIDIC2)と同じ。
//      線の形が、もとの KanjiVG と同じ(どちらも tools/data/ にあるときだけ)
//   5. PC の幅では、例の言葉にマウスを置いて、意味に変わったときも、はみ出さない
// 結果は tools/reports/test_all_kanji.md
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { playwright, startServer, openPage, today, cell, writeReport, ROOT } from "./test_lib.mjs";

// 画面の中で動かす: 今の字の画面の、まずいところを集める
function inspect() {
  const found = [];
  const screen = document.getElementById("kanji-screen");
  const seen = function (el) { return el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden"; };
  const text = screen.innerText;
  if (/undefined|\bnull\b|NaN|\[object/.test(text)) found.push("undefined など: " + text.match(/.{0,10}(undefined|null|NaN|\[object).{0,10}/)[0]);
  if (/[\[\]{}|]/.test(text)) found.push("記号の残り: " + text.match(/.{0,8}[\[\]{}|].{0,8}/)[0]);
  screen.querySelectorAll(".yomi, .words, .word, .forms, .tr, .alt, .sentence, .ja, #meaning, #reading, #level-badge, ruby, rt, b, button, h2, .yomi-row").forEach(function (el) {
    if (!seen(el) || el.matches(".speak")) return;
    const copy = el.cloneNode(true);
    copy.querySelectorAll(".tag").forEach(function (t) { t.remove(); });
    if (!copy.textContent.trim()) found.push("空の欄: " + (el.id || el.className || el.tagName));
  });
  const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (wide > 0) found.push("ページが横に" + wide + "px はみ出す");
  const box = screen.getBoundingClientRect();
  const walker = document.createTreeWalker(screen, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent.trim() || !seen(node.parentElement)) continue;
    range.selectNodeContents(node);
    for (const r of range.getClientRects()) {
      if (r.left < box.left - 0.5 || r.right > box.right + 0.5) { found.push("文字が画面の外: " + node.textContent.trim().slice(0, 20)); break; }
    }
  }
  screen.querySelectorAll("*").forEach(function (el) {
    if (!seen(el) || getComputedStyle(el).overflowX === "visible") return;
    if (el.scrollWidth > el.clientWidth + 1) found.push("切れている: " + (el.id || el.className) + " " + el.textContent.slice(0, 20));
  });
  // ふりがなどうし・同じ行の文字の重なり
  const rts = Array.from(screen.querySelectorAll("rt")).filter(seen).map(function (el) { const r = el.getBoundingClientRect(); return { r, t: el.textContent }; });
  for (let i = 0; i + 1 < rts.length; i++) {
    const a = rts[i], b = rts[i + 1];
    const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if (x > 1 && y > 1) found.push("ふりがなの重なり: " + a.t + " と " + b.t);
  }
  const over = function (a, b) {
    const p = a.getBoundingClientRect(), q = b.getBoundingClientRect();
    return Math.min(p.right, q.right) - Math.max(p.left, q.left) > 1 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 1;
  };
  range.selectNodeContents(document.querySelector(".head-text"));
  if (over({ getBoundingClientRect: function () { return range.getBoundingClientRect(); } }, document.getElementById("done-btn"))) found.push("意味や読みが「復習に入れる」と重なる");
  if (over(document.getElementById("back-btn"), document.getElementById("folder-btn"))) found.push("「一覧」と「フォルダに追加」が重なる");
  // 行の中で、録音のボタンと言葉が重ならないか
  screen.querySelectorAll(".word").forEach(function (w) {
    const jp = w.querySelector(".jp") || w.querySelector("ruby"), speak = w.querySelector(".speak svg");  // 見える絵とくらべる(まわりの透明な所は、押せる広さのため)
    if (jp && speak && seen(speak) && over(jp, speak)) found.push("言葉とボタンが重なる: " + w.textContent.slice(0, 15));
  });
  return { found: Array.from(new Set(found)), strokes: document.getElementById("model").children.length };
}

const { server, url } = await startServer();
const NAME = process.argv[2] || "chromium";  // webkit を付けて動かすと、iPhone の Safari に近いブラウザで見る
const browser = await playwright[NAME].launch();
const problems = [];
let screens = 0;
const LANGS = ["ja", "en", "es"], WIDTHS = [[375, 667], [1280, 800]];
let data = null;

await Promise.all(LANGS.flatMap(function (lang) {
  return WIDTHS.map(async function ([width, height]) {
    const { context, page, errors } = await openPage(browser, url, { width, height, lang, at: "list" });
    const all = await page.evaluate(function () {
      return KANJI.map(function (x) { return { k: x.k, count: STROKES[x.k].length, d: STROKES[x.k] }; });
    });
    data = data || all;
    // どの字も「練習中」にしておく(「✓ 復習に入れる」と「あと2回 ・ 次の復習は…」が出て、いちばん文字が多いとき)
    await page.evaluate(function () { saveRecord("review", KANJI.map(function (x) { return { k: x.k, next: dayKey(1), step: 0, last: null }; })); saveRecord("written", KANJI.map(function (x) { return x.k; })); });
    await page.reload();
    // 一覧の画数と、一覧の文字のはみ出し
    const list = await page.evaluate(function () {
      const bad = [];
      document.querySelectorAll("#kanji-list button").forEach(function (b) {
        const y = b.querySelector(".y").getBoundingClientRect(), n = b.querySelector(".n").getBoundingClientRect(), box = b.getBoundingClientRect();
        if (y.right > n.left || n.right > box.right) bad.push(b.dataset.k);
      });
      return { bad, wide: document.documentElement.scrollWidth - document.documentElement.clientWidth,
               counts: Object.fromEntries(Array.from(document.querySelectorAll("#kanji-list button")).map(function (b) { return [b.dataset.k, parseInt(b.querySelector(".n").textContent, 10)]; })) };
    });
    if (list.bad.length) problems.push(["一覧", lang, width, "読みと画数が重なる: " + list.bad.join("")]);
    if (list.wide > 0) problems.push(["一覧", lang, width, "横に" + list.wide + "px はみ出す"]);
    for (const x of all) {
      const before = errors.length;
      if (NAME === "webkit" && all.indexOf(x) % 75 === 74) await page.waitForTimeout(11000);  // WebKit は、10秒くらいに200回より多く履歴を変えると、変えるのを止める。1つの画面で2回変えるので、100画面まで(人の速さでは起きない)
      await page.evaluate(function (k) { location.hash = encodeURIComponent(k); }, x.k);
      await page.waitForFunction(function (k) { return current && current.k === k && !document.getElementById("kanji-screen").classList.contains("hidden"); }, x.k);
      const r = await page.evaluate(inspect);
      screens++;
      for (const f of r.found) problems.push([x.k, lang, width, f]);
      if (r.strokes !== x.count) problems.push([x.k, lang, width, "見本の線が " + r.strokes + " 本(データは " + x.count + ")"]);
      if (list.counts[x.k] !== x.count) problems.push([x.k, lang, width, "一覧の画数が " + list.counts[x.k]]);
      if (width >= 1024) {  // 例の言葉を、意味に切り替えた状態にして、もう一度
        const swap = await page.evaluate(function () {
          const bad = [], box = document.getElementById("kanji-screen").getBoundingClientRect();
          document.querySelectorAll(".word .alt").forEach(function (alt) {
            const r = alt.getBoundingClientRect(), speak = alt.closest(".word").querySelector(".speak");
            if (r.right > box.right + 0.5 || alt.scrollWidth > alt.clientWidth + 1) bad.push("意味がはみ出す: " + alt.textContent);
            if (speak && r.right > speak.getBoundingClientRect().left + 0.5) bad.push("意味とボタンが重なる: " + alt.textContent);
          });
          return bad;
        });
        for (const f of swap) problems.push([x.k, lang, width, f]);
      }
      for (const e of errors.slice(before)) problems.push([x.k, lang, width, e]);
    }
    await context.close();
    console.log(lang, width, "終わり");
  });
}));
await browser.close();
server.close();

// 画数と線の形を、もとのデータとくらべる
const strokeNotes = [];
let dictionary = 0, shapes = 0;
const kd = path.join(ROOT, "tools/data/kanjidic2.xml.gz");
if (fs.existsSync(kd)) {
  const xml = zlib.gunzipSync(fs.readFileSync(kd)).toString("utf8");
  const counts = {};
  for (const m of xml.matchAll(/<literal>(.+?)<\/literal>[\s\S]*?<stroke_count>(\d+)<\/stroke_count>/g)) counts[m[1]] = Number(m[2]);
  for (const x of data) {
    dictionary++;
    if (counts[x.k] !== x.count) strokeNotes.push(x.k + ": アプリ " + x.count + "画 / KANJIDIC2 " + counts[x.k] + "画");
  }
}
for (const x of data) {
  const file = path.join(ROOT, "tools/data/kanjivg", x.k.codePointAt(0).toString(16).padStart(5, "0") + ".svg");
  if (!fs.existsSync(file)) continue;
  shapes++;
  const ds = Array.from(fs.readFileSync(file, "utf8").matchAll(/<path [^>]*?\sd="([^"]+)"/g), function (m) { return m[1]; });
  if (JSON.stringify(ds) !== JSON.stringify(x.d)) strokeNotes.push(x.k + ": 線の形が KanjiVG と違う");
}

const lines = [
  "# すべての字の画面のテスト", "",
  "- 作った時刻: " + today(),
  "- 作り方: `node tools/test_all_kanji.mjs" + (NAME === "chromium" ? "" : " " + NAME) + "`(ブラウザ: " + NAME + ")",
  "- 見た画面: " + data.length + " 字 × 3つの言語 × 幅2つ(375px・1280px)= " + screens + " 画面", "",
  "| 確かめたこと | 問題の数 |", "|---|---|",
  "| undefined・空の欄・エラー・はみ出し・重なり | " + problems.length + " |",
  "| 画数が辞書(KANJIDIC2)と違う字、線の形が KanjiVG と違う字(くらべた字: " + dictionary + "・" + shapes + ") | " + strokeNotes.length + " |", "",
  "## 見つかったこと", "",
];
if (!problems.length && !strokeNotes.length) lines.push("なし");
const grouped = new Map();
for (const [k, lang, width, text] of problems) {
  const key = k + "\t" + text;
  grouped.set(key, (grouped.get(key) || []).concat(lang + "/" + width));
}
if (grouped.size) lines.push("| 字 | 内容 | 言語/幅 |", "|---|---|---|");
for (const [key, where] of grouped) lines.push("| " + key.split("\t").map(cell).join(" | ") + " | " + where.join("、") + " |");
if (strokeNotes.length) lines.push("", ...strokeNotes.map(function (s) { return "- " + s; }));
writeReport(NAME === "chromium" ? "test_all_kanji.md" : "test_all_kanji_" + NAME + ".md", lines);
console.log("問題", problems.length, "画数", strokeNotes.length);
