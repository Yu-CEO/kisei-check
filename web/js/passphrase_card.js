/**
 * passphrase_card.js：家族の合言葉カード（A4 1枚・切り取り線つき）を組み立てて、印刷の画面を開く。
 * 合言葉の欄は空欄のまま印刷し、手で書く。画面に合言葉を打つ欄は無く、送らない・保存しない。
 * 主な関数：buildCardSheet・mountPrintSheet・openPrint
 * 使うファイル：app.js・tests/（見た目は css/print.css）
 */
(function (root) {
  "use strict";
  var isNode = typeof module !== "undefined" && module.exports;
  var Dom = isNode ? require("./dom_helper.js") : root.KiseiDom;
  var Items = isNode ? require("./check_items.js") : root.KiseiItems;

  /**
   * カードの裏（相談先）の面を作る。
   * @returns {Object} 要素
   */
  function buildBackFace() {
    var card = Items.CARD;
    var tels = Items.HELP.map(function (help) {
      return Dom.el("p", { className: "tel" }, [help.name + " ", Dom.el("b", { text: help.tel })]);
    });
    var parts = [Dom.el("h3", { text: card.backTitle })]
      .concat(tels)
      .concat([
        Dom.el("p", { text: card.urgent }),
        Dom.el("p", { text: card.secret }),
        Dom.el("small", { text: card.small })
      ]);
    return Dom.el("div", { className: "face" }, parts);
  }

  /**
   * カードの表（合言葉の欄）の面を作る。欄は空のまま。
   * @returns {Object} 要素
   */
  function buildFrontFace() {
    var card = Items.CARD;
    return Dom.el("div", { className: "face" }, [
      Dom.el("h3", { text: card.frontTitle }),
      Dom.el("div", { className: "word-line" }),
      Dom.el("p", { className: "strong", text: card.rule })
    ]);
  }

  /**
   * 印刷する紙（A4 1枚）を作る。切り取る範囲の中に表と裏を横に並べ、真ん中を山折りにする。
   * @returns {Object} 要素（class="sheet"）
   */
  function buildCardSheet() {
    var card = Items.CARD;
    return Dom.el("div", { className: "sheet" }, [
      Dom.el("div", { className: "sheet-guide", text: card.guide }),
      Dom.el("div", { className: "cutout" }, [
        Dom.el("span", { className: "cut-label", text: card.cutLabel }),
        buildFrontFace(),
        Dom.el("div", { className: "fold" }, [Dom.el("span", { className: "fold-label", text: card.foldLabel })]),
        buildBackFace()
      ])
    ]);
  }

  /**
   * 印刷用の置き場に、紙を1回だけ作って入れる。画面では見えず、印刷のときだけ出る（print.css）。
   * @param {Object} container 置き場の要素（#print-root）
   */
  function mountPrintSheet(container) {
    Dom.clear(container);
    container.appendChild(buildCardSheet());
  }

  /**
   * 印刷の画面を開く。アプリの中のブラウザなどで開けないときは false を返す。
   * @param {Object} win window（テストでは代わりのものを渡す）
   * @returns {boolean} 開けたら true
   */
  function openPrint(win) {
    if (!win || typeof win.print !== "function") { return false; }
    try {
      win.print();
      return true;
    } catch (error) {
      return false;
    }
  }

  var api = { buildCardSheet: buildCardSheet, mountPrintSheet: mountPrintSheet, openPrint: openPrint };
  if (isNode) { module.exports = api; }
  else { root.KiseiCard = api; }
})(typeof window !== "undefined" ? window : globalThis);
