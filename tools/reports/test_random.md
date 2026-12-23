# でたらめ操作のテスト

- 作った時刻: 2026-12-24 02:12
- 作り方: `node tools/test_random.mjs`(同じ種なら、同じ順番で押す。種を付けて動かすと、くわしい手順が出る)
- 操作: 1000 回 × 20 回(半分は、にせもののログイン付き)

| 種 | 見つかった問題 | いちばん遅い操作 | 終わったときの「書けた」 | フォルダ |
|---|---|---|---|---|
| 1 | 0 | 212ms | 10 | 0 |
| 2 | 0 | 206ms | 15 | 0 |
| 3 | 0 | 206ms | 17 | 0 |
| 4 | 0 | 210ms | 14 | 0 |
| 5 | 0 | 216ms | 17 | 0 |
| 6 | 0 | 208ms | 10 | 1 |
| 7 | 0 | 206ms | 15 | 0 |
| 8 | 0 | 207ms | 8 | 0 |
| 9 | 0 | 214ms | 19 | 1 |
| 10 | 0 | 215ms | 12 | 1 |
| 11 | 0 | 208ms | 9 | 0 |
| 12 | 0 | 221ms | 14 | 0 |
| 13 | 0 | 233ms | 14 | 0 |
| 14 | 0 | 211ms | 18 | 0 |
| 15 | 0 | 209ms | 20 | 0 |
| 16 | 0 | 217ms | 13 | 1 |
| 17 | 0 | 208ms | 16 | 0 |
| 18 | 0 | 210ms | 16 | 0 |
| 19 | 0 | 218ms | 17 | 0 |
| 20 | 0 | 206ms | 14 | 0 |

## した操作の数(20回の合計)

書く 2387、戻る 1604、押す 漢字 1396、押す フォルダやレベルのタブ 1077、押す speak 997、押す check-toggle 982、名前を入れて保存 835、検索 808、押す back-btn 641、押す tab-see 630、押す tab-write 581、押す done-btn 576、押す folder-btn 566、Esc 470、押す clear-btn 451、スクロール 408、向きを変える 396、進む 391、押す kanji-folder-done 381、押す account-btn 318、再読み込み 304、押す peek-btn 206、押す check-toggle list-filter 195、押す ja 189、押す quiz-btn 184、押す es 179、押す en 178、押す folder-add 177、押す today-btn 176、押す credits-link 172、押す active 162、押す home-link 161、押す credits-back 151、押す quiz-back 129、押す login-btn 110、押す start-btn 109、押す folder-save 100、押す name-popup 99、押す folder-edit 99、押す next-btn 97、押す folder-cancel 95、押す quiz-next 83、押す search-clear 75、押す folders-popup 72、押す kanji-folder-add 69、押す home-popup 65、押す home-close 61、押す すべて 50、押す All 48、押す Todos 43、押す logout-btn 33、押す top-btn 32、押す pick-all 24、押す confirm-yes 21、押す 病院 21、押す <i> 19、押す pick-ok 11、押す テスト240 9、押す confirm-popup 7、押す confirm-no 6、押す Rename 6、押す Cambiar nombre 5、押す 名前を変える 5、押す Quitar kanji 4、押す pick-close 4、押す Remove kanji 3、押す Delete folder 3、押す フォルダを消す 3、押す Eliminar carpeta 3、押す Add kanji 3、押す 注そそぐ・チュウ8 strokes 2、押す pick-none 2、押す 母はは・ボ5 strokes 1、押す 区ク4 strokes 1、押す 拾ひろう・シュウ9 strokes 1、押す Añadir kanji 1、押す 七なな・シチ2 trazos 1、押す 京キョウ8 trazos 1、押す 休やすむ・キュウ6画 1、押す 送おくる・ソウ9画 1、押す 雲くも・ウン12画 1、押す 春はる・シュン9 trazos 1、押す 角かど・カク7 trazos 1、押す 歌うた・カ14 trazos 1、押す 物もの・ブツ8 trazos 1、押す 六む・ロク4 trazos 1、押す 曜ヨウ18 trazos 1、押す 強つよい・キョウ11 trazos 1、押す 里さと・リ7 trazos 1、押す 港みなと・コウ12 trazos 1、押す 暗くらい・アン13 trazos 1、押す 返かえす・ヘン7 trazos 1、押す 考かんがえる・コウ6 trazos 1、押す 考かんがえる・コウ6 strokes 1、押す 新あたらしい・シン13 strokes 1、押す 今いま・コン4 strokes 1、押す 根ね・コン10 strokes 1、押す 五いつ・ゴ4 strokes 1、押す 打うつ・ダ5画 1、押す 写うつす・シャ5画 1、押す 乗のる・ジョウ9 strokes 1、押す 石いし・セキ5 strokes 1、押す 明あかり・メイ8 strokes 1、押す 油あぶら・ユ8 strokes 1、押す 号ゴウ5 trazos 1、押す 男おとこ・ダン7 trazos 1、押す 消きえる・ショウ10 trazos 1、押す 羽は・ウ6 trazos 1、押す 字を追加 1、押す 消きえる・ショウ10画 1、押す 羽は・ウ6画 1、押す 科カ9画 1、押す 柱はしら・チュウ9画 1

## 見つかった問題

なし
