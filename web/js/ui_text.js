/**
 * ui_text.js：画面のボタン・見出し・案内の文字（データだけ。処理は書かない）。
 * 項目の文は check_items.js、ここは「画面の部品」の文字。時計・残り時間・急がせる文は置かない。
 * JavaScript が動かないときの表示は、動かないときも出す必要があるため index.html に直接書いている。
 * 使うファイル：start_view.js・device_pick.js・check_view.js・ending_view.js・tests/
 */
(function (root) {
  "use strict";

  var UI = {
    start: {
      kicker: "帰省のときに、親子でいっしょに",
      lead: "親の横で、一緒に押してください（約15分）",
      intro: ["1つの画面で、1つのことだけ見ます。", "見つからないものは、飛ばしてかまいません。"],
      deviceQuestion: "親のスマホは、どちらですか",
      deviceHint: "「わからない」を選ぶと、両方の案内が出ます。あとからでも変えられます。",
      begin: "はじめる",
      cautionHeading: "はじめる前に"
    },
    device: {
      groupLabel: "機種",
      ios: "iPhone",
      android: "Android",
      unknownBig: "わからない",
      unknownSmall: "両方"
    },
    check: {
      back: "戻る",
      lastKicker: "最後の項目",
      whyLabel: "なぜ：",
      howtoHeading: "やること",
      deviceLabel: "案内の機種",
      skipOk: "見つからなければ、飛ばしてかまいません。「見つからない・あとで」を押してください。",
      sourceLabel: "出典：",
      answerGroup: "答え",
      marks: { done: "済", already: "元から", later: "あと" },
      chosen: "（前に選んだ答え）",
      prevSkippedPre: "前の「",
      prevSkippedPost: "」は「あとで」に入れました。最後にまとめて出ます。",
      prevAnswerPre: "前に「",
      prevAnswerPost: "」を選んでいます。選び直せます。",
      answerNames: { done: "できた", already: "もう なっていた", later: "あとで" },
      countLabelPre: "項目中",
      countLabelPost: "項目め"
    },
    ending: {
      progress: "おわり",
      heading: "おつかれさまでした",
      intro: "2人で見た結果です。この画面を閉じると消えます。",
      tallyDone: "できた",
      tallyAlready: "もう なっていた",
      tallyLater: "あとで",
      laterHeading: "あとでの項目",
      laterHint: "次に会うときや電話のときに、いっしょに見てください。",
      laterEmpty: "あとでの項目はありません。",
      cardHeading: "合言葉カード",
      cardText: "空欄のカードを印刷して、合言葉は手で書きます。切り取って、半分に折ると名刺の大きさです。",
      printButton: "合言葉カードを印刷",
      printHelp: "プリンターが無いときは、白い紙に「家族の合言葉」と「お金の話が出たら、一度切って、いつもの番号にかけ直す」を手で書いても使えます。",
      printHelp2: "印刷の画面が開かないときは、ブラウザで開き直してから、もう一度押してください。",
      printBlockedTitle: "この画面からは印刷が開けませんでした。",
      printBlockedBody: "アプリの中でページを開いていると、印刷できないことがあります。右上のメニューから「ブラウザで開く」を選んで、もう一度押してください。",
      helpHeading: "困ったときの相談先",
      cautionsHeading: "ご注意",
      contactLead: "使ってみた感想やお礼があれば、聞かせてください。",
      contactButton: "感想・お礼を送る"
    }
  };

  if (typeof module !== "undefined" && module.exports) { module.exports = UI; }
  else { root.KiseiUi = UI; }
})(typeof window !== "undefined" ? window : globalThis);
