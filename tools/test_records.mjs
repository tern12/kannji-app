// 記録(フォルダ・復習・連続記録など)が消えないかのテスト(用意と動かし方は tools/test_lib.mjs。git の履歴も使う)
//
//   node tools/test_records.mjs              Chromium と WebKit(時差のテストは Chromium だけ)
//   node tools/test_records.mjs chromium 前の版   場面の名前に「前の版」が入るものだけ(結果のファイルは書かない)
//
// 1. 前の版からの引き継ぎ: git の履歴から、前の版の index.html を取り出し、その版の画面を本当に押して、フォルダ・「書けた」・連続記録・
//    クイズで間違えた字を作る。同じブラウザで今の版を開いて、1文字も変わらずに残っているかを見る
// 2. スマホとPCの2台(にせもののクラウド): 初めてのログイン、片方で消したフォルダ、オフライン、ログアウト、10日間かわるがわる使う、でたらめに使う
// 3. 日付と時計: 日が変わる瞬間、年をまたぐ、時差のある国へ行く、端末の時計が戻る・進む
// 「正しい答え」は、tools/test_rule.mjs で、アプリのコードを使わずに計算する。結果は tools/reports/test_records.md
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { randomFrom, Rule } from "./test_rule.mjs";
import { playwright, startServer, openPage, drawByMouse, makeResults, studyOne, openFolders, today, cell, writeReport, ROOT } from "./test_lib.mjs";

const J = JSON.stringify;
const sorted = function (list) { return list.slice().sort().join(""); };
const show = function (folders) { return folders.map(function (f) { return f.name + ":" + sorted(f.kanji); }).sort().join(" "); };
const dayText = function (y, m, d) { return new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10); };

// 前の版。どれも、main に入って公開された版(マージした時のコミット)
const VERSIONS = [
  ["33b6b8d", "PR 8 フォルダを追加"], ["660b22a", "PR 9 フォルダのメニュー"], ["e52dbcb", "PR 10 フォルダの✓"], ["200fd07", "PR 12 フォルダのポップアップ"], ["dca242e", "PR 14 フォルダに追加のポップアップ"],
  ["0a73a9d", "PR 15 ログイン"], ["349fc2f", "PR 17 1年生の漢字"], ["0430db1", "PR 18 「書けた」とレベル"], ["1a84180", "PR 26 クイズと連続記録"], ["7a7f8ba", "PR 27 線の判定"],
  ["0a19c77", "PR 30 線が見本に合う"], ["5f058d6", "PR 34 TOPに戻る"], ["e30ee40", "PR 35 2つのタブ"], ["231f332", "PR 36 クラウド"], ["3ca7d1d", "PR 37 今日の5字と復習"], ["175ee24", "PR 38 説明の画面"],
];
const NOW = "今の版";
const site = fs.mkdtempSync(path.join(os.tmpdir(), "kanji-versions-"));  // ここの index.html を、版ごとに入れかえる
fs.mkdirSync(path.join(site, "icons"));
for (const file of ["manifest.webmanifest", ...fs.readdirSync(path.join(ROOT, "icons")).map(function (f) { return "icons/" + f; })]) fs.writeFileSync(path.join(site, file), fs.readFileSync(path.join(ROOT, file)));
const current = fs.readFileSync(path.join(process.env.TEST_ROOT || ROOT, "index.html"));
const pages = { [NOW]: current };
for (const [commit] of VERSIONS) pages[commit] = execFileSync("git", ["show", commit + ":index.html"], { cwd: ROOT, maxBuffer: 1 << 26 });
const useVersion = function (version) { fs.writeFileSync(path.join(site, "index.html"), pages[version]); };

// PR 37 の版で、「今日の5字」の1字を書く(説明の画面が、まだなかった)。画面の中で動かす
function studyOld(lit) {
  const k = lesson.k;
  for (let i = 0; i < 4 && lesson && lesson.k === k; i++) {
    if (lit && !lesson.guide) showHint();
    while (strokeCount < STROKES[current.k].length) nextStroke();
    $("lesson-next").click();
  }
}

const wanted = process.argv.slice(2);
const names = wanted[0] ? [wanted[0]] : ["chromium", "webkit"];
const everything = [];

for (const name of names) {
  const browser = await playwright[name].launch();
  const R = makeResults();
  console.log("=====", name);
  const scene = async function (title, body) {
    if (wanted[1] && !title.includes(wanted[1])) return;
    const { server, url, cloud } = await startServer(site);
    useVersion(NOW);
    const opened = [];
    const T = {
      cloud,
      ok: function (what, pass, detail) { return R.ok(title + ": " + what, pass, detail); },
      doc: function () { return cloud.docs["user-1"] ? cloud.docs["user-1"].data : null; },
      // 端末(保存するところが別々のブラウザの入れもの)を1つ増やす。clock は、その端末の時計のはじめの時刻
      device: async function (clock, store = {}, options = {}) {
        const o = await openPage(browser, url, Object.assign({ clock, store }, options));
        opened.push(o);
        const page = o.page;
        page.setDefaultTimeout(8000);
        return Object.assign(page, {
          errors: o.errors,
          get: function (key) { return page.evaluate(function (key) { return JSON.parse(localStorage.getItem(key)); }, key); },
          raw: function () { return page.evaluate(function () { return Object.assign({}, localStorage); }); },
          // 端末の時計を、その時刻にして、開き直す
          open: async function (...time) {
            if (time.length) await page.evaluate(function (a) { __setClock(...a); }, time);
            await page.goto("about:blank"); await page.goto(url);
            if (options.fakeAuth) await page.waitForFunction(function () { return typeof authStatus === "undefined" || authStatus !== "loading"; });
          },
          clock: function (...time) { return page.evaluate(function (a) { __setClock(...a); }, time); },  // 開いたまま、時計だけ
          back: async function () { await page.evaluate(function () { document.dispatchEvent(new Event("visibilitychange")); }); await page.waitForTimeout(60); },  // アプリに戻ってきた
          go: async function (hash) { await page.evaluate(function (h) { location.hash = h && encodeURIComponent(h); }, hash); await page.waitForTimeout(80); },
          list: async function () { await page.go(await page.locator("#home-screen").count() ? "list" : ""); await openFolders(page).catch(function () {}); },  // 前の版は、最初の画面が一覧
          // その版の画面で、フォルダを作って、字を入れる
          addFolder: async function (folder, kanji) {
            await page.list();
            await page.click("#folder-add"); await page.fill("#folder-name", folder); await page.click("#folder-save"); await page.waitForTimeout(80);
            if (await page.evaluate(function () { const el = document.getElementById("pick-screen"); return !!el && !el.classList.contains("hidden"); })) {
              for (const k of kanji) await page.check('#pick-list input[value="' + k + '"]');
              await page.click("#pick-ok"); await page.waitForTimeout(80);
            } else {  // PR 8 の版: 字を開いて、フォルダにチェックを付ける
              for (const k of kanji) { await page.go(k); await page.click("#folder-btn"); await page.locator("#kanji-folders label").filter({ hasText: folder }).click(); }
            }
          },
          dropFolder: async function (folder) {
            await page.list(); await page.click('#folder-tabs button:text-is("' + folder + '")'); await page.click("#folder-edit");
            await page.click('#folder-menu [data-action="delete"]'); await page.click("#confirm-yes"); await page.waitForTimeout(80);
          },
          toggle: async function (k) { await page.go(k); await page.click("#done-btn"); },  // 前の「書けた」、今の「復習に入れる」
          // 1字を最後まで書く(連続記録が付く)
          writeKanji: async function (k) {
            await page.go(k);
            await page.click("#tab-write");  // PR 28 までの版は、「お手本」から始まる
            const n = await page.evaluate(function () { return STROKES[current.k].length; });
            for (let i = 0; i < n; i++) {
              const line = await page.evaluate(function (i) {
                $("frame").scrollIntoView({ block: "nearest" });
                const m = $("frame").getScreenCTM(), p = $("model").children[i], total = p.getTotalLength();
                return Array.from({ length: 10 }, function (_, n) { const q = p.getPointAtLength(total * n / 9).matrixTransform(m); return [q.x, q.y]; });
              }, i);
              await page.mouse.move(...line[0]); await page.mouse.down();
              for (const p of line.slice(1)) await page.mouse.move(...p);
              await page.mouse.up();
            }
          },
          // クイズで、1問まちがえる。まちがえた字を返す
          missQuiz: async function () {
            await page.go("quiz");
            const k = await page.evaluate(function () { const q = quiz.questions[quiz.at]; $("quiz-choices").querySelector('button:not([data-k="' + q.item.k + '"])').click(); return q.item.k; });
            await page.go("");
            return k;
          },
          // 今日の5字を、count 字だけ書く(なければ全部)。書いた字を返す
          study: async function (count = 99, lit = "") {
            await page.go(""); await page.go("today");
            const did = [];
            while (did.length < count && await page.evaluate(function () { return !!lesson; })) {
              const k = await page.evaluate(function () { return lesson.k; });
              await page.evaluate(await page.locator("#lesson-about").count() ? studyOne : studyOld, lit.includes(k)); did.push(k);
            }
            return did;
          },
          login: async function (uid = "user-1") {
            await page.go(""); await page.evaluate(function (uid) { window.__fakeAuth.uid = uid; }, uid);
            await page.click("#login-btn"); await page.waitForFunction(function () { return !!authUser; }); await page.settle();
          },
          settle: function () { return page.waitForFunction(function () { return !authUser || (!hasUnsent() && !cloudTimer); }); },
          sync: async function () { await page.evaluate(function () { return syncCloud(); }); },
          logout: async function () { await page.go(""); await page.click("#account-btn"); await page.click("#logout-btn"); await page.click("#confirm-yes"); await page.waitForFunction(function () { return !authUser && layers.length === 0 && !(history.state && history.state.depth); }); },
          offline: function (on) { return o.context.setOffline(on); },
          zone: async function (id) { if (!page.cdp) page.cdp = await o.context.newCDPSession(page); await page.cdp.send("Emulation.setTimezoneOverride", { timezoneId: id }); },
          // 画面に見えている記録(今の版)
          seen: async function () {
            await page.go("");
            const streak = await page.evaluate(function () { return $("streak").textContent; });
            await page.list(); await page.click('#level-tabs [data-level=""]');  // レベルの絞り込みを外して、全部見る
            const names = await page.locator("#folder-tabs button").allInnerTexts();
            const states = await page.evaluate(function () { const o = {}; document.querySelectorAll("#kanji-list button").forEach(function (b) { const s = b.className.replace("state-", ""); if (s !== "new") o[b.dataset.k] = s; }); return o; });
            return { streak, folders: names.slice(1), states };
          },
        });
      },
    };
    try { await body(T); } catch (e) { T.ok("最後まで動く", false, e.stack.split("\n").slice(0, 6).join(" ")); }
    for (const o of opened) {
      if (o.errors.length) T.ok("エラーが出ない", false, o.errors.slice(0, 3).join(" / "));
      await o.context.close();
    }
    server.close();
  };

  // ==================== 1. 前の版からの引き継ぎ ====================
  const KEPT = ["folders", "written", "streak", "quizMissed", "lang", "jlpt", "hideGuide", "startDot"];
  const same = function (a, b) { return KEPT.filter(function (key) { return a[key] !== undefined && a[key] !== b[key]; }); };

  for (const [commit, title] of VERSIONS) {
    await scene("前の版(" + title + ")", async function (T) {
      useVersion(commit);
      const a = await T.device([2026, 12, 20, 9, 0], {}, { lang: "es" });
      const has = await a.evaluate(function () { return { done: !!document.getElementById("done-btn"), quiz: !!document.getElementById("quiz-choices"), five: !!document.getElementById("lesson-screen"), level: !!document.getElementById("level-tabs") }; });
      await a.addFolder("病院", ["病", "院", "薬"]);
      await a.addFolder("<b>casa</b> & \"yo\"", ["家", "族"]);
      if (has.done) for (const k of "病学校") await a.toggle(k);
      let missed = "";
      if (has.quiz) { missed = await a.missQuiz(); for (const d of [20, 21, 22]) { await a.open(2026, 12, d, 21, 0); await a.writeKanji("入"); } }
      if (has.level) { await a.list(); await a.click('#level-tabs [data-level="4"]'); }
      if (has.five) await a.study();
      if (has.done) await a.toggle("動");  // まだ1回も復習していない字
      const before = await a.raw();
      const reviews = before.review;

      useVersion(NOW);
      await a.open(2026, 12, 22, 22, 0);
      const after = await a.raw(), changed = same(before, after);
      T.ok("今の版で開いても、前の記録が1文字も変わらない", changed.length === 0 && (!reviews || reviews === after.review), changed.map(function (k) { return k + ": " + before[k] + " → " + after[k]; }).join(" / ") + (reviews === after.review ? "" : " review: " + reviews + " → " + after.review));
      const s = await a.seen();
      T.ok("フォルダが2つとも、画面に出る", J(s.folders) === J(["病院", "<b>casa</b> & \"yo\""]), J(s.folders));
      await a.click('#folder-tabs button:text-is("病院")'); await a.click('#level-tabs [data-level=""]');
      T.ok("フォルダの中の字も出る", sorted(await a.evaluate(function () { return Array.from(document.querySelectorAll("#kanji-list button")).map(function (b) { return b.dataset.k; }); })) === sorted(["病", "院", "薬"]));
      if (has.done) T.ok("「書けた」の字が、「練習中」として全部出る", "病学校動".split("").every(function (k) { return s.states[k] === "doing"; }), J(s.states));
      if (has.quiz) {
        T.ok("連続記録(3日)が、画面に出る", s.streak.startsWith("3 "), s.streak);
        T.ok("クイズで間違えた字を、覚えている", J(await a.get("quizMissed")) === J([missed]));
      }
      // 次の日、今の版で使っても、前の記録がなくならない
      await a.open(2026, 12, 23, 9, 0); await a.seen();
      T.ok("付いた復習の日は、次の日に開いただけでは変わらない", (await a.raw()).review === after.review, (await a.raw()).review + " / " + after.review);
      await a.study();
      const next = await a.raw();
      T.ok("次の日に今日の5字を書いても、フォルダはそのまま。「書けた」の字は残り、連続記録は1日のびる",
        next.folders === before.folders && JSON.parse(before.written || "[]").every(function (k) { return JSON.parse(next.written).includes(k); }) && JSON.parse(next.streak).count === (has.quiz ? 4 : 1), J([next.streak, next.written]));
      const ks = JSON.parse(next.written), rs = JSON.parse(next.review).map(function (r) { return r.k; });
      T.ok("復習に入っている字には、かならず復習の日がある", sorted(ks) === sorted(rs), J([ks, rs]));
    });
  }

  await scene("前の版を、公開された順に全部通る(1日1版)", async function (T) {
    useVersion(VERSIONS[0][0]);
    const a = await T.device([2026, 12, 1, 8, 0], {}, { lang: "ja" });
    const want = { folders: [], written: [] };
    const pool = Array.from("行食飲買読書入出売住病院薬店家族学校野菜場動公園鳥遊池産軽");
    let day = 1, streakFrom = 0;
    const lost = [];
    for (const [commit, title] of VERSIONS.concat([[NOW, NOW]])) {
      useVersion(commit);
      await a.open(2026, 12, day, 8 + day % 12, 0);
      const folder = { name: "フォルダ" + day, kanji: [pool[day % pool.length], pool[(day * 7) % pool.length]].filter(function (k, i, l) { return l.indexOf(k) === i; }) };
      await a.addFolder(folder.name, folder.kanji);
      want.folders.push(folder);
      if (await a.locator("#done-btn").count()) {
        const k = pool[(day * 3) % pool.length];
        if (!(await a.get("written") || []).includes(k)) await a.toggle(k);
        want.written.push(k);
      }
      if (await a.locator("#quiz-choices").count()) { if (!streakFrom) streakFrom = day; await a.writeKanji("入"); }
      if (await a.locator("#lesson-screen").count()) want.written.push(...await a.study());
      const f = await a.get("folders"), w = await a.get("written") || [], s = await a.get("streak");
      if (show(f) !== show(want.folders)) lost.push(title + " フォルダ: " + show(f));
      if (!want.written.every(function (k) { return w.includes(k); }) || w.some(function (k) { return !want.written.includes(k); })) lost.push(title + " 書けた: " + w.join("") + " / " + want.written.join(""));
      if (streakFrom && (!s || s.count !== day - streakFrom + 1)) lost.push(title + " 連続記録: " + J(s));
      day++;
    }
    T.ok("17日間、版が変わるたびに、フォルダ・「書けた」・連続記録が全部残っている", lost.length === 0, lost.join(" / "));
    const s = await a.seen();
    T.ok("最後に、今の版の画面に、17個のフォルダと連続記録が出る", s.folders.length === VERSIONS.length + 1 && s.streak === (day - streakFrom) + "日連続", J([s.folders.length, s.streak]));
  });

  for (const back of ["231f332", "3ca7d1d", "175ee24"]) {
    const title = VERSIONS.find(function (v) { return v[0] === back; })[1];
    for (const cloud of [false, true]) await scene("前の版に戻しても(" + title + (cloud ? "、ログイン中" : "") + ")", async function (T) {
      const a = await T.device([2026, 12, 20, 9, 0], {}, { lang: "ja", fakeAuth: true });
      if (cloud) await a.login();
      await a.addFolder("病院", ["病", "院"]);
      for (const d of [20, 21, 22, 23, 24]) { await a.open(2026, 12, d, 9, 0); await a.study(); }
      if (cloud) { await a.sync(); await a.settle(); }
      const before = await a.raw();
      useVersion(back);
      await a.open(2026, 12, 24, 20, 0);
      if (cloud) { await a.waitForFunction(function () { return !!authUser; }); await a.sync(); }
      await a.toggle("薬"); await a.addFolder("旅行", ["駅"]);
      if (cloud) { await a.sync(); await a.settle(); }
      useVersion(NOW);
      await a.open(2026, 12, 24, 21, 0);
      if (cloud) { await a.waitForFunction(function () { return !!authUser; }); await a.sync(); await a.settle(); }
      const after = await a.raw(), old = JSON.parse(before.review), now = JSON.parse(after.review);
      T.ok("復習の記録(次の日・何回目か)が、1つも変わらない", old.every(function (r) { return now.some(function (x) { return J(x) === J(r); }); }) && now.length === old.length + 1, J([old, now]));
      T.ok("フォルダは、前のものも、前の版で作ったものもある。連続記録もそのまま", show(JSON.parse(after.folders)) === show([{ name: "病院", kanji: ["病", "院"] }, { name: "旅行", kanji: ["駅"] }]) && after.streak === before.streak, after.folders + after.streak);
      if (cloud) T.ok("クラウドも、端末と同じ", J(T.doc().review.map(function (r) { return r.k + r.next + r.step; }).sort()) === J(now.map(function (r) { return r.k + r.next + r.step; }).sort()) && show(T.doc().folders) === show(JSON.parse(after.folders)), J(T.doc()));
    });
  }

  await scene("前の版でログインしていた2台", async function (T) {  // PR 36 の版で2台ともログイン → 片方ずつ、今の版に
    useVersion("231f332");
    const a = await T.device([2026, 12, 20, 9, 0], {}, { fakeAuth: true }), b = await T.device([2026, 12, 20, 9, 0], {}, { fakeAuth: true, width: 1280, height: 800 });
    await a.addFolder("病院", ["病"]); await a.toggle("水"); await a.login();
    await b.addFolder("旅行", ["駅"]); await b.toggle("木"); await b.login();
    await a.sync(); await a.settle();
    useVersion(NOW);
    await a.open(2026, 12, 21, 9, 0); await a.waitForFunction(function () { return !!authUser; }); await a.sync(); await a.settle();
    const did = await a.study(); await a.sync(); await a.settle();
    useVersion("231f332");
    await b.open(2026, 12, 21, 10, 0); await b.waitForFunction(function () { return !!authUser; }); await b.toggle("山"); await b.sync(); await b.settle();  // もう片方は、まだ前の版
    useVersion(NOW);
    await b.open(2026, 12, 21, 11, 0); await b.waitForFunction(function () { return !!authUser; }); await b.sync(); await b.settle();
    await a.sync(); await a.settle();
    for (const [who, x] of [["1台目", a], ["2台目", b]]) {
      const f = await x.get("folders"), w = await x.get("written"), r = await x.get("review");
      T.ok(who + ": フォルダと「書けた」が全部ある", show(f) === show([{ name: "病院", kanji: ["病"] }, { name: "旅行", kanji: ["駅"] }]) && sorted(w) === sorted(Array.from(new Set(["水", "木", "山", ...did]))), show(f) + " " + w.join(""));
      T.ok(who + ": 今の版で書いた字の復習の日が、前の版の端末に消されない", did.every(function (k) { return r.some(function (x) { return x.k === k && x.last === "2026-12-21"; }); }) && sorted(r.map(function (x) { return x.k; })) === sorted(w), J(r));
    }
  });

  // ==================== 2. スマホとPCの2台 ====================
  const PHONE = { fakeAuth: true, lang: "ja" }, PC = { fakeAuth: true, lang: "ja", width: 1280, height: 800 };
  await scene("2台: 初めてのログイン", async function (T) {
    const p = await T.device([2026, 12, 26, 9, 0], {}, PHONE), c = await T.device([2026, 12, 26, 9, 0], {}, PC);
    await p.addFolder("病院", ["病", "院"]); await p.addFolder("学校", ["学"]);
    await c.addFolder("病院", ["病", "薬"]); await c.addFolder("旅行", ["駅"]);
    const onPhone = [], onPc = [];
    for (const d of [26, 27]) { await p.open(2026, 12, d, 9, 0); onPhone.push(...await p.study()); }
    await c.open(2026, 12, 28, 9, 0); await c.toggle("水"); onPc.push(...await c.study());
    await p.open(2026, 12, 28, 10, 0);
    const pr = await p.get("review");
    await p.login(); await c.login(); await p.sync(); await p.settle();
    for (const [who, x] of [["スマホ", p], ["PC", c]]) {
      T.ok(who + ": 両方のフォルダが全部ある。同じ名前のフォルダは1つになり、中の字は合わさる", show(await x.get("folders")) === show([{ name: "病院", kanji: ["病", "院", "薬"] }, { name: "学校", kanji: ["学"] }, { name: "旅行", kanji: ["駅"] }]), show(await x.get("folders")));
      T.ok(who + ": 両方で書いた字が全部ある", sorted(await x.get("written")) === sorted(Array.from(new Set([...onPhone, ...onPc, "水"]))), (await x.get("written")).join(""));
      const s = await x.get("streak");
      T.ok(who + ": 連続記録が合わさる(スマホで2日 + PCで1日 = 3日)", s.count === 3 && s.day === "2026-12-28", J(s));
    }
    const r = await p.get("review");
    T.ok("復習の日は、あとで書いたほうが残る。片方だけの字は、そのまま", pr.every(function (x) { const y = r.find(function (z) { return z.k === x.k; }); return y && (onPc.includes(x.k) || J(x) === J(y)); }), J([pr, r]));
  });
  await scene("2台: 片方で消したフォルダ", async function (T) {
    const p = await T.device([2026, 12, 26, 9, 0], {}, PHONE), c = await T.device([2026, 12, 26, 9, 0], {}, PC);
    await p.addFolder("病院", ["病"]); await p.addFolder("旅行", ["駅"]); await p.login(); await c.login();
    await p.offline(true);
    await c.dropFolder("病院"); await c.sync(); await c.settle();
    await p.toggle("水"); await p.addFolder("学校", ["学"]);
    await p.list(); await p.click('#folder-tabs button:text-is("病院")');
    await p.offline(false); await p.sync(); await p.settle(); await c.sync(); await c.settle();
    const want = show([{ name: "旅行", kanji: ["駅"] }, { name: "学校", kanji: ["学"] }]);
    T.ok("消したフォルダは、どちらの端末でも、クラウドでも、復活しない。スマホで作ったフォルダと「書けた」は残る", [await p.get("folders"), await c.get("folders"), T.doc().folders].every(function (f) { return show(f) === want; }) && (await c.get("written")).includes("水"), show(await p.get("folders")) + " | " + show(await c.get("folders")));
    for (let i = 0; i < 3; i++) for (const x of [p, c]) { await x.open(2026, 12, 27 + i, 9, 0); await x.waitForFunction(function () { return !!authUser; }); await x.sync(); await x.settle(); }
    T.ok("そのあと3日間、両方で開き直しても、復活しない", [await p.get("folders"), await c.get("folders"), T.doc().folders].every(function (f) { return show(f) === want; }));
    // 消したのと同じ名前で、作り直す
    await c.addFolder("病院", ["薬"]); await c.sync(); await c.settle(); await p.sync(); await p.settle();
    T.ok("同じ名前で作り直したフォルダは、新しい中身のまま、両方に出る", show((await p.get("folders")).filter(function (f) { return f.name === "病院"; })) === "病院:薬", show(await p.get("folders")));
  });
  await scene("2台: オフライン", async function (T) {
    const p = await T.device([2026, 12, 26, 9, 0], {}, PHONE), c = await T.device([2026, 12, 26, 9, 0], {}, PC);
    await p.addFolder("病院", ["病"]); await p.login(); await c.login();
    await p.offline(true); await c.offline(true);
    const a = await p.study(3), b = await c.study(5);
    await p.addFolder("スマホ", ["駅"]); await c.addFolder("パソコン", ["校"]);
    T.ok("オフラインでも、両方とも書けて、端末に保存される", a.length === 3 && b.length === 5 && (await p.get("written")).length === 3 && (await c.get("written")).length === 5);
    await p.offline(false); await p.sync(); await p.settle(); await c.offline(false); await c.sync(); await c.settle(); await p.sync(); await p.settle();
    for (const [who, x] of [["スマホ", p], ["PC", c]]) T.ok(who + ": つながると、オフラインの間の両方の記録が全部そろう", show(await x.get("folders")) === show([{ name: "病院", kanji: ["病"] }, { name: "スマホ", kanji: ["駅"] }, { name: "パソコン", kanji: ["校"] }]) && sorted(await x.get("written")) === sorted(Array.from(new Set(a.concat(b)))) && (await x.get("streak")).count === 1, J(await x.raw()).slice(0, 300));
    T.ok("同じ日に両方で書いた字も、復習は1回ぶんだけ(明日から)", (await p.get("review")).every(function (r) { return r.step === 0 && r.next === "2026-12-27"; }), J(await p.get("review")));
  });
  await scene("2台: ログアウト", async function (T) {
    const p = await T.device([2026, 12, 26, 9, 0], {}, PHONE), c = await T.device([2026, 12, 26, 9, 0], {}, PC);
    await p.addFolder("病院", ["病"]); await p.study(); await p.login(); await c.login();
    const before = await p.raw();
    await p.toggle("駅"); await p.logout();
    const gone = await p.raw();
    T.ok("ログアウトすると、端末の記録は空になる(ほかの人に見えない)", gone.folders === "[]" && gone.written === "[]" && gone.review === "[]" && gone.streak === "null", J(gone).slice(0, 300));
    T.ok("直前に変えたことも、クラウドに残っている", T.doc().written.includes("駅") && show(T.doc().folders) === "病院:病");
    await c.sync(); await c.settle();
    T.ok("PC の記録は消えない", (await c.get("written")).length === 6 && show(await c.get("folders")) === "病院:病");
    await c.addFolder("旅行", ["校"]); await c.sync(); await c.settle();
    await p.login();
    const back = await p.raw();
    T.ok("もう一度ログインすると、全部戻る(PC で足したフォルダも)", show(JSON.parse(back.folders)) === show([{ name: "病院", kanji: ["病"] }, { name: "旅行", kanji: ["校"] }]) && back.streak === before.streak && JSON.parse(before.review).every(function (r) { return JSON.parse(back.review).some(function (x) { return J(x) === J(r); }); }), J(back).slice(0, 400));
    // ログアウトしてから、ログインしないで使った記録は、どうなるか(前に決めた動き: 2回目からのログインでは、クラウドが正しい)
    await p.logout(); await p.addFolder("ログアウト中", ["店"]); await p.login();
    const f = await p.get("folders");
    T.ok("【決めた動き】ログアウト中に作ったフォルダは、次のログインで画面から消える(控えには残る)", !f.some(function (x) { return x.name === "ログアウト中"; }) && (await p.get("cloudBackup")).records.folders.includes("ログアウト中"), show(f));
  });
  await scene("2台: 10日間、かわるがわる使う", async function (T) {
    const p = await T.device([2026, 12, 26, 9, 0], {}, PHONE), c = await T.device([2026, 12, 26, 9, 0], {}, PC);
    await p.login(); await c.login();
    const all = await p.evaluate(function () { return KANJI.map(function (x) { return { k: x.k, jlpt: x.jlpt, strokes: STROKES[x.k].length }; }); });
    const rule = new Rule(all), wrong = [], random = randomFrom(5);
    for (let day = 0; day < 10; day++) {
      const d = new Date(Date.UTC(2026, 11, 26 + day)), date = [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()];
      const five = rule.pick(day), split = 1 + Math.floor(random() * 4), order = random() < 0.5 ? [p, c] : [c, p], did = [];
      const lit = five.kanji.filter(function () { return random() < 0.2; }).join("");
      for (const [i, x] of order.entries()) {
        await x.open(...date, 9 + i * 8, 0); await x.waitForFunction(function () { return !!authUser; }); await x.sync(); await x.settle();
        const got = await x.study(i === 0 ? split : 99, lit);
        did.push(...got);
        await x.sync(); await x.settle();
      }
      for (const k of five.kanji) rule.write(k, day, five.review.includes(k), !lit.includes(k));
      if (sorted(did) !== sorted(five.kanji)) wrong.push(date.join("/") + ": 2台で書いた字 " + did.join("") + " / 正しいのは " + five.kanji.join(""));
      const want = J(rule.cards.map(function (x) { return x.k + dayText(2026, 12, 26 + x.next) + x.step; }).sort());
      for (const x of [p, c]) { await x.sync(); await x.settle(); const r = await x.get("review"); if (J(r.map(function (z) { return z.k + z.next + z.step; }).sort()) !== want) wrong.push(date.join("/") + ": 復習の記録がちがう " + J(r)); if ((await x.get("streak")).count !== day + 1) wrong.push(date.join("/") + ": 連続記録 " + J(await x.get("streak"))); }
    }
    T.ok("1日の5字を2台に分けて書いても、合わせて5字だけ。復習の記録と連続記録は、2台とも決まりのとおり", wrong.length === 0, wrong.slice(0, 4).join(" / "));
  });
  await scene("2台: でたらめに120回", async function (T) {
    const p = await T.device([2026, 12, 26, 9, 0], {}, PHONE), c = await T.device([2026, 12, 26, 9, 0], {}, PC);
    await p.login(); await c.login();
    const random = randomFrom(77), one = function (list) { return list[Math.floor(random() * list.length)]; };
    const kanji = { p: Array.from("水木火土山川"), c: Array.from("人大小中上下") };  // 同じ字を両方で変えると、どちらが正しいか決められないので、分ける
    const alive = new Map(), dead = new Set(), on = new Set(), net = { p: true, c: true }, log = [];
    let n = 0;
    for (let i = 0; i < 120; i++) {
      const who = one(["p", "c"]), x = who === "p" ? p : c, what = one(["toggle", "toggle", "folder", "drop", "net", "sync", "reload", "logout"]);
      if (what === "toggle") { const k = one(kanji[who]); await x.toggle(k); if (on.has(k)) on.delete(k); else on.add(k); log.push(who + k); }
      if (what === "folder" && alive.size < 12) { const f = "F" + (++n); await x.addFolder(f, [one(kanji[who])]); alive.set(f, who); log.push(who + "+" + f); }
      if (what === "drop") {
        const f = one((await x.get("folders")).map(function (y) { return y.name; }));
        if (f && !dead.has(f)) { await x.dropFolder(f); alive.delete(f); dead.add(f); log.push(who + "-" + f); }
      }
      if (what === "net") { net[who] = !net[who]; await x.offline(!net[who]); log.push(who + (net[who] ? "つながる" : "オフライン")); if (net[who]) { await x.sync(); await x.settle(); } }
      if (what === "sync" && net[who]) { await x.sync(); await x.settle(); }
      if (what === "reload" && net[who]) { await x.open(); await x.waitForFunction(function () { return !!authUser; }); }
      if (what === "logout" && net[who] && random() < 0.5) { await x.sync(); await x.settle(); await x.logout(); await x.login(); log.push(who + "ログアウト→ログイン"); }
    }
    for (const x of [p, c]) await x.offline(false);
    for (const x of [p, c, p, c]) { await x.sync(); await x.settle(); }
    for (const [who, x] of [["スマホ", p], ["PC", c]]) {
      const f = (await x.get("folders")).map(function (y) { return y.name; });
      T.ok(who + ": 作ったフォルダは全部あり、消したフォルダは1つも復活しない", sorted(f) === sorted(Array.from(alive.keys())), "あるはず " + Array.from(alive.keys()).join() + " / ある " + f.join() + " / " + log.slice(-40).join(" "));
      T.ok(who + ": 「復習に入れる」が、最後に押したとおり", sorted(await x.get("written")) === sorted(Array.from(on)), (await x.get("written")).join("") + " / " + Array.from(on).join(""));
    }
  });

  // ==================== 3. 日付と時計 ====================
  // 「今日の5字」を days 日、毎日全部できた人の記録を、決まりから作る。最後に使った日が [y, m, d]
  const used = async function (T, days, y, m, d, hour = 9, options = {}) {
    const a = await T.device([y, m, d, hour, 0], {}, options);
    const all = await a.evaluate(function () { return KANJI.map(function (x) { return { k: x.k, jlpt: x.jlpt, strokes: STROKES[x.k].length }; }); });
    const rule = new Rule(all), at = function (n) { return dayText(y, m, d - (days - 1) + n); };
    for (let n = 0; n < days; n++) { const five = rule.pick(n); for (const k of five.kanji) rule.write(k, n, five.review.includes(k), true); }
    await a.evaluate(function (s) { for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); }, {
      review: rule.cards.map(function (c) { return { k: c.k, next: at(c.next), step: c.step, last: at(c.last) }; }), written: rule.cards.map(function (c) { return c.k; }),
      streak: { day: at(days - 1), count: days }, folders: [{ id: 5, name: "病院", kanji: ["病", "院"] }], today5: null,
    });
    a.can = rule.cards.filter(function (c) { return c.step >= 2; }).map(function (c) { return c.k; });
    a.had = rule.cards.map(function (c) { return c.k; });
    return a;
  };
  // 記録がこわれていないか: フォルダ、復習に入っている字、「書ける」の字、復習の日が、元のまま(増えるのはよい)。間違いの説明を返す
  const broken = async function (a, last) {
    const s = await a.raw(), w = JSON.parse(s.written), r = JSON.parse(s.review), out = [];
    if (s.folders !== J([{ id: 5, name: "病院", kanji: ["病", "院"] }])) out.push("フォルダ " + s.folders);
    if (!a.had.every(function (k) { return w.includes(k); })) out.push("復習に入っている字がへった");
    if (sorted(w) !== sorted(r.map(function (x) { return x.k; }))) out.push("復習の日がない字がある");
    if (!a.can.every(function (k) { return r.find(function (x) { return x.k === k; }).step >= 2; })) out.push("「書ける」の字がへった");
    const far = r.filter(function (x) { return x.next > last; });
    if (far.length) out.push("復習が遠い未来になった字: " + far.map(function (x) { return x.k + x.next; }).join(" "));
    return out;
  };

  await scene("日が変わる瞬間", async function (T) {
    const a = await used(T, 5, 2026, 12, 28, 23, {});
    await a.open(2026, 12, 29, 23, 58);
    const five = await a.evaluate(function () { return today5.kanji.slice(); });
    await a.go("today");
    const first = await a.study(2);
    await a.clock(2026, 12, 29, 23, 59, 58);  // 3字目を書いている間に、0時をすぎる
    await a.go("today");
    const n = await a.evaluate(function () { return STROKES[current.k].length; });
    const third = await a.evaluate(function () { return lesson.k; });
    const isReview = await a.evaluate(function () { return lesson.review; });
    for (let round = 0; round < (isReview ? 1 : 2); round++) {
      await drawByMouse(a);
      if (round === 0) await a.waitForFunction(function () { return new Date().getHours() === 0; });
      for (let i = 1; i < n; i++) await drawByMouse(a);
      if (round === 0 && !isReview) await a.click("#lesson-next");
    }
    await a.waitForSelector("#lesson-about:not(.hidden)");
    T.ok("0時をすぎても、同じ5字の続きを書ける", first[0] === five[0] && first[1] === five[1] && third === five[2] && J(await a.evaluate(function () { return today5.kanji; })) === J(five), J([five, first, third]));
    await a.click("#about-next");
    const rest = [];
    while (await a.evaluate(function () { return !!lesson; })) rest.push(await a.evaluate(studyOne, false));
    T.ok("5字を最後まで書けて、「今日はここまで!」が出る", J(first.concat(third, rest)) === J(five) && await a.evaluate(function () { return isShown("lesson-end"); }), J(rest));
    const r = Object.fromEntries((await a.get("review")).map(function (x) { return [x.k, x]; }));
    T.ok("0時の前に書いた字は12月29日、あとに書いた字は12月30日に書いたことになる。次の復習も、その日から数える",
      first.every(function (k) { return r[k].last === "2026-12-29"; }) && [third, ...rest].every(function (k) { return r[k].last === "2026-12-30" && r[k].next > "2026-12-30"; }), J(r));
    T.ok("連続記録は、29日と30日の2日ぶんのびる(5日 → 7日)", J(await a.get("streak")) === J({ day: "2026-12-30", count: 7 }), J(await a.get("streak")));
    T.ok("記録がこわれない", (await broken(a, "2027-01-29")).length === 0, (await broken(a, "2027-01-29")).join(" / "));
    await a.open(2026, 12, 30, 9, 0);
    const now = await a.evaluate(function () { return { review: today5.review, kanji: today5.kanji, done: today5.kanji.filter(isDone) }; });
    T.ok("朝に開くと、30日の5字になる。0時のあとに書いた字は✓。復習は、合わせて4字まで", now.kanji.length === 5 && [third, ...rest].every(function (k) { return now.done.includes(k); }) && now.review.length + now.done.length <= 5, J(now));
  });
  await scene("日が変わる瞬間に、最初の画面を開いたまま", async function (T) {
    const a = await used(T, 5, 2026, 12, 28, 9, {});
    await a.open(2026, 12, 29, 23, 59, 59);
    await a.waitForFunction(function () { return new Date().getHours() === 0; });
    await a.click("#begin-btn"); await a.waitForSelector("#lesson-screen:not(.hidden)");  // 前の日の画面のまま、0時をすぎて「はじめる」
    T.ok("新しい日の5字になる", (await a.get("today5")).day === "2026-12-30", J(await a.get("today5")));
    const did = await a.study();
    T.ok("最後まで書ける。記録がこわれない", did.length === 5 && (await broken(a, "2027-01-29")).length === 0, did.join("") + (await broken(a, "2027-01-29")).join(" / "));
  });
  await scene("年をまたぐ", async function (T) {
    const a = await used(T, 10, 2026, 12, 29, 9, {});
    const days = [[2026, 12, 30], [2026, 12, 31], [2027, 1, 1], [2027, 1, 2], [2027, 1, 3]], wrong = [];
    for (const [i, d] of days.entries()) {
      await a.open(...d, 9, 0);
      const did = await a.study(), r = Object.fromEntries((await a.get("review")).map(function (x) { return [x.k, x]; })), date = dayText(...d);
      if (did.length !== 5 || !did.every(function (k) { return r[k].last === date && r[k].next === dayText(d[0], d[1], d[2] + [1, 3, 7, 30][r[k].step]); })) wrong.push(date + " " + J(did.map(function (k) { return r[k]; })));
      if ((await a.get("streak")).count !== 11 + i) wrong.push(date + " " + J(await a.get("streak")));
    }
    T.ok("12月30日から1月3日まで、復習の日と連続記録が続く(14日 → 15日)", wrong.length === 0, wrong.join(" / "));
    const k = await a.evaluate(function () { return reviewList().find(function (r) { return stateOf(r.k) === "doing"; }).k; });
    await a.go(k);
    T.ok("「次の復習は1月◯日」と出る", /次の復習は1月\d+日$/.test(await a.innerText("#review-note")), await a.innerText("#review-note"));
    T.ok("記録がこわれない", (await broken(a, "2027-02-02")).length === 0, (await broken(a, "2027-02-02")).join(" / "));
  });

  // 時差。時刻は、世界で同じ瞬間(UTC)で進める
  if (name === "chromium") {
    const trip = async function (title, home, away, moments, wantStreak, note) {
      await scene("時差: " + title, async function (T) {
        const a = await used(T, 10, 2027, 1, 10, 9, {});
        const go = async function (zone, utc) { await a.zone(zone); await a.evaluate(function (ms) { __setInstant(ms); }, Date.parse(utc)); await a.goto("about:blank"); await a.goto(home0); };
        const home0 = a.url();
        const log = [];
        for (const [zone, utc, count] of moments) {
          await go(zone === "home" ? home : away, utc);
          const did = await a.study(count);
          const s = await a.get("streak");
          log.push((await a.evaluate(function () { return dayKey(0); })) + " " + did.length + "字 連続" + s.count);
        }
        const last = await a.evaluate(function () { return dayKey(31); });
        T.ok("フォルダ・復習・「書ける」が、こわれない", (await broken(a, last)).length === 0, (await broken(a, last)).join(" / ") + " " + log.join(" → "));
        const s = await a.get("streak");
        T.ok("連続記録: " + note, s.count === wantStreak, J(s) + " " + log.join(" → "));
      });
    };
    // 1月10日(日本)まで10日続けた人
    await trip("日本 → ハワイ(時計が19時間戻る)", "Asia/Tokyo", "Pacific/Honolulu", [["home", "2027-01-11T01:00:00Z"], ["away", "2027-01-11T06:00:00Z"], ["away", "2027-01-11T20:00:00Z"], ["away", "2027-01-12T20:00:00Z"]], 12, "同じ日を2回すごしても、1日ぶんだけ。1に戻らない");
    await trip("日本 → ニューヨーク → 日本", "Asia/Tokyo", "America/New_York", [["home", "2027-01-11T01:00:00Z"], ["away", "2027-01-11T15:00:00Z"], ["away", "2027-01-12T15:00:00Z"], ["home", "2027-01-13T14:00:00Z"]], 13, "行って帰っても、続く");
    await trip("ハワイ → 日本(時計が19時間進む)", "Pacific/Honolulu", "Asia/Tokyo", [["home", "2027-01-11T20:00:00Z"], ["home", "2027-01-13T03:00:00Z"], ["away", "2027-01-13T22:00:00Z"]], 13, "19時間しかあいていないのに、日付が1日とぶ → 続いていることにする");
  }

  // 端末の時計が戻る・進む
  const clockScene = function (title, body) { return scene("時計: " + title, body); };
  await clockScene("1日戻って、直る", async function (T) {
    const a = await used(T, 10, 2027, 1, 10, 9, {});
    await a.open(2027, 1, 11, 9, 0); await a.study(3);
    const five = (await a.get("today5")).kanji;
    await a.open(2027, 1, 10, 9, 0); await a.study();
    await a.open(2027, 1, 11, 20, 0);
    const again = await a.get("today5");
    T.ok("直ったあと、今日もう書いた3字は✓のまま", five.slice(0, 3).every(function (k) { return again.done.includes(k); }), J([five, again]));
    await a.study();
    T.ok("フォルダ・復習・「書ける」が、こわれない", (await broken(a, "2027-02-10")).length === 0, (await broken(a, "2027-02-10")).join(" / "));
    T.ok("連続記録が、1に戻らない(11日)", (await a.get("streak")).count === 11, J(await a.get("streak")));
  });
  for (const [title, wrongTime] of [["5日戻って、直る", [2027, 1, 6, 9, 0]], ["2020年に戻って(電池が切れたなど)、直る", [2020, 1, 1, 0, 5]]]) {
    await clockScene(title, async function (T) {
      const a = await used(T, 10, 2027, 1, 10, 9, {});
      await a.open(...wrongTime); const did = await a.study(2);
      const s1 = await a.seen();
      T.ok("時計が戻っている間も、エラーなしで使える。「書ける」の字と、フォルダが出る", did.length === 2 && a.can.every(function (k) { return s1.states[k] === "can"; }) && s1.folders.join() === "病院", J([did, s1]));
      await a.open(2027, 1, 11, 9, 0); await a.study();
      T.ok("直ったあと、フォルダ・復習・「書ける」が、こわれていない", (await broken(a, "2027-02-10")).length === 0, (await broken(a, "2027-02-10")).join(" / "));
      T.ok("直ったあと、連続記録が続く(10日 → 11日)", (await a.get("streak")).count === 11, J(await a.get("streak")));
    });
  }
  await clockScene("5日戻って、直る(ログイン中)", async function (T) {
    const a = await used(T, 10, 2027, 1, 10, 9, { fakeAuth: true });
    await a.open(2027, 1, 10, 12, 0); await a.login();
    await a.open(2027, 1, 6, 9, 0); await a.waitForFunction(function () { return !!authUser; }); await a.study(2); await a.sync(); await a.settle();
    await a.open(2027, 1, 11, 9, 0); await a.waitForFunction(function () { return !!authUser; }); await a.sync(); await a.settle(); await a.study();
    T.ok("ログインしていれば、クラウドの記録と合わさって、連続記録が続く(10日 → 11日)", (await a.get("streak")).count === 11, J(await a.get("streak")));
    T.ok("フォルダ・復習・「書ける」が、こわれない", (await broken(a, "2027-02-10")).length === 0, (await broken(a, "2027-02-10")).join(" / "));
  });
  await clockScene("1年進んで、開いただけで直る", async function (T) {
    const a = await used(T, 10, 2027, 1, 10, 9, {}), before = await a.raw();
    await a.open(2028, 1, 11, 9, 0); await a.seen();
    await a.open(2027, 1, 11, 9, 0);
    const after = await a.raw();
    T.ok("見ただけなら、何も変わらない", ["folders", "written", "review", "streak"].every(function (k) { return before[k] === after[k]; }));
    await a.study();
    T.ok("連続記録が続く(10日 → 11日)", (await a.get("streak")).count === 11, J(await a.get("streak")));
  });
  await clockScene("1年進んで、書いてから直る", async function (T) {
    const a = await used(T, 10, 2027, 1, 10, 9, {});
    await a.open(2028, 1, 11, 9, 0); const did = await a.study(3);
    await a.open(2027, 1, 11, 9, 0); await a.study();
    const r = (await a.get("review")).filter(function (x) { return did.includes(x.k); });
    T.ok("進んでいる間に書いた字も、ふつうの日に復習が来る(1年後まで止まらない)", r.every(function (x) { return x.next <= "2027-02-10"; }), J(r));
    T.ok("フォルダ・ほかの復習・「書ける」が、こわれない", (await broken(a, "2029-01-01")).length === 0, (await broken(a, "2029-01-01")).join(" / "));
  });

  await browser.close();
  everything.push({ name, R });
}
fs.rmSync(site, { recursive: true, force: true });

const failed = everything.flatMap(function (e) { return e.R.failed().map(function (f) { return e.name + " " + f.name + " … " + f.detail; }); });
if (!wanted.length || process.env.WRITE_REPORT) {
  const all = Array.from(new Set(everything.flatMap(function (e) { return e.R.list.map(function (r) { return r.name; }); })));
  const mark = function (e, n) { const r = e.R.list.find(function (x) { return x.name === n; }); return r ? (r.pass ? "○" : "×") : "—"; };
  writeReport("test_records.md", ["# 記録が消えないかのテスト", "", "- 作った時刻: " + today(), "- 作り方: `node tools/test_records.mjs`(git の履歴から、前の版 " + VERSIONS.length + " 個を取り出して使う)",
    "- 確かめたこと: " + all.length + " / 問題: " + failed.length, "", "| 確かめたこと | " + everything.map(function (e) { return e.name; }).join(" | ") + " |", "|---|" + "---|".repeat(everything.length),
    ...all.map(function (n) { return "| " + cell(n) + " | " + everything.map(function (e) { return mark(e, n); }).join(" | ") + " |"; }),
    ...(failed.length ? ["", "## 問題", "", ...failed.map(function (f) { return "- " + cell(f.slice(0, 700)); })] : [])]);
}
console.log(failed.length ? "問題 " + failed.length : "問題なし");
process.exit(failed.length ? 1 : 0);
