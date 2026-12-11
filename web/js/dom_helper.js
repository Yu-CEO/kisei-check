/**
 * dom_helper.js：画面の部品（要素）を作る小さな道具。
 * 文字は textContent（文字としてそのまま表示する方法）で入れるので、文の中の記号が命令として動くことはない。
 * 主な関数：el・clear
 * 使うファイル：start_view.js・device_pick.js・check_view.js・ending_view.js・passphrase_card.js・app.js
 */
(function (root) {
  "use strict";

  /**
   * 要素を1つ作る。
   * @param {string} tag タグ名（例："p"）
   * @param {Object} [options] className・text・attrs（属性）・on（イベント）
   * @param {Array} [children] 中に入れる要素や文字
   * @returns {Object} できた要素
   * 例：el("button", {className:"btn", text:"はじめる", on:{click:fn}})
   */
  function el(tag, options, children) {
    var node = document.createElement(tag);
    var settings = options || {};
    if (settings.className) { node.className = settings.className; }
    if (settings.text !== undefined) { node.appendChild(document.createTextNode(settings.text)); }
    var attrs = settings.attrs || {};
    Object.keys(attrs).forEach(function (name) { node.setAttribute(name, String(attrs[name])); });
    var handlers = settings.on || {};
    Object.keys(handlers).forEach(function (eventName) { node.addEventListener(eventName, handlers[eventName]); });
    (children || []).forEach(function (child) {
      if (child === null || child === undefined) { return; }
      node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
    });
    return node;
  }

  /** 要素の中身を空にする（画面を描き直す前に使う）。 */
  function clear(node) {
    while (node.firstChild) { node.removeChild(node.firstChild); }
  }

  var api = { el: el, clear: clear };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  else { root.KiseiDom = api; }
})(typeof window !== "undefined" ? window : globalThis);
