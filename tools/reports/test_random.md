# でたらめ操作のテスト

- 作った時刻: 2026-12-27 03:29
- 作り方: `node tools/test_random.mjs`(同じ種なら、同じ順番で押す。種を付けて動かすと、くわしい手順が出る)
- 操作: 1000 回 × 20 回(半分は、にせもののログイン付き)

| 種 | 見つかった問題 | いちばん遅い操作 | 終わったときの「書けた」 | フォルダ |
|---|---|---|---|---|
| 1 | 0 | 205ms | 7 | 0 |
| 2 | 0 | 204ms | 0 | 0 |
| 3 | 0 | 211ms | 13 | 0 |
| 4 | 0 | 202ms | 6 | 0 |
| 5 | 0 | 203ms | 10 | 0 |
| 6 | 0 | 207ms | 15 | 0 |
| 7 | 0 | 218ms | 5 | 0 |
| 8 | 0 | 204ms | 4 | 0 |
| 9 | 0 | 208ms | 11 | 0 |
| 10 | 0 | 202ms | 10 | 1 |
| 11 | 0 | 207ms | 4 | 0 |
| 12 | 0 | 204ms | 13 | 0 |
| 13 | 0 | 205ms | 12 | 0 |
| 14 | 0 | 206ms | 10 | 0 |
| 15 | 0 | 199ms | 18 | 0 |
| 16 | 0 | 198ms | 5 | 0 |
| 17 | 0 | 213ms | 7 | 0 |
| 18 | 0 | 211ms | 0 | 0 |
| 19 | 0 | 209ms | 9 | 0 |
| 20 | 0 | 200ms | 2 | 0 |

## した操作の数(20回の合計)

書く 2387、戻る 1604、名前を入れて保存 835、検索 808、押す 漢字 807、押す active 807、押す フォルダやレベルのタブ 761、押す folder-toggle 724、押す check-toggle 560、押す speak 558、Esc 470、押す lesson-back 469、押す list-link 467、押す begin-btn 456、押す can-link 452、スクロール 408、向きを変える 396、進む 391、押す back-btn 359、押す tab-see 356、押す done-btn 347、押す folder-btn 347、押す tab-write 339、再読み込み 304、押す clear-btn 280、押す kanji-folder-done 234、押す 書ける 0 166、押す account-btn 156、押す peek-btn 147、押す list-back 137、押す Can write 0 136、押す Sé escribir 0 128、押す quiz-link 96、押す ja 87、押す es 86、押す progress-btn 84、押す 練習中 0 82、押す en 77、押す next-btn 69、押す quiz-back 68、押す すべて 442 68、押す credits-link 68、押す home-link 67、押す start-btn 66、押す Practicing 0 64、押す Todos 442 64、押す All 442 62、押す credits-back 60、押す login-btn 58、押す folder-add 51、押す kanji-folder-add 51、押す Practicando 0 51、押す list-begin 45、押す folder-cancel 41、押す 練習中 1 39、押す folder-save 39、押す folders-popup 37、押す name-popup 36、押す Practicing 1 36、押す Practicando 1 34、押す すべて 32、押す quiz-next 32、押す Todos 32、押す search-clear 30、押す 練習中 2 28、押す All 67 28、押す home-close 27、押す Todos 67 26、押す home-popup 25、押す すべて 79 23、押す All 23、押す All 126 23、押す すべて 67 22、押す まだ 16 22、押す Practicing 2 22、押す すべて 16 21、押す Practicando 2 21、押す すべて 126 20、押す まだ 67 20、押す All 150 20、押す Practicando 3 20、押す Todos 126 20、押す All 79 19、押す Todos 16 19、押す Not yet 438 17、押す Practicing 4 17、押す Aún no 16 17、押す Not yet 442 17、押す Todos 150 17、押す すべて 150 17、押す Practicando 4 16、押す 書ける 1 16、押す Todos 79 16、押す logout-btn 15、押す Sé escribir 4 14、押す <i> 14、押す Practicing 3 13、押す Not yet 441 13、押す Aún no 67 13、押す Aún no 66 13、押す Not yet 79 12、押す level-close 12、押す Sé escribir 1 12、押す Aún no 126 12、押す Not yet 66 12、押す まだ 79 11、押す Not yet 440 11、押す Practicando 7 11、押す まだ 441 11、押す まだ 440 10、押す まだ 125 10、押す Not yet 16 10、押す 練習中 4 10、押す 練習中 6 10、押す まだ 126 10、押す Practicando 6 10、押す Aún no 432 10、押す Can write 3 10、押す まだ 439 10、押す まだ 442 9、押す Not yet 439 9、押す confirm-yes 9、押す top-btn 9、押す Aún no 147 9、押す level-popup 8、押す 練習中 7 8、押す All 16 8、押す Not yet 126 8、押す まだ 15 8、押す Sé escribir 2 8、押す Not yet 150 8、押す Not yet 125 8、押す Aún no 438 7、押す まだ 438 7、押す Not yet 67 7、押す Practicando 10 7、押す Aún no 78 7、押す Aún no 439 7、押す 練習中 3 7、押す まだ 150 7、押す Aún no 77 7、押す Aún no 123 7、押す Aún no 125 7、押す まだ 148 7、押す Can write 1 7、押す Not yet 147 7、押す Practicando 8 7、押す lesson-next 6、押す 書ける 3 6、押す Practicando 5 6、押す 練習中 5 6、押す Sé escribir 3 6、押す まだ 76 6、押す 書ける 4 6、押す まだ 431 6、押す Practicing 6 6、押す まだ 66 6、押す Aún no 442 5、押す まだ 436 5、押す Practicando 9 5、押す Not yet 427 5、押す Not yet 436 5、押す Aún no 440 5、押す Aún no 79 5、押す Not yet 149 4、押す まだ 72 4、押す Aún no 437 4、押す Aún no 431 4、押す Not yet 124 4、押す Aún no 150 4、押す Aún no 148 4、押す まだ 432 4、押す Not yet 432 4、押す Not yet 437 4、押す Aún no 63 4、押す 練習中 8 4、押す Not yet 435 4、押す Aún no 124 4、押す Aún no 145 3、押す Aún no 72 3、押す まだ 144 3、押す Aún no 428 3、押す Aún no 15 3、押す Aún no 427 3、押す Practicando 11 3、押す Aún no 70 3、押す Aún no 71 3、押す まだ 433 3、押す Not yet 15 3、押す Aún no 74 3、押す Not yet 74 3、押す Not yet 431 3、押す confirm-no 3、押す folder-edit 3、押す Not yet 64 3、押す 練習中 12 3、押す まだ 124 3、押す Aún no 441 3、押す Aún no 146 2、押す 練習中 10 2、押す まだ 14 2、押す Practicing 11 2、押す Can write 4 2、押す Aún no 149 2、押す Aún no 433 2、押す Practicing 10 2、押す Not yet 434 2、押す Aún no 76 2、押す まだ 145 2、押す まだ 429 2、押す Aún no 436 2、押す まだ 435 1、押す Not yet 78 1、押す まだ 78 1、押す まだ 71 1、押す まだ 146 1、押す まだ 428 1、押す Aún no 429 1、押す Not yet 70 1、押す Not yet 428 1、押す Practicing 12 1、押す Practicando 12 1、押す まだ 147 1、押す Can write 2 1、押す 船ふね・セン11 strokes 1、押す 番バン12 strokes 1、押す 急いそぐ・キュウ9 strokes 1、押す Not yet 65 1、押す Delete folder 1、押す Not yet 63 1、押す Rename 1、押す まだ 65 1、押す 書ける 2 1、押す Practicing 8 1、押す まだ 434 1、押す Practicing 5 1、押す Practicing 7 1、押す まだ 77 1、押す 練習中 9 1、押す Aún no 430 1、押す 練習中 11 1、押す まだ 123 1、押す 練習中 14 1、押す まだ 427 1、押す まだ 74 1、押す まだ 426 1、押す 練習中 15 1、押す Aún no 73 1、押す Aún no 122 1、押す Not yet 148 1、押す まだ 149 1、押す Aún no 65 1、押す Aún no 435 1、押す Aún no 64 1

## 見つかった問題

なし
