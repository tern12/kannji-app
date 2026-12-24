# でたらめ操作のテスト

- 作った時刻: 2026-12-24 08:43
- 作り方: `node tools/test_random.mjs`(同じ種なら、同じ順番で押す。種を付けて動かすと、くわしい手順が出る)
- 操作: 1000 回 × 20 回(半分は、にせもののログイン付き)

| 種 | 見つかった問題 | いちばん遅い操作 | 終わったときの「書けた」 | フォルダ |
|---|---|---|---|---|
| 1 | 0 | 311ms | 10 | 0 |
| 2 | 0 | 332ms | 14 | 0 |
| 3 | 0 | 331ms | 17 | 0 |
| 4 | 0 | 284ms | 14 | 0 |
| 5 | 0 | 651ms | 17 | 0 |
| 6 | 0 | 313ms | 10 | 1 |
| 7 | 0 | 317ms | 15 | 0 |
| 8 | 0 | 319ms | 8 | 0 |
| 9 | 0 | 329ms | 19 | 1 |
| 10 | 0 | 591ms | 12 | 1 |
| 11 | 0 | 340ms | 9 | 0 |
| 12 | 0 | 366ms | 14 | 0 |
| 13 | 0 | 315ms | 14 | 0 |
| 14 | 0 | 317ms | 18 | 0 |
| 15 | 0 | 639ms | 20 | 0 |
| 16 | 0 | 326ms | 13 | 1 |
| 17 | 0 | 306ms | 16 | 0 |
| 18 | 0 | 285ms | 16 | 0 |
| 19 | 0 | 316ms | 17 | 0 |
| 20 | 0 | 619ms | 14 | 0 |

## した操作の数(20回の合計)

書く 2387、戻る 1604、押す 漢字 1385、押す フォルダやレベルのタブ 1077、押す speak 996、押す check-toggle 987、名前を入れて保存 835、検索 808、押す back-btn 642、押す tab-see 635、押す tab-write 578、押す done-btn 575、押す folder-btn 565、Esc 470、押す clear-btn 449、スクロール 408、向きを変える 396、進む 391、押す kanji-folder-done 381、押す account-btn 314、再読み込み 304、押す peek-btn 208、押す check-toggle list-filter 196、押す ja 189、押す en 185、押す quiz-btn 182、押す es 179、押す today-btn 178、押す folder-add 177、押す credits-link 172、押す active 163、押す home-link 160、押す credits-back 149、押す quiz-back 128、押す start-btn 114、押す login-btn 109、押す next-btn 101、押す name-popup 99、押す folder-edit 98、押す folder-save 96、押す folder-cancel 94、押す quiz-next 83、押す search-clear 75、押す folders-popup 73、押す kanji-folder-add 69、押す home-popup 64、押す home-close 61、押す All 50、押す すべて 49、押す Todos 43、押す logout-btn 34、押す top-btn 33、押す pick-all 24、押す confirm-yes 21、押す 病院 21、押す <i> 19、押す pick-ok 11、押す テスト240 9、押す confirm-no 7、押す confirm-popup 7、押す Rename 6、押す 名前を変える 5、押す Cambiar nombre 4、押す Quitar kanji 4、押す pick-close 4、押す Remove kanji 3、押す Delete folder 3、押す フォルダを消す 3、押す Eliminar carpeta 3、押す Add kanji 3、押す 注そそぐ・チュウ8 strokes 2、押す pick-none 2、押す 母はは・ボ5 strokes 1、押す 区ク4 strokes 1、押す 拾ひろう・シュウ9 strokes 1、押す Añadir kanji 1、押す 七なな・シチ2 trazos 1、押す 京キョウ8 trazos 1、押す 休やすむ・キュウ6画 1、押す 送おくる・ソウ9画 1、押す 雲くも・ウン12画 1、押す 春はる・シュン9 trazos 1、押す 角かど・カク7 trazos 1、押す 歌うた・カ14 trazos 1、押す 物もの・ブツ8 trazos 1、押す 六む・ロク4 trazos 1、押す 曜ヨウ18 trazos 1、押す 強つよい・キョウ11 trazos 1、押す 里さと・リ7 trazos 1、押す 港みなと・コウ12 trazos 1、押す 暗くらい・アン13 trazos 1、押す 返かえす・ヘン7 trazos 1、押す 考かんがえる・コウ6 trazos 1、押す 考かんがえる・コウ6 strokes 1、押す 新あたらしい・シン13 strokes 1、押す 今いま・コン4 strokes 1、押す 根ね・コン10 strokes 1、押す 五いつ・ゴ4 strokes 1、押す 打うつ・ダ5画 1、押す 写うつす・シャ5画 1、押す 乗のる・ジョウ9 strokes 1、押す 石いし・セキ5 strokes 1、押す 明あかり・メイ8 strokes 1、押す 油あぶら・ユ8 strokes 1、押す 号ゴウ5 trazos 1、押す 男おとこ・ダン7 trazos 1、押す 消きえる・ショウ10 trazos 1、押す 羽は・ウ6 trazos 1、押す 字を追加 1、押す 消きえる・ショウ10画 1、押す 羽は・ウ6画 1、押す 科カ9画 1、押す 柱はしら・チュウ9画 1

## 見つかった問題

なし
