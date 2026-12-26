// アプリを2つのタブで開いたときに、記録が消えないかのテスト(用意と動かし方は tools/test_lib.mjs)
//
// 例: LINE などのリンクから何回か開くと、同じアプリのタブが2つ以上になる。どちらのタブも、開いたときの記録を覚えているので、
// あとから保存したほうが、もう片方の記録を上書きしないかを見る。どの場面も、2とおりで確かめる:
//   ふつう         … ほかのタブが保存したという知らせ(storage)が届く。画面もすぐに変わるはず
//   知らせなし     … 知らせも、タブに戻った合図(visibilitychange)も届かない、いちばん悪いとき。画面は古いままでも、記録は消えないはず
// 最後に、2つのタブをでたらめに使って、記録が「押したとおり」になっているかを、1回ごとに確かめる。
// 結果は tools/reports/test_two_tabs.md
import { playwright, startServer, openPage, makeResults, today, cell, writeReport, openFolders } from "./test_lib.mjs";

const { server, url } = await startServer();
const wanted = process.argv.slice(2);
const names = wanted.length ? wanted : ["chromium", "webkit"];
const everything = [];
const DAY = function (offset) { const n = new Date(), d = new Date(n.getFullYear(), n.getMonth(), n.getDate() + offset); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const FOLDERS = JSON.stringify([{ id: 1, name: "病院", kanji: ["水"] }, { id: 2, name: "旅行", kanji: [] }]);

for (const name of names) {
  const browser = await playwright[name].launch();
  const R = makeResults();
  console.log("=====", name);

  // 2つのタブを、同じ記録で開く。quiet なら「知らせなし」。場面は、ためておいて、最後に4つずつ同時に動かす
  const scenes = [];
  const scene = async function (title, store, body, modes = [false, true]) {
    for (const quiet of modes) scenes.push(async function () {
      const { context, page, errors } = await openPage(browser, url, { store, at: "list" });
      await context.addInitScript(function (quiet) {
        if (quiet) for (const [target, type] of [[window, "storage"], [document, "visibilitychange"]]) target.addEventListener(type, function (e) { e.stopImmediatePropagation(); });
      }, quiet);
      await page.reload();
      const other = await context.newPage();
      other.on("pageerror", function (e) { errors.push("エラー: " + e.message); });
      await other.goto(url + "#list");
      for (const p of [page, other]) p.setDefaultTimeout(5000);
      // 片方のタブが保存したものが、もう片方で読めるようになるまで待つ(ブラウザの中で、ふつうは 0.02 秒くらいかかる。人がタブを切りかえるより短い)
      const settle = async function () {
        const all = function () { return JSON.stringify(Object.entries(localStorage).sort()); };
        for (let i = 0; i < 300; i++) {
          if (await page.evaluate(all) === await other.evaluate(all)) return;
          await page.waitForTimeout(10);
        }
        throw new Error("3秒待っても、保存したものが、もう片方のタブに届かない");
      };
      const T = {
        a: page, b: other, quiet,
        ok: function (what, pass, detail) { R.ok(what + "(" + (quiet ? "知らせなし" : "ふつう") + ")", pass, detail); },
        get: async function (key) { await settle(); return page.evaluate(function (key) { return JSON.parse(localStorage.getItem(key)); }, key); },
        // k が "" なら「漢字一覧」、"home" なら最初の画面
        go: async function (p, k) { k = k === "home" ? "" : k || "list"; await settle(); await p.evaluate(function (k) { location.hash = k && encodeURIComponent(k); }, k); await p.waitForTimeout(100); },
        wait: async function () { await page.waitForTimeout(150); await settle(); },
      };
      try { await body(T); } catch (e) { T.ok(title + ": 最後まで動く", false, e.message.split("\n").slice(0, 2).join(" ")); }
      if (errors.length) T.ok(title + ": エラーが出ない", false, errors.join(" / "));
      await context.close();
    });
  };
  const visible = function (p, id) { return p.evaluate(function (id) { return document.getElementById(id).getClientRects().length > 0; }, id); };
  const layerCount = function (p) { return p.evaluate(function () { return layers.length + "/" + ((history.state && history.state.depth) || 0) + "/" + document.documentElement.classList.contains("locked"); }); };
  const folderOf = async function (T, folderName) { return (await T.get("folders")).find(function (f) { return f.name === folderName; }); };

  // ---------- 書けた ----------
  await scene("書けた", {}, async function (T) {
    await T.go(T.a, "水"); await T.a.click("#done-btn");
    await T.go(T.b, "木"); await T.b.click("#done-btn");
    await T.go(T.a, "火"); await T.a.click("#done-btn");
    const saved = await T.get("written");
    T.ok("「書けた」: タブ1で「水」、タブ2で「木」、またタブ1で「火」を付けると、全部残る", saved.length === 3 && ["水", "木", "火"].every(function (k) { return saved.includes(k); }), "残ったのは「" + saved.join("") + "」");
  });
  await scene("書けた(外す)", { written: '["水","木"]' }, async function (T) {
    await T.go(T.a, "水"); await T.a.click("#done-btn");
    await T.go(T.b, "火"); await T.b.click("#done-btn");
    const saved = await T.get("written");
    T.ok("「書けた」: タブ1で外した字が、タブ2の保存で戻らない", !saved.includes("水") && saved.includes("木") && saved.includes("火"), saved.join(""));
  });
  await scene("書けた(同じ字)", {}, async function (T) {
    await T.go(T.a, "水"); await T.go(T.b, "水");
    await T.a.click("#done-btn"); await T.wait();
    if (T.quiet) {
      await T.b.click("#done-btn");
      T.ok("「書けた」: 両方のタブで同じ字に付けても、外れない", (await T.get("written")).includes("水") && (await T.b.innerText("#done-btn")).startsWith("✓"));
    } else {
      T.ok("「書けた」: もう片方のタブのボタンにも、すぐに✓が付く", (await T.b.innerText("#done-btn")).startsWith("✓"));
    }
  });
  await scene("一覧の印", {}, async function (T) {
    await T.go(T.a, "水"); await T.a.click("#done-btn"); await T.wait();
    T.ok("一覧: もう片方のタブの一覧にも、すぐに「練習中」の点が付く。字数も変わる", await T.b.innerText('#state-tabs [data-state="doing"] .count') === "1" && await T.b.locator('#kanji-list [data-k="水"] .doing-mark').count() === 1);
  }, [false]);
  await scene("戻ってきたとき", {}, async function (T) {
    await T.b.evaluate(function () { window.addEventListener("storage", function (e) { e.stopImmediatePropagation(); }, true); });
    await T.a.evaluate(function () { localStorage.setItem("written", '["水"]'); });
    await T.b.evaluate(function () { document.dispatchEvent(new Event("visibilitychange")); });
    T.ok("一覧: タブに戻ってきたときにも、「練習中」の点が付く", await T.b.locator('#kanji-list [data-k="水"] .doing-mark').count() === 1);
  }, [false]);

  // ---------- フォルダ ----------
  await scene("フォルダを作る", {}, async function (T) {
    for (const [p, folder] of [[T.a, "病院"], [T.b, "旅行"]]) {
      await openFolders(p); await p.click("#folder-add"); await p.fill("#folder-name", folder); await p.click("#folder-save"); await p.waitForTimeout(80); await p.click("#pick-close"); await p.waitForTimeout(80);
    }
    const saved = await T.get("folders");
    T.ok("フォルダ: タブ1で「病院」、タブ2で「旅行」を作ると、両方残る", saved.length === 2 && saved[0].id !== saved[1].id, "残ったのは「" + saved.map(function (f) { return f.name; }).join("、") + "」");
  });
  await scene("同じ名前", {}, async function (T) {
    await openFolders(T.a); await T.a.click("#folder-add"); await T.a.fill("#folder-name", "病院"); await T.a.click("#folder-save"); await T.wait();
    await openFolders(T.b); await T.b.click("#folder-add"); await T.b.fill("#folder-name", "病院"); await T.b.click("#folder-save"); await T.wait();
    T.ok("フォルダ: もう片方のタブで作ったのと同じ名前は、作れない", (await T.get("folders")).length === 1 && await visible(T.b, "folder-error"));
  });
  await scene("字を入れる", { folders: FOLDERS }, async function (T) {
    await openFolders(T.b); await T.b.click('#folder-tabs [data-id="1"]'); await T.b.click("#folder-edit"); await T.b.click('#folder-menu [data-action="add"]'); await T.wait();
    await T.go(T.a, "火"); await T.a.click("#folder-btn"); await T.a.click('#kanji-folder-checks [data-id="1"]'); await T.a.click("#kanji-folder-done"); await T.wait();
    await T.b.check('#pick-list input[value="木"]'); await T.b.click("#pick-ok"); await T.wait();
    const f = await folderOf(T, "病院");
    T.ok("フォルダ: 2つのタブで、同じフォルダに別の字を入れると、両方入る", ["水", "火", "木"].every(function (k) { return f.kanji.includes(k); }) && f.kanji.length === 3, f.kanji.join(""));
  });
  await scene("チェックの途中", { folders: FOLDERS }, async function (T) {
    // タブ2で「木」のフォルダを選んでいる途中に、タブ1で「木」の入った新しいフォルダを作り、「病院」にも入れる
    await T.go(T.b, "木"); await T.b.click("#folder-btn"); await T.b.click('#kanji-folder-checks [data-id="2"]');
    await T.go(T.a, "木"); await T.a.click("#folder-btn"); await T.a.click('#kanji-folder-checks [data-id="1"]'); await T.a.click("#kanji-folder-done"); await T.wait();
    await T.a.click("#folder-btn"); await T.a.click("#kanji-folder-add"); await T.a.fill("#folder-name", "学校"); await T.a.click("#folder-save"); await T.wait();
    if (!T.quiet) T.ok("「フォルダに追加」: 途中でほかのタブが保存しても、付けたチェックはそのまま", await T.b.evaluate(function () { return Array.from(document.querySelectorAll("#kanji-folder-checks input")).map(function (x) { return x.checked; }).join(); }) === "true,true,true");
    await T.b.click("#kanji-folder-done"); await T.wait();
    const inside = (await T.get("folders")).map(function (f) { return f.name + ":" + f.kanji.join(""); }).join(" ");
    T.ok("「フォルダに追加」: タブ1で入れた字が、タブ2の「✓」で外れない", inside === "病院:水木 旅行:木 学校:木", inside);
  });
  await scene("外す", { folders: FOLDERS }, async function (T) {
    await T.go(T.b, "水"); await T.b.click("#folder-btn"); await T.b.click('#kanji-folder-checks [data-id="1"]');
    await T.go(T.a, "木"); await T.a.click("#folder-btn"); await T.a.click('#kanji-folder-checks [data-id="1"]'); await T.a.click("#kanji-folder-done"); await T.wait();
    await T.b.click("#kanji-folder-done"); await T.wait();
    const f = await folderOf(T, "病院");
    T.ok("「フォルダに追加」: チェックを外した字だけが、フォルダから出る", f.kanji.join("") === "木", f.kanji.join(""));
  });

  // ---------- フォルダが、もう片方のタブで消されたとき ----------
  const removeInA = async function (T) {  // タブ1で「病院」を消して、新しく「学校」を作る
    await openFolders(T.a); await T.a.click('#folder-tabs [data-id="1"]'); await T.a.click("#folder-edit"); await T.a.click('#folder-menu [data-action="delete"]'); await T.a.click("#confirm-yes"); await T.wait();
    await openFolders(T.a); await T.a.click("#folder-add"); await T.a.fill("#folder-name", "学校"); await T.a.click("#folder-save"); await T.wait();
  };
  const cases = [
    ["一覧で選んでいる", async function (b) {}, async function (b) { await openFolders(b); await b.click("#folder-add"); await b.fill("#folder-name", "駅"); await b.click("#folder-save"); }],
    ["「編集」のメニューを開いている", async function (b) { await b.click("#folder-edit"); }, null],
    ["名前を変える途中の", async function (b) { await b.click("#folder-edit"); await b.click('#folder-menu [data-action="rename"]'); await b.fill("#folder-name", "駅"); }, async function (b) { await b.click("#folder-save"); }],
    ["「消しますか」を出している", async function (b) { await b.click("#folder-edit"); await b.click('#folder-menu [data-action="delete"]'); }, async function (b) { await b.click("#confirm-yes"); }],
    ["字を追加する途中の", async function (b) { await b.click("#folder-edit"); await b.click('#folder-menu [data-action="add"]'); await b.check('#pick-list input[value="木"]'); }, async function (b) { await b.click("#pick-ok"); }],
    ["字を消す確認を出している", async function (b) { await b.click("#folder-edit"); await b.click('#folder-menu [data-action="remove"]'); await b.check('#pick-list input[value="水"]'); await b.click("#pick-ok"); }, async function (b) { await b.click("#confirm-yes"); }],
  ];
  for (const [what, prepare, act] of cases) {
    await scene(what, { folders: FOLDERS }, async function (T) {
      await openFolders(T.b); await T.b.click('#folder-tabs [data-id="1"]');
      await prepare(T.b); await T.wait();
      await removeInA(T);
      if (T.quiet && !act) return;  // メニューを開いただけでは、何も保存しない
      if (T.quiet) { await act(T.b); await T.wait(); }  // 古い画面のまま、ボタンを押す
      const saved = (await T.get("folders")).map(function (f) { return f.name + ":" + f.kanji.join(""); }).join(" ");
      const want = "旅行: 学校:" + (T.quiet && what === "一覧で選んでいる" ? " 駅:" : "");
      if (T.quiet && what === "一覧で選んでいる") { await T.b.click("#pick-close"); await T.wait(); }
      T.ok("タブ2で" + what + "フォルダを、タブ1で消す: 消したフォルダは戻らず、ほかのフォルダも変わらない", saved === want, saved);
      const state = await layerCount(T.b);
      T.ok("タブ2で" + what + "フォルダを、タブ1で消す: 開いていたものが閉じて、一覧がふつうに使える", state === "0/0/false" && await visible(T.b, "list-screen"), state);
      await openFolders(T.b); await T.b.click('#folder-tabs [data-id=""]');  // 新しく作ったフォルダ(まだ空)を選んでいることがあるので、「すべて」にしてから
      await T.b.fill("#search-input", "みず");
      await T.b.click('#kanji-list [data-k="水"]'); await T.wait();
      T.ok("タブ2で" + what + "フォルダを、タブ1で消す: そのあと、字も開ける", await visible(T.b, "kanji-screen"));
    });
  }

  // ---------- クイズ・連続記録・今日の5字 ----------
  await scene("クイズ", {}, async function (T) {
    const missed = [];
    for (const p of [T.a, T.b, T.a]) {
      await T.go(p, "quiz");
      if (p !== T.b && missed.length === 2) { await p.click("#quiz-next"); await T.wait(); }
      const [right, wrong] = await p.evaluate(function () { const q = quiz.questions[quiz.at]; return [q.item.k, q.choices.find(function (c) { return c.k !== q.item.k; }).k]; });
      missed.push(right);
      await p.click('#quiz-choices [data-k="' + wrong + '"]');
    }
    const saved = await T.get("quizMissed");
    T.ok("クイズ: 2つのタブで間違えた字を、どちらも覚えている", missed.every(function (k) { return saved.includes(k); }), missed.join("") + " → " + saved.join(""));
  });
  const finishQuiz = async function (T, p) {
    await T.go(p, "quiz");
    for (let i = 0; i < 5; i++) { await p.click("#quiz-choices button >> nth=0"); await p.click("#quiz-next"); }
  };
  await scene("連続記録", { streak: JSON.stringify({ day: DAY(-3), count: 5 }) }, async function (T) {
    // タブ2を開いたまま、タブ1だけを毎日使って、昨日までに7日になった。今日はタブ2でクイズをする
    await T.a.evaluate(function (s) { localStorage.setItem("streak", s); }, JSON.stringify({ day: DAY(-1), count: 7 })); await T.wait();
    await finishQuiz(T, T.b);
    const s = await T.get("streak");
    T.ok("連続記録: 何日も前から開いたままのタブで続けても、1日目に戻らない", s.day === DAY(0) && s.count === 8, JSON.stringify(s));
    await finishQuiz(T, T.a);
    T.ok("連続記録: 同じ日に両方のタブでやっても、1日ぶんだけ", (await T.get("streak")).count === 8);
  });
  await scene("今日の5字", { today5: JSON.stringify({ day: DAY(-1), kanji: ["水", "木"], review: [], done: [], at: "", step: "" }) }, async function (T) {
    // 日が変わったあと、タブ1が選んだ字を、タブ2も使う
    await T.go(T.a, "home");
    await T.a.evaluate(function (s) { localStorage.setItem("today5", s); }, JSON.stringify({ day: DAY(0), kanji: ["駅", "口", "手", "山", "川"], review: [], done: ["駅"], at: "", step: "" })); await T.wait();
    await T.go(T.b, "home");
    T.ok("今日の5字: 2つのタブで、同じ字になる", (await T.b.innerText("#five-list")).replace(/\s/g, "") === "駅✓口手山川" && (await T.get("today5")).kanji.join("") === "駅口手山川", await T.b.innerText("#five-list"));
  });
  // 今の1回を最後まで書いて、「次へ」か、説明の画面の「次の字へ」を押す
  const finishStep = async function (p) { await p.evaluate(function () { while (strokeCount < STROKES[current.k].length) nextStroke(); }); await p.click("#lesson-next:visible, #about-next:visible"); };
  await scene("今日の5字を、両方のタブで書く", { written: '["水"]', review: JSON.stringify([{ k: "水", next: DAY(0), step: 1, last: DAY(-3) }]) }, async function (T) {
    await T.go(T.a, "today"); await T.go(T.b, "today");  // どちらも「水」の復習
    await finishStep(T.a); await T.wait();
    await finishStep(T.b); await T.wait();
    const r = (await T.get("review"))[0];
    T.ok("今日の5字: 同じ字を両方のタブで書いても、復習は1回ぶんだけ進む", r.step === 2 && r.next === DAY(7), JSON.stringify(r));
    T.ok("今日の5字: そのあと、どちらのタブも2字目になる", await T.a.innerText("#lesson-count") === "2/5" && await T.b.innerText("#lesson-count") === "2/5");
    await finishStep(T.a); await finishStep(T.a); await T.wait();
    await T.b.evaluate(function () { location.hash = encodeURIComponent("木"); }); await T.wait();
    await T.b.click("#done-btn"); await T.wait();
    T.ok("今日の5字: タブ1で書いた字と、タブ2で「書けた」にした字が、両方残る。復習の日も付く", (await T.get("written")).join("") === "水一木" && (await T.get("review")).map(function (x) { return x.k + x.next; }).join() === ["水" + DAY(7), "一" + DAY(1), "木" + DAY(1)].join(), JSON.stringify([await T.get("written"), await T.get("review")]));
  });

  // ---------- 保存できないとき ----------
  await scene("保存できない", { written: '["火"]' }, async function (T) {
    await T.go(T.a, "水"); await T.a.click("#done-btn"); await T.wait();
    await T.b.evaluate(function () { Storage.prototype.setItem = function () { throw new Error("いっぱい"); }; });
    await T.go(T.b, "木"); await T.b.click("#done-btn");
    T.ok("保存できないとき: 赤い文字が出て、もう片方のタブの記録はそのまま", await visible(T.b, "done-error") && (await T.get("written")).join("") === "火水" && await T.b.evaluate(function () { return Array.from(written).join(""); }) === "火水");
  });
  await scene("読めない", { written: '["火"]', folders: FOLDERS }, async function (T) {
    await T.b.evaluate(function () { Storage.prototype.getItem = function () { throw new Error("読めない"); }; document.dispatchEvent(new Event("visibilitychange")); });
    await T.go(T.b, "木"); await T.b.click("#done-btn");
    const saved = await T.get("written");
    T.ok("読めないとき: 覚えている記録を、空で上書きしない", saved.join("") === "火木" && (await T.get("folders")).length === 2, saved.join(""));
  });
  await scene("消えたとき", { written: '["火"]' }, async function (T) {
    await T.a.evaluate(function () { localStorage.clear(); }); await T.wait();
    await T.go(T.b, "木"); await T.b.click("#done-btn");
    T.ok("保存したものがブラウザに消されたとき: 開いているタブが覚えている記録は、次の保存で戻る", (await T.get("written")).join("") === "火木");
  });

  // ---------- でたらめに使う ----------
  // 「書けた」・フォルダを作る・消す・字を入れる/出す を、2つのタブのどちらかで行い、保存されたものが、押したとおりかを毎回くらべる
  const STEPS = 200, KS = Array.from("水木火山川人学駅");
  await scene("でたらめ", {}, async function (T) {
    let seed = T.quiet ? 12 : 11;
    const random = function (n) { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; };
    const writtenWant = new Set(), folderWant = new Map(), did = {};
    let bad = "", made = 0;
    for (let i = 0; i < STEPS && !bad; i++) {
      const p = random(2) ? T.a : T.b, k = KS[random(KS.length)], names = Array.from(folderWant.keys()), dice = random(10);
      let what = "";
      if (dice < 4) {
        what = "書けた";
        await T.go(p, k);
        const on = await p.getAttribute("#done-btn", "aria-pressed") === "true";  // 押す人が見ている様子の、反対になるはず
        await p.click("#done-btn");
        if (on) writtenWant.delete(k); else writtenWant.add(k);
      } else if (dice < 6 && names.length < 6) {
        what = "フォルダを作る";
        const n = "組" + (++made);
        await T.go(p, ""); await openFolders(p); await p.click("#folder-add"); await p.fill("#folder-name", n); await p.click("#folder-save"); await p.waitForTimeout(60); await p.click("#pick-close"); await p.waitForTimeout(60);
        folderWant.set(n, new Set());
      } else if (names.length) {
        const n = names[random(names.length)], onList = dice === 9;
        await T.go(p, onList ? "" : k);
        if (T.quiet) await p.evaluate(function () { syncRecords(); });  // 知らせなしでは、新しいフォルダがまだ見えないことがあるので、見えるようにしてから選ぶ
        if (onList) {
          what = "フォルダを消す";
          await openFolders(p); await p.click('#folder-tabs button:text-is("' + n + '")'); await p.click("#folder-edit"); await p.click('#folder-menu [data-action="delete"]'); await p.click("#confirm-yes"); await p.waitForTimeout(60);
          folderWant.delete(n);
        } else {
          what = "字を入れる・出す";
          await p.click("#folder-btn");
          const box = p.locator("#kanji-folder-checks label", { has: p.locator('span:text-is("' + n + '")') }).locator("input");
          const on = await box.isChecked();
          await box.click(); await p.click("#kanji-folder-done"); await p.waitForTimeout(60);
          if (on) folderWant.get(n).delete(k); else folderWant.get(n).add(k);
        }
      } else continue;
      did[what] = (did[what] || 0) + 1;
      const w = (await T.get("written") || []).sort().join(""), f = (await T.get("folders") || []).map(function (x) { return x.name + ":" + x.kanji.slice().sort().join(""); }).sort().join(" ");
      const ww = Array.from(writtenWant).sort().join(""), fw = Array.from(folderWant).map(function (x) { return x[0] + ":" + Array.from(x[1]).sort().join(""); }).sort().join(" ");
      if (w !== ww || f !== fw) bad = (i + 1) + "回目(" + what + "): " + w + " / " + f + " ← 正しくは " + ww + " / " + fw;
    }
    console.log("   した操作:", JSON.stringify(did));
    T.ok("でたらめに、2つのタブで" + STEPS + "回使っても、記録がいつも押したとおり", !bad, bad);
  });
  scenes.unshift(...scenes.splice(-2));  // 時間のかかる「でたらめ」を、先に始める
  let next = 0;
  await Promise.all([1, 2, 3, 4].map(async function () { while (next < scenes.length) await scenes[next++](); }));
  await browser.close();
  everything.push([name, R]);
}
server.close();

const bad = everything.reduce(function (n, x) { return n + x[1].failed().length; }, 0);
const rows = everything[0][1].list.map(function (r) { return "| " + cell(r.name) + " | " + everything.map(function (x) { const s = x[1].list.find(function (y) { return y.name === r.name; }); return !s ? "—" : s.pass ? "○" : "× " + cell(s.detail); }).join(" | ") + " |"; });
if (!wanted.length || process.env.WRITE_REPORT) writeReport("test_two_tabs.md", ["# 2つのタブで開いたときのテスト", "", "- 作った時刻: " + today(), "- 作り方: `node tools/test_two_tabs.mjs`", "- 見つかった問題: **" + bad + "**", "",
  "「ふつう」は、ほかのタブが保存したという知らせが届くとき。「知らせなし」は、知らせも、タブに戻った合図も届かない、いちばん悪いとき。", "",
  "| 確かめたこと | " + names.join(" | ") + " |", "|---|" + names.map(function () { return "---|"; }).join("")].concat(rows).concat(["", "## 直したこと", "",
  "- 前は、アプリを開いたときに記録を1回だけ読み、あとは自分の覚えているものを保存していた。そのため、あとから保存したタブが、もう片方で付けた「書けた」やフォルダを消していた",
  "- 今は、記録を変える前に、いつも最後に保存されたものを読み直す(index.html の `syncRecords`)。タブに戻ってきたときと、ほかのタブが保存したときにも読み直すので、画面もそろう",
  "- 対象: 書けた・復習の日・フォルダ・連続記録・今日の5字・クイズで間違えた字。言語・レベル・「見本を隠す」・「始まりの点」は、記録ではなく設定なので、今までどおり、あとから選んだほうが残る",
  "- 使っているフォルダを、もう片方のタブで消したときは、そのフォルダの画面やポップアップを閉じて、一覧に戻る",
  "- 気をつけること: 直す前のアプリを開いたままのタブは、古い動きのまま。一度、再読み込みする", "",
  "## もう1つ、記録が消えるかもしれない場面(ここでは確かめられない)", "",
  "- iPhone の Safari には、7日間そのサイトを使わないと、保存したもの(localStorage)を消す決まりがある、と WebKit が2020年に発表している。ホーム画面に追加したアプリは、日にちの数え方が別(使った日だけ数える)とされている",
  "- 今の iPhone でもそうかは、確かめていない。友だちが iPhone なら、「ホーム画面に追加」をすすめておくと安心"]));
if (bad) process.exitCode = 1;
