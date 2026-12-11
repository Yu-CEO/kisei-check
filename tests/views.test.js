/**
 * views.test.js：画面（はじめ・チェック・おわり）を「にせの画面」で作って中身を確かめる。
 * AC-1・AC-2・AC-3・AC-5・AC-6・AC-8・AC-13・AC-14。
 */
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const H = require("./helpers");
H.installFakeDocument();
const Items = H.load("check_items.js");
const Flow = H.load("check_flow.js");
const StartView = H.load("start_view.js");
const CheckView = H.load("check_view.js");
const EndingView = H.load("ending_view.js");

const noop = () => {};
const isTag = (tag) => (node) => node.tagName === tag;

function newFlow() { return Flow.createFlow(Items.ITEMS.length); }

function checkViewOf(flow) {
  return CheckView.buildCheckView(flow, Items.ITEMS, { onAnswer: noop, onBack: noop, onPickDevice: noop });
}

function endingViewOf(flow, printBlocked) {
  return EndingView.buildEndingView(flow, Items.ITEMS, { onBack: noop, onPrint: noop, printBlocked: !!printBlocked });
}

function finishedFlow(pattern) {
  const flow = newFlow();
  Flow.begin(flow);
  pattern.forEach((name) => Flow.answer(flow, name));
  return flow;
}

test("AC-1 はじめの画面：題名・親の横で一緒に押す（約15分）・機種3つ・はじめる", () => {
  const view = StartView.buildStartView(newFlow(), { onPickDevice: noop, onBegin: noop });
  const text = H.textOf(view);
  assert.ok(text.includes("帰省で15分 親のスマホ いっしょにチェック"));
  assert.ok(text.includes("親の横で、一緒に押してください（約15分）"));
  ["iPhone", "Android", "わからない", "はじめる"].forEach((label) => assert.ok(text.includes(label), label));
  assert.strictEqual(H.findAll(view, (n) => n.attributes["data-device"]).length, 3);
});

test("AC-1 機種のボタンを押すと、押した機種が onPickDevice に渡る", () => {
  let picked = null;
  const view = StartView.buildStartView(newFlow(), { onPickDevice: (d) => { picked = d; }, onBegin: noop });
  H.findAll(view, (n) => n.attributes["data-device"] === "android")[0].click();
  assert.strictEqual(picked, "android");
});

test("AC-13 注意書きがはじめの画面とおわりの画面にある", () => {
  const start = H.textOf(StartView.buildStartView(newFlow(), { onPickDevice: noop, onBegin: noop }));
  const ending = H.textOf(endingViewOf(finishedFlow(Array(7).fill("done"))));
  Items.CAUTIONS.forEach((c) => { assert.ok(start.includes(c)); assert.ok(ending.includes(c)); });
});

test("AC-2 1つ目の項目：なぜ・やること・出典（名前とリンク）・飛ばしてよい・1／7", () => {
  const flow = newFlow();
  Flow.begin(flow);
  const view = checkViewOf(flow);
  const text = H.textOf(view);
  const item = Items.ITEMS[0];
  assert.ok(text.includes(item.title));
  assert.ok(text.includes("なぜ：" + item.why));
  assert.ok(text.includes("やること"));
  assert.ok(text.includes("見つからなければ、飛ばしてかまいません"));
  assert.ok(text.includes("1／7"));
  const links = H.findAll(view, (n) => n.tagName === "a");
  assert.strictEqual(links.length, 1);
  assert.strictEqual(links[0].attributes.href, Items.SOURCES.npaCall.url);
  assert.strictEqual(links[0].attributes.target, "_blank");
  assert.ok(links[0].attributes.rel.includes("noopener"));
});

test("AC-2 答えのボタンは3つ（文字つき）で、押すと答えが渡る", () => {
  const flow = newFlow();
  Flow.begin(flow);
  const got = [];
  const view = CheckView.buildCheckView(flow, Items.ITEMS, { onAnswer: (a) => got.push(a), onBack: noop, onPickDevice: noop });
  const buttons = H.findAll(view, (n) => n.attributes["data-ans"]);
  assert.strictEqual(buttons.length, 3);
  const text = H.textOf(view);
  ["できた", "もう なっていた", "見つからない・あとで"].forEach((label) => assert.ok(text.includes(label), label));
  buttons.forEach((b) => b.click());
  assert.deepStrictEqual(got, ["done", "already", "later"]);
});

test("AC-3 チェック画面の案内：iPhone だけ・Android だけ・両方", () => {
  const item = Items.ITEMS[0];
  const flow = newFlow();
  Flow.begin(flow);
  Flow.setDevice(flow, "ios");
  let text = H.textOf(checkViewOf(flow));
  assert.ok(text.includes(item.ios) && !text.includes(item.android));
  Flow.setDevice(flow, "android");
  text = H.textOf(checkViewOf(flow));
  assert.ok(!text.includes(item.ios) && text.includes(item.android));
  Flow.setDevice(flow, "unknown");
  text = H.textOf(checkViewOf(flow));
  assert.ok(text.includes(item.ios) && text.includes(item.android));
});

test("AC-4 戻ったとき、前の答えが「前に選んだ答え」と出る", () => {
  const flow = newFlow();
  Flow.begin(flow);
  Flow.answer(flow, "already");
  Flow.goBack(flow);
  const text = H.textOf(checkViewOf(flow));
  assert.ok(text.includes("前に「もう なっていた」を選んでいます"));
  assert.ok(text.includes("（前に選んだ答え）"));
});

test("飛ばした直後に「前の◯◯は あとでに入れました」と出る", () => {
  const flow = newFlow();
  Flow.begin(flow);
  Flow.answer(flow, "later");
  const text = H.textOf(checkViewOf(flow));
  assert.ok(text.includes("前の「" + Items.ITEMS[0].title + "」は「あとで」に入れました"));
});

test("AC-8 7つ目（合言葉）の画面：出典の補足・手で書く案内があり、入力欄が無い", () => {
  const flow = newFlow();
  Flow.begin(flow);
  for (let i = 0; i < 6; i += 1) { Flow.answer(flow, "done"); }
  const view = checkViewOf(flow);
  const text = H.textOf(view);
  assert.ok(text.includes("7／7"));
  assert.ok(text.includes("お金の話が出たら、一度切って、いつもの番号にかけ直す"));
  assert.ok(text.includes("手で書きます"));
  assert.ok(text.includes("警察庁の案内です。合言葉は、その確かめを助ける家族の工夫です"));
  assert.ok(text.includes("決めた") && text.includes("もう 決めてある") && text.includes("あとで 決める"));
  assert.strictEqual(H.findAll(view, (n) => ["input", "textarea", "select", "form"].includes(n.tagName)).length, 0);
});

test("AC-5 おわりの画面：数と、あとでの項目名の一覧", () => {
  const flow = finishedFlow(["done", "already", "later", "done", "later", "already", "done"]);
  const view = endingViewOf(flow);
  const text = H.textOf(view);
  assert.ok(text.includes(Items.ITEMS[2].title) && text.includes(Items.ITEMS[2].short));
  assert.ok(text.includes(Items.ITEMS[4].title));
  assert.ok(!text.includes(Items.ITEMS[0].short));
  const numbers = H.findAll(view, isTag("b")).map((b) => H.textOf(b)).slice(0, 3);
  assert.deepStrictEqual(numbers, ["3", "2", "2"]);
});

test("AC-5 あとでが0のとき「ありません」と出る", () => {
  const text = H.textOf(endingViewOf(finishedFlow(Array(7).fill("done"))));
  assert.ok(text.includes("あとでの項目はありません"));
});

test("AC-7 おわりの画面に［合言葉カードを印刷］があり、押すと onPrint が呼ばれる", () => {
  let called = 0;
  const flow = finishedFlow(Array(7).fill("done"));
  const view = EndingView.buildEndingView(flow, Items.ITEMS, { onBack: noop, onPrint: () => { called += 1; }, printBlocked: false });
  const button = H.findAll(view, (n) => n.tagName === "button" && H.textOf(n) === "合言葉カードを印刷")[0];
  assert.ok(button);
  button.click();
  assert.strictEqual(called, 1);
  assert.ok(H.textOf(view).includes("プリンターが無いとき"));
});

test("印刷が開けなかったときだけ案内（alert）が出る", () => {
  const flow = finishedFlow(Array(7).fill("done"));
  assert.strictEqual(H.findAll(endingViewOf(flow, false), (n) => n.attributes.role === "alert").length, 0);
  assert.strictEqual(H.findAll(endingViewOf(flow, true), (n) => n.attributes.role === "alert").length, 1);
});

test("AC-14 感想・お礼のリンク：新しいタブ・URLに答え・機種・合言葉が入らない", () => {
  const flow = finishedFlow(["later", "done", "done", "done", "done", "done", "done"]);
  Flow.setDevice(flow, "android");
  const view = endingViewOf(flow);
  const link = H.findAll(view, (n) => n.tagName === "a" && H.textOf(n) === "感想・お礼を送る")[0];
  assert.ok(link);
  assert.strictEqual(link.attributes.href, "https://yu-ceo.github.io/contact.html");
  assert.strictEqual(link.attributes.target, "_blank");
  assert.ok(link.attributes.rel.includes("noopener"));
  assert.ok(!link.attributes.href.includes("?") && !link.attributes.href.includes("#"));
});

test("AC-8 全画面に入力欄が無く、秘密の情報を促す言葉も無い", () => {
  const screens = [];
  const flow = newFlow();
  screens.push(StartView.buildStartView(flow, { onPickDevice: noop, onBegin: noop }));
  Flow.begin(flow);
  for (let i = 0; i < 7; i += 1) {
    screens.push(checkViewOf(flow));
    Flow.answer(flow, "done");
  }
  screens.push(endingViewOf(flow, true));
  screens.forEach((view) => {
    assert.strictEqual(H.findAll(view, (n) => ["input", "textarea", "select", "form"].includes(n.tagName)).length, 0);
    const all = H.everythingOf(view);
    H.SECRET_PROMPTS.forEach((word) => assert.ok(!all.includes(word), word));
    H.FORBIDDEN_WORDS.forEach((word) => assert.ok(!all.includes(word), word));
  });
});

test("AC-6 画面に時計・残り時間・急がせる文が出ない（7画面とおわり）", () => {
  const flow = newFlow();
  Flow.begin(flow);
  const texts = [];
  for (let i = 0; i < 7; i += 1) {
    texts.push(H.textOf(checkViewOf(flow)));
    Flow.answer(flow, "later");
  }
  texts.push(H.textOf(endingViewOf(flow)));
  texts.forEach((text) => {
    ["残り", "急いで", "今すぐ", "制限時間", "秒"].forEach((word) => assert.ok(!text.includes(word), word));
    assert.ok(!/\d{1,2}:\d{2}/.test(text), "時刻のような表示");
  });
});
