/**
 * flow.test.js：チェックの進め方（check_flow.js）。AC-4・AC-5・AC-9。
 */
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const { load } = require("./helpers");
const Flow = load("check_flow.js");
const Items = load("check_items.js");

const COUNT = Items.ITEMS.length;

function startedFlow() {
  const flow = Flow.createFlow(COUNT);
  Flow.begin(flow);
  return flow;
}

test("AC-2 項目は7つで、はじめるとき1つ目（1／7）から始まる", () => {
  assert.strictEqual(COUNT, 7);
  const flow = startedFlow();
  assert.strictEqual(flow.screen, "check");
  assert.strictEqual(flow.index, 0);
});

test("AC-4 3つの答えのどれを押しても次の項目へ進む", () => {
  ["done", "already", "later"].forEach((name) => {
    const flow = startedFlow();
    assert.strictEqual(Flow.answer(flow, name), true);
    assert.strictEqual(flow.index, 1);
    assert.strictEqual(flow.answers[0], name);
  });
});

test("AC-4 知らない答え・チェック画面でないときは記録しない", () => {
  const flow = startedFlow();
  assert.strictEqual(Flow.answer(flow, "xxx"), false);
  assert.strictEqual(flow.index, 0);
  assert.strictEqual(Flow.answer(Flow.createFlow(COUNT), "done"), false);
});

test("AC-4 戻ると前の項目に戻り、答えを選び直せる", () => {
  const flow = startedFlow();
  Flow.answer(flow, "later");
  Flow.goBack(flow);
  assert.strictEqual(flow.index, 0);
  assert.strictEqual(flow.answers[0], "later");
  Flow.answer(flow, "done");
  assert.strictEqual(flow.answers[0], "done");
  assert.strictEqual(flow.index, 1);
});

test("AC-4 1つ目で戻るとはじめへ、おわりで戻ると最後の項目へ", () => {
  const flow = startedFlow();
  Flow.goBack(flow);
  assert.strictEqual(flow.screen, "start");
  Flow.begin(flow);
  for (let i = 0; i < COUNT; i += 1) { Flow.answer(flow, "done"); }
  assert.strictEqual(flow.screen, "end");
  Flow.goBack(flow);
  assert.strictEqual(flow.screen, "check");
  assert.strictEqual(flow.index, COUNT - 1);
});

test("AC-5 おわりの集計：できた・もう なっていた・あとでの数と、あとでの項目名", () => {
  const flow = startedFlow();
  const pattern = ["done", "already", "later", "done", "later", "already", "done"];
  pattern.forEach((name) => Flow.answer(flow, name));
  assert.strictEqual(flow.screen, "end");
  const summary = Flow.summarize(flow, Items.ITEMS);
  assert.strictEqual(summary.done, 3);
  assert.strictEqual(summary.already, 2);
  assert.strictEqual(summary.later, 2);
  assert.deepStrictEqual(summary.laterItems.map((i) => i.title), [Items.ITEMS[2].title, Items.ITEMS[4].title]);
});

test("AC-5 全部あとで・あとで0 の集計", () => {
  const all = startedFlow();
  for (let i = 0; i < COUNT; i += 1) { Flow.answer(all, "later"); }
  assert.strictEqual(Flow.summarize(all, Items.ITEMS).laterItems.length, COUNT);
  const none = startedFlow();
  for (let i = 0; i < COUNT; i += 1) { Flow.answer(none, "done"); }
  assert.strictEqual(Flow.summarize(none, Items.ITEMS).later, 0);
});

test("あとでにした直後は、その項目が justSkippedIndex に入る（お知らせ用）", () => {
  const flow = startedFlow();
  Flow.answer(flow, "later");
  assert.strictEqual(flow.justSkippedIndex, 0);
  Flow.answer(flow, "done");
  assert.strictEqual(flow.justSkippedIndex, null);
});

test("AC-9 状態は新しく作ると空になる（開き直すと消える）", () => {
  const first = startedFlow();
  Flow.answer(first, "done");
  const reopened = Flow.createFlow(COUNT);
  assert.deepStrictEqual(reopened.answers, Array(COUNT).fill(null));
  assert.strictEqual(reopened.screen, "start");
});
