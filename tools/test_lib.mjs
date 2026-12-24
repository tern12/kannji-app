// 本物のブラウザで動かすテストの、共通の部品(tools/test_*.mjs が使う)
//
// 用意(リポジトリの外のフォルダで。リポジトリには入れない):
//   npm install playwright
//   npx playwright install chromium webkit
// 動かし方(リポジトリのいちばん上のフォルダで。PLAYWRIGHT_DIR は、上の npm install をしたフォルダ):
//   PLAYWRIGHT_DIR=/path/to/folder node tools/test_basic.mjs
//
// 本物の Firebase には、つながない:
//   テスト用のサーバー(127.0.0.1)以外への通信は、全部止める。
//   ログインの見た目を確かめるときだけ、下の FAKE_AUTH(にせもの)を代わりに渡す。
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

// index.html と audio/ などを出すだけの、小さなサーバー。空いている番号を使う
export function startServer(root = path.resolve(process.env.TEST_ROOT || ROOT)) {
  const server = http.createServer(function (req, res) {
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
    server.listen(0, "127.0.0.1", function () { resolve({ server, url: "http://127.0.0.1:" + server.address().port + "/" }); });
  });
}

// にせもののログイン。window.__fakeAuth.fail に番号(auth/…)を入れると、失敗する
export const FAKE_AUTH = {
  "firebase-app.js": "export function initializeApp() { return {}; }",
  "firebase-auth.js": `
    let tell = function () {};
    const KEY = "__fakeUser";
    const read = function () { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
    window.__fakeAuth = { fail: "" };
    export function getAuth() { return {}; }
    export class GoogleAuthProvider {}
    export async function signInWithPopup() {
      if (window.__fakeAuth.fail) throw Object.assign(new Error("fake"), { code: window.__fakeAuth.fail });
      localStorage.setItem(KEY, JSON.stringify({ email: "test.user.with.a.very.long.address@example.com" }));
      tell(read());
    }
    export async function signOut() {
      if (window.__fakeAuth.fail) throw new Error("fake");
      localStorage.removeItem(KEY);
      tell(null);
    }
    export function onAuthStateChanged(auth, callback) { tell = callback; setTimeout(function () { callback(read()); }, 0); }`,
};

// 新しいブラウザの入れもの(保存しているものは空)を作って、ページを1つ開く用意をする。
//   lang: はじめから選んである言語("" なら、言語を聞く画面から)、store: はじめから入れておく localStorage、
//   fakeAuth: にせもののログインを使うか。errors に、画面で起きたエラーがたまる
export async function openPage(browser, url, { width = 375, height = 667, lang = "ja", store = {}, fakeAuth = false, touch = width < 768, context: options = {} } = {}) {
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
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", function (e) { errors.push("エラー: " + e.message); });
  page.on("console", function (m) {
    if (m.type() !== "error") return;
    if (/ERR_FAILED|Failed to load resource|access control checks|Cross-Origin|CORS/i.test(m.text()) && /gstatic\.com|firebase/.test(m.text() + (m.location().url || ""))) return;  // わざと止めた Firebase
    errors.push("コンソール: " + m.text() + " " + (m.location().url || ""));
  });
  await page.goto(url);
  return { context, page, errors, blocked };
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
