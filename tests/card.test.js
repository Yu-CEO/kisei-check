/**
 * card.test.js：合言葉カード（passphrase_card.js・print.css）。AC-7・AC-8。
 */
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const H = require("./helpers");
H.installFakeDocument();
const Card = H.load("passphrase_card.js");
const Items = H.load("check_items.js");

test("AC-7 カードの紙：切り取り線・合言葉の空欄・決まりの1行・相談先", () => {
  const sheet = Card.buildCardSheet();
  const text = H.textOf(sheet);
  assert.strictEqual(sheet.className, "sheet");
  assert.ok(text.includes("きりとり線"));
  assert.ok(text.includes("山折り"));
  assert.ok(text.includes("家族の合言葉"));
  assert.ok(text.includes("お金の話が出たら、一度切って、いつもの番号にかけ直す"));
  assert.ok(text.includes("消費者ホットライン 188"));
  assert.ok(text.includes("警察相談専用電話 #9110"));
  assert.ok(text.includes("急ぐときは 110番"));
  assert.ok(text.includes("合言葉は、家族以外に言わない"));
  assert.ok(text.includes("だまされにくくするための確認です。これだけで安心、ではありません。"));
});

test("AC-7・AC-8 合言葉の欄は空の枠で、入力欄ではない", () => {
  const sheet = Card.buildCardSheet();
  const lines = H.findAll(sheet, (n) => n.className === "word-line");
  assert.strictEqual(lines.length, 1);
  assert.strictEqual(lines[0].children.length, 0);
  assert.strictEqual(H.findAll(sheet, (n) => ["input", "textarea", "button", "a"].includes(n.tagName)).length, 0);
  const all = H.everythingOf(sheet);
  H.SECRET_PROMPTS.forEach((word) => assert.ok(!all.includes(word), word));
});

test("AC-7 印刷：print() があれば呼んで true、無い・失敗なら false（案内を出す）", () => {
  let called = 0;
  assert.strictEqual(Card.openPrint({ print: () => { called += 1; } }), true);
  assert.strictEqual(called, 1);
  assert.strictEqual(Card.openPrint({}), false);
  assert.strictEqual(Card.openPrint({ print: () => { throw new Error("blocked"); } }), false);
  assert.strictEqual(Card.openPrint(null), false);
});

test("AC-7 印刷の置き場に紙が1枚だけ入る（何度呼んでも増えない）", () => {
  const container = document.createElement("div");
  Card.mountPrintSheet(container);
  Card.mountPrintSheet(container);
  assert.strictEqual(container.children.length, 1);
});

test("AC-7 print.css：A4・紙以外を印刷しない・画面では紙を隠す", () => {
  const css = H.readWeb("css/print.css");
  assert.ok(/@page\s*\{[^}]*A4/.test(css));
  assert.ok(/@media print/.test(css));
  assert.ok(css.includes("body > *:not(#print-root){display:none !important}"));
  assert.ok(/#print-root\{display:none\}/.test(css));
  assert.ok(css.includes("dashed"), "切り取り線");
  assert.ok(css.includes("182mm") && css.includes("55mm"), "名刺2面分の大きさ");
});
