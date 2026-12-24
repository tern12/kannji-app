# でたらめ操作のテスト

- 作った時刻: 2026-12-24 03:47
- 作り方: `node tools/test_random.mjs`(同じ種なら、同じ順番で押す。種を付けて動かすと、くわしい手順が出る)
- 操作: 1000 回 × 20 回(半分は、にせもののログイン付き)

| 種 | 見つかった問題 | いちばん遅い操作 | 終わったときの「書けた」 | フォルダ |
|---|---|---|---|---|
| 1 | 0 | 383ms | 10 | 0 |
| 2 | 0 | 405ms | 11 | 0 |
| 3 | 0 | 350ms | 17 | 0 |
| 4 | 0 | 315ms | 14 | 0 |
| 5 | 0 | 602ms | 17 | 0 |
| 6 | 0 | 582ms | 10 | 1 |
| 7 | 0 | 671ms | 15 | 0 |
| 8 | 0 | 614ms | 8 | 0 |
| 9 | 0 | 349ms | 19 | 1 |
| 10 | 0 | 674ms | 11 | 1 |
| 11 | 0 | 391ms | 9 | 0 |
| 12 | 0 | 548ms | 13 | 0 |
| 13 | 0 | 398ms | 12 | 0 |
| 14 | 0 | 363ms | 17 | 0 |
| 15 | 0 | 314ms | 20 | 0 |
| 16 | 0 | 251ms | 9 | 0 |
| 17 | 0 | 228ms | 16 | 0 |
| 18 | 0 | 252ms | 1 | 0 |
| 19 | 0 | 257ms | 17 | 0 |
| 20 | 0 | 262ms | 9 | 0 |

## した操作の数(20回の合計)

書く 2387、戻る 1604、押す 漢字 1403、押す フォルダやレベルのタブ 1055、押す speak 1009、押す check-toggle 994、名前を入れて保存 835、検索 808、押す back-btn 649、押す tab-see 630、押す done-btn 586、押す tab-write 581、押す folder-btn 570、Esc 470、押す clear-btn 459、スクロール 408、向きを変える 396、進む 391、押す kanji-folder-done 386、押す account-btn 331、再読み込み 304、押す peek-btn 207、押す ja 191、押す check-toggle list-filter 189、押す quiz-btn 187、押す es 183、押す credits-link 179、押す today-btn 175、押す folder-add 172、押す en 168、押す active 165、押す credits-back 158、押す home-link 156、押す quiz-back 132、押す start-btn 114、押す login-btn 110、押す next-btn 97、押す folder-save 97、押す name-popup 97、押す folder-cancel 90、押す folder-edit 83、押す quiz-next 82、押す search-clear 75、押す folders-popup 71、押す kanji-folder-add 67、押す home-popup 62、押す home-close 61、押す すべて 50、押す All 50、押す Todos 42、押す logout-btn 37、押す top-btn 33、押す confirm-yes 25、押す pick-all 18、押す <i> 18、押す pick-ok 10、押す confirm-popup 9、押す テスト240 9、押す confirm-no 8、押す Cambiar nombre 5、押す pick-close 5、押す Rename 5、押す Remove kanji 4、押す Delete folder 3、押す Quitar kanji 3、押す Eliminar carpeta 3、押す 注そそぐ・チュウ8 strokes 2、押す フォルダを消す 2、押す pick-none 2、押す 名前を変える 2、押す Add kanji 2、押す 母はは・ボ5 strokes 1、押す 区ク4 strokes 1、押す 拾ひろう・シュウ9 strokes 1、押す Añadir kanji 1、押す 七なな・シチ2 trazos 1、押す 京キョウ8 trazos 1、押す 休やすむ・キュウ6画 1、押す 送おくる・ソウ9画 1、押す 雲くも・ウン12画 1、押す 春はる・シュン9 trazos 1、押す 角かど・カク7 trazos 1、押す 歌うた・カ14 trazos 1、押す 物もの・ブツ8 trazos 1、押す 六む・ロク4 trazos 1、押す 返かえす・ヘン7 trazos 1、押す 考かんがえる・コウ6 trazos 1、押す 考かんがえる・コウ6 strokes 1、押す 新あたらしい・シン13 strokes 1、押す 今いま・コン4 strokes 1、押す 根ね・コン10 strokes 1、押す 五いつ・ゴ4 strokes 1、押す 打うつ・ダ5画 1、押す 写うつす・シャ5画 1、押す 乗のる・ジョウ9 strokes 1、押す 石いし・セキ5 strokes 1、押す 明あかり・メイ8 strokes 1、押す 油あぶら・ユ8 strokes 1、押す 科カ9画 1、押す 柱はしら・チュウ9画 1

## 見つかった問題

なし
