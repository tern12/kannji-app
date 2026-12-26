// 最初の画面・今日の5字・復習のテスト(用意と動かし方は tools/test_lib.mjs)
//
//   node tools/test_today.mjs             Chromium と WebKit
//   node tools/test_today.mjs chromium    1つだけ(結果のファイルは、WRITE_REPORT=1 を付けたときだけ書く)
//
// 時計を進めて、1・3・7・30日後に復習が出るか、前からある記録が消えないか、復習の字の答えが見えないか、
// 「戻る」で正しい画面に行くか、幅375pxで「はじめる」まで見えるか、オフラインで動くか などを確かめる。
// ほかの端末・クラウドとのことは test_cloud.mjs、2つのタブのことは test_two_tabs.mjs。結果は tools/reports/test_today.md
import { playwright, startServer, openPage, makeResults, studyOne, today, cell, writeReport } from "./test_lib.mjs";

const { server, url } = await startServer();
const wanted = process.argv.slice(2);
const names = wanted.length ? wanted : ["chromium", "webkit"];
const everything = [];
const J = JSON.stringify;
const FIRST = new Date(2026, 0, 28, 9, 0);  // 時計を動かすテストの、1日目。月をまたぐように
const DAY = function (n) { const d = new Date(FIRST.getFullYear(), FIRST.getMonth(), FIRST.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const R1 = function (k, next, step = 0, last = null) { return { k, next, step, last }; };

for (const name of names) {
  const browser = await playwright[name].launch();
  const R = makeResults();
  console.log("=====", name);
  const scenes = [];

  // 1つの場面。時計は、FIRST から始める。T.day(n) で、n 日目にして開き直す
  const scene = function (title, options, body) {
    scenes.push(async function () {
      const box = await openPage(browser, url, Object.assign({ lang: "" }, options));
      const page = box.page;
      page.setDefaultTimeout(6000);
      const T = {
        page, context: box.context,
        ok: function (what, pass, detail) { R.ok(title + ": " + what, pass, detail); },
        // now: 時計だけを進める(開いたまま日が変わったとき)
        now: function (n, hour = 9) { return page.clock.setFixedTime(new Date(FIRST.getFullYear(), FIRST.getMonth(), FIRST.getDate() + n, hour, 0)); },
        day: async function (n) { await T.now(n); await page.goto("about:blank"); await page.goto(url); },
        put: function (store) { return page.evaluate(function (s) { for (const k in s) localStorage.setItem(k, typeof s[k] === "string" ? s[k] : JSON.stringify(s[k])); }, store); },
        get: function (key) { return page.evaluate(function (key) { return JSON.parse(localStorage.getItem(key)); }, key); },
        go: async function (hash) { await page.evaluate(function (h) { location.hash = h && encodeURIComponent(h); }, hash); await page.waitForTimeout(60); },
        tap: async function (target) { await page.click(target); await page.waitForTimeout(80); },
        back: async function () { await page.goBack(); await page.waitForTimeout(100); },
        text: function (id) { return page.innerText("#" + id); },
        shown: function (id) { return page.evaluate(function (id) { return document.getElementById(id).getClientRects().length > 0; }, id); },
        screen: function () { return page.evaluate(function () { return SCREENS.filter(isShown).join() + (isShown("kanji-screen") ? ":" + current.k : ""); }); },
        five: async function () { return (await page.innerText("#five-list")).replace(/\s/g, ""); },  // 「??一入」や「一✓入✓」
        // 今の1回を、最後まで書く(線は画面の中で入れる)。lit なら、見本を光らせる
        write: function (lit = false) { return page.evaluate(function (lit) { if (lit) showHint(); while (strokeCount < STROKES[current.k].length) nextStroke(); }, lit); },
        // 今の字を、最後まで終わらせて、次の字へ。lit なら、見本なしの回で光らせる
        study: function (lit = false) { return page.evaluate(studyOne, lit); },
        // 1字を書き終わったあと、説明の画面が出るのを待つ
        about: function () { return page.waitForSelector("#lesson-about:not(.hidden)"); },
        // 今日の字を全部。lit は、「もう一度」にする字
        studyAll: async function (lit = "") {
          await T.go("today");
          const did = [];
          while (await page.evaluate(function () { return !!lesson; })) did.push(await T.study(lit.includes(await page.evaluate(function () { return lesson.k; }))));
          return did.join("");
        },
        // 今の字の i 番目の画を、マウスで書く
        draw: async function (i, reverse = false) {
          const points = await page.evaluate(function (i) {
            const m = $("frame").getScreenCTM(), p = $("model").children[i], total = p.getTotalLength();
            return Array.from({ length: 14 }, function (_, n) { const q = p.getPointAtLength(total * n / 13).matrixTransform(m); return [q.x, q.y]; });
          }, i);
          if (reverse) points.reverse();
          await page.mouse.move(...points[0]); await page.mouse.down();
          for (const p of points.slice(1)) await page.mouse.move(...p);
          await page.mouse.up();
        },
        drawAll: async function () { const n = await page.evaluate(function () { return STROKES[current.k].length; }); for (let i = 0; i < n; i++) await T.draw(i); },
      };
      try {
        await page.clock.install({ time: FIRST });
        await T.put(Object.assign({ lang: options.lang || "ja" }, options.records));
        await T.day(0);
        await body(T);
      } catch (e) { T.ok("最後まで動く", false, e.stack.split("\n").slice(0, 5).join(" ")); }
      if (box.errors.length) T.ok("エラーが出ない", false, box.errors.join(" / "));
      await box.context.close();
    });
  };
  const reviews = async function (T) { return Object.fromEntries((await T.get("review")).map(function (r) { return [r.k, r]; })); };

  // ---------- 1. 最初の画面 ----------
  const WANT = {
    ja: ["指で書いて、漢字を覚えよう", "今日の5字", "はじめる", "N5 0/79字", "書ける漢字 0字", "漢字一覧", "クイズ"],
    en: ["Learn kanji by writing with your finger", "Today's 5 kanji", "Start", "N5 0/79 kanji", "Kanji I can write: 0", "All kanji", "Quiz"],
    es: ["Aprende kanji escribiendo con el dedo", "Los 5 kanji de hoy", "Empezar", "N5 0/79 kanji", "Kanji que sé escribir: 0", "Todos los kanji", "Quiz"],
  };
  for (const lang of ["ja", "en", "es"]) {
    scene("最初の画面(" + lang + ")", { lang, height: 553, fakeAuth: true }, async function (T) {  // 553px: 高さ667pxの iPhone の Safari で、上下のバーを引いた高さ
      const ids = ["tagline", "five-title", "begin-btn", "progress", "can-link", "list-link", "quiz-link"];
      const texts = [];
      for (const id of ids) texts.push(await T.text(id));
      T.ok("文字が決めたとおり", J(texts) === J(WANT[lang]), J(texts));
      const order = await T.page.evaluate(function () { return ["login-btn", "tagline", "five-title", "five-list", "begin-btn", "progress-btn", "can-link", "list-link", "quiz-link", "credits-link"].map(function (id) { return $(id).getBoundingClientRect().top; }); });
      T.ok("上から、決めた順番に並ぶ", order.every(function (y, i) { return !i || y > order[i - 1]; }), J(order));
      T.ok("はじめは、N5 の画数の少ない5字", await T.five() === "一入九七十", await T.five());
      const look = await T.page.evaluate(function () {
        const seen = Array.from(document.querySelectorAll("button, a")).filter(function (b) { return b.getClientRects().length; });
        return { dark: seen.filter(function (b) { return getComputedStyle(b).backgroundColor === "rgb(51, 51, 51)"; }).map(function (b) { return b.id; }).join(),
                 bottom: $("begin-btn").getBoundingClientRect().bottom, height: innerHeight, wide: document.documentElement.scrollWidth - innerWidth, scroll: scrollY };
      });
      T.ok("濃いベタのボタンは「はじめる」だけ", look.dark === "begin-btn", look.dark);
      T.ok("幅375px・高さ553pxで、「はじめる」までスクロールしないで見える。横にはみ出さない", look.bottom <= look.height && look.wide <= 0 && look.scroll === 0, J(look));
      T.ok("検索・状態・レベル・フォルダ・一覧・TOPのボタンは、ここには出ない", (await Promise.all(["search-input", "state-tabs", "level-tabs", "folder-toggle", "folder-tabs", "kanji-list", "top-btn"].map(T.shown))).every(function (x) { return !x; }) && await T.page.locator("#home-screen #search-input, #home-screen .kanji-list").count() === 0);
      await T.put({ streak: { day: DAY(-1), count: 128 }, written: Array.from("水木") }); await T.day(0);
      await T.page.evaluate(function () { loginError = "loginError"; renderAccount(); });
      T.ok("連続記録と、ログインのエラーが出ていても、「はじめる」まで見える", (await T.text("progress-btn")).includes("128") && await T.page.evaluate(function () { return $("begin-btn").getBoundingClientRect().bottom <= innerHeight; }));
      await T.tap("#list-link");
      T.ok("「漢字一覧」に、検索・状態・レベル・フォルダ・一覧がある", (await Promise.all(["search-input", "list-title", "state-tabs", "level-tabs", "folder-toggle", "kanji-list"].map(T.shown))).every(Boolean) && !(await T.shown("folder-bar")));
      await T.tap("#folder-toggle");
      T.ok("「フォルダ ▾」を押すと、フォルダの行が出る", await T.shown("folder-tabs") && await T.shown("folder-add"));
    });
  }
  scene("学ぶレベル", {}, async function (T) {
    await T.tap("#progress-btn");
    const list = await T.page.locator("#level-choices button").allInnerTexts();
    T.ok("進み具合を押すと、N5〜N1 が出て、N5 が選ばれている", list.map(function (x) { return x.slice(0, 2); }).join() === "N5,N4,N3,N2,N1" && (await T.text("level-choices")).includes("N5") && await T.page.locator("#level-choices .active").getAttribute("data-level") === "5", list.join());
    await T.back();
    T.ok("スマホの「戻る」で、ポップアップだけが閉じる", !(await T.shown("level-popup")) && await T.shown("home-screen"));
    await T.tap("#progress-btn"); await T.tap('#level-choices [data-level="3"]');
    const three = await T.five();
    T.ok("N3 を選ぶと、今日の5字と進み具合が N3 になる", !(await T.shown("level-popup")) && (await T.text("progress")).startsWith("N3 0/") && await T.page.evaluate(function (ks) { return ks.length === 5 && Array.from(ks).every(function (k) { return findKanji(k).jlpt === 3; }); }, three), three);
    await T.day(0);
    T.ok("開き直しても、選んだレベルと5字が残る", await T.five() === three && (await T.text("progress")).startsWith("N3 "));
    await T.go("today"); await T.study(); await T.go("");
    await T.tap("#progress-btn"); await T.tap('#level-choices [data-level="5"]');
    T.ok("途中でレベルを変えると、書き終わった字は残り、まだの字だけが入れかわる", await T.five() === three[0] + "✓一入九七", await T.five());
    T.ok("「漢字一覧」のレベルの絞り込みは、変わらない", await T.page.evaluate(function () { return levelFilter; }) === "");
  });
  scene("新しい字がなくなったら", {}, async function (T) {
    const byLevel = await T.page.evaluate(function () { const o = {}; for (const x of sortedKanji()) (o[x.jlpt] = o[x.jlpt] || []).push(x.k); return o; });
    const far = function (ks) { return ks.map(function (k) { return R1(k, DAY(50)); }); };
    const five = async function (ks, level = "5") { await T.put({ written: ks, review: far(ks), today5: "null", studyLevel: level }); await T.day(0); return T.five(); };
    let got = await five(byLevel[5].slice(0, -2));
    T.ok("N5 の残りが2字なら、3字を N4 の画数の少ない字から足す", got === byLevel[5].slice(-2).join("") + byLevel[4].slice(0, 3).join(""), got);
    got = await five(byLevel[1].concat(byLevel[2]), "2");
    T.ok("選んだレベルから N1 まで終わったら、残りのレベル(N5 から)に戻る", got === byLevel[5].slice(0, 5).join(""), got);
    const all = Object.values(byLevel).flat();
    await five(all);
    T.ok("全部「書けた」で、復習の日の字もないときは、文だけが出る", await T.shown("five-none") && !(await T.shown("five-list")) && !(await T.shown("begin-btn")) && (await T.text("five-none")).length > 5);
    await T.go("today");
    T.ok("そのとき #today を開いても、止まらない", await T.shown("lesson-end") && !(await T.shown("lesson-more")));
    await T.day(50);
    T.ok("全部「書けた」でも、復習の日が来れば4字出る", await T.five() === "????");
  });

  // ---------- 2・4. 復習の日 ----------
  scene("1・3・7・30日後", { records: { written: ["水"], review: [] } }, async function (T) {
    // 「水」に「復習に入れる」を押した日(0日目)から、80日間、毎日開く。出た日は「できた」で書く
    await T.put({ written: "[]" }); await T.day(0); await T.go("水"); await T.page.click("#done-btn");
    T.ok("「復習に入れる」を押した字は、1日後から", (await reviews(T))["水"].next === DAY(1));
    const days = [];
    for (let d = 0; d <= 80; d++) {
      await T.day(d);
      const now = await T.page.evaluate(function () { return { list: today5.kanji.length, review: today5.review.join(""), day: today5.day }; });
      if (now.day !== DAY(d) || now.list !== 5) { T.ok("毎日、新しい5字になる", false, d + J(now)); break; }
      if (now.review) { days.push(d); await T.go("today"); await T.study(); }
    }
    T.ok("「できた」が続くと、1日後 → 3日後 → 7日後 → 30日後 → 30日後に出る(ほかの日には出ない)", J(days) === J([1, 4, 11, 41, 71]), J(days));
  });
  scene("もう一度になったら", { records: { written: ["水"], review: [R1("水", DAY(0), 2, DAY(-7))] } }, async function (T) {
    await T.go("today"); await T.study(true);
    T.ok("7日後の復習で「もう一度」になったら、1日後に戻る", J((await reviews(T))["水"]) === J(R1("水", DAY(1), 0, DAY(0))), J(await reviews(T)));
    const days = [];
    for (let d = 1; d <= 12; d++) { await T.day(d); if (await T.page.evaluate(function () { return today5.review.includes("水"); })) { days.push(d); await T.go("today"); await T.study(); } }
    T.ok("そのあと「できた」が続けば、また 1 → 3 → 7日", J(days) === J([1, 4, 11]), J(days));
  });
  scene("新しい字のあと", {}, async function (T) {
    const did = await T.studyAll("入");  // 「入」だけ、見本を光らせる
    const r = await reviews(T);
    T.ok("5字を書き終わると、全部「練習中」になり、1日後に復習(「もう一度」の字も)", did === "一入九七十" && (await T.get("written")).join("") === did && Array.from(did).every(function (k) { return r[k].next === DAY(1) && r[k].step === 0; }), J([did, r]));
    await T.day(1);
    T.ok("次の日は、復習4字と新しい1字(復習は多くても4字)", await T.five() === "????人", await T.five());
    T.ok("復習の順番は、古い順", (await T.get("today5")).review.join("") === "一入九七");
    await T.studyAll(); await T.day(2);
    T.ok("その次の日は、残っていた1字が先に出る", (await T.get("today5")).review.join("") === "十人" && await T.five() === "??二八下", J(await T.get("today5")));
  });
  scene("長く休んだあと", {}, async function (T) {
    const ks = (await T.page.evaluate(function () { return KANJI.slice(100, 140).map(function (x) { return x.k; }); }));
    await T.put({ written: ks, review: ks.map(function (k, i) { return R1(k, DAY(1 + (i * 7) % 40), i % 4, DAY(0)); }), today5: "null" });
    await T.day(100);
    const oldest = ks.map(function (k, i) { return [(i * 7) % 40, k]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
    let t = await T.get("today5");
    T.ok("40字たまっていても、復習は4字まで。いちばん古い字から", t.review.join("") === oldest.slice(0, 4).join("") && t.kanji.length === 5, J(t));
    await T.studyAll();
    T.ok("明日の復習の数は、明日ほんとうに出る数(4字)", (await T.text("lesson-tomorrow")) === "明日の復習: 4字", await T.text("lesson-tomorrow"));
    await T.tap("#lesson-more");
    t = await T.get("today5");
    T.ok("「もう5字やる」をしても、同じ日の復習は、合わせて4字まで(新しい5字が出る)", t.review.length === 0 && t.kanji.length === 5, J(t));
    await T.day(101);
    T.ok("次の日は、次に古い4字", (await T.get("today5")).review.join("") === oldest.slice(4, 8).join(""), J(await T.get("today5")));
  });

  // ---------- 前からある記録 ----------
  const OLD = {
    folders: J([{ id: 1, name: "病院", kanji: ["病", "院", "薬"] }, { id: 1766500000000, name: "旅行 🧳", kanji: [] }]), written: J(Array.from("水木火山川人学駅病院薬飲食行")),
    streak: J({ day: DAY(-1), count: 12 }), quizMissed: J(["口", "手"]), jlpt: "4", hideGuide: "1", startDot: "0", todayKanji: J({ day: DAY(0), k: "雨" }),
  };
  scene("前からある記録", { records: OLD }, async function (T) {
    const same = function () { return T.page.evaluate(function (old) { return Object.keys(old).filter(function (k) { return localStorage.getItem(k) !== old[k]; }); }, OLD); };
    T.ok("開いても、フォルダ・前の「書けた」・連続記録・間違えた字・設定が、1文字も変わらない", (await same()).length === 0, (await same()).join());
    const plan = (await T.get("review")).map(function (r) { return r.k + r.next.slice(5); });
    T.ok("復習の日が、書けた順に、明日から1日2字ずつ付く", J(plan) === J(Array.from("水木火山川人学駅病院薬飲食行").map(function (k, i) { return k + DAY(1 + Math.floor(i / 2)).slice(5); })), J(plan));
    T.ok("連続記録が、最初の画面に出る", (await T.text("streak")) === "12日連続");
    const before = J(await T.get("review"));
    await T.day(0); await T.day(3);
    T.ok("別の日に開き直しても、付いた日は変わらない", J(await T.get("review")) === before);
    T.ok("3日休んだあとは、たまった復習が4字まで出る", (await T.get("today5")).review.join("") === "水木火山");
    await T.go("list");
    T.ok("一覧に、前の「書けた」の字が「練習中」として全部あり、フォルダも全部ある", await T.page.evaluate(function () { levelFilter = ""; renderStates(); renderItems(); return document.querySelectorAll("#kanji-list .doing-mark").length; }) === 14 && await T.page.innerText('#state-tabs [data-state="doing"] .count') === "14" && (await T.text("folder-tabs")).includes("旅行 🧳"));
    await T.now(0); await T.day(0);
    await T.studyAll();
    const written = await T.get("written");
    T.ok("5字を終えると、前の記録に足されて、連続記録が1日のびる", written.length === 19 && written.slice(0, 14).join("") === "水木火山川人学駅病院薬飲食行" && J(await T.get("streak")) === J({ day: DAY(0), count: 13 }) && await T.page.evaluate(function (old) { return localStorage.getItem("folders") === old; }, OLD.folders), J([written, await T.get("streak")]));
  });

  // ---------- 3. 書く画面 ----------
  scene("新しい字を書く", { records: { hideGuide: "0", startDot: "1" } }, async function (T) {
    await T.tap("#begin-btn");
    T.ok("「はじめる」で、1字ずつ書く画面になり、「1/5」と出る", await T.screen() === "lesson-screen" && await T.text("lesson-count") === "1/5");
    T.ok("読みと例の言葉が出て、1回目は見本と始まりの点がある", (await T.text("lesson-reading")).includes("ひとつ・イチ") && (await T.text("lesson-words")).includes("一") && await T.shown("model") && await T.shown("start-dot"));
    await T.drawAll();
    T.ok("1回目だけでは、まだ「練習中」にならない", (await T.get("written")) === null && await T.shown("lesson-next"));
    await T.page.click("#lesson-next");
    T.ok("2回目は、見本も始まりの点もない", !(await T.shown("model")) && !(await T.shown("start-dot")) && await T.text("lesson-count") === "1/5");
    await T.day(0); await T.tap("#begin-btn");
    T.ok("途中でやめて開き直しても、続き(2回目)から", !(await T.shown("model")) && await T.text("lesson-count") === "1/5");
    await T.drawAll();
    T.ok("光らずに書けたら「できた!」。自動で「練習中」になる", await T.text("lesson-note") === "できた!" && (await T.get("written")).join("") === "一");
    await T.about(); await T.page.click("#about-next");
    T.ok("次の字は「2/5」", await T.text("lesson-count") === "2/5" && await T.shown("model"));
    await T.back();
    T.ok("「戻る」で最初の画面。書き終わった字に✓", await T.screen() === "home-screen" && await T.five() === "一✓入九七十", await T.five());
    await T.tap("#begin-btn"); await T.drawAll(); await T.page.click("#lesson-next");
    for (let i = 0; i < 3; i++) await T.draw(0, true);  // 逆向きに3回 → 光る
    T.ok("見本なしの回で3回まちがえると、見本が光る", await T.page.evaluate(function () { return $("hint").children.length; }) === 1);
    await T.drawAll();
    T.ok("光ったら「もう一度」", await T.text("lesson-next") === "もう一度" && await T.text("lesson-note") !== "できた!");
    await T.day(0); await T.tap("#begin-btn");
    T.ok("「もう一度」の前にやめても、見本ありの1回から始まる", await T.text("lesson-count") === "2/5" && await T.shown("model"));
    await T.drawAll(); await T.about(); await T.page.click("#about-next");
    T.ok("見本ありで1回書いたら、説明の画面から、次の字へ進む", await T.text("lesson-count") === "3/5");
    T.ok("「見本を隠す」と「始まりの点」の設定は、変わらない", await T.page.evaluate(function () { return localStorage.getItem("hideGuide") + localStorage.getItem("startDot"); }) === "01");
    await T.go("水");
    T.ok("ふつうの字の画面では、見本も点も、設定どおりに出る", await T.shown("model") && await T.shown("start-dot") && await T.shown("write-controls"));
  });
  scene("設定が反対の人", { records: { hideGuide: "1", startDot: "0" } }, async function (T) {
    await T.go("today");
    T.ok("「見本を隠す」がオン、「始まりの点」がオフでも、1回目は見本と点がある", await T.shown("model") && await T.shown("start-dot"));
    await T.studyAll(); await T.go("水");
    T.ok("終わっても、設定はそのまま(字の画面では、見本も点もない)", await T.page.evaluate(function () { return localStorage.getItem("hideGuide") + localStorage.getItem("startDot") + hideGuide + showDot; }) === "10truefalse" && !(await T.shown("model")) && !(await T.shown("start-dot")));
  });
  for (const lang of ["ja", "en", "es"]) {
    scene("復習の字を書く(" + lang + ")", { lang, records: { written: ["校"], review: [R1("校", DAY(0), 1, DAY(-3))] } }, async function (T) {
      T.ok("最初の画面では「?」", (await T.five()).startsWith("?") && !(await T.five()).includes("校"));
      await T.tap("#begin-btn");
      const hidden = function () { return T.page.evaluate(function () { return !document.body.innerText.includes("校") && !decodeURIComponent(location.href).includes("校") && !document.title.includes("校") && !$("model").getClientRects().length && !$("start-dot").getClientRects().length; }); };
      T.ok("答えの漢字も、見本も、点も出ない。言葉は「□」になる", await hidden() && (await T.text("lesson-words")).includes("□"), await T.text("lesson-words"));
      await T.draw(0); await T.draw(1);
      T.ok("書いている途中も、出ない", await hidden() && await T.page.evaluate(function () { return strokeCount; }) === 2);
      const n = await T.page.evaluate(function () { return STROKES["校"].length; });
      for (let i = 2; i < n; i++) await T.draw(i);
      T.ok("書き終わると、答えが出て「できた」。次は7日後", (await T.text("lesson-words")).includes("校") && !(await T.text("lesson-words")).includes("□") && await T.page.evaluate(function () { return $("lesson-note").textContent === UI[lang].lessonGood; }) && (await reviews(T))["校"].next === DAY(7));
      // 全部の字で、復習の画面に答えが出ていないかを見る
      const bad = await T.page.evaluate(function () {
        const out = [];
        for (const x of KANJI) {
          written.add(x.k); reviews.delete(x.k);
          today5 = { day: dayKey(0), kanji: [x.k], review: [x.k], done: [], at: "", step: "", can: [] };
          renderLesson();
          const text = $("lesson-screen").innerText;
          if (text.includes(x.k) || !text.includes("□") || /undefined|NaN/.test(text) || $("model").getClientRects().length || (lang !== "ja" && !$("lesson-meaning").getClientRects().length)) out.push(x.k);
          if (document.documentElement.scrollWidth > innerWidth) out.push(x.k + "(はみ出す)");
        }
        return out;
      });
      T.ok("442字ぜんぶ、書く前に答えが出ない。横にはみ出さない", bad.length === 0, bad.join(" "));
    });
  }
  // ---------- 1字を書き終わったあとの、説明の画面 ----------
  const WANT_ABOUT = {
    ja: { good: "できた!", again: "もう一度", next: "次の字へ", finish: "終わる" },
    en: { good: "You did it!", again: "Again", next: "Next kanji", finish: "Finish" },
    es: { good: "¡Lo lograste!", again: "Otra vez", next: "Siguiente kanji", finish: "Terminar" },
  };
  // 復習で「できた」(校)・復習で「もう一度」(食)・新しい字(1つは「もう一度」)を、5字目の終わりまで、マウスで書いて通す
  const PLAN = [["校", "review", false], ["食", "review", true], ["一", "new", false], ["入", "new", true], ["九", "new", false]];
  for (const lang of ["ja", "en", "es"]) for (const [width, height] of [[375, 553], [1280, 800]]) {
    scene("説明の画面(" + lang + "・" + width + "px)", { lang, width, height, records: { written: ["校", "食"], review: [R1("校", DAY(-1), 1, DAY(-4)), R1("食", DAY(0), 1, DAY(-3))] } }, async function (T) {
      const want = WANT_ABOUT[lang], abouts = [];
      await T.tap("#begin-btn");
      for (let i = 0; i < PLAN.length; i++) {
        const [k, kind, lit] = PLAN[i], what = (i + 1) + "字目「" + k + "」(" + (kind === "review" ? "復習" : "新しい字") + "・" + (lit ? "もう一度" : "できた") + ")";
        T.ok(what + ": 書く画面は「" + (i + 1) + "/5」で、説明は出ていない" + (kind === "review" ? "。答えも、見本も出ない" : ""), await T.page.evaluate(function (a) {
          return lesson.k === a.k && $("lesson-count").textContent === a.count && !isShown("lesson-about") && isShown("lesson-write") && (a.kind !== "review" || (!document.body.innerText.includes(a.k) && !$("model").getClientRects().length && !$("start-dot").getClientRects().length));
        }, { k, kind, count: (i + 1) + "/5" }));
        if (kind === "new") {
          await T.drawAll(); await T.page.waitForTimeout(900);
          T.ok(what + ": 1回目(見本あり)のあとは、まだ説明の画面にならない", !(await T.shown("lesson-about")) && await T.shown("lesson-next"));
          await T.page.click("#lesson-next");
        }
        if (lit) {
          for (let n = 0; n < 3; n++) await T.draw(0, true);  // 逆向きに3回 → 光る
          await T.drawAll(); await T.page.waitForTimeout(900);
          T.ok(what + ": 光ったあとは、まだ説明の画面にならない(見本ありで、もう1回書いてから)", !(await T.shown("lesson-about")) && await T.text("lesson-next") === want.again);
          await T.page.click("#lesson-next");
        }
        await T.page.evaluate(function () { document.body.style.minHeight = "3000px"; window.scrollTo(0, 60); });  // 書く画面を、下にスクロールしていたとき
        await T.drawAll();
        T.ok(what + ": 記録は、説明の画面が出る前に、もう保存してある", !(await T.shown("lesson-about")) && (await T.get("today5")).done.join("") === PLAN.slice(0, i + 1).map(function (x) { return x[0]; }).join("") && (await reviews(T))[k].last === DAY(0) && (await reviews(T))[k].next === (kind === "review" && !lit ? DAY(7) : DAY(1)), J([await T.get("today5"), (await reviews(T))[k]]));
        await T.about();
        const see = await T.page.evaluate(function () {
          document.body.style.minHeight = "";
          const seen = function (el) { return el.getClientRects().length > 0; };
          const top = function (id) { return $(id).getBoundingClientRect().top; };
          const button = $("about-next").getBoundingClientRect();
          const out = {
            y: scrollY, k: $("about-kanji").textContent, result: $("about-result").textContent, next: $("about-next").textContent, count: $("lesson-count").textContent,
            order: [top("about-kanji"), top("kanji-info"), top("on-title"), top("kun-title"), top("ex-title")],
            meaning: seen($("meaning")), level: $("level-badge").textContent, sentences: document.querySelectorAll("#ex-list .sentence").length,
            speak: document.querySelectorAll("#kanji-readings .speak").length, audio: current.on.concat(current.kun).flatMap(function (r) { return r.words || []; }).filter(function (w) { return w.audio; }).length, html: $("kanji-info").innerHTML + $("kanji-readings").innerHTML,
            others: ["frame", "related", "back-btn", "folder-btn", "done-btn", "lesson-next", "lesson-more", "lesson-error"].filter(function (id) { return seen($(id)); }),
            dark: Array.from(document.querySelectorAll("button, a")).filter(function (b) { return seen(b) && getComputedStyle(b).backgroundColor === "rgb(51, 51, 51)"; }).map(function (b) { return b.id; }).join(),
            links: Array.from(document.querySelectorAll("#lesson-screen button, #lesson-screen a")).filter(function (b) { return seen(b) && !b.matches(".speak"); }).map(function (b) { return b.id; }).join(),
            wide: document.documentElement.scrollWidth - innerWidth, button: [button.top, button.bottom, button.height, innerHeight],
            bad: /undefined|NaN|null/.test($("lesson-screen").innerText),
          };
          window.scrollTo(0, 99999);
          const last = Array.from(document.querySelectorAll("#ex-list *")).filter(seen).reduce(function (m, el) { return Math.max(m, el.getBoundingClientRect().bottom); }, 0);
          const after = $("about-next").getBoundingClientRect();
          out.end = [last, document.querySelector(".about-bar").getBoundingClientRect().top, after.top];
          out.hit = document.elementFromPoint(after.left + after.width / 2, after.top + 20) === $("about-next");
          window.scrollTo(0, 0);
          return out;
        });
        abouts.push([k, see.html]);
        T.ok(what + ": 自動で説明の画面が出て、一番上から見える", see.y === 0 && see.count === (i + 1) + "/5", J([see.y, see.count]));
        T.ok(what + ": 上から、書いた字と結果「" + (lit ? want.again : want.good) + "」→ 意味とレベル → 音読み → 訓読み → 例文", see.k === k && see.result === (lit ? want.again : want.good) && see.order.every(function (y, n) { return !n || y > see.order[n - 1]; }) && see.meaning === (lang !== "ja") && see.level === "N5" && see.sentences > 0 && see.speak === see.audio && !see.bad, J([see.k, see.result, see.order, see.meaning, see.level, see.speak]));
        T.ok(what + ": 書く欄と、ほかの字へのリンクは出ない。押せるのは「← ホーム」と音声とボタンだけ", see.others.length === 0 && see.links === "lesson-back,about-next", J([see.others, see.links]));
        T.ok(what + ": ボタンは「" + (i < 4 ? want.next : want.finish) + "」。濃いベタはこれだけ", see.next === (i < 4 ? want.next : want.finish) && see.dark === "about-next", J([see.next, see.dark]));
        T.ok(what + ": ボタンは、いつも画面の下に見える。横にはみ出さない", see.button[1] <= see.button[3] && see.button[1] > see.button[3] - 20 && see.button[2] >= 44 && Math.abs(see.end[2] - see.button[0]) < 1 && see.hit && see.wide <= 0, J([see.button, see.end, see.hit, see.wide]));
        T.ok(what + ": いちばん下までスクロールすると、例文の最後が、ボタンに隠れない", see.end[0] <= see.end[1], J(see.end));
        if (process.env.SHOTS) await T.page.screenshot({ path: process.env.SHOTS + "/about_" + name + "_" + width + "_" + lang + "_" + (i + 1) + ".png" });
        // 音声を鳴らしたまま、次へ
        await T.page.evaluate(function () { HTMLMediaElement.prototype.play = function () { this.playing = true; return Promise.resolve(); }; HTMLMediaElement.prototype.pause = function () { this.playing = false; }; });
        if (see.speak) await T.page.locator("#lesson-about .speak").first().click();  // 「入」には、録音がない
        const playing = await T.page.evaluate(function () { window.sound = player; return !!player && player.playing; });
        await T.page.click("#about-next");
        if (see.speak) T.ok(what + ": 音声が流れていれば、「" + see.next + "」で止まる", playing && await T.page.evaluate(function () { return player === null && window.sound.playing === false; }));
      }
      T.ok("5字目の「" + want.finish + "」で、終わりの画面", await T.shown("lesson-end") && !(await T.shown("lesson-about")) && !(await T.shown("lesson-write")) && await T.text("lesson-count") === "");
      if (process.env.SHOTS) await T.page.screenshot({ path: process.env.SHOTS + "/about_" + name + "_" + width + "_" + lang + "_6.png" });
      const different = [];
      for (const [k, html] of abouts) {
        await T.go(k);
        if (await T.page.evaluate(function () { return $("kanji-screen").contains($("kanji-info")) && $("kanji-screen").contains($("kanji-readings")) ? $("kanji-info").innerHTML + $("kanji-readings").innerHTML : ""; }) !== html) different.push(k);
      }
      T.ok("説明は、「漢字一覧」で選んだときと、まったく同じ中身", different.length === 0, different.join());
      const at = await T.page.evaluate(function () { return ["kanji-info", "tab-write", "frame", "on-title", "kun-title", "ex-title"].map(function (id) { return $(id).getBoundingClientRect().top; }); });
      T.ok("そのあとの漢字の画面は、今までどおりの並び", at.every(function (y, n) { return !n || y > at[n - 1]; }) && await T.shown("done-btn") && await T.shown("write-controls"), J(at));
    });
  }
  scene("説明の画面で閉じる", { records: { written: ["校"], review: [R1("校", DAY(0), 0, DAY(-1))] } }, async function (T) {
    await T.tap("#begin-btn"); await T.drawAll(); await T.about();
    await T.day(0);
    T.ok("その字は終わったことになる(最初の画面で✓)", await T.five() === "校✓一入九七" && (await reviews(T))["校"].next === DAY(3), await T.five());
    await T.tap("#begin-btn");
    T.ok("次に開いたら、次の字から", await T.text("lesson-count") === "2/5" && await T.shown("lesson-write") && !(await T.shown("lesson-about")));
    await T.study(); await T.write(); await T.page.click("#lesson-next"); await T.write(); await T.back(); await T.page.waitForTimeout(900);
    T.ok("書き終わってすぐ「戻る」を押しても、説明の画面はあとから出てこない", await T.screen() === "home-screen" && await T.five() === "校✓一✓入✓九七", await T.five());
    await T.tap("#begin-btn"); await T.study(); await T.write(); await T.page.click("#lesson-next"); await T.write(); await T.about();
    await T.page.reload();
    T.ok("5字目の説明の画面で開き直すと、終わりの画面", await T.shown("lesson-end"));
    await T.back(); await T.go("today"); await T.tap("#lesson-more"); await T.write(); await T.page.click("#lesson-next"); await T.write(); await T.about();
    T.ok("「もう5字やる」でも、説明の画面が出る", await T.text("about-kanji") === "十" && await T.text("lesson-count") === "1/5");
    await T.go("水");
    T.ok("説明の画面から、URL で別の字の画面へ行っても、正しく出る", await T.screen() === "kanji-screen:水" && (await T.text("kanji-info")).includes("みず") && await T.shown("on-list"));
  });
  scene("説明の画面、全部の字", { lang: "es" }, async function (T) {
    await T.go("today");
    const bad = await T.page.evaluate(function () {
      const out = [];
      for (const l of ["ja", "en", "es"]) for (const x of KANJI) {
        lang = l;
        lesson = { k: x.k, review: false, step: "hide", guide: false, lit: false };
        showAbout();
        const last = $("ex-list").getBoundingClientRect().bottom + scrollY, end = document.documentElement.scrollHeight - document.querySelector(".about-bar").offsetHeight;
        if (/undefined|NaN/.test($("lesson-screen").innerText) || document.documentElement.scrollWidth > innerWidth || last > end || !$("lesson-about").innerText.includes(x.k)) out.push(x.k + l);
      }
      return out;
    });
    T.ok("442字 × 3つの言語で、はみ出さず、最後まで隠れない", bad.length === 0, bad.join(" "));
  });
  if (name === "chromium") scene("ホームバーのある iPhone", { lang: "ja" }, async function (T) {
    const cdp = await T.context.newCDPSession(T.page);
    await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top: 47, bottom: 34, left: 0, right: 0 } });
    await T.go("today"); await T.write(); await T.page.click("#lesson-next"); await T.write(); await T.about();
    const at = await T.page.evaluate(function () {
      window.scrollTo(0, 99999);
      const b = $("about-next").getBoundingClientRect(), bar = document.querySelector(".about-bar").getBoundingClientRect(), last = $("ex-list").getBoundingClientRect();
      return { bottom: innerHeight - b.bottom, bar: innerHeight - bar.bottom, gap: bar.top - last.bottom };
    });
    T.ok("ボタンが下のバー(34px)と重ならず、例文も隠れない", at.bottom >= 34 + 8 && at.bar === 0 && at.gap >= 0, J(at));
    if (process.env.SHOTS) await T.page.screenshot({ path: process.env.SHOTS + "/about_safe_area.png" });
  });
  scene("終わりの画面", {}, async function (T) {
    await T.studyAll();
    T.ok("書いた5字、「今日はここまで!」、明日の復習の数が出る", await T.shown("lesson-end") && await T.text("lesson-finish") === "今日はここまで!" && (await T.text("lesson-five")).replace(/\s/g, "") === "一入九七十" && await T.text("lesson-tomorrow") === "明日の復習: 4字", await T.text("lesson-end"));
    T.ok("「もう5字やる」は、枠だけのボタン", await T.page.evaluate(function () { const s = getComputedStyle($("lesson-more")); return s.backgroundColor === "rgba(0, 0, 0, 0)" && s.borderTopStyle === "solid"; }));
    T.ok("5字を終えた日が、連続記録の「やった日」になる", J(await T.get("streak")) === J({ day: DAY(0), count: 1 }));
    await T.back();
    T.ok("最初の画面では、5字とも✓", await T.five() === "一✓入✓九✓七✓十✓");
    await T.tap("#begin-btn");
    T.ok("終わったあとに「はじめる」を押すと、同じ終わりの画面", await T.shown("lesson-end"));
    await T.tap("#lesson-more");
    T.ok("「もう5字やる」で、次の5字が「1/5」から始まる", await T.text("lesson-count") === "1/5" && J((await T.get("today5")).kanji) === J(Array.from("人二八下三")), J(await T.get("today5")));
    await T.back(); await T.day(0);
    T.ok("開き直しても、2回目の5字のまま", await T.five() === "人二八下三", await T.five());
  });

  // ---------- 状態(まだ・練習中・書ける) ----------
  // 今の字を最後まで書いて、説明の画面の1行を読んでから、次の字へ
  const studyNote = async function (T, lit = false) {
    const k = await T.page.evaluate(function () { return lesson.k; });
    await T.page.evaluate(async function (lit) {
      for (let i = 0; i < 3 && !isDone(lesson.k); i++) {
        if (lit && !lesson.guide) showHint();
        while (strokeCount < STROKES[current.k].length) nextStroke();
        if (!isDone(lesson.k)) $("lesson-next").click();
      }
    }, lit);
    await T.about();
    const tall = await T.page.evaluate(function () { return $("about-note").getBoundingClientRect().height > parseFloat(getComputedStyle($("about-note")).lineHeight) * 2 + 1; });
    const note = (await T.shown("about-note") ? await T.text("about-note") : "") + (tall ? "(3行になっている)" : "");
    await T.page.click("#about-next");
    return k + " " + note;
  };
  const counts = async function (T) { return (await T.page.locator("#state-tabs .count").allInnerTexts()).join("・"); };  // すべて・書ける・練習中・まだ
  const NOTES = {
    ja: { two: "あと2回書けたら『書ける』 ・ 次の復習は", one: "あと1回書けたら『書ける』 ・ 次の復習は", next: "次の復習は", tomorrow: "明日", days: "{n}日後", can: "『書ける』になりました!", again: "明日、もう一度書いてみよう",
          states: ["まだ", "練習中", "書ける"], more: ["あと2回 ・ 次の復習は1月29日", "あと1回 ・ 次の復習は2月1日"],
          grew: "書ける漢字が 0 → 2字になりました!", doing: "練習中の漢字が 5字になりました。復習で書けたら『書ける漢字』になります", home: "書ける漢字 2字",
          help: "見本なしで書いて、1日後と3日後の復習でも書けたら「書ける」になります。", begin: "今日の5字をはじめる" },
    en: { two: 'Write it 2 more times and it becomes "Can write" · Next review: ', one: 'Write it 1 more time and it becomes "Can write" · Next review: ', next: "Next review: ", tomorrow: "tomorrow", days: "in {n} days", can: 'Now it\'s "Can write"!', again: "Try writing it again tomorrow",
          states: ["Not yet", "Practicing", "Can write"], more: ["2 more times · Next review: January 29", "1 more time · Next review: February 1"],
          grew: "You can now write 2 kanji!", doing: 'You are now practicing 5 kanji. Write them in your reviews and they become "Can write".', home: "Kanji I can write: 2",
          help: 'Write it from memory, then again after 1 day and 3 days. Then it becomes "Can write".', begin: "Start today's 5 kanji" },
    es: { two: "Escríbelo 2 veces más y pasará a «Sé escribir» · Próximo repaso: ", one: "Escríbelo 1 vez más y pasará a «Sé escribir» · Próximo repaso: ", next: "Próximo repaso: ", tomorrow: "mañana", days: "dentro de {n} días", can: "¡Ya está en «Sé escribir»!", again: "Intenta escribirlo otra vez mañana",
          states: ["Aún no", "Practicando", "Sé escribir"], more: ["Faltan 2 veces · Próximo repaso: 29 de enero", "Falta 1 vez · Próximo repaso: 1 de febrero"],
          grew: "¡Ya sabes escribir 2 kanji!", doing: "Ahora practicas 5 kanji. Si los escribes en los repasos, pasarán a «Sé escribir».", home: "Kanji que sé escribir: 2",
          help: "Escríbelo de memoria, y otra vez después de 1 día y de 3 días. Entonces pasará a «Sé escribir».", begin: "Empezar los 5 kanji de hoy" },
  };
  for (const lang of ["ja", "en", "es"]) {
    scene("まだ → 練習中 → 書ける(" + lang + ")", { lang }, async function (T) {
      const w = NOTES[lang], n = function (d) { return d === 1 ? w.tomorrow : w.days.replace("{n}", d); };
      // 押せる・読めるか: 文が2行まで、4つのボタンが1行、横にはみ出さない
      const looks = function (id) { return T.page.evaluate(function (id) { const el = $(id), s = getComputedStyle(el); return el.getBoundingClientRect().height <= parseFloat(s.lineHeight) * 2 + 1 && document.documentElement.scrollWidth <= innerWidth; }, id); };
      const see = async function (k) { await T.go(k); return [await T.text("state-badge"), await T.shown("review-note") ? await T.text("review-note") : ""]; };
      // 0日目: 何も書いていない
      T.ok("はじめは「書ける漢字 0字」", (await T.text("can-link")).replace("0", "2") === w.home);
      await T.tap("#can-link");
      T.ok("「書ける」が0字: 説明の文と「今日の5字をはじめる」が出る。空の画面にしない", await T.text("state-help") === w.help && await T.text("list-begin") === w.begin && await T.shown("list-begin") && !(await T.shown("no-result")) && await looks("state-help") && await counts(T) === "442・0・0・442", await counts(T));
      T.ok("漢字の画面: はじめは「まだ」", J(await see("一")) === J([w.states[0], ""]));
      await T.go("list"); await T.tap("#list-begin");
      T.ok("「今日の5字をはじめる」で、書く画面へ", await T.screen() === "lesson-screen" && await T.text("lesson-count") === "1/5");
      let notes = [];
      for (let i = 0; i < 5; i++) {
        notes.push(await studyNote(T));
        if (i === 0) { await T.day(0); await T.tap("#begin-btn"); }
      }
      T.ok("1回目のあと: 「あと2回 ・ 次の復習は明日」(復習は1日4字までなので、5字目は2日後)", J(notes) === J(["一", "入", "九", "七", "十"].map(function (k, i) { return k + " " + w.two + n(i < 4 ? 1 : 2); })), J(notes));
      T.ok("「書ける」が増えなかった日の終わり: 練習中の数だけを出す", await T.text("lesson-doing") === w.doing && !(await T.shown("lesson-grew")) && await looks("lesson-doing"), await T.text("lesson-doing"));
      T.ok("漢字の画面: 「練習中」と「あと2回 ・ 次の復習は1月29日」", J(await see("一")) === J([w.states[1], w.more[0]]) && await looks("review-note"), J(await see("一")));
      // 1日目: 1日後の復習。「七」だけ「もう一度」
      await T.day(1); await T.go("today"); notes = [];
      for (const k of "一入九七") notes.push(await studyNote(T, k === "七"));
      T.ok("1日後の復習のあと: 「あと1回 ・ 次の復習は3日後」。「もう一度」の字は「明日、もう一度」", J(notes) === J(["一 " + w.one + n(3), "入 " + w.one + n(3), "九 " + w.one + n(3), "七 " + w.again]), J(notes));
      await T.study();
      T.ok("漢字の画面: 「あと1回 ・ 次の復習は2月1日」", J(await see("一")) === J([w.states[1], w.more[1]]), J(await see("一")));
      T.ok("「もう一度」の字は、「練習中」のまま、あと2回", (await see("七"))[1].startsWith(w.more[0].split(/ [・·] /)[0]));
      // 4日目: 3日後の復習。「九」は「もう一度」
      await T.put({ written: "[]" }); await T.put({ written: ["一", "入", "九"], review: [R1("一", DAY(4), 1, DAY(1)), R1("入", DAY(4), 1, DAY(1)), R1("九", DAY(4), 1, DAY(1))] });
      await T.day(4); await T.go("today"); notes = [];
      for (const k of "一入九") notes.push(await studyNote(T, k === "九"));
      T.ok("3日後の復習のあと: 「『書ける』になりました!」", J(notes) === J(["一 " + w.can, "入 " + w.can, "九 " + w.again]), J(notes));
      await T.study(); await T.study();
      T.ok("「書ける」が増えた日の終わり: 前と今の数と、増えた字を大きく出す", await T.text("grew-text") === w.grew && await T.text("grew-kanji") === "一入" && await T.shown("lesson-grew") && !(await T.shown("lesson-doing")) && await looks("grew-text"), await T.text("lesson-end"));
      await T.tap("#lesson-grew");
      const list = await T.page.locator("#kanji-list button").evaluateAll(function (bs) { return bs.map(function (b) { return b.dataset.k; }).join(""); });
      T.ok("それを押すと、「書ける」を選んだ漢字一覧。終わりの画面と、同じ数・同じ字", await T.screen() === "list-screen" && list === "一入" && await counts(T) === "442・2・3・437" && await T.page.locator("#state-tabs .active").getAttribute("data-state") === "can", list + " " + await counts(T));
      T.ok("漢字の画面: 「書ける」。「あと◯回」は出ない", J(await see("一")) === J([w.states[2], ""]));
      await T.go("");
      T.ok("最初の画面の「書ける漢字」と「N5 ◯/79字」も、同じ数", await T.text("can-link") === w.home && (await T.text("progress")).startsWith("N5 2/79"), await T.text("progress"));
    });
    scene("漢字一覧の形(" + lang + ")", { lang }, async function (T) {
      // どの状態の字も多いとき(3けたの数)でも、4つのボタンが1行に収まるか
      await T.page.evaluate(function () {
        const ks = KANJI.map(function (x) { return x.k; }).slice(0, 300);
        localStorage.setItem("written", JSON.stringify(ks)); localStorage.setItem("review", JSON.stringify(ks.map(function (k, i) { return { k, next: dayKey(3), step: i % 2 * 2, last: null }; })));
      });
      await T.day(0); await T.tap("#list-link");
      const at = [];
      for (const state of ["all", "can", "doing", "new"]) {
        await T.tap('#state-tabs [data-state="' + state + '"]');
        at.push(await T.page.evaluate(function () {
          const boxes = Array.from(document.querySelectorAll("#state-tabs button"));
          const r = boxes.map(function (b) { return b.getBoundingClientRect(); });
          const range = document.createRange();
          const text = boxes.map(function (b) { range.selectNodeContents(b.firstChild); return range.getClientRects(); });
          const help = $("state-help");
          return { row: r.every(function (b) { return b.top === r[0].top && b.height >= 44; }), inside: r[0].left >= 0 && r[3].right <= innerWidth && text.every(function (t, i) { return t.length === 1 && t[0].left >= r[i].left - 0.5 && t[0].right <= r[i].right + 0.5; }),
                   apart: text.every(function (t, i) { return !i || t[0].left - text[i - 1][0].right >= 4; }), help: !help.getClientRects().length || help.getBoundingClientRect().height <= 37, wide: document.documentElement.scrollWidth - innerWidth };
        }));
      }
      T.ok("幅375pxで、4つのボタンが1行に収まり、名前が切れない。説明の文は2行まで", at.every(function (x) { return x.row && x.inside && x.apart && x.help && x.wide <= 0; }) && await counts(T) === "442・150・150・142", J(at));
    });
  }
  scene("状態・レベル・検索・フォルダ", { records: { folders: [{ id: 1, name: "病院", kanji: ["病", "院", "薬", "水"] }], written: ["水", "木", "病", "薬"], review: [R1("水", DAY(5), 2, DAY(-2)), R1("木", DAY(2), 1, DAY(-1)), R1("病", DAY(5), 3, DAY(-2)), R1("薬", DAY(1), 0, DAY(0))] } }, async function (T) {
    const list = function () { return T.page.locator("#kanji-list button").evaluateAll(function (bs) { return bs.map(function (b) { return b.dataset.k; }).join(""); }); };
    const state = function (s) { return T.tap('#state-tabs [data-state="' + s + '"]'); }, level = function (n) { return T.tap('#level-tabs [data-level="' + n + '"]'); };
    await T.tap("#list-link");
    T.ok("「漢字一覧」は「すべて」から。全部の字が出る", (await list()).length === 442 && await counts(T) === "442・2・2・438", await counts(T));
    const colors = await T.page.evaluate(function () {
      const look = function (k) { const b = document.querySelector('#kanji-list [data-k="' + k + '"]'); return { color: getComputedStyle(b.querySelector(".k")).color, y: getComputedStyle(b.querySelector(".y")).color, done: !!b.querySelector(".done-mark"), dot: !!b.querySelector(".doing-mark") }; };
      return [look("水"), look("木"), look("火")];
    });
    T.ok("「書ける」は濃い文字と✓、「練習中」は濃い文字と点、「まだ」は薄い灰色(白の上で 4.5:1 以上)", J(colors.map(function (c) { return [c.color, c.done, c.dot]; })) === J([["rgb(34, 34, 34)", true, false], ["rgb(34, 34, 34)", false, true], ["rgb(118, 118, 118)", false, false]]) && colors[2].y === "rgb(118, 118, 118)", J(colors));
    await state("can"); T.ok("「書ける」だけ", await list() === "水病", await list());
    await state("doing"); T.ok("「練習中」だけ", await list() === "木薬", await list());
    await state("new"); T.ok("「まだ」だけ", (await list()).length === 438 && !(await T.shown("state-help")));
    await level(5);
    const five = await counts(T);
    T.ok("レベルを選ぶと、字数もそのレベルの数になる", five === "79・1・1・77", five);
    await state("can"); T.ok("状態とレベル", await list() === "水", await list());
    await level(4); T.ok("ほかのレベルにすると、そのレベルの「書ける」", await list() === "病" && (await counts(T)).split("・")[1] === "1", await list() + await counts(T));
    await level(3); T.ok("そのレベルに「書ける」がないときは、「今日の5字をはじめる」が出る", await list() === "" && await T.shown("list-begin") && !(await T.shown("no-result")));
    await level(""); await T.tap("#folder-toggle"); await T.tap('#folder-tabs [data-id="1"]');
    T.ok("状態とフォルダ", await list() === "水病", await list());
    await T.page.fill("#search-input", "みず"); T.ok("状態とフォルダと検索", await list() === "水", await list());
    await level(4); T.ok("4つを全部同時に満たす字だけ(ないときは「見つかりません」)", await list() === "" && await T.shown("no-result") && !(await T.shown("list-begin")));
    await level(5); T.ok("4つを全部同時に満たす字だけ", await list() === "水", await list());
    await T.tap('#kanji-list [data-k="水"]');
    T.ok("戻るリンクは「← 漢字一覧」", await T.text("back-btn") === "← 漢字一覧");
    await T.tap("#back-btn");
    T.ok("字から戻っても、4つとも、選んだまま", await list() === "水" && await T.page.inputValue("#search-input") === "みず" && await T.page.evaluate(function () { return stateFilter + levelFilter + folderId; }) === "can51");
    await T.tap("#folder-toggle");
    T.ok("「フォルダ」をしまうと、フォルダの絞り込みも外れる(フォルダは消えない)", !(await T.shown("folder-bar")) && await T.page.evaluate(function () { return folderId === null && folders.length === 1; }) && J(await T.get("folders")) === J([{ id: 1, name: "病院", kanji: ["病", "院", "薬", "水"] }]));
    await T.tap("#list-back"); await T.tap("#can-link");
    T.ok("「書ける漢字 2字」を押すと、レベルや検索が残っていても、2字とも出る", await list() === "水病" && await T.page.inputValue("#search-input") === "" && await counts(T) === "442・2・2・438", await list());
    await T.tap("#list-back"); await T.tap("#list-link");
    T.ok("「漢字一覧」を押すと「すべて」。覚えているレベルは、そのまま", await T.page.evaluate(function () { return stateFilter + levelFilter; }) === "all5" && (await list()).length === 79);
  });
  scene("「書ける」が減った日", { records: { written: ["一", "入", "九", "七"], review: [R1("一", DAY(0), 2, DAY(-7)), R1("入", DAY(0), 3, DAY(-30)), R1("九", DAY(0), 1, DAY(-3)), R1("七", DAY(9), 2, DAY(-1))] } }, async function (T) {
    T.ok("はじめは「書ける漢字 3字」", await T.text("can-link") === "書ける漢字 3字");
    await T.go("today");
    const notes = [await studyNote(T, true)];
    T.ok("「書ける」の字が「もう一度」になったら、「練習中」に戻る", await T.page.evaluate(function () { return stateOf("一") + stateOf("入") + countOf("can"); }) === "doingcan2" && notes[0] === "一 明日、もう一度書いてみよう", notes[0]);
    notes.push(await studyNote(T), await studyNote(T));
    T.ok("前から「書ける」の字の復習ができたら、次の復習の日だけを出す", notes[1] === "入 次の復習は30日後" && notes[2] === "九 『書ける』になりました!", J(notes));
    await T.study(); await T.study();
    T.ok("1字増えて1字減った日は、練習中の数だけ。減った数は出さない", !(await T.shown("lesson-grew")) && await T.text("lesson-doing") === "練習中の漢字が 3字になりました。復習で書けたら『書ける漢字』になります" && !/減|3 →/.test(await T.text("lesson-end")), await T.text("lesson-end"));
    await T.put({ written: ["一", "入", "九", "七"], today5: "null", review: [R1("一", DAY(3), 2, DAY(-7)), R1("入", DAY(3), 1, DAY(0)), R1("九", DAY(3), 1, DAY(0)), R1("七", DAY(3), 1, DAY(0))] });
    await T.day(3); await T.go("today");
    for (const k of "一入九七") await T.study(k === "一");
    await T.study();
    T.ok("3字増えて1字減った日は、朝の数 → 今の数。増えた字だけを出す", await T.text("grew-text") === "書ける漢字が 1 → 3字になりました!" && await T.text("grew-kanji") === "入九七", await T.text("lesson-end"));
    await T.tap("#lesson-grew");
    T.ok("漢字一覧の数も同じ", await counts(T) === "442・3・2・437", await counts(T));
    await T.go("today"); await T.tap("#lesson-more"); await T.studyAll();
    T.ok("「もう5字やる」のあとも、同じ日の数", await T.text("grew-text") === "書ける漢字が 1 → 3字になりました!", await T.text("lesson-end"));
  });
  // 毎日5字を「できた」で書いたとき、説明の画面で言った日に、ほんとうに復習が出るか。毎日、最初の画面・終わりの画面・漢字一覧の数が同じか
  scene("言った日に、ほんとうに出る", {}, async function (T) {
    const said = {}, wrong = [], numbers = [];
    let checked = 0, can = 0;
    for (let d = 0; d < 16; d++) {
      await T.day(d);
      if (await T.text("can-link") !== "書ける漢字 " + can + "字") numbers.push(d + "日目の最初の画面: " + await T.text("can-link"));
      await T.go("today");
      for (const k of (await T.get("today5")).review) { checked++; if (said[k] !== d) wrong.push(k + ": " + said[k] + "日目と言って、" + d + "日目"); }
      let grew = "";
      for (let i = 0; i < 5; i++) {
        const [k, ...rest] = (await studyNote(T)).split(" "), note = rest.join(" ");
        if (note === "『書ける』になりました!") grew += k;
        const date = await T.page.evaluate(function (k) { return daysToReview(k); }, k);
        const words = date === 1 ? "明日" : date + "日後";
        if (note !== "『書ける』になりました!" && !note.endsWith("次の復習は" + words)) wrong.push(k + ": " + note);
        said[k] = d + date;
      }
      const before = can;
      can += grew.length;
      const end = await T.shown("lesson-grew") ? await T.text("grew-text") + (await T.text("grew-kanji")) : "";
      if (end.replace(/[^0-9→]/g, "") !== (grew ? before + "→" + can : "") || (grew && Array.from(end).slice(-grew.length).sort().join() !== Array.from(grew).sort().join())) numbers.push(d + "日目の終わり: " + end + " " + grew);
      await T.go("list");
      const now = (await counts(T)).split("・").map(Number);
      if (now[1] !== can || now[1] + now[2] + now[3] !== 442 || now[1] + now[2] !== (await T.get("written")).length) numbers.push(d + "日目の一覧: " + now.join("・"));
    }
    T.ok("16日間の復習が、どれも、言った日に出た", checked > 40 && wrong.length === 0, checked + "回 " + wrong.slice(0, 6).join(" / "));
    T.ok("16日間、最初の画面・終わりの画面・漢字一覧の「書ける」の数が、いつも同じ", can > 10 && numbers.length === 0, can + "字 " + numbers.slice(0, 4).join(" / "));
  });

  // ---------- その日のうちは同じ5字 ----------
  scene("同じ5字", { records: { written: ["水"], review: [R1("水", DAY(0))] } }, async function (T) {
    const five = await T.five();
    await T.go("入"); await T.page.click("#done-btn"); await T.go(""); await T.day(0);
    T.ok("5字の中の字を「復習に入れる」にしても、その日は同じ5字のまま", five === "?一入九七" && await T.five() === five, await T.five());
    await T.go("水"); await T.page.click("#done-btn"); await T.go("");
    T.ok("復習の字の「復習に入れる」を外すと、復習(?)ではなくなり、復習の日も消える", await T.five() === "水一入九七" && !(await reviews(T))["水"], await T.five());
    await T.now(0, 23); await T.go("today"); await T.study();
    await T.now(1, 0);
    await T.study();
    T.ok("書いている途中で日が変わっても、今の5字を続けられる", await T.text("lesson-count") === "3/5" && (await reviews(T))["一"].next === DAY(2), await T.text("lesson-count"));
    await T.go("");
    T.ok("最初の画面に戻ると、新しい日の5字になる。今日もう書いた字は✓", (await T.get("today5")).day === DAY(1) && (await T.five()).startsWith("一✓??"), await T.five());
    await T.now(5);
    await T.page.evaluate(function () { document.dispatchEvent(new Event("visibilitychange")); });
    T.ok("開いたまま日が変わっても、アプリに戻ってきたときに、新しい5字になる", (await T.get("today5")).day === DAY(5));
  });

  // ---------- URL と「戻る」 ----------
  scene("URLと戻る", {}, async function (T) {
    const open = async function (hash) { await T.page.goto("about:blank"); await T.page.goto(url + hash); };
    await open("#" + encodeURIComponent("水"));
    T.ok("漢字の URL を直接開くと、その字の画面", await T.screen() === "kanji-screen:水");
    await T.tap("#back-btn");
    T.ok("そこから「← 漢字一覧」で、漢字一覧の画面", await T.screen() === "list-screen");
    await T.tap("#list-back");
    T.ok("そこから「← ホーム」で、最初の画面", await T.screen() === "home-screen");
    await T.back(); await T.back();
    T.ok("スマホの「戻る」では、来た順番に戻る", await T.screen() === "kanji-screen:水");
    await T.tap("#back-btn"); await T.tap("#list-back");
    T.ok("「戻る」で来た字の画面からも、「← 漢字一覧」「← ホーム」で正しい画面へ", await T.screen() === "home-screen");

    await open("");
    const start = await T.page.evaluate(function () { return history.length; });
    await T.tap("#list-link"); await T.tap('#kanji-list [data-k="九"]'); await T.tap("#related-list, #tab-see"); await T.tap("#back-btn");
    T.ok("ふつうに使うとき: 字 → 「← 漢字一覧」", await T.screen() === "list-screen");
    await T.page.reload(); await T.tap("#list-back");
    T.ok("開き直したあとでも、「← ホーム」で最初の画面。履歴は増えない", await T.screen() === "home-screen" && await T.page.evaluate(function () { return history.length; }) <= start + 2);
    for (const [hash, back] of [["#today", "#lesson-back"], ["#list", "#list-back"], ["#quiz", "#quiz-back"], ["#credits", "#credits-back"]]) {
      await open(hash);
      const first = await T.screen();
      await T.tap(back);
      T.ok(hash + " を直接開いても使えて、「← ホーム」で最初の画面", first !== "home-screen" && await T.screen() === "home-screen", first);
      await T.tap("#begin-btn"); await T.tap("#lesson-back");
      T.ok(hash + " のあと、「はじめる」→「← ホーム」も正しい", await T.screen() === "home-screen");
    }
    await open("#" + encodeURIComponent("水")); await T.go("木"); await T.tap("#back-btn");
    T.ok("字から字へ進んだあとの「← 漢字一覧」も、一覧へ", await T.screen() === "list-screen");
  });
  scene("一覧の位置", {}, async function (T) {
    await T.tap("#list-link");
    await T.page.evaluate(function () { window.scrollTo(0, 3000); }); await T.page.waitForTimeout(60);
    const k = await T.page.evaluate(function () { return document.elementFromPoint(150, 300).closest("button").dataset.k; });
    await T.tap('#kanji-list [data-k="' + k + '"]'); await T.tap("#back-btn");
    const y = await T.page.evaluate(function () { return scrollY; });
    T.ok("字から「← 漢字一覧」で戻ると、同じ場所", Math.abs(y - 3000) < 80, y);
    await T.tap("#list-back"); await T.tap("#list-link");
    T.ok("最初の画面から開き直すと、一番上から", await T.page.evaluate(function () { return scrollY; }) === 0);
  });

  // ---------- オフライン・保存できないとき ----------
  scene("オフライン", {}, async function (T) {
    await T.context.setOffline(true);
    T.ok("オフラインで、5字を最後まで書ける", await T.studyAll() === "一入九七十" && await T.shown("lesson-end") && (await T.get("written")).length === 5);
    await T.tap("#lesson-more"); await T.go(""); await T.tap("#progress-btn"); await T.tap('#level-choices [data-level="4"]'); await T.tap("#list-link");
    T.ok("「もう5字やる」・レベル・漢字一覧 も使える", await T.screen() === "list-screen");
  });
  scene("保存できない", { records: { written: ["水"], review: [R1("水", DAY(0))] } }, async function (T) {
    await T.page.evaluate(function () { Storage.prototype.setItem = function () { throw new DOMException("full", "QuotaExceededError"); }; });
    await T.go("today"); await T.write();
    T.ok("赤い文字で知らせる。前の記録は変わらない", await T.shown("lesson-error") && J(await T.get("review")) === J([R1("水", DAY(0))]) && await T.page.evaluate(function () { return written.size + reviews.get("水").next; }) === "1" + DAY(0));
    await T.about();
    T.ok("説明の画面でも、赤い文字が出ている", await T.shown("lesson-error"));
    await T.page.click("#about-next");
    T.ok("それでも、次の字へ進める", await T.text("lesson-count") === "2/5" && !(await T.shown("lesson-error")));
  });
  scene("小さい画面", { lang: "es", width: 320, height: 480, records: { streak: { day: DAY(0), count: 128 } } }, async function (T) {
    const fits = function () { return T.page.evaluate(function () { return document.documentElement.scrollWidth <= innerWidth; }); };
    const home = await fits(); await T.tap("#begin-btn"); const write = await fits(); await T.drawAll();
    T.ok("幅320pxでも、はみ出さず、書ける", home && write && await fits() && await T.shown("lesson-next"));
  });

  let next = 0;
  await Promise.all([1, 2, 3, 4].map(async function () { while (next < scenes.length) await scenes[next++](); }));
  await browser.close();
  everything.push([name, R]);
}
server.close();

const bad = everything.reduce(function (n, x) { return n + x[1].failed().length; }, 0);
console.log("問題", bad, "/", everything.reduce(function (n, x) { return n + x[1].list.length; }, 0));
const all = Array.from(new Set(everything.flatMap(function (x) { return x[1].list.map(function (r) { return r.name; }); }))).sort();
const rows = all.map(function (what) { return "| " + cell(what) + " | " + everything.map(function (x) { const s = x[1].list.find(function (y) { return y.name === what; }); return !s ? "—" : s.pass ? "○" : "× " + cell(s.detail); }).join(" | ") + " |"; });
if (!wanted.length || process.env.WRITE_REPORT) writeReport("test_today.md", ["# 最初の画面・今日の5字・復習のテスト", "", "- 作った時刻: " + today(), "- 作り方: `node tools/test_today.mjs`(時計を進めて、毎日開いたことにする)", "- 見つかった問題: **" + bad + "**", "",
  "| 確かめたこと | " + names.join(" | ") + " |", "|---|" + names.map(function () { return "---|"; }).join("")].concat(rows));
if (bad) process.exitCode = 1;
