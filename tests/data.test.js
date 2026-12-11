/**
 * data.test.js：文と出典のデータ（check_items.js・ui_text.js）。AC-8・AC-11・AC-12・AC-13・AC-6。
 */
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const H = require("./helpers");
const Items = H.load("check_items.js");
const Ui = H.load("ui_text.js");

/** データの中の文字を、入れ子の中まで全部集める */
function allStrings(value) {
  if (typeof value === "string") { return [value]; }
  if (Array.isArray(value)) { return value.reduce((acc, v) => acc.concat(allStrings(v)), []); }
  if (value && typeof value === "object") {
    return Object.keys(value).reduce((acc, k) => acc.concat(allStrings(value[k])), []);
  }
  return [];
}

const textStrings = allStrings([Items.TITLE, Items.ITEMS, Items.HELP, Items.CAUTIONS, Items.CARD, Ui]);

test("AC-11 文のデータに禁止語が入っていない", () => {
  textStrings.forEach((text) => {
    H.FORBIDDEN_WORDS.forEach((word) => {
      assert.ok(!text.includes(word), "「" + word + "」が入っています：" + text);
    });
  });
});

test("AC-12 すべての項目に出典が1つ以上ある", () => {
  Items.ITEMS.forEach((item) => {
    assert.ok(item.sources.length >= 1, item.id);
    item.sources.forEach((key) => assert.ok(Items.SOURCES[key], item.id + " の出典 " + key));
  });
  Items.HELP.forEach((help) => assert.ok(Items.SOURCES[help.source], help.name));
});

test("AC-12 出典のURLは許可した公的機関（https）だけ", () => {
  Object.keys(Items.SOURCES).forEach((key) => {
    const url = new URL(Items.SOURCES[key].url);
    assert.strictEqual(url.protocol, "https:", key);
    const allowed = H.ALLOWED_SOURCE_DOMAINS.some((d) => url.hostname === "www." + d || url.hostname === d);
    assert.ok(allowed, key + " は許可一覧にありません：" + url.hostname);
  });
});

test("AC-13 注意書き（5つ）が決めた文で入っている", () => {
  assert.strictEqual(Items.CAUTIONS.length, 5);
  assert.ok(Items.CAUTIONS[0].includes("だまされにくくするための確認です。これだけで安心、ではありません"));
  assert.ok(Items.CAUTIONS[1].includes("見つからなければ飛ばしてください"));
  assert.ok(Items.CAUTIONS[2].includes("どこにも送らず、保存もしません"));
  assert.ok(Items.CAUTIONS[3].includes("188") && Items.CAUTIONS[3].includes("#9110"));
});

test("AC-8 文のデータに、パスワード・暗証番号などを促す言葉が無い", () => {
  textStrings.forEach((text) => {
    H.SECRET_PROMPTS.forEach((word) => assert.ok(!text.includes(word), word + "：" + text));
  });
});

test("AC-6 文のデータに、時計・残り時間・急がせる言葉が無い", () => {
  const rushWords = ["残り", "急いで", "いますぐ", "今すぐ", "早く", "あと○分", "制限時間", "カウントダウン"];
  textStrings.forEach((text) => {
    rushWords.forEach((word) => assert.ok(!text.includes(word), word + "：" + text));
  });
});

test("相談先：188 と #9110 と 110番（カード・画面の両方）", () => {
  const tels = Items.HELP.map((h) => h.tel);
  assert.deepStrictEqual(tels, ["188", "#9110"]);
  assert.ok(Items.HELP[1].note.includes("110番"));
  assert.ok(Items.CARD.urgent.includes("110番"));
});

test("項目：全部で7つ。最後が合言葉で、決まりの1行が入っている", () => {
  assert.strictEqual(Items.ITEMS.length, 7);
  const last = Items.ITEMS[6];
  assert.strictEqual(last.kind, "word");
  assert.ok(last.rule.includes("お金の話が出たら、一度切って、いつもの番号にかけ直す"));
  assert.ok(last.tips.length === 3);
});
