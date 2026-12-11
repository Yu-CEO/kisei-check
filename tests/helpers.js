/**
 * helpers.js：テストの共通の道具。web/js のファイルの読み込み・画面なしで動かすための「にせの画面（DOM）」・
 * 禁止語や出典の許可一覧などのテスト用の設定。
 */
"use strict";

const fs = require("node:fs");
const path = require("node:path");

const WEB_DIR = path.join(__dirname, "..", "web");

/** web/js のファイルを読み込む（例：load("check_flow.js")） */
function load(fileName) {
  return require(path.join(WEB_DIR, "js", fileName));
}

/** web 以下のファイルを文字として読む（例：readWeb("css/style.css")） */
function readWeb(relativePath) {
  return fs.readFileSync(path.join(WEB_DIR, relativePath), "utf8");
}

/** 決まった種類のファイルを、フォルダの中から全部集める（再帰） */
function listFiles(dir, extensions) {
  let found = [];
  fs.readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === ".git") { return; }
      found = found.concat(listFiles(full, extensions));
    } else if (extensions.includes(path.extname(entry.name))) {
      found.push(full);
    }
  });
  return found;
}

/** AC-11：文のデータに入れてはいけない言葉（言い切り・お金や法律の助言にあたる言葉） */
const FORBIDDEN_WORDS = [
  "防げる", "防止できる", "安全になる", "大丈夫", "必ず",
  "投資", "株式", "利回り", "儲か", "稼げる", "弁護士", "訴訟", "損害賠償"
];

/** AC-12：出典に使ってよい公的機関のドメイン */
const ALLOWED_SOURCE_DOMAINS = ["npa.go.jp", "caa.go.jp", "kokusen.go.jp"];

/** AC-8：入力を促す言葉（画面・カードに出てはいけない） */
const SECRET_PROMPTS = ["暗証番号", "パスワード", "カード番号", "ログインID", "IDを入力", "を入力してください", "を書いてください"];

/** にせの画面の要素（node:test では本物のブラウザが無いので、必要な動きだけまねる） */
class FakeNode {
  constructor(tagName) {
    this.nodeType = 1;
    this.tagName = tagName;
    this.attributes = {};
    this.children = [];
    this.className = "";
    this.listeners = {};
    this.parentNode = null;
  }
  get firstChild() { return this.children[0] || null; }
  appendChild(child) { child.parentNode = this; this.children.push(child); return child; }
  removeChild(child) { this.children = this.children.filter((c) => c !== child); return child; }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return name in this.attributes ? this.attributes[name] : null; }
  addEventListener(name, fn) { this.listeners[name] = fn; }
  /** ボタンを押したことにする */
  click() { if (this.listeners.click) { this.listeners.click({}); } }
}

/** にせの document を、グローバルに入れる */
function installFakeDocument() {
  global.document = {
    createElement: (tag) => new FakeNode(tag),
    createTextNode: (text) => ({ nodeType: 3, text: String(text) })
  };
}

/** 要素の中の文字を全部つなげる */
function textOf(node) {
  if (node.nodeType === 3) { return node.text; }
  return node.children.map(textOf).join("");
}

/** 条件に合う要素を全部探す */
function findAll(node, predicate) {
  let found = [];
  if (node.nodeType === 1 && predicate(node)) { found.push(node); }
  if (node.children) { node.children.forEach((child) => { found = found.concat(findAll(child, predicate)); }); }
  return found;
}

/** 要素と、その中の全部の属性の値・文字をつなげた文字列（入力欄や禁止語の確認用） */
function everythingOf(node) {
  if (node.nodeType === 3) { return node.text; }
  const attrs = Object.keys(node.attributes).map((k) => node.attributes[k]).join(" ");
  return node.tagName + " " + attrs + " " + node.children.map(everythingOf).join(" ");
}

module.exports = {
  WEB_DIR, load, readWeb, listFiles,
  FORBIDDEN_WORDS, ALLOWED_SOURCE_DOMAINS, SECRET_PROMPTS,
  installFakeDocument, textOf, findAll, everythingOf
};
