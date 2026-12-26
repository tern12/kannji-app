// 本物のブラウザで動かすテストの、共通の部品(tools/test_*.mjs が使う)
//
// 用意(リポジトリの外のフォルダで。リポジトリには入れない):
//   npm install playwright
//   npx playwright install chromium webkit
// 動かし方(リポジトリのいちばん上のフォルダで。PLAYWRIGHT_DIR は、上の npm install をしたフォルダ):
//   PLAYWRIGHT_DIR=/path/to/folder node tools/test_features.mjs
//
// 本物の Firebase には、つながない:
//   テスト用のサーバー(127.0.0.1)以外への通信は、全部止める。
//   ログインとクラウドへの保存を確かめるときだけ、下の FAKE_AUTH(にせもの)を代わりに渡す。
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const REPORTS = path.join(ROOT, "tools", "reports");
const require = createRequire(path.join(process.env.PLAYWRIGHT_DIR || ROOT, "package.json"));
export const playwright = require("playwright");

const TYPES = { ".html": "text/html; charset=utf-8", ".mp3": "audio/mpeg", ".png": "image/png", ".webmanifest": "application/manifest+json" };

// にせもののクラウド。人の ID → { version: 何回目に書いたものか, data: 記録 }。どのブラウザ(端末)からも、同じものが見える。
// テストから、直接見たり、書きかえたりしてよい。cloud.fail = true にすると、読むのも書くのも断る。cloud.delay は、返事を待たせる時間(ミリ秒)。
// cloud.beforeAnswer に関数を入れると、書き終わってから返事をするまでの間に、1回だけ動かす
export function makeCloud() { return { docs: {}, fail: false, delay: 0, beforeAnswer: null, reads: 0, writes: 0 }; }

function answerCloud(cloud, req, res) {
  let body = "";
  req.on("data", function (part) { body += part; });
  req.on("end", async function () {
    const uid = new URL(req.url, "http://x").searchParams.get("uid");
    const send = function (status, value) { res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" }); res.end(JSON.stringify(value)); };
    if (cloud.delay) await new Promise(function (resolve) { setTimeout(resolve, cloud.delay); });
    if (cloud.fail) return send(403, {});
    const now = cloud.docs[uid] || { version: 0, data: null };
    if (req.method === "GET") { cloud.reads++; return send(200, now); }
    const { version, data } = JSON.parse(body);
    if (version !== now.version) return send(409, {});  // 読んでから書くまでに、ほかの端末が書いていた
    cloud.writes++;
    cloud.docs[uid] = { version: version + 1, data: Object.assign({}, now.data, data) };
    const task = cloud.beforeAnswer;
    cloud.beforeAnswer = null;
    if (task) await task();
    send(200, {});
  });
}

// index.html と audio/ などを出すだけの、小さなサーバー。空いている番号を使う
export function startServer(root = path.resolve(process.env.TEST_ROOT || ROOT), cloud = makeCloud()) {
  const server = http.createServer(function (req, res) {
    if (req.url.startsWith("/__cloud?")) { answerCloud(cloud, req, res); return; }
    const name = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const file = path.join(root, name === "/" ? "index.html" : name);
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    const body = fs.readFileSync(file);
    const type = TYPES[path.extname(file)] || "application/octet-stream";
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || "");  // WebKit は、音声を少しずつ取りに来る
    if (range) {
      const from = Number(range[1]), to = range[2] ? Math.min(Number(range[2]), body.length - 1) : body.length - 1;
      res.writeHead(206, { "Content-Type": type, "Accept-Ranges": "bytes", "Content-Range": "bytes " + from + "-" + to + "/" + body.length, "Content-Length": to - from + 1 });
      res.end(body.subarray(from, to + 1));
      return;
    }
    res.writeHead(200, { "Content-Type": type, "Content-Length": body.length, "Accept-Ranges": "bytes" });
    res.end(body);
  });
  return new Promise(function (resolve) {
    server.listen(0, "127.0.0.1", function () { resolve({ server, cloud, url: "http://127.0.0.1:" + server.address().port + "/" }); });
  });
}

// にせもののログインと、にせもののクラウド(上の makeCloud と話す)。window.__fakeAuth.fail に番号(auth/…)を入れると、ログインとログアウトが失敗する。
// window.__fakeAuth.uid を変えると、別の人としてログインする。ほかのタブでのログイン・ログアウトも、本物と同じように伝わる
export const FAKE_AUTH = {
  "firebase-app.js": "export function initializeApp() { return {}; }",
  "firebase-auth.js": `
    let tell = function () {};
    const KEY = "__fakeUser";
    const read = function () { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
    window.__fakeAuth = { fail: "", uid: "user-1" };
    window.addEventListener("storage", function (e) { if (e.key === KEY || e.key === null) tell(read()); });
    export function getAuth() { return {}; }
    export class GoogleAuthProvider {}
    export async function signInWithPopup() {
      if (window.__fakeAuth.fail) throw Object.assign(new Error("fake"), { code: window.__fakeAuth.fail });
      localStorage.setItem(KEY, JSON.stringify({ uid: window.__fakeAuth.uid, email: "test.user.with.a.very.long.address@example.com" }));
      tell(read());
    }
    export async function signOut() {
      if (window.__fakeAuth.fail) throw new Error("fake");
      localStorage.removeItem(KEY);
      tell(null);
    }
    export function onAuthStateChanged(auth, callback) { tell = callback; setTimeout(function () { callback(read()); }, 0); }`,
  "firebase-firestore-lite.js": `
    export function getFirestore() { return {}; }
    export function doc(db, users, uid) { return { users, uid }; }
    async function ask(ref, options) {
      if (ref.users !== "users") throw new Error("保存先が違う: " + ref.users);
      const answer = await fetch("/__cloud?uid=" + encodeURIComponent(ref.uid), options);
      if (answer.status === 409) return null;
      if (!answer.ok) throw Object.assign(new Error("fake"), { code: "permission-denied" });
      return answer.json();
    }
    const found = function (now) { return { exists: function () { return now.data !== null; }, data: function () { return now.data; } }; };
    export async function getDoc(ref) { return found(await ask(ref)); }
    export async function runTransaction(db, body) {
      for (let i = 0; i < 5; i++) {
        let version, to, data = null;
        await body({
          get: async function (ref) { const now = await ask(ref); version = now.version; to = ref; return found(now); },
          set: function (ref, next, options) { if (!options || !options.merge) throw new Error("merge がない"); data = next; },
        });
        if (!data || await ask(to, { method: "POST", body: JSON.stringify({ version, data }) })) return;
      }
      throw Object.assign(new Error("fake"), { code: "aborted" });
    }`,
};

// 新しいブラウザの入れもの(保存しているものは空)を作って、ページを1つ開く用意をする。
//   lang: はじめから選んである言語("" なら、言語を聞く画面から)、store: はじめから入れておく localStorage、
//   clock: 端末の時計のはじめの時刻 [年, 月, 日, 時, 分](なければ本物の時刻。下の fakeClock)、
//   fakeAuth: にせもののログインを使うか、at: はじめに開く画面("" は最初の画面、"list" は「漢字一覧」)。errors に、画面で起きたエラーがたまる
export async function openPage(browser, url, { width = 375, height = 667, lang = "ja", store = {}, fakeAuth = false, at = "", touch = width < 768, clock = null, context: options = {} } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch && browser.browserType().name() !== "firefox", ...options });
  const blocked = [];
  await context.route(function (u) { return u.origin !== new URL(url).origin; }, function (route) {
    const name = new URL(route.request().url()).pathname.split("/").pop();
    if (fakeAuth && FAKE_AUTH[name]) return route.fulfill({ contentType: "text/javascript", headers: { "Access-Control-Allow-Origin": "*" }, body: FAKE_AUTH[name] });
    blocked.push(route.request().url());
    return route.abort();
  });
  const first = Object.assign(lang ? { lang } : {}, store);
  await context.addInitScript(function (first) {
    if (location.protocol === "about:" || sessionStorage.getItem("__ready")) return;  // 開き直したときは、入れ直さない
    sessionStorage.setItem("__ready", "1");
    for (const key in first) localStorage.setItem(key, first[key]);
  }, first);
  if (clock) await context.addInitScript(fakeClock, clock);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", function (e) { errors.push("エラー: " + e.message); });
  page.on("console", function (m) {
    if (m.type() !== "error") return;
    if (/ERR_FAILED|Failed to load resource|access control checks|Cross-Origin|CORS/i.test(m.text()) && /gstatic\.com|firebase/.test(m.text() + (m.location().url || ""))) return;  // わざと止めた Firebase
    if (/Failed to load resource/.test(m.text()) && (m.location().url || "").includes("/__cloud?")) return;  // わざと断った・オフラインにした、にせもののクラウド
    errors.push("コンソール: " + m.text() + " " + (m.location().url || ""));
  });
  await page.goto(url + (at ? "#" + at : ""));
  return { context, page, errors, blocked };
}

// 画面の中で動かす(page.evaluate(studyOne, lit)): 「今日の5字」の今の字を最後まで書いて、説明の画面から、次の字へ進む。
// lit なら、見本なしの回で見本を光らせる(「もう一度」になる)。書いた字を返す
export async function studyOne(lit) {
  const k = lesson.k;
  for (let i = 0; i < 3 && !isDone(k); i++) {
    if (lit && !lesson.guide) showHint();
    while (strokeCount < STROKES[current.k].length) nextStroke();
    if (!isDone(k)) $("lesson-next").click();
  }
  for (let i = 0; i < 200 && !isShown("lesson-about"); i++) await new Promise(function (resolve) { setTimeout(resolve, 20); });
  $("about-next").click();
  return k;
}

// 時計を動かすテストの用意。openPage の clock か、context.addInitScript(fakeClock, はじめの時刻) で入れる。
// 画面の中の Date だけを、ずらした時刻にする(時間は、ふつうに流れる。アニメやタイマーは変えない)。
//   __setClock(年, 月, 日, 時, 分, 秒) … 端末の時計を、その時刻(端末のある場所の時間)にする
//   __setInstant(ミリ秒)            … 端末の時計を、世界で同じ瞬間の数字で決める(時差のテスト用)
// 開き直しても、同じタブなら、ずれは残る
export function fakeClock(first) {
  if (location.protocol === "about:") return;
  const Real = Date;
  const local = function (y, m, d, hour = 9, minute = 0, second = 0) { return new Real(y, m - 1, d, hour, minute, second).getTime(); };
  const saved = sessionStorage.getItem("__shift");
  let shift = saved !== null ? Number(saved) : first ? local(...first) - Real.now() : 0;
  const keep = function (ms) { shift = ms - Real.now(); sessionStorage.setItem("__shift", String(shift)); };
  if (saved === null && first) keep(local(...first));
  window.Date = class extends Real {
    constructor(...args) { if (args.length) super(...args); else super(Real.now() + shift); }
    static now() { return Real.now() + shift; }
  };
  window.__setClock = function (...time) { keep(local(...time)); };
  window.__setInstant = keep;
}

// 今の字の画を、マウスで1本書く。how: "ok"(見本どおり)か "wrong"(どの画とも合わない、右下から左上への線)
export async function drawByMouse(page, how = "ok", points = 7) {
  const line = await page.evaluate(function ([how, n]) {
    $("frame").scrollIntoView({ block: "nearest" });
    const m = $("frame").getScreenCTM();
    const at = function (x, y) { const q = new DOMPoint(x, y).matrixTransform(m); return [q.x, q.y]; };
    if (how === "wrong") return Array.from({ length: n }, function (_, i) { return at(98 - 88 * i / (n - 1), 100 - 88 * i / (n - 1)); });
    const model = modelStrokes(current.k)[strokeCount];
    return Array.from({ length: n }, function (_, i) { return at(...model[Math.round((model.length - 1) * i / (n - 1))]); });
  }, [how, points]);
  await page.mouse.move(...line[0]);
  await page.mouse.down();
  for (const p of line.slice(1)) await page.mouse.move(...p);
  await page.mouse.up();
}

// 漢字一覧の「フォルダ ▾」がしまってあれば、出す
export async function openFolders(page) {
  await page.evaluate(function () { if (isShown("list-screen") && !isShown("folder-bar")) $("folder-toggle").click(); });
}

// 結果をためて、最後に出す
export function makeResults() {
  const list = [];
  return {
    list,
    ok(name, pass, detail = "") {
      list.push({ name, pass: !!pass, detail: String(detail) });
      console.log((pass ? "○ " : "× ") + name + (detail && !pass ? " … " + detail : ""));
      return !!pass;
    },
    failed() { return list.filter(function (r) { return !r.pass; }); },
  };
}

export function today() { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16).replace("T", " "); }
export function cell(text) { return String(text).replace(/\|/g, "\\|").replace(/\n/g, " "); }
export function writeReport(name, lines) {
  if (process.env.TEST_ROOT) { console.log(lines.join("\n")); return; }  // 別の版を試しているときは、結果のファイルを書きかえない
  fs.writeFileSync(path.join(REPORTS, name), lines.join("\n") + "\n", "utf8"); console.log("→ tools/reports/" + name); }
