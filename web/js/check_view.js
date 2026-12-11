/**
 * check_view.js：チェックの画面（1画面1項目）。進み具合・なぜ・やること・機種の切り替え・出典・3つの答え。
 * 合言葉の画面（kind が word）もここで作る。入力欄は作らない（合言葉は紙のカードに手で書く）。
 * 主な関数：buildCheckView
 * 使うファイル：app.js・tests/
 */
(function (root) {
  "use strict";
  var isNode = typeof module !== "undefined" && module.exports;
  var Dom = isNode ? require("./dom_helper.js") : root.KiseiDom;
  var Items = isNode ? require("./check_items.js") : root.KiseiItems;
  var Ui = isNode ? require("./ui_text.js") : root.KiseiUi;
  var Device = isNode ? require("./device_pick.js") : root.KiseiDevice;

  /**
   * 進み具合の帯（項目の数だけの区切り）を作る。色だけでなく形でも分かる見た目は css 側。
   * @param {Object} flow 状態（answers と index を読む）
   * @returns {Object} 要素
   */
  function buildStepsBar(flow) {
    var cells = flow.answers.map(function (value, position) {
      var kind = "";
      if (position === flow.index) { kind = "is-now"; }
      else if (value) { kind = "is-" + value; }
      return Dom.el("span", { className: kind });
    });
    return Dom.el("div", { className: "steps", attrs: { "aria-hidden": "true" } }, cells);
  }

  /**
   * 上の帯（戻る・「3／7」・進み具合）と、前の答えのお知らせを作る。
   * @param {Object} flow 状態
   * @param {Array} items 項目のデータ
   * @param {Function} onBack 戻るが押されたときの処理
   * @returns {Array} 要素の並び
   */
  function buildTopArea(flow, items, onBack) {
    var checkText = Ui.check;
    var position = flow.index + 1;
    var parts = [
      Dom.el("div", { className: "topbar" }, [
        Dom.el("button", { className: "back", text: checkText.back, attrs: { type: "button" }, on: { click: onBack } }),
        Dom.el("div", {
          className: "count",
          attrs: { "aria-label": items.length + checkText.countLabelPre + position + checkText.countLabelPost }
        }, [String(position), Dom.el("small", { text: "／" + items.length })])
      ]),
      buildStepsBar(flow)
    ];
    if (flow.justSkippedIndex !== null) {
      var skippedTitle = items[flow.justSkippedIndex].title;
      parts.push(Dom.el("p", { className: "note-prev", text: checkText.prevSkippedPre + skippedTitle + checkText.prevSkippedPost }));
    }
    var previous = flow.answers[flow.index];
    if (previous) {
      parts.push(Dom.el("p", { className: "note-prev", text: checkText.prevAnswerPre + checkText.answerNames[previous] + checkText.prevAnswerPost }));
    }
    return parts;
  }

  /**
   * 出典の1行（名前とリンク。新しいタブで開く）を作る。
   * @param {Object} item 項目のデータ（sources・sourceNote を読む）
   * @returns {Object} 要素
   */
  function buildSourceLine(item) {
    var links = item.sources.map(function (key) {
      var source = Items.SOURCES[key];
      return Dom.el("a", {
        text: source.name,
        attrs: { href: source.url, target: "_blank", rel: "noopener noreferrer" }
      });
    });
    var line = Dom.el("p", { className: "source", text: Ui.check.sourceLabel }, links);
    if (item.sourceNote) { line.appendChild(Dom.el("span", { className: "source-note", text: item.sourceNote })); }
    return line;
  }

  /**
   * 3つの答えのボタンを作る。色だけでなく「済・元から・あと」の札と文字で区別する。
   * @param {Object} flow 状態（前に選んだ答えの表示に使う）
   * @param {Object} item 項目のデータ（answerLabels があればその文字）
   * @param {Function} onAnswer 押されたとき onAnswer("done") のように呼ぶ
   * @returns {Object} 要素
   */
  function buildAnswerButtons(flow, item, onAnswer) {
    var labels = item.answerLabels || Items.DEFAULT_ANSWER_LABELS;
    var answerKinds = [["done", "primary"], ["already", "calm"], ["later", "later"]];
    var current = flow.answers[flow.index];
    var buttons = answerKinds.map(function (kind, i) {
      var name = kind[0];
      var children = [Dom.el("span", { className: "mk", text: Ui.check.marks[name] }), labels[i]];
      if (current === name) { children.push(Dom.el("span", { className: "chosen", text: Ui.check.chosen })); }
      return Dom.el("button", {
        className: "btn " + kind[1],
        attrs: { type: "button", "data-ans": name, "aria-pressed": current === name },
        on: { click: function () { onAnswer(name); } }
      }, children);
    });
    return Dom.el("div", { className: "answers", attrs: { role: "group", "aria-label": Ui.check.answerGroup } }, buttons);
  }

  /**
   * 「やること」の箱（機種ごとの案内。わからないなら札つきで両方）を作る。
   * @param {Object} item 項目のデータ
   * @param {string} device ios・android・unknown
   * @returns {Object} 要素
   */
  function buildHowtoBox(item, device) {
    var blocks = Device.guidesFor(item, device).map(function (guide) {
      var children = [];
      if (guide.showLabel) { children.push(Dom.el("span", { className: "os-label", text: guide.label })); }
      children.push(Dom.el("p", { className: "tight", text: guide.text }));
      return Dom.el("div", { className: "howto-os" }, children);
    });
    return Dom.el("div", { className: "box howto" }, [Dom.el("h2", { text: Ui.check.howtoHeading })].concat(blocks));
  }

  /**
   * 設定を見る項目の中身（見出し・なぜ・やること・機種の切り替え・飛ばしてよい）を作る。
   * @param {Object} item 項目のデータ
   * @param {Object} flow 状態
   * @param {{onPickDevice:Function}} handlers 押されたときの処理
   * @returns {Array} 要素の並び
   */
  function buildSettingBody(item, flow, handlers) {
    return [
      Dom.el("h1", { text: item.title, attrs: { tabindex: "-1" } }),
      Dom.el("p", { className: "lead-gap" }, [Dom.el("b", { text: Ui.check.whyLabel }), item.why]),
      buildHowtoBox(item, flow.device),
      Dom.el("p", { className: "sub tight-gap", text: Ui.check.deviceLabel }),
      Device.buildDeviceSwitch(flow.device, false, handlers.onPickDevice),
      Dom.el("p", { className: "skip-ok", text: Ui.check.skipOk })
    ];
  }

  /**
   * 合言葉の項目の中身（説明・決まりの1行・コツ・手で書く案内）を作る。入力欄は作らない。
   * @param {Object} item 項目のデータ（kind が word）
   * @returns {Array} 要素の並び
   */
  function buildWordBody(item) {
    var tips = item.tips.map(function (text) { return Dom.el("li", { text: text }); });
    return [
      Dom.el("span", { className: "title-num", text: Ui.check.lastKicker }),
      Dom.el("h1", { text: item.title, attrs: { tabindex: "-1" } }),
      Dom.el("p", { className: "lead-gap", text: item.lead }),
      Dom.el("p", { className: "rule", text: item.rule }),
      Dom.el("div", { className: "box howto" }, [
        Dom.el("h2", { text: item.tipsHeading }),
        Dom.el("ol", { className: "tips" }, tips)
      ]),
      Dom.el("p", { className: "skip-ok", text: item.handwriteNote })
    ];
  }

  /**
   * チェックの画面を作る。
   * @param {Object} flow 状態
   * @param {Array} items 項目のデータ
   * @param {{onAnswer:Function, onBack:Function, onPickDevice:Function}} handlers 押されたときの処理
   * @returns {Object} 要素
   */
  function buildCheckView(flow, items, handlers) {
    var item = items[flow.index];
    var body = item.kind === "word" ? buildWordBody(item) : buildSettingBody(item, flow, handlers);
    var parts = buildTopArea(flow, items, handlers.onBack)
      .concat(body)
      .concat([buildSourceLine(item), buildAnswerButtons(flow, item, handlers.onAnswer)]);
    return Dom.el("section", { className: "screen" }, parts);
  }

  var api = { buildCheckView: buildCheckView };
  if (isNode) { module.exports = api; }
  else { root.KiseiCheckView = api; }
})(typeof window !== "undefined" ? window : globalThis);
