# 言葉の見直し

- 日付: 2026-12-24(夜の間に AI が見直した)
- 見たもの: 442 字の、例の言葉 882 個、例文 471 個、ふりがな、英語、スペイン語、字の意味(全部。20字ずつ23組)
- 道具: `python tools/review_words.py`(辞書 JMdict、SudachiPy、janome とくらべる)、`python tools/check_example_sentences.py`
- 直した中身: `tools/word_fixes.json`(前と後)。`python tools/apply_word_fixes.py --write` で入れた

## まとめ

| | 数 |
|---|---|
| 変えた言葉(ふだん使わない言葉 → 生活で使う言葉) | 42 |
| 変えた例文(言葉を変えたもの 42、例文だけ 16) | 58 |
| 訳だけ直した言葉 | 48 |
| 直した字の意味 | 15 |
| 作った人が見て決めて、直したもの(録音つきの言葉の訳 13、自分で作った字 3、意見が分かれたもの 3) | 19 |
| ふりがな・読みのまちがい | 0 |

## 4回の見直しのしかた

1. **正しさ**: 言葉と読みを JMdict とくらべた。ふりがなは SudachiPy と janome の2つともくらべ、違った所は全部見た(どれもアプリのほうが正しかった。例: 九月 = くがつ)。
2. **日本語**: 日本語だけを1文ずつ読み、ふだん言うか、難しすぎないかを見た。
3. **訳**: 英語とスペイン語だけを見て、日本語に戻して、元の意味とくらべた。
4. **別の目**: 1〜3回目の結果を知らない、別の AI エージェント3人が、字を分けて最初から見直した。

直したのは、**私(2・3回目)と、別のエージェント(4回目)の両方が「おかしい」と言ったものだけ**(あとから、作った人が見て決めた19個も直した。下の別の表)。そのあと、もう1人の何も知らないエージェントに、前と後のどちらがよいかを、どちらが前か伏せて選んでもらった(121 組ぜんぶで、直した後が選ばれた。小さい指摘は取り入れた)。最後に、直した後の言葉を、もう一度1回目から確かめた(問題 0)。

AI どうしの見直しなので、同じまちがいに気づけないことはある。下の表は、日本語が分かる人が一度見るのがよい。

### 組ごとの数(気になったところの数 → 直した数)

| 組 | 字 | 1回目(辞書・読み) | 2回目(日本語) | 3回目(訳) | 4回目(別の目) | 直した |
|---|---|---|---|---|---|---|
| 1 | 行〜菜 | 8 | 0 | 0 | 8 | 0 |
| 2 | 場〜気 | 3 | 0 | 3 | 16 | 3 |
| 3 | 休〜車 | 12 | 0 | 5 | 19 | 5 |
| 4 | 手〜村 | 7 | 2 | 5 | 26 | 9 |
| 5 | 大〜目 | 5 | 4 | 4 | 28 | 12 |
| 6 | 夕〜外 | 8 | 2 | 2 | 26 | 4 |
| 7 | 角〜計 | 4 | 2 | 1 | 27 | 3 |
| 8 | 元〜細 | 6 | 6 | 6 | 37 | 17 |
| 9 | 作〜心 | 2 | 4 | 2 | 31 | 8 |
| 10 | 新〜谷 | 2 | 4 | 1 | 34 | 6 |
| 11 | 知〜内 | 7 | 5 | 3 | 22 | 12 |
| 12 | 南〜鳴 | 7 | 3 | 0 | 27 | 4 |
| 13 | 毛〜運 | 3 | 4 | 4 | 26 | 10 |
| 14 | 泳〜宮 | 4 | 4 | 3 | 28 | 11 |
| 15 | 急〜庫 | 0 | 4 | 2 | 29 | 9 |
| 16 | 湖〜式 | 3 | 2 | 2 | 26 | 4 |
| 17 | 実〜商 | 3 | 5 | 4 | 34 | 12 |
| 18 | 昭〜速 | 4 | 3 | 0 | 30 | 5 |
| 19 | 他〜笛 | 4 | 6 | 3 | 37 | 13 |
| 20 | 鉄〜板 | 9 | 0 | 6 | 34 | 6 |
| 21 | 悲〜命 | 4 | 0 | 5 | 29 | 5 |
| 22 | 面〜練 | 3 | 1 | 3 | 32 | 5 |
| 23 | 路〜和 | 0 | 0 | 0 | 3 | 0 |

1回目の数は、道具の読みと違った所の数(見たら、ほとんどはアプリが正しかった)。2・3回目の数は、直す候補(録音や自分で作った言葉は、下の別の表)。4回目は、好みに近い小さい指摘も入っている。

## 直したもの(前・後・理由)

### 言葉を変えたもの(42)

| 字 | 直す前 | 直した後 | 理由 |
|---|---|---|---|
| 早 | 早春(そうしゅん)<br>early spring<br>al inicio de la primavera | 早朝(そうちょう)<br>early morning<br>primera hora de la mañana | 「早春」は、ふだんの会話であまり使わない |
| 足 | 発足(ほっそく)<br>starting; inauguration<br>apertura; inauguración | 遠足(えんそく)<br>school trip; field trip<br>excursión<br>(ほかの字にある録音を付けた) | 「発足(ほっそく)」はニュースの言葉で、N5〜N4 の人には難しい |
| 竹 | 爆竹(ばくちく)<br>firecracker<br>petardo | 竹林(ちくりん)<br>bamboo grove<br>bosque de bambú | 「爆竹」は、生活でほとんど使わない |
| 土 | 国土(こくど)<br>country; territory<br>territorio nacional | 土曜日(どようび)<br>Saturday<br>sábado | 「国土」はかたい言葉。同じ読みで、毎日の生活で使う言葉がある |
| 白 | 明白(めいはく)<br>obvious; clear<br>obvio; evidente | 白菜(はくさい)<br>Chinese cabbage; napa cabbage<br>col china | 「明白」はかたい言葉 |
| 木 | 土木(どぼく)<br>engineering works; civil engineering<br>obra pública | 木曜日(もくようび)<br>Thursday<br>jueves | 「土木」は仕事の言葉で、N5 の人には難しい |
| 記 | 書記(しょき)<br>clerk; secretary<br>oficinista; secretario | 日記(にっき)<br>diary; journal<br>diario | 「書記」は、ふだんあまり使わない |
| 原 | 原子力(げんしりょく)<br>atomic energy; nuclear power<br>energía nuclear; energía atómica | 原因(げんいん)<br>cause<br>causa | 「原子力」は、ふだんの会話の言葉ではない |
| 広 | 広大(こうだい)<br>vast; extensive<br>enorme; muy grande | 広告(こうこく)<br>advertisement<br>anuncio; publicidad | 「広大」はかたい書き言葉 |
| 考 | 思考(しこう)<br>thought; consideration<br>pensar; mentalidad | 参考(さんこう)<br>reference<br>referencia | 「思考」はかたい書き言葉 |
| 合 | 合意(ごうい)<br>(coming to an) agreement; consent<br>acuerdo; consentimiento | 都合(つごう)<br>convenience; one's schedule<br>conveniencia; disponibilidad | 「合意」はニュースや契約の言葉 |
| 細 | 細工(さいく)<br>work; workmanship<br>artesanía; orfebrería | 明細(めいさい)<br>details; itemized statement<br>detalle; desglose | 「細工」は、ふだんあまり使わない |
| 思 | 思考(しこう)<br>thought; consideration<br>pensar; mentalidad | 不思議な(ふしぎな)<br>mysterious; strange<br>misterioso; extraño | 「思考」はかたい書き言葉 |
| 弱 | 病弱(びょうじゃく)<br>weak (constitution); sickly<br>constitución débil | 弱点(じゃくてん)<br>weak point; weakness<br>punto débil | 「病弱」は、ふだんあまり使わない |
| 心 | 心理(しんり)<br>state of mind; mentality<br>mentalidad | 心配(しんぱい)<br>worry; concern<br>preocupación | 「心理」はかたい言葉。同じ読みで、毎日使う言葉がある |
| 台 | 土台(どだい)<br>foundation; base<br>base | 台所(だいどころ)<br>kitchen<br>cocina<br>(ほかの字にある録音を付けた) | 「土台」は建物の言葉。同じ読みで、毎日使う言葉がある |
| 昼 | 昼夜(ちゅうや)<br>day and night<br>día y noche | 昼食(ちゅうしょく)<br>lunch<br>almuerzo | 「昼夜」はかたい書き言葉 |
| 点 | 重点(じゅうてん)<br>important point; emphasis<br>orientación; enfoque | 終点(しゅうてん)<br>last stop; end of the line<br>última parada; final de la línea | 「重点」はかたい言葉 |
| 当 | 当局(とうきょく)<br>authorities; relevant authorities<br>autoridades correspondientes | 当日(とうじつ)<br>the day itself; the day of (an event)<br>el mismo día; el día (de un evento) | 「当局」はニュースの言葉 |
| 答 | 問答(もんどう)<br>questions and answers; dialogue<br>preguntas y respuestas; diálogo | 回答(かいとう)<br>reply; answer<br>respuesta | 「問答」は、ふだんほとんど使わない |
| 聞 | 見聞(けんぶん)<br>information; experience<br>información; conocimiento | 新聞(しんぶん)<br>newspaper<br>periódico<br>(ほかの字にある録音を付けた) | 「見聞」はかたい言葉。同じ読みで、毎日使う言葉がある |
| 夜 | 前夜(ぜんや)<br>last night; the previous night<br>noche anterior; víspera | 今夜(こんや)<br>tonight; this evening<br>esta noche | 「前夜」より「今夜」のほうが、ずっとよく使う |
| 理 | 代理(だいり)<br>representation; agency<br>representar (estar en nombre de ~) | 理由(りゆう)<br>reason<br>razón; motivo<br>(ほかの字にある録音を付けた) | 「代理」より「理由」のほうが、ずっとよく使う |
| 横 | 横転(おうてん)<br>toppling sideways; turning sideways<br>volcar | 横断歩道(おうだんほどう)<br>pedestrian crossing; crosswalk<br>paso de peatones | 「横転」は事故のニュースの言葉 |
| 化 | 強化(きょうか)<br>strengthening; intensifying<br>refuerzo; fortalecimiento | 文化(ぶんか)<br>culture<br>cultura | 「強化」より「文化」のほうが、ずっとよく使う |
| 起 | 発起人(ほっきにん)<br>originator; promoter<br>promotores | 起動(きどう)<br>starting up (a computer, app, etc.)<br>arranque; inicio (de un ordenador, etc.) | 「発起人」は、ふだんほとんど使わない |
| 宮 | 宮中(きゅうちゅう)<br>imperial court<br>corte imperial | 宮殿(きゅうでん)<br>palace<br>palacio | 「宮中」は、ふだんほとんど使わない |
| 局 | 当局(とうきょく)<br>authorities; relevant authorities<br>autoridades correspondientes | 郵便局(ゆうびんきょく)<br>post office<br>oficina de correos | 「当局」はニュースの言葉。同じ読みで、生活で使う言葉がある |
| 区 | 区画(くかく)<br>division; section<br>compartimiento; sección | 地区(ちく)<br>district; area<br>distrito; zona | 「区画」は、ふだんあまり使わない |
| 苦 | 苦心(くしん)<br>pains; hard work<br>sufrimiento; esfuerzo | 苦労(くろう)<br>hardship; trouble<br>dificultad; esfuerzo | 「苦心」はかたい。「苦労」がふつう |
| 湖 | 湖沼(こしょう)<br>lake; marsh<br>lagos y pantanos | 湖畔(こはん)<br>lakeside; lakeshore<br>orilla del lago | 「湖沼」は地理の本の言葉 |
| 受 | 受注(じゅちゅう)<br>accepting an order; receiving an order<br>recepción de un pedido | 受験(じゅけん)<br>taking an (entrance) exam<br>presentarse a un examen (de ingreso) | 「受注」は会社の仕事の言葉 |
| 終 | 終始(しゅうし)<br>beginning and end<br>siempre; de principio a fin | 終電(しゅうでん)<br>last train (of the day)<br>último tren (del día) | 「終始」はかたい書き言葉 |
| 集 | 集会(しゅうかい)<br>meeting; assembly<br>reunión; asamblea | 集合(しゅうごう)<br>meeting up; gathering<br>reunión; encuentro | 「集会」より「集合」のほうが、よく使う |
| 申 | 答申(とうしん)<br>report; reply<br>informe; reporte | 申請(しんせい)<br>application; request<br>solicitud | 「答申」は役所の言葉。「申請」は、外国の人が生活でよく使う |
| 進 | 進出(しんしゅつ)<br>advance<br>avance | 進学(しんがく)<br>going on to a higher school<br>pasar a un nivel superior de estudios | 「進出」は会社のニュースの言葉 |
| 他 | 他方(たほう)<br>one (esp. of two); the other<br>por el otro lado; en comparación | 他人(たにん)<br>other people; stranger<br>otra persona; extraño | 「他方」はかたい書き言葉 |
| 打 | 打開(だかい)<br>break in the deadlock<br>irrumpir; romper | 打者(だしゃ)<br>batter (in baseball)<br>bateador | 「打開」はニュースの言葉 |
| 談 | 会談(かいだん)<br>talks (i.e. formal discussions)<br>conversación; conferencia | 冗談(じょうだん)<br>joke<br>broma | 「会談」は政治や会社のニュースの言葉 |
| 着 | 先着(せんちゃく)<br>arriving first<br>llegada con anterioridad | 到着(とうちゃく)<br>arrival<br>llegada | 「先着」より「到着」のほうが、ずっとよく使う |
| 追 | 追放(ついほう)<br>exile; banishment<br>exilio; destierro | 追加(ついか)<br>addition; adding<br>añadido; adición | 「追放」は、ふだんほとんど使わない |
| 落 | 集落(しゅうらく)<br>settlement; village<br>aldea; villa | 落書き(らくがき)<br>graffiti; scribble<br>grafiti; garabato | 「集落」はニュースや地理の言葉 |

### 例文を変えたもの(58)

| 字 | 直す前 | 直した後 | 理由 |
|---|---|---|---|
| 早 | 早春の山は、まだ寒いです。<br>The mountains are still cold in early spring.<br>Al principio de la primavera todavía hace frío en la montaña. | 早朝の電車は、すいています。<br>Early morning trains aren't crowded.<br>A primera hora de la mañana, los trenes van casi vacíos. | 例の言葉を変えたので、合わせた |
| 足 | 新しいサッカーチームが発足しました。<br>A new soccer team was started.<br>Se formó un nuevo equipo de fútbol. | あしたの遠足が、楽しみです。<br>I'm looking forward to tomorrow's school trip.<br>Tengo muchas ganas de ir a la excursión de mañana. | 例の言葉を変えたので、合わせた |
| 竹 | 爆竹の大きな音におどろきました。<br>I was startled by the loud noise of the firecrackers.<br>Me asustó el ruido de los petardos. | 京都で、竹林を歩きました。<br>I walked through a bamboo grove in Kyoto.<br>Paseé por un bosque de bambú en Kioto. | 例の言葉を変えたので、合わせた |
| 土 | この国は、国土の半分が森です。<br>Half of this country's land is forest.<br>La mitad del territorio de este país es bosque. | 土曜日は、家でゆっくりします。<br>I relax at home on Saturdays.<br>Los sábados descanso en casa. | 例の言葉を変えたので、合わせた |
| 白 | この問題の答えは明白です。<br>The answer to this question is obvious.<br>La respuesta a esta pregunta es obvia. | スーパーで、白菜を買いました。<br>I bought a Chinese cabbage at the supermarket.<br>Compré una col china en el supermercado. | 例の言葉を変えたので、合わせた |
| 木 | 父は、土木の仕事をしています。<br>My father works in civil engineering.<br>Mi padre trabaja en ingeniería civil. | 木曜日に、友だちと会います。<br>I'm meeting a friend on Thursday.<br>El jueves voy a ver a un amigo. | 例の言葉を変えたので、合わせた |
| 記 | 今年は、クラブの書記をしています。<br>I'm the club secretary this year.<br>Este año soy secretario del club. | ねる前に、日記を書きます。<br>I write in my diary before bed.<br>Escribo en mi diario antes de dormir. | 例の言葉を変えたので、合わせた |
| 原 | 大学で、原子力を勉強しています。<br>I'm studying nuclear energy at university.<br>Estudio energía nuclear en la universidad. | 火事の原因は、たばこでした。<br>The fire was caused by a cigarette.<br>La causa del incendio fue un cigarrillo. | 例の言葉を変えたので、合わせた |
| 広 | 北海道で、広大な花畑を見ました。<br>I saw vast flower fields in Hokkaido.<br>Vi enormes campos de flores en Hokkaido. | 駅に、大きい広告があります。<br>There's a big advertisement at the station.<br>En la estación hay un anuncio grande. | 例の言葉を変えたので、合わせた |
| 考 | よくねると、思考がはっきりします。<br>When I sleep well, I can think clearly.<br>Cuando duermo bien, pienso con claridad. | この本を、参考にしてください。<br>Please use this book as a reference.<br>Use este libro como referencia, por favor. | 例の言葉を変えたので、合わせた |
| 合 | みんなで話して、やっと合意しました。<br>We all talked and finally reached an agreement.<br>Hablamos todos y por fin llegamos a un acuerdo. | あしたは、都合が悪いです。<br>Tomorrow doesn't work for me.<br>Mañana no me viene bien. | 例の言葉を変えたので、合わせた |
| 細 | この箱は、竹の細工がきれいです。<br>The bamboo work on this box is beautiful.<br>El trabajo de bambú de esta caja es precioso. | カードの明細を、見てください。<br>Please look at the card statement.<br>Mire el extracto de la tarjeta, por favor. | 例の言葉を変えたので、合わせた |
| 思 | 本を読むと、思考力がつきます。<br>Reading books builds your thinking skills.<br>Leer libros desarrolla la capacidad de pensar. | ゆうべ、不思議なゆめを見ました。<br>I had a strange dream last night.<br>Anoche tuve un sueño extraño. | 例の言葉を変えたので、合わせた |
| 弱 | 病弱だった妹も、今は元気です。<br>My younger sister used to be sickly, but she's healthy now.<br>Mi hermana menor era enfermiza, pero ahora está sana. | わたしの弱点は、計算です。<br>My weak point is doing calculations.<br>Mi punto débil es el cálculo. | 例の言葉を変えたので、合わせた |
| 心 | 大学で、子どもの心理を学びました。<br>I studied child psychology at university.<br>Estudié psicología infantil en la universidad. | 母の体が、心配です。<br>I'm worried about my mother's health.<br>Me preocupa la salud de mi madre. | 例の言葉を変えたので、合わせた |
| 台 | この家の土台は、石でできています。<br>The foundation of this house is made of stone.<br>Los cimientos de esta casa son de piedra. | 父は、台所でりょうりをしています。<br>My father is cooking in the kitchen.<br>Mi padre está cocinando en la cocina. | 例の言葉を変えたので、合わせた |
| 昼 | この町は、昼夜の気温がかなりちがいます。<br>Day and night temperatures are quite different in this town.<br>En este pueblo la temperatura cambia mucho entre el día y la noche. | 会社の近くで、昼食を食べます。<br>I eat lunch near my office.<br>Almuerzo cerca de la oficina. | 例の言葉を変えたので、合わせた |
| 点 | 今日は、会話に重点をおいて練習します。<br>Today we'll practice with a focus on conversation.<br>Hoy practicaremos sobre todo la conversación. | このバスの終点は、どこですか。<br>Where is the last stop on this bus?<br>¿Cuál es la última parada de este autobús? | 例の言葉を変えたので、合わせた |
| 当 | 水の問題を、当局が調べています。<br>The authorities are looking into the water problem.<br>Las autoridades están investigando el problema del agua. | チケットは、当日でも買えます。<br>You can also buy tickets on the day.<br>Las entradas también se pueden comprar el mismo día. | 例の言葉を変えたので、合わせた |
| 答 | 先生との問答は、おもしろかったです。<br>The questions and answers with the teacher were interesting.<br>Las preguntas y respuestas con el profesor fueron interesantes. | メールで、回答してください。<br>Please reply by email.<br>Responda por correo electrónico, por favor. | 例の言葉を変えたので、合わせた |
| 聞 | 旅行をして、見聞を広めたいです。<br>I want to travel and see more of the world.<br>Quiero viajar y conocer más mundo. | 毎朝、電車で新聞を読みます。<br>I read the newspaper on the train every morning.<br>Todas las mañanas leo el periódico en el tren. | 例の言葉を変えたので、合わせた |
| 夜 | 旅行の前夜は、なかなかねむれません。<br>I can hardly sleep the night before a trip.<br>La noche antes de un viaje me cuesta dormir. | 今夜は、外で食べましょう。<br>Let's eat out tonight.<br>Esta noche cenemos fuera. | 例の言葉を変えたので、合わせた |
| 理 | 父の代理で来ました。<br>I'm here on behalf of my father.<br>Vengo en representación de mi padre. | おくれた理由を、話しました。<br>I explained why I was late.<br>Expliqué por qué llegué tarde. | 例の言葉を変えたので、合わせた |
| 横 | おもちゃの車が、横転しました。<br>The toy car tipped over onto its side.<br>El coche de juguete volcó. | 横断歩道を、わたりましょう。<br>Let's use the crosswalk.<br>Crucemos por el paso de peatones. | 例の言葉を変えたので、合わせた |
| 化 | チームを強化するために、練習します。<br>We practice to make our team stronger.<br>Entrenamos para reforzar el equipo. | 日本の文化に、きょうみがあります。<br>I'm interested in Japanese culture.<br>Me interesa la cultura japonesa. | 例の言葉を変えたので、合わせた |
| 起 | この会の発起人は、わたしの父です。<br>My father is the one who started this group.<br>Mi padre es quien fundó este grupo. | パソコンが、起動しません。<br>My computer won't start.<br>Mi ordenador no arranca. | 例の言葉を変えたので、合わせた |
| 宮 | 昔、宮中ではどんな服を着ていましたか。<br>What did people wear at the imperial court long ago?<br>¿Qué ropa se usaba antiguamente en la corte imperial? | 海外で、古い宮殿を見ました。<br>I saw an old palace abroad.<br>Vi un palacio antiguo en el extranjero. | 例の言葉を変えたので、合わせた |
| 局 | くわしいことは、当局に聞いてください。<br>Please ask the authorities for details.<br>Para más detalles, pregunte a las autoridades. | 郵便局で、荷物を送りました。<br>I sent a package from the post office.<br>Envié un paquete desde la oficina de correos. | 例の言葉を変えたので、合わせた |
| 区 | この区画には、車を止められません。<br>You can't park in this section.<br>No se puede aparcar en esta zona. | この地区は、夜もにぎやかです。<br>This district is lively even at night.<br>Esta zona está animada incluso de noche. | 例の言葉を変えたので、合わせた |
| 苦 | 父が苦心して作ったいすです。<br>This is a chair my father worked hard to make.<br>Es una silla que mi padre hizo con mucho esfuerzo. | 父が苦労して作ったいすです。<br>This is a chair my father worked hard to make.<br>Es una silla que mi padre hizo con mucho esfuerzo. | 例の言葉を変えたので、合わせた |
| 湖 | この県には、湖沼が多いです。<br>There are many lakes and marshes in this prefecture.<br>En esta prefectura hay muchos lagos y pantanos. | 湖畔のホテルに、とまりました。<br>I stayed at a hotel by the lake.<br>Me alojé en un hotel a la orilla de un lago. | 例の言葉を変えたので、合わせた |
| 受 | きのう、大きい仕事を受注しました。<br>We got a big order yesterday.<br>Ayer nos encargaron un trabajo grande. | 来年、大学を受験します。<br>I'm taking a university entrance exam next year.<br>El año que viene haré el examen de ingreso a la universidad. | 例の言葉を変えたので、合わせた |
| 終 | 先生は、終始にこにこしていました。<br>The teacher was smiling the whole time.<br>El profesor estuvo sonriendo de principio a fin. | 終電に、間に合いました。<br>I made it in time for the last train.<br>Llegué a tiempo al último tren. | 例の言葉を変えたので、合わせた |
| 集 | 月曜日の朝に、集会をします。<br>We have a meeting on Monday mornings.<br>Los lunes por la mañana tenemos una reunión. | あしたは、駅前に集合です。<br>Tomorrow we're meeting in front of the station.<br>Mañana nos reunimos frente a la estación. | 例の言葉を変えたので、合わせた |
| 申 | 委員会が、市に答申を出しました。<br>The committee submitted its report to the city.<br>El comité presentó su informe a la ciudad. | ビザを申請しました。<br>I applied for a visa.<br>Solicité un visado. | 例の言葉を変えたので、合わせた |
| 進 | 日本のラーメン屋が、海外に進出しました。<br>A Japanese ramen shop expanded overseas.<br>Una tienda japonesa de ramen abrió en el extranjero. | むすめは、大学に進学しました。<br>My daughter went on to university.<br>Mi hija entró en la universidad. | 例の言葉を変えたので、合わせた |
| 他 | 一方は山で、他方は海です。<br>On one side are mountains, and on the other is the sea.<br>A un lado están las montañas y al otro, el mar. | 他人の物に、さわらないでください。<br>Please don't touch other people's things.<br>No toque las cosas de otras personas, por favor. | 例の言葉を変えたので、合わせた |
| 打 | 今の問題を、話し合いで打開したいです。<br>I want to get past this problem by talking it over.<br>Quiero superar este problema hablando. | この打者は、足も速いです。<br>This batter is a fast runner, too.<br>Este bateador también corre rápido. | 例の言葉を変えたので、合わせた |
| 談 | 二つの会社の社長が、会談しました。<br>The presidents of the two companies held talks.<br>Los presidentes de las dos empresas se reunieron. | 今の話は、冗談です。<br>What I just said was a joke.<br>Lo que acabo de decir era una broma. | 例の言葉を変えたので、合わせた |
| 着 | 先着五十人に、花をプレゼントします。<br>The first 50 people to arrive will get free flowers.<br>Regalamos flores a las primeras 50 personas que lleguen. | 飛行機は、三時に到着します。<br>The plane arrives at three.<br>El avión llega a las tres. | 例の言葉を変えたので、合わせた |
| 追 | 町から、ごみを追放しましょう。<br>Let's get rid of litter in our town.<br>Eliminemos la basura de nuestra ciudad. | 飲み物を、追加しました。<br>I added a drink to my order.<br>Añadí una bebida a mi pedido. | 例の言葉を変えたので、合わせた |
| 落 | 山の集落で、おいしいそばを食べました。<br>I ate delicious soba in a mountain village.<br>Comí unos fideos soba muy ricos en una aldea de montaña. | かべに、落書きがあります。<br>There's graffiti on the wall.<br>Hay grafitis en la pared. | 例の言葉を変えたので、合わせた |
| 雲 | 山の上に、暗雲が広がっています。<br>Dark clouds are spreading over the mountain.<br>Unas nubes oscuras se extienden sobre la montaña. | 今日は、雲が一つもありません。<br>There isn't a single cloud today.<br>Hoy no hay ni una nube. | 「暗雲」は「悪いことが起こりそうな様子」の意味で使う言葉で、本当の雲には、ふつう使わない |
| 戸 | この大学は、世界に門戸を開いています。<br>This university opens its doors to the whole world.<br>Esta universidad abre sus puertas a todo el mundo. | 台風が来るので、雨戸をしめます。<br>A typhoon is coming, so I'm closing the storm shutters.<br>Viene un tifón, así que cierro las contraventanas. | 「門戸を開く」は、N5〜N4 の人には難しすぎる |
| 夏 | 春夏秋冬の中で、夏が一番すきです。<br>Of the four seasons, I like summer best.<br>De las cuatro estaciones, la que más me gusta es el verano. | 夏は、海で泳ぎます。<br>In summer, I swim in the sea.<br>En verano nado en el mar. | 「春夏秋冬の中で、夏が一番すき」とは言わない(「季節の中で」がふつう) |
| 親 | となりの人は、肉親のように親切です。<br>My neighbor is as kind to me as family.<br>Mi vecino es tan amable como alguien de mi familia. | 親と、いっしょに住んでいます。<br>I live with my parents.<br>Vivo con mis padres. | 「肉親のように親切」とは、ふつう言わない(「家族のように」がふつう) |
| 数 | 今日は、多数のお客さんが来ました。<br>A large number of customers came today.<br>Hoy vino una gran cantidad de clientes. | 百まで、日本語で数えることができます。<br>I can count to one hundred in Japanese.<br>Sé contar hasta cien en japonés. | 「多数のお客さん」は、話し言葉ではかたい |
| 雪 | 積雪で、バスがおくれています。<br>The buses are running late because of the snow.<br>Los autobuses van con retraso por la nieve. | 大雪で、電車が止まりました。<br>The trains stopped because of the heavy snow.<br>Los trenes se pararon por la fuerte nevada. | 「積雪で」は天気予報の言い方。ふだんは「大雪で」「雪で」 |
| 父 | 父母に、旅行をプレゼントしました。<br>I gave my parents a trip as a present.<br>Les regalé un viaje a mis padres. | 父は、毎朝コーヒーを飲みます。<br>My father drinks coffee every morning.<br>Mi padre toma café todas las mañanas. | 「父母」は書類の言葉。話すときは「両親」 |
| 母 | 父母に、毎週電話をしています。<br>I call my father and mother every week.<br>Llamo a mis padres todas las semanas. | 母は、花がとてもすきです。<br>My mother loves flowers.<br>A mi madre le encantan las flores. | 「父母」は書類の言葉。話すときは「両親」 |
| 暗 | この絵は、明暗がとてもきれいです。<br>The light and shade in this painting are beautiful.<br>Las luces y sombras de este cuadro son muy bonitas. | この部屋は、少し暗いです。<br>This room is a little dark.<br>Esta habitación es un poco oscura. | 「明暗がきれい」とは、ふつう言わない |
| 君 | この話の君主は、動物と話せます。<br>The monarch in this story can talk to animals.<br>El monarca de este cuento puede hablar con los animales. | これは、君のかばんですか。<br>Is this your bag?<br>¿Es tuyo este bolso? | 「君主」は N5〜N4 の人には難しく、お話でもふつうは「王様」 |
| 里 | 一里は、四キロぐらいです。<br>One ri is about four kilometers.<br>Un ri son unos cuatro kilómetros. | 夏休みに、里帰りをします。<br>I'm going back to my parents' home for summer vacation.<br>En las vacaciones de verano vuelvo a casa de mis padres. | 「一里」は昔の長さの単位で、今は使わない |
| 祭 | 祭日は、病院が休みです。<br>The hospital is closed on national holidays.<br>El hospital cierra los días festivos. | 夏の祭りで、花火を見ました。<br>I saw fireworks at a summer festival.<br>Vi fuegos artificiales en un festival de verano. | 「祭日」は古い言い方(今は「祝日」) |
| 拾 | みんなが話して、収拾がつきません。<br>Everyone is talking, and it's out of control.<br>Todos hablan a la vez y no hay manera de poner orden. | ごみを拾うボランティアをしています。<br>I volunteer to pick up litter.<br>Soy voluntario y recojo basura. | 「収拾がつかない」は、N5〜N4 の人には難しすぎる |
| 暑 | 夏は、避暑に山へ行きます。<br>In summer, I go to the mountains to escape the heat.<br>En verano voy a la montaña para escapar del calor. | 今年の夏は、とても暑いです。<br>It's very hot this summer.<br>Este verano hace mucho calor. | 「避暑」は、ふだんあまり使わない |
| 消 | 古い友だちの消息を聞きました。<br>I heard news of an old friend.<br>Tuve noticias de un viejo amigo. | 電気が、急に消えることがあります。<br>The lights sometimes go out suddenly.<br>A veces se apaga la luz de repente. | 「消息」は、N5〜N4 の人には難しい |
| 道 | 水道の水を、そのまま飲めますか。<br>Can you drink the tap water?<br>¿Se puede beber el agua del grifo? | 水道の水は、そのまま飲めますか。<br>Can you drink the tap water?<br>¿Se puede beber el agua del grifo? | 聞くときは「水道の水は」がふつう(助詞) |

### 訳だけ直した言葉(48)

| 字 | 言葉 | 直す前 | 直した後 | 理由 |
|---|---|---|---|---|
| 上 | 上下 | top and bottom; high and low<br>Vertical; fluctuación | top and bottom; high and low<br>arriba y abajo | 「Vertical; fluctuación」は「縦・変動」の意味 |
| 下 | 上下 | top and bottom; high and low<br>Vertical; fluctuación | top and bottom; high and low<br>arriba y abajo | 「Vertical; fluctuación」は「縦・変動」の意味 |
| 花 | 開花 | flowering; blooming<br>eclosión; antesis | flowering; blooming<br>floración | 「eclosión; antesis」は植物学の言葉 |
| 玉 | お年玉 | New Year's gift<br>regalo de Año Nuevo | New Year's money (given to children)<br>dinero de Año Nuevo (para los niños) | お年玉は、贈り物ではなくお金 |
| 金 | 大金 | large amount of money; great cost<br>dineral; pastón | large amount of money<br>mucho dinero; dineral | 「pastón」はくだけすぎた言葉 |
| 犬 | 愛犬 | pet dog; beloved dog<br>perro favorito | pet dog; beloved dog<br>perro de la familia; perro querido | 「perro favorito」は「一番すきな犬」の意味 |
| 見 | 見学 | inspection; study by observation<br>inspección; estudio por observación | visit (to a factory, school, etc.); tour<br>visita (a una fábrica, escuela, etc.) | 「inspection」は「検査」の意味 |
| 七 | 七月 | July<br>Julio | July<br>julio | スペイン語の月の名前は、小文字で書く |
| 十 | 何十 | (several) tens; dozens<br>cientos | (several) tens; dozens<br>decenas | 「cientos」は「何百」の意味 |
| 石 | 化石 | fossil<br>fósiles | fossil<br>fósil | 1つのものなので、単数の形 |
| 目 | 注目 | notice; attention<br>prestar atención; poner interés | notice; attention<br>atención; interés | 動詞ではなく、名詞の訳にする |
| 夏 | 春夏秋冬 | spring, summer, autumn (fall) and winter<br>primavera-verano-otoño-invierno | spring, summer, autumn (fall) and winter<br>primavera, verano, otoño e invierno | ハイフンでつなぐのは不自然 |
| 秋 | 春夏秋冬 | spring, summer, autumn (fall) and winter<br>primavera-verano-otoño-invierno | spring, summer, autumn (fall) and winter<br>primavera, verano, otoño e invierno | ハイフンでつなぐのは不自然 |
| 冬 | 春夏秋冬 | spring, summer, autumn (fall) and winter<br>primavera-verano-otoño-invierno | spring, summer, autumn (fall) and winter<br>primavera, verano, otoño e invierno | ハイフンでつなぐのは不自然 |
| 元 | 元気 | lively; full of spirit<br>salud; saludable | lively; full of spirit<br>animado; con buena salud | 例文の意味(いつも元気)と合わせる |
| 語 | 国語 | national language<br>idioma nacional | Japanese (as a school subject); national language<br>lengua japonesa (asignatura); idioma nacional | 例文では、学校の科目の意味 |
| 交 | 交流 | exchange (e.g. cultural); interchange<br>intercambiar; hacer intercambio | exchange (e.g. cultural); interchange<br>intercambio | 動詞ではなく、名詞の訳にする |
| 流 | 交流 | exchange (e.g. cultural); interchange<br>intercambiar; hacer intercambio | exchange (e.g. cultural); interchange<br>intercambio | 動詞ではなく、名詞の訳にする |
| 高 | 高校 | senior high school; high school<br>instituto; (am) (escuela) preparatoria | senior high school; high school<br>instituto; preparatoria | 「(am)」という辞書の記号が残っている |
| 止 | 中止 | interruption; discontinuance<br>descontinuación; anulación | cancellation; stopping<br>cancelación; suspensión | 「descontinuación」は、花火やコンサートの中止には使わない |
| 走 | 走行 | running (of a car, bus, etc.); traveling<br>(空) | running (of a car, bus, etc.); traveling<br>marcha; circulación (de un vehículo) | スペイン語の訳が空だった |
| 知 | 通知 | notice; notification<br>noticia; notificación | notice; notification<br>aviso; notificación | 「noticia」は「ニュース」の意味 |
| 通 | 通知 | notice; notification<br>noticia; notificación | notice; notification<br>aviso; notificación | 「noticia」は「ニュース」の意味 |
| 里 | 里 | Japanese league; ri<br>(空) | ri (old unit of distance, about 4 km)<br>ri (antigua medida, unos 4 km) | 「Japanese league」では分からない。スペイン語の訳が空だった |
| 里 | 里帰り | returning home to one's parents<br>(空) | returning home to one's parents<br>visita a la casa de los padres | スペイン語の訳が空だった |
| 悪 | 悪用 | abuse; misuse<br>abuso; maltrato | abuse; misuse<br>mal uso; uso indebido | 「maltrato」は「虐待」の意味 |
| 育 | 教育 | education; schooling<br>entrenamiento; educación | education; schooling<br>educación; enseñanza | 「entrenamiento」は「訓練」の意味 |
| 階 | 二階 | second floor; upstairs<br>piso segundo | second floor; upstairs<br>segundo piso; planta de arriba | 「piso segundo」は、語順が不自然 |
| 係 | 関係 | relation; relationship<br>estar relacionado con; tener que ver con | relation; relationship<br>relación | 動詞ではなく、名詞の訳にする |
| 決 | 決定 | decision; determination<br>dictaminar; fijar | decision; determination<br>decisión | 動詞ではなく、名詞の訳にする |
| 者 | 業者 | trader; dealer<br>comercios; empresas | contractor; service company<br>empresa (de servicios); contratista | 複数の形になっていた |
| 勝 | 決勝 | decision of a contest<br>final de una competencia | final; finals (of a competition)<br>final (de una competición) | 「decision of a contest」では「決勝戦」と分からない |
| 取 | 取材 | gathering material<br>cobertura; reporte | news coverage; interviewing (for an article)<br>reportaje; cobertura (periodística) | 「gathering material」では分からない |
| 対 | 反対 | opposition; resistance<br>opuesto; contrario | opposition; being against; the opposite<br>oposición; estar en contra; lo contrario | 例文の意味(反対です)と合わせる |
| 反 | 反対 | opposition; resistance<br>opuesto; contrario | opposition; being against; the opposite<br>oposición; estar en contra; lo contrario | 例文の意味(反対しました)と合わせる |
| 待 | 期待 | expectation; anticipation<br>esperar que; tener la esperanza de | expectation; anticipation<br>expectativa; esperanza | 動詞ではなく、名詞の訳にする |
| 丁 | 丁目 | nth district of a town; nth city block<br>(空) | nth district of a town; nth city block<br>chome (zona numerada de un barrio, en direcciones) | スペイン語の訳が空だった |
| 転 | 運転 | operation (of a machine); running<br>operación; movimiento | driving; operation (of a machine)<br>conducción; manejo (de un vehículo) | 例文の意味(車の運転)が入っていない |
| 登 | 登場 | entrance (on the stage)<br>entrada en escena; aparición | appearance (on stage, TV, etc.)<br>aparición; entrada en escena | 例文の意味(テレビに登場)と合わせる |
| 童 | 学童 | schoolchild; pupil<br>(空) | schoolchild; pupil<br>escolar; alumno de primaria | スペイン語の訳が空だった |
| 表 | 代表 | representation; representative<br>representar | representation; representative<br>representante; representación | 動詞ではなく、名詞の訳にする |
| 負 | 勝負 | victory or defeat<br>enfrentarse; competir | match; contest<br>competición; duelo | 「victory or defeat」では、例文の「勝負しましょう」と合わない |
| 物 | 人物 | person; character<br>carácter; personalidad | person; character<br>persona; personaje | 「carácter; personalidad」は「性格」の意味 |
| 放 | 放送 | broadcasting; broadcast<br>emitir; transmitir | broadcast; announcement<br>emisión; anuncio (por megafonía) | 例文の意味(駅の放送)が入っていない |
| 旅 | 旅行 | travel; trip<br>viajar; viaje | travel; trip<br>viaje | 動詞ではなく、名詞の訳にする |
| 練 | 練習 | practice; training<br>ejercitar; practicar | practice; training<br>práctica; ejercicio | 動詞ではなく、名詞の訳にする |
| 荷 | 出荷 | shipping; shipment<br>flete; envío | shipping; shipment<br>envío; despacho (de mercancías) | 「flete」は「運賃」の意味 |
| 引 | 強引 | overbearing; coercive<br>a la fuerza; por la fuerza | pushy; forceful<br>insistente; avasallador | 例文の意味(店員が強引)と合わせる |

### 直した字の意味(15)

| 字 | 直す前 | 直した後 | 理由 |
|---|---|---|---|
| 一 | one; one radical (no.1)<br>uno; 1 | one<br>uno; 1 | 「one radical (no.1)」は、辞書の中の番号で、学ぶ人には意味がない |
| 二 | two; two radical (no. 7)<br>dos; 2 | two<br>dos; 2 | 「two radical (no. 7)」は、辞書の中の番号で、学ぶ人には意味がない |
| 八 | eight; eight radical (no. 12)<br>ocho; 8 | eight<br>ocho; 8 | 「eight radical (no. 12)」は、辞書の中の番号で、学ぶ人には意味がない |
| 川 | stream; river; river or three-stroke river radical (no. 47)<br>arroyo; río | river; stream<br>río; arroyo | 「river or three-stroke river radical (no. 47)」は、辞書の中の番号 |
| 戸 | door; counter for houses; door radical (no. 63)<br>puerta; casa; puerta corrediza | door; counter for houses<br>puerta; casa; puerta corrediza | 「door radical (no. 63)」は、辞書の中の番号 |
| 工 | craft; construction; katakana e radical (no. 48)<br>construcción; fabricación; obrero | craft; construction<br>construcción; fabricación; obrero | 「katakana e radical (no. 48)」は、辞書の中の番号 |
| 京 | capital; 10**16<br>capital | capital<br>capital | 「10**16」は、ふつう読めない |
| 豆 | beans; pea; midget<br>legumbres; habichuelas; prefijo diminutivo | beans; pea<br>legumbres; habichuelas | 「midget」は、小さい人をばかにする言葉 |
| 根 | root; radical; head (pimple)<br>raíz matemática; perseverancia; raíz | root<br>raíz; perseverancia | 「head (pimple)」「raíz matemática」は、学ぶ人には変 |
| 守 | guard; protect; defend<br>guardar proteger; defender; guardar | guard; protect; defend<br>guardar; proteger; defender | 「guardar proteger」と、区切りが抜けていた |
| 荷 | baggage; shoulder-pole load; bear (a burden)<br>bulto; carga; llevar una cargar | baggage; shoulder-pole load; bear (a burden)<br>bulto; carga; llevar una carga | 「llevar una cargar」は、文法のまちがい |
| 土 | soil; earth; ground<br>suelo; tierra; Turquía | soil; earth; ground<br>suelo; tierra | 「Turquía」(トルコ)は、国の名前の略で、学ぶ人には変 |
| 波 | waves; billows; Poland<br>onda; ola; Polonia | waves; billows<br>onda; ola | 「Poland / Polonia」は、国の名前の略で、学ぶ人には変 |
| 村 | village; town<br>ciudad; pueblo | village<br>pueblo; aldea | 「ciudad」は「市・大きい町」の意味 |
| 負 | defeat; negative; -<br>llevar; tomar a su cargo; deber | defeat; negative<br>perder; derrota; negativo | 最後に「-」だけが残っていた |

### 作った人が見て決めたもの(19個)

報告を見て、アプリを作った人が「案のほうに直す」と決めたもの。録音つきの言葉は、訳だけを変えた(言葉と録音は、そのまま)。`tools/word_fixes.json` では `decided: true` が付いている。
言葉を変えた2字(京・注)は、例文も、新しい言葉に合わせて変えた。今度・急行・調子は、英語と同じまちがいがスペイン語にもあったので、両方変えた。

| 字 | 直す前 | 直した後 | 理由 |
|---|---|---|---|
| 着 | 着物(きもの)<br>kimono<br>ropa | 着物(きもの)<br>kimono<br>kimono | 「ropa」は「服」の意味 |
| 度 | 今度(こんど)<br>this time; now<br>ahora; esta vez | 今度(こんど)<br>next time; this time<br>la próxima vez; esta vez | 「また今度」のように、「次」の意味でよく使う。「now / ahora(今)」の意味はない |
| 葉 | 言葉(ことば)<br>language; dialect<br>palabra; idioma | 言葉(ことば)<br>word; language<br>palabra; idioma | ふつうは「word」の意味。「dialect(方言)」ではない |
| 急 | 急行(きゅうこう)<br>hurrying (to somewhere); rushing<br>ir rápidamente; personarse enseguida | 急行(きゅうこう)<br>express (train)<br>(tren) expreso | ふつうは「急行電車」の意味。例文も電車の話 |
| 調 | 調子(ちょうし)<br>tune; tone<br>tono | 調子(ちょうし)<br>condition<br>estado; condición | ふつうは「体や機械のぐあい」の意味。例文もパソコンの話 |
| 上 | 年上(としうえ)<br>older; senior<br>viejo; anciano | 年上(としうえ)<br>older; senior<br>mayor (que otra persona) | 「viejo; anciano」は「老人」の意味 |
| 七 | 七日(なのか)<br>7th day of the month<br>séptimo día del año | 七日(なのか)<br>7th day of the month<br>séptimo día del mes | 「1年の7日目」になっていた |
| 多 | 多少(たしょう)<br>a little; some<br>cantidad; hasta cierto grado | 多少(たしょう)<br>a little; some<br>un poco; más o menos | 「cantidad」は「量」の意味 |
| 待 | 待つ(まつ)<br>to wait<br>esperar de; tener la esperanza puesta en | 待つ(まつ)<br>to wait<br>esperar | 「人に期待する」の意味になっていた |
| 太 | 太い(ふとい)<br>fat; thick<br>gordo; obeso | 太い(ふとい)<br>thick<br>grueso | 「太い」は、線・木・足などに使う。人の体が「太っている」とは違う |
| 切 | 切る(きる)<br>to cut; to cut through<br>cortar; caer | 切る(きる)<br>to cut; to cut through<br>cortar | 「caer」は「落ちる」の意味 |
| 県 | 県立(けんりつ)<br>prefectural<br>estatal | 県立(けんりつ)<br>prefectural<br>de la prefectura | 「estatal」は「国の・州の」の意味 |
| 拾 | 拾う(ひろう)<br>to pick up; to gather<br>reunir; juntar | 拾う(ひろう)<br>to pick up; to gather<br>recoger | 「reunir; juntar」は「集める」の意味 |
| 菜 | 菜の花(なのはな)<br>rape blossoms<br>flores de colza | 菜の花(なのはな)<br>rapeseed flowers (canola)<br>flores de colza | 「rape」には「性的暴行」の意味もある |
| 京 | 上京(じょうきょう)<br>going (up) to the capital<br>ir a la capital; ir a Tokio | 京都(きょうと)<br>Kyoto<br>Kioto | 「上京」は、N5〜N4 の人には難しい |
| 注 | 注目(ちゅうもく)<br>notice; attention<br>prestar atención; poner interés | 注意(ちゅうい)<br>attention; caution<br>atención; cuidado | 「注意」のほうが、ずっとよく使う |
| 出 | 受付で保険証を出します。<br>I hand in my health insurance card at the reception desk.<br>Entrego mi tarjeta del seguro médico en la recepción. | 雨なので、かばんから傘を出します。<br>It's raining, so I take my umbrella out of my bag.<br>Como llueve, saco el paraguas del bolso. | 今までの保険証は、2025年12月1日で期限が終わった。毎日の生活で使う、別の文にした |
| 読 | 駅で地図を読みます。<br>I read the map at the station.<br>Leo el mapa en la estación. | 電車で本を読みます。<br>I read a book on the train.<br>Leo un libro en el tren. | 駅で地図を確かめるときは、ふつう「見ます」と言う。「読」の例文なので、「読みます」を使う別の文にした |
| 上 | 箱の上下に気をつけてください。<br>Please keep the box right side up.<br>Por favor, no ponga la caja al revés. | 箱の上下をまちがえないでください。<br>Please don't put the box upside down.<br>Por favor, no ponga la caja al revés. | 「逆さまにしないで」という意味が、伝わりにくかった |
| 京 | 姉は、大学に入る時に上京しました。<br>My older sister moved to Tokyo when she started university.<br>Mi hermana mayor se mudó a Tokio al entrar en la universidad. | 来月、家族と京都へ行きます。<br>I'm going to Kyoto with my family next month.<br>El mes que viene voy a Kioto con mi familia. | 言葉を変えたので |
| 注 | みなさん、黒板に注目してください。<br>Everyone, please look at the blackboard.<br>Todos, miren la pizarra, por favor. | 道を渡る時は、車に注意してください。<br>Please watch out for cars when you cross the street.<br>Al cruzar la calle, tenga cuidado con los coches, por favor. | 言葉を変えたので |

## 直していないもの

### 1. 録音が付いている言葉: 訳のまちがい

「録音が付いている言葉は変えない」という決まりなので、直していない。録音は日本語だけなので、**訳だけなら、録音はそのままで直せる**(このうち13個は、作った人が決めて、直した。上の「作った人が見て決めたもの」)。

| 字 | 言葉 | 今の訳 | 直す案 |
|---|---|---|---|
| 一 | 一時 | one o'clock / una en punto; una hora | en=one o'clock / es=la una (en punto) |
| 雨 | 大雨 | heavy rain; torrential rainfall / chaparrón; chubasco | en=heavy rain / es=lluvia fuerte; lluvia intensa |
| 音 | 音楽 | music / música; movimiento musical | en=music / es=música |
| 玉 | 目玉 | eyeball / (空) | en=eyeball / es=globo ocular |
| 大 | 大雨 | heavy rain; torrential rainfall / chaparrón; chubasco | en=heavy rain / es=lluvia fuerte; lluvia intensa |
| 町 | 町長 | town mayor / jefe del pueblo | en=town mayor / es=alcalde (de un pueblo) |
| 天 | 天気 | weather / clima; los elementos | en=weather / es=tiempo (meteorológico) |
| 夕 | 夕方 | early evening (usu. from 3pm to 6pm) / tarde; noche | en=late afternoon; early evening / es=el atardecer; última hora de la tarde |
| 羽 | 羽毛 | feather; plume / (空) | en=down; feathers / es=plumón; plumas |
| 回 | 今回 | this time; now / ahora; esta vez | en=this time / es=esta vez |
| 外 | 外す | to remove; to take off / desatar; deshacer | en=to take off; to remove / es=quitar; quitarse (las gafas, etc.) |
| 楽 | 音楽 | music / música; movimiento musical | en=music / es=música |
| 活 | 活動 | activity / actuar; estar activo | en=activity / es=actividad |
| 近 | 近代 | present day; modern times / era moderna | en=the modern era (in Japan, from the late 1800s) / es=época moderna (en Japón, desde finales del siglo XIX) |
| 元 | 地元 | home area; home town / residentes locales; nativos | en=one's hometown; local area / es=lugar de origen; zona local |
| 語 | 語る | to talk about; to speak of / platicar; conversar | en=to tell; to talk about / es=contar; hablar de |
| 市 | 都市 | town; city / pueblo; ciudad | en=city / es=ciudad |
| 時 | 一時 | one o'clock / una en punto; una hora | en=one o'clock / es=la una (hora del reloj) |
| 自 | 自ら | oneself / para uno mismo; personalmente | en=oneself; personally / es=uno mismo; personalmente |
| 秋 | 秋風 | autumn breeze; fall breeze / brisa de otoño; aire frío | es=brisa de otoño; viento de otoño |
| 週 | 先週 | last week; the week before / la última semana; la semana anterior | en=last week / es=la semana pasada |
| 少 | 少ない | few; little / poco; un poco | en=few; not much / es=poco; escaso |
| 色 | 茶色 | brown; light brown / café (castaño, marrón) claro | en=brown / es=marrón; café (color) |
| 図 | 図る | to plan; to attempt / tramar; intentar | en=to plan; to try to achieve / es=planear; procurar |
| 組 | 組織 | organization; formation / organizar; formar | en=organization / es=organización |
| 地 | 地元 | home area; home town / residentes locales; nativos | en=hometown; local area / es=tierra natal; zona donde uno vive |
| 茶 | 茶色 | brown; light brown / café (castaño, marrón) claro | en=brown / es=marrón; café (color) |
| 刀 | 刀 | sword (esp. Japanese single-edged) / espada; cuchilla | en=(Japanese) sword / es=espada japonesa; katana |
| 毛 | 毛皮 | fur; skin / peletería; pieles finas | en=fur / es=piel (de animal, con pelo) |
| 寒 | 寒気 | cold; coldness / aire frío | en=cold air / es=aire frío |
| 漢 | 漢語 | Japanese word of Chinese origin / (空) | es=palabra japonesa de origen chino |
| 岸 | 岸 | bank; coast / playa; costa | en=shore; bank (of a river) / es=orilla |
| 球 | 地球 | Earth; the globe / la tierra | en=Earth; the globe / es=la Tierra |
| 級 | 高級 | high-class; high-grade / clase alta; grado alto | en=high-class; luxury / es=de lujo; de alta calidad |
| 幸 | 幸い | happiness; blessedness / felicidad; bienaventuranza | en=fortunately; good fortune / es=por suerte; fortuna |
| 祭 | 祭り | festival; feast / festival; festín | en=festival / es=festival; fiesta |
| 皿 | 受け皿 | saucer / (空) | en=saucer / es=platillo |
| 州 | 九州 | Kyūshū / (空) | es=Kyushu (isla del sur de Japón) (enも例文と同じ表記の Kyushu にそろえるとよい) |
| 集 | 集まり | gathering; meeting / colección; encuentro | es=reunión; encuentro |
| 暑 | 暑い | hot; warm / caliente; cálido (clima) | en=hot (weather) / es=caluroso; que hace calor |
| 消 | 消息 | news (from someone); letter / paradero; acontecimiento | es=noticias (de alguien); paradero |
| 章 | 文章 | writing; composition / frase; escrito | en=text; (piece of) writing / es=texto; escrito |
| 全 | 全体 | whole; entirety / enteramente; íntegramente | es=totalidad; conjunto; todo |
| 息 | 消息 | news (from someone); letter / paradero; acontecimiento | es=noticias (de alguien); paradero |
| 帳 | 手帳 | notebook; memo pad / cuaderno | en=pocket planner; pocket notebook / es=agenda; libreta de bolsillo |
| 都 | 都市 | town; city / pueblo; ciudad | en=city / es=ciudad |
| 反 | 反る | to warp; to curve / (空) | es=combarse; curvarse |
| 皮 | 毛皮 | fur; skin / peletería; pieles finas | es=piel (de animal con pelo) |
| 命 | 使命 | mission; errand / misión; recado | en=mission; duty / es=misión; deber |
| 由 | 理由 | reason; grounds / razón; pretexto | es=razón; motivo |
| 練 | 練る | to knead / refinar; forjar | es=amasar; elaborar (un plan) |
| 路 | 進路 | route; course / curso | en=path after graduation; route; course / es=camino a seguir (después de graduarse); rumbo |

### 2. 録音が付いている言葉: ふだん使わない・難しい言葉

変えると録音も取りかえることになるので、報告だけ。例文のほうは、この言葉を使わない文に変えたものがある(雲・戸・親・数・雪・父・母・暗・君・祭・暑・消)。

| 字 | 言葉 | 気になること | 代わりの案 |
|---|---|---|---|
| 円 | 円高 | 経済ニュースの言葉で、N5〜N4には難しい。N5の「円」なら値段の言い方が先 | 百円【ひゃくえん】 |
| 円 | 円い | 「まるい」は今はほとんど「丸い」と書く。「円い」はまれな表記で、学習者が書くと不自然に見える | 「円い」を外して「円【えん】 |
| 玉 | 目玉 | 「目玉」だけで使うことは少ない。日常では「目玉焼き」のほうがずっとよく使う | 目玉焼き【めだまやき】 |
| 車 | 歯車 | 機械の部品の名前で、日常ではほとんど使わない。N5の「車」なら「くるま」そのものがよい | 車【くるま】 |
| 水 | 水中 | N5の「水」の例としては使う場面が少ない。「水曜日」「水道」がよく使われる | 水曜日【すいようび】 |
| 青 | 青年 | 「青年」は新聞・小説の言葉で、会話では「若い男の人」と言う。道を教えてくれた人を「青年」と言うのは年配の人の話し方 | 青信号【あおしんごう】 |
| 赤 | 赤道 | 地理の授業の言葉で、日常ではほとんど使わない | 赤ちゃん【あかちゃん】 |
| 赤 | 赤字 | 会計・経済の言葉でN5〜N4には難しい | 赤信号【あかしんごう】 |
| 川 | 河川 | 役所やニュースの言葉で、話す時は「川」と言う | 川【かわ】 |
| 川 | 小川 | 童謡や物語の言葉で、日常ではあまり使わない | 川【かわ】 |
| 村 | 農村 | 社会科・ニュースの言葉。会話では「小さな村で生まれました」「いなかで生まれました」と言う | 村【むら】 |
| 大 | 大雨 | 読み「おお[きい]」の例なのに「大きい」がない。N5では「大きい」が基本 | 大きい【おおきい】 |
| 田 | 水田 | 農業・地理の用語。電車から見た時は「田んぼが見えました」と言う | 田んぼ【たんぼ】 |
| 雲 | 暗雲 | 小説やニュースで、おもに「悪いことが起きそう」というたとえに使う言葉。天気の話では使わない | 雨雲【あまぐも】 |
| 黄 | 黄金 | 物語や宣伝の言葉。物の話では「金の皿」と言う。日常で使う「オウ」の言葉はほとんどない | 黄色い【きいろい】 |
| 絵 | 絵画 | 美術館や教科書の言葉。会話では「絵」と言う | 絵【え】 |
| 外 | 外す | N5の「外」なら「そと」が一番の基本なのに入っていない | 外【そと】 |
| 岩 | 岩石 | 理科の用語で、日常では「岩」「石」と言う | 岩【いわ】 |
| 汽 | 汽船 | 今は使わない昔の乗り物の言葉 | 「汽船」を外して「汽車【きしゃ】」だけにする |
| 記 | 記す | 書き言葉で、話す時は「書く」「メモする」と言う | 記入【きにゅう】(音読み) |
| 近 | 近代 | 歴史・美術の用語で、N5〜N4の日常では使わない | 近所【きんじょ】 |
| 形 | 手形 | 「約束手形」は商売の専門の言葉で、今はほとんど使わない。学習者には不要 | 形【かたち】 |
| 古 | 古代 | 歴史の用語で、日常ではほとんど使わない | 中古【ちゅうこ】 |
| 戸 | 門戸 | 「門戸を開く」という決まった言い方だけで使う硬い言葉。訳の「door / puerta」だけでは使い方をまちがえる | 戸【と】 |
| 語 | 語る | 小説やインタビューの言葉で、会話では「話す」と言う。N5の「語」なら「日本語」「英語」が基本 | 英語【えいご】(音読み) |
| 交 | 交わる | 数学や書き言葉で、日常ではほとんど使わない | 交番【こうばん】(音読み) |
| 合 | 組合 | 労働組合などの制度の言葉で、N5〜N4の日常ではほとんど使わない | 試合【しあい】 |
| 国 | 国々 | 書き言葉で、話す時は「いろいろな国」と言う。N5では「国」が基本 | 国【くに】 |
| 寺 | 寺院 | 寺院は書き言葉・説明文の語。会話では「お寺」と言う。 | お寺【おてら】 |
| 自 | 自ら | 自らは硬い書き言葉。N5〜N4の人は日常で使わない。 | 自分【じぶん】 |
| 秋 | 秋風 | 秋風は詩や手紙の語で、日常ではあまり使わない。基本の「秋」がない。 | 秋【あき】 |
| 親 | 肉親 | 肉親は書き言葉・ニュースの語。日常では「家族」「両親」。 | 両親【りょうしん】 |
| 図 | 図る | 図るは硬い書き言葉(解決を図る等)で、N5〜N4では使わない。 | 図書館【としょかん】 |
| 数 | 多数 | 多数は硬い書き言葉。会話では「たくさん」。 | 人数【にんずう】 |
| 晴 | 晴天 | 晴天は天気予報や式のあいさつの語。会話では「いい天気」「晴れ」。 | 晴れ【はれ】 |
| 雪 | 積雪 | 積雪は天気予報・ニュースの語。会話では「雪」「大雪」。 | 大雪【おおゆき】を例文に使う |
| 組 | 組織 | 組織はN5〜N4には難しい抽象語。「組」なら学校のクラスや「番組」が身近。 | 組【くみ】 |
| 谷 | 渓谷 | 渓谷は観光案内・地理の語で、会話ではあまり使わない。「渓」も難しい。 | 谷【たに】 |
| 谷 | 谷川 | 谷川は日常ではほとんど使わず、名字の印象が強い。 | 谷【たに】 |
| 肉 | 肉親 | 肉親は書き言葉で日常では使わない。「肉」の例としても食べ物の語のほうが役に立つ。 | 豚肉【ぶたにく】 |
| 麦 | 大麦 | 大麦は原料名で、日常ではあまり口にしない。家庭では「麦」「麦ごはん」「麦茶」。 | 麦茶【むぎちゃ】 |
| 父 | 父母 | 父母は学校の書類などの書き言葉。会話では「両親」。 | 祖父【そふ】 |
| 母 | 父母 | 父母は書き言葉。会話では「両親」。 | 祖母【そぼ】 |
| 分 | 分野 | 分野はN3以上の抽象語。ブンなら「自分」「半分」が毎日の言葉。 | 自分【じぶん】 |
| 明 | 文明 | 文明は抽象語で日常会話に出にくい。メイなら「説明」が毎日の言葉。 | 説明【せつめい】 |
| 毛 | 羊毛 | 服の話では「ウール」と言い、「羊毛のセーター」とはあまり言わない。モウなら「毛布」が毎日の言葉。 | 毛布【もうふ】 |
| 門 | 部門 | 部門は会社・賞などの硬い語。基本の「門」がない。 | 門【もん】 |
| 門 | 名門 | 名門は書き言葉寄りで、使っても「名門校」。訳の「名家」の意味では日常で使わない。 | 専門【せんもん】 |
| 用 | 用いる | 用いるは論文・説明書の書き言葉。会話では「使う」。 | 用事【ようじ】 |
| 暗 | 明暗 | 明暗は美術や「明暗を分ける」の書き言葉。アンなら「暗記」が学習者に役立つ。 | 暗記【あんき】 |
| 界 | 学界 | 学界は書き言葉で、同じ読みの「学会」とも混同する。学習者は使わない。 | 限界【げんかい】 |
| 階 | 階級 | 階級は社会・軍隊の語で日常では使わない。カイなら「階段」が基本。 | 階段【かいだん】 |
| 寒 | 寒気 | 寒気(かんき)は天気予報の語。日常では同じ字を「さむけ」(風邪の寒気)と読むので、学習者が混乱する。 | 寒い【さむい】を主な例にする |
| 漢 | 漢語 | 漢語は言語学・国語の用語で、日常では使わない。 | 漢方薬【かんぽうやく】 |
| 級 | 階級 | 階級は社会・軍隊の語で日常では使わない。 | 初級【しょきゅう】 |
| 去 | 死去 | 死去はニュース・訃報の語。キョなら「去年」がN5の基本語。 | 去年【きょねん】 |
| 業 | 仕業 | 仕業は「だれかの仕業だ」という形だけの語で、N5〜N4では使わない。 | 授業【じゅぎょう】 |
| 君 | 君主 | 君主は歴史・政治の語で日常では使わない。クンは「田中君」のような呼び方が基本。 | 田中君【たなかくん】 |
| 庫 | 金庫 | 金庫よりずっとよく使う「冷蔵庫」がない。 | 冷蔵庫【れいぞうこ】 |
| 幸 | 幸い | 幸いは「幸い〜なかった」「〜いただければ幸いです」のような硬い形で使う。会話の基本は「幸せ」。 | 幸せ【しあわせ】 |
| 根 | 根気 | 根気はN5〜N4には難しい。コンなら「大根」が毎日の言葉。 | 大根【だいこん】 |
| 祭 | 祭日 | 祭日は古い言い方で、今は「祝日」と言う。カレンダーや案内でも「祝日」。 | 文化祭【ぶんかさい】 |
| 皿 | 受け皿 | 受け皿は今は「(人や仕事の)受け皿」という比喩で使うことが多く、皿の例としては身近でない。 | 小皿【こざら】 |
| 死 | 死去 | 死去はニュース・訃報だけの語で、会話では「亡くなる」。 | 必死【ひっし】 |
| 歯 | 歯止め | 歯止めは「歯止めがかからない」などニュースの比喩で、歯(tooth)とも関係が見えにくい。 | 歯医者【はいしゃ】 |
| 守 | 守備 | 野球・サッカーなどのスポーツ用語で、N5〜N4の生活ではあまり使わない。「守る」のほうが役に立つ。 | 「守る」を例文にする |
| 酒 | 洋酒 | 「洋酒」は店の分類などで使う語で、会話ではあまり言わない。同じ「シュ」なら「日本酒」がずっと身近。 | 日本酒【にほんしゅ】 |
| 州 | 州都 | 「州都」は地理の授業で使うような語。「州」だけのほうが身近で、海外の学習者は自分の国の州の話にも使える。 | 州【しゅう】 |
| 習 | 見習い | 職人や研修の人を指す語で、学習者がまず覚える語ではない。「なら[う]」の例なら「習う」が基本。enも「apprentic… | 習う【ならう】 |
| 重 | 二重 | 「ふたえ」は今はほとんど「二重まぶた」にしか使わない。en/esの「double; two-fold」の意味ではふつう「… | 重い【おもい】 |
| 宿 | 宿屋 | 「宿屋」は昔話やゲームの言葉で、今は「宿」「旅館」「ホテル」と言う。 | 宿【やど】 |
| 暑 | 避暑 | 「避暑」「避暑地」は書き言葉で、N5〜N4には難しい。ニュースや会話でよく聞く「猛暑」のほうが役に立つ。 | 猛暑【もうしょ】 |
| 消 | 消息 | 「消息」は書き言葉・ニュースの語で、N5〜N4には難しい。「消」の基本の意味(消す)とも結びつきにくい。 | 消防車【しょうぼうしゃ】 |
| 乗 | 乗用車 | 「乗用車」は交通情報・統計・ニュースの語。会話では「車」と言う。 | 乗客【じょうきゃく】 |
| 相 | 相談する | 「相談」と「相談する」で同じ語が2つ並び、例としてもったいない。 | 相手【あいて】 |
| 息 | 消息 | 書き言葉で難しく、「消」の例とも重なっている。「息」の意味(いき)も見えない。 | 休息【きゅうそく】 |
| 第 | 次第に | 会話ではふつう「だんだん」と言う。書き言葉寄りでN5〜N4には難しい。 | 第一【だいいち】を例文にする |
| 定 | 定める | 法律や規則の文で使う硬い語。会話では「決める」と言う。 | 定食【ていしょく】 |
| 庭 | 中庭 | 「中庭」より、基本の「庭」を先に覚えるほうがよい。 | 庭【にわ】 |
| 笛 | 汽笛 | 船や蒸気機関車の話だけで使う語で、日常では少ない。「テキ」の身近な語はほとんどないので、「口笛」を例文にするとよい。 | 口笛【くちぶえ】を例文にする |
| 転 | 転がる | 物が「転がる」より、人が「転ぶ」のほうが生活でよく使う。 | 転ぶ【ころぶ】 |
| 都 | 都市 | 「いなか」と比べて話すときは、会話では「都市」ではなく「都会」と言う。 | 都会【とかい】 |
| 島 | 列島 | 「日本列島」の形で天気予報・ニュースに出る語で、自分で使うことは少ない。 | 「島」を例文にする |
| 投 | 投書 | 新聞に手紙を出す「投書」は今はあまり使わない。今の生活ではSNSの「投稿」がふつう。 | 投稿【とうこう】 |
| 箱 | 本箱 | 今は「本棚(ほんだな)」と言い、「本箱」は古い。 | ごみ箱【ごみばこ】 |
| 畑 | 田畑 | 「田畑」は書き言葉。会話では「畑」「田んぼ」と言う。 | 畑【はたけ】を例文に使い、もう一つの語は 花畑【はなばたけ】 |
| 反 | 反る | 「板が反る」など使う場面がとても少ない。「反対」も「対」の例と同じ。 | 違反【いはん】 |
| 皮 | 毛皮 | 「毛皮」より、りんごやバナナの「皮」のほうが生活でよく使う。 | 皮【かわ】 |
| 筆 | 筆者 | 読解テストや評論の語で、生活では使わない。同じ字なら「鉛筆」がずっと身近。 | 鉛筆【えんぴつ】 |
| 氷 | 氷山 | 生活で「氷山」を見ることも言うこともほとんどない。「氷」を例文にするほうが役に立つ。 | 「氷」を例文にする |
| 秒 | 秒読み | 「秒読み」はロケットや将棋、「秒読み段階」で使う語。年越しは「カウントダウン」と言う。 | 秒【びょう】を例文にする |
| 味 | 味わう | 「味わう」より、基本の「味」が先。N5〜N4では「味がいい・味がうすい」のほうが使う。 | 味【あじ】 |
| 命 | 使命 | 重く硬い語で、生活ではほとんど使わない。「メイ」なら「一生懸命」がよく使われる。 | 一生懸命【いっしょうけんめい】 |
| 問 | 問屋 | 商売の専門的な語で、読みも特別。学習者の生活では使わない。「問題」も「題」の例と重なっている。 | 質問【しつもん】 |
| 役 | 役者 | 今はふつう「俳優」と言う。生活では「市役所」や「役に立つ」のほうが大事。 | 市役所【しやくしょ】 |
| 油 | 油絵 | 美術の語。料理で毎日使う「油」のほうが基本。 | 油【あぶら】 |
| 様 | 同様 | 書き言葉・ビジネスの語。会話では「同じように」と言う。 | 様子【ようす】 |
| 洋 | 東洋 | 今の会話では「アジア」と言い、「東洋」は学問や会社名などで使う。en「the Orient」も古い言い方。 | 洋食【ようしょく】 |
| 羊 | 羊毛 | 服の話では「ウール」と言う。「羊毛」は産業や手芸の語。 | 「羊」を例文にする |
| 旅 | 旅立つ | 歌や卒業式の言葉で、「亡くなる」の意味にもなる。ふだんは「旅行に出る」と言う。 | 旅【たび】 |
| 両 | 車両 | 駅のアナウンスやニュースの語。「両方」「両手」のほうが生活でよく使う。 | 両方【りょうほう】 |
| 和 | 平和 | 「平」の例と同じ語。「和」には生活でよく使う「和食」がある。 | 和食【わしょく】 |

### 3. 自分で作った29字

決まりなので、変えていない(出・読の例文と、菜の花の訳だけは、作った人が決めて直した)。気になったところだけ:

- **家**「田中家(たなかけ)」「家の中」: 辞書の見出しにはない形(まちがいではない)
- **飲** 飲食店: 行政・ニュースで使う分類名で、日常会話ではあまり言わない。N5〜N4には「飲み物」のほうが役に立つ → 案: 飲み物【のみもの】
- **買** 売買: 「売買」は商売・法律・不動産などの硬い言葉で、日常ではほとんど使わない → 案: 買い物【かいもの】
- **出** 外出: 名詞なのにスペイン語が動詞「salir」になっている → 案: en=going out | es=salida (de casa)
- **病** 病気で学校を休みます。: 「I miss school」は「学校が恋しい」とも読めてしまう → 案: en=I'm staying home from school because I'm sick. | es=Falto a la escuela porque estoy enfermo.
- **族** 民族: ニュースや社会科の言葉で、N5〜N4の日常生活ではほとんど使わない → 案: 水族館【すいぞくかん】
- **学** 子どもを学校に送ります。: 「連れて行く」の意味なら「送っていきます」「学校まで送ります」が自然。「学校に送ります」だけだと物を送るように聞こえることがある → 案: {子|こ}どもを{学校|がっこう}まで{送|おく}ります。 | en=I take my child to school. | es=Llevo a mi hijo a la escuela.
- **場** 売り場: 「sales area」「sección de ventas」は直訳で、会社の営業部のように聞こえる。店の中の「〜コーナー」の意味 → 案: en=section (of a store); counter | es=sección (de una tienda)
- **動** 毎朝、体を動かします。: 「move my body」「Muevo el cuerpo」は直訳。日本語は「軽い運動をする」の意味 → 案: en=I get some exercise every morning. | es=Hago un poco de ejercicio todas las mañanas.

### 4. 意見が分かれたもの

片方だけが「おかしい」と言ったもの。まちがいではないので、直していない。

| 字 | 今のもの | 気になると言った理由 | 案 |
|---|---|---|---|
| 秋 | この公園は、春夏秋冬の花が見られます。 | (私)場所なので「では」のほうがふつう | この公園では、… |
| 始 | 意味「comenzar; empezar; empezar (trans.)」 | (私)同じ言葉が2回ある | comenzar; empezar |
| 花 | 開花 | 春のニュースの言葉。会話では「さくらはいつごろ咲きますか」と言う | 花びん【かびん】 |
| 金 | 大金 | N5の漢字の例としては使う場面が少ない。「金曜日」が毎日の生活で使う言葉 | 金曜日【きんようび】 |
| 犬 | 毎朝、愛犬とさんぽをします。 | 「愛犬」はペット雑誌や広告の言葉。自分の犬のことを会話で「愛犬」とはあまり言わない | 毎朝、犬とさんぽをします。 \| en=I take my dog for a walk every morning. \| es=Todas las mañanas saco a pasear a mi perro. (音… |
| 十 | 何十 | 「何十」だけでは使わない(何十年、何十人など)。N5には「十月」などのほうがよい | 十月【じゅうがつ】 |
| 森 | 森林の中を歩くと、気持ちがいいです。 | 「森林」は地理・環境の話で使う書き言葉。散歩の話では「森の中を歩くと」と言う | 森の中を歩くと、気持ちがいいです。 \| en=It feels good to walk in the forest. \| es=Es agradable caminar por el bosque. |
| 正 | 電車は、正午に京都に着きます。 | 「正午」はニュースや時報の硬い言葉。会話では「昼の12時」「お昼」と言う。「ショウ」なら「お正月」のほうが身近 | 正月【しょうがつ】 en=New Year \| es=Año Nuevo。例文: お正月は、家族とすごします。 \| en=I spend New Year's with my family. \| es=Paso el A… |
| 年 | 年間: (period of) a year / año(s); período de X años | 「período de X años」は辞書の記号がそのまま残っていて読みにくい | en=(for) ... years; period of a year \| es=(durante) ... años; período de un año |
| 本 | 本人: the person in question / la propia persona | 「the person in question」は硬く、「問題の人」とも読める | en=the person himself/herself \| es=la propia persona; el interesado |
| 目 | 注目 | ニュースや宣伝の言葉で、N5〜N4には難しい | 目的【もくてき】 |
| 目 | この新しい店は、注目されています。 | 「今」やだれに注目されているかがなく、会話では「人気があります」「話題です」と言う | この新しい店は、今、とても注目されています。 \| en=This new shop is getting a lot of attention right now. \| es=Esta tienda nueva está… |
| 力 | 電力 | 電力会社・ニュースの言葉。会話では「電気」と言う | 協力【きょうりょく】 |
| 力 | 夏は、電力をたくさん使います。 | 生活の話では「電気をたくさん使います」と言う | 夏は、電気をたくさん使います。 \| en=We use a lot of electricity in summer. \| es=En verano se usa mucha electricidad. (「力」を使うな… |
| 引 | 強引 | N1くらいの言葉で、読み方(ごういん)も特別。N5〜N4には難しい | 割引【わりびき】(訓読み「ひ[く]」) |
| 夏 | 春夏秋冬 | 四字熟語で、話す時は「四季」「一年」と言う。読み方もN5〜N4には難しい | 夏休み【なつやすみ】 |
| 会 | 会員: member; the membership / socio; miembro | 「the membership」は「会員全体・会員資格」。「会員」は一人の人 | en=member \| es=socio; miembro |
| 顔 | 顔面 | 医療・スポーツ・事故のニュースの言葉。会話では「顔に当たりました」と言う | 笑顔【えがお】(訓読み) |
| 顔 | ボールが顔面に当たりました。 | 話す時は「顔に当たりました」が自然 | ボールが顔に当たりました。 \| en=The ball hit me in the face. \| es=La pelota me dio en la cara. |
| 帰 | 帰国: return to one's country / regresar a su país | 名詞なのにスペイン語が動詞 | en=return to one's country \| es=regreso a su país |
| 弓 | 学校で、弓の練習をしています。 | 学校でする場合は「弓道」と言う。「弓の練習」は少し不自然 | 学校で、弓道の練習をしています。 \| en=I practice kyudo (Japanese archery) at school. \| es=Practico kyudo (tiro con arco japoné… |
| 言 | 発言 | 会議や授業で使う少し硬い言葉。旅行や生活では「方言」のほうがよく話題になる | 方言【ほうげん】 |
| 光 | 日光が強いので、ぼうしをかぶります。 | 会話では「日差しが強いので」と言う。「日光が強い」は理科の説明のよう | 観光【かんこう】 en=sightseeing \| es=turismo。例文: 京都を観光しました。 \| en=I went sightseeing in Kyoto. \| es=Hice turismo en Kio… |
| 寺 | 京都で、古い寺院を見て回りました。 | 旅行の話で「寺院」は硬い。ふつうは「お寺」。 | 京都で、古いお寺を見て回りました。 en=I went around looking at old temples in Kyoto. es=Recorrí los templos antiguos de Kioto. |
| 色 | 着色 | 着色は食品表示や工業の語で、日常では使わない。 | 景色【けしき】 |
| 色 | このおかしは、着色していません。 | ふつうは「着色料を使っていません」と言う。「着色していません」は表示ラベルのような言い方。 | このおかしは、着色料を使っていません。 en=These sweets have no added coloring. es=Estos dulces no llevan colorantes. |
| 色 | 着色: coloring; colorant / coloración; color | 着色は「色を付けること」。en の colorant(着色料)、es の color(色)は別の意味。 | en=coloring; adding color / es=coloración |
| 晴 | 運動会の日は、晴天でした。 | competición deportiva は競技大会。学校の運動会の感じが出ない。 | es=El día del festival deportivo hizo un sol espléndido. |
| 走 | 走行 | 走行は車内アナウンスや技術の語で、自分では使わない。 | 競走【きょうそう】 |
| 体 | 毎日走って、体力をつけます。 | en の strength は筋力に聞こえる。走ってつくのは stamina。習慣なら日本語も「つけています」がより自然。 | 毎日走って、体力をつけています。 en=I run every day to build up my stamina. es=Corro todos los días para tener más resistencia… |
| 冬 | 父は春夏秋冬、毎朝走っています。 | 話し言葉で「春夏秋冬」を副詞のように使うのは文学的で硬い。ふつうは「一年中」。 | 父は、冬でも毎朝走っています。 en=My father runs every morning, even in winter. es=Mi padre corre todas las mañanas, incluso … |
| 頭 | 先頭: head (of a line, group, etc.); front / (ir a) la cabeza; parte delantera | es の「(ir a) la cabeza」はかっこの付け方が不自然で読みにくい。 | en=front (of a line); head; lead / es=principio (de la fila); cabeza |
| 馬 | 白馬 | 白馬は物語や地名の語。会話では「白い馬」。 | 乗馬【じょうば】 |
| 番 | この店で一番安いくつはどれですか。 | 「安いくつ」が「いくつ」に見えて読みまちがえやすい。 | この店で一番安い靴はどれですか。(訳はそのまま) |
| 米 | テレビで、日米の野球を見ました。 | 「日米の野球」だと両国の野球一般にも聞こえる。訳は「日米の試合」。「試合」が必要。 | テレビで、日米の野球の試合を見ました。 en=I watched a baseball game between Japan and the U.S. on TV. es=Vi en la tele un partido… |
| 方 | 一方: one (esp. of two); the other / por una (otra) parte; un lado | es の「por una (otra) parte」は接続の「一方で」。例文の「もう一方の手」の意味と合わず、かっこも読みにくい。 | en=one side; the other (of two) / es=uno de los dos; el otro (de dos) |
| 明 | 古い文明の本を読んでいます。 | 「古い本」とも読める。ふつうは「古代文明の本」と言う。 | 明るい部屋で、本を読んでいます。 en=I'm reading a book in a bright room. es=Estoy leyendo un libro en una habitación luminosa. |
| 門 | 今の部門は、仕事が楽しいです。 | 自分の所属を言うときは「部署」。「今の部門は」とはあまり言わない。 | 大学の専門は、日本語です。 en=My major at university is Japanese. es=Mi especialidad en la universidad es el japonés. |
| 里 | 里 | 距離の「里(り)」は昔の単位で、今は使わない。 | 里帰り【さとがえり】を主な例にする |
| 悪 | 悪用 | 悪用は注意書きやニュースの語。アクなら「最悪」のほうが会話でよく使う。 | 最悪【さいあく】 |
| 荷 | 出荷 | 出荷は農業・工場の業務用語で、日常では使わない。 | 荷物【にもつ】を主な例にする |
| 宮 | 神宮: high-status Shinto shrine with connection to imperial family / templo shinto | 神道は templo ではなく santuario。寺と混同する。en も長すぎて硬い。 | en=major Shinto shrine (e.g. Meiji Jingu) / es=gran santuario sintoísta (ej. Meiji Jingu) |
| 級 | 一度、高級なホテルにとまりたいです。 | 「一度」と合わせるなら「とまってみたいです」が自然。 | 一度、高級なホテルにとまってみたいです。(訳はそのまま) |
| 曲 | 作曲: composition (of music); setting / composición; arreglo (de música) | arreglo は「編曲」。en の setting も分かりにくい。 | en=composing music / es=composición (musical) |
| 決 | 旅行の日が、決定しました。 | 個人の旅行の日なら「決まりました」が自然。「決定しました」は発表のようで硬い。 | 旅行の日が、決まりました。(訳はそのまま。ケツの例にするなら 解決【かいけつ】 en=solution es=solución / 問題は、もう解決しました。 en=The problem has already bee… |
| 血 | 出血: bleeding; hemorrhage / sangrar; sangrado | es の sangrar は動詞。出血は名詞。 | en=bleeding / es=sangrado; hemorragia |
| 血 | 出血 | 出血は病院の語で、会話では「血が出る」「血が止まる」。ケツなら「血液型」が話題によく出る。 | 血液型【けつえきがた】 |
| 幸 | 幸福: happiness; well-being / felicidad; bienaventuranza | es の bienaventuranza は聖書の「至福」で、日常の訳として不自然。 | en=happiness / es=felicidad |
| 幸 | 家族といる時が、一番幸福です。 | 会話では「幸せです」と言う。「幸福です」は書き言葉で硬い。 | 家族といる時が、一番幸せです。(訳はそのまま) |
| 指 | 指定: designation; specification / designar; señalar | es が動詞(designar; señalar)。señalar は「指さす」で、時間指定の意味が出ない。 | en=designation; specifying / es=designación; especificación |
| 詩 | この詩人は、花の詩を多く書きました。 | 話し言葉では「多く書きました」より「たくさん書きました」。 | この詩人は、花の詩をたくさん書きました。(訳はそのまま) |
| 歯 | 年に二回、歯科に行きます。 | 会話では「歯医者に行きます」。「歯科」は看板や診療科の名前。 | 年に二回、歯医者に行きます。 en=I go to the dentist twice a year. es=Voy al dentista dos veces al año. |
| 持 | 持病 | 持病はN5〜N4には難しい。基本の「持つ」がない。 | 持つ【もつ】 |
| 持 | 持病があるので、毎日薬を飲みます。 | 続いている習慣なので「飲んでいます」が自然。「飲みます」だとこれからのことにも聞こえる。 | 持病があるので、毎日薬を飲んでいます。(訳はそのまま) |
| 主 | 自主 | 「自主」は「自主練習」「自主的」のように他の語と一緒に使い、一語だけではふだん使わない。例文でも「自主練習」になっている。 | 主食【しゅしょく】 |
| 拾 | 収拾 | 「収拾がつかない」という決まった言い方で大人が使う硬い語。N5〜N4には難しい。 | 「拾う」を例文にする: {道\|みち}で、さいふを{拾\|ひろ}いました。 \| |
| 習 | 学習: learning; study / estudiar; aprender | 日本語は名詞なのに、esが動詞(estudiar; aprender)。 | es=aprendizaje; estudio |
| 乗 | 駅の前に、乗用車が止まっています。 | 事故や事件の報告のように聞こえる。ふつうは「車が止まっています」と言う。 | バスの乗客は、三人だけでした。 \| en=There were only three passengers on the bus. \| es=Solo había tres pasajeros en el autobús… |
| 全 | クラス全体で、歌を歌いました。 | 人が集まって一緒に歌うときは「クラス全員で」と言うのが自然。「全体」は範囲を指す感じになる。 | 単語も 全員【ぜんいん】 en=everyone; all members \| es=todos (los miembros) に変え、例文: クラス全員で、歌を歌いました。 \| en=The whole class s… |
| 相 | 相談: consultation; discussion / consultar; consejo | 名詞なのにesの最初が動詞(consultar)。 | es=consulta; pedir consejo |
| 送 | 運送 | 「運送会社」以外ではあまり使わない業界の語。通販でよく見る「送料」のほうが生活で役に立つ。 | 送料【そうりょう】 |
| 送 | 運送: transport; freight / flete; carga | es「flete; carga」は「運賃・積み荷」。仕事としての「運送」はtransporte。 | es=transporte (de mercancías) |
| 息 | 昔の先生の消息を知りたいです。 | 「消息を知りたい」は大人の書き言葉。N5〜N4なら「先生は今どうしているか」と言う。 | 走ったので、息が苦しいです。 \| en=I ran, so I'm out of breath. \| es=He corrido y me falta el aire. |
| 速 | 急速 | 「急速に」は説明文・ニュースの硬い語。N5〜N4には「速度」や「高速道路」のほうが身近。 | 速度【そくど】 |
| 炭 | 昔の汽車は、石炭で走りました。 | 昔ずっとそうだったことなので「走っていました」が自然。en「used to run」とも合う。 | 昔の汽車は、石炭で走っていました。 \| en=Trains used to run on coal. \| es=Antes los trenes funcionaban con carbón. |
| 丁 | 図書館は、三丁目にあります。 | 「the 3-chome area」「la zona 3-chome」は不自然。住所なのでそのまま言えばよい。 | en=The library is in 3-chome. \| es=La biblioteca está en 3-chome. |
| 定 | 予定: plans; arrangement / planes; preparativo | es「preparativo」は「準備」で、「予定」ではない。 | en=plan; schedule \| es=plan; programa |
| 登 | すきな歌手が、テレビに登場しました。 | 番組の宣伝文のような言い方。会話では「テレビに出ました」と言う。 | 登録【とうろく】 en=registration; signing up \| es=registro / 例文: アプリに、メールアドレスを登録しました。 \| en=I registered my email addre… |
| 等 | 高等 | 「高等」は一語ではほとんど使わず、「高等学校」も正式名だけ。会話では「高校」。 | 一等【いっとう】 |
| 等 | 高等: high class; high grade / clase alta; grado alto | es「clase alta」は「上流階級」の意味になる。en「high class」も「高級な」に読める。 | en=higher; advanced (as in high school) \| es=superior; avanzado |
| 等 | 妹は、高等学校に通っています。 | 会話では必ず「高校に通っています」と言う。「高等学校」は書類や学校名の言い方。 | 運動会で、一等になりました。 \| en=I came in first at the school sports day. \| es=Quedé en primer lugar en la fiesta deportiv… |
| 童 | 学童 | 「学童」は今は「学童保育」の意味で使うことが多く、「子ども・生徒」の意味では古い。esの訳も空。 | 児童【じどう】 |
| 畑 | おじいちゃんは、毎朝田畑に出ます。 | 「おじいちゃん」という話し言葉と「田畑に出ます」という書き言葉が合わない。 | おじいちゃんは、毎朝畑に行きます。 \| en=My grandpa goes to his field every morning. \| es=Mi abuelo va a su huerto todas las mañ… |
| 秒 | 新年の秒読みを、みんなでしました。 | 日本人は「カウントダウンをしました」と言う。「新年の秒読みをする」とは言わない。 | あと三十秒、待ってください。 \| en=Please wait 30 more seconds. \| es=Espere 30 segundos más, por favor. |
| 福 | 幸福 | 会話では「幸せ(しあわせ)」と言い、「幸福」は書き言葉。例文の「幸福な気持ちになります」も「幸せな気持ちになります」がふつう。 | 福袋【ふくぶくろ】 |
| 福 | 幸福: happiness; well-being / felicidad; bienaventuranza | es「bienaventuranza」は聖書のような古い語。 | es=felicidad; dicha |
| 福 | 祝福 | 結婚式のスピーチや記事で使う硬い語。N5〜N4の生活では「お祝い」と言う。 | 福袋【ふくぶくろ】 |
| 福 | 祝福: celebration (of a joyous occasion) / bendición | en「celebration」は「お祝いの会」に読め、es「bendición」と意味がずれている。 | en=blessing; good wishes \| es=bendición; felicitación |
| 物 | 人物 | N5〜N4なら「動物」のほうがずっと身近な「ブツ」の語。 | 動物【どうぶつ】 |
| 命 | 子どもを守るのが、親の使命です。 | 演説や記事のような文。会話なら「親の仕事です」「大切なことです」と言う。 | 毎日、一生懸命漢字を練習しています。 \| en=I practice kanji as hard as I can every day. \| es=Practico los kanji todos los días co… |
| 油 | 石油が高くなって、こまっています。 | 家庭で困るのは「ガソリン」や「灯油」。「石油」だと会社や国の話に聞こえる。 | 灯油が高くなって、こまっています。 \| en=Heating oil has gotten expensive, and it's a problem for us. \| es=El queroseno para la … |
| 由 | 由来 | 説明板や記事の語でN5〜N4には難しい。「理由」か「自由」のほうがよく使う。 | 「理由」を例文にする: おくれた{理由\|りゆう}を、{教\|おし}えてください。 \| |
| 予 | 予定: plans; arrangement / planes; preparativo | es「preparativo」は「準備」で、「予定」ではない。 | en=plan; schedule \| es=plan; programa |
| 様 | 今年も、去年と同様に暑いです。 | 天気の会話で「同様に」は硬すぎる。「去年と同じくらい暑いです」と言う。 | 赤ちゃんの様子を見てきます。 \| en=I'll go check on the baby. \| es=Voy a ver cómo está el bebé. |
| 羊 | この羊毛のコートは、少し重いです。 | 日本人は「ウールのコート」と言い、「羊毛のコート」とは言わない。 | いなかで、羊をたくさん見ました。 \| en=I saw a lot of sheep in the countryside. \| es=Vi muchas ovejas en el campo. |

### 5. 字の意味(画面のいちばん上とクイズに出る、英語とスペイン語)

KANJIDIC2 の意味の1〜3番目がそのまま入っていて、学ぶ人には変なものがまだある。はっきりした15字だけ直した。下は、別のエージェントだけが気にしたもの。まとめて見直すのがよい。

| 字 | 今の意味 | 案 | 強さ |
|---|---|---|---|
| 王 | king; rule; magnate / rey; regla; magnate | en=king / es=rey | まちがい |
| 下 | below; down; descend / debajo; inferior; debajo de | en=below; down; go down / es=debajo; abajo; bajar | 小さい |
| 休 | rest; day off; retire / descanso; descansar; tomarse un descanso | en=rest; day off; take time off / es=descansar; descanso; día libre | 小さい |
| 金 | gold / oro; dinero; metal | en=gold; money / es=oro; dinero | 小さい |
| 見 | see; hopes; chances / vista; ver; esperanza | en=see; look / es=ver; mirar | まちがい |
| 子 | child; sign of the rat; 11PM-1AM / chiquillo; niño | en=child / es=niño; hijo | まちがい |
| 小 | little; small / poco; pequeño | en=small; little / es=pequeño | 小さい |
| 正 | correct; justice; righteous / correcto; justo; arreglar | en=correct; right / es=correcto; justo | 小さい |
| 生 | life; genuine; birth / vida; nacimiento; vivir | en=life; be born; raw / es=vida; nacer; crudo | まちがい |
| 早 | early; fast / temprano; rápido; pronto | en=early / es=temprano; pronto | 小さい |
| 虫 | insect; bug; temper / insecto; bicho | en=insect; bug / es=insecto; bicho | まちがい |
| 町 | town; village; block / pueblo; ciudad; bloque | en=town; neighborhood / es=pueblo; ciudad; barrio | 小さい |
| 天 | heavens; sky; imperial / paraíso; cielo; imperial | en=sky; heaven / es=cielo | 小さい |
| 日 | day; sun; Japan / día; solar; Japón | en=day; sun; Japan / es=día; sol; Japón | 小さい |
| 文 | sentence; literature; style / letras; literatura | en=sentence; writing / es=oración; texto; escritura | 小さい |
| 本 | book; present; main / libro; origen; base | en=book; origin; main / es=libro; origen; principal | 小さい |
| 名 | name; noted; distinguished / nombre; célebre; distinguido | en=name; famous / es=nombre; famoso | 小さい |
| 目 | eye; class; look / ojo; mirada; percepción | en=eye; look / es=ojo; mirada | まちがい |
| 夕 | evening / tarde; noche | en=evening / es=atardecer; tarde (al caer el sol) | 小さい |
| 林 | grove; forest / arboleda; soto | en=grove; woods / es=arboleda; bosque pequeño | 小さい |
| 引 | pull; tug; jerk / tirar; remolcar; retroceder | en=pull / es=tirar; jalar | 小さい |
| 画 | brush-stroke; picture / dibujo; trazo; puntuar | en=picture; (brush) stroke / es=dibujo; imagen; trazo | まちがい |
| 回 | -times; round; game / girar; volver al principio; evitar | en=times (counter); turn; go around / es=vez; girar; dar vueltas | まちがい |
| 活 | lively; resuscitation; being helped / vida; energía; actividad | en=life; activity; lively / es=vida; actividad; energía | まちがい |
| 丸 | round; full (month); perfection / redondo; circular; círculo | en=round; circle / es=redondo; círculo | まちがい |
| 岩 | boulder; rock; cliff / roca | en=rock; boulder / es=roca | 小さい |
| 帰 | homecoming; arrive at; lead to / regreso; vuelta; retorno | en=return; go home / es=volver; regresar | まちがい |
| 記 | scribe; account; narrative / crónica; narración; memorizar | en=write down; record / es=anotar; registrar | まちがい |
| 強 | strong / fuerte; coacción; poderoso | en=strong / es=fuerte | 小さい |
| 近 | near; early; akin / cerca; cercano | en=near; close; recent / es=cerca; cercano; reciente | 小さい |
| 計 | plot; plan; scheme / medida; cuenta; contar | en=plan; measure; total / es=plan; medir; total | まちがい |
| 古 | old / viejo; antiguo; desgastar | en=old / es=viejo; antiguo | 小さい |
| 午 | noon; sign of the horse; 11AM-1PM / mediodía | en=noon / es=mediodía | まちがい |
| 交 | mingle; mixing; association / cambio; reemplazo; mezcla | en=cross; mix; exchange / es=cruzarse; mezclarse; intercambio | 小さい |
| 考 | consider; think over / idea; pensar; investigar | en=think; consider / es=pensar; considerar | 小さい |
| 合 | fit; suit; join / adecuado; apropiado; correcto | en=fit; match; join / es=encajar; coincidir; juntar | 小さい |
| 黒 | black / negro; maldad | en=black / es=negro | まちがい |
| 才 | genius; years old; cubic shaku / talento; capacidad; habilidad | en=talent; years old / es=talento; años (de edad) | まちがい |
| 細 | dainty; get thin; taper / estrecho; fino; delgado | en=thin; slender; fine / es=delgado; fino; estrecho | まちがい |
| 算 | calculate; divining; number / cálculo; cómputo; expectativas | en=calculate; count / es=calcular; cálculo; contar | 不自然 |
| 紙 | paper / papel; periódico | es=papel | 小さい |
| 室 | room; apartment; chamber / habitación; cuarto; caverna | es=habitación; cuarto; sala | まちがい |
| 首 | neck; counter for songs and poems / cuello; principio | en=neck; head / es=cuello; cabeza | 小さい |
| 春 | springtime; spring (season) / primavera; comienzo del año; tiempos de juventud | es=primavera | 小さい |
| 図 | map; drawing; plan / dibujo; ilustración; consulta | es=dibujo; figura; mapa; plan | 小さい |
| 数 | number; strength; fate / número; cifra; contar | en=number; count | まちがい |
| 星 | star; spot; dot / estrella; punto pequeño; resultado de un juego | es=estrella; planeta; astro | 小さい |
| 晴 | clear up / buen tiempo; público; oficial | es=despejarse; buen tiempo; soleado | 不自然 |
| 声 | voice / voz; fama; reputación | es=voz | 小さい |
| 切 | cut; cutoff; be sharp / cortar; urgente; apremiante | es=cortar; corte | 小さい |
| 線 | line; track / línea; cable; frontera | es=línea; vía | 小さい |
| 組 | association; braid; plait / grupo; equipo; juntar | en=group; class; team; assemble | 不自然 |
| 朝 | morning; dynasty; regime / mañana; amanecer; corte imperial | en=morning / es=mañana | 小さい |
| 長 | long; leader; superior / largo; jefe; sobresaliente | es=largo; jefe; mayor | 小さい |
| 直 | straightaway; honesty; frankness / derecho; recto; correcto | en=straight; direct; fix | 不自然 |
| 弟 | younger brother; faithful service to elders / hermano menor | en=younger brother | 不自然 |
| 半 | half; middle; odd number / mitad; medio; incompleto | en=half; middle | 小さい |
| 番 | turn; number in a series / turno; orden; observar | es=turno; número (en una serie); vigilar | 小さい |
| 母 | mother / madre; base; cimientos | es=madre | 小さい |
| 米 | rice; USA; metre / arroz; América; arroz (crudo) | en=rice; USA / es=arroz (crudo); Estados Unidos | 小さい |
| 歩 | walk; counter for steps / camino; caminar; razón | es=caminar; paso | まちがい |
| 北 | north / Norte; huir; perder | es=norte | 不自然 |
| 毎 | every / siempre; cada; en ese momento | es=cada; todos los | まちがい |
| 門 | gate; counter for cannons / puerta | en=gate / es=portón; puerta de entrada | 小さい |
| 悪 | bad; vice; rascal / malo; incorrecto; equivocado | en=bad; evil; wrong | 小さい |
| 暗 | darkness; disappear; shade / oscuro; poco claro; memorizar | en=dark; memorize | 不自然 |
| 委 | committee; entrust to; leave to / confiar; confianza; detallado | es=encargar; confiar (algo a alguien); comité | 小さい |
| 界 | world; boundary / borde; frontera; extensión | es=mundo; límite; frontera | まちがい |
| 漢 | Sino-; China / antigua región de China; China; hombre | es=China; chino (en kanji, etc.) | 小さい |
| 岸 | beach / playa; costa; orilla | en=shore; bank; coast | まちがい |
| 期 | period; time; date / período; plazo; intención | es=período; plazo; época | 小さい |
| 宮 | Shinto shrine; constellations; palace / príncipe; familia imperial; santuario | en=palace; Shinto shrine / es=palacio; santuario sintoísta | 不自然 |
| 向 | yonder; facing; beyond / mirar hacia; volverse; hacer frente | en=facing; direction; beyond | 小さい |
| 号 | nickname; number; item / número | en=number; issue; signal | 不自然 |
| 持 | hold; have / duración; propiedad; cargo | es=tener; sostener; llevar | まちがい |
| 実 | reality; truth; seed / realidad; verdad; fruta | es=realidad; verdad; fruto | 小さい |
| 受 | accept; undergo; answer (phone) / recipiente; acepción; aceptar | es=recibir; aceptar; someterse a | まちがい |
| 暑 | sultry; hot; summer heat / bochornoso; caliente; calor | es=caluroso; calor (del verano) | まちがい |
| 商 | make a deal; selling; dealing in / trato; negociación; vender | en=trade; commerce; business / es=comercio; negocio; vender | 不自然 |
| 章 | badge; chapter; composition / distintivo; banda; capítulo | en=chapter; writing; badge / es=capítulo; texto; insignia | 不自然 |
| 申 | have the honor to; sign of the monkey; 3-5PM / decir; tener el honor de | en=say (humble); apply; sign of the monkey (zodiac) / es=decir (humilde); solicitar; signo del mono | 不自然 |
| 身 | somebody; person; one's station in life / cuerpo; uno mismo; posición | en=body; oneself; one's position | 不自然 |
| 相 | inter-; mutual; together / apariencia; aspecto; fase | es=mutuo; recíproco; juntos | まちがい |
| 対 | vis-a-vis; opposite; even / opuesto; contrario; por serie | en=against; versus; opposite / es=contra; opuesto; frente a | まちがい |
| 第 | No.; residence / número; prefijo ordinal; examen | en=number ... (ordinal prefix) / es=número (prefijo ordinal) | 不自然 |
| 短 | short; brevity; fault / pequeño; breve; defecto | es=corto; breve; defecto | まちがい |
| 着 | don; arrive; wear / usar; llevar puesto; vestir | en=put on; wear; arrive / es=ponerse; llevar puesto; llegar | 小さい |
| 注 | pour; irrigate; shed (tears) / derramar; verter; regar | en=pour; pay attention; note / es=verter; prestar atención; nota | 小さい |
| 調 | tune; tone; meter / melodía; tono; investigar | en=investigate; tune; condition / es=investigar; tono; estado | 小さい |
| 笛 | flute; clarinet; pipe / flauta | en=flute; whistle / es=flauta; silbato | まちがい |
| 配 | distribute; spouse; exile / distribuir; racionar | en=distribute; hand out; deliver / es=distribuir; repartir | 不自然 |
| 畑 | farm; field; garden / campo; campo de arroz | es=campo de cultivo; huerto | まちがい |
| 発 | departure; discharge; publish / abrir; exponer; suceder | es=salir; partir; emitir | まちがい |
| 氷 | icicle; ice; hail / hielo; congelado | en=ice / es=hielo | 小さい |
| 返 | return; answer; fade / regresar; devolver | en=return; give back; answer | 小さい |
| 命 | fate; command; decree / orden; mandato; vida | en=life; fate; command / es=vida; destino; orden | まちがい |
| 役 | duty; war; campaign / oficio; deber; servicio | en=role; duty; service / es=papel; función; servicio | 不自然 |
| 由 | wherefore; a reason / razón; significado; causa | en=reason; cause | 不自然 |
| 予 | beforehand; previous; myself / de antemano; previo | en=beforehand; in advance | 小さい |
| 様 | Esq.; way; manner / forma; manera; situación | en=Mr./Ms. (very polite); way; manner / es=señor/señora (muy cortés); manera; forma | 不自然 |
| 洋 | ocean; sea; foreign / océano; de estilo occidental; cada una de las dos mitades del mundo | es=océano; occidental; de estilo occidental | 不自然 |
| 葉 | leaf; plane; lobe / hoja; contador de cosas planas; follaje | en=leaf; counter for thin flat things | 小さい |
| 陽 | sunshine; yang principle; positive / positivo; masculino | es=sol; luz del sol; positivo | まちがい |
| 流 | current; a sink; flow / corriente; derramar; verter | en=flow; current; stream / es=corriente; fluir | 小さい |
| 練 | practice; gloss; train / práctica; entrenamiento; ablandar | en=practice; train; knead / es=practicar; entrenar; amasar | 小さい |

### 6. 同じ読みが2回出る字

KANJIDIC2 には、昔の送り仮名の形も入っている。読みは同じで、送り仮名だけが違う行が2つ並ぶ。「常用漢字表にない読みは入れない」という決まりから見ると、後ろのほうはなくてもよい(読みを消すことになるので、直していない):

生(生まれる・生れる)、交(交じる・交る、交わす・交す)、来(来る・来たる、来す・来たす)、起(起こす・起す)、終(終わる・終る)、代(代わる・代る)、表(表す・表わす)、後(後ろ・後)、祭(祭り・祭)、勝(勝つ・勝)

### 7. そのほか

- 言葉が、少しだけ違う読みの行に入っているものが6つある(全部、録音が付いている言葉なので、動かしていない): 二つ(ふた → ふた[つ])、白い(しろ → しろ[い])、歌う(うた → うた[う])、丸い(まる → まる[い])、温かい(あたた[か] → あたた[かい])、味わう(あじ → あじ[わう])
- 「分」「里」「身」「畑」は、JLPT のレベルがない(データにないため)。レベルのタブでは出てこない。「分」は、ふつうは N5 とされる
- スペイン語は、スペインの言い方(ordenador、móvil、instituto)と、中南米の言い方(carne de res、estacionamiento)がまざっている。まちがいではない
