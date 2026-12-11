/**
 * ending_view.js：おわりの画面（集計・あとでの一覧・カード印刷・相談先・ご注意・感想の導線）。
 * 主な関数：buildEndingView
 * 使うファイル：app.js・tests/
 */
(function (root) {
  "use strict";
  var isNode = typeof module !== "undefined" && module.exports;
  var Dom = isNode ? require("./dom_helper.js") : root.KiseiDom;
  var Items = isNode ? require("./check_items.js") : root.KiseiItems;
  var Ui = isNode ? require("./ui_text.js") : root.KiseiUi;
  var Flow = isNode ? require("./check_flow.js") : root.KiseiFlow;
  var Start = isNode ? require("./start_view.js") : root.KiseiStartView;

  /**
   * 3つの数（できた・もう なっていた・あとで）を作る。
   * @param {Object} summary 集計（done・already・later）
   * @returns {Object} 要素
   */
  function buildTally(summary) {
    var endingText = Ui.ending;
    /**
     * 数の1マスを作る。
     * @param {string} kind マスの色の class（t-done など）
     * @param {number} count 数
     * @param {string} label 下に出す名前（できた など）
     * @returns {Object} 要素
     */
    function cell(kind, count, label) {
      return Dom.el("div", { className: kind, attrs: { role: "listitem" } }, [
        Dom.el("b", { text: String(count) }),
        Dom.el("span", { text: label })
      ]);
    }
    return Dom.el("div", { className: "tally", attrs: { role: "list" } }, [
      cell("t-done", summary.done, endingText.tallyDone),
      cell("t-already", summary.already, endingText.tallyAlready),
      cell("t-later", summary.later, endingText.tallyLater)
    ]);
  }

  /**
   * あとでの項目の一覧を作る（無いときは「ありません」）。
   * @param {Object} summary 集計（laterItems を読む）
   * @returns {Object} 要素
   */
  function buildLaterSection(summary) {
    var endingText = Ui.ending;
    var body;
    if (summary.laterItems.length === 0) {
      body = [Dom.el("p", { className: "empty", text: endingText.laterEmpty })];
    } else {
      var rows = summary.laterItems.map(function (item) {
        var shortLine = Dom.el("span", { className: "why-short", text: item.short });
        var titleAndShort = Dom.el("span", {}, [item.title, shortLine]);
        return Dom.el("li", {}, [titleAndShort]);
      });
      body = [Dom.el("p", { className: "sub", text: endingText.laterHint }), Dom.el("ul", { className: "later-list" }, rows)];
    }
    return Dom.el("div", { className: "section" }, [Dom.el("h2", { className: "mark", text: endingText.laterHeading })].concat(body));
  }

  /**
   * カード印刷のところ（ボタン・プリンターが無いときの案内・開けなかったときの案内）を作る。
   * @param {boolean} printBlocked 印刷が開けなかったら true
   * @param {Function} onPrint 印刷ボタンが押されたときの処理
   * @returns {Object} 要素
   */
  function buildCardSection(printBlocked, onPrint) {
    var endingText = Ui.ending;
    var parts = [
      Dom.el("h2", { className: "mark", text: endingText.cardHeading }),
      Dom.el("p", { text: endingText.cardText }),
      Dom.el("button", { className: "btn primary", text: endingText.printButton, attrs: { type: "button" }, on: { click: onPrint } }),
      Dom.el("p", { className: "print-help", text: endingText.printHelp }),
      Dom.el("p", { className: "print-help", text: endingText.printHelp2 })
    ];
    if (printBlocked) {
      parts.push(Dom.el("div", { className: "alert", attrs: { role: "alert" } }, [
        Dom.el("b", { text: endingText.printBlockedTitle }), Dom.el("br"), endingText.printBlockedBody
      ]));
    }
    return Dom.el("div", { className: "section" }, parts);
  }

  /**
   * 相談先（電話番号と、出典へのリンク）を作る。
   * @returns {Object} 要素
   */
  function buildHelpSection() {
    var rows = Items.HELP.map(function (help) {
      var source = Items.SOURCES[help.source];
      return Dom.el("li", {}, [
        Dom.el("span", { text: help.name }), Dom.el("br"),
        Dom.el("b", { text: help.tel }), Dom.el("br"),
        Dom.el("span", { className: "sub", text: help.note }), Dom.el("br"),
        Dom.el("span", { className: "sub", text: Ui.check.sourceLabel }, [
          Dom.el("a", { text: source.name, attrs: { href: source.url, target: "_blank", rel: "noopener noreferrer" } })
        ])
      ]);
    });
    return Dom.el("div", { className: "section box white" }, [
      Dom.el("h2", { className: "mark", text: Ui.ending.helpHeading }),
      Dom.el("ul", { className: "help-tel" }, rows)
    ]);
  }

  /**
   * おわりの画面を作る。
   * @param {Object} flow 状態
   * @param {Array} items 項目のデータ
   * @param {{onBack:Function, onPrint:Function, printBlocked:boolean}} options 押されたときの処理と、印刷が開けなかったか
   * @returns {Object} 要素
   */
  function buildEndingView(flow, items, options) {
    var endingText = Ui.ending;
    var summary = Flow.summarize(flow, items);
    return Dom.el("section", { className: "screen" }, [
      Dom.el("div", { className: "topbar" }, [
        Dom.el("button", { className: "back", text: Ui.check.back, attrs: { type: "button" }, on: { click: options.onBack } }),
        Dom.el("div", { className: "count", text: endingText.progress })
      ]),
      Dom.el("h1", { className: "ending-title", text: endingText.heading, attrs: { tabindex: "-1" } }),
      Dom.el("p", { className: "tight-gap", text: endingText.intro }),
      buildTally(summary),
      buildLaterSection(summary),
      buildCardSection(options.printBlocked, options.onPrint),
      buildHelpSection(),
      Dom.el("div", { className: "section box" }, [
        Dom.el("h2", { text: endingText.cautionsHeading }),
        Start.buildCautionList()
      ]),
      Dom.el("div", { className: "section" }, [
        Dom.el("p", { className: "sub", text: endingText.contactLead }),
        Dom.el("a", {
          className: "btn link", text: endingText.contactButton,
          attrs: { href: Items.CONTACT_URL, target: "_blank", rel: "noopener noreferrer" }
        })
      ])
    ]);
  }

  var api = { buildEndingView: buildEndingView };
  if (isNode) { module.exports = api; }
  else { root.KiseiEndingView = api; }
})(typeof window !== "undefined" ? window : globalThis);
