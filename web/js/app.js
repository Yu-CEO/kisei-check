/**
 * app.js：入口。画面の流れ（はじめ→チェック→おわり）をつなぐだけ。細かい処理は各ファイルに任せる。
 * 状態（答え・機種）はこの中の変数だけに持つ。ページを開き直すと消える。どこにも送らず、保存もしない。
 * 使うファイル：index.html から読み込まれる（check_flow.js・各 view・passphrase_card.js を使う）
 */
(function (root) {
  "use strict";
  var Dom = root.KiseiDom;
  var Items = root.KiseiItems;
  var Flow = root.KiseiFlow;
  var Card = root.KiseiCard;

  var appRoot = document.getElementById("app");
  var printRoot = document.getElementById("print-root");
  var flow = Flow.createFlow(Items.ITEMS.length);
  var printBlocked = false;  // 印刷の画面が開けなかったとき true にして、案内を出す

  /** 今の状態に合う画面を作り直す。画面が変わったときだけ上に戻し、見出しへ移す（読み上げ用）。 */
  function render(isNewScreen) {
    var view;
    if (flow.screen === "start") {
      view = root.KiseiStartView.buildStartView(flow, { onPickDevice: pickDevice, onBegin: begin });
    } else if (flow.screen === "check") {
      view = root.KiseiCheckView.buildCheckView(flow, Items.ITEMS, { onAnswer: answer, onBack: back, onPickDevice: pickDevice });
    } else {
      view = root.KiseiEndingView.buildEndingView(flow, Items.ITEMS, { onBack: back, onPrint: print, printBlocked: printBlocked });
    }
    Dom.clear(appRoot);
    appRoot.appendChild(view);
    if (isNewScreen) {
      var heading = appRoot.querySelector("h1");
      if (heading) { heading.focus({ preventScroll: true }); }
      root.scrollTo(0, 0);
    }
  }

  /**
   * 機種を変えて、今の画面を描き直す（画面の位置は動かさない）。
   * @param {string} device ios・android・unknown のどれか
   */
  function pickDevice(device) { Flow.setDevice(flow, device); render(false); }
  /** 1つ目の項目から始めて、チェックの画面を出す。 */
  function begin() { Flow.begin(flow); render(true); }
  /**
   * 今の項目の答えを記録して、次の画面（最後ならおわり）を出す。
   * @param {string} name done・already・later のどれか
   */
  function answer(name) { Flow.answer(flow, name); render(true); }
  /** ひとつ前の画面へ戻る（答えは残るので選び直せる）。 */
  function back() { Flow.goBack(flow); render(true); }
  /** 印刷の画面を開く。開けなければ、案内を出すために描き直す。 */
  function print() {
    printBlocked = !Card.openPrint(root);
    if (printBlocked) { render(false); }
  }

  Card.mountPrintSheet(printRoot);
  render(true);
})(window);
