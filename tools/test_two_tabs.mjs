// アプリを2つのタブで開いたときに、記録が消えないかのテスト(用意と動かし方は tools/test_lib.mjs)
//
// 例: LINE などのリンクから何回か開くと、同じアプリのタブが2つ以上になる。どちらのタブも、開いたときの記録を覚えているので、
// あとから保存したほうが、もう片方の記録を上書きしないかを見る。タブを切りかえたとき(visibilitychange)も起こす。
// 結果は tools/reports/test_two_tabs.md
import { playwright, startServer, openPage, makeResults, today, cell, writeReport } from "./test_lib.mjs";

const { server, url } = await startServer();
const browser = await playwright.chromium.launch();
const R = makeResults();
const open = async function (body) {
  const { context, page } = await openPage(browser, url, {});
  const other = await context.newPage();  // あとから開いた、2つ目のタブ
  await other.goto(url);
  const go = async function (p, k) { await p.bringToFront(); await p.evaluate(function (k) { document.dispatchEvent(new Event("visibilitychange")); location.hash = k && encodeURIComponent(k); }, k); await p.waitForTimeout(100); };
  const store = function (key) { return page.evaluate(function (key) { return JSON.parse(localStorage.getItem(key)); }, key); };
  await body(page, other, go, store);
  await context.close();
};

await open(async function (a, b, go, store) {
  await go(a, "水"); await a.click("#done-btn");
  await go(b, "木"); await b.click("#done-btn");
  const saved = await store("written");
  R.ok("タブ1で「水」、タブ2で「木」を「書けた」にすると、両方残る", saved.includes("水") && saved.includes("木"), "残ったのは「" + saved.join("") + "」だけ");
});
await open(async function (a, b, go, store) {
  for (const [p, name] of [[a, "病院"], [b, "旅行"]]) {
    await go(p, "");
    await p.click("#folder-add"); await p.fill("#folder-name", name); await p.click("#folder-save"); await p.click("#pick-close"); await p.waitForTimeout(80);
  }
  const names = (await store("folders")).map(function (f) { return f.name; });
  R.ok("タブ1で「病院」、タブ2で「旅行」のフォルダを作ると、両方残る", names.includes("病院") && names.includes("旅行"), "残ったのは「" + names.join("、") + "」だけ");
});
await open(async function (a, b, go, store) {
  await go(b, "木"); await b.click("#done-btn");
  await a.reload();
  await go(a, "水"); await a.click("#done-btn");
  const saved = await store("written");
  R.ok("再読み込みしてから使えば、両方残る", saved.includes("水") && saved.includes("木"), saved.join(""));
});
await browser.close();
server.close();
writeReport("test_two_tabs.md", ["# 2つのタブで開いたときのテスト", "", "- 作った時刻: " + today(), "- 作り方: `node tools/test_two_tabs.mjs`", "", "| 確かめたこと | 結果 | |", "|---|---|---|"]
  .concat(R.list.map(function (r) { return "| " + cell(r.name) + " | " + (r.pass ? "○" : "×") + " | " + cell(r.pass ? "" : r.detail) + " |"; }))
  .concat(["", "## わかったこと", "",
    "- アプリは、開いたときに記録を1回だけ読み、あとは自分の覚えているものを保存する。そのため、2つのタブで使うと、**あとから保存したタブが、もう片方で付けた記録を消してしまう**",
    "- 起きやすい場面: リンクから何回も開いて、古いタブが残っているとき。Android で、ホーム画面のアプリとブラウザの両方を使うとき",
    "- 直し方の案: タブが前に出たとき(visibilitychange)と、ほかのタブが保存したとき(storage)に、記録を読み直す。保存のしくみを変えるので、今回は直さず、報告だけにした",
    "- それまでの使い方: タブを1つだけにするか、使う前に再読み込みする", "",
    "## もう1つ、記録が消えるかもしれない場面(ここでは確かめられない)", "",
    "- iPhone の Safari には、7日間そのサイトを使わないと、保存したもの(localStorage)を消す決まりがある、と WebKit が2020年に発表している。ホーム画面に追加したアプリは、日にちの数え方が別(使った日だけ数える)とされている",
    "- 今の iPhone でもそうかは、確かめていない。友だちが iPhone なら、「ホーム画面に追加」をすすめておくと安心"]));
