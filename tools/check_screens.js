// 画面の表示のチェック(ブラウザで動かす)
//
// 使い方:
//   1. アプリ(index.html)をブラウザで開く(公開サイトでも、手元のサーバーでもよい)
//   2. 開発者ツールのコンソールを開いて、このファイルの中身を全部貼り付けて、Enter
//   3. 全部の字の漢字の画面を、日本語・English・Español で1回ずつ出して確かめ、結果(Markdown)をコンソールに出す
//      (結果は tools/reports/screens.md に貼っておくと、あとで比べやすい)
//
// 確かめること:
//   - 画面に "undefined" "null" が出ていないか
//   - 空の枠(中身のない読み・単語・意味の欄など)が出ていないか
//   - 送り仮名([ ] の部分)が、赤い文字(class="oku")で出ているか
//   - 途中でエラーが出ないか(コンソールのエラーも数える)
// 言語の設定やフォルダなど、保存しているものは変えない(終わったら元の画面に戻す)。
(async function checkScreens() {
  const errors = [];
  const origError = console.error;
  const onError = function (e) { errors.push(String(e.message || e)); };
  console.error = function () { errors.push(Array.from(arguments).join(" ")); origError.apply(console, arguments); };
  window.addEventListener("error", onError);

  const saveLang = lang;
  const problems = [];
  let screens = 0, okuExpected = 0, okuShown = 0;
  const shown = function (el) { return el && el.offsetParent !== null; };

  for (const l of ["ja", "en", "es"]) {
    lang = l;
    for (const item of KANJI) {
      try {
        current = null;  // 同じ字でも描き直す
        showKanji(item);
        screens++;
        const screen = document.getElementById("kanji-screen");
        const text = screen.innerText;
        if (/\bundefined\b|\bnull\b/.test(text)) problems.push(item.k + " (" + l + "): undefined / null が出ている");
        // 空の枠: 出ているのに中身がない欄
        const boxes = screen.querySelectorAll(".yomi, .words, .word, .forms, .tr, .rm, .sentence, #meaning, #reading, #level-badge");
        boxes.forEach(function (el) {
          if (!shown(el)) return;
          const inner = el.cloneNode(true);
          inner.querySelectorAll(".tag").forEach(function (t) { t.remove(); });  // 「意味」などの見出しは除く
          if (!inner.textContent.trim()) problems.push(item.k + " (" + l + "): 空の欄(" + (el.id || el.className) + ")");
        });
        // 送り仮名が赤い文字で出ているか(訓読みの1行目)
        const want = item.kun.map(function (r) { return (r.yomi.match(/\[([^\]]+)\]/) || [])[1]; }).filter(Boolean);
        const got = Array.from(document.querySelectorAll("#kun-list .yomi .oku")).map(function (s) { return s.textContent; });
        okuExpected += want.length;
        okuShown += got.length;
        if (want.join("|") !== got.join("|")) problems.push(item.k + " (" + l + "): 送り仮名の赤い部分が違う(データ " + want.join("、") + " / 画面 " + got.join("、") + ")");
        if (/[\[\]]/.test(document.getElementById("kun-list").innerText)) problems.push(item.k + " (" + l + "): [ ] が画面に残っている");
      } catch (e) {
        problems.push(item.k + " (" + l + "): エラー " + e.message);
      }
    }
  }

  lang = saveLang;
  current = null;
  route();  // 元の画面に戻す
  console.error = origError;
  window.removeEventListener("error", onError);

  const lines = [
    "# 画面の表示のチェック", "",
    "- 作った日: " + new Date().toISOString().slice(0, 10),
    "- 作り方: アプリを開いて、tools/check_screens.js の中身をコンソールで動かす",
    "- 見た画面: " + KANJI.length + " 字 × 3言語 = " + screens + " 画面", "",
    "| チェック | 結果 |", "|---|---|",
    "| undefined / null・空の欄・[ ] の残り・送り仮名の赤い部分 | " + problems.length + " 件 |",
    "| 送り仮名の赤い部分(データの数 / 画面に出た数) | " + okuExpected + " / " + okuShown + " |",
    "| コンソールのエラー | " + errors.length + " 件 |", "",
    "## 見つかったこと", "",
  ].concat(problems.length ? problems.map(function (p) { return "- " + p; }) : ["なし"])
   .concat(["", "## コンソールのエラー", ""])
   .concat(errors.length ? errors.map(function (e) { return "- " + e; }) : ["なし"]);
  const markdown = lines.join("\n");
  console.log(markdown);
  return markdown;
})();
