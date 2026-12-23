# 例文の一覧とチェック

- 作った日: 2026-12-24
- 作り方: `python tools/check_example_sentences.py`
- AI が例文を書いた字: 413 字(1字に1文)
- もとから例文がある字: 29 字(変えていない)
- 例文がない字: 0 字 

## チェック

| 確かめたこと | 問題の数 | |
|---|---|---|
| 1. 例文がない字が、0字になっている | 0 | ○ |
| 2. 文の中に、その漢字と例の言葉が入っている | 0 | ○ |
| 3. 20文字以内で、同じ文がほかの字にない | 0 | ○ |
| 4. 英語とスペイン語の訳が、空になっていない | 0 | ○ |
| 5. すべての漢字にふりがなが付いていて、「です・ます」で終わっている | 0 | ○ |
| 6. ふりがなを SudachiPy の読みと比べて、違うところを1つずつ見直した | 0 | ○ |

見つかった問題: なし

## 例の言葉の1つ目を使わなかった字

| 字 | 使った言葉 | 理由 |
|---|---|---|
| 首 | 足首 | 1つ目の「首相」は、政治の話になるため |
| 去 | 去る | 1つ目の「死去」は、暗い話になるため |
| 死 | 死ぬ | 1つ目の「死去」は、暗い話になるため(「死ぬほど」という、ふだんの言い方にした) |

## SudachiPy と読みが違ったところ(全部見直した)

| 字 | 文 | 部分 | 例文の読み | SudachiPy | 見直した結果 |
|---|---|---|---|---|---|
| 九 | 九月になっても、まだ暑いです。 | 九月 | くがつ | きゅうがつ | 例文が正しい。月の名前は「くがつ」(ソフトは数字と「月」を分けて読んでいる) |
| 四 | 四月に、新しい仕事を始めます。 | 四月 | しがつ | よんがつ | 例文が正しい。月の名前は「しがつ」(同じ理由) |
| 七 | 七月から、夏休みが始まります。 | 七月 | しちがつ | なながつ | 例文が正しい。月の名前は「しちがつ」(同じ理由) |
| 上 | 箱の上下に気をつけてください。 | 箱 | はこ | ばこ | 例文が正しい。「この箱」「箱の」のように、1つの言葉のときは「はこ」 |
| 赤 | 赤道の近くは、一年中暑いです。 | 一年中 | いちねんじゅう | いちねんちゅう | 例文が正しい。「1年の間ずっと」の意味では「じゅう」 |
| 文 | 大学で日本の文学を学びました。 | 日本 | にほん | にっぽん | どちらも正しい。ふだんよく使い、「日本語」とも同じ「にほん」にした |
| 林 | 日本は、森林が多い国です。 | 日本 | にほん | にっぽん | どちらも正しい。ふだんよく使い、「日本語」とも同じ「にほん」にした |
| 何 | 何か温かいものが飲みたいです。 | 何 | なに | なん | 例文が正しい。「何を」「何か」は「なに」 |
| 夏 | 春夏秋冬の中で、夏が一番すきです。 | 春夏秋冬 | しゅんかしゅうとう | はるなつあきふゆ | 例文が正しい。例の言葉の読みと同じ |
| 近 | 近代の日本の絵を見に行きました。 | 日本 | にほん | にっぽん | どちらも正しい。ふだんよく使い、「日本語」とも同じ「にほん」にした |
| 古 | 古代の人は、何を食べていましたか。 | 何 | なに | なん | 例文が正しい。「何を」「何か」は「なに」 |
| 細 | この箱は、竹の細工がきれいです。 | 箱 | はこ | ばこ | 例文が正しい。「この箱」「箱の」のように、1つの言葉のときは「はこ」 |
| 秋 | この公園は、春夏秋冬の花が見られます。 | 春夏秋冬 | しゅんかしゅうとう | はるなつあきふゆ | 例文が正しい。例の言葉の読みと同じ |
| 朝 | ホテルの朝食は、七時からです。 | 七時 | しちじ | ななじ | 例文が正しい。時間は「しちじ」とふつう言う |
| 冬 | 父は春夏秋冬、毎朝走っています。 | 春夏秋冬 | しゅんかしゅうとう | はるなつあきふゆ | 例文が正しい。例の言葉の読みと同じ |
| 刀 | この刀は、三百年前に作られました。 | 三百年 | さんびゃくねん | さんひゃくねん | 例文が正しい。「さんびゃく」と、にごる音になる |
| 南 | 日本は、南北に長い国です。 | 日本 | にほん | にっぽん | どちらも正しい。ふだんよく使い、「日本語」とも同じ「にほん」にした |
| 泳 | 週に一回、水泳を習っています。 | 一回 | いっかい | いちかい | 例文が正しい。「いっかい」と、つまる音になる |
| 寒 | 北から、強い寒気が来ています。 | 寒気 | かんき | さむけ | 例文が正しい。天気の「冷たい空気」は「かんき」(「さむけ」は、体がぞくぞくすること) |
| 進 | 日本のラーメン屋が、海外に進出しました。 | 日本 | にほん | にっぽん | どちらも正しい。ふだんよく使い、「日本語」とも同じ「にほん」にした |
| 島 | 台風が、日本列島に近づいています。 | 日本 | にほん | にっぽん | どちらも正しい。ふだんよく使い、「日本語」とも同じ「にほん」にした |
| 予 | 日曜日は、何か予定がありますか。 | 何 | なに | なん | 例文が正しい。「何を」「何か」は「なに」 |

## 自信がない文

| 字 | 文 | 理由 |
|---|---|---|
| 雲 | 山の上に、暗雲が広がっています。 | 「暗雲」は、本などでは「悪いことが起こりそうな様子」の意味で使うことが多い。ここでは、本当の黒い雲の意味で使った |
| 戸 | この大学は、世界に門戸を開いています。 | 「門戸を開く」は、ふだんの会話ではあまり使わない、かたい言い方 |
| 数 | 今日は、多数のお客さんが来ました。 | 「多数の」は少しかたい。ふだんは「たくさんの」と言うことが多い |
| 当 | 水の問題を、当局が調べています。 | 「当局」はニュースの言葉で、ふだんはあまり使わない |
| 答 | 先生との問答は、おもしろかったです。 | 「問答」は、ふだんはあまり使わない |
| 父 | 父母に、旅行をプレゼントしました。 | 「父母」はかたい。ふだんは「両親」と言うことが多い |
| 母 | 父母に、毎週電話をしています。 | 「父母」はかたい。ふだんは「両親」と言うことが多い |
| 寒 | 北から、強い寒気が来ています。 | 「寒気」は「さむけ」とも読む。天気の話なので「かんき」 |
| 急 | 急行に乗れば、早く着きます。 | 「急行」は電車の種類の意味で使った。アプリの例の言葉の訳(hurrying; rushing)とは意味が違う |
| 局 | くわしいことは、当局に聞いてください。 | 「当局」はニュースの言葉で、ふだんはあまり使わない |
| 君 | この話の君主は、動物と話せます。 | 「君主」はかたい。お話では「王様」と言うことが多い |
| 湖 | この県には、湖沼が多いです。 | 「湖沼」は、地理の本などの言葉 |
| 拾 | みんなが話して、収拾がつきません。 | 「収拾がつかない」は、N4 より難しい決まった言い方 |
| 申 | 委員会が、市に答申を出しました。 | 「答申」は、役所の言葉。N4 より難しい |
| 打 | 今の問題を、話し合いで打開したいです。 | 「打開」はニュースの言葉で、ふだんはあまり使わない |
| 調 | パソコンの調子が悪いです。 | 「調子」は「具合」の意味で使った。アプリの例の言葉の訳(tune; tone)とは意味が違う |
| 追 | 町から、ごみを追放しましょう。 | 「追放」は、ふつうは人に使う。「ごみを追放しましょう」は、町のポスターのような言い方 |
| 等 | 妹は、高等学校に通っています。 | 「高等学校」は正しい名前。ふだんは「高校」と言う |
| 葉 | 秋に、紅葉を見に行きました。 | 「紅葉」は「もみじ」とも読む。例の言葉と同じ「こうよう」にした |

## アプリにない漢字

例の言葉に入っている字だけ、そのまま使った。ほかの難しい字は、ひらがなにした: 備(守)、収(拾)、愛(犬)、昆(虫)、材(取)、河(川)、沼(湖)、渓(谷)、爆(竹)、積(雪)、紅(葉)、織(組)、避(暑)、銭(湯)、関(係)

## 例文(413 字)

| 字 | 文 | 読み | English | Español |
|---|---|---|---|---|
| 一 | 午後一時に、駅で会いましょう。 | ごごいちじに、えきであいましょう。 | Let's meet at the station at 1 p.m. | Nos vemos en la estación a la una de la tarde. |
| 右 | 道をわたる前に、左右を見ます。 | みちをわたるまえに、さゆうをみます。 | I look left and right before I cross the street. | Miro a los dos lados antes de cruzar la calle. |
| 雨 | 雨天の場合、運動会は中止です。 | うてんのばあい、うんどうかいはちゅうしです。 | If it rains, the sports day will be canceled. | Si llueve, se cancelará el día deportivo. |
| 円 | 円高で、海外旅行が安くなりました。 | えんだかで、かいがいりょこうがやすくなりました。 | The yen is strong, so trips abroad are cheaper now. | El yen está fuerte y ahora es más barato viajar al extranjero. |
| 王 | 絵本の女王は、赤い服を着ています。 | えほんのじょおうは、あかいふくをきています。 | The queen in the picture book is dressed in red. | La reina del libro ilustrado va vestida de rojo. |
| 音 | 音楽を聞きながら、そうじをします。 | おんがくをききながら、そうじをします。 | I listen to music while I clean. | Escucho música mientras limpio. |
| 下 | この服は、上下で五千円でした。 | このふくは、じょうげでごせんえんでした。 | The top and bottom together cost 5,000 yen. | La parte de arriba y la de abajo costaron 5000 yenes en total. |
| 火 | ハワイ旅行で、火山を見ました。 | ハワイりょこうで、かざんをみました。 | I saw a volcano on my trip to Hawaii. | Vi un volcán en mi viaje a Hawái. |
| 花 | さくらの開花は、いつごろですか。 | さくらのかいかは、いつごろですか。 | When do the cherry trees bloom? | ¿Cuándo florecen los cerezos? |
| 貝 | 海で、きれいな貝を拾いました。 | うみで、きれいなかいをひろいました。 | I picked up a pretty shell at the beach. | Recogí una concha bonita en la playa. |
| 気 | このパン屋は、とても人気です。 | このパンやは、とてもにんきです。 | This bakery is very popular. | Esta panadería es muy popular. |
| 休 | 休日は、子どもと公園に行きます。 | きゅうじつは、こどもとこうえんにいきます。 | On my days off, I go to the park with my child. | En mis días libres voy al parque con mi hijo. |
| 玉 | おじいちゃんがお年玉をくれました。 | おじいちゃんがおとしだまをくれました。 | My grandpa gave me New Year's money. | Mi abuelo me dio dinero de Año Nuevo. |
| 金 | 大金を持って歩くのは、こわいです。 | たいきんをもってあるくのは、こわいです。 | It's scary to walk around with a lot of money. | Me da miedo llevar mucho dinero encima. |
| 九 | 九月になっても、まだ暑いです。 | くがつになっても、まだあついです。 | It's September, but it's still hot. | Ya es septiembre, pero todavía hace calor. |
| 空 | 山の空気は、とてもきれいです。 | やまのくうきは、とてもきれいです。 | The mountain air is very clean. | El aire de la montaña es muy puro. |
| 月 | 今月は、仕事がいそがしいです。 | こんげつは、しごとがいそがしいです。 | I'm busy with work this month. | Este mes tengo mucho trabajo. |
| 犬 | 毎朝、愛犬とさんぽをします。 | まいあさ、あいけんとさんぽをします。 | I take my dog for a walk every morning. | Todas las mañanas saco a pasear a mi perro. |
| 見 | 来週、パンの工場を見学します。 | らいしゅう、パンのこうじょうをけんがくします。 | We're visiting a bread factory next week. | La próxima semana visitaremos una fábrica de pan. |
| 五 | 五月は、天気がいい日が多いです。 | ごがつは、てんきがいいひがおおいです。 | There are a lot of nice days in May. | En mayo hace buen tiempo muchos días. |
| 口 | わたしの町は、人口が少ないです。 | わたしのまちは、じんこうがすくないです。 | My town has a small population. | Mi pueblo tiene pocos habitantes. |
| 左 | 子どもが、くつの左右をまちがえました。 | こどもが、くつのさゆうをまちがえました。 | My child put their shoes on the wrong feet. | Mi hijo se puso los zapatos al revés. |
| 三 | わたしは三人兄弟の真ん中です。 | わたしはさんにんきょうだいのまんなかです。 | I'm the middle child of three. | Somos tres hermanos y yo soy el del medio. |
| 山 | 火山の近くには、おんせんが多いです。 | かざんのちかくには、おんせんがおおいです。 | There are many hot springs near volcanoes. | Hay muchas aguas termales cerca de los volcanes. |
| 四 | 四月に、新しい仕事を始めます。 | しがつに、あたらしいしごとをはじめます。 | I'm starting a new job in April. | En abril empiezo un trabajo nuevo. |
| 子 | テレビで女子サッカーを見ました。 | テレビでじょしサッカーをみました。 | I watched women's soccer on TV. | Vi fútbol femenino en la tele. |
| 糸 | 母が毛糸のぼうしを作ってくれました。 | ははがけいとのぼうしをつくってくれました。 | My mother made me a wool hat. | Mi madre me hizo un gorro de lana. |
| 字 | 毎日、漢字を五つおぼえます。 | まいにち、かんじをいつつおぼえます。 | I learn five kanji every day. | Aprendo cinco kanji cada día. |
| 耳 | 耳がいたいので、耳鼻科に行きます。 | みみがいたいので、じびかにいきます。 | My ear hurts, so I'm going to an ear, nose and throat doctor. | Me duele el oído, así que voy al otorrino. |
| 七 | 七月から、夏休みが始まります。 | しちがつから、なつやすみがはじまります。 | Summer vacation starts in July. | Las vacaciones de verano empiezan en julio. |
| 車 | 電車の中で、いつも本を読みます。 | でんしゃのなかで、いつもほんをよみます。 | I always read a book on the train. | Siempre leo un libro en el tren. |
| 手 | この歌手は、声がとてもきれいです。 | このかしゅは、こえがとてもきれいです。 | This singer has a beautiful voice. | Esta cantante tiene una voz muy bonita. |
| 十 | この店は、何十年も前からあります。 | このみせは、なんじゅうねんもまえからあります。 | This shop has been here for decades. | Esta tienda lleva décadas aquí. |
| 女 | 女子トイレはどこですか。 | じょしトイレはどこですか。 | Where is the women's restroom? | ¿Dónde está el baño de mujeres? |
| 小 | むすこは来年、小学校に入ります。 | むすこはらいねん、しょうがっこうにはいります。 | My son starts elementary school next year. | Mi hijo empieza la escuela primaria el año que viene. |
| 上 | 箱の上下に気をつけてください。 | はこのじょうげにきをつけてください。 | Please keep the box right side up. | Por favor, no ponga la caja al revés. |
| 森 | 森林の中を歩くと、気持ちがいいです。 | しんりんのなかをあるくと、きもちがいいです。 | It feels good to walk in the forest. | Es agradable caminar por el bosque. |
| 人 | どのケーキが一番人気ですか。 | どのケーキがいちばんにんきですか。 | Which cake is the most popular? | ¿Cuál es el pastel más popular? |
| 水 | 水中でも使えるカメラを買いました。 | すいちゅうでもつかえるカメラをかいました。 | I bought a camera that works underwater. | Compré una cámara que funciona bajo el agua. |
| 正 | 電車は、正午に京都に着きます。 | でんしゃは、しょうごにきょうとにつきます。 | The train arrives in Kyoto at noon. | El tren llega a Kioto al mediodía. |
| 生 | 学生の時、よく旅行をしました。 | がくせいのとき、よくりょこうをしました。 | I traveled a lot when I was a student. | Viajaba mucho cuando era estudiante. |
| 青 | 親切な青年が道を教えてくれました。 | しんせつなせいねんがみちをおしえてくれました。 | A kind young man showed me the way. | Un joven amable me indicó el camino. |
| 石 | この化石は、魚の形をしています。 | このかせきは、さかなのかたちをしています。 | This fossil is shaped like a fish. | Este fósil tiene forma de pez. |
| 赤 | 赤道の近くは、一年中暑いです。 | せきどうのちかくは、いちねんじゅうあついです。 | It's hot all year round near the equator. | Cerca del ecuador hace calor todo el año. |
| 先 | 先月、駅の近くにひっこしました。 | せんげつ、えきのちかくにひっこしました。 | I moved to a place near the station last month. | El mes pasado me mudé cerca de la estación. |
| 千 | 花火を見に、何千人も来ました。 | はなびをみに、なんぜんにんもきました。 | Thousands of people came to see the fireworks. | Miles de personas vinieron a ver los fuegos artificiales. |
| 川 | 大雨の時は、河川に近づかないでください。 | おおあめのときは、かせんにちかづかないでください。 | Please stay away from rivers during heavy rain. | No se acerque a los ríos cuando llueva mucho. |
| 早 | 早春の山は、まだ寒いです。 | そうしゅんのやまは、まださむいです。 | The mountains are still cold in early spring. | Al principio de la primavera todavía hace frío en la montaña. |
| 草 | 広い草原で、馬が走っています。 | ひろいそうげんで、うまがはしっています。 | Horses are running across a wide grassland. | Los caballos corren por una gran pradera. |
| 足 | 新しいサッカーチームが発足しました。 | あたらしいサッカーチームがほっそくしました。 | A new soccer team was started. | Se formó un nuevo equipo de fútbol. |
| 村 | 父は、小さな農村で生まれました。 | ちちは、ちいさなのうそんでうまれました。 | My father was born in a small farming village. | Mi padre nació en un pequeño pueblo agrícola. |
| 大 | 妹は大学で、音楽を勉強しています。 | いもうとはだいがくで、おんがくをべんきょうしています。 | My younger sister studies music at university. | Mi hermana menor estudia música en la universidad. |
| 男 | 男子のバスケットチームに入りました。 | だんしのバスケットチームにはいりました。 | I joined the boys' basketball team. | Entré en el equipo masculino de baloncesto. |
| 竹 | 爆竹の大きな音におどろきました。 | ばくちくのおおきなおとにおどろきました。 | I was startled by the loud noise of the firecrackers. | Me asustó el ruido de los petardos. |
| 中 | 中学の友だちと、今でも会います。 | ちゅうがくのともだちと、いまでもあいます。 | I still see my friends from junior high school. | Todavía veo a mis amigos de la secundaria. |
| 虫 | 弟は、昆虫の本をよく読みます。 | おとうとは、こんちゅうのほんをよくよみます。 | My younger brother often reads books about insects. | Mi hermano menor lee mucho sobre insectos. |
| 町 | お祭りで、町長があいさつをしました。 | おまつりで、ちょうちょうがあいさつをしました。 | The mayor gave a short speech at the festival. | El alcalde dijo unas palabras en la fiesta. |
| 天 | 天気がいいから、外で食べましょう。 | てんきがいいから、そとでたべましょう。 | The weather is nice, so let's eat outside. | Hace buen tiempo, así que comamos fuera. |
| 田 | 電車から、広い水田が見えました。 | でんしゃから、ひろいすいでんがみえました。 | I could see wide rice paddies from the train. | Desde el tren se veían grandes arrozales. |
| 土 | この国は、国土の半分が森です。 | このくには、こくどのはんぶんがもりです。 | Half of this country's land is forest. | La mitad del territorio de este país es bosque. |
| 二 | 二十ページまで読んでください。 | にじゅうページまでよんでください。 | Please read up to page twenty. | Lean hasta la página veinte, por favor. |
| 日 | 毎日、日本語で日記を書いています。 | まいにち、にほんごでにっきをかいています。 | I keep a diary in Japanese every day. | Todos los días escribo un diario en japonés. |
| 年 | 三年間、日本語を習いました。 | さんねんかん、にほんごをならいました。 | I took Japanese lessons for three years. | Estudié japonés durante tres años. |
| 白 | この問題の答えは明白です。 | このもんだいのこたえはめいはくです。 | The answer to this question is obvious. | La respuesta a esta pregunta es obvia. |
| 八 | 八月に、家族で海へ行きます。 | はちがつに、かぞくでうみへいきます。 | I'm going to the beach with my family in August. | En agosto voy a la playa con mi familia. |
| 百 | 何百回も練習して、上手になりました。 | なんびゃくかいもれんしゅうして、じょうずになりました。 | I practiced hundreds of times and got good at it. | Practiqué cientos de veces y ahora se me da bien. |
| 文 | 大学で日本の文学を学びました。 | だいがくでにほんのぶんがくをまなびました。 | I studied Japanese literature at university. | Estudié literatura japonesa en la universidad. |
| 本 | このカードは、本人しか使えません。 | このカードは、ほんにんしかつかえません。 | Only the cardholder can use this card. | Solo el titular puede usar esta tarjeta. |
| 名 | この歌手の本名を知っていますか。 | このかしゅのほんみょうをしっていますか。 | Do you know this singer's real name? | ¿Sabes el nombre real de este cantante? |
| 木 | 父は、土木の仕事をしています。 | ちちは、どぼくのしごとをしています。 | My father works in civil engineering. | Mi padre trabaja en ingeniería civil. |
| 目 | この新しい店は、注目されています。 | このあたらしいみせは、ちゅうもくされています。 | This new shop is getting a lot of attention. | Esta tienda nueva está llamando la atención. |
| 夕 | 夕食の前に、宿題をします。 | ゆうしょくのまえに、しゅくだいをします。 | I do my homework before dinner. | Hago los deberes antes de cenar. |
| 立 | 国立の大学で勉強したいです。 | こくりつのだいがくでべんきょうしたいです。 | I want to study at a national university. | Quiero estudiar en una universidad nacional. |
| 力 | 夏は、電力をたくさん使います。 | なつは、でんりょくをたくさんつかいます。 | We use a lot of electricity in summer. | En verano se usa mucha electricidad. |
| 林 | 日本は、森林が多い国です。 | にほんは、しんりんがおおいくにです。 | Japan is a country with a lot of forest. | Japón es un país con muchos bosques. |
| 六 | 六月に入って、雨が多くなりました。 | ろくがつにはいって、あめがおおくなりました。 | It's been raining more since June started. | Desde que empezó junio, llueve más. |
| 引 | 店員が少し強引で、こまりました。 | てんいんがすこしごういんで、こまりました。 | The shop clerk was a little pushy, and I felt uncomfortable. | El dependiente insistía demasiado y me sentí incómodo. |
| 羽 | 羽毛のふとんは、軽くてあたたかいです。 | うもうのふとんは、かるくてあたたかいです。 | Down comforters are light and warm. | Los edredones de plumas son ligeros y abrigan mucho. |
| 雲 | 山の上に、暗雲が広がっています。 | やまのうえに、あんうんがひろがっています。 | Dark clouds are spreading over the mountain. | Unas nubes oscuras se extienden sobre la montaña. |
| 遠 | 遠足のおべんとうを作りました。 | えんそくのおべんとうをつくりました。 | I made a packed lunch for the school trip. | Preparé el almuerzo para la excursión. |
| 黄 | はくぶつかんで、黄金の皿を見ました。 | はくぶつかんで、おうごんのさらをみました。 | I saw a gold plate at the museum. | Vi un plato de oro en el museo. |
| 何 | 何か温かいものが飲みたいです。 | なにかあたたかいものがのみたいです。 | I'd like something warm to drink. | Quiero beber algo caliente. |
| 夏 | 春夏秋冬の中で、夏が一番すきです。 | しゅんかしゅうとうのなかで、なつがいちばんすきです。 | Of the four seasons, I like summer best. | De las cuatro estaciones, la que más me gusta es el verano. |
| 科 | 子どもに科学の本を買いました。 | こどもにかがくのほんをかいました。 | I bought my child a science book. | Le compré a mi hijo un libro de ciencia. |
| 歌 | むすめのゆめは、歌手になることです。 | むすめのゆめは、かしゅになることです。 | My daughter's dream is to become a singer. | El sueño de mi hija es ser cantante. |
| 画 | この絵をかいた画家は、だれですか。 | このえをかいたがかは、だれですか。 | Who is the artist who painted this picture? | ¿Quién es el pintor de este cuadro? |
| 会 | 会員になると、少し安くなります。 | かいいんになると、すこしやすくなります。 | You get a small discount if you become a member. | Si te haces socio, te sale un poco más barato. |
| 回 | 今回の旅行は、とても楽しかったです。 | こんかいのりょこうは、とてもたのしかったです。 | This trip was a lot of fun. | Este viaje fue muy divertido. |
| 海 | 来年、海外で仕事をします。 | らいねん、かいがいでしごとをします。 | I'm going to work abroad next year. | El año que viene trabajaré en el extranjero. |
| 絵 | かべに、古い絵画がかかっています。 | かべに、ふるいかいががかかっています。 | There's an old painting hanging on the wall. | Hay un cuadro antiguo colgado en la pared. |
| 外 | 外国の友だちから、手紙が来ました。 | がいこくのともだちから、てがみがきました。 | I got a letter from a friend in another country. | Recibí una carta de un amigo de otro país. |
| 角 | この角度から、写真をとってください。 | このかくどから、しゃしんをとってください。 | Please take the photo from this angle. | Saca la foto desde este ángulo, por favor. |
| 楽 | この音楽を聞くと、元気になります。 | このおんがくをきくと、げんきになります。 | This music cheers me up. | Esta música me anima. |
| 活 | 休みの日に、ボランティア活動をします。 | やすみのひに、ボランティアかつどうをします。 | I do volunteer work on my days off. | En mis días libres hago voluntariado. |
| 間 | 人間は、水がないと生きられません。 | にんげんは、みずがないといきられません。 | People can't live without water. | El ser humano no puede vivir sin agua. |
| 丸 | 今夜の月は、真ん丸です。 | こんやのつきは、まんまるです。 | The moon is perfectly round tonight. | Esta noche la luna está completamente redonda. |
| 岩 | 学校で、岩石について習いました。 | がっこうで、がんせきについてならいました。 | We learned about rocks at school. | En la escuela aprendimos sobre las rocas. |
| 顔 | ボールが顔面に当たりました。 | ボールががんめんにあたりました。 | The ball hit me in the face. | La pelota me dio en la cara. |
| 帰 | 来月、帰国するつもりです。 | らいげつ、きこくするつもりです。 | I plan to go back to my country next month. | Pienso volver a mi país el mes que viene. |
| 汽 | 公園で、古い汽車に乗りました。 | こうえんで、ふるいきしゃにのりました。 | I rode an old steam train at the park. | Subí a un antiguo tren de vapor en el parque. |
| 記 | 今年は、クラブの書記をしています。 | ことしは、クラブのしょきをしています。 | I'm the club secretary this year. | Este año soy secretario del club. |
| 弓 | 学校で、弓の練習をしています。 | がっこうで、ゆみのれんしゅうをしています。 | I practice archery at school. | Practico tiro con arco en la escuela. |
| 牛 | スーパーで、牛肉が安かったです。 | スーパーで、ぎゅうにくがやすかったです。 | Beef was cheap at the supermarket. | La carne de res estaba barata en el supermercado. |
| 魚 | 子どもが金魚にえさをやっています。 | こどもがきんぎょにえさをやっています。 | My child is feeding the goldfish. | Mi hijo está dando de comer al pez dorado. |
| 京 | 姉は、大学に入る時に上京しました。 | あねは、だいがくにはいるときにじょうきょうしました。 | My older sister moved to Tokyo when she started university. | Mi hermana mayor se mudó a Tokio al entrar en la universidad. |
| 強 | 図書館で、三時間勉強しました。 | としょかんで、さんじかんべんきょうしました。 | I studied for three hours at the library. | Estudié tres horas en la biblioteca. |
| 教 | 教室では、日本語で話しましょう。 | きょうしつでは、にほんごではなしましょう。 | Let's speak Japanese in the classroom. | Hablemos en japonés en el aula. |
| 近 | 近代の日本の絵を見に行きました。 | きんだいのにほんのえをみにいきました。 | I went to see modern Japanese paintings. | Fui a ver pinturas japonesas modernas. |
| 兄 | 兄弟は何人いますか。 | きょうだいはなんにんいますか。 | How many brothers and sisters do you have? | ¿Cuántos hermanos tienes? |
| 形 | むすめに、かわいい人形を買いました。 | むすめに、かわいいにんぎょうをかいました。 | I bought my daughter a cute doll. | Le compré a mi hija una muñeca bonita. |
| 計 | 夏休みの計画を立てましょう。 | なつやすみのけいかくをたてましょう。 | Let's make plans for summer vacation. | Hagamos planes para las vacaciones de verano. |
| 元 | 子どもたちは、いつも元気です。 | こどもたちは、いつもげんきです。 | The children are always full of energy. | Los niños siempre están llenos de energía. |
| 原 | 大学で、原子力を勉強しています。 | だいがくで、げんしりょくをべんきょうしています。 | I'm studying nuclear energy at university. | Estudio energía nuclear en la universidad. |
| 言 | 手を上げてから、発言してください。 | てをあげてから、はつげんしてください。 | Please raise your hand before you speak. | Levanten la mano antes de hablar, por favor. |
| 古 | 古代の人は、何を食べていましたか。 | こだいのひとは、なにをたべていましたか。 | What did people eat in ancient times? | ¿Qué comía la gente en la antigüedad? |
| 戸 | この大学は、世界に門戸を開いています。 | このだいがくは、せかいにもんこをひらいています。 | This university opens its doors to the whole world. | Esta universidad abre sus puertas a todo el mundo. |
| 午 | 午前は晴れ、午後は雨でしょう。 | ごぜんははれ、ごごはあめでしょう。 | It will be sunny in the morning and rainy in the afternoon. | Por la mañana hará sol y por la tarde lloverá. |
| 後 | 午後から、友だちと買い物に行きます。 | ごごから、ともだちとかいものにいきます。 | I'm going shopping with a friend this afternoon. | Esta tarde voy de compras con un amigo. |
| 語 | 一時間目は、国語のじゅぎょうです。 | いちじかんめは、こくごのじゅぎょうです。 | First period is Japanese class. | La primera clase es la de lengua japonesa. |
| 交 | 外国の学生と交流しました。 | がいこくのがくせいとこうりゅうしました。 | I spent time with students from other countries. | Conviví con estudiantes de otros países. |
| 光 | 日光が強いので、ぼうしをかぶります。 | にっこうがつよいので、ぼうしをかぶります。 | The sun is strong, so I wear a hat. | El sol está fuerte, así que me pongo un sombrero. |
| 工 | 兄は、車の工場につとめています。 | あには、くるまのこうじょうにつとめています。 | My older brother works at a car factory. | Mi hermano mayor trabaja en una fábrica de coches. |
| 広 | 北海道で、広大な花畑を見ました。 | ほっかいどうで、こうだいなはなばたけをみました。 | I saw vast flower fields in Hokkaido. | Vi enormes campos de flores en Hokkaido. |
| 考 | よくねると、思考がはっきりします。 | よくねると、しこうがはっきりします。 | When I sleep well, I can think clearly. | Cuando duermo bien, pienso con claridad. |
| 高 | 高校の時、テニス部に入っていました。 | こうこうのとき、テニスぶにはいっていました。 | I was in the tennis club in high school. | En el instituto estaba en el club de tenis. |
| 合 | みんなで話して、やっと合意しました。 | みんなではなして、やっとごういしました。 | We all talked and finally reached an agreement. | Hablamos todos y por fin llegamos a un acuerdo. |
| 国 | いつか、外国に住みたいです。 | いつか、がいこくにすみたいです。 | I'd like to live in a foreign country someday. | Algún día quiero vivir en otro país. |
| 黒 | 先生が、黒板に地図をかきました。 | せんせいが、こくばんにちずをかきました。 | The teacher drew a map on the blackboard. | El profesor dibujó un mapa en la pizarra. |
| 今 | 今月の休みは、三日だけです。 | こんげつのやすみは、みっかだけです。 | I only have three days off this month. | Este mes solo tengo tres días libres. |
| 才 | あの子は、ピアノの天才です。 | あのこは、ピアノのてんさいです。 | That kid is a piano genius. | Ese niño es un genio del piano. |
| 細 | この箱は、竹の細工がきれいです。 | このはこは、たけのさいくがきれいです。 | The bamboo work on this box is beautiful. | El trabajo de bambú de esta caja es precioso. |
| 作 | この作品は、どうやって作りましたか。 | このさくひんは、どうやってつくりましたか。 | How did you make this piece? | ¿Cómo hiciste esta obra? |
| 算 | 旅行の予算は、五万円です。 | りょこうのよさんは、ごまんえんです。 | My budget for the trip is 50,000 yen. | Mi presupuesto para el viaje es de 50 000 yenes. |
| 姉 | あの姉妹は、顔がよくにています。 | あのしまいは、かおがよくにています。 | Those sisters look a lot alike. | Esas hermanas se parecen mucho. |
| 市 | 大きい都市は、電車がべんりです。 | おおきいとしは、でんしゃがべんりです。 | Trains are convenient in big cities. | En las ciudades grandes el tren es muy práctico. |
| 思 | 本を読むと、思考力がつきます。 | ほんをよむと、しこうりょくがつきます。 | Reading books builds your thinking skills. | Leer libros desarrolla la capacidad de pensar. |
| 止 | 台風で、花火が中止になりました。 | たいふうで、はなびがちゅうしになりました。 | The fireworks were canceled because of the typhoon. | Cancelaron los fuegos artificiales por el tifón. |
| 紙 | この用紙に、名前を書いてください。 | このようしに、なまえをかいてください。 | Please write your name on this form. | Escriba su nombre en este formulario, por favor. |
| 寺 | 京都で、古い寺院を見て回りました。 | きょうとで、ふるいじいんをみてまわりました。 | I went around looking at old temples in Kyoto. | Recorrí los templos antiguos de Kioto. |
| 時 | 昼休みは、一時までです。 | ひるやすみは、いちじまでです。 | Lunch break is until one o'clock. | El descanso del almuerzo es hasta la una. |
| 自 | この道は、自動車が通れません。 | このみちは、じどうしゃがとおれません。 | Cars can't use this road. | Los coches no pueden pasar por esta calle. |
| 室 | 水曜日に、りょうり教室に通っています。 | すいようびに、りょうりきょうしつにかよっています。 | I go to a cooking class on Wednesdays. | Los miércoles voy a clases de cocina. |
| 社 | 会社まで、電車で一時間かかります。 | かいしゃまで、でんしゃでいちじかんかかります。 | It takes an hour to get to work by train. | Tardo una hora en tren hasta la oficina. |
| 弱 | 病弱だった妹も、今は元気です。 | びょうじゃくだったいもうとも、いまはげんきです。 | My younger sister used to be sickly, but she's healthy now. | Mi hermana menor era enfermiza, pero ahora está sana. |
| 首 | 足首を回してから、走りましょう。 | あしくびをまわしてから、はしりましょう。 | Let's roll our ankles before we run. | Giremos los tobillos antes de correr. |
| 秋 | この公園は、春夏秋冬の花が見られます。 | このこうえんは、しゅんかしゅうとうのはながみられます。 | You can see flowers of every season in this park. | En este parque se ven flores en las cuatro estaciones. |
| 週 | 今週は、ずっと天気が悪いです。 | こんしゅうは、ずっとてんきがわるいです。 | The weather has been bad all week. | Toda esta semana ha hecho mal tiempo. |
| 春 | この歌は、青春の思い出です。 | このうたは、せいしゅんのおもいでです。 | This song brings back memories of my youth. | Esta canción es un recuerdo de mi juventud. |
| 少 | 公園で、少年たちが野球をしています。 | こうえんで、しょうねんたちがやきゅうをしています。 | Some boys are playing baseball in the park. | Unos chicos juegan al béisbol en el parque. |
| 色 | このおかしは、着色していません。 | このおかしは、ちゃくしょくしていません。 | These sweets have no added coloring. | Estos dulces no llevan colorantes. |
| 心 | 大学で、子どもの心理を学びました。 | だいがくで、こどものしんりをまなびました。 | I studied child psychology at university. | Estudié psicología infantil en la universidad. |
| 新 | 父は、朝ごはんの前に新聞を読みます。 | ちちは、あさごはんのまえにしんぶんをよみます。 | My father reads the newspaper before breakfast. | Mi padre lee el periódico antes de desayunar. |
| 親 | となりの人は、肉親のように親切です。 | となりのひとは、にくしんのようにしんせつです。 | My neighbor is as kind to me as family. | Mi vecino es tan amable como alguien de mi familia. |
| 図 | スマホの地図を見ながら歩きました。 | スマホのちずをみながらあるきました。 | I walked while looking at the map on my phone. | Caminé mirando el mapa en el móvil. |
| 数 | 今日は、多数のお客さんが来ました。 | きょうは、たすうのおきゃくさんがきました。 | A large number of customers came today. | Hoy vino una gran cantidad de clientes. |
| 星 | いつか、火星に行ってみたいです。 | いつか、かせいにいってみたいです。 | I'd like to go to Mars someday. | Algún día me gustaría ir a Marte. |
| 晴 | 運動会の日は、晴天でした。 | うんどうかいのひは、せいてんでした。 | We had clear skies on the day of the sports festival. | El día de la competición deportiva hizo un sol espléndido. |
| 声 | 音声を聞いて、答えを書いてください。 | おんせいをきいて、こたえをかいてください。 | Listen to the audio and write the answers. | Escuchen el audio y escriban las respuestas. |
| 西 | この町は、東西に長いです。 | このまちは、とうざいにながいです。 | This town is long from east to west. | Este pueblo es alargado de este a oeste. |
| 切 | 家族との時間を、大切にしています。 | かぞくとのじかんを、たいせつにしています。 | I value the time I spend with my family. | Valoro mucho el tiempo con mi familia. |
| 雪 | 積雪で、バスがおくれています。 | せきせつで、バスがおくれています。 | The buses are running late because of the snow. | Los autobuses van con retraso por la nieve. |
| 線 | 線路の近くで、遊ばないでください。 | せんろのちかくで、あそばないでください。 | Please don't play near the train tracks. | No jueguen cerca de las vías del tren. |
| 船 | 船長が、海の話をしてくれました。 | せんちょうが、うみのはなしをしてくれました。 | The captain told us stories about the sea. | El capitán nos contó historias del mar. |
| 前 | この店は、午前十時からです。 | このみせは、ごぜんじゅうじからです。 | This shop opens at 10 a.m. | Esta tienda abre a las diez de la mañana. |
| 組 | 大きな組織で仕事をしています。 | おおきなそしきでしごとをしています。 | I work for a large organization. | Trabajo en una organización grande. |
| 走 | バスの走行中は、立たないでください。 | バスのそうこうちゅうは、たたないでください。 | Please don't stand up while the bus is moving. | No se levante mientras el autobús esté en marcha. |
| 多 | 多少高くても、いい物を買います。 | たしょうたかくても、いいものをかいます。 | I buy good things even if they cost a little more. | Compro cosas buenas aunque sean un poco más caras. |
| 太 | 太陽がまぶしくて、目が開けられません。 | たいようがまぶしくて、めがあけられません。 | The sun is so bright that I can't open my eyes. | El sol brilla tanto que no puedo abrir los ojos. |
| 体 | 毎日走って、体力をつけます。 | まいにちはしって、たいりょくをつけます。 | I run every day to build up my strength. | Corro todos los días para tener más resistencia. |
| 台 | この家の土台は、石でできています。 | このいえのどだいは、いしでできています。 | The foundation of this house is made of stone. | Los cimientos de esta casa son de piedra. |
| 谷 | 秋に、美しい渓谷を歩きました。 | あきに、うつくしいけいこくをあるきました。 | In autumn, I walked through a beautiful valley. | En otoño caminé por un valle precioso. |
| 知 | スマホの通知を消しました。 | スマホのつうちをけしました。 | I turned off the notifications on my phone. | Desactivé las notificaciones del móvil. |
| 地 | 駅前の土地は、とても高いです。 | えきまえのとちは、とてもたかいです。 | Land in front of the station is very expensive. | El terreno frente a la estación es muy caro. |
| 茶 | この茶色のくつを見せてください。 | このちゃいろのくつをみせてください。 | Could you show me these brown shoes? | ¿Me enseña estos zapatos marrones, por favor? |
| 昼 | この町は、昼夜の気温がかなりちがいます。 | このまちは、ちゅうやのきおんがかなりちがいます。 | Day and night temperatures are quite different in this town. | En este pueblo la temperatura cambia mucho entre el día y la noche. |
| 朝 | ホテルの朝食は、七時からです。 | ホテルのちょうしょくは、しちじからです。 | Breakfast at the hotel starts at seven. | El desayuno del hotel empieza a las siete. |
| 長 | 長男は、今年大学生になりました。 | ちょうなんは、ことしだいがくせいになりました。 | My oldest son started university this year. | Mi hijo mayor entró en la universidad este año. |
| 直 | 出発の直前に、雨がやみました。 | しゅっぱつのちょくぜんに、あめがやみました。 | The rain stopped just before we left. | Dejó de llover justo antes de salir. |
| 通 | 銀行から、通知が来ました。 | ぎんこうから、つうちがきました。 | I got a notice from the bank. | Me llegó un aviso del banco. |
| 弟 | 兄弟で、同じ野球チームに入っています。 | きょうだいで、おなじやきゅうチームにはいっています。 | The brothers are on the same baseball team. | Los hermanos están en el mismo equipo de béisbol. |
| 点 | 今日は、会話に重点をおいて練習します。 | きょうは、かいわにじゅうてんをおいてれんしゅうします。 | Today we'll practice with a focus on conversation. | Hoy practicaremos sobre todo la conversación. |
| 電 | あとで電話してもいいですか。 | あとででんわしてもいいですか。 | Can I call you later? | ¿Puedo llamarte más tarde? |
| 冬 | 父は春夏秋冬、毎朝走っています。 | ちちはしゅんかしゅうとう、まいあさはしっています。 | My father runs every morning, all year round. | Mi padre corre todas las mañanas, en cualquier estación. |
| 刀 | この刀は、三百年前に作られました。 | このかたなは、さんびゃくねんまえにつくられました。 | This sword was made three hundred years ago. | Esta espada se hizo hace trescientos años. |
| 東 | 大きな川が、町を東西に分けています。 | おおきなかわが、まちをとうざいにわけています。 | A big river divides the town into east and west. | Un gran río divide la ciudad en este y oeste. |
| 当 | 水の問題を、当局が調べています。 | みずのもんだいを、とうきょくがしらべています。 | The authorities are looking into the water problem. | Las autoridades están investigando el problema del agua. |
| 答 | 先生との問答は、おもしろかったです。 | せんせいとのもんどうは、おもしろかったです。 | The questions and answers with the teacher were interesting. | Las preguntas y respuestas con el profesor fueron interesantes. |
| 頭 | 列の先頭で、一時間待ちました。 | れつのせんとうで、いちじかんまちました。 | I waited at the front of the line for an hour. | Esperé una hora al principio de la fila. |
| 同 | 二人は、同時に答えました。 | ふたりは、どうじにこたえました。 | The two of them answered at the same time. | Los dos contestaron al mismo tiempo. |
| 道 | 水道の水を、そのまま飲めますか。 | すいどうのみずを、そのままのめますか。 | Can you drink the tap water? | ¿Se puede beber el agua del grifo? |
| 内 | 今年の夏は、国内を旅行します。 | ことしのなつは、こくないをりょこうします。 | This summer I'm traveling within the country. | Este verano voy a viajar dentro del país. |
| 南 | 日本は、南北に長い国です。 | にほんは、なんぼくにながいくにです。 | Japan is a long country from north to south. | Japón es un país alargado de norte a sur. |
| 肉 | カレーに牛肉を入れます。 | カレーにぎゅうにくをいれます。 | I put beef in my curry. | Le pongo carne de res al curry. |
| 馬 | ぼくじょうで、白馬に乗りました。 | ぼくじょうで、はくばにのりました。 | I rode a white horse at the ranch. | Monté un caballo blanco en el rancho. |
| 麦 | 大麦を入れて、ごはんをたきます。 | おおむぎをいれて、ごはんをたきます。 | I cook my rice with barley in it. | Cocino el arroz con cebada. |
| 半 | えいがの後半は、ねてしまいました。 | えいがのこうはんは、ねてしまいました。 | I fell asleep in the second half of the movie. | Me quedé dormido en la segunda mitad de la película. |
| 番 | この店で一番安いくつはどれですか。 | このみせでいちばんやすいくつはどれですか。 | Which shoes are the cheapest in this store? | ¿Cuáles son los zapatos más baratos de esta tienda? |
| 父 | 父母に、旅行をプレゼントしました。 | ふぼに、りょこうをプレゼントしました。 | I gave my parents a trip as a present. | Les regalé un viaje a mis padres. |
| 風 | 台風が来るので、早く帰りましょう。 | たいふうがくるので、はやくかえりましょう。 | A typhoon is coming, so let's go home early. | Viene un tifón, así que volvamos pronto a casa. |
| 分 | どの分野の仕事をしていますか。 | どのぶんやのしごとをしていますか。 | What field do you work in? | ¿En qué campo trabajas? |
| 聞 | 旅行をして、見聞を広めたいです。 | りょこうをして、けんぶんをひろめたいです。 | I want to travel and see more of the world. | Quiero viajar y conocer más mundo. |
| 米 | テレビで、日米の野球を見ました。 | テレビで、にちべいのやきゅうをみました。 | I watched Japan and the U.S. play baseball on TV. | Vi en la tele un partido de béisbol entre Japón y Estados Unidos. |
| 歩 | 歩行者は、右がわを歩いてください。 | ほこうしゃは、みぎがわをあるいてください。 | Pedestrians, please walk on the right side. | Los peatones deben caminar por la derecha. |
| 母 | 父母に、毎週電話をしています。 | ふぼに、まいしゅうでんわをしています。 | I call my father and mother every week. | Llamo a mis padres todas las semanas. |
| 方 | もう一方の手で、持ってください。 | もういっぽうのてで、もってください。 | Please hold it with your other hand. | Sujételo con la otra mano, por favor. |
| 北 | 町を南北に走る電車に乗りました。 | まちをなんぼくにはしるでんしゃにのりました。 | I took a train that runs north and south through the town. | Tomé un tren que cruza la ciudad de norte a sur. |
| 妹 | 姉妹で、同じ服を買いました。 | しまいで、おなじふくをかいました。 | My sister and I bought the same clothes. | Mi hermana y yo compramos la misma ropa. |
| 毎 | 毎日、八時間ねるようにしています。 | まいにち、はちじかんねるようにしています。 | I try to sleep eight hours every day. | Intento dormir ocho horas todos los días. |
| 万 | 万一の時は、ここに電話してください。 | まんいちのときは、ここにでんわしてください。 | In an emergency, please call this number. | En caso de emergencia, llame a este número. |
| 明 | 古い文明の本を読んでいます。 | ふるいぶんめいのほんをよんでいます。 | I'm reading a book about an ancient civilization. | Estoy leyendo un libro sobre una civilización antigua. |
| 鳴 | 虫を見て、妹が悲鳴を上げました。 | むしをみて、いもうとがひめいをあげました。 | My younger sister screamed when she saw a bug. | Mi hermana menor gritó al ver un bicho. |
| 毛 | 羊毛のセーターは、とてもあたたかいです。 | ようもうのセーターは、とてもあたたかいです。 | Wool sweaters are very warm. | Los suéteres de lana abrigan mucho. |
| 門 | 今の部門は、仕事が楽しいです。 | いまのぶもんは、しごとがたのしいです。 | I enjoy the work in my current department. | Me gusta el trabajo en mi departamento actual. |
| 夜 | 旅行の前夜は、なかなかねむれません。 | りょこうのぜんやは、なかなかねむれません。 | I can hardly sleep the night before a trip. | La noche antes de un viaje me cuesta dormir. |
| 矢 | 矢が、まとの真ん中に当たりました。 | やが、まとのまんなかにあたりました。 | The arrow hit the center of the target. | La flecha dio en el centro del blanco. |
| 友 | 友人の家で、夕食を食べました。 | ゆうじんのいえで、ゆうしょくをたべました。 | I had dinner at a friend's house. | Cené en casa de un amigo. |
| 曜 | 土曜の夜は、友だちと出かけます。 | どようのよるは、ともだちとでかけます。 | I go out with my friends on Saturday nights. | Los sábados por la noche salgo con mis amigos. |
| 用 | このトイレは使用できません。 | このトイレはしようできません。 | This toilet cannot be used. | Este baño no se puede usar. |
| 来 | 来年、妹が高校生になります。 | らいねん、いもうとがこうこうせいになります。 | My younger sister will be in high school next year. | Mi hermana menor empezará el instituto el año que viene. |
| 理 | 父の代理で来ました。 | ちちのだいりできました。 | I'm here on behalf of my father. | Vengo en representación de mi padre. |
| 里 | 一里は、四キロぐらいです。 | いちりは、よんキロぐらいです。 | One ri is about four kilometers. | Un ri son unos cuatro kilómetros. |
| 話 | 母と電話で一時間話しました。 | ははとでんわでいちじかんはなしました。 | I talked with my mother on the phone for an hour. | Hablé una hora por teléfono con mi madre. |
| 悪 | この写真を悪用しないでください。 | このしゃしんをあくようしないでください。 | Please don't misuse this photo. | Por favor, no haga mal uso de esta foto. |
| 安 | 家族の声を聞いて、安心しました。 | かぞくのこえをきいて、あんしんしました。 | I felt relieved when I heard my family's voices. | Me tranquilicé al oír la voz de mi familia. |
| 暗 | この絵は、明暗がとてもきれいです。 | このえは、めいあんがとてもきれいです。 | The light and shade in this painting are beautiful. | Las luces y sombras de este cuadro son muy bonitas. |
| 委 | 今年は、図書委員になりました。 | ことしは、としょいいんになりました。 | I'm on the library committee this year. | Este año estoy en el comité de la biblioteca. |
| 意 | この言葉の意味を教えてください。 | このことばのいみをおしえてください。 | Please tell me what this word means. | Dígame qué significa esta palabra, por favor. |
| 医 | 兄は、大学で医学を学んでいます。 | あには、だいがくでいがくをまなんでいます。 | My older brother is studying medicine at university. | Mi hermano mayor estudia medicina en la universidad. |
| 育 | 子どもの教育に、お金がかかります。 | こどものきょういくに、おかねがかかります。 | Educating children costs money. | La educación de los hijos cuesta dinero. |
| 員 | 会員カードを見せてください。 | かいいんカードをみせてください。 | Please show me your membership card. | Enséñeme su tarjeta de socio, por favor. |
| 運 | 毎日少し運動したほうがいいです。 | まいにちすこしうんどうしたほうがいいです。 | You should get a little exercise every day. | Es mejor hacer un poco de ejercicio todos los días. |
| 泳 | 週に一回、水泳を習っています。 | しゅうにいっかい、すいえいをならっています。 | I take swimming lessons once a week. | Voy a clases de natación una vez por semana. |
| 駅 | 駅前のパン屋で、朝ごはんを買います。 | えきまえのパンやで、あさごはんをかいます。 | I buy breakfast at the bakery in front of the station. | Compro el desayuno en la panadería frente a la estación. |
| 央 | 部屋の中央に、テーブルをおきました。 | へやのちゅうおうに、テーブルをおきました。 | I put a table in the middle of the room. | Puse una mesa en el centro de la habitación. |
| 横 | おもちゃの車が、横転しました。 | おもちゃのくるまが、おうてんしました。 | The toy car tipped over onto its side. | El coche de juguete volcó. |
| 屋 | ビルの屋上で、昼ごはんを食べます。 | ビルのおくじょうで、ひるごはんをたべます。 | I eat lunch on the roof of the building. | Como en la azotea del edificio. |
| 温 | 今日の気温は、三十五度です。 | きょうのきおんは、さんじゅうごどです。 | It's 35 degrees today. | Hoy estamos a 35 grados. |
| 化 | チームを強化するために、練習します。 | チームをきょうかするために、れんしゅうします。 | We practice to make our team stronger. | Entrenamos para reforzar el equipo. |
| 荷 | 朝早く、野菜を出荷します。 | あさはやく、やさいをしゅっかします。 | We ship the vegetables early in the morning. | Enviamos las verduras por la mañana temprano. |
| 界 | 世界のいろいろな国に行きたいです。 | せかいのいろいろなくににいきたいです。 | I want to visit many countries around the world. | Quiero visitar muchos países del mundo. |
| 開 | 会社で、新しいアプリを開発しています。 | かいしゃで、あたらしいアプリをかいはつしています。 | We're developing a new app at work. | En la empresa estamos desarrollando una nueva aplicación. |
| 階 | くつの売り場は、二階です。 | くつのうりばは、にかいです。 | The shoe department is on the second floor. | La sección de zapatos está en el segundo piso. |
| 寒 | 北から、強い寒気が来ています。 | きたから、つよいかんきがきています。 | Very cold air is coming from the north. | Está llegando aire muy frío del norte. |
| 感 | 本を読んだ感想を聞かせてください。 | ほんをよんだかんそうをきかせてください。 | Please tell me what you thought of the book. | Cuéntame qué te pareció el libro. |
| 漢 | この漢字は、何と読みますか。 | このかんじは、なんとよみますか。 | How do you read this kanji? | ¿Cómo se lee este kanji? |
| 館 | 大使館で、ビザをもらいました。 | たいしかんで、ビザをもらいました。 | I got my visa at the embassy. | Me dieron el visado en la embajada. |
| 岸 | 朝、犬と海岸を歩きます。 | あさ、いぬとかいがんをあるきます。 | I walk along the beach with my dog in the morning. | Por la mañana camino por la playa con mi perro. |
| 期 | 今の時期は、魚がおいしいです。 | いまのじきは、さかながおいしいです。 | Fish is delicious at this time of year. | En esta época del año el pescado está muy rico. |
| 起 | この会の発起人は、わたしの父です。 | このかいのほっきにんは、わたしのちちです。 | My father is the one who started this group. | Mi padre es quien fundó este grupo. |
| 客 | 朝のバスは、乗客が多いです。 | あさのバスは、じょうきゃくがおおいです。 | There are a lot of passengers on the morning bus. | En el autobús de la mañana hay muchos pasajeros. |
| 宮 | 昔、宮中ではどんな服を着ていましたか。 | むかし、きゅうちゅうではどんなふくをきていましたか。 | What did people wear at the imperial court long ago? | ¿Qué ropa se usaba antiguamente en la corte imperial? |
| 急 | 急行に乗れば、早く着きます。 | きゅうこうにのれば、はやくつきます。 | If you take the express train, you'll get there sooner. | Si tomas el tren expreso, llegarás antes. |
| 球 | 月から見た地球は、青くてきれいです。 | つきからみたちきゅうは、あおくてきれいです。 | Seen from the Moon, the Earth is blue and beautiful. | Vista desde la Luna, la Tierra es azul y hermosa. |
| 究 | 兄は、星の研究をしています。 | あには、ほしのけんきゅうをしています。 | My older brother does research on stars. | Mi hermano mayor investiga las estrellas. |
| 級 | 一度、高級なホテルにとまりたいです。 | いちど、こうきゅうなホテルにとまりたいです。 | I'd like to stay at a luxury hotel once. | Me gustaría alojarme una vez en un hotel de lujo. |
| 去 | 台風が去るまで、家にいましょう。 | たいふうがさるまで、いえにいましょう。 | Let's stay home until the typhoon passes. | Quedémonos en casa hasta que pase el tifón. |
| 橋 | 電車が、長い鉄橋をわたります。 | でんしゃが、ながいてっきょうをわたります。 | The train crosses a long iron bridge. | El tren cruza un largo puente de hierro. |
| 業 | この作業は、一時間で終わります。 | このさぎょうは、いちじかんでおわります。 | This work will be done in an hour. | Este trabajo se termina en una hora. |
| 局 | くわしいことは、当局に聞いてください。 | くわしいことは、とうきょくにきいてください。 | Please ask the authorities for details. | Para más detalles, pregunte a las autoridades. |
| 曲 | 兄は、ギターで作曲をします。 | あには、ギターでさっきょくをします。 | My older brother composes music on the guitar. | Mi hermano mayor compone música con la guitarra. |
| 銀 | 銀行でお金を下ろしてから行きます。 | ぎんこうでおかねをおろしてからいきます。 | I'll go after I take out some money at the bank. | Iré después de sacar dinero del banco. |
| 区 | この区画には、車を止められません。 | このくかくには、くるまをとめられません。 | You can't park in this section. | No se puede aparcar en esta zona. |
| 苦 | 父が苦心して作ったいすです。 | ちちがくしんしてつくったいすです。 | This is a chair my father worked hard to make. | Es una silla que mi padre hizo con mucho esfuerzo. |
| 具 | 体の具合はどうですか。 | からだのぐあいはどうですか。 | How are you feeling? | ¿Cómo te encuentras? |
| 君 | この話の君主は、動物と話せます。 | このはなしのくんしゅは、どうぶつとはなせます。 | The monarch in this story can talk to animals. | El monarca de este cuento puede hablar con los animales. |
| 係 | となりの人とは、いい関係です。 | となりのひととは、いいかんけいです。 | I have a good relationship with my neighbor. | Tengo una buena relación con mi vecino. |
| 決 | 旅行の日が、決定しました。 | りょこうのひが、けっていしました。 | The date of the trip has been decided. | Ya está decidida la fecha del viaje. |
| 血 | 出血は、もう止まりました。 | しゅっけつは、もうとまりました。 | The bleeding has already stopped. | Ya dejó de sangrar. |
| 研 | 大学で、動物の研究をしたいです。 | だいがくで、どうぶつのけんきゅうをしたいです。 | I want to do research on animals at university. | Quiero investigar sobre animales en la universidad. |
| 県 | 県立の図書館で、本をかりました。 | けんりつのとしょかんで、ほんをかりました。 | I borrowed a book from the prefectural library. | Saqué un libro de la biblioteca de la prefectura. |
| 庫 | 大切な物は、金庫に入れてあります。 | たいせつなものは、きんこにいれてあります。 | I keep my important things in a safe. | Guardo las cosas importantes en una caja fuerte. |
| 湖 | この県には、湖沼が多いです。 | このけんには、こしょうがおおいです。 | There are many lakes and marshes in this prefecture. | En esta prefectura hay muchos lagos y pantanos. |
| 向 | 駅は、どちらの方向ですか。 | えきは、どちらのほうこうですか。 | Which way is the station? | ¿En qué dirección está la estación? |
| 幸 | 家族といる時が、一番幸福です。 | かぞくといるときが、いちばんこうふくです。 | I'm happiest when I'm with my family. | Cuando más feliz soy es cuando estoy con mi familia. |
| 港 | 空港まで、タクシーで行きました。 | くうこうまで、タクシーでいきました。 | I went to the airport by taxi. | Fui al aeropuerto en taxi. |
| 号 | 電話番号を教えてもらえますか。 | でんわばんごうをおしえてもらえますか。 | Could you tell me your phone number? | ¿Me puedes dar tu número de teléfono? |
| 根 | パズルには、根気がいります。 | パズルには、こんきがいります。 | Puzzles take patience. | Los rompecabezas requieren paciencia. |
| 祭 | 祭日は、病院が休みです。 | さいじつは、びょういんがやすみです。 | The hospital is closed on national holidays. | El hospital cierra los días festivos. |
| 坂 | 坂道が多くて、足がつかれました。 | さかみちがおおくて、あしがつかれました。 | There were so many hills that my legs got tired. | Había tantas cuestas que se me cansaron las piernas. |
| 皿 | この皿は、電子レンジで使えますか。 | このさらは、でんしレンジでつかえますか。 | Can I use this plate in the microwave? | ¿Puedo usar este plato en el microondas? |
| 仕 | 仕事が終わったら、電話します。 | しごとがおわったら、でんわします。 | I'll call you when I finish work. | Te llamo cuando salga del trabajo. |
| 使 | ここでは、スマホを使用しないでください。 | ここでは、スマホをしようしないでください。 | Please don't use your phone here. | No use el móvil aquí, por favor. |
| 始 | コンサートの開始は、六時です。 | コンサートのかいしは、ろくじです。 | The concert starts at six. | El concierto empieza a las seis. |
| 指 | 時間を指定して、荷物を送りました。 | じかんをしていして、にもつをおくりました。 | I sent the package with a set delivery time. | Envié el paquete con una hora de entrega fija. |
| 死 | 死ぬほどおなかがすきました。 | しぬほどおなかがすきました。 | I'm starving. | Me muero de hambre. |
| 詩 | この詩人は、花の詩を多く書きました。 | このしじんは、はなのしをおおくかきました。 | This poet wrote many poems about flowers. | Este poeta escribió muchos poemas sobre flores. |
| 歯 | 年に二回、歯科に行きます。 | ねんににかい、しかにいきます。 | I go to the dentist twice a year. | Voy al dentista dos veces al año. |
| 事 | 家の前で、道路の工事をしています。 | いえのまえで、どうろのこうじをしています。 | They're doing road work in front of my house. | Están haciendo obras en la calle delante de mi casa. |
| 持 | 持病があるので、毎日薬を飲みます。 | じびょうがあるので、まいにちくすりをのみます。 | I have a chronic condition, so I take medicine every day. | Tengo una enfermedad crónica y tomo medicina todos los días. |
| 次 | 次回のじゅぎょうは、水曜日です。 | じかいのじゅぎょうは、すいようびです。 | The next class is on Wednesday. | La próxima clase es el miércoles. |
| 式 | 公式サイトで、チケットを買いました。 | こうしきサイトで、チケットをかいました。 | I bought the tickets on the official website. | Compré las entradas en la página oficial. |
| 実 | この話は、全部事実です。 | このはなしは、ぜんぶじじつです。 | Everything in this story is true. | Todo lo que cuenta esta historia es verdad. |
| 写 | すみません、写真をとってもらえますか。 | すみません、しゃしんをとってもらえますか。 | Excuse me, could you take a photo for me? | Disculpe, ¿me puede sacar una foto? |
| 者 | 業者に、エアコンを直してもらいました。 | ぎょうしゃに、エアコンをなおしてもらいました。 | I had a repair company fix my air conditioner. | Una empresa me arregló el aire acondicionado. |
| 主 | 毎朝、自主練習をしています。 | まいあさ、じしゅれんしゅうをしています。 | I practice on my own every morning. | Entreno por mi cuenta todas las mañanas. |
| 取 | テレビの人が、店を取材に来ました。 | テレビのひとが、みせをしゅざいにきました。 | A TV crew came to do a story on our shop. | Vino un equipo de televisión a hacer un reportaje de la tienda. |
| 守 | このチームは、守備が強いです。 | このチームは、しゅびがつよいです。 | This team has a strong defense. | Este equipo tiene una buena defensa. |
| 酒 | 父は、洋酒を集めています。 | ちちは、ようしゅをあつめています。 | My father collects Western liquor. | Mi padre colecciona licores occidentales. |
| 受 | きのう、大きい仕事を受注しました。 | きのう、おおきいしごとをじゅちゅうしました。 | We got a big order yesterday. | Ayer nos encargaron un trabajo grande. |
| 州 | 九州で、おいしいラーメンを食べました。 | きゅうしゅうで、おいしいラーメンをたべました。 | I ate delicious ramen in Kyushu. | Comí un ramen muy rico en Kyushu. |
| 拾 | みんなが話して、収拾がつきません。 | みんながはなして、しゅうしゅうがつきません。 | Everyone is talking, and it's out of control. | Todos hablan a la vez y no hay manera de poner orden. |
| 終 | 先生は、終始にこにこしていました。 | せんせいは、しゅうしにこにこしていました。 | The teacher was smiling the whole time. | El profesor estuvo sonriendo de principio a fin. |
| 習 | アプリで、日本語を学習しています。 | アプリで、にほんごをがくしゅうしています。 | I'm learning Japanese with an app. | Estoy aprendiendo japonés con una aplicación. |
| 集 | 月曜日の朝に、集会をします。 | げつようびのあさに、しゅうかいをします。 | We have a meeting on Monday mornings. | Los lunes por la mañana tenemos una reunión. |
| 重 | 今日は、重大なお知らせがあります。 | きょうは、じゅうだいなおしらせがあります。 | I have some very important news today. | Hoy tengo una noticia muy importante. |
| 宿 | 夏休みに、テニスの合宿をします。 | なつやすみに、テニスのがっしゅくをします。 | We're having a tennis training camp during summer vacation. | En las vacaciones de verano haremos un campamento de tenis. |
| 所 | 会う場所を、メールで教えてください。 | あうばしょを、メールでおしえてください。 | Please text me where we're meeting. | Mándame un mensaje con el lugar donde quedamos. |
| 暑 | 夏は、避暑に山へ行きます。 | なつは、ひしょにやまへいきます。 | In summer, I go to the mountains to escape the heat. | En verano voy a la montaña para escapar del calor. |
| 助 | 大学で、先生の助手をしています。 | だいがくで、せんせいのじょしゅをしています。 | I work as a professor's assistant at a university. | Trabajo como ayudante de un profesor en la universidad. |
| 勝 | わたしのチームが、決勝に進みました。 | わたしのチームが、けっしょうにすすみました。 | My team made it to the final. | Mi equipo pasó a la final. |
| 商 | この商品は、まだありますか。 | このしょうひんは、まだありますか。 | Do you still have this item? | ¿Todavía tienen este producto? |
| 昭 | 母は、昭和の歌をよく聞きます。 | ははは、しょうわのうたをよくききます。 | My mother often listens to songs from the Shōwa era. | Mi madre escucha mucho las canciones de la era Shōwa. |
| 消 | 古い友だちの消息を聞きました。 | ふるいともだちのしょうそくをききました。 | I heard news of an old friend. | Tuve noticias de un viejo amigo. |
| 章 | 短い文章を、日本語で書きます。 | みじかいぶんしょうを、にほんごでかきます。 | I write short texts in Japanese. | Escribo textos cortos en japonés. |
| 乗 | 駅の前に、乗用車が止まっています。 | えきのまえに、じょうようしゃがとまっています。 | There's a car parked in front of the station. | Hay un coche parado delante de la estación. |
| 植 | 毎朝、植物に水をやります。 | まいあさ、しょくぶつにみずをやります。 | I water the plants every morning. | Riego las plantas todas las mañanas. |
| 深 | 深夜に、ラーメンが食べたくなりました。 | しんやに、ラーメンがたべたくなりました。 | I got a craving for ramen late at night. | A altas horas de la noche me entraron ganas de comer ramen. |
| 申 | 委員会が、市に答申を出しました。 | いいんかいが、しにとうしんをだしました。 | The committee submitted its report to the city. | El comité presentó su informe a la ciudad. |
| 真 | 旅行の写真を、母に送りました。 | りょこうのしゃしんを、ははにおくりました。 | I sent my mother the photos from my trip. | Le envié a mi madre las fotos del viaje. |
| 神 | 神社の近くのカフェで休みました。 | じんじゃのちかくのカフェでやすみました。 | I took a break at a café near the shrine. | Descansé en una cafetería cerca del santuario. |
| 身 | ご出身はどちらですか。 | ごしゅっしんはどちらですか。 | Where are you from? | ¿De dónde es usted? |
| 進 | 日本のラーメン屋が、海外に進出しました。 | にほんのラーメンやが、かいがいにしんしゅつしました。 | A Japanese ramen shop expanded overseas. | Una tienda japonesa de ramen abrió en el extranjero. |
| 世 | これは、世界で一番長い川です。 | これは、せかいでいちばんながいかわです。 | This is the longest river in the world. | Este es el río más largo del mundo. |
| 整 | いすの高さを調整しました。 | いすのたかさをちょうせいしました。 | I adjusted the height of the chair. | Ajusté la altura de la silla. |
| 昔 | おばあちゃんが、昔話をしてくれました。 | おばあちゃんが、むかしばなしをしてくれました。 | My grandma told me an old folk tale. | Mi abuela me contó un cuento antiguo. |
| 全 | クラス全体で、歌を歌いました。 | クラスぜんたいで、うたをうたいました。 | The whole class sang a song. | Toda la clase cantó una canción. |
| 想 | 予想より、人が多かったです。 | よそうより、ひとがおおかったです。 | There were more people than I expected. | Había más gente de la que esperaba. |
| 相 | 仕事のことを、父に相談しました。 | しごとのことを、ちちにそうだんしました。 | I asked my father for advice about work. | Le pedí consejo a mi padre sobre el trabajo. |
| 送 | 運送の仕事は、朝が早いです。 | うんそうのしごとは、あさがはやいです。 | Delivery work starts early in the morning. | El trabajo de transporte empieza muy temprano. |
| 息 | 昔の先生の消息を知りたいです。 | むかしのせんせいのしょうそくをしりたいです。 | I'd like to know how my old teacher is doing. | Me gustaría saber qué es de mi antiguo profesor. |
| 速 | この町は、急速に大きくなりました。 | このまちは、きゅうそくにおおきくなりました。 | This town grew rapidly. | Esta ciudad creció rápidamente. |
| 他 | 一方は山で、他方は海です。 | いっぽうはやまで、たほうはうみです。 | On one side are mountains, and on the other is the sea. | A un lado están las montañas y al otro, el mar. |
| 打 | 今の問題を、話し合いで打開したいです。 | いまのもんだいを、はなしあいでだかいしたいです。 | I want to get past this problem by talking it over. | Quiero superar este problema hablando. |
| 対 | わたしは、その考えに反対です。 | わたしは、そのかんがえにはんたいです。 | I'm against that idea. | Estoy en contra de esa idea. |
| 待 | あしたのコンサートに期待しています。 | あしたのコンサートにきたいしています。 | I have high hopes for tomorrow's concert. | Espero mucho del concierto de mañana. |
| 代 | 学生時代に、よくこの店に来ました。 | がくせいじだいに、よくこのみせにきました。 | I came to this place a lot in my student days. | Venía mucho a este local en mi época de estudiante. |
| 第 | 次第にあたたかくなってきました。 | しだいにあたたかくなってきました。 | It's gradually getting warmer. | Poco a poco empieza a hacer más calor. |
| 題 | このテストの問題は、やさしかったです。 | このテストのもんだいは、やさしかったです。 | The questions on this test were easy. | Las preguntas de este examen eran fáciles. |
| 炭 | 昔の汽車は、石炭で走りました。 | むかしのきしゃは、せきたんではしりました。 | Old trains used to run on coal. | Los trenes de antes funcionaban con carbón. |
| 短 | 夏に、短期のアルバイトをします。 | なつに、たんきのアルバイトをします。 | I'm going to do a short-term part-time job this summer. | En verano haré un trabajo temporal. |
| 談 | 二つの会社の社長が、会談しました。 | ふたつのかいしゃのしゃちょうが、かいだんしました。 | The presidents of the two companies held talks. | Los presidentes de las dos empresas se reunieron. |
| 着 | 先着五十人に、花をプレゼントします。 | せんちゃくごじゅうにんに、はなをプレゼントします。 | The first 50 people to arrive will get free flowers. | Regalamos flores a las primeras 50 personas que lleguen. |
| 柱 | 鳥が、電柱の上に止まっています。 | とりが、でんちゅうのうえにとまっています。 | A bird is sitting on top of the utility pole. | Hay un pájaro posado en lo alto del poste de la luz. |
| 注 | みなさん、黒板に注目してください。 | みなさん、こくばんにちゅうもくしてください。 | Everyone, please look at the blackboard. | Todos, miren la pizarra, por favor. |
| 丁 | 図書館は、三丁目にあります。 | としょかんは、さんちょうめにあります。 | The library is in the 3-chome area. | La biblioteca está en la zona 3-chome. |
| 帳 | 予定を、手帳に書いておきます。 | よていを、てちょうにかいておきます。 | I write my plans down in my planner. | Apunto mis planes en la agenda. |
| 調 | パソコンの調子が悪いです。 | パソコンのちょうしがわるいです。 | My computer isn't working well. | Mi ordenador no funciona bien. |
| 追 | 町から、ごみを追放しましょう。 | まちから、ごみをついほうしましょう。 | Let's get rid of litter in our town. | Eliminemos la basura de nuestra ciudad. |
| 定 | バスは、予定より早く着きました。 | バスは、よていよりはやくつきました。 | The bus arrived earlier than scheduled. | El autobús llegó antes de lo previsto. |
| 庭 | 母のカレーは、家庭の味です。 | ははのカレーは、かていのあじです。 | My mother's curry has the taste of home. | El curry de mi madre tiene sabor a hogar. |
| 笛 | 港で、船の汽笛が聞こえました。 | みなとで、ふねのきてきがきこえました。 | I heard a ship's whistle at the harbor. | En el puerto se oyó la sirena de un barco. |
| 鉄 | 弟は、鉄道の写真をとっています。 | おとうとは、てつどうのしゃしんをとっています。 | My younger brother takes photos of trains. | Mi hermano menor saca fotos de trenes. |
| 転 | 夜の運転は、少しこわいです。 | よるのうんてんは、すこしこわいです。 | Driving at night is a little scary. | Conducir de noche da un poco de miedo. |
| 登 | すきな歌手が、テレビに登場しました。 | すきなかしゅが、テレビにとうじょうしました。 | A singer I like appeared on TV. | Un cantante que me gusta salió en la tele. |
| 都 | 夏は、都市のほうがいなかより暑いです。 | なつは、としのほうがいなかよりあついです。 | In summer, cities are hotter than the countryside. | En verano hace más calor en la ciudad que en el campo. |
| 度 | 今度、いっしょに食事をしませんか。 | こんど、いっしょにしょくじをしませんか。 | Would you like to have a meal together sometime? | ¿Comemos juntos un día de estos? |
| 島 | 台風が、日本列島に近づいています。 | たいふうが、にほんれっとうにちかづいています。 | A typhoon is approaching the Japanese islands. | Un tifón se acerca al archipiélago japonés. |
| 投 | 母は、新聞によく投書します。 | ははは、しんぶんによくとうしょします。 | My mother often writes letters to the newspaper. | Mi madre escribe a menudo cartas al periódico. |
| 湯 | 寒い日は、銭湯に行きたくなります。 | さむいひは、せんとうにいきたくなります。 | On cold days, I feel like going to the public bath. | Los días fríos me dan ganas de ir a los baños públicos. |
| 等 | 妹は、高等学校に通っています。 | いもうとは、こうとうがっこうにかよっています。 | My younger sister goes to high school. | Mi hermana menor va al instituto. |
| 豆 | とうふは、大豆から作ります。 | とうふは、だいずからつくります。 | Tofu is made from soybeans. | El tofu se hace con soja. |
| 童 | ねる前に、童話を読んであげます。 | ねるまえに、どうわをよんであげます。 | I read my child a fairy tale before bed. | Le leo un cuento a mi hijo antes de dormir. |
| 農 | いなかで、農業を始めたいです。 | いなかで、のうぎょうをはじめたいです。 | I want to start farming in the countryside. | Quiero empezar a cultivar la tierra en el campo. |
| 波 | ここは、スマホの電波が悪いです。 | ここは、スマホのでんぱがわるいです。 | The phone signal is bad here. | Aquí hay mala cobertura de móvil. |
| 配 | 一人で行けるから、心配しないでください。 | ひとりでいけるから、しんぱいしないでください。 | I can go by myself, so please don't worry. | Puedo ir solo, así que no se preocupe. |
| 倍 | お客さんが、去年の倍になりました。 | おきゃくさんが、きょねんのばいになりました。 | We have twice as many customers as last year. | Tenemos el doble de clientes que el año pasado. |
| 箱 | 父が、木で本箱を作ってくれました。 | ちちが、きでほんばこをつくってくれました。 | My father made me a wooden bookcase. | Mi padre me hizo una estantería de madera. |
| 畑 | おじいちゃんは、毎朝田畑に出ます。 | おじいちゃんは、まいあさたはたにでます。 | My grandpa goes out to the fields every morning. | Mi abuelo sale al campo todas las mañanas. |
| 発 | 妹は、クラスでよく発言します。 | いもうとは、クラスでよくはつげんします。 | My younger sister often speaks up in class. | Mi hermana menor participa mucho en clase. |
| 反 | 母は、わたしの一人旅に反対しました。 | ははは、わたしのひとりたびにはんたいしました。 | My mother was against me traveling alone. | Mi madre se opuso a que viajara solo. |
| 板 | じゅぎょうの後で、黒板を消します。 | じゅぎょうのあとで、こくばんをけします。 | I erase the blackboard after class. | Borro la pizarra después de clase. |
| 悲 | おばけやしきで、悲鳴を上げました。 | おばけやしきで、ひめいをあげました。 | I screamed in the haunted house. | Grité en la casa del terror. |
| 皮 | 兄は、よく皮肉を言います。 | あには、よくひにくをいいます。 | My older brother often makes sarcastic remarks. | Mi hermano mayor hace muchos comentarios irónicos. |
| 美 | 母は、わかいころ、とても美人でした。 | ははは、わかいころ、とてもびじんでした。 | My mother was very beautiful when she was young. | Mi madre era muy guapa de joven. |
| 鼻 | 鼻がつまって、耳鼻科に行きました。 | はながつまって、じびかにいきました。 | My nose was stuffed up, so I went to an ENT doctor. | Tenía la nariz tapada y fui al otorrino. |
| 筆 | 筆者が言いたいことは、何ですか。 | ひっしゃがいいたいことは、なんですか。 | What is the writer trying to say? | ¿Qué quiere decir el autor? |
| 氷 | 船から、大きな氷山が見えました。 | ふねから、おおきなひょうざんがみえました。 | I could see a huge iceberg from the ship. | Desde el barco se veía un iceberg enorme. |
| 表 | クラスの代表で、あいさつをしました。 | クラスのだいひょうで、あいさつをしました。 | I gave a short speech on behalf of my class. | Dije unas palabras en representación de mi clase. |
| 秒 | 新年の秒読みを、みんなでしました。 | しんねんのびょうよみを、みんなでしました。 | We all did the New Year's countdown together. | Hicimos todos juntos la cuenta atrás de Año Nuevo. |
| 品 | 子どもの作品を、かべにはりました。 | こどものさくひんを、かべにはりました。 | I put my child's artwork up on the wall. | Colgué en la pared el trabajo de mi hijo. |
| 負 | どちらが速いか、勝負しましょう。 | どちらがはやいか、しょうぶしましょう。 | Let's see who's faster. | A ver quién es más rápido. |
| 部 | 仕事の一部を、家でしています。 | しごとのいちぶを、いえでしています。 | I do part of my work at home. | Hago una parte de mi trabajo en casa. |
| 服 | デパートで、新しい洋服を買いました。 | デパートで、あたらしいようふくをかいました。 | I bought some new clothes at the department store. | Compré ropa nueva en los grandes almacenes. |
| 福 | ねこといると、幸福な気持ちになります。 | ねこといると、こうふくなきもちになります。 | Being with my cat makes me feel happy. | Estar con mi gato me hace feliz. |
| 物 | この本には、おもしろい人物が出てきます。 | このほんには、おもしろいじんぶつがでてきます。 | There are some interesting characters in this book. | En este libro salen personajes interesantes. |
| 平 | この村は、とても平和です。 | このむらは、とてもへいわです。 | This village is very peaceful. | Este pueblo es muy tranquilo. |
| 返 | メールの返事が、まだ来ません。 | メールのへんじが、まだきません。 | I still haven't gotten a reply to my email. | Todavía no me han respondido al correo. |
| 勉 | テレビを消して、勉強を始めます。 | テレビをけして、べんきょうをはじめます。 | I turn off the TV and start studying. | Apago la tele y me pongo a estudiar. |
| 放 | 駅の放送が、よく聞こえません。 | えきのほうそうが、よくきこえません。 | I can't hear the station announcement well. | No se oye bien el aviso de la estación. |
| 味 | スペイン語で、どういう意味ですか。 | スペインごで、どういういみですか。 | What does it mean in Spanish? | ¿Qué significa en español? |
| 命 | 子どもを守るのが、親の使命です。 | こどもをまもるのが、おやのしめいです。 | A parent's mission is to protect their children. | La misión de los padres es proteger a sus hijos. |
| 面 | 一番すきな場面は、どこですか。 | いちばんすきなばめんは、どこですか。 | What's your favorite scene? | ¿Cuál es tu escena favorita? |
| 問 | 問題が一つ、できませんでした。 | もんだいがひとつ、できませんでした。 | There was one question I couldn't answer. | Hubo una pregunta que no pude responder. |
| 役 | 友だちが、げきの主役になりました。 | ともだちが、げきのしゅやくになりました。 | My friend got the leading role in the play. | A mi amigo le dieron el papel principal en la obra. |
| 油 | 石油が高くなって、こまっています。 | せきゆがたかくなって、こまっています。 | Oil has gotten expensive, and it's a problem for us. | El petróleo ha subido y es un problema para nosotros. |
| 有 | この町は、おいしい魚で有名です。 | このまちは、おいしいさかなでゆうめいです。 | This town is famous for its delicious fish. | Este pueblo es famoso por su buen pescado. |
| 由 | この町の名前の由来を知っていますか。 | このまちのなまえのゆらいをしっていますか。 | Do you know where this town's name comes from? | ¿Sabes de dónde viene el nombre de este pueblo? |
| 予 | 日曜日は、何か予定がありますか。 | にちようびは、なにかよていがありますか。 | Do you have any plans for Sunday? | ¿Tienes algún plan para el domingo? |
| 様 | 今年も、去年と同様に暑いです。 | ことしも、きょねんとどうようにあついです。 | This year is just as hot as last year. | Este año hace tanto calor como el año pasado. |
| 洋 | 東洋の音楽にきょうみがあります。 | とうようのおんがくにきょうみがあります。 | I'm interested in music from the East. | Me interesa la música oriental. |
| 羊 | この羊毛のコートは、少し重いです。 | このようもうのコートは、すこしおもいです。 | This wool coat is a little heavy. | Este abrigo de lana pesa un poco. |
| 葉 | 秋に、紅葉を見に行きました。 | あきに、こうようをみにいきました。 | I went to see the autumn leaves. | En otoño fui a ver las hojas rojas de los árboles. |
| 陽 | 太陽が出て、あたたかくなりました。 | たいようがでて、あたたかくなりました。 | The sun came out and it got warm. | Salió el sol y empezó a hacer calor. |
| 落 | 山の集落で、おいしいそばを食べました。 | やまのしゅうらくで、おいしいそばをたべました。 | I ate delicious soba in a mountain village. | Comí unos fideos soba muy ricos en una aldea de montaña. |
| 流 | スポーツで、となりの学校と交流します。 | スポーツで、となりのがっこうとこうりゅうします。 | We get to know the neighboring school through sports. | Convivimos con la escuela vecina a través del deporte. |
| 旅 | 夏休みに、一人で旅行をしました。 | なつやすみに、ひとりでりょこうをしました。 | I took a trip by myself during summer vacation. | En las vacaciones de verano hice un viaje solo. |
| 両 | 両親は、いなかに住んでいます。 | りょうしんは、いなかにすんでいます。 | My parents live in the countryside. | Mis padres viven en el campo. |
| 緑 | 朝は、いつも緑茶を飲みます。 | あさは、いつもりょくちゃをのみます。 | I always drink green tea in the morning. | Por la mañana siempre bebo té verde. |
| 礼 | お礼に、おかしを送りました。 | おれいに、おかしをおくりました。 | I sent some sweets to say thank you. | Envié unos dulces para dar las gracias. |
| 列 | ラーメン屋の前に、行列ができています。 | ラーメンやのまえに、ぎょうれつができています。 | There's a line of people in front of the ramen shop. | Hay una fila de gente delante de la tienda de ramen. |
| 練 | ピアノの練習を、毎日しています。 | ピアノのれんしゅうを、まいにちしています。 | I practice the piano every day. | Practico el piano todos los días. |
| 路 | 道路がこんでいて、おくれました。 | どうろがこんでいて、おくれました。 | The roads were crowded, so I was late. | Había mucho tráfico y llegué tarde. |
| 和 | 家でゆっくりして、平和な一日でした。 | いえでゆっくりして、へいわないちにちでした。 | I relaxed at home and had a peaceful day. | Descansé en casa y pasé un día tranquilo. |

## もとからある例文(29 字)

もとからある例文は変えない、という決まりなので、気になったところも直していない。

- 院 病院は何時からですか。: 読みが違う: 何時 なんじ / SudachiPy いつ
- 店 この店は夜九時までです。: 読みが違う: 九時 くじ / SudachiPy きゅうじ
- 族 家族は四人です。: 読みが違う: 四人 よにん / SudachiPy よんにん
- 遊 友だちが家に遊びに来ます。: 読みが違う: 家 うち / SudachiPy いえ

| 字 | 文 | 読み | English | Español |
|---|---|---|---|---|
| 行 | 病院に行きます。 | びょういんにいきます。 | I go to the hospital. | Voy al hospital. |
| 行 | 店の前に行列があります。 | みせのまえにぎょうれつがあります。 | There is a line in front of the shop. | Hay una fila delante de la tienda. |
| 食 | 薬は食後に飲みます。 | くすりはしょくごにのみます。 | I take the medicine after meals. | Tomo la medicina después de comer. |
| 食 | 家で野菜を食べます。 | いえでやさいをたべます。 | I eat vegetables at home. | Como verduras en casa. |
| 飲 | 薬を飲みます。 | くすりをのみます。 | I take medicine. | Tomo la medicina. |
| 飲 | 水を飲みます。 | みずをのみます。 | I drink water. | Bebo agua. |
| 買 | スーパーで牛乳を買います。 | スーパーでぎゅうにゅうをかいます。 | I buy milk at the supermarket. | Compro leche en el supermercado. |
| 買 | 薬局で薬を買いました。 | やっきょくでくすりをかいました。 | I bought medicine at the pharmacy. | Compré medicina en la farmacia. |
| 読 | 薬の説明を読みます。 | くすりのせつめいをよみます。 | I read the instructions for the medicine. | Leo las instrucciones de la medicina. |
| 読 | 駅で地図を読みます。 | えきでちずをよみます。 | I read the map at the station. | Leo el mapa en la estación. |
| 書 | 受付で名前を書きます。 | うけつけでなまえをかきます。 | I write my name at the reception desk. | Escribo mi nombre en la recepción. |
| 書 | 薬の袋に名前が書いてあります。 | くすりのふくろになまえがかいてあります。 | The name is written on the medicine bag. | El nombre está escrito en la bolsa de la medicina. |
| 入 | 店に入ります。 | みせにはいります。 | I go into the shop. | Entro en la tienda. |
| 入 | 袋に野菜を入れます。 | ふくろにやさいをいれます。 | I put the vegetables in the bag. | Meto las verduras en la bolsa. |
| 出 | 病院を出て、薬局に行きます。 | びょういんをでて、やっきょくにいきます。 | I leave the hospital and go to the pharmacy. | Salgo del hospital y voy a la farmacia. |
| 出 | 受付で保険証を出します。 | うけつけでほけんしょうをだします。 | I hand in my health insurance card at the reception desk. | Entrego mi tarjeta del seguro médico en la recepción. |
| 売 | この店は野菜を売っています。 | このみせはやさいをうっています。 | This shop sells vegetables. | Esta tienda vende verduras. |
| 売 | 病院の売店で水を買います。 | びょういんのばいてんでみずをかいます。 | I buy water at the hospital kiosk. | Compro agua en el quiosco del hospital. |
| 住 | 駅の近くに住んでいます。 | えきのちかくにすんでいます。 | I live near the station. | Vivo cerca de la estación. |
| 住 | 病院で住所を書きます。 | びょういんでじゅうしょをかきます。 | I write my address at the hospital. | Escribo mi dirección en el hospital. |
| 病 | 病院で薬をもらいます。 | びょういんでくすりをもらいます。 | I get medicine at the hospital. | Recibo medicina en el hospital. |
| 病 | 病気で学校を休みます。 | びょうきでがっこうをやすみます。 | I miss school because I am sick. | Falto a la escuela porque estoy enfermo. |
| 院 | 病院は何時からですか。 | びょういんはなんじからですか。 | What time does the hospital open? | ¿A qué hora abre el hospital? |
| 院 | 父は来週まで入院します。 | ちちはらいしゅうまでにゅういんします。 | My father will be in the hospital until next week. | Mi padre estará en el hospital hasta la próxima semana. |
| 薬 | 薬局で薬をもらいます。 | やっきょくでくすりをもらいます。 | I get my medicine at the pharmacy. | Recibo mi medicina en la farmacia. |
| 薬 | この薬は一日三回飲みます。 | このくすりはいちにちさんかいのみます。 | I take this medicine three times a day. | Tomo esta medicina tres veces al día. |
| 店 | 店員さんに聞きます。 | てんいんさんにききます。 | I ask the shop clerk. | Le pregunto al dependiente. |
| 店 | この店は夜九時までです。 | このみせはよるくじまでです。 | This shop is open until 9 p.m. | Esta tienda abre hasta las nueve de la noche. |
| 家 | 家に帰って休みます。 | いえにかえってやすみます。 | I go home and rest. | Vuelvo a casa y descanso. |
| 家 | 家族で買い物に行きます。 | かぞくでかいものにいきます。 | I go shopping with my family. | Voy de compras con mi familia. |
| 族 | 家族は四人です。 | かぞくはよにんです。 | There are four people in my family. | Somos cuatro en mi familia. |
| 族 | 家族が病院に来ました。 | かぞくがびょういんにきました。 | My family came to the hospital. | Mi familia vino al hospital. |
| 学 | 子どもを学校に送ります。 | こどもをがっこうにおくります。 | I take my child to school. | Llevo a mi hijo a la escuela. |
| 学 | 日本語を学んでいます。 | にほんごをまなんでいます。 | I am learning Japanese. | Estoy aprendiendo japonés. |
| 校 | 学校から電話がありました。 | がっこうからでんわがありました。 | I got a call from the school. | Me llamaron de la escuela. |
| 校 | 学校の前に店があります。 | がっこうのまえにみせがあります。 | There is a shop in front of the school. | Hay una tienda delante de la escuela. |
| 野 | スーパーで野菜を買います。 | スーパーでやさいをかいます。 | I buy vegetables at the supermarket. | Compro verduras en el supermercado. |
| 野 | 毎日野菜を食べましょう。 | まいにちやさいをたべましょう。 | Let's eat vegetables every day. | Comamos verduras todos los días. |
| 菜 | この店の野菜は安いです。 | このみせのやさいはやすいです。 | The vegetables at this shop are cheap. | Las verduras de esta tienda son baratas. |
| 菜 | 野菜を小さく切ります。 | やさいをちいさくきります。 | I cut the vegetables into small pieces. | Corto las verduras en trozos pequeños. |
| 場 | 薬の売り場はどこですか。 | くすりのうりばはどこですか。 | Where is the medicine section? | ¿Dónde está la sección de medicamentos? |
| 場 | 病院の駐車場は広いです。 | びょういんのちゅうしゃじょうはひろいです。 | The hospital parking lot is big. | El estacionamiento del hospital es grande. |
| 動 | エレベーターが動きません。 | エレベーターがうごきません。 | The elevator is not working. | El ascensor no funciona. |
| 動 | 毎朝、体を動かします。 | まいあさ、からだをうごかします。 | I move my body every morning. | Muevo el cuerpo todas las mañanas. |
| 公 | 公園まで歩きます。 | こうえんまであるきます。 | I walk to the park. | Voy caminando hasta el parque. |
| 公 | 公民館で日本語を勉強します。 | こうみんかんでにほんごをべんきょうします。 | I study Japanese at the community center. | Estudio japonés en el centro comunitario. |
| 園 | 子どもは幼稚園に行っています。 | こどもはようちえんにいっています。 | My child goes to kindergarten. | Mi hijo va al jardín de infancia. |
| 園 | 家族で動物園に行きます。 | かぞくでどうぶつえんにいきます。 | I go to the zoo with my family. | Voy al zoológico con mi familia. |
| 鳥 | 公園に鳥がたくさんいます。 | こうえんにとりがたくさんいます。 | There are many birds in the park. | Hay muchos pájaros en el parque. |
| 鳥 | 店で焼き鳥を買います。 | みせでやきとりをかいます。 | I buy yakitori at the shop. | Compro yakitori en la tienda. |
| 遊 | 子どもが公園で遊んでいます。 | こどもがこうえんであそんでいます。 | Children are playing in the park. | Los niños están jugando en el parque. |
| 遊 | 友だちが家に遊びに来ます。 | ともだちがうちにあそびにきます。 | A friend is coming over to my house. | Un amigo viene a visitarme a casa. |
| 池 | 公園に大きい池があります。 | こうえんにおおきいいけがあります。 | There is a big pond in the park. | Hay un estanque grande en el parque. |
| 池 | 店で電池を買います。 | みせででんちをかいます。 | I buy batteries at the shop. | Compro pilas en la tienda. |
| 産 | 姉は病院で赤ちゃんを産みました。 | あねはびょういんであかちゃんをうみました。 | My older sister had a baby at the hospital. | Mi hermana mayor tuvo un bebé en el hospital. |
| 産 | この野菜は国産です。 | このやさいはこくさんです。 | These vegetables were grown in Japan. | Estas verduras se cultivaron en Japón. |
| 軽 | この荷物は軽いです。 | このにもつはかるいです。 | This package is light. | Este paquete es ligero. |
| 軽 | 昼は軽い食事にします。 | ひるはかるいしょくじにします。 | I'll have a light meal for lunch. | Al mediodía voy a comer algo ligero. |
