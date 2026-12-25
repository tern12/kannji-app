# でたらめ操作のテスト

- 作った時刻: 2026-12-25 00:37
- 作り方: `node tools/test_random.mjs`(同じ種なら、同じ順番で押す。種を付けて動かすと、くわしい手順が出る)
- 操作: 1000 回 × 20 回(半分は、にせもののログイン付き)

| 種 | 見つかった問題 | いちばん遅い操作 | 終わったときの「書けた」 | フォルダ |
|---|---|---|---|---|
| 1 | 0 | 222ms | 9 | 1 |
| 2 | 0 | 217ms | 0 | 0 |
| 3 | 0 | 231ms | 23 | 0 |
| 4 | 0 | 249ms | 16 | 0 |
| 5 | 0 | 227ms | 15 | 0 |
| 6 | 0 | 216ms | 18 | 0 |
| 7 | 0 | 210ms | 10 | 0 |
| 8 | 0 | 210ms | 9 | 0 |
| 9 | 0 | 211ms | 29 | 0 |
| 10 | 0 | 209ms | 12 | 0 |
| 11 | 0 | 210ms | 15 | 0 |
| 12 | 0 | 217ms | 12 | 0 |
| 13 | 0 | 485ms | 15 | 0 |
| 14 | 0 | 651ms | 18 | 0 |
| 15 | 0 | 549ms | 22 | 0 |
| 16 | 0 | 561ms | 12 | 0 |
| 17 | 0 | 859ms | 13 | 0 |
| 18 | 0 | 720ms | 1 | 0 |
| 19 | 0 | 700ms | 18 | 0 |
| 20 | 0 | 392ms | 11 | 0 |

## した操作の数(20回の合計)

書く 2387、戻る 1604、押す 漢字 1285、押す フォルダやレベルのタブ 1007、名前を入れて保存 835、押す speak 829、押す check-toggle 810、検索 808、押す browse-link 587、押す begin-btn 570、押す tab-see 548、押す back-btn 542、押す done-btn 521、押す tab-write 518、押す folder-btn 509、押す lesson-back 490、Esc 470、スクロール 408、向きを変える 396、押す clear-btn 396、進む 391、押す kanji-folder-done 358、再読み込み 304、押す account-btn 229、押す peek-btn 207、押す active 196、押す list-back 189、押す check-toggle list-filter 186、押す folder-add 166、押す quiz-link 131、押す es 124、押す progress-btn 119、押す credits-link 113、押す en 112、押す ja 107、押す credits-back 104、押す next-btn 99、押す folder-cancel 94、押す start-btn 94、押す home-link 94、押す folder-save 89、押す name-popup 86、押す quiz-back 80、押す login-btn 68、押す kanji-folder-add 64、押す quiz-next 60、押す Todos 59、押す すべて 59、押す search-clear 59、押す folder-edit 56、押す folders-popup 55、押す top-btn 39、押す home-popup 38、押す home-close 36、押す All 36、押す logout-btn 23、押す confirm-yes 15、押す level-close 15、押す <i> 14、押す lesson-next 13、押す level-popup 11、押す confirm-popup 8、押す pick-all 7、押す pick-close 6、押す 字を消す 5、押す テスト342 5、押す 持もつ・ジ9画 5、押す フォルダを消す 5、押す pick-ok 5、押す 字を追加 4、押す 身み・シン7 strokes 4、押す pick-none 3、押す 雲くも・ウン12画 3、押す 受うける・ジュ8画 3、押す Cambiar nombre 2、押す Eliminar carpeta 2、押す confirm-no 2、押す Delete folder 2、押す 名前を変える 2、押す 道みち・ドウ12 trazos 1、押す 柱はしら・チュウ9画 1、押す 回まわる・カイ6画 1、押す Añadir kanji 1、押す 曲まがる・キョク6 trazos 1、押す 後のち・ゴ9 trazos 1、押す 船ふね・セン11 strokes 1、押す 番バン12 strokes 1、押す 客キャク9 strokes 1、押す 休やすむ・キュウ6画 1、押す 送おくる・ソウ9画 1、押す 身み・シン7 trazos 1、押す Remove kanji 1、押す Quitar kanji 1、押す 友とも・ユウ4画 1

## 見つかった問題

なし
