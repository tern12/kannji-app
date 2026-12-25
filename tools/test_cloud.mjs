// ログインしたときの、クラウドへの保存のテスト(用意と動かし方は tools/test_lib.mjs)
//
//   node tools/test_cloud.mjs             Chromium と WebKit
//   node tools/test_cloud.mjs chromium    1つだけ(結果のファイルは書かない)
//
// 本物の Firebase にはつながず、にせもののログインとクラウド(tools/test_lib.mjs)を使う。
// 「端末」は、保存するところが別々のブラウザの入れもの。同じクラウドを見る。
// 結果は tools/reports/test_cloud.md
import { playwright, startServer, openPage, makeResults, today, cell, writeReport } from "./test_lib.mjs";

const wanted = process.argv.slice(2);
const names = wanted.length ? wanted : ["chromium", "webkit"];
const everything = [];
const DAY = function (offset) { const n = new Date(), d = new Date(n.getFullYear(), n.getMonth(), n.getDate() + offset); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const J = JSON.stringify;
const show = function (folders) { return folders.map(function (f) { return f.name + ":" + f.kanji.join(""); }).join(" "); };
const sorted = function (list) { return list.slice().sort().join(""); };
const KEYS = ["folders", "written", "streak", "quizMissed", "review"];

for (const name of names) {
  const browser = await playwright[name].launch();
  const R = makeResults();
  console.log("=====", name);
  const scenes = [];

  // 1つの場面。T.device(記録) で端末を増やす
  const scene = function (title, body) {
    scenes.push(async function () {
      const { server, url, cloud } = await startServer();
      const opened = [];
      const T = {
        cloud, url,
        ok: function (what, pass, detail) { R.ok(title + ": " + what, pass, detail); },
        doc: function (uid = "user-1") { return cloud.docs[uid] ? cloud.docs[uid].data : null; },
        device: async function (store = {}, options = {}) {
          const o = await openPage(browser, url, Object.assign({ store, fakeAuth: true }, options));
          opened.push(o);
          const page = o.page;
          page.setDefaultTimeout(8000);
          await page.waitForFunction(function () { return authStatus !== "loading"; });
          return Object.assign(page, {
            get: function (key) { return page.evaluate(function (key) { return JSON.parse(localStorage.getItem(key)); }, key); },
            login: async function (uid = "user-1") {
              await page.go("");
              await page.evaluate(function (uid) { window.__fakeAuth.uid = uid; }, uid);
              await page.click("#login-btn");
              await page.waitForFunction(function () { return !!authUser; });
            },
            sync: function () { return page.evaluate(function () { return syncCloud(); }); },
            settle: function () { return page.waitForFunction(function () { return !hasUnsent() && !cloudTimer; }); },
            go: async function (k) { await page.evaluate(function (k) { location.hash = k && encodeURIComponent(k); }, k); await page.waitForTimeout(80); },
            write: async function (k) { await page.go(k); await page.click("#done-btn"); },
            addFolder: async function (folder) { await page.go("list"); await page.click("#folder-add"); await page.fill("#folder-name", folder); await page.click("#folder-save"); await page.waitForTimeout(80); await page.click("#pick-close"); await page.waitForTimeout(80); },
            dropFolder: async function (folder) { await page.go("list"); await page.click('#folder-tabs button:text-is("' + folder + '")'); await page.click("#folder-edit"); await page.click('#folder-menu [data-action="delete"]'); await page.click("#confirm-yes"); await page.waitForTimeout(80); },
            check: async function (k, folder) { await page.go(k); await page.click("#folder-btn"); await page.click('#kanji-folder-checks label:has(span:text-is("' + folder + '"))'); await page.click("#kanji-folder-done"); await page.waitForTimeout(80); },
            openLogout: async function () { await page.go(""); await page.click("#account-btn"); await page.click("#logout-btn"); },
            logout: async function () { await page.openLogout(); await page.click("#confirm-yes"); await page.waitForFunction(function () { return !authUser && layers.length === 0; }); },
            offline: function (on) { return o.context.setOffline(on); },
            visible: function (id) { return page.evaluate(function (id) { return document.getElementById(id).getClientRects().length > 0; }, id); },
            tab: async function () { const p = await o.context.newPage(); p.on("pageerror", function (e) { o.errors.push("エラー: " + e.message); }); await p.goto(url); await p.waitForFunction(function () { return authStatus !== "loading"; }); return p; },
          });
        },
      };
      try { await body(T); } catch (e) { T.ok("最後まで動く", false, e.stack.split("\n").slice(0, 6).join(" ")); }
      for (const o of opened) {
        if (o.errors.length) T.ok("エラーが出ない", false, o.errors.join(" / "));
        await o.context.close();
      }
      server.close();
    });
  };

  // ---------- 1. ログインは必須ではない ----------
  scene("ログインなし", async function (T) {
    const a = await T.device();
    await a.write("水"); await a.addFolder("病院"); await a.waitForTimeout(2000);
    T.ok("今までどおり端末に保存して、クラウドには何も送らず、読みもしない", J(await a.get("written")) === '["水"]' && show(await a.get("folders")) === "病院:" && T.cloud.reads + T.cloud.writes === 0);
    T.ok("クラウド用のものも、端末に作らない", await a.evaluate(function () { return Object.keys(localStorage).filter(function (k) { return k.startsWith("cloud"); }).length; }) === 0);
  });

  // ---------- 2. 初めてのログイン ----------
  scene("初めてのログイン(クラウドは空)", async function (T) {
    const store = { folders: J([{ id: 1, name: "病院", kanji: ["病", "院"] }]), written: '["水","木"]', streak: J({ day: DAY(-1), count: 4 }), quizMissed: '["火"]', jlpt: "5", hideGuide: "1" };
    const a = await T.device(store);
    await a.login(); await a.settle();
    T.ok("端末の記録が、そのままクラウドに入る", KEYS.every(function (k) { return k === "review" || J(T.doc()[k]) === store[k]; }), J(T.doc()));
    T.ok("前から「書けた」の字に、復習の日が付いて、それもクラウドに入る", J(T.doc().review) === J([{ k: "水", next: DAY(1), step: 0, last: null }, { k: "木", next: DAY(1), step: 0, last: null }]), J(T.doc().review));
    T.ok("クラウドには、5つの記録だけ(言語などの設定は入れない)", Object.keys(T.doc()).sort().join() === KEYS.slice().sort().join(), Object.keys(T.doc()).join());
    T.ok("端末の記録は変わらない", await a.evaluate(function (store) { return Object.keys(store).every(function (k) { return localStorage.getItem(k) === store[k]; }); }, store));
    await a.click("#account-btn");
    T.ok("メニューに「保存されています」と出る", (await a.innerText("#account-cloud")) === "記録はクラウドに保存されています", await a.innerText("#account-cloud"));
    const before = T.cloud.reads + T.cloud.writes;
    await a.waitForTimeout(4000);
    T.ok("何もしていない間は、クラウドとやりとりしない", T.cloud.reads + T.cloud.writes === before);
  });
  scene("初めてのログイン(両方にある)", async function (T) {
    T.cloud.docs["user-1"] = { version: 3, data: { folders: [{ id: 1, name: "旅行", kanji: ["駅"] }, { id: 7, name: "病院", kanji: ["病", "薬"] }], written: ["水", "山"], streak: { day: DAY(-1), count: 3 }, quizMissed: ["口"] } };
    const a = await T.device({ folders: J([{ id: 1, name: "病院", kanji: ["病", "院"] }, { id: 2, name: "学校", kanji: ["学"] }, { id: 7, name: "家", kanji: ["家"] }]), written: '["水","木"]', streak: J({ day: DAY(0), count: 1 }), quizMissed: '["火"]' });
    await a.go("list"); await a.click('#folder-tabs [data-id="1"]');  // 「病院」を選んでおく
    await a.login(); await a.settle();
    const f = await a.get("folders");
    T.ok("同じ名前のフォルダは1つになり、字が合わさる。ほかのフォルダも全部残る", show(f) === "旅行:駅 病院:病薬院 学校:学 家:家", show(f));
    T.ok("フォルダの番号が重ならない", new Set(f.map(function (x) { return x.id; })).size === 4 && f[0].id === 1 && f[1].id === 7);
    T.ok("「書けた」・クイズで間違えた字も合わさる", sorted(await a.get("written")) === sorted(["水", "木", "山"]) && sorted(await a.get("quizMissed")) === sorted(["火", "口"]));
    T.ok("連続記録は、つながっている日を合わせる(昨日まで3日 + 今日 = 4日)", J(await a.get("streak")) === J({ day: DAY(0), count: 4 }), J(await a.get("streak")));
    T.ok("クラウドも、端末と同じになる", (await Promise.all(KEYS.map(async function (k) { return J(await a.get(k)) === J(T.doc()[k]); }))).every(Boolean));
    await a.go("list");
    T.ok("画面にも出て、選んでいた「病院」が選ばれたまま", await a.innerText("#folder-info-name") === "病院" && await a.innerText("#folder-info-count") === "3字" && await a.locator("#folder-tabs button").count() === 5, await a.innerText("#folder-tabs"));
    const backup = await a.get("cloudBackup");
    T.ok("合わせる前の記録の控えが残っている", J(JSON.parse(backup.records.written)) === '["水","木"]' && show(JSON.parse(backup.records.folders)) === "病院:病院 学校:学 家:家" && backup.writing === 0, J(backup));
  });
  scene("合わせている間に使う", async function (T) {
    T.cloud.docs["user-1"] = { version: 1, data: { folders: [{ id: 1, name: "旅行", kanji: ["駅"] }], written: ["山"], streak: null, quizMissed: [] } };
    const a = await T.device({ folders: J([{ id: 1, name: "病院", kanji: ["病"] }]), written: '["水"]' });
    let used = 0;
    const use = function (k) { return async function () { await a.write(k); await a.check(k, "病院"); used++; }; };
    T.cloud.beforeAnswer = use("木");
    await a.login();
    await a.waitForFunction(function () { return written.has("山"); });
    await a.settle();
    T.ok("初めて合わせる返事を待っている間に付けた「書けた」と、フォルダに入れた字も残る(クラウドにも)", used === 1 && sorted(T.doc().written) === sorted(["水", "木", "山"]) && show(T.doc().folders) === "旅行:駅 病院:病木", J(T.doc()));
    T.cloud.beforeAnswer = use("火");
    await a.write("川"); await a.waitForFunction(function () { return written.has("火"); }); await a.settle();
    T.ok("2回目からの返事を待っている間のことも残る", used === 2 && sorted(T.doc().written) === sorted(["水", "木", "山", "火", "川"]) && show(T.doc().folders) === "旅行:駅 病院:病木火", J(T.doc()));
    T.ok("端末とクラウドが同じ", J(await a.get("folders")) === J(T.doc().folders));
  });

  // ---------- 3. 2回目から / 消したフォルダが戻らない ----------
  scene("2つの端末", async function (T) {
    const start = { folders: J([{ id: 1, name: "病院", kanji: ["病"] }, { id: 2, name: "旅行", kanji: ["駅"] }]), written: '["水","木"]' };
    const a = await T.device(start), b = await T.device({ folders: J([{ id: 1, name: "旅行", kanji: ["旅"] }]) });
    await a.login(); await a.settle(); await b.login(); await b.settle();
    T.ok("2台目でログインすると、1台目の記録が出る", show(await b.get("folders")) === "病院:病 旅行:駅旅" && sorted(await b.get("written")) === sorted(["水", "木"]), show(await b.get("folders")));
    await a.sync();
    T.ok("1台目にも、2台目の記録が入る", show(await a.get("folders")) === "病院:病 旅行:駅旅");

    // 2台目がオフラインの間に、1台目でフォルダを消す・「書けた」を外す
    await b.offline(true);
    await a.dropFolder("病院"); await a.write("水"); await a.settle();
    await b.check("院", "病院"); await b.write("火"); await b.addFolder("学校"); await b.waitForTimeout(1800);
    T.ok("オフラインでも、端末に保存して使える", show(await b.get("folders")) === "病院:病院 旅行:駅旅 学校:" && (await b.get("written")).includes("火"));
    await b.go(""); await b.click("#account-btn");
    T.ok("オフラインのとき、メニューに「送れていない」と出る", (await b.innerText("#account-cloud")).includes("送れていない"), await b.innerText("#account-cloud"));
    await b.goBack();
    await b.offline(false);
    await b.waitForFunction(function () { return !hasUnsent(); });  // 何も押さなくても送る
    T.ok("つながると、自分で送る。オフラインの間に変えたことがクラウドに入る", show(T.doc().folders) === "旅行:駅旅 学校:" && T.doc().written.includes("火"), J(T.doc()));
    await b.go("list");
    T.ok("1台目で消したフォルダは、2台目から復活しない(2台目からも消える)", !show(await b.get("folders")).includes("病院") && !(await b.innerText("#folder-tabs")).includes("病院"));
    T.ok("1台目で外した「書けた」も、復活しない", sorted(T.doc().written) === sorted(["木", "火"]) && sorted(await b.get("written")) === sorted(["木", "火"]));
    await a.evaluate(function () { window.dispatchEvent(new Event("focus")); });
    await a.waitForFunction(function () { return written.has("火"); });
    await a.go("list");
    T.ok("1台目に戻ってくると、2台目で変えたことが画面に出る", (await a.innerText("#folder-tabs")).includes("学校") && show(await a.get("folders")) === "旅行:駅旅 学校:");
  });
  scene("オフラインで消したフォルダ", async function (T) {
    const a = await T.device({ folders: J([{ id: 1, name: "病院", kanji: ["病"] }, { id: 2, name: "旅行", kanji: [] }]) }), b = await T.device();
    await a.login(); await a.settle(); await b.login(); await b.settle();
    await b.offline(true); await b.dropFolder("病院");
    await a.write("水"); await a.settle();
    await b.offline(false); await b.settle(); await a.sync();
    T.ok("つながったあと、どちらの端末からも消えて、ほかの記録はそのまま", show(T.doc().folders) === "旅行:" && show(await a.get("folders")) === "旅行:" && show(await b.get("folders")) === "旅行:" && J(await b.get("written")) === '["水"]');
  });
  scene("使っているフォルダが、ほかの端末で消された", async function (T) {
    const a = await T.device({ folders: J([{ id: 1, name: "病院", kanji: ["病"] }]) }), b = await T.device();
    await a.login(); await a.settle(); await b.login(); await b.settle();
    await b.go("list"); await b.click("#folder-tabs button >> nth=1"); await b.click("#folder-edit"); await b.click('#folder-menu [data-action="add"]');
    await a.dropFolder("病院"); await a.settle();
    await b.sync(); await b.waitForTimeout(150);
    T.ok("開いていた画面が閉じて、一覧がふつうに使える", await b.visible("list-screen") && await b.evaluate(function () { return layers.length + "/" + ((history.state && history.state.depth) || 0); }) === "0/0");
  });
  scene("2回目のログイン", async function (T) {
    const a = await T.device({ written: '["水"]', folders: J([{ id: 1, name: "病院", kanji: ["病"] }]) });
    await a.login(); await a.settle(); await a.logout();
    await a.write("火"); await a.addFolder("学校");  // ログインしないで使う
    T.ok("ログアウト中に使っても、クラウドには送らない", J(T.doc().written) === '["水"]');
    await a.go(""); await a.login(); await a.settle();
    T.ok("合わせないで、クラウドの記録が、そのまま端末の記録になる", J(await a.get("written")) === '["水"]' && show(await a.get("folders")) === "病院:病" && J(T.doc().written) === '["水"]' && show(T.doc().folders) === "病院:病", J(T.doc()));
    T.ok("ログアウト中の記録は、控えに残っている", (await a.get("cloudBackup")).records.written === '["火"]');
    const b = await a.tab();
    T.ok("開き直しても、同じ", J(await b.evaluate(function () { return Array.from(written); })) === '["水"]');
  });
  scene("別の人", async function (T) {
    T.cloud.docs["user-2"] = { version: 1, data: { folders: [], written: ["山"], streak: null, quizMissed: [] } };
    const a = await T.device({ written: '["水"]' });
    await a.login("user-1"); await a.settle(); await a.logout();
    await a.login("user-2"); await a.settle();
    T.ok("前の人の記録が、次にログインした人に混ざらない", J(T.doc("user-2").written) === '["山"]' && J(await a.get("written")) === '["山"]' && J(T.doc("user-1").written) === '["水"]');
  });

  // ---------- 5. 設定は端末ごと ----------
  scene("設定", async function (T) {
    const a = await T.device({ jlpt: "5", hideGuide: "1" }), b = await T.device({ jlpt: "3" }, { lang: "es" });
    await a.login(); await a.settle(); await b.login(); await b.settle();
    const settings = function () { return ["lang", "jlpt", "hideGuide"].map(function (k) { return localStorage.getItem(k); }).join(); };
    T.ok("言語・レベル・「見本を隠す」は、ログインしても端末ごとのまま", await a.evaluate(settings) === "ja,5,1" && await b.evaluate(settings) === "es,3,");
    await b.logout();
    T.ok("ログアウトしても、設定はそのまま", await b.evaluate(settings) === "es,3,");
  });

  // ---------- 7. ログアウト ----------
  scene("ログアウト", async function (T) {
    const a = await T.device({ written: '["水"]', folders: J([{ id: 1, name: "病院", kanji: ["病"] }]), streak: J({ day: DAY(0), count: 5 }), quizMissed: '["火"]' });
    await a.login(); await a.settle();
    await a.write("木");  // 送る前に、すぐログアウトする
    await a.openLogout();
    T.ok("確認の文に「記録はアカウントに保存されています。ログインすると戻ります」", (await a.innerText("#confirm-text")).includes("記録はアカウントに保存されています。ログインすると戻ります"));
    await a.click("#confirm-yes");
    await a.waitForFunction(function () { return !authUser && layers.length === 0; });
    T.ok("直前に変えた記録も、クラウドに送り終わっている", sorted(T.doc().written) === sorted(["水", "木"]));
    const left = await a.evaluate(function () { return JSON.stringify(Object.fromEntries(Object.entries(localStorage).filter(function (x) { return !["lang", "today5", "cloudUsers"].includes(x[0]); }))); });
    T.ok("端末の記録が消えて、控えも残らない", sorted(Object.keys(JSON.parse(left))) === sorted(KEYS) && KEYS.every(function (k) { return ["[]", "null"].includes(JSON.parse(left)[k]); }), left);
    const home = await a.visible("login-btn") && !(await a.visible("streak")) && await a.locator("#five-list .done-mark").count() === 0 && (await a.innerText("#progress")).includes(" 0/");
    await a.go("list");
    T.ok("画面からも消えて、「ログイン」に戻る", home && await a.locator("#folder-tabs button").count() === 1 && await a.locator("#kanji-list .done-mark").count() === 0);
    T.ok("クラウドの記録は消えない", show(T.doc().folders) === "病院:病" && T.doc().streak.count === 5);
    await a.login(); await a.settle();
    T.ok("もう一度ログインすると、全部戻る", show(await a.get("folders")) === "病院:病" && sorted(await a.get("written")) === sorted(["水", "木"]) && (await a.get("streak")).count === 5 && J(await a.get("quizMissed")) === '["火"]');
  });
  scene("送れないログアウト", async function (T) {
    const a = await T.device({ written: '["水"]' });
    await a.login(); await a.settle();
    await a.offline(true); await a.write("木");
    await a.openLogout(); await a.click("#confirm-yes");
    await a.waitForSelector("#confirm-error:not(.hidden)");
    T.ok("オフラインでは、ログアウトしないで、送れなかったことを伝える", (await a.innerText("#confirm-error")).includes("送れなかった") && await a.evaluate(function () { return !!authUser; }));
    T.ok("端末の記録は消えない", sorted(await a.get("written")) === sorted(["水", "木"]));
    T.ok("「はい」を、もう一度押せる", await a.innerText("#confirm-yes") === "はい" && await a.isEnabled("#confirm-yes"));
    await a.offline(false);
    await a.click("#confirm-yes");
    await a.waitForFunction(function () { return !authUser && layers.length === 0; });
    T.ok("つながってから押すと、送ってからログアウトする", sorted(T.doc().written) === sorted(["水", "木"]) && J(await a.get("written")) === "[]");
  });
  scene("ログアウトの途中", async function (T) {
    const a = await T.device({ written: '["水"]' });
    await a.login(); await a.settle();
    T.cloud.delay = 600;
    await a.write("木"); await a.openLogout(); await a.click("#confirm-yes");
    T.ok("送っている間は「送っています…」と出て、もう一度は押せない", await a.innerText("#confirm-yes") === "送っています…" && await a.isDisabled("#confirm-yes"));
    await a.click("#confirm-no"); await a.waitForTimeout(2200);
    T.ok("途中で「いいえ」を押すと、ログアウトしない(記録はそのまま)", await a.evaluate(function () { return !!authUser; }) && sorted(await a.get("written")) === sorted(["水", "木"]));
    T.cloud.delay = 0;
    await a.evaluate(function () { window.__fakeAuth.fail = "x"; });
    await a.openLogout(); await a.click("#confirm-yes");
    await a.waitForSelector("#confirm-error:not(.hidden)");
    T.ok("Google のログアウトに失敗したときも、記録は消えない", (await a.innerText("#confirm-error")).includes("ログアウトできません") && sorted(await a.get("written")) === sorted(["水", "木"]));
    await a.click("#confirm-no"); await a.waitForTimeout(60);
    await a.write("火"); await a.settle();
    T.ok("そのあとも、クラウドに送れる", T.doc().written.includes("火"));
  });
  scene("ログアウトの途中で閉じた", async function (T) {
    const a = await T.device({ written: '["水"]' });
    await a.login(); await a.settle();
    await a.evaluate(function () { setLeaving(true); localStorage.removeItem("__fakeUser"); });  // ログアウトできたすぐあとに、閉じたときの様子
    await a.reload(); await a.waitForFunction(function () { return authStatus === "ready"; });
    T.ok("次に開いたとき、端末の記録を消す。クラウドの記録は消えない", J(await a.get("written")) === "[]" && await a.get("cloud") === null && J(T.doc().written) === '["水"]');
    await a.login(); await a.settle();
    await a.evaluate(function () { setLeaving(true); });  // ログアウトする前に、閉じたときの様子
    await a.reload(); await a.waitForFunction(function () { return authStatus === "ready"; });
    await a.write("木"); await a.settle();
    T.ok("ログアウトの前に閉じたときは、ログインしたまま、ふつうに使える", J(T.doc().written) === '["水","木"]');
  });

  // ---------- 8. 控えと、失敗したとき ----------
  scene("合わせるのに失敗", async function (T) {
    T.cloud.docs["user-1"] = { version: 1, data: { folders: [{ id: 9, name: "旅行", kanji: ["駅"] }], written: ["山"], streak: null, quizMissed: ["口"] } };
    const store = { folders: J([{ id: 1, name: "病院", kanji: ["病"] }]), written: '["水"]', quizMissed: '["火"]' };
    const same = async function (p) { return (await Promise.all(Object.keys(store).map(async function (k) { return J(await p.get(k)) === store[k]; }))).every(Boolean) && await p.get("cloud") === null; };
    const a = await T.device(store);
    // 途中の1つが保存できないようにする。控えも取れないとき → 何も変えない。控えは取れて、とちゅうで失敗 → 元に戻す
    const broken = function (bad) { window.__set = window.__set || Storage.prototype.setItem; window.__bad = bad; Storage.prototype.setItem = function (k, v) { if (k === window.__bad) throw new DOMException("full", "QuotaExceededError"); return window.__set.call(this, k, v); }; };
    await a.evaluate(broken, "cloudBackup");
    await a.login(); await a.waitForFunction(function () { return cloudFailed; });
    T.ok("控えが取れないときは、合わせない。端末の記録はそのまま", await same(a) && J(T.doc().written) === '["山"]');
    for (const bad of ["written", "quizMissed", "cloudUsers", "cloud"]) {
      await a.evaluate(broken, bad);
      await a.sync();
      T.ok("「" + bad + "」が保存できないときは、全部、元に戻す", await a.evaluate(function () { return cloudFailed; }) && await same(a) && await a.evaluate(function () { return folders.length + Array.from(written).join(""); }) === "1水");
    }
    await a.evaluate(broken, "");
    await a.sync();
    T.ok("そのあと、もう一度合わせると、うまくいく(同じものが2つにならない)", show(await a.get("folders")) === "旅行:駅 病院:病" && sorted(await a.get("written")) === sorted(["山", "水"]) && show(T.doc().folders) === "旅行:駅 病院:病", J(T.doc()));
  });
  scene("合わせている途中で止まった", async function (T) {
    // クラウドの記録を入れている途中で、ブラウザが止まったときの様子: 「書けた」だけが新しい
    const records = { folders: J([{ id: 1, name: "病院", kanji: ["病"] }]), written: '["水"]', streak: null, quizMissed: '["火"]' };
    const a = await T.device({ folders: J([{ id: 9, name: "旅行", kanji: [] }]), written: '["水"]', quizMissed: '["火"]', cloudBackup: J({ writing: Date.now() - 60000, records }) });
    T.ok("次に開いたとき、控えから元に戻る", show(await a.get("folders")) === "病院:病" && await a.get("streak") === null && await a.get("cloudBackup") === null && await a.evaluate(function () { return folders[0].name; }) === "病院");
  });
  // ---------- 復習の日・今日の5字 ----------
  // 今日の5字の、次の1字を、最後まで書く。lit なら、見本を光らせる
  const study = async function (page, lit = false) {
    await page.go("today");
    return page.evaluate(function (lit) {
      const k = lesson.k;
      for (let i = 0; i < 3 && !isDone(k); i++) {
        if (lit && !lesson.guide) showHint();
        while (strokeCount < STROKES[current.k].length) nextStroke();
        $("lesson-next").click();
      }
      return k;
    }, lit);
  };
  const reviewOf = async function (page, k) { return (await page.get("review")).find(function (r) { return r.k === k; }); };
  scene("復習の日", async function (T) {
    const store = { written: '["水","木"]', review: J([{ k: "水", next: DAY(0), step: 1, last: DAY(-3) }, { k: "木", next: DAY(-2), step: 0, last: null }]) };
    const a = await T.device(store), b = await T.device();
    await a.login(); await a.settle(); await b.login(); await b.settle();
    T.ok("2台目でも、同じ「今日の5字」になる(復習の2字と、新しい3字)", J((await a.get("today5")).kanji) === J((await b.get("today5")).kanji) && await b.innerText("#five-list") === await a.innerText("#five-list") && (await b.innerText("#five-list")).startsWith("?"), J([await a.get("today5"), await b.get("today5")]));
    const done = [await study(a), await study(a), await study(a)]; await a.settle();
    T.ok("書いた字の復習の日が、クラウドに入る", done.join("") === "木水一" && J(T.doc().review) === J([{ k: "水", next: DAY(7), step: 2, last: DAY(0) }, { k: "木", next: DAY(3), step: 1, last: DAY(0) }, { k: "一", next: DAY(1), step: 0, last: DAY(0) }]), J(T.doc().review));
    await b.sync(); await b.go("");
    T.ok("ほかの端末で今日書いた字は、書き終わった字になる(同じ日に2回復習しない)", await b.locator("#five-list .done-mark").count() === 3, await b.innerText("#five-list"));
    const c = await T.device(); await c.login(); await c.settle();
    T.ok("あとから増えた3台目でも、続き(4つ目)から", await c.locator("#five-list .done-mark").count() === 3 && await study(c) === (await a.get("today5")).kanji[3], J(await c.get("today5")));
    await c.settle(); await c.write("水"); await c.settle(); await a.sync();
    T.ok("1台で「書けた」を外すと、ほかの端末でも復習に出なくなる", !(await reviewOf(a, "水")) && !T.doc().review.some(function (r) { return r.k === "水"; }), J(T.doc().review));
  });
  scene("復習の日(両方がオフライン)", async function (T) {
    const list = [{ k: "水", next: DAY(0), step: 0, last: DAY(-1) }, { k: "木", next: DAY(0), step: 0, last: DAY(-1) }];
    const a = await T.device({ written: '["水","木"]', review: J(list) }), b = await T.device();
    await a.login(); await a.settle(); await b.login(); await b.settle();
    await a.offline(true); await b.offline(true);
    await study(a); await study(a); await study(b, true);
    await a.offline(false); await a.settle(); await b.offline(false); await b.settle(); await a.sync();
    T.ok("同じ日に「できた」と「もう一度」に分かれたら、早く復習するほうになる。片方だけで書いた字は、そのまま", (await reviewOf(a, "水")).next === DAY(1) && (await reviewOf(a, "木")).next === DAY(3) && J(await a.get("review")) === J(T.doc().review) && J(await b.get("review")) === J(T.doc().review), J(T.doc().review));
  });
  scene("新しくなる前からログインしていた人", async function (T) {
    // 前のアプリが保存したもの: review がない
    const old = { folders: [{ id: 1, name: "病院", kanji: ["病"] }], written: ["水", "木", "火", "山", "川"], streak: { day: DAY(-1), count: 9 }, quizMissed: ["口"] };
    T.cloud.docs["user-1"] = { version: 1, data: JSON.parse(J(old)) };
    const a = await T.device({ folders: J(old.folders), written: J(old.written), streak: J(old.streak), quizMissed: J(old.quizMissed), cloud: J({ uid: "user-1", base: old }), cloudUsers: '["user-1"]', __fakeUser: J({ uid: "user-1", email: "a@example.com" }) });
    await a.settle();
    T.ok("フォルダ・「書けた」・連続記録・間違えた字は、端末でもクラウドでもそのまま", (await Promise.all(Object.keys(old).map(async function (k) { return J(await a.get(k)) === J(old[k]) && J(T.doc()[k]) === J(old[k]); }))).every(Boolean), J(T.doc()));
    T.ok("復習の日が、1日2字ずつ付く", J(T.doc().review.map(function (r) { return r.k + r.next; })) === J(["水" + DAY(1), "木" + DAY(1), "火" + DAY(2), "山" + DAY(2), "川" + DAY(3)]), J(T.doc().review));
  });
  scene("別の人の「今日の5字」", async function (T) {
    const a = await T.device({ written: '["水"]', review: J([{ k: "水", next: DAY(0), step: 0, last: DAY(-1) }]) });
    await a.login("user-1"); await a.settle(); await study(a); await study(a); await a.settle(); await a.logout();
    T.ok("ログアウトすると、書き終わった印も、復習の「?」も残らない", await a.locator("#five-list .done-mark, #five-list .unknown").count() === 0 && (await a.innerText("#five-list")).length > 0, await a.innerText("#five-list"));
    await a.login("user-1"); await a.settle();
    T.ok("もう一度ログインすると、今日の続きから", await a.locator("#five-list .done-mark").count() === 2 && J((await a.get("review")).map(function (r) { return r.next; })) === J([DAY(3), DAY(1)]), J([await a.get("today5"), await a.get("review")]));
  });
  scene("こわれた記録", async function (T) {
    const a = await T.device({ folders: J([{ id: 1, name: "病院", kanji: ["病"] }]), written: '["水"]', quizMissed: '["火"]', review: J([{ k: "水", next: DAY(20), step: 3, last: DAY(-10) }]) });
    await a.login(); await a.settle();
    await a.evaluate(function () { localStorage.setItem("folders", "{{{"); localStorage.removeItem("written"); localStorage.setItem("quizMissed", "[null]"); localStorage.setItem("review", '[{"k":"水"}]'); });
    await a.reload(); await a.waitForFunction(function () { return authStatus === "ready"; }); await a.settle();
    T.ok("端末の記録がこわれても、クラウドの記録を消さない。端末も元に戻る", show(T.doc().folders) === "病院:病" && J(T.doc().written) === '["水"]' && J(T.doc().quizMissed) === '["火"]' && show(await a.get("folders")) === "病院:病" && J(await a.get("written")) === '["水"]' && T.doc().review[0].next === DAY(20) && (await a.get("review"))[0].next === DAY(20), J(T.doc()));
  });
  scene("クラウドが使えない", async function (T) {
    T.cloud.fail = true;
    const a = await T.device({ written: '["水"]' });
    await a.login(); await a.waitForFunction(function () { return cloudFailed; });
    await a.write("木");
    T.ok("断られても、端末には保存できて、ほかの機能も使える", sorted(await a.get("written")) === sorted(["水", "木"]) && (await a.innerText("#done-btn")).startsWith("✓"));
    T.cloud.fail = false;
    await a.waitForFunction(function () { return !hasUnsent(); });
    T.ok("使えるようになったら、送る", sorted(T.doc().written) === sorted(["水", "木"]));
  });
  scene("Firebase が読み込めないとき", async function (T) {
    const a = await T.device({ written: '["水"]' });
    await a.login(); await a.settle();
    let block = true;
    await a.context().route(/gstatic\.com/, function (route) { return block ? route.abort() : route.fallback(); });
    await a.reload(); await a.waitForFunction(function () { return authStatus === "failed"; });
    await a.write("木");
    T.ok("ログインしていた人も、端末に保存して使える", sorted(await a.get("written")) === sorted(["水", "木"]) && J(T.doc().written) === '["水"]');
    block = false;
    await a.reload(); await a.waitForFunction(function () { return authStatus === "ready"; }); await a.settle();
    T.ok("次に読み込めたときに、送る", sorted(T.doc().written) === sorted(["水", "木"]));
  });

  // ---------- 同じ端末の、2つのタブ ----------
  scene("2つのタブ", async function (T) {
    T.cloud.docs["user-1"] = { version: 1, data: { folders: [{ id: 1, name: "旅行", kanji: ["駅"] }], written: ["山"], streak: null, quizMissed: [] } };
    const a = await T.device({ folders: J([{ id: 1, name: "病院", kanji: ["病"] }]), written: '["水"]' });
    const b = await a.tab();
    await a.login(); await a.settle();
    await b.waitForFunction(function () { return !!authUser && !hasUnsent() && !cloudTimer; });
    T.ok("両方のタブが同時に合わせても、同じものが2つにならない", show(T.doc().folders) === "旅行:駅 病院:病" && show(await a.get("folders")) === "旅行:駅 病院:病" && sorted(T.doc().written) === sorted(["山", "水"]), J(T.doc()));
    await b.evaluate(function () { location.hash = encodeURIComponent("木"); }); await b.waitForTimeout(100); await b.click("#done-btn");
    await a.dropFolder("旅行"); await a.write("火");
    await a.settle(); await b.waitForFunction(function () { return !hasUnsent() && !cloudTimer; });
    T.ok("2つのタブで変えたことが、両方クラウドに入る", sorted(T.doc().written) === sorted(["山", "水", "木", "火"]) && show(T.doc().folders) === "病院:病", J(T.doc()));
    T.cloud.delay = 300;
    await b.evaluate(function () { syncCloud(); });  // もう片方が、やりとりの途中
    await a.logout();
    T.cloud.delay = 0;
    await b.waitForFunction(function () { return !authUser; });
    await b.evaluate(function () { window.dispatchEvent(new Event("focus")); }); await b.waitForTimeout(1200);
    T.ok("片方でログアウトすると、もう片方の画面からも記録が消えて、戻ってこない", J(await a.get("written")) === "[]" && J(await a.get("folders")) === "[]" && await a.get("cloud") === null && await b.evaluate(function () { return written.size + folders.length; }) === 0);
    T.ok("クラウドの記録は消えない", sorted(T.doc().written) === sorted(["山", "水", "木", "火"]) && show(T.doc().folders) === "病院:病");
  });

  // ---------- 文字 ----------
  scene("3つの言語", async function (T) {
    const a = await T.device();
    const missing = await a.evaluate(function () { return Object.keys(UI).flatMap(function (l) { return ["logoutConfirm", "logoutSending", "logoutUnsent", "cloudSaved", "cloudSending", "cloudWaiting"].filter(function (k) { return !UI[l][k]; }).map(function (k) { return l + "." + k; }); }); });
    T.ok("新しい文字が、日本語・英語・スペイン語にある", missing.length === 0, missing.join());
  });

  // ---------- 記録の合わせ方(計算だけ) ----------
  scene("合わせ方", async function (T) {
    const a = await T.device();
    const streak = function (x, y) { return a.evaluate(function (v) { return JSON.stringify([joinStreaks(v[0], v[1]), joinStreaks(v[1], v[0])].map(function (s) { return s && s.day + "/" + s.count; })); }, [x, y]); };
    const S = function (day, count) { return { day: "2026-03-" + String(day).padStart(2, "0"), count }; };
    const twice = function (text) { return J([text, text]); };
    T.ok("連続記録: 1〜5日と6日 → 6日間", await streak(S(5, 5), S(6, 1)) === twice("2026-03-06/6"));
    T.ok("連続記録: 重なっているとき(1〜5日と4〜6日) → 6日間", await streak(S(5, 5), S(6, 3)) === twice("2026-03-06/6"));
    T.ok("連続記録: 片方が中に入っているとき → 長いほう", await streak(S(6, 6), S(5, 2)) === twice("2026-03-06/6"));
    T.ok("連続記録: 間があいているとき → 新しいほう", await streak(S(3, 3), S(6, 1)) === twice("2026-03-06/1"));
    T.ok("連続記録: 片方がないとき → あるほう", await streak(null, S(6, 2)) === twice("2026-03-06/2") && await streak(null, null) === "[null,null]");

    // 3つの端末を、でたらめに使う。端末は、ときどきだけクラウドと合わせる
    const bad = await a.evaluate(function () {
      let seed = 5;
      const random = function (n) { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; };
      const ks = Array.from("水木火山川人"), ns = ["あ", "い", "う", "え"];
      let id = 100, checks = 0;
      for (let round = 0; round < 400; round++) {
        let cloud = copyData(NO_RECORDS);
        const devices = [0, 1, 2].map(function () { return { base: copyData(NO_RECORDS), mine: copyData(NO_RECORDS) }; }), dropped = new Set();
        const sync = function (d) {
          const moved = new Map(), next = addChanges(d.base, d.mine, cloud, moved);
          if (!sameData(addChanges(d.base, d.mine, next, new Map()), next) && moved.size === 0) return "2回送ると変わる";  // 返事だけが届かなかったとき
          d.base = next; d.mine = copyData(next); cloud = copyData(next);
          if (new Set(next.folders.map(function (f) { return f.name; })).size !== next.folders.length) return "同じ名前のフォルダが2つ";
          if (new Set(next.folders.map(function (f) { return f.id; })).size !== next.folders.length) return "同じ番号のフォルダが2つ";
          if (next.folders.some(function (f) { return dropped.has(f.id); })) return "消したフォルダが復活した";
          if (next.review.map(function (r) { return r.k; }).join() !== next.written.join()) return "「書けた」と復習の日が合わない";
          checks++;
          return "";
        };
        for (let i = 0; i < 40; i++) {
          const d = devices[random(3)], dice = random(8), f = d.mine.folders[random(d.mine.folders.length || 1)], k = ks[random(6)], n = ns[random(4)];
          const free = !d.mine.folders.some(function (g) { return g.name === n; });
          const flip = function (list) { return list.includes(k) ? list.filter(function (x) { return x !== k; }) : list.concat(k); };
          let problem = "";
          if (dice === 0 && free) d.mine.folders.push({ id: ++id, name: n, kanji: [k] });
          else if (dice === 1 && f) { d.mine.folders = d.mine.folders.filter(function (g) { return g !== f; }); if (d.base.folders.some(function (g) { return g.id === f.id; })) dropped.add(f.id); }
          else if (dice === 2 && f && free) f.name = n;
          else if (dice === 3 && f) f.kanji = flip(f.kanji);
          else if (dice === 4) {  // 「書けた」と復習の日は、いつも一緒に変わる。付いている字は、半分は復習しただけ
            const had = d.mine.written.includes(k), again = had && random(2), r = { k: k, next: "2026-03-1" + random(9), step: random(4), last: random(2) ? "2026-03-0" + (1 + random(8)) : null };
            if (!again) d.mine.written = flip(d.mine.written);
            d.mine.review = d.mine.review.filter(function (x) { return x.k !== k; }).concat(had && !again ? [] : r);
          }
          else if (dice === 5) d.mine.quizMissed = flip(d.mine.quizMissed);
          else if (dice > 5) {
            // ほかの端末がまだ消したことを知らせていない間は、クラウドに残っていてよい
            const waiting = devices.filter(function (x) { return x !== d; }).flatMap(function (x) { return x.base.folders.filter(function (g) { return dropped.has(g.id) && !x.mine.folders.some(function (h) { return h.id === g.id; }); }); });
            waiting.forEach(function (g) { dropped.delete(g.id); });
            problem = sync(d);
            waiting.forEach(function (g) { dropped.add(g.id); });
          }
          if (problem) return round + "-" + i + ": " + problem;
        }
        for (const d of devices) sync(d);
        for (const d of devices) { const p = sync(d); if (p) return round + "-最後: " + p; }
        if (!devices.every(function (d) { return sameData(d.mine, cloud); })) return round + ": 最後に全部の端末が同じにならない";
        // 1台だけで変えたことは、かならずそのとおりになる
        const d = devices[0];
        d.mine.written = ["山"]; d.mine.review = [{ k: "山", next: "2026-03-20", step: 0, last: "2026-03-19" }]; d.mine.folders = [{ id: ++id, name: "新", kanji: ["川"] }]; d.mine.quizMissed = [];
        const want = copyData(d.mine);
        sync(d);
        if (!sameData(cloud, want)) return round + ": 1台で変えたことが、そのとおりにならない";
      }
      return checks > 1000 ? "" : "確かめた数が少ない " + checks;
    });
    T.ok("3つの端末を、でたらめに 400回 × 40手 使っても、消したフォルダが復活せず、最後は全部同じになる", bad === "", bad);
  });

  let next = 0;
  await Promise.all([1, 2, 3, 4].map(async function () { while (next < scenes.length) await scenes[next++](); }));
  await browser.close();
  everything.push([name, R]);
}

const bad = everything.reduce(function (n, x) { return n + x[1].failed().length; }, 0);
console.log("問題", bad, "/", everything.reduce(function (n, x) { return n + x[1].list.length; }, 0));
const all = Array.from(new Set(everything.flatMap(function (x) { return x[1].list.map(function (r) { return r.name; }); }))).sort();
const rows = all.map(function (what) { return "| " + cell(what) + " | " + everything.map(function (x) { const s = x[1].list.find(function (y) { return y.name === what; }); return !s ? "—" : s.pass ? "○" : "× " + cell(s.detail); }).join(" | ") + " |"; });
if (!wanted.length || process.env.WRITE_REPORT) writeReport("test_cloud.md", ["# クラウドへの保存のテスト", "", "- 作った時刻: " + today(), "- 作り方: `node tools/test_cloud.mjs`", "- 本物の Firebase には、つないでいない(にせもののログインとクラウド)", "- 見つかった問題: **" + bad + "**", "",
  "| 確かめたこと | " + names.join(" | ") + " |", "|---|" + names.map(function () { return "---|"; }).join("")].concat(rows));
if (bad) process.exitCode = 1;
