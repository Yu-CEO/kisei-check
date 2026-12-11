/**
 * device_pick.js：機種の選択ボタンと、機種ごとの案内の出し分け。
 * 出し分けは画面なしで計算できる（guidesFor）。ボタンの見た目（buildDeviceSwitch）だけが画面の部品。
 * 主な関数：guidesFor・buildDeviceSwitch
 * 使うファイル：start_view.js・check_view.js・tests/
 */
(function (root) {
  "use strict";
  var isNode = typeof module !== "undefined" && module.exports;
  var Dom = isNode ? require("./dom_helper.js") : root.KiseiDom;
  var Ui = isNode ? require("./ui_text.js") : root.KiseiUi;

  /**
   * 選んだ機種に合わせて、出す案内を決める。
   * @param {Object} item 項目のデータ（ios・android を持つ）
   * @param {string} device ios・android・unknown
   * @returns {Array} [{os:"ios", label:"iPhone", text:"…", showLabel:false}] の並び
   *   例：unknown → iPhone と Android の2つ（札つき）／ios → iPhone の1つだけ
   */
  function guidesFor(item, device) {
    var guides = [];
    var showLabel = device === "unknown";
    if (device !== "android" && item.ios) {
      guides.push({ os: "ios", label: Ui.device.ios, text: item.ios, showLabel: showLabel });
    }
    if (device !== "ios" && item.android) {
      guides.push({ os: "android", label: Ui.device.android, text: item.android, showLabel: showLabel });
    }
    return guides;
  }

  /**
   * 機種の切り替え（3つ並びのボタン）を作る。選んでいるものには●と aria-pressed を付ける。
   * @param {string} currentDevice 今の機種
   * @param {boolean} isBig はじめの画面の大きい版なら true
   * @param {Function} onPick 押されたとき onPick("ios") のように呼ぶ
   * @returns {Object} 要素
   */
  function buildDeviceSwitch(currentDevice, isBig, onPick) {
    var choices = [
      ["ios", Ui.device.ios],
      ["android", Ui.device.android],
      ["unknown", isBig ? Ui.device.unknownBig : Ui.device.unknownSmall]
    ];
    var buttons = choices.map(function (choice) {
      return Dom.el("button", {
        text: choice[1],
        attrs: { type: "button", "data-device": choice[0], "aria-pressed": currentDevice === choice[0] },
        on: { click: function () { onPick(choice[0]); } }
      });
    });
    return Dom.el("div", {
      className: isBig ? "seg big" : "seg",
      attrs: { role: "group", "aria-label": Ui.device.groupLabel }
    }, buttons);
  }

  var api = { guidesFor: guidesFor, buildDeviceSwitch: buildDeviceSwitch };
  if (isNode) { module.exports = api; }
  else { root.KiseiDevice = api; }
})(typeof window !== "undefined" ? window : globalThis);
