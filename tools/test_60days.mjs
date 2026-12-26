// 「今日の5字」と復習を、5人の使い方で60日ぶん確かめるテスト(用意と動かし方は tools/test_lib.mjs)
//
//   node tools/test_60days.mjs              5人を Chromium で、①を WebKit でも
//   node tools/test_60days.mjs chromium 2   ②だけを Chromium で(結果のファイルは書かない)
//
// 5人:
//   ① 毎日全部できる人   ② よく間違える人   ③ 3日おきに使う人   ④ 途中で閉じる人   ⑤ 20日休んで戻る人
// 端末の時計を1日ずつ進めて、画を全部マウスで書く(年をまたぐように、2026-11-20 から)。
//
// アプリの計算は信じないで、決まり(CLAUDE.md の「今日の5字」と「漢字の状態」)だけから、tools/test_rule.mjs の Rule で別に計算した「正しい答え」と、毎日くらべる:
//   1. その日の5字が正しい。1日の中で何回開き直しても変わらない。復習は1日4字まで
//   2. 書き終わるたびに、保存した復習の記録(次の日・何回目か・最後の日)が正しい。1・3・7・30日後、「もう一度」は1日後
//   3. 「まだ → 練習中 → 書ける」、「あと◯回」、次の復習の日の文が正しい(説明の画面と、漢字の画面)
//   4. 最初の画面・終わりの画面・漢字一覧の数が、全部合っている。「明日の復習」の数が、次の日にほんとうに出る数と同じ
//   5. 復習の字は、書き終わるまで、画面のどこにも(文字・タブの名前・読み上げ用の文字・見本の線)答えが出ない
//   6. 連続記録が正しい。エラーが出ない
// 乱数の種は決めてあるので、何回動かしても同じ。結果は tools/reports/test_60days.md
import { randomFrom, Rule } from "./test_rule.mjs";
import { playwright, startServer, openPage, drawByMouse, makeResults, today, cell, writeReport } from "./test_lib.mjs";

const FIRST = [2026, 11, 20], DAYS = Number(process.env.DAYS || 60);  // DAYS=16 のように付けると、短い日数で試せる
const DAY = function (n) { const d = new Date(Date.UTC(FIRST[0], FIRST[1] - 1, FIRST[2] + n)); return d.toISOString().slice(0, 10); };
const J = JSON.stringify;

// ---------- 画面の中で動かすもの ----------
// 今、画面で見えるもの・聞こえるものを全部集める: 文字、入力欄、読み上げ用の文字、タブの名前。見本の線が出ているかも
function lookAll() {
  const seen = function (el) { return el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden"; };
  const parts = [document.body.innerText];
  for (const el of document.body.querySelectorAll("*")) {
    if (!seen(el)) continue;
    for (const name of ["aria-label", "title", "alt", "placeholder", "value"]) if (el.getAttribute(name)) parts.push(el.getAttribute(name));
    for (const pseudo of ["::before", "::after"]) { const c = getComputedStyle(el, pseudo).content; if (c && c !== "none" && c !== "normal") parts.push(c); }
  }
  const model = $("model").getClientRects().length > 0 && $("model").style.display !== "none" && $("model").children.length > 0 && isShown("lesson-screen") && !$("lesson-write").classList.contains("hidden");
  const dot = seen($("start-dot"));
  return { text: parts.join("\n"), title: document.title, url: decodeURIComponent(location.href), model, dot };
}
function readHome() {
  return { five: $("five-list").innerText.replace(/\s/g, ""), can: $("can-link").textContent, progress: $("progress").textContent,
           streak: isShown("streak") ? $("streak").textContent : "", shown: isShown("home-screen") };
}
function readList() {
  const states = {};
  document.querySelectorAll("#kanji-list button").forEach(function (b) { states[b.dataset.k] = b.className.replace("state-", ""); });
  return { counts: Array.from(document.querySelectorAll("#state-tabs .count")).map(function (x) { return Number(x.textContent); }), states };
}

const PEOPLE = [
  { id: 1, name: "① 毎日全部できる人", lang: "ja", comes: function () { return true; }, good: 1 },
  { id: 2, name: "② よく間違える人", lang: "en", comes: function () { return true; }, good: 0.55 },
  { id: 3, name: "③ 3日おきに使う人", lang: "es", comes: function (d) { return d % 3 === 0; }, good: 0.9 },
  { id: 4, name: "④ 途中で閉じる人", lang: "ja", comes: function () { return true; }, good: 0.8, closes: true },
  { id: 5, name: "⑤ 20日休んで戻る人", lang: "en", comes: function (d) { return d < 15 || d >= 35; }, good: 0.9, more: function (d) { return d === 40 || d === 50; } },
];

async function live(browser, url, who, R) {
  const random = randomFrom(20261227 + who.id);
  const bad = {};  // 確かめること → まちがいの一覧
  const done = {};  // 確かめること → 回数
  const check = function (what, pass, detail) {
    done[what] = (done[what] || 0) + 1;
    if (!pass) (bad[what] = bad[what] || []).push(detail);
  };
  const stat = { visits: 0, wrote: 0, reviews: 0, again: 0, closed: 0, maxReviews: 0, gaps: {}, late: 0, hints: new Set(), said: 0, saidRight: 0, saidEarly: 0, saidLate: 0 };
  const box = await openPage(browser, url, { lang: who.lang, clock: [...FIRST, 6, 0] });
  const page = box.page;
  page.setDefaultTimeout(8000);
  const { all, UI } = await page.evaluate(function () { return { all: KANJI.map(function (x) { return { k: x.k, jlpt: x.jlpt, strokes: STROKES[x.k].length }; }), UI }; });
  const t = UI[who.lang];
  const fill = function (text, values) { return text.replace(/\{(\w+)\}/g, function (x, key) { return values[key]; }); };
  const rule = new Rule(all);
  const N5 = all.filter(function (x) { return x.jlpt === 5; });
  const promised = {};  // 字 → 「次の復習は◯◯」と言った日
  let expectReviews = null;  // きのうの終わりの画面の「明日の復習」

  const open = async function (day, hour, minute = 0) {
    const [y, m, d] = DAY(day).split("-").map(Number);
    await page.evaluate(function (a) { __setClock(...a); }, [y, m, d, hour, minute]);
    await page.goto("about:blank");
    await page.goto(url);
  };
  const begin = async function () { await page.click("#begin-btn"); await page.waitForSelector("#lesson-screen:not(.hidden)"); };
  const when = function (days) { return days === 1 ? t.tomorrowWord : fill(t.inDays, { n: days }); };
  const date = function (day) { const [y, m, d] = DAY(day).split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString(who.lang, { month: "long", day: "numeric" }); };

  try { for (let day = 0; day < DAYS; day++) {
    if (!who.comes(day)) { expectReviews = null; continue; }
    stat.visits++;
    const tag = DAY(day) + "(" + day + "日目) ";
    let five = rule.pick(day), did = [], reviewed = 0;  // did: 今日、書き終わった字
    let again = "";  // 見本が光って、まだ見本ありで書いていない字
    const canBefore = rule.count("can");
    const startCan = five.review.filter(function (k) { return rule.state(k) === "can"; });
    if (expectReviews !== null) check("「明日の復習: ◯字」が、次の日にほんとうに出る数と同じ", expectReviews === five.review.length, tag + expectReviews + " と言って " + five.review.length);
    expectReviews = null;

    const left = function () { return five.kanji.filter(function (k) { return !did.includes(k) && k !== again; }).map(function (k) { return [k, five.review.includes(k)]; }); };
    // 最初の画面: 5字、書ける漢字の数、N5 の数、連続記録
    const checkHome = async function (what) {
      const h = await page.evaluate(readHome);
      const want = five.kanji.map(function (k) { return did.includes(k) ? k + "✓" : five.review.includes(k) ? "?" : k; }).join("");
      check("最初の画面の5字が正しい(開き直しても同じ。復習は「?」、書き終わった字は✓)", h.shown && h.five === want, tag + what + ": " + h.five + " / 正しいのは " + want);
      check("最初の画面の「書ける漢字 ◯字」が正しい", h.can === fill(t.canCount, { n: rule.count("can") }), tag + h.can + " / " + rule.count("can"));
      const n5 = N5.filter(function (x) { return rule.state(x.k) === "can"; }).length;
      check("最初の画面の「N5 ◯/79字」が正しい", h.progress === fill(t.progress, { level: "N5", n: n5, total: N5.length }), tag + h.progress + " / " + n5);
      const alive = rule.streak && rule.streak.count >= 2 && rule.streak.day >= day - 1;
      check("連続記録が正しい", h.streak === (alive ? fill(t.streak, { n: rule.streak.count }) : ""), tag + h.streak + " / " + J(rule.streak));
    };
    const checkSaved = async function (what) {
      const saved = await page.evaluate(function () { return { review: JSON.parse(localStorage.getItem("review") || "[]"), written: JSON.parse(localStorage.getItem("written") || "[]") }; });
      const want = rule.cards.map(function (c) { return { k: c.k, next: DAY(c.next), step: c.step, last: DAY(c.last) }; });
      check("保存した復習の記録(1・3・7・30日後、「もう一度」は1日後)が正しい", J(saved.review) === J(want), tag + what + ": " + J(saved.review.filter(function (r, i) { return J(r) !== J(want[i]); }).slice(0, 3)) + " / 正しいのは " + J(want.filter(function (r, i) { return J(r) !== J(saved.review[i]); }).slice(0, 3)));
      check("「復習に入っている字」と、復習の日がある字が、いつも同じ", J(saved.written.slice().sort()) === J(want.map(function (r) { return r.k; }).sort()), tag + what);
    };
    // 復習を書き終わる前に、答えが見えないか
    const checkSecret = async function (k, what) {
      const s = await page.evaluate(lookAll);
      check("復習の字は、書き終わるまで、画面に答えが出ない(文字・読み上げ・見本・点)", !s.text.includes(k) && !s.model && !s.dot, tag + k + " " + what + (s.model ? " 見本が出ている" : "") + (s.dot ? " 始まりの点が出ている" : "") + " " + (s.text.match(new RegExp(".{0,8}" + k + ".{0,8}")) || [""])[0]);
      check("復習の字は、URL にも出ない", !s.url.includes(k), tag + k + " " + s.url);
      if (s.title.includes(k)) stat.hints.add("タブの名前「" + s.title + "」に「" + k + "」");
    };
    // これから復習する字が、ほかの字の画面(説明や例の言葉)に出ていないか。まちがいとは言えないので、数だけ
    const noteEarly = async function (k, what) {
      const s = await page.evaluate(lookAll);
      for (const r of five.review) if (r !== k && !did.includes(r) && r !== again && s.text.includes(r)) stat.hints.add(what + "「" + k + "」の画面に、このあと復習する「" + r + "」");
    };

    await open(day, 7 + Math.floor(random() * 5), Math.floor(random() * 60));
    await checkHome("朝");
    const s0 = await page.innerText("#five-list");  // ボタンの文字(「漢字一覧」など)は、答えではないので見ない
    for (const k of five.review) check("最初の画面の5字に、復習の答えが出ない", !s0.includes(k), tag + k);
    stat.maxReviews = Math.max(stat.maxReviews, five.review.length);
    check("復習は1日4字まで", five.review.length <= 4 && (await page.evaluate(function () { return today5.review.length; })) <= 4, tag);

    const rounds = who.more && who.more(day) ? 2 : 1;
    let quit = false;
    for (let round = 0; round < rounds && !quit; round++) {
      if (round > 0) {  // もう5字やる
        await page.click("#lesson-more");
        five = rule.pick(day, reviewed); did = [];
        check("「もう5字やる」の5字が正しい。復習は、1日の合計で4字まで", J(await page.evaluate(function () { return today5.kanji; })) === J(five.kanji) && reviewed + five.review.length <= 4, tag + J(five));
      } else await begin();

      while (did.length < five.kanji.length && !quit) {
        const k = again || five.kanji.find(function (x) { return !did.includes(x); }), review = five.review.includes(k);
        const closeAt = who.closes && random() < 0.35 ? Math.floor(random() * 6) : -1;  // この字のどこで閉じるか
        const close = async function (at) {
          if (closeAt !== at) return false;
          stat.closed++;
          if (random() < 0.45) { quit = true; return true; }         // その日は、もう開かない
          await open(day, 13 + Math.floor(random() * 10), Math.floor(random() * 60));  // 同じ日に、もう一度開く
          await checkHome("途中で閉じて、開き直したあと");
          await begin();
          return true;
        };
        // 今の1回を書く。miss なら、1つの画を3回まちがえて、見本を光らせる。half なら、半分まで
        const write = async function (miss, half) {
          const n = all.find(function (x) { return x.k === k; }).strokes, at = Math.floor(random() * n);
          for (let i = 0; i < (half ? Math.floor(n / 2) : n); i++) {
            if (miss && i === at) for (let m = 0; m < 3; m++) await drawByMouse(page, "wrong");
            await drawByMouse(page);
            if (review && !again && i === Math.floor(n / 2) - 1 && i < n - 1) await checkSecret(k, "半分書いたとき");
          }
        };
        const count = await page.evaluate(function () { return { k: lesson && lesson.k, count: $("lesson-count").textContent, guide: lesson && lesson.guide }; });
        check("次に書く字と「◯/5」が正しい", count.k === k && count.count === (five.kanji.indexOf(k) + 1) + "/" + five.kanji.length, tag + J(count) + " / " + k);
        if (review && !again) await checkSecret(k, "書く前");
        await noteEarly(k, "書く画面: ");

        const good = random() < who.good;
        if (!again) {
          if (!review && (await page.evaluate(function () { return lesson.step; })) === "") {  // 新しい字の、見本ありの回
            check("新しい字は、見本ありから", count.guide, tag + k);
            if (await close(0)) { continue; }
            await write(false);
            rule.did(day);
            await checkSaved(k + " 見本ありのあと");
            if (await close(1)) { continue; }
            await page.click("#lesson-next");
          }
          check("見本なしの回は、見本も点もない", await page.evaluate(function () { return !lesson.guide && $("model").style.display === "none" && $("start-dot").classList.contains("hidden"); }), tag + k);
          if (closeAt === 2) { await write(false, true); await close(2); continue; }  // 書いている途中で閉じる
          await write(!good);
          rule.did(day);
          rule.write(k, day, review, good);
          if (review) { reviewed++; stat.reviews++; }
          if (!good) {
            stat.again++;
            again = k;
            await checkSaved(k + " もう一度");
            check("見本が光ったら「もう一度」", (await page.innerText("#lesson-next")) === t.again, tag + k);
            if (await close(3)) { continue; }
            await page.click("#lesson-next");
          }
        }
        if (again) {
          check("「もう一度」は、見本ありで", await page.evaluate(function () { return lesson.guide && lesson.step === "again"; }), tag + k);
          if (await close(4)) { continue; }
          await write(false);
        }
        const wasGood = !again;
        again = "";
        did.push(k);
        stat.wrote++;
        await checkSaved(k + " のあと");  // 説明の画面が出る前に、もう保存してある
        await page.waitForSelector("#lesson-about:not(.hidden)");

        // 説明の画面: 結果、「あと◯回」、次の復習
        const c = rule.card(k), days = rule.daysTo(k, day, left());
        const next = fill(t.nextReview, { when: when(days) });
        const want = !wasGood ? fill(t.tryAgain, { when: when(days) }) : c.step === 2 ? t.nowCan : c.step < 2 ? (c.step === 1 ? t.left1 : t.left2) + t.dot + next : next;
        const about = await page.evaluate(function () { return { k: $("about-kanji").textContent, result: $("about-result").textContent, note: $("about-note").textContent, state: $("state-badge").textContent, button: $("about-next").textContent }; });
        check("説明の画面の「できた!/もう一度」と「あと◯回」と次の復習の文が正しい", about.k === k && about.result === (wasGood ? t.lessonGood : t.again) && about.note === want, tag + J(about) + " / 正しいのは " + want);
        check("説明の画面の状態(練習中・書ける)が正しい", about.state === (rule.state(k) === "can" ? t.stateCan : t.stateDoing), tag + k + " " + about.state);
        check("ボタンは「次の字へ」、最後だけ「終わる」", about.button === (did.length < five.kanji.length ? t.nextKanji : t.finish), tag + about.button);
        promised[k] = day + days;
        await noteEarly(k, "説明の画面: ");
        if (await close(5)) continue;
        await page.click("#about-next");
      }

      if (!quit && did.length === five.kanji.length) {
        // 終わりの画面
        if (await page.evaluate(function () { return !isShown("lesson-screen"); })) await begin();
        const end = await page.evaluate(function () { return { end: isShown("lesson-end"), grew: isShown("lesson-grew") ? $("grew-text").textContent : "", kanji: isShown("lesson-grew") ? $("grew-kanji").textContent : "", doing: isShown("lesson-doing") ? $("lesson-doing").textContent : "", tomorrow: $("lesson-tomorrow").textContent, five: $("lesson-five").innerText.replace(/\s/g, "") }; });
        const grew = rule.cards.filter(function (c) { return c.step === 2 && c.last === day; }).map(function (c) { return c.k; });
        const lost = startCan.filter(function (k) { return rule.state(k) !== "can"; });
        const can = rule.count("can"), up = can > canBefore;
        check("終わりの画面の「書ける漢字が ◯ → ◯字」が、朝の数と今の数", end.end && end.grew === (up ? fill(t.canGrew, { from: canBefore, n: can }) : ""), tag + end.grew + " / " + canBefore + "→" + can);
        check("終わりの画面の、増えた字が正しい", !up || Array.from(end.kanji).sort().join() === grew.slice().sort().join(), tag + end.kanji + " / " + grew.join(""));
        check("朝の数 + 増えた字 − 減った字 = 今の数", canBefore + grew.length - lost.length === can, tag);
        check("終わりの画面の「練習中の漢字が ◯字」が正しい", end.doing === (up ? "" : fill(t.doingNow, { n: rule.count("doing") })), tag + end.doing);
        const next = Math.min(4, rule.due(day + 1).length);
        check("終わりの画面の「明日の復習」が正しい", end.tomorrow === fill(t.tomorrow, { n: next }), tag + end.tomorrow + " / " + next);
        check("終わりの画面に、今日の5字が出る", end.five === five.kanji.join(""), tag + end.five);
        if (round === rounds - 1) expectReviews = next;
      }
    }

    // その日の終わりに、もう一度開いて、最初の画面・漢字一覧・漢字の画面の数と文を見る
    await open(day, 23, 40);
    await checkHome("夜");
    await checkSaved("夜");
    await page.click("#list-link");
    await page.waitForSelector("#list-screen:not(.hidden) #kanji-list button");
    const list = await page.evaluate(readList);
    const counts = [all.length, rule.count("can"), rule.count("doing"), rule.count("new")];
    check("漢字一覧の字数(すべて・書ける・練習中・まだ)が正しい", J(list.counts) === J(counts), tag + J(list.counts) + " / " + J(counts));
    const wrong = all.filter(function (x) { return list.states[x.k] !== rule.state(x.k); });
    check("漢字一覧の、442字ぜんぶの印(書ける・練習中・まだ)が正しい", wrong.length === 0, tag + wrong.map(function (x) { return x.k + list.states[x.k]; }).join(" "));
    for (const c of rule.cards.filter(function (x, i) { return (i + day) % 7 === 0; }).slice(0, 4)) {
      const note = await page.evaluate(async function (k) {
        location.hash = encodeURIComponent(k);
        await new Promise(function (ok) { setTimeout(ok, 60); });
        return { k: current.k, note: isShown("review-note") ? $("review-note").textContent : "", badge: $("state-badge").textContent, on: $("done-btn").getAttribute("aria-pressed") };
      }, c.k);
      const state = rule.state(c.k), days = rule.daysTo(c.k, day, left());
      const want = state === "doing" ? (c.step === 1 ? t.more1 : t.more2) + t.dot + fill(t.reviewOn, { date: date(day + days) }) : "";
      check("漢字の画面の「あと◯回 ・ 次の復習は◯月◯日」が正しい", note.k === c.k && note.note === want && note.badge === (state === "can" ? t.stateCan : t.stateDoing) && note.on === "true", tag + J(note) + " / 正しいのは " + want);
    }
    // 言った日と、ほんとうに出た日(この日に復習に出た字について)
    for (const k of five.review) if (seen[who.id + k] !== undefined) {
      stat.said++;
      const diff = day - seen[who.id + k];
      if (diff === 0) stat.saidRight++; else if (diff < 0) stat.saidEarly++; else stat.saidLate++;
    }
    for (const k in promised) seen[who.id + k] = promised[k];
  } } catch (e) { check(DAYS + "日目まで動く", false, e.stack.split("\n").slice(0, 4).join(" ")); }  // そこまでに見つけた間違いも、下で出す

  check("画面のエラーが1つも出ない", box.errors.length === 0, box.errors.slice(0, 3).join(" / "));
  if (who.id === 1) check("言った日に、ほんとうに復習が出る(60日間)", stat.said === stat.saidRight && stat.said >= DAYS * 2, stat.said + "回のうち " + stat.saidRight);
  for (const what of Object.keys(done)) R.ok(who.name + ": " + what, !bad[what], (bad[what] || []).length + "回 " + (bad[what] || []).slice(0, 3).join(" / "));
  for (const what of Object.keys(done)) times[what] = (times[what] || 0) + done[what];
  await box.context.close();
  return { who, stat, can: rule.count("can"), doing: rule.count("doing"), checks: Object.values(done).reduce(function (a, b) { return a + b; }, 0) };
}

const wanted = process.argv.slice(2);
const names = wanted[0] ? [wanted[0]] : ["chromium", "webkit"];
const { server, url } = await startServer();
const everything = [], times = {}, seen = {};
for (const name of names) {
  const browser = await playwright[name].launch();
  const R = makeResults();
  console.log("=====", name);
  for (const key in seen) delete seen[key];
  const people = PEOPLE.filter(function (p) { return wanted[1] ? wanted[1].includes(String(p.id)) : name === "chromium" || p.id === 1; });
  const lives = await Promise.all(people.map(function (who) { return live(browser, url, who, R).catch(function (e) { R.ok(who.name + ": 60日目まで動く", false, e.stack.split("\n").slice(0, 6).join(" ")); return null; }); }));
  await browser.close();
  everything.push({ name, R, lives: lives.filter(Boolean) });
  for (const l of lives.filter(Boolean)) console.log(name, l.who.name, J({ ...l.stat, hints: l.stat.hints.size, can: l.can, doing: l.doing, checks: l.checks }), Array.from(l.stat.hints).slice(0, 8).join(" | "));
}
server.close();

const failed = everything.flatMap(function (e) { return e.R.failed().map(function (f) { return e.name + " " + f.name + " … " + f.detail; }); });
if (!wanted.length || process.env.WRITE_REPORT) {
  const main = everything[0];
  const whats = Array.from(new Set(main.R.list.map(function (r) { return r.name.slice(r.name.indexOf(": ") + 2); })));
  const mark = function (e, who, what) { const r = e.R.list.find(function (x) { return x.name === who.name + ": " + what; }); return r ? (r.pass ? "○" : "×") : "—"; };
  const hints = Array.from(new Set(everything.flatMap(function (e) { return e.lives.flatMap(function (l) { return Array.from(l.stat.hints); }); })));
  writeReport("test_60days.md", [
    "# 「今日の5字」と復習を、5人の使い方で60日",
    "", "- 作った時刻: " + today(), "- 作り方: `node tools/test_60days.mjs`",
    "- 日付: " + DAY(0) + " から " + DAY(DAYS - 1) + " まで(年をまたぐ)。画は全部マウスで書いた",
    "- 正しい答えは、アプリのコードを使わずに、決まりだけから別に計算して、毎日くらべた",
    "- 問題: " + failed.length,
    "", "## 5人の60日", "", "| 人 | ブラウザ | 使った日 | 書いた字 | 復習 | もう一度 | 途中で閉じた | 1日の復習(最大) | 60日後の「書ける」 | 「練習中」 | 確かめた回数 |", "|---|---|---|---|---|---|---|---|---|---|---|",
    ...everything.flatMap(function (e) { return e.lives.map(function (l) { const s = l.stat; return "| " + [l.who.name, e.name, s.visits, s.wrote, s.reviews, s.again, s.closed, s.maxReviews, l.can, l.doing, l.checks].join(" | ") + " |"; }); }),
    "", "## 確かめたこと", "", "| 確かめたこと | " + PEOPLE.map(function (p) { return p.name.slice(0, 1); }).join(" | ") + " | ①(WebKit) |", "|---|" + "---|".repeat(PEOPLE.length + 1),
    ...whats.map(function (what) { return "| " + cell(what) + " | " + PEOPLE.map(function (p) { return mark(main, p, what); }).join(" | ") + " | " + (everything[1] ? mark(everything[1], PEOPLE[0], what) : "—") + " |"; }),
    "", "## 言った日と、ほんとうに出た日", "",
    "「次の復習は◯日後」は、毎日全部「できた」で書いたとして計算した日。①の人は、いつもそのとおりになる。使わない日や「もう一度」があると、ずれる(先のことは分からないため)。", "",
    "| 人 | 復習 | 言った日のとおり | 言った日より後 | 言った日より前 |", "|---|---|---|---|---|",
    ...main.lives.map(function (l) { const s = l.stat; return "| " + [l.who.name, s.said, s.saidRight, s.saidLate, s.saidEarly].join(" | ") + " |"; }),
    "", "## 参考: 復習の前に、答えが目に入ることがあるところ(" + hints.length + ")", "",
    "その字の復習の画面には、答えは出ない。ただし、同じ日のほかの字の説明や例の言葉、ブラウザのタブの名前に、これから復習する字が入っていることがある。", "",
    ...hints.slice(0, 40).map(function (h) { return "- " + cell(h); }),
    ...(failed.length ? ["", "## 問題", "", ...failed.map(function (f) { return "- " + cell(f); })] : []),
  ]);
}
console.log(failed.length ? "問題 " + failed.length : "問題なし");
process.exit(failed.length ? 1 : 0);
