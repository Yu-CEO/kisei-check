/**
 * check_items.js：チェック項目・出典・相談先・注意書き・カードの文（データだけ。処理は書かない）。
 * 文は安全の確認を終えたものをそのまま写している。文を変えるときは、このファイルだけを直す。
 * 主なデータ：TITLE・SOURCES・ITEMS・HELP・CAUTIONS・CARD・CONTACT_URL・DEFAULT_ANSWER_LABELS・RULE_TEXT
 * 使うファイル：check_flow.js・device_pick.js・check_view.js・ending_view.js・passphrase_card.js・start_view.js・tests/
 */
(function (root) {
  "use strict";

  /** ページの題名 */
  var TITLE = "帰省で15分 親のスマホ いっしょにチェック";

  /** 家族の合言葉の「決まりの1行」。画面とカードで同じ文を使うので1か所に置く */
  var RULE_TEXT = "お金の話が出たら、一度切って、いつもの番号にかけ直す。";

  /** 感想・お礼の送り先（ポータルのお問い合わせ）。答え・機種・合言葉をURLに入れないので、後ろに何も付けない */
  var CONTACT_URL = "https://yu-ceo.github.io/contact.html";

  /** 出典（公的機関のページだけ）。各項目は sources に、ここの名前（キー）を並べて使う */
  var SOURCES = {
    npaCall: {
      name: "警察庁（オレオレ詐欺の手口と対策）",
      url: "https://www.npa.go.jp/bureau/safetylife/sos47/case/oreore/"
    },
    npaPhish: {
      name: "警察庁（フィッシング対策）",
      url: "https://www.npa.go.jp/bureau/cyber/countermeasures/phishing.html"
    },
    npaSupport: {
      name: "警察庁（サポート名目の詐欺の対策）",
      url: "https://www.npa.go.jp/bureau/safetylife/sos47/case/support/"
    },
    npaSos47: {
      name: "警察庁（特殊詐欺対策ページ SOS47）",
      url: "https://www.npa.go.jp/bureau/safetylife/sos47/"
    },
    caa188: {
      name: "消費者庁（消費者ホットライン）",
      url: "https://www.caa.go.jp/policies/policy/local_cooperation/local_consumer_administration/hotline/"
    }
  };

  /** 答えのボタンの文字（通常の項目）。順番は「できた・もう なっていた・あとで」 */
  var DEFAULT_ANSWER_LABELS = ["できた", "もう なっていた", "見つからない・あとで"];

  /**
   * チェック項目（7つ）。kind が "setting" は設定を見る項目、"word" は合言葉の画面。
   * ios・android は機種ごとの案内。short は「あとでの一覧」に出す短い一言。
   */
  var ITEMS = [
    {
      id: "call",
      kind: "setting",
      title: "知らない番号からの電話",
      why: "家族や警察などを名のる電話が、知らない番号や非通知、「＋」から始まる外国の番号からかかってくることがあります。知らない番号には出ず、用件は留守番電話に残してもらうと、あとで落ち着いて確かめられます。",
      ios: "「設定」の「電話」（「設定」→「アプリ」の中にあることもあります）のあたりに、連絡先にない番号の着信を鳴らさない項目があることがあります。鳴らさなくすると病院などからの電話も鳴らなくなるので、留守番電話が使えるかもいっしょに見ます。使うのに申し込みが要るときは「あとで」にします。",
      android: "「電話」アプリのメニュー（右上の「︙」など）→「設定」のあたりに、迷惑電話や非通知の着信を止める項目があることがあります。留守番電話が使えるかもいっしょに見ます。使うのに申し込みが要るときは「あとで」にします。",
      short: "知らない番号には出ず、留守番電話に残してもらう",
      sources: ["npaCall"]
    },
    {
      id: "sms",
      kind: "setting",
      title: "知らない相手からのメッセージ（SMS）",
      why: "宅配の不在のお知らせや、料金・カードのお知らせに見せかけたメッセージが届くことがあります。メッセージの中のリンクは押さない、と2人で決めておきます。確かめたいときは、いつも使っている公式のアプリやブックマークから開きます。",
      ios: "「設定」の「メッセージ」（「設定」→「アプリ」の中にあることもあります）のあたりに、知らない差出人のメッセージを分ける項目があることがあります。",
      android: "メッセージのアプリの「設定」のあたりに、迷惑メッセージを分けたり知らせたりする項目があることがあります。",
      short: "メッセージのリンクは押さない",
      sources: ["npaPhish"]
    },
    {
      id: "notice",
      kind: "setting",
      title: "見覚えのない通知",
      why: "ネットを見ているときに、「ウイルスに感染しました」のような、ウソの知らせが出ることがあります。あわてて押したり、出てきた番号に電話したりせず、画面を閉じます。見覚えのない通知は止めてかまいません。",
      ios: "「設定」→「通知」のあたりで、見覚えのないアプリやサイトの通知を切ります。",
      android: "「設定」→「通知」、またはネットを見るアプリ（ブラウザ）の設定の「サイトの通知」のあたりで、見覚えのない通知を止めます。",
      short: "ウソの警告は閉じる・見覚えのない通知を止める",
      sources: ["npaSupport"]
    },
    {
      id: "app",
      kind: "setting",
      title: "アプリの入れ方",
      why: "メッセージのリンクや電話で言われて入れたアプリが、だまされるきっかけになることがあります。",
      ios: "アプリは、最初から入っている「App Store」からだけ入れる、と2人で決めます。電話やメッセージで入れるように言われたアプリは、入れる前に家族に聞きます。",
      android: "アプリは、最初から入っている「Play ストア」などのストアからだけ入れる、と2人で決めます。電話やメッセージで入れるように言われたアプリは、入れる前に家族に聞きます。",
      short: "アプリは最初から入っているストアからだけ",
      sources: ["npaPhish"]
    },
    {
      id: "update",
      kind: "setting",
      title: "スマホの更新",
      why: "本体の更新には、だまそうとする人に悪用されやすい弱いところを直す中身が入っていることがあります。時間がかかりそうなら「あとで」でかまいません。電池が少ないときや、Wi-Fi が無いときも「あとで」にします。",
      ios: "「設定」→「一般」→「ソフトウェアアップデート」のあたりで、更新があるか見ます。",
      android: "「設定」の「システム」や「ソフトウェア更新」のあたりで、更新があるか見ます。機種によって場所が違います。",
      short: "更新があるか見る（時間のあるときに）",
      sources: ["npaPhish"]
    },
    {
      id: "family",
      kind: "setting",
      title: "家族の連絡先",
      why: "家族を名のる電話で「番号が変わった」と言われても、一度切って、登録してあるいつもの番号へかけ直して確かめるために使います。",
      ios: "「電話」→「連絡先」で、家族の番号が名前つきで入っているか見ます。",
      android: "「電話」または「連絡先」アプリで、家族の番号が名前つきで入っているか見ます。",
      short: "家族の番号を名前つきで入れる",
      sources: ["npaCall"]
    },
    {
      id: "word",
      kind: "word",
      title: "家族の合言葉",
      lead: "「声が変わった」「番号が変わった」と家族を名のる電話が、本当に家族か確かめるために、家族だけが知っている合言葉を決めておきます。",
      rule: RULE_TEXT,
      tipsHeading: "決め方のコツ",
      tips: [
        "家族だけが知っている、思い出の言葉にする",
        "名前・誕生日・ペットの名前など、SNS に出ているものは使わない",
        "人や SNS には言わない。スマホにも書かない"
      ],
      handwriteNote: "合言葉は、この画面には打ち込みません。最後に出る紙のカードに、手で書きます。今決まらなければ「あとで」でかまいません。",
      sourceNote: "「お金の話が出たら一度切って、家族にかけ直して確かめる」は警察庁の案内です。合言葉は、その確かめを助ける家族の工夫です。",
      short: "家族だけの合言葉を決めて、カードに手で書く",
      answerLabels: ["決めた", "もう 決めてある", "あとで 決める"],
      sources: ["npaCall"]
    }
  ];

  /** 困ったときの相談先（画面とカードで使う）。source は SOURCES のキー */
  var HELP = [
    {
      name: "消費者ホットライン",
      tel: "188",
      note: "お金や契約の困りごと。近くの消費生活センターなどを案内してくれます。相談は無料（通話料はかかります）。年末年始は休みのことがあります。",
      source: "caa188"
    },
    {
      name: "警察相談専用電話",
      tel: "#9110",
      note: "急がない相談（詐欺かもしれない、など）。事件・事故で急ぐときは 110番。",
      source: "npaSos47"
    }
  ];

  /** 注意書き（はじめとおわりの画面に出す） */
  var CAUTIONS = [
    "だまされにくくするための確認です。これだけで安心、ではありません。",
    "機種や版によって画面が違います。見つからなければ飛ばしてください。",
    "入力・選んだものはどこにも送らず、保存もしません。",
    "困ったときは、消費者ホットライン188や、警察相談専用電話 #9110 へ。事件・事故で急ぐときは110番へ。",
    "お金や法律の助言はしません。"
  ];

  /** 合言葉カード（印刷）の文。表＝合言葉の欄、裏＝相談先 */
  var CARD = {
    guide: "点線で切り取り、真ん中で山折りにしてください。合言葉は、ペンで手で書きます。",
    cutLabel: "きりとり線",
    foldLabel: "山折り",
    frontTitle: "家族の合言葉",
    rule: RULE_TEXT,
    backTitle: "困ったときの相談先",
    urgent: "急ぐときは 110番",
    secret: "合言葉は、家族以外に言わない。",
    small: "だまされにくくするための確認です。これだけで安心、ではありません。"
  };

  var api = {
    TITLE: TITLE,
    RULE_TEXT: RULE_TEXT,
    CONTACT_URL: CONTACT_URL,
    SOURCES: SOURCES,
    DEFAULT_ANSWER_LABELS: DEFAULT_ANSWER_LABELS,
    ITEMS: ITEMS,
    HELP: HELP,
    CAUTIONS: CAUTIONS,
    CARD: CARD
  };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  else { root.KiseiItems = api; }
})(typeof window !== "undefined" ? window : globalThis);
