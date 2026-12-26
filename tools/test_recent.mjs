// 2026-12-22 から入れた機能のうち、ほかのテストにないところを確かめるテスト(用意と動かし方は tools/test_lib.mjs)
//
//   node tools/test_recent.mjs                   Chromium と WebKit
//   node tools/test_recent.mjs chromium 一覧     場面の名前に「一覧」が入るものだけ(結果のファイルは書かない)
//
// 線の判定、線が見本に合う動き、始まりの点、見本を隠す、固定した「次の字へ」、漢字一覧の組み合わせ、「復習に入れる」と「あと◯回」、クイズの出題、
// 音声の止まり方、PCでマウスを置いたとき、例の言葉と例文、TOPに戻る、出典、ホーム画面用の設定とアイコン、復習の答えが見えないか(全部の字)。
// どの機能を、どのテストで見ているかの一覧は tools/reports/feature_checklist.md。結果は tools/reports/test_recent.md
import fs from "node:fs";
import path from "node:path";
import { randomFrom } from "./test_rule.mjs";
import { playwright, startServer, openPage, drawByMouse, makeResults, openFolders, today, cell, writeReport, ROOT } from "./test_lib.mjs";

const { server, url } = await startServer();
const wanted = process.argv.slice(2);
const names = wanted[0] ? [wanted[0]] : ["chromium", "webkit"];
const everything = [];
const J = JSON.stringify;
const CLOCK = [2026, 12, 27, 9, 0];
const DAY = function (n) { return new Date(Date.UTC(2026, 11, 27 + n)).toISOString().slice(0, 10); };
const R1 = function (k, next, step = 0, last = null) { return { k, next, step, last }; };
const hiragana = function (s) { return s.normalize("NFKC").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC").replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); }); };

for (const name of names) {
  const browser = await playwright[name].launch();
  const R = makeResults();
  console.log("=====", name);
  const scene = async function (title, options, body) {
    if (wanted[1] && !title.includes(wanted[1])) return;
    const box = await openPage(browser, url, Object.assign({ clock: CLOCK }, options));
    const page = box.page;
    page.setDefaultTimeout(6000);
    const T = {
      page, context: box.context,
      ok: function (what, pass, detail) { return R.ok(title + ": " + what, pass, detail); },
      go: async function (hash) { await page.evaluate(function (h) { location.hash = h && encodeURIComponent(h); }, hash); await page.waitForTimeout(80); },
      put: async function (store) { await page.evaluate(function (s) { for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); }, store); await page.goto("about:blank"); await page.goto(url); },
      // 枠の中の座標の点の列を、マウスで書く
      line: async function (points, up = true) {
        const at = await page.evaluate(function (points) { $("frame").scrollIntoView({ block: "nearest" }); const m = $("frame").getScreenCTM(); return points.map(function (p) { const q = new DOMPoint(p[0], p[1]).matrixTransform(m); return [q.x, q.y]; }); }, points);
        await page.mouse.move(...at[0]); await page.mouse.down();
        for (const p of at.slice(1)) await page.mouse.move(...p);
        if (up) await page.mouse.up();
      },
      model: function (i) { return page.evaluate(function (i) { return modelStrokes(current.k)[i].filter(function (p, n) { return n % 3 === 0 || n === 31; }); }, i); },
      state: function () { return page.evaluate(function () { return { count: strokeCount, miss: missCount, ink: $("ink").children.length, wrong: $("ink").querySelectorAll(".wrong").length, hint: $("hint").children.length, given: $("ink").querySelectorAll(".given").length }; }); },
    };
    try { await body(T); } catch (e) { T.ok("最後まで動く", false, e.stack.split("\n").slice(0, 4).join(" ")); }
    if (box.errors.length) T.ok("エラーが出ない", false, box.errors.slice(0, 3).join(" / "));
    await box.context.close();
  };

  // ==================== 書く ====================
  await scene("線の判定", { at: encodeURIComponent("川") }, async function (T) {
    const first = await T.model(0), third = await T.model(2);
    await T.line(first.slice().reverse());
    let s = await T.state();
    T.ok("逆向きの線は「違う」。薄くなって消える", s.count === 0 && s.miss === 1 && s.wrong === 1, J(s));
    await T.page.waitForTimeout(550);
    T.ok("違う線は、あとに残らない", (await T.state()).ink === 0);
    await T.line(third);
    T.ok("3画目を先に書くと「違う」", (await T.state()).count === 0 && (await T.state()).miss === 2);
    await T.line(first);
    s = await T.state();
    T.ok("正しく書くと次の画へ。間違えた回数は、0に戻る", s.count === 1 && s.miss === 0, J(s));
    const second = await T.model(1);
    await T.line([second[0], [second[0][0] + 0.8, second[0][1] + 0.8]]);
    T.ok("軽く触れただけの線は、数えない", (await T.state()).miss === 0 && (await T.state()).count === 1);
    await T.line(second.map(function (p) { return [p[0] + 40, p[1]]; }));
    T.ok("場所がずれすぎると「違う」", (await T.state()).count === 1);
    await T.line(second.map(function (p) { return [p[0] + 5, p[1] - 5]; }));
    T.ok("少しずれただけなら「合っている」", (await T.state()).count === 2);
    // 2本目の指と、途中で止められたとき(電話など)
    await T.line((await T.model(2)).slice(0, 5), false);
    const more = await T.page.evaluate(function () {
      const before = $("ink").children.length, at = $("frame").getBoundingClientRect();
      $("frame").dispatchEvent(new PointerEvent("pointerdown", { pointerId: 99, clientX: at.x + 20, clientY: at.y + 20, bubbles: true }));
      const second = $("ink").children.length - before;
      $("frame").dispatchEvent(new PointerEvent("pointercancel", { pointerId: drawing.id, bubbles: true }));
      return { second, drawing: drawing === null, miss: missCount, count: strokeCount };
    });
    await T.page.mouse.up();
    T.ok("2本目の指は無視する。途中で止められた線は、間違いに数えない", more.second === 0 && more.drawing && more.miss === 0 && more.count === 2, J(more));
    for (let i = 0; i < 3; i++) await drawByMouse(T.page, "wrong");
    T.ok("3回間違えると、見本が光る", (await T.state()).hint === 1);
    for (let i = 0; i < 3; i++) await drawByMouse(T.page, "wrong");
    s = await T.state();
    T.ok("6回間違えると、代わりの線が入って、先へ進める", s.count === 3 && s.given === 1 && s.hint === 0, J(s));
  });

  await scene("線が見本に合う動き", { at: encodeURIComponent("三") }, async function (T) {
    // 線が動いている間の形を、1コマずつ記録する
    const watch = function () { return T.page.evaluate(function () {
      window.__shapes = [];
      const begin = performance.now();
      (function look() {
        const p = $("ink").lastElementChild;
        if (p) { const n = p.getTotalLength(); window.__shapes.push([0, 0.5, 1].map(function (t) { const q = p.getPointAtLength(n * t); return [q.x, q.y]; })); }
        if (performance.now() - begin < 500) requestAnimationFrame(look);
      })();
    }); };
    const model = await T.model(0), mine = model.map(function (p) { return [p[0] + 6, p[1] - 7]; });
    await T.line(mine, false); await watch(); await T.page.mouse.up(); await T.page.waitForTimeout(600);
    const r = await T.page.evaluate(function () {
      const goal = modelStrokes("三")[0], far = window.__shapes.map(function (s) { return distance(s[0], goal[0]) + distance(s[2], goal[31]); });
      return { far, same: $("ink").children[0].getAttribute("d") === STROKES["三"][0] };
    });
    T.ok("動き終わると、見本とまったく同じ形", r.same);
    T.ok("ぱっと変わらず、途中の形を通って、だんだん近づく(行ったり来たりしない)", r.far[0] > 10 && r.far.at(-1) < 0.1 && r.far.filter(function (x) { return x > 0.5 && x < r.far[0] - 0.5; }).length >= 3 && r.far.every(function (x, i) { return !i || x <= r.far[i - 1] + 0.01; }), J(r.far.map(function (x) { return Math.round(x * 10) / 10; }).slice(0, 25)));
    // 動いている間に、すぐ次の画を書く
    await T.line((await T.model(1)).map(function (p) { return [p[0] - 5, p[1] + 5]; }));
    await T.line((await T.model(2)).map(function (p) { return [p[0] + 5, p[1] + 5]; }));
    T.ok("動き終わるのを待たずに、次の画を書ける", (await T.state()).count === 3);
    await T.page.waitForTimeout(400);
    T.ok("続けて書いても、全部の線が見本とぴったり重なる", await T.page.evaluate(function () { return Array.from($("ink").children).every(function (p, i) { return p.getAttribute("d") === STROKES["三"][i]; }) && $("ink").children.length === 3; }));
    await T.page.click("#clear-btn");
    await T.line(mine); await T.page.click("#clear-btn"); await T.page.waitForTimeout(400);
    T.ok("動いている途中で「消す」を押しても、線が残らない", (await T.state()).ink === 0 && (await T.state()).count === 0);
    await T.line(mine); await T.go("二"); await T.page.waitForTimeout(400);
    T.ok("動いている途中で別の字へ移っても、前の線が残らない", (await T.state()).ink === 0 && await T.page.evaluate(function () { return current.k === "二"; }));
  });

  await scene("始まりの点", { at: encodeURIComponent("田") }, async function (T) {
    const dot = function () { return T.page.evaluate(function () { const d = $("start-dot"); return { shown: d.getClientRects().length > 0 && !d.classList.contains("hidden"), x: Number(d.getAttribute("cx")), y: Number(d.getAttribute("cy")) }; }); };
    const wrong = [];
    for (let i = 0; i < 5; i++) {
      const p = await T.model(i), d = await dot();
      if (!d.shown || Math.hypot(d.x - p[0][0], d.y - p[0][1]) > 0.1) wrong.push(i + 1);
      await T.line(p.slice(0, 4), false);
      if ((await dot()).shown) wrong.push((i + 1) + "書いている間");
      await T.page.mouse.up();                         // 途中で離した線は「違う」(短すぎる)
      if (await T.page.evaluate(function () { return strokeCount; }) === i) {
        if (!(await dot()).shown) wrong.push((i + 1) + "違ったあと");
        await T.line(p);
      }
    }
    T.ok("いつも、次に書く画の始まりにある。書いている間は消えて、違ったら同じ場所にまた出る", wrong.length === 0, wrong.join("、"));
    T.ok("書き終わったら、出ない", !(await dot()).shown && (await T.state()).count === 5);
    await T.page.click("#clear-btn");
    T.ok("「消す」で、1画目に戻る", (await dot()).shown && Math.abs((await dot()).x - (await T.model(0))[0][0]) < 0.1);
    await T.page.uncheck("#show-dot");
    T.ok("チェックを外すと消える。別の字でも、開き直しても、消えたまま", !(await dot()).shown);
    await T.go("山"); const other = (await dot()).shown;
    await T.page.reload();
    T.ok("設定を覚えている", !other && !(await dot()).shown && !(await T.page.isChecked("#show-dot")));
  });

  await scene("見本を隠す", { at: encodeURIComponent("山") }, async function (T) {
    const seen = function () { return T.page.evaluate(function () { return $("model").style.display !== "none"; }); };
    T.ok("はじめは、見本が見えている。「見本を見る」は出ない", await seen() && !(await T.page.isVisible("#peek-btn")));
    await T.page.check("#hide-guide");
    T.ok("隠しても、始まりの点は出たまま", !(await seen()) && await T.page.evaluate(function () { return !$("start-dot").classList.contains("hidden"); }));
    await drawByMouse(T.page);
    T.ok("隠したままでも書ける", (await T.state()).count === 1 && !(await seen()));
    for (let i = 0; i < 3; i++) await drawByMouse(T.page, "wrong");
    T.ok("隠していても、3回間違えると、その画だけ光る", (await T.state()).hint === 1 && !(await seen()));
    await T.page.click("#peek-btn"); const peek = await seen(); await T.page.click("#peek-btn");
    T.ok("「見本を見る」は、押すたびに出たり隠れたりする", peek && !(await seen()));
    await T.page.click("#peek-btn"); await T.go("川");
    T.ok("次の字へ行くと、また隠れている", !(await seen()));
    await T.page.click("#tab-see"); const see = await seen(); await T.page.click("#tab-write");
    T.ok("「お手本」では見本が出て、「書く」に戻るとまた隠れる", see && !(await seen()));
  });

  // ==================== 説明の画面と、固定したボタン ====================
  for (const [width, height, what] of [[320, 568, "小さいスマホ"], [375, 667, "スマホ"], [667, 375, "スマホを横"], [820, 1180, "タブレット"], [1280, 800, "PC"]]) {
    await scene("固定した「次の字へ」(" + what + ")", { width, height, lang: "es" }, async function (T) {
      await T.go("today");
      const bad = await T.page.evaluate(async function () {
        const out = [];
        for (const l of ["ja", "en", "es"]) for (const k of "一語議曜銀読") {
          if (!findKanji(k)) continue;
          lang = l; lesson = { k, review: false, step: "hide", guide: false, lit: false };
          showAbout();
          const max = document.documentElement.scrollHeight - innerHeight;
          for (const y of [0, max / 2, max]) {
            window.scrollTo(0, y); await new Promise(requestAnimationFrame);
            const b = $("about-next").getBoundingClientRect(), hit = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
            if (b.top < 0 || b.bottom > innerHeight || b.height < 44 || hit !== $("about-next")) out.push(k + l + " スクロール" + Math.round(y) + " " + J(b));
          }
          const last = $("ex-list").lastElementChild.getBoundingClientRect().bottom, bar = document.querySelector(".about-bar").getBoundingClientRect().top;
          if (last > bar + 0.5) out.push(k + l + " 例文がボタンに隠れる " + last + ">" + bar);
        }
        return out;
        function J(b) { return Math.round(b.top) + "-" + Math.round(b.bottom); }
      });
      T.ok("どこまでスクロールしても、ボタンが見えて押せる。例文の最後も隠れない", bad.length === 0, bad.slice(0, 4).join(" / "));
    });
  }

  // ==================== 漢字一覧 ====================
  await scene("漢字一覧の組み合わせ", {}, async function (T) {
    const data = await T.page.evaluate(function () { return KANJI.map(function (x) {
      const plain = function (w) { return [w.replace(/\{([^|}]+)\|[^}]+\}/g, "$1"), w.replace(/\{[^|}]+\|([^}]+)\}/g, "$1")]; };
      return { k: x.k, jlpt: x.jlpt, n: STROKES[x.k].length, words: [x.k, x.yomi, x.mean.ja, x.mean.en, x.mean.es].concat(x.on.concat(x.kun).flatMap(function (r) { return [r.yomi.replace(/[\[\]]/g, ""), (r.forms || "").replace(/[\[\]]/g, "")].concat((r.words || []).flatMap(function (w) { return plain(w.w); })); })) };
    }); });
    const random = randomFrom(39), review = [];
    for (const x of data) { const r = random(); if (r < 0.3) review.push(R1(x.k, DAY(5), Math.floor(random() * 2), DAY(-1))); else if (r < 0.6) review.push(R1(x.k, DAY(9), 2 + Math.floor(random() * 2), DAY(-1))); }
    const pick = function (rate) { return data.filter(function () { return random() < rate; }).map(function (x) { return x.k; }); };
    const folders = [{ id: 1, name: "半分", kanji: pick(0.5) }, { id: 2, name: "少し", kanji: pick(0.04) }, { id: 3, name: "空", kanji: [] }];
    await T.put({ review, written: review.map(function (r) { return r.k; }), folders, today5: null });
    const state = Object.fromEntries(data.map(function (x) { const r = review.find(function (y) { return y.k === x.k; }); return [x.k, !r ? "new" : r.step >= 2 ? "can" : "doing"]; }));
    await T.go("list"); await openFolders(T.page);
    const wrong = [], counts = []; let tried = 0, some = 0;
    for (const lang of ["ja", "es"]) {
      await T.page.evaluate(function (l) { lang = l; renderList(); }, lang);
      for (const st of ["all", "can", "doing", "new"]) for (const level of ["", "5", "4", "3", "2", "1"]) for (const folder of [null, 1, 2, 3]) for (const q of ["", "みず", "コウ", "water", "agua", "学", "ぎんこう", "zzz"]) {
        const want = data.filter(function (x) { return (st === "all" || state[x.k] === st) && (!level || String(x.jlpt) === level) && (folder === null || folders[folder - 1].kanji.includes(x.k)) && (!q || x.words.some(function (w) { return hiragana(w).includes(hiragana(q)); })); });
        const got = await T.page.evaluate(function (a) {
          const press = function (sel) { const b = document.querySelector(sel); if (!b.classList.contains("active")) b.click(); };
          press('#state-tabs [data-state="' + a.st + '"]'); press('#level-tabs [data-level="' + a.level + '"]'); press('#folder-tabs [data-id="' + (a.folder === null ? "" : a.folder) + '"]');
          if ($("search-input").value !== a.q) { $("search-input").value = a.q; $("search-input").dispatchEvent(new Event("input")); }
          return { list: Array.from(document.querySelectorAll("#kanji-list button")).map(function (b) { return b.dataset.k; }), shown: isShown("kanji-list"), none: isShown("no-result"), begin: isShown("list-begin"), counts: Array.from(document.querySelectorAll("#state-tabs .count")).map(function (x) { return Number(x.textContent); }), overflow: document.documentElement.scrollWidth > innerWidth };
        }, { st, level, folder, q });
        tried++; if (want.length) some++;
        const what = [lang, st, "N" + level, "フォルダ" + folder, q].join(" ");
        if (got.list.slice().sort().join() !== want.map(function (x) { return x.k; }).sort().join() || got.shown !== want.length > 0 || got.overflow) wrong.push(what + ": " + got.list.length + "字、正しいのは" + want.length + "字");
        if (want.length === 0 && !got.none && !got.begin) wrong.push(what + ": 0字のときの文がない");
        if (got.list.some(function (k, i) { return i && data.find(function (x) { return x.k === got.list[i - 1]; }).n > data.find(function (x) { return x.k === k; }).n; })) wrong.push(what + ": 画数の順でない");
        const inLevel = data.filter(function (x) { return !level || String(x.jlpt) === level; }), c = ["can", "doing", "new"].map(function (s) { return inLevel.filter(function (x) { return state[x.k] === s; }).length; });
        if (J(got.counts) !== J([inLevel.length, ...c])) counts.push(what + " " + J(got.counts));
      }
    }
    T.ok("状態4 × レベル6 × フォルダ4 × 検索8 × 2言語(" + tried + "とおり)、全部を満たす字だけが、画数の順に出る", wrong.length === 0 && some > 300, "字が出た組み合わせ " + some + "、まちがい " + wrong.length + "個 " + wrong.slice(0, 5).join(" / "));
    T.ok("状態の字数は、いつも、選んだレベルでの数", counts.length === 0, counts.slice(0, 3).join(" / "));
  });

  // ==================== 復習に入れる・あと◯回 ====================
  const LEFT = { ja: ["あと2回 ・ 次の復習は", "あと1回 ・ 次の復習は"], en: ["2 more times · Next review: ", "1 more time · Next review: "], es: ["Faltan 2 veces · Próximo repaso: ", "Falta 1 vez · Próximo repaso: "] };
  const DATES = { ja: ["12月28日", "12月30日", "1月1日"], en: ["December 28", "December 30", "January 1"], es: ["28 de diciembre", "30 de diciembre", "1 de enero"] };
  for (const lang of ["ja", "en", "es"]) await scene("「復習に入れる」と「あと◯回」(" + lang + ")", { lang }, async function (T) {
    const see = async function (k) { await T.go(k); return T.page.evaluate(function () { return { badge: $("state-badge").textContent, note: isShown("review-note") ? $("review-note").textContent : "", on: $("done-btn").getAttribute("aria-pressed") === "true", text: $("done-btn").textContent }; }); };
    const names = await T.page.evaluate(function (l) { return [UI[l].stateNew, UI[l].stateDoing, UI[l].stateCan, UI[l].toReview]; }, lang);
    T.ok("まだの字: 「あと◯回」は出ない", J(await see("水")) === J({ badge: names[0], note: "", on: false, text: names[3] }), J(await see("水")));
    await T.page.click("#done-btn");
    T.ok("押すと「練習中」「あと2回 ・ 次の復習は(明日の日付)」", J(await see("水")) === J({ badge: names[1], note: LEFT[lang][0] + DATES[lang][0], on: true, text: "✓ " + names[3] }), J(await see("水")));
    await T.page.click("#done-btn");
    T.ok("もう一度押すと「まだ」に戻り、復習の日も消える", (await see("水")).badge === names[0] && await T.page.evaluate(function () { return localStorage.getItem("review") === "[]" && localStorage.getItem("written") === "[]"; }));
    await T.put({ written: ["一", "二", "三", "四"], review: [R1("一", DAY(3), 1, DAY(0)), R1("二", DAY(5), 0, DAY(-3)), R1("三", DAY(7), 2, DAY(0)), R1("四", DAY(30), 3, DAY(0))], today5: null });
    T.ok("1回できた字は「あと1回」", J(await see("一")) === J({ badge: names[1], note: LEFT[lang][1] + DATES[lang][1], on: true, text: "✓ " + names[3] }), J(await see("一")));
    T.ok("年をまたいでも、日付が正しい", (await see("二")).note === LEFT[lang][0] + DATES[lang][2], J(await see("二")));
    const can = [await see("三"), await see("四")];
    T.ok("「書ける」の字には、「あと◯回」は出ない", can.every(function (x) { return x.badge === names[2] && x.note === "" && x.on; }), J(can));
    await T.go("三"); await T.page.click("#done-btn"); await T.page.click("#done-btn");
    T.ok("【決めた動き】「書ける」の字を1回押して外し、もう一度押すと、「あと2回」からやり直しになる", J(await see("三")) === J({ badge: names[1], note: LEFT[lang][0] + DATES[lang][0], on: true, text: "✓ " + names[3] }), J(await see("三")));
    T.ok("画面の幅に入る", await T.page.evaluate(function () { return document.documentElement.scrollWidth <= innerWidth; }));
  });

  // ==================== クイズの出題 ====================
  await scene("クイズの出題", {}, async function (T) {
    const bad = await T.page.evaluate(function () {
      const all = KANJI.map(function (x) { return x.k; }), out = [];
      for (let d = 0; d <= 6; d++) for (let c = 0; c <= 6; c++) for (let miss = 0; miss < 3; miss++) {
        written = new Set(all.slice(0, d + c));
        reviews = new Map(all.slice(0, d + c).map(function (k, i) { return [k, { next: "2027-01-01", step: i < d ? i % 2 : 2 + i % 2, last: null }]; }));
        quizMissed = new Set(miss === 0 ? [] : miss === 1 ? all.slice(Math.max(0, d - 1), d + 1) : [all[400]]);
        const ks = quizItems().map(function (x) { return x.k; }), n = { doing: 0, can: 0, new: 0 };
        ks.forEach(function (k) { n[stateOf(k)]++; });
        // 決まり: 練習中3問・書ける2問。足りなければ、もう片方から。それでも足りなければ「まだ」から
        const doing = Math.min(d, Math.max(3, 5 - c)), can = Math.min(c, Math.max(2, 5 - d));
        if (new Set(ks).size !== 5 || n.doing !== doing || n.can !== can || n.new !== 5 - doing - can) out.push("練習中" + d + "・書ける" + c + ": " + JSON.stringify(n));
        for (const k of quizMissed) if (d + c > 0 && (stateOf(k) !== "new" || n.new > 0) && !ks.includes(k)) out.push("間違えた字「" + k + "」が出ない(練習中" + d + "・書ける" + c + ")");
      }
      return out;
    });
    T.ok("練習中0〜6字 × 書ける0〜6字: 決まりどおりの数で5問。前に間違えた字が、必ず入る", bad.length === 0, bad.slice(0, 4).join(" / "));
    await T.put({ written: [], review: [], quizMissed: [] });
    const first = await T.page.evaluate(function () { const n = {}; for (let i = 0; i < 400; i++) for (const x of quizItems()) n[x.jlpt] = (n[x.jlpt] || 0) + 1; return n; });
    R.note = R.note || {}; R.note.quiz = first;  // はじめての人には、どのレベルの字が出るか(参考)
  });

  // ==================== 音声 ====================
  await scene("音声の止まり方", { lang: "en" }, async function (T) {
    await T.page.evaluate(function () {  // 作られた音を全部覚えておく
      const Real = window.Audio;
      window.__sounds = [];
      window.Audio = function (src) { const a = new Real(src); window.__sounds.push(a); return a; };
    });
    const playing = function () { return T.page.evaluate(function () { return window.__sounds.map(function (a) { return a.paused ? "" : decodeURIComponent(a.src.split("/").pop()); }).filter(Boolean); }); };
    await T.go("学");
    const files = await T.page.evaluate(function () { return Array.from(document.querySelectorAll("#kanji-screen .speak")).map(function (b) { return b.dataset.audio + ".mp3"; }); });
    const buttons = T.page.locator("#kanji-screen .speak");
    T.ok("画面のボタンが、1つずつ、その行の言葉の音を鳴らす", await T.page.evaluate(function () {
      return Array.from(document.querySelectorAll("#kanji-screen .word")).every(function (row) { const b = row.querySelector(".speak"); if (!b) return true; const w = current.on.concat(current.kun).flatMap(function (r) { return r.words || []; }).find(function (w) { return w.audio === b.dataset.audio; }); const kana = w.w.replace(/\{[^|}]+\|([^}]+)\}/g, "$1"); return b.getAttribute("aria-label") === "Listen " + kana && row.textContent.includes(w.en); });
    }) && files.length >= 2, J(files));
    for (let i = 0; i < 6; i++) await buttons.nth(i % files.length).click();
    let now = await playing();
    T.ok("6回続けて別の音を押しても、鳴っているのは最後の1つだけ", now.length === 1 && now[0] === files[5 % files.length], J(now));
    await buttons.nth(0).click(); await buttons.nth(0).click();
    now = await playing();
    T.ok("同じ音を2回押すと、はじめから1つだけ鳴る", now.length === 1 && now[0] === files[0], J(now));
    await T.go("list"); T.ok("一覧へ戻ると、止まる", (await playing()).length === 0);
    await T.go("学"); await buttons.nth(0).click(); await T.go("校");
    T.ok("別の字へ行くと、止まる", (await playing()).length === 0);
    await T.go("today"); await T.page.evaluate(function () { lesson.step = "hide"; lesson.guide = false; showAbout(); });
    await T.page.locator("#lesson-about .speak").first().click();
    const during = (await playing()).length;
    await T.page.click("#lesson-back"); await T.page.waitForTimeout(80);
    T.ok("説明の画面で鳴らして「← ホーム」で、止まる", during === 1 && (await playing()).length === 0);
  });

  // ==================== PC でマウスを置いたとき ====================
  const wordLook = function () {
    return Array.from(document.querySelectorAll("#on-list .word, #kun-list .word")).map(function (row) {
      const op = function (sel) { const el = row.querySelector(sel); return el && el.getClientRects().length ? Number(getComputedStyle(el).opacity) : null; };
      return { jp: op(".jp"), alt: op(".alt"), tr: op(".tr"), text: row.querySelector(".alt") ? row.querySelector(".alt").textContent : null, top: Math.round(row.getBoundingClientRect().top + window.scrollY), height: row.getBoundingClientRect().height, x: row.querySelector(".speak") ? row.querySelector(".speak").getBoundingClientRect().x : 0 };
    });
  };
  for (const lang of ["ja", "en", "es"]) await scene("PCでマウスを置く(" + lang + ")", { width: 1280, height: 900, touch: false, lang }, async function (T) {
    const bad = [];
    for (const k of "学水行語") {
      await T.go(k);
      await T.page.mouse.move(5, 5); await T.page.waitForTimeout(200);
      const rows = T.page.locator("#on-list .word, #kun-list .word"), n = await rows.count();
      const before = await T.page.evaluate(wordLook);
      const words = await T.page.evaluate(function () { return current.on.concat(current.kun).flatMap(function (r) { return r.words || []; }).map(function (w) { return lang === "es" && w.es ? w.es : w.en; }); });
      if (!before.every(function (r) { return r.jp === 1 && r.alt === 0 && r.tr === null; })) bad.push(k + " はじめ " + J(before));
      for (let i = 0; i < n; i++) {
        await rows.nth(i).hover(); await T.page.waitForTimeout(230);
        const on = await T.page.evaluate(wordLook);
        if (!on.every(function (r, j) { return j === i ? r.jp === 0 && r.alt === 1 && r.text === words[j] : r.jp === 1 && r.alt === 0; })) bad.push(k + " " + i + "行目 " + J(on));
        if (on.some(function (r, j) { return r.top !== before[j].top || r.height !== before[j].height || r.x !== before[j].x; })) bad.push(k + " " + i + "行目で、行やボタンが動く");
      }
      await T.page.mouse.move(5, 5); await T.page.waitForTimeout(230);
      if (!(await T.page.evaluate(wordLook)).every(function (r) { return r.jp === 1 && r.alt === 0; })) bad.push(k + " 離しても戻らない");
    }
    T.ok("マウスを置いた言葉だけが意味に変わり、離すと戻る。行もボタンも動かない", bad.length === 0, bad.slice(0, 2).join(" / "));
    if (name === "chromium") {
      await T.page.focus("#tab-see"); for (let i = 0; i < 12; i++) { await T.page.keyboard.press("Tab"); if (await T.page.evaluate(function () { return document.activeElement.classList.contains("word"); })) break; }
      await T.page.waitForTimeout(230);
      T.ok("Tab キーで選んでも、意味に変わる", await T.page.evaluate(function () { const r = document.activeElement; return r.classList.contains("word") && getComputedStyle(r.querySelector(".alt")).opacity === "1"; }));
    }
  });
  for (const [what, width, height] of [["スマホ", 375, 667], ["タブレット", 820, 1180]]) for (const lang of ["ja", "en", "es"]) await scene(what + "では切り替わらない(" + lang + ")", { width, height, touch: true, lang, context: { isMobile: true } }, async function (T) {
    await T.go("学");
    const row = T.page.locator("#on-list .word .jp, #kun-list .word .jp").first();
    const before = await T.page.evaluate(wordLook);
    await row.tap(); await T.page.waitForTimeout(250);
    const after = await T.page.evaluate(wordLook);
    T.ok("さわっても日本語のまま。意味は" + (lang === "ja" ? "出ない" : "右に出ている"), [before, after].every(function (l) { return l.every(function (r) { return r.jp === 1 && r.alt === null && (lang === "ja" ? r.tr === null : r.tr === 1); }); }), J(after.slice(0, 2)));
  });

  // ==================== 例の言葉と例文 ====================
  await scene("例の言葉と例文", {}, async function (T) {
    const bad = await T.page.evaluate(function () {
      const out = [], plain = function (s) { return s.replace(/\{([^|}]+)\|[^}]+\}/g, "$1"); };
      for (const l of ["ja", "en", "es"]) {
        lang = l;
        for (const x of KANJI) {
          renderKanjiInfo(x);
          const words = x.on.concat(x.kun).flatMap(function (r) { return r.words || []; }), rows = Array.from(document.querySelectorAll("#on-list .word, #kun-list .word"));
          const noRt = function (el) { const c = el.cloneNode(true); c.querySelectorAll("rt").forEach(function (r) { r.remove(); }); return c.textContent; };
          if (words.length === 0) out.push(x.k + l + " 例の言葉がない");
          if (rows.length !== words.length) out.push(x.k + l + " 言葉の数");
          rows.forEach(function (row, i) {
            const jp = noRt(row.querySelector(".jp") || row).trim(), tr = row.querySelector(".tr");
            if (jp !== plain(words[i].w)) out.push(x.k + l + " " + jp);
            if (l === "ja" ? !!tr : !tr || tr.textContent !== (words[i][l] || words[i].en) || !tr.textContent.trim()) out.push(x.k + l + " 訳 " + words[i].w);
            if (row.querySelectorAll(".speak").length !== (words[i].audio ? 1 : 0)) out.push(x.k + l + " 音声のボタン");
          });
          const s = Array.from(document.querySelectorAll("#ex-list .sentence"));
          if (s.length === 0 || s.length !== x.ex.length) out.push(x.k + l + " 例文の数");
          s.forEach(function (el, i) {
            const c = el.querySelector(".ja").cloneNode(true); c.querySelectorAll("rt, .tag").forEach(function (r) { r.remove(); });
            if (c.textContent !== plain(x.ex[i].ja)) out.push(x.k + l + " 例文 " + c.textContent);
            const tr = el.querySelector(".tr");
            if (l === "ja" ? !!tr : !tr || tr.textContent !== x.ex[i][l] || !tr.textContent.trim()) out.push(x.k + l + " 例文の訳");
            if (!plain(x.ex[i].ja).includes(x.k)) out.push(x.k + l + " 例文に、その字がない");
          });
          if (x.ex.some(function (e) { return words.some(function (w) { return e.ja.includes(w.w); }); }) && !document.querySelector("#ex-list b")) out.push(x.k + l + " 太字がない");
        }
      }
      return out;
    });
    T.ok("442字 × 3つの言語: 言葉も例文も1つ以上あり、データのとおりに出る。訳は、日本語では出ず、英語とスペイン語では空でない。例の言葉は太字", bad.length === 0, bad.length + "個 " + bad.slice(0, 8).join(" / "));
  });

  await scene("次はこれ", {}, async function (T) {
    const bad = await T.page.evaluate(function () {
      const out = [];
      for (const l of ["ja", "en", "es"]) { lang = l; for (const x of KANJI) { current = x; showRelated(); const b = Array.from($("related-list").children); if (b.length !== 3 || b.some(function (y) { return Array.from(y.textContent).length !== 1 || y.textContent !== y.dataset.k || !findKanji(y.dataset.k) || y.dataset.k === x.k; }) || new Set(b.map(function (y) { return y.dataset.k; })).size !== 3) out.push(x.k + l); } }
      return out;
    });
    T.ok("442字 × 3つの言語: いつも、ちがう3つの字が、漢字だけで出る(自分の字は出ない)", bad.length === 0, bad.slice(0, 10).join(" "));
    T.ok("「昭」の例の言葉に「昭和」がある", await T.page.evaluate(function () { return findKanji("昭").on.some(function (r) { return r.words.some(function (w) { return w.w === "{昭和|しょうわ}"; }); }); }));
    await T.go("");
    T.ok("なくした「機械の声」(ブラウザの読み上げ)を、どこでも使っていない", await T.page.evaluate(function () { return !Array.from(document.scripts).some(function (x) { return /speechSynthesis/.test(x.textContent); }); }));
    T.ok("なくした「今日の1字」が、最初の画面に残っていない", !(await T.page.innerText("#home-screen")).includes("今日の1字") && await T.page.evaluate(function () { return localStorage.getItem("todayKanji") === null; }));
  });

  // ==================== TOPに戻る ====================
  await scene("TOPに戻る", { at: "list" }, async function (T) {
    const shown = function () { return T.page.evaluate(function () { return !$("top-btn").classList.contains("hidden") && $("top-btn").getClientRects().length > 0; }); };
    const to = async function (y) { await T.page.evaluate(function (y) { window.scrollTo(0, y); }, y); await T.page.waitForTimeout(80); };
    T.ok("一番上では、出ない", !(await shown()));
    await to(500); const half = await shown(); await to(700);
    T.ok("画面1つ分より下に行くと、出る", !half && await shown());
    await to(1e6);
    const press = async function () { const t = Date.now(); await T.page.click("#top-btn"); await T.page.waitForFunction(function () { return window.scrollY === 0; }); return Date.now() - t; };
    const ms = await press(); await T.page.waitForTimeout(80);
    T.ok("一番下からでも、1秒以内に戻る。戻ったら消える", ms < 1000 && !(await shown()), ms + "ミリ秒");
    await to(5000); await openFolders(T.page); await to(5000);
    await T.page.evaluate(function () { $("folder-add").click(); }); await T.page.waitForTimeout(60);
    T.ok("ポップアップが出ている間は、消える", !(await shown()));
    await T.page.click("#folder-cancel"); await T.page.waitForTimeout(100);
    await to(8000); await T.page.click("#top-btn"); await T.page.waitForTimeout(120);
    await T.page.mouse.move(100, 300); await T.page.mouse.down(); await T.page.mouse.up(); await T.page.waitForTimeout(700);
    T.ok("戻っている途中で画面にさわると、そこで止まる", await T.page.evaluate(function () { return window.scrollY > 0; }) || await T.page.evaluate(function () { return !isShown("list-screen"); }));
    if (!(await T.page.evaluate(function () { return isShown("list-screen"); }))) await T.go("list");
    await T.page.emulateMedia({ reducedMotion: "reduce" }); await to(8000);
    await T.page.evaluate(function () { $("top-btn").click(); });
    T.ok("動きを減らす設定の人には、すぐに一番上", await T.page.evaluate(function () { return window.scrollY === 0; }));
  });

  // ==================== 出典・ホーム画面 ====================
  for (const lang of ["ja", "en", "es"]) await scene("出典(" + lang + ")", { lang }, async function (T) {
    await T.page.click("#credits-link"); await T.page.waitForTimeout(80);
    const c = await T.page.evaluate(function () { return { text: $("credits-screen").innerText, empty: Array.from($("credits-screen").querySelectorAll("p, h2, h3")).filter(function (p) { return !p.textContent.trim(); }).length,
      links: Array.from($("credits-screen").querySelectorAll("a")).map(function (a) { return [a.href, a.target, a.rel, a.getBoundingClientRect().height]; }), wide: document.documentElement.scrollWidth > innerWidth }; });
    const need = ["KANJIDIC", "JMdict", "JmdictFurigana", "JLPT", "Jonathan Waller", "kanji-data", "David Gouveia", "KanjiVG", "Ulrich Apel", "Kanji alive", "EDRDG", "CC BY-SA 4.0", "CC BY-SA 3.0", "CC BY 4.0", "MIT"], ai = lang === "en" ? "AI" : lang === "es" ? "IA" : "AI";
    T.ok("使っているデータの出典とライセンスが、全部ある(例文と訳がAIのことも)", need.concat(ai).every(function (w) { return c.text.includes(w); }) && c.empty === 0 && !c.wide, need.filter(function (w) { return !c.text.includes(w); }).join());
    T.ok("リンクは、どれも https で、新しいタブで開く", c.links.length === 12 && c.links.every(function (l) { return l[0].startsWith("https://") && l[1] === "_blank" && l[2].includes("noopener"); }), J(c.links.map(function (l) { return l[0]; })));
    await T.page.click("#credits-back"); await T.page.waitForTimeout(80);
    T.ok("「← ホーム」で戻る", await T.page.evaluate(function () { return isShown("home-screen"); }));
  });
  await scene("ホーム画面用の設定", { lang: "ja" }, async function (T) {
    const head = await T.page.evaluate(async function () {
      const link = function (rel) { return document.querySelector('link[rel="' + rel + '"]').href; };
      const m = await (await fetch(link("manifest"))).json(), size = async function (src) { const img = new Image(); img.src = src; await img.decode(); const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const x = c.getContext("2d"); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, img.width, img.height).data; let clear = 0, colors = new Set(); for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 255) clear++; colors.add(d[i] >> 4 << 8 | d[i + 1] >> 4 << 4 | d[i + 2] >> 4); } return [img.width, img.height, clear, colors.size]; };
      return { m, icons: await Promise.all(m.icons.map(async function (i) { return [i.sizes, i.purpose || "", ...await size(new URL(i.src, link("manifest")).href)]; })), apple: await size(link("apple-touch-icon")), title: document.querySelector('meta[name="apple-mobile-web-app-title"]').content, theme: document.querySelector('meta[name="theme-color"]').content, viewport: document.querySelector('meta[name="viewport"]').content };
    });
    T.ok("設定(manifest)が読めて、アプリのように開く。名前と色もある", head.m.display === "standalone" && head.m.name === "Kanji" && head.m.short_name === "Kanji" && head.m.start_url === "./" && head.m.scope === "./" && head.m.background_color === head.theme && head.m.theme_color === head.theme && head.title === "Kanji" && head.viewport.includes("viewport-fit=cover"), J(head.m));
    T.ok("Android 用のアイコン: 192・512・丸く切られる用の512。書いてある大きさと、ほんとうの大きさが同じ。透明や真っ白でない", head.icons.length === 3 && head.icons.every(function (i) { return i[0] === i[2] + "x" + i[3] && i[4] === 0 && i[5] > 3; }) && head.icons.some(function (i) { return i[1] === "maskable" && i[2] === 512; }) && head.icons.some(function (i) { return i[0] === "192x192"; }), J(head.icons));
    T.ok("iPhone 用のアイコン: 180px で、透明なところがない", head.apple[0] === 180 && head.apple[1] === 180 && head.apple[2] === 0 && head.apple[3] > 3, J(head.apple));
    await T.page.click("#home-link");
    T.ok("「ホーム画面に追加する方法」に、iPhone と Android の手順が出る", (await T.page.innerText("#home-popup")).includes("iPhone (Safari)") && (await T.page.innerText("#home-android")).length > 5 && (await T.page.innerText("#home-iphone")).length > 5);
  });
  if (name === "chromium") await scene("ホーム画面から開いたとき", { lang: "ja" }, async function (T) {
    await T.context.addInitScript(function () { Object.defineProperty(navigator, "standalone", { value: true }); });
    await T.page.reload();
    T.ok("「ホーム画面に追加する方法」は、もう出ない", !(await T.page.isVisible("#home-link")) && await T.page.isVisible("#credits-link"));
    await T.go("today");
    T.ok("ブラウザの「戻る」がなくても、「← ホーム」で戻れる", await T.page.isVisible("#lesson-back"));
  });

  // ==================== 復習の答え ====================
  for (const lang of ["ja", "en", "es"]) await scene("復習の答えが見えない(" + lang + ")", { lang }, async function (T) {
    const found = await T.page.evaluate(async function () {
      const out = { bad: [], title: [], again: [] };
      const seen = function (el) { return el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden"; };
      const look = function (k, what) {
        const all = [document.body.innerText];
        document.body.querySelectorAll("*").forEach(function (el) {
          if (!seen(el)) return;
          for (const a of ["aria-label", "title", "alt", "placeholder", "value", "href"]) if (el.getAttribute(a)) all.push(decodeURIComponent(el.getAttribute(a)));
        });
        if (all.join("\n").includes(k)) out.bad.push(k + "(" + what + ")");
        if ($("model").getClientRects().length || $("start-dot").getClientRects().length || $("hint").children.length) out.bad.push(k + " 見本か点(" + what + ")");
        if (decodeURIComponent(location.href).includes(k)) out.bad.push(k + " URL");
        if (document.title.includes(k)) out.title.push(k);
      };
      showHome(); showLesson();
      for (const x of KANJI) {
        const k = x.k;
        written = new Set([k]);
        reviews = new Map([[k, { next: dayKey(0), step: 1, last: dayKey(-3) }]]);
        today5 = { day: dayKey(0), kanji: [k], review: [k], done: [], at: "", step: "", can: [] };
        showHome();
        if ($("five-list").textContent.trim() !== "?") out.bad.push(k + "(最初の画面)");
        showLesson();
        look(k, "書く前");
        const n = STROKES[k].length;
        for (let i = 0; i < n - 1; i++) nextStroke();   // 最後の1画の前まで
        look(k, "最後の1画の前");
        // 書いた線のほかに、形が出ていないか: 書く欄に見えているのは、十字の線だけ(線は nextStroke では増えない)
        if ($("ink").children.length) out.bad.push(k + " 線");
        nextStroke();
        if (!$("lesson-write").innerText.includes(k) && (x.on.concat(x.kun).some(function (r) { return (r.words || []).slice(0, 1).some(function (w) { return w.w.includes(k); }); }))) out.again.push(k);
      }
      return out;
    });
    T.ok("442字ぜんぶ、最初の画面でも、書く前でも、最後の1画の前でも、画面・読み上げ・URL に答えが出ない", found.bad.length === 0, found.bad.length + "個 " + found.bad.slice(0, 10).join(" "));
    T.ok("書き終わったら、答えが見える", found.again.length === 0, found.again.slice(0, 10).join(""));
    T.ok("ブラウザのタブの名前にも、答えが出ない", found.title.length === 0, Array.from(new Set(found.title)).join("、") + " の復習のとき、タブの名前「漢字アプリ」に入っている");
  });

  await browser.close();
  everything.push({ name, R });
}
server.close();

const failed = everything.flatMap(function (e) { return e.R.failed().map(function (f) { return e.name + " " + f.name + " … " + f.detail; }); });
for (const e of everything) if (e.R.note) console.log(e.name, J(e.R.note));
if (!wanted.length || process.env.WRITE_REPORT) {
  const all = Array.from(new Set(everything.flatMap(function (e) { return e.R.list.map(function (r) { return r.name; }); })));
  const mark = function (e, n) { const r = e.R.list.find(function (x) { return x.name === n; }); return r ? (r.pass ? "○" : "×") : "—"; };
  writeReport("test_recent.md", ["# 12月22日から入れた機能のテスト(ほかのテストにないところ)", "", "- 作った時刻: " + today(), "- 作り方: `node tools/test_recent.mjs`", "- 確かめたこと: " + all.length + " / 問題: " + failed.length,
    "", "| 確かめたこと | " + everything.map(function (e) { return e.name; }).join(" | ") + " |", "|---|" + "---|".repeat(everything.length),
    ...all.map(function (n) { return "| " + cell(n) + " | " + everything.map(function (e) { return mark(e, n); }).join(" | ") + " |"; }),
    ...(failed.length ? ["", "## 問題", "", ...failed.map(function (f) { return "- " + cell(f.slice(0, 600)); })] : [])]);
}
console.log(failed.length ? "問題 " + failed.length : "問題なし");
process.exit(failed.length ? 1 : 0);
