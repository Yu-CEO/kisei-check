/**
 * check_flow.js：チェックの進め方（画面なし）。順番・3つの答えの記録・戻る・おわりの集計。
 * 答えはこのページを開いているあいだだけ、メモリ（変数）に持つ。どこにも送らず、保存もしない。
 * 主な関数：createFlow・setDevice・begin・answer・goBack・summarize
 * 使うファイル：app.js・check_view.js・ending_view.js・tests/
 */
(function (root) {
  "use strict";

  /** 答えの種類（できた・もう なっていた・あとで） */
  var ANSWERS = ["done", "already", "later"];
  /** 機種の種類（iPhone・Android・わからない） */
  var DEVICES = ["ios", "android", "unknown"];

  /**
   * 新しい進め方の状態を作る。
   * @param {number} itemCount 項目の数（例：7）
   * @returns {Object} screen（start|check|end）・device・index・answers・justSkippedIndex
   */
  function createFlow(itemCount) {
    var answers = [];
    for (var i = 0; i < itemCount; i += 1) { answers.push(null); }
    return {
      screen: "start",
      device: "unknown",   // 親の機種がわからない人が多いので、最初は両方の案内を出す
      index: 0,
      answers: answers,
      justSkippedIndex: null  // 直前に「あとで」にした項目。「前の◯◯はあとでに入れました」の表示に使う
    };
  }

  /**
   * 機種を変える。途中で変えると、今の画面の案内がその場で変わる。
   * @param {Object} flow 状態
   * @param {string} device ios・android・unknown のどれか
   * @returns {boolean} 変えられたら true（知らない値は無視）
   */
  function setDevice(flow, device) {
    if (DEVICES.indexOf(device) === -1) { return false; }
    flow.device = device;
    return true;
  }

  /** 1つ目の項目から始める。答えは消さない（はじめに戻って選び直した場合も残す）。 */
  function begin(flow) {
    flow.screen = "check";
    flow.index = 0;
    flow.justSkippedIndex = null;
  }

  /**
   * 今の項目に答えて、次の項目（最後ならおわり）へ進む。選び直しもこれで上書きする。
   * @param {Object} flow 状態
   * @param {string} answerName done・already・later のどれか
   * @returns {boolean} 記録できたら true
   */
  function answer(flow, answerName) {
    if (flow.screen !== "check" || ANSWERS.indexOf(answerName) === -1) { return false; }
    flow.answers[flow.index] = answerName;
    var isLast = flow.index === flow.answers.length - 1;
    if (isLast) {
      flow.screen = "end";
      flow.justSkippedIndex = null;
      return true;
    }
    flow.justSkippedIndex = answerName === "later" ? flow.index : null;
    flow.index += 1;
    return true;
  }

  /**
   * ひとつ前へ戻る。おわり→最後の項目、1つ目の項目→はじめ。答えは残す（選び直せる）。
   * @param {Object} flow 状態
   */
  function goBack(flow) {
    flow.justSkippedIndex = null;
    if (flow.screen === "end") {
      flow.screen = "check";
      flow.index = flow.answers.length - 1;
    } else if (flow.screen === "check" && flow.index === 0) {
      flow.screen = "start";
    } else if (flow.screen === "check") {
      flow.index -= 1;
    }
  }

  /**
   * おわりの集計を返す。
   * @param {Object} flow 状態
   * @param {Array} items 項目のデータ（title を使う）
   * @returns {{done:number, already:number, later:number, unanswered:number, laterItems:Array}}
   *   例：{done:3, already:2, later:2, unanswered:0, laterItems:[項目, 項目]}
   */
  function summarize(flow, items) {
    var result = { done: 0, already: 0, later: 0, unanswered: 0, laterItems: [] };
    flow.answers.forEach(function (value, position) {
      if (value === null) { result.unanswered += 1; return; }
      result[value] += 1;
      if (value === "later") { result.laterItems.push(items[position]); }
    });
    return result;
  }

  var api = {
    ANSWERS: ANSWERS,
    DEVICES: DEVICES,
    createFlow: createFlow,
    setDevice: setDevice,
    begin: begin,
    answer: answer,
    goBack: goBack,
    summarize: summarize
  };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  else { root.KiseiFlow = api; }
})(typeof window !== "undefined" ? window : globalThis);
