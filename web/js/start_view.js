/**
 * start_view.js：はじめの画面（題名・ひとこと・機種の選択・はじめる・注意書き）。
 * 主な関数：buildCautionList・buildStartView
 * 使うファイル：app.js・ending_view.js（注意書きの部品）・tests/
 */
(function (root) {
  "use strict";
  var isNode = typeof module !== "undefined" && module.exports;
  var Dom = isNode ? require("./dom_helper.js") : root.KiseiDom;
  var Items = isNode ? require("./check_items.js") : root.KiseiItems;
  var Ui = isNode ? require("./ui_text.js") : root.KiseiUi;
  var Device = isNode ? require("./device_pick.js") : root.KiseiDevice;

  /**
   * 注意書きの一覧（ul）を作る。はじめとおわりの両方で使う。
   * @returns {Object} 要素
   */
  function buildCautionList() {
    var rows = Items.CAUTIONS.map(function (text) { return Dom.el("li", { text: text }); });
    return Dom.el("ul", { className: "cautions" }, rows);
  }

  /**
   * はじめの画面を作る。
   * @param {Object} flow 状態（device を読む）
   * @param {{onPickDevice:Function, onBegin:Function}} handlers 押されたときの処理
   * @returns {Object} 要素
   */
  function buildStartView(flow, handlers) {
    var startText = Ui.start;
    return Dom.el("section", { className: "screen" }, [
      Dom.el("p", { className: "sub kicker", text: startText.kicker }),
      Dom.el("h1", { text: Items.TITLE, attrs: { tabindex: "-1" } }),
      Dom.el("p", { className: "lead lead-gap", text: startText.lead }),
      Dom.el("p", {}, [startText.intro[0], Dom.el("br"), startText.intro[1]]),
      Dom.el("h2", { className: "mark section-gap", text: startText.deviceQuestion }),
      Device.buildDeviceSwitch(flow.device, true, handlers.onPickDevice),
      Dom.el("p", { className: "sub", text: startText.deviceHint }),
      Dom.el("button", {
        className: "btn primary begin-gap", text: startText.begin,
        attrs: { type: "button" }, on: { click: handlers.onBegin }
      }),
      Dom.el("div", { className: "box" }, [
        Dom.el("h2", { text: startText.cautionHeading }),
        buildCautionList()
      ])
    ]);
  }

  var api = { buildCautionList: buildCautionList, buildStartView: buildStartView };
  if (isNode) { module.exports = api; }
  else { root.KiseiStartView = api; }
})(typeof window !== "undefined" ? window : globalThis);
